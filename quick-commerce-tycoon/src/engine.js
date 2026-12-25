// ============================================================
// QUICK COMMERCE TYCOON — GAME ENGINE / CALCULATIONS
// ============================================================
import {
  DIFFICULTIES, CAPITAL, TOKEN_VALUE, ORDER_ITEMS, CUSTOMER_NAMES, AREAS,
  GROWTH_LEVERS, L3_ROUNDS, ACHIEVEMENTS,
} from './data.js'

export const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
export const rand = (a, b) => a + Math.random() * (b - a)
export const round = (n) => Math.round(n)

export function formatINR(n, decimals = 0) {
  const v = Number.isFinite(n) ? n : 0
  return (v < 0 ? '−₹' : '₹') + new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Math.abs(v))
}

export function signedINR(n) {
  return (n >= 0 ? '+' : '−') + formatINR(Math.abs(n))
}

export function compactINR(n) {
  const a = Math.abs(n)
  const sign = n < 0 ? '−' : ''
  if (a >= 10000000) return `${sign}₹${(a / 10000000).toFixed(2)}Cr`
  if (a >= 100000) return `${sign}₹${(a / 100000).toFixed(2)}L`
  if (a >= 1000) return `${sign}₹${(a / 1000).toFixed(1)}k`
  return `${sign}₹${Math.round(a)}`
}

export const getMods = (difficulty) => (DIFFICULTIES[difficulty] || DIFFICULTIES.entrepreneur).mods

// ---------------- LEVEL 1: derived business stats ----------------
export function deriveStats(allocation = {}, difficulty = 'entrepreneur') {
  const inv = allocation.inventory || 0
  const ds = allocation.darkstore || 0
  const dl = allocation.delivery || 0
  const mk = allocation.marketing || 0
  const tech = allocation.technology || 0
  const m = getMods(difficulty)

  return {
    productCostRatio: clamp(0.66 - 0.009 * inv + m.productCost, 0.45, 0.8),
    deliveryBase: clamp(46 - 2.6 * dl - 1.1 * tech + m.delivery, 15, 62),
    refundRate: clamp(0.07 - 0.011 * tech - 0.004 * dl + m.refund, 0.008, 0.18),
    wastageRate: clamp(0.03 + 0.015 * inv - 0.012 * tech - 0.004 * ds, 0.01, 0.2),
    riders: clamp(2 + dl, 2, 12),
    orderCapacity: Math.round(5 + 2.4 * ds + 0.9 * mk),
    demand: clamp((0.74 + 0.085 * mk + 0.025 * ds) * m.demand, 0.5, 1.8),
    fixedDaily: Math.round((900 + 700 * ds + 500 * dl + 400 * tech + 500 * mk) * m.fixed),
    efficiency: clamp(0.82 + 0.045 * tech + 0.022 * dl, 0.8, 1.45),
    speed: clamp(1 + 0.035 * tech + 0.012 * ds, 1, 1.5),
    tech, inv, ds, dl, mk,
    reserve: Math.max(0, 10 - (inv + ds + dl + mk + tech)),
    invested: (inv + ds + dl + mk + tech) * TOKEN_VALUE,
  }
}

export function allocationPreview(allocation, difficulty) {
  const s = deriveStats(allocation, difficulty)
  const avgOrder = 380
  const contribution = avgOrder * (1 - s.productCostRatio - s.wastageRate * 0.5 - s.refundRate * 0.3)
    - s.deliveryBase / s.efficiency - 12
  return {
    ...s,
    estimatedContribution: round(contribution),
    estimatedOrdersPerDay: Math.max(1, Math.round(s.orderCapacity * s.demand)),
    estimatedDailyContribution: Math.round(contribution * s.orderCapacity * s.demand),
    estimatedDailyNet: Math.round(contribution * s.orderCapacity * s.demand - s.fixedDaily),
    breakEven: contribution > 0 ? Math.ceil(s.fixedDaily / contribution) : Infinity,
  }
}

// ---------------- LEVEL 2: order generation & economics ----------------
export function generateOrders(count, day, stats, difficulty) {
  const m = getMods(difficulty)
  const orders = []
  for (let i = 0; i < count; i++) {
    const n = 2 + Math.floor(Math.random() * 3)
    const items = []
    for (let k = 0; k < n; k++) items.push(pick(ORDER_ITEMS))
    const value = items.reduce((sum, it) => sum + it.price, 0)
    orders.push({
      id: `ORD-${String(day * 100 + i + 1).padStart(4, '0')}`,
      customer: pick(CUSTOMER_NAMES),
      area: pick(AREAS),
      items,
      value,
      distance: round(rand(1.1, 5.8) * 10) / 10,
      arrivalTick: i * 40,
      deadlineTicks: Math.round(132 * m.timer),
      timeLeft: null,
      status: 'waiting',
      riderId: null,
      assignTick: null,
      deliverAt: null,
      late: false,
      result: null,
    })
  }
  return orders
}

