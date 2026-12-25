import React from 'react'

// Deterministic pseudo-random for stable procedural details
const rnd = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

export function FlowPath({ d, duration = 3, color = '#6ec6f5', width = 2.4, dash = '2 18', reverse = false, opacity = 1 }) {
  return (
    <g opacity={opacity}>
      <path d={d} fill="none" stroke={color} strokeOpacity=".12" strokeWidth={width * 3} strokeLinecap="round" />
      <path className={`flow-dash ${reverse ? 'rev' : ''}`} d={d} fill="none" stroke={color}
        strokeWidth={width} strokeLinecap="round" strokeDasharray={dash}
        style={{ animationDuration: `${duration}s` }} />
    </g>
  )
}

/** Leaf blade with midrib and lateral veins, anchored at petiole (0,0), pointing +x. */
export function LeafBlade({ length = 76, width = 24, fill = 'url(#leafGrad)', opacity = 1 }) {
  const L = length, W = width
  return (
    <g opacity={opacity}>
      <path d={`M0,0 C${L * .22},${-W} ${L * .68},${-W * .92} ${L},0 C${L * .68},${W * .92} ${L * .22},${W} 0,0 Z`}
        fill={fill} stroke="#0e2817" strokeWidth="1" />
      <path d={`M2,0 Q${L * .5},-2 ${L - 3},0`} stroke="#c6e8b0" strokeOpacity=".5" strokeWidth="1" fill="none" />
      {[.28, .46, .64, .8].map((t, i) => (
        <g key={i} stroke="#c6e8b0" strokeOpacity=".28" strokeWidth=".7" fill="none">
          <path d={`M${L * t},0 Q${L * (t + .09)},${-W * .42} ${L * (t + .15)},${-W * .62}`} />
          <path d={`M${L * t},0 Q${L * (t + .09)},${W * .42} ${L * (t + .15)},${W * .62}`} />
        </g>
      ))}
    </g>
  )
}

const ART_DEFS = (
  <defs>
    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#0d1b16" /><stop offset="100%" stopColor="#0a1611" />
    </linearGradient>
    <linearGradient id="soilGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#2c2018" /><stop offset="35%" stopColor="#231912" />
      <stop offset="75%" stopColor="#1a130e" /><stop offset="100%" stopColor="#120d0a" />
    </linearGradient>
    <linearGradient id="leafGrad" x1="0" y1="0" x2="1" y2=".4">
      <stop offset="0%" stopColor="#3f7a46" /><stop offset="55%" stopColor="#65a85e" /><stop offset="100%" stopColor="#8bd07b" />
    </linearGradient>
    <linearGradient id="stemGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="#3b613b" /><stop offset="50%" stopColor="#6c9a5a" /><stop offset="100%" stopColor="#2e4e31" />
    </linearGradient>
    <linearGradient id="rootGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#c7a882" /><stop offset="100%" stopColor="#8a6c4c" />
    </linearGradient>
    <radialGradient id="sunGlow"><stop offset="0%" stopColor="#f2cc7b" stopOpacity=".35" /><stop offset="100%" stopColor="#f2cc7b" stopOpacity="0" /></radialGradient>
    <radialGradient id="wetGlow"><stop offset="0%" stopColor="#4ba3d0" stopOpacity=".26" /><stop offset="100%" stopColor="#4ba3d0" stopOpacity="0" /></radialGradient>
    <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
  </defs>
)

/**
 * Complete living plant: above-ground canopy and underground root system.
 * `p` is the output of evaluatePlant(), plus optional growth overrides.
 */
