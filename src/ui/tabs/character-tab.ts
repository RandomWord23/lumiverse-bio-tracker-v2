import type { BioSettings, BioState } from '../../shared/schema'
import { h, numberRow } from '../components'

export function renderCharacterTab(
  state: BioState,
  _settings: BioSettings,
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
  timeInput.style.width = '74px'
  timeInput.addEventListener('change', () => {
    onSaveState({ ...state, time: timeInput.value.trim() })
  })

  wrap.append(
    h('div', { className: 'bt2-section' }, [
      h('div', { className: 'bt2-section-title', text: 'Identity & Clock' }),
      nameInput,
      h('div', { className: 'bt2-row' }, [h('span', { text: 'Story Time (HH:MM)' }), timeInput]),
      h('div', { className: 'bt2-row' }, [
        h('span', { text: 'Turn / Absorbed' }),
        h('span', { text: `#${state.turn} · ${state.totalDigestedVol.toFixed(2)}L` }),
      ]),
    ]),
  )

  wrap.append(
    h('div', { className: 'bt2-section' }, [
      h('div', { className: 'bt2-section-title', text: 'Body Stats' }),
      numberRow('Height (cm)', state.character.heightCm, 1, (v) =>
        onSaveState({ ...state, character: { ...state.character, heightCm: v } }),
      ),
      numberRow('Weight (kg)', state.character.weightKg, 0.1, (v) =>
        onSaveState({ ...state, character: { ...state.character, weightKg: v } }),
      ),
      numberRow('Hip Size', state.character.hipSize, 0.5, (v) =>
        onSaveState({ ...state, character: { ...state.character, hipSize: v } }),
      ),
      numberRow('Breast Size', state.character.breastSize, 0.1, (v) =>
        onSaveState({ ...state, character: { ...state.character, breastSize: v } }),
      ),
    ]),
  )

  wrap.append(
    h('div', { className: 'bt2-section' }, [
      h('div', { className: 'bt2-section-title', text: 'Capacities (L)' }),
      numberRow('Stomach', state.stomachCapacity, 0.5, (v) =>
        onSaveState({ ...state, stomachCapacity: Math.max(0.5, v) }),
      ),
      numberRow('Womb', state.wombCapacity, 0.5, (v) =>
        onSaveState({ ...state, wombCapacity: Math.max(0.5, v) }),
      ),
      numberRow('Balls', state.ballsCapacity, 0.5, (v) =>
        onSaveState({ ...state, ballsCapacity: Math.max(0.5, v) }),
      ),
    ]),
  )

  return wrap
}
