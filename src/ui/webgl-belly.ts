import { clamp, resolveBellyBuild } from '../shared/defaults.ts'
import { resolveSkinPalette } from '../shared/skin-tones.ts'
import type { BellyBuild, BellyTelemetry, BioState, BustShape, OrganItem, PreyPosture } from '../shared/schema'
import type { BellyViewMode } from './gfx'
import {
  MIDRIFF_BASIS_B64,
  MIDRIFF_INDICES_B64,
  MIDRIFF_MAX_Y,
  MIDRIFF_MIN_Y,
  MIDRIFF_MORPHS_B64,
  MIDRIFF_QUANT,
  MIDRIFF_VERT_COUNT,
  type MidriffMorphName,
} from './midriff-mesh-data.ts'
import {
  MANNEQUIN_INDICES_B64,
  MANNEQUIN_MORPHS,
  MANNEQUIN_POSES_B64,
  MANNEQUIN_QUANT,
  MANNEQUIN_VERT_COUNT,
  type MannequinMorphName,
  type MannequinPoseName,
} from './prey-mannequin-data.ts'

type V3 = [number, number, number]

interface PreyBodyProfile {
  breastSize: number
  bustShape: BustShape
  hipMult: number
  plushMult: number
  hasPenis: boolean
  penisLengthCm: number
  ballsSize: number
}

const vAdd = (u: V3, v: V3): V3 => [u[0] + v[0], u[1] + v[1], u[2] + v[2]]
const vSub = (u: V3, v: V3): V3 => [u[0] - v[0], u[1] - v[1], u[2] - v[2]]
const vScale = (u: V3, s: number): V3 => [u[0] * s, u[1] * s, u[2] * s]
const vDot = (u: V3, v: V3): number => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
const vCross = (u: V3, v: V3): V3 => [
  u[1] * v[2] - u[2] * v[1],
  u[2] * v[0] - u[0] * v[2],
  u[0] * v[1] - u[1] * v[0],
]
const vLen = (u: V3): number => Math.hypot(u[0], u[1], u[2])
const vNorm = (u: V3): V3 => {
  const l = vLen(u) || 1
  return [u[0] / l, u[1] / l, u[2] / l]
}
const smoothstep = (e0: number, e1: number, x: number): number => {
  const t = clamp((x - e0) / (e1 - e0 || 1e-6), 0, 1)
  return t * t * (3 - 2 * t)
}

function decodeBase64Bytes(b64: string): Uint8Array {
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

function decodeInt16Floats(b64: string, quant = MIDRIFF_QUANT): Float32Array {
  const bytes = decodeBase64Bytes(b64)
  const view = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength >> 1)
  const out = new Float32Array(view.length)
  const inv = 1 / quant
  for (let i = 0; i < view.length; i++) out[i] = view[i] * inv
  return out
}

function decodeUint16(b64: string): Uint16Array {
  const bytes = decodeBase64Bytes(b64)
  return new Uint16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength >> 1)
}

interface DecodedMannequinAsset {
  indices: Uint16Array
  neighbors: number[][]
  poses: Partial<Record<MannequinPoseName, Float32Array>>
  morphBytes: Partial<Record<string, Uint8Array>>
}

let cachedMannequinAsset: DecodedMannequinAsset | null = null

function getMannequinAsset(): DecodedMannequinAsset {
  if (cachedMannequinAsset) return cachedMannequinAsset
  const indices = decodeUint16(MANNEQUIN_INDICES_B64)
  const adjSets: Set<number>[] = Array.from({ length: MANNEQUIN_VERT_COUNT }, () => new Set<number>())
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i]
    const b = indices[i + 1]
    const c = indices[i + 2]
    adjSets[a].add(b)
    adjSets[a].add(c)
    adjSets[b].add(a)
    adjSets[b].add(c)
    adjSets[c].add(a)
    adjSets[c].add(b)
  }
  cachedMannequinAsset = {
    indices,
    neighbors: adjSets.map((s) => Array.from(s)),
    poses: {},
    morphBytes: {},
  }
  return cachedMannequinAsset
}

function resolveMannequinPose(posture: PreyPosture | undefined): MannequinPoseName {
  if (liveTune.poseOverride !== 'auto') return liveTune.poseOverride
  if (posture === 'sprawled') return 'sprawled'
  return 'curled'
}

interface DecodedMidriffAsset {
  basis: Float32Array
  indices: Uint16Array
  morphs: Record<MidriffMorphName, Float32Array>
  neighbors: number[][]
  isBoundary: Uint8Array
  edgeFade: Float32Array
}

let cachedAsset: DecodedMidriffAsset | null = null

function getMidriffAsset(): DecodedMidriffAsset {
  if (cachedAsset) return cachedAsset
  const basis = decodeInt16Floats(MIDRIFF_BASIS_B64)
  const indices = decodeUint16(MIDRIFF_INDICES_B64)
  const morphs = {} as Record<MidriffMorphName, Float32Array>
  for (const key of Object.keys(MIDRIFF_MORPHS_B64) as MidriffMorphName[]) {
    morphs[key] = decodeInt16Floats(MIDRIFF_MORPHS_B64[key])
  }

  // Build 1-ring adjacency + detect top/bottom open boundary rings
  const adjSets: Set<number>[] = Array.from({ length: MIDRIFF_VERT_COUNT }, () => new Set<number>())
  const edgeCounts = new Map<number, number>()
  const addEdge = (a: number, b: number) => {
    adjSets[a].add(b)
    adjSets[b].add(a)
    const lo = a < b ? a : b
    const hi = a < b ? b : a
    const key = lo * 65536 + hi
    edgeCounts.set(key, (edgeCounts.get(key) ?? 0) + 1)
  }
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i]
    const b = indices[i + 1]
    const c = indices[i + 2]
    addEdge(a, b)
    addEdge(b, c)
    addEdge(c, a)
  }

  const isBoundary = new Uint8Array(MIDRIFF_VERT_COUNT)
  for (const [key, count] of edgeCounts.entries()) {
    if (count === 1) {
      isBoundary[Math.floor(key / 65536)] = 1
      isBoundary[key % 65536] = 1
    }
  }

  const neighbors = adjSets.map((s) => Array.from(s))
  const edgeFade = new Float32Array(MIDRIFF_VERT_COUNT)
  const ySpan = Math.max(0.01, MIDRIFF_MAX_Y - MIDRIFF_MIN_Y)
  for (let i = 0; i < MIDRIFF_VERT_COUNT; i++) {
    const x = basis[i * 3]
    const y = basis[i * 3 + 1]
    const yNorm = (y - MIDRIFF_MIN_Y) / ySpan
    const tbFade = smoothstep(0.0, 0.06, yNorm) * smoothstep(1.0, 0.92, yNorm)
    // Softly feather the upper-chest armhole cuts so they blend seamlessly into the dark background
    const armZone = smoothstep(0.42, 0.62, y)
    const armFade = 1.0 - armZone * smoothstep(0.36, 0.47, Math.abs(x))
    edgeFade[i] = tbFade * armFade
  }

  cachedAsset = { basis, indices, morphs, neighbors, isBoundary, edgeFade }
  return cachedAsset
}

function buildPreyBodyProfile(item: OrganItem): PreyBodyProfile {
  const heightCm = clamp(item.heightCm ?? 165, 60, 300)
  const weightKg = clamp(item.initialVolume || item.volume || 58, 5, 600)
  const hipCm = clamp(item.hipSize ?? 92, 40, 260)
  const hipRatio = hipCm / heightCm
  const hipMult = clamp(hipRatio / 0.557, 0.78, 1.52)
  const bmi = weightKg / ((heightCm / 100) * (heightCm / 100))
  const plushMult = clamp(Math.sqrt(bmi / 21.5), 0.84, 1.32)
  return {
    breastSize: clamp(item.breastSize ?? 0, 0, 40),
    bustShape: item.bustShape ?? 'auto',
    hipMult,
    plushMult,
    hasPenis: Boolean(item.hasPenis),
    penisLengthCm: clamp(item.penisLengthCm ?? 15, 4, 80),
    ballsSize: clamp(item.ballsSize ?? 2, 1, 18),
  }
}

function smin(a: number, b: number, k: number): number {
  const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1)
  return b * (1 - h) + a * h - k * h * (1 - h)
}

function smax(a: number, b: number, k: number): number {
  return -smin(-a, -b, k)
}

/**
 * Evaluates our real CC0 MakeHuman / MPFB2 posed 3D human mannequin with live anatomical
 * body morphs (`bust`, `hips`, `plush`, `masculine`), smooth normals, and crevice AO.
 */
