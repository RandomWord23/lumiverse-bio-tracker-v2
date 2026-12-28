import { applyPatch, extractJsonPatches, normalizePatch } from './patch.ts'
import { buildCompactPrompt } from './prompt-builder.ts'
import { runTick } from './sim/tick.ts'
import { bioStore } from './store.ts'
import { computeBellyTelemetry } from '../shared/telemetry.ts'
import type {
  BioPatch,
  BioSettings,
  FrontendToBackendMessage,
  PatchAction,
  TickEvent,
  TickResult,
} from '../shared/schema'

declare const spindle: import('lumiverse-spindle-types').SpindleAPI

/** Tracks whether a tool call already committed state during the current turn. */
const toolCommittedChat = new Set<string>()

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
): Promise<TickResult> {
  const settings = await bioStore.loadSettings()
  let state = await bioStore.getBaselineForMessage(chatId, messageId)
  let latestTime: string | null = null
  const patchActions: PatchAction[] = []

  for (const patch of patches) {
    const applied = applyPatch(state, patch)
    state = applied.state
    if (applied.newTime) latestTime = applied.newTime
    if (applied.actions.length) patchActions.push(...applied.actions)
  }

  const result = runTick(state, latestTime, settings, patchActions)
  await bioStore.commitState(chatId, result.state, messageId)

  emitToasts(settings, result.events)
  if (chatId === bioStore.getActiveChatId()) {
    spindle.sendToFrontend({
      type: 'STATE_UPDATED',
      state: result.state,
      events: result.events,
    })
  }
  return result
}

// ── Register LLM tool (`bio_patch`) ─────────────────────────────────────────
spindle.registerTool({
  name: 'bio_patch',
  display_name: 'Bio-Tracker Update',
  description:
    'Record only what changed this turn in the character tracker (time, activity, added/updated/removed items, pred/prey actions, suppressing).',
  inline_available: true,
  parameters: {
    type: 'object',
    properties: {
      time: { type: 'string', description: 'New story clock in HH:MM format.' },
      activity: { type: 'string', enum: ['resting', 'normal', 'active', 'strenuous'] },
      suppressing: { type: 'boolean' },
      note: { type: 'string' },
      actions: {
        type: 'array',
        items: {
          type: 'object',
          required: ['kind'],
          properties: {
            kind: {
              type: 'string',
              enum: ['rub', 'squeeze', 'burp', 'swallowAir', 'expelColon', 'thrash', 'pushUp', 'settle'],
            },
            targetId: { type: 'string' },
            volume: { type: 'number' },
          },
        },
      },
      add: {
        type: 'array',
        items: {
          type: 'object',
          required: ['organ', 'name'],
          properties: {
            organ: { type: 'string', enum: ['stomach', 'womb', 'balls'] },
            name: { type: 'string' },
            type: { type: 'string', enum: ['Food', 'Drink', 'Prey', 'Fluid'] },
            volume: { type: 'number', description: 'Volume in liters (1 kg ≈ 1 L).' },
            weightKg: { type: 'number', description: 'Weight in kg (converted 1:1 to liters).' },
            effect: { type: 'string', enum: ['none', 'alcohol', 'water', 'spicy', 'soothing', 'fatty', 'sedative'] },
            willingness: { type: 'string', enum: ['eager', 'willing', 'reluctant', 'fighting'] },
            entry: { type: 'string', enum: ['head-first', 'feet-first'] },
            depth: { type: 'string', enum: ['bottom', 'middle', 'top'] },
            heightCm: { type: 'number' },
            build: { type: 'string' },
            appearance: { type: 'string' },
            pose: { type: 'string' },
            doing: { type: 'string' },
            speech: { type: 'string' },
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
            willingness: { type: 'string', enum: ['eager', 'willing', 'reluctant', 'fighting'] },
            entry: { type: 'string', enum: ['head-first', 'feet-first'] },
            depth: { type: 'string', enum: ['bottom', 'middle', 'top'] },
            hold: { type: 'boolean' },
            pose: { type: 'string' },
            doing: { type: 'string' },
            speech: { type: 'string' },
          },
        },
      },
      remove: {
        type: 'array',
        items: { type: 'string' },
      },
    },
  },
})

