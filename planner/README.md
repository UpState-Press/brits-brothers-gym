# Brits planner (Phase 2 groundwork)

The training plan PDF (`content/training-plan/plan.html`) is the spec. This folder holds the
prototype app and the tests that hold it to that spec.

| Path | What it is |
|---|---|
| `prototype/` | Josiah's Brits Strength Planner exactly as he sent it (Slack, Dec 17, 2026). One-computer Node server, SQLite, Excel report. Do not edit: it is the reference. |
| `spec/engine.mjs` | Loads the progression functions straight out of `prototype/Brits-Workout.html` (no copy, no rewrite) and simulates weeks of logged workouts the way the app saves them. |
| `spec/progression.test.mjs` | One test per PDF rule, each naming its page. |

Run with `npm run test:planner` (Node's built-in test runner, no dependencies).

## Results, Dec 18, 2026

19 of 20 rules pass against the prototype unchanged, including the PDF's Cybex example
(100x10, 100x11, 105x10, 105x11 at 3, 2, 3, 2 RIR).

One known gap, marked `todo`: after a missed calendar week the prototype finds no history and
restarts at Week 1 with blank weights. The PDF (page 10) says to resume and repeat the
interrupted step. Josiah decides the rule; then the web version implements it and the test
loses its `todo`.

## Next

When the planner is rebuilt for the web, the new engine must pass this same suite. Point
`engine.mjs` at the new module instead of the prototype and the tests stay as they are.
