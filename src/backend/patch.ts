import { clamp, cloneState, parseClock } from '../shared/defaults.ts'
import type {
  BioPatch,
  BioState,
  ItemType,
  Organ,
  PatchAddItem,
  PatchUpdateItem,
  Willingness,
} from '../shared/schema'

const VALID_ORGANS: ReadonlySet<string> = new Set(['stomach', 'bowels', 'womb', 'balls'])
const VALID_TYPES: ReadonlySet<string> = new Set(['Food', 'Drink', 'Prey', 'Waste', 'Fluid'])
const VALID_WILL: ReadonlySet<string> = new Set(['willing', 'reluctant', 'fighting'])

const PATCH_TAG_RE = /<bio_patch>([\s\S]*?)<\/bio_patch>/gi

/** Attempt lightweight JSON repair (strip markdown fences, trailing commas). */
export function parseRelaxedJson(raw: string): Record<string, unknown> | null {
  let cleaned = raw.trim()
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim()
  const firstBrace = cleaned.indexOf('{')
  const lastBrace = cleaned.lastIndexOf('}')
  if (firstBrace === -1 || lastBrace <= firstBrace) return null
  cleaned = cleaned.slice(firstBrace, lastBrace + 1)
  // Remove trailing commas before } or ]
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

/**
 * Extract all `<bio_patch>...</bio_patch>` blocks from assistant text,
 * parse them into validated BioPatch objects, and return cleaned text.
 */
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

/** Normalize and validate an untrusted patch object (from tool args or JSON block). */
export function normalizePatch(raw: Record<string, unknown>): BioPatch | null {
  const patch: BioPatch = {}
  let hasAnything = false

  if (typeof raw.time === 'string' && parseClock(raw.time) !== null) {
    patch.time = raw.time.trim()
    hasAnything = true
  }

  if (typeof raw.suppressing === 'boolean') {
    patch.suppressing = raw.suppressing
    hasAnything = true
  }

  if (typeof raw.note === 'string' && raw.note.trim()) {
    patch.note = raw.note.trim().slice(0, 200)
    hasAnything = true
  }

  if (raw.character && typeof raw.character === 'object' && !Array.isArray(raw.character)) {
    const c = raw.character as Record<string, unknown>
    const out: BioPatch['character'] = {}
    if (typeof c.name === 'string') out.name = c.name.trim().slice(0, 80)
    if (typeof c.heightCm === 'number' && Number.isFinite(c.heightCm)) out.heightCm = clamp(c.heightCm, 20, 500)
    if (typeof c.weightKg === 'number' && Number.isFinite(c.weightKg)) out.weightKg = clamp(c.weightKg, 1, 2000)
    if (typeof c.breastSize === 'number' && Number.isFinite(c.breastSize)) out.breastSize = clamp(c.breastSize, 0, 50)
    if (typeof c.hipSize === 'number' && Number.isFinite(c.hipSize)) out.hipSize = clamp(c.hipSize, 20, 500)
    if (Object.keys(out).length > 0) {
      patch.character = out
      hasAnything = true
    }
  }

  if (Array.isArray(raw.add)) {
    const adds: PatchAddItem[] = []
    for (const entry of raw.add) {
      if (!entry || typeof entry !== 'object') continue
      const e = entry as Record<string, unknown>
      const organ = typeof e.organ === 'string' && VALID_ORGANS.has(e.organ) ? (e.organ as Organ) : 'stomach'
      const name = typeof e.name === 'string' ? e.name.trim().slice(0, 80) : ''
      const volume = typeof e.volume === 'number' && Number.isFinite(e.volume) ? Math.max(0.01, e.volume) : 0
      if (!name || volume <= 0) continue
      const item: PatchAddItem = { organ, name, volume }
      if (typeof e.type === 'string' && VALID_TYPES.has(e.type)) item.type = e.type as ItemType
      if (typeof e.willingness === 'string' && VALID_WILL.has(e.willingness)) {
        item.willingness = e.willingness as Willingness
      }
      if (typeof e.stamina === 'number' && Number.isFinite(e.stamina)) item.stamina = clamp(e.stamina, 0, 100)
      if (typeof e.note === 'string' && e.note.trim()) item.note = e.note.trim().slice(0, 160)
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
      const id = typeof e.id === 'string' ? e.id.trim() : ''
      if (!id) continue
      const upd: PatchUpdateItem = { id }
      if (typeof e.organ === 'string' && VALID_ORGANS.has(e.organ)) upd.organ = e.organ as Organ
      if (typeof e.name === 'string' && e.name.trim()) upd.name = e.name.trim().slice(0, 80)
      if (typeof e.type === 'string' && VALID_TYPES.has(e.type)) upd.type = e.type as ItemType
      if (typeof e.volume === 'number' && Number.isFinite(e.volume)) upd.volume = Math.max(0.01, e.volume)
      if (typeof e.progress === 'number' && Number.isFinite(e.progress)) upd.progress = clamp(e.progress, 0, 100)
      if (typeof e.willingness === 'string' && VALID_WILL.has(e.willingness)) {
        upd.willingness = e.willingness as Willingness
      }
      if (typeof e.stamina === 'number' && Number.isFinite(e.stamina)) upd.stamina = clamp(e.stamina, 0, 100)
      if (typeof e.note === 'string') upd.note = e.note.trim().slice(0, 160)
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
 * Pure applier: returns a new BioState with the delta patch applied.
 * Does NOT mutate the input state.
 */
export function applyPatch(base: BioState, patch: BioPatch): { state: BioState; newTime: string | null } {
  const next = cloneState(base)
  const clockNow = parseClock(patch.time ?? next.time) ?? 12

  if (patch.character) {
    next.character = { ...next.character, ...patch.character }
  }

  if (typeof patch.suppressing === 'boolean') {
    next.suppressing = patch.suppressing
  }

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
        willingness: upd.willingness ?? item.willingness,
        stamina: upd.stamina ?? item.stamina,
        note: upd.note !== undefined ? upd.note : item.note,
      }
    })
  }

  if (patch.add?.length) {
    for (const add of patch.add) {
      const id = `i${next.nextItemId++}`
      next.items.push({
        id,
        organ: add.organ,
        name: add.name,
        type: add.type ?? 'Food',
        volume: add.volume,
        progress: 0,
        willingness: add.willingness ?? 'reluctant',
        stamina: add.stamina ?? 100,
        struggleRate: 0,
        addedAt: clockNow,
        note: add.note,
      })
    }
  }

  if (patch.note) {
    next.recentEvents = [...next.recentEvents.slice(-9), patch.note]
  }

  return { state: next, newTime: patch.time ?? null }
}
