import type { BioState } from '../shared/schema'

export type AnatomyView = 'bust' | 'ass' | 'pussy' | 'womb' | 'shaft' | 'mouth'

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

function bustScale(size: number): string {
  if (size < 1.5) return 'scale(.52,.54)'
  if (size < 2.5) return 'scale(.58,.6)'
  if (size < 3.5) return 'scale(.65,.68)'
  if (size < 4.5) return 'scale(.72,.75)'
  if (size < 5.5) return 'scale(.78,.82)'
  if (size < 6.5) return 'scale(.85,.89)'
  if (size < 7.5) return 'scale(.91,.95)'
  if (size < 9) return 'scale(.98,1.03)'
  if (size < 11) return 'scale(1.05,1.1)'
  return 'scale(1.13,1.18)'
}

function sharedDefs(): string {
  return `
    <radialGradient id="anSkin" cx="38%" cy="32%" r="68%" fx="34%" fy="28%">
      <stop offset="0%" stop-color="var(--bt2-skin-0, #ffe7d6)"/>
      <stop offset="34%" stop-color="var(--bt2-skin-1, #f0bc9e)"/>
      <stop offset="68%" stop-color="var(--bt2-skin-2, #c9886a)"/>
      <stop offset="91%" stop-color="var(--bt2-skin-3, #874d36)"/>
      <stop offset="100%" stop-color="var(--bt2-skin-4, #5c301f)"/>
    </radialGradient>
    <radialGradient id="anFlush" cx="54%" cy="54%" r="54%">
      <stop offset="0%" stop-color="#e84862" stop-opacity=".75"/>
      <stop offset="58%" stop-color="#e84862" stop-opacity=".28"/>
      <stop offset="100%" stop-color="#e84862" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="anSheen" cx="36%" cy="28%" r="42%">
      <stop offset="0%" stop-color="#fff8f2" stop-opacity=".78"/>
      <stop offset="48%" stop-color="#ffe6d6" stop-opacity=".24"/>
      <stop offset="100%" stop-color="#ffe6d6" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="anRim" cx="46%" cy="44%" r="56%">
      <stop offset="0%" stop-color="#40180e" stop-opacity="0"/>
      <stop offset="72%" stop-color="#40180e" stop-opacity=".06"/>
      <stop offset="90%" stop-color="#3d170d" stop-opacity=".38"/>
      <stop offset="100%" stop-color="#290d06" stop-opacity=".74"/>
    </radialGradient>
    <linearGradient id="anGrav" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#38130a" stop-opacity="0"/>
      <stop offset="68%" stop-color="#38130a" stop-opacity="0"/>
      <stop offset="88%" stop-color="#38130a" stop-opacity=".34"/>
      <stop offset="100%" stop-color="#240a05" stop-opacity=".68"/>
    </linearGradient>
    <linearGradient id="anCyl" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="var(--bt2-skin-4, #5e2e1d)"/>
      <stop offset="14%" stop-color="var(--bt2-skin-3, #9e5e44)"/>
      <stop offset="36%" stop-color="var(--bt2-skin-0, #fad0b6)"/>
      <stop offset="52%" stop-color="var(--bt2-skin-1, #f2bc9e)"/>
      <stop offset="76%" stop-color="var(--bt2-skin-2, #be7b5e)"/>
      <stop offset="100%" stop-color="var(--bt2-skin-4, #4d2213)"/>
    </linearGradient>
    <linearGradient id="anCylSide" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="var(--bt2-skin-0, #fad4bc)"/>
      <stop offset="28%" stop-color="var(--bt2-skin-1, #f0ba9c)"/>
      <stop offset="65%" stop-color="var(--bt2-skin-2, #be7a5c)"/>
      <stop offset="100%" stop-color="var(--bt2-skin-4, #4a2011)"/>
    </linearGradient>
    <radialGradient id="anGlans" cx="42%" cy="38%" r="64%">
      <stop offset="0%" stop-color="#ffdfd6"/>
      <stop offset="35%" stop-color="#eba498"/>
      <stop offset="70%" stop-color="#c46d64"/>
      <stop offset="92%" stop-color="#853b36"/>
      <stop offset="100%" stop-color="#57211e"/>
    </radialGradient>
    <radialGradient id="anCum" cx="44%" cy="36%" r="64%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#fcf5f7"/>
      <stop offset="88%" stop-color="#e8d5dc"/>
      <stop offset="100%" stop-color="#bfa3ae"/>
    </radialGradient>
    <radialGradient id="anFunnel" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#24080a"/>
      <stop offset="22%" stop-color="#4d171c"/>
      <stop offset="52%" stop-color="#873a36"/>
      <stop offset="82%" stop-color="#b56b56"/>
      <stop offset="100%" stop-color="#c9886a"/>
    </radialGradient>
    <linearGradient id="anMucosa" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f5a3a8"/>
      <stop offset="45%" stop-color="#db6b78"/>
      <stop offset="82%" stop-color="#a83c4b"/>
      <stop offset="100%" stop-color="#691c28"/>
    </linearGradient>
    <linearGradient id="anHood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#b87258" stop-opacity=".2"/>
      <stop offset="32%" stop-color="#d98977" stop-opacity=".85"/>
      <stop offset="72%" stop-color="#eb8f96"/>
      <stop offset="100%" stop-color="#c95766"/>
    </linearGradient>
    <radialGradient id="anWombOut" cx="50%" cy="46%" r="58%">
      <stop offset="0%" stop-color="#f28c9b"/>
      <stop offset="48%" stop-color="#c94b63"/>
      <stop offset="82%" stop-color="#872036"/>
      <stop offset="100%" stop-color="#450a17"/>
    </radialGradient>
    <radialGradient id="anWombIn" cx="50%" cy="48%" r="56%">
      <stop offset="0%" stop-color="#2b040c"/>
      <stop offset="58%" stop-color="#540d1d"/>
      <stop offset="88%" stop-color="#851c33"/>
      <stop offset="100%" stop-color="#b0304a"/>
    </radialGradient>
    <radialGradient id="anTongue" cx="46%" cy="38%" r="62%">
      <stop offset="0%" stop-color="#ffc2cb"/>
      <stop offset="36%" stop-color="#f0788c"/>
      <stop offset="78%" stop-color="#c44158"/>
      <stop offset="100%" stop-color="#821c30"/>
    </radialGradient>
    <linearGradient id="anTeeth" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#d6c5c2"/>
      <stop offset="35%" stop-color="#fffaf7"/>
      <stop offset="85%" stop-color="#f2e6e1"/>
      <stop offset="100%" stop-color="#c4b0ac"/>
    </linearGradient>
    <linearGradient id="anBotFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fff" stop-opacity="1"/>
      <stop offset="84%" stop-color="#fff" stop-opacity="1"/>
      <stop offset="94%" stop-color="#fff" stop-opacity=".42"/>
      <stop offset="100%" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <mask id="anMaskBot"><rect x="0" y="0" width="244" height="226" fill="url(#anBotFade)"/></mask>
    <radialGradient id="anEdgeGrad" cx="50%" cy="50%" r="49%">
      <stop offset="0%" stop-color="#fff" stop-opacity="1"/>
      <stop offset="74%" stop-color="#fff" stop-opacity="1"/>
      <stop offset="90%" stop-color="#fff" stop-opacity=".42"/>
      <stop offset="100%" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <mask id="anEdgeMask"><ellipse cx="122" cy="116" rx="106" ry="104" fill="url(#anEdgeGrad)"/></mask>
    <filter id="anSoftB" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter>
    <filter id="anStrB" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation=".65"/></filter>
    <filter id="anVeinB" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="1"/></filter>
  `
}

