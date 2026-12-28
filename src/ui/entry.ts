import type { SpindleFrontendContext } from 'lumiverse-spindle-types'
import { createDefaultSettings, createDefaultState } from '../shared/defaults'
import type {
  BackendToFrontendMessage,
  BioSettings,
  BioState,
  FrontendToBackendMessage,
} from '../shared/schema'
import { h } from './components'
import { bioStyles } from './styles'
import { renderCharacterTab } from './tabs/character-tab'
import { renderMetabolismTab } from './tabs/metabolism-tab'
import { renderSettingsTab } from './tabs/settings-tab'

type TabId = 'character' | 'metabolism' | 'settings'

export function setup(ctx: SpindleFrontendContext) {
  const removeStyle = ctx.dom.addStyle(bioStyles)

  let state: BioState = createDefaultState()
  let settings: BioSettings = createDefaultSettings()
  let activeTab: TabId = 'metabolism'

  const send = (msg: FrontendToBackendMessage) => ctx.sendToBackend(msg)

  const fab = h('button', { text: '🫃', title: 'Bio-Tracker v2' })
  fab.id = 'bt2-fab'
  fab.style.opacity = String(settings.ui.btnOpacity)

  const closeBtn = h('button', { className: 'bt2-close', text: '✕' })
  const header = h('div', { className: 'bt2-header' }, [
    h('span', { text: 'Bio-Tracker v2' }),
    closeBtn,
  ])

  const tabBar = h('div', { className: 'bt2-tabs' })
  const tabDefs: { id: TabId; label: string }[] = [
    { id: 'metabolism', label: 'Metabolism' },
    { id: 'character', label: 'Character' },
    { id: 'settings', label: 'Settings' },
  ]
  const tabButtons = new Map<TabId, HTMLButtonElement>()
  for (const def of tabDefs) {
    const btn = h('button', { className: 'bt2-tab-btn', text: def.label })
    btn.addEventListener('click', () => {
      activeTab = def.id
      render()
    })
    tabButtons.set(def.id, btn)
    tabBar.append(btn)
  }

  const contentHost = h('div')
  contentHost.style.display = 'flex'
  contentHost.style.flexDirection = 'column'
  contentHost.style.overflow = 'hidden'
  contentHost.style.flex = '1'

  const panel = h('div', {}, [header, tabBar, contentHost])
  panel.id = 'bt2-panel'

  const saveState = (next: BioState) => {
    state = next
    render()
    send({ type: 'UPDATE_STATE', state: next })
  }

  const saveSettings = (next: BioSettings) => {
    settings = next
    panel.style.setProperty('--bt2-width', `${next.ui.panelWidth}px`)
    fab.style.opacity = String(next.ui.btnOpacity)
    render()
    send({ type: 'UPDATE_SETTINGS', settings: next })
  }

  const render = () => {
    for (const [id, btn] of tabButtons) {
      btn.classList.toggle('active', id === activeTab)
    }
    contentHost.innerHTML = ''
    if (activeTab === 'character') {
      contentHost.append(renderCharacterTab(state, settings, saveState))
    } else if (activeTab === 'metabolism') {
      contentHost.append(renderMetabolismTab(state, settings, saveState))
    } else {
      contentHost.append(
        renderSettingsTab(settings, saveSettings, () => send({ type: 'RESET_STATE' })),
      )
    }
  }

  fab.addEventListener('click', () => {
    panel.classList.toggle('open')
    if (panel.classList.contains('open')) send({ type: 'GET_STATE' })
  })
  closeBtn.addEventListener('click', () => panel.classList.remove('open'))

  document.body.append(fab, panel)
  render()

  const unsub = ctx.onBackendMessage((raw) => {
    const msg = raw as BackendToFrontendMessage
    if (msg.type === 'STATE_UPDATED') {
      state = msg.state
      render()
    } else if (msg.type === 'SETTINGS_UPDATED') {
      settings = msg.settings
      panel.style.setProperty('--bt2-width', `${settings.ui.panelWidth}px`)
      fab.style.opacity = String(settings.ui.btnOpacity)
      render()
    } else if (msg.type === 'THEME_INFO') {
      const { h: hue, s, l } = msg.accent
      panel.style.setProperty('--bt2-accent', `hsl(${hue}, ${s}%, ${l}%)`)
      fab.style.setProperty('--bt2-accent', `hsl(${hue}, ${s}%, ${l}%)`)
      if (msg.mode === 'light') {
        panel.style.setProperty('--bt2-bg', '#f7f8fa')
        panel.style.setProperty('--bt2-fg', '#1c1e24')
        panel.style.setProperty('--bt2-border', 'rgba(0,0,0,0.12)')
      } else {
        panel.style.setProperty('--bt2-bg', '#181a20')
        panel.style.setProperty('--bt2-fg', '#e6e8ef')
        panel.style.setProperty('--bt2-border', 'rgba(255,255,255,0.12)')
      }
    }
  })

  send({ type: 'GET_THEME' })
  send({ type: 'GET_STATE' })

  return () => {
    unsub?.()
    removeStyle?.()
    fab.remove()
    panel.remove()
  }
}
