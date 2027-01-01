import assert from 'node:assert/strict'
import test from 'node:test'
import {
  addNpcActor,
  createDefaultSettings,
  createDefaultState,
  formatEuCup,
  getStomachCapacity,
  mixFreshAir,
  switchActiveActor,
} from '../../shared/defaults.ts'
import { resolveSkinPalette } from '../../shared/skin-tones.ts'
import { computeBellyTelemetry, computeColonTelemetry } from '../../shared/telemetry.ts'
import { applyPatch } from '../patch.ts'
import { runTick } from './tick.ts'

test('3-stage GI pipeline liquefies into slurry, drains to small intestine, and grows weight at ~5%', () => {
  const settings = createDefaultSettings()
  const base = createDefaultState() // 60kg -> 72L stomach
  assert.equal(getStomachCapacity(base), 72)

  const { state: withMeal } = applyPatch(base, {
    add: [{ organ: 'stomach', name: 'Roast', type: 'Food', weightKg: 20 }],
  })

  // Step 1: 3 hours -> slurry pools in BOTH the stomach AND the small intestine coils
  const mid = runTick(withMeal, '15:00', settings)
  assert.equal(mid.elapsedHours, 3)
  assert.ok(mid.state.slurryL > 0, 'slurry should pool in the stomach instead of draining instantly')
  assert.ok(mid.state.smallIntestineL > 0, 'slurry should pool in the small intestine instead of flushing instantly')

  // Step 2: another 6 hours -> fully absorbed, realistic ~5% retention (~1kg on 20L), colon waste present
  const end = runTick(mid.state, '21:00', settings)
  assert.ok(end.state.character.weightKg > base.character.weightKg)
  assert.ok(end.state.character.weightKg < base.character.weightKg + 2.5) // realistic low gain!
  assert.ok(end.state.colonWasteL > 0)
})

test('mobility penalty only kicks in strictly above 100% stomach capacity', () => {
  const base = createDefaultState() // 72L cap, 2L air
  const { state: under } = applyPatch(base, {
    add: [{ organ: 'stomach', name: 'Guest', type: 'Prey', weightKg: 60 }],
  })
  assert.equal(computeBellyTelemetry(under).mobilityPct, 100)

  const { state: over } = applyPatch(under, {
    add: [{ organ: 'stomach', name: 'Extra', type: 'Food', weightKg: 25 }],
  })
  const t = computeBellyTelemetry(over)
  assert.ok(t.fillPct > 100)
  assert.ok(t.mobilityPct < 100)
})

test('alcohol speeds up digestion and queued actions execute & clear on tick', () => {
  const settings = createDefaultSettings()
  const base = createDefaultState()

  const { state: plain } = applyPatch(base, {
    add: [{ organ: 'stomach', name: 'Steak', type: 'Food', weightKg: 10 }],
  })
  const { state: withAlcohol } = applyPatch(plain, {
    add: [{ organ: 'stomach', name: 'Wine', type: 'Drink', volume: 1, effect: 'alcohol' }],
  })

  const plainRes = runTick(plain, '14:00', settings)
  const alcRes = runTick(withAlcohol, '14:00', settings)
  assert.ok(alcRes.state.alcoholBoost > 0)
  assert.ok(alcRes.state.items[0].progress > plainRes.state.items[0].progress)

  // Queued swallowAir + burp actions execute and clear pendingActions
  const withQueued = {
    ...alcRes.state,
    pendingActions: [
      { id: 'q1', actor: 'pred' as const, actorName: 'Pred', kind: 'swallowAir' as const, label: '+Air', volume: 3 },
    ],
  }
  const afterQueue = runTick(withQueued, null, settings)
  assert.equal(afterQueue.state.pendingActions.length, 0)
  assert.ok(afterQueue.state.airL > alcRes.state.airL)
})

