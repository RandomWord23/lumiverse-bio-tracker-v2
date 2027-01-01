import { buildCompactPrompt } from '../../backend/prompt-builder.ts'
import type { BioSettings, BioState, ProtocolMode } from '../../shared/schema'
import { h, numberRow, rangeRow, segmentedControl, switchRow } from '../components'

let promptPreviewOpen = false

export function renderSettingsTab(
  state: BioState,
  settings: BioSettings,
  onSaveSettings: (next: BioSettings) => void,
  onPreviewUi: (partial: Partial<BioSettings['ui']>) => void,
  onResetState: () => void,
  onRerender: () => void,
): HTMLElement {
  const wrap = h('div', { className: 'bt2-body' })

  wrap.append(
    h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-title', text: 'LLM Update Protocol' }),
      segmentedControl<ProtocolMode>(
        [
          { value: 'auto', label: 'Auto' },
          { value: 'tools', label: 'Tools' },
          { value: 'json', label: 'JSON' },
        ],
        settings.protocol,
        (protocol) => onSaveSettings({ ...settings, protocol }),
      ),
      h('div', {
        className: 'bt2-empty',
        text:
          settings.protocol === 'auto'
            ? 'Uses tool calls when available, with compact JSON fallback.'
            : settings.protocol === 'tools'
              ? 'Uses inline `bio_patch` tool calls only.'
              : 'Uses stripped `<bio_patch>{...}</bio_patch>` JSON blocks.',
      }),
      switchRow('Include character appearance (hair/eyes/build/features)', settings.includeCharacterAppearance !== false, (v) =>
        onSaveSettings({ ...settings, includeCharacterAppearance: v }),
      ),
      switchRow('Include prey appearance in prompt', settings.includePreyAppearance, (v) =>
        onSaveSettings({ ...settings, includePreyAppearance: v }),
      ),
      h('div', { className: 'bt2-mini-field' }, [
        h('span', { text: 'Auto-advance time if LLM skips it' }),
        segmentedControl<'0' | '2' | '5' | '10'>(
          [
            { value: '0', label: 'Off' },
            { value: '2', label: '+2m' },
            { value: '5', label: '+5m' },
            { value: '10', label: '+10m' },
          ],
          String(settings.autoAdvanceMinutes ?? 0) as '0' | '2' | '5' | '10',
          (v) => onSaveSettings({ ...settings, autoAdvanceMinutes: Number(v) }),
        ),
      ]),
    ]),
  )

  wrap.append(
    h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-title', text: 'Digestion Tuning' }),
      numberRow('Mass retention (%)', settings.massRetentionPct, 1, (v) =>
        onSaveSettings({ ...settings, massRetentionPct: Math.max(0, Math.min(100, v)) }),
      ),
      numberRow('Stomach emptying (%/hr)', settings.emptyingRatePct, 1, (v) =>
        onSaveSettings({ ...settings, emptyingRatePct: Math.max(2, Math.min(80, v)) }),
      ),
      rangeRow(
        'Digestion speed multiplier',
        settings.digestionSpeed,
        0.5,
        3.0,
        0.25,
        (v) => `${v.toFixed(2)}×`,
        () => {},
        (digestionSpeed) => onSaveSettings({ ...settings, digestionSpeed }),
      ),
    ]),
  )

  wrap.append(
    h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-title', text: 'Simulation Modules' }),
      switchRow('3-Stage GI Pipeline', settings.digestionEngine, (v) =>
        onSaveSettings({ ...settings, digestionEngine: v }),
      ),
      switchRow('Struggle, Air & Vitality', settings.struggleEngine, (v) =>
        onSaveSettings({ ...settings, struggleEngine: v }),
      ),
      switchRow('Nutrient Absorption & Growth', settings.nutrientAbsorption, (v) =>
        onSaveSettings({ ...settings, nutrientAbsorption: v }),
      ),
      switchRow('Unbirth (Womb)', settings.unbirthEngine, (v) =>
        onSaveSettings({ ...settings, unbirthEngine: v }),
      ),
      switchRow('Cock Vore (Balls)', settings.cockVoreEngine, (v) =>
        onSaveSettings({ ...settings, cockVoreEngine: v }),
      ),
      switchRow('Arousal & Edging', Boolean(settings.arousalEngine), (arousalEngine) =>
        onSaveSettings({ ...settings, arousalEngine }),
      ),
      switchRow('Pregnancy', Boolean(settings.pregnancyEngine), (pregnancyEngine) =>
        onSaveSettings({ ...settings, pregnancyEngine }),
      ),
      switchRow('Oviposition (Eggs)', Boolean(settings.ovipositionEngine), (ovipositionEngine) =>
        onSaveSettings({ ...settings, ovipositionEngine }),
      ),
      switchRow('Inflation (Gas/Liquid)', Boolean(settings.inflationEngine), (inflationEngine) =>
        onSaveSettings({ ...settings, inflationEngine }),
      ),
      switchRow('Waste / Colon Urgency', Boolean(settings.wasteEngine), (wasteEngine) =>
        onSaveSettings({ ...settings, wasteEngine }),
      ),
      switchRow('Involuntary Venting (Burps & Farts)', settings.ventEngine !== false, (ventEngine) =>
        onSaveSettings({ ...settings, ventEngine }),
      ),
      switchRow('Re-roll Vent RNG on Swipe', Boolean(settings.ventRerollOnSwipe), (ventRerollOnSwipe) =>
        onSaveSettings({ ...settings, ventRerollOnSwipe }),
      ),
    ]),
  )

  wrap.append(
    h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-title', text: 'Notifications' }),
      switchRow('Digestion toasts', settings.toasts.digestion, (v) =>
        onSaveSettings({ ...settings, toasts: { ...settings.toasts, digestion: v } }),
      ),
      switchRow('Struggle & vitality toasts', settings.toasts.struggle, (v) =>
        onSaveSettings({ ...settings, toasts: { ...settings.toasts, struggle: v } }),
      ),
      switchRow('Absorption toasts', settings.toasts.absorption, (v) =>
        onSaveSettings({ ...settings, toasts: { ...settings.toasts, absorption: v } }),
      ),
      switchRow('Womb / Balls toasts', settings.toasts.organs, (v) =>
        onSaveSettings({ ...settings, toasts: { ...settings.toasts, organs: v } }),
      ),
    ]),
  )

  wrap.append(
    h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-title', text: 'Interface' }),
      rangeRow(
        'Floating button opacity',
        settings.ui.btnOpacity,
        0.2,
        1,
        0.05,
        (v) => `${Math.round(v * 100)}%`,
        (btnOpacity) => onPreviewUi({ btnOpacity }),
        (btnOpacity) => onSaveSettings({ ...settings, ui: { ...settings.ui, btnOpacity } }),
      ),
      rangeRow(
        'Desktop panel width',
        settings.ui.panelWidth,
        300,
        520,
        10,
        (v) => `${v}px`,
        (panelWidth) => onPreviewUi({ panelWidth }),
        (panelWidth) => onSaveSettings({ ...settings, ui: { ...settings.ui, panelWidth } }),
      ),
      switchRow('Show GFX Preview Sandbox (Belly tab)', Boolean(settings.showGfxSandbox), (showGfxSandbox) =>
        onSaveSettings({ ...settings, showGfxSandbox }),
      ),
      switchRow('Use simple GI diagram (boxes)', Boolean(settings.simpleGiDiagram), (simpleGiDiagram) =>
        onSaveSettings({ ...settings, simpleGiDiagram }),
      ),
      switchRow('Use classic SVG belly (disable WebGL 3D)', Boolean(settings.classicBellySvg), (classicBellySvg) =>
        onSaveSettings({ ...settings, classicBellySvg }),
      ),
    ]),
  )

  // Live Prompt Inspector & Token Counter
  const promptText = buildCompactPrompt(state, settings)
  const approxTokens = Math.ceil(promptText.length / 4)
  const togglePreviewBtn = h('button', {
    className: 'bt2-btn',
    text: promptPreviewOpen ? 'Close' : 'Inspect',
  })
  togglePreviewBtn.addEventListener('click', () => {
    promptPreviewOpen = !promptPreviewOpen
    onRerender()
  })
  const previewCard = h('div', { className: 'bt2-card' }, [
    h('div', { className: 'bt2-card-head' }, [
      h('div', { className: 'bt2-card-title', text: `🔍 Prompt Inspector (~${approxTokens} tok)` }),
      togglePreviewBtn,
    ]),
    h('div', {
      className: 'bt2-empty',
      text: `${promptText.length} chars · ~${approxTokens} tokens injected into the LLM right now.`,
    }),
  ])
  if (promptPreviewOpen) {
    previewCard.append(h('pre', { className: 'bt2-prompt-pre', text: promptText }))
  }
  wrap.append(previewCard)

  const resetBtn = h('button', { className: 'bt2-btn danger', text: 'Reset This Chat State' })
  resetBtn.addEventListener('click', () => {
    if (confirm('Reset all Bio-Tracker data for this chat?')) onResetState()
  })

  wrap.append(
    h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-title', text: 'Chat Data' }),
      resetBtn,
    ]),
  )

  return wrap
}
