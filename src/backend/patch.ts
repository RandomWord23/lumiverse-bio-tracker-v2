import {
  addNpcActor,
  clamp,
  cloneState,
  depthToPct,
  mixFreshAir,
  normalizeGearZone,
  parseClock,
  switchActiveActor,
  syncActiveActorToRoster,
} from '../shared/defaults.ts'
import type {
  ActivityLevel,
  AnatomyState,
  BellyBuild,
  BioPatch,
  BioState,
  BodyType,
  BustShape,
  ConsumableEffect,
  EggShell,
  EntryOrientation,
  GearItem,
  GearMaterial,
  GearZone,
  GrowthProfile,
  ItemType,
  MouthViewState,
  Organ,
  PatchAction,
  PatchAddItem,
  PatchBodyInput,
  PatchGearInput,
  PatchUpdateItem,
  PenisCut,
  PenisState,
  PenisType,
  PreyPosture,
  PussyViewState,
  ShaftViewAngle,
  SkinTonePreset,
  StackDepth,
  VentAttitude,
  Willingness,
  WombViewState,
} from '../shared/schema'

const VALID_ORGANS: ReadonlySet<string> = new Set(['stomach', 'womb', 'balls'])
const VALID_TYPES: ReadonlySet<string> = new Set(['Food', 'Drink', 'Prey', 'Object', 'Fluid'])
const VALID_WILL: ReadonlySet<string> = new Set(['eager', 'willing', 'reluctant', 'fighting'])
const VALID_ENTRY: ReadonlySet<string> = new Set(['head-first', 'feet-first'])
const VALID_POSTURE: ReadonlySet<string> = new Set(['curled', 'inverted', 'folded', 'crouched', 'sprawled', 'upright'])
const VALID_DEPTH: ReadonlySet<string> = new Set(['bottom', 'middle', 'top'])
const VALID_GEAR_MAT: ReadonlySet<string> = new Set(['cloth', 'leather', 'metal', 'plastic', 'silicone', 'magic'])
const VALID_SKIN: ReadonlySet<string> = new Set([
  'fair',
  'light',
  'warm',
  'tan',
  'olive',
  'brown',
  'deep',
  'pale',
  'leaf',
  'crimson',
  'tawny',
  'obsidian',
  'slime',
  'custom',
])
const VALID_BODY_TYPE: ReadonlySet<string> = new Set(['humanoid', 'feral', 'serpentine', 'plant', 'slime'])
const VALID_BELLY_BUILD: ReadonlySet<string> = new Set(['auto', 'petite', 'average', 'athletic', 'muscular', 'soft', 'fat'])
const VALID_BUST_SHAPE: ReadonlySet<string> = new Set(['auto', 'perky', 'natural', 'heavy', 'pendulous'])
const VALID_GROWTH: ReadonlySet<string> = new Set(['balanced', 'pear', 'bust', 'all-around'])
const VALID_VENT_ATT: ReadonlySet<string> = new Set(['prim', 'neutral', 'shameless'])
const VALID_PENIS_TYPE: ReadonlySet<string> = new Set(['human', 'canine', 'equine', 'feline', 'draconic', 'demonic', 'tentacle'])
const VALID_PENIS_STATE: ReadonlySet<string> = new Set(['soft', 'half-hard', 'hard', 'engorged'])
const VALID_PENIS_CUT: ReadonlySet<string> = new Set(['uncut', 'cut'])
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
  'settle',
  'flip',
  'pressOut',
  'massage',
  'masturbate',
  'gaspAir',
  'tease',
])

const PATCH_TAG_RE = /<bio_patch>([\s\S]*?)<\/bio_patch>/gi

const TYPE_CANON: Record<string, ItemType> = {
  food: 'Food',
  drink: 'Drink',
  prey: 'Prey',
  object: 'Object',
  fluid: 'Fluid',
}
const DEFAULT_VOL: Record<ItemType, number> = {
  Prey: 55,
  Food: 0.5,
  Drink: 0.4,
  Object: 0.2,
  Fluid: 0.5,
}

function inferZoneFromName(name: string): GearZone {
  const s = name.toLowerCase()
  if (/\b(plugs?|buttplugs?|beads?|vibrators?|dildos?|eggs?|internal)\b/.test(s)) return 'internal'
  if (/\b(hats?|caps?|beanies?|hoods?|glasses|goggles|visors?|crowns?|tiaras?|headbands?|blindfolds?|earrings?|hairpins?|ribbons?|bows?|helmets?)\b/.test(s)) return 'head'
  if (/\b(chokers?|collars?|necklaces?|scarfs?|scarves|ties?|bowties?|pendants?|amulets?|lanyards?)\b/.test(s)) return 'neck'
  if (/\b(backpacks?|packs?|capes?|cloaks?|quivers?|wings?|bags?|satchels?)\b/.test(s)) return 'back'
  if (/\b(jackets?|coats?|hoodies?|cardigans?|blazers?|vests?|parkas?|trench(?:coat)?s?|armor|cuirass|breastplates?|robes?|sweaters?)\b/.test(s)) return 'outerwear'
  if (/\b(bras?|bralettes?|binders?|pasties|corsets?|bustiers?)\b/.test(s)) return 'underwear_top'
  if (/\b(gloves?|gauntlets?|mittens?|bracelets?|bangles?|cuffs?|watches?|rings?|wristbands?)\b/.test(s)) return 'hands'
  if (/\b(panties|panty|boxers?|briefs?|thongs?|g-strings?|lingerie|underwear|undies|garters?|bikini bottoms?)\b/.test(s)) return 'underwear_bottom'
  if (/\b(socks?|stockings?|tights|thigh-highs?|knee-highs?|hose|pantyhose|legwarmers?)\b/.test(s)) return 'socks'
  if (/\b(shoes?|boots?|sneakers?|heels?|sandals?|slippers?|loafers?|flats?|stilettos?|pumps?|greaves?)\b/.test(s)) return 'shoes'
  if (/\b(pants?|jeans|trousers?|shorts|skirts?|leggings|sweatpants|joggers|kilts?|cargos?)\b/.test(s)) return 'bottoms'
  if (/\b(shirts?|tees?|t-shirts?|tops?|blouses?|tanks?|crops?|tunics?|dresses?|jerseys?|polos?|camisoles?|bodysuits?|jumpsuits?)\b/.test(s)) return 'top'
  return 'accessory'
}

