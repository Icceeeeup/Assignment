/**
 * RetroVerse inline SVG artwork generators.
 * Produces crisp, zero-dependency data URIs for game cabinet covers,
 * player avatar presets, and sample community screenshots so the app
 * looks vibrant immediately offline or before Supabase Storage is connected.
 */

const toDataUri = (svg) => `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

export const GAME_COVERS = {
  'neon-serpent': toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#04151f"/>
          <stop offset="55%" stop-color="#071029"/>
          <stop offset="100%" stop-color="#14072b"/>
        </linearGradient>
        <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#00f0ff" stroke-opacity="0.16" stroke-width="1"/>
        </pattern>
        <filter id="glow"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="640" height="360" fill="url(#bg)"/>
      <rect width="640" height="360" fill="url(#grid)"/>
      <g filter="url(#glow)">
        <path d="M 96 256 L 192 256 L 192 160 L 320 160 L 320 96 L 448 96 L 448 224 L 416 224" fill="none" stroke="#39ff14" stroke-width="26" stroke-linecap="square" stroke-linejoin="miter"/>
        <path d="M 96 256 L 192 256 L 192 160 L 320 160 L 320 96 L 448 96 L 448 224 L 416 224" fill="none" stroke="#d9ffcb" stroke-width="6" stroke-linecap="square"/>
        <circle cx="512" cy="224" r="18" fill="#ff2e93"/>
        <circle cx="512" cy="224" r="7" fill="#fff"/>
        <circle cx="256" cy="288" r="12" fill="#ffb800"/>
      </g>
      <rect x="404" y="212" width="10" height="10" fill="#071029"/>
      <rect x="404" y="226" width="10" height="10" fill="#071029"/>
      <text x="36" y="54" fill="#00f0ff" font-family="monospace" font-size="16" font-weight="bold" letter-spacing="4">ARCADE CABINET // 01</text>
      <text x="36" y="330" fill="#39ff14" font-family="monospace" font-size="30" font-weight="bold" letter-spacing="2">NEON SERPENT DX</text>
    </svg>
  `),

  'cyber-breakout': toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#190724"/>
          <stop offset="50%" stop-color="#0d0c24"/>
          <stop offset="100%" stop-color="#061d2e"/>
        </linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="640" height="360" fill="url(#bg)"/>
      <g filter="url(#glow)">
        <g transform="translate(64,62)">
          <rect x="0" y="0" width="94" height="24" rx="4" fill="#ff2e93"/>
          <rect x="104" y="0" width="94" height="24" rx="4" fill="#ff2e93"/>
          <rect x="208" y="0" width="94" height="24" rx="4" fill="#ffb800"/>
          <rect x="312" y="0" width="94" height="24" rx="4" fill="#ff2e93"/>
          <rect x="416" y="0" width="94" height="24" rx="4" fill="#ff2e93"/>
          <rect x="0" y="34" width="94" height="24" rx="4" fill="#a855f7"/>
          <rect x="104" y="34" width="94" height="24" rx="4" fill="#00f0ff"/>
          <rect x="312" y="34" width="94" height="24" rx="4" fill="#00f0ff"/>
          <rect x="416" y="34" width="94" height="24" rx="4" fill="#a855f7"/>
          <rect x="0" y="68" width="94" height="24" rx="4" fill="#00f0ff"/>
          <rect x="104" y="68" width="94" height="24" rx="4" fill="#39ff14"/>
          <rect x="208" y="68" width="94" height="24" rx="4" fill="#39ff14"/>
          <rect x="416" y="68" width="94" height="24" rx="4" fill="#00f0ff"/>
        </g>
        <line x1="220" y1="264" x2="364" y2="152" stroke="#00f0ff" stroke-width="5" stroke-dasharray="10 8" stroke-opacity="0.7"/>
        <circle cx="372" cy="144" r="14" fill="#ffffff"/>
        <circle cx="372" cy="144" r="18" fill="none" stroke="#00f0ff" stroke-width="3"/>
        <rect x="214" y="274" width="160" height="20" rx="10" fill="#00f0ff"/>
        <rect x="234" y="279" width="120" height="6" rx="3" fill="#e0feff"/>
      </g>
      <text x="36" y="38" fill="#ff2e93" font-family="monospace" font-size="16" font-weight="bold" letter-spacing="4">SNES CLASSIC // 02</text>
      <text x="36" y="336" fill="#00f0ff" font-family="monospace" font-size="28" font-weight="bold" letter-spacing="2">CYBER BREAKOUT 2099</text>
    </svg>
  `),

  'star-vanguard': toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#050614"/>
          <stop offset="60%" stop-color="#110b2e"/>
          <stop offset="100%" stop-color="#290a2a"/>
        </linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="640" height="360" fill="url(#bg)"/>
      <g fill="#fff" opacity="0.8">
        <circle cx="80" cy="40" r="1.5"/><circle cx="190" cy="90" r="2"/><circle cx="320" cy="50" r="1.2"/>
        <circle cx="480" cy="80" r="2"/><circle cx="560" cy="140" r="1.5"/><circle cx="120" cy="190" r="1.8"/>
        <circle cx="410" cy="210" r="1.5"/><circle cx="540" cy="260" r="2"/><circle cx="240" cy="270" r="1.2"/>
      </g>
      <g filter="url(#glow)">
        <polygon points="180,90 212,126 180,118 148,126" fill="#ff2e93"/>
        <polygon points="340,70 376,112 340,102 304,112" fill="#ffb800"/>
        <polygon points="480,110 512,146 480,138 448,146" fill="#ff2e93"/>
        <rect x="336" y="130" width="8" height="44" rx="4" fill="#00f0ff"/>
        <rect x="314" y="180" width="6" height="34" rx="3" fill="#39ff14"/>
        <rect x="360" y="170" width="6" height="34" rx="3" fill="#39ff14"/>
        <polygon points="340,210 382,286 340,268 298,286" fill="#00f0ff"/>
        <polygon points="340,224 356,264 340,256 324,264" fill="#ffffff"/>
      </g>
      <text x="36" y="38" fill="#ffb800" font-family="monospace" font-size="16" font-weight="bold" letter-spacing="4">NES SHMUP // 03</text>
      <text x="36" y="336" fill="#ffb800" font-family="monospace" font-size="30" font-weight="bold" letter-spacing="2">STAR VANGUARD</text>
    </svg>
  `),

  'hyper-pong': toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#05161a"/>
          <stop offset="50%" stop-color="#090c1c"/>
          <stop offset="100%" stop-color="#210918"/>
        </linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="640" height="360" fill="url(#bg)"/>
      <line x1="320" y1="30" x2="320" y2="300" stroke="#334155" stroke-width="6" stroke-dasharray="14 14"/>
      <g filter="url(#glow)">
        <rect x="74" y="108" width="22" height="122" rx="11" fill="#00f0ff"/>
        <rect x="544" y="150" width="22" height="122" rx="11" fill="#ff2e93"/>
        <line x1="160" y1="150" x2="395" y2="195" stroke="#39ff14" stroke-width="4" stroke-opacity="0.4"/>
        <circle cx="395" cy="195" r="16" fill="#39ff14"/>
        <circle cx="395" cy="195" r="7" fill="#fff"/>
      </g>
      <text x="232" y="96" fill="#00f0ff" font-family="monospace" font-size="48" font-weight="bold">07</text>
      <text x="358" y="96" fill="#ff2e93" font-family="monospace" font-size="48" font-weight="bold">05</text>
      <text x="36" y="38" fill="#39ff14" font-family="monospace" font-size="16" font-weight="bold" letter-spacing="4">ATARI 2600 // 04</text>
      <text x="36" y="336" fill="#ffffff" font-family="monospace" font-size="30" font-weight="bold" letter-spacing="2">HYPER PONG TURBO</text>
    </svg>
  `),

  'chrono-drifter': toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#140429"/>
          <stop offset="55%" stop-color="#431059"/>
          <stop offset="100%" stop-color="#ff2e93"/>
        </linearGradient>
        <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffe66d"/>
          <stop offset="100%" stop-color="#ff2e93"/>
        </linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="640" height="230" fill="url(#sky)"/>
      <circle cx="320" cy="185" r="88" fill="url(#sun)"/>
      <g fill="#431059">
        <rect x="220" y="176" width="200" height="6"/><rect x="220" y="192" width="200" height="8"/>
        <rect x="220" y="210" width="200" height="10"/>
      </g>
      <polygon points="0,230 95,155 180,210 265,165 360,230" fill="#180830"/>
      <polygon points="310,230 415,150 510,205 580,165 640,230" fill="#180830"/>
      <rect y="230" width="640" height="130" fill="#09071a"/>
      <g stroke="#00f0ff" stroke-opacity="0.45" stroke-width="1.5">
        <line x1="0" y1="255" x2="640" y2="255"/><line x1="0" y1="286" x2="640" y2="286"/>
        <line x1="0" y1="326" x2="640" y2="326"/>
        <line x1="320" y1="230" x2="40" y2="360"/><line x1="320" y1="230" x2="180" y2="360"/>
        <line x1="320" y1="230" x2="320" y2="360"/><line x1="320" y1="230" x2="460" y2="360"/>
        <line x1="320" y1="230" x2="600" y2="360"/>
      </g>
      <text x="36" y="38" fill="#ffe66d" font-family="monospace" font-size="16" font-weight="bold" letter-spacing="4">GBA INDIE RPG // 05</text>
      <text x="36" y="336" fill="#00f0ff" font-family="monospace" font-size="30" font-weight="bold" letter-spacing="2" filter="url(#glow)">CHRONO DRIFTER</text>
    </svg>
  `),

  'shadow-protocol': toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#090a14"/>
          <stop offset="60%" stop-color="#170c2b"/>
          <stop offset="100%" stop-color="#0a222e"/>
        </linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="640" height="360" fill="url(#bg)"/>
      <g fill="#12162b">
        <rect x="40" y="130" width="60" height="170"/><rect x="118" y="90" width="76" height="210"/>
        <rect x="210" y="150" width="54" height="150"/><rect x="380" y="80" width="84" height="220"/>
        <rect x="480" y="120" width="90" height="180"/><rect x="580" y="155" width="44" height="145"/>
      </g>
      <g filter="url(#glow)">
        <circle cx="320" cy="140" r="56" fill="none" stroke="#a855f7" stroke-width="4"/>
        <rect x="292" y="128" width="56" height="14" rx="4" fill="#ff2e93"/>
        <path d="M 278 214 L 362 214 L 348 258 L 292 258 Z" fill="#00f0ff"/>
        <line x1="0" y1="292" x2="640" y2="292" stroke="#a855f7" stroke-width="4"/>
      </g>
      <text x="36" y="38" fill="#a855f7" font-family="monospace" font-size="16" font-weight="bold" letter-spacing="4">GENESIS ACTION // 06</text>
      <text x="36" y="336" fill="#e9d5ff" font-family="monospace" font-size="27" font-weight="bold" letter-spacing="2">SHADOW PROTOCOL ZERO</text>
    </svg>
  `),

  'metroid-fusion': toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#031926"/>
          <stop offset="55%" stop-color="#061229"/>
          <stop offset="100%" stop-color="#0b2e3a"/>
        </linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="640" height="360" fill="url(#bg)"/>
      <circle cx="320" cy="175" r="95" fill="#00f0ff" opacity="0.1"/>
      <g filter="url(#glow)">
        <path d="M 248 168 C 248 102 392 102 392 168 L 380 220 L 320 250 L 260 220 Z" fill="#0f2940" stroke="#00f0ff" stroke-width="5"/>
        <polygon points="270,150 370,150 356,196 320,210 284,196" fill="#39ff14"/>
        <line x1="274" y1="168" x2="366" y2="168" stroke="#eaffdf" stroke-width="4" opacity="0.7"/>
        <circle cx="150" cy="120" r="14" fill="#ffb800"/>
        <circle cx="490" cy="210" r="10" fill="#ff2e93"/>
      </g>
      <text x="36" y="38" fill="#00f0ff" font-family="monospace" font-size="16" font-weight="bold" letter-spacing="4">GBA ROM CABINET // 07</text>
      <text x="36" y="336" fill="#39ff14" font-family="monospace" font-size="30" font-weight="bold" letter-spacing="2">METROID FUSION</text>
    </svg>
  `),

  'metal-slug-advance': toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1f0d05"/>
          <stop offset="55%" stop-color="#2b120c"/>
          <stop offset="100%" stop-color="#111827"/>
        </linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="640" height="360" fill="url(#bg)"/>
      <g filter="url(#glow)">
        <rect x="200" y="170" width="210" height="58" rx="14" fill="#475569" stroke="#ffb800" stroke-width="4"/>
        <rect x="240" y="128" width="120" height="46" rx="10" fill="#64748b" stroke="#ffb800" stroke-width="4"/>
        <rect x="358" y="142" width="110" height="16" rx="4" fill="#94a3b8"/>
        <circle cx="482" cy="150" r="18" fill="#ffb800"/>
        <circle cx="482" cy="150" r="8" fill="#fff"/>
        <circle cx="226" cy="236" r="24" fill="#1e293b" stroke="#ff2e93" stroke-width="4"/>
        <circle cx="305" cy="236" r="24" fill="#1e293b" stroke="#ff2e93" stroke-width="4"/>
        <circle cx="384" cy="236" r="24" fill="#1e293b" stroke="#ff2e93" stroke-width="4"/>
      </g>
      <line x1="0" y1="264" x2="640" y2="264" stroke="#ffb800" stroke-width="3" opacity="0.6"/>
      <text x="36" y="38" fill="#ffb800" font-family="monospace" font-size="16" font-weight="bold" letter-spacing="4">GBA ROM CABINET // 08</text>
      <text x="36" y="336" fill="#ffb800" font-family="monospace" font-size="28" font-weight="bold" letter-spacing="2">METAL SLUG ADVANCE</text>
    </svg>
  `),

  'bloxorz': toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0a061d"/>
          <stop offset="55%" stop-color="#130b2e"/>
          <stop offset="100%" stop-color="#06212e"/>
        </linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="640" height="360" fill="url(#bg)"/>
      <g stroke="#00f0ff" stroke-opacity="0.35" stroke-width="2" fill="#101836">
        <polygon points="180,210 240,180 300,210 240,240"/>
        <polygon points="240,240 300,210 360,240 300,270"/>
        <polygon points="300,210 360,180 420,210 360,240"/>
        <polygon points="360,180 420,150 480,180 420,210"/>
        <polygon points="360,240 420,210 480,240 420,270" fill="#050712" stroke="#39ff14" stroke-opacity="0.9"/>
      </g>
      <g filter="url(#glow)">
        <polygon points="240,120 278,101 316,120 278,139" fill="#d946ef"/>
        <polygon points="240,120 278,139 278,225 240,206" fill="#7e22ce"/>
        <polygon points="278,139 316,120 316,206 278,225" fill="#00f0ff"/>
      </g>
      <text x="36" y="38" fill="#a855f7" font-family="monospace" font-size="16" font-weight="bold" letter-spacing="4">GBA ROM CABINET // 09</text>
      <text x="36" y="336" fill="#00f0ff" font-family="monospace" font-size="30" font-weight="bold" letter-spacing="2">BLOXORZ</text>
    </svg>
  `),

  'let-it-recoil': toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1a0618"/>
          <stop offset="55%" stop-color="#120b24"/>
          <stop offset="100%" stop-color="#051b24"/>
        </linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="640" height="360" fill="url(#bg)"/>
      <g filter="url(#glow)">
        <line x1="160" y1="220" x2="310" y2="145" stroke="#ff2e93" stroke-width="5" stroke-dasharray="12 8"/>
        <line x1="330" y1="138" x2="490" y2="195" stroke="#ffb800" stroke-width="6"/>
        <circle cx="148" cy="226" r="24" fill="#ff2e93"/>
        <circle cx="148" cy="226" r="10" fill="#fff"/>
        <rect x="292" y="122" width="56" height="44" rx="10" fill="#00f0ff" stroke="#fff" stroke-width="3"/>
        <rect x="336" y="136" width="32" height="14" rx="4" fill="#ffb800"/>
        <polygon points="492,196 520,178 512,208 532,226 498,220 480,242 478,210 452,202 480,192 482,166" fill="#39ff14"/>
      </g>
      <text x="36" y="38" fill="#ff2e93" font-family="monospace" font-size="16" font-weight="bold" letter-spacing="4">GBA HOMEBREW // 10</text>
      <text x="36" y="336" fill="#ff2e93" font-family="monospace" font-size="30" font-weight="bold" letter-spacing="2">LET IT RECOIL</text>
    </svg>
  `),

  'marvel-vs-capcom': toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#290418"/>
          <stop offset="48%" stop-color="#0b0829"/>
          <stop offset="100%" stop-color="#031b38"/>
        </linearGradient>
        <linearGradient id="slash" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ff2e93"/>
          <stop offset="50%" stop-color="#ffb800"/>
          <stop offset="100%" stop-color="#00f0ff"/>
        </linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="640" height="360" fill="url(#bg)"/>
      <polygon points="0,0 350,0 245,360 0,360" fill="#ff2e93" opacity="0.14"/>
      <polygon points="350,0 640,0 640,360 245,360" fill="#00f0ff" opacity="0.14"/>
      <g filter="url(#glow)">
        <line x1="365" y1="20" x2="225" y2="340" stroke="url(#slash)" stroke-width="10"/>
        <circle cx="170" cy="175" r="68" fill="#1e0924" stroke="#ff2e93" stroke-width="5"/>
        <polygon points="170,122 192,162 232,168 202,196 208,236 170,214 132,236 138,196 108,168 148,162" fill="#ffb800" opacity="0.9"/>
        <circle cx="470" cy="175" r="68" fill="#071830" stroke="#00f0ff" stroke-width="5"/>
        <polygon points="470,124 514,196 426,196" fill="#00f0ff" opacity="0.9"/>
        <rect x="255" y="138" width="130" height="74" rx="14" fill="#07080f" stroke="#ffb800" stroke-width="4"/>
        <text x="320" y="191" text-anchor="middle" fill="#ffb800" font-family="monospace" font-size="48" font-weight="bold">VS</text>
      </g>
      <text x="36" y="38" fill="#ff2e93" font-family="monospace" font-size="16" font-weight="bold" letter-spacing="4">ARCADE FBNEO // 11</text>
      <text x="36" y="336" fill="#00f0ff" font-family="monospace" font-size="28" font-weight="bold" letter-spacing="2">MARVEL VS CAPCOM</text>
    </svg>
  `),
};

