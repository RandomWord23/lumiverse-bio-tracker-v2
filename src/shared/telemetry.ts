import { clamp, getChamberCapacity, getStomachCapacity } from './defaults.ts'
import type {
  BellyTelemetry,
  BioSettings,
  BioState,
  ColonTelemetry,
  OrganItem,
  PreyPosture,
  PreyZones,
  WasteConsistency,
} from './schema'

export const POSTURE_LABEL: Record<PreyPosture, string> = {
  curled: 'Curled / Fetal',
  inverted: 'Inverted / Head-Down',
  folded: 'Folded / Jackknifed',
  crouched: 'Crouched / Kneeling',
  sprawled: 'Sprawled / Horizontal',
  upright: 'Upright / Stretched',
}

/** Per-body-part relative vertical height inside the stomach (0 = lowest in acid, 1 = highest near air). */
export const POSTURE_HEIGHTS: Record<PreyPosture, PreyZones> = {
  curled: { head: 0.62, torso: 0.48, arms: 0.56, pelvis: 0.25, legs: 0.28, feet: 0.18 },
  inverted: { head: 0.1, torso: 0.46, arms: 0.2, pelvis: 0.64, legs: 0.82, feet: 0.94 },
  folded: { head: 0.72, torso: 0.42, arms: 0.58, pelvis: 0.12, legs: 0.52, feet: 0.78 },
  crouched: { head: 0.84, torso: 0.6, arms: 0.66, pelvis: 0.4, legs: 0.24, feet: 0.12 },
  sprawled: { head: 0.46, torso: 0.42, arms: 0.44, pelvis: 0.42, legs: 0.44, feet: 0.46 },
  upright: { head: 0.92, torso: 0.68, arms: 0.64, pelvis: 0.48, legs: 0.28, feet: 0.1 },
}

export function getSubmergedParts(item: Pick<OrganItem, 'posture' | 'submersion'>): (keyof PreyZones)[] {
  const heights = POSTURE_HEIGHTS[item.posture ?? 'curled'] ?? POSTURE_HEIGHTS.curled
  const subFrac = clamp((item.submersion ?? 0) / 100, 0, 1)
  const parts: (keyof PreyZones)[] = ['head', 'torso', 'arms', 'pelvis', 'legs', 'feet']
  return parts.filter((k) => subFrac >= heights[k] + 0.05)
}

const ACTIVITY_SLOSH: Record<BioState['activity'], number> = {
  resting: 0.65,
  normal: 1.0,
  active: 1.35,
  strenuous: 1.75,
}

/**
 * Pure derived telemetry for the stomach: capacity, fill %, mobility penalty
 * (strictly above 100%), dynamic belly shape, feel, and loudness.
 * Shared by both backend prompt-builder and frontend UI.
 */
