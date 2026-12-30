import { computeColonTelemetry } from '../shared/telemetry.ts'
import type { BellyTelemetry, BioState, OrganItem } from '../shared/schema'

export type BellyViewMode = 'front' | 'side' | 'xray'

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

function zoneColor(pct: number): string {
  if (pct < 35) return '#ef4444'
  if (pct < 65) return '#f59e0b'
  return '#34d399'
}

interface BellyGeometry {
  frontPath: string
  sidePath: string
  frontNavel: { x: number; y: number; sx: number; sy: number; op: number }
  sideNavel: { x: number; y: number; sx: number; sy: number; op: number }
  flushOp: number
  sheenOp: number
  stretchOp: number
  veinOp: number
  gravOp: number
}

function getBellyGeometry(t: BellyTelemetry): BellyGeometry {
  const f = t.fillPct
  const isMelted = t.slurryRatio >= 0.65 && f >= 25 && f < 105

  if (isMelted) {
    return {
      frontPath: 'M 122,28 C 156,28 184,68 202,124 C 218,178 192,216 122,216 C 52,216 26,178 42,124 C 60,68 88,28 122,28 Z',
      sidePath: 'M 58,52 C 118,52 166,84 176,134 C 184,180 144,214 72,212 C 30,210 20,178 20,132 C 20,86 28,52 58,52 Z',
      frontNavel: { x: 122, y: 146, sx: 1.1, sy: 0.88, op: 0.85 },
      sideNavel: { x: 175, y: 144, sx: 1, sy: 1, op: 0.85 },
      flushOp: 0.22,
      sheenOp: 0.24,
      stretchOp: 0,
      veinOp: 0,
      gravOp: 0.56,
    }
  }

  if (f >= 135) {
    // Colossal / Bursting
    return {
      frontPath: 'M 122,2 C 200,-1 240,44 241,129 C 242,202 200,226 122,226 C 44,226 2,202 3,129 C 4,44 44,-1 122,2 Z',
      sidePath: 'M 56,3 C 180,-4 234,42 238,130 C 242,204 186,226 68,223 C 14,221 6,174 6,114 C 6,54 14,6 56,3 Z',
      frontNavel: { x: 122, y: 148, sx: 1.4, sy: 0.56, op: 0.62 },
      sideNavel: { x: 236, y: 134, sx: 0.96, sy: 0.66, op: 0.65 },
      flushOp: 0.72,
      sheenOp: 0.68,
      stretchOp: 0.86,
      veinOp: 0.34,
      gravOp: 0.14,
    }
  }
  if (f >= 110) {
    // Overstuffed / Overhanging
    return {
      frontPath: 'M 122,7 C 194,5 233,48 235,127 C 237,196 196,222 122,222 C 48,222 7,196 9,127 C 11,48 50,5 122,7 Z',
      sidePath: 'M 58,9 C 166,4 220,48 224,128 C 228,196 174,220 66,217 C 18,215 11,172 11,114 C 11,56 18,12 58,9 Z',
      frontNavel: { x: 122, y: 143, sx: 1.3, sy: 0.72, op: 0.76 },
      sideNavel: { x: 222, y: 132, sx: 1.04, sy: 0.78, op: 0.78 },
      flushOp: 0.54,
      sheenOp: 0.48,
      stretchOp: 0.62,
      veinOp: 0.2,
      gravOp: 0.1,
    }
  }
  if (f >= 92) {
    // Human-Sized
    return {
      frontPath: 'M 122,13 C 188,12 224,54 226,125 C 228,188 190,217 122,217 C 54,217 16,188 18,125 C 20,54 56,12 122,13 Z',
      sidePath: 'M 58,15 C 150,12 204,54 208,126 C 212,188 160,214 64,210 C 22,208 15,168 15,114 C 15,60 22,17 58,15 Z',
      frontNavel: { x: 122, y: 138, sx: 1.2, sy: 0.9, op: 0.88 },
      sideNavel: { x: 206, y: 129, sx: 1.08, sy: 0.92, op: 0.9 },
      flushOp: 0.38,
      sheenOp: 0.3,
      stretchOp: 0.32,
      veinOp: 0,
      gravOp: 0.08,
    }
  }
  if (f >= 75) {
    // Triplets
    return {
      frontPath: 'M 122,20 C 180,20 212,60 214,122 C 216,180 182,210 122,210 C 62,210 28,180 30,122 C 32,60 64,20 122,20 Z',
      sidePath: 'M 56,22 C 134,22 182,60 186,124 C 190,180 142,206 60,204 C 24,202 18,164 18,114 C 18,64 24,22 56,22 Z',
      frontNavel: { x: 122, y: 134, sx: 1.12, sy: 1.05, op: 0.92 },
      sideNavel: { x: 185, y: 126, sx: 1.08, sy: 1.04, op: 0.92 },
      flushOp: 0.26,
      sheenOp: 0.16,
      stretchOp: 0.1,
      veinOp: 0,
      gravOp: 0.06,
    }
  }
  if (f >= 58) {
    // Twins
    return {
      frontPath: 'M 122,26 C 174,26 202,62 204,120 C 206,174 174,202 122,202 C 70,202 38,174 40,120 C 42,62 70,26 122,26 Z',
      sidePath: 'M 52,27 C 118,27 158,64 162,122 C 166,172 122,200 56,197 C 24,195 20,161 20,114 C 20,67 24,27 52,27 Z',
      frontNavel: { x: 122, y: 128, sx: 1.04, sy: 1.02, op: 0.94 },
      sideNavel: { x: 160, y: 123, sx: 1.02, sy: 1.0, op: 0.94 },
      flushOp: 0.2,
      sheenOp: 0.1,
      stretchOp: 0,
      veinOp: 0,
      gravOp: 0.05,
    }
  }
  if (f >= 38) {
    // Full Term
    return {
      frontPath: 'M 122,32 C 166,32 190,66 192,118 C 194,166 166,194 122,194 C 78,194 50,166 52,118 C 54,66 78,32 122,32 Z',
      sidePath: 'M 48,32 C 98,32 132,66 134,119 C 136,165 100,192 50,192 C 24,191 20,159 20,114 C 20,69 24,32 48,32 Z',
      frontNavel: { x: 122, y: 123, sx: 0.96, sy: 0.96, op: 0.95 },
      sideNavel: { x: 133, y: 121, sx: 0.95, sy: 0.95, op: 0.95 },
      flushOp: 0.16,
      sheenOp: 0.06,
      stretchOp: 0,
      veinOp: 0,
      gravOp: 0.04,
    }
  }
  if (f >= 22) {
    // Mid-Pregnancy
    return {
      frontPath: 'M 122,38 C 160,38 178,70 180,118 C 182,162 160,188 122,188 C 84,188 62,162 64,118 C 66,70 84,38 122,38 Z',
      sidePath: 'M 44,36 C 82,38 108,70 110,118 C 112,160 82,188 46,189 C 24,189 20,157 20,114 C 20,71 24,36 44,36 Z',
      frontNavel: { x: 122, y: 120, sx: 0.88, sy: 0.88, op: 0.95 },
      sideNavel: { x: 109, y: 120, sx: 0.88, sy: 0.88, op: 0.95 },
      flushOp: 0.12,
      sheenOp: 0,
      stretchOp: 0,
      veinOp: 0,
      gravOp: 0.02,
    }
  }
  if (f >= 12) {
    // Bloated
    return {
      frontPath: 'M 122,42 C 154,42 170,74 172,116 C 174,158 154,184 122,184 C 90,184 70,158 72,116 C 74,74 90,42 122,42 Z',
      sidePath: 'M 40,39 C 68,44 90,76 92,119 C 94,157 68,185 42,187 C 24,188 20,156 20,114 C 20,72 24,38 40,39 Z',
      frontNavel: { x: 122, y: 118, sx: 0.82, sy: 0.82, op: 0.95 },
      sideNavel: { x: 91, y: 120, sx: 0.82, sy: 0.82, op: 0.95 },
      flushOp: 0.09,
      sheenOp: 0,
      stretchOp: 0,
      veinOp: 0,
      gravOp: 0,
    }
  }
  if (f >= 5) {
    // Slightly Bloated
    return {
      frontPath: 'M 122,44 C 150,44 163,75 164,115 C 165,155 150,181 122,181 C 94,181 79,155 80,115 C 81,75 94,44 122,44 Z',
      sidePath: 'M 38,40 C 56,50 72,80 75,119 C 77,155 60,183 40,185 C 24,186 20,156 20,114 C 20,72 24,39 38,40 Z',
      frontNavel: { x: 122, y: 117, sx: 0.78, sy: 0.78, op: 0.95 },
      sideNavel: { x: 74, y: 119, sx: 0.78, sy: 0.78, op: 0.95 },
      flushOp: 0.06,
      sheenOp: 0,
      stretchOp: 0,
      veinOp: 0,
      gravOp: 0,
    }
  }
  // Flat
  return {
    frontPath: 'M 122,46 C 146,46 158,76 158,114 C 158,152 146,180 122,180 C 98,180 86,152 86,114 C 86,76 98,46 122,46 Z',
    sidePath: 'M 36,42 C 50,44 56,80 58,116 C 60,150 50,182 36,184 C 24,185 20,156 20,114 C 20,72 24,41 36,42 Z',
    frontNavel: { x: 122, y: 116, sx: 0.74, sy: 0.74, op: 0.95 },
    sideNavel: { x: 57, y: 116, sx: 0.72, sy: 0.72, op: 0.95 },
    flushOp: 0.04,
    sheenOp: 0,
    stretchOp: 0,
    veinOp: 0,
    gravOp: 0,
  }
}

