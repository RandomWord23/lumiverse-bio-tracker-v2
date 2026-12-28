import basePrompt from '../prompts/base.txt'
import toolsPrompt from '../prompts/protocol-tools.txt'
import jsonPrompt from '../prompts/protocol-json.txt'
import organsPrompt from '../prompts/organs.txt'
import type { BioSettings, BioState, Organ } from '../shared/schema'

function sumOrgan(state: BioState, organ: Organ): number {
  return state.items
    .filter((i) => i.organ === organ)
    .reduce((acc, i) => acc + i.volume, 0)
}

function formatItems(state: BioState, organ: Organ): string {
  const list = state.items.filter((i) => i.organ === organ)
  if (list.length === 0) return 'none'
  return list
    .map((i) => {
      const extras =
        i.type === 'Prey'
          ? ` ${i.willingness} stam:${Math.round(i.stamina)}%`
          : ''
      return `[${i.id} "${i.name}" ${i.type} ${i.volume.toFixed(1)}L ${Math.round(i.progress)}%${extras}]`
    })
    .join(', ')
}

/**
 * Builds a lean (~180–350 token) state snapshot + protocol instruction.
 * Only active organs and the chosen protocol fragment are included.
 */
export function buildCompactPrompt(state: BioState, settings: BioSettings): string {
  const lines: string[] = [basePrompt.trim()]

  const charName = state.character.name || 'Character'
  lines.push(
    `State (${charName}) | Time: ${state.time} | Wt: ${state.character.weightKg.toFixed(1)}kg | ` +
      `Stomach: ${sumOrgan(state, 'stomach').toFixed(1)}/${state.stomachCapacity.toFixed(1)}L ` +
      `(acid ${Math.round(state.acid)}%, indigestion ${Math.round(state.indigestion)}%, ` +
      `suppressing: ${state.suppressing ? 'yes' : 'no'})`,
  )

  lines.push(`Stomach items: ${formatItems(state, 'stomach')}`)
  lines.push(`Bowels: ${formatItems(state, 'bowels')}`)

  const extraOrgans: string[] = []
  if (settings.unbirthEngine) {
    extraOrgans.push('womb')
    lines.push(
      `Womb (${sumOrgan(state, 'womb').toFixed(1)}/${state.wombCapacity.toFixed(1)}L): ${formatItems(state, 'womb')}`,
    )
  }
  if (settings.cockVoreEngine) {
    extraOrgans.push('balls')
    lines.push(
      `Balls (${sumOrgan(state, 'balls').toFixed(1)}/${state.ballsCapacity.toFixed(1)}L): ${formatItems(state, 'balls')}`,
    )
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
    // auto: advertise tool first, brief JSON fallback in one line
    lines.push(toolsPrompt.trim())
    lines.push('If tool calls are unavailable, emit <bio_patch>{...}</bio_patch> with the same JSON fields instead.')
  }

  return lines.join('\n')
}
