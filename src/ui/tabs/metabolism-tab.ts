import type { BioSettings, BioState, ItemType, Organ, Willingness } from '../../shared/schema'
import { h, progressBar, switchRow } from '../components'

const TYPE_ICON: Record<ItemType, string> = {
  Food: '🍖',
  Drink: '🥤',
  Prey: '🐾',
  Waste: '🫧',
  Fluid: '💧',
}

const ORGAN_ICON: Record<Organ, string> = {
  stomach: '🫃',
  bowels: '🌀',
  womb: '🌸',
  balls: '🫧',
}

let addFormOpen = false

function renderOrganCard(
  title: string,
  organ: Organ,
  capacity: number | null,
  state: BioState,
  onSaveState: (next: BioState) => void,
): HTMLElement {
  const items = state.items.filter((i) => i.organ === organ)
  const used = items.reduce((acc, i) => acc + i.volume, 0)

  const card = h('div', { className: 'bt2-card' })
  card.append(
    h('div', { className: 'bt2-card-head' }, [
      h('div', { className: 'bt2-card-title', text: `${ORGAN_ICON[organ]} ${title}` }),
      h('span', {
        className: 'bt2-count-badge',
        text: capacity !== null ? `${used.toFixed(1)} / ${capacity.toFixed(1)}L` : `${items.length}`,
      }),
    ]),
  )

  if (capacity !== null) {
    const pct = capacity > 0 ? (used / capacity) * 100 : 0
    card.append(
      progressBar(
        pct > 100 ? 'Overcapacity!' : 'Fullness',
        `${Math.round(pct)}%`,
        pct,
        pct > 100 ? 'crit' : pct >= 75 ? 'warn' : 'accent',
      ),
    )
  }

  if (items.length === 0) {
    card.append(h('div', { className: 'bt2-empty', text: 'Nothing inside right now.' }))
  } else {
    for (const item of items) {
      const rmBtn = h('button', { className: 'bt2-btn icon danger', text: '×', title: 'Remove item' })
      rmBtn.addEventListener('click', () => {
        onSaveState({ ...state, items: state.items.filter((i) => i.id !== item.id) })
      })

      const itemCard = h('div', { className: `bt2-item type-${item.type}` }, [
        h('div', { className: 'bt2-item-head' }, [
          h('span', {
            className: 'bt2-item-name',
            text: `${TYPE_ICON[item.type]} ${item.name}`,
          }),
          h('div', { className: 'bt2-item-meta' }, [
            h('span', { text: `${item.volume.toFixed(1)}L` }),
            rmBtn,
          ]),
        ]),
        progressBar(item.type, `${Math.round(item.progress)}%`, item.progress, 'accent'),
      ])

      if (item.type === 'Prey') {
        const willSel = h('select', { className: 'bt2-select' })
        for (const w of ['willing', 'reluctant', 'fighting'] as Willingness[]) {
          const opt = h('option', { text: w })
          opt.value = w
          if (item.willingness === w) opt.selected = true
          willSel.append(opt)
        }
        willSel.addEventListener('change', () => {
          onSaveState({
            ...state,
            items: state.items.map((i) =>
              i.id === item.id ? { ...i, willingness: willSel.value as Willingness } : i,
            ),
          })
        })
        itemCard.append(
          h('div', { className: 'bt2-row' }, [
            h('span', {
              className: 'bt2-item-meta',
              text: `⚡ ${Math.round(item.stamina)}% · Struggle ${item.struggleRate}`,
            }),
            willSel,
          ]),
        )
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

  // Vitals glass card
  wrap.append(
    h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-title', text: 'Vitals' }),
      h('div', { className: 'bt2-grid-2' }, [
        h('div', { className: 'bt2-stat-tile' }, [
          progressBar(
            'Acid',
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
      switchRow('Actively suppressing prey', state.suppressing, (checked) =>
        onSaveState({ ...state, suppressing: checked }),
      ),
    ]),
  )

  wrap.append(renderOrganCard('Stomach', 'stomach', state.stomachCapacity, state, onSaveState))
  wrap.append(renderOrganCard('Bowels', 'bowels', null, state, onSaveState))

  if (settings.unbirthEngine) {
    wrap.append(renderOrganCard('Womb', 'womb', state.wombCapacity, state, onSaveState))
  }
  if (settings.cockVoreEngine) {
    wrap.append(renderOrganCard('Balls', 'balls', state.ballsCapacity, state, onSaveState))
  }

  // Collapsible Quick Add card
  const toggleAddBtn = h('button', {
    className: 'bt2-btn',
    text: addFormOpen ? 'Hide' : '+ Add Item',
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
    nameIn.placeholder = 'Item name (e.g. Apple, Fox)'
    const volIn = h('input', { className: 'bt2-input' })
    volIn.type = 'number'
    volIn.step = '0.1'
    volIn.value = '0.5'
    volIn.style.width = '72px'

    const organSel = h('select', { className: 'bt2-select' })
    const availableOrgans: Organ[] = ['stomach', 'bowels']
    if (settings.unbirthEngine) availableOrgans.push('womb')
    if (settings.cockVoreEngine) availableOrgans.push('balls')
    for (const o of availableOrgans) {
      const opt = h('option', { text: o })
      opt.value = o
      organSel.append(opt)
    }

    const typeSel = h('select', { className: 'bt2-select' })
    for (const t of ['Food', 'Drink', 'Prey'] as ItemType[]) {
      const opt = h('option', { text: t })
      opt.value = t
      typeSel.append(opt)
    }

    const addBtn = h('button', { className: 'bt2-btn primary', text: 'Add' })
    addBtn.addEventListener('click', () => {
      const name = nameIn.value.trim()
      const volume = Number(volIn.value)
      if (!name || !Number.isFinite(volume) || volume <= 0) return
      addFormOpen = false
      onSaveState({
        ...state,
        nextItemId: state.nextItemId + 1,
        items: [
          ...state.items,
          {
            id: `i${state.nextItemId}`,
            organ: organSel.value as Organ,
            name,
            type: typeSel.value as ItemType,
            volume,
            progress: 0,
            willingness: 'reluctant',
            stamina: 100,
            struggleRate: 0,
            addedAt: 0,
          },
        ],
      })
    })

    addCard.append(nameIn, h('div', { className: 'bt2-row' }, [organSel, typeSel, volIn, addBtn]))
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
