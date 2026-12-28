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

/**
 * Pure snapshot-store helpers (also unit-tested without Spindle runtime).
 */
export function recordSnapshot(
  snapshots: StateSnapshot[],
  messageId: string,
  swipeIndex: number,
  beforeState: BioState,
  afterState: BioState,
): StateSnapshot[] {
  const next = [...snapshots]
  const exactIdx = next.findIndex((s) => s.messageId === messageId && s.swipeIndex === swipeIndex)
  const snap: StateSnapshot = {
    messageId,
    swipeIndex,
    beforeState: cloneState(beforeState),
    state: cloneState(afterState),
  }
  if (exactIdx !== -1) {
    next[exactIdx] = snap
  } else {
    next.push(snap)
  }
  return next.length > MAX_SNAPSHOTS_PER_CHAT ? next.slice(-MAX_SNAPSHOTS_PER_CHAT) : next
}

export function findSwipeState(
  snapshots: StateSnapshot[],
  messageId: string,
  swipeIndex: number,
): BioState | null {
  const exact = snapshots.find((s) => s.messageId === messageId && s.swipeIndex === swipeIndex)
  if (exact) return cloneState(exact.state)
  // If this swipe had no tracker update, fall back to the pre-turn baseline for that message
  const anyForMsg = snapshots.find((s) => s.messageId === messageId)
  if (anyForMsg) return cloneState(anyForMsg.beforeState)
  return null
}

export function rollbackDeletedMessage(
  snapshots: StateSnapshot[],
  messageId: string,
): { snapshots: StateSnapshot[]; restoredState: BioState | null } {
  const firstIdx = snapshots.findIndex((s) => s.messageId === messageId)
  if (firstIdx === -1) return { snapshots, restoredState: null }
  const restoredState = cloneState(snapshots[firstIdx].beforeState)
  return {
    snapshots: snapshots.slice(0, firstIdx),
    restoredState,
  }
}

export class BioStore {
  private activeChatId: string | null = null
  private settings: BioSettings = createDefaultSettings()
  private settingsLoaded = false
  private chats = new Map<string, ChatRecord>()
  /** Pre-turn baseline captured right before generation starts (for tool calls & swipes). */
  private turnBaselines = new Map<string, BioState>()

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
          ? loaded.snapshots.map((s) => ({
              messageId: s.messageId,
              swipeIndex: typeof s.swipeIndex === 'number' ? s.swipeIndex : 0,
              beforeState: hydrateState(s.beforeState ?? s.state),
              state: hydrateState(s.state),
            }))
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

  /**
   * Called by promptInterceptor before a generation starts.
   * For swipes/regenerations, rolls `current` back to the pre-turn baseline of
   * the last recorded snapshot so both the prompt AND any tool calls start cleanly.
   */
  async prepareTurnBaseline(chatId: string, isReplacement: boolean): Promise<BioState> {
    const rec = await this.ensureChat(chatId)
    if (isReplacement && rec.snapshots.length > 0) {
      const last = rec.snapshots[rec.snapshots.length - 1]
      rec.current = cloneState(last.beforeState)
      await spindle.storage.setJson(chatPath(chatId), rec)
    }
    const baseline = cloneState(rec.current)
    this.turnBaselines.set(chatId, baseline)
    return baseline
  }

  getTurnBaseline(chatId: string): BioState | null {
    const b = this.turnBaselines.get(chatId)
    return b ? cloneState(b) : null
  }

  async commitState(
    chatId: string,
    state: BioState,
    messageId?: string,
    swipeIndex = 0,
  ): Promise<void> {
    const rec = await this.ensureChat(chatId)
    const beforeState = this.turnBaselines.get(chatId) ?? rec.current
    const cloned = cloneState(state)
    rec.current = cloned
    if (messageId) {
      rec.snapshots = recordSnapshot(rec.snapshots, messageId, swipeIndex, beforeState, cloned)
    }
    await spindle.storage.setJson(chatPath(chatId), rec)
  }

  async restoreSwipe(chatId: string, messageId: string, swipeIndex: number): Promise<BioState | null> {
    const rec = await this.ensureChat(chatId)
    const restored = findSwipeState(rec.snapshots, messageId, swipeIndex)
    if (!restored) return null
    rec.current = cloneState(restored)
    await spindle.storage.setJson(chatPath(chatId), rec)
    return cloneState(restored)
  }

  async handleMessageDeleted(chatId: string, messageId: string): Promise<BioState | null> {
    const rec = await this.ensureChat(chatId)
    const { snapshots, restoredState } = rollbackDeletedMessage(rec.snapshots, messageId)
    if (!restoredState) return null
    rec.snapshots = snapshots
    rec.current = cloneState(restoredState)
    await spindle.storage.setJson(chatPath(chatId), rec)
    return cloneState(restoredState)
  }

  async copyChatState(sourceChatId: string, targetChatId: string): Promise<void> {
    const src = await this.ensureChat(sourceChatId)
    const cloned: ChatRecord = {
      current: cloneState(src.current),
      snapshots: src.snapshots.map((s) => ({
        messageId: s.messageId,
        swipeIndex: s.swipeIndex,
        beforeState: cloneState(s.beforeState),
        state: cloneState(s.state),
      })),
    }
    this.chats.set(targetChatId, cloned)
    await spindle.storage.setJson(chatPath(targetChatId), cloned)
  }

  async resetChat(chatId: string): Promise<BioState> {
    const fresh: ChatRecord = { current: createDefaultState(), snapshots: [] }
    this.chats.set(chatId, fresh)
    this.turnBaselines.delete(chatId)
    await spindle.storage.setJson(chatPath(chatId), fresh)
    return cloneState(fresh.current)
  }
}

export const bioStore = new BioStore()
