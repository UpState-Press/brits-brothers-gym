# Brits Brothers Training Plan (PDF source)

`plan.html` is the source of `public/downloads/brits-brothers-training-plan.pdf`, the download
behind the email gate on `/training-plan`.

- **Content:** Josiah's "Brits Brothers Training Plan" (Brits_Brothers_Built_Different_PPL.docx,
  sent Dec 10, 2026). Wording kept; en and em dashes swapped for hyphens per the copy rules.
- **Brand:** colors, fonts, phone and address are read from `brand/brand.json` when the page
  renders. Dark header with the torn-edge texture under it, light content, dark footer with the
  splatter texture over it. Both textures come from the brand imagery library in `src/assets/`.
- **Page numbers** and every "page N" reference fill in at render time, so a section can run
  onto a second page without breaking the contents list.
- **Site links** carry `utm_source=upstate&utm_medium=pdf&utm_campaign=training-plan`, so an
  evaluation booked from the PDF is credited to UpState.

## Build

```bash
npm run build:plan-pdf
```

Needs network (Adobe Fonts kit flu3mly and Google Fonts). Fails, and writes nothing, if
brand.json or the brand fonts do not load, or if any page's content runs past its page. Fix the
copy or split the page into two `<section class="page">` blocks. Do not shrink the type.
Commit the rebuilt PDF with the source change.

## Figures

`figures/curl-up.png`, `side-plank-knees.png` and `bird-dog.png` were generated on Dec 18, 2026
with OpenAI `gpt-image-2.5-flare` (prompts in the `.json` sidecars, generator in
`/home/upstate/scripts/brits-imagegen/` on the droplet), checked against Josiah's cues, trimmed
and palette-reduced. Reviewed against Josiah's cues and approved Dec 18, 2026 (Johnny, on
Jerry's call).

## Decisions

- Dec 18, 2026: the free day pass page from Josiah's draft is out. The site sells day passes,
  and the front desk would have to honor a free one. If Olly approves the offer, restore the page
  from git history (commit 44a7789e) and its contents link, then rebuild.
- Dec 18, 2026: page 10 adds the long-gap rule the planner uses: more than four weeks away
  starts a new block at Week 1 with the last successful weights.
