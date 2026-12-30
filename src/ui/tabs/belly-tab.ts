import { runTick } from '../../backend/sim/tick.ts'
import { createDefaultState, getStomachCapacity, parseClock, usesDirectAbsorption } from '../../shared/defaults.ts'
import { computeBellyTelemetry, computeColonTelemetry } from '../../shared/telemetry.ts'
import type { ActivityLevel, BioSettings, BioState, PredActionKind } from '../../shared/schema'
import { h, progressBar, rangeRow, segmentedControl, switchRow } from '../components'
import { renderGiFlowGfx, renderStomachGfx, type BellyViewMode, type GiViewMode } from '../gfx'
import { renderWebglBelly } from '../webgl-belly'

let sandboxOpen = false
let bellyView: BellyViewMode = 'front'
let giView: GiViewMode = 'xray'
let activeChamber: 'both' | '0' | '1' = 'both'

function advanceClockOneHour(clock: string): string {
  const cur = parseClock(clock) ?? 12
  const next = (cur + 1) % 24
  const hh = Math.floor(next)
  const mm = Math.round((next - hh) * 60) % 60
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
}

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

function renderStomachGfxOrWebgl(
  state: BioState,
  settings: BioSettings,
  t: ReturnType<typeof computeBellyTelemetry>,
  mode: BellyViewMode,
): HTMLElement {
  const bodyType = state.character.bodyType ?? 'humanoid'
  if (bodyType === 'humanoid' && !settings.classicBellySvg) {
    const webglEl = renderWebglBelly(state, t, mode)
    if (webglEl) return webglEl
  }
  return renderStomachGfx(state, t, mode)
}