test('head-first prey submerges earlier and transitions through vitality states', () => {
  const settings = createDefaultSettings()
  const base = createDefaultState()
  base.acid = 70
  base.slurryL = 20

  const { state: withPrey } = applyPatch(base, {
    add: [
      {
        organ: 'stomach',
        name: 'Fox',
        type: 'Prey',
        weightKg: 40,
        entry: 'head-first',
        depth: 'bottom',
        pose: 'curled tight',
        speech: 'Hey!',
      },
    ],
  })

  // 1 hour submerged head-first -> expires, clears speech & stamina
  const res = runTick(withPrey, '13:00', settings)
  const fox = res.state.items[0]
  assert.equal(fox.headSubmerged, true)
  assert.equal(fox.lifeState, 'dead')
  assert.equal(fox.stamina, 0)
  assert.equal(fox.speech, undefined)
})

test('womb absorption only runs when unbirthEngine is enabled', () => {
  const base = createDefaultState()
  const { state: withPrey } = applyPatch(base, {
    add: [{ organ: 'womb', name: 'Guest', type: 'Prey', volume: 10 }],
  })

  const offSettings = createDefaultSettings()
  offSettings.unbirthEngine = false
  assert.equal(runTick(withPrey, '16:00', offSettings).state.items[0].progress, 0)

  const onSettings = createDefaultSettings()
  onSettings.unbirthEngine = true
  assert.ok(runTick(withPrey, '16:00', onSettings).state.items[0].progress > 0)
})

test('individual gear degrades only in stomach, detaches at 100%, and transits intestines with locked health', () => {
  const settings = createDefaultSettings()
  settings.digestionSpeed = 2.0
  const base = createDefaultState()
  base.acid = 85

  const { state: withGearedPrey } = applyPatch(base, {
    add: [
      {
        organ: 'stomach',
        name: 'Scout',
        type: 'Prey',
        weightKg: 40,
        gear: [
          { name: 'Cotton Shirt', material: 'cloth', zone: 'torso' },
          { name: 'Silicone Toy', material: 'silicone', zone: 'internal' },
          { name: 'Silver Ring', material: 'metal', zone: 'accessory' },
        ],
      },
    ],
  })

  // Step 1: 6h -> prey fully liquefied, cloth dissolved, silicone + ring detached into smallIntestineGear
  const afterStomach = runTick(withGearedPrey, '18:00', settings)
  assert.equal(afterStomach.state.items.length, 0)
  const transiting = afterStomach.state.smallIntestineGear
  assert.ok(transiting.some((t) => t.item.name === 'Silicone Toy' && t.item.integrity === 100))
  assert.ok(transiting.some((t) => t.item.name === 'Silver Ring' && t.item.integrity >= 95))
  assert.ok(!transiting.some((t) => t.item.name === 'Cotton Shirt')) // cloth dissolved in stomach!

  const ringHpBeforeTransit = transiting.find((t) => t.item.name === 'Silver Ring')!.item.integrity

  // Step 2: 5h later -> items reach colon with ZERO further health loss in intestines!
  const afterTransit = runTick(afterStomach.state, '23:00', settings)
  assert.equal(afterTransit.state.smallIntestineGear.length, 0)
  const colonRing = afterTransit.state.colonGear.find((g) => g.name === 'Silver Ring')
  const colonToy = afterTransit.state.colonGear.find((g) => g.name === 'Silicone Toy')
  assert.ok(colonRing)
  assert.equal(colonRing.integrity, ringHpBeforeTransit)
  assert.equal(colonToy?.integrity, 100)
})

