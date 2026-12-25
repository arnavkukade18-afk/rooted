import React from 'react'
import { PARAM_INFO } from '../model/plantModel.js'

export function ParamSlider({ param, value, onChange, compact = false, accent }) {
  const info = PARAM_INFO[param]
  const pct = ((value - info.min) / (info.max - info.min)) * 100
  return (
    <label className={`param ${compact ? 'compact' : ''}`} style={accent ? { '--accent': accent } : undefined}>
      <div className="param-head">
        <span className="param-name">{info.label}</span>
        <span className="param-value">{value}<small>{info.unit}</small></span>
      </div>
      <input type="range" min={info.min} max={info.max} step={info.step} value={value}
        style={{ '--pct': `${pct}%` }}
        onChange={(e) => onChange(param, Number(e.target.value))}
        aria-label={info.label} />
      {!compact && <span className="param-note">{info.note}</span>}
    </label>
  )
}

export function ControlPanel({ title, kicker, children, footer, className = '' }) {
  return (
    <aside className={`control-panel ${className}`}>
      {kicker && <div className="panel-kicker">{kicker}</div>}
      {title && <h3 className="panel-title">{title}</h3>}
      <div className="control-body">{children}</div>
      {footer && <div className="control-footer">{footer}</div>}
    </aside>
  )
}

export function SegSwitch({ options, value, onChange, label }) {
  return (
    <div className="seg-switch">
      {label && <span className="seg-label">{label}</span>}
      <div className="seg-row">
        {options.map((o) => (
          <button key={o.id} className={value === o.id ? 'active' : ''}
            onClick={() => onChange(o.id)} aria-pressed={value === o.id}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Readout({ label, value, unit, tone = '', sub }) {
  return (
    <div className={`readout ${tone}`}>
      <span className="ro-label">{label}</span>
      <strong className="ro-value">{value}{unit && <small>{unit}</small>}</strong>
      {sub && <span className="ro-sub">{sub}</span>}
    </div>
  )
}
