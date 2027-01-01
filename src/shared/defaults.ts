import type {
  ActorSlot,
  AnatomyState,
  BellyBuild,
  BioSettings,
  BioState,
  BustShape,
  CharacterStats,
  GearItem,
  GearMaterial,
  GearSortMode,
  GearZone,
  OrganItem,
} from './schema'

export const CANONICAL_GEAR_ZONES = [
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
] as const

export type CanonicalGearZone = (typeof CANONICAL_GEAR_ZONES)[number]

export const GEAR_ZONE_META: Record<CanonicalGearZone, { label: string; icon: string; order: number }> = {
  head: { label: 'Head', icon: '🎩', order: 0 },
  neck: { label: 'Neck', icon: '📿', order: 1 },
  back: { label: 'Back', icon: '🎒', order: 2 },
  outerwear: { label: 'Outerwear', icon: '🧥', order: 3 },
  top: { label: 'Top', icon: '👕', order: 4 },
  underwear_top: { label: 'Bra / Under-Top', icon: '👙', order: 5 },
  hands: { label: 'Hands', icon: '🧤', order: 6 },
  bottoms: { label: 'Bottoms', icon: '👖', order: 7 },
  underwear_bottom: { label: 'Underwear', icon: '🩲', order: 8 },
  socks: { label: 'Socks / Stockings', icon: '🧦', order: 9 },
  shoes: { label: 'Shoes / Boots', icon: '👢', order: 10 },
  accessory: { label: 'Accessory', icon: '💍', order: 11 },
  internal: { label: 'Internal', icon: '🔮', order: 12 },
}

const ZONE_ALIASES: Record<string, CanonicalGearZone> = {
  head: 'head',
  hat: 'head',
  glasses: 'head',
  neck: 'neck',
  collar: 'neck',
  choker: 'neck',
  necklace: 'neck',
  back: 'back',
  backpack: 'back',
  cape: 'back',
  cloak: 'back',
  outerwear: 'outerwear',
  outer: 'outerwear',
  jacket: 'outerwear',
  coat: 'outerwear',
  hoodie: 'outerwear',
  armor: 'outerwear',
  top: 'top',
  torso: 'top',
  shirt: 'top',
  dress: 'top',
  underwear_top: 'underwear_top',
  bra: 'underwear_top',
  undertop: 'underwear_top',
  hands: 'hands',
  arms: 'hands',
  gloves: 'hands',
  wrists: 'hands',
  bottoms: 'bottoms',
  legs: 'bottoms',
  pants: 'bottoms',
  skirt: 'bottoms',
  shorts: 'bottoms',
  underwear_bottom: 'underwear_bottom',
  underwear: 'underwear_bottom',
  panties: 'underwear_bottom',
  boxers: 'underwear_bottom',
  briefs: 'underwear_bottom',
  socks: 'socks',
  stockings: 'socks',
  tights: 'socks',
  hosiery: 'socks',
  shoes: 'shoes',
  feet: 'shoes',
  footwear: 'shoes',
  boots: 'shoes',
  heels: 'shoes',
  accessory: 'accessory',
  accessories: 'accessory',
  belt: 'accessory',
  piercing: 'accessory',
  internal: 'internal',
  toy: 'internal',
  plug: 'internal',
}

export function normalizeGearZone(raw: string | undefined, fallback: CanonicalGearZone = 'top'): CanonicalGearZone {
  if (!raw) return fallback
  const key = raw.trim().toLowerCase().replace(/[\s-]+/g, '_')
  return ZONE_ALIASES[key] ?? fallback
}

const MATERIAL_ORDER: Record<GearMaterial, number> = {
  cloth: 0,
  leather: 1,
  plastic: 2,
  silicone: 3,
  metal: 4,
  magic: 5,
}

export function sortGearItems(items: GearItem[], mode: GearSortMode): GearItem[] {
  const copy = [...items]
  copy.sort((a, b) => {
    if (mode === 'body') {
      const oa = GEAR_ZONE_META[normalizeGearZone(a.zone)].order
      const ob = GEAR_ZONE_META[normalizeGearZone(b.zone)].order
      if (oa !== ob) return oa - ob
      return a.name.localeCompare(b.name)
    }
    if (mode === 'material') {
      const ma = MATERIAL_ORDER[a.material] ?? 9
      const mb = MATERIAL_ORDER[b.material] ?? 9
      if (ma !== mb) return ma - mb
      return GEAR_ZONE_META[normalizeGearZone(a.zone)].order - GEAR_ZONE_META[normalizeGearZone(b.zone)].order
    }
    if (mode === 'health') {
      if (a.integrity !== b.integrity) return a.integrity - b.integrity
      return GEAR_ZONE_META[normalizeGearZone(a.zone)].order - GEAR_ZONE_META[normalizeGearZone(b.zone)].order
    }
    return a.name.localeCompare(b.name)
  })
  return copy
}

