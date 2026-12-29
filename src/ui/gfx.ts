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

  const g = getBellyGeometry(t)
  const motionCls = getMotionClass(state, t)
  const isOver = t.fillPct > 100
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

    const stomItems = state.items.filter((i) => i.organ === 'stomach')
    const depthY: Record<string, number> = { bottom: 162, middle: 122, top: 82 }
    const typeFill: Record<string, string> = {
      Prey: '#ec4899',
      Food: '#f59e0b',
      Drink: '#06b6d4',
      Object: '#a855f7',
      Fluid: '#818cf8',
    }
    const markersSvg = stomItems.slice(0, 6).map((item, idx) => {
      const spread = stomItems.length > 1 ? (idx - (Math.min(stomItems.length, 6) - 1) / 2) * 34 : 0
      const ix = clamp(122 + spread, 64, 180)
      const iy = depthY[item.depth] ?? 122
      const mr = clamp(10 + Math.sqrt(item.volume) * 1.9, 10, 22)
      const color = typeFill[item.type] ?? '#f59e0b'
      const pulse =
        item.type === 'Prey' && item.lifeState !== 'dead' && item.willingness === 'fighting'
          ? ' bt2-prey-thrash'
          : ''
      const label = item.name.length > 8 ? `${item.name.slice(0, 7)}…` : item.name
      return `<g class="${pulse}">
        <circle cx="${ix.toFixed(1)}" cy="${iy}" r="${mr.toFixed(1)}" fill="${color}" fill-opacity="${item.lifeState === 'dead' && item.type === 'Prey' ? '0.48' : '0.86'}" stroke="rgba(255,255,255,0.72)" stroke-width="1.3"/>
        <text x="${ix.toFixed(1)}" y="${iy + 3.5}" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">${label.replace(/[<>&]/g, '')}</text>
      </g>`
    })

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
            ${markersSvg.join('')}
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
 * 2. Prey 3-Zone Mini Body Silhouette SVG
 * Flips upside-down for head-first, colors Head/Torso/Legs by real integrity,
 * and draws a live translucent liquid waterline at item.submersion%.
 */
export function renderPreySilhouetteGfx(item: OrganItem): HTMLElement {
  const wrap = document.createElement('div')
  wrap.className = 'bt2-prey-gfx'

  const headCol = zoneColor(item.zones.head)
  const torsoCol = zoneColor(item.zones.torso)
  const legsCol = zoneColor(item.zones.legs)
  const flip = item.entry === 'head-first' ? 'transform="rotate(180 32 46)"' : ''
  const waterTop = clamp(88 - (item.submersion / 100) * 80, 6, 88)
  const waterH = Math.max(0, 92 - waterTop)
  const deadOpacity = item.lifeState === 'dead' ? '0.52' : '0.92'

  wrap.innerHTML = `
    <svg viewBox="0 0 64 92" class="bt2-svg-prey">
      <rect x="2" y="2" width="60" height="88" rx="10" fill="rgba(0,0,0,0.22)" stroke="rgba(255,255,255,0.1)"/>
      <g ${flip} opacity="${deadOpacity}">
        <circle cx="32" cy="18" r="8.5" fill="${headCol}" fill-opacity="${clamp(0.25 + (item.zones.head / 100) * 0.75, 0.2, 1).toFixed(2)}" stroke="rgba(255,255,255,0.5)" stroke-width="1"/>
        <rect x="21" y="29" width="22" height="26" rx="7" fill="${torsoCol}" fill-opacity="${clamp(0.25 + (item.zones.torso / 100) * 0.75, 0.2, 1).toFixed(2)}" stroke="rgba(255,255,255,0.5)" stroke-width="1"/>
        <rect x="13" y="31" width="6" height="20" rx="3" fill="${torsoCol}" fill-opacity="0.7"/>
        <rect x="45" y="31" width="6" height="20" rx="3" fill="${torsoCol}" fill-opacity="0.7"/>
        <rect x="22" y="57" width="8.5" height="25" rx="4" fill="${legsCol}" fill-opacity="${clamp(0.25 + (item.zones.legs / 100) * 0.75, 0.2, 1).toFixed(2)}" stroke="rgba(255,255,255,0.5)" stroke-width="1"/>
        <rect x="33.5" y="57" width="8.5" height="25" rx="4" fill="${legsCol}" fill-opacity="${clamp(0.25 + (item.zones.legs / 100) * 0.75, 0.2, 1).toFixed(2)}" stroke="rgba(255,255,255,0.5)" stroke-width="1"/>
      </g>
      <rect x="3" y="${waterTop.toFixed(1)}" width="58" height="${waterH.toFixed(1)}" rx="6" fill="rgba(52, 211, 153, 0.26)"/>
      <line x1="3" y1="${waterTop.toFixed(1)}" x2="61" y2="${waterTop.toFixed(1)}" stroke="rgba(110, 231, 183, 0.85)" stroke-width="1.4" stroke-dasharray="3 2"/>
    </svg>
  `
  return wrap
}

