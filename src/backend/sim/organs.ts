import { clamp } from '../../shared/defaults.ts'
import type { BioSettings, BioState, OrganItem, TickEvent } from '../../shared/schema'

export interface OrgansStepOutput {
  absorbedVolume: number
  events: TickEvent[]
}

/**
 * Handles optional womb absorption (`unbirthEngine`) and balls conversion (`cockVoreEngine`).
 */
export function runExtraOrgans(
  state: BioState,
  settings: BioSettings,
  elapsedHours: number,
): OrgansStepOutput {
  const events: TickEvent[] = []
  let absorbedVolume = 0
  const remaining: OrganItem[] = []

  for (const item of state.items) {
    if (item.organ === 'womb' && settings.unbirthEngine) {
      const nextProgress = clamp(item.progress + 12 * elapsedHours, 0, 100)
      if (nextProgress >= 100) {
        absorbedVolume += item.volume
        events.push({ category: 'organs', message: `${item.name} was absorbed in the womb.` })
        continue
      }
      remaining.push({ ...item, progress: nextProgress })
      continue
    }

    if (item.organ === 'balls' && settings.cockVoreEngine) {
      const nextProgress = clamp(item.progress + 14 * elapsedHours, 0, 100)
      if (nextProgress >= 100) {
        events.push({ category: 'organs', message: `${item.name} was fully converted in the balls.` })
        remaining.push({
          ...item,
          name: `${item.name} (fluid)`,
          type: 'Fluid',
          progress: 100,
          stamina: 0,
          struggleRate: 0,
        })
        continue
      }
      remaining.push({ ...item, progress: nextProgress })
      continue
    }

    remaining.push(item)
  }

  state.items = remaining
  return { absorbedVolume, events }
}
