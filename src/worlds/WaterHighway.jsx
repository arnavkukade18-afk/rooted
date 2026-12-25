import React, { useState } from 'react'
import { XylemHighway } from '../components/PlantArt.jsx'
import { ParamSlider, ControlPanel, Readout } from '../components/Controls.jsx'
import { Hotspot, ScienceNote, Challenge, WorldHeader, Disclaimer } from '../components/ScienceUI.jsx'
import { HOTSPOTS, WORLDS } from '../data/science.js'
import { evaluatePlant } from '../model/plantModel.js'

const PRESETS = [
  { id: 'night', label: 'Cool humid night', env: { temperature: 16, humidity: 90, soilWater: 72, light: 0 } },
  { id: 'morning', label: 'Mild morning', env: { temperature: 21, humidity: 65, soilWater: 72, light: 55 } },
  { id: 'afternoon', label: 'Hot dry afternoon', env: { temperature: 36, humidity: 25, soilWater: 45, light: 95 } },
]

export default function WaterHighway({ env, setEnv, onSolve }) {
  const [note, setNote] = useState(null)
  const p = evaluatePlant(env)
  const world = WORLDS[2]
  const spots = HOTSPOTS.water

  const dragText = p.vpd > 2.6
    ? 'The air is very dry. Steep VPD creates strong transpiration pull — faster water ascent, but higher cavitation risk if soil supply cannot keep up.'
    : p.vpd < 0.7
      ? 'The air is nearly saturated. VPD is small, so evaporation slows and the transpiration pull weakens; mineral delivery to leaves falls too.'
      : 'A moderate vapour pressure deficit keeps a steady transpiration stream: water evaporates from mesophyll walls, pulling the cohesive column upward.'

  return (
    <div className="world-shell">
      <WorldHeader world={world} aside={<span className="world-badge">COHESION–TENSION THEORY</span>} />
      <div className="world-layout">
        <div className="stage">
          <div className="diagram-viewport">
            <XylemHighway flow={p.xylemFlow} vpd={p.vpd} supply={p.supply} aperture={p.aperture} />
            <div className="hotspot-layer">
              {spots.map((s) => (
                <Hotspot key={s.id} x={s.x} y={s.y} label={s.title} active={note?.id === s.id}
                  onClick={() => setNote({ ...s, id: s.id })} />
              ))}
            </div>
          </div>
          <ScienceNote note={note} onClose={() => setNote(null)} fact={1} />
          <div className="stage-toolbar">
            <span className="toolbar-label">TRY A SCENARIO</span>
            {PRESETS.map((pr) => (
              <button key={pr.id} className="pill-btn" onClick={() => setEnv({ ...env, ...pr.env })}>{pr.label}</button>
            ))}
          </div>
        </div>

        <ControlPanel kicker="WORLD 02 · CONTROLS" title="Drive the water column">
          <ParamSlider param="temperature" value={env.temperature} onChange={(k, v) => setEnv({ ...env, [k]: v })} />
          <ParamSlider param="humidity" value={env.humidity} onChange={(k, v) => setEnv({ ...env, [k]: v })} />
          <ParamSlider param="soilWater" value={env.soilWater} onChange={(k, v) => setEnv({ ...env, [k]: v })} />

          <div className="readout-grid">
            <Readout label="Transpiration" value={p.transpiration.toFixed(1)} unit="mmol m⁻²s⁻¹" tone="blue" />
            <Readout label="Xylem flow" value={Math.round(p.xylemFlow * 100)} unit="%" tone="blue" />
            <Readout label="Vapour deficit" value={p.vpd.toFixed(2)} unit="kPa" />
            <Readout label="Leaf Ψ" value={p.waterPotential.toFixed(2)} unit="MPa" />
            <Readout label="Stomatal opening" value={Math.round(p.aperture * 100)} unit="%" />
            <Readout label="Cavitation risk" value={Math.round(p.cavitationRisk * 100)} unit="%" tone={p.cavitationRisk > .4 ? 'warn' : ''} />
          </div>

          <div className="context-note">
            <strong>Why the water rises</strong>
            <p>{dragText}</p>
          </div>
          <div className="three-steps">
            <div><b>1 · Evaporate</b><span>Water leaves mesophyll cell walls and exits stomata.</span></div>
            <div><b>2 · Pull</b><span>Curved menisci create negative pressure (tension).</span></div>
            <div><b>3 · Hold</b><span>Cohesion between H₂O molecules transmits the pull down the xylem; adhesion to walls resists gravity.</span></div>
          </div>
          <Challenge worldId="water" onSolved={onSolve} />
          <Disclaimer text="Transpiration and water potential are illustrative relative values derived from VPD, stomatal aperture and soil supply — not species-specific measurements." />
        </ControlPanel>
      </div>
    </div>
  )
}