function getMotionClass(state: BioState, t: BellyTelemetry): string {
  const livePrey = state.items.filter((i) => i.organ === 'stomach' && i.type === 'Prey' && i.lifeState !== 'dead')
  const maxStruggle = livePrey.reduce((m, i) => Math.max(m, i.struggleRate), 0)
  if (maxStruggle >= 10) return 'bt2-m-frantic'
  if (maxStruggle >= 4) return 'bt2-m-active'
  if (livePrey.length > 0 && t.fillPct >= 10) return 'bt2-m-twitch'
  if (state.activity === 'active' || state.activity === 'strenuous') return 'bt2-m-walk'
  if (t.slurryRatio >= 0.65 && t.fillPct >= 25) return 'bt2-m-waterbed'
  if (t.solidL + t.slurryL > 0.5 && state.acid >= 45) return 'bt2-m-churn'
  return 'bt2-m-still'
}

/**
 * 1. Live Belly Viewer SVG (`front` | `side` | `xray`)
 * Uses organic curved belly silhouettes with multi-layer skin shading, sheen,
 * gravity sag, stretch marks, subsurface prey bulges, and X-Ray internal liquid view.
 * Skin palette uses CSS variables so we can wire character skin tones in later!
 */
export function renderStomachGfx(
  state: BioState,
  t: BellyTelemetry,
  mode: BellyViewMode,
): HTMLElement {
  const wrap = document.createElement('div')
  wrap.className = 'bt2-gfx-box'

  const bodyType = state.character.bodyType ?? 'humanoid'
  const motionCls = getMotionClass(state, t)
  const isOver = t.fillPct > 100

  // Non-human archetype Belly SVGs (Plant Pitcher, Slime Core, Serpentine Bulge, Feral Underbelly)
  if (bodyType !== 'humanoid') {
    const fillFrac = clamp(t.fillPct / 115, 0.08, 1.05)
    const bulgeScale = (0.74 + fillFrac * 0.4).toFixed(2)
    const fluidY = (205 - clamp((state.acid / 100) * 0.35 + fillFrac * 0.65, 0.1, 0.94) * 155).toFixed(1)
    const waveSpeed = Math.max(2.4, 6.2 - (t.loudnessPct / 100) * 3.4).toFixed(2)
    const strokeCol = isOver ? '#f43f5e' : 'var(--bt2-skin-4, #334155)'

    if (bodyType === 'plant') {
      const podPath = `M 84,36 C 68,54 46,94 52,146 C 58,192 88,216 122,216 C 156,216 186,192 192,146 C 198,94 176,54 160,36 Z`
      wrap.innerHTML = `
        <div class="bt2-stage">
          <svg viewBox="0 0 244 230" class="bt2-svg-belly ${motionCls}">
            <defs>
              <radialGradient id="btPodSkin" cx="38%" cy="32%" r="70%">
                <stop offset="0%" stop-color="var(--bt2-skin-0, #9be090)"/>
                <stop offset="50%" stop-color="var(--bt2-skin-1, #5ea35c)"/>
                <stop offset="100%" stop-color="var(--bt2-skin-3, #245228)"/>
              </radialGradient>
              <linearGradient id="btNectar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="rgba(217, 249, 157, 0.78)"/>
                <stop offset="100%" stop-color="rgba(101, 163, 13, 0.92)"/>
              </linearGradient>
              <clipPath id="btPodClip"><path d="${podPath}"/></clipPath>
            </defs>
            <g transform="translate(122,126) scale(${bulgeScale},1) translate(-122,-126)">
              <path d="${podPath}" fill="url(#btPodSkin)" fill-opacity="${mode === 'xray' ? '0.42' : '0.88'}" stroke="${strokeCol}" stroke-width="2"/>
              <g clip-path="url(#btPodClip)">
                <g class="bt2-wave" style="animation-duration:${waveSpeed}s">
                  <path d="M -40 ${fluidY} Q 15 ${(Number(fluidY) - 6).toFixed(1)} 70 ${fluidY} T 180 ${fluidY} T 290 ${fluidY} T 400 ${fluidY} L 400 240 L -40 240 Z" fill="url(#btNectar)" opacity="${mode === 'xray' ? '0.92' : '0.46'}"/>
                </g>
                <path d="M 122,42 L 122,212 M 86,78 C 98,108 106,144 104,196 M 158,78 C 146,108 138,144 140,196" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.3"/>
                <circle cx="102" cy="186" r="3" fill="rgba(255,255,255,0.55)" class="bt2-bubble" style="animation-duration:2.8s"/>
                <circle cx="142" cy="194" r="2.4" fill="rgba(255,255,255,0.5)" class="bt2-bubble" style="animation-duration:3.4s;animation-delay:-1.2s"/>
              </g>
              <ellipse cx="122" cy="36" rx="42" ry="12" fill="var(--bt2-skin-2, #3c7a3e)" stroke="${strokeCol}" stroke-width="1.8"/>
              <ellipse cx="122" cy="36" rx="30" ry="7" fill="#182e18" opacity="0.85"/>
            </g>
          </svg>
        </div>
      `
      return wrap
    }

    if (bodyType === 'slime') {
      const w = 52 + fillFrac * 36
      const h = 46 + fillFrac * 36
      const topY = (196 - h * 1.65).toFixed(1)
      const leftX = (122 - w).toFixed(1)
      const rightX = (122 + w).toFixed(1)
      const slimePath = `M 36,196 C 30,176 ${leftX},${(196 - h * 0.6).toFixed(1)} ${(122 - w * 0.72).toFixed(1)},${(196 - h * 1.25).toFixed(1)} C ${(122 - w * 0.35).toFixed(1)},${topY} ${(122 + w * 0.35).toFixed(1)},${topY} ${(122 + w * 0.72).toFixed(1)},${(196 - h * 1.25).toFixed(1)} C ${rightX},${(196 - h * 0.6).toFixed(1)} 214,176 208,196 C 192,212 52,212 36,196 Z`
      wrap.innerHTML = `
        <div class="bt2-stage">
          <svg viewBox="0 0 244 230" class="bt2-svg-belly ${motionCls}">
            <defs>
              <radialGradient id="btSlimeGrad" cx="38%" cy="28%" r="72%">
                <stop offset="0%" stop-color="var(--bt2-skin-0, #a7f3eb)" stop-opacity="0.92"/>
                <stop offset="52%" stop-color="var(--bt2-skin-1, #4fd1c5)" stop-opacity="${mode === 'xray' ? '0.45' : '0.76'}"/>
                <stop offset="100%" stop-color="var(--bt2-skin-3, #186b66)" stop-opacity="0.9"/>
              </radialGradient>
              <clipPath id="btSlimeClip"><path d="${slimePath}"/></clipPath>
            </defs>
            <!-- Soft puddle shadow -->
            <ellipse cx="122" cy="204" rx="88" ry="12" fill="rgba(0,0,0,0.38)"/>
            <path d="${slimePath}" fill="url(#btSlimeGrad)" stroke="${isOver ? '#f43f5e' : 'rgba(255,255,255,0.48)'}" stroke-width="2"/>
            <g clip-path="url(#btSlimeClip)">
              <!-- Inner suspended gel core / digestive glow -->
              <ellipse cx="122" cy="${(196 - h * 0.72).toFixed(1)}" rx="${(w * 0.56).toFixed(1)}" ry="${(h * 0.52).toFixed(1)}" fill="var(--bt2-skin-0, #a7f3eb)" opacity="${mode === 'xray' ? '0.45' : '0.18'}"/>
              ${
                mode === 'xray'
                  ? `<g class="bt2-wave" style="animation-duration:${waveSpeed}s">
                       <path d="M -40 ${fluidY} Q 15 ${(Number(fluidY) - 6).toFixed(1)} 70 ${fluidY} T 180 ${fluidY} T 290 ${fluidY} T 400 ${fluidY} L 400 240 L -40 240 Z" fill="rgba(167, 243, 235, 0.38)"/>
                     </g>`
                  : ''
              }
              <!-- Wet specular crescent -->
              <path d="M ${(122 - w * 0.52).toFixed(1)},${(196 - h * 1.15).toFixed(1)} Q ${(122 - w * 0.2).toFixed(1)},${(Number(topY) + 14).toFixed(1)} ${(122 + w * 0.12).toFixed(1)},${(Number(topY) + 18).toFixed(1)}" fill="none" stroke="rgba(255,255,255,0.58)" stroke-width="6" stroke-linecap="round"/>
              <circle cx="92" cy="176" r="4" fill="rgba(255,255,255,0.52)" class="bt2-bubble" style="animation-duration:3.2s"/>
              <circle cx="146" cy="184" r="3" fill="rgba(255,255,255,0.48)" class="bt2-bubble" style="animation-duration:2.6s;animation-delay:-1s"/>
            </g>
          </svg>
        </div>
      `
      return wrap
    }

    if (bodyType === 'serpentine') {
      // Continuous sculpted serpentine mid-body that seamlessly swells from slender (0%) to heavy prey bulge (100%+)
      const bulge = t.fillPct < 3 ? 0 : clamp(t.fillPct / 105, 0.12, 1.1) * 44
      const topMidY = (94 - bulge * 0.55).toFixed(1)
      const botMidY = (132 + bulge * 1.05).toFixed(1)
      const snakePath = `M 14,104 C 46,96 76,${topMidY} 122,${topMidY} C 168,${topMidY} 198,96 230,108 C 234,116 234,124 230,130 C 198,128 168,${botMidY} 122,${botMidY} C 76,${botMidY} 46,128 14,126 C 10,120 10,110 14,104 Z`
      // Ventral belly scute ridges along the underside that visibly stretch over the bulge
      const scutes = [46, 68, 92, 116, 140, 164, 188]
        .map((sx) => {
          const dist = Math.abs(sx - 122) / 90
          const localDrop = Math.max(0, 1 - dist * dist) * bulge * 0.9
          const y1 = (122 + localDrop * 0.72).toFixed(1)
          const y2 = (130 + localDrop * 1.02).toFixed(1)
          return `<path d="M ${sx},${y1} Q ${(sx + 6).toFixed(1)},${y2} ${(sx + 12).toFixed(1)},${y1}" fill="none" stroke="rgba(255,244,220,0.34)" stroke-width="1.6" stroke-linecap="round"/>`
        })
        .join('')
      const serpFluidY = (Number(botMidY) - clamp((state.acid / 100) * 0.35 + fillFrac * 0.58, 0.12, 0.9) * (Number(botMidY) - Number(topMidY))).toFixed(1)

      wrap.innerHTML = `
        <div class="bt2-stage">
          <svg viewBox="0 0 244 230" class="bt2-svg-belly ${motionCls}">
            <defs>
              <linearGradient id="btSerpBody" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="var(--bt2-skin-2, #3c7a3e)"/>
                <stop offset="48%" stop-color="var(--bt2-skin-1, #5ea35c)"/>
                <stop offset="78%" stop-color="var(--bt2-skin-0, #9be090)"/>
                <stop offset="100%" stop-color="var(--bt2-skin-3, #245228)"/>
              </linearGradient>
              <clipPath id="btSerpClip"><path d="${snakePath}"/></clipPath>
            </defs>
            <!-- Soft ground shadow beneath bulge -->
            <ellipse cx="122" cy="${(Number(botMidY) + 12).toFixed(1)}" rx="${(70 + bulge * 0.6).toFixed(1)}" ry="10" fill="rgba(0,0,0,0.34)"/>
            <!-- Continuous sculpted serpentine body -->
            <path d="${snakePath}" fill="url(#btSerpBody)" fill-opacity="${mode === 'xray' ? '0.38' : '0.96'}" stroke="${strokeCol}" stroke-width="2" stroke-linejoin="round"/>
            <g clip-path="url(#btSerpClip)">
              ${
                mode === 'xray'
                  ? `<g class="bt2-wave" style="animation-duration:${waveSpeed}s">
                       <path d="M -40 ${serpFluidY} Q 15 ${(Number(serpFluidY) - 5).toFixed(1)} 70 ${serpFluidY} T 180 ${serpFluidY} T 290 ${serpFluidY} T 400 ${serpFluidY} L 400 240 L -40 240 Z" fill="rgba(52, 211, 153, 0.56)"/>
                     </g>
                     <circle cx="106" cy="${(Number(botMidY) - 10).toFixed(1)}" r="2.6" fill="rgba(255,255,255,0.52)" class="bt2-bubble" style="animation-duration:2.8s"/>
                     <circle cx="138" cy="${(Number(botMidY) - 14).toFixed(1)}" r="2.2" fill="rgba(255,255,255,0.48)" class="bt2-bubble" style="animation-duration:3.4s;animation-delay:-1s"/>`
                  : `<!-- Glossy dorsal ridge highlight & subtle scale sheen -->
                     <path d="M 28,108 C 68,${(Number(topMidY) + 8).toFixed(1)} 176,${(Number(topMidY) + 8).toFixed(1)} 216,112" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="4.5" stroke-linecap="round"/>
                     ${scutes}`
              }
            </g>
          </svg>
        </div>
      `
      return wrap
    }

    // Feral / Quadruped anatomical torso & hanging underbelly
    const sagY = (128 + (t.fillPct < 3 ? 0 : fillFrac * 68)).toFixed(1)
    const feralPath = `M 24,78 C 58,64 176,62 218,76 C 224,96 220,122 204,132 C 186,144 176,${sagY} 122,${sagY} C 68,${sagY} 54,140 36,130 C 22,120 18,96 24,78 Z`
    wrap.innerHTML = `
      <div class="bt2-stage">
        <svg viewBox="0 0 244 230" class="bt2-svg-belly ${motionCls}">
          <defs>
            <radialGradient id="btFeralSkin" cx="44%" cy="32%" r="70%">
              <stop offset="0%" stop-color="var(--bt2-skin-0, #e8bb84)"/>
              <stop offset="52%" stop-color="var(--bt2-skin-1, #c28b52)"/>
              <stop offset="100%" stop-color="var(--bt2-skin-4, #3d240e)"/>
            </radialGradient>
            <clipPath id="btFeralClip"><path d="${feralPath}"/></clipPath>
          </defs>
          <ellipse cx="122" cy="${(Number(sagY) + 10).toFixed(1)}" rx="76" ry="9" fill="rgba(0,0,0,0.32)"/>
          <path d="${feralPath}" fill="url(#btFeralSkin)" fill-opacity="${mode === 'xray' ? '0.36' : '0.96'}" stroke="${strokeCol}" stroke-width="2"/>
          <g clip-path="url(#btFeralClip)">
            ${
              mode === 'xray'
                ? `<g class="bt2-wave" style="animation-duration:${waveSpeed}s">
                     <path d="M -40 ${fluidY} Q 15 ${(Number(fluidY) - 6).toFixed(1)} 70 ${fluidY} T 180 ${fluidY} T 290 ${fluidY} T 400 ${fluidY} L 400 240 L -40 240 Z" fill="rgba(52, 211, 153, 0.54)"/>
                   </g>
                   <circle cx="104" cy="${(Number(sagY) - 14).toFixed(1)}" r="2.8" fill="rgba(255,255,255,0.5)" class="bt2-bubble" style="animation-duration:2.9s"/>`
                : `<path d="M 46,84 C 86,74 158,74 198,84" fill="none" stroke="rgba(255,244,232,0.24)" stroke-width="6" stroke-linecap="round"/>
                   <ellipse cx="122" cy="${(Number(sagY) - 24).toFixed(1)}" rx="44" ry="16" fill="rgba(255,244,232,0.16)"/>`
            }
          </g>
        </svg>
      </div>
    `
    return wrap
  }

  const g = getBellyGeometry(t)
  const showSubsurface =
    (motionCls === 'bt2-m-twitch' || motionCls === 'bt2-m-active' || motionCls === 'bt2-m-frantic') &&
    t.fillPct >= 10

  // Shared SVG defs (skin tones parameterized via CSS custom properties)
  const sharedDefs = `
    <radialGradient id="btSkin" cx="38%" cy="32%" r="68%" fx="34%" fy="28%">
      <stop offset="0%" stop-color="var(--bt2-skin-0, #ffe7d6)"/>
      <stop offset="34%" stop-color="var(--bt2-skin-1, #f0bc9e)"/>
      <stop offset="68%" stop-color="var(--bt2-skin-2, #c9886a)"/>
      <stop offset="91%" stop-color="var(--bt2-skin-3, #874d36)"/>
      <stop offset="100%" stop-color="var(--bt2-skin-4, #5c301f)"/>
    </radialGradient>
    <radialGradient id="btFlush" cx="54%" cy="54%" r="54%">
      <stop offset="0%" stop-color="#e84862" stop-opacity=".75"/>
      <stop offset="58%" stop-color="#e84862" stop-opacity=".28"/>
      <stop offset="100%" stop-color="#e84862" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="btSheen" cx="36%" cy="28%" r="42%">
      <stop offset="0%" stop-color="#fff8f2" stop-opacity=".78"/>
      <stop offset="48%" stop-color="#ffe6d6" stop-opacity=".24"/>
      <stop offset="100%" stop-color="#ffe6d6" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="btRim" cx="46%" cy="44%" r="56%">
      <stop offset="0%" stop-color="#40180e" stop-opacity="0"/>
      <stop offset="72%" stop-color="#40180e" stop-opacity=".06"/>
      <stop offset="90%" stop-color="#3d170d" stop-opacity=".38"/>
      <stop offset="100%" stop-color="#290d06" stop-opacity=".74"/>
    </radialGradient>
    <linearGradient id="btGrav" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#38130a" stop-opacity="0"/>
      <stop offset="68%" stop-color="#38130a" stop-opacity="0"/>
      <stop offset="88%" stop-color="#38130a" stop-opacity=".34"/>
      <stop offset="100%" stop-color="#240a05" stop-opacity=".68"/>
    </linearGradient>
    <filter id="btSubB" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="7"/>
    </filter>
    <filter id="btSoftB" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="1"/>
    </filter>
  `

  if (mode === 'xray') {
    // X-Ray uses the exact same organic Front belly path as its clipped container!
    const slurryFill = t.capacityL > 0 ? clamp(t.slurryL / t.capacityL, 0, 1.1) : 0
    const fluidFrac = clamp((state.acid / 100) * 0.44 + slurryFill * 0.72, 0.08, 0.96)
    const liquidY = 216 - fluidFrac * 194

    const sr = clamp(t.slurryRatio, 0, 1)
    const liqHue = Math.round(145 - sr * 118)
    const liqTop = `hsla(${liqHue}, 70%, 54%, 0.8)`
    const liqBot = `hsla(${liqHue}, 72%, 38%, 0.94)`

    const o2 = clamp(state.oxygenPct, 0, 100)
    const airColor =
      o2 > 60
        ? 'rgba(56, 189, 248, 0.16)'
        : o2 > 25
          ? 'rgba(245, 158, 11, 0.16)'
          : 'rgba(148, 163, 184, 0.14)'

    const bubbleCount = Math.min(9, Math.max(2, Math.round(t.loudnessPct / 18 + t.gasL * 0.6)))
    const bubbleDur = Math.max(1.4, 4.2 - (t.loudnessPct / 100) * 2.4).toFixed(2)
    const bubblesSvg: string[] = []
    for (let i = 0; i < bubbleCount; i++) {
      const bx = 66 + ((i * 29) % 112)
      const r = 2 + (i % 3) * 1.4
      const delay = ((i * 0.45) % Number(bubbleDur)).toFixed(2)
      bubblesSvg.push(
        `<circle cx="${bx}" cy="202" r="${r}" fill="rgba(255,255,255,0.48)" class="bt2-bubble" style="animation-duration:${bubbleDur}s;animation-delay:-${delay}s"/>`,
      )
    }

    const waveSpeed = Math.max(2.2, 6.5 - (t.loudnessPct / 100) * 3.8).toFixed(2)
    const strokeCol = isOver ? '#f43f5e' : 'rgba(255,255,255,0.36)'

    wrap.innerHTML = `
      <div class="bt2-stage">
        <svg viewBox="0 0 244 230" class="bt2-svg-belly ${motionCls}">
          <defs>
            <clipPath id="btXrayClip"><path d="${g.frontPath}"/></clipPath>
            <linearGradient id="btLiqGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${liqTop}"/>
              <stop offset="100%" stop-color="${liqBot}"/>
            </linearGradient>
          </defs>
          <path d="${g.frontPath}" fill="${airColor}" stroke="${strokeCol}" stroke-width="${isOver ? 2.4 : 1.7}"/>
          <g clip-path="url(#btXrayClip)">
            <g class="bt2-wave" style="animation-duration:${waveSpeed}s">
              <path d="M -40 ${liquidY.toFixed(1)} Q 15 ${(liquidY - 7).toFixed(1)} 70 ${liquidY.toFixed(1)} T 180 ${liquidY.toFixed(1)} T 290 ${liquidY.toFixed(1)} T 400 ${liquidY.toFixed(1)} L 400 240 L -40 240 Z" fill="url(#btLiqGrad)"/>
            </g>
            ${bubblesSvg.join('')}
          </g>
          <path d="${g.frontPath}" fill="none" stroke="${strokeCol}" stroke-width="${isOver ? 2.4 : 1.7}"/>
        </svg>
      </div>
    `
    return wrap
  }

  // Front or Side organic shaded belly
  const isSide = mode === 'side'
  const pathD = isSide ? g.sidePath : g.frontPath
  const nav = isSide ? g.sideNavel : g.frontNavel
  const clipId = isSide ? 'btClipS' : 'btClipF'
  const subBulges = showSubsurface
    ? isSide
      ? `<g class="bt2-sub-a" filter="url(#btSubB)"><ellipse cx="148" cy="78" rx="30" ry="22" fill="#ffe7d6" opacity=".72" transform="rotate(26 148 78)"/></g>
         <g class="bt2-sub-b" filter="url(#btSubB)"><ellipse cx="140" cy="154" rx="28" ry="20" fill="#fad2b8" opacity=".66" transform="rotate(-22 140 154)"/></g>`
      : `<g class="bt2-sub-a" filter="url(#btSubB)"><ellipse cx="164" cy="82" rx="30" ry="22" fill="#ffe7d6" opacity=".72" transform="rotate(30 164 82)"/></g>
         <g class="bt2-sub-b" filter="url(#btSubB)"><ellipse cx="78" cy="148" rx="30" ry="22" fill="#fad2b8" opacity=".66" transform="rotate(32 78 148)"/></g>`
    : ''

  const stretchLines = isSide
    ? 'M 46,154 C 52,168 62,184 74,196 M 68,166 C 75,180 86,194 98,204 M 102,148 C 107,166 116,188 128,204'
    : 'M 38,142 C 42,158 50,174 62,190 M 59,138 C 63,156 68,176 78,194 M 164,158 C 159,174 152,190 144,204 M 192,152 C 186,168 176,184 166,196'

  const veinLines = isSide
    ? 'M 38,54 C 62,60 86,46 114,56 M 146,90 C 166,98 180,90 198,104'
    : 'M 36,92 C 52,100 66,94 82,108 M 208,114 C 190,118 176,128 162,124'

  const navelSvg = isSide
    ? `<g transform="translate(${nav.x},${nav.y}) scale(${nav.sx},${nav.sy})" opacity="${nav.op}">
         <ellipse cx="0" cy="0" rx="2.4" ry="6.8" fill="#542818" opacity=".85"/>
         <path d="M -1.5,-5 C 1,-2 1,2 -1.5,5" fill="none" stroke="#ffdcc4" stroke-width=".9" opacity=".55"/>
       </g>`
    : `<g transform="translate(${nav.x},${nav.y}) scale(${nav.sx},${nav.sy})" opacity="${nav.op}">
         <ellipse cx="0" cy="0" rx="4.2" ry="6.8" fill="#633220" opacity=".82"/>
         <ellipse cx="0" cy="-.4" rx="2.3" ry="4.4" fill="#3d1a0e" opacity=".76"/>
         <path d="M -3,-5 C 0,-7.5 3,-5 3.5,0" fill="none" stroke="#ffdcc4" stroke-width=".9" stroke-linecap="round" opacity=".5"/>
       </g>`

  const borderStroke = isOver ? '#e84862' : '#75412e'

  wrap.innerHTML = `
    <div class="bt2-stage">
      <svg viewBox="0 0 244 230" class="bt2-svg-belly ${motionCls}">
        <defs>
          ${sharedDefs}
          <clipPath id="${clipId}"><path d="${pathD}"/></clipPath>
        </defs>
        <path d="${pathD}" fill="url(#btSkin)"/>
        <g clip-path="url(#${clipId})">
          <path d="${pathD}" fill="url(#btFlush)" opacity="${g.flushOp}"/>
          ${subBulges}
          <path d="${veinLines}" fill="none" stroke="#624d7d" stroke-width=".9" stroke-linecap="round" opacity="${g.veinOp}" filter="url(#btSoftB)"/>
          <path d="${stretchLines}" fill="none" stroke="#b83e56" stroke-width="1.2" stroke-linecap="round" opacity="${g.stretchOp}"/>
          <path d="${pathD}" fill="url(#btSheen)" opacity="${g.sheenOp}"/>
          <path d="${pathD}" fill="url(#btGrav)" opacity="${g.gravOp}"/>
          <path d="${pathD}" fill="url(#btRim)"/>
          ${navelSvg}
        </g>
        <path d="${pathD}" fill="none" stroke="${borderStroke}" stroke-width="${isOver ? 2.0 : 1.6}"/>
      </svg>
    </div>
  `
  return wrap
}

