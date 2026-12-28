import { getStomachCapacity } from '../../shared/defaults.ts'
import { computeBellyTelemetry } from '../../shared/telemetry.ts'
import type { ActivityLevel, BioSettings, BioState, PredActionKind } from '../../shared/schema'
import { h, progressBar, segmentedControl, switchRow } from '../components'

function queuePredAction(
  state: BioState,
  kind: PredActionKind,
  label: string,
  onSaveState: (next: BioState) => void,
): void {
  const id = `qa_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
  onSaveState({
    ...state,
    pendingActions: [
      ...state.pendingActions,
      { id, actor: 'pred', actorName: state.character.name || 'Pred', kind, label },
    ],
  })
}

export function renderBellyTab(
  state: BioState,
  settings: BioSettings,
  onSaveState: (next: BioState) => void,
): HTMLElement {
  const wrap = h('div', { className: 'bt2-body' })
  const t = computeBellyTelemetry(state)
  const cap = getStomachCapacity(state)

  // Queued Actions Tray
  if (state.pendingActions.length > 0) {
    const tray = h('div', { className: 'bt2-queue-tray' })
    tray.append(h('div', { className: 'bt2-card-title', text: 'Queued for next Generate' }))
    const chips = h('div', { className: 'bt2-action-row' })
    for (const act of state.pendingActions) {
      const cancelBtn = h('button', { className: 'bt2-queue-x', text: '×', title: 'Cancel action' })
      cancelBtn.addEventListener('click', () => {
        onSaveState({
          ...state,
          pendingActions: state.pendingActions.filter((a) => a.id !== act.id),
        })
      })
      chips.append(h('span', { className: 'bt2-queue-chip' }, [`${act.actorName}: ${act.label}`, cancelBtn]))
    }
    tray.append(chips)
    wrap.append(tray)
  }

  // Hero Stomach Capacity Card
  wrap.append(
    h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-head' }, [
        h('div', { className: 'bt2-card-title', text: '🫃 Stomach Capacity' }),
        h('span', { className: 'bt2-count-badge', text: `${t.totalBellyL.toFixed(1)} / ${cap.toFixed(1)} L` }),
      ]),
      progressBar(
        t.fillPct > 100 ? `${t.sizeLabel} · ${t.mobilityLabel}` : t.sizeLabel,
        `${Math.round(t.fillPct)}%`,
        t.fillPct,
        t.fillPct > 100 ? 'crit' : t.fillPct >= 75 ? 'warn' : 'accent',
      ),
      h('div', { className: 'bt2-metric-grid' }, [
        h('div', { className: 'bt2-mini-stat' }, [
          h('span', { className: 'bt2-stat-label', text: 'Solid' }),
          h('span', { className: 'bt2-mini-val', text: `${t.solidL.toFixed(1)}L` }),
        ]),
        h('div', { className: 'bt2-mini-stat' }, [
          h('span', { className: 'bt2-stat-label', text: 'Slurry' }),
          h('span', { className: 'bt2-mini-val', text: `${t.slurryL.toFixed(1)}L` }),
        ]),
        h('div', { className: 'bt2-mini-stat' }, [
          h('span', { className: 'bt2-stat-label', text: 'Gas' }),
          h('span', { className: 'bt2-mini-val', text: `${t.gasL.toFixed(1)}L` }),
        ]),
        h('div', { className: 'bt2-mini-stat' }, [
          h('span', { className: 'bt2-stat-label', text: `Air (O₂ ${Math.round(state.oxygenPct)}%)` }),
          h('span', { className: 'bt2-mini-val', text: `${t.airL.toFixed(1)}L` }),
        ]),
      ]),
    ]),
  )

  // Vitals + Feel Card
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
      h('div', { className: 'bt2-feel-tags' }, [
        h('span', { className: 'bt2-feel-tag', text: `Size: ${t.sizeLabel}` }),
        h('span', { className: 'bt2-feel-tag', text: `Shape: ${t.shape}` }),
        h('span', { className: 'bt2-feel-tag', text: `Feel: ${t.feel}` }),
        h('span', { className: 'bt2-feel-tag', text: `Sound: ${t.loudnessLabel} (${t.loudnessPct}%)` }),
        h('span', {
          className: `bt2-feel-tag${t.fillPct > 100 ? ' crit' : ''}`,
          text: `Mobility: ${t.mobilityPct}% (${t.mobilityLabel})`,
        }),
      ]),
    ]),
  )

  // Controls & Pred Actions Card
  const predRow = h('div', { className: 'bt2-action-row' })
  const predActs: { kind: PredActionKind; label: string }[] = [
    { kind: 'rub', label: '✋ Rub' },
    { kind: 'squeeze', label: '✊ Squeeze' },
    { kind: 'burp', label: '💨 Burp' },
    { kind: 'swallowAir', label: '🌬️ +Air' },
  ]
  for (const act of predActs) {
    const btn = h('button', { className: 'bt2-btn', text: act.label })
    btn.addEventListener('click', () => queuePredAction(state, act.kind, act.label, onSaveState))
    predRow.append(btn)
  }

  wrap.append(
    h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-title', text: 'Posture & Actions' }),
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

  // Lower GI Card (Small Intestine + Colon + Transiting/Held Gear)
  const expelBtn = h('button', { className: 'bt2-btn', text: 'Queue Expel' })
  expelBtn.addEventListener('click', () => queuePredAction(state, 'expelColon', 'Expel Colon', onSaveState))

  const colonExtras: string[] = []
  if (state.colonRemains.length > 0) colonExtras.push(`${state.colonRemains.length} remains`)
  if (state.colonGear.length > 0) colonExtras.push(`${state.colonGear.length} item(s)`)
  const colonSub = colonExtras.length ? `+ ${colonExtras.join(', ')}` : 'waste only'

  const lowerCard = h('div', { className: 'bt2-card' }, [
    h('div', { className: 'bt2-card-head' }, [
      h('div', { className: 'bt2-card-title', text: '🌀 Lower GI Pipeline' }),
      expelBtn,
    ]),
    h('div', { className: 'bt2-grid-2' }, [
      h('div', { className: 'bt2-stat-tile' }, [
        h('div', { className: 'bt2-stat-label', text: 'Small Intestine' }),
        h('div', { className: 'bt2-stat-value', text: `${state.smallIntestineL.toFixed(1)}L` }),
        h('div', { className: 'bt2-empty', text: `${settings.massRetentionPct}% retention` }),
      ]),
      h('div', { className: 'bt2-stat-tile' }, [
        h('div', { className: 'bt2-stat-label', text: 'Colon (Holding)' }),
        h('div', { className: 'bt2-stat-value', text: `${state.colonWasteL.toFixed(1)}L` }),
        h('div', { className: 'bt2-empty', text: colonSub }),
      ]),
    ]),
  ])

  if (state.smallIntestineGear.length > 0) {
    const list = h('div', { className: 'bt2-gear-list' })
    list.append(h('div', { className: 'bt2-card-title', text: 'Transiting Intestines (health locked)' }))
    for (const tg of state.smallIntestineGear) {
      list.append(
        h('div', { className: 'bt2-gear-card' }, [
          h('div', { className: 'bt2-gear-head' }, [
            h('span', { text: `${tg.item.name}` }),
            h('span', { className: 'bt2-gear-tag', text: `${tg.item.material} · ${tg.item.integrity}% hp` }),
          ]),
          progressBar('Transit', `${tg.transitPct}%`, tg.transitPct, 'accent'),
        ]),
      )
    }
    lowerCard.append(list)
  }

  if (state.colonGear.length > 0 || state.colonRemains.length > 0) {
    const tags = h('div', { className: 'bt2-feel-tags' })
    for (const r of state.colonRemains) {
      tags.append(h('span', { className: 'bt2-feel-tag', text: `🦴 ${r.name} (${r.volume}L)` }))
    }
    for (const g of state.colonGear) {
      tags.append(h('span', { className: 'bt2-feel-tag', text: `🎒 ${g.name} (${g.material} ${g.integrity}%)` }))
    }
    lowerCard.append(tags)
  }

  wrap.append(lowerCard)

  return wrap
}
