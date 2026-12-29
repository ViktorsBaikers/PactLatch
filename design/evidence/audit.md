# Design audit

Written by the author of the design (an AI coding assistant working for the owner in this repository). Nobody independent of the author has reviewed the design, and no person has tested it by hand. Where a model in a fresh context read the frames, the text says so; that is not an independent human review.

What the automated checks cover, what they found and what they cannot see. Source: CI run [52564847014](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52564847014) on commit `a6ca9b0`. Evidence for a finding is the result file `results/{pair}.json` in the artifact `design-report` of the run named.

## What ran

| Check | Covers | Result in this run |
|---|---|---|
| Preview build | Every state page builds; an internal link to a state that has no page stops the build. For D01, D04, D08, D09, D10 and D11 the build also stops when a state draws a transition the inventory does not give it or leaves one out, and when a state of D01 or D08 whose outcome is not known (`indeterminate`, `unknown`, `pending-verification`, `investigating`, `sent-unknown`, `revoked-after-send`) carries the ring of a fact that holds in its head or the words "Done" or "Facts match" as a status | Passed: 581 transitions of 704 states match; no unknown outcome is drawn as a done one by that rule |
| Frames | Each applicable state of D01 to D04 and D08 to D11 in its matrix: a screen at 5 widths, 2 themes, 3 languages; an email as HTML and as plain text at 320 and 600 px; a printed page on A4 and Letter under print media; terminal output at 80 and 120 columns with and without colour; an agent message; each in 3 languages | 23,748 frames, 23,831 of 23,831 expected across the whole preview |
| axe (WCAG 2.2 A and AA rules) on every frame | Names, roles, contrast, target size, landmarks, language | 0 frames with a finding |
| Hallmark detector on the rendered EN page, first screen and whole page; the work screens are read with the scope for app screens. It reads the `web` and `host` matrices only: the emails, printed pages, terminal output and agent messages of D08 (102 states) are outside it | The floor and the reflex gates | 0 floor findings, 0 reflex findings |
| Console and network | An error in the console, a request that leaves the preview | None reported |
| Duplicate frames | One page standing in for another | None outside the declared twins |
| Initial JS of the home page | Budget 153,600 bytes gzip | 101,120 bytes |
| Inventory against the run | A status that says more than the run shows | 0 violations |
| Time of a capture job | Budget 1,440 s, 80% of the 30-minute limit | No job over the budget in this run. One of 16 jobs took 1,554 s in run 52523980514 and was reported as a gap |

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
| F-08 | P1 | `D02-SHELL/skip-link` | axe `target-size` on 6 frames at 320 px. One route builds every state, so each page carries the stylesheet of the site and of the work screens; an unscoped rule of the second wrapped the site's masthead | 52509169216 | A regression of F-02 on a page this work did not touch | `832c8a5`: every rule of the work screens is scoped to a class only they have | 52513684852: gone |
| F-09 | P2 | `D02-HOME/what-the-site-sees`, `D04-DEVICES/*`, `D10-PUBLISHERS/*`, `D04-ONBOARD/trial-running`, `D11-REGISTER/submitting` (12 pairs) | Gates 49a and 49b: a link or a button that wrapped to two lines, at 320 px or in a table cell | 52513684852 | A row is hard to scan; a button reads as two | `2a3d50d`: shorter labels, links in a table kept on one line | [52519826747](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52519826747): gone |
| F-10 | P1 | `D11-EMBED/narrow` | Gates 49a and 39b: both buttons wrapped and stood 63 px high in the narrow column | 52513684852 | The one thing a service shows of PactLatch | `2a3d50d`: shorter labels in RU and LV, the mark before the label, the narrowest column set at 288 px | [52519826747](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52519826747): gone |
| F-11 | P2 | `D11-EMBED/narrow` | Duplicate frame: at 320 px the narrow column is as wide as the page, so the state equalled `D11-EMBED/both` | 52519826747, 6 frames | One page standing in for another | `6d9a395`: the state says how wide the column is | [52523980514](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52523980514): gone |
| F-12 | P1 | Every pair of D02 and D03 | The printed page of D08 used the class `sheet`, which is the site's menu and search overlay. One route builds every state, so the rule reached the site: gate 58 on 108 pairs, 1,129 duplicate frames in `D02-SHELL` and D03, axe `scrollable-region-focusable` on 26 frames of `D08-PRINT` | 52540558141 | A rule of one surface redrew another: the second time after F-08 | `d97179a`: the printed page has its own class, `leaf`; the rules for a receipt's parts name the frame they belong to | [52549255193](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52549255193), gone |
| F-13 | P2 | `D08-LIVE-NOTICE/loading`, `D08-LIVE-NOTICE/error` | Duplicate frames: the screen was titled "Home" like `D04-HOME`, so its derived loading and error pages equalled that screen's, 60 frames | 52540558141 | One page standing in for another | `d97179a`: the screen has its own title and its own noun | [52549255193](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52549255193), gone |
| F-14 | P2 | `D01-RESULT/executing`, `D01-RESULT/indeterminate`, `D01-RESULT/pending-verification` | Gate 49b: an event link under "What the system does next" wrapped to two lines at 320 px | 52540558141 | A link read as two | `d97179a`: every event of D01 is said in 32 characters or fewer | [52549255193](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52549255193), gone |
| F-15 | P1 | `D08-LIVE-NOTICE/offline` | axe `target-size` at 320 px in Russian: the notice stuck to the foot of the window and covered the "Retry" link of the offline message | 52549255193, 52557040466 (2 frames each) | A notice that covers a control | `23f8ccd` made the link taller and did not help; `a6ca9b0`: in the preview the notice stands in the flow of the page | [52564847014](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52564847014), gone |
| F-07 | P2 | `D03-COMPATIBILITY/matrix`, `D03-QUICKSTART/routes`, 7 more in the first run | Gate 49b: a link that is the whole content of its cell wrapped to two or three lines | 52473644486, 52481724212 | A row's name is hard to scan | `10164de`, `c48faee`, `b8925a8` | [52486999356](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52486999356): gone |

