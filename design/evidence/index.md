# Design evidence · index

Written by the author of the design (an AI coding assistant working for the owner in this repository). Nobody independent of the author has reviewed the design, and no person has tested it by hand. Where a model in a fresh context read the frames, the text says so; that is not an independent human review.

This folder says what was checked, by what, and what was not. The numbers come from CI run [52675082649](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52675082649) on commit `9241725`; a later run supersedes them, and its summary is on the run's page. Results by ID are run artifacts and are not committed: `results/{screen_id}/{state_id}.json` in the artifact `design-report`, and the frames `frames/{screen_id}/{state_id}/{width}_{theme}_{locale}.png` in the encrypted artifacts `review-N` (how to open them is in [`../README.md`](../README.md)).

| File | Holds |
|---|---|
| [`critique.md`](critique.md) | What the design does well and badly, by group D01 to D16, with findings P0 to P3 |
| [`audit.md`](audit.md) | What the automated checks cover and found, by group D01 to D16, and what only a person can check |
| [`hallmark.md`](hallmark.md) | The Hallmark record: the locked system, the picks for the site, the detector's gates run by run, twins and answers to its warnings |

## Runs

Every automated check ran in GitHub Actions. Nothing was built, rendered, linted or tested on a workstation.

| Run | Commit | What it showed |
|---|---|---|
| [52473644486](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52473644486) | `cc4fb39` | First render of all 149 states. Build passed, so no internal link pointed at a missing state. 145 ready, 4 verified. Found F-01 to F-07 |
| [52477961251](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52477961251) | `10164de` | 133 verified, 16 ready. F-01, F-03 and F-04 gone; F-05, F-06, F-07 partly |
| [52481724212](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52481724212) | `c48faee` | 146 verified, 3 ready. F-05 and F-06 gone. The frames of this run were read by the fresh reviewer |
| [52485393060](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52485393060) | `b8925a8` | Cancelled by the next push before it reported: no result. Its changes (F-02, F-07) are checked by the next run |
| [52486999356](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52486999356) | `7c0f5e2` | The run these files describe: 74 of 74 states of D02 and 75 of 75 of D03 verified. Not verified: none |
| [52490972635](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52490972635) | `189ac0c` | Failed. The checker's self-test still expected every state of the real inventory to be `pending`, so the statuses written from the run above failed it and the report job was skipped. The site was unchanged |
| [52494746578](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52494746578) | `56b1faf` | Passed. The self-test now expects the statuses earned in CI to be the only violations of a tree with nothing rendered, over the whole list. Report: 149 verified, no violations; gaps are 2 missing sources (`HALLMARK.md`, `PRD.md`) and 2,492 pending states |
| [52509169216](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52509169216) | `b42a53c` | The frame of the work screens and D09. Build passed, so every transition of D09 matched the inventory. All 70 states of D09 without a finding. The report failed: the new stylesheet reached the site pages and wrapped the masthead of `D02-SHELL/skip-link` at 320 px (F-08) |
| [52513684852](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52513684852) | `832c8a5` | First render of all 382 states of D04, D09, D10 and D11: 11,460 frames, no axe finding. 369 without a finding, 13 with one (F-09, F-10). The report failed: a new link on `D02-HOME/what-the-site-sees` wrapped at 320 px (F-09). The frames of this run were read by the second fresh reviewer |
| [52519826747](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52519826747) | `2a3d50d` | The fixes for F-09, F-10 and for the fresh read. 381 of 382 verified; `D11-EMBED/narrow` was the same frame as `D11-EMBED/both` at 320 px (F-11). D02 and D03 verified again, 149 of 149 |
| [52523980514](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52523980514) | `6d9a395` | The inventory carries the statuses of the run above and the report passed with no violation: 135 of 135 states of D04, 70 of 70 of D09, 94 of 94 of D10 and 83 of 83 of D11 verified. Not verified: none |
| [52529081914](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52529081914) | `4100fba` | The evidence of D04, D09, D10 and D11 and a corrected Russian term. Passed with no violation: 531 verified |
| [52540558141](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52540558141) | `13ad214` | First render of all 322 states of D01 and D08. Build passed, so every transition of the two groups matched the inventory and no state with an unknown outcome carried the word or the ring of a done one. 7,818 new frames. The report failed: the class of the printed page was a class of the site, which broke D02 and D03 (F-12); two standard states of `D08-LIVE-NOTICE` equalled those of `D04-HOME` (F-13); three links wrapped at 320 px (F-14). The frames of this run were read by the third fresh reviewer |
| [52548399499](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52548399499) | `d97179a` | Cancelled by the next push before it reported: no result. Its changes (F-12, F-13, F-14) are checked by the next run |
| [52549255193](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52549255193) | `f993318` | Passed with no violation. 321 of 322 states of D01 and D08 verified; `D08-LIVE-NOTICE/offline` had an axe finding at 320 px in Russian (F-15). D02 to D11 verified again |
| [52557040466](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52557040466) | `23f8ccd` | The fixes for the third fresh read and the token `font.plain`. Passed with no violation, no finding of the Hallmark detector, tokens in step. F-15 still there: the first fix did not answer it |
| [52564847014](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52564847014) | `a6ca9b0` | 167 of 167 states of D01 and 155 of 155 of D08 verified, 853 states in all, no violation, 23,831 of 23,831 frames. Not verified: none |
| [52573001190](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52573001190) | `e987a9c` | The evidence of D01 and D08. Passed with no violation: 853 states verified |
| [52634931063](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52634931063) | `91a82e0` | First render of the 1,008 states of D07 and D16. Build passed, so every transition of the two groups matched the inventory and no signal carried the word or the ring of a result. 965 verified, 43 ready: gate 49b on 42 pairs (F-16) and gate 58 on the five states of `D16-AGENT-LOGIN` (F-17); four capture jobs over their time budget (F-19) |
| [52647480667](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52647480667) | `26efe2f` | Passed with no violation. 1,003 of 1,008 verified; gate 77 on the five states of `D16-AGENT-LOGIN` (F-18); no job over the budget |
| [52656715898](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52656715898) | `01c7200` | The answers to the fourth fresh read. Passed with no violation. 1,006 of 1,008 verified; gate 49b on two pairs at 1024 px (F-20); one capture job over the budget (F-21) |
| [52665365198](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52665365198) | `198f7cd` | The links of the site into D16 and the fix of F-20. Passed with no violation and no finding of the detector, 1,008 of 1,008 verified. The author read its frames and found C-59, a broken layout no check had seen, and C-60 |
| [52675082649](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52675082649) | `9241725` | The run these files describe. 946 of 946 states of D07 and 62 of 62 of D16 verified, 1,861 states in all, no violation, 54,071 frames. Not verified: none |

