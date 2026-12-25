import React, { useState, useEffect } from 'react'
import { StomaMicro } from '../components/PlantArt.jsx'
import { ParamSlider, ControlPanel, Readout } from '../components/Controls.jsx'
import { Hotspot, ScienceNote, Challenge, WorldHeader, Disclaimer } from '../components/ScienceUI.jsx'
import { HOTSPOTS, WORLDS } from '../data/science.js'
import { evaluatePlant } from '../model/plantModel.js'

export default function InvisibleDoors({ env, setEnv, onSolve }) {
  const [note, setNote] = useState(null)
  const [showIons, setShowIons] = useState(false)
  const [dayCycle, setDayCycle] = useState(false)
  const [dayT, setDayT] = useState(0)

  useEffect(() => {
    if (!dayCycle) return
    const id = setInterval(() => setDayT((t) => (t + .006) % 1), 60)
    return () => clearInterval(id)
  }, [dayCycle])

  const eff = dayCycle ? { ...env, light: Math.sin(dayT * Math.PI) * 98 } : env
  const p = evaluatePlant(eff)
  const world = WORLDS[4]
  const spots = HOTSPOTS.stomata

  const status = p.aperture > .68 ? 'Wide open'
    : p.aperture > .35 ? 'Partly open' : p.aperture > .12 ? 'Nearly closed' : 'Closed'

  return (
    <div className="world-shell">
      <WorldHeader world={world} aside={<span className="world-badge">GUARD CELL TURGOR · ×600</span>} />
      <div className="world-layout">
        <div className="stage">
          <div className="diagram-viewport wide">
            <StomaMicro aperture={p.aperture} showIons={showIons || p.aperture > .55} />
            <div className="hotspot-layer">
              {spots.map((s) => (
                <Hotspot key={s.id} x={s.x} y={s.y} label={s.title} active={note?.id === s.id}
                  onClick={() => setNote({ ...s, id: s.id })} />
              ))}
            </div>
            <div className="aperture-gauge">
              <span>{dayCycle ? (dayT < .5 ? 'DAWN → MIDDAY' : 'AFTERNOON → NIGHT') : 'STOMATAL APERTURE'}</span>
              <strong>{status} · {Math.round(p.aperture * 100)}%</strong>
              <div className="ap-track"><i style={{ width: `${p.aperture * 100}%` }} /></div>
            </div>
          </div>
          <ScienceNote note={note} onClose={() => setNote(null)} fact={5} />
          <div className="stage-toolbar">
            <button className={`pill-btn ${dayCycle ? 'active' : ''}`} onClick={() => setDayCycle(!dayCycle)}>
              {dayCycle ? '■ Stop day cycle' : '▶ Watch a day pass'}
            </button>
            <button className={`pill-btn ${showIons ? 'active' : ''}`} onClick={() => setShowIons(!showIons)}>
              K⁺ ion labels
            </button>
            {!dayCycle && <span className="toolbar-note">Change conditions to see guard cells respond</span>}
          </div>
        </div>

        <ControlPanel kicker="WORLD 04 · CONTROLS" title="Signals that move guard cells">
          {dayCycle && <div className="day-live">Light cycle running · {Math.round(eff.light)}% sunlight</div>}
          <ParamSlider param="light" value={env.light} onChange={(k, v) => setEnv({ ...env, [k]: v })} />
          <ParamSlider param="soilWater" value={env.soilWater} onChange={(k, v) => setEnv({ ...env, [k]: v })} />
          <ParamSlider param="co2" value={env.co2} onChange={(k, v) => setEnv({ ...env, [k]: v })} />
          <ParamSlider param="humidity" value={env.humidity} onChange={(k, v) => setEnv({ ...env, [k]: v })} />

          <div className="readout-grid">
            <Readout label="Pore opening" value={Math.round(p.aperture * 100)} unit="%" tone="green" />
            <Readout label="CO₂ entry" value={Math.round((.28 + .72 * p.aperture) * 100)} unit="rel." />
            <Readout label="Water vapour loss" value={p.transpiration.toFixed(1)} unit="mmol m⁻²s⁻¹" tone="blue" />
            <Readout label="Turgor state" value={p.aperture > .45 ? 'Turgid' : 'Flaccid'} />
          </div>

          <div className="context-note">
            <strong>{env.soilWater < 28 ? 'ABA drought signal active' : p.aperture > .5 ? 'Guard cells are turgid' : 'Guard cells are flaccid'}</strong>
            <p>{env.soilWater < 28
              ? 'Roots in drying soil release abscisic acid (ABA). It travels in the xylem and triggers K⁺ efflux from guard cells; water follows, turgor falls, and the pore closes to save water.'
              : p.aperture > .5
                ? 'Blue light and photosynthesis drive H⁺ pumping and K⁺ uptake. Water enters guard cells osmotically; radial cellulose microfibrils force the thicker inner walls apart, bowing the cells into an open pore.'
                : 'With little light or high CO₂, ions leave the guard cells, water potential rises, water exits and the elastic cells straighten — closing the pore.'}</p>
          </div>
          <Challenge worldId="stomata" onSolved={onSolve} />
          <Disclaimer text="Guard-cell geometry is schematic. Aperture combines light, ABA-linked water status, CO₂ and heat responses into one illustrative index." />
        </ControlPanel>
      </div>
    </div>
  )
}
