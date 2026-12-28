import { applyPatch, extractJsonPatches, normalizePatch } from './patch'
import { buildCompactPrompt } from './prompt-builder'
import { runTick } from './sim/tick'
import { bioStore } from './store'
import type {
  BioPatch,
  BioSettings,
  FrontendToBackendMessage,
  TickEvent,
} from '../shared/schema'

declare const spindle: import('lumiverse-spindle-types').SpindleAPI

/**
 * Tool-call patches staged during the current generation.
 * Flushed when `contentProcessor` or `GENERATION_ENDED` commits the turn.
 */
const pendingToolPatches = new Map<string, BioPatch[]>()

function emitToasts(settings: BioSettings, events: TickEvent[]): void {
  for (const evt of events) {
    if (evt.category === 'digestion' && settings.toasts.digestion) {
      spindle.toast.info(evt.message)
    } else if (evt.category === 'struggle' && settings.toasts.struggle) {
      spindle.toast.warning(evt.message)
    } else if (evt.category === 'absorption' && settings.toasts.absorption) {
      spindle.toast.success(evt.message)
    } else if (evt.category === 'organs' && settings.toasts.organs) {
      spindle.toast.info(evt.message)
    }
  }
}

async function commitTurn(
  chatId: string,
  messageId: string | undefined,
  patches: BioPatch[],
): Promise<void> {
  const settings = await bioStore.loadSettings()
  let state = await bioStore.getBaselineForMessage(chatId, messageId)
  let latestTime: string | null = null

  for (const patch of patches) {
    const applied = applyPatch(state, patch)
    state = applied.state
    if (applied.newTime) latestTime = applied.newTime
  }

  const result = runTick(state, latestTime, settings)
  await bioStore.commitState(chatId, result.state, messageId)

  emitToasts(settings, result.events)
  if (chatId === bioStore.getActiveChatId()) {
    spindle.sendToFrontend({
      type: 'STATE_UPDATED',
      state: result.state,
      events: result.events,
    })
  }
}

// ── Register LLM tool (`bio_patch`) ─────────────────────────────────────────
spindle.registerTool({
  name: 'bio_patch',
  display_name: 'Bio-Tracker Update',
  description:
    'Record only what changed this turn in the character tracker (time, added/updated/removed items, suppressing state).',
  inline_available: true,
  parameters: {
    type: 'object',
    properties: {
      time: { type: 'string', description: 'New story clock in HH:MM format.' },
      suppressing: { type: 'boolean', description: 'Whether actively suppressing prey.' },
      note: { type: 'string', description: 'Short one-line note of what happened.' },
      add: {
        type: 'array',
        items: {
          type: 'object',
          required: ['organ', 'name', 'volume'],
          properties: {
            organ: { type: 'string', enum: ['stomach', 'bowels', 'womb', 'balls'] },
            name: { type: 'string' },
            type: { type: 'string', enum: ['Food', 'Drink', 'Prey', 'Waste', 'Fluid'] },
            volume: { type: 'number', description: 'Volume in liters.' },
            willingness: { type: 'string', enum: ['willing', 'reluctant', 'fighting'] },
            stamina: { type: 'number' },
            note: { type: 'string' },
          },
        },
      },
      update: {
        type: 'array',
        items: {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'string' },
            organ: { type: 'string', enum: ['stomach', 'bowels', 'womb', 'balls'] },
            name: { type: 'string' },
            type: { type: 'string', enum: ['Food', 'Drink', 'Prey', 'Waste', 'Fluid'] },
            volume: { type: 'number' },
            willingness: { type: 'string', enum: ['willing', 'reluctant', 'fighting'] },
            stamina: { type: 'number' },
            note: { type: 'string' },
          },
        },
      },
      remove: {
        type: 'array',
        items: { type: 'string' },
        description: 'Item IDs removed/released/regurgitated.',
      },
    },
  },
})

spindle.on('TOOL_INVOCATION', async (payload): Promise<string> => {
  if (payload.toolName !== 'bio_patch') return ''
  const chatId = bioStore.getActiveChatId()
  if (!chatId) return 'No active chat.'

  const patch = normalizePatch(payload.args)
  if (!patch) return 'No valid changes provided.'

  const queue = pendingToolPatches.get(chatId) ?? []
  queue.push(patch)
  pendingToolPatches.set(chatId, queue)
  return 'Bio-Tracker patch staged.'
})

