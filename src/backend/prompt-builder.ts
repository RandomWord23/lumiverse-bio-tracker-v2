import basePrompt from '../prompts/base.txt'
import toolsPrompt from '../prompts/protocol-tools.txt'
import jsonPrompt from '../prompts/protocol-json.txt'
import organsPrompt from '../prompts/organs.txt'
import { formatEuCup, formatPenisSummary, switchActiveActor, usesDirectAbsorption } from '../shared/defaults.ts'
import {
  computeBellyTelemetry,
  computeColonTelemetry,
  computeMuffleLabel,
  getSubmergedParts,
  POSTURE_LABEL,
} from '../shared/telemetry.ts'
import type { BioSettings, BioState, Organ, OrganItem } from '../shared/schema'

function formatItem(state: BioState, item: OrganItem, includeAppearance: boolean): string {
  if (item.type === 'Object') {
    const health = Math.round(100 - item.progress)
    return `[${item.id} "${item.name}" Object(${item.material ?? 'plastic'}) ${item.volume.toFixed(1)}L health:${health}%]`
  }

  if (item.type !== 'Prey') {
    const eff = item.effect !== 'none' ? ` ${item.effect}` : ''
    return `[${item.id} "${item.name}" ${item.type} ${item.volume.toFixed(1)}L ${Math.round(item.progress)}%${eff}]`
  }

  const gearStr =
    item.gear.length > 0
      ? ` gear:[${item.gear.map((g) => `${g.name}(${g.material}${g.zone === 'internal' ? '/int' : ''} ${g.integrity}%)`).join(', ')}]`
      : ''

  // Ultra-compact once dead
  if (item.lifeState === 'dead') {
    return `[${item.id} "${item.name}" ${item.volume.toFixed(1)}L dead ${Math.round(item.progress)}%${gearStr}]`
  }

  const headFlag = item.headSubmerged ? ' head-under' : ''
  const holdFlag = item.hold ? ' HELD' : ''
  const sleepFlag = item.sleeping ? ' ASLEEP' : ''
  const pinFlag = item.pinnedBy ? ` pinned-under:"${item.pinnedBy}"` : ''
  const orgasmFlag = item.orgasmCount > 0 ? ` orgasms:${item.orgasmCount}` : ''
  const muffle = computeMuffleLabel(state, item)
  const postureName = POSTURE_LABEL[item.posture ?? 'curled'] ?? 'Curled / Fetal'
  const subParts = getSubmergedParts(item)
  const subPartsStr = subParts.length > 0 ? ` submerged:[${subParts.join(',')}]` : ''
  const parts: string[] = [
    `${item.id} "${item.name}" ${item.volume.toFixed(1)}L ${item.lifeState}${sleepFlag} ${Math.round(item.progress)}%`,
    `${postureName} depth:${Math.round(item.depthPct ?? 50)}%${pinFlag} submersion:${item.submersion}%${headFlag}${subPartsStr}${holdFlag}`,
    `head:${item.zones.head}% torso:${item.zones.torso}% arms:${item.zones.arms ?? 100}% pelvis:${item.zones.pelvis ?? 100}% legs:${item.zones.legs}% feet:${item.zones.feet ?? 100}%`,
    `stamina:${Math.round(item.stamina)}% arousal:${Math.round(item.arousal ?? 0)}%${orgasmFlag} ${item.willingness} (${item.morale})`,
    `voice:${muffle}`,
  ]

  const profileBits: string[] = []
  if (item.heightCm) profileBits.push(`${item.heightCm}cm`)
  if (item.build) profileBits.push(item.build)
  if (includeAppearance && item.appearance) profileBits.push(item.appearance)
  if (profileBits.length) parts.push(`desc:${profileBits.join(' ')}`)

  if (item.gear.length > 0) parts.push(gearStr.trim())
  if (item.pose) parts.push(`pose:"${item.pose}"`)
  if (item.doing) parts.push(`doing:"${item.doing}"`)
  if (item.speech && item.lifeState !== 'unconscious') parts.push(`says:"${item.speech}"`)

  return `[${parts.join(' | ')}]`
}

