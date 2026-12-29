# Hallmark record

Written by the author of the design (an AI coding assistant working for the owner in this repository). Nobody independent of the author has reviewed the design, and no person has tested it by hand. Where a model in a fresh context read the frames, the text says so; that is not an independent human review.

The system is locked by [`../../DESIGN.md`](../../DESIGN.md), so no theme was dealt and no new system was made for the site. The detector ran only in CI, with the pinned tool of `checks/`.

## Picks for the site

| | |
|---|---|
| Shape | A site of read pages: a head, one sentence and its actions, then one ledger for each thing the page says. Three pages are tools: the home page, the playground, the verifier |
| Theme | Custom, by `DESIGN.md`: two inks, one copper accent, Onest and Sometype Mono, hairlines, no cards, shadows or badges |
| Chrome | Masthead with a wordmark, four links, search, a menu of every page, language and theme. Footer with the wordmark over the legal links |
| Hero | Home: the head and two actions on five columns, the seal on seven. Every other page: a head, one sentence, its actions |
| Signature | The seal that changes with who is looking, and a receipt that changes when the fee is raised after approval |
| Material | Real: the repository, the licence, the specification's own terms. Built: the playground's four fictional deals and the verifier's signed sample files. Absent: customers, partners, quotes, measured results, releases |

## Gates, run by run

| Run | Floor findings | Reflex findings | Gates |
|---|---|---|---|
| [52473644486](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52473644486) | 157 | 113 | 58, 34, 26a; 77, 49b |
| [52477961251](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52477961251) | 24 | 17 | 58; 77, 49b |
| [52481724212](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52481724212) | 0 | 15 | 49b on two pairs |
| [52486999356](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52486999356) | 0 | 0 | none |

No gate is waived for D02 or D03. The findings and their fixes are F-03 to F-07 in [`audit.md`](audit.md).

## Warnings, answered

The detector's warnings do not block. In this run D02 and D03 have: gate 77 × 68, gate 58 × 66, gate F20 × 7, gate F19 × 7, gate F17 × 1.

| Gate | What it says | Answer |
|---|---|---|
| 77 | A page has two sections or none, hero and footer included | True of the states that are one message by design: a 404, an offline page, an open menu, a legal text that is not available. Left as they are |
| 58 | 81 to 95 words on one screen | Under the floor of 95. The dense screens are tables of the catalogue and the reference; C-05 and C-10 in [`critique.md`](critique.md) are the open questions about them |
| F20 | The hero's actions leave one alone on the last row | Intended: two buttons, and the trial link on its own line below |
| F17 | In `D03-COMPATIBILITY/matrix` the limit "Proof expired 1 Dec 2026" is squeezed to 121 px over four lines | True. It is the cost of keeping a row's name on one line in a table that has two thirds of the page. Open as C-10 in [`critique.md`](critique.md) |
| F19 | Four font weights in use | The system's four weights (300 display, 400 text, 500 labels, 600 emphasis). A choice of `DESIGN.md` |

## Twins

`D02-HOME/default`, `D02-HOME/two-paths` and `D02-HOME/reduced-motion` are one frame and are declared so in `checks/coverage.json`. The first two describe the same first screen; CI captures every frame with reduced motion, so the third cannot differ in a still. The duplicate check still fires on every other pair.

## Review in a fresh context

One read of 49 frames of run [52481724212](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52481724212) by a model that had not seen the work. It returned 19 findings: four P1, ten P2, five P3. Five were fixed in `7c0f5e2`, the rest are open in [`critique.md`](critique.md) as C-05 to C-20. The fixes were not read again by a fresh reviewer. This is not a review by a person and not an independent one.