export function renderAnatomySvg(state: BioState, view: AnatomyView): HTMLElement {
  const wrap = document.createElement('div')
  wrap.className = 'bt2-gfx-box'
  const a = state.anatomy
  const c = state.character
  let body = ''

  if (view === 'bust') {
    const sc = bustScale(c.breastSize)
    const fl = a.bustFlush || state.arousal >= 55 ? 0.56 : 0.22
    const clv = c.breastSize < 2.2 ? 0.16 : 0.65
    const milkOp = a.bustMilk ? 1 : 0
    const lp = 'M 66,46 C 102,46 122,70 122,114 C 122,156 102,190 62,190 C 20,190 2,156 4,114 C 6,70 30,46 66,46 Z'
    const rp = 'M 178,46 C 142,46 122,70 122,114 C 122,156 142,190 182,190 C 224,190 242,156 240,114 C 238,70 214,46 178,46 Z'
    body = `
      <defs>
        <clipPath id="anBClipL"><path d="${lp}"/></clipPath>
        <clipPath id="anBClipR"><path d="${rp}"/></clipPath>
      </defs>
      <g transform="translate(122,92) ${sc} translate(-122,-92)">
        <path d="${lp}" fill="url(#anSkin)"/>
        <g clip-path="url(#anBClipL)">
          <path d="${lp}" fill="url(#anFlush)" opacity="${fl}"/>
          <path d="${lp}" fill="url(#anSheen)" opacity=".32"/>
          <path d="${lp}" fill="url(#anGrav)" opacity=".3"/>
          <path d="${lp}" fill="url(#anRim)"/>
          <ellipse cx="122" cy="116" rx="9" ry="50" fill="#2e0d07" opacity="${clv}" filter="url(#anSoftB)"/>
          <g transform="translate(56,128)">
            <ellipse rx="15" ry="13.5" fill="#d66571" opacity=".85" filter="url(#anVeinB)"/>
            <ellipse rx="5.4" ry="5.1" fill="#b83b4d" stroke="#701826" stroke-width=".6"/>
            <circle cx="-1.5" cy="-1.4" r="1.5" fill="#ffe8ec" opacity=".82"/>
          </g>
        </g>
        <path d="${lp}" fill="none" stroke="#75412e" stroke-width="1.5"/>
        <g opacity="${milkOp}" transform="translate(56,128)">
          <path d="M 0,4 C -.6,18 .6,36 0,54" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>
          <ellipse cx="0" cy="14" rx="3.2" ry="5.2" fill="url(#anCum)"/>
          <ellipse cx="0" cy="3" rx="4.5" ry="3.8" fill="url(#anCum)"/>
        </g>
        <path d="${rp}" fill="url(#anSkin)"/>
        <g clip-path="url(#anBClipR)">
          <path d="${rp}" fill="url(#anFlush)" opacity="${fl}"/>
          <path d="${rp}" fill="url(#anSheen)" opacity=".32"/>
          <path d="${rp}" fill="url(#anGrav)" opacity=".3"/>
          <path d="${rp}" fill="url(#anRim)"/>
          <ellipse cx="122" cy="116" rx="9" ry="50" fill="#2e0d07" opacity="${clv}" filter="url(#anSoftB)"/>
          <g transform="translate(188,128)">
            <ellipse rx="15" ry="13.5" fill="#d66571" opacity=".85" filter="url(#anVeinB)"/>
            <ellipse rx="5.4" ry="5.1" fill="#b83b4d" stroke="#701826" stroke-width=".6"/>
            <circle cx="-1.5" cy="-1.4" r="1.5" fill="#ffe8ec" opacity=".82"/>
          </g>
        </g>
        <path d="${rp}" fill="none" stroke="#75412e" stroke-width="1.5"/>
        <g opacity="${milkOp}" transform="translate(188,128)">
          <path d="M 0,4 C .6,18 -.6,36 0,54" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>
          <ellipse cx="0" cy="14" rx="3.2" ry="5.2" fill="url(#anCum)"/>
          <ellipse cx="0" cy="3" rx="4.5" ry="3.8" fill="url(#anCum)"/>
        </g>
      </g>`
  } else if (view === 'ass') {
    const sc = clamp(0.62 + (c.hipSize - 75) * 0.0085, 0.58, 1.15).toFixed(2)
    const lp = a.assSpread
      ? 'M 70,42 C 103,42 121,68 119,92 C 110,106 110,132 119,146 C 121,170 103,196 60,196 C 14,196 -4,156 0,110 C 4,66 32,42 70,42 Z'
      : 'M 74,42 C 106,42 122,68 122,94 C 122,110 122,128 122,144 C 122,170 106,196 64,196 C 18,196 0,156 4,110 C 8,66 36,42 74,42 Z'
    const rp = a.assSpread
      ? 'M 174,42 C 141,42 123,68 125,92 C 134,106 134,132 125,146 C 123,170 141,196 184,196 C 230,196 248,156 244,110 C 240,66 212,42 174,42 Z'
      : 'M 170,42 C 138,42 122,68 122,94 C 122,110 122,128 122,144 C 122,170 138,196 180,196 C 226,196 244,156 240,110 C 236,66 208,42 170,42 Z'
    body = `
      <defs>
        <clipPath id="anAClipL"><path d="${lp}"/></clipPath>
        <clipPath id="anAClipR"><path d="${rp}"/></clipPath>
      </defs>
      <g transform="translate(122,114) scale(${sc}) translate(-122,-114)">
        <g opacity="${a.assSpread ? 1 : 0}">
          <rect x="98" y="78" width="48" height="82" rx="18" fill="var(--bt2-skin-3, #874d36)"/>
          <ellipse cx="122" cy="119" rx="17" ry="26" fill="url(#anFunnel)" filter="url(#anSoftB)"/>
          <ellipse cx="122" cy="119" rx="6.5" ry="8" fill="#3b0e12" opacity=".75" filter="url(#anSoftB)"/>
          <path d="M 122,110 L 122,128 M 114.5,119 L 129.5,119 M 116.5,113.5 L 127.5,124.5 M 127.5,113.5 L 116.5,124.5" stroke="#29070a" stroke-width="1.15" stroke-linecap="round" opacity=".72" filter="url(#anStrB)"/>
          <ellipse cx="122" cy="119" rx="1.8" ry="2.4" fill="#170204"/>
          ${a.assSlick ? '<path d="M 122,123 C 121.5,134 122.5,146 122,158" fill="none" stroke="#fff5f7" stroke-width="1.6" opacity=".68"/>' : ''}
          ${a.assCream ? '<path d="M 122,114 C 126,114 128.5,120 127.5,129 C 126.5,138 125,146 124,158 C 123,164 121,164 120,158 C 119,146 117.5,138 116.5,129 C 115.5,120 118,114 122,114 Z" fill="url(#anCum)"/>' : ''}
          ${a.plugged ? '<g><ellipse cx="122" cy="119" rx="8.4" ry="9.4" fill="#d49382" stroke="#4a1d15" stroke-width=".75"/><ellipse cx="122" cy="119" rx="6.4" ry="7.2" fill="#e82a7a" stroke="#5c062a" stroke-width=".65"/><ellipse cx="120" cy="116.2" rx="1.8" ry="2.5" fill="#fff" opacity=".9"/></g>' : ''}
        </g>
        <path d="${lp}" fill="url(#anSkin)"/>
        <g clip-path="url(#anAClipL)">
          <path d="${lp}" fill="url(#anFlush)" opacity="${a.assSlapped || state.arousal >= 60 ? 0.5 : 0.22}"/>
          <path d="${lp}" fill="url(#anSheen)" opacity="${a.assSlick ? 0.72 : 0.3}"/>
          <path d="${lp}" fill="url(#anGrav)" opacity=".35"/>
          <path d="${lp}" fill="url(#anRim)"/>
        </g>
        <path d="${lp}" fill="none" stroke="#75412e" stroke-width="1.5"/>
        <path d="${rp}" fill="url(#anSkin)"/>
        <g clip-path="url(#anAClipR)">
          <path d="${rp}" fill="url(#anFlush)" opacity="${a.assSlapped || state.arousal >= 60 ? 0.52 : 0.22}"/>
          ${a.assSlapped ? '<g transform="translate(178,124) rotate(-18)" filter="url(#anSoftB)"><ellipse rx="28" ry="24" fill="#e83155" opacity=".45"/><path d="M -11,13 C -15,7 -13,-1 -9,-2 C -12,-11 -13,-20 -11,-23 C -8,-25 -5,-18 -4,-6 C -3,-16 -2,-25 1,-26 C 4,-26 4,-16 3,-5 C 6,-14 10,-23 13,-22 C 16,-21 13,-12 9,-3 C 13,-10 18,-15 21,-14 C 23,-12 18,-4 13,4 C 15,10 11,17 1,17 C -7,17 -10,15 -11,13 Z" fill="#d91e44" opacity=".76"/></g>' : ''}
          <path d="${rp}" fill="url(#anSheen)" opacity="${a.assSlick ? 0.72 : 0.3}"/>
          <path d="${rp}" fill="url(#anGrav)" opacity=".35"/>
          <path d="${rp}" fill="url(#anRim)"/>
        </g>
        <path d="${rp}" fill="none" stroke="#75412e" stroke-width="1.5"/>
      </g>`
  } else if (view === 'pussy') {
    const ps = a.pussyState
    const open = ps === 'creampied' ? 'scale(1.5,1.2)' : ps === 'soaked' ? 'scale(1.18,1.1)' : ps === 'calm' ? 'scale(.22,.68)' : 'scale(.85,1)'
    const slickOp = ps === 'soaked' || ps === 'creampied' ? 0.92 : ps === 'aroused' ? 0.42 : 0
    body = `
      <g mask="url(#anEdgeMask)">
        <ellipse cx="122" cy="116" rx="108" ry="106" fill="url(#anSkin)"/>
        <path d="M 54,48 C 44,96 52,152 78,198 M 190,48 C 200,96 192,152 166,198" fill="none" stroke="#3b160b" stroke-width="10" opacity=".68" filter="url(#anSoftB)"/>
        <ellipse cx="96" cy="122" rx="28" ry="56" fill="url(#anFlush)" opacity=".48"/>
        <ellipse cx="148" cy="122" rx="28" ry="56" fill="url(#anFlush)" opacity=".48"/>
        <ellipse cx="122" cy="118" rx="18" ry="78" fill="#421410" opacity=".75" filter="url(#anSoftB)"/>
        <path d="M 122,64 C 127,82 129,106 129,132 C 129,156 126,172 122,180 C 118,172 115,156 115,132 C 115,106 117,82 122,64 Z" fill="url(#anWombIn)"/>
        <g transform="translate(122,138) ${open} translate(-122,-138)">
          <ellipse cx="122" cy="138" rx="9.5" ry="19" fill="#9e2438" opacity=".85"/>
          <ellipse cx="122" cy="138" rx="6.2" ry="14.5" fill="#3d0610"/>
          <ellipse cx="122" cy="139" rx="3.6" ry="10.2" fill="#1c0206"/>
        </g>
        <path d="M 122,56 C 110,64 104,92 105,122 C 106,150 113,172 122,182 C 120,164 117,144 117,124 C 117,100 120,74 122,56 Z" fill="url(#anMucosa)" stroke="#751d2b" stroke-width=".9"/>
        <path d="M 122,56 C 134,64 140,92 139,122 C 138,150 131,172 122,182 C 124,164 127,144 127,124 C 127,100 124,74 122,56 Z" fill="url(#anMucosa)" stroke="#751d2b" stroke-width=".9"/>
        <ellipse cx="122" cy="62.5" rx="4.8" ry="6.2" fill="#e8647c" stroke="#7a1527" stroke-width=".75"/>
        <ellipse cx="121" cy="63.2" rx="1.5" ry="2.1" fill="#fff" opacity=".82"/>
        <path d="M 113,70 C 113,54 117,45 122,45 C 127,45 131,54 131,70 C 128,62 125,58.5 122,58.5 C 119,58.5 116,62 113,70 Z" fill="url(#anHood)"/>
        <g opacity="${slickOp}">
          <path d="M 122,162 C 121.2,174 122.8,186 122,198" fill="none" stroke="#fff5f7" stroke-width="1.8" opacity=".6"/>
          <ellipse cx="122" cy="174" rx="2.4" ry="4.2" fill="#fff2f5" opacity=".7"/>
        </g>
        ${ps === 'creampied' ? '<path d="M 122,124 C 128,124 132,133 131,144 C 130,154 127,162 126,174 C 125,182 119,182 118,174 C 117,162 114,154 113,144 C 112,133 116,124 122,124 Z" fill="url(#anCum)"/>' : ''}
      </g>`
  } else if (view === 'womb') {
    const ws = a.wombState
    const wOut =
      ws === 'bloated' || state.pregProgress >= 50
        ? 'M 122,10 C 184,10 212,44 208,86 C 204,120 170,134 146,136 L 98,136 C 74,134 40,120 36,86 C 32,44 60,10 122,10 Z'
        : ws === 'flooding'
          ? 'M 122,20 C 166,20 188,46 184,80 C 180,108 158,124 144,132 L 100,132 C 86,124 64,108 60,80 C 56,46 78,20 122,20 Z'
          : 'M 122,26 C 158,26 176,48 172,78 C 168,104 152,122 142,132 L 102,132 C 92,122 76,104 72,78 C 68,48 86,26 122,26 Z'
    const wIn =
      ws === 'bloated' || state.pregProgress >= 50
        ? 'M 122,18 C 176,18 200,48 196,86 C 192,116 162,128 136,130 L 108,130 C 82,128 52,116 48,86 C 44,48 68,18 122,18 Z'
        : ws === 'flooding'
          ? 'M 122,30 C 158,30 176,52 172,80 C 168,104 148,118 134,126 L 110,126 C 96,118 76,104 72,80 C 68,52 86,30 122,30 Z'
          : 'M 122,36 C 150,36 164,54 160,78 C 156,100 142,116 132,126 L 112,126 C 102,116 88,100 84,78 C 80,54 94,36 122,36 Z'
    const poolY = ws === 'bloated' ? -4 : ws === 'flooding' ? 36 : 120
    const eggSvg =
      state.eggs && state.eggs.count > 0
        ? Array.from({ length: Math.min(5, state.eggs.count) })
            .map((_, i) => {
              const ex = 98 + (i % 3) * 24
              const ey = 92 - Math.floor(i / 3) * 22
              return `<ellipse cx="${ex}" cy="${ey}" rx="11" ry="13.5" fill="#fef3c7" stroke="#d97706" stroke-width="1.1"/>`
            })
            .join('')
        : ''
    body = `
      <defs>
        <clipPath id="anWClip"><path d="${wIn}"/></clipPath>
      </defs>
      <g mask="url(#anMaskBot)">
        <path d="M 76,62 C 50,52 34,62 28,78 C 24,88 34,96 44,90 M 168,62 C 194,52 210,62 216,78 C 220,88 210,96 200,90" fill="none" stroke="url(#anWombOut)" stroke-width="6.5" stroke-linecap="round"/>
        <ellipse cx="42" cy="86" rx="10" ry="7.5" fill="url(#anWombOut)"/>
        <ellipse cx="202" cy="86" rx="10" ry="7.5" fill="url(#anWombOut)"/>
        ${ws === 'ovulating' ? '<circle cx="42" cy="86" r="18" fill="url(#anFlush)"/><circle cx="202" cy="86" r="18" fill="url(#anFlush)"/>' : ''}
        <path d="${wOut}" fill="url(#anWombOut)" stroke="#5e1123" stroke-width="1.5"/>
        <path d="${wIn}" fill="url(#anWombIn)"/>
        <g clip-path="url(#anWClip)">
          <g transform="translate(0,${poolY})">
            <path d="M 24,52 Q 74,40 122,50 T 220,48 L 220,165 L 24,165 Z" fill="url(#anCum)"/>
          </g>
          ${eggSvg}
        </g>
        <path d="M 98,128 C 82,148 78,184 78,224 L 166,224 C 166,184 162,148 146,128 Z" fill="url(#anWombOut)" stroke="#5e1123" stroke-width="1.5"/>
        <path d="M 106,130 C 90,148 88,184 88,224 L 156,224 C 156,184 154,148 138,130 Z" fill="url(#anWombIn)"/>
        ${ws === 'entering' || ws === 'flooding' ? '<g transform="translate(0,32)"><path d="M 91,236 C 92,202 93,178 95,156 L 149,156 C 151,178 152,202 153,236 Z" fill="url(#anCyl)" stroke="#6e3926" stroke-width="1.2"/><path d="M 122,126 C 141,126 154,142 154,158 C 154,168 140,170 129,164 C 125,161 122,158 122,158 C 122,158 119,161 115,164 C 104,170 90,168 90,158 C 90,142 103,126 122,126 Z" fill="url(#anGlans)" stroke="#6e302b" stroke-width="1.3"/></g>' : ''}
        <ellipse cx="105" cy="130" rx="13.5" ry="9.5" fill="url(#anWombOut)" stroke="#631224" stroke-width="1.1"/>
        <ellipse cx="139" cy="130" rx="13.5" ry="9.5" fill="url(#anWombOut)" stroke="#631224" stroke-width="1.1"/>
      </g>`
  } else if (view === 'shaft') {
    const ps = c.penisState
    const isSoft = ps === 'soft'
    const isEng = ps === 'engorged' || state.arousal >= 88
    const ang = a.shaftAngle
    if (ang === 'side') {
      const sh = isSoft
        ? 'M 16,98 C 48,100 76,118 98,142 L 68,164 C 50,144 34,138 16,138 Z'
        : 'M 16,92 C 68,96 116,82 150,54 L 174,92 C 134,124 78,148 16,148 Z'
      const gl = isSoft
        ? 'M 101,138 C 115,151 119,172 110,182 C 100,191 79,180 64,165 C 60,160 66,155 75,149 C 85,143 95,133 101,138 Z'
        : 'M 145,48 C 168,33 196,34 204,45 C 211,57 197,80 175,98 C 168,103 163,94 159,80 C 154,66 139,53 145,48 Z'
      body = `<path d="${sh}" fill="url(#anCylSide)" stroke="#6e3926" stroke-width="1.4"/><path d="${gl}" fill="url(#anGlans)" stroke="#6e302b" stroke-width="1.4"/>`
    } else if (ang === 'down') {
      body = `<path d="M 84,6 C 85,58 86,112 91,158 L 153,158 C 158,112 159,58 160,6 Z" fill="url(#anCyl)" stroke="#6e3926" stroke-width="1.4"/><path d="M 122,202 C 100,202 85,180 85,158 C 85,146 102,143 122,145 C 142,143 159,146 159,158 C 159,180 144,202 122,202 Z" fill="url(#anGlans)" stroke="#6e302b" stroke-width="1.4"/>`
    } else {
      const sh = isSoft
        ? 'M 98,224 C 98,192 101,160 103,134 L 141,134 C 143,160 146,192 146,224 Z'
        : isEng
          ? 'M 74,224 C 74,164 76,106 83,58 L 161,58 C 168,106 170,164 170,224 Z'
          : 'M 84,224 C 85,172 86,118 91,72 L 153,72 C 158,118 159,172 160,224 Z'
      const gl = isSoft
        ? 'M 122,102 C 136,102 146,118 146,134 C 146,143 136,146 127,141 C 124,139 122,137 122,137 C 122,137 120,139 117,141 C 108,146 98,143 98,134 C 98,118 108,102 122,102 Z'
        : isEng
          ? 'M 122,10 C 149,10 167,36 167,60 C 167,75 147,78 132,69 C 126,65 122,61 122,61 C 122,61 118,65 112,69 C 97,78 77,75 77,60 C 77,36 95,10 122,10 Z'
          : 'M 122,28 C 144,28 159,50 159,72 C 159,85 143,88 130,81 C 125,78 122,74 122,74 C 122,74 119,78 114,81 C 101,88 85,85 85,72 C 85,50 100,28 122,28 Z'
      const tipY = isSoft ? 109 : isEng ? 19 : 36
      body = `
        <g mask="url(#anMaskBot)">
          <path d="${sh}" fill="url(#anCyl)" stroke="#6e3926" stroke-width="1.4"/>
          <path d="${gl}" fill="url(#anGlans)" stroke="#6e302b" stroke-width="1.4"/>
          <g transform="translate(122,${tipY})">
            <ellipse rx="1.3" ry="5.5" fill="#2b0708"/>
            ${isEng ? '<ellipse cy=".6" rx="4.2" ry="3.4" fill="#fff" opacity=".82"/>' : ''}
          </g>
        </g>`
    }
  } else {
    // Mouth view
    const ms = a.mouthState
    const cav =
      ms === 'closed'
        ? 'M 72,114 C 90,113 108,113 122,113 C 136,113 154,113 172,114 C 154,115 136,115 122,115 C 108,115 90,115 72,114 Z'
        : ms === 'wide-open'
          ? 'M 60,114 C 68,66 96,56 122,56 C 148,56 176,66 184,114 C 176,168 150,180 122,180 C 94,180 68,168 60,114 Z'
          : ms === 'tongue-out' || ms === 'cum-filled'
            ? 'M 74,114 C 86,90 106,86 122,86 C 138,86 158,90 170,114 C 158,144 140,152 122,152 C 104,152 86,144 74,114 Z'
            : 'M 76,114 C 90,99 108,97 122,97 C 136,97 154,99 168,114 C 154,132 138,136 122,136 C 106,136 90,132 76,114 Z'
    const ulip =
      ms === 'closed'
        ? 'M 66,114 C 82,98 102,88 112,90 C 117,91 120,94 122,94 C 124,94 127,91 132,90 C 142,88 162,98 178,114 C 156,116 138,116 122,115 C 106,116 88,116 66,114 Z'
        : ms === 'wide-open'
          ? 'M 54,114 C 66,68 96,42 110,44 C 116,45 119,49 122,49 C 125,49 128,45 134,44 C 148,42 178,68 190,114 C 174,72 148,58 122,58 C 96,58 70,72 54,114 Z'
          : 'M 68,114 C 80,92 102,78 112,80 C 117,81 120,85 122,85 C 124,85 127,81 132,80 C 142,78 164,92 176,114 C 158,101 138,98 122,98 C 106,98 86,101 68,114 Z'
    const llip =
      ms === 'closed'
        ? 'M 66,114 C 88,116 106,116 122,115 C 138,116 156,116 178,114 C 162,138 142,146 122,146 C 102,146 82,138 66,114 Z'
        : ms === 'wide-open'
          ? 'M 54,114 C 70,164 96,178 122,178 C 148,178 174,164 190,114 C 178,184 152,202 122,202 C 92,202 66,184 54,114 Z'
          : 'M 68,114 C 86,130 106,134 122,134 C 138,134 158,130 176,114 C 162,148 142,160 122,160 C 102,160 82,148 68,114 Z'
    body = `
      <defs><clipPath id="anMClip"><path d="${cav}"/></clipPath></defs>
      <g mask="url(#anEdgeMask)">
        <ellipse cx="122" cy="116" rx="110" ry="106" fill="url(#anSkin)"/>
        <path d="${cav}" fill="url(#anWombIn)"/>
        <g clip-path="url(#anMClip)">
          ${ms !== 'closed' ? '<ellipse cx="122" cy="144" rx="44" ry="26" fill="url(#anTongue)"/>' : ''}
          ${ms === 'wide-open' ? '<ellipse cx="122" cy="116" rx="28" ry="34" fill="#120104" filter="url(#anSoftB)"/>' : ''}
          ${ms === 'cum-filled' ? '<path d="M 68,120 Q 96,112 122,118 T 176,118 L 176,172 L 68,172 Z" fill="url(#anCum)"/>' : ''}
        </g>
        <path d="${llip}" fill="url(#anMucosa)" stroke="#751d2d" stroke-width=".95"/>
        <path d="${ulip}" fill="url(#anMucosa)" stroke="#751d2d" stroke-width=".95"/>
        ${ms === 'tongue-out' ? '<path d="M 94,124 C 90,158 102,191 122,193 C 142,191 154,158 150,124 C 138,118 106,118 94,124 Z" fill="url(#anTongue)" stroke="#821e33" stroke-width="1"/>' : ''}
      </g>`
  }

  wrap.innerHTML = `<div class="bt2-stage"><svg viewBox="0 0 244 230" class="bt2-svg-belly bt2-m-still"><defs>${sharedDefs()}</defs>${body}</svg></div>`
  return wrap
}
