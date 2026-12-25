import React, { createContext, useContext, useReducer, useEffect, useRef } from 'react'
import { CAPITAL, CRISES, CONCEPT_MAP, L3_ROUNDS } from './data.js'
import {
  clamp, round, deriveStats, generateOrders, generateRiders, computeOrderEconomics,
  simulateGrowth, unlock, addLog,
} from './engine.js'

const STORAGE_KEY = 'qct-save-v1'
const GameContext = createContext(null)

const freshState = {
  screen: 'intro',
  tab: 'overview',
  difficulty: null,
  companyName: 'QuickCart',
  level: 1,
  unlocked: 1,
  cash: CAPITAL,
  xp: 0,
  score: 0,
  allocation: { inventory: 0, darkstore: 0, delivery: 0, marketing: 0, technology: 0 },
  stats: { satisfaction: 70, retention: 50, brand: 55 },
  derived: null,
  orders: [],
  dailyHistory: [],
  crisisLedger: [],
  totalRevenueExtra: 0,
  totalExpenseExtra: 0,
  day: 0,
  achievements: [],
  learned: [],
  log: [],
  toast: null,
  level2: {
    orders: [], riders: [], tick: 0, active: false, dayIndex: 0, dayComplete: false,
    dayStats: null, summary: null, selected: null,
    policy: { discount: 0, packaging: 12, rush: false },
    onTimeCount: 0, totalDispatched: 0,
  },
  level3: {
    round: 0, phase: 'question', selected: null, answers: [], improvements: [],
    levers: { discount: 0, efficiency: 0, packaging: 12 }, done: false,
  },
  level4: { ids: [], index: 0, resolved: [], selected: null, revealed: false, done: false },
  level5: {
    levers: { pricing: 'standard', discount: 'moderate', efficiency: 'automated', inventory: 'lean' },
    attempts: 0, result: null, appliedResult: null, success: false, done: false,
  },
}

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function grant(state, id) {
  return unlock(state, id)
}

function learnConcept(state, concept) {
  const label = CONCEPT_MAP[concept]
  if (!label || state.learned.includes(label)) return state
  return { ...state, learned: [...state.learned, label], xp: state.xp + 3 }
}

function toast(state, text, tone = 'success') {
  return { ...state, toast: { text, tone, id: Date.now() + Math.random() } }
}