test('multi-character NPC roster supports independent stomachs, actor targeting, and skin palettes', () => {
  const settings = createDefaultSettings()
  let st = createDefaultState()
  st.character.name = 'Player'
  st = addNpcActor(st, 'Mira')
  // Switch back to Player
  st = switchActiveActor(st, 'player')
  assert.equal(st.activeActorId, 'player')

  // LLM targets Mira by name while Player is active
  const { state: patched } = applyPatch(st, {
    actor: 'Mira',
    add: [{ organ: 'stomach', name: 'Cake', type: 'Food', weightKg: 10 }],
  })
  assert.equal(patched.activeActorId, 'player')
  assert.equal(patched.items.length, 0) // Player stomach still empty

  // Tick advances Mira in-scene automatically!
  const ticked = runTick(patched, '15:00', settings)
  const miraView = switchActiveActor(ticked.state, ticked.state.actors.find((a) => a.character.name === 'Mira')!.id)
  assert.ok(miraView.slurryL > 0 || miraView.totalDigestedVol > 0)

  // Skin palette resolver works for presets and custom hex
  assert.equal(resolveSkinPalette('warm').length, 5)
  assert.equal(resolveSkinPalette('custom', '#88aacc').length, 5)

  // EU cup formatter produces clear visual labels with +/- sub-steps
  assert.equal(formatEuCup(0).cup, 'Flat')
  assert.equal(formatEuCup(0.5).cup, 'AA')
  assert.equal(formatEuCup(2).cup, 'B')
  assert.equal(formatEuCup(2.35).cup, 'B+')
  assert.equal(formatEuCup(2.75).cup, 'C-')
  assert.equal(formatEuCup(3).cup, 'C')
})

test('LLM bio_patch can auto-create a new NPC and populate their character sheet', () => {
  const base = createDefaultState()
  const { state: next } = applyPatch(base, {
    actor: 'Lyra',
    inScene: true,
    character: {
      name: 'Lyra',
      species: 'Elf',
      skinTone: 'fair',
      breastSize: 3.5,
      bustShape: 'natural',
      weightKg: 54,
    },
  })
  assert.equal(next.activeActorId, 'player') // active tab doesn't hijack player
  const lyra = next.actors.find((a) => a.character.name === 'Lyra')
  assert.ok(lyra)
  assert.equal(lyra.character.species, 'Elf')
  assert.equal(lyra.character.skinTone, 'fair')
  assert.equal(lyra.character.weightKg, 54)
})

test('mixFreshAir computes volume-weighted oxygen dilution', () => {
  const st = createDefaultState()
  st.airL = 4
  st.oxygenPct = 10
  mixFreshAir(st, 2)
  assert.equal(st.airL, 6)
  assert.equal(st.oxygenPct, 40) // (4*10 + 2*100) / 6 = 40%
})

test('wasteEngine tracks colon capacity, urgency tiers, consistency, clenching, and plug-blocked expel', () => {
  const settings = createDefaultSettings()
  settings.wasteEngine = true
  const st = createDefaultState() // 60kg -> 7.2L colon cap
  st.colonWasteL = 7.5
  st.wasteConsistency = 'churning'
  st.colonClenching = true

  const ct = computeColonTelemetry(st)
  assert.equal(ct.capacityL, 7.2)
  assert.ok(ct.fillPct >= 100)
  assert.equal(ct.urgencyLabel, 'Desperate / Overfull')
  assert.equal(ct.consistencyLabel, 'Soft & Churning')

  // Plug blocks expulsion
  st.anatomy.plugged = true
  st.pendingActions = [{ id: 'q1', actor: 'pred', actorName: 'Pred', kind: 'expelColon', label: 'Expel' }]
  const blocked = runTick(st, null, settings)
  assert.equal(blocked.state.colonWasteL, 7.5)
  assert.ok(blocked.events.some((e) => e.message.includes('plug is blocking')))

  // Unplugging allows expulsion and resets clenching/consistency
  blocked.state.anatomy.plugged = false
  blocked.state.pendingActions = [{ id: 'q2', actor: 'pred', actorName: 'Pred', kind: 'expelColon', label: 'Expel' }]
  const expelled = runTick(blocked.state, null, settings)
  assert.equal(expelled.state.colonWasteL, 0)
  assert.equal(expelled.state.colonClenching, false)
  assert.equal(expelled.state.wasteConsistency, 'normal')
})