spindle.on('TOOL_INVOCATION', async (payload): Promise<string> => {
  if (payload.toolName !== 'bio_patch') return ''
  const chatId = bioStore.getActiveChatId()
  if (!chatId) return 'No active chat. Stop calling tools and write your reply now.'

  const patch = normalizePatch(payload.args)
  if (!patch) {
    spindle.log.warn(`[Bio-Tracker v2] Ignored empty/invalid bio_patch args: ${JSON.stringify(payload.args)}`)
    return 'No valid changes recognized. Do NOT call bio_patch again — write your narrative reply now.'
  }

  const alreadyCalled = toolCommittedChat.has(chatId)
  const result = await commitTurn(chatId, undefined, [patch])
  toolCommittedChat.add(chatId)

  // Return the post-tick outcomes & current state right inside the tool result
  // so the LLM narrates THIS turn accurately (no 1-turn lag!).
  const st = result.state
  const t = computeBellyTelemetry(st)
  const preySummary = st.items
    .filter((i) => i.organ === 'stomach' && i.type === 'Prey')
    .map((p) => `${p.name}: ${p.lifeState} ${Math.round(p.progress)}%${p.headSubmerged ? ' (head under)' : ''}`)
    .join('; ')
  const eventLine =
    result.events.length > 0 ? `Events: ${result.events.map((e) => e.message).join(' | ')}\n` : ''
  const nowLine =
    `Now (${st.time}): Stomach ${t.totalBellyL}/${t.capacityL}L (solid:${t.solidL}L slurry:${t.slurryL}L) | ` +
    `Acid ${Math.round(st.acid)}% | Indigestion ${Math.round(st.indigestion)}% | ` +
    `Belly: ${t.shape}, ${t.feel}, ${t.loudnessLabel}` +
    (preySummary ? ` | Prey: ${preySummary}` : '')

  spindle.log.info(`[Bio-Tracker v2] TOOL_INVOCATION committed for ${chatId}: ${nowLine}`)

  const stopRule = alreadyCalled
    ? 'STOP calling bio_patch — you already updated this turn. Narrate the outcomes above now.'
    : 'Narrate these updated outcomes accurately. Do NOT call bio_patch again this turn.'

  return `${eventLine}${nowLine}\n${stopRule}`
})

// ── Pre-generation prompt interceptor ───────────────────────────────────────
spindle.registerInterceptor(async (messages, context) => {
  const ctx = context as { chatId?: string }
  const chatId = ctx?.chatId
  if (!chatId) return messages

  toolCommittedChat.delete(chatId)
  bioStore.setActiveChatId(chatId)
  const settings = await bioStore.loadSettings()
  const state = await bioStore.getState(chatId)
  const promptText = buildCompactPrompt(state, settings)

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

// ── Content processor: strip JSON fallback + execute queued actions/ticks ───
spindle.registerMessageContentProcessor(async (ctx) => {
  if (ctx.origin === 'render') return

  const hasJsonBlock = ctx.content.includes('<bio_patch>')
  if (ctx.origin === 'update' && !hasJsonBlock) return

  const currentState = await bioStore.getState(ctx.chatId)
  const hasQueuedUiActions = currentState.pendingActions.length > 0
  const alreadyCommitted = toolCommittedChat.has(ctx.chatId)

  if (!hasJsonBlock && !hasQueuedUiActions) {
    if (alreadyCommitted) {
      // Snapshot the already-committed state under this messageId for clean rollback
      await bioStore.commitState(ctx.chatId, currentState, ctx.messageId)
      toolCommittedChat.delete(ctx.chatId)
    }
    return
  }

  toolCommittedChat.delete(ctx.chatId)

  const { patches: jsonPatches, cleanedContent } = hasJsonBlock
    ? extractJsonPatches(ctx.content)
    : { patches: [], cleanedContent: ctx.content }

  if (jsonPatches.length > 0 || hasQueuedUiActions) {
    await commitTurn(ctx.chatId, ctx.messageId, jsonPatches)
  }

  return hasJsonBlock ? { content: cleanedContent } : undefined
}, 50)

// ── Safety net if queued UI actions weren't committed yet ───────────────────
spindle.on('GENERATION_ENDED', async (raw) => {
  const payload = raw as { chatId?: string; messageId?: string; error?: unknown }
  if (payload?.error || !payload?.chatId) return
  toolCommittedChat.delete(payload.chatId)
  const currentState = await bioStore.getState(payload.chatId)
  if (currentState.pendingActions.length === 0) return

  await commitTurn(payload.chatId, payload.messageId, [])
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
