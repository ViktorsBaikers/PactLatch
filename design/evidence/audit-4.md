# Design audit, repeated: the fourth reading

31 December 2026. Five AI models in fresh contexts, each given two of the ten sets of groups, `DESIGN.md`, `PRODUCT.md`, the rules of its groups, the earlier findings of its groups and the frames, and not the author's opinion. They did not draw the design. This is not a review by a person. No person has read this record.

Subject: commit `9b0b1a5`, CI run [52964471006](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52964471006). IDs here begin with the group and `V`. New findings: 1 P0, 15 P1, 48 P2, 61 P3. Every earlier P0 and P1 was read again; what is only partly answered is named in the table of its group.

The P0: the right to order up to 50.00 EUR at the shop was missing from the lists of what an agent may do (D13-V-001). It now stands in every list of rights, and Atlas holds five grants.

What the run itself showed (3,542 of 3,745 states verified, 270 pairs of identical frames, 383 gaps) is in [`index.md`](index.md).

## Findings by group

<a id="site"></a>

### Fourth independent audit: site (D02, D03, D16-AGENT-LOGIN, D14-DIRECTORY as a public page)

Run 52964471006, commit `9b0b1a5`. Frame paths are relative to `run3/frames/`. Where no variant is given, the frame is `390_light_en.png`. "By the inventory" means the target of an action was read in `design/inventory.json` of that commit; nothing was clicked.

#### 1. Verdict

Not ready for acceptance on the frames of this run: no P0, two P1. The earlier P0 is fixed, so are four of the five earlier P1, and the first screens of the main public pages are now designed; but at 320 px the tables of the site broke again, in all three languages.

The three worst things:

1. At 320 the label of a table record collapses to one letter per line and is printed over its value: 12 public pages opened (D02-V-001). Commit `293ce2e` changes the rule that causes it; no frame shows the result yet.
2. Agent sign-in offers "Orders and refunds" of a ready plugin, while the plugin's own card says that the refund is "Not proven yet" (D16-V-001).
3. The agent directory is the one main public page still in the old template: no object, an empty right half in both themes, and the agent's card has no seal (D14-V-001).

#### 2. Earlier findings

103 findings: Fixed 90, Partly 8, Open 1, Worse 2, cannot be judged from frames 2.

##### Found in the third audit

| ID | Was | Verdict | What the frame shows | Frame |
|---|---|---|---|---|
| D03-T-001 | P0 | Fixed | 3 "Mismatch or refusal: Do not run it again"; 4 "Not enough data: Supply the fact it names"; 5 "Temporary failure: Check the outcome first" | D03-QUICKSTART/troubleshoot, also 320_light_en, 320_light_ru, 320_light_lv, 768_dark_lv |
| D02-T-001 | P1 | Fixed | "Sent, and not known whether it arrived" | D02-PLAYGROUND/ack-lost, also 1280_dark_en, 390_dark_ru |
| D02-T-002 | P1 | Fixed | "On hold. A required fact is missing, so nothing was done or charged"; Effects 0, Charged Nothing | D02-PLAYGROUND/missing-fact, also 1280_light_en, 320_light_ru; text-walkthrough no. 12 |
| D03-T-002 | P1 | Fixed | "A receipt in JSON or a dispute packet in ZIP, up to 1 MiB"; the disputed packet pkt_6r1y4b has its own five verdicts | D03-VERIFY/idle, error, too-large; packet-dispute/390_dark_ru, 1920_light_ru |
| D03-T-003 | P1 | Partly | The cards and the registry now agree. Agent sign-in still tells another story: D16-V-001 | D03-INTEGRATION/verified-local, D16-AGENT-LOGIN/unknown-rest |
| D03-T-004 | P1 | Fixed | Identity, Access, Actions, Evidence; "An excerpt, not every path"; OpenAPI 3.1 "Not published yet" | D03-API/overview |
| D03-T-005 | P2 | Fixed | The first sample is committed, effect_count 1 | D03-VERIFY/valid, 1280_dark_en |
| D03-T-006 | P2 | Fixed | "Look the operation up, then repeat with the same key" | D03-API/errors |
| D03-T-007 | P2 | Fixed | "Age of facts at signing". The CLI side was not opened | D03-VERIFY/valid-archived-key |
| D03-T-008 | P2 | Partly | "7 of 7", a column for the action, one report number per row, a withdrawn level. No column for the level or the account model; every report still names one test set | D03-COMPATIBILITY/matrix/1280_light_en |
| D03-T-009 | P2 | Fixed | Five ways, the forum first in the list and the tree | D03-QUICKSTART/routes/1280_light_en |
| D02-T-003 | P2 | Fixed | "both instances and every connection" | D02-HOME/reduced-motion |
| D02-T-004 | P2 | Fixed | The lead names email delivery | D02-STATUS/degraded |
| D02-T-005 | P2 | Fixed | By the inventory the links open D02-STATUS/empty | D02-CLOUD/default |
| D02-T-006 | P2 | Fixed | Main action "Report a vulnerability"; the channels are links | D02-SECURITY/default, D02-SUPPORT/channels/1280_light_en |
| D02-T-007 | P2 | Partly | Self-host, Cloud, Security, Releases, Status, Support, Community, Compatibility, Integrations and the benchmark method have an object. The directory has none (D14-V-001); plugin install and the benchmark report neither (P3) | D02-SECURITY/default/1280_dark_en, D14-DIRECTORY/card/1920_light_ru |
| D16-T-001 | P3 | Fixed | The seal takes the right half | D16-AGENT-LOGIN/choose/1920_light_ru, 768_dark_lv |
| D03-T-010 | P3 | Fixed | "Use 9.4: it passed" is a link | D03-COMPATIBILITY/fail/390_dark_ru |
| D03-T-011 | P3 | Partly | Heads no longer split in the frames opened. «согласованног / о» splits in the verdict of the packet | D03-VERIFY/packet-dispute/1920_light_ru |
| D02-T-008 | P3 | Fixed | "Stock before the order"; a hold is "Not required"; "A sample release dated 3 Nov 2026. Its files are not published" | D02-PLAYGROUND/order, D02-RELEASES/detail |

##### Older findings

| ID | Was | Verdict | What the frame shows | Frame |
|---|---|---|---|---|
| A-001 | P0 | Fixed | The menu lists the agent directory | D02-SHELL/menu-open |
| A-005 | P1 | Fixed | By the inventory only, for the targets I read | inventory |
| A-006 | P1 | Cannot be judged | A question of the run record | none |
| A-007, site-N-005 | P1 | Fixed | No frame of my 164 states is wider than its window (file headers) | all 1,861 |
| A-008 | P1 | Partly | The right is recorded on the screen ("public"). The field `focus` now exists in the inventory, and none of my 164 states has it, although search, menu and form errors move the focus | inventory; D02-SHELL/search-open |
| A-009 | P1 | Open | "By a person: Not yet: keyboard, zoom and screen reader". Honest, but still not done | D02-ACCESSIBILITY/statement |
| A-010 | P1 | Fixed | Home, Docs, Search | D02-404/default |
| A-011 | P1 | Fixed | "It is not known whether PactLatch received this" and a trace ID; field errors drawn | D02-REPORT-ABUSE/not-sent, field-error |
| A-014 | P2 | Fixed | Own text for each state | D02-STATUS/stale, offline |
| A-015 | P2 | Partly | The drop zone has its full shape. At 1280 a dot and a thin dashed sliver stand at the left edge where the select and the button will be | D03-VERIFY/loading/1280_light_en |
| A-016 | P2 | Fixed | Trace ID and "Try again" | D02-5XX/default |
| A-018 | P2 | Fixed | Light and Dark, the chosen one underlined | D02-SELFHOST/default/1280_dark_en |
| A-020 | P2 | Fixed | Identifiers stay whole. The labels beside them do not: D02-V-001 | D03-COMPATIBILITY/matrix/320_light_en |
| A-023 | P2 | Fixed | One number for one receipt | D03-VERIFY/valid-archived-key, unknown-issuer |
| A-025 | P1 | Fixed | «Подтверждение получения», "Saņemšanas apstiprinājums" | D03-PROTOCOL/glossary/320_light_ru |
| A-026 | P2 | Fixed | "1,3" | D03-BENCHMARKS/report/320_light_ru |
| A-027 | P2 | Fixed | House button, own words | D03-VERIFY/packet-dispute/1920_light_ru |
| A-028 | P3 | Cannot be judged | Notes of a checking tool | none |
| A-031 | P1 | Fixed | "Owner template" and "Not tested" as two marks | D02-HOME/receipt-changed |
| A-032 | P1 | Fixed | The first row of the matrix stands enlarged in the first screen, with its date and report. The table itself starts lower than before | D03-COMPATIBILITY/matrix/1280_light_en |
| A-045 | P2 | Fixed | "The receipt of the refusal" | D02-PLAYGROUND/text-walkthrough |
| A-049 | P1 | Fixed | Member-42 only, demonstration line under it | D02-HOME/what-the-site-sees/390_dark_ru |
| A-050 | P1 | Fixed | The demonstration line follows the actions | D02-RELEASES/detail |
| A-051 | P1 | Fixed | "The managed cloud is not launched" | D02-CLOUD/default/1920_light_ru, not-available |
| A-052 | P1 | Fixed | "Nothing was sent and the number is an example. The terms are targets" | D02-REPORT-ABUSE/sent |
| A-053 | P1 | Fixed | "Draft 1", "Not in force" | D02-TERMS/pending-owner-review |
| A-054 | P1 | Fixed | State names are printed. Their labels break at 320: D02-V-001 | D03-PROTOCOL/states |
| A-055 | P1 | Fixed | Caveat and key warning under the verdict | D03-VERIFY/valid-archived-key |
| A-056 | P1 | Fixed | "Claimed by the file, not verified" | D03-VERIFY/invalid |
| A-057 | P1 | Fixed | See D02-T-002 | D02-PLAYGROUND/missing-fact |
| A-058 | P2 | Fixed | Stacked amounts are readable at 320 | D02-HOME/default/320_light_lv |
| A-059 | P2 | Fixed | The decision word stands beside the controls | D02-PLAYGROUND/retries |
| A-060 | P2 | Fixed | Checksums, "Not yet" for each file | D02-RELEASES/detail |
| A-061 | P2 | Fixed | "Not open yet"; support rows are links | D03-COMPATIBILITY/submit, D02-SUPPORT/channels |
| A-062, site-N-006 | P2 | Fixed | "Every page, at five widths: one that scrolls sideways fails the check" | D02-ACCESSIBILITY/statement |
| A-063 | P2 | Fixed | Since, next update by, affected, what to do | D02-STATUS/incident/768_dark_lv |
| A-064 | P2 | Fixed | "Version 2.0" on the old page | D03-DOCS/missing-in-version |
| A-065 | P2 | Fixed | Footer links, words in the phone header | D02-SHELL/language-missing |
| A-067 | P2 | Fixed | The file button leads | D03-VERIFY/idle |
| A-068 | P2 | Fixed | "demo" beside every number | D03-BENCHMARKS/report |
| A-151 | P2 | Fixed | Two plugins with level and limit; the content is wrong now, see D16-V-001 | D16-AGENT-LOGIN/unknown-rest |
| A-171 | P1 | Fixed | Five profiles; three account models with who answers and what each may reach | D16-AGENT-LOGIN/choose, models/390_dark_ru |
| A-179 | P2 | Fixed | "PHP 8.2 or newer, no root" | D16-AGENT-LOGIN/packages |
| Q-003 | P1 | Fixed | Docs are a designed reading frame. The legal pages are on the list of known, fixed gaps | D03-QUICKSTART/troubleshoot/768_dark_lv |
| Q-009 | P2 | Fixed | No raw words in the verdicts | D03-BENCHMARKS/target-not-met |
| Q-014 | P2 | Fixed | No seal on packages and l1-alone | D16-AGENT-LOGIN/l1-alone |
| Q-018 | P2 | Fixed | Both notices have one width | D02-PLAYGROUND/error/1280_light_en, offline/1280_light_en |
| Q-024 | P2 | Fixed | Numbered scenarios on one edge; seen at 390 only | D02-PLAYGROUND/text-walkthrough |
| Q-027 | P2 | Fixed | "Motion is off, as your system asks" | D02-HOME/reduced-motion |
| Q-031 | P2 | Fixed | Plain text control | D03-COMPATIBILITY/matrix/768_light_ru |
| Q-036 | P2 | Fixed | The actions are not repeated | D02-HOME/two-paths |
| Q-041, Q-042, Q-059, Q-061, Q-062 | P3 | Fixed | One loading sentence; folded filters; large seal; the words are corrected | D03-VERIFY/loading/1280_light_en, D03-INTEGRATIONS/no-match, D16-AGENT-LOGIN/choose |
| site-N-001 | P0 | Fixed | See D03-T-001 | D03-QUICKSTART/troubleshoot |
| site-N-002 | P1 | Fixed | Valid until 11 Jan 2027 | D03-COMPATIBILITY/official-sandbox |
| site-N-003 | P1 | Fixed | "What will be run", no report | D03-COMPATIBILITY/pending, unsupported-version |
| site-N-004 | P1 | Fixed | Install and recheck name Example CMS | D03-COMPATIBILITY/pending |
| site-N-007 | P2 | Fixed | Every state has a row | D03-PROTOCOL/states |
| site-N-008 | P2 | Fixed | 1 Feb 2027 and MySQL 8.4 | D02-RELEASES/compatibility-summary/320_light_ru |
| site-N-009 | P2 | Partly | "Verify the receipt" still opens an empty verifier (by the inventory). It does not name rcp-demo-0002 | D03-QUICKSTART/result, D03-VERIFY/idle |
| site-N-010 | P2 | Fixed | Judged in English only; the Latvian frame was not reopened | D03-BENCHMARKS/blocked |
| site-N-011 | P2 | Fixed | PactLatch and "Separate sending", one row each | D03-BENCHMARKS/control-switched |
| site-N-012 | P2 | Fixed | Each fact is a row | D02-PLAYGROUND/text-walkthrough |
| site-N-013 | P2 | Fixed | Judged in English only | D02-SHELL/menu-open |
| site-N-014 | P2 | Worse | The page this was fixed on breaks again: «Чем / заканч / ивает / ся» beside «Квитанция и её подтверждение». See D02-V-001 | D03-QUICKSTART/routes/320_light_ru |
| site-N-015 | P2 | Fixed | `POST /v1/offers`; judged in English only | D02-SHELL/search-results |
| site-N-016 | P2 | Fixed | «Локальная связь», "Vietējā saite" | D03-PROTOCOL/glossary/320_light_ru |
| site-N-017 | P2 | Fixed | Says first that no file is published | D03-INTEGRATION/install |
| site-N-018 | P2 | Fixed | Names the missing page | D03-DOCS/missing-in-version |
| site-N-019 | P2 | Fixed | "Now" | D02-PLAYGROUND/flight-fee-changed |
| site-N-020 | P2 | Worse | The first platform starts near y=1030 at 1280 (it was at the 800 fold). See D03-V-001 | D03-INTEGRATIONS/all/1280_light_en |
| site-N-021 | P2 | Fixed | Both pages are in the menu | D02-SHELL/menu-open |
| site-N-022 | P2 | Fixed | File name and size | D03-VERIFY/too-large |
| site-N-023 | P2 | Fixed | The lead says what failed | D02-STATUS/incident |
| site-N-024 | P2 | Partly | See D02-T-007 | D14-DIRECTORY/search/1280_light_en |
| site-N-025, 026, 027 | P3 | Fixed | The sample is selected; the recheck explains its wait | D03-DOCS/copy-failed, D03-COMPATIBILITY/unavailable |

#### 3. New findings

0 P0, 2 P1, 5 P2, 9 P3.

| ID | Priority | Screen | State | Evidence | Effect | Fix |
|---|---|---|---|---|---|---|
| D02-V-001 | P1 | Every table of the site at 320 | 12 pages opened | Label printed vertically **over** the value: D14-DIRECTORY/card 320 EN, LV, RU ("Value" over "Errands for one person: travel, stays and small orders"); D03-API/overview 320 EN, LV, RU ("Holds" over "Who an agent is", four times); D03-PROTOCOL/states 320 EN, RU ("Can become" over "awaiting_approval, approved, review"); D16-AGENT-LOGIN/unknown-rest 320 EN, RU; D03-INTEGRATION/verified-local 320 EN, RU ("Limit" over "Approved by a person. Not proven yet"); D03-INTEGRATION/partial-operations, D03-PROTOCOL/overview, D03-API/errors ("Retry" over "Look the operation up"), D03-API/schema, all 320 RU. Label broken inside a word: D03-COMPATIBILITY/matrix 320 LV, RU; D03-QUICKSTART/routes, D02-RELEASES/compatibility-summary, both 320 RU. The same pages at 390 are right, and so was D03-PROTOCOL/states/320_light_ru in run2. Five app pages at 320 RU (D05, D06, D10, D12, D13) are right | At a required width the limit of an operation, the retry rule and the next state cannot be read. It is a regression of this commit | In `9b0b1a5`, `design/preview/src/site/site.css` gives the cell one column at 24rem while `design/components/data.css` still puts the value in column 2. `293ce2e` moves every value to column 1. Accept it only on new 320 frames of these pages, and add a check for text that overlaps inside a box: the width check cannot see this |
| D16-V-001 | P1 | D16-AGENT-LOGIN | unknown-rest | "Ready plugins and their limits": "Example Shop, L3, Orders and refunds. No direct change of stock"; "Example CMS, L1, Sign-in only: no transactions". The cards: Refund "Not proven yet" (D03-INTEGRATION/partial-operations); a CMS draft is proven at L3 (D03-COMPATIBILITY/pass) | A site owner picks a plugin for refunds that nobody has proven. The registry is meant to be the one source (K05), and this page keeps its own copy | Take both rows from the registry: "Orders. Refund: not proven yet"; "Sign-in and drafts" |
| D14-V-001 | P2 | D14-DIRECTORY | search, card, none, no-match | 1280 light and dark, 1920 RU: a head set larger and lower than on the other public pages, one outlined button, then an empty right half. The page named "Atlas" shows no seal, though the seal is the identity of an agent everywhere else | It looks generated, and it is the page where a stranger first meets an agent | Put the seal of Atlas in the right half with only its published ring lit; use the head of the other object pages |
| D03-V-001 | P2 | D03-INTEGRATIONS | all, filtered, no-match | The lead says "Find your platform". The first screen has the button "Generate an adapter" and the legend "What the levels mean"; no platform, search or filter. After filtering, "Showing 2 of 17" stands near y=1170 at 390, under the same legend | The page explains its marks before it answers the question it asks. The generator, the last resort, is the main action | Put the filter and the first entries beside the head; move the legend under the catalog |
| D03-V-002 | P2 | D03-API | endpoint, errors | "422 The terms break a rule of the grant"; the PRD gives 422 to an unsupported guarantee, and in the story an offer above the grant needs a decision and is not refused. `terms_changed` is a 409 in the list of problems, while the endpoint page returns `state: review`. The unclear result after admission (202 with operation_id) is missing | A client treats a decision as an error, and has no answer for the one case where a repeat is dangerous | Follow the PRD: 422 for the guarantee, `review` as an outcome, 202 with "look the operation up" |
| D03-V-003 | P2 | D03-DOCS | article, copied, runtime-switched | "Connect a forum at L1", step 2: "Allowed: Read threads, write drafts". D03-QUICKSTART/l1-forum: "Level 1 is sign-in only". D03-COMPATIBILITY/pass: "Write a draft", L3 | The reader cannot tell which level a draft needs | Drop drafts from the L1 article, or say that they need L3 |
| D03-V-004 | P2 | D03-INTEGRATION, D02-SELFHOST | install, download-unavailable; default | Main action "Build from source", then "No built package exists yet. Build it from source instead", then in small type "The build target is not in the repository yet". Self-host: "Only the local demo runs today" and, just above, "No release is published yet. Commands in the docs are examples" | The offered way out does not exist, and it is unclear whether the demo can be run | One sentence at the top of each page says what runs today. No main button for a build that cannot be made |
| D03-V-005 | P3 | D03-DOCS | index | No entry for confirmed revocation, simulation, granted against effective rights, or the dispute packet; `/revocations` and `/policy-simulations` are not in the excerpt | | Four short pages, or four links |
| D03-V-006 | P3 | D03-VERIFY | packet-dispute/1920_light_ru | «Отличается от согласованног / о» | | Wider column or a shorter word |
| D03-V-007 | P3 | D03-INTEGRATION, D03-BENCHMARKS | install/1280_light_en, report/1280_dark_en | Old template, empty right half | | Accept as work pages, or reuse the card and the ruler |
| D02-V-002 | P3 | D02-COMMUNITY | default, also 320_light_lv | "ViktorsBaikers/PactLa / tch" breaks inside the name of the product | | Break after the slash |
| D02-V-003 | P3 | D02-RELEASES | detail | "Checksum: Matches the file you downloaded" reads as a check already made, of a file that is not published | | "Compare it with the file you download" |
| D02-V-004 | P3 | D02-HOME | what-the-site-sees, no-script | "every connection", then three services; Linnet Air, the next example on the page, is missing. The first lines of no-script stand too close | | Add Linnet Air |
| D02-V-005 | P3 | D02-STATUS | partial; degraded, incident | "Not loaded" where the system says "Did not load"; email late since 13:22 in one state and 13:58 in the other, on one day | | One wording, one time |
| D02-V-006 | P3 | D02-SUPPORT | unverified-contact | "A support case, with a number" as plain text, a link on the other state | | Say why it is not open |
| D14-V-002 | P3 | D14-DIRECTORY, D03-COMPATIBILITY | card/1280_light_en, 1920_light_ru; matrix/768_light_ru | Dates break: "12 Dec / 2026", «3 / ноября / 2026» | | Keep a date on one line |

D14-V-001 and D03-V-001 rest partly on my judgment against the design rules. The others rest on words or pixels in the frames.

##### First screens, both themes

| Page | Judgment |
|---|---|
| Home | Strong; keep it. One headline, one sentence, two actions, the seal. "What the site sees" explains the product without text. Dark is as good as light |
| Agent sign-in (choose, models) | Good. The lit core is L1, the open rings are what comes later: the object carries the meaning |
| Security, Cloud, Status | Good. Three readings of one seal. Side by side they are close to a formula, but each caption makes its seal say something of its own |
| Compatibility, Self-host, Releases | Good. The card with the woven band is a real object. The empty checksum lines of "no release" are the best detail of the site |
| Support, benchmark method | Good and quiet |
| Integrations | Good object, wrong task first (D03-V-001) |
| Docs, Quickstart, Protocol, Playground, Verify | Reading and work pages; no picture needed. Clear |
| Directory | Fails (D14-V-001) |

#### 4. Journeys, features and handoffs

Only the steps on my screens were judged.

| Path | Result |
|---|---|
| J01 and H1, step 1 | Hold. Home has the two actions; by the inventory they open D09-AGENTS/first-run and D16-AGENT-LOGIN/choose |
| J04, last step | Holds. The receipt is committed, effect_count 1 |
| J10 and H3, step 1 | Hold. The forum is first, no organization is needed. The article on the same task contradicts the level of drafts (D03-V-003) |
| J10, alternative no-readback | Holds: L4 is not announced |
| F-01, F-10, F-21 (verifier) | Hold, for receipts and packets, offline and with an archived key |
| F-02, F-07, F-31 (playground, visitor) | Hold. 199.00 to 206.00 EUR, nothing charged; a lost confirmation is "not known"; no script and reduced motion are drawn |
| F-08 (integration to install) | Breaks at install: no package and no build target (D03-V-004). It is said, but late |
| F-11 (docs) | Holds at 390 and above. At 320 its tables break (D02-V-001) |
| F-12 (benchmarks) | Holds. No speed is claimed |
| F-13, F-23, F-26, F-34 | Their single steps here: nothing new found; not traced again |
| F-35 (public and legal pages) | Holds |
| K01 revocation confirmed by the service | Barely stated: the access switch on the home page and one line at L2. Nothing false. No page explains it (D03-V-005) |
| K02 simulation of a policy | Not stated on the public site |
| K03 granted against effective rights | Only as a path in the API excerpt, `/connections/{id}/effective-access`, "What was allowed, and what holds at the service" |
| K04 dispute packet | Holds. ZIP is accepted; five separate verdicts; one original is missing and is named; 206.00 agreed, 213.00 charged |
| K05 compatibility registry | Holds between the registry, the cards and the reports: version, place, date, action, expiry, partnership apart. Breaks at Agent sign-in (D16-V-001). The level and the account model are not columns of the matrix |

#### 5. What I did not open

- Opened: 273 different frames of run3, on contact sheets, many of them only in part. 268 are of my groups, 5 of other groups for comparison. One frame of run2 was opened for comparison.
- Every one of my 164 states was opened at least once, most of them only at 390 light EN. The other 1,593 of the 1,861 frames of my states were not opened.
- 768 light RU: one frame. 1920 light RU: five. 390 dark RU: eight. 768 dark LV: six. 390 light LV: none. A fault that lives only there may have escaped me.
- At 320, D02-V-001 was seen on the frames it names. Other site tables use the same rule and were not opened at 320: D02-SUBPROCESSORS/list, D02-RELEASES/detail (table part), D03-BENCHMARKS/raw, D03-COMPATIBILITY/detail and others.
- The effect of `293ce2e` was read in the source, not seen.
- The filter of the matrix was not seen open. The CLI, D14-PACKET and the steps of journeys outside my groups were not opened.
- Links were read in the inventory, not clicked. Keyboard, focus order, screen reader, zoom, motion and contrast were not tested.
- I am not a native editor of Russian or Latvian.
- Nothing was built, run or rendered, and no file of the repository was changed.

<a id="d01"></a>

### D01 · Decision and result: fourth audit

Reviewer: d01 and d08, fresh. Evidence: frames of run 52964471006 on commit 9b0b1a5, read as contact sheets tiled from the downloaded frames. Frame paths are relative to `run3/frames/`; where none is named, it is `1280_light_en`. I am not a native editor of Russian or Latvian: I judged sense, facts and layout, not style.

#### 1. Verdict

The group is close to approval: all five P1 of the third audit are fixed, and no page I opened claims an outcome, a charge or an end of access that it cannot know. One P1 is left, the clock of the two-person approval, and the rest are P2 where two pages of the same event disagree.

The three worst things:

1. In a two-person approval the command starts at 14:12 and the second person approves at 14:16 (D01-V-001).
2. The same evidence, booking and charge read but no ticket, is "Facts match" on one page and "Not known: facts are missing" on another (D01-V-002).
3. A guidebook charged at 14:05 is on the trip and on its own receipt, and missing from the activity log and from the latest operations on Home (D01-V-003).

How it looks: calm, legible, the outcome is at the top. Receipts still say each state twice, in the strip and again at each section, and are long for it (2,500 px and more on a phone).

#### 2. Earlier findings

##### Findings of the third audit, P1 and P2

| ID | Was | Verdict | What the frame shows | Frame |
|---|---|---|---|---|
| D01-T-001 | P1 | Fixed | "Paid, the ticket is not confirmed" is the same on the page, in the operator view, in the history and in the email; acceptance without a reading is a state of its own | D01-RESULT/stages, stages/320_light_lv, D06-OPERATION/ticket-pending, D08-EMAIL-RESULT/ticket-pending |
| D01-T-002 | P1 | Fixed | No amount is invented, no reason is chosen in advance | D01-DISPUTE/compose-unknown, /320_light_ru |
| D01-T-003 | P1 | Fixed | `ofr_8h3n6q`, shown 14:45, decide by 15:10, 25 minutes left | D01-APPROVE/new-offer, /320_light_ru, /1920_light_ru |
| D01-T-004 | P1 | Fixed | Agent, connection, basis, group and closing time are on all five receipts | D01-RECEIPT/sold-out/320_light_lv, revoked/320_light_lv, no-effect/320_light_lv, unavailable/390_dark_ru, refund/768_dark_lv |
| D01-T-005 | P1 | Fixed | "Not known until the server answers", for the record and for the sending | D01-APPROVE/submitting, /320_light_lv |
| D01-T-006 | P2 | Fixed | The closed operation has its own number, `op_7n4b2j9s` | D01-RESULT/superseded |
| D01-T-007 | P2 | Fixed | Recovered, hotel and guidebook open their own receipts | D01-RECEIPT/recovered/320_light_ru, hotel/390_dark_ru, book/1920_light_ru |
| D01-T-008 | P2 | Fixed | Ways into the three pages exist | D01-RESULT/committed-match |
| D01-T-009 | P2 | Fixed | "Open the dispute" leads to the open one | D01-GROUP/needs-attention |
| D01-T-010 | P2 | Fixed | Found at 14:52, the investigation is closed | D01-RESULT/found-late/320_light_ru, D01-HISTORY/found-late/1920_light_ru |
| D01-T-011 | P2 | Fixed | Four histories, each with its own last entries | D01-HISTORY/receipt-retrying/768_dark_lv, receipt-no-reply/390_dark_ru, receipt-undelivered/320_light_ru, signature-open/320_light_lv |
| D01-T-012 | P2 | Partly | Operation, time, environment and outcome are there. The four new outcomes still end at "Go to Home", without history | D01-RESULT/card-changed/768_dark_lv, post-published/768_dark_lv, shop-new-match/768_dark_lv, new-offer-match/390_dark_ru |
| D01-T-013 | P2 | Fixed | 37 minutes left; "Offered and now" | D01-APPROVE/one-time/390_dark_ru, D01-DIFF/none-of-three/390_dark_ru |
| D01-T-014 | P2 | Fixed | "Each item has its own decision" on both pages | D01-DIFF/all-changed/1920_light_ru |
| D01-T-015 | P2 | Fixed | The page says what withdrawing does | D01-REQUEST-NEW/not-sent, withdrawn/320_light_lv |
| D01-T-016 | P2 | Fixed | "Approved, but expired before sending" is a page of its own | D01-RESULT/expired-approved/320_light_ru |
| D01-T-017 | P2 | Fixed | Imported, never signed, not judged by PactLatch | D01-RECEIPT/legacy-unsigned |
| D01-T-018 | P2 | Fixed | 118.00 EUR, inside the 190.00 that were left | D01-RESULT/revoked-before-send, D13-REVOKE/result |
| D01-T-019 | P2 | Fixed | Alex Morgan first, Mara Lind second, also in the email. The clock is a new finding, D01-V-001 | D01-APPROVE/recorded-second/320_light_lv |
| D01-T-021 | P2 | Fixed | Ticket and receipt 14:14, acknowledged 14:15 | D01-RESULT/committed-match, D01-HISTORY/timeline/320_light_ru |
| D01-T-022 | P2 | Fixed | Same group on all four pages; Linnet Air acknowledges at 14:25 | D06-OPERATION/indeterminate, D06-RECONCILE/match, D06-REDELIVER/acknowledged |
| D01-T-023 | P2 | Fixed | "Group grp_2h6n8v" is a row on paper | D08-PRINT/effect/Letter_en, masked/A4_ru, unknown/Letter_en |
| D01-T-024 | P2 | Fixed | The offline check is about `pkt_6r1y4b`: 1 original missing, 206.00 against 213.00. The button itself was not followed | D03-VERIFY/packet-dispute |