export function renderBellyTab(
  state: BioState,
  settings: BioSettings,
  onSaveState: (next: BioState) => void,
  onRerender: () => void,
): HTMLElement {
  const wrap = h('div', { className: 'bt2-body' })
  const isDual = (state.character.stomachCount ?? 1) === 2
  const directAbsorb = usesDirectAbsorption(state)
  const bodyType = state.character.bodyType ?? 'humanoid'
  if (!isDual) activeChamber = 'both'
  const chIdx = activeChamber === '0' ? 0 : activeChamber === '1' ? 1 : undefined
  const t = computeBellyTelemetry(state, isDual ? chIdx : undefined)
  const cap = t.capacityL
  const stomTitle =
    bodyType === 'plant'
      ? '🪴 Pitcher Pod Capacity'
      : bodyType === 'slime'
        ? '🫧 Gel Core Capacity'
        : isDual && chIdx !== undefined
          ? `🫃 ${state.character.stomachNames?.[chIdx] || (chIdx === 0 ? 'Upper Stomach' : 'Lower Stomach')}`
          : '🫃 Stomach Capacity'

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

  // Hero Stomach Capacity Card + 3-Mode Belly Viewer (Front | Side | X-Ray)
  const heroChildren: (HTMLElement | string)[] = [
    h('div', { className: 'bt2-card-head' }, [
      h('div', { className: 'bt2-card-title', text: stomTitle }),
      h('span', { className: 'bt2-count-badge', text: `${t.totalBellyL.toFixed(1)} / ${cap.toFixed(1)} L` }),
    ]),
  ]
  if (isDual) {
    const n0 = state.character.stomachNames?.[0] || 'Upper'
    const n1 = state.character.stomachNames?.[1] || 'Lower'
    heroChildren.push(
      segmentedControl<'both' | '0' | '1'>(
        [
          { value: 'both', label: 'Both' },
          { value: '0', label: n0 },
          { value: '1', label: n1 },
        ],
        activeChamber,
        (next) => {
          activeChamber = next
          onRerender()
        },
      ),
    )
  }
  heroChildren.push(
    segmentedControl<BellyViewMode>(
      bodyType === 'humanoid'
        ? [
            { value: 'front', label: 'Front' },
            { value: 'side', label: 'Side' },
            { value: 'xray', label: 'X-Ray' },
          ]
        : [
            { value: 'front', label: 'Exterior' },
            { value: 'xray', label: 'X-Ray' },
          ],
      bodyType !== 'humanoid' && bellyView === 'side' ? 'front' : bellyView,
      (next) => {
        bellyView = next
        onRerender()
      },
    ),
    renderStomachGfxOrWebgl(state, settings, t, bodyType !== 'humanoid' && bellyView === 'side' ? 'front' : bellyView),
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
  )
  wrap.append(h('div', { className: 'bt2-card' }, heroChildren))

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
          className: `bt2-feel-tag${t.tempC >= 38.8 ? ' crit' : ''}`,
          text: `🌡️ ${t.tempC.toFixed(1)}°C (${t.tempLabel})`,
        }),
        ...(t.etaEmptyHours !== null
          ? [h('span', { className: 'bt2-feel-tag', text: `⏱️ Est. empty ~${t.etaEmptyHours}h` })]
          : []),
        ...(settings.ventEngine && (state.upperSlipRisk ?? 0) >= 60
          ? [
              h('span', {
                className: `bt2-feel-tag${state.upperSlipRisk >= 80 ? ' crit' : ''}`,
                text: `💨 ${state.upperTell || 'Rising pressure'} (${state.upperSlipRisk}%)`,
              }),
            ]
          : []),
        h('span', {
          className: `bt2-feel-tag${t.fillPct > 100 ? ' crit' : ''}`,
          text: `Mobility: ${t.mobilityPct}% (${t.mobilityLabel})`,
        }),
      ]),
    ]),
  )

  // Controls & Pred Actions Card (clean 3×2 grid)
  const predRow = h('div', { className: 'bt2-action-grid' })
  const predActs: { kind: PredActionKind; label: string; cls?: string }[] =
    bodyType === 'plant'
      ? [
          { kind: 'secreteNectar', label: '🌺 Nectar' },
          { kind: 'constrictPod', label: '🌿 Constrict' },
          { kind: 'squeeze', label: '✊ Squeeze' },
          { kind: 'crush', label: '💥 Crush', cls: 'danger' },
        ]
      : bodyType === 'slime'
        ? [
            { kind: 'formAirBubble', label: '🫧 +Bubble' },
            { kind: 'rub', label: '✋ Swirl' },
            { kind: 'squeeze', label: '✊ Compress' },
            { kind: 'crush', label: '💥 Crush', cls: 'danger' },
          ]
        : bodyType === 'serpentine'
          ? [
              { kind: 'constrictCoils', label: '🐍 Constrict' },
              { kind: 'rub', label: '✋ Rub' },
              { kind: 'squeeze', label: '✊ Squeeze' },
              { kind: 'burp', label: '💨 Burp' },
              { kind: 'swallowAir', label: '🌬️ +Air' },
              { kind: 'crush', label: '💥 Crush', cls: 'danger' },
            ]
          : [
              { kind: 'rub', label: '✋ Rub' },
              { kind: 'squeeze', label: '✊ Squeeze' },
              { kind: 'flex', label: '💪 Flex' },
              { kind: 'burp', label: '💨 Burp' },
              { kind: 'swallowAir', label: '🌬️ +Air' },
              { kind: 'crush', label: '💥 Crush', cls: 'danger' },
            ]
  if (isDual) {
    predActs.push({ kind: 'passChamber', label: `⬇️ To ${state.character.stomachNames?.[1] || 'Lower'}` })
  }
  for (const act of predActs) {
    const btn = h('button', { className: `bt2-btn${act.cls ? ` ${act.cls}` : ''}`, text: act.label })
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
      switchRow('😴 Sleeping (prey actions can wake you)', Boolean(state.sleeping), (checked) =>
        onSaveState({
          ...state,
          sleeping: checked,
          ...(checked ? { activity: 'resting', suppressing: false } : {}),
        }),
      ),
      switchRow('Actively suppressing prey', state.suppressing, (checked) =>
        onSaveState({ ...state, suppressing: checked, ...(checked ? { sleeping: false } : {}) }),
      ),
      predRow,
    ]),
  )

  // Lower GI Card (or Direct Absorption Remains card for Plants/Slimes)
  const expelBtn = h('button', {
    className: 'bt2-btn',
    text: directAbsorb ? 'Eject Remains' : 'Queue Expel',
  })
  expelBtn.addEventListener('click', () => queuePredAction(state, 'expelColon', directAbsorb ? 'Eject Remains' : 'Expel Colon', onSaveState))

  if (directAbsorb) {
    const directCard = h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-head' }, [
        h('div', { className: 'bt2-card-title', text: bodyType === 'plant' ? '🪴 Direct Pod Absorption' : '🫧 Direct Gel Absorption' }),
        expelBtn,
      ]),
      h('div', { className: 'bt2-empty', text: `Absorbing directly through walls (${settings.massRetentionPct}% retention, no colon waste).` }),
    ])
    if (state.colonGear.length > 0 || state.colonRemains.length > 0) {
      const tags = h('div', { className: 'bt2-feel-tags' })
      for (const r of state.colonRemains) {
        tags.append(h('span', { className: 'bt2-feel-tag', text: `🦴 ${r.name} (${r.volume}L)` }))
      }
      for (const g of state.colonGear) {
        tags.append(h('span', { className: 'bt2-feel-tag', text: `🎒 ${g.name} (${g.material} ${g.integrity}%)` }))
      }
      directCard.append(tags)
    }
    wrap.append(directCard)
  } else {
    const colonExtras: string[] = []
    if (state.colonRemains.length > 0) colonExtras.push(`${state.colonRemains.length} remains`)
    if (state.colonGear.length > 0) colonExtras.push(`${state.colonGear.length} item(s)`)
    const colonSub = colonExtras.length ? `+ ${colonExtras.join(', ')}` : 'waste only'

    const lowerCard = h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-head' }, [
        h('div', { className: 'bt2-card-title', text: '🌀 Lower GI Pipeline' }),
        expelBtn,
      ]),
    ])

    if (!settings.simpleGiDiagram) {
      lowerCard.append(
        segmentedControl<GiViewMode>(
          [
            { value: 'exterior', label: 'Exterior' },
            { value: 'xray', label: 'X-Ray' },
          ],
          giView,
          (next) => {
            giView = next
            onRerender()
          },
        ),
      )
    }

    const ct = computeColonTelemetry(state)
    lowerCard.append(
      renderGiFlowGfx(state, Boolean(settings.simpleGiDiagram), giView),
      h('div', { className: 'bt2-grid-2' }, [
        h('div', { className: 'bt2-stat-tile' }, [
          h('div', { className: 'bt2-stat-label', text: 'Small Intestine' }),
          h('div', { className: 'bt2-stat-value', text: `${state.smallIntestineL.toFixed(1)}L` }),
          h('div', { className: 'bt2-empty', text: `${settings.massRetentionPct}% retention` }),
        ]),
        h('div', { className: 'bt2-stat-tile' }, [
          h('div', { className: 'bt2-stat-label', text: 'Colon (Holding)' }),
          h('div', {
            className: 'bt2-stat-value',
            text: settings.wasteEngine ? `${ct.totalL.toFixed(1)}/${ct.capacityL.toFixed(1)}L` : `${state.colonWasteL.toFixed(1)}L`,
          }),
          h('div', {
            className: 'bt2-empty',
            text: settings.wasteEngine ? `${ct.urgencyLabel} · ${colonSub}` : colonSub,
          }),
        ]),
      ]),
    )

    if (settings.wasteEngine) {
      lowerCard.append(
        progressBar(
          `Colon Fullness · ${ct.urgencyLabel}`,
          `${Math.round(ct.fillPct)}%`,
          ct.fillPct,
          ct.fillPct >= 100 ? 'crit' : ct.fillPct >= 75 ? 'warn' : ct.fillPct >= 40 ? 'accent' : 'safe',
        ),
        h('div', { className: 'bt2-feel-tags' }, [
          h('span', { className: 'bt2-feel-tag', text: `Consistency: ${ct.consistencyLabel}` }),
          h('span', { className: 'bt2-feel-tag', text: `Waste: ${ct.wasteL.toFixed(1)}L` }),
          ...((state.colonGasL ?? 0) > 0.05
            ? [h('span', { className: 'bt2-feel-tag', text: `Gas: ${(state.colonGasL ?? 0).toFixed(1)}L` })]
            : []),
          ...(settings.ventEngine && (state.lowerSlipRisk ?? 0) >= 60
            ? [
                h('span', {
                  className: `bt2-feel-tag${state.lowerSlipRisk >= 80 ? ' crit' : ''}`,
                  text: `💨 ${state.lowerTell || 'Risky pressure'} (${state.lowerSlipRisk}%)`,
                }),
              ]
            : []),
          ...(ct.remainsL > 0 ? [h('span', { className: 'bt2-feel-tag', text: `Whole Bones: ${ct.remainsL.toFixed(1)}L` })] : []),
          ...(ct.gearL > 0 ? [h('span', { className: 'bt2-feel-tag', text: `Items: ${ct.gearL.toFixed(1)}L` })] : []),
          ...(ct.plugged ? [h('span', { className: 'bt2-feel-tag crit', text: '🔒 Plugged (expel blocked)' })] : []),
        ]),
        switchRow('Hold / Clench', Boolean(state.colonClenching), (checked) =>
          onSaveState({ ...state, colonClenching: checked }),
        ),
      )
    }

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
        const tr = typeof r.transitPct === 'number' ? ` · ${r.transitPct}%` : ''
        const icon = r.boneGroup === 'skull' ? '💀' : '🦴'
        tags.append(h('span', { className: 'bt2-feel-tag', text: `${icon} ${r.name} (${r.volume}L${tr})` }))
      }
      for (const g of state.colonGear) {
        tags.append(h('span', { className: 'bt2-feel-tag', text: `🎒 ${g.name} (${g.material} ${g.integrity}%)` }))
      }
      lowerCard.append(tags)
    }

    wrap.append(lowerCard)
  }

  // Optional GFX Sandbox (hidden behind Settings -> Show GFX Preview Sandbox)
  if (settings.showGfxSandbox) {
    const toggleSandboxBtn = h('button', {
      className: 'bt2-btn',
      text: sandboxOpen ? 'Close' : 'Open',
    })
    toggleSandboxBtn.addEventListener('click', () => {
      sandboxOpen = !sandboxOpen
      onRerender()
    })

    const sandboxCard = h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-head' }, [
        h('div', { className: 'bt2-card-title', text: '🧪 GFX Preview Sandbox' }),
        toggleSandboxBtn,
      ]),
    ])

    if (sandboxOpen) {
      const btnRow = h('div', { className: 'bt2-action-row' })

      const addPreyBtn = h('button', { className: 'bt2-btn primary', text: '+ Test Prey' })
      addPreyBtn.addEventListener('click', () => {
        const id = `i${state.nextItemId}`
        onSaveState({
          ...state,
          nextItemId: state.nextItemId + 1,
          items: [
            ...state.items,
            {
              id,
              organ: 'stomach',
              name: `Test Prey #${state.nextItemId}`,
              type: 'Prey',
              initialVolume: 50,
              volume: 50,
              remainsFraction: 0.08,
              progress: 0,
              effect: 'none',
              hold: false,
              willingness: 'fighting',
              entry: 'head-first',
              posture: 'inverted',
              depth: 'bottom',
              depthPct: 18,
              submersion: 45,
              headSubmerged: true,
              lifeState: 'alert',
              sleeping: false,
              stamina: 90,
              breath: 85,
              arousal: 0,
              orgasmCount: 0,
              swallowedTime: state.time,
              gear: [
                { id: `g${state.nextItemId}a`, name: 'Shirt', material: 'cloth', zone: 'torso', integrity: 100, volume: 0.3 },
                { id: `g${state.nextItemId}b`, name: 'Toy', material: 'silicone', zone: 'internal', integrity: 100, volume: 0.2 },
              ],
              zones: { head: 100, torso: 100, arms: 100, pelvis: 100, legs: 100, feet: 100 },
              morale: 'Defiant',
              struggleRate: 10,
              addedAt: 0,
              pose: 'curled tight',
              doing: 'pressing against the stomach wall',
              speech: 'Testing the live GFX!',
            },
          ],
        })
      })

      const tickBtn = h('button', { className: 'bt2-btn', text: '⏩ +1h Tick' })
      tickBtn.addEventListener('click', () => {
        const res = runTick(state, advanceClockOneHour(state.time), settings)
        onSaveState(res.state)
      })

      const overstuffBtn = h('button', { className: 'bt2-btn', text: '💥 Overstuff' })
      overstuffBtn.addEventListener('click', () => {
        onSaveState({ ...state, slurryL: Number((cap * 1.15).toFixed(1)), acid: 85, gasL: 6 })
      })

      const flipBtn = h('button', { className: 'bt2-btn', text: '🔄 Flip Entry' })
      flipBtn.addEventListener('click', () => {
        onSaveState({
          ...state,
          items: state.items.map((i) =>
            i.type === 'Prey'
              ? { ...i, entry: i.entry === 'head-first' ? 'feet-first' : 'head-first' }
              : i,
          ),
        })
      })

      const clearBtn = h('button', { className: 'bt2-btn danger', text: 'Clear' })
      clearBtn.addEventListener('click', () => {
        const fresh = createDefaultState()
        fresh.character = { ...state.character }
        onSaveState(fresh)
      })

      btnRow.append(addPreyBtn, tickBtn, overstuffBtn, flipBtn, clearBtn)
      sandboxCard.append(
        btnRow,
        rangeRow(
          'Acid Level',
          state.acid,
          0,
          100,
          5,
          (v) => `${Math.round(v)}%`,
          () => {},
          (acid) => onSaveState({ ...state, acid }),
        ),
        rangeRow(
          'Slurry Volume',
          state.slurryL,
          0,
          Math.round(cap * 1.4),
          2,
          (v) => `${v}L`,
          () => {},
          (slurryL) => onSaveState({ ...state, slurryL }),
        ),
        rangeRow(
          'Gas Volume',
          state.gasL,
          0,
          20,
          1,
          (v) => `${v}L`,
          () => {},
          (gasL) => onSaveState({ ...state, gasL }),
        ),
        rangeRow(
          'Oxygen %',
          state.oxygenPct,
          0,
          100,
          5,
          (v) => `${Math.round(v)}%`,
          () => {},
          (oxygenPct) => onSaveState({ ...state, oxygenPct }),
        ),
      )
    }

    wrap.append(sandboxCard)
  }
  return wrap
}
