// The Brits Brothers Training Plan (content/training-plan/plan.html, the PDF) is the spec.
// Each test quotes the rule it checks and runs it against Josiah's prototype as it stands.
// A failing test is a place where the app and the PDF disagree: fix one of them, on purpose.
//
// Run: npm run test:planner   (node --test, no dependencies)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { simulate, sets, LEVEL, DAY } from './engine.mjs'

const W = (s) => s.goals.map((g) => g.w)
const N = (s) => s.goals.map((g) => g.n)
const pass = (w, n, r) => (t) => ({ sets: sets(t.goals.length, w, n, r ?? t.effort) })

test('p5 · One set on the Cybex chest press: 100x10, 100x11, 105x10, 105x11 at 3, 2, 3, 2 RIR', () => {
  const s = simulate({ level: LEVEL.Build, day: DAY.Push, weeks: [
    pass(100, 10), pass(100, 11), pass(105, 10), pass(105, 11),
  ] })
  assert.deepEqual(s.map((x) => x.week), [1, 2, 3, 4])
  assert.deepEqual(s.map((x) => x.effort), [3, 2, 3, 2])
  assert.deepEqual(W(s[1]), [100, 100, 100]); assert.deepEqual(N(s[1]), [11, 11, 11])
  assert.deepEqual(W(s[2]), [105, 105, 105]); assert.deepEqual(N(s[2]), [10, 10, 10])
  assert.deepEqual(W(s[3]), [105, 105, 105]); assert.deepEqual(N(s[3]), [11, 11, 11])
})

test('p5 · Build and Perform run 3, 2, 3, 2 RIR across the block', () => {
  for (const level of [LEVEL.Build, LEVEL.Perform]) {
    const s = simulate({ level, day: DAY.Legs, weeks: [pass(135, 8), pass(135, 9), pass(140, 8), pass(140, 9)] })
    assert.deepEqual(s.map((x) => x.effort), [3, 2, 3, 2], `level ${level}`)
  }
})

test('p2, p5 · Foundation stays at 3 RIR on every working set for all four weeks', () => {
  const s = simulate({ level: LEVEL.Foundation, day: DAY.Push, weeks: [pass(100, 10), pass(100, 11), pass(100, 11), pass(100, 12)] })
  assert.deepEqual(s.map((x) => x.effort), [3, 3, 3, 3])
})

test('p10 · Pump day: one set per exercise at 4 RIR', () => {
  const s = simulate({ level: LEVEL.Build, day: DAY.Easy, weeks: [pass(80, 12)] })
  assert.equal(s[0].effort, 4)
  assert.equal(s[0].goals.length, 1, 'starts at one set; a second is optional')
})

test('p5 · Week 2: keep Week 1\u2019s weight and aim to match or improve reps', () => {
  const s = simulate({ level: LEVEL.Build, day: DAY.Push, weeks: [pass(100, 10), pass(100, 10), pass(105, 10)] })
  assert.deepEqual(W(s[1]), [100, 100, 100], 'same weight as Week 1')
  assert.equal(s[2].week, 3, 'matching Week 1 reps at 2 RIR is enough to move on')
})

test('p5 · Week 2 aims for more reps but never past the top of the range', () => {
  const s = simulate({ level: LEVEL.Build, day: DAY.Push, weeks: [pass(100, 12), pass(100, 12)] })
  assert.deepEqual(N(s[1]), [12, 12, 12], 'Cybex Build range is 8-12')
})

test('p5 · Week 3: the smallest weight increase, matching Week 1\u2019s reps set by set', () => {
  const s = simulate({ level: LEVEL.Build, day: DAY.Push, weeks: [
    () => ({ sets: [[100, 10, 3], [100, 9, 3], [100, 8, 3]] }),
    () => ({ sets: [[100, 11, 2], [100, 10, 2], [100, 9, 2]] }),
    pass(105, 10),
  ] })
  assert.deepEqual(W(s[2]), [105, 105, 105])
  assert.deepEqual(N(s[2]), [10, 9, 8])
})

test('p5 · Week 4: keep Week 3\u2019s weight and match Week 2\u2019s reps set by set', () => {
  const s = simulate({ level: LEVEL.Build, day: DAY.Push, weeks: [
    () => ({ sets: [[100, 10, 3], [100, 9, 3], [100, 8, 3]] }),
    () => ({ sets: [[100, 11, 2], [100, 10, 2], [100, 9, 2]] }),
    () => ({ sets: [[105, 10, 3], [105, 9, 3], [105, 8, 3]] }),
    pass(105, 11),
  ] })
  assert.deepEqual(W(s[3]), [105, 105, 105], 'no second increase above Week 3')
  assert.deepEqual(N(s[3]), [11, 10, 9])
})

test('p5 · If the target is not there, keep or reduce the load and repeat the step', () => {
  const s = simulate({ level: LEVEL.Build, day: DAY.Push, weeks: [pass(100, 10), pass(100, 9), pass(100, 11)] })
  assert.equal(s[2].week, 2, 'Week 2 is repeated')
  assert.ok(W(s[2]).every((w) => w <= 100), 'load is kept or reduced')
})

test('p9 · Finish with the target RIR: a set taken harder than prescribed does not count', () => {
  const s = simulate({ level: LEVEL.Build, day: DAY.Push, weeks: [pass(100, 10), pass(100, 11, 1), pass(100, 11)] })
  assert.equal(s[2].week, 2, '11 reps at 1 RIR when 2 RIR was prescribed repeats Week 2')
})