/**
 * 2. Prey 6-Part Posture Silhouette SVG
 * Draws the prey in their actual stomach posture (curled, inverted, folded,
 * crouched, sprawled, upright), coloring all 6 body parts by real integrity
 * with the live liquid waterline cutting across whichever parts are submerged.
 */
export function renderPreySilhouetteGfx(item: OrganItem): HTMLElement {
  const wrap = document.createElement('div')
  wrap.className = 'bt2-prey-gfx'

  const z = item.zones
  const partFill = (pct: number) =>
    `fill="${zoneColor(pct)}" fill-opacity="${clamp(0.28 + (pct / 100) * 0.72, 0.22, 1).toFixed(2)}" stroke="rgba(255,255,255,0.48)" stroke-width="0.9"`
  const headAttr = partFill(z.head ?? 100)
  const torsoAttr = partFill(z.torso ?? 100)
  const armsAttr = partFill(z.arms ?? z.torso ?? 100)
  const pelvisAttr = partFill(z.pelvis ?? z.torso ?? 100)
  const legsAttr = partFill(z.legs ?? 100)
  const feetAttr = partFill(z.feet ?? z.legs ?? 100)

  const posture = item.posture ?? (item.entry === 'feet-first' ? 'crouched' : 'curled')
  let bodySvg = ''

  if (posture === 'curled') {
    // Fetal ball: pelvis/legs/feet tucked low, curved back, head & arms tucked near chest/knees
    bodySvg = `
      <path d="M 22,36 C 14,44 16,60 28,66 L 38,62 C 30,56 30,44 36,38 Z" ${torsoAttr}/>
      <ellipse cx="32" cy="67" rx="11" ry="7" ${pelvisAttr}/>
      <path d="M 38,65 C 49,64 51,50 42,46 C 36,44 33,52 38,58 Z" ${legsAttr}/>
      <ellipse cx="42" cy="74" rx="6.5" ry="3.8" transform="rotate(-14 42 74)" ${feetAttr}/>
      <path d="M 30,42 C 38,44 43,50 41,56" fill="none" stroke="${zoneColor(z.arms ?? 100)}" stroke-width="5.2" stroke-linecap="round"/>
      <circle cx="35" cy="31" r="8.2" ${headAttr}/>
    `
  } else if (posture === 'folded') {
    // Jackknifed V: pelvis at bottom, torso+head angled up-left, legs+feet angled up-right
    bodySvg = `
      <ellipse cx="32" cy="72" rx="11" ry="7" ${pelvisAttr}/>
      <path d="M 25,68 L 15,40 L 25,36 L 34,64 Z" ${torsoAttr}/>
      <path d="M 36,66 L 46,34 L 54,37 L 43,69 Z" ${legsAttr}/>
      <ellipse cx="51" cy="29" rx="5.5" ry="3.5" transform="rotate(-24 51 29)" ${feetAttr}/>
      <path d="M 23,44 L 35,48" fill="none" stroke="${zoneColor(z.arms ?? 100)}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="19" cy="28" r="8" ${headAttr}/>
    `
  } else if (posture === 'crouched') {
    // Kneeling/crouched: feet & folded legs low, torso & head higher
    bodySvg = `
      <ellipse cx="22" cy="79" rx="7" ry="3.8" ${feetAttr}/>
      <ellipse cx="42" cy="79" rx="7" ry="3.8" ${feetAttr}/>
      <rect x="17" y="63" width="13" height="14" rx="5" ${legsAttr}/>
      <rect x="34" y="63" width="13" height="14" rx="5" ${legsAttr}/>
      <rect x="21" y="53" width="22" height="13" rx="6" ${pelvisAttr}/>
      <rect x="21" y="31" width="22" height="23" rx="7" ${torsoAttr}/>
      <rect x="14" y="34" width="6" height="18" rx="3" ${armsAttr}/>
      <rect x="44" y="34" width="6" height="18" rx="3" ${armsAttr}/>
      <circle cx="32" cy="20" r="8" ${headAttr}/>
    `
  } else if (posture === 'sprawled') {
    // Horizontal sprawl across the middle: all parts at roughly the same fluid depth
    bodySvg = `
      <circle cx="13" cy="48" r="7" ${headAttr}/>
      <rect x="21" y="41" width="16" height="14" rx="5" ${torsoAttr}/>
      <rect x="23" y="34" width="13" height="5.5" rx="2.5" ${armsAttr}/>
      <rect x="36" y="42" width="9" height="12" rx="4" ${pelvisAttr}/>
      <rect x="44" y="43" width="12" height="10" rx="4" ${legsAttr}/>
      <ellipse cx="57" cy="48" rx="3.2" ry="5.5" ${feetAttr}/>
    `
  } else {
    // Upright or Inverted (180° flip)
    const flip = posture === 'inverted' ? 'transform="rotate(180 32 46)"' : ''
    bodySvg = `
      <g ${flip}>
        <circle cx="32" cy="16" r="7.8" ${headAttr}/>
        <rect x="22" y="26" width="20" height="20" rx="6" ${torsoAttr}/>
        <rect x="14" y="28" width="6" height="19" rx="3" ${armsAttr}/>
        <rect x="44" y="28" width="6" height="19" rx="3" ${armsAttr}/>
        <rect x="22" y="45" width="20" height="11" rx="5" ${pelvisAttr}/>
        <rect x="22" y="55" width="8.5" height="21" rx="4" ${legsAttr}/>
        <rect x="33.5" y="55" width="8.5" height="21" rx="4" ${legsAttr}/>
        <ellipse cx="26" cy="79" rx="5" ry="3.2" ${feetAttr}/>
        <ellipse cx="38" cy="79" rx="5" ry="3.2" ${feetAttr}/>
      </g>
    `
  }

  const waterTop = clamp(88 - (item.submersion / 100) * 80, 6, 88)
  const waterH = Math.max(0, 92 - waterTop)
  const deadOpacity = item.lifeState === 'dead' ? '0.52' : '0.94'

  wrap.innerHTML = `
    <svg viewBox="0 0 64 92" class="bt2-svg-prey">
      <rect x="2" y="2" width="60" height="88" rx="10" fill="rgba(0,0,0,0.22)" stroke="rgba(255,255,255,0.1)"/>
      <g opacity="${deadOpacity}">
        ${bodySvg}
      </g>
      <rect x="3" y="${waterTop.toFixed(1)}" width="58" height="${waterH.toFixed(1)}" rx="6" fill="rgba(52, 211, 153, 0.26)"/>
      <line x1="3" y1="${waterTop.toFixed(1)}" x2="61" y2="${waterTop.toFixed(1)}" stroke="rgba(110, 231, 183, 0.85)" stroke-width="1.4" stroke-dasharray="3 2"/>
    </svg>
  `
  return wrap
}

