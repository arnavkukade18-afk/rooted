import React from 'react'
import { useGame } from '../../store.jsx'
import { GROWTH_LEVERS } from '../../data.js'
import { formatINR, compactINR } from '../../engine.js'
import Icon from '../../components/Icons.jsx'
import { Button, ProgressBar, Stat, Feedback } from '../../components/UI.jsx'

export default function Level5() {
  const { state, dispatch } = useGame()
  const l5 = state.level5
  const result = l5.result
  const failed = result ? Object.entries(result.targets).filter(([, t]) => !t.ok) : []

  const hints = {
    margin: 'Raise contribution: choose AI route optimisation, lean inventory and disciplined discounts.',
    satisfaction: 'Customers hate stockouts and slow riders. Avoid just-in-time extremes and basic routing.',
    retention: 'Aggressive discount buyers rarely return. Build reliability and lean inventory instead.',
    net: 'You need contribution to cover fixed costs. Improve both volume and per-order margin.',
    breakEven: 'Lower fixed cost per order by raising AOV (premium basket) or cutting delivery cost.',
  }

  return (
    <div className="level level5">
      <div className="levers-grid">
        {GROWTH_LEVERS.map((lever) => (
          <div className="panel lever-card" key={lever.id}>
            <div className="panel-head"><h3><Icon name={lever.icon} size={18} /> {lever.name}</h3></div>
            <div className="lever-options">
              {lever.options.map((o) => (
                <button key={o.id} className={`lever-option ${l5.levers[lever.id] === o.id ? 'active' : ''}`}
                  disabled={l5.success}
                  onClick={() => dispatch({ type: 'L5_SET_LEVER', key: lever.id, value: o.id })}>
                  <span className="radio" /><span><strong>{o.label}</strong><small>{o.detail}</small></span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="simulate-bar">
        <div>
          <div className="overline">THE FINAL TEST</div>
          <h3>Run the 30-day growth simulation</h3>
          <p>Your current setup is locked. These four levers decide whether the business becomes sustainable.</p>
        </div>
        <div className="sim-actions">
          <span className="attempt-chip"><Icon name="rotate" size={14} /> Attempt {l5.attempts + (l5.success ? 0 : 1)}</span>
          <Button size="lg" icon="play" disabled={l5.success} onClick={() => dispatch({ type: 'L5_RUN' })}>
            {l5.success ? 'Targets achieved' : l5.attempts ? 'Run again' : 'Run simulation'}
          </Button>
          {l5.success && <Button variant="ghost" size="lg" icon="chart" onClick={() => dispatch({ type: 'L5_FINISH' })}>View final report</Button>}
        </div>
      </div>

      {result && (
        <div className="sim-result">
          <div className="panel sim-head-panel">
            <div className={`verdict ${result.success ? 'win' : 'lose'}`}>
              <Icon name={result.success ? 'trophy' : 'alert'} size={34} />
              <div>
                <div className="overline">{result.success ? 'ALL TARGETS MET' : `${failed.length} TARGET${failed.length > 1 ? 'S' : ''} MISSED`}</div>
                <h2>{result.success ? 'This business is sustainable.' : 'Not sustainable — yet.'}</h2>
                <p>{result.success
                  ? 'Positive contribution, loyal customers and a real profit at the end of 30 days. You earned the CEO seat.'
                  : 'Every miss is a lever waiting to be changed. Read the diagnosis and run it again.'}</p>
              </div>
              <div className="verdict-score"><small>Sustainability</small><strong>{result.success ? 'A' : 'B−'}</strong></div>
            </div>
          </div>

          <div className="target-grid">
            {Object.entries(result.targets).map(([key, t]) => (
              <div key={key} className={`target-card ${t.ok ? 'ok' : 'fail'}`}>
                <div className="tc-top"><span>{t.label}</span><Icon name={t.ok ? 'check' : 'x'} size={16} /></div>
                <strong>{t.format(t.value)}</strong>
                <small>{t.ok ? 'Target met' : `Target: ${key === 'net' ? '> ₹0' : key === 'breakEven' ? `≤ ${t.target} orders/day` : t.format(t.target)}`}</small>
                <ProgressBar value={Math.min(t.value, t.target * 1.3)} max={Math.max(t.target * 1.3, 1)} color={t.ok ? 'var(--green)' : 'var(--red)'} height={5} />
              </div>
            ))}
          </div>

          <div className="panel sim-metrics">
            <div className="panel-head"><h3><Icon name="chart" size={18} /> 30-day projection</h3><span className="muted">based on your levers + setup</span></div>
            <div className="stat-grid">
              <Stat label="Average order value" value={formatINR(result.aov)} color="var(--cyan)" icon="basket" />
              <Stat label="Contribution / order" value={formatINR(result.contributionPerOrder)} color="var(--green)" icon="target" />
              <Stat label="Orders / day" value={result.ordersPerDay} color="var(--violet)" icon="bike" />
              <Stat label="Break-even / day" value={result.breakEven} color="var(--amber)" icon="scale" />
              <Stat label="30-day revenue" value={compactINR(result.revenue30)} color="var(--cyan)" icon="rupee" />
              <Stat label="30-day net profit" value={compactINR(result.net30)} color={result.net30 > 0 ? 'var(--green)' : 'var(--red)'} icon="trending" />
            </div>
            <div className="sim-equation">
              <span>{result.ordersPerDay} orders/day</span> × <span>{formatINR(result.contributionPerOrder)} contribution</span>
              = <b>{compactINR(result.dailyContribution)}/day</b> − <span>{compactINR(result.fixedDaily)} fixed</span>
              = <strong style={{ color: result.dailyNet > 0 ? 'var(--green)' : 'var(--red)' }}>{compactINR(result.dailyNet)}/day</strong>
            </div>
          </div>

          {result.success ? (
            <Feedback tone="good" title="+120 XP · Sustainable CEO badge unlocked">
              You proved the core lesson: sales are easy, but sustainable profit comes from contribution margin, retention and disciplined fixed costs.
            </Feedback>
          ) : (
            <div className="panel diagnosis">
              <div className="panel-head"><h3><Icon name="info" size={18} /> CEO diagnosis — fix these next run</h3></div>
              {failed.map(([key]) => (
                <div className="diagnosis-row" key={key}><Icon name="alert" size={15} /><span><b>{result.targets[key].label}:</b> {hints[key]}</span></div>
              ))}
              <Button icon="rotate" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Adjust levers &amp; try again</Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