test('continuous depth stacking, internal temp, prey arousal/orgasms, bone groups, and digestedLog work end-to-end', () => {
  const settings = createDefaultSettings()
  settings.digestionSpeed = 2.0
  const base = createDefaultState()
  base.acid = 80

  const { state: twoPrey } = applyPatch(base, {
    add: [
      {
        organ: 'stomach',
        name: 'Robin',
        type: 'Prey',
        weightKg: 45,
        willingness: 'eager',
        entry: 'feet-first',
        speech: 'So warm in here...',
      },
      {
        organ: 'stomach',
        name: 'Kestrel',
        type: 'Prey',
        weightKg: 40,
        willingness: 'willing',
        entry: 'feet-first',
      },
    ],
  })

  // Step 1: 1h -> Robin is pinned under Kestrel, temp rises, eager prey builds arousal
  const after1h = runTick(twoPrey, '13:00', settings)
  const robin1 = after1h.state.items.find((i) => i.name === 'Robin')
  assert.ok(robin1)
  assert.equal(robin1.pinnedBy, 'Kestrel')
  assert.ok(after1h.state.tempC > 37.0)
  assert.ok(robin1.arousal > 0 || robin1.orgasmCount > 0)

  // Step 2: 6h later -> liquefied into 3 staggered whole bone groups + permanent digestedLog with lastWords!
  const after7h = runTick(after1h.state, '19:00', settings)
  const robinLog = after7h.state.digestedLog.find((d) => d.name === 'Robin')
  assert.ok(robinLog)
  assert.equal(robinLog.lastWords, 'So warm in here...')
  assert.ok(after7h.state.colonRemains.some((r) => r.boneGroup === 'skull'))
  assert.ok(after7h.state.colonRemains.some((r) => r.boneGroup === 'ribcage'))
  assert.ok(after7h.state.colonRemains.some((r) => r.boneGroup === 'limbs'))
})

test('new prey interactions (masturbate, massage, flip) and pred/prey sleep auto-wake work cleanly', () => {
  const settings = createDefaultSettings()
  const base = createDefaultState()
  const { state: withPrey } = applyPatch(base, {
    sleeping: true,
    add: [{ organ: 'stomach', name: 'Pip', type: 'Prey', weightKg: 20, willingness: 'willing', entry: 'head-first' }],
  })
  assert.equal(withPrey.sleeping, true)
  const preyId = withPrey.items[0].id
  withPrey.items[0].arousal = 75

  // Masturbate triggers climax (+1 orgasm, +pred arousal ripple)
  withPrey.pendingActions = [
    { id: 'q1', actor: preyId, actorName: 'Pip', kind: 'masturbate', label: 'Masturbate' },
    { id: 'q2', actor: preyId, actorName: 'Pip', kind: 'massage', label: 'Massage' },
  ]
  const res = runTick(withPrey, null, settings)
  assert.equal(res.state.items[0].orgasmCount, 1)
  assert.ok(res.state.arousal >= 25)

  // High indigestion automatically wakes sleeping pred
  res.state.sleeping = true
  res.state.indigestion = 90
  const woke = runTick(res.state, '12:30', settings)
  assert.equal(woke.state.sleeping, false)
})

test('6-part body zones wear according to stomach posture heights', () => {
  const settings = createDefaultSettings()
  const base = createDefaultState()
  base.acid = 70
  const { state: foldedState } = applyPatch(base, {
    add: [{ organ: 'stomach', name: 'Aya', type: 'Prey', weightKg: 40, posture: 'folded', willingness: 'willing' }],
  })
  const after2h = runTick(foldedState, '14:00', settings)
  const aya = after2h.state.items[0]
  assert.ok(aya)
  // In folded/jackknifed posture, pelvis sits lowest in acid while head & feet stay higher
  assert.ok(aya.zones.pelvis < aya.zones.head)
  assert.ok(aya.zones.pelvis < aya.zones.feet)
})