## Status by group

A state is `ready` when it is rendered and `verified` when every frame of its matrix exists with no finding. The `status` field in [`../inventory.json`](../inventory.json) repeats this run and never says more.

| Group | Name | Applicable states | Verified | Ready | Pending |
|---|---|---|---|---|---|
| D01 | Approval and receipt | 167 | 167 | 0 | 0 |
| D02 | Public site and demo | 74 | 74 | 0 | 0 |
| D03 | Documentation, catalogue and verification | 75 | 75 | 0 | 0 |
| D04 | Sign-in and cabinet | 135 | 135 | 0 | 0 |
| D05 | Developer and administrator | 269 | 0 | 0 | 269 |
| D06 | Operations, support and cloud | 273 | 0 | 0 | 273 |
| D07 | Embedding and CMS | 946 | 946 | 0 | 0 |
| D08 | Notifications, export and terminal | 155 | 155 | 0 | 0 |
| D09 | Registry and registration wizard | 70 | 70 | 0 | 0 |
| D10 | Passport, publisher and instances | 94 | 94 | 0 | 0 |
| D11 | Registration at a service and sign-in | 83 | 83 | 0 | 0 |
| D12 | Permissions and delegation | 54 | 0 | 0 | 54 |
| D13 | Access center and history | 67 | 0 | 0 | 67 |
| D14 | Trust, reputation and appeals | 79 | 0 | 0 | 79 |
| D15 | Organizations and federation | 68 | 0 | 0 | 68 |
| D16 | Integration for the service owner | 62 | 62 | 0 | 0 |

The ten drawn groups produced 53,988 state frames in this run. On a screen (4,470 frames of D02 and D03, 11,460 of D04, D09, D10 and D11, 5,010 of D01, 1,590 of D08, 28,380 of D07 and 1,860 of D16): every applicable state at 320, 390, 768, 1280 and 1920 px, in the light and the dark theme, in EN, RU and LV. Off a screen, all of D08: 702 frames of email (HTML at 320 and 600 px in both themes, plain text at both widths), 42 of print (A4 and Letter, print media), 408 of the terminal (80 and 120 columns, with and without colour) and 66 of agent messages, each in three languages.

## Manual checks