##### Older P1 and P2 that the third audit left open

| ID | Was | Verdict | What the frame shows | Frame |
|---|---|---|---|---|
| A-005, A-006, A-008, A-009, A-017 | P1, P2 | Not judged | Link targets, run metadata, focus and keyboard cannot be seen in frames | none |
| A-013 | P2 | Fixed | The approval now has its address row too | D01-APPROVE/forbidden |
| A-015 | P2 | Partly | The result still loads as six lines for a long page | D01-RESULT/loading |
| A-023 | P2 | Fixed | See T-013 | D01-APPROVE/one-time |
| A-035 | P1 | Fixed | See T-004 | same frames |
| A-047 | P2 | Fixed | Environment on group, comparison, dispute and refusals | D01-GROUP/pending-items/320_light_lv, D01-DENY/denied-second/320_light_lv |
| Q-010 | P2 | Open | Unchanged values stand between the two columns: "299.00 EUR" under neither "Agreed" nor "Now" | D01-DIFF/all-changed/1920_light_ru, fee-changed |
| Q-018 | P2 | Partly | Right on the approval pages; in the cabinet notices still end short of the facts | D01-HISTORY/live |
| Q-019 | P2 | Partly | The entry of 14:10 still leaves "EET." alone on its line | D01-HISTORY/timeline/320_light_ru |
| N-010 | P2 | Fixed | See T-003 | D01-APPROVE/new-offer |
| N-013 | P2 | Partly | Each section repeats the state of the strip above it | D01-RECEIPT/sold-out/320_light_ru |
| N-015 | P2 | Fixed | See T-014 | D01-DIFF/all-changed |

P3 of the third audit: T-025 to T-034, T-037 to T-039 and T-041 to T-044 are answered. T-035 is partly answered (pending-verification says "If you revoked the grant" to everybody). T-036 is partly answered (the histories of a dispute and of a refund have no receipt entries). T-040 is partly answered, see D08-N-010. T-020 was not judged again. Q-039 is open (D01-RECEIPT/masked/320_light_ru). N-021 is fixed.

Rows that the third audit had already closed were not tested one by one. I saw no relapse in the frames I opened.

#### 3. New findings

| ID | Priority | Screen | State | Evidence | Effect | Fix |
|---|---|---|---|---|---|---|
| D01-V-001 | **P1** | D01-APPROVE, D01-RESULT | recorded-second, then queued, executing, committed-match | recorded-second: "Second approval: Mara Lind, 29 Dec 2026, 14:16 EET". The event "second approved" of two-person-waiting leads to queued ("You approved 206.00 EUR at 14:12 EET", no second person), then executing: "Started 29 Dec 2026, 14:12 EET", then committed-match: booking and charge read 14:13, receipt acknowledged 14:15. Neither the result nor the receipt it opens names Mara Lind | In F-15 the airline is asked four minutes before the second person agrees. The evidence contradicts the rule the feature exists for, and the approval that made it lawful is not in the record | Give this path its own queued and result state with 14:16 and both names, or move the second approval before the sending; the receipt names both |
| D01-V-002 | P2 | D01-HISTORY, D01-RESULT, D01-RECEIPT | live; recovered, found-late, new-offer-match | HISTORY/live at 14:13: "Read the booking back for 206.00 EUR… Facts match." Its button "Open the result" opens stages: "Fact check: Not known: facts are missing". RESULT/recovered, found-late and new-offer-match say "Done", "Facts match", "All items done" from booking and charge only, with no word about a ticket; RECEIPT/recovered is issued on that, while the email ticket-pending says that the receipt comes after the ticket. D06-RECONCILE/match does the same | One rule, two answers: a reader cannot tell whether a booking without a ticket is complete | Say in one place whether the ticket is a required fact. Then add the ticket row to the three results and the receipt, and in HISTORY/live write "Booking and charge match; the ticket is not known yet", as ticket-open already does |
| D01-V-003 | P2 | D01-RESULT, D01-RECEIPT (with D13, D04) | book-match, book | `op_3k8w5r1b`, Paper Lantern, 18.50 EUR, charged 29 Dec 14:05, `rcp_2j6v9n4e`. D13-ACTIVITY/timeline, "What Atlas did", 9 actions, has no such row; its only Paper Lantern order is `op_7b3d2e9f` of 27 Dec. D04-HOME/default lists 14:08 and 13:50 as "The 2 latest operations". D13-REVOCATION/unreachable gives 27 Dec, 16:05 as the last observation there | A paid order is missing from the record that is meant to be complete | Add the row to D13 and D04, 10 actions, and correct the last observation |
| D01-V-004 | P2 | D01-RECEIPT, D01-HISTORY | dead-letter, receipt-undelivered | "Linnet Air has not received this receipt"; "Every attempt to deliver the receipt failed". The email D08-EMAIL-OPS/dead-letter says "the recipient never acknowledged it", and the delivery that the page opens for operators, D06-REDELIVER/detail, shows two answers "200 without the ACK contract" | A missing acknowledgment is told as a missing receipt | "Linnet Air has not acknowledged this receipt"; "No attempt was acknowledged" |
| D01-V-005 | P2 | D01-GROUP | independent-mixed | The trip is "Partly done", the flight is done, the hotel waits. The flight row opens committed-match: "Group: All items done", and "Open the trip" there opens the completed trip. In the story the hotel is approved at 14:08, before the flight | One press away the waiting hotel is done | Let the row open a result with "Partly done", or make the flight the waiting item |
| D01-V-006 | P2 | D01-RECEIPT | hotel | "Acknowledged by Hotel Linden 29 Dec 2026, 14:10 EET". The email hotel-committed and D13-ACTIVITY/basis-hotel say 14:09 | Two times for one acknowledgment in H2 | 14:09 on the receipt |
| D01-V-007 | P2 | D01-APPROVE | new-offer, reached from RESULT/expired-approved | expired-approved: "You approved in time, at 14:12 EET". "Ask for new terms" leads to requested and to new-offer: "Earlier offer `ofr_5p8d2w`, closed without approval" | The page denies an approval the person gave | "closed, nothing was sent", which is true on both paths |

P3, one line each:

- D01-V-008 · D01-DENY/reason-saved: Atlas and Linnet Air "get it together with your refusal", but the receipt it opens, RECEIPT/refusal, does not show the reason.
- D01-V-009 · D01-REQUEST-NEW/confirm: "Back to the decision" always opens the offer of 199.00 EUR, also when the person came from revision 2.
- D01-V-010 · D01-RESULT/accepted-differs: only RECEIPT/unknown and the page itself lead to it.
- D01-V-011 · D01-GROUP/pending-items: the guidebook waits for admission after the flight was sent at 14:12; its receipt says it was read at 14:05.
- D01-V-012 · D01-DISPUTE/compose-unknown: offers "Another term… differ from what was agreed" when no term has been read.
- D01-V-013 · D01-RESULT/queued: "Revoke the grant" is offered for an operation that runs on a one-time permission, not on the grant.
- D01-V-014 · `design/flows.md`: F-15 names RESULT/denied (now second-refused), F-16 names new-revision (now new-offer) and RESULT/expired (now expired-approved).

Counts: P0 0, P1 1, P2 6, P3 7.

#### 4. Journeys, features, handoff

| Path | Result |
|---|---|
| J02 | Holds: `member-42`, right given 13:23, 22.50 EUR approved 14:12, read 14:13, `op_2d7e4b9a`, `rcp_9k4s7u2d` up to D13-ACTIVITY/basis-order |
| J03 | Holds in the decisions and sums (299.00, 14:08, 317.50 charged, 516.50 agreed). The guidebook is missing from the record afterwards (D01-V-003) |
| J04 | Holds: 14:12, 14:20, 14:21, 14:25, one booking, one recipient. The ticket is never mentioned (D01-V-002). Step 7, D03-VERIFY/valid, is a sample receipt `rcp-demo-0006`, not this one |
| J07 | Holds from the decision through stages, flight-open, the operator page and the email to the timeline. HISTORY/live is off the path and contradicts it (D01-V-002) |
| J08, R4 | Hold: `op_8e2f5a7c`, 199.00 EUR, 13:50, nothing charged, in recovery, result and queue |
| R5 | Holds, steps 2 to 11; same remark as J04 |
| H2 | Holds up to the receipt; breaks there by one minute (D01-V-006) |
| J01, J05, J06, J09, J10, R1 to R3, R6, R7, H1, H3 to H6 | No step in D01 by the tables of flows.md |
| F-02, F-03, F-05 to F-07, F-14, F-16, F-18 | The D01 steps hold in the frames; F-05 with D01-V-005, F-16 with D01-V-007 |
| F-04 | Holds: 118.00 stopped, 206.00 already sent and not known, 190.00 closed |
| F-15 | **Breaks at step 5**, RESULT/queued (D01-V-001) |
| F-17 | Step 9, budget-exceeded, holds. Step 7, D01-HISTORY/basis, shows an operation that did not run under the grant, while the step says it did |
| K04 | Holds: `dsp_3c8w5x`, `pkt_6r1y4b`, 213.00 against 206.00, exported 15:30, other services not named |
| K01 | Holds where D01 touches it: Linnet Air has nothing to confirm |
| K02, K03, K05 | Not followed in this round |

#### 5. What I did not open

Opened for this report: 312 of 2,974 frames of D01. All 260 states once at 1280_light_en; besides that 15 at 320_light_lv, 12 at 320_light_ru, 12 at 390_dark_ru, 7 at 768_dark_lv, 6 at 1920_light_ru. Each of the 31 states added since 5642069 was seen in English and in one more variant.

Not opened: every 1280_dark_en, 390_light, 768_light_ru and 320_light_en frame of D01; D01-EVIDENCE in any variant but 1280_light_en; the other variants of the states above. Of the neighbour groups 71 frames were opened, 1280_light_en only (listed in d08.md). Links, focus, keyboard, zoom and motion were not tried: nothing was run. Where a page leads was read from the committed inventory. Text sizes were not measured. The width of every D01 frame was read from its file header and agrees with its name.

<a id="d04-d09"></a>

### D04 and D09, audit of run 52964471006 (commit 9b0b1a5)

Frames are named `screen/state/width_theme_locale`; EN means `1280_light_en`. All are from run3.

#### 1. Verdict

All P1 of the last audit are fixed in the frames: the home names the right decision and amount, the banners tell the real pause and the real support access, and recovery has a way in and a page for two lost keys. What is left are six P2, all at a border with another group, where the next page has another date, version or list.

Three worst things:

1. Revoking the key of Server on 30 Dec leads to a recovery that was opened on 29 Dec (D09-V-002).
2. With both keys lost, the stay "Being established" at Hotel Linden is not mentioned again (D09-V-003).
3. The agent registered on 3 Nov is version 1.9, and one click later 2.1, a version declared on 14 Dec (D09-V-001).

Counts: new P0 0, P1 0, P2 6, P3 3.

How it looks: these pages do not look generated. Home is the densest and has one clear first action. The pages of one sentence (withdrawn invitation, not for this account) are bare, and that suits them.

#### 2. Earlier findings

| ID | Verdict | Note | Frame |
|---|---|---|---|
| D04-T-001 (P1) | Fixed | "Flight booking, 206.00 EUR, 7.00 EUR more than you agreed", and the seat of 13:50 as "Flight not booked" | D04-HOME/default/EN, 390_dark_ru, 768_dark_lv, 1920_light_ru, partial/320_light_ru, stale, offline, reopen/EN |
| D04-T-002 (P1) | Fixed | Elin Sato, 12:44, two actions | D04-SHELL/writes-paused/EN, 320_light_ru |
| D04-T-003 (P1) | Fixed | Mara Lind, 29 Dec 13:00 to 30 Dec 13:00 | D04-SHELL/support-present/EN, 320_light_lv |
| D09-T-004 (P1) | Fixed | Ways in from the agent, from the list of installations and from the revoked server. The dates of the last one: D09-V-002 | D10-AGENT/overview, D10-INSTANCES/list, D10-INSTANCES/server-revoked/EN |
| D09-T-005 (P1) | Fixed | Eight pages of their own that name both keys and 30 Dec | D09-RECOVERY/keys-lost/768_dark_lv, keys-confirmed/320_light_lv, keys-restored/320_light_ru, keys-unconfirmed/390_light_lv |
| D04-T-006 (P1) | Fixed | Back to the request that waited | D04-SIGNIN/returned/EN, session-expired/EN |
| D09-T-007 | Fixed | Name and identifier on two lines, identifier whole | D09-AGENTS/list/EN, same-name/390_dark_ru |
| D04-T-008 | Fixed | The run of the invited person stays in Fernhill Labs; a new organization has its own start | D04-ONBOARD/service/EN, done/EN, new-organization/320_light_ru |
| D04-T-009 | Fixed | Each row opens its own result or is no link | D04-HISTORY/list/EN, D04-HOME/default/EN |
| D09-T-010 | Fixed | One clock, 3 Nov 2026, 13:45 to 14:15. The version is left: D09-V-001 | D09-NEW/connect-existing/EN, D09-CLAIM/offline/EN, D09-NEW/created/EN |
| D09-T-011 | Fixed | The command comes first, with copy and expiry | D09-RECOVERY/ownership-confirmed/EN, command-expired/320_light_lv |
| D09-T-012 | Fixed | No import on personal pages | D04-AGENTS/active/EN |
| D09-T-013 | Fixed | A report after the retry and a list with the imported ones. Residue: D09-V-004 | D09-IMPORT/report-complete/768_dark_lv, retrying/320_light_lv, D15-ORG-AGENTS/imported/EN |
| D09-T-014 | Fixed | Both pages say it was not asked yet | D09-RECOVERY/issuer-gone/EN, D15-MIGRATION/plan/EN |
| D04-T-015 | Fixed | Nothing live under "without a connection" | D04-ORG-SELECT/offline/EN, stale/EN, D04-AGENTS/offline/EN |
| D04-T-016 | Fixed | "Idris Vale, owner" | D04-INVITE/valid/320_light_lv |
| D04-T-017 | Fixed | The note has its own line | D04-SHELL/test/EN, org-menu/EN |
| D09-T-025 | Fixed | Opens the agent without access | D09-AGENTS/no-connections/EN, D10-AGENT/no-access/EN |
| D09-T-018, D04-T-020, T-021, T-022 (P3) | Fixed | | D04-ONBOARD/trial/EN, D04-RECOVERY/completed/EN |
| D09-T-019 (P3) | Fixed | The block scrolls and does not break inside the code; at 320 the code runs past the edge | D09-NEW/headless-code/320_light_en |
| D04-T-023 (P3) | Not judged | The email was not opened | none |
| D04-T-024 (P3) | Partly | The button is an outline now. The page still names neither who invited nor a date | D04-INVITE/expired/EN, revoked/EN |
| A-005, A-010, A-011 (P1) | Fixed | A lost answer says "Not known: it may be revoked already" and can be sent again or withdrawn | D09-RECOVERY/not-sent/EN, deadline-passed/EN, D09-IMPORT/not-sent/EN |
| A-069 (P1) | Fixed | "a revocation cannot be sent, and nothing is revoked" beside the held button | D04-AGENTS/partial/EN, offline/EN |
| A-071 to A-074 (P1) | Fixed | Seen on list, code and created. The pages details and privacy: details opened, privacy not | D09-AGENTS/list/EN, D09-NEW/headless-code/EN, created/EN |
| A-075, N-001 (P1) | Fixed | The dialog is whole in three languages, focus on "Keep the key" | D09-RECOVERY/confirm/320_light_en, 320_light_ru, 320_light_lv |
| A-076 (P1) | Fixed | Code, attempts, time | D09-RECOVERY/pending/EN |
| A-077 (P1) | Fixed | "PactLatch names nobody here" | D04-RECOVERY/idp-managed/EN |
| A-078 (P1) | Fixed | «Вы ещё не вошли: PactLatch никого не впускает по письму» | D04-RECOVERY/link-opened/390_dark_ru |
| A-079, A-082, Q-001 (P1) | Fixed | | D04-ONBOARD/service/EN, D09-IMPORT/report/EN, D04-HOME/reopen/EN |
| N-002, N-004 (P1) | Fixed | Old key ended at 2 of 3, "may still accept the old key" | D09-RECOVERY/unconfirmed/EN, ownership-confirmed/EN |
| N-003 (P1) | Fixed | The request can be opened though the operations did not load | D04-HOME/partial/320_light_ru, D04-AGENTS/partial/EN |
| N-005, N-006 (P1) | Fixed | File name kept | D09-IMPORT/not-sent/EN |
| A-006, A-008, A-009, A-017 | Cannot tell | Not visible in a frame | none |
| A-023 | Partly | The named breaks are gone; D09-V-001 to V-004 are new | part 3 |
| A-089 | Fixed | The history has refused and unacknowledged ones | D04-HISTORY/list/EN |
| Q-005 (P1) | Fixed | "Go to sign-in" is an outline on expired and withdrawn | D04-INVITE/expired/EN, revoked/EN |
| Q-019 | Fixed | Full dates | D04-SETTINGS/saved/EN, D04-DEVICES/ended/EN, D09-RECOVERY/keys-lost/EN |
| N-009 | Partly | The dates agree, the version does not: D09-V-001 | D09-NEW/created/EN, D10-AGENT/no-access/EN |
| N-012, N-015, N-020, N-021 | Fixed | As T-004, T-015, T-007, T-019 | same frames |
| N-026, N-028, N-030 (P3) | Fixed | The chip has its own line; "Atlas" in the path is a link | D09-RECOVERY/confirm/320_light_ru, D09-RECOVERY/not-sent/EN |
| N-027 (P3) | Open | The menu of workspaces covers the title at 1280 | D04-SHELL/org-menu/EN |
| N-031 (P3) | Changed | Another case form now. For a native editor | D04-INVITE/valid/320_light_lv |

All other rows of audit3 (A-013 to A-020, A-026, A-027, A-083 to A-090, Q-010 to Q-035, N-007 to N-025) were "Fixed" there. I saw no regression on the pages opened and did not repeat each check row by row.

#### 3. New findings

| ID | Priority | Screen, state | Evidence | Effect | Fix |
|---|---|---|---|---|---|
| D09-V-001 | P2 | D09-NEW/created, owner-confirm; D09-CLAIM; against D10-AGENT/no-access and D09-AGENTS/no-connections | `D09-NEW/created/EN` and `D09-CLAIM/offline/EN`, 3 Nov 2026: "Version 1.9, Not verified", "Laptop, active". "Open Atlas" opens `D10-AGENT/no-access/EN`: "2.1, not verified", installations "None can act yet". 2.1 was declared on 14 Dec 2026 | One click after the registration the agent has another version and no active installation. It looks as if something was changed (J01, H1, H2) | 1.9 and "Laptop active, no access yet" on the two following pages |
| D09-V-002 | P2 | D10-INSTANCES/server-revoked to D09-RECOVERY/pending | server-revoked: key removed "30 Dec 2026, 12:00", Quay Forum 12:01. "Get Server a new key" opens pending: revoked "29 Dec 2026, 14:10 EET", Quay Forum 14:10 | The recovery begins a day before the revocation that causes it | A state of its own dated 30 Dec, or another target |
| D09-V-003 | P2 | D09-RECOVERY/keys-lost, keys-restored, keys-withdrawn, keys-unconfirmed | `D10-INSTANCES/keys-lost/EN`: "Already sent: Reserve a stay at Hotel Linden, 30 Dec 11:58, Being established". None of the keys-pages says a word on it. The pages for one key have the row "Already sent" (`D09-RECOVERY/unconfirmed/EN`) | The owner loses sight of a booking that may cost money, at the moment when no key can ask for it | The row "Already sent" with its present state on the four pages |
| D09-V-004 | P2 | D09-IMPORT/report, report-complete to D15-ORG-AGENTS/imported | "A new record joins the list of service agents once its installation proves its key". The list one click later has "6 service agents, 3 of them imported", one with "Waits for proof of its key". The header says Test while the records are Live | The rule and the list say the opposite (H5) | "A new record is in the list at once and cannot act until its key is proved"; environment Live |
| D04-V-001 | P2 | D04-ONBOARD/new-organization | EN, 320_light_ru, 768_light_ru: step 1 of the first run of Harbor Lane Studio. Its buttons leave for the list of integrations and the documentation, or "Later" to the personal home. By the inventory nothing leads to step 2. ONBOARD/service of Fernhill Labs names a third way, "an imported schema", and leads to D05-CONNECT/method | The owner of a new organization has a run of five steps that ends at the first. (Not P1: F-01 is drawn for the invited developer and is whole) | "Connect a test service" to D05-CONNECT/method as in ONBOARD/service, and the event "The service is connected" |
| D04-V-002 | P2 | D04-ONBOARD/agent, trial, done | agent and trial: "Quay Forum, Connected" in Fernhill Labs. done: "Open the services" opens `D05-SERVICES/list/EN`: Stores desk, Linnet Air, Hotel Linden | The service of the trial is gone when the person looks for it | The trial on Stores desk, or Quay Forum in the list |

P3, one line each:

- D04-V-003 SHELL/session-expiring (EN, 320_light_lv): "Review and decide" is a text link under a filled "Revoke all access", though the decision is what brought the person here.
- D04-V-004 HISTORY/list: rows without a link give no reason.
- D04-V-005 HOME/reopen: the two operations are plain text and the grants are gone; on HOME/default they are links and are there.

#### 4. Journeys, features and handoffs

| Path | Verdict |
|---|---|
| J01, R1, H1 | The clock holds: 3 Nov 2026, 13:45, 13:52, 14:02, 14:11. Break: the version, D09-V-001 |
| H2 | Joined now: HOME/empty, AGENTS/no-connections, D10-AGENT/no-access, D11-LINK/handoff-hotel. 299.00 of 300.00 EUR, visitor-17, 14:08, `op_6j3t9p2v`, `rcp_8k2f5w7d`. Breaks: the version, and the identifier in the operator's queue (D06-V-004) |
| H5 | Joined: IMPORT/report, retrying, report-complete, D15-ORG-AGENTS/imported. Break: D09-V-004 |
| J05 (its D04 part) | Holds: "Revoke all access" on every state of the list, offline with its reason |
| R3, H3, H4 | Hold in the pages of D04 |
| F-01 | Holds for the invited developer, SIGNIN to ONBOARD/service to D05-CONNECT/method. Weak at the last page (D04-V-002) and for a new organization (D04-V-001) |
| F-09 (invitation) | Holds: valid, accepted, forbidden, expired, revoked |
| Recovery of one and of two keys | One key holds. Two keys hold on their own; the borders break at D09-V-002 and V-003 |
| K01, K04 | Hold where D04 shows them: one decision, one amount, one deadline (206.00 EUR, 14:40) |
| K02, K03, K05 | No page of their own in D04 and D09; not judged here |

The budget "300.00 of 300.00 EUR" at Hotel Linden beside a stay of 299.00 EUR is right: by STORY4 the stay was a decision given once and the grant is unused.

J02 to J04, J06 to J10, R2, R4 to R7 and H6 have no step of their own in D04 or D09.

#### 5. What was opened and what was not

D04: 59 frames opened, of 49 states out of 142. Every state added since `5642069` and every screen was opened at least once. Not opened in any variant:

- D04-AGENTS: empty, error, filtered, filtered-empty, forbidden, loading, reopen
- D04-DEVICES: end-confirm, error, forbidden, loading, partial, reopen, stale
- D04-HISTORY: empty, error, filtered-empty, forbidden, loading, offline, reopen, stale
- D04-HOME: error, forbidden, loading, no-agents
- D04-INVITE: error, loading, not-sent, offline, reopen, stale, used
- D04-ONBOARD: error, forbidden, loading, offline, reopen, stale, trial-ack-pending, trial-failed, trial-running
- D04-ORG-CREATE: error, forbidden, form, invalid, loading, not-sent, offline, reopen, stale
- D04-ORG-SELECT: empty, env, error, forbidden, loading, partial, reopen, unavailable
- D04-RECOVERY: error, link-expired, loading, not-sent, offline, reopen, request, sent
- D04-SETTINGS: default, error, forbidden, loading, not-sent, offline, reopen, stale
- D04-SHELL: error, forbidden, live, loading, nav-mobile, reopen, switch-confirm, test-owner
- D04-SIGNIN: default, error, idp-denied, interrupted, loading, offline, reopen, signed-out, state-invalid, to-idp

D09: 57 frames opened, of 41 states out of 89. Every state added since `5642069` and every screen was opened at least once. Not opened in any variant:

- D09-AGENTS: error, first-run, forbidden, loading, offline, pending-claims, reopen
- D09-CLAIM: cancelled, claimed, code-used, declined, error, forbidden, loading, quota, reopen, stale, waiting
- D09-IMPORT: error, forbidden, invalid, loading, offline, reopen, stale
- D09-NEW: declined, error, expired, forbidden, instance-mismatch, issuer-unavailable, loading, method, not-sent, offline, owner-scope, privacy, reopen, resume, stale, two-devices
- D09-RECOVERY: error, forbidden, loading, offline, reopen, stale, withdrawn

Read as committed: the inventory, `design/flows.md`, `DESIGN.md`, the D04 and D09 parts of `HALLMARK.md`. Not read: `PRODUCT.md`, `PRD.md`, the rest of `HALLMARK.md`.

Most frames were looked at on contact sheets of 4 to 7 frames made with ffmpeg, at reduced size, with header and footer cut on the wide ones. A fault of one or two pixels, a contrast or a hairline could escape me. Nothing was run: no keyboard, no screen reader, no click. Transitions are from the inventory. I am not a native editor of Russian or Latvian.

<a id="d05"></a>

### D05, audit of run 52964471006 (commit 9b0b1a5)

Frames are named `screen/state/width_theme_locale`; EN means `1280_light_en`. All are from run3.

#### 1. Verdict

The settings of an organization now tell one story: versions, keys, recipients and policies end on a list that shows the change, and a lost answer is never called a result. Two P1 are left: a member cannot be removed because the step the page asks for exists nowhere, and Hotel Linden is "read only" here while it takes bookings everywhere else.

Three worst things:

1. MEMBERS/list says "Deactivate it first" for two members and no page can do that (D05-V-001).
2. SERVICES/list calls Hotel Linden "Off, read only" at 14:09; a room was booked there at 14:08 (D05-V-002).
3. The audit log of 29 Dec leaves out acts that other pages call recorded (D05-V-004).

Counts: new P0 0, P1 2, P2 3, P3 5. Earlier findings: no P0 or P1 row is left open except what is named as "Partly" below.

How it looks: calm and consistent, not generated. Dense: MEMBERS/list at 1280 (seven columns, cells of four lines), ROLES/matrix (32 rights, very long at 320 but in order). Plain, not empty: the "No answer came" and "withdrawn" pages.

#### 2. Earlier findings

##### From audit3