test('batched bio_patch actors array creates and populates multiple preds in a single call', () => {
  const base = createDefaultState()
  const { state: next } = applyPatch(base, {
    time: '13:00',
    actors: [
      {
        actor: 'Vex',
        inScene: true,
        add: [{ organ: 'stomach', name: 'Scout', type: 'Prey', weightKg: 50 }],
      },
      {
        actor: 'Kira',
        inScene: true,
        add: [{ organ: 'stomach', name: 'Bard', type: 'Prey', weightKg: 55 }],
      },
    ],
  })
  const vex = next.actors.find((a) => a.character.name === 'Vex')
  const kira = next.actors.find((a) => a.character.name === 'Kira')
  assert.ok(vex)
  assert.ok(kira)
  assert.equal(vex.items.length, 1)
  assert.equal(vex.items[0].name, 'Scout')
  assert.equal(kira.items.length, 1)
  assert.equal(kira.items[0].name, 'Bard')
})

test('ventEngine deterministically handles tight-headspace burps, air drain, and plug synergy', () => {
  const settings = createDefaultSettings()
  settings.ventEngine = true
  settings.wasteEngine = true

  // 1. Calm empty stomach -> 0 risk, no vent event
  const calm = runTick(createDefaultState(), '12:30', settings)
  assert.equal(calm.state.upperSlipRisk, 0)
  assert.equal(calm.state.lastVentSummary, undefined)

  // 2. Tight headspace (overfull stomach + gas + air) -> deterministic burp drains airL
  const full = createDefaultState()
  full.slurryL = 74
  full.gasL = 4.0
  full.airL = 2.0
  const r1 = runTick(full, '12:30', settings)
  const r2 = runTick(full, '12:30', settings)
  assert.ok(r1.state.upperSlipRisk >= 80)
  assert.ok(r1.state.airL < 2.0, 'involuntary burp should drain trapped airL')
  assert.equal(r1.state.lastVentSummary, r2.state.lastVentSummary, 'vent RNG should be deterministic by default')

  // 3. Extreme plugged colon pressure -> plug pops out!
  const plugged = createDefaultState()
  plugged.colonWasteL = 7.5
  plugged.colonGasL = 2.8
  plugged.wasteConsistency = 'churning'
  plugged.anatomy.plugged = true
  const popRes = runTick(plugged, '12:30', settings)
  assert.ok(popRes.state.lowerSlipRisk >= 97)
  assert.equal(popRes.state.anatomy.plugged, false)
})

test('plant direct absorption skips colon waste and centaur dual-stomach hands off prey from Upper to Lower', () => {
  const settings = createDefaultSettings()

  // 1. Plant pitcher pod absorbs directly without creating colon waste
  const plant = createDefaultState()
  plant.character.bodyType = 'plant'
  plant.character.species = 'Pitcher Plant'
  plant.slurryL = 20
  const plantTick = runTick(plant, '15:00', settings)
  assert.ok(plantTick.state.slurryL < 20)
  assert.equal(plantTick.state.smallIntestineL, 0)
  assert.equal(plantTick.state.colonWasteL, 0)

  // 2. Centaur dual-stomach auto-passes softened prey from Chamber 0 -> Chamber 1
  const centaur = createDefaultState()
  centaur.character.species = 'Centaur'
  centaur.character.stomachCount = 2
  centaur.character.weightKg = 140
  centaur.acid = 80
  const { state: withPrey } = applyPatch(centaur, {
    add: [{ organ: 'stomach', chamber: 0, name: 'Traveler', type: 'Prey', weightKg: 50 }],
  })
  assert.equal(withPrey.items[0].chamber, 0)
  const after5h = runTick(withPrey, '17:00', settings)
  assert.equal(after5h.state.items[0].chamber, 1, 'softened prey should slide into Lower Stomach (chamber 1)')
  assert.ok(after5h.state.slurry2L > 0, 'slurry should drain from Upper into Lower Stomach')
})

