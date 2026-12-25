import React from 'react'
import { useGame } from '../../store.jsx'
import { CRISES, CONCEPT_MAP } from '../../data.js'
import { formatINR, signedINR, clamp } from '../../engine.js'
import Icon from '../../components/Icons.jsx'
import { Button, Feedback, ConceptTag, Stat } from '../../components/UI.jsx'

const TONE = { best: 'good', good: 'good', partial: 'warn', bad: 'bad' }
const LABEL = { best: 'BEST CALL', good: 'SOLID CALL', partial: 'TRADE-OFF', bad: 'COSTLY MISTAKE' }

export default function Level4() {
  const { state, dispatch } = useGame()
  const l4 = state.level4
  const crisis = CRISES.find((c) => c.id === l4.ids[l4.index])

  if (l4.done || !crisis) {
    return (
      <div className="panel crisis-done">
        <div className="done-icon"><Icon name="shield" size={40} /></div>
        <div className="overline">LEVEL 04 COMPLETE</div>
        <h2>You survived the storm.</h2>
        <p>You faced {l4.resolved.length} real-world crises. Every response changed your cash, satisfaction and brand — exactly like a real CEO's quarter.</p>
        <div className="done-stats">
          <Stat label="Crises handled" value={l4.resolved.length} color="var(--green)" icon="alert" />
          <Stat label="Cash impact" value={signedINR(state.crisisLedger.reduce((a, c) => a + c.cash, 0))} color="var(--cyan)" icon="wallet" />
          <Stat label="Satisfaction" value={`${Math.round(state.stats.satisfaction)}%`} color="var(--green)" icon="heart" />
        </div>
        <Button icon="trending" onClick={() => dispatch({ type: 'GO_LEVEL', level: 5 })}>Proceed to Level 5</Button>
      </div>
    )
  }

  return (
    <div className="level level4">
      <div className="crisis-progress">
        {l4.ids.map((id, i) => (
          <div key={id} className={`cp-node ${i === l4.index ? 'active' : ''} ${i < l4.index ? 'done' : ''}`}>
            <span>{i < l4.index ? <Icon name="check" size={13} /> : i + 1}</span>
          </div>
        ))}
        <span className="cp-label">CRISIS {l4.index + 1} OF {l4.ids.length}</span>
      </div>

      <div className="crisis-grid">
        <div className="crisis-card">
          <div className="crisis-icon"><Icon name={crisis.icon} size={34} /></div>
          <div className="overline">BREAKING NEWS · BOARD ALERT</div>
          <h2>{crisis.title}</h2>
          <p>{crisis.body}</p>
          <div className="crisis-badges">
            <span className="meta-chip"><Icon name="wallet" size={13} /> Cash &amp; margin at stake</span>
            <span className="meta-chip"><Icon name="heart" size={13} /> Customer trust at stake</span>
          </div>
          <div className="crisis-quote"><Icon name="info" size={16} /> There is no perfect answer. Every option buys one thing and sells another.</div>
        </div>

        <div className="crisis-options">
          <div className="column-head"><h3><Icon name="target" size={18} /> Your response</h3><span className="muted">Choose one</span></div>
          {crisis.options.map((opt, i) => {
            const chosen = l4.selected === i
            const revealed = l4.revealed
            const showTag = revealed && opt.good === 'best'
            return (
              <button key={i} className={`crisis-option ${chosen ? 'chosen' : ''} ${revealed ? `revealed ${TONE[opt.good]}` : ''}`}
                disabled={revealed} onClick={() => dispatch({ type: 'L4_SELECT', index: i })}>
                <div className="co-top">
                  <span className="co-letter">{String.fromCharCode(65 + i)}</span>
                  <strong>{opt.label}</strong>
                  {showTag && <span className="best-tag"><Icon name="star" size={12} /> EXPERT PICK</span>}
                  {revealed && chosen && <span className={`tone-tag ${TONE[opt.good]}`}>{LABEL[opt.good]}</span>}
                </div>
                <p>{opt.detail}</p>
                {revealed && (
                  <div className="co-effects">
                    <span style={{ color: (opt.effects.cash || 0) >= 0 ? 'var(--green)' : 'var(--red)' }}>{signedINR(opt.effects.cash || 0)}</span>
                    {opt.effects.satisfaction != null && <span className={opt.effects.satisfaction >= 0 ? 'up' : 'down'}>Satisfaction {opt.effects.satisfaction >= 0 ? '+' : ''}{opt.effects.satisfaction}pt</span>}
                    {opt.effects.contribution != null && <span className={opt.effects.contribution >= 0 ? 'up' : 'down'}>Margin {opt.effects.contribution >= 0 ? '+' : ''}{opt.effects.contribution}%</span>}
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {l4.revealed && (() => {
        const opt = crisis.options[l4.selected]
        return (
          <div className="crisis-feedback">
            <Feedback tone={TONE[opt.good]} title={opt.good === 'best' ? 'Outstanding decision · +45 XP' : opt.good === 'good' ? 'Good decision · +28 XP' : opt.good === 'partial' ? 'Mixed outcome · +12 XP' : 'That will hurt · +4 XP'}>
              {opt.feedback}
            </Feedback>
            <div className="concept-row"><ConceptTag>{CONCEPT_MAP[opt.effects.concept] || 'Business Concept'}</ConceptTag><span>Think about this on the next crisis.</span></div>
            <div className="crisis-next">
              <Button icon="arrowRight" onClick={() => dispatch({ type: 'L4_NEXT' })}>
                {l4.index >= l4.ids.length - 1 ? 'Finish Level 4' : 'Next crisis →'}
              </Button>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