| ID | Verdict | Note | Frame |
|---|---|---|---|
| D05-T-001 (P1) | Fixed | The history after a publication shows version 7, after a rollback version 8; recipients end on list-resumed and list-changed | POLICIES/history-published/1920_light_ru, POLICIES/history-rolled-back/320_light_ru, SUBSCRIPTIONS/list-resumed/EN, list-changed/768_dark_lv |
| D05-T-002 (P1) | Fixed | Tomas Reiniks does nothing after 13:23 on the pages opened; Mara Lind and Idris Vale act | MEMBERS/list/EN, CREDENTIALS/revoke-not-sent/390_dark_ru, POLICY-PUBLISH/rolled-back/EN |
| D05-T-003 (P1) | Fixed | The agent without a curator is named in the dialog and the result | MEMBERS/remove-confirm/EN, MEMBERS/removed/1920_light_ru |
| D05-T-004 (P1) | Fixed | Issued 13:41, read 13:42, revoked 14:05. One residue in TEST/revoke-not-sent, D05-V-003 | TEST/issue-revoked/EN, AUDIT/list/EN |
| D05-T-005 (P1) | Fixed | The test has its row `op_6a1c9d3e`, "the test of req_st_5521" | IMPORT/parsed/EN, TEST/passed-ack/EN, D06-QUEUE/all/EN |
| D05-T-006 (P2) | Partly | Most result lists keep their actions. Only CI pipeline can be rotated or revoked on the list of credentials; the other rows have no action and no reason | CREDENTIALS/list/390_dark_ru, list-rotated/768_dark_lv |
| D05-T-007 (P2) | Fixed | The second value has its own line | CREDENTIALS/list-rotated/768_dark_lv, AUDIT/list/EN |
| D05-T-008 (P2) | Fixed | The refusal is at 14:05, after the offer of 14:02 | ROLES/same-decision/EN, AUDIT/list/EN |
| D05-T-009 (P2) | Fixed | `cred_test_ci_40` in the log | AUDIT/denied-attempts/EN |
| D05-T-010 (P2) | Fixed | The receipt is that of the flight of 28 Dec, `rcp_3h8v5q2n` | CONFIG-TRANSFER/import-review/EN |
| D05-T-011 (P2) | Fixed | 70% to the owner and administrators; 90% or 100% to operators too | NOTIFY/not-saved/EN |
| D05-T-012 (P2) | Fixed | The form opens with the present value; the paused recipient is drawn | SUBSCRIPTIONS/edit/EN, list-paused/320_light_ru |
| D05-T-013 (P2) | Fixed | A sentence about the future; rule of the field stated | AGENT-APPS/suspend-confirm/EN, list-suspended/768_dark_lv |
| D05-T-014 (P2) | Fixed | WRITE/held-tests is drawn | WRITE/held-tests/320_light_lv |
| D05-T-015 (P2) | Fixed | The name is masked | TEST/last-unit/EN |
| D05-T-016 (P2) | Fixed | One name, `stores/api-token`, and a page where the value is set | MAP/save-failed/EN, CONFIG-TRANSFER/secret-saved/320_light_lv |
| D05-T-017 (P2) | Fixed | "100 synthetic requests made for this test" | POLICY-SIM/ready/EN |
| D05-T-018 (P2) | Fixed | "In force everywhere by 14:35 EET" | POLICY-PUBLISH/rollback-confirm/EN, rolled-back/EN |
| D05-T-019, T-020, T-021 (P3) | Fixed | The tests: 6 of 12 passed, "Test 7 of 12 is running" | TEST/running/EN |
| D05-T-022 (P3) | Fixed | On a stale list of services nothing is a live link | SERVICES/stale/EN |
| D05-T-023 (P3) | Fixed | "An owner or an auditor exports it whole"; the matrix limits the operator to assigned operations | CONFIG-TRANSFER/export/EN, ROLES/matrix/320_light_ru |

##### Rows that audit3 left "Partly" or "Open"

| ID | Verdict | Note | Frame |
|---|---|---|---|
| A-011 (P1) | Fixed | The grave acts have "No answer came" and a withdrawal page each | PRODUCTION/enable-not-sent/320_light_ru, WRITE/disable-not-sent/390_dark_ru, POLICY-PUBLISH/approve-not-sent/390_dark_ru, SIGNING-KEYS/plan-not-sent/390_dark_ru |
| A-079 (P1) | Fixed | No button to a personal workspace of another person | SERVICES/list/EN |
| N-011 (P1) | Fixed | As D05-T-001 | POLICIES/history-published/1920_light_ru |
| N-017 (P1) | Fixed | The report behind the link is of the same combination | SERVICES/compatibility/EN, D03-COMPATIBILITY/detail/390_light_en |
| A-005 | Fixed | As N-017 and D05-T-005 | same frames |
| A-012 | Partly | The matrix has 32 rights; I read it whole at 320 RU and `appeals.decide`, `registrations.moderate` and `support.handle` are not among them. They may belong to the cloud operator; the page does not say so | ROLES/matrix/320_light_ru |
| A-014 | Partly | Stale is right. Offline still gives no time: "This is the copy loaded before the connection was lost" (D04 and D06 name the time) | SIGNING-KEYS/offline/EN, CREDENTIALS/offline/EN |
| A-015 | Partly | A caption and dashed lines of no particular page | SIGNING-KEYS/loading/EN, TEST/loading/EN |
| A-020 | Partly | At 320 "operations.read_s / ensitive" and "deliveries.redelive / r" still break inside the word. At 390 they are whole | AUDIT/list/320_light_en, 320_light_ru, 390_dark_ru |
| A-023 | Partly | The named breaks are gone; the new ones are D05-V-002 to V-005 | part 3 |
| A-026, Q-020, Q-021 | Not judged | A matter of language; I am not a native editor | none |
| A-100 | Partly | Page number and filter; a typed range was not seen, the filter is folded in the frames | AUDIT/list/320_light_en |
| Q-001 | Fixed | Every standard state opened has its own sentence | SERVICES/stale/EN, SIGNING-KEYS/stale/EN |
| Q-005, Q-028, N-035 | Partly | Dependent buttons keep their place on stale and partial. On "opened again" the main button still moves under the table | AUDIT/reopen/EN |
| Q-006 | Partly | The dotted ring still stands for refused, sold out, not accepted and unknown on one table | MAP/errors/EN |
| Q-008 | Partly | One fact over two lines ("Version 7 / Draft") | POLICY-SIM/ready/EN |
| Q-010 | Open | Unchanged values float between the two columns | MANIFEST/compare/EN, MAP/save-failed/EN |
| Q-012 | Open | One service of three opens, no list can be sorted, no reason is given | SERVICES/list/EN |
| Q-013 | Fixed where opened | One crumb, no "Clear the filter" without a filter | AUDIT/list/390_dark_ru |
| Q-019 | Fixed | Full dates | AUDIT/denied-attempts/EN |
| N-007 | Fixed | The 15 minutes are named before and after | POLICY-PUBLISH/published/320_light_ru, rollback-confirm/EN |
| N-026 | Fixed | The pause has a result | SUBSCRIPTIONS/list-paused/320_light_ru |
| N-032 | Fixed | "A test agent, no real one", "Made up too, not shown" | POLICY-SIM/transition-review/EN |
| N-034 | Fixed | «По поручению, в его пределах» is whole | POLICY-EDIT/editing/320_light_ru |
| N-038 | Fixed | "47 minutes old" over "Checked 13:23 EET" | SIGNING-KEYS/stale/EN |
| N-045 | Fixed | The form opens with the present value | SUBSCRIPTIONS/edit/EN |
| N-049 | Open (P3) | "Demonstration data: every number here is made up and measures nothing" on most pages | NOTIFY/rules/EN |
| N-050 | Fixed | The order of the running tests holds | TEST/running/EN |
| N-053 | Open | `services.enable_write` and `issue_equipment` are in the body face in the dialog | WRITE/confirm/320_light_ru |
| N-054 | Fixed | The name of a member stays in its column | AUDIT/list/320_light_en |
| N-056 | Fixed for two of three | Ops hook `evt_test_8k2d`, ERP `evt_test_8k3f`. Receipt archive was not opened | SUBSCRIPTIONS/test-ok/EN, retest-ok/EN |
| N-066 | Partly | In order and filtered, still many screens long at 320 | ROLES/matrix/320_light_ru |
| A-006, A-008, A-009, A-017 | Cannot tell | Not visible in a frame | none |

The rows audit3 already called "Fixed" (A-004, A-010, A-013, A-016, A-018, A-019, A-022, A-025, A-066, A-091 to A-099, A-102 to A-105, A-108 to A-110, Q-007, Q-022, N-001 to N-006, N-008 to N-010, N-012 to N-016, N-018 to N-025, N-027 to N-031, N-033, N-036, N-037, N-039 to N-044, N-046 to N-048, N-051, N-052, N-055, N-057 to N-065, N-067, N-068): I saw no regression on the pages I opened, and I did not repeat each check row by row. Repeated by name: N-001 (P1) Fixed, CREDENTIALS/revoke-not-sent/390_dark_ru; N-008 (file name kept) not repeated.

#### 3. New findings

| ID | Priority | Screen, state | Evidence | Effect | Fix |
|---|---|---|---|---|---|
| D05-V-001 | P1 | MEMBERS/list; also list-invited, role-changed, removed, request-withdrawn, offline | `D05-MEMBERS/list/EN`: Removal of Elin Sato and Priya Nair reads "Deactivate it first" (320_light_ru «Сначала деактивировать», 768_dark_lv "Vispirms deaktivizēt"). No page and no control deactivates a member. ROLES/matrix gives `members.manage` only "Invite, change a role, remove". The row has no link to the directory. In the inventory `deactivated` is reached only from D15. The source of a role differs too: the list says "invitation" with a live "Change role", `D05-MEMBERS/directory-managed` says "Company directory, group pactlatch-admins" and "What the directory controls cannot be changed here", and the log of 13:23 says "SCIM synchronization" | An administrator who must take a person out has an instruction and no way to follow it. That is a dead end on an access task | Either an act "Deactivate" with its dialog, result and "No answer came", or "Deactivate in the company directory" as a link to D15-DIRECTORY-SYNC. One source of the role for each member on every page |
| D05-V-002 | P1 | SERVICES/list (also partial, stale); ACTIONS/list; PRODUCTION/checklist | `D05-SERVICES/list/EN`: "Two may write; Hotel Linden is read only", `observe`, "Off, read only", checked 14:09. `D05-ACTIONS/list/EN`: `reserve_room`, "Read only since 9 Dec". `D05-PRODUCTION/checklist/EN`: "Read only: write is not enabled, nothing to test". Against it, in the same Fernhill Labs, Test: `D06-QUEUE/all/EN` `op_4e9b2c7f`, Hotel Linden, "Done", 14 min before 14:22; `D04-HOME/default/EN` "Room reserved, Hotel Linden, 299.00 EUR, 29 Dec 2026, 14:08"; also `op_0d5b8f31` and `op_6c4f2b90` | The page that says who may change something is untrue about one service of three, and a contract test is skipped for a service that takes bookings and money | Hotel Linden: write on, `remote`, with its contract tests, on the three pages. Or give the bookings another organization everywhere |
| D05-V-003 | P2 | TEST/revoke-not-sent | EN and 320_light_ru: "Sent 29 Dec 2026, 14:10 EET, Elin Sato", "In force ... as last known, 14:10". "Send it again" leads to TEST/issue-revoked: revoked at 14:05; the log also has 14:05 | The second request succeeds five minutes before the first was sent | Send at 14:04, last known 14:04 |
| D05-V-004 | P2 | AUDIT/list | "Entries of 29 Dec 2026, newest first", rows 14:08 to 10:40 on EN, 320_light_en and 390_dark_ru. Missing between them: the pause of 12:44 (D06-CONTROLS/paused), support access of 13:00 (D06-SUPPORT-ACCESS/active), the curator handover of 13:24, the issue of 13:41. The page promises "None is changed or removed" | The one page that must be complete is not. An auditor would conclude that the pause was not recorded | Add the acts, or show the page of a filter and say so in the caption |
| D05-V-005 | P2 | AUDIT/list, row 10:40 | "Elin Sato, Resent a receipt, `dlv_5t2k8m`, Right deliveries.redeliver". `D06-SUPPORT-SESSION/operation/768_light_ru`: 5 attempts, the last on 28 Dec 16:20. `D06-MONITOR/alert/EN`: "While the recipient is isolated nothing is sent to it", isolated since 28 Dec 16:20 | The log holds a sending that by the other two pages cannot have happened | Another delivery in the log, or the row out |

P3, one line each:

- D05-V-006 CREDENTIALS/list: rows other than CI pipeline have no action and no reason (rest of T-006).
- D05-V-007 CONFIG-TRANSFER/secret-edit has no "No answer came" page; the other saves have one.
- D05-V-008 SUBSCRIPTIONS/isolated: "After 24 hours without an ACK" a receipt leaves, while the attempts ran out after about six hours (10:13 to 16:20).
- D05-V-009 SUBSCRIPTIONS/list-added/320_light_ru: Ops hook has the last ACK at 14:08 but the cursor `evt_3n9q1r`, the event of 28 Dec.
- D05-V-010 POLICY-PUBLISH/rollback-withdrawn (EN, 320_light_ru): the state after the withdrawal was "read again on 29 Dec 2026, 14:10 EET", the minute of the publication; the rollback itself is of 14:20 on rolled-back.

#### 4. Journeys, features and handoffs

| Path | Verdict |
|---|---|
| J06 step 5, ROLES/same-decision | The decision and the reason agree with the log (14:05, `ofr_5p8d2w`). The path back to MEMBERS breaks at D05-V-001 |
| J08, R4 (last unit) | Holds: `iss_7c41`, one unit, 13:41, 13:42, 14:05. Two residues: D05-V-003, and the issue lies inside the pause (D06-V-001) |
| J10 | Holds from D16-WIZARD/metadata-connector over IMPORT/parsed and TEST/passed-ack to the row in D06-QUEUE/all. Same conflict with the pause |
| H5 | Holds through MEMBERS and AGENT-APPS in names and times |
| F-01 | Holds step by step. Steps 3 and 4: CONNECT/method, IMPORT/upload, IMPORT/parsed; 5 and 6: MAP; 7 and 8: TEST/running, passed-ack; 10: exported |
| F-19 to F-24 (settings, policy, keys, members, log) | Hold, except members at D05-V-001 and the log at D05-V-004 |
| F-30, step at SERVICES | Breaks: "Write: On" for Stores desk and Linnet Air at 14:09 during the pause, not a word on it (D06-V-001) |
| K01 | Holds in what D05 shows of it |
| K02 to K05 | No page of D05 is theirs alone; not judged here |

J01 to J05, J07, J09, R1 to R3, R5 to R7, H1 to H4 and H6 have no step of their own in D05 beyond the pages named above.

#### 5. What was opened and what was not

D05: 266 frames opened, of 225 states out of 400. Every state added since `5642069` and every screen was opened at least once. Not opened in any variant:

- D05-ACTIONS: empty, error, forbidden, loading, offline, partial, reopen, stale
- D05-AGENT-APPS: connect, empty, error, forbidden, list-registered, loading, offline, partial, register-not-sent, reopen, stale
- D05-AUDIT: error, filtered-empty, forbidden, loading, offline, stale
- D05-CONFIG-TRANSFER: error, export-not-sent, forbidden, import, import-invalid, loading, offline, reopen, stale, upload-failed
- D05-CONNECT: error, forbidden, loading, offline, reopen, stale
- D05-CREDENTIALS: empty, error, forbidden, loading, partial, reopen, revealed-closed
- D05-IMPORT: error, forbidden, invalid, loading, offline, parsing, reopen, stale, too-large, upload-failed
- D05-MANIFEST: empty, error, forbidden, loading, offline, partial, stale
- D05-MAP: error, error-edit, error-field, errors-saved, field-edit, fields-saved, file, forbidden, loading, offline, reopen, stale, unknown-fields
- D05-MEMBERS: forbidden, invitation-withdrawn, invite, invite-not-sent, loading, partial, reopen, stale
- D05-NOTIFY: error, forbidden, loading, offline, reopen, stale
- D05-POLICIES: empty, error, loading, offline, partial, reopen, stale
- D05-POLICY-EDIT: error, forbidden, loading, not-saved, offline, reopen, stale
- D05-POLICY-PUBLISH: error, forbidden, loading, offline, reopen
- D05-POLICY-SIM: error, failed, forbidden, loading, offline, reopen, running
- D05-PRODUCTION: blocked, confirm, error, forbidden, loading, offline, reopen, stale
- D05-QUOTAS: error, forbidden, loading, offline, reopen, stale
- D05-ROLES: error, forbidden, loading, offline, reopen, stale
- D05-SERVICES: empty, error, forbidden, loading, offline, reopen
- D05-SIGNING-KEYS: active, archived, error, forbidden, kms-unavailable, partial, reopen, rotation-plan
- D05-SUBSCRIPTIONS: add-not-sent, empty, error, forbidden, loading, offline, partial, reopen, test-new-ok, unconfirmed
- D05-TEST: error, forbidden, offline, reopen, sandbox-unreachable
- D05-WRITE: disable-confirm, error, forbidden, loading, locked-tests, reopen, stale, unsupported

Read as committed: the inventory, `design/flows.md`, `DESIGN.md`, the D05 part of `HALLMARK.md`. Not read: `PRODUCT.md`, `PRD.md`, the rest of `HALLMARK.md`.

Most frames were looked at on contact sheets of 4 to 7 frames made with ffmpeg, at reduced size, with header and footer cut on the wide ones. A small fault of one or two pixels, a contrast or a hairline could escape me. Nothing was run: no keyboard, no screen reader, no click. Transitions are from the inventory. I am not a native editor of Russian or Latvian.

<a id="d06"></a>

### D06, audit of run 52964471006 (commit 9b0b1a5)

Frames are named `screen/state/width_theme_locale`; EN means `1280_light_en`. All are from run3 unless said otherwise.

#### 1. Verdict

One operation now keeps its group, amounts, support access and receipt over the console, the emails and the workspace of the owner, and the unreadable revocation page is readable. Three P1 are left, all about a stop or a health claim that other pages contradict: the pause that stops nothing, a delivery panel that is healthy while two receipts are lost, and a withdrawn question whose sending is not told.

Three worst things:

1. Writes to `book_flight` and `issue_equipment` are "not admitted" since 12:44, and four of them are in the queue at 13:41, 13:56, 14:04 and 14:12 (D06-V-001).
2. "Every receipt was acknowledged" and "Undelivered receipts 2" for the same quarter of an hour (D06-V-002).
3. DISPUTE/filing-withdrawn says the dispute "is not filed" though the question may have left (D06-V-003).

Counts: new P0 0, P1 3, P2 4, P3 5. Earlier: D06-T-002 is Partly, N-030 is Worse.

How it looks: result pages, dialogs and withdrawals are calm and clear. Dense: ENVIRONMENT/incident, COST and QUEUE/all (long runs of equal rows). Looks generated: only the loading pages, which are the same dashed lines for every screen (COMPENSATE/loading/320_light_ru).

#### 2. Earlier findings

| ID | Verdict | Note | Frame |
|---|---|---|---|
| D06-T-001 (P1) | Fixed | "grp_2h6n8v, item 1 of 3" on all pages of the operation | OPERATION/indeterminate/EN, RECONCILE/confirm/EN, no-effect/EN, stale/EN, source-unavailable/EN |
| D06-T-002 (P1) | Partly | The unknown outcomes are 3 on the alert and in the queue. The delivery panel now contradicts the alert, D06-V-002 | MONITOR/alert/EN, ack-age/EN, draining/EN, source-down/EN |
| D06-T-003 (P1) | Fixed | A settled operation is read again as settled | RECONCILE/confirm-settled/320_light_ru, settled-match/390_light_lv |
| D06-T-004 (P1) | Fixed | Mara Lind, 29 Dec 13:00 to 30 Dec 13:00 on every page and in both emails | SUPPORT-ACCESS/active/320_light_lv, SUPPORT-SESSION/active/EN, D04-SHELL/support-present/EN, D08-EMAIL-ADMIN/support-granted and support-ended/html_600_light_en |
| D06-T-005 (P1) | Fixed | 206.00 EUR paid, only the ticket not known, on the three pages in a row | D13-ACTIVITY/flight-open/EN, OPERATION/ticket-pending/390_dark_ru, D08-EMAIL-RESULT/ticket-pending/html_600_light_en |
| D06-T-006 (P1) | Fixed | One pause: Elin Sato, 12:44, two actions. That it stops nothing is new, D06-V-001 | CONTROLS/paused/390_dark_ru, D04-SHELL/writes-paused/EN |
| D06-T-007 | Fixed | "as last known at 14:24" | REDELIVER/not-sent/EN, COST/no-limit-not-sent/EN |
| D06-T-008 | Fixed | The number of sendings is stated | REDELIVER/ready/EN |
| D06-T-009 | Fixed | "Facts match" above and below | DISPUTE/resolution-not-sent/320_light_lv |
| D06-T-010 | Fixed | The saved text and its time | DISPUTE/answer-saved/EN |
| D06-T-011 | Fixed | Reservations and payments are both named as read | RECONCILE/no-effect/EN |
| D06-T-012 | Fixed | One history of the delivery; "2 undelivered, 4 newer wait" | SUPPORT-CASE/thread/EN, SUPPORT-SESSION/operation/768_light_ru, MONITOR/alert/320_light_ru |
| D06-T-013 | Fixed | The created organization has its page | CLOUD-ORGS/created/1920_light_ru |
| D06-T-014 | Fixed | A page of its own for the gap, and its result | RECOVERY/feed-gap/768_dark_lv, feed-read/320_light_lv |
| D06-T-015 | Fixed | `op_8e2f5a7c`, 13:50, 199.00 EUR on both | RECOVERY/reconciled/EN, D01-RESULT/sold-out/EN |
| D06-T-016 | Fixed | What is replaced and replayed is stated | ENVIRONMENT/restore-confirm/EN |
| D06-T-017 | Fixed | Both actions held | OPERATION/offline/EN |
| D06-T-018 | Fixed | Second values stay in their column | QUEUE/all/390_light_lv, 320_light_ru, EXPORT/scope-limited/320_light_ru |
| D06-T-019 | Fixed | The reason has its row | RETENTION/hold-lifted/768_dark_lv |
| D06-T-020 | Fixed | Row `op_6a1c9d3e` | QUEUE/all/EN |
| D06-T-021, T-023, T-024, T-025, T-027 (P3) | Fixed | The text box shows whole lines | EXPORT/list/EN, COMPENSATE/not-allowed/EN, DISPUTE/file/320_light_ru, ENVIRONMENT/public-update/EN |
| D06-T-022 (P3) | Partly | The runbook lists 12 Dec and the drill of 31 Dec 2026, which lies ahead | RECOVERY/runbook/EN |
| D06-T-026 (P3) | Open | A link "Only eu-north" above the filter by region | CLOUD-ORGS/list/EN |
| A-004 (P0) | Fixed | "Не загружено" in every missing place, dependent values out, dependent actions held | QUEUE/partial/768_light_ru, ENVIRONMENT/partial/768_light_ru |
| N-003 (P1) | Fixed | Nothing is printed over the names of the sites. D13-REVOCATION/overdue is right at 768 RU; its 768_dark_lv frame was not opened | REVOCATIONS/overdue/768_dark_lv, 768_light_ru, 390_dark_ru, 320_light_ru |
| A-011 (P1) | Fixed for the pages named then | Input kept, no outcome claimed, trace ID. Five acts still have no such page, D06-V-005 | DISPUTE/escalation-not-sent/EN, RETENTION/hold-not-sent/EN, SUPPORT-CASE/not-sent/EN |
| A-005, A-010, A-025, A-080, A-081, A-111 to A-113 (P1) | Fixed | Seen unchanged | REVOCATIONS/overdue/EN, REVOCATIONS/registrations/EN |
| A-006, A-008, A-009, A-017 | Cannot tell | Not visible in a frame | none |
| A-012, A-013, A-016, A-018, A-019, A-022, A-026, A-114 to A-119, A-123 to A-126 | Fixed | Fixed in audit3; no regression on the pages opened, not repeated row by row | DISPUTE/resolution-not-sent/320_light_lv, COMPENSATE/completed/EN |
| A-014 | Fixed | Offline pages say when the copy was loaded | DISPUTE/offline/EN ("29 Dec 2026, 15:06"), OPERATION/offline/EN, RECOVERY/offline/EN |
| A-015 | Partly | Generic dashed lines, no four-fact strip | RECONCILE/loading/EN, INVESTIGATE/loading/EN, COMPENSATE/loading/320_light_ru |
| A-020 | Partly | `req_LA- / 88213` still splits at 1280 | DISPUTE/file/EN, DISPUTE/filed/EN |
| A-023 | Partly | The named breaks are gone; D06-V-001, V-002 and V-004 are new | part 3 |
| A-127 | Fixed | As T-018 | QUEUE/all/390_light_lv |
| Q-013 | Fixed | No "Clear the filter" without a filter | REVOCATIONS/queue/EN |
| Q-032 | Fixed | The log is folded: "Open the log: 9 entries". The page is still long | ENVIRONMENT/incident/EN |
| Q-006, Q-011, Q-012, Q-016, Q-019, Q-020, Q-023, Q-033 | Fixed | No regression on the pages opened, not repeated row by row | QUEUE/all/1920_light_ru |
| N-015 | Partly | A second notice inside the page says the same again: "The cost of traffic / Did not load", "The integration quality panel / Did not load" | COST/partial/EN, MONITOR/partial/EN |
| N-027, N-034, N-037 | Fixed | | QUEUE/waiting-ack/320_light_lv |
| N-030 | Worse | In the run before, the names on the filtered list were links. Now none is, and on the whole list only Saltmarsh. See D06-V-006 | CLOUD-ORGS/filtered/EN (run2 and run3) |

Other N rows that audit3 called "Fixed": no regression seen, not repeated row by row.

#### 3. New findings

| ID | Priority | Screen, state | Evidence | Effect | Fix |
|---|---|---|---|---|---|
| D06-V-001 | P1 | CONTROLS/paused, RECOVERY/feed-read, ENVIRONMENT/incident against QUEUE/all, OPERATION/overview, D05-SERVICES/list | `D06-CONTROLS/paused/EN`: "New writes to book_flight and issue_equipment are not admitted in Test", since 29 Dec 2026, 12:44 EET. `D06-RECOVERY/feed-read/EN`, 14:16: the pause of 12:44 still holds. `D06-QUEUE/all/EN`, 14:22, Test: `op_9f3k7c2a` Linnet Air, 10 min (approved and sent 14:12); `op_4c8a1e6d` Linnet Air, 18 min; `op_5d2e9b7a` Stores desk, 26 min, "Sent, not verified yet"; `op_6a1c9d3e` Stores desk, 41 min, "Done". `D05-SERVICES/list/EN`, 14:09: both "On", no word on the pause. "To write controls" on MONITOR/alert opens CONTROLS/running: "Writes are on for every scope in Test" | The emergency stop is shown as working while bookings and issues go out. An operator cannot trust it, and the main story of the product (J04, J08, J10) runs inside a pause | End the pause before 13:41 on all pages and show the later incident pages as "resumed at ...", or set the pause in another environment or on an action the story does not use. MONITOR/alert opens the state in force |
| D06-V-002 | P1 | MONITOR/cdc-gap, MONITOR/source-down against alert, ack-age, draining | Same day, same quarter of an hour, 13:55 to 14:10, Test. cdc-gap and source-down: "Delivery: Within limits. Every receipt was acknowledged with a matching digest". `D06-MONITOR/alert/320_light_ru`: «Недоставленные квитанции, сейчас 2», since 28 Dec 2026, 16:20 | A false all-clear about receipts on the page where one looks for trouble | Delivery "Needs attention, 2" on the two pages |
| D06-V-003 | P1 | DISPUTE/filing-withdrawn; weaker in DISPUTE/not-sent and INVESTIGATE/request-withdrawn | EN and 390_dark_ru: "The dispute is open and is not filed with Linnet Air"; "If the first request arrived: It is taken back". By DISPUTE/filed the question goes out at once: "The question went to Linnet Air at 15:10 EET with four facts". The withdrawal is of 15:12. INVESTIGATE/request-withdrawn does the same with the question to Mara Lind | The page denies something it cannot know. If the first request arrived, Linnet Air has the question and four facts of the order, and may answer | "The withdrawal was recorded at 15:12 EET. If the question had already gone to Linnet Air, Linnet Air has it and is told that it is withdrawn." State of the dispute: "Open; not known whether the question left" |
| D06-V-004 | P2 | QUEUE/all, waiting-ack, partial against D01-RESULT/hotel-match and D13-ACTIVITY/flight-open | The stay of 14:08 at Hotel Linden, item of the group of the flight, is `op_4e9b2c7f` in `D06-QUEUE/all/EN` ("All items done", 14 min before 14:22) and `op_6j3t9p2v`, `rcp_8k2f5w7d`, 299.00 EUR, 14:08 in `D01-RESULT/hotel-match/EN` and `D13-ACTIVITY/flight-open/EN` | The person names one number to support, the operator sees another | `op_6j3t9p2v` in the queue |
| D06-V-005 | P2 | CONTROLS/resume-confirm, SUPPORT-ACCESS/revoke-confirm, CLOUD-ORG/suspend-confirm, ENVIRONMENT/switch-confirm, RETENTION/delete-confirm | By the inventory each leads only to success or back. D05 has "No answer came" for every act of this weight. (CLOUD-ORG/suspend-confirm and RETENTION/delete-confirm: read in the inventory only, the frames were not opened) | After a lost answer the operator does not know whether writes run, support is still inside or data is being deleted, and no page tells what to do | The same "No answer came" page as CONTROLS/pause-not-sent |
| D06-V-006 | P2 | CLOUD-ORGS/list, filtered | filtered: no name is a link. list: only Saltmarsh Outfitters. Brindle ("Suspended") and Northgate ("Deletion scheduled") cannot be opened, no reason | The two organizations that need an eye are the two one cannot open | Every name a link, or the reason in the row |
| D06-V-007 | P2 | QUEUE/dead-letter, partial-groups, waiting-ack | `D06-QUEUE/dead-letter/EN`: "The other two wait for erp.fernhill.example"; `op_3a9c2f6b` and `op_5e1b9a4d` are plain text there, links in QUEUE/all. MONITOR/alert ("See undelivered receipts") and D05-SUBSCRIPTIONS/isolated lead here because of just these two. The row on waiting-ack is no link either | The alert ends on a list whose rows for it do not open (F-07) | Links on the three lists |

