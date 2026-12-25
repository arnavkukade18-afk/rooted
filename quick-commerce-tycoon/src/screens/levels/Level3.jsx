import React from 'react'
import { useGame } from '../../store.jsx'
import { L3_ROUNDS, CONCEPT_MAP } from '../../data.js'
import { formatINR } from '../../engine.js'
import Icon from '../../components/Icons.jsx'
import { Button, Feedback, ProgressBar, StackedBar, ConceptTag, Stat } from '../../components/UI.jsx'

const optionLabels = { contribution: 'Contribution Margin', grossProfit: 'Gross Profit', lossMaker: 'Unit Economics' }

export default function Level3() {
  const { state, dispatch } = useGame()
  const l3 = state.level3
  const round = L3_ROUNDS[l3.round]
  const lv = l3.levers

  const revenue = round.orderValue - Math.round(round.orderValue * lv.discount / 100)
  const delivery = Math.round(round.deliveryCost * (1 - lv.efficiency / 100))
  const improved = revenue - round.productCost - delivery - lv.packaging - round.overhead
  const baseContribution = round.orderValue - Math.round(round.orderValue * (round.id === 'r3' ? 0.2 : round.id === 'r1' ? 0.1 : 0))
    - round.productCost - round.deliveryCost - round.packaging - round.overhead

  const breakdown = [
    { label: 'Product cost', value: round.productCost, color: '#8b5cf6' },
    { label: 'Delivery', value: round.deliveryCost, color: '#22d3ee' },
    { label: 'Packaging', value: round.packaging, color: '#38bdf8' },
    { label: 'Discount', value: Math.round(round.orderValue * (round.id === 'r3' ? 0.2 : round.id === 'r1' ? 0.1 : 0)), color: '#f59e0b' },
    { label: 'Overhead', value: round.overhead, color: '#fb923c' },
    { label: 'Contribution', value: Math.max(0, round.orderValue - round.productCost - round.deliveryCost - round.packaging - Math.round(round.orderValue * (round.id === 'r3' ? 0.2 : round.id === 'r1' ? 0.1 : 0)) - round.overhead), color: '#00e5a0' },
  ]

  const segments = [
    { label: 'Product', value: round.productCost, color: '#8b5cf6' },
    { label: 'Delivery', value: round.deliveryCost, color: '#22d3ee' },
    { label: 'Packaging', value: round.packaging, color: '#38bdf8' },
    { label: 'Discount', value: Math.round(round.orderValue * lv.discount / 100), color: '#f59e0b' },
    { label: 'Overhead', value: round.overhead, color: '#fb923c' },
    { label: 'Contribution', value: Math.max(0, improved), color: '#00e5a0' },
  ]

  return (
    <div className="level level3">
      <div className="round-nav">
        {L3_ROUNDS.map((r, i) => (
          <div key={r.id} className={`round-node ${i === l3.round ? 'active' : ''} ${i < l3.round ? 'done' : ''}`}>
            <span>{i < l3.round ? <Icon name="check" size={14} /> : i + 1}</span>
            <small>{r.label}</small>
          </div>
        ))}
      </div>

      <div className="l3-grid">
        <div className="l3-main">
          <div className="panel order-brief">
            <div className="panel-head">
              <h3><Icon name="basket" size={18} /> {round.label} · {round.customer}</h3>
              <span className="meta-chip"><Icon name="map" size={13} /> {round.area}</span>
            </div>
            <div className="brief-value">
              <div><small>Customer paid</small><strong>{formatINR(round.orderValue)}</strong></div>
              <div className="brief-formula">REVENUE − ALL VARIABLE COSTS = <b>CONTRIBUTION</b></div>
            </div>
            <div className="cost-table">
              <div><span>Product cost</span><b>{round.hidden === 'productCost' ? <span className="hidden-val">? (60% of value)</span> : formatINR(round.productCost)}</b></div>
              <div><span>Delivery rider</span><b>{round.hidden === 'deliveryCost' ? <span className="hidden-val">?</span> : formatINR(round.deliveryCost)}</b></div>
              <div><span>Packaging</span><b>{formatINR(round.packaging)}</b></div>
              <div><span>Discount</span><b>{formatINR(round.id === 'r3' ? 52 : round.id === 'r1' ? 30 : 0)}</b></div>
              <div><span>Overhead</span><b>{round.hidden === 'overhead' ? <span className="hidden-val">?</span> : formatINR(round.overhead)}</b></div>
            </div>
          </div>

          {l3.phase === 'question' && (
            <div className="panel quiz-panel">
              <div className="overline">YOUR TURN · NO PEEKING</div>
              <h3>{round.question}</h3>
              <div className="quiz-options">
                {round.options.map((o, i) => (
                  <button key={i} className={`quiz-option ${l3.selected === i ? 'chosen' : ''}`}
                    onClick={() => dispatch({ type: 'L3_ANSWER', index: i })}>
                    <span>{typeof o === 'number' ? formatINR(o) : o}</span>
                  </button>
                ))}
              </div>
              <Button icon="check" disabled={l3.selected === null} onClick={() => dispatch({ type: 'L3_REVEAL' })}>
                Check my answer
              </Button>
            </div>
          )}

          {(l3.phase === 'explain' || l3.phase === 'improve' || l3.phase === 'result') && (
            <div className="panel reveal-panel">
              <div className="overline">THE FULL BREAKDOWN</div>
              <h3>Where the ₹{round.orderValue} actually went</h3>
              <StackedBar segments={breakdown} format={(v) => formatINR(v)} />
              <Feedback tone={l3.selected === round.correct ? 'good' : 'warn'}
                title={l3.selected === round.correct ? 'You nailed it. +30 XP' : 'Close — here is the real answer'}>
                {round.insight}
              </Feedback>
              <div className="concept-row"><ConceptTag>{optionLabels[round.concept] || CONCEPT_MAP[round.concept]}</ConceptTag><span>Added to your concept library</span></div>
              {l3.phase === 'explain' && (
                <Button icon="sparkles" onClick={() => dispatch({ type: 'L3_TO_IMPROVE' })}>Improve this order →</Button>
              )}
            </div>
          )}
        </div>

        <aside className="l3-side">
          {l3.phase === 'improve' && (
            <div className="panel improve-panel">
              <div className="panel-head"><h3><Icon name="sparkles" size={18} /> Fix the economics</h3><span className="muted">target ≥ {formatINR(round.improveTarget)}</span></div>
              <p className="improve-intro">Adjust the levers. Watch how small changes to discount and delivery efficiency move contribution.</p>
              <div className="slider-block">
                <div className="slider-head"><span>Discount</span><b>{lv.discount}%</b></div>
                <input type="range" min="0" max="25" step="1" value={lv.discount}
                  onChange={(e) => dispatch({ type: 'L3_SET_LEVER', key: 'discount', value: +e.target.value })} />
                <div className="slider-scale"><span>0%</span><span>25%</span></div>
              </div>
              <div className="slider-block">
                <div className="slider-head"><span>Delivery efficiency gain</span><b>{lv.efficiency}%</b></div>
                <input type="range" min="0" max="40" step="1" value={lv.efficiency}
                  onChange={(e) => dispatch({ type: 'L3_SET_LEVER', key: 'efficiency', value: +e.target.value })} />
                <div className="slider-scale"><span>0%</span><span>40%</span></div>
              </div>
              <div className="slider-block">
                <div className="slider-head"><span>Packaging</span><b>{lv.packaging === 22 ? 'Premium' : 'Eco'}</b></div>
                <div className="seg">
                  <button className={lv.packaging === 12 ? 'active' : ''} onClick={() => dispatch({ type: 'L3_SET_LEVER', key: 'packaging', value: 12 })}>Eco ₹12</button>
                  <button className={lv.packaging === 22 ? 'active' : ''} onClick={() => dispatch({ type: 'L3_SET_LEVER', key: 'packaging', value: 22 })}>Premium ₹22</button>
                </div>
              </div>
              <StackedBar segments={segments} height={20} showLegend={false} format={(v) => formatINR(v)} />
              <div className={`target-box ${improved >= round.improveTarget ? 'hit' : ''}`}>
                <span>New contribution</span>
                <strong style={{ color: improved >= round.improveTarget ? 'var(--green)' : 'var(--red)' }}>{formatINR(improved)}</strong>
                <ProgressBar value={Math.max(0, improved)} max={round.improveTarget} color={improved >= round.improveTarget ? 'var(--green)' : 'var(--amber)'} />
                <small>Target {formatINR(round.improveTarget)} · was {formatINR(baseContribution)}</small>
              </div>
              <Button icon="check" className="full" onClick={() => dispatch({ type: 'L3_APPLY' })}>Apply &amp; submit</Button>
            </div>
          )}

          {l3.phase === 'result' && (() => {
            const rec = l3.improvements[l3.improvements.length - 1]
            return (
              <div className="panel result-panel">
                <div className="overline">DECISION RESULT</div>
                <h3>{rec?.success ? 'You turned it around.' : 'Still under target.'}</h3>
                <div className="before-after">
                  <div><small>Before</small><strong style={{ color: baseContribution >= 0 ? 'var(--green)' : 'var(--red)' }}>{formatINR(baseContribution)}</strong></div>
                  <Icon name="arrowRight" size={20} />
                  <div><small>After</small><strong style={{ color: (rec?.contribution || 0) >= 0 ? 'var(--green)' : 'var(--red)' }}>{formatINR(rec?.contribution || 0)}</strong></div>
                </div>
                <Feedback tone={rec?.success ? 'good' : 'warn'} title={rec?.success ? '+40 XP · Profit Finder badge progress' : 'Try a different lever mix next round'}>
                  {rec?.success
                    ? 'Removing unneeded discount and tightening delivery cost lifted contribution. This is exactly how operators repair thin unit economics: small structural changes on every order.'
                    : 'Your changes helped, but contribution still missed the target. Look at the biggest cost slice and attack that one first.'}
                </Feedback>
                <Button icon="arrowRight" className="full" onClick={() => dispatch({ type: 'L3_NEXT' })}>
                  {l3.round >= L3_ROUNDS.length - 1 ? 'Finish Level 3' : 'Next order →'}
                </Button>
              </div>
            )
          })()}

          {l3.phase === 'question' && (
            <div className="panel tips-panel">
              <div className="overline">HOW TO THINK</div>
              <h3><Icon name="calculator" size={20} /> The formula</h3>
              <div className="formula-card">
                <div><span>Revenue</span><b>= value − discount</b></div>
                <div><span>Gross profit</span><b>= revenue − product cost</b></div>
                <div><span>Contribution</span><b>= gross − delivery − packaging − overhead − refunds</b></div>
              </div>
              <p>Revenue is what the customer pays. Profit is what you keep. The gap between them is where startups die.</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
