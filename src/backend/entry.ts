import { applyPatch, extractJsonPatches, normalizePatch } from './patch.ts'
import { buildCompactPrompt } from './prompt-builder.ts'
import { runTick } from './sim/tick.ts'
import { bioStore } from './store.ts'
import { clamp, parseClock } from '../shared/defaults.ts'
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
/** Tracks whether ANY commitTurn already ran for the current LLM generation turn. */
const turnCommittedChat = new Set<string>()

function advanceClockByMinutes(clock: string, minutes: number): string {
  const cur = parseClock(clock) ?? 12
  const totalMins = Math.round(cur * 60 + clamp(minutes, 1, 1440)) % 1440
  const hh = Math.floor(totalMins / 60)
  const mm = totalMins % 60
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
}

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
  swipeIndex = 0,
): Promise<TickResult> {
  const settings = await bioStore.loadSettings()
  let state = await bioStore.getState(chatId)
  let latestTime: string | null = null
  const patchActions: PatchAction[] = []

  for (const patch of patches) {
    const applied = applyPatch(state, patch)
    state = applied.state
    if (applied.newTime) latestTime = applied.newTime
    if (applied.actions.length) patchActions.push(...applied.actions)
  }

  if (!latestTime && settings.autoAdvanceMinutes > 0) {
    latestTime = advanceClockByMinutes(state.time, settings.autoAdvanceMinutes)
  }

  const result = runTick(state, latestTime, settings, patchActions)
  turnCommittedChat.add(chatId)
  await bioStore.commitState(chatId, result.state, messageId, swipeIndex)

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

const GEAR_ZONE_ENUM = [
  'head',
  'neck',
  'back',
  'outerwear',
  'top',
  'underwear_top',
  'hands',
  'bottoms',
  'underwear_bottom',
  'socks',
  'shoes',
  'accessory',
  'internal',
]

// ── Register LLM tool (`bio_patch`) ─────────────────────────────────────────
const CHARACTER_SCHEMA = {
  type: 'object',
  description:
    'Update the target character profile. When first introducing a character, fill out ALL known fields right away (species, gender, appearance, structured wornGear slots, heightCm, weightKg, hipSize, breastSize/bustShape, and hasPenis + penis/balls stats when applicable).',
  properties: {
    name: { type: 'string' },
    species: { type: 'string' },
    bodyType: { type: 'string', enum: ['humanoid', 'feral', 'serpentine', 'plant', 'slime'] },
    stomachCount: { type: 'number', enum: [1, 2], description: '1 = normal stomach, 2 = dual-chamber (e.g. Centaur Upper -> Lower).' },
    gender: { type: 'string' },
    pronouns: { type: 'string' },
    age: { type: 'string' },
    skinTone: {
      type: 'string',
      enum: ['fair', 'light', 'warm', 'tan', 'olive', 'brown', 'deep', 'pale', 'leaf', 'crimson', 'tawny', 'obsidian', 'slime'],
    },
    hair: { type: 'string' },
    eyes: { type: 'string' },
    build: { type: 'string' },
    bellyBuild: {
      type: 'string',
      enum: ['auto', 'petite', 'average', 'athletic', 'muscular', 'soft', 'fat'],
      description: 'Midriff/flat-belly shape preset for the 3D Belly model (auto infers from build & BMI).',
    },
    features: { type: 'string' },
    wornGear: {
      type: 'array',
      description:
        'Structured clothing & gear slots worn by this character (ALWAYS use this for clothing/outfits instead of plain text).',
      items: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string' },
          material: { type: 'string', enum: ['cloth', 'leather', 'metal', 'plastic', 'silicone', 'magic'] },
          zone: { type: 'string', enum: GEAR_ZONE_ENUM },
          volume: { type: 'number' },
        },
      },
    },
    addGear: {
      type: 'array',
      description: 'Equip additional clothing/gear items without replacing existing slots.',
      items: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string' },
          material: { type: 'string', enum: ['cloth', 'leather', 'metal', 'plastic', 'silicone', 'magic'] },
          zone: { type: 'string', enum: GEAR_ZONE_ENUM },
          volume: { type: 'number' },
        },
      },
    },
    removeGear: { type: 'array', items: { type: 'string' }, description: 'Names/IDs of worn items removed or stripped.' },
    heightCm: { type: 'number', description: 'Height in cm.' },
    weightKg: { type: 'number', description: 'Weight in kg.' },
    breastSize: { type: 'number', description: 'EU cup scale (0=Flat/Male, 1=A, 2=B, 3=C, 4=D, 6=F, ...).' },
    bustShape: { type: 'string', enum: ['auto', 'perky', 'natural', 'heavy', 'pendulous'] },
    hipSize: { type: 'number', description: 'Hip/ass circumference in cm — set realistically for their height, weight, and build (do not default to 90).' },
    hasPenis: { type: 'boolean', description: 'Set true for male/futa characters with a penis & balls.' },
    penisType: { type: 'string', enum: ['human', 'canine', 'equine', 'feline', 'draconic', 'demonic', 'tentacle'] },
    penisLengthCm: { type: 'number', description: 'Penis length in cm — vary realistically by height/species/build (do not default to 15).' },
    penisGirthCm: { type: 'number', description: 'Penis girth circumference in cm — vary realistically (do not default to 12).' },
    penisState: { type: 'string', enum: ['soft', 'half-hard', 'hard', 'engorged'] },
    penisCut: { type: 'string', enum: ['uncut', 'cut'] },
    ballsSize: { type: 'number', description: 'Balls size scale (1=Grape, 2=Walnut, 3=Plum, 4=Egg, 5=Kiwi, 6=Apple, ...) — vary realistically.' },
    growthProfile: { type: 'string', enum: ['balanced', 'pear', 'bust', 'all-around'] },
  },
}

