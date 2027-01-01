import { clamp, resolveBellyBuild } from '../shared/defaults.ts'
import { resolveSkinPalette } from '../shared/skin-tones.ts'
import type { BellyBuild, BellyTelemetry, BioState, BustShape, OrganItem, PreyPosture } from '../shared/schema'
import type { BellyViewMode } from './gfx'

type V3 = [number, number, number]

interface CapsulePart {
  a: V3
  b: V3
  ra: number
  rb: number
}

interface PreyBodyProfile {
  breastSize: number
  bustShape: BustShape
  hipMult: number
  plushMult: number
  hasPenis: boolean
  penisLengthCm: number
  ballsSize: number
}

interface MidriffSpec {
  baseRx: number
  waistPinch: number
  hipFlare: number
  frontDepth: number
  backDepth: number
  paunch: number
  abDepth: number
  sixPack: number
  vLine: number
  loveHandle: number
  wideNavel: boolean
}

const MIDRIFF_SPECS: Record<Exclude<BellyBuild, 'auto'>, MidriffSpec> = {
  petite: {
    baseRx: 0.30,
    waistPinch: 0.84,
    hipFlare: 1.18,
    frontDepth: 0.165,
    backDepth: 0.16,
    paunch: 0.005,
    abDepth: 0.009,
    sixPack: 0.0,
    vLine: 0.011,
    loveHandle: 0.0,
    wideNavel: false,
  },
  average: {
    baseRx: 0.345,
    waistPinch: 0.85,
    hipFlare: 1.24,
    frontDepth: 0.188,
    backDepth: 0.182,
    paunch: 0.022,
    abDepth: 0.004,
    sixPack: 0.0,
    vLine: 0.004,
    loveHandle: 0.010,
    wideNavel: false,
  },
  athletic: {
    baseRx: 0.335,
    waistPinch: 0.82,
    hipFlare: 1.23,
    frontDepth: 0.18,
    backDepth: 0.175,
    paunch: 0.005,
    abDepth: 0.022,
    sixPack: 0.004,
    vLine: 0.019,
    loveHandle: 0.0,
    wideNavel: false,
  },
  muscular: {
    baseRx: 0.385,
    waistPinch: 0.88,
    hipFlare: 1.13,
    frontDepth: 0.20,
    backDepth: 0.195,
    paunch: 0.0,
    abDepth: 0.030,
    sixPack: 0.017,
    vLine: 0.025,
    loveHandle: 0.0,
    wideNavel: false,
  },
  soft: {
    baseRx: 0.405,
    waistPinch: 0.94,
    hipFlare: 1.31,
    frontDepth: 0.222,
    backDepth: 0.212,
    paunch: 0.068,
    abDepth: 0.0,
    sixPack: 0.0,
    vLine: 0.0,
    loveHandle: 0.032,
    wideNavel: true,
  },
  fat: {
    baseRx: 0.46,
    waistPinch: 1.05,
    hipFlare: 1.35,
    frontDepth: 0.265,
    backDepth: 0.245,
    paunch: 0.142,
    abDepth: 0.0,
    sixPack: 0.0,
    vLine: 0.0,
    loveHandle: 0.062,
    wideNavel: true,
  },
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

/** Signed distance from point p to a tapered 3D capsule segment (a..b with radii ra..rb). */
function distCapsule(p: V3, c: CapsulePart): number {
  const pax = p[0] - c.a[0]
  const pay = p[1] - c.a[1]
  const paz = p[2] - c.a[2]
  const bax = c.b[0] - c.a[0]
  const bay = c.b[1] - c.a[1]
  const baz = c.b[2] - c.a[2]
  const denom = bax * bax + bay * bay + baz * baz
  const h = denom > 1e-6 ? clamp((pax * bax + pay * bay + paz * baz) / denom, 0, 1) : 0
  const dx = pax - bax * h
  const dy = pay - bay * h
  const dz = paz - baz * h
  const r = c.ra + (c.rb - c.ra) * h
  return Math.hypot(dx, dy, dz) - r
}

function smin(a: number, b: number, k: number): number {
  const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1)
  return b * (1 - h) + a * h - k * h * (1 - h)
}

function smax(a: number, b: number, k: number): number {
  return -smin(-a, -b, k)
}

/**
 * Builds a clean, bilaterally symmetrical, anatomically sculpted 3D human mannequin.
 * Strictly aligned vertically (head North +Y or South -Y) and facing forward (+Z) or backward (-Z).
 */