function buildRealMannequinMesh(
  posture: PreyPosture | undefined,
  scale: number,
  offset: V3,
  profile: PreyBodyProfile,
  basePitchDeg = 0,
): MeshData {
  const asset = getMannequinAsset()
  const poseName = resolveMannequinPose(posture)
  let basePos = asset.poses[poseName]
  if (!basePos) {
    basePos = decodeInt16Floats(MANNEQUIN_POSES_B64[poseName], MANNEQUIN_QUANT)
    asset.poses[poseName] = basePos
  }

  const vCount = MANNEQUIN_VERT_COUNT
  const localPos = new Float32Array(basePos)

  // Map real character measurements -> MakeHuman morph weights
  const bs = profile.breastSize
  const isFlatMale = profile.hasPenis && bs <= 0.6
  const mascWeight = isFlatMale
    ? clamp(1.0 - bs * 0.6, 0.35, 1.0)
    : bs <= 0.25
      ? 0.45
      : 0.0
  const bustWeight = mascWeight > 0.6 ? 0.0 : clamp((bs - 2.2) / 5.2, -0.35, 1.55)
  const hipsWeight = clamp((profile.hipMult - 1.0) * 2.3, -0.45, 1.45)
  const plushWeight = clamp((profile.plushMult - 1.0) * 3.6, -0.48, 1.35)

  const weights: [MannequinMorphName, number][] = [
    ['masculine', mascWeight],
    ['bust', bustWeight],
    ['hips', hipsWeight],
    ['plush', plushWeight],
  ]

  const poseMorphs = MANNEQUIN_MORPHS[poseName]
  for (const [mName, w] of weights) {
    if (Math.abs(w) < 0.015) continue
    const spec = poseMorphs[mName]
    const cacheKey = `${poseName}:${mName}`
    let bytes = asset.morphBytes[cacheKey]
    if (!bytes) {
      bytes = decodeBase64Bytes(spec.b64)
      asset.morphBytes[cacheKey] = bytes
    }
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    const k = (spec.scale / 127) * w
    for (let off = 0; off + 5 <= bytes.byteLength; off += 5) {
      const vi = dv.getUint16(off, true) * 3
      localPos[vi] += dv.getInt8(off + 2) * k
      localPos[vi + 1] += dv.getInt8(off + 3) * k
      localPos[vi + 2] += dv.getInt8(off + 4) * k
    }
  }

  // Transform into world cavity space (with calibrated per-tier/per-pose pitch + live slider offset)
  const pitchRad = ((basePitchDeg + liveTune.pitchDeg) * Math.PI) / 180
  const cosP = Math.cos(pitchRad)
  const sinP = Math.sin(pitchRad)
  const positions = new Float32Array(vCount * 3)
  const verts: V3[] = new Array(vCount)
  for (let i = 0; i < vCount; i++) {
    const i3 = i * 3
    const lx = localPos[i3]
    const ly0 = localPos[i3 + 1]
    const lz0 = localPos[i3 + 2]
    const ly = ly0 * cosP - lz0 * sinP
    const lz = ly0 * sinP + lz0 * cosP
    const px = lx * scale + offset[0]
    const py = ly * scale + offset[1]
    const pz = lz * scale + offset[2]
    positions[i3] = px
    positions[i3 + 1] = py
    positions[i3 + 2] = pz
    verts[i] = [px, py, pz]
  }

  // Compute smooth vertex normals + subtle crevice AO
  const normals = new Float32Array(vCount * 3)
  const ao = new Float32Array(vCount)
  const stretch = new Float32Array(vCount)
  const edgeFade = new Float32Array(vCount)
  edgeFade.fill(1.0)

  const indices = asset.indices
  for (let i = 0; i < indices.length; i += 3) {
    const ia = indices[i]
    const ib = indices[i + 1]
    const ic = indices[i + 2]
    const ab = vSub(verts[ib], verts[ia])
    const ac = vSub(verts[ic], verts[ia])
    const fn = vCross(ab, ac)
    for (const k of [ia, ib, ic]) {
      normals[k * 3] += fn[0]
      normals[k * 3 + 1] += fn[1]
      normals[k * 3 + 2] += fn[2]
    }
  }

  for (let i = 0; i < vCount; i++) {
    const n = vNorm([normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2]])
    normals[i * 3] = n[0]
    normals[i * 3 + 1] = n[1]
    normals[i * 3 + 2] = n[2]

    const nbrs = asset.neighbors[i]
    if (nbrs.length > 0) {
      let ax = 0, ay = 0, az = 0
      for (let k = 0; k < nbrs.length; k++) {
        const nv = verts[nbrs[k]]
        ax += nv[0]
        ay += nv[1]
        az += nv[2]
      }
      const invN = 1 / nbrs.length
      const lap: V3 = [ax * invN - verts[i][0], ay * invN - verts[i][1], az * invN - verts[i][2]]
      const concavity = Math.max(0, vDot(lap, n))
      ao[i] = clamp(1.0 - concavity * 42.0, 0.56, 1.0)
    } else {
      ao[i] = 1.0
    }
  }

  return { positions, normals, ao, stretch, edgeFade, indices }
}

interface SphericalPreyEnvelope {
  origin: V3
  nu: number
  nv: number
  rMap: Float32Array
}

/**
 * Builds a silky-smooth spherical max-radius map directly from ALL active posed MakeHuman
 * mannequin vertices (supports 1–3 prey at once, <1ms on mobile!). Bridges narrow gaps like
 * between fingers while preserving unmistakable head, knee, bust, foot, and twin-buttock bulges.
 */