export function computeBellyTelemetry(state: BioState, chamber?: 0 | 1): BellyTelemetry {
  const isDual = (state.character.stomachCount ?? 1) === 2
  const capacityL = isDual && chamber !== undefined ? getChamberCapacity(state, chamber) : getStomachCapacity(state)
  const solidL = state.items
    .filter((i) => i.organ === 'stomach' && (!isDual || chamber === undefined || (i.chamber ?? 0) === chamber))
    .reduce((acc, i) => acc + i.volume, 0)
  const slurryL =
    !isDual
      ? Math.max(0, state.slurryL)
      : chamber === 0
        ? Math.max(0, state.slurryL)
        : chamber === 1
          ? Math.max(0, state.slurry2L ?? 0)
          : Math.max(0, state.slurryL) + Math.max(0, state.slurry2L ?? 0)
  const gasL = chamber === 1 ? 0 : Math.max(0, state.gasL)
  const airL = chamber === 1 ? 0 : Math.max(0, state.airL)

  const totalBellyL = Number((solidL + slurryL + gasL + airL).toFixed(2))
  const fillPct = capacityL > 0 ? (totalBellyL / capacityL) * 100 : 0

  const contentsL = solidL + slurryL
  const slurryRatio = contentsL > 0.01 ? slurryL / contentsL : 0
  const gasRatio = totalBellyL > 0.01 ? (gasL + airL) / totalBellyL : 0

  // Mobility penalty strictly above 100% capacity
  let mobilityPct = 100
  let mobilityLabel = 'Normal'
  if (fillPct > 100) {
    const over = fillPct - 100
    mobilityPct = Math.round(clamp(100 - over * 1.8, 0, 100))
    if (over < 20) mobilityLabel = 'Heavy / Sluggish'
    else if (over < 40) mobilityLabel = 'Strained / Waddling'
    else mobilityLabel = 'Immobile / Critical'
  }

  // Visual 10-step belly size ladder
  let sizeLabel = 'Flat'
  if (fillPct >= 135) sizeLabel = 'Colossal / Bursting'
  else if (fillPct >= 110) sizeLabel = 'Overstuffed / Overhanging'
  else if (fillPct >= 92) sizeLabel = 'Human-Sized'
  else if (fillPct >= 75) sizeLabel = 'Triplets'
  else if (fillPct >= 58) sizeLabel = 'Twins'
  else if (fillPct >= 38) sizeLabel = 'Full Term'
  else if (fillPct >= 22) sizeLabel = 'Mid-Pregnancy'
  else if (fillPct >= 12) sizeLabel = 'Bloated'
  else if (fillPct >= 5) sizeLabel = 'Slightly Bloated'

  // Dynamic shape
  let shape = 'Flat'
  if (fillPct < 10) {
    shape = 'Flat'
  } else if (fillPct < 25) {
    shape = 'Slight curve'
  } else if (gasRatio > 0.25 && fillPct >= 40) {
    shape = 'Puffed & drum-tight'
  } else if (slurryRatio < 0.35) {
    shape = 'Lumpy, shifting contours'
  } else if (slurryRatio < 0.7) {
    shape = 'Heavy, rounded with soft bumps'
  } else {
    shape = 'Smooth, full round dome'
  }

  // Dynamic feel / firmness
  let feel = 'Soft & relaxed'
  if (fillPct < 15) {
    feel = 'Soft & relaxed'
  } else if (fillPct > 105 || gasRatio > 0.28) {
    feel = 'Taut, stretched tight & warm'
  } else if (slurryRatio < 0.35) {
    feel = 'Dense & firm, distinct shapes'
  } else if (slurryRatio < 0.7) {
    feel = 'Squishy outer layer, heavy core'
  } else {
    feel = 'Very soft, squishy & sloshing'
  }

  // Loudness (0..100%)
  const activeChurn = contentsL > 0.05 ? (state.acid / 100) * state.acidPotency * 45 : 0
  const sloshNoise = slurryRatio * Math.min(1, fillPct / 80) * 28 * (ACTIVITY_SLOSH[state.activity] ?? 1)
  const gasNoise = Math.min(25, gasL * 5)
  const struggleNoise = state.items
    .filter((i) => i.organ === 'stomach' && i.type === 'Prey' && i.lifeState !== 'dead')
    .reduce((acc, i) => acc + i.struggleRate * 0.8, 0)

  const loudnessPct = Math.round(clamp(activeChurn + sloshNoise + gasNoise + struggleNoise, 0, 100))
  let loudnessLabel = 'Silent'
  if (loudnessPct >= 80) loudnessLabel = 'Thunderous rumbles'
  else if (loudnessPct >= 60) loudnessLabel = 'Loud sloshing & churning'
  else if (loudnessPct >= 35) loudnessLabel = 'Soft steady churning'
  else if (loudnessPct >= 15) loudnessLabel = 'Faint gurgles'

  const tempC = Number((typeof state.tempC === 'number' ? state.tempC : 37.0).toFixed(1))
  let tempLabel = 'Normal'
  if (tempC >= 40.0) tempLabel = 'Sweltering'
  else if (tempC >= 38.8) tempLabel = 'Hot'
  else if (tempC >= 37.8) tempLabel = 'Warm'
  else if (tempC < 36.2) tempLabel = 'Cool'

  // Rough ETA until stomach empties (solid breakdown + slurry drain)
  let etaEmptyHours: number | null = null
  if (contentsL > 0.1) {
    const activeItems = state.items.filter((i) => i.organ === 'stomach' && !i.hold)
    const maxItemRem = activeItems.reduce((mx, i) => Math.max(mx, 100 - i.progress), 0)
    const liqHours = maxItemRem > 0 ? maxItemRem / Math.max(8, 14 * (0.5 + state.acid / 100) * state.acidPotency) : 0
    const drainHours = slurryL > 0.1 ? Math.log(Math.max(1.2, slurryL / 0.25)) / 0.18 : 0
    etaEmptyHours = Number(Math.max(0.2, liqHours + drainHours * 0.6).toFixed(1))
  }

  return {
    capacityL,
    solidL: Number(solidL.toFixed(2)),
    slurryL: Number(slurryL.toFixed(2)),
    gasL: Number(gasL.toFixed(2)),
    airL: Number(airL.toFixed(2)),
    totalBellyL,
    fillPct: Number(fillPct.toFixed(1)),
    slurryRatio: Number(slurryRatio.toFixed(2)),
    mobilityPct,
    mobilityLabel,
    sizeLabel,
    shape,
    feel,
    loudnessPct,
    loudnessLabel,
    tempC,
    tempLabel,
    etaEmptyHours,
  }
}