export function FullPlant({
  p, showHairs = true, showWater = true, showSugar = true, showSun = true,
  showGas = false, leafCount, rootDepthPx, stemTop, rootSpread = 1, className = '',
  groundY = 318, interactive = false,
}) {
  const vigor = p?.vigor ?? .8
  const wilt = p?.wilt ?? 0
  const supply = p?.supply ?? .8
  const flow = p?.xylemFlow ?? .5
  const sugar = p?.sugarFlow ?? .5
  const light = (p?.env?.light ?? 75) / 100
  const aperture = p?.aperture ?? .6
  const photo = (p?.photosynthesis ?? 12) / 22

  const nLeaves = leafCount ?? Math.round(4 + vigor * 8)
  const top = stemTop ?? (122 - vigor * 26 + wilt * 22)
  const depth = rootDepthPx ?? (230 + (1 - supply) * 130 + vigor * 40)
  const bend = wilt * 16
  const stemPath = `M300,${groundY} C${298 - bend * .3},${groundY - 70} ${302 + bend * .5},${top + 70} ${300 + bend},${top}`
  const rootPath = `M300,${groundY} C${296 + bend * .2},${groundY + depth * .28} ${306 - bend * .2},${groundY + depth * .62} ${300 + bend * .4},${groundY + depth}`

  // Lateral roots, deterministic and responsive to root allocation / spread
  const laterals = []
  const nLat = Math.round(5 + (p?.rootAllocation ?? .4) * 6)
  for (let i = 0; i < nLat; i++) {
    const t = .12 + (i / nLat) * .78
    const y = groundY + depth * t
    const side = i % 2 === 0 ? -1 : 1
    const len = (46 + rnd(i + 3) * 90) * (1.12 - t * .48) * rootSpread * (0.75 + (p?.rootAllocation ?? .4) * .7)
    const x0 = 300 + Math.sin(t * 3.4) * 4
    const d = `M${x0},${y} C${x0 + side * len * .35},${y + 8} ${x0 + side * len * .72},${y + 18 + rnd(i + 9) * 20} ${x0 + side * len},${y + 26 + rnd(i + 15) * 34}`
    laterals.push({ d, t, x0, y, side, len, id: i })
  }

  const waterDur = Math.max(1.4, 7 - flow * 5.2)
  const sugarDur = Math.max(2.2, 8 - sugar * 5.4)

  return (
    <svg className={`plant-art ${className}`} viewBox="0 0 600 760" preserveAspectRatio="xMidYMid meet" role="img"
      aria-label="Illustration of a living plant with leaves above ground and roots in soil">
      {ART_DEFS}

      {/* Atmosphere */}
      <rect x="0" y="0" width="600" height={groundY} fill="url(#skyGrad)" />
      {showSun && <circle cx="128" cy="64" r="150" fill="url(#sunGlow)" opacity={.25 + light * .75} />}
      {showSun && Array.from({ length: 7 }).map((_, i) => (
        <line key={i} x1={70 + i * 26} y1="-10" x2={155 + i * 26} y2={groundY - 40}
          stroke="#f0d08a" strokeOpacity={light * .09} strokeWidth="2" className="sun-ray" style={{ animationDelay: `${i * .4}s` }} />
      ))}

      {/* Soil cross-section */}
      <rect x="0" y={groundY} width="600" height={760 - groundY} fill="url(#soilGrad)" />
      <path d={`M0,${groundY + 58} Q150,${groundY + 46} 300,${groundY + 62} T600,${groundY + 54} L600,${760} L0,760 Z`}
        fill="#1c140e" opacity=".65" />
      <path d={`M0,${groundY + 168} Q180,${groundY + 152} 340,${groundY + 175} T600,${groundY + 160} L600,760 L0,760 Z`}
        fill="#140f0b" opacity=".72" />
      {/* Moisture sheen */}
      <rect x="0" y={groundY} width="600" height={760 - groundY} fill="url(#wetGlow)" opacity={supply * .95} />
      {/* Soil particles & pebbles */}
      {Array.from({ length: 90 }).map((_, i) => {
        const x = rnd(i * 2 + 1) * 600
        const y = groundY + 10 + rnd(i * 2 + 2) * (760 - groundY - 20)
        const r = .8 + rnd(i + 200) * 2.4
        return <circle key={i} cx={x} cy={y} r={r} fill={r > 2.4 ? '#5a4636' : '#8a6e53'} opacity={.14 + rnd(i + 50) * .2} />
      })}
      {/* Dry soil cracks */}
      {supply < .35 && Array.from({ length: 5 }).map((_, i) => (
        <path key={i} d={`M${60 + i * 115},${groundY + 6} l${8 + i * 2},22 l-6,18`}
          stroke="#0a0806" strokeWidth="1.5" fill="none" opacity={(0.35 - supply) * 2.2} />
      ))}
      {/* Surface line */}
      <path d={`M0,${groundY} Q150,${groundY - 4} 300,${groundY} T600,${groundY}`} stroke="#5c4936" strokeWidth="2" fill="none" />
      <path d={`M0,${groundY + 2} Q150,${groundY - 2} 300,${groundY + 2} T600,${groundY + 2}`} stroke="#8fd694" strokeOpacity=".18" strokeWidth="1" fill="none" />

      {/* Root system */}
      <g className="roots">
        <path d={rootPath} stroke="url(#rootGrad)" strokeWidth="11" fill="none" strokeLinecap="round" />
        <path d={rootPath} stroke="#e3c9a4" strokeOpacity=".35" strokeWidth="2" fill="none" />
        {laterals.map((l) => (
          <g key={l.id}>
            <path d={l.d} stroke="url(#rootGrad)" strokeWidth={Math.max(1.6, 4.6 - l.t * 2.6)} fill="none" strokeLinecap="round" />
            <path d={l.d} stroke="#e3c9a4" strokeOpacity=".22" strokeWidth=".7" fill="none" />
            {showHairs && Array.from({ length: 10 }).map((_, k) => {
              const t = .18 + k * .078
              const hx = l.x0 + l.side * l.len * t
              const hy = l.y + (18 + rnd(l.id + 15) * 30) * t + Math.sin(t * 3) * 4
              const dir = k % 2 === 0 ? 1 : -1
              return <line key={k} x1={hx} y1={hy} x2={hx + dir * 4} y2={hy + 9}
                stroke="#d9bfa0" strokeOpacity=".55" strokeWidth=".85" strokeLinecap="round" />
            })}
          </g>
        ))}
        {/* Root cap at tip */}
        <ellipse cx={300 + bend * .4} cy={groundY + depth + 4} rx="5.5" ry="9" fill="#b9956e" />
      </g>

      {/* Animated water uptake + xylem ascent */}
      {showWater && (
        <g>
          <FlowPath d={`M${300 + 90},${groundY + 120} Q${310},${groundY + 115} 300,${groundY + 95} L300,${top + 26}`}
            duration={waterDur} color="#6ec6f5" width={2.4} dash="2 16" opacity={.35 + flow * .65} />
          {laterals.slice(0, 5).map((l) => (
            <FlowPath key={l.id} d={`M${l.x0 + l.side * l.len * .8},${l.y + 24} Q${l.x0 + l.side * l.len * .3},${l.y + 6} 300,${l.y - 4}`}
              duration={waterDur * 1.25} color="#6ec6f5" width={1.5} dash="2 14" opacity={.2 + flow * .5} />
          ))}
          <FlowPath d={rootPath} duration={waterDur * 1.2} color="#6ec6f5" width={2} dash="2 14" opacity={.25 + flow * .5} />
        </g>
      )}

      {/* Stem */}
      <path d={stemPath} stroke="url(#stemGrad)" strokeWidth={7 + vigor * 2} fill="none" strokeLinecap="round" />
      <path d={stemPath} stroke="#a9d392" strokeOpacity=".25" strokeWidth="1.2" fill="none" />

      {/* Canopy leaves */}
      <g className="canopy">
        {Array.from({ length: nLeaves }).map((_, i) => {
          const t = (i + 1) / (nLeaves + 1)
          const y = groundY - 20 - t * (groundY - top - 26)
          const x = 300 + bend * t
          const side = i % 2 === 0 ? -1 : 1
          const scale = (.55 + (1 - t) * .55) * (.72 + vigor * .38)
          const droop = wilt * 34
          const angle = side === -1 ? 180 + 22 + droop : -22 - droop
          const len = 76 * scale
          return (
            <g key={i} transform={`translate(${x},${y}) rotate(${angle})`} className="leaf-group"
              style={{ animationDelay: `${i * .35}s` }}>
              <path d={`M0,0 Q${side === -1 ? -10 : 10},4 ${side === -1 ? -16 : 16},2`} stroke="#4c7845" strokeWidth="2" fill="none" />
              <LeafBlade length={len} width={len * .3} opacity={.72 + vigor * .28} />
            </g>
          )
        })}
        {/* Apical bud / top leaf */}
        <g transform={`translate(${300 + bend},${top + 6}) rotate(${-58 - wilt * 22})`}>
          <LeafBlade length={42 + vigor * 18} width={13} />
        </g>
      </g>

      {/* Phloem sugar export (downward) */}
      {showSugar && (
        <FlowPath d={`M${300 + bend},${top + 34} Q304,${groundY - 90} 305,${groundY + 40}`}
          duration={sugarDur} color="#f0c56d" width={2} dash="2 18" reverse opacity={.2 + sugar * .7} />
      )}

      {/* Gases & transpiration plumes */}
      {showGas && (
        <g>
          {[-1, 1].map((side) => (
            <g key={side}>
              <FlowPath d={`M${300 + side * 60},${top + 90} Q${300 + side * 110},${top + 55} ${300 + side * 145},${top + 30}`}
                duration={Math.max(2, 5 - photo * 3)} color="#9ee8b0" width={1.8} dash="3 16" opacity={.2 + photo * .7} />
              <FlowPath d={`M${300 + side * 150},${top + 60} Q${300 + side * 100},${top + 85} ${300 + side * 55},${top + 100}`}
                duration={Math.max(2, 5 - photo * 3)} color="#e9d38a" width={1.8} dash="3 16" opacity={.15 + photo * .6} />
              <FlowPath d={`M${300 + side * 50},${top + 60} Q${300 + side * 70},${top + 10} ${300 + side * 95},${top - 24}`}
                duration={Math.max(2, 7 - flow * 4)} color="#8dd2f0" width={1.6} dash="2 15" opacity={.15 + aperture * flow * .7} />
            </g>
          ))}
        </g>
      )}
    </svg>
  )
}

