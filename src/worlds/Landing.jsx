import React from 'react'
import { FullPlant } from '../components/PlantArt.jsx'
import { evaluatePlant, DEFAULT_ENV } from '../model/plantModel.js'
import { WORLDS, TEAM, EVENT_NAME } from '../data/science.js'

export default function Landing({ onEnter, onNavigate }) {
  const p = evaluatePlant(DEFAULT_ENV)
  return (
    <section className="landing">
      <div className="landing-atmosphere" aria-hidden="true">
        {Array.from({ length: 28 }).map((_, i) => (
          <i key={i} className="mote" style={{
            left: `${(i * 37) % 100}%`, top: `${(i * 53) % 90}%`,
            animationDelay: `${(i % 9) * .7}s`, animationDuration: `${7 + (i % 5) * 2}s`,
          }} />
        ))}
      </div>

      <div className="landing-stage">
        <div className="landing-copy">
          <div className="landing-kicker"><span className="kicker-line" /> AN INTERACTIVE BOTANICAL EXPLORABLE</div>
          <h1 className="landing-title">ROOTED <span className="title-suffix">· Living Plant</span></h1>
          <p className="landing-subtitle">The Hidden Intelligence of a Living Plant.</p>
          <p className="landing-support">Every second, an extraordinary biological system is working beneath the surface. Discover the invisible processes that keep plants alive.</p>
          <button className="enter-btn" onClick={onEnter}>
            <span>ENTER THE LIVING WORLD</span>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>
          </button>
          <div className="landing-hint">7 worlds · roots, water, sunlight, stomata, growth</div>
        </div>

        <div className="landing-plant">
          <FullPlant p={p} showHairs showWater showSugar showGas className="landing-svg" />
          <div className="landing-tag above">PHOTOSYNTHESIS · TRANSPIRATION</div>
          <div className="landing-tag below">ROOT HAIRS · OSMOSIS · MYCORRHIZAL ZONE</div>
        </div>
      </div>

      <div className="landing-footer">
        <span className="landing-foot-note">Move through the plant using the worlds below</span>
        <div className="landing-worlds">
          {WORLDS.slice(1).map((w, i) => (
            <button key={w.id} onClick={() => onNavigate(w.id)}>
              <small>0{i + 2}</small><span>{w.name}</span>
            </button>
          ))}
        </div>
      </div>

      <footer className="credits">
        <div className="credits-event"><span className="event-dot" />{EVENT_NAME}</div>
        <div className="credits-team">
          {TEAM.map((m) => (
            <div className="member" key={m.name}>
              <strong>{m.name}</strong><span>{m.role}</span>
            </div>
          ))}
        </div>
      </footer>
    </section>
  )
}
