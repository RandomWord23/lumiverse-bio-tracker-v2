import { clockDelta, cloneState } from '../../shared/defaults.ts'
import type { BioSettings, BioState, PatchAction, TickEvent, TickResult } from '../../shared/schema'
import { runActions } from './actions.ts'
import { runGiPipeline, updateSubmersion } from './digestion.ts'
import { runExtraOrgans } from './organs.ts'
import { runStruggleAndVitality } from './struggle.ts'

/**
 * Pure simulation tick runner:
 * 1. Executes any queued UI actions + LLM patch actions
 * 2. Advances the 3-stage GI pipeline (Stomach -> Small Intestine -> Colon)
 * 3. Runs optional Womb / Balls engines
 * 4. Resolves shared air, head submersion, vitality, struggle & regurgitation
 */
export function runTick(
  inputState: BioState,
  newTime: string | null,
  settings: BioSettings,
  patchActions: PatchAction[] = [],
): TickResult {
  const state = cloneState(inputState)
  const events: TickEvent[] = []
  const elapsedHours = newTime ? clockDelta(state.time, newTime) : 0

  if (newTime) state.time = newTime
  state.turn += 1

  // Always execute queued UI actions & inline patch actions even if clock didn't move
  if (state.pendingActions.length > 0 || patchActions.length > 0) {
    events.push(...runActions(state, state.pendingActions, patchActions))
  }

  if (elapsedHours > 0) {
    if (settings.digestionEngine) {
      events.push(...runGiPipeline(state, settings, elapsedHours))
    }

    if (settings.unbirthEngine || settings.cockVoreEngine) {
      events.push(...runExtraOrgans(state, settings, elapsedHours))
    }

    if (settings.struggleEngine) {
      events.push(...runStruggleAndVitality(state, elapsedHours))
    }
  } else {
    updateSubmersion(state)
  }

  if (events.length > 0) {
    state.recentEvents = [
      ...state.recentEvents,
      ...events.map((e) => e.message),
    ].slice(-12)
  }

  return { state, elapsedHours, events }
}
