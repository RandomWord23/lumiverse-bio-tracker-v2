import { clamp, getStomachCapacity } from '../../shared/defaults.ts'
import { computeBellyTelemetry, computeColonTelemetry } from '../../shared/telemetry.ts'
import type { BioSettings, BioState, TickEvent } from '../../shared/schema'

/**
 * Runs the 5 opt-in/toggleable NSFW modules:
 * 1. Arousal, edging & auto-driving penisState / anatomy flush
 * 2. Pregnancy progression & amniotic fluid growth
 * 3. Oviposition egg incubation
 * 4. Inflation pressure (gas + liquid + plug retention)
 * 5. Waste / colon fullness urgency
 */
export function runNsfwModules(
  state: BioState,
  settings: BioSettings,
  elapsedHours: number,
): TickEvent[] {
  const events: TickEvent[] = []
  const cap = getStomachCapacity(state)
  const t = computeBellyTelemetry(state)

  // ── 1. Arousal, Edging & Physical Reactions ──
  if (settings.arousalEngine) {
    const livePrey = state.items.filter(
      (i) => i.type === 'Prey' && i.lifeState !== 'dead' && !i.hold,
    )
    const preyStim = livePrey.reduce(
      (acc, i) => acc + (i.willingness === 'eager' || i.willingness === 'willing' ? 9 : 6),
      0,
    )
    const fullStim = t.fillPct >= 75 ? (t.fillPct >= 100 ? 14 : 7) : 0
    const alcStim = state.alcoholBoost > 15 ? 5 : 0
    const eggStim = settings.ovipositionEngine && state.eggs ? 6 : 0
    const infStim = settings.inflationEngine && state.inflatePressure > 40 ? state.inflatePressure * 0.12 : 0
    const plugStim = state.anatomy.plugged ? 5 : 0
    const totalStim = preyStim + fullStim + alcStim + eggStim + infStim + plugStim

    if (totalStim > 0) {
      const gain = totalStim * state.sensitivity * elapsedHours
      state.arousal = Number(clamp(state.arousal + gain, 0, 100).toFixed(2))
    } else {
      state.arousal = Number(clamp(state.arousal - 12 * elapsedHours, 0, 100).toFixed(2))
    }

    if (state.edgeLock && state.arousal >= 96) {
      state.arousal = 96
      state.sensitivity = Number(clamp(state.sensitivity + 0.15 * elapsedHours, 1, 2.5).toFixed(2))
    } else if (state.arousal >= 100) {
      // Climax cascade!
      state.climaxCount += 1
      state.arousal = 10
      state.sensitivity = 1.0
      state.indigestion = Math.round(clamp(state.indigestion - 12, 0, 100))
      if (state.character.hasPenis && state.ballsFluidL > 0) {
        const flushed = Number(Math.min(state.ballsFluidL, state.ballsFluidL * 0.55).toFixed(2))
        state.ballsFluidL = Math.max(0, Number((state.ballsFluidL - flushed).toFixed(2)))
      }
      for (const p of livePrey) {
        if (p.organ === 'stomach') {
          p.stamina = clamp(p.stamina - 15, 0, 100)
          p.submersion = clamp(p.submersion + 12, 0, 100)
          p.arousal = Math.round(clamp((p.arousal ?? 0) + 22, 0, 100))
        }
      }
      events.push({ category: 'struggle', message: 'Reached climax — involuntary contractions squeezed everything inside.' })
    }

    // Auto-drive penis state & anatomy blush from live arousal
    if (state.character.hasPenis) {
      if (state.arousal >= 85) state.character.penisState = 'engorged'
      else if (state.arousal >= 60) state.character.penisState = 'hard'
      else if (state.arousal >= 25) state.character.penisState = 'half-hard'
      else state.character.penisState = 'soft'
    }
    state.anatomy.bustFlush = state.arousal >= 55
    if (state.arousal >= 75 && state.anatomy.pussyState === 'calm') {
      state.anatomy.pussyState = 'aroused'
    }
  }

  // ── 2. Pregnancy Progression ──
  if (settings.pregnancyEngine && state.pregnant) {
    const prev = state.pregProgress
    state.pregProgress = Number(clamp(prev + 4 * elapsedHours, 0, 100).toFixed(1))
    state.pregFluidL = Number(
      clamp((state.pregProgress / 100) * state.pregCount * 5.5, 0.2, state.wombCapacity * 1.4).toFixed(1),
    )
    if (state.pregProgress >= 60) state.anatomy.wombState = 'bloated'
    else if (state.pregProgress >= 25) state.anatomy.wombState = 'flooding'
    if (prev < 100 && state.pregProgress >= 100) {
      events.push({ category: 'organs', message: 'Pregnancy reached full term (100% — in labor!).' })
    }
  }

  // ── 3. Oviposition Egg Incubation ──
  if (settings.ovipositionEngine && state.eggs && state.eggs.count > 0) {
    state.eggs.incubatingPct = Number(clamp(state.eggs.incubatingPct + 10 * elapsedHours, 0, 100).toFixed(1))
    if (state.eggs.incubatingPct >= 85) {
      events.push({ category: 'organs', message: `Egg clutch (${state.eggs.count}) is stirring and ready to lay.` })
    }
  }

  // ── 4. Inflation Pressure ──
  if (settings.inflationEngine) {
    const totalInf = state.inflateGasL + state.inflateLiquidL
    if (!state.anatomy.plugged && totalInf > 0) {
      state.inflateGasL = Math.max(0, Number((state.inflateGasL - 1.2 * elapsedHours).toFixed(2)))
      state.inflateLiquidL = Math.max(0, Number((state.inflateLiquidL - 0.6 * elapsedHours).toFixed(2)))
    }
    const nextInf = state.inflateGasL + state.inflateLiquidL
    state.inflatePressure = Math.round(clamp((nextInf / Math.max(10, cap * 0.7)) * 100, 0, 100))
    if (state.inflatePressure >= 85 && state.anatomy.plugged) {
      events.push({ category: 'digestion', message: 'Inflation pressure critical — plug holding tight!' })
    }
  }

  // ── 5. Waste / Colon Urgency ──
  if (settings.wasteEngine) {
    const ct = computeColonTelemetry(state)
    if (ct.fillPct >= 100) {
      if (ct.plugged) {
        events.push({
          category: 'digestion',
          message: `Colon overfull (${Math.round(ct.fillPct)}%, ${ct.consistencyLabel}) — plug is trapping pressure inside!`,
        })
      } else if (ct.clenching) {
        events.push({
          category: 'digestion',
          message: `Clenching hard to hold back overfull colon (${Math.round(ct.fillPct)}%, ${ct.consistencyLabel}).`,
        })
      } else {
        events.push({
          category: 'digestion',
          message: `Colon is overfull (${Math.round(ct.fillPct)}%, ${ct.consistencyLabel}) — desperate need to expel.`,
        })
      }
    } else if (ct.fillPct >= 75) {
      events.push({
        category: 'digestion',
        message: `Colon cramping & urgent (${Math.round(ct.fillPct)}% full, ${ct.consistencyLabel}).`,
      })
    }
  }

  return events
}
