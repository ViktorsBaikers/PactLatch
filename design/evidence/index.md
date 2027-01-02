# Design evidence · index

Written by the author of the design (an AI coding assistant working for the owner in this repository). No person has reviewed the design or tested it by hand. AI models in fresh contexts, which did not draw it, read it six times from the frames of CI; that is not a review by a person.

This folder says what was checked, by what, and what was not. The numbers come from CI run [53290621256](https://github.com/ViktorsBaikers/PactLatch/actions/runs/53290621256) on commit `066e116`, which took the whole matrix; a later run supersedes them, and its summary is on the run's page. Results by ID are run artifacts and are not committed: `results/{screen_id}/{state_id}.json` in the artifact `design-report`, and the frames `frames/{screen_id}/{state_id}/{width}_{theme}_{locale}.png` in the encrypted artifacts `review-N` (how to open them is in [`../README.md`](../README.md)).

| File | Holds |
|---|---|
| [`audit-6.md`](audit-6.md) | The sixth independent reading, on run 53132297864: whether the answers to the fifth audit hold, what is new, what was done about it. Read this one first |
| [`audit-5.md`](audit-5.md) | The fifth independent reading, on run 52988527187, with the answers |
| [`audit-4.md`](audit-4.md) | The fourth independent audit, on run 52964471006, with the answers |
| [`audit-3.md`](audit-3.md) | The third independent audit, on run 52943283717, with the answers |
| [`audit-2.md`](audit-2.md) | The second independent audit, on run 52884267552, with the answers |
| [`audit.md`](audit.md) | The first independent audit, of 30 December 2026: findings A-001 onward by group D01 to D16, with the features, the journeys and the 200 criteria, and at its end what was changed |
| [`critique.md`](critique.md) | The first independent read of design quality: originality, type, density, clarity and sameness, findings Q-001 onward |
| [`author-critique.md`](author-critique.md) | The author's own critique, findings C-01 to C-80, and what was assumed for the work screens. Written before D12 to D15 were drawn |
| [`author-audit.md`](author-audit.md) | The author's record of what the automated checks cover and found, findings F-01 to F-23, and what only a person can check. Written before D12 to D15 were drawn |
| [`hallmark.md`](hallmark.md) | The Hallmark record: the locked system, the picks for the site, the detector's gates run by run, twins and answers to its warnings |

## Runs

Every result in this folder comes from GitHub Actions. On 2027-01-01 and 2027-01-02 the CI itself was repaired and its scripts were tried on a workstation at the owner's request; no result of those trials is counted here.

| Run | Commit | What it showed |
|---|---|---|
| [52473644486](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52473644486) | `cc4fb39` | First render of all 149 states. Build passed, so no internal link pointed at a missing state. 145 ready, 4 verified. Found F-01 to F-07 |
| [52477961251](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52477961251) | `10164de` | 133 verified, 16 ready. F-01, F-03 and F-04 gone; F-05, F-06, F-07 partly |
| [52481724212](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52481724212) | `c48faee` | 146 verified, 3 ready. F-05 and F-06 gone. The frames of this run were read by the fresh reviewer |
| [52485393060](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52485393060) | `b8925a8` | Cancelled by the next push before it reported: no result. Its changes (F-02, F-07) are checked by the next run |
| [52486999356](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52486999356) | `7c0f5e2` | 74 of 74 states of D02 and 75 of 75 of D03 verified. Not verified: none |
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
| [52675082649](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52675082649) | `9241725` | 946 of 946 states of D07 and 62 of 62 of D16 verified, 1,861 states in all, no violation, 54,071 frames. Not verified: none |
| [52684233096](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52684233096) | `a575827` | Failed in the checker's self-test: the script that wrote the statuses of D07 and D16 had also renamed the path of the check of two states of the embedded part. The site was unchanged |
| [52692653590](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52692653590) | `cfde595` | Passed with no violation: the two paths are back, 1,861 states verified |
| [52749808579](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52749808579) | `bbb15f5` | First render of the 562 states of D05 and D06: 16,860 new frames, no axe finding. Build passed, so every transition of the two groups matched the inventory and no state with an unknown outcome carried the ring or the word of a done one. 554 verified, 8 ready: gate 49b on eight pairs (F-22). The frames of this run were read by the fifth fresh reviewer, and the author's measure of their widths found F-23 |
| [52773412721](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52773412721) | `899ba65` | The answers to the fifth fresh read and the fixes for F-22 and F-23. Passed with no violation and no finding of the detector: 562 of 562 states of D05 and D06 verified, 2,423 in all. The author read 12 of its frames and measured the width of all of them |
| [52789358456](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52789358456) | `3a1a8e5` | The support page of the site opens a case in D06 and the filter of the queue counts the rows of its page. 274 of 274 states of D05 and 288 of 288 of D06 verified, 2,423 states in all, no violation, 70,931 frames. Not verified: none |
| [52803964105](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52803964105) | `3c82385` | Passed. The frames of this run were read by the first independent audit ([`audit.md`](audit.md)) |
| [52873594764](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52873594764) | `9f6c26f` | Passed. The two notes of the author are back beside the audit |
| [52884267552](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52884267552) | `19ac4dd` | First render of D12 to D15 and of the answers to the first audit: 2,767 verified, 293 ready, 89,861 frames, no violation, 817 gaps. Read by the second audit ([`audit-2.md`](audit-2.md)) |
| [52943106230](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52943106230) | `4b1d5d9` | Stopped in the build: five pages drew an action the inventory did not have. Nothing was rendered |
| [52943283717](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52943283717) | `5642069` | Failed: 240 pages were the same frame as another. 3,209 verified, 208 ready, 364 gaps. Read by the third audit ([`audit-3.md`](audit-3.md)) |
| [52964471006](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52964471006) | `9b0b1a5` | Failed: 270 pages were the same frame as another. 3,542 verified, 203 ready of 3,745, 110,324 frames, 383 gaps. Read by the fourth audit ([`audit-4.md`](audit-4.md)) |
| [52983932417](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52983932417) | `293ce2e` | Stopped by the next push before it reported. The shards that had ended, 1,028 states, had no finding |
| [52988527187](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52988527187) | `56ee847` | 3,855 of 3,870 states verified, 15 ready, 114,074 frames, no violation, 47 gaps: a table of members wider than 1280 px, six pages of the site, two missing sources. One shard ran out of time while installing the browser and was run again. Read by the fifth audit ([`audit-5.md`](audit-5.md)) |
| [53132297864](https://github.com/ViktorsBaikers/PactLatch/actions/runs/53132297864) | `19d423f` | 3,938 of 3,940 states verified, 2 ready, 116,174 frames, no violation, 6 gaps: two pages of the detector, two missing sources. Read by the sixth audit ([`audit-6.md`](audit-6.md)) |
| [53147745774](https://github.com/ViktorsBaikers/PactLatch/actions/runs/53147745774) | `4bbde6e` | All 3,975 states verified, 117,224 frames, no violation, no finding of the detector, 2 gaps: two missing sources. One shard ran out of time while installing the browser and was run again. The 35 new states were looked at by the author, not by a new reader |
| [53167641706](https://github.com/ViktorsBaikers/PactLatch/actions/runs/53167641706) | `6fb2d61` | The first run of the rebuilt CI, the whole matrix in 18 minutes instead of 126. 3,973 of 3,975 states verified: the detector read two dialogs at 320 px one frame too early, see [`hallmark.md`](hallmark.md) |
| [53172268966](https://github.com/ViktorsBaikers/PactLatch/actions/runs/53172268966) | `88ed146` | No report: one of 19 shards could not install the browser from a slow package mirror. The other 18 had no finding |
| [53174320458](https://github.com/ViktorsBaikers/PactLatch/actions/runs/53174320458) | `fa35c8b` | The whole matrix in 17 minutes. All 3,975 states verified, 117,224 frames, no violation, no finding of the detector, the same 2 gaps |
| [53176472318](https://github.com/ViktorsBaikers/PactLatch/actions/runs/53176472318) | `8e5baa5` | The first push that did not take the whole matrix, 3.6 minutes: no page differed, 35 pages were taken as a sample for every role, 3,963 kept the result of run 53174320458. All 3,975 states verified, the same 2 gaps |
| [53290621256](https://github.com/ViktorsBaikers/PactLatch/actions/runs/53290621256) | `066e116` | The whole matrix in 15.5 minutes on 20 runners, with an empty browser cache. All 3,975 states verified, 117,224 frames, no violation, no finding of the detector and, for the first time, no gap: the two withheld sources count by their recorded SHA-256 |
| [53292345141](https://github.com/ViktorsBaikers/PactLatch/actions/runs/53292345141) | `126f853` | A push of evidence only, 3.4 minutes: no page differed, a sample for every role was taken in four shards, no violation, no gap |
| [53292714944](https://github.com/ViktorsBaikers/PactLatch/actions/runs/53292714944) | `126f853` | The first complete candidate run: the whole matrix, 3,975 states verified, no violation, no gap. 21.4 minutes, because 20 shards filled the limit of the account and one of them waited 9 minutes for a runner. The limit is 19 again, so this commit is not the one offered for approval |

## Status by group

A state is `ready` when it is rendered and `verified` when every frame of its matrix exists with no finding. The `status` field in [`../inventory.json`](../inventory.json) repeats this run and never says more.

| Group | Name | Applicable states | Verified | Ready | Pending |
|---|---|---|---|---|---|
| D01 | Approval and receipt | 278 | 278 | 0 | 0 |
| D02 | Public site and demo | 77 | 77 | 0 | 0 |
| D03 | Documentation, catalogue and verification | 79 | 79 | 0 | 0 |
| D04 | Sign-in and cabinet | 145 | 145 | 0 | 0 |
| D05 | Developer and administrator | 402 | 402 | 0 | 0 |
| D06 | Operations, support and cloud | 378 | 378 | 0 | 0 |
| D07 | Embedding and CMS | 1,506 | 1,506 | 0 | 0 |
| D08 | Notifications, export and terminal | 174 | 174 | 0 | 0 |
| D09 | Registry and registration wizard | 89 | 89 | 0 | 0 |
| D10 | Passport, publisher and instances | 129 | 129 | 0 | 0 |
| D11 | Registration at a service and sign-in | 104 | 104 | 0 | 0 |
| D12 | Permissions and delegation | 82 | 82 | 0 | 0 |
| D13 | Access center and history | 175 | 175 | 0 | 0 |
| D14 | Trust, reputation and appeals | 159 | 159 | 0 | 0 |
| D15 | Organizations and federation | 115 | 115 | 0 | 0 |
| D16 | Integration for the service owner | 83 | 83 | 0 | 0 |

All sixteen groups are drawn: 3,975 applicable states on 224 screens, 605 states marked not applicable with their reason, 117,224 of 117,224 frames. On a screen: every applicable state at 320, 390, 768, 1280 and 1920 px, in the light and the dark theme, in EN, RU and LV. Off a screen, in D08: email (HTML at 320 and 600 px in both themes, plain text at both widths), print (A4 and Letter), terminal (80 and 120 columns, with and without colour) and the messages of an agent, each in three languages.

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
| D05: a service connected, a schema imported, operations mapped and tested against a real system; a credential made, rotated or revoked; a policy simulated on recorded requests and published by two real people; a member removed by a real directory | Not done. Every service, key, policy, member and number is demonstration data; a form leads to the state its action names |
| D06: a queue of real operations, a reconciliation against a real source, a receipt delivered again; monitoring, cost, duty, an incident, a backup, a restore, a switch of region or a rollback on a real installation, managed or self-hosted | Not done. No installation exists. Every measure, amount, time and name is demonstration data and each page that shows a measure says how it is known |
| D06: a support case sent and answered by email, a diagnostic packet opened by a support person, an abuse report moderated | Not done. Nothing is sent; the dialogue and the packet are drawn |
| D05 and D06 with 1,000 rows, a long incident or many open disputes | Not done. A list shows its first page of 6 to 10 rows with the count of all rows in words; the longest list drawn has ten rows |
| The rows of a page wider than its window | Checked by CI since run 52884267552 (`OVERFLOW`): a frame wider than its window is a gap. A person has not looked for text cut inside a part |
| The same fact said the same way in every channel | Read by AI models on the pairs they opened, last in [`audit-6.md`](audit-4.md); no automated check compares channels |
| Screen reader output (NVDA, VoiceOver) | Not done |
| 200% zoom and text spacing | Not done |
| RU and LV copy read by a native editor | Not done; both are the author's drafts |
| Review by a person independent of the author | Not done |
| The owner's review of a version of the whole set | Not done; there is no `handoff.json` |
| Legal texts (security, privacy, terms, subprocessors, support policy) checked by the owner | Not done; each has a "pending owner review" state |

## Open for the owner

Nothing here is decided by the author. The approval itself is the owner's: there is no `handoff.json` and none was prepared.

**Before a candidate can pass**

- Nothing is missing. `PRD.md` and `HALLMARK.md` stay out of the repository by the owner's decision (OD-15, A-006 in [`audit.md`](audit.md)); the check takes their recorded SHA-256 and cannot tell whether it is the hash of the text. Before approving, the owner can compare them in the root: `sha256sum --check design/sources.sha256`.

**Rules of the product the specification leaves open, and the reading that is drawn**

- A request that got no answer can be withdrawn. The page promises only that the withdrawal is recorded and that the request, if it arrived, is taken back.
- One dispute at a time is open on one operation.
- A restore of an installation replays the archived log of revocations and accepted commitments before it serves requests.
- At 100% of the spending limit nothing that adds cost is started, while sign-in, new operations, revocation, receipts and backups are served within the capacity already paid for (C-67 in [`author-critique.md`](author-critique.md)).
- A policy is published with a second person; a rollback to an earlier version needs none (A-091).
- A first approver can take the approval back until the second one decides (A-042).
- A shop may confirm a first order inside the amount already granted, without a new question to the owner.
- The shared desk of Fernhill Labs stores trusts two issuers: `id.fernhill.example` for service agents and `pactlatch.example` for the personal agents of its members.
- When an agent moves to another organization and a site refuses the move, the old connection at that site has ended and no new one is made (D15).
- A new offer that nobody answers ends after 15 minutes; a registration code lives 30 minutes, a recovery command 15.
- A developer may connect, map, test and publish in the test environment only. Write access and the live environment stay with the owner.
- The first run of D05 passes from one person to another, from Alex Morgan to Mara Lind.
- Whether the command-line tool is translated at all (Q-01 of the inventory): the output is drawn in EN, RU and LV, with commands, flags, codes and JSON the same in all three.

**Links the registry of the checker requires and the story does not need**

- `D07-WOO-OP/mismatch` to `D07-EMBED-APPROVAL/changed`, `D01-REQUEST-NEW/requested` to `new-revision`, `D01-RESULT/investigating` to `committed-match`, `D01-RESULT/revoked-after-send` to `pending-verification`, `D01-APPROVE/expired` to `D01-REQUEST-NEW/confirm`. They are drawn as another branch, or as what happens next time, and are said to be so. To remove them the registry must change, which the author does not do.

**Facts to confirm**

- The publisher, the production address (the prototype uses `pactlatch.example`), the contact channels and the legal texts. Whether private vulnerability reports and Discussions are switched on in the GitHub repository, which the site links to.
- Invented names, amounts, identifiers, dates and case numbers. They are listed with the answers in [`audit-2.md`](audit-2.md), [`audit-3.md`](audit-3.md), [`audit-4.md`](audit-4.md), [`audit-5.md`](audit-5.md), [`audit-6.md`](audit-6.md) and [`author-critique.md`](author-critique.md#assumed-for-the-work-screens).
- The names of menus and rights in the admin of each platform are written from memory; no platform was opened.
- The registry of compatibility lists the CMS under the invented name Example CMS, so that no positive result stands beside a real product.
- The Russian and Latvian texts are drafts of the author. No native editor has read them.

- Added in the answers to the fourth audit: the key `ticket` in the JSON of `pactlatch verify`; one operation, booking and receipt number in both the one-person and the two-person branch; agents, dates and refund approvers of the ten hosts; Harbor Weather as a fourth, read-only service; the pause of 12:44 to 13:30 and who ended it; the times at which requests without an answer were withdrawn.
- Added in the answers to the fifth audit: the owner gave Atlas its rights again at every service that accepted the new issuer (forum and hotel 29 Dec, shop 30 Dec), nothing was copied, and the right to order at the forum and the grant for flights were not given again; after the move Atlas is stopped service by service and its identity is revoked at the new issuer; a request sent before a revocation is carried out or not by what the records of 14:20 show; the first service of Harbor Lane Studio; the suspended right of Ledger is now to revoke an issue.
- Added in the answers to the sixth audit: Alex Morgan was a member of Fernhill Labs before 29 Dec; the forum limits Atlas to L2 on 31 Dec, after the move; the withdrawal times of three appeals and one link; the withdrawn export of 14:18.

**Changes to the locked system, made for a group**

- One token, `font.plain`: the reader's own fixed-width face for the plain text of a terminal, an email and an agent's message, because Sometype Mono has no Cyrillic.
- In a page of another service the refusal is an outline button and the approval is ink, and the mark of PactLatch stands only on a button that names it.
- A public page has one drawn object beside its head (`preview/src/site/Figure.astro`). It and the parts of D01, D05 to D08 that `components/` does not have live in the stylesheets of the preview. If they are to be parts of the system, they move there.

**Not drawn, on purpose**

- After the move of Atlas to another issuer, a second stop that follows a first one, and a missing answer for a pause at one service.
- A page of its own for a missing answer after the final actions inside a plugin (they write to the site's own database) and after some actions of the operator in D06. Those screens have their common error and offline states.
- For Harbor Lane Studio, steps 2 to 5 of the first run as working pages: they are drawn once, for Fernhill Labs.
- Filters of the compatibility matrix by database and account model; a choice of single fields in the packet of a dispute; a refund the service refuses; a shorter receipt page (N-013 in [`audit-3.md`](audit-3.md)).
- `D02-HOME/default`, `D02-HOME/two-paths` and `D02-HOME/reduced-motion` are declared one frame in `checks/coverage.json`. The declaration can be withdrawn.