function buildPreyEnvelope(preyPositionArrays: Float32Array[], skinPad: number): SphericalPreyEnvelope | null {
  if (preyPositionArrays.length === 0) return null

  let minX = 1e9, maxX = -1e9
  let minY = 1e9, maxY = -1e9
  let minZ = 1e9, maxZ = -1e9
  for (const arr of preyPositionArrays) {
    for (let i = 0; i < arr.length; i += 3) {
      const x = arr[i], y = arr[i + 1], z = arr[i + 2]
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
      if (z < minZ) minZ = z
      if (z > maxZ) maxZ = z
    }
  }
  const origin: V3 = [(minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5]

  const nu = 48
  const nv = 32
  let rMap = new Float32Array(nu * nv)
  const twoPi = Math.PI * 2

  for (const arr of preyPositionArrays) {
    for (let i = 0; i < arr.length; i += 3) {
      const rx = arr[i] - origin[0]
      const ry = arr[i + 1] - origin[1]
      const rz = arr[i + 2] - origin[2]
      const r = Math.hypot(rx, ry, rz)
      if (r < 1e-4) continue
      const uF = ((Math.atan2(rx, rz) / twoPi) + 1) % 1
      const vF = Math.acos(clamp(ry / r, -1, 1)) / Math.PI
      const iu = Math.round(uF * nu) % nu
      const iv = clamp(Math.round(vF * (nv - 1)), 0, nv - 1)
      const rPadded = r + skinPad

      // Splat 3x3 angular footprint so no gaps appear between vertices
      for (let dv = -1; dv <= 1; dv++) {
        const jv = clamp(iv + dv, 0, nv - 1)
        for (let du = -1; du <= 1; du++) {
          const ju = (iu + du + nu) % nu
          const falloff = du === 0 && dv === 0 ? 1.0 : du === 0 || dv === 0 ? 0.99 : 0.975
          const idx = jv * nu + ju
          const val = rPadded * falloff
          if (val > rMap[idx]) rMap[idx] = val
        }
      }
    }
  }

  // Smooth the spherical envelope (3 passes) so stretched skin drapes organically over limbs
  let tmp = new Float32Array(nu * nv)
  for (let pass = 0; pass < 3; pass++) {
    for (let iv = 0; iv < nv; iv++) {
      for (let iu = 0; iu < nu; iu++) {
        let sum = 0
        let wSum = 0
        for (let dv = -1; dv <= 1; dv++) {
          const jv = clamp(iv + dv, 0, nv - 1)
          for (let du = -1; du <= 1; du++) {
            const ju = (iu + du + nu) % nu
            const val = rMap[jv * nu + ju]
            if (pass === 0 && val <= 0) continue
            const w = du === 0 && dv === 0 ? 2.0 : du === 0 || dv === 0 ? 1.0 : 0.65
            sum += val * w
            wSum += w
          }
        }
        const cur = rMap[iv * nu + iu]
        tmp[iv * nu + iu] = wSum > 0 ? Math.max(cur * 0.94, sum / wSum) : cur
      }
    }
    const swap = rMap
    rMap = tmp
    tmp = swap
  }

  return { origin, nu, nv, rMap }
}

function samplePreyEnvelope(env: SphericalPreyEnvelope, dir: V3): number {
  const uF = ((Math.atan2(dir[0], dir[2]) / (Math.PI * 2)) + 1) % 1
  const vF = Math.acos(clamp(dir[1], -1, 1)) / Math.PI
  const gx = uF * env.nu
  const gy = vF * (env.nv - 1)
  const x0 = Math.floor(gx) % env.nu
  const x1 = (x0 + 1) % env.nu
  const y0 = clamp(Math.floor(gy), 0, env.nv - 1)
  const y1 = clamp(y0 + 1, 0, env.nv - 1)
  const fx = gx - Math.floor(gx)
  const fy = gy - Math.floor(gy)
  const r00 = env.rMap[y0 * env.nu + x0]
  const r10 = env.rMap[y0 * env.nu + x1]
  const r01 = env.rMap[y1 * env.nu + x0]
  const r11 = env.rMap[y1 * env.nu + x1]
  const r0 = r00 + (r10 - r00) * fx
  const r1 = r01 + (r11 - r01) * fx
  return r0 + (r1 - r0) * fy
}

interface MeshData {
  positions: Float32Array
  normals: Float32Array
  ao: Float32Array
  stretch: Float32Array
  edgeFade: Float32Array
  indices: Uint16Array
}

interface VolumeBreakdown {
  totalFrac: number
  liquidFrac: number
  gasFrac: number
  nonPreyFrac: number
  preyProg: number
  slurryRatio: number
}

/**
 * Evaluates the real sculpted MakeHuman / MPFB2 CC0 anatomical midriff mesh + shape keys:
 * - Blends the selected build morph (`petite`, `average`, `athletic`, `muscular`, `soft`, `fat`)
 *   + live `hipsWide` morph from the character's actual `Hips (cm)`.
 * - Applies MakeHuman's real anatomical `pregnant` morph for natural stomach expansion,
 *   plus outward 3D mannequin contour push & 1-ring elastic cloth relaxation over the front wall!
 */
export interface BellyTune {
  scaleMult: number
  zOffset: number
  yOffset: number
  pitchDeg: number
  bloatMult: number
  skinPad: number
  freezeMotion: boolean
  showRibs: boolean
  poseOverride: 'auto' | MannequinPoseName
}

export const DEFAULT_TUNE: BellyTune = {
  scaleMult: 1.0,
  zOffset: 0.0,
  yOffset: 0.0,
  pitchDeg: 0,
  bloatMult: 1.0,
  skinPad: 0.005,
  freezeMotion: false,
  showRibs: false,
  poseOverride: 'auto',
}

interface TierFit {
  z: number
  y: number
  bloat: number
  pitchIn: number
  pitchOut: number
}

// User-calibrated anchor points across all 9 belly fill tiers (interpolated smoothly by fillPct)
const FIT_ANCHORS: ({ pct: number } & TierFit)[] = [
  { pct: 8, z: -0.02, y: 0.02, bloat: 0.4, pitchIn: 32, pitchOut: -20 },
  { pct: 16, z: 0.02, y: 0.035, bloat: 0.45, pitchIn: 25, pitchOut: -22 },
  { pct: 28, z: 0.0, y: 0.04, bloat: 0.56, pitchIn: 22, pitchOut: -24 },
  { pct: 46, z: 0.0, y: 0.04, bloat: 0.58, pitchIn: 25, pitchOut: -26 },
  { pct: 65, z: 0.0, y: 0.01, bloat: 0.58, pitchIn: 26, pitchOut: -34 },
  { pct: 82, z: 0.0, y: 0.01, bloat: 0.56, pitchIn: 6, pitchOut: -35 },
  { pct: 100, z: 0.0, y: -0.05, bloat: 0.56, pitchIn: 21, pitchOut: -34 },
  { pct: 120, z: 0.0, y: -0.05, bloat: 0.56, pitchIn: 10, pitchOut: -43 },
  { pct: 145, z: 0.01, y: -0.03, bloat: 0.66, pitchIn: -8, pitchOut: -51 },
]

function sampleTierFit(fillPct: number): TierFit {
  const first = FIT_ANCHORS[0]
  if (fillPct <= first.pct) return first
  const last = FIT_ANCHORS[FIT_ANCHORS.length - 1]
  if (fillPct >= last.pct) return last
  for (let i = 0; i < FIT_ANCHORS.length - 1; i++) {
    const a = FIT_ANCHORS[i]
    const b = FIT_ANCHORS[i + 1]
    if (fillPct >= a.pct && fillPct <= b.pct) {
      const t = (fillPct - a.pct) / (b.pct - a.pct)
      return {
        z: a.z + (b.z - a.z) * t,
        y: a.y + (b.y - a.y) * t,
        bloat: a.bloat + (b.bloat - a.bloat) * t,
        pitchIn: a.pitchIn + (b.pitchIn - a.pitchIn) * t,
        pitchOut: a.pitchOut + (b.pitchOut - a.pitchOut) * t,
      }
    }
  }
  return last
}

const liveTune: BellyTune = { ...DEFAULT_TUNE }

export function getBellyTune(): BellyTune {
  return { ...liveTune }
}

export function setBellyTune(patch: Partial<BellyTune>): void {
  Object.assign(liveTune, patch)
}

interface BellyMorphWeights {
  fullW: number
  hugeW: number
}

function computeTeardropWeights(vol: VolumeBreakdown, hasPrey: boolean, bloatMult: number): BellyMorphWeights {
  // Use ^0.82 (not cube-root ^0.33, which jumps to 32% expansion at just 3% / 2L of slurry!)
  const totalCurve = vol.totalFrac > 0.003 ? Math.pow(vol.totalFrac, 0.82) : 0
  const fluidCurve = vol.nonPreyFrac > 0.003 ? Math.pow(vol.nonPreyFrac, 0.82) : 0
  const rawExp = hasPrey
    ? clamp((totalCurve * 0.88 + fluidCurve * 0.12) * bloatMult, 0, 1.55)
    : clamp(totalCurve * bloatMult, 0, 1.55)
  if (rawExp <= 0.45) {
    return { fullW: rawExp / 0.45, hugeW: 0 }
  }
  const u = clamp((rawExp - 0.45) / 0.55, 0, 1.45)
  return { fullW: clamp(1 - u, 0, 1), hugeW: u }
}

function buildRealMidriffMesh(
  vol: VolumeBreakdown,
  preyPositions: Float32Array[],
  build: Exclude<BellyBuild, 'auto'>,
  predHipRatio: number,
  tune: BellyTune = liveTune,
): MeshData {
  const asset = getMidriffAsset()
  const vCount = MIDRIFF_VERT_COUNT

  const hasPrey = preyPositions.length > 0 && vol.preyProg < 0.96
  const tightness = hasPrey
    ? clamp(1 - vol.preyProg * 0.84, 0.14, 1) * clamp(1 - vol.slurryRatio * 0.68, 0.22, 1)
    : 0
  const skinPad = tune.skinPad + (1 - tightness) * 0.032

  const liqLin = vol.liquidFrac > 0.003 ? Math.pow(vol.liquidFrac, 0.82) : 0

  // Morph weights on the real MakeHuman mesh
  const buildMorph: Float32Array | null =
    build === 'average' ? null : asset.morphs[build as MidriffMorphName]
  const hipDelta = asset.morphs.hipsWide
  const fullDelta = asset.morphs.bellyFull
  const hugeDelta = asset.morphs.bellyHuge
  const hipWeight = clamp((predHipRatio - 1.0) * 1.35, -0.35, 1.35)

  const { fullW, hugeW } = computeTeardropWeights(vol, hasPrey, tune.bloatMult)

  // Build silky-smooth spherical contour envelope directly from real posed MakeHuman mannequin vertices
  const preyEnv = hasPrey ? buildPreyEnvelope(preyPositions, skinPad) : null
  const mOrigin: V3 = preyEnv ? preyEnv.origin : [0, -0.12, 0.45]

  const verts: V3[] = new Array(vCount)
  const baseFlatZ = new Float32Array(vCount)
  const bellyMask = new Float32Array(vCount)
  const bridgeMask = new Float32Array(vCount)

  // 1. Evaluate MakeHuman Basis + Build + Hips + Progressive Teardrop Belly morphs
  for (let i = 0; i < vCount; i++) {
    const i3 = i * 3
    let px = asset.basis[i3]
    let py = asset.basis[i3 + 1]
    let pz = asset.basis[i3 + 2]

    if (buildMorph) {
      px += buildMorph[i3]
      py += buildMorph[i3 + 1]
      pz += buildMorph[i3 + 2]
    }
    if (Math.abs(hipWeight) > 0.01) {
      px += hipDelta[i3] * hipWeight
      py += hipDelta[i3 + 1] * hipWeight
      pz += hipDelta[i3 + 2] * hipWeight
    }
    baseFlatZ[i] = pz

    // Scale lateral (X) expansion down (~0.62) so the belly stays forward-heavy around the prey
    // instead of ballooning wide into empty flanks!
    const latScale = 0.62
    if (fullW > 0.005) {
      px += fullDelta[i3] * fullW * latScale
      py += fullDelta[i3 + 1] * fullW
      pz += fullDelta[i3 + 2] * fullW
    }
    if (hugeW > 0.005) {
      px += hugeDelta[i3] * hugeW * latScale
      py += hugeDelta[i3 + 1] * hugeW
      pz += hugeDelta[i3 + 2] * hugeW
    }

    // Keep prey deformation inside the abdominal band, with a wide soft top fade up toward the
    // under-bust crease so the prey's skull NEVER hits a hard horizontal mask cliff!
    const yBase = asset.basis[i3 + 1]
    const abdNorm = (yBase - MIDRIFF_MIN_Y) / Math.max(0.01, 0.54 - MIDRIFF_MIN_Y)
    const frontFactor = smoothstep(-0.08, 0.22, asset.basis[i3 + 2])
    const vFactor = smoothstep(0.04, 0.18, abdNorm) * smoothstep(1.08, 0.60, abdNorm)
    const mask = frontFactor * vFactor * (asset.isBoundary[i] ? 0 : 1)
    bellyMask[i] = mask

    const bVert = smoothstep(0.08, 0.28, yBase) * smoothstep(0.72, 0.48, yBase)
    bridgeMask[i] = frontFactor * bVert * (asset.isBoundary[i] ? 0 : 1)

    if (liqLin > 0.05 && mask > 0.01) {
      py -= liqLin * 0.055 * mask
    }

    // 2. Smooth outward 3D mannequin contour push directly from real posed MakeHuman mesh!
    if (preyEnv && tightness > 0.06 && mask > 0.03) {
      const rel: V3 = [px - mOrigin[0], py - mOrigin[1], pz - mOrigin[2]]
      const rBase = vLen(rel)
      if (rBase > 1e-4) {
        const dir: V3 = [rel[0] / rBase, rel[1] / rBase, rel[2] / rBase]
        const rHit = samplePreyEnvelope(preyEnv, dir)
        if (rHit > 0) {
          const rPush = smax(rBase, rHit, 0.15)
          const rFinal = rBase + (rPush - rBase) * tightness * mask
          px = mOrigin[0] + dir[0] * rFinal
          py = mOrigin[1] + dir[1] * rFinal
          pz = mOrigin[2] + dir[2] * rFinal
        }
      }
    }

    verts[i] = [px, py, pz]
  }

  // 3. Constrained 1-ring elastic cloth relaxation + one-way concave canyon filler
  //    (zero smoothing when flat/empty so MakeHuman's sculpted navel, abs, and hips stay 100% razor-sharp!)
  if (preyEnv) {
    const relaxPasses = Math.round(15 + (1 - tightness) * 6)
    const tmp: V3[] = new Array(vCount)
    for (let pass = 0; pass < relaxPasses; pass++) {
      for (let i = 0; i < vCount; i++) {
        const w = Math.max(bellyMask[i], bridgeMask[i] * 0.85)
        const nbrs = asset.neighbors[i]
        if (w < 0.04 || asset.isBoundary[i] || nbrs.length === 0) {
          tmp[i] = verts[i]
          continue
        }
        let ax = 0, ay = 0, az = 0
        for (let k = 0; k < nbrs.length; k++) {
          const nv = verts[nbrs[k]]
          ax += nv[0]
          ay += nv[1]
          az += nv[2]
        }
        const invN = 1 / nbrs.length
        ax *= invN
        ay *= invN
        az *= invN
        const cur = verts[i]
        // Extra drum-taut pull OUTWARD (+Z) across concave valleys in the upper-belly-to-ribs bridge!
        const isCanyonDip = bridgeMask[i] > 0.05 && az > cur[2]
        const blendXY = 0.42 * w
        const blendZ = (isCanyonDip ? 0.72 : 0.42) * w
        let nx = cur[0] + (ax - cur[0]) * blendXY
        let ny = cur[1] + (ay - cur[1]) * blendXY
        let nz = cur[2] + (az - cur[2]) * blendZ

        // Allow pure smoothing on the final 4 passes ONLY near the upper ribs (yBase > 0.34)
        // so the upper curve stays silky smooth while the prey NEVER pokes out the front belly wall!
        const allowHardClamp = pass < relaxPasses - 4 || asset.basis[i * 3 + 1] <= 0.34
        if (allowHardClamp && tightness > 0.14 && bellyMask[i] > 0.10) {
          const rx = nx - mOrigin[0]
          const ry = ny - mOrigin[1]
          const rz = nz - mOrigin[2]
          const rCur = Math.hypot(rx, ry, rz)
          if (rCur > 1e-4) {
            const invR = 1 / rCur
            const rMin = samplePreyEnvelope(preyEnv, [rx * invR, ry * invR, rz * invR])
            if (rCur < rMin) {
              const envW = smoothstep(0.10, 0.48, bellyMask[i])
              const push = (rMin - rCur) * clamp(tightness * 0.85, 0, 1) * envW
              nx += rx * invR * push
              ny += ry * invR * push
              nz += rz * invR * push
            }
          }
        }
        tmp[i] = [nx, ny, nz]
      }
      for (let i = 0; i < vCount; i++) verts[i] = tmp[i]
    }
  }

  // 4. Pack positions, smooth vertex normals, concave valley AO & peak stretch
  const positions = new Float32Array(vCount * 3)
  const normals = new Float32Array(vCount * 3)
  const ao = new Float32Array(vCount)
  const stretch = new Float32Array(vCount)

  for (let i = 0; i < vCount; i++) {
    positions[i * 3] = verts[i][0]
    positions[i * 3 + 1] = verts[i][1]
    positions[i * 3 + 2] = verts[i][2]
    const outZ = Math.max(0, verts[i][2] - baseFlatZ[i])
    stretch[i] = clamp(outZ * 2.8, 0, 1) * bellyMask[i]
  }

  const indices = asset.indices
  for (let i = 0; i < indices.length; i += 3) {
    const ia = indices[i]
    const ib = indices[i + 1]
    const ic = indices[i + 2]
    const ab = vSub(verts[ib], verts[ia])
    const ac = vSub(verts[ic], verts[ia])
    const fn = vCross(ab, ac)
    for (const k of [ia, ib, ic]) {
      normals[k * 3] += fn[0]
      normals[k * 3 + 1] += fn[1]
      normals[k * 3 + 2] += fn[2]
    }
  }

  for (let i = 0; i < vCount; i++) {
    const n = vNorm([normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2]])
    normals[i * 3] = n[0]
    normals[i * 3 + 1] = n[1]
    normals[i * 3 + 2] = n[2]

    const nbrs = asset.neighbors[i]
    if (!asset.isBoundary[i] && nbrs.length > 0) {
      let ax = 0, ay = 0, az = 0
      for (let k = 0; k < nbrs.length; k++) {
        const nv = verts[nbrs[k]]
        ax += nv[0]
        ay += nv[1]
        az += nv[2]
      }
      const invN = 1 / nbrs.length
      const lap: V3 = [ax * invN - verts[i][0], ay * invN - verts[i][1], az * invN - verts[i][2]]
      const concavity = Math.max(0, vDot(lap, n))
      ao[i] = clamp(1.0 - concavity * 48.0, 0.44, 1.0)
    } else {
      ao[i] = 1.0
    }
  }

  return { positions, normals, ao, stretch, edgeFade: asset.edgeFade, indices }
}

