// Loads the progression logic straight out of Josiah's prototype (planner/prototype/Brits-Workout.html)
// without changing a character of it, so the tests exercise his real code. Only the browser bits the
// logic touches are stubbed: $('source') reads 'auto', and there is no DOM or server.
//
// simulate() plays out weeks of logged workouts the way the app does: build the day's rows with
// generate(), read the targets with target(), log sets, then save with the app's own save expression.
import fs from 'node:fs'
import vm from 'node:vm'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HTML = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'prototype', 'Brits-Workout.html')
const src = fs.readFileSync(HTML, 'utf8')

// Pull a top-level `function name(...){...}` out of the script by matching braces.
function fn(name) {
  const start = src.indexOf(`function ${name}(`)
  if (start < 0) throw new Error(`prototype has no function ${name}`)
  let i = src.indexOf('{', start), depth = 0
  for (; i < src.length; i++) {
    if (src[i] === '{') depth++
    else if (src[i] === '}' && --depth === 0) return src.slice(start, i + 1)
  }
  throw new Error(`unbalanced braces in ${name}`)
}
// Pull a top-level `const name=...` statement (ends at the first newline after a balanced expression).
function constant(name) {
  const start = src.indexOf(`const ${name}=`)
  if (start < 0) throw new Error(`prototype has no const ${name}`)
  let i = start, depth = 0
  for (; i < src.length; i++) {
    const c = src[i]
    if ('[({'.includes(c)) depth++
    else if ('])}'.includes(c)) depth--
    else if (c === '\n' && depth === 0) return src.slice(start, i)
  }
  return src.slice(start)
}
// The object the app saves for each lift, copied from saveWorkout() as-is.
const saveExpr = (() => {
  const a = src.indexOf('const data={...r,goals:t.goals')
  const b = src.indexOf('\n', a)
  if (a < 0) throw new Error('prototype save expression not found')
  return src.slice(a + 'const data='.length, b).trim()
})()

const code = [
  // const would stay script-scoped inside the vm; var makes them readable from the harness.
  constant('plans').replace(/^const /, 'var '), constant('easy').replace(/^const /, 'var '),
  fn('shift'), fn('monday'), fn('previous'), fn('generate'),
  fn('complete'), fn('passed'), fn('topped'), fn('target'),
  `function save(r){const t=target(r),p=r.last;const data=${saveExpr};delete data.last;return structuredClone(data)}`,
].join('\n')

export const SOURCE_FUNCTIONS = ['plans', 'easy', 'shift', 'monday', 'previous', 'generate', 'complete', 'passed', 'topped', 'target', 'saveWorkout data']

export const LEVEL = { Foundation: 0, Build: 1, Perform: 2 }
export const DAY = { Push: 0, Pull: 1, Legs: 2, Easy: 3 }

// A fresh member with no history. Every simulate() call gets its own context.
function member(level, day) {
  const ctx = {
    structuredClone, Date, Math, Number, String, Array, JSON,
    db: { sessions: [], drafts: {}, maxes: [], goals: [] },
    level, day, date: '2027-01-04', back: false,
    $: (id) => ({ value: 'auto' }),
    key: null, normalized: (s) => String(s).trim().replace(/\s+/g, ' ').toLowerCase(),
  }
  ctx.sameName = (a, b) => ctx.normalized(a) === ctx.normalized(b)
  vm.createContext(ctx)
  vm.runInContext(code + '\nkey=()=>[date,level,day].join("/")', ctx)
  return ctx
}

/**
 * Plays out sessions for one lift.
 * opts.level, opts.day, opts.lift (index in the day's plan), opts.name (pick a variation, e.g. 'Assisted pull-up'),
 * opts.weeks: array of sessions. Each is a function (target) => ({ sets: [[w, n, r], ...], ready = true, step }),
 *   { skip: true } to miss a calendar week, or { log: fn, gap: days } to set the days until the next session
 *   (default 7, so a plain function means one session a week, on Mondays).
 * Returns one entry per logged session: { date, week, effort, goals: [{w, n}], reason, increase }.
 */
export function simulate({ level, day, lift = 0, name, weeks }) {
  const ctx = member(level, day)
  const out = []
  let date = '2027-01-04' // a Monday
  for (const plan of weeks) {
    ctx.date = date
    if (plan && plan.skip) { date = ctx.shift(date, 7); continue }
    const log = typeof plan === 'function' ? plan : plan.log
    const gap = typeof plan === 'function' ? 7 : (plan.gap ?? 7)
    const spec = (day === 3 ? ctx.easy : ctx.plans[level][day]).split(';')
    if (name && out.length === 0) {
      const d = []; d[lift] = { name }; ctx.db.drafts[ctx.key()] = d
    }
    const r = ctx.generate(lift, spec[lift])
    const t = ctx.target(r)
    out.push({ date, week: t.week, effort: t.effort, goals: t.goals.map((g) => ({ ...g })), reason: t.reason, increase: t.increase, name: r.name })
    const logged = log(t)
    if (logged.step !== undefined) r.step = logged.step
    r.sets = logged.sets.map(([w, n, rr]) => ({ w: String(w), n: String(n), r: rr === undefined ? '' : String(rr) }))
    r.ready = logged.ready ?? true
    const rows = spec.map(() => null); rows[lift] = ctx.save(r)
    delete ctx.db.drafts[ctx.key()]
    ctx.db.sessions.push({ id: ctx.key(), date, day, level, rows })
    date = ctx.shift(date, gap)
  }
  return out
}

// Helpers for building logged sets.
export const sets = (count, w, n, r) => Array.from({ length: count }, () => [w, n, r])
export const hitGoals = (t, overrides = {}) => ({
  sets: t.goals.map((g) => [overrides.w ?? g.w ?? overrides.start ?? 100, overrides.n ?? g.n, overrides.r ?? t.effort]),
  ready: overrides.ready ?? true,
})

// Used by planner/demo/build-demo.mjs to seed a demo member with real saved rows.
export { member as memberContext }
