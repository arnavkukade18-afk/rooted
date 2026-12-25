import React, { useState, useEffect } from 'react'
import { useGame } from '../../store.jsx'
import { formatINR, computeOrderEconomics, clamp } from '../../engine.js'
import Icon from '../../components/Icons.jsx'
import { Button, Modal, ProgressBar, Feedback, Stat } from '../../components/UI.jsx'

const DISCOUNTS = [0, 0.05, 0.1, 0.15]

export default function Level2() {
  const { state, dispatch } = useGame()
  const l2 = state.level2
  const stats = state.derived
  const selected = l2.orders.find((o) => o.id === l2.selected)
  const available = l2.riders.filter((r) => r.busyUntil <= l2.tick).length
  const [showSummary, setShowSummary] = useState(true)

  useEffect(() => { if (l2.summary) setShowSummary(true) }, [l2.summary])

  if (!stats) return <Feedback tone="warn" title="Setup required">Deploy your capital in Level 1 before running deliveries.</Feedback>

  const policy = l2.policy
  const setPolicy = (key, value) => dispatch({ type: 'SET_POLICY', key, value })

  return (
    <div className="level level2">
      <div className="policy-bar panel">
        <div className="policy-group">
          <span className="policy-label"><Icon name="percent" size={16} /> Discount policy</span>
          <div className="seg">
            {DISCOUNTS.map((d) => (
              <button key={d} className={policy.discount === d ? 'active' : ''} onClick={() => setPolicy('discount', d)}>
                {d === 0 ? 'None' : `${d * 100}%`}
              </button>
            ))}
          </div>
        </div>
        <div className="policy-group">
          <span className="policy-label"><Icon name="box" size={16} /> Packaging</span>
          <div className="seg">
            <button className={policy.packaging === 12 ? 'active' : ''} onClick={() => setPolicy('packaging', 12)}>Eco · ₹12</button>
            <button className={policy.packaging === 22 ? 'active' : ''} onClick={() => setPolicy('packaging', 22)}>Premium · ₹22</button>
          </div>
        </div>
        <div className="policy-group">
          <span className="policy-label"><Icon name="zap" size={16} /> Rush mode</span>
          <button className={`toggle ${policy.rush ? 'on' : ''}`} onClick={() => setPolicy('rush', !policy.rush)}>
            <i /> {policy.rush ? '1.55× cost · 2× faster' : 'Standard speed'}
          </button>
        </div>
        <div className="fleet-mini">
          <span className={`status-pill ${l2.active ? '' : 'done'}`}><span className="live-dot" /> {available}/{l2.riders.length} riders free</span>
        </div>
      </div>

      <div className="level2-grid">
        <div className="order-column">
          <div className="column-head">
            <h3><Icon name="route" size={18} /> Incoming orders</h3>
            <span className="muted">Day {l2.dayIndex} · tick {Math.floor(l2.tick / 10)}s · click an order to inspect</span>
          </div>
          <div className="order-list">
            {l2.orders.length === 0 && <div className="empty-state">Waiting for customers…</div>}
            {l2.orders.map((o) => {
              const arrived = l2.tick >= o.arrivalTick
              const left = arrived && o.status === 'waiting' ? Math.max(0, o.deadlineTicks - (l2.tick - o.arrivalTick)) : o.deadlineTicks
              const fake = Math.round((left / o.deadlineTicks) * 600)
              const mm = String(Math.floor(fake / 60)).padStart(2, '0')
              const ss = String(fake % 60).padStart(2, '0')
              const urgent = left < o.deadlineTicks * 0.3
              const rider = l2.riders.find((r) => r.id === o.riderId)
              return (
                <button key={o.id} className={`order-card ${o.status} ${l2.selected === o.id ? 'selected' : ''} ${o.late && o.status === 'waiting' ? 'late' : ''}`}
                  disabled={o.status !== 'waiting'} onClick={() => dispatch({ type: 'SELECT_ORDER', id: o.id })}>
                  <div className="order-top">
                    <span className="order-id">{o.id}</span>
                    <span className={`order-status s-${o.status}`}>
                      {o.status === 'waiting' ? (arrived ? (o.late ? 'SLA missed' : `${mm}:${ss}`) : 'Arriving…') : o.status}
                    </span>
                  </div>
                  <div className="order-body">
                    <div className="order-avatar"><Icon name="users" size={18} /></div>
                    <div className="order-info">
                      <strong>{o.customer}</strong>
                      <span>{o.area} · {o.distance} km away</span>
                    </div>
                    <div className="order-value">{formatINR(o.value)}</div>
                  </div>
                  <div className="order-items">{o.items.map((it, i) => <span key={i}>{it.emoji} {it.name.split(' ')[0]}</span>)}</div>
                  {o.status === 'waiting' && arrived && (
                    <div className="sla-bar"><ProgressBar value={left} max={o.deadlineTicks} color={urgent ? 'var(--red)' : 'var(--green)'} height={4} /></div>
                  )}
                  {o.status === 'assigned' && rider && (
                    <div className="assigned-note"><Icon name="bike" size={14} /> {rider.name} is on the way</div>
                  )}
                  {o.status === 'delivered' && (
                    <div className={`result-note ${o.result.contribution >= 0 ? 'good' : 'bad'}`}>
                      {o.result.contribution >= 0 ? '+' : '−'}₹{Math.abs(o.result.contribution).toLocaleString('en-IN')} contribution
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        <aside className="dispatch-column">
          <div className="panel dispatch-panel">
            {selected ? (
              <>
                <div className="panel-head"><h3><Icon name="target" size={18} /> Dispatch console</h3><span className="order-id">{selected.id}</span></div>
                <div className="dispatch-customer">
                  <div className="order-avatar lg"><Icon name="users" size={22} /></div>
                  <div><strong>{selected.customer}</strong><span>{selected.area} · {selected.distance} km</span></div>
                  <div className="dispatch-value">{formatINR(selected.value)}</div>
                </div>
                <div className="items-list">
                  {selected.items.map((it, i) => (
                    <div key={i}><span>{it.emoji}</span><span>{it.name}</span><b>{formatINR(it.price)}</b></div>
                  ))}
                </div>
                <div className="money-flow">
                  <div className="mf-title"><Icon name="split" size={16} /> Where this order's money goes</div>
                  <MoneyPreview order={selected} policy={policy} stats={stats} difficulty={state.difficulty} rush={policy.rush} late={selected.late} />
                </div>
                <div className="dispatch-actions">
                  <Button icon="bike" className="full" disabled={available === 0}
                    onClick={() => dispatch({ type: 'DISPATCH', id: selected.id })}>
                    {available === 0 ? 'All riders busy' : `Dispatch to available rider${policy.rush ? ' (rush)' : ''}`}
                  </Button>
                  <button className="cancel-btn" onClick={() => dispatch({ type: 'CANCEL_ORDER', id: selected.id })}>
                    <Icon name="x" size={14} /> Cancel &amp; refund 22%
                  </button>
                </div>
              </>
            ) : (
              <div className="dispatch-empty">
                <Icon name="map" size={42} />
                <h3>Select an order</h3>
                <p>Tap any incoming order to see its item list, the money breakdown and dispatch controls.</p>
                <div className="tip-list">
                  <div><Icon name="clock" size={15} /> Beat the SLA for a 3.5% tip and +2 satisfaction.</div>
                  <div><Icon name="percent" size={15} /> Discounts raise satisfaction but cut revenue.</div>
                  <div><Icon name="zap" size={15} /> Rush mode is faster but costs 55% more per delivery.</div>
                </div>
              </div>
            )}
          </div>
          <div className="panel fleet-strip">
            <div className="panel-head"><h3><Icon name="bike" size={16} /> Fleet</h3></div>
            <div className="fleet-dots">
              {l2.riders.map((r) => {
                const busy = r.busyUntil > l2.tick
                return <div key={r.id} className={`fdot ${busy ? 'busy' : ''}`} style={{ '--c': r.color }} title={`${r.name}: ${busy ? 'delivering' : 'available'}`}><Icon name="bike" size={14} /></div>
              })}
            </div>
          </div>
        </aside>
      </div>

      <Modal open={showSummary && !!l2.summary} onClose={() => setShowSummary(false)} wide
        kicker={`DAY ${l2.dayIndex} CLOSED`} icon="chart" title="Daily profit & loss"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowSummary(false)}>Review orders</Button>
            <Button icon="arrowRight" onClick={() => {
              setShowSummary(true)
              if (state.day >= 2) dispatch({ type: 'L2_NEXT_DAY' })
              else { dispatch({ type: 'L2_NEXT_DAY' }); dispatch({ type: 'L2_START_DAY' }) }
            }}>{state.day >= 2 ? 'Continue to Level 3' : 'Start day 2'}</Button>
          </>
        }>
        <div className="summary-stats">
          <Stat label="Revenue" value={formatINR(l2.summary?.revenue || 0)} color="var(--cyan)" icon="rupee" />
          <Stat label="Variable costs" value={formatINR(l2.summary?.variable || 0)} color="var(--red)" icon="truck" />
          <Stat label="Fixed costs" value={formatINR(l2.summary?.fixedCost || 0)} color="var(--amber)" icon="building" />
          <Stat label="Net for the day" value={formatINR(l2.summary?.net || 0)} color={(l2.summary?.net || 0) >= 0 ? 'var(--green)' : 'var(--red)'} icon="target" />
        </div>
        <Feedback tone={(l2.summary?.net || 0) >= 0 ? 'good' : 'warn'} title={(l2.summary?.net || 0) >= 0 ? 'You covered your fixed costs today' : 'You did not cover fixed costs today'}>
          {(l2.summary?.net || 0) >= 0
            ? 'Contribution from your orders exceeded rent, salaries and software. That is operating leverage finally working for you.'
            : 'Your orders contributed less than the day’s fixed costs. This is the classic quick-commerce problem: thin contribution must cover huge fixed costs. Improve AOV, cut delivery cost or raise volume.'}
        </Feedback>
        <div className="summary-line"><span>Orders processed</span><b>{l2.summary?.orders || 0}</b><span>On-time deliveries</span><b>{l2.onTimeCount}</b></div>
      </Modal>
    </div>
  )
}

function MoneyPreview({ order, policy, stats, difficulty, rush, late }) {
  const e = computeOrderEconomics(order, policy, stats, difficulty, rush, !late)
  const segs = [
    { label: 'Product', value: e.productCost, color: '#8b5cf6' },
    { label: 'Delivery', value: e.deliveryCost, color: '#22d3ee' },
    { label: 'Discount', value: e.discount, color: '#f59e0b' },
    { label: 'Packaging', value: e.packaging, color: '#38bdf8' },
    { label: 'Wastage', value: e.wastage, color: '#fb923c' },
    { label: 'Refund', value: e.refund, color: '#f43f5e' },
  ].filter((s) => s.value > 0)
  const total = segs.reduce((a, s) => a + s.value, 0) || 1
  return (
    <>
      <div className="mf-bar">
        {segs.map((s, i) => <div key={i} style={{ width: `${(s.value / total) * 100}%`, background: s.color }} title={`${s.label} ${formatINR(s.value)}`} />)}
      </div>
      <div className="mf-legend">
        {segs.map((s, i) => <span key={i}><i style={{ background: s.color }} />{s.label} <b>{formatINR(s.value)}</b></span>)}
      </div>
      <div className="mf-result">
        <span>Net contribution</span>
        <strong style={{ color: e.contribution >= 0 ? 'var(--green)' : 'var(--red)' }}>
          {e.contribution >= 0 ? '+' : '−'}₹{Math.abs(e.contribution).toLocaleString('en-IN')}
        </strong>
      </div>
      <div className="mf-foot">Includes a {e.tip > 0 ? `${formatINR(e.tip)} on-time tip` : 'late penalty · no tip'}.</div>
    </>
  )
}
