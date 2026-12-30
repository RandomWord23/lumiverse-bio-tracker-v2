import { clamp } from '../shared/defaults.ts'
import { resolveSkinPalette } from '../shared/skin-tones.ts'
import type { BellyTelemetry, BioState, OrganItem, PreyPosture } from '../shared/schema'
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
uniform float uFill;       // 0.0 .. 1.45
uniform float uSlurry;     // 0.0 .. 1.0
uniform float uAcid;       // 0.0 .. 1.0
uniform float uO2;         // 0.0 .. 1.0
uniform float uStruggle;   // 0.0 .. 1.0
uniform float uJiggle;     // damped spring impulse
uniform float uXray;       // 0.0 or 1.0
uniform float uHasPrey;    // 0.0 or 1.0
uniform float uPreyProg;   // 0.0 .. 1.0
uniform float uPosture;    // 0=curled, 1=inverted, 2=folded, 3=crouched/upright, 4=sprawled
uniform float uDepthY;     // -0.25 .. +0.25

uniform vec3 uSkinLight;
uniform vec3 uSkinMid;
uniform vec3 uSkinDark;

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

float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

float sdEllipsoid(vec3 p, vec3 r) {
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / max(k1, 1e-4);
}

// Heavy, gravity-weighted teardrop belly SDF (no awkward floating bowling-pin torso!)
float mapBellyBase(vec3 p, out vec3 bCenter, out vec3 bRad) {
  float f = clamp(uFill, 0.0, 1.45);
  float breath = sin(uTime * 1.85) * 0.01;
  float jig = uJiggle * sin(uTime * 13.5) * 0.04;
  p.y -= jig * smoothstep(-0.35, 0.55, p.z);

  float sag = f * (0.14 + uSlurry * 0.14);
  bCenter = vec3(0.0, -0.06 - sag * 0.55, 0.04 + f * 0.12);
  bRad = vec3(0.46 + f * 0.24, 0.50 + f * 0.24, 0.30 + f * 0.36 + breath);

  vec3 bp = p - bCenter;
  // Teardrop gravity shaping: narrower where it meets the upper ribs, heavier & fuller at the bottom
  float topTaper = 1.0 - 0.34 * smoothstep(0.08, bRad.y * 0.95, bp.y);
  float botHeavy = 1.0 + (0.16 + f * 0.12) * smoothstep(0.15, -bRad.y * 0.75, bp.y);
  vec3 shaped = bp;
  shaped.x /= (topTaper * botHeavy);
  // Subtle lower overhang sag forward/downward when full
  shaped.z -= (0.06 + uSlurry * 0.07) * f * smoothstep(0.15, -bRad.y * 0.65, bp.y);

  float dBelly = sdEllipsoid(shaped, bRad);

  // Subtle soft back-waist / lower-hip grounding behind the belly so side rotation feels anchored
  float dAnchor = sdEllipsoid(p - vec3(0.0, 0.04, -0.34), vec3(0.50, 0.76, 0.30));
  return smin(dBelly, dAnchor, 0.20);
}

