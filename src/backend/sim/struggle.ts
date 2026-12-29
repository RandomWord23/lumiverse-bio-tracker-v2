import { clamp } from '../../shared/defaults.ts'
import { computeBellyTelemetry } from '../../shared/telemetry.ts'
import type { BioState, OrganItem, TickEvent } from '../../shared/schema'

const WILL_STRUGGLE: Record<string, number> = {
  eager: -0.15, // actively helps settle stomach
  willing: 0.05,
  reluctant: 0.55,
  fighting: 1.45,
}

const WILL_AIR_USE: Record<string, number> = {
  eager: 0.45,
  willing: 0.55,
  reluctant: 1.0,
  fighting: 1.75,
}

function deriveMorale(item: OrganItem): string {
  if (item.lifeState === 'dead') return 'Still'
  if (item.lifeState === 'unconscious') return 'Unconscious'
  if (item.willingness === 'eager' || item.willingness === 'willing') {
    if (item.arousal >= 80 || item.orgasmCount > 0) return 'Blissed-out / Melting'
    if (item.stamina < 35 || item.lifeState === 'dazed') return 'Drowsy / Drifting'
    if (item.arousal >= 45) return 'Flushed / Aroused'
    return 'Calm / Content'
  }
  if (item.arousal >= 80) return 'Overwhelmed / Conflicted'
  if (item.breath < 35 || item.lifeState === 'dazed') return 'Delirious / Gasping'
  if (item.stamina < 25) return 'Exhausted / Resigned'
  if (item.progress > 30 || item.breath < 55) return 'Panicking'
  return 'Defiant'
}

/**
 * Resolves shared stomach air pocket, head submersion breath drain,
 * 4-state vitality (alert -> dazed -> unconscious -> dead), prey struggle,
 * overcapacity (>100%) indigestion pressure, and forced regurgitation.
 */
