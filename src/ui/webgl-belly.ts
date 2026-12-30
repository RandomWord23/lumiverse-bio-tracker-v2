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

/** Distance from point p to a tapered 3D capsule segment (a..b with radii ra..rb). */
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
 * Builds a properly proportioned, joint-connected 3D human mannequin posed in
 * one of the 5 stomach postures. Coordinates are in normalized ~[-0.75..0.75] space.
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

  if (p === 'folded') {
    // Jackknifed: twin butt cheeks heavy at bottom, spine+head angled up-left, legs pressed up-right
    const pelvis: V3 = [0.02, -0.34, 0.06]
    const waist: V3 = [-0.12, -0.14, 0.04]
    const chest: V3 = [-0.26, 0.14, 0.06]
    const head: V3 = [-0.30, 0.40, 0.12]
    const hipL: V3 = [-0.08, -0.36, 0.14]
    const hipR: V3 = [0.14, -0.34, 0.14]
    const kneeL: V3 = [0.22, 0.08, 0.24]
    const kneeR: V3 = [0.36, 0.04, 0.18]
    const ankleL: V3 = [0.26, 0.44, 0.16]
    const ankleR: V3 = [0.40, 0.40, 0.10]
    const shL: V3 = [-0.34, 0.18, 0.18]
    const elL: V3 = [-0.10, 0.04, 0.28]
    const hdL: V3 = [0.10, 0.22, 0.26]

    add([-0.10, -0.38, 0.10], [-0.10, -0.38, 0.10], 0.16) // butt L
    add([0.12, -0.38, 0.10], [0.12, -0.38, 0.10], 0.16)   // butt R
    add(pelvis, waist, 0.17, 0.14)
    add(waist, chest, 0.15, 0.18)
    add(chest, head, 0.07, 0.15)
    add(head, [head[0] + 0.02, head[1] + 0.04, head[2] + 0.02], 0.15)
    add(hipL, kneeL, 0.13, 0.095)
    add(hipR, kneeR, 0.13, 0.095)
    add(kneeL, ankleL, 0.09, 0.065)
    add(kneeR, ankleR, 0.09, 0.065)
    add(ankleL, [ankleL[0] + 0.04, ankleL[1] + 0.08, ankleL[2] + 0.06], 0.06, 0.05)
    add(ankleR, [ankleR[0] + 0.04, ankleR[1] + 0.08, ankleR[2] + 0.06], 0.06, 0.05)
    add(shL, elL, 0.075, 0.06)
    add(elL, hdL, 0.06, 0.05)
    return parts
  }

  if (p === 'inverted') {
    // Inverted tucked fetal: head tucked low, curved spine up-back, knees & shins bent high-front
    const head: V3 = [-0.04, -0.40, 0.14]
    const chest: V3 = [-0.10, -0.14, 0.06]
    const waist: V3 = [-0.12, 0.12, 0.02]
    const pelvis: V3 = [-0.02, 0.34, 0.06]
    const kneeL: V3 = [-0.26, 0.28, 0.26]
    const kneeR: V3 = [0.24, 0.26, 0.26]
    const ankleL: V3 = [-0.16, -0.06, 0.28]
    const ankleR: V3 = [0.18, -0.08, 0.28]
    const elL: V3 = [-0.28, -0.22, 0.20]
    const elR: V3 = [0.22, -0.22, 0.20]

    add(head, [head[0], head[1] - 0.02, head[2] + 0.02], 0.155)
    add(head, chest, 0.07, 0.17)
    add(chest, waist, 0.17, 0.14)
    add(waist, pelvis, 0.14, 0.18)
    add([-0.12, 0.38, 0.08], [-0.12, 0.38, 0.08], 0.14)
    add([0.10, 0.38, 0.08], [0.10, 0.38, 0.08], 0.14)
    add([-0.12, 0.34, 0.10], kneeL, 0.13, 0.095)
    add([0.12, 0.34, 0.10], kneeR, 0.13, 0.095)
    add(kneeL, ankleL, 0.09, 0.065)
    add(kneeR, ankleR, 0.09, 0.065)
    add([-0.18, -0.14, 0.12], elL, 0.075, 0.06)
    add([0.14, -0.14, 0.12], elR, 0.075, 0.06)
    add(elL, [-0.14, -0.34, 0.24], 0.06, 0.05)
    add(elR, [0.12, -0.34, 0.24], 0.06, 0.05)
    return parts
  }

  if (p === 'crouched' || p === 'upright') {
    // Squatting / kneeling: head high-center, wide knees pressing front-left & front-right, feet tucked low
    const head: V3 = [0.0, 0.42, 0.10]
    const chest: V3 = [0.0, 0.16, 0.04]
    const waist: V3 = [0.0, -0.08, 0.02]
    const pelvis: V3 = [0.0, -0.30, 0.02]
    const kneeL: V3 = [-0.30, -0.02, 0.26]
    const kneeR: V3 = [0.30, -0.02, 0.26]
    const ankleL: V3 = [-0.18, -0.40, 0.16]
    const ankleR: V3 = [0.18, -0.40, 0.16]
    const elL: V3 = [-0.26, 0.14, 0.22]
    const elR: V3 = [0.26, 0.14, 0.22]
    const handL: V3 = [-0.14, 0.24, 0.30]
    const handR: V3 = [0.14, 0.24, 0.30]

    add(head, [0, 0.45, 0.12], 0.155)
    add(head, chest, 0.07, 0.17)
    add(chest, waist, 0.17, 0.14)
    add(waist, pelvis, 0.14, 0.18)
    add([-0.14, -0.30, 0.08], kneeL, 0.13, 0.095)
    add([0.14, -0.30, 0.08], kneeR, 0.13, 0.095)
    add(kneeL, ankleL, 0.09, 0.065)
    add(kneeR, ankleR, 0.09, 0.065)
    add([-0.18, 0.18, 0.10], elL, 0.075, 0.06)
    add([0.18, 0.18, 0.10], elR, 0.075, 0.06)
    add(elL, handL, 0.06, 0.055)
    add(elR, handR, 0.06, 0.055)
    return parts
  }

  if (p === 'sprawled') {
    // Horizontal curved sprawl: head on left, torso across middle, bent knees/shins on right
    const head: V3 = [-0.42, 0.10, 0.10]
    const chest: V3 = [-0.18, 0.06, 0.06]
    const waist: V3 = [0.04, -0.02, 0.06]
    const pelvis: V3 = [0.24, -0.08, 0.08]
    const kneeL: V3 = [0.42, 0.20, 0.22]
    const kneeR: V3 = [0.44, -0.26, 0.20]
    const ankleL: V3 = [0.16, 0.34, 0.20]
    const ankleR: V3 = [0.18, -0.38, 0.18]
    const elL: V3 = [-0.20, 0.28, 0.20]
    const elR: V3 = [-0.16, -0.24, 0.20]

    add(head, [-0.45, 0.12, 0.12], 0.15)
    add(head, chest, 0.07, 0.165)
    add(chest, waist, 0.165, 0.135)
    add(waist, pelvis, 0.135, 0.175)
    add(pelvis, kneeL, 0.125, 0.095)
    add(pelvis, kneeR, 0.125, 0.095)
    add(kneeL, ankleL, 0.09, 0.065)
    add(kneeR, ankleR, 0.09, 0.065)
    add([-0.18, 0.14, 0.10], elL, 0.07, 0.06)
    add([-0.18, -0.06, 0.10], elR, 0.07, 0.06)
    return parts
  }

  // Default: CURLED / FETAL — classic side-curled human body!
  // Curved spine along left, head tucked forward-top, twin thighs swept up to chest on right-front, shins folded down!
  const head: V3 = [-0.08, 0.36, 0.16]
  const neck: V3 = [-0.18, 0.22, 0.08]
  const chest: V3 = [-0.26, 0.08, 0.04]
  const waist: V3 = [-0.28, -0.14, 0.04]
  const pelvis: V3 = [-0.14, -0.34, 0.08]
  const hipFront: V3 = [-0.06, -0.36, 0.16]
  const hipBack: V3 = [-0.14, -0.32, -0.02]
  const kneeFront: V3 = [0.30, 0.06, 0.24]
  const kneeBack: V3 = [0.24, 0.16, 0.04]
  const ankleFront: V3 = [0.12, -0.34, 0.28]
  const ankleBack: V3 = [0.06, -0.30, 0.06]
  const shoulder: V3 = [-0.22, 0.14, 0.18]
  const elbow: V3 = [0.06, -0.06, 0.28]
  const hand: V3 = [0.22, 0.14, 0.28]

  add(head, [-0.04, 0.40, 0.18], 0.16)            // head
  add(head, neck, 0.075, 0.085)                   // neck
  add(neck, chest, 0.12, 0.18)                    // upper back / shoulders
  add(chest, waist, 0.175, 0.145)                 // ribcage -> waist
  add(waist, pelvis, 0.145, 0.185)                // lower back -> pelvis
  add([-0.18, -0.38, 0.10], [-0.10, -0.40, 0.14], 0.17) // rounded butt curve
  add(hipFront, kneeFront, 0.135, 0.10)           // front thigh (sweeping diagonal bulge!)
  add(hipBack, kneeBack, 0.13, 0.095)             // back thigh
  add(kneeFront, ankleFront, 0.095, 0.065)        // front shin
  add(kneeBack, ankleBack, 0.09, 0.06)            // back shin
  add(ankleFront, [0.18, -0.42, 0.30], 0.06, 0.05) // front foot
  add(shoulder, elbow, 0.08, 0.065)               // upper arm
  add(elbow, hand, 0.065, 0.055)                  // forearm + hand over knee
  return parts
}