/** Microscopic root hair surrounded by soil particles, water films and mineral ions. */
export function RootHairMicro({ waterFlow = .7, mineralFlow = .7 }) {
  const dur = Math.max(1.3, 5 - waterFlow * 3.5)
  return (
    <svg viewBox="0 0 720 460" className="micro-art" role="img" aria-label="Microscopic view of a root hair absorbing water and mineral ions">
      {ART_DEFS}
      <rect width="720" height="460" fill="#15120e" />
      {/* Soil grains */}
      {Array.from({ length: 46 }).map((_, i) => {
        const x = rnd(i * 3 + 1) * 720, y = rnd(i * 3 + 2) * 460
        const r = 14 + rnd(i + 7) * 34
        return <g key={i} opacity={.5 + rnd(i + 20) * .4}>
          <ellipse cx={x} cy={y} rx={r} ry={r * (.72 + rnd(i + 4) * .3)}
            transform={`rotate(${rnd(i + 11) * 180} ${x} ${y})`}
            fill="#3b2f25" stroke="#594636" strokeWidth="1" />
          <ellipse cx={x - r * .22} cy={y - r * .22} rx={r * .22} ry={r * .14} fill="#6c5644" opacity=".35" />
        </g>
      })}
      {/* Water film around grains */}
      <path d="M0,140 Q120,110 220,160 T460,145 T720,175" stroke="#5fb6de" strokeOpacity=".18" strokeWidth="14" fill="none" />
      <path d="M0,320 Q180,290 340,340 T720,310" stroke="#5fb6de" strokeOpacity=".14" strokeWidth="18" fill="none" />

      {/* Epidermal cell + tubular root hair */}
      <path d="M0,0 L250,0 L250,460 L0,460 Z" fill="#4c6b42" stroke="#85a96c" strokeWidth="2" />
      <path d="M250,0 C275,0 285,40 285,120 L285,180 C285,205 420,192 520,205 C560,210 570,240 520,252 C420,266 285,252 285,278 L285,460 L250,460 Z"
        fill="#6d9459" stroke="#a6cf89" strokeWidth="2" />
      <path d="M250,230 L540,228" stroke="#b9df9e" strokeOpacity=".4" strokeWidth="1.5" />
      {/* Nucleus & vacuole */}
      <ellipse cx="150" cy="230" rx="48" ry="62" fill="#83b36c" opacity=".45" />
      <circle cx="205" cy="230" r="18" fill="#3a5b34" stroke="#9ac77d" strokeWidth="1.5" />
      <circle cx="205" cy="230" r="6" fill="#b7dc9c" />
      {/* Cell membrane highlight */}
      <path d="M252,184 C285,184 285,196 420,197 L525,205" stroke="#d6f3c2" strokeOpacity=".55" strokeWidth="2" fill="none" />

      {/* Water molecules moving into root hair */}
      {Array.from({ length: 14 }).map((_, i) => {
        const y = 130 + (i % 7) * 38
        return <FlowPath key={i} d={`M${610 + rnd(i + 3) * 80},${y + 16} Q${480},${y - 12} ${360},${228}`}
          duration={dur + rnd(i + 12) * 1.4} color="#6ec6f5" width={2} dash="2 14" opacity={.35 + waterFlow * .55} />
      })}
      {/* Mineral ions (active transport) */}
      {['NO₃⁻', 'K⁺', 'PO₄³⁻', 'Mg²⁺'].map((ion, i) => (
        <g key={ion} opacity={.35 + mineralFlow * .6}>
          <circle cx={600 - i * 34} cy={330 + (i % 2) * 46} r="16" fill="#1e3540" stroke="#e8c47a" strokeWidth="1" />
          <text x={600 - i * 34} y={334 + (i % 2) * 46} textAnchor="middle" fontSize="10" fill="#f2d89a" fontFamily="monospace">{ion}</text>
        </g>
      ))}
      <FlowPath d="M560,352 Q420,300 270,250" duration={Math.max(2, 5 - mineralFlow * 3)} color="#f2d089" width={1.6} dash="2 14" opacity={.3 + mineralFlow * .6} />

      <text x="36" y="52" fill="#cfe6bf" fontSize="13" fontFamily="Georgia, serif" letterSpacing="1">EPIDERMAL CELL</text>
      <text x="370" y="310" fill="#a8d9f0" fontSize="12" fontFamily="Georgia, serif" letterSpacing="1">WATER FILM · OSMOSIS →</text>
      <text x="520" y="430" fill="#e8c47a" fontSize="11" fontFamily="Georgia, serif" letterSpacing="1">MINERAL IONS</text>
    </svg>
  )
}