const MESH_VERT = `
attribute vec3 aPos;
attribute vec3 aNorm;
attribute float aAo;
attribute float aStretch;
attribute float aEdgeFade;

uniform float uYaw;
uniform float uZoom;
uniform float uAspect;
uniform float uTime;
uniform float uJiggle;
uniform float uStruggle;
uniform float uPassMode;
uniform vec3 uModelOffset;

varying vec3 vWorldPos;
varying vec3 vNorm;
varying float vAo;
varying float vStretch;
varying float vEdgeFade;

void main() {
  vec3 p = aPos;
  bool isPrey = (uPassMode > 0.5 && uPassMode < 1.5);
  if (isPrey) {
    // Solid rigid-body motion only (never ripple/undulate the prey's skin like jelly!)
    float jig = uJiggle * sin(uTime * 15.0) * 0.014;
    p.y -= jig;
    if (uStruggle > 0.05) {
      float rock = sin(uTime * 3.1) * 0.008 * uStruggle;
      p.x += rock;
      p.y += cos(uTime * 2.4) * 0.006 * uStruggle;
    }
  } else {
    float frontMask = smoothstep(-0.02, 0.35, p.z) * aEdgeFade;
    float breath = sin(uTime * 1.9) * 0.007;
    float jig = uJiggle * sin(uTime * 15.0) * 0.032;
    p.z += breath * frontMask;
    p.y -= jig * frontMask;
    if (uStruggle > 0.05) {
      p += aNorm * sin(uTime * 4.2 + p.y * 8.0 + p.x * 6.0) * 0.005 * uStruggle * frontMask;
    }
  }

  vec3 centered = p - uModelOffset;
  float c = cos(uYaw), s = sin(uYaw);
  vec3 rp = vec3(centered.x * c + centered.z * s, centered.y, -centered.x * s + centered.z * c);
  vec3 rn = normalize(vec3(aNorm.x * c + aNorm.z * s, aNorm.y, -aNorm.x * s + aNorm.z * c));

  vWorldPos = p;
  vNorm = rn;
  vAo = aAo;
  vStretch = aStretch;
  vEdgeFade = aEdgeFade;

  float camZ = 2.75;
  float nearP = 0.35;
  float farP = 7.5;
  float fovScale = 2.25 * uZoom;
  float depth = camZ - rp.z;
  float clipZ = (depth * (farP + nearP) - 2.0 * farP * nearP) / (farP - nearP);
  gl_Position = vec4((rp.x * fovScale) / uAspect, rp.y * fovScale, clipZ, depth);
}
`

