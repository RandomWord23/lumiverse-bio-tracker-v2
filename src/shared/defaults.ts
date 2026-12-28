import type { BioSettings, BioState } from './schema'

export function createDefaultSettings(): BioSettings {
  return {
    protocol: 'auto',
    digestionEngine: true,
    struggleEngine: true,
    nutrientAbsorption: true,
    unbirthEngine: false,
    cockVoreEngine: false,
    toasts: {
      digestion: true,
      struggle: true,
      absorption: false,
      organs: true,
      errors: true,
    },
    ui: {
      btnOpacity: 0.55,
      panelWidth: 360,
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
    stomachCapacity: 5.0,
    acid: 25,
    indigestion: 0,
    suppressing: false,
    wombCapacity: 3.0,
    ballsCapacity: 2.0,
    totalDigestedVol: 0,
    items: [],
    nextItemId: 1,
    recentEvents: [],
  }
}

export function cloneState(state: BioState): BioState {
  return {
    ...state,
    character: { ...state.character },
    items: state.items.map((item) => ({ ...item })),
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
  if (diff < -12) diff += 24 // crossed midnight forward
  if (diff < 0) return 0     // ignore small backwards drift
  return Math.min(diff, 24)
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}