export function createDefaultAnatomy(): AnatomyState {
  return {
    bustFlush: false,
    bustMilk: false,
    assSpread: true,
    assSlapped: false,
    assSlick: false,
    assCream: false,
    pussyState: 'calm',
    wombState: 'empty',
    shaftAngle: 'up',
    mouthState: 'parted',
    plugged: false,
  }
}

export function createDefaultCharacter(name = ''): CharacterStats {
  return {
    name,
    species: 'Human',
    bodyType: 'humanoid',
    stomachCount: 1,
    stomachNames: ['Upper Stomach', 'Lower Stomach'],
    gender: '',
    pronouns: '',
    age: '',
    skinTone: 'light',
    hair: '',
    eyes: '',
    build: '',
    bellyBuild: 'auto',
    features: '',
    outfit: '',
    wornGear: [],
    heightCm: 165,
    weightKg: 60,
    breastSize: 2,
    bustShape: 'auto',
    hipSize: 90,
    hasPenis: false,
    penisType: 'human',
    penisLengthCm: 15,
    penisGirthCm: 12,
    penisState: 'soft',
    penisCut: 'uncut',
    ballsSize: 2,
    growthProfile: 'balanced',
    metabolismMult: 1.0,
    ventAttitude: 'neutral',
  }
}

export function resolveBellyBuild(c: Pick<CharacterStats, 'bellyBuild' | 'build' | 'features' | 'heightCm' | 'weightKg'>): Exclude<BellyBuild, 'auto'> {
  if (c.bellyBuild && c.bellyBuild !== 'auto') return c.bellyBuild
  const desc = `${c.build ?? ''} ${c.features ?? ''}`.toLowerCase()
  const h = clamp(c.heightCm || 165, 60, 300) / 100
  const w = clamp(c.weightKg || 60, 5, 5000)
  const bmi = w / (h * h)
  if (/\b(muscular|ripped|shredded|buff|six-?pack|6-?pack|bodybuilder|jacked|brawny)\b/.test(desc)) return 'muscular'
  if (/\b(athletic|toned|fit|sporty|defined|runner|swimmer|abs|lean)\b/.test(desc)) return 'athletic'
  if (/\b(fat|obese|bbw|ssbbw|rotund|overweight|paunch|potbelly|chonk)\b/.test(desc) || bmi >= 30) return 'fat'
  if (/\b(soft|chubby|plump|thick|thicc|curvy|pear|voluptuous|pudgy|doughy|plush)\b/.test(desc) || bmi >= 25.5) return 'soft'
  if (/\b(petite|slim|slender|thin|skinny|waif|lithe|tiny|delicate)\b/.test(desc) || bmi < 19) return 'petite'
  return 'average'
}

export function createDefaultActor(id: string, role: 'player' | 'npc', name = ''): ActorSlot {
  return {
    id,
    role,
    inScene: true,
    character: createDefaultCharacter(name),
    activity: 'normal',
    capacityRatio: 1.2,
    acid: 25,
    acidPotency: 1.0,
    acid2: 35,
    tempC: 37.0,
    slurryL: 0,
    slurry2L: 0,
    gasL: 0,
    airL: 0,
    oxygenPct: 100,
    alcoholBoost: 0,
    indigestion: 0,
    suppressing: false,
    sleeping: false,
    smallIntestineL: 0,
    smallIntestineGear: [],
    colonWasteL: 0,
    colonGasL: 0,
    colonRemains: [],
    colonGear: [],
    colonClenching: false,
    holdStrain: 0,
    wasteConsistency: 'normal',
    upperSlipRisk: 0,
    lowerSlipRisk: 0,
    wombCapacity: 40.0,
    ballsCapacity: 30.0,
    ballsFluidL: 0,
    totalDigestedVol: 0,
    digestedLog: [],
    items: [],
    arousal: 0,
    sensitivity: 1.0,
    edgeLock: false,
    climaxCount: 0,
    pregnant: false,
    pregCount: 1,
    pregProgress: 0,
    pregFluidL: 0,
    eggs: null,
    inflateGasL: 0,
    inflateLiquidL: 0,
    inflatePressure: 0,
    anatomy: createDefaultAnatomy(),
  }
}

