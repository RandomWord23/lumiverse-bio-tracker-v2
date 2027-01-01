export type Organ = 'stomach' | 'womb' | 'balls'
export type ItemType = 'Food' | 'Drink' | 'Prey' | 'Object' | 'Fluid'
export type GearMaterial = 'cloth' | 'leather' | 'metal' | 'plastic' | 'silicone' | 'magic'
export type GearZone =
  | 'head'
  | 'neck'
  | 'back'
  | 'outerwear'
  | 'top'
  | 'underwear_top'
  | 'hands'
  | 'bottoms'
  | 'underwear_bottom'
  | 'socks'
  | 'shoes'
  | 'accessory'
  | 'internal'
  // Legacy values auto-normalized on load/patch
  | 'torso'
  | 'legs'
  | 'feet'

export type GearSortMode = 'body' | 'material' | 'health' | 'name'

export interface GearItem {
  id: string
  name: string
  material: GearMaterial
  zone: GearZone
  /** Health / integrity 0..100%. Only degrades in the stomach, NEVER in intestines/colon. */
  integrity: number
  /** Volume in liters (small, e.g. 0.1L ring, 0.4L shirt, 1.5L armor). */
  volume: number
}

export interface TransitingGear {
  item: GearItem
  /** Transit progress 0..100% through the small intestine toward the colon. */
  transitPct: number
}
export type Willingness = 'eager' | 'willing' | 'reluctant' | 'fighting'
export type EntryOrientation = 'head-first' | 'feet-first'
export type PreyPosture = 'curled' | 'inverted' | 'folded' | 'crouched' | 'sprawled' | 'upright'
export type StackDepth = 'bottom' | 'middle' | 'top'
export type LifeState = 'alert' | 'dazed' | 'unconscious' | 'dead'
export type ConsumableEffect = 'none' | 'alcohol' | 'water' | 'spicy' | 'soothing' | 'fatty' | 'sedative'
export type ActivityLevel = 'resting' | 'normal' | 'active' | 'strenuous'
export type WasteConsistency = 'firm' | 'normal' | 'soft' | 'churning'
export type VentAttitude = 'prim' | 'neutral' | 'shameless'
export type ProtocolMode = 'auto' | 'tools' | 'json'

export type PredActionKind =
  | 'rub'
  | 'squeeze'
  | 'burp'
  | 'swallowAir'
  | 'flex'
  | 'crush'
  | 'expelColon'
  | 'passChamber'
  | 'secreteNectar'
  | 'constrictPod'
  | 'formAirBubble'
  | 'constrictCoils'
export type PreyActionKind =
  | 'thrash'
  | 'pushUp'
  | 'settle'
  | 'flip'
  | 'pressOut'
  | 'massage'
  | 'masturbate'
  | 'gaspAir'
  | 'tease'

export interface QueuedAction {
  id: string
  actor: 'pred' | string // 'pred' or OrganItem.id
  actorName: string
  kind: PredActionKind | PreyActionKind
  label: string
  volume?: number
}

export type BodyType = 'humanoid' | 'feral' | 'serpentine' | 'plant' | 'slime'

export type SkinTonePreset =
  | 'fair'
  | 'light'
  | 'warm'
  | 'tan'
  | 'olive'
  | 'brown'
  | 'deep'
  | 'pale'
  | 'leaf'
  | 'crimson'
  | 'tawny'
  | 'obsidian'
  | 'slime'
  | 'custom'

export type GrowthProfile = 'balanced' | 'pear' | 'bust' | 'all-around'
export type BustShape = 'auto' | 'perky' | 'natural' | 'heavy' | 'pendulous'
export type BellyBuild = 'auto' | 'petite' | 'average' | 'athletic' | 'muscular' | 'soft' | 'fat'
export type PenisState = 'soft' | 'half-hard' | 'hard' | 'engorged'
export type PenisCut = 'uncut' | 'cut'
export type PenisType = 'human' | 'canine' | 'equine' | 'feline' | 'draconic' | 'demonic' | 'tentacle'

