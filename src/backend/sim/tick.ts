import { clockDelta, cloneState } from '../../shared/defaults.ts'
import type { BioSettings, BioState, TickEvent, TickResult } from '../../shared/schema'
import { runAbsorption } from './absorption.ts'
import { runDigestion } from './digestion.ts'
import { runExtraOrgans } from './organs.ts'
import { runStruggle } from './struggle.ts'

/**
 * Pure simulation tick runner: advances state from `state.time` to `newTime`
 * across all enabled subsystems and returns the next state + events.
 */
export function runTick(
  inputState: BioState,
  newTime: string | null,
  settings: BioSettings,
): TickResult {
  const state = cloneState(inputState)
  const events: TickEvent[] = []
  const elapsedHours = newTime ? clockDelta(state.time, newTime) : 0

  if (newTime) {
    state.time = newTime
  }
  state.turn += 1

  if (elapsedHours <= 0) {
    return { state, elapsedHours: 0, events }
  }

  let totalDigested = 0

  if (settings.digestionEngine) {
    const dig = runDigestion(state, elapsedHours)
    totalDigested += dig.digestedVolume
    events.push(...dig.events)
  }

  if (settings.unbirthEngine || settings.cockVoreEngine) {
    const org = runExtraOrgans(state, settings, elapsedHours)
    totalDigested += org.absorbedVolume
    events.push(...org.events)
  }

  if (settings.struggleEngine) {
    events.push(...runStruggle(state, elapsedHours))
  }

  if (settings.nutrientAbsorption && totalDigested > 0) {
    events.push(...runAbsorption(state, totalDigested))
  }

  if (events.length > 0) {
    state.recentEvents = [
      ...state.recentEvents,
      ...events.map((e) => e.message),
    ].slice(-10)
  }

  return { state, elapsedHours, events }
}