function buildPosedMannequin(
  posture: PreyPosture | undefined,
  scale: number,
  offset: V3,
  profile: PreyBodyProfile,
): CapsulePart[] {
  const p = posture ?? 'curled'
  const parts: CapsulePart[] = []
  const hm = profile.hipMult
  const pm = profile.plushMult
  const waistR = 0.112 * pm
  const chestR = 0.142 * pm
  const pelvR = 0.142 * clamp(0.6 + hm * 0.4, 0.85, 1.35) * pm
  const buttR = 0.115 * hm * clamp(0.75 + pm * 0.25, 0.88, 1.25)
  const buttX = 0.105 * clamp(0.65 + hm * 0.35, 0.88, 1.35)
  const thighR = 0.108 * clamp(0.55 + hm * 0.45, 0.85, 1.38) * pm
  const armR = 0.064 * pm

  const add = (a: V3, b: V3, ra: number, rb = ra) => {
    parts.push({
      a: [a[0] * scale + offset[0], a[1] * scale + offset[1], a[2] * scale + offset[2]],
      b: [b[0] * scale + offset[0], b[1] * scale + offset[1], b[2] * scale + offset[2]],
      ra: ra * scale,
      rb: rb * scale,
    })
  }
  const addMirror = (a: V3, b: V3, ra: number, rb = ra) => {
    add([-a[0], a[1], a[2]], [-b[0], b[1], b[2]], ra, rb)
    add([a[0], a[1], a[2]], [b[0], b[1], b[2]], ra, rb)
  }

  const addBust = (chestCenter: V3, faceSignZ: 1 | -1, upSignY: 1 | -1) => {
    if (profile.breastSize <= 0.35) return
    const bs = profile.breastSize
    const bRad = clamp(0.044 + Math.pow(bs, 0.64) * 0.032, 0.046, 0.175)
    const shape =
      profile.bustShape === 'auto'
        ? bs >= 9
          ? 'pendulous'
          : bs >= 6
            ? 'heavy'
            : bs >= 3
              ? 'natural'
              : 'perky'
        : profile.bustShape
    const droop =
      shape === 'perky' ? 0.012 : shape === 'natural' ? -0.018 : shape === 'heavy' ? -0.042 : -0.068
    const bx = clamp(0.078 + bRad * 0.36, 0.085, 0.16)
    const baseY = chestCenter[1] + upSignY * 0.015
    const tipY = baseY + upSignY * (droop - bRad * 0.18)
    const baseZ = chestCenter[2] + faceSignZ * (chestR * 0.72)
    const tipZ = baseZ + faceSignZ * (bRad * (shape === 'perky' ? 0.95 : 0.82))
    addMirror([bx * 0.9, baseY, baseZ], [bx, tipY, tipZ], bRad * 0.82, bRad)
  }

  const addGroin = (pelvisCenter: V3, faceSignZ: 1 | -1, upSignY: 1 | -1) => {
    if (!profile.hasPenis) return
    const ballR = clamp(0.024 + Math.pow(profile.ballsSize, 0.58) * 0.016, 0.026, 0.115)
    const shaftLen = clamp((profile.penisLengthCm / 165) * 0.72, 0.05, 0.28)
    const shaftR = clamp(0.022 + shaftLen * 0.12, 0.022, 0.058)
    const baseZ = pelvisCenter[2] + faceSignZ * (pelvR * 0.78)
    addMirror(
      [ballR * 0.58, pelvisCenter[1] - upSignY * (0.045 + ballR * 0.35), baseZ + faceSignZ * (ballR * 0.4)],
      [ballR * 0.62, pelvisCenter[1] - upSignY * (0.055 + ballR * 0.45), baseZ + faceSignZ * (ballR * 0.55)],
      ballR * 0.92,
      ballR,
    )
    add(
      [0, pelvisCenter[1] - upSignY * 0.01, baseZ + faceSignZ * 0.02],
      [0, pelvisCenter[1] + upSignY * (shaftLen * 0.72), baseZ + faceSignZ * (shaftLen * 0.65)],
      shaftR,
      shaftR * 0.9,
    )
  }

  if (p === 'inverted') {
    const headTop: V3 = [0, -0.32, 0.11]
    const chin: V3 = [0, -0.22, 0.17]
    const neck: V3 = [0, -0.20, -0.02]
    const chest: V3 = [0, -0.08, -0.09]
    const waist: V3 = [0, 0.12, -0.11]
    const pelvis: V3 = [0, 0.30, -0.02]

    add(headTop, [0, -0.30, 0.06], 0.135, 0.13)
    add(headTop, chin, 0.10, 0.075)
    add(neck, chest, 0.065, chestR * 0.95)
    add(chest, waist, chestR, waistR)
    add(waist, pelvis, waistR, pelvR)
    addMirror([buttX, 0.33, -0.04], [buttX * 0.95, 0.35, -0.01], buttR)
    addMirror([0.15 * pm, -0.11, -0.05], [0.15 * pm, -0.11, -0.05], 0.082 * pm)
    addBust(chest, 1, -1)
    addGroin(pelvis, 1, -1)

    const hip: V3 = [buttX, 0.29, 0.04]
    const knee: V3 = [0.15, -0.03, 0.34]
    const ankle: V3 = [0.10, 0.26, 0.19]
    const toe: V3 = [0.10, 0.33, 0.27]
    addMirror(hip, knee, thighR, 0.082 * pm)
    addMirror(knee, ankle, 0.078 * pm, 0.052)
    addMirror(ankle, toe, 0.052, 0.042)

    const sh: V3 = [0.16 * pm, -0.11, -0.02]
    const el: V3 = [0.22 * pm, 0.06, 0.13]
    const hand: V3 = [0.12, 0.01, 0.29]
    addMirror(sh, el, armR, 0.052 * pm)
    addMirror(el, hand, 0.052 * pm, 0.044)
    return parts
  }

  if (p === 'folded') {
    const headTop: V3 = [0, 0.32, 0.02]
    const chin: V3 = [0, 0.24, 0.09]
    const neck: V3 = [0, 0.22, -0.06]
    const chest: V3 = [0, 0.09, -0.11]
    const waist: V3 = [0, -0.12, -0.12]
    const pelvis: V3 = [0, -0.31, -0.01]

    add(headTop, [0, 0.30, -0.02], 0.135, 0.13)
    add(headTop, chin, 0.10, 0.075)
    add(neck, chest, 0.065, chestR * 0.95)
    add(chest, waist, chestR, waistR)
    add(waist, pelvis, waistR, pelvR)
    addMirror([buttX * 1.1, -0.34, 0.05], [buttX * 1.1, -0.34, 0.05], buttR * 1.08)
    addMirror([0.15 * pm, 0.11, -0.08], [0.15 * pm, 0.11, -0.08], 0.082 * pm)
    addBust(chest, 1, 1)
    addGroin(pelvis, 1, 1)

    const hip: V3 = [buttX * 1.05, -0.30, 0.07]
    const knee: V3 = [0.14, 0.01, 0.19]
    const ankle: V3 = [0.13, 0.31, 0.29]
    const toe: V3 = [0.12, 0.37, 0.19]
    addMirror(hip, knee, thighR, 0.082 * pm)
    addMirror(knee, ankle, 0.078 * pm, 0.052)
    addMirror(ankle, toe, 0.052, 0.042)

    const sh: V3 = [0.16 * pm, 0.10, -0.06]
    const el: V3 = [0.22 * pm, -0.02, 0.11]
    const hand: V3 = [0.14, 0.12, 0.25]
    addMirror(sh, el, armR, 0.052 * pm)
    addMirror(el, hand, 0.052 * pm, 0.044)
    return parts
  }

  if (p === 'crouched' || p === 'upright') {
    const headTop: V3 = [0, 0.36, 0.08]
    const chin: V3 = [0, 0.28, 0.14]
    const neck: V3 = [0, 0.23, -0.01]
    const chest: V3 = [0, 0.09, -0.06]
    const waist: V3 = [0, -0.11, -0.08]
    const pelvis: V3 = [0, -0.29, -0.04]

    add(headTop, [0, 0.34, 0.04], 0.135, 0.13)
    add(headTop, chin, 0.10, 0.075)
    add(neck, chest, 0.065, chestR * 0.95)
    add(chest, waist, chestR, waistR)
    add(waist, pelvis, waistR, pelvR)
    addMirror([buttX, -0.32, -0.07], [buttX, -0.32, -0.07], buttR)
    addMirror([0.15 * pm, 0.12, -0.04], [0.15 * pm, 0.12, -0.04], 0.082 * pm)
    addBust(chest, 1, 1)
    addGroin(pelvis, 1, 1)

    const hip: V3 = [buttX * 1.05, -0.27, 0.02]
    const knee: V3 = [0.23, -0.03, 0.32]
    const ankle: V3 = [0.14, -0.35, 0.13]
    const toe: V3 = [0.16, -0.37, 0.24]
    addMirror(hip, knee, thighR, 0.082 * pm)
    addMirror(knee, ankle, 0.078 * pm, 0.052)
    addMirror(ankle, toe, 0.052, 0.042)

    const sh: V3 = [0.17 * pm, 0.12, -0.02]
    const el: V3 = [0.24 * pm, 0.07, 0.15]
    const hand: V3 = [0.13, 0.18, 0.31]
    addMirror(sh, el, armR, 0.052 * pm)
    addMirror(el, hand, 0.052 * pm, 0.048)
    return parts
  }

  if (p === 'sprawled') {
    const headTop: V3 = [0, 0.35, 0.09]
    const faceIn: V3 = [0, 0.28, 0.01]
    const neck: V3 = [0, 0.23, 0.08]
    const chest: V3 = [0, 0.10, 0.18]
    const waist: V3 = [0, -0.09, 0.15]
    const pelvis: V3 = [0, -0.26, 0.19]

    add(headTop, [0, 0.32, 0.12], 0.135, 0.13)
    add(headTop, faceIn, 0.095, 0.075)
    add(neck, chest, 0.065, chestR * 0.95)
    add(chest, waist, chestR, waistR)
    add(waist, pelvis, waistR, pelvR)
    addMirror([0.16 * pm, 0.13, 0.18], [0.14 * pm, 0.06, 0.20], 0.088 * pm)
    addMirror([buttX * 1.12, -0.29, 0.26], [buttX * 1.05, -0.25, 0.25], buttR * 1.12)
    addBust(chest, -1, 1)
    addGroin(pelvis, -1, 1)

    const hip: V3 = [buttX * 1.05, -0.27, 0.13]
    const knee: V3 = [0.20, -0.10, -0.07]
    const ankle: V3 = [0.15, -0.36, 0.05]
    const toe: V3 = [0.15, -0.40, -0.05]
    addMirror(hip, knee, thighR, 0.08 * pm)
    addMirror(knee, ankle, 0.075 * pm, 0.052)
    addMirror(ankle, toe, 0.05, 0.042)

    const sh: V3 = [0.17 * pm, 0.13, 0.14]
    const el: V3 = [0.23 * pm, -0.01, 0.04]
    const hand: V3 = [0.16, 0.18, -0.05]
    addMirror(sh, el, armR, 0.052 * pm)
    addMirror(el, hand, 0.052 * pm, 0.044)
    return parts
  }

  // Default: CURLED / FETAL — Head North (+Y), facing Forward (+Z)
  const headTop: V3 = [0, 0.32, 0.11]
  const chin: V3 = [0, 0.22, 0.17]
  const neck: V3 = [0, 0.20, -0.02]
  const chest: V3 = [0, 0.08, -0.09]
  const waist: V3 = [0, -0.12, -0.11]
  const pelvis: V3 = [0, -0.30, -0.02]

  add(headTop, [0, 0.30, 0.06], 0.135, 0.13)
  add(headTop, chin, 0.10, 0.075)
  add(neck, chest, 0.065, chestR * 0.95)
  add(chest, waist, chestR, waistR)
  add(waist, pelvis, waistR, pelvR)
  addMirror([buttX, -0.33, -0.04], [buttX * 0.95, -0.35, -0.01], buttR)
  addMirror([0.15 * pm, 0.11, -0.05], [0.15 * pm, 0.11, -0.05], 0.082 * pm)
  addBust(chest, 1, 1)
  addGroin(pelvis, 1, 1)

  const hip: V3 = [buttX, -0.29, 0.04]
  const knee: V3 = [0.15, 0.03, 0.34]
  const ankle: V3 = [0.10, -0.26, 0.19]
  const toe: V3 = [0.10, -0.33, 0.27]
  addMirror(hip, knee, thighR, 0.082 * pm)
  addMirror(knee, ankle, 0.078 * pm, 0.052)
  addMirror(ankle, toe, 0.052, 0.042)

  const sh: V3 = [0.16 * pm, 0.11, -0.02]
  const el: V3 = [0.22 * pm, -0.06, 0.13]
  const hand: V3 = [0.12, -0.01, 0.29]
  addMirror(sh, el, armR, 0.052 * pm)
  addMirror(el, hand, 0.052 * pm, 0.044)
  return parts
}