export interface CharacterStats {
  name: string
  species: string
  /** Body archetype: adapts UI fields, Belly SVG, and digestion mechanics (e.g. direct absorption for plants/slimes). */
  bodyType: BodyType
  /** Number of stomach chambers (1 = normal, 2 = dual-chamber like Centaur Upper -> Lower). */
  stomachCount: 1 | 2
  /** Optional custom labels for dual chambers (default: ['Upper Stomach', 'Lower Stomach']). */
  stomachNames: [string, string]
  gender: string
  pronouns: string
  age: string
  skinTone: SkinTonePreset
  skinCustomHex?: string
  hair: string
  eyes: string
  build: string
  /** Flat-belly / midriff body shape preset for the 3D Belly renderer ('auto' infers from build + BMI). */
  bellyBuild: BellyBuild
  features: string
  /** Legacy free-text outfit summary (kept for backwards compatibility). */
  outfit: string
  /** Structured clothing & equipment slots (auto-transferred to prey gear[] when swallowed!). */
  wornGear: GearItem[]
  heightCm: number
  weightKg: number
  breastSize: number
  bustShape: BustShape
  hipSize: number
  hasPenis: boolean
  penisType: PenisType
  penisLengthCm: number
  penisGirthCm: number
  penisState: PenisState
  penisCut: PenisCut
  /** Numeric balls size scale (1=Grape, 2=Walnut default, 3=Plum, 4=Egg, ..., 14+=Hyper). */
  ballsSize: number
  growthProfile: GrowthProfile
  /** Per-character digestion speed multiplier (default 1.0). */
  metabolismMult: number
  /** Attitude toward involuntary burps/farts (tints embarrassment vs relief/arousal). */
  ventAttitude: VentAttitude
}

/** Per-character body & GI state snapshot stored for Player + each NPC. */
export interface ActorSlot {
  id: string
  role: 'player' | 'npc'
  inScene: boolean
  character: CharacterStats
  activity: ActivityLevel
  capacityRatio: number
  acid: number
  acidPotency: number
  acid2: number
  tempC: number
  slurryL: number
  slurry2L: number
  gasL: number
  airL: number
  oxygenPct: number
  alcoholBoost: number
  indigestion: number
  suppressing: boolean
  sleeping: boolean
  smallIntestineL: number
  smallIntestineGear: TransitingGear[]
  colonWasteL: number
  colonGasL: number
  colonRemains: ColonRemains[]
  colonGear: GearItem[]
  colonClenching: boolean
  holdStrain: number
  wasteConsistency: WasteConsistency
  upperSlipRisk: number
  lowerSlipRisk: number
  upperTell?: string
  lowerTell?: string
  lastVentSummary?: string
  wombCapacity: number
  ballsCapacity: number
  ballsFluidL: number
  totalDigestedVol: number
  digestedLog: DigestedPreyEntry[]
  items: OrganItem[]

  // Arousal & Edging
  arousal: number
  sensitivity: number
  edgeLock: boolean
  climaxCount: number

  // Pregnancy
  pregnant: boolean
  pregCount: number
  pregProgress: number
  pregFluidL: number

  // Oviposition
  eggs: EggClutch | null

  // Inflation
  inflateGasL: number
  inflateLiquidL: number
  inflatePressure: number

  // Live Anatomy Viewer states
  anatomy: AnatomyState
}

export interface PreyZones {
  head: number
  torso: number
  arms: number
  pelvis: number
  legs: number
  feet: number
}

export interface OrganItem {
  id: string
  organ: Organ
  /** Stomach chamber index when character.stomachCount === 2 (0 = Upper/1st, 1 = Lower/2nd). */
  chamber?: 0 | 1
  name: string
  type: ItemType
  /** Original volume when swallowed (liters, 1 kg ≈ 1 L). */
  initialVolume: number
  /** Remaining solid/un-liquefied volume in liters. */
  volume: number
  /** Indigestible remains (bones/metal) fraction of initialVolume (0..0.3). */
  remainsFraction: number
  /** Breakdown progress 0..100 (solid -> slurry in stomach, absorption in womb, conversion in balls). */
  progress: number
  effect: ConsumableEffect
  /** When true, pauses breakdown and air drain for this item. */
  hold: boolean

