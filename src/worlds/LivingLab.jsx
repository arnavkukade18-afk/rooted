import React, { useState } from 'react'
import { FullPlant } from '../components/PlantArt.jsx'
import { ParamSlider, ControlPanel, Readout } from '../components/Controls.jsx'
import { Hotspot, ScienceNote, Challenge, WorldHeader, LimitingCallout, Disclaimer } from '../components/ScienceUI.jsx'
import { HOTSPOTS, WORLDS } from '../data/science.js'
import { evaluatePlant, DEFAULT_ENV } from '../model/plantModel.js'

export default function LivingLab({ env, setEnv, onSolve }) {
  const [note, setNote] = useState(null)
  const [pinA, setPinA] = useState(null)
  const [pinB, setPinB] = useState(null)
  const p = evaluatePlant(env)
  const world = WORLDS[5]
  const spots = HOTSPOTS.lab

  const set = (k, v) => setEnv({ ...env, [k]: v })
  const reset = () => { setEnv({ ...DEFAULT_ENV }); setPinA(null); setPinB(null); setNote(null) }

  const responseText = () => {
    if (p.limiting === 'water') return 'The canopy droops as cells lose turgor, root hairs slow their uptake and stomata close — the plant sacrifices carbon gain to survive.'
    if (p.limiting === 'co2') return 'Light and water are plentiful, but the Calvin cycle waits for carbon. Sugar flow in phloem and oxygen release both ease.'
    if (p.limiting === 'light') return 'Few photons reach the chloroplasts. The transpiration stream slows because stomata close in dim light, and sugar production falls.'
    return 'Enzyme activity departs from the optimum. Watch transpiration and sugar flow change as photosynthesis slows.'
  }

  return (
    <div className="world-shell lab-shell">
      <WorldHeader world={world}
        aside={
          <div className="lab-actions">
            <button className="pill-btn" onClick={() => setPinA({ env: { ...env }, p })}>Pin Scenario A</button>
            <button className="pill-btn" onClick={() => setPinB({ env: { ...env }, p })}>Pin Scenario B</button>
            <button className="pill-btn subtle" onClick={reset}>↺ Reset experiment</button>
          </div>
        } />

      <div className="lab-layout">
        <div className="lab-stage">
          <div className={`lab-climate ${env.temperature > 33 ? 'hot' : env.temperature < 15 ? 'cold' : ''}`}
            style={{ '--light': env.light / 100 }} />
          <div className="lab-visual">
            <FullPlant p={p} showHairs showWater showSugar showGas showSun
              rootSpread={1 + (1 - p.supply) * .28}
              className="lab-plant" />
            <div className="hotspot-layer">
              {spots.map((s) => (
                <Hotspot key={s.id} x={s.x} y={s.y} label={s.title} active={note?.id === s.id}
                  onClick={() => setNote({ ...s, id: s.id })} />
              ))}
            </div>
          </div>

          {/* Live biological pathway legend */}
          <div className="pathway-legend">
            <span><i className="path-dot blue" /> Water &amp; minerals ↑ xylem</span>
            <span><i className="path-dot gold" /> Sucrose ↓ phloem</span>
            <span><i className="path-dot green" /> CO₂ in · O₂ out</span>
            <span><i className="path-dot mist" /> Water vapour out</span>
          </div>

          <ScienceNote note={note} onClose={() => setNote(null)} fact={6} />

          <div className="lab-live-strip">
            <Readout label="Photosynthesis" value={p.photosynthesis.toFixed(1)} unit="µmol m⁻²s⁻¹" tone="green" />
            <Readout label="Transpiration" value={p.transpiration.toFixed(1)} unit="mmol m⁻²s⁻¹" tone="blue" />
            <Readout label="Stomatal aperture" value={Math.round(p.aperture * 100)} unit="%" />
            <Readout label="Leaf turgor" value={Math.round(p.turgor * 100)} unit="%" tone={p.turgor < .4 ? 'warn' : ''} />
            <Readout label="Water-use efficiency" value={p.wue.toFixed(1)} unit="µmol/mmol" />
            <Readout label="Carbon balance" value={p.carbonBalance.toFixed(1)} unit="rel." tone={p.carbonBalance < 0 ? 'warn' : 'green'} />
          </div>
        </div>

        <ControlPanel kicker="THE CENTREPIECE · FOUR VARIABLES" title="Change one thing. Watch the whole plant respond.">
          <ParamSlider param="soilWater" value={env.soilWater} onChange={set} />
          <ParamSlider param="light" value={env.light} onChange={set} />
          <ParamSlider param="temperature" value={env.temperature} onChange={set} />
          <ParamSlider param="co2" value={env.co2} onChange={set} />

          <LimitingCallout limiting={p.limiting} note={responseText()} />

          <div className="visual-response">
            <span className="panel-kicker">VISIBLE PLANT RESPONSE</span>
            <div className="vr-row"><span>Leaf droop</span><div className="vr-track"><i style={{ width: `${p.wilt * 100}%`, background: '#d9a066' }} /></div><b>{Math.round(p.wilt * 100)}%</b></div>
            <div className="vr-row"><span>Root exploration</span><div className="vr-track"><i style={{ width: `${p.rootAllocation * 100}%`, background: '#c7a882' }} /></div><b>{Math.round(p.rootAllocation * 100)}%</b></div>
            <div className="vr-row"><span>Xylem stream</span><div className="vr-track"><i style={{ width: `${p.xylemFlow * 100}%`, background: '#6ec6f5' }} /></div><b>{Math.round(p.xylemFlow * 100)}%</b></div>
            <div className="vr-row"><span>Sugar export</span><div className="vr-track"><i style={{ width: `${p.sugarFlow * 100}%`, background: '#f0c56d' }} /></div><b>{Math.round(p.sugarFlow * 100)}%</b></div>
          </div>

          <Challenge worldId="lab" onSolved={onSolve} />
          <Disclaimer />
        </ControlPanel>
      </div>

      {(pinA || pinB) && (
        <section className="comparison">
          <div className="comparison-head">
            <div><span className="panel-kicker">SCENARIO COMPARISON</span><h3>Same plant, different world</h3></div>
            <button className="text-btn" onClick={() => { setPinA(null); setPinB(null) }}>Clear comparison</button>
          </div>
          <div className="compare-grid">
            {[pinA, pinB].map((pin, i) => (
              <div className={`compare-col ${pin ? '' : 'empty'}`} key={i}>
                <div className="compare-label">SCENARIO {i === 0 ? 'A' : 'B'}</div>
                {pin ? (
                  <>
                    <div className="compare-env">
                      <span>Water {pin.env.soilWater}%</span><span>Light {pin.env.light}%</span>
                      <span>{pin.env.temperature}°C</span><span>CO₂ {pin.env.co2} ppm</span>
                    </div>
                    <div className="compare-metrics">
                      <div><small>Photosynthesis</small><b>{pin.p.photosynthesis.toFixed(1)}</b></div>
                      <div><small>Transpiration</small><b>{pin.p.transpiration.toFixed(1)}</b></div>
                      <div><small>Stomata</small><b>{Math.round(pin.p.aperture * 100)}%</b></div>
                      <div><small>Limiting</small><b className="cap">{pin.p.limiting}</b></div>
                    </div>
                  </>
                ) : <p className="muted">Pin a state using the buttons above.</p>}
              </div>
            ))}
            {pinA && pinB && (
              <div className="compare-verdict">
                <span className="panel-kicker">WHAT CHANGED</span>
                <p>{pinB.p.photosynthesis > pinA.p.photosynthesis + 1
                  ? `Scenario B fixes more carbon (+${(pinB.p.photosynthesis - pinA.p.photosynthesis).toFixed(1)} µmol m⁻²s⁻¹), but check whether it also loses more water — ${pinB.p.transpiration.toFixed(1)} vs ${pinA.p.transpiration.toFixed(1)} mmol m⁻²s⁻¹.`
                  : pinB.p.photosynthesis < pinA.p.photosynthesis - 1
                    ? `Scenario A fixes more carbon. In Scenario B, ${pinB.p.limiting} became the bottleneck.`
                    : 'Both scenarios give similar carbon gain, though their water costs may differ substantially.'}</p>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