function evalMannequinDist(p: V3, parts: CapsulePart[], k = 0.046): number {
  let d = 10.0
  for (let i = 0; i < parts.length; i++) {
    const dc = distCapsule(p, parts[i])
    d = i === 0 ? dc : smin(d, dc, k)
  }
  return d
}

function evalMannequinGrad(p: V3, parts: CapsulePart[], k = 0.046): V3 {
  const e = 0.009
  const dx = evalMannequinDist([p[0] + e, p[1], p[2]], parts, k) - evalMannequinDist([p[0] - e, p[1], p[2]], parts, k)
  const dy = evalMannequinDist([p[0], p[1] + e, p[2]], parts, k) - evalMannequinDist([p[0], p[1] - e, p[2]], parts, k)
  const dz = evalMannequinDist([p[0], p[1], p[2] + e], parts, k) - evalMannequinDist([p[0], p[1], p[2] - e], parts, k)
  return vNorm([dx, dy, dz])
}

/** High-precision raycast inward along `dir` from `origin` to find exact outer surface of mannequin SDF. */
function findMannequinHitRadius(origin: V3, dir: V3, parts: CapsulePart[], skinPad: number, blendK: number): number {
  const steps = 44
  const rMax = 1.45
  let rOutside = rMax
  let rInside = -1
  for (let s = steps; s >= 1; s--) {
    const r = (s / steps) * rMax
    const pt: V3 = [origin[0] + dir[0] * r, origin[1] + dir[1] * r, origin[2] + dir[2] * r]
    if (evalMannequinDist(pt, parts, blendK) <= skinPad) {
      rInside = r
      break
    }
    rOutside = r
  }
  if (rInside < 0) return 0
  for (let k = 0; k < 6; k++) {
    const mid = (rInside + rOutside) * 0.5
    const pt: V3 = [origin[0] + dir[0] * mid, origin[1] + dir[1] * mid, origin[2] + dir[2] * mid]
    if (evalMannequinDist(pt, parts, blendK) <= skinPad) {
      rInside = mid
    } else {
      rOutside = mid
    }
  }
  return rOutside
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
 * Generates an anatomically sculpted 3D human midriff (underbust -> hourglass waist -> flaring hips)
 * tailored to the character's build (`petite`, `average`, `athletic`, `muscular`, `soft`, `fat`) and hip ratio!
 * - When empty: renders the real flat/toned/athletic/soft midriff with linea alba, 11-lines, V-line, lumbar arch & navel.
 * - As stomach fills or solid prey is swallowed: the front abdominal wall swells seamlessly OUT of the midriff,
 *   fading flat ab lines taut while draping smoothly over the volume-scaled 3D posed mannequin(s)!
 */
function buildMidriffBellyMesh(
  vol: VolumeBreakdown,
  parts: CapsulePart[],
  build: Exclude<BellyBuild, 'auto'>,
  predHipRatio: number,
): MeshData {
  const segU = 76
  const segV = 60
  const cols = segU + 1
  const rows = segV + 1
  const vCount = cols * rows

  const spec = MIDRIFF_SPECS[build]
  const hipScale = clamp(0.62 + predHipRatio * 0.38, 0.86, 1.28)
  const hipFlare = spec.hipFlare * hipScale

  const hasPrey = parts.length > 0 && vol.preyProg < 0.96
  const tightness = hasPrey
    ? clamp(1 - vol.preyProg * 0.84, 0.14, 1) * clamp(1 - vol.slurryRatio * 0.68, 0.22, 1)
    : 0
  const skinPad = 0.042 + (1 - tightness) * 0.032

  const fluidLin = vol.nonPreyFrac > 0.002 ? Math.cbrt(vol.nonPreyFrac) : 0
  const liqLin = vol.liquidFrac > 0.002 ? Math.cbrt(vol.liquidFrac) : 0
  const gasLin = vol.gasFrac > 0.002 ? Math.cbrt(vol.gasFrac) : 0
  const totalLin = vol.totalFrac > 0.002 ? Math.cbrt(vol.totalFrac) : 0

  // Smoothly stretch flat ab definition away as abdominal distension increases
  const distension = clamp(totalLin * 0.95 + (hasPrey ? 0.55 : 0), 0, 1)
  const reliefFade = clamp(1 - distension * 1.45, 0, 1)

  // Measure mannequin bounding box if prey is present so belly dome fits snugly without fake side-balloons!
  let mOrigin: V3 = [0, -0.05, 0.18]
  let mHalfX = 0
  let mHalfY = 0
  let mMaxZ = 0
  if (hasPrey) {
    let minX = 1e9, maxX = -1e9
    let minY = 1e9, maxY = -1e9
    let minZ = 1e9, maxZ = -1e9
    for (const c of parts) {
      minX = Math.min(minX, c.a[0] - c.ra, c.b[0] - c.rb)
      maxX = Math.max(maxX, c.a[0] + c.ra, c.b[0] + c.rb)
      minY = Math.min(minY, c.a[1] - c.ra, c.b[1] - c.rb)
      maxY = Math.max(maxY, c.a[1] + c.ra, c.b[1] + c.rb)
      minZ = Math.min(minZ, c.a[2] - c.ra, c.b[2] - c.rb)
      maxZ = Math.max(maxZ, c.a[2] + c.ra, c.b[2] + c.rb)
    }
    mOrigin = [(minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5]
    mHalfX = Math.max(0.16, (maxX - minX) * 0.5)
    mHalfY = Math.max(0.20, (maxY - minY) * 0.5)
    mMaxZ = maxZ
  }

  const yTop = 0.60
  const yBot = -0.58

  const verts: V3[] = new Array(vCount)
  const baseMidriffZ = new Float32Array(vCount)
  const swellMasks = new Float32Array(vCount)
  const edgeFade = new Float32Array(vCount)
  const navelAO = new Float32Array(vCount)
  navelAO.fill(1.0)

  // 1. Build sculpted anatomical midriff + seamless abdominal belly expansion
  for (let iv = 0; iv < rows; iv++) {
    const v = iv / segV // 0 (top underbust) -> 1 (bottom hips)
    const t = 1 - 2 * v // +1 (top) -> 0 (mid) -> -1 (bottom)
    const y = yBot + (1 - v) * (yTop - yBot)

    // Smooth vignette fade at the very top/bottom crop edges so no harsh cut shows when rotating
    const ef = smoothstep(0.0, 0.085, v) * smoothstep(1.0, 0.915, v)

    // Hourglass midriff width profile: ribcage -> narrowest waist slightly ABOVE navel (t ≈ +0.16) -> flaring hips!
    const waistBell = Math.exp(-Math.pow((t - 0.16) / 0.52, 2))
    const hipCurve = smoothstep(0.12, -0.82, t)
    const ribFlare = smoothstep(0.45, 0.98, t) * 0.05
    const widthMult = 1.0 - (1.0 - spec.waistPinch) * waistBell + (hipFlare - 1.0) * hipCurve + ribFlare
    const localRx = spec.baseRx * widthMult

    // Natural side profile depths: front ribcage/tummy & back lumbar arch (small of back -> glute flare)
    const lumbarSway = Math.exp(-Math.pow((t - 0.05) / 0.48, 2)) * 0.032
    const gluteCurve = smoothstep(-0.25, -0.95, t) * 0.062
    const upperBackCurve = smoothstep(0.35, 0.95, t) * 0.025
    const localRzBack = spec.backDepth - lumbarSway + gluteCurve + upperBackCurve
    const localRzFront = spec.frontDepth + smoothstep(0.45, 0.95, t) * 0.014 - smoothstep(-0.60, -1.0, t) * 0.02

    for (let iu = 0; iu < cols; iu++) {
      const u = iu / segU
      const theta = u * Math.PI * 2
      const sinT = Math.sin(theta) // -1 left .. +1 right
      const cosT = Math.cos(theta) // +1 front .. -1 back
      const absX = Math.abs(sinT)

      const idx = iv * cols + iu
      edgeFade[idx] = ef

      // Soft squircle cross-section (flat-fronted human abdomen + rounded oblique sides, NOT a cylinder!)
      const squircle = 1 + 0.065 * Math.pow(Math.sin(2 * theta), 2)
      let px = sinT * localRx * squircle
      let py = y
      const rzBase = cosT >= 0 ? localRzFront : localRzBack
      let pz = cosT * rzBase * squircle

      const frontFacing = smoothstep(0.05, 0.68, cosT)
      const backFacing = smoothstep(-0.15, -0.82, cosT)

      // Subtle spinal furrow on the back (-Z)
      if (backFacing > 0.01) {
        const spineGroove = Math.exp(-Math.pow(sinT / 0.13, 2))
        pz += spineGroove * 0.016 * backFacing
      }

      // ── Build-specific anatomical surface sculpting on the front abdomen ──
      if (frontFacing > 0.01) {
        // Gentle flat-front abdominal plane on lean/athletic/muscular builds
        if (spec.paunch < 0.03) {
          pz -= 0.018 * Math.pow(Math.max(0, cosT), 2.5) * reliefFade
        }

        // 1. Central Linea Alba (vertical groove from underbust down to navel)
        if (spec.abDepth > 0) {
          const lineaAlba =
            Math.exp(-Math.pow(sinT / 0.115, 2)) *
            smoothstep(-0.28, 0.06, t) *
            smoothstep(1.02, 0.72, t)
          pz -= spec.abDepth * 0.78 * lineaAlba * frontFacing * reliefFade

          // 2. Twin "11" Lines (Linea Semilunaris) + sculpted Rectus Abdominis bands!
          const edgeX = 0.37 + 0.045 * clamp(t, -0.5, 0.85)
          const elevenLine =
            Math.exp(-Math.pow((absX - edgeX) / 0.092, 2)) *
            smoothstep(-0.60, -0.18, t) *
            smoothstep(0.96, 0.66, t)
          const rectusBand =
            smoothstep(0.045, 0.14, absX) *
            (1 - smoothstep(edgeX - 0.09, edgeX + 0.01, absX)) *
            smoothstep(-0.56, -0.12, t) *
            smoothstep(0.94, 0.64, t)
          pz += (rectusBand * spec.abDepth * 0.62 - elevenLine * spec.abDepth * 1.05) * frontFacing * reliefFade

          // 3. Optional 6-Pack Horizontal Intersections (muscular, faintest hint on athletic)
          if (spec.sixPack > 0) {
            const packLines =
              Math.exp(-Math.pow((t - 0.56) / 0.072, 2)) +
              Math.exp(-Math.pow((t - 0.22) / 0.072, 2)) +
              0.72 * Math.exp(-Math.pow((t + 0.06) / 0.075, 2))
            pz -= packLines * rectusBand * spec.sixPack * frontFacing * reliefFade
          }
        }

        // 4. Lower Pelvic V-Line / Iliac Crest (iconic diagonal athletic hip lines!)
        if (spec.vLine > 0 && t < -0.15 && absX > 0.18 && absX < 0.82) {
          const vTargetT = -0.34 - (0.68 - absX) * 1.38
          const vDist = t - vTargetT
          const vWindow = smoothstep(0.18, 0.30, absX) * smoothstep(0.82, 0.66, absX) * smoothstep(-0.16, -0.36, t)
          const hipRidge = Math.exp(-Math.pow((vDist - 0.075) / 0.075, 2)) * 0.52
          const vCrease = Math.exp(-Math.pow(vDist / 0.062, 2)) * 0.88
          pz += (hipRidge - vCrease) * spec.vLine * vWindow * frontFacing * reliefFade
        }

        // 5. Soft / Fat natural lower paunch, subtle overhang fold & love handles
        if (spec.paunch > 0) {
          const paunchBell = Math.exp(-Math.pow((t + 0.28) / 0.44, 2)) * Math.pow(Math.max(0, cosT), 1.35)
          pz += spec.paunch * paunchBell
          if (spec.paunch > 0.09) {
            // Subtle lower abdominal overhang fold on fat build
            const foldCrease = Math.exp(-Math.pow((t + 0.74) / 0.075, 2)) * Math.pow(Math.max(0, cosT), 1.2)
            pz -= foldCrease * 0.026
            py -= paunchBell * 0.032
          }
        }
      }

      if (spec.loveHandle > 0) {
        const sideMask = Math.pow(absX, 2.2) * Math.exp(-Math.pow((t + 0.12) / 0.46, 2))
        px += Math.sign(sinT) * spec.loveHandle * sideMask
      }

      baseMidriffZ[idx] = pz

      // ── Seamless Abdominal Belly Inflation (emerges out of the midriff while ribs/hips/back stay grounded!) ──
      const vBell = smoothstep(0.95, 0.38, t) * smoothstep(-0.96, -0.42, t)
      const hBell = smoothstep(-0.22, 0.72, cosT)
      const swellMask = vBell * hBell
      swellMasks[idx] = swellMask

      if (swellMask > 0.002 && (hasPrey || fluidLin > 0.01)) {
        // 1. Fluid/gas dome swell (lower-heavy for liquid/slurry, rounder higher for gas)
        const gravY = Math.exp(-Math.pow((t + 0.22 - gasLin * 0.14) / 0.56, 2))
        const fluidZ = fluidLin * (0.36 + liqLin * 0.08) * gravY * Math.pow(Math.max(0, cosT), 0.75)
        const fluidX = fluidLin * 0.13 * vBell * Math.max(0, cosT + 0.35)
        const fluidSagY = -liqLin * 0.085 * vBell * Math.max(0, cosT)

        let targetX = px + Math.sign(sinT) * fluidX * (0.35 + 0.65 * absX)
        let targetY = py + fluidSagY
        let targetZ = pz + fluidZ * hBell

        if (hasPrey) {
          // 2. Snug rounded belly dome fitted to the mannequin's actual 3D bounds (NO fake side-balloons!)
          const domeHalfX = Math.max(localRx, mHalfX * 1.14 + fluidLin * 0.16)
          const domeFrontZ = Math.max(targetZ, mMaxZ * 0.88 + fluidLin * 0.14)
          const domeRadY = Math.max(0.28, mHalfY * 1.06 + fluidLin * 0.14)
          const dyNorm = (py - mOrigin[1]) / domeRadY
          const domeV = clamp(1 - dyNorm * dyNorm, 0, 1)
          const domeProfile = Math.sqrt(domeV)

          const domeZ = mOrigin[2] + (domeFrontZ - mOrigin[2]) * Math.pow(Math.max(0, cosT), 0.72) * domeProfile
          const domeX = sinT * (localRx + (domeHalfX - localRx) * domeProfile * Math.max(0, cosT + 0.25))

          // Blend smoothly from torso frame into snug prey dome
          const domeBlend = clamp(swellMask * 1.25, 0, 1)
          targetX = targetX + (domeX - targetX) * domeBlend
          targetZ = smax(targetZ, targetZ + (domeZ - targetZ) * domeBlend, 0.06)

          // 3. Outward mannequin contour push (knees, head, butt, bust, hands push cleanly through taut skin!)
          if (tightness > 0.06 && cosT > -0.1) {
            const rel: V3 = [targetX - mOrigin[0], targetY - mOrigin[1], targetZ - mOrigin[2]]
            const rBase = vLen(rel)
            if (rBase > 1e-4) {
              const dir: V3 = [rel[0] / rBase, rel[1] / rBase, rel[2] / rBase]
              const rHit = findMannequinHitRadius(mOrigin, dir, parts, skinPad, 0.048)
              if (rHit > 0) {
                const rPush = smax(rBase, rHit, 0.085)
                const rFinal = rBase + (rPush - rBase) * tightness * smoothstep(-0.1, 0.55, cosT) * clamp(vBell * 1.3, 0, 1)
                targetX = mOrigin[0] + dir[0] * rFinal
                targetY = mOrigin[1] + dir[1] * rFinal
                targetZ = mOrigin[2] + dir[2] * rFinal
              }
            }
          }
        }

        px = targetX
        py = targetY
        pz = targetZ
      }

      verts[idx] = [px, py, pz]
    }
  }

  // 2. Thick-skin elastic cloth relaxation ONLY over the inflated belly zone (preserves crisp flat-belly abs!)
  if (hasPrey || fluidLin > 0.08) {
    const relaxPasses = hasPrey ? Math.round(9 + (1 - tightness) * 6) : 3
    const tmp: V3[] = new Array(vCount)
    for (let pass = 0; pass < relaxPasses; pass++) {
      for (let iv = 0; iv < rows; iv++) {
        for (let iu = 0; iu < cols; iu++) {
          const idx = iv * cols + iu
          const w = swellMasks[idx]
          if (iv === 0 || iv === rows - 1 || w < 0.02) {
            tmp[idx] = verts[idx]
            continue
          }
          const iuL = iu === 0 ? segU - 1 : iu - 1
          const iuR = iu === segU ? 1 : iu + 1
          const a = verts[iv * cols + iuL]
          const b = verts[iv * cols + iuR]
          const c = verts[(iv - 1) * cols + iu]
          const d = verts[(iv + 1) * cols + iu]
          const cur = verts[idx]
          const avg: V3 = [
            (a[0] + b[0] + c[0] + d[0]) * 0.25,
            (a[1] + b[1] + c[1] + d[1]) * 0.25,
            (a[2] + b[2] + c[2] + d[2]) * 0.25,
          ]
          const blend = 0.44 * w
          let nx = cur[0] + (avg[0] - cur[0]) * blend
          let ny = cur[1] + (avg[1] - cur[1]) * blend
          let nz = cur[2] + (avg[2] - cur[2]) * blend

          if (hasPrey && tightness > 0.14 && w > 0.15) {
            const dist = evalMannequinDist([nx, ny, nz], parts, 0.048)
            if (dist < skinPad) {
              const g = evalMannequinGrad([nx, ny, nz], parts, 0.048)
              const push = (skinPad - dist) * clamp(tightness * 0.92, 0, 1) * w
              nx += g[0] * push
              ny += g[1] * push
              nz += g[2] * push
            }
          }
          tmp[idx] = [nx, ny, nz]
        }
      }
      for (let i = 0; i < vCount; i++) verts[i] = tmp[i]
    }
  }

  // 3. Crisp anatomical navel (applied AFTER cloth relaxation so it stays clean & sharp like Image 2!)
  const navY = -0.14 - liqLin * 0.06
  const navRx = spec.wideNavel ? 0.028 : 0.017
  const navRy = spec.wideNavel ? 0.022 : 0.036
  for (let i = 0; i < vCount; i++) {
    const pt = verts[i]
    if (pt[2] > 0.06) {
      const nx = pt[0] / navRx
      const ny = (pt[1] - navY) / navRy
      const r2 = nx * nx + ny * ny
      if (r2 < 2.2) {
        const dimple = Math.exp(-r2 * 2.5)
        // Subtle upper navel hood ridge just above the dimple (gives real photo-like navel shadow!)
        const hoodY = (pt[1] - (navY + navRy * 0.85)) / (navRy * 0.55)
        const hood = Math.exp(-(nx * nx * 0.8 + hoodY * hoodY) * 2.0) * 0.0045
        const popOut = vol.totalFrac > 1.05
        pt[2] += (popOut ? dimple * 0.009 : -dimple * 0.016) + hood
        navelAO[i] = popOut ? 1.0 : clamp(1.0 - dimple * 0.42, 0.58, 1.0)
      }
    }
  }

  // 4. Outward CCW triangle indices + smooth vertex normals + valley AO + stretch
  const indices = new Uint16Array(segU * segV * 6)
  let ptr = 0
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * cols + iu
      const b = a + 1
      const c = (iv + 1) * cols + iu
      const d = c + 1
      indices[ptr++] = a
      indices[ptr++] = c
      indices[ptr++] = b
      indices[ptr++] = b
      indices[ptr++] = c
      indices[ptr++] = d
    }
  }

  const positions = new Float32Array(vCount * 3)
  const normals = new Float32Array(vCount * 3)
  const ao = new Float32Array(vCount)
  const stretch = new Float32Array(vCount)

  for (let i = 0; i < vCount; i++) {
    positions[i * 3] = verts[i][0]
    positions[i * 3 + 1] = verts[i][1]
    positions[i * 3 + 2] = verts[i][2]
    const outZ = Math.max(0, verts[i][2] - baseMidriffZ[i])
    stretch[i] = clamp(outZ * 3.2, 0, 1) * swellMasks[i]
  }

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

  // Stitch seam normals cleanly at iu = 0 / iu = segU
  for (let iv = 0; iv < rows; iv++) {
    const i0 = iv * cols
    const i1 = iv * cols + segU
    for (let c = 0; c < 3; c++) {
      const sum = normals[i0 * 3 + c] + normals[i1 * 3 + c]
      normals[i0 * 3 + c] = sum
      normals[i1 * 3 + c] = sum
    }
  }

  for (let iv = 0; iv < rows; iv++) {
    for (let iu = 0; iu < cols; iu++) {
      const idx = iv * cols + iu
      const n = vNorm([normals[idx * 3], normals[idx * 3 + 1], normals[idx * 3 + 2]])
      normals[idx * 3] = n[0]
      normals[idx * 3 + 1] = n[1]
      normals[idx * 3 + 2] = n[2]

      if (iv > 0 && iv < rows - 1) {
        const iuL = iu === 0 ? segU - 1 : iu - 1
        const iuR = iu === segU ? 1 : iu + 1
        const avg: V3 = [
          (verts[iv * cols + iuL][0] + verts[iv * cols + iuR][0] + verts[(iv - 1) * cols + iu][0] + verts[(iv + 1) * cols + iu][0]) * 0.25,
          (verts[iv * cols + iuL][1] + verts[iv * cols + iuR][1] + verts[(iv - 1) * cols + iu][1] + verts[(iv + 1) * cols + iu][1]) * 0.25,
          (verts[iv * cols + iuL][2] + verts[iv * cols + iuR][2] + verts[(iv - 1) * cols + iu][2] + verts[(iv + 1) * cols + iu][2]) * 0.25,
        ]
        const lap = vSub(avg, verts[idx])
        const concavity = Math.max(0, vDot(lap, n))
        ao[idx] = clamp(1.0 - concavity * 42.0, 0.50, 1.0) * navelAO[idx]
      } else {
        ao[idx] = navelAO[idx]
      }
    }
  }

  return { positions, normals, ao, stretch, edgeFade, indices }
}

