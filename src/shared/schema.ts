export type Organ = 'stomach' | 'bowels' | 'womb' | 'balls'
export type ItemType = 'Food' | 'Drink' | 'Prey' | 'Waste' | 'Fluid'
export type Willingness = 'willing' | 'reluctant' | 'fighting'
export type ProtocolMode = 'auto' | 'tools' | 'json'

export interface CharacterStats {
  name: string
  heightCm: number
  weightKg: number
  breastSize: number
  hipSize: number
}

export interface OrganItem {
  id: string
  organ: Organ
  name: string
  type: ItemType
  volume: number
  /** Progress 0..100 (digestion in stomach, transit in bowels, absorption in womb, conversion in balls). */
  progress: number
  willingness: Willingness
  /** Prey stamina 0..100 (only meaningful for live Prey). */
  stamina: number
  /** Effective struggle rate shown in UI. */
  struggleRate: number
  /** Story clock (decimal hours) when the item entered this organ. */
  addedAt: number
  note?: string
}

export interface BioSettings {
  protocol: ProtocolMode
  digestionEngine: boolean
  struggleEngine: boolean
  nutrientAbsorption: boolean
  unbirthEngine: boolean
  cockVoreEngine: boolean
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
  /** Monotonic counter incremented every processed turn. */
  turn: number
  character: CharacterStats
  /** Stomach base capacity in liters. */
  stomachCapacity: number
  /** Current stomach acid level (0..100). */
  acid: number
  /** Current indigestion level (0..100). */
  indigestion: number
  /** Whether the character is actively suppressing struggling prey. */
  suppressing: boolean
  /** Womb capacity in liters (used when unbirthEngine is on). */
  wombCapacity: number
  /** Balls capacity in liters (used when cockVoreEngine is on). */
  ballsCapacity: number
  /** Cumulative absorbed volume in liters. */
  totalDigestedVol: number
  items: OrganItem[]
  nextItemId: number
  /** Short log of recent engine events (capped). */
  recentEvents: string[]
}

export interface PatchAddItem {
  organ: Organ
  name: string
  type?: ItemType
  volume: number
  willingness?: Willingness
  stamina?: number
  note?: string
}

export interface PatchUpdateItem {
  id: string
  organ?: Organ
  name?: string
  type?: ItemType
  volume?: number
  progress?: number
  willingness?: Willingness
  stamina?: number
  note?: string
}

/**
 * Shared delta contract used by BOTH the `bio_patch` LLM tool and the
 * `<bio_patch>{...}</bio_patch>` inline JSON fallback.
 */
export interface BioPatch {
  /** New in-story clock (HH:MM). If omitted, no elapsed-time tick runs. */
  time?: string
  /** Optional body/character updates. */
  character?: Partial<CharacterStats>
  suppressing?: boolean
  add?: PatchAddItem[]
  update?: PatchUpdateItem[]
  /** Item IDs to remove (e.g. released, regurgitated, expelled). */
  remove?: string[]
  /** Short narrative note from the model (not parsed as state). */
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
