---
version: 1
slug: "design-preview-src-concepts"
primary_target: "design/preview/src/concepts"
related_targets: []
---

# Concept comparison: home and transaction approval

Scope: three visual directions for PactLatch on one shared scene (brief 1.4, "Визуальная концепция"). Two surfaces per direction: the public home page (Persuade) and the approval of a changed flight offer (Operate). Compared at 390 and 1280 px, light and dark, EN, RU and LV, on identical fixture data in `design/preview/src/concepts/shared/`.

Audience and job: a person who delegated a purchase decides again after a fee rose from 199.00 to 206.00 EUR; a visitor understands the product within a minute. Proof: the simulated operation itself. Constraints: PRODUCT.md, WCAG 2.2 AA, no Tailwind or shadcn/ui, synthetic data, Simulation mark.

Open decision: the owner chooses between A, B and C. Nothing below is accepted design. DESIGN.md is written only after that choice.

## Direction contract

### A · Receipt

- **THESIS:** The approval is the receipt, started early: one slip that begins as an offer and ends, stamped, as the record. Refuses the approval dialog built from summary cards.
- **OWN-WORLD:** A carbonless multi-part form. White top copy over a canary and a pink copy, carbon-violet ink for everything filled in, printed form rules and labels, a text stamp for outcomes. Dark theme is the carbon sheet: violet-black ground, pale impressions. Podkova for titles, Golos Text for reading, Martian Mono for figures and identifiers.
- **STORY:** The visitor reads a total, sees which line it comes from and where that line was read, and decides at the foot of the same slip.
- **FIRST VIEWPORT:** The promise set as the form's printed title on the canary sheet, with the live slip of the simulated flight lying over it; both entry actions sit beside the title; raising the fee rewrites one line on the slip between two latched brackets.
- **FORM:** seed: none (pinned) "Бумажная поверхность, чернильная типографика, общая строка условий между двумя сцепленными скобками".
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

### B · Version comparison

- **THESIS:** A changed offer is a second edition of the same terms, so the page sets both editions in type and makes the difference the loudest thing on it. Refuses the single summary with a small "updated" badge.
- **OWN-WORLD:** Black and white, Sofia Sans from extra-condensed black to regular, numerals at display size, hairline column rules, one orange used only as the field behind what changed. No rounded cards, no shadows. JetBrains Mono for identifiers.
- **STORY:** The visitor sees two totals as a pair, reads exactly which field moved and by how much, and can tell at once that every other field is the same.
- **FIRST VIEWPORT:** The promise in extra-condensed black across the page; directly under it the two editions as paired fields, Agreed 199.00 and Now 206.00, the changed one on orange with its difference; entry actions on the baseline of the pair.
- **FORM:** seed: none (pinned) "Выразительная типографика, парные поля, явное выделение изменившихся условий".
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

### C · Read-back

- **THESIS:** The page restates what the person agreed to as one sentence, and each observed fact hangs off the words it concerns, joined by a ruled line; a fact that no longer agrees breaks its line. Refuses line items and tables altogether.
- **OWN-WORLD:** A stage manager's prompt copy: the text in one voice (Literata), the cues in another (Onest) in a margin, lines ruled from the exact words to their cues, square cue lamps with written labels. Periwinkle page and navy ink; dark theme is backstage blue. Lamp red means held for you, lamp green means agrees; both always carry words.
- **STORY:** The visitor reads one sentence, sees which phrase no longer holds and what was observed instead, and answers.
- **FIRST VIEWPORT:** The promise as the heading, then at once the agreed sentence of the simulated flight at reading size with its cue margin; entry actions under the heading; raising the fee breaks the line from the total and redraws it to the new fact.
- **FORM:** candidate 7 of 7 by resonance (transit line diagram, checklist read-back, chart course and fix, flight progress strips, go and no-go gauge, two-stave score, prompt book cue calling); seed:32e34a8eeef0b490.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

Raises taken from the dealt challengers, all declined on product clarity:

- From the centre-rail reference setting: the lines in C are ruled from live layout boxes at one device pixel and solved again on resize, never drawn as fixed decoration.
- From the orizuru fold sequence: a superseded value stays legible in all three directions, struck and never removed.
- From the Łowicz papercut: depth comes from overlap of flat sheets only (A); no shading or blur anywhere.
- From the night six-pack: each of the four answers (operation, fact check, delivery, effect) owns one fixed place and order on every surface.
