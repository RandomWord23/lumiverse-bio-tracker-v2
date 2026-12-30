import { clockDelta, cloneState, switchActiveActor, syncActiveActorToRoster } from '../../shared/defaults.ts'
import type { BioSettings, BioState, PatchAction, TickEvent, TickResult } from '../../shared/schema'
import { runActions } from './actions.ts'
import { runGiPipeline, updateSubmersion } from './digestion.ts'
import { runNsfwModules } from './nsfw.ts'
import { runExtraOrgans } from './organs.ts'
import { runStruggleAndVitality } from './struggle.ts'
import { runVenting } from './venting.ts'

function tickSingleActive(
  state: BioState,
  elapsedHours: number,
  settings: BioSettings,
  events: TickEvent[],
  executedKinds: ReadonlySet<PatchAction['kind']>,
): void {
  const prevClimax = state.climaxCount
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
    if (
      settings.arousalEngine ||
      settings.pregnancyEngine ||
      settings.ovipositionEngine ||
      settings.inflationEngine ||
      settings.wasteEngine
    ) {
      events.push(...runNsfwModules(state, settings, elapsedHours))
    }
  } else {
    updateSubmersion(state)
  }
  const climaxedThisTurn = state.climaxCount > prevClimax
  events.push(...runVenting(state, settings, elapsedHours, executedKinds, climaxedThisTurn))
}

/**
 * Pure simulation tick runner:
 * 1. Executes queued UI actions + LLM patch actions on the active actor
 * 2. Advances the active actor's 3-stage GI, extra organs, and vitality
 * 3. Advances any other `inScene` NPCs on the same shared story clock
 */
export function runTick(
  inputState: BioState,
  newTime: string | null,
  settings: BioSettings,
  patchActions: PatchAction[] = [],
): TickResult {
  let state = syncActiveActorToRoster(cloneState(inputState))
  const events: TickEvent[] = []
  const elapsedHours = newTime ? clockDelta(state.time, newTime) : 0

  if (newTime) state.time = newTime
  state.turn += 1

  const primaryId = state.activeActorId
  const actionsByActor = new Map<string, PatchAction[]>()
  for (const a of patchActions) {
    const owner = a.actorId || primaryId
    const list = actionsByActor.get(owner) ?? []
    list.push(a)
    actionsByActor.set(owner, list)
  }

  const primaryPatchActs = actionsByActor.get(primaryId) ?? []
  const primaryExecKinds = new Set<PatchAction['kind']>([
    ...state.pendingActions.map((a) => a.kind),
    ...primaryPatchActs.map((a) => a.kind),
  ])

  if (state.pendingActions.length > 0 || primaryPatchActs.length > 0) {
    events.push(...runActions(state, state.pendingActions, primaryPatchActs))
  }

  // Tick active character
  tickSingleActive(state, elapsedHours, settings, events, primaryExecKinds)
  state = syncActiveActorToRoster(state)

  // Tick any other in-scene NPCs (or NPCs that received targeted actions this turn!)
  if (state.actors.length > 1) {
    const otherIds = state.actors
      .filter(
        (a) =>
          a.id !== primaryId &&
          (actionsByActor.has(a.id) ||
            (elapsedHours > 0 && a.inScene && (a.items.length > 0 || a.slurryL > 0 || (a.slurry2L ?? 0) > 0 || a.smallIntestineL > 0))),
      )
      .map((a) => a.id)

    for (const npcId of otherIds) {
      state = switchActiveActor(state, npcId)
      const npcEvents: TickEvent[] = []
      const npcActs = actionsByActor.get(npcId) ?? []
      const npcExecKinds = new Set<PatchAction['kind']>(npcActs.map((a) => a.kind))
      if (npcActs.length > 0) {
        npcEvents.push(...runActions(state, [], npcActs))
      }
      tickSingleActive(state, elapsedHours, settings, npcEvents, npcExecKinds)
      const npcLabel = state.character.name || npcId
      for (const e of npcEvents) {
        events.push({ category: e.category, message: `[${npcLabel}] ${e.message}` })
      }
      state = syncActiveActorToRoster(state)
    }

    // Restore original active character
    state = switchActiveActor(state, primaryId)
  }

  if (events.length > 0) {
    state.recentEvents = [
      ...state.recentEvents,
      ...events.map((e) => e.message),
    ].slice(-12)
  }

  return { state, elapsedHours, events }
}