test('LLM hardening: actors[] action routing, name-based update/remove, duplicate guard, NPC auto-link, advanceMinutes, and body patch', () => {
  const settings = createDefaultSettings()
  const base = createDefaultState()

  // 1. Create NPC Lyra (54kg) and Pred Vex; then Vex swallows Lyra + updates by name + sets body.plugged + advances 45 min
  const { state: s1 } = applyPatch(base, {
    actors: [
      { actor: 'Lyra', inScene: true, character: { name: 'Lyra', weightKg: 54, heightCm: 162, build: 'slender' } },
      { actor: 'Vex', inScene: true, character: { name: 'Vex', weightKg: 80 } },
    ],
  })

  const applied = applyPatch(s1, {
    advanceMinutes: 45,
    actors: [
      {
        actor: 'Vex',
        body: { arousal: 65, anatomy: { plugged: true } },
        add: [{ organ: 'stomach', name: 'Lyra', type: 'Prey', entry: 'feet-first' }], // omits weight -> should inherit 54kg from Lyra NPC!
        actions: [{ kind: 'squeeze' }], // stamped to Vex, NOT player!
      },
    ],
  })
  assert.equal(applied.newTime, '12:45')
  const ticked = runTick(applied.state, applied.newTime, settings, applied.actions)
  assert.ok(ticked.state.acid <= 25, 'player acid should NOT rise from Vex squeeze action')
  const vex = ticked.state.actors.find((a) => a.character.name === 'Vex')!
  const lyraNpc = ticked.state.actors.find((a) => a.character.name === 'Lyra')!
  assert.equal(lyraNpc.inScene, false, 'swallowed NPC should automatically flip off-screen')
  assert.equal(vex.items.length, 1)
  assert.equal(vex.items[0].initialVolume, 54, 'swallowed NPC should inherit real weightKg')
  assert.ok(vex.arousal >= 65)
  assert.equal(vex.anatomy.plugged, true)
  assert.ok(vex.acid > 25, 'Vex squeeze action should run on Vex')

  // 2. Duplicate guard + name-based update + name-based remove (restores Lyra to inScene!)
  const { state: dup } = applyPatch(ticked.state, {
    actor: 'Vex',
    add: [{ organ: 'stomach', name: 'Lyra', type: 'Prey', doing: 'wiggling' }],
  })
  assert.equal(dup.actors.find((a) => a.character.name === 'Vex')!.items.length, 1, 'duplicate add should upsert')

  const { state: released } = applyPatch(dup, {
    actor: 'Vex',
    remove: ['Lyra'],
  })
  assert.equal(released.actors.find((a) => a.character.name === 'Vex')!.items.length, 0)
  assert.equal(released.actors.find((a) => a.character.name === 'Lyra')!.inScene, true)
})

