import { createDefaultState } from '../src/shared/defaults.ts'
import type { BellyBuild, BellyTelemetry, BioState, OrganItem, SkinTone } from '../src/shared/schema'
import { DEFAULT_TUNE, getBellyTune, renderWebglBelly, setBellyTune, updateBellyViewer } from '../src/ui/webgl-belly.ts'

interface BenchState {
  preyCount: number
  preyVolL: number
  slurryL: number
  acidPct: number
  build: Exclude<BellyBuild, 'auto'>
  skinTone: SkinTone
  breastSize: number
  hipSize: number
}

const bench: BenchState = {
  preyCount: 1,
  preyVolL: 58,
  slurryL: 8,
  acidPct: 35,
  build: 'average',
  skinTone: 'light',
  breastSize: 4,
  hipSize: 94,
}

// Start preview with motion paused and rib guide visible for easy tuning
setBellyTune({ ...DEFAULT_TUNE, freezeMotion: true, showRibs: true, poseOverride: 'curled' })

function buildMockState(): { state: BioState; telemetry: BellyTelemetry } {
  const base = createDefaultState()
  const items: OrganItem[] = []
  const skinChoices: SkinTone[] = ['light', 'fair', 'tan']
  for (let i = 0; i < bench.preyCount; i++) {
    items.push({
      id: `mock-${i}`,
      name: `Prey ${i + 1}`,
      type: 'Prey',
      organ: 'stomach',
      volume: bench.preyVolL,
      initialVolume: bench.preyVolL,
      progress: 0,
      digestionRate: 1,
      struggleRate: 8,
      stamina: 100,
      oxygen: 100,
      arousal: 0,
      orgasms: 0,
      lifeState: 'conscious',
      posture: 'curled',
      depthPct: 50,
      heightCm: 165,
      breastSize: bench.breastSize,
      bustShape: 'auto',
      hipSize: bench.hipSize,
      skinTone: skinChoices[i % skinChoices.length],
    })
  }

  const preyTotal = bench.preyCount * bench.preyVolL
  const totalBellyL = preyTotal + bench.slurryL
  const capacityL = 75
  const fillPct = (totalBellyL / capacityL) * 100

  const state: BioState = {
    ...base,
    acid: bench.acidPct,
    items,
    character: {
      ...base.character,
      bellyBuild: bench.build,
      skinTone: bench.skinTone,
      hipSize: 92,
      heightCm: 165,
    },
  }

  let sizeLabel = 'Flat'
  if (fillPct >= 135) sizeLabel = 'Colossal / Bursting'
  else if (fillPct >= 110) sizeLabel = 'Overstuffed / Overhanging'
  else if (fillPct >= 92) sizeLabel = 'Human-Sized'
  else if (fillPct >= 75) sizeLabel = 'Triplets'
  else if (fillPct >= 58) sizeLabel = 'Twins'
  else if (fillPct >= 38) sizeLabel = 'Full Term'
  else if (fillPct >= 22) sizeLabel = 'Mid-Pregnancy'
  else if (fillPct >= 12) sizeLabel = 'Bloated'
  else if (fillPct >= 5) sizeLabel = 'Slightly Bloated'

  const telemetry: BellyTelemetry = {
    capacityL,
    totalBellyL,
    fillPct,
    solidL: preyTotal,
    slurryL: bench.slurryL,
    gasL: 0,
    airL: 0,
    slurryRatio: totalBellyL > 0 ? bench.slurryL / totalBellyL : 0,
    sizeLabel,
    shapeDesc: '',
    feelDesc: '',
    soundPct: 0,
    soundDesc: '',
    estEmptyHours: 0,
    mobilityPct: 100,
    mobilityDesc: 'Normal',
  }

  return { state, telemetry }
}

const slotFront = document.getElementById('slot-front')!
const slotSide = document.getElementById('slot-side')!
const slotXray = document.getElementById('slot-xray')!
const readoutEl = document.getElementById('readout')!
const sizeBadgeEl = document.getElementById('size-badge')!

function formatReadout(): string {
  const t = getBellyTune()
  const face = t.poseOverride === 'sprawled' ? 'in' : 'out'
  const { telemetry } = buildMockState()
  return `[${telemetry.sizeLabel} ${Math.round(telemetry.fillPct)}% · ${Math.round(telemetry.totalBellyL)}L] scale=${t.scaleMult.toFixed(2)} z=${t.zOffset >= 0 ? '+' : ''}${t.zOffset.toFixed(2)} y=${t.yOffset >= 0 ? '+' : ''}${t.yOffset.toFixed(2)} pitch=${t.pitchDeg >= 0 ? '+' : ''}${Math.round(t.pitchDeg)}° bloat=${t.bloatMult.toFixed(2)} pad=${t.skinPad.toFixed(3)} face=${face}`
}

let viewerFront: HTMLElement | null = null
let viewerSide: HTMLElement | null = null
let viewerXray: HTMLElement | null = null

