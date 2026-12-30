import type { SkinTonePreset } from './schema'

export type SkinPalette = [string, string, string, string, string]

export const SKIN_TONE_PRESETS: Record<Exclude<SkinTonePreset, 'custom'>, { label: string; swatch: string; stops: SkinPalette }> = {
  fair:  { label: 'Fair',  swatch: '#f7d5c4', stops: ['#fff0e6', '#f7d5c4', '#d8a48c', '#9c6650', '#6b3e2e'] },
  light: { label: 'Light', swatch: '#f0bc9e', stops: ['#ffe7d6', '#f0bc9e', '#c9886a', '#874d36', '#5c301f'] },
  warm:  { label: 'Warm',  swatch: '#dfa078', stops: ['#f7cfb0', '#dfa078', '#b5714c', '#7a4227', '#4f2614'] },
  tan:   { label: 'Tan',   swatch: '#c8865c', stops: ['#e6b18a', '#c8865c', '#9c5d39', '#69391f', '#422110'] },
  olive: { label: 'Olive', swatch: '#c79a6b', stops: ['#e8c499', '#c79a6b', '#966c44', '#634326', '#3d2815'] },
  brown:    { label: 'Brown',    swatch: '#8f593c', stops: ['#b57d5d', '#8f593c', '#693b24', '#472515', '#2b150b'] },
  deep:     { label: 'Deep',     swatch: '#593424', stops: ['#7d4e39', '#593424', '#3f2216', '#29140c', '#170a06'] },
  pale:     { label: 'Pale',     swatch: '#d6d4e6', stops: ['#f2f1fa', '#d6d4e6', '#a8a3bf', '#6d6785', '#423d57'] },
  leaf:     { label: 'Leaf',     swatch: '#5ea35c', stops: ['#9be090', '#5ea35c', '#3c7a3e', '#245228', '#143318'] },
  crimson:  { label: 'Crimson',  swatch: '#b83c48', stops: ['#e87b84', '#b83c48', '#8a2530', '#5c141d', '#380a10'] },
  tawny:    { label: 'Tawny',    swatch: '#c28b52', stops: ['#e8bb84', '#c28b52', '#946232', '#633e1c', '#3d240e'] },
  obsidian: { label: 'Obsidian', swatch: '#3d4154', stops: ['#6c728f', '#3d4154', '#292c3b', '#1a1c26', '#0e0f17'] },
  slime:    { label: 'Slime',    swatch: '#4fd1c5', stops: ['#a7f3eb', '#4fd1c5', '#2aa198', '#186b66', '#0d4240'] },
}

function hexToRgb(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return null
  const n = parseInt(m[1], 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')
  return `#${c(r)}${c(g)}${c(b)}`
}

function mix(rgb: [number, number, number], target: [number, number, number], amt: number): string {
  return rgbToHex(
    rgb[0] + (target[0] - rgb[0]) * amt,
    rgb[1] + (target[1] - rgb[1]) * amt,
    rgb[2] + (target[2] - rgb[2]) * amt,
  )
}

export function resolveSkinPalette(preset: SkinTonePreset, customHex?: string): SkinPalette {
  if (preset === 'custom' && customHex) {
    const rgb = hexToRgb(customHex)
    if (rgb) {
      return [
        mix(rgb, [255, 248, 242], 0.38),
        rgbToHex(rgb[0], rgb[1], rgb[2]),
        mix(rgb, [30, 15, 10], 0.24),
        mix(rgb, [20, 8, 5], 0.52),
        mix(rgb, [10, 4, 2], 0.72),
      ]
    }
  }
  return SKIN_TONE_PRESETS[preset === 'custom' ? 'light' : preset]?.stops ?? SKIN_TONE_PRESETS.light.stops
}