function evalMannequinDist(p: V3, parts: CapsulePart[]): number {
  let d = 10.0
  for (let i = 0; i < parts.length; i++) {
    const dc = distCapsule(p, parts[i])
    d = i === 0 ? dc : smin(d, dc, 0.05)
  }
  return d
}

interface MeshData {
  positions: Float32Array
  normals: Float32Array
  ao: Float32Array
  indices: Uint16Array
}

/**
 * Generates an elastic 3D belly skin mesh shrink-wrapped around the posed human mannequin,
 * with Laplacian cloth/skin tension relaxation and concave valley AO!
 */
function buildShrinkWrappedBellyMesh(
  fill: number,
  slurry: number,
  parts: CapsulePart[],
  preyProg: number,
): MeshData {
  const segU = 56
  const segV = 40
  const cols = segU + 1
  const rows = segV + 1
  const vCount = cols * rows

  const f = clamp(fill, 0, 1.45)
  const sag = f * (0.12 + slurry * 0.12)
  const rx = 0.44 + f * 0.24
  const ry = 0.46 + f * 0.24
  const rz = 0.30 + f * 0.34
  const cy = -0.04 - sag * 0.4

  const hasPrey = parts.length > 0 && preyProg < 0.96
  const tightness = hasPrey ? clamp(1 - preyProg * 0.85, 0.1, 1) * clamp(1 - slurry * 0.72, 0.15, 1) : 0

  const verts: V3[] = new Array(vCount)
  const baseRadii = new Float32Array(vCount)
  const wrappedRadii = new Float32Array(vCount)

  // 1. Place vertices on teardrop base belly, then shrink-wrap onto the posed 3D mannequin!
  for (let iv = 0; iv < rows; iv++) {
    const v = iv / segV
    const phi = v * Math.PI // 0 (top) .. PI (bottom)
    const sinP = Math.sin(phi)
    const cosP = Math.cos(phi)

    // Teardrop gravity shaping: narrower at top, heavier & wider at bottom
    const topTaper = 1 - 0.16 * clamp((cosP - 0.1) / 0.9, 0, 1)
    const botFull = 1 + (0.12 + f * 0.08) * clamp((-cosP - 0.05) / 0.85, 0, 1)

    for (let iu = 0; iu < cols; iu++) {
      const u = iu / segU
      const theta = u * Math.PI * 2
      const sinT = Math.sin(theta)
      const cosT = Math.cos(theta)

      const bx = sinP * sinT * rx * topTaper * botFull
      const by = cosP * ry + cy
      const bz = sinP * cosT * rz + (0.05 + slurry * 0.06) * f * clamp(-cosP, 0, 1) * Math.max(0, cosT)

      const idx = iv * cols + iu
      let px = bx
      let py = by
      let pz = bz
      const rBase = Math.hypot(bx, by - cy, bz)
      baseRadii[idx] = rBase

      if (tightness > 0.04 && rBase > 1e-4) {
        const dir: V3 = [bx / rBase, (by - cy) / rBase, bz / rBase]
        // Raymarch outward from center to find exact mannequin surface along this direction!
        let rHit = 0
        for (let step = 28; step >= 1; step--) {
          const rTest = (step / 28) * 1.15
          const tp: V3 = [dir[0] * rTest, cy + dir[1] * rTest, dir[2] * rTest]
          if (evalMannequinDist(tp, parts) <= 0.025) {
            rHit = rTest + 0.022 // skin thickness over mannequin
            break
          }
        }
        // Only pull/push front & side skin tightly (leave back smooth!)
        const frontWeight = clamp((dir[2] + 0.35) / 0.95, 0, 1)
        if (rHit > 0) {
          // If mannequin protrudes past base belly, skin stretches right over it;
          // if mannequin is slightly inside, tight skin gently hugs inward into the limb valleys!
          const targetR = rHit > rBase ? rHit : rBase * (1 - 0.24 * tightness) + rHit * (0.24 * tightness)
          const finalR = rBase + (targetR - rBase) * tightness * frontWeight
          px = dir[0] * finalR
          py = cy + dir[1] * finalR
          pz = dir[2] * finalR
        } else {
          // Empty gap between limbs -> gentle elastic tension dip
          const dipR = rBase * (1 - 0.14 * tightness * frontWeight)
          px = dir[0] * dipR
          py = cy + dir[1] * dipR
          pz = dir[2] * dipR
        }
      }

      verts[idx] = [px, py, pz]
      wrappedRadii[idx] = Math.hypot(px, py - cy, pz)
    }
  }

  // 2. Elastic Laplacian cloth/skin relaxation (tight when fresh, smoother as slurry/progress rises!)
  const relaxPasses = hasPrey ? Math.round(3 + (1 - tightness) * 7) : 2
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
        tmp[idx] = [
          cur[0] + (avg[0] - cur[0]) * 0.45,
          cur[1] + (avg[1] - cur[1]) * 0.45,
          cur[2] + (avg[2] - cur[2]) * 0.45,
        ]
      }
    }
    for (let i = 0; i < vCount; i++) verts[i] = tmp[i]
  }

  // 3. Delicate anatomical navel indentation on front (+Z)
  const navY = cy - ry * 0.14
  for (let i = 0; i < vCount; i++) {
    const pt = verts[i]
    if (pt[2] > 0.1) {
      const nx = pt[0] / 0.026
      const ny = (pt[1] - navY) / 0.052
      const r2 = nx * nx + ny * ny
      if (r2 < 1.6) {
        const fall = Math.exp(-r2 * 2.2)
        // Gently pops outward slightly when overfull (>88%)
        pt[2] += f >= 0.88 ? fall * 0.012 : -fall * 0.018
      }
    }
  }

  // 4. Build triangle indices + smooth vertex normals + concave valley AO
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

  for (let i = 0; i < vCount; i++) {
    positions[i * 3] = verts[i][0]
    positions[i * 3 + 1] = verts[i][1]
    positions[i * 3 + 2] = verts[i][2]
  }

  // Accumulate face normals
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

  // Stitch seam normals (iu == 0 and iu == segU) and compute concave valley AO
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

      // Curvature / valley AO: concave spots between stretched limbs darken softly!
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
        ao[idx] = clamp(1.0 - concavity * 26.0, 0.45, 1.0)
      } else {
        ao[idx] = 1.0
      }
    }
  }

  return { positions, normals, ao, indices }
}

