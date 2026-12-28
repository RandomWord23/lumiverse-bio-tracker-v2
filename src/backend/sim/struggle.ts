import { clamp } from '../../shared/defaults.ts'
import type { BioState, TickEvent } from '../../shared/schema'

const WILL_FACTOR: Record<string, number> = {
  willing: 0.1,
  reluctant: 0.6,
  fighting: 1.5,
}

/**
 * Resolves live prey struggle inside the stomach:
 * drains prey stamina, updates indigestion, and triggers a vomit/escape
 * event if indigestion reaches 100%.
 */
export function runStruggle(state: BioState, elapsedHours: number): TickEvent[] {
  const events: TickEvent[] = []
  let totalStruggle = 0
  let hasLivePrey = false

  for (const item of state.items) {
    if (item.organ !== 'stomach' || item.type !== 'Prey') {
      if (item.struggleRate !== 0) item.struggleRate = 0
      continue
    }

    hasLivePrey = true
    const will = WILL_FACTOR[item.willingness] ?? 0.6
    const consciousness = clamp(1 - item.progress / 120, 0.1, 1)
    const sizeFactor = clamp(item.volume / Math.max(0.5, state.stomachCapacity * 0.5), 0.3, 2.0)

    // Drain stamina as prey struggles and digests
    const staminaDrain = (10 + 18 * will + state.acid * 0.1) * elapsedHours
    item.stamina = clamp(item.stamina - staminaDrain, 0, 100)

    const stamFactor = clamp(item.stamina / 100, 0.1, 1)
    const rate = Number((12 * will * consciousness * stamFactor * sizeFactor).toFixed(2))
    item.struggleRate = rate
    totalStruggle += rate
  }

  if (hasLivePrey) {
    const suppressionMult = state.suppressing ? 0.45 : 1.0
    const gain = totalStruggle * suppressionMult * elapsedHours
    state.indigestion = clamp(state.indigestion + gain - 6 * elapsedHours, 0, 100)

    if (state.indigestion >= 100) {
      // Strongest fighting prey escapes on vomit
      const escapingIdx = state.items.findIndex(
        (i) => i.organ === 'stomach' && i.type === 'Prey' && i.willingness !== 'willing',
      )
      if (escapingIdx !== -1) {
        const escaped = state.items[escapingIdx]
        state.items.splice(escapingIdx, 1)
        events.push({
          category: 'struggle',
          message: `Indigestion hit 100%! ${escaped.name} was regurgitated and escaped.`,
        })
      } else {
        events.push({
          category: 'struggle',
          message: 'Indigestion hit 100% — severe nausea!',
        })
      }
      state.indigestion = 40
    }
  } else {
    state.indigestion = clamp(state.indigestion - 14 * elapsedHours, 0, 100)
  }

  return events
}
