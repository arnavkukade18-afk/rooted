import React, { useState, useEffect } from 'react'
import { useGame } from '../store.jsx'
import { DIFFICULTIES, CAPITAL } from '../data.js'
import { formatINR, clamp } from '../engine.js'
import Icon from '../components/Icons.jsx'
import { Button, AnimatedNumber } from '../components/UI.jsx'

export default function Intro() {
  const { dispatch, saved } = useGame()
  const [difficulty, setDifficulty] = useState('entrepreneur')
  const [name, setName] = useState('QuickCart')
  const [visible, setVisible] = useState(false)

  useEffect(() => { const t = setTimeout(() => setVisible(true), 60); return () => clearTimeout(t) }, [])

  const start = () => dispatch({ type: 'START', difficulty, companyName: name.trim() || 'QuickCart' })

  return (
    <div className={`intro ${visible ? 'intro-in' : ''}`}>
      <div className="intro-grid" />
      <div className="intro-glow glow-a" />
      <div className="intro-glow glow-b" />

      <nav className="intro-nav">
        <div className="brand">
          <div className="brand-mark"><Icon name="zap" size={22} /></div>
          <div><strong>QUICK COMMERCE</strong><span>TYCOON</span></div>
        </div>
        <div className="intro-nav-badges">
          <span className="chip"><Icon name="book" size={14} /> 12 business concepts</span>
          <span className="chip"><Icon name="trophy" size={14} /> 9 achievements</span>
        </div>
      </nav>

      <main className="intro-main">
        <section className="intro-hero">
          <div className="hero-copy">
            <div className="pill"><span className="live-dot" /> THE 10-MINUTE DELIVERY SIMULATION</div>
            <h1>Can you make money<br />in <span className="grad">10 minutes?</span></h1>
            <p className="hero-sub">You are the CEO of a brand-new quick-commerce startup. You have {formatINR(CAPITAL)} and one question to answer: <em>why is delivering groceries in 10 minutes so hard to make money on?</em></p>
            <div className="hero-actions">
              <Button size="lg" icon="play" onClick={start} iconRight="arrowRight">Start your CEO run</Button>
              {saved && (
                <Button variant="ghost" size="lg" icon="rotate" onClick={() => dispatch({ type: 'CONTINUE', saved })}>
                  Continue saved run · L{saved.level}
                </Button>
              )}
            </div>
            <div className="hero-stats">
              <div><strong>{formatINR(CAPITAL)}</strong><span>Starting capital</span></div>
              <div><strong>05</strong><span>Decision levels</span></div>
              <div><strong>03</strong><span>Difficulty modes</span></div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="preview-card">
              <div className="preview-top">
                <span className="preview-logo"><Icon name="zap" size={16} /> qc.tycoon</span>
                <span className="preview-live"><span className="live-dot" /> LIVE</span>
              </div>
              <div className="preview-metric">
                <small>Company cash balance</small>
                <strong className="money">₹<AnimatedNumber value={CAPITAL} format={(v) => Math.round(v).toLocaleString('en-IN')} duration={1600} /></strong>
                <span className="preview-change"><Icon name="trending" size={14} /> Day 1 · Ready for launch</span>
              </div>
              <div className="preview-map">
                {[...Array(28)].map((_, i) => <i key={i} style={{ left: `${(i * 37) % 96}%`, top: `${(i * 61) % 88}%`, opacity: 0.15 + (i % 4) * 0.12 }} />)}
                <svg viewBox="0 0 300 120" preserveAspectRatio="none">
                  <path d="M0 80 Q60 20 120 60 T240 30 T300 70" fill="none" stroke="rgba(0,229,160,.5)" strokeWidth="2" strokeDasharray="5 5" />
                  <path d="M20 110 Q90 70 150 100 T300 90" fill="none" stroke="rgba(34,211,238,.35)" strokeWidth="2" strokeDasharray="4 6" />
                </svg>
                <span className="map-dot d1" /><span className="map-dot d2" /><span className="map-dot d3" />
                <span className="map-tag">DARK STORE · ONLINE</span>
              </div>
              <div className="preview-row">
                <div><Icon name="bike" size={16} /><span><b>6</b> riders active</span></div>
                <div><Icon name="zap" size={16} /><span><b>9:42</b> avg delivery</span></div>
                <div><Icon name="heart" size={16} /><span><b>70%</b> satisfaction</span></div>
              </div>
            </div>
            <div className="float-badge b1"><Icon name="rupee" size={16} /> Revenue ≠ Profit</div>
            <div className="float-badge b2"><Icon name="clock" size={16} /> 10-minute promise</div>
          </div>
        </section>

        <section className="setup-section">
          <div className="setup-head">
            <div>
              <div className="overline">BEFORE YOU BEGIN</div>
              <h2>Choose your difficulty</h2>
              <p>This changes your costs, customer patience and how brutal the crises are. You can replay any mode later.</p>
            </div>
            <div className="name-field">
              <label>Your company name</label>
              <input value={name} maxLength={18} onChange={(e) => setName(e.target.value)} placeholder="e.g. QuickCart" />
            </div>
          </div>
          <div className="difficulty-grid">
            {Object.values(DIFFICULTIES).map((d) => (
              <button key={d.id} className={`difficulty-card ${difficulty === d.id ? 'selected' : ''}`}
                style={{ '--accent': d.color }} onClick={() => setDifficulty(d.id)}>
                <div className="dc-top">
                  <span className="dc-icon"><Icon name={d.icon} size={24} /></span>
                  <span className="dc-check"><Icon name="check" size={14} /></span>
                </div>
                <h3>{d.name}</h3>
                <div className="dc-tag">{d.tagline}</div>
                <p>{d.desc}</p>
                <div className="dc-bars">
                  <span>Cost pressure</span><div className="dc-bar"><i style={{ width: `${d.id === 'beginner' ? 30 : d.id === 'entrepreneur' ? 60 : 92}%` }} /></div>
                </div>
              </button>
            ))}
          </div>
          <div className="setup-cta">
            <Button size="lg" icon="play" onClick={start}>Launch {name || 'QuickCart'} · {DIFFICULTIES[difficulty].name} mode</Button>
            <span>You will learn by doing — no lectures, no login, no downloads.</span>
          </div>
        </section>

        <section className="how-strip">
          {[
            ['layers', 'Deploy capital', 'Allocate ₹10 lakh across five parts of the business.'],
            ['bike', 'Run deliveries', 'Dispatch riders, beat the clock and watch unit economics live.'],
            ['calculator', 'Follow the money', 'Discover where every rupee of a ₹300 order really goes.'],
            ['alert', 'Survive crises', 'Price wars, wastage, fuel spikes — make the hard calls.'],
            ['trending', 'Reach profit', 'Tune growth levers until the business is sustainable.'],
          ].map(([icon, title, text], i) => (
            <div className="how-step" key={i}>
              <span className="how-num">0{i + 1}</span>
              <Icon name={icon} size={22} />
              <strong>{title}</strong>
              <p>{text}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="intro-footer">
        <span>Learn the real business model behind Blinkit, Zepto &amp; Instamart.</span>
        <span>Making sales is easy. Building a profitable business is hard.</span>
      </footer>
    </div>
  )
}