P3, one line each:

- D06-V-008 CLOUD-ORGS/created: the path reads "Organizations / Organizations".
- D06-V-009 COMPENSATE/request-withdrawn: "none was sent to Linnet Air" is true only because the owner had not decided; say that.
- D06-V-010 CONTROLS/pause-not-sent: the notice says "Send it again", the button "Review the pause".
- D06-V-011 The emails say "journal" where the console says "audit log" (D08-EMAIL-ADMIN/support-ended).
- D06-V-012 RECONCILE/unit-match names a second request `req_st_5522` that no list has.

#### 4. Journeys, features and handoffs

| Path | Verdict |
|---|---|
| J04, R5 (unknown outcome) | Holds: `op_9f3k7c2a`, item 1 of 3, 206.00 EUR reserved, next reading 14:20, deadline 14:42. The operation runs inside the pause (V-001) |
| J05 (revocation) | Holds: 12:00, overdue 12:00:30, 2 of 3 at 12:07, Paper Lantern later, appeal APL-0462 |
| J07 | Holds through D13, D06 and the email |
| J08, R4 | Holds on `op_8e2f5a7c` and `iss_7c41`. Same conflict with the pause |
| J10 | Holds to the row in the queue. Same conflict with the pause |
| R3 | Holds |
| R6 | Holds: APL-0457, `tsg_8m4q1x`, 31 Dec 2026, 10:00 |
| R7 | Its D06 states exist; it breaks nowhere beyond part 3 |
| H2 | The operator end breaks at V-004: another identifier |
| H3, H4 | Hold |
| F-07 (lost ACK) | Content holds, breaks at the click from the list: V-007 |
| F-18, F-24, F-25, F-27, F-28, F-29 | Hold |
| F-30 (pause and recover) | Breaks at V-001 and V-002 |
| K01, K04 | Hold. K04: packet with 213.00 charged and 206.00 agreed, released by the owner |
| K02, K03, K05 | No page of their own in D06; not judged here |

J01 to J03, J06, J09, R1, R2, H1, H5 and H6 have no step in D06.

#### 5. What was opened and what was not

D06: 193 frames opened, of 164 states out of 368. Every state added since `5642069` and every screen was opened at least once. Not opened in any variant:

- D06-CLOUD-ORG: abuse-report, delete-confirm, delete-reason, deleted, deletion-scheduled, dismiss-confirm, dismissed, error, export, export-ready, limit, limit-not-saved, limit-saved, loading, offline, reopen, restrict-confirm, stale, suspend-confirm, update
- D06-CLOUD-ORGS: empty, error, forbidden, loading, offline, partial, reopen, self-host, stale
- D06-COMPENSATE: error, forbidden, offline, stale
- D06-CONTROLS: error, forbidden, loading, offline, optimizations, reopen, stale
- D06-COST: at-100, at-70, at-90, empty, error, forbidden, limit, limit-not-sent, limit-saved, loading, reopen, stale
- D06-DISPUTE: answer-not-sent, answer-source-saved, close-confirm, empty, error, escalate, escalation-recorded, forbidden, loading, partial, reopen, resolution-recorded, stale
- D06-ENVIRONMENT: duty, duty-message, duty-message-not-sent, duty-message-sent, empty, error, forbidden, loading, offline, public-update-confirm, public-update-not-sent, public-update-sent, reopen, rollback-confirm, runbooks
- D06-EXPORT: empty, error, expired, failed, forbidden, loading, offline, queued, ready, reopen, request-not-sent, stale
- D06-INVESTIGATE: error, forbidden, offline, reopen, stale
- D06-MONITOR: empty, error, fairness, forbidden, loading, offline, reopen
- D06-OPERATION: cancelled, error, forbidden, loading, new-version, new-version-created, reopen, stale, unmask-confirm, unmask-denied, unmasked
- D06-QUEUE: empty, error, filtered, filtered-empty, forbidden, loading, offline, reopen, stale
- D06-RECONCILE: error, forbidden, offline, reopen
- D06-RECOVERY: error, forbidden, loading, reopen, stale
- D06-REDELIVER: conflict, endpoint-down, error, forbidden, loading, offline, reopen, stale
- D06-RETENTION: cleanup-report, delete-confirm, error, forbidden, loading, offline, stale, subject, subject-delete-confirm, subject-deleted, term, term-not-sent, term-saved
- D06-REVOCATIONS: empty, error, forbidden, loading, offline, partial, reopen
- D06-SEARCH: empty, error, external, forbidden, internal, loading, offline, partial, stale
- D06-SUPPORT-ACCESS: error, forbidden, loading, offline, reopen, stale
- D06-SUPPORT-CASE: assigned, awaiting-customer, closed, compose, delete-confirm, deleted, diagnostics, error, forbidden, loading, offline, packet-end-confirm, packet-ended, partial, reopen, reopened, replied, reply-not-sent, reply-undelivered, resolved, stale, support-view
- D06-SUPPORT-SESSION: error, forbidden, loading, offline, reopen, stale

Read as committed: the inventory, `design/flows.md`, `DESIGN.md`, the D06 part of `HALLMARK.md`. Not read: `PRODUCT.md`, `PRD.md`, the rest of `HALLMARK.md`.

Most frames were looked at on contact sheets of 4 to 7 frames made with ffmpeg, at reduced size, with header and footer cut on the wide ones. A fault of one or two pixels, a contrast or a hairline could escape me. Nothing was run: no keyboard, no screen reader, no click. Transitions are from the inventory. I am not a native editor of Russian or Latvian.

<a id="d07"></a>

### D07: fourth audit, run 52964471006 on `9b0b1a5`

Frames are under `run3/frames/`. Without a variant, the frame is `390_light_en.png`.

#### 1. Verdict

All six P1 of the third audit are fixed: every host has its own operation, terms, amounts, receipt, dispute and new request, the external profiles lead to their own results, and the framed approval at 320 px shows both buttons whole. No P0 was found; three P1 remain, all contradictions between pages of one host, and the lists of agents are still one WordPress list under ten names.

The three worst things:

1. WHMCS confirms a paid period until 5 February at 14:13; the invoice is paid at 15:10 (`D07-V-001`).
2. Shopify is asked for "three kinds of access and nothing more", without payments, and the app then cancels an order and returns 46.00 EUR (`D07-V-002`).
3. At Fernhill Labs stores the personal agent Atlas works as "Stores clerk (service agent)" since 3 Nov 2026; elsewhere that work belongs to the service agent Ledger, and Atlas has four connections, none of them there (`D07-V-003`).

#### 2. Earlier findings

| ID | Was | Verdict | Frame and what it shows |
|---|---|---|---|
| D07-T-001 | P1 | Fixed | `D07-*-OP/dispute`, `dispute-opened`, `D07-EMBED-RECEIPT/dispute`: own operation, terms and sums. SHOPIFY `op_9b4a7e1c`, `dsp_2p6r7t`; the embed is about #1042, 22.50 against 24.00. Rest: V-008 |
| D07-T-002 | P1 | Fixed | `D07-EXT-META/uploaded`, `-BILLING/captured`, `-GOOGLE/event-created`, `-COMMERCE/address-before-ship`, `-YOUTUBE/published`, each with its own receipt; BOOKING goes to `D01-RESULT/hotel-match`, 299.00 EUR |
| D07-T-003 | P1 | Fixed | `D07-WOO-OP/changed`, `D07-EMBED-APPROVAL/changed`, `D01-APPROVE/shop-changed`: shipping 4.50 to 6.00, total 22.50 to 24.00 on all three |
| D07-T-004 | P1 | Fixed | `D07-*-OP/awaiting-new`: new terms, asked again 14:08. `changed`: "Nobody is asked until then" |
| D07-T-005 | P1 | Fixed | `D07-WP-AGENTS/role-changed` (also 320_light_ru), `D07-WP-LOG/entries/320_light_ru`: 13:50 on both; the member page is dated "read at the last sign-in, 13:20" |
| D07-T-006 | P1 | Fixed | `D07-WHMCS-LIFE/mapping-incomplete`, then `D07-*-SETUP/mapping`, then `check-updated` |
| A-128, N-008, D07-T-008 | P1, P1, P2 | Fixed | `D07-WHMCS-`, `-DRUPAL-`, `-SHOPIFY-SETUP/in-admin/1280_light_en`: own row only, actions apart, right menu item. WP, WOO and the other hosts were not opened |
| D07-T-007 | P2 | Fixed | `D07-*-SETUP/check-updated` (2.2.0, 14:10), `check-moved` (new address), `check-enabled` (14:25) |
| D07-T-009 | P2 | Fixed | `D07-WP-`, `D07-WOO-AGENTS/list/768_dark_lv`, `D07-MAGENTO-`, `D07-SHOPIFY-AGENTS/list/768_light_ru`: names on one line, nothing covered |
| D07-T-010 | P2 | Fixed | `D07-SHOPIFY-OP/refund-asked`, `refunded`, `D07-SHOPIFY-LOG/entries-refunded/1280_light_en`. Rest: V-009 |
| D07-T-011 | P2 | Fixed | `D07-*-OP/committed`, `receipt`: agent, operation and receipt named |
| D07-T-012, N-018 | P2 | Fixed | `D07-WHMCS-`, `-MAGENTO-`, `-SHOPIFY-AGENTS/compatibility`: L3 and L4 "With the role "Customer"" |
| D07-T-013 | P2 | Partly | Payer, test mark and `renewed` exist; the order of events is wrong: V-001 |
| D07-T-014 | P2 | Fixed | `D07-EMBED-APPROVAL/framed`: "First order of the agent at Quay Forum shop: the shop asks the owner, even within your grant" |
| D07-T-015 | P2 | Fixed | `D07-EXT-CARRIER/ticketed-late`: issued 14:29, observed 14:30, limit passed at 14:27. Rest: V-010 |
| D07-T-016 | P2 | Fixed | `D07-EXT-UNKNOWN/observe-only` (a label printer, 2 Dec), `-COMMERCE/observe-only` (PL-2174), `-CARRIER/observe-only` (Tallinn, flown): observed facts only |
| D07-T-017 | P2 | Partly | Revocation pages fixed: state, three facts, the rest folded (`D07-CMS-AGENTS/revocation-*`). The journal is still an evenly weighted column of label rows (`D07-WHMCS-LOG/entries/320_light_ru`) |
| D07-T-026 | P2 | Fixed | `D07-WP-AGENTS/blocked` and `D13-CONNECTIONS/site-blocked`: 14:10; last draft 13:23 on both |
| N-013 | P2 | Fixed | `D07-*-AGENTS/list`, `blocked-earlier` (390_light_lv), `list-unblocked` (390_dark_ru) |
| N-022 | P2 | Fixed | `D07-WP-SETUP/connect/320_light_ru`, `D07-DRUPAL-LIFE/move/320_light_ru`, `D07-PRIVATE-SETUP/connect/320_light_lv`: the fields grow to a second line, the whole value is visible |
| Q-006, Q-007 | P2 | Fixed | `D07-EMBED-STATUS/stale/390_light_lv` without the ring; `D07-EMBED-APPROVAL/framed` at 320 EN, RU, LV: "Refuse" is a full button under Approve |
| Q-017 | P2 | Partly | "Simulation. What the system does next" is still inside the marked box (`D07-WP-AGENTS/list/768_dark_lv`); "Demonstration data: nothing was tested" too (`D07-WHMCS-AGENTS/compatibility`) |
| Q-038 | P2 | Fixed | `D07-*-SETUP/check-ok`: "5 First test" is current |
| A-013 | P2 | Partly | `D07-EXT-GOOGLE/forbidden/390_dark_ru`: known, one page for nine |
| A-014 | P2 | Fixed | `D07-WOO-OP/offline/390_dark_ru`, `D07-EXT-BILLING/offline/390_dark_ru`: the copy is of 14:10 |
| A-015 | P2 | Fixed | `D07-EXT-META/loading/390_dark_ru`: lines grouped as the lists of the page |

P3 of the third audit seen on the way: T-018 to T-025 and N-028 fixed. Open: N-027 ("approve.pactlatch.exam / ple" in `D07-EMBED-APPROVAL/framed` at 320; «существующем / у аккаунту» in `D07-WP-AGENTS/compatibility/320_light_ru`) and N-030 (a small box alone in `framed/1920_light_ru`).

#### 3. New findings

##### P1

| ID | Screen, state | Evidence | Effect | Fix |
|---|---|---|---|---|
| D07-V-001 | D07-WHMCS-OP renewed, against payment-confirmed and renewal; D07-WHMCS-LOG entries | `renewed`: "Paid period, stored now: Until 5 Feb 2027", "Read at 29 Dec 2026, 14:13 EET", "Facts match". Its button "See the payment" opens `payment-confirmed`: "Paid 29 Dec 2026, 15:10 EET". `D07-WHMCS-LOG/entries/1280_light_en` ends at 14:16: no row for the renewal or for the payment. `renewed` names no operation and no receipt | A period is called paid 57 minutes before the money. The reader cannot tell whether the service was given on credit, and the journal does not answer | Call it "Service period" and add "Invoice #2051: not paid yet", or place the renewal after 15:10. Add the operation and receipt ID and the two journal rows |
| D07-V-002 | D07-SHOPIFY-SETUP oauth, against D07-SHOPIFY-OP cancelled, refund-asked, refunded | `oauth`: "PactLatch asks Shopify for three kinds of access and nothing more": "Read orders", "Write draft orders", "Read customers"; "Not asked for: Payments, products, themes, staff accounts". `cancelled`: "Test order #1088 was canceled", with "Start the refund". `refund-asked`: "the refund is sent only after the decision". `refunded`: "46.00 EUR, test payment, was returned once" | The store owner consents to less than the app does. Cancelling a placed order and returning money are not draft orders | Ask for the right to change and refund orders, in plain words, and correct "OAuth, 3 scopes"; or leave the cancellation and refund to Shopify's own order page and let PactLatch only read them |
| D07-V-003 | D07-PRIVATE-AGENTS list, member; D07-PRIVATE-LOG entries; D07-EXT-UNKNOWN level | `list`: "clerk-03, Atlas, Stores clerk (service agent)". `member`: "Registered here 3 Nov 2026, 14:11 EET". `D07-EXT-UNKNOWN/level`: "Fernhill Labs stores knows Atlas as clerk-03". But `D15-ORG-AGENTS/list`: "Ledger: Issues equipment at Stores desk, answers for it Elin Sato", and `D13-CONNECTIONS/by-agent`: "Atlas is connected to four services", without the stores | The personal agent of Alex Morgan issues company laptops as a service agent. It contradicts the owner's list and the rule that a service agent takes nothing personal; it is the WordPress page with other words | The agent here is Ledger, with its curator and a registration date of its own; "owner" becomes the organization. Correct EXT-UNKNOWN too |

##### P2

| ID | Screen, state | Evidence | Effect | Fix |
|---|---|---|---|---|
| D07-V-004 | D07-*-AGENTS list, member, list-revoked; D07-*-LOG entries, ten hosts | `D07-PRESTA-AGENTS/list/1280_dark_en`, `D07-MAGENTO-AGENTS/list/768_light_ru`, `D07-PRIVATE-AGENTS/list`: the same six (Atlas, Sandpiper, Juniper, Cormorant, Fieldfare, Plover), the same numbers -57 -61 -38 -47 -29 -64, the same minutes (28 Dec 09:40, 12 Dec 18:20, 14 Dec 16:45). Atlas joined all of them on "3 Nov 2026, 14:11". `D07-JOOMLA-AGENTS/list-revoked/768_dark_lv` verifies the revocation at 12:01; `D13-REVOCATION/summary-1-of-3` counts three sites | A copy of the WordPress list. Equal numbers at every site also let sites match agents, which the local name should prevent | Two to six agents of its own per host, own numbers and times. Atlas only at the forum and its shop |
| D07-V-005 | D13-ACTIVITY basis-order, against D07-WOO-OP committed and D01-RECEIPT shop | `basis-order`: "Acknowledged by Quay Forum shop 29 Dec 2026, 14:13 EET". `D01-RECEIPT/shop`: "14:15"; `D07-WOO-OP/committed`: "Receipt delivered 14:15"; `D07-WOO-LOG/entries`: 14:15 | One receipt with two times of receipt, on neighbouring steps of J02 | 14:15 in D13 |
| D07-V-006 | D11-SIGNIN repeat, against D07-WP-AGENTS member and blocked | `repeat`: "This sign-in 29 Dec 2026, 14:10 EET". `member`: last activity 13:23, journal "13:20 Signed in". `blocked`: "Blocked at 29 Dec 2026, 14:10 EET" | The sign-in is missing at the site and falls in the minute of the block | 13:20 in D11 |
| D07-V-007 | D07-SHOPIFY-SETUP oauth-granted, against check-ok; D07-WP-SETUP check-ok, against D07-WP-OP draft | Shopify access "Granted 29 Dec 2026, 14:10 EET", "Not connected yet", but the check of the connection is 13:58 and the first draft 14:02. WordPress: check 13:58, then the first test opens a draft "Prepared 29 Dec 2026, 13:23" | The set-up runs backwards | Grant before 13:58; WordPress check before 13:20 |
| D07-V-008 | D07-*-OP dispute-opened, ten hosts | `D07-SHOPIFY-OP/dispute-opened`: "the answer comes to this site through PactLatch". No button, no link to the order or journal, and no page with the answer. The inventory marks it as an end | The clerk leaves only by the tabs and cannot find the dispute again | "Back to the order", "Open the journal", a journal row at 14:20, and the state with the answer |
| D07-V-009 | D07-WOO-, MAGENTO-, PRESTA-, SHOPIFY-OP refunded; LOG entries-refunded | `D07-SHOPIFY-OP/refunded`: no operation or receipt ID; "Approved: Another person of the shop", without a name. The text before it promises "its own decision, check and receipt". Compare `D07-EXT-BILLING/refunded`, which has `op_6f4d9a3c` and `rcp_1m5v8c2g` | Money went back and nobody can name the operation or the person who approved it | Operation, receipt and the local name of the approver; the same IDs in the journal |
| D07-V-010 | D07-EXT-CARRIER ticketed-late | "Receipt: Signed after this reading"; no number, no link, no action (`1280_light_en`). `ticketed` has "Open the receipt" | After a charge and a late ticket the proof cannot be opened | Receipt ID and "Open the receipt" to a receipt with 14:29 |
| D07-V-011 | D07-EXT-META approved | "Pictora publishes it at 15:00 EET"; no operation, no action, no later state. `published` and `receipt` show only "Followers only" | The riskier choice, a public post, never gets its result | `published` and `receipt` for "Public: anyone", opened by "Read the status again" |
| D07-V-012 | D07-WHMCS-AGENTS member | The role carries "Sign in", "View an invoice", "Pay an invoice"; the journal has "Draft prepared: New test invoice: VPS-2, one month" | The agent did what its role does not list | Add "Prepare an invoice" |
| D07-V-013 | D07-PRIVATE-SETUP no-ingress | `id.fernhill.example` vouches for "Service agents of Fernhill Labs", `pactlatch.example` for "Agents of the members of Fernhill Labs". The story: `id.fernhill.example` vouches for "Agents of Fernhill Labs and of its members" | Two answers to the question whom an issuer may vouch for | The sentence of the story |

##### P3

- D07-V-014: local names break after the hyphen in headings and leads: "member- / 42" (`D07-WP-AGENTS/block-confirm/320_light_ru`), "author- / 23" (`D07-JOOMLA-AGENTS/block-confirm/320_light_lv`), "member- / 42" (`D07-WOO-AGENTS/profile-switched`).
- D07-V-015: `member` of the content hosts and PRIVATE says "only with the owner's one-time approval"; the journal below says "The owner has not allowed it".
- D07-V-016: `D07-EMBED-RECEIPT/dispute-opened` and `D07-WOO-OP/dispute-opened` share `dsp_4h7k2m` and 14:20 but name different openers (Alex Morgan, shop-manager-2).
- D07-V-017: `D07-DRUPAL-SETUP/in-admin`: the menu marks Extend, the path above says "Configuration, Web services, then PactLatch".
- D07-V-018: `D07-EXT-COMMERCE/ticket-created`, `reply-approved` and `D07-EXT-BILLING/refunded` give a receipt number but no way to open it.
- D07-V-019: `D07-EXT-YANDEX/external-error`: a write conflict, "409 item_version_conflict", from a service that PactLatch only reads.
- D07-V-020: the terms of the MAGENTO order list no price of the item; 24.00 EUR appears only in `totals`.

Look: the pages are calm and in the system. The external receipts and the host pages still read as long lists of equal label rows; `D07-*-AGENTS/compatibility` at 320 px is the densest.

#### 4. Journeys, features, handoff paths

| Path | Result |
|---|---|
| J01 | Breaks between D11 repeat (14:10) and D07 member (13:20): V-006. module-off, member, blocked and D13 site-blocked hold (`member-42`, 14:10) |
| J02 | profile-switched, shop-connection, shop-order, recorded-shop, shop-match and the receipt hold: `member-42`, 22.50 EUR, `op_2d7e4b9a`, #1042, 14:12, 14:13, `rcp_9k4s7u2d`. The last step breaks: V-005. Changed terms and refusal (`D01-DENY/denied-shop`) hold |
| R1 | As J01: the same break at the repeat sign-in |
| R7 | Holds: L2 at 14:32, connection version 3, in `D07-WP-AGENTS/profile-switched` and `D13-ACTIVITY/profiles`. The second host, `D07-CMS-AGENTS/profile-switched`, was not opened |
| H1 | Holds: registered 3 Nov 14:11, blocked 14:10, `D13-CONNECTIONS/site-blocked` |
| J03 to J10, R2 to R6, H2 to H6 | No numbered step in D07 (`design/flows.md` at `9b0b1a5`). Touching pages: BOOKING agrees with `D01-RESULT/hotel-match` (299.00 EUR, 14:08, 14:09); CARRIER agrees with `D01-RECEIPT/effect-match` (206.00 EUR, `LA7QK2`). J10, R4 and H5 meet PRIVATE only in name: V-003. The laptop issued at 14:13 can follow the revocation of `iss_7c41` at 14:05 |
| External profile, CARRIER | level, handoff, returned, reserved, paid, ticketed hold; overdue, dispute, dispute-opened hold; ticketed-late has no receipt to open: V-010 |
| Host life, WHMCS | update-available, mapping-incomplete, updated, disabled, removed, reconnect-fresh hold. renewal, renewed, payment-confirmed break: V-001 |
| Move and reconnection | Hold: own addresses, checked before agents are admitted. With no answer: "Whether the move has started is not known yet"; "Withdrawing takes the move back, even if the request arrived" |
| K01 | Holds at a site: received ("still admits"), applied and not verified, verified, overdue, conflict are kept apart. The number of sites does not agree with D13: V-004 |
| K02 | No page in D07 |
| K03 | Holds: owner allowed, site allows, can do now; narrowed and asked to review; small contradiction V-015 |
| K04 | The way in holds with own facts; no way back or answer at the host: V-008 |
| K05 | Holds: "is not verified", last verified version, "A pass is never carried over to a version that was not run" |

#### 5. What was opened and what was not

574 frames opened: 548 of D07 and 26 of D01, D05, D11, D13, D15 and D16. They show 511 of the 1551 states of D07. Variants: 390_light_en 431, 390_dark_ru 38, 390_light_lv 31, 320_light_ru 22, 1280_light_en 16, 320_light_lv 14, 320_light_en 9, 768_dark_lv 5, 1920_light_ru 3, 1280_dark_en 3, 768_light_ru 2. I joined the pictures side by side with ffmpeg (it draws no page and changes no frame) and read the sheets, mostly reduced; the top and bottom of many host frames were cut off on the sheets.

- All 147 states added since `5642069` were opened at least once.
- Targets come from the inventory; nothing was pressed. Not judged: motion, focus order, keyboard, screen reader, zoom, no-script. Contrast was not measured.
- `PRODUCT.md`, the full PRD criteria and the committed HALLMARK rules were not read in full: `HALLMARK.md` is not in `9b0b1a5`, so I used parts of the working copy.
- Russian and Latvian were read for sense and breaks only. I am not a native editor.
- Dialogs at 320 px opened: block-confirm (WP, JOOMLA), cancel-confirm (WOO, MAGENTO), uninstall-confirm (WHMCS), erase-confirm (CMS), live-confirm (SHOPIFY), disable-confirm (PRESTA). All fit and show every button.

States of D07 with no frame opened by me:

