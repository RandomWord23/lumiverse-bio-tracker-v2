import {
  CANONICAL_GEAR_ZONES,
  formatBallsSize,
  formatEuCup,
  GEAR_ZONE_META,
  gearConditionLabel,
  normalizeGearZone,
  sortGearItems,
} from '../../shared/defaults.ts'
import { SKIN_TONE_PRESETS } from '../../shared/skin-tones.ts'
import { computeItemEtaHours, computeMuffleLabel, POSTURE_LABEL } from '../../shared/telemetry.ts'
import type {
  BioSettings,
  BioState,
  BustShape,
  ConsumableEffect,
  DigestedPreyEntry,
  EntryOrientation,
  GearMaterial,
  GearSortMode,
  GearZone,
  ItemType,
  Organ,
  OrganItem,
  PreyActionKind,
  PreyPosture,
  SkinTonePreset,
  Willingness,
} from '../../shared/schema'
import { h, progressBar, segmentedControl, statTileInput, switchRow } from '../components'
import { renderPreySilhouetteGfx } from '../gfx'

const TYPE_ICON: Record<ItemType, string> = {
  Food: '🍖',
  Drink: '🥤',
  Prey: '🐾',
  Object: '🎒',
  Fluid: '💧',
}

const GEAR_MATERIALS: GearMaterial[] = ['cloth', 'leather', 'metal', 'plastic', 'silicone', 'magic']

let addFormOpen = false
let selectedOrgan: Organ = 'stomach'
let contentsMode: 'live' | 'digested' = 'live'
let preyGearSort: GearSortMode = 'body'
const expandedItems = new Set<string>()
const editingItems = new Set<string>()
const gearAddOpen = new Set<string>()

const FATE_LABEL: Record<DigestedPreyEntry['fate'], string> = {
  stomach: 'Pooling in Stomach',
  intestines: 'Absorbing in Intestines',
  colon: 'In Colon',
  expelled: 'Expelled / Part of You',
}