const MESH_FRAG = `
precision highp float;

varying vec3 vWorldPos;
varying vec3 vNorm;
varying float vAo;
varying float vStretch;
varying float vEdgeFade;

uniform vec3 uSkinLight;
uniform vec3 uSkinMid;
uniform vec3 uSkinDark;
uniform vec3 uPreyTint;
uniform float uFill;
uniform float uSlurry;
uniform float uAcid;
uniform float uLiqY;
uniform float uShowRibs;
uniform float uTime;
uniform float uPassMode; // 0 = opaque skin, 1 = X-Ray mannequin, 2 = X-Ray shell back, 3 = X-Ray shell front

void main() {
  vec3 bgCol = vec3(0.055, 0.06, 0.088);
  vec3 n = normalize(vNorm);
  if (uPassMode > 1.5 && uPassMode < 2.5) n = -n;
  vec3 v = vec3(0.0, 0.0, 1.0);

  // Studio raking key light (high upper-left) + warm terminator SSS + opposite rim light
  vec3 lKey = normalize(vec3(-0.76, 0.62, 0.34));
  vec3 lRim = normalize(vec3(0.84, -0.18, -0.22));
  vec3 lBounce = normalize(vec3(0.25, -0.85, 0.35));

  float nDotL = dot(n, lKey);
  float diff = clamp(nDotL, 0.0, 1.0);
  float wrapDiff = clamp((nDotL + 0.28) / 1.28, 0.0, 1.0);
  float rimDiff = pow(clamp(dot(n, lRim), 0.0, 1.0), 1.6);
  float bounceDiff = clamp(dot(n, lBounce), 0.0, 1.0);
  float fresnel = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.5);

  if (uPassMode > 0.5 && uPassMode < 1.5) {
    float depthShade = clamp(0.76 + vWorldPos.z * 0.52, 0.52, 1.15);
    vec3 mDark = uPreyTint * vec3(0.32, 0.25, 0.36);
    vec3 mLight = mix(vec3(0.92, 0.78, 0.84), uPreyTint, 0.55);
    vec3 mBase = mix(mDark, mLight, wrapDiff) * mix(0.72, 1.0, vAo);
    mBase += vec3(0.36, 0.28, 0.44) * rimDiff * 0.45 * vAo;
    mBase += vec3(0.18, 0.14, 0.22) * bounceDiff * 0.22;
    mBase *= depthShade;
    mBase += vec3(0.98, 0.90, 0.95) * fresnel * 0.28;
    gl_FragColor = vec4(mBase, 1.0);
    return;
  }

  vec3 valleyTint = mix(uSkinDark * vec3(0.80, 0.62, 0.60), vec3(1.0), vAo);
  vec3 deepShadow = uSkinDark * vec3(0.78, 0.68, 0.68);
  vec3 skin = mix(deepShadow, uSkinMid, smoothstep(0.0, 0.50, wrapDiff));
  skin = mix(skin, uSkinLight, smoothstep(0.36, 0.98, diff) * 0.88);
  float sssBand = exp(-nDotL * nDotL * 7.2) * 0.24;
  skin = mix(skin, uSkinLight * 1.05, vStretch * 0.18);
  vec3 shaded = skin * valleyTint + vec3(0.92, 0.32, 0.24) * sssBand * vAo;
  shaded += uSkinMid * rimDiff * 0.20 * vAo;
  shaded += uSkinDark * bounceDiff * 0.14;

  vec3 halfV = normalize(lKey + v);
  float spec = pow(clamp(dot(n, halfV), 0.0, 1.0), 28.0);
  shaded += vec3(1.0, 0.96, 0.92) * spec * (0.05 + clamp(uFill, 0.0, 1.2) * 0.05 + vStretch * 0.07);
  shaded += uSkinLight * fresnel * 0.08;

  if (uFill > 1.0) {
    shaded += vec3(0.92, 0.22, 0.34) * fresnel * 0.26;
  }

  if (uShowRibs > 0.5 && vWorldPos.z > -0.02) {
    // Sketch-matched costal arch guide showing where the lower ribcage ends (high center sternum, curving down flanks)
    float ribY = 0.44 - 1.75 * vWorldPos.x * vWorldPos.x;
    float dRib = abs(vWorldPos.y - ribY);
    float ribLine = smoothstep(0.022, 0.005, dRib) * smoothstep(-0.02, 0.08, vWorldPos.z) * smoothstep(0.46, 0.34, abs(vWorldPos.x));
    vec3 ribCol = vec3(1.0, 0.24, 0.22);
    if (uPassMode > 1.5) {
      float wave = sin(vWorldPos.x * 10.0 + uTime * 3.0) * 0.014 + cos(vWorldPos.z * 8.0 - uTime * 2.2) * 0.010;
      float liqY = uLiqY + wave;
      float cavityMask = smoothstep(-0.14, 0.14, vWorldPos.z);
      vec3 acidCol = mix(vec3(0.16, 0.84, 0.56), vec3(0.86, 0.62, 0.24), clamp(uSlurry, 0.0, 1.0));
      bool isBack = uPassMode < 2.5;
      if (vWorldPos.y < liqY && cavityMask > 0.05 && (uFill > 0.02 || uAcid > 0.3)) {
        float surf = exp(-abs(vWorldPos.y - liqY) * 28.0);
        vec3 liq = mix(acidCol, shaded, fresnel * 0.35) + vec3(0.68, 0.98, 0.84) * surf * 0.42;
        float baseA = isBack ? 0.07 : (0.09 + fresnel * 0.48);
        float liqA = isBack ? 0.20 : (0.34 + fresnel * 0.28);
        vec3 colOut = mix(mix(shaded, liq, cavityMask), ribCol, ribLine * 0.9);
        float aOut = max(mix(baseA, liqA, cavityMask) * vEdgeFade, ribLine * (isBack ? 0.1 : 0.85));
        gl_FragColor = vec4(colOut, aOut);
      } else {
        vec3 rimCol = mix(shaded, uSkinLight, 0.35);
        vec3 colOut = mix(rimCol, ribCol, ribLine * 0.9);
        float aOut = max((isBack ? 0.07 : (0.09 + fresnel * 0.48)) * vEdgeFade, ribLine * (isBack ? 0.1 : 0.85));
        gl_FragColor = vec4(colOut, aOut);
      }
      return;
    }
    shaded = mix(shaded, ribCol, ribLine * 0.85);
  }

  if (uPassMode > 1.5) {
    float wave = sin(vWorldPos.x * 10.0 + uTime * 3.0) * 0.014 + cos(vWorldPos.z * 8.0 - uTime * 2.2) * 0.010;
    float liqY = uLiqY + wave;
    float cavityMask = smoothstep(-0.14, 0.14, vWorldPos.z);
    vec3 acidCol = mix(vec3(0.16, 0.84, 0.56), vec3(0.86, 0.62, 0.24), clamp(uSlurry, 0.0, 1.0));
    bool isBack = uPassMode < 2.5;
    if (vWorldPos.y < liqY && cavityMask > 0.05 && (uFill > 0.02 || uAcid > 0.3)) {
      float surf = exp(-abs(vWorldPos.y - liqY) * 28.0);
      vec3 liq = mix(acidCol, shaded, fresnel * 0.35) + vec3(0.68, 0.98, 0.84) * surf * 0.42;
      float baseA = isBack ? 0.07 : (0.09 + fresnel * 0.48);
      float liqA = isBack ? 0.20 : (0.34 + fresnel * 0.28);
      gl_FragColor = vec4(mix(shaded, liq, cavityMask), mix(baseA, liqA, cavityMask) * vEdgeFade);
    } else {
      vec3 rimCol = mix(shaded, uSkinLight, 0.35);
      gl_FragColor = vec4(rimCol, (isBack ? 0.07 : (0.09 + fresnel * 0.48)) * vEdgeFade);
    }
    return;
  }

  gl_FragColor = vec4(mix(bgCol, shaded, vEdgeFade), 1.0);
}
`

function hexToRgb01(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return [0.9, 0.72, 0.6]
  const n = parseInt(m[1], 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh)
    return null
  }
  return sh
}

interface GlMesh {
  posBuf: WebGLBuffer
  normBuf: WebGLBuffer
  aoBuf: WebGLBuffer
  stretchBuf: WebGLBuffer
  edgeBuf: WebGLBuffer
  idxBuf: WebGLBuffer
  count: number
}

function uploadMesh(gl: WebGLRenderingContext, data: MeshData): GlMesh | null {
  const posBuf = gl.createBuffer()
  const normBuf = gl.createBuffer()
  const aoBuf = gl.createBuffer()
  const stretchBuf = gl.createBuffer()
  const edgeBuf = gl.createBuffer()
  const idxBuf = gl.createBuffer()
  if (!posBuf || !normBuf || !aoBuf || !stretchBuf || !edgeBuf || !idxBuf) return null
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf)
  gl.bufferData(gl.ARRAY_BUFFER, data.positions, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ARRAY_BUFFER, normBuf)
  gl.bufferData(gl.ARRAY_BUFFER, data.normals, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ARRAY_BUFFER, aoBuf)
  gl.bufferData(gl.ARRAY_BUFFER, data.ao, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ARRAY_BUFFER, stretchBuf)
  gl.bufferData(gl.ARRAY_BUFFER, data.stretch, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ARRAY_BUFFER, edgeBuf)
  gl.bufferData(gl.ARRAY_BUFFER, data.edgeFade, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.indices, gl.STATIC_DRAW)
  return { posBuf, normBuf, aoBuf, stretchBuf, edgeBuf, idxBuf, count: data.indices.length }
}

function deleteGlMesh(gl: WebGLRenderingContext, m: GlMesh | null): void {
  if (!m) return
  gl.deleteBuffer(m.posBuf)
  gl.deleteBuffer(m.normBuf)
  gl.deleteBuffer(m.aoBuf)
  gl.deleteBuffer(m.stretchBuf)
  gl.deleteBuffer(m.edgeBuf)
  gl.deleteBuffer(m.idxBuf)
}

let savedYaw = 0
let savedZoom = 1.0
let lastMode: BellyViewMode = 'front'

/**
 * WebGL Real Sculpted MakeHuman/MPFB2 Midriff + Volume-True Posed Mannequin Belly Renderer:
 * Uses an actual CC0 MakeHuman anatomical midriff mesh with 7 morph targets (`petite`, `athletic`,
 * `muscular`, `soft`, `fat`, `hipsWide`, `pregnant`), blended seamlessly with our posed 3D prey
 * mannequin(s) and 1-ring elastic cloth wrap.
 */