export function cloneActor(a: ActorSlot): ActorSlot {
  return {
    ...a,
    character: {
      ...a.character,
      wornGear: Array.isArray(a.character.wornGear) ? a.character.wornGear.map((g) => ({ ...g })) : [],
    },
    items: a.items.map((item) => ({
      ...item,
      zones: { ...item.zones },
      gear: item.gear.map((g) => ({ ...g })),
    })),
    smallIntestineGear: a.smallIntestineGear.map((t) => ({
      transitPct: t.transitPct,
      item: { ...t.item },
    })),
    colonRemains: a.colonRemains.map((r) => ({ ...r })),
    colonGear: a.colonGear.map((g) => ({ ...g })),
    digestedLog: Array.isArray(a.digestedLog) ? a.digestedLog.map((d) => ({ ...d })) : [],
    eggs: a.eggs ? { ...a.eggs } : null,
    anatomy: a.anatomy ? { ...a.anatomy } : createDefaultAnatomy(),
  }
}

export function createDefaultSettings(): BioSettings {
  return {
    protocol: 'auto',
    digestionEngine: true,
    struggleEngine: true,
    nutrientAbsorption: true,
    unbirthEngine: false,
    cockVoreEngine: false,
    arousalEngine: true,
    pregnancyEngine: false,
    ovipositionEngine: false,
    inflationEngine: false,
    wasteEngine: false,
    ventEngine: true,
    ventRerollOnSwipe: false,
    massRetentionPct: 5,
    emptyingRatePct: 15,
    digestionSpeed: 1.0,
    includePreyAppearance: false,
    includeCharacterAppearance: true,
    showGfxSandbox: false,
    simpleGiDiagram: false,
    classicBellySvg: false,
    autoAdvanceMinutes: 0,
    toasts: {
      digestion: true,
      struggle: true,
      absorption: false,
      organs: true,
      errors: true,
    },
    ui: {
      btnOpacity: 0.55,
      panelWidth: 370,
    },
  }
}

export function createDefaultState(): BioState {
  const player = createDefaultActor('player', 'player', '')
  return {
    version: 2,
    time: '12:00',
    turn: 0,
    activeActorId: 'player',
    actors: [cloneActor(player)],
    ...extractActorFields(player),
    nextItemId: 1,
    pendingActions: [],
    recentEvents: [],
  }
}

function extractActorFields(a: ActorSlot) {
  return {
    character: {
      ...a.character,
      wornGear: Array.isArray(a.character.wornGear) ? a.character.wornGear.map((g) => ({ ...g })) : [],
    },
    activity: a.activity,
    capacityRatio: a.capacityRatio,
    acid: a.acid,
    acidPotency: a.acidPotency,
    acid2: typeof a.acid2 === 'number' ? a.acid2 : 35,
    tempC: typeof a.tempC === 'number' ? a.tempC : 37.0,
    slurryL: a.slurryL,
    slurry2L: typeof a.slurry2L === 'number' ? a.slurry2L : 0,
    gasL: a.gasL,
    airL: a.airL,
    oxygenPct: a.oxygenPct,
    alcoholBoost: a.alcoholBoost,
    indigestion: a.indigestion,
    suppressing: a.suppressing,
    sleeping: Boolean(a.sleeping),
    smallIntestineL: a.smallIntestineL,
    smallIntestineGear: a.smallIntestineGear.map((t) => ({ transitPct: t.transitPct, item: { ...t.item } })),
    colonWasteL: a.colonWasteL,
    colonGasL: typeof a.colonGasL === 'number' ? a.colonGasL : 0,
    colonRemains: a.colonRemains.map((r) => ({ ...r })),
    colonGear: a.colonGear.map((g) => ({ ...g })),
    colonClenching: Boolean(a.colonClenching),
    holdStrain: typeof a.holdStrain === 'number' ? a.holdStrain : 0,
    wasteConsistency: a.wasteConsistency ?? 'normal',
    upperSlipRisk: typeof a.upperSlipRisk === 'number' ? a.upperSlipRisk : 0,
    lowerSlipRisk: typeof a.lowerSlipRisk === 'number' ? a.lowerSlipRisk : 0,
    upperTell: a.upperTell,
    lowerTell: a.lowerTell,
    lastVentSummary: a.lastVentSummary,
    wombCapacity: a.wombCapacity,
    ballsCapacity: a.ballsCapacity,
    ballsFluidL: a.ballsFluidL,
    arousal: a.arousal,
    sensitivity: a.sensitivity,
    edgeLock: a.edgeLock,
    climaxCount: a.climaxCount,
    pregnant: a.pregnant,
    pregCount: a.pregCount,
    pregProgress: a.pregProgress,
    pregFluidL: a.pregFluidL,
    eggs: a.eggs ? { ...a.eggs } : null,
    inflateGasL: a.inflateGasL,
    inflateLiquidL: a.inflateLiquidL,
    inflatePressure: a.inflatePressure,
    anatomy: a.anatomy ? { ...a.anatomy } : createDefaultAnatomy(),
    totalDigestedVol: a.totalDigestedVol,
    digestedLog: Array.isArray(a.digestedLog) ? a.digestedLog.map((d) => ({ ...d })) : [],
    items: a.items.map((item) => ({
      ...item,
      zones: { ...item.zones },
      gear: item.gear.map((g) => ({ ...g })),
    })),
  }
}

