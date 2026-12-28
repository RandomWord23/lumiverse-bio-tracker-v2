import { clamp } from '../../shared/defaults.ts'
import type { BioSettings, BioState, OrganItem, TickEvent } from '../../shared/schema'

/**
 * Handles optional womb absorption (`unbirthEngine` — gentle, zero waste, direct mass retention)
 * and balls conversion (`cockVoreEngine` — converts mass into stored `ballsFluidL`).
 */
export function runExtraOrgans(
  state: BioState,
  settings: BioSettings,
  elapsedHours: number,
): TickEvent[] {
  const events: TickEvent[] = []
  const speedMult = clamp(settings.digestionSpeed || 1.0, 0.25, 5.0)
  const retention = clamp((settings.massRetentionPct ?? 5) / 100, 0, 1)
  const remaining: OrganItem[] = []

  for (const item of state.items) {
    if (item.hold) {
      remaining.push(item)
      continue
    }

    if (item.organ === 'womb' && settings.unbirthEngine) {
      const prev = item.progress
      const next = clamp(prev + 12 * speedMult * elapsedHours, 0, 100)
      const deltaVol = item.initialVolume * ((next - prev) / 100)
      item.progress = Number(next.toFixed(1))
      item.volume = Math.max(0, Number((item.initialVolume * (1 - next / 100)).toFixed(2)))

      if (settings.nutrientAbsorption && deltaVol > 0) {
        const gain = Number((deltaVol * retention * 1.2).toFixed(3))
        state.character.weightKg = Number((state.character.weightKg + gain).toFixed(2))
        state.character.hipSize = Number((state.character.hipSize + gain * 0.35).toFixed(2))
        state.character.breastSize = Number((state.character.breastSize + gain * 0.15).toFixed(2))
        state.totalDigestedVol = Number((state.totalDigestedVol + deltaVol).toFixed(2))
      }

      if (next >= 100) {
        events.push({ category: 'organs', message: `${item.name} was peacefully absorbed in the womb.` })
        continue
      }
      remaining.push(item)
      continue
    }

    if (item.organ === 'balls' && settings.cockVoreEngine) {
      const prev = item.progress
      const next = clamp(prev + 14 * speedMult * elapsedHours, 0, 100)
      const deltaVol = item.initialVolume * ((next - prev) / 100)
      item.progress = Number(next.toFixed(1))
      item.volume = Math.max(0, Number((item.initialVolume * (1 - next / 100)).toFixed(2)))
      state.ballsFluidL = Number((state.ballsFluidL + deltaVol * 0.7).toFixed(2))
      if (settings.nutrientAbsorption && state.character.hasPenis && deltaVol > 0) {
        const gain = deltaVol * retention
        state.character.penisLengthCm = Number((state.character.penisLengthCm + gain * 0.2).toFixed(2))
        state.character.penisGirthCm = Number((state.character.penisGirthCm + gain * 0.14).toFixed(2))
        state.character.ballsSize = Number((state.character.ballsSize + gain * 0.25).toFixed(2))
      }

      if (next >= 100) {
        events.push({
          category: 'organs',
          message: `${item.name} fully converted into stored fluid (${state.ballsFluidL.toFixed(1)}L total).`,
        })
        continue
      }
      remaining.push(item)
      continue
    }

    remaining.push(item)
  }

  state.items = remaining
  return events
}
