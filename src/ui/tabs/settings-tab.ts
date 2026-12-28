import type { BioSettings, ProtocolMode } from '../../shared/schema'
import { h, toggleRow } from '../components'

export function renderSettingsTab(
  settings: BioSettings,
  onSaveSettings: (next: BioSettings) => void,
  onResetState: () => void,
): HTMLElement {
  const wrap = h('div', { className: 'bt2-body' })

  const protoSel = h('select', { className: 'bt2-select' })
  for (const mode of ['auto', 'tools', 'json'] as ProtocolMode[]) {
    const opt = h('option', {
      text: mode === 'auto' ? 'Auto (Tool + JSON fallback)' : mode === 'tools' ? 'Tool Calls only' : 'Inline JSON only',
    })
    opt.value = mode
    if (settings.protocol === mode) opt.selected = true
    protoSel.append(opt)
  }
  protoSel.addEventListener('change', () => {
    onSaveSettings({ ...settings, protocol: protoSel.value as ProtocolMode })
  })

  wrap.append(
    h('div', { className: 'bt2-section' }, [
      h('div', { className: 'bt2-section-title', text: 'Update Protocol' }),
      h('div', { className: 'bt2-row' }, [h('span', { text: 'Mode' }), protoSel]),
    ]),
  )

  wrap.append(
    h('div', { className: 'bt2-section' }, [
      h('div', { className: 'bt2-section-title', text: 'Simulation Modules' }),
      toggleRow('Digestion & Bowels', settings.digestionEngine, (v) =>
        onSaveSettings({ ...settings, digestionEngine: v }),
      ),
      toggleRow('Struggle / Vomit / Escape', settings.struggleEngine, (v) =>
        onSaveSettings({ ...settings, struggleEngine: v }),
      ),
      toggleRow('Nutrient Absorption & Growth', settings.nutrientAbsorption, (v) =>
        onSaveSettings({ ...settings, nutrientAbsorption: v }),
      ),
      toggleRow('Unbirth (Womb)', settings.unbirthEngine, (v) =>
        onSaveSettings({ ...settings, unbirthEngine: v }),
      ),
      toggleRow('Cock Vore (Balls)', settings.cockVoreEngine, (v) =>
        onSaveSettings({ ...settings, cockVoreEngine: v }),
      ),
    ]),
  )

  wrap.append(
    h('div', { className: 'bt2-section' }, [
      h('div', { className: 'bt2-section-title', text: 'Notifications' }),
      toggleRow('Digestion toasts', settings.toasts.digestion, (v) =>
        onSaveSettings({ ...settings, toasts: { ...settings.toasts, digestion: v } }),
      ),
      toggleRow('Struggle toasts', settings.toasts.struggle, (v) =>
        onSaveSettings({ ...settings, toasts: { ...settings.toasts, struggle: v } }),
      ),
      toggleRow('Absorption toasts', settings.toasts.absorption, (v) =>
        onSaveSettings({ ...settings, toasts: { ...settings.toasts, absorption: v } }),
      ),
      toggleRow('Womb / Balls toasts', settings.toasts.organs, (v) =>
        onSaveSettings({ ...settings, toasts: { ...settings.toasts, organs: v } }),
      ),
    ]),
  )

  const resetBtn = h('button', { className: 'bt2-btn danger', text: 'Reset Chat State' })
  resetBtn.addEventListener('click', () => {
    if (confirm('Reset all Bio-Tracker data for this chat?')) onResetState()
  })

  wrap.append(
    h('div', { className: 'bt2-section' }, [
      h('div', { className: 'bt2-section-title', text: 'Chat Data' }),
      resetBtn,
    ]),
  )

  return wrap
}