- D07-CMS-AGENTS: approved, block-confirm, blocked, compat-checking, compatibility, empty, error, forbidden, list-approved, list-blocked, list-refused, list-revoked, list-verified, loading, moderation, offline, partial, profile-switched, refuse-reason, refused, removed-data, reopen, review-asked, revocation-conflict, revocation-unverified, role-narrowed, stale
- D07-CMS-LIFE: disable-confirm, disabled, empty, error, exported, forbidden, history-erased, loading, mapping-incomplete, move, move-not-sent, moved, offline, reconnect, reconnect-fresh, reconnect-not-sent, removed, reopen, stale, uninstall-confirm, update-available, update-failed, updated, updating
- D07-CMS-LOG: empty, entries-accepted, entries-cancelled, error, error-entry, filtered, forbidden, loading, offline, partial, reopen, stale
- D07-CMS-OP: accepted, cancel-confirm, empty, error, forbidden, loading, offline, partial, recheck, reopen, signal, stale
- D07-CMS-SETUP: check-failed, checking, connect, empty, error, forbidden, in-admin, installed, invalid, live-confirm, loading, not-sent, offline, partial, permissions, permissions-not-saved, reopen, requirements-failed, root-limited, stale, test-mode
- D07-DRUPAL-AGENTS: approved, block-confirm, blocked, compat-checking, compatibility, empty, error, forbidden, list-approved, list-blocked, list-refused, list-revoked, list-verified, loading, offline, overdue-verified, partial, refuse-reason, refused, removed-data, reopen, review-asked, revocation-applied, revocation-conflict, revocation-overdue, revocation-received, revocation-unverified, role-narrowed, stale
- D07-DRUPAL-LIFE: disable-confirm, disabled, empty, erase-confirm, error, exported, forbidden, history-erased, loading, mapping-incomplete, move-not-sent, moved, offline, reconnect, reconnect-fresh, reconnect-not-sent, removed, reopen, stale, uninstall-confirm, update-available, update-failed, updated, updating
- D07-DRUPAL-LOG: empty, entries-accepted, entries-cancelled, error, error-entry, filtered, forbidden, loading, offline, partial, reopen, stale
- D07-DRUPAL-OP: accepted, cancel-confirm, empty, error, forbidden, loading, offline, partial, recheck, reopen, signal, stale
- D07-DRUPAL-SETUP: check-failed, checking, connect, empty, error, forbidden, installed, invalid, live, live-confirm, loading, not-sent, offline, partial, permissions-not-saved, reopen, requirements-failed, stale, test-mode
- D07-EMBED-AGENT: empty, error, forbidden, loading, offline, partial, reopen, stale
- D07-EMBED-APPROVAL: empty, partial, reopen
- D07-EMBED-RECEIPT: empty, error, forbidden, partial, reopen, stale
- D07-EMBED-STATUS: empty, error, forbidden, loading, partial, reopen
- D07-EXT-BILLING: empty, error, forbidden, handoff, interrupted, loading, partial, reopen, stale
- D07-EXT-BOOKING: empty, error, forbidden, handoff, interrupted, loading, offline, partial, reopen, stale
- D07-EXT-CARRIER: empty, forbidden, loading, offline, partial, reopen, stale
- D07-EXT-COMMERCE: dropped, empty, error, external-error, forbidden, handoff, interrupted, loading, offline, partial, reopen, stale
- D07-EXT-GOOGLE: dropped, empty, error, handoff, interrupted, loading, observe-only, offline, partial, reopen, stale
- D07-EXT-META: empty, error, forbidden, handoff, interrupted, offline, partial, processing, reopen, stale
- D07-EXT-UNKNOWN: dropped, empty, error, forbidden, handoff, loading, offline, partial, reopen, stale
- D07-EXT-YANDEX: dropped, empty, error, forbidden, handoff, interrupted, loading, partial, reopen, stale
- D07-EXT-YOUTUBE: dropped, empty, error, external-error, forbidden, handoff, interrupted, loading, observe-only, offline, partial, reopen
- D07-JOOMLA-AGENTS: approved, blocked, compat-checking, compatibility, empty, error, forbidden, list-approved, list-blocked, list-refused, list-verified, loading, moderation, offline, overdue-verified, partial, profile-switched, refuse-reason, refused, removed-data, reopen, review-asked, revocation-applied, revocation-conflict, revocation-overdue, revocation-received, revocation-unverified, stale
- D07-JOOMLA-LIFE: disable-confirm, empty, erase-confirm, error, exported, forbidden, history-erased, loading, mapping-incomplete, move, offline, reconnect, reconnect-fresh, reconnect-not-sent, removed, reopen, stale, uninstall-confirm, update-available, update-failed, updating
- D07-JOOMLA-LOG: empty, entries-accepted, entries-cancelled, error, error-entry, filtered, forbidden, loading, offline, partial, reopen, stale
- D07-JOOMLA-OP: accepted, cancel-confirm, empty, error, forbidden, loading, offline, partial, recipient, reopen, revision, signal, stale
- D07-JOOMLA-SETUP: check-failed, checking, connect, empty, error, forbidden, in-admin, installed, invalid, live-confirm, loading, not-sent, offline, partial, permissions, permissions-not-saved, reopen, requirements-failed, stale, test-mode
- D07-MAGENTO-AGENTS: approved, block-confirm, blocked, compat-checking, empty, error, forbidden, list-approved, list-blocked, list-refused, list-revoked, list-verified, loading, moderation, offline, overdue-verified, partial, profile-switched, refused, removed-data, reopen, revocation-applied, revocation-conflict, revocation-overdue, revocation-received, revocation-unverified, role-narrowed, stale
- D07-MAGENTO-LIFE: disable-confirm, disabled, empty, erase-confirm, error, exported, forbidden, loading, mapping-incomplete, move, move-not-sent, moved, offline, reconnect, reconnect-fresh, reconnect-not-sent, removed, reopen, stale, uninstall-confirm, update-available, update-failed, updated, updating
- D07-MAGENTO-LOG: empty, entries, entries-accepted, entries-cancelled, error, error-entry, filtered, forbidden, loading, offline, partial, reopen, stale
- D07-MAGENTO-OP: empty, error, forbidden, loading, offline, partial, recheck, reopen, stale
- D07-MAGENTO-SETUP: check-failed, checking, empty, error, forbidden, in-admin, installed, invalid, live, live-confirm, loading, not-sent, offline, partial, permissions, permissions-not-saved, reopen, stale, test-mode
- D07-PRESTA-AGENTS: approved, block-confirm, compat-checking, compatibility, empty, error, forbidden, list-approved, list-blocked, list-refused, list-revoked, list-verified, loading, moderation, offline, overdue-verified, partial, profile-switched, refuse-reason, refused, reopen, review-asked, revocation-applied, revocation-overdue, revocation-received, role-narrowed, stale
- D07-PRESTA-LIFE: disabled, empty, erase-confirm, error, forbidden, history-erased, loading, mapping-incomplete, move, move-not-sent, moved, offline, reconnect, reconnect-fresh, reconnect-not-sent, removed, reopen, stale, uninstall-confirm, update-available, update-failed, updated, updating
- D07-PRESTA-LOG: empty, entries, entries-accepted, entries-cancelled, error, error-entry, filtered, forbidden, loading, offline, partial, reopen, stale
- D07-PRESTA-OP: accepted, cancel-confirm, empty, error, forbidden, loading, offline, partial, recheck, reopen, signal, stale
- D07-PRESTA-SETUP: checking, connect, empty, error, forbidden, in-admin, installed, invalid, live, live-confirm, loading, not-sent, offline, partial, permissions, permissions-not-saved, reopen, requirements-failed, stale, test-mode
- D07-PRIVATE-AGENTS: approved, block-confirm, blocked, compat-checking, compatibility, empty, error, forbidden, list-approved, list-blocked, list-refused, list-revoked, list-verified, loading, moderation, offline, overdue-verified, partial, profile-switched, refused, removed-data, reopen, review-asked, revocation-applied, revocation-overdue, revocation-received, revocation-unverified, role-narrowed, stale
- D07-PRIVATE-LIFE: disable-confirm, disabled, empty, erase-confirm, error, exported, forbidden, history-erased, loading, mapping-incomplete, move, move-not-sent, offline, reconnect, reconnect-fresh, reconnect-not-sent, removed, reopen, stale, uninstall-confirm, update-available, update-failed, updated, updating
- D07-PRIVATE-LOG: empty, entries-cancelled, error, error-entry, filtered, forbidden, loading, offline, partial, reopen, stale
- D07-PRIVATE-OP: accepted, cancel-confirm, empty, error, forbidden, loading, offline, partial, recheck, reopen, signal, stale
- D07-PRIVATE-SETUP: base-path, check-failed, checking, empty, error, forbidden, in-admin, installed, invalid, live, live-confirm, loading, not-sent, offline, partial, permissions-not-saved, reopen, requirements-failed, stale, test-mode
- D07-SHOPIFY-AGENTS: block-confirm, blocked, compat-checking, empty, error, forbidden, list-approved, list-blocked, list-refused, list-revoked, list-verified, loading, moderation, offline, overdue-verified, partial, profile-switched, refuse-reason, refused, removed-data, reopen, review-asked, revocation-applied, revocation-conflict, revocation-overdue, revocation-received, revocation-unverified, role-narrowed, stale
- D07-SHOPIFY-LIFE: disable-confirm, disabled, empty, erase-confirm, error, exported, forbidden, history-erased, loading, mapping-incomplete, move-not-sent, moved, offline, reconnect-fresh, reopen, stale, uninstall-confirm, update-available, update-failed, updated, updating
- D07-SHOPIFY-LOG: empty, entries, entries-accepted, entries-cancelled, error, error-entry, filtered, forbidden, loading, offline, partial, reopen, stale
- D07-SHOPIFY-OP: empty, error, forbidden, loading, offline, partial, recheck, refund, reopen, signal, stale
- D07-SHOPIFY-SETUP: check-failed, checking, connect, empty, error, forbidden, installed, invalid, live, loading, not-sent, offline, partial, permissions, reopen, requirements-failed, stale, test-mode
- D07-WHMCS-AGENTS: approved, block-confirm, blocked, compat-checking, empty, error, forbidden, list-approved, list-blocked, list-refused, list-revoked, list-verified, loading, moderation, offline, overdue-verified, partial, profile-switched, refused, removed-data, reopen, review-asked, revocation-applied, revocation-conflict, revocation-overdue, revocation-received, revocation-unverified, role-narrowed, stale
- D07-WHMCS-LIFE: disable-confirm, empty, erase-confirm, error, exported, forbidden, history-erased, loading, move-not-sent, moved, offline, reconnect, reconnect-not-sent, reopen, stale, updating
- D07-WHMCS-LOG: empty, entries-accepted, entries-cancelled, error, error-entry, filtered, forbidden, loading, offline, partial, reopen, stale
- D07-WHMCS-OP: accepted, cancel-confirm, empty, error, forbidden, loading, offline, partial, recheck, reopen, stale
- D07-WHMCS-SETUP: check-failed, checking, connect, contract-only, empty, error, forbidden, installed, invalid, live, live-confirm, loading, not-sent, offline, partial, permissions, permissions-not-saved, reopen, requirements-failed, stale, test-mode
- D07-WOO-AGENTS: approved, block-confirm, blocked, compat-checking, compatibility, empty, error, forbidden, list-approved, list-blocked, list-refused, list-revoked, list-verified, loading, offline, overdue-verified, partial, refused, removed-data, reopen, review-asked, revocation-applied, revocation-conflict, revocation-overdue, revocation-received, revocation-unverified, stale
- D07-WOO-LIFE: disable-confirm, disabled, empty, erase-confirm, error, exported, forbidden, history-erased, loading, move, move-not-sent, offline, reconnect, reconnect-fresh, reconnect-not-sent, removed, reopen, stale, uninstall-confirm, update-available, update-failed, updated, updating
- D07-WOO-LOG: empty, entries-cancelled, error, error-entry, filtered, forbidden, loading, offline, partial, reopen, stale
- D07-WOO-OP: empty, error, forbidden, partial, recheck, reopen, signal
- D07-WOO-SETUP: check-failed, checking, connect, empty, error, forbidden, in-admin, installed, invalid, live, live-confirm, loading, not-sent, offline, partial, permissions, permissions-not-saved, reopen, requirements-failed, stale, storage, test-mode
- D07-WP-AGENTS: approved, compat-checking, empty, error, forbidden, list-approved, list-blocked, list-refused, list-revoked, list-verified, loading, moderation, offline, overdue-verified, partial, refuse-reason, refused, removed-data, reopen, review-asked, revocation-applied, revocation-conflict, revocation-overdue, revocation-received, revocation-unverified, role-narrowed, stale
- D07-WP-LIFE: disable-confirm, disabled, empty, erase-confirm, error, exported, forbidden, history-erased, loading, move-not-sent, offline, reconnect, reconnect-fresh, removed, reopen, stale, uninstall-confirm, update-available, update-failed, updating
- D07-WP-LOG: empty, entries-accepted, error, error-entry, filtered, forbidden, loading, offline, partial, reopen, stale
- D07-WP-OP: accepted, cancel-confirm, empty, error, forbidden, loading, partial, reopen, signal, stale
- D07-WP-SETUP: check-failed, checking, empty, error, forbidden, in-admin, invalid, live-confirm, loading, not-sent, offline, partial, permissions-not-saved, reopen, requirements-failed, site-scope, stale

<a id="d08"></a>

### D08 · Channels: fourth audit

Reviewer: d01 and d08, fresh. Evidence: frames of run 52964471006 on commit 9b0b1a5, read as contact sheets tiled from the downloaded frames. Frame paths are relative to `run3/frames/`; where none is named, it is `1280_light_en`, `html_600_light_en` for an email, `80_color_en` for the terminal, `en` for an agent message, `A4_en` for paper. I am not a native editor of Russian or Latvian: I judged sense, facts and layout, not style.

#### 1. Verdict

The group can go to approval once a few dates are aligned: all five P1 of the third audit are fixed, and I found no new P0 or P1. The emails, the terminal, the agent messages and the paper now say about money, access and unknown outcomes what the pages say; what is left are messages whose hour, address or code differs from the page they open.

The three worst things:

1. The message that asks the owner to confirm an installation has the code of the claim of 3 Nov, but another installation and the date 29 Dec (D08-V-001).
2. The transfer email goes to another address than the one typed on the page, with another deadline (D08-V-002).
3. The receipt is first sent at 14:15 in the emails and at 14:14 on the pages, where 14:15 is the acknowledgment or the second attempt (D08-V-003).

How it looks: the terminal and the agent messages are the best part. The result emails now put the facts first, which helps; the others still share one mould. Paper is the weakest: most receipts take three sheets, the last with two rows on it.

#### 2. Earlier findings

##### Findings of the third audit, P1 and P2

| ID | Was | Verdict | What the frame shows | Frame |
|---|---|---|---|---|
| D08-T-001 | P1 | Fixed | "Other services: They are no part of this dispute", no names | D08-PRINT/dispute-packet/A4_en, A4_ru, Letter_en |
| D08-T-002 | P1 | Fixed | "Nothing to confirm", outcome "not known yet", in both languages and in plain text | D08-EMAIL-GRANT/revoked, html_320_light_ru, text_320_ru |
| D08-T-003 | P1 | Fixed | Linnet Air, 226.00 of 250.00, 24.00 left, 2 of 2, as D12-GRANT/budget-low | D08-EMAIL-GRANT/budget-low, html_320_light_lv, html_600_dark_en |
| D08-T-004 | P1 | Fixed | A paid booking without a ticket and an accepted request each have their own email and agent message | D08-EMAIL-RESULT/ticket-pending (four variants), pending-verification (three variants), D08-AGENT-MSG/pending-verification/en, ru |
| D08-T-005 | P1 | Fixed | Version 8, Idris Vale, 14:20, to Mara Lind, as D05-POLICY-PUBLISH/rolled-back | D08-EMAIL-ADMIN/policy-published, html_320_light_lv, text_600_en |
| D08-T-006 | P2 | Fixed | Linnet Air, 14:25, at one address | D08-EMAIL-RESULT/recovered, D06-REDELIVER/acknowledged |
| D08-T-007 | P2 | Fixed | The email promises only approve or refuse | D08-EMAIL-DECISION/second-approver, html_320_light_ru |
| D08-T-008 | P2 | Fixed | "Overdue since 12:00:30" on both sites, in the email and in the terminal | D08-EMAIL-IDENTITY/revocation-progress/html_320_light_ru, D08-CLI-REVOKE/one-of-three, 80_no-color_lv, 120_no-color_ru |
| D08-T-009 | P2 | Fixed | Every kind is on by default, the kinds name revocation, and the footer leads to the settings | D08-NOTIF-PREFS/default, /320_light_ru |
| D08-T-010 | P2 | Fixed | One accent button, each choice explained | D08-EXPORT-RECEIPT/choose, /320_light_lv |
| D08-T-011 | P2 | Fixed | All three stay in place, dashed, with the reason | D08-EXPORT-RECEIPT/offline, /320_light_ru, stale |
| D08-T-012 | P2 | Fixed | "Idris Vale, the owner" | D08-EMAIL-ACCESS/invite, D04-INVITE/valid |
| D08-T-013 | P2 | Fixed | The text fits the event | D08-EMAIL-ACCESS/recovery |
| D08-T-014 | P2 | Fixed | File name and purpose as in D14 | D08-PRINT/dispute-packet |
| D08-T-015 | P2 | Fixed | Preview line and message agree | D08-EMAIL-RESULT/denied |
| D08-T-016 | P2 | Fixed | Seven in one list, and "3 of 7" on the delivery table. A rest is D08-V-006 | D08-INBOX/all, delivery |

##### Older rows that the third audit left open

| ID | Verdict | What the frame shows | Frame |
|---|---|---|---|
| D08-N-010 | Partly | The headings are back on every sheet. Six receipts still take three sheets, the last with two to four rows; the packet takes four | D08-PRINT/unknown/Letter_en, masked/A4_ru, extremes |
| D08-N-013 | Fixed | The consent of 14:04 is in the sequence | D08-PRINT/terms-changed |
| D08-N-020 | Fixed | Identifiers stand in the code face | D08-EMAIL-RESULT/extremes, D08-EMAIL-OPS/export-ready |
| D08-N-021 | Open | Labels still take half of the width at 320; a Latvian date takes three lines | D08-INBOX/unread/320_light_lv |
| D08-N-023 | Fixed | No "Show all" when all is shown | D08-INBOX/decision, grouped |
| D08-N-024 | Fixed | The undelivered sign-in is in the list | D08-INBOX/delivery, all |
| D08-N-028 | Partly | Sheets are still on coloured paper | all D08-PRINT |
| D08-N-030 | Fixed | The filters are whole at 768 | D08-INBOX/unread/768_light_ru |
| A-149 | Fixed | See T-002 | D08-EMAIL-GRANT/revoked |
| Q-015 | Partly | Results put the facts first; the other emails keep one mould | all D08-EMAIL |
| Q-037 | Partly | "No email is sent" still stands under "A message as a mail program shows it" with two tabs | D08-EMAIL-IDENTITY/not-delivered |

P3 of the third audit: T-017, T-018 and T-020 to T-025 are answered. T-019 is partly answered: committed and sold-out still give the acknowledgment by day only.

Rows that the third audit had already closed were not tested one by one. I saw no relapse in the frames I opened.

#### 3. New findings

| ID | Priority | Screen | State | Evidence | Effect | Fix |
|---|---|---|---|---|---|---|
| D08-V-001 | P2 | D08-EMAIL-IDENTITY, D08-AGENT-IDENTITY | confirm-ownership, needs-owner | The message: Atlas 2.1, instance Server, code `K7QF-2M9X`, "Decide by 29 Dec 2026, 14:17 EET"; the email: Server, asked 29 Dec 2026, 14:02, and "no agent is created" if nobody confirms. The pages with that code, D09-CLAIM/waiting and review: Laptop, version 1.9, started 3 Nov 2026, 13:45, valid until 14:15. On 29 Dec Atlas has existed for eight weeks | The owner is asked about one installation and decides on another; it is the page where they must check exactly that | Laptop, 1.9, 3 Nov 2026, 13:45 and 14:15 in both messages |
| D08-V-002 | P2 | D08-EMAIL-IDENTITY | transfer-request | html_600_dark_en: "To noor@fernhill.example", "Decide by 5 Jan 2027, 14:10 EET", also in the footer. D10-TRANSFER/start sends to "noor@haddad.example"; D10-TRANSFER/incoming: "Deadline 5 Jan 2027, 13:23 EET" | The offer of an agent with its whole history seems to go to another mailbox, and the person may come 47 minutes late | noor@haddad.example and 13:23 |
| D08-V-003 | P2 | D08-EMAIL-RESULT, D08-EMAIL-OPS | ack-pending, ack-age, dead-letter | "The receipt was sent to Linnet Air on 29 Dec 2026, 14:15 EET"; "First attempt 29 Dec 2026, 14:15", "Last attempt 30 Dec 2026, 14:14", "for 24 hours". D01-HISTORY/receipt-retrying and receipt-undelivered: signed and sent at 14:14, sent again at 14:15, given up after 24 hours at 14:14 | First and second attempt are confused, and the 24 hours do not add up in the email itself | First attempt 14:14 in the three emails |

P3, one line each:

- D08-V-004 · D08-AGENT-MSG/unknown: "its record lacks the charged amount"; D01-RECEIPT/unknown and D08-PRINT/unknown, for the same state, say that neither booking nor charge was read.
- D08-V-005 · D08-EMAIL-OPS/dead-letter: the line about the email says every attempt "failed", its text says the recipient never acknowledged; keep the second (see D01-V-004).
- D08-V-006 · D08-INBOX/all: the guidebook order of 14:05, 18.50 EUR, has no notification, though "Result of an operation" is on.

The time 14:10 of the hotel receipt is an error of D01, not of the email: D01-V-006.

Counts: P0 0, P1 0, P2 3, P3 3.

#### 4. Journeys, features, handoff

| Path | Result |
|---|---|
| J03 | Holds: partial (516.50 agreed, 317.50 charged) and review (199.00, then 206.00, nothing charged) agree with D01-GROUP and D01-DIFF |
| J04, R5 | Hold: read 14:20, acknowledged 14:25, booked once |
| J05 | Holds: 1 of 3 at 12:01, 2 of 3 at 12:06, 3 of 3 at 12:14 in the emails, the terminal, D13-REVOCATION and D06-REVOCATIONS |
| J07 | Holds: stages, flight-open, operator page and email say paid, ticket not known, no receipt yet. Pending-verification is a branch of its own, 14:12 on all pages |
| J08 | Holds: sold out at 13:50, nothing charged |
| H2 | Holds in amount, right and time of reading; the receipt page is one minute off (D01-V-006) |
| H4 | Holds: APL-0462, filed 12:20, decided 31 Dec 11:00 |
| J01, J02, J06, J09, J10, R1 to R4, R6, R7, H1, H3, H5, H6 | No step in D08 by the tables of flows.md |
| F-04, F-10, F-17 | The D08 steps hold; the breaks of the third audit are closed |
| F-15 | The email of step 3 holds; the path breaks later, in D01 (D01-V-001) |
| Confirming an installation | **Breaks between the message and D09-CLAIM** (D08-V-001) |
| Transfer of an agent | **Breaks between D10-TRANSFER and the email** (D08-V-002) |
| K01 | Holds: stored is never shown as confirmed; Linnet Air has nothing to confirm |
| K04 | Holds, on paper too: `pkt_6r1y4b`, 15:30, open until 30 Dec 15:30, other services not named |
| K02, K03, K05 | Not followed in this round |

#### 5. What I did not open

Opened for this report: 229 of 1,094 frames of D08. Every one of the 174 states once in English; besides that 6 emails at html_320_light_ru, 6 at html_320_light_lv, 3 at html_600_dark_en, 3 at text_600_en, 2 at text_320_ru; 5 terminal frames at 120_no-color_ru and 5 at 80_no-color_lv; 2 sheets at A4_ru and 3 at Letter_en; 3 agent messages in Russian; 17 frames of the web pages at 320, 390, 768 and 1920 (Russian and Latvian). The three states added since 5642069 were seen in more than one variant.

Not opened: the remaining variants of all states, among them every 1280_dark_en, 390_light and 320_light_en page. The frames html_320 are up to 339 px wide, the known fault; I did not count it. Links were not followed; where one leads was read from the committed inventory. No mail program, terminal or printer was used.

Neighbour groups, 71 frames, all 1280_light_en:

D03-VERIFY/packet-dispute, D03-VERIFY/valid, D04-HOME/default, D04-HOME/empty, D04-INVITE/valid, D05-POLICY-PUBLISH/rolled-back, D05-PRODUCTION/enabled, D05-SIGNING-KEYS/active, D05-TEST/last-unit, D06-OPERATION/indeterminate, D06-OPERATION/overview, D06-OPERATION/pending-verification, D06-OPERATION/ticket-pending, D06-QUEUE/all, D06-QUEUE/investigating, D06-QUEUE/review, D06-RECONCILE/match, D06-RECONCILE/source-unavailable, D06-RECONCILE/unit-match, D06-RECOVERY/discrepancies, D06-RECOVERY/reconciled, D06-RECOVERY/reconciling, D06-REDELIVER/acknowledged, D06-REDELIVER/detail, D06-REDELIVER/endpoint-down, D06-REDELIVER/not-ack, D06-REDELIVER/retry-wait, D06-REVOCATIONS/appeal-linked, D06-REVOCATIONS/overdue, D06-REVOCATIONS/recovered, D07-WOO-AGENTS/profile-switched, D09-CLAIM/review, D09-CLAIM/waiting, D10-TRANSFER/incoming, D10-TRANSFER/start, D11-LINK/confirm, D11-LINK/confirm-hotel, D11-LINK/handoff-hotel, D11-SIGNIN/shop-connection, D12-CONSENT/hotel-limits, D12-CONSENT/partial-grant, D12-CONSENT/shop-granted, D12-CONSENT/shop-order, D12-GRANT/active, D12-GRANT/budget-exhausted, D12-GRANT/budget-low, D12-GRANT/hotel-booked, D12-GRANT/hotel-limits, D12-GRANT/revoked, D12-GRANT/revoked-stored-only, D13-ACTIVITY/basis, D13-ACTIVITY/basis-hotel, D13-ACTIVITY/basis-order, D13-ACTIVITY/flight-open, D13-ACTIVITY/timeline, D13-REVOCATION/applied-not-verified, D13-REVOCATION/overdue, D13-REVOCATION/summary-1-of-3, D13-REVOCATION/summary-2-of-3, D13-REVOCATION/summary-3-of-3, D13-REVOCATION/unreachable, D13-REVOKE/confirm-one, D13-REVOKE/result, D14-APPEAL/late-decided, D14-APPEAL/late-in-review, D14-APPEAL/late-submitted, D14-PACKET/exported, D14-PACKET/incomplete-observation, D14-PACKET/recipient-view, D16-PROFILES/upgrade, D16-PROFILES/upgraded.

<a id="d10-d11-d16"></a>

### D10, D11 and D16: fourth audit, run 52964471006 on `9b0b1a5`

Frames are under `run3/frames/`. Without a variant, the frame is `1280_light_en.png`. (I) marks a link target read in the inventory of `9b0b1a5`; a frame cannot show it. `D16-AGENT-LOGIN` is not in my scope.

#### 1. Verdict

The P0 and the three P1 of the third audit are fixed: a request without an answer can be sent again or withdrawn and claims no outcome, the first sign-in shows the granted rights, the dates of J01 agree, and the private service has its own metadata page. One serious fault is left, and it is shared with D13: the passport, "everything PactLatch holds about Atlas", leaves out the right to order up to 50.00 EUR in the forum's shop.

The three worst things:

1. The passport and the overview of Atlas do not show the grant for orders up to 50.00 EUR (`D13-V-001`, P0, counted in `d12-d13.md`).
2. "Revoke all access" says "Atlas stays registered"; the next page (I) says "You revoked Atlas" (`D13-V-002`, P1, counted in `d12-d13.md`).
3. The final acts of D10 (revoke the agent, revoke all access, revoke an installation) have no state for a missing answer (`D10-V-001`).

#### 2. Earlier findings

| ID | Was | Verdict | Frame and what it shows |
|---|---|---|---|
| D11-T-001, D10-N-008 | P0, P1 | Fixed | `D11-REGISTER/not-sent`, then `withdrawn-unknown` (also 320_light_ru); `D10-CARD/publish-not-sent`, then `publish-withdrawn`. The withdrawal covers the case that the request had arrived |
| D11-T-002 | P1 | Fixed | `D11-SIGNIN/first-granted`: the first sign-in after a grant shows both rights in force |
| D11-T-003 | P1 | Fixed | 3 Nov 14:11 and 14:15 on `D11-REGISTER/registered`, `D13-ACTIVITY/profiles`, `D07-WP-AGENTS/member`; the block is 14:10 on `D13-CONNECTIONS/site-blocked` and in the appeal |
| D16-T-001 | P1 | Fixed | `D16-WIZARD/metadata-connector` (also 320_light_ru): the document of the private service |
| D11-T-004 | P2 | Fixed | `D07-WP-SETUP/issuers`: `pactlatch.example` is trusted "Issuer of personal agents", the second one is the missing one |
| D11-T-005, D15-T-012 | P2 | Fixed | `D11-SIGNIN/reconnect`: Atlas moved, version 3 since 14:24, the right to order needs a new decision |
| D11-T-006 | P2 | Fixed | `D11-REGISTER/outcome-unknown`: sent, no answer |
| D11-T-007 | P2 | Fixed | `D11-SERVICE-ROLE/assigned`, `assigned-waiting`: one date, and the assignment can be taken back |
| D11-T-008 | P2 | Fixed | `D11-SERVICE-ROLE/assign/320_light_ru`: role and rights in full |
| D11-T-009 | P2 | Fixed | `D11-SIGNIN/shop-connection`: refusal and return |
| D11-T-010 | P2 | Partly | `D11-CONNECT/issuer-unknown` names the agent; who sees the page is still odd: V-003 |
| D10-T-001 | P2 | Fixed | `D10-PASSPORT/owner-view` (also 768_dark_lv, 320_light_ru): name and identifier on two lines, links apart |
| D10-T-002 | P2 | Fixed | `D10-INSTANCES/stop-old-confirm`: ink button, focus on the refusal |
| D10-T-003, D10-N-024 | P2 | Fixed | `D10-INSTANCES/stale`: both revocations live. `D10-PUBLISHERS/partial`: "Prove a domain" is there |
| D10-T-004 | P2 | Fixed | `D10-INSTANCES/list/1920_light_ru` and `D14-TRUST/facts`: the key of Server is proven until 3 Jan 2027 on both |
| D10-T-005 | P2 | Fixed | `D10-VERSIONS/unverified`, `D10-CARD/published`: declared 14 Dec by Alex Morgan. `D14-DIRECTORY/card` not in my scope |
| D10-T-006 | P2 | Fixed | `D10-PASSPORT/recipient-forum`, `recipient-hotel`: issuer, mark and one role name. Rights: see D13-V-001 |
| D10-T-007 | P2 | Fixed | `D10-TRANSFER/not-sent`: withdraw the offer if it arrived |
| D16-T-002 | P2 | Fixed | `D16-PROFILES/upgrade` (also 320_light_lv), `upgraded`: the limit of the compatibility entry is named |
| D10-N-009, N-010 | P1 | Fixed | `D10-PUBLISHERS/verify` (also 320_light_ru): both boxes labelled; `D16-WIZARD/metadata-failed`, then `D07-WP-SETUP/issuers`: a list and the missing issuer |
| D10-N-027, N-058, N-061, N-062 | P2 | Fixed | "Agents / Atlas" is a link; `D15-ORG-AGENTS/list` agrees with `assigned`; the action leads on `D11-CONNECT/discovered`; `D16-WIZARD/compat-check/768_dark_lv` says that the registry has this product under the name Example CMS |

#### 3. New findings

No new P0 or P1 of its own. The two shared ones (`D13-V-001`, `D13-V-002`) touch these pages:

- `D10-PASSPORT/owner-view`: "Everything PactLatch holds about Atlas"; Quay Forum "Read threads, Write drafts". `D10-PASSPORT/recipient-forum` and `D10-AGENT/overview` the same; `D11-SIGNIN/repeat`, "Rights in force", the same. `D12-GRANT/forum-shop-limits` has "Orders up to 50.00 EUR in total", Active since 29 Dec 2026, 13:23.
- `D10-PASSPORT/stop-all-confirm`: "Atlas: Stays registered. A new connection needs a new consent." The button opens (I) `D13-REVOCATION/summary-1-of-3`: "You revoked Atlas, and PactLatch refuses it".

##### P2

| ID | Screen, state | Evidence | Effect | Fix |
|---|---|---|---|---|
| D10-V-001 | D10-AGENT/revoke-confirm, D10-PASSPORT/stop-all-confirm, D10-INSTANCES/revoke-confirm | "Revoke Atlas", "Revoke all access", "Revoke Laptop" have only a success (I). The same acts in D13-REVOKE have a page for a missing answer | The most urgent acts are the ones where the person is not told what is known | Send them to the existing `D13-REVOKE/not-sent` and `all-not-sent`; one new state for the installation |
| D10-V-002 | D10 against D12, D13, D16, 320_light_ru and 768_dark_lv | A grant is «разрешение» and "atļauja" in D10, «поручение» and "pilnvarojums" in the other groups | One right looks like two things | One word per language. I am not a native editor |
| D11-V-001 | D11-CONNECT/issuer-unknown (also 768_dark_lv) | Alex, signed in, reads "Harbor, not one of yours. Atlas is not affected." | A person sees an attempt of an agent of somebody else and has nothing to do with it | Show the page to the one who brought the agent, or to the site |
| D11-V-002 | D11-SERVICE-ROLE/assigned/320_light_ru | «Приостановлен» / «а, нужно второе решение»; `svc-courier-` / `7f2a` | A status breaks inside the word, an identifier inside itself, against `DESIGN.md` section 10 | State on its own line, the note under it |
| D11-V-003 | D11-REGISTER/withdrawn-unknown (also 320_light_ru) | "PactLatch keeps reading the result" and no place where the result will appear | The person does not learn whether a connection exists | Name the place: "The result will be under Connections" |