function queuePreyAction(
  state: BioState,
  item: OrganItem,
  kind: PreyActionKind,
  label: string,
  onSaveState: (next: BioState) => void,
): void {
  const id = `qa_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
  onSaveState({
    ...state,
    pendingActions: [
      ...state.pendingActions,
      { id, actor: item.id, actorName: item.name, kind, label },
    ],
  })
}

function renderPreyDetails(
  item: OrganItem,
  state: BioState,
  settings: BioSettings,
  onSaveState: (next: BioState) => void,
  onRerender: () => void,
): HTMLElement {
  const isEditing = editingItems.has(item.id)
  const updateItem = (patch: Partial<OrganItem>) => {
    onSaveState({
      ...state,
      items: state.items.map((i) => (i.id === item.id ? { ...i, ...patch } : i)),
    })
  }

  const box = h('div', { className: 'bt2-prey-details' })

  // Header bar inside expanded details: Edit / Done toggle
  const editBtn = h('button', {
    className: isEditing ? 'bt2-btn primary' : 'bt2-btn',
    text: isEditing ? '✓ Done' : '✏️ Edit',
  })
  editBtn.addEventListener('click', () => {
    if (isEditing) {
      editingItems.delete(item.id)
      gearAddOpen.delete(item.id)
    } else {
      editingItems.add(item.id)
    }
    onRerender()
  })

  box.append(
    h('div', { className: 'bt2-row' }, [
      h('span', { className: 'bt2-card-title', text: 'Prey Status' }),
      editBtn,
    ]),
  )

  // Live Prey 6-Part Posture Silhouette GFX + Clean 2×3 Body Part Grid
  box.append(
    h('div', { className: 'bt2-prey-top-row' }, [
      renderPreySilhouetteGfx(item),
      h('div', { className: 'bt2-prey-zones-col' }, [
        h('div', { className: 'bt2-grid-2' }, [
          progressBar('Head', `${item.zones.head}%`, item.zones.head, item.zones.head < 35 ? 'crit' : 'accent'),
          progressBar('Torso', `${item.zones.torso}%`, item.zones.torso, item.zones.torso < 30 ? 'crit' : 'accent'),
          progressBar('Arms', `${item.zones.arms ?? 100}%`, item.zones.arms ?? 100, 'accent'),
          progressBar('Pelvis', `${item.zones.pelvis ?? 100}%`, item.zones.pelvis ?? 100, 'accent'),
          progressBar('Legs', `${item.zones.legs}%`, item.zones.legs, 'accent'),
          progressBar('Feet', `${item.zones.feet ?? 100}%`, item.zones.feet ?? 100, 'accent'),
        ]),
      ]),
    ]),
  )

  // Vitals badges (always visible, read-only)
  const muffle = computeMuffleLabel(state, item)
  const etaHrs = computeItemEtaHours(state, item, settings)
  const vitalTags = h('div', { className: 'bt2-feel-tags' }, [
    h('span', { className: 'bt2-feel-tag', text: `⚡ Stamina ${Math.round(item.stamina)}%` }),
    h('span', { className: 'bt2-feel-tag', text: `🫁 Breath ${Math.round(item.breath)}%` }),
    h('span', {
      className: `bt2-feel-tag${(item.arousal ?? 0) >= 75 ? ' crit' : ''}`,
      text: `💗 Arousal ${Math.round(item.arousal ?? 0)}%${item.orgasmCount > 0 ? ` (${item.orgasmCount}×)` : ''}`,
    }),
    h('span', {
      className: `bt2-feel-tag${item.headSubmerged ? ' crit' : ''}`,
      text: `🌊 Sub ${item.submersion}% · Depth ${Math.round(item.depthPct ?? 50)}%${item.headSubmerged ? ' (head under)' : ''}`,
    }),
    ...(item.pinnedBy
      ? [h('span', { className: 'bt2-feel-tag crit', text: `⬇️ Pinned under ${item.pinnedBy}` })]
      : []),
    h('span', { className: 'bt2-feel-tag', text: `🔊 ${muffle}` }),
    ...(etaHrs !== null ? [h('span', { className: 'bt2-feel-tag', text: `⏱️ ~${etaHrs}h left` })] : []),
    h('span', { className: 'bt2-feel-tag', text: item.morale }),
  ])
  box.append(vitalTags)

  if (!isEditing) {
    // ── VIEW MODE: clean, non-interactive display (no accidental mobile keyboard!) ──
    const posTags = h('div', { className: 'bt2-feel-tags' }, [
      h('span', { className: 'bt2-feel-tag', text: item.willingness }),
      h('span', { className: 'bt2-feel-tag', text: POSTURE_LABEL[item.posture ?? 'curled'] ?? item.posture }),
    ])
    if (item.hold) {
      posTags.append(h('span', { className: 'bt2-feel-tag', text: '⏸ HELD' }))
    }
    if (item.sleeping) {
      posTags.append(h('span', { className: 'bt2-feel-tag', text: '😴 Asleep' }))
    }
    box.append(posTags)

    // Compact Body Measurements strip (auto-inherited from NPC or set manually; drives 3D mannequin!)
    const bodyBits: string[] = []
    if (item.heightCm) bodyBits.push(`${item.heightCm}cm`)
    bodyBits.push(`${item.initialVolume.toFixed(0)}kg`)
    if (typeof item.breastSize === 'number') {
      const cup = formatEuCup(item.breastSize, item.bustShape ?? 'auto')
      bodyBits.push(`Bust ${cup.cup}`)
    }
    if (typeof item.hipSize === 'number') bodyBits.push(`Hips ${item.hipSize}cm`)
    if (item.hasPenis) {
      bodyBits.push(`🍆 ${item.penisLengthCm ?? 15}cm · ${formatBallsSize(item.ballsSize ?? 2)}`)
    }
    if (bodyBits.length > 1) {
      box.append(
        h('div', { className: 'bt2-feel-tags' }, [
          h('span', { className: 'bt2-feel-tag', text: `📐 ${bodyBits.join(' · ')}` }),
        ]),
      )
    }

    const infoLines: HTMLElement[] = []
    if (item.build) {
      infoLines.push(
        h('div', { className: 'bt2-info-line' }, [
          h('span', { className: 'bt2-info-key', text: 'Build' }),
          item.build,
        ]),
      )
    }
    if (item.pose) {
      infoLines.push(
        h('div', { className: 'bt2-info-line' }, [
          h('span', { className: 'bt2-info-key', text: 'Pose' }),
          item.pose,
        ]),
      )
    }
    if (item.doing) {
      infoLines.push(
        h('div', { className: 'bt2-info-line' }, [
          h('span', { className: 'bt2-info-key', text: 'Doing' }),
          item.doing,
        ]),
      )
    }
    if (item.appearance) {
      infoLines.push(
        h('div', { className: 'bt2-info-line' }, [
          h('span', { className: 'bt2-info-key', text: 'Appearance' }),
          item.appearance,
        ]),
      )
    }
    if (infoLines.length > 0) {
      box.append(h('div', { className: 'bt2-info-block' }, infoLines))
    }
    if (item.speech) {
      box.append(h('div', { className: 'bt2-quote', text: `“${item.speech}”` }))
    }

    // Read-only Gear list with Sorter & health bars
    if (item.gear.length > 0) {
      const sortedGear = sortGearItems(item.gear, preyGearSort)
      const gearList = h('div', { className: 'bt2-gear-list' })
      gearList.append(h('span', { className: 'bt2-card-title', text: `👕 Clothing & Gear (${item.gear.length})` }))
      if (item.gear.length > 1) {
        gearList.append(
          segmentedControl<GearSortMode>(
            [
              { value: 'body', label: 'Body' },
              { value: 'material', label: 'Material' },
              { value: 'health', label: 'Health' },
              { value: 'name', label: 'A–Z' },
            ],
            preyGearSort,
            (m) => {
              preyGearSort = m
              onRerender()
            },
          ),
        )
      }
      for (const g of sortedGear) {
        const meta = GEAR_ZONE_META[normalizeGearZone(g.zone)]
        const cond = gearConditionLabel(g)
        gearList.append(
          h('div', { className: 'bt2-gear-card' }, [
            h('div', { className: 'bt2-gear-head' }, [
              h('span', { text: `${meta.icon} ${g.name}` }),
              h('span', { className: 'bt2-gear-tag', text: `${g.material} · ${meta.label}` }),
            ]),
            progressBar(
              cond,
              `${g.integrity}%`,
              g.integrity,
              g.integrity <= 25 ? 'crit' : g.integrity <= 55 ? 'warn' : 'safe',
            ),
          ]),
        )
      }
      box.append(gearList)
    }
  } else {
    // ── EDIT MODE: interactive selects, Hold toggle, inputs, textareas, and gear editor ──
    const makeSelect = <T extends string>(
      label: string,
      opts: T[],
      current: T,
      onChange: (val: T) => void,
    ) => {
      const sel = h('select', { className: 'bt2-select full' })
      for (const o of opts) {
        const opt = h('option', { text: o })
        opt.value = o
        if (o === current) opt.selected = true
        sel.append(opt)
      }
      sel.addEventListener('change', () => onChange(sel.value as T))
      return h('div', { className: 'bt2-mini-field' }, [h('span', { text: label }), sel])
    }

    box.append(
      h('div', { className: 'bt2-grid-2' }, [
        makeSelect<Willingness>('Willingness', ['eager', 'willing', 'reluctant', 'fighting'], item.willingness, (v) =>
          updateItem({ willingness: v }),
        ),
        makeSelect<PreyPosture>(
          'Posture',
          ['curled', 'inverted', 'folded', 'crouched', 'sprawled', 'upright'],
          item.posture ?? 'curled',
          (v) => updateItem({ posture: v, entry: v === 'inverted' ? 'head-first' : 'feet-first' }),
        ),
      ]),
      switchRow('Hold (pause breakdown & air drain)', item.hold, (hold) => updateItem({ hold })),
      switchRow('😴 Asleep (pred actions can wake them)', Boolean(item.sleeping), (sleeping) =>
        updateItem({ sleeping }),
      ),
    )

    const shortField = (label: string, val: string | undefined, placeholder: string, onCommit: (v: string) => void) => {
      const inp = h('input', { className: 'bt2-input full' })
      inp.value = val ?? ''
      inp.placeholder = placeholder
      inp.addEventListener('change', () => onCommit(inp.value.trim()))
      return h('div', { className: 'bt2-mini-field' }, [h('span', { text: label }), inp])
    }

    const areaField = (label: string, val: string | undefined, placeholder: string, onCommit: (v: string) => void) => {
      const ta = h('textarea', { className: 'bt2-textarea full' })
      ta.rows = 2
      ta.value = val ?? ''
      ta.placeholder = placeholder
      ta.addEventListener('change', () => onCommit(ta.value.trim()))
      return h('div', { className: 'bt2-mini-field' }, [h('span', { text: label }), ta])
    }

    box.append(
      h('div', { className: 'bt2-grid-2' }, [
        shortField('Build / Size', item.build, 'e.g. 170cm slim', (v) => updateItem({ build: v || undefined })),
        shortField('Pose', item.pose, 'e.g. curled up', (v) => updateItem({ pose: v || undefined })),
      ]),
      areaField('Doing', item.doing, 'What are they currently doing?', (v) => updateItem({ doing: v || undefined })),
      areaField('Speech / Thought', item.speech, 'Muffled line or thought...', (v) =>
        updateItem({ speech: v || undefined }),
      ),
      areaField('Appearance (physical traits only)', item.appearance, 'Hair, eyes, markings, fur/skin...', (v) =>
        updateItem({ appearance: v || undefined }),
      ),
    )

    // Body Proportions editor (live-drives the 3D Belly & X-Ray mannequin!)
    const skinOpts = Object.keys(SKIN_TONE_PRESETS) as Exclude<SkinTonePreset, 'custom'>[]
    const curCup = formatEuCup(item.breastSize ?? 0, item.bustShape ?? 'auto')
    const propBox = h('div', { className: 'bt2-gear-list' }, [
      h('span', { className: 'bt2-card-title', text: '📐 Body Proportions (3D Mannequin)' }),
      h('div', { className: 'bt2-grid-2' }, [
        statTileInput('Height (cm)', item.heightCm ?? 165, 1, (v) => updateItem({ heightCm: Math.max(20, v) })),
        statTileInput('Hips (cm)', item.hipSize ?? 92, 1, (v) => updateItem({ hipSize: Math.max(30, v) })),
        statTileInput(`Bust (${curCup.cup})`, item.breastSize ?? 0, 0.5, (v) =>
          updateItem({ breastSize: Math.max(0, v) }),
        ),
        makeSelect<Exclude<SkinTonePreset, 'custom'>>(
          'Skin Tone',
          skinOpts,
          (item.skinTone && item.skinTone !== 'custom' ? item.skinTone : 'light') as Exclude<SkinTonePreset, 'custom'>,
          (skinTone) => updateItem({ skinTone }),
        ),
      ]),
      h('div', { className: 'bt2-mini-field' }, [
        h('span', { text: 'Bust Shape' }),
        segmentedControl<BustShape>(
          [
            { value: 'auto', label: 'Auto' },
            { value: 'perky', label: 'Perky' },
            { value: 'natural', label: 'Natural' },
            { value: 'heavy', label: 'Heavy' },
            { value: 'pendulous', label: 'Pendulous' },
          ],
          item.bustShape ?? 'auto',
          (bustShape) => updateItem({ bustShape }),
        ),
      ]),
      switchRow('Has Penis & Balls', Boolean(item.hasPenis), (hasPenis) =>
        updateItem({
          hasPenis,
          penisLengthCm: item.penisLengthCm ?? 15,
          ballsSize: item.ballsSize ?? 2,
        }),
      ),
    ])
    if (item.hasPenis) {
      propBox.append(
        h('div', { className: 'bt2-grid-2' }, [
          statTileInput('Length (cm)', item.penisLengthCm ?? 15, 1, (v) =>
            updateItem({ penisLengthCm: Math.max(1, v) }),
          ),
          statTileInput(`Balls (${formatBallsSize(item.ballsSize ?? 2)})`, item.ballsSize ?? 2, 1, (v) =>
            updateItem({ ballsSize: Math.max(1, v) }),
          ),
        ]),
      )
    }
    box.append(propBox)

    // Editable Gear list + Add Gear form
    const gearSection = h('div', { className: 'bt2-gear-list' })
    const toggleGearBtn = h('button', {
      className: 'bt2-btn',
      text: gearAddOpen.has(item.id) ? 'Close' : '+ Add Gear',
    })
    toggleGearBtn.addEventListener('click', () => {
      if (gearAddOpen.has(item.id)) gearAddOpen.delete(item.id)
      else gearAddOpen.add(item.id)
      onRerender()
    })
    gearSection.append(
      h('div', { className: 'bt2-row' }, [
        h('span', { className: 'bt2-card-title', text: `👕 Clothing & Gear (${item.gear.length})` }),
        toggleGearBtn,
      ]),
    )

    if (gearAddOpen.has(item.id)) {
      const gName = h('input', { className: 'bt2-input full' })
      gName.placeholder = 'Item name (e.g. Shirt, Ring, Toy)'
      const gMat = h('select', { className: 'bt2-select full' })
      for (const m of GEAR_MATERIALS) {
        const opt = h('option', { text: m })
        opt.value = m
        gMat.append(opt)
      }
      const gZone = h('select', { className: 'bt2-select full' })
      for (const z of CANONICAL_GEAR_ZONES) {
        const meta = GEAR_ZONE_META[z]
        const opt = h('option', { text: `${meta.icon} ${meta.label}` })
        opt.value = z
        gZone.append(opt)
      }
      gZone.value = 'top'
      const gAddBtn = h('button', { className: 'bt2-btn primary full', text: 'Add Gear Item' })
      gAddBtn.addEventListener('click', () => {
        const name = gName.value.trim()
        if (!name) return
        gearAddOpen.delete(item.id)
        onSaveState({
          ...state,
          nextItemId: state.nextItemId + 1,
          items: state.items.map((i) =>
            i.id === item.id
              ? {
                  ...i,
                  gear: [
                    ...i.gear,
                    {
                      id: `g${state.nextItemId}`,
                      name,
                      material: gMat.value as GearMaterial,
                      zone: gZone.value as GearZone,
                      integrity: 100,
                      volume: 0.25,
                    },
                  ],
                }
              : i,
          ),
        })
      })
      gearSection.append(
        h('div', { className: 'bt2-gear-card' }, [
          gName,
          h('div', { className: 'bt2-grid-2' }, [gMat, gZone]),
          gAddBtn,
        ]),
      )
    }

    if (item.gear.length > 1) {
      gearSection.append(
        segmentedControl<GearSortMode>(
          [
            { value: 'body', label: 'Body' },
            { value: 'material', label: 'Material' },
            { value: 'health', label: 'Health' },
            { value: 'name', label: 'A–Z' },
          ],
          preyGearSort,
          (m) => {
            preyGearSort = m
            onRerender()
          },
        ),
      )
    }

    if (item.gear.length === 0) {
      gearSection.append(h('div', { className: 'bt2-empty', text: 'No clothing or gear tracked.' }))
    } else {
      for (const g of sortGearItems(item.gear, preyGearSort)) {
        const meta = GEAR_ZONE_META[normalizeGearZone(g.zone)]
        const rmGear = h('button', { className: 'bt2-btn icon danger', text: '×', title: 'Remove gear' })
        rmGear.addEventListener('click', () => {
          updateItem({ gear: item.gear.filter((x) => x.id !== g.id) })
        })
        const cond = gearConditionLabel(g)
        gearSection.append(
          h('div', { className: 'bt2-gear-card' }, [
            h('div', { className: 'bt2-gear-head' }, [
              h('span', { text: `${meta.icon} ${g.name}` }),
              h('div', { className: 'bt2-item-meta' }, [
                h('span', { className: 'bt2-gear-tag', text: `${g.material} · ${meta.label}` }),
                rmGear,
              ]),
            ]),
            progressBar(
              cond,
              `${g.integrity}%`,
              g.integrity,
              g.integrity <= 25 ? 'crit' : g.integrity <= 55 ? 'warn' : 'safe',
            ),
          ]),
        )
      }
    }
    box.append(gearSection)
  }

  // Prey Action buttons stay always tappable when alive (clean 3×3 grid)
  if (item.lifeState !== 'dead') {
    const actGrid = h('div', { className: 'bt2-action-grid' })
    const preyActs: { kind: PreyActionKind; label: string }[] = [
      { kind: 'thrash', label: '💢 Thrash' },
      { kind: 'pushUp', label: '⬆️ Push Up' },
      { kind: 'flip', label: '🔄 Flip' },
      { kind: 'pressOut', label: '🖐️ Press Out' },
      { kind: 'massage', label: '💆 Massage' },
      { kind: 'tease', label: '💓 Tease' },
      { kind: 'masturbate', label: '💦 Masturbate' },
      { kind: 'gaspAir', label: '🫁 Gasp Air' },
      { kind: 'settle', label: '😌 Settle In' },
    ]
    for (const act of preyActs) {
      const btn = h('button', { className: 'bt2-btn', text: act.label })
      btn.addEventListener('click', () => queuePreyAction(state, item, act.kind, act.label, onSaveState))
      actGrid.append(btn)
    }
    box.append(actGrid)
  }

  return box
}

export function renderContentsTab(
  state: BioState,
  settings: BioSettings,
  onSaveState: (next: BioState) => void,
  onRerender: () => void,
): HTMLElement {
  const wrap = h('div', { className: 'bt2-body' })

  // Top Live | Digested Ledger switch
  wrap.append(
    segmentedControl<'live' | 'digested'>(
      [
        { value: 'live', label: `🫃 Live (${state.items.length})` },
        { value: 'digested', label: `📜 Digested (${state.digestedLog.length})` },
      ],
      contentsMode,
      (next) => {
        contentsMode = next
        onRerender()
      },
    ),
  )

  if (contentsMode === 'digested') {
    const log = state.digestedLog ?? []
    const totalGrowth = log.reduce((acc, e) => acc + (e.growthKg || 0), 0)
    const totalOrgasms = log.reduce((acc, e) => acc + (e.orgasmCount || 0), 0)

    wrap.append(
      h('div', { className: 'bt2-card' }, [
        h('div', { className: 'bt2-card-title', text: '📜 Digested Prey Ledger' }),
        h('div', { className: 'bt2-grid-2' }, [
          h('div', { className: 'bt2-stat-tile' }, [
            h('div', { className: 'bt2-stat-label', text: 'Prey Digested' }),
            h('div', { className: 'bt2-stat-value', text: `${log.length}` }),
          ]),
          h('div', { className: 'bt2-stat-tile' }, [
            h('div', { className: 'bt2-stat-label', text: 'Est. Mass Gained' }),
            h('div', { className: 'bt2-stat-value', text: `+${totalGrowth.toFixed(2)} kg` }),
          ]),
        ]),
        ...(totalOrgasms > 0
          ? [h('div', { className: 'bt2-empty', text: `Total prey orgasms recorded: ${totalOrgasms}` })]
          : []),
      ]),
    )

    if (log.length === 0) {
      wrap.append(
        h('div', { className: 'bt2-card' }, [
          h('div', { className: 'bt2-empty', text: 'No prey fully digested yet.' }),
        ]),
      )
    } else {
      for (const entry of [...log].reverse()) {
        const rmEntryBtn = h('button', { className: 'bt2-btn icon danger', text: '×', title: 'Remove entry' })
        rmEntryBtn.addEventListener('click', () => {
          onSaveState({
            ...state,
            digestedLog: state.digestedLog.filter((d) => d.id !== entry.id),
          })
        })

        const timeTrail = entry.expiredTime
          ? `${entry.swallowedTime} → ☠️ ${entry.expiredTime} → 💧 ${entry.liquefiedTime}`
          : `${entry.swallowedTime} → 💧 ${entry.liquefiedTime}`

        const card = h('div', { className: 'bt2-card' }, [
          h('div', { className: 'bt2-card-head' }, [
            h('span', { className: 'bt2-item-name', text: `🐾 ${entry.name}` }),
            h('div', { className: 'bt2-item-meta' }, [
              h('span', { className: 'bt2-count-badge', text: `${entry.initialVolume.toFixed(1)}L` }),
              rmEntryBtn,
            ]),
          ]),
          h('div', { className: 'bt2-feel-tags' }, [
            h('span', { className: 'bt2-feel-tag', text: FATE_LABEL[entry.fate] ?? entry.fate }),
            h('span', { className: 'bt2-feel-tag', text: `${entry.willingness} · ${entry.entry}` }),
            h('span', { className: 'bt2-feel-tag', text: `+${entry.growthKg.toFixed(2)} kg` }),
            h('span', { className: 'bt2-feel-tag', text: `💗 ${entry.orgasmCount} orgasm${entry.orgasmCount === 1 ? '' : 's'}` }),
          ]),
          h('div', { className: 'bt2-empty', text: `🕒 ${timeTrail}` }),
        ])
        if (entry.lastWords) {
          card.append(h('div', { className: 'bt2-quote', text: `Last words: “${entry.lastWords}”` }))
        }
        wrap.append(card)
      }
    }
    return wrap
  }

  // Organ filter pills (only shown when Womb or Balls are enabled)
  const organOpts: { value: Organ; label: string }[] = [{ value: 'stomach', label: '🫃 Stomach' }]
  if (settings.unbirthEngine) organOpts.push({ value: 'womb', label: '🌸 Womb' })
  if (settings.cockVoreEngine) organOpts.push({ value: 'balls', label: '🫧 Balls' })
  if (!organOpts.some((o) => o.value === selectedOrgan)) selectedOrgan = 'stomach'

  if (organOpts.length > 1) {
    wrap.append(
      segmentedControl<Organ>(organOpts, selectedOrgan, (next) => {
        selectedOrgan = next
        onRerender()
      }),
    )
  }

  // Top action row: count + "+ Add Item" / "Close"
  const items = state.items.filter((i) => i.organ === selectedOrgan)
  const toggleAddBtn = h('button', {
    className: addFormOpen ? 'bt2-btn' : 'bt2-btn primary',
    text: addFormOpen ? 'Close' : '+ Add Item',
  })
  toggleAddBtn.addEventListener('click', () => {
    addFormOpen = !addFormOpen
    onRerender()
  })

  wrap.append(
    h('div', { className: 'bt2-row' }, [
      h('span', { className: 'bt2-card-title', text: `${selectedOrgan} (${items.length})` }),
      toggleAddBtn,
    ]),
  )

  // Manual Entry Form (only when opened)
  if (addFormOpen) {
    const nameIn = h('input', { className: 'bt2-input full' })
    nameIn.placeholder = 'Name (e.g. Fox, Wine, Steak)'

    const volIn = h('input', { className: 'bt2-input full' })
    volIn.type = 'number'
    volIn.step = '0.5'
    volIn.value = '55'
    volIn.placeholder = 'Volume / kg'

    const typeSel = h('select', { className: 'bt2-select full' })
    for (const tp of ['Prey', 'Food', 'Drink', 'Object'] as ItemType[]) {
      const opt = h('option', { text: tp })
      opt.value = tp
      typeSel.append(opt)
    }
    typeSel.addEventListener('change', () => {
      volIn.value =
        typeSel.value === 'Prey' ? '55' : typeSel.value === 'Drink' ? '0.5' : typeSel.value === 'Object' ? '0.2' : '1'
    })

    const effSel = h('select', { className: 'bt2-select full' })
    for (const ef of ['none', 'alcohol', 'water', 'spicy', 'soothing', 'fatty', 'sedative'] as ConsumableEffect[]) {
      const opt = h('option', { text: ef === 'none' ? 'Effect: none' : ef })
      opt.value = ef
      effSel.append(opt)
    }

    const matSel = h('select', { className: 'bt2-select full' })
    for (const m of GEAR_MATERIALS) {
      const opt = h('option', { text: `Material: ${m}` })
      opt.value = m
      matSel.append(opt)
    }

    const entrySel = h('select', { className: 'bt2-select full' })
    for (const en of ['head-first', 'feet-first'] as EntryOrientation[]) {
      const opt = h('option', { text: en })
      opt.value = en
      entrySel.append(opt)
    }

    const addBtn = h('button', { className: 'bt2-btn primary full', text: `Add to ${selectedOrgan}` })
    addBtn.addEventListener('click', () => {
      const name = nameIn.value.trim()
      const rawVol = Number(volIn.value)
      if (!name) return
      const tp = typeSel.value as ItemType
      const linkedNpc =
        tp === 'Prey'
          ? state.actors.find(
              (a) => a.id !== state.activeActorId && a.character.name.toLowerCase() === name.toLowerCase(),
            )
          : undefined
      const volume = Number.isFinite(rawVol) && rawVol > 0 ? rawVol : linkedNpc?.character.weightKg ?? 55
      addFormOpen = false
      const newId = `i${state.nextItemId}`
      let nextId = state.nextItemId + 1
      const inheritedGear =
        linkedNpc?.character.wornGear?.map((g) => ({ ...g, id: `g${nextId++}` })) ?? []
      if (tp === 'Prey') expandedItems.add(newId)
      onSaveState({
        ...state,
        nextItemId: nextId,
        actors: linkedNpc
          ? state.actors.map((a) => (a.id === linkedNpc.id ? { ...a, inScene: false } : a))
          : state.actors,
        items: [
          ...state.items,
          {
            id: newId,
            organ: selectedOrgan,
            name,
            type: tp,
            initialVolume: volume,
            volume,
            remainsFraction: tp === 'Prey' ? 0.08 : 0,
            progress: 0,
            effect: effSel.value as ConsumableEffect,
            hold: false,
            willingness: 'reluctant',
            entry: entrySel.value as EntryOrientation,
            posture: entrySel.value === 'head-first' ? 'inverted' : 'crouched',
            depth: 'middle',
            depthPct: 50,
            submersion: 20,
            headSubmerged: false,
            lifeState: tp === 'Prey' ? 'alert' : 'dead',
            sleeping: false,
            stamina: 100,
            breath: 100,
            arousal: 0,
            orgasmCount: 0,
            swallowedTime: state.time,
            gear: inheritedGear,
            heightCm: linkedNpc?.character.heightCm,
            breastSize: linkedNpc?.character.breastSize,
            bustShape: linkedNpc?.character.bustShape,
            hipSize: linkedNpc?.character.hipSize,
            skinTone: linkedNpc?.character.skinTone,
            skinCustomHex: linkedNpc?.character.skinCustomHex,
            hasPenis: linkedNpc?.character.hasPenis,
            penisLengthCm: linkedNpc?.character.penisLengthCm,
            ballsSize: linkedNpc?.character.ballsSize,
            build: linkedNpc?.character.build || undefined,
            material: tp === 'Object' ? (matSel.value as GearMaterial) : undefined,
            zone: tp === 'Object' ? 'accessory' : undefined,
            zones: { head: 100, torso: 100, arms: 100, pelvis: 100, legs: 100, feet: 100 },
            morale: 'Defiant',
            struggleRate: 0,
            addedAt: 0,
          },
        ],
      })
    })

    wrap.append(
      h('div', { className: 'bt2-card' }, [
        h('div', { className: 'bt2-card-title', text: 'Add Item' }),
        nameIn,
        h('div', { className: 'bt2-grid-2' }, [
          h('div', { className: 'bt2-mini-field' }, [h('span', { text: 'Type' }), typeSel]),
          h('div', { className: 'bt2-mini-field' }, [h('span', { text: 'Weight / L' }), volIn]),
        ]),
        h('div', { className: 'bt2-grid-2' }, [
          h('div', { className: 'bt2-mini-field' }, [h('span', { text: 'Effect' }), effSel]),
          h('div', { className: 'bt2-mini-field' }, [h('span', { text: 'Entry / Material' }), entrySel]),
        ]),
        matSel,
        addBtn,
      ]),
    )
  }

  // Extra balls fluid indicator
  if (selectedOrgan === 'balls' && state.ballsFluidL > 0) {
    wrap.append(
      h('div', { className: 'bt2-card' }, [
        h('div', { className: 'bt2-telemetry-line', text: `Stored fluid: ${state.ballsFluidL.toFixed(1)}L` }),
      ]),
    )
  }

  // Item Cards
  if (items.length === 0) {
    wrap.append(
      h('div', { className: 'bt2-card' }, [
        h('div', { className: 'bt2-empty', text: `Nothing in ${selectedOrgan} right now.` }),
      ]),
    )
  } else {
    for (const item of items) {
      const isPrey = item.type === 'Prey'
      const isOpen = expandedItems.has(item.id)

      const rmBtn = h('button', { className: 'bt2-btn icon danger', text: '×', title: 'Remove item' })
      rmBtn.addEventListener('click', () => {
        expandedItems.delete(item.id)
        onSaveState({ ...state, items: state.items.filter((i) => i.id !== item.id) })
      })

      const rightControls: HTMLElement[] = [h('span', { text: `${item.volume.toFixed(1)}L` })]
      if (isPrey) {
        rightControls.unshift(
          h('span', { className: `bt2-life-badge bt2-life-${item.lifeState}`, text: item.lifeState }),
        )
        const expBtn = h('button', {
          className: 'bt2-btn icon',
          text: isOpen ? '▴' : '▾',
          title: isOpen ? 'Collapse details' : 'Expand details',
        })
        expBtn.addEventListener('click', () => {
          if (isOpen) expandedItems.delete(item.id)
          else expandedItems.add(item.id)
          onRerender()
        })
        rightControls.push(expBtn)
      }
      rightControls.push(rmBtn)

      const effLabel = item.effect !== 'none' ? ` · ${item.effect}` : ''
      const holdLabel = item.hold ? ' · HELD' : ''
      const isDual = (state.character.stomachCount ?? 1) === 2 && item.organ === 'stomach'
      const chName = isDual
        ? ` · ${state.character.stomachNames?.[item.chamber ?? 0] || ((item.chamber ?? 0) === 0 ? 'Upper' : 'Lower')}`
        : ''
      const isObject = item.type === 'Object'
      const barLabel = isObject
        ? `Object (${item.material ?? 'plastic'})${chName}`
        : `${item.type}${effLabel}${holdLabel}${chName}`
      const barPct = isObject ? Math.round(100 - item.progress) : Math.round(item.progress)
      const itemCard = h('div', { className: `bt2-item type-${item.type}` }, [
        h('div', { className: 'bt2-item-head' }, [
          h('span', { className: 'bt2-item-name', text: `${TYPE_ICON[item.type]} ${item.name}` }),
          h('div', { className: 'bt2-item-meta' }, rightControls),
        ]),
        progressBar(
          barLabel,
          isObject ? `${barPct}% hp` : `${barPct}%`,
          barPct,
          isObject ? 'safe' : 'accent',
        ),
      ])

      // Collapsed Prey Mini-Vitals Strip (quick glance without expanding!)
      if (isPrey && !isOpen && item.lifeState !== 'dead') {
        const postureShort = (POSTURE_LABEL[item.posture ?? 'curled'] || item.posture || 'Curled').split(' ')[0]
        const miniBits = [
          `🫁 ${Math.round(item.breath)}%`,
          `💗 ${Math.round(item.arousal ?? 0)}%`,
          postureShort,
          ...(item.sleeping ? ['😴'] : []),
          ...(item.gear.length > 0 ? [`👕 ${item.gear.length}`] : []),
        ]
        itemCard.append(h('div', { className: 'bt2-empty', text: miniBits.join(' · ') }))
      }

      if (isPrey && isOpen) {
        itemCard.append(renderPreyDetails(item, state, settings, onSaveState, onRerender))
      }

      wrap.append(itemCard)
    }
  }

  return wrap
}
