import { clamp } from '../../shared/defaults.ts'
import type { BioState, OrganItem, TickEvent } from '../../shared/schema'

const BASE_RATE_PER_HOUR = 18 // %/hr for normal food at mid acid
const WILL_SPEED: Record<string, number> = {
  willing: 1.25,
  reluctant: 1.0,
  fighting: 0.75,
}

export interface DigestionStepOutput {
  digestedVolume: number
  events: TickEvent[]
}

/**
 * Updates stomach acid, advances digestion progress on stomach items,
 * and moves fully digested items to bowels as waste.
 */
export function runDigestion(state: BioState, elapsedHours: number): DigestionStepOutput {
  const events: TickEvent[] = []
  let digestedVolume = 0

  const stomachItems = state.items.filter((i) => i.organ === 'stomach')
  const stomachVol = stomachItems.reduce((acc, i) => acc + i.volume, 0)
  const fillRatio = state.stomachCapacity > 0 ? stomachVol / state.stomachCapacity : 0

  // Acid rises when full, gently decays toward baseline (25) when empty
  if (stomachItems.length > 0) {
    const rise = (8 + fillRatio * 14) * elapsedHours
    state.acid = clamp(state.acid + rise, 0, 100)
  } else {
    state.acid = clamp(state.acid - 10 * elapsedHours, 20, 100)
  }

  const acidMult = 0.5 + state.acid / 100 // 0.5x..1.5x
  const updated: OrganItem[] = []

  for (const item of state.items) {
    if (item.organ === 'stomach') {
      const typeMult = item.type === 'Drink' ? 1.8 : item.type === 'Prey' ? 0.8 : 1.0
      const willMult = item.type === 'Prey' ? (WILL_SPEED[item.willingness] ?? 1.0) : 1.0
      const delta = BASE_RATE_PER_HOUR * acidMult * typeMult * willMult * elapsedHours
      const nextProgress = clamp(item.progress + delta, 0, 100)

      if (nextProgress >= 100) {
        digestedVolume += item.volume
        if (item.type === 'Drink') {
          events.push({ category: 'digestion', message: `${item.name} fully absorbed.` })
          continue
        }
        updated.push({
          ...item,
          organ: 'bowels',
          name: item.type === 'Prey' ? `${item.name} (remains)` : `${item.name} (waste)`,
          type: 'Waste',
          progress: 0,
          volume: Math.max(0.05, Number((item.volume * 0.25).toFixed(2))),
          stamina: 0,
          struggleRate: 0,
        })
        events.push({
          category: 'digestion',
          message: `${item.name} finished digesting and moved to bowels.`,
        })
      } else {
        updated.push({ ...item, progress: nextProgress })
      }
      continue
    }

    if (item.organ === 'bowels') {
      const transit = 15 * elapsedHours
      const nextProgress = clamp(item.progress + transit, 0, 100)
      if (nextProgress >= 100) {
        events.push({ category: 'digestion', message: `${item.name} passed through bowels.` })
        continue
      }
      updated.push({ ...item, progress: nextProgress })
      continue
    }

    updated.push(item)
  }

  state.items = updated
  return { digestedVolume, events }
}
