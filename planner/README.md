# Brits planner (Phase 2 groundwork)

The training plan PDF (`content/training-plan/plan.html`) is the spec. This folder holds the
prototype app and the tests that hold it to that spec.

| Path | What it is |
|---|---|
| `prototype/` | Josiah's Brits Strength Planner exactly as he sent it (Slack, Dec 17, 2026). One-computer Node server, SQLite, Excel report. Do not edit: it is the reference. |
| `spec/engine.mjs` | Loads the progression functions straight out of `prototype/Brits-Workout.html` (no copy, no rewrite) and simulates weeks of logged workouts the way the app saves them. |
| `spec/progression.test.mjs` | One test per PDF rule, each naming its page. |
| `demo/build-demo.mjs` | Builds `public/planner-demo/index.html`: the prototype running with no server, for showing. Profiles stay in the visitor's browser. Demo Member (PIN 123456) has two weeks of Build history made by the prototype's own code. `npm run build:planner-demo`. |

Run with `npm run test:planner` (Node's built-in test runner, no dependencies).

## Results, Dec 18, 2026

19 of 20 rules pass against the prototype unchanged, including the PDF's Cybex example
(100x10, 100x11, 105x10, 105x11 at 3, 2, 3, 2 RIR).

One gap, now decided (below) and marked `todo` against the prototype: after a missed calendar
week the prototype finds no history and restarts at Week 1 with blank weights.

## Decisions (Dec 18, 2026, Johnny on Jerry's call)

1. **Missed weeks.** Look back up to four weeks for the last session of the same day and level,
   and carry on from it: passed means the next step, missed means repeat the step. More than four
   weeks away starts a new block at Week 1, 3 RIR, at the last successful weights. Never blank,
   never an increase on the way back. The PDF says the same (page 10). Two tests cover it.
2. **Where it lives.** `/planner` on britsbrothersgym.com, inside the existing React site,
   built for phones first. No separate app to install.
3. **Sign-in.** Email sign-in link, not name plus PIN. Name plus PIN is fine on one front-desk
   computer; on the open web names collide and short PINs get guessed.
4. **Data.** One Supabase project for the Brits planner: auth plus Postgres, with row-level
   security so a member only ever reads their own log. Tables: members, workouts, sets. No health
   questions and no injury fields; the plan tells people to talk to a trainer instead.
5. **Engine.** One TypeScript module ported from the prototype's functions. It must pass this
   suite before it ships. The program (exercises, sets, rep ranges by level and day) moves into
   one data file that the app reads; a test will check the PDF tables against it so they cannot
   drift apart.
6. **Lead tracking.** Signing up adds the GHL tags `planner` and `upstate-nurture` (so a later
   evaluation is credited to UpState). Three logged workouts adds `planner-active`; ten quiet days
   adds `planner-quiet`. Same production-only token pattern as the other lead functions.
7. **Cut from the first version.** The Excel report (Olly's staff view comes later, from the
   same data), the goal planner. **Kept:** the one-rep-max calculator, because it is small.
8. **Kept from the prototype as is.** Pounds, dumbbells logged per hand, 0 for bodyweight,
   assistance logged in pounds, a 5 lb default increase the member can change per lift.

## Next

When the planner is rebuilt for the web, the new engine must pass this same suite. Point
`engine.mjs` at the new module instead of the prototype and the tests stay as they are.