export function renderWebglBelly(
  state: BioState,
  t: BellyTelemetry,
  mode: BellyViewMode,
): HTMLElement | null {
  const wrap = document.createElement('div')
  wrap.className = 'bt2-gfx-box'

  const canvas = document.createElement('canvas')
  canvas.width = 300
  canvas.height = 280
  canvas.style.width = '100%'
  canvas.style.maxWidth = '248px'
  canvas.style.height = 'auto'
  canvas.style.display = 'block'
  canvas.style.margin = '0 auto'
  canvas.style.borderRadius = '12px'
  canvas.style.touchAction = 'pan-y'
  canvas.style.cursor = 'grab'

  const gl = (canvas.getContext('webgl', { antialias: true, alpha: false }) ||
    canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null
  if (!gl) return null

  const vs = compileShader(gl, gl.VERTEX_SHADER, MESH_VERT)
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, MESH_FRAG)
  if (!vs || !fs) return null

  const prog = gl.createProgram()
  if (!prog) return null
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null

  gl.useProgram(prog)
  const aPos = gl.getAttribLocation(prog, 'aPos')
  const aNorm = gl.getAttribLocation(prog, 'aNorm')
  const aAo = gl.getAttribLocation(prog, 'aAo')
  const aStretch = gl.getAttribLocation(prog, 'aStretch')
  const aEdgeFade = gl.getAttribLocation(prog, 'aEdgeFade')

  const u = (name: string) => gl.getUniformLocation(prog, name)
  const locYaw = u('uYaw')
  const locZoom = u('uZoom')
  const locAspect = u('uAspect')
  const locTime = u('uTime')
  const locJiggle = u('uJiggle')
  const locStruggle = u('uStruggle')
  const locModelOffset = u('uModelOffset')
  const locSkinL = u('uSkinLight')
  const locSkinM = u('uSkinMid')
  const locSkinD = u('uSkinDark')
  const locPreyTint = u('uPreyTint')
  const locFill = u('uFill')
  const locSlurry = u('uSlurry')
  const locAcid = u('uAcid')
  const locLiqY = u('uLiqY')
  const locShowRibs = u('uShowRibs')
  const locPass = u('uPassMode')

  let curState = state
  let curTel = t
  let resolvedBuild = resolveBellyBuild(curState.character)
  let predHeight = clamp(curState.character.heightCm || 165, 60, 300)
  let predHipRatio = clamp((curState.character.hipSize || 92) / predHeight / 0.557, 0.78, 1.45)

  let stomachPrey = curState.items.filter((i) => i.organ === 'stomach' && i.type === 'Prey')
  let activePrey = stomachPrey
    .map((item) => ({
      item,
      remL: Math.max(0, item.volume * (1 - clamp(item.progress / 100, 0, 1))),
    }))
    .filter((entry) => entry.remL >= 0.4)
    .slice(0, 3)

  let refL = Math.max(45, curTel.capacityL * 0.85)
  let fillFrac = clamp(curTel.fillPct / 100, 0, 1.45)

  let mannequinDraws: { mesh: GlMesh; tint: [number, number, number] }[] = []
  let bellyGl: GlMesh | null = null
  let maxStruggle = 0
  let modelOffset: V3 = [0, 0, 0]
  let autoZoom = 1.0
  let liqYWorld = -0.2

  const rebuildMeshes = (): boolean => {
    for (const md of mannequinDraws) deleteGlMesh(gl, md.mesh)
    deleteGlMesh(gl, bellyGl)
    mannequinDraws = []
    bellyGl = null

    let totalPreySolidL = 0
    let weightedProgSum = 0
    maxStruggle = 0
    for (const { item, remL } of activePrey) {
      totalPreySolidL += remL
      weightedProgSum += clamp(item.progress / 100, 0, 1) * remL
      if (item.lifeState !== 'dead' && !item.sleeping && !item.hold) {
        maxStruggle = Math.max(maxStruggle, clamp(0.25 + item.struggleRate / 18, 0.2, 1))
      }
    }

    const preyProg = totalPreySolidL > 0 ? weightedProgSum / totalPreySolidL : 1
    const nonPreySolidL = Math.max(0, curTel.solidL - totalPreySolidL)
    const liquidPoolL = Math.max(0, curTel.slurryL + nonPreySolidL)
    const gasDomeL = Math.max(0, curTel.gasL + curTel.airL)
    const nonPreyL = liquidPoolL + gasDomeL

    const volBreakdown: VolumeBreakdown = {
      totalFrac: clamp(curTel.totalBellyL / refL, 0, 1.5),
      liquidFrac: clamp(liquidPoolL / refL, 0, 1.45),
      gasFrac: clamp(gasDomeL / refL, 0, 1.2),
      nonPreyFrac: clamp(nonPreyL / refL, 0, 1.5),
      preyProg,
      slurryRatio: clamp(curTel.slurryRatio, 0, 1),
    }

    // Compute calibrated tier fit across all belly sizes & separate Face Out / Face In pitch curves
    const hasPrey = activePrey.length > 0 && preyProg < 0.96
    const tierFit = sampleTierFit(curTel.fillPct)
    const effectiveBloat = (hasPrey ? tierFit.bloat : 1.0) * liveTune.bloatMult
    const { fullW, hugeW } = computeTeardropWeights(volBreakdown, hasPrey, effectiveBloat)

    const preyPositionArrays: Float32Array[] = []
    // Calibrated prey scale (1.14 * 1.08 ≈ 1.231× for a 58L adult mannequin)
    const scales = activePrey.map((e) =>
      clamp(Math.cbrt(e.remL / 58) * 1.231 * liveTune.scaleMult, 0.28, 2.35),
    )
    const avgScale = scales.length ? scales.reduce((a, b) => a + b, 0) / scales.length : 1

    const cavityZ = 0.2 + fullW * 0.24 + hugeW * 0.62
    const cavityY = -0.04 - fullW * 0.05 - hugeW * 0.22

    activePrey.forEach((entry, idx) => {
      const { item } = entry
      const sc = scales[idx]

      const baseZ = cavityZ + tierFit.z + liveTune.zOffset
      const depthShift = ((item.depthPct ?? 50) - 50) / 340
      const depthY = cavityY + tierFit.y + clamp(depthShift, -0.14, 0.14) + liveTune.yOffset
      let offset: V3 = [0, depthY, baseZ]
      if (activePrey.length === 2) {
        const spreadX = 0.22 * avgScale
        offset = [idx === 0 ? -spreadX : spreadX, depthY, baseZ + (idx === 0 ? 0.04 : -0.03)]
      } else if (activePrey.length >= 3) {
        const spreadX = 0.25 * avgScale
        if (idx === 0) offset = [0, depthY + 0.09 * avgScale, baseZ + 0.06]
        else if (idx === 1) offset = [-spreadX, depthY - 0.05 * avgScale, baseZ - 0.03]
        else offset = [spreadX, depthY - 0.05 * avgScale, baseZ - 0.03]
      }

      const poseName = resolveMannequinPose(item.posture)
      const basePitch = poseName === 'sprawled' ? tierFit.pitchIn : tierFit.pitchOut
      const profile = buildPreyBodyProfile(item)
      const mData = buildRealMannequinMesh(item.posture, sc, offset, profile, basePitch)
      preyPositionArrays.push(mData.positions)
      const mGl = uploadMesh(gl, mData)
      if (mGl) {
        const pPal = resolveSkinPalette(item.skinTone ?? 'light', item.skinCustomHex)
        mannequinDraws.push({ mesh: mGl, tint: hexToRgb01(pPal[1]) })
      }
    })

    const effectiveTune: BellyTune = { ...liveTune, bloatMult: effectiveBloat }
    const bellyMeshData = buildRealMidriffMesh(volBreakdown, preyPositionArrays, resolvedBuild, predHipRatio, effectiveTune)

    // Auto-center & auto-frame camera smoothly as huge teardrop bellies expand forward & downward!
    let minX = 1e9, maxX = -1e9
    let minY = 1e9, maxY = -1e9
    let minZ = 1e9, maxZ = -1e9
    const bp = bellyMeshData.positions
    for (let i = 0; i < bp.length; i += 3) {
      const x = bp[i], y = bp[i + 1], z = bp[i + 2]
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
      if (z < minZ) minZ = z
      if (z > maxZ) maxZ = z
    }
    modelOffset = [0, (minY + maxY) * 0.5, (minZ + maxZ) * 0.42]
    const span = Math.max(maxX - minX, maxY - minY, maxZ - minZ)
    autoZoom = clamp(1.18 / Math.max(1.05, span), 0.58, 1.04)

    // Pool acid/slurry naturally from the ACTUAL bottom of the hanging belly up to the costal arch (not up to shoulders!)
    const abdTopY = Math.min(maxY, 0.52)
    const liqFrac = clamp((curState.acid / 100) * 0.34 + clamp(fillFrac, 0, 1.1) * 0.46, 0.08, 0.86)
    liqYWorld = minY + (abdTopY - minY) * (0.14 + liqFrac * 0.68)

    bellyGl = uploadMesh(gl, bellyMeshData)
    return bellyGl !== null
  }

  if (!rebuildMeshes()) return null

  let palette = resolveSkinPalette(curState.character.skinTone ?? 'light', curState.character.skinCustomHex)
  let skinL = hexToRgb01(palette[0])
  let skinM = hexToRgb01(palette[1])
  let skinD = hexToRgb01(palette[3])

  let targetYaw = savedYaw
  if (mode !== lastMode) {
    if (mode === 'front') targetYaw = 0
    else if (mode === 'side') targetYaw = 1.18
    lastMode = mode
  }
  let curYaw = savedYaw
  let targetZoom = savedZoom
  let curZoom = savedZoom
  let jiggle = 0
  let moved = false
  let lastX = 0
  let pinchDist0 = 0
  let pinchZoom0 = 1
  const pointers = new Map<number, { x: number; y: number }>()

  const getPinchDist = (): number => {
    const pts = Array.from(pointers.values())
    if (pts.length < 2) return 0
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
  }

  canvas.addEventListener('pointerdown', (e) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    canvas.setPointerCapture(e.pointerId)
    if (pointers.size === 1) {
      moved = false
      lastX = e.clientX
      canvas.style.cursor = 'grabbing'
    } else if (pointers.size === 2) {
      moved = true
      pinchDist0 = getPinchDist()
      pinchZoom0 = targetZoom
    }
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.size >= 2) {
      const d = getPinchDist()
      if (pinchDist0 > 10 && d > 10) {
        targetZoom = clamp(pinchZoom0 * (d / pinchDist0), 0.55, 2.25)
        curZoom = targetZoom
        savedZoom = curZoom
      }
      return
    }
    const dx = e.clientX - lastX
    if (Math.abs(dx) > 3) moved = true
    lastX = e.clientX
    targetYaw = clamp(targetYaw + dx * 0.012, -1.65, 1.65)
    curYaw = targetYaw
    savedYaw = curYaw
  })
  const endPointer = (e: PointerEvent) => {
    if (!pointers.has(e.pointerId)) return
    pointers.delete(e.pointerId)
    if (pointers.size === 1) {
      const rem = Array.from(pointers.values())[0]
      lastX = rem.x
    } else if (pointers.size === 0) {
      canvas.style.cursor = 'grab'
      if (!moved) jiggle = 1.0
    }
  }
  canvas.addEventListener('pointerup', endPointer)
  canvas.addEventListener('pointercancel', endPointer)
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      const factor = e.deltaY < 0 ? 1.1 : 1 / 1.1
      targetZoom = clamp(targetZoom * factor, 0.55, 2.25)
      savedZoom = targetZoom
    },
    { passive: false },
  )

  const buildLabel = resolvedBuild.charAt(0).toUpperCase() + resolvedBuild.slice(1)
  const hint = document.createElement('div')
  hint.className = 'bt2-empty'
  hint.style.textAlign = 'center'
  hint.style.marginTop = '4px'
  hint.textContent = `3D Midriff (${buildLabel}) · Drag to rotate · Pinch/scroll to zoom`

  const fsBtn = document.createElement('button')
  fsBtn.type = 'button'
  fsBtn.className = 'bt2-btn icon'
  fsBtn.textContent = '⛶'
  fsBtn.title = 'Fullscreen 3D View'
  fsBtn.style.cssText =
    'position:absolute;top:8px;right:8px;z-index:2;background:rgba(12,14,22,0.72);backdrop-filter:blur(6px);'

  let isFullscreen = false
  let fsOverlay: HTMLDivElement | null = null
  let curMode: BellyViewMode = mode

  const stage = document.createElement('div')
  stage.className = 'bt2-stage'
  stage.style.position = 'relative'
  stage.append(canvas, fsBtn)
  wrap.append(stage, hint)

  const exitFullscreen = () => {
    if (!isFullscreen) return
    isFullscreen = false
    canvas.width = 300
    canvas.height = 280
    canvas.style.maxWidth = '248px'
    canvas.style.width = '100%'
    canvas.style.height = 'auto'
    canvas.style.borderRadius = '12px'
    canvas.style.touchAction = 'pan-y'
    stage.prepend(canvas)
    fsOverlay?.remove()
    fsOverlay = null
  }

  fsBtn.addEventListener('click', (e) => {
    e.stopPropagation()
    if (isFullscreen) {
      exitFullscreen()
      return
    }
    isFullscreen = true
    const overlay = document.createElement('div')
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:999999;background:rgba(9,11,18,0.97);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px;gap:8px;overflow-y:auto;'

    const topBar = document.createElement('div')
    topBar.style.cssText =
      'width:100%;max-width:480px;display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;'

    const modeBar = document.createElement('div')
    modeBar.style.cssText = 'display:flex;gap:5px;align-items:center;'
    const makeModeBtn = (m: BellyViewMode, label: string) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = `bt2-btn${curMode === m ? ' primary' : ''}`
      b.textContent = label
      b.addEventListener('click', () => {
        curMode = m
        if (m === 'front') targetYaw = 0
        else if (m === 'side') targetYaw = 1.18
        for (const child of Array.from(modeBar.children)) {
          child.classList.toggle('primary', child === b)
        }
      })
      return b
    }
    modeBar.append(makeModeBtn('front', 'Front'), makeModeBtn('side', 'Side'), makeModeBtn('xray', 'X-Ray'))

    const rightControls = document.createElement('div')
    rightControls.style.cssText = 'display:flex;gap:5px;align-items:center;'

    const zoomOutBtn = document.createElement('button')
    zoomOutBtn.type = 'button'
    zoomOutBtn.className = 'bt2-btn'
    zoomOutBtn.textContent = '−'
    zoomOutBtn.title = 'Zoom Out'
    zoomOutBtn.addEventListener('click', () => {
      targetZoom = clamp(targetZoom / 1.18, 0.55, 2.25)
      savedZoom = targetZoom
    })

    const zoomInBtn = document.createElement('button')
    zoomInBtn.type = 'button'
    zoomInBtn.className = 'bt2-btn'
    zoomInBtn.textContent = '+'
    zoomInBtn.title = 'Zoom In'
    zoomInBtn.addEventListener('click', () => {
      targetZoom = clamp(targetZoom * 1.18, 0.55, 2.25)
      savedZoom = targetZoom
    })

    let showTuner = activePrey.length > 0
    const tuneToggle = document.createElement('button')
    tuneToggle.type = 'button'
    tuneToggle.className = `bt2-btn${showTuner ? ' primary' : ''}`
    tuneToggle.textContent = '⚙ Tune'

    const closeFs = document.createElement('button')
    closeFs.type = 'button'
    closeFs.className = 'bt2-btn'
    closeFs.textContent = '✕'
    closeFs.title = 'Close Fullscreen'
    closeFs.addEventListener('click', exitFullscreen)

    rightControls.append(zoomOutBtn, zoomInBtn, tuneToggle, closeFs)
    topBar.append(modeBar, rightControls)

    const sizeCanvas = () => {
      const reserveH = showTuner ? 275 : 120
      const maxH = Math.max(220, Math.floor(window.innerHeight - reserveH))
      const maxW = Math.min(Math.floor(window.innerWidth - 24), 500)
      const wPx = Math.min(maxW, Math.floor(maxH / 1.05))
      const hPx = Math.floor(wPx * 1.05)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(wPx * dpr)
      canvas.height = Math.round(hPx * dpr)
      canvas.style.maxWidth = `${wPx}px`
      canvas.style.width = `${wPx}px`
      canvas.style.height = `${hPx}px`
      canvas.style.borderRadius = '14px'
      canvas.style.touchAction = 'none'
    }
    sizeCanvas()

    // Live 3D Calibration Panel (updates WebGL belly & mannequin in real time!)
    const tunerBox = document.createElement('div')
    tunerBox.style.cssText =
      'width:100%;max-width:460px;background:rgba(20,24,36,0.92);border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:6px;font-size:11px;color:rgba(255,255,255,0.85);'
    tunerBox.style.display = showTuner ? 'flex' : 'none'

    const readout = document.createElement('div')
    readout.style.cssText =
      'font-family:monospace;font-size:11px;color:#a5b4fc;background:rgba(0,0,0,0.35);padding:5px 8px;border-radius:6px;display:flex;align-items:center;justify-content:space-between;gap:6px;'
    const readoutText = document.createElement('span')
    const formatTune = () =>
      `scale=${liveTune.scaleMult.toFixed(2)} z=${liveTune.zOffset >= 0 ? '+' : ''}${liveTune.zOffset.toFixed(2)} y=${liveTune.yOffset >= 0 ? '+' : ''}${liveTune.yOffset.toFixed(2)} pitch=${liveTune.pitchDeg >= 0 ? '+' : ''}${Math.round(liveTune.pitchDeg)}° bloat=${liveTune.bloatMult.toFixed(2)} pad=${liveTune.skinPad.toFixed(3)}`
    readoutText.textContent = formatTune()

    const motionBtn = document.createElement('button')
    motionBtn.type = 'button'
    motionBtn.className = `bt2-btn${liveTune.freezeMotion ? ' primary' : ''}`
    motionBtn.style.cssText = 'padding:2px 7px;font-size:10px;'
    motionBtn.textContent = liveTune.freezeMotion ? '▶ Motion' : '⏸ Still'
    motionBtn.title = 'Toggle breathing, struggle & jiggle motion'
    motionBtn.addEventListener('click', () => {
      liveTune.freezeMotion = !liveTune.freezeMotion
      motionBtn.classList.toggle('primary', liveTune.freezeMotion)
      motionBtn.textContent = liveTune.freezeMotion ? '▶ Motion' : '⏸ Still'
      if (liveTune.freezeMotion) jiggle = 0
    })

    const ribsBtn = document.createElement('button')
    ribsBtn.type = 'button'
    ribsBtn.className = `bt2-btn${liveTune.showRibs ? ' primary' : ''}`
    ribsBtn.style.cssText = 'padding:2px 7px;font-size:10px;'
    ribsBtn.textContent = 'Ribs'
    ribsBtn.title = 'Show lower ribcage / costal-arch guide line'
    ribsBtn.addEventListener('click', () => {
      liveTune.showRibs = !liveTune.showRibs
      ribsBtn.classList.toggle('primary', liveTune.showRibs)
    })

    const poseLabel = () =>
      liveTune.poseOverride === 'curled'
        ? 'Out'
        : liveTune.poseOverride === 'sprawled'
          ? 'In'
          : 'Auto'
    const poseBtn = document.createElement('button')
    poseBtn.type = 'button'
    poseBtn.className = `bt2-btn${liveTune.poseOverride !== 'auto' ? ' primary' : ''}`
    poseBtn.style.cssText = 'padding:2px 7px;font-size:10px;'
    poseBtn.textContent = `Face: ${poseLabel()}`
    poseBtn.title = 'Switch fetal pose facing out / facing in'
    poseBtn.addEventListener('click', () => {
      liveTune.poseOverride =
        liveTune.poseOverride === 'auto'
          ? 'curled'
          : liveTune.poseOverride === 'curled'
            ? 'sprawled'
            : 'auto'
      poseBtn.textContent = `Face: ${poseLabel()}`
      poseBtn.classList.toggle('primary', liveTune.poseOverride !== 'auto')
      rebuildMeshes()
    })

    const copyBtn = document.createElement('button')
    copyBtn.type = 'button'
    copyBtn.className = 'bt2-btn'
    copyBtn.style.cssText = 'padding:2px 7px;font-size:10px;'
    copyBtn.textContent = 'Copy'
    copyBtn.addEventListener('click', () => {
      const txt = formatTune()
      navigator.clipboard?.writeText(txt).catch(() => {})
      copyBtn.textContent = 'Copied!'
      setTimeout(() => {
        copyBtn.textContent = 'Copy'
      }, 1200)
    })

    const resetBtn = document.createElement('button')
    resetBtn.type = 'button'
    resetBtn.className = 'bt2-btn'
    resetBtn.style.cssText = 'padding:2px 7px;font-size:10px;'
    resetBtn.textContent = 'Reset'

    const quickRow = document.createElement('div')
    quickRow.style.cssText = 'display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end;'
    quickRow.append(poseBtn, ribsBtn, motionBtn, copyBtn, resetBtn)
    readout.style.flexDirection = 'column'
    readout.style.alignItems = 'stretch'
    readout.append(readoutText, quickRow)

    type NumericTuneKey = 'scaleMult' | 'zOffset' | 'yOffset' | 'pitchDeg' | 'bloatMult' | 'skinPad'
    const sliderRefs: { input: HTMLInputElement; valEl: HTMLSpanElement; key: NumericTuneKey; fmt: (v: number) => string }[] = []

    const addSlider = (
      label: string,
      key: NumericTuneKey,
      min: number,
      max: number,
      step: number,
      fmt: (v: number) => string,
    ) => {
      const row = document.createElement('div')
      row.style.cssText = 'display:grid;grid-template-columns:88px 1fr 48px;align-items:center;gap:8px;'
      const lbl = document.createElement('span')
      lbl.textContent = label
      const inp = document.createElement('input')
      inp.type = 'range'
      inp.min = String(min)
      inp.max = String(max)
      inp.step = String(step)
      inp.value = String(liveTune[key])
      inp.style.width = '100%'
      const valEl = document.createElement('span')
      valEl.style.cssText = 'text-align:right;font-family:monospace;color:#cbd5e1;'
      valEl.textContent = fmt(liveTune[key])
      inp.addEventListener('input', () => {
        const v = Number(inp.value)
        liveTune[key] = v
        valEl.textContent = fmt(v)
        readoutText.textContent = formatTune()
        rebuildMeshes()
      })
      row.append(lbl, inp, valEl)
      tunerBox.append(row)
      sliderRefs.push({ input: inp, valEl, key, fmt })
    }

    addSlider('Prey Scale', 'scaleMult', 0.5, 1.85, 0.02, (v) => `${v.toFixed(2)}×`)
    addSlider('Forward Z', 'zOffset', -0.25, 0.55, 0.01, (v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}`)
    addSlider('Vertical Y', 'yOffset', -0.35, 0.35, 0.01, (v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}`)
    addSlider('Tilt (Fwd)', 'pitchDeg', -60, 60, 1, (v) => `${v >= 0 ? '+' : ''}${Math.round(v)}°`)
    addSlider('Base Bloat', 'bloatMult', 0.0, 1.6, 0.02, (v) => `${v.toFixed(2)}×`)
    addSlider('Skin Hug', 'skinPad', 0.005, 0.1, 0.002, (v) => v.toFixed(3))
    tunerBox.append(readout)

    resetBtn.addEventListener('click', () => {
      Object.assign(liveTune, DEFAULT_TUNE)
      targetZoom = 1.0
      savedZoom = 1.0
      motionBtn.classList.remove('primary')
      motionBtn.textContent = '⏸ Still'
      ribsBtn.classList.remove('primary')
      poseBtn.classList.remove('primary')
      poseBtn.textContent = 'Face: Auto'
      for (const s of sliderRefs) {
        s.input.value = String(liveTune[s.key])
        s.valEl.textContent = s.fmt(liveTune[s.key])
      }
      readoutText.textContent = formatTune()
      rebuildMeshes()
    })

    tuneToggle.addEventListener('click', () => {
      showTuner = !showTuner
      tuneToggle.classList.toggle('primary', showTuner)
      tunerBox.style.display = showTuner ? 'flex' : 'none'
      sizeCanvas()
    })

    const fsHint = document.createElement('div')
    fsHint.style.cssText = 'font-size:11px;color:rgba(255,255,255,0.58);text-align:center;'
    fsHint.textContent = `${t.sizeLabel} (${Math.round(t.fillPct)}%) · ${buildLabel} build · Drag to rotate · Pinch/scroll to zoom`

    overlay.append(topBar, canvas, tunerBox, fsHint)
    document.body.append(overlay)
    fsOverlay = overlay
  })

  const drawMesh = (m: GlMesh) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, m.posBuf)
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, m.normBuf)
    gl.enableVertexAttribArray(aNorm)
    gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, m.aoBuf)
    gl.enableVertexAttribArray(aAo)
    gl.vertexAttribPointer(aAo, 1, gl.FLOAT, false, 0, 0)
    if (aStretch >= 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, m.stretchBuf)
      gl.enableVertexAttribArray(aStretch)
      gl.vertexAttribPointer(aStretch, 1, gl.FLOAT, false, 0, 0)
    }
    if (aEdgeFade >= 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, m.edgeBuf)
      gl.enableVertexAttribArray(aEdgeFade)
      gl.vertexAttribPointer(aEdgeFade, 1, gl.FLOAT, false, 0, 0)
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.idxBuf)
    gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0)
  }

  const startMs = performance.now()
  let rafId = 0

  const frame = (now: number) => {
    if (!canvas.isConnected) {
      cancelAnimationFrame(rafId)
      return
    }
    const sec = (now - startMs) / 1000
    curYaw += (targetYaw - curYaw) * 0.14
    savedYaw = curYaw
    curZoom += (targetZoom - curZoom) * 0.18
    savedZoom = curZoom
    jiggle *= 0.92
    if (jiggle < 0.005) jiggle = 0

    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0.055, 0.06, 0.088, 1.0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.DEPTH_TEST)
    gl.depthFunc(gl.LESS)
    gl.enable(gl.CULL_FACE)

    gl.uniform1f(locYaw, curYaw)
    gl.uniform1f(locZoom, curZoom * autoZoom)
    gl.uniform1f(locAspect, canvas.width / Math.max(1, canvas.height))
    gl.uniform1f(locTime, liveTune.freezeMotion ? 0 : sec)
    gl.uniform1f(locJiggle, liveTune.freezeMotion ? 0 : jiggle)
    gl.uniform1f(locStruggle, liveTune.freezeMotion ? 0 : maxStruggle)
    gl.uniform3f(locModelOffset, modelOffset[0], modelOffset[1], modelOffset[2])
    gl.uniform3f(locSkinL, skinL[0], skinL[1], skinL[2])
    gl.uniform3f(locSkinM, skinM[0], skinM[1], skinM[2])
    gl.uniform3f(locSkinD, skinD[0], skinD[1], skinD[2])
    gl.uniform1f(locFill, fillFrac)
    gl.uniform1f(locSlurry, clamp(curTel.slurryRatio, 0, 1))
    gl.uniform1f(locAcid, clamp(curState.acid / 100, 0, 1))
    gl.uniform1f(locLiqY, liqYWorld)
    gl.uniform1f(locShowRibs, liveTune.showRibs ? 1.0 : 0.0)

    if (curMode === 'xray') {
      if (mannequinDraws.length > 0) {
        gl.disable(gl.BLEND)
        gl.depthMask(true)
        gl.cullFace(gl.BACK)
        gl.uniform1f(locPass, 1.0)
        for (const md of mannequinDraws) {
          gl.uniform3f(locPreyTint, md.tint[0], md.tint[1], md.tint[2])
          drawMesh(md.mesh)
        }
      }
      if (bellyGl) {
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
        gl.depthMask(false)
        gl.cullFace(gl.FRONT)
        gl.uniform1f(locPass, 2.0)
        drawMesh(bellyGl)
        gl.cullFace(gl.BACK)
        gl.uniform1f(locPass, 3.0)
        drawMesh(bellyGl)
        gl.depthMask(true)
        gl.disable(gl.BLEND)
      }
    } else if (bellyGl) {
      gl.disable(gl.BLEND)
      gl.depthMask(true)
      gl.cullFace(gl.BACK)
      gl.uniform1f(locPass, 0.0)
      drawMesh(bellyGl)
    }

    rafId = requestAnimationFrame(frame)
  }

  rafId = requestAnimationFrame(frame)

  viewerUpdaters.set(wrap, (nextState: BioState, nextTel: BellyTelemetry) => {
    curState = nextState
    curTel = nextTel
    resolvedBuild = resolveBellyBuild(curState.character)
    predHeight = clamp(curState.character.heightCm || 165, 60, 300)
    predHipRatio = clamp((curState.character.hipSize || 92) / predHeight / 0.557, 0.78, 1.45)
    stomachPrey = curState.items.filter((i) => i.organ === 'stomach' && i.type === 'Prey')
    activePrey = stomachPrey
      .map((item) => ({
        item,
        remL: Math.max(0, item.volume * (1 - clamp(item.progress / 100, 0, 1))),
      }))
      .filter((entry) => entry.remL >= 0.4)
      .slice(0, 3)
    refL = Math.max(45, curTel.capacityL * 0.85)
    fillFrac = clamp(curTel.fillPct / 100, 0, 1.45)
    palette = resolveSkinPalette(curState.character.skinTone ?? 'light', curState.character.skinCustomHex)
    skinL = hexToRgb01(palette[0])
    skinM = hexToRgb01(palette[1])
    skinD = hexToRgb01(palette[3])
    const buildTxt = resolvedBuild.charAt(0).toUpperCase() + resolvedBuild.slice(1)
    hint.textContent = `3D Midriff (${buildTxt}) · Drag to rotate · Pinch/scroll to zoom`
    rebuildMeshes()
  })

  return wrap
}

const viewerUpdaters = new WeakMap<HTMLElement, (state: BioState, t: BellyTelemetry) => void>()

export function updateBellyViewer(el: HTMLElement | null, state: BioState, t: BellyTelemetry): boolean {
  if (!el) return false
  const fn = viewerUpdaters.get(el)
  if (!fn) return false
  fn(state, t)
  return true
}
