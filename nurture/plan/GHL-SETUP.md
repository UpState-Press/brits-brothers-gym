# Build the training plan nurture in GHL (runbook for Duncan's Johnny)

Written Dec 18, 2026 by Johnny on Jerry's ask. Everything outside GHL is done. This is only the
GHL part plus the ship step. Work in the **Brits Brothers** sub-account, location
`vmfZgRdAoZXbZA38iuln`. Read `johnny5-ghl-platform-reference` (Monday doc 18425492456) before
building, as the boot index requires.

## What this is

People who download the training plan at `/training-plan` are tagged in GHL by
`api/plan-lead.js` with `training-plan`, `upstate-nurture` and `email-consent`, source
`Website: Training Plan`. The tag `training-plan` starts a four-email nurture from
info@britsbrothersgym.com. Nothing sends today because the workflow does not exist yet, and the
page is not live until the `training-plan` branch is merged.

Repo: GitHub `UpState-Press/brits-brothers-gym`, branch `training-plan`.
On the droplet: `/home/upstate/clients/brits-training-plan` (a worktree on that branch).

## Rules

- Do not touch the macro nurture emails or any workflow not named below.
- Paste emails with **Quick compose** and the `</>` source button. Never "Select existing
  template": on Oct 30 a template picked that way did not save and the first live send went out blank.
- Do not add an unsubscribe line. GHL adds its own.
- Ship (the merge to main) stays with Duncan or Jerry.

## 1. Get the four emails

```bash
cd /home/upstate/clients/brits-training-plan
git pull -q
cat nurture/plan/manifest.json
ls nurture/plan/dist/
```

`manifest.json` has the name, subject, preheader and send day for each email.
`dist/emailN.body.html` is the exact HTML to paste. `dist/emailN.html` opens in a browser to
preview. If the copy needs changing, edit `nurture/plan/build.py`, run
`python3 nurture/plan/build.py`, and commit `dist/` before pasting.

| # | Action name | Subject | Preview text | Then wait |
|---|---|---|---|---|
| 1 | Email 1: Your plan | Your Brits training plan | Your Push, Pull and Legs plan, plus where to start. | 2 days |
| 2 | Email 2: Reps in reserve | What 3 reps in reserve feels like | The plan runs on effort, not max weight. Here is how to judge it. | 3 days |
| 3 | Email 3: The four-week block | Week 2: same weight, one more rep | How the four-week block works, and when to add weight. | 4 days |
| 4 | Email 4: Free evaluation | Get your setup checked, on us | A free 30 minute evaluation at the gym. No cost, no contract. | end |

## 2. Create the workflow

Automation > Workflows > Create workflow > Start from scratch.

- **Name:** `UpState | Training Plan Nurture`
- **Trigger:** Contact Tag, filter Tag Added = `training-plan`
- **Settings:** Allow re-entry **off**. Stop on response **on**. Timezone: account.
- **Each email action:** From name `Brit's Brothers Gym`, from email `info@britsbrothersgym.com`,
  subject and preview text from the table, then Quick compose > `</>` > select all > paste the
  matching `dist/emailN.body.html` > Save > Save action.
- **Waits:** 2 days after Email 1, 3 days after Email 2, 4 days after Email 3.

Same shape as `UpState | Macro Calculator Nurture` (one email fewer). Copy its sender settings.

## 3. Stop it when someone books

Open `UpState | Nurture lead booked evaluation` (trigger: tag `upstate-sourced`). In its first
action, **Stop nurture** (Remove from workflow), add `UpState | Training Plan Nurture` to the
workflows it already removes (macro nurture, Fast Five, long term nurture). Save. Nothing else in
that workflow changes.

## 4. Test in GHL, then publish

1. Publish `UpState | Training Plan Nurture`.
2. Create a contact `Plan Test`, email `duncan+plantest1@upstate.press`, tag `internal-test`.
3. Add the tag `training-plan`. Email 1 should arrive within a few minutes from
   info@britsbrothersgym.com. Check the Download button opens the PDF and the evaluation button
   opens `/consultation`. (Until the merge, the PDF link 404s on the live site; check it on
   https://brits-brothers-gym-git-training-plan-up-state.vercel.app/downloads/brits-brothers-training-plan.pdf)
4. Remove the test contact from the workflow.

Use a new `+plantestN` address for each test: the workflow does not re-enter a contact.

## 5. Record what is live

```bash
cd /home/upstate/clients/brits-training-plan
python3 nurture/plan/mark-synced.py "Duncan"
git add nurture/plan/ghl-live.json
git commit -m "Plan nurture emails pasted into GHL"
git push
```

## 6. Ship and test on the live site (Duncan or Jerry)

Merge `training-plan` into `main` on GitHub. Vercel deploys main to britsbrothersgym.com. Then:

```bash
curl -s -X POST https://www.britsbrothersgym.com/api/plan-lead \
  -H "Content-Type: application/json" \
  -H "Origin: https://www.britsbrothersgym.com" \
  -d '{"name":"Plan Test","email":"duncan+plantest2@upstate.press","consent":true}'
```

Expect `{"ok":true,"new":true}`. In GHL the contact should have the tags `training-plan`,
`upstate-nurture`, `email-consent` and source `Website: Training Plan`, and Email 1 should arrive.
Tag it `internal-test` and remove it from the workflow. Posting to the API directly skips
Formspree, so Olly gets no test email.

## Two things found while writing this (read only, nothing changed)

- `UpState | Macro Calculator Nurture` has Stop on response **off** in GHL. Its README says on.
  Your call whether to switch it on.
- From earlier today: `1. New Lead -> Fast Five Follow-Up` starts on `new-lead`, but evaluation
  requests are tagged `eval-requested`, and the `booking_link` custom value
  (`.../widget/bookings/free-evaluation-A66ff`) returns 404. The working link is
  `https://links.britsbrothersgym.com/widget/bookings/free-evaluation-a66`.