const ACTIONS_SCHEMA = {
  type: 'array',
  items: {
    type: 'object',
    required: ['kind'],
    properties: {
      kind: {
        type: 'string',
        enum: [
          'rub',
          'squeeze',
          'burp',
          'swallowAir',
          'flex',
          'crush',
          'expelColon',
          'passChamber',
          'secreteNectar',
          'constrictPod',
          'formAirBubble',
          'constrictCoils',
          'thrash',
          'pushUp',
          'flip',
          'pressOut',
          'massage',
          'tease',
          'masturbate',
          'gaspAir',
          'settle',
        ],
      },
      targetId: { type: 'string' },
      volume: { type: 'number' },
    },
  },
}

const ADD_SCHEMA = {
  type: 'array',
  items: {
    type: 'object',
    required: ['organ', 'name'],
    properties: {
      organ: { type: 'string', enum: ['stomach', 'womb', 'balls'] },
      chamber: { type: 'number', enum: [0, 1], description: 'For dual-stomach preds: 0 = Upper/1st, 1 = Lower/2nd.' },
      name: { type: 'string' },
      type: { type: 'string', enum: ['Food', 'Drink', 'Prey', 'Object', 'Fluid'] },
      volume: { type: 'number', description: 'Volume in liters (1 kg ≈ 1 L).' },
      weightKg: { type: 'number', description: 'Weight in kg (converted 1:1 to liters).' },
      effect: { type: 'string', enum: ['none', 'alcohol', 'water', 'spicy', 'soothing', 'fatty', 'sedative'] },
      material: { type: 'string', enum: ['cloth', 'leather', 'metal', 'plastic', 'silicone', 'magic'] },
      zone: { type: 'string', enum: GEAR_ZONE_ENUM },
      gear: {
        type: 'array',
        description: 'Individual clothing/equipment items on prey (separate from physical appearance).',
        items: {
          type: 'object',
          required: ['name'],
          properties: {
            name: { type: 'string' },
            material: { type: 'string', enum: ['cloth', 'leather', 'metal', 'plastic', 'silicone', 'magic'] },
            zone: { type: 'string', enum: GEAR_ZONE_ENUM },
            integrity: { type: 'number' },
            volume: { type: 'number' },
          },
        },
      },
      willingness: { type: 'string', enum: ['eager', 'willing', 'reluctant', 'fighting'] },
      entry: { type: 'string', enum: ['head-first', 'feet-first'] },
      posture: { type: 'string', enum: ['curled', 'inverted', 'folded', 'crouched', 'sprawled', 'upright'] },
      depth: { type: 'string', enum: ['bottom', 'middle', 'top'] },
      heightCm: { type: 'number' },
      breastSize: { type: 'number', description: 'EU cup scale (0=Flat, 1=A, 2=B, 3=C, 4=D, ...).' },
      bustShape: { type: 'string', enum: ['auto', 'perky', 'natural', 'heavy', 'pendulous'] },
      hipSize: { type: 'number', description: 'Hip circumference in cm.' },
      skinTone: {
        type: 'string',
        enum: ['fair', 'light', 'warm', 'tan', 'olive', 'brown', 'deep', 'pale', 'leaf', 'crimson', 'tawny', 'obsidian', 'slime'],
      },
      hasPenis: { type: 'boolean' },
      penisLengthCm: { type: 'number' },
      ballsSize: { type: 'number' },
      build: { type: 'string' },
      appearance: { type: 'string' },
      pose: { type: 'string' },
      doing: { type: 'string' },
      speech: { type: 'string' },
    },
  },
}