/** Write top-level active fields back into `state.actors[activeActorId]`. */
export function syncActiveActorToRoster(state: BioState): BioState {
  const next = cloneState(state)
  const idx = next.actors.findIndex((a) => a.id === next.activeActorId)
  const existing = idx !== -1 ? next.actors[idx] : createDefaultActor(next.activeActorId || 'player', 'player')
  const updated: ActorSlot = {
    ...existing,
    ...extractActorFields({
      ...existing,
      character: next.character,
      activity: next.activity,
      capacityRatio: next.capacityRatio,
      acid: next.acid,
      acidPotency: next.acidPotency,
      acid2: next.acid2,
      tempC: next.tempC,
      slurryL: next.slurryL,
      slurry2L: next.slurry2L,
      gasL: next.gasL,
      airL: next.airL,
      oxygenPct: next.oxygenPct,
      alcoholBoost: next.alcoholBoost,
      indigestion: next.indigestion,
      suppressing: next.suppressing,
      sleeping: Boolean(next.sleeping),
      smallIntestineL: next.smallIntestineL,
      smallIntestineGear: next.smallIntestineGear,
      colonWasteL: next.colonWasteL,
      colonGasL: next.colonGasL,
      colonRemains: next.colonRemains,
      colonGear: next.colonGear,
      colonClenching: next.colonClenching,
      holdStrain: next.holdStrain,
      wasteConsistency: next.wasteConsistency,
      upperSlipRisk: next.upperSlipRisk,
      lowerSlipRisk: next.lowerSlipRisk,
      upperTell: next.upperTell,
      lowerTell: next.lowerTell,
      lastVentSummary: next.lastVentSummary,
      wombCapacity: next.wombCapacity,
      ballsCapacity: next.ballsCapacity,
      ballsFluidL: next.ballsFluidL,
      arousal: next.arousal,
      sensitivity: next.sensitivity,
      edgeLock: next.edgeLock,
      climaxCount: next.climaxCount,
      pregnant: next.pregnant,
      pregCount: next.pregCount,
      pregProgress: next.pregProgress,
      pregFluidL: next.pregFluidL,
      eggs: next.eggs ? { ...next.eggs } : null,
      inflateGasL: next.inflateGasL,
      inflateLiquidL: next.inflateLiquidL,
      inflatePressure: next.inflatePressure,
      anatomy: next.anatomy ? { ...next.anatomy } : createDefaultAnatomy(),
      totalDigestedVol: next.totalDigestedVol,
      digestedLog: next.digestedLog,
      items: next.items,
    }),
  }
  if (idx !== -1) next.actors[idx] = updated
  else next.actors.unshift(updated)
  return next
}

/** Switch the active character in `BioState`, saving current edits into `actors` first. */
export function switchActiveActor(state: BioState, targetActorId: string): BioState {
  const synced = syncActiveActorToRoster(state)
  const target = synced.actors.find((a) => a.id === targetActorId)
  if (!target) return synced
  return {
    ...synced,
    activeActorId: target.id,
    ...extractActorFields(target),
  }
}

/** Add a new NPC to `state.actors` and switch to them. */
export function addNpcActor(state: BioState, name: string): BioState {
  const synced = syncActiveActorToRoster(state)
  const id = `npc_${synced.nextItemId}`
  const npc = createDefaultActor(id, 'npc', name.trim() || `NPC ${synced.actors.length}`)
  synced.nextItemId += 1
  synced.actors.push(npc)
  return switchActiveActor(synced, id)
}

