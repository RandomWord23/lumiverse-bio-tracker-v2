import { cloneState, createDefaultSettings, createDefaultState, hydrateState } from '../shared/defaults.ts'
import type { BioSettings, BioState, StateSnapshot } from '../shared/schema'

declare const spindle: import('lumiverse-spindle-types').SpindleAPI

const MAX_SNAPSHOTS_PER_CHAT = 40
const SETTINGS_PATH = 'settings.json'

interface ChatRecord {
  current: BioState
  snapshots: StateSnapshot[]
}

function chatPath(chatId: string): string {
  const safe = chatId.replace(/[^a-zA-Z0-9_-]/g, '_')
  return `chats/${safe}.json`
}

export class BioStore {
  private activeChatId: string | null = null
  private settings: BioSettings = createDefaultSettings()
  private settingsLoaded = false
  private chats = new Map<string, ChatRecord>()

  getActiveChatId(): string | null {
    return this.activeChatId
  }

  setActiveChatId(chatId: string | null): void {
    this.activeChatId = chatId
  }

  async loadSettings(): Promise<BioSettings> {
    if (this.settingsLoaded) return this.getSettings()
    try {
      const saved = await spindle.storage.getJson<Partial<BioSettings>>(SETTINGS_PATH, { fallback: {} })
      const defaults = createDefaultSettings()
      this.settings = {
        ...defaults,
        ...saved,
        toasts: { ...defaults.toasts, ...(saved?.toasts ?? {}) },
        ui: { ...defaults.ui, ...(saved?.ui ?? {}) },
      }
    } catch {
      this.settings = createDefaultSettings()
    }
    this.settingsLoaded = true
    return this.getSettings()
  }

  getSettings(): BioSettings {
    return {
      ...this.settings,
      toasts: { ...this.settings.toasts },
      ui: { ...this.settings.ui },
    }
  }

  async saveSettings(next: BioSettings): Promise<BioSettings> {
    const defaults = createDefaultSettings()
    this.settings = {
      ...defaults,
      ...next,
      toasts: { ...defaults.toasts, ...(next.toasts ?? {}) },
      ui: { ...defaults.ui, ...(next.ui ?? {}) },
    }
    this.settingsLoaded = true
    await spindle.storage.setJson(SETTINGS_PATH, this.settings, { indent: 2 })
    return this.getSettings()
  }

  private async ensureChat(chatId: string): Promise<ChatRecord> {
    const cached = this.chats.get(chatId)
    if (cached) return cached
    try {
      const loaded = await spindle.storage.getJson<Partial<ChatRecord>>(chatPath(chatId), { fallback: {} })
      const record: ChatRecord = {
        current: hydrateState(loaded?.current),
        snapshots: Array.isArray(loaded?.snapshots)
          ? loaded.snapshots.map((s) => ({ messageId: s.messageId, state: hydrateState(s.state) }))
          : [],
      }
      this.chats.set(chatId, record)
      return record
    } catch {
      const fresh: ChatRecord = { current: createDefaultState(), snapshots: [] }
      this.chats.set(chatId, fresh)
      return fresh
    }
  }

  async getState(chatId: string): Promise<BioState> {
    const rec = await this.ensureChat(chatId)
    return cloneState(rec.current)
  }

  async getBaselineForMessage(chatId: string, messageId?: string): Promise<BioState> {
    const rec = await this.ensureChat(chatId)
    if (!messageId) return cloneState(rec.current)
    const idx = rec.snapshots.findIndex((s) => s.messageId === messageId)
    if (idx === -1) return cloneState(rec.current)
    if (idx === 0) return createDefaultState()
    return cloneState(rec.snapshots[idx - 1].state)
  }

  async commitState(chatId: string, state: BioState, messageId?: string): Promise<void> {
    const rec = await this.ensureChat(chatId)
    const cloned = cloneState(state)
    rec.current = cloned
    if (messageId) {
      const idx = rec.snapshots.findIndex((s) => s.messageId === messageId)
      if (idx !== -1) {
        rec.snapshots[idx] = { messageId, state: cloneState(cloned) }
        rec.snapshots = rec.snapshots.slice(0, idx + 1)
      } else {
        rec.snapshots.push({ messageId, state: cloneState(cloned) })
        if (rec.snapshots.length > MAX_SNAPSHOTS_PER_CHAT) {
          rec.snapshots = rec.snapshots.slice(-MAX_SNAPSHOTS_PER_CHAT)
        }
      }
    }
    await spindle.storage.setJson(chatPath(chatId), rec)
  }

  async resetChat(chatId: string): Promise<BioState> {
    const fresh: ChatRecord = { current: createDefaultState(), snapshots: [] }
    this.chats.set(chatId, fresh)
    await spindle.storage.setJson(chatPath(chatId), fresh)
    return cloneState(fresh.current)
  }
}

export const bioStore = new BioStore()