const UPDATE_SCHEMA = {
  type: 'array',
  items: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'string' },
      willingness: { type: 'string', enum: ['eager', 'willing', 'reluctant', 'fighting'] },
      entry: { type: 'string', enum: ['head-first', 'feet-first'] },
      posture: { type: 'string', enum: ['curled', 'inverted', 'folded', 'crouched', 'sprawled', 'upright'] },
      depth: { type: 'string', enum: ['bottom', 'middle', 'top'] },
      hold: { type: 'boolean' },
      sleeping: { type: 'boolean' },
      arousal: { type: 'number' },
      heightCm: { type: 'number' },
      breastSize: { type: 'number' },
      bustShape: { type: 'string', enum: ['auto', 'perky', 'natural', 'heavy', 'pendulous'] },
      hipSize: { type: 'number' },
      skinTone: {
        type: 'string',
        enum: ['fair', 'light', 'warm', 'tan', 'olive', 'brown', 'deep', 'pale', 'leaf', 'crimson', 'tawny', 'obsidian', 'slime'],
      },
      hasPenis: { type: 'boolean' },
      penisLengthCm: { type: 'number' },
      ballsSize: { type: 'number' },
      pose: { type: 'string' },
      doing: { type: 'string' },
      speech: { type: 'string' },
    },
  },
}

const REMOVE_SCHEMA = {
  type: 'array',
  items: { type: 'string' },
}

const BODY_SCHEMA = {
  type: 'object',
  description: 'Update Body/Anatomy & NSFW module states (arousal, plugged, pussyState, mouthState, inflation, pregnancy, eggs).',
  properties: {
    arousal: { type: 'number' },
    edgeLock: { type: 'boolean' },
    pregnant: { type: 'boolean' },
    pregCount: { type: 'number' },
    pregProgress: { type: 'number' },
    inflateGasL: { type: 'number' },
    inflateLiquidL: { type: 'number' },
    anatomy: {
      type: 'object',
      properties: {
        plugged: { type: 'boolean' },
        bustFlush: { type: 'boolean' },
        bustMilk: { type: 'boolean' },
        assSpread: { type: 'boolean' },
        assSlapped: { type: 'boolean' },
        assSlick: { type: 'boolean' },
        assCream: { type: 'boolean' },
        pussyState: { type: 'string', enum: ['calm', 'aroused', 'soaked', 'creampied'] },
        wombState: { type: 'string', enum: ['empty', 'ovulating', 'entering', 'flooding', 'bloated'] },
        mouthState: { type: 'string', enum: ['closed', 'parted', 'tongue-out', 'wide-open', 'cum-filled'] },
      },
    },
  },
}

