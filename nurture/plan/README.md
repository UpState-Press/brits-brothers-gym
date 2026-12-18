# UpState training plan nurture (GHL)

Four emails that go to people who download the training plan. UpState runs this nurture,
not Olly. Olly still gets his Formspree copy of every download. Same model as the macro
nurture: see `nurture/macro/README.md` for the paste steps and the Quick compose warning.

## Status

Drafted Dec 18, 2026. **Not in GHL yet.** The workflow below does not exist until a human
builds it and pastes the four bodies. Until then, downloads from production are tagged in GHL
and nothing is sent.

## How it is wired

1. A visitor fills in the gate on `/training-plan`.
2. `src/app/components/ToolGate.tsx` posts to Formspree (Olly) and to `/api/plan-lead` (us).
3. `api/plan-lead.js` upserts the contact in the Brits GHL sub-account
   (location `vmfZgRdAoZXbZA38iuln`) with source `Website: Training Plan`, then adds the tags
   `training-plan`, `upstate-nurture`, `email-consent`.
4. GHL workflow **UpState | Training Plan Nurture** (to build) fires on the `training-plan` tag:
   Email 1 (day 0) > wait 2 days > Email 2 > wait 3 > Email 3 > wait 4 > Email 4.
   From "Brit's Brothers Gym" <info@britsbrothersgym.com>. Stop on response on.
5. Evaluation links carry `utm_source=upstate&utm_campaign=plan-nurture&utm_content=emailN`.
   The `upstate-nurture` tag also credits a later evaluation request to UpState
   (`api/eval-lead.js`), so the existing workflow **UpState | Nurture lead booked evaluation**
   takes it from there.

The PDF link in the emails points at `/downloads/brits-brothers-training-plan.pdf`, which
`npm run build:plan-pdf` builds from `content/training-plan/plan.html`.

## Files

| File | What it is |
|---|---|
| `build.py` | Generates all four emails. Edit copy here. Reads phone and address from `brand/brand.json`. |
| `manifest.json` | Generated. Subject, preheader and send day per email. |
| `dist/emailN.body.html` | Generated. The exact HTML to paste into the GHL workflow. |
| `dist/emailN.html` | Generated. Full standalone version for testing in a browser. |
| `preview/` | Generated, not committed. Sample values filled in. |
| `ghl-live.json` | Create it the first time the bodies are pasted, same format as the macro one. |