/** Remove an NPC (cannot remove 'player') and fall back to 'player' if active. */
export function removeNpcActor(state: BioState, actorId: string): BioState {
  if (actorId === 'player') return state
  const synced = syncActiveActorToRoster(state)
  synced.actors = synced.actors.filter((a) => a.id !== actorId)
  if (synced.activeActorId === actorId) {
    return switchActiveActor(synced, synced.actors[0]?.id ?? 'player')
  }
  return synced
}

/** Stomach capacity derived directly from body weight (1 kg ≈ 1 L × capacityRatio). */
export function getStomachCapacity(state: Pick<BioState, 'character' | 'capacityRatio'>): number {
  const wt = Math.max(1, state.character.weightKg || 60)
  const ratio = Math.max(0.1, state.capacityRatio || 1.2)
  return Number((wt * ratio).toFixed(2))
}

/** Per-chamber capacity when `stomachCount === 2` (35% Upper, 65% Lower). */
export function getChamberCapacity(
  state: Pick<BioState, 'character' | 'capacityRatio'>,
  chamber: 0 | 1,
): number {
  const total = getStomachCapacity(state)
  if ((state.character.stomachCount ?? 1) !== 2) return total
  return Number((total * (chamber === 0 ? 0.35 : 0.65)).toFixed(2))
}

/** True for plants & slimes that absorb directly through walls/gel without a human GI colon. */
export function usesDirectAbsorption(state: Pick<BioState, 'character'>): boolean {
  const bt = state.character.bodyType ?? 'humanoid'
  return bt === 'plant' || bt === 'slime'
}

function hydrateItems(rawItems: unknown): OrganItem[] {
  if (!Array.isArray(rawItems)) return []
  return rawItems.map((i) => {
    const depth = i.depth ?? 'middle'
    const depthPct =
      typeof i.depthPct === 'number'
        ? clamp(i.depthPct, 0, 100)
        : depth === 'bottom'
          ? 18
          : depth === 'top'
            ? 82
            : 50
    return {
      ...i,
      initialVolume: typeof i.initialVolume === 'number' ? i.initialVolume : i.volume,
      remainsFraction:
        typeof i.remainsFraction === 'number' ? i.remainsFraction : i.type === 'Prey' ? 0.08 : 0,
      effect: i.effect ?? 'none',
      hold: Boolean(i.hold),
      entry: i.entry ?? 'head-first',
      posture:
        i.posture ??
        (i.entry === 'feet-first' ? 'crouched' : 'curled'),
      depth,
      depthPct,
      submersion: typeof i.submersion === 'number' ? i.submersion : 0,
      headSubmerged: Boolean(i.headSubmerged),
      lifeState: i.lifeState ?? (i.type === 'Prey' ? 'alert' : 'dead'),
      sleeping: Boolean(i.sleeping),
      breath: typeof i.breath === 'number' ? i.breath : 100,
      arousal: typeof i.arousal === 'number' ? i.arousal : 0,
      orgasmCount: typeof i.orgasmCount === 'number' ? i.orgasmCount : 0,
      gear: Array.isArray(i.gear)
        ? i.gear.map((g: GearItem) => ({ ...g, zone: normalizeGearZone(g.zone) }))
        : [],
      zones: i.zones
        ? {
            head: i.zones.head ?? 100,
            torso: i.zones.torso ?? 100,
            arms: i.zones.arms ?? i.zones.torso ?? 100,
            pelvis: i.zones.pelvis ?? i.zones.torso ?? 100,
            legs: i.zones.legs ?? 100,
            feet: i.zones.feet ?? i.zones.legs ?? 100,
          }
        : { head: 100, torso: 100, arms: 100, pelvis: 100, legs: 100, feet: 100 },
      morale: i.morale ?? (i.willingness === 'willing' || i.willingness === 'eager' ? 'Calm / Content' : 'Defiant'),
    }
  })
}