##### P3

- Fingerprints split over two lines at 320.
- "Revoke Quay Forum", "Pause Hotel Linden" on the passport; D13 now says "Atlas at Quay Forum".
- `D11-SIGNIN/repeat` signs in at 14:10, the minute in which the forum blocks `member-42`.
- Version 3 of the forum connection is used by two branches (move 14:24, downgrade 14:32).
- `member-` / `42` breaks in running text at 320 Russian.
- `D11-LINK` and `D11-DEVICE` at 320 Russian are label over value for about 2,000 px before the button: correct, dense, and they look filled from one template.
- `D10-PASSPORT/moved`: "The right to order" without saying that it is the forum's shop.

#### 4. Journeys, features and handoffs

| Path | Result |
|---|---|
| J01, H1 | Hold: discovery, registration 14:11, consent 14:15, first sign-in with the granted rights |
| J02 | Holds: link, code and return agree with `D07-WP-AGENTS/member` |
| J05, R1 | Hold in these groups: repeated sign-in 13:20 and 13:23, last draft 13:23, block 14:10 |
| J06, R4 | Hold: Courier `assigned` agrees with the list and the waiting decision (Idris Vale, 30 Dec 14:02) |
| J09, H6 | Hold: plan, reconnect, `D10-PASSPORT/moved` and `moved-declined` tell the same move, new issuer, order right needs a new decision |
| J10 | Holds: the private service keeps its own document through the wizard |
| H2, H3 | The order right is granted in `D12-CONSENT/shop-order`; on return to the passport it is not there (D13-V-001) |
| K03 | Breaks at the passport: granted and shown rights differ (D13-V-001) |
| K05 | Holds: upgrade, upgraded, downgraded and the limit of the tested combination agree |

#### 5. What was not opened

I opened 114 frames: D10 41 (26 of 117 states), D11 48 (30 of 101), D16 25 (17 of 73 without AGENT-LOGIN), at least one of every screen, in all required widths. All states added since `5642069` were opened at least once. Not opened: most of loading, error, forbidden, reopen, and the states no finding names. Of the frames of finding D11-T-006 only English was opened. Pictures were read at one to two thirds of their size when several stood side by side. I did not see a page in use: focus order, keyboard and motion are not judged. I am not a native editor of Russian or Latvian.

<a id="d12-d13"></a>

### D12 and D13: fourth audit, run 52964471006 on `9b0b1a5`

Frames are under `run3/frames/`. Without a variant, the frame is `1280_light_en.png`. (I) marks a link target read in the inventory of `9b0b1a5`; a frame cannot show it.

#### 1. Verdict

The P0 and all P1 of the third audit are fixed, and D13-REVOCATION is now the strongest part of these groups: stopped, stored, reported, checked and overdue are apart on every page. The list of what Atlas may do is not complete: one active grant that can spend money is missing from the connections, from "Every grant" and from the passport.

The three worst things:

1. "Revoke every grant of Atlas? 4 grants", with Quay Forum "No payments". There are five; the fifth allows orders up to 50.00 EUR (`D13-V-001`, P0).
2. "Every grant" and "All access" have no result of their own: they end in the result of the flights grant or in the revocation of the whole agent (`D13-V-002`, P1).
3. Two pages state an end at the forum that the forum has not confirmed (`D12-V-001`, `D13-V-003`, P1).

**D13-REVOKE/scope at 320 px**, English, Russian and Latvian, and 390 dark Russian: nothing is cut and nothing overlaps; ten buttons of full width, each with its line of reach under it, about 1,500 px. All ten lead to their own preview or dialog. It is usable, and it is a list of ten equals: the group is not visible (session, one grant, one service, installation, agent, everything), and three helper lines are the same sentence. P3, below.

#### 2. Earlier findings

| ID | Was | Verdict | Frame and what it shows |
|---|---|---|---|
| D12-T-001 | P0 | Fixed | `D12-CONSENT/grant-not-sent/1280_dark_en`: "Is the grant in force? ... Atlas may already be able to book under it"; "Withdraw the grant: If it arrived, it is taken back". Also 320_light_lv |
| D12-T-002, N-034 | P1 | Fixed | 3 Nov 14:15 for the forum, 29 Dec 14:07 for the hotel on consent, grant and connections |
| D12-T-003, N-033 | P1 | Fixed | `D12-GRANT/active`: "Passing on: Off", no link to the passed-on grant; `delegated` speaks of a grant that allowed it |
| D12-T-004, N-060, K03 | P1 | Fixed | `D12-GRANT/changed-meanwhile`, 320_light_ru, 1920_light_ru: before 14:10 and now 14:12 beside each other |
| D12-T-005 | P1 | Fixed | `D12-GRANT/orphaned`, `project-scope`, `D13-CONNECTIONS/curator-left/390_dark_ru`: Test, closed 13:23 |
| D12-T-006 | P2 | Fixed | "Stop access" opens the scope of its own service (I) |
| D12-T-007 | P2 | Fixed | `D12-GRANT/hotel-booked`, also 390_dark_ru: the one booking is used |
| D12-T-008 | P2 | Fixed | `D12-CONSENT/version-granted`, `version-denied` name version 2.2 |
| D12-T-009 | P2 | Fixed | `D12-CONSENT/second-refused`: a reason; `not-sent`: a deadline |
| D12-T-010, N-059 | P2 | Fixed | `D12-CONSENT/policy-activation`, `D05-POLICY-PUBLISH/confirm`: Idris Vale on both |
| D12-T-011, N-028 | P2 | Fixed | `D13-CONNECTIONS/curator-left`: "2 services and 1 mailbox", "Who can end it" |
| D12-T-012, T-013 | P3 | Fixed | "A new request has to start with you" |
| D13-T-001, N-036 | P1 | Fixed | Forum 30 Dec 09:00 / 09:01, hotel 10:00 / 10:06, shop 11:00 / 11:14, each with its own revocation number |
| D13-T-002 | P1 | Fixed | `D13-ACTIVITY/moved`, `D13-CONNECTIONS/moved` |
| D13-T-003, T-018 | P1, P3 | Fixed | `D13-REVOKE/overdue-hotel`, `overdue-shop`, `sent-hotel`, `D13-ACTIVITY/ended-hotel`, `ended-shop` |
| D13-T-004, N-012 | P1 | Fixed | `grant-not-sent`, `grants-not-sent`, `all-not-sent` name one object each; also 320_light_ru |
| N-049 | P2 | **Open** | `D13-REVOKE/revoking`: "The flights grant at Linnet Air, and the other grants or connections, if you chose them too". See V-002 |
| D13-T-005 | P2 | Fixed | "Revoke at Hotel Linden" |
| D13-T-006, N-048 | P2 | Fixed | Ten reaches, ten targets; the session has its own dialog |
| D13-T-007, A-020 | P2 | Partly | Tables are whole. Running text still breaks: "member-" / "42" on `D13-REVOKE/ended-forum`, "buyer-" / "08" on `ended-shop`, "visitor-" / "17" on `overdue-hotel/320_light_ru`. `DESIGN.md` section 10 forbids it |
| D13-T-008, N-051 | P2 | Fixed | `D13-REVOKE/result`: price and number of both flights |
| D13-T-009, N-038 | P2 | Fixed | State, then the note on its own line |
| D13-T-010 | P2 | Partly | Right at 390 and 320. At 768 the note still stands in the column of labels: `D13-ACTIVITY/timeline/768_dark_lv` "dec_7w2n4x", "lidojums rezervēts, 206,00 EUR"; `D13-CONNECTIONS/shop-stopped/768_dark_lv` "Dalībnieks aģents" |
| D13-T-011, T-012, T-013 | P2 | Fixed | 8 operations with a link; nothing is promised after the confirmation; "its own report" in the head |
| D13-T-014 | P2 | Partly | `conflict` opens the hotel form filled in (I). `overdue`, "Dispute the missing answer", still opens the general form (I) |
| D13-T-015, T-016 | P2 | Fixed | Own history; 14:11 |
| D13-T-017 | P2 | Fixed | `D06-OPERATION/pending-verification`, `D01-RESULT/stages`: "Partly done"; `D06-RECONCILE/match`: "All items done" after the ticket. `D06-REDELIVER` not opened |
| D13-T-019, T-020, T-021, T-022, N-031 | P3, P2 | Fixed | Date whole; "New access: Stopped"; space under the box at 320; one length of the rule at 1920 |
| D13-T-023, N-037 | P3, P2 | Fixed | `D13-CONNECTIONS/stale`: "Activity" and "Stop access" stay; `offline`: "loaded this list at 14:10 EET" |
| D13-T-024 | P3 | **Open** | `revoking`: two dashed lines |
| D13-T-025 | P3 | Fixed | `D13-ACTIVITY/basis-order/320_light_ru`: the answer is in the lead |
| N-027, Q-012 | P2 | Partly | On `hotel-stopped`, `moved` and in the timeline some names and receipts are links and some are not |
| N-042 | P2 | Partly | `D13-REVOCATION/unsupported`: the address of the hotel is still text |
| N-044, N-045 | P2 | Fixed | First row dated; "A full ring: a check showed that access ended there" |
| N-046 | P2 | Partly | `D13-REVOCATION/conflict/320_light_ru` is clearer and still a full first screen |
| N-064 | P2 | Partly | `D13-REVOKE/loading/320_light_ru`: title and one dashed line, not the shape of ten choices |
| N-065, A-013 | P2 | **Open** | `D12-CONSENT/forbidden`: "Whom to ask: Support, if this address should open" |
| Q-018 | P3 | **Open** | `D13-CONNECTIONS/stale`: the notice ends short of the table |

Q-001, Q-004, Q-007, Q-020, Q-021, Q-058, Q-061 were not judged again one by one.

#### 3. New findings

##### P0

| ID | Screen, state | Evidence | Effect | Fix |
|---|---|---|---|---|
| D13-V-001 | D13-CONNECTIONS/by-agent (also 1920_light_ru, 320_light_en), stale, offline; D13-REVOKE/confirm-agent, grants-not-sent, preview-forum, confirmed-forum; D10-PASSPORT/owner-view, recipient-forum; D10-AGENT/overview | `D12-GRANT/forum-shop-limits`: "Orders up to 50.00 EUR in total, as member-42", Active, decided 29 Dec 2026, 13:23, "Rights at the forum: A separate grant: read, write drafts". `D01-APPROVE/shop-order`: "Your grant: Orders up to 50.00 EUR". by-agent, Quay Forum: "Read, draft, not granted: publish". confirm-agent: "4 grants", "Revoke 4 grants", and in the table behind it Quay Forum "No payments"; grants-not-sent: "Every grant of Atlas: 4 grants". Forum 2, hotel, shop and airline make five | The owner is told that Atlas cannot spend at the forum, and revokes "every grant" by a list that lacks one that can. After it the page says "Atlas can act nowhere without your decision", which nobody can check | Show the order right in the row of Quay Forum with its limit, count five grants, list them by name in the dialog, and add the right to the passport and to "What revoking Quay Forum touches" |

##### P1

| ID | Screen, state | Evidence | Effect | Fix |
|---|---|---|---|---|
| D12-V-001 | D12-CONSENT/withdrawn (also 320_light_lv, 768_dark_lv) | "It was in force for two minutes and is over now", "In force now: Nothing", and below "Quay Forum is told: Sent 14:17 EET, receipt not confirmed yet" | An end is stated where only the end at PactLatch is known. By the rule of the product a stop at PactLatch is not a stop at the service | "PactLatch gives nothing more since 14:17. Quay Forum has not confirmed yet", and a link to that confirmation |
| D13-V-002 | D13-REVOKE/confirm-agent, confirm-all, revoking; D10-PASSPORT/stop-all-confirm | confirm-agent: "Atlas stays registered and connected. It can sign in", "You see each confirmation next". Next is `revoking`, "The flights grant at Linnet Air, and the other grants or connections, if you chose them too", with three ways on (I): `result` "The flights grant is revoked"; `result-unknown`; `confirmed` "PactLatch gives Atlas nothing new", then "You revoked Atlas, and PactLatch refuses it" | Two of the ten choices have no result. The one the person reaches denies what was promised: Atlas stays connected, or Atlas is revoked | A result for "every grant" (five rows, connection kept, sign-in kept) and one for "all access" (agent stays registered); `revoking` names what was chosen |
| D13-V-003 | D13-REVOKE/confirm-session, ended-session (also 320_light_ru) | "The session is ended. Atlas is signed out of Quay Forum", 14:15. No check, no source, no word of the forum; by the inventory no state for a missing answer. A session lives at the forum | An outcome at a service is claimed without proof, on the first choice of the list | The three parts used for a connection: stopped by PactLatch, confirmed by the forum or not yet; and the state for no answer |

##### P2

| ID | Screen, state | Evidence | Effect | Fix |
|---|---|---|---|---|
| D12-V-002 | D12-CONSENT/hotel-limits, shop-order, version-change, extension | Each grants a right or money and has only grant and refuse (I); the flight grant and the first consent have the state for no answer | One act, two levels of honesty | The state `grant-not-sent` for each |
| D13-V-004 | D13-REVOKE, grant at the hotel, grant at the shop | The revocation of these two grants has no state for no answer (I); the flights grant has one | As above, for a stop | As above |
| D13-V-005 | D13-CONNECTIONS/moved (also 320_light_ru) | "3 of 3"; history, then "Open the move" opens `D15-MIGRATION/two-of-three` (I). "Stop access" opens the ten choices with a flights grant that was not copied | The finished move reads as unfinished; a grant is offered that does not exist | Open `completed`; a scope without the flights grant |

##### P3

- `scope`: no groups in ten equal choices, three identical helper lines, labels of unequal length.
- `sent-hotel-resolved` has no action, only the path above the title.
- Overdue in Latvian is "Nokavēts" and "Kavēts".
- `D12-CONSENT` review: "Grant what I chose" is active with nothing chosen.
- `D12-CONSENT/hotel-limits`: "The flight that waits" on a page about a hotel.
- `D12-GRANT/changed-meanwhile`: values that did not change stand between the two columns.
- `D12-GRANT/org-suspended`: an administrator of Fernhill Labs suspends the personal agent of Alex; no line says by what right.

#### 4. Journeys, features and handoffs

| Path | Result |
|---|---|
| J01, J02 | Hold through consent, first grant and connections |
| J03, J07, R5 | Hold: `op_9f3k7c2a`, 206.00 EUR, sent 14:12, read 14:13, `rcp_4m7t1q9z` on D01, D06, D13. The grant keeps 190.00 EUR left |
| J04 | Holds: 299.00 EUR one-time 14:08, grant of 300.00 EUR unused |
| J05, H2 | Breaks after the order: the right behind `op_2d7e4b9a` (22.50 EUR) is in `basis-order` and in no list of rights (V-001) |
| J06 | Holds: suspended drafts and booking, second decision by 30 Dec 14:02 |
| J08, R3, H4 | Hold for the whole agent: 12:00, 12:01, 12:06, 12:14, late event 12:09, 3 of 3. `D06-REVOCATIONS/overdue` agrees (12:07, 2 of 3). Breaks for "every grant" and "all access" (V-002) |
| J09, H6 | Hold; one step back at "Open the move" (V-005) |
| R1, R2 | Hold: block 14:10, difference and comparison agree |
| R7, H5 | Hold where they touch these groups |
| K01 | Holds for services; breaks for the session and the withdrawn consent (V-003, D12-V-001) |
| K02 | Holds |
| K03 | Breaks: the order right is granted and in effect, and the lists of rights do not show it (V-001) |

#### 5. What was not opened

I opened 202 frames: D12 69 (59 of 72 states), D13 133 (88 of 119), and 20 of neighbours and print. All new states since `5642069` were opened, at 1280 light English and part of them in other variants. Not opened: `D06-REDELIVER`, the emails of D08, most of error, forbidden, reopen and loading, `D13-CONNECTIONS/sources-missing` in a second variant. Frames were read reduced when several stood side by side. Focus, keyboard and motion are not judged. I am not a native editor of Russian or Latvian.

<a id="d14-d15"></a>

### D14 and D15: fourth audit, run 52964471006 on `9b0b1a5`

Frames are under `run3/frames/`. Without a variant, the frame is `1280_light_en.png`. (I) marks a link target read in the inventory of `9b0b1a5`; a frame cannot show it. `D14-DIRECTORY` is not in my scope, so D14-T-003 is judged only from its other side.

#### 1. Verdict

The P1 of the third audit that I could judge are fixed: the print for Linnet Air names no other service, a correction touches only the owner's own statement, the move of Atlas ends on pages that agree with it, and keys are compared by fingerprint. One new P1: a person can admit an action of Ledger under a right that is suspended at that moment.

The three worst things:

1. Mara Lind admits "Issue one laptop at Stores desk" for Ledger at 14:10; that right is suspended from 27 Dec until 14:30, and the page does not say so (`D14-V-001`).
2. If the answer to an export or to a new trusted issuer is missing, the person can only send it again, although the packet or the trust may be out already (`D14-V-002`).
3. The dialog that closes the profile hides two of its six lines at 1280 without a sign, and at 320 the safe button is below the window (`D15-T-006`, Partly).

#### 2. Earlier findings

| ID | Was | Verdict | Frame and what it shows |
|---|---|---|---|
| D14-T-001, N-002 | P1 | Fixed | `D08-PRINT/dispute-packet/A4_en`, `A4_ru`, `Letter_en`: "Other services: They are no part of this dispute", "Stated by: The owner of traveler-63". `D14-PACKET/recipient-view/390_light_lv` agrees |
| D14-T-002, N-007 | P1 | Fixed | `D14-PACKET/correction-draft/320_light_ru`, `correction-confirm/390_dark_ru`, `correction/390_dark_ru`: only the own statement; the rest "read again at 16:40 EET", payment record with a valid signature |
| D14-T-003 | P1 | Not judged | `D14-TRUST/facts`: declared 14 Dec 2026. The card belongs to another reviewer |
| D14-T-004 | P1 | Fixed | `D06-CLOUD-ORG/restricted`: restricted 12:15, appeal opened 12:20, link to `D14-MODERATION/own-case` (I) |
| D14-T-005, N-006 | P2, P1 | Fixed | `D14-APPEAL/late-decided`, also 1920_light_ru, 390_dark_ru |
| D14-T-006 | P2 | Fixed | `reviewer-view/768_dark_lv`, `accepted`, `rejected`: three entries, one key `key_4c81` |
| D14-T-007 | P2 | Partly | APL-0457: the text is on `submitted`, `in-review`, `reviewer-view`. The appeals about the hotel's answer, the late confirmation, the registration and the block do not show what was sent |
| D14-T-008 | P2 | Fixed | `stale/390_light_en` "Refresh first", `offline/390_dark_ru` «Нет соединения» |
| D14-T-009 | P2 | Fixed | `D14-TRUST/facts`, also 390_light_lv: one button above the table |
| D14-T-010 | P2 | Fixed | `D14-MODERATION/case/768_dark_lv`: no default, "Absent" at a reading of 29 Dec |
| D14-T-011, T-012, T-013 | P2 | Fixed | "read the amount at 14:13 EET, not the record itself"; an address field; one time |
| D14-T-014, T-017, T-018, T-019, T-020 | P3 | Fixed | `decided-rejected/390_dark_ru`; `in-dispute/768_dark_lv` "Follows from the charge"; `exported/320_light_lv` |
| D14-T-015 | P3 | Partly | `late-submitted` can be withdrawn; `late-in-review`, `hotel-submitted`, `registration-submitted` cannot |
| D14-T-016 | P3 | Partly | `replied` has its own actions; the queue still shows the reply as due |
| D14-T-021 | P3 | Partly | Four pages instead of five; half of page 4 and a third of pages 1 and 2 are empty |
| D15-T-001 | P1 | Fixed | `two-of-three` opens `resumed` (I): "Only Paper Lantern was asked" |
| D15-T-002, N-031 | P1 | Fixed | `completed`, `completed-declined`, then `D13-CONNECTIONS/moved`, `moved-declined`, `D10-PASSPORT/moved`, `moved-declined` |
| D15-T-003, N-008 | P1 | Fixed | `key-changed/320_light_ru`: both fingerprints, "get it by phone, not from the metadata"; `checked/320_light_lv`: "does not prove who runs this issuer" |
| D15-T-004, A-010 | P1 | Fixed | `list`, `recertification`: "The waiting decision", waits for Idris Vale, 30 Dec 14:02 |
| D15-T-005, K03 | P1 | Fixed | `list` (also 390_dark_ru, 768_dark_lv) agrees with `D11-SERVICE-ROLE/assigned` |
| D15-T-006 | P2 | Partly | Title and question are now visible. `close-confirm` at 1280: the list stops after "Receipts of 4 operations"; "Security entries" and "The record of this deletion" lie below, with no sign. 320_light_ru and 320_light_lv: "Keep my profile", which holds the focus, is cut or below the window |
| D15-T-007 | P2 | Fixed | `deletion`: "The last email comes when the services answer, or by 31 Dec 2026, 12:00 EET" |
| D15-T-008, T-009 | P2 | Fixed | `ISSUERS/list/1920_light_ru`: "End trust" in its row; "Agents of Fernhill Labs and of its members" |
| D15-T-010, T-014 | P2, P3 | Fixed | "Decide on Linnet Air again"; "Ended at all three" on both |
| D15-T-011, N-020 | P2 | Fixed | `partial` of ISSUERS, ORG-AGENTS, PRIVACY and `D14-POLICY/partial/320_light_lv` keep the main action |
| D15-T-013 | P2 | Fixed | `history-export` in and left out; `synced` before and now; `curator-asked` three steps; `manual-admitted`, `manual-refused` "What Ledger may do now" |
| D15-T-015, T-016 | P3 | Fixed | "again on 29 Dec 2026, 14:10 EET"; last success 29 Dec 13:23 |
| D15-T-017 | P3 | Fixed | `recertification/320_light_ru`: the action stands above the records |
| A-011 | P1 | Partly | Packet, issuer, directory, profile, moderator's reply and curator have the state. Decisions do not: V-004 |
| A-020 | P2 | **Open** | `MIGRATION/completed-declined/320_light_en`: `pactlatch.` / `example`, `id.fernhill.` / `example`. Both are under 20 characters; `DESIGN.md` section 10 forbids the break |
| A-132 | P2 | Fixed | Print: `--packet packet-pkt_6r1y4b.zip` |
| N-009, N-010, N-013 | P1 | Fixed | `local-confirm/390_dark_ru`, `local-on`; `attest/390_dark_ru`, `attested`; `reason-visible/320_light_lv` "Nekad, deklarēta 14. decembrī" |
| N-017 | P2 | Fixed | `D03-VERIFY/packet-dispute`: `pkt_6r1y4b`, 206.00 and 213.00, 1 original missing. The corrected packet: P3 below |
| N-018 | P2 | Partly | Still no choice per field; the page now says why |
| N-037, Q-038 | P3, P2 | Fixed, Partly | Text and addresses whole at 320 (`APPEAL/not-sent`, `ISSUERS/add`, `DIRECTORY-SYNC/setup`). Two selects still cut their value: «Служебные агенты той организа», «Hotel Linden: инцидент от 22 дек» |
| Q-004 | P1 | Partly | "Denied" and "Refused" are still the palest words of `reason-visible` and `manual-refused` |
| Q-005, Q-019 | P1, P2 | Fixed | No copper way back on `PACKET/offline`; `ISSUERS/stale` has full dates |
| Q-017, Q-018 | P2 | **Open** | "Demonstration data ..." inside `TRUST/facts`, `PRIVACY/deletion`; notices end short of the table |

A-014, N-029, Q-006, Q-007, Q-008, Q-021 were not judged again one by one.

#### 3. New findings

No P0.

##### P1

| ID | Screen, state | Evidence | Effect | Fix |
|---|---|---|---|---|
| D14-V-001 | D14-POLICY/manual-review, manual-admitted against D15-ORG-AGENTS/list, recertification, attest, attested | manual-review: Ledger "Asks to: Issue one laptop at Stores desk", asked 29 Dec 13:52, "Facts it read: The owner is confirmed, the key is proven". manual-admitted, 14:10: "What Ledger may do now: Issue one laptop at Stores desk, Once, by 29 Dec 2026, 15:10". list: "Issues equipment at Stores desk, suspended until attested". attest: "suspended since 27 Dec 2026". attested: in effect from 29 Dec 14:30 | At one moment, in one organization, the same right is suspended and admitted. Either the suspension does not hold, or the page promises an action that will be refused. The person deciding is not told, on the page or in the dialog `admit-confirm` | Another right for this request, or: "The right is suspended until Elin Sato confirms it", with "Admit" held and the reason beside it |

##### P2

| ID | Screen, state | Evidence | Effect | Fix |
|---|---|---|---|---|
| D14-V-002 | D14-PACKET/not-sent (also 320_light_lv), D15-ISSUERS/not-sent (also 320_light_lv) | "If the export arrived, Linnet Air can already download the packet"; only "Export it again". Issuer: "Trust now: Not known"; only "Send it again" | The person who wants to stop cannot, against the rule that such a request can be sent again or withdrawn | "Stop the release, if it arrived", "Withdraw the trust, if it arrived" |
| D14-V-003 | D14-APPEAL/late-decided (also 390_dark_ru, 1920_light_ru) | "An independent review: Can be asked for until 14 Jan 2027, by you or by Paper Lantern"; the only button is "Open the revocation" | A right with a term and no way to use it. `rejected` has that way | The same action as on `rejected` |
| D14-V-004 | D14-MODERATION decisions, reviewer's accept and reject, D14-PACKET/correction-confirm, the appeals about hotel, registration and block | No state for a missing answer (I) | A decision that others are told of may be taken twice in the mind of the person | The existing form of `not-sent` |

##### P3

- `PACKET/correction`, "Check offline", opens an empty check (I), not the corrected packet.
- `PACKET/fields`: "The owner of traveler-63" and "You" for one person in one table.
- MOD-0403 was opened after MOD-0406.
- `PACKET/incomplete-observation` tells of another booking with the times of `op_9f3k7c2a`.
- `reviewer-view` has no word of the hotel's confirmation of 30 Dec 10:05, on which `accepted` rests.
- `ISSUERS/suspended`: "Add it again by name" beside a button "Check it again".
- `DIRECTORY-SYNC/setup`: "29 Dec 2026, 13:23 EET 47" / "min ago".
- `MIGRATION/completed`: "Not copied: permissions" over "Reading and drafts are kept"; say that the forum keeps its own.

#### 4. Journeys, features and handoffs

| Path | Result |
|---|---|
| J06 | Holds: account closed 13:23, handover, waiting decision, role page |
| J08, H4 | Hold: 12:00, 12:00:30, 12:14, filed 12:20, decided 31 Dec 11:00. After the decision the review has no way in (V-003) |
| J09, H6 | Hold: export 14:21, start 14:24, hotel 14:27, 2 of 3 at 14:35, resumed 30 Dec 09:05, decided 09:07; passport and connections agree |
| R2, H5 | Hold: 213.00 against 206.00 EUR, `pkt_6r1y4b`, exported 15:30, downloaded 16:02, corrected 16:40, on packet, print and check |
| R4 | Breaks: Ledger's right is suspended and admitted (V-001) |
| R6 | Holds from the denial 12:50 to the decision 30 Dec 10:15 and the new count |
| K01 | Holds: `PRIVACY/deletion` keeps verified, stored and offline apart |
| K03 | Breaks at Ledger (V-001) |
| K04 | Holds: preview, print, recipient, expiry, withdrawal and correction agree |

#### 5. What was not opened

I opened 170 frames of D14 and D15 (D14 92, 73 of 111 states; D15 78, 56 of 91) and three printed sheets (the last page of Letter_en only in part). All new states since `5642069` were opened at 1280 light English and part of them in other variants. Not opened: `D14-DIRECTORY` (not mine), most of loading, error, forbidden, reopen and expired, `ISSUERS/check-failed`, the emails of appeals. Frames were read reduced when several stood side by side. Focus, keyboard, scrolling inside a dialog and motion are not judged. I am not a native editor of Russian or Latvian.

## Answers by group

Written by the models that changed the pages. An answer says what was changed in the source, not what a run showed.

### site: answers to audit4/site.md

Nothing was built, linted, tested or rendered here. Paths are under design/preview/src/site/. The inventory patch is inv/site.json (not applied; apply_inv.py without --write reports 0 problems).