/** Enlarged leaf cross-section with chloroplasts, vascular bundle and stomata. */
export function LeafCrossSection({ photosynthesis = 12, light = .75, co2 = 420, aperture = .6 }) {
  const rate = photosynthesis / 22
  return (
    <svg viewBox="0 0 800 460" className="micro-art" role="img" aria-label="Leaf cross-section showing photosynthesis">
      {ART_DEFS}
      <rect width="800" height="460" fill="#0c1912" />
      {/* Sunlight */}
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1={60 + i * 85} y1="0" x2={20 + i * 85} y2="90"
          stroke="#f0cf84" strokeWidth="3" strokeOpacity={light * .4}
          className="sun-ray" style={{ animationDelay: `${i * .25}s` }} />
      ))}
      {/* Upper cuticle & epidermis */}
      <rect x="40" y="86" width="720" height="34" rx="6" fill="#3f6b40" stroke="#7ba76a" strokeWidth="1" />
      <path d="M40,86 Q400,74 760,86" stroke="#b6dca0" strokeOpacity=".5" strokeWidth="3" fill="none" />
      {/* Palisade mesophyll */}
      <rect x="40" y="120" width="720" height="126" fill="#1e3b25" />
      {Array.from({ length: 22 }).map((_, i) => {
        const x = 56 + i * 32
        return <g key={i}>
          <rect x={x} y="126" width="22" height="112" rx="10" fill="#3c6e40" stroke="#659b58" strokeWidth=".8" />
          {[0, 1, 2, 3, 4].map((k) => (
            <ellipse key={k} cx={x + 6 + (k % 2) * 10} cy={144 + k * 21} rx="5.5" ry="3.2"
              fill="#8fd07a" opacity={.55 + rate * .4} />
          ))}
        </g>
      })}
      {/* Spongy mesophyll */}
      <rect x="40" y="246" width="720" height="116" fill="#172e1d" />
      {Array.from({ length: 26 }).map((_, i) => {
        const x = 62 + rnd(i + 1) * 680, y = 258 + rnd(i + 40) * 90
        return <g key={i}>
          <ellipse cx={x} cy={y} rx={13 + rnd(i + 8) * 8} ry={9 + rnd(i + 12) * 6} fill="#35643a" stroke="#5d9255" strokeWidth=".8" />
          <ellipse cx={x - 3} cy={y - 2} rx="4" ry="2.5" fill="#8fd07a" opacity={.5 + rate * .4} />
        </g>
      })}
      {/* Vascular bundle (xylem above, phloem below) */}
      <g transform="translate(600,210)">
        <ellipse cx="0" cy="0" rx="66" ry="76" fill="#234228" stroke="#82ae70" strokeWidth="1.5" />
        <circle cx="-18" cy="-22" r="16" fill="#2b6480" stroke="#6ec6f5" strokeWidth="2" />
        <circle cx="18" cy="-24" r="13" fill="#2b6480" stroke="#6ec6f5" strokeWidth="2" />
        <circle cx="-4" cy="16" r="14" fill="#6f5a2d" stroke="#f0c56d" strokeWidth="2" />
        <circle cx="26" cy="20" r="10" fill="#6f5a2d" stroke="#f0c56d" strokeWidth="2" />
        <text x="0" y="-50" textAnchor="middle" fontSize="9" fill="#8dd2f0" letterSpacing="1">XYLEM</text>
        <text x="0" y="56" textAnchor="middle" fontSize="9" fill="#f0c56d" letterSpacing="1">PHLOEM</text>
      </g>
      {/* Lower epidermis + stoma */}
      <rect x="40" y="362" width="720" height="32" fill="#335b36" stroke="#6e9c62" strokeWidth="1" />
      <path d="M196,362 Q218,340 240,362 M240,362 Q262,340 284,362" fill="#4d8048" stroke="#8fbd79" strokeWidth="1.5" />
      <rect x="236" y="354" width="8" height="40" fill="#0b1710" opacity={.2 + aperture * .8} />
      <path d="M40,394 Q400,400 760,394" stroke="#9ac987" strokeOpacity=".35" strokeWidth="2" fill="none" />

      {/* Animated flows */}
      <FlowPath d="M630,394 Q620,300 618,210" duration={Math.max(1.6, 5 - rate * 3.2)} color="#6ec6f5" width={2.5} opacity={.4 + rate * .5} />
      <FlowPath d="M240,420 Q240,398 244,360 Q320,330 430,290" duration={Math.max(1.8, 6 - rate * 3.6)} color="#f0d88f" width={2.2} opacity={.25 + (co2 / 1000) * .7} />
      <FlowPath d="M244,355 Q260,300 300,265" duration={Math.max(2, 6 - aperture * 3.5)} color="#b6f0c2" width={2} opacity={.3 + rate * .6} />
      <FlowPath d="M614,210 Q490,240 380,240" duration={Math.max(2, 6 - rate * 3.5)} color="#f0c56d" width={2} reverse opacity={.2 + rate * .6} />

      <text x="54" y="70" fill="#f0cf84" fontSize="11" letterSpacing="2" fontFamily="Georgia, serif">PHOTONS ↓</text>
      <text x="54" y="432" fill="#b6f0c2" fontSize="11" letterSpacing="2" fontFamily="Georgia, serif">CO₂ IN · O₂ &amp; H₂O OUT</text>
      <text x="520" y="432" fill="#9ec9b0" fontSize="10" letterSpacing="1.5" fontFamily="Georgia, serif">CHLOROPLASTS · CALVIN CYCLE</text>
    </svg>
  )
}