export function hydrateState(raw: Partial<BioState> | undefined): BioState {
  const base = createDefaultState()
  if (!raw || raw.version !== 2) return base

  const rawChar = (raw.character ?? {}) as Partial<CharacterStats>
  const character: CharacterStats = {
    ...createDefaultCharacter(),
    ...rawChar,
    wornGear: Array.isArray(rawChar.wornGear)
      ? rawChar.wornGear.map((g) => ({ ...g, zone: normalizeGearZone(g.zone) }))
      : [],
    // Migrate legacy string ballsSize if present
    ballsSize: typeof rawChar.ballsSize === 'number' ? rawChar.ballsSize : 2,
  }
  const items = hydrateItems(raw.items)
  const smallIntestineGear = Array.isArray(raw.smallIntestineGear)
    ? raw.smallIntestineGear.map((t) => ({ transitPct: t.transitPct ?? 0, item: { ...t.item } }))
    : []
  const colonRemains = Array.isArray(raw.colonRemains) ? raw.colonRemains.map((r) => ({ ...r })) : []
  const colonGear = Array.isArray(raw.colonGear) ? raw.colonGear.map((g) => ({ ...g })) : []

  const activeActorId = typeof raw.activeActorId === 'string' && raw.activeActorId ? raw.activeActorId : 'player'

  let actors: ActorSlot[]
  if (Array.isArray(raw.actors) && raw.actors.length > 0) {
    actors = raw.actors.map((a) => ({
      ...createDefaultActor(a.id || 'player', a.role === 'npc' ? 'npc' : 'player'),
      ...a,
      character: {
        ...createDefaultCharacter(),
        ...(a.character ?? {}),
        wornGear: Array.isArray(a.character?.wornGear)
          ? a.character.wornGear.map((g) => ({ ...g, zone: normalizeGearZone(g.zone) }))
          : [],
      },
      items: hydrateItems(a.items),
      smallIntestineGear: Array.isArray(a.smallIntestineGear)
        ? a.smallIntestineGear.map((t) => ({ transitPct: t.transitPct ?? 0, item: { ...t.item } }))
        : [],
      colonRemains: Array.isArray(a.colonRemains) ? a.colonRemains.map((r) => ({ ...r })) : [],
      colonGear: Array.isArray(a.colonGear) ? a.colonGear.map((g) => ({ ...g })) : [],
      acid2: typeof a.acid2 === 'number' ? a.acid2 : 35,
      slurry2L: typeof a.slurry2L === 'number' ? a.slurry2L : 0,
      tempC: typeof a.tempC === 'number' ? a.tempC : 37.0,
      digestedLog: Array.isArray(a.digestedLog) ? a.digestedLog.map((d) => ({ ...d })) : [],
      colonClenching: Boolean(a.colonClenching),
      colonGasL: typeof a.colonGasL === 'number' ? a.colonGasL : 0,
      holdStrain: typeof a.holdStrain === 'number' ? a.holdStrain : 0,
      upperSlipRisk: typeof a.upperSlipRisk === 'number' ? a.upperSlipRisk : 0,
      lowerSlipRisk: typeof a.lowerSlipRisk === 'number' ? a.lowerSlipRisk : 0,
      wasteConsistency: a.wasteConsistency ?? 'normal',
      arousal: typeof a.arousal === 'number' ? a.arousal : 0,
      sensitivity: typeof a.sensitivity === 'number' ? a.sensitivity : 1.0,
      edgeLock: Boolean(a.edgeLock),
      climaxCount: typeof a.climaxCount === 'number' ? a.climaxCount : 0,
      pregnant: Boolean(a.pregnant),
      pregCount: typeof a.pregCount === 'number' ? a.pregCount : 1,
      pregProgress: typeof a.pregProgress === 'number' ? a.pregProgress : 0,
      pregFluidL: typeof a.pregFluidL === 'number' ? a.pregFluidL : 0,
      eggs: a.eggs ? { ...a.eggs } : null,
      inflateGasL: typeof a.inflateGasL === 'number' ? a.inflateGasL : 0,
      inflateLiquidL: typeof a.inflateLiquidL === 'number' ? a.inflateLiquidL : 0,
      inflatePressure: typeof a.inflatePressure === 'number' ? a.inflatePressure : 0,
      anatomy: { ...createDefaultAnatomy(), ...(a.anatomy ?? {}) },
    }))
  } else {
    // Migrate single-character state seamlessly into actors[0]
    actors = [
      {
        ...createDefaultActor('player', 'player'),
        character,
        activity: raw.activity ?? 'normal',
        capacityRatio: raw.capacityRatio ?? 1.2,
        acid: raw.acid ?? 25,
        acidPotency: raw.acidPotency ?? 1.0,
        slurryL: raw.slurryL ?? 0,
        gasL: raw.gasL ?? 0,
        airL: raw.airL ?? 2.0,
        oxygenPct: raw.oxygenPct ?? 100,
        alcoholBoost: raw.alcoholBoost ?? 0,
        indigestion: raw.indigestion ?? 0,
        suppressing: Boolean(raw.suppressing),
        sleeping: Boolean(raw.sleeping),
        smallIntestineL: raw.smallIntestineL ?? 0,
        smallIntestineGear,
        colonWasteL: raw.colonWasteL ?? 0,
        colonGasL: raw.colonGasL ?? 0,
        colonRemains,
        colonGear,
        colonClenching: Boolean(raw.colonClenching),
        holdStrain: raw.holdStrain ?? 0,
        wasteConsistency: raw.wasteConsistency ?? 'normal',
        upperSlipRisk: raw.upperSlipRisk ?? 0,
        lowerSlipRisk: raw.lowerSlipRisk ?? 0,
        wombCapacity: raw.wombCapacity ?? 40,
        ballsCapacity: raw.ballsCapacity ?? 30,
        ballsFluidL: raw.ballsFluidL ?? 0,
        totalDigestedVol: raw.totalDigestedVol ?? 0,
        items,
      },
    ]
  }

  const hydrated: BioState = {
    ...base,
    ...raw,
    activeActorId,
    actors,
    character,
    items,
    smallIntestineGear,
    colonRemains,
    colonGear,
    anatomy: { ...createDefaultAnatomy(), ...(raw.anatomy ?? {}) },
    pendingActions: Array.isArray(raw.pendingActions) ? raw.pendingActions.map((a) => ({ ...a })) : [],
    recentEvents: Array.isArray(raw.recentEvents) ? [...raw.recentEvents] : [],
  }
  return syncActiveActorToRoster(hydrated)
}

