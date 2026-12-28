import { clamp, cloneState, parseClock } from '../shared/defaults.ts'
import type {
  ActivityLevel,
  BioPatch,
  BioState,
  ConsumableEffect,
  EntryOrientation,
  ItemType,
  Organ,
  PatchAction,
  PatchAddItem,
  PatchUpdateItem,
  StackDepth,
  Willingness,
} from '../shared/schema'

const VALID_ORGANS: ReadonlySet<string> = new Set(['stomach', 'womb', 'balls'])
const VALID_TYPES: ReadonlySet<string> = new Set(['Food', 'Drink', 'Prey', 'Fluid'])
const VALID_WILL: ReadonlySet<string> = new Set(['eager', 'willing', 'reluctant', 'fighting'])
const VALID_ENTRY: ReadonlySet<string> = new Set(['head-first', 'feet-first'])
const VALID_DEPTH: ReadonlySet<string> = new Set(['bottom', 'middle', 'top'])
const VALID_EFFECTS: ReadonlySet<string> = new Set([
  'none',
  'alcohol',
  'water',
  'spicy',
  'soothing',
  'fatty',
  'sedative',
])
const VALID_ACTIVITY: ReadonlySet<string> = new Set(['resting', 'normal', 'active', 'strenuous'])
const VALID_ACTIONS: ReadonlySet<string> = new Set([
  'rub',
  'squeeze',
  'burp',
  'swallowAir',
  'expelColon',
  'thrash',
  'pushUp',
  'settle',
])

const PATCH_TAG_RE = /<bio_patch>([\s\S]*?)<\/bio_patch>/gi

function shortStr(val: unknown, max: number): string | undefined {
  if (typeof val !== 'string') return undefined
  const s = val.trim()
  return s ? s.slice(0, max) : undefined
}

/** Attempt lightweight JSON repair (strip markdown fences, trailing commas). */
export function parseRelaxedJson(raw: string): Record<string, unknown> | null {
  let cleaned = raw.trim()
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim()
  const firstBrace = cleaned.indexOf('{')
  const lastBrace = cleaned.lastIndexOf('}')
  if (firstBrace === -1 || lastBrace <= firstBrace) return null
  cleaned = cleaned.slice(firstBrace, lastBrace + 1)
  cleaned = cleaned.replace(/,\s*([}\]])/g, '$1')
  try {
    const parsed = JSON.parse(cleaned)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null
  } catch {
    return null
  }
}

export function extractJsonPatches(content: string): {
  patches: BioPatch[]
  cleanedContent: string
} {
  const patches: BioPatch[] = []
  const cleanedContent = content
    .replace(PATCH_TAG_RE, (_match, inner: string) => {
      const obj = parseRelaxedJson(inner)
      if (obj) {
        const patch = normalizePatch(obj)
        if (patch) patches.push(patch)
      }
      return ''
    })
    .replace(/\n{3,}/g, '\n\n')
    .trimEnd()
  return { patches, cleanedContent }
}

