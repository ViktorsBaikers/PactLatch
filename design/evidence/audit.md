# Design audit

Written by the author of the design (an AI coding assistant working for the owner in this repository). Nobody independent of the author has reviewed the design, and no person has tested it by hand. Where a model in a fresh context read the frames, the text says so; that is not an independent human review.

What the automated checks cover, what they found and what they cannot see. Source: CI run [52486999356](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52486999356) on commit `7c0f5e2`. Evidence for a finding is the result file `results/{pair}.json` in the artifact `design-report` of the run named.

## What ran

| Check | Covers | Result in this run |
|---|---|---|
| Preview build | Every state page builds; an internal link to a state that has no page stops the build | Passed |
| Frames | Each applicable state of D02 and D03 at 5 widths, 2 themes, 3 languages | 4470 frames, 4553 of 4553 expected across the whole preview |
| axe (WCAG 2.2 A and AA rules) on every frame | Names, roles, contrast, target size, landmarks, language | 0 frames with a finding |
| Hallmark detector on the rendered EN page, first screen and whole page | The floor and the reflex gates | 0 floor findings, 0 reflex findings |
| Console and network | An error in the console, a request that leaves the preview | None reported |
| Duplicate frames | One page standing in for another | None outside the declared twins |
| Initial JS of the home page | Budget 153,600 bytes gzip | 101,120 bytes |
| Inventory against the run | A status that says more than the run shows | 0 violations |

Not verified in this run: none.

## Findings

| ID | P | Pair | Seen | Evidence | Why it matters | Fix | Rechecked |
|---|---|---|---|---|---|---|---|
| F-01 | P1 | Every pair of D02 and D03 | axe `label-content-name-mismatch`: the language list was named "Language: English" and showed "EN"; the Latvian theme button's name did not contain its text | 52473644486, 4,344 frames | Voice control cannot address a control by the text it shows | `10164de`: the name is the visible text with a hidden prefix | 52477961251: gone |
| F-02 | P1 | `D02-SHELL/skip-link` | axe `target-size`: the shown skip link half covered the wordmark, leaving a target under 24 px | 52473644486 (18 frames), 52481724212 (6 frames) | A target nobody can hit | `10164de`, `c48faee`, `b8925a8`: the link is as tall as a target and lies exactly over the wordmark at every width | [52486999356](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52486999356): gone |
| F-03 | P1 | 39 pairs of D03 and `D03-VERIFY/*`, `D03-COMPATIBILITY/live-verified` | Gate 34: at 375 px the docs version list ran 74 px off the left edge, the file input 3 px off the right, one long head off the screen | 52473644486 | Sideways scroll on a phone | `10164de` | 52477961251: gone |
| F-04 | P1 | 14 pairs of `D02-PLAYGROUND` | Gate 26a: focus on a radio or a switch was drawn on a part the detector, and a low-vision user at a glance, does not take for the control | 52473644486 | Keyboard focus must be visible | `10164de`: the ring is around the whole label | 52477961251: gone |
| F-05 | P2 | 33 pages of D02 and D03 | Gate 58: 96 to 131 words on one screen | 52473644486; 12 pairs in 52477961251 | Dense pages are not read | `10164de`, `c48faee`: shorter notes, units in table heads, rows further apart, fewer repeated lines | 52481724212: gone |
| F-06 | P2 | 38 pairs | Gate 77: a section narrower than 72% of the page or with no mass | 52473644486; 2 pairs in 52477961251 | Sections that look unfinished | `10164de`, `c48faee`: a fact list owns its first and last rule; the home receipt fills its column; more rows while loading | 52481724212: gone |
| F-07 | P2 | `D03-COMPATIBILITY/matrix`, `D03-QUICKSTART/routes`, 7 more in the first run | Gate 49b: a link that is the whole content of its cell wrapped to two or three lines | 52473644486, 52481724212 | A row's name is hard to scan | `10164de`, `c48faee`, `b8925a8` | [52486999356](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52486999356): gone |

## By group

| Group | Checked | Skipped |
|---|---|---|
| D01 · Approval and receipt | Nothing: 167 of 167 states pending | Everything |
| D02 · Public site and demo | 74 of 74 states verified by the checks above | Keyboard, screen reader, zoom, motion, copy quality; behaviour after input beyond what a still frame of a state shows |
| D03 · Documentation, catalogue and verification | 75 of 75 states verified by the checks above | The same; and the verifier with a file chosen by a person |
| D04 · Sign-in and cabinet | Nothing: 135 of 135 states pending | Everything |
| D05 · Developer and administrator | Nothing: 269 of 269 states pending | Everything |
| D06 · Operations, support and cloud | Nothing: 273 of 273 states pending | Everything |
| D07 · Embedding and CMS | Nothing: 916 of 916 states pending | Everything |
| D08 · Notifications, export and terminal | Nothing: 155 of 155 states pending | Everything |
| D09 · Registry and registration wizard | Nothing: 70 of 70 states pending | Everything |
| D10 · Passport, publisher and instances | Nothing: 94 of 94 states pending | Everything |
| D11 · Registration at a service and sign-in | Nothing: 83 of 83 states pending | Everything |
| D12 · Permissions and delegation | Nothing: 54 of 54 states pending | Everything |
| D13 · Access center and history | Nothing: 67 of 67 states pending | Everything |
| D14 · Trust, reputation and appeals | Nothing: 79 of 79 states pending | Everything |
| D15 · Organizations and federation | Nothing: 68 of 68 states pending | Everything |
| D16 · Integration for the service owner | Nothing: 62 of 62 states pending | Everything |

## Accessibility

Covered by axe on every frame: names and roles, contrast in both themes, target size, landmarks, the page language and the language of an English passage inside a translated page. Not covered, and not done by a person: keyboard order, focus return from the menu, the search and the lists, screen reader output, 200% zoom, text spacing, reduced motion beyond the capture's own setting, captions. An automated report does not replace these.

## Search engines, navigation, languages

Each state page carries a title, a description, a canonical address, `hreflang` alternates for EN, RU, LV and `x-default`, Open Graph and card tags, and a link to the release feed. `sitemap.xml` lists the drawn pages. `robots.txt` disallows everything, because this is a prototype on a placeholder address. None of this is checked by a tool; the build only proves the pages and the files exist.

## Performance

The home page's initial JS is 101,120 bytes gzip against a budget of 153,600. This is a measurement of the prototype in CI, not of the product, and no other page has a budget. The benchmark pages of D03 show a method and a computed demonstration series; no measured result exists.