/** Microscopic stoma: guard cells smoothly morph between closed and open. */
export function StomaMicro({ aperture = .6, showIons = false }) {
  const a = Math.max(0.04, Math.min(1, aperture))
  const halfGap = 3 + a * 30          // pore half-width
  const bulge = 18 + a * 16           // outer bulge of guard cells
  const cellW = 42
  const leftOuter = 230 - halfGap - cellW - bulge * .35
  const rightOuter = 490 + halfGap + cellW + bulge * .35
  const leftInner = 360 - halfGap
  const rightInner = 360 + halfGap

  return (
    <svg viewBox="0 0 720 460" className="micro-art" role="img" aria-label={`Microscopic stoma, ${Math.round(a * 100)}% open`}>
      {ART_DEFS}
      <rect width="720" height="460" fill="#0e1b14" />
      {/* Epidermal pavement cells */}
      {Array.from({ length: 12 }).map((_, i) => {
        const x = (i % 4) * 190 - 20, y = Math.floor(i / 4) * 155 - 10
        return <path key={i}
          d={`M${x},${y + 30} q30,-35 70,-10 q40,25 80,-5 q40,-30 70,5 l0,120 q-40,30 -80,5 q-40,-25 -80,5 q-40,25 -60,-10 Z`}
          fill="#1b3322" stroke="#2e5236" strokeWidth="1" />
      })}
      {/* Guard cells (kidney-shaped, morphing) */}
      <g filter="url(#softGlow)">
        <path d={`M${leftOuter},${230} C${leftOuter - bulge},${110} ${leftInner - 10},${80} ${leftInner},${150}
                  C${leftInner - 6},${195} ${leftInner - 6},${265} ${leftInner},${310}
                  C${leftInner - 10},${380} ${leftOuter - bulge},${350} ${leftOuter},${230} Z`}
          fill="#5a9a52" stroke="#a4d88c" strokeWidth="2.5"
          className="guard-morph" />
        <path d={`M${rightOuter},${230} C${rightOuter + bulge},${110} ${rightInner + 10},${80} ${rightInner},${150}
                  C${rightInner + 6},${195} ${rightInner + 6},${265} ${rightInner},${310}
                  C${rightInner + 10},${380} ${rightOuter + bulge},${350} ${rightOuter},${230} Z`}
          fill="#5a9a52" stroke="#a4d88c" strokeWidth="2.5"
          className="guard-morph" />
      </g>
      {/* Thickened inner walls */}
      <path d={`M${leftInner},${150} C${leftInner - 6},${195} ${leftInner - 6},${265} ${leftInner},${310}`}
        stroke="#d4edb6" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".7" />
      <path d={`M${rightInner},${150} C${rightInner + 6},${195} ${rightInner + 6},${265} ${rightInner},${310}`}
        stroke="#d4edb6" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".7" />
      {/* Guard cell chloroplasts */}
      {[-1, 1].map((s) => [165, 200, 260, 295].map((yy, i) => (
        <ellipse key={`${s}-${i}`} cx={360 + s * (halfGap + 26 + (i % 2) * 12)} cy={yy}
          rx="7" ry="4" fill="#a7e38a" opacity=".75" />
      )))}
      {/* Pore darkness */}
      <ellipse cx="360" cy="230" rx={halfGap} ry="86" fill="#050b07" opacity={.35 + a * .6} />
      {/* Gas & vapour flows */}
      <FlowPath d={`M360,420 Q360,320 360,235`} duration={Math.max(1.5, 5 - a * 3.4)} color="#e9d38a" width={2} opacity={a} />
      <FlowPath d={`M360,235 Q360,130 360,30`} duration={Math.max(1.5, 5 - a * 3.4)} color="#b6f0c2" width={2} reverse opacity={a} />
      <FlowPath d={`M360,220 Q360,110 360,20`} duration={Math.max(1.8, 6 - a * 3.8)} color="#8dd2f0" width={2} reverse opacity={a * .85} />
      {showIons && (
        <g>
          {Array.from({ length: 6 }).map((_, i) => (
            <text key={i} x={leftOuter + 30 + (i % 3) * 24} y={180 + Math.floor(i / 3) * 90}
              fontSize="11" fill="#f2d089" fontFamily="monospace">K⁺</text>
          ))}
          <text x="360" y="446" textAnchor="middle" fontSize="11" fill="#f2d089" letterSpacing="1.5" fontFamily="Georgia, serif">K⁺ INFLUX → OSMOTIC WATER UPTAKE → TURGOR</text>
        </g>
      )}
      <text x="26" y="40" fill="#8fb59a" fontSize="10" letterSpacing="2" fontFamily="Georgia, serif">EPIDERMAL CELLS</text>
      <text x="360" y="22" textAnchor="middle" fill="#b6f0c2" fontSize="11" letterSpacing="2" fontFamily="Georgia, serif">O₂ · H₂O VAPOUR ↑</text>
      <text x="360" y="446" textAnchor="middle" fill="#e9d38a" fontSize="11" letterSpacing="2" fontFamily="Georgia, serif">CO₂ ↓</text>
    </svg>
  )
}

