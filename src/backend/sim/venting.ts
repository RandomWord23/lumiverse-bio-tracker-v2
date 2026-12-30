import { clamp, pctToDepth, usesDirectAbsorption } from '../../shared/defaults.ts'
import { computeBellyTelemetry, computeColonTelemetry } from '../../shared/telemetry.ts'
import type { BioSettings, BioState, PatchAction, TickEvent } from '../../shared/schema'

function seededFloat(seedStr: string, allowRandom: boolean): number {
  if (allowRandom) return Math.random()
  let h = 2166136261 >>> 0
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  h ^= h >>> 13
  h = Math.imul(h, 0x5bd1e995)
  h ^= h >>> 15
  return (h >>> 0) / 4294967296
}

function pick<T>(arr: readonly T[], r: number): T {
  return arr[Math.min(arr.length - 1, Math.floor(r * arr.length))]
}

function attitudeHint(state: BioState): string {
  const att = state.character.ventAttitude ?? 'neutral'
  if (att === 'prim') return 'flushed & mortified'
  if (att === 'shameless') return 'unbothered & relieved'
  return ''
}

function getWitnesses(state: BioState): string[] {
  return state.actors
    .filter((a) => a.id !== state.activeActorId && a.inScene && !a.sleeping)
    .map((a) => a.character.name || a.id)
}

function upperScent(state: BioState): string {
  const stomach = state.items.filter((i) => i.organ === 'stomach')
  if (state.alcoholBoost > 20 || stomach.some((i) => i.effect === 'alcohol')) return 'boozy warmth'
  if (stomach.some((i) => i.effect === 'spicy')) return 'sharp spicy heat'
  if (stomach.some((i) => i.effect === 'soothing')) return 'minty/soothing'
  if (state.slurryL > 3 || stomach.some((i) => i.progress >= 30)) return 'warm heavy digestive tang'
  return 'trapped air'
}

/**
 * Deterministic Involuntary Burping & Farting (Vent & Pressure System).
 * Computes Upper GI (burp) and Lower GI (fart, when wasteEngine is ON) slip risks,
 * holdStrain backfire, plug synergy, prey air drain, bone/gear rattle, wake checks,
 * and concise plain-English prompt summaries (silent on calm turns).
 */
