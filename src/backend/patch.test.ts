import assert from 'node:assert/strict'
import test from 'node:test'
import { createDefaultState } from '../shared/defaults.ts'
import { applyPatch, extractJsonPatches, normalizePatch } from './patch.ts'

test('extractJsonPatches parses fenced/trailing-comma JSON and strips tag', () => {
  const input =
    'Some great roleplay.\n\n<bio_patch>```json\n{"time":"13:15","add":[{"organ":"stomach","name":"Apple","volume":0.3,}],}\n```</bio_patch>'
  const { patches, cleanedContent } = extractJsonPatches(input)

  assert.equal(cleanedContent, 'Some great roleplay.')
  assert.equal(patches.length, 1)
  assert.equal(patches[0].time, '13:15')
  assert.equal(patches[0].add?.[0].name, 'Apple')
  assert.equal(patches[0].add?.[0].volume, 0.3)
})

test('applyPatch adds, updates, and removes items cleanly without mutating base', () => {
  const base = createDefaultState()
  const patch1 = normalizePatch({
    time: '12:30',
    add: [{ organ: 'stomach', name: 'Slime', type: 'Prey', volume: 1.5, willingness: 'fighting' }],
  })
  assert.ok(patch1)
  const { state: afterAdd } = applyPatch(base, patch1)

  assert.equal(base.items.length, 0) // immutable
  assert.equal(afterAdd.items.length, 1)
  assert.equal(afterAdd.items[0].id, 'i1')

  const patch2 = normalizePatch({
    update: [{ id: 'i1', willingness: 'willing', stamina: 40 }],
  })
  assert.ok(patch2)
  const { state: afterUpdate } = applyPatch(afterAdd, patch2)
  assert.equal(afterUpdate.items[0].willingness, 'willing')
  assert.equal(afterUpdate.items[0].stamina, 40)

  const patch3 = normalizePatch({ remove: ['i1'] })
  assert.ok(patch3)
  const { state: afterRemove } = applyPatch(afterUpdate, patch3)
  assert.equal(afterRemove.items.length, 0)
})

test('normalizePatch handles string numbers, lowercase type, missing volume, and single-object add', () => {
  const patch = normalizePatch({
    add: { organ: 'Stomach', name: 'Rabbit', type: 'prey', weightKg: '4.5kg' },
  })
  assert.ok(patch?.add)
  assert.equal(patch.add[0].organ, 'stomach')
  assert.equal(patch.add[0].type, 'Prey')
  assert.equal(patch.add[0].volume, 4.5)

  const missingVol = normalizePatch({
    add: [{ organ: 'stomach', name: 'Wanderer', type: 'prey' }],
  })
  assert.ok(missingVol?.add)
  assert.equal(missingVol.add[0].volume, 55)
})