export function gearConditionLabel(item: GearItem): string {
  const pct = item.integrity
  if (pct <= 0) return 'Dissolved'
  if (item.material === 'metal' || item.material === 'plastic' || item.material === 'silicone') {
    return pct >= 90 ? 'Intact' : 'Slick / Worn'
  }
  if (pct >= 85) return 'Intact'
  if (pct >= 55) return 'Soaked / Worn'
  if (pct >= 25) return 'Tattered'
  return 'Shreds'
}

export function cloneState(state: BioState): BioState {
  return {
    ...state,
    character: {
      ...state.character,
      wornGear: Array.isArray(state.character.wornGear) ? state.character.wornGear.map((g) => ({ ...g })) : [],
    },
    actors: state.actors.map(cloneActor),
    items: state.items.map((item) => ({
      ...item,
      zones: { ...item.zones },
      gear: item.gear.map((g) => ({ ...g })),
    })),
    smallIntestineGear: state.smallIntestineGear.map((t) => ({
      transitPct: t.transitPct,
      item: { ...t.item },
    })),
    colonRemains: state.colonRemains.map((r) => ({ ...r })),
    colonGear: state.colonGear.map((g) => ({ ...g })),
    digestedLog: Array.isArray(state.digestedLog) ? state.digestedLog.map((d) => ({ ...d })) : [],
    eggs: state.eggs ? { ...state.eggs } : null,
    anatomy: state.anatomy ? { ...state.anatomy } : createDefaultAnatomy(),
    pendingActions: state.pendingActions.map((a) => ({ ...a })),
    recentEvents: [...state.recentEvents],
  }
}

export function parseClock(clock: string): number | null {
  const m = /^\s*(\d{1,2}):(\d{2})\s*$/.exec(clock)
  if (!m) return null
  const hh = Number(m[1])
  const mm = Number(m[2])
  if (!Number.isFinite(hh) || !Number.isFinite(mm) || hh < 0 || hh > 23 || mm < 0 || mm > 59) {
    return null
  }
  return hh + mm / 60
}