function formatOrganList(state: BioState, organ: Organ, includeAppearance: boolean): string {
  const list = state.items.filter((i) => i.organ === organ)
  if (list.length === 0) return 'none'
  return list.map((i) => formatItem(state, i, includeAppearance)).join(', ')
}

/**
 * Builds a lean, tactile prompt snapshot (~250–450 tokens).
 * Only enabled organs, live prey details, and queued actions are included.
 */
export function buildCompactPrompt(state: BioState, settings: BioSettings): string {
  const t = computeBellyTelemetry(state)
  const lines: string[] = [basePrompt.trim()]

  const charName = state.character.name || 'Character'
  const bodyType = state.character.bodyType ?? 'humanoid'
  const isDual = (state.character.stomachCount ?? 1) === 2
  const directAbsorb = usesDirectAbsorption(state)
  const speciesStr = state.character.species ? ` ${state.character.species}` : ''
  const archStr = bodyType !== 'humanoid' ? ` [${bodyType}]` : ''
  const humanMeas =
    bodyType === 'humanoid'
      ? ` | Bust: ${formatEuCup(state.character.breastSize, state.character.bustShape).full} | Hips: ${state.character.hipSize}cm`
      : ''
  const penisStr = state.character.hasPenis ? ` | Penis: ${formatPenisSummary(state.character)}` : ''
  const wornStr =
    Array.isArray(state.character.wornGear) && state.character.wornGear.length > 0
      ? ` | Wearing: ${state.character.wornGear.map((g) => `${g.name}(${g.material})`).join(', ')}`
      : ''
  const sleepStateStr = state.sleeping ? ' [SLEEPING]' : ''
  lines.push(
    `State (${charName}${speciesStr}${archStr})${sleepStateStr} | Time: ${state.time} | Weight: ${state.character.weightKg.toFixed(1)}kg${humanMeas}${penisStr}${wornStr} | Activity: ${state.activity} | Mobility: ${t.mobilityPct}% (${t.mobilityLabel})`,
  )
  const chamberLabel = bodyType === 'plant' ? 'Pitcher Pod' : bodyType === 'slime' ? 'Gel Body' : 'Stomach'
  if (isDual) {
    const ch0 = computeBellyTelemetry(state, 0)
    const ch1 = computeBellyTelemetry(state, 1)
    const n0 = state.character.stomachNames?.[0] || 'Upper Stomach'
    const n1 = state.character.stomachNames?.[1] || 'Lower Stomach'
    lines.push(
      `${n0}: ${ch0.totalBellyL}/${ch0.capacityL}L (${Math.round(ch0.fillPct)}%, acid:${Math.round(state.acid)}%) | ${n1}: ${ch1.totalBellyL}/${ch1.capacityL}L (${Math.round(ch1.fillPct)}%, acid:${Math.round(state.acid2 ?? 35)}%) | Temp: ${t.tempC}°C (${t.tempLabel}) | Indigestion: ${Math.round(state.indigestion)}%`,
    )
  } else {
    lines.push(
      `${chamberLabel}: ${t.totalBellyL}/${t.capacityL}L (${Math.round(t.fillPct)}%) [solid:${t.solidL}L slurry:${t.slurryL}L gas:${t.gasL}L air:${t.airL}L O2:${Math.round(state.oxygenPct)}%] | Acid: ${Math.round(state.acid)}% (${state.acidPotency}x) | Temp: ${t.tempC}°C (${t.tempLabel}) | Indigestion: ${Math.round(state.indigestion)}% | Suppressing: ${state.suppressing ? 'yes' : 'no'}`,
    )
  }
  lines.push(
    `${chamberLabel} Feel: ${t.sizeLabel} | ${t.shape}; ${t.feel}; Sound: ${t.loudnessLabel} (${t.loudnessPct}%)`,
  )
  lines.push(`${chamberLabel} items: ${formatOrganList(state, 'stomach', settings.includePreyAppearance)}`)

  const smallGearStr =
    state.smallIntestineGear.length > 0
      ? ` + transiting: [${state.smallIntestineGear.map((t) => `${t.item.name}(${t.item.integrity}% @${t.transitPct}%)`).join(', ')}]`
      : ''
  const colonRemStr =
    state.colonRemains.length > 0
      ? ` + remains: ${state.colonRemains.map((r) => `${r.name} ${r.volume}L${typeof r.transitPct === 'number' ? `@${r.transitPct}%` : ''}`).join(', ')}`
      : ''
  const colonGearStr =
    state.colonGear.length > 0
      ? ` + items: [${state.colonGear.map((g) => `${g.name}(${g.integrity}%)`).join(', ')}]`
      : ''
  if (directAbsorb) {
    if (colonRemStr || colonGearStr) {
      lines.push(`Direct Absorption (no colon): ready to eject${colonRemStr}${colonGearStr}`)
    }
  } else {
    let colonDetail = `Colon ${state.colonWasteL.toFixed(1)}L waste`
    if (settings.wasteEngine) {
      const ct = computeColonTelemetry(state)
      const flags: string[] = []
      if (ct.clenching) flags.push('CLENCHING')
      if (ct.plugged) flags.push('PLUGGED')
      colonDetail = `Colon ${ct.totalL.toFixed(1)}/${ct.capacityL.toFixed(1)}L (${Math.round(ct.fillPct)}% ${ct.urgencyLabel}, ${ct.consistencyLabel})${flags.length ? ` [${flags.join(', ')}]` : ''}`
    }
    lines.push(
      `GI Flow: SmallInt ${state.smallIntestineL.toFixed(1)}L absorbing${smallGearStr} | ${colonDetail}${colonRemStr}${colonGearStr}`,
    )
  }

  const extraOrgans: string[] = []
  if (settings.unbirthEngine) {
    extraOrgans.push('womb')
    lines.push(`Womb (cap ${state.wombCapacity}L): ${formatOrganList(state, 'womb', settings.includePreyAppearance)}`)
  }
  if (settings.cockVoreEngine) {
    extraOrgans.push('balls')
    lines.push(
      `Balls (cap ${state.ballsCapacity}L, fluid ${state.ballsFluidL.toFixed(1)}L): ${formatOrganList(state, 'balls', settings.includePreyAppearance)}`,
    )
  }

  // Compact lines ONLY for enabled & active NSFW modules (0 tokens when off!)
  const nsfwBits: string[] = []
  if (settings.arousalEngine && (state.arousal > 0 || state.edgeLock)) {
    nsfwBits.push(
      `Arousal:${Math.round(state.arousal)}%${state.edgeLock ? ' [EDGE LOCK — do NOT climax yet]' : ''}`,
    )
  }
  if (settings.pregnancyEngine && state.pregnant) {
    nsfwBits.push(`Pregnant(${state.pregCount}): ${Math.round(state.pregProgress)}% term (${state.pregFluidL.toFixed(1)}L)`)
  }
  if (settings.ovipositionEngine && state.eggs && state.eggs.count > 0) {
    nsfwBits.push(`Eggs: ${state.eggs.count}×${state.eggs.unitVolumeL}L (${state.eggs.shell}, ${Math.round(state.eggs.incubatingPct)}%)`)
  }
  if (settings.inflationEngine && (state.inflateGasL > 0 || state.inflateLiquidL > 0)) {
    nsfwBits.push(
      `Inflation: gas:${state.inflateGasL.toFixed(1)}L liq:${state.inflateLiquidL.toFixed(1)}L pressure:${state.inflatePressure}%${state.anatomy.plugged ? ' PLUGGED' : ''}`,
    )
  }
  if (nsfwBits.length > 0) {
    lines.push(nsfwBits.join(' | '))
  }

  // Involuntary Venting (silent on calm turns; 1 lean line only when high risk or triggered)
  if (settings.ventEngine) {
    const tells: string[] = []
    if ((state.upperSlipRisk ?? 0) >= 60 && state.upperTell) {
      tells.push(`Upper ${state.upperSlipRisk}% (${state.upperTell})`)
    }
    if (settings.wasteEngine && (state.lowerSlipRisk ?? 0) >= 60 && state.lowerTell) {
      tells.push(`Lower ${state.lowerSlipRisk}% (${state.lowerTell})`)
    }
    if (tells.length > 0) {
      lines.push(`Gas Tell: ${tells.join(' | ')}`)
    }
    if (state.lastVentSummary) {
      lines.push(`Vent Event: ${state.lastVentSummary}`)
    }
  }

  // Compact lines for other in-scene characters (and full detail in 3rd-person when active slot is off-screen!)
  const activeSlot = state.actors.find((a) => a.id === state.activeActorId)
  const otherNpcs = state.actors.filter((a) => a.id !== state.activeActorId && a.inScene)
  if (activeSlot && !activeSlot.inScene && otherNpcs.length > 0) {
    // Active character (e.g. "You") is off-screen: clear empty active lines & emit crisp blocks for each in-scene character
    lines.length = 1 // keep basePrompt
    lines.push(`Time: ${state.time} (3rd-person / active player slot is off-screen)`)
    for (const npc of otherNpcs) {
      const npcView = switchActiveActor(state, npc.id)
      const nt = computeBellyTelemetry(npcView)
      const itemSummary = formatOrganList(npcView, 'stomach', settings.includePreyAppearance)
      const ventNote = npcView.lastVentSummary ? ` | Vent: ${npcView.lastVentSummary}` : ''
      lines.push(
        `- ${npc.character.name || npc.id} (id:${npc.id}): ${nt.sizeLabel} ${nt.totalBellyL}/${nt.capacityL}L | Acid:${Math.round(npcView.acid)}% Ind:${Math.round(npcView.indigestion)}% Temp:${nt.tempC}°C | Items: ${itemSummary}${ventNote}`,
      )
    }
  } else if (otherNpcs.length > 0) {
    const npcLines = otherNpcs.map((npc) => {
      const npcView = switchActiveActor(state, npc.id)
      const nt = computeBellyTelemetry(npcView)
      const itemSummary = formatOrganList(npcView, 'stomach', false)
      const ventNote = npcView.lastVentSummary ? ` | Vent: ${npcView.lastVentSummary}` : ''
      return `- ${npc.character.name || npc.id} (id:${npc.id}): ${nt.sizeLabel} ${nt.totalBellyL}/${nt.capacityL}L | Acid:${Math.round(npcView.acid)}% Ind:${Math.round(npcView.indigestion)}% | Items: ${itemSummary}${ventNote}`
    })
    lines.push(`Other in-scene characters:\n${npcLines.join('\n')}`)
  }

  if (state.pendingActions.length > 0) {
    const acts = state.pendingActions.map((a) => `${a.actorName} -> ${a.label}`).join(' | ')
    lines.push(`Pending actions this turn (weave naturally into narration): ${acts}`)
  }

  if (state.recentEvents.length > 0) {
    lines.push(`Recent: ${state.recentEvents.slice(-3).join(' | ')}`)
  }

  if (extraOrgans.length > 0) {
    lines.push(organsPrompt.trim().replace('{{ORGANS}}', extraOrgans.join(', ')))
  }

  if (settings.protocol === 'tools') {
    lines.push(toolsPrompt.trim())
  } else if (settings.protocol === 'json') {
    lines.push(jsonPrompt.trim())
  } else {
    lines.push(toolsPrompt.trim())
    lines.push('If tool calls are unavailable, emit <bio_patch>{...}</bio_patch> with the same JSON fields instead.')
  }

  return lines.join('\n')
}
