import { getStomachCapacity } from '../../shared/defaults.ts'
import { computeBellyTelemetry } from '../../shared/telemetry.ts'
import type { BioSettings, BioState } from '../../shared/schema'
import { h, numberRow, progressBar, statTileInput } from '../components'

export function renderCharacterTab(
  state: BioState,
  settings: BioSettings,
  onSaveState: (next: BioState) => void,
): HTMLElement {
  const wrap = h('div', { className: 'bt2-body' })
  const cap = getStomachCapacity(state)
  const t = computeBellyTelemetry(state)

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
          h('div', { className: 'bt2-stat-value', text: `${state.totalDigestedVol.toFixed(1)}L` }),
        ]),
      ]),
    ]),
  )

  wrap.append(
    h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-title', text: 'Body Measurements (1 kg ≈ 1 L)' }),
      h('div', { className: 'bt2-grid-2' }, [
        statTileInput('Height (cm)', state.character.heightCm, 1, (v) =>
          onSaveState({ ...state, character: { ...state.character, heightCm: v } }),
        ),
        statTileInput('Weight (kg)', state.character.weightKg, 0.5, (v) =>
          onSaveState({ ...state, character: { ...state.character, weightKg: Math.max(1, v) } }),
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

  const capCard = h('div', { className: 'bt2-card' }, [
    h('div', { className: 'bt2-card-title', text: 'Organ Capacities' }),
    numberRow('Stomach ratio (× body wt)', state.capacityRatio, 0.1, (v) =>
      onSaveState({ ...state, capacityRatio: Math.max(0.1, v) }),
    ),
    progressBar(
      `Stomach (${cap.toFixed(1)}L max · Mobility ${t.mobilityPct}%)`,
      `${t.totalBellyL.toFixed(1)} / ${cap.toFixed(1)}L`,
      t.fillPct,
      t.fillPct > 100 ? 'crit' : 'accent',
    ),
  ])

  if (settings.unbirthEngine) {
    capCard.append(
      numberRow('Womb capacity (L)', state.wombCapacity, 1, (v) =>
        onSaveState({ ...state, wombCapacity: Math.max(1, v) }),
      ),
    )
  }
  if (settings.cockVoreEngine) {
    capCard.append(
      numberRow('Balls capacity (L)', state.ballsCapacity, 1, (v) =>
        onSaveState({ ...state, ballsCapacity: Math.max(1, v) }),
      ),
    )
  }

  wrap.append(capCard)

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
