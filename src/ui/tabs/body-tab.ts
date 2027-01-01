import type {
  BioSettings,
  BioState,
  EggShell,
  MouthViewState,
  PussyViewState,
  ShaftViewAngle,
  WombViewState,
} from '../../shared/schema'
import { renderAnatomySvg, type AnatomyView } from '../anatomy-gfx'
import { h, numberRow, progressBar, rangeRow, segmentedControl, switchRow } from '../components'

let activeView: AnatomyView = 'bust'

export function renderBodyTab(
  state: BioState,
  settings: BioSettings,
  onSaveState: (next: BioState) => void,
  onRerender: () => void,
): HTMLElement {
  const wrap = h('div', { className: 'bt2-body' })
  const a = state.anatomy
  const updateAnatomy = (patch: Partial<BioState['anatomy']>) =>
    onSaveState({ ...state, anatomy: { ...state.anatomy, ...patch } })

  // Interactive 6-view Anatomy Viewer (Belly has its own dedicated tab!)
  const viewOpts: { value: AnatomyView; label: string }[] = [
    { value: 'bust', label: 'Bust' },
    { value: 'ass', label: 'Ass' },
    { value: 'pussy', label: 'Pussy' },
    { value: 'womb', label: 'Womb' },
  ]
  if (state.character.hasPenis) viewOpts.push({ value: 'shaft', label: 'Shaft' })
  viewOpts.push({ value: 'mouth', label: 'Mouth' })
  if (!viewOpts.some((v) => v.value === activeView)) activeView = 'bust'

  const viewerCard = h('div', { className: 'bt2-card' }, [
    h('div', { className: 'bt2-card-title', text: 'Interactive Anatomy Viewer' }),
    segmentedControl<AnatomyView>(viewOpts, activeView, (v) => {
      activeView = v
      onRerender()
    }),
    renderAnatomySvg(state, activeView),
  ])

  // Contextual controls right below the active anatomy art
  if (activeView === 'bust') {
    viewerCard.append(
      h('div', { className: 'bt2-grid-2' }, [
        switchRow('Flush', a.bustFlush, (bustFlush) => updateAnatomy({ bustFlush })),
        switchRow('Milk', a.bustMilk, (bustMilk) => updateAnatomy({ bustMilk })),
      ]),
    )
  } else if (activeView === 'ass') {
    viewerCard.append(
      h('div', { className: 'bt2-grid-2' }, [
        switchRow('Spread', a.assSpread, (assSpread) => updateAnatomy({ assSpread })),
        switchRow('Slap Mark', a.assSlapped, (assSlapped) => updateAnatomy({ assSlapped })),
        switchRow('Slick', a.assSlick, (assSlick) => updateAnatomy({ assSlick })),
        switchRow('Creampie', a.assCream, (assCream) => updateAnatomy({ assCream })),
        switchRow('Plugged', a.plugged, (plugged) => updateAnatomy({ plugged })),
      ]),
    )
  } else if (activeView === 'pussy') {
    viewerCard.append(
      segmentedControl<PussyViewState>(
        [
          { value: 'calm', label: 'Calm' },
          { value: 'aroused', label: 'Aroused' },
          { value: 'soaked', label: 'Soaked' },
          { value: 'creampied', label: 'Filled' },
        ],
        a.pussyState,
        (pussyState) => updateAnatomy({ pussyState }),
      ),
    )
  } else if (activeView === 'womb') {
    viewerCard.append(
      segmentedControl<WombViewState>(
        [
          { value: 'empty', label: 'Empty' },
          { value: 'ovulating', label: 'Ovu' },
          { value: 'entering', label: 'Enter' },
          { value: 'flooding', label: 'Flood' },
          { value: 'bloated', label: 'Bloat' },
        ],
        a.wombState,
        (wombState) => updateAnatomy({ wombState }),
      ),
    )
  } else if (activeView === 'shaft') {
    viewerCard.append(
      segmentedControl<ShaftViewAngle>(
        [
          { value: 'up', label: 'Front' },
          { value: 'down', label: 'Top' },
          { value: 'side', label: 'Side' },
        ],
        a.shaftAngle,
        (shaftAngle) => updateAnatomy({ shaftAngle }),
      ),
    )
  } else {
    viewerCard.append(
      segmentedControl<MouthViewState>(
        [
          { value: 'closed', label: 'Shut' },
          { value: 'parted', label: 'Part' },
          { value: 'tongue-out', label: 'Tongue' },
          { value: 'wide-open', label: 'Open' },
          { value: 'cum-filled', label: 'Filled' },
        ],
        a.mouthState,
        (mouthState) => updateAnatomy({ mouthState }),
      ),
    )
  }

  wrap.append(viewerCard)

  // ── 1. Arousal & Edging Card ──
  if (settings.arousalEngine) {
    wrap.append(
      h('div', { className: 'bt2-card' }, [
        h('div', { className: 'bt2-card-head' }, [
          h('div', { className: 'bt2-card-title', text: '🔥 Arousal & Edging' }),
          h('span', { className: 'bt2-count-badge', text: `Climaxes: ${state.climaxCount} · ${state.sensitivity}×` }),
        ]),
        progressBar(
          state.edgeLock ? 'Arousal (Edge Locked)' : 'Arousal',
          `${Math.round(state.arousal)}%`,
          state.arousal,
          state.arousal >= 85 ? 'crit' : state.arousal >= 55 ? 'warn' : 'accent',
        ),
        rangeRow(
          'Manual adjust',
          Math.round(state.arousal),
          0,
          100,
          5,
          (v) => `${v}%`,
          () => {},
          (arousal) => onSaveState({ ...state, arousal }),
        ),
        switchRow('Edge Lock (hold back at 96%)', state.edgeLock, (edgeLock) =>
          onSaveState({ ...state, edgeLock }),
        ),
      ]),
    )
  }

  // ── 2. Pregnancy Card ──
  if (settings.pregnancyEngine) {
    const pCard = h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-title', text: '🤰 Pregnancy' }),
      switchRow('Pregnant', state.pregnant, (pregnant) =>
        onSaveState({ ...state, pregnant, pregProgress: pregnant ? Math.max(1, state.pregProgress) : 0 }),
      ),
    ])
    if (state.pregnant) {
      pCard.append(
        progressBar(`Term (${state.pregCount}×)`, `${Math.round(state.pregProgress)}%`, state.pregProgress, 'accent'),
        numberRow('Offspring count', state.pregCount, 1, (v) =>
          onSaveState({ ...state, pregCount: Math.max(1, Math.min(8, Math.round(v))) }),
        ),
        h('div', { className: 'bt2-empty', text: `Amniotic/fetal volume: ${state.pregFluidL.toFixed(1)}L` }),
      )
    }
    wrap.append(pCard)
  }

  // ── 3. Oviposition Card ──
  if (settings.ovipositionEngine) {
    const eCard = h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-title', text: '🥚 Oviposition' }),
    ])
    if (!state.eggs || state.eggs.count <= 0) {
      const startBtn = h('button', { className: 'bt2-btn primary', text: '+ Deposit Clutch (4 eggs)' })
      startBtn.addEventListener('click', () =>
        onSaveState({ ...state, eggs: { count: 4, unitVolumeL: 1.5, shell: 'soft-gel', incubatingPct: 0 } }),
      )
      eCard.append(startBtn)
    } else {
      const layBtn = h('button', { className: 'bt2-btn', text: 'Lay 1 Egg' })
      layBtn.addEventListener('click', () => {
        const nextCount = state.eggs!.count - 1
        onSaveState({ ...state, eggs: nextCount > 0 ? { ...state.eggs!, count: nextCount } : null })
      })
      eCard.append(
        progressBar(
          `${state.eggs.count}× ${state.eggs.unitVolumeL}L (${state.eggs.shell})`,
          `${Math.round(state.eggs.incubatingPct)}%`,
          state.eggs.incubatingPct,
          'accent',
        ),
        segmentedControl<EggShell>(
          [
            { value: 'soft-gel', label: 'Gel' },
            { value: 'leathery', label: 'Leather' },
            { value: 'hard', label: 'Hard' },
          ],
          state.eggs.shell,
          (shell) => onSaveState({ ...state, eggs: { ...state.eggs!, shell } }),
        ),
        layBtn,
      )
    }
    wrap.append(eCard)
  }

  // ── 4. Inflation Card ──
  if (settings.inflationEngine) {
    const infBtn = h('button', { className: 'bt2-btn', text: '+5L Gas' })
    infBtn.addEventListener('click', () =>
      onSaveState({ ...state, inflateGasL: Number((state.inflateGasL + 5).toFixed(1)) }),
    )
    const liqBtn = h('button', { className: 'bt2-btn', text: '+5L Liquid' })
    liqBtn.addEventListener('click', () =>
      onSaveState({ ...state, inflateLiquidL: Number((state.inflateLiquidL + 5).toFixed(1)) }),
    )
    const ventBtn = h('button', { className: 'bt2-btn danger', text: 'Release All' })
    ventBtn.addEventListener('click', () =>
      onSaveState({ ...state, inflateGasL: 0, inflateLiquidL: 0, inflatePressure: 0 }),
    )
    wrap.append(
      h('div', { className: 'bt2-card' }, [
        h('div', { className: 'bt2-card-title', text: '🎈 Inflation' }),
        progressBar(
          `Pressure (Gas ${state.inflateGasL.toFixed(1)}L · Liq ${state.inflateLiquidL.toFixed(1)}L)`,
          `${state.inflatePressure}%`,
          state.inflatePressure,
          state.inflatePressure >= 85 ? 'crit' : state.inflatePressure >= 55 ? 'warn' : 'accent',
        ),
        switchRow('Plugged (locks pressure inside)', a.plugged, (plugged) => updateAnatomy({ plugged })),
        h('div', { className: 'bt2-action-row' }, [infBtn, liqBtn, ventBtn]),
      ]),
    )
  }

  return wrap
}
