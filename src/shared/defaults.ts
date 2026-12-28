import type { BioSettings, BioState, GearItem, OrganItem } from './schema'

export function createDefaultSettings(): BioSettings {
  return {
    protocol: 'auto',
    digestionEngine: true,
    struggleEngine: true,
    nutrientAbsorption: true,
    unbirthEngine: false,
    cockVoreEngine: false,
    massRetentionPct: 5,
    emptyingRatePct: 15,
    digestionSpeed: 1.0,
    includePreyAppearance: false,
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
  return {
    version: 2,
    time: '12:00',
    turn: 0,
    character: {
      name: '',
      heightCm: 165,
      weightKg: 60,
      breastSize: 2,
      hipSize: 90,
    },
    activity: 'normal',
    capacityRatio: 1.2,
    acid: 25,
    acidPotency: 1.0,
    slurryL: 0,
    gasL: 0,
    airL: 2.0,
    oxygenPct: 100,
    alcoholBoost: 0,
    indigestion: 0,
    suppressing: false,
    smallIntestineL: 0,
    smallIntestineGear: [],
    colonWasteL: 0,
    colonRemains: [],
    colonGear: [],
    wombCapacity: 40.0,
    ballsCapacity: 30.0,
    ballsFluidL: 0,
    totalDigestedVol: 0,
    items: [],
    nextItemId: 1,
    pendingActions: [],
    recentEvents: [],
  }
}

/** Stomach capacity derived directly from body weight (1 kg ≈ 1 L × capacityRatio). */
export function getStomachCapacity(state: BioState): number {
  const wt = Math.max(1, state.character.weightKg || 60)
  const ratio = Math.max(0.1, state.capacityRatio || 1.2)
  return Number((wt * ratio).toFixed(2))
}

export function hydrateState(raw: Partial<BioState> | undefined): BioState {
  const base = createDefaultState()
  if (!raw || raw.version !== 2) return base
  const items: OrganItem[] = Array.isArray(raw.items)
    ? raw.items.map((i) => ({
        ...i,
        initialVolume: typeof i.initialVolume === 'number' ? i.initialVolume : i.volume,
        remainsFraction:
          typeof i.remainsFraction === 'number'
            ? i.remainsFraction
            : i.type === 'Prey'
              ? 0.08
              : 0,
        effect: i.effect ?? 'none',
        hold: Boolean(i.hold),
        entry: i.entry ?? 'head-first',
        depth: i.depth ?? 'middle',
        submersion: typeof i.submersion === 'number' ? i.submersion : 0,
        headSubmerged: Boolean(i.headSubmerged),
        lifeState: i.lifeState ?? (i.type === 'Prey' ? 'alert' : 'dead'),
        breath: typeof i.breath === 'number' ? i.breath : 100,
        gear: Array.isArray(i.gear) ? i.gear.map((g) => ({ ...g })) : [],
        zones: i.zones ? { ...i.zones } : { head: 100, torso: 100, legs: 100 },
        morale: i.morale ?? (i.willingness === 'willing' || i.willingness === 'eager' ? 'Calm' : 'Defiant'),
      }))
    : []

  return {
    ...base,
    ...raw,
    character: { ...base.character, ...(raw.character ?? {}) },
    items,
    smallIntestineGear: Array.isArray(raw.smallIntestineGear)
      ? raw.smallIntestineGear.map((t) => ({ transitPct: t.transitPct ?? 0, item: { ...t.item } }))
      : [],
    colonRemains: Array.isArray(raw.colonRemains) ? raw.colonRemains.map((r) => ({ ...r })) : [],
    colonGear: Array.isArray(raw.colonGear) ? raw.colonGear.map((g) => ({ ...g })) : [],
    pendingActions: Array.isArray(raw.pendingActions) ? raw.pendingActions.map((a) => ({ ...a })) : [],
    recentEvents: Array.isArray(raw.recentEvents) ? [...raw.recentEvents] : [],
  }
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
    character: { ...state.character },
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
    pendingActions: state.pendingActions.map((a) => ({ ...a })),
    recentEvents: [...state.recentEvents],
  }
}

/** Parse "HH:MM" into decimal hours; returns null on invalid format. */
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

/** Elapsed hours between two HH:MM clocks, wrapping across midnight (capped at 24h). */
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