/**
 * 3. Lower GI Graphics
 * - `simple = true`: classic 3-box flow diagram (SLURRY -> SMALL INT -> COLON)
 * - `simple = false`: organic coiled Small Intestine + C-shaped Colon SVG
 *   with live animated slurry flow, transiting gear beads, and colon fill level.
 */
export function renderGiFlowGfx(state: BioState, simple = false): HTMLElement {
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

  // Organic coiled intestines SVG
  const colonCap = Math.max(2, state.character.weightKg * 0.12)
  const colonFill = clamp(state.colonWasteL / colonCap, 0, 1.2)
  const colonOver = colonFill >= 1.0
  const smallOp = clamp(0.18 + Math.min(1, state.smallIntestineL / 10) * 0.72, 0.18, 0.9)
  const colonOp = clamp(0.16 + Math.min(1, colonFill) * 0.78, 0.16, 0.94)

  // Winding C-shaped Colon outer frame (ascending -> transverse -> descending -> sigmoid)
  const colonPath =
    'M 80,104 C 60,104 46,90 46,72 L 46,38 C 46,20 62,14 82,14 L 198,14 C 218,14 234,22 234,40 L 234,76 C 234,94 218,104 196,104 C 176,104 168,112 162,126'
  // Coiled Small Intestine nestled inside the Colon frame
  const smallPath =
    'M 96,34 C 122,28 158,28 184,36 C 200,42 198,54 176,56 C 146,58 112,48 92,56 C 72,64 78,76 104,76 C 136,76 168,66 190,74 C 204,80 198,90 170,92 C 138,94 104,84 86,94'

  // Transiting gear beads along the small intestine coil
  const gearBeads = state.smallIntestineGear
    .slice(0, 6)
    .map((tg) => {
      const f = clamp(tg.transitPct / 100, 0, 1)
      // Approximate serpentine coords matching smallPath
      const row = Math.floor(f * 3)
      const local = (f * 3) % 1
      const bx = row === 1 ? 186 - local * 98 : 92 + local * 98
      const by = 36 + row * 24 + Math.sin(local * Math.PI) * 4
      return `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="5" fill="#a855f7" stroke="#fff" stroke-width="1.2"/>`
    })
    .join('')

  // Colon gear / remains dots clustered near the descending colon
  const colonCount = state.colonGear.length + state.colonRemains.length
  const colonBeads = Array.from({ length: Math.min(5, colonCount) })
    .map((_, idx) => {
      const cx = 226 - (idx % 2) * 10
      const cy = 62 + Math.floor(idx / 2) * 14
      return `<circle cx="${cx}" cy="${cy}" r="4" fill="#fbbf24" stroke="#fff" stroke-width="1"/>`
    })
    .join('')

  wrap.className = 'bt2-gfx-box'
  wrap.innerHTML = `
    <svg viewBox="0 0 280 134" class="bt2-svg-flow">
      <defs>
        <filter id="btIntGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.5" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      <!-- Colon Outer Wall -->
      <path d="${colonPath}" fill="none" stroke="rgba(168, 108, 92, 0.42)" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${colonPath}" fill="none" stroke="${colonOver ? '#ef4444' : '#783f32'}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>
      <!-- Colon Live Waste Fill -->
      <path d="${colonPath}" fill="none" stroke="${colonOver ? '#f43f5e' : '#b45309'}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" opacity="${colonOp.toFixed(2)}"/>
      ${
        colonHas
          ? `<path d="${colonPath}" fill="none" stroke="${colonOver ? '#fecaca' : '#fde68a'}" stroke-width="2.5" stroke-dasharray="4 10" opacity="0.45" class="bt2-flow-dash"/>`
          : ''
      }

      <!-- Small Intestine Coils Outer Wall -->
      <path d="${smallPath}" fill="none" stroke="rgba(224, 148, 134, 0.42)" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${smallPath}" fill="none" stroke="#9e5358" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" opacity="0.62"/>
      <!-- Small Intestine Live Slurry Core -->
      <path d="${smallPath}" fill="none" stroke="#34d399" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" opacity="${smallOp.toFixed(2)}" ${smallActive ? 'filter="url(#btIntGlow)"' : ''}/>
      ${
        smallActive
          ? `<path d="${smallPath}" fill="none" stroke="#ecfdf5" stroke-width="2.4" stroke-dasharray="5 9" opacity="0.7" class="bt2-flow-dash"/>`
          : ''
      }

      <!-- Stomach inlet glow badge -->
      <circle cx="96" cy="34" r="6" fill="${stomActive ? 'var(--bt2-accent, #5b8def)' : 'rgba(255,255,255,0.22)'}" stroke="#fff" stroke-width="1.2"/>

      <!-- Gear & remains beads -->
      ${gearBeads}
      ${colonBeads}

      <!-- Clean micro labels -->
      <text x="12" y="16" font-size="8.5" font-weight="700" fill="currentColor" opacity="0.65">SLURRY ${state.slurryL.toFixed(1)}L</text>
      <text x="140" y="124" text-anchor="middle" font-size="8.5" font-weight="700" fill="currentColor" opacity="0.7">SMALL INT ${state.smallIntestineL.toFixed(1)}L · COLON ${state.colonWasteL.toFixed(1)}L</text>
    </svg>
  `
  return wrap
}
