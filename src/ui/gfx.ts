import type { BellyTelemetry, BioState, OrganItem } from '../shared/schema'

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

function zoneColor(pct: number): string {
  if (pct < 35) return '#ef4444'
  if (pct < 65) return '#f59e0b'
  return '#34d399'
}

/**
 * 1. Live Stomach Cross-Section SVG
 * Swells with fillPct, animates liquid wave (acid -> slurry tint),
 * rising gas bubbles, oxygen air pocket, and submerged item markers.
 */
export function renderStomachGfx(state: BioState, t: BellyTelemetry): HTMLElement {
  const wrap = document.createElement('div')
  wrap.className = 'bt2-gfx-box'

  // Swell factor (0.72 flat -> 1.0 full -> 1.08 overstuffed)
  const fillNorm = clamp(t.fillPct / 100, 0, 1.35)
  const rx = 64 + fillNorm * 32 // 64..107
  const ry = 38 + fillNorm * 22 // 38..67
  const cx = 130
  const cy = 76
  const isOver = t.fillPct > 100

  // Liquid pool height inside stomach ellipse (from bottom cy+ry upward)
  const slurryFill = t.capacityL > 0 ? clamp(t.slurryL / t.capacityL, 0, 1.1) : 0
  const fluidFrac = clamp((state.acid / 100) * 0.42 + slurryFill * 0.72, 0.08, 0.96)
  const topY = cy - ry
  const botY = cy + ry
  const liquidY = botY - fluidFrac * (ry * 2)

  // Liquid color shifts from bright acid teal-green (0 slurry) to warm thick amber-rose (high slurry)
  const sr = clamp(t.slurryRatio, 0, 1)
  const liqHue = Math.round(145 - sr * 118) // 145 (acid green) -> 27 (warm amber)
  const liqSat = Math.round(68 + sr * 10)
  const liqLight = Math.round(46 - sr * 4)
  const liqTopColor = `hsla(${liqHue}, ${liqSat}%, ${liqLight + 10}%, 0.78)`
  const liqBotColor = `hsla(${liqHue}, ${liqSat}%, ${liqLight - 8}%, 0.92)`

  // Air pocket tint based on oxygen %
  const o2 = clamp(state.oxygenPct, 0, 100)
  const airColor =
    o2 > 60
      ? 'rgba(56, 189, 248, 0.14)'
      : o2 > 25
        ? 'rgba(245, 158, 11, 0.14)'
        : 'rgba(148, 163, 184, 0.12)'

  // Bubbles count & speed from gasL + loudnessPct
  const bubbleCount = Math.min(9, Math.max(2, Math.round((t.loudnessPct / 18) + t.gasL * 0.6)))
  const bubbleDur = Math.max(1.4, 4.2 - (t.loudnessPct / 100) * 2.4).toFixed(2)
  const bubblesSvg: string[] = []
  for (let i = 0; i < bubbleCount; i++) {
    const bx = cx - rx * 0.6 + ((i * 37) % Math.max(20, Math.round(rx * 1.2)))
    const r = 2 + (i % 3) * 1.3
    const delay = ((i * 0.45) % Number(bubbleDur)).toFixed(2)
    bubblesSvg.push(
      `<circle cx="${bx.toFixed(1)}" cy="${(botY - 8).toFixed(1)}" r="${r}" fill="rgba(255,255,255,0.45)" class="bt2-bubble" style="animation-duration:${bubbleDur}s;animation-delay:-${delay}s"/>`,
    )
  }

  // Item markers inside stomach positioned by depth (bottom / middle / top)
  const stomItems = state.items.filter((i) => i.organ === 'stomach')
  const markersSvg: string[] = []
  const depthY: Record<string, number> = {
    bottom: cy + ry * 0.42,
    middle: cy + ry * 0.05,
    top: cy - ry * 0.35,
  }
  const typeFill: Record<string, string> = {
    Prey: '#ec4899',
    Food: '#f59e0b',
    Drink: '#06b6d4',
    Object: '#a855f7',
    Fluid: '#818cf8',
  }
  stomItems.slice(0, 6).forEach((item, idx) => {
    const spread = stomItems.length > 1 ? (idx - (Math.min(stomItems.length, 6) - 1) / 2) * 32 : 0
    const ix = clamp(cx + spread, cx - rx * 0.65, cx + rx * 0.65)
    const iy = depthY[item.depth] ?? cy
    const mr = clamp(7 + Math.sqrt(item.volume) * 1.8, 7, 19)
    const color = typeFill[item.type] ?? '#f59e0b'
    const pulseClass =
      item.type === 'Prey' && item.lifeState !== 'dead' && item.willingness === 'fighting'
        ? ' bt2-prey-thrash'
        : ''
    const label = item.name.length > 8 ? `${item.name.slice(0, 7)}…` : item.name
    markersSvg.push(
      `<g class="${pulseClass}">
        <circle cx="${ix.toFixed(1)}" cy="${iy.toFixed(1)}" r="${mr.toFixed(1)}" fill="${color}" fill-opacity="${item.lifeState === 'dead' && item.type === 'Prey' ? '0.45' : '0.82'}" stroke="rgba(255,255,255,0.65)" stroke-width="1.2"/>
        <text x="${ix.toFixed(1)}" y="${(iy + 3.5).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#fff">${label.replace(/[<>&]/g, '')}</text>
      </g>`,
    )
  })

  const strokeColor = isOver ? '#f43f5e' : 'rgba(255,255,255,0.34)'
  const glowFilter = isOver ? 'drop-shadow(0 0 8px rgba(244,63,94,0.65))' : 'drop-shadow(0 4px 12px rgba(0,0,0,0.3))'
  const waveSpeed = Math.max(2.2, 6.5 - (t.loudnessPct / 100) * 3.8).toFixed(2)

  wrap.innerHTML = `
    <svg viewBox="0 0 260 152" class="bt2-svg-stomach" style="filter:${glowFilter}">
      <defs>
        <clipPath id="bt2-stom-clip">
          <ellipse cx="${cx}" cy="${cy}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}"/>
        </clipPath>
        <linearGradient id="bt2-liq-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${liqTopColor}"/>
          <stop offset="100%" stop-color="${liqBotColor}"/>
        </linearGradient>
      </defs>
      <!-- Esophagus neck & pylorus exit hints -->
      <path d="M ${cx - 10} 8 L ${cx - 8} ${(topY + 6).toFixed(1)} M ${cx + 10} 8 L ${cx + 8} ${(topY + 6).toFixed(1)}" stroke="rgba(255,255,255,0.22)" stroke-width="2" fill="none" stroke-linecap="round"/>
      <!-- Stomach shell -->
      <ellipse cx="${cx}" cy="${cy}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${airColor}" stroke="${strokeColor}" stroke-width="${isOver ? 2.4 : 1.6}"/>
      <!-- Clipped interior -->
      <g clip-path="url(#bt2-stom-clip)">
        <!-- Animated liquid wave -->
        <g class="bt2-wave" style="animation-duration:${waveSpeed}s">
          <path d="M -40 ${liquidY.toFixed(1)} Q 15 ${(liquidY - 6).toFixed(1)} 70 ${liquidY.toFixed(1)} T 180 ${liquidY.toFixed(1)} T 290 ${liquidY.toFixed(1)} T 400 ${liquidY.toFixed(1)} L 400 170 L -40 170 Z" fill="url(#bt2-liq-grad)"/>
        </g>
        ${bubblesSvg.join('')}
        ${markersSvg.join('')}
      </g>
      <!-- Subtle glass highlight -->
      <ellipse cx="${(cx - rx * 0.34).toFixed(1)}" cy="${(cy - ry * 0.36).toFixed(1)}" rx="${(rx * 0.22).toFixed(1)}" ry="${(ry * 0.14).toFixed(1)}" fill="rgba(255,255,255,0.12)" transform="rotate(-18 ${(cx - rx * 0.34).toFixed(1)} ${(cy - ry * 0.36).toFixed(1)})"/>
      <!-- Size badge -->
      <text x="12" y="18" font-size="10" font-weight="700" fill="currentColor" opacity="0.78">${t.sizeLabel.replace(/[<>&]/g, '')}</text>
      <text x="248" y="18" text-anchor="end" font-size="10" font-weight="700" fill="currentColor" opacity="0.72">${Math.round(t.fillPct)}%</text>
    </svg>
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
        <!-- Head -->
        <circle cx="32" cy="18" r="8.5" fill="${headCol}" fill-opacity="${clamp(0.25 + (item.zones.head / 100) * 0.75, 0.2, 1).toFixed(2)}" stroke="rgba(255,255,255,0.5)" stroke-width="1"/>
        <!-- Torso + Arms -->
        <rect x="21" y="29" width="22" height="26" rx="7" fill="${torsoCol}" fill-opacity="${clamp(0.25 + (item.zones.torso / 100) * 0.75, 0.2, 1).toFixed(2)}" stroke="rgba(255,255,255,0.5)" stroke-width="1"/>
        <rect x="13" y="31" width="6" height="20" rx="3" fill="${torsoCol}" fill-opacity="0.7"/>
        <rect x="45" y="31" width="6" height="20" rx="3" fill="${torsoCol}" fill-opacity="0.7"/>
        <!-- Legs -->
        <rect x="22" y="57" width="8.5" height="25" rx="4" fill="${legsCol}" fill-opacity="${clamp(0.25 + (item.zones.legs / 100) * 0.75, 0.2, 1).toFixed(2)}" stroke="rgba(255,255,255,0.5)" stroke-width="1"/>
        <rect x="33.5" y="57" width="8.5" height="25" rx="4" fill="${legsCol}" fill-opacity="${clamp(0.25 + (item.zones.legs / 100) * 0.75, 0.2, 1).toFixed(2)}" stroke="rgba(255,255,255,0.5)" stroke-width="1"/>
      </g>
      <!-- Live liquid waterline -->
      <rect x="3" y="${waterTop.toFixed(1)}" width="58" height="${waterH.toFixed(1)}" rx="6" fill="rgba(52, 211, 153, 0.26)"/>
      <line x1="3" y1="${waterTop.toFixed(1)}" x2="61" y2="${waterTop.toFixed(1)}" stroke="rgba(110, 231, 183, 0.85)" stroke-width="1.4" stroke-dasharray="3 2"/>
    </svg>
  `
  return wrap
}

