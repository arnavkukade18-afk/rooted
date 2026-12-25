import React, { useEffect } from 'react'
import { useGame } from '../store.jsx'
import { LEVELS, GLOSSARY, ACHIEVEMENTS } from '../data.js'
import { formatINR, compactINR, clamp } from '../engine.js'
import Icon from '../components/Icons.jsx'
import { AnimatedNumber, Button, ProgressBar, Gauge, LineChart, BarChart, Stat, Toast } from '../components/UI.jsx'
import Level1 from './levels/Level1.jsx'
import Level2 from './levels/Level2.jsx'
import Level3 from './levels/Level3.jsx'
import Level4 from './levels/Level4.jsx'
import Level5 from './levels/Level5.jsx'

const TABS = [
  { id: 'overview', label: 'Overview', icon: 'home' },
  { id: 'play', label: 'Mission', icon: 'target' },
  { id: 'fleet', label: 'Fleet', icon: 'bike' },
  { id: 'stores', label: 'Dark Stores', icon: 'warehouse' },
  { id: 'inventory', label: 'Inventory', icon: 'box' },
  { id: 'learn', label: 'Learn', icon: 'book' },
]

export default function Game() {
  const { state, dispatch } = useGame()
  const { level, tab, derived } = state

  useEffect(() => {
    if (state.screen !== 'game') return
    if (level === 2 && state.level2.orders.length === 0 && !state.level2.active && state.day === 0) {
      dispatch({ type: 'L2_START_DAY' })
    }
    if (level === 4 && state.level4.ids.length === 0) dispatch({ type: 'L4_START' })
  }, [level, state.screen])

  const activeLevel = LEVELS.find((l) => l.id === level)
  const levelDone = state.unlocked > level || (level === 5 && state.level5.success)

  const renderContent = () => {
    switch (tab) {
      case 'overview': return <Overview />
      case 'play': return <LevelContent level={level} />
      case 'fleet': return <FleetPanel />
      case 'stores': return <StoresPanel />
      case 'inventory': return <InventoryPanel />
      case 'learn': return <LearnPanel />
      default: return <Overview />
    }
  }

  return (
    <div className="game-shell">
      <header className="hud">
        <div className="hud-left">
          <button className="brand compact" onClick={() => dispatch({ type: 'SET_TAB', tab: 'overview' })}>
            <div className="brand-mark"><Icon name="zap" size={20} /></div>
            <div><strong>{state.companyName}</strong><span>{state.difficulty?.toUpperCase()} MODE</span></div>
          </button>
          <div className="level-stepper">
            {LEVELS.map((l) => (
              <button key={l.id} className={`step ${l.id === level ? 'active' : ''} ${state.unlocked >= l.id ? 'unlocked' : ''}`}
                title={`${l.name}${state.unlocked < l.id ? ' (locked)' : ''}`}
                onClick={() => dispatch({ type: 'GO_LEVEL', level: l.id })}>
                <Icon name={state.unlocked < l.id ? 'lock' : l.icon} size={15} />
                <span>0{l.id}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="hud-right">
          <div className="hud-stat cash-stat">
            <small>Cash balance</small>
            <strong className="money">₹<AnimatedNumber value={state.cash} format={(v) => Math.round(v).toLocaleString('en-IN')} duration={600} /></strong>
          </div>
          <div className="hud-stat"><small>XP</small><strong className="xp"><Icon name="star" size={14} /> {state.xp}</strong></div>
          <div className="hud-stat sat-stat"><small>Satisfaction</small><strong style={{ color: state.stats.satisfaction >= 65 ? 'var(--green)' : 'var(--red)' }}>{Math.round(state.stats.satisfaction)}% <Icon name="heart" size={13} /></strong></div>
          <button className="hud-report" onClick={() => dispatch({ type: 'GO_REPORT' })}><Icon name="chart" size={17} /><span>Report</span></button>
        </div>
      </header>

      <div className="game-body">
        <aside className="sidebar">
          <div className="sidebar-label">COMMAND CENTRE</div>
          {TABS.map((t) => (
            <button key={t.id} className={`nav-item ${tab === t.id ? 'active' : ''}`} onClick={() => dispatch({ type: 'SET_TAB', tab: t.id })}>
              <Icon name={t.icon} size={19} /><span>{t.label}</span>
              {t.id === 'play' && !levelDone && <i className="nav-ping" />}
            </button>
          ))}
          <div className="sidebar-divider" />
          <div className="sidebar-label">PROGRESS</div>
          <div className="side-progress">
            <div className="sp-row"><span>Levels cleared</span><b>{Math.min(state.unlocked - 1, 5)}/5</b></div>
            <ProgressBar value={Math.min(state.unlocked - 1, 5)} max={5} color="var(--green)" />
            <div className="sp-row"><span>Achievements</span><b>{state.achievements.length}/9</b></div>
            <ProgressBar value={state.achievements.length} max={9} color="var(--violet)" />
          </div>
          <div className="sidebar-bottom">
            <div className="mini-tip"><Icon name="sparkles" size={16} /><span>Every decision changes your P&amp;L. Watch the cash counter.</span></div>
            <button className="restart-link" onClick={() => { if (window.confirm('Restart the entire game? Your saved progress will be erased.')) dispatch({ type: 'RESTART' }) }}>
              <Icon name="rotate" size={15} /> Restart game
            </button>
          </div>
        </aside>

        <main className="content">
          <div className="content-head">
            <div>
              <div className="overline">{activeLevel.kicker}</div>
              <h1>{tab === 'play' ? activeLevel.title : TABS.find((t) => t.id === tab)?.label}</h1>
              <p>{tab === 'play' ? activeLevel.desc : subFor(tab)}</p>
            </div>
            <div className="head-day"><Icon name="clock" size={16} /> Day {state.day || '—'} <span>·</span> Level {level}/5</div>
          </div>
          {renderContent()}
        </main>
      </div>

      <Toast toast={state.toast} />
    </div>
  )
}

function subFor(tab) {
  return {
    overview: 'Your business at a glance. Every number here is driven by your decisions.',
    fleet: 'Your delivery fleet. Riders earn money only when they are on the move.',
    stores: 'Micro-warehouses bring stock closer to customers — and cost money every day.',
    inventory: 'Stock is an asset until it expires. Wastage is a silent profit killer.',
    learn: 'Master the language of quick commerce. Concepts unlock as you play.',
  }[tab] || ''
}

function LevelContent({ level }) {
  switch (level) {
    case 1: return <Level1 />
    case 2: return <Level2 />
    case 3: return <Level3 />
    case 4: return <Level4 />
    case 5: return <Level5 />
    default: return null
  }
}

// ---------------- OVERVIEW ----------------
function Overview() {
  const { state, dispatch } = useGame()
  const d = state.derived
  const s = state.stats
  const orders = state.orders || []
  const revenue = orders.reduce((a, o) => a + (o.econ?.grossRevenue || 0), 0)
  const variable = orders.reduce((a, o) => a + (o.econ?.totalExpense || 0), 0)
  const contribution = revenue - variable
  const prev = allocationPreviewSafe(state)
  const nextLevel = LEVELS.find((l) => l.id === state.level)
  const cashPoints = [...(state.dailyHistory || []).map((h) => ({ label: `D${h.day}`, value: h.cash }))]
  if (!cashPoints.length) cashPoints.push({ label: 'Start', value: state.cash })

  return (
    <div className="overview">
      <div className="overview-main">
        <div className="stat-grid">
          <Stat label="Revenue booked" value={formatINR(revenue)} sub="from delivered orders" color="var(--cyan)" icon="rupee" />
          <Stat label="Variable costs" value={formatINR(variable)} sub="product, delivery, packaging…" color="var(--red)" icon="truck" />
          <Stat label="Contribution" value={formatINR(contribution)} sub={contribution >= 0 ? 'positive unit economics' : 'loss-making orders'} color={contribution >= 0 ? 'var(--green)' : 'var(--red)'} icon="target" />
          <Stat label="Orders delivered" value={orders.length} sub={`${state.day} day(s) simulated`} color="var(--violet)" icon="bike" />
        </div>

        <div className="panel mission-panel">
          <div className="mission-left">
            <div className="overline">CURRENT MISSION · LEVEL 0{state.level}</div>
            <h2><Icon name={nextLevel.icon} size={24} /> {nextLevel.title}</h2>
            <p>{nextLevel.desc}</p>
            <div className="mission-meta">
              <span className={`status-pill ${state.unlocked > state.level ? 'done' : ''}`}>
                <span className="live-dot" /> {state.unlocked > state.level ? 'Completed' : 'In progress'}
              </span>
              <span className="meta-chip"><Icon name="star" size={13} /> +XP on success</span>
            </div>
          </div>
          <div className="mission-right">
            <div className="mission-ring"><Gauge value={Math.min(100, Math.round(((state.unlocked - 1) / 5) * 100))} label="cleared" color={nextLevel.color} size={104} /></div>
            <Button icon="play" onClick={() => dispatch({ type: 'SET_TAB', tab: 'play' })}>
              {state.unlocked > state.level ? 'Revisit mission' : 'Play mission'}
            </Button>
          </div>
        </div>

        <div className="overview-panels">
          <div className="panel">
            <div className="panel-head"><h3><Icon name="chart" size={18} /> Cash trajectory</h3><span className="muted">after each day</span></div>
            <LineChart points={cashPoints} />
          </div>
          <div className="panel">
            <div className="panel-head"><h3><Icon name="wallet" size={18} /> Unit economics snapshot</h3><span className="muted">est. from setup</span></div>
            <div className="econ-snap">
              <div><small>Est. contribution / order</small><strong style={{ color: 'var(--green)' }}>{prev ? formatINR(prev.estimatedContribution) : '—'}</strong></div>
              <div><small>Break-even orders / day</small><strong style={{ color: 'var(--amber)' }}>{prev && isFinite(prev.breakEven) ? prev.breakEven : '—'}</strong></div>
              <div><small>Est. daily net</small><strong style={{ color: prev?.estimatedDailyNet >= 0 ? 'var(--green)' : 'var(--red)' }}>{prev ? formatINR(prev.estimatedDailyNet) : '—'}</strong></div>
            </div>
            <div className="econ-note"><Icon name="info" size={15} /> These are estimates. Real orders vary — that is the game.</div>
          </div>
        </div>

        <div className="panel activity-panel">
          <div className="panel-head"><h3><Icon name="route" size={18} /> Live activity</h3><span className="muted">most recent first</span></div>
          <div className="activity-list">
            {(state.log || []).length === 0 && <div className="empty-state">No activity yet. Deploy your capital to begin.</div>}
            {state.log.slice(0, 6).map((l) => (
              <div className={`activity-row ${l.tone}`} key={l.id}>
                <span className="act-dot" /><span>{l.message}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <aside className="overview-side">
        <div className="panel side-metrics">
          <div className="panel-head"><h3>Health monitors</h3></div>
          <div className="gauge-row">
            <Gauge value={s.satisfaction} label="satisfaction" color="#22d3ee" size={92} />
            <Gauge value={s.retention} label="retention" color="#8b5cf6" size={92} />
          </div>
          <div className="side-metric-line"><span>Cash runway</span><b>{d && d.fixedDaily > 0 ? `${Math.max(0, Math.floor(state.cash / d.fixedDaily))} days at current burn` : '—'}</b></div>
          <div className="side-metric-line"><span>Fleet size</span><b>{d?.riders ?? '—'} riders</b></div>
          <div className="side-metric-line"><span>Daily fixed cost</span><b>{d ? formatINR(d.fixedDaily) : '—'}</b></div>
        </div>

        <div className="panel concept-panel">
          <div className="panel-head"><h3><Icon name="book" size={18} /> Concepts unlocked</h3></div>
          <div className="concept-list">
            {(state.learned || []).slice(-6).map((c) => <span key={c} className="learned-chip"><Icon name="check" size={12} /> {c}</span>)}
            {!state.learned?.length && <div className="empty-state" style={{ padding: 12 }}>Play the missions to unlock concepts.</div>}
          </div>
          <button className="text-link" onClick={() => dispatch({ type: 'SET_TAB', tab: 'learn' })}>Open concept library <Icon name="arrowRight" size={14} /></button>
        </div>

        <div className="panel badge-panel">
          <div className="panel-head"><h3><Icon name="trophy" size={18} /> Achievement wall</h3></div>
          <div className="badge-grid">
            {ACHIEVEMENTS.map((a) => (
              <div key={a.id} className={`badge ${state.achievements.includes(a.id) ? 'earned' : ''}`} title={`${a.name}: ${a.desc}`}>
                <Icon name={state.achievements.includes(a.id) ? a.icon : 'lock'} size={18} />
              </div>
            ))}
          </div>
          <div className="badge-count">{state.achievements.length} of {ACHIEVEMENTS.length} earned</div>
        </div>
      </aside>
    </div>
  )
}

function allocationPreviewSafe(state) {
  if (!state.derived) return null
  const s = state.derived
  const contribution = 380 * (1 - s.productCostRatio - s.wastageRate * 0.5 - s.refundRate * 0.3) - s.deliveryBase / s.efficiency - 12
  return {
    estimatedContribution: Math.round(contribution),
    estimatedDailyNet: Math.round(contribution * s.orderCapacity * s.demand - s.fixedDaily),
    breakEven: contribution > 0 ? Math.ceil(s.fixedDaily / contribution) : Infinity,
  }
}

// ---------------- FLEET ----------------
function FleetPanel() {
  const { state } = useGame()
  const riders = state.level2.riders
  const tick = state.level2.tick
  const active = state.level2.active
  if (!riders.length) return <EmptyPanel icon="bike" title="No fleet assigned yet" text="Your riders appear here after you deploy capital in Level 1." />
  return (
    <div className="panel">
      <div className="panel-head"><h3><Icon name="bike" size={18} /> Delivery fleet</h3><span className={`status-pill ${active ? '' : 'done'}`}><span className="live-dot" /> {active ? 'On shift' : 'Idle'}</span></div>
      <div className="fleet-grid">
        {riders.map((r) => {
          const busy = r.busyUntil > tick
          const remaining = Math.max(0, Math.ceil((r.busyUntil - tick) / 10))
          return (
            <div className={`rider-card ${busy ? 'busy' : 'free'}`} key={r.id}>
              <div className="rider-avatar" style={{ '--c': r.color }}><Icon name="bike" size={24} /></div>
              <strong>{r.name}</strong>
              <span className="rider-id">{r.id}</span>
              <div className={`rider-status ${busy ? 'busy' : ''}`}>{busy ? `Delivering · ${remaining}s` : 'Available'}</div>
              <div className="rider-deliveries"><Icon name="check" size={13} /> {r.deliveries} delivered</div>
              {busy && <div className="rider-timer"><ProgressBar value={100 - (r.busyUntil - tick) / 5.4} color={r.color} height={5} /></div>}
            </div>
          )
        })}
      </div>
      <div className="info-strip"><Icon name="info" size={16} /> A rider earns nothing while idle. More riders means faster deliveries but higher fixed cost — that trade-off is the heart of quick commerce.</div>
    </div>
  )
}

// ---------------- STORES ----------------
function StoresPanel() {
  const { state } = useGame()
  const d = state.derived
  if (!d) return <EmptyPanel icon="warehouse" title="No dark stores yet" text="Dark stores are funded when you allocate capital in Level 1." />
  const stores = Math.max(1, Math.round(d.ds))
  return (
    <div className="panel">
      <div className="panel-head"><h3><Icon name="warehouse" size={18} /> Dark store network</h3><span className="muted">{stores} micro-warehouse{stores > 1 ? 's' : ''} online</span></div>
      <div className="store-map">
        <div className="map-grid-bg" />
        <span className="map-road r1" /><span className="map-road r2" /><span className="map-road r3" />
        <div className="store-node main"><Icon name="warehouse" size={22} /><span>HUB-01</span></div>
        {[...Array(Math.max(0, stores - 1))].map((_, i) => (
          <div className="store-node" key={i} style={{ left: `${18 + (i * 67) % 70}%`, top: `${22 + (i * 43) % 55}%` }}>
            <Icon name="box" size={18} /><span>DS-0{i + 2}</span>
          </div>
        ))}
        {state.level2.orders.filter((o) => o.status === 'assigned').map((o, i) => (
          <div className="live-order" key={o.id} style={{ left: `${12 + (i * 31) % 80}%`, top: `${30 + (i * 47) % 55}%` }}>
            <span className="pulse" />
          </div>
        ))}
      </div>
      <div className="stat-grid tiny">
        <Stat label="Coverage" value={`${d.ds} zones`} color="var(--cyan)" icon="map" />
        <Stat label="Order capacity" value={`${d.orderCapacity}/day`} color="var(--green)" icon="zap" />
        <Stat label="Daily rent & ops" value={formatINR(700 * d.ds + 900)} color="var(--red)" icon="building" />
        <Stat label="Delivery speed" value={`${d.speed.toFixed(2)}×`} color="var(--violet)" icon="bike" />
      </div>
    </div>
  )
}

// ---------------- INVENTORY ----------------
function InventoryPanel() {
  const { state } = useGame()
  const d = state.derived
  if (!d) return <EmptyPanel icon="box" title="Inventory is empty" text="Allocate budget to Inventory in Level 1 to stock your dark store." />
  const skus = 18 + d.inv * 6
  const wastagePct = (d.wastageRate * 100).toFixed(1)
  return (
    <div className="panel">
      <div className="panel-head"><h3><Icon name="box" size={18} /> Inventory health</h3><span className="muted">{skus} SKUs tracked</span></div>
      <div className="inventory-grid">
        {[
          ['Fresh produce', 72 + d.inv * 2, d.wastageRate > 0.1 ? 'At risk' : 'Healthy'],
          ['Dairy & eggs', 65 + d.inv * 2, d.wastageRate > 0.12 ? 'At risk' : 'Healthy'],
          ['Snacks', 88, 'Healthy'],
          ['Beverages', 82, 'Healthy'],
          ['Home care', 76, 'Healthy'],
          ['Staples', 90, 'Healthy'],
        ].map(([name, v, status]) => (
          <div className="inv-card" key={name}>
            <div className="inv-top"><strong>{name}</strong><span className={status === 'At risk' ? 'risk' : 'ok'}>{status}</span></div>
            <ProgressBar value={v} color={status === 'At risk' ? 'var(--red)' : 'var(--green)'} />
            <small>{v}% in stock</small>
          </div>
        ))}
      </div>
      <div className="info-strip warn"><Icon name="alert" size={16} /> Expected wastage: <b>{wastagePct}%</b> of perishable value. Technology investment reduces this — and every rupee wasted is a rupee that never becomes contribution.</div>
    </div>
  )
}

// ---------------- LEARN ----------------
function LearnPanel() {
  const { state, dispatch } = useGame()
  const [open, setOpen] = React.useState(null)
  return (
    <div className="learn-wrap">
      <div className="learn-intro panel">
        <Icon name="book" size={24} />
        <div><strong>Concept library</strong><p>Every concept is unlocked the first time you use it in a decision. Tap a card to read the full explanation.</p></div>
        <span className="learn-count">{state.learned.length}/{GLOSSARY.length} unlocked</span>
      </div>
      <div className="glossary-grid">
        {GLOSSARY.map((g) => {
          const unlocked = state.learned.includes(g.term)
          const expanded = open === g.term
          return (
            <div className={`glossary-card ${unlocked ? 'unlocked' : ''} ${expanded ? 'expanded' : ''}`} key={g.term}>
              <button className="glossary-head" onClick={() => {
                setOpen(expanded ? null : g.term)
                if (!unlocked) dispatch({ type: 'LEARNS_SET', term: g.term })
              }}>
                <span className="glossary-icon"><Icon name={unlocked ? g.icon : 'lock'} size={20} /></span>
                <span><strong>{g.term}</strong><small>{unlocked ? g.short : 'Locked — unlock by playing the missions'}</small></span>
                <Icon name="chevron" size={18} className={expanded ? 'rot' : ''} />
              </button>
              {expanded && unlocked && (
                <div className="glossary-body">
                  <p>{g.full}</p>
                  <div className="glossary-example"><Icon name="sparkles" size={15} /> {g.example}</div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function EmptyPanel({ icon, title, text }) {
  return <div className="panel empty-panel"><Icon name={icon} size={40} /><h3>{title}</h3><p>{text}</p></div>
}