  // ── Prey-specific physical & vitality state ──
  willingness: Willingness
  entry: EntryOrientation
  /** Physical posture inside the stomach; determines per-body-part acid heights & SVG silhouette. */
  posture: PreyPosture
  depth: StackDepth
  /** Continuous vertical depth 0..100% (0 = pinned at bottom/fundus, 100 = pressed up at throat/top). */
  depthPct: number
  /** Name of prey stacked directly above this one (if any). */
  pinnedBy?: string
  /** Dynamically computed submersion (0..100%) from liquid pool + depthPct. */
  submersion: number
  headSubmerged: boolean
  lifeState: LifeState
  /** When true, live prey is currently asleep (low O2 use, 0 struggle; pred actions can wake them). */
  sleeping: boolean
  /** Stamina 0..100 (drops with struggle/acid/heat; 0 when dead). */
  stamina: number
  /** Personal breath reserve 0..100 (drops fast when headSubmerged or oxygen=0). */
  breath: number
  /** Prey arousal 0..100% (driven by warmth, rubs, willing disposition, contractions). */
  arousal: number
  /** Total orgasms experienced while inside. */
  orgasmCount: number
  /** Auto-captured final speech before losing consciousness or expiring. */
  lastWords?: string
  /** Formatted HH:MM clock when swallowed / expired. */
  swallowedTime?: string
  expiredTime?: string
  /** Individual clothing/equipment items worn or carried by this prey. */
  gear: GearItem[]
  /** Material & zone when this item itself is a standalone swallowed Object. */
  material?: GearMaterial
  zone?: GearZone
  /** Auto-derived zone integrity 0..100. */
  zones: PreyZones
  /** Current morale label (derived). */
  morale: string
  /** Effective struggle rate shown in UI. */
  struggleRate: number
  /** Story clock (decimal hours) when added. */
  addedAt: number

  // ── Descriptive & live RP fields ──
  heightCm?: number
  breastSize?: number
  bustShape?: BustShape
  hipSize?: number
  skinTone?: SkinTonePreset
  skinCustomHex?: string
  hasPenis?: boolean
  penisLengthCm?: number
  ballsSize?: number
  build?: string
  appearance?: string
  pose?: string
  doing?: string
  speech?: string
  note?: string
}

export type BoneGroupKind = 'skull' | 'ribcage' | 'limbs' | 'remains'

export interface ColonRemains {
  id: string
  name: string
  volume: number
  /** Transit progress 0..100% through the colon (0=cecum, 40=transverse, 75=descending, 100=rectum). */
  transitPct?: number
  boneGroup?: BoneGroupKind
  preyName?: string
}

export interface DigestedPreyEntry {
  id: string
  name: string
  initialVolume: number
  willingness: Willingness
  entry: EntryOrientation
  swallowedTime: string
  expiredTime?: string
  liquefiedTime: string
  orgasmCount: number
  lastWords?: string
  growthKg: number
  fate: 'stomach' | 'intestines' | 'colon' | 'expelled'
}

export type EggShell = 'soft-gel' | 'leathery' | 'hard'
export type MouthViewState = 'closed' | 'parted' | 'tongue-out' | 'wide-open' | 'cum-filled'
export type PussyViewState = 'calm' | 'aroused' | 'soaked' | 'creampied'
export type WombViewState = 'empty' | 'ovulating' | 'entering' | 'flooding' | 'bloated'
export type ShaftViewAngle = 'up' | 'down' | 'side'

export interface EggClutch {
  count: number
  unitVolumeL: number
  shell: EggShell
  incubatingPct: number
}

export interface AnatomyState {
  bustFlush: boolean
  bustMilk: boolean
  assSpread: boolean
  assSlapped: boolean
  assSlick: boolean
  assCream: boolean
  pussyState: PussyViewState
  wombState: WombViewState
  shaftAngle: ShaftViewAngle
  mouthState: MouthViewState
  plugged: boolean
}

export interface BioSettings {
  protocol: ProtocolMode
  digestionEngine: boolean
  struggleEngine: boolean
  nutrientAbsorption: boolean
  unbirthEngine: boolean
  cockVoreEngine: boolean
  arousalEngine: boolean
  pregnancyEngine: boolean
  ovipositionEngine: boolean
  inflationEngine: boolean
  wasteEngine: boolean
  /** Involuntary burping (and farting when wasteEngine is enabled). */
  ventEngine: boolean
  /** When false (default), vent RNG is deterministic per turn/state; when true, swiping re-rolls. */
  ventRerollOnSwipe: boolean
  /** Percentage of absorbed slurry retained as permanent body mass (default 5%). */
  massRetentionPct: number
  /** Percentage of stomach capacity drained into small intestine per hour (default 15%). */
  emptyingRatePct: number
  /** Global digestion speed multiplier (0.5..4, default 1.0). */
  digestionSpeed: number
  /** Whether to include static prey appearance text in prompt snapshot. */
  includePreyAppearance: boolean
  /** Whether to include character appearance traits (hair, eyes, build, features, skin) in prompt. */
  includeCharacterAppearance: boolean
  /** Whether to show the temporary GFX Preview Sandbox card on the Belly tab. */
  showGfxSandbox: boolean
  /** When true, uses the classic 3-box Lower GI flow diagram instead of the organic intestines SVG. */
  simpleGiDiagram: boolean
  /** When true, uses the classic 2D SVG belly instead of the interactive WebGL 3D belly. */
  classicBellySvg: boolean
  /** Optional fallback minutes to auto-advance per turn when the LLM omits time/advanceMinutes (0 = off). */
  autoAdvanceMinutes: number
  toasts: {
    digestion: boolean
    struggle: boolean
    absorption: boolean
    organs: boolean
    errors: boolean
  }
  ui: {
    btnOpacity: number
    panelWidth: number
  }
}