test('p9 · Recover well enough and have no new or worsening pain before progressing', () => {
  const s = simulate({ level: LEVEL.Build, day: DAY.Push, weeks: [
    (t) => ({ sets: sets(3, 100, 10, 3), ready: false }),
    pass(100, 10),
  ] })
  assert.equal(s[1].week, 1, 'an unchecked readiness box holds the step')
})

test('p9 · If the new weight makes you miss the rep target, return to the previous load', () => {
  const s = simulate({ level: LEVEL.Build, day: DAY.Push, weeks: [pass(100, 10), pass(100, 11), pass(105, 8), pass(100, 10)] })
  assert.deepEqual(W(s[3]), [100, 100, 100])
})

test('p5 · Foundation keeps the same weight through the block, adding reps as it gets easier', () => {
  const s = simulate({ level: LEVEL.Foundation, day: DAY.Push, weeks: [pass(100, 10), pass(100, 11), pass(100, 12), pass(100, 12)] })
  assert.deepEqual(s.slice(1).map((x) => W(x)[0]), [100, 100, 100])
})

test('p9 · Foundation adds weight at the next block only after top-of-range sets at 3 RIR in the last two sessions', () => {
  const earned = simulate({ level: LEVEL.Foundation, day: DAY.Push, weeks: [pass(100, 10), pass(100, 11), pass(100, 12), pass(100, 12), pass(105, 10)] })
  assert.equal(earned[4].week, 1)
  assert.equal(W(earned[4])[0], 105, 'two sessions at 12 of 10-12 earn the increase')
  const notYet = simulate({ level: LEVEL.Foundation, day: DAY.Push, weeks: [pass(100, 10), pass(100, 11), pass(100, 11), pass(100, 12), pass(100, 10)] })
  assert.equal(W(notYet[4])[0], 100, 'one top session is not enough')
})

test('p5 · New block: start again at 3 RIR and keep the last successful weight unless an increase is earned', () => {
  const s = simulate({ level: LEVEL.Build, day: DAY.Push, weeks: [pass(100, 10), pass(100, 11), pass(105, 10), pass(105, 11), pass(105, 11)] })
  assert.equal(s[4].week, 1)
  assert.equal(s[4].effort, 3)
  assert.deepEqual(W(s[4]), [105, 105, 105])
})

test('p7 · Reverse hyper on Foundation: no added plates', () => {
  const s = simulate({ level: LEVEL.Foundation, day: DAY.Pull, lift: 2, weeks: [pass(0, 12), pass(0, 13), pass(0, 15), pass(0, 15)] })
  assert.ok(s.every((x) => W(x).every((w) => w === 0)))
})

test('p7, p8 · Carries and sleds: RIR does not translate to distance, and the load does not jump', () => {
  const s = simulate({ level: LEVEL.Build, day: DAY.Pull, lift: 5, weeks: [
    () => ({ sets: sets(3, 70, 30) }), () => ({ sets: sets(3, 70, 35) }), () => ({ sets: sets(3, 70, 35) }),
  ] })
  assert.equal(s[1].week, 2, 'a carry with no RIR logged still counts')
  assert.deepEqual(W(s[2]), [70, 70, 70], 'Week 3 does not add load to a carry')
})

test('p7 · Assisted pull-up: progress means less assistance', () => {
  const s = simulate({ level: LEVEL.Build, day: DAY.Pull, lift: 0, name: 'Assisted pull-up', weeks: [pass(50, 10), pass(50, 11), pass(45, 10)] })
  assert.equal(s[0].name, 'Assisted pull-up')
  assert.deepEqual(W(s[2]), [45, 45, 45])
})

test('p2 · Experienced option: keep the same weekly RIR target across sessions in a week', () => {
  const s = simulate({ level: LEVEL.Build, day: DAY.Push, weeks: [
    { log: pass(100, 10), gap: 3 }, { log: pass(100, 10), gap: 4 }, pass(100, 11),
  ] })
  assert.deepEqual(s.map((x) => [x.week, x.effort]), [[1, 3], [1, 3], [2, 2]])
})

// DECIDED Dec 18, 2026 (Johnny, on Jerry's call): look back up to four weeks for the last session of the
// same day and level and resume from it. More than four weeks away starts a new block at Week 1 with the
// last successful weights. The prototype only reads the previous Monday-Sunday week, so these two stay
// todo against it; the web engine must pass them.
test('p10 · After time off, resume and repeat the interrupted step; do not make up missed volume', {
  todo: 'prototype restarts at Week 1 with no weights after a missed week',
}, () => {
  const s = simulate({ level: LEVEL.Build, day: DAY.Push, weeks: [pass(100, 10), pass(100, 11), { skip: true }, pass(105, 10)] })
  const back = s[2]
  assert.notEqual(W(back)[0], null, 'the plan should still know the member\u2019s working weight after a missed week')
  assert.equal(back.week, 3, 'it should pick up at the interrupted step, Week 3')
})

test('p10 · More than four weeks away: new block at Week 1, 3 RIR, last successful weights', {
  todo: 'prototype restarts with blank weights',
}, () => {
  const s = simulate({ level: LEVEL.Build, day: DAY.Push, weeks: [
    pass(100, 10), pass(100, 11), pass(105, 10), pass(105, 11),
    { skip: true }, { skip: true }, { skip: true }, { skip: true }, { skip: true },
    pass(105, 10),
  ] })
  const back = s[4]
  assert.equal(back.week, 1)
  assert.equal(back.effort, 3)
  assert.deepEqual(W(back), [105, 105, 105], 'never blank, never an increase on the way back')
})
