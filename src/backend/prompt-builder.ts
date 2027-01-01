import basePrompt from '../prompts/base.txt'
import toolsPrompt from '../prompts/protocol-tools.txt'
import jsonPrompt from '../prompts/protocol-json.txt'
import organsPrompt from '../prompts/organs.txt'
import {
  formatEuCup,
  formatPenisSummary,
  normalizeGearZone,
  sortGearItems,
  switchActiveActor,
  usesDirectAbsorption,
} from '../shared/defaults.ts'
import {
  computeBellyTelemetry,
  computeColonTelemetry,
  computeMuffleLabel,
  getSubmergedParts,
  POSTURE_LABEL,
} from '../shared/telemetry.ts'
import type { ActorSlot, BioSettings, BioState, Organ, OrganItem } from '../shared/schema'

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
  if (typeof item.breastSize === 'number' && item.breastSize > 0) {
    profileBits.push(`bust:${formatEuCup(item.breastSize, item.bustShape ?? 'auto').cup}`)
  }
  if (typeof item.hipSize === 'number') profileBits.push(`hips:${item.hipSize}cm`)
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
 * Formats a complete, self-contained state block for any in-scene character
 * (identical detail whether they are the currently selected UI pill or not!).
 */
function formatActorBlock(state: BioState, slot: ActorSlot, settings: BioSettings): string[] {
  const lines: string[] = []
  const c = state.character
  const t = computeBellyTelemetry(state)
  const charName = c.name || (slot.role === 'player' ? 'Player' : slot.id)
  const idTag = slot.role === 'npc' ? ` id:${slot.id}` : ''
  const bodyType = c.bodyType ?? 'humanoid'
  const isDual = (c.stomachCount ?? 1) === 2
  const directAbsorb = usesDirectAbsorption(state)
  const speciesStr = c.species ? `, ${c.species}` : ''
  const archStr = bodyType !== 'humanoid' ? ` [${bodyType}]` : ''
  const sleepStr = state.sleeping ? ' [SLEEPING]' : ''

  // 1. Identity & Measurements
  const idBits: string[] = []
  if (c.gender) idBits.push(c.gender)
  if (c.pronouns) idBits.push(c.pronouns)
  if (c.age) idBits.push(`age ${c.age}`)
  const idMeta = idBits.length > 0 ? ` (${idBits.join(', ')})` : ''
  const heightStr = c.heightCm ? `${c.heightCm}cm, ` : ''
  const humanMeas =
    bodyType === 'humanoid'
      ? ` | Bust: ${formatEuCup(c.breastSize, c.bustShape).full} | Hips: ${c.hipSize}cm`
      : ''
  const penisStr = c.hasPenis ? ` | Penis: ${formatPenisSummary(c)}` : ''

  lines.push(
    `[${charName}${speciesStr}${idTag}${archStr}]${idMeta}${sleepStr} | ${heightStr}${c.weightKg.toFixed(1)}kg${humanMeas}${penisStr} | Activity: ${state.activity} | Mobility: ${t.mobilityPct}% (${t.mobilityLabel})`,
  )

  // 2. Character Appearance (only populated fields; toggleable in Settings)
  if (settings.includeCharacterAppearance !== false) {
    const appBits: string[] = []
    if (c.skinTone) appBits.push(`skin:${c.skinTone}`)
    if (c.hair) appBits.push(`hair:${c.hair}`)
    if (c.eyes) appBits.push(`eyes:${c.eyes}`)
    if (c.build) appBits.push(`build:${c.build}`)
    if (c.features) appBits.push(`features:${c.features}`)
    if (appBits.length > 0) {
      lines.push(`  Appearance: ${appBits.join(' | ')}`)
    }
  }

  // 3. Structured Clothing & Gear
  const worn = Array.isArray(c.wornGear) ? sortGearItems(c.wornGear, 'body') : []
  if (worn.length > 0) {
    lines.push(
      `  Wearing: ${worn.map((g) => `${g.name}(${g.material}/${normalizeGearZone(g.zone)})`).join(', ')}`,
    )
  } else if (c.outfit) {
    lines.push(`  Wearing: ${c.outfit}`)
  }

  // 4. Stomach / Chamber Telemetry
  const chamberLabel = bodyType === 'plant' ? 'Pitcher Pod' : bodyType === 'slime' ? 'Gel Body' : 'Stomach'
  const stomachItems = state.items.filter((i) => i.organ === 'stomach')
  const stomachEmpty =
    stomachItems.length === 0 && t.totalBellyL <= 0.05 && state.indigestion < 1 && !state.suppressing

  if (isDual) {
    const ch0 = computeBellyTelemetry(state, 0)
    const ch1 = computeBellyTelemetry(state, 1)
    const n0 = c.stomachNames?.[0] || 'Upper Stomach'
    const n1 = c.stomachNames?.[1] || 'Lower Stomach'
    lines.push(
      `  ${n0}: ${ch0.totalBellyL}/${ch0.capacityL}L (${Math.round(ch0.fillPct)}%, acid:${Math.round(state.acid)}%) | ${n1}: ${ch1.totalBellyL}/${ch1.capacityL}L (${Math.round(ch1.fillPct)}%, acid:${Math.round(state.acid2 ?? 35)}%) | Temp: ${t.tempC}°C (${t.tempLabel}) | Indigestion: ${Math.round(state.indigestion)}%`,
    )
  } else if (stomachEmpty) {
    lines.push(`  ${chamberLabel}: empty (0.0/${t.capacityL}L) | Acid: ${Math.round(state.acid)}%`)
  } else {
    lines.push(
      `  ${chamberLabel}: ${t.totalBellyL}/${t.capacityL}L (${Math.round(t.fillPct)}%) [solid:${t.solidL}L slurry:${t.slurryL}L gas:${t.gasL}L air:${t.airL}L O2:${Math.round(state.oxygenPct)}%] | Acid: ${Math.round(state.acid)}% (${state.acidPotency}x) | Temp: ${t.tempC}°C (${t.tempLabel}) | Indigestion: ${Math.round(state.indigestion)}% | Suppressing: ${state.suppressing ? 'yes' : 'no'}`,
    )
  }

  if (!stomachEmpty || isDual) {
    lines.push(
      `  ${chamberLabel} Feel: ${t.sizeLabel} | ${t.shape}; ${t.feel}; Sound: ${t.loudnessLabel} (${t.loudnessPct}%)`,
    )
    lines.push(`  ${chamberLabel} items: ${formatOrganList(state, 'stomach', settings.includePreyAppearance)}`)
  }

  // 5. Lower GI (only when active, so empty characters cost 0 extra tokens)
  const smallGearStr =
    state.smallIntestineGear.length > 0
      ? ` + transiting: [${state.smallIntestineGear.map((tg) => `${tg.item.name}(${tg.item.integrity}% @${tg.transitPct}%)`).join(', ')}]`
      : ''
  const colonRemStr =
    state.colonRemains.length > 0
      ? ` + remains: ${state.colonRemains.map((r) => `${r.name} ${r.volume}L${typeof r.transitPct === 'number' ? `@${r.transitPct}%` : ''}`).join(', ')}`
      : ''
  const colonGearStr =
    state.colonGear.length > 0
      ? ` + items: [${state.colonGear.map((g) => `${g.name}(${g.integrity}%)`).join(', ')}]`
      : ''
  const hasLowerGi =
    state.smallIntestineL > 0.05 ||
    state.colonWasteL > 0.05 ||
    state.smallIntestineGear.length > 0 ||
    state.colonRemains.length > 0 ||
    state.colonGear.length > 0 ||
    state.colonClenching ||
    state.anatomy.plugged

  if (directAbsorb) {
    if (colonRemStr || colonGearStr) {
      lines.push(`  Direct Absorption (no colon): ready to eject${colonRemStr}${colonGearStr}`)
    }
  } else if (hasLowerGi) {
    let colonDetail = `Colon ${state.colonWasteL.toFixed(1)}L waste`
    if (settings.wasteEngine) {
      const ct = computeColonTelemetry(state)
      const flags: string[] = []
      if (ct.clenching) flags.push('CLENCHING')
      if (ct.plugged) flags.push('PLUGGED')
      colonDetail = `Colon ${ct.totalL.toFixed(1)}/${ct.capacityL.toFixed(1)}L (${Math.round(ct.fillPct)}% ${ct.urgencyLabel}, ${ct.consistencyLabel})${flags.length ? ` [${flags.join(', ')}]` : ''}`
    }
    lines.push(
      `  GI Flow: SmallInt ${state.smallIntestineL.toFixed(1)}L absorbing${smallGearStr} | ${colonDetail}${colonRemStr}${colonGearStr}`,
    )
  }

  // 6. Optional Extra Organs (Womb / Balls)
  if (settings.unbirthEngine) {
    const wombList = formatOrganList(state, 'womb', settings.includePreyAppearance)
    if (wombList !== 'none') {
      lines.push(`  Womb (cap ${state.wombCapacity}L): ${wombList}`)
    }
  }
  if (settings.cockVoreEngine) {
    const ballsList = formatOrganList(state, 'balls', settings.includePreyAppearance)
    if (ballsList !== 'none' || state.ballsFluidL > 0.05) {
      lines.push(`  Balls (cap ${state.ballsCapacity}L, fluid ${state.ballsFluidL.toFixed(1)}L): ${ballsList}`)
    }
  }

  // 7. Active NSFW modules (0 tokens when inactive)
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
    lines.push(`  Body: ${nsfwBits.join(' | ')}`)
  }

  // 8. Involuntary Venting tells/events (silent on calm turns)
  if (settings.ventEngine) {
    const tells: string[] = []
    if ((state.upperSlipRisk ?? 0) >= 60 && state.upperTell) {
      tells.push(`Upper ${state.upperSlipRisk}% (${state.upperTell})`)
    }
    if (settings.wasteEngine && (state.lowerSlipRisk ?? 0) >= 60 && state.lowerTell) {
      tells.push(`Lower ${state.lowerSlipRisk}% (${state.lowerTell})`)
    }
    if (tells.length > 0) {
      lines.push(`  Gas Tell: ${tells.join(' | ')}`)
    }
    if (state.lastVentSummary) {
      lines.push(`  Vent Event: ${state.lastVentSummary}`)
    }
  }

  return lines
}