export function clockDelta(oldClock: string, newClock: string): number {
  const a = parseClock(oldClock)
  const b = parseClock(newClock)
  if (a === null || b === null) return 0
  let diff = b - a
  if (diff < -12) diff += 24
  if (diff < 0) return 0
  return Math.min(diff, 24)
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

export function depthToPct(depth: 'bottom' | 'middle' | 'top'): number {
  if (depth === 'bottom') return 18
  if (depth === 'top') return 82
  return 50
}

export function pctToDepth(pct: number): 'bottom' | 'middle' | 'top' {
  if (pct < 34) return 'bottom'
  if (pct > 66) return 'top'
  return 'middle'
}

/**
 * Adds fresh atmospheric air (100% O2) using real volume-weighted mixing:
 * newO2 = (oldAirL * oldO2 + addedL * 100) / (oldAirL + addedL)
 */
export function mixFreshAir(state: Pick<BioState, 'airL' | 'oxygenPct'>, addedL: number): void {
  const add = Math.max(0, addedL)
  if (add <= 0) return
  const oldAir = Math.max(0, state.airL)
  const oldO2 = clamp(state.oxygenPct, 0, 100)
  const total = oldAir + add
  state.airL = Number(total.toFixed(2))
  state.oxygenPct = Math.round(clamp((oldAir * oldO2 + add * 100) / total, 0, 100))
}

const EU_CUP_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'] as const

const BALLS_LADDER = [
  'Grape-sized',
  'Walnut-sized',
  'Plum-sized',
  'Egg-sized',
  'Golf-ball-sized',
  'Tennis-ball-sized',
  'Baseball-sized',
  'Orange-sized',
  'Softball-sized',
  'Grapefruit-sized',
  'Cantaloupe-sized',
  'Bowling-ball-sized',
  'Watermelon-sized',
] as const

export function formatBallsSize(size: number): string {
  const v = Math.max(1, Number.isFinite(size) ? size : 2)
  if (v >= BALLS_LADDER.length + 0.5) return 'Beach-ball / Hyper'
  const idx = Math.max(0, Math.min(BALLS_LADDER.length - 1, Math.round(v) - 1))
  return BALLS_LADDER[idx]
}

export function formatPenisSummary(
  c: Pick<CharacterStats, 'penisType' | 'penisLengthCm' | 'penisGirthCm' | 'penisState' | 'penisCut' | 'ballsSize'>,
): string {
  const typeLabel = c.penisType && c.penisType !== 'human' ? `${c.penisType} · ` : ''
  return `${typeLabel}${c.penisLengthCm.toFixed(1)}cm × ${c.penisGirthCm.toFixed(1)}cm girth · ${c.penisCut} · ${c.penisState} · balls: ${formatBallsSize(c.ballsSize)}`
}

export function resolveBustShapeLabel(size: number, shape: BustShape = 'auto'): string {
  if (size < 0.25) return ''
  if (shape !== 'auto') {
    const map: Record<Exclude<BustShape, 'auto'>, string> = {
      perky: 'perky',
      natural: 'natural',
      heavy: 'soft / heavy',
      pendulous: 'pendulous',
    }
    return map[shape]
  }
  if (size < 3.5) return 'perky'
  if (size < 5.5) return 'natural'
  if (size < 7.5) return 'soft / heavy'
  return 'pendulous'
}

/**
 * Formats numeric `breastSize` (0 = Flat, 0.5 = AA, 1 = A, 2 = B, ...) into an
 * EU cup label with `-` / `+` sub-steps and a concrete visual cue.
 */
export function formatEuCup(size: number, shape: BustShape = 'auto'): { cup: string; cue: string; full: string } {
  const v = Math.max(0, Number.isFinite(size) ? size : 0)
  if (v < 0.25) return { cup: 'Flat', cue: 'Flat chest', full: 'Flat' }
  const shapeLabel = resolveBustShapeLabel(v, shape)
  const suffixShape = shapeLabel ? `, ${shapeLabel}` : ''
  if (v < 0.72) return { cup: 'AA', cue: `Very small${suffixShape}`, full: `AA (Very small${suffixShape})` }
  if (v >= 13.7) return { cup: 'Hyper', cue: `Oversized${suffixShape}`, full: `Hyper (Oversized${suffixShape})` }

  const nearest = Math.max(1, Math.min(EU_CUP_LETTERS.length, Math.round(v)))
  const letter = EU_CUP_LETTERS[nearest - 1]
  const diff = v - nearest
  const suffix = diff <= -0.22 ? '-' : diff >= 0.22 ? '+' : ''
  const cup = `${letter}${suffix}`

  let cue = 'Enormous'
  if (nearest === 1) cue = 'Small / palm-sized'
  else if (nearest === 2) cue = 'Modest / orange-sized'
  else if (nearest === 3) cue = 'Medium / full handful'
  else if (nearest === 4) cue = 'Full / grapefruit-sized'
  else if (nearest === 5) cue = 'Large / heavy'
  else if (nearest === 6) cue = 'Very large / busty'
  else if (nearest === 7) cue = 'Huge / cantaloupe-sized'
  else if (nearest <= 10) cue = 'Massive / melon-sized'

  const fullCue = `${cue}${suffixShape}`
  return { cup, cue: fullCue, full: `${cup} (${fullCue})` }
}
