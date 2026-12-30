import { clamp } from '../shared/defaults.ts'
import { resolveSkinPalette } from '../shared/skin-tones.ts'
import type { BellyTelemetry, BioState, OrganItem, PreyPosture } from '../shared/schema'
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

/**
 * Builds a clean, bilaterally symmetrical, joint-connected 3D human mannequin.
 * Every posture is strictly aligned along the vertical axis (head North +Y or South -Y)
 * and faces strictly forward (+Z) or backward (-Z) — NEVER sideways to the left/right!
 */
function buildPosedMannequin(posture: PreyPosture | undefined, scale: number, depthShiftY: number): CapsulePart[] {
  const p = posture ?? 'curled'
  const parts: CapsulePart[] = []
  const add = (a: V3, b: V3, ra: number, rb = ra) => {
    parts.push({
      a: [a[0] * scale, a[1] * scale + depthShiftY, a[2] * scale],
      b: [b[0] * scale, b[1] * scale + depthShiftY, b[2] * scale],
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

    add(headTop, [0, -0.34, 0.06], 0.135, 0.13) // cranium
    add(headTop, chin, 0.10, 0.075)              // jaw/face
    add(neck, chest, 0.065, 0.135)               // neck -> upper chest
    add(chest, waist, 0.145, 0.11)               // ribcage -> waist
    add(waist, pelvis, 0.11, 0.145)              // waist -> pelvis
    addMirror([0.11, 0.34, -0.04], [0.10, 0.36, -0.01], 0.115) // buttocks
    addMirror([0.14, -0.13, -0.05], [0.14, -0.13, -0.05], 0.082) // shoulders

    // Fetal thighs, knees, shins, feet (facing forward +Z)
    const hip: V3 = [0.11, 0.30, 0.04]
    const knee: V3 = [0.15, -0.04, 0.34]
    const ankle: V3 = [0.10, 0.28, 0.20]
    const toe: V3 = [0.10, 0.35, 0.28]
    addMirror(hip, knee, 0.11, 0.082)
    addMirror(knee, ankle, 0.078, 0.052)
    addMirror(ankle, toe, 0.052, 0.042)

    // Arms hugging tucked knees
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
    addMirror([0.12, -0.35, 0.07], [0.12, -0.35, 0.07], 0.125) // twin heavy buttocks low
    addMirror([0.14, 0.15, -0.05], [0.14, 0.15, -0.05], 0.08)

    // Legs folded straight up along the front belly wall (+Z)
    const hip: V3 = [0.12, -0.31, 0.10]
    const knee: V3 = [0.15, 0.03, 0.31]
    const ankle: V3 = [0.13, 0.33, 0.24]
    const toe: V3 = [0.14, 0.41, 0.30]
    addMirror(hip, knee, 0.11, 0.082)
    addMirror(knee, ankle, 0.078, 0.052)
    addMirror(ankle, toe, 0.052, 0.042)

    // Arms wrapping around legs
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

    // Palms pushing against upper front wall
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
    addMirror([0.16, 0.15, 0.17], [0.14, 0.08, 0.19], 0.088) // shoulder blades pressing front
    addMirror([0.12, -0.30, 0.25], [0.11, -0.26, 0.24], 0.125) // twin rounded buttocks pressing front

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
  // Curved spine along back (-Z), chin tucked to chest, twin knees drawn tightly up to front wall (+Z),
  // calves tucked down to feet under butt, arms hugging across knees/shins.
  const headTop: V3 = [0, 0.37, 0.09]
  const chin: V3 = [0, 0.29, 0.16]
  const neck: V3 = [0, 0.23, -0.02]
  const chest: V3 = [0, 0.10, -0.08]
  const waist: V3 = [0, -0.12, -0.10]
  const pelvis: V3 = [0, -0.31, -0.02]

  add(headTop, [0, 0.34, 0.06], 0.135, 0.13) // cranium
  add(headTop, chin, 0.10, 0.075)             // tucked chin/face
  add(neck, chest, 0.065, 0.135)              // neck -> upper chest
  add(chest, waist, 0.145, 0.11)              // ribcage -> waist
  add(waist, pelvis, 0.11, 0.145)             // waist -> pelvis
  addMirror([0.11, -0.34, -0.04], [0.10, -0.36, -0.01], 0.115) // rounded buttocks
  addMirror([0.14, 0.13, -0.05], [0.14, 0.13, -0.05], 0.082)   // rounded shoulders

  const hip: V3 = [0.11, -0.30, 0.04]
  const knee: V3 = [0.15, 0.04, 0.34]         // iconic twin fetal knees pressing forward (+Z)!
  const ankle: V3 = [0.10, -0.28, 0.20]       // calves tucked tightly down behind thighs
  const toe: V3 = [0.10, -0.35, 0.28]         // feet tucked low under knees
  addMirror(hip, knee, 0.11, 0.082)           // thighs
  addMirror(knee, ankle, 0.078, 0.052)        // shins
  addMirror(ankle, toe, 0.052, 0.042)         // feet

  const sh: V3 = [0.16, 0.13, -0.02]
  const el: V3 = [0.22, -0.05, 0.14]
  const hand: V3 = [0.12, -0.02, 0.30]        // hands wrapping gently around knees
  addMirror(sh, el, 0.064, 0.052)             // upper arms
  addMirror(el, hand, 0.052, 0.044)           // forearms & hands
  return parts
}

function evalMannequinDist(p: V3, parts: CapsulePart[]): number {
  let d = 10.0
  for (let i = 0; i < parts.length; i++) {
    const dc = distCapsule(p, parts[i])
    d = i === 0 ? dc : smin(d, dc, 0.032)
  }
  return d
}

function evalMannequinGrad(p: V3, parts: CapsulePart[]): V3 {
  const e = 0.008
  const dx = evalMannequinDist([p[0] + e, p[1], p[2]], parts) - evalMannequinDist([p[0] - e, p[1], p[2]], parts)
  const dy = evalMannequinDist([p[0], p[1] + e, p[2]], parts) - evalMannequinDist([p[0], p[1] - e, p[2]], parts)
  const dz = evalMannequinDist([p[0], p[1], p[2] + e], parts) - evalMannequinDist([p[0], p[1], p[2] - e], parts)
  return vNorm([dx, dy, dz])
}

/** High-precision raycast inward along `dir` from center `origin` to find exact outer mannequin surface. */
function findMannequinHitRadius(origin: V3, dir: V3, parts: CapsulePart[], skinPad: number): number {
  const steps = 44
  const rMax = 1.25
  let rOutside = rMax
  let rInside = -1
  for (let s = steps; s >= 1; s--) {
    const r = (s / steps) * rMax
    const pt: V3 = [origin[0] + dir[0] * r, origin[1] + dir[1] * r, origin[2] + dir[2] * r]
    if (evalMannequinDist(pt, parts) <= skinPad) {
      rInside = r
      break
    }
    rOutside = r
  }
  if (rInside < 0) return 0
  // 6-step binary search -> sub-millimeter smooth wrap!
  for (let k = 0; k < 6; k++) {
    const mid = (rInside + rOutside) * 0.5
    const pt: V3 = [origin[0] + dir[0] * mid, origin[1] + dir[1] * mid, origin[2] + dir[2] * mid]
    if (evalMannequinDist(pt, parts) <= skinPad) {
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

/**
 * Generates an elastic 3D belly skin mesh shrink-wrapped around the posed human mannequin
 * using a constrained elastic membrane solver (Laplacian cloth tension + mannequin push-out collision)
 * so protruding landmarks stay crisp while gaps between limbs form smooth taut skin bridges!
 */
function buildShrinkWrappedBellyMesh(
  fill: number,
  slurry: number,
  parts: CapsulePart[],
  preyProg: number,
): MeshData {
  const segU = 64
  const segV = 48
  const cols = segU + 1
  const rows = segV + 1
  const vCount = cols * rows

  const f = clamp(fill, 0, 1.45)
  const sag = f * (0.10 + slurry * 0.12)
  const rx = 0.42 + f * 0.22
  const ry = 0.46 + f * 0.22
  const rzFront = 0.26 + f * 0.36
  const rzBack = 0.18 + f * 0.12 // Flatter back where belly attaches to torso/hips!
  const cy = -0.03 - sag * 0.35
  const origin: V3 = [0, cy, -0.04]

  const hasPrey = parts.length > 0 && preyProg < 0.96
  const tightness = hasPrey ? clamp(1 - preyProg * 0.85, 0.12, 1) * clamp(1 - slurry * 0.72, 0.18, 1) : 0
  const skinPad = 0.022 + (1 - tightness) * 0.028

  const verts: V3[] = new Array(vCount)
  const baseVerts: V3[] = new Array(vCount)
  const frontWeights = new Float32Array(vCount)

  // 1. Generate teardrop anatomical base belly + initial shrink-wrap projection
  for (let iv = 0; iv < rows; iv++) {
    const v = iv / segV
    const phi = v * Math.PI // 0 (top/North) .. PI (bottom/South)
    const sinP = Math.sin(phi)
    const cosP = Math.cos(phi)

    const topTaper = 1 - 0.15 * clamp((cosP - 0.15) / 0.85, 0, 1)
    const botFull = 1 + (0.10 + f * 0.08) * clamp((-cosP - 0.05) / 0.85, 0, 1)

    for (let iu = 0; iu < cols; iu++) {
      const u = iu / segU
      const theta = u * Math.PI * 2
      const sinT = Math.sin(theta)
      const cosT = Math.cos(theta)

      const rz = cosT >= 0 ? rzFront : rzBack
      const bx = sinP * sinT * rx * topTaper * botFull
      const by = cosP * ry + cy
      const droop = (0.04 + slurry * 0.06) * f * clamp(-cosP, 0, 1) * Math.max(0, cosT)
      const bz = sinP * cosT * rz + droop

      const idx = iv * cols + iu
      baseVerts[idx] = [bx, by, bz]

      const rel: V3 = [bx - origin[0], by - origin[1], bz - origin[2]]
      const rBase = vLen(rel)
      const fw = clamp((cosT + 0.35) / 0.85, 0, 1)
      frontWeights[idx] = fw

      let px = bx
      let py = by
      let pz = bz

      if (tightness > 0.04 && rBase > 1e-4 && fw > 0.01) {
        const dir: V3 = [rel[0] / rBase, rel[1] / rBase, rel[2] / rBase]
        const rHit = findMannequinHitRadius(origin, dir, parts, skinPad)
        if (rHit > 0) {
          // Protruding parts push skin straight outward; recessed parts pull skin gently inward
          const targetR = rHit > rBase ? rHit : rBase * (1 - 0.18 * tightness) + rHit * (0.18 * tightness)
          const finalR = rBase + (targetR - rBase) * tightness * fw
          px = origin[0] + dir[0] * finalR
          py = origin[1] + dir[1] * finalR
          pz = origin[2] + dir[2] * finalR
        } else {
          // Soft elastic dip in gaps (no harsh cliffs!)
          const dipR = rBase * (1 - 0.09 * tightness * fw)
          px = origin[0] + dir[0] * dipR
          py = origin[1] + dir[1] * dipR
          pz = origin[2] + dir[2] * dipR
        }
      }

      verts[idx] = [px, py, pz]
    }
  }

  // 2. Constrained Elastic Membrane Relaxation:
  //    Smooths neighboring vertices like stretched elastic skin, then pushes any vertex
  //    that sinks inside the mannequin back out onto its exact surface!
  const relaxPasses = hasPrey ? Math.round(7 + (1 - tightness) * 6) : 3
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

        // Mannequin collision constraint keeps knees/head/butt crisp while gaps bridge smoothly!
        if (hasPrey && tightness > 0.12 && frontWeights[idx] > 0.15) {
          const dist = evalMannequinDist([nx, ny, nz], parts)
          if (dist < skinPad) {
            const g = evalMannequinGrad([nx, ny, nz], parts)
            const push = (skinPad - dist) * tightness * frontWeights[idx]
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
  const navY = cy - ry * 0.16
  for (let i = 0; i < vCount; i++) {
    const pt = verts[i]
    if (pt[2] > 0.1) {
      const nx = pt[0] / 0.022
      const ny = (pt[1] - navY) / 0.042
      const r2 = nx * nx + ny * ny
      if (r2 < 1.5) {
        const fall = Math.exp(-r2 * 2.6)
        pt[2] += f >= 0.9 ? fall * 0.009 : -fall * 0.013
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
    const outPush = vLen(vSub(verts[i], origin)) - vLen(vSub(baseVerts[i], origin))
    stretch[i] = clamp(outPush * 6.5, 0, 1)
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

  // Stitch seam normals cleanly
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
        ao[idx] = clamp(1.0 - concavity * 32.0, 0.56, 1.0)
      } else {
        ao[idx] = 1.0
      }
    }
  }

  return { positions, normals, ao, stretch, indices }
}

/** Builds a smooth, outward-wound (CCW) 3D capsule mesh for the posed mannequin inside X-Ray mode. */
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

    // Outward CCW winding: (b - a) x (c - a) = (+t2) x (+dir) = +t1 = outward!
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

  // Proper WebGL perspective projection: depth = camZ - rp.z (smaller depth -> closer -> smaller NDC z!)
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
  if (uPassMode > 1.5 && uPassMode < 2.5) n = -n; // flip normal for inner shell back-pass
  vec3 v = vec3(0.0, 0.0, 1.0);
  vec3 lKey = normalize(vec3(-0.42, 0.65, 0.82));
  vec3 lFill = normalize(vec3(0.65, -0.22, 0.48));

  float diff = clamp(dot(n, lKey), 0.0, 1.0);
  float wrapDiff = clamp((dot(n, lKey) + 0.55) / 1.55, 0.0, 1.0);
  float fillDiff = clamp((dot(n, lFill) + 0.42) / 1.42, 0.0, 1.0);
  float fresnel = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.3);

  if (uPassMode > 0.5 && uPassMode < 1.5) {
    // Pass 1: Clear 3D Posed Mannequin inside X-Ray!
    float depthShade = clamp(0.75 + vWorldPos.z * 0.55, 0.5, 1.15);
    vec3 mBase = mix(vec3(0.28, 0.22, 0.34), vec3(0.90, 0.76, 0.82), wrapDiff);
    mBase += vec3(0.32, 0.24, 0.38) * fillDiff * 0.35;
    mBase *= depthShade;
    mBase += vec3(0.98, 0.88, 0.94) * fresnel * 0.32;
    gl_FragColor = vec4(mBase, 1.0);
    return;
  }

  // Soft matte-satin human skin shading with warm valley shadow & peak tension sheen
  vec3 valleyTint = mix(uSkinDark * vec3(0.88, 0.76, 0.74), vec3(1.0), vAo);
  vec3 skin = mix(uSkinDark, uSkinMid, smoothstep(0.0, 0.54, wrapDiff));
  skin = mix(skin, uSkinLight, smoothstep(0.40, 1.0, diff) * 0.84);
  skin += uSkinMid * fillDiff * 0.14;
  // Subtle warm taut highlight on stretched peaks over knees/head/butt
  skin = mix(skin, uSkinLight * 1.05, vStretch * 0.22);
  float sss = pow(1.0 - diff, 2.0) * wrapDiff * 0.22;
  vec3 shaded = skin * valleyTint + vec3(0.92, 0.34, 0.26) * sss;

  float spec = pow(clamp(dot(reflect(-lKey, n), v), 0.0, 1.0), 22.0);
  shaded += vec3(1.0, 0.96, 0.92) * spec * (0.05 + clamp(uFill, 0.0, 1.2) * 0.06 + vStretch * 0.06);
  shaded += uSkinLight * fresnel * 0.12;

  if (uFill > 1.0) {
    shaded += vec3(0.92, 0.22, 0.34) * fresnel * 0.28;
  }

  if (uPassMode > 1.5) {
    // Pass 2 (inner wall) & Pass 3 (outer shell) for translucent X-Ray + sloshing fluid
    float wave = sin(vWorldPos.x * 10.0 + uTime * 3.0) * 0.016 + cos(vWorldPos.z * 8.0 - uTime * 2.2) * 0.012;
    float liqY = mix(-0.52, 0.44, clamp(uAcid * 0.42 + clamp(uFill, 0.0, 1.1) * 0.48, 0.12, 0.90)) + wave;
    vec3 acidCol = mix(vec3(0.16, 0.84, 0.56), vec3(0.86, 0.62, 0.24), clamp(uSlurry, 0.0, 1.0));
    bool isBack = uPassMode < 2.5;
    if (vWorldPos.y < liqY) {
      float surf = exp(-abs(vWorldPos.y - liqY) * 28.0);
      vec3 liq = mix(acidCol, shaded, fresnel * 0.35) + vec3(0.68, 0.98, 0.84) * surf * 0.42;
      gl_FragColor = vec4(liq, isBack ? 0.22 : (0.36 + fresnel * 0.30));
    } else {
      vec3 rimCol = mix(shaded, uSkinLight, 0.35);
      gl_FragColor = vec4(rimCol, isBack ? 0.08 : (0.10 + fresnel * 0.52));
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
 * WebGL 3D Posed Mannequin + Elastic Shrink-Wrap Belly Renderer:
 * Poses a symmetrical, North/South-aligned articulated 3D human mannequin into the prey's
 * stomach posture (Curled/Fetal, Inverted, Folded, Crouched, Sprawled), shrink-wraps an
 * elastic 3D belly skin mesh around it using constrained cloth relaxation, and renders
 * the actual posed mannequin cleanly inside the translucent belly in X-Ray mode.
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
  const primary: OrganItem | undefined = stomachPrey[0]
  const fillFrac = clamp(t.fillPct / 100, 0, 1.45)
  const preyProg = primary ? clamp(primary.progress / 100, 0, 1) : 1
  const struggle =
    !primary || primary.lifeState === 'dead' || primary.sleeping || primary.hold
      ? 0
      : clamp(0.25 + primary.struggleRate / 18, 0.2, 1)
  const depthShiftY = primary ? ((primary.depthPct ?? 50) - 50) / 220 : 0
  const mannequinScale = clamp(0.92 + fillFrac * 0.34, 0.86, 1.32)

  const mannequinParts =
    primary && t.solidL >= 0.5 ? buildPosedMannequin(primary.posture, mannequinScale, depthShiftY) : []
  const bellyMeshData = buildShrinkWrappedBellyMesh(fillFrac, t.slurryRatio, mannequinParts, preyProg)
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
    gl.uniform1f(locStruggle, struggle)
    gl.uniform3f(locSkinL, skinL[0], skinL[1], skinL[2])
    gl.uniform3f(locSkinM, skinM[0], skinM[1], skinM[2])
    gl.uniform3f(locSkinD, skinD[0], skinD[1], skinD[2])
    gl.uniform1f(locFill, fillFrac)
    gl.uniform1f(locSlurry, clamp(t.slurryRatio, 0, 1))
    gl.uniform1f(locAcid, clamp(state.acid / 100, 0, 1))

    if (curMode === 'xray') {
      // 1. Opaque outward-wound 3D posed human mannequin inside
      if (mannequinGl) {
        gl.disable(gl.BLEND)
        gl.depthMask(true)
        gl.cullFace(gl.BACK)
        gl.uniform1f(locPass, 1.0)
        drawMesh(mannequinGl)
      }
      // 2. Translucent outer belly shell (inner wall pass, then outer rim pass) + fluid waterline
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