/**
 * 3. Animated 3-Stage GI Pipeline Flow Diagram
 * Shows Stomach -> Small Intestine -> Colon with animated flowing droplets when active.
 */
export function renderGiFlowGfx(state: BioState): HTMLElement {
  const wrap = document.createElement('div')
  wrap.className = 'bt2-gfx-flow'

  const stomActive = state.slurryL > 0.05
  const smallActive = state.smallIntestineL > 0.05 || state.smallIntestineGear.length > 0
  const colonHas = state.colonWasteL > 0.05 || state.colonGear.length > 0 || state.colonRemains.length > 0

  wrap.innerHTML = `
    <svg viewBox="0 0 280 56" class="bt2-svg-flow">
      <!-- Connecting tubes -->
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

      <!-- Node 1: Stomach Slurry -->
      <rect x="6" y="8" width="72" height="36" rx="10" fill="rgba(255,255,255,0.06)" stroke="${stomActive ? 'var(--bt2-accent, #5b8def)' : 'rgba(255,255,255,0.14)'}" stroke-width="1.3"/>
      <text x="42" y="22" text-anchor="middle" font-size="8.5" font-weight="700" fill="currentColor" opacity="0.65">SLURRY</text>
      <text x="42" y="36" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${state.slurryL.toFixed(1)}L</text>

      <!-- Node 2: Small Intestine -->
      <rect x="108" y="8" width="68" height="36" rx="10" fill="rgba(255,255,255,0.06)" stroke="${smallActive ? '#34d399' : 'rgba(255,255,255,0.14)'}" stroke-width="1.3"/>
      <text x="142" y="22" text-anchor="middle" font-size="8.5" font-weight="700" fill="currentColor" opacity="0.65">SMALL INT</text>
      <text x="142" y="36" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${state.smallIntestineL.toFixed(1)}L${state.smallIntestineGear.length ? `+${state.smallIntestineGear.length}` : ''}</text>

      <!-- Node 3: Colon -->
      <rect x="206" y="8" width="68" height="36" rx="10" fill="rgba(255,255,255,0.06)" stroke="${colonHas ? '#f59e0b' : 'rgba(255,255,255,0.14)'}" stroke-width="1.3"/>
      <text x="240" y="22" text-anchor="middle" font-size="8.5" font-weight="700" fill="currentColor" opacity="0.65">COLON</text>
      <text x="240" y="36" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${state.colonWasteL.toFixed(1)}L${state.colonGear.length + state.colonRemains.length ? `+${state.colonGear.length + state.colonRemains.length}` : ''}</text>
    </svg>
  `
  return wrap
}