/** Dynamic acoustic audibility of a prey's voice from inside the stomach. */
export function computeMuffleLabel(state: BioState, item: OrganItem): string {
  if (item.lifeState === 'dead') return 'Silent (still)'
  if (item.lifeState === 'unconscious') return 'Silent (unconscious)'
  if (item.headSubmerged) return 'Silent (head submerged)'
  const t = computeBellyTelemetry(state)
  const depthFactor = (100 - (item.depthPct ?? 50)) / 100
  const muffleScore = t.fillPct * 0.35 + item.submersion * 0.4 + t.loudnessPct * 0.35 + depthFactor * 25
  if (muffleScore >= 105) return 'Drowned out by churning'
  if (muffleScore >= 75) return 'Heavy bassy murmurs'
  if (muffleScore >= 45) return 'Muffled through belly wall'
  return 'Clear muffled voice'
}

/** Estimated hours remaining until a stomach item finishes liquefying. */
export function computeItemEtaHours(state: BioState, item: OrganItem, settings: BioSettings): number | null {
  if (item.hold || item.progress >= 100) return null
  const rem = 100 - item.progress
  const alcMult = 1 + (state.alcoholBoost / 100) * 0.35
  const acidMult = (0.5 + state.acid / 100) * state.acidPotency * alcMult
  const subMult = 0.25 + (item.submersion / 100) * 1.0
  const typeMult = item.type === 'Prey' ? 0.78 : 1.0
  const speed = clamp((settings.digestionSpeed || 1) * (state.character.metabolismMult || 1), 0.25, 6)
  const ratePerHr = Math.max(2, 16 * acidMult * subMult * typeMult * speed)
  return Number((rem / ratePerHr).toFixed(1))
}

const CONSISTENCY_LABEL: Record<WasteConsistency, string> = {
  firm: 'Firm / Heavy',
  normal: 'Normal',
  soft: 'Soft',
  churning: 'Soft & Churning',
}

/** Pure derived telemetry for the colon / lower GI waste engine. */
export function computeColonTelemetry(state: BioState): ColonTelemetry {
  const capacityL = Math.max(2, Number((state.character.weightKg * 0.12).toFixed(1)))
  const wasteL = Math.max(0, Number(state.colonWasteL.toFixed(2)))
  const remainsL = Number(state.colonRemains.reduce((acc, r) => acc + r.volume, 0).toFixed(2))
  const gearL = Number(state.colonGear.reduce((acc, g) => acc + g.volume, 0).toFixed(2))
  const totalL = Number((wasteL + remainsL + gearL).toFixed(2))
  const fillPct = capacityL > 0 ? Number(((totalL / capacityL) * 100).toFixed(1)) : 0

  let urgencyLabel = 'Empty'
  if (totalL >= 0.05) {
    if (fillPct >= 100) urgencyLabel = 'Desperate / Overfull'
    else if (fillPct >= 75) urgencyLabel = 'Cramping & Urgent'
    else if (fillPct >= 40) urgencyLabel = 'Heavy'
    else urgencyLabel = 'Settled'
  }

  const consistency: WasteConsistency = state.wasteConsistency ?? 'normal'
  return {
    capacityL,
    wasteL,
    remainsL,
    gearL,
    totalL,
    fillPct,
    urgencyLabel,
    consistency,
    consistencyLabel: CONSISTENCY_LABEL[consistency] ?? 'Normal',
    clenching: Boolean(state.colonClenching),
    plugged: Boolean(state.anatomy?.plugged),
  }
}