/** Builds a clean 3D capsule mesh for rendering the actual posed mannequin inside X-Ray mode! */
function buildMannequinMesh(parts: CapsulePart[]): MeshData {
  const posList: number[] = []
  const normList: number[] = []
  const aoList: number[] = []
  const idxList: number[] = []
  const segR = 10
  const segH = 6

  for (const cap of parts) {
    const baseIdx = posList.length / 3
    const axis = vSub(cap.b, cap.a)
    const len = vLen(axis)
    const dir: V3 = len > 1e-4 ? vScale(axis, 1 / len) : [0, 1, 0]
    const ref: V3 = Math.abs(dir[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]
    const t1 = vNorm(vCross(dir, ref))
    const t2 = vNorm(vCross(dir, t1))

    for (let ih = 0; ih <= segH; ih++) {
      const f = ih / segH // 0..1
      // Hemisphere endcaps + cylinder body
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
        aoList.push(0.92)
      }
    }

    const stride = segR + 1
    for (let ih = 0; ih < segH; ih++) {
      for (let ir = 0; ir < segR; ir++) {
        const a = baseIdx + ih * stride + ir
        const b = a + 1
        const c = baseIdx + (ih + 1) * stride + ir
        const d = c + 1
        idxList.push(a, c, b, b, c, d)
      }
    }
  }

  return {
    positions: new Float32Array(posList),
    normals: new Float32Array(normList),
    ao: new Float32Array(aoList),
    indices: new Uint16Array(idxList),
  }
}