/** Vertical water highway diagram: roots → xylem → leaf → atmosphere. */
export function XylemHighway({ flow = .6, vpd = 1.3, supply = .8, aperture = .6 }) {
  const dur = Math.max(1.2, 6.5 - flow * 5)
  const vessel = `M300,720 L300,560 C296,480 304,400 300,300 C296,210 304,140 300,86`
  return (
    <svg viewBox="0 0 600 760" className="micro-art" role="img" aria-label="Water transport through xylem to leaves">
      {ART_DEFS}
      <rect width="600" height="760" fill="#0a1510" />
      <rect x="0" y="580" width="600" height="180" fill="url(#soilGrad)" />
      <rect x="0" y="580" width="600" height="180" fill="url(#wetGlow)" opacity={supply} />
      <path d="M0,580 L600,580" stroke="#6b563f" strokeWidth="2" />
      {/* Xylem tube */}
      <path d={vessel} stroke="#284b5a" strokeWidth="34" strokeLinecap="round" fill="none" />
      <path d={vessel} stroke="#63b7dc" strokeOpacity=".2" strokeWidth="24" fill="none" />
      <path d={vessel} stroke="#9ad9f5" strokeOpacity=".3" strokeWidth="2" strokeDasharray="3 28" fill="none" />
      {/* Vessel element rings */}
      {[190, 260, 330, 400, 470, 540].map((y) => (
        <path key={y} d={`M283,${y} Q300,${y + 6} 317,${y}`} stroke="#9ad9f5" strokeOpacity=".35" strokeWidth="2" fill="none" />
      ))}
      {/* Flowing water column */}
      <FlowPath d={vessel} duration={dur} color="#7dd3fc" width={4} dash="3 26" opacity={.4 + flow * .6} />
      {/* Root uptake branches */}
      {[-1, 1].map((s) => [0, 1, 2].map((i) => (
        <g key={`${s}${i}`}>
          <path d={`M300,${620 + i * 40} Q${300 + s * 80},${630 + i * 42} ${300 + s * (140 - i * 20)},${670 + i * 32}`}
            stroke="#a58766" strokeWidth={4 - i * .6} fill="none" strokeLinecap="round" />
          <FlowPath d={`M${300 + s * (140 - i * 20)},${670 + i * 32} Q${300 + s * 70},${640 + i * 40} 300,${620 + i * 40}`}
            duration={dur * 1.2} color="#6ec6f5" width={1.8} opacity={.3 + supply * .6} />
        </g>
      )))}
      {/* Canopy & leaves at top */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(300,110) rotate(${s === -1 ? 198 : -18})`}>
          <LeafBlade length={140} width={42} />
        </g>
      ))}
      <g transform="translate(300,80) rotate(-90)"><LeafBlade length={86} width={26} /></g>
      {/* Transpiration plumes */}
      {[-1, 1].map((s) => (
        <FlowPath key={s} d={`M${300 + s * 80},90 Q${300 + s * 120},40 ${300 + s * 160},10`}
          duration={Math.max(1.4, 6 - flow * 4)} color="#8dd2f0" width={2.2} dash="2 14" opacity={.2 + aperture * flow * .8} />
      ))}
      <text x="24" y="44" fill="#8dd2f0" fontSize="11" letterSpacing="2" fontFamily="Georgia, serif">TRANSPIRATION</text>
      <text x="24" y="62" fill="#7c9aa8" fontSize="10" fontFamily="monospace">VPD {vpd.toFixed(2)} kPa</text>
      <text x="338" y="380" fill="#8dd2f0" fontSize="11" letterSpacing="2" fontFamily="Georgia, serif">XYLEM ↑</text>
      <text x="24" y="710" fill="#c7a882" fontSize="11" letterSpacing="2" fontFamily="Georgia, serif">ROOT ABSORPTION</text>
    </svg>
  )
}
