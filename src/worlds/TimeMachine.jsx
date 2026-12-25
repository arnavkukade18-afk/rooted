import React, { useState, useEffect, useMemo } from 'react'
import { FullPlant } from '../components/PlantArt.jsx'
import { WorldHeader, Challenge, Disclaimer } from '../components/ScienceUI.jsx'
import { WORLDS } from '../data/science.js'
import { SCENARIOS, MILESTONES, simulateGrowth, evaluatePlant } from '../model/plantModel.js'

function SeedStage({ germination, water }) {
  const radicle = Math.max(0, (germination - .35) / .65) * 46
  return (
    <svg viewBox="0 0 600 760" className="stage-plant" aria-label="Germinating seed">
      <rect x="0" y="0" width="600" height="318" fill="#0d1b16" />
      <rect x="0" y="318" width="600" height="442" fill="#231912" />
      <rect x="0" y="318" width="600" height="442" fill="#4ba3d0" opacity={.06 + water * .16} />
      <path d="M0,318 Q300,314 600,318" stroke="#6b563f" strokeWidth="2" fill="none" />
      <ellipse cx="300" cy="378" rx={14 + germination * 4} ry={19 + germination * 4} fill="#9a6c42" stroke="#c79a68" strokeWidth="2" />
      <path d="M294,370 Q300,362 306,370" stroke="#d9b88d" strokeWidth="1" fill="none" />
      {radicle > 0 && <path d={`M300,396 Q${304 + radicle * .1},${396 + radicle * .6} ${300 + radicle * .25},${396 + radicle}`}
        stroke="#d9bfa0" strokeWidth="3" fill="none" strokeLinecap="round" />}
      <text x="300" y="470" textAnchor="middle" fill="#a99680" fontSize="11" letterSpacing="2" fontFamily="Georgia, serif">
        {germination > .35 ? 'RADICLE EMERGING' : 'IMBIBITION · SEED ABSORBING WATER'}
      </text>
    </svg>
  )
}

function GrowthPlant({ snapshot, env }) {
  if (!snapshot.germinated) return <SeedStage germination={snapshot.germination} water={env.soilWater / 100} />
  const p = evaluatePlant(env)
  const shootH = Math.min(185, snapshot.shootHeight * 3.1)
  const rootPx = Math.min(340, snapshot.rootDepth * 8.5)
  return (
    <FullPlant p={p}
      stemTop={318 - shootH}
      rootDepthPx={rootPx}
      leafCount={snapshot.leafCount}
      rootSpread={Math.min(1.45, .6 + snapshot.rootBiomass * .25)}
      showHairs showWater showSugar={false} showSun={false} showGas={false}
      className="time-plant" />
  )
}

function GrowthChart({ seriesA, seriesB, day, colorA, colorB }) {
  const W = 560, H = 150, maxB = Math.max(6, ...seriesA.map(s => s.biomass), ...seriesB.map(s => s.biomass))
  const path = (s) => s.map((d, i) => `${16 + (d.day / 100) * (W - 28)},${H - 18 - (d.biomass / maxB) * (H - 30)}`).join(' ')
  const cx = 16 + (day / 100) * (W - 28)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="growth-chart" aria-label="Illustrative biomass over 100 days">
      <line x1="16" y1={H - 18} x2={W - 10} y2={H - 18} stroke="rgba(255,255,255,.14)" />
      {[25, 50, 75, 100].map((d) => (
        <g key={d}>
          <line x1={16 + (d / 100) * (W - 28)} y1="8" x2={16 + (d / 100) * (W - 28)} y2={H - 18} stroke="rgba(255,255,255,.05)" />
          <text x={16 + (d / 100) * (W - 28)} y={H - 4} textAnchor="middle" fill="#789884" fontSize="9" fontFamily="monospace">{d}d</text>
        </g>
      ))}
      <polyline points={path(seriesA)} fill="none" stroke={colorA} strokeWidth="2.2" />
      <polyline points={path(seriesB)} fill="none" stroke={colorB} strokeWidth="2.2" strokeDasharray="5 4" />
      <line x1={cx} y1="6" x2={cx} y2={H - 18} stroke="#f0cf84" strokeOpacity=".7" strokeDasharray="3 3" />
      <text x="20" y="16" fill="#8fb59a" fontSize="9" letterSpacing="1" fontFamily="Georgia, serif">ILLUSTRATIVE BIOMASS (g)</text>
    </svg>
  )
}

