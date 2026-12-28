import assert from 'node:assert/strict'
import test from 'node:test'
import { createDefaultSettings, createDefaultState } from '../../shared/defaults.ts'
import { applyPatch } from '../patch.ts'
import { runTick } from './tick.ts'

test('runTick digests food into bowels and grows weight via absorption', () => {
  const settings = createDefaultSettings()
  const base = createDefaultState()
  const { state: withFood } = applyPatch(base, {
    add: [{ organ: 'stomach', name: 'Steak', type: 'Food', volume: 1.0 }],
  })

  // Jump 8 hours forward — plenty to fully digest 1L of food
  const res = runTick(withFood, '20:00', settings)
  assert.equal(res.elapsedHours, 8)
  assert.ok(res.state.totalDigestedVol >= 1.0)
  assert.ok(res.state.character.weightKg > base.character.weightKg)
  assert.ok(res.events.some((e) => e.category === 'digestion'))
  assert.ok(res.events.some((e) => e.category === 'absorption'))
})

test('runTick runs womb absorption only when unbirthEngine is enabled', () => {
  const base = createDefaultState()
  const { state: withPrey } = applyPatch(base, {
    add: [{ organ: 'womb', name: 'Guest', type: 'Prey', volume: 1.0 }],
  })

  const offSettings = createDefaultSettings()
  offSettings.unbirthEngine = false
  const offRes = runTick(withPrey, '16:00', offSettings)
  assert.equal(offRes.state.items[0].progress, 0)

  const onSettings = createDefaultSettings()
  onSettings.unbirthEngine = true
  const onRes = runTick(withPrey, '16:00', onSettings)
  assert.ok(onRes.state.items[0].progress > 0)
})