/** Builds a smooth, outward-wound (CCW) 3D capsule mesh for the posed mannequin(s) inside X-Ray mode. */
function buildMannequinMesh(parts: CapsulePart[]): MeshData {
  const posList: number[] = []
  const normList: number[] = []
  const aoList: number[] = []
  const stretchList: number[] = []
  const edgeList: number[] = []
  const idxList: number[] = []
  const segR = 14
  const segH = 10

  for (const cap of parts) {
    const baseIdx = posList.length / 3
    const axis = vSub(cap.b, cap.a)
    const len = vLen(axis)
    const dir: V3 = len > 1e-4 ? vScale(axis, 1 / len) : [0, 1, 0]
    const ref: V3 = Math.abs(dir[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]
    const t1 = vNorm(vCross(dir, ref))
    const t2 = vNorm(vCross(dir, t1))

    for (let ih = 0; ih <= segH; ih++) {
      const f = ih / segH
      let center: V3
      let ringR: number
      let along: number
      if (f < 0.25) {
        const ang = (f / 0.25) * (Math.PI * 0.5)
        center = vSub(cap.a, vScale(dir, Math.cos(ang) * cap.ra))
        ringR = Math.sin(ang) * cap.ra
        along = -Math.cos(ang)
      } else if (f > 0.75) {
        const ang = ((f - 0.75) / 0.25) * (Math.PI * 0.5)
        center = vAdd(cap.b, vScale(dir, Math.sin(ang) * cap.rb))
        ringR = Math.cos(ang) * cap.rb
        along = Math.sin(ang)
      } else {
        const mid = (f - 0.25) / 0.5
        center = vAdd(cap.a, vScale(axis, mid))
        ringR = cap.ra + (cap.rb - cap.ra) * mid
        along = 0
      }

      for (let ir = 0; ir <= segR; ir++) {
        const th = (ir / segR) * Math.PI * 2
        const c = Math.cos(th)
        const s = Math.sin(th)
        const radDir: V3 = [t1[0] * c + t2[0] * s, t1[1] * c + t2[1] * s, t1[2] * c + t2[2] * s]
        const pt = vAdd(center, vScale(radDir, ringR))
        const n = vNorm(vAdd(radDir, vScale(dir, along)))
        posList.push(pt[0], pt[1], pt[2])
        normList.push(n[0], n[1], n[2])
        aoList.push(0.95)
        stretchList.push(0.0)
        edgeList.push(1.0)
      }
    }

    const stride = segR + 1
    for (let ih = 0; ih < segH; ih++) {
      for (let ir = 0; ir < segR; ir++) {
        const a = baseIdx + ih * stride + ir
        const b = a + 1
        const c = baseIdx + (ih + 1) * stride + ir
        const d = c + 1
        idxList.push(a, b, c, b, d, c)
      }
    }
  }

  return {
    positions: new Float32Array(posList),
    normals: new Float32Array(normList),
    ao: new Float32Array(aoList),
    stretch: new Float32Array(stretchList),
    edgeFade: new Float32Array(edgeList),
    indices: new Uint16Array(idxList),
  }
}

const MESH_VERT = `
attribute vec3 aPos;
attribute vec3 aNorm;
attribute float aAo;
attribute float aStretch;
attribute float aEdgeFade;

uniform float uYaw;
uniform float uAspect;
uniform float uTime;
uniform float uJiggle;
uniform float uStruggle;

varying vec3 vWorldPos;
varying vec3 vNorm;
varying float vAo;
varying float vStretch;
varying float vEdgeFade;

void main() {
  vec3 p = aPos;
  float frontMask = smoothstep(-0.05, 0.35, p.z) * aEdgeFade;
  float breath = sin(uTime * 1.9) * 0.008;
  float jig = uJiggle * sin(uTime * 15.0) * 0.036;
  p.z += breath * frontMask;
  p.y -= jig * frontMask;
  if (uStruggle > 0.05) {
    p += aNorm * sin(uTime * 4.2 + p.y * 8.0 + p.x * 6.0) * 0.0055 * uStruggle * frontMask;
  }

  float c = cos(uYaw), s = sin(uYaw);
  vec3 rp = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
  vec3 rn = normalize(vec3(aNorm.x * c + aNorm.z * s, aNorm.y, -aNorm.x * s + aNorm.z * c));

  vWorldPos = p;
  vNorm = rn;
  vAo = aAo;
  vStretch = aStretch;
  vEdgeFade = aEdgeFade;

  float camZ = 2.42;
  float nearP = 0.5;
  float farP = 6.0;
  float fovScale = 1.95;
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
uniform float uTime;
uniform float uPassMode; // 0 = opaque skin, 1 = X-Ray mannequin, 2 = X-Ray shell back, 3 = X-Ray shell front

void main() {
  vec3 bgCol = vec3(0.055, 0.06, 0.088);
  vec3 n = normalize(vNorm);
  if (uPassMode > 1.5 && uPassMode < 2.5) n = -n;
  vec3 v = vec3(0.0, 0.0, 1.0);

  // Raking high side-top sculptural key light + warm back-rim light
  // makes athletic 11-lines, V-line, navel, and stretched prey bulges pop in crisp 3D relief!
  vec3 lKey = normalize(vec3(-0.80, 0.58, 0.28));
  vec3 lRim = normalize(vec3(0.84, -0.18, -0.22));
  vec3 lBounce = normalize(vec3(0.25, -0.85, 0.35));

  float nDotL = dot(n, lKey);
  float diff = clamp(nDotL, 0.0, 1.0);
  float wrapDiff = clamp((nDotL + 0.24) / 1.24, 0.0, 1.0);
  float rimDiff = pow(clamp(dot(n, lRim), 0.0, 1.0), 1.6);
  float bounceDiff = clamp(dot(n, lBounce), 0.0, 1.0);
  float fresnel = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.5);

  if (uPassMode > 0.5 && uPassMode < 1.5) {
    float depthShade = clamp(0.76 + vWorldPos.z * 0.52, 0.52, 1.15);
    vec3 mDark = uPreyTint * vec3(0.32, 0.25, 0.36);
    vec3 mLight = mix(vec3(0.92, 0.78, 0.84), uPreyTint, 0.55);
    vec3 mBase = mix(mDark, mLight, wrapDiff);
    mBase += vec3(0.36, 0.28, 0.44) * rimDiff * 0.45;
    mBase += vec3(0.18, 0.14, 0.22) * bounceDiff * 0.22;
    mBase *= depthShade;
    mBase += vec3(0.98, 0.90, 0.95) * fresnel * 0.28;
    gl_FragColor = vec4(mBase, 1.0);
    return;
  }

  vec3 valleyTint = mix(uSkinDark * vec3(0.82, 0.66, 0.64), vec3(1.0), vAo);
  vec3 deepShadow = uSkinDark * vec3(0.78, 0.68, 0.68);
  vec3 skin = mix(deepShadow, uSkinMid, smoothstep(0.0, 0.52, wrapDiff));
  skin = mix(skin, uSkinLight, smoothstep(0.36, 0.98, diff) * 0.90);
  float sssBand = exp(-nDotL * nDotL * 7.2) * 0.24;
  skin = mix(skin, uSkinLight * 1.06, vStretch * 0.22);
  vec3 shaded = skin * valleyTint + vec3(0.92, 0.32, 0.24) * sssBand * vAo;
  shaded += uSkinMid * rimDiff * 0.22 * vAo;
  shaded += uSkinDark * bounceDiff * 0.14;

  vec3 halfV = normalize(lKey + v);
  float spec = pow(clamp(dot(n, halfV), 0.0, 1.0), 26.0);
  shaded += vec3(1.0, 0.96, 0.92) * spec * (0.06 + clamp(uFill, 0.0, 1.2) * 0.06 + vStretch * 0.08);
  shaded += uSkinLight * fresnel * 0.09;

  if (uFill > 1.0) {
    shaded += vec3(0.92, 0.22, 0.34) * fresnel * 0.28;
  }

  if (uPassMode > 1.5) {
    float wave = sin(vWorldPos.x * 10.0 + uTime * 3.0) * 0.016 + cos(vWorldPos.z * 8.0 - uTime * 2.2) * 0.012;
    float liqY = mix(-0.48, 0.42, clamp(uAcid * 0.38 + clamp(uFill, 0.0, 1.1) * 0.48, 0.08, 0.90)) + wave;
    vec3 acidCol = mix(vec3(0.16, 0.84, 0.56), vec3(0.86, 0.62, 0.24), clamp(uSlurry, 0.0, 1.0));
    bool isBack = uPassMode < 2.5;
    if (vWorldPos.y < liqY && (uFill > 0.02 || uAcid > 0.3)) {
      float surf = exp(-abs(vWorldPos.y - liqY) * 28.0);
      vec3 liq = mix(acidCol, shaded, fresnel * 0.35) + vec3(0.68, 0.98, 0.84) * surf * 0.42;
      gl_FragColor = vec4(liq, (isBack ? 0.18 : (0.32 + fresnel * 0.28)) * vEdgeFade);
    } else {
      vec3 rimCol = mix(shaded, uSkinLight, 0.35);
      gl_FragColor = vec4(rimCol, (isBack ? 0.07 : (0.09 + fresnel * 0.48)) * vEdgeFade);
    }
    return;
  }

  // Smooth studio crop fade at top underbust and bottom hip edges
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

let savedYaw = 0
let lastMode: BellyViewMode = 'front'

/**
 * WebGL 3D Anatomical Midriff + Volume-True Stretched Belly & Posed Mannequin Renderer:
 * - Renders a real sculpted human midriff (petite, average, athletic, muscular, soft, fat)
 *   with hourglass waist, flaring hips, lumbar arch, linea alba, 11-lines, V-line, and navel.
 * - As stomach contents or posed prey accumulate, the front belly swells seamlessly out of
 *   the midriff while draping over the volume-scaled 3D mannequin(s).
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
  const locAspect = u('uAspect')
  const locTime = u('uTime')
  const locJiggle = u('uJiggle')
  const locStruggle = u('uStruggle')
  const locSkinL = u('uSkinLight')
  const locSkinM = u('uSkinMid')
  const locSkinD = u('uSkinDark')
  const locPreyTint = u('uPreyTint')
  const locFill = u('uFill')
  const locSlurry = u('uSlurry')
  const locAcid = u('uAcid')
  const locPass = u('uPassMode')

  const resolvedBuild = resolveBellyBuild(state.character)
  const predHeight = clamp(state.character.heightCm || 165, 60, 300)
  const predHipRatio = clamp((state.character.hipSize || 92) / predHeight / 0.557, 0.8, 1.4)
  const spec = MIDRIFF_SPECS[resolvedBuild]

  const stomachPrey = state.items.filter((i) => i.organ === 'stomach' && i.type === 'Prey')
  const activePrey = stomachPrey
    .map((item) => ({
      item,
      remL: Math.max(0, item.volume * (1 - clamp(item.progress / 100, 0, 1))),
    }))
    .filter((entry) => entry.remL >= 0.4)
    .slice(0, 3)

  const refL = Math.max(45, t.capacityL * 0.85)
  const fillFrac = clamp(t.fillPct / 100, 0, 1.45)

  const mannequinParts: CapsulePart[] = []
  const mannequinDraws: { mesh: GlMesh; tint: [number, number, number] }[] = []
  let totalPreySolidL = 0
  let weightedProgSum = 0
  let maxStruggle = 0

  const scales = activePrey.map((e) => clamp(Math.cbrt(e.remL / refL) * 0.96, 0.36, 1.24))
  const avgScale = scales.length ? scales.reduce((a, b) => a + b, 0) / scales.length : 1

  activePrey.forEach((entry, idx) => {
    const { item, remL } = entry
    const sc = scales[idx]
    totalPreySolidL += remL
    weightedProgSum += clamp(item.progress / 100, 0, 1) * remL

    if (item.lifeState !== 'dead' && !item.sleeping && !item.hold) {
      maxStruggle = Math.max(maxStruggle, clamp(0.25 + item.struggleRate / 18, 0.2, 1))
    }

    // Seat prey cleanly inside the front abdominal cavity (in front of pred's spine, pushing belly forward!)
    const baseZ = spec.frontDepth * 0.65 + sc * 0.16
    const depthY = -0.05 + ((item.depthPct ?? 50) - 50) / 280
    let offset: V3 = [0, depthY, baseZ]
    if (activePrey.length === 2) {
      const spreadX = 0.18 * avgScale
      offset = [idx === 0 ? -spreadX : spreadX, depthY, baseZ + (idx === 0 ? 0.03 : -0.02)]
    } else if (activePrey.length >= 3) {
      const spreadX = 0.21 * avgScale
      if (idx === 0) offset = [0, depthY + 0.09 * avgScale, baseZ + 0.06]
      else if (idx === 1) offset = [-spreadX, depthY - 0.05 * avgScale, baseZ - 0.02]
      else offset = [spreadX, depthY - 0.05 * avgScale, baseZ - 0.02]
    }

    const profile = buildPreyBodyProfile(item)
    const parts = buildPosedMannequin(item.posture, sc, offset, profile)
    mannequinParts.push(...parts)
    const mGl = uploadMesh(gl, buildMannequinMesh(parts))
    if (mGl) {
      const pPal = resolveSkinPalette(item.skinTone ?? 'light', item.skinCustomHex)
      mannequinDraws.push({ mesh: mGl, tint: hexToRgb01(pPal[1]) })
    }
  })

  const preyProg = totalPreySolidL > 0 ? weightedProgSum / totalPreySolidL : 1
  const nonPreySolidL = Math.max(0, t.solidL - totalPreySolidL)
  const liquidPoolL = Math.max(0, t.slurryL + nonPreySolidL)
  const gasDomeL = Math.max(0, t.gasL + t.airL)
  const nonPreyL = liquidPoolL + gasDomeL

  const volBreakdown: VolumeBreakdown = {
    totalFrac: clamp(t.totalBellyL / refL, 0, 1.5),
    liquidFrac: clamp(liquidPoolL / refL, 0, 1.45),
    gasFrac: clamp(gasDomeL / refL, 0, 1.2),
    nonPreyFrac: clamp(nonPreyL / refL, 0, 1.5),
    preyProg,
    slurryRatio: clamp(t.slurryRatio, 0, 1),
  }

  const bellyMeshData = buildMidriffBellyMesh(volBreakdown, mannequinParts, resolvedBuild, predHipRatio)
  const bellyGl = uploadMesh(gl, bellyMeshData)
  if (!bellyGl) return null

  const palette = resolveSkinPalette(state.character.skinTone ?? 'light', state.character.skinCustomHex)
  const skinL = hexToRgb01(palette[0])
  const skinM = hexToRgb01(palette[1])
  const skinD = hexToRgb01(palette[3])

  let targetYaw = savedYaw
  if (mode !== lastMode) {
    if (mode === 'front') targetYaw = 0
    else if (mode === 'side') targetYaw = 1.18
    lastMode = mode
  }
  let curYaw = savedYaw
  let jiggle = 0
  let dragging = false
  let moved = false
  let lastX = 0

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true
    moved = false
    lastX = e.clientX
    canvas.setPointerCapture(e.pointerId)
    canvas.style.cursor = 'grabbing'
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return
    const dx = e.clientX - lastX
    if (Math.abs(dx) > 3) moved = true
    lastX = e.clientX
    targetYaw = clamp(targetYaw + dx * 0.012, -1.65, 1.65)
    curYaw = targetYaw
    savedYaw = curYaw
  })
  const endDrag = () => {
    if (!dragging) return
    dragging = false
    canvas.style.cursor = 'grab'
    if (!moved) jiggle = 1.0
  }
  canvas.addEventListener('pointerup', endDrag)
  canvas.addEventListener('pointercancel', endDrag)

  const buildLabel = resolvedBuild.charAt(0).toUpperCase() + resolvedBuild.slice(1)
  const hint = document.createElement('div')
  hint.className = 'bt2-empty'
  hint.style.textAlign = 'center'
  hint.style.marginTop = '4px'
  hint.textContent = `3D Midriff (${buildLabel}) · Drag to rotate · Tap to jiggle`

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
      'position:fixed;inset:0;z-index:999999;background:rgba(9,11,18,0.97);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;gap:12px;'

    const topBar = document.createElement('div')
    topBar.style.cssText = 'width:100%;max-width:460px;display:flex;align-items:center;justify-content:space-between;gap:8px;'

    const modeBar = document.createElement('div')
    modeBar.style.cssText = 'display:flex;gap:6px;'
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

    const closeFs = document.createElement('button')
    closeFs.type = 'button'
    closeFs.className = 'bt2-btn'
    closeFs.textContent = '✕ Close'
    closeFs.addEventListener('click', exitFullscreen)

    topBar.append(modeBar, closeFs)

    const sidePx = Math.min(Math.floor(window.innerWidth - 24), Math.floor(window.innerHeight - 130), 540)
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(sidePx * dpr)
    canvas.height = Math.round(sidePx * 1.1 * dpr)
    canvas.style.maxWidth = `${sidePx}px`
    canvas.style.width = `${sidePx}px`
    canvas.style.height = `${Math.round(sidePx * 1.1)}px`
    canvas.style.borderRadius = '16px'

    const fsHint = document.createElement('div')
    fsHint.style.cssText = 'font-size:12px;color:rgba(255,255,255,0.65);text-align:center;'
    fsHint.textContent = `${t.sizeLabel} (${Math.round(t.fillPct)}%) · ${buildLabel} build · Drag to rotate`

    overlay.append(topBar, canvas, fsHint)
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
    jiggle *= 0.92
    if (jiggle < 0.005) jiggle = 0

    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0.055, 0.06, 0.088, 1.0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.DEPTH_TEST)
    gl.depthFunc(gl.LESS)
    gl.enable(gl.CULL_FACE)

    gl.uniform1f(locYaw, curYaw)
    gl.uniform1f(locAspect, canvas.width / Math.max(1, canvas.height))
    gl.uniform1f(locTime, sec)
    gl.uniform1f(locJiggle, jiggle)
    gl.uniform1f(locStruggle, maxStruggle)
    gl.uniform3f(locSkinL, skinL[0], skinL[1], skinL[2])
    gl.uniform3f(locSkinM, skinM[0], skinM[1], skinM[2])
    gl.uniform3f(locSkinD, skinD[0], skinD[1], skinD[2])
    gl.uniform1f(locFill, fillFrac)
    gl.uniform1f(locSlurry, clamp(t.slurryRatio, 0, 1))
    gl.uniform1f(locAcid, clamp(state.acid / 100, 0, 1))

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
    } else {
      gl.disable(gl.BLEND)
      gl.depthMask(true)
      gl.cullFace(gl.BACK)
      gl.uniform1f(locPass, 0.0)
      drawMesh(bellyGl)
    }

    rafId = requestAnimationFrame(frame)
  }

  rafId = requestAnimationFrame(frame)
  return wrap
}
