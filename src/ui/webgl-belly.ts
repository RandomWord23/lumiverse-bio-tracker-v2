import { clamp } from '../shared/defaults.ts'
import { resolveSkinPalette } from '../shared/skin-tones.ts'
import type { BellyTelemetry, BioState, PreyPosture } from '../shared/schema'
import type { BellyViewMode } from './gfx'

type V3 = [number, number, number]

interface CapsulePart {
  a: V3
  b: V3
  ra: number
  rb: number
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
 * Builds a clean, bilaterally symmetrical, joint-connected 3D human mannequin.
 * Every posture is strictly aligned along the vertical axis (head North +Y or South -Y)
 * and faces strictly forward (+Z) or backward (-Z) — NEVER sideways to the left/right!
 */
function buildPosedMannequin(
  posture: PreyPosture | undefined,
  scale: number,
  offset: V3,
): CapsulePart[] {
  const p = posture ?? 'curled'
  const parts: CapsulePart[] = []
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

  if (p === 'inverted') {
    // Head-down fetal: Head South (-Y), Butt North (+Y), facing Forward (+Z)
    const headTop: V3 = [0, -0.37, 0.09]
    const chin: V3 = [0, -0.30, 0.16]
    const neck: V3 = [0, -0.23, -0.02]
    const chest: V3 = [0, -0.10, -0.08]
    const waist: V3 = [0, 0.12, -0.10]
    const pelvis: V3 = [0, 0.31, -0.02]

    add(headTop, [0, -0.34, 0.06], 0.135, 0.13)
    add(headTop, chin, 0.10, 0.075)
    add(neck, chest, 0.065, 0.135)
    add(chest, waist, 0.145, 0.11)
    add(waist, pelvis, 0.11, 0.145)
    addMirror([0.11, 0.34, -0.04], [0.10, 0.36, -0.01], 0.115)
    addMirror([0.14, -0.13, -0.05], [0.14, -0.13, -0.05], 0.082)

    const hip: V3 = [0.11, 0.30, 0.04]
    const knee: V3 = [0.15, -0.04, 0.34]
    const ankle: V3 = [0.10, 0.28, 0.20]
    const toe: V3 = [0.10, 0.35, 0.28]
    addMirror(hip, knee, 0.11, 0.082)
    addMirror(knee, ankle, 0.078, 0.052)
    addMirror(ankle, toe, 0.052, 0.042)

    const sh: V3 = [0.16, -0.13, -0.02]
    const el: V3 = [0.22, 0.05, 0.14]
    const hand: V3 = [0.12, 0.02, 0.30]
    addMirror(sh, el, 0.064, 0.052)
    addMirror(el, hand, 0.052, 0.044)
    return parts
  }

  if (p === 'folded') {
    // Jackknifed: Butt heavy at South (-Y), torso & legs folded vertically North (+Y), facing Forward (+Z)
    const headTop: V3 = [0, 0.39, 0.04]
    const chin: V3 = [0, 0.32, 0.11]
    const neck: V3 = [0, 0.27, -0.03]
    const chest: V3 = [0, 0.13, -0.08]
    const waist: V3 = [0, -0.10, -0.09]
    const pelvis: V3 = [0, -0.32, 0.02]

    add(headTop, [0, 0.36, 0.02], 0.135, 0.13)
    add(headTop, chin, 0.10, 0.075)
    add(neck, chest, 0.065, 0.135)
    add(chest, waist, 0.145, 0.11)
    add(waist, pelvis, 0.11, 0.145)
    addMirror([0.12, -0.35, 0.07], [0.12, -0.35, 0.07], 0.125)
    addMirror([0.14, 0.15, -0.05], [0.14, 0.15, -0.05], 0.08)

    const hip: V3 = [0.12, -0.31, 0.10]
    const knee: V3 = [0.15, 0.03, 0.31]
    const ankle: V3 = [0.13, 0.33, 0.24]
    const toe: V3 = [0.14, 0.41, 0.30]
    addMirror(hip, knee, 0.11, 0.082)
    addMirror(knee, ankle, 0.078, 0.052)
    addMirror(ankle, toe, 0.052, 0.042)

    const sh: V3 = [0.16, 0.14, -0.02]
    const el: V3 = [0.22, 0.02, 0.15]
    const hand: V3 = [0.14, 0.14, 0.29]
    addMirror(sh, el, 0.064, 0.052)
    addMirror(el, hand, 0.052, 0.044)
    return parts
  }

  if (p === 'crouched' || p === 'upright') {
    // Deep squat: Head high at North (+Y), facing Forward (+Z), wide knees & palms pushing front wall
    const headTop: V3 = [0, 0.41, 0.07]
    const chin: V3 = [0, 0.33, 0.13]
    const neck: V3 = [0, 0.26, -0.01]
    const chest: V3 = [0, 0.11, -0.05]
    const waist: V3 = [0, -0.11, -0.07]
    const pelvis: V3 = [0, -0.30, -0.04]

    add(headTop, [0, 0.38, 0.04], 0.135, 0.13)
    add(headTop, chin, 0.10, 0.075)
    add(neck, chest, 0.065, 0.135)
    add(chest, waist, 0.145, 0.11)
    add(waist, pelvis, 0.11, 0.145)
    addMirror([0.11, -0.33, -0.07], [0.11, -0.33, -0.07], 0.115)
    addMirror([0.15, 0.14, -0.03], [0.15, 0.14, -0.03], 0.082)

    const hip: V3 = [0.12, -0.28, 0.02]
    const knee: V3 = [0.24, -0.04, 0.32]
    const ankle: V3 = [0.14, -0.37, 0.13]
    const toe: V3 = [0.16, -0.39, 0.24]
    addMirror(hip, knee, 0.11, 0.082)
    addMirror(knee, ankle, 0.078, 0.052)
    addMirror(ankle, toe, 0.052, 0.042)

    const sh: V3 = [0.17, 0.14, -0.01]
    const el: V3 = [0.24, 0.09, 0.16]
    const hand: V3 = [0.13, 0.20, 0.32]
    addMirror(sh, el, 0.064, 0.052)
    addMirror(el, hand, 0.052, 0.048)
    return parts
  }

  if (p === 'sprawled') {
    // Back-out vertical press: Head North (+Y), facing BACKWARD (-Z) into pred's spine
    // Smooth curved spine, shoulder blades & twin buttocks press cleanly against the front belly wall (+Z)!
    const headTop: V3 = [0, 0.40, 0.08]
    const faceIn: V3 = [0, 0.33, 0.00]
    const neck: V3 = [0, 0.27, 0.07]
    const chest: V3 = [0, 0.12, 0.17]
    const waist: V3 = [0, -0.09, 0.14]
    const pelvis: V3 = [0, -0.27, 0.18]

    add(headTop, [0, 0.36, 0.11], 0.135, 0.13)
    add(headTop, faceIn, 0.095, 0.075)
    add(neck, chest, 0.065, 0.135)
    add(chest, waist, 0.145, 0.11)
    add(waist, pelvis, 0.11, 0.145)
    addMirror([0.16, 0.15, 0.17], [0.14, 0.08, 0.19], 0.088)
    addMirror([0.12, -0.30, 0.25], [0.11, -0.26, 0.24], 0.125)

    const hip: V3 = [0.12, -0.28, 0.14]
    const knee: V3 = [0.21, -0.14, -0.05]
    const ankle: V3 = [0.15, -0.39, 0.04]
    const toe: V3 = [0.15, -0.43, -0.04]
    addMirror(hip, knee, 0.108, 0.08)
    addMirror(knee, ankle, 0.075, 0.052)
    addMirror(ankle, toe, 0.05, 0.042)

    const sh: V3 = [0.17, 0.15, 0.14]
    const el: V3 = [0.23, 0.00, 0.05]
    const hand: V3 = [0.16, 0.20, -0.04]
    addMirror(sh, el, 0.064, 0.052)
    addMirror(el, hand, 0.052, 0.044)
    return parts
  }

  // Default: CURLED / FETAL — Head North (+Y), facing Forward (+Z), strictly bilaterally symmetrical!
  const headTop: V3 = [0, 0.37, 0.09]
  const chin: V3 = [0, 0.29, 0.16]
  const neck: V3 = [0, 0.23, -0.02]
  const chest: V3 = [0, 0.10, -0.08]
  const waist: V3 = [0, -0.12, -0.10]
  const pelvis: V3 = [0, -0.31, -0.02]

  add(headTop, [0, 0.34, 0.06], 0.135, 0.13)
  add(headTop, chin, 0.10, 0.075)
  add(neck, chest, 0.065, 0.135)
  add(chest, waist, 0.145, 0.11)
  add(waist, pelvis, 0.11, 0.145)
  addMirror([0.11, -0.34, -0.04], [0.10, -0.36, -0.01], 0.115)
  addMirror([0.14, 0.13, -0.05], [0.14, 0.13, -0.05], 0.082)

  const hip: V3 = [0.11, -0.30, 0.04]
  const knee: V3 = [0.15, 0.04, 0.34]
  const ankle: V3 = [0.10, -0.28, 0.20]
  const toe: V3 = [0.10, -0.35, 0.28]
  addMirror(hip, knee, 0.11, 0.082)
  addMirror(knee, ankle, 0.078, 0.052)
  addMirror(ankle, toe, 0.052, 0.042)

  const sh: V3 = [0.16, 0.13, -0.02]
  const el: V3 = [0.22, -0.05, 0.14]
  const hand: V3 = [0.12, -0.02, 0.30]
  addMirror(sh, el, 0.064, 0.052)
  addMirror(el, hand, 0.052, 0.044)
  return parts
}

function evalMannequinDist(p: V3, parts: CapsulePart[], k = 0.032): number {
  let d = 10.0
  for (let i = 0; i < parts.length; i++) {
    const dc = distCapsule(p, parts[i])
    d = i === 0 ? dc : smin(d, dc, k)
  }
  return d
}

function evalMannequinGrad(p: V3, parts: CapsulePart[], k = 0.032): V3 {
  const e = 0.008
  const dx = evalMannequinDist([p[0] + e, p[1], p[2]], parts, k) - evalMannequinDist([p[0] - e, p[1], p[2]], parts, k)
  const dy = evalMannequinDist([p[0], p[1] + e, p[2]], parts, k) - evalMannequinDist([p[0], p[1] - e, p[2]], parts, k)
  const dz = evalMannequinDist([p[0], p[1], p[2] + e], parts, k) - evalMannequinDist([p[0], p[1], p[2] - e], parts, k)
  return vNorm([dx, dy, dz])
}

/** High-precision raycast inward along `dir` from `origin` to find exact outer surface of mannequin SDF. */
function findMannequinHitRadius(origin: V3, dir: V3, parts: CapsulePart[], skinPad: number, blendK: number): number {
  const steps = 44
  const rMax = 1.35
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
  indices: Uint16Array
}

interface VolumeBreakdown {
  /** Non-prey liquid + slurry + soft food volume normalized to stomach ref (0..1.5) */
  liquidFrac: number
  /** Gas + air volume normalized to stomach ref (0..1.2) */
  gasFrac: number
  /** Total non-prey contents normalized to stomach ref (0..1.5) */
  nonPreyFrac: number
  /** Weighted digestion softness of solid prey (0 = fresh/firm, 1 = nearly liquefied) */
  preyProg: number
  /** Slurry ratio 0..1 */
  slurryRatio: number
}

/**
 * Generates a volume-true elastic 3D belly skin mesh:
 * - Solid prey is wrapped directly around its actual volume-scaled posed mannequin(s) via a smooth
 *   cocoon envelope + constrained elastic cloth relaxation — ZERO unnatural empty side-ballooning!
 * - Non-prey contents (slurry, liquid, soft food, gas/air) independently inflate the fluid/gas sac
 *   with gravity pooling at the bottom for liquid/slurry and smooth upper rounding for gas.
 */
function buildShrinkWrappedBellyMesh(
  vol: VolumeBreakdown,
  parts: CapsulePart[],
): MeshData {
  const segU = 64
  const segV = 48
  const cols = segU + 1
  const rows = segV + 1
  const vCount = cols * rows

  const hasPrey = parts.length > 0 && vol.preyProg < 0.96
  const tightness = hasPrey
    ? clamp(1 - vol.preyProg * 0.84, 0.14, 1) * clamp(1 - vol.slurryRatio * 0.68, 0.22, 1)
    : 0
  const skinPad = 0.02 + (1 - tightness) * 0.032

  // Compute centroid of mannequin parts so shrink-wrap rays radiate cleanly from inside the body!
  let origin: V3 = [0, -0.02, 0.02]
  if (hasPrey) {
    let sx = 0, sy = 0, sz = 0
    for (const c of parts) {
      sx += (c.a[0] + c.b[0]) * 0.5
      sy += (c.a[1] + c.b[1]) * 0.5
      sz += (c.a[2] + c.b[2]) * 0.5
    }
    origin = [sx / parts.length, sy / parts.length, sz / parts.length]
  }

  // Fluid/gas sac ONLY inflates from non-prey contents (slurry, liquid, food, gas/air) — NEVER double-counting solid prey!
  const fluidLin = vol.nonPreyFrac > 0.002 ? Math.cbrt(vol.nonPreyFrac) : 0
  const liqLin = vol.liquidFrac > 0.002 ? Math.cbrt(vol.liquidFrac) : 0
  const gasLin = vol.gasFrac > 0.002 ? Math.cbrt(vol.gasFrac) : 0

  let sacRx: number
  let sacRy: number
  let sacRzFront: number
  let sacRzBack: number
  let sacCy: number

  if (hasPrey) {
    // Minimal core sac when pure solid prey -> expands naturally only as slurry/liquid/gas accumulates!
    sacRx = 0.15 + fluidLin * 0.44
    sacRy = 0.17 + fluidLin * 0.42
    sacRzFront = 0.12 + fluidLin * 0.44
    sacRzBack = 0.12 + fluidLin * 0.14
    sacCy = origin[1] - liqLin * 0.10 + gasLin * 0.05
  } else {
    // Pure empty / liquid / slurry / gas belly
    sacRx = 0.28 + fluidLin * 0.36
    sacRy = 0.30 + fluidLin * 0.36
    sacRzFront = 0.12 + fluidLin * 0.48
    sacRzBack = 0.14 + fluidLin * 0.12
    sacCy = -0.02 - liqLin * 0.10 + gasLin * 0.04
    origin = [0, sacCy, 0.0]
  }

  const verts: V3[] = new Array(vCount)
  const envRadii = new Float32Array(vCount)
  const frontWeights = new Float32Array(vCount)
  const envelopeK = 0.13 + (1 - tightness) * 0.07

  // 1. Place vertices by combining volume-true non-prey fluid sac + tight mannequin cocoon wrap!
  for (let iv = 0; iv < rows; iv++) {
    const v = iv / segV
    const phi = v * Math.PI
    const sinP = Math.sin(phi)
    const cosP = Math.cos(phi)

    // Gravity pooling: liquid/slurry widens & sags bottom; gas rounds upper dome
    const topShape = 1 - 0.16 * clamp((cosP - 0.15) / 0.85, 0, 1) + gasLin * 0.10 * clamp(cosP, 0, 1)
    const botShape = 1 + (0.08 + liqLin * 0.18) * clamp((-cosP - 0.05) / 0.85, 0, 1)

    for (let iu = 0; iu < cols; iu++) {
      const u = iu / segU
      const theta = u * Math.PI * 2
      const sinT = Math.sin(theta)
      const cosT = Math.cos(theta)

      const dir: V3 = [sinP * sinT, cosP, sinP * cosT]
      const idx = iv * cols + iu
      const fw = clamp((cosT + 0.40) / 0.85, 0, 1)
      frontWeights[idx] = fw

      // Base fluid/gas sac point along this direction
      const rz = cosT >= 0 ? sacRzFront : sacRzBack
      const droop = liqLin * 0.08 * clamp(-cosP, 0, 1) * Math.max(0, cosT)
      const bx = sinP * sinT * sacRx * topShape * botShape
      const by = cosP * sacRy + sacCy
      const bz = sinP * cosT * rz + droop
      const rBase = vLen([bx - origin[0], by - origin[1], bz - origin[2]])

      let finalR = rBase
      let rEnvOut = rBase

      if (hasPrey) {
        const rEnv = findMannequinHitRadius(origin, dir, parts, skinPad * 0.92, envelopeK)
        const rCrisp = findMannequinHitRadius(origin, dir, parts, skinPad, 0.032)
        rEnvOut = rEnv > 0 ? rEnv : rBase

        if (rEnv > 0) {
          // On the front/sides, follow crisp sculpted limbs; in crevices between limbs,
          // cocoon envelope prevents holes while letting tight skin dip organically!
          let rMan = rEnv
          if (rCrisp > 0) {
            const valleyPull = tightness * fw * 0.65
            rMan = rEnv + (rCrisp - rEnv) * valleyPull
          } else {
            // Tiny gap between limbs: slight inward elastic dip, never a cliff
            rMan = rEnv * (1 - 0.08 * tightness * fw)
          }
          // Smoothly flatten back side (-Z) slightly so Side view attaches naturally to torso
          if (cosT < -0.15) {
            const backBlend = clamp((-cosT - 0.15) / 0.65, 0, 1)
            rMan = rMan * (1 - backBlend * 0.18)
          }
          // Smooth union with non-prey fluid/gas sac (ZERO side-ballooning when fluid sac is small!)
          finalR = smax(rMan, rBase, 0.065)
        } else {
          finalR = rBase
        }
      }

      envRadii[idx] = rEnvOut
      verts[idx] = [
        origin[0] + dir[0] * finalR,
        origin[1] + dir[1] * finalR,
        origin[2] + dir[2] * finalR,
      ]
    }
  }

  // 2. Constrained Elastic Cloth Relaxation:
  //    Bridges valleys smoothly like taut elastic skin while mannequin collision keeps knees/head/butt crisp!
  const relaxPasses = hasPrey ? Math.round(6 + (1 - tightness) * 6) : 3
  const tmp: V3[] = new Array(vCount)
  for (let pass = 0; pass < relaxPasses; pass++) {
    for (let iv = 0; iv < rows; iv++) {
      for (let iu = 0; iu < cols; iu++) {
        const idx = iv * cols + iu
        if (iv === 0 || iv === rows - 1) {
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
        let nx = cur[0] + (avg[0] - cur[0]) * 0.42
        let ny = cur[1] + (avg[1] - cur[1]) * 0.42
        let nz = cur[2] + (avg[2] - cur[2]) * 0.42

        if (hasPrey && tightness > 0.12 && frontWeights[idx] > 0.12) {
          const dist = evalMannequinDist([nx, ny, nz], parts, 0.032)
          if (dist < skinPad) {
            const g = evalMannequinGrad([nx, ny, nz], parts, 0.032)
            const push = (skinPad - dist) * clamp(tightness * 1.15, 0, 1) * frontWeights[idx]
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

  // 3. Delicate anatomical navel dimple on front (+Z)
  const navY = origin[1] - 0.10
  for (let i = 0; i < vCount; i++) {
    const pt = verts[i]
    if (pt[2] > origin[2] + 0.08) {
      const nx = pt[0] / 0.02
      const ny = (pt[1] - navY) / 0.036
      const r2 = nx * nx + ny * ny
      if (r2 < 1.5) {
        const fall = Math.exp(-r2 * 2.8)
        pt[2] += vol.nonPreyFrac > 0.9 ? fall * 0.008 : -fall * 0.011
      }
    }
  }

  // 4. Outward CCW triangle indices + smooth vertex normals + valley AO + peak stretch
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
    if (hasPrey) {
      const dCrisp = evalMannequinDist(verts[i], parts, 0.032)
      const nearPeak = clamp(1 - (dCrisp - skinPad) / 0.045, 0, 1)
      const rCur = vLen(vSub(verts[i], origin))
      const convexLift = clamp((rCur - envRadii[i] * 0.95) * 8.0, 0, 1)
      stretch[i] = clamp(nearPeak * convexLift * tightness * frontWeights[i], 0, 1)
    } else {
      stretch[i] = 0
    }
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
        ao[idx] = clamp(1.0 - concavity * 36.0, 0.48, 1.0)
      } else {
        ao[idx] = 1.0
      }
    }
  }

  return { positions, normals, ao, stretch, indices }
}

/** Builds a smooth, outward-wound (CCW) 3D capsule mesh for the posed mannequin(s) inside X-Ray mode. */
function buildMannequinMesh(parts: CapsulePart[]): MeshData {
  const posList: number[] = []
  const normList: number[] = []
  const aoList: number[] = []
  const stretchList: number[] = []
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
    indices: new Uint16Array(idxList),
  }
}

const MESH_VERT = `
attribute vec3 aPos;
attribute vec3 aNorm;
attribute float aAo;
attribute float aStretch;

uniform float uYaw;
uniform float uAspect;
uniform float uTime;
uniform float uJiggle;
uniform float uStruggle;

varying vec3 vWorldPos;
varying vec3 vNorm;
varying float vAo;
varying float vStretch;

void main() {
  vec3 p = aPos;
  float breath = sin(uTime * 1.9) * 0.011;
  float jig = uJiggle * sin(uTime * 15.0) * 0.042;
  p.z += breath * smoothstep(-0.2, 0.5, p.z);
  p.y -= jig * smoothstep(-0.2, 0.5, p.z);
  if (uStruggle > 0.05) {
    p += aNorm * sin(uTime * 4.2 + p.y * 8.0 + p.x * 6.0) * 0.006 * uStruggle;
  }

  float c = cos(uYaw), s = sin(uYaw);
  vec3 rp = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
  vec3 rn = normalize(vec3(aNorm.x * c + aNorm.z * s, aNorm.y, -aNorm.x * s + aNorm.z * c));

  vWorldPos = p;
  vNorm = rn;
  vAo = aAo;
  vStretch = aStretch;

  float camZ = 2.65;
  float nearP = 0.5;
  float farP = 6.0;
  float fovScale = 1.92;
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

uniform vec3 uSkinLight;
uniform vec3 uSkinMid;
uniform vec3 uSkinDark;
uniform float uFill;
uniform float uSlurry;
uniform float uAcid;
uniform float uTime;
uniform float uPassMode; // 0 = opaque skin, 1 = X-Ray mannequin, 2 = X-Ray shell back, 3 = X-Ray shell front

void main() {
  vec3 n = normalize(vNorm);
  if (uPassMode > 1.5 && uPassMode < 2.5) n = -n;
  vec3 v = vec3(0.0, 0.0, 1.0);

  // Raking high side-top sculptural key light (low Z!) + opposite cool-warm back-rim light
  // so every knee, thigh, head, butt, and crease pops in crisp 3D relief!
  vec3 lKey = normalize(vec3(-0.78, 0.62, 0.28));
  vec3 lRim = normalize(vec3(0.84, -0.18, -0.22));
  vec3 lBounce = normalize(vec3(0.25, -0.85, 0.35));

  float nDotL = dot(n, lKey);
  float diff = clamp(nDotL, 0.0, 1.0);
  float wrapDiff = clamp((nDotL + 0.24) / 1.24, 0.0, 1.0);
  float rimDiff = pow(clamp(dot(n, lRim), 0.0, 1.0), 1.6);
  float bounceDiff = clamp(dot(n, lBounce), 0.0, 1.0);
  float fresnel = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.5);

  if (uPassMode > 0.5 && uPassMode < 1.5) {
    // Pass 1: Crisp sculptural 3D Posed Mannequin inside X-Ray
    float depthShade = clamp(0.76 + vWorldPos.z * 0.52, 0.52, 1.15);
    vec3 mBase = mix(vec3(0.22, 0.17, 0.28), vec3(0.92, 0.78, 0.84), wrapDiff);
    mBase += vec3(0.36, 0.28, 0.44) * rimDiff * 0.45;
    mBase += vec3(0.18, 0.14, 0.22) * bounceDiff * 0.22;
    mBase *= depthShade;
    mBase += vec3(0.98, 0.90, 0.95) * fresnel * 0.28;
    gl_FragColor = vec4(mBase, 1.0);
    return;
  }

  // Sculptural human skin shading: raking key light + warm terminator SSS + crease AO
  vec3 valleyTint = mix(uSkinDark * vec3(0.84, 0.68, 0.66), vec3(1.0), vAo);
  vec3 deepShadow = uSkinDark * vec3(0.78, 0.68, 0.68);
  vec3 skin = mix(deepShadow, uSkinMid, smoothstep(0.0, 0.52, wrapDiff));
  skin = mix(skin, uSkinLight, smoothstep(0.36, 0.98, diff) * 0.90);
  // Subtle warm subsurface scattering right along the shadow terminator band
  float sssBand = exp(-nDotL * nDotL * 7.2) * 0.24;
  // Soft stretch blush/sheen on taut peaks over knees/head/butt
  skin = mix(skin, uSkinLight * 1.06, vStretch * 0.20);
  vec3 shaded = skin * valleyTint + vec3(0.92, 0.32, 0.24) * sssBand * vAo;
  // Opposite rim & soft ground bounce so dark side stays readable against dark UI
  shaded += uSkinMid * rimDiff * 0.22 * vAo;
  shaded += uSkinDark * bounceDiff * 0.14;

  // Grazing matte-satin specular highlight (follows raking key light!)
  vec3 halfV = normalize(lKey + v);
  float spec = pow(clamp(dot(n, halfV), 0.0, 1.0), 26.0);
  shaded += vec3(1.0, 0.96, 0.92) * spec * (0.07 + clamp(uFill, 0.0, 1.2) * 0.06 + vStretch * 0.08);
  shaded += uSkinLight * fresnel * 0.10;

  if (uFill > 1.0) {
    shaded += vec3(0.92, 0.22, 0.34) * fresnel * 0.28;
  }

  if (uPassMode > 1.5) {
    float wave = sin(vWorldPos.x * 10.0 + uTime * 3.0) * 0.016 + cos(vWorldPos.z * 8.0 - uTime * 2.2) * 0.012;
    float liqY = mix(-0.52, 0.44, clamp(uAcid * 0.40 + clamp(uFill, 0.0, 1.1) * 0.48, 0.10, 0.90)) + wave;
    vec3 acidCol = mix(vec3(0.16, 0.84, 0.56), vec3(0.86, 0.62, 0.24), clamp(uSlurry, 0.0, 1.0));
    bool isBack = uPassMode < 2.5;
    if (vWorldPos.y < liqY) {
      float surf = exp(-abs(vWorldPos.y - liqY) * 28.0);
      vec3 liq = mix(acidCol, shaded, fresnel * 0.35) + vec3(0.68, 0.98, 0.84) * surf * 0.42;
      gl_FragColor = vec4(liq, isBack ? 0.20 : (0.34 + fresnel * 0.30));
    } else {
      vec3 rimCol = mix(shaded, uSkinLight, 0.35);
      gl_FragColor = vec4(rimCol, isBack ? 0.07 : (0.09 + fresnel * 0.50));
    }
    return;
  }

  gl_FragColor = vec4(shaded, 1.0);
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
  idxBuf: WebGLBuffer
  count: number
}

function uploadMesh(gl: WebGLRenderingContext, data: MeshData): GlMesh | null {
  const posBuf = gl.createBuffer()
  const normBuf = gl.createBuffer()
  const aoBuf = gl.createBuffer()
  const stretchBuf = gl.createBuffer()
  const idxBuf = gl.createBuffer()
  if (!posBuf || !normBuf || !aoBuf || !stretchBuf || !idxBuf) return null
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf)
  gl.bufferData(gl.ARRAY_BUFFER, data.positions, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ARRAY_BUFFER, normBuf)
  gl.bufferData(gl.ARRAY_BUFFER, data.normals, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ARRAY_BUFFER, aoBuf)
  gl.bufferData(gl.ARRAY_BUFFER, data.ao, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ARRAY_BUFFER, stretchBuf)
  gl.bufferData(gl.ARRAY_BUFFER, data.stretch, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.indices, gl.STATIC_DRAW)
  return { posBuf, normBuf, aoBuf, stretchBuf, idxBuf, count: data.indices.length }
}

let savedYaw = 0
let lastMode: BellyViewMode = 'front'

/**
 * WebGL 3D Posed Mannequin + Volume-True Elastic Shrink-Wrap Belly Renderer:
 * - Scales each solid prey mannequin by cbrt(remaining prey volume) and packs multiple prey side-by-side.
 * - Keeps the fluid/gas belly sac strictly driven by non-prey contents (slurry, liquid, food, gas/air),
 *   so solid prey never causes artificial empty side-ballooning.
 * - Lit with a raking high side-top key light + back-rim accent so surface bulges read in crisp 3D relief.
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

  const u = (name: string) => gl.getUniformLocation(prog, name)
  const locYaw = u('uYaw')
  const locAspect = u('uAspect')
  const locTime = u('uTime')
  const locJiggle = u('uJiggle')
  const locStruggle = u('uStruggle')
  const locSkinL = u('uSkinLight')
  const locSkinM = u('uSkinMid')
  const locSkinD = u('uSkinDark')
  const locFill = u('uFill')
  const locSlurry = u('uSlurry')
  const locAcid = u('uAcid')
  const locPass = u('uPassMode')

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

  // Build volume-scaled mannequin(s) packed naturally inside the stomach
  const mannequinParts: CapsulePart[] = []
  let totalPreySolidL = 0
  let weightedProgSum = 0
  let maxStruggle = 0

  const scales = activePrey.map((e) => clamp(Math.cbrt(e.remL / refL) * 1.12, 0.38, 1.35))
  const avgScale = scales.length ? scales.reduce((a, b) => a + b, 0) / scales.length : 1

  activePrey.forEach((entry, idx) => {
    const { item, remL } = entry
    const sc = scales[idx]
    totalPreySolidL += remL
    weightedProgSum += clamp(item.progress / 100, 0, 1) * remL

    if (item.lifeState !== 'dead' && !item.sleeping && !item.hold) {
      maxStruggle = Math.max(maxStruggle, clamp(0.25 + item.struggleRate / 18, 0.2, 1))
    }

    const depthY = ((item.depthPct ?? 50) - 50) / 260
    let offset: V3 = [0, depthY, 0]
    if (activePrey.length === 2) {
      const spreadX = 0.20 * avgScale
      offset = [idx === 0 ? -spreadX : spreadX, depthY, idx === 0 ? 0.03 : -0.02]
    } else if (activePrey.length >= 3) {
      const spreadX = 0.23 * avgScale
      if (idx === 0) offset = [0, depthY + 0.11 * avgScale, 0.06]
      else if (idx === 1) offset = [-spreadX, depthY - 0.06 * avgScale, -0.02]
      else offset = [spreadX, depthY - 0.06 * avgScale, -0.02]
    }

    mannequinParts.push(...buildPosedMannequin(item.posture, sc, offset))
  })

  const preyProg = totalPreySolidL > 0 ? weightedProgSum / totalPreySolidL : 1
  const nonPreySolidL = Math.max(0, t.solidL - totalPreySolidL)
  const liquidPoolL = Math.max(0, t.slurryL + nonPreySolidL)
  const gasDomeL = Math.max(0, t.gasL + t.airL)
  const nonPreyL = liquidPoolL + gasDomeL

  const volBreakdown: VolumeBreakdown = {
    liquidFrac: clamp(liquidPoolL / refL, 0, 1.45),
    gasFrac: clamp(gasDomeL / refL, 0, 1.2),
    nonPreyFrac: clamp(nonPreyL / refL, 0, 1.5),
    preyProg,
    slurryRatio: clamp(t.slurryRatio, 0, 1),
  }

  const bellyMeshData = buildShrinkWrappedBellyMesh(volBreakdown, mannequinParts)
  const bellyGl = uploadMesh(gl, bellyMeshData)
  if (!bellyGl) return null

  const mannequinGl = mannequinParts.length > 0 ? uploadMesh(gl, buildMannequinMesh(mannequinParts)) : null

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

  const hint = document.createElement('div')
  hint.className = 'bt2-empty'
  hint.style.textAlign = 'center'
  hint.style.marginTop = '4px'
  hint.textContent = '3D Shrink-Wrap · Drag to rotate · Tap to jiggle'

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
    fsHint.textContent = `${t.sizeLabel} (${Math.round(t.fillPct)}%) · Drag to rotate · Tap to jiggle`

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
      if (mannequinGl) {
        gl.disable(gl.BLEND)
        gl.depthMask(true)
        gl.cullFace(gl.BACK)
        gl.uniform1f(locPass, 1.0)
        drawMesh(mannequinGl)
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
