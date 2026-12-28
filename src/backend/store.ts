import { cloneState, createDefaultSettings, createDefaultState } from '../shared/defaults'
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

/**
 * Backend-owned JSON store for Bio-Tracker v2.
 *
 * Each chat has:
 * - `current`: the latest committed BioState
 * - `snapshots`: a bounded ring of `{ messageId, state }` snapshots so
 *   swipes, regenerations, and edits roll back cleanly without parsing chat text.
 */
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
    if (this.settingsLoaded) return { ...this.settings }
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
    return { ...this.settings }
  }

  getSettings(): BioSettings {
    return {
      ...this.settings,
      toasts: { ...this.settings.toasts },
      ui: { ...this.settings.ui },
    }
  }

  async saveSettings(next: BioSettings): Promise<BioSettings> {
    this.settings = {
      ...next,
      toasts: { ...next.toasts },
      ui: { ...next.ui },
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
        current: loaded?.current?.version === 2 ? cloneState(loaded.current) : createDefaultState(),
        snapshots: Array.isArray(loaded?.snapshots) ? loaded.snapshots : [],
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

  /**
   * Returns the baseline state for a message:
   * - If we're regenerating/swiping an existing `messageId`, return the snapshot
   *   from immediately BEFORE that message (so the tick is idempotent).
   * - Otherwise return `current`.
   */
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
        // Drop any snapshots after a rewritten message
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