function inferMaterialFromName(name: string): GearMaterial {
  const s = name.toLowerCase()
  if (/\b(magic|enchanted|runed?|arcane|cursed|mithril)\b/.test(s)) return 'magic'
  if (/\b(silicone|rubber|latex)\b/.test(s)) return 'silicone'
  if (/\b(metal|steel|iron|silver|gold|brass|copper|chains?|buckles?|armor|plate|mail|rings?|piercings?|watches?|glasses|pendants?|keys?|swords?|daggers?)\b/.test(s)) return 'metal'
  if (/\b(plastic|vinyl|acrylic|nylon|pvc)\b/.test(s)) return 'plastic'
  if (/\b(leather|suede|boots?|belts?|holsters?|saddles?|collars?)\b/.test(s)) return 'leather'
  return 'cloth'
}

function parseOutfitTextToGear(outfit: string): PatchGearInput[] {
  const parts = outfit
    .split(/[,;\n]+|\band\b/gi)
    .map((p) => p.replace(/^(?:a|an|some|wearing|wears|pair of)\s+/i, '').trim())
    .filter((p) => p.length >= 2 && !/^(?:none|nude|naked|nothing|unclothed)$/i.test(p))
  return parts.slice(0, 14).map((p) => {
    const name = p.slice(0, 60)
    return {
      name,
      zone: inferZoneFromName(name),
      material: inferMaterialFromName(name),
      volume: 0.25,
    }
  })
}

function normalizeGearList(raw: unknown): PatchGearInput[] {
  const out: PatchGearInput[] = []
  for (const entry of asArray(raw)) {
    if (typeof entry === 'string' && entry.trim()) {
      out.push({ name: entry.trim().slice(0, 60) })
      continue
    }
    if (!entry || typeof entry !== 'object') continue
    const e = entry as Record<string, unknown>
    const name = shortStr(e.name, 60)
    if (!name) continue
    const item: PatchGearInput = { name }
    const matRaw = typeof e.material === 'string' ? e.material.trim().toLowerCase() : ''
    if (VALID_GEAR_MAT.has(matRaw)) item.material = matRaw as GearMaterial
    if (typeof e.zone === 'string' && e.zone.trim()) {
      item.zone = normalizeGearZone(e.zone, 'top')
    }
    const intVal = parseNum(e.integrity)
    if (intVal !== null) item.integrity = clamp(intVal, 0, 100)
    const volVal = parseNum(e.volume)
    if (volVal !== null && volVal > 0) item.volume = clamp(volVal, 0.02, 20)
    out.push(item)
  }
  return out
}

function parseNum(val: unknown): number | null {
  if (typeof val === 'number' && Number.isFinite(val)) return val
  if (typeof val === 'string') {
    const m = /-?\d+(?:\.\d+)?/.exec(val.trim())
    if (m) {
      const n = Number(m[0])
      if (Number.isFinite(n)) return n
    }
  }
  return null
}

function asArray(val: unknown): unknown[] {
  if (Array.isArray(val)) return val
  if (val && typeof val === 'object') return [val]
  return []
}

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

function addMinutesToClock(clock: string, minutes: number): string {
  const cur = parseClock(clock) ?? 12
  const totalMins = Math.round(cur * 60 + clamp(minutes, 1, 1440)) % 1440
  const hh = Math.floor(totalMins / 60)
  const mm = totalMins % 60
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
}

const VALID_PUSSY: ReadonlySet<string> = new Set(['calm', 'aroused', 'soaked', 'creampied'])
const VALID_WOMB: ReadonlySet<string> = new Set(['empty', 'ovulating', 'entering', 'flooding', 'bloated'])
const VALID_MOUTH: ReadonlySet<string> = new Set(['closed', 'parted', 'tongue-out', 'wide-open', 'cum-filled'])
const VALID_SHAFT: ReadonlySet<string> = new Set(['up', 'down', 'side'])
const VALID_EGG_SHELL: ReadonlySet<string> = new Set(['soft-gel', 'leathery', 'hard'])

function normalizeBodyInput(raw: Record<string, unknown>): PatchBodyInput | undefined {
  const src =
    raw.body && typeof raw.body === 'object' && !Array.isArray(raw.body)
      ? (raw.body as Record<string, unknown>)
      : {}
  const out: PatchBodyInput = {}
  const ar = parseNum(src.arousal ?? raw.arousal)
  if (ar !== null) out.arousal = clamp(Math.round(ar), 0, 100)
  if (typeof (src.edgeLock ?? raw.edgeLock) === 'boolean') out.edgeLock = Boolean(src.edgeLock ?? raw.edgeLock)
  if (typeof (src.pregnant ?? raw.pregnant) === 'boolean') out.pregnant = Boolean(src.pregnant ?? raw.pregnant)
  const pc = parseNum(src.pregCount ?? raw.pregCount)
  if (pc !== null) out.pregCount = Math.max(1, Math.min(20, Math.round(pc)))
  const pp = parseNum(src.pregProgress ?? raw.pregProgress)
  if (pp !== null) out.pregProgress = clamp(pp, 0, 100)
  const ig = parseNum(src.inflateGasL ?? raw.inflateGasL)
  if (ig !== null) out.inflateGasL = clamp(ig, 0, 200)
  const il = parseNum(src.inflateLiquidL ?? raw.inflateLiquidL)
  if (il !== null) out.inflateLiquidL = clamp(il, 0, 200)

  const rawEggs = src.eggs !== undefined ? src.eggs : raw.eggs
  if (rawEggs === null) {
    out.eggs = null
  } else if (rawEggs && typeof rawEggs === 'object' && !Array.isArray(rawEggs)) {
    const e = rawEggs as Record<string, unknown>
    const count = parseNum(e.count)
    const unitVolumeL = parseNum(e.unitVolumeL)
    const incubatingPct = parseNum(e.incubatingPct)
    const shellRaw = typeof e.shell === 'string' ? e.shell.trim().toLowerCase() : ''
    out.eggs = {
      ...(count !== null ? { count: Math.max(0, Math.round(count)) } : {}),
      ...(unitVolumeL !== null ? { unitVolumeL: clamp(unitVolumeL, 0.05, 20) } : {}),
      ...(incubatingPct !== null ? { incubatingPct: clamp(incubatingPct, 0, 100) } : {}),
      ...(VALID_EGG_SHELL.has(shellRaw) ? { shell: shellRaw as EggShell } : {}),
    }
  }

  const rawAnat =
    (src.anatomy && typeof src.anatomy === 'object' && !Array.isArray(src.anatomy)
      ? (src.anatomy as Record<string, unknown>)
      : raw.anatomy && typeof raw.anatomy === 'object' && !Array.isArray(raw.anatomy)
        ? (raw.anatomy as Record<string, unknown>)
        : {}) as Record<string, unknown>
  const anat: Partial<AnatomyState> = {}
  const pluggedVal = rawAnat.plugged ?? src.plugged ?? raw.plugged
  if (typeof pluggedVal === 'boolean') anat.plugged = pluggedVal
  if (typeof rawAnat.bustFlush === 'boolean') anat.bustFlush = rawAnat.bustFlush
  if (typeof rawAnat.bustMilk === 'boolean') anat.bustMilk = rawAnat.bustMilk
  if (typeof rawAnat.assSpread === 'boolean') anat.assSpread = rawAnat.assSpread
  if (typeof rawAnat.assSlapped === 'boolean') anat.assSlapped = rawAnat.assSlapped
  if (typeof rawAnat.assSlick === 'boolean') anat.assSlick = rawAnat.assSlick
  if (typeof rawAnat.assCream === 'boolean') anat.assCream = rawAnat.assCream
  const ps = typeof rawAnat.pussyState === 'string' ? rawAnat.pussyState.trim().toLowerCase() : ''
  if (VALID_PUSSY.has(ps)) anat.pussyState = ps as PussyViewState
  const ws = typeof rawAnat.wombState === 'string' ? rawAnat.wombState.trim().toLowerCase() : ''
  if (VALID_WOMB.has(ws)) anat.wombState = ws as WombViewState
  const ms = typeof rawAnat.mouthState === 'string' ? rawAnat.mouthState.trim().toLowerCase() : ''
  if (VALID_MOUTH.has(ms)) anat.mouthState = ms as MouthViewState
  const sa = typeof rawAnat.shaftAngle === 'string' ? rawAnat.shaftAngle.trim().toLowerCase() : ''
  if (VALID_SHAFT.has(sa)) anat.shaftAngle = sa as ShaftViewAngle
  if (Object.keys(anat).length > 0) out.anatomy = anat

  return Object.keys(out).length > 0 ? out : undefined
}