let rafDebounce = 0
function renderAll() {
  const { state, telemetry } = buildMockState()
  sizeBadgeEl.textContent = `${telemetry.sizeLabel} (${Math.round(telemetry.fillPct)}%) · ${Math.round(telemetry.totalBellyL)}/${telemetry.capacityL}L`
  readoutEl.textContent = formatReadout()
  if (rafDebounce) cancelAnimationFrame(rafDebounce)
  rafDebounce = requestAnimationFrame(() => {
    rafDebounce = 0
    const mountOrUpdate = (
      slot: HTMLElement,
      existing: HTMLElement | null,
      mode: 'front' | 'side' | 'xray',
    ): HTMLElement | null => {
      if (existing && updateBellyViewer(existing, state, telemetry)) {
        return existing
      }
      slot.innerHTML = ''
      const node = renderWebglBelly(state, telemetry, mode)
      if (node) {
        const canvas = node.querySelector('canvas')
        if (canvas) {
          canvas.width = 420
          canvas.height = 420
          canvas.style.maxWidth = '100%'
          canvas.style.width = '100%'
        }
        slot.appendChild(node)
      }
      return node
    }
    viewerFront = mountOrUpdate(slotFront, viewerFront, 'front')
    viewerSide = mountOrUpdate(slotSide, viewerSide, 'side')
    viewerXray = mountOrUpdate(slotXray, viewerXray, 'xray')
  })
}

function bindSlider(id: string, valId: string, get: () => number, set: (v: number) => void, fmt: (v: number) => string) {
  const inp = document.getElementById(id) as HTMLInputElement
  const val = document.getElementById(valId)!
  inp.value = String(get())
  val.textContent = fmt(get())
  inp.addEventListener('input', () => {
    const v = Number(inp.value)
    set(v)
    val.textContent = fmt(v)
    renderAll()
  })
}

// Calibration sliders (directly mutate liveTune inside webgl-belly.ts)
bindSlider('s-scale', 'v-scale', () => getBellyTune().scaleMult, (v) => setBellyTune({ scaleMult: v }), (v) => `${v.toFixed(2)}×`)
bindSlider('s-z', 'v-z', () => getBellyTune().zOffset, (v) => setBellyTune({ zOffset: v }), (v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}`)
bindSlider('s-y', 'v-y', () => getBellyTune().yOffset, (v) => setBellyTune({ yOffset: v }), (v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}`)
bindSlider('s-pitch', 'v-pitch', () => getBellyTune().pitchDeg, (v) => setBellyTune({ pitchDeg: v }), (v) => `${v >= 0 ? '+' : ''}${Math.round(v)}°`)
bindSlider('s-bloat', 'v-bloat', () => getBellyTune().bloatMult, (v) => setBellyTune({ bloatMult: v }), (v) => `${v.toFixed(2)}×`)
bindSlider('s-pad', 'v-pad', () => getBellyTune().skinPad, (v) => setBellyTune({ skinPad: v }), (v) => v.toFixed(3))

// Mock scene sliders
bindSlider('m-count', 'vm-count', () => bench.preyCount, (v) => (bench.preyCount = Math.round(v)), (v) => `${Math.round(v)}`)
bindSlider('m-vol', 'vm-vol', () => bench.preyVolL, (v) => (bench.preyVolL = v), (v) => `${Math.round(v)}L`)
bindSlider('m-slurry', 'vm-slurry', () => bench.slurryL, (v) => (bench.slurryL = v), (v) => `${Math.round(v)}L`)
bindSlider('m-acid', 'vm-acid', () => bench.acidPct, (v) => (bench.acidPct = v), (v) => `${Math.round(v)}%`)
bindSlider('m-bust', 'vm-bust', () => bench.breastSize, (v) => (bench.breastSize = v), (v) => `${v.toFixed(0)}`)
bindSlider('m-hip', 'vm-hip', () => bench.hipSize, (v) => (bench.hipSize = v), (v) => `${Math.round(v)}cm`)

// Selects
const selBuild = document.getElementById('m-build') as HTMLSelectElement
selBuild.value = bench.build
selBuild.addEventListener('change', () => {
  bench.build = selBuild.value as Exclude<BellyBuild, 'auto'>
  renderAll()
})

const selSkin = document.getElementById('m-skin') as HTMLSelectElement
selSkin.value = bench.skinTone
selSkin.addEventListener('change', () => {
  bench.skinTone = selSkin.value as SkinTone
  renderAll()
})

// Quick toggles
const btnFace = document.getElementById('btn-face')!
const syncFaceBtn = () => {
  const cur = getBellyTune().poseOverride
  btnFace.textContent = cur === 'sprawled' ? 'Face: In' : 'Face: Out'
}
syncFaceBtn()
btnFace.addEventListener('click', () => {
  const cur = getBellyTune().poseOverride
  setBellyTune({ poseOverride: cur === 'sprawled' ? 'curled' : 'sprawled' })
  syncFaceBtn()
  renderAll()
})

const btnRibs = document.getElementById('btn-ribs')!
const syncRibsBtn = () => {
  const on = getBellyTune().showRibs
  btnRibs.classList.toggle('active', on)
  btnRibs.textContent = on ? 'Ribs: ON' : 'Ribs: OFF'
}
syncRibsBtn()
btnRibs.addEventListener('click', () => {
  setBellyTune({ showRibs: !getBellyTune().showRibs })
  syncRibsBtn()
  renderAll()
})