// Articulated 3D capsule-skeleton prey SDF positioned from real stomach posture!
float mapPreyBody(vec3 p, vec3 bCenter, vec3 bRad) {
  // Normalize into belly-local coordinates (-1 .. +1)
  vec3 q = (p - bCenter) / max(bRad, vec3(0.15));
  q.y -= uDepthY;

  // Subtle living squirming / shifting motion
  float m = uStruggle * 0.06;
  q.x += sin(uTime * 2.1 + q.y * 2.2) * m;
  q.y += cos(uTime * 1.7 + q.x * 1.8) * m * 0.8;

  float d = 10.0;
  float torsoD = 10.0;

  if (uPosture < 0.5) {
    // 0: CURLED / FETAL — sweeping curved back on left, head tucked high, long thigh & shin pressing front-right!
    float dHead  = length(q - vec3(-0.14, 0.44, 0.56)) - 0.25;
    float dBack  = sdCapsule(q, vec3(-0.26, 0.32, 0.46), vec3(-0.34, -0.38, 0.44), 0.24);
    float dButt  = sdEllipsoid(q - vec3(-0.12, -0.52, 0.48), vec3(0.32, 0.24, 0.24));
    float dThigh = sdCapsule(q, vec3(0.04, -0.44, 0.52), vec3(0.46, 0.14, 0.62), 0.20);
    float dShin  = sdCapsule(q, vec3(0.46, 0.14, 0.62), vec3(0.14, -0.42, 0.68), 0.15);
    float dArm   = sdCapsule(q, vec3(-0.10, 0.24, 0.64), vec3(0.28, -0.02, 0.72), 0.12);
    torsoD = dBack;
    d = smin(dHead, dBack, 0.10);
    d = smin(d, dButt, 0.12);
    d = smin(d, dThigh, 0.08);
    d = smin(d, dShin, 0.06);
    d = smin(d, dArm, 0.06);
  } else if (uPosture < 1.5) {
    // 1: INVERTED / HEAD-DOWN — head dome pressing low, curved torso, two long legs angling up-left & up-right
    float dHead   = length(q - vec3(0.02, -0.54, 0.56)) - 0.25;
    float dTorso  = sdCapsule(q, vec3(0.0, -0.30, 0.50), vec3(0.04, 0.24, 0.52), 0.25);
    float dLegL   = sdCapsule(q, vec3(-0.12, 0.18, 0.54), vec3(-0.46, 0.56, 0.62), 0.17);
    float dLegR   = sdCapsule(q, vec3(0.16, 0.18, 0.54), vec3(0.44, 0.54, 0.62), 0.17);
    float dFootL  = length(q - vec3(-0.48, 0.60, 0.68)) - 0.13;
    float dFootR  = length(q - vec3(0.46, 0.58, 0.68)) - 0.13;
    torsoD = dTorso;
    d = smin(dHead, dTorso, 0.10);
    d = smin(d, dLegL, 0.08);
    d = smin(d, dLegR, 0.08);
    d = smin(d, dFootL, 0.05);
    d = smin(d, dFootR, 0.05);
  } else if (uPosture < 2.5) {
    // 2: FOLDED / JACKKNIFED — twin-lobe butt pressing heavy at bottom, torso+head up-left, long legs up-right!
    float dButtL = length(q - vec3(-0.20, -0.52, 0.58)) - 0.26;
    float dButtR = length(q - vec3(0.20, -0.52, 0.58)) - 0.26;
    float dTorso = sdCapsule(q, vec3(-0.16, -0.36, 0.54), vec3(-0.44, 0.30, 0.60), 0.22);
    float dHead  = length(q - vec3(-0.42, 0.52, 0.62)) - 0.23;
    float dLegs  = sdCapsule(q, vec3(0.16, -0.38, 0.56), vec3(0.46, 0.42, 0.64), 0.20);
    float dFeet  = length(q - vec3(0.48, 0.52, 0.68)) - 0.14;
    torsoD = dTorso;
    d = smin(dButtL, dButtR, 0.06);
    d = smin(d, dTorso, 0.10);
    d = smin(d, dHead, 0.08);
    d = smin(d, dLegs, 0.08);
    d = smin(d, dFeet, 0.05);
  } else if (uPosture < 3.5) {
    // 3: CROUCHED / UPRIGHT — head dome pressing high-center, wide angled knees/thighs pressing left & right flanks
    float dHead  = length(q - vec3(0.02, 0.54, 0.58)) - 0.25;
    float dTorso = sdCapsule(q, vec3(0.0, 0.32, 0.50), vec3(0.0, -0.26, 0.48), 0.24);
    float dKneeL = sdCapsule(q, vec3(-0.18, -0.30, 0.54), vec3(-0.50, 0.08, 0.64), 0.19);
    float dKneeR = sdCapsule(q, vec3(0.18, -0.30, 0.54), vec3(0.50, 0.08, 0.64), 0.19);
    float dShinL = sdCapsule(q, vec3(-0.50, 0.08, 0.64), vec3(-0.24, -0.54, 0.64), 0.14);
    float dShinR = sdCapsule(q, vec3(0.50, 0.08, 0.64), vec3(0.24, -0.54, 0.64), 0.14);
    torsoD = dTorso;
    d = smin(dHead, dTorso, 0.10);
    d = smin(d, dKneeL, 0.08);
    d = smin(d, dKneeR, 0.08);
    d = smin(d, dShinL, 0.06);
    d = smin(d, dShinR, 0.06);
  } else {
    // 4: SPRAWLED / HORIZONTAL — head pressing left flank, torso across center, angled knees/feet pressing right flank
    float dHead  = length(q - vec3(-0.56, 0.12, 0.56)) - 0.24;
    float dTorso = sdCapsule(q, vec3(-0.34, 0.06, 0.54), vec3(0.18, -0.06, 0.56), 0.23);
    float dLegA  = sdCapsule(q, vec3(0.18, -0.06, 0.56), vec3(0.56, 0.24, 0.62), 0.18);
    float dLegB  = sdCapsule(q, vec3(0.18, -0.14, 0.54), vec3(0.54, -0.36, 0.60), 0.17);
    torsoD = dTorso;
    d = smin(dHead, dTorso, 0.10);
    d = smin(d, dLegA, 0.08);
    d = smin(d, dLegB, 0.08);
  }

  // Late-stage digestion (62..95%): subtle skeletal ribcage ridges along torso before melting away!
  if (uPreyProg > 0.62 && uPreyProg < 0.96) {
    float ribFade = smoothstep(0.62, 0.76, uPreyProg) * smoothstep(0.96, 0.86, uPreyProg);
    float ribWave = sin(q.y * 34.0) * 0.018 * ribFade * smoothstep(0.35, 0.0, abs(torsoD));
    d += ribWave;
  }

  // Scale distance back into world units
  return d * min(bRad.x, min(bRad.y, bRad.z));
}