| ID | What was done | Files |
|---|---|---|
| D02-V-001, site-N-014 | The rule that stacks a value under its label at 24rem and below now also covers a labelled `th`. Read from the cascade only: the frames at 320 must confirm it | site.css |
| D16-V-001, D03-T-003 | One source: action and level of each run, and what each plugin offers. The matrix, the reports, the cards and the login page read it. Example CMS: L1, L3, "Sign-in. Write a draft. Publish: not proven yet". Example Shop: L3, "Order, changed fee. Refund: not proven yet". The column is now "What was proven" | copy/catalog.ts, copy/login.ts |
| D14-V-001, D02-T-007, site-N-024 | Seal beside the head on search and card, only the core lit. All dark on none, no-match and removed. `limited` keeps no object | copy/directory.ts |
| D03-V-001, site-N-020 | Object removed from the head. Catalog and filter first, legend last, "Generate an adapter" a plain link after the list. A chosen filter stays open above 40rem and folds below it | copy/catalog.ts, figure.ts, Figure.astro, Page.astro, site.css |
| D03-V-002 | PRD: 422 is an unsupported guarantee, 409 a conflict of key or state, 202 carries operation_id, review is an outcome. The problem table is now by status, because the PRD names no code for 422 and 409. `terms_changed`, `rate_limited` and `source_unavailable` left that table | copy/docs.ts |
| D03-V-003 | The L1 article allows reading only; writing needs level 3 | copy/docs.ts |
| D03-V-004 | Self-host, install and download-unavailable say that nothing can be installed today. No main button for a build. The claim that a local demo runs is gone: the repository has none | copy/run.ts, copy/catalog.ts |
| D03-V-005, K01, K02, K03, K04 | Fourth part of the Docs index, four links to existing states. `/revocations` and `/policy-simulations` are in the API excerpt | copy/docs.ts |
| D03-V-006, D03-T-011 | RU verdict is "Не как согласовано" | copy/verify.ts |
| D03-V-007 | Install and download-unavailable have a record card. The benchmark report is accepted as a work page: an object would push its table down | copy/catalog.ts |
| D03-T-008 | Level under the action, account model as a filter and as a row of the report, a separate test set for L1 and for L3 | copy/catalog.ts |
| D02-V-002 | Was fixed in 293ce2e; no edit now | |
| D02-V-003 | Checks are written as instructions | copy/run.ts |
| D02-V-004 | One line says that Linnet Air is in the next example; space added | copy/home.ts, screens/Home.astro, site.css |
| D02-V-005 | "Did not load"; email late since 13:58 in both states | copy/run.ts |
| D02-V-006 | The row says "Not open: its address is not verified" | copy/trust.ts |
| D14-V-002 | Dates stay on one line in the directory and the matrix; the Latvian one may break after "gada" | copy/catalog.ts, copy/directory.ts |
| A-008 | `focus` set on search, menu, consent, the abuse form and three states of the docs. The abuse form now really focuses its first wrong field, and the menu its head | Shell.astro, inv/site.json |
| A-015 | The loading blocks take the whole column. The dot was not traced | site.css |
| site-N-009 | The sample is named "Quickstart: rcp-demo-0002"; the link already opened it | copy/verify.ts |

#### Open
- A-009: no person has checked the pages. A-006 and A-028 cannot be judged from the sources.

#### Inventory
- D03-DOCS/index gains revocation, simulation, effective-rights and dispute-packet. No transition was removed or re-targeted.
- `focus` was not set on the result states of D03-VERIFY.

#### Look at first in the run
- 320 px: every table. D03-INTEGRATIONS/all at 1440: words in the first 900 px (my estimate is about 80, not measured).
- D02-REPORT-ABUSE/field-error now scrolls to the wrong field when it opens.
- Seal on D14-DIRECTORY at 390 and 1920; record card on D03-INTEGRATION/install.

### D01, round 5

Checked by text scans only (brackets and quotes, three arguments of `x()`, repeated `const` names per builder, ids against the inventory, registry pairs, `apply_inv.py` without `--write`: 0 problems). Nothing was built, linted, typechecked or rendered. Files: `design/preview/src/app/copy/d01a.ts` (a), `d01b.ts` (b), patch `inv/d01.json` (inv).

| ID | What was done | Files |
|---|---|---|
| D01-V-001 | The two-person approval has its own path: RESULT/queued-second (14:12 Alex Morgan, 14:16 Mara Lind, nothing sent) > RESULT/second-match (sent 14:16, read 14:17 with the ticket, acknowledged 14:18) > RECEIPT/two-person (both people and times, basis, sequence 6), plus HISTORY/second-given and two-person. `second-approved` of two-person-waiting leads to it; the one-person pages are no longer reached | b, inv |
| D01-V-002 | Ticket row (issued, with the time read) on RESULT committed-ack-pending, recovered, found-late, new-offer-match, second-match, signature-pending, reopen, committed-mismatch, compensation-linked, and on every flight receipt, masked and payload-deleted included. RECEIPT/unknown now names three missing facts, the ticket too. HISTORY/live: "booking and charge match; the ticket is not known yet"; "Facts match" comes only with the ticket, 14:14 | b |
| D01-V-003 | Mine already agree (`op_3k8w5r1b`, 14:05, `rcp_2j6v9n4e`). The missing rows are in D13, D04, D08 | none |
| D01-V-004 | "has not acknowledged this receipt"; "No attempt ... was acknowledged"; the head of the receipt too | b |
| D01-V-005 | independent-mixed: the guidebook is done, the flight and the hotel wait. The rows open book-match ("Partly done") and review | b, inv |
| D01-V-006 | Hotel receipt acknowledged 14:09 | b |
| D01-V-007 | "closed, nothing was sent" on new-offer, and the same words on REQUEST-NEW/requested | a |
| D01-V-008 | reason-saved: the reason is an addition to the refusal; the receipt was signed before it and does not hold it | a |
| D01-V-009 | REQUEST-NEW/confirm has two named ways back, revision 1 and revision 2 (the registry pair confirm > one-time stays) | a, inv |
| D01-V-010 | pending-verification has the event "Accepted for another amount" > accepted-differs | b, inv |
| D01-V-011 | pending-items: hotel and guidebook done (317.50 EUR charged), only the flight is open; all three rows open their results | b, inv |
| D01-V-012 | compose-unknown and not-sent-unknown no longer offer "Another term" | b |
| D01-V-013 | "Revoke the grant" removed from RESULT/queued; not a registry pair, and D13-REVOKE/confirm-one keeps its other ways in | b, inv |
| D01-V-014 | Lines for flows.md below | request |
| D01-T-012 | card-changed, post-published, shop-new-match, new-offer-match open a history of their own | b, inv |
| D01-T-035 | The row "If you revoked the grant" is gone. "Read again" after a revocation opens the new RESULT/revoked-accepted, which keeps the revocation; the registry pair to pending-verification stays as the event `accepted` | b, inv |
| D01-T-036 | Histories of the dispute and the refund have the ticket, the receipt and its acknowledgment | b |
| D01-Q-019 | History entries keep the time and "EET" together (no-break space) | b |
| F-17 step 7 | HISTORY/basis is now the flight that did run under the grant: 60.00 EUR, 10:15, `op_1d6a8f3b`, `rcp_3t7v5q2k`, as in D13 | b |
| A-015, Q-010, Q-018 | Not mine: loading shape, unchanged values between columns, notice width | integrator |
| Q-039 | Not changed: masked receipt at 320 px | integrator |
| D08-N-010 (T-040) | Not mine | D08 |
| D01-T-020 | Answered in round 4, not judged by the audit | none |
| N-013 | The owner's | none |
| D08-V-003, V-004, V-005 | First attempt 14:14 and "acknowledged" wording agree here. RECEIPT/unknown: booking, charge and ticket are all unread; D08-AGENT-MSG/unknown should name the same three | D08 |

#### Lines for design/flows.md
F-15, replace step 5 with:

    | 5 | system | both approvals are recorded and the operation is admitted | `D01-RESULT/queued-second` |
    | 6 | user | sees the result with both people and both times | `D01-RESULT/second-match` |
    | 7 | user | opens the receipt that names both | `D01-RECEIPT/two-person` |

F-15, alternatives:

    | the second person refuses | `D01-RESULT/second-refused` | Terminal |

F-16, step 5 and the alternative:

    | 5 | user | decides on the new offer | `D01-APPROVE/new-offer` |
    | expired after approval, before admission | `D01-RESULT/expired-approved` | No effect |

F-17 step 7 needs no change: the page now shows such an order.

#### New states (10)
RESULT: queued-second, second-match, revoked-accepted. RECEIPT: two-person. HISTORY: second-given, two-person, new-offer, card-changed, post-published, shop-new. Their page files are the integrator's.

#### Requests
- D06-RECONCILE/match (`d06a.ts`): add after the row "Found": `[d.stages.ticket, [mark(d.stages.issued), day('14:20')]]`, and say in the lead that booking, charge and ticket match.
- D08-PRINT takes its rows from RECEIPT, so each printed flight receipt is one row longer: look at the page breaks.

#### Facts for the owner
- The two-person branch keeps `op_9f3k7c2a`, `LA7QK2` and `rcp_4m7t1q9z`: it is another course of the same operation, not a second booking.
- Trip while independent-mixed: 18.50 EUR charged; pending-items: 317.50 EUR.
- In the revocation branch Linnet Air accepts the request at 14:14.
- HISTORY/basis: the grant was given at 09:00 (as D12), the flight asked, booked and read at 10:15.

#### Build risks
- The 10 new states fail the build until their page files exist.
- `choices` of the dispute form now uses a typed spread; `what.replaceAll` needs ES2021.
- REQUEST-NEW/confirm has three actions.
- Longest new event label: LV "Aviokompānija pieņēma pieprasījumu", 34.

### D04 and D09, round 5

Nothing was built, linted, type-checked, tested or rendered. Text scans only: brackets and quotes, three arguments of all 990 `x()` calls, unused and early `const` names, ids per state against the patched inventory (ids drawn through helpers were read by eye), `apply_inv.py` without --write: no problem on D04 or D09. The last run listed one on another group's screen, D10-PASSPORT/stop-all-confirm `confirm` > D13-REVOKE/all-revoked (link broken), while other patches were still arriving.
Files: a = `design/preview/src/app/copy/d04.ts`, b = `design/preview/src/app/copy/d09.ts`, inv = `inv/d04-d09.json`.

| ID | What was done | Files |
|---|---|---|
| D09-V-001, N-009 | AGENTS/no-connections says 1.9, Laptop active. The wizard and the claim said it already. D10-AGENT/no-access is D10's | b |
| D09-V-002 | The whole recovery of Server is dated 30 Dec: revoked 12:00, Quay Forum 12:01, code mailed 12:02, deadline 6 Jan 2027 12:02, Hotel Linden 12:06, new key 12:16. The target stays D09-RECOVERY/pending (written to shared-d13.md) | b |
| D09-V-003 | Row "Already sent" with the stay of 11:58: "Being established" on keys-lost (12:02), "Not carried out, no charge, read 12:06" on keys-restored, keys-withdrawn, keys-unconfirmed, as D13-REVOKE/sent-resolved | b |
| D09-V-004 | Both reports: "A new record is in the list at once and cannot act until its key is proved". The environment stays Test: STORY4 puts D09-IMPORT in Test. D15-ORG-AGENTS/imported has to say Test (shared-d15.md) | b |
| D04-V-001 | Not done as proposed: D05-CONNECT and steps 2 to 5 are pages of Fernhill Labs, so the button and the event would move the owner into another organization. The page is no longer "step 1 of 5": it says that no service is connected yet, gives the two ways, and says when the first run opens | a |
| D04-V-002 | The trial is on Stores desk with Report builder, the application D05-AGENT-APPS/register registers, because Atlas is at no other site. One laptop issued in the sandbox, the stock read back. A failed trial opens D05-TEST/readback-mismatch, which shows the same numbers | a, inv |
| D04-V-003 | "Review and decide" is the filled button; "Revoke all access" is an outline | a |
| D04-V-004 | Unlinked rows say where their receipt is or that only the record is kept. The flight of 10:15 opens D01-HISTORY/basis; new button to the activity of Atlas | a, inv |
| D04-V-005 | HOME/reopen is the home page with its links and grants, under the message | a, inv |
| D01-V-003 | Guidebook, 18.50 EUR, 14:05, on the home page (the two latest are now 14:08 and 14:05) and in the history, 7 operations. It opens D01-RESULT/book-match | a, inv |
| STORY5: five grants | The shop of Quay Forum is the fifth grant: list, home, filters (8 with the ended ones), texts. It opens D12-GRANT/forum-shop-limits. At 14:10 all 50.00 EUR are left | a, inv |
| STORY5: no answer came | Ending the session on the phone has its page without an answer, and a page for the withdrawal | a, inv |
| STORY5: pause to 13:30 | SHELL/writes-paused stands with CONTROLS/paused, read at 12:50; no change | none |
| D04-T-024 | Expired and withdrawn invitations have their date, and say why the inviter is not shown | a |
| D04-T-023 | Open here: the email is D08's, the reviewer did not open it, and neither the D08 audit nor its round 5 report names the row | none |
| N-027 | Request 1 | request |
| N-031 | Needs a native editor of Latvian | none |
| A-023 | Answered by V-001 to V-004 | a, b |
| A-006, A-008, A-009, A-017 | Need a run or a person, not a page. Nothing changed for them | none |
| D08-V-001 | The claim pages already say Laptop, 1.9, 3 Nov 13:45, until 14:15 | none |
| D05-V-002 | Open: "Room reserved, Hotel Linden, 14:08" stays on D04-HOME, a decided fact. `d05a.ts` still says "Off, read only" for the hotel and had no change when this was written; request 5 | request |

#### New states (2, page files are the integrator's)
D04-DEVICES/end-not-sent, D04-DEVICES/end-withdrawn.

#### Requests
1. N-027, `app.css`, after the line `.appbar__where .pick > ul { inset-inline: 0 auto; }`. The open list then moves the page down instead of lying on the title. It applies from 60rem up, the width of the finding (1280); narrower windows are not covered. The three items are 44 px each; the height was not measured:

       @media (min-width: 60rem) { header:has(> .appbar .appbar__where .pick[open]) { margin-block-end: calc(3 * var(--target) + 2 * var(--space-xs)); } }