export function runStruggleAndVitality(state: BioState, elapsedHours: number): TickEvent[] {
  const events: TickEvent[] = []
  const telemetry = computeBellyTelemetry(state)
  let totalStruggle = 0
  let totalOxygenDrain = 0
  let hasLivePrey = false

  // 1. Update each live prey's vitality, breath, stamina, and struggle
  for (const item of state.items) {
    if (item.organ !== 'stomach' || item.type !== 'Prey') {
      item.struggleRate = 0
      continue
    }

    if (item.lifeState === 'dead') {
      item.stamina = 0
      item.breath = 0
      item.struggleRate = 0
      item.morale = 'Still'
      item.speech = undefined
      item.doing = undefined
      continue
    }

    if (item.hold) {
      item.struggleRate = 0
      item.morale = item.willingness === 'willing' || item.willingness === 'eager' ? 'Calm / Held' : 'Held'
      continue
    }

    hasLivePrey = true
    const prevLife = item.lifeState

    // Air & breath check
    if (item.headSubmerged || state.oxygenPct <= 2 || state.airL <= 0.15) {
      // Head under liquid or no oxygen left: breath drops rapidly (~6-10 min to expire)
      const drainRate = item.willingness === 'fighting' ? 900 : 650 // %/hr (~6-9 min)
      item.breath = clamp(item.breath - drainRate * elapsedHours, 0, 100)
    } else {
      // Breathing from shared stomach air pocket
      const airRate = (14 * (WILL_AIR_USE[item.willingness] ?? 1)) / Math.max(0.6, state.airL * 0.5)
      totalOxygenDrain += airRate * elapsedHours
      item.breath = clamp(item.breath + 40 * elapsedHours, 0, 100)
    }

    // Stamina drain (no-pain realistic fatigue from warmth, exertion, heat, sedative/alcohol)
    const willFactor = Math.max(0, WILL_STRUGGLE[item.willingness] ?? 0.55)
    const alcoholRelax = state.alcoholBoost > 10 ? 6 : 0
    const heatPenalty = (state.tempC ?? 37) >= 38.8 ? ((state.tempC ?? 37) - 38.2) * 5.5 : 0
    const staminaLoss = (8 + 14 * willFactor + state.acid * 0.08 + alcoholRelax + heatPenalty) * elapsedHours
    item.stamina = clamp(item.stamina - staminaLoss, 0, 100)

    // Prey arousal & orgasms (warmth, willing disposition, internal silicone/toys, tight walls)
    const hasInternalToy = item.gear.some((g) => g.zone === 'internal')
    const basePreyArousal =
      (item.willingness === 'eager' ? 24 : item.willingness === 'willing' ? 16 : 4) +
      ((state.tempC ?? 37) >= 38.5 ? 8 : 3) +
      (hasInternalToy ? 14 : 0) +
      (telemetry.fillPct >= 80 ? 6 : 0)
    item.arousal = Math.round(clamp((item.arousal ?? 0) + basePreyArousal * elapsedHours, 0, 100))
    if (item.arousal >= 100) {
      item.orgasmCount = (item.orgasmCount ?? 0) + 1
      item.arousal = 15
      item.stamina = clamp(item.stamina - 14, 0, 100)
      state.indigestion = Math.round(clamp(state.indigestion - 5, 0, 100))
      events.push({
        category: 'struggle',
        message: `${item.name} climaxed inside (#${item.orgasmCount}), trembling against the stomach walls.`,
      })
    }

    // Preserve last spoken words before losing consciousness or expiring
    if (item.speech && item.speech.trim()) {
      item.lastWords = item.speech.trim()
    }

    // Vitality transitions: fatal at overall >= 75%, head < 35%, torso < 30%, or breath == 0
    const fatalBreakdown = item.progress >= 75 || item.zones.head < 35 || item.zones.torso < 30
    if (fatalBreakdown || item.breath <= 0) {
      item.lifeState = 'dead'
      item.expiredTime = item.expiredTime || state.time
      item.stamina = 0
      item.breath = 0
      item.struggleRate = 0
      item.speech = undefined
      item.doing = undefined
      const cause = item.breath <= 0 ? 'ran out of air' : 'succumbed to breakdown'
      events.push({ category: 'struggle', message: `${item.name} is no longer alive (${cause}).` })
      item.morale = 'Still'
      continue
    }

    if (item.breath <= 35 || item.stamina <= 10 || item.progress >= 55) {
      item.lifeState = 'unconscious'
      item.speech = undefined
      if (prevLife !== 'unconscious') {
        events.push({ category: 'struggle', message: `${item.name} lost consciousness.` })
      }
    } else if (item.breath <= 65 || item.stamina <= 35 || item.progress >= 30) {
      item.lifeState = 'dazed'
    } else {
      item.lifeState = 'alert'
    }

    item.morale = deriveMorale(item)

    // Effective struggle rate (drops with legs integrity, stamina, unconsciousness, and alcohol)
    if (item.lifeState === 'unconscious') {
      item.struggleRate = 0
    } else {
      const legsMult = clamp(item.zones.legs / 100, 0.2, 1)
      const stamMult = clamp(item.stamina / 100, 0.1, 1)
      const sizeMult = clamp(item.volume / Math.max(1, telemetry.capacityL * 0.5), 0.3, 1.8)
      const alcMult = state.alcoholBoost > 15 ? 0.8 : 1.0
      const rawRate = 12 * (WILL_STRUGGLE[item.willingness] ?? 0.55) * legsMult * stamMult * sizeMult * alcMult
      item.struggleRate = Number(rawRate.toFixed(2))
      totalStruggle += rawRate
    }
  }

  // 2. Apply shared oxygen drain (or gentle recovery when no live prey)
  if (totalOxygenDrain > 0) {
    state.oxygenPct = Math.round(clamp(state.oxygenPct - totalOxygenDrain, 0, 100))
  } else if (!hasLivePrey) {
    state.oxygenPct = Math.round(clamp(state.oxygenPct + 25 * elapsedHours, 0, 100))
  }

  // 3. Indigestion: prey struggle + overcapacity (>100%) pressure + strenuous activity
  const overPct = Math.max(0, telemetry.fillPct - 100)
  const overPressure = overPct > 0 ? overPct * 0.35 : 0
  const actPenalty = state.activity === 'strenuous' && telemetry.fillPct > 80 ? 8 : 0
  const restBonus = state.activity === 'resting' ? 8 : 0
  const suppressMult = state.suppressing ? 0.45 : 1.0

  const positiveStruggle = Math.max(0, totalStruggle) * suppressMult
  const calmingStruggle = Math.min(0, totalStruggle) // negative for eager prey

  const netIndigestion =
    (positiveStruggle + calmingStruggle + overPressure + actPenalty - (hasLivePrey ? 5 : 14) - restBonus) *
    elapsedHours
  state.indigestion = Math.round(clamp(state.indigestion + netIndigestion, 0, 100))

  // 4. Forced regurgitation at 100% indigestion (ejects topmost active/fighting item)
  if (state.indigestion >= 100) {
    const candidates = state.items.filter(
      (i) => i.organ === 'stomach' && i.type === 'Prey' && i.lifeState !== 'dead' && i.willingness !== 'willing' && i.willingness !== 'eager',
    )
    // Prefer highest depthPct (closest to throat), and feet-first over head-first
    candidates.sort((a, b) => {
      const dd = (b.depthPct ?? 50) - (a.depthPct ?? 50)
      if (Math.abs(dd) > 5) return dd
      return a.entry === 'feet-first' ? -1 : 1
    })

    if (candidates.length > 0) {
      const escaped = candidates[0]
      state.items = state.items.filter((i) => i.id !== escaped.id)
      events.push({
        category: 'struggle',
        message: `Indigestion hit 100%! ${escaped.name} was regurgitated and escaped.`,
      })
    } else {
      events.push({
        category: 'struggle',
        message: 'Indigestion hit 100% — severe reflux and dry heaving!',
      })
    }
    state.indigestion = 42
  }

  return events
}