export interface BioState {
  version: 2
  /** Story clock formatted as HH:MM (e.g. "14:30"). */
  time: string
  turn: number
  character: CharacterStats
  activity: ActivityLevel

  // ── Stomach (Stage 1: Liquefaction) ──
  /** Stomach capacity multiplier applied to weightKg (default 1.2). */
  capacityRatio: number
  /** Current stomach acid level (0..100). */
  acid: number
  /** Current stomach acid potency multiplier (0.3..2.0). */
  acidPotency: number
  /** Secondary stomach chamber acid (0..100, used when stomachCount === 2). */
  acid2: number
  /** Internal stomach temperature in °C (baseline 37.0°C; heat slows prey stamina recovery). */
  tempC: number
  /** Liquefied slurry still occupying stomach space (liters). */
  slurryL: number
  /** Liquefied slurry in the 2nd stomach chamber (liters, used when stomachCount === 2). */
  slurry2L: number
  /** Trapped fermentation gas occupying stomach space (liters). */
  gasL: number
  /** Shared trapped air pocket occupying stomach space (liters). */
  airL: number
  /** Oxygen quality of the shared air pocket (0..100%). */
  oxygenPct: number
  /** Active alcohol boost remaining (0..100). */
  alcoholBoost: number
  /** Active indigestion level (0..100). */
  indigestion: number
  /** Whether pred is actively suppressing struggling prey. */
  suppressing: boolean
  /** Whether pred is currently asleep (prey actions / high indigestion can wake them). */
  sleeping: boolean

  // ── Small Intestine (Stage 2: Drain & Absorption) ──
  smallIntestineL: number
  smallIntestineGear: TransitingGear[]

  // ── Colon / Large Intestine (Stage 3: Holding) ──
  colonWasteL: number
  colonGasL: number
  colonRemains: ColonRemains[]
  colonGear: GearItem[]
  colonClenching: boolean
  holdStrain: number
  wasteConsistency: WasteConsistency
  upperSlipRisk: number
  lowerSlipRisk: number
  upperTell?: string
  lowerTell?: string
  lastVentSummary?: string

  // ── Optional Extra Organs & NSFW Modules ──
  wombCapacity: number
  ballsCapacity: number
  ballsFluidL: number

  // Arousal & Edging
  arousal: number
  sensitivity: number
  edgeLock: boolean
  climaxCount: number

  // Pregnancy
  pregnant: boolean
  pregCount: number
  pregProgress: number
  pregFluidL: number

  // Oviposition
  eggs: EggClutch | null

  // Inflation
  inflateGasL: number
  inflateLiquidL: number
  inflatePressure: number

  // Live Anatomy Viewer states
  anatomy: AnatomyState

  /** Cumulative absorbed volume in liters. */
  totalDigestedVol: number
  digestedLog: DigestedPreyEntry[]
  items: OrganItem[]
  nextItemId: number
  /** Active character ID in `actors` (default 'player'). */
  activeActorId: string
  /** Multi-character roster (Player + any NPCs). Top-level fields mirror the active actor. */
  actors: ActorSlot[]
  /** Actions queued by the user in UI to be narrated & executed on next Generate. */
  pendingActions: QueuedAction[]
  /** Short log of recent engine events (capped). */
  recentEvents: string[]
}

export interface BellyTelemetry {
  capacityL: number
  solidL: number
  slurryL: number
  gasL: number
  airL: number
  totalBellyL: number
  fillPct: number
  slurryRatio: number
  mobilityPct: number
  mobilityLabel: string
  sizeLabel: string
  shape: string
  feel: string
  loudnessPct: number
  loudnessLabel: string
  tempC: number
  tempLabel: string
  etaEmptyHours: number | null
}

export interface ColonTelemetry {
  capacityL: number
  wasteL: number
  remainsL: number
  gearL: number
  totalL: number
  fillPct: number
  urgencyLabel: string
  consistency: WasteConsistency
  consistencyLabel: string
  clenching: boolean
  plugged: boolean
}

export interface PatchGearInput {
  name: string
  material?: GearMaterial
  zone?: GearZone
  integrity?: number
  volume?: number
}