const MESH_VERT = `
attribute vec3 aPos;
attribute vec3 aNorm;
attribute float aAo;

uniform float uYaw;
uniform float uAspect;
uniform float uTime;
uniform float uJiggle;
uniform float uStruggle;

varying vec3 vWorldPos;
varying vec3 vNorm;
varying float vAo;

void main() {
  vec3 p = aPos;
  // Subtle living breath + tap jiggle + struggle tremor
  float breath = sin(uTime * 1.9) * 0.012;
  float jig = uJiggle * sin(uTime * 15.0) * 0.045;
  p.z += breath * smoothstep(-0.2, 0.5, p.z);
  p.y -= jig * smoothstep(-0.2, 0.5, p.z);
  if (uStruggle > 0.05) {
    p += aNorm * sin(uTime * 4.2 + p.y * 8.0 + p.x * 6.0) * 0.008 * uStruggle;
  }

  float c = cos(uYaw), s = sin(uYaw);
  vec3 rp = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
  vec3 rn = normalize(vec3(aNorm.x * c + aNorm.z * s, aNorm.y, -aNorm.x * s + aNorm.z * c));

  vWorldPos = p;
  vNorm = rn;
  vAo = aAo;

  // Perspective projection
  float camZ = 2.45;
  float z = camZ - rp.z;
  float fov = 1.75;
  gl_Position = vec4((rp.x * fov) / (z * uAspect), (rp.y * fov) / z, (rp.z / 3.0), 1.0);
}
`