export function runVenting(
  state: BioState,
  settings: BioSettings,
  elapsedHours: number,
  executedKinds: ReadonlySet<PatchAction['kind']>,
  climaxedThisTurn: boolean,
): TickEvent[] {
  const events: TickEvent[] = []
  state.lastVentSummary = undefined
  state.upperTell = undefined
  state.lowerTell = undefined

  if (!settings.ventEngine || usesDirectAbsorption(state)) {
    state.upperSlipRisk = 0
    state.lowerSlipRisk = 0
    return events
  }

  const t = computeBellyTelemetry(state)
  const ct = computeColonTelemetry(state)
  const charName = state.character.name || 'Character'
  const rng = (salt: string) =>
    seededFloat(`${state.turn}|${state.time}|${state.activeActorId}|${salt}`, Boolean(settings.ventRerollOnSwipe))

  const livePrey = state.items.filter((i) => i.organ === 'stomach' && i.type === 'Prey' && i.lifeState !== 'dead')
  const witnesses = getWitnesses(state)
  const att = attitudeHint(state)
  const ventSummaries: string[] = []

  // Decay holdStrain gently when neither suppressing nor clenching
  if (!state.suppressing && !state.colonClenching) {
    state.holdStrain = Math.round(clamp((state.holdStrain ?? 0) - 24 * Math.max(0.25, elapsedHours), 0, 100))
  }

  // ── 1. UPPER GI (Involuntary Burps) ────────────────────────────────────────
  const gasAndAirL = state.gasL + state.airL
  const headspaceL = Math.max(1.2, t.capacityL - (t.solidL + t.slurryL))
  let upperRisk = 0
  let upperTrigger = 'gas pressure'

  if (gasAndAirL >= 0.45) {
    upperRisk = (gasAndAirL / headspaceL) * 78
    if (livePrey.some((p) => (p.depthPct ?? 50) >= 65 || p.posture === 'inverted' || p.posture === 'sprawled' || p.posture === 'folded')) {
      upperRisk += 14
      upperTrigger = 'prey pressing upper stomach'
    }
    if (
      executedKinds.has('thrash') ||
      executedKinds.has('flip') ||
      executedKinds.has('pushUp') ||
      executedKinds.has('gaspAir') ||
      executedKinds.has('squeeze') ||
      executedKinds.has('crush')
    ) {
      upperRisk += 18
      upperTrigger = 'sudden stomach compression'
    }
    if (state.activity === 'active') upperRisk += 8
    else if (state.activity === 'strenuous') {
      upperRisk += 16
      upperTrigger = 'heavy movement'
    }
    if (state.sleeping) {
      upperRisk += 14
      upperTrigger = 'relaxed sphincter while asleep'
    }
    if (climaxedThisTurn) {
      upperRisk += 28
      upperTrigger = 'climax contractions'
    }
    if (state.suppressing) {
      state.holdStrain = Math.round(clamp((state.holdStrain ?? 0) + 14 * Math.max(0.5, elapsedHours), 0, 100))
      if ((state.holdStrain ?? 0) < 70 && upperRisk < 92) {
        upperRisk = Math.max(0, upperRisk - 18)
      }
    }
  }

  state.upperSlipRisk = Math.round(clamp(upperRisk, 0, 100))
  const upperSuppressedBreak = state.suppressing && ((state.holdStrain ?? 0) >= 70 || state.upperSlipRisk >= 92)

  if (state.upperSlipRisk >= 60) {
    const tellType =
      state.upperSlipRisk >= 85
        ? 'rising belch'
        : state.suppressing
          ? 'stifled hiccup'
          : 'rising hiccup'
    state.upperTell = `${tellType} (${upperTrigger})`
  }

  if (state.upperSlipRisk >= 62 && gasAndAirL >= 0.45) {
    const prob = state.upperSlipRisk >= 95 || upperSuppressedBreak ? 0.95 : (state.upperSlipRisk - 50) / 65
    if (rng('upper') < prob) {
      const amplified = upperSuppressedBreak || state.upperSlipRisk >= 88
      const airLost = Number(Math.min(state.airL, clamp(0.08 + rng('uAir') * (amplified ? 0.27 : 0.14), 0.08, 0.35)).toFixed(2))
      const gasLost = Number(Math.min(state.gasL, clamp(0.2 + rng('uGas') * (amplified ? 0.75 : 0.35), 0.1, 1.2)).toFixed(2))
      state.airL = Math.max(0, Number((state.airL - airLost).toFixed(2)))
      state.gasL = Math.max(0, Number((state.gasL - gasLost).toFixed(2)))
      state.indigestion = Math.round(clamp(state.indigestion - 5, 0, 100))
      if (upperSuppressedBreak) state.holdStrain = Math.max(0, (state.holdStrain ?? 0) - 45)

      // Brief inward stomach squeeze on live prey
      for (const p of livePrey) {
        p.depthPct = Math.round(clamp((p.depthPct ?? 50) - 4, 5, 95))
        p.depth = pctToDepth(p.depthPct)
        p.submersion = Math.round(clamp(p.submersion + 4, 10, 100))
      }

      const subType = amplified
        ? pick(['deep rolling belch', 'loud pent-up belch', 'heavy rumbling belch'] as const, rng('uSub'))
        : pick(['stifled hiccup-burp', 'soft wet burp', 'short involuntary burp'] as const, rng('uSub'))
      const volTier = amplified ? 'loud' : 'moderate'
      const scent = upperScent(state)

      // Wake checks on loud belch
      const woke: string[] = []
      if (amplified && state.sleeping && rng('uWakePred') < 0.4) {
        state.sleeping = false
        woke.push(charName)
      }
      if (amplified) {
        for (const p of livePrey) {
          if (p.sleeping && rng(`uWake_${p.id}`) < 0.35) {
            p.sleeping = false
            woke.push(p.name)
          }
        }
      }

      const bits = [
        `${charName} let out an involuntary ${subType} (${volTier})`,
        `trigger: ${upperTrigger}`,
        airLost > 0 ? `-${airLost.toFixed(2)}L air (O2 ${Math.round(state.oxygenPct)}%)` : '',
        `scent: ${scent}`,
        att,
        woke.length ? `woke: ${woke.join(', ')}` : '',
        witnesses.length ? `heard by: ${witnesses.join(', ')}` : '',
      ].filter(Boolean)
      const summary = bits.join(' | ')
      ventSummaries.push(summary)
      events.push({ category: 'digestion', message: `Involuntary ${subType} (-${(airLost + gasLost).toFixed(1)}L gas/air).` })
    }
  }

  // ── 2. LOWER GI (Involuntary Farts — gated cleanly behind wasteEngine) ─────
  if (!settings.wasteEngine) {
    state.lowerSlipRisk = 0
  } else {
    const colonGas = (state.colonGasL ?? 0) + (settings.inflationEngine ? state.inflateGasL * 0.45 : 0)
    let lowerRisk = 0
    let lowerTrigger = 'colon gas pressure'

    if (colonGas >= 0.15 || ct.fillPct >= 75) {
      lowerRisk = (colonGas / Math.max(0.9, ct.capacityL * 0.32)) * 52
      if (ct.fillPct >= 60) lowerRisk += (ct.fillPct - 55) * 0.55
      if (ct.consistency === 'soft' || ct.consistency === 'churning') {
        lowerRisk += 14
        lowerTrigger = 'bubbling soft waste'
      }
      if (state.activity === 'active') lowerRisk += 8
      else if (state.activity === 'strenuous') {
        lowerRisk += 16
        lowerTrigger = 'physical strain'
      }
      if (state.sleeping) {
        lowerRisk += 16
        lowerTrigger = 'relaxed while asleep'
      }
      if (climaxedThisTurn) {
        lowerRisk += 26
        lowerTrigger = 'climax contractions'
      }
      if (state.colonClenching) {
        state.holdStrain = Math.round(clamp((state.holdStrain ?? 0) + 20 * Math.max(0.5, elapsedHours), 0, 100))
        if ((state.holdStrain ?? 0) < 75 && lowerRisk < 95) {
          lowerRisk = Math.max(0, lowerRisk - 20)
        }
      }
    }

    state.lowerSlipRisk = Math.round(clamp(lowerRisk, 0, 100))
    const clenchBreak = state.colonClenching && ((state.holdStrain ?? 0) >= 75 || state.lowerSlipRisk >= 95)

    if (state.lowerSlipRisk >= 60) {
      const tellParts = [
        ct.consistency === 'soft' || ct.consistency === 'churning' ? 'soft bubbling' : 'low pressure',
        state.anatomy.plugged ? 'plugged' : state.colonClenching ? `clench straining ${state.holdStrain}%` : 'risky',
      ]
      state.lowerTell = tellParts.join(', ')
    }

    if (state.lowerSlipRisk >= 64 && (colonGas >= 0.15 || ct.fillPct >= 80)) {
      const prob = state.lowerSlipRisk >= 95 || clenchBreak ? 0.95 : (state.lowerSlipRisk - 52) / 62
      if (rng('lower') < prob) {
        const hasHardContents = state.colonRemains.length > 0 || state.colonGear.length > 0
        const rattleTag = hasHardContents ? 'faint bone/item shift inside colon' : ''

        if (state.anatomy.plugged) {
          // Plug synergy: internal bass rumble -> rim whistle -> extreme plug pop!
          if (state.lowerSlipRisk >= 97 || (climaxedThisTurn && state.lowerSlipRisk >= 85)) {
            state.anatomy.plugged = false
            const vented = Number(((state.colonGasL ?? 0) * 0.75).toFixed(2))
            state.colonGasL = Math.max(0, Number(((state.colonGasL ?? 0) - vented).toFixed(2)))
            if (settings.inflationEngine && state.inflateGasL > 0) {
              state.inflateGasL = Number((state.inflateGasL * 0.45).toFixed(2))
            }
            const summary = [
              `${charName}'s plug POPPED out under extreme colon pressure`,
              `trigger: ${lowerTrigger}`,
              `vented ${vented.toFixed(1)}L gas`,
              rattleTag,
              att,
              witnesses.length ? `heard by: ${witnesses.join(', ')}` : '',
            ]
              .filter(Boolean)
              .join(' | ')
            ventSummaries.push(summary)
            events.push({ category: 'digestion', message: 'Extreme colon pressure popped the plug out!' })
          } else if (state.lowerSlipRisk >= 88) {
            const leaked = Number(Math.min(state.colonGasL ?? 0, 0.12).toFixed(2))
            state.colonGasL = Math.max(0, Number(((state.colonGasL ?? 0) - leaked).toFixed(2)))
            state.arousal = Math.round(clamp(state.arousal + 6, 0, 100))
            const summary = [
              `${charName} had a high-pitched rim whistle micro-leak around the plug`,
              `trigger: ${lowerTrigger}`,
              '+6% arousal',
              att,
            ]
              .filter(Boolean)
              .join(' | ')
            ventSummaries.push(summary)
            events.push({ category: 'digestion', message: 'High-pressure rim whistle leaked past the plug (+6% arousal).' })
          } else {
            state.arousal = Math.round(clamp(state.arousal + 10, 0, 100))
            const summary = [
              `${charName}'s plug trapped a deep internal bass rumble`,
              `trigger: ${lowerTrigger}`,
              'vibrating pressure (+10% arousal)',
              rattleTag,
            ]
              .filter(Boolean)
              .join(' | ')
            ventSummaries.push(summary)
            events.push({ category: 'digestion', message: 'Plug trapped a deep vibrating rumble inside (+10% arousal).' })
          }
        } else {
          // Unplugged involuntary fart
          const amplified = clenchBreak || state.lowerSlipRisk >= 88
          const vented = Number(((state.colonGasL ?? 0) * (amplified ? 0.72 : 0.45)).toFixed(2))
          state.colonGasL = Math.max(0, Number(((state.colonGasL ?? 0) - vented).toFixed(2)))
          if (clenchBreak) {
            state.holdStrain = 0
            state.colonClenching = false
          }

          let subType = 'muffled rolling fart'
          let leakNote = ''
          if (ct.consistency === 'firm') {
            subType = amplified
              ? pick(['heavy bassy ripper', 'sharp dry blast'] as const, rng('lSub'))
              : pick(['tight dry squeaker', 'low dry toot'] as const, rng('lSub'))
          } else if (ct.consistency === 'soft' || ct.consistency === 'churning') {
            subType = amplified
              ? pick(['loud bubbling wet blast', 'heavy spluttering ripper'] as const, rng('lSub'))
              : pick(['wet bubbling slip', 'gurgling soft fart'] as const, rng('lSub'))
            if (amplified || clenchBreak) leakNote = 'wet leak risk!'
          } else {
            subType = amplified
              ? pick(['loud rolling ripper', 'deep sustained blast'] as const, rng('lSub'))
              : pick(['muffled rolling fart', 'soft low slip'] as const, rng('lSub'))
          }

          const woke: string[] = []
          if (amplified && state.sleeping && rng('lWakePred') < 0.45) {
            state.sleeping = false
            woke.push(charName)
          }

          const summary = [
            `${charName} let slip an involuntary ${subType} (${amplified ? 'loud' : 'moderate'})`,
            `trigger: ${clenchBreak ? 'clench broke!' : lowerTrigger}`,
            leakNote,
            rattleTag,
            att,
            woke.length ? `woke: ${woke.join(', ')}` : '',
            witnesses.length ? `heard by: ${witnesses.join(', ')}` : '',
          ]
            .filter(Boolean)
            .join(' | ')
          ventSummaries.push(summary)
          events.push({
            category: 'digestion',
            message: `Involuntary ${subType}${clenchBreak ? ' (clench broke!)' : ''}.`,
          })
        }
      }
    }
  }

  if (ventSummaries.length > 0) {
    state.lastVentSummary = ventSummaries.join(' || ')
  }

  return events
}