export function generateRiders(stats) {
  return Array.from({ length: stats.riders }, (_, i) => ({
    id: `R${i + 1}`,
    name: ['Kiran', 'Ravi', 'Simran', 'Arun', 'Priya', 'Nikhil', 'Sana', 'Dev', 'Meera', 'Aman', 'Tara', 'Rahul'][i % 12],
    color: ['#00e5a0', '#22d3ee', '#8b5cf6', '#f59e0b', '#f43f5e', '#38bdf8', '#a3e635', '#fb923c', '#e879f9', '#2dd4bf', '#facc15', '#818cf8'][i % 12],
    busyUntil: 0,
    deliveries: 0,
  }))
}

function hashStr(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

export function computeOrderEconomics(order, policy, stats, difficulty, rush, onTime) {
  const discount = round(order.value * (policy.discount || 0))
  const tip = onTime ? round(order.value * 0.035) : 0
  const grossRevenue = order.value + tip
  const productCost = round(order.value * stats.productCostRatio)
  const wastage = round(order.value * stats.wastageRate * 0.5)
  const deliveryCost = round((stats.deliveryBase * (1 + (order.distance - 1) * 0.11) * (rush ? 1.55 : 1)) / stats.efficiency)
  const packaging = policy.packaging || 12
  const roll = (hashStr(order.id + '|' + (onTime ? 'on' : 'late')) % 1000) / 1000
  const refund = roll < stats.refundRate ? round(order.value * 0.45) : 0
  const totalExpense = discount + productCost + wastage + deliveryCost + packaging + refund
  const contribution = grossRevenue - totalExpense
  return { grossRevenue, discount, productCost, wastage, deliveryCost, packaging, refund, totalExpense, contribution, tip }
}

// ---------------- LEVEL 5: 30-day growth simulation ----------------
export function simulateGrowth(levers, derived, difficulty, baseSat = 68) {
  const chosen = GROWTH_LEVERS.map((lever) => {
    const opt = lever.options.find((o) => o.id === levers[lever.id]) || lever.options[1]
    return { lever: lever.id, ...opt }
  })
  const sum = (key) => chosen.reduce((a, o) => a + (o[key] || 0), 0)

  const aov = round(380 * chosen[0].aov * chosen[1].aov * (1 + derived.mk * 0.015))
  const contributionPct = clamp(
    0.105 + (0.66 - derived.productCostRatio) * 0.7 - derived.wastageRate * 0.45
      - derived.refundRate * 0.25 + sum('margin') + rand(-0.012, 0.012),
    0.01, 0.42,
  )
  const contributionPerOrder = round(aov * contributionPct)
  const ordersPerDay = Math.max(5, Math.round(
    (42 + 24 * derived.ds + 13 * derived.mk) * derived.demand
      * chosen[0].demand * chosen[1].demand * chosen[2].demand * chosen[3].demand
      * rand(0.94, 1.06),
  ))
  const fixedDaily = derived.fixedDaily
  const dailyContribution = ordersPerDay * contributionPerOrder
  const dailyNet = dailyContribution - fixedDaily
  const net30 = dailyNet * 30
  const revenue30 = ordersPerDay * aov * 30
  const expense30 = revenue30 - net30
  const satisfaction = clamp(Math.round(baseSat + sum('satisfaction') + derived.tech * 1.5 + rand(-2, 2)), 5, 100)
  const retention = clamp(Math.round(46 + (satisfaction - 60) * 0.75 + derived.tech * 1.5 + (levers.inventory === 'lean' ? 6 : 0)), 5, 100)
  const breakEven = contributionPerOrder > 0 ? Math.ceil(fixedDaily / contributionPerOrder) : Infinity
  const cash30 = CAPITAL - derived.invested + net30

  const targets = {
    margin: { value: contributionPct, target: 0.1, label: 'Contribution margin', format: (v) => `${(v * 100).toFixed(1)}%`, ok: contributionPct >= 0.1 },
    satisfaction: { value: satisfaction, target: 78, label: 'Customer satisfaction', format: (v) => `${v}%`, ok: satisfaction >= 78 },
    retention: { value: retention, target: 62, label: 'Customer retention', format: (v) => `${v}%`, ok: retention >= 62 },
    net: { value: net30, target: 0, label: '30-day net profit', format: compactINR, ok: net30 > 0 },
    breakEven: { value: breakEven, target: ordersPerDay, label: 'Break-even orders/day', format: (v) => `${v}`, ok: breakEven <= ordersPerDay * 0.85 },
  }
  const success = Object.values(targets).every((t) => t.ok)

  return {
    aov, contributionPct, contributionPerOrder, ordersPerDay, fixedDaily,
    dailyContribution, dailyNet, net30, revenue30, expense30,
    satisfaction, retention, breakEven, cash30, targets, success,
    runwayMonths: net30 < 0 ? Math.max(0, Math.round((CAPITAL - derived.invested) / Math.abs(net30))) : 99,
  }
}

// ---------------- Report aggregation ----------------
export function computeReport(state) {
  const orders = state.orders || []
  const revenue = orders.reduce((a, o) => a + (o.econ?.grossRevenue || 0), 0)
  const expenses = orders.reduce((a, o) => a + (o.econ?.totalExpense || 0), 0)
  const fixed = (state.dailyHistory || []).reduce((a, d) => a + (d.fixedCost || 0), 0)
  const growth = state.level5?.appliedResult || null
  const totalRevenue = revenue + (growth?.revenue30 || 0) + (state.totalRevenueExtra || 0)
  const totalExpenses = expenses + fixed + (growth?.expense30 || 0) + (state.totalExpenseExtra || 0)
  const net = totalRevenue - totalExpenses
  const orderCount = orders.length + (growth?.ordersPerDay || 0) * 30
  const aov = orderCount ? Math.round(totalRevenue / orderCount) : 0
  const sat = clamp(Math.round(state.stats.satisfaction), 0, 100)
  const retained = clamp(Math.round(state.stats.retention), 0, 100)
  const sustainability = clamp(Math.round(
    (net > 0 ? 32 : 8)
    + sat * 0.22 + retained * 0.18
    + (state.level5?.success ? 18 : 0)
    + clamp(state.achievements.length * 2.5, 0, 22),
  ), 0, 100)

  let grade, headline, evalText
  if (sustainability >= 88 && net > 0) {
    grade = 'A+'
    headline = 'A generational operator.'
    evalText = 'You built a business that survives without subsidies. Your unit economics are positive, your customers stay, and you understand that contribution — not revenue — is the truth. This is how Blinkit and Zepto eventually win.'
  } else if (sustainability >= 72 && net > 0) {
    grade = 'A'
    headline = 'Genuinely sustainable.'
    evalText = 'You found the narrow path to profitability. Margins are thin but positive, and you managed the trade-offs like a real operator. Watch your fixed costs — they are always waiting.'
  } else if (sustainability >= 58) {
    grade = 'B'
    headline = 'Promising, but fragile.'
    evalText = 'You moved real money and learned hard lessons, but the business still leans on discounts or optimistic assumptions. Tighten unit economics and your next run will turn the corner.'
  } else if (sustainability >= 42) {
    grade = 'C'
    headline = 'A expensive education.'
    evalText = 'You generated sales but the costs caught up. Remember: every order must contribute, and fixed costs never sleep. Study the breakdown below and try again.'
  } else {
    grade = 'D'
    headline = 'The market humbled you.'
    evalText = 'Revenue is vanity. You chased orders without protecting contribution, and cash burned away. The good news: now you know exactly why quick-commerce startups struggle.'
  }

  return {
    totalRevenue, totalExpenses, net, orderCount, aov, satisfaction: sat, retention: retained,
    sustainability, grade, headline, evalText, invested: derivedInvested(state),
    achievementCount: state.achievements.length,
    xp: state.xp,
  }
}

function derivedInvested(state) {
  return (state.allocation?.inventory + state.allocation?.darkstore + state.allocation?.delivery
    + state.allocation?.marketing + state.allocation?.technology || 0) * TOKEN_VALUE
}

// ---------------- Achievements ----------------
export function achievementById(id) {
  return ACHIEVEMENTS.find((a) => a.id === id)
}

export function unlock(state, id) {
  if (state.achievements.includes(id)) return state
  const a = achievementById(id)
  return {
    ...state,
    achievements: [...state.achievements, id],
    xp: state.xp + (a?.xp || 0),
  }
}

export function addLog(state, message, tone = 'info') {
  return {
    ...state,
    log: [{ id: Date.now() + Math.random(), message, tone }, ...(state.log || [])].slice(0, 30),
  }
}

export function leadText(contribution, value) {
  const pct = value ? (contribution / value) * 100 : 0
  if (contribution > value * 0.15) return { text: 'Healthy margin', tone: 'good' }
  if (contribution > 0) return { text: `Thin ${pct.toFixed(1)}% margin`, tone: 'warn' }
  return { text: 'Loss-making order', tone: 'bad' }
}
