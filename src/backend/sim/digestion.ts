import { clamp, getStomachCapacity, normalizeGearZone, pctToDepth, usesDirectAbsorption } from '../../shared/defaults.ts'
import { POSTURE_HEIGHTS } from '../../shared/telemetry.ts'
import type {
  BioSettings,
  BioState,
  GearItem,
  GearMaterial,
  GearZone,
  OrganItem,
  PreyZones,
  TickEvent,
} from '../../shared/schema'

const MATERIAL_ACID_RATE: Record<GearMaterial, number> = {
  cloth: 1.25,
  leather: 0.65,
  magic: 0.1,
  plastic: 0.02,
  metal: 0.01,
  silicone: 0,
}

function zoneExposureMult(zone: GearZone, item: OrganItem): number {
  const z = normalizeGearZone(zone)
  if (z === 'internal') {
    // Shielded inside prey until torso breaks down past 40%
    return item.zones.torso > 40 ? 0 : 1.0
  }
  const heights = POSTURE_HEIGHTS[item.posture ?? 'curled'] ?? POSTURE_HEIGHTS.curled
  let partH = heights.torso
  let layerMult = 1.0
  if (z === 'head' || z === 'neck') {
    partH = heights.head
  } else if (z === 'outerwear' || z === 'back') {
    partH = heights.torso
    layerMult = 1.15
  } else if (z === 'top') {
    partH = heights.torso
  } else if (z === 'underwear_top') {
    partH = heights.torso
    layerMult = 0.82
  } else if (z === 'hands') {
    partH = heights.arms
  } else if (z === 'bottoms') {
    partH = (heights.pelvis + heights.legs) * 0.5
  } else if (z === 'underwear_bottom') {
    partH = heights.pelvis
    layerMult = 0.82
  } else if (z === 'socks') {
    partH = heights.feet
    layerMult = 0.88
  } else if (z === 'shoes') {
    partH = heights.feet
    layerMult = 1.15
  }
  // Lower body parts (closer to bottom acid pool) wear faster than higher parts
  const heightMult = clamp(1.35 - partH * 0.65, 0.72, 1.38)
  return Number((heightMult * layerMult).toFixed(2))
}

const BASE_BREAKDOWN_PER_HOUR = 16 // %/hr baseline solid -> slurry
const WILL_SPEED: Record<string, number> = {
  eager: 1.35,
  willing: 1.2,
  reluctant: 1.0,
  fighting: 0.78,
}
const ACTIVITY_DIGEST_MULT: Record<BioState['activity'], number> = {
  resting: 1.25,
  normal: 1.0,
  active: 0.85,
  strenuous: 0.65,
}
const DEPTH_HEIGHT: Record<OrganItem['depth'], number> = {
  bottom: 0.1,
  middle: 0.45,
  top: 0.75,
}

/** Auto-derive 6-part body integrity from overall progress, posture heights, and submersion. */
export function computePreyZones(item: OrganItem): PreyZones {
  const p = item.progress
  if (p <= 0.1) return { head: 100, torso: 100, arms: 100, pelvis: 100, legs: 100, feet: 100 }
  const heights = POSTURE_HEIGHTS[item.posture ?? 'curled'] ?? POSTURE_HEIGHTS.curled
  // Lower parts (height near 0) take noticeably faster acid wear than higher parts (height near 1)
  const maxSwing = (18 + (item.submersion / 100) * 16) * Math.min(1, p / 25)
  const calc = (h: number) => Math.round(clamp(100 - (p + (0.5 - h) * maxSwing), 0, 100))
  return {
    head: calc(heights.head),
    torso: calc(heights.torso),
    arms: calc(heights.arms),
    pelvis: calc(heights.pelvis),
    legs: calc(heights.legs),
    feet: calc(heights.feet),
  }
}

/**
 * Recompute continuous depth stacking (pinnedBy), dynamic submersion (0..100%),
 * and headSubmerged for every stomach item from the liquid pool height and depthPct.
 */
