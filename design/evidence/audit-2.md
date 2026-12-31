# Design audit, repeated: the second reading

31 December 2026. Ten AI models in fresh contexts, one for each set of groups, each given `DESIGN.md`, `PRODUCT.md`, the rules of its groups, the earlier findings of its groups and the frames, and not the author's opinion. They did not draw the design. This is not a review by a person. No person has tested the design by hand. Nothing was built or rendered on a workstation: the frames are the encrypted artifacts of the run named below.

Subject: commit `19ac4dd`, CI run [52884267552](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52884267552). IDs here begin with the group and `N`. The answers are in commits `4b1d5d9` and `5642069`; the third reading ([`audit-3.md`](audit-3.md)) says of each finding whether the frames show it answered.

## Findings by group

<a id="site"></a>

### Repeat audit: site (D02, D03, D14-DIRECTORY, D16-AGENT-LOGIN)

Run 52884267552, commit 19ac4dd. Frame paths are relative to the frames folder.

#### Verdict

Not ready for approval. The site has improved a lot and most earlier findings on it are fixed, but one page still gives a false outcome and the compatibility pages still break K05. The worst three: the quickstart tells a developer that nothing was written after a readback mismatch; an expired sandbox proof is shown as a pass, and checks that never ran are described as run; install and recheck links of one product open the page of another product.

#### Earlier findings

| ID | Was | Now | What the frame shows | Frame |
|---|---|---|---|---|
| A-001 | P0 | Fixed | For D14-DIRECTORY only: six states are drawn (search, card, none, no-match, removed, limited). The other groups are outside my screens. | D14-DIRECTORY/card/1280_light_en.png |
| A-005 | P1 | Fixed | On my screens: the links I followed in the inventory lead to drawn states. The menu lists the agent directory. | D02-SHELL/menu-open/1280_light_en.png |
| A-006 | P1 | Cannot tell from frames | A question of the run record, not of a picture. | none |
| A-007 | P1 | Partly | Was 68 frames in 24 states and variants. Now 11 of my 960 frames are wider than the window, all at 320 in Russian: D02-HOME in all 7 states (328), D02-PLAYGROUND/ack-lost (356), D03-BENCHMARKS/methodology (340) and target-not-met (333), D03-QUICKSTART/steps (339). | D02-PLAYGROUND/ack-lost/320_light_ru.png |
| A-008 | P1 | Not fixed | Read in the inventory: a state still has no field for the right or the expected focus. A mark for an end state was added. | none |
| A-009 | P1 | Not fixed | The page itself says so: "Not yet: keyboard, zoom and screen reader". | D02-ACCESSIBILITY/statement/1280_light_en.png |
| A-010 | P1 | Fixed | On my screens every frame I read offers a way on, and true ends are marked in the inventory. | D02-404/default/1280_light_en.png |
| A-011 | P1 | Not fixed | On my screens the one form with a send button, report abuse, has only "form" and "sent". No field error and no failed send is drawn. The inventory points to the 5XX page instead. | D02-REPORT-ABUSE/form/1280_light_en.png |
| A-014 | P2 | Fixed | Stale and offline have their own text. The checks read "Not current". | D02-STATUS/stale/1280_light_en.png |
| A-015 | P2 | Partly | Loading keeps two columns, but as plain dashed lines, not the shape of the fields. | D03-VERIFY/loading/320_light_ru.png |
| A-016 | P2 | Fixed | The two error pages carry different trace IDs and "Try again" is a button. | D02-5XX/default/1280_light_en.png |
| A-018 | P2 | Fixed | A two-option switch, Light and Dark, with the chosen one underlined. | D02-HOME/default/1280_dark_en.png |
| A-020 | P2 | Partly | `awaiting_approval` is whole at 1280 and at 320. At 320, in English and Russian, the matrix still breaks "quayforum.examp / le". In Russian the release page breaks a file name at a hyphen. | D03-COMPATIBILITY/matrix/320_light_en.png |
| A-023 | P2 | Partly | On my screens the home page is consistent, but one receipt number stands for three receipts. See site-N-009. | D03-VERIFY/valid-archived-key/1280_light_en.png |
| A-025 | P1 | Partly | The playground and quickstart now say «Получена» and "Saņemta". The glossary still translates Acknowledgment as «Подтверждение доставки» and "Piegādes apstiprinājums". | D03-PROTOCOL/glossary/320_light_ru.png |
| A-026 | P2 | Partly | Money has the comma in Russian and Latvian. The benchmark still prints "1.3" with a point in Russian. | D03-BENCHMARKS/report/320_light_ru.png |
| A-027 | P2 | Fixed | A house button, «Выберите файл квитанции» with «Файл не выбран», also in Latvian. | D03-VERIFY/idle/320_light_ru.png |
| A-028 | P3 | Cannot tell from frames | Notes of a checking tool, not of a picture. | none |
| A-031 | P1 | Fixed | Real names read "Owner template, Not tested". Higher levels appear only on "Example" names with a demo tag. | D03-INTEGRATIONS/all/1280_light_en.png |
| A-032 | P1 | Partly | A partnership column is there and six filters became three. The first row still starts near y=835 at 1280, under the 800 fold. | D03-COMPATIBILITY/matrix/1280_light_en.png |
| A-045 | P2 | Fixed | On the playground: "Delivered to the agent: The receipt of the refusal". | D02-PLAYGROUND/flight-fee-changed/1280_dark_en.png |
| A-049 | P1 | Fixed | The switch reads "What the site sees". The demonstration line is under the example. Without script all four views are listed. | D02-HOME/no-script/1280_dark_en.png |
| A-050 | P1 | Fixed | The demonstration line follows the lead. | D02-RELEASES/detail/1280_dark_en.png |
| A-051 | P1 | Fixed | Opens with "The managed cloud is not launched". | D02-CLOUD/not-available/1280_dark_en.png |
| A-052 | P1 | Fixed | Times are targets, and the line says nothing was sent. | D02-REPORT-ABUSE/sent/390_light_lv.png |
| A-053 | P1 | Fixed | Legal pages show "Draft 1" and "Not in force". | D02-SECURITY/pending-owner-review/1280_dark_en.png |
| A-054 | P1 | Fixed | State names are printed in all three languages. | D03-PROTOCOL/states/320_light_ru.png |
| A-055 | P1 | Fixed | The caveat and the demo key warning are under the verdict. | D03-VERIFY/valid/390_light_lv.png |
| A-056 | P1 | Fixed | The table is headed "Claimed by the file, not verified". Freshness is "Not checked". | D03-VERIFY/invalid/1280_dark_en.png |
| A-057 | P1 | Fixed | Charged and Effects both read unknown. | D02-PLAYGROUND/missing-fact/390_light_lv.png |
| A-058 | P2 | Fixed | Comparisons are stacked records on a phone. | D02-HOME/default/390_light_lv.png |
| A-059 | P2 | Fixed | The decision word and a link stand beside the controls. "The order is not repeated" is under the button. The simulation line is in the decision head. | D02-PLAYGROUND/ack-lost/390_light_lv.png |
| A-060 | P2 | Fixed | Full SHA-256, three commands, and "Not yet" for each file. | D02-RELEASES/detail/1280_dark_en.png |
| A-061 | P2 | Fixed | Submitting an integration says "Not open yet". Support rows are links. | D03-COMPATIBILITY/submit/1280_light_en.png |
| A-062 | P2 | Partly | Known failures are now listed, but the width row says "Corrected, not measured again" while 11 frames still overflow. | D02-ACCESSIBILITY/statement/390_light_lv.png |
| A-063 | P2 | Fixed | The promise is scoped and has a trace ID. The incident has Since, Next update by, Affected and What to do. | D02-STATUS/incident/1280_dark_en.png |
| A-064 | P2 | Fixed | The switch reads "Version 2.0" on the old page. The Node tab changes the head and the needs. | D03-DOCS/missing-in-version/320_light_ru.png |
| A-065 | P2 | Fixed | The three links are in the footer, the phone header has words, the notice has one action. | D02-SHELL/language-missing/1280_dark_en.png |
| A-066 | P2 | Cannot tell from frames | Names only D05 screens, which are not mine. | none |
| A-067 | P2 | Fixed | The file button is the main action. Errors are notices with what is accepted. | D03-VERIFY/invalid/1280_dark_en.png |
| A-068 | P2 | Fixed | "0%" and "0 ms" carry the demo tag. Roles and releases are in the future tense. | D03-BENCHMARKS/report/1280_dark_en.png |
| A-151 | P2 | Fixed | On the public page: two plugins with level and limit. The unknown version has its own state with a recheck. | D16-AGENT-LOGIN/unknown-rest/1280_dark_en.png |
| A-171 | P1 | Partly | "Each alone: first success" was added, but the levels cannot be chosen: four of five read "Add later". The models page says who answers, and gives no limits and no required parts per model. The setup wizard behind it does let a person pick any level (D16-WIZARD/goal). | D16-AGENT-LOGIN/choose/1280_dark_en.png |
| A-179 | P2 | Fixed | On the public pages the requirement is PHP 8.2, as in the installation guide. | D16-AGENT-LOGIN/packages/1280_light_en.png |
| Q-003 | P1 | Partly | Docs have a section bar and "On this page", and the first command is near y=524 instead of 745. There is no page tree, no previous and next, and steps have no numbers. Legal pages are still one-line rows. | D03-QUICKSTART/steps/1280_dark_en.png |
| Q-009 | P2 | Partly | Capitals are gone. Raw words remain: `perf_target_not_met`, `reference`, and "Blocked blocked". | D03-BENCHMARKS/target-not-met/1280_dark_en.png |
| Q-014 | P2 | Not fixed | The seal, the five-row list and "Other questions" are on all five agent sign-in pages. | D16-AGENT-LOGIN/unknown-rest/1280_dark_en.png |
| Q-018 | P2 | Partly | Most notices share one width. The playground error and offline notices and the verifier offline notice still hug their text. | D02-PLAYGROUND/error/1280_dark_en.png |
| Q-024 | P2 | Partly | Smaller heads and a small button. The page head is still at the left edge with the body near x=352, and the steps have no numbers. | D02-PLAYGROUND/text-walkthrough/1280_light_en.png |
| Q-027 | P2 | Partly | D02-HOME/reduced-motion is still byte for byte the default at 1280 light. The docs and verifier pairs I compared now differ. | D02-HOME/reduced-motion/1280_light_en.png |
| Q-031 | P2 | Fixed | The theme control is plain text. | D02-SHELL/header/1280_light_en.png |
| Q-036 | P2 | Partly | "Two ways in" left the default page. The two-paths state still repeats both hero actions. | D02-HOME/two-paths/1280_light_en.png |
| Q-041 | P3 | Partly | The empty search has body size and links. Loading still prints its sentence twice. | D03-VERIFY/loading/320_light_ru.png |
| Q-042 | P3 | Fixed | "Billing and payments" is shown whole. | D03-INTEGRATIONS/no-match/1280_dark_en.png |
| Q-059 | P3 | Not fixed | The left column is empty under the buttons and the list ends under the 800 fold. | D16-AGENT-LOGIN/choose/1280_dark_en.png |
| Q-061 | P3 | Fixed | The section is now "All versions". | D02-RELEASES/list/1280_light_en.png |
| Q-062 | P3 | Fixed | Labels are "Engineer on duty" and "Automatic check". | D02-STATUS/incident/1280_dark_en.png |

#### New findings

Several rows were found on more than one state. The row names the clearest one.

| ID | Priority | Screen | State | Evidence (frame, what it shows) | Effect | Fix |
|---|---|---|---|---|---|---|
| site-N-001 | P0 | D03-QUICKSTART | troubleshoot | D03-QUICKSTART/troubleshoot/1280_light_en.png, also 320 RU and 390 LV. Exit code 4 means "Readback mismatch", and the advice is "Nothing was written: check the mapping". A readback reads what was stored, so a mismatch cannot show that nothing was written. Code 5, "Temporary failure", says "Run it again" with no condition. | A false outcome. A developer repeats a write that may already exist. This is the fault of the old A-002 on a public page. | "Something was written and it differs from what was approved. Do not run it again. Compare the two values." For code 5: check the outcome first, then repeat with the same key. |
| site-N-002 | P1 | D03-COMPATIBILITY | official-sandbox | D03-COMPATIBILITY/official-sandbox/1280_light_en.png and 320_light_ru.png. "Pass", valid until 18 Dec 2026. The site's clock is 29 Dec 2026. The same positive level is on D03-INTEGRATION/official-sandbox (checked 18 Nov, 30-day rule) and in the catalog. | An expired proof reads as current. K05 needs the opposite, and the stale state shows that the design knows how. | Move the dates, or show it as stale everywhere. |
| site-N-003 | P1 | D03-COMPATIBILITY | pending, unsupported-version | D03-COMPATIBILITY/pending/1280_light_en.png. Under "What was actually run" there are an action, a profile and a method, then "The cleaned report" with `"evidence": "cleaned"`. The check has not run. | The page presents evidence that does not exist. | Head the block "What will be run" and leave out the report. |
| site-N-004 | P1 | D03-INTEGRATION, D03-COMPATIBILITY | every state with Install or a recheck | D03-INTEGRATION/write-unavailable/320_light_ru.png offers "Install" for airline carriers, where "PactLatch writes nothing". That link, and the ones on Example Shop, Billing, Payments and the owner template, open D03-INTEGRATION/install, "Install the Example CMS plugin". "Ask for a recheck" on Example CMS opens a pending page for Example Shop 9.5. Links read in the inventory. | K05 breaks: a person installs or asks about the wrong product. | An install page per product, or no install action where nothing is installed. Keep the product on the recheck. |
| site-N-005 | P1 | D02-HOME, D02-PLAYGROUND, D03-BENCHMARKS, D03-QUICKSTART | 11 frames, see A-007 | D03-QUICKSTART/steps/320_light_ru.png: the button «Посмотреть ожидаемый результат» runs off the screen. The same happens to «Руководство по своей установке», «Запустить восстановление доставки», «Посмотреть макет на демо-данных», and to «производительност…» on target-not-met. | The rule of no overflow at 320 is broken on the home page in every state. | Let a button wrap, or shorten the Russian labels. |
| site-N-006 | P2 | D02-ACCESSIBILITY | statement | D02-ACCESSIBILITY/statement/1280_light_en.png. "Corrected, not measured again". This run measures 11 frames too wide. | A public statement that is not true. | List the pages until they pass. |
| site-N-007 | P2 | D03-PROTOCOL | states | D03-PROTOCOL/states/320_light_ru.png. `hold`, `unavailable`, `approved`, `sold_out` and `investigating` are named as next states and never defined. No row leads to `expired` or `revoked`. `committed` is "Done, and confirmed by a read", which joins two answers that the overview says are never joined. | The reference for the state machine is incomplete. | One row per state, every end reachable, and `committed` without the check. |
| site-N-008 | P2 | D02-RELEASES | compatibility-summary | D02-RELEASES/compatibility-summary/1280_light_en.png. 2.1.0 is valid until 3 Feb 2027, while the compatibility page says 1 Feb 2027. 2.0.4 is listed with MariaDB 11.4, while the matrix says MySQL 8.4. | Two pages disagree on what was tested. | One source for both tables. |
| site-N-009 | P2 | D03-QUICKSTART, D03-VERIFY | result, valid-archived-key, unknown-issuer | D03-QUICKSTART/result/1280_light_en.png. `rcp-demo-0002` has key demo-2026-2 here, key demo-2026-1 and a June date on valid-archived-key, and another issuer on unknown-issuer. "Verify the receipt" opens the empty verifier. | A reader who follows the receipt finds another one. | One number per receipt, and open the verifier with that sample. |
| site-N-010 | P2 | D03-BENCHMARKS | blocked | D03-BENCHMARKS/blocked/390_light_lv.png: "Bloķēts blocked". English reads "Blocked blocked". | The state is said twice. | Drop the raw word or set it under the state in mono. |
| site-N-011 | P2 | D03-BENCHMARKS | control-switched | D03-BENCHMARKS/control-switched/1280_light_en.png. The PactLatch row is there twice, the Control filter reads "Any", and the head says "against separate sending". | The page does not show the comparison it names. | Two rows and the chosen control in the filter. |
| site-N-012 | P2 | D02-PLAYGROUND | text-walkthrough | D02-PLAYGROUND/text-walkthrough/1280_light_en.png. No space between sentences in every record: "199.00 EUR.Delivered to the agent". | The text version is the fallback for people who cannot use the simulator. | Add the space, or make each fact a row. |
| site-N-013 | P2 | D02-SHELL | menu-open | D02-SHELL/menu-open/320_light_ru.png. The title «Все страницы» is broken into «Все / стр / ани / цы». | The first word of the phone menu cannot be read. | Move the theme switch out of the title row. |
| site-N-014 | P2 | D03-QUICKSTART, D03-VERIFY | routes, idle | D03-QUICKSTART/routes/320_light_ru.png breaks «Сгенерированны / й». On D03-VERIFY/idle/320_light_ru.png the file button leaves its padding and touches the dashed frame. | Broken words and a crowded main action in Russian on a phone. | Stack label and value at 320. Let the button wrap. |
| site-N-015 | P2 | D02-SHELL | search-results | D02-SHELL/search-results/320_light_ru.png. "Receipt format" and "First verified result" are in English although both pages are in Russian. The list offers `POST /v1/operations`, while the drawn page is `POST /v1/offers`. | Search leads to names that do not exist. | Page titles from the pages themselves. |
| site-N-016 | P2 | D03-PROTOCOL, D02-HOME | glossary, default | D03-PROTOCOL/glossary/320_light_ru.png promises one word for one thing. Local link is «локальная ссылка» there and «локальная связь» on the home page. In Latvian it is "Vietējā saite" and "lokālo saiti". Sign-in is "pieteikšanos" on the home button and "pierakstīšanās" elsewhere. I am not a native editor. | The page of agreed terms is not followed. | Pick one term and use it on every page. |
| site-N-017 | P2 | D03-INTEGRATION | install | D03-INTEGRATION/install/320_light_ru.png. The file is "Not yet" published, but the page gives a checksum, commands to check it and the step "Activate the plugin". No link to building from source. | A task that cannot be started reads as ready. | Say first that there is no file, and link the state that explains it. |
| site-N-018 | P2 | D03-DOCS | missing-in-version, old-version | D03-DOCS/missing-in-version/320_light_ru.png does not name the page that is missing. D03-DOCS/old-version/1280_light_en.png says the page changed in 2.1 and does not say how. | The reader cannot tell what they lost. | Name the page. Give one line on the change. |
| site-N-019 | P2 | D02-HOME, D02-PLAYGROUND | receipt-changed, flight-fee-changed | D02-PLAYGROUND/flight-fee-changed/1280_dark_en.png. The changed terms stand under "Observed" though nothing was done. The design rules say "Agreed" and "Now". | A new offer reads like a result. | "Now" when nothing was done. |
| site-N-020 | P2 | D03-INTEGRATIONS, D02-HOME | all, default | D03-INTEGRATIONS/all/1280_light_en.png. The first row is near y=857, under four filters and two demonstration lines that say the same. "Owner template Not tested" joins two states into one phrase. | The catalog has no entry on its first screen. | One line, folded filters, two separate states. |
| site-N-021 | P2 | D02-SHELL | menu-open | D02-SHELL/menu-open/1280_dark_en.png lists 25 pages. Agent sign-in, the second action of the home page, and compatibility are not among them. | Two key pages are reached only from inside other pages. | Add both. |
| site-N-022 | P2 | D03-VERIFY | too-large | D03-VERIFY/too-large/1280_light_en.png. "No file chosen" beside "The file is over 1 MiB". | The page contradicts itself about the file. | Show the name and size of the file. |
| site-N-023 | P2 | D02-STATUS | incident | D02-STATUS/incident/1280_dark_en.png. The lead is "An incident is open" and does not say what failed. "Operations: Passing" stands under one operation that is unknown and blocked. | The first line does not answer the question, and the table seems to deny the incident. | Lead with what failed and since when. Mark operations as partly affected. |
| site-N-024 | P2 | D02 and D03 | about 20 public pages | D02-REPORT-ABUSE/form/1280_dark_en.png beside D02-SECURITY/pending-owner-review/1280_dark_en.png. The same page each time: large head, one line, one outlined button, then heads at left and rows at right. The default and pending states of the legal pages differ by one notice. | The site reads as one template. | Give the pages with a job, such as docs and legal text, their own form. |
| site-N-025 | P3 | several | several | Wording. "A Example Shop update" (D03-INTEGRATION/mapping-incomplete), "Catalogue" and "anonymised" against US spelling, "10 000" in English, "in Latviešu yet", "No execute is offered". On the untranslated docs page the English text is mixed with Russian lines and a Russian copy button (D03-DOCS/untranslated/320_light_ru.png). "License" and "issues" are left in English in Latvian (D02-HOME/default, D02-SECURITY/pending-owner-review, 390_light_lv.png). | Small faults of text. | Correct each. |
| site-N-026 | P3 | several | several | Form. Report numbers show preview names (`cmp-fail`). Mono is not used for the scope and times on the verifier. At 320 labels sit in the middle of long values, and "Guarantee" is stacked while its neighbor is not. D03-DOCS/copy-failed says the sample is selected and shows no selection. | Polish. | Correct each. |
| site-N-027 | P3 | D14-DIRECTORY, D16-AGENT-LOGIN, D03-COMPATIBILITY | none, no-match, l1-alone, unavailable | The two empty directory states carry no demonstration line, unlike the other four. L1 alone says three times what is not needed. The registry that cannot be updated still offers a recheck. | Polish. | Add the line, say it once, explain when the recheck will run. |

#### Paths

**journey:J01 and handoff:H1, first steps.** Holds. I looked at the pictures of each step.
1. D02-HOME/two-paths to D09-AGENTS/first-run: "Register an agent" leads to "No agent yet" with "Create an agent". The owner is Alex in both.
2. D09-AGENTS/first-run to D09-NEW/owner-scope: six named steps, a choice of owner and a way to cancel.
3. D09-NEW/created: "Atlas is registered", with no authority yet. The domain is confirmed and version 2.1 is not verified, the same as on the public card D14-DIRECTORY/card.
4. The other door, D02-HOME/two-paths to D16-AGENT-LOGIN/choose to D16-WIZARD/goal, holds. All five levels can be chosen there.

One note: the public home page leads straight into a signed-in cabinet. The path does not show where a new visitor signs in or gets an account. I did not check whether another group draws it. The two steps between owner-scope and created were not opened by me.

**K05 on the site.** Breaks in two places.
1. D03-COMPATIBILITY/matrix to a detail page holds.
2. Breaks at install: any D03-INTEGRATION product other than Example CMS to D03-INTEGRATION/install, which is about Example CMS (site-N-004).
3. Breaks at recheck: D03-COMPATIBILITY for Example CMS to D03-COMPATIBILITY/pending, which is about Example Shop 9.5 (site-N-004).
4. Submit an integration to "Not open yet" holds. None to download-unavailable holds in the inventory.
5. Test result and partnership are separate on every row, as K05 asks. The time limit of a proof is not respected (site-N-002).

#### Coverage

160 applicable states, 960 frames.

**1280 light English:** 159 of 160 states read, mostly on scaled sheets of several frames. Not opened: D02-HOME/reduced-motion. Its file is identical to the default page.

**320 light Russian:** 157 of 160 states read. 76 of them at 80 percent size, so a small fault there may have escaped me. Not opened: D02-HOME/analytics-choice, D02-HOME/no-script, D02-HOME/reduced-motion.

**1280 dark English:** 32 states read. D02-HOME: default, what-the-site-sees, no-script. D02-STATUS: incident. D02-PLAYGROUND: flight-fee-changed, error. D02-RELEASES: detail. D02-REPORT-ABUSE: form. D02-SECURITY: pending-owner-review. D02-CLOUD: not-available. D03-VERIFY: invalid, trust-set. D03-COMPATIBILITY: matrix, fail. D03-BENCHMARKS: report, target-not-met. D03-DOCS: copy-failed. D03-API: endpoint. D03-QUICKSTART: steps. D03-INTEGRATIONS: no-match. D14-DIRECTORY: limited, search. D16-AGENT-LOGIN: choose, unknown-rest. D02-SHELL: menu-open, search-open, search-results, language, version, skip-link, search-unavailable, language-missing. The other 128 states were not opened in dark.

**390 light Latvian:** 17 states read. D02-SHELL: menu-open. D02-HOME: default. D02-STATUS: incident. D02-PLAYGROUND: ack-lost, missing-fact. D02-SECURITY: pending-owner-review. D02-ACCESSIBILITY: statement. D02-REPORT-ABUSE: sent. D03-VERIFY: valid. D03-COMPATIBILITY: matrix. D03-BENCHMARKS: blocked. D03-QUICKSTART: troubleshoot. D03-PROTOCOL: overview, states. D14-DIRECTORY: card, limited. D16-AGENT-LOGIN: models. The other 143 states were not opened in Latvian.

**768 light Russian:** 12 states read. D02-HOME: default. D02-PLAYGROUND: ack-lost. D02-STATUS: incident. D02-SHELL: menu-open. D03-COMPATIBILITY: matrix. D03-INTEGRATIONS: all. D03-PROTOCOL: states. D03-QUICKSTART: steps. D03-BENCHMARKS: report. D03-VERIFY: valid. D14-DIRECTORY: search. D16-AGENT-LOGIN: choose. The other 148 were not opened.

**320 light English:** 6 states read. D02-HOME: default. D02-PLAYGROUND: ack-lost. D02-SHELL: menu-open. D03-QUICKSTART: steps. D03-VERIFY: idle. D03-COMPATIBILITY: matrix. The other 154 were not opened.

**All 960 frames** were measured for width against their window. That check does not see text cut inside a box.

The picture was looked at for every P0 and P1. Where a link goes was read in the inventory, not clicked. Keyboard, focus order and screen reader were not tested. I am not a native editor of Russian or Latvian.

#### Good

- The home page: one crafted object, one idea, and the switch "What the site sees" explains the product in one move, in both themes.
- The playground keeps action, fact check, delivery and effects apart, and shows an unknown outcome as unknown.
- The verifier mutes what the file claims, says what a signature does not prove, and gives five verdicts for a packet.
- The incident page has since, next update, affected, what to do, and dated updates.
- Honest absence: the cloud, releases, benchmarks and partnerships all say plainly that they do not exist yet.
- The directory: the card gives a source and a date for every fact, removal says that copies held by others are theirs to decide, and no-match does not hint at private profiles.
- Comparisons and tables become readable records on a phone.
- The accessibility page counts everything no person has checked as failing.
- I saw no fault that exists only in the dark theme on the 32 dark frames listed below.

<a id="d01"></a>

### D01 repeat audit: approval, difference, refusal, result, receipt, group, dispute, history

Reviewer: d01. Evidence: frames of run 52884267552, commit 19ac4dd. Frame paths are relative to `run1/frames/`.

#### Verdict

D01 is much better than the earlier audit describes, but it is not ready for the owner's approval. The worst three things are these. The loading and error pages of the result and of the refusal carry a finished outcome as their head ("Booked, and the facts match", "You refused"). The main button of the standing grant is cut at both ends at 1280 in both themes, at 390 and at 320. The links "Open the facts" and "Open the history" lead from an undecided offer to a page that shows a booking, a charge and an issued ticket.

#### Earlier findings

| ID | Was | Now | What the frame shows | Frame |
|---|---|---|---|---|
| A-005 | P1 | Cannot tell from frames | "Connections" is in the menu. A picture does not show where it leads. Needed: the link target in the built page | D01-RESULT/committed-match/1280_light_en.png |
| A-006 | P1 | Cannot tell from frames | A matter of run metadata, not of a page | none |
| A-008 | P1 | Partly | From the inventory of 19ac4dd, not a frame: rights stand on the screen, not on the state; the expected focus is on 4 of 171 states; no variant | design/inventory.json |
| A-009 | P1 | Cannot tell from frames | Needed: the record of a keyboard, zoom and screen reader walk | none |
| A-010 | P1 | Partly | Settled states have a button or a link; busy states name what is awaited. One waiting group item still has no way in, see N-012 | D01-GROUP/independent-mixed/1280_light_en.png |
| A-011 | P1 | Partly | The three forms now have a page that keeps the typed text and shows a trace. That page draws a false conclusion, see N-004 | D01-DISPUTE/not-sent/1280_light_en.png |
| A-013 | P2 | Fixed | "Whom to ask: The person who gave you this address"; the address is shortened to `/operations/…` | D01-RESULT/forbidden/1280_light_en.png |
| A-014 | P2 | Fixed | Each stale, offline and reopen page speaks of its own subject: "A signed receipt does not change. Its delivery status can" | D01-RECEIPT/stale/1280_light_en.png |
| A-015 | P2 | Partly | The approval has rows in the shape of the page. The result is six lines against 1,441 px loaded, and its head is false, see N-001 | D01-RESULT/loading/1280_light_en.png |
| A-016 | P2 | Fixed | Own trace per page, "Asked for: To load the receipt", "Retry" is the primary button | D01-RECEIPT/error/1280_light_en.png |
| A-017 | P2 | Cannot tell from frames | The dialog is drawn with focus on "Refuse". Needed: the page with script off | D01-APPROVE/exact-confirm/1280_light_en.png |
| A-018 | P2 | Fixed | "Light" and "Dark" side by side, the current one underlined | D01-APPROVE/one-time/1280_light_en.png |
| A-019 | P2 | Fixed | «Разделы: История» and "Sadaļas: Vēsture" are closed on the phone; the page head starts at about 280 px | D01-HISTORY/timeline/320_light_ru.png |
| A-021 | P2 | Fixed | Lines do not wrap; the long one runs to the edge of its own box. Whether the box takes focus cannot be seen | D01-EVIDENCE/json/320_light_ru.png |
| A-023 | P2 | Partly | The approval clock agrees: 14:40 and "30 minutes left". Other times and identifiers still clash, see N-007 and N-008 | D01-APPROVE/new-revision/1280_light_en.png |
| A-024 | P1 | Fixed | «Изучить изменения» and «Отказаться» | D01-APPROVE/changed-fee/320_light_ru.png |
| A-026 | P2 | Fixed | «Одобрить 206,00 EUR», «Среда: Тест», «Эмитент», comma in amounts; Latvian likewise, "206,00 EUR", "Apstiprināt" | D01-APPROVE/new-revision/320_light_ru.png |
| A-030 | P1 | Fixed | Total in the head, deadline and all buttons above 610 px at 1280; the approve button is on the first phone screen | D01-APPROVE/one-time/1280_light_en.png |
| A-033 | P1 | Fixed | The second approver sees flight, fees, cancellation, revision and a link to the comparison; the partial consent lists three orders with cancellation | D01-APPROVE/two-person-second/1280_light_en.png |
| A-034 | P1 | Fixed | "One-time permission: your decision on revision 2", and why the grant did not apply | D01-RECEIPT/basis-link/1280_light_en.png |
| A-035 | P1 | Fixed | "Who acted and on what basis" is on every receipt | D01-RECEIPT/dead-letter/1280_light_en.png |
| A-036 | P1 | Fixed | "Time left: Not known until you refresh" beside the deadline | D01-APPROVE/stale/1280_light_en.png |
| A-037 | P2 | Fixed | "Agreed 199.00 EUR", "Now 206.00 EUR", deadline, recipient and domain; the change of terms uses the same layout | D01-APPROVE/changed-fee/1280_light_en.png |
| A-038 | P2 | Partly | Limit and period are the subject now, and the button carries both. Its label is cut, see N-002 | D01-APPROVE/standing-grant/1280_light_en.png |
| A-039 | P2 | Fixed | "14:04 Agreed to revision 1", "14:06 The earlier consent is void", "Atlas (Laptop) asked" | D01-HISTORY/timeline/1280_light_en.png |
| A-040 | P2 | Fixed | "Approval of revision 2, 206.00 EUR", the offer, the time it left the device | D01-APPROVE/sent-unknown/1280_light_en.png |
| A-041 | P2 | Fixed | The field opens with its choice; "Confirm and approve 199.00 EUR". The Russian page overflows, see N-005 | D01-APPROVE/step-up/1280_light_en.png |
| A-042 | P2 | Fixed | "Mara Lind or Idris Vale", "They were told", "Withdraw my approval" | D01-APPROVE/two-person-waiting/1280_light_en.png |
| A-043 | P2 | Fixed | "after the person agreed"; "To decide 206.00 EUR" leads | D01-DIFF/one-of-three/1280_light_en.png |
| A-044 | P2 | Fixed | `dsp_3c8w5x` in investigation; "Linnet Air offers it; it is not requested until you approve it" | D01-GROUP/two-done-one-disputed/1280_light_en.png |
| A-045 | P2 | Fixed | "Delivered to Linnet Air: The receipt of this outcome: nothing was done". D08 and D02 not judged here | D01-RESULT/revoked-before-send/1280_light_en.png |
| A-046 | P2 | Fixed | Who was told, "What you need to do: Nothing", the resend shown unavailable with its reason | D01-RECEIPT/dead-letter/1280_light_en.png |
| A-047 | P2 | Partly | The decision names "Environment: Test". The result and the receipt now do not, see N-006 | D01-RESULT/committed-match/1280_light_en.png |
| A-048 | P2 | Partly | "Final: a refusal cannot be undone" beside the button. One page still has a bare "Refuse" link, see N-011 | D01-APPROVE/one-time/1280_light_en.png |
| Q-001 | P1 | Partly | Stale, offline and reopen are written for their screen. The error page is still one template: a failed read says "Nothing was accepted and nothing changed" | D01-RESULT/error/1280_light_en.png |
| Q-004 | P1 | Partly | The head carries the sum or the outcome. In the fact list "Total" still weighs the same as "Fare", and in the strip "Now" weighs the same as "Agreed" | D01-APPROVE/one-time/1280_light_en.png |
| Q-005 | P1 | Partly | The named results are right. The accent still carries "Back", "Back to the facts" and "Open the history", see N-018 | D01-EVIDENCE/json/1280_light_en.png |
| Q-006 | P2 | Partly | "Not part of a group" and "Not started" have no ring. A good state still wears an accent ring in two places, "Connected" and "Current", and an ink ring elsewhere | D01-HISTORY/live/320_light_ru.png |
| Q-008 | P2 | Fixed | No code inside a sentence | D01-APPROVE/one-time/1280_light_en.png |
| Q-010 | P2 | Partly | Zones stay with their times in the history. Unchanged values still float centered between two right-aligned columns. No 1920 frame in this run | D01-DIFF/fee-changed/1280_light_en.png |
| Q-011 | P2 | Fixed | "Booked, but the charge differs", "Sent, the outcome is not known" | D01-RESULT/committed-mismatch/1280_light_en.png |
| Q-018 | P2 | Partly | "Unchanged" is said once. Notices still end short of the facts: about 384 px of 704 on the error page, about 704 of 880 in the cabinet | D01-DIFF/error/1280_light_en.png |
| Q-019 | P2 | Partly | One date format with year and zone. The strip still breaks "14:40" from "EET" at 1280 | D01-APPROVE/one-time/1280_light_en.png |
| Q-020 | P2 | Fixed | "Go to Home", "Ask for new terms" everywhere, plain reasons | D01-DENY/denied/1280_light_en.png |
| Q-021 | P2 | Fixed | «Принять решение по версии 2», «Согласие, один раз: версия условий 1», also on the offline history. I am not a native editor | D01-HISTORY/offline/320_light_ru.png |
| Q-026 | P2 | Fixed | "Retry" is a full button on the error page | D01-APPROVE/error/1280_light_en.png |
| Q-030 | P2 | Fixed | The strip of four is at the top of the receipt. The four sections repeat it, see N-013 | D01-RECEIPT/effect-match/1280_light_en.png |
| Q-039 | P3 | Partly | Lead and state agree, and "Export the receipt" is right. Stacked buttons in the cabinet still have different widths on a phone | D01-RESULT/investigating/320_light_ru.png |
| Q-040 | P3 | Fixed | "The command left one minute before you revoked, so the revocation could not stop it" | D01-RESULT/revoked-after-send/1280_light_en.png |

#### New findings

| ID | Priority | Screen | State | Evidence (frame, what it shows) | Effect | Fix |
|---|---|---|---|---|---|---|
| D01-N-001 | P0 | D01-RESULT, D01-DENY | loading, error | `D01-RESULT/loading/1280_light_en.png`: head "Booked, and the facts match" over "Loading the result."; `D01-RESULT/error/1280_light_en.png`: the same head over "The request failed"; `D01-DENY/loading` and `D01-DENY/error`: head "You refused" over "Loading the refusal." and "Nothing was accepted and nothing changed". `D01-RESULT/error/320_light_ru.png` and `390_light_lv.png` do the same | The page states a booking, a match or a refusal that it has not read. The error page contradicts itself | A neutral head until the answer is read: "Result of the operation", "Your refusal" |
| D01-N-002 | P1 | D01-APPROVE | standing-grant | `D01-APPROVE/standing-grant/1280_light_en.png`: the button reads "ow up to 250.00 EUR until 28 Feb", the rest is pale text outside the shape. The same in `1280_dark_en.png`, in `390_light_lv.png` ("ļaut līdz 250,00 EUR līdz 2027. gada 28. februār"), and in `320_light_ru.png`, where the page is 342 px wide. At 768 the label fits | The consent with the widest effect has an unreadable button; its end date is the part cut | Let the label wrap or the button grow; shorten it to "Allow up to 250.00 EUR" |
| D01-N-003 | P1 | D01-EVIDENCE, D01-HISTORY | facts, timeline | `D01-APPROVE/one-time/1280_light_en.png` offers "Open the facts" and "Open the history" before any decision. The inventory sends them to `D01-EVIDENCE/facts/1280_light_en.png` (booking LA7QK2, payment 206.00 EUR, "Ticket issued") and `D01-HISTORY/timeline/1280_light_en.png` ("Approved revision 2", "Facts match"). The unverified recipient, the rate link, the wait for a second approval, the withdrawn approval, the unknown outcome and the opened dispute use the same two pages | The person who checks before deciding is told it is booked and paid. The promised domain check and rate are not there | Draw the facts of an offer and a history that stops at the present moment |
| D01-N-004 | P1 | D01-DISPUTE, D01-DENY, D01-REQUEST-NEW | not-sent, reason-not-sent, not-sent | `D01-DISPUTE/not-sent/1280_light_en.png`: "The server did not answer in 10 seconds, so nothing was received"; `D01-DENY/reason-not-sent`: "so the reason reached neither Atlas nor Linnet Air"; `D01-REQUEST-NEW/not-sent`: "Nothing reached Atlas or Linnet Air" | No answer is read as not received. D01-APPROVE/sent-unknown says the opposite and is right | "It is not known whether it arrived. Sending again cannot open a second one", or give a cause that proves it was not sent |
| D01-N-005 | P1 | D01-APPROVE, D01-GROUP, D01-RECEIPT | step-up, two-done-one-disputed, masked | 320 Russian frames are 356, 353 and 326 px wide. `step-up/320_light_ru.png`: «Подтвердить и одобрить 199,00 EU» and the help text are cut by the edge. `two-done-one-disputed/320_light_ru.png`: head, lead and button are cut | The amount being approved is cut on the button that approves it | Buttons take the width of the page and wrap |
| D01-N-006 | P2 | D01-RESULT, D01-RECEIPT | all opened | `D01-RECEIPT/effect-match/1280_light_en.png` and `D01-RESULT/committed-match/1280_light_en.png`: no environment row; the bar says "Environment: per agent" | A test booking reads as a real one once it is done | Put "Environment: Test" on the result and in every receipt |
| D01-N-007 | P2 | D01-RECEIPT | refusal, review-no-effect, mismatch, effect-match, legacy-unsigned | All carry `rcp_4m7t1q9z` for `op_9f3k7c2a`, with sequence 1, 2, 3 and 4. The legacy one was "Imported 3 Nov 2026" from an earlier system, before the offer of 29 Dec existed | An identifier that should name one record names five contradicting ones | Own identifiers for each outcome; a different operation for the import |
| D01-N-008 | P2 | D01-RESULT | committed-match | "Observed 29 Dec 2026, 14:13 EET" beside "Ticket issued 29 Dec 2026, 14:14 EET" | The reading that proves the match is older than the ticket it covers | Give the ticket its own reading time |
| D01-N-009 | P2 | D01-APPROVE | submitting | "Approval of revision 2, 206.00 EUR" is the next page after "Approve 199.00 EUR", the standing grant, the refund of 7.00 EUR, the partial consent, the hotel for 299.00 EUR and the card change. A refused hotel likewise lands on Linnet Air in D01-DENY/denied | The page that records the decision names another decision | Draw it per kind of decision, or say it follows new-revision only |
| D01-N-010 | P2 | D01-REQUEST-NEW | confirm, unavailable | After D01-APPROVE/expired, confirm still shows "Decide by 14:40" and "The present offer stays open". After one-time it shows "Earlier consent to 199.00 EUR: Void", which was never given. unavailable: "This page also shows when the operation is already closed" | The story breaks, and a note about the mock-up speaks as the product | One variant per origin; one page per reason |
| D01-N-011 | P2 | D01-DIFF | reopen, fee-changed and the other states with a refusal | `D01-DIFF/reopen/1280_light_en.png`: "Refuse" is a bare link with no word that it is final. No state of the comparison shows the deadline | A final action looks like navigation; the refusal is offered without "by when" | The outlined button with its sentence; "Decide by" in the strip |
| D01-N-012 | P2 | D01-GROUP | independent-mixed | "the hotel changed its terms", "1 in review", yet the hotel row is the only one without a link and the page has no button | The one item that waits for the person cannot be opened | "Review the hotel" |
| D01-N-013 | P2 | D01-RECEIPT | all normal states | 2,100 to 2,640 px of rows. The four facts stand in the strip and again as four section heads. The head is "Receipt" for a booking, a refusal and a mismatch | A dense record; the outcome is not in the head | The outcome in the head, the strip once, signature details folded |
| D01-N-014 | P2 | D01-GROUP | all | Head "Group of three operations" in every state. The table has action and fact check but no delivery | The outcome is a small word; one of the four separate statements is missing | The outcome in the head; a delivery column |
| D01-N-015 | P2 | D01-GROUP, D01-DIFF, D01-APPROVE | all-review, all-changed, all-or-none-rejected, all-or-none-unavailable | all-review: "Delivery moved from 4 Jan to 11 Jan 2027"; all-changed, one press later: "2027 edition, 2025 edition". all-or-none-rejected: "this group runs whole or not at all"; all-or-none-unavailable: nobody can guarantee that for the same three providers | One item with two different changes; one group that both can and cannot run whole | One fixture; a group within one provider for all or none |
| D01-N-016 | P2 | D01-RESULT | queued, revoked-before-send, compensation-linked | queued: "The grant, the limit and the terms are checked again", though the basis is a one-time permission. revoked-before-send names what stopped and what was sent, but not what Linnet Air confirmed about the revocation. compensation-linked: "Group: Compensated" for an operation that is "Not part of a group" elsewhere; `D06-REDELIVER/acknowledged` says "Partly done" for it. superseded: "Fact check: Not known, facts are missing" with nothing sent, while cancelled says "Nothing to check" | The basis and the reach of a revocation are unclear | Name the one-time permission; add "Confirmed by Linnet Air"; one value for the group |
| D01-N-017 | P2 | D01-APPROVE | error, loading | Head "Flight at Linnet Air: 199.00 EUR in total" while the decision is loading or did not load | A sum the page has not read is its largest text | A neutral head |
| D01-N-018 | P3 | D01-EVIDENCE, D01-GROUP, all forbidden pages except D01-APPROVE | json, selection-reason, compensating, forbidden | The accent button says "Back to the facts", "Open the history", "Back" | The accent does not mean the one action | Outline or link |
| D01-N-019 | P3 | D01-DIFF, D01-APPROVE | one-of-three, all-changed, compensation | "Decide on the flight, 206.00 EUR" touches and passes both ends of the button at 1280; «Принять решение по рейсу» passes them at 320, and so does «Принять решение по новым условиям» on `D01-DIFF/all-changed/320_light_ru.png`; "Accept the refund of 7.00 EUR" has no margin | Same cause as N-002 | Same fix |
| D01-N-020 | P3 | D01-HISTORY, D01-APPROVE, D01-DISPUTE | timeline, partial-consent, submitted | `ofr_5p8d2w`, `req_LA-88213`, `rcp_4m7t1q9z`, `grp_2h6n8v`, `dsp_3c8w5x` in the text face inside sentences | Identifiers are not monospaced, against the rule | Mono inside running text |
| D01-N-021 | P3 | D01-APPROVE, D01-DIFF, D01-RESULT, D01-EVIDENCE | several | "the total is +7.00 EUR higher"; "af-ter" split in all-changed; the raw word `superseded`; "Environment: Test" twice on each approval; no deadline on compensation, standing-grant and unverified-recipient; the airline request shown on the masked evidence though the masked receipt lists it as withheld; in Russian the seal's «Согласовано 199,00» lies over the rings | Small slips | Fix each in place |
| D01-N-022 | P1 | D06-RECONCILE, D06-REDELIVER, D06-OPERATION | match, acknowledged, pending-verification | R5 leaves `D01-APPROVE/sent-unknown` with `op_9f3k7c2a`, 206.00 EUR, sent 14:12. `D06-RECONCILE/match/1280_light_en.png` settles `op_4c8a1e6d`, LA9TR4, 184.00 EUR, sent 14:04. `D06-REDELIVER/acknowledged/1280_light_en.png` has the right operation, but acknowledged at 14:10, two minutes before it was approved. J07 reaches `D06-OPERATION/pending-verification/1280_light_en.png`: `op_5d2e9b7a`, a stock request at Stores desk | The two journeys on a lost answer cannot be followed or accepted as one story | Draw these steps for `op_9f3k7c2a` with times after 14:12, or point the paths at states that show it |
| D01-N-023 | P3 | D08-EMAIL-RESULT, D13-ACTIVITY | review, timeline | The email says "Agreed 199.00 EUR, 14:02"; `D01-HISTORY/timeline` has the agreement at 14:04 and the offer at 14:02. Three emails with a link that "works once" print the same `lnk_8q2v5n`. In the activity table "dec_7w2n4xOpen the basis" runs together | Small breaks next to the D01 steps | 14:04; one link per email; a space or a new line |

#### Paths

- **journey:J03 breaks at step 1 to 2 and at step 4 to 5.** `D12-GRANT/hotel-limits` is about the hotel, whose free cancellation is gone, and which "waits for you". `D01-APPROVE/changed-fee` is about the flight; the link between them reads "See how a changed price is decided", which explains the mock-up. Then `D01-APPROVE/new-revision` to `D01-GROUP/partial-two-one` goes back in time: after the approval the flight still says "Terms changed, nothing done" and "Review the flight", and the hotel of step 1 is done without its decision. In between, changed-fee, fee-changed and new-revision agree in every sum, time and identifier. `D08-EMAIL-RESULT/review` holds in its sums and its deadline 14:40; see N-023 for one time.
- **journey:J07 breaks at step 4**, `D13-ACTIVITY/timeline` to `D06-OPERATION/pending-verification`: from the flight `op_9f3k7c2a` to a stock request `op_5d2e9b7a`. Before it, new-revision, stages and the activity row agree: 206.00 EUR, revision 2, 14:12. After it, `D08-EMAIL-RESULT/indeterminate` agrees with `D01-RESULT/indeterminate`: sent 14:12, reserve 206.00 EUR, term 14:42. `D14-PACKET/incomplete-observation` holds: paid at 14:13, ticket not known. `D01-RESULT/expired` and `D01-RESULT/cancelled` hold as side branches.
- **journey:R5 breaks at step 1 to 2, and at steps 6 and 7**, `D01-APPROVE/sent-unknown` to `D06-RECONCILE/match` and on to `D06-REDELIVER/acknowledged`: another operation, then an acknowledgement at 14:10 for a command sent at 14:12. See N-022. The last step, `D08-EMAIL-RESULT/committed`, returns to the story: 206.00 EUR, facts match and receipt acknowledged at 14:13.
- **feature K04 holds** from D01 on: `D01-DISPUTE/packet` to `D14-PACKET/recipient-purpose` keeps `dsp_3c8w5x`, `op_9f3k7c2a`, 213.00 against 206.00 EUR and Linnet Air, and offers the way back. The packet can be reached only from `D01-DISPUTE/resolved-unchanged`, not while the dispute is open.

#### Coverage

D01 has 10 screens and 171 drawn states, with 1,026 frames in the run.

| Variant | Frames read | Of |
|---|---|---|
| 1280 English light | 171 | 171 |
| 320 Russian light | 60 | 171 |
| 390 Latvian light | 15 | 171 |
| 1280 English dark | 7 | 171 |
| 768 Russian light | 4, one of them only in its upper part | 171 |
| 320 English light | 0 | 171 |

- Every state was opened at least once. Most were read on contact sheets, not one by one at full size.
- I also read the 10 neighbouring frames of the paths in D06, D08, D12, D13 and D14, in English and light only.
- The width of all 1,026 frames was measured. Four are too wide, all 320 Russian: see N-002 and N-005. A label that passes the edge of its button without widening the page is not caught by this. I saw such labels only on the frames I read, so there may be more.
- 390 Latvian read: APPROVE changed-fee, standing-grant, step-up, compensation, exact-confirm; RESULT revoked-after-send, committed-mismatch, error; GROUP two-done-one-disputed; DISPUTE compose; RECEIPT masked; DIFF one-of-three; HISTORY revisions; EVIDENCE selection-reason; DENY denied.
- 1280 dark read: APPROVE changed-fee, standing-grant, exact-confirm; DIFF one-of-three; RESULT committed-mismatch; GROUP two-done-one-disputed; DISPUTE compose.
- 768 Russian read: APPROVE new-revision, standing-grant; GROUP partial-two-one; RECEIPT mismatch.
- Not judged: keyboard, zoom, a screen reader, script off, and anything that only shows in motion.

Drawn states not opened in Russian (111):

- D01-APPROVE: missing-fact, rate-missing, two-person-first, approval-withdrawn, two-person-same-person, step-up-failed, expiring-soon, expired, submitting, already-decided, forbidden, loading, error, offline, reopen.
- D01-DIFF: nonprice-changed, audience-changed, no-difference, loading, stale, forbidden, error, offline, reopen.
- D01-DENY: denied, reopen, loading, stale, forbidden, error, offline.
- D01-REQUEST-NEW: not-sent, requested, unavailable, loading, stale, forbidden, error, offline, reopen.
- D01-RESULT: committed-match, committed-ack-pending, executing, pending-verification, review, hold, sold-out, unavailable, expired, denied, revoked-after-send, signature-pending, reopen, loading, stale, forbidden, offline.
- D01-GROUP: all-review, all-or-none-rejected, pending-items, compensated, needs-attention, completed, cancelled, loading, stale, forbidden, error, offline, reopen.
- D01-RECEIPT: effect-match, refusal, review-no-effect, unknown, delivery-pending, signature-pending, legacy-unsigned, payload-deleted, basis-link, loading, stale, forbidden, error, offline, reopen.
- D01-HISTORY: replayed, agent-attempt-ignored, basis, reopen, loading, stale, forbidden, error.
- D01-EVIDENCE: source-unavailable, stale, masked, loading, forbidden, error, offline, reopen.
- D01-DISPUTE: compose, submitted, in-investigation, resolved-unchanged, loading, stale, forbidden, error, offline, reopen.

#### Good

- The decision page: sum in the head, deadline, environment and buttons on the first screen, each button with its consequence.
- The pages for an unknown outcome: "Whether the server received it is not known, and it is not sent a second time".
- The result heads: each outcome has its own plain sentence.
- The seal on changed-fee is the one crafted object, and it works in both themes.
- The card change dialog: ink button, focus on the refusal, exact before and after.
- The dead letter receipt: who was told and that the person has nothing to do.

<a id="d04-d09"></a>

### Independent review: D04 and D09

Reviewer: d04-d09. Material: frames of run 52884267552, commit 19ac4dd. Frame paths are relative to the frames folder.

#### Verdict

D04 and D09 are not ready for the owner's approval, but they are close: no P0 was found and most earlier findings are closed. The worst three things are these: the dialog that revokes a key for good is cut by the right edge at 320 px in English and Russian; the recovery of an agent says "Revoked for good" and "Server, active" without saying what each service confirmed, what was already sent, or how a new key was proved; the import of agents has no way in, and its failed send says the file is still chosen while the control says no file is chosen. A smaller fault repeats in several states: when a part of a page does not load, the main action of the page disappears without a word.

#### Earlier findings

| ID | Was | Now | What the frame shows | Frame |
|---|---|---|---|---|
| A-005 | P1 | Fixed | The target of "Connections", D13-CONNECTIONS/by-agent, is now drawn. The link itself was not followed; that needs the running preview | D13-CONNECTIONS/by-agent/1280_light_en.png |
| A-006 | P1 | Not fixed | Not a matter of frames. The coverage report of this run still lists `SOURCE_MISSING` for HALLMARK.md and PRD.md | run1/report/coverage.json |
| A-008 | P1 | Partly | Not a matter of frames. The inventory now has `focus` on many confirmations and forms (D04-DEVICES/end-confirm, D09-RECOVERY/confirm, pending) and `right` on some states. Most states of my screens still have neither | design/inventory.json |
| A-009 | P1 | Not fixed | Not a matter of frames. The manual checks in the evidence index still read "Not done". A person has to walk the pages with a keyboard and a screen reader | design/evidence/index.md |
| A-010 | P1 | Fixed | The dead ends named on my screens now have a way out: recovery waits with a code field and a withdrawal, the claim pages offer a new code or a new request | D09-RECOVERY/pending/1280_light_en.png |
| A-011 | P1 | Partly | A failed send is drawn for D04-RECOVERY, INVITE, ORG-CREATE, SETTINGS and D09-NEW, IMPORT, RECOVERY, with the input kept and a trace ID. The one of D09-IMPORT contradicts itself, see N-005 | D09-IMPORT/not-sent/1280_light_en.png |
| A-013 | P2 | Partly | "Whom to ask" is there. On a person's own pages it says "The person who gave you this address", and nobody gives a person the address of their own devices or settings | D04-DEVICES/forbidden/1280_light_en.png |
| A-014 | P2 | Partly | Most sentences are now about the page. Still general: D09-AGENTS/reopen "Nothing was lost and nothing was sent twice", D04-HISTORY/offline, D04-ORG-SELECT/offline, D09-AGENTS/offline. D04-ONBOARD/offline says "The completed steps are saved" on step 1, when none is completed | D04-ONBOARD/offline/1280_light_en.png |
| A-015 | P2 | Fixed | Loading follows the shape of the page: fields for a form, rows for a table | D04-HOME/loading/1280_light_en.png |
| A-016 | P2 | Fixed | Each error has its own trace ID and names what was asked, for example "To load your grants"; Retry is the main action | D04-AGENTS/error/1280_light_en.png |
| A-017 | P2 | Cannot tell from frames | The dialogs look right with script. A run without script is needed | D04-DEVICES/end-confirm/1280_light_en.png |
| A-018 | P2 | Fixed | "Light / Dark", with the current one underlined | D04-HOME/default/1280_dark_en.png |
| A-019 | P2 | Fixed | One closed line, "Sections: Agents", at 320 and 390 in three languages | D09-AGENTS/partial/320_light_en.png |
| A-020 | P2 | Fixed | member-42, visitor-17 and buyer-08 stay whole at 1280, 768, 390 and 320 | D04-AGENTS/active/390_light_lv.png |
| A-023 | P2 | Partly | Home, access and recovery now name the same three services. New contradictions remain, see N-009, N-010 and N-014 | D04-HOME/default/1280_light_en.png |
| A-026 | P2 | Fixed | On my screens one word per environment, a comma in Russian and Latvian amounts, a colon in times. A native editor should still read both languages | D04-AGENTS/active/768_light_ru.png |
| A-027 | P2 | Fixed | House button in the language of the page: «Выбрать файл», "Izvēlēties failu" | D09-IMPORT/upload/390_light_lv.png |
| A-069 | P1 | Fixed | Stale keeps "Revoke all access" and "Ended grants"; offline shows both unavailable with the reason. The same fault now sits in `partial`, see N-003 | D04-AGENTS/stale/1280_light_en.png |
| A-071 | P1 | Fixed | The frame says "Environment: per agent", each row names Test or Live | D09-AGENTS/list/1280_light_en.png |
| A-072 | P1 | Fixed | "This page holds the code. Give it to the installation", then what you do, what the installation does, and the terminal | D09-NEW/headless-code/1280_dark_en.png |
| A-073 | P1 | Fixed | "Version 2.1, Not verified" stands beside "Domain confirmed" on created, claimed and review | D09-NEW/created/1280_light_en.png |
| A-074 | P1 | Fixed | Every step says what it discloses. Two of these statements disagree, see N-011 | D09-NEW/details/1280_light_en.png |
| A-075 | P1 | Fixed | A choice of installation with its key, "Review what ends", an ink button behind a dialog, focus on "Keep the key". At 320 the dialog is cut, see N-001 | D09-RECOVERY/confirm/1280_dark_en.png |
| A-076 | P1 | Fixed | Code field, three attempts, "Withdraw the request", the mail address named | D09-RECOVERY/pending/1280_light_en.png |
| A-077 | P1 | Fixed | The page about a managed address opens only from the mailed link and names nobody | D04-RECOVERY/idp-managed/1280_light_en.png |
| A-078 | P1 | Fixed | The link signs nobody in; the person connects a provider and signs in there | D04-RECOVERY/completed/1280_light_en.png |
| A-079 | P1 | Fixed | The first run uses the navigation of the organization: Integration, Rules, Operations, Organization | D04-ONBOARD/service/1280_light_en.png |
| A-082 | P1 | Fixed | "Waits for proof", "None", "Record created, not active"; the lead says no new agent is active | D09-IMPORT/report/1280_dark_en.png |
| A-083 | P2 | Fixed | One email field and "No organization and no provider is listed here" | D04-SIGNIN/default/1280_light_en.png |
| A-084 | P2 | Fixed | "Create an agent" and "Connect an existing one" are on the empty home page | D04-HOME/no-agents/320_light_ru.png |
| A-085 | P2 | Fixed | Each end state has an exit and a terminal form with its exit code | D09-CLAIM/expired/1280_light_en.png |
| A-086 | P2 | Fixed | A wrong code keeps the request open with 2 of 3 attempts; the issuer is named. The page issuer-gone has no way in, see N-012 | D09-RECOVERY/code-wrong/320_light_ru.png |
| A-087 | P2 | Fixed | A separate entry with three steps of its own; Back and Cancel on the steps; a deadline while waiting; steps kept offline | D09-NEW/connect-existing/1280_light_en.png |
| A-088 | P2 | Fixed | The import is drawn for "Idris Vale, administrator" | D09-IMPORT/not-sent/1280_light_en.png |
| A-089 | P2 | Partly | "Revoked, confirmed by the service" and an agent column are there. Revoked, expired and used up share one faint ring, and every row of the history is still Done and Facts match | D04-AGENTS/finished/1280_light_en.png |
| A-090 | P2 | Fixed | "Purpose, as the installation states it" | D09-CLAIM/review/1280_light_en.png |
| Q-001 | P1 | Partly | As A-014: far better, with some general sentences left | D09-AGENTS/reopen/1280_light_en.png |
| Q-005 | P1 | Partly | Most ways back are now outlines or links. Still accent: "Go to step 4" after the trial. In D04-ORG-SELECT/unavailable the outline comes before the accent. "Back" on a forbidden page is accent in D04 and outline in D09 | D04-ORG-SELECT/unavailable/320_light_ru.png |
| Q-010 | P2 | Partly | Fixed in the grants in force. In the ended grants at 1280 "EET" still stands alone on a second line in all three rows | D04-AGENTS/finished/1280_light_en.png |
| Q-016 | P2 | Fixed | Leads give facts: "Atlas holds 3 grants: at Quay Forum, Hotel Linden and Paper Lantern." | D04-AGENTS/active/1280_light_en.png |
| Q-019 | P2 | Partly | Terms now carry time and zone. Without a date: "confirmed 09:41 EET", "Mailed as text to alex@fernhill.example at 14:10 EET" with a deadline seven days later | D09-RECOVERY/pending/1280_light_en.png |
| Q-021 | P2 | Partly | The button and the sentences of D09-NEW/created read naturally now. The heading is still «Не для этой идентичности», and the text says «другой идентичности». A person would say «учётная запись», as the button does | D04-INVITE/forbidden/320_light_ru.png |
| Q-029 | P2 | Partly | D09 says "installation" everywhere and the table keeps its columns. The next page, D10-AGENT, says "Instances" for the same thing | D10-AGENT/overview/1280_light_en.png |
| Q-034 | P2 | Partly | The expiring session is now a banner over the real page of grants. writes-paused and support-present are still pages of their own that repeat their banner. The current section is still marked by weight and underline only | D04-SHELL/support-present/320_light_ru.png |
| Q-035 | P2 | Fixed | "Laptop active, Server paused" and a "Next step" column | D09-AGENTS/list/1280_light_en.png |
| Q-043 | P3 | Fixed | The page is named, it goes on by itself, and one cause is given | D04-SIGNIN/returned/1280_light_en.png |
| Q-044 | P3 | Fixed | The result stands in the row, and the row behind the dialog keeps its link | D04-DEVICES/ended/1280_light_en.png |
| Q-045 | P3 | Partly | The captions no longer repeat a heading. The part about 1920 px cannot be judged: no frame of that width exists | D04-HOME/default/1280_light_en.png |
| Q-063 | P3 | Fixed | "Would be refused as a conflict. It has not happened." | D09-NEW/repeated/1280_light_en.png |

#### New findings

| ID | Priority | Screen | State | Evidence (frame, what it shows) | Effect | Fix |
|---|---|---|---|---|---|---|
| d04-d09 N-001 | P1 | D09-RECOVERY | confirm | D09-RECOVERY/confirm/320_light_en.png and 320_light_ru.png: the dialog is cut on the right. The heading ends "Revoke the key of Server for g", the row ends "Revoked now", the ink button ends "Revoke the key and send the re". At 390 in Latvian the focus ring touches the cut. The automatic overflow list does not hold this frame, because the page itself is 320 px wide | The one dialog that cannot be undone cannot be read on a small phone | Let the button text wrap and stack label over value at 320. Measure the content of dialogs in the overflow check, not only the page |
| d04-d09 N-002 | P1 | D09-RECOVERY | confirm, pending, code-wrong, withdrawn, unconfirmed, restored | D09-RECOVERY/pending/1280_light_en.png: "Key of Server: Revoked for good" and nothing more. D10-INSTANCES/revoked/1280_light_en.png shows the same act as "Stopped at PactLatch", "Confirmed at 1 of 3 sites" and "Already sent" | The owner reads that the lost server can do nothing anywhere. Three services may still accept it. This is the fault of A-003 and A-070 on a page those findings did not name | Say "Revoked at PactLatch", give the count of services that confirmed, and link to that list. In the dialog say what a service may still accept until it confirms |
| d04-d09 N-003 | P1 | D04-AGENTS, D04-HOME | partial | D04-AGENTS/partial/1280_light_en.png: only the budget did not load, yet "Revoke all access" and "Ended grants" are gone. D04-HOME/partial/1280_light_en.png: only the recent operations did not load, yet "Review the request" is gone and the waiting row is not a link; its deadline is 14:40 | Stopping access and answering a request with 30 minutes left are both withheld without a reason, while the notice says the rest of the page is current. D04-HOME/partial/320_light_en.png shows the same | Keep every action that does not depend on the missing part |
| d04-d09 N-004 | P1 | D09-RECOVERY | restored | D09-RECOVERY/restored/1280_light_en.png: "Atlas has a new key", "Server, active". The only step before it is typing a mailed code. No page shows the installation making or proving a new key, and Server was lost and paused before | The page claims an active key that nothing proved. Everywhere else D09 insists that a key is proved by the installation and ownership by the person | After the code show "Ownership confirmed. No installation yet" and lead to the proof of the new installation. Show "active" only after that proof |
| d04-d09 N-005 | P1 | D09-IMPORT | not-sent | D09-IMPORT/not-sent/1280_light_en.png and 320_light_ru.png: "The file is still chosen"; the control below says "No file chosen"; the main button says "Send the manifest again" | The page says two opposite things about the input it promises to keep. The person does not know whether the button will send anything | Show the file name in the control, or say that the file has to be chosen again |
| d04-d09 N-006 | P1 | D09-IMPORT | upload | D15-ORG-AGENTS/list/1280_light_en.png: the list of service agents offers "Re-attestation", "Members" and "Company directory", no import. In the inventory only states of D09-IMPORT itself lead to the upload | An administrator cannot reach the import from any page | "Import agents" on the list of service agents |
| d04-d09 N-007 | P2 | D04-INVITE | forbidden | D04-INVITE/forbidden/320_light_ru.png is 346 px wide. The button «Войти под другой учётной записью» runs past the edge of the window. English at 320 and Latvian at 390 fit | The page scrolls sideways and its only action is cut | Let the label wrap, or shorten it |
| d04-d09 N-008 | P2 | D04-HOME, D04-HISTORY, D04-AGENTS | default, list, active | D04-HOME/default/1280_light_en.png: "Environment: per agent", then 199.00, 142.00 and 158.00 EUR, and no row names an environment. D09-AGENTS/list says that Atlas is in Test | A person cannot tell test money from real money on the pages that show money | Name the environment beside the agent in each row, as D09-AGENTS does |
| d04-d09 N-009 | P2 | D09-NEW, D09-CLAIM | created, repeated, claimed | "Open Atlas" leads by the inventory to D10-AGENT/overview: "Registered 3 Nov 2026", three services, "1 active, 1 paused". The agent was created a moment ago, on 29 Dec 2026, with one installation and no access. D10-AGENT/no-access fits, but it also says "1 active, 1 paused", and only a transfer leads to it | The first look at a new agent contradicts the page before it | Lead to D10-AGENT/no-access and draw it with one installation |
| d04-d09 N-010 | P2 | D04-INVITE, D04-ORG-SELECT, D04-SHELL | accepted, list, switch-confirm | D04-INVITE/accepted/1280_light_en.png: Developer, "Live environment: No access". D04-ORG-SELECT/list/1280_light_en.png: the same person is Developer with "Test, live". D04-SHELL/switch-confirm lets the same person "Switch to live" | Two pages state opposite access for one person | One set of rights for Alex Morgan, or show live as "no access" in the list and in the switch |
| d04-d09 N-011 | P2 | D09-NEW | details, privacy | D09-NEW/details: name, purpose, publisher and version reach a service later. D09-NEW/privacy: the service gets a name made for it, the publisher and the version. The purpose and the display name are not mentioned | The two pages that explain disclosure disagree on what is disclosed | One list, used on both pages |
| d04-d09 N-012 | P2 | D09-RECOVERY, D04-INVITE, D04-ONBOARD, D09-AGENTS | issuer-gone, start, accepted, done, pending-claims | In the inventory nothing leads to D09-RECOVERY/issuer-gone. Its choice stands on D09-RECOVERY/start, but every choice leads to the dialog about the key of Server. "Every key" has no dialog of its own. Nothing leads to D04-INVITE/accepted, D04-INVITE/expired, used and revoked, D04-ONBOARD/agent, production and done, or D09-AGENTS/pending-claims | Two of the three kinds of recovery end in the wrong dialog. A reviewer who clicks cannot reach these pages | A route per choice, with its own dialog for every key. Add the system events for the others |
| d04-d09 N-013 | P2 | D09-NEW | instance-mismatch | D09-NEW/instance-mismatch/1280_light_en.png: "is not the key you registered" and an "Expected key". No earlier step registers or shows a key | The reason of the failure refers to an act that never took place | Show the expected key on the waiting step, or say which installation the challenge was made for |
| d04-d09 N-014 | P2 | D09-AGENTS | list | D09-AGENTS/list: Courier belongs to Alex Morgan, unknown publisher, 0 connections. D15-ORG-AGENTS/list and D12-GRANT/project-scope: Courier belongs to Fernhill Labs, in Live, with a grant at Quay Forum. D09-IMPORT/report creates Ledger, which the same list already holds | The same agent has two owners in one story | Give the personal agent and the imported agents names of their own |
| d04-d09 N-015 | P2 | D04-DEVICES, D09-AGENTS | offline, stale | D04-DEVICES/offline/1280_light_en.png: "A session cannot be ended without a connection" above a live link "End the session". D09-AGENTS/stale: "Refresh before you act on a row" above a live "Choose a service" | The page forbids an action and offers it | Draw the action unavailable with the reason, as D04-AGENTS/offline does |
| d04-d09 N-016 | P2 | D04-INVITE, D04-HOME, D04-ORG-SELECT, D04-ONBOARD, D04-SHELL, D09-CLAIM, D09-IMPORT, D09-AGENTS | stale, offline, partial, session-expiring | D04-INVITE/stale/1280_light_en.png: "Refresh before you answer", and Accept and Refuse are gone. D04-SHELL/session-expiring shows the page of grants without "Revoke all access". On D04-SIGNIN, RECOVERY, ORG-CREATE, SETTINGS and D09-NEW the button stays, unavailable, with its reason | One situation is drawn in two ways, and the worse one hides what the page is for | Keep the unavailable button with the reason on every screen |
| d04-d09 N-017 | P2 | D09-RECOVERY | unconfirmed | D09-RECOVERY/unconfirmed/320_light_ru.png: the code did not match in 3 attempts, decided on 29 Dec 2026, 14:10. The step "The deadline passed without a matching code" also leads here, and that deadline is 5 Jan 2027 | A person who missed the deadline reads a false reason and a false time | A reason and a time for each of the two cases |
| d04-d09 N-018 | P2 | D09-IMPORT | preview, running, report | Row 4, Beacon: "Domain confirmed" on preview and running, "Not checked" and "the check of the publisher domain got no answer" on report. The same domain is confirmed in the other three rows | A confirmed fact turns into an unchecked one, and the cause is hard to believe | Another cause for the failure of one row, for example a key already in use |
| d04-d09 N-019 | P2 | D04-ONBOARD | done | D04-ONBOARD/done/1280_light_en.png: "All five steps are done", with step 5 named "Live", and "live stays off until an owner enables it" | The page says done and not done about the same step | "Four steps are done. Live waits for an owner", or name step 5 "Conditions for live" |
| d04-d09 N-020 | P2 | D09-AGENTS, D09-RECOVERY | list, same-name, start | D09-AGENTS/same-name asks the reader to tell two agents apart by the identifier, and sets agt_7k2m9x4q in the text face. The fingerprints on D09-RECOVERY/start are set the same way | Identifiers are the only difference, and the face makes them hard to compare. The rule asks for monospace | The monospaced face in both places |
| d04-d09 N-021 | P2 | D09-NEW, D09-CLAIM | headless-code, connect-existing, waiting, quota | At 320 in English and Russian and at 390 in Latvian the terminal lines are cut at the right: "pactlatch.example/agents/c". No sign shows that the block scrolls | The example cannot be read where nothing may be cut | Wrap the lines at narrow widths |
| d04-d09 N-022 | P2 | D04-INVITE, D09-CLAIM | valid, review, reopen | On the first view two equal buttons each carry their consequence. In reopen the refusal is a text link and the consequences are gone | The same decision has a different weight after a return | The same two buttons in both states |
| d04-d09 N-023 | P3 | D04, D09 | partial | D04-HOME/partial: "The recent operations did not load and is marked where it belongs." The same grammar on "The environments" and "The publisher checks" | A visible error in English | "Did not load: recent operations", as the Russian page does |
| d04-d09 N-024 | P3 | D09-NEW, D09-CLAIM | headless-code, connect-existing, expired | One code, K7QF-2M9X, serves two opposite directions, valid until 14:20 in one and 14:17 in the other. The installation step waits until 14:15 and expires with 14:20 | A careful reader takes them for one request | A code for each direction, and one time for each request |
| d04-d09 N-025 | P3 | D04-ORG-CREATE | invalid | Both fields are wrong. Only the name has the accent line. The way back to the list is missing here | The second fault is easier to miss | The same line under the choice; keep the way back |
| d04-d09 N-026 | P3 | D09-AGENTS | partial | At 1280 "Did not load" breaks over two lines in the narrow column, away from its ring | Untidy | Keep the state on one line |
| d04-d09 N-027 | P3 | D04-SHELL | org-menu, nav-mobile, support-present | The open menu lies over the page title at 1280. nav-mobile is a page named "Sections" that no user will open | The shell is still partly shown as a specimen | Draw both on a real page |
| d04-d09 N-028 | P3 | D04 | all with the switch | At 320 in Russian the chip «Среда: у каждого агента своя» lies on the line of the header. For "Idris Vale, administrator" the header at 320 takes three rows (D09-IMPORT/not-sent/320_light_en.png) | Untidy, and less room for the page | Space under the chip; a shorter name or role at 320 |
| d04-d09 N-029 | P3 | D04, D09 | English pages | "Choose a cabinet", "Personal cabinet", "2 cabinets", "Open all cabinets" | In English a cabinet is furniture or a government; this is a loan word | "Account" or "Workspace" |
| d04-d09 N-030 | P3 | D09-RECOVERY | all | "Agents / Atlas / Recover Atlas": Atlas looks like a level of the path but is not a link. After `start` no page of the recovery leads back to Atlas | One step back is missing | Link Atlas |
| d04-d09 N-031 | P3 | D04-INVITE | valid | Latvian "Derīgs līdz" with "2027. gada 5. janvārī", while the grants say "Līdz 2027. gada 5. janvārim". I am not a native editor; the second form looks right after "līdz" | A possible wrong ending on a key page | A check by a native editor |

#### Paths

| Path | Result |
|---|---|
| handoff:H2, D04 step | Breaks after the first pair. D04-HOME/no-agents offers to create or connect an agent. The next pair, D11-LINK/confirm, links an agent that already exists, and it does so at Quay Forum, not at a hotel. No action leads from one to the other |
| journey:J01, D09 steps | Holds from D02-HOME/two-paths to D09-NEW/created. The first button leads to D09-AGENTS/first-run, the steps between are drawn, proof of the key and proof of ownership stay apart. Breaks at D09-NEW/created to D10-AGENT/no-access: no action joins them, and the second page counts an installation that was never added (N-009). The way from the public page passes no sign-in, though the wizard needs one |
| journey:R1, D09 steps | D09-NEW/owner-scope to D09-NEW/created holds. Breaks at D09-NEW/created to D10-AGENT/overview: the link works, the facts do not (3 Nov 2026, three services) |
| handoff:H5 | It has no D04 step. Its D09 step breaks on both sides. D15-ISSUERS/local-mode has no way to D09-IMPORT, and no other page has one (N-006). D09-IMPORT/report creates Ledger and Relay in Test, and D12-GRANT/project-scope goes on with Courier in Live. Local mode says "Calls to the outside: None", while the report waits for a check of a publisher domain; the report should say who answers that check inside the circuit |

#### Coverage

States: 217 (D04 140, D09 77).

- About 350 of the 1,302 frames were opened.
- 1280 light English: all 217 states, mostly on contact sheets that leave out the frame of the page. The frames behind the P1 findings were opened whole.
- 320 light Russian: 88 states, from all 17 screens.
- 390 light Latvian: about 30 states. 1280 dark English: 17 states. 320 light English: 12 states. 768 light Russian: 6 states.
- The width of all 1,302 frames was measured. One is wider than its window: D04-INVITE/forbidden/320_light_ru.png. A cut inside a dialog or a terminal block is not found by that measure, and I looked for it only on the frames I opened.
- States not opened at all: none.
- Not judged: keyboard, focus order, screen reader, no script, 200 percent zoom, 1920 px. Dark theme and Latvian were sampled, not covered. Reachability comes from the inventory, not from clicking.
- I am not a native editor of Russian or Latvian.

#### Good

- Recovery of a person's access. It never says whether an address is known, and it keeps control of a mailbox apart from a sign-in.
- D09-NEW/created. Five facts stand apart, and the lead says that an identity is not a permission.
- The wizard says at each step what leaves PactLatch.
- The code for a machine without a browser: who does what, and what the terminal prints.
- D09-RECOVERY/confirm at 1280: exact rows of what ends and what stays, an ink button, focus on the refusal.
- Access when stale or offline: stopping is kept, or its absence is explained.
- A missing value is marked in its own cell, not only in a notice.
- Tables become readable lists on a phone, in Russian too.
- Both themes hold: states read by word and ring, without colour.

<a id="d05"></a>

### D05 organization console: repeat audit

Run 52884267552, commit 19ac4dd. Frame paths are relative to `run1/frames/`. "1280 en" means `1280_light_en.png`, "320 ru" means `320_light_ru.png`, and so on.

#### Verdict

D05 is not ready for the owner's approval. The console has improved much since the first audit, and no P0 is left that I can prove from a frame, but 17 new P1 findings stand. The worst three are: pages that call an unanswered request a known failure (N-001), final acts whose next page denies them, such as a revoked credential shown as "Active" and Live switched off with no word of it (N-011, N-012), and a change of role that hides four of the rights it gives, masked fields and log export among them (N-010).

#### Earlier findings

One row per finding. Where screens differ, the cell names them and the row gives the result for the group.

| ID | Was | Now | What the frame shows | Frame |
|---|---|---|---|---|
| A-004 | P0 | Partly | Every cell of the missing column reads "Did not load", and no old value is drawn: SERVICES, ACTIONS, MANIFEST, AGENT-APPS, MEMBERS, CREDENTIALS, POLICIES, SIGNING-KEYS, SUBSCRIPTIONS. AUDIT still prints "Deactivated Tomas Reiniks" under "The names in the entries did not load". | D05-AUDIT/partial/1280_light_en.png |
| A-005 | P1 | Partly | The targets of D05 in other groups are drawn. Several belong to another person, service or organization (N-005, N-016, N-018). | D05-SERVICES/admission/1280_light_en.png |
| A-006 | P1 | Cannot tell from frames | A matter of the run's source record. | none |
| A-008 | P1 | Cannot tell from frames | A matter of the inventory. | none |
| A-009 | P1 | Cannot tell from frames | Keyboard, zoom and screen reader need a live page. | none |
| A-010 | P1 | Fixed | Every normal state opened has a way out. POLICY-SIM/running has only the simulated next steps. | D05-CONFIG-TRANSFER/secrets-required/1280_light_en.png |
| A-011 | P1 | Partly | Failed saves are drawn on ten screens. They keep typed text, and IMPORT and CONFIG-TRANSFER lose the file (N-008). Eight claim an outcome after a time-out and give no trace ID (N-001). MANIFEST, WRITE, PRODUCTION and the reason form of AUDIT have no such state. | D05-POLICY-PUBLISH/not-sent/1280_light_en.png |
| A-012 | P2 | Partly | The table of rights now has `operations.read_sensitive`, `operations.cancel` and `revocations.redeliver`. `appeals.decide`, `registrations.moderate` and `support.handle` are not there. The inventory part cannot be seen in a frame. | D05-ROLES/matrix/1280_light_en.png |
| A-013 | P2 | Fixed | "Whom to ask: An owner or an administrator of your organization", and a shortened address. WRITE has a page of its own. | D05-WRITE/forbidden/1280_light_en.png |
| A-014 | P2 | Partly | Errors name their request. POLICY-EDIT and MAP have a stale of their own. Elsewhere stale, offline and reopen are three shared sentences, and some are untrue (N-038, N-045). | D05-SUBSCRIPTIONS/stale/1280_light_en.png |
| A-015 | P2 | Partly | Dashed rows, boxes or lines now differ by screen, and NOTIFY holds its shape. Most still reserve no place for the lead, the strip and the buttons. CONFIG-TRANSFER and PRODUCTION are not fixed. CONNECT is worse: one sentence and nothing else. | D05-CONFIG-TRANSFER/loading/1280_light_en.png |
| A-016 | P2 | Fixed | A trace ID per screen, "Asked for: To load the …", and "Retry" as the accent button. | D05-MANIFEST/error/1280_light_en.png |
| A-017 | P2 | Cannot tell from frames | The dialogs are drawn open. Behaviour without script is not visible. `DESIGN.md` now states it. | D05-MANIFEST/publish-confirm/1280_light_en.png |
| A-018 | P2 | Fixed | "Light" and "Dark" side by side, the current one underlined, in both themes. | D05-MANIFEST/versions/1280_dark_en.png |
| A-019 | P2 | Fixed | The list of sections stays closed at 320 and 390. | D05-AGENT-APPS/list/320_light_ru.png |
| A-020 | P2 | Partly | `evt_3n9q1r`, `cred_test_ci_41` and `aud_8k3n5p` are whole at every width opened. Still split inside a word: "hotel-linden/plugin- / secret" at 1280, addresses, emails and `operations.read_se / nsitive` at 320. | D05-CONFIG-TRANSFER/secrets-required/1280_light_en.png |
| A-022 | P2 | Fixed | Two named columns, no strike, on TEST, MAP, POLICY-EDIT and MEMBERS. | D05-POLICY-EDIT/compare/1280_light_en.png |
| A-023 | P2 | Partly | The revoked issue is now one person and one time on TEST and AUDIT. New breaks: write on and write locked, version 5 and version 8 used twice, incidents to two recipients. | D05-MANIFEST/version/1280_light_en.png |
| A-025 | P1 | Fixed | TEST reads «Получена» and "Saņemta". | D05-TEST/passed-ack/320_light_ru.png |
| A-026 | P2 | Partly | Amounts carry a comma. Two verbs remain for one approval, «согласовать» and «одобрить». «Добавить» and «Зарегистрировать» for one act. Unsure, not a native editor. | D05-POLICIES/history/320_light_ru.png |
| A-066 | P2 | Partly | The copy control, the denial rows and the page of one transition are there. Only the first of two changed rows opens. | D05-POLICY-SIM/result/1280_light_en.png |
| A-079 | P1 | Partly | SERVICES/list has a button "Your personal cabinet", so the two navigations are joined on one page. It opens the home of Alex Morgan while Tomas Reiniks is signed in. | D05-SERVICES/list/1280_light_en.png |
| A-091 | P1 | Fixed | The dialog says "no second person, because that content was in force before", the result page repeats it, and the table of rights says "a rollback takes one person". | D05-POLICY-PUBLISH/rollback-confirm/1280_light_en.png |
| A-092 | P1 | Fixed | "3 of the 1,284 entries of the log match". | D05-AUDIT/filtered/1280_light_en.png |
| A-093 | P1 | Fixed | "Download the file, 48 KB", checksum, and "Kept until 30 Dec 2026, 14:10 EET". | D05-CONFIG-TRANSFER/exported/1280_light_en.png |
| A-094 | P1 | Fixed | A link in each row, and "Bind a key in the key service" for the signing key. | D05-CONFIG-TRANSFER/secrets-required/1280_light_en.png |
| A-095 | P1 | Fixed | "This is the only time the secret of cred_test_ci_41 is shown", the button "I stored the secret", and no secret on the next page. | D05-CREDENTIALS/rotated/1280_light_en.png |
| A-096 | P1 | Fixed | "The approver role is not in this list: an administrator cannot give it." | D05-MEMBERS/invite/1280_light_en.png |
| A-097 | P1 | Partly | A table of 25 rights with object, action, right and roles, and five forbidden pairs. Some rights are missing and one scope contradicts itself (N-015). | D05-ROLES/matrix/1280_light_en.png |
| A-098 | P1 | Fixed | An ink button, a dialog with six rows, focus on "Do not apply", members without access until the owner approves. See N-009. | D05-CONFIG-TRANSFER/apply-confirm/1280_light_en.png |
| A-099 | P2 | Fixed | All three have a dialog with the focus on the refusal. A rotation can be cancelled. See N-004 for what the first leaves out. | D05-TEST/revoke-confirm/1280_light_en.png |
| A-100 | P2 | Partly | The log is out of an administrator's export. The log has "Export the log" and a period. There is no own range and no jump to a page. | D05-AUDIT/list/1280_light_en.png |
| A-102 | P2 | Fixed | Each row has its own actions, or the reason why it has none. | D05-CREDENTIALS/list/1280_light_en.png |
| A-103 | P2 | Partly | Each row of fields has "Change" and a page of its own. One counter. The table of errors is still read-only, though the page says it is kept "so that you can map it". | D05-MAP/errors/1280_light_en.png |
| A-104 | P2 | Partly | 70, 90 and 100% with ticks, an action at each, the breakdown kept. All three states are cut at 320 (N-002). | D05-QUOTAS/exceeded/320_light_ru.png |
| A-105 | P2 | Partly | Test again, resume and suspend are answered on SUBSCRIPTIONS and AGENT-APPS. "Switch Live off" has a dialog, and its result is not drawn (N-012). | D05-PRODUCTION/disable-confirm/1280_light_en.png |
| A-108 | P2 | Partly | The button to a refused page is gone and the owner is named. The page does not say that a developer still cannot create a live credential (N-063). | D05-CREDENTIALS/live-locked/1280_light_en.png |
| A-109 | P2 | Fixed | "See masked fields", the right named, and the step with the reason. | D05-AUDIT/reason/1280_light_en.png |
| A-110 | P2 | Fixed | One row, for the managed cloud. | D05-SIGNING-KEYS/kms-unavailable/1280_light_en.png |
| Q-001 | P1 | Partly | Partial, error and forbidden speak of the screen. Stale, offline and reopen are one page with a notice changed on almost every screen. | D05-POLICY-SIM/offline/1280_light_en.png |
| Q-005 | P1 | Not fixed | The accent button of MANIFEST/forbidden is still "Back". Its place changes from state to state. | D05-MANIFEST/forbidden/1280_light_en.png |
| Q-006 | P2 | Not fixed | "On" is ink on SERVICES and accent on WRITE. The dotted ring stands for draft, replaced, denied, not published, extra consent and accepted, and stays faint. | D05-WRITE/enabled/1280_light_en.png |
| Q-007 | P2 | Partly | PRODUCTION/confirm has two equal buttons with the focus on the refusal. MEMBERS/role-confirm still has a wide accent button with a sentence over a narrow outline one without. | D05-MEMBERS/role-confirm/1280_light_en.png |
| Q-008 | P2 | Not fixed | "The source answers / 409 out_of_stock / PactLatch reports / sold_out" is still four lines. The same on POLICY-SIM/replay-report, MANIFEST/draft and CONFIG-TRANSFER/import-review. | D05-TEST/last-unit/1280_light_en.png |
| Q-010 | P2 | Not fixed | SUBSCRIPTIONS leaves "EET" alone on a line beside free space. Unchanged values float between two columns on NOTIFY/saved, MAP/diff and POLICY-EDIT/compare. | D05-SUBSCRIPTIONS/list/1280_light_en.png |
| Q-012 | P2 | Not fixed | No list can be sorted. One row opens on SERVICES, MANIFEST and AGENT-APPS, none on POLICIES. NOTIFY is still edited in a form under its table. AUDIT and ACTIONS now have links in all rows. | D05-SERVICES/list/1280_light_en.png |
| Q-013 | P2 | Not fixed | One group of the menu is open. Crumbs repeat the title. "Clear filters" shows with nothing set. | D05-AUDIT/list/1280_light_en.png |
| Q-019 | P2 | Partly | Most times have a date and a zone. "Today, 14:02 EET", "since 13:52 EET" and "29 Dec, 13:47" are left, and publications of a policy have a date only. | D05-CREDENTIALS/list/1280_light_en.png |
| Q-020 | P2 | Not fixed | "In the cabinet", "letter" for an email, "cannot be taken back with one press", "Entries of 29 Dec 2026". | D05-NOTIFY/rules/1280_light_en.png |
| Q-021 | P2 | Partly | "Services he connected" remains. In Russian «Запрошено» stands beside «Загрузить: сервисы». Unsure, not a native editor. | D05-MEMBERS/remove-confirm/1280_light_en.png |
| Q-022 | P2 | Not fixed | The phone sheet has only a top edge, and letters of the page behind stand in the gutter (N-048). | D05-WRITE/confirm/320_light_ru.png |
| Q-028 | P2 | Partly | POLICY-EDIT/invalid and NOTIFY/stale keep the form. The stepper is gone on error, stale, offline and reopen. The main button has two positions. | D05-TEST/stale/1280_light_en.png |
| Q-046 | P3 | Not fixed | Tomas Reiniks, author of versions 1 to 3, is still the person refused. The refused file has the name of the organization's own export. | D05-MANIFEST/forbidden/1280_light_en.png |
| Q-047 | P3 | Fixed | One "Checked" line with date and zone above the four groups. | D05-PRODUCTION/checklist/1280_light_en.png |

#### New findings

| ID | Priority | Screen | State | Evidence (frame, what it shows) | Effect | Fix |
|---|---|---|---|---|---|---|
| D05-N-001 | P1 | D05-AGENT-APPS, D05-POLICY-EDIT, D05-MAP, D05-POLICY-PUBLISH, D05-MEMBERS, D05-CREDENTIALS, D05-SUBSCRIPTIONS, D05-NOTIFY | register-not-sent, not-saved, save-failed, not-sent, invite-not-sent, create-not-sent, add-not-sent, not-saved | 1280 en of each. CREDENTIALS is the strongest: "No answer came in 10 seconds. No credential exists and no secret was made." AGENT-APPS: "The application was not registered. No answer came in 10 seconds. What you entered is kept below, and nothing was saved or changed. Send it again; a second attempt cannot do it twice." The others say the same with their own noun. No trace ID on any of them. | After a time-out the outcome is not known. The page states it as known. This is the mistake the product exists to prevent. Unsure whether the server could know more; if it cannot, the sentence on a credential is close to P0. Support has nothing to look up. | "We got no answer, so we do not know yet whether it was saved. Sending again is safe: the same request is not applied twice." Add the trace ID row of the error page. |
| D05-N-002 | P1 | D05-QUOTAS, D05-POLICY-SIM, D05-AUDIT, D05-MEMBERS | near-limit, at-90, exceeded; result; reason, list, reopen; directory-managed | A button label never wraps and widens the page. QUOTAS 320 en is 382 px wide and 320 ru is 478: head, lead, notice, rows and the accent button «Открыть приложения, которые отпр…» are cut. POLICY-SIM/result 320 ru is 357: «Скопировать черновик как версию» is cut before the number 8. AUDIT/reason 320 en is 338 and 320 ru is 384: the head «Зачем вам скрытые пол», the lead and the button are cut. MEMBERS/directory-managed 320 ru is 327: line ends and the button are cut. AUDIT/list and reopen are 371 wide at 320 lv by the list of the run (no frame of that variant was in my set). | Text and the main action are cut on a small phone, on the page of a reached limit, the key page of K02 and the gate to masked fields. | Let every button label wrap inside its column. One rule in the button component fixes all of them. |
| D05-N-003 | P1 | D05-TEST, D05-MAP | failed-contract, operation, errors | TEST/failed-contract 1280 en: the cause is that the service puts its code in the field `code`, not in `error.code`. "Open the mapping" goes to MAP/operation. No mapping page has a setting for that field, and MAP/errors is a read-only table. | The failed test cannot be repaired from any page drawn. | A setting "Field of the error code" on MAP/errors, an editing state of one row, and the link straight to it. |
| D05-N-004 | P1 | D05-MANIFEST | rollback | 1280 en: the dialog has four rows (version 4, serial number, waiting operations, commands already sent). Nothing on write and nothing on the contract tests. WRITE/locked-tests says write needs passed tests on the published manifest. MANIFEST/blocked-mapping says of mapping or rolling back: "Either one publishes a new version. Until then no new issue is sent." | A developer publishes content that drops a required fact and writes start again, and no page says whether that content was tested. It also takes the number 5 of the existing draft without a word. | Rows "Write", "Contract tests" and "Your draft" in the dialog. If no test is needed, say so and why. |
| D05-N-005 | P1 | D05-POLICY-SIM | replay-report | "Open the full report" leads to `D16-SIMULATION/ready/1280_light_en.png`. Here: Fernhill Labs, Mara Lind, version 6 to 7, 150.00 EUR. There: Quay Forum, Idris Vale, version 3 to 4, "Order above 20.00 EUR", 28 Dec 2026. Only the counts agree. | The full report is the report of another organization, policy and day. K02 breaks here. | Draw the target with the facts of D05. |
| D05-N-006 | P1 | D05-POLICY-SIM | draft-copied | 1280 en offers Mara Lind, the author, "Open the approval of version 7" under "A separate approval of that exact revision, by a person other than its author". `D12-CONSENT/policy-activation/1280_light_en.png` then asks her to activate it: "What you approve", "After your approval: A second person confirms". D05-POLICY-PUBLISH/confirm says "You are the author and cannot approve it." | Three pages disagree on who may put a policy into force. | "Ask for activation" for the author on all three. "Approve" only for the second person. |
| D05-N-007 | P1 | D05-POLICY-PUBLISH | published | 1280 en: the lead says "Every new check in Test uses version 7". A row says "In force everywhere by 14:25 EET, in 15 min". | For 15 minutes some checks still use version 6. The largest sentence of the page says the opposite. | "Version 7 is published. It is in force everywhere by 14:25 EET." |
| D05-N-008 | P1 | D05-CONFIG-TRANSFER, D05-IMPORT | upload-failed | 1280 en: "The file is still chosen below" stands over the control "No file chosen". 320 ru has the same pair. IMPORT 1280 en: "The name and the chosen file are kept below" over "No file chosen". | The state that must show kept input shows it lost. | Show the file name and size beside the button, here and in a chosen state of import. |
| D05-N-009 | P1 | D05-CONFIG-TRANSFER | import-review, apply-confirm | The viewer is Mara Lind. The dialog says "4 members are added without access. Each can sign in only after the owner, Idris Vale, approves the list." The file has 5 members and only Idris Vale is already here. | She is one of the four without access, yet she is signed in and applies the import. | Draw the import as Idris Vale, or show Mara Lind as already a member here. |
| D05-N-010 | P1 | D05-MEMBERS | role-confirm | 1280 en: a developer becomes an operator. "Rights gained" lists three: re-read, resend, pause. D05-ROLES/matrix gives an operator four more that a developer lacks: see masked fields, cancel before sending, redeliver a revocation, export the audit log. | The administrator confirms without being told that the person will open masked fields and export the log. Close to P0: the list looks complete and is not. | Build both lists from the table of rights. |
| D05-N-011 | P1 | D05-CREDENTIALS, D05-MEMBERS | revoke-confirm, rotated-closed, revealed-closed, role-confirm, remove-confirm | "Revoke now" leads to CREDENTIALS/list, where CI pipeline is "Active" with a link "Revoke". A rotated and a new credential are not in the list. MEMBERS/list shows Tomas Reiniks as Developer after his role changed and after he was removed. | The page after a revocation says the credential works. Not P0, since the list is true alone and only the path is false. | Draw the list after each result, with a line on what was done, by whom and when. |
| D05-N-012 | P1 | D05-PRODUCTION | disable-confirm, checklist | "Switch Live off" leads to checklist: "Enable production. All four prerequisites hold", with "Review and enable". | The gravest act of the console ends on a page that does not say it happened. The rule that a stop is shown in three parts is broken. | "Live is off": by whom, when, what stopped, what is still finishing, what stays. |
| D05-N-013 | P1 | D05-MEMBERS, D05-CREDENTIALS | stale, offline | "Refresh before you change anything" and "nothing is sent until the connection returns" stand above live links "Change role", "Remove", "Rotate" and "Revoke". | A final act can be started from old data or with no connection. | Draw the links unavailable with the reason, as the row of Idris Vale does. |
| D05-N-014 | P1 | D05-MEMBERS | list, role-confirm | "Change role" goes straight to "Tomas Reiniks moves from developer to operator in Test". No page has a control to choose the role or the environment. | A role cannot be changed to anything but the one drawn. | A step to choose before the confirmation. |
| D05-N-015 | P1 | D05-ROLES | matrix | "Every right is listed once". Retention, Support access and Issuers are in the menu beside it and have no row. `services.manage` is "Administrator, developer, Test and Live", while the developer "Connects and tests services in Test". | Nobody can read who lets PactLatch support in. Two answers on whether a developer publishes a manifest in Live. | Add the rows. Write the scope once. |
| D05-N-016 | P1 | D05-SERVICES | admission | "Each is changed in its own place; this page shows where". For Hotel Linden, "Profiles" opens Quay Forum, "Service roles" opens Courier at Quay Forum in Live, and "Applications" opens the queue of the managed cloud under Sofia Marin. The row "An unknown publisher is reviewed by a person" does not agree with the rules it links to, where an unconfirmed publisher that writes gets extra consent. | The admission of Hotel Linden cannot be changed. Unsure which rule is true. If the rules page is, this row is false about access and is P0. | Pages for Hotel Linden, or say that the setting belongs to the organization. Take the sentence from the rules in force. |
| D05-N-017 | P1 | D05-SERVICES | compatibility | "Open the cleaned report" opens `D03-COMPATIBILITY/detail`: "Example CMS 6.7, plugin 2.1.0". It is none of the three services in the table. | The proof behind a row cannot be opened. | A link in each row that has a report. "No public report" for Stores desk. |
| D05-N-018 | P2 | D05-PRODUCTION | blocked, enabled | Blocked says "no other recipient is registered", and its link opens a list with three, one of them acknowledged at 14:08. "Open the tests" opens the tests of Stores desk, while the failing one is Linnet Air. Enabled, "Open Live" changes Idris Vale to Alex Morgan and says that approved actions have a real effect, a moment after "Write stays off for each service". | A false reason for the block and a link to the wrong service. | ERP alone in that story. The service named in the link. The same person in Live. |
| D05-N-019 | P2 | D05-PRODUCTION | disable-confirm, confirm | Nothing on receipts not yet delivered, revocations, waiting decisions or grants. Confirm does not say whether the event recipient and the signing key go to Live. | The owner cannot tell whether a revocation still goes out while Live is off. | Rows for these, as WRITE/disable-confirm has. |
| D05-N-020 | P2 | D05-WRITE | disable-confirm, locked-tests | "Disable write" ends on locked-tests, which says "Contract tests: Not passed yet". WRITE/enabled said "Passed". | After the owner turns write off, the next page gives a false reason and no record of who did it. | A state "Write is off, disabled by Idris Vale, date, time". |
| D05-N-021 | P2 | D05-WRITE | loading, error | The head reads "Write is locked" before the settings load and after they failed to load. | The page names a state it does not know. | Head "Write" until the settings are here. |
| D05-N-022 | P2 | D05-MAP | file, unknown-fields | MAP/file: "Converting either way loses nothing, including what the editor does not understand". The file shows only `x-warehouse-zone`. MAP/unknown-fields lists three such fields as kept. | The example disproves the promise. | Show all three fields in the file. |
| D05-N-023 | P2 | D05-TEST | readback-mismatch | "What it stored is not what was agreed", while the note says the wrong field was mapped, so the stored value was right. | The page blames the service for a fault of the mapping. | "The readback was read from the wrong field." |
| D05-N-024 | P2 | D05-MAP, D05-MANIFEST | diff, file, field-edit | MAP/diff says "Saved now: Not declared" for issue_equipment, while version 4 on MANIFEST/versions has it. `cost_centre`, edited on field-edit, is in neither diff nor file. | The change a person made is not in the comparison they confirm. | One fixture for the manifest across MAP and MANIFEST. |
| D05-N-025 | P2 | D05-AGENT-APPS | register, connect | The form holds two redirect URIs, connect shows one. The list already holds "Atlas desktop" before the form registers it. | What was registered is not what was entered, on the setting that decides where a sign-in returns. | Show both. Register an application that is not in the list. |
| D05-N-026 | P2 | D05-AGENT-APPS, D05-SUBSCRIPTIONS | list, suspended; list, unconfirmed | An active application does not open, and no page shows how one is suspended or where the reason is typed. No recipient can be edited, paused or removed. | A wrong address, a changed scope or a retired service cannot be handled. | A page per row with its actions, and the suspend step. |
| D05-N-027 | P2 | D05-MANIFEST | versions, compare | The row "Draft" is plain text, and compare has only "Back to versions". | The draft page, which holds "Publish as version 5", cannot be reached from the list. | Link the row. Add "Open the draft" on compare. |
| D05-N-028 | P2 | D05-POLICY-SIM, D05-POLICY-PUBLISH | draft-copied, confirm | Version 8 is the copied draft and also the number promised to "a rollback". "Edit the draft" does not say which of two drafts. | The number is promised twice and the copy has no visible use. | Name the version on the button. "The next free number" for the rollback. |
| D05-N-029 | P2 | D05-POLICY-SIM | result, transition, no-impact, replay-report | No time, person or period of the run. Only draft-copied has "simulated 29 Dec 2026, 13:08 EET". | A forecast that cannot be dated. K02 asks for period and time. | "Run 29 Dec 2026, 13:08 EET by Mara Lind" on all four. |
| D05-N-030 | P2 | D05-POLICY-SIM, D05-POLICY-EDIT | result, replay-report, compare | Five requests go to "Manual review, no approver named". Neither the form nor the comparison has that rule, and the row does not open. The new decision is the lightest text of its row, and the replay report does not mark changed rows. | A third of the changed decisions come from a rule nobody can see. | Name the rule in the form. Open the row. Mark "Changed". |
| D05-N-031 | P2 | D05-POLICY-SIM | stale, offline, reopen | "No access has changed" is gone, so is the stepper, and "Run the simulation" leaves without a reason. | The one sentence K02 needs on each page is lost. | Keep the notice. Draw the button unavailable with its reason. |
| D05-N-032 | P2 | D05-POLICY-SIM | transition, ready | "100 synthetic requests, none comes from a person", then "Agent: Masked", "Grant: Masked". | The page does not know whether its sample is invented or real. | Decide once. |
| D05-N-033 | P2 | D05-POLICY-EDIT | invalid, editing, compare | 320 ru: the field refuses «150,00» and asks for a point. The comparison on the same screen prints «150,00 EUR». | The page writes a comma and refuses a comma. | Accept both. |
| D05-N-034 | P2 | D05-POLICY-EDIT, D05-MAP | editing and four more, auth | 320 ru: chosen values of selects are cut («Агент передаёт своё поручение», «Токен Bearer в заголовке Autho»). | The rule being denied cannot be read on a phone. | A radio list, or a value that wraps. |
| D05-N-035 | P2 | D05-POLICIES, D05-POLICY-SIM, D05-MANIFEST, D05-AGENT-APPS, D05-AUDIT, D05-SUBSCRIPTIONS | partial, stale, offline, filtered | "The rest of this page is current", yet the page buttons are gone. On reopen they move under the table. AUDIT/filtered also turns its rows from links into plain text and drops the export. | A person who lacks one column loses every action, with no reason given. | Keep the buttons in place. Unavailable with a reason where they cannot work, as NOTIFY/stale does. |
| D05-N-036 | P2 | D05-POLICY-PUBLISH | second-review | "Approve and publish" acts with no confirmation. "Decline" asks no reason and has no result page. The five requests that go to manual review are not named. Unsure whether the confirmation was left out on purpose, since a rollback is possible. | The second person, the only guard, gets less than the author. | The outcome counts, a reason for declining, and a page after each choice. |
| D05-N-037 | P2 | D05-SIGNING-KEYS | active, rotation | "Plan a rotation" goes straight to a planned rotation: key created, date 15 Jan 2027. No date field and no question. The active page then names neither the plan nor its cancellation. | An act with a date is done by one press on a link. | A form with the date, and the plan on the active page. |
| D05-N-038 | P2 | D05-QUOTAS, D05-SIGNING-KEYS, D05-AUDIT, D05-SUBSCRIPTIONS | stale | "This is 47 minutes old" stands over "as of 14:10 EET", "checked 14:09 EET" and "Last ACK: Today, 14:08 EET". "Refresh before you change anything" stands on pages where nothing can be changed. | The notice contradicts the data under it. | Old values in the old copy. A sentence per screen. |
| D05-N-039 | P2 | D05-CONFIG-TRANSFER | imported | "The import is finished", with nothing on the four members who wait for the owner or on the audit log that is not here. | The move is called done while four of five people are locked out. | Two rows with links. |
| D05-N-040 | P2 | D05-CONFIG-TRANSFER | exported, import | "Go to import" on a cloud page opens a page that says "This is a self-hosted installation". The header is the same on both. | One press seems to move the person to another server. | Name the installation in the header or the head. |
| D05-N-041 | P2 | D05-CONFIG-TRANSFER | secrets-required | "Finish the import" is only ever drawn unavailable. No state has the secrets set. At 768 ru four of five references break inside the name. | The last step cannot be seen working. | A state with 5 of 5 set. No break inside a reference. |
| D05-N-042 | P2 | D05-AUDIT, D05-TEST, D05-SUBSCRIPTIONS | denied-attempts, last-unit, readback-mismatch, test-failed | No control of any state leads to these four. | Drawn answers that no path reaches. | A saved view "Refused requests". The other outcome of the test among the simulated next steps. |
| D05-N-043 | P2 | D05-SUBSCRIPTIONS | add, list | The form adds "Ops hook", which the list has "Since 3 Nov 2026". Saving returns to the same three recipients. | The path shows no result. | A new recipient, and a list that shows it. |
| D05-N-044 | P2 | D05-SUBSCRIPTIONS, D05-NOTIFY | list, rules, status | The list sends incidents to Team chat only. The rules send them to Ops hook. | Two answers to who is told of an incident. | One source for the events of a recipient. |
| D05-N-045 | P2 | D05-NOTIFY | rules, reopen, saved | The row "A receipt was not delivered" says Email "No". The form under it opens with "Yes". After saving "Before No, Now Yes" the rules page still says "No". Reopen calls this "the saved state". | A person who presses Save changes a rule without touching it, and cannot see that it was saved. | Open the form with the saved value. A rules page after saving. |
| D05-N-046 | P2 | D05-SUBSCRIPTIONS | isolated, retest-ok, resumed | Three answers to where the events of ERP wait. "Resume delivery" acts at once with no count of what will be sent. Resumed promises "each once", while the PRD (5.4, item 7) says at least once. | The operator releases a backlog of unknown size, and a developer will not guard against repeats. | The count and the oldest time by the button. "The same event may arrive more than once". |
| D05-N-047 | P2 | D05-NOTIFY | status | 212 rows, "Next 6", no filter. A bounced email says "Check the address in the account settings" with no link. | A failed notice of today is found by paging. | A filter "Not delivered" and a link to the member. |
| D05-N-048 | P2 | D05-MANIFEST, D05-WRITE, D05-CONFIG-TRANSFER, D05-POLICY-PUBLISH, D05-SIGNING-KEYS, D05-TEST, D05-MEMBERS, D05-CREDENTIALS, D05-PRODUCTION | every dialog at 320 and 390 | The phone sheet has one rule at its top and no other edge. The rule cuts a line of the page behind, and faded letters stand in the left gutter. MANIFEST/rollback 320 ru, WRITE/disable-confirm 320 ru, CONFIG-TRANSFER/apply-confirm 320 ru, SIGNING-KEYS/rotation-cancel 320 ru. | Q-022 named three screens. The fault is in the sheet itself and is on every final confirmation. | An opaque panel edge to edge with all its edges. |
| D05-N-049 | P2 | most screens of the group | draft, locked-tests, register, editing, running, result, list, import and others | "Demonstration data: every number here is made up and measures nothing" and "Simulation. What the system does next:" stand in the product page. | Notes on the mock-up read as product text (the kind of Q-017). On POLICY-SIM "Simulation" is also the name of a step. | One marked strip outside the product frame. |
| D05-N-050 | P3 | D05-TEST | running, ack-pending, sandbox-unreachable | "12 of 12 passed" is followed by the next step "A contract test failed". No "Cancel" on running. No time of the next try on ack-pending. The alert head of sandbox-unreachable is good news, "Nothing was written". | Small breaks of sense. | As named. |
| D05-N-051 | P3 | D05-SIGNING-KEYS, D05-QUOTAS | archived, near-limit | The lead "Keys that no longer sign" stands over a first row "Signs now". A quota per minute is "told once, at 70%, at 14:09". | Reads as an error. | Drop the row. Say what "once" means. |
| D05-N-052 | P3 | D05-POLICY-SIM, D05-TEST | failed, running | "No access has changed" wears the alert triangle while the bad news is body text. Running has no count, no "Cancel" and no word that one may leave. | Good news looks like a fault. | Head "The simulation stopped". |
| D05-N-053 | P3 | D05-AGENT-APPS, D05-WRITE, D05-MANIFEST | list, confirm, suspended, blocked-mapping | `app_atlas_desk`, `services.enable_write` and `issue_equipment` are in the body face here and in mono on the next page. | One kind of value in two faces. | Mono for every identifier. |
| D05-N-054 | P3 | D05-AUDIT | event, sensitive-view, partial, list | "See masked fields" is a text link beside an outline "Back". The open fields stand under "These fields stay hidden". Partial leaves a name in the column "What". The Period select is cut at 1280. | Small slips. | As named. |
| D05-N-055 | P3 | D05-CONFIG-TRANSFER | import-review, exported | The button that opens the dialog and the final one have the same words and look. No "Choose another file". 320 ru has "48 KB" and «48 КБ» on one page. | The opener looks like the act. | "Review and apply". One unit. |
| D05-N-056 | P3 | D05-SUBSCRIPTIONS | test-ok, retest-ok, test-failed, list | One test event stands for two recipients and three results at 14:10. One state has three names, one of them `sent_unconfirmed`. | A reader looks for a difference that is not there. | An event per test. One name. |
| D05-N-057 | P3 | D05-MANIFEST, D05-WRITE | rollback, confirm, publish-confirm | The pages under the dialogs are never drawn alone. Publish opens over the list, though its button is on the draft. | Two pages cannot be reviewed. | Draw them as states. |
| D05-N-058 | P3 | D05-POLICIES, D05-MANIFEST, D05-AUDIT | partial | "The names … did not load and is marked where it belongs." | Grammar. | "are marked where they belong". |
| D05-N-059 | P2 | D05-SERVICES | health-limited, list | Write is "On" for Stores desk while the page says its action is paused. No "Check again" and no time of the next check. The list has one "Agent admission" that opens Hotel Linden only. | Two answers to one question, and nothing to do. | "On, paused now". An action. An admission link in each row. |
| D05-N-060 | P2 | D05-SERVICES, D05-ACTIONS | compatibility, capability-removed | The test of Hotel Linden is of 3 Nov 2026. Its write was removed from the declaration on 9 Dec 2026. Unsure, since no page dates manifest version 2. | The proof may be older than the change it covers. | Date the test after the change, or name the version that was run. |
| D05-N-061 | P2 | D05-CONNECT, D05-IMPORT | offline, stale | CONNECT: "This is the copy loaded before the connection was lost" with no copy, and the three ways are gone. IMPORT: "This is 47 minutes old" over an empty form. | Untrue sentences. The lead asks for a choice that is not there. | Keep the choices, unavailable, with the reason. No age for a form. |
| D05-N-062 | P2 | D05-IMPORT, D05-ACTIONS | upload, too-large, list | The new connection is filled with "Stores desk", which is already connected with write on. Nothing leads to too-large. Every action in the list has one target, the page of issue_equipment (seen in the inventory, not in a frame). | A reader cannot tell a new service from a new version. | A new service in the form. A transition from upload. Link only what is drawn. |
| D05-N-063 | P2 | D05-CREDENTIALS, D05-MEMBERS | live-locked, last-owner | Live-locked tells a developer "Ask Idris Vale to enable Live. After that a live credential is created on this page". The table of rights gives a developer credentials in Test only. Last-owner tells an administrator to "Give the owner role to another member first", which only an owner may do. | Advice the reader cannot follow. | Name who can do it. |
| D05-N-064 | P2 | D05-MEMBERS | invited, list | A sent invitation is in no list and cannot be withdrawn. | A wrong address stays open for seven days. | Open invitations with "Withdraw". |
| D05-N-065 | P2 | D05-CREDENTIALS | list, rotated, reveal-once | The form sets an expiry of 90 days, and neither the list nor the rotated credential shows it. At 320 ru the box with the secret hides its last three characters with no sign that it scrolls. | A pipeline stops without warning. On a phone the secret looks whole and is not. | A column "Expires". Let the secret wrap. |
| D05-N-066 | P2 | D05-ROLES, D05-SERVICES | matrix, role, admission | The matrix is 10,577 px tall at 320 ru, about 13 screens, with «приостанавливат / ь». Role leaves out rights that the matrix gives an administrator. Admission breaks «подтверждённог / о». | Hard to read on a phone, broken words, and two pages that disagree. | Pick a role first. Build role from the matrix. The value under its label. |
| D05-N-067 | P2 | D05-CREDENTIALS, D05-MEMBERS | live-locked, invite-expired, last-owner | No control leads to these three. | Pages nobody reaches. | A link from the row or the note. |
| D05-N-068 | P3 | D05-ACTIONS, D05-CREDENTIALS, D05-MEMBERS | list, version, deactivated | Action names and credentials are in the body face in the lists and in mono on their pages. Version states eight facts and repeats them as YAML. Deactivated says "Since 13:23 EET", while the role was suspended at 13:24. | Small slips. | As named. |

#### Paths

| Path | Result | Where |
|---|---|---|
| Feature K02, D05 part | Breaks | Holds from D05-POLICY-EDIT/editing to D05-POLICY-SIM/ready, running, result and transition. Breaks at D05-POLICY-SIM/draft-copied to D12-CONSENT/policy-activation (N-006, version 8 vanishes) and at D05-POLICY-SIM/replay-report to D16-SIMULATION/ready (N-005). |
| J06, D05 step | Breaks | D13-CONNECTIONS/difference to D05-ROLES/same-decision. The first is the personal account of Alex Morgan and the agent Atlas, with controls "Open the comparison" and "All connections". The second is Mara Lind in Fernhill Labs, and its only control is "Back to roles". No control joins them, and Courier, the agent of the story, is on neither. The step before, D12-GRANT/orphaned to D13-CONNECTIONS/difference, changes person and agent too. |
| H5, D05 step | Breaks | D12-GRANT/project-scope to D05-ROLES/same-decision has a control, "Who may decide in the organization". It opens a page about one refused purchase in Test, not about who may decide for Courier in Live. D05-ROLES/same-decision to D13-CONNECTIONS/by-site has no control and changes the person and the account. |
| R4, D05 step | Holds as an example, breaks as a path | D05-TEST/last-unit shows the last item sold to one request and refused to the other. No control leads in, from D11-SERVICE-ROLE/assigned or from any state. D05-TEST/last-unit to D01-RESULT/sold-out moves from a laptop of Fernhill Labs to a flight of Alex Morgan. |

Facts that disagree between the frames of the paths: Courier is answered for by Mara Lind on D11-SERVICE-ROLE/assigned, and by Tomas Reiniks until 13:24 on D15-ORG-AGENTS/orphaned. Courier may "Read the archive" and "Write drafts" on D12-GRANT/orphaned, and "Read" and "Book flights at Linnet Air" on D15-ORG-AGENTS/orphaned.

#### Coverage

- The inventory of the commit has 323 states in 23 screens. 26 are marked not applicable and have no frame. 297 have frames.
- 1280 light English: all 297 opened, by me or by one of six helpers. States not opened at all: none.
- 320 light Russian: 244 of 297 opened, many on contact sheets, the tallest in pieces.
- 320 light Russian not opened, 53: `loading` and `forbidden` of all 23 screens, D05-POLICY-PUBLISH/stale, offline and error, D05-QUOTAS/offline, reopen and error, D05-SIGNING-KEYS/error.
- 1280 dark English: about 60 frames. 390 light Latvian: about 47 frames. 320 light English and 768 light Russian: only single frames, and the width of all of them was measured.
- I looked myself at the frames behind every P1. Two exceptions: AUDIT/list and reopen at 320 lv have no frame in the set, so the width comes from the list of the run, and in N-011 and N-016 where a control leads comes from the inventory.
- Not judged: keyboard order, a screen reader, dialogs without script, open lists of selects, contrast by measurement. Russian and Latvian were read by someone who is not a native editor.
- The working tree of the repository has moved on since the commit and names new states (for example QUOTAS/at-70, CREDENTIALS/revoke-not-sent, MAP/error-edit). No frame of them exists in this run, so they are not judged.

#### Good

- The partial states are right: "Did not load" stands in the cell, and no old value is drawn beside it.
- Error pages name the request, carry their own trace ID and give "Retry" as the main button.
- The dialogs of the desktop follow one pattern in both themes: consequences as rows, an ink button, the focus on the refusal, and a refusal that names what is kept.
- POLICY-EDIT/compare says what changed in one sentence, with two named values and no strike.
- QUOTAS has the three thresholds with ticks and something to do at each.
- AUDIT/reason and sensitive-view: what opens, who reads the reason, and the entry number of the person's own view.
- CONFIG-TRANSFER/secrets-required turned a dead end into a list of work.
- WRITE/unsupported and SIGNING-KEYS/kms-unavailable explain what works, what waits and why.
- The dark theme holds in every dark frame opened.
- CREDENTIALS shows a secret once, on creation and on rotation, and never again. The dialog of revocation names the two clients that will stop.
- ACTIONS/capability-removed says what was removed, why, what still works and what brings it back.
- PRODUCTION/forbidden and WRITE/forbidden name the right, the person who has it and what the reader can do.

<a id="d06"></a>

### D06 Operations, support and cloud: repeat audit

Frames: run 52884267552, commit 19ac4dd. Frame paths are relative to `run1/frames/`. `EN` means `1280_light_en.png`, `RU` means `320_light_ru.png`.

#### Verdict

D06 is not ready for the owner's approval yet, but it is close: most earlier findings are fixed in the frames and no new P0 was found. The worst three things are these. First, pages of one incident disagree about an outcome: `D06-INVESTIGATE/failed` calls "no effect" proven from a 13:50 reading that `D06-RECOVERY/discrepancies` says proves nothing, and `D06-ENVIRONMENT/rolled-back` says every effect is reconciled at 14:10 while the incident page still has one unknown operation. Second, the dispute packet (K04) carries other amounts and another request than the dispute it belongs to, and on the overdue revocation page the site names are printed over their states on a phone. Third, a public update that "cannot be recalled" is published with one press and no confirmation.

#### Earlier findings

Rows of the D06 section, then cross-group rows that name a D06 screen or "all", then the critique.

| ID | Was | Now | What the frame shows | Frame |
|---|---|---|---|---|
| A-111 | P1 | Fixed | "Resend the receipt" is dashed with "Unavailable while the recipient is isolated". `ready` is its own page, "The recipient is back in service" | D06-REDELIVER/detail/EN, D06-REDELIVER/ready/EN |
| A-080 | P1 | Fixed | "Overdue since 29 Dec 2026, 12:00:30 EET, 30 seconds after the revocation". The rule has its own row | D06-REVOCATIONS/overdue/EN |
| A-112 | P1 | Fixed | Lead, log and public text all say 1 operation is "still unknown and blocked". But see D06-N-002 | D06-ENVIRONMENT/incident/EN |
| A-081 | P1 | Fixed | A list of failed registrations with site, agent, issuer, reason and appeal, and an issuer filter | D06-REVOCATIONS/registrations/EN |
| A-113 | P1 | Fixed | "File with Linnet Air" is the primary action. File, filed, escalate and resolve are drawn. Gaps are in D06-N-013 | D06-DISPUTE/open/EN |
| A-114 | P2 | Fixed | "Acknowledged by 1 of 2" and "Sent, not acknowledged", both with the dashed ring | D06-OPERATION/overview/EN, D06-REDELIVER/not-ack/EN |
| A-115 | P2 | Fixed | "Open the delivery" is the primary button, and the recipient row has "Open this delivery" | D06-OPERATION/overview/EN |
| A-116 | P2 | Partly | `stale` keeps "Outcome not known yet", and `failed` has the refund's own four facts. `completed` still mixes: refund page op_1d6e3f9d shows "Fact check: Differs from what was agreed", which is the booking's fact | D06-COMPENSATE/completed/EN |
| A-117 | P2 | Fixed | No link into the customer console: "from here it needs a time-limited support grant". Primary is "Write the public update" | D06-ENVIRONMENT/incident/EN |
| A-118 | P2 | Fixed | Queue and operation are drawn in the session, with banner, masked values and a disabled unmask with its reason | D06-SUPPORT-SESSION/operation/EN |
| A-119 | P2 | Fixed | Restricting opens a dialog with a reason field and the focus on the refusal | D06-CLOUD-ORG/restrict-confirm/EN |
| A-123 | P2 | Fixed | "Limited", since 28 Dec 2026, alert ring. "Isolated" has the alert ring on both pages | D06-COST/at-90/EN, D06-MONITOR/alert/EN |
| A-124 | P2 | Fixed | "Check at the site" at Hotel Linden. Paper Lantern: "Not possible while the site is offline" | D06-REVOCATIONS/overdue/EN |
| A-125 | P2 | Fixed | Switch, roll back, restore, pause, resume, suspend, delete and end access are ink buttons that open a dialog | D06-ENVIRONMENT/status/EN, D06-CONTROLS/running/EN |
| A-126 | P2 | Fixed | "Change a term" with form and result, a procedure per role and per alert, "Write to duty" | D06-RETENTION/term-saved/EN, D06-ENVIRONMENT/runbooks/EN |
| A-127 | P2 | Partly | First operation at 390 is near y=1195 (it was 1450) and the four selects are still open. The restored row is still named in words only | D06-QUEUE/all/390_light_lv, D06-QUEUE/reopen/EN |
| A-004 | P0 | Fixed | "Did not load" stands in the cells of the missing part, and totals and thresholds that depend on it are taken out. The lead is not (D06-N-015) | D06-COST/partial/EN, D06-ENVIRONMENT/partial/EN, D06-QUEUE/partial/EN |
| A-005 | P1 | Fixed | The D13 and D14 pages that D06 points at are drawn. The click itself cannot be seen in a frame | D14-PACKET/fields/EN |
| A-006 | P1 | Cannot tell from frames | Needs the run record and the owner's decision on the two files | none |
| A-008 | P1 | Partly | Not visible in frames. The inventory now has `right` and `focus`, but only on some D06 states | design/inventory.json |
| A-009 | P1 | Cannot tell from frames | Needs a recorded walk by keyboard, at 200% zoom and with a screen reader | none |
| A-010 | P1 | Partly | at-100 has "Raise the limit" and no-limit-set has a form. `SUPPORT-CASE/received` and `COMPENSATE/running` offer only prototype links | D06-COST/at-100/EN, D06-SUPPORT-CASE/received/EN |
| A-011 | P1 | Partly | Most D06 forms have a "Not sent" state that keeps the input and shows a trace ID. Escalate, resolve, set a hold, write to duty and set the first limit have none | D06-CONTROLS/pause-not-sent/EN |
| A-012 | P2 | Partly | operations.cancel, operations.read_sensitive and revocations.redeliver are now named on pages. `DISPUTE/resolve` names no right | D06-OPERATION/cancel-confirm/EN |
| A-013 | P2 | Fixed | "Whom to ask" and a shortened address such as `/org/…/…/ops` | D06-QUEUE/forbidden/EN |
| A-014 | P2 | Partly | OPERATION/stale, CONTROLS/stale and SUPPORT-SESSION are written for their page. The rest share one text; a read-only list says "Refresh before you change anything", and no offline page gives the time of its copy | D06-OPERATION/stale/EN, D06-MONITOR/stale/EN |
| A-015 | P2 | Partly | SEARCH and COST keep a shape. RECONCILE, INVESTIGATE, CLOUD-ORG and MONITOR are a caption and dashed lines, with no four-fact strip or panels | D06-SEARCH/loading/EN, D06-MONITOR/loading/EN |
| A-016 | P2 | Fixed | The request is named, each page has its own trace ID, Retry is the primary button | D06-EXPORT/error/EN |
| A-017 | P2 | Cannot tell from frames | Needs a run with scripts off | none |
| A-018 | P2 | Fixed | "Light Dark", the one in force underlined | D06-QUEUE/all/1280_dark_en |
| A-019 | P2 | Fixed | The sections are closed at 320 and 390 | D06-QUEUE/all/RU |
| A-020 | P2 | Partly | op_1d6e3f9c is whole. `req_LA- / 88241` splits in `file` at 1280 EN | D06-DISPUTE/file/EN |
| A-022 | P2 | Fixed | Two named digests, the returned one heavier. "Support can read" beside "Support never gets". No strike | D06-REDELIVER/conflict/EN, D06-SUPPORT-ACCESS/active/EN |
| A-023 | P2 | Partly | MONITOR now has one date and 2 receipts. New clock breaks are in D06-N-009 to D06-N-011 | D06-MONITOR/alert/EN |
| A-025 | P1 | Fixed | RU «Получена», LV "Saņemta" | D06-QUEUE/all/RU, D06-QUEUE/all/390_light_lv |
| A-026 | P2 | Fixed | On D06: «Эмитент» only, amounts with a comma («7,00 EUR») | D06-COMPENSATE/eligible/RU |
| A-028 | P3 | Not fixed | First screens over 80 words remain: REVOCATIONS/overdue about 88, REDELIVER/detail and SUPPORT-SESSION/active about 130 | D06-SUPPORT-SESSION/active/EN |
| Q-006 | P2 | Partly | MONITOR and REVOCATIONS are consistent. "INC-2026-014, SEV1" still wears an alert ring, and "30 days" and "500.00 EUR" wear a lit ring as labels | D06-ENVIRONMENT/status/EN, D06-RETENTION/term-saved/EN |
| Q-011 | P2 | Fixed | The outcome is the head: "Compensation not confirmed", "Compensation confirmed" | D06-COMPENSATE/failed/EN |
| Q-012 | P2 | Partly | Every case is a link now. The packet is still a table with a second form of six Send or Leave out pairs under it | D06-SUPPORT-CASE/diagnostics/EN |
| Q-013 | P2 | Partly | The queue lost its self-crumb. "Retention / Retention and deletion" remains, and so does "Clear the filter" with nothing set | D06-RETENTION/policies/EN, D06-CLOUD-ORGS/list/EN |
| Q-016 | P2 | Fixed | "1,284 operations in Test, newest first." | D06-QUEUE/all/EN |
| Q-019 | P2 | Fixed | Dates have year and zone, for example "checked 29 Dec 2026, 14:09 EET" | D06-OPERATION/needs-attention/EN |
| Q-020 | P2 | Partly | RECONCILE is reworded ("neither a refusal nor a booking"). "Notices in the cabinet" remains on another page | D06-RECONCILE/source-unavailable/EN, D06-ENVIRONMENT/provider-failing/EN |
| Q-023 | P2 | Partly | The caption now names the marks. The bar is still about 90 px wide and its ticks have no labels | D06-COST/overview/EN |
| Q-032 | P2 | Partly | The four-cell strip leads. The page is still about 470 words and 2,800 px | D06-ENVIRONMENT/incident/EN |
| Q-033 | P2 | Not fixed | 5 of 10 rows carry the accent ring and accent text | D06-QUEUE/all/EN |
| Q-048 | P3 | Fixed | "Only the operator of the installation can pause it", and a list to pick from | D06-CONTROLS/pause-scope/EN |
| Q-049 | P3 | Cannot tell from frames | There is no 320 LV frame in this run. In 320 RU «4 мин 10 с» stays together | D06-ENVIRONMENT/status/RU |
| Q-064 | P3 | Fixed | The saved filter is a text link; "Search by ID" is the only button | D06-QUEUE/all/EN |

Count: 50 rows. Fixed 28, Partly 16, Not fixed 2, Worse 0, Cannot tell from frames 4.

#### New findings

| ID | Priority | Screen | State | Evidence (frame, what it shows) | Effect | Fix |
|---|---|---|---|---|---|---|
| D06-N-001 | P1 | D06-INVESTIGATE | failed, committed | `failed/EN`: a reading "made at 13:50 EET shows no issue … and the stock unchanged. The operation failed, and that is proven." `D06-RECOVERY/discrepancies/EN`, same 13:50 comparison: stock "One unit lower", "These two facts do not establish the outcome." `facts-requested/EN`: the owner was asked at 14:10 | One reading proves "no effect" on one page and nothing on another. The evidence is older than the question | Date both answers after 14:10, use a new reading, and mark the branch as `RECOVERY/reconciled` does |
| D06-N-002 | P1 | D06-ENVIRONMENT | rolled-back | `rolled-back/EN`, 14:10: "Accepted effects: Reconciled", "Each accepted operation was read back from its source". `incident/EN` at 14:10: 1 operation unknown and blocked | An unknown outcome is shown as settled | "Reconciled except 1 operation, still unknown" |
| D06-N-003 | P1 | D06-REVOCATIONS | overdue | `overdue/RU`: "Quay Forum", "Hotel Linden" and "Paper Lantern" are printed over their states. The helper notes also have it at 320 EN, 390 LV and 768 RU for Quay Forum | The state of a revocation cannot be read on a phone | Stack the name above the state on a narrow screen |
| D06-N-004 | P1 | D06-DISPUTE | packet-requested | Packet pkt_6r1y4b for op_1d6e3f9c: 174.00 against 181.00 EUR. `D14-PACKET/fields/EN`, the same pkt_6r1y4b: 199.00 then 206.00, charge 213.00 EUR, req_LA-88213 | K04 shows evidence of another deal | One fixture for the packet and the dispute |
| D06-N-005 | P1 | D06-CLOUD-ORG | deleted | `deleted/EN`: "its data are gone from this cloud" and "Data and members: Deleted", then "Backups: The copies that still hold it expire within 30 days" | A deletion is told as complete while copies exist | Say "removed from the working database; backups expire by …", as RETENTION/deleted does |
| D06-N-006 | P1 | D06-ENVIRONMENT | public-update | `public-update/EN`: it is "published at once, to anyone, and cannot be recalled", and the button is accent with no dialog. The text box hides the end of the text | A final public act is one press, on text not fully visible | Ink button, a confirmation with the full text, a taller box |
| D06-N-007 | P2 | D06-ENVIRONMENT | incident, public-update-sent | The operator log has public updates at 13:05, 13:35 and 14:05. `D02-STATUS/incident/EN` has entries at 12:40, 12:43, 13:58 and 14:05. After publishing at 14:10, the link leads to a page with 14:05 and "Next update by 14:35" | The public log is not the one the operator wrote | One list of updates for both, and a status state after 14:10 |
| D06-N-008 | P2 | D06-ENVIRONMENT | incident | "Delivery of receipts: Works" here, "Delivery: Failing" on `D02-STATUS/incident/EN` | Two answers to one question | Call the public check "Email delivery" |
| D06-N-009 | P2 | D06-COMPENSATE | completed, failed | The refund is requested at 14:10 (`awaiting-authority/EN`) and is read at 14:09 | The result comes before the request | Move the reading later |
| D06-N-010 | P2 | D06-SUPPORT-CASE | resolved | Support says at 14:05 "the receipt was resent". REDELIVER acknowledges at 14:10; QUEUE still lists it | The case is resolved before the fact | Resolve after 14:10 |
| D06-N-011 | P2 | D06-REVOCATIONS | recovered, overdue | The late event of revision 11 is at 12:50 here and 12:09 on `D13-REVOCATION/late-old-revision/EN`. Hotel Linden is "not applied" here and verified at 12:06 on `summary-2-of-3/EN` | Owner and operator see different histories | One clock, or mark the branch |
| D06-N-012 | P2 | D06-REVOCATIONS | queue, overdue | Only site confirmations are shown. What stopped at PactLatch and what was already sent are absent; D13 shows them | One of three required parts of a revocation | Add the two lines |
| D06-N-013 | P2 | D06-DISPUTE | filed, awaiting-source, escalated, resolve, resolved | From filed and awaiting-source an outcome cannot be recorded, and from escalated only through a "Simulation" link. "Close the dispute" is one accent press. `resolved` still says "Differs from what was agreed" though the bag was added | A dispute cannot be ended by its page, or is ended without a question | "Record the answer" on each; a confirmation; the fact as it is now |
| D06-N-014 | P2 | D06-OPERATION | overview | "Open the delivery … to send the same receipt again", but the delivery page says it cannot be resent while isolated | The first action promises what the next page refuses | "Open the delivery to see why it is held" |
| D06-N-015 | P2 | D06-COST | partial | The lead says "nothing is limited yet" while the 90% and 100% rows "Did not load". A second notice repeats the first | A claim the page cannot make | Drop the claim and the second notice |
| D06-N-016 | P2 | D06-RECOVERY | reconciling, runbook, discrepancies | Step 1 "Balances: Matched", then "Balances: 1 discrepancy". Runbook: resume writes "Only when no discrepancy is left"; `CONTROLS/resume-confirm/EN` resumes with 1 unknown. A done operation has "Sending again: Released" | The recovery story contradicts itself, and "Released" reads as may be sent twice | Leave balances open until read; one rule for resuming; "Not needed" for done |
| D06-N-017 | P2 | D06-SEARCH | several | 10482 is Hotel Linden's own request number for op_2b7d4e1f. `D06-OPERATION/in-review/EN` says "Request to Hotel Linden: Not sent" | A number for a request that was never made | Use another operation |
| D06-N-018 | P2 | D06-EXPORT, D06-CLOUD-ORG | ready, export-ready | exp_4w7z2k is the export of Fernhill Labs (link until 13:55) and of Saltmarsh Outfitters (until 14:10) | One ID, two organizations | A second ID |
| D06-N-019 | P2 | D06-EXPORT | scope-limited | The file exists, but there is no download. "You asked for everything" is not an option of the form | A result that cannot be taken | Add "Download the file" |
| D06-N-020 | P2 | D06-RETENTION | subject-delete-confirm, subject-deleted, cleanup-report | The dialog does not mention backups. The result says the name is linked to no record, then that backups last to 28 Jan 2027. Its report shows 212 operations, not 1 | Consent without a key consequence, and the wrong report | Add the backups row; a report for the subject |
| D06-N-021 | P2 | D06-RETENTION | legal-hold | "Lifted by: An owner or an administrator, with a reason", with no action | A hold cannot be lifted | Add "Lift the hold" with its dialog |
| D06-N-022 | P2 | D06-SUPPORT-CASE | received, closed, resolved, reopened, support-view | `received` has no action. `closed` offers only deletion. `reopened` quotes a message nobody could write. "The customer … can end the access" has no control on the customer pages | Dead ends and a promised control | "Your cases" on each; a text box to reopen; "End access to the packet" |
| D06-N-023 | P2 | D06-COMPENSATE | running | Four dashed lines and prototype links, with no four facts, time or button | A person with a refund on its way learns nothing | Draw the strip, the send time and "Back to the operation" |
| D06-N-024 | P2 | D06-ENVIRONMENT, D06-SUPPORT-CASE, D06-SUPPORT-SESSION, D06-REVOCATIONS | backups, incident, support-view, active, reopen, queue, appeal-linked | Wider than the window at 320 RU: 388, 324, 400, 352, 352 and 329 px (appeal-linked). `D06-SUPPORT-SESSION/queue` is 776 at 768 RU. Long buttons do not wrap and text is cut | Sideways scroll and cut text | Let buttons wrap; a width check in CI |
| D06-N-025 | P2 | D06-ENVIRONMENT | backups, restore-confirm | Backups are "Self-hosted" (Idris Vale), but the dialog quotes the window and 3 operations of the managed cloud | Two installations in one task | One installation per path |
| D06-N-026 | P2 | D06-CLOUD-ORG | abuse-report, restricted, limit, update, delete-confirm | "Dismiss" records "not confirmed" though the log confirms the number, in one press. "The publisher" has no name. A saved limit has no result page. Delete asks no reason | A decision without object, reason or trace | Name the publisher; "Close, no limit needed" with a reason; a result page |
| D06-N-027 | P2 | D06-MONITOR | ack-age | The primary is "See undelivered receipts" while the page says "Undelivered receipts: 0" | The action leads to a list without the item | Link the waiting receipts |
| D06-N-028 | P2 | D06-REDELIVER | endpoint-down, retry-wait | "Back to the delivery" returns to `detail`, isolated since 28 Dec, though the recipient is in service since 14:05. `retry-wait` has no way in | The story goes back | Return to `ready`; add the transition |
| D06-N-029 | P2 | D06-SUPPORT-ACCESS, D06-SUPPORT-SESSION | active, audit, queue | The scope is worded three ways. The audit has a refused unmask request that the session offers no way to make | The owner cannot compare grant and use | One scope list; one unmask rule |
| D06-N-030 | P2 | D06-CLOUD-ORGS | filtered | Organization names are plain text; in `list` they are links | A filtered result cannot be opened | Keep the links |
| D06-N-031 | P2 | D06-ENVIRONMENT | incident, public-update | "Of the operations confirmed in the window … 1 operation is still unknown". That operation was "Sent, no answer recorded" | Confirmed and unknown in one sentence, for the public | "Of the operations sent in the window" |
| D06-N-032 | P2 | D06-COST | at-90 | "Change the limit" is a text link under about 2,700 px of tables. at-100 has it on top | The action is hidden when it is most useful | Put it under the lead |
| D06-N-033 | P3 | D06-OPERATION | needs-attention, item, new-version | One refund is "Outcome not known yet" and "Not confirmed" with two rings. "See the difference" stands where facts match. "Old attempt: Stays closed" for an open operation | Words disagree | One state word; rename; "Is closed by this" |
| D06-N-034 | P3 | several | stale, offline, partial | Actions vanish with no reason. SEARCH shows the disabled button with "Refresh first" | A person looks for a button that was there | Use the SEARCH pattern everywhere |
| D06-N-035 | P3 | D06-QUEUE, D06-DISPUTE, D06-CONTROLS, D06-RETENTION, D06-COST, D06-EXPORT, D06-SUPPORT-CASE | forms and filters | Prefilled values are cut in one-line fields at 320 RU; "Sent, not acknowledg" is cut at 1280 EN | The value cannot be checked | Taller fields, shorter options |
| D06-N-036 | P3 | D06-REDELIVER, D06-OPERATION, D06-MONITOR, D06-RETENTION, D06-ENVIRONMENT, D06-SUPPORT-CASE | 320 RU | Splits: "…example/eve / nts", «Анонимизируютс / я», «неподтверждённ / ым», "CASE- / 2048", "INC-2026- / 014" | Hard to read and copy | Break URLs at a slash; no break in tokens or words |
| D06-N-037 | P3 | all with a value and a note | SUPPORT-CASE, CLOUD-ORG, REVOCATIONS and others | Value and note run together: "Notice stored not applied", "ABR-0311 is open nothing is limited", "11:20 EET in 21 h 10 min" | Reads as one broken phrase | A line break or a comma |
| D06-N-038 | P3 | all | loading, error | RU «Загружаем: операция.», «Загрузить: операция» | A template shows through. I am not a native editor | «Загружаем операцию» |
| D06-N-039 | P3 | all dialogs | 320 RU | The sheet has only a top edge, and slivers of the faded page show at its side | Looks unfinished | Full width or a full border |
| D06-N-040 | P3 | all | partial | "Did not load" wears the alert ring, which means someone has to act; the dashed ring means not known | One ring, two meanings | Dashed ring |

#### Paths

| Path | Result |
|---|---|
| journey:J05 | Breaks at D13-REVOCATION/summary-2-of-3 to D06-REVOCATIONS/overdue: Hotel Linden is verified at 12:06, then "not applied" at 14:10. overdue to recovered holds: same agent, revision and count. The email D08-EMAIL-IDENTITY/revocation-progress and D12-GRANT/revoked-stored-only agree with D06 (1 of 3, Hotel Linden stored only) |
| journey:J07 | Breaks at D13-ACTIVITY/timeline to D06-OPERATION/pending-verification: the flight op_9f3k7c2a becomes op_5d2e9b7a, a Stores desk item |
| journey:R3 | Breaks at D06-REVOCATIONS/recovered to D13-REVOCATION/late-old-revision: 1 of 3 at 12:43 to 12:50, then 2 of 3 at 12:09 |
| journey:R4 | Breaks at D05-TEST/last-unit to D01-RESULT/sold-out (a laptop, then a flight), and again at D06-RECONCILE/match (op_4c8a1e6d, a third operation) |
| journey:R6 | Breaks at D14-APPEAL/recalculated to D06-RECOVERY/reconciled: an appeal of 30 Dec about visitor-17, then a database switch of 29 Dec. No backup restore is shown there |
| handoff:H4 | Breaks at D14-APPEAL/compose to D06-REVOCATIONS/appeal-linked: a hotel incident of 22 Dec, then a refused registration of Courier at Quay Forum |
| K01 in D06 | Holds inside D06: the check at the site is apart from the resend, and an unconfirmed access is never called ended. Breaks against D13 as in J05 |
| K04 in D06 | Breaks at D06-DISPUTE/packet-requested to D14-PACKET/fields: amounts, request and page owner differ (D06-N-004) |
| Incident against the public update | The substance holds: 1 operation unknown, mail delayed since 13:58. Breaks in the list of updates, the state after 14:10 and "Delivery" (D06-N-007, D06-N-008) |

#### Coverage

All 332 states of the 21 screens were opened at 1280 light EN. I read 170 of them myself: OPERATION, SEARCH, COMPENSATE, CONTROLS, RECOVERY, EXPORT, RETENTION, SUPPORT-CASE, COST and ENVIRONMENT. The other 162 were read by helpers of the earlier, interrupted review, and I used their notes: QUEUE, RECONCILE, REDELIVER, INVESTIGATE, DISPUTE, REVOCATIONS, MONITOR, SUPPORT-ACCESS, SUPPORT-SESSION, CLOUD-ORGS and CLOUD-ORG. I opened about 35 of these again, among them every state behind a P1.

Not opened, or opened in part:

- 320 RU: opened for the ten screens I read myself. For the other eleven it was opened by the helpers, and I did not check their list state by state.
- 1280 dark: a sample only. I saw COMPENSATE/eligible, CONTROLS/pause-confirm, RECOVERY/discrepancies, EXPORT/request, RETENTION/deleted, SUPPORT-CASE/thread, COST/at-90, SEARCH/several and REVOCATIONS/overdue, with no defect of the dark theme. The helpers saw samples of QUEUE, RECONCILE, REDELIVER, INVESTIGATE, DISPUTE, MONITOR, OPERATION, ENVIRONMENT, REVOCATIONS, SUPPORT and CLOUD. Every other state of these screens was not opened in dark.
- 390 LV: a sample only. I saw COMPENSATE/failed, CONTROLS/paused, RECOVERY/discrepancies, EXPORT/list, RETENTION/term-saved, SUPPORT-CASE/thread, COST/at-90, ENVIRONMENT/status and INVESTIGATE/failed. The rest was not opened by me.
- 320 EN and 768 RU: a few frames only.
- Width: the pixel width of every D06 frame in every variant was compared with its window. The seven that are wider are in D06-N-024.
- Links, focus order, screen readers, zoom and scripts off cannot be judged from frames. RU and LV wording was not judged by a native editor.
- No project check was built or run.
- The texts and numbers in the P1 rows come from the pictures, not from the source.

#### Good

- `D06-REVOCATIONS/overdue` at 1280: the rule, the facts per site, the check apart from the resend, "never as ended".
- The four-fact strip on OPERATION and RECONCILE. An unknown outcome stays unknown and cannot be sent again.
- Dialogs of final actions: consequences first, ink button, focus on the refusal, a line under each choice.
- `D06-DISPUTE/file`: what goes with it, what does not, and what does not close a dispute.
- "Not sent" pages keep the input, say nothing changed and give a trace ID.
- `D06-CONTROLS/stale` and `D06-OPERATION/stale` are written for their page.
- `D06-SUPPORT-CASE/thread` tells "Accepted by the mail server" from "Delivered to support", and consent is not preselected.
- Honest limits: COST, ENVIRONMENT, MONITOR and CLOUD-ORG are dense records of two to four tables; many state pages are one template with other words.

<a id="d07"></a>

### Repeat audit: D07, embedding and CMS

Reviewer d07. Evidence: frames of run 52884267552, commit 19ac4dd. Links between pages are taken from the inventory and the copy source of that commit, because a frame does not show where a link goes. I and my helpers are not native editors of Russian or Latvian.

#### Verdict

D07 is not ready for the owner's approval, though the mismatch page itself is now right and most earlier findings are answered. Three things are false about money or an outcome: a refused, unknown or differing order opens a receipt that says "Done" and "Facts match" (N-001), the WooCommerce mismatch links to a page that says "Charged: Nothing" about an order that was charged (N-002), and a site in Test says that nothing is charged while its results say "24.00 EUR was charged" (N-003). After these, the worst are the list and the journal that still show a revoked agent as active and a canceled order as done (N-004, N-005), and the revocation, role and compatibility pages of all ten hosts, which are cut on a phone (N-006).

#### Earlier findings

| ID | Was | Now | What the frame shows | Frame |
|---|---|---|---|---|
| A-002 | P0 | Partly | All ten hosts have an own mismatch page: "was written, so this is a stored fact and not a new offer", "Took effect: The order is placed, and 24.00 EUR was charged", "Open a dispute", "Cancel the order", "Accept the difference". No mismatch page says nothing was done. What is left is on WooCommerce only: the row "Next time, on the stored terms" links to `D07-EMBED-APPROVAL/changed`, which says "Order #1042 ... Terms changed, nothing done", "Charged: Nothing". The fix said never to route there. See N-002 | D07-WOO-OP/mismatch/1280_light_en.png, D07-EMBED-APPROVAL/changed/1280_light_en.png, D07-SHOPIFY-OP/mismatch/1280_light_en.png |
| A-004 | P0 | Fixed | "Last activity did not load and is marked where it belongs"; each cell of the column says "Did not load"; "Retry this part" | D07-PRESTA-AGENTS/partial/1280_light_en.png, D07-MAGENTO-AGENTS/partial/1280_light_en.png |
| A-006 | P1 | Cannot tell from frames | A rule about the CI run and the hashes of two files. Needs the run's records | none |
| A-007 | P1 | Worse | The two D07 screens it named fit now (Joomla OP, WHMCS moved). But 60 other D07 frames at 320 are wider than the window: 49 in Russian and 11 in English. See N-006 | D07-WP-AGENTS/compatibility/320_light_ru.png (382 px), D07-WHMCS-LIFE/moved/320_light_ru.png (320 px) |
| A-008 | P1 | Cannot tell from frames | About the fields of the inventory. Needs a check of the inventory, not of a frame | none |
| A-009 | P1 | Cannot tell from frames | Manual checks by keyboard, zoom and screen reader. Needs their record | none |
| A-010 | P1 | Fixed | The D07 dead ends have exits: `handoff` "Open Linnet Air", "Stay here"; `paid` "Read the ticket status again"; Shopify `oauth` "Continue to Shopify" | D07-EXT-CARRIER/handoff/1280_light_en.png, D07-SHOPIFY-SETUP/oauth/1280_light_en.png |
| A-011 | P1 | Fixed | `invalid` keeps the wrong address in the field and says why. `not-sent` keeps all values: "What you typed is kept below." It has no trace ID (N-022) | D07-WP-SETUP/invalid/1280_light_en.png, D07-WP-SETUP/not-sent/1280_light_en.png |
| A-013 | P2 | Partly | "Whom to ask: An administrator of this site", an address with no object in it, a way back. On the profiles the line above the title still names the service ("Pictora pictora.example") over "Nothing more is shown" | D07-WP-OP/forbidden/1280_light_en.png, D07-CMS-OP/forbidden/1280_light_en.png, D07-EXT-META/forbidden/1280_light_en.png |
| A-014 | P2 | Partly | OP, LOG offline and the embedded parts have their own sentences and "As of 29 Dec 2026, 14:02 EET". SETUP, LIFE, AGENTS and the profiles still share one sentence per kind. Offline on the hosts gives no time of the copy. Reopen says "nothing was sent twice" on pages that send nothing | D07-DRUPAL-LOG/offline/1280_light_en.png, D07-EMBED-APPROVAL/stale/1280_light_en.png, D07-WP-SETUP/reopen/1280_light_en.png |
| A-015 | P2 | Partly | The number and grouping of the lines differ by screen now, and the heights are close. They are still bare dotted rules with no table, form or button. The embedded approval shrinks to two rows of text: 875 px against 1,472 px loaded | D07-WP-OP/loading/1280_light_en.png, D07-EMBED-APPROVAL/loading/1280_light_en.png |
| A-016 | P2 | Fixed | A trace for each page (`trc_08b8509b`, `trc_516dad27`, `trc_05e38a67`), "Asked for: To load the operation panel", Retry as the main button | D07-WP-OP/error/1280_light_en.png, D07-EMBED-APPROVAL/error/1280_light_en.png |
| A-017 | P2 | Cannot tell from frames | Needs a run without script | none |
| A-018 | P2 | Fixed | The control is "Light / Dark" with the current one underlined | D07-WP-AGENTS/list/1280_light_en.png, D07-EMBED-RECEIPT/full/1280_dark_en.png |
| A-022 | P2 | Fixed | No struck text. "4.50 EUR" in grey, "6.00 EUR" heavier in the accent | D07-WOO-OP/mismatch/1280_light_en.png, D07-WP-AGENTS/role-changed/1280_light_en.png |
| A-023 | P2 | Partly | `network` now counts three members, and the log names three. The clock does not hold across screens: see N-012 | D07-WP-SETUP/network/1280_light_en.png, D07-WP-LOG/entries/1280_light_en.png |
| A-024 | P1 | Fixed | «Отказаться», «Отказаться в PactLatch», «Если откажетесь» | D07-EMBED-APPROVAL/framed/320_light_ru.png |
| A-025 | P1 | Fixed | «Доставка квитанции: Получена»; Latvian "Kvīts piegāde: Saņemta" | D07-EMBED-RECEIPT/full/320_light_ru.png, D07-EMBED-RECEIPT/full/390_light_lv.png |
| A-028 | P3 | Cannot tell from frames | Notes of the Hallmark check. Needs its new output | none |
| A-101 | P1 | Fixed | Received, applied not verified, overdue, conflict and verified each have a page with revision, times and "The owner sees". The way back to the list breaks the story (N-004) | D07-WP-AGENTS/revocation-received, revocation-unverified, revocation-overdue, revocation-conflict, revocation-applied (1280_light_en.png) |
| A-106 | P2 | Fixed | "Limit to L2 Access", "Check again", "Submit a result for this version" | D07-WP-AGENTS/compatibility/1280_light_en.png, D07-WHMCS-AGENTS/compatibility/1280_light_en.png |
| A-107 | P2 | Partly | "Narrow the role", "Ask the owner to review", and the page after each. At 320 in Russian the page is 368 px wide and the second button is cut: «Попросить владельца пересмотре» | D07-WP-AGENTS/role-changed/1280_light_en.png, D07-WP-AGENTS/role-changed/320_light_ru.png |
| A-128 | P1 | Partly | Each host has its own menu words, its own place (side or top), its own tab names and one own fact in the head. "Menus are not drawn" is gone. The menu is still a list of words in PactLatch type, no admin is recognizable, and `in-admin` describes notices and tables that no page follows. See N-008 | D07-DRUPAL-LOG/entries/1280_light_en.png, D07-MAGENTO-OP/committed/1280_light_en.png, D07-WP-SETUP/in-admin/1280_light_en.png |
| A-129 | P1 | Fixed | Inside the box: "Not current", "As of 29 Dec 2026, 14:02 EET", "Time left: Not shown: it may be wrong", only "Refresh" | D07-EMBED-APPROVAL/stale/1280_light_en.png, D07-EMBED-APPROVAL/offline/1280_light_en.png |
| A-130 | P1 | Fixed | Loading, error, forbidden and reopen stay in the marked box, and the page's own heading stays | D07-EMBED-APPROVAL/error/1280_light_en.png, D07-EMBED-AGENT/forbidden/1280_light_en.png |
| A-131 | P1 | Fixed | "Waiting for the owner's decision", "Nobody at Quay Forum shop can make it", outline "See what is waiting". The same on WHMCS renewal | D07-WOO-OP/awaiting/1280_light_en.png, D07-WHMCS-OP/renewal/1280_light_en.png |
| A-133 | P1 | Fixed | Approve, Refuse with a reason, Back. `blocked`: "Blocked by quay-admin", "Who can lift it", "Lift the block" | D07-WP-AGENTS/moderation/1280_light_en.png, D07-WP-AGENTS/blocked/1280_light_en.png |
| A-134 | P1 | Fixed | `handoff`: "Not started", "Open Linnet Air", "Stay here". `ticket-overdue`: "You hold no ticket", "Open a dispute", "Read the ticket status again" | D07-EXT-CARRIER/handoff/1280_light_en.png, D07-EXT-CARRIER/ticket-overdue/1280_light_en.png |
| A-135 | P1 | Fixed | "Continue to Shopify", and the granted, denied and interrupted pages. The lead still says "which is not drawn here" (Q-017) | D07-SHOPIFY-SETUP/oauth/1280_light_en.png |
| A-136 | P1 | Fixed | "Export first" in the dialog, "Erase the history" on the page after, an ink confirmation with the focus on "Keep the history", and the page after it | D07-WP-LIFE/uninstall-confirm/1280_light_en.png, D07-WP-LIFE/erase-confirm/1280_light_en.png |
| A-137 | P2 | Partly | `committed`, `mismatch` and `invoice` print the value in both columns. The same defect stays on the "changed" pages, where equal values float once between "Agreed" and "Now" | D07-WOO-OP/committed/1280_light_en.png, D07-JOOMLA-OP/changed/1280_light_en.png |
| A-138 | P2 | Fixed | A PactLatch page: "Served by your PactLatch instance. WordPress has no page of PactLatch any more". Reconnect goes back into the removed plugin (N-011) | D07-WP-LIFE/removed/1280_light_en.png, D07-SHOPIFY-LIFE/data-deleted/1280_light_en.png |
| A-139 | P2 | Fixed | Before sign-in, waiting, declined, blocked and duplicate callback are drawn. "version 2.1, as the publisher states". "Blocking is done in the plugin" with a link | D07-EMBED-AGENT/waiting, declined, blocked, duplicate-callback, admin-view (1280_light_en.png) |
| A-140 | P2 | Fixed | `summary` and `narrow` both have "Decide in PactLatch" and "Refuse in PactLatch". `framed` has "Approve 22.50 EUR" and "Refuse" | D07-EMBED-APPROVAL/summary, narrow, framed (1280_light_en.png) |
| A-141 | P2 | Partly | "Network: quayforum.example, 2 sites"; WHMCS "from WHMCS's own client record"; a page for the earlier order storage. That page still carries "Order storage: HPOS" in its head above "Detected storage: Posts" | D07-WP-SETUP/network/1280_light_en.png, D07-WOO-SETUP/storage-legacy/1280_light_en.png |
| A-142 | P2 | Fixed | One path: test mode, "Switch to Live?" with the focus on "Stay in Test", then "Environment: Live". A failed version has "Check again" | D07-MAGENTO-SETUP/live-confirm, D07-PRESTA-SETUP/live, D07-DRUPAL-SETUP/requirements-failed (1280_light_en.png) |
| A-143 | P2 | Partly | Twelve rows with registration, block, lifted block, role change and revocation. No row for the decision, for the cancellation or the acceptance of 14:21, or for the switch to Live | D07-DRUPAL-LOG/entries/1280_light_en.png, D07-WP-LOG/entries/1280_light_en.png |
| A-144 | P2 | Fixed | "Assisted: you act on their page yourself", "a stand-in for an airline that sells its own tickets", "Drop this step" and the page after it | D07-EXT-CARRIER/level/1280_light_en.png, D07-EXT-CARRIER/interrupted/1280_light_en.png |
| A-145 | P2 | Fixed | Both states on CMS and PRIVATE, with actions | D07-CMS-SETUP/base-path/1280_light_en.png, D07-PRIVATE-SETUP/root-limited/1280_light_en.png |
| Q-002 | P1 | Partly | Hosts: as A-128. Profiles: `level`, `handoff`, `returned` and `external-error` are one template, but each class now has result pages of its own (upload, processing, publication; authorization, capture, refund; hotel time; address before shipping) | D07-EXT-META/uploaded/1280_light_en.png, D07-EXT-BILLING/captured/1280_light_en.png |
| Q-005 | P1 | Not fixed | The accent button still says "Back". On `cancelled` and `accepted` it says "Open the journal" | D07-CMS-OP/forbidden/1280_light_en.png, D07-WOO-OP/cancelled/1280_light_en.png |
| Q-006 | P2 | Not fixed | Every main button of the embedded parts still carries the mark, also "Refresh", "Try again" and "Continue". "Overdue" and "Conflict" have the faint dotted ring, the same as "Refuses" and "Refused" | D07-EMBED-STATUS/stale/1280_light_en.png, D07-WP-AGENTS/revocation-overdue/1280_light_en.png |
| Q-007 | P2 | Partly | `framed` now says "If you approve" and "If you refuse". But approve is a full width button and refuse is a small grey link; `DESIGN.md` line 202 gives refusal an outline button | D07-EMBED-APPROVAL/framed/1280_light_en.png |
| Q-008 | P2 | Fixed | `sold_out` is a detail under the state word in a table | D07-PRIVATE-OP/last-unit/1280_light_en.png |
| Q-010 | P2 | Partly | WHMCS `invoice` has both columns. The floating values stay on the "changed" pages. The 1920 width was not rendered | D07-WHMCS-OP/invoice/1280_light_en.png, D07-JOOMLA-OP/changed/1280_light_en.png |
| Q-011 | P2 | Fixed | "Update failed: 2.1.0 restored" as the head, a calm note "Nothing was lost and nothing ran twice" | D07-WP-LIFE/update-failed/1280_light_en.png |
| Q-017 | P2 | Partly | On the embedded parts the note is outside the box. Still inside the marked box: "Demonstration story: from a forum member to a shop order" with six steps, "Simulation. What the system does next:", "Demonstration data: nothing was tested" | D07-WOO-OP/committed/1280_light_en.png, D07-WP-AGENTS/member/1280_light_en.png, D07-WP-LIFE/reconnect/1280_light_en.png |
| Q-019 | P2 | Not fixed | "12 Feb 2027, 09:45" on one row, "Europe/Lisbon WET" on the next | D07-EXT-YANDEX/confirmed/1280_light_en.png |
| Q-021 | P2 | Not fixed | «Админка WHMCS: Дополнения, затем PactLatch», «Конформанс-набор в CI». "Админка" stands on every host page in Russian | D07-WHMCS-OP/payment-confirmed/768_light_ru.png, D07-WHMCS-SETUP/contract-only/320_light_ru.png |
| Q-032 | P2 | Not fixed | "passed its contract tests", then "nothing was tested", then 19 rows with "Limit" and "Valid until" among SDK, database and two digests. "Guarantee mode: remote" is raw | D07-WHMCS-SETUP/contract-only/1280_light_en.png |
| Q-038 | P2 | Partly | At 390 the address is whole. The last tab is still alone on a line. On `check-ok` the steps are under the facts with no current step. At 320 the fields are cut: "https://id.quayforum.e" | D07-WP-SETUP/connect/390_light_lv.png, D07-WP-SETUP/check-ok/1280_light_en.png, D07-WP-SETUP/connect/320_light_ru.png |
| Q-050 | P3 | Fixed | "Action, Fact check, Delivery of the receipt, Group" on every result | D07-WOO-OP/mismatch/1280_light_en.png |
| Q-051 | P3 | Fixed | Update, Disable, Move the site. No Reconnect | D07-WP-LIFE/update-available/1280_light_en.png |
| Q-052 | P3 | Fixed | "Staff number E-0318", no name | D07-PRIVATE-OP/last-unit/1280_light_en.png |

#### New findings

Links named here are the ones of the inventory. "All hosts" means the shared code of the ten hosts; the frames named are the ones opened.

| ID | Priority | Screen | State | Evidence (frame, what it shows) | Effect | Fix |
|---|---|---|---|---|---|---|
| N-001 | P0 | D07-EMBED-STATUS, D07-EMBED-RECEIPT | mismatch, denied, indeterminate, unknown, then full | D07-EMBED-STATUS/denied/1280_light_en.png: "Refused", "Charged: Nothing", "Open the receipt". mismatch: "Differs from what was agreed". indeterminate: "Outcome not known yet". unknown: "Not known: facts are missing". All four links go to D07-EMBED-RECEIPT/full/1280_light_en.png: "Action Done", "Total 22.50 EUR", "Fact check: Facts match". The embedded receipt has no state for a refusal, a mismatch or an unknown outcome. ack-pending also lands on "Acknowledged" | A person who refused, or whose order differs, opens the proof and reads that it was done as agreed | Draw the receipt for refused, differs and not known, and send each status to its own |
| N-002 | P0 | D07-WOO-OP | mismatch | D07-WOO-OP/mismatch/1280_light_en.png: "24.00 EUR was charged", and the link "See what the owner is asked" goes to D07-EMBED-APPROVAL/changed/1280_light_en.png: the same Order #1042, "Terms changed, nothing done", "Charged: Nothing", "Shipping now 6.00 EUR". That page says nothing about a next time. This is what is left of A-002 | One press from the true page, a page denies a charge that happened | Remove the link, or draw a page for a next order with its own number that names the first one |
| N-003 | P0 | D07-*-SETUP, D07-*-OP, D07-*-LOG | test-mode against mismatch, committed, cancelled, entries | D07-WOO-SETUP/test-mode/1280_light_en.png: "Real objects: None is created, charged or published", "Receipts: Marked as test". D07-WOO-OP/mismatch/1280_light_en.png, head "Environment: Test": "The order is placed, and 24.00 EUR was charged". The same on Shopify (46.00 EUR), PrestaShop (38.50 EUR), Magento (29.50 EUR), and for a published post on WordPress. No result, log row or embedded receipt is marked as test | One of the two pages is false about money or a publication. The frames cannot say which | Decide what Test does. Then mark each result and receipt of a test in words ("24.00 EUR, test payment"), or draw the results in Live |
| N-004 | P1 | D07-*-AGENTS | revocation-applied, blocked, list, member | D07-WP-AGENTS/revocation-applied/1280_light_en.png: "Revocation verified: member-42", sent 29 Dec 2026, 12:00:00 EET. Its only button, "Back to the list", opens D07-WP-AGENTS/list/1280_light_en.png: "member-42, Active, 29 Dec 2026, 14:02 EET". The member page shows a sign-in at 13:20 on that day. `blocked` leads to the same list. No row of any list says Revoked or Blocked | The site seems to admit an agent two hours after it verified that it refuses it | A list with a revoked and a blocked row, and a revoked member page. Move the story of the revocation to another agent or after 14:21 |
| N-005 | P1 | D07-*-OP, D07-*-LOG | cancelled, accepted, entries | D07-WOO-OP/cancelled/1280_light_en.png (14:21 EET), main button "Open the journal". D07-WOO-LOG/entries/1280_light_en.png: the newest row is 14:13, "Operation: result, Done", "Facts match". No row for the difference, the cancellation or the acceptance. The same rows on Drupal and WordPress | The journal contradicts the page the reader came from | A journal of the mismatch branch, with rows for "Differs", the cancellation and the acceptance |
| N-006 | P1 | all ten hosts | AGENTS compatibility (RU 382 px), role-changed (RU 368), revocation-conflict (EN 349, RU 360), removed-data (RU, five hosts, to 393), OP awaiting (RU 328), WHMCS-OP renewal (RU 328), WOO-SETUP storage (EN 334, RU 346), CMS and PRIVATE SETUP installed (RU 373) | 60 frames are wider than 320. D07-WP-AGENTS/revocation-conflict/320_light_en.png: "Close the sessions and apply agai", "The two decision points of Qua". D07-WP-AGENTS/compatibility/320_light_ru.png: every value «Собственный стенд прое» is cut. Content also crosses the border of the marked box on frames that are 320 wide: AGENTS/member, SETUP/live, SETUP/storage-legacy. The width follows the longest button, which does not wrap | On a phone the names of the buttons and the facts of a revocation cannot be read whole, and the page scrolls sideways. A check of the page width misses the second group | Let buttons wrap, let the grid column shrink (`min-width: 0`), and check the content against its box |
| N-007 | P1 | D07-WOO-OP, D07-PRESTA-OP and the other shops | cancel-confirm, cancelled, refund | D07-WOO-OP/cancelled/1280_light_en.png: "Had taken effect: The order is placed, and 24.00 EUR was charged", "Stored status: Canceled". Nothing says whether the money was returned, is held or needs a refund. D07-PRESTA-OP/cancelled/1280_light_en.png: the same for 38.50 EUR. The dialog says "What took effect: Undone". D07-WOO-OP/refund/1280_light_en.png says a refund is a separate operation, no state leads to it, and its one button is "Back to the result" | "Undone" reads as money back. Nobody can see where the sum is or start the refund | A row for the money and one for the stock in the dialog and after it, and an action that starts the refund |
| N-008 | P1 | all ten hosts | all, in-admin | D07-WP-SETUP/in-admin/1280_light_en.png: "Notices: One line under the heading", "Tables: ... the actions of a row stand under its first cell", "its tabs are Settings and Log". The frames draw five tabs, a notice of three lines in the box, and the same table of four columns on every host. WooCommerce says both "WooCommerce, then PactLatch" and "One tab among the settings tabs of the shop" | The brief asks for each host's own conventions. They are described in ten rows of prose and not drawn (rest of A-128) | Draw one real page for each host: its notice, its table, its place. Or declare one generic admin page |
| N-009 | P1 | D07-EXT-GOOGLE | external-error | D07-EXT-GOOGLE/external-error/1280_light_en.png: "403 calendar_scope_denied. Access to this calendar was not granted" beside "PactLatch read their side afterwards and found nothing written", "Read through: The API of Daybook" | A check that could not happen is given as a fact about the outcome | "PactLatch has no access, so it could not check" |
| N-010 | P2 | nine hosts, not WooCommerce | awaiting, changed, committed | By the inventory "See what is waiting", "See the new terms" and "Open the receipt" of every host open the embedded parts of Quay Forum shop: Order #1042, "Tide tables 2027", 22.50 EUR. From D07-WP-OP/committed/1280_light_en.png the receipt of a post is the receipt of a book. D07-MAGENTO-OP/committed/1280_light_en.png is an order of 29.00 EUR | The story changes object, site and sum at the moment of proof | Embedded states with the object of each host, or no link |
| N-011 | P2 | D07-*-LIFE | history-erased, reconnect | D07-WP-LIFE/erase-confirm/1280_light_en.png: "A later reconnection: Starts with no earlier subjects". Its follower leads to D07-WP-LIFE/reconnect/1280_light_en.png: "Earlier local subjects: 3 found", "Reuse" preselected, "gets its earlier subject and history back". That page is drawn inside the removed plugin with its five tabs | The erasure looks undone, and a removed package shows a page | A reconnect page for each case, starting with the installation |
| N-012 | P2 | D07-WP-*, D07-WOO-*, D07-EMBED-AGENT | check-ok, draft, live, entries, member, moderation, admin-view | Check at 14:10 with "One test operation is the next step", but the operation was prepared at 14:02. Live switched at 14:10, yet pages of 14:12 to 14:21 say Test. moderation: member-42 waits since 29 Dec 13:23 and cannot sign in, while member: registered 3 Nov, signed in 13:20. admin-view: last activity 13:23, a draft; the list: 14:02. The site runs WordPress 6.7 in LIFE and 6.8 in `compatibility` | The screens cannot be laid on one timeline | One clock and one table of facts for the story |
| N-013 | P2 | D07-*-AGENTS | revocation-received, revocation-overdue, revocation-conflict, role-changed, removed-data | In the inventory no state leads to these five. D07-WP-AGENTS/list/1280_light_en.png has no sign of them, only member-42 is a link, and nothing leads to waiting registrations | Staff cannot find a revocation that is overdue or a role that differs | A line above the list ("1 revocation not confirmed", "1 registration waits") and a link on each name |
| N-014 | P2 | D07-*-OP | cancelled | D07-WHMCS-OP/cancelled/1280_light_en.png: one cell with the faint dotted ring, "Canceled after it was stored". The dialog promised "its own operation, with its own check and receipt". No check, delivery or group is shown. "The order is placed" stands in the present tense | A finished action looks pending and unverified | Four cells for the cancellation, a solid ring, the read time, the past tense |
| N-015 | P2 | D07-*-OP | changed, fee-changed, shipping-changed, audience-changed | D07-JOOMLA-OP/changed/1280_light_en.png: "Publish the article", "Published" and "Special" stand once between "Agreed" and "Now". "Earlier consent: Void" follows an `awaiting` page that says no consent was given | The second column looks empty, on WooCommerce even for the total | The value in both columns; "Asked for" in place of "Agreed" |
| N-016 | P2 | D07-WOO-OP | refund | D07-WOO-OP/refund/1280_light_en.png: under "Refund is a separate operation" the strip says "Done, Facts match, Acknowledged". That is the order. The refund is "Not started", lower and with no ring | At a glance the refund looks done | Put the strip under "1. Order" |
| N-017 | P2 | D07-EXT-META, -YOUTUBE, -COMMERCE, -YANDEX, -BOOKING | external-error | D07-EXT-META/external-error/1280_light_en.png: "This image format is not supported"; the one action is "Open their page again", where "the same saved terms are shown" | A loop: the same terms meet the same refusal | Choose the way out by the error: new terms, or "Drop this step" |
| N-018 | P2 | D07-DRUPAL-AGENTS, D07-CMS-AGENTS, D07-WOO-AGENTS | member, compatibility | D07-DRUPAL-AGENTS/member/1280_light_en.png: "Publish a content item: No", though the operation of the same agent publishes one. WordPress says it right: "Only with the owner's one-time approval". D07-WOO-AGENTS/compatibility/1280_light_en.png: L3 and L4 for a separate member "Not offered. An order needs a customer account", though member-42 is one and orders | By the host's own page, the main story is not possible | The WordPress wording on the other hosts; one subject model on WooCommerce |
| N-019 | P2 | D07-SHOPIFY-*, D07-WOO-SETUP, D07-*-LIFE, D07-*-SETUP | access-revoked, oauth-denied, storage-legacy, updated, requirements-failed | The head of the box contradicts the page: "Access: OAuth, 3 scopes" over "Revoked in Shopify"; "Order storage: HPOS" over "Detected storage: Posts"; "Plugin 2.1.0" over "Installed version 2.2.0"; five tabs over "Nothing was activated" (D07-SHOPIFY-LIFE/access-revoked/1280_light_en.png, D07-WOO-SETUP/storage-legacy/1280_light_en.png) | The one line on every page cannot be trusted | The head reads the state of the page |
| N-020 | P2 | D07-*-AGENTS | refuse-reason, member | D07-WP-AGENTS/refuse-reason/1280_light_en.png: "Refuse the registration" is an underlined link, not the ink button. "Block at this site" opens the blocked page with no question | Final actions follow three patterns in one group | One pattern; a confirmation for the block |
| N-021 | P2 | D07-EMBED-AGENT | forbidden | D07-EMBED-AGENT/forbidden/1280_light_en.png: "Quay Forum does not offer registration of agents to this account", "Whom to ask: The owner of the agent" | The wrong person: only the site can change it | "An administrator of Quay Forum" |
| N-022 | P2 | D07-*-SETUP, D07-*-LIFE | connect, invalid, not-sent, move | D07-WP-SETUP/connect/320_light_ru.png: "https://id.quayforum.e", "PACTLATCH_CLIENT_SECRE". The new address of `move` is cut too. `not-sent` has no trace ID | An address cannot be checked on a phone | Show the end of the value or repeat it below; add the trace ID |
| N-023 | P2 | D07-EXT-YOUTUBE, -UNKNOWN, -COMMERCE, -META | published, inventory-issue, reply-approved, observe-only | YOUTUBE: "Decided 14:12 EET", before the upload seen at 14:13. UNKNOWN: issued "to an employee", who is named nowhere. COMMERCE: Alex Morgan is the buyer and the approver of the desk, and delivery is missing. META observe-only carries the ID of the post of the main story, read before it was published | The facts of a proof do not fit its story | One set of facts for each profile; the recipient; a delivery line |
| N-024 | P2 | D07-EXT-BILLING | refunded, plan-change | D07-EXT-BILLING/refunded/1280_light_en.png: 60.00 EUR refunded one minute after capture, with no person, reason or approval. plan-change says of the same plan "After capture: Not refundable" | A return of money with no basis, against its own terms | Who asked, who approved, and terms that allow it |
| N-025 | P2 | all hosts and profiles | first screen | D07-EXT-CARRIER/level/1280_light_en.png: twelve rows. The five revocation pages: twelve to sixteen rows. D07-WP-AGENTS/member/1280_light_en.png: about 20 rows and a journal. At 320 the headline of a host page starts near 670 px, under a menu in four lines | Dense records. The one fact is among many | Lead with the state and one object, fold the rest; fold the host's menu on a phone |
| N-026 | P2 | several | 320 Russian | «Отменить: Заказ № 1042?» then «С этой страницы это нельзя отменить.» above «Отменить заказ». «Запись» is post, write, record and journal entry on one page. «одобрили» and «согласовали» for one act. Joomla says «Статья» where its menu says «Материалы». Unsure: not a native editor | The dialog reads as "the order cannot be canceled here" | A native edit |
| N-027 | P3 | hosts, profiles, D07-EMBED-APPROVAL | 320 | "approve.pactlatch.exam" / "ple" in the head of the frame, "VPS-" / "2", «Подключени» / «е», "quay-" / "admin", «29 дека-» / «бря» | Tokens and words broken in the middle | No break inside a token; a wider label column |
| N-028 | P3 | hosts | stale, offline | "Refresh" and "Retry" are small links and the only way out; no time of the copy | The one action is the weakest control | A button and "loaded at" with the zone |
| N-029 | P3 | hosts | entries | Tab "Log", "Activity log" or "Audit trail", heading "Journal of ..."; "3 Nov 2026" has no time or zone; the link of an object opens the old draft | Small breaks of consistency | The host's word everywhere; a full time |
| N-030 | P3 | D07-EMBED-RECEIPT, D07-EMBED-APPROVAL | reopen, stale, 1280 | Receipt opened again at 14:10, before the decision of 14:12. Stale at 14:14 says "not acknowledged", full says acknowledged at 14:13. At 1280 every part is a column of 384 px in an empty page | Small untruths; the host page looks unfinished | Later times; a sketch of the host's page around the part |
| N-031 | P3 | D07-PRIVATE-SETUP | root-limited, check-failed | "Your PactLatch instance reads a signed answer from that address", while no-ingress says "nothing is published at a public address". It can be true for an instance inside the network; the page does not say so. check-failed names neither the proxy nor the trusted roots | Text of the CMS host on a private system | Own text for the private host |

#### Paths

- **journey:J01, D07 steps: breaks.** D07-EMBED-AGENT/module-off ("Sign in as an agent", member-42), D07-WP-AGENTS/member ("Block at this site"), D07-WP-AGENTS/blocked: the names and actions hold. It breaks at blocked, "Back to the list": member-42 is Active (N-004). Last activity also differs between admin-view (13:23) and member (14:02).
- **journey:J02, D07 steps: holds, with gaps.** D07-WOO-SETUP/installed, D07-WOO-AGENTS/profile-switched: the same member-42, L2 to L4 added 28 Dec 2026, 09:40 EET, "Right to order: Not given by this change", then the owner's separate grant of 50.00 EUR. 18.00 + 4.50 = 22.50 EUR holds up to the receipt. Gaps: the card does not offer L3 and L4 to a separate member (N-018), step 4 of the story line has no link, and Test (N-003).
- **journey:R1, D07 steps: breaks** at the same place as J01.
- **journey:R7, D07 steps: breaks.** D07-WP-AGENTS/profile-switched shows L1 to L4 (connection version 1 to 2). D07-CMS-AGENTS/profile-switched shows L4 to L2 (version 2 to 3) for another agent on another site, with no time and no person. No one host shows L1 to L4 to L2.
- **K01, revocation: each page holds, the path breaks.** Received (revision 6 in force, "still admits"), applied not verified, overdue from 12:00:30, conflict (API "Still admits") and verified at 12:01 follow each other with the same times and revision 7. Each says what this site did, that closed operations are not undone, and what the owner sees. Breaks: no way in (N-013), the list afterwards (N-004), the cut button at 320 (N-006).
- **K03, role changed: holds at 1280.** Three values for each right, with source and age, then "Narrow the role" or "Ask the owner to review", each with a page after it. Cut at 320 in Russian.
- **K05, compatibility: holds at 1280.** Unknown version, last verified one, limit, safe option, check again, submit. Cut at 320 in Russian. "Demonstration data: nothing was tested" stands beside "The project's own stand".

#### Do the eight other hosts look like their own platform

No host looks like its platform's admin. All ten are one page with an own menu line, own tab names and one own fact. Within that:

- **Shopify** is the most its own: OAuth scopes, access revoked in the admin, data deletion.
- **WHMCS**: own operations (invoice, payment, renewal, service) and own limits. The page around is a list of words.
- **PRIVATE** and **CMS**: own setup pages (no ingress, offline packages, generator, base path). Some CMS text is copied to PRIVATE.
- **Magento** and **PrestaShop**: the same shop page with other nouns; only the shipping and totals pages differ. "Order 147 waits for a decision" gives an order number before an order exists.
- **Drupal** and **Joomla**: the same page with a name changed. "Revision" is Drupal's word; Joomla says version.

#### Coverage

D07 has 63 screens and 1,187 states with frames (1,274 in the inventory; 87 are marked as not applicable). I and my helpers opened 498 states at 1280 light English, and about 290 other frames, mostly 320 Russian. About 790 frames in all.

- WordPress (99) and WooCommerce (100): every state at 1280 English. At 320 Russian all but WP-OP loading, forbidden, error, offline, reopen; WP-LOG loading, stale, error, offline, reopen; WP-LIFE stale, error, offline; WP-AGENTS loading, forbidden, reopen; WOO-SETUP offline; WOO-OP loading; WOO-LOG offline, reopen; WOO-LIFE reopen; WOO-AGENTS offline.
- Embedded components (55): every state at 1280 English, 19 at 320 Russian, 10 in dark, 4 in Latvian.
- External profiles: CARRIER, BILLING, BOOKING every state; of the other six 55 of 92 states.
- The other eight hosts (790): 138 states, with every state that WordPress and WooCommerce do not have. Below is what was not opened.
- Dark: 41 frames, all the same page and legible. Latvian: 11. The 768 Russian and 320 English frames: only a few.
- After a restart the pictures were lost. Everything above was seen before it. No finding was added from memory of a frame that was not opened.

States not opened in any variant:

- D07-DRUPAL-SETUP: connect, invalid, not-sent, test-mode, live-confirm, live, permissions, permissions-not-saved, forbidden, checking, check-ok, loading, stale, error, offline, reopen.
- D07-DRUPAL-OP: draft, changed, signal, committed, cancel-confirm, cancelled, accepted, recheck, stale, loading, forbidden, error, offline, reopen.
- D07-DRUPAL-LOG: filtered, error-entry, empty, loading, stale, forbidden, error, reopen.
- D07-DRUPAL-LIFE: update-available, updating, updated, update-failed, mapping-incomplete, disable-confirm, disabled, uninstall-confirm, exported, erase-confirm, history-erased, move, move-not-sent, moved, reconnect, reconnect-not-sent, loading, stale, forbidden, error, offline, reopen.
- D07-DRUPAL-AGENTS: moderation, refuse-reason, refused, blocked, revocation-received, revocation-unverified, revocation-applied, revocation-conflict, role-changed, role-narrowed, review-asked, profile-switched, compatibility, compat-checking, removed-data, empty, loading, partial, stale, forbidden, error, offline, reopen.
- D07-JOOMLA-SETUP: connect, invalid, not-sent, test-mode, live-confirm, live, permissions, permissions-not-saved, forbidden, checking, check-ok, check-failed, loading, stale, error, offline, reopen.
- D07-JOOMLA-OP: draft, signal, committed, cancel-confirm, cancelled, accepted, recheck, stale, loading, forbidden, error, offline, reopen.
- D07-JOOMLA-LOG: filtered, error-entry, empty, loading, stale, forbidden, error, offline, reopen.
- D07-JOOMLA-LIFE: update-available, updating, updated, update-failed, mapping-incomplete, disable-confirm, disabled, uninstall-confirm, exported, erase-confirm, history-erased, move, move-not-sent, moved, reconnect, reconnect-not-sent, loading, stale, forbidden, error, offline, reopen.
- D07-JOOMLA-AGENTS: moderation, refuse-reason, refused, blocked, revocation-received, revocation-unverified, revocation-applied, revocation-overdue, revocation-conflict, role-narrowed, review-asked, profile-switched, compatibility, compat-checking, removed-data, empty, loading, partial, stale, forbidden, error, offline, reopen.
- D07-WHMCS-SETUP: connect, invalid, not-sent, test-mode, live-confirm, live, permissions, permissions-not-saved, checking, check-ok, loading, stale, error, offline, reopen.
- D07-WHMCS-OP: draft, changed, signal, committed, cancel-confirm, accepted, recheck, stale, loading, forbidden, error, offline, reopen.
- D07-WHMCS-LOG: filtered, error-entry, empty, loading, stale, forbidden, error, offline, reopen.
- D07-WHMCS-LIFE: update-available, updating, updated, update-failed, mapping-incomplete, disable-confirm, disabled, uninstall-confirm, exported, erase-confirm, history-erased, move, move-not-sent, reconnect, reconnect-not-sent, loading, stale, forbidden, error, offline, reopen.
- D07-WHMCS-AGENTS: moderation, refuse-reason, refused, blocked, revocation-received, revocation-unverified, revocation-applied, revocation-overdue, revocation-conflict, role-changed, role-narrowed, review-asked, profile-switched, compat-checking, removed-data, empty, loading, partial, stale, forbidden, error, offline, reopen.
- D07-MAGENTO-SETUP: connect, invalid, not-sent, permissions, permissions-not-saved, forbidden, checking, check-ok, loading, stale, error, offline, reopen.
- D07-MAGENTO-OP: draft, changed, signal, cancel-confirm, cancelled, accepted, recheck, stale, loading, forbidden, error, offline, reopen.
- D07-MAGENTO-LOG: filtered, error-entry, empty, loading, stale, forbidden, error, offline, reopen.
- D07-MAGENTO-LIFE: update-available, updating, updated, update-failed, mapping-incomplete, disable-confirm, disabled, uninstall-confirm, exported, erase-confirm, history-erased, move, move-not-sent, moved, reconnect, reconnect-not-sent, loading, stale, forbidden, error, offline, reopen.
- D07-MAGENTO-AGENTS: moderation, refuse-reason, refused, blocked, revocation-received, revocation-unverified, revocation-applied, revocation-overdue, role-changed, role-narrowed, review-asked, profile-switched, compatibility, compat-checking, removed-data, empty, loading, stale, forbidden, error, offline, reopen.
- D07-PRESTA-SETUP: connect, invalid, not-sent, permissions, permissions-not-saved, forbidden, checking, check-ok, loading, stale, error, offline, reopen.
- D07-PRESTA-OP: draft, changed, signal, cancel-confirm, accepted, recheck, stale, loading, forbidden, error, offline, reopen.
- D07-PRESTA-LOG: filtered, error-entry, empty, loading, stale, forbidden, error, offline, reopen.
- D07-PRESTA-LIFE: update-available, updating, updated, update-failed, mapping-incomplete, disable-confirm, disabled, uninstall-confirm, exported, erase-confirm, history-erased, move, move-not-sent, moved, reconnect, reconnect-not-sent, loading, stale, forbidden, error, offline, reopen.
- D07-PRESTA-AGENTS: moderation, refuse-reason, refused, blocked, revocation-received, revocation-unverified, revocation-applied, revocation-overdue, role-changed, role-narrowed, review-asked, profile-switched, compatibility, compat-checking, removed-data, empty, loading, stale, forbidden, error, offline, reopen.
- D07-SHOPIFY-SETUP: requirements-failed, connect, invalid, not-sent, test-mode, live-confirm, permissions, permissions-not-saved, forbidden, checking, check-ok, loading, stale, error, offline, reopen.
- D07-SHOPIFY-OP: draft, changed, signal, cancel-confirm, cancelled, accepted, recheck, stale, loading, forbidden, error, offline, reopen.
- D07-SHOPIFY-LOG: filtered, error-entry, empty, loading, stale, forbidden, error, offline, reopen.
- D07-SHOPIFY-LIFE: update-available, updating, updated, update-failed, mapping-incomplete, disable-confirm, disabled, uninstall-confirm, exported, erase-confirm, history-erased, move, move-not-sent, moved, reconnect, reconnect-not-sent, loading, stale, forbidden, error, offline, reopen.
- D07-SHOPIFY-AGENTS: moderation, refuse-reason, refused, blocked, revocation-received, revocation-unverified, revocation-applied, revocation-overdue, role-changed, role-narrowed, review-asked, profile-switched, compatibility, compat-checking, removed-data, empty, loading, partial, stale, forbidden, error, offline, reopen.
- D07-CMS-SETUP: connect, invalid, not-sent, test-mode, live-confirm, live, permissions, permissions-not-saved, forbidden, checking, check-ok, loading, stale, error, offline, reopen.
- D07-CMS-OP: draft, changed, signal, cancel-confirm, cancelled, accepted, recheck, stale, loading, error, offline, reopen.
- D07-CMS-LOG: filtered, error-entry, empty, loading, stale, forbidden, error, offline, reopen.
- D07-CMS-LIFE: update-available, updating, updated, update-failed, mapping-incomplete, disable-confirm, disabled, uninstall-confirm, exported, erase-confirm, history-erased, move, move-not-sent, moved, reconnect, reconnect-not-sent, loading, stale, forbidden, error, offline, reopen.
- D07-CMS-AGENTS: moderation, refuse-reason, refused, blocked, revocation-received, revocation-unverified, revocation-applied, revocation-overdue, role-changed, role-narrowed, review-asked, compatibility, compat-checking, removed-data, empty, loading, partial, stale, forbidden, error, offline, reopen.
- D07-PRIVATE-SETUP: requirements-failed, connect, invalid, not-sent, test-mode, live-confirm, live, permissions, permissions-not-saved, forbidden, checking, check-ok, loading, stale, error, offline, reopen.
- D07-PRIVATE-OP: draft, changed, signal, cancel-confirm, cancelled, accepted, recheck, stale, loading, forbidden, error, offline, reopen.
- D07-PRIVATE-LOG: filtered, error-entry, empty, loading, stale, forbidden, error, offline, reopen.
- D07-PRIVATE-LIFE: update-available, updating, updated, update-failed, mapping-incomplete, disable-confirm, disabled, uninstall-confirm, exported, erase-confirm, history-erased, move, move-not-sent, moved, reconnect, reconnect-not-sent, loading, stale, forbidden, error, offline, reopen.
- D07-PRIVATE-AGENTS: moderation, refuse-reason, refused, blocked, revocation-received, revocation-unverified, revocation-applied, revocation-overdue, role-changed, role-narrowed, review-asked, profile-switched, compatibility, compat-checking, empty, loading, partial, stale, forbidden, error, offline, reopen.
- D07-EXT-META: dropped, loading, stale, offline, reopen.
- D07-EXT-GOOGLE: interrupted, observe-only, loading, stale, forbidden, reopen.
- D07-EXT-YOUTUBE: returned, interrupted, observe-only, loading, stale, forbidden, offline, reopen.
- D07-EXT-YANDEX: dropped, stale, forbidden, offline, reopen.
- D07-EXT-COMMERCE: returned, interrupted, observe-only, loading, forbidden, offline, reopen.
- D07-EXT-UNKNOWN: dropped, loading, stale, forbidden, offline, reopen.

#### Good

- The mismatch page: the fact first, both sums, what took effect, and three actions with who may take each.
- The five revocation pages keep received, applied and verified apart, to the second, and say what the owner sees.
- `awaiting` tells staff in plain words that the decision is not theirs.
- The embedded parts are quiet and exact. "An approval is not the result", "Coming back to this page is not a decision", and a stale part shows no countdown.
- Dialogs for final actions: ink button, focus on the refusal, what stays valid.
- The result pages of the profiles (upload, processing, publication; authorization and capture; two time zones) belong to their class of service and look made.
- Sums add up on every shop. Russian and Latvian decimals are right. The dark theme is the same page.

#### Made or generated

The mismatch, the revocation pages, the embedded parts and the result pages of the profiles look made. The setup, life cycle and agent pages are one template of label and value rows, and the ten hosts are that template ten times. The clearest sign: "Cancel the order" for a post and for a paid order says the same words, and forgets the money.

<a id="d08"></a>

### D08 · Channels: repeat audit

Reviewer: d08. Evidence: frames of run 52884267552 on commit 19ac4dd, plus `design/inventory.json`. Frame paths are relative to the frames folder.

#### Verdict

The group is not ready for the owner's approval, but it is much better than at the first audit: most earlier findings are fixed. The worst three things are statements that contradict another page about the same event: the first revocation email says that nothing was on its way while the page it opens shows a hotel request with an unknown outcome, the signed group receipt says that 523.50 EUR was agreed although only 516.50 EUR was, and the printed dispute packet names a standing grant as the authority although the person gave a one-time permission. Next in line are the decision messages: they announce 206.00 EUR, give a wrong reason, and lead in the declared path to a page that says "Approve 199.00 EUR".

#### Earlier findings

##### D08 rows of audit.md

| ID | Was | Now | What the frame shows | Frame |
|---|---|---|---|---|
| A-120 | P1 | Fixed | The terminal and the email both give 29 Dec 2026, 12:00 EET (10:00 UTC). The first check is 12:01 in both. | D08-CLI-REVOKE/one-of-three/80_color_en.png, D08-EMAIL-IDENTITY/revocation-progress/html_600_light_en.png |
| A-146 | P1 | Fixed | Four hidden fields on the choice, on the masked result, in the terminal and on the masked print, with the same names. | D08-EXPORT-RECEIPT/choose/1280_light_en.png, D08-EXPORT-RECEIPT/redacted/1280_light_en.png |
| A-147 | P1 | Fixed | The print has the sections, rows and order of the receipt page, with the booking reference, the signature and the sequence. | D08-PRINT/effect/A4_en.png |
| A-148 | P1 | Fixed | "The booking reference is not repeated in this chat." | D08-AGENT-MSG/committed/en.png |
| A-149 | P1 | Fixed | Linnet Air is "Notice stored" and "Not confirmed". Actions stopped and actions already sent are counted apart. | D08-EMAIL-GRANT/revoked/html_600_light_en.png |
| A-152 | P1 | Fixed | A page after the return exists. The reopened link says it was already used and when. | D08-LINK/returned/1280_light_en.png, D08-LINK/reopen/1280_light_en.png |
| A-121 | P2 | Fixed | `stored_at` is a field of its own. `checked_at` is null for a stored notice. | D08-CLI-REVOKE/json/80_color_en.png |
| A-122 | P2 | Fixed | The same words in the email and the terminal. Emails for 2 of 3, 3 of 3 and overdue exist. | D08-EMAIL-IDENTITY/revocation-two-of-three/html_600_light_en.png |
| A-132 | P2 | Fixed | `--packet` is in the help. | D08-CLI-COMMON/help/80_color_en.png |
| A-153 | P2 | Fixed | Prints for changed terms, pending delivery and unknown outcome, an operation status in the terminal, and the missing agent messages are drawn. | D08-PRINT/unknown/A4_en.png, D08-CLI-COMMON/operation-status/80_color_en.png |
| A-154 | P2 | Fixed | Every message has the row "The agent may". The ownership message warns the person to confirm only an installation they started. | D08-AGENT-IDENTITY/needs-owner/en.png |
| A-155 | P2 | Fixed | The unknown-outcome email has the reserve of 206.00 EUR, the recipient and the term 14:42. | D08-EMAIL-RESULT/indeterminate/html_600_light_en.png |
| A-156 | P2 | Partly | Deadline, agent and action are present. The two emails about changed terms now cover two situations, but the first one contradicts itself (D08-N-008). | D08-EMAIL-DECISION/changed/html_600_light_en.png |
| A-157 | P2 | Fixed | Real sheets, "Page x of n", a sum for the sheet and a sum for the group. New page break problems are D08-N-010. | D08-PRINT/multi-page/A4_en.png |
| A-158 | P2 | Fixed | A 128 character identifier wraps and stays inside the email, the sheet and the terminal. | D08-EMAIL-RESULT/extremes/html_600_light_en.png, D08-PRINT/extremes/A4_en.png |
| A-159 | P2 | Fixed | Every entry is a link. There are filters, "Mark all as read", and a warning mark with a deadline on the entry that waits. | D08-INBOX/unread/1280_light_en.png, D08-INBOX/decision/1280_dark_en.png |
| A-160 | P2 | Fixed | Six kinds the person can set, two that are set elsewhere with the reason. The webhook is in neither the settings nor the personal delivery table. | D08-NOTIF-PREFS/default/1280_light_en.png |
| A-161 | P2 | Fixed | A square ruled notice under the object, with the deadline and "Close the notice". | D08-LIVE-NOTICE/decision/1280_light_en.png |

##### Cross-group rows that name D08 or "all"

| ID | Was | Now | What the frame shows | Frame |
|---|---|---|---|---|
| A-005 | P1 | Fixed | "Connections" is in the menu, and D13 pages are drawn. | D13-REVOCATION/summary-1-of-3/1280_light_en.png |
| A-006 | P1 | Cannot tell from frames | It is about hashes in the run record. | none |
| A-008 | P1 | Cannot tell from frames | It is about fields of the inventory. | none |
| A-009 | P1 | Cannot tell from frames | It is about manual checks. | none |
| A-014 | P2 | Fixed | The offline, stale and reopen texts are written for each page, for example "A file is prepared only with a connection". | D08-EXPORT-RECEIPT/offline/1280_light_en.png |
| A-018 | P2 | Fixed | "Light" and "Dark" stand side by side and the active one is underlined. | D08-INBOX/decision/1280_dark_en.png |
| A-025 | P1 | Fixed | The acknowledgment is one word per language: RU «Получена», LV "Saņemta". | D08-LIVE-NOTICE/delivered/320_light_ru.png, D08-PRINT/refusal/A4_ru.png |
| A-026 | P2 | Fixed | A comma in RU and LV amounts, a point in EN. | D08-EXPORT-RECEIPT/choose/320_light_ru.png |
| A-021 | P2 | Fixed | The code no longer wraps at 320. The long line of the masked file runs to the edge of its box. Keyboard focus of the box cannot be seen. | D08-EXPORT-RECEIPT/redacted/320_light_ru.png |

Rows that describe many screens without naming D08, judged on D08 only:

| ID | Was | Now | What the frame shows | Frame |
|---|---|---|---|---|
| A-013 | P2 | Partly | A row "Whom to ask" exists. On a person's own settings it says "The person who gave you this address", which fits no real case. | D08-NOTIF-PREFS/forbidden/1280_light_en.png |
| A-015 | P2 | Partly | The settings reserve six fields and the inbox its rows. The export page still reserves three lines and one box for a long form. | D08-EXPORT-RECEIPT/loading/1280_light_en.png |
| A-016 | P2 | Fixed | Trace IDs differ, the request is named in words, "Retry" is the main button. | D08-EXPORT-RECEIPT/error/1280_light_en.png |
| A-019 | P2 | Fixed | The sections are one closed line at 320 and 390. | D08-INBOX/unread/320_light_ru.png |

##### Rows of critique.md that name D08

| ID | Was | Now | What the frame shows | Frame |
|---|---|---|---|---|
| Q-004 | P1 | Partly | The headline names both totals. In the list "Now" still has the same weight as "Agreed". | D08-EMAIL-DECISION/changed/html_600_light_en.png |
| Q-005 | P1 | Fixed | "Show all" is a quiet text link. | D08-INBOX/unread/1280_light_en.png |
| Q-009 | P2 | Fixed | The email has words only, no codes in brackets. | D08-EMAIL-RESULT/committed/html_600_light_en.png |
| Q-015 | P2 | Partly | Emails about an offer say the link works until 14:40. The ownership email (decide by 14:17) and the partial email (decide by 14:40) still say 24 hours. Every email has the same mould. | D08-EMAIL-IDENTITY/confirm-ownership/html_600_light_en.png, D08-EMAIL-RESULT/partial/html_600_light_en.png |
| Q-020 | P2 | Fixed | The help uses "color" and plain phrases. | D08-CLI-COMMON/help/80_color_en.png |
| Q-021 | P2 | Fixed | «За пределы PactLatch пока ничего не передано.» | D08-EXPORT-RECEIPT/generating/320_light_ru.png |
| Q-037 | P2 | Partly | The title is now "No email is sent". The page still sits in the email frame, with two tabs and the line "A message as a mail program shows it". | D08-EMAIL-IDENTITY/not-delivered/html_320_light_ru.png |
| Q-053 | P3 | Fixed | The order is 14:14, 14:13, 28 Dec. | D08-INBOX/grouped/320_light_ru.png |
| Q-054 | P3 | Fixed | The label is "State:". | D08-AGENT-MSG/unavailable/en.png |
| Q-055 | P3 | Not fixed | The address breaks inside a token: "/l/l" and "nk_8q2v5n", also "/rec" and "over/". It repeats in the 320 emails. | D08-EMAIL-RESULT/indeterminate/html_320_light_ru.png |

#### New findings

| ID | Priority | Screen | State | Evidence (frame, what it shows) | Effect | Fix |
|---|---|---|---|---|---|---|
| D08-N-001 | P0 | D08-EMAIL-IDENTITY | revocation-progress | html_600_light_en.png: "Sent before 12:00 EET: Nothing was on its way". The page it opens, D13-REVOCATION/summary-1-of-3/1280_light_en.png, says at the same count and time: "A request to hold a room at Hotel Linden. Outcome not known yet". | The owner reads that nothing can still happen. A room may be held or charged. | Print the same row as the page. Keep it in the later emails (2 of 3, 3 of 3, overdue have no such row at all). |
| D08-N-002 | P0 | D08-PRINT | multi-page | A4_en.png: "Agreed for the group 523.50 EUR" on a signed receipt. The flight in it is 206.00 EUR, which nobody agreed to. D01-GROUP/partial-two-one/1280_light_en.png says "agreed 199.00 EUR". | A signed page claims consent to 7.00 EUR more than was given. | Print 516.50 EUR, or name the agreed sum of each item and the new price apart. |
| D08-N-003 | P0 | D08-PRINT | dispute-packet | A4_en.png: "Authority at that moment: Standing grant: flights up to 250.00 EUR". For the same operation op_9f3k7c2a, D01-HISTORY/basis says "One-time permission", grant "Did not apply", and D13-ACTIVITY/basis says the grant was "Not used". D14-PACKET/fields repeats the error. | The evidence sent to the other side in a dispute names the wrong basis for the action. | "One-time permission on revision 2, 29 Dec 2026, 14:12". Name the grant only as not used. |
| D08-N-004 | P1 | D08-EMAIL-DECISION | one-time (and the messages for the same request in D08-INBOX, D08-LIVE-NOTICE, D08-AGENT-MSG) | html_600_light_en.png: "Atlas asks to book a flight for 206.00 EUR". The declared path of F-02 opens D01-APPROVE/one-time/1280_light_en.png: "Approve 199.00 EUR", revision 1. | A person sees one amount in the message and another on the button, with no word about the change. | Use 199.00 EUR in the first request, or lead the 206.00 EUR message to the page of revision 2. |
| D08-N-005 | P1 | D08-EMAIL-DECISION | one-time | html_600_light_en.png: "The price is above what your agent may spend on its own at Linnet Air". The price is 206.00 EUR. D08-LIVE-NOTICE/decision/1280_light_en.png shows the grant in force: "flights up to 250.00 EUR". | The reason is false. The person may raise a limit that was not reached. | Give the real reason: a changed price always needs a decision, or there is no grant for this action. |
| D08-N-006 | P1 | D08-EMAIL-IDENTITY | revocation-overdue | html_600_light_en.png: only Paper Lantern is overdue, "Confirmed at 1 of 3 sites". D13-REVOCATION/overdue and D06-REVOCATIONS/overdue at 1280: two sites are overdue since 12:00:30, Hotel Linden too. | The email hides one of two sites where the end of access is not confirmed. | Name both sites, or give the email the time at which only one was left. |
| D08-N-007 | P2 | D08-LIVE-NOTICE | offline, stale | 1280_light_en.png: "nothing can be opened or decided until the connection returns" above an active main button "Open the decision". The stale page (47 minutes old, "the deadline may have passed") has the same button. | The page offers what it says is impossible. The export and settings pages do this right: a dashed button with the reason. | Draw the button unavailable with "No connection" or "Refresh first". |
| D08-N-008 | P2 | D08-EMAIL-DECISION | changed | html_600_light_en.png: "raised the airport fee while the offer waited for you", then the row "Agreed 199.00 EUR, 14:02". Nothing was agreed yet. In D08-EMAIL-RESULT/review, where consent was given, the time is also 14:02, while D01-HISTORY/basis gives 14:04. | The person asks whether they already said yes. | Label it "Offered". Use 14:04 where consent was given. |
| D08-N-009 | P2 | D08-EXPORT-RECEIPT | choose, generating, redacted | 1280_light_en.png: "Masked envelope" can be chosen. The inventory has no way from the choice to `redacted`: `generating` shows only "Signed JSON envelope" and leads to `ready` or `failed`. Only D01-RECEIPT/masked leads to `redacted`. | The masked choice has no drawn continuation. In the prototype it ends in the full file, the opposite of what was chosen. | Draw the preparation of the masked file and link it to `redacted`. |
| D08-N-010 | P2 | D08-PRINT | effect, mismatch, masked, refusal, multi-page, dispute-packet | A4_en.png and refusal/A4_ru.png: one receipt takes three or four half empty sheets. In `refusal` the row "Basis" is cut from its section to the next sheet. In `mismatch` the heading "Signature and sequence" stands alone at the foot of a sheet. The last sheet of `masked` has two rows. | More paper, and rows lose their heading. | Let sections flow, keep a heading with its first rows, allow a break only between rows. |
| D08-N-011 | P2 | D08-PRINT | dispute-packet | A4_en.png: "7 claims included". D14-PACKET/exported and D14-PACKET/fields: "9 statements". Gaps and disputed fields are missing in the print, and it calls them "claims". | The recipient cannot match the print with the file. | Print all nine under the same names. |
| D08-N-012 | P2 | D08-EMAIL-OPS | export-ready | html_600_light_en.png: packet pkt_6r1y4b is ready at 14:10 and open until 30 Dec 14:10. The print and D14-PACKET/exported say 15:30 and 30 Dec 15:30. At 14:10 the disputed operation (14:12) had not been sent. It says "you asked for" and also "because you are on duty". | The email is impossible in time and gives the wrong end of the download. | Use 15:30 and one reason for the message. |
| D08-N-013 | P2 | D08-PRINT | terms-changed | A4_en.png: the head is dated 14:13, but the attempt closed at 14:06 and was acknowledged at 14:07. The previous event is "revision 1 shown", without the consent that the same page calls void. | A receipt is acknowledged before it is issued, and the chain misses the consent. | Date it 14:06. Add the consent to the sequence. |
| D08-N-014 | P2 | D08-PRINT | unknown | A4_en.png: "Not signed yet", with a receipt ID and the footer "Verify offline: pactlatch verify". | The page sends a person to check a signature that does not exist. | Drop the command until the receipt is signed. |
| D08-N-015 | P2 | D08-PRINT | delivery-pending | A4_en.png: there is no row "Charged", while the other receipts have it. | Money is the first thing a reader looks for. | Add the row. |
| D08-N-016 | P2 | D08-PRINT | multi-page | A4_en.png: Fare, Airport and service fee, Room and City tax have the same bold weight as the items and an empty status. | Parts look like items of their own, and the list looks longer than three. | Indent the parts, regular weight. |
| D08-N-017 | P2 | D08-EMAIL-IDENTITY | not-delivered | html_320_light_ru.png and text_320_ru.png are 329 px wide. The button «Открыть настройки уведомлений» is cut at the right. No other D08 frame is wider than its window. | Side scroll at 320 in Russian. | Let the button text wrap. |
| D08-N-018 | P2 | D08-LIVE-NOTICE | all | 1280_light_en.png: the page is titled "A notice on an open page" and says "The notice is said as text, makes no sound and does not move the focus". | The text describes the design, not the person's task. The owner cannot see the notice on a real page. | Show the notice on real pages, such as Home or the offer. Move the rule to the design notes. |
| D08-N-019 | P2 | D08-AGENT-MSG | unavailable | en.png: "every fare on this route is above 250.00 EUR ... the limit of your standing grant". `out-of-scope` says the answer carries no details of limits. | The two messages follow opposite rules about what a chat may learn. | Choose one rule. Safer: name no sum. |
| D08-N-020 | P2 | D08-EMAIL-RESULT, D08-EMAIL-OPS, D08-EMAIL-ADMIN | extremes, denied, ack-age, investigation, credential-created, key-rotated | html_600_light_en.png: identifiers are in the text face. The link in the same email and all pages use the mono face. | IDs are harder to compare and copy. | Mono face for every identifier. |
| D08-N-021 | P2 | D08-INBOX | unread, decision, grouped, delivery | 320_light_ru.png: labels take half of the width, so "About" is a column of one or two words and up to seven lines. The labels stand in the middle of their text. | One entry takes most of a phone screen. | Put the label above the value, as the settings and export pages do. |
| D08-N-022 | P3 | D08-AGENT-MSG | partial-group | en.png: no "Decide by", though the flight decision ends at 14:40. | The person may miss it. | Add the deadline. |
| D08-N-023 | P3 | D08-INBOX | decision, grouped, read | 1280_dark_en.png: "3 of 3 shown" beside "Show all". `read` says "5 of 5 shown" with the same link. | The link does nothing. | Hide it when nothing is filtered. |
| D08-N-024 | P3 | D08-INBOX, D08-NOTIF-PREFS | delivery, email-problem | Email was paused at 13:23 after a final rejection. The delivery table shows mail handed over at 14:06 and 14:13. | Two states of one mailbox do not agree. | Move the rejection after 14:13 or change the table. |
| D08-N-025 | P3 | D08-EMAIL-IDENTITY, D08-AGENT-IDENTITY | confirm-ownership, needs-owner | The email names the instance Server, the agent message Laptop, with the same deadline 14:17. | A person is told to confirm only what they started, and the two names differ. | One instance. |
| D08-N-026 | P3 | D08-EMAIL-IDENTITY | transfer-request, revocation-overdue | The transfer can be decided until 5 Jan, but the link lives 24 hours. The overdue headline has two colons: "Paper Lantern: Overdue: no answer in 30 seconds". | A dead link while the request is open. A clumsy headline. | Say how to get a new link. "Paper Lantern has not answered for 30 seconds". |
| D08-N-027 | P3 | D08-CLI-COMMON, D08-CLI-MIGRATE | operation-status, inspect, apply | The title promises three facts and the output gives four. `inspect` finds 3 ambiguous keys and `apply` does not mention them. | Small doubts about the output. | Correct the count. Say what became of the three keys. |
| D08-N-028 | P3 | D08-PRINT | masked, all | The footer of the masked print names receipt.json, while the file is `.redacted.json`. Sheets have a colored background. | The command fails as printed. Ink is wasted. | Name the masked file. White paper in print. |
| D08-N-029 | P3 | D08-EXPORT-RECEIPT | choose, ready | 1280_light_en.png: "To withdraw an export later stops new downloads only", but no page of this screen lets a person withdraw. `ready` has no "Download again". | A promise without a control. | Add the control or drop the sentence. |
| D08-N-030 | P2 | D08-INBOX | unread | 768_light_ru.png: the chosen filter value is cut («Только непрочит»), and the time column is so narrow that one date takes four lines. | In Russian on a tablet the filter cannot be read in full. | Let the field fit its longest value, and give the time column room for one date line. |
| D08-N-031 | P3 | D08-PRINT | masked | A4_ru.png: three rows say "Hidden" in place. The fourth hidden field, the request at the airline, has no row and is only named in the list on the last sheet. | The reader does not see where the field was. | Keep the row and mark it hidden. |

#### Paths

- **journey:J03**: the money and deadline facts hold (199.00 to 206.00 EUR, decide by 14:40). It breaks at the last step, D01-GROUP/partial-two-one to D08-EMAIL-RESULT/review: the group charged 317.50 EUR, and the email speaks of one flight with "Charged: Nothing" and no word of the group. D08-EMAIL-RESULT/partial is the right end. The print from the group page breaks on D08-N-002.
- **journey:J05**: breaks at D08-EMAIL-IDENTITY/revocation-progress. The count and times match D06-REVOCATIONS/recovered (1 of 3), but the row about operations already sent contradicts D13-REVOCATION/summary-1-of-3 (D08-N-001). The path also passes D13-REVOCATION/summary-2-of-3 and then goes back to 1 of 3.
- **journey:J07**: breaks at D06-OPERATION/pending-verification to D08-EMAIL-RESULT/indeterminate. The first is an order at Stores desk (op_5d2e9b7a) that answered, the second a flight at Linnet Air that did not. The email matches D01-RESULT/indeterminate in every fact (sent 14:12, reserve 206.00 EUR, until 14:42).
- **journey:R5**: breaks in time at D06-REDELIVER/acknowledged to D08-EMAIL-RESULT/committed. The receipt of op_9f3k7c2a is acknowledged at 14:10, before the command (14:12) and the result (14:13). The email itself matches D01-RESULT/committed-match.
- **handoff:H2**: breaks at D08-EMAIL-RESULT/committed. The path is about a hotel and the consent before it is Hotel Linden, but the email is about a flight. It then agrees with D13-ACTIVITY/basis, which is the flight too.
- **handoff:H4**: breaks. D13-REVOCATION/overdue is a late confirmation, D14-APPEAL/compose disputes an incident of 22 Dec, D06-REVOCATIONS/appeal-linked is about the agent Courier, and D08-EMAIL-IDENTITY/appeal-result is about the recovery of Atlas. Four subjects in four steps.
- **feature:K01**: the terminal and JSON hold. The emails break on D08-N-001 and D08-N-006.
- **feature:K04**: the printed packet keeps the five verdicts apart and says that a copy cannot be recalled. It breaks on the authority (D08-N-003), the number of statements (D08-N-011) and the times in the email (D08-N-012).

#### Coverage

- 24 screens and 167 applicable states. I looked at every state in at least one frame, normally the English light one, mostly on contact sheets.
- I read the Russian, Latvian, dark and plain text forms of selected states only, not of every state. I kept no exact count of the frames I opened. It is well below the 771 frames of the group.
- States not opened at all: none.
- Forms not opened: the 390 and 768 frames of the web pages, except a few of D08-INBOX, D08-EXPORT-RECEIPT and D08-NOTIF-PREFS. The dark web pages, except D08-INBOX/decision and partial, D08-EXPORT-RECEIPT/choose and failed, D08-NOTIF-PREFS/default and email-problem, and D08-LIVE-NOTICE/decision.
- The width of all 771 frames was measured from the image size. That finds side scroll, not text cut inside the page.
- Keyboard, focus and screen reader behavior cannot be judged from frames.

#### Good

- The unknown-outcome email is right: do not book again, what is reserved, until when, and one more message will follow.
- A stored notice is never counted as a confirmation, in the email, the terminal and JSON.
- The plain text emails say the same as the HTML ones in the frames I compared.
- The terminal reads without color at 80 columns, and exit codes are explained in words.
- Agent messages are plain statements with a stable code and one row that says what the agent may do.
- The masked export names what is hidden and what is kept, with the same four fields everywhere.
- The notification settings say which kinds cannot be changed here and why.

<a id="d10-d11-d16"></a>

### D10, D11 and D16 re-audit (reviewer d10-d11-d16)

Evidence: frames of run 52884267552, commit 19ac4dd. Frame paths are relative to the frames folder.

#### Verdict

Not ready for the owner's approval: the stop pages and the confirmations are now honest, but one page still states the end of access falsely, and paths J01, J02, J09, R7 and K02 break. The worst three things are these: a new owner is told that Atlas has no access anywhere while two of three services have not confirmed (D10-N-001); "Revoke Hotel Linden" and "Dispute the block" open pages about another service; and nine screens turn "no answer in 10 seconds" into "nothing was sent and nothing changed". On phones text is printed over text on the stop pages and on the profiles, and 22 frames are wider than their window.

#### Earlier findings

| ID | Was | Now | What the frame shows | Frame |
|---|---|---|---|---|
| A-003 | INSTANCES and AGENT revoked claim an end everywhere | Fixed | "One of three services has confirmed the end of access so far". Three parts: "Stopped at PactLatch", "Confirmed by each service" with a row and a time each, "Already sent". "Cancellation: Not promised". | D10-AGENT/revoked/1280_light_en.png, D10-INSTANCES/revoked/1280_light_en.png |
| A-004 | Partial pages draw a value they say they lack | Partly | "Did not load" stands in the place of the missing part. PROFILES/partial still draws "Contributor, marked as an agent" under it. | D10-AGENT/partial/1280_light_en.png, D16-PROFILES/partial/1280_light_en.png |
| A-005 | Links to undrawn groups | Fixed | The D13 pages the stop pages lead to exist and continue the same revocation. | D13-REVOCATION/summary-1-of-3/1280_light_en.png |
| A-006 | No hash of the brief in the run | Cannot tell from frames | A matter of the build record. | none |
| A-007 | Frames wider than the window | Not fixed | New cases: 22 frames of 12 states in my screens are wider than their window, by the run's own width list and by PNG width. | D16-SIMULATION/ready/768_light_ru.png, D16-WIZARD/done/320_light_ru.png |
| A-008 | Inventory lacks right and focus | Cannot tell from frames | A matter of the inventory. | none |
| A-009 | No keyboard, zoom or screen reader check | Cannot tell from frames | A matter of a manual check. | none |
| A-010 | Normal states with no action | Fixed | TRANSFER/awaiting has "Withdraw the offer". LINK/handoff has "Go to Quay Forum" and "Cancel". INSTANCES/suspended keeps a single action, see below. | D10-TRANSFER/awaiting/1280_light_en.png, D11-LINK/handoff/1280_light_en.png |
| A-011 | No state for a write that failed | Fixed | TRANSFER, SIMULATION, LINK, DEVICE, REGISTER, SERVICE-ROLE, WIZARD, CARD and PUBLISHERS have a "not sent" state with the input kept. The wording is a new fault, see below. | D10-TRANSFER/not-sent/1280_light_en.png, D16-SIMULATION/import-not-sent/1280_light_en.png |
| A-012 | Rights no screen needs | Cannot tell from frames | A matter of the inventory. | none |
| A-013 | Forbidden pages give no next step and print the identifier | Partly | The address is shortened to `/agents/…`. "Whom to ask: The person who gave you this address" is generic. SIMULATION is better: "An owner or an administrator of your organization". | D10-AGENT/forbidden/1280_light_en.png, D16-SIMULATION/forbidden/1280_light_en.png |
| A-014 | Standard states are one template | Partly | TRANSFER/stale and SIMULATION/stale speak of their own page. SIGNIN/stale and reopen are right. AGENT, REGISTER, CONNECT, LINK and DEVICE are the shared sentences. DEVICE/stale shows "47 minutes old" above a code that lives 10 minutes. | D11-DEVICE/stale/1280_light_en.png, D10-TRANSFER/stale/1280_light_en.png |
| A-015 | Loading does not keep the shape | Partly | A dashed skeleton with a caption per page. AGENT is 1,157 px against 1,657 loaded. No strip and no table shape. | D10-AGENT/loading/1280_light_en.png |
| A-016 | One trace for every page, weak Retry | Fixed | A trace per page, "Asked for", an accent Retry. EMBED still has a small text link. The Russian row is a calque: «Запрошено: Загрузить: агент». | D10-AGENT/error/1280_light_en.png, D11-EMBED/error/1280_light_en.png |
| A-017 | The dialog needs a script to be modal | Cannot tell from frames | Frames show the dialog open with focus on the refusal. | D10-AGENT/revoke-confirm/1280_light_en.png |
| A-018 | The theme control does not show its state | Fixed | "Light Dark", the current one underlined. | D10-AGENT/overview/1280_dark_en.png |
| A-019 | Half of the first phone screen is navigation | Fixed | Sections are closed at 320 and 390. The h1 starts near y=300. | D10-INSTANCES/list/320_light_ru.png |
| A-020 | Identifiers split inside the token | Partly | Fingerprints stay on one line in INSTANCES. "member-" / "42" still splits on SIGNIN/invited, and the address of the document breaks at 320 on CONNECT/discovered. | D10-INSTANCES/list/1280_light_en.png, D11-SIGNIN/invited/1280_light_en.png, D11-CONNECT/discovered/320_light_ru.png |
| A-021 | Code wraps inside values | Fixed | Code stays on one line and is cut at the edge of its box; the page keeps its width. Whether the box scrolls cannot be seen. | D16-WIZARD/unknown-system/320_light_ru.png, D10-PUBLISHERS/failed/320_light_ru.png |
| A-022 | Values not granted are struck through | Fixed | repeat: "Asked, not granted. Atlas cannot publish." in plain text. | D11-SIGNIN/repeat/1280_light_en.png |
| A-023 | One agent with several histories | Partly | The three services now agree. The times of the last action, the role, the number of instances and the end of version 1 still differ between pages. See the fixture findings below. | D10-AGENT/overview/1280_light_en.png, D13-CONNECTIONS/by-agent/1280_light_en.png |
| A-024 | «Отказать» instead of «Отказаться» | Fixed | «Отказаться» on SIMULATION, TRANSFER and DEVICE. | D11-DEVICE/review/320_light_ru.png |
| A-026 | One fact under two names in RU and LV | Partly | SERVICE-ROLE is fixed: «Рабочая» in the header and the form. New in Latvian: one verb for a pause and for the final stop. | D11-SERVICE-ROLE/assign/320_light_ru.png, D10-PASSPORT/owner-view/390_light_lv.png |
| A-027 | Untranslated file control | Fixed | «Выбрать файл», «Файл не выбран». | D16-SIMULATION/empty-sample/320_light_ru.png |
| A-028 | Notes of the checker | Cannot tell from frames | A matter of the lint record. | none |
| A-070 | Pause, rotation, exclusion and transfer state an effect at others as fact | Partly | keys-lost, rotated, suspended and TRANSFER/completed now use the three parts. PASSPORT pauses do too. TRANSFER/accepted and incoming repeat the fault, see D10-N-001. SERVICE-ROLE/role-ended has none of the parts. | D10-TRANSFER/completed/1280_light_en.png, D10-TRANSFER/accepted/1280_light_en.png |
| A-150 | Simulation: changes do not stand out, no period, no time | Fixed | Changed rows are bold with a ring and "Changed", rows open, period 1 to 27 Dec, report time 28 Dec 09:40 EET. | D16-SIMULATION/ready/1280_light_en.png |
| A-151 | An unknown version is only a sentence, limits are buried | Fixed | "WordPress 6.8 is not verified", "Check again", a page for the re-check. Limit and Valid until lead. New faults below. | D16-WIZARD/compat-unknown/1280_light_en.png, D16-WIZARD/compat-check/1280_light_en.png |
| A-162 | "Every key is lost" has no confirmation | Fixed | An alert dialog, ink "Exclude both keys", focus on "Keep the keys", consequences beside each. | D10-INSTANCES/keys-lost-confirm/1280_light_en.png |
| A-163 | The former owner is sent to Atlas | Fixed | "What you still see" and "Open the history". | D10-TRANSFER/completed/1280_light_en.png |
| A-164 | An address reveals its holder, an offer cannot be withdrawn | Fixed | "The person at this address signs in and decides". "Nothing about an account is shown". "Withdraw the offer" and a withdrawn state. | D10-TRANSFER/start/1280_light_en.png, D10-TRANSFER/awaiting/1280_light_en.png |
| A-165 | Pause and final revocation cannot be told apart | Partly | owner-view is right: "Pause: Temporary", "Revoke: Final … You are asked again first", ink "Stop all access", rings. A bare switch "Access for Quay Forum" stays on the two recipient pages. | D10-PASSPORT/owner-view/1280_light_en.png, D10-PASSPORT/recipient-forum/1280_light_en.png |
| A-166 | Three lists for one disclosure | Partly | REGISTER, SIGNIN, LINK, DEVICE, PASSPORT/withheld and SANDBOX share five rows. recipient-forum lacks the mark and adds the role and the date of registration. The next page, D12-CONSENT/requested-granted, omits "Owner confirmed" and says "Nothing else". | D11-REGISTER/review/1280_light_en.png, D10-PASSPORT/recipient-forum/1280_light_en.png, D12-CONSENT/requested-granted/1280_light_en.png |
| A-167 | The service view calls a version a fact | Fixed | "Domain confirmed" and "2.1, not verified" with their rings. | D16-SANDBOX/service-side/320_light_ru.png |
| A-168 | The embed is never drawn beside a normal sign in | Fixed | The host form "For people", then the marked PactLatch frame with two buttons. | D11-EMBED/both/1280_light_en.png |
| A-169 | The policy outcome is a dead end | Fixed | Two offered paths as buttons with their effect. The service role is a dashed button with "Not offered to a personal agent" and the reason. | D11-CONNECT/policy-choice/1280_light_en.png |
| A-170 | A lost record and a dispute are one state | Fixed | Two pages. Disputed names the other side, who decides, "Decision by 5 Jan 2027, 14:10 EET", and "Prove the domain again". | D10-PUBLISHERS/domain-disputed/1280_light_en.png |
| A-171 | AGENT-LOGIN models and choose | Cannot tell from frames | D16-AGENT-LOGIN is outside my scope. | none |
| A-172 | The sandbox lacks three states | Fixed | Metadata check, repeat sign in and log are drawn in a walk of five steps. | D16-SANDBOX/metadata-check/1280_light_en.png, D16-SANDBOX/log/1280_light_en.png |
| A-173 | Stop actions vanish, two screens cannot be found | Partly | stale keeps Pause and Revoke, suspended has Revoke, the overview links the card and the transfer. partial drops both stop buttons. | D10-AGENT/stale/1280_light_en.png, D10-AGENT/partial/1280_light_en.png |
| A-174 | The card preview does not preview, an unverified version has no way out | Partly | VERSIONS/unverified is fixed: who can confirm, how, what to do. The false claim on the card is gone. The preview is still a strip of four fields and the directory shows another text. | D10-VERSIONS/unverified/1280_light_en.png, D10-CARD/preview/1280_light_en.png |
| A-175 | PUBLISHERS: the fixture contradicts itself | Partly | One agent of the owner, a Domain field, one environment. The page still tells the owner both that only the publisher can act and that he must prove the domain. | D10-PUBLISHERS/list/1280_light_en.png, D10-PUBLISHERS/domain-disputed/1280_light_en.png |
| A-176 | Wrong word for the passport, three role names, no link to the rights | Partly | "Passport: Accepted by Quay Forum", "Agent member" across D11, "Decide the rights" leads to the consent, account-choice has two names. PASSPORT/recipient-forum still says "Member" and D07-WP-AGENTS and PROFILES say "Contributor". | D11-REGISTER/registered/1280_light_en.png, D11-SIGNIN/account-choice/1280_light_en.png |
| A-177 | A paused instance opens a connection | Fixed | Asked by the active Laptop. A new state refuses the paused Server: "Connection: Not created", "Hotel Linden received: Nothing". | D11-DEVICE/review/1280_light_en.png, D11-DEVICE/paused-instance/1280_light_en.png |
| A-178 | Refusals and waits without a next step | Fixed | wrong-document: "Sign in again" and what to check. invited: accept and refuse with effects. suspended: "You alone" can admit it, "Open the paused connection". handoff has both buttons. | D11-SIGNIN/wrong-document/1280_light_en.png, D11-SIGNIN/invited/1280_light_en.png, D11-LINK/handoff/1280_light_en.png |
| A-179 | A test result overstated, requirements differ | Fixed | "L1 works in the test environment", "Live environment: Not switched on", a step to live. PHP 8.2 on all pages. empty has "Start the setup". | D16-WIZARD/done/1280_light_en.png, D16-PROFILES/empty/1280_light_en.png |
| Q-001 | Standard states say nothing of their screen | Partly | Error and loading name their page. Stale, offline, reopen and forbidden are mostly shared sentences. | D11-LINK/offline/1280_light_en.png |
| Q-004 | The key number is not the heaviest | Fixed | SIMULATION: the new value is bold, the old one is not. | D16-SIMULATION/ready/1280_light_en.png |
| Q-006 | A ring does not repeat its word | Partly | Rings are now present. The dotted ring still means paused, none, not verified, loading, off and no connection. "None" has an ink ring in TRANSFER/refused and a dotted ring in awaiting. EMBED repeats the mark on each button. | D10-TRANSFER/refused/1280_light_en.png, D10-TRANSFER/awaiting/1280_light_en.png |
| Q-007 | The decision is drawn four ways | Partly | AGENT, INSTANCES, LINK, DEVICE, REGISTER and CARD have equal buttons with their effects. PROFILES/upgrade and downgrade have an accent button beside a text link "Cancel". | D16-PROFILES/upgrade/1280_light_en.png, D10-AGENT/revoke-confirm/1280_light_en.png |
| Q-010 | Numbers far from their labels | Not fixed | SIMULATION/partial-coverage keeps its numbers about 1,150 px from the labels. | D16-SIMULATION/partial-coverage/1280_light_en.png |
| Q-014 | The seal and the level list on every page | Partly | Gone from WIZARD. Still on 9 of 13 states of PROFILES, where the list is the content. | D16-WIZARD/goal/1280_light_en.png, D16-PROFILES/current/1280_light_en.png |
| Q-017 | Notes about the mock up in the product voice | Partly | The story inside the embed is gone. "Simulation. What the system does next" and "Demonstration story" stay inside product pages. | D16-PROFILES/upgrade/1280_light_en.png, D11-DEVICE/code/1280_light_en.png |
| Q-018 | Notices hug their text | Not fixed | Rules end at 653, 759, 916 and 992 px on states of one screen. | D11-LINK/error/1280_light_en.png |
| Q-025 | Reference text repeats and buries the decision | Partly | extension-requested has its button under the lead, and repeat is one line. REGISTER/review, SIGNIN/first, LINK/confirm and DEVICE/review still repeat it in full. At 320 ru "Register Atlas" is near y=2,220. | D11-REGISTER/review/320_light_ru.png, D10-PASSPORT/extension-requested/320_light_ru.png |
| Q-026 | Small text links for final acts | Fixed | Full buttons on INSTANCES, AGENT and PASSPORT, accent Retry. | D10-PASSPORT/owner-view/1280_light_en.png |
| Q-032 | One fact among twenty | Partly | The four cell strip leads. "Nothing was tested" still stands above "Pass", and 11 of 15 cells say "Contract tests only". | D16-WIZARD/compat-check/1280_light_en.png |
| Q-056 | TRANSFER: small untruths | Fixed | "The receiver did not decide in time", one deadline 5 Jan 13:23, the history described. | D10-TRANSFER/expired/1280_light_en.png |
| Q-057 | recipient-forum: small faults | Partly | "Never receives" is said once. "Allowed" still holds "Publish posts Not granted", and the tab "Paper Lantern" has no state. | D10-PASSPORT/recipient-forum/1280_light_en.png |
| Q-058 | A domain in the body face, a row that wraps | Partly | REGISTER is mono. The last row of LINK/confirm still wraps. The card and CONNECT/incompatible use the body face. | D11-LINK/confirm/1280_light_en.png, D10-CARD/preview/1280_light_en.png |
| Q-059 | AGENT-LOGIN choose | Cannot tell from frames | Outside my scope. | none |
| Q-060 | goal repeats its choice | Fixed | One radio group. | D16-WIZARD/goal/1280_light_en.png |

#### New findings

| ID | Priority | Screen | State | Evidence (frame, what it shows) | Effect | Fix |
|---|---|---|---|---|---|---|
| D10-N-001 | P0 | D10-TRANSFER | accepted, incoming | D10-TRANSFER/accepted/1280_light_en.png: "It is an identity with no authority: it has no access anywhere until you connect a service", "Connections: No access", 14:10. D10-TRANSFER/completed/1280_light_en.png at the same minute: "One of three services has confirmed the end". incoming promises the same. | The new owner is told that nobody can act through Atlas while two services have not confirmed. | Say "PactLatch gives Atlas no access". Add "1 of 3 services has confirmed the end of the earlier access", with the rows. |
| D10-N-002 | P1 | D10-TRANSFER, D10-AGENT, D09-NEW | accepted, no-access, created | D10-TRANSFER/accepted/1280_light_en.png: "Instances: None yet", owner Noor Haddad. Its next page D10-AGENT/no-access/1280_light_en.png: Alex Morgan, "1 active, 1 paused". D09-NEW/created shows one installation, and the next step of J01 is the same page. | After a transfer the new owner sees the old owner's name and keys that were said to be excluded. | A no-access page for each origin, with the right owner and instances. |
| D10-N-003 | P1 | D10-AGENT, D10-TRANSFER, D10-INSTANCES | revoked, completed, the stop pages | D10-AGENT/revoked/320_light_ru.png, D10-TRANSFER/completed/320_light_ru.png: the name "Hotel Linden" is printed over by «Уведомление сохранено, не проверено». Fine at 320 en, 390 lv and 768 ru. The same on D10-INSTANCES revoked, suspended, keys-lost and rotated at 320 ru. | On a phone in Russian the owner cannot read which service has not confirmed. | Stack the name and the status under each other on a narrow page. |
| D10-N-004 | P1 | D16-SIMULATION | ready, partial, offline, reopen | D16-SIMULATION/ready/768_light_ru.png is 830 px wide, partial 810. The Reason column is cut. | The reason of a changed decision cannot be read without sideways scroll. | Stack the table as records at 768. |
| D10-N-005 | P1 | D16-WIZARD, D16-SANDBOX, D16-PROFILES, D11-SIGNIN | done; owner-side, service-side, log, quota-exhausted; upgraded, downgraded; suspended | D16-WIZARD/done/320_light_ru.png 467 px, text and the main button cut. D16-SANDBOX/service-side/320_light_ru.png 371 px, button cut; 330 px in English; quota-exhausted 430 px at 390 lv. PROFILES 365 px. SIGNIN/suspended 394 px at 320 ru. | Long buttons push the page wider than the phone. The result of the setup cannot be read. | Let buttons wrap. Add a width check to CI. |
| D10-N-006 | P1 | D10-INSTANCES | list | D10-INSTANCES/list/1280_light_en.png: Server is paused and has no action. The text says it is "restored only from this state, by the owner". Only Laptop has buttons. | A paused installation can be neither restored nor revoked. The safe direction is missing for the key most likely to be in doubt. | "Restore" and "Revoke" on the row of Server. |
| D10-N-007 | P1 | D10-INSTANCES | revoked, suspended, keys-lost | D10-INSTANCES/revoked/1280_light_en.png: the row still reads "may act at all 3 services" or "may only read at the 3 services" beside "Revoked at PactLatch" and "Excluded". | One row says both that the key is stopped and that it may act. | Replace the right with "Had: …" once a key is stopped. |
| D10-N-008 | P1 | D10-TRANSFER, D10-CARD, D10-PUBLISHERS, D11-REGISTER, D11-SERVICE-ROLE, D11-LINK, D11-DEVICE, D16-WIZARD, D16-SIMULATION | all the "not sent" states | D11-REGISTER/not-sent/1280_light_en.png, D10-CARD/publish-not-sent/1280_light_en.png, D10-TRANSFER/not-sent/1280_light_en.png: "PactLatch did not answer in 10 seconds, so nothing was sent and nothing changed." | No answer is given as proof that nothing happened. An offer, a card or a registration may have gone out. The page states an unknown outcome as known. | "We got no answer, so we do not know. Check the state, or send again: a repeat is not done twice." |
| D10-N-009 | P1 | D10-PUBLISHERS | verify | D10-PUBLISHERS/verify/1280_light_en.png: two code blocks with no label. "File at a well-known address" with no address anywhere. | A person cannot use the file method, and must guess which block is for DNS. | A label on each block and the full address of the file. |
| D10-N-010 | P1 | D16-WIZARD | metadata-failed | D16-WIZARD/metadata-failed/1280_light_en.png: "Add the issuer to the trusted list". The only control is "Check again". | The setup stops here: the page names the cure and gives no way to it. | A button that opens the trusted list, and a way back to the step. |
| D10-N-011 | P1 | D16-PROFILES, D07-WP-AGENTS | downgraded, profile-switched | D16-PROFILES/downgraded/1280_light_en.png: version 3, limited to L2. The next page D07-WP-AGENTS/profile-switched/1280_light_en.png: L2, L3 and L4 "On, added now", version 2. | A person who has just switched actions off sees them on. | Send the button to the state after the downgrade. |
| D10-N-012 | P1 | D16-PROFILES | upgrade, upgraded | D16-PROFILES/upgrade/1280_light_en.png: "The step grants nothing", "Not asked yet". Its button leads to D16-PROFILES/upgraded/1280_light_en.png: the right was given 29 Dec 13:23 and "Order #1042" is done. | One press seems to give a right to spend 50.00 EUR and to place an order. | Show the state right after the change first. |
| D10-N-013 | P1 | D10-PASSPORT, D13-REVOKE | owner-view, scope | D10-PASSPORT/owner-view/1280_light_en.png: "Revoke Hotel Linden", "Revoke Paper Lantern". All lead to D13-REVOKE/scope/1280_light_en.png: nothing chosen, "One connection: Atlas at Quay Forum, as member-42". Neither of the two others can be chosen. | A person who presses Revoke for the hotel can end only the forum's access, or everything. | Open the page with the named connection chosen, or let the person pick it. |
| D10-N-014 | P1 | D10-PUBLISHERS | list, empty | D10-PUBLISHERS/list/1280_light_en.png: no "Prove a domain". The proof page is reached only after a loss, a dispute or a failure. | A publisher with a new domain cannot start. | A button on the list. |
| D10-N-015 | P1 | D10-CARD, D14-DIRECTORY | preview, published, card | D10-CARD/preview/1280_light_en.png: "The card as the directory shows it", "Books travel and drafts forum replies". D14-DIRECTORY/card/1280_light_en.png: "Errands for one person: travel, stays and small orders", as of 12 Dec 2026, "what its publisher chose to publish". | The owner agrees to one public text and another is public, under the publisher's name. | One card and one source for all three pages. |
| D10-N-016 | P1 | D11-REGISTER | submitting | D11-REGISTER/submitting/1280_light_en.png: "Created so far: Nothing" beside "Sent" and "Waiting for the answer of Quay Forum". No state for an answer that never comes, and no real control. | The page claims what only the forum knows. | "Created: not known yet". A state for an unknown outcome. "You can leave, the result is kept". |
| D10-N-017 | P1 | D11-SERVICE-ROLE | role-ended | D11-SERVICE-ROLE/role-ended/1280_light_en.png: "Next admission: Refused", "cannot be used". No confirmation by Quay Forum, no open session, no request already sent. | An effect at another party as fact. Same family as A-070. | The three parts, as on PASSPORT/forum-paused. |
| D10-N-018 | P1 | D11-SERVICE-ROLE | assigned | D11-SERVICE-ROLE/assigned/1280_light_en.png: the only button is "Open the agents". | An organization can give a role and sees no way to end it. | "End the role", with a confirmation. |
| D10-N-019 | P1 | D11-REGISTER, D11-SIGNIN, D14-APPEAL | blocked, compose | "Dispute the block" on D11-SIGNIN/blocked/1280_light_en.png leads to D14-APPEAL/compose/1280_light_en.png: "The incident of 22 Dec 2026 at Hotel Linden", `visitor-17`. | The block at Quay Forum cannot be disputed. The person files another appeal. | An appeal about this block, or a link to the forum's own procedure. |
| D10-N-020 | P1 | D11-SIGNIN | blocked | D11-SIGNIN/blocked/1280_light_en.png: "Quay Forum refused the sign-in" and "Quay Forum receives: Nothing". | To refuse, the forum had to receive the passport. A false statement on disclosure. | "This passport, and nothing after it". |
| D10-N-021 | P1 | D11-SIGNIN | error, loading | D11-SIGNIN/error/1280_light_en.png: the title "The same member came back" above "The request failed". | The title states a finished sign in that the page does not know. | "Sign in at Quay Forum". |
| D10-N-022 | P1 | D11-SIGNIN, D12-CONSENT | first, requested-granted | D11-SIGNIN/first/1280_light_en.png lists "Owner confirmed". D12-CONSENT/requested-granted/1280_light_en.png omits it and says "Nothing else". | The consent declares less than the service receives. | The same five rows on the consent. |
| D10-N-023 | P1 | D16-PROFILES | current, partial, stale, offline, reopen | D16-PROFILES/current/320_light_en.png: "Unavailable" is printed over "Observe:". D16-PROFILES/current/320_light_ru.png: «Недоступен» over «Режим наблюдения». | The one row that gives a reason cannot be read on a phone. The same fault as on the stop pages. | The state goes under the name when it does not fit. |
| D10-N-024 | P2 | D10-AGENT, D10-INSTANCES, D16-SIMULATION | partial | D10-AGENT/partial/1280_light_en.png: Pause and Revoke are gone though "The rest of this page is current". SIMULATION/partial loses Copy and Delete. | One missing part takes away the safe actions. | Keep every action that does not need the missing part. |
| D10-N-025 | P2 | D10-AGENT | revoke-confirm | D10-AGENT/revoke-confirm/1280_light_en.png: "Keep Atlas. Nothing changes. Atlas stays active". The same dialog opens from suspended. | False for a paused agent. | "Atlas stays as it is". |
| D10-N-026 | P2 | D10-INSTANCES | suspended | D10-INSTANCES/suspended/1280_light_en.png: the only button is "Restore Laptop". | No way to revoke, go back or follow the confirmations. | Add those three. |
| D10-N-027 | P2 | D10-AGENT and all its sub pages | all | D10-INSTANCES/list/1280_light_en.png: in "Agents / Atlas / …" the word "Atlas" is not a link. | No way back to the agent from its instances, card, versions or transfer. | Make it a link. |
| D10-N-028 | P2 | D10-TRANSFER | start | D10-TRANSFER/start/1280_light_en.png does not say that the keys of Laptop and Server are excluded and that three services are told. The full history of receipts going to the new owner is in small grey text. | The giver decides without the main effects. | Say both in the body, before the button. |
| D10-N-029 | P2 | D16-SIMULATION | stale | D16-SIMULATION/stale/1280_light_en.png: "No access has changed" directly above "Live policy now: A newer version approved by Mara Lind". No version number. | The two lines read as a contradiction. | "This report changed no access. The live policy is now version N". |
| D10-N-030 | P2 | D16-SIMULATION | all | D16-SIMULATION/ready/1280_light_en.png: no navigation, no breadcrumb, no way back to the policies. | A dead end after the report. | A breadcrumb to the policy. |
| D10-N-031 | P2 | D16-SIMULATION | ready, delete-confirm, deleted | ready says the sample is "deleted when the run ends". D16-SIMULATION/delete-confirm/1280_light_en.png: "the sample… deleted now". | Two statements on when a person's data is deleted. | One rule, one time. |
| D10-N-032 | P2 | D16-SIMULATION, D12-CONSENT | draft-copied, policy-activation | D16-SIMULATION/draft-copied/1280_light_en.png: "Shop orders, version 4", live version 3, Idris Vale. D12-CONSENT/policy-activation/1280_light_en.png: version 7 of "Travel and stores", version 6 in force, Mara Lind. | The check before a policy change does not lead to the change that was checked. | One policy in both. |
| D10-N-033 | P2 | D16-PROFILES, D07-WOO-SETUP | upgraded, installed | D16-PROFILES/upgraded: "Extended to L4". The next step of J02, D07-WOO-SETUP/installed/1280_light_en.png: "not connected to anything yet". | The path to a first order breaks in the middle. | Take installed out of the path: the button already leads to D07-WOO-AGENTS/profile-switched, which continues the story. |
| D10-N-034 | P2 | D16-WIZARD | package, compat-unknown | "Platform found WordPress 6.7" and D16-WIZARD/compat-unknown/1280_light_en.png "This site runs WordPress 6.8" on one site. "What still works: Agent sign-in that is already set up" where "no result exists". | A promise for a version the page says it knows nothing about. | "Not checked on 6.8". Another site for this state. |
| D10-N-035 | P2 | D16-WIZARD | compat-check, compat-unknown | D16-WIZARD/compat-check/1280_light_en.png: "Demonstration data: nothing was tested" above "Test result: Pass" and "Tested 3 Nov 2026". | The page contradicts itself on the one fact it is for. | Move the prototype note outside the page. |
| D10-N-036 | P2 | D16-SANDBOX | owner-side, service-side, block, reset | D16-SANDBOX/service-side/320_light_ru.png: `member-42` and rights "Given" before the walk registers the agent "for the first time". After block and reset the two views are the same. | The sandbox does not show the effect of what was done in it. | Two views for each step. |
| D10-N-037 | P2 | D10-CARD | unpublished, off | "Back to the card" on D10-CARD/unpublished/1280_light_en.png leads to D10-CARD/off/1280_light_en.png: "The default. You have never published a card." | False after a card was public. | "Unpublished by you, 29 Dec 2026". |
| D10-N-038 | P2 | D10-PASSPORT | withheld, optional-declined | D10-PASSPORT/withheld/1280_light_en.png: the forum asked for four things, the last "Name of the owner". D10-PASSPORT/optional-declined/1280_light_en.png: the same forum asked for four, the last "Contact address". | Two records of one request. The owner cannot tell what was asked. | One list with five rows on both. |
| D10-N-039 | P2 | D10-AGENT, D10-PASSPORT, D13-CONNECTIONS | overview, owner-view, by-agent | Last actions 29 Dec 13:23, 29 Dec 11:59, 28 Dec 09:40 on D10-AGENT/overview/1280_light_en.png; 11:42, 28 Dec 09:40, 27 Dec 16:05 on D13-CONNECTIONS/by-agent/1280_light_en.png. A pause at 12:00 with an action at 13:23 the same day. | The owner cannot check when an agent last acted. | One fixture and one clock. |
| D10-N-040 | P2 | D11-DEVICE | stale, offline | D11-DEVICE/stale/1280_light_en.png: "This is 47 minutes old" above "Valid for 9 minutes 40 seconds more". "Refuse" is removed. | A dead code is shown as live. | No countdown on old data. Keep "Refuse". |
| D10-N-041 | P2 | D11-DEVICE | paused-instance | D11-DEVICE/paused-instance/1280_light_en.png: "A paused installation cannot sign in, act or open a connection". | An absolute claim about services that have not confirmed. | "PactLatch refuses requests from a paused instance". |
| D10-N-042 | P2 | D11-DEVICE, D11-LINK | forbidden | D11-DEVICE/forbidden/1280_light_en.png: "Nothing more is shown" under "You came from Hotel Linden". | The page names what it says it does not reveal. | Drop the origin line. |
| D10-N-043 | P2 | D11-DEVICE | review and the five results | D11-DEVICE/review/1280_light_en.png: "You came from Hotel Linden, Domain confirmed". The code page says the person typed the address. | A checked origin is claimed where there was none. | "Request for Hotel Linden". |
| D10-N-044 | P2 | D11-LINK | confirm | D11-LINK/confirm/1280_light_en.png: "never receives: The owner's name" beside "Atlas acts for the account you have". | The service learns whose agent this is. The list reads as if it does not. | Add "that Atlas belongs to the holder of alex-m". |
| D10-N-045 | P2 | D11-LINK, D11-DEVICE | stale, offline, reopen | D11-LINK/stale/1280_light_en.png: no Cancel and no steps. reopen has a text link as refusal. | The refusal is weaker or absent. | The same decision block in every state. |
| D10-N-046 | P2 | D10-AGENT, D10-INSTANCES | revoked, list in Latvian | D10-AGENT/revoked/390_light_lv.png: "Apturēts" stands for stopped for good. D10-INSTANCES/list/390_light_lv.png: the same word for paused. I am not a native reader. | A final act and a pause share one word. | Two words, checked by a native reader. |
| D10-N-047 | P2 | D10-PASSPORT | recipient-forum, recipient-hotel | D10-PASSPORT/recipient-forum/1280_light_en.png: a switch "Access for Quay Forum" with no word on pause or revoke. | A control of unclear effect on a page about what the service sees. | Remove it. |
| D10-N-048 | P2 | D10-PASSPORT, D13-REVOCATION | stop-all-confirm | D10-PASSPORT/stop-all-confirm/1280_light_en.png: "Stays registered: an identity with no access anywhere" beside "It confirms on its own". The next page says "You revoked Atlas". | An absolute claim before any service confirmed, and two names for the act. | "PactLatch presents Atlas to no service". |
| D10-N-049 | P2 | D10-PASSPORT | offline, partial | D10-PASSPORT/offline/1280_light_en.png: "nothing is sent until the connection returns" above live Pause and Revoke. Both pages drop "Stop all access". | A person offline may believe that a pause worked. | Offline: buttons unavailable with the reason. Partial: keep the stop. |
| D10-N-050 | P2 | D10-PASSPORT, D10-VERSIONS, D10-PUBLISHERS | withheld, optional-declined, extension-requested, private, more-rights, unknown, the pauses | The inventory has no action to the first six. D10-PASSPORT/owner-view/1280_light_en.png shows no waiting request. The pauses have no way back but Resume and Revoke. | A waiting request cannot be found. | Links in the rows, a waiting mark, "Back to the passport". |
| D10-N-051 | P2 | D10-PASSPORT | shop-paused | D10-PASSPORT/shop-paused/1280_light_en.png: "Offline, no answer". It does not say that the shop may still accept actions. | The one case where access may go on is the least clear. | Say it, as hotel-paused does. |
| D10-N-052 | P2 | D10-PUBLISHERS, D10-VERSIONS | domain-disputed, domain-lost, unknown, unverified | D10-VERSIONS/unverified/1280_light_en.png: "The publisher alone. Neither you nor PactLatch can". D10-PUBLISHERS/domain-disputed/1280_light_en.png tells the same person "Prove the domain again". | The owner is and is not the publisher. | Say who holds the proof. |
| D10-N-053 | P2 | D10-VERSIONS, D12-CONSENT | more-rights, version-change | D10-VERSIONS/more-rights/1280_light_en.png: 2.2 declared by Alex Morgan, "Running now: Version 2.1". D12-CONSENT/version-change/1280_light_en.png: "Atlas was updated to version 2.2", said by the publisher. | Two authors and two running versions in one step. | One of each. |
| D10-N-054 | P2 | D10-PUBLISHERS, D14-TRUST | list, facts | D10-PUBLISHERS/list/1280_light_en.png: checked "again every day". D14-TRUST/facts/1280_light_en.png: "Until 27 Jan 2027, then read again". | Two rules for how long a proof holds. | One rule. |
| D10-N-055 | P2 | D11-REGISTER | cancelled | D11-REGISTER/cancelled/1280_light_en.png: "No account was created". The page serves both a cancel before sending and a withdrawal after it. | After a withdrawal the person is not told what the forum already has. | A "withdrawn" state. |
| D10-N-056 | P2 | D11-CONNECT, D11-REGISTER | partial, stale, offline | D11-CONNECT/partial/1280_light_en.png: "The rest of this page is current", but "Choose how to connect" is gone. REGISTER/stale drops Cancel too. | The next step vanishes with no reason. | Keep the button, unavailable, with its reason. |
| D10-N-057 | P2 | D11-CONNECT, D13-CONNECTIONS | incompatible, issuer-unknown | D11-CONNECT/incompatible/1280_light_en.png: Paper Lantern cannot be connected; its next page shows it "Active". D11-CONNECT/issuer-unknown/1280_light_en.png: the forum refuses `pactlatch.example`, which it accepts on REGISTER. | Pages in a row contradict each other. | Other services for these states. |
| D10-N-058 | P2 | D11-SERVICE-ROLE, D15-ORG-AGENTS | assign, assigned, role-ended | D11-SERVICE-ROLE/assigned/1280_light_en.png: "Quay Forum admits Courier" right after the press, no time and no confirmation. "Archive reader" here, "Reader at Quay Forum" on D15-ORG-AGENTS/list, where the ended role is still in force. | The acceptance by the forum is assumed. An ended role looks alive. | Two lines with times. One name, one row for the end. |
| D10-N-059 | P2 | D11-SIGNIN | reconnect | D11-SIGNIN/reconnect/1280_light_en.png: "Version 1: Ended 28 Dec 2026, 09:40 EET", "Version 2, active". Nothing on rights and no time for version 2. | The owner cannot tell whether the old rights came back. | The time and the rights in force. |
| D10-N-060 | P2 | D11-SIGNIN, D12-CONSENT | first, requested-granted | "Write drafts" and "Publish posts: Asked, not granted yet" on D11-SIGNIN/first/1280_light_en.png. "Prepare drafts" and "Cannot be granted here" on the consent. | One right with two names, and a decision that is promised and not offered. | One name. "Needs your approval each time". |
| D10-N-061 | P2 | D11-CONNECT | discovered | D11-CONNECT/discovered/1280_light_en.png: ten rows of facts before the one action at y=1,115. | A dense record buries the step. | Lead with the ways to connect. |
| D10-N-062 | P2 | D16-WIZARD, D03-COMPATIBILITY | compat-check, compat-unknown | "WordPress 6.7" on D16-WIZARD/compat-check/1280_light_en.png. "Open the registry" leads to "Example CMS compatibility" on D03-COMPATIBILITY/matrix/1280_light_en.png. | The entry cannot be found. | One name. |
| D10-N-063 | P2 | D16-WIZARD | package | D16-WIZARD/package/1280_light_en.png: "One prerequisite is missing", the only way is "Check again", and the next page has the plugin already working. | The step never passes and never installs. | A state with all checks passed and "Install the plugin". |
| D10-N-064 | P2 | D16-WIZARD | unknown-system | D16-WIZARD/unknown-system/1280_light_en.png: nine described steps, three commands, "Back". | Nothing is connected and no check gives a result. | A field for the schema, a result, a way on. |
| D10-N-065 | P2 | D16-SANDBOX | quota-exhausted, all | D16-SANDBOX/quota-exhausted/1280_light_en.png: "what is on the page stays readable", but the views are gone. One h1 on all 12 states. No link to the setup. | A false sentence and no next step. | Keep the last view. A headline per state. "Start the setup". |
| D10-N-066 | P2 | D16-SANDBOX | service-side, register | D16-SANDBOX/service-side/1280_light_en.png: "everything Quay Forum was given". D16-SANDBOX/register/1280_light_en.png: the forum "Checked the issuer". The issuer is not on the list. | A complete list that is not complete. The same gap is in every "receives" list. | Add the issuer to the shared list. |
| D10-N-067 | P2 | D16-PROFILES | downgrade, downgraded | D16-PROFILES/downgraded/1280_light_en.png does not name the right "Order up to 50.00 EUR", nor an order approved and not yet run. | Nobody can tell whether the right ends or returns. | A row for each. |
| D10-N-068 | P2 | D16-PROFILES | upgrade, partial | D16-PROFILES/upgrade/1280_light_en.png: "Being added" before anything is pressed. D16-PROFILES/partial/1280_light_en.png: "Did not load", then "Contributor, marked as an agent". | A plan shown as progress. A missing value shown as current. | "Will be added". "Did not load" alone. |
| D10-N-069 | P2 | D16-WIZARD, D16-PROFILES | done, upgrade | D16-WIZARD/done/1280_light_en.png: "1 test member, member-41". Its "Add a profile" opens a page about `member-42`, both registered 3 Nov 2026. | The member changes between two linked pages. | Lead to PROFILES/current. |
| D10-N-070 | P3 | D11-DEVICE | allowed | D11-DEVICE/allowed/1280_light_en.png: "Active since 14:10", then "EET" on the next line, no date. | A time parted from its zone. | Wider cell, add the date. |
| D10-N-071 | P3 | D11-LINK | confirm | D11-LINK/confirm/390_light_lv.png: "alex-" / "m." split and in the body face. | A name is hard to read. | Mono, no break. |
| D10-N-072 | P3 | D11-LINK | confirm, linked, not-sent | "Asked, not granted yet", "Granted" have no ring. D11-LINK/linked/1280_light_en.png | A state as a bare word. | Ring and word. |
| D10-N-073 | P3 | D11-LINK, D11-DEVICE | confirm, review | D11-LINK/confirm/1280_light_en.png: a hole in the right column, two table widths. | A ragged decision page. | One width. |
| D10-N-074 | P3 | D11-DEVICE | code, code-not-sent | "for example K7QF-2M9X" under a field that holds that code. D11-DEVICE/code/1280_light_en.png | The example is the real code. | Another example. |
| D10-N-075 | P3 | D11-DEVICE | code, review, paused-instance | "installation" and "instance" on one page. D11-DEVICE/review/1280_light_en.png | Two words for one thing. | One word. |
| D10-N-076 | P3 | D11-LINK | linked | D11-LINK/linked/1280_light_en.png: only "Return to Quay Forum", times with no date. | No path to end the link. | A link to the connection. |
| D10-N-077 | P3 | D11-EMBED | all | D11-EMBED/both/1280_light_en.png: a 384 px column at the left of a wide page. | The host page looks unfinished. | A plain host layout. |
| D10-N-078 | P3 | D11-LINK, D11-DEVICE, D11-EMBED | stale, allowed, both | RU «что-» / «то менять» split. LV has three words for sign in on one page. D11-EMBED/both/390_light_lv.png | Wording for a native reader. | Native edit. |
| D10-N-079 | P3 | D10-AGENT, D10-INSTANCES | revoked, revoke-confirm | "Confirmed by each service" stands over "Confirmed at 1 of 3 sites". "Enrol" is the British form. The dialog is 825 px tall. D10-INSTANCES/revoke-confirm/1280_light_en.png | Small slips. | "What each service says". One word for a service. US spelling. |
| D10-N-080 | P3 | D10-INSTANCES | list, rotation-overlap | D10-INSTANCES/list/1280_light_en.png leaves "EET" alone on a line. rotation-overlap has no way to stop the old key early. | Hard to scan. A leaked old key runs to the end of the overlap. | Wider column. "Stop the old key now". |
| D10-N-081 | P3 | D16-SIMULATION | ready | D16-SIMULATION/ready/1280_light_en.png: report made 28 Dec 09:40, "Model time 29 Dec 14:10". | The report is older than its own run. | One clock. |
| D10-N-082 | P3 | D10-PASSPORT | owner-view | D10-PASSPORT/owner-view/1280_light_en.png: eight buttons in four rows under the table, away from the rows they act on. Only Quay Forum has a "sees" button. | The right button must be searched for. | Pause and Revoke in each row. |
| D10-N-083 | P3 | D11-REGISTER | expired | D11-REGISTER/expired/1280_light_en.png: expired 29 Dec 14:10. moderation gives 5 Jan 2027. | The term does not match. | One term. |
| D10-N-084 | P3 | D11-REGISTER, D10-CARD | not-sent, publish-not-sent | "What you entered is kept" on pages with no field. D11-REGISTER/not-sent/1280_light_en.png | Template text. | Drop it. |
| D10-N-085 | P3 | D11-REGISTER | duplicate-callback | D11-REGISTER/duplicate-callback/1280_light_en.png: "two identical callbacks". | Developer words for a person. | "The answer came twice". |
| D10-N-086 | P3 | D11-CONNECT | partial | "The limits of the service did not load and is marked". D11-CONNECT/partial/1280_light_en.png | Grammar. | "are marked". |
| D10-N-087 | P3 | D11-SERVICE-ROLE | stale, offline, assign | D11-SERVICE-ROLE/stale/1280_light_en.png: "Refresh first" stands after Cancel. Text in "Resource scope" starts 4 px left of the selects. | The reason seems to belong to Cancel. An uneven form. | Put it under its button. One inset. |
| D10-N-088 | P3 | D10-PASSPORT | owner-view, recipient-hotel, hotel-paused | One right is "reserve", "Hold a stay" and "Reserve a stay". "Access on" and "Active" are one state. D10-PASSPORT/recipient-hotel/1280_light_en.png | One fact, several names. | One name each. |
| D10-N-089 | P3 | D10-PASSPORT | withheld | D10-PASSPORT/withheld/1280_light_en.png: 2,035 px, the withheld fact told three times. | A dense record. | Lead, one list, details on demand. |
| D10-N-090 | P3 | D10-PASSPORT | six states at 320 ru | D10-PASSPORT/owner-view/320_light_ru.png: the right margin is 8 px, not 16. | Uneven margin. | Let the longest button wrap. |
| D10-N-091 | P3 | D10-CARD, D10-VERSIONS | published, unpublished, history | Published and unpublished at one minute. LV says the verb twice: "Deklarēta / deklarēja īpašnieks". D10-VERSIONS/history/390_light_lv.png | Polish. | Two times. Native edit. |
| D10-N-092 | P3 | D16-WIZARD | poppy, compat-check, compat-unknown | poppy tells of an event with no time and no journal entry. "Back" on compat-check leads to package also from done. On D16-WIZARD/compat-unknown/320_light_ru.png "Check again" is near y=2,860. | Loose ends. | A time. Back to the origin. The action under the lead. |
| D10-N-093 | P3 | D16-PROFILES | upgrade, upgraded, downgraded | No level can be chosen alone. No way back to the profiles after a change. D16-PROFILES/downgraded/1280_light_en.png | Loose ends. | A choice of levels. A link back. |
| D10-N-094 | P3 | D16-SANDBOX | owner-side, service-side | "Read", "Draft", "Given" here; "Read threads", "Write drafts", "Granted" on LINK. D16-SANDBOX/owner-side/1280_light_en.png | One right with two names. | One name each. |

#### Paths

- **J01, R1, H1 Register an agent.** Breaks. D09-NEW/created → D10-AGENT/no-access: one installation becomes "1 active, 1 paused". D11-REGISTER/review → registered → D11-SIGNIN/first → repeat holds in names and duplicate-callback makes no second account (`member-42`), but the registration is dated 3 Nov while its proof is dated 29 Dec 14:15. D11-SIGNIN → D07-WP-AGENTS/member: the role changes from "Agent member" to "Contributor". D07-WP-AGENTS/blocked → D13-CONNECTIONS/by-agent: blocked at 14:10, still "Active" on the owner's list. D07-EMBED-AGENT/module-off holds: registration, sign in and block "Works", `member-42` with its history.
- **J02. Extend to a shop order.** Breaks at the first step. D16-PROFILES/upgrade → upgraded: "Not asked yet", then the right is given and order #1042 is done. upgraded → D07-WOO-SETUP/installed: "not connected to anything yet". D07-WOO-AGENTS/profile-switched itself holds and is the best page of the path: `member-42`, version 2, 28 Dec 09:40, no right to order. D11-SIGNIN/existing-connection → D12-CONSENT/requested-granted: the page asks for three forum rights, never "Order up to 50.00 EUR". The next decision page D01-APPROVE/one-time is a flight at Linnet Air for 199.00 EUR. From there D01-RESULT/committed-match → D01-RECEIPT/effect-match → D13-ACTIVITY/basis holds well (206.00 EUR, `op_9f3k7c2a`), but for the flight, not for the shop order. D12-CONSENT/denied is clear. D07-WOO-LIFE/disabled says order #1042 "still waits".
- **J09, H6 Leave with the data.** Breaks. D10-PASSPORT/owner-view offers neither an export nor a move to another issuer, so D15-PRIVACY/export and D15-MIGRATION/plan have no door here. D15-MIGRATION/two-of-three → D11-SIGNIN/reconnect: the forum moved on 29 Dec 14:21 to `id.fernhill.example`; reconnect says version 1 ended 28 Dec 09:40 and names no issuer. two-of-three, resumed and site-declined agree with each other and are good.
- **R2 One agent, separate names.** Holds from D10-PASSPORT/recipient-forum to recipient-hotel: another name, nothing of the other service. Weak after that: D15-ISSUERS/own is another organization, and D11-SIGNIN/first names no issuer. D11-CONNECT/issuer-unknown refuses `pactlatch.example`, which the same forum accepts on REGISTER. D15-ISSUERS/unknown-request is clear but about a third issuer.
- **R7. Change of profile.** Breaks. D16-PROFILES/current (version 1) → upgraded (2) → downgraded (3, L2) holds. D16-PROFILES/downgraded → D07-WP-AGENTS/profile-switched shows L3 and L4 "On, added now", version 2. D07-CMS-AGENTS/profile-switched shows the right picture (L3 and L4 "Switched off now", version 3) for another member. D13-ACTIVITY/timeline shows no profile change.
- **K02 Simulation.** The states hold: sums 100, coverage 90 of 100, "No access has changed", "Copy the draft policy". Breaks at D16-SIMULATION/draft-copied → D12-CONSENT/policy-activation: another policy, version and person.
- **K05 Compatibility in the setup.** Holds from D16-WIZARD/compat-check to compat-unknown: limit, end date, evidence level, a re-check. The unknown state is on another WordPress version than the same site has in package.
- **D10-AGENT/revoke-confirm → revoked → D13-REVOCATION/summary-1-of-3** holds: 12:00, Quay Forum confirmed 12:01, Hotel Linden stored, Paper Lantern unreachable.
- **D11-SIGNIN/suspended → D10-PASSPORT/forum-paused** holds: 12:00, confirmed 12:01.
- **D10-PASSPORT/owner-view → D13-REVOKE/scope** breaks: Revoke Hotel Linden arrives at a page that offers only Quay Forum.
- **D11-SIGNIN/blocked → D14-APPEAL/compose** breaks: another incident at another service.

#### Coverage

- **States:** 261 of 261 drawn states of my 18 screens were opened at 1280 light English. AGENT 14, INSTANCES 18, PASSPORT 18, CARD 11, VERSIONS 12, PUBLISHERS 17, TRANSFER 16; CONNECT 12, REGISTER 17, SIGNIN 15, SERVICE-ROLE 10, LINK 12, DEVICE 14, EMBED 8; WIZARD 21, SANDBOX 12, PROFILES 13, SIMULATION 21. No state is unopened at that width.
- **Frames:** about 515 of my screens, some only in part. I opened AGENT, INSTANCES, TRANSFER and SIMULATION myself (about 100 frames). Helpers opened the others: 127, 113, 116 and 62.
- **What I saw myself:** at least one frame behind every P0 and P1. For findings of P2 and P3 on PASSPORT, CARD, VERSIONS, PUBLISHERS, CONNECT, REGISTER, SIGNIN, SERVICE-ROLE, LINK, DEVICE, EMBED, WIZARD, SANDBOX and PROFILES I often rely on the notes of a helper.
- **Neighbour pages for the paths:** about 50 frames in D01, D02, D03, D07, D09, D12, D13, D14 and D15. Every step of J01, J02, J09, R1, R2, R7, H1 and H6 was opened.
- **Other widths:** 320 Russian for the key states only. Not opened at 320 Russian: PASSPORT forum-paused, loading, forbidden; CARD offline, reopen, loading, error, forbidden; VERSIONS loading, error, forbidden; PUBLISHERS loading, error, forbidden, empty; PROFILES empty, loading, forbidden, error; CONNECT policy-choice was opened, its stale, offline, reopen and forbidden were not; most standard states of AGENT, INSTANCES, TRANSFER, SIMULATION, LINK, DEVICE and EMBED. 390 Latvian, 768 Russian and dark were samples.
- **Widths** come from the list of the run and from the size of each PNG, so they cover all frames, opened or not.
- **Cannot be judged from frames:** keyboard, screen reader, zoom, whether a code box scrolls, and focus outside the dialogs. D16-AGENT-LOGIN is outside my scope. I read Russian and Latvian as a non native reader.
- **The brief asks for more at 320 Russian** (every state with a table, a form or a long identifier). That part is not complete, as listed above.

#### Good

- The stop pages now tell the truth in three parts: what PactLatch stopped, what each service confirmed with its time, what was already sent.
- Final acts have a real confirmation: an effect beside each button, an ink button for the act, focus on the refusal.
- D10-TRANSFER start, awaiting and withdrawn say nothing about the receiver's account, and the offer can be taken back.
- D10-INSTANCES/rotated and rotation-overlap explain the change of a key without a gap in access.
- D10-PUBLISHERS/domain-disputed and D10-VERSIONS/unverified say who decides, by when and what the person can do.
- D11-LINK/handoff is a clear boundary: "PactLatch does not show that form and never sees your password".
- D11-DEVICE/paused-instance is a well made refusal.
- The seal in D16-PROFILES carries meaning: its bands are the levels that are on.
- D16-SIMULATION shows what changes, why, and what the sample does not cover.
- Dark pages are equal to light ones in every pair I opened. Partial pages mark the gap in its place.

<a id="d12-d13"></a>

### D12 and D13: independent re-audit

Evidence: frames of run 52884267552, commit 19ac4dd. Frame paths are relative to `run1/frames/`. Source and inventory were read only as a guide.

#### Verdict

These two groups are not ready for the owner's approval. They are drawn in full, and the main rule holds on most pages: what PactLatch stopped, what each service confirmed and what was already sent are three statements. The worst three things are: pages that state a revocation or an access they do not know (the email "Nothing was on its way" while a room request was sent, "Can" on an answer 47 minutes old, "Confirmed at 1 of 3 sites" on a page that is still loading); a story that contradicts itself from page to page (a fourth service, with a grant of 250.00 EUR, missing from the page that lists what revoking Atlas touches, a hotel verified on one page and not confirmed on the next, H2 and H4 that change their subject); and phone pages where the name of a service and its state are printed on top of each other, or the text is cut at 320.

#### Earlier findings

| ID | Was | Now | What the frame shows | Frame |
|---|---|---|---|---|
| A-001 (D12, D13 only) | P0, not drawn | Fixed | All six screens and all 123 states exist as pages with their own content, in six variants. | D13-REVOCATION/summary-1-of-3/1280_light_en.png |
| A-003 (it leads into D13) | P0 | Fixed | "Stopped at PactLatch", "Confirmed at 1 of 3 sites" with a row and a time per service, "Already sent". I judged D10-AGENT only, not D10-INSTANCES. | D10-AGENT/revoked/1280_light_en.png |
| A-004 (the rule for a partial page) | P0 | Partly | "Did not load" now stands in the cells of the missing part. But the grant page loses Pause and Revoke (N-014), and D13-REVOCATION leaves out a second missing row without naming it (N-043). | D13-CONNECTIONS/partial/1280_light_en.png |
| A-005 | P1 | Fixed | "Connections" leads to a real list with the section marked. The targets come from the inventory, I could not click. | D13-CONNECTIONS/by-agent/1280_light_en.png |
| A-006 | P1 | Cannot tell | Not visible in a frame. The record of the run would be needed. | none |
| A-007 | P1 | Not fixed | 32 frames of 21 states in these groups are wider than their window, up to 405 px at 320 (N-005). | D12-GRANT/hotel-limits/320_light_ru.png |
| A-008 | P1 | Cannot tell | The inventory has `focus` and `feature_state` on some states. A frame cannot show the rest. | none |
| A-009 | P1 | Cannot tell | A record of a keyboard, zoom and screen reader walk would be needed. | none |
| A-010 | P1 | Partly | I found no closed dead end. two-approvers, refreshing, applying, verifying and redelivering have only "Simulation" links (N-032). | D12-CONSENT/two-approvers/1280_light_en.png |
| A-011 | P1 | Not fixed | `error` is a failed load on all six screens. A revocation or a consent that was not sent is not drawn (N-012). | D13-REVOKE/error/1280_light_en.png |
| A-013 | P2 | Partly | "Whom to ask: The person who gave you this address", a Back button, short addresses. The person is not a role, and the sentence is wrong for a page reached from the product's own menu. | D13-REVOKE/forbidden/1280_light_en.png |
| A-014 | P2 | Partly | stale, offline and reopen are written per screen: "Stopping access stays available", "Nothing can be sent from here, a revocation included". Leads of stale and offline grants still speak as current. | D13-CONNECTIONS/stale/1280_light_en.png |
| A-015 | P2 | Partly | Some shape now (a circle and lines for a revocation), but D13-REVOKE has one box for six options. | D13-REVOKE/loading/1280_light_en.png |
| A-016 | P2 | Fixed | Six different trace IDs, for example `trc_dc9ef85f`; "To load the revocation"; Retry is a full accent button. | D13-REVOCATION/error/1280_light_en.png |
| A-017 | P2 | Cannot tell | A test without script would be needed. | none |
| A-018 | P2 | Fixed | "Light" or "Dark" is underlined and heavier. | D13-CONNECTIONS/by-agent/1280_dark_en.png |
| A-019 | P2 | Fixed | One closed line "Sections: Connections". | D13-CONNECTIONS/by-agent/320_light_ru.png |
| A-020 | P2 | Partly | Mono identifiers stay whole. In running text "member-" and "42" still split. | D13-ACTIVITY/after-revocation/320_light_ru.png |
| A-022 | P2 | Fixed | No struck text. "400.00" in grey beside "250.00" in bold. | D12-CONSENT/policy-narrowed/1280_light_en.png |
| A-023 | P2 | Not fixed | Three or four services, two end dates for one grant, two lengths of one grant (N-003, N-034). | D13-REVOKE/preview, D13-REVOKE/confirm-agent |
| A-024 | P1 | Partly | «Отказаться» in most of the flow. «Отказать во всём» and «Вы отказали» remain. | D12-CONSENT/requested-granted/768_light_ru.png |
| A-025 | P1 | Fixed | Receipt «Получена», notice «Сохранено», against «Проверено» for a check. | D13-ACTIVITY/basis/320_light_ru.png |
| A-026 | P2 | Partly | "300,00 EUR" is right in Russian and Latvian. Form fields keep "400.00". Version and revision, refuse and decline are still pairs. | D12-CONSENT/limits/320_light_ru.png |
| A-002, A-012, A-021, A-027, A-028 | P0, P2, P2, P2, P3 | Cannot tell | Nothing of the kind stands on these screens (no host mismatch, code block or file control). A-012 and A-028 are not visible in frames. | none |
| K01 row | A-001 and others | Partly | All nine states are drawn. The clock and the count break (N-006, N-007). | D13-REVOCATION/overdue/1280_light_en.png |
| K02 row (activation) | pending | Partly | Activation is drawn as its own approval. The report behind it is of another policy (N-011). | D12-CONSENT/policy-activation/1280_light_en.png |
| K03 row | A-001, A-107 | Partly | All seven levels are drawn, and a broader role never widens the grant. N-002 is a wrong value. | D12-GRANT/site-broader/1280_light_en.png |
| J03, R5 rows | first step pending | Partly | The first step is drawn and its next page is about another purchase. | D12-GRANT/hotel-limits, D01-APPROVE/changed-fee |
| J05 row | 11 of 15 pending | Partly | Every step is drawn. The count goes 2, 1, 1, 2, 3. | see Paths |
| J07 row | 2 of 8 pending | Partly | Drawn. The operation changes after the timeline. | see Paths |
| R3 row | 8 of 11 pending | Partly | Drawn. The last page tells another story. | see Paths |
| H2, H4 rows | 4 of 8, 2 of 4 pending | Partly | Drawn. The subject changes at most steps. | see Paths |
| Q-001 sameness | P1 | Partly | Notices are written per screen. error, forbidden and loading are still a template with a noun put in. | D13-ACTIVITY/forbidden/1280_light_en.png |
| Q-004 the key number | P1 | Partly | Head with the amount or the count is good ("24.00 EUR is left", "Confirmed at 2 of 3 sites"). On the connections list nothing stands out. | D12-GRANT/budget-low/1280_light_en.png |
| Q-005 accent for navigation | P1 | Partly | "Back to the receipt", "See each service", "Open the connections" carry the accent. | D13-ACTIVITY/basis/1280_light_en.png |
| Q-006 rings | P2 | Partly | One word has one ring more often. The dotted ring of "Ended", "Refused", "Still ended" is near invisible, so a settled fact has the weakest mark. | D13-ACTIVITY/after-revocation/1280_dark_en.png |
| Q-007 four forms of a decision | P2 | Partly | The four revocation dialogs are one component. Consent has a stacked and a side by side form. | D12-CONSENT/narrow, D12-CONSENT/requested-granted |
| Q-010 zone and columns | P2 | Not fixed | "2026, 14:12" and "EET" on the next line at 1280, with free space elsewhere. | D13-ACTIVITY/timeline/1280_light_en.png |
| Q-011 outcome in the head | P2 | Fixed | "The grant is in force", "You refused", "Two sites are overdue". | D13-REVOCATION/overdue/1280_light_en.png |
| Q-012 lists as pictures | P2 | Not fixed | Rows do not open. One row in five of the history opens its basis. No sort. | D13-ACTIVITY/timeline/1280_light_en.png |
| Q-016 leads on the layout | P2 | Partly | Most leads speak of the person. "The filters stay when you open this page again" remains twice. | D13-CONNECTIONS/filtered/1280_light_en.png |
| Q-017 prototype notes | P2 | Not fixed | "Simulation. What the system does next:", "A separate branch of the demonstration", "example period" stand in the page. | D13-REVOCATION/conflict/1280_light_en.png |
| Q-018 notices and tables | P2 | Not fixed | The notice ends at 1,040 px, the table under it at 1,216 px. | D13-CONNECTIONS/stale/1280_light_en.png |
| Q-019 dates | P2 | Partly | Years and zones are mostly there. The revocation pages give no date at all, "Until 31 Jan 2027" no time. | D13-REVOCATION/summary-3-of-3/1280_light_en.png |
| Q-020 specification language | P2 | Not fixed | "The chain rightly ends at the connection, and no empty receipt is made." | D13-ACTIVITY/sign-in-only/1280_light_en.png |
| Q-021 translated Russian | P2 | Partly | «Загружаем: отзыв.», «Цепочка законно заканчивается». I am not a native editor. | D13-ACTIVITY/sign-in-only/320_light_ru.png |
| Q-022 phone sheet | P2 | Not fixed | The sheet has only a top edge, and letters of the page show at its side. | D13-REVOKE/confirm-scope/320_light_en.png |
| Q-025 repeated disclosure blocks | P2 | Partly | `narrow` puts the decision first. requested-granted still prints each right twice. | D12-CONSENT/requested-granted/1280_light_en.png |
| Q-026 dangerous text links | P2 | Fixed | Every stop is a full ink button. Refresh and Retry in notices are still small links. | D12-GRANT/active/1280_light_en.png |
| Q-058 names in two faces | P3 | Not fixed | `member-42`, `visitor-17` and domains are in the text face on one line and monospaced on the next. | D13-REVOKE/confirm-scope/1280_light_en.png |
| Q-061 a head said twice | P3 | Not fixed | "Confirmed at 1 of 3 sites" is the crumb, the head and the head of the list. | D13-REVOCATION/summary-1-of-3/1280_light_en.png |
| General density and type of the critique | general | Partly | Type is disciplined. Many first screens hold 95 to 130 words (N-046). | D12-CONSENT/review/1280_light_en.png |

#### New findings

I looked at every P0 and P1 picture myself. Rows of P2 and P3 come from my own reading and from my helpers. "By the inventory" means the target of a link was read there, not clicked.

| ID | Priority | Screen | State | Evidence (frame, what it shows) | Effect | Fix |
|---|---|---|---|---|---|---|
| N-001 | P0 | D08-EMAIL-IDENTITY, D13-REVOKE, D13-REVOCATION | revocation-progress against confirmed, summary-1-of-3 | D08-EMAIL-IDENTITY/revocation-progress/html_600_light_en.png: "Sent before 12:00 EET: Nothing was on its way". D13-REVOKE/confirmed: "Already sent: A request to hold a room at Hotel Linden". | The owner is told by email that nothing is open while a room may be held. | Print the sent request and "outcome not known yet" in the email. |
| N-002 | P0 | D12-GRANT | refreshing | D12-GRANT/refreshing/1280_light_en.png: "Prepare drafts: Can, granted and allowed" on an answer "read 13:23 EET, 47 minutes ago". D12-GRANT/access-stale shows the same answer as "Waits, a write needs a fresh answer". | The page says Atlas may write while the product holds the write. | Show "Waits" for the write until the new answer is here. |
| N-003 | P0 | D13-REVOKE | preview, scope, confirm-scope against confirm-one, confirm-agent, result | D13-REVOKE/preview/1280_light_en.png: "Three services lose Atlas for good", no Linnet Air, "one command already sent". confirm-one: "Atlas stays connected to Linnet Air", a waiting booking and a sent command. confirm-agent: 4 grants, Linnet Air among them. | The page that promises "every service it touches" leaves out a service with a 250.00 EUR grant. One of the pages is false about the reach of a revocation. | Decide the fixture: a fourth connection on every page, or a flights grant at one of the three services. |
| N-004 | P1 | D13-REVOCATION | loading, error | D13-REVOCATION/loading/1280_light_en.png and error: head and crumb "Confirmed at 1 of 3 sites" over "Loading the revocation." and "The request failed". | A count of confirmations is stated when nothing was read. Close to P0: it is false whenever the true count differs. | Head "Revocation of Atlas" until the data is there. |
| N-005 | P1 | D12-CONSENT, D12-GRANT, D13-CONNECTIONS, D13-REVOCATION | 21 states, listed under Coverage | 32 frames are wider than the window. D12-GRANT/hotel-limits/320_light_ru.png is 405 px: the lead and both buttons are cut. D12-GRANT/revoked/320_light_en.png is 357 px: "What was stopped and what was ser". D13-REVOCATION/summary-3-of-3/320_light_ru.png is 371 px: check times cut. | Text, times and main buttons are cut on a small phone. In all the frames I looked at, a button that does not wrap stretches the page. | Let buttons wrap, with a maximum width of 100 percent. |
| N-006 | P1 | D13-REVOCATION | overdue against every later page | D13-REVOCATION/overdue/1280_light_en.png: "Overdue since 12:00:30 EET". summary-1-of-3, summary-2-of-3 and reopened (14:10 EET) show the same unconfirmed service with no word "Overdue". Quay Forum itself was verified at 12:01, after the limit. | By its own clock the state applies almost always and is shown once. The owner is not told that a service is late. | Keep "overdue since 12:00:30" on each unconfirmed row. Check the forum before 12:00:30. |
| N-007 | P1 | D13-REVOCATION | unreachable, from summary-2-of-3 and reopened | D13-REVOCATION/summary-2-of-3/1280_light_en.png: Hotel Linden "Verified 12:06 EET", link "Open Paper Lantern". Its target by the inventory, unreachable: "Confirmed at 1 of 3 sites", hotel "not applied". | A confirmed service becomes unconfirmed one click later. The stale page says "The count never goes down." | Draw unreachable at 2 of 3 with the hotel verified. |
| N-008 | P1 | D13-REVOCATION, D12-GRANT | applied-not-verified on four narrow frames; nine more states at 320 Russian; revoked-stored-only | D13-REVOCATION/applied-not-verified/320_light_en.png: "Linden" and "12:04 EET" share the same pixels. D13-REVOCATION/summary-1-of-3/320_light_ru.png: «Hotel Linden» under «Уведомление сохранено». In more frames the ring sits on the last letter ("Hote"). | Which service, and what it did, cannot be read. These are the two facts of the page. | Put the state under the name, as the closed rows already do. |
| N-009 | P1 | D12-CONSENT | version-change | D12-CONSENT/version-change/1280_light_en.png: the label of the copper button is wider than the pill. It reads "eep read and draft for version 2". | The main button of a consent cannot be read, on a desktop, in both themes. | Size the button to its label, or "Keep both rights". |
| N-010 | P1 | D12-CONSENT | narrow | D12-CONSENT/narrow/1280_light_en.png: "asks for three rights", then one button "Grant read and draft". requested-granted says "Decide on each right yourself: nothing is chosen for you". | Reading alone cannot be granted. The person gets a bundle chosen for them. | Grant and Do not grant beside each right. |
| N-011 | P1 | D12-CONSENT, D16-SIMULATION | policy-activation, ready | D12-CONSENT/policy-activation/1280_light_en.png: "Travel and stores", versions 6 and 7, Mara Lind. D16-SIMULATION/ready: Quay Forum, versions 3 and 4, Idris Vale. | The report behind the approval is about another policy of another organization. | One policy, one organization, one pair of versions in K02. |
| N-012 | P1 | D13-REVOKE, D12-CONSENT | error, revoking | D13-REVOKE/error/1280_light_en.png: "Asked for: To load the scopes of a revocation". No frame shows a revocation or a consent that failed when it was sent. | After pressing Revoke and getting a failure, the design does not say whether access stopped. | Draw it: the choice kept, "Not recorded. Atlas still has access.", the trace ID, Retry. |
| N-013 | P1 | D12-CONSENT, D05-POLICY-PUBLISH | policy-activation, confirm | D12-CONSENT/policy-activation/1280_light_en.png: "What you approve", "After your approval: a second person confirms". D05-POLICY-PUBLISH/confirm: "You are the author and cannot approve it." | One page says Mara approves, the next says she cannot. | "What you ask for" here. Keep "approve" for the second person. |
| N-014 | P1 | D12-GRANT | partial | D12-GRANT/partial/1280_light_en.png: "The rest of this page is current", and Pause and Revoke are gone. | A history that did not load takes away the stop. | Keep both buttons. |
| N-015 | P1 | D12-CONSENT | hotel-limits | D12-CONSENT/hotel-limits/1280_light_en.png: "no more than 300.00 EUR", button "Grant with both limits". No total and no number of bookings. | Read literally, any number of rooms at 299.00 EUR until 31 Jan 2027. The person does not know the most it can cost. | "One booking", "In total" and "Bookings", as on the flight request. |
| N-016 | P1 | D12-CONSENT | denied, after version-change | D12-CONSENT/denied/1280_light_en.png: "Still works: Everything you agreed to before this request". version-change: "the earlier consent does not pass to it", "Version 2.2 gets nothing at Quay Forum". | On this path the updated Atlas has no rights, and the page says the earlier rights work. | Write the row from the request that was refused. |
| N-017 | P1 | D13-REVOKE | confirm-agent | D13-REVOKE/confirm-agent/1280_light_en.png: "4 grants: End now, at each service". The note below: "Each service is told and confirms on its own." | It promises an outcome at each service before any has answered. | "Stop now at PactLatch; each service confirms on its own." |
| N-018 | P1 | D12-GRANT, D13-REVOKE | revoked, result | D12-GRANT/revoked/1280_light_en.png and D13-REVOKE/result: "one command had already left", "Not canceled by the revocation". No outcome, and no line on what Linnet Air confirmed. | Of the three parts of a stop, the middle one is missing and the third has no outcome. The owner may miss a charge. | Three rows: PactLatch, Linnet Air, already sent, each with a state and a time. |
| N-019 | P1 | D12-GRANT | budget-low | D12-GRANT/budget-low/1280_light_en.png: "A booking that costs more than 24.00 EUR will come to you" beside "Bookings: 2 of 2 made". | The number of bookings is used up, so every booking comes to the owner. The rule given suggests that small ones still pass. | Name the count as the limit that was reached. |
| N-020 | P1 | D12-GRANT | review-requested, from site-broader | D12-GRANT/review-requested/1280_light_en.png: "In effect meanwhile: Reading only". On site-broader, whose main button asks for this review, reading and drafts are both "Can". | Wrong access for one of its entries. | Take the values from the page of entry. |
| N-021 | P1 | D12-GRANT | diverged, site-broader | D12-GRANT/diverged/1280_light_en.png: "Narrow my grant to reading" is the accent button. By the inventory it opens resolved, with no question between. | A right is given up for good with one press. | The dialog used for a revocation. |
| N-022 | P1 | D13-REVOCATION, D14-APPEAL, D06-REVOCATIONS | overdue and the pages after it | D13-REVOCATION/overdue/1280_light_en.png: "Dispute the late confirmation". D14-APPEAL/compose: the incident of 22 Dec 2026, `tsg_5h2k9d`. D06-REVOCATIONS/appeal-linked: the agent Courier. The email: ownership of Atlas. | H4 changes its subject at every step. The dispute of a late service is not drawn. | Carry `rev_8d4s1k` and Hotel Linden through all four pages. |
| N-023 | P1 | D12-GRANT, D01-APPROVE | hotel-limits, changed-fee | D12-GRANT/hotel-limits/1280_light_en.png: Hotel Linden, 299.00 EUR, "See how a changed price is decided". D01-APPROVE/changed-fee: a Linnet Air flight, 199.00 to 206.00 EUR. | J03 and R5 start on one purchase and go on with another. | Start both from a flight grant, or leave the link out. |
| N-024 | P1 | D13-REVOKE, D06-RECONCILE | sent-in-flight, confirm | D13-REVOKE/sent-in-flight/1280_light_en.png: "Re-read the hotel's record", `op_2b7d4e1f`. D06-RECONCILE/confirm: Linnet Air, `op_4c8a1e6d`, 184.00 EUR, the operator Elin Sato. | The owner cannot find out what became of the room. The main button opens an operator page about another command. | A result page for the owner about this command. |
| N-025 | P1 | D13-REVOCATION, D06-REVOCATIONS | summary-2-of-3 against recovered, overdue | D13-REVOCATION/summary-2-of-3/1280_light_en.png: hotel verified 12:06 EET. D06-REVOCATIONS/recovered, after 12:44 EET: hotel "12 stored, Not confirmed". The late event of revision 11 comes at 12:09 here and at 12:50 there. | Owner and operator see different facts about one revocation. | One clock and one fixture for `rev_8d4s1k`. |
| N-026 | P1 | D13-ACTIVITY, D01-RESULT, D06-OPERATION | timeline, basis | D13-ACTIVITY/timeline/1280_light_en.png: "flight booked, 206.00 EUR", a receipt. D01-RESULT/stages, same `op_9f3k7c2a`: "Paid, the ticket is not confirmed". Next, D06-OPERATION/pending-verification is `op_5d2e9b7a` of another shop. | J07 cannot be followed. The history calls done what the page before calls open. | Keep `op_9f3k7c2a` and one state through J07. |
| N-027 | P2 | D13-CONNECTIONS, D13-ACTIVITY | by-agent, timeline | D13-CONNECTIONS/by-agent/1280_light_en.png: rows are not links; two links stand under the table, none for Paper Lantern. D13-ACTIVITY/timeline: only the first row opens its basis and receipt. | A grant and most receipts cannot be opened from the list. | Make each row open its grant, each receipt its page. |
| N-028 | P2 | D13-CONNECTIONS, D12-GRANT | sources-missing, difference, partial; hotel-limits, draft-no-publish, project-scope, aligned, unknown and others | D13-CONNECTIONS/partial/1280_light_en.png: no "Stop access", which stale and reopen have. D12-GRANT/draft-no-publish: "Until you revoke", no revoke control. | The stop is missing on pages where a person has a reason to use it. | "Stop access" on every page of a connection or a grant, except offline. |
| N-029 | P2 | D13-CONNECTIONS | filtered | D13-CONNECTIONS/filtered/1280_light_en.png: "Showing 1 of 3", then the ink button "Revoke every grant of Atlas". | The button reaches two services that the list hides. | Say "4 grants at all services" or leave it to the full list. |
| N-030 | P2 | D13-ACTIVITY | timeline, partial, stale, offline, reopen | D13-ACTIVITY/timeline/1280_light_en.png: "dec_7w2n4xOpen the basis" with no space. | Looks broken, and the identifier cannot be copied cleanly. | Put the link on its own line. |
| N-031 | P2 | D13-ACTIVITY, D13-REVOCATION, D12-GRANT, D12-CONSENT, D13-REVOKE | most states with a time | D13-ACTIVITY/timeline/1280_light_en.png: "2026, 14:12", then "EET" alone. D13-REVOKE/preview/768_light_ru.png: the same on three rows. | The zone is torn from its time. | No break between time and zone. |
| N-032 | P2 | D12-CONSENT, D12-GRANT, D13-REVOCATION | two-approvers, refreshing, applying, verifying, redelivering | D13-REVOCATION/verifying/1280_light_en.png: the only controls are "Simulation" links. No sentence says the page may be closed. | Outside the prototype these pages have no way on. | "You can close this page" and a link back. |
| N-033 | P2 | D13-REVOCATION, D12-GRANT, D13-ACTIVITY | conflict, unsupported, delegated, after-revocation | D13-REVOCATION/unsupported/1280_light_en.png: "A separate branch of the demonstration. In the main story Hotel Linden is checked and verified at 12:06 EET." after-revocation: "example period". | The prototype speaks in the voice of the product and gives a second fact about the same service. | Move such notes out of the frame of the page. |
| N-034 | P2 | D12-GRANT, D12-CONSENT, D13-CONNECTIONS, D13-ACTIVITY, D04-AGENTS | active, limits, by-agent, timeline | Flights grant: "22 Dec 2026, 14 days" on D12-GRANT/active, "Asked: 7 days" on D12-CONSENT/limits, same end. Paper Lantern: until 30 Jun 2027 here, 5 Jan 2027 on D04-AGENTS/active. Hotel: 158.00 EUR left there, 299.00 "Holds" here. The room request of 29 Dec 11:58 is not in the history, and a flight of 14:12 follows the revocation of 12:00. | The owner cannot trust dates and amounts across pages. | One fixture table for Atlas. |
| N-035 | P2 | D13-CONNECTIONS | by-site | D13-CONNECTIONS/by-site/1280_light_en.png: "Linked to your account" and "What it never learns: your name". | A hotel that links the agent to an account with a name knows the name. | "Your name is not sent by PactLatch." |
| N-036 | P2 | D13-CONNECTIONS | one-revoked | D13-CONNECTIONS/one-revoked/1280_light_en.png: "Ended 29 Dec 2026, by you" and "Verified", both without a clock time. "The two other connections work as before". | A record of an end without its time. In R3 the other two were revoked as well. | Add the times. Give R3 its own last page. |
| N-037 | P2 | D12-GRANT, D12-CONSENT, D13-REVOKE, D13-REVOCATION | stale, offline | D12-GRANT/offline/1280_light_en.png: the lead "Atlas books flights without asking you" is stated as current. The notice says it is not. No clock time of the last read. Refresh and Retry are small grey links. | The largest text and the notice disagree. The one useful step is the weakest control. | Date the lead: "at 13:23 EET". An outlined button. |
| N-038 | P2 | D13-REVOCATION | every state with service rows | D13-REVOCATION/summary-1-of-3/1280_light_en.png: "Notice stored 12:00 EET, not applied"; target-detail says "applied: no report". Also "Not reachable notice not delivered" with no mark between. | "Not applied" is not known. The main line of the page is not a sentence in any language. | "No report since." "Not reachable: the notice was not delivered." |
| N-039 | P2 | D13-REVOCATION | summary-2-of-3, summary-3-of-3 | D13-REVOCATION/summary-2-of-3/1280_light_en.png: the rows "Sent before 12:00 EET" and "Finished" of summary-1-of-3 are gone. The log of summary-3 lacks two rows of summary-2. | A command with an unknown outcome disappears as the count rises. | Keep both rows and the full log. |
| N-040 | P2 | D13-REVOCATION | redelivering, reopened | D13-REVOCATION/redelivering/1280_light_en.png names both services, also when one was asked. reopened: "4 attempts", though 3 were made by 12:01 and 3 more while the page was closed. | The record of deliveries does not add up. | Name the chosen service. Count each attempt. |
| N-041 | P2 | D13-REVOCATION | summary-3-of-3, late-old-revision | D13-REVOCATION/summary-3-of-3/1280_light_en.png: "a check of its own, each under its own revision"; all three rows show revision 12, checked by PactLatch. late-old-revision: "Still ended" after 12:09, last check 12:01. | The proof is described wrongly on the page that closes the revocation. | "PactLatch checked each site, and each refused Atlas because of revision 12." |
| N-042 | P2 | D13-REVOCATION | unsupported, overdue | D13-REVOCATION/unsupported/1280_light_en.png: "End the access of visitor-17 in your own account at Hotel Linden", no link. overdue: "Dispute the late confirmation", while none has come. | The useful step has no control. The dispute names a thing that does not exist. | A link to the hotel. "Dispute the missing confirmation". |
| N-043 | P2 | D13-REVOCATION | partial | D13-REVOCATION/partial/1280_light_en.png: "did not load and is marked where it belongs. The rest of this page is current." The row "Finished: 2 operations" is missing too. | A second missing part is not admitted. The English is wrong. | Show or name the second row. |
| N-044 | P2 | D13-REVOCATION, D12-GRANT | all with times | D13-REVOCATION/summary-3-of-3/1280_light_en.png: 12:00, 12:06, 16:42 EET and no date. D12-GRANT/revoked-stored-only the same. | A lasting record that people reopen later cannot be dated. | "29 Dec 2026" in the lead and in the log. |
| N-045 | P2 | D13-REVOCATION | all with the seal | D13-REVOCATION/summary-2-of-3/1280_light_en.png: rings light up in copper as access ends. No legend. The seal looks the same in stored, overdue and conflict. | Elsewhere a lit ring means a connected service. Here it means the opposite. | Let a ring go dark, or label the rings. |
| N-046 | P2 | D12-CONSENT, D12-GRANT, D13-REVOKE, D13-REVOCATION | requested-granted, stale, scope, conflict and others | D13-REVOKE/scope/1280_light_en.png: about 128 words in the first 800 px, counted by hand. D12-CONSENT/stale: about 130. The limit is about 80. | Dense records where one object should lead. | Cut rows that repeat the lead. Print each right once. |
| N-047 | P2 | D13-REVOKE | confirmed, sent-in-flight, confirm-scope | D13-REVOKE/confirmed/1280_light_en.png: the headings "The service confirmed" and "The service is not reachable yet", values "0 of 3 so far" and "Not known yet" in small grey. sent-in-flight: "Revoked: 12:00 EET". | A reader who scans the heads reads two false facts. | "Confirmed by the services: 0 of 3 so far." |
| N-048 | P2 | D13-REVOKE | scope, preview | D13-REVOKE/scope/1280_light_en.png: six reaches; the dialog confirm-agent asks a seventh. Session, connection and instance have no confirmation drawn. preview puts finished and sent operations in one table. | The choices and the questions do not match. The command that cannot be taken back is one grey row of three. | One list of reaches. Finished and sent as two lists. |
| N-049 | P2 | D13-REVOKE | revoking | D13-REVOKE/revoking/1280_light_en.png: "Recording the revocation" with no agent, grant or count. The same page follows three different questions. | The person does not see what is being revoked. | "Recording: every grant of Atlas (4)". |
| N-050 | P2 | D13-REVOKE | the four dialogs | D13-REVOKE/confirm-scope/320_light_en.png: the sheet has only a top edge, letters of the page show at its left side and are cut at its foot. | The question about a final act looks torn. | Edge to edge, or a full border. |
| N-051 | P2 | D13-REVOKE | result, result-unknown | D13-REVOKE/result-unknown/1280_light_en.png: "Budget left 190.00 EUR" beside "Charged: Not known". No price. result has no identifiers. | The amount is exact while a charge against it is open. | "190.00 EUR before the sent booking." Price and identifier on both. |
| N-052 | P2 | D12-CONSENT | forbidden, loading, error | D12-CONSENT/forbidden/1280_light_en.png: "Nothing more is shown" under "You came from Quay Forum quayforum.example". loading and error keep the head "Quay Forum asks for three rights". | The refusal names the service. Pages that read nothing state a content. | No strip on forbidden. A neutral head until the request is read. |
| N-053 | P2 | D12-CONSENT | stale, offline | D12-CONSENT/offline/1280_light_en.png: "Nothing can be decided without a connection", and "Refuse all" is a live button. | The text and the control disagree. | Draw both buttons as not available. |
| N-054 | P2 | D12-CONSENT | denied, extension-granted | D12-CONSENT/denied/1280_light_en.png: no agent, service, right or amount. "The service was told" and "now receives one more field" are stated as done. | The record of a decision does not say what was decided. Delivery is assumed. | Name the request. "Sent 14:10 EET, receipt not confirmed yet". |
| N-055 | P2 | D12-CONSENT | requested-granted, narrow, disclosure, extension | D12-CONSENT/requested-granted/1280_light_en.png: no deadline, though the request ends at 14:40 EET. What the service learns comes after the buttons. "Nothing else" stands above an optional address. | The person decides before reading what is disclosed and by when. | Deadline and disclosure above the buttons. "Never shared". |
| N-056 | P2 | D12-CONSENT | version-change | D12-CONSENT/version-change/1280_light_en.png: publishing by version 2.1 was "Not declared"; requested-granted shows version 2.1 asking for it. No word on what happens to version 2.1. | The reason for the new decision falls away. | "Asked, not granted" for 2.1. One line on its fate. |
| N-057 | P2 | D12-CONSENT | two-approvers, denied | D12-CONSENT/two-approvers/1280_light_en.png: Mara Lind. "Alex Morgan refused" opens "You refused", signed in as Alex Morgan. No time limit. | Mara is never told that her approval lapsed. | Her own view of the refusal. |
| N-058 | P2 | D12-CONSENT | hotel-limits, extension, confirm | D12-CONSENT/hotel-limits/1280_light_en.png: "Hotel Linden asks to reserve rooms", but Atlas asks. extension leaves out free cancellation. confirm does not say how to stop. | Who asks and what was agreed are blurred. | "Atlas asks to reserve rooms at Hotel Linden". Repeat both limits. |
| N-059 | P2 | D12-CONSENT | policy-activation | D12-CONSENT/policy-activation/1280_light_en.png: no environment and no row on what version 7 changes. "Activate", "approve", "publish" and "confirm" for one act. | The question cannot be answered on this page. | Environment, the change in one row, one verb. |
| N-060 | P2 | D12-GRANT | changed-meanwhile, aligned | D12-GRANT/changed-meanwhile/1280_light_en.png: a decision was refused, but its only entry is refreshing, where nothing can be decided. aligned: "The three values agree" beside "Not granted", "Only with a person", "Cannot". | K03 reports a decision nobody made and calls three different values equal. | Enter from Narrow. Say "nothing is wider than your grant". |
| N-061 | P2 | D12-GRANT | refreshing, access-stale | D12-GRANT/refreshing/1280_light_en.png shows 13:23 EET after a page read at 14:08 EET. access-stale: "Quay Forum allows now" over an answer of 47 minutes. | A refresh seems to go back in time. | Keep the values of the page of entry. "Allowed at 13:23 EET". |
| N-062 | P2 | D12-GRANT | orphaned, mail-read-only, project-scope, hotel-limits | D12-GRANT/orphaned/1280_light_en.png: "The request to restore writing" is live before a curator exists. mail-read-only has no term, grantor or date. hotel-limits: "Blocked on its own". | Steps out of order, basic facts missing. | Hold step two with its reason. Add term, grantor, date. |
| N-063 | P2 | D12-GRANT | requested-vs-granted, paused | D12-GRANT/requested-vs-granted/1280_light_en.png: "Passing on: Asked"; the consent form held "Off". paused/390_light_lv.png: "Atsākt" (resume) directly over "Atsaukt" (revoke). | A request the person never saw. Two opposite actions differ by two letters. | Show the request on the form. "Turpināt" for resume. |
| N-064 | P2 | all six | loading | D13-REVOKE/loading/1280_light_en.png: one box of 48 px for six options. D12-GRANT/loading: ten lines. | The page jumps when it loads. | Hold the place of the real rows and buttons. |
| N-065 | P2 | all six | forbidden | D13-REVOKE/forbidden/1280_light_en.png: "The person who gave you this address" on a page opened from the product's own button. | A person who must stop an agent gets no step that works. | Name the role: an owner or administrator of this workspace. |
| N-066 | P3 | D13-CONNECTIONS, D13-ACTIVITY | all with a table, narrow | D13-CONNECTIONS/one-revoked/768_light_ru.png: «Участник-агент» falls into the column of labels. D13-ACTIVITY/timeline/320_light_en.png: some values beside, some under the label. | Value and label come apart. | One layout for every stacked row. |
| N-067 | P3 | all six | Russian and Latvian | «Загружаем: ваши подключения.», «Экземпляр: Активно», «Отказать во всём» against «Отказаться», "Hotel Linden nevar pārbaudīt". I am not a native editor. | Reads as a filled template. | A native editor. Whole phrases per language. |
| N-068 | P3 | D12-CONSENT, D12-GRANT, D13-REVOKE, D13-REVOCATION | several | D13-REVOKE/confirm-scope/1280_light_en.png: `member-42` in the text face, monospaced in the table under it. "member-" and "42" split over two lines. | Names are not marked as names. | One face, no break at the hyphen. |
| N-069 | P3 | D12-CONSENT, D13-ACTIVITY, D13-REVOKE | confirm, basis, confirmed | Side by side, stacked and stacked with a sentence are three layouts of one decision. The accent stands on "Back to the receipt" and "See each service". | The accent does not mean "the action of this page". | The layout of confirm for final steps. Outline for navigation. |
| N-070 | P3 | D13-ACTIVITY, D12-GRANT, D13-REVOKE, D13-REVOCATION | after-revocation, revoked, result, late-old-revision | D13-REVOKE/result/1280_light_en.png: the dotted ring before "Revoked" is nearly invisible. | A settled fact has the weakest mark. | A whole ring. |
| N-071 | P3 | D13-REVOKE, D13-REVOCATION, D12-CONSENT | scope, summaries, partial-grant | D13-REVOCATION/summary-1-of-3/1280_light_en.png: the same count four times in about 300 px. The crumb repeats the head on most pages. | Repetition in place of facts. | End the crumb at the parent. Head the list "The three sites". |
| N-072 | P3 | the shell | all, 320 Russian | D13-REVOCATION/summary-1-of-3/320_light_ru.png: the lower edge of «Среда: у каждого агента своя» lies on the rule of the header. | Two lines collide. | Space under the box. |
| N-073 | P3 | D13-ACTIVITY | partial | D13-ACTIVITY/partial/1280_light_en.png: "None" of a sign-in and of a read turns into "Did not load". | A receipt that never existed looks lost. | Mark only the rows that have one. |
| N-074 | P3 | D13-ACTIVITY, D13-CONNECTIONS, D12-GRANT | sign-in-only, filtered, unknown | D13-ACTIVITY/sign-in-only/1280_light_en.png: "The chain rightly ends at the connection, and no empty receipt is made." | Words of the specification, or a description of the layout. | "Atlas only signed in. There is nothing to prove." |
| N-075 | P3 | D13-REVOKE, D13-REVOCATION | revoking, applying, verifying, redelivering | D13-REVOKE/revoking/1280_light_en.png: a dashed progress line right above the dashed rule of the simulation note. | Progress and separator look the same. | The turning ring for busy. |

#### Paths

| Path | Result | The pair |
|---|---|---|
| J03 | Breaks at step 1 | D12-GRANT/hotel-limits (Hotel Linden, 299.00 EUR) to D01-APPROVE/changed-fee (Linnet Air, 206.00 EUR). From changed-fee on it holds. The other button, to changed-nonprice, holds. |
| J05 | Breaks | The email of the revocation against D13-REVOKE/confirmed (N-001). summary-2-of-3 to unreachable (N-007). summary-2-of-3 against D06-REVOCATIONS/recovered (N-025). The terminal, D08-CLI-REVOKE/one-of-three, agrees with summary-1-of-3. |
| J07 | Breaks after the first step | D01-RESULT/stages (ticket not confirmed) to D13-ACTIVITY/timeline (booked, receipt), then to D06-OPERATION/pending-verification (another operation). |
| R3 | Holds up to the grant, breaks at the end | D11-LINK/handoff, confirm, requested-granted and partial-grant agree on service, agent and rights. confirm says "No second account", by-site says "Its own member, separate from your account". The last page, one-revoked, says two connections still work after Atlas was revoked for good. |
| R5 | Breaks at the same step as J03 | D12-GRANT/hotel-limits to D01-APPROVE/changed-fee. |
| H2 | Breaks | D11-LINK/confirm is Quay Forum. D12-CONSENT/hotel-limits to D12-GRANT/hotel-limits holds. The new revision, the email and the basis are Linnet Air. denied names no hotel. |
| H4 | Breaks at step 1 | D13-REVOCATION/overdue to D14-APPEAL/compose (N-022). |
| K01 | All nine states drawn; breaks on time and count | overdue against summary-2-of-3 (N-006), summary-2-of-3 to unreachable (N-007). |
| K03 | All seven levels drawn; breaks at refreshing | access-stale against refreshing (N-002). D15-ORG-AGENTS/orphaned says no curator since 13:24 EET, D12-GRANT/orphaned says 13:23 EET. |
| K02, activation only | Breaks | policy-activation to D16-SIMULATION/ready (N-011) and to D05-POLICY-PUBLISH/confirm (N-013). |

#### Coverage

- States: 123 (D12-CONSENT 23, D12-GRANT 32, D13-CONNECTIONS 15, D13-ACTIVITY 13, D13-REVOKE 17, D13-REVOCATION 23). Frames: 738 (six variants of each state), all opened.
- States not opened: none.
- Who read them: D13-CONNECTIONS and D13-ACTIVITY by me, the other 95 states by helpers with notes per state. I then looked again at the frames behind each P0 and P1 row.
- Most frames were read as sheets at 60 to 100 percent. The Latvian, 320 English and 768 Russian frames of D13-CONNECTIONS and D13-ACTIVITY were read at 60 to 75 percent, for layout and missing parts, not word by word.
- Frames wider than the window, measured on all 738 files: 32 of 21 states. D12-CONSENT: disclosure, extension-granted, offline, reopen, requested-granted, stale, version-change. D12-GRANT: diverged, draft-no-publish, hotel-limits, mail-read-only, orphaned, project-scope, revoked, site-broader, site-narrower. D13-CONNECTIONS: one-revoked, sources-missing. D13-REVOCATION: overdue, summary-3-of-3, unsupported. All are at 320, except diverged and site-broader, which are also 1 px over at 390 Latvian.
- For the paths I opened single frames of D01, D04, D05, D06, D08, D10, D11, D14, D15 and D16. I did not judge those screens.
- Not checked: focus order, keyboard, motion, a screen reader, a real click. The repository has newer uncommitted changes to the design; this report is about commit 19ac4dd only.

#### Good

- "Stored is not ended" (D13-REVOCATION/stored) is the best page of the group: three numbered facts, each with its source. No page counts a stored notice as a confirmation.
- Conflict and unsupported keep the count at 1 of 3 and say what cannot be shown.
- sent-in-flight and result-unknown call the unknown unknown: "Not promised", "Never: the command is not repeated".
- The four revocation dialogs name the consequence under each button, and the focus is on the refusal.
- policy-narrowed, granted, budget-exhausted and hotel-limits explain a limit with one clear object.
- The dark frames carry the same content and are legible. Standard notices are written for the page they stand on.

<a id="d14-d15"></a>

### D14 (without D14-DIRECTORY) and D15: independent review

Evidence: frames of run 52884267552, commit 19ac4dd. Frame paths are relative to the frames folder. "I" marks a fact read from `design/inventory.json` at that commit.

#### Verdict

Not ready for the owner's approval. The two groups are now drawn, most pages tell the truth of a state well, but one path ends in a false outcome and several pages of the core rules contradict each other. The worst three: after a shop declines a move, "Finish the move" opens a page that says it moved at 3 of 3 services (D1415-N-001); the dispute packet is described in three different ways, and the preview that calls itself exact leaves out fields that leave (D1415-N-002); 34 phone frames are wider than the window and the final buttons of two irreversible actions are cut (D1415-N-003).

#### Earlier findings

A-002 (D07) and A-003 (D10) name other screens and are not judged here. A-021 is left out because these screens have no code block. There is no row in the earlier critique for D14 or D15 ("Not drawn. No read"), so the Q rows below are its general findings applied to these pages.

| ID | Was | Now | What the frame shows | Frame |
|---|---|---|---|---|
| A-001 (D14, D15) | P0, groups not drawn | Fixed | All 10 screens of this part have frames for every state, 145 states | D14-PACKET/exported/1280_light_en.png |
| A-004 | P0, missing part drawn as current | Fixed | "Did not load" stands in the cell itself. Small remains: D1415-N-019, N-020 | D14-PACKET/partial/1280_light_en.png |
| A-005 | P1, links into undrawn groups | Fixed | Every target of a transition in these screens has a frame folder (I) | D15-ORG-AGENTS/orphaned/1280_light_en.png |
| A-006 | P1, sources not bound | Cannot tell from frames | Needs the run's manifest | none |
| A-007 | P1, frames wider than the window | Not fixed | 34 of the 320 px frames of these screens are 323 to 385 px wide | D15-ISSUERS/list/320_light_ru.png |
| A-008 | P1, no right, focus or variant in the inventory | Cannot tell from frames | Needs a check of the inventory schema | none |
| A-009 | P1, manual checks not done | Cannot tell from frames | Needs records of keyboard, zoom and screen reader | none |
| A-010 | P1, dead ends | Partly | A true end is named: "This page is the end: nothing more is asked of you." Two tasks still have no control: re-attestation, taking over an agent | D15-ORG-AGENTS/recertification/1280_light_en.png |
| A-011 | P1, no failed submission | Not fixed | No form here (appeal, reply, packet, issuer, directory, closing) has a "not sent, your input is kept" state. `error` is a failed read | D14-APPEAL/error/1280_light_en.png |
| A-012 | P2, rights no screen requires | Partly | `appeals.decide` now has the reviewer's page. `registrations.moderate` is still required by no screen (I) | D14-APPEAL/reviewer-view/1280_light_en.png |
| A-013 | P2, forbidden page | Partly | The address is cut to `/appeals/…`. Issuers, rules, service agents and the directory name an owner or administrator, the moderation queue names the duty lead. The others say "The person who gave you this address", which makes no sense for a menu item | D14-TRUST/forbidden/1280_light_en.png |
| A-014 | P2, one sentence for stale, offline, reopen | Partly | Written for the page in a few places ("Nothing is exported or withdrawn"). Reopen is one sentence everywhere, and a stale page is false in one place | D14-TRUST/stale/1280_light_en.png |
| A-015 | P2, loading has no shape | Partly | Packet keeps its rows. Trust is 1,340 px against 3,779 px loaded | D14-TRUST/loading/1280_light_en.png |
| A-016 | P2, one trace ID, weak Retry | Fixed | "Asked for: To load the appeal", `trc_5bbc5587`, each screen has its own, Retry is a filled button | D14-APPEAL/error/1280_light_en.png |
| A-017 | P2, confirmation depends on script | Cannot tell from frames | Needs a run without script | D15-PRIVACY/close-confirm/1280_light_en.png |
| A-018 | P2, theme control | Fixed | "Light Dark" with the active one underlined | D14-PACKET/fields/1280_dark_en.png |
| A-019 | P2, sections open on a phone | Fixed | "Sections: Trust" is closed. The h1 still starts near 260 px | D14-PACKET/fields/320_light_en.png |
| A-020 | P2, identifiers broken | Partly | Table IDs hold. A file name breaks as "atlas-requests-2026-12-" / "22.json", an address as "issu" / "er" | D14-APPEAL/reviewer-view/1280_light_en.png |
| A-022 | P2, struck values | Fixed | "First packet: Revision 1", "Correction: Revision 2", no strike | D14-PACKET/correction/1280_light_en.png |
| A-023 | P2, fixture disagrees | Partly | Names and issuers agree. Times, counts and rights still disagree (N-002, N-005, N-006, N-021 to N-023) | D15-ORG-AGENTS/orphaned/1280_light_en.png |
| A-024 | P1, «Отказать» | Fixed | «Отказаться» on the page where a person declines | D15-ORG-AGENTS/handover/320_light_ru.png |
| A-025 | P1, receipt called confirmed | Fixed | «Получена», "Saņemta", «Подтверждение приёма» for the acknowledgment | D14-APPEAL/submitted/320_light_ru.png |
| A-026 | P2, terms and notation | Partly | Comma in sums is right. One thing still has two names: «Каталог компании» and «Корпоративный каталог»; "Uzņemšanas noteikumi" and "Pielaides noteikumi" | D14-POLICY/rules/390_light_lv.png |
| A-027 | P2, the browser's file control | Fixed | «Выбрать файл», «Файл не выбран» | D14-APPEAL/compose/320_light_ru.png |
| A-028 | P3, Hallmark notes | Cannot tell from frames | Needs the tool's report | none |
| A-132 | P2, command on the packet | Cannot tell from frames | The paper says `--packet packet.zip`; the file is `packet-pkt_6r1y4b.zip`. The CLI help was not opened | D08-PRINT/dispute-packet/Letter_en.png |
| K03 | levels not drawn | Partly | Drawn in D15 and D12, but the two disagree about one agent (N-005) | D15-ORG-AGENTS/orphaned/1280_light_en.png |
| K04 | seven of eight missing | Partly | All levels drawn. The content of the packet is not the same from page to page (N-002) | D14-PACKET/recipient-view/1280_light_en.png |
| J06, J09, R2, R4, R6, H4, H5, H6 | steps not drawn | Partly | Every step has a frame. See `Paths` | see Paths |
| Criteria without a drawn state (AC-113, 114, 115, 135 to 140, 157, 160, 169) | not drawn | Fixed | Each is bound to a drawn screen of this part (I) | D15-ISSUERS/own/1280_light_en.png |
| Q-001 | P1, standard states say nothing of the screen | Partly | As A-014 | D14-POLICY/reopen/1280_light_en.png |
| Q-004 | P1, the outcome is not the heaviest | Partly | Most outcomes are in the head. "Denied" is the palest text of its page | D14-TRUST/reason-visible/1280_light_en.png |
| Q-005 | P1, accent used for Back and navigation | Not fixed | Copper "Open the origin card", "Back to the rules", "Back to your data", "Open Tomas Reiniks" | D14-APPEAL/in-review/1280_light_en.png |
| Q-006 | P2, one ring per state | Partly | "In effect" copper, "Attested" ink; "Unknown" and "Not known" have no ring | D14-TRUST/facts/1280_light_en.png |
| Q-007 | P2, the decision drawn several ways | Partly | Three stacked buttons with a sentence each on two pages, radio buttons and one button on a third, a dialog on two more | D14-MODERATION/case/1280_light_en.png |
| Q-008 | P2, code on its own line | Partly | "The rejection of" / `APL-0457`; "Its own record about" / `visitor-17` | D14-APPEAL/independent/1280_light_en.png |
| Q-009 | P2, raw tokens as words | Not fixed | `self_declared`, `step_up`, `manual_review`, "orphaned", "issuer_untrusted", in Russian and Latvian too | D14-POLICY/rules/320_light_ru.png |
| Q-010 | P2, time apart from its zone | Partly | "14:10" / "EET", "30 Dec 2026, 09:20" / "EET" | D14-POLICY/manual-refused/320_light_en.png |
| Q-011 | P2, outcome not in the head | Fixed | "Paid, ticket not known", "The export was refused", "Paper Lantern declined the move" | D14-PACKET/incomplete-observation/1280_light_en.png |
| Q-016 | P2, leads describe the layout | Partly | Most leads speak of the person's data. Remains: "Each request is listed here with its state" | D15-PRIVACY/requests/1280_light_en.png |
| Q-017 | P2, notes of the mock-up | Not fixed | "Demonstration data: every count here is made up and measures nothing." inside the page. The "Simulation" links are at least set apart | D14-TRUST/deny-wins/1280_light_en.png |
| Q-018 | P2, notices end short of the facts | Not fixed | The rule of the notice ends about 120 px before the facts above it | D14-PACKET/recipient-view/1280_light_en.png |
| Q-019 | P2, dates | Partly | Year and zone nearly everywhere. "As of 14:13 EET" and "until 13 Jan 2027" miss a part | D14-PACKET/exported/1280_light_en.png |
| Q-020 | P2, specification language | Partly | "Back to the cabinet"; British "catalogue" beside "directory" | D14-PACKET/no-rights/1280_dark_en.png |
| Q-021 | P2, Russian calques | Partly | «Загрузить: апелляция», «Загружаем: эмитенты.» Not a native editor | D14-APPEAL/error/320_light_ru.png |
| Q-022 | P2, phone sheet of a confirmation | Not fixed | Only a top edge; the faded page shows in the gutters and under the sheet | D15-ISSUERS/suspend-confirm/320_light_ru.png |
| Q-026 | P2, small targets | Partly | Row actions are buttons. "Retry this part" and "Refresh" stay small text links | D14-PACKET/partial/1280_light_en.png |
| Q-038 | P2, address clipped in its field | Not fixed | `https://id.hotellinden.example/issuer/metadata.jsor` is cut at 1280. At 320 the identity provider and both secret references are cut | D15-ISSUERS/add/1280_light_en.png, D15-DIRECTORY-SYNC/reopen/320_light_ru.png |

#### New findings

Prefix: D1415.

| ID | Priority | Screen | State | Evidence (frame, what it shows) | Effect | Fix |
|---|---|---|---|---|---|---|
| D1415-N-001 | P0 | D15-MIGRATION | site-declined, completed | site-declined/1280_light_en.png: "Moved at 2 of 3 services, declined at 1", Paper Lantern "Declined", 30 Dec 2026, 09:07 EET, new connection "Not made". Its copper button "Finish the move" opens (I: finish) completed/1280_light_en.png: "The move is complete", "Moved at 3 of 3 services", Paper Lantern "Moved", same minute 09:07, "buyer-08, kept by the service" | The page states access that does not exist at a service that refused | A completed state for a refusal: "Moved at 2 of 3, declined at 1", with the way to register again |
| D1415-N-002 | P1 | D14-PACKET, D08-PRINT | fields, recipient-view, exported | fields: nine statements, two fields "Named as left out". recipient-view: "This is the packet exactly as it will be exported", but no authority, no `req_LA-88213`, no list of what is left out, no purpose and no term; it adds booking `LA7QK2`. The printed page of the same packet: "7 claims included". Connections are "Not mentioned at all" in fields and "Other services" is named as left out on paper. Frames: D14-PACKET/fields, recipient-view (1280_light_en.png), D08-PRINT/dispute-packet/Letter_en.png | The person approves a release without seeing all that leaves. This is the core promise of K04 | One list of nine in all three, with purpose, recipient, term and the left-out list in the preview |
| D1415-N-003 | P1 | D14-APPEAL, D14-PACKET, D14-TRUST, D15-MIGRATION, D15-ISSUERS, D15-DIRECTORY-SYNC, D15-PRIVACY | 34 frames, see note; suspend-confirm, close-confirm | 320 px frames are 323 to 385 px wide. D15-MIGRATION: 20 frames, English too, `pactlatch.example` runs into `id.fernhill.examp`. D15-ISSUERS list, add, stale, reopen, empty; D14-APPEAL submitted, in-review, rejected, independent, reopen; D14-PACKET/correction; D14-TRUST/issuer-stale; D15-DIRECTORY-SYNC unmapped-groups, catalog-stale, all in Russian. Inside two dialogs, D15-ISSUERS/suspend-confirm and D15-PRIVACY/close-confirm, the final button is cut at both ends: «кратить доверие к pactlatch.exa», "lose the profile and delete my dat" | Sideways scroll. The most serious buttons cannot be read on a small phone | Let button labels, steps and strip cells wrap. Fail the run on a frame wider than its window |
| D1415-N-004 | P1 | D14-APPEAL | reviewer-view | 1280_light_en.png: "Reject the appeal. The fact stays. The applicant gets your reasons and may ask another reviewer." The page has no field for a reason, for any of three decisions. D14-MODERATION/case has one | A decision without a reason can be recorded, against the rule of the brief | A required reason, as in D14-MODERATION/case |
| D1415-N-005 | P1 | D15-ORG-AGENTS, D12-GRANT | orphaned | "Each right of Courier" lists two: read at Quay Forum, book flights. Its link "Effective access of Courier" opens D12-GRANT/orphaned, where Courier also has "Write drafts in Announcements", granted, allowed, suspended. D12-GRANT/project-scope shows the role "Draft writer" too | K03 gives two answers about one agent at one moment, and the list that says "each" omits a right to write | One set of rights in both |
| D1415-N-006 | P1 | D13, D14-APPEAL, D06, D08 | handoff H4 | "Dispute the late confirmation" on D13-REVOCATION/overdue opens the form about "The incident of 22 Dec 2026 at Hotel Linden" (compose). The next steps are about Courier at Quay Forum (D06-REVOCATIONS/appeal-linked) and the recovery of Atlas (D08-EMAIL-IDENTITY/appeal-result) | Nobody can dispute a late revocation. The handoff has four unrelated cases | A compose state for a revocation, and one case number through all four |
| D1415-N-007 | P1 | D14-MODERATION, D14-APPEAL, D14-PACKET, D14-POLICY | case, reviewer-view, exported, manual-review | "Record the decision", "Accept the correction", "Admit this request once" are copper and act with one press (I). "Stop further downloads" and "Issue a correction" have no confirmation either, and the correction asks for no content | Final acts are taken by one press. `DESIGN.md` asks for the ink button behind a confirmation | Ink button and a dialog with the consequences; a form for the correction |
| D1415-N-008 | P1 | D15-ISSUERS | add, all | "Trust this issuer for this purpose" comes first; under it in small text "Before it is saved, the signature of the metadata, the exact name of the issuer and the purpose of its key are checked." No key, version or result is shown. No state draws a failed check or a changed key (I) | A person trusts an issuer blind. Two required cases are missing | Read and check first, show key and version, then ask. Draw "check failed" and "key changed" |
| D1415-N-009 | P1 | D15-ISSUERS | local-mode | "Mode: Local", "Agents of outside issuers: Refused", "In effect", while the list shows `pactlatch.example` "Trusted", updated 14:08 EET. The lead says "can run". No control turns it on | Nobody can tell whether outside agents are refused now | "Off now. This is what it would do", with a control, or a list that matches |
| D1415-N-010 | P1 | D15-ORG-AGENTS | recertification | "Overdue 2 days: suspended", "The curator of an agent confirms each of its rights again". Controls: "Open the audit log", "Back to the agents" | The task of the page cannot be done | "Confirm the rights" for the curator; "Remind" or "Give to another person" for the rest |
| D1415-N-011 | P1 | D15-PRIVACY | close-confirm, deletion | The dialog names one thing that is kept: "Receipts of 4 operations, kept masked for 5 years". The result page lists three: receipts, security entries of the audit log, the record of the deletion. The dialog gives no reason and says nothing of downloaded copies | A person confirms an irreversible act on an incomplete list | The same three rows with reason and term in the dialog |
| D1415-N-012 | P1 | D15-MIGRATION | plan | "The old connection ends and a new one is made, only after the service decides". It does not say that a refusal ends the old connection. site-declined: "buyer-08 can no longer sign in" | The loss of access is learned after it happened | Say it in the plan, before "Start the move" |
| D1415-N-013 | P1 | D14-TRUST | facts and its copies | Version 2.1 is "Declared, not verified" and has the row "Checked 14 Dec 2026". 320_light_ru.png: «Заявлено, не проверено», then «Проверено 14 декабря 2026», then «её никто не проверял» | A claim carries the word of a check | "Declared on" for a declared fact |
| D1415-N-014 | P1 | D14-TRUST | stale | "This is 47 minutes old" above "Issuer: Checked 29 Dec 2026, 14:09 EET, 1 min ago" and "Active" | Old data claims a fresh check of the issuer | Times no later than the load; ages counted from now |
| D1415-N-015 | P2 | D14-PACKET | in-dispute | Strip: "Result: Disputed". Below: "The mark says a field is contested. It is not one of the five verdicts and changes none." Elsewhere the result is "Differs from agreed" | The page contradicts itself | Keep "Differs from agreed" in the strip |
| D1415-N-016 | P2 | D14-PACKET | correction, recipient-view | correction: "First packet: Revision 1". The first packet showed consent "To 206.00 EUR", which is revision 2 | The correction repairs an error that was not there | One history of the consent |
| D1415-N-017 | P2 | D14-PACKET, D03-VERIFY | exported, incomplete-observation, packet-verdicts | "Check the packet offline" opens another packet, `pkt-demo-0007`, "Complete", "Recorded", while this one has "1 original missing", "Differs from agreed". incomplete-observation uses the same `pkt_6r1y4b` for other content and names a next step, "Read the status again", with no control | The story of K04 breaks at the check | The result for `pkt_6r1y4b`; another ID for the ticket case; a control |
| D1415-N-018 | P2 | D14-PACKET | fields | Nothing can be added or taken out. The column "Why it is needed" holds `req_LA-88213`. The lead says what is left out is named, the first row says "Not mentioned at all" | The smallest set is fixed by the system, and the lead is false for one row | A choice per optional field, a reason in the reason column |
| D1415-N-019 | P2 | D14-PACKET | partial | The row that failed loses its own name: "Did not load" three times. "The facts of the observer did not load and is marked" | The reader cannot match the row | Keep the field name; fix the grammar |
| D1415-N-020 | P2 | all | partial, stale, offline, loading, error | On most screens the actions vanish without a word in partial, stale and offline, also "1 request waits for a person" with a deadline (D14-POLICY). Loading and error stand under a result: "2 of 3 connections moved", "Nine fields in, three left out", "In review by someone else" | Work with a deadline disappears; an outcome is claimed before it is known | Do as D15-DIRECTORY-SYNC/stale does: the button stays, unavailable, with "Refresh first" beside it; a neutral head until the data is there |
| D1415-N-021 | P2 | D14-TRUST, D15-ORG-AGENTS, D14-MODERATION | deny-wins, reason-visible, stale | Atlas "revoked 29 Dec 2026, 12:00 EET", yet the same day at 13:20 "Authority not revoked". The 47 minute old list of agents shows Mara Lind for Courier, though nobody answered for it from 13:24. The 47 minute old queue has a case opened at 14:20 and another "30 min" old at 14:10 | One clock tells two stories | One clock for each scene |
| D1415-N-022 | P2 | D14-APPEAL | in-review, reviewer-view, rejected | After the reply (I: reply leads to in-review) the case still shows 2 files and the same due date. The reviewer sees 3. The rejection cites "three requests, each with its own key", the reviewer's page has the hotel's answer "One request, one key" | The applicant cannot see that the reply arrived | A state "Your reply is added", one set of evidence |
| D1415-N-023 | P2 | D14-POLICY | simulate, compare | Lead: "100 synthetic requests were decided under both versions". Table: 10 have "No decision under either version". The missing fact, the version of the agent, is read by no rule of version 3 | The lead is false for 10 of 100 | "90 of 100 were decided" |
| D1415-N-024 | P2 | D14-POLICY | manual-review, manual-admitted | No trust fact about Ledger, no link to it. "Ledger gets the reason", and none is asked. The admission shows no term | A person decides without the facts | The facts the rule read, a reason, a term |
| D1415-N-025 | P2 | D14-TRUST | facts | 3,779 px at 1280, 6,398 px at 320 RU. Eight records of four rows. The strip shows five facts of eight and leaves out expired, revoked and unknown. "Dispute a fact" is at the very end | A dense record; the bad facts are not on the first screen | One line per fact with details on demand, the bad ones first, dispute beside the fact |
| D1415-N-026 | P2 | D14-TRUST | facts | One fact, two words: "Confirmed", "Proven", "Active" in the strip, "Verified" below. A registry record, a DNS record and a key challenge are all `verified` | Kinds of assurance run together | One word per fact and its method |
| D1415-N-027 | P2 | D14-TRUST | corrected, other-context | "Disputes resolved 0" on the page of the corrected incident. "traveler-63" at Linnet Air beside "the three connections are yours" | Counts contradict the text | Align them |
| D1415-N-028 | P2 | D15-ORG-AGENTS | curator-leaving, orphaned, handover, list | "Task: Accept Courier or assign somebody else", the only button is "Open Tomas Reiniks". "Assign a curator" opens "Accept Courier as its curator", for oneself. The list shows Ledger as working while its right is suspended, and has no link to agents without a curator | Nobody else can be named; the queue is hidden | A choice of person; both actions on the first page; a count on the list |
| D1415-N-029 | P2 | D15-ISSUERS | unknown-request, suspended, add, list | "Check and add it" (`issuer.northgate.example`) and "Add it again" (`pactlatch.example`) both open a form filled with `id.hotellinden.example`. After saving, the list still says "2 issuers" | The person may trust another issuer than the one asked about | Carry the name; show the new row |
| D1415-N-030 | P2 | D15-ISSUERS | suspend-confirm, suspended | "New admissions of its agents stop at once" against "New sensitive admissions". The result lists services of other organizations | The reach of the act is unclear | One wording; only the services of this organization |
| D1415-N-031 | P2 | D15-MIGRATION | two-of-three, completed | "Export the public history" opens the whole personal export. Server never proves its key after the plan. The passport shows no issuer after the move (D10-PASSPORT/owner-view) | The move cannot be checked afterwards | A real history export; Server's state; the issuer on the passport |
| D1415-N-032 | P2 | D15-PRIVACY | requests, export, deletion | The export being prepared (`prq_8t3k2m`) is not in the list of requests. The profile closed at 12:00, the export was asked at 14:10 the same day. deletion at 320 RU: "Hotel Linden" overlaps its state | The person loses sight of a request | List it; fix the order; let the cell wrap |
| D1415-N-033 | P2 | D15-DIRECTORY-SYNC | setup, import-errors, unmapped-groups | "SCIM 2.0, in step" at 13:23, and the run of that minute ended with 2 errors. `agents-night` failed to import and is offered for mapping with 3 members. After "Map" the page still says "2 unmapped" | The state of the sync is overstated, a mapping has no visible result | "In step, 2 errors"; a state after mapping, with the second person |
| D1415-N-034 | P2 | D15-DIRECTORY-SYNC | empty, catalog-stale | "Connect a directory" opens a form already "OIDC, connected". "Try the synchronization now" shows an older success of 13:23 | The first set-up is not drawn | A blank form; a result of the try |
| D1415-N-035 | P2 | D14-MODERATION | queue, case, own-case, duplicates | "The nearest reply first", but the order is 29 Dec 17:00, 30 Dec 11:10, 14:20, 13:40, 11:05, 10:15. Two cases are plain text. In partial the caption still says "nearest reply first" while no reply time loaded. A reply is due today and no control sends it. "You may add a note of fact", and nothing does | The moderator misses a deadline and cannot reply | Sort as said; links; a reply action |
| D1415-N-036 | P2 | D14-APPEAL | independent, submitted | "He reads ... anything you add", and there is no way to add. An appeal cannot be withdrawn | A promise without a control | "Add evidence", "Withdraw the appeal" |
| D1415-N-037 | P3 | D14-APPEAL | compose, rejected, accepted | At 320 RU the last line of the typed text is cut in its field. A rejected case still shows step "4 Counted again". In the table "When: None of them counted this fact". At 320 RU a word breaks as «рассматривающи» / «й» | Small slips | Fix each |
| D1415-N-038 | P3 | D14-MODERATION, D15-ORG-AGENTS, D15-DIRECTORY-SYNC | decided, curator-leaving, catalog-stale | Publisher, complainant and services "told" in the minute of the decision, with no sent or received. "is leaving" for an account already closed. "suspended until it answers" beside "one full reconciliation that succeeds" | Small slips | Fix each |

Note to N-003, the 34 frames. English and Russian: D15-MIGRATION plan, in-progress, two-of-three, site-declined, completed, resumed, partial, stale, offline (343 px) and reopen (343 and 346). Russian only: D14-APPEAL independent, in-review, reopen, submitted (338), rejected (349); D14-PACKET/correction (328); D14-TRUST/issuer-stale (341); D15-DIRECTORY-SYNC catalog-stale (333), unmapped-groups (378); D15-ISSUERS add (382), empty (323), list, reopen, stale (385).

#### Paths

| Path | Result | Where |
|---|---|---|
| journey:J06 | Holds in D15, breaks after it | curator-leaving, orphaned and handover tell one story of Courier and Tomas Reiniks (13:23, 13:24). D15-ORG-AGENTS/orphaned to D12-GRANT/orphaned: other rights, 13:24 against 13:23. D13-CONNECTIONS/difference is about Atlas, D05-ROLES/same-decision about an offer of Linnet Air |
| journey:J09 | Breaks at step 1 and at the refusal | D10-PASSPORT/owner-view offers neither an export nor a move. D15-PRIVACY/export leads only back to the list. site-declined to completed is false (N-001). D11-SIGNIN/reconnect says version 1 ended 28 Dec, the move ended it 29 Dec 14:21 |
| journey:R2 | Holds in part | own, add and the move use the same issuers. unknown-request is about `issuer.northgate.example` at Stores desk, its pair D11-CONNECT/issuer-unknown about `pactlatch.example` at Quay Forum |
| journey:R4 | Holds in D15, loose between | list to D11-SERVICE-ROLE/assigned holds (Courier, Live, Mara Lind). D05-TEST/last-unit is a laptop, D01-RESULT/sold-out a flight |
| journey:R6 | Holds | Version 2.1 "not verified" to the same fact in facts, `tsg_5h2k9d` to APL-0457 to `tsg_8m4q1x`, counted again 30 Dec 2026, 10:15 EET, version 2 of the window. The rejection gives a second reviewer, APL-0461 |
| handoff:H4 | Breaks at step 1 | N-006 |
| handoff:H5 | Holds in part | local-mode is unclear (N-009). D09-IMPORT/report has Ledger "not active", the list of agents has it at work in Test. D12-GRANT/project-scope shows a role that D15 omits |
| handoff:H6 | Breaks at step 1 | The passport has no move. From two-of-three on, it holds apart from the date above |
| K03 | Breaks | N-005. Granted, allowed and in effect stand side by side on each page, which is right |
| K04 | Breaks at the preview and at the check | N-002, N-017. Recipient, refusal after a lost right, expiry and withdrawal hold (15:24, 15:26, 15:30, 16:02, 16:50) |

Rules of the brief: separate trust facts without a score, holds, but see N-013. A rule shown with what it lets in, and "No access has changed" on a simulation, holds. A curator for each agent, and a stop without one, holds. Moderation gives a reason and an appeal, holds in D14-MODERATION, broken in the reviewer's page. An appeal shows steps, who and when, and leads to a recount, holds. Each service apart in a move, holds until N-001. What is kept and why, broken in the dialog only. A sync that never widens access, holds: groups without a mapping carry no role.

#### Coverage

- My screens have 145 states and 870 frames. Every state was opened. 780 frames were opened, most of them on contact sheets at 45 to 80% of their size. Every P0 and P1 was looked at again by me in the frames.
- The 1280 English light, 1280 English dark, 320 Russian and 390 Latvian frames were opened for all 145 states.
- Not opened: the 320 English and 768 Russian frames of 45 states. D14-PACKET: exported, no-rights, expired, original-unavailable, unknown-publisher, correction, incomplete-observation, in-dispute, withdrawn, loading, error, forbidden, partial, stale, offline, reopen. D14-APPEAL: all 16. D14-MODERATION: empty, loading, partial, stale, offline, reopen, error, forbidden. D15-DIRECTORY-SYNC: stale, offline, reopen, error, forbidden. Their widths were measured and none is wider than its window.
- Three helpers read D14-TRUST, D14-POLICY, D15-ISSUERS, D15-ORG-AGENTS, D15-MIGRATION, D15-PRIVACY and part of D14-MODERATION and D15-DIRECTORY-SYNC. The P2 and P3 findings of those screens rest partly on their notes.
- 28 frames of neighbouring screens were opened for the paths, English only.
- Not judged: focus order, keyboard, behavior without script. Russian and Latvian were read by a non-native.

#### Good

- D14-APPEAL/in-review: "What you see" beside "What Hotel Linden sees". The best explanation of privacy in the part.
- D14-APPEAL/recalculated: two versions of the count, each with the facts it had, and the old denial stays.
- D14-TRUST/deny-wins: numbered steps that stop at the first, the rest "Not reached".
- D14-PACKET/no-rights and withdrawn: exact about what left, what did not and what cannot be called back.
- D15-ORG-AGENTS/handover: now and after, side by side, with what never passes to the new curator.
- D15-MIGRATION: the ring and three services, each with its own state. One made object, not a template.
- D15-ISSUERS/stale: last read, age, limit, what stopped and what goes on.
- Dark frames are the same pages, legible, in all states opened.

## Answers by group

Written by the models that changed the pages. An answer says what was changed in the source, not what a run showed.

### D01, round 3

Nothing was built, linted, typechecked, tested or rendered. Checks run: `apply_inv.py` without `--write` (problems: 0, no dead ends) and plain text scans of the three files (brackets and quotes balance; every `x()` has three arguments; no Cyrillic in English or Latvian; the action and event ids drawn against the patched inventory, those drawn by helpers read by eye; labels within 30, 32 and 38 characters).

Files: a = `design/preview/src/app/copy/d01a.ts`, b = `.../d01b.ts`, deal = `.../deal.ts` (only added: `GRANT_SPENT`, `GRANT_LEFT`, `SHOP_ORDER`, `at.agreed`, `shopOrder`; it now imports `hosts.ts`, which does not import it back), inv = `inv/d01.json` (58 states added, 58 targets moved, 0 states removed).

#### Findings

| ID | What was done | Files |
|---|---|---|
| N-001, N-017, A-015 | `plain` on APPROVE, DENY, RESULT, GROUP, RECEIPT: loading and error name the thing, not its outcome. The other screens already had neutral titles. The size of the skeleton is a request | a, b |
| N-002, A-038 | The label is "Allow up to 250.00 EUR" (was so in the source); the term is 28 Feb 2027 everywhere, with a deadline | a |
| N-003 | HISTORY and EVIDENCE of an unfinished operation stop at the present: 18 history states and 3 evidence states, each leading back to its page | a, b, inv |
| N-004, A-011 | The three pages after no answer say "No answer came", that a repeat is safe, and show the trace; no claim that nothing arrived; neutral titles | a, b |
| N-005, N-019 | Every D01 button label is within 30 characters in all languages. Whether the 320 frames still overflow is not verified | a, b |
| N-006, A-047 | "Environment: Test" is a row of every result, receipt and "recorded" page; no longer twice on an approval | a, b |
| N-007 | Each receipt has its own id (`IDS.receipts.*`); the imported one has its own operation and no agent | b |
| N-008 | The booking and charge are read at 14:13, the ticket is "issued and read 14:14" | b |
| N-009 | The page after a decision names that decision: 6 `recorded-*` and 7 `denied-*` states, `public-post` before the post, two events of `submitting` for revision 1 and 2. `denied` and its receipt cover every revision of the flight | a, inv |
| N-010 | The request for new terms is true from an open, a changed and an expired offer; `closed` is a page of its own; an order of Paper Lantern has `confirm-order` and `requested-order` | a, inv |
| N-011, A-048 | DIFF/reopen is drawn with its refusal button and the "final" sentence; the deadline stands in the head of each comparison with a refusal | a, inv |
| N-012, A-010 | "Review the hotel" on independent-mixed | b, inv |
| N-013 | The outcome is the head of each receipt; the group part, the audience and the repeated agent and signature rows are gone. The signature rows fold (edit of the coordinator) | b |
| N-014 | The outcome is the head of each group; a Delivery column was added and the service moved under the item | b |
| N-015 | The guidebook change is the edition in both places; all-or-none-rejected is one order inside Paper Lantern | b |
| N-016 | queued rests on the one-time permission; both revocation pages say that nothing has to be confirmed by Linnet Air; compensation-linked opens the receipt of the refund | b, inv |
| N-018, Q-005, Q-006 | Ways back are outlined; "Connected" and "Current" wear the ink ring. "Back" on forbidden is a request | b |
| N-020 | No identifiers inside the sentences of the history, the partial consent and the opened dispute | a, b |
| N-021 | "7.00 EUR higher"; no raw `superseded`; short reasons in all-changed; deadlines on the three pages; the airline request is masked. The Russian seal is a request | a, b |
| Q-004 | The total in the fact list is the heavier value | a |
| Path J03 | partial-two-one is the trip at 14:10 (317.50 charged, 516.50 agreed so far); new-revision and changed-fee name the trip and claim no minutes left | a, b |
| Path R5 | A lost answer ends at RESULT/recovered: read 14:20, receipt 14:21, acknowledged 14:25 | b, inv |
| Feature K04 | A packet can be assembled while the dispute is open | b |
| Q-001, Q-010, Q-018, Q-019, Q-039 | Shared layout and shared words, not changed here | - |
| A-005, A-006, A-008, A-009, A-017 | Cannot be judged or fixed in these files | - |
| N-022, N-023 | D06, D08 and D13 | - |

#### Decisions

- The group value of the flight is that of the trip: partial while the flight is open, completed when it is booked, needs attention on a mismatch. D08 still prints "none" (request).
- One history cannot serve two ends, so each unfinished kind has its own state.
- two-person-first leads straight to two-person-waiting, exact-confirm and the other non-flight decisions straight to their `recorded-*` page: `submitting` is only about the flight.
- A way to a selection reason moved from EVIDENCE/facts to EVIDENCE/offer-facts.

#### Requests

1. `app/standard.ts`, forbidden: `acts` becomes `Object.fromEntries(Object.entries(acts).map(([id, say]) => [id, typeof say === 'string' ? { text: say, kind: 'quiet' } : say]))`, so that "Back" is not the accent.
2. `app/standard.ts`, reopen: the acts of the base lose `says` and `focus`; keep them, so that no screen has to draw reopen itself.
3. `app/copy/common.ts`, `standard.error`: a failed read says "Nothing was accepted and nothing changed"; for a read say only that the page did not load.
4. Done by the coordinator: `fold` of the facts block.
5. `copy/packet.ts`: the receipt of the disputed operation is `IDS.receipts.mismatch`.
6. The seal in Russian lies over the rings (N-021); the loading skeleton is shorter than the page (A-015).
7. D12: none. GRANT/hotel-limits already leads to `D01-APPROVE/changed-nonprice` for the hotel.
8. D08: the group of `op_9f3k7c2a` is the trip, not "none"; print pages for `sold-out`, `unavailable`, `revoked`, `no-effect` and `refund` do not exist, so those receipts offer no print.
9. Integrator: the 58 new states need their stub pages (`--stubs`), after `--write`.

#### Facts invented or changed, for the owner

- Operations: the stay `op_6j3t9p2v`, the refund `op_9f3k7c2b`, the booking stopped by the revocation `op_2q6w8n1d`. Receipts: `rcp_8k2f5w7d` (stay), `rcp_3v7c1m5x` (refund), `rcp_4d9h2s6a`, `rcp_7n3e8b5q`, `rcp_1y6k4u9c`, `rcp_8p5r1j3f` (outcomes without effect).
- Times: the stay read at 14:09; the refund offer open until 30 Dec 2026, 14:20; the attempt of the agent to approve at 14:03 on the first request (was 14:11).
- Paper Lantern order: guidebook 18.50, Lisbon city map 6.00, Portuguese phrasebook 9.50 EUR.
- Guidebook change: 2025 edition in place of 2027 (was a later delivery). The 17:50 flight fails on cancellation, not on the price.
- The unconfirmed domain publishes no proof of ownership.
- Why the standing grant did not pay: 190.00 left (was "the price had changed").

#### Risks

- Types were not checked. The new code follows existing shapes, but only the CI build proves it.
- Until the integrator writes the inventory and the stubs, the builders draw actions the inventory lacks and the build fails.
- Russian and Latvian were not read by a native editor.

#### New states

- D01-APPROVE: `public-post`, `recorded-hotel`, `recorded-grant`, `recorded-partial`, `recorded-refund`, `recorded-card`, `recorded-post`
- D01-DIFF: `none-of-three`
- D01-DENY: `denied-hotel`, `denied-post`, `denied-grant`, `denied-group`, `denied-refund`, `denied-card`, `denied-sender`
- D01-REQUEST-NEW: `confirm-order`, `requested-order`, `closed`
- D01-RESULT: `queued-first`, `recovered`, `hotel-match`
- D01-RECEIPT: `sold-out`, `unavailable`, `revoked`, `no-effect`, `refund`
- D01-HISTORY: `before-decision`, `second-awaited`, `approval-withdrawn`, `terms-changed`, `canceled`, `outcome-open`, `no-answer`, `ticket-open`, `revoked-after-send`, `under-investigation`, `proven-no-effect`, `receipt-open`, `disputed`, `refund-open`, `refund-missing`, `settled`, `imported`, `recovered`
- D01-EVIDENCE: `offer-facts`, `recipient-check`, `rate-facts`

#### Transitions moved

- D01-APPROVE/one-time `details`: D01-EVIDENCE/facts -> D01-EVIDENCE/offer-facts
- D01-APPROVE/one-time `history`: D01-HISTORY/timeline -> D01-HISTORY/before-decision
- D01-APPROVE/standing-grant `approve-grant`: D01-APPROVE/submitting -> D01-APPROVE/recorded-grant
- D01-APPROVE/standing-grant `deny`: D01-DENY/denied -> D01-DENY/denied-grant
- D01-APPROVE/changed-nonprice `deny`: D01-DENY/denied -> D01-DENY/denied-hotel
- D01-APPROVE/changed-audience `deny`: D01-DENY/denied -> D01-DENY/denied-post
- D01-APPROVE/display-currency `rate-details`: D01-EVIDENCE/facts -> D01-EVIDENCE/rate-facts
- D01-APPROVE/two-person-first `approve`: D01-APPROVE/submitting -> D01-APPROVE/two-person-waiting
- D01-APPROVE/two-person-waiting `history`: D01-HISTORY/timeline -> D01-HISTORY/second-awaited
- D01-APPROVE/two-person-same-person `history`: D01-HISTORY/timeline -> D01-HISTORY/second-awaited
- D01-APPROVE/approval-withdrawn `history`: D01-HISTORY/timeline -> D01-HISTORY/approval-withdrawn
- D01-APPROVE/exact-confirm `confirm-exact`: D01-APPROVE/submitting -> D01-APPROVE/recorded-card
- D01-APPROVE/exact-confirm `deny`: D01-DENY/denied -> D01-DENY/denied-card
- D01-APPROVE/irreversible `approve`: D01-APPROVE/submitting -> D01-APPROVE/recorded-hotel
- D01-APPROVE/irreversible `deny`: D01-DENY/denied -> D01-DENY/denied-hotel
- D01-APPROVE/partial-consent `allow-partial`: D01-APPROVE/submitting -> D01-APPROVE/recorded-partial
- D01-APPROVE/partial-consent `deny`: D01-DENY/denied -> D01-DENY/denied-group
- D01-APPROVE/partial-consent `diff`: D01-DIFF/one-of-three -> D01-DIFF/none-of-three
- D01-APPROVE/all-or-none-unavailable `deny`: D01-DENY/denied -> D01-DENY/denied-group
- D01-APPROVE/compensation `approve-compensation`: D01-APPROVE/submitting -> D01-APPROVE/recorded-refund
- D01-APPROVE/compensation `deny`: D01-DENY/denied -> D01-DENY/denied-refund
- D01-APPROVE/compensation `original`: D01-RESULT/compensation-linked -> D01-RESULT/committed-mismatch
- D01-APPROVE/unverified-recipient `deny`: D01-DENY/denied -> D01-DENY/denied-sender
- D01-APPROVE/unverified-recipient `details`: D01-EVIDENCE/facts -> D01-EVIDENCE/recipient-check
- D01-DIFF/audience-changed `decide`: D01-APPROVE/new-revision -> D01-APPROVE/public-post
- D01-DIFF/audience-changed `deny`: D01-DENY/denied -> D01-DENY/denied-post
- D01-DIFF/nonprice-changed `deny`: D01-DENY/denied -> D01-DENY/denied-hotel
- D01-DIFF/all-changed `deny`: D01-DENY/denied -> D01-DENY/denied-group
- D01-RESULT/committed-ack-pending `history`: D01-HISTORY/timeline -> D01-HISTORY/receipt-open
- D01-RESULT/pending-verification `history`: D01-HISTORY/timeline -> D01-HISTORY/outcome-open
- D01-RESULT/indeterminate `history`: D01-HISTORY/timeline -> D01-HISTORY/no-answer
- D01-RESULT/investigating `history`: D01-HISTORY/timeline -> D01-HISTORY/under-investigation
- D01-RESULT/sold-out `receipt`: D01-RECEIPT/review-no-effect -> D01-RECEIPT/sold-out
- D01-RESULT/unavailable `receipt`: D01-RECEIPT/review-no-effect -> D01-RECEIPT/unavailable
- D01-RESULT/revoked-before-send `receipt`: D01-RECEIPT/review-no-effect -> D01-RECEIPT/revoked
- D01-RESULT/revoked-after-send `history`: D01-HISTORY/timeline -> D01-HISTORY/revoked-after-send
- D01-RESULT/cancelled `history`: D01-HISTORY/timeline -> D01-HISTORY/canceled
- D01-RESULT/failed `receipt`: D01-RECEIPT/review-no-effect -> D01-RECEIPT/no-effect
- D01-RESULT/failed `history`: D01-HISTORY/timeline -> D01-HISTORY/proven-no-effect
- D01-RESULT/compensation-linked `open-compensation`: D01-APPROVE/compensation -> D01-RECEIPT/refund
- D01-RESULT/compensation-linked `group`: D01-GROUP/partial-two-one -> D01-GROUP/compensated
- D01-RESULT/stages `history`: D01-HISTORY/timeline -> D01-HISTORY/ticket-open
- D01-GROUP/partial-two-one `item`: D01-RESULT/committed-match -> D01-RESULT/hotel-match
- D01-GROUP/two-done-one-disputed `item`: D01-RESULT/committed-match -> D01-RESULT/hotel-match
- D01-GROUP/all-or-none-rejected `request-new-terms`: D01-REQUEST-NEW/confirm -> D01-REQUEST-NEW/confirm-order
- D01-GROUP/compensating `history`: D01-HISTORY/timeline -> D01-HISTORY/refund-open
- D01-GROUP/needs-attention `history`: D01-HISTORY/timeline -> D01-HISTORY/refund-missing
- D01-GROUP/cancelled `history`: D01-HISTORY/timeline -> D01-HISTORY/canceled
- D01-RECEIPT/review-no-effect `history`: D01-HISTORY/timeline -> D01-HISTORY/terms-changed
- D01-RECEIPT/delivery-pending `history`: D01-HISTORY/timeline -> D01-HISTORY/receipt-open
- D01-RECEIPT/sent-unconfirmed `history`: D01-HISTORY/timeline -> D01-HISTORY/receipt-open
- D01-RECEIPT/signature-pending `history`: D01-HISTORY/timeline -> D01-HISTORY/receipt-open
- D01-RECEIPT/dead-letter `history`: D01-HISTORY/timeline -> D01-HISTORY/receipt-open
- D01-RECEIPT/legacy-unsigned `history`: D01-HISTORY/timeline -> D01-HISTORY/imported
- D01-EVIDENCE/selection-reason `back`: D01-EVIDENCE/facts -> D01-EVIDENCE/offer-facts
- D01-DISPUTE/submitted `history`: D01-HISTORY/timeline -> D01-HISTORY/disputed
- D01-DISPUTE/in-investigation `history`: D01-HISTORY/timeline -> D01-HISTORY/disputed
- D01-DISPUTE/resolved-unchanged `history`: D01-HISTORY/timeline -> D01-HISTORY/settled

Added without moving one: APPROVE/new-revision `group`, APPROVE/submitting `recorded-first`, REQUEST-NEW/confirm `unavailable` and `closed`, RESULT/indeterminate `read`, GROUP/independent-mixed `review-item`, DIFF/reopen `decide` and `deny`.

#### Follow-up: the shop order of J02 (AC-191)

Five new states, in `inv/d01.json`; each needs its stub page.

| From | Action or event | To |
|---|---|---|
| D01-APPROVE/shop-order | `approve` | D01-APPROVE/recorded-shop |
| D01-APPROVE/shop-order | `deny` | D01-DENY/denied-shop |
| D01-APPROVE/recorded-shop | event `placed` | D01-RESULT/shop-match |
| D01-APPROVE/recorded-shop | `home` | D04-HOME/default |
| D01-RESULT/shop-match | `receipt` | D01-RECEIPT/shop |
| D01-RECEIPT/shop | `verify` | D03-VERIFY/idle |
| D01-RECEIPT/shop | `result` | D01-RESULT/shop-match |
| D01-DENY/denied-shop | `home` | D04-HOME/default |

Facts as on D07: Quay Forum shop, quayforum.example, `member-42`; "Tide tables 2027", 1 printed copy, arrives by 8 Jan 2027; 18.00 + 4.50 = 22.50 EUR, a test payment; grant "Orders up to 50.00 EUR". Shown for a decision until 14:40, decided 14:12, read back and acknowledged 14:13, all on 29 Dec 2026. As on D07, the order has no number before it is placed, so "Test order #1042" stands on the result and the receipt only. Group: not part of a group.

Invented, for the owner:

- D07 shows no operation id, so `op_2d7e4b9a` is new, and so is the receipt `rcp_9k4s7u2d`. Both are `SHOP_ORDER` in `deal.ts`.
- Why the owner is asked although 22.50 EUR is within the grant of 50.00 EUR: "Quay Forum shop wants the owner to confirm the first order of an agent, even within your grant". No other page gives a reason. PRD J02 asks only for an explicit consent.
- The basis is a one-time permission.

Requests:

- D07, now leading to the flight or its receipt:
  - EMBED-APPROVAL `summary`, `narrow`, `reopen`, `interrupted` (`decide`) and `top-level` (`open`): to D01-APPROVE/shop-order. `refuse` of `summary`, `narrow`, `reopen` too: the refusal is made there.
  - EMBED-APPROVAL/framed: `approve` to D01-APPROVE/recorded-shop, `deny` to D01-DENY/denied-shop.
  - EMBED-RECEIPT `full`, `open-in-pactlatch`, `reopen` (`open`): to D01-RECEIPT/shop.
  - EMBED-APPROVAL `changed`: to D01-APPROVE/shop-changed; `expired`: to D01-REQUEST-NEW/confirm-shop (see below).
  - No D01 page of this order exists for its refused, differing, unknown, masked, unsigned and unacknowledged branches; those still open the flight.
- D12: the consent before this order must be the one at Quay Forum shop. D12-CONSENT/shop-granted is about Paper Lantern and must not lead here.
- `journey:J02` in the inventory still names D01-APPROVE/one-time, D01-RESULT/committed-match and D01-RECEIPT/effect-match.
- D13-ACTIVITY/basis-order, the target of `activity` on D01-RECEIPT/shop, is not in the inventory or in a patch yet: until it is, `apply_inv.py` reports one broken link.

#### Follow-up: the changed and the expired shop order

Six more states, in `inv/d01.json`; each needs its stub page.

| From | Action | To |
|---|---|---|
| D01-APPROVE/shop-changed | `review-changes` | D01-DIFF/shop-fee-changed |
| D01-APPROVE/shop-changed | `deny` | D01-DENY/denied-shop |
| D01-DIFF/shop-fee-changed | `decide` | D01-APPROVE/shop-new-revision |
| D01-DIFF/shop-fee-changed | `deny` | D01-DENY/denied-shop |
| D01-APPROVE/shop-new-revision | `approve` | D01-APPROVE/recorded-shop-new |
| D01-APPROVE/shop-new-revision | `deny` | D01-DENY/denied-shop |
| D01-APPROVE/shop-new-revision | `diff` | D01-DIFF/shop-fee-changed |
| D01-APPROVE/recorded-shop-new | `home` | D04-HOME/default |
| D01-REQUEST-NEW/confirm-shop | `request` | D01-REQUEST-NEW/requested-shop |
| D01-REQUEST-NEW/confirm-shop | `back` | D07-EMBED-APPROVAL/expired |
| D01-REQUEST-NEW/requested-shop | `home` | D04-HOME/default |
| D01-RECEIPT/shop | `activity` | D13-ACTIVITY/basis-order |

- Shipping 4.50 to 6.00, total 22.50 to 24.00 EUR, raised by the shop at 14:06. As on D07, the first terms are "asked for", not "agreed": nobody had approved them.
- `recorded-shop-new` stands apart because `recorded-shop` leads to a result of 22.50 EUR. It ends at the recorded decision: no result or receipt of 24.00 EUR is drawn.
- `denied-shop` names no sum, so it is true for both revisions.

### D04 and D09, round 3

Nothing was built, linted, typechecked, tested or rendered. Checks that ran are python text scans only: brackets and quotes of both files, three arguments and languages of every x(), label lengths, action and event ids of each drawn state against the patched inventory, and `apply_inv.py` without --write (problems: 0).

Files: `design/preview/src/app/copy/d04.ts`, `design/preview/src/app/copy/d09.ts`, `inv/d04-d09.json` (52 states set, 4 added).

New states, a stub page is needed for each (`--stubs`): D04-SHELL/test-owner, D09-RECOVERY/keys-lost, D09-RECOVERY/ownership-confirmed, D09-RECOVERY/deadline-passed.

#### New findings

| ID | What was done | Files |
|---|---|---|
| N-001 | Cause: `.dialog` is a grid whose implicit column grows with the longest unbreakable content. Copy is shorter; the CSS is request 1 | d09.ts, request |
| N-002 | Three separate statements on confirm, pending, withdrawn, unconfirmed and restored: revoked at PactLatch, what each service confirmed (time or "Not yet"), already sent. Linnet Air has a row of its own. code-wrong and deadline-passed show only the PactLatch statement, so they stay short | d09.ts |
| N-003 | D04-AGENTS/partial keeps Revoke all access and Ended grants; D04-HOME/partial keeps Review the request; the waiting row is a link. Also D04-ORG-SELECT, D09-AGENTS, D09-IMPORT | d04.ts, d09.ts, inventory |
| N-004 | The code leads to ownership-confirmed (no key yet, not active). Server makes and proves a new key there, then restored | d09.ts, inventory |
| N-005 | The control shows `fernhill-agents.json, 12 KB`; the notice is `noAnswer(locale)` | d09.ts |
| N-006 | Import for an organization on D04-AGENTS/active and empty, and on D09-AGENTS/first-run. The door on D15 is request 5 | d04.ts, d09.ts, inventory |
| N-007 | Already answered in the source (shorter Russian label, buttons wrap) | none |
| N-008 | Each row of Home, History and Access names Test beside the agent | d04.ts |
| N-009 | created, repeated and claimed lead to D10-AGENT/no-access. The present D10 source no longer counts a paused installation there | inventory |
| N-010 | Alex is a developer with test only on list, env and test, where the switch is off with its reason. The pages with the switch belong to the owner, Idris Vale | d04.ts, inventory |
| N-011 | One list of what a service learns, on details and privacy | d09.ts |
| N-012 | Every key and issuer have their own actions on start. System events lead to the invitation, first-run and repeated pages; "Decide later" leads to pending-claims | d04.ts, d09.ts, inventory |
| N-013 | The waiting step shows the key Laptop named; the mismatch refers to it | d09.ts |
| N-014 | Personal list: one agent, Atlas. Import: Tally, Courier (exists, skipped), Pilot, Beacon, in Live, by Mara Lind | d09.ts |
| N-015 | Devices and agents: the action is off with its reason when stale or offline | d04.ts, d09.ts |
| N-016 | One helper, `again`, keeps the buttons, off with the reason. The expiring session keeps Revoke all access | d04.ts, d09.ts |
| N-017 | deadline-passed has its own reason and date | d09.ts, inventory |
| N-018 | Row 4 keeps its confirmed domain; it failed because another change held the agent list. Preview says who answers the domain check | d09.ts |
| N-019 | "Four steps are done"; Live waits for the owner | d04.ts |
| N-020 | Identifiers and keys are in the monospaced face | d09.ts |
| N-021 | Request 2 | request |
| N-022 | The reopened invitation and claim keep both buttons with what follows | d04.ts, d09.ts |
| N-023 | Request 3 | request |
| N-024 | The wizard has its own code, V3HN-6PKR, and one deadline, 14:20 | d09.ts |
| N-025 | Way back added on invalid; the line under the choice is request 4 | d04.ts, inventory, request |
| N-026, N-028 | Request 6 | request |
| N-027 | The organization menu opens over the test page, the sections over History | d04.ts |
| N-029 | English "cabinet" is "workspace" in both files. Request 7 must be applied with it | d04.ts, d09.ts, request |
| N-030 | Request 8. ownership-confirmed leads back to Atlas by a button | d09.ts, request |
| N-031 | Not changed. A native editor has to decide | none |

#### Earlier findings that were not Fixed

| ID | What was done | Files |
|---|---|---|
| A-006, A-008, A-009, A-017, Q-045 | Not work for these two files. `focus` was added only on keys-lost | none |
| A-011 | See N-005; every failed send says no answer came | d04.ts, d09.ts |
| A-013 | Request 9 | request |
| A-014, Q-001 | Own sentences for D04-HISTORY, D04-ORG-SELECT and D09-AGENTS; D04-ONBOARD/offline no longer claims finished steps | d04.ts, d09.ts |
| A-023 | See N-009, N-010, N-014. Atlas has four grants everywhere here | d04.ts, d09.ts |
| A-089 | Not justified: the words tell revoked, expired and used up apart, and all three give no access | none |
| Q-005 | unavailable has its main action first. "Go to step 4" stays the accent: it is the one way forward | inventory |
| Q-010 | EET no longer breaks from its time in the ended grants | d04.ts |
| Q-019 | Dates added to both sentences | d04.ts, d09.ts |
| Q-021 | «учётная запись» in the heading and the text | d04.ts |
| Q-029 | D10's wording; not checked again | none |
| Q-034 | Both banners stand over the owner's test page and no longer repeat themselves in the body | d04.ts |

#### Paths

- J01, R1: created leads to D10-AGENT/no-access.
- H5: the import runs in Live and leaves Courier as it is. The step from D15-ISSUERS/local-mode is request 5.
- H2: still broken. D04-HOME/no-agents can only create or connect an agent, and D11-LINK/confirm links one that exists. The path in the inventory needs the D09 steps between them.

#### Requests

1. `design/components/overlays.css`: `.dialog { grid-template-columns: minmax(0, 1fr); }` and `.conseq li > * { min-width: 0; overflow-wrap: anywhere; }`.
2. `design/preview/src/app/app.css`, after `[data-columns="120"] .term__out`: `@media (max-width: 40rem) { :is(.console__main, .gate) .term__out { box-sizing: border-box; width: auto; } }`.
3. `common.ts`, partial.text, English: `Did not load: {part}. It is marked where it belongs; the rest of this page is current.` The part then starts with a small letter: the English `part` values begin with a capital, so lower the first letter in the `tokens` of `standard.ts` (and in D09-IMPORT/partial, which fills the text itself).
4. `design/preview/src/site/Blocks.astro`, line 291: `aria-invalid={field.error ? true : undefined}` on the `<select>`, with the error line that an input has.
5. D15: action `import` > D09-IMPORT/upload on D15-ORG-AGENTS/list and D15-ISSUERS/local-mode, quiet, `Import agents` / `Импорт агентов` / `Importēt aģentus`.
6. CSS: a state with its ring stays on one line in a table cell at 1280 (N-026); space under the environment chip at 320 (N-028).
7. "cabinet" to "workspace" in English: `common.ts` lines 59 and 114, then d05a, d05b, d05c, d06b, d08a, d10, d13, d14.
8. `AppSpec`: a link for `crumb`, drawn in `View.astro` line 35.
9. `common.ts` line 190, `who.personal`: `Support, if this address should open` / `В поддержку, если адрес должен открываться` / `Atbalstam, ja šai adresei jāatveras`.
10. D10-INSTANCES/keys-lost: `recover` > D09-RECOVERY/keys-lost instead of start. Until then keys-lost has no way in.
11. `standard.ts`: carry `actsAt: base.actsAt` into partial. Without it the kept actions move to the foot.
12. D14-APPEAL/compose offers no dispute about a recovery, though D09-RECOVERY/unconfirmed leads there.
13. D08-EMAIL-ACCESS/recovery should open D04-RECOVERY/link-opened, not completed.

#### Transitions changed

- D09-RECOVERY: pending and code-wrong `check` > ownership-confirmed (was restored); pending `rejected` > deadline-passed (was unconfirmed); withdrawn and unconfirmed `restart` > pending (was start). `open` > D10-INSTANCES/list removed from withdrawn and restored: that list shows Server with its old key. restored leads to D11-CONNECT/discovered.
- D04-SHELL: live `switch-env` and switch-confirm `cancel` > test-owner; live lost `org`; nav-mobile `open` > D04-AGENTS/active.
- D09-AGENTS/pending-claims keeps only `review`.

#### Facts invented or changed, for the owner

- Recovery, 29 Dec 2026: key revoked and Quay Forum confirmed 14:10, Hotel Linden 14:11, withdrawn 14:12, refused 14:13, ownership 14:14, new key SHA256:e52c…90d1 proved 14:16. Paper Lantern has not confirmed. Command code V6HN-3RTC, valid until 14:29. The `atlas enroll --recover` command.
- The claim is now about Laptop, not Server.
- Import names Tally, Pilot; the file is 12 KB; Mara Lind runs it.
- History has five operations: the trip's hotel, 299.00 at 14:08, and a flight of 60.00 on 29 Dec, 10:15, were added. The guidebook of the trip is not listed. D12 gives the 60.00 flight the same time.

#### Build risks

- The four stub pages must exist and the patch must be applied together with the source: ids are matched exactly.
- d09.ts now imports `again` from d04.ts.
- `again` calls the page's own builder for stale, offline and reopen; those inventory entries list the base ids too.
- Types were not checked, mainly the table cells that hold two values in D09-AGENTS and the `sites` block in D09-RECOVERY.

### D05, round 3

Nothing was built, linted, typechecked, tested or rendered. Checks run: python text scans only (brackets; three arguments of every x(); the same variables in three languages; label lengths; unused names; action and event ids against the patched inventory) and `apply_inv.py` without `--write`: `problems: 0`, dead ends 0. The ID scan is a reader of text, not of code: it flags states drawn through helpers, and I checked those by reading. Every width claim (320, 390, 768) is unverified.

Files: `d05a.ts`, `d05b.ts`, `d05c.ts` in design/preview/src/app/copy; patch inv/d05.json (49 states set, 41 added).

#### New findings (D05-)

| ID | What was done | Files |
|---|---|---|
| N-001 | Every form after no answer uses `noAnswer` with a trace row and claims no outcome. A credential: the list shows whether it exists; its secret is shown once only | a, b, c |
| N-002 | Wrapping is shared CSS (integrator). Here every button label is 30 characters or fewer. QUOTAS header: own short heads, last one "Basis" / «Основа» / "Pamats". Not rendered | b, all |
| N-003 | "Open the mapping" from the failed contract leads to the mapping of errors, which has a row and a page for the code (`error-field`, `errors-saved`) | a, patch |
| N-004 | The rollback dialog says what happens to write and to the contract tests | a |
| N-005 | Same POLICY and REPLAY numbers as D16-SIMULATION/ready; run line with who, when, period | c |
| N-006, N-028 | The copied draft is version 7, the one D12-CONSENT/policy-activation asks for. No promised version 8. Rollback takes "the next free number" | c |
| N-007 | Published: version 7 reaches every check by 14:25 EET; until then some still use version 6 | c |
| N-008 | The chosen file stands in the control with its size | a, c |
| N-009, N-039 to N-041, N-055 | Import runs under the owner's sign-in; 4 members wait, are approved (`members-waiting`, `members-approved`); `secrets-set` lets the import finish; "Import a file" names the other installation; "Choose another file" | c, patch |
| N-010, N-014 | `role-edit` chooses role and environment; the confirmation lists every right gained and lost, from the one table of rights | c, patch |
| N-011 | Result pages: credentials `list-created`, `list-rotated`, `revoked`; members `role-changed`, `removed`, `list-invited`; applications and recipients likewise | b, c, patch |
| N-012, N-018, N-019 | `live-off`; blocked points to the failing service and recipient; dialogs name receipts, revocations, decisions, recipient and key | c, patch |
| N-013, N-031, N-035, N-061 | Stale and offline pages keep the page with no live final act (`held`). The engine still drops buttons: request 1 | a, b, c |
| N-015, N-066 | Rights table of 32 rows, three columns, filter by object; the role page is made from it | c |
| N-016 | PRD.md states no rule for an unknown publisher; it names only allow, step_up, manual_review, deny. I took the rules in force on D14-POLICY/rules and D05-SERVICES/admission says them | a |
| N-017, N-060 | Report link only on Hotel Linden, whose report it is; dates and version stated | a |
| N-020, N-021 | `disabled` and `ready`; neutral head while loading | a, patch |
| N-022, N-024 | One set of unknown fields; `cost_centre` in diff and file; compared with version 4; draft is version 5 | a, patch |
| N-023 | The readback differs because of the mapping, not the service | a |
| N-025, N-026 | Registers a new application "Report builder" with its two addresses; an application opens and is suspended with a reason; a recipient opens, is changed, paused, removed | b, patch |
| N-027, N-057 | The draft row is a link; `published` and `rolled-back`; dialogs stand over their own page | a, patch |
| N-029, N-030, N-032, N-052 | Date, person, period; the manual-review row opens (`transition-review`); sample is synthetic throughout; "No access has changed" is a plain notice; progress and cancel | c, patch |
| N-033, N-034 | Comma and point are both accepted; shorter options | c, a |
| N-036 | `approve-confirm`, `decline-reason`, `declined`, `withdrawn` | c, patch |
| N-037 | `rotation-plan` with a choice of day; `active-planned`; `rotation-canceled` | b, patch |
| N-038 | Times not justified: a page loaded at 14:10 is 47 minutes old at 14:57, so "14:09" is true on it. Buttons: see N-013 | none |
| N-042 | Denied attempts, last unit, readback mismatch, failed test each have a control that leads there | a, b, c |
| N-043, N-044, N-056 | Adds a new recipient, "Receipt archive", and the list shows it; incidents go to Team chat in both places; second test has its own event ID; one name for "sent, not confirmed" | b, patch |
| N-045, N-047 | The form opens with the saved values; `rules-saved`; `status-failed` with a link to the members | b, patch |
| N-046 | Six receipts wait in order at the cursor, move to undelivered after 24 h; resume says the same one may arrive more than once (PRD 5.4) | b |
| N-048 | Request 3 | none |
| N-049 | Not justified: BRIEF.md requires the demonstration mark | none |
| N-050, N-051, N-053, N-054, N-058, N-059 | Count, cancel, next try; no active key in the archive; quota told "when it passed 70%"; mono for IDs; singular part names; next check and "Check again" | a, b, c |
| N-062 | The form keeps the name Stores desk, because the path goes on with it; a hint now says that reading its schema again starts a new draft and that another name connects another service. Too-large is an event; only two actions link, to their own page | a |
| N-063, N-064, N-067, N-068 | Whom to ask for a live credential; invitations listed and withdrawn; links to the unreached pages | b, c, patch |
| N-065 | Expiry on every row; shorter sample secrets. The clipped box at 320 is not verified | b |

#### Earlier findings not marked Fixed

| ID | What was done |
|---|---|
| A-004, A-011, A-023, A-066, A-097, A-105, A-108 | Answered by the rows above |
| A-005 | Targets checked against N-005, N-016, N-018 |
| A-006, A-008, A-009 | Not a matter of these files: they need the run, the inventory or a live page |
| A-012 | Rights added; those of people, moderators, publishers and support staff belong to roles outside this organization |
| A-014, A-015, Q-001 | Own sentences and shapes where the copy can; the rest is request 1 |
| A-020 | Shorter names and IDs; breaking is shared CSS, not verified |
| A-026 | One verb each: «одобрить», «зарегистрировать» |
| A-079 | Request 5 |
| A-100, Q-012 | Own date range, page jump and sorting: left for the owner. The matrix has a filter |
| A-103, Q-005, Q-007, Q-046 | Already answered or not justified: the errors table now opens; a refused page has one way out; the focus stands on the refusal; the author of a version can lack the right today |
| A-104 | See N-002 |
| Q-006, Q-008, Q-010, Q-013, Q-022 | Shared components, request 3 |
| Q-019, Q-020, Q-021, Q-028 | Full dates; "console", "email", "Connected services"; steppers are in the body, so they stay on standard states |

Coordinator's fact on D05-MEMBERS/deactivated: the time is 13:23, the entry is the last of the history. The directory is «Каталог компании» / "Uzņēmuma katalogs" everywhere in D05. Courier only reads until a new curator.

#### Paths

- K02: editing, run, result, copied draft (7), D12 activation, confirm, second review by the owner, published. D12 and D16 were read: same versions and numbers.
- J06, H5, R4: D05-ROLES/same-decision links to the handover of Courier and to connections by service, and says they are other people's. D05-TEST/last-unit links to sold-out and lost-answer pages and to the agents, as the same kind of case and not the same request.

#### New states (41): `--stubs` writes their pages

MEMBERS list-invited, role-changed, removed, invitation-withdrawn, role-edit. POLICY-SIM transition-review. POLICY-PUBLISH withdrawn, approve-confirm, decline-reason, declined. CONFIG-TRANSFER secrets-set, members-waiting, members-approved. PRODUCTION live-off. MAP fields-saved, errors-saved, error-field. MANIFEST published, rolled-back. WRITE ready, disabled. AGENT-APPS list-registered, active, suspend-confirm, list-suspended, list-resumed. CREDENTIALS list-created, list-rotated, revoked. SIGNING-KEYS rotation-plan, active-planned, rotation-canceled. SUBSCRIPTIONS list-added, test-new-ok, recipient, edit, changed, remove-confirm, removed. NOTIFY rules-saved, status-failed.

Final acts that used to return to the unchanged list now lead to these. The registry's required transitions are kept.

#### Requests

1. `standard.ts`: keep the safe buttons on partial; on stale and offline draw the others unavailable with the reason; loading shapes for `pairs` and for a form with `choices`.
2. `Cell.astro`: a cell with both `href` and `code` should be in mono; today `code` is ignored.
3. Shared CSS and components: opaque phone sheet with all edges (N-048, Q-022); state colours (Q-006); lone "EET" and floating values (Q-010); menu, crumbs, "Clear filters" (Q-013); stacked pairs (Q-008).
4. `common.ts`: "did not load and is marked" for a plural part.
5. D04-HOME and D04-SHELL/live: "Your personal cabinet" on SERVICES opens the home of Alex Morgan while a member of staff is signed in (A-079).
6. Inventory titles a patch cannot change and that still claim an outcome: the "was not sent / nobody was invited" titles of the no-answer states; SUBSCRIPTIONS/resumed ("each once"); SERVICES/admission.

#### Facts invented or changed, for the owner

- Publication times: 15 Dec 10:20, 3 Dec 09:15, 2 Dec 16:40, 20 Nov 11:05, 12 Nov 14:30, 4 Nov 12:00. Reason of the decline.
- Audit: a row 10:40, Elin Sato resent a receipt; a 12:00 row removed.
- Tests: 7 of 12 and 42 of 100 in progress, next check 14:14, next try 14:12, 422 `unit_reserved` instead of 410 `unit_retired`; write runs on 22 Dec at 15:20 and 15:48; schema file 212 KB; sample amounts 189 and 206 EUR; `legacy_flags`, `unit.custom`.
- Application "Report builder"; recipient "Receipt archive" at archive.fernhill.example; names of secret references; expiry dates 1 Feb, 10 Feb and 29 Mar 2027.
- ERP: 6 receipts wait, the oldest since 28 Dec 16:20 EET. An undelivered receipt raises no webhook; a changed incident goes to Team chat.
- Seven more rows of rights than before. Rights limited to assigned cases say so in the row.

#### Build risks

- The build fails until the patch is applied and the stubs are written: the copy asks for ids that only the patch has.
- No typecheck was run on large edits of three files. Most likely to fail: the shared list helpers (`list`, `body`, `single`, `signing`, `rules`) and optional `href` values.
- Russian and Latvian were written by me and not read by a native editor.

### D06, round 3

Nothing was built, linted, typechecked, tested or rendered. Checks run, all plain text scans: balance of brackets and quotes and the three arguments of every x() in d06a, d06b, d06c and ops; names used only once; label lengths of actions, submits and events (a label with a value in it is not measured); the action and event ids each state draws against the patched inventory; `apply_inv.py` without `--write`: problems 0, dead ends 0. The id scan found no id of the inventory that is not drawn, and one drawn in excess: DISPUTE/answer-source `lost`. It is false: the event stands behind a condition that this state does not meet.

Widths, focus order, themes and the look of any new state are not verified. RU and LV were not read by a native editor.

Files: `design/preview/src/app/copy/{d06a,d06b,d06c,ops}.ts`; patch `inv/d06.json`. Letters below: a, b, c = d06a.ts, d06b.ts, d06c.ts.

#### Findings

| ID (D06-) | What was done | Files |
|---|---|---|
| N-001 | committed and failed rest on a complete reading of 14:35, after the question. The comparison of 13:50 ran on incomplete records and is said to prove nothing | a, b |
| N-002 | rolled-back: reconciled except 1 operation, still unknown and blocked, in the lead, the strip and the row | b |
| N-003 | overdue names one late site. Stacking the name over the state on a narrow screen is shared CSS: request, not verified | a |
| N-004 | The dispute is dsp_3c8w5x, op_9f3k7c2a, 213.00 against 206.00, pkt_6r1y4b, receipt `IDS.receipts.mismatch` | a |
| N-005 | deleted: removed from the working database; backups expire by 11 Feb 2027. Also in the dialog and on the scheduled page. The deletion of a support case follows the same rule | c |
| N-006 | "Review the update", then public-update-confirm: full text, who reads it, no recall, ink button. The height of a text area is shared CSS: request | b, patch |
| N-007 | One list of updates, below. After publishing the link leads to D02-STATUS/incident-updated | b |
| N-008 | Receipts do go out; only email is late. The public check needs the name "Email delivery": request to the site | none |
| N-009 | Refund asked 14:45, sent 14:52, read 15:20 | a |
| N-010 | Resent and acknowledged 14:28, resolved 14:30, reopened 14:40, closed 14:45 | c |
| N-011 | overdue: 30 Dec 12:07, only Paper Lantern open. recovered: 12:08, 2 of 3 | a |
| N-012 | Three parts: stopped at PactLatch, sent before that, the site | a |
| N-013 | "Record the answer" with its form, result and lost state; close-confirm; the right disputes.manage; resolved shows a fact that matches | a, patch |
| N-014 | The first action says why the receipt is held | a |
| N-015 | The lead claims nothing about limits. The second notice stays: it stands where the bar was and names the part; the engine draws it | b |
| N-016 | Balances open until read; one rule for resuming (settled or blocked); "Not needed" for a done operation | b |
| N-017 | Another operation carries the number | a |
| N-018 | `exp_9s2m6t` for Saltmarsh Outfitters | c, ops |
| N-019 | "Download the file"; the page matches what the form offers; own id `exp_4w8c1d` | b, patch |
| N-020 | Backups in the dialog and the result; subject-report covers 1 operation, `cln_8d3f4c` | b, patch |
| N-021 | "Lift the hold": dialog with a reason, then hold-lifted | b, patch |
| N-022 | Way to the cases on received, resolved and closed; a text box to reopen; "End access to the packet" with dialog and result. "What support sees" no longer opens the form that sends a packet | c, patch |
| N-023 | Strip, send time, way back | a, patch |
| N-024 | Shared CSS. SUPPORT-SESSION/active is shorter. No width was measured | c |
| N-025 | One installation on the path: the managed cloud, as on the page the backups are opened from | b |
| N-026 | Publisher `saltmarsh.example`; "Close, no limit needed" with a reason and a result; limit-saved; a reason before the deletion. "update": no break found in the text | c, patch |
| N-027 | "Open the queue" leads to the whole queue, not to undelivered receipts. There is no state filtered by "waiting" | b, patch |
| N-028 | Both return to ready; `wait` leads into retry-wait | a, patch |
| N-029 | One list `reads` and `closedTo` for grant, access and session; support never unmasks, so the refused request is gone from the audit | c |
| N-030 | Names are links | c, patch |
| N-031 | "Sent in the window" in the lead, the log and the public text | b |
| N-032 | Action under the lead at 70% and 90% | b |
| N-033 | One state word, "Compare the revisions", "Is closed by this" | a |
| N-034 | Not done here: the engine takes the actions away. Request | none |
| N-035 | Reasons are text areas; "Not acknowledged" is the short option | a, b, c |
| N-036 to N-040 | Shared code: requests. Two before-and-now values in c are joined by a comma | c |
| A-116 | completed shows the refund's own four facts | a |
| A-127 | The restored row is marked `current`. The open selects at 390 are not changed | a |
| A-008 | `focus` on every new dialog and first field; the rest as it was | patch |
| A-010 | received and running have actions | a, c, patch |
| A-011 | escalate and the closing of a dispute have a lost state; hold, duty and the first limit already had one. All say "No answer came" and that a repeat is safe, under neutral titles | a, b, c, patch |
| A-012 | resolve names its right | a |
| A-014, A-015 | Shared texts and skeleton shapes: requests | none |
| A-020, N-036 | Break inside a token: request | none |
| A-023 | See N-009 to N-011 | a, c |
| A-028 | REDELIVER and SUPPORT-SESSION/active cut; words on a first screen not counted | a, c |
| Q-006 | "30 days", 500.00 EUR, SEV1 and the version are plain or marked as present | b |
| Q-012 | The packet is one form; each field carries its value | c |
| Q-013 | Title is "Retention". "Clear the filter" is hidden by `hidden` and base.css when nothing is set: already answered | b |
| Q-020 | "Notices after sign-in" | b |
| Q-023 | Ticks have names under the bar; its width is shared CSS | b |
| Q-032 | Not shortened: the log is the record the public list is checked against | none |
| Q-033 | Queue rows rewritten; the accent count was not measured | a |

#### Paths

| Path | Result |
|---|---|
| J05, R3, K01 | overdue and recovered are 2 of 3 on 30 Dec. The 1 of 3 of D13 is an earlier minute |
| J07, R5, D01-N-022 | OPERATION/pending-verification, RECONCILE/match and REDELIVER/acknowledged are op_9f3k7c2a, 206.00: 14:12, 14:20, 14:21, 14:25 |
| J08 | Not changed as a path: last seat allocated once; unknown outcomes settled or blocked before a repeat |
| R4 | New RECONCILE/unit-match: `req_st_5521` has one issue `iss_7c41`, `req_st_5522` got sold_out, stock from 1 to 0 once. QUEUE/investigating, where the lost answer of D05-TEST/last-unit leads, opens it |
| R6 | New RECOVERY/restored, a drill of 31 Dec 2026 and called so on the page: the copy of 30 Dec 03:00, the correction of APL-0457 (30 Dec 10:15) applied again and in force, the old denial still reproducible, no revoked access back, all sending blocked 10:00 to 10:40. Opened from the runbook |
| H4 | appeal-linked is APL-0462, `open` to D14-APPEAL/late-in-review |
| K04 | One fixture for the dispute and the packet |
| Incident and public update | See N-007, N-008 |

#### For the site

Public updates of 29 Dec 2026, one list for D06-ENVIRONMENT/incident and D02-STATUS:

| Time | What it says | Next by |
|---|---|---|
| 13:05 EET | The database failed at 12:40, the standby serves since 12:43 | 13:35 |
| 13:35 EET | The operations of the window are being reconciled and stay blocked | 14:05 |
| 14:05 EET | Contained. 1 operation sent in the window is still unknown and blocked. Email notices late since 13:58 | 14:35 |
| 14:10 EET | The same facts, next time moved | 14:40 |

12:40, 12:43 and 13:58 are events, not updates. `public-status` of public-update-sent leads to D02-STATUS/incident-updated (patch of the site). Needed: the name "Email delivery" for the check now called "Delivery".

#### Shared requests

- standard.ts, stale and offline (N-034): draw the base state's actions disabled with `t.stale.off` or `t.offline.off`, as a form already does. Offline: the time of the copy (A-014).
- standard.ts, partial (N-040): `tone: 'open'` in place of `'alert'` for the missing cell.
- common.ts, loading and error (N-038): a noun in the accusative, "Загружаем операцию".
- CSS: no break inside an identifier, URLs break at a slash (N-036); buttons wrap at 320 (N-024); a note on its own line or after a comma (N-037); a full border on the dialog sheet (N-039); taller text areas (N-006); site name over its state on a narrow screen (N-003); a wider bar (Q-023).

#### Requests to other groups

- D05-SUBSCRIPTIONS/resumed is at 14:10, but the flight's receipt is held at 14:21 and 14:22: better 14:24.
- For the integrator, in `flows` of inventory.json (a patch cannot change them): journey:R4, D06-RECONCILE/match becomes D06-RECONCILE/unit-match; journey:R6, D06-RECOVERY/reconciled becomes D06-RECOVERY/restored. In `path` and in `pairs`.

#### For the owner: facts made up or changed

New ids in ops.ts (`flightBefore`, `groupBefore`, `hotelReview`, `receiptBefore`, `requestBefore`, `bookingBefore`, `flightDelivery`, `flightEvent`, `exportCloud`); queue clock 14:22; reading 14:35; filing 15:10; the hours of N-009 and N-010; `exp_4w8c1d`, `cln_8d3f4c`; publisher `saltmarsh.example`; the reasons in the new forms; 11 Feb 2027; the two requests for the last unit at 13:41 and their reading at 13:42; the drill of 31 Dec, 10:00 to 10:40, with its copy of 30 Dec. No existing value of ops.ts was changed.

#### New states (20), stubs by the integrator

DISPUTE: answer, answer-not-sent, answer-saved, answer-source, answer-source-saved, escalation-not-sent, close-confirm, resolution-not-sent. RECONCILE: unit-match. RECOVERY: restored. RETENTION: hold-lift-confirm, hold-lifted, subject-report. ENVIRONMENT: public-update-confirm. SUPPORT-CASE: packet-end-confirm, packet-ended. CLOUD-ORG: limit-saved, delete-reason, dismiss-confirm, dismissed.

Retargeted transitions are the `set` part of the patch.

#### Build risks

- The id scan reads text and not types: a wrong type or a missed id shows only in the build.
- After "limits saved" or "report closed" the way back shows the page as it was before: states do not remember.
- Forms added in this round without a lost-answer state: reopening a case, lifting a hold, ending the packet access, closing a report.

### D07, third round

Nothing was built, linted, typechecked, tested or rendered. Checked by text scans only: brackets and quotes balance in the six files, every `x()` has three arguments, literal labels fit 30 characters (events 32/38), and the ids each state draws were compared with the patched inventory; states whose ids are drawn through a helper were traced by hand. `apply_inv.py` without `--write`: problems 0, dead ends 0 with all patches present (197 states over all patches have no page file yet).

Files: `C` = design/preview/src/app/copy. Patch: inv/d07.json (130 states added, 193 changed).

#### Findings

| ID | What was done | Files |
|---|---|---|
| N-001 | Fixed. Receipts `refused`, `differs`, `unknown`, `not-acknowledged`; each status opens its own | C/d07embed.ts, patch |
| N-002 | Fixed. A waiting request is "New test order: Tide tables 2027", with no number. The mismatch row says that another order is asked for anew and that #1042 stays charged. The required transition is kept | C/d07embed.ts, C/d07op.ts, C/hosts.ts |
| N-003 | Fixed. Results, journal rows and receipts name a test object and "24.00 EUR, test payment"; embedded receipts have "Environment: Test" | C/hosts.ts, C/d07op.ts, C/d07embed.ts, C/d07setup.ts |
| N-004, N-013 | Fixed. The list has six agents, with revoked, blocked and overdue rows and two lines above it with links. After a decision the way back leads to a list that agrees with it. The overdue revocation is of agent -38 on 29 Dec; member-42 is revoked on 30 Dec, revision 12. The role change is linked from the journal, the removal page from `disabled` | C/d07life.ts, C/d07op.ts, patch |
| N-005, A-143 | Fixed, except a row for the switch to Live: `entries-cancelled` and `entries-accepted`, and a row for the decision | C/d07op.ts, patch |
| N-006, A-007, A-107 | Labels are within 30 characters. Wrapping was answered by the integrator; widths need a render | C/d07life.ts |
| N-007, N-014, N-016 | Fixed. Money and stock rows, four marks for the cancellation with the read time, and a refund that can be started at the four shops. WHMCS says nothing was paid. The strip on the refund page is gone: the order states its own result | C/d07op.ts, patch |
| N-008, A-128, Q-002 | Partly. `in-admin` draws the host's package list with its columns and row actions in place of ten rows of prose. The host's own notice area is a request | C/hosts.ts, C/d07setup.ts |
| N-009 | Fixed: "could not check" | C/d07ext.ts |
| N-010 | Fixed. The nine other hosts no longer open the shop's embedded parts and have their own `receipt` | C/d07op.ts, patch |
| N-011 | Fixed. Reconnect is a PactLatch page that starts with the installation; `reconnect-fresh` follows an erasure | C/d07life.ts, patch |
| N-012, A-023 | Fixed inside D07, one clock below | all six |
| N-015, A-137, Q-010 | Fixed: both columns hold a value, "Asked for" in place of "Agreed" where nothing was agreed | C/d07op.ts, C/d07ext.ts |
| N-017 | Fixed for META, YOUTUBE, COMMERCE, BOOKING, CARRIER (new terms, or drop). YANDEX keeps the retry: its error asks for a reload | C/d07ext.ts, patch |
| N-018 | Fixed on the member and role pages. The WooCommerce matrix is a request | C/d07life.ts |
| N-019, A-141 | Fixed: the head follows the state (version, access, storage, tabs) | C/hosts.ts, C/d07setup.ts, C/d07life.ts |
| N-020 | Fixed: ink refusal, a question before the block | C/d07life.ts, patch |
| N-021 | Fixed | C/d07embed.ts |
| N-022, A-011 | `noAnswer` and a trace ID in SETUP and LIFE. The cut field value is a request | C/d07setup.ts, C/d07life.ts |
| N-023, N-024, Q-019 | Fixed | C/d07ext.ts |
| N-025 | Partly: rows cut in `in-admin`, `level`, the queue and `contract-only`. The revocation and member pages are still long | C/d07setup.ts, C/d07ext.ts, C/d07life.ts |
| N-026, Q-021 | Partly: the cancel dialog and "approve" on COMMERCE. Not a native edit | C/d07op.ts, C/d07ext.ts |
| N-027 | Request (CSS) | none |
| N-028, A-013 | Already answered in standard.ts (a real button; no service name on a forbidden page). The time of the copy on host pages is not drawn | none |
| N-029 | Fixed: the host's own word heads its log, and the registration has a full time. The object link of the draft row stays, the registry needs it | C/d07op.ts, C/hosts.ts |
| N-030 | Times fixed. A sketch of the shop page around the part is not drawn | C/d07embed.ts |
| N-031 | Fixed | C/d07setup.ts |
| A-002 | Closed by N-002 | C/d07op.ts |
| Q-005 | Fixed on `cancelled` and `accepted`; the rest is shared style | C/d07op.ts |
| Q-006 | Overdue and Conflict use the alert tone. The mark on buttons is a request | C/d07life.ts |
| Q-017 | The line "which is not drawn here" is cut. The other demonstration lines stay | C/d07setup.ts |
| Q-032 | Fixed: 3 rows and the three statuses | C/d07setup.ts |
| Q-038 | Not changed: tabs and the steps component are shared | none |
| A-014, A-015, Q-007 | Not changed. A-014 needs host texts; A-015 and Q-007 are shared style | none |
| A-006, A-008, A-009, A-017, A-028 | Cannot be told from source or frames | none |
| R7 | The WordPress page now shows connection version 3, limited to L2, as D16 does; WooCommerce shows version 2 | C/d07life.ts |

#### One clock

| Moment (EET) | Event |
|---|---|
| 3 Nov 2026, 10:20 | member-42 registered |
| 14 to 15 Dec | -29 revoked and verified |
| 28 Dec, 09:40 | L2 to L4 added, version 2 |
| 28 Dec, 10:15 / 16:30 | owner's grant of 50.00 EUR / role change |
| 29 Dec, 13:05 | last activity of -38 |
| 29 Dec, 13:20 / 13:23 | member-42 signs in / -64 asks to register |
| 29 Dec, 13:58 | connection check |
| 29 Dec, 14:02 / 14:06 | operation prepared / terms changed |
| 29 Dec, 14:08:00 / 14:08:30 | revocation of -38 sent / overdue |
| 29 Dec, 14:10 | now; WordPress and the other hosts limited to L2, version 3 |
| 29 Dec, 14:11 | decision on -64; block of member-42; -38 verified (separate branches) |
| 29 Dec, 14:12 / 14:13 / 14:14 | decided and sent / read back, acknowledged / receipt issued |
| 29 Dec, 14:21 / 14:23 | canceled or accepted / refund asked |
| 29 Dec, 14:25 / 14:30 | package removed / Live switched on |
| 29 Dec, 15:05 to 15:09 | refund at Paywell asked, approved, read |
| 30 Dec, 12:00:00 to 12:01 | member-42 revoked and verified, revision 12 |
| 5 Jan 2027 | the host's newer, unverified version |

#### Changed links (all other changes only add states)

- D07-EMBED-STATUS: denied > refused, mismatch > differs, indeterminate and unknown > unknown, ack-pending > not-acknowledged (was `full`). D07-EMBED-APPROVAL/returned-approved > STATUS/unknown (was `awaiting`).
- OP of nine hosts: `awaiting` loses `open`, gains the events `decided` and `changed`; `changed` and its variants: `review` becomes `ask-again` > awaiting; `committed` receipt > own `receipt`. WHMCS `renewal`: `review` becomes the event `decided` > signal.
- OP of all hosts: `cancelled` and `accepted` > their own journal. WOO `refund`: `back` > cancelled (was committed).
- AGENTS: member > block-confirm > blocked; approve > approved; the overdue check > overdue-verified; `received`, `unverified` and `conflict` lose `list`; `list` gains the event `revoked`.
- LIFE: `history-erased` > reconnect-fresh; `reconnect` and `reconnect-not-sent` > SETUP/installed (was connect).
- EXT, five profiles: `external-error` loses `retry`, gains `request-new-terms` and `drop`.

No transition the registry requires was removed.

#### States added

- D07-EMBED-RECEIPT: refused, differs, unknown, not-acknowledged.
- Ten hosts: LOG entries-cancelled, entries-accepted; AGENTS list-approved, list-refused, list-blocked, list-verified, list-revoked, block-confirm, approved, overdue-verified; LIFE reconnect-fresh.
- Nine hosts (not WOO): OP receipt. Four shops: OP refund-asked; MAGENTO, PRESTA, SHOPIFY: OP refund.

#### Requests

1. Integrator: apply the patch and write the page files with `--stubs`.
2. app.css / forms.css: at 320 show the whole value of a long read-only or code field (or its end); no break inside a token in `.plugin`; a wider label column. (N-022, N-027)
3. Frame.astro, spec.ts: a slot `admin.notice` above `.plugin`, for the host's own notice. (N-008)
4. Frame.astro: on a phone fold `.host__menu` into one closed `details`; a fold for long rows of facts. (N-025)
5. proof.ts `matrix`: on WooCommerce offer L3 and L4 to a separate member, because member-42 orders there; "Only with the owner's one-time approval" where a post is published. (N-018) Also «Конформанс-набор» > «Набор проверок соответствия». (Q-021)
6. common.ts `hostAdmin`: «Админка» > «Панель управления». (Q-021)
7. Components: refusal beside approval as an outline button; "Back" without the accent; the mark only on the approval button. (Q-005, Q-006, Q-007)

#### Invented or changed facts, for the owner

- Other agents: -38 Cormorant, -47 Fieldfare, -29 Plover, -64 Fulmar 1.3 (`fulmar.example`). -57 was "Mistral", the name of a real company, and is now Sandpiper.
- The WordPress role of the agent is "Agent member", as STORY.md says. "Customer" stays as its separate role in the shop.
- Paywell: a refund is possible for 14 days. Paper Lantern: replies are approved by the lead of the Orders desk (`desk-02`).
- "Contact form 3.1" and the other neighbours in the host lists are invented. The admin labels of the hosts are written from memory and were not checked against the products.
- A canceled shop order does not return the money by itself.
- The compatibility page is dated 5 Jan 2027, while its button for WordPress opens a D16 page of 29 Dec 2026.

#### Build risks

- 130 new states need their page files before a build.
- `HostUi` lost `heading`, `notices` and `tables` and gained `list`; `hostFrame` takes an object as its last argument. No other file used the old form.
- Types were not checked. The most likely place is the table of `in-admin` in C/d07setup.ts.
- 320 px widths of the six-row list, the package list and the longer Russian test names are not known.

### D08, round 3

Nothing was built, linted, typechecked, tested or rendered. Checks run: exact-count replacements; a text scan of `d08a.ts` and `d08b.ts` (brackets, quotes, three arguments of `x()`: no errors); builders against the ids of the inventory and patch (none missing, none extra); `apply_inv.py` without `--write`: problems 0. The line lengths of the chat and terminal texts were scanned with stand-in values, not measured in a render.

Files: A = `design/preview/src/app/copy/d08a.ts`, B = `design/preview/src/app/copy/d08b.ts`, I = `inv/d08.json`.

| ID | What was done | Files |
|---|---|---|
| D08-N-001 | Fixed: progress names the room request at Hotel Linden, outcome not known; 2 of 3 and 3 of 3 say it was not carried out. All on 30 Dec. | A, B |
| D08-N-002 | Fixed: agreed 516.50, charged 317.50; flight "now 206.00, agreed 199.00". | B |
| D08-N-003 | Fixed: one-time permission, read from `packetLists`. | B |
| D08-N-004 | Fixed: 199.00, revision 1, in the email, inbox, live notice and chat. Messages about the change say 206.00. | A, B |
| D08-N-005 | Fixed: reason is "the standing grant has 190.00 EUR left". | A, B |
| D08-N-006 | Fixed: both sites overdue at 12:02, each with its own reason and what the person can do. | A |
| D08-N-007 | Fixed: stale and offline are drawn by the builder, the button is disabled with the reason. | A |
| D08-N-008 | Fixed: "Offered 14:02" before consent, "Agreed 14:04" after it. | A |
| D08-N-009 | Fixed: the masked file has its own way, new state `generating-masked`. | A, I |
| D08-N-010 | Fixed in source: the paginator counts the real room of Letter and keeps runs of rows together. Needs a look at the rendered sheets. | B |
| D08-N-011 | Fixed: nine statements and three omissions from `packetLists`. | B |
| D08-N-012 | Fixed: ready 29 Dec 15:30, open to 30 Dec 15:30, sent to Alex, who asked for it. | A |
| D08-N-013 | Partly: head dated 14:06, own receipt id. The consent of 14:04 in the sequence is a request (`d01b.ts`). | B |
| D08-N-014 | Fixed: no command, "Not signed yet". | B |
| D08-N-015 | Fixed: row Charged. | B |
| D08-N-016 | Fixed: parts of a price are notes under their item. | B |
| D08-N-017 | Already answered: the label is shorter. Not measured at 320. | - |
| D08-N-018 | Fixed: the notice stands on Home, flight and result pages; no sentence about the design. | A |
| D08-N-019 | Fixed: `unavailable` names no sum. | B |
| D08-N-020 | Request 1. | - |
| D08-N-021, N-030 | Request 2. | - |
| D08-N-022 | Fixed: decide-by line. | B |
| D08-N-023 | Fixed: clearing leads to the page itself; "Show all" is an act where the inventory has it. | A |
| D08-N-024 | Fixed: rejection moved to 29 Dec 14:20. | A |
| D08-N-025 | Fixed: instance Server in both. | B |
| D08-N-026 | Fixed: ownership and transfer links live until their deadlines; the overdue headline is rewritten. | A |
| D08-N-027 | Fixed: "four facts"; the three ambiguous keys are named in the plan and in apply. | B |
| D08-N-028 | Partly: masked file named in the command. White paper is request 3. | B |
| D08-N-029 | Fixed: sentence about withdrawal dropped, "Download again" added. | A, I |
| D08-N-031 | Fixed: the airline request keeps its row, marked withheld. | B |
| A-156, Q-004 | Fixed with N-008: the present value is the heavier one. | A |
| A-013 | Request 4. | - |
| A-015 | Already answered by the present blocks: loading follows the new shape of the page. Not rendered. | A |
| Q-015 | Fixed for ownership, transfer and partial; the order of paragraphs, rows and button now varies. | A |
| Q-037 | Request 5. | - |
| Q-055 | Already answered: `breaks()` allows a break only at separators. | - |
| D01-N-023 | Fixed for D08: 14:04; every message has its own link. The D13 part is not mine. | A, B |
| J05, K01, K04 | D08 part fixed with N-001, N-006, N-003, N-011, N-012. | A, B |
| H4 | D08 part fixed: the appeal result is about APL-0462. | A |
| J03, J07, R5, H2 | Requests 6. | - |
| Coordinator: group of the flight | `operation-status` prints `grp_2h6n8v, completed`, not "none". | B |
| Follow-up: H2 | New state D08-EMAIL-RESULT/hotel-committed: the stay, 299.00 EUR, facts match, received; cancellation not free, as on its page. Leads through D08-LINK/continue to D01-RESULT/hotel-match. | A, I |
| Follow-up: J08 | New state D08-EMAIL-RESULT/sold-out: 0 seats left at 14:13, nothing booked, nothing charged. Leads through D08-LINK/continue to D01-RESULT/sold-out. | A, I |
| Follow-up: R5, J04 | New state D08-EMAIL-RESULT/recovered: 206.00 EUR, answer lost, booking found 14:20, receipt 14:21, acknowledged 14:25, one booking and one charge. Leads through D08-LINK/continue. | A, I |
| Coordinator: recovery link | Opens D04-RECOVERY/link-opened. | I |

#### Requests
1. `src/site/spec.ts`, `Blocks.astro`: let the third slot of a mail row be `'code'`, drawn in the mono face (N-020). Then D08 marks its identifiers.
2. `design/components/data.css`, `app.css`: on narrow screens the label of a list stands above its value; the filter select fits its longest value; the time column has room for one date (N-021, N-030).
3. `app.css`: in `@media print` the `.leaf` is white (N-028).
4. `common.ts`: `forbidden.who.personal` should fit a person's own settings (A-013).
5. `Frame.astro`/capture: draw D08-EMAIL-IDENTITY/not-delivered in the console frame, without the mail tabs (Q-037).
6. Paths: J03 ends in D08-EMAIL-RESULT/partial; H2 ends in D08-EMAIL-RESULT/hotel-committed and J08 in D08-EMAIL-RESULT/sold-out; the first step of J07 is the flight; R5 and J04 end in D08-EMAIL-RESULT/recovered.
7. `d01b.ts`, review-no-effect: the sequence names the consent of 14:04 before the change (N-013).
8. Integrator: stub `design/preview/src/states/D08-EXPORT-RECEIPT/generating-masked.astro` and `design/preview/src/states/D08-EMAIL-RESULT/{hotel-committed,recovered,sold-out}.astro` (`--stubs`), and the inventory title of D08-EMAIL-IDENTITY/revocation-overdue, which a patch may not set: "Revocation follow-up: two sites are overdue, with what the person can do".
9. `packet.ts`: receipt `IDS.receipts.mismatch`; the print follows by itself.

#### Invented or changed facts, for the owner
- APL-0462 is accepted: the confirmation of Paper Lantern (12:14) counts as late. Decided 31 Dec 2026, 11:00; independent review until 14 Jan 2027.
- The final rejection of the mailbox is on 29 Dec, 14:20.
- Emails to operators go to Elin Sato; the credential, key and policy emails name Mara Lind; the key was rotated on 15 Nov 2026.
- Ambiguous keys of a migration are decided in `plan.json`, or set aside.
- An unsigned receipt already shows its identifier.
- The chat message `needs-decision` names what is left on the grant (190.00 EUR), as decided. This sits uneasily with `out-of-scope` and `unavailable`, which keep limits out of the chat.
- The D01 page says only that no seat is left; that the last one went to another request is added in the message.
- Identifiers of links are derived from the page, except `lnk_8q2v5n`.

#### Build risks
- The four new page files must exist before a build.
- `d08b.ts` imports `ops.ts` and `packet.ts`; no import cycle was found by reading `ops.ts` and `packet.ts`.
- The print reads D01-RECEIPT and finds rows by their labels: a renamed label in `d01b.ts` would add a second row or skip one.
- Page counts of the prints change.

### D10, D11 and D16 (without D16-AGENT-LOGIN), round 3

Nothing was built, linted, typechecked, tested or rendered. Checks that were run, all on text: brackets and quotes balance in the three files; every x() has three arguments; button and event labels are within the limits; ids drawn in each state against the patched inventory (a static scan; ids drawn through helper functions were only confirmed to exist in the same builder); `apply_inv.py` without --write prints problems: 0. No width was measured.

d10, d11, d16 = the files in design/preview/src/app/copy. patch = inv/d10-d11-d16.json.

| ID (D10-) | What was done | Files |
|---|---|---|
| N-001 | accepted: access ended at PactLatch and what each service says are separate statements | d10 |
| N-002 | accepted opens the new after-transfer (Noor Haddad); no-access is only a new agent with no installation | d10, patch |
| N-003, N-005, N-023, N-090 | Answered in shared CSS before this round (overlap and overflow). Width NOT verified | none |
| N-004 | The reasons left the table: four short columns, reasons as a list under it. Width NOT verified | d16 |
| N-006 | Server has Restore and Revoke with their pages | d10, patch |
| N-007 | "had: ..." once a key is stopped | d10 |
| N-008, N-084 | Unknown outcome in all "not sent" pages; no "what you entered is kept" where there is no field; one event text | d10, d11, d16 |
| N-009 | Already answered: both blocks have a label, the file has its address | none |
| N-010 | Button to D07-WP-SETUP/connect, where the issuer is set, and Back | d16, patch |
| N-011 | Version 3 limited to L2 on both sides (D07 done by its fixer) | d16 |
| N-012 | upgraded = right after the step, no right given; right and order in the new right-given | d16, patch |
| N-013 | Hotel and shop, and their paused pages, open D13-REVOKE/scope-hotel and scope-shop | patch |
| N-014 | "Prove a domain" on list and empty | d10, patch |
| N-015 | Texts equal to the directory text at the time of editing. D14-DIRECTORY belongs to the site | d10 |
| N-016 | "Not known yet", leave, new outcome-unknown | d11, patch |
| N-017, N-018, N-058 | Three parts at the end, end-confirm, assigned-waiting before assigned; role "Draft writer" | d11, patch |
| N-019 | Both blocked pages open D14-APPEAL/compose-block | patch |
| N-020, N-021 | "This passport, and nothing after it"; neutral heading while loading or failing | d11 |
| N-022, N-066 | The issuer is the first of six facts in the shared list, the sandbox and the first agent. D12 must take the same six | d10, d16 |
| N-024, N-049, N-056 | partial and stale keep the safe actions; the passport has its own offline page | d10, d11, patch |
| N-025, N-026 | "Atlas stays as it is"; suspended has revoke and history | d10, patch |
| N-027 | Request: a link in the path (AppSpec) | none |
| N-028 | start says that keys are excluded and services are told | d10 |
| N-029, N-030, N-031, N-032, N-081 | Dry run rewritten: Fernhill Labs, version 6 and draft 7, Mara Lind, 29 Dec 13:08, console sections and policy name. The sample is deleted when the run ends, everywhere. stale: "changed no access", live version 8 | d16 |
| N-033 | REQUEST 6 | none |
| N-034, N-035 | The unverified version is on a test copy; "Not checked on WordPress 6.8"; the note no longer says "nothing was tested" | d16 |
| N-036, N-065, N-094 | Before the walk nothing is registered; both views on each step; new state after; a headline per state; "Start the setup"; rights by their full names | d16, patch |
| N-037, N-091 | off-again; unpublished at 14:25 | d10, patch |
| N-038, N-089 | One list of five asked fields | d10 |
| N-039 | The last actions are those of D13-CONNECTIONS: forum 29 Dec 13:23, hotel 29 Dec 14:08, shop 27 Dec 16:05, Linnet Air 29 Dec 10:15; Laptop shows the latest, 14:08 | d10 |
| N-040, N-041, N-043, N-070, N-074, N-075 | Absolute code time, PactLatch refuses the paused installation, no "You came from", date, other example code, "installation" | d11 |
| N-042 | Already answered in standard.ts | none |
| N-044, N-045, N-072, N-076 | "Because of this link" row, steps in the body, rings, link to the connection | d11, patch |
| N-046 | Pause and final stop have different words in LV. A native reader is still needed | d10 |
| N-047, N-077, N-087 | Shared files. REQUEST 5 | none |
| N-048 | PactLatch stops; each service confirms on its own | d10 |
| N-050, N-082 | Links and pause/revoke in each row, Back on the pages | d10, patch |
| N-051 | The shop may still accept actions | d10 |
| N-052, N-053, N-054 | Who holds the proof, 2.2 declared by the publisher, proof counts 30 days | d10 |
| N-055 | New withdrawn | d11, patch |
| N-057 | Reed Cinema and Stores desk for these states | d11 |
| N-059 | Reconnect names id.fernhill.example, the time 14:21 and the rights in force | d11 |
| N-060, N-088 | One name per right here. D12 and the shared passport: REQUESTS 4, 5 | d10, d11, d16 |
| N-061 | Leads with the ways to connect | d11 |
| N-062 | REQUEST 7 | none |
| N-063, N-064 | package-ready with "Install"; a schema form, checks with a result, next to the metadata | d16, patch |
| N-067, N-068, N-093 | Rows for the right and for an order not sent; "Will be added"; whole cell on partial; a choice of profiles. No link back after a change: that page is the list of profiles in its new state | d16 |
| N-069 | The target stays (required transition); the page says member-41 was not carried over | d16 |
| N-071, N-073, N-078 | Account name in mono; wrapping and widths NOT verified; LV sign-in words made one | d11 |
| N-079, N-080 | "What each service says", "service", "Enroll"; "Stop the old key" with its page. Dialog height and the wrapped EET NOT verified | d10, patch |
| N-083, N-085, N-086 | One term (10 Nov 2026), "The answer came twice", part renamed | d11 |
| N-092 | Time and journal entry for Poppy, compat-after with its own way back, the re-check under the lead | d16, patch |
| Q-007, Q-010, Q-017 | Equal choices on downgrade; numbers beside their labels; demo note reworded. The other partly fixed A- and Q- points have no change of their own | d16 |

#### Paths
- R7 and K02 agree in the source. J02: D16-PROFILES/upgraded, event `first-order` > D11-SIGNIN/shop-connection (Quay Forum shop, member-42, 29 Dec 13:20) `rights` > D12-CONSENT/shop-order. The D12 page is being moved to the same shop by its fixer.

- H2: D10-AGENT/no-access `link-hotel` > D11-LINK/handoff-hotel `go` > D11-LINK/confirm-hotel `continue` > D12-CONSENT/hotel-limits; both `cancel` > D11-LINK/cancelled-hotel. D11-LINK/handoff and the pages of D11-CONNECT are about Quay Forum, so neither can lead to the hotel. The hotel's own sign-in page is not drawn, and there are no hotel pages for an interrupted return or a missing answer.

#### Requests
1. and 2. Done: the states exist in the patches of D13 and D14, and the links point to them.
3. D13-REVOCATION: "You revoked the access of Atlas" (also reached from "Revoke all access"). D13-CONNECTIONS: four connections, done there (Laptop, one clock).
4. D12: six disclosed facts and the same right names in the consent; version-change says the publisher declared 2.2. D15-ORG-AGENTS: role "Draft writer at Quay Forum".
5. Shared: crumb as a link (AppSpec); Passport.astro without the switch, "Reserve a stay" for "Hold a stay"; embed layout; the reason under its own button and one inset in the form.
6. flows.md and the inventory path J02: without D07-WOO-SETUP/installed; D11-SIGNIN/shop-connection instead of D11-SIGNIN/existing-connection, then D12-CONSENT/shop-order. H2, step 2: D11-LINK/confirm-hotel instead of D11-LINK/confirm.
7. D03-COMPATIBILITY/matrix names an "Example CMS", D16 opens it for WordPress: one name.

#### New states (stubs needed)
D10-AGENT/after-transfer; D10-INSTANCES/server-restored, server-revoke-confirm, server-revoked, old-key-stopped; D10-CARD/off-again; D11-REGISTER/outcome-unknown, withdrawn; D11-SIGNIN/shop-connection; D11-LINK/handoff-hotel, confirm-hotel, cancelled-hotel; D11-SERVICE-ROLE/assigned-waiting, end-confirm; D16-WIZARD/package-ready, system-checked, compat-after; D16-SANDBOX/after; D16-PROFILES/right-given.

#### Facts invented or changed, for the owner
Reed Cinema (reedcinema.example); the account alex-morgan at Hotel Linden; the sign-in at the shop 29 Dec 13:20; stops at 30 Dec 12:00, request sent 11:58; registration of member-42 on 3 Nov 2026 14:10 to 14:11, answer due 10 Nov; Hotel Linden connected 12 Dec 2026 until 31 Jan 2027; role accepted 29 Dec 14:11, ended 14:30; card unpublished 14:25; old key stopped 14:20; a domain proof counts 30 days; example code WX4P-83TN; dry run 29 Dec 13:08, copied 13:12, stopped branch 13:04; policy version 8 live from 13:55 in the stale branch only; missing facts 6 amount and 4 grant; Poppy test 3 Nov 10:12; the test copy on WordPress 6.8.

#### Build risks
- The build fails until the patch is applied and the 19 stub pages exist, and this patch needs those of D12-D13 and D14-D15.
- Types were not checked, and the largest rewrite is d16.ts.
- D10-INSTANCES/keys-lost `recover` needs D09-RECOVERY/keys-lost from inv/d04-d09.json.
- New links in table rows and the paired views at 320 px were not seen.

### D12 and D13, round 3

Nothing was built, linted, typechecked, tested or rendered. Checks run, again after the follow-ups: python scans only (balance of brackets and quotes; three arguments of every x(); label lengths; names used against names defined; action and event ids of every state against the patched inventory) and `apply_inv.py` without `--write`: problems 0, dead ends 0. The id scan covers literal ids; ids drawn through helpers were read by eye.

Files: design/preview/src/app/copy/d12.ts, design/preview/src/app/copy/d13.ts. Patch: inv/d12-d13.json (d12, d13 and patch below).

#### Findings

| ID | What was done | Files |
|---|---|---|
| N-001 | The D13 side: the room request, sent 11:58, stands on confirmed and every summary with its state; read 12:06 as not carried out. The email is D08 | d13 |
| N-002, N-061 | access-stale and refreshing show one answer "at 13:23 EET"; the write waits. refreshing ends in aligned or diverged | d12, patch |
| N-003, A-023 | Linnet Air is in scope, preview, confirm-scope, confirm-agent, confirm-all, confirmed, result and all summaries: ends at PactLatch at once, nothing to confirm. The count stays "of 3" | d13 |
| N-004 | `plain` head "Revocation of Atlas" for loading and error | d13 |
| N-005, N-008, N-009, N-031, Q-010 | Widths, overlap and the unbroken zone belong to the engine (changed by the integrator). Here only shorter labels. Not verified | d12, d13 |
| N-006, K01 | Every service without a confirmation after 12:00:30 also says "Overdue since 12:00:30" | d13 |
| N-007, J05 | unreachable stands at 2 of 3 and returns to summary-2-of-3; summary-1-of-3 no longer opens it | d13, patch |
| N-010 | narrow lets each right be granted on its own | d12 |
| N-011, N-013, N-059, K02 | policy-activation: POLICY and REPLAY of STORY, asked for by its author, approved by Idris Vale, environment and the change in one row | d12 |
| N-012, A-011 | D12: not-sent, grant-not-sent. D13-REVOKE: not-sent, grant-not-sent: "access may still be open", trace ID, send again without a second record | d12, d13, patch |
| N-014, N-028, A-004 | Stop access on D12-GRANT/partial and all pages of a live grant, and on sources-missing, difference, partial of D13-CONNECTIONS | d12, d13, patch |
| N-015, N-058 | Hotel request: one booking, 300.00 at most in total, free cancellation; Atlas asks, not the hotel | d12 |
| N-016, N-054, N-057 | A refusal page for each request (extension-denied, version-denied, second-refused, hotel-denied, air-denied) names what was refused and what stays | d12, patch |
| N-017 | "Stop now at PactLatch; each site confirms on its own" | d13 |
| N-018, N-051, N-070 | revoked and result: PactLatch, Linnet Air, already sent, each with its state; 206.00, the id, "outcome not known"; the rest is "left when it was revoked". The ring of a refusal is whole | d12, d13 |
| N-019 | budget-low: both bookings are used, every next one comes to the owner | d12 |
| N-020 | review-requested: "only what both allow" | d12 |
| N-021, N-060, K03 | narrow-confirm asks before a right is given up; changed-meanwhile is entered from it. aligned: "Nothing is wider than your grant" | d12, patch |
| N-022, N-042, H4 | "Dispute the missing answer"; unsupported names the address of the hotel. The appeal itself is D14 | d13 |
| N-023, J03, R5 | hotel-limits names the second link "The flight that waits" | d12 |
| N-024 | New sent-resolved: the owner reads that the room was not reserved. `reconcile` no longer opens an operator page | d13, patch |
| N-025 | Minutes of STORY throughout: 12:06, 12:08, 12:09, 12:14 | d13 |
| N-026, J07 | The history keeps op_9f3k7c2a. The next pages of J07 are D01 and D06 | d13 |
| N-027, N-030, Q-012 | Each connection opens its grant (new shop-limits, hotel-booked); each basis has its own line and link. Other receipts have no page, so they stay text | d12, d13, patch |
| N-029 | "Revoke all 4 grants", with "at all four services" above it | d13 |
| N-032, A-010 | "You can close this page" and a way back on every waiting page | d12, d13, patch |
| N-033, N-074, Q-016, Q-017, Q-020 | No "branch", "example period", chain or filter talk. The line "Simulation" is the engine's | d13 |
| N-034 | Terms, totals and last actions as in d04; the history has 7 actions, and 9 on the new agent-revoked | d12, d13, patch |
| N-035 | "What PactLatch never sends it" | d13 |
| N-036, R3 | one-revoked has 12:00 and 12:01. The end of R3 is the new D13-ACTIVITY/agent-revoked | d13, patch |
| N-037, A-014 | D12 leads and notices carry 13:23. The size of Refresh is the engine's | d12 |
| N-038 | "No report since"; "Not reachable: the notice was not delivered" | d13 |
| N-039, N-043, N-044, Q-019 | Sent and finished rows on every summary, both named when they fail to load; one full log; the full date once on a page | d13 |
| N-040 | redelivering is Paper Lantern, redelivering-hotel the hotel. Attempts: 3 by 12:01, 4 at 12:05, 5 at 12:08 | d13, patch |
| N-041 | "PactLatch checked each site, and each refused Atlas because of revision 12"; late-old-revision checked again 12:09 | d13 |
| N-045 | Not done: legend of the seal, a shared component | request |
| N-046, N-071, Q-061 | Leads and repeated rows cut; the list is headed "The three sites" | d12, d13 |
| N-047 | "Confirmed by the sites: 0 of 3 so far"; "New actions: Refused" | d13 |
| N-048 | scope: seven reaches, "every grant" among them, and a choice of the service; sent and finished are separate rows. The connections of Hotel Linden and Paper Lantern have their own confirmation (follow-up 2); session, grant, installation and the connection of Quay Forum still have none | d13 |
| N-049 | revoking lists the three things it may be recording. The page has three entries, so it cannot name one | d13 |
| N-050, N-064, N-065, N-066, N-072, N-075, A-013, A-015, Q-018, Q-022 | Not mine: sheet, loading shapes, forbidden, stacked tables, shell, busy line | request |
| N-052, N-053, N-055, N-056, Q-025 | Neutral head while loading; terms and what the forum learns before the buttons; what happens to version 2.1. Dead buttons on offline are the engine's | d12 |
| N-062, N-063 | orphaned holds the second step with a reason; mail has term, grantor and date; passing on is on the form; «Turpināt» for resume | d12 |
| N-067, A-024, Q-021 | Phrases touched here were rewritten. A native editor is still needed | d12, d13 |
| N-068, A-020, Q-058 | Names in tables and facts are monospaced; in sentences they stay in the text face (engine) | d13 |
| N-069, Q-005 | No accent on navigation in basis and confirmed | d13 |
| N-073 | Only rows that have a receipt can fail to load | d13 |

#### New state pages (write with --stubs)

- D12-CONSENT: not-sent, extension-denied, version-denied, second-refused, hotel-denied, shop-order, shop-granted, shop-denied, grant-not-sent, air-denied
- D12-GRANT: hotel-booked, shop-limits, forum-shop-limits, narrow-confirm
- D13-CONNECTIONS: site-blocked, curator-left
- D13-ACTIVITY: agent-revoked, basis-hotel, basis-order, flight-open, profiles
- D13-REVOKE: not-sent, grant-not-sent, sent-resolved; scope-, preview-, confirm-, not-sent-, confirmed-, ended- for each of hotel and shop (12)
- D13-REVOCATION: redelivering-hotel

#### Requests

1. D07: from D07-WP-AGENTS/blocked open `D13-CONNECTIONS/site-blocked`, not by-agent.
2. D11: D11-SIGNIN/existing-connection should open the forum request it asked for (three rights); the order right of J02 is asked by D11-SIGNIN/shop-connection and decided in D12-CONSENT/shop-order.
3. Flows in inventory.json: R3 ends at `D13-ACTIVITY/agent-revoked` instead of `D13-CONNECTIONS/one-revoked`; H2 uses `D12-CONSENT/hotel-denied`; a refused flight request uses `D12-CONSENT/air-denied`.
4. D10-AGENT/revoked `history` to `D13-ACTIVITY/agent-revoked` instead of timeline, which predates the revocation.
5. D13-CONNECTIONS/by-agent has four services; its title, which a patch may not change, names three.
6. D04: hotel grant spent 142.00 is not repeated here; it conflicts with 299 of 300 in D08. Two lines of d04.ts still say 3 grants.
7. D08: the revocation email must name the room request (N-001). D06 and D01 for J07; D14 for H4; D16 for the policy versions.
8. D07 (d07life.ts, about line 1023): the order right is dated 28 Dec 2026, 10:15; D16-PROFILES/right-given and D12 say 29 Dec, 13:23.
9. D16-PROFILES/downgraded: the limit to L2 is at 14:10 and refuses new orders, but order #1042 is approved at 14:12 and is called readable there. It needs a time after 14:13; D13-ACTIVITY/profiles repeats 14:10 and must follow.
10. D06-OPERATION/pending-verification: the last reading is 14:11 and the check pending, while D01-RESULT/stages has the booking and the charge read at 14:13.
11. Flows: J02 ends at D13-ACTIVITY/basis-order, H2 at basis-hotel, J06 uses D13-CONNECTIONS/curator-left instead of difference, J07 flight-open and R7 profiles instead of timeline.
12. Engine: legend of the seal, phone sheet, loading shapes, role on forbidden, disabled buttons offline, the busy line, stacked tables.

#### Invented or decided, for the owner

- The mail right of Courier: a separate grant by Tomas Reiniks, 2 Dec 2026 to 31 Mar 2027. STORY does not name it.
- Second approval of the project grant: until 30 Dec 14:02; refused 14:20.
- Shop grant: decided 20 Dec, 50.00 in total, 18.50 spent. Hotel offer read 14:07.
- Identifiers op_1d6a8f3b, dec_5h9t2r, rcp_3t7v5q2k, grt_7q2n5s, dec_8m3k6w. The receipt of the stay is acknowledged at 14:09. The order right at Quay Forum shop: asked until 13:50, valid until revoked. The history of the revoked Atlas is kept until 30 Dec 2027.
- org-suspended at 14:15 on 29 Dec. Quay Forum took the block at 14:10.

#### Risks

- A type error would show only in the build: `sites` rows now pass lists of cells, and `d13.ts` imports `silence` from `d10.ts`.
- one-revoked still opens after-revocation, whose "Open the revocation" leads to the summary of the whole agent.
- The new actions make several pages longer; widths at 320 are not verified.

#### Follow-ups of the coordinator

| No. | What was done | Files |
|---|---|---|
| 1 | D12-GRANT/revoked-stored-only is about Hotel Linden at 12:02 on 30 Dec: stored 12:00, not reported as applied, 1 of 3. `open` to D13-REVOCATION/overdue, `detail` to target-detail. D13-REVOCATION/stored links to it again (`grant`) | d12, d13, patch |
| 2 | One builder `cut(id)` in d13 draws scope, preview, confirm, not-sent, confirmed and ended for hotel and shop. The hotel has the request of 11:58 open; the shop has none and does not answer. Both cancels lead to D10-PASSPORT/owner-view. scope-* has the connection chosen, because the preview is about it | d13, patch |
| 3 | Six facts in every consent; right names of D10 and D11 (Write drafts, Publish posts, Reserve a stay, Order); version 2.2 declared by the publisher, fernhill.example | d12 |
| 4 | shop-order, shop-granted, shop-denied: Quay Forum shop, member-42, one right (up to 50.00 EUR in total), 29 Dec 2026, 13:23. The connection and the forum rights stay. `open-grant` to the new D12-GRANT/forum-shop-limits; `order-asked` (was `trip-asked`) to D01-APPROVE/shop-order | d12, patch |
| 5 | D13-ACTIVITY/basis-hotel and basis-order from one builder with basis; the timeline has 8 actions and each row opens its own basis. The operation and receipt of the stay are now those of D01 | d13, patch |
| 6 | D13-CONNECTIONS/curator-left (J06), opened by D12-GRANT/orphaned `connections` | d12, d13, patch |
| 7 | D13-ACTIVITY/flight-open (J07), opened by the timeline event `ticket-open`; D13-ACTIVITY/profiles (R7), opened by the timeline action `profiles` | d13, patch |

Retargets for D10-PASSPORT: owner-view `revoke-hotel` and hotel-paused `revoke` to `D13-REVOKE/scope-hotel`; owner-view `revoke-shop` and shop-paused `revoke` to `D13-REVOKE/scope-shop`.

J02: D11-SIGNIN/shop-connection > D12-CONSENT/shop-order > shop-granted > D01-APPROVE/shop-order > recorded-shop > D01-RESULT/shop-match > D01-RECEIPT/shop > D13-ACTIVITY/basis-order.

Open: the order right is a fifth grant of Atlas on the connection of the forum. D13-CONNECTIONS and D13-REVOKE still count 4 grants, and their row of Quay Forum shows the draft of 13:23 as the last action, not the order of 14:12.

Also: the last order at the shop is now by Laptop in D13, as in D10. D10 still gives other last actions (`last` in d10.ts: forum 11:42, hotel 28 Dec, air 14:02) than D13 (13:23, 29 Dec 14:08, 10:15).

### D14 (without D14-DIRECTORY) and D15, round 3

Nothing was built, linted, typechecked, tested or rendered. Checks run: python scans only (balance of brackets and quotes; three arguments of every x(); label lengths; action and event ids of every state against the patched inventory) and `apply_inv.py` without `--write`: problems 0. The id scan reports two lines for D15-DIRECTORY-SYNC (`setup` back, `deactivated` save); both are false: the first is behind a condition, the second comes from a word in a comment, and the state itself wires nothing to `save`.

Files: `d14.ts`, `d15.ts`, `packet.ts` in design/preview/src/app/copy; inventory patch inv/d14-d15.json.

| ID (D1415-) | What was done | Files |
|---|---|---|
| N-001 | site-declined ends in the new completed-declined: moved at 2 of 3, declined at 1. The refusal is now an event of resumed (30 Dec 09:07), not of in-progress | d15, patch |
| N-002 | fields, recipient-view and exported read `packetLists`; the preview shows recipient, purpose, term and what is left out. Receipt of the disputed branch: `IDS.receipts.mismatch` | d14, packet |
| N-003 | Shared CSS was changed by the integrator. Here: shorter labels, steps and strip words. Width NOT verified: no frame was rendered | d14, d15 |
| N-004 | Three confirmations on the reviewer's side, each with a required reason | d14, patch |
| N-005 | Courier: read, write drafts at Quay Forum, book at Linnet Air, in list, orphaned, handover, re-attestation. None from 13:23 | d15 |
| N-006 | compose presumes nothing: a select with the incident, the late confirmation, a recovery, a refusal or block. APL-0462 has late-submitted and late-in-review. The entry from D06 is a request | d14, patch |
| N-007 | Confirmations for the moderation decision, the appeal decisions, both answers of manual review and the withdrawal of a packet; a form before a correction | d14, patch |
| N-008, N-029 | Check first, then trust: checked, added. unknown-request leads to check-failed (Northgate), suspended to key-changed and restored (pactlatch.example), so the name is carried | d15, patch |
| N-009 | local-mode says "Off now" and what would change; `import` to D09-IMPORT/upload there and on the list of agents | d15, patch |
| N-010 | "Remind the curator" and the state reminded. The rights of the signed-in curator are not overdue, so she has nothing to confirm | d15, patch |
| N-011 | The dialog lists the three kept categories with reason and term, and the downloaded copies | d15 |
| N-012 | The plan warns that a refusal ends the old connection, before the start | d15 |
| N-013, N-014, N-025, N-026 | One table of 8 facts, the bad ones first, one word per fact and its method; "never checked" for a declared fact; no check later than 13:23; dispute beside the fact and in the head | d14 |
| N-015 to N-017 | Strip keeps "Differs from agreed"; the correction repairs "Gaps"; the ticket case has its own packet `pkt_9t4v2k` and no missing control. What D03-VERIFY shows is a request | d14 |
| N-018 | Reasons and values fixed. Choice per field not justified: K04 requires the nine statements and excludes the three. The page says the set follows from recipient and purpose | d14 |
| N-019 | Only the value of the failed row is replaced; singular part name | d14 |
| N-020 | Neutral headings while loading for D14-APPEAL, D14-PACKET, D15-MIGRATION. Safe actions stay on partial, stale and offline pages. A decision still disappears on a stale page: the engine does that | d14, d15, patch |
| N-021 | Revocation is 30 Dec; the queue has no case after 13:05. The list of agents: not a contradiction, the page names no present minute | d14, d15 |
| N-022 | reply-added (3 files, term moved one day); one hotel log that supports either decision | d14, patch |
| N-023, N-024 | "90 of 100"; the missing fact is one rule 1 reads; facts, reason and term for Ledger, link to it | d14 |
| N-027 | Counts aligned; four connections | d14 |
| N-028 | curator-leaving leads to the task; "Accept it yourself" or "Ask another person" (ask-curator, curator-asked) | d15, patch |
| N-030 | One wording: new sensitive admissions. The services listed are the organization's own (`SERVICES` in ops.ts): that part is not justified | d15 |
| N-031 | history-export replaces the whole privacy export; Server's state on the final pages. The passport is a request | d15, patch |
| N-032 | requests-preparing lists the export; closing is 30 Dec 12:00, after the export was asked. The overlap at 320 is shared CSS, not verified | d15, patch |
| N-033, N-034 | Setup says 2 errors; the failed group is another one; mapped, connect and synced are drawn | d15, patch |
| N-035 | Sorted by reply time; every case is linked or says who has it; first reply (reply-confirm, replied); no promise of a note | d14, patch |
| N-036 | Withdrawal (withdraw-confirm, withdrawn); no promise of "anything you add" | d14, patch |
| N-037 | Steps, "When" and the long Russian word fixed. The cut last line of a text area is shared CSS | d14 |
| N-038 | "Sent", "has left", one wording for the full reconciliation | d14, d15 |
| Q-009, Q-020, A-026 | Raw codes taken out of the values; no British spelling; one name for admission rules and for the directory | d14, d15 |
| Q-016, Q-017 | Leads that described the layout are cut in D15-PRIVACY. The demonstration lines stay where counts are shown | d15 |
| A-011 | D14-APPEAL/not-sent, with the trace. The other forms of these screens have no such state | d14, patch |
| A-006, A-008, A-009, A-017, A-028, A-132, Q-005, Q-018, Q-022, Q-026, Q-038 | Not mine to settle: shared engine or CSS, or needs the manifest of a run | none |

Paths: J09 at the refusal, H4 at step 1, H5 (local mode), K03 and K04 at the preview are answered here. J09 step 1, H6, the end of H4 and the check of K04 need the requests below.

#### New states: stubs needed (32)
- D14-POLICY: admit-confirm, refuse-confirm
- D14-MODERATION: reply-confirm, replied, decide-confirm
- D14-APPEAL: not-sent, compose-block, block-submitted, late-submitted, late-in-review, withdraw-confirm, withdrawn, reply-added, accept-confirm, reject-confirm, ask-confirm
- D14-PACKET: withdraw-confirm, correction-draft
- D15-ORG-AGENTS: ask-curator, curator-asked, reminded
- D15-ISSUERS: checked, added, check-failed, key-changed, restored
- D15-MIGRATION: completed-declined, history-export
- D15-PRIVACY: requests-preparing
- D15-DIRECTORY-SYNC: mapped, connect, synced

#### Transitions moved
compose back (now D14-TRUST/facts); D14-POLICY manual-review admit, refuse; D14-MODERATION case decide; D14-APPEAL reviewer-view accept, reject, ask and more-evidence reply; D14-PACKET exported correct, withdraw; D15-ISSUERS add save (now on checked), unknown-request review, suspended restore; D15-MIGRATION site-declined finish, two-of-three export, in-progress declined (removed, now on resumed); D15-PRIVACY export back; D15-DIRECTORY-SYNC unmapped-groups map, catalog-stale sync, empty connect.

#### Requests
1. D06-REVOCATIONS/appeal-linked: `open` to D14-APPEAL/late-in-review, text about APL-0462, Paper Lantern, filed 30 Dec 2026, 12:20 EET. D08-EMAIL-IDENTITY/appeal-result about APL-0462.
2. D03-VERIFY/packet-verdicts: show `pkt_6r1y4b`, 1 original missing, differs from agreed.
3. D16: no report of the admission rules exists. "Open the full report" on D14-POLICY/simulate is relabeled "Report on Travel and stores", which is what it opens.
4. D10-PASSPORT/owner-view: the issuer, and a door to D15-MIGRATION/plan. D11-SIGNIN/reconnect: version 1 ended 29 Dec 2026, 14:21 EET, by the move.
5. D05-MEMBERS/deactivated: the queue entry at 13:24 should be 13:23; the directory is called «Каталог компании» / "Uzņēmuma katalogs" in the navigation.

#### For the owner: facts decided or invented
- A refusal of a move ends the old connection there. PRD.md says the old connection ends and the new one follows the site's decision; the locked inventory title says so for a refusal.
- The denied reservation at Hotel Linden is 240.00 (was 299.00, the sum of the hotel in the trip that succeeded). Denial 29 Dec 12:50 and appeal 13:05 (were 13:20 and 13:40). APL-0462: filed 30 Dec 12:20, first assessment 31 Dec 12:20, decision 7 Jan 2027. An appeal may be filed again until 21 Jan 2027.
- After a new curator accepts Courier, drafts and booking stay suspended until two people approve.
- Local mode is turned on by the owner in the settings of the installation.
- Kept after closing: receipts 5 years, security entries 1 year, record of the deletion 35 days.
- Names: packet `pkt_9t4v2k`, group `agents-depot`, keys `kid_hl_2026_11`, `kid_pl_2026_06`, `kid_pl_2026_12`, files `hotel-log-1800-1810.json`, `atlas-public-history.json`.

#### Build risks
- The build fails until the stubs exist and the patch is applied together with the source.
- Types were not checked. Most likely places: `asked()` (AppSpec without blocks), the rows built by `listed()` and `groupRows()`.
- `packet.ts` changed one value (the receipt); signature and shape are the same, and D08-PRINT shows the new identifier too.
- The confirmations with a list and a field are tall at 320 px.

#### Follow-up: the block at Quay Forum
- New: D14-APPEAL/compose-block (submit to block-submitted, back to D11-SIGNIN/blocked) and D14-APPEAL/block-submitted (block to D11-SIGNIN/blocked). member-42, blocked 29 Dec 2026, 14:10 EET; the forum decides and sets its own term. The option of compose is now "A refusal by a service".
- Request: `appeal` of D11-REGISTER/blocked and D11-SIGNIN/blocked to D14-APPEAL/compose-block.
- For the owner: number `APL-0463`, sent 14:15 EET, receipt not confirmed. No state shows the forum's answer, and compose-block has no state for a lost answer.
- D15-ORG-AGENTS: the role of Courier is "Draft writer at Quay Forum" in list and orphaned, for reading too, as in D11-SERVICE-ROLE. D12-GRANT/project-scope still names a second role, "Archive reader".
- The same scans were run again; nothing was built or rendered.