// Returns vec3(dist, bulgeHighlight, valleyCrease)
vec3 mapScene(vec3 p) {
  vec3 bCenter, bRad;
  float dBelly = mapBellyBase(p, bCenter, bRad);
  float d = dBelly;
  float bulgeMask = 0.0;
  float valleyMask = 0.0;

  // Blend articulated prey capsules into the belly skin!
  float outlineVis = uHasPrey * clamp(1.0 - uPreyProg * 0.92, 0.0, 1.0) * clamp(1.0 - uSlurry * 0.72, 0.15, 1.0);
  if (outlineVis > 0.04 && uFill > 0.05) {
    float dPrey = mapPreyBody(p, bCenter, bRad);
    // Shrink prey slightly deeper as it softens so outlines naturally melt into a smooth dome
    float pushOffset = mix(0.055, -0.025, outlineVis);
    float dPreyAdj = dPrey + pushOffset;
    // Tight smin when fresh -> distinct diagonal thigh/head/butt ridges; wider smin as slurry rises!
    float wrapK = mix(0.16, 0.052, outlineVis);
    d = smin(dBelly, dPreyAdj, wrapK);
    bulgeMask = clamp((dBelly - d) * 16.0, 0.0, 1.0);
    // Detect stretched valleys right alongside limb ridges for realistic soft crease shadows
    valleyMask = clamp(exp(-abs(dBelly - dPreyAdj) * 18.0) * outlineVis, 0.0, 1.0);
  }

  // Anatomical vertical stretched navel (dimple when <85%, gently pops outward like Ref #1 & #8 when >90%!)
  float f = clamp(uFill, 0.0, 1.45);
  float navY = bCenter.y - bRad.y * 0.16;
  float navZ = bCenter.z + bRad.z * 0.97;
  vec3 np = p - vec3(0.0, navY, navZ);
  if (f < 0.88) {
    float dNav = sdEllipsoid(np, vec3(0.022 + f * 0.01, 0.058 + f * 0.02, 0.042));
    d = smax(d, -dNav, 0.018);
  } else {
    // Stretched vertical crease + slightly popped-out navel button
    float dSlit = sdEllipsoid(np, vec3(0.016, 0.075, 0.026));
    float dOutie = sdEllipsoid(np - vec3(0.0, 0.0, 0.008), vec3(0.028, 0.036, 0.022));
    d = smax(d, -dSlit, 0.014);
    d = smin(d, dOutie, 0.016);
  }

  return vec3(d, bulgeMask, valleyMask);
}

