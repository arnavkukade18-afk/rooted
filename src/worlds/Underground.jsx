import React, { useState } from 'react'
import { FullPlant, RootHairMicro, FlowPath } from '../components/PlantArt.jsx'
import { ParamSlider, ControlPanel, SegSwitch, Readout } from '../components/Controls.jsx'
import { Hotspot, ScienceNote, Challenge, WorldHeader, Disclaimer } from '../components/ScienceUI.jsx'
import { HOTSPOTS, WORLDS } from '../data/science.js'
import { evaluatePlant, DEFAULT_ENV } from '../model/plantModel.js'

export default function Underground({ env, setEnv, solved, onSolve }) {
  const [mode, setMode] = useState('macro') // macro | micro
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [showHairs, setShowHairs] = useState(true)
  const [showWater, setShowWater] = useState(true)
  const [showMinerals, setShowMinerals] = useState(true)
  const [note, setNote] = useState(null)
  const [drag, setDrag] = useState(null)

  const p = evaluatePlant({ ...env, light: 75, temperature: 24 })
  const world = WORLDS[1]
  const spots = HOTSPOTS.underground

  const onPointerDown = (e) => {
    if (zoom <= 1) return
    setDrag({ x: e.clientX - pan.x, y: e.clientY - pan.y })
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e) => {
    if (!drag) return
    setPan({ x: Math.max(-180, Math.min(180, e.clientX - drag.x)), y: Math.max(-160, Math.min(160, e.clientY - drag.y)) })
  }

  return (
    <div className="world-shell">
      <WorldHeader world={world} aside={<span className="world-badge">SOIL CROSS-SECTION · LIVING SPECIMEN</span>} />
      <div className="world-layout">
        <div className={`stage ${mode === 'macro' ? 'macro-stage' : 'micro-stage'}`}>
          {mode === 'macro' ? (
            <div className={`zoom-viewport ${zoom > 1 ? 'grabbable' : ''}`}
              onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={() => setDrag(null)} onPointerLeave={() => setDrag(null)}>
              <div className="zoom-inner" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
                <FullPlant p={p} showHairs={showHairs} showWater={showWater} showSugar={false} showSun={false}
                  rootSpread={1.12} className="stage-plant" />
                {showMinerals && (
                  <svg className="mineral-overlay" viewBox="0 0 600 760" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
                    {['NO₃⁻', 'K⁺', 'PO₄³⁻', 'Ca²⁺'].map((ion, i) => (
                      <g key={ion} opacity={.35 + p.supply * .45}>
                        <circle cx={120 + i * 120} cy={430 + (i % 2) * 95} r="15" fill="#1d2c2a" stroke="#e8c47a" strokeWidth=".8" />
                        <text x={120 + i * 120} y={434 + (i % 2) * 95} textAnchor="middle" fontSize="9" fill="#f2d89a" fontFamily="monospace">{ion}</text>
                      </g>
                    ))}
                    <FlowPath d="M120,430 Q220,400 300,400" duration="4" color="#f2d089" width={1.4} opacity={.5 + p.supply * .4} />
                    <FlowPath d="M480,525 Q380,490 300,470" duration="4.4" color="#f2d089" width={1.4} opacity={.5 + p.supply * .4} />
                  </svg>
                )}
              </div>
              <div className="hotspot-layer" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
                {spots.map((s) => (
                  <Hotspot key={s.id} x={s.x} y={s.y} label={s.title} active={note?.id === s.id}
                    onClick={() => setNote({ ...s, id: s.id })} />
                ))}
              </div>
            </div>
          ) : (
            <div className="micro-viewport">
              <RootHairMicro waterFlow={p.supply} mineralFlow={p.supply} />
              <div className="hotspot-layer">
                <Hotspot x={45} y={48} label="Root hair cell" active={note?.id === 'microHair'}
                  onClick={() => setNote({ id: 'microHair', term: 'OSMOSIS', title: 'Water crosses by osmosis',
                    detail: 'A root hair cell accumulates solutes, giving it a lower (more negative) water potential than the surrounding soil water. Water moves passively across its thin, selectively permeable plasma membrane down that gradient. The large surface area of millions of root hairs makes this flux sufficient for the whole plant.' })} />
                <Hotspot x={79} y={44} label="Soil water film" active={note?.id === 'microFilm'}
                  onClick={() => setNote({ id: 'microFilm', term: 'WATER POTENTIAL', title: 'Thin films around soil grains',
                    detail: 'Soil water clings to mineral particles as thin films. As soil dries, the remaining films shrink and are held more tightly, lowering soil water potential until the root can no longer pull water out.' })} />
                <Hotspot x={80} y={76} label="Mineral ions" active={note?.id === 'microIon'}
                  onClick={() => setNote({ id: 'microIon', term: 'ACTIVE TRANSPORT', title: 'Minerals need energy',
                    detail: 'Nitrate (NO₃⁻), potassium (K⁺) and phosphate (PO₄³⁻) are often less concentrated inside the root than outside. Membrane proton pumps use ATP to bring them in against their concentration gradients — which is why roots need oxygen for respiration.' })} />
              </div>
            </div>
          )}

          <ScienceNote note={note} onClose={() => setNote(null)} fact={2} />

          <div className="stage-toolbar">
            <SegSwitch label="VIEW" value={mode} onChange={(v) => { setMode(v); setNote(null); setZoom(1); setPan({ x: 0, y: 0 }) }}
              options={[{ id: 'macro', label: 'Root system' }, { id: 'micro', label: 'Microscope ×400' }]} />
            {mode === 'macro' && (
              <SegSwitch label="ZOOM" value={zoom} onChange={(v) => { setZoom(v); setPan({ x: 0, y: 0 }) }}
                options={[{ id: 1, label: '1×' }, { id: 1.7, label: '1.7×' }, { id: 2.4, label: '2.4×' }]} />
            )}
          </div>
        </div>

        <ControlPanel kicker="WORLD 01 · CONTROLS" title="Root environment">
          <ParamSlider param="soilWater" value={env.soilWater}
            onChange={(k, v) => setEnv({ ...env, [k]: v })} />
          <div className="readout-grid">
            <Readout label="Water uptake" value={Math.round(p.supply * 100)} unit="%" />
            <Readout label="Root hairs" value={showHairs ? 'Visible' : 'Hidden'} />
          </div>
          <div className="toggle-list">
            {[
              ['Reveal root hairs', showHairs, setShowHairs],
              ['Animate water absorption', showWater, setShowWater],
              ['Show mineral ions', showMinerals, setShowMinerals],
            ].map(([label, val, set]) => (
              <button key={label} className={`check-row ${val ? 'on' : ''}`} onClick={() => set(!val)} aria-pressed={val}>
                <span className="check-box">{val ? '✓' : ''}</span>{label}
              </button>
            ))}
          </div>
          <div className="context-note">
            <strong>{env.soilWater < 25 ? 'Drying soil' : env.soilWater > 75 ? 'Well-watered soil' : 'Moist soil'}</strong>
            <p>{env.soilWater < 25
              ? 'Water films around soil grains shrink and root hairs struggle to maintain osmotic uptake. The plant will soon signal its leaves to close stomata.'
              : env.soilWater > 75
                ? 'Water potential in the soil is high, so water enters root hairs easily. Notice how quickly the blue absorption streams flow.'
                : 'A steady water-potential gradient draws water passively from soil films into root hairs, across the cortex and into xylem.'}</p>
          </div>
          <Challenge worldId="underground" onSolved={onSolve} solved={solved.includes('c1')} />
          <Disclaimer text="Root hair and ion visuals are schematic. Actual root hairs are ~0.1 mm wide and far more numerous than drawn." />
        </ControlPanel>
      </div>
    </div>
  )
}
