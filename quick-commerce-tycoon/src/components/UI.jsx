import React, { useEffect, useRef, useState } from 'react'
import Icon from './Icons.jsx'
import { clamp } from '../engine.js'

// ---------- Animated money counter ----------
export function AnimatedNumber({ value, format = (v) => Math.round(v).toLocaleString('en-IN'), duration = 700, className = '' }) {
  const [display, setDisplay] = useState(value)
  const prev = useRef(value)
  const raf = useRef(null)

  useEffect(() => {
    const from = prev.current
    const to = value
    if (from === to) return
    const start = performance.now()
    const step = () => {
      const t = clamp((performance.now() - start) / duration, 0, 1)
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(from + (to - from) * eased)
      if (t >= 1) {
        prev.current = to
        clearInterval(raf.current)
      }
    }
    raf.current = setInterval(step, 24)
    return () => clearInterval(raf.current)
  }, [value, duration])

  return <span className={className}>{format(display)}</span>
}

// ---------- Button ----------
export function Button({ children, variant = 'primary', size = 'md', icon, iconRight, className = '', ...props }) {
  return (
    <button className={`btn btn-${variant} btn-${size} ${className}`} {...props}>
      {icon && <Icon name={icon} size={size === 'sm' ? 15 : 18} />}
      <span>{children}</span>
      {iconRight && <Icon name={iconRight} size={size === 'sm' ? 15 : 18} />}
    </button>
  )
}

// ---------- Modal ----------
export function Modal({ open, onClose, title, kicker, icon, children, wide = false, footer, className = '' }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.() }}>
      <div className={`modal ${wide ? 'modal-wide' : ''} ${className}`} role="dialog" aria-modal="true">
        <div className="modal-head">
          <div className="modal-head-text">
            {kicker && <div className="modal-kicker">{kicker}</div>}
            <h2>{icon && <Icon name={icon} size={24} />} {title}</h2>
          </div>
          {onClose && <button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="x" size={20} /></button>}
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  )
}

// ---------- Progress / Gauge ----------
export function ProgressBar({ value, max = 100, color = 'var(--green)', height = 8, className = '' }) {
  const pct = clamp((value / max) * 100, 0, 100)
  return (
    <div className={`progress ${className}`} style={{ height }}>
      <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  )
}

export function Gauge({ value, label, color = '#00e5a0', size = 92, suffix = '%' }) {
  const r = (size - 12) / 2
  const c = 2 * Math.PI * r
  const pct = clamp(value, 0, 100)
  return (
    <div className="gauge" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,.08)" strokeWidth="8" fill="none" />
        <circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth="8" fill="none"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)}
          strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset .6s ease' }}
        />
      </svg>
      <div className="gauge-center">
        <strong>{Math.round(value)}{suffix}</strong>
        {label && <small>{label}</small>}
      </div>
    </div>
  )
}