export function normalizePatch(raw: Record<string, unknown>): BioPatch | null {
  const patch: BioPatch = {}
  let hasAnything = false

  const actorTarget = shortStr(raw.actor, 60)
  if (actorTarget) {
    patch.actor = actorTarget
    hasAnything = true
  }

  if (typeof raw.inScene === 'boolean') {
    patch.inScene = raw.inScene
    hasAnything = true
  }

  if (typeof raw.time === 'string' && parseClock(raw.time) !== null) {
    patch.time = raw.time.trim()
    hasAnything = true
  }

  const advMins = parseNum(raw.advanceMinutes)
  if (advMins !== null && advMins > 0) {
    patch.advanceMinutes = clamp(advMins, 1, 1440)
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

  if (typeof raw.sleeping === 'boolean') {
    patch.sleeping = raw.sleeping
    hasAnything = true
  }

  if (typeof raw.colonClenching === 'boolean') {
    patch.colonClenching = raw.colonClenching
    hasAnything = true
  }

  const body = normalizeBodyInput(raw)
  if (body) {
    patch.body = body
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
    if (typeof c.species === 'string') out.species = c.species.trim().slice(0, 40)
    const btRaw = typeof c.bodyType === 'string' ? c.bodyType.trim().toLowerCase() : ''
    if (VALID_BODY_TYPE.has(btRaw)) out.bodyType = btRaw as BodyType
    const sc = parseNum(c.stomachCount)
    if (sc === 1 || sc === 2) out.stomachCount = sc
    if (Array.isArray(c.stomachNames) && c.stomachNames.length >= 2) {
      const s0 = shortStr(c.stomachNames[0], 30) || 'Upper Stomach'
      const s1 = shortStr(c.stomachNames[1], 30) || 'Lower Stomach'
      out.stomachNames = [s0, s1]
    }
    if (typeof c.gender === 'string') out.gender = c.gender.trim().slice(0, 30)
    if (typeof c.pronouns === 'string') out.pronouns = c.pronouns.trim().slice(0, 30)
    if (typeof c.age === 'string' || typeof c.age === 'number') out.age = String(c.age).trim().slice(0, 20)
    if (typeof c.hair === 'string') out.hair = c.hair.trim().slice(0, 60)
    if (typeof c.eyes === 'string') out.eyes = c.eyes.trim().slice(0, 40)
    if (typeof c.build === 'string') out.build = c.build.trim().slice(0, 60)
    const bbRaw = typeof c.bellyBuild === 'string' ? c.bellyBuild.trim().toLowerCase() : ''
    if (VALID_BELLY_BUILD.has(bbRaw)) out.bellyBuild = bbRaw as BellyBuild
    if (typeof c.features === 'string') out.features = c.features.trim().slice(0, 120)
    if (typeof c.outfit === 'string') {
      const outfitStr = c.outfit.trim().slice(0, 180)
      if (c.wornGear === undefined && outfitStr) {
        // Auto-convert hallucinated legacy `outfit` text into real structured `wornGear` slots!
        out.wornGear = parseOutfitTextToGear(outfitStr)
        out.outfit = ''
      } else {
        out.outfit = outfitStr
      }
    }
    if (c.wornGear !== undefined) {
      out.wornGear = normalizeGearList(c.wornGear)
      out.outfit = ''
    }
    const cAddGear = normalizeGearList(c.addGear)
    if (cAddGear.length > 0) out.addGear = cAddGear
    if (Array.isArray(c.removeGear)) {
      const rm = c.removeGear.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
      if (rm.length > 0) out.removeGear = rm
    }
    const ht = parseNum(c.heightCm)
    if (ht !== null) out.heightCm = clamp(ht, 20, 500)
    const wt = parseNum(c.weightKg)
    if (wt !== null) out.weightKg = clamp(wt, 1, 5000)
    const bs = parseNum(c.breastSize)
    if (bs !== null) out.breastSize = clamp(bs, 0, 50)
    const hs = parseNum(c.hipSize)
    if (hs !== null) out.hipSize = clamp(hs, 20, 500)
    const skinRaw = typeof c.skinTone === 'string' ? c.skinTone.trim().toLowerCase() : ''
    if (VALID_SKIN.has(skinRaw)) out.skinTone = skinRaw as SkinTonePreset
    const bustRaw = typeof c.bustShape === 'string' ? c.bustShape.trim().toLowerCase() : ''
    if (VALID_BUST_SHAPE.has(bustRaw)) out.bustShape = bustRaw as BustShape
    const growRaw = typeof c.growthProfile === 'string' ? c.growthProfile.trim().toLowerCase() : ''
    if (VALID_GROWTH.has(growRaw)) out.growthProfile = growRaw as GrowthProfile
    const ventRaw = typeof c.ventAttitude === 'string' ? c.ventAttitude.trim().toLowerCase() : ''
    if (VALID_VENT_ATT.has(ventRaw)) out.ventAttitude = ventRaw as VentAttitude
    if (typeof c.hasPenis === 'boolean') out.hasPenis = c.hasPenis
    const ptRaw = typeof c.penisType === 'string' ? c.penisType.trim().toLowerCase() : ''
    if (VALID_PENIS_TYPE.has(ptRaw)) out.penisType = ptRaw as PenisType
    const pl = parseNum(c.penisLengthCm)
    if (pl !== null) out.penisLengthCm = clamp(pl, 1, 100)
    const pg = parseNum(c.penisGirthCm)
    if (pg !== null) out.penisGirthCm = clamp(pg, 1, 60)
    const psRaw = typeof c.penisState === 'string' ? c.penisState.trim().toLowerCase() : ''
    if (VALID_PENIS_STATE.has(psRaw)) out.penisState = psRaw as PenisState
    const pcRaw = typeof c.penisCut === 'string' ? c.penisCut.trim().toLowerCase() : ''
    if (VALID_PENIS_CUT.has(pcRaw)) out.penisCut = pcRaw as PenisCut
    const bsz = parseNum(c.ballsSize)
    if (bsz !== null) out.ballsSize = clamp(bsz, 1, 20)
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

  const rawAdds = asArray(raw.add ?? raw.items ?? raw.prey)
  if (rawAdds.length > 0) {
    const adds: PatchAddItem[] = []
    for (const entry of rawAdds) {
      if (!entry || typeof entry !== 'object') continue
      const e = entry as Record<string, unknown>
      const organRaw = typeof e.organ === 'string' ? e.organ.trim().toLowerCase() : 'stomach'
      const organ: Organ = VALID_ORGANS.has(organRaw) ? (organRaw as Organ) : 'stomach'
      const name = shortStr(e.name, 80) ?? ''
      if (!name) continue

      const typeRaw = typeof e.type === 'string' ? e.type.trim().toLowerCase() : ''
      const itemType: ItemType | undefined = TYPE_CANON[typeRaw]
      const parsedVol = parseNum(e.volume) ?? parseNum(e.weightKg) ?? parseNum(e.weight)
      const volume = parsedVol !== null && parsedVol > 0 ? parsedVol : DEFAULT_VOL[itemType ?? 'Food']

      const item: PatchAddItem = { organ, name, volume }
      const ch = parseNum(e.chamber)
      if (ch === 0 || ch === 1) item.chamber = ch
      if (itemType) item.type = itemType
      const effRaw = typeof e.effect === 'string' ? e.effect.trim().toLowerCase() : ''
      if (VALID_EFFECTS.has(effRaw)) item.effect = effRaw as ConsumableEffect
      const willRaw = typeof e.willingness === 'string' ? e.willingness.trim().toLowerCase() : ''
      if (VALID_WILL.has(willRaw)) item.willingness = willRaw as Willingness
      const entryRaw = typeof e.entry === 'string' ? e.entry.trim().toLowerCase() : ''
      if (VALID_ENTRY.has(entryRaw)) item.entry = entryRaw as EntryOrientation
      const postureRaw = typeof e.posture === 'string' ? e.posture.trim().toLowerCase() : ''
      if (VALID_POSTURE.has(postureRaw)) item.posture = postureRaw as PreyPosture
      const depthRaw = typeof e.depth === 'string' ? e.depth.trim().toLowerCase() : ''
      if (VALID_DEPTH.has(depthRaw)) item.depth = depthRaw as StackDepth
      const stam = parseNum(e.stamina)
      if (stam !== null) item.stamina = clamp(stam, 0, 100)
      const matRaw = typeof e.material === 'string' ? e.material.trim().toLowerCase() : ''
      if (VALID_GEAR_MAT.has(matRaw)) item.material = matRaw as GearMaterial
      if (typeof e.zone === 'string' && e.zone.trim()) item.zone = normalizeGearZone(e.zone, 'accessory')
      const gearList = normalizeGearList(e.gear)
      if (gearList.length > 0) item.gear = gearList
      const rem = parseNum(e.remainsFraction)
      if (rem !== null) item.remainsFraction = clamp(rem, 0, 0.3)
      if (typeof e.hold === 'boolean') item.hold = e.hold
      const ht = parseNum(e.heightCm)
      if (ht !== null) item.heightCm = clamp(ht, 10, 500)
      const pBs = parseNum(e.breastSize)
      if (pBs !== null) item.breastSize = clamp(pBs, 0, 50)
      const pBustRaw = typeof e.bustShape === 'string' ? e.bustShape.trim().toLowerCase() : ''
      if (VALID_BUST_SHAPE.has(pBustRaw)) item.bustShape = pBustRaw as BustShape
      const pHs = parseNum(e.hipSize)
      if (pHs !== null) item.hipSize = clamp(pHs, 20, 500)
      const pSkinRaw = typeof e.skinTone === 'string' ? e.skinTone.trim().toLowerCase() : ''
      if (VALID_SKIN.has(pSkinRaw)) item.skinTone = pSkinRaw as SkinTonePreset
      if (typeof e.hasPenis === 'boolean') item.hasPenis = e.hasPenis
      const pPl = parseNum(e.penisLengthCm)
      if (pPl !== null) item.penisLengthCm = clamp(pPl, 1, 100)
      const pBsz = parseNum(e.ballsSize)
      if (pBsz !== null) item.ballsSize = clamp(pBsz, 1, 20)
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
      const id = shortStr(e.id ?? e.name, 60) ?? ''
      if (!id) continue
      const upd: PatchUpdateItem = { id }
      if (typeof e.organ === 'string' && VALID_ORGANS.has(e.organ)) upd.organ = e.organ as Organ
      const uch = parseNum(e.chamber)
      if (uch === 0 || uch === 1) upd.chamber = uch
      const name = shortStr(e.name, 80)
      if (name) upd.name = name
      if (typeof e.type === 'string' && VALID_TYPES.has(e.type)) upd.type = e.type as ItemType
      if (typeof e.volume === 'number' && Number.isFinite(e.volume)) upd.volume = Math.max(0.01, e.volume)
      if (typeof e.progress === 'number' && Number.isFinite(e.progress)) upd.progress = clamp(e.progress, 0, 100)
      if (typeof e.effect === 'string' && VALID_EFFECTS.has(e.effect)) upd.effect = e.effect as ConsumableEffect
      if (typeof e.willingness === 'string' && VALID_WILL.has(e.willingness)) upd.willingness = e.willingness as Willingness
      if (typeof e.entry === 'string' && VALID_ENTRY.has(e.entry)) upd.entry = e.entry as EntryOrientation
      if (typeof e.posture === 'string' && VALID_POSTURE.has(e.posture)) upd.posture = e.posture as PreyPosture
      if (typeof e.depth === 'string' && VALID_DEPTH.has(e.depth)) upd.depth = e.depth as StackDepth
      if (typeof e.stamina === 'number' && Number.isFinite(e.stamina)) upd.stamina = clamp(e.stamina, 0, 100)
      const addGearList = normalizeGearList(e.addGear)
      if (addGearList.length > 0) upd.addGear = addGearList
      if (Array.isArray(e.removeGear)) {
        const rm = e.removeGear.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
        if (rm.length > 0) upd.removeGear = rm
      }
      if (typeof e.hold === 'boolean') upd.hold = e.hold
      if (typeof e.sleeping === 'boolean') upd.sleeping = e.sleeping
      const uAr = parseNum(e.arousal)
      if (uAr !== null) upd.arousal = clamp(Math.round(uAr), 0, 100)
      if (typeof e.heightCm === 'number' && Number.isFinite(e.heightCm)) upd.heightCm = clamp(e.heightCm, 10, 500)
      const uBs = parseNum(e.breastSize)
      if (uBs !== null) upd.breastSize = clamp(uBs, 0, 50)
      const uBustRaw = typeof e.bustShape === 'string' ? e.bustShape.trim().toLowerCase() : ''
      if (VALID_BUST_SHAPE.has(uBustRaw)) upd.bustShape = uBustRaw as BustShape
      const uHs = parseNum(e.hipSize)
      if (uHs !== null) upd.hipSize = clamp(uHs, 20, 500)
      const uSkinRaw = typeof e.skinTone === 'string' ? e.skinTone.trim().toLowerCase() : ''
      if (VALID_SKIN.has(uSkinRaw)) upd.skinTone = uSkinRaw as SkinTonePreset
      if (typeof e.hasPenis === 'boolean') upd.hasPenis = e.hasPenis
      const uPl = parseNum(e.penisLengthCm)
      if (uPl !== null) upd.penisLengthCm = clamp(uPl, 1, 100)
      const uBsz = parseNum(e.ballsSize)
      if (uBsz !== null) upd.ballsSize = clamp(uBsz, 1, 20)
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

  if (Array.isArray(raw.actors)) {
    const subPatches: BioPatch[] = []
    for (const entry of raw.actors) {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue
      const obj = entry as Record<string, unknown>
      // Forgive models that pass `name` or `id` instead of `actor` inside `actors[]`
      const normalizedObj: Record<string, unknown> =
        !obj.actor && (typeof obj.name === 'string' || typeof obj.id === 'string')
          ? { ...obj, actor: obj.name ?? obj.id }
          : obj
      const sub = normalizePatch(normalizedObj)
      if (sub) {
        delete sub.actors // prevent recursive nesting
        subPatches.push(sub)
      }
    }
    if (subPatches.length > 0) {
      patch.actors = subPatches
      hasAnything = true
    }
  }

  return hasAnything ? patch : null
}

function nameJitter(name: string | undefined, salt: number): number {
  const s = (name ?? 'npc').trim().toLowerCase()
  let h = 2166136261 ^ salt
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  // Deterministic value in [-1, +1]
  return ((h >>> 0) / 0xffffffff) * 2 - 1
}

function isMaleIdentity(gender?: string, pronouns?: string): boolean {
  const g = (gender ?? '').trim().toLowerCase()
  const p = (pronouns ?? '').trim().toLowerCase()
  if (/^(male|man|boy|guy|masc|trans\s*man|femboy)\b/.test(g)) return true
  if (/^he(\/|\b)/.test(p)) return true
  return false
}

function likelyHasPenis(c: { gender?: string; pronouns?: string; build?: string; features?: string }): boolean {
  const g = (c.gender ?? '').trim().toLowerCase()
  const desc = `${g} ${c.build ?? ''} ${c.features ?? ''}`.toLowerCase()
  if (/\b(futa|futanari|herm|hermaphrodite|shemale|dickgirl|cock|penis|hung|bulge)\b/.test(desc)) return true
  if (/^trans\s*man\b/.test(g)) return false
  return isMaleIdentity(c.gender, c.pronouns)
}

function inferPenisType(c: { species?: string; features?: string }): PenisType {
  const s = `${c.species ?? ''} ${c.features ?? ''}`.toLowerCase()
  if (/\b(wolf|canine|dog|fox|kitsune|hyena|jackal|werewolf|hellhound|hound)\b/.test(s)) return 'canine'
  if (/\b(horse|equine|centaur|stallion|pony|unicorn|pegasus|minotaur)\b/.test(s)) return 'equine'
  if (/\b(cat|feline|lion|tiger|panther|lynx|neko|cheetah|leopard|cougar)\b/.test(s)) return 'feline'
  if (/\b(dragon|draconic|wyvern|drake|kobold|lizard|reptile|serpent|naga|snake|lamia|argonian)\b/.test(s)) return 'draconic'
  if (/\b(demon|incubus|succubus|devil|fiend|imp|tiefling|oni)\b/.test(s)) return 'demonic'
  if (/\b(tentacle|octopus|squid|kraken|slime|plant|alraune|vine)\b/.test(s)) return 'tentacle'
  return 'human'
}

function estimatePenisMetrics(c: {
  name?: string
  heightCm: number
  weightKg: number
  species?: string
  build?: string
  features?: string
  penisType?: PenisType
}): { lengthCm: number; girthCm: number; ballsSize: number } {
  const h = clamp(c.heightCm || 175, 40, 500)
  const desc = `${c.build ?? ''} ${c.features ?? ''}`.toLowerCase()
  const pType = c.penisType ?? inferPenisType(c)
  const hScale = clamp(h / 175, 0.55, 2.8)
  const speciesMult = pType === 'equine' ? 1.38 : pType === 'draconic' || pType === 'demonic' ? 1.24 : pType === 'canine' ? 1.12 : 1.0
  let descMult = 1.0
  if (/\b(hyper|enormous|massive|gigantic|monstrous|colossal)\b/.test(desc)) descMult = 1.65
  else if (/\b(hung|well-endowed|endowed|big cock|large cock|huge|thick|horse-hung|heavy balls)\b/.test(desc)) descMult = 1.32
  else if (/\b(small|tiny|petite|slender|femboy|twink)\b/.test(desc)) descMult = 0.82
  const jitter = 1 + nameJitter(c.name, 137) * 0.14
  const lengthCm = Number(clamp(15 * hScale * speciesMult * descMult * jitter, 5, 95).toFixed(1))
  const girthRatio = pType === 'equine' || pType === 'draconic' ? 0.82 : 0.77
  const girthJitter = 1 + nameJitter(c.name, 251) * 0.08
  const girthCm = Number(clamp(lengthCm * girthRatio * girthJitter, 4, 58).toFixed(1))
  const rawBalls =
    2.4 * Math.pow(hScale, 0.85) * (speciesMult * 0.95) * descMult * (1 + nameJitter(c.name, 389) * 0.18)
  const ballsSize = Math.round(clamp(rawBalls, 1, 16))
  return { lengthCm, girthCm, ballsSize }
}

function estimateHipSizeCm(c: {
  name?: string
  heightCm: number
  weightKg: number
  gender?: string
  pronouns?: string
  build?: string
  features?: string
}): number {
  const h = clamp(c.heightCm || 165, 40, 500)
  const w = clamp(c.weightKg || 60, 5, 5000)
  const male = isMaleIdentity(c.gender, c.pronouns)
  const desc = `${c.build ?? ''} ${c.features ?? ''}`.toLowerCase()
  const bmi = w / ((h / 100) * (h / 100))
  const bmiScale = clamp(Math.sqrt(bmi / 21.8), 0.78, 1.55)
  let baseRatio = male ? 0.532 : 0.562
  if (/\b(pear|wide hips|thick|thicc|voluptuous|hourglass|curvy|plump|chubby|bottom-heavy|dummy thicc|big ass)\b/.test(desc)) {
    baseRatio *= 1.11
  } else if (/\b(slim|slender|petite|lean|thin|lanky|waif|narrow|lithe|athletic)\b/.test(desc)) {
    baseRatio *= 0.94
  }
  const jitter = 1 + nameJitter(c.name, 73) * 0.04
  return Math.round(clamp(h * baseRatio * bmiScale * jitter, 30, 500))
}

function estimateBreastSize(c: {
  gender?: string
  pronouns?: string
  build?: string
  features?: string
}): number | undefined {
  if (isMaleIdentity(c.gender, c.pronouns)) return 0
  const desc = `${c.build ?? ''} ${c.features ?? ''}`.toLowerCase()
  if (/\b(flat|flat-chested)\b/.test(desc)) return 0
  if (/\b(petite|small chest|small bust|slender)\b/.test(desc)) return 1
  if (/\b(hyper|enormous|massive|gigantic|huge bust|huge breasts)\b/.test(desc)) return 8
  if (/\b(busty|voluptuous|large bust|heavy chest|stacked|well-endowed)\b/.test(desc)) return 5
  if (/\b(curvy|plump|chubby|soft|thick)\b/.test(desc)) return 3.5
  return undefined
}

/**
 * Pure applier: returns a new BioState with delta patch applied + extracted actions.
 */
export function applyPatch(
  base: BioState,
  patch: BioPatch,
): { state: BioState; newTime: string | null; actions: PatchAction[] } {
  let next = cloneState(base)
  const originalActorId = next.activeActorId
  let justCreatedNpc = false
  if (patch.actor) {
    const needle = patch.actor.toLowerCase()
    const match = next.actors.find(
      (a) => a.id.toLowerCase() === needle || a.character.name.toLowerCase() === needle,
    )
    if (match) {
      if (match.id !== next.activeActorId) next = switchActiveActor(next, match.id)
    } else if (needle !== 'player' && needle !== 'you') {
      // Auto-create a new NPC when the LLM introduces one via `actor`!
      next = addNpcActor(next, patch.actor)
      justCreatedNpc = true
    }
  }
  const resolvedTime = patch.time ?? (patch.advanceMinutes ? addMinutesToClock(next.time, patch.advanceMinutes) : null)
  const clockNow = parseClock(resolvedTime ?? next.time) ?? 12

  if (typeof patch.inScene === 'boolean') {
    next.actors = next.actors.map((a) => (a.id === next.activeActorId ? { ...a, inScene: patch.inScene! } : a))
  }

  if (patch.character) {
    const { wornGear: pWorn, addGear: pAddGear, removeGear: pRmGear, ...charRest } = patch.character
    let wornGear = Array.isArray(next.character.wornGear) ? next.character.wornGear.map((g) => ({ ...g })) : []
    const effectiveWorn =
      pWorn !== undefined
        ? pWorn
        : typeof charRest.outfit === 'string' && charRest.outfit.trim()
          ? parseOutfitTextToGear(charRest.outfit)
          : undefined
    if (effectiveWorn !== undefined) {
      charRest.outfit = ''
      wornGear = effectiveWorn.map(
        (g): GearItem => ({
          id: `wg${next.nextItemId++}`,
          name: g.name,
          material: g.material ?? 'cloth',
          zone: normalizeGearZone(g.zone, 'top'),
          integrity: g.integrity ?? 100,
          volume: g.volume ?? 0.25,
        }),
      )
    }
    if (pAddGear?.length) {
      for (const g of pAddGear) {
        wornGear.push({
          id: `wg${next.nextItemId++}`,
          name: g.name,
          material: g.material ?? 'cloth',
          zone: normalizeGearZone(g.zone, 'top'),
          integrity: g.integrity ?? 100,
          volume: g.volume ?? 0.25,
        })
      }
    }
    if (pRmGear?.length) {
      const rmSet = new Set(pRmGear.map((s) => s.toLowerCase()))
      wornGear = wornGear.filter((g) => !rmSet.has(g.id.toLowerCase()) && !rmSet.has(g.name.toLowerCase()))
    }
    const prevHip = next.character.hipSize
    const prevBust = next.character.breastSize
    const prevHasPenis = next.character.hasPenis
    const prevPenisLen = next.character.penisLengthCm
    const prevPenisGirth = next.character.penisGirthCm
    const prevBalls = next.character.ballsSize
    const prevPenisType = next.character.penisType
    next.character = { ...next.character, ...charRest, wornGear }

    // Auto-enable hasPenis if LLM explicitly passed any penis/balls field (unless hasPenis was explicitly false)
    const passedPenisDetail =
      charRest.penisLengthCm !== undefined ||
      charRest.penisGirthCm !== undefined ||
      charRest.penisType !== undefined ||
      charRest.ballsSize !== undefined ||
      charRest.penisState !== undefined ||
      charRest.penisCut !== undefined
    if (charRest.hasPenis === undefined && passedPenisDetail) {
      next.character.hasPenis = true
    }

    // Auto-derive realistic hipSize, breastSize, penis & balls on new/default-stub characters when LLM omits them
    const touchedBody =
      charRest.heightCm !== undefined ||
      charRest.weightKg !== undefined ||
      charRest.species !== undefined ||
      charRest.build !== undefined ||
      charRest.features !== undefined ||
      charRest.gender !== undefined ||
      charRest.pronouns !== undefined
    if (charRest.hipSize === undefined && (justCreatedNpc || (prevHip === 90 && touchedBody))) {
      next.character.hipSize = estimateHipSizeCm(next.character)
    }
    if (charRest.breastSize === undefined && (justCreatedNpc || (prevBust === 2 && touchedBody))) {
      const estBust = estimateBreastSize(next.character)
      if (estBust !== undefined) next.character.breastSize = estBust
    }
    if (charRest.hasPenis === undefined && (justCreatedNpc || (!prevHasPenis && touchedBody))) {
      if (likelyHasPenis(next.character)) {
        next.character.hasPenis = true
      }
    }
    if (next.character.hasPenis) {
      const newlyEnabledPenis = !prevHasPenis || justCreatedNpc
      if (charRest.penisType === undefined && (newlyEnabledPenis || (prevPenisType === 'human' && touchedBody))) {
        next.character.penisType = inferPenisType(next.character)
      }
      const est = estimatePenisMetrics(next.character)
      if (charRest.penisLengthCm === undefined && (newlyEnabledPenis || (prevPenisLen === 15 && touchedBody))) {
        next.character.penisLengthCm = est.lengthCm
      }
      if (charRest.penisGirthCm === undefined && (newlyEnabledPenis || (prevPenisGirth === 12 && touchedBody))) {
        next.character.penisGirthCm = est.girthCm
      }
      if (charRest.ballsSize === undefined && (newlyEnabledPenis || (prevBalls === 2 && touchedBody))) {
        next.character.ballsSize = est.ballsSize
      }
    }
  }
  if (patch.activity) next.activity = patch.activity
  if (typeof patch.suppressing === 'boolean') next.suppressing = patch.suppressing
  if (typeof patch.colonClenching === 'boolean') next.colonClenching = patch.colonClenching
  if (typeof patch.sleeping === 'boolean') {
    next.sleeping = patch.sleeping
    if (patch.sleeping) {
      next.suppressing = false
      next.activity = 'resting'
    }
  }
  if (patch.body) {
    const b = patch.body
    if (typeof b.arousal === 'number') next.arousal = clamp(Math.round(b.arousal), 0, 100)
    if (typeof b.edgeLock === 'boolean') next.edgeLock = b.edgeLock
    if (typeof b.pregnant === 'boolean') next.pregnant = b.pregnant
    if (typeof b.pregCount === 'number') next.pregCount = b.pregCount
    if (typeof b.pregProgress === 'number') next.pregProgress = b.pregProgress
    if (typeof b.inflateGasL === 'number') next.inflateGasL = b.inflateGasL
    if (typeof b.inflateLiquidL === 'number') next.inflateLiquidL = b.inflateLiquidL
    if (b.eggs === null) {
      next.eggs = null
    } else if (b.eggs) {
      next.eggs = {
        count: b.eggs.count ?? next.eggs?.count ?? 3,
        unitVolumeL: b.eggs.unitVolumeL ?? next.eggs?.unitVolumeL ?? 0.5,
        shell: b.eggs.shell ?? next.eggs?.shell ?? 'soft-gel',
        incubatingPct: b.eggs.incubatingPct ?? next.eggs?.incubatingPct ?? 0,
      }
    }
    if (b.anatomy) {
      next.anatomy = { ...next.anatomy, ...b.anatomy }
    }
  }

  if (patch.remove?.length) {
    const dropNeedles = new Set(patch.remove.map((r) => r.toLowerCase()))
    const removed = next.items.filter(
      (item) => dropNeedles.has(item.id.toLowerCase()) || dropNeedles.has(item.name.toLowerCase()),
    )
    next.items = next.items.filter(
      (item) => !dropNeedles.has(item.id.toLowerCase()) && !dropNeedles.has(item.name.toLowerCase()),
    )
    // If a removed live prey matches an off-screen NPC in the roster, restore them to inScene!
    for (const rem of removed) {
      if (rem.type === 'Prey' && rem.lifeState !== 'dead') {
        const needle = rem.name.toLowerCase()
        next.actors = next.actors.map((a) =>
          a.id !== next.activeActorId && a.character.name.toLowerCase() === needle
            ? { ...a, inScene: true }
            : a,
        )
      }
    }
  }

  if (patch.update?.length) {
    const findUpd = (item: { id: string; name: string }) =>
      patch.update!.find(
        (u) => u.id.toLowerCase() === item.id.toLowerCase() || u.id.toLowerCase() === item.name.toLowerCase(),
      )
    next.items = next.items.map((item) => {
      const upd = findUpd(item)
      if (!upd) return item
      return {
        ...item,
        organ: upd.organ ?? item.organ,
        chamber: upd.chamber ?? item.chamber,
        name: upd.name ?? item.name,
        type: upd.type ?? item.type,
        volume: upd.volume ?? item.volume,
        progress: upd.progress ?? item.progress,
        effect: upd.effect ?? item.effect,
        willingness: upd.willingness ?? item.willingness,
        entry: upd.entry ?? item.entry,
        posture: upd.posture ?? item.posture,
        depth: upd.depth ?? item.depth,
        depthPct: upd.depth ? depthToPct(upd.depth) : item.depthPct,
        stamina: upd.stamina ?? item.stamina,
        sleeping: upd.sleeping ?? item.sleeping,
        arousal: upd.arousal ?? item.arousal,
        gear: (() => {
          let list = item.gear.map((g) => ({ ...g }))
          if (upd.removeGear?.length) {
            const rmSet = new Set(upd.removeGear.map((r) => r.toLowerCase()))
            list = list.filter((g) => !rmSet.has(g.id.toLowerCase()) && !rmSet.has(g.name.toLowerCase()))
          }
          if (upd.addGear?.length) {
            for (const ag of upd.addGear) {
              list.push({
                id: `g${next.nextItemId++}`,
                name: ag.name,
                material: ag.material ?? 'cloth',
                zone: normalizeGearZone(ag.zone, 'top'),
                integrity: ag.integrity ?? 100,
                volume: ag.volume ?? 0.25,
              })
            }
          }
          return list
        })(),
        hold: upd.hold ?? item.hold,
        heightCm: upd.heightCm ?? item.heightCm,
        breastSize: upd.breastSize ?? item.breastSize,
        bustShape: upd.bustShape ?? item.bustShape,
        hipSize: upd.hipSize ?? item.hipSize,
        skinTone: upd.skinTone ?? item.skinTone,
        hasPenis: upd.hasPenis ?? item.hasPenis,
        penisLengthCm: upd.penisLengthCm ?? item.penisLengthCm,
        ballsSize: upd.ballsSize ?? item.ballsSize,
        build: upd.build !== undefined ? upd.build : item.build,
        appearance: upd.appearance !== undefined ? upd.appearance : item.appearance,
        pose: upd.pose !== undefined ? upd.pose : item.pose,
        doing: upd.doing !== undefined ? upd.doing : item.doing,
        speech: upd.speech !== undefined ? upd.speech : item.speech,
        lastWords: upd.speech && upd.speech.trim() ? upd.speech.trim() : item.lastWords,
        note: upd.note !== undefined ? upd.note : item.note,
      }
    })
  }

  if (patch.add?.length) {
    const existingStomachCount = next.items.filter((i) => i.organ === 'stomach').length
    let offset = 0
    for (const add of patch.add) {
      const type: ItemType = add.type ?? 'Food'

      // Duplicate guard: if a live Prey with the same name is ALREADY in this organ, update instead of cloning!
      if (type === 'Prey') {
        const existingPrey = next.items.find(
          (i) => i.organ === add.organ && i.type === 'Prey' && i.name.toLowerCase() === add.name.toLowerCase(),
        )
        if (existingPrey) {
          if (add.willingness) existingPrey.willingness = add.willingness
          if (add.posture) existingPrey.posture = add.posture
          if (add.pose) existingPrey.pose = add.pose
          if (add.doing) existingPrey.doing = add.doing
          if (add.speech) {
            existingPrey.speech = add.speech
            existingPrey.lastWords = add.speech
          }
          continue
        }
      }

      // Smart NPC -> Prey auto-link: inherit missing stats from matching NPC roster slot & mark NPC off-screen
      let linkedNpc =
        type === 'Prey'
          ? next.actors.find(
              (a) => a.id !== next.activeActorId && a.character.name.toLowerCase() === add.name.toLowerCase(),
            )
          : undefined
      if (linkedNpc) {
        next.actors = next.actors.map((a) => (a.id === linkedNpc!.id ? { ...a, inScene: false } : a))
      }

      const linkedAppearance = linkedNpc
        ? [linkedNpc.character.species, linkedNpc.character.hair, linkedNpc.character.eyes, linkedNpc.character.features]
            .filter(Boolean)
            .join(', ')
        : undefined
      const vol = add.volume ?? add.weightKg ?? linkedNpc?.character.weightKg ?? 0.5
      const will: Willingness = add.willingness ?? 'reluctant'
      const autoDepth: StackDepth =
        add.depth ?? (existingStomachCount + offset === 0 ? 'bottom' : existingStomachCount + offset === 1 ? 'middle' : 'top')
      const autoDepthPct = add.depth
        ? depthToPct(add.depth)
        : clamp(18 + (existingStomachCount + offset) * 30, 12, 88)
      offset++
      const id = `i${next.nextItemId++}`
      if (add.organ === 'stomach') {
        const gulpedAir = Number((0.2 + Math.random() * 0.8).toFixed(2))
        mixFreshAir(next, gulpedAir)
      }
      const mergedGearInputs: GearItem[] = []
      const seenGear = new Set<string>()
      if (add.gear?.length) {
        for (const g of add.gear) {
          seenGear.add(g.name.toLowerCase())
          mergedGearInputs.push({
            id: `g${next.nextItemId++}`,
            name: g.name,
            material: g.material ?? 'cloth',
            zone: normalizeGearZone(g.zone, 'top'),
            integrity: g.integrity ?? 100,
            volume: g.volume ?? 0.25,
          })
        }
      }
      if (linkedNpc?.character.wornGear?.length) {
        for (const g of linkedNpc.character.wornGear) {
          if (seenGear.has(g.name.toLowerCase())) continue
          seenGear.add(g.name.toLowerCase())
          mergedGearInputs.push({
            ...g,
            id: `g${next.nextItemId++}`,
          })
        }
      }

      next.items.push({
        id,
        organ: add.organ,
        chamber: add.chamber ?? 0,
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
        posture:
          add.posture ??
          ((add.entry ?? 'head-first') === 'head-first'
            ? 'inverted'
            : vol >= 35
              ? 'crouched'
              : 'upright'),
        depth: autoDepth,
        depthPct: autoDepthPct,
        submersion: 20,
        headSubmerged: false,
        lifeState: type === 'Prey' ? 'alert' : 'dead',
        sleeping: false,
        stamina: add.stamina ?? 100,
        breath: 100,
        arousal: 0,
        orgasmCount: 0,
        lastWords: add.speech,
        swallowedTime: resolvedTime ?? next.time,
        gear: mergedGearInputs,
        material: add.material,
        zone: add.zone,
        zones: { head: 100, torso: 100, arms: 100, pelvis: 100, legs: 100, feet: 100 },
        morale: will === 'willing' || will === 'eager' ? 'Calm / Content' : 'Defiant',
        struggleRate: 0,
        addedAt: clockNow,
        heightCm: add.heightCm ?? linkedNpc?.character.heightCm,
        breastSize: add.breastSize ?? linkedNpc?.character.breastSize,
        bustShape: add.bustShape ?? linkedNpc?.character.bustShape,
        hipSize: add.hipSize ?? linkedNpc?.character.hipSize,
        skinTone: add.skinTone ?? linkedNpc?.character.skinTone,
        skinCustomHex: linkedNpc?.character.skinCustomHex,
        hasPenis: add.hasPenis ?? linkedNpc?.character.hasPenis,
        penisLengthCm: add.penisLengthCm ?? linkedNpc?.character.penisLengthCm,
        ballsSize: add.ballsSize ?? linkedNpc?.character.ballsSize,
        build: add.build ?? (linkedNpc?.character.build || undefined),
        appearance: add.appearance ?? (linkedAppearance || undefined),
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

  const targetActorId = next.activeActorId
  const stampedActions: PatchAction[] = (patch.actions ?? []).map((a) => ({
    ...a,
    actorId: a.actorId ?? targetActorId,
  }))

  next = syncActiveActorToRoster(next)
  if (next.activeActorId !== originalActorId) {
    next = switchActiveActor(next, originalActorId)
  }

  // Apply batched multi-character patches in a single bio_patch call!
  const allActions: PatchAction[] = [...stampedActions]
  let finalTime: string | null = resolvedTime
  if (patch.actors?.length) {
    for (const sub of patch.actors) {
      const subRes = applyPatch(next, { ...sub, actors: undefined })
      next = subRes.state
      if (subRes.newTime) finalTime = subRes.newTime
      if (subRes.actions.length) allActions.push(...subRes.actions)
    }
  }

  return { state: next, newTime: finalTime, actions: allActions }
}
