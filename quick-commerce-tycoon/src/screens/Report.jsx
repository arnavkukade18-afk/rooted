import React from 'react'
import { useGame } from '../store.jsx'
import { ACHIEVEMENTS, DIFFICULTIES } from '../data.js'
import { computeReport, formatINR, compactINR } from '../engine.js'
import Icon from '../components/Icons.jsx'
import { Button, Gauge, LineChart, BarChart, DonutChart, Stat, ProgressBar } from '../components/UI.jsx'

export default function Report() {
  const { state, dispatch } = useGame()
  const r = computeReport(state)
  const o = state.orders || []
  const sum = (key) => o.reduce((a, x) => a + (x.econ?.[key] || 0), 0)
  const fixed = (state.dailyHistory || []).reduce((a, d) => a + d.fixedCost, 0)
  const growth = state.level5?.appliedResult
  const expenseSlices = [
    { label: 'Product cost', value: sum('productCost'), color: '#8b5cf6' },
    { label: 'Delivery', value: sum('deliveryCost'), color: '#22d3ee' },
    { label: 'Discount', value: sum('discount'), color: '#f59e0b' },
    { label: 'Packaging', value: sum('packaging'), color: '#38bdf8' },
    { label: 'Wastage', value: sum('wastage'), color: '#fb923c' },
    { label: 'Refunds', value: sum('refund'), color: '#f43f5e' },
    { label: 'Fixed costs', value: fixed, color: '#64748b' },
    { label: 'Crisis / other', value: state.totalExpenseExtra + (growth?.expense30 || 0), color: '#ec4899' },
  ].filter((s) => s.value > 0)

  const cashPoints = [
    { label: 'Start', value: 1000000 },
    ...(state.dailyHistory || []).map((h) => ({ label: `D${h.day}`, value: h.cash })),
  ]
  if (growth) cashPoints.push({ label: 'Final', value: state.cash })
  const dayBars = (state.dailyHistory || []).map((h) => ({ label: `Day ${h.day}`, value: h.contribution, color: h.contribution >= 0 ? '#00e5a0' : '#f43f5e' }))

  return (
    <div className="report-shell">
      <div className="report-grid" />
      <div className="report-wrap">
        <div className="report-topbar">
          <button className="brand compact" onClick={() => dispatch({ type: 'GO_LEVEL', level: 5 })}>
            <div className="brand-mark"><Icon name="zap" size={20} /></div>
            <div><strong>{state.companyName}</strong><span>FINAL EVALUATION</span></div>
          </button>
          <div className="report-actions">
            <Button variant="ghost" size="sm" icon="arrowLeft" onClick={() => dispatch({ type: 'GO_LEVEL', level: state.level })}>Back to game</Button>
            <Button variant="ghost" size="sm" icon="wallet" onClick={() => window.print()}>Print / save</Button>
            <Button variant="danger" size="sm" icon="rotate" onClick={() => { if (window.confirm('Erase progress and start over?')) dispatch({ type: 'RESTART' }) }}>Restart</Button>
          </div>
        </div>

        <section className="report-hero">
          <div className="grade-badge">
            <span className="grade-label">CEO GRADE</span>
            <strong>{r.grade}</strong>
            <span className="grade-sub">{r.sustainability}/100 sustainability</span>
          </div>
          <div className="report-hero-copy">
            <div className="overline">QUICK COMMERCE TYCOON · PERFORMANCE REPORT</div>
            <h1>{r.headline}</h1>
            <p>{r.evalText}</p>
            <div className="report-meta">
              <span><Icon name="briefcase" size={14} /> {state.companyName}</span>
              <span><Icon name="flame" size={14} /> {DIFFICULTIES[state.difficulty]?.name || 'Entrepreneur'} mode</span>
              <span><Icon name="star" size={14} /> {r.xp} XP earned</span>
            </div>
          </div>
          <div className="hero-gauge"><Gauge value={r.sustainability} label="sustainability" color={r.sustainability >= 70 ? '#00e5a0' : '#f59e0b'} size={130} /></div>
        </section>

        {!state.level5?.success && (
          <div className="report-notice"><Icon name="info" size={16} /> This is a live preview — you have not reached the sustainable target yet. Keep playing to improve your final grade.</div>
        )}

        <section className="report-stats">
          <Stat label="Total revenue" value={formatINR(r.totalRevenue)} color="var(--cyan)" icon="rupee" />
          <Stat label="Total expenses" value={formatINR(r.totalExpenses)} color="var(--red)" icon="wallet" />
          <Stat label="Net profit / loss" value={formatINR(r.net)} color={r.net >= 0 ? 'var(--green)' : 'var(--red)'} icon="target" />
          <Stat label="Orders handled" value={r.orderCount.toLocaleString('en-IN')} color="var(--violet)" icon="bike" />
          <Stat label="Average order value" value={formatINR(r.aov)} color="var(--cyan)" icon="basket" />
          <Stat label="Customer satisfaction" value={`${r.satisfaction}%`} color="var(--green)" icon="heart" />
          <Stat label="Retention" value={`${r.retention}%`} color="var(--violet)" icon="refresh" />
          <Stat label="Capital invested" value={formatINR(r.invested)} color="var(--amber)" icon="building" />
        </section>

        <section className="report-charts">
          <div className="panel">
            <div className="panel-head"><h3><Icon name="chart" size={18} /> Cash trajectory</h3><span className="muted">company bank balance</span></div>
            <LineChart points={cashPoints} height={190} />
            <div className="chart-note">Started with ₹10,00,000. Capital invested into assets leaves the bank; operating profit flows back in.</div>
          </div>
          <div className="panel">
            <div className="panel-head"><h3><Icon name="split" size={18} /> Where the money went</h3><span className="muted">expense composition</span></div>
            {expenseSlices.length ? (
              <div className="donut-wrap">
                <DonutChart data={expenseSlices} centerLabel={compactINR(r.totalExpenses)} centerSub="total spend" />
                <div className="donut-legend">
                  {expenseSlices.map((s, i) => (
                    <div key={i}><span className="dot" style={{ background: s.color }} />{s.label}<b>{compactINR(s.value)}</b></div>
                  ))}
                </div>
              </div>
            ) : <div className="empty-state">No expenses recorded yet.</div>}
          </div>
          <div className="panel">
            <div className="panel-head"><h3><Icon name="trending" size={18} /> Daily operating result</h3><span className="muted">contribution after fixed cost</span></div>
            {dayBars.length ? <BarChart data={dayBars} height={190} format={compactINR} /> : <div className="empty-state">Complete Level 2 to see daily results.</div>}
            <div className="chart-note">Above zero means the day's orders covered rent, salaries and software.</div>
          </div>
        </section>

        <section className="report-bottom">
          <div className="panel">
            <div className="panel-head"><h3><Icon name="trophy" size={18} /> Achievement record</h3><span className="muted">{r.achievementCount}/{ACHIEVEMENTS.length} earned</span></div>
            <div className="report-badges">
              {ACHIEVEMENTS.map((a) => {
                const earned = state.achievements.includes(a.id)
                return (
                  <div key={a.id} className={`rbadge ${earned ? 'earned' : ''}`}>
                    <Icon name={earned ? a.icon : 'lock'} size={20} />
                    <div><strong>{a.name}</strong><small>{a.desc}</small></div>
                    {earned && <span className="rbadge-xp">+{a.xp} XP</span>}
                  </div>
                )
              })}
            </div>
          </div>
          <div className="panel">
            <div className="panel-head"><h3><Icon name="book" size={18} /> Concepts mastered</h3><span className="muted">{state.learned.length} unlocked</span></div>
            <div className="learned-grid">
              {state.learned.length ? state.learned.map((c) => <span key={c} className="learned-chip"><Icon name="check" size={12} /> {c}</span>)
                : <div className="empty-state">Explore the Learn tab to unlock concepts.</div>}
            </div>
            <div className="panel-head" style={{ marginTop: 22 }}><h3><Icon name="scale" size={18} /> Sustainability breakdown</h3></div>
            {[
              ['Profitability', r.net > 0 ? 32 : 8, 32],
              ['Satisfaction', Math.round(r.satisfaction * 0.22), 22],
              ['Retention', Math.round(r.retention * 0.18), 18],
              ['Sustainable target', state.level5?.success ? 18 : 0, 18],
              ['Achievements', Math.round(Math.min(state.achievements.length * 2.5, 22)), 22],
            ].map(([label, v, max]) => (
              <div className="sus-row" key={label}><span>{label}</span><ProgressBar value={v} max={max} color="var(--green)" height={6} /><b>{v}/{max}</b></div>
            ))}
          </div>
        </section>

        <section className="lesson-banner">
          <div className="lesson-icon"><Icon name="sparkles" size={30} /></div>
          <div>
            <div className="overline">THE ONE LESSON TO TAKE AWAY</div>
            <h2>Making sales is easy. Building a business that makes <em>sustainable profits</em> is difficult.</h2>
            <p>Revenue is vanity, gross profit is flattering, but contribution is the truth. Every order must earn more than it costs — and every day, fixed costs come due whether you sell anything or not.</p>
          </div>
          <Button size="lg" icon="rotate" onClick={() => { if (window.confirm('Start a fresh run?')) dispatch({ type: 'RESTART' }) }}>Play again</Button>
        </section>
      </div>
    </div>
  )
}