// ---------- Charts ----------
export function BarChart({ data, height = 160, format = (v) => v, showValues = true }) {
  const max = Math.max(1, ...data.map((d) => Math.abs(d.value)))
  return (
    <div className="bar-chart" style={{ height }}>
      {data.map((d, i) => (
        <div className="bar-col" key={i} title={`${d.label}: ${format(d.value)}`}>
          <span className="bar-value">{showValues ? format(d.value) : ''}</span>
          <div className="bar-track">
            <div className="bar" style={{ height: `${Math.max(3, (Math.abs(d.value) / max) * 100)}%`, background: d.color || 'var(--green)', transitionDelay: `${i * 60}ms` }} />
          </div>
          <span className="bar-label">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

export function DonutChart({ data, size = 170, thickness = 22, centerLabel, centerSub }) {
  const total = data.reduce((a, d) => a + Math.max(0, d.value), 0) || 1
  const r = (size - thickness) / 2
  const c = 2 * Math.PI * r
  let offset = 0
  return (
    <div className="donut" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,.06)" strokeWidth={thickness} fill="none" />
        {data.map((d, i) => {
          const len = (Math.max(0, d.value) / total) * c
          const el = (
            <circle key={i} cx={size / 2} cy={size / 2} r={r} stroke={d.color} strokeWidth={thickness} fill="none"
              strokeDasharray={`${Math.max(0, len - 2)} ${c}`} strokeDashoffset={-offset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              style={{ transition: 'stroke-dasharray .7s ease' }}
            />
          )
          offset += len
          return el
        })}
      </svg>
      <div className="donut-center">
        <strong>{centerLabel}</strong>
        <small>{centerSub}</small>
      </div>
    </div>
  )
}

export function LineChart({ points, width = 520, height = 170, color = '#00e5a0', format = (v) => Math.round(v) }) {
  if (!points.length) return <div className="empty-chart">No data yet</div>
  const vals = points.map((p) => p.value)
  const min = Math.min(...vals, 0)
  const max = Math.max(...vals, 1)
  const span = max - min || 1
  const px = (i) => 34 + (i * (width - 48)) / Math.max(1, points.length - 1)
  const py = (v) => height - 26 - ((v - min) / span) * (height - 46)
  const line = points.map((p, i) => `${px(i)},${py(p.value)}`).join(' ')
  const area = `34,${height - 26} ${line} ${px(points.length - 1)},${height - 26}`
  return (
    <svg className="line-chart" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="lineFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity=".35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <line x1="34" y1={height - 26} x2={width - 14} y2={height - 26} stroke="rgba(255,255,255,.1)" />
      <polygon points={area} fill="url(#lineFill)" />
      <polyline points={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={px(i)} cy={py(p.value)} r="4" fill="#0b1220" stroke={color} strokeWidth="2.5" />
          <text x={px(i)} y={height - 8} textAnchor="middle" fill="#7c8ba5" fontSize="10">{p.label}</text>
        </g>
      ))}
    </svg>
  )
}

export function StackedBar({ segments, height = 26, showLegend = true, format = (v) => `₹${v}` }) {
  const total = segments.reduce((a, s) => a + Math.max(0, s.value), 0) || 1
  return (
    <div className="stacked-wrap">
      <div className="stacked-bar" style={{ height }}>
        {segments.map((s, i) => (
          <div key={i} className="stacked-seg" style={{ width: `${(Math.max(0, s.value) / total) * 100}%`, background: s.color }}
            title={`${s.label}: ${format(s.value)}`}>
            {(Math.max(0, s.value) / total) > 0.11 && <span>{Math.round((s.value / total) * 100)}%</span>}
          </div>
        ))}
      </div>
      {showLegend && (
        <div className="stacked-legend">
          {segments.filter((s) => s.value > 0).map((s, i) => (
            <div className="legend-item" key={i}><span className="dot" style={{ background: s.color }} />{s.label} <b>{format(s.value)}</b></div>
          ))}
        </div>
      )}
    </div>
  )
}

// ---------- Feedback callout ----------
export function Feedback({ tone = 'info', title, children, icon }) {
  const map = { good: 'check', bad: 'x', warn: 'alert', info: 'info' }
  return (
    <div className={`feedback feedback-${tone}`}>
      <div className="feedback-icon"><Icon name={icon || map[tone]} size={20} /></div>
      <div><strong>{title}</strong><div className="feedback-text">{children}</div></div>
    </div>
  )
}

export function ConceptTag({ children }) {
  return <span className="concept-tag"><Icon name="book" size={13} /> {children}</span>
}

export function Stat({ label, value, sub, color = 'var(--green)', icon }) {
  return (
    <div className="stat-card">
      <div className="stat-top"><span>{label}</span>{icon && <Icon name={icon} size={16} />}</div>
      <strong style={{ color }}>{value}</strong>
      {sub && <small>{sub}</small>}
    </div>
  )
}

export function Toast({ toast }) {
  if (!toast) return null
  const icon = toast.tone === 'error' ? 'x' : toast.tone === 'warn' ? 'alert' : 'check'
  return (
    <div key={toast.id} className={`toast toast-${toast.tone}`}>
      <Icon name={icon} size={18} />
      <span>{toast.text}</span>
    </div>
  )
}

export function SectionHead({ kicker, title, right, icon }) {
  return (
    <div className="section-head">
      <div>
        {kicker && <div className="overline">{kicker}</div>}
        <h2>{icon && <Icon name={icon} size={22} />} {title}</h2>
      </div>
      {right}
    </div>
  )
}
