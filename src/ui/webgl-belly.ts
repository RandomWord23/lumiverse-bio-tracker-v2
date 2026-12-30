import { clamp } from '../shared/defaults.ts'
import { resolveSkinPalette } from '../shared/skin-tones.ts'
import type { BellyTelemetry, BioState, OrganItem } from '../shared/schema'
import type { BellyViewMode } from './gfx'

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

const FRAG_SRC = `
precision highp float;
varying vec2 vUv;

uniform vec2 uRes;
uniform float uTime;
uniform float uYaw;
uniform float uFill;       // 0.0 .. 1.4+
uniform float uSlurry;     // 0.0 .. 1.0
uniform float uAcid;       // 0.0 .. 1.0
uniform float uO2;         // 0.0 .. 1.0
uniform float uStruggle;   // 0.0 .. 1.0
uniform float uJiggle;     // damped spring impulse
uniform float uXray;       // 0.0 or 1.0
uniform float uBulgeStr;   // 0.0 .. 1.0 (fades as prey softens/liquefies)

uniform vec3 uSkinLight;
uniform vec3 uSkinMid;
uniform vec3 uSkinDark;

// Up to 3 dynamic prey bulge lobes in belly-local space: (x, y, z, radius)
uniform vec4 uLobe0;
uniform vec4 uLobe1;
uniform vec4 uLobe2;

mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float smax(float a, float b, float k) {
  return -smin(-a, -b, k);
}

float sdEllipsoid(vec3 p, vec3 r) {
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / max(k1, 1e-4);
}

// Returns vec2(dist, bulgeMask)
vec2 mapBody(vec3 p) {
  // Subtle living breath + tap jiggle
  float breath = sin(uTime * 1.9) * 0.012;
  float jig = uJiggle * sin(uTime * 14.0) * 0.045;
  p.y -= jig * smoothstep(-0.3, 0.5, p.z);

  // 1. Sculpted anatomical torso (ribcage -> waist taper -> hip flare)
  float yNorm = clamp((p.y + 0.85) / 1.7, 0.0, 1.0);
  // Hourglass waist around y = +0.18, hip flare around y = -0.45, ribs around y = +0.62
  float waistPinch = 1.0 - 0.17 * exp(-pow((p.y - 0.22) * 2.5, 2.0));
  float hipFlare = 1.0 + 0.22 * exp(-pow((p.y + 0.48) * 2.1, 2.0));
  float ribFlare = 1.0 + 0.12 * exp(-pow((p.y - 0.68) * 2.2, 2.0));
  float torsoRx = 0.54 * waistPinch * hipFlare * ribFlare;
  float torsoRz = 0.34 * (1.0 + 0.08 * exp(-pow((p.y + 0.42) * 2.0, 2.0)));

  vec3 tp = p;
  tp.z += 0.05 * sin(p.y * 2.4); // gentle natural lumbar curve
  float dTorso = sdEllipsoid(tp - vec3(0.0, 0.0, -0.08), vec3(torsoRx, 1.08, torsoRz));

  // Softly blend slight hip/pelvis lower fullness
  float dHips = sdEllipsoid(p - vec3(0.0, -0.58, -0.06), vec3(0.60, 0.42, 0.36));
  dTorso = smin(dTorso, dHips, 0.22);

  // 2. Dynamic Belly Dome (scales, widens, and sags smoothly with uFill + uSlurry)
  float f = clamp(uFill, 0.0, 1.45);
  float sag = f * (0.14 + uSlurry * 0.13);
  float bellyRx = 0.28 + f * 0.32;
  float bellyRy = 0.26 + f * 0.29;
  float bellyRz = 0.12 + f * 0.46 + breath;
  vec3 bellyCenter = vec3(0.0, -0.10 - sag, 0.14 + f * 0.22);

  // Slight gravity droop toward bottom of dome when full
  vec3 bp = p - bellyCenter;
  bp.y += (0.04 + uSlurry * 0.06) * f * smoothstep(0.0, bellyRz, bp.z);
  float dBelly = sdEllipsoid(bp, vec3(bellyRx, bellyRy, bellyRz));

  // Smooth blend belly onto front torso (when f==0, belly barely exists)
  float blendK = mix(0.24, 0.16, clamp(f, 0.0, 1.0));
  float d = (f < 0.03) ? dTorso : smin(dTorso, dBelly, blendK);

  // 3. Dynamic 3D Prey Outlines pushing outward from underneath the belly skin!
  float bulgeMask = 0.0;
  if (uBulgeStr > 0.02 && f > 0.05) {
    float motion = uStruggle * 0.055;
    vec3 l0 = bellyCenter + uLobe0.xyz * vec3(bellyRx, bellyRy, bellyRz)
              + vec3(sin(uTime * 2.7) * motion, cos(uTime * 2.1) * motion, sin(uTime * 3.3) * motion * 0.7);
    vec3 l1 = bellyCenter + uLobe1.xyz * vec3(bellyRx, bellyRy, bellyRz)
              + vec3(cos(uTime * 3.1) * motion, sin(uTime * 2.5) * motion, cos(uTime * 2.9) * motion * 0.7);
    vec3 l2 = bellyCenter + uLobe2.xyz * vec3(bellyRx, bellyRy, bellyRz)
              + vec3(sin(uTime * 2.2 + 1.5) * motion, cos(uTime * 2.9 + 1.0) * motion, sin(uTime * 2.4) * motion * 0.6);

    float rScale = (0.75 + 0.35 * clamp(f, 0.0, 1.2)) * uBulgeStr;
    float dl0 = length(p - l0) - uLobe0.w * rScale;
    float dl1 = length(p - l1) - uLobe1.w * rScale;
    float dl2 = length(p - l2) - uLobe2.w * rScale;

    // Tighter smooth union = sharper limb/head impression; softer as slurry rises
    float lobeK = mix(0.11, 0.22, uSlurry);
    float dLobes = smin(dl0, smin(dl1, dl2, 0.14), 0.14);
    float dBefore = d;
    d = smin(d, dLobes, lobeK);
    bulgeMask = clamp((dBefore - d) * 14.0, 0.0, 1.0);
  }

  // 4. Anatomical Navel Dimple (stretches wider & shallower as belly fills)
  float navY = bellyCenter.y - 0.04 - f * 0.03;
  float navZ = bellyCenter.z + bellyRz * (0.94 - f * 0.04);
  vec3 np = p - vec3(0.0, navY, navZ);
  float navDepth = mix(0.045, 0.018, clamp(f / 1.1, 0.0, 1.0));
  float dNavel = sdEllipsoid(np, vec3(0.032 + f * 0.012, 0.048 - f * 0.01, navDepth));
  d = smax(d, -dNavel, 0.025);

  return vec2(d, bulgeMask);
}

// Inner stomach cavity SDF for X-Ray mode
float mapCavity(vec3 p) {
  float f = clamp(uFill, 0.08, 1.45);
  float sag = f * (0.14 + uSlurry * 0.13);
  vec3 c = vec3(0.0, -0.10 - sag, 0.12 + f * 0.20);
  vec3 r = vec3(0.22 + f * 0.26, 0.21 + f * 0.24, 0.10 + f * 0.36);
  return sdEllipsoid(p - c, r);
}

vec3 calcNormal(vec3 p) {
  vec2 e = vec2(0.0025, -0.0025);
  return normalize(
    e.xyy * mapBody(p + e.xyy).x +
    e.yyx * mapBody(p + e.yyx).x +
    e.yxy * mapBody(p + e.yxy).x +
    e.xxx * mapBody(p + e.xxx).x
  );
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);

  // Camera orbit around Y axis via uYaw (framed comfortably even when overstuffed)
  vec3 ro = vec3(0.0, -0.06, 2.78);
  vec3 rd = normalize(vec3(uv, -1.65));
  mat2 ry = rot2(uYaw);
  ro.xz = ry * ro.xz;
  rd.xz = ry * rd.xz;

  // Soft dark glass card background
  vec3 bg = mix(vec3(0.075, 0.082, 0.115), vec3(0.045, 0.05, 0.072), length(uv) * 1.15);

  // Raymarch outer body
  float t = 0.0;
  float hit = 0.0;
  float bulgeMask = 0.0;
  for (int i = 0; i < 64; i++) {
    vec3 p = ro + rd * t;
    vec2 res = mapBody(p);
    if (res.x < 0.0025) {
      hit = 1.0;
      bulgeMask = res.y;
      break;
    }
    if (t > 4.2) break;
    t += res.x * 0.85;
  }

  vec3 col = bg;
  if (hit > 0.5) {
    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    vec3 v = -rd;

    // Soft top-bottom vignette mask so torso fades naturally into the card instead of hard cutoffs
    float vFade = smoothstep(0.92, 0.56, abs(p.y));

    vec3 lKey = normalize(vec3(-0.48, 0.68, 0.78));
    vec3 lRim = normalize(vec3(0.72, 0.18, -0.45));

    float diff = clamp(dot(n, lKey), 0.0, 1.0);
    float wrapDiff = clamp((dot(n, lKey) + 0.42) / 1.42, 0.0, 1.0);
    float fresnel = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.6);
    float specPow = mix(18.0, 44.0, clamp(uFill, 0.0, 1.0));
    float spec = pow(clamp(dot(reflect(-lKey, n), v), 0.0, 1.0), specPow);
    float rim = pow(clamp(dot(n, lRim), 0.0, 1.0), 2.0) * 0.28;

    // 2-step soft ambient occlusion (darkens navel & waist creases nicely)
    float ao = clamp(0.45 + 0.55 * (mapBody(p + n * 0.06).x / 0.06), 0.25, 1.0);

    // Subsurface skin shading + stretch flush + taut highlight on prey bulges
    vec3 skinBase = mix(uSkinDark, uSkinMid, smoothstep(0.0, 0.55, wrapDiff));
    skinBase = mix(skinBase, uSkinLight, smoothstep(0.5, 1.0, diff));

    // Warm reddish subsurface scatter + stretched bulge flush
    float sss = pow(1.0 - clamp(dot(n, lKey), 0.0, 1.0), 2.0) * wrapDiff * 0.22;
    vec3 flushCol = vec3(0.86, 0.24, 0.34);
    float stretchAmt = clamp((uFill - 0.55) * 0.55 + bulgeMask * 0.32, 0.0, 0.45);
    vec3 shaded = skinBase * ao + vec3(0.95, 0.32, 0.24) * sss;
    shaded = mix(shaded, flushCol, stretchAmt * 0.35);
    // Glossy taut skin sheen (stronger on stretched belly & prey outline peaks!)
    shaded += vec3(1.0, 0.94, 0.90) * spec * (0.18 + clamp(uFill, 0.0, 1.2) * 0.2 + bulgeMask * 0.22);
    shaded += uSkinLight * rim;

    if (uXray > 0.5) {
      // Translucent 3D outer shell + raymarch inner stomach liquid cavity
      vec3 shellCol = mix(bg, shaded, 0.16 + fresnel * 0.58);

      float tc = t + 0.04;
      float cHit = 0.0;
      for (int j = 0; j < 44; j++) {
        vec3 pc = ro + rd * tc;
        float dc = mapCavity(pc);
        if (dc < 0.004) {
          cHit = 1.0;
          break;
        }
        if (tc > 4.0) break;
        tc += max(0.012, dc * 0.85);
      }

      if (cHit > 0.5) {
        vec3 pc = ro + rd * tc;
        float f = clamp(uFill, 0.08, 1.45);
        float sag = f * (0.14 + uSlurry * 0.13);
        float cavBot = -0.10 - sag - (0.21 + f * 0.24);
        float cavTop = -0.10 - sag + (0.21 + f * 0.24);
        float liqFrac = clamp(uAcid * 0.42 + clamp(uFill, 0.0, 1.1) * 0.52, 0.12, 0.94);
        float wave = sin(pc.x * 9.0 + uTime * 3.0) * 0.018 + cos(pc.z * 8.0 - uTime * 2.4) * 0.012;
        float liqY = mix(cavBot, cavTop, liqFrac) + wave;

        // Acid green -> warm golden-amber slurry color shift
        vec3 acidCol = mix(vec3(0.18, 0.82, 0.52), vec3(0.86, 0.62, 0.24), clamp(uSlurry, 0.0, 1.0));
        vec3 airCol = mix(vec3(0.45, 0.50, 0.56), vec3(0.24, 0.68, 0.92), uO2);

        if (pc.y < liqY) {
          float depthGlow = smoothstep(cavBot, liqY, pc.y);
          vec3 liqShaded = acidCol * (0.55 + 0.55 * depthGlow);
          // Subtle glowing meniscus line right at fluid surface
          float surf = exp(-abs(pc.y - liqY) * 34.0);
          liqShaded += vec3(0.65, 0.95, 0.78) * surf * 0.45;
          // Shadowed prey hint inside the liquid
          liqShaded *= (1.0 - bulgeMask * 0.35);
          shellCol = mix(shellCol, liqShaded, 0.78);
        } else {
          shellCol = mix(shellCol, airCol * 0.55, 0.36);
        }
      }
      // Overfull critical rim glow
      if (uFill > 1.0) {
        shellCol += vec3(0.95, 0.25, 0.38) * fresnel * 0.45;
      }
      col = mix(bg, shellCol, vFade);
    } else {
      if (uFill > 1.0) {
        shaded += vec3(0.92, 0.22, 0.34) * fresnel * 0.32;
      }
      col = mix(bg, shaded, vFade);
    }
  }

  gl_FragColor = vec4(col, 1.0);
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

/** Map live prey posture + depth + actions to 3 belly-local 3D bulge lobes (x, y, z, radius). */
function computePreyLobes(
  state: BioState,
  t: BellyTelemetry,
): { lobes: [number, number, number, number][]; strength: number; struggle: number } {
  const stomachPrey = state.items.filter((i) => i.organ === 'stomach' && i.type === 'Prey')
  if (stomachPrey.length === 0 || t.solidL < 0.5) {
    return {
      lobes: [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      strength: 0,
      struggle: 0,
    }
  }

  const primary: OrganItem = stomachPrey[0]
  const softness = clamp(1 - primary.progress / 100, 0.12, 1) * clamp(1 - t.slurryRatio * 0.65, 0.25, 1)
  const pressingOut = (primary.doing ?? '').toLowerCase().includes('press')
  const strength = clamp(softness * (pressingOut ? 1.25 : 0.92), 0.15, 1.15)
  const struggle =
    primary.lifeState === 'dead' || primary.sleeping || primary.hold
      ? 0.08
      : clamp(0.35 + primary.struggleRate / 18, 0.25, 1.0)

  const yShift = ((primary.depthPct ?? 50) - 50) / 140 // -0.35 .. +0.35
  const posture = primary.posture ?? 'curled'

  if (posture === 'inverted') {
    // Head dome low-center, two kicking feet high-left & high-right
    return {
      lobes: [
        [0.05, -0.45 + yShift, 0.78, 0.19],
        [-0.36, 0.48 + yShift, 0.72, 0.13],
        [0.34, 0.52 + yShift, 0.7, 0.13],
      ],
      strength,
      struggle,
    }
  }
  if (posture === 'folded') {
    // Pelvis deep bottom, head high-left, feet high-right
    return {
      lobes: [
        [0.0, -0.48 + yShift, 0.72, 0.2],
        [-0.38, 0.42 + yShift, 0.76, 0.17],
        [0.42, 0.44 + yShift, 0.74, 0.14],
      ],
      strength,
      struggle,
    }
  }
  if (posture === 'sprawled') {
    // Horizontal: head pushing left flank, knees/feet pushing right flank
    return {
      lobes: [
        [-0.64, 0.08 + yShift, 0.62, 0.18],
        [0.58, -0.05 + yShift, 0.64, 0.16],
        [0.12, 0.22 + yShift, 0.82, 0.14],
      ],
      strength,
      struggle,
    }
  }
  if (posture === 'crouched' || posture === 'upright') {
    // Head pressing upper-front, knees pressing lower-sides
    return {
      lobes: [
        [0.04, 0.44 + yShift, 0.8, 0.18],
        [-0.36, -0.24 + yShift, 0.74, 0.15],
        [0.38, -0.22 + yShift, 0.74, 0.15],
      ],
      strength,
      struggle,
    }
  }

  // Curled / Fetal: curved back/head dome + tucked knee + pressing hand
  return {
    lobes: [
      [-0.24, 0.24 + yShift, 0.8, 0.19],
      [0.34, -0.18 + yShift, 0.78, 0.16],
      [0.14, 0.36 + yShift, 0.82, pressingOut ? 0.14 : 0.1],
    ],
    strength,
    struggle,
  }
}

// Persistent camera angle across re-renders
let savedYaw = 0
let lastMode: BellyViewMode = 'front'

/**
 * Renders an interactive WebGL 3D SDF Belly with dynamic posture-driven prey outlines,
 * drag-to-rotate (Front <-> Side), tap-to-jiggle, and X-Ray cutaway mode.
 * Returns null if WebGL is unavailable so caller can fall back to classic SVG cleanly.
 */
export function renderWebglBelly(
  state: BioState,
  t: BellyTelemetry,
  mode: BellyViewMode,
): HTMLElement | null {
  const wrap = document.createElement('div')
  wrap.className = 'bt2-gfx-box'

  const canvas = document.createElement('canvas')
  canvas.width = 280
  canvas.height = 264
  canvas.style.width = '100%'
  canvas.style.maxWidth = '244px'
  canvas.style.height = 'auto'
  canvas.style.display = 'block'
  canvas.style.margin = '0 auto'
  canvas.style.borderRadius = '12px'
  canvas.style.touchAction = 'pan-y'
  canvas.style.cursor = 'grab'

  const gl = (canvas.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: false }) ||
    canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null
  if (!gl) return null

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC)
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC)
  if (!vs || !fs) return null

  const prog = gl.createProgram()
  if (!prog) return null
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)

  gl.useProgram(prog)
  const posLoc = gl.getAttribLocation(prog, 'aPos')
  gl.enableVertexAttribArray(posLoc)
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

  const u = (name: string) => gl.getUniformLocation(prog, name)
  const locRes = u('uRes')
  const locTime = u('uTime')
  const locYaw = u('uYaw')
  const locFill = u('uFill')
  const locSlurry = u('uSlurry')
  const locAcid = u('uAcid')
  const locO2 = u('uO2')
  const locStruggle = u('uStruggle')
  const locJiggle = u('uJiggle')
  const locXray = u('uXray')
  const locBulgeStr = u('uBulgeStr')
  const locSkinL = u('uSkinLight')
  const locSkinM = u('uSkinMid')
  const locSkinD = u('uSkinDark')
  const locL0 = u('uLobe0')
  const locL1 = u('uLobe1')
  const locL2 = u('uLobe2')

  const palette = resolveSkinPalette(state.character.skinTone ?? 'light', state.character.skinCustomHex)
  const skinL = hexToRgb01(palette[0])
  const skinM = hexToRgb01(palette[1])
  const skinD = hexToRgb01(palette[3])
  const { lobes, strength, struggle } = computePreyLobes(state, t)

  // Snap target yaw when user explicitly switches Front <-> Side tab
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
    targetYaw = clamp(targetYaw + dx * 0.012, -1.45, 1.45)
    curYaw = targetYaw
    savedYaw = curYaw
  })
  const endDrag = () => {
    if (!dragging) return
    dragging = false
    canvas.style.cursor = 'grab'
    if (!moved) {
      // Tap to jiggle!
      jiggle = 1.0
    }
  }
  canvas.addEventListener('pointerup', endDrag)
  canvas.addEventListener('pointercancel', endDrag)

  const hint = document.createElement('div')
  hint.className = 'bt2-empty'
  hint.style.textAlign = 'center'
  hint.style.marginTop = '4px'
  hint.textContent = '3D WebGL · Drag to rotate · Tap to jiggle'

  const fsBtn = document.createElement('button')
  fsBtn.type = 'button'
  fsBtn.className = 'bt2-btn icon'
  fsBtn.textContent = '⛶'
  fsBtn.title = 'Fullscreen 3D View'
  fsBtn.style.position = 'absolute'
  fsBtn.style.top = '8px'
  fsBtn.style.right = '8px'
  fsBtn.style.zIndex = '2'
  fsBtn.style.background = 'rgba(12, 14, 22, 0.72)'
  fsBtn.style.backdropFilter = 'blur(6px)'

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
    canvas.width = 280
    canvas.height = 264
    canvas.style.maxWidth = '244px'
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
    gl.uniform2f(locRes, canvas.width, canvas.height)
    gl.uniform1f(locTime, sec)
    gl.uniform1f(locYaw, curYaw)
    gl.uniform1f(locFill, clamp(t.fillPct / 100, 0, 1.45))
    gl.uniform1f(locSlurry, clamp(t.slurryRatio, 0, 1))
    gl.uniform1f(locAcid, clamp(state.acid / 100, 0, 1))
    gl.uniform1f(locO2, clamp(state.oxygenPct / 100, 0, 1))
    gl.uniform1f(locStruggle, struggle)
    gl.uniform1f(locJiggle, jiggle)
    gl.uniform1f(locXray, curMode === 'xray' ? 1.0 : 0.0)
    gl.uniform1f(locBulgeStr, strength)
    gl.uniform3f(locSkinL, skinL[0], skinL[1], skinL[2])
    gl.uniform3f(locSkinM, skinM[0], skinM[1], skinM[2])
    gl.uniform3f(locSkinD, skinD[0], skinD[1], skinD[2])
    gl.uniform4f(locL0, lobes[0][0], lobes[0][1], lobes[0][2], lobes[0][3])
    gl.uniform4f(locL1, lobes[1][0], lobes[1][1], lobes[1][2], lobes[1][3])
    gl.uniform4f(locL2, lobes[2][0], lobes[2][1], lobes[2][2], lobes[2][3])

    gl.drawArrays(gl.TRIANGLES, 0, 6)
    rafId = requestAnimationFrame(frame)
  }

  rafId = requestAnimationFrame(frame)
  return wrap
}