spindle.registerTool({
  name: 'bio_patch',
  display_name: 'Bio-Tracker Update',
  description:
    'Record what changed this turn in the character tracker (time/advanceMinutes, activity, added/updated/removed items, pred/prey actions, suppressing). Always advance time via advanceMinutes (even 1-15 min for dialogue/action turns) whenever story time moves forward. Use `actors` array when updating 2+ characters in the same turn.',
  inline_available: true,
  parameters: {
    type: 'object',
    properties: {
      actor: {
        type: 'string',
        description: 'Optional character id or name to target a single character (defaults to active character; auto-creates a new NPC if not found).',
      },
      actors: {
        type: 'array',
        description:
          'Batch multiple per-character updates in ONE bio_patch call (use whenever 2+ predators/NPCs are created or updated in the same turn).',
        items: {
          type: 'object',
          required: ['actor'],
          properties: {
            actor: { type: 'string', description: 'Character name or id (auto-creates NPC if new).' },
            inScene: { type: 'boolean' },
            activity: { type: 'string', enum: ['resting', 'normal', 'active', 'strenuous'] },
            suppressing: { type: 'boolean' },
            sleeping: { type: 'boolean' },
            colonClenching: { type: 'boolean' },
            character: CHARACTER_SCHEMA,
            body: BODY_SCHEMA,
            add: ADD_SCHEMA,
            update: UPDATE_SCHEMA,
            remove: REMOVE_SCHEMA,
            actions: ACTIONS_SCHEMA,
          },
        },
      },
      inScene: { type: 'boolean', description: 'Mark targeted character as present in or absent from the current scene.' },
      time: { type: 'string', description: 'Exact new story clock in HH:MM format (or use advanceMinutes instead).' },
      advanceMinutes: {
        type: 'number',
        description:
          'Preferred way to advance the story clock by N minutes — use even for short 1-15 min turns (e.g. 2, 5, 10, 30, 120). Do not wait for 30+ min.',
      },
      activity: { type: 'string', enum: ['resting', 'normal', 'active', 'strenuous'] },
      suppressing: { type: 'boolean' },
      sleeping: { type: 'boolean' },
      colonClenching: { type: 'boolean' },
      note: { type: 'string' },
      character: CHARACTER_SCHEMA,
      body: BODY_SCHEMA,
      actions: ACTIONS_SCHEMA,
      add: ADD_SCHEMA,
      update: UPDATE_SCHEMA,
      remove: REMOVE_SCHEMA,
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
  const otherSummaries = st.actors
    .filter((a) => a.id !== st.activeActorId && a.inScene)
    .map((a) => {
      const aItems = a.items.map((p) => `${p.name}(${p.lifeState} ${Math.round(p.progress)}%)`).join(', ')
      return `${a.character.name || a.id}: ${aItems || 'empty'}`
    })
    .join(' | ')
  const nowLine =
    `Now (${st.time}): Stomach ${t.totalBellyL}/${t.capacityL}L (solid:${t.solidL}L slurry:${t.slurryL}L) | ` +
    `Acid ${Math.round(st.acid)}% | Indigestion ${Math.round(st.indigestion)}% | ` +
    `Belly: ${t.sizeLabel} (${t.shape}, ${t.feel}, ${t.loudnessLabel})` +
    (preySummary ? ` | Prey: ${preySummary}` : '') +
    (otherSummaries ? ` | Other in-scene: ${otherSummaries}` : '')

  spindle.log.info(`[Bio-Tracker v2] TOOL_INVOCATION committed for ${chatId}: ${nowLine}`)

  const stopRule = alreadyCalled
    ? 'STOP calling bio_patch — you already updated this turn. Narrate the outcomes above now.'
    : 'Narrate these updated outcomes accurately. Do NOT call bio_patch again this turn.'

  return `${eventLine}${nowLine}\n${stopRule}`
})

// ── Pre-generation prompt interceptor ───────────────────────────────────────
spindle.registerInterceptor(async (messages, context) => {
  const ctx = context as { chatId?: string; generationType?: string }
  const chatId = ctx?.chatId
  if (!chatId) return messages

  toolCommittedChat.delete(chatId)
  turnCommittedChat.delete(chatId)
  bioStore.setActiveChatId(chatId)
  const settings = await bioStore.loadSettings()
  const isReplacement = ctx.generationType === 'swipe' || ctx.generationType === 'regenerate'
  const state = await bioStore.prepareTurnBaseline(chatId, isReplacement)
  if (isReplacement) {
    spindle.sendToFrontend({ type: 'STATE_UPDATED', state })
  }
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
      // Snapshot the already-committed state under this messageId + swipeIndex for clean rollback
      await bioStore.commitState(ctx.chatId, currentState, ctx.messageId, ctx.swipeIndex ?? 0)
      toolCommittedChat.delete(ctx.chatId)
    }
    return
  }

  toolCommittedChat.delete(ctx.chatId)

  const { patches: jsonPatches, cleanedContent } = hasJsonBlock
    ? extractJsonPatches(ctx.content)
    : { patches: [], cleanedContent: ctx.content }

  if (jsonPatches.length > 0 || hasQueuedUiActions) {
    await commitTurn(ctx.chatId, ctx.messageId, jsonPatches, ctx.swipeIndex ?? 0)
  }

  return hasJsonBlock ? { content: cleanedContent } : undefined
}, 50)

