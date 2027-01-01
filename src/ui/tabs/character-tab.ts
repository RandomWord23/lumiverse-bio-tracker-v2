import {
  CANONICAL_GEAR_ZONES,
  formatBallsSize,
  formatEuCup,
  formatPenisSummary,
  GEAR_ZONE_META,
  getStomachCapacity,
  normalizeGearZone,
  removeNpcActor,
  sortGearItems,
} from '../../shared/defaults.ts'
import { SKIN_TONE_PRESETS } from '../../shared/skin-tones.ts'
import {
  applyPresetToState,
  createPresetFromState,
  loadCharacterPresets,
  saveCharacterPresets,
} from '../presets'
import { computeBellyTelemetry } from '../../shared/telemetry.ts'
import type {
  BellyBuild,
  BioSettings,
  BioState,
  BodyType,
  BustShape,
  GearItem,
  GearMaterial,
  GearSortMode,
  GearZone,
  GrowthProfile,
  PenisCut,
  PenisState,
  PenisType,
  SkinTonePreset,
  VentAttitude,
} from '../../shared/schema'
import { h, numberRow, progressBar, segmentedControl, statTileInput, switchRow } from '../components'

const GEAR_MATERIALS: GearMaterial[] = ['cloth', 'leather', 'metal', 'plastic', 'silicone', 'magic']

let isEditingChar = false
let charGearAddOpen = false
let charGearSort: Exclude<GearSortMode, 'health'> = 'body'