vec3 calcNormal(vec3 p) {
  vec2 e = vec2(0.0022, -0.0022);
  return normalize(
    e.xyy * mapScene(p + e.xyy).x +
    e.yyx * mapScene(p + e.yyx).x +
    e.yxy * mapScene(p + e.yxy).x +
    e.xxx * mapScene(p + e.xxx).x
  );
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);

  // Orbit camera smoothly around the belly
  vec3 ro = vec3(0.0, -0.06, 2.52);
  vec3 rd = normalize(vec3(uv, -1.78));
  mat2 ry = rot2(uYaw);
  ro.xz = ry * ro.xz;
  rd.xz = ry * rd.xz;

  vec3 bg = mix(vec3(0.072, 0.078, 0.11), vec3(0.042, 0.046, 0.068), length(uv) * 1.15);

  // Raymarch outer belly skin
  float t = 0.0;
  float hit = 0.0;
  vec3 hitRes = vec3(0.0);
  for (int i = 0; i < 72; i++) {
    vec3 p = ro + rd * t;
    vec3 res = mapScene(p);
    if (res.x < 0.002) {
      hit = 1.0;
      hitRes = res;
      break;
    }
    if (t > 4.2) break;
    t += res.x * 0.82;
  }

  vec3 col = bg;
  if (hit > 0.5) {
    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    vec3 v = -rd;

    // Soft top/back fade so the belly sits naturally in the card with no hard mannequin cutoffs
    float vFade = smoothstep(0.92, 0.58, abs(p.y)) * smoothstep(-0.62, -0.24, p.z);

    vec3 lKey = normalize(vec3(-0.42, 0.64, 0.82));
    vec3 lFill = normalize(vec3(0.68, -0.18, 0.45));

    float diff = clamp(dot(n, lKey), 0.0, 1.0);
    float wrapDiff = clamp((dot(n, lKey) + 0.55) / 1.55, 0.0, 1.0);
    float fillDiff = clamp((dot(n, lFill) + 0.4) / 1.4, 0.0, 1.0);
    float fresnel = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.5);

    // 3-step soft ambient occlusion — makes limb valleys & navel creases pop with real anatomical depth!
    float ao1 = clamp(mapScene(p + n * 0.035).x / 0.035, 0.0, 1.0);
    float ao2 = clamp(mapScene(p + n * 0.09).x / 0.09, 0.0, 1.0);
    float ao = clamp(0.38 + 0.34 * ao1 + 0.28 * ao2, 0.25, 1.0);
    ao *= (1.0 - hitRes.z * 0.22); // deepen soft valley shadows between stretched limbs

    // Soft matte-satin human skin shading (NO harsh plastic/latex glare!)
    vec3 skin = mix(uSkinDark, uSkinMid, smoothstep(0.0, 0.58, wrapDiff));
    skin = mix(skin, uSkinLight, smoothstep(0.45, 1.0, diff) * 0.82);
    skin += uSkinMid * fillDiff * 0.14;

    // Warm reddish subsurface scattering + gentle stretch flush
    float sss = pow(1.0 - diff, 2.0) * wrapDiff * 0.24;
    vec3 flushCol = vec3(0.84, 0.28, 0.36);
    float stretchAmt = clamp((uFill - 0.5) * 0.42 + hitRes.y * 0.28, 0.0, 0.38);
    vec3 shaded = skin * ao + vec3(0.92, 0.34, 0.26) * sss;
    shaded = mix(shaded, flushCol, stretchAmt * 0.3);

    // Soft broad satin sheen (never blinding plastic blobs!)
    float spec = pow(clamp(dot(reflect(-lKey, n), v), 0.0, 1.0), 22.0);
    shaded += vec3(1.0, 0.94, 0.90) * spec * (0.07 + clamp(uFill, 0.0, 1.2) * 0.08 + hitRes.y * 0.10);
    shaded += uSkinLight * fresnel * 0.14;

    if (uXray > 0.5) {
      // Conforming X-Ray: translucent outer belly skin over the REAL inset teardrop cavity + shadowed 3D prey!
      vec3 shellCol = mix(bg, shaded, 0.14 + fresnel * 0.54);

      vec3 bCenter, bRad;
      mapBellyBase(p, bCenter, bRad);
      float cavBot = bCenter.y - bRad.y * 0.92;
      float cavTop = bCenter.y + bRad.y * 0.86;
      float liqFrac = clamp(uAcid * 0.40 + clamp(uFill, 0.0, 1.1) * 0.52, 0.14, 0.94);

      // Step through the interior of the REAL belly shape
      vec3 acidCol = mix(vec3(0.18, 0.82, 0.52), vec3(0.86, 0.62, 0.24), clamp(uSlurry, 0.0, 1.0));
      vec3 airCol = mix(vec3(0.42, 0.48, 0.55), vec3(0.24, 0.66, 0.90), uO2);

      float innerT = t + 0.05;
      float preyShadow = 0.0;
      float liqAccum = 0.0;
      float airAccum = 0.0;
      float surfGlow = 0.0;

      for (int j = 0; j < 26; j++) {
        vec3 pi = ro + rd * innerT;
        vec3 bc2, br2;
        float dCav = mapBellyBase(pi, bc2, br2) + 0.045;
        if (dCav > 0.02) break; // exited far side of belly cavity

        float wave = sin(pi.x * 10.0 + uTime * 3.0) * 0.016 + cos(pi.z * 9.0 - uTime * 2.3) * 0.012;
        float liqY = mix(cavBot, cavTop, liqFrac) + wave;

        if (pi.y < liqY) {
          liqAccum += 0.055;
          surfGlow = max(surfGlow, exp(-abs(pi.y - liqY) * 32.0));
        } else {
          airAccum += 0.022;
        }

        if (uHasPrey > 0.5 && uPreyProg < 0.96) {
          float dp = mapPreyBody(pi, bc2, br2);
          if (dp < 0.03) {
            preyShadow = max(preyShadow, clamp((0.03 - dp) * 18.0, 0.0, 0.85));
          }
        }
        innerT += 0.042;
      }

      vec3 innerCol = bg;
      innerCol = mix(innerCol, airCol * 0.55, clamp(airAccum, 0.0, 0.48));
      innerCol = mix(innerCol, acidCol * 0.85 + vec3(0.6, 0.95, 0.78) * surfGlow * 0.35, clamp(liqAccum, 0.0, 0.84));
      // Shadowed 3D articulated prey silhouette suspended inside the cavity!
      innerCol = mix(innerCol, vec3(0.14, 0.09, 0.12), preyShadow * 0.72);

      shellCol = mix(innerCol, shellCol, clamp(0.24 + fresnel * 0.65, 0.0, 0.92));
      if (uFill > 1.0) {
        shellCol += vec3(0.95, 0.25, 0.38) * fresnel * 0.42;
      }
      col = mix(bg, shellCol, vFade);
    } else {
      if (uFill > 1.0) {
        shaded += vec3(0.92, 0.22, 0.34) * fresnel * 0.28;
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

function postureToCode(posture: PreyPosture | undefined): number {
  if (posture === 'inverted') return 1
  if (posture === 'folded') return 2
  if (posture === 'crouched' || posture === 'upright') return 3
  if (posture === 'sprawled') return 4
  return 0 // curled
}

function getPreyUniforms(state: BioState, t: BellyTelemetry) {
  const stomachPrey = state.items.filter((i) => i.organ === 'stomach' && i.type === 'Prey')
  if (stomachPrey.length === 0 || t.solidL < 0.5) {
    return { hasPrey: 0, prog: 1, postureCode: 0, depthY: 0, struggle: 0 }
  }
  const primary: OrganItem = stomachPrey[0]
  const struggle =
    primary.lifeState === 'dead' || primary.sleeping || primary.hold
      ? 0.06
      : clamp(0.32 + primary.struggleRate / 18, 0.2, 1.0)
  return {
    hasPrey: 1,
    prog: clamp(primary.progress / 100, 0, 1),
    postureCode: postureToCode(primary.posture),
    depthY: ((primary.depthPct ?? 50) - 50) / 190,
    struggle,
  }
}

// Persistent camera angle across re-renders
let savedYaw = 0
let lastMode: BellyViewMode = 'front'

/**
 * WebGL 3D Belly v2:
 * Heavy gravity-weighted teardrop belly with articulated 3D capsule prey outlines
 * (Curled, Inverted, Folded, Crouched, Sprawled), soft matte-satin skin shading,
 * stretched vertical/popped navel, conforming X-Ray cavity, drag-to-rotate,
 * tap-to-jiggle, and fullscreen viewer.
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
  const locHasPrey = u('uHasPrey')
  const locPreyProg = u('uPreyProg')
  const locPosture = u('uPosture')
  const locDepthY = u('uDepthY')
  const locSkinL = u('uSkinLight')
  const locSkinM = u('uSkinMid')
  const locSkinD = u('uSkinDark')

  const palette = resolveSkinPalette(state.character.skinTone ?? 'light', state.character.skinCustomHex)
  const skinL = hexToRgb01(palette[0])
  const skinM = hexToRgb01(palette[1])
  const skinD = hexToRgb01(palette[3])
  const preyU = getPreyUniforms(state, t)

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
    if (!moved) jiggle = 1.0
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
    gl.uniform1f(locStruggle, preyU.struggle)
    gl.uniform1f(locJiggle, jiggle)
    gl.uniform1f(locXray, curMode === 'xray' ? 1.0 : 0.0)
    gl.uniform1f(locHasPrey, preyU.hasPrey)
    gl.uniform1f(locPreyProg, preyU.prog)
    gl.uniform1f(locPosture, preyU.postureCode)
    gl.uniform1f(locDepthY, preyU.depthY)
    gl.uniform3f(locSkinL, skinL[0], skinL[1], skinL[2])
    gl.uniform3f(locSkinM, skinM[0], skinM[1], skinM[2])
    gl.uniform3f(locSkinD, skinD[0], skinD[1], skinD[2])

    gl.drawArrays(gl.TRIANGLES, 0, 6)
    rafId = requestAnimationFrame(frame)
  }

  rafId = requestAnimationFrame(frame)
  return wrap
}