export const AVATAR_PRESETS = [
  {
    id: 'cyber-knight',
    label: 'Cyber Knight',
    url: toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" rx="24" fill="#0c1528"/>
        <circle cx="60" cy="60" r="46" fill="#112240" stroke="#00f0ff" stroke-width="4"/>
        <polygon points="60,22 90,46 82,88 38,88 30,46" fill="#1e293b" stroke="#00f0ff" stroke-width="3"/>
        <rect x="38" y="50" width="44" height="12" rx="4" fill="#00f0ff"/>
        <rect x="50" y="70" width="20" height="6" rx="3" fill="#ff2e93"/>
      </svg>
    `),
  },
  {
    id: 'neon-cat',
    label: 'Neon Cat',
    url: toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" rx="24" fill="#1d0b24"/>
        <polygon points="28,48 40,18 56,38" fill="#ff2e93"/>
        <polygon points="92,48 80,18 64,38" fill="#ff2e93"/>
        <circle cx="60" cy="64" r="34" fill="#2e1040" stroke="#ff2e93" stroke-width="4"/>
        <circle cx="46" cy="58" r="6" fill="#00f0ff"/>
        <circle cx="74" cy="58" r="6" fill="#00f0ff"/>
        <polygon points="60,67 54,75 66,75" fill="#ffb800"/>
      </svg>
    `),
  },
  {
    id: 'pixel-bot',
    label: 'Pixel Bot',
    url: toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" rx="24" fill="#071e1a"/>
        <line x1="60" y1="14" x2="60" y2="30" stroke="#39ff14" stroke-width="4"/>
        <circle cx="60" cy="14" r="6" fill="#ffb800"/>
        <rect x="26" y="32" width="68" height="58" rx="12" fill="#0f2922" stroke="#39ff14" stroke-width="4"/>
        <rect x="40" y="48" width="14" height="14" rx="2" fill="#39ff14"/>
        <rect x="66" y="48" width="14" height="14" rx="2" fill="#39ff14"/>
        <rect x="42" y="72" width="36" height="8" rx="4" fill="#00f0ff"/>
      </svg>
    `),
  },
  {
    id: 'synth-wiz',
    label: 'Synth Wizard',
    url: toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" rx="24" fill="#170d2e"/>
        <polygon points="60,14 96,62 24,62" fill="#4c1d95" stroke="#a855f7" stroke-width="4"/>
        <ellipse cx="60" cy="62" rx="44" ry="10" fill="#a855f7"/>
        <circle cx="60" cy="82" r="24" fill="#1e1b4b" stroke="#ffb800" stroke-width="3"/>
        <circle cx="50" cy="79" r="4" fill="#ffe66d"/>
        <circle cx="70" cy="79" r="4" fill="#ffe66d"/>
      </svg>
    `),
  },
  {
    id: 'arcade-ghost',
    label: 'Arcade Ghost',
    url: toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" rx="24" fill="#191408"/>
        <path d="M 28 60 C 28 32 92 32 92 60 L 92 94 L 78 82 L 60 94 L 42 82 L 28 94 Z" fill="#ffb800" stroke="#ffe66d" stroke-width="3"/>
        <circle cx="48" cy="56" r="9" fill="#fff"/>
        <circle cx="72" cy="56" r="9" fill="#fff"/>
        <circle cx="51" cy="56" r="4.5" fill="#07080f"/>
        <circle cx="75" cy="56" r="4.5" fill="#07080f"/>
      </svg>
    `),
  },
  {
    id: 'star-pilot',
    label: 'Star Pilot',
    url: toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" rx="24" fill="#081124"/>
        <circle cx="60" cy="60" r="40" fill="#172554" stroke="#38bdf8" stroke-width="4"/>
        <rect x="30" y="42" width="60" height="32" rx="14" fill="#0ea5e9"/>
        <path d="M 40 50 Q 60 44 76 52" fill="none" stroke="#e0f2fe" stroke-width="4" stroke-linecap="round"/>
        <rect x="46" y="84" width="28" height="8" rx="4" fill="#ff2e93"/>
      </svg>
    `),
  },
];