test('NPC structured wornGear and body measurements auto-inherit into swallowed prey', () => {
  const base = createDefaultState()
  const { state: s1 } = applyPatch(base, {
    actor: 'Mira',
    character: {
      name: 'Mira',
      weightKg: 62,
      heightCm: 168,
      breastSize: 6,
      bustShape: 'heavy',
      hipSize: 108,
      skinTone: 'tan',
      wornGear: [
        { name: 'Oversized Hoodie', material: 'cloth', zone: 'torso' },
        { name: 'Silver Choker', material: 'metal', zone: 'accessory' },
      ],
    },
  })

  const { state: swallowed } = applyPatch(s1, {
    add: [{ organ: 'stomach', name: 'Mira', type: 'Prey' }],
  })
  assert.equal(swallowed.items.length, 1)
  const prey = swallowed.items[0]
  assert.equal(prey.initialVolume, 62)
  assert.equal(prey.heightCm, 168)
  assert.equal(prey.breastSize, 6)
  assert.equal(prey.bustShape, 'heavy')
  assert.equal(prey.hipSize, 108)
  assert.equal(prey.skinTone, 'tan')
  assert.equal(prey.gear.length, 2)
  assert.equal(prey.gear[0].name, 'Oversized Hoodie')
  assert.equal(prey.gear[1].material, 'metal')

  // Legacy outfit text hallucinated by LLM auto-converts into structured wornGear slots!
  const { state: s2 } = applyPatch(base, {
    actor: 'Kae',
    character: {
      name: 'Kae',
      outfit: 'black hoodie, denim jeans, white socks, leather boots, and a silver choker',
    },
  })
  const kae = s2.actors.find((a) => a.character.name === 'Kae')!
  assert.equal(kae.character.outfit, '')
  assert.equal(kae.character.wornGear.length, 5)
  assert.equal(kae.character.wornGear[0].zone, 'outerwear')
  assert.equal(kae.character.wornGear[1].zone, 'bottoms')
  assert.equal(kae.character.wornGear[2].zone, 'socks')
  assert.equal(kae.character.wornGear[3].zone, 'shoes')
  assert.equal(kae.character.wornGear[3].material, 'leather')
  assert.equal(kae.character.wornGear[4].zone, 'neck')
  assert.equal(kae.character.wornGear[4].material, 'metal')

  // Proportional auto-derived hipSize & breastSize when LLM omits them on new NPCs
  const { state: s3 } = applyPatch(base, {
    actors: [
      { actor: 'Darius', character: { name: 'Darius', gender: 'Male', heightCm: 192, weightKg: 105, build: 'muscular' } },
      { actor: 'Pia', character: { name: 'Pia', gender: 'Female', heightCm: 150, weightKg: 42, build: 'petite' } },
      { actor: 'Sera', character: { name: 'Sera', gender: 'Female', heightCm: 170, weightKg: 80, build: 'curvy pear' } },
    ],
  })
  const darius = s3.actors.find((a) => a.character.name === 'Darius')!
  const pia = s3.actors.find((a) => a.character.name === 'Pia')!
  const sera = s3.actors.find((a) => a.character.name === 'Sera')!
  assert.equal(darius.character.breastSize, 0, 'male NPC should default to flat chest, not B-cup')
  assert.equal(darius.character.hasPenis, true, 'male NPC should auto-enable hasPenis')
  assert.ok(darius.character.penisLengthCm > 15, 'tall muscular male should have proportional penisLengthCm > 15')
  assert.ok(darius.character.ballsSize >= 2, 'male NPC should have proportional ballsSize')
  assert.ok(darius.character.hipSize > 105, 'tall heavy male should have proportional hips > 105cm')
  assert.ok(pia.character.hipSize < 82, 'petite 150cm/42kg NPC should have petite hips < 82cm')
  assert.ok(sera.character.hipSize > 108, 'curvy pear 170cm/80kg NPC should have wide hips > 108cm')

  // Species & build penis scaling (e.g. hung dragon-kin vs petite femboy)
  const { state: s4 } = applyPatch(base, {
    actors: [
      { actor: 'Ignis', character: { name: 'Ignis', gender: 'Male', species: 'Dragon-kin', heightCm: 215, weightKg: 140, build: 'hung muscular' } },
      { actor: 'Lumi', character: { name: 'Lumi', gender: 'Femboy', species: 'Human', heightCm: 158, weightKg: 48, build: 'petite slender' } },
    ],
  })
  const ignis = s4.actors.find((a) => a.character.name === 'Ignis')!
  const lumi = s4.actors.find((a) => a.character.name === 'Lumi')!
  assert.equal(ignis.character.penisType, 'draconic')
  assert.ok(ignis.character.penisLengthCm > 24, 'tall hung dragon-kin should scale proportionally')
  assert.ok(ignis.character.ballsSize > lumi.character.ballsSize, 'dragon-kin balls should exceed petite femboy balls')
  assert.ok(lumi.character.penisLengthCm < 15, 'petite femboy should scale below 15cm default')
})