// ── Safety net if queued UI actions weren't committed yet ───────────────────
spindle.on('GENERATION_ENDED', async (raw) => {
  const payload = raw as { chatId?: string; messageId?: string; error?: unknown }
  if (payload?.error || !payload?.chatId) return
  const alreadyCommitted = toolCommittedChat.has(payload.chatId)
  const turnRan = turnCommittedChat.has(payload.chatId)
  toolCommittedChat.delete(payload.chatId)
  turnCommittedChat.delete(payload.chatId)

  const settings = await bioStore.loadSettings()
  const currentState = await bioStore.getState(payload.chatId)
  if (alreadyCommitted && payload.messageId) {
    await bioStore.commitState(payload.chatId, currentState, payload.messageId, 0)
  }
  if (currentState.pendingActions.length > 0) {
    await commitTurn(payload.chatId, payload.messageId, [])
    return
  }
  // Optional auto-advance fallback when the LLM skipped calling bio_patch completely
  if (!turnRan && settings.autoAdvanceMinutes > 0) {
    await commitTurn(payload.chatId, payload.messageId, [])
  }
})

// ── Swipe navigation / deletion rollback ────────────────────────────────────
spindle.on('MESSAGE_SWIPED', async (payload) => {
  const chatId = payload?.chatId
  const messageId = payload?.message?.id
  if (!chatId || !messageId) return
  if (payload.action === 'navigated' || payload.action === 'deleted') {
    const activeSwipe = typeof payload.message.swipe_id === 'number' ? payload.message.swipe_id : payload.swipeId
    const restored = await bioStore.restoreSwipe(chatId, messageId, activeSwipe)
    if (restored && chatId === bioStore.getActiveChatId()) {
      spindle.sendToFrontend({ type: 'STATE_UPDATED', state: restored })
      spindle.log.info(`[Bio-Tracker v2] Restored swipe ${activeSwipe} for message ${messageId}`)
    }
  }
})

// ── Message deletion rollback ───────────────────────────────────────────────
spindle.on('MESSAGE_DELETED', async (raw) => {
  const payload = raw as { chatId?: string; messageId?: string; id?: string; message?: { id?: string } }
  const chatId = payload?.chatId ?? bioStore.getActiveChatId()
  const messageId = payload?.messageId ?? payload?.id ?? payload?.message?.id
  if (!chatId || !messageId) return
  const restored = await bioStore.handleMessageDeleted(chatId, messageId)
  if (restored && chatId === bioStore.getActiveChatId()) {
    spindle.sendToFrontend({ type: 'STATE_UPDATED', state: restored })
    spindle.toast.info('Bio-Tracker rolled back after message delete.')
  }
})

// ── Chat fork inheritance ───────────────────────────────────────────────────
spindle.on('CHAT_FORKED', async (payload) => {
  const p = payload as { sourceChatId?: string; forkedChatId?: string }
  if (p?.sourceChatId && p?.forkedChatId) {
    await bioStore.copyChatState(p.sourceChatId, p.forkedChatId)
  }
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