export const SCREENSHOT_PRESETS = [
  {
    id: 'shot-serpent',
    label: 'Neon Serpent 14k Run',
    url: toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320">
        <rect width="640" height="320" fill="#04101c"/>
        <rect x="18" y="18" width="604" height="284" rx="12" fill="none" stroke="#00f0ff" stroke-width="3"/>
        <text x="38" y="54" fill="#00f0ff" font-family="monospace" font-size="18" font-weight="bold">SCORE: 14,850   LVL: 11   COMBO: x4</text>
        <path d="M 100 220 L 260 220 L 260 120 L 420 120 L 420 200 L 520 200" fill="none" stroke="#39ff14" stroke-width="22" stroke-linecap="square"/>
        <circle cx="556" cy="200" r="14" fill="#ff2e93"/>
        <text x="38" y="280" fill="#ffb800" font-family="monospace" font-size="16">NEW PERSONAL BEST • CAPTURED ON ARCADE STAGE</text>
      </svg>
    `),
  },
  {
    id: 'shot-breakout',
    label: 'Breakout Clear Frame',
    url: toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320">
        <rect width="640" height="320" fill="#120721"/>
        <rect x="18" y="18" width="604" height="284" rx="12" fill="none" stroke="#ff2e93" stroke-width="3"/>
        <text x="38" y="54" fill="#ff2e93" font-family="monospace" font-size="18" font-weight="bold">STAGE 06 CLEARED!   SCORE: 22,400</text>
        <rect x="100" y="92" width="100" height="22" rx="4" fill="#ffb800"/>
        <rect x="440" y="92" width="100" height="22" rx="4" fill="#00f0ff"/>
        <circle cx="320" cy="170" r="12" fill="#ffffff"/>
        <rect x="240" y="240" width="160" height="16" rx="8" fill="#00f0ff"/>
        <text x="38" y="280" fill="#39ff14" font-family="monospace" font-size="16">LAST TWO BRICKS • 1 LIFE REMAINING</text>
      </svg>
    `),
  },
  {
    id: 'shot-vanguard',
    label: 'Star Vanguard Boss Wave',
    url: toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320">
        <rect width="640" height="320" fill="#09071a"/>
        <rect x="18" y="18" width="604" height="284" rx="12" fill="none" stroke="#ffb800" stroke-width="3"/>
        <text x="38" y="54" fill="#ffb800" font-family="monospace" font-size="18" font-weight="bold">WAVE 09 • INTERCEPTOR SQUAD</text>
        <polygon points="180,96 206,128 154,128" fill="#ff2e93"/>
        <polygon points="320,86 352,126 288,126" fill="#ff2e93"/>
        <polygon points="460,96 486,128 434,128" fill="#ff2e93"/>
        <rect x="316" y="138" width="8" height="40" fill="#00f0ff"/>
        <polygon points="320,196 350,248 290,248" fill="#00f0ff"/>
        <text x="38" y="280" fill="#a855f7" font-family="monospace" font-size="16">NO-HIT RUN IN PROGRESS</text>
      </svg>
    `),
  },
  {
    id: 'shot-setup',
    label: 'CRT Lounge Setup',
    url: toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320">
        <rect width="640" height="320" fill="#0e0c1f"/>
        <rect x="18" y="18" width="604" height="284" rx="12" fill="none" stroke="#a855f7" stroke-width="3"/>
        <rect x="170" y="62" width="300" height="176" rx="18" fill="#1e293b" stroke="#00f0ff" stroke-width="4"/>
        <rect x="192" y="82" width="256" height="128" rx="8" fill="#071024"/>
        <text x="235" y="154" fill="#39ff14" font-family="monospace" font-size="22" font-weight="bold">PRESS START</text>
        <rect x="130" y="248" width="380" height="18" rx="4" fill="#2e1040"/>
        <text x="38" y="286" fill="#00f0ff" font-family="monospace" font-size="16">FRIDAY NIGHT RETROVERSE TOURNAMENT</text>
      </svg>
    `),
  },
];
