import type { BioState, CharacterStats } from '../shared/schema'

const PRESETS_KEY = 'bt2-character-presets-v1'

export interface CharacterPreset {
  id: string
  label: string
  character: CharacterStats
  capacityRatio: number
  wombCapacity: number
  ballsCapacity: number
}

export function loadCharacterPresets(): CharacterPreset[] {
  try {
    const raw = localStorage.getItem(PRESETS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as CharacterPreset[]) : []
  } catch {
    return []
  }
}

export function saveCharacterPresets(list: CharacterPreset[]): void {
  try {
    localStorage.setItem(PRESETS_KEY, JSON.stringify(list))
  } catch {
    // ignore quota errors
  }
}

export function createPresetFromState(state: BioState, label: string): CharacterPreset {
  return {
    id: `preset_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    label: label.trim() || state.character.name || 'Unnamed Preset',
    character: {
      ...state.character,
      wornGear: Array.isArray(state.character.wornGear) ? state.character.wornGear.map((g) => ({ ...g })) : [],
    },
    capacityRatio: state.capacityRatio,
    wombCapacity: state.wombCapacity,
    ballsCapacity: state.ballsCapacity,
  }
}

export function applyPresetToState(state: BioState, preset: CharacterPreset): BioState {
  return {
    ...state,
    character: {
      ...state.character,
      ...preset.character,
      wornGear: Array.isArray(preset.character.wornGear)
        ? preset.character.wornGear.map((g) => ({ ...g }))
        : state.character.wornGear,
    },
    capacityRatio: preset.capacityRatio ?? state.capacityRatio,
    wombCapacity: preset.wombCapacity ?? state.wombCapacity,
    ballsCapacity: preset.ballsCapacity ?? state.ballsCapacity,
  }
}