2. D15-ORG-AGENTS/imported: `t.live` to `t.test`, and the comment above it.
3. D13-REVOKE/confirm-all: "4, one at each service" has to become five grants.
4. D05: the applications "Atlas desktop" and "Atlas service" of Fernhill Labs contradict "Atlas is at no other site".
5. D05-V-002: D05-SERVICES/list, D05-ACTIONS/list and D05-PRODUCTION/checklist must not call Hotel Linden read only while a room was booked there at 14:08 (D05's fixer).

#### Facts invented or changed (for the owner)
- Recovery times of 30 Dec, listed at D09-V-002. Both keys lost uses the same clock; the code was mailed at 12:10 before.
- The stay of 12 Dec: "Only this record is kept".
- The request to end the phone session is withdrawn at 14:12.

#### Targets changed or removed
- HOME `operation-lost` is replaced by `operation-book`. ONBOARD/trial-failed `diagnostics`: readback-mismatch, was failed-contract. No pair the registry requires was touched.

#### Build risks
- d04.ts now imports `./hosts` and `./deal`; neither imports d04. Types were not checked.
- The two new states stop the build until their page files exist.
- HOME/reopen now differs from HOME/default only by the message.

### d05, round 5

Files: a = d05a.ts, b = d05b.ts, c = d05c.ts, o = ops.ts, inv = inv/d05.json. Nothing was built, linted, typechecked or rendered.

| ID | What was done | Files |
|---|---|---|
| D05-V-001 | Tomas, Elin and Priya have the source "Company directory" on every page. No "Change role" and no removal: "The directory sets it by group" and a link to D15-DIRECTORY-SYNC/setup. The pages of role change and removal are now about the one member with a local role, Alex Morgan, who joins through D04-INVITE | c, o, inv |
| D05-V-002 | Hotel Linden: write on, `remote`, tests passed on SERVICES, ACTIONS and PRODUCTION. Harbor Weather is the fourth service and takes over ACTIONS/capability-removed and WRITE/unsupported. Counts follow, also in CONFIG-TRANSFER | a, c, o |
| D05-V-003 | Revocation sent, last known and withdrawn at 14:04; it is carried out at 14:05 | a, c |
| D05-V-004 | Log has 15 rows: added 11:20 support case, 12:44 pause, 13:00 support access, 13:24 curator, 13:30 end of the pause, 13:41 issue. Three new object filters; the stale page keeps the five rows up to 13:23 | c |
| Found while adding rows | Every time in the log opened the entry of the revoked issue. Only its own row of 14:05 does now, and a marked demonstration line says so; the filtered view (policy) opens none | c, inv |
| D05-V-005 | The row of 10:40 is out | c |
| D05-V-006, T-006 | A marked demonstration line says that only CI pipeline is rotated and revoked here, that ERP sync has the same two actions and that a revoked key has none | b |
| D05-V-007 | CONFIG-TRANSFER/secret-not-sent and secret-withdrawn. The page says that it never keeps the value | c, inv |
| D05-V-008 | "When the attempts run out", or after 24 hours at the latest | b |
| D05-V-009 | The cursor of Ops hook is `evt_4c8r2w` (stale page: `evt_4b6w1k`) | b |
| D05-V-010 | Rollback sent and withdrawn at 14:19; it is carried out at 14:20 | c |
| STORY5, withdrawal | The shared page gives the time of the record and says that anyone the request had reached is told | c |
| Atlas desktop, Atlas service | Now "Ledger desktop" `app_ledger_desk` and "Ledger service" `app_ledger_svc`. Searched src/app and src/site: the old names and ids stood only in d05b.ts | b |
| A-012 | ROLES/matrix says that moderation and appeals belong to the site and support cases to PactLatch cloud. The keys themselves are not named | c |
| A-014 | Every offline page of D05 names 29 Dec 2026, 14:10 EET | a, b, c |
| A-023 | Answered by V-002 to V-005 | a, b, c |
| Q-005, Q-028, N-035 | Not justified for the page named: in the frame AUDIT/reopen/1280_light_en the three buttons stand under the title, above the table | none |
| Q-006 | "Not accepted" has the ring of an ended outcome, so the dotted ring means unknown only on MAP/errors | a |
| Q-008 | "Version 7, a draft" is one line | c |
| Q-012 | A marked demonstration line says that only Stores desk opens and names the order. No sorting was added | a |
| N-056 | No change: Receipt archive already has its own event, `evt_test_8k2e` | none |
| N-049 | Kept: it marks made-up numbers | none |
| N-066 | Not shortened: the matrix must list every right | none |
| A-026, Q-020, Q-021 | Need a native reader | none |
| A-006, A-008, A-009, A-017 | Not visible in a frame; not judged | none |

#### Requests
1. Integrator, page files: `D05-CONFIG-TRANSFER/secret-not-sent`, `D05-CONFIG-TRANSFER/secret-withdrawn`. The build stops without them.
2. N-053, View.astro, `spec.dialog.ends`: set a value that is wholly an identifier (`/^[a-z]+([._][a-z]+)+$/`) in the code face, and the same token inside `dialog.text`.
3. A-020, shared: `operations.read_sensitive` and `deliveries.redeliver` break inside the word at 320; allow a break only after "." and "_".
4. A-100, shared filter: a typed range needs two date fields; the filter has select fields only.
5. Q-010 and A-015 are yours; I have no exact change.
6. d06b.ts, `quality`: "All three services answer" becomes four (RU «Все четыре сервиса», LV "Visi četri pakalpojumi").
7. d06b.ts:863-865, 2055 and 2445 read as if the pause still ran after 13:30.
8. d06a.ts:315, service filter: add Harbor Weather, or leave it out because it has no operations.
9. d15.ts, `groupRows`: add `pl-operators` (Operator) and `pl-auditors` (Auditor); D05-MEMBERS names both. `pl-admins` has 2 people there, while Mara Lind came by invitation here.

#### Facts invented or changed (for the owner)
- Alex Morgan is a member of Fernhill Labs, developer in Test, invited by Idris Vale, last sign-in 14:10. D04-INVITE and D04-ORG-SELECT already say so; a comment in ops.ts said the opposite and is changed. Members: 6, 5 active; 5 on pages of 13:23. Four members wait after an import.
- Tomas Reiniks is a member from the directory too, because SCIM deactivated him. Groups: `pl-developers`, `pl-operators`, `pl-auditors`.
- Harbor Weather: schema import, manifest version 1; its storm alert was removed on 9 Dec 2026.
- The pause was ended by Elin Sato, and the issue of 13:41 is under Mara Lind. STORY5 gives neither name.
- Two event ids for Ops hook.

#### New states and changed edges
- New: the two states of request 1.
- MEMBERS list, list-invited, role-changed, removed, request-withdrawn: `directory` added.
- MEMBERS/role-changed: `change-role` removed. MEMBERS/removed: `change-role`, `handover` and `credentials` removed, because Courier and its keys belong to Tomas.
- AUDIT/filtered: `open` removed.

#### Checks and risks
- `apply_inv.py` without --write: 0 dead ends, no problem for D05; 1 problem of another group (D10-PASSPORT/stop-all-confirm to D13-REVOKE/all-revoked).
- `scan.py`: brackets, x() arguments and label lengths clean. It cannot see actions drawn through helper functions, and lists those as "missing"; I read the ones of the screens I changed.
- Types were not checked. `silent` and `takenBack` have a new optional time; `COPY` is a new export of d05c.ts.
- ops.ts also holds a change that is not mine: `reconciled` went from 13:50 to 13:25. I left it.
- Left from round 4: ACTIONS/version still says "Published in Test" after a rollback; giving a role back and pausing a recipient have no "No answer came" page.

### D06 fixes after audit4 (agent d06, round 5)

Nothing was built, linted, type-checked, tested or rendered. Text scans only: brackets and quotes balance in the three files, every `x()` has three arguments, action and event ids were compared with the patched inventory, `apply_inv.py` (no --write) reports no problem for a D06 screen (its one problem is `D10-PASSPORT/stop-all-confirm -> D13-REVOKE/all-revoked`, not mine).

Files: a = d06a.ts, b = d06b.ts, c = d06c.ts (design/preview/src/app/copy). Patch: `inv/d06.json`.

| ID | What was done | Files |
|---|---|---|
| D06-V-001, A-023, D05 rows on the pause | Order after the correction of STORY5 (AC-072): pause 12:44, reconciliation ended 13:25, writes resumed 13:30. CONTROLS/paused is read at 12:50: 3 operations unknown, reconcile first, then resume; its recovery link opens RECOVERY/window. resume-confirm: 2 settled, 1 unknown and blocked. RECOVERY/reconciled and discrepancies are read at 13:25: paused since 12:44, may be resumed, with "Resume writes" to resume-confirm. feed-read (14:16): on. ENVIRONMENT/incident: paused 12:44 to 13:30; the log has 13:25 and 13:30 (10 entries), and the public update of 13:35 says 2 of 3 settled, 1 blocked, writes on. Same in the public status page. INVESTIGATE: comparison at 13:25 | a, b, ops.ts, site/copy/run.ts |
| D06-V-002, D06-T-002 | cdc-gap and source-down: delivery "Needs attention", 2 undelivered in the meter. alert, ack-age and draining already said 2; healthy is a page of 27 Dec | b |
| D06-V-003, wording of a withdrawal | One helper, `unanswered()` in d06a.ts: the time of the withdrawal, what holds now, and "If it had already gone further: ...". Used by INVESTIGATE, COMPENSATE, DISPUTE and the five new withdrawals. "It is taken back" and "If it arrives later: refused" are gone, also from pause-withdrawn and grant-withdrawn. Dispute after silence or withdrawal: "Open, not known whether the question left" | a, b, c |
| D06-V-004 | `op_6j3t9p2v` in the queue | a |
| D06-V-005 | Ten new states, see below. Each confirm page has the event "No answer came" | b, c |
| D06-V-006, N-030 | Saltmarsh opens; every other row says "its page is not drawn in this preview". No new organization | c |
| D06-V-007 | dead-letter: the two receipts of erp.fernhill.example open that recipient (new action `recipient` to D05-SUBSCRIPTIONS/isolated). partial-groups: the done item says nothing is to be decided. waiting-ack: the row says it is sent again by itself | a |
| D06-V-008 | Doubled crumb removed | c |
| D06-V-009 | The page says the owner had not decided and that Linnet Air is asked only after the owner decides | a |
| D06-V-010 | Button "Review and send again" | b |
| D06-V-011 | Not mine: D08 | none |
| D06-V-012 | The row of `req_st_5522` says why the queue has no operation for it | a |
| D01-V-002 (D06 half) | Ticket row, issued, on RECONCILE/match, confirm-settled, settled-match, OPERATION/overview, item | a |
| Hotel receipt 14:09 (STORY5) | waiting-ack and MONITOR/ack-age are read at 14:09:40: sent 14:08:05, 95 seconds | a, b |
| D06-T-022 | The runbook names 31 Dec as the next drill, whose page is read after it | b |
| D06-T-026 | The link "Only eu-north" is gone; the region filter does it. the integrator's event `filter` leads to `filtered` | c |
| A-015, A-020, N-015 | Requests | none |

#### New states (page files are the integrator's)

- D06-CONTROLS: resume-not-sent, resume-withdrawn
- D06-SUPPORT-ACCESS: revoke-not-sent, revoke-withdrawn
- D06-CLOUD-ORG: suspend-not-sent, suspend-withdrawn
- D06-ENVIRONMENT: switch-not-sent, switch-withdrawn
- D06-RETENTION: delete-not-sent, delete-withdrawn

Changed edges: CONTROLS/paused `recovery` > RECOVERY/window; RECOVERY/reconciled, discrepancies `controls` > CONTROLS/resume-confirm; RECOVERY/feed-read `controls` > CONTROLS/running; QUEUE/dead-letter + `recipient` > D05-SUBSCRIPTIONS/isolated; CLOUD-ORGS/list `filter` is an event (integrator); `lost` on the five confirm states.

#### Requests

1. inventory.json, title of D06-RECOVERY/feed-read: "The source was read again after the gap and the mirror matches it; the pause of the incident ended earlier" (a patch cannot set a title).
2. flows.md, F-30: the order stays. Add to its alternatives: no answer to the resume, `D06-CONTROLS/resume-not-sent`, `resume-withdrawn`. The region row: add `switch-not-sent`.
3. standard.ts, `partial`, the line that returns `{ kind: 'notice', alert: true, title: part, text: t.partial.missing }` for a marked block: it repeats the notice above (N-015, COST/partial, MONITOR/partial). Return `{ kind: 'text', text: t.partial.missing }`.
4. standard.ts, `loading`: a shape per screen for RECONCILE, INVESTIGATE, COMPENSATE instead of the same dashed lines (A-015). No exact change offered.
5. `req_LA-88213` breaks at its hyphen in DISPUTE/file and filed (A-020): the shared fix for identifiers.
6. D08: "audit log", not "journal", in the emails (V-011). D05-AUDIT: rows for 12:44 and 13:30.

#### For the owner: invented or chosen

- Times of the withdrawals: resume 13:31; support access, suspension, deletion 14:11; switch 12:44.
- What a withdrawal does: an ended support access stays ended; a begun switch runs to its end; a begun deletion stops and nothing is restored; a suspension and an end of the pause are put back.
- The late hotel receipt is acknowledged after 14:09:40, still within 14:09.
- The legal hold of RETENTION uses the same constant in ops.ts, so it is now set at 13:25, not 13:50.
- Open: `op_8e2f5a7c` is settled at 13:25 here, while D01, D04, D08 and D13 date its "sold out" 13:50. Not touched, as asked.
- Left as it was: D06-REDELIVER tells the branch in which Linnet Air acknowledges at 14:25; STORY5 has the receipt given up on 30 Dec 14:14 in the main branch.

#### Build risks

- The ten new states need their page files, or the build stops.
- d06b.ts and d06c.ts import `unanswered` from d06a.ts beside `loadedAt`; types were not checked.
- d06a.ts `row()` has a fourth optional parameter; the two receipt rows hold a link in the delivery column, not seen at 320 px.

### d07-host, round 5

Nothing was built, linted, typechecked, tested or rendered. Checks run: a text scan of five files (brackets, quotes, three arguments of x()), and `apply_inv.py` without --write (0 problems, 0 dead ends).

H = hosts.ts, S = d07setup.ts, L = d07life.ts, G = `buildLog` in d07op.ts (mine this round), I = inv/d07-host.json

| ID | What was done | Files |
|---|---|---|
| V-001 (log) | WHMCS journal has the renewal, 14:13, with its operation, receipt and "service period until 5 Feb 2027". New `entries-paid`: paid 15:10, read back 15:11. Needs request 1 | G, I |
| V-002 (setup) | Four kinds of access, "Change and refund orders" among them; "OAuth, 4 scopes"; not asked for: payment settings, products, themes, staff accounts | S, H |
| V-003 | PRIVATE is Ledger 0.4, "Answers for it: Elin Sato, curator". The agent pages and the journal say "curator"; approvals are the organization's, because D14 says a curator may not decide on their own agent. Registered 28 Sep 2026 | H, L, G |
| V-004 | `host.agent` and `host.others`: own agent, 3 to 6 agents per list, own numbers, dates, times and revocation at each host. Atlas is only at WP and WOO. Counts on the life pages follow the list | H, L, G |
| V-007 | Shopify access granted 13:55; WordPress check 13:18, in the journal too | S, G |
| V-008 (log) | `entries-disputed` and `entries-answered` drawn, with the reference and 14:20, 14:21, 14:22. The states are in the patch of the operations fixer | G |
| V-009 (log) | Refund rows carry operation, receipt and the approver's local name | G |
| V-012 | "Prepare an invoice: Yes" on the member page and in the three values | L |
| V-013 | id.fernhill.example "vouches for the agents of Fernhill Labs and of its members"; pactlatch.example for personal agents registered at PactLatch | S |
| V-014 | Not fixed here: request 2 | none |
| V-015 | The journal now says that each time still needs the one-time approval | L |
| V-017 | On `in-admin` the path names the host's own list page, on all ten hosts | H, S |
| D07-T-017 (log) | The journal opens with the object, its outcome and IDs, then a short history of the operation, then what waits for the site; every other entry is folded. The filter page keeps the table | G |
| Q-017 | Not fixed here: request 3 | none |

#### Requests
1. Operations fixer: `D07-WHMCS-OP/payment-confirmed` gets the action `journal` to `D07-WHMCS-LOG/entries-paid` (`back` stays). Without it no page leads there. At PRIVATE "Decides" and "Approved by" of the operation should name another person of Fernhill Labs, not the curator. Drop the unused import `REGISTERED`. All three are in shared-d07.md.
2. Integrator, V-014: `tie()` of site/spec.ts is not applied to heads and leads. In app/View.astro: line 44 `{tie(spec.title)}`, line 45 `{tie(spec.lead)}`, and the dialog's `spec.dialog.title`, `spec.dialog.text`. In site/Blocks.astro, `history`: `item.who` and `item.what`.
3. Integrator, Q-017: in app/View.astro the block `links.events.length > 0 && <div class="next">` stands in the default slot, and app/Frame.astro puts that slot inside `.plugin__body`. Give the div `slot="after"`, and add `<slot name="after" />` in Frame.astro after the closing tag of `.plugin` and after the other frames' `<slot />`. The demonstration line is a block `{ kind: 'text', sim: true }` in `spec.blocks`: draw such blocks in the same slot when `spec.frame?.admin` is set.

#### New states
Mine: `D07-WHMCS-LOG/entries-paid`. It needs a page file.

#### Facts invented or changed, for the owner
- Names, versions, publishers, numbers and all dates of the other agents at the ten hosts. The names in the forum's list changed too, because Sandpiper, Juniper and the others now belong to other hosts. A list of two is not possible: three states need an agent of their own, so the shortest lists have three.
- Versions and registration dates of the eight new agents of the hosts, their role changes (23 to 28 Dec) and revocations (30 and 31 Dec).
- Open: Shopify access is granted on 29 Dec at 13:55 and "not connected yet", while its agent registered on 4 Dec. The set-up pages of all hosts read as a first set-up beside older agents.

#### Build risks
- Types were not checked. The riskiest code is `told` and `rows` in `buildLog`.
- The journal and the names were rewritten in three languages; text widths at 320 px were not measured.
- d07op.ts was edited by two agents at the same time, each in its own part.

### D07 operations, embeds and external profiles: round 5

Nothing was built, linted, typechecked or rendered. Run: a bracket and quote scan of the three files, and `apply_inv.py` without `--write` (0 problems).

| ID | What was done | Files |
|---|---|---|
| V-001 | WHMCS `renewed`: "Service period", "Invoice #2051: not paid yet", own operation and receipt, the journal, the payment as an event of the client. New `renewal-receipt`. `duplicate-event` counts the receipts of this invoice. The two journal rows are the hosts fixer's | d07op.ts |
| V-002 | Words of the cancellation and the refund checked: they need "change and refund orders" and no other right. No change | none |
| V-003 | EXT-UNKNOWN names Ledger, and the frame shows its curator Elin Sato | d07ext.ts |
| V-004 | Operation pages name the host's own agent, its local name and role. At PRIVATE "owner" reads "curator". The journal is the hosts fixer's | d07op.ts |
| V-008 | `dispute-opened` leads back to the result and to the journal, and waits for the answer. New `dispute-answered` | d07op.ts |
| V-009 | Refund: operation, receipt and local name of the approver at the four shops. New `refund-receipt` | d07op.ts |
| V-010 | `ticketed-late`: receipt ID and new `receipt-late` with 14:29 | d07ext.ts |
| V-011 | META `approved`: operation and "Read the status again". New `published-public`, `receipt-public` | d07ext.ts |
| V-016 | The owner's dispute about the shop order has its own reference, dsp_9k5c3w | d07embed.ts |
| V-018 | COMMERCE `ticket-receipt`, `reply-receipt`; BILLING `refund-receipt` | d07ext.ts |
| V-019 | YANDEX: 403 item_not_shared, and what is stored there is not known | d07ext.ts |
| V-020 | MAGENTO terms name the price, 24.00 EUR | d07op.ts |

#### After the second note of the hosts fixer
- WHMCS `payment-confirmed` has the action `journal` to `D07-WHMCS-LOG/entries-paid`.
- PRIVATE: Mara Lind of Fernhill Labs decides on the request of Ledger, as in D14. The curator still answers the dispute and accepts the difference.
- Read in the code: `buildLog` draws `entries-disputed` and `entries-answered` for every host, and `entries-paid`.

#### Needed from others
- Integrator: pages of the 41 new states.

#### Facts invented
- Refund approvers: shop-manager-1, store-accounts, atelier-accounts, accounts@ternandtide.example.
- The owner answers the dispute of the site at 14:21 by accepting what is stored; new receipt version 14:22. Same act and times as `accepted`.
- The payment of Invoice #2051 has no PactLatch operation or receipt: the agent has no right to pay.
- IDs: `REFUND` and `RENEWAL` in d07op.ts; `BESIDE.public` and `BESIDE.late` in d07ext.ts.

#### Changed in the inventory
- WHMCS `renewed`: `payment` is an event now, not an action.

#### Risks
- `d07op.ts` and `d07ext.ts` use `ownWords` and `HOSTS[id].agent` of the hosts.ts that is being edited now.
- "Go to Home" on EXT-UNKNOWN `dropped` opens the home of Alex Morgan, while the page is Elin Sato's.
- The Atlas pages of META, GOOGLE, YOUTUBE, YANDEX, BILLING and COMMERCE stay, although STORY5 counts four connections. They are examples of a class; not changed.

### D08: answers to the fourth audit (run 52964471006)

Nothing was built, linted, type-checked, tested or rendered. Checked by text scans only: brackets and quotes balance, every `x()` has three arguments with the same variables, `apply_inv.py` without `--write` reports 0 problems. The number of sheets comes from an arithmetic model with the row heights measured on the frames of run 52964471006, not from a render.

Files: `a` = design/preview/src/app/copy/d08a.ts, `b` = design/preview/src/app/copy/d08b.ts, `inv` = inv/d08.json.

| ID | What was done | Files |
|---|---|---|
| D08-V-001 | Fixed. Email and agent message: Laptop, version 1.9, asked 3 Nov 2026, 13:45, decide by 14:15; also in the sentence about removal and in the foot. | a, b |
| D08-V-002 | Fixed. `noor@haddad.example`, 5 Jan 2027, 13:23 EET in the row and in the foot. | a |
| D08-V-003 | Fixed. First sent 14:14 in `ack-pending`, `ack-age` and `dead-letter`; 40 minutes later is 14:54; last attempt 30 Dec, 14:14. | a |
| D08-V-004 | Fixed. "Its booking, charge and ticket are not read yet", the three facts D01-RECEIPT/unknown now misses. | b |
| D08-V-005, D01-V-004 | Fixed. "The attempts have ended and none was acknowledged". | a |
| D08-V-006 | Fixed. "Guidebook ordered", Paper Lantern, 18.50 EUR, 29 Dec 2026, 14:05, opens D01-RESULT/book-match. 8 notifications, "3 of 8". | a, inv |
| Ticket (STORY5) | Fixed. A ticket row in the emails `committed`, `recovered`, `ack-pending`, `mismatch`, `extremes`, `dead-letter`, in the agent messages `committed` and `ack-pending`, in `verify` (text and JSON) and `operation status`. The inbox at 14:13 says "Booking and charge match". | a, b |
| D08-T-019 | Fixed. `committed`: checked 14:14, acknowledged 14:15. `sold-out`: acknowledged 13:51, as D01 has it. | a |
| D08-N-010, D01-T-040 | Fixed. By the model all eight receipts take two sheets in three languages, the packet three. See "Print". | b |
| D08-N-021 | Request 1. | - |
| D08-N-028 | DESIGN.md allows it, and app.css already asks for it, but the rule loses. Request 2. | - |
| Q-015 | Fixed by a rule. 13 more emails that report (operations, a grant given, used up or expired, a changed role, a new device, a new key, support ended) put the facts first. Emails that ask for a decision or explain a right keep the explanation first. | a |
| Q-037 | The tabs are already gone in Frame.astro. The sentence is request 3. | - |
| D06-V-011 | Fixed. "Audit log" in both emails about support. | a |

#### Print (D08-N-010)

- Plain words of one value stand on one line: "Alex Morgan, 29 Dec 2026, 14:12 EET".
- The basis and the signature are one list under "Who acted, basis and signature".
- `delivery-pending` leaves out the next attempt and the note about it. The masked copy has a shorter first sentence.
- Row heights are measured. The tightest first sheets are masked/ru (748 of 756 px) and delivery-pending/en (746). One more row in those parts of D01-RECEIPT brings a third sheet back.

#### Requests to the integrator

1. D08-N-021, design/components/data.css, inside `@media (max-width: 26rem)`: replace the two rules with `:has(a)` by

```css
  .table--stack :is(tbody, tfoot) :is(th, td)[data-label] { grid-template-columns: minmax(0, 1fr); gap: 0; justify-items: start; }
  .table--stack :is(tbody, tfoot) :is(th, td)[data-label] > * { grid-column: 1; }
```

   and in design/preview/src/app/app.css change the media query around `.plugin .table--stack ... { grid-template-columns: 7rem ... }` from `(max-width: 40rem)` to `(min-width: 26.01rem) and (max-width: 40rem)`; otherwise that rule wins and squeezes the values into 7rem. The label then stands over its value, and a Latvian date has the whole 288 px. It touches every stacked table.
2. D08-N-028, app.css, in `@media print`: replace `html, body, .leaf { background: none; }` by

```css
  :root, :root body, .leaf { background: none; }
```

   The capture already uses print media and the frames are still ivory. `body { background: var(--color-paper) }` in base.css has the same specificity as the print rule, so the likely cause is that it is loaded again later; I did not confirm the order. DESIGN.md asks for day inks on paper and names no fill for a printed sheet.
3. Q-037, Frame.astro: `{channel && <p class="sim">{ch.notes[channel]}</p>}` becomes `{channel && !pair.endsWith('/not-delivered') && <p class="sim">{ch.notes[channel]}</p>}`.
4. Run `apply_inv.py --write` with inv/d08.json: action `open-book` in D08-INBOX unread, all, read, grouped, filtered-empty. The build fails without it.

#### For the owner

- Invented: the key `ticket` in the JSON of `pactlatch verify`.
- "Not delivered" stays the shared word for given-up delivery (deal.ts). It is not "not received".

New states: none. Nothing added for the two-person receipt.

#### Build risks

- `d08b.ts` imports `FIRST` from `d08a.ts`.
- `joined` in `d08b.ts` narrows with a type predicate; not type-checked here.
- The printed pages read D01-RECEIPT as it is in the working tree now, still being edited.

### d10-d11-d16, round 5

Nothing was built, linted, typechecked or rendered. Done here: bracket balance of the three files, three arguments in every `x()`, drawn states, actions and events against the patched inventory, a rough scan of label lengths, `apply_inv.py` without `--write`.

Files: d10, d11, d16 = `design/preview/src/app/copy/{d10,d11,d16}.ts`; inv = `inv/d10-d11-d16.json`.

#### Findings

| ID | What was done | Files |
|---|---|---|
| D13-V-001 (P0), my side | Fixed. Order at Quay Forum shop, up to 50.00 EUR in total, stands in the passport, in what the forum sees, in the private profile, in the overview of Atlas and in "Rights in force" of `D11-SIGNIN/repeat`. "4 connections, 5 grants" over both tables; both dialogs say five grants. The limits at Hotel Linden and Paper Lantern are named too | d10, d11 |
| D13-V-002 (P1), my side | Fixed. "Revoke all access" leads to `D13-REVOKE/all-revoked`; the dialog says that Atlas and both installations stay registered | d10, inv |
| D10-V-001 | Fixed. No answer: agent to `D13-REVOKE/not-sent`, all access to `D13-REVOKE/all-not-sent`. By the rule of STORY5 also Laptop, Server, both keys, the old key, the end of a service role and the acceptance of a transfer, each with a page | d10, d11, inv |
| D10-V-002 | Fixed. «поручение» and "pilnvarojums" in D10, with the genders. In Russian "errands" in the description of Atlas became «Дела», so that it is not read as a grant | d10 |
| D11-V-001 | Fixed. `issuer-unknown` is now the page of Mara Lind, administrator of Fernhill Labs, whose Stores desk refused the agent. Its button opens `D15-ISSUERS/unknown-request`. The link to the connections of Alex is removed | d11, inv |
| D11-V-002 | Fixed. The state of the role is a row of its own over the full width, "Suspended" with a note; installation and identifier are rows, not a table of one line | d11 |
| D11-V-003 | Fixed. "The result will be under Connections" | d11 |
| D07-V-006, P3 of D11 | Fixed. `repeat` signs in at 13:20. The order right has the note "since 13:23, after this sign-in", because it was given later | d11 |
| D07-V-013 | Already answered in D10: "agents of Fernhill Labs and of its members" | none |
| D09-V-001 | Fixed. `D10-AGENT/no-access`: 1.9, "Laptop, active". `draft`: 1.9, saved 3 Nov 2026, 13:46, as D09 says | d10 |
| D09-V-002 | Nothing to change here: d04-d09 dated `D09-RECOVERY/pending` 30 Dec, and `server-revoked` leads there | none |
| P3, names of the acts on the passport | Fixed. "Pause at Quay Forum", "Revoke at Hotel Linden". One Russian label was over 28 characters | d10 |
| P3, version 3 used twice | Fixed in D16: version 3 since 14:24 (issuer), version 4 since 14:32 (L2). The order right there reads "not usable while L3 is off", which is true before and after the move | d16 |
| P3, `D10-PASSPORT/moved` | Fixed. "Orders at Quay Forum shop" | d10 |
| STORY5, Paper Lantern | Last action 29 Dec, 14:05 | d10 |
| STORY5, withdrawals | The letter of the transfer and the link now say who is told of the withdrawal | d10, d11 |
| P3, fingerprints and `member-42` broken at a hyphen | Not done: shared engine, with the integrator | none |
| P3, D11-LINK and D11-DEVICE dense at 320 | Not changed: the rows are what the person decides on, and the auditor calls them correct | none |

#### New states

`D10-INSTANCES/revoke-not-sent`, `server-revoke-not-sent`, `keys-lost-not-sent`, `stop-old-not-sent`; `D10-TRANSFER/accept-not-sent`; `D11-SERVICE-ROLE/end-not-sent`.

#### Requests

1. d12-d13: `d13.ts`, the row of 14:32 in the history of the forum says "Connection version 3"; it is 4.
2. D15: `D15-ISSUERS/unknown-request` could name the agent, Harbor, as `D11-CONNECT/issuer-unknown` does.
3. Integrator, `system/shared/fixture.ts` and `passport.ts`: the drawn passport of the forum still lists two rights. The order right stands in the row under it.

#### Facts invented or changed (for the owner)

- One stay at Hotel Linden up to 300.00 EUR is written as a limit for one stay, as D13 has it.
- The request from the unknown issuer came at 13:52, the time D15 gives.
- An acceptance of a transfer cannot be withdrawn after a lost answer, only sent again.

#### Build risks

- `D13-REVOKE/all-revoked` must come with the d12-d13 patch; until then `apply_inv.py` reports one broken link.
- `d10.ts` now imports `HOSTS` from `hosts.ts`. `hosts.ts` imports `wire.ts` and types only, so I see no cycle.
- `D10-AGENT/revoke-confirm`: the first row of the dialog is longer by "5 grants". The gate on the height of the dialog has to confirm that it still fits.
- Types were not checked: `rightsOf` now returns a list of cells.

### D12 and D13, round 5

Nothing was built, linted, type-checked, tested or rendered. Text scans only: brackets, three arguments and equal tokens of every `x()`, unused `const` names, button and event lengths, ids per state against the patched inventory (states drawn by a helper were compared by eye), `apply_inv.py` without `--write`: 0 problems, 0 dead ends. Files: a = d12.ts, b = d13.ts, inv = inv/d12-d13.json.

| ID | What was done | Files |
|---|---|---|
| D13-V-001 (P0) | The order right (up to 50.00 EUR in total) stands in the Quay Forum row of every connections list, as a link to D12-GRANT/forum-shop-limits on by-agent. Five grants in confirm-agent (table, names in the dialog, "Revoke 5 grants"), confirm-all, grants-not-sent, all-not-sent, preview, preview/confirm/confirmed-forum. It can be ended alone: grant-orders and its results. `difference` says that the threads differ, not the orders | b, inv |
| D13-V-002 (P1), N-049 | "Every grant": revoking-grants > grants-revoked (five rows, connections and sign-in stay, 1 of 3) > grants-confirmed. "All access": revoking-all > all-revoked (agent registered, 1 of 3) > all-confirmed. `revoking` is only the flights grant. confirm-all no longer says "revoked for good" | b, inv |
| D13-V-003 (P1) | ended-session has the three parts: stopped by PactLatch 14:15, not confirmed by the forum, nothing sent; then session-confirmed (14:16). session-not-sent added | b, inv |
| D12-V-001 (P1) | withdrawn: PactLatch gives nothing more since 14:17, Quay Forum has not confirmed; withdrawn-confirmed follows. grant-withdrawn speaks only for PactLatch; Linnet Air has nothing to confirm | a, inv |
| D12-V-002 | No-answer page with send again and withdraw, and the page of the withdrawal, for the hotel grant, the order right, version 2.2 and the extra field. Also narrow-not-sent for narrowing a grant | a, inv |
| D13-V-004 | grant-not-sent-hotel, -shop, -orders. The end of a single grant is now PactLatch's until the service confirms: grant-confirmed-hotel, -shop, -orders | b, inv |
| D13-V-005 | "Open the move" > D15-MIGRATION/completed. scope-moved and scope-moved-declined offer no flights grant and no order right; the forum after the move has its own confirm, no answer, result and check (09:20, 09:21) | b, inv |
| D07-V-005 | Receipt of the shop order acknowledged 14:15; the grant row says 22.50 used, 27.50 left | b |
| D01-V-003 | Guidebook row: timeline 10 actions, flight-open, filtered, agent-revoked 12 entries, ended-shop 3; 9 operations in both counts; last action and last observation of Paper Lantern 29 Dec 14:05. shop-limits says why it is not counted in the grant | a, b, inv |
| Coordinator | confirm-all: five grants. Level change of 14:32: connection version 4. Sign-in 13:20 | b |
| P3 scope | Three groups, 11 choices, each helper line names what that choice takes. offline is drawn in the file, because the engine drops `choices` blocks there | b, inv |
| P3 others | sent-hotel-resolved leads to what the hotel confirmed; "Nokavēts" everywhere; the consent form says that both rights need an answer first; flight link removed from the hotel grant; both columns filled on changed-meanwhile; org-suspended says by what right | a, b, inv |
| D13-T-024 | The three recording pages have no skeleton line, so one dashed line is left | b |
| D13-T-007, A-020 | Open: request 1 | engine |
| D13-T-010 | Open: request 2 | engine |
| D13-T-014 | Kept: H4 in the registry goes overdue > D14-APPEAL/compose, and two sites are overdue there, so the general form is where the service is chosen | none |
| N-027, Q-012 | Every receipt that has a page is a link (hotel and guidebook added); every row of hotel-stopped and shop-stopped is a link. Receipts of 10:15, 13:23 and 27 Dec have no page. `moved` has no links at all | b, inv |
| N-042 | Kept as text: the domain is fictional and leads nowhere | none |
| N-046 | conflict: one block less, shorter lines | b |
| N-064 | The loading shape of scope now follows from its groups | b |
| N-065, A-013 | D12-CONSENT/forbidden says which account to sign in to; the row "Whom to ask" is request 3 | a |
| Q-018 | Open: request 4 | engine |

#### Requests

1. `site/spec.ts`, `tie`: U+2060 after the hyphen did not hold in the frames ("member-" / "42" in the lead of D13-REVOKE/ended-forum, which View.astro passes through `tie`). Try U+2011 in place of the hyphen, if the font has it (not checked), or a `white-space: nowrap` span. `Blocks.astro`, `parts`: `{item.by}` is not passed through `tie`; make it `{tie(item.by)}`. The text is made in `cut()` of d13.ts from `${link}`.
2. `site/site.css`, the media block 40.01rem to 56rem for tables of six columns: add `.table--stack:has(thead th:nth-child(6)) tbody :is(th, td)[data-label] > * { grid-column: 2; }` and make its gap `0 var(--space-md)`. The phone rule in data.css has this line, this block does not. The cells are `role()` and `basisOf()` in d13.ts, both arrays of values.
3. `copy/common.ts` and `standard.ts`: for `entry.frame === 'gate'` the row "Whom to ask" should say "The owner of the agent that gave you this link" / «К владельцу агента, который дал ссылку» / "Aģenta īpašniekam, kurš deva saiti".
4. Width of the notice against the table on D13-CONNECTIONS/stale: `.notice` in app.css is `justify-self: start`; `stretch` before a table.
5. Page files of the new states (integrator).

#### Facts invented

- Every grant: 30 Dec 08:00, confirmed 08:01, 08:06, 08:14, `rev_9k2h6d`. All access: 30 Dec 11:59, confirmed 12:00, 12:05, 12:13, `rev_3b7x5m`; the hotel request of 11:58 is on its way, as in the D10 dialog.
- Forum after the move: 09:20, 09:21, `rev_4t8y2c`. Guidebook decision `dec_9c4f7n`. Withdrawals two minutes after each decision; the forum confirms its own at 14:18.
- org-suspended: Alex Morgan is a member of Fernhill Labs and its policy covers the agents of its members (after the issuer sentence of STORY5).

#### New states

D12-CONSENT: withdrawn-confirmed, extension-not-sent, extension-withdrawn, version-not-sent, version-withdrawn, hotel-not-sent, hotel-withdrawn, shop-order-not-sent, shop-order-withdrawn. D12-GRANT: narrow-not-sent. D13-REVOKE: scope-moved, scope-moved-declined, session-not-sent, session-confirmed, confirm-, not-sent-, confirmed-, ended-forum-moved, grant-orders, grant-not-sent-orders, grant-ended-orders, grant-confirmed-orders, grant-not-sent-hotel, grant-confirmed-hotel, grant-not-sent-shop, grant-confirmed-shop, revoking-grants, grants-revoked, grants-confirmed, revoking-all, all-revoked, all-confirmed.

#### Risks and limits

- d12.ts now imports `SHOP_ORDER` from deal.ts. Types were not checked: the rights cell of a connection is now one value or a list, and `busy` is used with `rows: 0`.
- The registry keeps confirm-agent and confirm-all > revoking. They are reached by the event "Only the flights grant is left".
- After a declined move, D13-REVOKE/ended-hotel still names Paper Lantern among the connections that stay.
- D13-REVOKE/result (flights) stays at 29 Dec 14:13, before the other branches of 30 Dec.
- The reading and drafts grant alone can only be ended with the connection. Nobody asked for it.

### Round 5, D14 and D15

Nothing was built, typechecked, linted or rendered. Checked by text scans (brackets, three languages per text, ids against the inventory, label lengths) and by `apply_inv.py` without `--write`: no problem on D14 or D15.
Files: `d14` = design/preview/src/app/copy/d14.ts, `d15` = .../d15.ts, `inv` = inv/d14-d15.json.

| ID | What was done | Files |
|---|---|---|
| D14-V-001 | Ledger asks to reserve one laptop at Stores desk, on every page and in both dialogs. The page, the dialog and the result say that issuing stays suspended. Decided at 14:12, as in D07-PRIVATE-OP | d14 |
| D14-V-002 | PACKET/not-sent has "Stop the release" to `release-stopped`; copies taken stay "Not known yet". ISSUERS/not-sent has "Withdraw the trust" to `trust-withdrawn` | d14, d15, inv |
| D14-V-003 | `late-decided` was decided for the applicant. The right to an independent review is now said to be Paper Lantern's, until 14 Jan 2027. No button added: the reader has nothing to ask for | d14 |
| D14-V-004, A-011 | No-answer pages for the moderator's two decisions, the reviewer's two, the correction, stopping a release, ending trust, and the three appeals. Send again everywhere. Withdraw on the decisions and appeals. An issued correction, a stop and an end of trust cannot be withdrawn, and their pages say what follows instead | d14, d15, inv |
| D14-T-007 | The sent text stands on the appeals about the hotel, the late end, the registration and the block | d14 |
| D14-T-015 | The hotel and registration appeals can be withdrawn, with a question and a result. `late-in-review` has no withdrawal: D06 staff open the same page | d14, inv |
| D14-T-016 | `queue-replied` and `queue-decided`; the ways back lead there | d14, inv |
| D14-T-021 | Not mine (D08 print) | - |
| D15-T-006 | The closing dialog has 6 rows (was 8), so it no longer gets the scrolling list, and its buttons have no sentences under them. At 320 the safe button still needs request 2 | d15 |
| A-020 | Request 3 | - |
| N-018 | Not changed: the page says why a field cannot be chosen | - |
| N-037, Q-038 | Options of both selects shortened, also the SAML one | d14, d15 |
| Q-004 | Request 1 | - |
| Q-017 | Not changed: the brief asks for the line | - |
| Q-018 | Request 4 | - |
| D09-V-004 | `imported` is in Test, as D09-IMPORT says | d15 |
| P3 correction | The button says "Check a packet offline", because the check opens empty | d14 |
| P3 one person, two names | Request 5 | - |
| P3 MOD numbers | They follow the opening time: 0406, 0407, 0409, 0412, 0414 | d14 |
| P3 incomplete-observation | Its own time, 28 Dec 2026, 17:42 | d14 |
| P3 reviewer-view | The hotel's answer of 30 Dec, 10:05 is shown | d14 |
| P3 suspended | Row and button both say "Check it again" | d15 |
| P3 directory setup | "47 min ago" does not break | d15 |
| P3 migration | "Not copied: secrets, grants, rating"; the forum keeps its own permissions | d15 |
| STORY5 | DIRECTORY-SYNC says a member is deactivated in the directory. PRIVACY says rights end "at PactLatch", 4 connections and 5 grants. `unknown-request` names Harbor | d15 |

#### Requests (shared files)

1. Q-004, `design/components/data.css:19`. Replace the rule by:
   `.status[data-tone="open"] { color: var(--color-muted); font-weight: var(--weight-body); }`
   `.status[data-tone="over"] { color: var(--color-ink); }`
   The faint ring still marks what is over. This changes every "over" word in the product.
2. D15-T-006, `design/components/overlays.css`, after `.dialog__acts`:
   `.modal .dialog__acts { position: sticky; bottom: 0; z-index: 1; margin-block-end: calc(var(--space-xl) * -1); padding-block: var(--space-sm) var(--space-xl); background: var(--color-paper); }`
   For lists that stay long, add to `.conseq--long`: `scrollbar-width: thin; scrollbar-color: var(--color-ink) var(--color-paper);`
   Dialogs whose buttons carry sentences use the `choices` block and are not covered.
3. A-020, `design/preview/src/site/blocks.css`, after line 61:
   `@media (max-width: 30rem) { .axes:has(.code--whole:not(.code--short)) { grid-template-columns: minmax(0, 1fr); } .axes .code--whole { white-space: nowrap; } .axes .code--whole wbr { display: none; } }`
4. Q-018, `design/components/feedback.css`: move `max-width: 44rem` from `.notice` to `.notice__body`, so the rules reach the edge of the table.
5. `design/preview/src/app/copy/packet.ts:27`, row Consent: `by: owner` becomes `by: reader === 'recipient' ? owner : x('You', 'Вы', 'Jūs')`.

#### New states (21), page files needed

- D14-MODERATION: queue-replied, queue-decided, decide-not-sent, reject-not-sent, decision-withdrawn
- D14-APPEAL: accept-not-sent, reject-not-sent, decision-withdrawn, hotel-not-sent, hotel-withdraw-confirm, hotel-withdrawn, registration-not-sent, registration-withdraw-confirm, registration-withdrawn, block-not-sent, block-withdrawn
- D14-PACKET: release-stopped, stop-not-sent, correction-not-sent
- D15-ISSUERS: trust-withdrawn, suspend-not-sent

#### Facts invented

Times of withdrawal: MOD-0406 14:12, block 14:17, trust 14:13, release 15:33 (29 Dec); reviewer 10:17, hotel 12:40, registration 12:45 (30 Dec). The texts of the four other appeals. 28 Dec, 17:42 for the incomplete packet.

#### Open and risks

- D14-POLICY admit and refuse, and turning on local mode, have no no-answer page. The audit did not name them; STORY5's rule may.
- `apply_inv.py` reports one problem of another fixer: D10-PASSPORT/stop-all-confirm leads to D13-REVOKE/all-revoked, which does not exist yet.
- `scan.py` cannot follow spread helpers. Its "missing" and "not drawn" lines on D14-APPEAL and D14-MODERATION were read by hand.
