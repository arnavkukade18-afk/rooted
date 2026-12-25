import React, { useState } from 'react'
import { useGame } from '../../store.jsx'
import { ALLOCATION_CATEGORIES, TOKEN_VALUE, CAPITAL, TOTAL_TOKENS } from '../../data.js'
import { formatINR, compactINR, deriveStats, clamp } from '../../engine.js'
import Icon from '../../components/Icons.jsx'
import { Button, ProgressBar, Stat, Feedback } from '../../components/UI.jsx'

const PRESETS = {
  balanced: { inventory: 2, darkstore: 2, delivery: 2, marketing: 2, technology: 2 },
  growth: { inventory: 1, darkstore: 1, delivery: 2, marketing: 4, technology: 2 },
  efficient: { inventory: 2, darkstore: 2, delivery: 3, marketing: 1, technology: 2 },
}

export default function Level1() {
  const { state, dispatch } = useGame()
  const [dragToken, setDragToken] = useState(false)
  const locked = !!state.allocationLocked && state.unlocked > 1
  const alloc = state.allocation
  const used = Object.values(alloc).reduce((a, b) => a + b, 0)
  const remaining = TOTAL_TOKENS - used
  const stats = deriveStats(alloc, state.difficulty)
  const avgContribution = 380 * (1 - stats.productCostRatio - stats.wastageRate * 0.5 - stats.refundRate * 0.3)
    - stats.deliveryBase / stats.efficiency - 12
  const breakEven = avgContribution > 0 ? Math.ceil(stats.fixedDaily / avgContribution) : Infinity
  const funded = Object.values(alloc).filter((v) => v > 0).length

  const add = (cat) => { setDragToken(false); dispatch({ type: 'SET_ALLOCATION', category: cat, delta: 1 }) }
  const remove = (cat) => dispatch({ type: 'SET_ALLOCATION', category: cat, delta: -1 })
  const setPreset = (p) => {
    if (locked) return
    dispatch({ type: 'SET_ALLOCATION_BULK', allocation: PRESETS[p] })
  }

  return (
    <div className="level level1">
      <div className="alloc-top">
        <div className="capital-card">
          <div className="cap-icon"><Icon name="wallet" size={26} /></div>
          <div><small>STARTUP CAPITAL</small><strong>{formatINR(CAPITAL)}</strong></div>
          <div className="cap-split"><span>Invested <b>{formatINR(used * TOKEN_VALUE)}</b></span><span>Reserve <b>{formatINR(remaining * TOKEN_VALUE)}</b></span></div>
        </div>
        <div className="token-pool" onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); if (dragToken) setDragToken(false) }}>
          <div className="pool-label"><strong>Budget tokens</strong><span>Drag into a bucket, or tap a token then tap a bucket</span></div>
          <div className="tokens">
            {[...Array(TOTAL_TOKENS)].map((_, i) => (
              <div key={i} className={`token ${i < remaining ? 'available' : 'used'} ${dragToken && i === remaining - 1 ? 'picked' : ''}`}
                draggable={!locked && i < remaining}
                onDragStart={(e) => { e.dataTransfer.setData('text/plain', 'token'); setDragToken(true) }}
                onDragEnd={() => setDragToken(false)}
                onClick={() => { if (!locked && remaining > 0) setDragToken(!dragToken) }}>
                <Icon name="rupee" size={15} />
              </div>
            ))}
          </div>
          <div className="pool-foot">
            <span>{remaining} of {TOTAL_TOKENS} left</span>
            {!locked && <button className="text-link" onClick={() => dispatch({ type: 'RESET_ALLOCATION' })}><Icon name="rotate" size={14} /> Reset</button>}
          </div>
        </div>
      </div>

      {!locked && (
        <div className="preset-row">
          <span>Quick strategies:</span>
          {Object.entries(PRESETS).map(([k, v]) => (
            <button key={k} className="preset" onClick={() => setPreset(k)}>
              <Icon name={k === 'growth' ? 'megaphone' : k === 'efficient' ? 'bike' : 'scale'} size={15} />
              {k === 'balanced' ? 'Balanced' : k === 'growth' ? 'Growth push' : 'Efficiency first'}
            </button>
          ))}
        </div>
      )}

      <div className="alloc-grid">
        <div className="alloc-cards">
          {ALLOCATION_CATEGORIES.map((c) => (
            <div key={c.id} className={`alloc-card ${alloc[c.id] > 0 ? 'filled' : ''} ${dragToken ? 'targetable' : ''}`}
              style={{ '--c': c.color }}
              onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('drag-over') }}
              onDragLeave={(e) => e.currentTarget.classList.remove('drag-over')}
              onDrop={(e) => { e.preventDefault(); e.currentTarget.classList.remove('drag-over'); if (!locked) add(c.id) }}
              onClick={() => { if (!locked && dragToken) add(c.id) }}>
              <div className="ac-head">
                <span className="ac-icon"><Icon name={c.icon} size={22} /></span>
                <div><strong>{c.name}</strong><small>{c.effect}</small></div>
                <div className="ac-count">{alloc[c.id]}<span> tokens</span></div>
              </div>
              <p>{c.desc}</p>
              <div className="ac-bottom">
                <div className="ac-tokens">
                  {[...Array(10)].map((_, i) => <i key={i} className={i < alloc[c.id] ? 'on' : ''} onClick={(e) => { e.stopPropagation(); if (!locked && i < alloc[c.id]) remove(c.id) }} />)}
                </div>
                {!locked && (
                  <div className="ac-buttons">
                    <button onClick={(e) => { e.stopPropagation(); remove(c.id) }} disabled={alloc[c.id] === 0}><Icon name="minus" size={15} /></button>
                    <button onClick={(e) => { e.stopPropagation(); add(c.id) }} disabled={remaining === 0}><Icon name="plus" size={15} /></button>
                  </div>
                )}
              </div>
              <div className="ac-invested">{formatINR(alloc[c.id] * TOKEN_VALUE)} allocated</div>
            </div>
          ))}
        </div>

        <aside className="alloc-preview">
          <div className="panel">
            <div className="panel-head"><h3><Icon name="chart" size={18} /> Live impact</h3><span className="muted">updates as you allocate</span></div>
            <div className="impact-list">
              <div><span>Est. contribution / order</span><b style={{ color: avgContribution > 25 ? 'var(--green)' : 'var(--amber)' }}>{formatINR(Math.round(avgContribution))}</b></div>
              <div><span>Break-even orders / day</span><b>{isFinite(breakEven) ? breakEven : '∞'}</b></div>
              <div><span>Riders on fleet</span><b>{stats.riders}</b></div>
              <div><span>Product cost ratio</span><b>{(stats.productCostRatio * 100).toFixed(0)}%</b></div>
              <div><span>Delivery cost / order</span><b>{formatINR(Math.round(stats.deliveryBase / stats.efficiency))}</b></div>
              <div><span>Expected wastage</span><b style={{ color: stats.wastageRate > 0.1 ? 'var(--red)' : 'var(--green)' }}>{(stats.wastageRate * 100).toFixed(1)}%</b></div>
              <div><span>Fixed cost / day</span><b style={{ color: 'var(--red)' }}>{formatINR(stats.fixedDaily)}</b></div>
              <div><span>Cash runway</span><b>{Math.max(0, Math.floor((CAPITAL - used * TOKEN_VALUE) / Math.max(1, stats.fixedDaily)))} days</b></div>
            </div>
            <div className="impact-meter">
              <span>Setup quality</span>
              <ProgressBar value={clamp(funded * 20, 0, 100)} color="var(--green)" />
              <small>{funded}/5 areas funded · {remaining} tokens in reserve</small>
            </div>
          </div>

          {locked ? (
            <Feedback tone="good" title="Capital deployed">
              Your setup is locked in. Every number in the game now flows from these choices.
            </Feedback>
          ) : (
            <Feedback tone={used === 10 ? 'warn' : 'info'} title={used === 10 ? 'Zero cash reserve' : `${remaining} tokens held as reserve`}>
              {used === 10
                ? 'All ₹10 lakh is invested. With no cash buffer, one bad week could end your business. Reserve is runway.'
                : 'Unallocated tokens stay in the bank as runway. But unspent capital cannot lower your delivery cost or buy customers.'}
            </Feedback>
          )}

          <Button size="lg" icon="check" className="full"
            disabled={locked || funded < 3 || alloc.inventory < 1 || alloc.delivery < 1 || alloc.darkstore < 1}
            onClick={() => dispatch({ type: 'CONFIRM_ALLOCATION' })}>
            {locked ? 'Setup complete' : 'Lock in & launch operations'}
          </Button>
          <div className="hint">Minimum: 1 token each in Inventory, Dark Stores and Delivery.</div>
        </aside>
      </div>
    </div>
  )
}
