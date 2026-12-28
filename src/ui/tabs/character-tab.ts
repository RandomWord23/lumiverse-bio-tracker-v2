import type { BioSettings, BioState } from '../../shared/schema'
import { h, numberRow, progressBar, statTileInput } from '../components'

export function renderCharacterTab(
  state: BioState,
  settings: BioSettings,
  onSaveState: (next: BioState) => void,
): HTMLElement {
  const wrap = h('div', { className: 'bt2-body' })

  const nameInput = h('input', { className: 'bt2-input full' })
  nameInput.type = 'text'
  nameInput.placeholder = 'Character name'
  nameInput.value = state.character.name
  nameInput.addEventListener('change', () => {
    onSaveState({ ...state, character: { ...state.character, name: nameInput.value.trim() } })
  })

  const timeInput = h('input', { className: 'bt2-input' })
  timeInput.type = 'text'
  timeInput.value = state.time
  timeInput.placeholder = 'HH:MM'
  timeInput.style.width = '78px'
  timeInput.style.textAlign = 'center'
  timeInput.addEventListener('change', () => {
    onSaveState({ ...state, time: timeInput.value.trim() })
  })

  wrap.append(
    h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-title', text: 'Identity & Clock' }),
      nameInput,
      h('div', { className: 'bt2-row' }, [
        h('span', { className: 'bt2-row-label', text: '🕒 Story Time (HH:MM)' }),
        timeInput,
      ]),
      h('div', { className: 'bt2-grid-2' }, [
        h('div', { className: 'bt2-stat-tile' }, [
          h('div', { className: 'bt2-stat-label', text: 'Turn' }),
          h('div', { className: 'bt2-stat-value', text: `#${state.turn}` }),
        ]),
        h('div', { className: 'bt2-stat-tile' }, [
          h('div', { className: 'bt2-stat-label', text: 'Total Absorbed' }),
          h('div', { className: 'bt2-stat-value', text: `${state.totalDigestedVol.toFixed(2)}L` }),
        ]),
      ]),
    ]),
  )

  wrap.append(
    h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-title', text: 'Body Measurements' }),
      h('div', { className: 'bt2-grid-2' }, [
        statTileInput('Height (cm)', state.character.heightCm, 1, (v) =>
          onSaveState({ ...state, character: { ...state.character, heightCm: v } }),
        ),
        statTileInput('Weight (kg)', state.character.weightKg, 0.1, (v) =>
          onSaveState({ ...state, character: { ...state.character, weightKg: v } }),
        ),
        statTileInput('Hips', state.character.hipSize, 0.5, (v) =>
          onSaveState({ ...state, character: { ...state.character, hipSize: v } }),
        ),
        statTileInput('Breasts', state.character.breastSize, 0.1, (v) =>
          onSaveState({ ...state, character: { ...state.character, breastSize: v } }),
        ),
      ]),
    ]),
  )

  const stomachUsed = state.items
    .filter((i) => i.organ === 'stomach')
    .reduce((acc, i) => acc + i.volume, 0)
  const capCard = h('div', { className: 'bt2-card' }, [
    h('div', { className: 'bt2-card-title', text: 'Organ Capacities (L)' }),
    numberRow('Stomach', state.stomachCapacity, 0.5, (v) =>
      onSaveState({ ...state, stomachCapacity: Math.max(0.5, v) }),
    ),
    progressBar(
      'Stomach usage',
      `${stomachUsed.toFixed(1)} / ${state.stomachCapacity.toFixed(1)}L`,
      state.stomachCapacity > 0 ? (stomachUsed / state.stomachCapacity) * 100 : 0,
      'accent',
    ),
  ])

  if (settings.unbirthEngine) {
    capCard.append(
      numberRow('Womb', state.wombCapacity, 0.5, (v) =>
        onSaveState({ ...state, wombCapacity: Math.max(0.5, v) }),
      ),
    )
  }
  if (settings.cockVoreEngine) {
    capCard.append(
      numberRow('Balls', state.ballsCapacity, 0.5, (v) =>
        onSaveState({ ...state, ballsCapacity: Math.max(0.5, v) }),
      ),
    )
  }

  wrap.append(capCard)
  return wrap
}
