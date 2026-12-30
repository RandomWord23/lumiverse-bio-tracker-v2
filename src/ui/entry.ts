import type { SpindleFrontendContext } from 'lumiverse-spindle-types'
import {
  addNpcActor,
  createDefaultSettings,
  createDefaultState,
  switchActiveActor,
  syncActiveActorToRoster,
} from '../shared/defaults.ts'
import { resolveSkinPalette } from '../shared/skin-tones.ts'
import { computeBellyTelemetry } from '../shared/telemetry.ts'
import type {
  BackendToFrontendMessage,
  BioSettings,
  BioState,
  FrontendToBackendMessage,
} from '../shared/schema'
import { h } from './components'
import { bioStyles } from './styles'
import { renderBellyTab } from './tabs/belly-tab'
import { renderBodyTab } from './tabs/body-tab'
import { renderCharacterTab } from './tabs/character-tab'
import { renderContentsTab } from './tabs/contents-tab'
import { renderSettingsTab } from './tabs/settings-tab'

type TabId = 'belly' | 'contents' | 'body' | 'character' | 'settings'

export function setup(ctx: SpindleFrontendContext) {
  const removeStyle = ctx.dom.addStyle(bioStyles)

  let state: BioState = createDefaultState()
  let settings: BioSettings = createDefaultSettings()
  let activeTab: TabId = 'belly'
  let logOpen = false

  const send = (msg: FrontendToBackendMessage) => ctx.sendToBackend(msg)

  const fab = h('button', { text: '🫃', title: 'Bio-Tracker v2' })
  fab.id = 'bt2-fab'
  fab.style.opacity = String(settings.ui.btnOpacity)

  const titleEl = h('span', { className: 'bt2-title', text: 'Bio-Tracker' })
  const rosterBar = h('div', { className: 'bt2-roster-bar' })
  const statusStrip = h('div', { className: 'bt2-status-strip' })
  const logBtn = h('button', { className: 'bt2-close', text: '📜', title: 'Recent Event Log' })
  const closeBtn = h('button', { className: 'bt2-close', text: '✕', title: 'Close' })
  const logDrawer = h('div', { className: 'bt2-card' })
  logDrawer.style.display = 'none'
  logDrawer.style.margin = '6px 10px 0'

  logBtn.addEventListener('click', () => {
    logOpen = !logOpen
    render()
  })

  const header = h('div', { className: 'bt2-header' }, [
    h('div', { className: 'bt2-header-top' }, [
      h('div', { className: 'bt2-brand' }, [h('span', { className: 'bt2-brand-dot' }), titleEl]),
      h('div', { className: 'bt2-item-meta' }, [logBtn, closeBtn]),
    ]),
    rosterBar,
    statusStrip,
  ])

  const tabBar = h('div', { className: 'bt2-tabs' })
  const tabDefs: { id: TabId; label: string }[] = [
    { id: 'belly', label: 'Belly' },
    { id: 'contents', label: 'Contents' },
    { id: 'body', label: 'Body' },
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

  const panel = h('div', {}, [header, logDrawer, tabBar, contentHost])
  panel.id = 'bt2-panel'

  const applySkinVars = () => {
    const stops = resolveSkinPalette(state.character.skinTone ?? 'light', state.character.skinCustomHex)
    stops.forEach((col, i) => panel.style.setProperty(`--bt2-skin-${i}`, col))
  }

  const updateHeader = () => {
    applySkinVars()
    const activeSlot = state.actors.find((a) => a.id === state.activeActorId)
    const fallbackName = activeSlot?.role === 'npc' ? 'NPC' : 'Bio-Tracker'
    titleEl.textContent = state.character.name ? state.character.name : fallbackName

    // Multi-character switcher pills (Player + NPCs + "+ NPC")
    rosterBar.innerHTML = ''
    for (const actor of state.actors) {
      const label = actor.character.name || (actor.role === 'player' ? 'You' : actor.id)
      const badge = actor.role === 'npc' && !actor.inScene ? ' (off)' : ''
      const pill = h('button', {
        className: `bt2-actor-pill${actor.id === state.activeActorId ? ' active' : ''}`,
        text: `${actor.role === 'player' ? '👤' : '🎭'} ${label}${badge}`,
      })
      pill.type = 'button'
      pill.addEventListener('click', () => {
        if (actor.id === state.activeActorId) return
        saveState(switchActiveActor(state, actor.id))
      })
      rosterBar.append(pill)
    }
    const addNpcBtn = h('button', { className: 'bt2-actor-pill add', text: '+ NPC', title: 'Add an NPC tracker' })
    addNpcBtn.type = 'button'
    addNpcBtn.addEventListener('click', () => {
      const npcName = prompt('New NPC name:')
      if (npcName === null) return
      activeTab = 'character'
      saveState(addNpcActor(state, npcName))
    })
    rosterBar.append(addNpcBtn)

    const t = computeBellyTelemetry(state)
    const stomOver = t.fillPct > 100
    const indTone = state.indigestion >= 75 ? ' crit' : state.indigestion >= 40 ? ' warn' : ''

    statusStrip.innerHTML = ''
    statusStrip.append(
      h('span', { className: 'bt2-pill accent', text: `🕒 ${state.time}` }),
      h('span', {
        className: `bt2-pill${stomOver ? ' crit' : ''}`,
        text: `🫃 ${t.totalBellyL.toFixed(1)}/${t.capacityL.toFixed(1)}L`,
      }),
      h('span', { className: 'bt2-pill', text: `🧪 Acid ${Math.round(state.acid)}%` }),
      h('span', {
        className: `bt2-pill${indTone}`,
        text: `⚡ Ind ${Math.round(state.indigestion)}%`,
      }),
    )
    if (stomOver) {
      statusStrip.append(
        h('span', { className: 'bt2-pill crit', text: `🚶 ${t.mobilityPct}%` }),
      )
    }
  }

  const saveState = (next: BioState) => {
    state = syncActiveActorToRoster(next)
    render()
    send({ type: 'UPDATE_STATE', state })
  }

  const saveSettings = (next: BioSettings) => {
    settings = next
    panel.style.setProperty('--bt2-width', `${next.ui.panelWidth}px`)
    fab.style.opacity = String(next.ui.btnOpacity)
    render()
    send({ type: 'UPDATE_SETTINGS', settings: next })
  }

  const previewUi = (partial: Partial<BioSettings['ui']>) => {
    settings = { ...settings, ui: { ...settings.ui, ...partial } }
    panel.style.setProperty('--bt2-width', `${settings.ui.panelWidth}px`)
    fab.style.opacity = String(settings.ui.btnOpacity)
  }

  const render = () => {
    updateHeader()
    if (logOpen) {
      logDrawer.style.display = 'flex'
      logDrawer.innerHTML = ''
      const evts = state.recentEvents ?? []
      logDrawer.append(
        h('div', { className: 'bt2-card-head' }, [
          h('div', { className: 'bt2-card-title', text: `📜 Recent Events (${evts.length})` }),
          (() => {
            const cBtn = h('button', { className: 'bt2-btn', text: 'Clear' })
            cBtn.addEventListener('click', () => saveState({ ...state, recentEvents: [] }))
            return cBtn
          })(),
        ]),
      )
      if (evts.length === 0) {
        logDrawer.append(h('div', { className: 'bt2-empty', text: 'No events logged yet.' }))
      } else {
        const list = h('div', { className: 'bt2-info-block' })
        list.style.maxHeight = '140px'
        list.style.overflowY = 'auto'
        for (const line of [...evts].reverse()) {
          list.append(h('div', { className: 'bt2-empty', text: `• ${line}` }))
        }
        logDrawer.append(list)
      }
    } else {
      logDrawer.style.display = 'none'
    }
    for (const [id, btn] of tabButtons) {
      btn.classList.toggle('active', id === activeTab)
    }
    const prevBody = contentHost.querySelector('.bt2-body') as HTMLElement | null
    const prevScroll = prevBody?.dataset.tab === activeTab ? prevBody.scrollTop : 0

    contentHost.innerHTML = ''
    let nextBody: HTMLElement
    if (activeTab === 'belly') {
      nextBody = renderBellyTab(state, settings, saveState, render)
    } else if (activeTab === 'contents') {
      nextBody = renderContentsTab(state, settings, saveState, render)
    } else if (activeTab === 'body') {
      nextBody = renderBodyTab(state, settings, saveState, render)
    } else if (activeTab === 'character') {
      nextBody = renderCharacterTab(state, settings, saveState, render)
    } else {
      nextBody = renderSettingsTab(
        state,
        settings,
        saveSettings,
        previewUi,
        () => send({ type: 'RESET_STATE' }),
        render,
      )
    }
    nextBody.dataset.tab = activeTab
    contentHost.append(nextBody)
    if (prevScroll > 0) nextBody.scrollTop = prevScroll
  }

  // ── Draggable floating button (touch + mouse, saved position) ──
  const FAB_POS_KEY = 'bt2-fab-pos'
  const FAB_SIZE = 48

  const clampFabPos = (left: number, top: number) => ({
    left: Math.max(8, Math.min(window.innerWidth - FAB_SIZE - 8, left)),
    top: Math.max(8, Math.min(window.innerHeight - FAB_SIZE - 8, top)),
  })

  const applyFabPos = (left: number, top: number) => {
    const pos = clampFabPos(left, top)
    fab.style.left = `${pos.left}px`
    fab.style.top = `${pos.top}px`
    fab.style.right = 'auto'
    fab.style.bottom = 'auto'
    return pos
  }

  try {
    const savedPos = JSON.parse(localStorage.getItem(FAB_POS_KEY) || 'null') as {
      left?: number
      top?: number
    } | null
    if (savedPos && typeof savedPos.left === 'number' && typeof savedPos.top === 'number') {
      applyFabPos(savedPos.left, savedPos.top)
    }
  } catch {
    // ignore invalid saved position
  }

  let dragPointerId: number | null = null
  let dragStartX = 0
  let dragStartY = 0
  let origLeft = 0
  let origTop = 0
  let moved = false
  let suppressNextClick = false

  fab.addEventListener('pointerdown', (e) => {
    dragPointerId = e.pointerId
    fab.setPointerCapture(e.pointerId)
    const rect = fab.getBoundingClientRect()
    dragStartX = e.clientX
    dragStartY = e.clientY
    origLeft = rect.left
    origTop = rect.top
    moved = false
    fab.classList.add('dragging')
  })

  fab.addEventListener('pointermove', (e) => {
    if (dragPointerId !== e.pointerId) return
    const dx = e.clientX - dragStartX
    const dy = e.clientY - dragStartY
    if (Math.hypot(dx, dy) > 6) moved = true
    if (moved) applyFabPos(origLeft + dx, origTop + dy)
  })

  const endDrag = (e: PointerEvent) => {
    if (dragPointerId !== e.pointerId) return
    dragPointerId = null
    fab.classList.remove('dragging')
    if (moved) {
      suppressNextClick = true
      const rect = fab.getBoundingClientRect()
      const pos = applyFabPos(rect.left, rect.top)
      try {
        localStorage.setItem(FAB_POS_KEY, JSON.stringify(pos))
      } catch {
        // ignore storage errors
      }
    }
  }

  fab.addEventListener('pointerup', endDrag)
  fab.addEventListener('pointercancel', endDrag)

  // Open/close on click (NOT pointerup!) so the mobile browser's click event
  // is consumed by the FAB itself and never bleeds through onto the Settings tab.
  fab.addEventListener('click', (e) => {
    e.stopPropagation()
    if (suppressNextClick) {
      suppressNextClick = false
      return
    }
    panel.classList.toggle('open')
    if (panel.classList.contains('open')) send({ type: 'GET_STATE' })
  })

  const onResize = () => {
    if (fab.style.left) {
      const rect = fab.getBoundingClientRect()
      applyFabPos(rect.left, rect.top)
    }
  }
  window.addEventListener('resize', onResize)

  closeBtn.addEventListener('click', () => panel.classList.remove('open'))

  document.body.append(fab, panel)
  render()

  const applyTheme = (mode: 'light' | 'dark', accent: { h: number; s: number; l: number }) => {
    const h2 = (accent.h + 28) % 360
    const l2 = mode === 'dark' ? Math.min(72, accent.l + 6) : Math.max(38, accent.l - 4)
    const accentCss = `hsl(${accent.h}, ${accent.s}%, ${accent.l}%)`
    const accent2Css = `hsl(${h2}, ${Math.min(90, accent.s + 5)}%, ${l2}%)`
    const accentSoft = `hsla(${accent.h}, ${accent.s}%, ${accent.l}%, 0.2)`
    const accentBorder = `hsla(${accent.h}, ${accent.s}%, ${accent.l}%, 0.42)`

    for (const target of [panel, fab]) {
      target.style.setProperty('--bt2-accent', accentCss)
      target.style.setProperty('--bt2-accent-2', accent2Css)
      target.style.setProperty('--bt2-accent-soft', accentSoft)
      target.style.setProperty('--bt2-accent-border', accentBorder)
    }

    if (mode === 'light') {
      panel.style.setProperty('--bt2-bg', 'rgba(246, 248, 252, 0.88)')
      panel.style.setProperty('--bt2-fg', '#1c202a')
      panel.style.setProperty('--bt2-border', 'rgba(15, 23, 42, 0.12)')
      panel.style.setProperty('--bt2-surface', 'rgba(255, 255, 255, 0.72)')
      panel.style.setProperty('--bt2-surface-strong', 'rgba(15, 23, 42, 0.08)')
      panel.style.setProperty('--bt2-surface-hover', 'rgba(15, 23, 42, 0.13)')
      panel.style.setProperty('--bt2-inner', 'rgba(15, 23, 42, 0.05)')
    } else {
      panel.style.setProperty('--bt2-bg', 'rgba(18, 20, 28, 0.86)')
      panel.style.setProperty('--bt2-fg', '#eef0f6')
      panel.style.setProperty('--bt2-border', 'rgba(255, 255, 255, 0.13)')
      panel.style.setProperty('--bt2-surface', 'rgba(255, 255, 255, 0.048)')
      panel.style.setProperty('--bt2-surface-strong', 'rgba(255, 255, 255, 0.1)')
      panel.style.setProperty('--bt2-surface-hover', 'rgba(255, 255, 255, 0.16)')
      panel.style.setProperty('--bt2-inner', 'rgba(0, 0, 0, 0.24)')
    }
  }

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
      applyTheme(msg.mode, msg.accent)
    }
  })

  send({ type: 'GET_THEME' })
  send({ type: 'GET_STATE' })

  return () => {
    window.removeEventListener('resize', onResize)
    unsub?.()
    removeStyle?.()
    fab.remove()
    panel.remove()
  }
}
