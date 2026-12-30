import { clamp, mixFreshAir, pctToDepth } from '../../shared/defaults.ts'
import { computeBellyTelemetry, computeColonTelemetry, POSTURE_HEIGHTS, POSTURE_LABEL } from '../../shared/telemetry.ts'
import type { BioState, PatchAction, PreyPosture, QueuedAction, TickEvent } from '../../shared/schema'

function tryWakeSleepingPrey(
  state: BioState,
  chance: number,
  actionDesc: string,
  events: TickEvent[],
): void {
  for (const item of state.items) {
    if (item.organ !== 'stomach' || item.type !== 'Prey' || item.lifeState === 'dead' || !item.sleeping) continue
    if (Math.random() < chance) {
      item.sleeping = false
      item.doing = `woken up by ${actionDesc}`
      events.push({ category: 'struggle', message: `${item.name} woke up from ${actionDesc}!` })
    } else {
      events.push({ category: 'struggle', message: `${item.name} stirred faintly in their sleep.` })
    }
  }
}

function tryWakeSleepingPred(
  state: BioState,
  chance: number,
  preyName: string,
  reason: string,
  events: TickEvent[],
): void {
  if (!state.sleeping) return
  if (Math.random() < chance) {
    state.sleeping = false
    events.push({ category: 'struggle', message: `Woken up by ${preyName} ${reason}!` })
  }
}