export function normalizePatch(raw: Record<string, unknown>): BioPatch | null {
  const patch: BioPatch = {}
  let hasAnything = false

  if (typeof raw.time === 'string' && parseClock(raw.time) !== null) {
    patch.time = raw.time.trim()
    hasAnything = true
  }

  if (typeof raw.activity === 'string' && VALID_ACTIVITY.has(raw.activity)) {
    patch.activity = raw.activity as ActivityLevel
    hasAnything = true
  }

  if (typeof raw.suppressing === 'boolean') {
    patch.suppressing = raw.suppressing
    hasAnything = true
  }

  const note = shortStr(raw.note, 200)
  if (note) {
    patch.note = note
    hasAnything = true
  }

  if (raw.character && typeof raw.character === 'object' && !Array.isArray(raw.character)) {
    const c = raw.character as Record<string, unknown>
    const out: BioPatch['character'] = {}
    if (typeof c.name === 'string') out.name = c.name.trim().slice(0, 80)
    if (typeof c.heightCm === 'number' && Number.isFinite(c.heightCm)) out.heightCm = clamp(c.heightCm, 20, 500)
    if (typeof c.weightKg === 'number' && Number.isFinite(c.weightKg)) out.weightKg = clamp(c.weightKg, 1, 5000)
    if (typeof c.breastSize === 'number' && Number.isFinite(c.breastSize)) out.breastSize = clamp(c.breastSize, 0, 50)
    if (typeof c.hipSize === 'number' && Number.isFinite(c.hipSize)) out.hipSize = clamp(c.hipSize, 20, 500)
    if (Object.keys(out).length > 0) {
      patch.character = out
      hasAnything = true
    }
  }

  if (Array.isArray(raw.actions)) {
    const actions: PatchAction[] = []
    for (const entry of raw.actions) {
      if (!entry || typeof entry !== 'object') continue
      const e = entry as Record<string, unknown>
      if (typeof e.kind !== 'string' || !VALID_ACTIONS.has(e.kind)) continue
      const act: PatchAction = { kind: e.kind as PatchAction['kind'] }
      if (typeof e.targetId === 'string' && e.targetId.trim()) act.targetId = e.targetId.trim()
      if (typeof e.volume === 'number' && Number.isFinite(e.volume)) act.volume = clamp(e.volume, 0.2, 20)
      actions.push(act)
    }
    if (actions.length > 0) {
      patch.actions = actions
      hasAnything = true
    }
  }

  if (Array.isArray(raw.add)) {
    const adds: PatchAddItem[] = []
    for (const entry of raw.add) {
      if (!entry || typeof entry !== 'object') continue
      const e = entry as Record<string, unknown>
      const organ = typeof e.organ === 'string' && VALID_ORGANS.has(e.organ) ? (e.organ as Organ) : 'stomach'
      const name = shortStr(e.name, 80) ?? ''
      // Accept volume (L) OR weightKg (1 kg ≈ 1 L)
      const rawVol =
        typeof e.volume === 'number' && Number.isFinite(e.volume)
          ? e.volume
          : typeof e.weightKg === 'number' && Number.isFinite(e.weightKg)
            ? e.weightKg
            : 0
      const volume = Math.max(0, rawVol)
      if (!name || volume <= 0) continue

      const item: PatchAddItem = { organ, name, volume }
      if (typeof e.type === 'string' && VALID_TYPES.has(e.type)) item.type = e.type as ItemType
      if (typeof e.effect === 'string' && VALID_EFFECTS.has(e.effect)) item.effect = e.effect as ConsumableEffect
      if (typeof e.willingness === 'string' && VALID_WILL.has(e.willingness)) item.willingness = e.willingness as Willingness
      if (typeof e.entry === 'string' && VALID_ENTRY.has(e.entry)) item.entry = e.entry as EntryOrientation
      if (typeof e.depth === 'string' && VALID_DEPTH.has(e.depth)) item.depth = e.depth as StackDepth
      if (typeof e.stamina === 'number' && Number.isFinite(e.stamina)) item.stamina = clamp(e.stamina, 0, 100)
      if (typeof e.gearIntegrity === 'number' && Number.isFinite(e.gearIntegrity)) {
        item.gearIntegrity = clamp(e.gearIntegrity, 0, 100)
      }
      if (typeof e.remainsFraction === 'number' && Number.isFinite(e.remainsFraction)) {
        item.remainsFraction = clamp(e.remainsFraction, 0, 0.3)
      }
      if (typeof e.hold === 'boolean') item.hold = e.hold
      if (typeof e.heightCm === 'number' && Number.isFinite(e.heightCm)) item.heightCm = clamp(e.heightCm, 10, 500)
      const build = shortStr(e.build, 60)
      if (build) item.build = build
      const appearance = shortStr(e.appearance, 120)
      if (appearance) item.appearance = appearance
      const pose = shortStr(e.pose, 60)
      if (pose) item.pose = pose
      const doing = shortStr(e.doing, 60)
      if (doing) item.doing = doing
      const speech = shortStr(e.speech, 100)
      if (speech) item.speech = speech
      const itemNote = shortStr(e.note, 140)
      if (itemNote) item.note = itemNote
      adds.push(item)
    }
    if (adds.length > 0) {
      patch.add = adds
      hasAnything = true
    }
  }

  if (Array.isArray(raw.update)) {
    const updates: PatchUpdateItem[] = []
    for (const entry of raw.update) {
      if (!entry || typeof entry !== 'object') continue
      const e = entry as Record<string, unknown>
      const id = shortStr(e.id, 30) ?? ''
      if (!id) continue
      const upd: PatchUpdateItem = { id }
      if (typeof e.organ === 'string' && VALID_ORGANS.has(e.organ)) upd.organ = e.organ as Organ
      const name = shortStr(e.name, 80)
      if (name) upd.name = name
      if (typeof e.type === 'string' && VALID_TYPES.has(e.type)) upd.type = e.type as ItemType
      if (typeof e.volume === 'number' && Number.isFinite(e.volume)) upd.volume = Math.max(0.01, e.volume)
      if (typeof e.progress === 'number' && Number.isFinite(e.progress)) upd.progress = clamp(e.progress, 0, 100)
      if (typeof e.effect === 'string' && VALID_EFFECTS.has(e.effect)) upd.effect = e.effect as ConsumableEffect
      if (typeof e.willingness === 'string' && VALID_WILL.has(e.willingness)) upd.willingness = e.willingness as Willingness
      if (typeof e.entry === 'string' && VALID_ENTRY.has(e.entry)) upd.entry = e.entry as EntryOrientation
      if (typeof e.depth === 'string' && VALID_DEPTH.has(e.depth)) upd.depth = e.depth as StackDepth
      if (typeof e.stamina === 'number' && Number.isFinite(e.stamina)) upd.stamina = clamp(e.stamina, 0, 100)
      if (typeof e.gearIntegrity === 'number' && Number.isFinite(e.gearIntegrity)) {
        upd.gearIntegrity = clamp(e.gearIntegrity, 0, 100)
      }
      if (typeof e.hold === 'boolean') upd.hold = e.hold
      if (typeof e.heightCm === 'number' && Number.isFinite(e.heightCm)) upd.heightCm = clamp(e.heightCm, 10, 500)
      if (typeof e.build === 'string') upd.build = e.build.trim().slice(0, 60)
      if (typeof e.appearance === 'string') upd.appearance = e.appearance.trim().slice(0, 120)
      if (typeof e.pose === 'string') upd.pose = e.pose.trim().slice(0, 60)
      if (typeof e.doing === 'string') upd.doing = e.doing.trim().slice(0, 60)
      if (typeof e.speech === 'string') upd.speech = e.speech.trim().slice(0, 100)
      if (typeof e.note === 'string') upd.note = e.note.trim().slice(0, 140)
      updates.push(upd)
    }
    if (updates.length > 0) {
      patch.update = updates
      hasAnything = true
    }
  }

  if (Array.isArray(raw.remove)) {
    const removes = raw.remove
      .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
      .map((x) => x.trim())
    if (removes.length > 0) {
      patch.remove = removes
      hasAnything = true
    }
  }

  return hasAnything ? patch : null
}

