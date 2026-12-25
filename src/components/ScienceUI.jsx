import React, { useState } from 'react'
import { CHALLENGES, FACTS, WORLDS, TEAM, EVENT_NAME } from '../data/science.js'
import { MODEL_NOTES, FACTOR_EXPLANATIONS } from '../model/plantModel.js'

export function Hotspot({ x, y, label, active, onClick }) {
  return (
    <button className={`hotspot ${active ? 'active' : ''}`} style={{ left: `${x}%`, top: `${y}%` }}
      onClick={onClick} aria-label={`Inspect ${label}`}>
      <span className="hs-ring" />
      <span className="hs-dot" />
      <span className="hs-label">{label}</span>
    </button>
  )
}

export function ScienceNote({ note, onClose, fact }) {
  if (!note) return null
  return (
    <div className="science-note" key={note.id || note.title} role="status">
      <button className="note-close" onClick={onClose} aria-label="Close explanation">×</button>
      <div className="note-term">{note.term || 'FIELD NOTE'}</div>
      <h4>{note.title || note.short}</h4>
      <p>{note.detail || note.text}</p>
      {fact && <div className="note-fact"><strong>Did you know</strong> · {FACTS[fact % FACTS.length].text}</div>}
    </div>
  )
}

export function Challenge({ worldId, onSolved }) {
  const [picked, setPicked] = useState(null)
  const [done, setDone] = useState(false)
  const q = CHALLENGES.find((c) => c.world === worldId)
  if (!q) return null

  const choose = (i) => {
    if (picked !== null) return
    setPicked(i)
    if (i === q.answer) { setDone(true); onSolved?.(q.id) }
  }

  return (
    <section className={`challenge ${done ? 'solved' : ''}`}>
      <div className="challenge-head">
        <span className="panel-kicker">KNOWLEDGE CHECK</span>
        {done && <span className="solved-tag">✓ Resolved</span>}
      </div>
      <h4>{q.question}</h4>
      <div className="challenge-options">
        {q.options.map((o, i) => (
          <button key={i} className={`${picked === i ? (i === q.answer ? 'right' : 'wrong') : ''} ${picked !== null && i === q.answer ? 'right' : ''}`}
            onClick={() => choose(i)} disabled={picked !== null}>
            <span className="opt-letter">{String.fromCharCode(65 + i)}</span><span>{o}</span>
          </button>
        ))}
      </div>
      {picked !== null && <p className="challenge-feedback">{q.explanation}</p>}
    </section>
  )
}

export function LimitingCallout({ limiting, env, note }) {
  const f = FACTOR_EXPLANATIONS[limiting] || FACTOR_EXPLANATIONS.light
  return (
    <div className={`limiting-callout limit-${limiting}`}>
      <div className="lim-top">
        <span className="lim-kicker">CURRENT LIMITING FACTOR</span>
        <strong>{f.name}</strong>
      </div>
      <p className="lim-short">{note || f.short}</p>
      <p className="lim-detail">{f.detail}</p>
    </div>
  )
}

export function Disclaimer({ text }) {
  return (
    <div className="disclaimer">
      <span className="disc-mark">◈</span>
      <span>{text || 'Illustrative educational model — qualitative predictions only, not measured botanical data.'}</span>
    </div>
  )
}

export function WorldHeader({ world, aside }) {
  return (
    <header className="world-header">
      <div>
        <div className="panel-kicker">{world.kicker}</div>
        <h1>{world.name}</h1>
        <p>{world.subtitle}</p>
      </div>
      {aside}
    </header>
  )
}

export function ModelNotesModal({ open, onClose }) {
  if (!open) return null
  return (
    <div className="modal-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="notes-modal" role="dialog" aria-modal="true" aria-label="Scientific model notes">
        <div className="modal-head-row">
          <div><div className="panel-kicker">TRANSPARENCY</div><h2>How the simulation works</h2></div>
          <button className="note-close static" onClick={onClose} aria-label="Close">×</button>
        </div>
        <p className="modal-lead">ROOTED · Living Plant uses a deterministic, simplified teaching model built on established plant physiology. It is designed to reveal relationships and trade-offs — not to predict the yield of a real crop.</p>
        <ol className="notes-list">{MODEL_NOTES.map((n, i) => <li key={i}>{n}</li>)}</ol>
        <div className="modal-foot-row">
          <div className="modal-credits">
            <span>7 worlds · {WORLDS.length - 1} interactive simulations · {CHALLENGES.length} knowledge checks</span>
            <span>{EVENT_NAME} · {TEAM.map((m) => `${m.name} (${m.role})`).join(' · ')}</span>
          </div>
          <button className="text-btn" onClick={onClose}>Return to the plant</button>
        </div>
      </div>
    </div>
  )
}

export function FactTicker({ index }) {
  const f = FACTS[index % FACTS.length]
  return (
    <div className="fact-ticker">
      <span className="fact-label">FIELD NOTE · {f.title}</span>
      <span>{f.text}</span>
    </div>
  )
}