const MESH_FRAG = `
precision highp float;

varying vec3 vWorldPos;
varying vec3 vNorm;
varying float vAo;

uniform vec3 uSkinLight;
uniform vec3 uSkinMid;
uniform vec3 uSkinDark;
uniform float uFill;
uniform float uSlurry;
uniform float uAcid;
uniform float uTime;
uniform float uPassMode; // 0 = opaque skin, 1 = X-Ray mannequin, 2 = X-Ray translucent belly + fluid

void main() {
  vec3 n = normalize(vNorm);
  vec3 v = vec3(0.0, 0.0, 1.0);
  vec3 lKey = normalize(vec3(-0.45, 0.65, 0.80));
  vec3 lFill = normalize(vec3(0.65, -0.25, 0.45));

  float diff = clamp(dot(n, lKey), 0.0, 1.0);
  float wrapDiff = clamp((dot(n, lKey) + 0.55) / 1.55, 0.0, 1.0);
  float fillDiff = clamp((dot(n, lFill) + 0.4) / 1.4, 0.0, 1.0);
  float fresnel = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.4);

  if (uPassMode > 0.5 && uPassMode < 1.5) {
    // Pass 1: Actual 3D Posed Mannequin inside X-Ray!
    vec3 mCol = mix(vec3(0.32, 0.24, 0.34), vec3(0.86, 0.72, 0.76), wrapDiff);
    mCol += vec3(0.95, 0.85, 0.88) * fresnel * 0.25;
    gl_FragColor = vec4(mCol, 0.94);
    return;
  }

  // Soft matte-satin human skin shading with valley AO (NO plastic glare!)
  vec3 skin = mix(uSkinDark, uSkinMid, smoothstep(0.0, 0.56, wrapDiff));
  skin = mix(skin, uSkinLight, smoothstep(0.42, 1.0, diff) * 0.84);
  skin += uSkinMid * fillDiff * 0.14;
  float sss = pow(1.0 - diff, 2.0) * wrapDiff * 0.24;
  vec3 shaded = skin * vAo + vec3(0.92, 0.34, 0.26) * sss;

  float spec = pow(clamp(dot(reflect(-lKey, n), v), 0.0, 1.0), 20.0);
  shaded += vec3(1.0, 0.95, 0.90) * spec * (0.06 + clamp(uFill, 0.0, 1.2) * 0.07);
  shaded += uSkinLight * fresnel * 0.14;

  if (uFill > 1.0) {
    shaded += vec3(0.92, 0.22, 0.34) * fresnel * 0.3;
  }

  if (uPassMode > 1.5) {
    // Pass 2: X-Ray translucent outer belly + sloshing acid/slurry waterline!
    float wave = sin(vWorldPos.x * 10.0 + uTime * 3.0) * 0.018 + cos(vWorldPos.z * 8.0 - uTime * 2.2) * 0.014;
    float liqY = mix(-0.55, 0.45, clamp(uAcid * 0.42 + clamp(uFill, 0.0, 1.1) * 0.5, 0.12, 0.92)) + wave;
    vec3 acidCol = mix(vec3(0.18, 0.84, 0.54), vec3(0.86, 0.62, 0.24), clamp(uSlurry, 0.0, 1.0));
    if (vWorldPos.y < liqY) {
      float surf = exp(-abs(vWorldPos.y - liqY) * 28.0);
      vec3 liq = mix(acidCol, shaded, fresnel * 0.45) + vec3(0.65, 0.96, 0.80) * surf * 0.4;
      gl_FragColor = vec4(liq, 0.54 + fresnel * 0.28);
    } else {
      gl_FragColor = vec4(shaded, 0.16 + fresnel * 0.52);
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
  idxBuf: WebGLBuffer
  count: number
}

function uploadMesh(gl: WebGLRenderingContext, data: MeshData): GlMesh | null {
  const posBuf = gl.createBuffer()
  const normBuf = gl.createBuffer()
  const aoBuf = gl.createBuffer()
  const idxBuf = gl.createBuffer()
  if (!posBuf || !normBuf || !aoBuf || !idxBuf) return null
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf)
  gl.bufferData(gl.ARRAY_BUFFER, data.positions, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ARRAY_BUFFER, normBuf)
  gl.bufferData(gl.ARRAY_BUFFER, data.normals, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ARRAY_BUFFER, aoBuf)
  gl.bufferData(gl.ARRAY_BUFFER, data.ao, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.indices, gl.STATIC_DRAW)
  return { posBuf, normBuf, aoBuf, idxBuf, count: data.indices.length }
}

let savedYaw = 0
let lastMode: BellyViewMode = 'front'

/**
 * WebGL 3D Posed Mannequin + Elastic Shrink-Wrap Belly Renderer:
 * Poses an articulated 3D human mannequin into the prey's actual stomach posture
 * (Curled/Fetal, Folded, Inverted, Crouched, Sprawled), shrink-wraps an elastic
 * 3D belly skin mesh around it with Laplacian tension smoothing, and renders the
 * actual posed mannequin inside the translucent belly in X-Ray mode!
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
  const mannequinScale = clamp(0.92 + fillFrac * 0.34, 0.85, 1.32)

  const mannequinParts = primary && t.solidL >= 0.5 ? buildPosedMannequin(primary.posture, mannequinScale, depthShiftY) : []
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
    targetYaw = clamp(targetYaw + dx * 0.012, -1.55, 1.55)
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
    gl.enable(gl.CULL_FACE)
    gl.cullFace(gl.BACK)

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
      // 1. Render actual posed 3D human mannequin inside!
      if (mannequinGl) {
        gl.disable(gl.BLEND)
        gl.depthMask(true)
        gl.uniform1f(locPass, 1.0)
        drawMesh(mannequinGl)
      }
      // 2. Render translucent outer belly + live acid/slurry waterline over it
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
      gl.depthMask(false)
      gl.uniform1f(locPass, 2.0)
      drawMesh(bellyGl)
      gl.depthMask(true)
      gl.disable(gl.BLEND)
    } else {
      gl.disable(gl.BLEND)
      gl.depthMask(true)
      gl.uniform1f(locPass, 0.0)
      drawMesh(bellyGl)
    }

    rafId = requestAnimationFrame(frame)
  }

  rafId = requestAnimationFrame(frame)
  return wrap
}