export interface PatchAddItem {
  organ: Organ
  chamber?: 0 | 1
  name: string
  type?: ItemType
  volume?: number
  weightKg?: number
  effect?: ConsumableEffect
  willingness?: Willingness
  entry?: EntryOrientation
  posture?: PreyPosture
  depth?: StackDepth
  stamina?: number
  material?: GearMaterial
  zone?: GearZone
  gear?: PatchGearInput[]
  remainsFraction?: number
  hold?: boolean
  heightCm?: number
  breastSize?: number
  bustShape?: BustShape
  hipSize?: number
  skinTone?: SkinTonePreset
  hasPenis?: boolean
  penisLengthCm?: number
  ballsSize?: number
  build?: string
  appearance?: string
  pose?: string
  doing?: string
  speech?: string
  note?: string
}

export interface PatchUpdateItem {
  id: string
  organ?: Organ
  chamber?: 0 | 1
  name?: string
  type?: ItemType
  volume?: number
  progress?: number
  effect?: ConsumableEffect
  willingness?: Willingness
  entry?: EntryOrientation
  posture?: PreyPosture
  depth?: StackDepth
  stamina?: number
  addGear?: PatchGearInput[]
  removeGear?: string[]
  hold?: boolean
  sleeping?: boolean
  arousal?: number
  heightCm?: number
  breastSize?: number
  bustShape?: BustShape
  hipSize?: number
  skinTone?: SkinTonePreset
  hasPenis?: boolean
  penisLengthCm?: number
  ballsSize?: number
  build?: string
  appearance?: string
  pose?: string
  doing?: string
  speech?: string
  note?: string
}

export interface PatchAction {
  kind: PredActionKind | PreyActionKind
  targetId?: string
  volume?: number
  /** Internal: target actorId stamped by applyPatch so batched actors[] actions run on the right character. */
  actorId?: string
}

export interface PatchBodyInput {
  arousal?: number
  edgeLock?: boolean
  pregnant?: boolean
  pregCount?: number
  pregProgress?: number
  inflateGasL?: number
  inflateLiquidL?: number
  eggs?: Partial<EggClutch> | null
  anatomy?: Partial<AnatomyState>
}

/**
 * Shared delta contract used by BOTH the `bio_patch` LLM tool and the
 * `<bio_patch>{...}</bio_patch>` inline JSON fallback.
 */
export interface BioPatch {
  /** Optional target character id or name (defaults to active character; auto-creates NPC if new). */
  actor?: string
  /** Batch multiple per-character patches inside a SINGLE bio_patch call (great for multi-pred / 3rd-person scenes!). */
  actors?: BioPatch[]
  /** Optional: mark targeted character as in-scene or off-screen. */
  inScene?: boolean
  time?: string
  /** Relative time advance in minutes (alternative to exact HH:MM clock). */
  advanceMinutes?: number
  activity?: ActivityLevel
  character?: Partial<Omit<CharacterStats, 'wornGear'>> & {
    wornGear?: PatchGearInput[]
    addGear?: PatchGearInput[]
    removeGear?: string[]
  }
  body?: PatchBodyInput
  suppressing?: boolean
  sleeping?: boolean
  colonClenching?: boolean
  actions?: PatchAction[]
  add?: PatchAddItem[]
  update?: PatchUpdateItem[]
  remove?: string[]
  note?: string
}

export interface TickEvent {
  category: 'digestion' | 'struggle' | 'absorption' | 'organs'
  message: string
}

export interface TickResult {
  state: BioState
  elapsedHours: number
  events: TickEvent[]
}

export interface StateSnapshot {
  messageId: string
  swipeIndex: number
  /** Exact state immediately BEFORE this message turn ran (used for regenerate/delete rollback). */
  beforeState: BioState
  /** Committed state AFTER this message/swipe turn ran. */
  state: BioState
}

/** Frontend ↔ Backend RPC messages. */
export type FrontendToBackendMessage =
  | { type: 'GET_STATE' }
  | { type: 'UPDATE_STATE'; state: BioState }
  | { type: 'UPDATE_SETTINGS'; settings: BioSettings }
  | { type: 'RESET_STATE' }
  | { type: 'GET_THEME' }

export type BackendToFrontendMessage =
  | { type: 'STATE_UPDATED'; state: BioState; events?: TickEvent[] }
  | { type: 'SETTINGS_UPDATED'; settings: BioSettings }
  | {
      type: 'THEME_INFO'
      mode: 'light' | 'dark'
      accent: { h: number; s: number; l: number }
      fontScale: number
      radiusScale: number
    }
