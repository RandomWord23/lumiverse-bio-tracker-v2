import type { BioSettings, ProtocolMode } from '../../shared/schema'
import { h, rangeRow, segmentedControl, switchRow } from '../components'

export function renderSettingsTab(
  settings: BioSettings,
  onSaveSettings: (next: BioSettings) => void,
  onPreviewUi: (partial: Partial<BioSettings['ui']>) => void,
  onResetState: () => void,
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
    ]),
  )

  wrap.append(
    h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-title', text: 'Simulation Modules' }),
      switchRow('Digestion & Bowels', settings.digestionEngine, (v) =>
        onSaveSettings({ ...settings, digestionEngine: v }),
      ),
      switchRow('Struggle / Vomit / Escape', settings.struggleEngine, (v) =>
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
    ]),
  )

  wrap.append(
    h('div', { className: 'bt2-card' }, [
      h('div', { className: 'bt2-card-title', text: 'Notifications' }),
      switchRow('Digestion toasts', settings.toasts.digestion, (v) =>
        onSaveSettings({ ...settings, toasts: { ...settings.toasts, digestion: v } }),
      ),
      switchRow('Struggle toasts', settings.toasts.struggle, (v) =>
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
    ]),
  )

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
