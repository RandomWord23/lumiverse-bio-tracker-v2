import assert from 'node:assert/strict'
import test from 'node:test'
import { createDefaultState } from '../shared/defaults.ts'
import type { StateSnapshot } from '../shared/schema'
import { findSwipeState, recordSnapshot, rollbackDeletedMessage } from './store.ts'

test('recordSnapshot and findSwipeState restore exact swipe or pre-turn baseline', () => {
  const t0 = createDefaultState()
  const t1Swipe0 = { ...createDefaultState(), time: '12:30', turn: 1 }
  const t1Swipe1 = { ...createDefaultState(), time: '13:00', turn: 1 }

  let snaps: StateSnapshot[] = []
  snaps = recordSnapshot(snaps, 'm1', 0, t0, t1Swipe0)
  snaps = recordSnapshot(snaps, 'm1', 1, t0, t1Swipe1)

  assert.equal(findSwipeState(snaps, 'm1', 0)?.time, '12:30')
  assert.equal(findSwipeState(snaps, 'm1', 1)?.time, '13:00')
  // Unrecorded swipe #2 falls back cleanly to pre-turn baseline t0
  assert.equal(findSwipeState(snaps, 'm1', 2)?.time, '12:00')
})

test('rollbackDeletedMessage restores state before deleted message and trims later snapshots', () => {
  const t0 = createDefaultState()
  const t1 = { ...createDefaultState(), time: '13:00', turn: 1 }
  const t2 = { ...createDefaultState(), time: '14:00', turn: 2 }

  let snaps: StateSnapshot[] = []
  snaps = recordSnapshot(snaps, 'm1', 0, t0, t1)
  snaps = recordSnapshot(snaps, 'm2', 0, t1, t2)

  // Deleting m1 rolls all the way back to t0 and drops both m1 and m2
  const res = rollbackDeletedMessage(snaps, 'm1')
  assert.equal(res.restoredState?.time, '12:00')
  assert.equal(res.snapshots.length, 0)
})