// ── Pre-generation prompt interceptor (lean compact snapshot) ───────────────
spindle.registerInterceptor(async (messages, context) => {
  const ctx = context as { chatId?: string }
  const chatId = ctx?.chatId
  if (!chatId) return messages

  bioStore.setActiveChatId(chatId)
  const settings = await bioStore.loadSettings()
  const state = await bioStore.getState(chatId)
  const promptText = buildCompactPrompt(state, settings)

  // Strip any leftover <bio_patch> tags from history copies
  const cleaned = messages.map((msg) => {
    if (typeof msg.content === 'string' && msg.content.includes('<bio_patch>')) {
      return { ...msg, content: msg.content.replace(/<bio_patch>[\s\S]*?<\/bio_patch>/gi, '').trimEnd() }
    }
    return msg
  })

  return {
    messages: [{ role: 'system' as const, content: promptText }, ...cleaned],
    breakdown: [{ messageIndex: 0, name: 'Bio-Tracker v2' }],
  }
}, 50)

// ── Content processor: extract/strip JSON fallback + commit turn ────────────
spindle.registerMessageContentProcessor(async (ctx) => {
  if (ctx.origin === 'render' || ctx.origin === 'update') return

  const hasJsonBlock = ctx.content.includes('<bio_patch>')
  const queued = pendingToolPatches.get(ctx.chatId) ?? []
  if (!hasJsonBlock && queued.length === 0) return

  pendingToolPatches.delete(ctx.chatId)

  const { patches: jsonPatches, cleanedContent } = hasJsonBlock
    ? extractJsonPatches(ctx.content)
    : { patches: [], cleanedContent: ctx.content }

  const allPatches = [...queued, ...jsonPatches]
  if (allPatches.length > 0) {
    await commitTurn(ctx.chatId, ctx.messageId, allPatches)
  }

  return hasJsonBlock ? { content: cleanedContent } : undefined
}, 50)

// ── Safety net if tool patches arrived without contentProcessor committing ──
spindle.on('GENERATION_ENDED', async (payload: { chatId?: string; messageId?: string; error?: unknown }) => {
  if (payload?.error || !payload?.chatId) return
  const queued = pendingToolPatches.get(payload.chatId)
  if (!queued || queued.length === 0) return
  pendingToolPatches.delete(payload.chatId)
  await commitTurn(payload.chatId, payload.messageId, queued)
})

// ── Chat switch ─────────────────────────────────────────────────────────────
spindle.on('CHAT_SWITCHED', async (raw) => {
  const payload = raw as { chatId?: string }
  const chatId = payload?.chatId ?? null
  bioStore.setActiveChatId(chatId)
  if (!chatId) return
  const [settings, state] = await Promise.all([bioStore.loadSettings(), bioStore.getState(chatId)])
  spindle.sendToFrontend({ type: 'SETTINGS_UPDATED', settings })
  spindle.sendToFrontend({ type: 'STATE_UPDATED', state })
})

// ── Frontend RPC ────────────────────────────────────────────────────────────
spindle.onFrontendMessage(async (raw) => {
  const msg = raw as FrontendToBackendMessage
  const chatId = bioStore.getActiveChatId()

  if (msg.type === 'GET_STATE') {
    const settings = await bioStore.loadSettings()
    spindle.sendToFrontend({ type: 'SETTINGS_UPDATED', settings })
    if (chatId) {
      const state = await bioStore.getState(chatId)
      spindle.sendToFrontend({ type: 'STATE_UPDATED', state })
    }
    return
  }

  if (msg.type === 'UPDATE_SETTINGS') {
    const saved = await bioStore.saveSettings(msg.settings)
    spindle.sendToFrontend({ type: 'SETTINGS_UPDATED', settings: saved })
    return
  }

  if (msg.type === 'UPDATE_STATE') {
    if (!chatId) return
    await bioStore.commitState(chatId, msg.state)
    spindle.sendToFrontend({ type: 'STATE_UPDATED', state: msg.state })
    return
  }

  if (msg.type === 'RESET_STATE') {
    if (!chatId) return
    const fresh = await bioStore.resetChat(chatId)
    spindle.sendToFrontend({ type: 'STATE_UPDATED', state: fresh })
    spindle.toast.info('Bio-Tracker state reset for this chat.')
    return
  }

  if (msg.type === 'GET_THEME') {
    try {
      const theme = await spindle.theme.getCurrent()
      spindle.sendToFrontend({
        type: 'THEME_INFO',
        mode: theme.mode,
        accent: theme.accent,
        fontScale: theme.fontScale,
        radiusScale: theme.radiusScale,
      })
    } catch {
      spindle.sendToFrontend({
        type: 'THEME_INFO',
        mode: 'dark',
        accent: { h: 210, s: 70, l: 55 },
        fontScale: 1,
        radiusScale: 1,
      })
    }
  }
})

spindle.log.info('Bio-Tracker v2 backend loaded')