export function renderCharacterTab(
  state: BioState,
  settings: BioSettings,
  onSaveState: (next: BioState) => void,
  onRerender: () => void,
): HTMLElement {
  const wrap = h('div', { className: 'bt2-body' })
  const cap = getStomachCapacity(state)
  const t = computeBellyTelemetry(state)
  const activeActor = state.actors.find((a) => a.id === state.activeActorId)
  const isNpc = activeActor?.role === 'npc'

  const updateChar = (patch: Partial<BioState['character']>) => {
    onSaveState({ ...state, character: { ...state.character, ...patch } })
  }

  // Top action row: View / Edit toggle
  const editBtn = h('button', {
    className: isEditingChar ? 'bt2-btn primary' : 'bt2-btn',
    text: isEditingChar ? '✓ Done' : '✏️ Edit Profile',
  })
  editBtn.addEventListener('click', () => {
    isEditingChar = !isEditingChar
    onRerender()
  })

  wrap.append(
    h('div', { className: 'bt2-row' }, [
      h('span', {
        className: 'bt2-card-title',
        text: isNpc ? '🎭 NPC Profile' : '👤 Player Character',
      }),
      editBtn,
    ]),
  )

  if (!isEditingChar) {
    // ── VIEW MODE (clean, phone-friendly, zero accidental keyboard popups) ──
    const c = state.character
    const idTags = h('div', { className: 'bt2-feel-tags' })
    if (c.species) idTags.append(h('span', { className: 'bt2-feel-tag', text: c.species }))
    if (c.bodyType && c.bodyType !== 'humanoid') idTags.append(h('span', { className: 'bt2-feel-tag', text: `Type: ${c.bodyType}` }))
    if ((c.stomachCount ?? 1) === 2) idTags.append(h('span', { className: 'bt2-feel-tag', text: '2 Stomachs' }))
    if (c.gender) idTags.append(h('span', { className: 'bt2-feel-tag', text: c.gender }))
    if (c.pronouns) idTags.append(h('span', { className: 'bt2-feel-tag', text: c.pronouns }))
    if (c.age) idTags.append(h('span', { className: 'bt2-feel-tag', text: `Age ${c.age}` }))
    idTags.append(h('span', { className: 'bt2-feel-tag', text: `Skin: ${c.skinTone}` }))
    idTags.append(h('span', { className: 'bt2-feel-tag', text: `Growth: ${c.growthProfile}` }))
    if (c.ventAttitude && c.ventAttitude !== 'neutral') {
      idTags.append(h('span', { className: 'bt2-feel-tag', text: `Venting: ${c.ventAttitude}` }))
    }

    const profileCard = h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-head' }, [
        h('div', { className: 'bt2-title', text: c.name || (isNpc ? 'Unnamed NPC' : 'Unnamed Character') }),
        h('span', { className: 'bt2-count-badge', text: `🕒 ${state.time}` }),
      ]),
      idTags,
    ])

    const infoLines: HTMLElement[] = []
    if (c.hair) infoLines.push(h('div', { className: 'bt2-info-line' }, [h('span', { className: 'bt2-info-key', text: 'Hair' }), c.hair]))
    if (c.eyes) infoLines.push(h('div', { className: 'bt2-info-line' }, [h('span', { className: 'bt2-info-key', text: 'Eyes' }), c.eyes]))
    if (c.build) infoLines.push(h('div', { className: 'bt2-info-line' }, [h('span', { className: 'bt2-info-key', text: 'Build' }), c.build]))
    if (c.features) infoLines.push(h('div', { className: 'bt2-info-line' }, [h('span', { className: 'bt2-info-key', text: 'Features' }), c.features]))
    if (c.outfit && (!c.wornGear || c.wornGear.length === 0)) {
      infoLines.push(h('div', { className: 'bt2-info-line' }, [h('span', { className: 'bt2-info-key', text: 'Outfit' }), c.outfit]))
    }
    if (infoLines.length > 0) {
      profileCard.append(h('div', { className: 'bt2-info-block' }, infoLines))
    }

    if (activeActor) {
      profileCard.append(
        switchRow('In current scene (included in prompt & ticks)', activeActor.inScene, (inScene) => {
          onSaveState({
            ...state,
            actors: state.actors.map((a) => (a.id === activeActor.id ? { ...a, inScene } : a)),
          })
        }),
      )
    }

    wrap.append(profileCard)

    // Structured Clothing & Gear Slots (View Mode) with Sorter
    const worn = Array.isArray(c.wornGear) ? c.wornGear : []
    const sortedWorn = sortGearItems(worn, charGearSort)
    const gearCard = h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-head' }, [
        h('div', { className: 'bt2-card-title', text: `👕 Clothing & Gear (${worn.length})` }),
      ]),
    ])
    if (worn.length > 1) {
      gearCard.append(
        segmentedControl<'body' | 'material' | 'name'>(
          [
            { value: 'body', label: 'Body' },
            { value: 'material', label: 'Material' },
            { value: 'name', label: 'A–Z' },
          ],
          charGearSort,
          (m) => {
            charGearSort = m
            onRerender()
          },
        ),
      )
    }
    if (sortedWorn.length === 0) {
      gearCard.append(
        h('div', {
          className: 'bt2-empty',
          text: c.outfit ? `Legacy outfit: ${c.outfit}` : 'Unclothed / no gear slots equipped.',
        }),
      )
    } else {
      const tags = h('div', { className: 'bt2-feel-tags' })
      for (const g of sortedWorn) {
        const meta = GEAR_ZONE_META[normalizeGearZone(g.zone)]
        tags.append(
          h('span', {
            className: 'bt2-feel-tag',
            text: `${meta.icon} ${g.name} (${g.material})`,
          }),
        )
      }
      gearCard.append(tags)
    }
    wrap.append(gearCard)

    // Measurements readout tiles
    const measCard = h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-title', text: 'Measurements & Metabolism' }),
      h('div', { className: 'bt2-grid-2' }, [
        h('div', { className: 'bt2-stat-tile' }, [
          h('div', { className: 'bt2-stat-label', text: 'Height' }),
          h('div', { className: 'bt2-stat-value', text: `${c.heightCm} cm` }),
        ]),
        h('div', { className: 'bt2-stat-tile' }, [
          h('div', { className: 'bt2-stat-label', text: 'Weight' }),
          h('div', { className: 'bt2-stat-value', text: `${c.weightKg} kg` }),
        ]),
        h('div', { className: 'bt2-stat-tile' }, [
          h('div', { className: 'bt2-stat-label', text: 'Hips' }),
          h('div', { className: 'bt2-stat-value', text: `${c.hipSize} cm` }),
        ]),
        h('div', { className: 'bt2-stat-tile' }, [
          h('div', { className: 'bt2-stat-label', text: 'Bust (EU)' }),
          h('div', { className: 'bt2-stat-value', text: formatEuCup(c.breastSize, c.bustShape).cup }),
          h('div', { className: 'bt2-empty', text: formatEuCup(c.breastSize, c.bustShape).cue }),
        ]),
      ]),
    ])

    if (c.hasPenis) {
      measCard.append(
        h('div', { className: 'bt2-stat-tile' }, [
          h('div', { className: 'bt2-stat-label', text: 'Penis & Balls' }),
          h('div', { className: 'bt2-telemetry-line', text: formatPenisSummary(c) }),
        ]),
      )
    }

    measCard.append(
      progressBar(
        `Stomach (${state.capacityRatio}× wt · ${c.metabolismMult}× speed)`,
        `${t.totalBellyL.toFixed(1)} / ${cap.toFixed(1)}L`,
        t.fillPct,
        t.fillPct > 100 ? 'crit' : 'accent',
      ),
      h('div', { className: 'bt2-grid-2' }, [
        h('div', { className: 'bt2-stat-tile' }, [
          h('div', { className: 'bt2-stat-label', text: 'Turn' }),
          h('div', { className: 'bt2-stat-value', text: `#${state.turn}` }),
        ]),
        h('div', { className: 'bt2-stat-tile' }, [
          h('div', { className: 'bt2-stat-label', text: 'Total Absorbed' }),
          h('div', { className: 'bt2-stat-value', text: `${state.totalDigestedVol.toFixed(1)}L` }),
        ]),
      ]),
    )
    wrap.append(measCard)
  } else {
    // ── EDIT MODE ──
    const c = state.character
    const textField = (label: string, val: string, placeholder: string, onCommit: (v: string) => void) => {
      const inp = h('input', { className: 'bt2-input full' })
      inp.value = val
      inp.placeholder = placeholder
      inp.addEventListener('change', () => onCommit(inp.value.trim()))
      return h('div', { className: 'bt2-mini-field' }, [h('span', { text: label }), inp])
    }
    const areaField = (label: string, val: string, placeholder: string, onCommit: (v: string) => void) => {
      const ta = h('textarea', { className: 'bt2-textarea full' })
      ta.rows = 2
      ta.value = val
      ta.placeholder = placeholder
      ta.addEventListener('change', () => onCommit(ta.value.trim()))
      return h('div', { className: 'bt2-mini-field' }, [h('span', { text: label }), ta])
    }

    const timeInput = h('input', { className: 'bt2-input' })
    timeInput.value = state.time
    timeInput.placeholder = 'HH:MM'
    timeInput.style.width = '78px'
    timeInput.style.textAlign = 'center'
    timeInput.addEventListener('change', () => onSaveState({ ...state, time: timeInput.value.trim() }))

    wrap.append(
      h('div', { className: 'bt2-card' }, [
        h('div', { className: 'bt2-card-title', text: 'Identity & Clock' }),
        textField('Name', c.name, 'Character name', (name) => updateChar({ name })),
        h('div', { className: 'bt2-grid-2' }, [
          textField('Species', c.species, 'Human, Dragon...', (species) => updateChar({ species })),
          textField('Age', c.age, 'e.g. 24', (age) => updateChar({ age })),
        ]),
        h('div', { className: 'bt2-grid-2' }, [
          textField('Gender', c.gender, 'e.g. Female', (gender) => updateChar({ gender })),
          textField('Pronouns', c.pronouns, 'e.g. she/her', (pronouns) => updateChar({ pronouns })),
        ]),
        h('div', { className: 'bt2-row' }, [
          h('span', { className: 'bt2-row-label', text: '🕒 Story Time (HH:MM)' }),
          timeInput,
        ]),
      ]),
    )

    // Skin Tone Swatches (live-hooks directly into Belly GFX!)
    const swatchRow = h('div', { className: 'bt2-skin-grid' })
    for (const [key, info] of Object.entries(SKIN_TONE_PRESETS) as [Exclude<SkinTonePreset, 'custom'>, typeof SKIN_TONE_PRESETS['light']][]) {
      const sw = h('button', {
        className: `bt2-swatch${c.skinTone === key ? ' active' : ''}`,
        title: info.label,
      })
      sw.type = 'button'
      sw.style.background = info.swatch
      sw.addEventListener('click', () => updateChar({ skinTone: key }))
      swatchRow.append(sw)
    }
    const customPicker = h('input')
    customPicker.type = 'color'
    customPicker.value = c.skinCustomHex || '#f0bc9e'
    customPicker.title = 'Custom skin tone color'
    customPicker.style.width = '28px'
    customPicker.style.height = '28px'
    customPicker.style.border = 'none'
    customPicker.style.background = 'transparent'
    customPicker.style.cursor = 'pointer'
    customPicker.addEventListener('change', () =>
      updateChar({ skinTone: 'custom', skinCustomHex: customPicker.value }),
    )
    swatchRow.append(customPicker)

    wrap.append(
      h('div', { className: 'bt2-card' }, [
        h('div', { className: 'bt2-card-title', text: 'Skin Tone (updates Belly GFX) & Appearance' }),
        swatchRow,
        h('div', { className: 'bt2-grid-2' }, [
          textField('Hair', c.hair, 'e.g. long auburn', (hair) => updateChar({ hair })),
          textField('Eyes', c.eyes, 'e.g. amber', (eyes) => updateChar({ eyes })),
        ]),
        textField('Build', c.build, 'e.g. athletic, curvy', (build) => updateChar({ build })),
        h('div', { className: 'bt2-mini-field' }, [
          h('span', { text: 'Midriff / Flat Belly Build (3D Model)' }),
          segmentedControl<BellyBuild>(
            [
              { value: 'auto', label: 'Auto' },
              { value: 'petite', label: 'Petite' },
              { value: 'average', label: 'Avg' },
              { value: 'athletic', label: 'Athletic' },
              { value: 'muscular', label: 'Muscular' },
              { value: 'soft', label: 'Soft' },
              { value: 'fat', label: 'Fat' },
            ],
            c.bellyBuild ?? 'auto',
            (bellyBuild) => updateChar({ bellyBuild }),
          ),
        ]),
        areaField('Features', c.features, 'Markings, tail, ears, scars...', (features) => updateChar({ features })),
      ]),
    )

    // Structured Clothing & Gear Slots (Edit Mode) — 13 anatomical slots + Sorter + 1-tap Outfit Bundles
    const worn = Array.isArray(c.wornGear) ? c.wornGear : []
    const sortedWorn = sortGearItems(worn, charGearSort)
    const addWornItems = (entries: { name: string; zone: GearZone; material: GearMaterial; volume?: number }[], replace = false) => {
      let nextId = state.nextItemId
      const created: GearItem[] = entries.map((e) => ({
        id: `wg${nextId++}`,
        name: e.name.trim(),
        zone: normalizeGearZone(e.zone),
        material: e.material,
        integrity: 100,
        volume: e.volume ?? 0.25,
      }))
      onSaveState({
        ...state,
        nextItemId: nextId,
        character: { ...state.character, wornGear: replace ? created : [...worn, ...created] },
      })
    }

    const gearEditHeadBtns = h('div', { className: 'bt2-item-meta' })
    if (worn.length > 0) {
      const stripOuter = h('button', { className: 'bt2-btn', text: 'Strip Outer' })
      stripOuter.title = 'Remove outer clothes (keep underwear, socks, accessories, internal)'
      stripOuter.addEventListener('click', () => {
        const keep = new Set(['underwear_top', 'underwear_bottom', 'socks', 'accessory', 'internal', 'neck'])
        updateChar({ wornGear: worn.filter((g) => keep.has(normalizeGearZone(g.zone))) })
      })
      const stripBtn = h('button', { className: 'bt2-btn danger', text: 'Strip All' })
      stripBtn.addEventListener('click', () => updateChar({ wornGear: [] }))
      gearEditHeadBtns.append(stripOuter, stripBtn)
    }
    const toggleAddGear = h('button', {
      className: charGearAddOpen ? 'bt2-btn primary' : 'bt2-btn',
      text: charGearAddOpen ? 'Close' : '+ Equip',
    })
    toggleAddGear.addEventListener('click', () => {
      charGearAddOpen = !charGearAddOpen
      onRerender()
    })
    gearEditHeadBtns.append(toggleAddGear)

    const gearEditCard = h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-head' }, [
        h('div', { className: 'bt2-card-title', text: `👕 Clothing & Gear (${worn.length})` }),
        gearEditHeadBtns,
      ]),
      h('div', {
        className: 'bt2-empty',
        text: '13 body slots — auto-transfers to prey gear if swallowed.',
      }),
    ])

    // 1-tap Outfit Bundles
    const bundleRow = h('div', { className: 'bt2-feel-tags' })
    const bundles: { label: string; items: { name: string; zone: GearZone; material: GearMaterial; volume: number }[] }[] = [
      {
        label: '🎽 Casual Outfit',
        items: [
          { name: 'Hoodie', zone: 'outerwear', material: 'cloth', volume: 0.45 },
          { name: 'T-Shirt', zone: 'top', material: 'cloth', volume: 0.25 },
          { name: 'Bra', zone: 'underwear_top', material: 'cloth', volume: 0.1 },
          { name: 'Jeans', zone: 'bottoms', material: 'cloth', volume: 0.5 },
          { name: 'Panties', zone: 'underwear_bottom', material: 'cloth', volume: 0.08 },
          { name: 'Socks', zone: 'socks', material: 'cloth', volume: 0.08 },
          { name: 'Sneakers', zone: 'shoes', material: 'leather', volume: 0.45 },
        ],
      },
      {
        label: '👙 Underwear Only',
        items: [
          { name: 'Bra', zone: 'underwear_top', material: 'cloth', volume: 0.1 },
          { name: 'Panties', zone: 'underwear_bottom', material: 'cloth', volume: 0.08 },
          { name: 'Thigh-High Stockings', zone: 'socks', material: 'cloth', volume: 0.1 },
        ],
      },
      {
        label: '⚔️ Adventurer',
        items: [
          { name: 'Travel Cloak', zone: 'back', material: 'cloth', volume: 0.5 },
          { name: 'Leather Vest', zone: 'outerwear', material: 'leather', volume: 0.7 },
          { name: 'Tunic', zone: 'top', material: 'cloth', volume: 0.3 },
          { name: 'Leather Gloves', zone: 'hands', material: 'leather', volume: 0.2 },
          { name: 'Trousers', zone: 'bottoms', material: 'cloth', volume: 0.45 },
          { name: 'Wool Socks', zone: 'socks', material: 'cloth', volume: 0.1 },
          { name: 'Leather Boots', zone: 'shoes', material: 'leather', volume: 0.6 },
        ],
      },
    ]
    for (const b of bundles) {
      const btn = h('button', { className: 'bt2-btn', text: b.label })
      btn.type = 'button'
      btn.addEventListener('click', () => addWornItems(b.items, true))
      bundleRow.append(btn)
    }
    gearEditCard.append(bundleRow)

    // Individual Quick-Slot Chips
    const quickRow = h('div', { className: 'bt2-feel-tags' })
    const quickPresets: { label: string; name: string; zone: GearZone; material: GearMaterial; vol: number }[] = [
      { label: '+ Collar', name: 'Collar', zone: 'neck', material: 'leather', vol: 0.1 },
      { label: '+ Backpack', name: 'Backpack', zone: 'back', material: 'cloth', vol: 0.6 },
      { label: '+ Jacket', name: 'Jacket', zone: 'outerwear', material: 'leather', vol: 0.6 },
      { label: '+ Shirt', name: 'Shirt', zone: 'top', material: 'cloth', vol: 0.3 },
      { label: '+ Bra', name: 'Bra', zone: 'underwear_top', material: 'cloth', vol: 0.1 },
      { label: '+ Gloves', name: 'Gloves', zone: 'hands', material: 'leather', vol: 0.15 },
      { label: '+ Pants', name: 'Pants', zone: 'bottoms', material: 'cloth', vol: 0.4 },
      { label: '+ Panties', name: 'Panties', zone: 'underwear_bottom', material: 'cloth', vol: 0.08 },
      { label: '+ Socks', name: 'Socks', zone: 'socks', material: 'cloth', vol: 0.08 },
      { label: '+ Boots', name: 'Boots', zone: 'shoes', material: 'leather', vol: 0.5 },
      { label: '+ Plug', name: 'Plug', zone: 'internal', material: 'silicone', vol: 0.15 },
    ]
    for (const qp of quickPresets) {
      const chip = h('button', { className: 'bt2-btn', text: qp.label })
      chip.type = 'button'
      chip.addEventListener('click', () =>
        addWornItems([{ name: qp.name, zone: qp.zone, material: qp.material, volume: qp.vol }]),
      )
      quickRow.append(chip)
    }
    gearEditCard.append(quickRow)

    if (charGearAddOpen) {
      const gName = h('input', { className: 'bt2-input full' })
      gName.placeholder = 'Item name (e.g. Cape, Stockings, Choker, Plug)'
      const gZone = h('select', { className: 'bt2-select full' })
      for (const z of CANONICAL_GEAR_ZONES) {
        const meta = GEAR_ZONE_META[z]
        const opt = h('option', { text: `${meta.icon} ${meta.label}` })
        opt.value = z
        gZone.append(opt)
      }
      gZone.value = 'top'
      const gMat = h('select', { className: 'bt2-select full' })
      for (const m of GEAR_MATERIALS) {
        const opt = h('option', { text: m })
        opt.value = m
        gMat.append(opt)
      }
      const gAddBtn = h('button', { className: 'bt2-btn primary full', text: 'Equip Item' })
      gAddBtn.addEventListener('click', () => {
        if (!gName.value.trim()) return
        charGearAddOpen = false
        addWornItems([{ name: gName.value.trim(), zone: gZone.value as GearZone, material: gMat.value as GearMaterial, volume: 0.25 }])
      })
      gearEditCard.append(
        h('div', { className: 'bt2-gear-card' }, [
          gName,
          h('div', { className: 'bt2-grid-2' }, [gZone, gMat]),
          gAddBtn,
        ]),
      )
    }

    if (worn.length > 1) {
      gearEditCard.append(
        segmentedControl<'body' | 'material' | 'name'>(
          [
            { value: 'body', label: 'Sort: Body' },
            { value: 'material', label: 'Material' },
            { value: 'name', label: 'A–Z' },
          ],
          charGearSort,
          (m) => {
            charGearSort = m
            onRerender()
          },
        ),
      )
    }

    if (sortedWorn.length === 0) {
      gearEditCard.append(h('div', { className: 'bt2-empty', text: 'No clothing slots equipped.' }))
    } else {
      for (const g of sortedWorn) {
        const meta = GEAR_ZONE_META[normalizeGearZone(g.zone)]
        const rmBtn = h('button', { className: 'bt2-btn icon danger', text: '×', title: 'Remove item' })
        rmBtn.addEventListener('click', () => {
          updateChar({ wornGear: worn.filter((x) => x.id !== g.id) })
        })
        gearEditCard.append(
          h('div', { className: 'bt2-gear-card' }, [
            h('div', { className: 'bt2-gear-head' }, [
              h('span', { text: `${meta.icon} ${g.name}` }),
              h('div', { className: 'bt2-item-meta' }, [
                h('span', { className: 'bt2-gear-tag', text: `${g.material} · ${meta.label}` }),
                rmBtn,
              ]),
            ]),
          ]),
        )
      }
    }
    wrap.append(gearEditCard)

    wrap.append(
      h('div', { className: 'bt2-card' }, [
        h('div', { className: 'bt2-card-title', text: 'Measurements & Growth Profile' }),
        h('div', { className: 'bt2-grid-2' }, [
          statTileInput('Height (cm)', c.heightCm, 1, (heightCm) => updateChar({ heightCm })),
          statTileInput('Weight (kg)', c.weightKg, 0.5, (weightKg) => updateChar({ weightKg: Math.max(1, weightKg) })),
          statTileInput('Hips (cm)', c.hipSize, 0.5, (hipSize) => updateChar({ hipSize })),
          statTileInput(`Bust (${formatEuCup(c.breastSize, c.bustShape).cup})`, c.breastSize, 0.25, (breastSize) =>
            updateChar({ breastSize: Math.max(0, breastSize) }),
          ),
        ]),
        h('div', { className: 'bt2-mini-field' }, [
          h('span', { text: 'Bust Shape / Sag' }),
          segmentedControl<BustShape>(
            [
              { value: 'auto', label: 'Auto' },
              { value: 'perky', label: 'Perky' },
              { value: 'natural', label: 'Natural' },
              { value: 'heavy', label: 'Heavy' },
              { value: 'pendulous', label: 'Pendulous' },
            ],
            c.bustShape ?? 'auto',
            (bustShape) => updateChar({ bustShape }),
          ),
        ]),
        h('div', { className: 'bt2-mini-field' }, [
          h('span', { text: 'Growth Profile' }),
          segmentedControl<GrowthProfile>(
            [
              { value: 'balanced', label: 'Balanced' },
              { value: 'pear', label: 'Pear' },
              { value: 'bust', label: 'Bust' },
              { value: 'all-around', label: 'All' },
            ],
            c.growthProfile ?? 'balanced',
            (growthProfile) => updateChar({ growthProfile }),
          ),
        ]),
        numberRow('Stomach ratio (× weight)', state.capacityRatio, 0.1, (v) =>
          onSaveState({ ...state, capacityRatio: Math.max(0.1, v) }),
        ),
        numberRow('Metabolism speed (×)', c.metabolismMult ?? 1.0, 0.1, (v) =>
          updateChar({ metabolismMult: Math.max(0.25, Math.min(4, v)) }),
        ),
      ]),
    )

    // Optional Penis & Balls card
    const penisCard = h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-title', text: 'Penis & Balls (Optional)' }),
      switchRow('Has penis (grows subtly with digestion)', Boolean(c.hasPenis), (hasPenis) =>
        updateChar({ hasPenis }),
      ),
    ])
    if (c.hasPenis) {
      const kindSel = h('select', { className: 'bt2-select full' })
      const kinds: { value: PenisType; label: string }[] = [
        { value: 'human', label: 'Human' },
        { value: 'canine', label: 'Canine (knotted)' },
        { value: 'equine', label: 'Equine (flared)' },
        { value: 'feline', label: 'Feline (barbed)' },
        { value: 'draconic', label: 'Draconic (ridged)' },
        { value: 'demonic', label: 'Demonic' },
        { value: 'tentacle', label: 'Tentacle / Slime' },
      ]
      for (const k of kinds) {
        const opt = h('option', { text: k.label })
        opt.value = k.value
        if ((c.penisType ?? 'human') === k.value) opt.selected = true
        kindSel.append(opt)
      }
      kindSel.addEventListener('change', () => updateChar({ penisType: kindSel.value as PenisType }))

      penisCard.append(
        h('div', { className: 'bt2-mini-field' }, [h('span', { text: 'Kind / Species' }), kindSel]),
        h('div', { className: 'bt2-grid-2' }, [
          statTileInput('Length (cm)', c.penisLengthCm ?? 15, 0.5, (penisLengthCm) =>
            updateChar({ penisLengthCm: Math.max(1, penisLengthCm) }),
          ),
          statTileInput('Girth (cm)', c.penisGirthCm ?? 12, 0.5, (penisGirthCm) =>
            updateChar({ penisGirthCm: Math.max(1, penisGirthCm) }),
          ),
        ]),
        h('div', { className: 'bt2-mini-field' }, [
          h('span', { text: 'State' }),
          segmentedControl<PenisState>(
            [
              { value: 'soft', label: 'Soft' },
              { value: 'half-hard', label: 'Half' },
              { value: 'hard', label: 'Hard' },
              { value: 'engorged', label: 'Engorged' },
            ],
            c.penisState ?? 'soft',
            (penisState) => updateChar({ penisState }),
          ),
        ]),
        h('div', { className: 'bt2-mini-field' }, [
          h('span', { text: 'Type' }),
          segmentedControl<PenisCut>(
            [
              { value: 'uncut', label: 'Uncut' },
              { value: 'cut', label: 'Cut' },
            ],
            c.penisCut ?? 'uncut',
            (penisCut) => updateChar({ penisCut }),
          ),
        ]),
        statTileInput(
          `Balls (${formatBallsSize(c.ballsSize ?? 2)})`,
          c.ballsSize ?? 2,
          0.5,
          (ballsSize) => updateChar({ ballsSize: Math.max(1, ballsSize) }),
        ),
      )
    }
    wrap.append(penisCard)

    wrap.append(
      h('div', { className: 'bt2-card' }, [
        h('div', { className: 'bt2-card-title', text: 'Body Archetype & Stomachs' }),
        h('div', { className: 'bt2-mini-field' }, [
          h('span', { text: 'Body Type' }),
          segmentedControl<BodyType>(
            [
              { value: 'humanoid', label: 'Human' },
              { value: 'feral', label: 'Feral' },
              { value: 'serpentine', label: 'Snake' },
              { value: 'plant', label: 'Plant' },
              { value: 'slime', label: 'Slime' },
            ],
            c.bodyType ?? 'humanoid',
            (bodyType) => {
              const autoSkin =
                bodyType === 'plant'
                  ? 'leaf'
                  : bodyType === 'slime'
                    ? 'slime'
                    : bodyType === 'feral'
                      ? 'tawny'
                      : c.skinTone
              updateChar({ bodyType, skinTone: autoSkin })
            },
          ),
        ]),
        h('div', { className: 'bt2-mini-field' }, [
          h('span', { text: 'Stomach Chambers (e.g. Centaur = 2)' }),
          segmentedControl<'1' | '2'>(
            [
              { value: '1', label: '1 Stomach' },
              { value: '2', label: '2 Stomachs (Dual)' },
            ],
            String(c.stomachCount ?? 1) as '1' | '2',
            (val) => updateChar({ stomachCount: val === '2' ? 2 : 1 }),
          ),
        ]),
      ]),
    )

    wrap.append(
      h('div', { className: 'bt2-card' }, [
        h('div', { className: 'bt2-card-title', text: 'Venting Attitude (Burps & Farts)' }),
        segmentedControl<VentAttitude>(
          [
            { value: 'prim', label: 'Prim' },
            { value: 'neutral', label: 'Neutral' },
            { value: 'shameless', label: 'Shameless' },
          ],
          c.ventAttitude ?? 'neutral',
          (ventAttitude) => updateChar({ ventAttitude }),
        ),
      ]),
    )

    if (settings.unbirthEngine || settings.cockVoreEngine) {
      const orgCard = h('div', { className: 'bt2-card' }, [
        h('div', { className: 'bt2-card-title', text: 'Extra Organ Capacities (L)' }),
      ])
      if (settings.unbirthEngine) {
        orgCard.append(
          numberRow('Womb capacity (L)', state.wombCapacity, 1, (v) =>
            onSaveState({ ...state, wombCapacity: Math.max(1, v) }),
          ),
        )
      }
      if (settings.cockVoreEngine) {
        orgCard.append(
          numberRow('Balls capacity (L)', state.ballsCapacity, 1, (v) =>
            onSaveState({ ...state, ballsCapacity: Math.max(1, v) }),
          ),
        )
      }
      wrap.append(orgCard)
    }

    if (isNpc && activeActor) {
      const delBtn = h('button', { className: 'bt2-btn danger full', text: `Delete NPC "${c.name || activeActor.id}"` })
      delBtn.addEventListener('click', () => {
        if (!confirm(`Delete NPC "${c.name || activeActor.id}"?`)) return
        isEditingChar = false
        onSaveState(removeNpcActor(state, activeActor.id))
      })
      wrap.append(delBtn)
    }
  }

  // Reusable Character Presets (Save / Load OC across chats!)
  const presets = loadCharacterPresets()
  const savePresetBtn = h('button', { className: 'bt2-btn primary', text: '💾 Save Current' })
  savePresetBtn.addEventListener('click', () => {
    const label = prompt('Preset name:', state.character.name || 'My Character')
    if (label === null) return
    const nextList = [...loadCharacterPresets(), createPresetFromState(state, label)]
    saveCharacterPresets(nextList)
    onRerender()
  })

  const presetCard = h('div', { className: 'bt2-card' }, [
    h('div', { className: 'bt2-card-head' }, [
      h('div', { className: 'bt2-card-title', text: `⭐ Character Presets (${presets.length})` }),
      savePresetBtn,
    ]),
  ])

  if (presets.length === 0) {
    presetCard.append(h('div', { className: 'bt2-empty', text: 'Save your OC once to load into any new chat.' }))
  } else {
    const list = h('div', { className: 'bt2-gear-list' })
    for (const p of presets) {
      const loadBtn = h('button', { className: 'bt2-btn', text: 'Load' })
      loadBtn.addEventListener('click', () => {
        onSaveState(applyPresetToState(state, p))
      })
      const delBtn = h('button', { className: 'bt2-btn icon danger', text: '×', title: 'Delete preset' })
      delBtn.addEventListener('click', () => {
        saveCharacterPresets(loadCharacterPresets().filter((x) => x.id !== p.id))
        onRerender()
      })
      list.append(
        h('div', { className: 'bt2-row' }, [
          h('span', { className: 'bt2-row-label', text: `${p.label} (${p.character.weightKg}kg)` }),
          h('div', { className: 'bt2-item-meta' }, [loadBtn, delBtn]),
        ]),
      )
    }
    presetCard.append(list)
  }
  wrap.append(presetCard)

  if (state.recentEvents.length > 0) {
    const list = h('div', { className: 'bt2-event-list' })
    for (const evt of state.recentEvents.slice(-6).reverse()) {
      list.append(h('div', { className: 'bt2-event-chip', text: evt }))
    }
    wrap.append(
      h('div', { className: 'bt2-card' }, [
        h('div', { className: 'bt2-card-title', text: 'Recent Events' }),
        list,
      ]),
    )
  }

  return wrap
}
