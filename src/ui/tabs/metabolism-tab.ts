import { getStomachCapacity } from '../../shared/defaults.ts'
import { computeBellyTelemetry } from '../../shared/telemetry.ts'
import type {
  ActivityLevel,
  BioSettings,
  BioState,
  ConsumableEffect,
  EntryOrientation,
  ItemType,
  Organ,
  OrganItem,
  PredActionKind,
  PreyActionKind,
  StackDepth,
  Willingness,
} from '../../shared/schema'
import { h, progressBar, segmentedControl, switchRow } from '../components'

const TYPE_ICON: Record<ItemType, string> = {
  Food: '🍖',
  Drink: '🥤',
  Prey: '🐾',
  Fluid: '💧',
}

const ORGAN_ICON: Record<Organ, string> = {
  stomach: '🫃',
  womb: '🌸',
  balls: '🫧',
}

let addFormOpen = false
const expandedItems = new Set<string>()

function queueAction(
  state: BioState,
  actor: 'pred' | string,
  actorName: string,
  kind: PredActionKind | PreyActionKind,
  label: string,
  onSaveState: (next: BioState) => void,
  volume?: number,
): void {
  const id = `qa_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
  onSaveState({
    ...state,
    pendingActions: [...state.pendingActions, { id, actor, actorName, kind, label, volume }],
  })
}

function renderPreyDetails(
  item: OrganItem,
  state: BioState,
  onSaveState: (next: BioState) => void,
): HTMLElement {
  const updateItem = (patch: Partial<OrganItem>) => {
    onSaveState({
      ...state,
      items: state.items.map((i) => (i.id === item.id ? { ...i, ...patch } : i)),
    })
  }

  const box = h('div', { className: 'bt2-prey-details' })

  // 3-zone integrity bars
  box.append(
    h('div', { className: 'bt2-grid-3' }, [
      progressBar('Head', `${item.zones.head}%`, item.zones.head, item.zones.head < 35 ? 'crit' : 'accent'),
      progressBar('Torso', `${item.zones.torso}%`, item.zones.torso, item.zones.torso < 30 ? 'crit' : 'accent'),
      progressBar('Legs', `${item.zones.legs}%`, item.zones.legs, 'accent'),
    ]),
  )

  // Vitals summary line
  const headNote = item.headSubmerged ? ' · head under' : ''
  box.append(
    h('div', {
      className: 'bt2-telemetry-line',
      text: `⚡ Stam ${Math.round(item.stamina)}% · 🫁 Breath ${Math.round(item.breath)}% · 🌊 Sub ${item.submersion}%${headNote} · 👕 Gear ${item.gearIntegrity}% · ${item.morale}`,
    }),
  )

  // Selects: willingness / entry / depth
  const willSel = h('select', { className: 'bt2-select' })
  for (const w of ['eager', 'willing', 'reluctant', 'fighting'] as Willingness[]) {
    const opt = h('option', { text: w })
    opt.value = w
    if (item.willingness === w) opt.selected = true
    willSel.append(opt)
  }
  willSel.addEventListener('change', () => updateItem({ willingness: willSel.value as Willingness }))

  const entrySel = h('select', { className: 'bt2-select' })
  for (const e of ['head-first', 'feet-first'] as EntryOrientation[]) {
    const opt = h('option', { text: e })
    opt.value = e
    if (item.entry === e) opt.selected = true
    entrySel.append(opt)
  }
  entrySel.addEventListener('change', () => updateItem({ entry: entrySel.value as EntryOrientation }))

  const depthSel = h('select', { className: 'bt2-select' })
  for (const d of ['bottom', 'middle', 'top'] as StackDepth[]) {
    const opt = h('option', { text: d })
    opt.value = d
    if (item.depth === d) opt.selected = true
    depthSel.append(opt)
  }
  depthSel.addEventListener('change', () => updateItem({ depth: depthSel.value as StackDepth }))

  box.append(h('div', { className: 'bt2-grid-3' }, [willSel, entrySel, depthSel]))

  // Hold toggle
  box.append(switchRow('Hold (pause breakdown & air drain)', item.hold, (hold) => updateItem({ hold })))

  // Descriptive & live RP inputs
  const textInput = (label: string, val: string | undefined, placeholder: string, onCommit: (v: string) => void) => {
    const inp = h('input', { className: 'bt2-input full' })
    inp.value = val ?? ''
    inp.placeholder = placeholder
    inp.addEventListener('change', () => onCommit(inp.value.trim()))
    return h('div', { className: 'bt2-mini-field' }, [h('span', { text: label }), inp])
  }

  box.append(
    h('div', { className: 'bt2-grid-2' }, [
      textInput('Build / Size', item.build, 'e.g. 170cm slender', (v) => updateItem({ build: v || undefined })),
      textInput('Pose', item.pose, 'e.g. curled tight', (v) => updateItem({ pose: v || undefined })),
    ]),
    textInput('Doing', item.doing, 'e.g. pressing against wall', (v) => updateItem({ doing: v || undefined })),
    textInput('Speech / Thought', item.speech, 'e.g. "Let me out!"', (v) => updateItem({ speech: v || undefined })),
    textInput('Appearance', item.appearance, 'e.g. red hair, jacket', (v) =>
      updateItem({ appearance: v || undefined }),
    ),
  )

  // Queued Prey Actions (only while alive)
  if (item.lifeState !== 'dead') {
    const actRow = h('div', { className: 'bt2-action-row' })
    const preyActs: { kind: PreyActionKind; label: string }[] = [
      { kind: 'thrash', label: '💢 Thrash' },
      { kind: 'pushUp', label: '⬆️ Push Up' },
      { kind: 'settle', label: '😌 Settle In' },
    ]
    for (const act of preyActs) {
      const btn = h('button', { className: 'bt2-btn', text: act.label })
      btn.addEventListener('click', () =>
        queueAction(state, item.id, item.name, act.kind, act.label, onSaveState),
      )
      actRow.append(btn)
    }
    box.append(actRow)
  }

  return box
}

function renderOrganCard(
  title: string,
  organ: Organ,
  capacity: number | null,
  state: BioState,
  onSaveState: (next: BioState) => void,
  onRerender: () => void,
): HTMLElement {
  const items = state.items.filter((i) => i.organ === organ)
  const solidUsed = items.reduce((acc, i) => acc + i.volume, 0)
  const t = computeBellyTelemetry(state)
  const displayUsed = organ === 'stomach' ? t.totalBellyL : solidUsed

  const card = h('div', { className: 'bt2-card' })
  card.append(
    h('div', { className: 'bt2-card-head' }, [
      h('div', { className: 'bt2-card-title', text: `${ORGAN_ICON[organ]} ${title}` }),
      h('span', {
        className: 'bt2-count-badge',
        text: capacity !== null ? `${displayUsed.toFixed(1)} / ${capacity.toFixed(1)}L` : `${items.length}`,
      }),
    ]),
  )

  if (capacity !== null) {
    const pct = capacity > 0 ? (displayUsed / capacity) * 100 : 0
    card.append(
      progressBar(
        pct > 100 ? `Overcapacity (${t.mobilityLabel})` : 'Fullness',
        `${Math.round(pct)}%`,
        pct,
        pct > 100 ? 'crit' : pct >= 75 ? 'warn' : 'accent',
      ),
    )
  }

  if (organ === 'stomach') {
    card.append(
      h('div', {
        className: 'bt2-telemetry-line',
        text: `Solid ${t.solidL}L · Slurry ${t.slurryL}L · Gas ${t.gasL}L · Air ${t.airL}L (O₂ ${Math.round(state.oxygenPct)}%)`,
      }),
    )
  }
  if (organ === 'balls' && state.ballsFluidL > 0) {
    card.append(
      h('div', { className: 'bt2-telemetry-line', text: `Stored fluid: ${state.ballsFluidL.toFixed(1)}L` }),
    )
  }

  if (items.length === 0) {
    card.append(h('div', { className: 'bt2-empty', text: 'No solid items inside right now.' }))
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
      const itemCard = h('div', { className: `bt2-item type-${item.type}` }, [
        h('div', { className: 'bt2-item-head' }, [
          h('span', { className: 'bt2-item-name', text: `${TYPE_ICON[item.type]} ${item.name}` }),
          h('div', { className: 'bt2-item-meta' }, rightControls),
        ]),
        progressBar(
          `${item.type}${effLabel}${holdLabel}`,
          `${Math.round(item.progress)}%`,
          item.progress,
          'accent',
        ),
      ])

      if (isPrey && isOpen) {
        itemCard.append(renderPreyDetails(item, state, onSaveState))
      }

      card.append(itemCard)
    }
  }

  return card
}

export function renderMetabolismTab(
  state: BioState,
  settings: BioSettings,
  onSaveState: (next: BioState) => void,
  onRerender: () => void,
): HTMLElement {
  const wrap = h('div', { className: 'bt2-body' })
  const t = computeBellyTelemetry(state)
  const cap = getStomachCapacity(state)

  // Queued Actions Tray (shown when user has queued actions for next Generate)
  if (state.pendingActions.length > 0) {
    const tray = h('div', { className: 'bt2-queue-tray' })
    tray.append(h('div', { className: 'bt2-card-title', text: 'Queued for next Generate:' }))
    for (const act of state.pendingActions) {
      const cancelBtn = h('button', { className: 'bt2-queue-x', text: '×', title: 'Cancel action' })
      cancelBtn.addEventListener('click', () => {
        onSaveState({
          ...state,
          pendingActions: state.pendingActions.filter((a) => a.id !== act.id),
        })
      })
      tray.append(
        h('span', { className: 'bt2-queue-chip' }, [`${act.actorName}: ${act.label}`, cancelBtn]),
      )
    }
    wrap.append(tray)
  }

  // Belly Feel + Vitals + Pred Actions card
  const predRow = h('div', { className: 'bt2-action-row' })
  const predActs: { kind: PredActionKind; label: string }[] = [
    { kind: 'rub', label: '✋ Rub' },
    { kind: 'squeeze', label: '✊ Squeeze' },
    { kind: 'burp', label: '💨 Burp' },
    { kind: 'swallowAir', label: '🌬️ +Air' },
  ]
  for (const act of predActs) {
    const btn = h('button', { className: 'bt2-btn', text: act.label })
    btn.addEventListener('click', () =>
      queueAction(state, 'pred', state.character.name || 'Pred', act.kind, act.label, onSaveState),
    )
    predRow.append(btn)
  }

  wrap.append(
    h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-title', text: 'Vitals & Belly Feel' }),
      h('div', { className: 'bt2-grid-2' }, [
        h('div', { className: 'bt2-stat-tile' }, [
          progressBar(
            `Acid (${state.acidPotency}x)`,
            `${Math.round(state.acid)}%`,
            state.acid,
            state.acid >= 80 ? 'crit' : state.acid >= 50 ? 'warn' : 'accent',
          ),
        ]),
        h('div', { className: 'bt2-stat-tile' }, [
          progressBar(
            'Indigestion',
            `${Math.round(state.indigestion)}%`,
            state.indigestion,
            state.indigestion >= 75 ? 'crit' : state.indigestion >= 40 ? 'warn' : 'safe',
          ),
        ]),
      ]),
      h('div', {
        className: 'bt2-telemetry-line',
        text: `Shape: ${t.shape} · Feel: ${t.feel} · Sound: ${t.loudnessLabel} (${t.loudnessPct}%)`,
      }),
      segmentedControl<ActivityLevel>(
        [
          { value: 'resting', label: 'Rest' },
          { value: 'normal', label: 'Normal' },
          { value: 'active', label: 'Active' },
          { value: 'strenuous', label: 'Hard' },
        ],
        state.activity,
        (activity) => onSaveState({ ...state, activity }),
      ),
      switchRow('Actively suppressing prey', state.suppressing, (checked) =>
        onSaveState({ ...state, suppressing: checked }),
      ),
      predRow,
    ]),
  )

  // Stage 1: Stomach
  wrap.append(renderOrganCard('Stomach', 'stomach', cap, state, onSaveState, onRerender))

  // Stage 2 & 3: Small Intestine + Colon
  const expelBtn = h('button', { className: 'bt2-btn', text: 'Queue Expel' })
  expelBtn.addEventListener('click', () =>
    queueAction(state, 'pred', state.character.name || 'Pred', 'expelColon', 'Expel Colon', onSaveState),
  )

  const colonInfo =
    state.colonRemains.length > 0
      ? `${state.colonWasteL.toFixed(1)}L waste + ${state.colonRemains.map((r) => r.name).join(', ')}`
      : `${state.colonWasteL.toFixed(1)}L waste`

  wrap.append(
    h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-head' }, [
        h('div', { className: 'bt2-card-title', text: '🌀 Lower GI Pipeline' }),
        expelBtn,
      ]),
      h('div', {
        className: 'bt2-telemetry-line',
        text: `Small Intestine: ${state.smallIntestineL.toFixed(1)}L absorbing (${settings.emptyingRatePct}%/hr drain · ${settings.massRetentionPct}% retention)`,
      }),
      h('div', { className: 'bt2-telemetry-line', text: `Colon (holding): ${colonInfo}` }),
    ]),
  )

  if (settings.unbirthEngine) {
    wrap.append(renderOrganCard('Womb', 'womb', state.wombCapacity, state, onSaveState, onRerender))
  }
  if (settings.cockVoreEngine) {
    wrap.append(renderOrganCard('Balls', 'balls', state.ballsCapacity, state, onSaveState, onRerender))
  }

  // Collapsible Manual Entry card ("Close" instead of "Hide"!)
  const toggleAddBtn = h('button', {
    className: 'bt2-btn',
    text: addFormOpen ? 'Close' : '+ Add Item',
  })
  toggleAddBtn.addEventListener('click', () => {
    addFormOpen = !addFormOpen
    onRerender()
  })

  const addCard = h('div', { className: 'bt2-card' }, [
    h('div', { className: 'bt2-card-head' }, [
      h('div', { className: 'bt2-card-title', text: 'Manual Entry' }),
      toggleAddBtn,
    ]),
  ])

  if (addFormOpen) {
    const nameIn = h('input', { className: 'bt2-input full' })
    nameIn.placeholder = 'Item name (e.g. Fox, Wine, Steak)'
    const volIn = h('input', { className: 'bt2-input' })
    volIn.type = 'number'
    volIn.step = '0.5'
    volIn.value = '1'
    volIn.title = 'Volume in liters (1 kg ≈ 1 L)'
    volIn.style.width = '70px'

    const organSel = h('select', { className: 'bt2-select' })
    const availableOrgans: Organ[] = ['stomach']
    if (settings.unbirthEngine) availableOrgans.push('womb')
    if (settings.cockVoreEngine) availableOrgans.push('balls')
    for (const o of availableOrgans) {
      const opt = h('option', { text: o })
      opt.value = o
      organSel.append(opt)
    }

    const typeSel = h('select', { className: 'bt2-select' })
    for (const tp of ['Prey', 'Food', 'Drink'] as ItemType[]) {
      const opt = h('option', { text: tp })
      opt.value = tp
      typeSel.append(opt)
    }

    const effSel = h('select', { className: 'bt2-select' })
    for (const ef of ['none', 'alcohol', 'water', 'spicy', 'soothing', 'fatty', 'sedative'] as ConsumableEffect[]) {
      const opt = h('option', { text: ef === 'none' ? 'Effect: none' : ef })
      opt.value = ef
      effSel.append(opt)
    }

    const entrySel = h('select', { className: 'bt2-select' })
    for (const en of ['head-first', 'feet-first'] as EntryOrientation[]) {
      const opt = h('option', { text: en })
      opt.value = en
      entrySel.append(opt)
    }

    const addBtn = h('button', { className: 'bt2-btn primary', text: 'Add' })
    addBtn.addEventListener('click', () => {
      const name = nameIn.value.trim()
      const volume = Number(volIn.value)
      if (!name || !Number.isFinite(volume) || volume <= 0) return
      const tp = typeSel.value as ItemType
      addFormOpen = false
      const newId = `i${state.nextItemId}`
      if (tp === 'Prey') expandedItems.add(newId)
      onSaveState({
        ...state,
        nextItemId: state.nextItemId + 1,
        items: [
          ...state.items,
          {
            id: newId,
            organ: organSel.value as Organ,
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
            depth: 'middle',
            submersion: 25,
            headSubmerged: false,
            lifeState: tp === 'Prey' ? 'alert' : 'dead',
            stamina: 100,
            breath: 100,
            gearIntegrity: tp === 'Prey' ? 100 : 0,
            zones: { head: 100, torso: 100, legs: 100 },
            morale: 'Defiant',
            struggleRate: 0,
            addedAt: 0,
          },
        ],
      })
    })

    addCard.append(
      nameIn,
      h('div', { className: 'bt2-row' }, [organSel, typeSel, volIn]),
      h('div', { className: 'bt2-row' }, [effSel, entrySel, addBtn]),
    )
  }

  wrap.append(addCard)

  if (state.recentEvents.length > 0) {
    const list = h('div', { className: 'bt2-event-list' })
    for (const evt of state.recentEvents.slice(-5).reverse()) {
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