| Check | State |
|---|---|
| Keyboard order and focus return in the menu, the search, the language list, the playground and the verifier | Not done |
| Work screens: the focus on the refusal when a confirmation opens and its return when it closes, Escape, the order inside a wizard step, the lists of the bar | Not done. The build only proves the refusal carries `autofocus` |
| Work screens: a path walked by hand from registration to revocation, and from a button on a service to a signed-in agent | Not done by a person. The build proves every transition leads to the state the inventory names |
| D01: a decision taken with a keyboard and a screen reader, a new revision arriving while the page is read (the focus must not move), the comparison at 200% zoom | Not done. A still shows the state after the event, not the event |
| D08: an email opened in a mail program, a page printed on paper, the output in a real terminal at 80 columns, a message shown by a real agent client | Not done. CI renders each as a page of the preview: the email is not sent, nothing is printed, no command is run |
| D07: the package installed in a real WordPress, WooCommerce, WHMCS, Drupal, Joomla, Magento, PrestaShop or Shopify; an update, a move to another address, a removal and a reconnection carried out; the embedded part inside a real page of a host | Not done. No package exists: CI renders pictures of its pages inside a neutral frame that stands for the host's admin |
| D07: a real external service reached, left and returned from | Not done. Every service is fictional and no request leaves the preview |
| D16: the wizard walked on a real site, a schema imported, operations mapped, a policy run dry on real facts | Not done. A form leads to the state its action names; nothing is imported or evaluated |
| K05: any combination of platform, package, database and profile tested | Not done. Every card, level, date and digest is demonstration data and each page that shows one says so |
| The same fact said the same way in every channel | Read by the author and by the third fresh reviewer on the pairs they opened; no automated check compares channels |
| Screen reader output (NVDA, VoiceOver) | Not done |
| 200% zoom and text spacing | Not done |
| RU and LV copy read by a native editor | Not done; both are the author's drafts |
| Review by a person independent of the author | Not done |
| The owner's review of a version of the whole set | Not done; there is no `handoff.json` |
| Legal texts (security, privacy, terms, subprocessors, support policy) checked by the owner | Not done; each has a "pending owner review" state |

## Open for the owner

- `PRD.md` and `HALLMARK.md` are not in the repository. CI lists both as missing sources, so a candidate run stays blocked until they are added or the registry changes.
- The publisher, the production address (the prototype uses `pactlatch.example`), the contact channels and the legal texts are not confirmed.
- The open findings in [`critique.md`](critique.md), first of all C-05 to C-13, C-30 to C-36, C-40 to C-44 and C-51 to C-58.
- What the author assumed for the work screens, listed in [`critique.md`](critique.md#assumed-for-the-work-screens): invented names and figures, where the side list leads, the links the inventory does not model.
- Capture jobs ran over their time budget (1,440 s) in three runs: one in 52523980514, four in 52634931063 and one in 52656715898 (F-19, F-21 in [`audit.md`](audit.md)); no job did in the run these files describe. A slow runner can still push a job over, and with six groups still to draw the plan of shards in `checks/` will need more of them.
- `components/embed.css` changed: the embedded buttons start at the left edge with the mark before the label, and the block carries the name PactLatch. A change to a component of the system, made for `D11-EMBED`.
- `D02-HOME/default`, `D02-HOME/two-paths` and `D02-HOME/reduced-motion` are declared one frame in `checks/coverage.json` (`twins`). The declaration is the author's and can be withdrawn.

- `DESIGN.md`, `tokens.json` and `components/tokens.css` gained one token, `font.plain`: the reader's own fixed-width face for the plain text of a terminal, an email and an agent's message. Sometype Mono has no Cyrillic, so Russian output lost its columns. A change to the locked system, made for D08.
- The blocks of the channels without a screen (email, terminal output, printed page, agent message), the comparison "agreed and now" and the parts of a receipt are styled in the preview's stylesheet, not in `components/`. If they are to be parts of the system, they move there.
- What the author assumed for D01 and D08, listed in [`critique.md`](critique.md#assumed-for-the-work-screens): who a receipt is addressed to, exit codes, the fields a masked copy hides, the wording of every state.
- Q-01 of the inventory, the language of the terminal: CI renders the command output in EN, RU and LV, with commands, flags, codes and JSON identical in all three. Whether the tool is translated at all is the owner's decision.
- The inventory gained 30 states for D07, three in every `D07-{HOST}-LIFE`: `move`, `moved` and `reconnect`, with their transitions, under AC-174; the registry of the checker gained the lifecycle steps `migrate` and `reconnect`, so every host must cover them. The request for D07 named a move and a reconnection and the inventory had no state for either. An addition to the inventory, made for this group: 2,671 applicable states now, 78,288 frames in the full matrix.
- The page of a host is drawn in a neutral frame: the host's own menus are said in a sentence and not drawn, and the PactLatch part has five tabs (setup, agents, operations, journal, the package). Whether a real admin of each platform should be imitated more closely is the owner's decision; no brand's look is reproduced.
- The frame of a host's admin, the embedded part with its rows and parts, the seal of the five levels and the strip of the demonstration story are styled in the preview's stylesheet, not in `components/`; `preview/src/system/scenes/seal.ts` gained the five rings of the levels. If they are to be parts of the system, they move there.
- What the author assumed for D07 and D16, listed in [`critique.md`](critique.md#assumed-for-the-work-screens): the sites, versions, names of secrets and roles on each platform, the story of Quay Forum and its shop, the commands of the generator, the fictional services at the edge.
- A real platform is named only as the host a package is written for, in plain words. The nine screens of external services show fictional services and name their profile by its category; the names the specification gives those profiles stay in the inventory and in the catalogue of D03.
- The capture plan now allows 1.5 s per frame (it was 1.1 s), after four capture jobs of run 52634931063 ran over their time budget. A change in `checks/policy.json` that makes more, shorter jobs.