export function updateSubmersion(state: BioState): void {
  const cap = getStomachCapacity(state)
  const slurryFill = cap > 0 ? clamp(state.slurryL / cap, 0, 1.2) : 0
  // Liquid height in 0..1 space: acid forms the base pool, slurry raises it further
  const fluidHeight = clamp((state.acid / 100) * 0.45 + slurryFill * 0.75, 0.05, 1.15)

  // Multi-prey vertical stacking: higher-depth prey physically pin lower-depth prey!
  const stomachPrey = state.items
    .filter((i) => i.organ === 'stomach' && i.type === 'Prey')
    .sort((a, b) => (a.depthPct ?? 50) - (b.depthPct ?? 50))
  for (let idx = 0; idx < stomachPrey.length; idx++) {
    const cur = stomachPrey[idx]
    const above = stomachPrey[idx + 1]
    if (above) {
      cur.pinnedBy = above.name
    } else {
      cur.pinnedBy = undefined
    }
  }

  for (const item of state.items) {
    if (item.organ !== 'stomach') continue
    const dp = typeof item.depthPct === 'number' ? clamp(item.depthPct, 0, 100) : DEPTH_HEIGHT[item.depth] * 100
    item.depthPct = Math.round(dp)
    item.depth = pctToDepth(item.depthPct)
    const normHeight = item.depthPct / 100 // 0 = bottom, 1 = top
    const pinBonus = item.pinnedBy ? 12 : 0
    const sub = clamp(((fluidHeight - normHeight * 0.72) / 0.65) * 100 + pinBonus, 10, 100)
    item.submersion = Math.round(sub)
    const headHeight = (POSTURE_HEIGHTS[item.posture ?? 'curled'] ?? POSTURE_HEIGHTS.curled).head
    item.headSubmerged = item.submersion / 100 >= headHeight + 0.05
  }
}

/**
 * Stage 1 (Stomach liquefaction → slurry + gas + remains)
 * + Stage 2 (Gastric emptying at emptyingRatePct%/hr into Small Intestine,
 *            then tick-by-tick absorption at massRetentionPct% + waste to Colon).
 */