## By group

| Group | Checked | Skipped |
|---|---|---|
| D01 · Approval and receipt | 167 of 167 states verified by the checks above; every transition matched against the inventory by the build; the rule for an unknown outcome held | Keyboard, focus when a revision arrives or a confirmation opens, screen reader, zoom; anything after real input; whether a decision can be taken by a person from end to end; copy quality in RU and LV; the agreement of a fact between pages, which only a reader checked |
| D02 · Public site and demo | 74 of 74 states verified by the checks above | Keyboard, screen reader, zoom, motion, copy quality; behaviour after input beyond what a still frame of a state shows |
| D03 · Documentation, catalogue and verification | 75 of 75 states verified by the checks above | The same; and the verifier with a file chosen by a person |
| D04 · Sign-in and cabinet | 135 of 135 states verified by the checks above; every transition matched against the inventory by the build | Keyboard, focus in a confirmation, screen reader, zoom; anything after real input; whether the path can be walked by a person; copy quality in RU and LV |
| D05 · Developer and administrator | Nothing: 269 of 269 states pending | Everything |
| D06 · Operations, support and cloud | Nothing: 273 of 273 states pending | Everything |
| D07 · Embedding and CMS | Nothing: 916 of 916 states pending | Everything |
| D08 · Notifications, export and terminal | 155 of 155 states verified: axe, overflow, language, console and network on every frame of every channel; the Hallmark detector on the 53 states that are screens | The Hallmark detector on the 102 states that are not screens; an email in a real mail program; a page on paper; a real terminal; a real agent client; whether a file a person downloads verifies; keyboard, screen reader, zoom; copy quality in RU and LV |
| D09 · Registry and registration wizard | 70 of 70 states verified by the checks above; every transition matched against the inventory by the build | Keyboard, focus in a confirmation, screen reader, zoom; anything after real input; whether the path can be walked by a person; copy quality in RU and LV |
| D10 · Passport, publisher and instances | 94 of 94 states verified by the checks above; every transition matched against the inventory by the build | Keyboard, focus in a confirmation, screen reader, zoom; anything after real input; whether the path can be walked by a person; copy quality in RU and LV |
| D11 · Registration at a service and sign-in | 83 of 83 states verified by the checks above; every transition matched against the inventory by the build | Keyboard, focus in a confirmation, screen reader, zoom; anything after real input; whether the path can be walked by a person; copy quality in RU and LV |
| D12 · Permissions and delegation | Nothing: 54 of 54 states pending | Everything |
| D13 · Access center and history | Nothing: 67 of 67 states pending | Everything |
| D14 · Trust, reputation and appeals | Nothing: 79 of 79 states pending | Everything |
| D15 · Organizations and federation | Nothing: 68 of 68 states pending | Everything |
| D16 · Integration for the service owner | Nothing: 62 of 62 states pending | Everything |

## Accessibility

Covered by axe on every frame: names and roles, contrast in both themes, target size, landmarks, the page language and the language of an English passage inside a translated page. Not covered, and not done by a person: keyboard order, the focus when a confirmation opens and closes, focus return from the menu, the search and the lists, screen reader output, 200% zoom, text spacing, reduced motion beyond the capture's own setting, captions. An automated report does not replace these.

## Search engines, navigation, languages

Each state page carries a title, a description, a canonical address, `hreflang` alternates for EN, RU, LV and `x-default`, Open Graph and card tags, and a link to the release feed. `sitemap.xml` lists the drawn pages. `robots.txt` disallows everything, because this is a prototype on a placeholder address. None of this is checked by a tool; the build only proves the pages and the files exist.

## Performance

The home page's initial JS is 101,120 bytes gzip against a budget of 153,600. This is a measurement of the prototype in CI, not of the product, and no other page has a budget. The benchmark pages of D03 show a method and a computed demonstration series; no measured result exists.
