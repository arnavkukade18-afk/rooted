import React, { useState } from 'react'
import { LeafCrossSection } from '../components/PlantArt.jsx'
import { ParamSlider, ControlPanel, Readout } from '../components/Controls.jsx'
import { Hotspot, ScienceNote, Challenge, WorldHeader, LimitingCallout, Disclaimer } from '../components/ScienceUI.jsx'
import { HOTSPOTS, WORLDS } from '../data/science.js'
import { evaluatePlant } from '../model/plantModel.js'

const EQUATION_TERMS = [
  { id: 'co2', text: '6 CO₂', role: 'Carbon source', detail: 'Carbon dioxide diffuses through stomata into the stroma, where Rubisco fixes it onto RuBP in the Calvin cycle. Six CO₂ supply the six carbon atoms of one glucose molecule.' },
  { id: 'h2o', text: '6 H₂O', role: 'Electron donor', detail: 'Water arrives via xylem and is split at photosystem II (photolysis). Its electrons replace those excited by light; the oxygen atoms pair up and leave as O₂.' },
  { id: 'light', text: 'Light', role: 'Energy input', detail: 'Photons absorbed by chlorophyll excite electrons. The light reactions convert that energy into ATP and NADPH, which power sugar synthesis in the Calvin cycle.' },
  { id: 'sugar', text: 'C₆H₁₂O₆', role: 'Stored chemical energy', detail: 'The immediate product of the Calvin cycle is triose phosphate, which the plant converts to sucrose for transport in phloem or starch for storage.' },
  { id: 'o2', text: '6 O₂', role: 'By-product', detail: 'Molecular oxygen is released from the splitting of water, not from CO₂. It diffuses out through stomata — the source of most atmospheric oxygen.' },
]

function LightResponse({ env, current }) {
  const W = 300, H = 110
  const pts = []
  for (let l = 0; l <= 100; l += 4) {
    const r = evaluatePlant({ ...env, light: l }).photosynthesis
    pts.push(`${20 + (l / 100) * (W - 30)},${H - 14 - (r / 22) * (H - 26)}`)
  }
  const cx = 20 + (env.light / 100) * (W - 30)
  const cy = H - 14 - (current / 22) * (H - 26)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mini-chart" aria-label="Modelled light response curve">
      <line x1="20" y1={H - 14} x2={W - 6} y2={H - 14} stroke="rgba(255,255,255,.16)" />
      <line x1="20" y1="8" x2="20" y2={H - 14} stroke="rgba(255,255,255,.16)" />
      <polyline points={pts.join(' ')} fill="none" stroke="#9cd98a" strokeWidth="2" />
      <line x1={cx} y1={H - 14} x2={cx} y2={cy} stroke="#f0cf84" strokeDasharray="3 3" strokeOpacity=".7" />
      <circle cx={cx} cy={cy} r="4.5" fill="#f0cf84" />
      <text x="22" y="14" fill="#7fa088" fontSize="9" fontFamily="monospace">RATE</text>
      <text x={W - 8} y={H - 2} textAnchor="end" fill="#7fa088" fontSize="9" fontFamily="monospace">LIGHT →</text>
    </svg>
  )
}

export default function SolarFactory({ env, setEnv, onSolve }) {
  const [note, setNote] = useState(null)
  const [term, setTerm] = useState(null)
  const p = evaluatePlant(env)
  const world = WORLDS[3]
  const spots = HOTSPOTS.solar

  return (
    <div className="world-shell">
      <WorldHeader world={world} aside={<span className="world-badge">LIGHT REACTIONS · CALVIN CYCLE</span>} />
      <div className="world-layout">
        <div className="stage">
          <div className="diagram-viewport wide">
            <LeafCrossSection photosynthesis={p.photosynthesis} light={env.light / 100} co2={env.co2} aperture={p.aperture} />
            <div className="hotspot-layer">
              {spots.map((s) => (
                <Hotspot key={s.id} x={s.x} y={s.y} label={s.title} active={note?.id === s.id}
                  onClick={() => setNote({ ...s, id: s.id })} />
              ))}
            </div>
          </div>
          <ScienceNote note={note} onClose={() => setNote(null)} fact={3} />

          <div className="equation-bar" aria-label="Photosynthesis equation">
            <span className="eq-caption">THE BALANCED EQUATION · SELECT A TERM</span>
            <div className="equation-row">
              {EQUATION_TERMS.map((t, i) => (
                <React.Fragment key={t.id}>
                  <button className={`eq-term ${term?.id === t.id ? 'active' : ''} ${p.limiting === t.id ? 'limiting' : ''}`}
                    onClick={() => setTerm(term?.id === t.id ? null : t)}>
                    {t.text}
                  </button>
                  {i === 2 && <span className="eq-arrow">⟶</span>}
                  {i < 2 && <span className="eq-plus">+</span>}
                  {(i === 3 || i === 4) && i < 4 && <span className="eq-plus">+</span>}
                </React.Fragment>
              ))}
            </div>
            {term && <div className="eq-explain"><strong>{term.role}</strong> · {term.detail}</div>}
          </div>
        </div>

        <ControlPanel kicker="WORLD 03 · CONTROLS" title="Tune the solar factory">
          <ParamSlider param="light" value={env.light} onChange={(k, v) => setEnv({ ...env, [k]: v })} />
          <ParamSlider param="co2" value={env.co2} onChange={(k, v) => setEnv({ ...env, [k]: v })} />
          <ParamSlider param="temperature" value={env.temperature} onChange={(k, v) => setEnv({ ...env, [k]: v })} />
          <ParamSlider param="soilWater" value={env.soilWater} onChange={(k, v) => setEnv({ ...env, [k]: v })} />

          <div className="readout-grid">
            <Readout label="Photo-synthesis" value={p.photosynthesis.toFixed(1)} unit="µmol m⁻²s⁻¹" tone="green" />
            <Readout label="O₂ release" value={(p.photosynthesis * 1.1).toFixed(1)} unit="rel." tone="green" />
            <Readout label="Stomata" value={Math.round(p.aperture * 100)} unit="% open" />
            <Readout label="Water-use efficiency" value={p.wue.toFixed(1)} unit="µmol/mmol" />
          </div>

          <LimitingCallout limiting={p.limiting} />
          <div className="mini-chart-block">
            <span className="panel-kicker">LIGHT RESPONSE AT CURRENT CONDITIONS</span>
            <LightResponse env={env} current={p.photosynthesis} />
          </div>
          <Challenge worldId="solar" onSolved={onSolve} />
          <Disclaimer text="Rates are illustrative µmol CO₂ m⁻² s⁻¹ from a smooth-minimum teaching model (Amax ≈ 22). Real photosynthesis also depends on leaf nitrogen, photorespiration and species." />
        </ControlPanel>
      </div>
    </div>
  )
}
