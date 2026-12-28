import type { BioState, TickEvent } from '../../shared/schema'

/**
 * Converts newly digested volume (liters) into gentle body-stat growth.
 */
export function runAbsorption(state: BioState, digestedVolume: number): TickEvent[] {
  if (digestedVolume <= 0) return []

  state.totalDigestedVol = Number((state.totalDigestedVol + digestedVolume).toFixed(3))

  const weightGain = Number((digestedVolume * 0.35).toFixed(2))
  const hipGain = Number((digestedVolume * 0.2).toFixed(2))
  const breastGain = Number((digestedVolume * 0.08).toFixed(2))

  state.character.weightKg = Number((state.character.weightKg + weightGain).toFixed(2))
  state.character.hipSize = Number((state.character.hipSize + hipGain).toFixed(2))
  state.character.breastSize = Number((state.character.breastSize + breastGain).toFixed(2))

  return [
    {
      category: 'absorption',
      message: `Absorbed ${digestedVolume.toFixed(2)}L (+${weightGain.toFixed(2)}kg).`,
    },
  ]
}