const btnMotion = document.getElementById('btn-motion')!
const syncMotionBtn = () => {
  const still = getBellyTune().freezeMotion
  btnMotion.classList.toggle('active', still)
  btnMotion.textContent = still ? 'Motion: STILL' : 'Motion: LIVE'
}
syncMotionBtn()
btnMotion.addEventListener('click', () => {
  setBellyTune({ freezeMotion: !getBellyTune().freezeMotion })
  syncMotionBtn()
  renderAll()
})

const btnCopy = document.getElementById('btn-copy')!
btnCopy.addEventListener('click', () => {
  const txt = formatReadout()
  navigator.clipboard?.writeText(txt).catch(() => {})
  btnCopy.textContent = 'Copied!'
  setTimeout(() => (btnCopy.textContent = 'Copy Readout'), 1200)
})

const btnReset = document.getElementById('btn-reset')!
btnReset.addEventListener('click', () => {
  setBellyTune({ ...DEFAULT_TUNE, freezeMotion: true, showRibs: true, poseOverride: 'curled' })
  ;(document.getElementById('s-scale') as HTMLInputElement).value = String(DEFAULT_TUNE.scaleMult)
  ;(document.getElementById('v-scale')!).textContent = `${DEFAULT_TUNE.scaleMult.toFixed(2)}×`
  ;(document.getElementById('s-z') as HTMLInputElement).value = String(DEFAULT_TUNE.zOffset)
  ;(document.getElementById('v-z')!).textContent = '+0.00'
  ;(document.getElementById('s-y') as HTMLInputElement).value = String(DEFAULT_TUNE.yOffset)
  ;(document.getElementById('v-y')!).textContent = '+0.00'
  ;(document.getElementById('s-pitch') as HTMLInputElement).value = String(DEFAULT_TUNE.pitchDeg)
  ;(document.getElementById('v-pitch')!).textContent = '+0°'
  ;(document.getElementById('s-bloat') as HTMLInputElement).value = String(DEFAULT_TUNE.bloatMult)
  ;(document.getElementById('v-bloat')!).textContent = `${DEFAULT_TUNE.bloatMult.toFixed(2)}×`
  ;(document.getElementById('s-pad') as HTMLInputElement).value = String(DEFAULT_TUNE.skinPad)
  ;(document.getElementById('v-pad')!).textContent = DEFAULT_TUNE.skinPad.toFixed(3)
  syncFaceBtn()
  syncRibsBtn()
  syncMotionBtn()
  renderAll()
})

const PRESETS: Record<string, { preyCount: number; preyVolL: number; slurryL: number; acidPct: number }> = {
  flat: { preyCount: 0, preyVolL: 58, slurryL: 0, acidPct: 0 },
  slightly: { preyCount: 0, preyVolL: 58, slurryL: 6, acidPct: 20 },
  bloated: { preyCount: 0, preyVolL: 58, slurryL: 12, acidPct: 25 },
  midpreg: { preyCount: 1, preyVolL: 18, slurryL: 3, acidPct: 25 },
  fullterm: { preyCount: 1, preyVolL: 32, slurryL: 3, acidPct: 30 },
  twins: { preyCount: 1, preyVolL: 45, slurryL: 4, acidPct: 30 },
  triplets: { preyCount: 1, preyVolL: 58, slurryL: 4, acidPct: 35 },
  humansized: { preyCount: 1, preyVolL: 70, slurryL: 5, acidPct: 35 },
  overstuffed: { preyCount: 2, preyVolL: 42, slurryL: 6, acidPct: 40 },
  colossal: { preyCount: 3, preyVolL: 34, slurryL: 7, acidPct: 45 },
}

const syncMockSliders = () => {
  ;(document.getElementById('m-count') as HTMLInputElement).value = String(bench.preyCount)
  document.getElementById('vm-count')!.textContent = `${bench.preyCount}`
  ;(document.getElementById('m-vol') as HTMLInputElement).value = String(bench.preyVolL)
  document.getElementById('vm-vol')!.textContent = `${Math.round(bench.preyVolL)}L`
  ;(document.getElementById('m-slurry') as HTMLInputElement).value = String(bench.slurryL)
  document.getElementById('vm-slurry')!.textContent = `${Math.round(bench.slurryL)}L`
  ;(document.getElementById('m-acid') as HTMLInputElement).value = String(bench.acidPct)
  document.getElementById('vm-acid')!.textContent = `${Math.round(bench.acidPct)}%`
}

for (const btn of Array.from(document.querySelectorAll<HTMLButtonElement>('.preset-btn'))) {
  btn.addEventListener('click', () => {
    const p = PRESETS[btn.dataset.preset ?? '']
    if (!p) return
    bench.preyCount = p.preyCount
    bench.preyVolL = p.preyVolL
    bench.slurryL = p.slurryL
    bench.acidPct = p.acidPct
    syncMockSliders()
    renderAll()
  })
}

renderAll()