/**
 * Builds a complete, lean prompt snapshot for EVERY in-scene character
 * (independent of which UI pill is currently selected!).
 */
export function buildCompactPrompt(state: BioState, settings: BioSettings): string {
  const lines: string[] = [basePrompt.trim(), `Time: ${state.time}`]

  const inSceneActors = state.actors.filter((a) => a.inScene)
  const orderedActors =
    inSceneActors.length > 0
      ? [...inSceneActors].sort((a, b) => (a.role === 'player' ? -1 : b.role === 'player' ? 1 : 0))
      : state.actors.filter((a) => a.id === state.activeActorId)

  for (const slot of orderedActors) {
    const viewState = slot.id === state.activeActorId ? state : switchActiveActor(state, slot.id)
    lines.push(...formatActorBlock(viewState, slot, settings))
  }

  if (state.pendingActions.length > 0) {
    const acts = state.pendingActions.map((a) => `${a.actorName} -> ${a.label}`).join(' | ')
    lines.push(`Pending actions this turn (weave naturally into narration): ${acts}`)
  }

  if (state.recentEvents.length > 0) {
    lines.push(`Recent: ${state.recentEvents.slice(-3).join(' | ')}`)
  }

  const extraOrgans: string[] = []
  if (settings.unbirthEngine) extraOrgans.push('womb')
  if (settings.cockVoreEngine) extraOrgans.push('balls')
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
