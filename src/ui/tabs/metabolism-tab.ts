import type { BioSettings, BioState, ItemType, Organ, Willingness } from '../../shared/schema'
import { h, progressBar, toggleRow } from '../components'

function renderOrganSection(
  title: string,
  organ: Organ,
  capacity: number | null,
  state: BioState,
  onSaveState: (next: BioState) => void,
): HTMLElement {
  const items = state.items.filter((i) => i.organ === organ)
  const used = items.reduce((acc, i) => acc + i.volume, 0)
  const sec = h('div', { className: 'bt2-section' })
  sec.append(h('div', { className: 'bt2-section-title', text: title }))

  if (capacity !== null) {
    sec.append(progressBar('Capacity', `${used.toFixed(1)} / ${capacity.toFixed(1)}L`, (used / capacity) * 100))
  }

  if (items.length === 0) {
    sec.append(h('div', { className: 'bt2-empty', text: 'Empty' }))
  } else {
    for (const item of items) {
      const rmBtn = h('button', { className: 'bt2-btn danger', text: '×', title: 'Remove item' })
      rmBtn.addEventListener('click', () => {
        onSaveState({ ...state, items: state.items.filter((i) => i.id !== item.id) })
      })

      const card = h('div', { className: 'bt2-item' }, [
        h('div', { className: 'bt2-item-head' }, [
          h('span', { text: `${item.name} (${item.volume.toFixed(1)}L)` }),
          rmBtn,
        ]),
        progressBar(item.type, `${Math.round(item.progress)}%`, item.progress),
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
        card.append(
          h('div', { className: 'bt2-row' }, [
            h('span', { text: `Stamina ${Math.round(item.stamina)}% · Struggle ${item.struggleRate}` }),
            willSel,
          ]),
        )
      }

      sec.append(card)
    }
  }

  return sec
}

export function renderMetabolismTab(
  state: BioState,
  settings: BioSettings,
  onSaveState: (next: BioState) => void,
): HTMLElement {
  const wrap = h('div', { className: 'bt2-body' })

  wrap.append(
    h('div', { className: 'bt2-section' }, [
      h('div', { className: 'bt2-section-title', text: 'Vitals' }),
      progressBar('Stomach Acid', `${Math.round(state.acid)}%`, state.acid),
      progressBar('Indigestion', `${Math.round(state.indigestion)}%`, state.indigestion),
      toggleRow('Actively suppressing prey', state.suppressing, (checked) =>
        onSaveState({ ...state, suppressing: checked }),
      ),
    ]),
  )

  wrap.append(renderOrganSection('Stomach', 'stomach', state.stomachCapacity, state, onSaveState))
  wrap.append(renderOrganSection('Bowels', 'bowels', null, state, onSaveState))

  if (settings.unbirthEngine) {
    wrap.append(renderOrganSection('Womb', 'womb', state.wombCapacity, state, onSaveState))
  }
  if (settings.cockVoreEngine) {
    wrap.append(renderOrganSection('Balls', 'balls', state.ballsCapacity, state, onSaveState))
  }

  // Quick manual add
  const nameIn = h('input', { className: 'bt2-input full' })
  nameIn.placeholder = 'Item name'
  const volIn = h('input', { className: 'bt2-input' })
  volIn.type = 'number'
  volIn.step = '0.1'
  volIn.value = '0.5'
  const organSel = h('select', { className: 'bt2-select' })
  for (const o of ['stomach', 'bowels', 'womb', 'balls'] as Organ[]) {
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

  wrap.append(
    h('div', { className: 'bt2-section' }, [
      h('div', { className: 'bt2-section-title', text: 'Quick Add Item' }),
      nameIn,
      h('div', { className: 'bt2-row' }, [organSel, typeSel, volIn, addBtn]),
    ]),
  )

  if (state.recentEvents.length > 0) {
    wrap.append(
      h('div', { className: 'bt2-section' }, [
        h('div', { className: 'bt2-section-title', text: 'Recent Events' }),
        h('div', { className: 'bt2-events', text: state.recentEvents.slice(-5).join('\n') }),
      ]),
    )
  }

  return wrap
}