export default function TimeMachine({ onSolve }) {
  const [day, setDay] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [a, setA] = useState('optimal')
  const [b, setB] = useState('drought')

  const scA = SCENARIOS.find((s) => s.id === a)
  const scB = SCENARIOS.find((s) => s.id === b)
  const seriesA = useMemo(() => simulateGrowth(scA.env), [scA])
  const seriesB = useMemo(() => simulateGrowth(scB.env), [scB])
  const snapA = seriesA[Math.min(100, Math.round(day))]
  const snapB = seriesB[Math.min(100, Math.round(day))]
  const milestone = [...MILESTONES].reverse().find((m) => day >= m.day) || MILESTONES[0]
  const world = WORLDS[6]

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => {
      setDay((d) => {
        if (d >= 100) { setPlaying(false); return 100 }
        return Math.min(100, d + speed * .1)
      })
    }, 100)
    return () => clearInterval(id)
  }, [playing, speed])

  const toggle = () => {
    if (day >= 100) setDay(0)
    setPlaying(!playing)
  }

  return (
    <div className="world-shell">
      <WorldHeader world={world} aside={<span className="world-badge">DETERMINISTIC MODEL · 100 DAYS IN 100 SECONDS</span>} />
      <div className="time-layout">
        <div className="time-stage">
          <div className="time-scenario-bar">
            <label><span className="sc-dot" style={{ background: scA.color }} /> Scenario A
              <select value={a} onChange={(e) => setA(e.target.value)}>
                {SCENARIOS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </label>
            <label><span className="sc-dot" style={{ background: scB.color }} /> Scenario B
              <select value={b} onChange={(e) => setB(e.target.value)}>
                {SCENARIOS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </label>
          </div>

          <div className="time-plants">
            <div className="time-plant-wrap">
              <div className="time-plant-tag" style={{ color: scA.color }}>{scA.name}</div>
              <GrowthPlant snapshot={snapA} env={scA.env} />
              <div className="time-plant-stats"><span>Height {snapA.shootHeight.toFixed(0)} cm</span><span>Root {snapA.rootDepth.toFixed(0)} cm</span><span>Leaves {snapA.leafCount}</span></div>
            </div>
            <div className="time-plant-wrap">
              <div className="time-plant-tag" style={{ color: scB.color }}>{scB.name}</div>
              <GrowthPlant snapshot={snapB} env={scB.env} />
              <div className="time-plant-stats"><span>Height {snapB.shootHeight.toFixed(0)} cm</span><span>Root {snapB.rootDepth.toFixed(0)} cm</span><span>Leaves {snapB.leafCount}</span></div>
            </div>
          </div>

          <div className="timeline">
            <div className="timeline-top">
              <strong>DAY {Math.floor(day)} <small>/ 100</small></strong>
              <span className="milestone-chip">{milestone.title} · {milestone.text}</span>
            </div>
            <input type="range" min="0" max="100" step="0.5" value={day} onChange={(e) => { setPlaying(false); setDay(Number(e.target.value)) }} aria-label="Timeline day" />
            <div className="timeline-controls">
              <button className="play-btn" onClick={toggle}>{playing ? '❚❚ Pause' : day >= 100 ? '↺ Replay' : '▶ Play'}</button>
              {[1, 5, 20].map((s) => (
                <button key={s} className={`pill-btn ${speed === s ? 'active' : ''}`} onClick={() => setSpeed(s)}>{s}×</button>
              ))}
              <button className="pill-btn subtle" onClick={() => { setPlaying(false); setDay(0) }}>↺ Reset</button>
            </div>
          </div>
        </div>

        <aside className="time-side">
          <div className="panel-kicker">CUMULATIVE OUTCOME</div>
          <h3>Two environments, one genome</h3>
          <p className="side-lead">Both plants start from the identical seed. Only the environment differs — so every difference in form emerges from the daily balance of carbon gain, water status and allocation.</p>
          <GrowthChart seriesA={seriesA} seriesB={seriesB} day={day} colorA={scA.color} colorB={scB.color} />
          <div className="legend-row"><span><i className="sc-dot" style={{ background: scA.color }} />{scA.name}</span><span><i className="sc-dot" style={{ background: scB.color }} />{scB.name}</span></div>
          <div className="milestone-list">
            {MILESTONES.map((m) => (
              <button key={m.day} className={day >= m.day ? 'reached' : ''} onClick={() => { setPlaying(false); setDay(m.day) }}>
                <span>DAY {m.day}</span><b>{m.title}</b>
              </button>
            ))}
          </div>
          <Challenge worldId="time" onSolved={onSolve} />
          <Disclaimer text="Deterministic teaching model: constant environment per scenario, fixed allometry, no nutrient limits, pests, seasonality or stochasticity. Heights and biomass are illustrative, not crop predictions." />
        </aside>
      </div>
    </div>
  )
}