/**
 * Pure applier: returns a new BioState with delta patch applied + extracted actions.
 */
export function applyPatch(
  base: BioState,
  patch: BioPatch,
): { state: BioState; newTime: string | null; actions: PatchAction[] } {
  const next = cloneState(base)
  const clockNow = parseClock(patch.time ?? next.time) ?? 12

  if (patch.character) next.character = { ...next.character, ...patch.character }
  if (patch.activity) next.activity = patch.activity
  if (typeof patch.suppressing === 'boolean') next.suppressing = patch.suppressing

  if (patch.remove?.length) {
    const dropIds = new Set(patch.remove)
    next.items = next.items.filter((item) => !dropIds.has(item.id))
  }

  if (patch.update?.length) {
    const byId = new Map(patch.update.map((u) => [u.id, u]))
    next.items = next.items.map((item) => {
      const upd = byId.get(item.id)
      if (!upd) return item
      return {
        ...item,
        organ: upd.organ ?? item.organ,
        name: upd.name ?? item.name,
        type: upd.type ?? item.type,
        volume: upd.volume ?? item.volume,
        progress: upd.progress ?? item.progress,
        effect: upd.effect ?? item.effect,
        willingness: upd.willingness ?? item.willingness,
        entry: upd.entry ?? item.entry,
        depth: upd.depth ?? item.depth,
        stamina: upd.stamina ?? item.stamina,
        gearIntegrity: upd.gearIntegrity ?? item.gearIntegrity,
        hold: upd.hold ?? item.hold,
        heightCm: upd.heightCm ?? item.heightCm,
        build: upd.build !== undefined ? upd.build : item.build,
        appearance: upd.appearance !== undefined ? upd.appearance : item.appearance,
        pose: upd.pose !== undefined ? upd.pose : item.pose,
        doing: upd.doing !== undefined ? upd.doing : item.doing,
        speech: upd.speech !== undefined ? upd.speech : item.speech,
        note: upd.note !== undefined ? upd.note : item.note,
      }
    })
  }

  if (patch.add?.length) {
    const existingStomachCount = next.items.filter((i) => i.organ === 'stomach').length
    let offset = 0
    for (const add of patch.add) {
      const vol = add.volume ?? add.weightKg ?? 0.5
      const type: ItemType = add.type ?? 'Food'
      const will: Willingness = add.willingness ?? 'reluctant'
      const autoDepth: StackDepth =
        add.depth ?? (existingStomachCount + offset === 0 ? 'bottom' : existingStomachCount + offset === 1 ? 'middle' : 'top')
      offset++
      const id = `i${next.nextItemId++}`
      next.items.push({
        id,
        organ: add.organ,
        name: add.name,
        type,
        initialVolume: vol,
        volume: vol,
        remainsFraction: add.remainsFraction ?? (type === 'Prey' ? 0.08 : 0),
        progress: 0,
        effect: add.effect ?? 'none',
        hold: add.hold ?? false,
        willingness: will,
        entry: add.entry ?? 'head-first',
        depth: autoDepth,
        submersion: 20,
        headSubmerged: false,
        lifeState: type === 'Prey' ? 'alert' : 'dead',
        stamina: add.stamina ?? 100,
        breath: 100,
        gearIntegrity: add.gearIntegrity ?? (type === 'Prey' ? 100 : 0),
        zones: { head: 100, torso: 100, legs: 100 },
        morale: will === 'willing' || will === 'eager' ? 'Calm / Content' : 'Defiant',
        struggleRate: 0,
        addedAt: clockNow,
        heightCm: add.heightCm,
        build: add.build,
        appearance: add.appearance,
        pose: add.pose,
        doing: add.doing,
        speech: add.speech,
        note: add.note,
      })
    }
  }

  if (patch.note) {
    next.recentEvents = [...next.recentEvents.slice(-11), patch.note]
  }

  return { state: next, newTime: patch.time ?? null, actions: patch.actions ?? [] }
}