function runSingleAction(
  state: BioState,
  kind: PatchAction['kind'],
  targetId: string | undefined,
  volume: number | undefined,
  events: TickEvent[],
): void {
  if (kind === 'rub') {
    state.indigestion = clamp(state.indigestion - 16, 0, 100)
    state.gasL = Math.max(0, Number((state.gasL * 0.85).toFixed(2)))
    for (const item of state.items) {
      if (item.organ === 'stomach' && item.type === 'Prey' && item.lifeState !== 'dead') {
        if (item.willingness === 'willing' || item.willingness === 'eager') {
          item.morale = 'Content'
          item.arousal = Math.round(clamp((item.arousal ?? 0) + 14, 0, 100))
        } else {
          item.arousal = Math.round(clamp((item.arousal ?? 0) + 5, 0, 100))
        }
      }
    }
    events.push({ category: 'digestion', message: 'Gentle belly rub settled indigestion and gas.' })
    tryWakeSleepingPrey(state, 0.2, 'the gentle belly rub', events)
    return
  }

  if (kind === 'squeeze') {
    state.acid = clamp(state.acid + 6, 0, 100)
    // Squeezing also forces a bit of slurry down into the small intestine
    let pushedNote = ''
    if (state.slurryL > 0.05) {
      const pushed = state.slurryL < 0.2 ? state.slurryL : Number((state.slurryL * 0.12).toFixed(2))
      state.slurryL = Math.max(0, Number((state.slurryL - pushed).toFixed(2)))
      state.smallIntestineL = Number((state.smallIntestineL + pushed).toFixed(2))
      pushedNote = ` and pushed ${pushed.toFixed(1)}L slurry into the intestines`
    }
    for (const item of state.items) {
      if (item.organ === 'stomach' && item.type === 'Prey' && item.lifeState !== 'dead') {
        item.stamina = clamp(item.stamina - 14, 0, 100)
        item.submersion = clamp(item.submersion + 18, 0, 100)
        item.depthPct = Math.round(clamp((item.depthPct ?? 50) - 18, 5, 95))
        item.depth = pctToDepth(item.depthPct)
        item.arousal = Math.round(clamp((item.arousal ?? 0) + (item.willingness === 'eager' || item.willingness === 'willing' ? 16 : 6), 0, 100))
      }
    }
    events.push({ category: 'struggle', message: `Firm belly squeeze compressed prey${pushedNote}.` })
    tryWakeSleepingPrey(state, 0.65, 'the firm belly squeeze', events)
    return
  }

  if (kind === 'burp') {
    const ventedGas = Number((state.gasL * 0.75).toFixed(2))
    const ventedAir = Number((state.airL * 0.35).toFixed(2))
    state.gasL = Math.max(0, Number((state.gasL - ventedGas).toFixed(2)))
    state.airL = Math.max(0, Number((state.airL - ventedAir).toFixed(2)))
    state.indigestion = clamp(state.indigestion - 8, 0, 100)
    events.push({
      category: 'digestion',
      message: `Relieved ${ventedGas.toFixed(1)}L gas (+${ventedAir.toFixed(1)}L air).`,
    })
    tryWakeSleepingPrey(state, 0.3, 'the loud burp and shift', events)
    return
  }

  if (kind === 'swallowAir') {
    const added = clamp(volume ?? 2.0, 0.5, 10)
    mixFreshAir(state, added)
    events.push({
      category: 'digestion',
      message: `Swallowed ${added.toFixed(1)}L fresh air (oxygen ${Math.round(state.oxygenPct)}%).`,
    })
    return
  }

  if (kind === 'flex') {
    state.acid = clamp(state.acid + 4, 0, 100)
    state.indigestion = clamp(state.indigestion - 6, 0, 100)
    for (const item of state.items) {
      if (item.organ === 'stomach' && item.type === 'Prey' && item.lifeState !== 'dead') {
        item.stamina = clamp(item.stamina - 10, 0, 100)
        item.struggleRate = Number((item.struggleRate * 0.5).toFixed(2))
        item.depthPct = Math.round(clamp((item.depthPct ?? 50) - 22, 5, 95))
        item.depth = pctToDepth(item.depthPct)
        item.doing = 'pinned tightly by flexed stomach walls'
      }
    }
    events.push({ category: 'struggle', message: 'Flexed abs tightly, pinning prey down and restricting movement.' })
    tryWakeSleepingPrey(state, 0.75, 'the tight ab flex', events)
    return
  }

  if (kind === 'crush') {
    // High-risk / high-impact: brutal on prey (stamina, air, submersion), painful/risky for pred (indigestion!)
    state.acid = clamp(state.acid + 10, 0, 100)
    state.indigestion = clamp(state.indigestion + 18, 0, 100)
    const lostAir = Number((state.airL * 0.35).toFixed(2))
    state.airL = Math.max(0, Number((state.airL - lostAir).toFixed(2)))
    state.gasL = Math.max(0, Number((state.gasL * 0.8).toFixed(2)))
    for (const item of state.items) {
      if (item.organ === 'stomach' && item.type === 'Prey' && item.lifeState !== 'dead') {
        item.stamina = clamp(item.stamina - 26, 0, 100)
        item.breath = clamp(item.breath - 18, 0, 100)
        item.submersion = clamp(item.submersion + 28, 0, 100)
        item.depthPct = 8
        item.depth = 'bottom'
        item.doing = 'crushed deep under heavy pressure'
      }
    }
    events.push({
      category: 'struggle',
      message: `Crushed belly hard — forced out ${lostAir.toFixed(1)}L air and drained prey (+18% indigestion).`,
    })
    tryWakeSleepingPrey(state, 0.95, 'the heavy crush', events)
    return
  }

  if (kind === 'passChamber') {
    if ((state.character.stomachCount ?? 1) !== 2) return
    const ch2Name = state.character.stomachNames?.[1] || 'Lower Stomach'
    let movedCount = 0
    for (const item of state.items) {
      if (item.organ === 'stomach' && (item.chamber ?? 0) === 0) {
        item.chamber = 1
        movedCount++
      }
    }
    let movedSlurry = 0
    if (state.slurryL > 0.05) {
      movedSlurry = Number((state.slurryL * 0.45).toFixed(2))
      state.slurryL = Math.max(0, Number((state.slurryL - movedSlurry).toFixed(2)))
      state.slurry2L = Number(((state.slurry2L ?? 0) + movedSlurry).toFixed(2))
    }
    if (movedCount > 0 || movedSlurry > 0) {
      events.push({
        category: 'digestion',
        message: `Pushed ${movedCount > 0 ? `${movedCount} item(s)` : ''}${movedCount > 0 && movedSlurry > 0 ? ' + ' : ''}${movedSlurry > 0 ? `${movedSlurry.toFixed(1)}L slurry` : ''} down into ${ch2Name}.`,
      })
    }
    return
  }

  if (kind === 'expelColon') {
    const ct = computeColonTelemetry(state)
    if (ct.plugged) {
      events.push({
        category: 'digestion',
        message: `Cannot expel — plug is blocking the colon (${ct.totalL.toFixed(1)}L held back)!`,
      })
      return
    }
    const waste = state.colonWasteL
    const remCount = state.colonRemains.length
    const gearCount = state.colonGear.length
    const consLabel = ct.consistencyLabel.toLowerCase()
    state.colonWasteL = 0
    state.colonGasL = 0
    state.colonRemains = []
    state.colonGear = []
    state.colonClenching = false
    state.holdStrain = 0
    state.wasteConsistency = 'normal'
    for (const entry of state.digestedLog) {
      if (entry.fate === 'colon') entry.fate = 'expelled'
    }
    if (waste > 0.01 || remCount > 0 || gearCount > 0) {
      const extras: string[] = []
      if (remCount > 0) extras.push(`${remCount} whole remains`)
      if (gearCount > 0) extras.push(`${gearCount} intact item(s)`)
      events.push({
        category: 'digestion',
        message: `Expelled ${waste.toFixed(1)}L (${consLabel})${extras.length ? ` + ${extras.join(', ')}` : ''} — relieved & lighter.`,
      })
    }
    return
  }

  if (kind === 'secreteNectar') {
    state.acid = clamp(state.acid + 5, 0, 100)
    state.indigestion = clamp(state.indigestion - 10, 0, 100)
    for (const item of state.items) {
      if (item.organ === 'stomach' && item.type === 'Prey' && item.lifeState !== 'dead') {
        item.arousal = Math.round(clamp((item.arousal ?? 0) + 18, 0, 100))
        item.stamina = clamp(item.stamina - 8, 0, 100)
        item.doing = 'dizzied by sweet intoxicating nectar'
      }
    }
    events.push({ category: 'digestion', message: 'Secreted sweet intoxicating nectar inside the pod (+18% prey arousal).' })
    return
  }

  if (kind === 'constrictPod') {
    state.acid = clamp(state.acid + 8, 0, 100)
    for (const item of state.items) {
      if (item.organ === 'stomach' && item.type === 'Prey' && item.lifeState !== 'dead') {
        item.stamina = clamp(item.stamina - 14, 0, 100)
        item.submersion = clamp(item.submersion + 20, 0, 100)
        item.depthPct = Math.round(clamp((item.depthPct ?? 50) - 18, 5, 95))
        item.depth = pctToDepth(item.depthPct)
        item.doing = 'squeezed deep into the enzyme pool by constricting pod walls'
      }
    }
    events.push({ category: 'struggle', message: 'Pod walls constricted tightly, pushing prey deeper into the enzymes.' })
    return
  }

  if (kind === 'formAirBubble') {
    const added = clamp(volume ?? 2.0, 0.5, 8)
    mixFreshAir(state, added)
    for (const item of state.items) {
      if (item.organ === 'stomach' && item.type === 'Prey' && item.lifeState !== 'dead') {
        item.breath = clamp(item.breath + 35, 0, 100)
        item.doing = 'breathing inside a fresh air bubble suspended in the gel'
      }
    }
    events.push({ category: 'digestion', message: `Formed a ${added.toFixed(1)}L air bubble inside the gel (+35% prey breath).` })
    return
  }

  if (kind === 'constrictCoils') {
    state.acid = clamp(state.acid + 6, 0, 100)
    if (state.slurryL > 0.05) {
      const pushed = Number((state.slurryL * 0.15).toFixed(2))
      state.slurryL = Math.max(0, Number((state.slurryL - pushed).toFixed(2)))
      state.smallIntestineL = Number((state.smallIntestineL + pushed).toFixed(2))
    }
    for (const item of state.items) {
      if (item.organ === 'stomach' && item.type === 'Prey' && item.lifeState !== 'dead') {
        item.stamina = clamp(item.stamina - 18, 0, 100)
        item.submersion = clamp(item.submersion + 16, 0, 100)
        item.posture = 'sprawled'
        item.doing = 'compressed lengthwise inside tightening serpentine coils'
      }
    }
    events.push({ category: 'struggle', message: 'Tightened serpentine coils heavily around the bulge.' })
    tryWakeSleepingPrey(state, 0.8, 'tightening coils', events)
    return
  }

  // Prey actions require a live prey item (match by exact ID or case-insensitive name!)
  const needle = targetId?.toLowerCase()
  const prey = needle
    ? state.items.find(
        (i) =>
          i.organ === 'stomach' &&
          i.type === 'Prey' &&
          i.lifeState !== 'dead' &&
          (i.id.toLowerCase() === needle || i.name.toLowerCase() === needle),
      )
    : undefined
  if (!prey) return
  // Taking an intentional action wakes the prey if they were asleep
  prey.sleeping = false

  if (kind === 'thrash') {
    const postureMult = prey.posture === 'curled' || prey.posture === 'folded' ? 0.72 : 1.0
    const power = clamp((prey.stamina / 100) * (prey.zones.legs / 100) * postureMult, 0.15, 1)
    const indGain = Math.round(18 * power * (state.suppressing ? 0.45 : 1))
    state.indigestion = clamp(state.indigestion + indGain, 0, 100)
    prey.stamina = clamp(prey.stamina - 16, 0, 100)
    state.oxygenPct = clamp(state.oxygenPct - 10, 0, 100)
    prey.doing = 'thrashing hard'
    events.push({ category: 'struggle', message: `${prey.name} thrashed violently (+${indGain}% indigestion).` })
    tryWakeSleepingPred(state, 0.85, prey.name, 'thrashing violently', events)
    return
  }

  if (kind === 'pushUp') {
    prey.stamina = clamp(prey.stamina - 12, 0, 100)
    state.oxygenPct = clamp(state.oxygenPct - 6, 0, 100)
    if (!state.suppressing) {
      const gain = prey.pinnedBy ? 9 : 24
      prey.depthPct = Math.round(clamp((prey.depthPct ?? 50) + gain, 5, 95))
      prey.depth = pctToDepth(prey.depthPct)
      prey.doing = prey.pinnedBy ? `struggling to push up under ${prey.pinnedBy}` : 'pushing toward throat'
      events.push({
        category: 'struggle',
        message: `${prey.name} pushed higher (depth ${prey.depthPct}%${prey.pinnedBy ? `, pinned by ${prey.pinnedBy}` : ''}).`,
      })
    } else {
      prey.doing = 'pinned down while pushing'
      events.push({ category: 'struggle', message: `${prey.name} tried to push up, held down by suppression.` })
    }
    tryWakeSleepingPred(state, 0.85, prey.name, 'shoving upward', events)
    return
  }

  if (kind === 'flip') {
    const t = computeBellyTelemetry(state)
    let chance = t.fillPct < 55 ? 0.8 : t.fillPct < 85 ? 0.45 : t.fillPct < 100 ? 0.15 : 0.05
    const limbLeverage = clamp(((prey.zones.legs + (prey.zones.arms ?? 100)) / 200), 0.4, 1)
    chance *= limbLeverage
    if (prey.pinnedBy || state.suppressing) chance *= 0.25
    prey.stamina = clamp(prey.stamina - 16, 0, 100)
    state.indigestion = clamp(state.indigestion + 10, 0, 100)
    if (Math.random() < chance) {
      let nextPosture: PreyPosture
      if (prey.posture === 'inverted' || prey.posture === 'folded' || prey.posture === 'sprawled') {
        nextPosture = t.fillPct >= 55 ? 'curled' : 'crouched'
        prey.entry = 'feet-first'
      } else if (prey.posture === 'curled') {
        nextPosture = t.fillPct < 45 ? 'upright' : 'crouched'
        prey.entry = 'feet-first'
      } else {
        nextPosture = 'curled'
      }
      prey.posture = nextPosture
      const headH = POSTURE_HEIGHTS[nextPosture].head
      prey.headSubmerged = prey.submersion / 100 >= headH + 0.05
      prey.doing = `shifted into ${POSTURE_LABEL[nextPosture].toLowerCase()}`
      events.push({
        category: 'struggle',
        message: `${prey.name} twisted inside with a huge belly lurch into ${POSTURE_LABEL[nextPosture]}!`,
      })
    } else {
      prey.doing = 'wedged too tightly to shift posture'
      events.push({
        category: 'struggle',
        message: `${prey.name} tried to shift posture, but it was too cramped (${Math.round(t.fillPct)}% full).`,
      })
    }
    tryWakeSleepingPred(state, 0.65, prey.name, 'twisting heavily inside', events)
    return
  }

  if (kind === 'pressOut') {
    const armMult = clamp((prey.zones.arms ?? 100) / 100, 0.4, 1)
    prey.stamina = clamp(prey.stamina - 8, 0, 100)
    state.indigestion = clamp(state.indigestion + Math.round(5 * armMult), 0, 100)
    state.arousal = Math.round(clamp(state.arousal + Math.round(6 * armMult), 0, 100))
    prey.doing = 'pressing distinct hand and face outlines against the front belly wall'
    events.push({ category: 'struggle', message: `${prey.name} pressed visibly outward against the belly wall.` })
    tryWakeSleepingPred(state, 0.65, prey.name, 'pressing hard against the belly wall', events)
    return
  }

  if (kind === 'massage') {
    const armMult = clamp((prey.zones.arms ?? 100) / 100, 0.4, 1)
    prey.stamina = clamp(prey.stamina - 6, 0, 100)
    state.indigestion = clamp(state.indigestion - Math.round(10 * armMult), 0, 100)
    state.arousal = Math.round(clamp(state.arousal + Math.round(14 * armMult), 0, 100))
    prey.arousal = Math.round(clamp((prey.arousal ?? 0) + 10, 0, 100))
    prey.doing = 'gently kneading and massaging the warm stomach walls'
    events.push({ category: 'struggle', message: `${prey.name} massaged from inside (-${Math.round(10 * armMult)}% indigestion, +${Math.round(14 * armMult)}% arousal).` })
    tryWakeSleepingPred(state, 0.1, prey.name, 'kneading softly inside', events)
    return
  }

  if (kind === 'masturbate') {
    prey.stamina = clamp(prey.stamina - 8, 0, 100)
    state.arousal = Math.round(clamp(state.arousal + 8, 0, 100))
    prey.arousal = Math.round(clamp((prey.arousal ?? 0) + 32, 0, 100))
    prey.doing = 'masturbating inside the warm, pulsing walls'
    if (prey.arousal >= 100) {
      prey.orgasmCount = (prey.orgasmCount ?? 0) + 1
      prey.arousal = 15
      prey.stamina = clamp(prey.stamina - 12, 0, 100)
      state.arousal = Math.round(clamp(state.arousal + 10, 0, 100))
      events.push({
        category: 'struggle',
        message: `${prey.name} masturbated to climax inside (#${prey.orgasmCount}), trembling against the walls!`,
      })
    } else {
      events.push({ category: 'struggle', message: `${prey.name} is masturbating inside (${prey.arousal}% arousal).` })
    }
    tryWakeSleepingPred(state, 0.35, prey.name, 'squirming rhythmically inside', events)
    return
  }

  if (kind === 'gaspAir') {
    prey.stamina = clamp(prey.stamina - 10, 0, 100)
    if (!state.suppressing) {
      prey.depthPct = Math.round(clamp((prey.depthPct ?? 50) + 12, 5, 95))
      prey.depth = pctToDepth(prey.depthPct)
    }
    if (state.airL > 0.2 && state.oxygenPct > 10) {
      prey.breath = clamp(prey.breath + 22, 0, 100)
      state.oxygenPct = Math.round(clamp(state.oxygenPct - 6, 0, 100))
      prey.doing = 'straining upward to gasp from the air pocket'
      events.push({ category: 'struggle', message: `${prey.name} strained up and gasped for air (+22% breath).` })
    } else {
      prey.doing = 'gasping desperately with almost no air left'
      events.push({ category: 'struggle', message: `${prey.name} gasped for air, but the pocket is nearly spent!` })
    }
    tryWakeSleepingPred(state, 0.45, prey.name, 'straining upward for air', events)
    return
  }

  if (kind === 'tease') {
    prey.stamina = clamp(prey.stamina - 7, 0, 100)
    state.arousal = Math.round(clamp(state.arousal + 16, 0, 100))
    prey.arousal = Math.round(clamp((prey.arousal ?? 0) + 14, 0, 100))
    prey.doing = 'grinding and teasing rhythmically against the sensitive lower walls'
    events.push({ category: 'struggle', message: `${prey.name} teased and ground against the inner walls (+16% arousal).` })
    tryWakeSleepingPred(state, 0.35, prey.name, 'teasing from inside', events)
    return
  }

  if (kind === 'settle') {
    state.indigestion = clamp(state.indigestion - 6, 0, 100)
    prey.arousal = Math.round(clamp((prey.arousal ?? 0) + 12, 0, 100))
    prey.doing = 'settling in calmly'
    prey.morale = 'Content'
    events.push({ category: 'struggle', message: `${prey.name} settled in comfortably.` })
    tryWakeSleepingPred(state, 0.1, prey.name, 'settling in', events)
  }
}

/** Execute all queued UI actions + any inline LLM patch actions, then clear queue. */
export function runActions(
  state: BioState,
  queued: QueuedAction[],
  patchActions: PatchAction[],
): TickEvent[] {
  const events: TickEvent[] = []

  for (const q of queued) {
    runSingleAction(state, q.kind, q.actor === 'pred' ? undefined : q.actor, q.volume, events)
  }
  for (const a of patchActions) {
    runSingleAction(state, a.kind, a.targetId, a.volume, events)
  }

  state.pendingActions = []
  return events
}