export type GiViewMode = 'exterior' | 'xray'

/**
 * 3. Lower GI Graphics
 * - `simple = true`: classic 3-box flow diagram (SLURRY -> SMALL INT -> COLON)
 * - `simple = false`: anatomically detailed segmented Haustral Colon + 3D layered
 *   Small Intestine coils with `exterior` (shaded tissue) and `xray` (cutaway with
 *   live slurry fill, waste level, transiting gear beads, and whole-bone remains).
 */
export function renderGiFlowGfx(
  state: BioState,
  simple = false,
  mode: GiViewMode = 'xray',
): HTMLElement {
  const wrap = document.createElement('div')
  wrap.className = 'bt2-gfx-flow'

  const stomActive = state.slurryL > 0.05
  const smallActive = state.smallIntestineL > 0.05 || state.smallIntestineGear.length > 0
  const colonHas = state.colonWasteL > 0.05 || state.colonGear.length > 0 || state.colonRemains.length > 0

  if (simple) {
    wrap.innerHTML = `
      <svg viewBox="0 0 280 56" class="bt2-svg-flow">
        <line x1="78" y1="26" x2="108" y2="26" stroke="rgba(255,255,255,0.18)" stroke-width="4" stroke-linecap="round"/>
        <line x1="176" y1="26" x2="206" y2="26" stroke="rgba(255,255,255,0.18)" stroke-width="4" stroke-linecap="round"/>
        ${
          stomActive
            ? '<line x1="78" y1="26" x2="108" y2="26" stroke="var(--bt2-accent, #5b8def)" stroke-width="3" stroke-dasharray="5 6" class="bt2-flow-dash"/>'
            : ''
        }
        ${
          smallActive
            ? '<line x1="176" y1="26" x2="206" y2="26" stroke="#34d399" stroke-width="3" stroke-dasharray="5 6" class="bt2-flow-dash"/>'
            : ''
        }
        <rect x="6" y="8" width="72" height="36" rx="10" fill="rgba(255,255,255,0.06)" stroke="${stomActive ? 'var(--bt2-accent, #5b8def)' : 'rgba(255,255,255,0.14)'}" stroke-width="1.3"/>
        <text x="42" y="22" text-anchor="middle" font-size="8.5" font-weight="700" fill="currentColor" opacity="0.65">SLURRY</text>
        <text x="42" y="36" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${state.slurryL.toFixed(1)}L</text>

        <rect x="108" y="8" width="68" height="36" rx="10" fill="rgba(255,255,255,0.06)" stroke="${smallActive ? '#34d399' : 'rgba(255,255,255,0.14)'}" stroke-width="1.3"/>
        <text x="142" y="22" text-anchor="middle" font-size="8.5" font-weight="700" fill="currentColor" opacity="0.65">SMALL INT</text>
        <text x="142" y="36" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${state.smallIntestineL.toFixed(1)}L${state.smallIntestineGear.length ? `+${state.smallIntestineGear.length}` : ''}</text>

        <rect x="206" y="8" width="68" height="36" rx="10" fill="rgba(255,255,255,0.06)" stroke="${colonHas ? '#f59e0b' : 'rgba(255,255,255,0.14)'}" stroke-width="1.3"/>
        <text x="240" y="22" text-anchor="middle" font-size="8.5" font-weight="700" fill="currentColor" opacity="0.65">COLON</text>
        <text x="240" y="36" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${state.colonWasteL.toFixed(1)}L${state.colonGear.length + state.colonRemains.length ? `+${state.colonGear.length + state.colonRemains.length}` : ''}</text>
      </svg>
    `
    return wrap
  }

  const ct = computeColonTelemetry(state)
  const colonCap = ct.capacityL
  const colonFill = clamp(ct.totalL / colonCap, 0, 1.2)
  const colonOver = colonFill >= 1.0
  const colonUrgent = colonFill >= 0.75 || ct.clenching
  const smallFill = clamp(state.smallIntestineL / 10, 0, 1)
  const smallSw = 13.5 + Math.min(3.5, state.smallIntestineL * 0.22)
  const smallOp = clamp(0.45 + smallFill * 0.55, 0.45, 1.0)
  const isXray = mode === 'xray'
  const isSoftWaste = ct.consistency === 'soft' || ct.consistency === 'churning'
  const coilDur = smallActive ? '2.8s' : '6.0s'

  // Natural torso-proportioned 3D CGI Haustral Colon pouches (220×236 canvas)
  // Ordered cecum (0) -> ascending -> transverse -> descending -> sigmoid -> rectum (21)
  const haustraCoords: [number, number, number, number, number][] = [
    // Ascending colon (left side going up)
    [40, 152, 16, 15, 8],
    [37, 132, 15, 13, -5],
    [36, 112, 15, 13, 4],
    [36, 92, 15, 13, -4],
    [38, 72, 15, 13, 6],
    [42, 52, 16, 14, 22],
    // Hepatic flexure + Transverse colon (across top)
    [58, 38, 15, 14, 34],
    [78, 35, 14, 14, 4],
    [98, 38, 14, 13, -5],
    [118, 39, 14, 13, 5],
    [138, 36, 14, 14, -4],
    [158, 35, 15, 14, -22],
    // Splenic flexure + Descending colon (right side going down)
    [175, 48, 16, 14, -18],
    [181, 68, 15, 13, 4],
    [182, 88, 15, 13, -4],
    [182, 108, 15, 13, 4],
    [180, 128, 15, 13, -3],
    [176, 148, 16, 13, 18],
    // Sigmoid curve -> Rectum
    [162, 165, 15, 13, 34],
    [142, 174, 14, 12, 16],
    [122, 182, 13, 13, -18],
    [112, 200, 11, 14, 0],
  ]

  // Map each skull/legacy ColonRemains transitPct (0..100%) to its exact traveling position along the colon!
  const skullRemains = state.colonRemains.filter((r) => !r.boneGroup || r.boneGroup === 'skull')
  const remainsPos = skullRemains.slice(0, 3).map((r, idx) => {
    const pct = typeof r.transitPct === 'number' ? clamp(r.transitPct, 0, 100) : clamp(42 + idx * 24, 0, 100)
    const f = (pct / 100) * (haustraCoords.length - 1)
    const i = Math.floor(f)
    const t = f - i
    const a = haustraCoords[i]
    const b = haustraCoords[Math.min(haustraCoords.length - 1, i + 1)]
    return {
      pct,
      pouchIdx: Math.round(f),
      x: a[0] + (b[0] - a[0]) * t,
      y: a[1] + (b[1] - a[1]) * t,
      rot: Math.atan2(b[1] - a[1], b[0] - a[0]) * (180 / Math.PI) + 90,
    }
  })

  // Progressive fill from rectum (end) backwards toward cecum
  const filledCount = colonHas
    ? Math.max(2, Math.min(haustraCoords.length, Math.round(clamp(colonFill, 0.08, 1) * haustraCoords.length)))
    : 0
  const fillStartIdx = haustraCoords.length - filledCount

  // 3D CGI pink fleshy colon pouches (bulging visibly wherever waste OR the traveling skull sits!)
  const colonWallPath = haustraCoords
    .map(([x, y, rx, ry, rot], idx) => {
      const isFilled = colonHas && idx >= fillStartIdx
      const nearSkull = remainsPos.some((rp) => Math.abs(rp.pouchIdx - idx) <= 1)
      const skullBoost = nearSkull ? 1.15 : 1.0
      const baseScale = isFilled ? (colonOver ? 1.09 : 1.03 + Math.min(0.05, colonFill * 0.05)) : 0.98
      const rScale = baseScale * skullBoost
      const delay = ((idx * 0.14) % 3.2).toFixed(2)
      const animCls = isFilled || nearSkull ? (colonUrgent ? 'bt2-haustra-cramp' : 'bt2-haustra-wave') : ''
      return `<g class="${animCls}" style="animation-delay:-${delay}s"><ellipse cx="${x}" cy="${y}" rx="${(rx * rScale).toFixed(1)}" ry="${(ry * rScale).toFixed(1)}" transform="rotate(${rot} ${x} ${y})" fill="url(#btColTissue)" stroke="${colonOver && isFilled ? '#f43f5e' : '#5e1d28'}" stroke-width="1.2"/></g>`
    })
    .join('')

  const colonSheen = haustraCoords
    .map(
      ([x, y, rx, ry, rot]) =>
        `<ellipse cx="${(x - 2.6).toFixed(1)}" cy="${(y - 3.4).toFixed(1)}" rx="${(rx * 0.44).toFixed(1)}" ry="${(ry * 0.34).toFixed(1)}" transform="rotate(${rot} ${x} ${y})" fill="rgba(255,234,230,0.24)"/>`,
    )
    .join('')

  // Traveling 3D subsurface skull impression pressing against the stretched colon wall!
  const travelingSkullOverlay = remainsPos
    .map((rp) => {
      // In X-Ray mode, if the skull is inside the lower cutaway window (pct >= 58%), show the crisp ivory skull inside the window instead
      if (isXray && rp.pct >= 58) return ''
      return `
        <g transform="translate(${rp.x.toFixed(1)},${rp.y.toFixed(1)}) rotate(${(rp.rot * 0.25).toFixed(1)})" filter="url(#btSoftTissue)" opacity="${isXray ? '0.78' : '0.68'}">
          <!-- Stretched pale-pink highlight dome over cranium -->
          <ellipse cx="0" cy="-2" rx="13" ry="11" fill="rgba(255,228,224,0.28)"/>
          <!-- Recessed eye-socket & nasal shadow hollows pressing against colon tissue -->
          <ellipse cx="-4.6" cy="-1.5" rx="3.2" ry="3.8" transform="rotate(-10 -4.6 -1.5)" fill="rgba(52,14,22,0.58)"/>
          <ellipse cx="4.6" cy="-1.5" rx="3.2" ry="3.8" transform="rotate(10 4.6 -1.5)" fill="rgba(52,14,22,0.58)"/>
          <path d="M 0,1.5 L -1.8,5.2 L 1.8,5.2 Z" fill="rgba(52,14,22,0.52)"/>
          <path d="M -5.5,7.2 Q 0,9.5 5.5,7.2" fill="none" stroke="rgba(52,14,22,0.38)" stroke-width="1.4" stroke-linecap="round"/>
        </g>
      `
    })
    .join('')

  // Tenia coli subtle muscle band
  const teniaPath =
    'M 40,154 C 35,118 34,82 43,52 C 56,34 94,39 128,38 C 158,36 177,42 181,68 C 184,104 182,138 164,164 C 146,176 118,178 112,202'

  // Cutaway window sliced cleanly along the front of the 3D descending & sigmoid colon (+ transverse when >=65%)
  const lowerCutPath =
    'M 181,66 C 191,82 192,118 186,148 C 179,174 148,186 124,196 C 115,200 107,198 109,188 C 112,176 138,170 156,158 C 170,146 172,112 172,82 C 172,70 176,62 181,66 Z'
  const upperCutPath =
    'M 58,36 C 84,29 124,33 158,32 C 166,32 168,42 158,45 C 126,48 86,46 60,46 C 51,46 50,38 58,36 Z'
  const showUpperCut = isXray && colonFill >= 0.65

  const wasteTopY = Math.round(196 - clamp(colonFill / 0.72, 0.14, 1) * 130)
  const wasteGrad = isSoftWaste ? 'url(#btWasteSoft)' : 'url(#btWasteFirm)'
  const wasteCrease = isSoftWaste ? 'rgba(64, 42, 14, 0.6)' : 'rgba(36, 22, 10, 0.68)'

  // Packed, chunky 3D-shaded contoured waste masses inside the descending/sigmoid cutaway window
  const lowerCutawayWaste = colonHas
    ? `
      <g clip-path="url(#btLowerCutClip)">
        <g clip-path="url(#btLowerFillMask)" class="bt2-bolus-shift">
          <rect x="104" y="60" width="96" height="146" fill="${wasteGrad}"/>
          <ellipse cx="180" cy="84" rx="10" ry="13" transform="rotate(-6 180 84)" fill="${wasteGrad}" stroke="${wasteCrease}" stroke-width="1.2"/>
          <ellipse cx="181" cy="108" rx="11" ry="14" transform="rotate(4 181 108)" fill="${wasteGrad}" stroke="${wasteCrease}" stroke-width="1.2"/>
          <ellipse cx="179" cy="132" rx="11" ry="13" transform="rotate(-4 179 132)" fill="${wasteGrad}" stroke="${wasteCrease}" stroke-width="1.2"/>
          <ellipse cx="168" cy="156" rx="13" ry="11" transform="rotate(28 168 156)" fill="${wasteGrad}" stroke="${wasteCrease}" stroke-width="1.2"/>
          <ellipse cx="144" cy="172" rx="13" ry="10" transform="rotate(18 144 172)" fill="${wasteGrad}" stroke="${wasteCrease}" stroke-width="1.2"/>
          <ellipse cx="120" cy="186" rx="10" ry="11" transform="rotate(-14 120 186)" fill="${wasteGrad}" stroke="${wasteCrease}" stroke-width="1.2"/>
          <!-- Wet specular sheen along packed waste lumps -->
          <ellipse cx="178" cy="104" rx="4.5" ry="7" fill="rgba(255,232,196,0.16)" filter="url(#btSoftTissue)"/>
          <ellipse cx="164" cy="152" rx="6" ry="4" fill="rgba(255,232,196,0.15)" filter="url(#btSoftTissue)"/>
          ${
            isSoftWaste || state.gasL > 1.5
              ? `<circle cx="178" cy="118" r="2.6" fill="rgba(254,243,199,0.58)" class="bt2-gas-bob"/>
                 <circle cx="152" cy="166" r="2.4" fill="rgba(254,243,199,0.52)" class="bt2-gas-bob" style="animation-delay:-1.1s"/>`
              : ''
          }
          <!-- Peeking whole bones & traveling ivory skull when inside the cutaway -->
          ${remainsPos
            .filter((rp) => rp.pct >= 58)
            .map(
              (rp) => `
              <g transform="translate(${rp.x.toFixed(1)},${rp.y.toFixed(1)}) rotate(${(rp.rot * 0.25).toFixed(1)}) scale(0.76)">
                <ellipse cx="0" cy="-2" rx="10" ry="8.5" fill="url(#btBoneGrad)" stroke="#6b5c49" stroke-width="0.9"/>
                <rect x="-5.5" y="4" width="11" height="4.5" rx="2" fill="url(#btBoneGrad)" stroke="#6b5c49" stroke-width="0.8"/>
                <ellipse cx="-3.6" cy="-1.5" rx="2.3" ry="2.7" fill="#3a281d"/>
                <ellipse cx="3.6" cy="-1.5" rx="2.3" ry="2.7" fill="#3a281d"/>
                <path d="M 0,1 L -1.2,3.5 L 1.2,3.5 Z" fill="#3a281d"/>
              </g>`,
            )
            .join('')}
          ${
            state.colonRemains.length > 0
              ? `<g stroke="#6b5c49" stroke-width="0.85">
                   <path d="M 190,122 L 177,125 C 174,126 174,129 178,129 L 190,127 Z" fill="url(#btBoneGrad)"/>
                   <path d="M 190,132 L 178,134 C 175,135 175,138 179,138 L 190,136 Z" fill="url(#btBoneGrad)"/>
                 </g>`
              : ''
          }
          ${state.colonGear
            .slice(0, 4)
            .map((_, idx) => {
              const gx = 152 - idx * 10
              const gy = 172 + idx * 4
              return `<circle cx="${gx}" cy="${gy}" r="3.8" fill="#fbbf24" stroke="#fff" stroke-width="0.95"/>`
            })
            .join('')}
        </g>
        <path d="${lowerCutPath}" fill="none" stroke="rgba(20,6,10,0.58)" stroke-width="3.2" filter="url(#btSoftTissue)"/>
      </g>
    `
    : ''

  const upperCutawayWaste =
    showUpperCut && colonHas
      ? `
      <g clip-path="url(#btUpperCutClip)">
        <g class="bt2-bolus-shift" style="animation-delay:-1.3s">
          <rect x="48" y="26" width="124" height="26" fill="${wasteGrad}"/>
          <ellipse cx="144" cy="39" rx="14" ry="8" fill="${wasteGrad}" stroke="${wasteCrease}" stroke-width="1.1"/>
          <ellipse cx="114" cy="40" rx="14" ry="8" fill="${wasteGrad}" stroke="${wasteCrease}" stroke-width="1.1"/>
          <ellipse cx="82" cy="39" rx="14" ry="8" fill="${wasteGrad}" stroke="${wasteCrease}" stroke-width="1.1"/>
        </g>
        <path d="${upperCutPath}" fill="none" stroke="rgba(20,6,10,0.55)" stroke-width="2.6" filter="url(#btSoftTissue)"/>
      </g>
    `
      : ''

  // Dense, packed 3D CGI Small Intestine loops (tucked cleanly behind colon rim at both ends, zero gaps!)
  const smDeep =
    'M 118,46 C 148,50 162,62 158,76 C 154,90 124,78 96,76 C 68,74 58,90 66,104 C 74,118 112,114 142,108 C 166,104 166,124 148,134'
  const smMid =
    'M 64,64 C 82,54 114,56 134,68 C 154,80 128,96 102,94 C 76,92 64,110 74,126 C 84,142 120,126 144,136 C 160,144 148,162 122,158'
  const smFront =
    'M 122,158 C 102,156 96,138 114,124 C 132,110 104,104 86,116 C 68,128 92,146 112,144 C 128,142 104,160 76,156 C 58,154 50,148 44,148'
  const smBackSw = smallSw * 0.9
  const smMidSw = smallSw * 0.98
  const smFrontSw = smallSw * 1.04

  // Transiting gear beads riding along convoluted loop waypoints (X-Ray view)
  const loopWaypoints: [number, number][] = [
    [118, 52],
    [152, 68],
    [110, 76],
    [68, 92],
    [112, 96],
    [154, 114],
    [114, 126],
    [82, 124],
    [114, 144],
    [82, 154],
    [52, 148],
  ]
  const gearBeads = isXray
    ? state.smallIntestineGear
        .slice(0, 6)
        .map((tg) => {
          const f = clamp(tg.transitPct / 100, 0, 0.999) * (loopWaypoints.length - 1)
          const i = Math.floor(f)
          const t = f - i
          const [x1, y1] = loopWaypoints[i]
          const [x2, y2] = loopWaypoints[Math.min(loopWaypoints.length - 1, i + 1)]
          const bx = x1 + (x2 - x1) * t
          const by = y1 + (y2 - y1) * t
          return `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="4.5" fill="#c084fc" stroke="#fff" stroke-width="1.1"/>`
        })
        .join('')
    : ''

  const renderSmallCoilLayer = (d: string, sw: number, delaySec: number, isTop = false) => `
    <g filter="url(#btCoilShad)" class="bt2-coil-wave" style="animation-duration:${coilDur};animation-delay:-${delaySec}s">
      <path d="${d}" fill="none" stroke="#4f1a24" stroke-width="${(sw + 2.4).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="url(#btSmTissue)" stroke-width="${sw.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>
      ${
        isXray
          ? `<path d="${d}" fill="none" stroke="#301118" stroke-width="${(sw * 0.52).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>
             ${
               smallActive
                 ? `<path d="${d}" fill="none" stroke="#dfb559" stroke-width="${(sw * 0.4).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" opacity="${smallOp.toFixed(2)}" class="bt2-peristalsis" style="animation-delay:-${delaySec}s"/>`
                 : ''
             }`
          : isTop
            ? `<path d="${d}" fill="none" stroke="rgba(255,236,232,0.26)" stroke-width="2.6" stroke-linecap="round" transform="translate(-0.8,-1.8)"/>`
            : ''
      }
    </g>
  `

  wrap.className = 'bt2-gfx-box'
  wrap.innerHTML = `
    <svg viewBox="0 0 220 236" class="bt2-svg-gi">
      <defs>
        <radialGradient id="btColTissue" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stop-color="#eba5ad"/>
          <stop offset="52%" stop-color="#c26874"/>
          <stop offset="100%" stop-color="#702b36"/>
        </radialGradient>
        <linearGradient id="btSmTissue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f2b8bc"/>
          <stop offset="55%" stop-color="#cc7580"/>
          <stop offset="100%" stop-color="#7b333f"/>
        </linearGradient>
        <radialGradient id="btWasteFirm" cx="34%" cy="28%" r="70%">
          <stop offset="0%" stop-color="#9e7c49"/>
          <stop offset="58%" stop-color="#6e5229"/>
          <stop offset="100%" stop-color="#3f2c12"/>
        </radialGradient>
        <radialGradient id="btWasteSoft" cx="34%" cy="28%" r="70%">
          <stop offset="0%" stop-color="#c49a52"/>
          <stop offset="58%" stop-color="#8f6729"/>
          <stop offset="100%" stop-color="#523712"/>
        </radialGradient>
        <linearGradient id="btBoneGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f7f1e3"/>
          <stop offset="100%" stop-color="#cfc3ad"/>
        </linearGradient>
        <radialGradient id="btCavity" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#2c0e15" stop-opacity="0.82"/>
          <stop offset="100%" stop-color="#2c0e15" stop-opacity="0"/>
        </radialGradient>
        <clipPath id="btLowerCutClip"><path d="${lowerCutPath}"/></clipPath>
        <clipPath id="btUpperCutClip"><path d="${upperCutPath}"/></clipPath>
        <clipPath id="btLowerFillMask"><rect x="100" y="${wasteTopY}" width="104" height="${212 - wasteTopY}"/></clipPath>
        <filter id="btCoilShad" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="2.2" stdDeviation="2.0" flood-color="#140407" flood-opacity="0.58"/>
        </filter>
        <filter id="btSoftTissue" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="1.4"/>
        </filter>
      </defs>

      <!-- Deep abdominal cavity backdrop behind coils -->
      <ellipse cx="110" cy="112" rx="62" ry="56" fill="url(#btCavity)"/>

      <!-- Tiny Appendix off Cecum -->
      <path d="M 38,164 C 34,174 30,181 24,177" fill="none" stroke="url(#btColTissue)" stroke-width="5" stroke-linecap="round"/>

      <!-- 3D CGI Convoluted Small Intestine (packed tightly, ends tucked behind colon rim!) -->
      ${renderSmallCoilLayer(smDeep, smBackSw, 0)}
      ${renderSmallCoilLayer(smMid, smMidSw, 0.9)}
      ${renderSmallCoilLayer(smFront, smFrontSw, 1.8, true)}

      <!-- 3D CGI Segmented Haustral Colon -->
      <g filter="url(#btCoilShad)">
        ${colonWallPath}
        ${colonSheen}
      </g>

      <!-- Subtle Tenia Coli Muscle Band -->
      <path d="${teniaPath}" fill="none" stroke="rgba(255,224,218,0.18)" stroke-width="2" stroke-linecap="round"/>

      <!-- Traveling Subsurface Skull Bulge Impression (moves along colon every turn!) -->
      ${travelingSkullOverlay}

      <!-- X-Ray Cutaway Window(s) sliced cleanly into the 3D Colon -->
      ${
        isXray
          ? `
            <path d="${lowerCutPath}" fill="none" stroke="#f0b6be" stroke-width="3.2" stroke-linejoin="round" opacity="0.62"/>
            <path d="${lowerCutPath}" fill="#2b0f15" stroke="#5c1e29" stroke-width="1.4" stroke-linejoin="round"/>
            ${lowerCutawayWaste}
            <path d="${lowerCutPath}" fill="none" stroke="#5c1e29" stroke-width="1.3" stroke-linejoin="round"/>
            ${
              showUpperCut
                ? `<path d="${upperCutPath}" fill="none" stroke="#f0b6be" stroke-width="2.8" stroke-linejoin="round" opacity="0.56"/>
                   <path d="${upperCutPath}" fill="#2b0f15" stroke="#5c1e29" stroke-width="1.3" stroke-linejoin="round"/>
                   ${upperCutawayWaste}
                   <path d="${upperCutPath}" fill="none" stroke="#5c1e29" stroke-width="1.2" stroke-linejoin="round"/>`
                : ''
            }
          `
          : ''
      }

      <!-- X-Ray Transiting Gear Beads inside Small Intestine -->
      ${gearBeads}

      <!-- Clean bottom micro legend -->
      <text x="110" y="229" text-anchor="middle" font-size="8.5" font-weight="700" fill="currentColor" opacity="0.72">SMALL INT ${state.smallIntestineL.toFixed(1)}L · COLON ${ct.totalL.toFixed(1)}/${colonCap.toFixed(1)}L${colonOver ? ' (OVERFULL!)' : ''}</text>
    </svg>
  `
  return wrap
}