export function runGiPipeline(
  state: BioState,
  settings: BioSettings,
  elapsedHours: number,
): TickEvent[] {
  const events: TickEvent[] = []
  const cap = getStomachCapacity(state)
  const isDual = (state.character.stomachCount ?? 1) === 2
  const directAbsorb = usesDirectAbsorption(state)
  const isPlant = state.character.bodyType === 'plant'
  const actMult = ACTIVITY_DIGEST_MULT[state.activity] ?? 1.0
  const metaMult = clamp(state.character.metabolismMult || 1.0, 0.25, 4.0)
  const speedMult = clamp((settings.digestionSpeed || 1.0) * metaMult, 0.25, 6.0)

  // ── 1. Consumable effects & acid chemistry ──
  const stomachItems = state.items.filter((i) => i.organ === 'stomach')
  let hasAlcohol = false
  let hasSpicy = false
  let hasSoothing = false
  let hasFatty = false
  let hasWater = false
  for (const item of stomachItems) {
    if (item.effect === 'alcohol') hasAlcohol = true
    if (item.effect === 'spicy') hasSpicy = true
    if (item.effect === 'soothing') hasSoothing = true
    if (item.effect === 'fatty') hasFatty = true
    if (item.effect === 'water') hasWater = true
  }

  if (hasAlcohol) {
    state.alcoholBoost = clamp(state.alcoholBoost + 25 * elapsedHours, 0, 100)
  } else {
    state.alcoholBoost = clamp(state.alcoholBoost - 15 * elapsedHours, 0, 100)
  }

  const solidVol = stomachItems.reduce((acc, i) => acc + i.volume, 0)
  const fillRatio = cap > 0 ? (solidVol + state.slurryL) / cap : 0

  // Acid level rises with fullness/alcohol/spicy; settles toward 25% when empty
  if (stomachItems.length > 0 || state.slurryL > 0.2) {
    const boost = (hasAlcohol ? 6 : 0) + (hasSpicy ? 8 : 0)
    state.acid = clamp(state.acid + (8 + fillRatio * 14 + boost) * elapsedHours, 15, 100)
  } else {
    state.acid = clamp(state.acid - 10 * elapsedHours, 20, 100)
  }
  if (isDual) {
    const hasCh2 = stomachItems.some((i) => (i.chamber ?? 0) === 1) || (state.slurry2L ?? 0) > 0.2
    state.acid2 = hasCh2
      ? clamp((state.acid2 ?? 35) + 16 * elapsedHours, 25, 100)
      : clamp((state.acid2 ?? 35) - 10 * elapsedHours, 30, 100)
  }

  // Acid potency: water/soothing dilute briefly; glands rebuild toward 1.0..1.4
  let targetPotency = 1.0 + (state.alcoholBoost / 100) * 0.35 + (hasSpicy ? 0.15 : 0)
  if (hasWater) targetPotency -= 0.25
  if (hasSoothing) targetPotency -= 0.3
  targetPotency = clamp(targetPotency, 0.4, 1.8)
  state.acidPotency = Number(
    clamp(state.acidPotency + (targetPotency - state.acidPotency) * Math.min(1, 0.6 * elapsedHours), 0.3, 2.0).toFixed(2),
  )

  if (hasSoothing) {
    state.indigestion = clamp(state.indigestion - 10 * elapsedHours, 0, 100)
  }
  if (hasSpicy && fillRatio > 0.85) {
    state.indigestion = clamp(state.indigestion + 4 * elapsedHours, 0, 100)
  }

  // Internal stomach temperature (°C): baseline 37.0, heats up with churning/alcohol/spicy, cools with water
  const curTemp = typeof state.tempC === 'number' ? state.tempC : 37.0
  let targetTemp = 37.0
  if (stomachItems.length > 0 || state.slurryL > 0.2) {
    targetTemp += (state.acid / 100) * 1.4 + Math.min(1.0, fillRatio * 0.8)
  }
  if (hasAlcohol || state.alcoholBoost > 20) targetTemp += 0.9
  if (hasSpicy) targetTemp += 1.2
  if (hasWater) targetTemp -= 1.6
  if (hasSoothing) targetTemp -= 0.7
  targetTemp = clamp(targetTemp, 34.5, 41.5)
  state.tempC = Number(
    clamp(curTemp + (targetTemp - curTemp) * Math.min(1, 0.65 * elapsedHours), 34.5, 41.5).toFixed(1),
  )

  // Update dynamic submersion before computing item breakdown
  updateSubmersion(state)

  // ── 2. Stage 1: Stomach solid → slurry liquefaction ──
  const alcoholMult = 1 + (state.alcoholBoost / 100) * 0.35
  const acidMult = (0.5 + state.acid / 100) * state.acidPotency * alcoholMult
  const surviving: OrganItem[] = []
  const newlyDetachedGear: GearItem[] = []
  let newlyLiquefied = 0

  for (const item of state.items) {
    if (item.organ !== 'stomach') {
      surviving.push(item)
      continue
    }

    if (item.hold) {
      surviving.push(item)
      continue
    }

    // Drinks turn to liquid/slurry almost immediately
    if (item.type === 'Drink') {
      const rate = 65 * actMult * speedMult * elapsedHours
      const prevProg = item.progress
      const nextProg = clamp(prevProg + rate, 0, 100)
      const deltaFrac = (nextProg - prevProg) / 100
      const movedVol = item.initialVolume * deltaFrac
      item.volume = Math.max(0, Number((item.volume - movedVol).toFixed(3)))
      item.progress = nextProg

      if (item.effect === 'water') {
        // Pure water drains straight through without adding mass
        state.slurryL = Number((state.slurryL + movedVol * 0.4).toFixed(3))
      } else {
        state.slurryL = Number((state.slurryL + movedVol).toFixed(3))
      }
      if (item.effect === 'alcohol') {
        state.gasL = Number((state.gasL + movedVol * 0.15).toFixed(3))
      }

      if (nextProg >= 100) {
        events.push({ category: 'digestion', message: `${item.name} absorbed into stomach liquid.` })
        continue
      }
      surviving.push(item)
      continue
    }

    // Standalone swallowed Object: degrades by material in stomach, then passes into small intestine
    if (item.type === 'Object') {
      const mat: GearMaterial = item.material ?? 'plastic'
      const subMult = 0.35 + (item.submersion / 100) * 0.9
      const wear = 24 * MATERIAL_ACID_RATE[mat] * acidMult * subMult * speedMult * elapsedHours
      const currentHealth = Math.round(clamp(100 - item.progress - wear, 0, 100))
      item.progress = Number(clamp(100 - currentHealth, 0, 100).toFixed(1))

      if (currentHealth <= 0) {
        events.push({ category: 'digestion', message: `${item.name} (${mat}) dissolved in the stomach.` })
        continue
      }

      // Standalone object gradually passes out of stomach into small intestine (~3-4h)
      const passChance = 28 * actMult * speedMult * elapsedHours
      item.stamina = clamp(item.stamina - passChance, 0, 100)
      if (item.stamina <= 0) {
        const gearObj: GearItem = {
          id: `obj_${item.id}`,
          name: item.name,
          material: mat,
          zone: item.zone ?? 'accessory',
          integrity: currentHealth,
          volume: item.volume,
        }
        newlyDetachedGear.push(gearObj)
        events.push({
          category: 'digestion',
          message: `${item.name} (${currentHealth}% intact) entered the small intestine.`,
        })
        continue
      }
      surviving.push(item)
      continue
    }

    // Submersion & surface-area scaling
    const subMult = 0.25 + (item.submersion / 100) * 1.0 // 0.25x dry -> 1.25x submerged
    const sizeMult = clamp(Math.pow(Math.max(0.2, cap / Math.max(0.5, item.initialVolume)), 0.18), 0.7, 1.4)
    const typeMult = item.type === 'Prey' ? 0.78 : 1.0
    const willMult =
      item.type === 'Prey'
        ? item.lifeState === 'dead'
          ? 1.25
          : (WILL_SPEED[item.willingness] ?? 1.0)
        : 1.0

    // Individual gear items on prey degrade ONLY in the stomach
    let gearGate = 1.0
    if (item.type === 'Prey' && item.gear.length > 0) {
      const nextGear: GearItem[] = []
      let shieldSum = 0
      for (const g of item.gear) {
        const matRate = MATERIAL_ACID_RATE[g.material] ?? 0.5
        const zoneMult = zoneExposureMult(g.zone, item)
        const wear = 24 * matRate * zoneMult * acidMult * subMult * speedMult * elapsedHours
        const nextInt = Math.round(clamp(g.integrity - wear, 0, 100))
        if (nextInt <= 0) {
          events.push({
            category: 'digestion',
            message: `${item.name}'s ${g.name} (${g.material}) dissolved in the stomach.`,
          })
          continue
        }
        nextGear.push({ ...g, integrity: nextInt })
        if (g.zone !== 'internal' && g.zone !== 'accessory') {
          shieldSum += nextInt / 100
        }
      }
      item.gear = nextGear
      // Intact outer clothing gently shields body breakdown
      if (shieldSum > 0) {
        gearGate = clamp(1 - Math.min(0.4, shieldSum * 0.14), 0.6, 1.0)
      }
    }

    // High stamina resists breakdown slightly until tired/dead
    const staminaGate =
      item.type === 'Prey' && item.lifeState !== 'dead' && item.stamina > 50 && item.willingness !== 'eager'
        ? 0.75
        : 1.0

    const itemChamber: 0 | 1 = isDual ? ((item.chamber ?? 0) as 0 | 1) : 0
    const chamberSpeedMult = isDual ? (itemChamber === 0 ? 0.78 : 1.18) : 1.0
    const deltaProg =
      BASE_BREAKDOWN_PER_HOUR *
      acidMult *
      chamberSpeedMult *
      subMult *
      sizeMult *
      typeMult *
      willMult *
      gearGate *
      staminaGate *
      actMult *
      speedMult *
      elapsedHours

    const prevProg = item.progress
    const nextProg = clamp(prevProg + deltaProg, 0, 100)
    const deltaFrac = (nextProg - prevProg) / 100

    // Only digestible portion becomes slurry; remains stay separate until complete
    const digestibleTotal = item.initialVolume * (1 - item.remainsFraction)
    const liquefiedNow = digestibleTotal * deltaFrac
    newlyLiquefied += liquefiedNow

    item.progress = Number(nextProg.toFixed(1))
    item.volume = Math.max(0, Number((item.initialVolume * (1 - (nextProg / 100) * (1 - item.remainsFraction))).toFixed(2)))
    if (isDual && itemChamber === 1) {
      state.slurry2L = Number(((state.slurry2L ?? 0) + liquefiedNow).toFixed(2))
    } else {
      state.slurryL = Number((state.slurryL + liquefiedNow).toFixed(2))
    }

    // Plant nectar subtly intoxicates & arouses live prey
    if (isPlant && item.type === 'Prey' && item.lifeState !== 'dead') {
      item.arousal = Math.round(clamp((item.arousal ?? 0) + 12 * elapsedHours, 0, 100))
    }

    // Dual-stomach auto-handoff: once softened past 35% in Chamber 1, slides down into Chamber 2!
    if (isDual && itemChamber === 0 && nextProg >= 35 && nextProg < 100) {
      item.chamber = 1
      const ch2Name = state.character.stomachNames?.[1] || 'Lower Stomach'
      events.push({
        category: 'digestion',
        message: `${item.name} softened and slid down into ${ch2Name}!`,
      })
    }

    if (item.type === 'Prey') {
      item.zones = computePreyZones(item)
    }

    if (nextProg >= 100) {
      // Any surviving gear detaches and begins traveling through the small intestine
      // at its EXACT current integrity (no further acid damage outside the stomach!).
      const detachedCount = item.gear.length
      for (const g of item.gear) {
        if (g.integrity > 0) {
          newlyDetachedGear.push({ ...g })
        }
      }

      const remainsL = Number((item.initialVolume * item.remainsFraction).toFixed(2))
      const gearNote = detachedCount > 0 ? `, ${detachedCount} gear item(s) entering intestines` : ''
      if (remainsL >= 0.1) {
        if (item.type === 'Prey') {
          // Whole anatomical bone groups with staggered transit so the skull leads naturally
          const skullVol = Number(Math.max(0.1, remainsL * 0.22).toFixed(2))
          const ribVol = Number(Math.max(0.1, remainsL * 0.38).toFixed(2))
          const limbVol = Number(Math.max(0.1, remainsL - skullVol - ribVol).toFixed(2))
          state.colonRemains.push(
            { id: `rem_${item.id}_sk`, name: `${item.name} (Skull)`, volume: skullVol, transitPct: 6, boneGroup: 'skull', preyName: item.name },
            { id: `rem_${item.id}_rb`, name: `${item.name} (Ribcage & Spine)`, volume: ribVol, transitPct: 2, boneGroup: 'ribcage', preyName: item.name },
            { id: `rem_${item.id}_lb`, name: `${item.name} (Limb Bones)`, volume: limbVol, transitPct: 0, boneGroup: 'limbs', preyName: item.name },
          )
        } else {
          state.colonRemains.push({
            id: `rem_${item.id}`,
            name: `${item.name} (remains)`,
            volume: remainsL,
            transitPct: 0,
            boneGroup: 'remains',
          })
        }
        events.push({
          category: 'digestion',
          message: `${item.name} fully liquefied (${remainsL.toFixed(1)}L whole bones${gearNote}).`,
        })
      } else {
        events.push({
          category: 'digestion',
          message: `${item.name} fully liquefied into slurry${gearNote}.`,
        })
      }

      // Record permanent entry in the Digested Prey Ledger
      if (item.type === 'Prey') {
        const retention = clamp((settings.massRetentionPct ?? 5) / 100, 0, 1)
        const estGrowthKg = Number((item.initialVolume * (1 - item.remainsFraction) * retention).toFixed(2))
        state.digestedLog.push({
          id: `dig_${item.id}_${Date.now().toString(36)}`,
          name: item.name,
          initialVolume: Number(item.initialVolume.toFixed(1)),
          willingness: item.willingness,
          entry: item.entry,
          swallowedTime: item.swallowedTime || state.time,
          expiredTime: item.expiredTime,
          liquefiedTime: state.time,
          orgasmCount: item.orgasmCount || 0,
          lastWords: item.lastWords || item.speech,
          growthKg: estGrowthKg,
          fate: 'stomach',
        })
      }
      continue
    }

    surviving.push(item)
  }

  state.items = surviving

  // Active breakdown generates subtle fermentation gas; resting slowly vents gas
  if (newlyLiquefied > 0) {
    state.gasL = Number(clamp(state.gasL + newlyLiquefied * 0.08, 0, cap * 0.45).toFixed(2))
  }
  const passiveVent = (state.activity === 'resting' ? 0.8 : 0.3) * elapsedHours
  state.gasL = Math.max(0, Number((state.gasL - passiveVent).toFixed(2)))

  // ── 3. Stage 2: Gastric Emptying (or Direct Absorption for Plants/Slimes) ──
  const emptyRateFrac = clamp((settings.emptyingRatePct || 15) / 100, 0.02, 0.8)
  const fattyMult = hasFatty ? 0.7 : 1.0

  if (directAbsorb) {
    // Plants & Slimes absorb slurry directly through pod walls / gel (no intestines or colon waste!)
    if (state.slurryL > 0) {
      const absFrac = clamp(0.18 * actMult * speedMult * elapsedHours, 0, 0.75)
      const absorbed = state.slurryL < 0.08 ? state.slurryL : Number((state.slurryL * absFrac).toFixed(2))
      state.slurryL = Math.max(0, Number((state.slurryL - absorbed).toFixed(2)))
      state.totalDigestedVol = Number((state.totalDigestedVol + absorbed).toFixed(2))
      if (settings.nutrientAbsorption && absorbed > 0) {
        const retention = clamp((settings.massRetentionPct ?? 5) / 100, 0, 1)
        const weightGain = Number((absorbed * retention).toFixed(3))
        if (weightGain > 0.001) {
          state.character.weightKg = Number((state.character.weightKg + weightGain).toFixed(2))
        }
      }
    }
  } else if (isDual) {
    // Dual-stomach chain: Chamber 1 slurryL -> Chamber 2 slurry2L -> Small Intestine
    if (state.slurryL > 0) {
      const passFrac = clamp(0.22 * actMult * speedMult * elapsedHours, 0, 0.85)
      const passed = state.slurryL < 0.08 ? state.slurryL : Number((state.slurryL * passFrac).toFixed(2))
      state.slurryL = Math.max(0, Number((state.slurryL - passed).toFixed(2)))
      state.slurry2L = Number(((state.slurry2L ?? 0) + passed).toFixed(2))
    }
    if ((state.slurry2L ?? 0) > 0) {
      const drainedFrac = clamp(emptyRateFrac * actMult * fattyMult * speedMult * elapsedHours, 0, 0.85)
      const drained = (state.slurry2L ?? 0) < 0.08 ? (state.slurry2L ?? 0) : Number(((state.slurry2L ?? 0) * drainedFrac).toFixed(2))
      state.slurry2L = Math.max(0, Number(((state.slurry2L ?? 0) - drained).toFixed(2)))
      state.smallIntestineL = Number((state.smallIntestineL + drained).toFixed(2))
    }
  } else if (state.slurryL > 0) {
    const drainedFrac = clamp(emptyRateFrac * actMult * fattyMult * speedMult * elapsedHours, 0, 0.85)
    const drained = state.slurryL < 0.08 ? state.slurryL : Number((state.slurryL * drainedFrac).toFixed(2))
    state.slurryL = Math.max(0, Number((state.slurryL - drained).toFixed(2)))
    state.smallIntestineL = Number((state.smallIntestineL + drained).toFixed(2))
  }

  // ── 4. Small Intestine Absorption → Body Growth (default 5% retention) + Colon Waste ──
  // Proportional drain (18% of CURRENT smallIntestineL/hr) so slurry genuinely pools
  // and glows inside the coils instead of flushing straight to the colon in one tick.
  if (state.smallIntestineL > 0) {
    const absorbFrac = clamp(0.18 * actMult * speedMult * elapsedHours, 0, 0.75)
    const processed =
      state.smallIntestineL < 0.08
        ? state.smallIntestineL
        : Number((state.smallIntestineL * absorbFrac).toFixed(2))
    state.smallIntestineL = Math.max(0, Number((state.smallIntestineL - processed).toFixed(2)))
    state.totalDigestedVol = Number((state.totalDigestedVol + processed).toFixed(2))

    // ~12% becomes colon waste; fermentation also produces subtle colon gas
    const wasteAdded = Number((processed * 0.12).toFixed(2))
    state.colonWasteL = Number((state.colonWasteL + wasteAdded).toFixed(2))
    const gasFactor = hasSpicy || hasAlcohol || state.alcoholBoost > 20 ? 0.14 : 0.06
    const colonGasAdded = Number((processed * gasFactor).toFixed(2))
    state.colonGasL = Number(clamp((state.colonGasL ?? 0) + colonGasAdded, 0, Math.max(2, cap * 0.2)).toFixed(2))

    // Derive waste consistency from active stomach composition
    if (wasteAdded > 0) {
      if (hasSpicy || hasAlcohol || state.alcoholBoost > 20) {
        state.wasteConsistency = 'churning'
      } else if (hasWater || hasFatty) {
        state.wasteConsistency = 'soft'
      } else if (
        state.colonRemains.length > 0 ||
        state.items.some((i) => i.organ === 'stomach' && (i.type === 'Prey' || i.type === 'Food'))
      ) {
        state.wasteConsistency = 'firm'
      } else if (state.colonWasteL > 0 && state.wasteConsistency === 'normal') {
        state.wasteConsistency = 'normal'
      }
    }

    if (settings.nutrientAbsorption && processed > 0) {
      const retention = clamp((settings.massRetentionPct ?? 5) / 100, 0, 1)
      const weightGain = Number((processed * retention).toFixed(3))
      if (weightGain > 0.001) {
        const profile = state.character.growthProfile ?? 'balanced'
        const hipMult = profile === 'pear' ? 0.55 : profile === 'all-around' ? 0.4 : profile === 'bust' ? 0.12 : 0.25
        const bustMult = profile === 'bust' ? 0.28 : profile === 'all-around' ? 0.2 : profile === 'pear' ? 0.04 : 0.08
        state.character.weightKg = Number((state.character.weightKg + weightGain).toFixed(2))
        state.character.hipSize = Number((state.character.hipSize + weightGain * hipMult).toFixed(2))
        state.character.breastSize = Number((state.character.breastSize + weightGain * bustMult).toFixed(2))
        if (profile === 'all-around') {
          state.character.heightCm = Number((state.character.heightCm + weightGain * 0.04).toFixed(2))
        }
        if (state.character.hasPenis) {
          const pMult = profile === 'all-around' ? 0.14 : 0.08
          state.character.penisLengthCm = Number((state.character.penisLengthCm + weightGain * pMult).toFixed(2))
          state.character.penisGirthCm = Number((state.character.penisGirthCm + weightGain * pMult * 0.65).toFixed(2))
          state.character.ballsSize = Number((state.character.ballsSize + weightGain * pMult * 0.5).toFixed(2))
        }
        if (weightGain >= 0.05) {
          events.push({
            category: 'absorption',
            message: `Absorbed ${processed.toFixed(1)}L slurry (+${weightGain.toFixed(2)}kg).`,
          })
        }
      }
    }
  }

  // ── 5. Small Intestine Gear Transit (health NEVER degrades here!) ──
  if (state.smallIntestineGear.length > 0) {
    const transitDelta = 14 * actMult * speedMult * elapsedHours
    const stillTransiting = []
    for (const tg of state.smallIntestineGear) {
      const nextPct = Math.round(clamp(tg.transitPct + transitDelta, 0, 100))
      if (nextPct >= 100) {
        state.colonGear.push({ ...tg.item })
        events.push({
          category: 'digestion',
          message: `${tg.item.name} (${tg.item.integrity}%) reached the colon.`,
        })
      } else {
        stillTransiting.push({ item: tg.item, transitPct: nextPct })
      }
    }
    state.smallIntestineGear = stillTransiting
  }

  // ── 5b. Colon Remains Transit & Digested Ledger Fate Sync ──
  if (state.colonRemains.length > 0) {
    const remDelta = 16 * actMult * speedMult * elapsedHours
    for (const rem of state.colonRemains) {
      const cur = typeof rem.transitPct === 'number' ? rem.transitPct : 50
      rem.transitPct = Math.round(clamp(cur + remDelta, 0, 100))
    }
  }
  if (state.digestedLog.length > 0) {
    for (const entry of state.digestedLog) {
      if (entry.fate === 'expelled') continue
      if (state.slurryL < 0.5 && state.smallIntestineL < 0.5) {
        entry.fate = 'colon'
      } else if (state.slurryL < 0.5) {
        entry.fate = 'intestines'
      }
    }
  }

  // Enqueue gear that just detached from the stomach this tick at transitPct = 0%
  for (const g of newlyDetachedGear) {
    state.smallIntestineGear.push({ item: g, transitPct: 0 })
  }

  // Refresh submersion after slurry drained
  updateSubmersion(state)
  return events
}
