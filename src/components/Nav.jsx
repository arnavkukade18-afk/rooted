import React from 'react'
import { WORLDS } from '../data/science.js'

export default function Nav({ world, visited, onNavigate, onOpenNotes }) {
  return (
    <nav className="root-nav">
      <button className="root-wordmark" onClick={() => onNavigate('discover')} aria-label="ROOTED · Living Plant home">
        <span className="wm-mark" aria-hidden="true">
          <svg viewBox="0 0 28 28" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M14 15V4M14 9c-4 0-6-2-7-5 4 0 6 2 7 5Zm0 3c4 0 6-2 7-5-4 0-6 2-7 5Z" />
            <path d="M14 15v9M14 19c-3 1-5 3-6 6M14 21c3 1 5 3 6 6M14 15c-2 3-4 4-6 5" />
          </svg>
        </span>
        <span>ROOTED <em>· Living Plant</em></span>
      </button>

      <div className="nav-worlds" role="tablist" aria-label="Explore worlds">
        {WORLDS.map((w, i) => (
          <button key={w.id} role="tab" aria-selected={world === w.id}
            className={`nav-world ${world === w.id ? 'active' : ''} ${visited.includes(w.id) ? 'visited' : ''}`}
            onClick={() => onNavigate(w.id)} title={w.subtitle}>
            <span className="nav-index">0{i + 1}</span>
            <span className="nav-name">{w.name}</span>
          </button>
        ))}
      </div>

      <div className="nav-right">
        <div className="progress-dots" aria-label={`${visited.length} of ${WORLDS.length} worlds explored`}>
          {WORLDS.map((w) => <span key={w.id} className={visited.includes(w.id) ? 'on' : ''} title={w.name} />)}
        </div>
        <button className="nav-notes" onClick={onOpenNotes} title="Model assumptions & scientific notes">Model notes</button>
      </div>
    </nav>
  )
}