function reducer(state, action) {
  switch (action.type) {
    case 'START': {
      let s = {
        ...freshState,
        screen: 'game',
        difficulty: action.difficulty,
        companyName: action.companyName || 'QuickCart',
      }
      s = addLog(s, `Welcome to ${s.companyName}.₹10,00,000 capital secured.`, 'good')
      return s
    }
    case 'CONTINUE': {
      const saved = action.saved
      return saved ? { ...saved, screen: 'game', toast: null } : state
    }
    case 'RESTART': {
      try { localStorage.removeItem(STORAGE_KEY) } catch { /* ignore */ }
      return { ...freshState }
    }
    case 'SET_NAME':
      return { ...state, companyName: action.name }
    case 'SET_TAB':
      return { ...state, tab: action.tab }
    case 'LEARNS_SET':
      if (state.learned.includes(action.term)) return state
      return { ...state, learned: [...state.learned, action.term], xp: state.xp + 5 }
    case 'GO_LEVEL':
      if (action.level > state.unlocked) return state
      return { ...state, level: action.level, screen: 'game', toast: null }
    case 'GO_REPORT':
      return { ...state, screen: 'report', toast: null }
    case 'CLEAR_TOAST':
      return { ...state, toast: null }

    // ---------- LEVEL 1 ----------
    case 'SET_ALLOCATION': {
      const key = action.category
      const delta = action.delta
      const alloc = { ...state.allocation }
      const used = Object.values(alloc).reduce((a, b) => a + b, 0)
      if (delta > 0 && used >= 10) return toast(state, 'All 10 budget tokens are allocated.', 'warn')
      if (delta < 0 && alloc[key] <= 0) return state
      alloc[key] = clamp(alloc[key] + delta, 0, 10)
      return { ...state, allocation: alloc }
    }
    case 'RESET_ALLOCATION':
      return { ...state, allocation: { inventory: 0, darkstore: 0, delivery: 0, marketing: 0, technology: 0 } }
    case 'SET_ALLOCATION_BULK': {
      const a = action.allocation
      if (Object.values(a).reduce((x, y) => x + y, 0) > 10) return state
      return { ...state, allocation: { ...a } }
    }
    case 'CONFIRM_ALLOCATION': {
      const used = Object.values(state.allocation).reduce((a, b) => a + b, 0)
      const funded = Object.values(state.allocation).filter((v) => v > 0).length
      if (funded < 3 || (state.allocation.inventory < 1) || (state.allocation.delivery < 1) || (state.allocation.darkstore < 1)) {
        return toast(state, 'Fund Inventory, Dark Stores and Delivery with at least 1 token each.', 'warn')
      }
      if (used > 10) return toast(state, 'You only have 10 tokens.', 'warn')
      const derived = deriveStats(state.allocation, state.difficulty)
      let s = {
        ...state,
        cash: CAPITAL - derived.invested,
        derived,
        unlocked: Math.max(state.unlocked, 2),
        level: 2,
        allocationLocked: true,
      }
      s = grant(s, 'balanced') // funded >= 4 handled below if needed
      if (funded < 4) s = { ...s, achievements: s.achievements.filter((a) => a !== 'balanced'), xp: s.xp - 30 }
      s = addLog(s, `Setup complete. ₹${derived.invested.toLocaleString('en-IN')} invested, ${derived.riders} riders on fleet.`, 'good')
      return toast(s, 'Capital deployed. Welcome to Level 2!', 'success')
    }

    // ---------- LEVEL 2 ----------
    case 'L2_START_DAY': {
      const stats = state.derived || deriveStats(state.allocation, state.difficulty)
      const count = state.difficulty === 'beginner' ? 6 : state.difficulty === 'expert' ? 7 : 6
      const l2 = {
        ...state.level2,
        orders: generateOrders(count, state.day + 1, stats, state.difficulty),
        riders: generateRiders(stats),
        tick: 0,
        active: true,
        dayComplete: false,
        summary: null,
        selected: null,
        dayIndex: state.day + 1,
      }
      return { ...state, day: state.day + 1, level2: l2 }
    }
    case 'SET_POLICY':
      return {
        ...state,
        level2: { ...state.level2, policy: { ...state.level2.policy, [action.key]: action.value } },
      }
    case 'SELECT_ORDER':
      return { ...state, level2: { ...state.level2, selected: action.id } }
    case 'DISPATCH': {
      const l2 = state.level2
      const order = l2.orders.find((o) => o.id === action.id)
      if (!order || order.status !== 'waiting') return state
      const rider = l2.riders.find((r) => r.busyUntil <= l2.tick)
      if (!rider) return toast(state, 'All riders are busy — wait for one to return.', 'warn')
      const stats = state.derived || deriveStats(state.allocation, state.difficulty)
      const rush = l2.policy.rush
      const cooldown = Math.max(18, Math.round((54 / stats.speed) * (rush ? 0.52 : 1)))
      const orders = l2.orders.map((o) => o.id === action.id
        ? { ...o, status: 'assigned', riderId: rider.id, assignTick: l2.tick, deliverAt: l2.tick + cooldown, rush }
        : o)
      const riders = l2.riders.map((r) => r.id === rider.id
        ? { ...r, busyUntil: l2.tick + cooldown, deliveries: r.deliveries + 1 }
        : r)
      return {
        ...state,
        level2: { ...l2, orders, riders, selected: null, totalDispatched: l2.totalDispatched + 1 },
      }
    }
    case 'CANCEL_ORDER': {
      const l2 = state.level2
      const order = l2.orders.find((o) => o.id === action.id)
      if (!order || order.status !== 'waiting') return state
      const penalty = round(order.value * 0.22)
      const orders = l2.orders.map((o) => o.id === action.id ? { ...o, status: 'cancelled', result: { contribution: -penalty } } : o)
      let s = {
        ...state,
        cash: state.cash - penalty,
        totalExpenseExtra: state.totalExpenseExtra + penalty,
        stats: { ...state.stats, satisfaction: clamp(state.stats.satisfaction - 8, 0, 100) },
        level2: { ...l2, orders, selected: null },
      }
      s = addLog(s, `Cancelled ${order.id}. Refund penalty ${'−₹' + penalty.toLocaleString('en-IN')}.`, 'bad')
      return toast(s, `Order cancelled. Customer refunded ${'₹' + penalty.toLocaleString('en-IN')}.`, 'error')
    }
    case 'TICK': {
      const l2 = state.level2
      if (!l2.active) return state
      const tick = l2.tick + 1
      const stats = state.derived || deriveStats(state.allocation, state.difficulty)
      let satisfaction = state.stats.satisfaction
      let retention = state.stats.retention
      let cash = state.cash
      let earned = 0
      let spent = 0
      let deliveredNow = []
      let firstDelivery = false

      // update waiting timers
      let orders = l2.orders.map((o) => {
        if (o.status === 'waiting' && tick >= o.arrivalTick && !o.late && tick - o.arrivalTick >= o.deadlineTicks) {
          return { ...o, late: true }
        }
        return o
      })

      // resolve delivered orders
      orders = orders.map((o) => {
        if (o.status !== 'assigned' || o.deliverAt === null || tick < o.deliverAt) return o
        const onTime = !o.late
        const econ = computeOrderEconomics(o, l2.policy, stats, state.difficulty, o.rush, onTime)
        earned += econ.grossRevenue
        spent += econ.totalExpense
        cash += econ.contribution
        satisfaction = clamp(satisfaction + (onTime ? 2 : -6) + (l2.policy.discount >= 0.1 ? 1 : 0)
          + (l2.policy.packaging === 22 ? 1 : 0), 0, 100)
        retention = clamp(retention + (onTime ? 0.8 : -1.5), 0, 100)
        deliveredNow.push({ id: o.id, contribution: econ.contribution, onTime, customer: o.customer })
        firstDelivery = true
        return { ...o, status: 'delivered', result: econ }
      })

      let riders = l2.riders.map((r) => (tick >= r.busyUntil ? { ...r, busyUntil: 0 } : r))

      let s = {
        ...state,
        cash,
        stats: { ...state.stats, satisfaction, retention },
        orders: deliveredNow.length ? [...state.orders, ...orders.filter((o) => deliveredNow.some((d) => d.id === o.id))] : state.orders,
        level2: { ...l2, tick, orders, riders },
      }

      if (firstDelivery) s = grant(s, 'firstOrder')
      const onTimeCount = l2.onTimeCount + deliveredNow.filter((d) => d.onTime).length
      if (onTimeCount >= 5) s = grant(s, 'onTime')
      s.level2.onTimeCount = onTimeCount

      if (deliveredNow.length) {
        const last = deliveredNow[deliveredNow.length - 1]
        s = addLog(s, `${last.id} delivered ${last.onTime ? 'on time' : 'late'} · ${last.contribution >= 0 ? '+' : '−₹'}${Math.abs(last.contribution).toLocaleString('en-IN')} contribution`, last.contribution >= 0 ? 'good' : 'bad')
      }

      const allDone = orders.every((o) => o.status === 'delivered' || o.status === 'cancelled')
      if (allDone) {
        const dayRevenue = orders.reduce((a, o) => a + (o.result?.grossRevenue || 0), 0)
        const dayVariable = orders.reduce((a, o) => a + (o.result?.totalExpense || Math.max(0, -(o.result?.contribution || 0))), 0)
        const fixedCost = stats.fixedDaily
        const dayContribution = dayRevenue - dayVariable - fixedCost
        s.cash -= fixedCost
        s = {
          ...s,
          cash: s.cash,
          dailyHistory: [...s.dailyHistory, {
            day: s.day, revenue: dayRevenue, variable: dayVariable, fixedCost,
            contribution: dayContribution, cash: s.cash, orders: orders.length,
          }],
          level2: {
            ...s.level2,
            active: false,
            dayComplete: true,
            dayStats: { revenue: dayRevenue, variable: dayVariable, fixedCost, net: dayContribution, orders: orders.length, onTime: onTimeCount },
            summary: { revenue: dayRevenue, variable: dayVariable, fixedCost, net: dayContribution, orders: orders.length },
          },
        }
        s = addLog(s, `Day ${s.day} closed. Fixed costs ${'₹' + fixedCost.toLocaleString('en-IN')} paid.`, 'info')
      }
      return s
    }
    case 'L2_NEXT_DAY': {
      if (state.day >= 2) {
        return { ...state, unlocked: Math.max(state.unlocked, 3), level: 3, tab: 'overview' }
      }
      return { ...state, level2: { ...state.level2, summary: null, dayComplete: false } }
    }

    // ---------- LEVEL 3 ----------
    case 'L3_ANSWER':
      if (state.level3.phase !== 'question' || state.level3.selected !== null) return state
      return { ...state, level3: { ...state.level3, selected: action.index } }
    case 'L3_REVEAL': {
      const l3 = state.level3
      const round = L3_ROUNDS[l3.round]
      const correct = l3.selected === round.correct
      let s = {
        ...state,
        level3: { ...l3, phase: 'explain' },
        xp: state.xp + (correct ? 30 : 8),
      }
      s = learnConcept(s, round.concept)
      if (correct) {
        s = grant(s, 'sharpCalc')
        s = toast(s, 'Correct! +30 XP', 'success')
      } else {
        s = toast(s, 'Not quite — study the breakdown. +8 XP for trying.', 'warn')
      }
      return s
    }
    case 'L3_TO_IMPROVE':
      return { ...state, level3: { ...state.level3, phase: 'improve' } }
    case 'L3_SET_LEVER':
      return { ...state, level3: { ...state.level3, levers: { ...state.level3.levers, [action.key]: action.value } } }
    case 'L3_APPLY': {
      const l3 = state.level3
      const round = L3_ROUNDS[l3.round]
      const revenue = round.orderValue - round(round.orderValue * l3.levers.discount / 100)
      const delivery = round(round.deliveryCost * (1 - l3.levers.efficiency / 100))
      const packaging = l3.levers.packaging
      const contribution = revenue - round.productCost - delivery - packaging - round.overhead
      const success = contribution >= round.improveTarget
      let s = {
        ...state,
        level3: {
          ...l3,
          phase: 'result',
          improvements: [...l3.improvements, {
            round: round.id, contribution, success, target: round.improveTarget,
            levers: { ...l3.levers },
          }],
        },
        xp: state.xp + (success ? 40 : 10),
      }
      if (success) s = grant(s, 'profitFinder')
      s = toast(s, success ? `Target beaten! ₹${contribution} contribution. +40 XP` : `₹${contribution} contribution — try a different mix.`, success ? 'success' : 'warn')
      return s
    }
    case 'L3_NEXT': {
      const l3 = state.level3
      if (l3.round >= L3_ROUNDS.length - 1) {
        return { ...state, unlocked: Math.max(state.unlocked, 4), level3: { ...l3, done: true }, level: 4, tab: 'overview' }
      }
      return {
        ...state,
        level3: {
          round: l3.round + 1, phase: 'question', selected: null,
          levers: { discount: 0, efficiency: 0, packaging: 12 }, done: false,
          answers: l3.answers, improvements: l3.improvements,
        },
      }
    }

    // ---------- LEVEL 4 ----------
    case 'L4_START': {
      if (state.level4.ids.length) return state
      const ids = shuffle(CRISES.map((c) => c.id)).slice(0, 4).map((id) => id)
      return { ...state, level4: { ...state.level4, ids } }
    }
    case 'L4_SELECT': {
      const l4 = state.level4
      if (l4.revealed) return state
      const crisis = CRISES.find((c) => c.id === l4.ids[l4.index])
      const opt = crisis.options[action.index]
      const e = opt.effects || {}
      const cashDelta = e.cash || 0
      let s = {
        ...state,
        cash: state.cash + cashDelta,
        totalRevenueExtra: state.totalRevenueExtra + Math.max(0, cashDelta),
        totalExpenseExtra: state.totalExpenseExtra + Math.max(0, -cashDelta),
        stats: {
          ...state.stats,
          satisfaction: clamp(state.stats.satisfaction + (e.satisfaction || 0), 0, 100),
          retention: clamp(state.stats.retention + (e.retention || 0), 0, 100),
          brand: clamp(state.stats.brand + (e.brand || 0), 0, 100),
        },
        level4: { ...l4, selected: action.index, revealed: true },
        crisisLedger: [...state.crisisLedger, { crisis: crisis.id, option: opt.label, cash: cashDelta, concept: e.concept }],
        xp: state.xp + (opt.good === 'best' ? 45 : opt.good === 'good' ? 28 : opt.good === 'partial' ? 12 : 4),
      }
      s = learnConcept(s, e.concept)
      if (opt.good === 'best') s = grant(s, 'crisisBoss')
      s = addLog(s, `${crisis.title} → ${opt.label} (${cashDelta >= 0 ? '+' : '−₹'}${Math.abs(cashDelta).toLocaleString('en-IN')})`, cashDelta >= 0 ? 'good' : 'bad')
      return toast(s, opt.feedback, opt.good === 'bad' ? 'error' : 'success')
    }
    case 'L4_NEXT': {
      const l4 = state.level4
      if (l4.index >= l4.ids.length - 1) {
        return { ...state, unlocked: Math.max(state.unlocked, 5), level4: { ...l4, done: true }, level: 5, tab: 'overview' }
      }
      return { ...state, level4: { ...l4, index: l4.index + 1, selected: null, revealed: false } }
    }

    // ---------- LEVEL 5 ----------
    case 'L5_SET_LEVER':
      return {
        ...state,
        level5: { ...state.level5, levers: { ...state.level5.levers, [action.key]: action.value } },
      }
    case 'L5_RUN': {
      if (state.level5.success) return state
      const derived = state.derived || deriveStats(state.allocation, state.difficulty)
      const result = simulateGrowth(state.level5.levers, derived, state.difficulty, state.stats.satisfaction)
      let s = {
        ...state,
        level5: { ...state.level5, attempts: state.level5.attempts + 1, result },
        xp: state.xp + (result.success ? 120 : 20),
      }
      if (result.success) {
        s = {
          ...s,
          cash: state.cash + result.net30,
          level5: { ...s.level5, success: true, appliedResult: result, done: true },
          unlocked: Math.max(s.unlocked, 6),
        }
        s = grant(s, 'ceo')
        s = addLog(s, `Sustainable target hit. 30-day net +₹${result.net30.toLocaleString('en-IN')}.`, 'good')
        s = toast(s, 'All targets met. You built a sustainable business!', 'success')
      } else {
        s = toast(s, 'Targets missed. Review the levers and try again.', 'warn')
      }
      return s
    }
    case 'L5_FINISH':
      return { ...state, level5: { ...state.level5, done: true }, screen: 'report' }

    default:
      return state
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, freshState)
  const [saved, setSaved] = React.useState(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed && parsed.level) setSaved(parsed)
      }
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    if (state.screen === 'intro' || !state.difficulty) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, toast: null }))
    } catch { /* ignore */ }
  }, [state])

  // Level 2 game loop
  useEffect(() => {
    if (!state.level2.active) return
    const id = setInterval(() => dispatch({ type: 'TICK' }), 100)
    return () => clearInterval(id)
  }, [state.level2.active])

  useEffect(() => {
    if (!state.toast) return
    const id = setTimeout(() => dispatch({ type: 'CLEAR_TOAST' }), 5200)
    return () => clearTimeout(id)
  }, [state.toast])

  return (
    <GameContext.Provider value={{ state, dispatch, saved }}>
      {children}
    </GameContext.Provider>
  )
}

export function useGame() {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be used inside GameProvider')
  return ctx
}

export { STORAGE_KEY }
