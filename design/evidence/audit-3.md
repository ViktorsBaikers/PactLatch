# Design audit, repeated: the third reading

31 December 2026. Ten AI models in fresh contexts, one for each set of groups, each given `DESIGN.md`, `PRODUCT.md`, the rules of its groups, the earlier findings of its groups and the frames, and not the author's opinion. They did not draw the design. This is not a review by a person. No person has tested the design by hand. Nothing was built or rendered on a workstation: the frames are the encrypted artifacts of the run named below.

Subject: commit `5642069`, CI run [52943283717](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52943283717). IDs here begin with the group and `T`. New findings: 3 P0, 58 P1, 141 P2, 94 P3. The answers are in commit `9b0b1a5`.

The three P0: a cancelled registration that said nothing was created while nobody knew (D11-T-001), the same on a grant without an answer (D12-T-001), and two exit codes of the command line swapped in the documentation (D03-T-001).

## Findings by group

<a id="site"></a>

### Third independent audit: site (D02, D03, D16-AGENT-LOGIN)

Run 52943283717, commit `5642069`. Frame paths are relative to `run2/frames/`. Where no variant is given, the frame is `390_light_en.png`. "By the inventory" means the target of an action was read in `design/inventory.json` of that commit; nothing was clicked.

#### 1. Verdict

Not ready for acceptance: one P0 and five P1 are open, although 67 of the 83 earlier findings are fixed. The home page, the playground and the docs are now designed pages; about twenty other public pages are still one template with an empty right half and look generated.

The three worst things:

1. The quickstart gives exit code 4 the wrong meaning. It says "Something was written, and it differs from what was approved"; the command itself, its help and the PRD say code 4 is "Not enough data". The real mismatch is code 3, and there the page gives no warning against a second run.
2. The public verifier accepts only JSON, while the dispute packet that the product exports is a `.zip`. "Check the packet offline" then lands on another packet with other verdicts.
3. The playground says "Nothing yet" was delivered when only the confirmation was lost, and "Charged: Unknown" for a hold that by the product's own rule runs nothing.

#### 2. Earlier findings

Totals over 83 findings: Fixed 67, Partly 10, Open 4, Worse 0, cannot be judged from my frames 2.

| ID | Was | Verdict | What the frame shows | Frame |
|---|---|---|---|---|
| A-001 | P0 | Fixed | Judged on the menu only: it lists the agent directory. The directory itself is no longer in my groups | D02-SHELL/menu-open/320_light_ru |
| A-005 | P1 | Fixed | By the inventory every link of my screens leads to a drawn state | D02-SHELL/menu-open |
| A-006 | P1 | Cannot be judged | A question of the run record, not of a frame | none |
| A-007 | P1 | Fixed | By file header, 0 of 1,727 frames of my 157 states are wider than their window. The five pages named were opened: buttons now wrap | D02-HOME/default/320_light_ru, D02-PLAYGROUND/ack-lost/320_light_ru, D03-BENCHMARKS/methodology/320_light_ru, D03-BENCHMARKS/target-not-met/320_light_ru, D03-QUICKSTART/steps/320_light_ru |
| A-008 | P1 | Open | Not a matter of frames: none of the 157 applicable states of these groups carries a field for the right or the focus | inventory |
| A-009 | P1 | Open | "Not yet: keyboard, zoom and screen reader" | D02-ACCESSIBILITY/statement |
| A-010 | P1 | Fixed | A way on is offered | D02-404/default/1280_light_en |
| A-011 | P1 | Fixed | "No answer came", it is not known whether the report was received, the text is kept, a trace ID; two field errors are drawn | D02-REPORT-ABUSE/not-sent, D02-REPORT-ABUSE/field-error (both also 390_light_lv) |
| A-014 | P2 | Fixed | Own text for each state | D02-STATUS/stale, D02-STATUS/offline |
| A-015 | P2 | Partly | Three small boxes and dashed lines stand where a large drop zone, a select and a result will be | D03-VERIFY/loading/1280_light_en |
| A-016 | P2 | Fixed | Trace ID and a button to try again | D02-5XX/default/1280_light_en |
| A-018 | P2 | Fixed | Light and Dark, the chosen one underlined | D02-SELFHOST/default/1280_dark_en |
| A-020 | P2 | Fixed | "quayforum.example" is whole at 320 in both languages. A 33-character file name still wraps before "gz", which the rule allows | D03-COMPATIBILITY/matrix/320_light_en, 320_light_ru; D02-RELEASES/detail/320_light_ru |
| A-023 | P2 | Fixed | rcp-demo-0001, 0002, 0005 and rcp-else-0017 each stand for one receipt | D03-VERIFY/valid-archived-key, D03-QUICKSTART/result |
| A-025 | P1 | Fixed | «Подтверждение получения», "Saņemšanas apstiprinājums" | D03-PROTOCOL/glossary/320_light_ru |
| A-026 | P2 | Fixed | "1,3" | D03-BENCHMARKS/report/320_light_ru |
| A-027 | P2 | Fixed | House button, own words | D03-VERIFY/idle/320_light_ru |
| A-028 | P3 | Cannot be judged | Notes of a checking tool | none |
| A-031 | P1 | Fixed | Real names carry "Owner template" and "Not tested" as two marks | D03-INTEGRATIONS/all/320_light_lv |
| A-032 | P1 | Open | Filters are folded, but the first row of the matrix is lower than before: near y=885 at 1280, under the 800 fold (it was 835) | D03-COMPATIBILITY/matrix/1280_light_en |
| A-045 | P2 | Fixed | "The receipt of the refusal" | D02-PLAYGROUND/flight-fee-changed |
| A-049 | P1 | Fixed | "What the site sees", with the demonstration line under it | D02-HOME/what-the-site-sees/768_dark_lv, D02-HOME/no-script |
| A-050 | P1 | Fixed | The demonstration line follows the actions | D02-RELEASES/detail/320_light_ru |
| A-051 | P1 | Fixed | "The managed cloud is not launched" | D02-CLOUD/default/1280_light_en |
| A-052 | P1 | Fixed | Times are targets; nothing is sent | D02-REPORT-ABUSE/sent |
| A-053 | P1 | Fixed | "Draft 1", "Not in force" | D02-TERMS/pending-owner-review |
| A-054 | P1 | Fixed | State names printed in each language | D03-PROTOCOL/states/320_light_ru |
| A-055 | P1 | Fixed | Caveat and key warning under the verdict | D03-VERIFY/valid |
| A-056 | P1 | Fixed | "Claimed by the file, not verified", freshness "Not checked" | D03-VERIFY/invalid |
| A-057 | P1 | Open | Charged and Effects agree with each other, both "Unknown", but both contradict what a hold is in the rest of the product. See D02-T-002 | D02-PLAYGROUND/missing-fact/390_dark_ru |
| A-058 | P2 | Fixed | Stacked records on a phone | D02-HOME/default/320_light_lv |
| A-059 | P2 | Fixed | Decision word and link beside the controls, "The order is not repeated" (Russian frame) | D02-PLAYGROUND/ack-lost/320_light_ru |
| A-060 | P2 | Fixed | Checksums, three commands, "Not yet" for each file | D02-RELEASES/detail/320_light_ru |
| A-061 | P2 | Fixed | Submitting is "Not open yet"; the support rows are links | D03-COMPATIBILITY/submit, D02-SUPPORT/channels/320_light_en |
| A-062 | P2 | Partly | The failures are listed, but the width row still says "Corrected, not measured again" although this run measured them and they pass | D02-ACCESSIBILITY/statement |
| A-063 | P2 | Fixed | Since, next update by, affected, what to do | D02-STATUS/incident |
| A-064 | P2 | Fixed | "Version 2.0" on the old page | D03-DOCS/missing-in-version/320_light_ru |
| A-065 | P2 | Fixed | Footer links, words in the phone header | D02-SHELL/language-missing |
| A-067 | P2 | Fixed | The file button leads; each error says what is accepted | D03-VERIFY/error |
| A-068 | P2 | Fixed | "0% demo", "0 ms demo" | D03-BENCHMARKS/report |
| A-151 | P2 | Fixed | Two plugins with level and limit | D16-AGENT-LOGIN/unknown-rest |
| A-171 | P1 | Fixed | "Most start here", "Works alone"; models have who answers, limit and needs. All five can be chosen in the wizard | D16-AGENT-LOGIN/choose, D16-AGENT-LOGIN/models, D16-WIZARD/goal |
| A-179 | P2 | Fixed | "PHP 8.2 or newer" | D16-AGENT-LOGIN/packages |
| Q-003 | P1 | Partly | Docs: page tree, numbered steps, previous and next. Legal pages are still one-line label and value rows | D03-QUICKSTART/troubleshoot/1280_light_en, D02-TERMS/pending-owner-review |
| Q-009 | P2 | Fixed | No raw words in the verdicts | D03-BENCHMARKS/target-not-met |
| Q-014 | P2 | Fixed | The seal is gone from packages, l1-alone and unknown-rest | D16-AGENT-LOGIN/l1-alone |
| Q-018 | P2 | Partly | The playground offline notice has the width of the text column; the error notice on the same page is about 250 px narrower | D02-PLAYGROUND/error/1280_light_en, D02-PLAYGROUND/offline/1280_light_en |
| Q-024 | P2 | Fixed | Head and body share one left edge; scenarios are numbered | D02-PLAYGROUND/text-walkthrough/1280_light_en |
| Q-027 | P2 | Fixed | "Motion is off, as your system asks" | D02-HOME/reduced-motion |
| Q-031 | P2 | Fixed | Plain text control | D03-COMPATIBILITY/matrix/1280_light_en |
| Q-036 | P2 | Fixed | The actions are not repeated | D02-HOME/two-paths |
| Q-041 | P3 | Fixed | The loading sentence stands once | D03-VERIFY/loading |
| Q-042 | P3 | Fixed | Filters are folded behind one label; the empty result is clear | D03-INTEGRATIONS/no-match |
| Q-059 | P3 | Partly | The seal is a small token between a large head and a list; the left column is empty below the buttons. See D16-T-001 | D16-AGENT-LOGIN/choose/1920_light_ru |
| Q-061, Q-062 | P3 | Fixed | "All versions"; "Engineer on duty" | D02-RELEASES/list, D02-STATUS/incident |
| site-N-001 | P0 | Partly | The sentence about a mismatch is now right. It stands beside the wrong code, so the page still gives a false outcome. See D03-T-001 | D03-QUICKSTART/troubleshoot, also 320_light_ru, 1280_light_en, 768_dark_lv |

The rest of the second audit's own findings:

| ID | Was | Verdict | What the frame shows | Frame |
|---|---|---|---|---|
| site-N-002 | P1 | Fixed | Checked 12 Dec 2026, valid until 11 Jan 2027 | D03-COMPATIBILITY/official-sandbox/320_light_ru |
| site-N-003 | P1 | Fixed | "What will be run", no report | D03-COMPATIBILITY/pending, D03-COMPATIBILITY/unsupported-version |
| site-N-004 | P1 | Fixed | Install stands only on Example CMS; the recheck names Example CMS | D03-INTEGRATION/write-unavailable/320_light_ru, D03-COMPATIBILITY/pending |
| site-N-005 | P1 | Fixed | See A-007 | D02-HOME/default/320_light_ru |
| site-N-006 | P2 | Partly | See A-062: now too cautious, not untrue | D02-ACCESSIBILITY/statement |
| site-N-007 | P2 | Fixed | Every state has a row; `committed` no longer includes the check | D03-PROTOCOL/states |
| site-N-008 | P2 | Fixed | 1 Feb 2027 and MySQL 8.4 in both places | D02-RELEASES/compatibility-summary |
| site-N-009 | P2 | Partly | One number per receipt. "Verify the receipt" still opens an empty verifier, and rcp-demo-0002 is not among its samples | D03-QUICKSTART/result/320_light_en, D03-VERIFY/idle |
| site-N-010 | P2 | Fixed | "Bloķēts" once | D03-BENCHMARKS/blocked/390_light_lv |
| site-N-011 | P2 | Fixed | PactLatch and "Separate sending", one row each | D03-BENCHMARKS/control-switched |
| site-N-012 | P2 | Fixed | Each fact is a row | D02-PLAYGROUND/text-walkthrough/1280_light_en |
| site-N-013 | P2 | Fixed | «Все страницы» on one line | D02-SHELL/menu-open/320_light_ru |
| site-N-014 | P2 | Fixed | Stacked labels; the button wraps inside the frame | D03-QUICKSTART/routes/320_light_ru, D03-VERIFY/idle/320_light_ru |
| site-N-015 | P2 | Fixed | Russian titles, `POST /v1/offers` | D02-SHELL/search-results/320_light_ru |
| site-N-016 | P2 | Fixed | «Локальная связь» and "Vietējā saite"; the home button now uses "pierakstīšanos" | D03-PROTOCOL/glossary/320_light_ru, D02-HOME/default/320_light_lv |
| site-N-017 | P2 | Fixed | Says first that no file is published | D03-INTEGRATION/install |
| site-N-018 | P2 | Fixed | Names the missing page and what 2.1 adds | D03-DOCS/missing-in-version/320_light_ru, D03-DOCS/old-version |
| site-N-019 | P2 | Fixed | "Now" | D02-PLAYGROUND/flight-fee-changed |
| site-N-020 | P2 | Partly | Two separate marks and folded filters; the first row still starts at the 800 fold at 1280 | D03-INTEGRATIONS/all/1280_light_en |
| site-N-021 | P2 | Fixed | Both pages are in the menu | D02-SHELL/menu-open/320_light_ru |
| site-N-022 | P2 | Fixed | "trip-archive.json, 1.4 MiB" | D03-VERIFY/too-large |
| site-N-023 | P2 | Fixed | The lead says what failed; operations "Partly affected" | D02-STATUS/incident |
| site-N-024 | P2 | Partly | The docs have their own form. The rest has not. See D02-T-007 | D02-CLOUD/default/1280_light_en |
| site-N-025, 026, 027 | P3 | Fixed | The named words are corrected, reports have real numbers, the sample is selected, L1 alone says it once, the recheck explains its wait | D03-DOCS/copy-failed, D16-AGENT-LOGIN/l1-alone, D03-COMPATIBILITY/unavailable |

A-066 names only D05 screens and was not judged.

#### 3. New findings

1 P0, 5 P1, 10 P2, 4 P3.

| ID | Priority | Screen | State | Evidence | Effect | Fix |
|---|---|---|---|---|---|---|
| D03-T-001 | P0 | D03-QUICKSTART | troubleshoot | All four frames opened (390 EN, 320 RU, 1280 EN, 768 LV): "4 · Readback mismatch · Do not run it again", "Code 4: Something was written, and it differs from what was approved"; "3 · Contract test failed · Read the difference". For the same command, `connector test merchant --sandbox`, D08-CLI-CONNECTOR/insufficient ends with 4, "Not enough data", "neither a pass nor a failure"; D08-CLI-CONNECTOR/test-fail prints the readback mismatch and ends with 3; D08-CLI-COMMON/help says "3 Mismatch or refusal, 4 Not enough data". PRD line 601 says the same | A false outcome in both directions. With code 4 the developer is told that a wrong record exists. With code 3, the real mismatch, nothing says that something was written or that it must not be repeated | 3: "Mismatch or refusal. If a readback differs, something was written: do not run it again, compare the two values". 4: "Not enough data. Neither a pass nor a failure: supply the fact it names". Take the list from the CLI |
| D02-T-001 | P1 | D02-PLAYGROUND | ack-lost | 390 EN, 1280 EN, 320 RU. The switch is "Lose the delivery confirmation"; the result says "Delivered to the agent: Nothing yet" («Доставлено агенту: Пока ничего»). D01-RESULT/committed-ack-pending says it properly: "Sent 29 Dec 2026, 14:13 EET; Linnet Air has not acknowledged it yet" | A missing answer is told as "nothing was delivered". That is the rule the simulator exists to teach | "Sent. Not known whether it arrived: no confirmation came" |
| D02-T-002 | P1 | D02-PLAYGROUND | missing-fact, and the same scenario in text-walkthrough | 1280 dark EN, 390 dark RU. "On hold. A required fact is missing, so the outcome is unknown", "Effects: Unknown", "Charged: Unknown". D01-RESULT/hold: "nothing was executed and nothing was charged", "Charged: Nothing", "Command to Linnet Air: Not sent". D03-PROTOCOL/states puts `hold` under "States before anything is changed", "Never: Running with facts missing" | Three pages disagree about money in the same case. A visitor learns that a hold may have charged them | Only the fact check is unknown. Effects 0, Charged Nothing: "On hold. A required fact is missing, so nothing was done or charged" |
| D03-T-002 | P1 | D03-VERIFY | error, too-large, packet-verdicts, packet-incomplete | "Accepted: a JSON receipt or dispute packet of schema version 1, up to 1 MiB". The exported file is `packet-pkt_6r1y4b.zip` (D14-PACKET/exported), the CLI takes "a .zip file" (D08-CLI-COMMON/help), and the PRD (K04) says ZIP. The button "Check the packet offline" opens, by the inventory, packet-verdicts: pkt-demo-0007, "Complete", outcome `review`, while the packet it came from has "1 original missing" and "Differs from agreed". "See the five verdicts" of pkt_9t4v2k (ticket issue missing) opens pkt-demo-0008 (`observed_terms` missing) | K04 breaks at its last step: the recipient cannot open the file received, and the page shows someone else's verdicts as the answer | Accept the ZIP and say so in the drop zone and in both errors; state its own size limit. Open the verifier empty, or with the packet that was left |
| D03-T-003 | P1 | D03-INTEGRATION, D03-COMPATIBILITY | verified-local, live; matrix, pass | One product, one version, one date (Example CMS 6.7, plugin 2.1.0, 3 Nov 2026). The card: "may write drafts", "The check covered: Install, sign-in, a draft, readback", "Write a draft: remote". The registry: "Action: Sign-in", "Limit: Sign-in only", and "Another version, database or action is another row". Payments has the same fault: the card covered "Authorize, capture, refund", the registry "Authorize and capture" | K05 asks for one source. By the registry's own rule the draft and the refund were never proven, and the card says that they were | Generate the card from the registry rows. Add rows for the draft and the refund, or take them off the cards |
| D03-T-004 | P1 | D03-API | overview | 768 LV, 1280 EN. "Resources of /v1" lists `/grants`, `/offers`, `/executions`, `/operations`, `/receipts`. The PRD contract also has `/agents`, `/registrations`, `/connections`, their status changes and effective access, `/dispute-packets` and more. No link to an OpenAPI file, which the PRD asks for on /api | The main action of the home page, "Register an agent", has no trace in the reference. A developer concludes that it cannot be done by API | Group the list: identity, access, actions, evidence. If the page is an excerpt, say so. Link the OpenAPI file |
| D03-T-005 | P2 | D03-VERIFY | valid | The first sample, "Authentic receipt", is a refusal: "Effect: none, effect_count 0", "Difference: /fee". It is the last step of J04, whose story is "booked and charged once", and the step where F-01 checks a completed booking | The first authentic receipt anyone sees proves that nothing happened, and two paths end on another story | Make the first sample a completed operation. Offer the refusal as a second sample, "Authentic refusal" |
| D03-T-006 | P2 | D03-API | errors | `source_unavailable`, 503, "Retry: Yes", with no condition (320 EN). The quickstart says of a temporary failure "Check the outcome first", and a repeat goes "With the same key" | A client written from this table repeats a write whose outcome is unknown | "Yes, with the same Idempotency-Key; look the operation up first" |
| D03-T-007 | P2 | D03-VERIFY | valid | "Freshness limit: 60 seconds; facts as of ...". D08-CLI-VERIFY/valid prints "Freshness limit 5 Jan 2027, 14:10 EET" | One label, two meanings: the age of the facts at signing, and a date until which something holds | Two labels, the same in both channels |
| D03-T-008 | P2 | D03-COMPATIBILITY | matrix, contract-only, official-sandbox, no-readback, fail, pending | "Showing 6 of 6", but Example Billing, the payment adapter and the generated adapter have detail pages and no row; "Back to the matrix" leads to a list without them. The matrix has no column for level or action. The test set is `sha256:51b07ae3` in every report, there is no commit and no package digest, and the row of Example CMS 6.7 carries three report numbers (0101, 0102, 0110). The failed version still reads "Level: Verified locally", and so does the check that has not run | The registry cannot answer "what exactly was proven, by which run" | One row per card, a level and action column, one report number per run, and the commit with the package digest |
| D03-T-009 | P2 | D03-QUICKSTART | routes, l1-forum | "Four ways to a first checked result" (Russian frame, and 1280 EN), then the main button is a fifth way, "Start with a forum", which is not in the list and is the last page of the tree. Its button leads to the signed-in setup of Quay Forum (D16-WIZARD/goal) | The recommended way is outside the order the page teaches | Put it first in the list and in the tree. Say on the button that the setup opens |
| D02-T-003 | P2 | D02-HOME | default, reduced-motion | "Alex sees the whole agent: both instances and all three connections", in three languages. In the shared story Atlas has four: Quay Forum, Hotel Linden, Paper Lantern and Linnet Air. The next example on the page is the flight with Linnet Air | The first page contradicts the cabinet it opens | "all four connections", and Linnet Air in the switch |
| D02-T-004 | P2 | D02-STATUS | degraded | "Delivery confirmations are late since 13:22 EET. Queued receipts are sent as the queue clears." The only failing check is "Email delivery"; operations and receipt signing pass. There is no check of receipt delivery | The sentence and the table name different faults | Add the check "Receipt delivery", or speak of email in the lead |
| D02-T-005 | P2 | D02-CLOUD, D02-SHELL, D02-5XX | default, footer | The cloud "is not launched"; its link "Status" and the footer link open, by the inventory, "All checks pass. Last checked 29 Dec 2026, 14:10 EET" (1280 EN). A small line there says that no cloud is deployed. The honest page exists: D02-STATUS/empty | The first words claim a working service that does not exist | Send these links to `empty` until a cloud exists |
| D02-T-006 | P2 | D02-SECURITY, D02-COMMUNITY | default | Support sends "A vulnerability" to "The private security report". There "Channel: GitHub private vulnerability reporting" is plain text, and the only action of that page about the source is "Read the source". In Community, "GitHub Discussions", "GitHub Issues" and "use the private report" are plain text too | A person with a vulnerability has to find the form alone | Make each channel a link; give Security the main action "Report a vulnerability" |
| D02-T-007 | P2 | D02 and D03, about 20 public pages | first screens | D02-CLOUD/default, D02-STATUS/operational, D03-COMPATIBILITY/matrix (1280 EN), D02-SELFHOST/default (1280 dark). Very large head, one line, one outlined button, then an empty right half, then heads at left and label and value rows at right. Design rule 6 asks for "the seal as the picture"; none of them has a picture | This is the look the owner rejected twice. The pages are honest but interchangeable: empty above the fold, generated below it | Give the pages people come to for a reason one object each: the integration card, one matrix row enlarged, the release with its checksums, a benchmark pair. Set legal and policy text as plain reading pages with a small head |
| D16-T-001 | P3 | D16-AGENT-LOGIN | choose, models | At 1920 RU and 1280 EN the seal is a token of about 140 px squeezed between a three-line head and a list of five rows | The page has an object, but the list is the picture | Let the seal take the right half, with the list under the fold |
| D03-T-010 | P3 | D03-COMPATIBILITY | stale, fail | "The pass is withdrawn", with "Install Example CMS" beside it and no version named. For Example Shop 9.5 the advice is "Use 9.4" with no link to that row | The next step is close and not offered | "Install 2.1.0 for 6.7"; link "Use 9.4" |
| D03-T-011 | P3 | several | several | Set type. The head "Code" is aligned right over codes aligned left (D03-QUICKSTART/troubleshoot, 1280 EN, 768 LV). Russian heads split at 320: «забло-кировано», «Совме-стимость», «Авиапере-возчики». Latvian "e-pasta" splits after "e-" in the lead of the incident (768 LV). "8" and "kg" part on two lines (D02-HOME/default, 320 RU and LV) | Polish | Align the head; a smaller head for long words; no break in "e-pasta" and before units |
| D02-T-008 | P3 | several | several | Words. Playground order: "Stock: Agreed 3, Observed 3" after one was ordered. A hold is "Acknowledged, the notice of the hold" there, and "Not required, Nothing to deliver" in D01-RESULT/hold. `hold` ends "as cancelled" in the protocol, while D01-RESULT/hold offers "Refresh the facts". The report says `"level": "reference"` where the page says "Verified locally". The accessibility page has "Keyboard: Every action, with a visible focus" under "Built in" and "Not checked" above it. The release says "Released 3 Nov" (Russian frame) while its files are not published | Small contradictions | Correct each |

D02-T-007 is my judgment of taste against the design rules. All the others rest on words in the frames.

#### 4. Journeys, features and handoffs

| Path | Result |
|---|---|
| F-01, last step (D03-VERIFY/valid) | Holds as a page; the sample is a refusal and not the operation of the flow (D03-T-005) |
| F-02 (receipt-changed, flight-fee-changed) | Holds. 199.00 to 206.00 EUR, nothing done or charged |
| F-07 (ack-lost, ack-recovered) | Breaks in words at ack-lost (D02-T-001). The recovery itself is right: the order is not repeated |
| F-08 (filtered, verified-local, install) | Holds as steps. The card promises more than the registry proves (D03-T-003) |
| F-10 (offline check) | Holds for a receipt: idle, verifying, valid and every alternative are drawn and honest. Does not hold for a packet (D03-T-002) |
| F-11 (docs) | Breaks at troubleshoot (D03-T-001). Search, version, language, copy and untranslated hold |
| F-12 (benchmarks) | Holds. No result is claimed anywhere and every number carries "demo" |
| F-13, F-23, F-26, F-34 (one step each here) | Hold on my frames |
| F-21 (archived key) | Holds |
| F-31 (visitor) | Breaks at missing-fact (D02-T-002). No script and reduced motion hold |
| F-35 (public and legal pages) | Holds, with the link to the wrong status page (D02-T-005) |
| J01 and H1, step 1 | Hold. D02-HOME/two-paths to D09-AGENTS/first-run to D09-NEW/owner-scope: Alex in all three, six named steps, a way to cancel |
| J04, last step | Breaks as a story: "booked and charged once" ends on a receipt with effect none (D03-T-005) |
| J10 and H3, step 1 | Hold. D03-QUICKSTART/l1-forum to D16-WIZARD/goal; D16-WIZARD/unknown-system starts read only |
| K01 | The site shows only the switch of access in the home object. The confirmation by the service is not explained in the pages I read, and the API overview has no resource for it |
| K02, K03 | Not presented on the public pages I read, and missing from the API overview (D03-T-004) |
| K04 | Breaks at the verifier: ZIP against JSON, and another packet's verdicts (D03-T-002). The five separate verdicts themselves are right |
| K05 | Better: terms of 90 and 30 days are kept, test and partnership are separate, a stale pass is withdrawn, install and recheck name the right product. Breaks on the single source (D03-T-003) and on the fields of the record (D03-T-008) |

The incident agrees with the operator's page: D02-STATUS/incident and D06-ENVIRONMENT/incident both give 12:40, 12:43, one operation unknown and blocked, and the next update by 14:35 EET; incident-updated moves it to 14:40.

**Good, keep it.** The home object and "What the site sees" in both themes. The playground's four separate facts. The abuse form that admits it does not know. The verifier's muted "Claimed by the file". The docs frame. The refusal to claim a release, a cloud, a partner or a speed.

#### 5. What I did not open

- Opened: 274 frames, most of them on contact sheets. 256 are of my groups and 18 of other groups, for comparison (D01, D05, D06, D08, D09, D10, D14, D16-WIZARD). Every one of my 157 applicable states was opened at least once.
- By variant: 390 light EN 166 (13 of them of other groups), 1280 light EN 53, 320 light RU 20, 320 light EN 5, 320 light LV 5, 768 dark LV 5, 390 dark RU 4, 390 light LV 4, 1920 light RU 4, 1280 dark EN 3, terminal at 80 columns 5.
- Not opened: the other 1,471 of the 1,727 frames of my states. 768 light RU was not opened at all. In Russian, Latvian and dark only the frames named above were seen, so a fault that lives only there may have escaped me.
- About twenty long pages were read at 1280 only on their first screen. On some 390 and 320 sheets the end of a long page was cut.
- The three states added since the last audit in my groups were opened: D02-STATUS/incident-updated, D02-REPORT-ABUSE/field-error, D02-REPORT-ABUSE/not-sent.
- The width of all 1,727 frames was read from the file headers. That does not find text cut inside a box.
- Links were read in the inventory, not clicked. External targets (GitHub) have no target there and were not checked. Keyboard, focus order, screen reader, zoom, motion and contrast were not tested.
- I am not a native editor of Russian or Latvian.
- Nothing was built, run or rendered, and no file of the repository was changed.

<a id="d01"></a>

### Third independent audit: D01

Run 52943283717, commit `5642069`. Frame paths are relative to `run2/frames/`. Where no variant is given, the frame is `1280_light_en.png`. "By the inventory" means the target of an action was read in `design/inventory.json` of that commit; nothing was clicked.

#### 1. Verdict

D01 is much better: the P0 of the second audit and every P1 that a frame can show are fixed, except A-035, no page is wider than its frame, and the approval pages say plainly what is asked, from whom and until when. It is not ready to be accepted, because five P1 remain: pages that hold together alone contradict the page they open, and the new short receipts leave out required parts.

The three worst things:

1. Two linked pages of one operation disagree about the money: one says "Charged: Not known yet", the next says "The charge of 206.00 EUR is confirmed" (T-001).
2. A dispute opened while the outcome is unknown arrives filled in with an observed charge of 213.00 EUR that nobody has observed (T-002).
3. After an offer has expired or was closed, the "new offer" is the old one, with its old number and its old deadline (T-003).

Look: the first screens of the decisions are calm and have one clear action. The normal receipts and `D01-RESULT/stages` are still long lists of rows, and look dense. The short receipts, the recorded-* pages and pages 1 and 3 of the printed receipts look empty.

#### 2. Earlier findings

| ID | Was | Verdict | What the frame shows | Frame |
|---|---|---|---|---|
| A-005 | P1 | Cannot tell from frames | "Connections" is in the menu; its target was not followed here | D01-RESULT/committed-match |
| A-006 | P1 | Cannot tell from frames | Run metadata, not judged here | none |
| A-008 | P1 | Partly | Not a matter of frames: by the inventory the expected focus stands on 4 of the 245 states of D01, a right on none | inventory |
| A-009 | P1 | Cannot tell from frames | Needs a keyboard, zoom and screen reader walk | none |
| A-010 | P1 | Fixed | The waiting hotel has "Review the hotel" | D01-GROUP/independent-mixed |
| A-011 | P1 | Fixed | The page says it is not known whether the dispute arrived, and keeps the text | D01-DISPUTE/not-sent |
| A-013 | P2 | Partly | Groups, receipts, history, evidence, dispute and comparison name whom to ask and the address; the approval has no address row | D01-APPROVE/forbidden |
| A-014 | P2 | Fixed | "These are the facts as they were read before the connection was lost" | D01-EVIDENCE/offline |
| A-015 | P2 | Partly | The head is neutral now; the result still loads as six lines for a long page | D01-RESULT/loading |
| A-016 | P2 | Fixed | "Asked for: To load the evidence", own trace, "Retry" | D01-EVIDENCE/error |
| A-017 | P2 | Cannot tell from frames | The dialog is drawn with focus on "Refuse"; a run without script is needed | D01-APPROVE/exact-confirm/1280_dark_en.png |
| A-018 | P2 | Fixed | "Light" and "Dark", the current one underlined | D01-APPROVE/one-time |
| A-019 | P2 | Fixed | «Разделы: История» is closed on the phone | D01-HISTORY/timeline/320_light_ru.png |
| A-021 | P2 | Fixed | The code keeps its lines inside its own box | D01-EVIDENCE/json/320_light_ru.png |
| A-023 | P2 | Partly | 14:40 agrees everywhere; the one-time page at 14:10 still shows revision 1 as current, see T-013 | D01-APPROVE/one-time |
| A-024 | P1 | Fixed | «Изучить изменения», «Отказаться» | D01-APPROVE/changed-fee/320_light_ru.png |
| A-026 | P2 | Fixed | «Одобрить 199,00 EUR», "Apstiprināt 22,50 EUR", comma in amounts | D01-APPROVE/one-time/320_light_ru.png, D01-APPROVE/shop-order/320_light_lv.png |
| A-030 | P1 | Fixed | Total, deadline and the approve button are at the top, also on the phone | D01-APPROVE/one-time/320_light_ru.png |
| A-033 | P1 | Fixed | The second approver sees flight, fees, cancellation, revision and the comparison | D01-APPROVE/two-person-second |
| A-034 | P1 | Fixed | "One-time permission: your decision on revision 2", and why the grant did not apply | D01-RECEIPT/basis-link |
| A-035 | P1 | Worse | It was on every receipt. Four new receipts have no agent, connection or basis, the refund has a basis only, see T-004 | D01-RECEIPT/sold-out |
| A-036 | P1 | Fixed | The time left is not claimed on a stale page | D01-APPROVE/stale |
| A-037 | P2 | Fixed | Agreed, Now, deadline and environment in the strip | D01-APPROVE/changed-fee |
| A-038 | P2 | Fixed | «Разрешить до 250,00 EUR» and "Atļaut līdz 250,00 EUR" fit the button | D01-APPROVE/standing-grant/320_light_ru.png, 320_light_lv.png |
| A-039 | P2 | Fixed | Offer, consent, change and void consent in order, with times | D01-HISTORY/timeline |
| A-040 | P2 | Fixed | The revision, the sum and the time it left the device | D01-APPROVE/sent-unknown |
| A-041 | P2 | Fixed | The choice explains itself; the button fits in Russian | D01-APPROVE/step-up/320_light_ru.png |
| A-042 | P2 | Fixed | Names of who can give the second, "Withdraw my approval" | D01-APPROVE/two-person-waiting |
| A-043 | P2 | Fixed | "To decide 206.00 EUR" leads | D01-DIFF/one-of-three |
| A-044 | P2 | Fixed | The dispute is under investigation, the refund is only offered | D01-GROUP/two-done-one-disputed |
| A-045 | P2 | Fixed | "The receipt of this outcome: nothing was done" | D01-RESULT/revoked-before-send |
| A-046 | P2 | Fixed | Who was told and that nothing is asked of the person | D01-RECEIPT/dead-letter |
| A-047 | P2 | Partly | Result and receipt name the environment; group, comparison, dispute and most refusals do not | D01-RESULT/committed-match, D01-GROUP/completed |
| A-048 | P2 | Fixed | "Final: a refusal cannot be undone" beside each refusal seen | D01-DIFF/reopen |
| Q-001 | P1 | Fixed | "This page did not load. Loading it changes nothing" | D01-RESULT/error |
| Q-004 | P1 | Fixed | "Total" and "Now" are bold, the rest is not | D01-APPROVE/new-revision |
| Q-005 | P1 | Fixed | "Back" and "Back to the facts" have an outline only | D01-EVIDENCE/json |
| Q-006 | P2 | Fixed | Settled good states wear an ink ring; one leftover, see T-037 | D01-HISTORY/live |
| Q-008 | P2 | Fixed | No code inside a sentence | D01-APPROVE/one-time |
| Q-010 | P2 | Open | Unchanged values are centered between the two columns, mostly under "Agreed", so "Now" looks empty | D01-DIFF/fee-changed/1920_light_ru.png, D01-DIFF/none-of-three |
| Q-011 | P2 | Fixed | The outcome is the head | D01-RESULT/committed-mismatch |
| Q-018 | P2 | Open | Notices still end short of the facts, about 406 of 704 px on the approval and 704 of 880 in the cabinet | D01-DIFF/error, D01-HISTORY/offline |
| Q-019 | P2 | Partly | "14:40 EET" stays together in the strip; the Russian history still ends a line on «14:40» and starts the next with «EET» | D01-HISTORY/timeline/320_light_ru.png |
| Q-020 | P2 | Fixed | "Go to Home" and plain reasons | D01-DENY/denied |
| Q-021 | P2 | Fixed | «Решить по версии 2», «Согласие, один раз: версия условий 1» | D01-DIFF/shop-fee-changed/390_dark_ru.png |
| Q-026 | P2 | Fixed | "Retry" is a full button | D01-APPROVE/error |
| Q-030 | P2 | Fixed | The four facts stand at the top of the normal receipts | D01-RECEIPT/effect-match |
| Q-039 | P3 | Open | Stacked buttons in the cabinet still differ in width on the phone | D01-RECEIPT/masked/320_light_ru.png |
| Q-040 | P3 | Fixed | Why the revocation could not stop the command is said | D01-RESULT/revoked-after-send |
| N-001 | P0 | Fixed | "Result of the operation", «Ваше решение по предложению» over a page that did not load | D01-RESULT/error, D01-DENY/error/320_light_ru.png |
| N-002 | P1 | Fixed | See A-038; also at 768 | D01-APPROVE/standing-grant/768_dark_lv.png |
| N-003 | P1 | Fixed | Before the decision: "Booking: None", "Nothing was sent to Linnet Air" | D01-EVIDENCE/offer-facts, D01-HISTORY/before-decision |
| N-004 | P1 | Fixed | No answer is no longer read as not received in the three forms | D01-DISPUTE/not-sent, D01-DENY/reason-not-sent, D01-REQUEST-NEW/not-sent |
| N-005 | P1 | Fixed | All 2,519 D01 frames are as wide as their name says; the three pages were opened and nothing is cut | D01-APPROVE/step-up, D01-GROUP/two-done-one-disputed, D01-RECEIPT/masked, all 320_light_ru.png |
| N-006 | P2 | Fixed | "Environment: Test" on result and receipt | D01-RECEIPT/effect-match |
| N-007 | P2 | Fixed | Each outcome has its own receipt number | D01-RECEIPT/refusal, D01-RECEIPT/mismatch |
| N-008 | P2 | Fixed | The ticket is "issued and read 14:14" beside the reading of 14:13; a rest is in T-021 | D01-RESULT/committed-match |
| N-009 | P2 | Fixed | Each decision has a page of its own, and each refusal too | D01-APPROVE/recorded-shop/390_dark_ru.png, D01-DENY/denied-refund/320_light_lv.png |
| N-010 | P2 | Partly | The texts are right; the new offer that follows still has the old deadline, see T-003 | D01-REQUEST-NEW/requested |
| N-011 | P2 | Fixed | The refusal is a button with its consequence; the strip shows the deadline | D01-DIFF/fee-changed/1920_light_ru.png |
| N-012 | P2 | Fixed | See A-010 | D01-GROUP/independent-mixed |
| N-013 | P2 | Partly | The outcome is in the head and the signature is folded; the sections still repeat the strip, 1,850 to 2,190 px | D01-RECEIPT/mismatch/1280_dark_en.png |
| N-014 | P2 | Fixed | The head is the outcome, and the table has "Delivery" | D01-GROUP/partial-two-one |
| N-015 | P2 | Partly | The guidebook changes in one way only and the all-or-none order has one provider; the next step still contradicts, see T-014 | D01-GROUP/all-review/390_dark_ru.png |
| N-016 | P2 | Fixed | "Confirmed by Linnet Air: Not needed: the grant ended at PactLatch at once" | D01-RESULT/revoked-before-send |
| N-017 | P2 | Fixed | "Decision on an offer" while it loads | D01-APPROVE/loading |
| N-018 | P3 | Fixed | See Q-005 | D01-EVIDENCE/selection-reason |
| N-019 | P3 | Fixed | «Решить по рейсу», «Начать с решения по рейсу», «Принять возврат 7,00 EUR» have margins | D01-DIFF/one-of-three, D01-DIFF/all-changed, D01-APPROVE/compensation, all 320_light_ru.png |
| N-020 | P3 | Fixed | Identifiers stand on their own, in the monospaced face | D01-DISPUTE/submitted |
| N-021 | P3 | Partly | Most points are fixed, also the seal in Russian; "Closed revision 1 as superseded" remains in the history | D01-HISTORY/timeline |
| N-022 | P1 | Fixed | One operation, 206.00 EUR, sent 14:12, read 14:20, acknowledged 14:25. Group and recipient differ, see T-022 | D06-RECONCILE/match, D06-REDELIVER/acknowledged |
| N-023 | P3 | Fixed | "Agreed 199.00 EUR, 14:04"; each email has its own link; the table no longer runs together | D08-EMAIL-RESULT/review, D13-ACTIVITY/timeline |

#### 3. New findings

##### P1

**D01-T-001** · P1 · D01-RESULT · pending-verification, stages
- Evidence: `D01-RESULT/pending-verification/1280_light_en.png`: "Its own record has not been read back yet, so this is not a result", "Charged: Not known yet". Its button "See the stages one by one" opens `D01-RESULT/stages/1280_light_en.png`: "The charge of 206.00 EUR is confirmed", booking and payment "Observed 29 Dec 2026, 14:13 EET", while its own strip says "Action: Sent, not verified yet". "Back to the result" returns to "Not known yet". The next step of J07, `D06-OPERATION/pending-verification`, says "Fact check: Not checked yet" at 14:15.
- Effect: the person reads two answers to "was I charged", one press apart.
- Fix: a result page of its own for "booked and paid, ticket not confirmed" with 206.00 EUR charged; link stages only with that page, and give D06 the same readings.

**D01-T-002** · P1 · D01-RESULT, D01-DISPUTE · investigating, compose
- Evidence: `D01-RESULT/investigating/1280_light_en.png`: "The outcome is still not known", last reading 14:42 with no answer; "Open a dispute" goes to `D01-DISPUTE/compose/1280_light_en.png`: attached automatically "Observed charge 213.00 EUR, Linnet Air payments, 29 Dec 2026, 14:13 EET", booking `LA7QK2`, receipt `rcp_9x3b6j4m`, "The amount charged" already chosen and the text typed. "Back to the result" goes to the mismatch.
- Effect: a dispute about an unknown outcome would be sent with facts that were never observed.
- Fix: a compose state for an unknown outcome: the command and its time, the readings without an answer, no charge, no receipt, no reason chosen, and a way back to investigating.

**D01-T-003** · P1 · D01-REQUEST-NEW, D01-APPROVE · requested, new-revision
- Evidence: `D01-REQUEST-NEW/requested/1280_light_en.png`: `ofr_5p8d2w` "closed without approval". Its event "Linnet Air sent a new offer" opens `D01-APPROVE/new-revision/1280_light_en.png`: "Revision 2 replaces revision 1", 206.00 EUR, "Decide by 29 Dec 2026, 14:40 EET, 30 minutes left". By flow F-16 the person comes here after that deadline has passed (`D01-APPROVE/expired`).
- Effect: the end of F-16 is not drawn, and the page shown offers an approval that is already closed.
- Fix: a decision state for a new offer with a new number, its own time and its own deadline, without "agreed 199.00 EUR".

**D01-T-004** · P1 · D01-RECEIPT · sold-out, unavailable, revoked, no-effect, refund
- Evidence: `D01-RECEIPT/sold-out/320_light_lv.png`, `unavailable/390_dark_ru.png`, `revoked/320_light_lv.png`, `no-effect/320_light_lv.png`, `refund/768_dark_lv.png`. The strip has action, delivery and signature, but no fact check and no group; the refund has no delivery either. No time of closing or of acknowledgment on the first four; no agent and no local connection on any; a basis on the refund only. No verify, print or export.
- Effect: a receipt of "nothing was done" does not say when, by whom, on what basis or how it was established. PRD 4.3 and the D01 rule of HALLMARK.md ask for independent data on action, fact check, delivery and group.
- Fix: the parts of `D01-RECEIPT/review-no-effect`, which has them all for the same kind of outcome.

**D01-T-005** · P1 · D01-APPROVE · submitting
- Evidence: `D01-APPROVE/submitting/1280_light_en.png`: "Recorded so far: Nothing", "Sent to Linnet Air: Nothing", and below "Waiting for the server to answer". One event later `D01-APPROVE/sent-unknown/1280_light_en.png` says "Not known" for the same two facts.
- Effect: while the approval is on its way the page states that nothing was sent. It cannot know this, and the state can stay on the screen for as long as the server is silent.
- Fix: "Not known until the server answers" in both rows.

##### P2

| ID | Screen / state | Evidence | Effect | Fix |
|---|---|---|---|---|
| D01-T-006 | D01-RESULT/superseded | `op_9f3k7c2a` "Canceled, nothing done", "Replaced by: A new operation `ofr_5p8d2w` revision 2" | The closed number is the one that is booked later; the new operation is named by an offer | Give the closed attempt its own number, or call it a new revision of the same operation |
| D01-T-007 | D01-RESULT/recovered, hotel-match; D01-GROUP/completed | recovered (390_dark_ru) names `rcp_4m7t1q9z` and offers only "Open the history"; hotel-match (390_dark_ru) names `rcp_8k2f5w7d` and offers only "Open the trip"; completed says "Receipts: One per item, each verified on its own" and opens only the flight | Named receipts cannot be reached, though J03, J04 and H2 end there | "Open the receipt" on both results; each row of the group opens its item |
| D01-T-008 | D01-GROUP/completed, D01-DISPUTE/resolved-compensated, D01-APPROVE/two-person-second | By the inventory no action or event leads to them; after the last decision of F-05 the way ends at `D01-RESULT/committed-match`, which has no link to the trip. F-18 step 12 and F-15 step 4 likewise | The last steps of three flows exist as pages nobody reaches | Link the result to its trip; add the missing events |
| D01-T-009 | D01-GROUP/needs-attention | "Open a dispute" goes to an empty compose, while `D01-HISTORY/refund-missing/1920_light_ru.png` lists the dispute opened at 14:20, and `D01-DISPUTE/not-sent` says a dispute can be opened only once | The main action offers what the product refuses | Open the existing dispute |
| D01-T-010 | D01-RESULT/investigating | Event "Confirmed: booked at 14:13" leads to `committed-match`: read 14:13, receipt acknowledged 14:13, although no record had answered by 14:42 | The page after it says it was known half an hour earlier | A result with the reading and the receipt after 14:42 |
| D01-T-011 | D01-HISTORY/receipt-open | One history serves delivery-pending, sent-unconfirmed, dead-letter, signature-pending and committed-ack-pending. No entry for sending, attempts or giving up. The lead "Linnet Air has not confirmed that it holds the receipt" also stands behind a receipt that is not signed and not sent. Back always goes to committed-ack-pending | The history cannot answer what happened to the receipt | Entries for signing, each attempt and the end of attempts; a way back to the page of origin |
| D01-T-012 | D01-APPROVE/recorded-card, recorded-post, recorded-shop-new; D01-DENY/denied-card, denied-refund, denied-post and other refusals | The three approvals end at "Go to Home" with no operation and no way to the outcome. The date is "29 Dec 2026" without time and zone on card, post and most refusals; `recorded-shop` and `denied-shop` have "14:12 EET". Most refusals name no environment | An approval with a public or a paying effect has no trail; the same record is precise on one page and vague on the next | Operation, time with zone and environment on all; the outcome linked as on recorded-shop |
| D01-T-013 | D01-APPROVE/one-time, reopen; D01-DIFF/no-difference, none-of-three | "30 minutes left" is 14:10, and no-difference reads the source at 14:10: all equal at 199.00 EUR. The fee rose at 14:06. Both comparisons title a column "Agreed" before anything was agreed; the shop comparison says "Asked for" | The clock contradicts the story on its first page | Show 14:03 with 37 minutes left; "Offered" instead of "Agreed" |
| D01-T-014 | D01-DIFF/all-changed to D01-APPROVE/new-revision | all-changed: "No provider booked or charged anything"; one press later: "The hotel and the guidebook are done; the flight waits for this decision" | Two states of one trip | A decision page without the two finished items |
| D01-T-015 | D01-REQUEST-NEW/not-sent | "Not known whether it arrived", yet beside "Back to the decision": "Nothing is sent. An open offer stays open until its deadline". By confirm, asking closes the open offer | If the request arrived, the offer is closed | "If the request arrived, this offer is already closed" |
| D01-T-016 | D01-RESULT/expired | Flow F-16 names an offer that expires after the approval and before admission. The page says "Expired without a decision", and `queued` has no such event | A person who approved in time has no page that says why nothing happened | A variant "approved, but expired before it was sent" |
| D01-T-017 | D01-RECEIPT/legacy-unsigned | "issued by pactlatch.example" on an imported record that was never signed; "Fact check: Not checked yet" though PactLatch says it never read this result; "Done" with the ink ring of a proven state | An import looks like a proven result | Name the earlier system; "Not checked by PactLatch"; the open ring |
| D01-T-018 | D01-RESULT/revoked-before-send, D13-REVOKE/result | "You revoked the grant", "Reserve: 206.00 EUR released"; `D13-REVOKE/result`: 190.00 EUR was left in that grant | The grant could not have held 206.00 EUR | An amount within 190.00 EUR on both pages |
| D01-T-019 | D01-APPROVE/two-person-waiting, two-person-second; D08-EMAIL-DECISION/second-approver | In F-15 Alex Morgan gives the first approval at 14:12 (390_dark_ru), and the second page and the email show Alex Morgan again, now as second after Mara Lind at 14:10 | The flow about two different people shows one person in both roles | The second page and email for Mara Lind or Idris Vale, after 14:12 by Alex Morgan |
| D01-T-021 | D01-RESULT/committed-match, D08-PRINT/effect, D13-ACTIVITY/flight-open | The receipt is dated and acknowledged 14:13. `flight-open`: at 14:14 "The flight has no receipt until ticketing answers", "None yet" | In J07 a receipt exists and does not exist at the same minute. The story sheet has the same clash: acknowledged 14:13, issued 14:14 | Issue and acknowledge the receipt after the ticket on every page |
| D01-T-022 | D06-OPERATION/indeterminate, pending-verification; D06-RECONCILE/match; D06-REDELIVER/acknowledged | `op_9f3k7c2a` is "Not part of a group" on the first three and "All items done" on the last; D01 says "Partly done". The recipient that acknowledged at 14:25 is `https://erp.fernhill.example/events`; `D01-RESULT/recovered` says Linnet Air received it at 14:25 | Person and operator read different records of one operation in J04 and R5 | The group `grp_2h6n8v` in D06; one recipient at 14:25 |
| D01-T-023 | D08-PRINT/effect, refusal, terms-changed, mismatch, unknown, delivery-pending, masked | None has the group, neither as a strip nor as a section; the screen shows "Group: All items done" or "Needs attention" | On paper one of the four independent facts is missing | Print the group with its number |
| D01-T-024 | D14-PACKET/exported to D03-VERIFY/packet-verdicts | "Check the packet offline" for `pkt_6r1y4b` ("1 original missing", "Differs from agreed") opens a result for `pkt-demo-0007`: "Complete", "Missing facts: None" | K04 ends on another packet with other verdicts | Open the verify page with this packet, or with nothing chosen |

##### P3

| ID | Screen / state | Evidence | Fix |
|---|---|---|---|
| D01-T-020 | D01-REQUEST-NEW/requested | The request has the date "29 Dec 2026" without a time; "If no offer comes: Nothing happens", but not by when to expect one | Time with zone, and the term of the request |
| D01-T-025 | D01-APPROVE/forbidden | No address row; every other forbidden page of the group has one | Add it |
| D01-T-026 | D01-GROUP, D01-DIFF, D01-DISPUTE, D01-EVIDENCE, D01-REQUEST-NEW/requested | No environment named except "Environment: per agent" in the bar; all-or-none-unavailable has no deadline either | Name it as the result does |
| D01-T-027 | D01-GROUP, all | A strip with one lonely cell repeats the head; all-or-none-rejected has no delivery column and no group number | Drop the strip or fill it |
| D01-T-028 | D01-RESULT/unavailable, queued-first | "Group: Partly done" at 14:03 and 14:04; the hotel was approved at 14:08 | Not started, or a later time |
| D01-T-029 | D01-APPROVE/two-person-first, two-person-waiting | "Mara Lind or Idris Vale, administrators of Fernhill Labs"; Idris Vale is the owner | "owner and administrator" |
| D01-T-030 | D01-APPROVE/revised-while-reading | Says that the terms changed, not the new amount | Name 206.00 EUR |
| D01-T-031 | D01-RECEIPT/refund | Refund `op_9f3k7c2b` and booking `op_9f3k7c2a` differ by one character and stand two rows apart | A clearly different number |
| D01-T-032 | D01-RECEIPT/chain; D08-PRINT/terms-changed | The sequence leaves out the consent of 14:04, which the receipt itself calls void | Add it |
| D01-T-033 | D01-RECEIPT/unknown, D08-PRINT/unknown | "Linnet Air accepted 213.00 EUR"; the result it leads back to does not know this difference | Same fact on both |
| D01-T-034 | D01-RESULT/unavailable | "The cheapest one with your terms costs 262.00 EUR"; in `D01-EVIDENCE/selection-reason/390_dark_ru.png` 262.00 EUR is the flight without free cancellation | Another amount |
| D01-T-035 | D01-RESULT/revoked-after-send, hold | Reading again leads to pending-verification, which forgets the revocation; hold leads to a cancellation at 14:12 | Keep the revocation in the next page |
| D01-T-036 | D01-HISTORY | "as superseded" in a sentence; disputed and refund histories lack the incident that the result shows; imported has the breadcrumb "Flight booking"; offline writes "Lost the event stream on this device" of 14:16 as an entry of the operation under "known up to 14:12" | Plain words; complete entries; device notes outside the log |
| D01-T-037 | D01-APPROVE/already-decided | "Approved" wears the accent ring, as if something waits | Ink ring |
| D01-T-038 | D01-DISPUTE/submitted | Does not say when an answer is due; in-investigation does (30 Dec, 14:20) | Say it at once |
| D01-T-039 | D01-EVIDENCE/masked | An auditor's view, signed in as Idris Vale, inside "Personal" and "History" of the owner of Atlas | The organization shell |
| D01-T-040 | D08-PRINT/effect, mismatch, unknown, masked | Three pages for one receipt; page 1 of the mismatch holds two rows, page 3 of the effect two; unknown and masked have no heading over "Sequence" | Fill the pages, two at most; keep the heading |
| D01-T-041 | D08-EMAIL-RESULT/review, committed, hotel-committed, sold-out | review: "until the deadline below", which stands above; the other three give a check or an acknowledgment by day only, recovered gives the minute | "above"; time with zone |
| D01-T-042 | D08-EXPORT-RECEIPT/choose | "Prepare the signed file" and "Open the printable view" are both filled in the accent | One primary action |
| D01-T-043 | D13-REVOKE/result | "Flight, 206.00 EURop_9f3k7c2a" runs together | A new line |
| D01-T-044 | D06-RECOVERY/reconciled, D01-RESULT/sold-out | J08: the seat is lost by `op_8e2f5a7c` at 13:50 and then by `op_9f3k7c2a` at 14:13 | One operation, or say it is another example |

#### 4. Journeys, features and handoff paths

"Outside" steps were opened only where the frame is named here.

| Path | Result |
|---|---|
| journey:J02 | **Holds** from D16-PROFILES/upgrade to D13-ACTIVITY/basis-order: `member-42`, right up to 50.00 EUR given 13:23, order 22.50 EUR at 14:12, read 14:13, `op_2d7e4b9a`, `rcp_9k4s7u2d` |
| journey:J03 | **Holds** in its facts: 299.00 EUR, cancellation gone, approved 14:08, trip 317.50 EUR charged and 516.50 agreed. The receipt of the hotel cannot be opened (T-007) |
| journey:J04 | Operation, 206.00 EUR, 14:12, 14:20, 14:21 and 14:25 hold from sent-unknown to the email. **Breaks in D06**: group and recipient (T-022). The last step, D03-VERIFY/valid, is a sample receipt, not this one |
| journey:J07 | **Breaks at step 1 to 2 and again at 3 to 4 to 5**: confirmed charge, then "Not checked yet", then an email "whether anything was charged, is not known" (T-001); receipt or no receipt at 14:14 (T-021) |
| journey:J08 | Each step is right alone; the operation changes between step 5 and step 6 (T-044). sold-out and its email agree: 0 seats, 14:13, nothing charged |
| journey:R4 | D05-TEST/last-unit, D01-RESULT/sold-out and D06-RECONCILE/unit-match agree on the rule. The D11 and D15 steps were not opened |
| journey:R5 | Steps 2 to 5 **hold**. Steps 6 and 7 break as J04 (T-022); step 8 returns to the story |
| journey:R7 | Steps 6 to 10 **hold** (as J03 and H2). Of steps 1 to 5 only D16-PROFILES/upgraded was opened |
| handoff:H2 | From D11-LINK/handoff-hotel through consent, limits, decision, result, email and basis it **holds**: limit 300.00, 299.00 EUR, `visitor-17`, 14:08, 14:09, `op_6j3t9p2v`, `rcp_8k2f5w7d`. The step from D04-HOME/empty to the link was not judged |
| handoff:H4 | No step in D01; its steps were not opened |
| F-02 | Holds from changed-fee to committed-match; one-time has the wrong minute (T-013); submitting (T-005) |
| F-03 | Holds; refusal, email and receipt agree on 14:12 and `rcp_7d2w9k3e` |
| F-04 | Breaks in the amount (T-018); D13-REVOKE/confirm-one and /result otherwise agree with the two results |
| F-05 | Steps 1 to 4 hold. **Breaks at step 5**: no way from the decided flight to the completed trip (T-008); the branch with three changes breaks at T-014 |
| F-06 | The words about a lost answer hold. After the deadline the way to a dispute and the way to a confirmation both break (T-002, T-010) |
| F-07 | Result and delivery hold on the D01 side; the history of the receipt is thin (T-011) |
| F-10 | The first step, effect-match, holds; the later steps were not opened |
| F-13 | The pages hold: changed-nonprice, nonprice-changed and irreversible are all about the hotel. `design/flows.md` still names the flight pages one-time and new-revision for steps 1 and 4 |
| F-14 | Holds; by the inventory the comparison leads back to missing-fact, not on to new-revision as step 3 says |
| F-15 | **Breaks at steps 3 and 4** (T-019, T-008) |
| F-16 | **Breaks at step 5** (T-003); the expiry after an approval is missing (T-016) |
| F-17 | D01-HISTORY/basis and D01-APPROVE/budget-exceeded hold; the other steps were not opened |
| F-18 | The D01 steps hold, from the mismatch to the compensation; the last page has no way in (T-008). D06-COMPENSATE and D06-DISPUTE/open were not opened |
| F-26, F-27, F-32, F-33, F-36 | Only their D01 states were read. They hold, except the origin of the imported receipt (T-017) |
| K02 | **Holds**: D16-SIMULATION/ready and /draft-copied, D05-POLICY-SIM/result and its transitions, D12-CONSENT/policy-activation show version 6 in force, draft 7 by Mara Lind, 150.00 EUR, 60, 15, 10, 5 and 10 of 100, coverage 90, approval by Idris Vale. No D01 state belongs to it |
| K03 | **Holds** in D12-GRANT aligned, diverged, narrow-confirm, resolved, requested-vs-granted and delegated: read 14:10, narrowed 14:10, checked 14:11. D13-CONNECTIONS, D15 and D07 of this feature were not opened |
| K04 | **Holds** from D01-DISPUTE through D14-PACKET recipient, fields, view, export, correction, withdrawal and print: `dsp_3c8w5x`, `pkt_6r1y4b`, 213.00 against 206.00 EUR, exported 15:30, taken 16:02, corrected 16:40, stopped 16:50. **Breaks at the offline check** (T-024). incomplete-observation says it is about another booking, so it does not contradict |

#### 5. What was opened and what was not

- 389 frames: 304 of D01, 85 of other groups (print 10, email 18, export 3, D03 to D07 18, D11 to D16 36; of these six are Russian or Latvian). They were looked at on contact sheets tiled with ffmpeg from the downloaded frames. The sheets of D05, D06, D12, D14 and D16 are small; a fine fault of spacing there would escape me.
- All 229 drawn states of D01 were opened at 1280 light EN, so each of the 58 states added since `19ac4dd` at least once. The other 16 states are marked as not applicable. The 1280 sheets leave out the side navigation, and on centered pages the outer margins.
- 75 more D01 frames in other variants: 320 light RU 24, 320 light LV 17, 390 dark RU 15, 768 dark LV 10, 1920 light RU 7, 1280 dark EN 2. Of the new states about half were seen in a second variant.
- **Not opened at all for D01:** 320 light EN, 390 light EN, 390 light LV, 768 light RU. The 390 LV frame of N-001 and N-002 was judged by 320 LV or RU instead.
- **Not opened:** all other states of D08, among them the plain-text emails, the print as Letter, D08-PRINT/extremes, D08-EMAIL-RESULT/ack-pending and /extremes; D13-CONNECTIONS, D15 and D07 for K03; D11-SERVICE-ROLE and D15-ORG-AGENTS of R4; the steps of the flows F-04 to F-36 outside D01 whose frames section 4 does not name.
- The width of all 2,519 D01 frames was read from the files; none differs from its name. A label that passes the edge of its button without widening the page is found only by looking.
- Not judged: keyboard, order of focus, screen reader, zoom to 200 percent, a run without script, motion. Nothing was built, rendered or tested, and links were not followed. The inventory is not complete: `D01-EVIDENCE/offer-facts` shows "Why this flight", but no action in the inventory leads to `selection-reason`, so T-008 should be checked in the built pages.
- I am not a native editor of Russian or Latvian.

<a id="d04-d09"></a>

### Third independent audit: D04 and D09

Run 52943283717, commit `5642069`. Frame paths are relative to `run2/frames/`. Where no variant is given, the frame is `1280_light_en.png`. "By the inventory" means the target of an action was read in `design/inventory.json` of that commit; nothing was clicked.

#### 1. Verdict

D04 and D09 are clearly better: every P1 the second audit found on these screens is fixed on the page it named, and no P0 was found. They are not ready to be accepted yet, because six P1 remain: pages that hold together alone contradict the page they open, and two required ways are missing.

The three worst things:

1. The banners of the shell are untrue against the pages they open. "No agent can change anything at a service" opens "Writes are paused for 2 actions"; support "until 29 Dec 2026, 16:10" opens "until 30 Dec 2026, 13:00".
2. The home page asks for a decision on 199.00 EUR at a moment when that offer is already void and the price is 206.00 EUR.
3. The recovery of an agent has no way in for a lost installation or a lost issuer, and its new branch for two lost keys ends on pages about one key.

#### 2. Earlier findings

| ID | Was | Verdict | What the frame shows | Frame |
|---|---|---|---|---|
| A-005 | P1 | Fixed | The target is drawn and names four services | D13-CONNECTIONS/by-agent |
| A-006 | P1 | Open | Not a matter of frames: `SOURCE_MISSING` is still listed twice in the report of this run, not as a violation | run2/report/coverage.json |
| A-008 | P1 | Partly | Not a matter of frames: `focus` stands on 7 of the 247 states of these groups in the inventory, `right` on none | inventory |
| A-009 | P1 | Open | Not a matter of frames: the checks by keyboard and by screen reader still read "Not done" | design/evidence/index.md |
| A-010 | P1 | Fixed | Every end of recovery and claim has a way on | D09-RECOVERY/deadline-passed, D09-CLAIM/expired |
| A-011 | P1 | Fixed | "No answer came. It is not known whether PactLatch received this", input kept, trace ID; recovery adds "Not known: it may be revoked already" | D09-RECOVERY/not-sent, D09-IMPORT/not-sent |
| A-013 | P2 | Fixed | "Support, if this address should open" on a person's own pages, "An owner or an administrator" on those of an organization | D04-DEVICES/forbidden, D09-IMPORT/forbidden |
| A-014 | P2 | Fixed | The sentences are about the page: "Step 1 is not done yet, and it cannot be started until the connection returns" | D04-ONBOARD/offline |
| A-015 | P2 | Fixed | Loading keeps the shape of the page | D04-HOME/loading |
| A-016 | P2 | Fixed | What was asked, reason, own trace ID, one button | D09-AGENTS/error |
| A-017 | P2 | Open | Cannot be judged from frames; a run without script is needed | none |
| A-018 | P2 | Fixed | Current theme underlined | D09-AGENTS/list |
| A-019 | P2 | Fixed | One closed line for the sections | D09-AGENTS/list/390_dark_ru.png |
| A-020 | P2 | Fixed for the names at services | member-42, visitor-17, buyer-08, traveler-63 stay whole. The identifier of the agent does not, see T-007 | D04-AGENTS/active/320_light_lv.png |
| A-023 | P2 | Partly | The four services agree on home, access and recovery. Other facts disagree, see T-001 to T-003, T-010, T-016 | D04-HOME/default |
| A-026 | P2 | Fixed | One word per environment, comma in Russian and Latvian amounts | D04-HOME/default/1920_light_ru.png |
| A-027 | P2 | Fixed | House button in the language of the page | D09-IMPORT/not-sent/320_light_ru.png |
| A-069 | P1 | Fixed | "Revoke all access" stays when stale and partial, and has its reason offline | D04-AGENTS/stale, partial, offline |
| A-071 | P1 | Fixed | Every row names its environment | D09-AGENTS/list |
| A-072 | P1 | Fixed | Who does what, the code, the terminal | D09-NEW/headless-code |
| A-073 | P1 | Fixed | "Version 2.1, Not verified" beside "Domain confirmed" | D09-NEW/created |
| A-074 | P1 | Fixed | Each step says what it discloses, and the steps agree | D09-NEW/details, privacy |
| A-075 | P1 | Fixed | Ink button, focus on "Keep the key", whole at 320 | D09-RECOVERY/confirm/320_light_en.png |
| A-076 | P1 | Fixed | Code field, three attempts, withdrawal, date and time of the mail | D09-RECOVERY/pending |
| A-077 | P1 | Fixed | Names nobody | D04-RECOVERY/idp-managed |
| A-078 | P1 | Fixed | The link signs nobody in | D04-RECOVERY/link-opened, completed |
| A-079 | P1 | Fixed | The navigation is that of an organization. Which organization it is, see T-008 | D04-ONBOARD/service |
| A-082 | P1 | Fixed | "Waits for proof", "Record created, not active" | D09-IMPORT/report |
| A-083 | P2 | Fixed | One field, no provider listed | D04-SIGNIN/default |
| A-084 | P2 | Fixed | Both actions are there | D04-HOME/no-agents |
| A-085 | P2 | Fixed | Exit and terminal form | D09-CLAIM/expired |
| A-086 | P2 | Fixed | 2 of 3 attempts left; the issuer page has a way in from the start page | D09-RECOVERY/code-wrong |
| A-087 | P2 | Fixed | Own three steps, Back and Cancel, deadline | D09-NEW/connect-existing |
| A-088 | P2 | Fixed | Drawn for the administrator Mara Lind | D09-IMPORT/report |
| A-089 | P2 | Partly | Agent, environment and term are there, and the dotted ring for every ended grant follows DESIGN.md. The history still holds only finished operations whose facts match: no refused, failed or unknown one is ever seen in the list | D04-HISTORY/list |
| A-090 | P2 | Fixed | "Purpose, as the installation states it" | D09-CLAIM/review |
| Q-001 | P1 | Fixed | As A-014 | D09-AGENTS/reopen |
| Q-005 | P1 | Partly | The step to export is a true primary action, and the order on the unavailable organization is right. "Go to sign-in" is still accent after an expired or withdrawn invitation and an outline after a refused one | D04-INVITE/expired, declined |
| Q-010 | P2 | Fixed | Date and time break between the two, not before EET | D04-AGENTS/finished |
| Q-016 | P2 | Fixed | Leads give facts | D04-AGENTS/active |
| Q-019 | P2 | Partly | Recovery and ended grants carry dates. Still without one: "Saved at 14:10 EET", "Ended 14:10 EET", and the page of two lost keys gives no time at all | D04-SETTINGS/saved, D09-RECOVERY/keys-lost |
| Q-021 | P2 | Fixed | «Не для этой учётной записи» | D04-INVITE/forbidden/320_light_ru.png |
| Q-029 | P2 | Fixed here | D09 and D10 say "installation". "Instance" is left in D15-MIGRATION/plan and D01-APPROVE | D10-INSTANCES/list |
| Q-034 | P2 | Fixed | Both banners lie over a page of the shell. Their content is untrue, see T-002 and T-003 | D04-SHELL/writes-paused |
| Q-035 | P2 | Fixed | States of installations and a next step | D09-AGENTS/list |
| N-001 | P1 | Fixed | Every word and both buttons are inside the dialog, in three languages | D09-RECOVERY/confirm/320_light_en.png, 320_light_ru.png, 320_light_lv.png |
| N-002 | P1 | Fixed | "Revoked at PactLatch for good", 1 of 3 and 2 of 3 with times, "may still accept the old key", what was already sent, Linnet Air explained | D09-RECOVERY/pending, restored |
| N-003 | P1 | Fixed | Stopping access and answering the request stay | D04-AGENTS/partial, D04-HOME/partial (also 320_light_ru.png) |
| N-004 | P1 | Fixed | A separate page: ownership confirmed, key "Not proved yet"; active only after "Proved by its signature 14:16" | D09-RECOVERY/ownership-confirmed, restored |
| N-005 | P1 | Fixed | "fernhill-agents.json, 12 KB" in the control | D09-IMPORT/not-sent |
| N-006 | P1 | Fixed | "Import agents" on the list of service agents and on local mode. Two further links are misplaced, see T-012 | D15-ORG-AGENTS/list, D15-ISSUERS/local-mode |
| N-007 | P2 | Fixed | The label fits | D04-INVITE/forbidden/320_light_ru.png |
| N-008 | P2 | Fixed | "Atlas, Test" in each row | D04-HOME/default |
| N-009 | P2 | Partly | The wizard and the claim lead to an agent without access and without a wrong count. The list does not (T-025), and the dates disagree (T-010) | D10-AGENT/no-access |
| N-010 | P2 | Fixed | "no access to live" in the list, on the environment page and in the switch | D04-ORG-SELECT/list, D04-SHELL/test |
| N-011 | P2 | Fixed | One list on both pages | D09-NEW/details, privacy |
| N-012 | P2 | Partly | A route per choice, and events for the others. The start page itself has no way in, see T-004 | D09-RECOVERY/start |
| N-013 | P2 | Fixed | "Key it named when it opened" on the waiting page | D09-NEW/instance-proof |
| N-014 | P2 | Fixed | Alex owns Atlas only; Tally, Pilot and Beacon are new names | D09-AGENTS/list, D09-IMPORT/preview |
| N-015 | P2 | Partly | Fixed on devices and agents. The same fault stands on two other screens, see T-015 | D04-ORG-SELECT/offline |
| N-016 | P2 | Fixed | The action stays in place with its reason | D04-INVITE/stale, D09-CLAIM/offline |
| N-017 | P2 | Fixed | Two pages, each with its reason and time | D09-RECOVERY/unconfirmed, deadline-passed |
| N-018 | P2 | Fixed | Another cause, the domain stays confirmed | D09-IMPORT/report |
| N-019 | P2 | Fixed | "Four steps are done" | D04-ONBOARD/done |
| N-020 | P2 | Partly | The face is right now, but from 1280 up the identifier sticks to the name and is split, see T-007 | D09-AGENTS/same-name |
| N-021 | P2 | Partly | Nothing is cut any more. The line now breaks inside the code, see T-019 | D09-NEW/headless-code/320_light_en.png |
| N-022 | P2 | Fixed | The same two buttons with their consequences | D04-INVITE/reopen, D09-CLAIM/reopen |
| N-023 | P3 | Fixed | "Did not load: the recent operations"; one capital letter is left, see T-018 | D04-HOME/partial |
| N-024 | P3 | Fixed | V3HN-6PKR and K7QF-2M9X; one time for each request | D09-NEW/headless-code, connect-existing |
| N-025 | P3 | Fixed | Both fields have the line; the way back is there | D04-ORG-CREATE/invalid |
| N-026 | P3 | Open | "Did not / load" on two lines, away from its ring | D09-AGENTS/partial |
| N-027 | P3 | Partly | The mobile menu is drawn over the real history. The menu of workspaces still covers the page title at 1280 | D04-SHELL/org-menu |
| N-028 | P3 | Open | The environment chip still lies on the line of the header, in Russian and Latvian | D09-RECOVERY/start/320_light_ru.png |
| N-029 | P3 | Fixed | "Workspace" | D04-ORG-SELECT/list |
| N-030 | P3 | Open | "Atlas" in the path is still not a link; only the page of confirmed ownership has "Back to Atlas" | D09-RECOVERY/pending |
| N-031 | P3 | Open | Still "Derīgs līdz" with "5. janvārī". For a native editor | D04-INVITE/valid/320_light_lv.png |

#### 3. New findings

| ID | Priority | Screen | State | Evidence | Effect | Fix |
|---|---|---|---|---|---|---|
| D04-T-001 | P1 | D04-HOME | default, needs-decision, partial, stale, offline, reopen | D04-HOME/default: "Flight booking, Linnet Air, 199.00 EUR" waits, while the same page lists the room reserved at 14:08. D04-HOME/needs-decision: "Deadline 14:40 EET, in 30 minutes", so it is 14:10. D01-HISTORY/reopen: 14:04 agreed to 199.00, 14:06 "Raised the airport fee: revision 2, 206.00 EUR", 14:06 "Closed revision 1 as superseded". STORY.md: at 14:10 the flight waits for the decision on 206.00 | The first page of the owner asks for a sum that is no longer on offer, and hides that a consent was given and voided | On the home page: 206.00 EUR, "The price rose by 7.00 EUR after you agreed", leading to D01-APPROVE/changed-fee or new-revision. If 199.00 has to stay, set these pages at 14:02 to 14:04 and drop the 14:08 row |
| D04-T-002 | P1 | D04-SHELL | writes-paused | Banner: "Writes are paused in Fernhill Labs since 29 Dec 2026, 13:23 EET, by Idris Vale. No agent can change anything at a service." Its link opens D06-CONTROLS/paused: "Writes are paused for 2 actions", "Every other action and all reading work", paused by Elin Sato at 12:44 | The banner everyone sees says everything is stopped, while all but two actions still write. F-30 tells two stories | "Writes of book_flight and issue_equipment are paused in Test since 29 Dec 2026, 12:44 EET, by Elin Sato. Every other action works." |
| D04-T-003 | P1 | D04-SHELL | support-present | Banner: "Support can open Fernhill Labs until 29 Dec 2026, 16:10 EET. Idris Vale granted it at 14:10 EET". Its link opens D06-SUPPORT-ACCESS/active: until 30 Dec 2026, 13:00, granted by Mara Lind on 29 Dec at 13:00, masked data of Test only | The organization reads that an outsider leaves almost 21 hours before the access really ends, and "can open Fernhill Labs" is wider than what was granted | Take person, scope, start and end from the grant shown in D06 |
| D09-T-004 | P1 | D09-RECOVERY | start | By the inventory only two pages lead to `start`: the refusal in its own dialog and "Back" on its own issuer page. D10-AGENT/overview offers Passport, Installations, Versions, Connections, Public card and Transfer; D10-INSTANCES/list offers rotate, pause, revoke, restore and "Every key is lost"; D10-INSTANCES/server-revoked only "Open the history" | A person who lost one installation, or whose issuer stopped, cannot reach the page made for it. HALLMARK.md asks for both cases with a visible next step | "An installation is lost" on D10-INSTANCES/list and "Get Server back with a new key" on server-revoked, both to `start`; the issuer case also from D10-AGENT/overview |
| D09-T-005 | P1 | D09-RECOVERY | keys-lost, code-wrong, ownership-confirmed, restored | D10-INSTANCES/keys-lost: both keys removed on **30 Dec 2026, 12:00**. "Start the recovery" opens D09-RECOVERY/keys-lost: no time, no deadline date, no withdrawal, no way back. A right code leads to ownership-confirmed: "**Server** has no key yet", "Key of Server revoked 29 Dec 2026, 14:10". A wrong code leads to a page about the key of Server only. Laptop is never mentioned again. "Follow the confirmations" opens D13-REVOCATION/summary-1-of-3: "You **revoked Atlas**", a different and final act | After losing both keys the owner is told about one, a day before it happened, and may take Laptop for active. The link says that the agent being recovered was revoked for good | Own continuations that name both installations and the date of 30 Dec, or one page that takes its installations from the request. Lead the link to D10-INSTANCES/keys-lost, which already lists the confirmations. Add deadline, withdrawal and way back |
| D04-T-006 | P1 | D04-SIGNIN | returned, session-expired | D04-SIGNIN/session-expired: "Sign in again and you return to the same page", "The request of Atlas to book a flight". D08-LINK/continue: "After you sign in, you arrive at the page it points to". Both go through D04-SIGNIN to `returned`, which says "You asked for: The choice of a workspace" and has two exits, the workspaces and the invitation. Nothing leads to `session-expired` either | F-27 and F-28 cannot be walked. The return to the same decision after sign-in (rule 7 of flows.md) is promised on two pages and drawn on none | A third exit "You came from a request" to D01-APPROVE, with the "You asked for" row in general words or a state of its own; an event "The session ended" on D01-APPROVE or D04-SHELL/session-expiring |
| D09-T-007 | P2 | D09-AGENTS | list, no-connections, same-name, partial, stale, offline, reopen | At 1280 and 1920: "Atlasagt_" on one line and "7k2m9x4q" on the next. D09-AGENTS/same-name asks to "tell them apart by the identifier under each name". On phones and at 768 it is right | The one difference between two agents is glued to the name and cut in two on the main page of the group. DESIGN.md: an identifier of 20 characters or fewer is never split | Name on its own line, identifier under it, no break, column as wide as the identifier |
| D04-T-008 | P2 | D04-INVITE, D04-ONBOARD | accepted, service, agent, production, done | D04-INVITE/accepted: "You joined Fernhill Labs", Developer. "Start the first run" opens D04-ONBOARD/service in **Harbor Lane Studio**, which ends "until you, its owner, enable it". "Connect a test service" opens D05-CONNECT/method in Fernhill Labs as Tomas Reiniks; "Open the prerequisites" opens the checklist of Fernhill Labs, "All four prerequisites hold" | F-01 and F-09 change organization and person twice without a word | One organization for the first run. If Harbor Lane Studio stays for a new organization, do not lead the invited developer there |
| D04-T-009 | P2 | D04-HISTORY, D04-HOME, D04-AGENTS, D04-ONBOARD | list, filtered, default, active, finished, trial-ack | Every row of the history and of the recent operations opens D01-RESULT/committed-match, the flight for 206.00 EUR booked at 14:13, which is not in the list. "Room reserved, 299.00 EUR" has its own page, D01-RESULT/hotel-match. Every ended grant opens "You revoked this grant" at Linnet Air, a grant this very page counts as in force. After the trial, receipt `rcp_2h7m4c` for a draft reply opens `rcp_4m7t1q9z` for the flight | Whoever checks a row reads another operation, another sum or a revocation that did not happen | A target per row where a page exists; no link where none does. A receipt of the trial, or no link |
| D09-T-010 | P2 | D09-NEW, D09-CLAIM | instance-proof, owner-confirm, created, repeated, review | D09-NEW/instance-proof waits until 29 Dec 2026, 14:20; D09-NEW/repeated registers `agt_7k2m9x4q` on 29 Dec 2026, 14:10. D10-AGENT/overview: the same agent "Registered 3 Nov 2026". D11-CONNECT/discovered: read 3 Nov, 14:02. D11-REGISTER/registered: 3 Nov, 14:11 | In J01, R1 and H1 the agent joins a forum eight weeks before it exists | Date the wizard and the claim 3 Nov 2026, before 14:02 |
| D09-T-011 | P2 | D09-RECOVERY | ownership-confirmed | "Run this command on it", but the only command stands under "In a terminal (example output)" with its result already printed and "Exit code 0, the signature was sent". No copy control, while D09-NEW/headless-code has one. "Command valid until 14:29", and no way on if it passes | The page instructs and reports at the same time; the code cannot be copied as elsewhere | The command first, with "Copy the command"; the output below as "What Server prints"; an event for the passed term with a new command |
| D09-T-012 | P2 | D04-AGENTS, D09-AGENTS | active, empty, reopen, first-run | "Import for an organization" on Alex Morgan's own access page and on the empty registry. The target is for owners and administrators of Fernhill Labs; Alex is a developer there, and the empty registry belongs to a person who may have no organization | The link leads its reader to "Not available". On the access page it has nothing to do with grants | Remove both; the way from service agents and from local mode is enough |
| D09-T-013 | P2 | D09-IMPORT | report, running | The report: "2 records created", Tally and Pilot, in Live. "Open service agents" shows D15-ORG-AGENTS/list: "Three agents", Courier, Ledger, Scout, under Test. "Retry 1 row" opens `running`: "2 of 4 rows finished", Pilot "Running" again, although "A finished row is never run again" | The result of the import cannot be found, and the retry contradicts the report | A state of the list with the two records waiting for proof, or their own links in the report; a retry with three rows finished and one running |
| D09-T-014 | P2 | D09-RECOVERY | issuer-gone | Paper Lantern: "No local procedure", "Cannot be moved". "Plan the move" opens D15-MIGRATION/plan: Paper Lantern "Not asked yet", will check "Both issuers, then its own rules". Issuer-gone also says that pactlatch.example stopped, so nobody can check both | The owner cannot tell whether the shop can be moved, and the plan is that of a move between two working issuers | One answer for Paper Lantern in both; in the plan, say what is checked when the old issuer does not answer |
| D04-T-015 | P2 | D04-ORG-SELECT, D04-AGENTS | offline, stale | D04-ORG-SELECT/offline: "A workspace cannot be opened without a connection" above two live links. Stale: "Refresh before you open one", links live. D04-AGENTS/stale: "Refresh before you open a grant", four live links | The page forbids an action and offers it. The same screens in D09 and D04-DEVICES do it right | The name without a link, the reason under it, as in D04-DEVICES/offline |
| D04-T-016 | P2 | D04-INVITE | valid, not-sent, stale, offline, reopen | "Invited by Idris Vale, administrator", also in D08-EMAIL-ACCESS/invite. D04-SHELL/test-owner and live: Idris Vale, "Your role: Owner"; the administrator is Mara Lind | One person has two roles in one group | "Idris Vale, owner", in the email too |
| D04-T-017 | P2 | D04-SHELL | test, org-menu, stale, offline, reopen | Row "Live environment": "No access an owner or an administrator gives it", one size, one colour, no mark between the two. Russian: «Доступа нет его выдаёт владелец или администратор» (org-menu/320_light_ru.png). The same join in D13-REVOCATION/overdue: "Not reachable the notice was not delivered" | A statement about access reads as one broken sentence | Put the note on its own line, or after a comma or a colon |
| D09-T-025 | P2 | D09-AGENTS | no-connections, same-name | "Atlas has no authority yet", 0 connections. By the inventory its name opens D10-AGENT/overview: "connected to four services", two installations. The second Atlas of `same-name` (Desktop, Live, 0 connections) opens the same page of the first. The page that fits, D10-AGENT/no-access, is reached only from the wizard and the claim | The agent without connections turns into one with four, and H2 cannot be walked: "Link to Hotel Linden" stands on no-access only | Lead no-connections to D10-AGENT/no-access; give the second Atlas no link, or a page of its own |
| D09-T-018 | P3 | D09-AGENTS, D09-IMPORT | partial | "Did not / load" broken in a narrow column; D09-IMPORT: "Did not load: **T**he publisher checks", and its marks are accent with a centre where every other page has a dashed muted ring | Untidy, and one state in two forms | Keep the words together; small letter; the dashed ring |
| D09-T-019 | P3 | D09-NEW, D09-RECOVERY | headless-code, ownership-confirmed | At 320 and 390 the terminal wraps inside the code: "--code V3HN-" / "6PKR"; at 390 in Russian "SHA256:e52c…" / "90d1" | A code read from the page looks like two. DESIGN.md says a code block scrolls and never wraps | Follow DESIGN.md, or let it wrap at spaces only and change the rule there |
| D04-T-020 | P3 | D04-SHELL | stale, offline | "Switch environment, Refresh first" for a developer; after the refresh it says "Your role has no access to live" | A promise that is not kept | Keep the reason of the role |
| D04-T-021 | P3 | D04-ONBOARD | trial, trial-ack-pending | "then delivered to your event recipient". No step of the five adds a recipient; step 5 names it as needed first | The person waits for an acknowledgment from something never set up | Name the test recipient PactLatch provides, or add it to step 1 |
| D04-T-022 | P3 | D04-RECOVERY | completed | Laptop signed in 14:10; "Review the devices" shows Laptop signed in 13:23. No way to the restored workspace itself | A small break after a sensitive step | One time; "Open my workspace" as the second action |
| D04-T-023 | P3 | D04-INVITE | valid | D08-EMAIL-ACCESS/invite: "You accept or decline there after you sign in". On the page only accepting signs in; "Refuse" is one press | The email promises another order | "You accept after you sign in; you can refuse without it" |
| D04-T-024 | P3 | D04-INVITE | expired, revoked | One accent button "Go to sign-in" on a page whose real next step is to ask the inviter; neither page names who invited or until when it was valid | The way offered does not help the person who came | An outline, as on the refused invitation; the organization can stay unnamed |

How the pages look: they follow the locked system and do not look generated. The home page is the densest (three tables, 3160 px at 320 in Russian) but has one clear action first. The pages with only one sentence and one button (sign-in not finished, invitation expired) are bare, and that suits them.

#### 4. Journeys and handoff paths

Every step of J01, R1, H1, H2 and H5 was opened. For the flows below only the steps named in this report.

| Path | Result |
|---|---|
| journey:J01 | The names hold: Atlas, member-42, fernhill.example, version 2.1 not verified; proof of the key and proof of ownership stay apart; `created` now joins D10-AGENT/no-access by its own link. **Breaks in the clock** at D09-NEW/created (29 Dec) to D11-CONNECT/discovered and D11-REGISTER/registered (3 Nov), T-010. Smaller, outside my groups: the forum's own page says registered 3 Nov at 10:20, D11 says 14:11; the block is at 14:11 in D07 and 14:10 in D13 |
| journey:R1 | As J01: the same break between D09 and D11 |
| handoff:H1 | As J01: the same break. `created` does not lead to the passport in one step; it goes through D10-AGENT |
| handoff:H2 | **Breaks at the first pair.** D04-HOME/empty opens D09-AGENTS/no-connections, whose agent opens D10-AGENT/overview with four services; "Link to Hotel Linden" stands on D10-AGENT/no-access, which this way never reaches (T-025). From D11-LINK/handoff-hotel on it holds: 299.00 EUR, limit 300.00, visitor-17, approved 14:08, read 14:09, `op_6j3t9p2v`, `rcp_8k2f5w7d` hold to the last step. The grant is asked for on 29 Dec (D12-CONSENT/hotel-limits), while D13-CONNECTIONS/by-agent dates the consent 12 Dec: for the owners of D12 and D13 |
| handoff:H5 | Joined now: local mode has "Import agents", and Courier is skipped as already existing and then shown with its project grant in Live. **Two weak steps:** local mode is Idris Vale in Test with the mode off, the import is Mara Lind in Live; and the created agents are missing from the list (T-013) |
| F-01 | Breaks at D04-ONBOARD/service to D05-CONNECT/method: another organization and person (T-008); the receipt of the trial is the wrong one (T-009) |
| F-09 | Holds to D04-INVITE/accepted and D04-ORG-SELECT/list. Breaks at the first run (T-008) |
| F-04, first step | Holds: D04-AGENTS/active to the grant and to "Revoke all access" |
| F-22 | The switch asks first and names what is not carried over: holds on the D04 side |
| F-24 | D04-ORG-SELECT/unavailable says only what is known. By the inventory nothing leads to it |
| F-25 | Breaks at D04-SHELL/support-present (T-003) |
| F-27, F-28 | Break at D04-SIGNIN/returned (T-006) |
| F-30 | Breaks at D04-SHELL/writes-paused (T-002) |
| K01 to K05 | HALLMARK.md routes none of the five through D04 or D09. K01 touches D09-RECOVERY by its content: the counts per site hold for one key and break for both (T-005) |

By the inventory these states have no way in from any page: D04-SIGNIN/session-expired and state-invalid, D04-ORG-SELECT/unavailable, D04-ORG-CREATE/invalid, D04-SHELL/nav-mobile, session-expiring, writes-paused and support-present, D04-HOME/needs-decision, D04-AGENTS/filtered-empty, D04-HISTORY/filtered-empty, D09-AGENTS/same-name, D09-NEW/two-devices, D09-CLAIM/quota, D09-IMPORT/invalid. Most are events of the system; only `session-expired` is counted above as a missing transition.

#### 5. What was opened and what was not

- 339 frames: 279 of D04 and D09, 60 of other groups. Most were looked at on contact sheets tiled with ffmpeg from the downloaded frames; no page was rendered. The 1280 sheets leave out the side navigation, and on centred pages the left edge.
- States: 209 of the 221 of D04 and D09 that have frames. The four states added since `19ac4dd` (D04-SHELL/test-owner, D09-RECOVERY/keys-lost, ownership-confirmed, deadline-passed) were all opened, each in at least two variants.
- **Not opened:** D04-AGENTS/error, D04-DEVICES/error and loading, D04-HISTORY/error, D04-INVITE/loading, D04-ONBOARD/error, D04-ORG-CREATE/error and loading, D04-ORG-SELECT/loading, D04-RECOVERY/error and loading, D04-SETTINGS/error.
- Variants were sampled: 1280 light EN for nearly all states; 320 light RU, 320 light EN, 320 light LV, 390 dark RU, 390 light LV, 768 dark LV and 1920 light RU for a part. Not opened at all for these groups: 1280 dark EN, 390 light EN, 768 light RU.
- Not judged: keyboard, order of focus, screen reader, zoom to 200 percent, a run without script, motion.
- Links were not followed; every statement about where an action leads comes from the inventory and the page sources of the commit.
- I am not a native editor of Russian or Latvian.

<a id="d05"></a>

### D05 organization console: third audit

Commit `5642069`, CI run 52943283717. Independent reviewer. Russian and Latvian were read, but I am not a native editor.

#### 1. Verdict

D05 has answered most of the second audit, and I could prove no P0, but it is not ready for handoff: five new P1 findings stand, and four earlier P1 are only partly answered (A-011, A-079, N-017, and N-011, whose rest is T-001). All five are contradictions or missing facts in the content; the layout holds at every width opened.

The three worst things:

1. After a policy is published or rolled back, the publication history does not have it (T-001).
2. Tomas Reiniks loses his access at 13:23 and revokes a key and publishes a manifest at 14:10 (T-002).
3. The gravest acts (Live, write, manifest, approval and rollback of a policy) still have no page for the case that no answer came (A-011).

How it looks: calm and consistent in both themes, and the dialogs are its best part. The names glued to identifiers (T-007) make the main lists look unfinished. The role matrix is dense on a phone. The pages of the standard states are plain but not empty.

#### 2. Earlier findings

Priorities are those of the second audit unless a cell says otherwise. Frames are `screen/state/variant`.

| ID | Verdict | What the frame shows | Frame |
|---|---|---|---|
| A-004 | Fixed | AUDIT/partial now prints "Did not load" too. | `D05-AUDIT/partial/1280_light_en` |
| A-005 | Partly | The settings of Fernhill Labs open now. The report behind a service is still of another product (N-017), and J10 changes organization (T-005). | `D05-SERVICES/compatibility/1280_light_en` |
| A-006 | Cannot tell from frames | Run record, inventory record, keyboard or script: not visible in a picture. | `none` |
| A-008 | Cannot tell from frames | Run record, inventory record, keyboard or script: not visible in a picture. | `none` |
| A-009 | Cannot tell from frames | Run record, inventory record, keyboard or script: not visible in a picture. | `none` |
| A-017 | Cannot tell from frames | Run record, inventory record, keyboard or script: not visible in a picture. | `none` |
| A-010 | Fixed | Every state opened has a way out. | `D05-CONFIG-TRANSFER/secrets-set/320_light_ru` |
| A-011 | Partly (P1 stays) | Saves, creations, one publication request and revoke, rotate and invite now have "No answer came". The gravest acts do not: switching Live on and off, write on and off, publishing and rolling back a manifest, approving, declining and rolling back a policy, changing a role, removing a member, suspending or resuming an application, planning or cancelling a key rotation, applying an import, editing, removing or resuming a recipient. Their dialogs lead only to success or back. | `D05-PRODUCTION/disable-confirm/390_dark_ru` |
| A-012 | Partly | 32 rights and an object filter. `appeals.decide`, `registrations.moderate` and `support.handle` were not seen; I read the matrix in full only at 1280. | `D05-ROLES/matrix/1280_light_en` |
| A-013 | Fixed | The owner or an administrator is named. | `D05-MEMBERS/forbidden/1280_light_en` |
| A-014 | Partly | Every stale and reopen has its own sentence now. Offline is still one sentence everywhere. | `D05-SIGNING-KEYS/offline/1280_light_en` |
| A-015 | Partly | Shapes differ by screen. The strip, the stepper and the page buttons still have no reserved place, so the page moves when it loads. | `D05-TEST/loading/1280_light_en` |
| A-016 | Fixed | Own request, trace ID, "Retry". | `D05-MAP/error/1280_light_en` |
| A-018 | Fixed | Holds in both themes. | `D05-MANIFEST/versions/1280_dark_en` |
| A-019 | Fixed | The sections stay closed at 320 and 390. | `D05-QUOTAS/exceeded/320_light_ru` |
| A-020 | Worse | `evt_ / 3n9q1r` splits at 768 and 1280, `cred_test_ / ci_41` at 1280 and 1920, `app_stock_ / check` and `cred_test_ / dev_03` at 1280. At 320 `operations.read_s / ensitive` still breaks inside a word. | `D05-SUBSCRIPTIONS/list-added/768_dark_lv` |
| A-022 | Fixed | Two named columns. | `D05-POLICY-EDIT/compare/1920_light_ru` |
| A-023 | Partly | Write, manifest and recipients agree now. New breaks: T-002, T-004, T-008 to T-010. | `D05-AUDIT/list/1280_light_en` |
| A-025 | Fixed | «Получена». | `D05-TEST/passed-ack/320_light_ru` |
| A-026 | Partly | «Согласующий» решает, «одобрить» as the act, «согласует человек» in the history. Not a native editor. | `D05-POLICIES/history/1920_light_ru` |
| A-066 | Fixed | Both changed rows open. | `D05-POLICY-SIM/result/320_light_ru` |
| A-079 | Partly (P1 stays) | The button "Your personal workspace" still opens the home of Alex Morgan while Tomas Reiniks is signed in. | `D05-SERVICES/list/1280_light_en` |
| A-091 | Fixed | Fixed as asked. | `D05-POLICY-PUBLISH/rollback-confirm/390_dark_ru` |
| A-092 | Fixed | Fixed as asked. | `D05-AUDIT/filtered/320_light_ru` |
| A-093 | Fixed | Fixed as asked. | `D05-CONFIG-TRANSFER/exported/1280_light_en` |
| A-094 | Fixed | Fixed as asked. | `D05-CONFIG-TRANSFER/secrets-required/320_light_ru` |
| A-095 | Fixed | Fixed as asked. | `D05-CREDENTIALS/rotated/1280_light_en` |
| A-096 | Fixed | Fixed as asked. | `D05-MEMBERS/invite/1280_light_en` |
| A-097 | Fixed | Fixed as asked. | `D05-ROLES/matrix/1280_light_en` |
| A-098 | Fixed | Fixed as asked. | `D05-CONFIG-TRANSFER/apply-confirm/390_dark_ru` |
| A-099 | Fixed | Fixed as asked. | `D05-SIGNING-KEYS/rotation-cancel/390_dark_ru` |
| A-100 | Partly | A period and "Go to page" exist. A person still cannot type an own range. | `D05-AUDIT/list/1920_light_ru` |
| A-102 | Fixed | Holds on the list itself. The result pages lose the actions, see T-006. | `D05-CREDENTIALS/list/1280_light_en` |
| A-103 | Fixed | Answers can be mapped and changed. | `D05-MAP/errors-saved/320_light_lv` |
| A-104 | Fixed | Whole at 320 in Russian and English. | `D05-QUOTAS/exceeded/320_light_ru` |
| A-105 | Fixed | The result is drawn. | `D05-PRODUCTION/live-off/320_light_lv` |
| A-108 | Fixed | Fixed as asked. | `D05-AUDIT/reason/320_light_ru, D05-CREDENTIALS/live-locked/1280_light_en, D05-SIGNING-KEYS/kms-unavailable/1280_light_en` |
| A-109 | Fixed | Fixed as asked. | `D05-AUDIT/reason/320_light_ru, D05-CREDENTIALS/live-locked/1280_light_en, D05-SIGNING-KEYS/kms-unavailable/1280_light_en` |
| A-110 | Fixed | Fixed as asked. | `D05-AUDIT/reason/320_light_ru, D05-CREDENTIALS/live-locked/1280_light_en, D05-SIGNING-KEYS/kms-unavailable/1280_light_en` |
| Q-001 | Partly | The words are now per screen, the page still differs by one notice. Acceptable for the standard states. | `D05-NOTIFY/reopen/1280_light_en` |
| Q-005 | Partly | "Back" on forbidden is an outline button. The main button still stands under the lead on one state and under the table on another. | `D05-AUDIT/reopen/1280_light_en` |
| Q-006 | Partly | "On" is the accent ring on both screens now. The dotted ring still stands for draft, replaced, revoked, denied, sent, accepted and unknown. | `D05-SUBSCRIPTIONS/list-added/768_dark_lv` |
| Q-007 | Fixed | Fixed as asked. | `D05-MEMBERS/role-confirm/390_dark_ru` |
| Q-008 | Partly | A sentence on TEST/last-unit now. MANIFEST/draft and CONFIG-TRANSFER/import-review still break one fact over several lines. | `D05-CONFIG-TRANSFER/import-review/1280_light_en` |
| Q-010 | Partly | Unchanged values still float between two columns. | `D05-POLICY-EDIT/compare/1920_light_ru` |
| Q-012 | Open | No list can be sorted. One service of three, one role of seven and two actions of four open; no version of a policy opens. | `D05-SERVICES/list/1920_light_ru` |
| Q-013 | Partly | "Clear filters" shows only with a filter set. Crumbs still repeat the section. | `D05-AUDIT/filtered/320_light_ru` |
| Q-019 | Partly | Dates and zones nearly everywhere. "29 Dec, 13:47" is left on AUDIT, last sign-ins have a bare hour. | `D05-AUDIT/denied-attempts/1280_light_en` |
| Q-020 | Partly | "Cabinet" and "letter" are gone from the English pages opened. Some stiff phrases remain. | `D05-ROLES/same-decision/320_light_en` |
| Q-021 | Partly | «Загрузить» and «Запрошено» on one list. Not a native editor. | `D05-CONFIG-TRANSFER/exported/1280_light_en` |
| Q-022 | Fixed | The phone dialog has four edges. | `D05-MANIFEST/rollback/320_light_ru` |
| Q-028 | Partly | The stepper is back on all states opened except loading. The main button has two positions (N-035). | `D05-MANIFEST/reopen/1280_light_en` |
| N-001 | Fixed | All eight say "No answer came", claim no outcome, give a trace ID. | `D05-CREDENTIALS/revoke-not-sent/390_dark_ru` |
| N-002 | Fixed | All 3,773 frames of the group have exactly the nominal width, and labels wrap. | `D05-QUOTAS/exceeded/320_light_ru, D05-QUOTAS/near-limit/320_light_en, D05-AUDIT/reason/320_light_en, D05-AUDIT/reopen/320_light_lv, D05-MEMBERS/directory-managed/320_light_ru, D05-POLICY-SIM/result/320_light_ru` |
| N-003 | Fixed | Fixed as asked. | `D05-TEST/failed-contract/390_dark_ru` |
| N-004 | Fixed | Write and contract tests are in the dialog. | `D05-MANIFEST/rollback/320_light_ru` |
| N-005 | Fixed | Fixed as asked. | `D16-SIMULATION/ready/1280_light_en` |
| N-006 | Fixed | Fixed as asked. | `D12-CONSENT/policy-activation/1280_light_en` |
| N-007 | Partly (now P2) | The result page is right: "in force everywhere in Test by 14:25 EET. Until then a service that has not read it yet may still decide by version 6". The pages before it still say "Effective: At once, when the second person approves", and the rollback says nothing of the 15 minutes. | `D05-POLICY-PUBLISH/published/320_light_ru, D05-POLICY-PUBLISH/reopen/1280_light_en` |
| N-008 | Fixed | The file name stays beside the control. | `D05-IMPORT/upload-failed/768_dark_lv` |
| N-009 | Fixed | Fixed as asked. | `D05-CONFIG-TRANSFER/members-waiting/390_dark_ru, D05-MEMBERS/role-confirm/390_dark_ru` |
| N-010 | Fixed | Fixed as asked. | `D05-CONFIG-TRANSFER/members-waiting/390_dark_ru, D05-MEMBERS/role-confirm/390_dark_ru` |
| N-011 | Partly (P1 stays) | Credentials and members end on a list that shows the change. Policies and recipients do not: T-001. | `D05-CREDENTIALS/list-rotated/320_light_ru` |
| N-012 | Fixed | Fixed as asked. | `D05-PRODUCTION/live-off/320_light_lv` |
| N-013 | Fixed | Fixed as asked. | `D05-MEMBERS/stale/1280_light_en` |
| N-014 | Fixed | Fixed as asked. | `D05-MEMBERS/role-edit/320_light_lv` |
| N-015 | Fixed | Fixed as asked. | `D05-ROLES/matrix/1280_light_en` |
| N-016 | Fixed | Fixed as asked. | `D05-SERVICES/admission/1280_light_en` |
| N-017 | Partly (P1 stays) | The two services without a report say so. The one link, on Hotel Linden, still opens "Example CMS 6.7, plugin 2.1.0". | `D05-SERVICES/compatibility/320_light_lv, D03-COMPATIBILITY/detail/1280_light_en` |
| N-018 | Fixed | Fixed as asked. | `D05-PRODUCTION/blocked/390_dark_ru, D05-WRITE/disabled/320_light_ru, D05-WRITE/loading/1280_light_en, D05-MAP/file/1280_light_en, D05-TEST/readback-mismatch/1280_light_en, D05-MAP/diff/1280_light_en, D05-AGENT-APPS/connect/1280_light_en` |
| N-019 | Fixed | Fixed as asked. | `D05-PRODUCTION/blocked/390_dark_ru, D05-WRITE/disabled/320_light_ru, D05-WRITE/loading/1280_light_en, D05-MAP/file/1280_light_en, D05-TEST/readback-mismatch/1280_light_en, D05-MAP/diff/1280_light_en, D05-AGENT-APPS/connect/1280_light_en` |
| N-020 | Fixed | Fixed as asked. | `D05-PRODUCTION/blocked/390_dark_ru, D05-WRITE/disabled/320_light_ru, D05-WRITE/loading/1280_light_en, D05-MAP/file/1280_light_en, D05-TEST/readback-mismatch/1280_light_en, D05-MAP/diff/1280_light_en, D05-AGENT-APPS/connect/1280_light_en` |
| N-021 | Fixed | Fixed as asked. | `D05-PRODUCTION/blocked/390_dark_ru, D05-WRITE/disabled/320_light_ru, D05-WRITE/loading/1280_light_en, D05-MAP/file/1280_light_en, D05-TEST/readback-mismatch/1280_light_en, D05-MAP/diff/1280_light_en, D05-AGENT-APPS/connect/1280_light_en` |
| N-022 | Fixed | Fixed as asked. | `D05-PRODUCTION/blocked/390_dark_ru, D05-WRITE/disabled/320_light_ru, D05-WRITE/loading/1280_light_en, D05-MAP/file/1280_light_en, D05-TEST/readback-mismatch/1280_light_en, D05-MAP/diff/1280_light_en, D05-AGENT-APPS/connect/1280_light_en` |
| N-023 | Fixed | Fixed as asked. | `D05-PRODUCTION/blocked/390_dark_ru, D05-WRITE/disabled/320_light_ru, D05-WRITE/loading/1280_light_en, D05-MAP/file/1280_light_en, D05-TEST/readback-mismatch/1280_light_en, D05-MAP/diff/1280_light_en, D05-AGENT-APPS/connect/1280_light_en` |
| N-024 | Fixed | Fixed as asked. | `D05-PRODUCTION/blocked/390_dark_ru, D05-WRITE/disabled/320_light_ru, D05-WRITE/loading/1280_light_en, D05-MAP/file/1280_light_en, D05-TEST/readback-mismatch/1280_light_en, D05-MAP/diff/1280_light_en, D05-AGENT-APPS/connect/1280_light_en` |
| N-025 | Fixed | Fixed as asked. | `D05-PRODUCTION/blocked/390_dark_ru, D05-WRITE/disabled/320_light_ru, D05-WRITE/loading/1280_light_en, D05-MAP/file/1280_light_en, D05-TEST/readback-mismatch/1280_light_en, D05-MAP/diff/1280_light_en, D05-AGENT-APPS/connect/1280_light_en` |
| N-026 | Partly | Suspend, edit and remove are drawn. "Pause" of a recipient is a choice with no result, and Atlas service does not open. | `D05-SUBSCRIPTIONS/edit/320_light_ru` |
| N-027 | Fixed | Fixed as asked. | `D05-MANIFEST/versions/1280_dark_en, D05-POLICY-SIM/result/320_light_ru` |
| N-028 | Fixed | Fixed as asked. | `D05-MANIFEST/versions/1280_dark_en, D05-POLICY-SIM/result/320_light_ru` |
| N-029 | Fixed | Fixed as asked. | `D05-MANIFEST/versions/1280_dark_en, D05-POLICY-SIM/result/320_light_ru` |
| N-030 | Fixed | The rule is in the form and the comparison; the notice and the stepper are back. | `D05-POLICY-EDIT/editing/320_light_ru, D05-POLICY-SIM/offline/1280_light_en` |
| N-031 | Fixed | The rule is in the form and the comparison; the notice and the stepper are back. | `D05-POLICY-EDIT/editing/320_light_ru, D05-POLICY-SIM/offline/1280_light_en` |
| N-032 | Partly | "Test agent, not real", and the other fields still read "Masked" on a made-up sample. | `D05-POLICY-SIM/transition-review/768_dark_lv` |
| N-033 | Fixed | Point and comma both work. | `D05-POLICY-EDIT/editing/320_light_ru` |
| N-034 | Partly | MAP/auth is whole. The first select of the policy is still cut: «Разрешено по поручению в его». | `D05-POLICY-EDIT/editing/320_light_ru` |
| N-035 | Partly | Partial still drops the page buttons though "the rest of this page is current"; reopen moves them under the table. | `D05-SERVICES/partial/1280_light_en, D05-AUDIT/reopen/1280_light_en` |
| N-036 | Fixed | Fixed as asked. | `D05-POLICY-PUBLISH/decline-reason/390_dark_ru, D05-SIGNING-KEYS/rotation-plan/390_dark_ru` |
| N-037 | Fixed | Fixed as asked. | `D05-POLICY-PUBLISH/decline-reason/390_dark_ru, D05-SIGNING-KEYS/rotation-plan/390_dark_ru` |
| N-038 | Partly | The advice fits the page now. "This is 47 minutes old" still stands over "Checked 29 Dec 2026, 14:09 EET". | `D05-SIGNING-KEYS/stale/1280_light_en` |
| N-039 | Fixed | Fixed as asked. | `D05-CONFIG-TRANSFER/secrets-set/320_light_ru` |
| N-040 | Fixed | Fixed as asked. | `D05-CONFIG-TRANSFER/secrets-set/320_light_ru` |
| N-041 | Fixed | Fixed as asked. | `D05-CONFIG-TRANSFER/secrets-set/320_light_ru` |
| N-042 | Fixed | Fixed as asked. | `D05-SUBSCRIPTIONS/list-added/768_dark_lv` |
| N-043 | Fixed | Fixed as asked. | `D05-SUBSCRIPTIONS/list-added/768_dark_lv` |
| N-044 | Fixed | Fixed as asked. | `D05-SUBSCRIPTIONS/list-added/768_dark_lv` |
| N-045 | Partly | NOTIFY is right. SUBSCRIPTIONS/edit now has the same fault (T-012). | `D05-NOTIFY/rules-saved/1920_light_ru` |
| N-046 | Fixed | Fixed as asked. | `D05-SUBSCRIPTIONS/isolated/320_light_lv, D05-NOTIFY/status-failed/390_dark_ru, D05-WRITE/confirm/320_light_ru` |
| N-047 | Fixed | Fixed as asked. | `D05-SUBSCRIPTIONS/isolated/320_light_lv, D05-NOTIFY/status-failed/390_dark_ru, D05-WRITE/confirm/320_light_ru` |
| N-048 | Fixed | Fixed as asked. | `D05-SUBSCRIPTIONS/isolated/320_light_lv, D05-NOTIFY/status-failed/390_dark_ru, D05-WRITE/confirm/320_light_ru` |
| N-049 | Open | "Demonstration data: every number here is made up and measures nothing" is on most screens, "Simulation. What the system does next" on several. | `D05-NOTIFY/rules-saved/1920_light_ru` |
| N-050 | Partly | Next steps and times are there. Order of the running tests is still odd (T-021). | `D05-TEST/running/1280_light_en` |
| N-051 | Fixed | Fixed as asked. | `D05-SIGNING-KEYS/archived/1280_light_en, D05-POLICY-SIM/failed/1280_light_en` |
| N-052 | Fixed | Fixed as asked. | `D05-SIGNING-KEYS/archived/1280_light_en, D05-POLICY-SIM/failed/1280_light_en` |
| N-053 | Partly | `services.enable_write` and `issue_equipment` are in the body face in the dialog. | `D05-WRITE/confirm/320_light_ru` |
| N-054 | Partly | The headings are right; the name of a member falls out of its column at 320. | `D05-AUDIT/list/320_light_en` |
| N-055 | Fixed | Fixed as asked. | `D05-CONFIG-TRANSFER/import-review/1280_light_en` |
| N-056 | Partly | The states have one name each. Ops hook and Receipt archive still share one test event. | `D05-SUBSCRIPTIONS/test-ok/1280_light_en` |
| N-057 | Fixed | Fixed as asked. | `D05-WRITE/ready/320_light_lv, D05-SERVICES/partial/1280_light_en, D05-SERVICES/health-limited/1280_light_en, D05-CONNECT/stale/1280_light_en, D05-MEMBERS/list/1280_light_en` |
| N-058 | Fixed | Fixed as asked. | `D05-WRITE/ready/320_light_lv, D05-SERVICES/partial/1280_light_en, D05-SERVICES/health-limited/1280_light_en, D05-CONNECT/stale/1280_light_en, D05-MEMBERS/list/1280_light_en` |
| N-059 | Fixed | Fixed as asked. | `D05-WRITE/ready/320_light_lv, D05-SERVICES/partial/1280_light_en, D05-SERVICES/health-limited/1280_light_en, D05-CONNECT/stale/1280_light_en, D05-MEMBERS/list/1280_light_en` |
| N-060 | Fixed | Fixed as asked. | `D05-WRITE/ready/320_light_lv, D05-SERVICES/partial/1280_light_en, D05-SERVICES/health-limited/1280_light_en, D05-CONNECT/stale/1280_light_en, D05-MEMBERS/list/1280_light_en` |
| N-061 | Fixed | Fixed as asked. | `D05-WRITE/ready/320_light_lv, D05-SERVICES/partial/1280_light_en, D05-SERVICES/health-limited/1280_light_en, D05-CONNECT/stale/1280_light_en, D05-MEMBERS/list/1280_light_en` |
| N-062 | Fixed | Fixed as asked. | `D05-WRITE/ready/320_light_lv, D05-SERVICES/partial/1280_light_en, D05-SERVICES/health-limited/1280_light_en, D05-CONNECT/stale/1280_light_en, D05-MEMBERS/list/1280_light_en` |
| N-063 | Fixed | Fixed as asked. | `D05-WRITE/ready/320_light_lv, D05-SERVICES/partial/1280_light_en, D05-SERVICES/health-limited/1280_light_en, D05-CONNECT/stale/1280_light_en, D05-MEMBERS/list/1280_light_en` |
| N-064 | Fixed | Fixed as asked. | `D05-WRITE/ready/320_light_lv, D05-SERVICES/partial/1280_light_en, D05-SERVICES/health-limited/1280_light_en, D05-CONNECT/stale/1280_light_en, D05-MEMBERS/list/1280_light_en` |
| N-065 | Fixed | The secret is whole at 320 and the expiry is in the list. | `D05-CREDENTIALS/reveal-once/320_light_ru, D05-CREDENTIALS/list/320_light_lv` |
| N-066 | Partly | An object filter exists. The matrix is still about 10,400 px at 320 in Russian. | `D05-ROLES/matrix/320_light_ru` |
| N-067 | Fixed | Fixed as asked. | `D05-MEMBERS/last-owner/1280_light_en` |
| N-068 | Fixed | Identifiers are in mono in the lists. | `D05-AGENT-APPS/list/1280_dark_en` |

#### 3. New findings

| ID | Priority | Screen (D05-) | State | Evidence | Effect | Fix |
|---|---|---|---|---|---|---|
| D05-T-001 | P1 | POLICY-PUBLISH, POLICIES, SUBSCRIPTIONS | published, rolled-back; history; resumed, changed; list | `D05-POLICY-PUBLISH/published/1280_dark_en`: "Version 7 is published", button "Publication history". It opens `D05-POLICIES/history/1280_dark_en`: "6 publications in Test, newest first", newest "Version 6". After the rollback to version 8 the same page opens. `D05-SUBSCRIPTIONS/resumed` leads to a list where ERP is "Isolated"; `D05-SUBSCRIPTIONS/changed/320_light_ru` (incidents added) leads to a list with "Receipts, revocations". | The proof of a finished act denies it. The owner cannot tell which policy decides. | Draw the history after publication and after rollback (versions 7 and 8, author, second person, time), and the list after resume and after edit. |
| D05-T-002 | P1 | MEMBERS, AUDIT, CREDENTIALS, SERVICES, AGENT-APPS, MAP, TEST, MANIFEST, CONFIG-TRANSFER | list, deactivated; revoked and most normal states | `D05-AUDIT/list/1920_light_ru` and `D05-MEMBERS/directory-managed/320_light_en`: Tomas Reiniks deactivated at 13:23, "His sessions ended and his role is not in force". `D05-CREDENTIALS/revoked/320_light_en`: "stopped working on 29 Dec 2026, 14:10 EET, revoked by Tomas Reiniks". `D05-MANIFEST/rolled-back/768_dark_lv`: version 5 by Tomas Reiniks, 14:10. He is signed in on eight screens and is a plain developer on `D05-MEMBERS/list`. | The console shows a person without access changing keys, manifests and applications 47 minutes after his access ended. This is the exact promise the product makes. | Give the 14:10 acts to another developer, or move them before 13:23, and show him as deactivated in the list. |
| D05-T-003 | P1 | MEMBERS | remove-confirm, removed | `D05-MEMBERS/remove-confirm/320_light_ru` and `1280_dark_en`: sessions, role, decisions, "Connected services: Keep working". Nothing on the agent Courier, whose curator he is, and nothing on the credentials he made. `D05-MEMBERS/deactivated` says that Courier loses its curator and that writing and booking stop. | The administrator confirms without the largest consequence of the act. | A row on the agents left without a curator, with a link to the handover, and a row on his credentials; the same facts on the result page. |
| D05-T-004 | P1 | TEST, AUDIT, D06-RECONCILE | last-unit, issue-revoked; list; unit-match | `D05-TEST/issue-revoked/320_light_ru` and `1280_light_en`: `iss_7c41` revoked "29 Dec 2026, 11:40 EET"; AUDIT has the same row. `D06-RECONCILE/unit-match/1280_light_en`: the requests that made `iss_7c41` are "of 13:41", the reading is of 13:42 and still finds the issue. | The unit is revoked two hours before it is issued. The evidence of J08 and R4 (one issue, once) contradicts itself. | One clock: revoke after 13:42, on TEST, AUDIT and in `iss_7c41` everywhere. |
| D05-T-005 | P1 | IMPORT, TEST (with D16-WIZARD and D06-QUEUE) | parsed, passed-ack | J10 is one independent developer with one unknown system. `D16-WIZARD/unknown-system` is Quay Forum, with `MERCHANT_API_TOKEN`; the next step, `D05-IMPORT/parsed/1280_light_en`, is Fernhill Labs, Tomas Reiniks, Stores desk. No control of D16 leads to D05, and none of `D05-TEST/passed-ack/320_light_ru` leads to D06. `design/flows.md` allows a missing link only when "the two pages agree on the operation, the names and the times". | The acceptance journey AC-199 cannot be followed as one story. | Use one system and organization for both halves, a link from the end of the wizard to the schema import, and "Open the operation" on passed-ack. |
| D05-T-006 | P2 | CREDENTIALS, MEMBERS, AGENT-APPS, SUBSCRIPTIONS | list-created, list-rotated, revoked; role-changed, removed; list-suspended; list-added, removed | `D05-CREDENTIALS/list-created/320_light_lv`, `D05-MEMBERS/removed/320_light_lv`, `D05-AGENT-APPS/list-suspended/320_light_ru`: the rows have no Rotate, Revoke, Change role or Remove, Atlas desktop is no longer a link, and no reason is given. The dialog promised to resume it "here". CREDENTIALS/stale and offline drop the columns while MEMBERS holds them with "Refresh first". | After every act the list is a dead picture, and a mistake cannot be corrected from where it is seen. | The same list as before the act, with the one change marked. |
| D05-T-007 | P2 | CREDENTIALS, AGENT-APPS, AUDIT, SERVICES, MAP | every list state at 1280 and 1920 | `D05-CREDENTIALS/list-rotated/1920_light_ru`: "CI pipelinecred_test_ci_41", "ERP synccred_test_erp_12". `D05-AGENT-APPS/list/1280_dark_en`: "Atlas desktopapp_atlas_desk". AUDIT: "Member, rev. 4Tomas Reiniks". SERVICES/compatibility: "Fernhill Labs.No public report". At 320 the same second part falls out of its column ("Tomas Reiniks", "Change"). | The first column of the main lists reads as a fault. It looks unfinished at first sight. | The second part on its own line, as the address under a member already is. |
| D05-T-008 | P2 | ROLES, AUDIT | same-decision; list | Refused at "13:39 EET" for `ofr_5p8d2w` (`D05-ROLES/same-decision/320_light_en`). The offer is made at 14:02. | The evidence of J06 and H5 names an offer that did not exist. | Move the refusal after 14:02 or name another offer. |
| D05-T-009 | P2 | AUDIT, CREDENTIALS | list, denied-attempts; list, rotated | `cred_test_ci_41` asks at 13:47 (`D05-AUDIT/reopen/320_light_lv`), while it is created by the rotation at 14:10 (`D05-CREDENTIALS/list-rotated/320_light_ru`). | A key acts before it exists. | Use `cred_test_ci_40` in the log. |
| D05-T-010 | P2 | CONFIG-TRANSFER | import-review | The file of 14:10 holds receipt `rcp_4m7t1q9z`, issued at 14:14. | The export contains the future. | An older receipt, or a later export. |
| D05-T-011 | P2 | NOTIFY, QUOTAS | rules; at-90 | The rule of quotas says "To the owner and administrators" for 70, 90 and 100% (`D05-NOTIFY/rules-saved/320_light_lv`). `D05-QUOTAS/at-90/320_light_ru` says the operator Elin Sato got the notice. | Two answers to who is told. | Two rules, or the operators in the one. |
| D05-T-012 | P2 | SUBSCRIPTIONS | edit | The form opens with "Receipts, revocations, incidents" chosen, while the recipient has "Receipts, revocations" (`D05-SUBSCRIPTIONS/edit/320_light_ru`). "Pause" has no result state. | A person who saves only to look changes what is sent. | Open with the present value; draw the paused recipient. |
| D05-T-013 | P2 | AGENT-APPS | suspend-confirm, list-suspended | "What it already started is finished" reads as a known outcome; the dialog says it will finish. The reason field (`D05-AGENT-APPS/suspend-confirm/390_dark_ru`) says neither required nor optional and has no empty state. | A promise shown as a fact. | "What it already started runs to its end"; state the rule of the field. |
| D05-T-014 | P2 | MANIFEST, WRITE, ACTIONS | rolled-back; enabled; version | Rolled back: issues wait until the tests pass again. Its button "Write settings" opens WRITE/enabled: contract tests "Passed". ACTIONS/version still says "Published in manifest version 4". | The page after the rollback says that issues go out. | WRITE after a rollback: on, held until the tests pass. A link to the tests on rolled-back. |
| D05-T-015 | P2 | TEST, AUDIT | last-unit; event | `D05-TEST/last-unit/390_dark_ru` shows "Noor Haddad" for `iss_7c41` to a developer. AUDIT hides the same name behind `operations.read_sensitive` and a reason. | The masking of the log is void one page away. | Mask it here, or say that the person is made up by the sandbox. |
| D05-T-016 | P2 | MAP, MANIFEST, CONFIG-TRANSFER | auth; draft; secrets-required | One secret is `STORES_API_TOKEN` on `D05-MAP/auth/320_light_ru` and `stores/api-token` on `D05-CONFIG-TRANSFER/secrets-required/320_light_ru`. "Set in the service" opens the list of services, where no page sets a value. | The person cannot match the names or finish the import. | One name, and the page where a value is set. |
| D05-T-017 | P2 | POLICY-SIM | draft-copied; stale | "Version 7 now holds exactly the rules that were simulated": version 7 is what was simulated. Stale speaks of "the recorded requests" beside a synthetic sample. | The act has no visible effect; the origin of the sample is unclear again. | Copy into the next number, or drop the act; say "the synthetic requests". |
| D05-T-018 | P2 | POLICY-PUBLISH | rollback-confirm, rolled-back, confirm | `rollback-confirm/390_dark_ru`: version 8 "in force", nothing on the 15 minutes that approval names. | After an urgent rollback the owner believes that the old rule already decides everywhere. | The sentence of the published page here too. |
| D05-T-019 | P3 | CREDENTIALS | revoke-not-sent, list-rotated | The state is "Not known" though the text says to count it as working. The replaced key has two "until" dates. | Small doubt. | One date, one word. |
| D05-T-020 | P3 | dialogs of POLICY-PUBLISH, AGENT-APPS, SUBSCRIPTIONS | approve-confirm, suspend-confirm, remove-confirm (recipient) | No consequence sentence under the buttons (`D05-POLICY-PUBLISH/approve-confirm/390_dark_ru`); the other final dialogs opened have one. | Uneven. | Add them. |
| D05-T-021 | P3 | TEST, MAP, QUOTAS | running; diff; at-70 | Seven passed and test 8 running, then the failure is at step 7. The change of the error-code field is not in the diff. "Commands in the present minute" were reported at 14:09 on a page of 14:10. | Reads as an error. | Align the numbers. |
| D05-T-022 | P3 | SERVICES, ACTIONS, IMPORT | stale, offline | Links and "Choose a file" stay live beside controls held with "Refresh first" or "No connection". | Uneven. | One rule for what is held. |
| D05-T-023 | P3 | ROLES, CONFIG-TRANSFER | matrix; export | The auditor "Reads everything" but has no right to quotas. The transfer page says the owner and the auditor hold `exports.create`; the matrix adds the operator. | Small contradiction. | Take the holders from the matrix. |

#### 4. Journeys, features and handoffs through D05

| Path | Result | Where and why |
|---|---|---|
| J06, a curator leaves | Holds, with a fault | `D13-CONNECTIONS/curator-left` opens `D05-ROLES/same-decision`, which links to the handover of Courier and to the connections by service. The refusal of 13:39 is about an offer of 14:02 (T-008). Removal by hand does not name the agent (T-003). |
| J08, the last unit | Links hold, facts break | `D05-TEST/last-unit` to `D06-QUEUE/investigating` to `D06-RECONCILE/unit-match`. The issue is revoked at 11:40 and made at 13:41 (T-004). The later steps (recovery, buyer, email) agree with each other. |
| J10, a system unknown in advance | Breaks at step 4 | `D16-WIZARD/metadata` to `D05-IMPORT/parsed`: another organization, person and system, and no link. Breaks again at step 6, no way from `D05-TEST/passed-ack` to D06 (T-005). |
| R4, a service agent and the last unit | Links hold, facts break | The same clock as J08 (T-004). |
| H3 | Same break as J10 | T-005. |
| H5 | Holds, with a fault | `D12-GRANT/project-scope` to `D05-ROLES/same-decision` to `D13-CONNECTIONS/by-site`. The time of the refusal (T-008). |
| F-20, a policy from draft to rollback | Breaks at step 12 | The history does not have versions 7 and 8 (T-001). |
| F-01, F-19, F-21, F-22, F-23 | Hold | Followed by the transitions of the inventory and the frames of their D05 states only. |
| K01 | Holds in D05 | Only `D05-MEMBERS/deactivated` and `D05-AUDIT` touch it. |
| K02 | Holds | `D05-POLICY-SIM/result` to both transitions, to `draft-copied`, then `D12-CONSENT/policy-activation` (author asks, another person approves version 7); the run report opens `D16-SIMULATION/ready` with the same policy, author, time and counts. T-017 is left. |
| K03 | Holds in D05 | `D05-ROLES/same-decision` gives one decision in the interface, the API and the log. |
| K04 | Not judged | No D05 state is on its path. |
| K05 | Breaks at the report | `D05-SERVICES/compatibility` to `D03-COMPATIBILITY/detail`, a report of another product (N-017). |

#### 5. What was not opened or checked

- Opened: 384 frames of D05, which cover 293 of its 343 drawn states and all 46 states that the inventory gained since `19ac4dd`; and 36 frames of other groups on the journeys. 293 are 1280 light English. The rest are 320 light Russian (26), 390 dark Russian (17), 320 light Latvian (15), 320 light English (10), 768 dark Latvian (9), 1920 light Russian (8) and 1280 dark English (6). Many were viewed in contact sheets and cropped to the content column.
- Not opened: 50 drawn states, all standard ones. ACTIONS, AGENT-APPS, SERVICES, SIGNING-KEYS, POLICY-SIM (loading, error, forbidden); IMPORT, POLICIES, POLICY-EDIT (loading, error, forbidden, offline); POLICY-PUBLISH (loading, forbidden, offline); CONFIG-TRANSFER (error, forbidden, offline); CONNECT (error, forbidden); MANIFEST, NOTIFY, QUOTAS, ROLES (error, offline); MAP, TEST (forbidden, offline); MEMBERS (error); SUBSCRIPTIONS (forbidden); WRITE (offline).
- 26 further states of the inventory have no frame (empty or partial that do not apply).
- Variants never opened: 390 light English, 390 light Latvian, 768 light Russian. No P1 was checked in all languages.
- New states seen only at 1280 light English: 18 of the 46, among them MANIFEST/published, AGENT-APPS/active and SUBSCRIPTIONS/removed.
- That no frame is wider than its window comes from the measured width of all 3,773 PNG files, not from looking at each.
- Where a control leads comes from `design/inventory.json`; nothing was clicked. Keyboard, focus order, zoom, screen readers and motion cannot be judged from pictures.
- `PRODUCT.md` was not read; of `PRD.md` and `HALLMARK.md` only the lines on these journeys and features.

<a id="d06"></a>

### D06 Operator platform: recheck

Frames: run 52943283717, commit 5642069. Paths are relative to `run2/frames/`. `EN` means `1280_light_en.png`. Other variants are written out.

#### 1. Verdict

D06 is not ready for approval yet: no page makes a P0 mistake, and most earlier findings are fixed, but six new P1 contradictions and one earlier P1 at 768 px remain. Almost all of them lie between pages of one journey, not inside a page.

The three worst things:

1. Monitoring says "No outcome is unknown and no investigation is open" at the same minutes when the queue, the incident and the write controls show an unknown, blocked operation (D06-T-002).
2. The support access that the owner grants on D06 has another grantor, start and end in the banner and in the emails of the same flow, F-25 (D06-T-004).
3. The unknown flight booking is told in versions that exclude each other: accepted or no answer, booked and paid or not known, in a group or not (D06-T-001, D06-T-003, D06-T-005).

How it looks: the short result and dialog pages are calm and clear. `D06-ENVIRONMENT/incident` and `D06-COST/no-limit-set` are dense: long runs of equal rows with no visible order of importance. `D06-RETENTION/hold-lifted` and `D06-DISPUTE/answer-saved` are nearly empty and leave out facts the person has just entered. The loading pages of `RECONCILE`, `COMPENSATE` and `INVESTIGATE` are generic dashed lines.

New findings: P0 0, P1 6, P2 14, P3 7. Earlier findings still not closed: P1 1 (N-003), and P2 as listed below.

#### 2. Earlier findings

##### From D06-N

| ID | Was | Verdict | What the frame shows | Frame |
|---|---|---|---|---|
| D06-N-001 | P1 | Fixed | The proof is a reading of 14:35, after the question of 14:24; the 13:50 reading "proves nothing" | D06-INVESTIGATE/failed/EN, D06-INVESTIGATE/committed/EN |
| D06-N-002 | P1 | Fixed | Reconciled except for 1 operation, still unknown and blocked | D06-ENVIRONMENT/rolled-back/EN |
| D06-N-003 | P1 | **Partly** | Fixed at 320 and 390. At 768, "Quay Forum" and "Hotel Linden" are still printed over their state and date, in LV and in RU. The same fault is on two D13 pages for Hotel Linden | D06-REVOCATIONS/overdue/768_dark_lv, D06-REVOCATIONS/overdue/768_light_ru, D13-REVOCATION/overdue/768_dark_lv, D13-REVOCATION/overdue/768_light_ru, D13-REVOCATION/summary-1-of-3/768_light_ru |
| D06-N-004 | P1 | Fixed | One operation, 213.00 against 206.00 EUR, one receipt and one packet on both sides | D06-DISPUTE/packet-requested/EN, D14-PACKET/fields/EN |
| D06-N-005 | P1 | Fixed | "removed from the working database", backups expire by 11 Feb 2027 | D06-CLOUD-ORG/deleted/EN, D06-CLOUD-ORG/deleted/390_dark_ru |
| D06-N-006 | P1 | Fixed | A dialog with the whole public text, an ink button and the focus on the refusal. Residue: the text box of the form still cuts its last line (D06-T-027) | D06-ENVIRONMENT/public-update-confirm/EN, same/320_light_ru |
| D06-N-007 | P2 | Fixed | 13:05, 13:35 and 14:05 in both logs; the next update follows | D06-ENVIRONMENT/incident/EN, D02-STATUS/incident/EN |
| D06-N-008 | P2 | Fixed | The public check is called "Email delivery" | D02-STATUS/incident/EN |
| D06-N-009 | P2 | Fixed | Requested 14:45, sent 14:52, read 15:20 | D06-COMPENSATE/completed/EN |
| D06-N-010 | P2 | Fixed | Resent 14:28, resolved 14:30 | D06-SUPPORT-CASE/resolved/EN |
| D06-N-011 | P2 | Fixed | One clock on 30 Dec; the late event is at 12:09 | D06-REVOCATIONS/recovered/EN, D13-REVOCATION/late-old-revision/EN |
| D06-N-012 | P2 | Fixed | "Stopped at PactLatch", "Sent before that" and Linnet Air have their own rows | D06-REVOCATIONS/overdue/EN |
| D06-N-013 | P2 | Fixed | "Record the answer" on filed, awaiting-source and escalated; closing has a dialog | D06-DISPUTE/filed/EN, D06-DISPUTE/close-confirm/320_light_ru |
| D06-N-014 | P2 | Fixed | "Open the delivery to see why the receipt is held" | D06-OPERATION/overview/EN |
| D06-N-015 | P2 | Partly | The lead is right. A second notice, "The cost of traffic / Did not load", still repeats the first | D06-COST/partial/EN |
| D06-N-016 | P2 | Fixed | Balances "Still being read"; the runbook says "settled or blocked" | D06-RECOVERY/reconciling/EN, D06-RECOVERY/runbook/EN |
| D06-N-017 | P2 | Fixed | 10482 now belongs to op_3f8b6d17, which was sent | D06-SEARCH/several/EN |
| D06-N-018 | P2 | Fixed | exp_9s2m6t and exp_4w7z2k | D06-CLOUD-ORG/export-ready/EN |
| D06-N-019 | P2 | Fixed | "Download the file" | D06-EXPORT/scope-limited/EN |
| D06-N-020 | P2 | Fixed | Backups are named before and after; the subject has its own report | D06-RETENTION/subject-delete-confirm/EN, D06-RETENTION/subject-report/320_light_lv |
| D06-N-021 | P2 | Fixed | "Lift the hold", its dialog and its result | D06-RETENTION/hold-lift-confirm/320_light_ru |
| D06-N-022 | P2 | Fixed | A way back, a text box to reopen, and "End access to the packet" | D06-SUPPORT-CASE/received/EN, D06-SUPPORT-CASE/closed/EN |
| D06-N-023 | P2 | Fixed | Four facts, the time of sending and a way back | D06-COMPENSATE/running/1280_dark_en |
| D06-N-024 | P2 | Fixed | The pixel width of all 3,916 D06 frames was compared with their window; none is wider | all |
| D06-N-025 | P2 | Fixed | Both pages are the managed cloud. See D06-T-016 for the dialog | D06-ENVIRONMENT/restore-confirm/EN |
| D06-N-026 | P2 | Fixed | Publisher named, dismissal has a dialog and a reason, a saved limit has its result | D06-CLOUD-ORG/dismiss-confirm/320_light_ru, D06-CLOUD-ORG/limit-saved/320_light_lv |
| D06-N-027 | P2 | Partly | "Open the queue" leads to the whole queue and tells the person to set the delivery filter by hand. No row there is plainly the waiting receipt | D06-MONITOR/ack-age/EN |
| D06-N-028 | P2 | Fixed | The way back leads to `ready`; `retry-wait` has a way in | D06-REDELIVER/endpoint-down/EN, D06-REDELIVER/retry-wait/EN |
| D06-N-029 | P2 | Fixed | One wording of the scope; support cannot unmask, and the audit no longer shows a request to do so | D06-SUPPORT-ACCESS/active/1920_light_ru, D06-SUPPORT-ACCESS/audit/EN |
| D06-N-030 | P2 | Fixed | Names are links | D06-CLOUD-ORGS/filtered/EN |
| D06-N-031 | P2 | Fixed | "Of the operations sent in the window" | D06-ENVIRONMENT/public-update-confirm/320_light_ru |
| D06-N-032 | P2 | Fixed | "Change the limit" stands under the lead | D06-COST/at-90/EN |

P3 rows, for completeness: N-033, N-039 and N-040 Fixed. N-034 Partly (D06-T-017). N-035 Partly: the question is cut at D06-DISPUTE/file/320_light_ru and the evidence select at D06-DISPUTE/resolution-not-sent/320_light_lv. N-036 no split seen in the 320 RU frames opened, not all were opened. N-037 Open: "Offline notice not delivered", "Not reachable the notice was not delivered". N-038 Open: RU «Загружаем: компенсации.», «Загрузить: операция».

##### Rows of the A and Q lists

| ID | Was | Verdict | What the frame shows | Frame |
|---|---|---|---|---|
| A-004 | P0 | Fixed | "Did not load" stands in the missing places, and dependent values are taken out | D06-QUEUE/partial/768_light_ru, D06-ENVIRONMENT/partial/768_light_ru |
| A-080, A-081, A-111, A-112, A-113, A-025 | P1 | Fixed | Unchanged since the last audit, seen again | D06-REVOCATIONS/overdue/EN, D06-REVOCATIONS/registrations/EN, D06-REDELIVER/detail/EN, D06-ENVIRONMENT/incident/EN, D06-DISPUTE/open/EN, D06-QUEUE/all/390_light_lv |
| A-005 | P1 | Fixed | The D13 and D14 pages exist. The click cannot be seen in a frame | D14-PACKET/fields/EN |
| A-006, A-009 | P1 | Cannot tell | They need the run record, the owner's decision and a recorded keyboard walk | none |
| A-008 | P1 | Cannot tell | Not visible in frames; I did not go through the inventory fields | none |
| A-010 | P1 | Fixed | `received` and `running` have actions | D06-SUPPORT-CASE/received/EN, D06-COMPENSATE/running/EN |
| A-011 | P1 | Fixed | Escalation, resolution, hold, duty message and first limit each have "No answer came", with the input kept and a trace ID | D06-DISPUTE/escalation-not-sent/768_dark_lv, D06-COST/no-limit-not-sent/390_dark_ru |
| A-114, A-115, A-117, A-118, A-119, A-123, A-124, A-125, A-126 | P2 | Fixed | Unchanged since the last audit, seen again | D06-OPERATION/overview/EN, D06-SUPPORT-SESSION/operation/EN, D06-CONTROLS/running/EN, D06-ENVIRONMENT/runbooks/EN and others |
| A-116 | P2 | Fixed | The refund has its own four facts, "Facts match" | D06-COMPENSATE/completed/EN |
| A-127 | P2 | Partly | The filter is folded and the restored row is filled. At phone widths the second value of a cell falls into the label column (D06-T-018) | D06-QUEUE/all/390_light_lv, D06-QUEUE/reopen/390_light_lv |
| A-012 | P2 | Fixed | `disputes.manage` is named on resolve, answer and escalate | D06-DISPUTE/close-confirm/320_light_ru |
| A-013, A-016, A-018, A-019, A-022, A-026 | P2 | Fixed | As before | D06-QUEUE/forbidden/EN, D06-OPERATION/error/320_light_ru, D06-REDELIVER/conflict/EN and others |
| A-014 | P2 | Partly | Buttons keep their place with a reason. A read-only page still says "Refresh before you change anything", and offline pages other than exports do not say when the copy was loaded | D06-MONITOR/stale/EN, D06-DISPUTE/offline/EN |
| A-015 | P2 | Partly | QUEUE, COST and REVOCATIONS keep a shape. RECONCILE and INVESTIGATE are a caption and a few lines with no four-fact strip | D06-RECONCILE/loading/EN, D06-INVESTIGATE/loading/EN |
| A-017 | P2 | Cannot tell | Needs a run with scripts off | none |
| A-020 | P2 | Partly | `req_LA-88213` is whole at 320 RU but breaks after "LA-" at 1280 | D06-DISPUTE/file/EN, D06-DISPUTE/filed/EN |
| A-023 | P2 | Fixed | The named clock breaks are gone. The new ones are listed in part 3 | D06-MONITOR/alert/EN |
| Q-006 | P2 | Fixed | SEV1, "30 days" and the amount have no ring | D06-ENVIRONMENT/incident/1280_dark_en, D06-RETENTION/term-saved/EN |
| Q-011, Q-016, Q-019 | P2 | Fixed | As before | D06-COMPENSATE/failed/EN, D06-QUEUE/all/EN |
| Q-012 | P2 | Fixed | The table is gone; one choice per field remains | D06-SUPPORT-CASE/diagnostics/320_light_ru |
| Q-013 | P2 | Partly | The crumb is right. "Clear the filter" still stands with "3 of 3 sites shown" | D06-REVOCATIONS/queue/768_light_ru |
| Q-020 | P2 | Fixed | The words "in the cabinet" are gone from the app copy at this commit | D06-ENVIRONMENT/provider-failing/EN |
| Q-023 | P2 | Fixed | The bar is wider and its marks are explained under it | D06-COST/at-70/EN |
| Q-032 | P2 | Partly | The page is still about 2,850 px of equal rows and a full log | D06-ENVIRONMENT/incident/EN |
| Q-033 | P2 | Fixed | 2 of 10 rows carry the accent | D06-QUEUE/all/1920_light_ru |

#### 3. New findings

| ID | P | Screen, state | Evidence | Effect | Fix |
|---|---|---|---|---|---|
| D06-T-001 | P1 | OPERATION/indeterminate, pending-verification; RECONCILE/confirm, read-not-sent, match, no-effect, stale, source-unavailable | "Group: Not part of a group" for op_9f3k7c2a (EN; also OPERATION/indeterminate/390_light_lv, "Nav grupā"). OPERATION/mismatch/EN: "grp_2h6n8v, item 1 of 3". QUEUE/all/EN: "All items done". D01-RESULT/indeterminate/EN: "Group: Partly done" | The operator does not learn that two more items depend on this outcome. Breaks J04, J07, R5 and F-29 | "Partly done, item 1 of 3 of grp_2h6n8v" on all of them |
| D06-T-002 | P1 | MONITOR/alert, ack-age, draining, stale | 29 Dec, 13:55 to 14:10, Test: "No outcome is unknown and no investigation is open", "Operations with an unknown outcome: 0" (alert/390_light_lv, stale/EN). At 14:10 INC-2026-014 has "1 unknown and blocked" at Fernhill Labs (ENVIRONMENT/incident/1280_dark_en). QUEUE/all has op_6a1c9d40 and op_7b3f8d15 under investigation for 1 h and 3 h | The operator is told that no outcome is open when at least two are | Show the count of the queue with "Needs attention" on fact verification, or put these pages on another date |
| D06-T-003 | P1 | OPERATION/overview, item to RECONCILE/confirm (F-29 step 6) | overview: "Done", "Facts match", read 14:22. "Re-read the source" opens a page with "Outcome not known yet", "Not checked yet" and "29 Dec 2026, 14:42 EET, in 27 min", which is 14:15 | A settled booking turns unknown because someone pressed a read button, and the clock goes back | Give a settled operation its own confirm page that keeps its facts, or lead F-29 through an unknown operation such as op_4c8a1e6d |
| D06-T-004 | P1 | SUPPORT-ACCESS/active, SUPPORT-SESSION/active with D04-SHELL/support-present and D08-EMAIL-ADMIN/support-granted, support-ended (F-25) | D06: granted by Mara Lind, 29 Dec 13:00, until 30 Dec 13:00. Banner: "until 29 Dec 2026, 16:10 EET. Idris Vale granted it at 14:10 EET". Email: Idris Vale, 14:10 to 18:10, "The delivery queue of the test environment" | Nobody can tell who let support in and until when. The email says access ended while D06 says it lasts 19 more hours | One grant on all pages: Mara Lind, 24 hours, the D06 scope |
| D06-T-005 | P1 | OPERATION/pending-verification with D13-ACTIVITY/flight-open and D08-EMAIL-RESULT/indeterminate (J07 steps 3 to 5) | Step 3, 14:14: booked and paid, only the ticket is open. Step 4, 14:15: "Linnet Air accepted the request at 14:12 EET", with "Fact check: Not checked yet". Step 5: "no answer came back. Whether the flight was booked, and whether anything was charged, is not known" | Three answers about one charge within minutes. A person who saw "paid" then reads that it is not known | Step 4 lists booking and charge as read and the ticket as open. J07 ends in an email that says the same |
| D06-T-006 | P1 | CONTROLS/paused with D04-SHELL/writes-paused (F-30 steps 3 and 4) | D06: paused by Elin Sato at 12:44, only book_flight and issue_equipment, "Every other action and all reading work". Banner: "Writes are paused in Fernhill Labs since 29 Dec 2026, 13:23 EET, by Idris Vale. No agent can change anything at a service" | The rest of the organization is told that everything has stopped | One pause in both: the two actions, 12:44, Elin Sato |
| D06-T-007 | P2 | REDELIVER/not-sent, COST/no-limit-not-sent | "Delivery: Held, not sent" and "has no monthly limit, so nothing that adds cost is started", next to "It is not known whether PactLatch received this" (REDELIVER/not-sent/390_dark_ru, COST/no-limit-not-sent/390_dark_ru) | The head states what the notice says is unknown | "As last known" with its time |
| D06-T-008 | P2 | REDELIVER/ready, confirm | "Resend this receipt?" and "The same receipt goes to the same recipient once more", but "Sent to it: Not yet" | It was never sent to this recipient | "Send the held receipt" |
| D06-T-009 | P2 | DISPUTE/resolve, resolution-not-sent | Strip: "Fact check: Differs from what was agreed". Below: read on 5 Jan 2027, 09:34, "as approved" (resolution-not-sent/320_light_lv) | Two answers to the question the person is about to close | Strip: "Facts match, read 5 Jan 2027, 09:34" |
| D06-T-010 | P2 | DISPUTE/answer-saved, answer-source-saved | Only "Recorded by Elin Sato" (768_dark_lv, 1920_light_ru). Neither the saved text nor the time is there, and the only way on is the list | The person cannot check what was recorded | Show the answer and the time, add "Back to the dispute" |
| D06-T-011 | P2 | RECONCILE/no-effect | "Charged: Nothing", but only "Linnet Air reservations" was read. Payments are a separate record on OPERATION/mismatch | A claim about money without its source | Read and name both records, or "Charge: not read yet" |
| D06-T-012 | P2 | SUPPORT-SESSION/operation, SUPPORT-CASE/thread with REDELIVER/detail; MONITOR/alert with D05-SUBSCRIPTIONS/isolated | "200 without the ACK contract, each time", but attempts 1 and 2 are "No answer in 10 seconds". 2 undelivered receipts here, "6 receipts" waiting on D05 | Support and operator describe another failure | One list of attempts; say how the 2 and the 6 differ |
| D06-T-013 | P2 | CLOUD-ORGS/create | The form creates "Atelier Rowan"; the next page is Saltmarsh Outfitters. No page shows a created organization | The end of the task is not drawn | A result page with the invitation of the first owner |
| D06-T-014 | P2 | MONITOR/cdc-gap to RECOVERY/window | "Open recovery" promises "what is blocked and starts the re-read". The page it opens is the loss window of the database switch and does not name the feed gap (cdc-gap/390_dark_ru, window/390_dark_ru) | The operator arrives at another problem | A recovery page for the gap of Stores desk |
| D06-T-015 | P2 | RECOVERY/window, reconciled with D01-RESULT/sold-out (J08 step 6) | The refused operation here is op_8e2f5a7c, about 1 h old. The next step shows the refusal of the 14:13 flight | The journey changes its operation between two steps | Point both at one operation |
| D06-T-016 | P2 | ENVIRONMENT/restore-confirm | At 14:10 it quotes only the window 12:40:10 to 12:40:55, though eu-north has served writes since 12:43 | A restore could drop 87 minutes of writes and the dialog does not say so | Say what happens to everything written since the copy |
| D06-T-017 | P2 | OPERATION/offline | "Re-read the source" is dashed with "No connection", but "Unmask the values" beside it is live | An action that needs the server looks available | Dash it with the same reason |
| D06-T-018 | P2 | QUEUE/all, QUEUE/stale, EXPORT/scope-limited at 320 and 390 | "Salīdzināšana kavēta par 1 h" (390_light_lv), «Сверка просрочена на 1 ч» and `operations.read_sensitive` (320_light_ru) stand in the label column on the left | The one overdue mark reads as a label, not as the state | Keep every value of a cell in the value column |
| D06-T-019 | P2 | RETENTION/hold-lifted | The dialog requires a reason; the result shows scope, person and time only (768_dark_lv) | The reason, needed for a legal matter, cannot be checked | Add the row "Reason" |
| D06-T-020 | P2 | QUEUE/all after D05-TEST/passed-ack (J10), RECONCILE/unit-match | The test ran at 13:41. The queue at 14:22, "newest first", goes from 26 min to 1 h with no such row. unit-match says "Queue / req_st_5521", also of 13:41 and also absent | The developer does not find the operation just tested | Add the row, or say that sandbox tests are listed elsewhere |
| D06-T-021 | P3 | EXPORT/scope-limited, list | "its own rightoperations.read_sensitive" (EN); exp_4w8c1d is not in the list; exp_4w6y9h, exp_4v2m7c and exp_4q5b0x are not links and give no reason | Looks like a fault | Space, row, and a reason such as "Only its author opens it" |
| D06-T-022 | P3 | RECOVERY/runbook, ENVIRONMENT/backups | "Last rehearsed 12 Dec 2026", but "See a restore drill" opens the drill of 31 Dec 2026 | On 29 Dec the drill lies ahead | One date |
| D06-T-023 | P3 | COMPENSATE/not-allowed | Uses op_6c4f2b90, for which nothing was sent | There is nothing to compensate | op_0d5b8f31 |
| D06-T-024 | P3 | DISPUTE/packet-requested | "Waiting for the source" while it waits for the owner's release (1280_dark_en) | Names the wrong person to wait for | "Waiting for the owner" |
| D06-T-025 | P3 | DISPUTE/awaiting-source, answer-source | "Issue record: Not read yet" beside "Differs from what was agreed" (answer-source/390_dark_ru); escalation hands over "the serial number read from the source" | The reader asks what differs | Name the earlier reading and its time |
| D06-T-026 | P3 | CLOUD-ORGS/list | The button "Filter by region" stands above the region filter (768_light_ru) | Two controls for one thing | Remove the button |
| D06-T-027 | P3 | ENVIRONMENT/public-update, public-update-not-sent; DISPUTE/file | The text box cuts its last line; at DISPUTE/file/320_light_ru half a line of letters shows | The end of an outgoing text is hidden | Let the box grow with its text |

#### 4. Journeys, features and handoffs

| Path | Result |
|---|---|
| J04 | Breaks at the D06 step: OPERATION/indeterminate says "Not part of a group", D01 and the queue say it is an item of a group (D06-T-001). Reserve, term and "no second command" hold |
| J05 | Holds by facts: 12:02 with 1 of 3, 12:06 with 2 of 3, 12:07 overdue, 12:08 directory back, 12:14 verified, APL-0462. Not readable at 768 in LV and RU (D06-N-003) |
| J07 | Breaks at steps 3 to 5: paid, then accepted and not checked, then not known (D06-T-005) |
| J08 | The last unit (req_st_5521, req_st_5522, iss_7c41, FH-LT-0112) holds between D05 and D06. Breaks at step 6, another operation (D06-T-015) |
| J10 | Weak at the last step: the tested operation is not in the queue (D06-T-020) |
| R3 | Holds; the emails give the same times and shares |
| R4 | Same weak point as J08: the sold-out page is another operation (D06-T-015) |
| R5 | Breaks at the group field between D01 and D06 (D06-T-001) |
| R6 | Holds: APL-0457, tsg_8m4q1x over tsg_5h2k9d, accepted 30 Dec 10:15, the denial of 29 Dec 12:50 stays reproducible, the copy of 30 Dec 03:00 is older than the correction |
| R7 | It mostly lists D06 states. No break beyond the findings above; not walked step by step |
| H3 | Holds as states; the investigated operation is not the one tested before |
| H4 | Holds from the overdue page through APL-0462 to the email |
| F-06 | Same group fault as J04. `match`, `no-effect` and `source-unavailable` keep unknown, refused and done apart |
| F-07 | Holds, with the wording fault D06-T-008 and the monitoring contradiction D06-T-002 |
| F-18 | Holds: 213.00 against 206.00, refund 7.00, 15:20 on both sides |
| F-24 | Holds up to creation (D06-T-013) |
| F-25 | Breaks between steps 2 and 4 and in both emails (D06-T-004) |
| F-29 | Breaks at step 6 (D06-T-003) |
| F-30 | Breaks at step 1 (D06-T-002) and between steps 3 and 4 (D06-T-006); the feed-gap branch leads to the wrong page (D06-T-014) |
| F-32 | The drill page itself holds (as R6); its date does not (D06-T-022) |

Features:

- K01 holds: stored, applied and verified stay apart, a repeated notice "proves nothing", an older revision changes nothing. Open only for reading at 768.
- K02, K03 and K05 have no page of their own in D06. I did not check them.
- K04 holds: D06 requests and checks the packet, only the owner releases it, and D14 has the same identifiers and amounts.
- The incident and the public status page hold together.

#### 5. What was opened and what was not

Opened: about 354 frames, almost all as reduced contact sheets and some cropped at the left edge. About 310 are D06 frames; they cover 254 of the 356 D06 states that have frames. 44 are neighbours in D01, D02, D03, D04, D05, D08, D12, D13 and D14. All 21 D06 screens with frames were opened. The 24 states added since 19ac4dd were each opened in 1280 light EN and in at least one other variant, except `DISPUTE/answer`, seen in EN only. All seven variants the brief names were used; most frames were 1280 light EN.

Not opened, 102 states, all standard ones:

- CLOUD-ORG: error, offline, reopen, stale. CLOUD-ORGS: empty, error, forbidden, loading, offline, partial, reopen, stale.
- COMPENSATE: error, forbidden, offline, reopen, stale. CONTROLS: error, forbidden, loading, reopen. COST: empty, error, forbidden, offline, reopen, stale.
- DISPUTE: error, forbidden, loading, reopen. ENVIRONMENT: empty, error, forbidden, reopen, stale. EXPORT: empty, error, forbidden, loading, partial, reopen, stale.
- INVESTIGATE: error, forbidden, offline, reopen, stale. MONITOR: empty, error, forbidden, offline, partial, reopen. OPERATION: forbidden, reopen. QUEUE: error, offline.
- RECONCILE: error, forbidden, offline, reopen. RECOVERY: error, forbidden, loading, offline, reopen. REDELIVER: error, forbidden, loading, offline, reopen. RETENTION: error, forbidden, loading, reopen, stale.
- REVOCATIONS: empty, forbidden, offline, reopen, stale. SEARCH: error, forbidden, loading, reopen, stale.
- SUPPORT-ACCESS: error, forbidden, loading, offline, stale. SUPPORT-CASE: error, loading, offline, partial, reopen, stale. SUPPORT-SESSION: error, loading, offline, reopen.

Not checked: links by click, keyboard, screen reader, 200% zoom, contrast, scripts off, the plain-text emails, and the other variants of the states above. HALLMARK.md was not read. Nothing automated was run on the product; the only measurement is the pixel width of the frames. I am not a native editor of Russian or Latvian and judged only fit and visible facts there.

<a id="d07"></a>

### D07: re-check of the host plugins, the embedded parts and the external boundaries

Commit `5642069`, CI run 52943283717. Judged from the frames in `run2/frames`. Reviewer: a fresh reader who drew none of it. I am not a native editor of Russian or Latvian. All frames cited below are `1280_light_en.png` unless another file is named.

#### 1. Verdict

The group is much better than at the last audit: the three P0 are gone, the revocation, the journals, the test marks and the 320 px overflow are repaired, and J02 holds step by step. It is not ready for handoff, because at the edges of the group a person is still sent to a page about another object, another sum or the old terms.

Three worst things:

1. "Open a dispute" on all ten hosts, and "Open in PactLatch" on six of the embedded receipt states, lead to the Linnet Air flight (206.00 / 213.00 EUR), not to the order just read (D07-T-001). The external profiles do the same (D07-T-002).
2. "Ask for a decision again" after changed terms leads on nine hosts to a waiting page with the OLD terms and the old sum (D07-T-004).
3. The page of a changed role and the page of the agent say opposite things about the same role; on WordPress the role "cannot prepare a post" one day before the agent prepares one (D07-T-005).

New findings: P0 0, P1 6, P2 12, P3 8. Of the 85 earlier findings of the second audit: Fixed 63, Partly 14, Open 3, Worse 0, cannot tell from frames 5.

#### 2. Earlier findings

| ID | Was | Verdict | What the frame shows | Frame |
|---|---|---|---|---|
| A-002 | P0 | Fixed | Own mismatch page on every host: a stored fact, three separate choices | D07-WOO-OP/mismatch, D07-SHOPIFY-OP/mismatch |
| A-004 | P0 | Fixed | Fixed before, not changed. Seen on WooCommerce only this time | D07-WOO-AGENTS/partial |
| N-001 | P0 | Fixed | Refused, differs, unknown and not acknowledged have receipts of their own, with the sums of the shop order. Their next link is wrong: new D07-T-001 | D07-EMBED-RECEIPT/refused, differs, unknown, not-acknowledged |
| N-002 | P0 | Fixed | "Charged for this request: Nothing"; "An order placed earlier is another one and keeps its own charge". The link itself is kept by the registry (known, owner's decision) | D07-EMBED-APPROVAL/changed, D07-WOO-OP/mismatch |
| N-003 | P0 | Fixed | "Test order #1042", "24.00 EUR, test payment", "Test receipt" on pages, journals and embeds. A small rest at WHMCS: D07-T-013 | D07-WOO-OP/committed, D07-WOO-LOG/entries, D07-WOO-SETUP/test-mode |
| A-006 | P1 | Cannot tell from frames | Needs the records of the run | none |
| A-007 | P1 | Fixed | No frame of D07 is wider than its viewport (checked by file size of all 14,487 frames), and the narrow frames opened show nothing outside the box | D07-WP-AGENTS/compatibility/320_light_ru.png |
| A-008 | P1 | Cannot tell from frames | About the fields of the inventory | none |
| A-009 | P1 | Cannot tell from frames | Keyboard, zoom, screen reader | none |
| A-010 | P1 | Fixed | Exits stand | D07-EXT-CARRIER/handoff, D07-SHOPIFY-SETUP/oauth |
| A-011 | P1 | Fixed | Values kept, the reason stated | D07-WOO-SETUP/invalid, not-sent |
| A-024 | P1 | Fixed | «Отказаться», «Если откажетесь» | D07-EMBED-APPROVAL/framed/320_light_ru.png |
| A-025 | P1 | Fixed | «Доставка квитанции: Получена»; "Kvīts piegāde: Saņemta" | D07-EMBED-RECEIPT/full/390_dark_ru.png, differs/320_light_lv.png |
| A-101 | P1 | Fixed | Received, applied, overdue, conflict, verified; and now the page after an overdue one | D07-WOO-AGENTS/revocation-*, D07-SHOPIFY-AGENTS/overdue-verified/1280_dark_en.png |
| A-128 | P1 | Partly | `in-admin` draws the host's list and notice now. It is one template on all ten, inside the PactLatch box, and its row actions run together: D07-T-008 | D07-*-SETUP/in-admin |
| A-129 | P1 | Fixed | "Not current" inside the box | D07-EMBED-APPROVAL/stale, offline |
| A-130 | P1 | Fixed | The states stay inside the marked box | D07-EMBED-APPROVAL/error, D07-EMBED-AGENT/forbidden |
| A-131 | P1 | Fixed | "Waiting for the owner's decision", nobody at the shop can make it | D07-WOO-OP/awaiting |
| A-133 | P1 | Fixed | Approve, refuse with a reason, and the page after each | D07-WP-AGENTS/moderation, approved, list-refused |
| A-134 | P1 | Fixed | "Paid, ticket overdue. You hold no ticket", "Open a dispute" | D07-EXT-CARRIER/ticket-overdue |
| A-135 | P1 | Fixed | "Approve or refuse on Shopify's own screen" | D07-SHOPIFY-SETUP/oauth |
| A-136 | P1 | Fixed | "Export first", ink confirmation, focus on the refusal | D07-WOO-LIFE/uninstall-confirm, D07-JOOMLA-LIFE/erase-confirm/390_dark_ru.png |
| Q-002 | P1 | Partly | As A-128. The profiles differ by their result pages; the boundary pages stay one template | D07-EXT-*/level |
| Q-005 | P1 | Fixed | "Back" is an outline button | D07-WOO-OP/forbidden, D07-WOO-OP/cancelled |
| N-004 | P1 | Fixed | The list changes after a block, a refusal, an approval, a verification and a revocation. Seen on all ten hosts | D07-*-AGENTS/list-blocked, list-revoked, list-verified |
| N-005 | P1 | Fixed | The journal opens with rows of 14:21 for the cancellation or the acceptance. The refund is still missing: D07-T-010 | D07-*-LOG/entries-cancelled, entries-accepted |
| N-006 | P1 | Fixed | All named states fit at 320 in Russian | D07-WP-AGENTS/compatibility, role-changed, revocation-conflict; D07-WHMCS-OP/renewal; D07-WOO-SETUP/storage, storage-legacy, live; D07-CMS-SETUP/installed (320_light_ru.png) |
| N-007 | P1 | Fixed | "Money: 24.00 EUR, test payment. The cancellation does not return it", "Stock", "Ask for the refund" | D07-WOO-OP/cancel-confirm, cancelled, refund |
| N-008 | P1 | Partly | See A-128 and D07-T-008 | D07-WP-SETUP/in-admin |
| N-009 | P1 | Fixed | "PactLatch has no access to this calendar, so it could not check what is there", "Written there: Not known" | D07-EXT-GOOGLE/external-error |
| A-013 | P2 | Partly | The nine external pages are one page (known) | D07-EXT-BOOKING/forbidden |
| A-014 | P2 | Partly | On hosts and profiles "the copy loaded before the connection was lost" has no time | D07-EXT-META/offline, D07-WOO-OP/offline |
| A-015 | P2 | Partly | Lines keep the shape of a list. On the profiles they do not: ten lines for two columns and a table | D07-EXT-META/loading |
| A-016 | P2 | Fixed | A trace ID and "Asked for" | D07-EXT-META/error |
| A-017 | P2 | Cannot tell from frames | Needs a run without script | none |
| A-018 | P2 | Fixed | "Light / Dark" | any |
| A-022 | P2 | Fixed | Nothing struck through | D07-WOO-OP/mismatch |
| A-023 | P2 | Fixed | Check 13:58, draft 14:02, live 14:30 | D07-WP-LOG/entries, D07-WP-SETUP/live |
| A-106 | P2 | Fixed | Three actions, each a button | D07-WP-AGENTS/compatibility |
| A-107 | P2 | Fixed | Both buttons whole at 320 in Russian | D07-WP-AGENTS/role-changed/320_light_ru.png |
| A-137 | P2 | Fixed | Both columns filled, also on the "changed" pages | D07-JOOMLA-OP/changed |
| A-138 | P2 | Fixed | Served by PactLatch | D07-WHMCS-LIFE/removed/390_dark_ru.png |
| A-139 | P2 | Fixed | All states drawn | D07-EMBED-AGENT/waiting, declined, blocked, duplicate-callback |
| A-140 | P2 | Fixed | Refusal beside approval in all three | D07-EMBED-APPROVAL/summary, narrow, framed |
| A-141 | P2 | Fixed | Both sites of the network, the legacy storage, the client record | D07-WP-SETUP/network, D07-WOO-SETUP/storage-legacy |
| A-142 | P2 | Fixed | Test first, then a separate switch | D07-WOO-SETUP/live-confirm, live |
| A-143 | P2 | Fixed | Rows for revocation, block, role, registration, check | D07-CMS-LOG/entries/1920_light_ru.png |
| A-144 | P2 | Fixed | Plain words for the mode | D07-EXT-CARRIER/level |
| A-145 | P2 | Fixed | Both states with actions | D07-CMS-SETUP/base-path, D07-PRIVATE-SETUP/root-limited |
| Q-006 | P2 | Open | "Refresh", "Try again" and "Continue" inside the frame still carry the PactLatch ring | D07-EMBED-APPROVAL/stale, D07-EMBED-STATUS/stale |
| Q-007 | P2 | Open | Approve is a full width button; "Refuse" is a small grey underlined word under it. DESIGN.md: the refusal is "as easy to reach as the approval" | D07-EMBED-APPROVAL/framed, framed/320_light_ru.png |
| Q-008 | P2 | Fixed | | D07-PRIVATE-OP/last-unit |
| Q-010 | P2 | Fixed | Columns hold at 1920 | D07-WHMCS-OP/invoice/1920_light_ru.png, D07-MAGENTO-OP/changed/1920_light_ru.png |
| Q-011 | P2 | Fixed | | D07-WHMCS-LIFE/update-failed/390_dark_ru.png |
| Q-017 | P2 | Partly | "Demonstration data: nothing was tested" and "Simulation. What the system does next" are still inside the marked box on host pages | D07-WOO-SETUP/storage, D07-WOO-AGENTS/list/768_light_ru.png |
| Q-019 | P2 | Fixed | "12 Feb 2027, 09:45 WET", then "Europe/Lisbon" | D07-EXT-YANDEX/confirmed |
| Q-021 | P2 | Fixed | «Панель управления», no «Админка» or «Конформанс-набор» in the frames opened | D07-WHMCS-SETUP/contract-only/390_dark_ru.png |
| Q-032 | P2 | Fixed | One note, four facts, three rows | D07-WHMCS-SETUP/contract-only |
| Q-038 | P2 | Partly | On `check-ok` the four steps stand below the facts and none is the current one. The last tab is no longer alone in most frames, but it is on Drupal and PRIVATE | D07-PRESTA-SETUP/check-ok/320_light_lv.png, D07-DRUPAL-AGENTS/list-approved/320_light_ru.png |
| N-010 | P2 | Fixed | Own receipt of each host; no embedded page of another shop | D07-*-OP/receipt |
| N-011 | P2 | Fixed | "Reconnect … from the start", no earlier subjects. All ten hosts | D07-*-LIFE/reconnect-fresh |
| N-012 | P2 | Fixed | One clock | as A-023 |
| N-013 | P2 | Partly | The list names the overdue revocation and the waiting registration with links. In the table only Atlas is a link: member-47 (blocked), -61 (paused), -57 and -29 cannot be opened, so nobody can lift the older block | D07-WOO-AGENTS/list |
| N-014 | P2 | Fixed | Two parts, two states | D07-WHMCS-OP/cancelled |
| N-015 | P2 | Fixed | "Asked for" and "Now" on each row | D07-JOOMLA-OP/changed/320_light_lv.png |
| N-016 | P2 | Fixed | "2. Refund: Not started" | D07-PRESTA-OP/refund/320_light_ru.png |
| N-017 | P2 | Fixed | The way out follows the error: "The same terms would meet the same refusal, so new ones are needed", "Drop this step" | D07-EXT-META, -YOUTUBE, -COMMERCE, -BOOKING, -CARRIER external-error |
| N-018 | P2 | Partly | Fixed on content hosts and WooCommerce. Not on the other shops: D07-T-012 | D07-WHMCS-, D07-MAGENTO-, D07-SHOPIFY-AGENTS/compatibility |
| N-019 | P2 | Fixed | The head follows the page | D07-SHOPIFY-LIFE/access-revoked, D07-WHMCS-LIFE/updated/390_dark_ru.png |
| N-020 | P2 | Fixed | Dialog, ink button, focus on the refusal | D07-*-AGENTS/block-confirm |
| N-021 | P2 | Fixed | | D07-EMBED-AGENT/forbidden |
| N-022 | P2 | Partly | Trace ID added. The fields are still cut at 320: "https://id.quayforum.ex", "PACTLATCH_CLIENT_SECRET", "https://quayharbour.exa", and nothing repeats the value | D07-WP-SETUP/connect/320_light_ru.png, D07-WOO-LIFE/move/320_light_ru.png |
| N-023 | P2 | Fixed | Decided 14:20 after the upload; staff number E-0318; the lead of the desk approves; delivery line; an older post | D07-EXT-YOUTUBE/published, -UNKNOWN/inventory-issue, -COMMERCE/reply-approved, -META/observe-only |
| N-024 | P2 | Fixed | Who asked, who approved, "Within 14 days of the capture" | D07-EXT-BILLING/refunded, plan-change |
| N-025 | P2 | Partly | The host's menu is folded to its current word on a phone. The headline still starts near 560 of 640 px, and the records are as long as before | D07-WP-AGENTS/member/320_light_ru.png, D07-EXT-CARRIER/level |
| N-026 | P2 | Fixed | «Восстановить отменённое с этой страницы нельзя» | D07-WOO-OP/cancel-confirm/320_light_ru.png |
| N-027 | P3 | Open | "approve.pactlatch.exam / ple", "L- / 0412", «существующем / у», "author- / 19" in a headline; and now also at 768: D07-T-009 | D07-EMBED-APPROVAL/framed/320_light_ru.png, D07-DRUPAL-AGENTS/block-confirm/320_light_ru.png |
| N-028 | P3 | Partly | Buttons now; no time of the copy | D07-EXT-YANDEX/offline |
| N-029 | P3 | Fixed | The heading uses the word of the tab, old rows have a time | D07-DRUPAL-LOG/entries-accepted/768_dark_lv.png |
| N-030 | P3 | Partly | The clock is right. A box 384 px wide still stands alone in a page of 1280 or 1920 | D07-EMBED-APPROVAL/framed/1920_light_ru.png |
| N-031 | P3 | Fixed | | D07-PRIVATE-SETUP/no-ingress |

Q-050, Q-051, Q-052 (P3): Fixed (D07-WOO-OP/mismatch, D07-WOO-LIFE/update-available, D07-PRIVATE-OP/last-unit). A-028 (P3): cannot tell from frames.

#### 3. New findings

Targets of buttons come from the inventory of the commit; the target frame was opened each time.

| ID | Pri | Screen | State | Evidence | Effect | Fix |
|---|---|---|---|---|---|---|
| D07-T-001 | P1 | D07-*-OP (ten hosts), D07-EMBED-RECEIPT | mismatch; refused, differs, unknown, not-acknowledged, masked, signature-pending | D07-WOO-OP/mismatch: "Test order #1042 … 24.00 EUR", "Open a dispute" goes to D01-DISPUTE/compose: "Flight booking", "You approved 206.00 EUR", "Observed charge 213.00 EUR", op_9f3k7c2a. The embedded receipts go to D01-RECEIPT/refusal, mismatch, unknown, sent-unconfirmed, masked, signature-pending, all about Linnet Air. Only `full` reaches the shop's receipt. The dispute form also speaks to the owner ("You approved") while shop staff pressed the button | The dispute, the main way out of a wrong charge, opens for another purchase and another sum. The page cannot be accepted for a host | Shop states for the dispute and these receipts, with a form for the side of the service; or link each to the order's own page |
| D07-T-002 | P1 | D07-EXT-BILLING, -META, -YOUTUBE, -COMMERCE, -GOOGLE, -YANDEX, -BOOKING, -UNKNOWN | returned, observe-only, captured, refunded, published, event-created, reply-approved, plan-change, external-error, dropped | "Read the facts now" goes to D01-RESULT/pending-verification: "Linnet Air accepted the request". "Open the receipt" goes to "One booking at Linnet Air for 206.00 EUR". D07-EXT-BILLING/plan-change says "60.00 EUR a year", "Refundable for 14 days"; "Open the decision" shows "Stay at Hotel Linden: 299.00 EUR", "This charge cannot be returned". META "Followers only" becomes "members of Quay Forum" | Eight of nine profiles end in another service. For the plan the sum and the right to a refund are contradicted at the decision | One neutral or own result, receipt and decision per class; at least for BILLING and META |
| D07-T-003 | P1 | D07-WOO-OP | changed | D07-WOO-OP/changed: arrival "8 Jan 2027" becomes "15 Jan 2027", shipping 4.50, total 22.50 EUR both times. "See the new terms" opens D07-EMBED-APPROVAL/changed: "Shipping now 6.00 EUR", "Total now 24.00 EUR", no word on the date | The shop sees one change, the owner is asked about another | An embedded state for the date, or make `changed` the shipping price and drop `fee-changed` |
| D07-T-004 | P1 | D07-*-OP (nine hosts) | changed, shipping-changed, audience-changed, revision, recipient | "Ask for a decision again" goes to `awaiting` with the first terms: MAGENTO 33.00 EUR becomes "Asked 14:02 … Total 29.00 EUR"; PRESTA 41.00 becomes 37.00; SHOPIFY 33.50 becomes 32.00; WP revision 8 becomes 7. The page before also says the new terms already "wait for a decision", so the button has no clear purpose | The owner seems to be asked for the withdrawn terms at the old price | A waiting state with the new terms and a new time of asking; say on `changed` whether anyone must press |
| D07-T-005 | P1 | D07-*-AGENTS, D07-WP-LOG | role-changed against member and entries | The change is of 28 Dec, 16:30. WOO, PRESTA, WHMCS: the site allows "Cancel an order: Yes, added" ("Pay an invoice"); the member page of 29 Dec says the role carries "Cancel an order: No". WP is worse: "Prepare a post: No, taken out", "Only reading works", yet member-42 prepares a post on 29 Dec, 14:02, its page says "Prepare a post: Yes", and the journal calls the change "a right added. The site allows more than the owner" while the page says "Differs both ways" | Two pages about access contradict each other; K03 cannot be accepted | One role table. Date the change after the story (30 Dec or later) or let the member page and the journal carry it. Same direction on page and row |
| D07-T-006 | P1 | D07-*-LIFE | mapping-incomplete | "New writes are blocked", "To lift the block: Map the field in setup", field `observed_at`. "Open setup" goes to D07-*-SETUP/check-ok: "Connection verified", no mapping field, "2.1.0" though 2.2.0 is installed, "Changed on this site: Nothing" | The only way out of a full stop of writes ends on a page of success where nothing can be mapped | A setup state with the missing field, then the check again |
| D07-T-007 | P2 | D07-*-SETUP | check-ok | It is the landing of `updated` ("2.2.0", checked 14:10), of `moved` (new address) and of "Enable". It always says "2.1.0", "Checked 13:58", "Next: one test operation", the old address | After an update or a move the check seems to be of the old site | Two variants: after setup, after a change |
| D07-T-008 | P2 | D07-*-SETUP | in-admin | Row actions without a gap: "PactLatchSettingsDeactivate", "SettingsLogsDeactivate", "ConfigurePermissions", "ConfigureDeactivate", «НастроитьОтключить» (WP, WOO, DRUPAL, WHMCS, PRESTA). The host's list with "Contact form" or «Подарочная упаковка» stands inside the box though "Only the marked part is PactLatch"; the menu marks Settings while the page is Plugins | It reads as broken and blurs whose page it is | Gap or bar between the actions; the host's list outside the box; the right menu item |
| D07-T-009 | P2 | D07-WP-, WOO-, MAGENTO-, SHOPIFY-AGENTS | list and all list-* at 768 | "member- / 42", "customer- / 31" on two lines, and the second line with its underline lies on the word "Atlas". WP `moderation` at 1280 splits "member- / 64" and "fulmar. / example" | The one identifier of an agent is broken and partly covered. DESIGN.md: up to 20 characters never split | No wrap in the first column; block display for the linked name |
| D07-T-010 | P2 | D07-WOO-, MAGENTO-, PRESTA-, SHOPIFY-OP | refund-asked | Asked at 14:23; "Open the journal" shows 14:21 as the newest row and "not returned yet". No page shows the refund decided, sent or read back | A return of money has a start and no trace or end | A row for the request; states refunded and refund refused, or an explicit end |
| D07-T-011 | P2 | D07-*-OP, D07-EMBED-RECEIPT | all results, receipt | The agent is only 'An agent with the role "Customer"'. No local name, no operation ID, no receipt ID on the pages, the journal rows or the receipts | Staff cannot match an order with an agent, a journal row or a receipt in PactLatch (op_2d7e4b9a, rcp_9k4s7u2d) | Add the local name, the operation and the receipt ID |
| D07-T-012 | P2 | D07-WHMCS-, MAGENTO-, SHOPIFY-AGENTS | compatibility against list | L3 and L4 for a separate member: "Not offered. An order needs a customer account"; the list and the orders are of "a separate local subject" | The card says the drawn story is impossible | As on WooCommerce |
| D07-T-013 | P2 | D07-WHMCS-OP | payment-confirmed, renewal, foreign-account | "Paid 12.00 EUR" names no payer and no test payment, while the role has "Pay an invoice: No" and `mismatch` says nothing was paid. After "The owner approves" the renewal goes to a signal about the invoice; a renewed service is never shown. "A refusal in the journal" has no such row | The money part of F-34 cannot be followed | Payer, test mark, a page for the renewed service, the missing row |
| D07-T-014 | P2 | D07-EMBED-APPROVAL | summary, framed, narrow | "Your grant: Orders up to 50.00 EUR" beside "Needs your decision" for 22.50 EUR, with no reason. D01-APPROVE/shop-order gives it: the shop wants the first order confirmed | The limit looks broken or useless | The same sentence in the frame |
| D07-T-015 | P2 | D07-EXT-CARRIER | ticket-overdue, then ticketed | "Ticket status last read 14:28: not issued", then "Read the ticket status again" gives "Issued 14:14", "Observed 14:13" | The new reading contradicts the last one | A late variant of `ticketed` |
| D07-T-016 | P2 | D07-EXT-UNKNOWN, -COMMERCE, -CARRIER | observe-only | The page repeats the saved request: UNKNOWN shows issue record iss_3t6y8u with "In stock 1: the last unit" (inventory-issue: "1 before, 0 after"); COMMERCE shows "Asked: Change the delivery address" with "Written by PactLatch: Nothing". CARRIER opens a receipt with "Decided: Alex Morgan" and "Action: Done" | A read-only fact looks like an executed request | Only observed fields; a receipt of an observation |
| D07-T-017 | P2 | D07-WP-, D07-*-AGENTS, D07-*-LOG | member, revocation pages, entries | At 320 a journal is about 5,000 px, each row four lines; a revocation is 12 to 15 equal rows. The one fact has the same weight as the rest | Dense, and it looks generated from a list of fields | State and three facts first, the rest folded; two lines for a row |
| D07-T-026 | P2 | D07-WP-AGENTS against D13-CONNECTIONS/site-blocked | blocked | Here "Blocked at 29 Dec 2026, 14:11", last activity 14:02 (draft prepared). The owner reads "refuses member-42 since 14:10" and "Last action 13:23, draft saved" | The two sides of H1 give two times for one block and one draft | One time for each |
| D07-T-018 | P3 | D07-*-OP, D07-*-LOG | accepted, entries-accepted | "A new version records the acceptance", but the journal has no delivery of it (the cancellation has one) | Small gap in the trace | One row |
| D07-T-019 | P3 | D07-WOO- and other shops, AGENTS | refuse-reason | "Agents are admitted here by invitation of the editors only", written by a "Shop manager" | Copied from the forum | Reason of a shop |
| D07-T-020 | P3 | D07-*-LIFE | update-failed | "2.2.0 was not installed" and "What failed: the check of the connection after the install" | Two accounts of one event | "was installed and taken back" |
| D07-T-021 | P3 | D07-PRIVATE-OP | issue-revoked | Dated 5 Jan 2027 with "Back to the result" of 29 Dec 2026 | Date falls out of the story | Same day or say why |
| D07-T-022 | P3 | D07-WHMCS-LIFE | disabled after updated | `updated` says 2.2.0, `disabled` and its dialog say 2.1.0 | F-34 goes back a version | Same version along the flow |
| D07-T-023 | P3 | D07-EXT-BILLING | level against handoff, returned, interrupted | The ring at "Official sandbox" is closed on some pages and dotted on others | One fact with two tones | One tone |
| D07-T-024 | P3 | D07-*-AGENTS | compatibility | Row label "observe" in lower case beside "L1 Identity"; elsewhere "Observe: read only" | Raw key | The label |
| D07-T-025 | P3 | hosts with a top menu, embeds | 1920 | DRUPAL and WHMCS use the left half of the page, the embedded box a fifth of it; the rest is empty | Looks unfinished | Center, or draw the outline of the host's page |

Seen and not counted, because they are known: second line on buttons («Доступ к корню ограничен»), the nine `forbidden` pages, the registry link of `D07-WOO-OP/mismatch`.

#### 4. Journeys, features, handoff paths

| Path | Result |
|---|---|
| J02 | Holds in D07 step by step: member-42 registered 3 Nov, L2 to L4 on 28 Dec 09:40, sign-in 13:20, right up to 50.00 EUR 13:23, 18.00 + 4.50 = 22.50 EUR, approved 14:12, read back 14:13, op_2d7e4b9a, rcp_9k4s7u2d. The same facts in D16-PROFILES/upgrade and upgraded, D12-CONSENT, D01-APPROVE/shop-order, D01-RESULT/shop-match, D01-RECEIPT/shop, D13-ACTIVITY/basis-order. It breaks on two side paths: changed terms (T-003) and a mismatch (T-001) |
| J01, block and revocation at a site | Holds: member, block-confirm, blocked, list-blocked; revocation of 30 Dec 12:00 to 12:01, revision 12, list-revoked. The older block of member-47 cannot be opened (N-013) |
| F-26 external profile (CARRIER) | level, handoff, returned hold. returned to reserved is not a button: "Read the facts now" leaves for D01-RESULT. reserved, paid, ticketed hold; overdue then ticketed breaks (T-015) |
| Other external profiles | Hold inside D07; break at the first link out (T-002) |
| F-34 host life (WHMCS) | update-available, updated, renewal, signal, payment-confirmed, disable-confirm, disabled, removed are drawn. Breaks: renewal has no result (T-013), version goes back (T-022), mapping-incomplete has no way out (T-006) |
| Move, reconnect, reconnect from the start | Hold on the frames opened; the check after a move is the old one (T-007) |
| Shopify install, revoke, data deletion | Holds |
| R1 | Holds with J01 |
| R7 | Holds: D16-PROFILES/current, upgraded, downgraded, D07-WP-AGENTS/profile-switched and D13-ACTIVITY/profiles show one member-42, versions 1, 2, 3, the last on 29 Dec 14:32. CMS shows the same fall for editor-05 |
| H1 | The step at the site holds as a page; its times differ from the next step (T-026). H2 to H6 have no step in D07 |
| K01 revocation at a site | Holds: received, applied, verified, conflict, overdue, overdue then verified |
| F-19 alternatives in the host | `no-ingress`, `offline-packages`, `last-unit` and `issue-revoked` hold; only the date of the last one is outside the story (T-021) |
| K03 role drift | Breaks at member and journal (T-005) |
| K02, K04 | No page of D07 (simulation and the dispute file belong to D05, D08 and D16). The entry to a dispute from a host breaks (T-001) |
| K05 compatibility card | Holds, with the contradiction on three shops (T-012) |

#### 5. What was opened and what was not

611 frames opened (as contact sheets): 581 of D07, 30 of D01, D11, D12, D13 and D16. They show 540 of the 1317 states of D07.

- Opened at 1280 light English: every state of WooCommerce, of the four embedded screens, all states new since `19ac4dd` in at least one variant, and the external screens except what is listed below.
- Variants opened: 1280_light_en 452, 320_light_ru 32, 390_dark_ru 32, 768_dark_lv 24, 1920_light_ru 17, 320_light_lv 16, 1280_dark_en 13, 768_light_ru 9, 320_light_en 8, 390_light_lv 8.
- Not judged: motion, focus order, keyboard, screen reader, zoom, no-script, real links. Targets are read from the inventory, not pressed. Contrast was not measured.
- Language: I read the Russian and Latvian frames for sense and for breaks. No native check.
- The page widths of all 14,487 D07 frames were read from the files; this shows no page overflow and says nothing about text cut inside a field.

States of D07 with no frame opened by me (same template seen on another host in nearly all cases):

- D07-CMS-AGENTS: blocked, compat-checking, compatibility, empty, error, forbidden, loading, moderation, offline, partial, refuse-reason, refused, removed-data, reopen, review-asked, revocation-applied, revocation-conflict, revocation-overdue, revocation-received, revocation-unverified, role-narrowed, stale
- D07-CMS-LIFE: disable-confirm, disabled, erase-confirm, error, exported, forbidden, history-erased, loading, mapping-incomplete, move, move-not-sent, offline, reconnect, reconnect-not-sent, removed, reopen, stale, uninstall-confirm, update-available, update-failed, updated, updating
- D07-CMS-LOG: empty, error, error-entry, filtered, forbidden, loading, offline, reopen, stale
- D07-CMS-OP: accepted, cancel-confirm, cancelled, committed, draft, error, forbidden, loading, offline, recheck, reopen, signal, stale
- D07-CMS-SETUP: check-failed, check-ok, checking, error, forbidden, invalid, live, live-confirm, loading, not-sent, offline, permissions, permissions-not-saved, reopen, requirements-failed, stale, test-mode
- D07-DRUPAL-AGENTS: blocked, compat-checking, empty, error, forbidden, list, loading, moderation, offline, partial, profile-switched, refuse-reason, refused, removed-data, reopen, review-asked, revocation-applied, revocation-conflict, revocation-overdue, revocation-received, revocation-unverified, role-narrowed, stale
- D07-DRUPAL-LIFE: disable-confirm, erase-confirm, error, exported, forbidden, history-erased, loading, mapping-incomplete, move, move-not-sent, moved, offline, reconnect, reconnect-not-sent, removed, reopen, stale, uninstall-confirm, update-available, update-failed, updated, updating
- D07-DRUPAL-LOG: empty, error, error-entry, filtered, forbidden, loading, offline, reopen, stale
- D07-DRUPAL-OP: accepted, awaiting, cancel-confirm, cancelled, draft, error, forbidden, loading, offline, recheck, reopen, signal, stale
- D07-DRUPAL-SETUP: check-ok, checking, connect, error, forbidden, installed, invalid, live, live-confirm, loading, not-sent, offline, permissions, permissions-not-saved, reopen, requirements-failed, stale, test-mode
- D07-EXT-BILLING: error, forbidden, loading, offline, reopen, stale
- D07-EXT-BOOKING: error, offline
- D07-EXT-CARRIER: error, forbidden, loading, offline, reopen
- D07-EXT-COMMERCE: error, forbidden, loading, offline, reopen, stale
- D07-EXT-GOOGLE: dropped, error, forbidden, loading, offline, reopen, stale
- D07-EXT-META: forbidden, stale
- D07-EXT-UNKNOWN: error, forbidden, interrupted, loading, offline, reopen, stale
- D07-EXT-YANDEX: error, forbidden, loading, stale
- D07-EXT-YOUTUBE: error, forbidden, loading, offline, reopen, stale
- D07-JOOMLA-AGENTS: blocked, compat-checking, empty, error, forbidden, list, loading, moderation, offline, partial, profile-switched, refuse-reason, refused, removed-data, reopen, review-asked, revocation-applied, revocation-conflict, revocation-overdue, revocation-received, revocation-unverified, role-narrowed, stale
- D07-JOOMLA-LIFE: disable-confirm, disabled, error, exported, forbidden, history-erased, loading, mapping-incomplete, move, move-not-sent, moved, offline, reconnect, reconnect-not-sent, removed, reopen, stale, uninstall-confirm, update-available, update-failed, updated, updating
- D07-JOOMLA-LOG: empty, entries, error, error-entry, filtered, forbidden, loading, offline, reopen, stale
- D07-JOOMLA-OP: accepted, awaiting, cancel-confirm, committed, draft, error, forbidden, loading, offline, recheck, reopen, signal, stale
- D07-JOOMLA-SETUP: check-failed, check-ok, checking, connect, error, forbidden, installed, invalid, live-confirm, loading, not-sent, offline, permissions, permissions-not-saved, reopen, requirements-failed, stale, test-mode
- D07-MAGENTO-AGENTS: blocked, compat-checking, empty, error, forbidden, loading, moderation, offline, partial, profile-switched, refuse-reason, refused, removed-data, reopen, review-asked, revocation-applied, revocation-conflict, revocation-overdue, revocation-received, revocation-unverified, role-changed, role-narrowed, stale
- D07-MAGENTO-LIFE: disable-confirm, disabled, erase-confirm, error, exported, forbidden, history-erased, loading, mapping-incomplete, move, move-not-sent, moved, offline, reconnect, reconnect-not-sent, reopen, stale, uninstall-confirm, update-available, update-failed, updated, updating
- D07-MAGENTO-LOG: empty, entries, error, error-entry, filtered, forbidden, loading, offline, reopen, stale
- D07-MAGENTO-OP: accepted, cancel-confirm, draft, error, forbidden, loading, offline, recheck, reopen, signal, stale
- D07-MAGENTO-SETUP: check-failed, check-ok, checking, connect, error, forbidden, installed, invalid, live, live-confirm, loading, not-sent, offline, permissions-not-saved, reopen, requirements-failed, stale, test-mode
- D07-PRESTA-AGENTS: blocked, compat-checking, compatibility, empty, error, forbidden, list, loading, moderation, offline, partial, profile-switched, refuse-reason, refused, removed-data, reopen, review-asked, revocation-applied, revocation-conflict, revocation-overdue, revocation-received, revocation-unverified, role-narrowed, stale
- D07-PRESTA-LIFE: disable-confirm, disabled, erase-confirm, error, exported, forbidden, history-erased, loading, mapping-incomplete, move, move-not-sent, moved, offline, reconnect, reconnect-not-sent, removed, reopen, stale, update-available, update-failed, updated, updating
- D07-PRESTA-LOG: empty, entries, error, error-entry, filtered, forbidden, loading, offline, reopen, stale
- D07-PRESTA-OP: accepted, cancel-confirm, cancelled, changed, committed, draft, error, forbidden, loading, offline, recheck, reopen, signal, stale
- D07-PRESTA-SETUP: check-failed, checking, connect, error, forbidden, installed, invalid, live, live-confirm, loading, not-sent, offline, permissions, permissions-not-saved, reopen, requirements-failed, stale, test-mode
- D07-PRIVATE-AGENTS: blocked, compat-checking, empty, error, forbidden, list, loading, moderation, offline, partial, profile-switched, refuse-reason, refused, removed-data, reopen, review-asked, revocation-applied, revocation-conflict, revocation-overdue, revocation-received, revocation-unverified, role-changed, role-narrowed, stale
- D07-PRIVATE-LIFE: disable-confirm, disabled, erase-confirm, error, exported, forbidden, history-erased, loading, mapping-incomplete, move, move-not-sent, moved, offline, reconnect, reconnect-not-sent, removed, reopen, stale, uninstall-confirm, update-available, updated, updating
- D07-PRIVATE-LOG: empty, entries, error, error-entry, filtered, forbidden, loading, offline, reopen, stale
- D07-PRIVATE-OP: accepted, awaiting, cancel-confirm, changed, committed, draft, error, forbidden, loading, offline, recheck, reopen, signal, stale
- D07-PRIVATE-SETUP: check-ok, checking, connect, error, forbidden, invalid, live, live-confirm, loading, not-sent, offline, permissions, permissions-not-saved, reopen, requirements-failed, stale, test-mode
- D07-SHOPIFY-AGENTS: blocked, compat-checking, empty, error, forbidden, loading, moderation, offline, partial, profile-switched, refuse-reason, refused, removed-data, reopen, review-asked, revocation-applied, revocation-conflict, revocation-overdue, revocation-received, revocation-unverified, role-changed, role-narrowed, stale
- D07-SHOPIFY-LIFE: disable-confirm, erase-confirm, error, exported, forbidden, history-erased, loading, mapping-incomplete, move, move-not-sent, offline, reconnect-not-sent, reopen, stale, uninstall-confirm, update-available, update-failed, updated, updating
- D07-SHOPIFY-LOG: empty, error, error-entry, filtered, forbidden, loading, offline, reopen, stale
- D07-SHOPIFY-OP: accepted, cancel-confirm, cancelled, committed, draft, error, forbidden, loading, offline, recheck, reopen, signal, stale
- D07-SHOPIFY-SETUP: check-failed, check-ok, checking, connect, error, forbidden, invalid, live, live-confirm, loading, not-sent, offline, permissions, permissions-not-saved, reopen, requirements-failed, stale, test-mode
- D07-WHMCS-AGENTS: blocked, compat-checking, empty, error, forbidden, loading, moderation, offline, partial, refuse-reason, refused, removed-data, reopen, review-asked, revocation-applied, revocation-conflict, revocation-overdue, revocation-received, revocation-unverified, role-narrowed, stale
- D07-WHMCS-LIFE: erase-confirm, error, exported, forbidden, history-erased, loading, move, move-not-sent, moved, offline, reconnect, reconnect-not-sent, reopen, stale, uninstall-confirm, updating
- D07-WHMCS-LOG: empty, error, error-entry, filtered, forbidden, loading, offline, reopen, stale
- D07-WHMCS-OP: accepted, cancel-confirm, error, forbidden, loading, offline, recheck, reopen, signal, stale
- D07-WHMCS-SETUP: check-failed, check-ok, checking, connect, error, forbidden, installed, invalid, live-confirm, loading, not-sent, offline, permissions-not-saved, reopen, requirements-failed, stale, test-mode
- D07-WP-AGENTS: compat-checking, empty, error, forbidden, loading, offline, partial, refuse-reason, refused, removed-data, reopen, review-asked, revocation-applied, revocation-overdue, revocation-received, revocation-unverified, role-narrowed, stale
- D07-WP-LIFE: disable-confirm, erase-confirm, error, exported, forbidden, history-erased, loading, move, move-not-sent, offline, reconnect-not-sent, reopen, stale, uninstall-confirm, update-failed, updated, updating
- D07-WP-LOG: empty, error, error-entry, filtered, forbidden, loading, offline, reopen, stale
- D07-WP-OP: error, forbidden, loading, offline, reopen, stale
- D07-WP-SETUP: check-failed, checking, error, forbidden, invalid, live-confirm, loading, not-sent, offline, permissions-not-saved, reopen, requirements-failed, stale, test-mode

<a id="d08"></a>

### D08 · Channels: third audit

Reviewer: d08, fresh. Evidence: frames of run 52943283717 on commit 5642069. Frame paths are relative to `run2/frames/`. Where no frame is named, the frame is `1280_light_en`, or `html_600_light_en` for an email.

#### 1. Verdict

The group is close, but not ready for approval: all three P0 of the second audit are fixed, and the terminal, the agent messages and the result emails are clear and truthful about unknown outcomes. Five P1 remain, and each is a message or a sheet that says something other than the page about the same event.

The three worst things:

1. The printed dispute packet names the person's three other services to the airline, beside a line that says the airline does not see their names (D08-T-001).
2. The email about a revoked grant says Linnet Air stored a notice and has not confirmed; every page says there is nothing to confirm (D08-T-002).
3. The J07 email says it is not known whether money was taken, while the pages of the same operation say "Charge confirmed 206.00" (D08-T-004).

How it looks: the emails are nearly all one mould (headline, two sentences, a ruled list, one button), so a refusal, a loss and a success look alike until read. Receipts on paper look half empty, and the dispute packet is five nearly empty sheets. The terminal and agent messages are the best part of the group.

#### 2. Earlier findings

##### Rows of the second audit

| ID | Verdict | What the frame shows | Frame |
|---|---|---|---|
| D08-N-001 | Fixed | The request already on its way is named. | D08-EMAIL-IDENTITY/revocation-progress |
| D08-N-002 | Fixed | The group sums agree with D01-GROUP. | D08-PRINT/multi-page/A4_en |
| D08-N-003 | Fixed | The basis is the one-time permission. | D08-PRINT/dispute-packet/A4_en |
| D08-N-004 | Fixed | 199.00 EUR, revision 1, the same as D01-APPROVE/one-time. | D08-EMAIL-DECISION/one-time |
| D08-N-005 | Fixed | The reason fits the price and the grant. | D08-EMAIL-DECISION/one-time |
| D08-N-006 | Fixed | The overdue sites agree with the page. | D08-EMAIL-IDENTITY/revocation-overdue |
| D08-N-007 | Fixed | No active decision button without a connection. | D08-LIVE-NOTICE/offline, stale |
| D08-N-008 | Fixed | The agreed terms and the change are in order. | D08-EMAIL-DECISION/changed |
| D08-N-009 | Fixed | Choice, masked preparation and masked result follow each other. | D08-EXPORT-RECEIPT/choose, generating-masked, redacted |
| D08-N-010 | Partly | `refusal` keeps its heading. Receipts still take three half empty sheets. In `masked` and `unknown`, sheet 3 starts with Sequence and Signature rows without their heading. Sheet 2 of the packet starts the same way. | D08-PRINT/masked/A4_en, masked/A4_ru, unknown/A4_en, dispute-packet/A4_en |
| D08-N-011 | Fixed | The number and the kinds of statements agree with D14. | D08-PRINT/dispute-packet/A4_en |
| D08-N-012 | Fixed | 15:30, open until 30 Dec 15:30. | D08-EMAIL-OPS/export-ready |
| D08-N-013 | Partly | Times are right. "Sequence 2, after 1: revision 1 shown, 14:02 EET" still leaves out the consent of 14:04 that the same sheet calls void. | D08-PRINT/terms-changed/A4_en |
| D08-N-014 | Fixed | No verify command on an unsigned sheet. | D08-PRINT/unknown/A4_en |
| D08-N-015 | Fixed | The row "Charged" is there. | D08-PRINT/delivery-pending/A4_en |
| D08-N-016 | Fixed | Parts are lighter than items. | D08-PRINT/multi-page/A4_en |
| D08-N-017 | Fixed | The page is 320 px wide and the button is whole. | D08-EMAIL-IDENTITY/not-delivered/html_320_light_ru |
| D08-N-018 | Fixed | The page speaks to the reader. | D08-LIVE-NOTICE/decision |
| D08-N-019 | Fixed | The limit is said to be in the account only. | D08-AGENT-MSG/unavailable/en |
| D08-N-020 | Partly | Still in the text face: the 128 character operation, pkt_6r1y4b, cred_test_ci_41, kid_2026_11 and kid_2026_08. | D08-EMAIL-RESULT/extremes; D08-EMAIL-OPS/export-ready, export-expired; D08-EMAIL-ADMIN/credential-created, key-rotated |
| D08-N-021 | Open | Labels still take half of the width at 320. A Latvian date takes three lines. | D08-INBOX/unread/320_light_ru, 320_light_lv |
| D08-N-022 | Fixed | "Decide by" is there. | D08-AGENT-MSG/partial-group/en |
| D08-N-023 | Partly | "3 of 3 shown" still ends with "Show all" in two states. | D08-INBOX/decision, grouped |
| D08-N-024 | Partly | The paused mailbox is explained. The table says "Atlas: a key was rotated" is "in your notifications", and no inbox list has it. | D08-INBOX/delivery, all |
| D08-N-025 | Fixed | One instance in both messages. | D08-EMAIL-IDENTITY/confirm-ownership, D08-AGENT-IDENTITY/needs-owner |
| D08-N-026 | Fixed | The link lives as long as the transfer. One colon. | D08-EMAIL-IDENTITY/transfer-request |
| D08-N-027 | Fixed | "one operation, four facts"; `apply` names the 3 ambiguous keys. | D08-CLI-COMMON/operation-status, D08-CLI-MIGRATE/apply |
| D08-N-028 | Partly | The masked file name is right. Sheets are still on coloured paper. | D08-PRINT/masked/A4_en |
| D08-N-029 | Fixed | The promise without a control is gone. | D08-EXPORT-RECEIPT/choose, ready |
| D08-N-030 | Partly | Whole at 1920, still cut at 768: «Только непрочит», «Прочитанные и н». | D08-INBOX/unread/768_light_ru |
| D08-N-031 | Fixed | «Запрос в авиакомпании: Скрыто» stands in its place. | D08-PRINT/masked/A4_ru |

##### Older rows that were not closed, and the shared facts I looked at again

| ID | Verdict | What the frame shows | Frame |
|---|---|---|---|
| A-013 | Fixed | "Whom to ask" fits the case where it is shown (`LINK/forbidden` has none, see D08-T-021). | D08-NOTIF-PREFS/forbidden |
| A-015 | Fixed | The loading page keeps the shape of the page. | D08-EXPORT-RECEIPT/loading |
| A-120, A-121, A-132, A-146 | Fixed | The terminal and the email agree on 30 Dec, 12:00. `stored_at` and `checked_at` are apart. `--packet` is in the help. The same four hidden fields everywhere. | D08-CLI-REVOKE/json, D08-CLI-COMMON/help, D08-EXPORT-RECEIPT/redacted |
| A-149 | Worse | The second audit took "Notice stored, not confirmed" for the fix. The pages have since settled that Linnet Air has nothing to confirm, and the email did not follow: D08-T-002. | D08-EMAIL-GRANT/revoked |
| A-156, A-157 | Fixed | The two change emails are two situations; page and group sums are right. | D08-EMAIL-DECISION/changed, D08-PRINT/multi-page/A4_en |
| Q-004 | Fixed | "Now" is bold. | D08-EMAIL-DECISION/changed |
| Q-015 | Partly | Link terms are better. Every email still has the same mould. | all D08-EMAIL-* |
| Q-037 | Partly | "No email is sent" still stands under "A message as a mail program shows it", with two tabs that show the same page. | D08-EMAIL-IDENTITY/not-delivered |
| Q-055 | Fixed | The address breaks at the slashes. | D08-EMAIL-RESULT/indeterminate/html_320_light_ru |

A-147, A-148, A-152, A-153, A-154, A-155, A-158 to A-161, A-005, A-014, A-016, A-018, A-019, A-021, A-025, A-026, Q-005, Q-009, Q-020, Q-021, Q-053 and Q-054 were already Fixed. I saw nothing in the frames I opened that undoes them, but I did not check them one by one. A-006, A-008 and A-009 cannot be told from frames.

#### 3. New findings

Priority goes by effect. Two pages that disagree are P1 when the difference is money, access, an outcome, or who changed the rules, and P2 otherwise.

| ID | Priority | Screen | State | Evidence | Effect | Fix |
|---|---|---|---|---|---|---|
| D08-T-001 | P1 | D08-PRINT | dispute-packet | A4_en and Letter_en, sheet 3, "Left out": "Connections at Quay Forum, Hotel Linden and Paper Lantern", then: The recipient reads "other services", without their names. D14-PACKET/exported says the file holds "a page to read and print"; D14-PACKET/recipient-view promises "no other service appears in it". | The sheet handed to Linnet Air tells it where else the agent is connected. Breaks AC-158 and K04. If this sheet is what the recipient gets, the owner may call it P0. | Print "Other services", exactly as the recipient view. If a sheet for the sender is wanted, make it a second document and say so on it. |
| D08-T-002 | P1 | D08-EMAIL-GRANT | revoked | EN, and RU in the same sense: "Linnet Air: Notice stored, 29 Dec 14:13. Not confirmed: no check has shown yet that it refuses Atlas". D12-GRANT/revoked and D13-REVOKE/result: "Nothing to confirm". D01-RESULT/revoked-after-send: "Not needed: the grant ended at PactLatch at once". D08-CLI-REVOKE: "No account there, nothing to confirm". The sent booking is "Sent, not verified yet" in the email and "Outcome not known yet" on the pages. | The person waits for a confirmation that will never come, or thinks access is still open. | Use the words of D13-REVOKE/result for both rows, in the HTML and the text, in three languages. |
| D08-T-003 | P1 | D08-EMAIL-GRANT | budget-low | "Atlas used 299.00 EUR of 300.00 EUR", "1.00 EUR left at Hotel Linden". D12-GRANT/hotel-booked: that stay was allowed "By you, once". D13-ACTIVITY/basis-hotel: grt_5e1h3k "Not used: it covers only a stay with free cancellation". D12-GRANT/budget-low is about Linnet Air: 226 of 250, 24.00 left, both bookings used. | The email reports spending from a grant that was not used. The person may raise or close the wrong grant. | Write it for Linnet Air: 226.00 of 250.00 EUR, 24.00 EUR left, 2 of 2 bookings used. |
| D08-T-004 | P1 | D08-EMAIL-RESULT | indeterminate, in J07 step 5 | "Whether the flight is booked and whether money was taken is not known", "Answer: Not received". For the same operation D01-RESULT/stages and D13-ACTIVITY/flight-open say "Paid, the ticket is not confirmed", "Charge confirmed 206.00". The status table of flows.md also sends `pending_verification` to this email, while D01-RESULT/pending-verification says "Linnet Air accepted the request at 14:12". | In the journey about a charge without a ticket, the email denies knowing the charge. Two states have no true message. | Add an email "Paid, the ticket is not confirmed" for J07 and one for "Accepted, not verified yet", and point the table at them. Check D08-AGENT-MSG/indeterminate ("Linnet Air did not answer"), which the table uses for the same state. |
| D08-T-005 | P1 | D08-EMAIL-ADMIN | policy-published | "Published by: Mara Lind", "29 Dec 2026, 14:10 EET", sent to idris@fernhill.example. D05-POLICY-PUBLISH/rolled-back: version 8, author "Idris Vale", rolled back 29 Dec 2026, 14:10. | Two names for one change of the rules. Idris is told that someone else did what he did himself. | Name Idris Vale and send it to Mara Lind, or make the page Mara's. |
| D08-T-006 | P2 | D08-EMAIL-RESULT | recovered | "Acknowledged: Linnet Air, 14:25" (D01-RESULT/recovered says the same). D06-REDELIVER/acknowledged gives that acknowledgment, 14:25, to `https://erp.fernhill.example/events`. | One acknowledgment has two receivers in J04 and R5. | Decide who received the repeat and use one name. |
| D08-T-007 | P2 | D08-EMAIL-DECISION | second-approver | "You can approve, refuse or ask for other terms there". D01-APPROVE/two-person-second has only Approve and Refuse. | The second person looks for an action that is not there (F-15). | Drop "ask for other terms", or add it to the page. |
| D08-T-008 | P2 | D08-EMAIL-IDENTITY, D08-CLI-REVOKE | revocation-progress, one-of-three | At 12:01 neither says overdue. D13-REVOCATION/summary-1-of-3 for the same count shows Hotel Linden and Paper Lantern "Overdue since 12:00:30". The email promises "the same words as the page of the revocation and as the terminal". | The share is right, the urgency is missing. | Add the overdue time to both rows, or take the email's clock before 12:00:30. |
| D08-T-009 | P2 | D08-NOTIF-PREFS | default, saved | "Access and grants: Account only", "Your role: Account only", yet the grant and role emails go to people with these kinds. No kind names the follow-up of a revocation. No email links to the settings. | The settings do not explain the mail that arrives, and there is no way from a mail to them. | Match the defaults to the emails drawn, add the revocation kind, put a settings link in the email footer. |
| D08-T-010 | P2 | D08-EXPORT-RECEIPT | choose | EN 1280 and 1920_light_ru: two accent buttons, "Prepare the signed file" and "Open the printable view". The second has no description. | The main action is not clear. | One accent button; make print the outlined one with a line of its own. |
| D08-T-011 | P2 | D08-EXPORT-RECEIPT | offline, stale | The two file buttons vanish. Only a dashed "Open the printable view" is left. | The person cannot see what is unavailable or why. Other pages keep such actions in place with a reason. | Keep both in place, unavailable, with the reason. |
| D08-T-012 | P2 | D08-EMAIL-ACCESS | invite | "Idris Vale, an administrator"; D04-INVITE/valid says the same. D05-MEMBERS: Idris Vale is Owner, Mara Lind is Administrator. | The invited person is told the wrong role of the inviter (F-09). | "Idris Vale, the owner". |
| D08-T-013 | P2 | D08-EMAIL-ACCESS | recovery | "It comes as text only" above an HTML version. | One of the two is not true. | Show the text only, or drop the sentence. |
| D08-T-014 | P2 | D08-PRINT | dispute-packet | "Stated by: You" on a sheet Linnet Air reads. The footer checks `packet.zip`; the file is `packet-pkt_6r1y4b.zip`. The purpose is "Dispute about the charge…" here and "Settle this dispute" in D14. | "You" means the airline to its reader. The printed command fails as typed. | "The owner of traveler-63", the real file name, one purpose text. |
| D08-T-015 | P2 | D08-EMAIL-RESULT, D08-AGENT-MSG | denied | Preview line "Nothing was sent to the airline"; agent: "Nothing was sent to Linnet Air". The same email lower down: "No command. Only the refusal receipt." D01-RESULT/denied: "Linnet Air received only the receipt of the refusal". | The one line shown in the mail list is false about what the airline holds. | "No order was sent and nothing was charged." |
| D08-T-016 | P2 | D08-INBOX | all, delivery | "Every notification you have", 5 of 5, lacks the 14:02 "Needs your decision" that `delivery` lists. `delivery` shows 3 of 5 and does not say so. The sign-in of 28 Dec is "Read" at 14:02 and "New" later. No hotel or guidebook result is listed. | "Every" is not true, and the read mark goes backwards. | One list for all states, and "3 of 5" on the delivery table. |
| D08-T-017 | P3 | D08-LINK | expired | "for 24 hours at most"; invitation and transfer links are valid until 5 Jan 2027. | A small untruth. | Say how long this link lived. |
| D08-T-018 | P3 | D08-LIVE-NOTICE, D08-INBOX | delivered, grouped | "on the third attempt" at 14:13, while the main story has the first attempt acknowledged at 14:13. "Open the result" stands on the page of the result. | Reads as another operation. | Use the pending branch's times; drop the link. |
| D08-T-019 | P3 | D08-EMAIL-RESULT | hotel-committed, sold-out | Only the day of the check and the acknowledgment. The pages have 14:09 and 14:13. The design record explains this only for `committed`. | Harder to match with the history. | Give the minute, or widen the rule. |
| D08-T-020 | P3 | D08-EXPORT-RECEIPT | ready, reopen | "saved to this device" cannot be known by the page. "The choice is as you left it" stands without a choice. | Claims more than the page knows. | "The download was started"; show the choice. |
| D08-T-021 | P3 | D08-LINK, D08-LIVE-NOTICE | forbidden | The link page prints `/l/lnk_8q2v5n` in full and has no "Whom to ask". The notice shows "/org/…/…" on a personal page. | No next step for a person signed in under the wrong account. | Mask the address, add whom to ask, use a personal address. |
| D08-T-022 | P3 | D08-PRINT, D08-EMAIL-RESULT | terms-changed, partial, review | `terms-changed` has no "Charged: Nothing". `partial`: "Limit: 190.00 EUR left of the grant" does not say why it matters. `review`: "until the deadline below", but the row is above. | Small doubts about money and time. | Add the row; name the grant and that it was not used; "until 14:40". |
| D08-T-023 | P3 | D08-EMAIL-IDENTITY | appeal-result | "the record did not say so", while the D13 and D06 pages already show it overdue. APL-0462 is in the text face. | The reason for the decision does not fit the pages. | Say what the record lacked at 12:14; code face. |
| D08-T-024 | P3 | D08-AGENT-MSG | needs-decision, unavailable | One says "Your grant has 190.00 EUR left", the other says the limit is shown only in the account. | Two rules for one fact in a chat. | One rule for amounts of grants in agent messages. |
| D08-T-025 | P3 | design/flows.md | status table | `sold_out` has "none" for the email, though D08-EMAIL-RESULT/sold-out exists and J08 uses it. | The handoff table is wrong. | Name the state. |

Totals: P0 0, P1 5, P2 11, P3 9.

Checked and not findings: D08-PRINT/unknown agrees with D01-RECEIPT/unknown. By the pixel sizes of the files, no D08 frame is wider than its window at 320, 390, 600, 768, 1280 or 1920.

##### Seen outside D08

- D06-OPERATION/indeterminate, D06-OPERATION/pending-verification and D06-RECONCILE/match: "Not part of a group". D01 shows the same flight with "Group: Partly done", D06-REDELIVER/acknowledged says "All items done".
- D01-APPROVE/one-time: "30 minutes left" to 14:40 means 14:10, but revision 1 was replaced at 14:06.
- D03-VERIFY/valid and packet-verdicts check the samples rcp-demo-0001 and pkt-demo-0007, not the receipt and the packet of the journeys. The sample packet is "Complete"; D14 says 1 original is missing. D03 takes "JSON up to 1 MiB"; the export is a .zip.
- D05-TEST: in J08 the private unit becomes an airline seat on the buyer's page and in the email.
- D13-REVOKE/result: "Flight, 206.00 EUR" and `op_9f3k7c2a` run together without a space.

#### 4. Journeys, features, handoff

| Path | Result |
|---|---|
| J03 | Holds. 516.50 EUR and 317.50 EUR agree up to D08-EMAIL-RESULT/partial. |
| J04, R5 | Hold: charged once, found in the records. The receiver at 14:25 differs (D08-T-006), and so does the group label in D06. |
| J05 | Holds up to 3 of 3 in D08-EMAIL-IDENTITY/revocation-complete. The 12:01 email lacks the overdue mark (D08-T-008). |
| J07 | **Breaks at step 5**, D08-EMAIL-RESULT/indeterminate: the charge is confirmed on the page and unknown in the email (D08-T-004). |
| J08 | Holds: nothing carried out, nothing charged. The goods change from a unit to a seat between D05 and the buyer. |
| H2 | Holds: 299.00 EUR, one-time, matched, acknowledged. The minutes are missing (D08-T-019). |
| H4 | Holds: APL-0462, filed 12:20, decided 31 Dec 11:00. Wording: D08-T-023. |
| F-02, F-27 | Hold from the message through the link to the protected form. |
| F-03 (refusal) | Holds, except the preview line (D08-T-015). |
| F-04 | **Breaks at step 8**, D08-EMAIL-GRANT/revoked (D08-T-002). |
| F-09 | Holds; wrong role of the inviter (D08-T-012). |
| F-10 | Holds, including the check in the terminal. |
| F-15 | Step 3 promises an action that step 4 does not have (D08-T-007). |
| F-17 | **Breaks at step 8**, D08-EMAIL-GRANT/budget-low (D08-T-003). |
| K01 | Holds in the terminal, the emails and the pages: stored is never shown as confirmed. Exceptions: D08-T-002 and D08-T-008. |
| K04 | **Breaks on paper**, D08-PRINT/dispute-packet (D08-T-001). The export email holds. |
| K02, K03, K05 | Not checked as features. I only saw the D08 rows that touch them. |
| Handoff status table | Wrong for `pending_verification` (D08-T-004) and `sold_out` (D08-T-025). The other rows were read, not each compared with its frames. |

#### 5. What I did not open

- Opened: 295 frames, 227 of the 1080 of D08 and 68 of other groups. Every D08 state was opened in at least one frame, most often English, light: 1280 px for pages, 600 px HTML for emails, 80 columns in colour for the terminal, A4 for print.
- Not opened: the other 853 D08 frames. That is most of the Russian and Latvian, dark, 320, 390, 768 and 1920 frames; nearly all plain-text emails (7 opened) and dark emails (2); terminal frames without colour, at 120 columns or in RU and LV beyond 2; Letter sheets except the packet; RU sheets except `masked` and `refusal`; every LV sheet.
- So "the text version says the same as the HTML" and "dark theme is right" are checked only on those few frames.
- Flow alternatives in other groups were opened only where a D08 message had to be compared.
- Pictures cannot show focus, keyboard order, screen reader output, real mail programs or a real printer.
- I am not a native editor of Russian or Latvian. I compared facts and looked for cut text, not style.
- No build, test, render or browser was run. The repository was not changed.

<a id="d10-d11-d16"></a>

### D10, D11 and D16: third audit (reviewer d10-d11-d16)

Commit `5642069`, frames of CI run 52943283717. I read files and opened pictures. I ran nothing and changed nothing in the repository. Frame paths below are relative to `run2/frames/`. Where a row names no variant, the frame is `1280_light_en.png`.

#### 1. Verdict

The groups are much better than at the second audit: 61 of the 69 earlier P0 to P2 findings are fixed, no page is wider than its window, and transfers and stops now tell what PactLatch did apart from what each service confirmed. They are not ready to accept, because one refusal path still turns "we do not know" into "nothing was created", and three journeys contradict themselves at a step.

The three worst things:

1. After "No answer came", Cancel says that nothing was sent and that no account exists (D11-REGISTER), and "Keep it private" says that nothing is public (D10-CARD). The page has just said that this is not known. (D11-T-001)
2. A person who has just granted two rights presses "Return to Quay Forum" and reads "No right is in force yet". (D11-T-002)
3. The proof of a domain still shows two unlabelled code boxes. In English and Russian the address of the file is written nowhere. (D10-N-009, still open)

#### 2. Earlier findings (P0, P1, P2 of the second audit)

| ID | Was | Verdict | What I see now | Frame |
|---|---|---|---|---|
| D10-N-001 | P0 | Fixed | "PactLatch gives it no access until you connect a service", "End confirmed at 1 of 3", one row per service. The incoming side says that each service confirms on its own. | D10-TRANSFER/accepted, D10-TRANSFER/incoming |
| D10-N-002 | P1 | Fixed | The new owner lands on a page of his own: Noor Haddad, "None yet", "None can act yet". | D10-AGENT/after-transfer, D10-AGENT/no-access |
| D10-N-003 | P1 | Fixed | Name and status stand under each other at 320 in Russian. | D10-AGENT/revoked/320_light_ru, D10-TRANSFER/completed/320_light_ru, D10-INSTANCES/revoked/320_light_ru |
| D10-N-004 | P1 | Fixed | The table fits at 768. The reasons have a section of their own, "Why". | D16-SIMULATION/ready/768_light_ru, D16-SIMULATION/partial/768_dark_lv |
| D10-N-005 | P1 | Fixed | All fit. The PNG widths of all 3,080 frames of my 18 screens equal their window. | D16-WIZARD/done/320_light_ru, D16-SANDBOX/service-side/320_light_ru, D16-PROFILES/upgraded/320_light_ru, D11-SIGNIN/suspended/320_light_ru |
| D10-N-006 | P1 | Fixed | "Restore Server" and "Revoke Server". | D10-INSTANCES/list |
| D10-N-007 | P1 | Fixed | The earlier rights are told in the past: "had: may act at all 4 services". | D10-INSTANCES/revoked |
| D10-N-008 | P1 | Partly | The notice is right everywhere: "It is not known whether PactLatch received this." The refusal beside it still says that nothing happened. See D11-T-001. | D11-REGISTER/not-sent, D10-CARD/publish-not-sent |
| D10-N-009 | P1 | **Open** | Two code boxes, no label on either, no file address in English or Russian. The radio says "File at a well-known address". Only the Latvian radio names `/.well-known/pactlatch-domain.txt`. The label exists in `d10.ts` and is not drawn. | D10-PUBLISHERS/verify, verify/390_dark_ru, verify/320_light_ru, verify/320_light_lv |
| D10-N-010 | P1 | Partly | "Open the connection settings" is there. The page it opens is step 2 of a first installation, it has one field "Issuer" and no list, and the field already holds `https://id.quayforum.example`, the issuer said to be missing. | D16-WIZARD/metadata-failed, D07-WP-SETUP/connect |
| D10-N-011 | P1 | Fixed | The next page says L3 and L4 "Switched off now", version 3, 14:32, as the page before it. | D16-PROFILES/downgraded, D07-WP-AGENTS/profile-switched |
| D10-N-012 | P1 | Fixed | "None given", "Not asked yet". The state after the owner decides is drawn. | D16-PROFILES/upgraded, D16-PROFILES/right-given |
| D10-N-013 | P1 | Fixed | The hotel and the shop open with their own connection chosen. Linnet Air opens its own grant. | D13-REVOKE/scope-hotel, scope-shop, confirm-one |
| D10-N-014 | P1 | Fixed | "Prove a domain" on the list and on the empty page. | D10-PUBLISHERS/list, empty/390_dark_ru |
| D10-N-015 | P1 | Fixed | One text on both pages: "Errands for one person: travel, stays and small orders". | D10-CARD/published, D14-DIRECTORY/card |
| D10-N-016 | P1 | Fixed | "Created: Not known yet", and a state for a lost answer. | D11-REGISTER/submitting, outcome-unknown |
| D10-N-017 | P1 | Fixed | The end of the role is told in three parts. | D11-SERVICE-ROLE/role-ended |
| D10-N-018 | P1 | Fixed | "End the role", with a confirmation. | D11-SERVICE-ROLE/assigned, end-confirm |
| D10-N-019 | P1 | Fixed | "Dispute the block": Quay Forum, `member-42`, the forum decides. | D14-APPEAL/compose-block |
| D10-N-020 | P1 | Fixed | "This passport, and nothing after it". | D11-SIGNIN/blocked |
| D10-N-021 | P1 | Fixed | The title is "Sign in at Quay Forum". | D11-SIGNIN/error |
| D10-N-022 | P1 | Fixed | The consent names six facts: the name, the issuer, the mark, a confirmed owner, the publisher, the version. | D12-CONSENT/requested-granted, D11-SIGNIN/first |
| D10-N-023 | P1 | Fixed | Name and state are readable at 320. | D16-PROFILES/current/320_light_ru, stale/320_light_ru |
| D10-N-024 | P2 | Partly | AGENT and SIMULATION keep their actions. INSTANCES/partial keeps those of Laptop and loses Rotate, both of Server and "Every key is lost". PUBLISHERS/partial loses "Prove a domain", PROFILES/partial "Add profiles". | D10-INSTANCES/partial, D16-SIMULATION/partial |
| D10-N-025 | P2 | Fixed | "Atlas stays as it is." | D10-AGENT/revoke-confirm |
| D10-N-026 | P2 | Fixed | Restore, Revoke and Open the history. | D10-INSTANCES/suspended |
| D10-N-027 | P2 | **Open** | In "Agents / Atlas" the word Atlas is plain text on every sub page. INSTANCES, CARD and TRANSFER have no way back to the agent except through the list. | D10-INSTANCES/list, D10-INSTANCES/server-restored, D10-CARD/published |
| D10-N-028 | P2 | Fixed | What moves, what does not, what ends on acceptance, before the address is typed. | D10-TRANSFER/start |
| D10-N-029 | P2 | Fixed | "This report changed no access. The live policy is now version 8", with its time. | D16-SIMULATION/stale |
| D10-N-030 | P2 | Fixed | The console menu and "Policies / Travel and stores". | D16-SIMULATION/ready |
| D10-N-031 | P2 | Fixed | One rule: "Deleted already, when the run ended". | D16-SIMULATION/ready, delete-confirm, deleted |
| D10-N-032 | P2 | Fixed | Version 7 against 6 of "Travel and stores", Mara Lind asks, Idris Vale approves, 15 of 100. | D16-SIMULATION/draft-copied, D12-CONSENT/policy-activation |
| D10-N-033 | P2 | Fixed | The path goes through the sign-in at the shop. | D16-PROFILES/upgraded, D11-SIGNIN/shop-connection |
| D10-N-034 | P2 | Fixed | A test copy runs 6.8. "Not checked on WordPress 6.8". One row still says "This site runs". | D16-WIZARD/compat-unknown |
| D10-N-035 | P2 | Fixed | "Demonstration: this site, its versions and every result here are invented". | D16-WIZARD/compat-check |
| D10-N-036 | P2 | Fixed | Each step shows both sides. | D16-SANDBOX/register, block, after |
| D10-N-037 | P2 | Fixed | A state of its own after switching off. | D10-CARD/off-again |
| D10-N-038 | P2 | Fixed | The same facts in both states. | D10-PASSPORT/withheld, optional-declined |
| D10-N-039 | P2 | Fixed | 13:23, 14:08, 27 Dec 16:05 and 10:15 on all three. | D10-AGENT/overview, D10-PASSPORT/owner-view, D13-CONNECTIONS/by-agent |
| D10-N-040 | P2 | Fixed | "Works until 12 Dec 2026, 14:19 EET", Refuse stays. | D11-DEVICE/stale, offline |
| D10-N-041 | P2 | Fixed | The cause and the way out are given. | D11-DEVICE/paused-instance |
| D10-N-042 | P2 | Fixed | No origin line. | D11-DEVICE/forbidden/390_dark_ru, D11-LINK/forbidden/390_dark_ru |
| D10-N-043 | P2 | Fixed | No "You came from" on a page reached by a code. | D11-DEVICE/review |
| D10-N-044 | P2 | Fixed | "Because of this link: That Atlas belongs to the holder of alex-m". | D11-LINK/confirm |
| D10-N-045 | P2 | Fixed | The same two buttons and the steps stay. | D11-LINK/stale, D11-LINK/offline/320_light_lv, D11-DEVICE/reopen/390_light_en |
| D10-N-046 | P2 | Fixed | The final stop is «Atsaukts uz visiem laikiem», a pause is «Apturēts». | D10-AGENT/revoked/390_light_lv, D10-PASSPORT/owner-view/768_dark_lv |
| D10-N-047 | P2 | Fixed | The switch is gone. | D10-PASSPORT/recipient-forum |
| D10-N-048 | P2 | Fixed | One scope, and what each service still has to confirm. | D10-PASSPORT/stop-all-confirm |
| D10-N-049 | P2 | Fixed | The notice gives the reason. | D10-PASSPORT/offline, partial |
| D10-N-050 | P2 | Fixed | Each of these pages has a next step or a way back. | D10-PASSPORT/withheld, D10-VERSIONS/more-rights |
| D10-N-051 | P2 | Fixed | "It may still accept new actions". | D10-PASSPORT/shop-paused |
| D10-N-052 | P2 | Fixed | The effect and the way out are named. | D10-PUBLISHERS/domain-lost, D10-VERSIONS/unverified |
| D10-N-053 | P2 | Fixed | 2.2 is declared by the publisher and 2.1 runs, on both. | D10-VERSIONS/more-rights, D12-CONSENT/version-change |
| D10-N-054 | P2 | Fixed | "Read again every day" on both. | D10-PUBLISHERS/list, D14-TRUST/facts |
| D10-N-055 | P2 | Fixed | Taking a sent request back is a state of its own. | D11-REGISTER/withdrawn |
| D10-N-056 | P2 | Fixed | The missing part and the blocked action are marked in place. | D11-CONNECT/partial, D11-REGISTER/stale/320_light_lv |
| D10-N-057 | P2 | Fixed | Reed Cinema and Stores desk, not the services Atlas already uses. | D11-CONNECT/incompatible, issuer-unknown |
| D10-N-058 | P2 | Partly | Waiting and confirmed are two states with times, and the role has one name. "Open" from the confirmed role leads to a list that says "drafts and booking suspended" for the same role. | D11-SERVICE-ROLE/assigned-waiting, assigned, D15-ORG-AGENTS/list |
| D10-N-059 | P2 | Fixed | Both versions with their times. But see D11-T-005. | D11-SIGNIN/reconnect |
| D10-N-060 | P2 | Fixed | "Write drafts" everywhere. "Each post needs your approval". | D11-SIGNIN/first, D12-CONSENT/requested-granted |
| D10-N-061 | P2 | Partly | The ways to connect lead. The one action still stands under eight rows, at about y 1,030. | D11-CONNECT/discovered |
| D10-N-062 | P2 | **Open** | "WordPress 6.7" here, "Example CMS 6.7" in the registry it opens. The dates and the limit agree, so the product name alone breaks the search. | D16-WIZARD/compat-check, D03-COMPATIBILITY/matrix |
| D10-N-063 | P2 | Fixed | All prerequisites found has its state. | D16-WIZARD/package-ready |
| D10-N-064 | P2 | Fixed | A field for the schema and a result. But see D16-T-001. | D16-WIZARD/unknown-system, system-checked |
| D10-N-065 | P2 | Fixed | The limit and its end are told. | D16-SANDBOX/quota-exhausted/390_light_lv |
| D10-N-066 | P2 | Fixed | The issuer is listed. | D16-SANDBOX/service-side |
| D10-N-067 | P2 | Fixed | What stays, what stops, who is told. | D16-PROFILES/downgrade, downgraded |
| D10-N-068 | P2 | Fixed | "Will be added". The missing part is "Did not load". | D16-PROFILES/upgrade, partial |
| D10-N-069 | P2 | Fixed | `member-41` "Stayed in the test environment, not carried over". | D16-WIZARD/done, D16-PROFILES/upgrade |

Totals: Fixed 61, Partly 5 (N-008, N-010, N-024, N-058, N-061), Open 3 (N-009, N-027, N-062), Worse 0.

Rows of the first audit that were still "Partly" and are not closed: A-020 (`member-42` still splits after the hyphen at 320), A-166 (the recipient pages of the passport lack the issuer and the mark), A-176 ("Member" there, "Agent member" elsewhere), Q-017 (the strip "Simulation. What the system does next" and "Demonstration story" inside product pages).

#### 3. New findings

##### P0

| ID | Screen, state | Evidence | Effect | Fix |
|---|---|---|---|---|
| D11-T-001 | D11-REGISTER not-sent, cancelled. D10-CARD publish-not-sent, off | D11-REGISTER/not-sent: "It is not known whether PactLatch received this", and beside Cancel "Nothing is sent to Quay Forum and nothing is created." Cancel opens D11-REGISTER/cancelled: "No account was created at Quay Forum and no right was granted." The same in Latvian at 768 dark. D10-CARD/publish-not-sent: "Nothing is published until you decide", and beside "Keep it private" "Nothing is published. Atlas stays out of public search." It opens D10-CARD/off. | If the first request arrived, an account exists or the card is public, and the owner is told the opposite. He has no reason to look. The rule "a missing answer is never 'nothing was sent'" is kept in the notice and broken by the button. The second audit gave the notice P1. I give P0 because the page after the press is a plain false statement about an outcome. | After a lost answer the refusal must take the request back: "Withdraw the request. If it arrived, it is taken back." Lead to `withdrawn` or `outcome-unknown`, never to `cancelled`. The same for the card: "Unpublish if it was published", then read the state. |

##### P1

| ID | Screen, state | Evidence | Effect | Fix |
|---|---|---|---|---|
| D11-T-002 | D11-LINK linked to D11-SIGNIN first | D11-LINK/linked: "Read threads: Granted", "Write drafts: Granted". "Return to Quay Forum" opens D11-SIGNIN/first: "Atlas is signed in as member-42 for the first time. No right is in force yet", with both rights "Asked, not granted yet". | The end of the linking path denies the decision just made. The person decides twice or distrusts the record. | Send the button to `D11-SIGNIN/repeat`, or add a first sign-in with the rights in force. |
| D11-T-003 | J01, J02, R1, H1, H2: one event has two times | **Registration of member-42:** 3 Nov 14:11 on D11-REGISTER/registered, 3 Nov 10:20 on D07-WP-AGENTS/member and D13-ACTIVITY/profiles. **Consent at the forum:** 29 Dec 14:10 on D12-CONSENT/partial-grant and D11-LINK/linked, "Your consent of 3 Nov 2026" on D13-CONNECTIONS/by-agent, and a draft was saved under it at 13:23. **Consent at the hotel:** "Decide by 29 Dec 2026, 14:40" on D12-CONSENT/hotel-limits, "Your consent of 12 Dec 2026" on by-agent. **Block:** 14:10 on D13-CONNECTIONS/site-blocked and D14-APPEAL/compose-block, 14:11 on D07-WP-AGENTS/blocked. **Last draft at the forum:** 13:23 on D10-AGENT/overview, 14:02 in the journal of the site. | These are records people compare: the owner's page against the page of the site. They disagree on when an agent joined, when it was allowed and when it was stopped. | One table of events with one time each, used by D07, D11, D12, D13 and D14. |
| D16-T-001 | D16-WIZARD system-checked to metadata (J10) | D16-WIZARD/system-checked: manifest `merchant`, private issuer. "Check the metadata" opens D16-WIZARD/metadata: the document of Quay Forum, base path `/forum`, plugin 2.1.0. "Back" there leads to `package-ready`. The next step of the journey, D05-IMPORT/parsed, is Stores desk. | The path for a system nobody knows in advance turns into a WordPress installation at its second step. J10 shows three systems and proves none of them. | A metadata state for the connector, with its own address and issuer, and one system through J10. |

##### P2

| ID | Screen, state | Evidence | Effect | Fix |
|---|---|---|---|---|
| D11-T-004 | D16-WIZARD metadata, D07-WP-SETUP connect, D11-CONNECT discovered, D11-REGISTER review, D16-SANDBOX | The forum trusts one issuer, `https://id.quayforum.example` ("A passport is accepted only when this issuer signed it"). Every passport of Atlas comes from `pactlatch.example` and is accepted. The document is at `quayforum.example/forum/.well-known/` in D16 and at `quayforum.example/.well-known/` in D11. | By its own settings the forum must refuse Atlas. | List both issuers in the document and in the settings. One address. |
| D11-T-005 | D11-SIGNIN reconnect (J09, H6) | "Quay Forum moved to another issuer". On D15-MIGRATION/plan and two-of-three the owner moved Atlas. The page says versions 1 and 2. At 14:21 the connection was already version 2 since 28 Dec. The right to order is not mentioned. | The wrong party is named as the cause of the break. | "You moved Atlas to another issuer". Continue the version numbers. Say what happened to the right to order. |
| D11-T-006 | D11-REGISTER outcome-unknown | "Quay Forum received the request, and its answer did not come back." Also at 320 in Latvian. | A receipt is claimed with no acknowledgment to prove it. | "The request was sent to Quay Forum. No answer came." |
| D10-T-001 | D10-PASSPORT owner-view, partial, stale, offline, reopen | "Quay Forummember-42", "Hotel Lindenvisitor-17" at 1280 and at 1920 ru. At 768 in Latvian the link to pause and the link to revoke also touch: the second line of the first lies on the first line of the second. | The two names read as one word. A pause and a final act are easy to confuse by touch. | Put the local name on its own line. Keep a gap of a full target between the two links. |
| D10-T-002 | D10-INSTANCES rotation-overlap | "Stop the old key now" is an accent button and acts in one press, though the page says that it cannot be undone. | A final act without the confirmation that revocation has. | The ink button and the dialog of the other final acts. |
| D10-T-003 | D10-INSTANCES stale | "Revoke Laptop" is live, "Revoke Server" is blocked, "Every key is lost" is gone. | The safe action depends on which installation is in danger. | Revocation stays live for both. |
| D10-T-004 | D14-TRUST facts, D10-INSTANCES list | "Key of Server: Expired. Ended 3 Dec 2026. It needs a new proof to resume." The list has Server with a last sign-in on 28 Dec 2026, 09:40 and no word about an expired key. | A key signed in 25 days after its proof ended, or one page is wrong. | One end for the proof, shown beside "Restore Server". |
| D10-T-005 | D10-CARD published, D14-DIRECTORY card, D07-WP-AGENTS member | "Version 2.1, Publisher's statement, 12 Dec 2026" and "Name and version, as the publisher states". D10-VERSIONS/unverified: declared 14 Dec by Alex Morgan, "None published for this build". | The public card and the site credit the publisher with a statement he never made, two days before it was made. | "Declared by the owner", 14 Dec. |
| D10-T-006 | D10-PASSPORT recipient-forum, recipient-hotel | No issuer and no mark "Agent". REGISTER, SIGNIN, LINK and the consent say that the service receives both. Role "Member" against "Agent member". | The page that answers "what does the service see" shows less than it sees. | The same six facts and the same role. |
| D10-T-007 | D10-TRANSFER not-sent | "Keep ownership" returns to the overview. The offer may be waiting for Noor Haddad, and no word says so. | An offer the owner believes he dropped can be accepted. | "Withdraw the offer, if it arrived". |
| D11-T-007 | D11-SERVICE-ROLE assigned, assigned-waiting | "Given by Fernhill Labs, on the approval of 3 Nov 2026" after "Given 29 Dec 2026, 14:10". While waiting there is no way to take the role back. | Two dates for one act. A wrong role waits out of reach. | One date. "Take the role back" while waiting. |
| D11-T-008 | D11-SERVICE-ROLE assign at 320 | "Mara Lind, curator since 29 Dec 2" and "Draft writer: Read threads, write" are cut in English. In Russian the second right is lost. | The person assigns a role without reading its rights. | The name in the field, the rights under it. |
| D11-T-009 | D11-SIGNIN shop-connection | One action, "Decide the right". | No refusal and no return to the shop. | "Not now, return to the shop". |
| D11-T-010 | D11-CONNECT issuer-unknown | "Named in the passport the agent brought", without the agent. The person signed in is Alex, whose agent uses another issuer. | It is not clear whose agent was refused. | Name the agent. |
| D16-T-002 | D16-PROFILES upgrade, upgraded (K05) | The compatibility card of this site says "Sign-in only, no purchases" and "Contract tests only" for L2 to L4 of a separate member. The upgrade offers L4 for a shop and says nothing of it. | The limit is known and not shown at the moment it matters. | The limit and the evidence level of the added profiles above "Add the chosen profiles". |

##### P3

- D11-SIGNIN/repeat has only "Open connections", though the person came from the forum. D16-PROFILES/upgraded has only "Limit to L2".
- D16-WIZARD: the code boxes of unknown-system and metadata have no label either.
- D10-TRANSFER/accepted and D10-AGENT/after-transfer do not say what became of the grant at Linnet Air.
- Fingerprints break at 320 (`SHA256:4f9a…` / `c21e`) on some INSTANCES pages. `member-` / `42` breaks on D11-SIGNIN/invited.
- Cancel is blocked without a connection on REGISTER and LINK and live on TRANSFER. D10-PASSPORT/offline drops the actions.
- Stale pages say "Refresh before you change anything" above live buttons.
- D11-REGISTER/review lists the issuer twice. D11-CONNECT/wrong-document gives a time without a date.
- D11-DEVICE/code has no way out.
- "observe" in lower case in the compatibility tables. "1Dispute it" is glued on D14-TRUST/facts.
- D16-SIMULATION/stale can be recalculated and not deleted.
- Russian: «Открыть подключение» beside «Открыть подключения» on D11-SIGNIN/suspended. Latvian: «Atsākt» beside «Atsaukt» for resume and revoke. I am not a native editor of either language.

**How it looks.** The transfer, the sandbox and the profiles look made for their task. The seal on PROFILES carries meaning, because it shows which rings are on. These still look like one template filled in: D11-REGISTER/review, D11-SIGNIN/first and D11-DEVICE/review, a full disclosure list with the decision under it (about y 1,700 at 1280, much further on a phone). D11-EMBED is nearly empty, and the notes about whose page it is take more room than the widget. D16-WIZARD/compat-check repeats "Contract tests only" in 11 of 15 cells.

#### 4. Journeys, features and handoff paths

| Path | Result | Step |
|---|---|---|
| J01 | Breaks | The names, the member and the rights hold from `created` to `site-blocked`. The registration, the consent, the draft and the block each have two times (D11-T-003). The issuer accepted at step 10 is not the one the forum trusts (D11-T-004). |
| J02 | Holds, with one gap | `member-42`, version 1 to 2 on 28 Dec 09:40, right up to 50.00 EUR at 13:23, order #1042 of 22.50 EUR at 14:12, `op_2d7e4b9a`, `rcp_9k4s7u2d`: one operation throughout. Step 4 has no refusal (D11-T-009). |
| J09 | Breaks at step 5 | Export, plan and 2 of 3 hold: 14:21, 14:24, 14:35. `reconnect` names the forum as the one that moved and restarts the versions (D11-T-005). |
| J10 | Breaks between steps 2 and 3 | See D16-T-001. The result of D05-TEST/passed-ack is sound in itself. |
| R1 | Breaks | As J01. |
| R2 | Holds to step 7 | Each service sees its own name. The recipient pages lack two facts (D10-T-006). `D15-ISSUERS` holds. |
| R5 | Holds where it touches my groups | It has no step in D10, D11 or D16. I opened D12-GRANT/hotel-limits only. |
| R6 | Holds at step 1 | Domain confirmed and version not confirmed stay two facts. The expired key of Server is D10-T-004. |
| R7 | Holds | L1, L4 on 28 Dec 09:40, L2 on 29 Dec 14:32, versions 1, 2, 3, one member, "Given, not usable while L3 is off". The best path of the three groups. |
| H1 | Breaks | On the time of registration and of the block only. |
| H2 | Holds in names, amounts and order | `alex-morgan`, `visitor-17`, 299.00 of 300.00 EUR, `op_6j3t9p2v`, 14:08. The consent has two dates (D11-T-003). |
| H3 | Holds from step 2 | `done` to `upgrade` to `passed-ack`. The unfamiliar API itself is not on this path. |
| H6 | Breaks at step 3 | As J09. |
| K01 | Holds | From AGENT, PASSPORT and TRANSFER the owner reaches every connection and a stop of one, of each and of all. "0 of 3", then "1 of 3", with Linnet Air told apart. The weak place is D10-T-001. |
| K05 | Partly | Test result, partnership and review stay apart, and an unknown version promises nothing. The product has two names (D10-N-062), and the limit is missing at the upgrade (D16-T-002). |

Links that go wrong: LINK/linked to SIGNIN/first; REGISTER/not-sent to `cancelled`; CARD/publish-not-sent to `off`; WIZARD/system-checked to `metadata`; WIZARD/metadata to `package-ready`; WIZARD/metadata-failed to a form that already holds the answer.

#### 5. Coverage

I opened 363 frames: 310 of my groups, covering 242 of 280 drawn screen states, and 53 of neighbour pages. All states added since `19ac4dd` in my groups were opened. Every screen was opened in light English at 1280. Samples: 320 ru, 320 lv, 390 dark ru, 390 lv, 768 dark lv, 768 ru, 1920 ru.

Not opened, or not checked:

- The other 38 states of my groups. All are standard states: loading, error, forbidden, reopen, and D10-VERSIONS/empty. I saw the same templates on other screens of my groups.
- The dark theme at 1280, and most variants of most states. I checked their width from the size of the file only.
- Journey steps in groups of other reviewers: J01 steps 1 to 3 and 5, J02 steps 8 and 10, H1 step 1, H2 steps 6 to 11, H3 step 5, R5 steps 2 to 8, R6 steps 4 to 8, J10 step 6. D07-EMBED-AGENT/module-off (J01 step 14) was opened, but my sheet cut its left part.
- D16-AGENT-LOGIN.
- Focus order, screen reader names, contrast values and motion. A picture does not show them.
- Links are judged from the inventory of the commit. I did not press them.
- Russian and Latvian were read for sense, not as a native editor.

<a id="d12-d13"></a>

### D12 and D13, repeated independent audit

Run 52943283717, commit `5642069`. Frames are named `screen/state/variant`. Where only `screen/state` stands, the variant is `1280_light_en`.

I opened 328 different frames: all 160 states of D12 and D13 at 1280 light English, 88 more frames of these states in the other widths, themes and languages, and 80 frames of neighbouring screens, emails and the terminal. Most were read as crops or tiles, several to a picture. I measured the width of all 1,760 frames of the two groups from their file headers. Targets of links come from the inventory; nothing was clicked. I am not a native editor of Russian or Latvian.

Counts of new findings: P0 1, P1 8, P2 19, P3 10.

#### 1. Verdict

Almost all of the earlier faults are gone: the emails, the terminal and the pages now tell one revocation with one count, nothing is wider than its window, and a stop is shown in three honest parts. The groups are not ready for handoff, because the page after an unanswered grant says that nothing is granted, and the newly added pages for one connection share a clock with the revocation of the whole agent.

The three worst things:

1. `D12-CONSENT/grant-not-sent` does not know whether a standing grant of 250.00 EUR exists, and still says "Nothing is granted yet." (D12-T-001)
2. The end of one connection and the end of the whole agent both happen on 30 Dec 2026 at 12:00 EET. One says three connections stay active, the other that none does. (D13-T-001)
3. After a stop at one service the only way on is a history without that stop, so an unconfirmed end can no longer be followed. (D13-T-003)

#### 2. Earlier findings

##### N-001 to N-065, P0, P1 and P2

| ID | Was | Verdict | What the frame shows now | Frame |
|---|---|---|---|---|
| N-001 | P0 | Fixed | The email says "A request to hold a room at Hotel Linden. Outcome not known yet". The page and the terminal say the same. | D08-EMAIL-IDENTITY/revocation-progress/html_600_light_en |
| N-002 | P0 | Fixed | An old answer no longer gives a "can". | D12-GRANT/refreshing |
| N-003 | P0 | Fixed | Four services with Linnet Air in the preview, the dialogs and the result. | D13-REVOKE/preview |
| N-004 | P1 | Fixed | No count stands in the head before the data is there. | D13-REVOCATION/loading |
| N-005 | P1 | Fixed | No frame of the 1,760 is wider than its window. The named frames show whole text and buttons. | D12-CONSENT/hotel-limits/320_light_ru, D12-GRANT/revoked/320_light_en, D13-REVOCATION/summary-3-of-3/320_light_ru |
| N-006 | P1 | Fixed | "Overdue since 12:00:30 EET" stays on both rows on every later page. | D13-REVOCATION/summary-1-of-3 |
| N-007 | P1 | Fixed | The unreachable page counts 2 of 3 with the hotel verified at 12:06. | D13-REVOCATION/unreachable/1280_dark_en |
| N-008 | P1 | Fixed | The state stands under the name, nothing overlaps. | D13-REVOCATION/applied-not-verified/320_light_en, 320_light_ru, 320_light_lv; summary-1-of-3/320_light_ru; D12-GRANT/revoked-stored-only/320_light_ru |
| N-009 | P1 | Fixed | "Keep both rights" fits its button. | D12-CONSENT/version-change/1280_dark_en |
| N-010 | P1 | Fixed | Each right has its own choice. | D12-CONSENT/narrow |
| N-011 | P1 | Fixed | The activation and the simulation name one policy. | D12-CONSENT/policy-activation |
| N-012 | P1 | Partly | An unanswered consent and an unanswered revocation are drawn. Two of them carry new faults (D12-T-001, D13-T-004). | D13-REVOKE/not-sent, D12-CONSENT/grant-not-sent |
| N-013 | P1 | Fixed | The order of two people is one. The verb still changes (D12-T-010). | D12-CONSENT/policy-activation |
| N-014 | P1 | Fixed | Pause and Revoke stay. | D12-GRANT/partial |
| N-015 | P1 | Fixed | "300.00 EUR: one booking under this grant, and no second one". | D12-CONSENT/hotel-limits |
| N-016 | P1 | Fixed | A refusal of version 2.2 has its own page. | D12-CONSENT/version-denied |
| N-017 | P1 | Fixed | PactLatch ends the grants, the services confirm later. | D13-REVOKE/confirm-agent |
| N-018 | P1 | Fixed | "Already sent: Outcome not known yet, sent 14:12 EET". | D12-GRANT/revoked/320_light_en |
| N-019 | P1 | Fixed | "Both bookings of this grant are used", every next one comes to the owner. | D12-GRANT/budget-low/390_light_lv |
| N-020 | P1 | Fixed | What is in effect meanwhile is stated correctly. | D12-GRANT/review-requested |
| N-021 | P1 | Fixed | A dialog asks, with the focus on keeping the grant. | D12-GRANT/narrow-confirm/320_light_ru |
| N-022 | P1 | Fixed | The appeal, its number APL-0462 and the email are about this revocation and Paper Lantern. One rest: D13-T-014. | D08-EMAIL-IDENTITY/appeal-result/html_600_light_en |
| N-023 | P1 | Fixed | The hotel goes to the hotel decision. | D12-GRANT/hotel-limits |
| N-024 | P1 | Fixed | Reading the request of the hotel leads to "The room was not reserved" for `op_2b7d4e1f`. | D13-REVOKE/sent-resolved/390_dark_ru |
| N-025 | P1 | Fixed | The operator pages use the same clock, 12:06 and 12:14. | D06-REVOCATIONS/recovered |
| N-026 | P1 | Fixed | The unconfirmed ticket has its own history and no receipt. | D13-ACTIVITY/flight-open |
| N-027 | P2 | Partly | On by-agent the names are links. On filtered, one-revoked, sources-missing and difference they are not. In the timeline one receipt of seven is a link. | D13-ACTIVITY/timeline/1920_light_ru |
| N-028 | P2 | Partly | Personal pages have a stop. Three pages of the organization have none (D12-T-011). | D12-GRANT/project-scope |
| N-029 | P2 | Fixed | The stop names what it touches. | D13-CONNECTIONS/filtered |
| N-030 | P2 | Fixed | Not in the timeline any more. The same slip is new elsewhere (D13-T-008). | D13-ACTIVITY/timeline |
| N-031 | P2 | Partly | Time and zone stay together. The strip now breaks the date instead (D13-T-019). | D13-REVOKE/preview/768_light_ru |
| N-032 | P2 | Fixed | "You can close this page", and a way back. | D13-REVOCATION/redelivering-hotel/390_dark_ru |
| N-033 | P2 | Partly | "A separate branch of the demonstration" is gone. "Here you allowed passing on" still speaks of the example. | D12-GRANT/delegated |
| N-034 | P2 | Partly | Amounts and terms agree on all lists. The dates of consent do not (D12-T-002). | D12-GRANT/draft-no-publish |
| N-035 | P2 | Fixed | A member of its own and a linked account are told apart. | D13-CONNECTIONS/by-site |
| N-036 | P2 | Partly | It has a time now, and that time belongs to another event (D13-T-001). | D13-CONNECTIONS/one-revoked/768_light_ru |
| N-037 | P2 | Partly | Refresh is a button. Leads still speak as if current, and offline gives no time of the last reading. | D13-CONNECTIONS/stale/320_light_ru |
| N-038 | P2 | Partly | Stored and applied are one story. State and note still run together (D13-T-009). | D13-REVOCATION/unreachable |
| N-039 | P2 | Fixed | The rows "Sent before" and "Finished" stay to the end. | D13-REVOCATION/summary-3-of-3 |
| N-040 | P2 | Fixed | One service, one count of attempts. | D13-REVOCATION/redelivering |
| N-041 | P2 | Fixed | One check per site, each with its time. | D13-REVOCATION/summary-3-of-3 |
| N-042 | P2 | Partly | "Dispute the missing answer" is right. The address of the hotel, where the person has to act, is still not a link. | D13-REVOCATION/unsupported |
| N-043 | P2 | Fixed | Every missing part is marked in place. | D13-REVOCATION/partial |
| N-044 | P2 | Partly | The strip has a date. The log of the revocation has only times. | D13-REVOCATION/summary-3-of-3 |
| N-045 | P2 | Open | Copper rings still grow as access ends, against "lit = a service holds it", without a legend. | D13-REVOCATION/summary-3-of-3 |
| N-046 | P2 | Partly | Shorter heads. Overdue, conflict and scope are still full first screens. | D13-REVOCATION/conflict/320_light_ru |
| N-047 | P2 | Fixed | "Stopped by PactLatch", "Confirmed by the sites", "Already sent". | D13-REVOKE/confirmed/1280_dark_en |
| N-048 | P2 | Partly | Finished and sent are apart. Finished operations are no longer counted. Seven reaches still lead to one preview (D13-T-006). | D13-REVOKE/scope/390_dark_ru |
| N-049 | P2 | Open | The page still does not say what is being revoked. | D13-REVOKE/revoking |
| N-050 | P2 | Fixed | The dialog has a border on all sides. | D13-REVOKE/confirm-scope/320_light_en |
| N-051 | P2 | Partly | result-unknown is right now. In result the waiting flight has no price and no identifier. | D13-REVOKE/result |
| N-052 | P2 | Fixed | A neutral head while loading and after an error, no service on forbidden. | D12-CONSENT/loading, error, forbidden |
| N-053 | P2 | Fixed | Nothing can be pressed while offline. | D12-CONSENT/offline |
| N-054 | P2 | Fixed | Who asked, what was refused, what goes on; "sent, receipt not confirmed yet". | D12-CONSENT/air-denied/320_light_ru |
| N-055 | P2 | Fixed | The deadline and what the service learns stand before the buttons. | D12-CONSENT/requested-granted/768_light_ru |
| N-056 | P2 | Fixed | "Version 2.1 keeps both rights until version 2.2 replaces it". | D12-CONSENT/version-change |
| N-057 | P2 | Fixed | Two named people with times; the refusal of the second has its page. | D12-CONSENT/second-refused/320_light_ru |
| N-058 | P2 | Fixed | Atlas asks; confirm says how to stop. | D12-CONSENT/confirm/390_light_lv |
| N-059 | P2 | Partly | Environment and changes are there. "Activation", "publish" and "approve" remain for one act (D12-T-010). | D12-CONSENT/policy-activation |
| N-060 | P2 | Partly | The page leads to a place where one can decide. What changed is not visible (D12-T-004). | D12-GRANT/changed-meanwhile |
| N-061 | P2 | Fixed | The age of the answer stands beside it. | D12-GRANT/access-stale |
| N-062 | P2 | Fixed | Term, grantor and date are given. | D12-GRANT/mail-read-only |
| N-063 | P2 | Fixed | The form says "Asked. Off until you turn it on". "Turpināt" and "Atsaukt" are different words. | D12-CONSENT/limits/320_light_ru, D12-GRANT/paused/390_light_lv |
| N-064 | P2 | Partly | Better on consent and connections. D13-REVOKE holds two boxes for seven options. | D13-REVOKE/loading/320_light_ru |
| N-065 | P2 | Partly | "Support, if this address should open" is a department, not a role that can grant access. | D12-CONSENT/forbidden |

P3 rows in short. Fixed: N-073, N-074. Partly: N-067, N-068, N-069, N-071, N-075. Open: N-070 (the faint dotted ring of "Ended") and N-072 (the environment box touches the rule of the header at 320 Russian, and in Latvian too). N-066 is Worse: see D13-T-010.

##### Rows of the first audit that the last report carried on

| ID | Verdict | Reason | Frame |
|---|---|---|---|
| A-001, A-003, A-005, A-016, A-018, A-019, A-022, A-025 | Fixed | As before, seen again. | D10-AGENT/revoked, D13-CONNECTIONS/by-agent |
| A-004 | Fixed | The partial page keeps its stops. | D12-GRANT/partial |
| A-007 | Fixed | Widths measured. | see N-005 |
| A-010 | Fixed | The waiting pages have a real way out. | D13-REVOCATION/verifying |
| A-011 | Partly | Drawn, see N-012. | D13-REVOKE/not-sent |
| A-013 | Partly | See N-065. | D13-REVOKE/forbidden |
| A-014 | Partly | See N-037. | D12-GRANT/offline |
| A-015 | Partly | See N-064. | D13-REVOKE/loading |
| A-020 | Partly | Mono identifiers break again in tables (D13-T-007). | D13-REVOKE/preview/768_light_ru |
| A-023 | Partly | Services and terms agree; consent dates do not. | see D12-T-002 |
| A-024 | Fixed | «Отказаться», «Вы отказались», «Отказаться от всего». | D12-CONSENT/requested-granted/768_light_ru |
| A-026 | Partly | Form fields show "400,00" in Russian now. Version and revision are still two words. | D12-CONSENT/limits/320_light_ru |
| A-002, A-006, A-008, A-009, A-012, A-017, A-021, A-027, A-028 | Cannot tell | No frame of these groups can show it. | none |
| K01 row | Fixed | All nine levels, one clock, one count. | D13-REVOCATION/overdue/1920_light_ru |
| K02 row | Partly | See N-059. | D12-CONSENT/policy-activation |
| K03 row | Partly | See D12-T-004. | D12-GRANT/changed-meanwhile/320_light_ru |
| J03, J05 rows | Fixed | See part 4. | |
| J07, R3, R5, H2 rows | Partly | See part 4. | |
| H4 row | Fixed | See part 4. | |
| Q-001 | Partly | Refusals, basis pages and stops per service are one page with the nouns changed. | D12-CONSENT/hotel-denied, air-denied |
| Q-004 | Partly | Good heads. On the list of connections nothing stands out. | D13-CONNECTIONS/by-agent |
| Q-005 | Fixed | "See each site" and "Back to the receipt" are outlined now. | D13-REVOKE/confirmed |
| Q-006, Q-010 | Partly | See N-070 and N-031. | D13-ACTIVITY/after-revocation/1280_dark_en |
| Q-007 | Partly | The dialogs are one form. The consent still has two. | D12-CONSENT/requested-granted |
| Q-011, Q-016, Q-026 | Fixed | | D13-REVOCATION/overdue |
| Q-012 | Partly | See N-027. | D13-ACTIVITY/timeline |
| Q-017 | Partly | Only the strip "Simulation. What the system does next:" is left. | D13-REVOKE/confirmed |
| Q-018 | Open | The notice is narrower than the table under it. | D13-REVOKE/grant-not-sent |
| Q-019 | Partly | See N-044. | D13-REVOCATION/summary-3-of-3 |
| Q-020, Q-021 | Partly | "New issuing", «Новая выдача», «Загружаем: области отзыва.» | D13-REVOKE/loading/320_light_ru |
| Q-022 | Fixed | See N-050. | D13-REVOKE/confirm-scope/320_light_en |
| Q-025 | Fixed | One line and a link to every fact. | D12-CONSENT/requested-granted/768_light_ru |
| Q-058, Q-061 | Partly | `visitor-17` in two faces on one page; the count said twice. | D13-REVOKE/confirm-hotel, D13-REVOCATION/unsupported |

#### 3. New findings

A contradiction about access, money or an outcome is P1. A contradiction that misleads about something lesser is P2.

##### D12

| ID | Priority | Screen | State | Evidence | Effect | Fix |
|---|---|---|---|---|---|---|
| D12-T-001 | P0 | D12-CONSENT | grant-not-sent | `1280_dark_en`, `320_light_lv` and English: the notice says "It is not known whether PactLatch received this." Beside "Change the limits": "Nothing is granted yet." Beside "Refuse": "Atlas keeps asking you about each booking." By the inventory Refuse opens air-denied: "Nothing is granted". On not-sent, "Refuse all" opens denied in the same way. | A standing right to spend 250.00 EUR may already be in force while the page denies it. The person refuses and believes that Atlas cannot book. | "It is not known whether the grant is in force." Read the state first. A refusal here must also end a grant that was recorded, and say so. |
| D12-T-002 | P1 | D12-CONSENT, D12-GRANT, D13-CONNECTIONS, D11-LINK | partial-grant, hotel-limits and the grants behind them | partial-grant: "Recorded 29 Dec 2026, 14:10 EET". Its button "Open the grant" opens draft-no-publish: "Decided Alex Morgan 3 Nov 2026", last draft 29 Dec 13:23. hotel-limits asks "Decide by 29 Dec 2026, 14:40 EET"; every list says "Your consent of 12 Dec 2026". D11-LINK/linked links an account on 29 Dec; by-site shows a separate member. | The person has just decided and is shown a decision of weeks ago. When and on what basis access began has two answers. | Give the consent pages the dates of the grant they create, or give the grant the date of this consent. |
| D12-T-003 | P1 | D12-GRANT | active, requested-vs-granted against delegated | active: "Passing on: Off". Its link "The grant passed on" opens delegated, for the same grant, 250.00 EUR until 28 Feb 2027: "Here you allowed passing on when you set the limits", "Helper of Atlas: Holds the narrower part". | Whether a second agent holds access depends on the page. | Draw the passed on grant from a grant that has passing on allowed, and take the link off the one that has not. |
| D12-T-004 | P1 | D12-GRANT | changed-meanwhile | "The role of member-42 changed at 14:09 … Below is the new version" (also `320_light_ru`). The table is the table of diverged, value for value, and its answers were already "read 14:10". Nothing is marked as changed. | The competing change, a required state of K03, is claimed and not shown. The person cannot see why the decision was refused. | Show at least one value that differs, the old beside the new, with a reading later than the change. |
| D12-T-005 | P1 | D12-GRANT, D13-CONNECTIONS, D15-ORG-AGENTS, D05-ROLES | orphaned, project-scope, curator-left | D12-GRANT/orphaned, project-scope and D13-CONNECTIONS/curator-left (`390_dark_ru` «Среда: Рабочая»): Live. D15-ORG-AGENTS/curator-leaving, orphaned and D05-ROLES/same-decision: Test. D15 says the flights were "Delegated by Tomas Reiniks, closed 13:23 EET", the grant page "Granted, decision of the organization". | Whether Courier acts with real money, and on whose authority it books, is told in two ways inside J06. | One environment and one source of the flight right for Courier on all six pages. |
| D12-T-006 | P2 | D12-GRANT, D13-REVOKE | hotel-booked, hotel-limits, shop-limits, forum-shop-limits | "Stop access" opens D13-REVOKE/scope with the service set to "Quay Forum, member-42". The pages scope-hotel and scope-shop exist and are reached only from the passport. | The person comes from the hotel and is one press from acting on the forum. | Link each grant to the stop of its own service. |
| D12-T-007 | P2 | D12-GRANT, D12-CONSENT | hotel-booked | The consent promised "one booking under this grant, and no second one". After a stay of 299.00 EUR the grant is "Active" with "up to 300.00 EUR in total" and no line for what is left. D04-AGENTS/active says 300.00 of 300.00 EUR. Only basis-hotel explains that the grant was not used. | The person may expect that no further stay can be booked. One can, without a question. | Add "Used: nothing, the stay was your own decision. Left: one booking up to 300.00 EUR". |
| D12-T-008 | P2 | D12-CONSENT | version-change, partial-grant | "Keep both rights" for version 2.2 opens the general page about reading and drafts. Version 2.2 is not named. | The person cannot see that the new version now holds the rights. | Name the version in the result. |
| D12-T-009 | P2 | D12-CONSENT | second-refused, not-sent | second-refused (`320_light_ru`) gives no reason, though the inventory promises one. not-sent has no deadline and no line on what the forum learns; the page before had both. | The first approver cannot tell what to change. The second attempt is decided with less than the first. | Print the reason or "No reason given". Keep both rows. |
| D12-T-010 | P2 | D12-CONSENT, D05-POLICY-PUBLISH | policy-activation, confirm | "Ask for activation", then on the next page "Ask to publish". One page names Idris Vale, the other "another owner or administrator". | One request looks like two. | One verb, one page that asks. |
| D12-T-011 | P2 | D12-GRANT, D13-CONNECTIONS | mail-read-only, project-scope, orphaned, curator-left | No stop and no word on who can stop. The mailbox grant of Courier is in no list: "2 connections". | An administrator who wants to end access finds no way and does not see all of it. | A stop, or the role that has it. List the mailbox. |
| D12-T-012 | P3 | D12-CONSENT | all refusals | "Atlas gets a final answer and does not ask again on its own" beside "Atlas must ask again". | Two sentences seem to disagree. | "A new request has to start with you." |
| D12-T-013 | P3 | D12-GRANT | active, revoked, org-suspended | "History of decisions" opens D04-HISTORY from two pages and D13-ACTIVITY from the third. | One label, two places. | One target. |

##### D13

| ID | Priority | Screen | State | Evidence | Effect | Fix |
|---|---|---|---|---|---|---|
| D13-T-001 | P1 | D13-CONNECTIONS, D13-REVOKE, D13-ACTIVITY | one-revoked, confirmed-hotel, ended-hotel, confirmed-shop, ended-shop | one-revoked (`768_light_ru`): the forum "Ended 30 Dec 2026, 12:00 EET", "3 active". confirmed-hotel (`1920_light_ru`): the hotel since 30 Dec 12:00. ended-shop: checked 12:14, "Still connected: Quay Forum, Hotel Linden, Linnet Air". The full revocation has the same minute and the same check times 12:01, 12:06 and 12:14. The history of one-revoked leads through "Open the revocation" to "Confirmed at 3 of 3 sites". | The same minute ends one connection, another one, and all four. The path from "three others work" ends at "none is left". | Give each single end its own day, revocation identifier and check times. |
| D13-T-002 | P1 | D11-SIGNIN, D13-ACTIVITY | reconnect to after-revocation | reconnect: "Version 1 Ended 29 Dec 2026, 14:21 EET", because the issuer moved. "Open the history" opens after-revocation: "The connection of Atlas with Quay Forum has ended", "Ended 30 Dec 2026, 12:00 EET", button "Open the revocation". From one-revoked, "Connect Atlas again" opens a page of the day before about a move. | Right after a successful reconnection the history says the connection has ended, at another time and for another cause. J09 and H6 break here. | A history of the moved connection: version 1 ended by the move, version 2 active. A reconnection after a stop of its own. |
| D13-T-003 | P1 | D13-REVOKE, D13-ACTIVITY | confirmed-hotel, ended-hotel, confirmed-shop, ended-shop | The only button is "Activity". It opens timeline, "8 actions, 27 to 29 Dec 2026": no revocation of 30 Dec and no `op_2b7d4e1f`. No page exists for a single service that is late, that is asked again, or whose sent request is read. | confirmed-hotel says the hotel "may still accept new actions", and then the person has no place to see whether it stopped. | A status page for one service, reached from the list and the history, with the late state and the reading of the request. A history that contains the stop. |
| D13-T-004 | P1 | D13-REVOKE | grant-not-sent (and revoking) | "To be revoked: What you confirmed: the flights grant, every grant of Atlas, or all access", over the button "Send the revocation again" (also `320_light_lv`). | A final act is repeated without a word on which of three it is. | Carry the object of the dialog: "the flights grant at Linnet Air", or one state for each. |
| D13-T-005 | P2 | D13-REVOKE | preview-hotel, preview-shop, confirm-hotel, confirm-shop | "What revoking Hotel Linden touches", button "Revoke Hotel Linden". | Reads as if the hotel were revoked. What ends is the access of Atlas there. | "Revoke Atlas at Hotel Linden", as the head of the dialog says. |
| D13-T-006 | P2 | D13-REVOKE | scope, scope-hotel, scope-shop | Seven reaches lead to the preview of the whole agent, three reaches of the hotel to the preview of the connection. A session, an installation, the forum and Linnet Air have neither preview nor question. The passport offers "Revoke Quay Forum" and "Revoke Linnet Air". | The smallest stop, ending one session, cannot be accepted: its result is not drawn. | Draw a session and an installation, and the forum as a single service. |
| D13-T-007 | P2 | D13-CONNECTIONS, D13-ACTIVITY, D13-REVOKE | all tables from 768 px, and running text at 320 | "traveler-" / "63" at `D13-REVOKE/preview/768_dark_lv`; "visitor-" / "17" at `768_light_ru`; "con_" / "4f1a9c" and "rcp_" / "9k4s7u2d" at `D13-ACTIVITY/after-revocation/1280_dark_en`; "buyer-" / "08" at `D13-REVOKE/scope-shop/320_light_lv`. | The locked rule, no identifier up to 20 characters on two lines, is broken in every list at 1280. At 1920 it holds. | Give the columns the width of an identifier and forbid the break, in text too. |
| D13-T-008 | P2 | D13-REVOKE, D01-RESULT, D10-PASSPORT | result, revoked-before-send, owner-view | "Flight, 206.00 EURop_9f3k7c2a" with no space. "Flight, waiting" has no price; its page is `op_2q6w8n1d`, the same route for 206.00 EUR. The passport: "Quay Forummember-42". | Glued words. The person seems to have two bookings of one flight. | Identifier on its own line. Another flight for the one that waited. |
| D13-T-009 | P2 | D13-REVOCATION, D13-REVOKE, D12-GRANT | all rows with a state and a note | "Not reachable the notice was not delivered", "Applied, not verified its own report, 12:04 EET", "Outcome not known yet sent 11:58 EET", «Исход пока неизвестен отправлено в 11:58». | Two statements read as one broken sentence, on the most important lines of the page. | A comma, or the note on a line of its own. |
| D13-T-010 | P2 | D13-ACTIVITY, D13-CONNECTIONS | every list at 320, 390 and 768 | `D13-ACTIVITY/flight-open/390_dark_ru`: «Билет не подтверждён» stands in the column of labels. In the same way "flight booked, 206.00 EUR" and `dec_7w2n4x` at `timeline/320_light_en`, `768_dark_lv`; "Agent member" at `site-blocked/768_dark_lv`. | What was done, for how much and with what doubt looks like a label for the next value. This was P3 for one column and is now on every row of the history. | The whole cell, main and second line, in the column of values. |
| D13-T-011 | P2 | D13-REVOKE | preview | "Finished: Every result and receipt stays", no list and no number. | The person cannot see what was completed under the access that ends. `HALLMARK.md` asks for it. | Number of finished operations with a link to them. |
| D13-T-012 | P2 | D13-REVOCATION | overdue | "Sensitive operations at both sites: Unavailable until a site confirms." | For an agent revoked for good this promises access after the confirmation. | "Refused by PactLatch for good. Whether the site still accepts them is not known." |
| D13-T-013 | P2 | D13-REVOCATION | applied-not-verified | Head: "Hotel Linden applied the policy". Lead: "That is the hotel's own report." | The largest words state as a fact what is only claimed, and call a revocation a policy. | "Hotel Linden reports that it applied the revocation". |
| D13-T-014 | P2 | D13-REVOCATION, D14-APPEAL | conflict, overdue | "Dispute the hotel's answer" opens the general form: "What you dispute: Choose one". The hotel is not carried over, and the simulation under it offers Paper Lantern. | The person has to say again what they pressed. | Open the form with the service and the revocation filled in. |
| D13-T-015 | P2 | D13-REVOCATION, D13-ACTIVITY | unsupported | "See the ended connection", on a page about Hotel Linden, opens the history of Quay Forum. | Wrong service, and from there "3 of 3" although the hotel can never be counted. | A history for the hotel, or no button. |
| D13-T-016 | P2 | D13-ACTIVITY, D11-REGISTER, D07-WP-AGENTS | profiles | "3 Nov 2026, 10:20 EET registered member-42", as in the plugin. D11-REGISTER/registered says 14:11 EET, after a document read at 14:02 EET. | One registration has two times, in J01 and R7. | One time. |
| D13-T-017 | P2 | D06-OPERATION, D06-RECONCILE, D06-REDELIVER, D01-RESULT | pending-verification, match, acknowledged | For `op_9f3k7c2a`: "Not part of a group" twice at the operator, "All items done" at the delivery, "Partly done" at the owner. | The paths J07 and R5 leave my groups with one operation and come to three answers about its group. | "One of three items of the trip" everywhere. |
| D13-T-018 | P3 | D13-REVOKE | sent-in-flight, confirmed-hotel | The request sent before the stop has one place in the full revocation and none for a single service (part of D13-T-003). | Uneven. | The same link. |
| D13-T-019 | P3 | D13-REVOCATION, D13-REVOKE, D12-CONSENT | all strips | "Stopped 30 Dec" / "2026, 12:00 EET" with half of the row free; in `320_light_ru` it takes three lines. | The first fact of the page is broken. | The date on a line under the state. |
| D13-T-020 | P3 | D13-REVOCATION | all | "New issuing", «Новая выдача», "Belongs to a new generation". | Words of the specification. | "New access: stopped". |
| D13-T-021 | P3 | shell | all, 320 Russian and Latvian | The lower edge of the environment box lies on the rule of the header. | Two lines collide. Left from N-072. | Space under the box. |
| D13-T-022 | P3 | shell | all, 1920 | The rule of the header stops at the content, the rule of the footer runs across the window (`D13-REVOCATION/overdue/1920_light_ru`). | Looks unfinished. | One length. |
| D13-T-023 | P3 | D13-CONNECTIONS | stale | "Filter", "Activity": "Refresh first". Reading history needs no fresh list. | A needless wait. | Leave Activity open. |
| D13-T-024 | P3 | D13-REVOKE | revoking | The dashed line of progress stands right above the dashed line of the simulation. | One is taken for the other. | Another form for one of them. |
| D13-T-025 | P3 | D13-ACTIVITY | basis, basis-hotel, basis-order | Three long pages with seven numbered parts each and equal weight. The answer, "your one-time decision, not the grant", is in part 3. | Looks generated. The reason to open the page is not at the top. | Say the answer in the lead. |

Good and worth keeping: the three parts of a stop, "Stored is not ended", the page of a request already sent, one choice for each right, what the service learns before the buttons, the comparison of three values, and the overdue rows that stay red until they are settled.

#### 4. Journeys, features and handoff paths

| Path | Verdict | Where and why |
|---|---|---|
| J01 | Holds, with one wrong time | Create, connect, register, decide, come back, block. The registration has two times (D13-T-016). The consent is of 29 Dec for a member of 3 Nov (D12-T-002). |
| J02 | Holds | shop-order, shop-granted 13:23, order 22.50 EUR at 14:12, #1042, basis-order. The narrow lists hide the order in the labels (D13-T-010). |
| J03 | Holds | hotel-limits, changed terms, 299.00 EUR decided 14:08, `op_6j3t9p2v`, basis-hotel. The state of the grant afterwards is unclear (D12-T-007). |
| J05 | Holds | confirmed, 1 of 3, stored, overdue, recovered, 2 of 3, 3 of 3, late revision, emails, terminal: one identifier, one clock, one count. The email with two of three I did not open. |
| J06 | Breaks | From D15-ORG-AGENTS/orphaned (Test, delegation closed) to D12-GRANT/orphaned (Live, granted by the organization). D12-T-005. |
| J07 | Breaks at the operator | Operation, amount and clock hold. The group does not (D13-T-017). |
| J09 | Breaks | D11-SIGNIN/reconnect to D13-ACTIVITY/after-revocation. D13-T-002. |
| R1 | Holds | The block of the site and D13-CONNECTIONS/site-blocked agree: 14:10, the grant stays without effect. The plugin says 14:11 at its own page, one minute later. |
| R3 | Breaks | partial-grant to the grant: another date and another kind of member. D12-T-002. |
| R5 | Holds in my groups | Changed fee, 206.00 EUR, sent 14:12, read 14:20, receipt `rcp_4m7t1q9z`. The group breaks as in J07. |
| R7 | Holds | Three versions of one connection, member-42 stays, 28 Dec 09:40 and 29 Dec 14:32 agree. |
| H1 | Holds | The same registration as J01, same remark. |
| H2 | Holds in the actions, not in the date | handoff, link, both limits, decision, result. The consent is asked on 29 Dec and recorded on 12 Dec (D12-T-002). |
| H4 | Holds | From overdue to APL-0462, in review, accepted, the email of 31 Dec 11:00. A dispute about the hotel has to be filled in again (D13-T-014). |
| H5 | Breaks | same-decision is Test, project-scope is Live; the last step by-site is the personal page of Alex Morgan and not the closed installation. |
| H6 | Breaks | The same step as J09. |
| K01 | Holds | Stored, applied by its own report, verified, overdue, conflict, unsupported, unreachable, late revision and reopened are all told apart. Remarks D13-T-012 and D13-T-013. |
| K02, activation | Holds in its data | The same request is asked for twice under two verbs (D12-T-010). |
| K03 | Breaks at one state | changed-meanwhile does not show the change (D12-T-004). A wider role never widens the grant, an unknown stays unknown. |
| K04, K05 | Not applicable | They do not pass through D12 or D13. |

Two of the older flows pass through my groups. F-04 (revoke a grant) holds; its page "revoking" does not name the grant (D13-T-004), and the stopped and the sent operation look like the same flight (D13-T-008). F-17 (set limits, use up the budget) holds as long as an answer comes and breaks at D12-CONSENT/grant-not-sent when none does (D12-T-001). Of F-17 I did not open D08-AGENT-MSG/needs-decision, D01-HISTORY/basis and the email budget-low; of F-04 not the email revoked.

#### 5. What I did not open

- 1,512 of the 1,760 frames of D12 and D13. Every state was opened at 1280 light English. In other variants I opened 88 frames: 36 of the 37 new states (not-sent-shop only at 1280 light English), and the states of earlier P0 and P1 findings named in part 2 with a variant. All other states of the two groups were seen in one variant only. For them I know that no frame is too wide, not that the Russian or Latvian text or the dark theme is right.
- For N-005 I looked at three of the named frames; the rest I judge by their measured width. Verdicts without a variant were made at 1280 light English.
- D08-EMAIL-IDENTITY/revocation-two-of-three, revocation-overdue and new-access; D08-EMAIL-GRANT; D08-EMAIL-RESULT/recovered; D08-CLI-REVOKE/all-verified and json; every plain text email. For the terminal I opened one frame, one-of-three at 80 columns.
- D10-INSTANCES, D16-AUTHORITY and the open lists of D14-APPEAL/compose, because the frame shows them closed. The neighbour states were opened at 1280 light English only, and in several the left edge was cut by my crop.
- Focus order, keyboard, screen reader, zoom, motion and the working of links cannot be seen in frames and were not checked. Nothing was run on this machine.
- The Russian and Latvian wording needs a native editor. I only marked what I could see from outside.

<a id="d14-d15"></a>

### Third audit: D14 and D15

Run 52943283717, commit `5642069`. Frames are named `{screen}/{state}/{width}_{theme}_{locale}`; where no variant is given, it is `1280_light_en`. "(I)" means the target of a button was read in `design/inventory.json` at that commit, because a frame cannot show it.

#### 1. Verdict

The two groups are complete as pages, and the one P0 of the last audit is gone: a declined move now ends as "The move is over: 2 of 3 moved". They are not ready for handoff, because the paper in the dispute packet gives away what the packet promises to hide, and several main buttons open a page that contradicts the one they were pressed on.

The three worst things:

1. The printed page of the packet for Linnet Air names Quay Forum, Hotel Linden and Paper Lantern, in the same row that says "without their names" (D14-T-001).
2. In a correction the owner can rewrite any of the nine statements, also those made by PactLatch or Linnet Air, and the packet then reads "No original missing" (D14-T-002).
3. The move of Atlas is told correctly on its own pages and denied by the next ones: "Ask Paper Lantern again" shows a moved hotel as undecided, and the connections and the passport after the move still show the old issuer (D15-T-001, D15-T-002).

New findings: P0 0, P1 9, P2 17, P3 12. Of the earlier P0 and P1 findings, none is Worse; the ones still Partly or Open are in the table below.

#### 2. Earlier findings

| ID | Was | Verdict | What the frame shows | Frame |
|---|---|---|---|---|
| A-001 | P0 | **Fixed** | All 11 screens, 183 states, have frames | D14-PACKET/exported |
| A-004 | P0 | **Fixed** | "Did not load" in the place of the missing value, the row keeps its name | D14-PACKET/partial, D14-POLICY/partial |
| A-005 | P1 | **Fixed** | No target without a drawn state (I) | D15-ORG-AGENTS/orphaned |
| A-006, A-008, A-009, A-017, A-028 | mixed | Cannot tell from frames | Need the manifest, the schema, manual records, a run without script, the tool's report | none |
| A-007 | P1 | **Fixed** | Pixel width of all 2,013 frames of these groups equals the named width | D15-ISSUERS/list/320_light_ru |
| A-010 | P1 | **Partly** | Taking over and asking another curator are drawn. Attesting a right, and restoring what Courier lost, still have no control | D15-ORG-AGENTS/recertification |
| A-011 | P1 | **Partly** | Only the appeal has it: "No answer came. It is not known if PactLatch received it", input kept. Packet export, issuer, directory, closing the profile, moderator's reply and asking a curator have none | D14-APPEAL/not-sent/320_light_ru |
| A-012 | P2 | **Fixed** | `registrations.moderate` is now required by the plugin screens (I) | none, inventory only |
| A-013 | P2 | **Fixed** | "Support, if this address should open", or an owner or administrator. The address is still cut to `/appeals/…` | D14-TRUST/forbidden, D15-ISSUERS/forbidden |
| A-014, Q-001 | P2, P1 | **Partly** | Appeal, packet and move have their own sentence. Trust, rules, issuers, agents, directory and privacy share "Nothing was lost and nothing was sent twice" | D14-POLICY/reopen, D15-MIGRATION/reopen |
| A-015 | P2 | **Fixed** | Rows, ring and fields keep their place while loading | D14-TRUST/loading, D15-MIGRATION/loading |
| A-016 | P2 | **Fixed** | Own trace ID and filled Retry on all ten error pages | D14-APPEAL/error |
| A-018 | P2 | **Fixed** | "Light Dark", active one underlined | D14-MODERATION/case/1280_dark_en |
| A-019 | P2 | **Fixed** | Sections closed on the phone | D14-PACKET/exported/320_light_en |
| A-020 | P2 | **Partly** | `id.fernhill.` / `example` and `pactlatch.` / `example` break in the table at 1280 and in the strip at 320; `hotel-status-notice.` / `txt` at 768 | D15-ISSUERS/offline, D15-MIGRATION/completed-declined/320_light_en, D14-APPEAL/reviewer-view/768_dark_lv |
| A-022 | P2 | **Fixed** | No struck values | D14-PACKET/correction |
| A-023 | P2 | **Partly** | Inside the groups the story agrees; across their edges it does not (D14-T-003, D15-T-002, D15-T-005) | D14-DIRECTORY/card |
| A-024 | P1 | **Fixed** | «Отказаться» | D15-ORG-AGENTS/handover/320_light_ru |
| A-025 | P1 | **Fixed** | «Получена», "Saņemšanas apstiprinājums" | D14-APPEAL/submitted/320_light_ru, D14-PACKET/exported/320_light_lv |
| A-026 | P2 | **Fixed** in what I opened | «Каталог компании» and "Uzņemšanas noteikumi" throughout | D15-DIRECTORY-SYNC/setup/320_light_ru, D14-POLICY/rules/390_light_lv |
| A-027 | P2 | **Fixed** | «Выбрать файл», «Файл не выбран» | D14-APPEAL/compose/320_light_ru |
| A-132 | P2 | **Open** | Paper: `--packet packet.zip`; the file is `packet-pkt_6r1y4b.zip` | D08-PRINT/dispute-packet/A4_en |
| K03 | feature | **Partly** | See section 4 | D15-ORG-AGENTS/list |
| K04 | feature | **Partly** | See section 4 | D08-PRINT/dispute-packet/A4_en |
| J06, J09, R2, R4, R6, H4, H5, H6 | steps | **Partly** | See section 4 | section 4 |
| Criteria without a drawn state | mixed | **Fixed** | Bound to drawn states (I) | D15-ISSUERS/own |
| Q-004 | P1 | **Partly** | Outcome is in the title. "Denied" and "Refused" are still the palest marks of their pages | D14-TRUST/reason-visible/320_light_lv, D14-POLICY/manual-refused/320_light_en |
| Q-005 | P1 | **Partly** | Most ways back are outlined. "Back" is copper on the packet when partial, stale or offline; "Open connections" is copper after a move | D14-PACKET/offline, D15-MIGRATION/completed-declined |
| Q-006 | P2 | **Partly** | "Unknown" has no ring; "Trusted" is copper where "Moved" and "Verified" are ink | D14-TRUST/facts, D15-ISSUERS/list |
| Q-007 | P2 | **Partly** | All decisions now confirm in a dialog; the page before it still differs (radio buttons, three stacked buttons) | D14-MODERATION/case, D14-APPEAL/reviewer-view |
| Q-008 | P2 | **Partly** | "Its own record about" / `visitor-17`; "The rejection of" / `APL-0457` | D14-APPEAL/in-review, D14-APPEAL/independent |
| Q-009 | P2 | **Fixed** | Words in three languages; codes only in the row "Codes in the API" | D14-POLICY/rules/390_dark_ru |
| Q-010 | P2 | **Fixed** in what I opened | Time and zone stay together, the break is before the year or the time | D14-POLICY/manual-refused/320_light_en |
| Q-011 | P2 | **Fixed** | Outcome in the title | D14-PACKET/incomplete-observation |
| Q-016 | P2 | **Fixed** | "Export what PactLatch holds about you, or close the profile." | D15-PRIVACY/reopen |
| Q-017 | P2 | **Open** | "Demonstration data: every count here is made up and measures nothing." inside the page | D14-TRUST/facts/1920_light_ru, D15-PRIVACY/deletion/1280_dark_en |
| Q-018 | P2 | **Open** | The rules of a notice end well short of the table under it | D14-POLICY/stale |
| Q-019 | P2 | **Partly** | "updated 14:05 EET", "Source silent since 09:40 EET" have no day | D15-ISSUERS/stale/320_light_ru |
| Q-020 | P2 | **Fixed** in what I opened | No "cabinet", no "catalogue" met | D14-PACKET/no-rights |
| Q-021 | P2 | **Partly** | «Загрузить: апелляция» remains. Not a native editor | D14-APPEAL/error/320_light_ru |
| Q-022 | P2 | **Fixed** | A framed box with margins | D15-ISSUERS/suspend-confirm/320_light_ru |
| Q-026 | P2 | **Fixed** | "Retry this part" and "Refresh" are buttons | D14-POLICY/partial, D14-POLICY/stale |
| Q-038 | P2 | **Open** | Metadata address cut at 1280; both issuer addresses at 320; the provider, the SCIM address and both secret references at 320 | D15-ISSUERS/add, D15-ISSUERS/add/320_light_ru, D15-DIRECTORY-SYNC/setup/320_light_ru |
| N-001 | P0 | **Fixed** | "The move is over: 2 of 3 moved", Paper Lantern "Declined", new connection "Not made" | D15-MIGRATION/completed-declined/320_light_en |
| N-002 | P1 | **Partly** | The same nine statements on every page. The part left out is not the same: D14-T-001 | D14-PACKET/recipient-view/390_light_lv |
| N-003 | P1 | **Fixed** | Widths measured; the named pages of six screens and the dialogs opened at 320 Russian, buttons wrap and nothing is cut except form values (Q-038) | D15-MIGRATION/two-of-three/320_light_ru |
| N-004 | P1 | **Fixed** | Each of the three decisions asks for a reason in its dialog | D14-APPEAL/reject-confirm |
| N-005 | P1 | **Fixed** | Three rights of Courier, 13:23, on both pages | D15-ORG-AGENTS/orphaned/390_dark_ru |
| N-006 | P1 | **Partly** | One case APL-0462 through the handoff. Its decision has no page | D14-APPEAL/late-in-review |
| N-007 | P1 | **Partly** | Dialogs everywhere except "Issue the correction" | D14-PACKET/correction-draft |
| N-008 | P1 | **Partly** | Check comes first; passed, failed and changed key are drawn. What is compared proves nothing: D15-T-003 | D15-ISSUERS/key-changed/320_light_ru |
| N-009 | P1 | **Partly** | "Local mode is off". The owner's setting it names is not linked, and the mode is never drawn on | D15-ISSUERS/local-mode/768_dark_lv |
| N-010 | P1 | **Partly** | "Remind the curator" exists. The curator's own act of attesting is drawn nowhere, so the overdue right can never be confirmed | D15-ORG-AGENTS/recertification/320_light_ru |
| N-011 | P1 | **Fixed** | The dialog lists all that is kept, with term and reason | D15-PRIVACY/close-confirm |
| N-012 | P1 | **Fixed** | "A service may decline": the old connection ends and Atlas loses access there | D15-MIGRATION/plan/320_light_ru |
| N-013 | P1 | **Partly** | Facts: "Never, declared 14 Dec 2026". The refusal page still puts version 2.1 with 14 Dec 2026 under "Checked" | D14-TRUST/facts/320_light_ru, D14-TRUST/reason-visible/320_light_lv |
| N-014 | P1 | **Fixed** | Times are no later than the load | D14-TRUST/stale |
| N-015, N-016 | P2 | **Fixed** | Result stays "Differs from agreed"; the correction concerns the missing original | D14-PACKET/in-dispute, D14-PACKET/correction |
| N-017 | P2 | **Partly** | The incomplete booking has its own packet. The check still opens `pkt-demo-0007`, "Complete" (I) | D14-PACKET/exported, D03-VERIFY/packet-verdicts |
| N-018 | P2 | **Partly** | The value column is honest. No choice per field | D14-PACKET/fields |
| N-019 | P2 | **Fixed** | Field name kept | D14-PACKET/partial |
| N-020 | P2 | **Partly** | Stale and offline hold the button with "Refresh first" or "No connection". Partial still drops it without a word ("Simulate version 4") | D14-POLICY/stale, D14-POLICY/partial |
| N-021 | P2 | **Fixed** | One small remain: the old copy of the agents, loaded 13:23, already shows Mara Lind, who accepted at 13:24 | D15-ORG-AGENTS/stale |
| N-022 to N-028 | P2 | **Fixed** | Reply added; "90 of 100"; facts and reason in the manual check; one line per fact; one word per level; counts agree; another curator can be asked | D14-APPEAL/reply-added, D14-POLICY/simulate, D14-POLICY/manual-review, D14-TRUST/facts, D14-TRUST/corrected, D15-ORG-AGENTS/ask-curator |
| N-029 | P2 | **Partly** | The name is carried on the first try; "Enter another name" after a failed check of `issuer.northgate.example` opens a form with `id.hotellinden.example` (I) | D15-ISSUERS/check-failed/390_dark_ru |
| N-030 | P2 | **Fixed** | One wording, own services only | D15-ISSUERS/suspended |
| N-031 | P2 | **Partly** | History export and Server are drawn. The passport still says issuer `pactlatch.example` | D15-MIGRATION/history-export, D10-PASSPORT/owner-view |
| N-032 to N-036 | P2 | **Fixed** | Export in preparation is listed; "SCIM 2.0, 2 errors"; blank first form; queue in order with a first reply; appeal can be withdrawn | D15-PRIVACY/requests-preparing, D15-DIRECTORY-SYNC/setup, D15-DIRECTORY-SYNC/connect, D14-MODERATION/queue/320_light_lv, D14-APPEAL/withdraw-confirm |
| N-037 | P3 | **Partly** | The last line of the typed text is still cut at 320 («как три запроса») | D14-APPEAL/not-sent/320_light_ru |
| N-038 | P3 | **Fixed** | "Sent" with its time; the account "is closed" | D14-MODERATION/decided |
| site-N-027 | P3 | **Fixed** for the directory | Demonstration line on the empty pages too | D14-DIRECTORY/none/320_light_ru |

#### 3. New findings

##### P1

| ID | Screen, state | Evidence | Effect | Fix |
|---|---|---|---|---|
| D14-T-001 | D14-PACKET/exported, D08-PRINT/dispute-packet | The ZIP for Linnet Air holds "a page to read and print". That page, A4_en, A4_ru and Letter_en, page 3, "Left out": "Connections at Quay Forum, Hotel Linden and Paper Lantern. Other services are no part of this dispute. The recipient reads "other services", without their names." D14-PACKET/recipient-view promises "no other service appears in it". Page 2 also says "Stated by: You" to the airline | The airline learns three other services of the owner, against the promise made before the export and against `PRD.md` K04, which excludes data of other sites. I rate it P1, not P0, because the frame does not say whose copy it is; if it is the one in the ZIP, treat it as P0 | Print the recipient's wording: "Other services", and "The owner of traveler-63" instead of "You" |
| D14-T-002 | D14-PACKET/correction-draft, correction | "Statement to correct: Gaps", stated by PactLatch, "What it should say: No original is missing: Linnet Air added the payment record." All nine statements can be chosen (`design/preview/src/app/copy/d14.ts:1695`). The result says Completeness "No original missing". Nothing shows that the record was received or checked. One press, and "An issued correction cannot be removed" | One party writes what PactLatch or the other party states, and a signed packet carries it. The five verdicts lose their worth | Only the owner's own statements are editable; others are read again from their source, with the time of the reading. Confirm in a dialog |
| D14-T-003 | D14-DIRECTORY/card | All variants opened: "Version 2.1, Publisher's statement, 12 Dec 2026". D14-TRUST/facts: "Alex Morgan said so. The publisher has not confirmed it", "declared 14 Dec 2026". D10-VERSIONS/unverified: "None published for this build" | The public card names a source that did not make the statement, two days before it was made | "Statement of the owner, 14 Dec 2026", or leave the version off the card until the publisher confirms it |
| D14-T-004 | D06-CLOUD-ORG/restricted to D14 | "Open the appeal" opens D14-APPEAL/in-review (I): APL-0457, "You, Alex Morgan", about Hotel Linden. The appeal against this restriction is MOD-0414, opened 29 Dec 12:20, while the restriction dates from 14:10 | The operator lands in another person's case; the appeal is older than what it contests | Link to D14-MODERATION/own-case and put the restriction before 12:20 |
| D15-T-001 | D15-MIGRATION/two-of-three, partial | The page: "Asks Paper Lantern only. The two that moved are not asked again." Its main button "Ask Paper Lantern again" opens in-progress (I): "Moved at 1 of 3 services", Hotel Linden "Asked, deciding", "Old connection: Still in force" | A finished move looks undone, and an ended connection looks alive | Open D15-MIGRATION/resumed |
| D15-T-002 | D15-MIGRATION/completed, completed-declined | "Atlas is now issued by id.fernhill.example. Paper Lantern declined, and Atlas has no access there." The copper "Open connections" leads to D13-CONNECTIONS/by-agent, Paper Lantern "Active until 5 Jan 2027"; "Open the passport" to D10-PASSPORT/owner-view, "Issuer pactlatch.example", four active connections | The first check after the move denies it and shows access that ended | One state of each page after the move: new issuer, ended connections, Paper Lantern ended |
| D15-T-003 | D15-ISSUERS/key-changed, checked | "Key ID the issuer told you", compared with `kid_pl_2026_12`. A key ID is a label the sender of the metadata picks. No fingerprint on either page. checked: "id.hotellinden.example is who it says it is", from metadata signed by its own key | Whoever replaced the key can repeat the label. The comparison protects nobody, yet it unlocks "Trust the new key" | Show the fingerprint of both keys and compare that; in checked say what was checked: "The metadata is signed by the key it names" |
| D15-T-004 | D15-ORG-AGENTS/list, recertification, handover | "Suspended: needs a new decision", "A new decision of yours, approved by a second person". No control leads there. D12-CONSENT/two-approvers exists (Mara Lind approved 14:02, waits for Idris Vale), but these pages do not mention it | After the handover the person cannot restore Courier, and cannot see that a request is waiting | "Ask to restore drafts and booking", then "Waits for Idris Vale until 30 Dec 2026, 14:02 EET" |
| D15-T-005 | D15-ORG-AGENTS/list, D11-SERVICE-ROLE/assigned | List: Courier "drafts and booking suspended". The step it opens: role "Draft writer Read threads, write drafts", "Active", no suspension; assigned-waiting has the role given again at 14:10 | Two answers about one right at one moment (K03) | Show "Drafts: suspended, needs a new decision" in assigned |

##### P2

| ID | Screen, state | Evidence | Effect | Fix |
|---|---|---|---|---|
| D14-T-005 | D14-APPEAL/late-in-review | The email of the decision has "Open the decision" for APL-0462; no state shows it; the only link of the page goes back to the revocation (I) | The person cannot read the reasons on the site | A decided state for APL-0462 |
| D14-T-006 | D14-APPEAL/accepted, reviewer-view | Accepted: three entries carry one key. reviewer-view: "Three entries at 18:04 EET, each with its key"; rejected: each entry has its own key | The decision does not follow from the evidence | Show the key of each entry |
| D14-T-007 | D14-APPEAL/submitted, in-review, reviewer-view | The text of the applicant is on none of the three | The applicant cannot read what was sent, the reviewer decides without the argument | Show the text and the note |
| D14-T-008 | D14-APPEAL/stale, offline | "nothing is sent until the connection returns", with "Withdraw the appeal" enabled. D14-PACKET/offline holds even its navigation | One rule applied two ways; a final act on an old copy | Hold it with the reason |
| D14-T-009 | D14-TRUST/facts, stale, offline, reopen | "1Dispute it", Russian «1Оспорить», run together in the table. On the phone it stands alone between two rows | A count reads as a word; the action seems to belong to nothing | Space, or its own column |
| D14-T-010 | D14-MODERATION/case | Prefilled: "The DNS record ... has been absent since 29 Dec 2026, 09:30 EET", with "Accept the complaint" already chosen. The evidence: present 3 Nov, absent at the reading of 29 Dec | The reason says more than is known, and the decision is suggested | "was absent when read on ..."; no default choice |
| D14-T-011 | D14-PACKET/original-unavailable | "Nobody outside Linnet Air saw the record", beside a charge "Read back by PactLatch" | Unclear what PactLatch saw | "PactLatch read the amount, not the record" |
| D14-T-012 | D14-PACKET/recipient-purpose | "Another recipient" has no field and no state | A choice that leads nowhere | Address field and its check, or remove it |
| D14-T-013 | D14-TRUST/other-context | Domain read "1 day ago"; facts: 29 Dec 09:40 of the same day | Two ages for one fact | One time |
| D15-T-006 | D15-PRIVACY/close-confirm | At 1280, 768, 390 and 320 the dialog is taller than the window and opens at its end: the title and the first rows are out of sight, no sign that there is more above | The most final act of the product starts without its question | Keep the title and buttons in place, scroll the list between them |
| D15-T-007 | D15-PRIVACY/deletion | "Nothing more is asked of you", "No further message follows", with "Confirmed at 1 of 3 sites", Paper Lantern "Offline: no answer yet" | The person never learns whether the other two ended access | "One more email when the sites answer, or after the term" |
| D15-T-008 | D15-ISSUERS/list | Ink "End trust in this issuer" once under two rows | It is not said which issuer | An action in each row |
| D15-T-009 | D15-MIGRATION/plan, D15-ISSUERS/list | Atlas is personal and moves to `id.fernhill.example`, trusted for "Service agents of Fernhill Labs" | By the organization's own list, that issuer may not vouch for Atlas | Another issuer, or a purpose that covers it |
| D15-T-010 | D15-MIGRATION/completed, completed-declined | Plan: the grant at Linnet Air is not copied, "you decide on it again". The end pages do not mention it | An open decision is lost | A row and an action |
| D15-T-011 | D14-POLICY, D15-ISSUERS, D15-ORG-AGENTS, D15-PRIVACY, partial | Main action gone without a reason, while stale and offline keep it and say why | The person looks for a button | Hold it with "Part of this page did not load" |
| D15-T-012 | D11-SIGNIN/reconnect | "Quay Forum moved to another issuer"; it was Atlas that moved | Wrong subject on the step of J09 | "Atlas moved to another issuer" |
| D15-T-013 | D15-MIGRATION/history-export, D15-DIRECTORY-SYNC/synced, D15-ORG-AGENTS/curator-asked, D14-POLICY/manual-admitted, manual-refused | One pattern: title, three facts, rows of label and value, an outlined way back. Nothing marks what changed | These look generated: a refusal and an export read alike | Lead with the thing that changed, drop rows that repeat the lead |

##### P3

| ID | Screen, state | Evidence and fix |
|---|---|---|
| D14-T-014 | D14-APPEAL | APL-0463 is of 29 Dec, APL-0462 of 30 Dec. Put numbers in order of time |
| D14-T-015 | D14-APPEAL/late-submitted, more-evidence | No "Withdraw", while the first appeal has it; more-evidence has only "Send the reply" |
| D14-T-016 | D14-MODERATION/replied | Going back to the case still shows the reply as due |
| D14-T-017 | D14-MODERATION/decide-confirm | No result page for "Reject the complaint" |
| D14-T-018 | D14-MODERATION/queue | MOD-0414 is a conflict case but, unlike two others, is not marked "with Daniel Okafor" |
| D14-T-019 | D14-PACKET/in-dispute | "One field is disputed", two rows marked |
| D14-T-020 | D14-PACKET/exported, 320_light_lv | "kontaktinformācij" / "a" breaks inside the word |
| D14-T-021 | D08-PRINT/dispute-packet | Five pages, about half of page 2 and two thirds of page 3 empty |
| D15-T-014 | D15-MIGRATION/completed, completed-declined | "Revoked at all three" and "Ended at all three" for one fact |
| D15-T-015 | D15-ORG-AGENTS/reminded | "A reminder was sent", yet the row says "reminded on 27 Dec 2026", and the new one has no time |
| D15-T-016 | D15-DIRECTORY-SYNC/catalog-stale | Last success 28 Dec 09:40, reached from a page that synchronized 29 Dec 13:23 |
| D15-T-017 | D15-ORG-AGENTS/recertification, 320_light_ru | Six records of four rows, the action after about 2,700 px; the overdue right deserves its action beside it |

Pages that work well: D14-APPEAL/in-review (what you see beside what the hotel sees), D14-TRUST/facts and deny-wins, D14-PACKET/no-rights and withdrawn, D15-MIGRATION with its ring, D15-ORG-AGENTS/handover, D15-ISSUERS/stale.

#### 4. Journeys, features, handoff paths

| Path | Result | Where it breaks and why |
|---|---|---|
| J06 | Breaks after the handover | One story to there: account closed 13:23, three rights, accepted 13:24. Then no way to the new decision (D15-T-004), and the role step shows drafts as active (D15-T-005) |
| J07, branch through D14-PACKET/incomplete-observation | Holds in D14, breaks at the check | Own packet `pkt_9t4v2k`, paid, ticket not known. The verifier opens `pkt-demo-0008` |
| J09 | Breaks twice | Passport, plan, two-of-three and resumed agree. "Ask Paper Lantern again" goes back in time (D15-T-001); the pages after the end show the old issuer (D15-T-002). reconnect has the right time, 14:21, and the wrong subject |
| R2 | Holds | `issuer.northgate.example` at Stores desk, 13:52, to add, checked, added. It ends in two-of-three, where J09 breaks |
| R4 | Breaks at list to assigned | D15-T-005. last-unit and unit-match agree on the laptop and the times. sold-out is a flight |
| R6 | Holds, except the public card | Unverified version, facts, APL-0457, accepted 30 Dec 10:15, counted again, access restored: IDs and times agree. The card contradicts the first step (D14-T-003); the evidence is weak (D14-T-006) |
| H4 | Holds, last page missing | APL-0462: 12:00, 12:00:30, 12:14, filed 12:20, decided 31 Dec 11:00. No page for the decision (D14-T-005) |
| H5 | Holds in part | project-scope and list agree. Local mode is only described, never on, so the first step is hypothetical |
| H6 | As J09 | Same two breaks |
| K03 | Breaks at one step | Granted, allowed and in effect agree in orphaned, handover and D12-GRANT/orphaned; assigned disagrees (D15-T-005) |
| K04 | Breaks at the print, the correction and the check | D14-T-001, D14-T-002, N-017. Recipient, refusal after a lost right, expiry and withdrawal hold with one clock |
| K01 | Holds where it touches D14 and D15 | D15-PRIVACY/deletion keeps verified, stored and offline apart ("Confirmed at 1 of 3 sites"), and says no later message will come (D15-T-007) |
| K02 | Holds in D14-POLICY/simulate | 100 requests, 90 decided under both versions, 10 without a decision; the draft changes nothing. The feature's own screens are in D05 and were not opened by me |
| K05 | Not judged | No page of these groups belongs to it |

#### 5. What was opened and what was not

**Opened: 254 frames of these groups and about 44 of neighbours.**

- 1280 light English: all 183 states of the 11 screens, so all 32 states added since `19ac4dd`. Loading, error, forbidden and empty were read at reduced size.
- 320 light Russian, 37 (five dialogs only in their upper 1,500 px): MIGRATION plan, two-of-three, completed; ISSUERS list, add, checked, key-changed, stale, empty, reopen, suspend-confirm; APPEAL compose, not-sent, submitted, in-review, more-evidence, rejected, independent, reopen, error; PACKET correction, withdraw-confirm; TRUST facts, issuer-stale; POLICY admit-confirm; MODERATION case, decide-confirm; ORG-AGENTS list, handover, recertification; DIRECTORY-SYNC setup, unmapped-groups, catalog-stale; PRIVACY deletion, close-confirm; DIRECTORY card, none.
- 320 light Latvian 6, 320 light English 4, 390 dark Russian 4, 390 light Latvian 7, 768 dark Latvian 4, 1920 light Russian 4, 1280 dark English 3, 390 light English 1, 768 light Russian 1.
- Neighbours: D01, D03, D05, D06, D08, D09, D10, D11, D12 and D13 pages at the ends of links, in 1280 light English, and the printed packet in all three formats.

**Measured, not looked at:** the pixel width of all 2,013 frames.

**Not opened:** the other 1,759 frames of these groups in other widths, themes and languages. In particular most of the 20 MIGRATION frames named by N-003 at 320, and most states in Latvian and in the dark theme. Of the paths: D01-APPROVE/new-revision and D08-EMAIL-RESULT/indeterminate (J07).

**Limits.** Frames show no focus order, keyboard, zoom, screen reader or motion, so I claim nothing about them. Targets of buttons come from the inventory. To compare frames I cropped, scaled and placed copies side by side with `ffmpeg` in a scratch folder; no frame and no file of the repository was changed. I read Russian and Latvian for meaning and am not a native editor of either.

## Answers by group

Written by the models that changed the pages. An answer says what was changed in the source, not what a run showed.

### site: D02, D03, D16-AGENT-LOGIN

Nothing was built, typechecked, linted or rendered. Only text scans ran: brackets and quotes, three arguments of x(), `SCREEN/state` ids against the inventory, properties of the word tables, label length. `apply_inv.py` without --write: 0 problems.
Paths are under design/preview/src/site/.

| ID | What was done | Files |
|---|---|---|
| D03-T-001, site-N-001 | Exit codes 2 invalid input, 3 mismatch or refusal, 4 not enough data, 5 temporary failure; the text after them speaks of 3 and 5; three languages | copy/docs.ts |
| D02-T-001 | A lost confirmation: "Sent, and not known whether it arrived", in the row and in the sentence | copy/play.ts, islands/Playground.tsx, screens/Playground.astro |
| D02-T-002, A-057 | A hold: effects 0, charged 0, nothing to deliver; only the fact check is unknown | engine.ts, copy/play.ts |
| D03-T-002, d08 line 111 | Words name a JSON receipt or a packet ZIP up to 1 MiB. **The page does not open a ZIP**: a chosen ZIP is refused and the page says why. The packet of the dispute (`pkt_6r1y4b`) is a signed fixture, marked as a sample built into the page. No check in verify.ts was changed | receipts.ts, copy/verify.ts, islands/Verify.tsx, screens/Verify.astro |
| D01-T-024, N-017 (d14) | The page side is ready: D03-VERIFY/packet-dispute shows 1 original missing and "Differs from agreed". The links are the integrator's, see requests | receipts.ts, copy/verify.ts |
| D03-T-005 | The first sample is a completed operation; the refusal is the second, "Authentic refusal" | receipts.ts, copy/verify.ts |
| D03-T-006 | `source_unavailable`: look the operation up, then repeat with the same key | copy/docs.ts |
| D03-T-007 | "Age of facts at signing"; "Freshness limit" is gone from the verifier | copy/verify.ts |
| D03-T-003 | One table of action names for the card and the registry. The draft has its own row and run; the sandbox run covers authorize, capture, refund; Publish (CMS) and Refund (Shop) say "Not proven yet" | copy/catalog.ts |
| D03-T-008 | Rows for Example Billing, Example Payments, the generated adapter and the draft; columns action and level; a filter by action; one number per run (two pages about one run share 0101); commit and package null, "None: no release is published yet"; a failed, expired or waiting check has no level. `pending` has no row: it has no result. `test_set` stays the same in every report: it names the one conformance set | copy/catalog.ts |
| D03-T-010 | "Install 2.1.0 for 6.7" on the stale page; "Use 9.4: it passed" is a link | copy/catalog.ts |
| D03-T-004 | Paths grouped: identity, access, actions, evidence. The page says it is an excerpt and that the OpenAPI file is not published (the repository has no `contracts/` yet), so there is no link | copy/docs.ts |
| D03-T-009 | The forum is first in the list and in the tree, "Five ways", button "Open the forum setup" | copy/docs.ts, screens.ts |
| D02-T-004 | The lead speaks of email delivery | copy/run.ts |
| D02-T-005 | Every status link opens D02-STATUS/empty; inventory patch for D02-CLOUD, D02-5XX, D02-SHELL/footer | routes.ts, inv/site.json |
| D02-T-006 | Security: main action "Report a vulnerability" (GitHub's private form); channels in Security and Community are links | copy/trust.ts |
| D02-T-007, site-N-024, A-032, site-N-020 | One object in the first screen, see below; legal and policy pages have a small head and quiet rows | figure.ts, Figure.astro, Page.astro, screens.ts, site.css, copy/run.ts, trust.ts, bench.ts, catalog.ts, docs.ts |
| D16-T-001 | The seal takes the right half on `choose` and `models`; the profiles moved under the fold | copy/login.ts, site.css |
| D03-T-011 | Head and codes aligned, smaller heads on phones, no break in "e-pasta" in both leads, 8 kg kept together in the playground | copy/docs.ts, play.ts, run.ts, site.css |
| D02-T-008 | Stock before the order; hold as above and without "cancelled" in RU and LV; level as word and identifier; keyboard "not checked by a person yet"; the release is "a sample release, its files are not published" | copy/play.ts, docs.ts, catalog.ts, trust.ts, run.ts |
| A-015 | The loading page has the shape of the drop zone, the select and the result | screens/Verify.astro, site.css |
| A-062, site-N-006 | The row says how page width is checked | copy/trust.ts |
| D10-N-062, K05 | Names not swapped (A-031), as agreed. One constant `CMS` | copy/catalog.ts, run.ts, login.ts |
| A-008 | Not mine: right and focus are fields of the inventory | none |
| A-009 | Open by nature: a person has to check keyboard, zoom and screen reader; the page says so | none |
| D02-T-003 | The integrator's (system/shared/copy.ts) | none |
| site-N-009 | Checked, no change needed: the button passes `sample=quickstart`, and that sample is rcp-demo-0002 | none |

#### Objects
- Cloud, Status, Security: a seal, one ring for each row beside it (solid holds, lit acts, open waits).
- Self-host, Releases, Compatibility, Integration cards, Community: a printed record under a woven band computed from its name; the release carries its SHA-256 as a serial number.
- Integrations: five seals, each with one ring more. Benchmarks: the target limits to scale and 95 of 100 pairs. Support: a printed index. API: one call and its answers.
- Without an object: Status loading and error; Example Shop with incomplete mapping; Integration install and diagnostics; Compatibility submit and none; the other API pages.

#### Requests to the integrator
1. Apply inv/site.json and write the page file of D03-VERIFY/packet-dispute. **Without the page file and the entry the build may fail**, because the builder already draws the state.
2. After that: D14-PACKET/exported and the D01 link for `pkt_6r1y4b` go to D03-VERIFY/packet-dispute.
3. D05-SERVICES/compatibility, Hotel Linden: remove the link or point it to D03-COMPATIBILITY/matrix; `detail` is about Example CMS.
4. D04-SIGNIN: its error page still points to D02-STATUS/operational; `empty` is the honest target.

#### Invented or changed facts (for the owner)
- rcp-demo-0006 (completed sample); the values inside the dispute packet fixture: receipt rcp_9x3b6j4m, dispute dsp_3c8w5x, facts up to 7200 s old.
- Registry: run numbers 0101 to 0108 and 0099; sandbox action extended with the refund.
- The private form and Discussions links assume that both are switched on in the GitHub repository; not checked.
- The width row describes the check in CI; it claims no result for this commit.

#### New state
D03-VERIFY/packet-dispute.

#### Build and layout risks
- Figure.astro, figure.ts and about 90 new lines of CSS have never run. Look first at: COMPATIBILITY/matrix (word budget, near the limit of 95), INTEGRATIONS/all, RELEASES at 320 px (serial), BENCHMARKS at 320 px (names on the rule), all in RU and in the dark theme.
- The matrix is two tables: the filter and its count act on the first one (7 valid rows), not on the 3 rows without a valid result. Filters for database and account model are still missing.

### d01: answers to audit3/d01.md

Files: `design/preview/src/app/copy/d01a.ts` (a), `design/preview/src/app/copy/d01b.ts` (b), patch `inv/d01.json` (inv).

**Nothing was built, typechecked, linted, tested or rendered.** Run: `apply_inv.py` without `--write` (0 problems in the last run) and a plain python scan of both files (balance of brackets and quotes, three arguments in all `x()` calls, every applicable state drawn once, ids against the inventory; ids drawn through a helper were matched by hand).

#### New findings

| ID | What was done | Files |
|---|---|---|
| T-001 | pending-verification speaks "as of 14:12 EET" and no longer opens the stages; an event "Booked and paid, no ticket yet" leads to `stages`, now the result "Paid, the ticket is open" with 206.00 EUR charged. Its way back to "Not known yet" is gone; an event leads to the issued ticket. D06 readings are d06's | b, inv |
| T-002 | New compose for an unknown outcome: command and time, the readings without an answer, no charge, no receipt, nothing chosen or typed, back to investigating; its own no-answer, withdrawn, opened and history pages | b, inv |
| T-003 | New decision `new-offer`: `ofr_8h3n6q`, shown 14:45, decide by 15:10, no "agreed 199.00"; its approval, refusal and result. `requested` leads there; see request 1 | a, b, inv |
| T-004 | The five receipts stand on the page of every receipt: four facts, agent, connection, basis, closing and acknowledgment times, sequence, "Verify". No print or export: D08 has no page for them | b, inv |
| T-005 | Both rows say "Not known until the server answers" | a |
| T-006 | The replaced attempt is `op_7n4b2j9s`; replaced by `op_9f3k7c2a`, revision 2 | b |
| T-007 | "Open the receipt" on recovered, hotel-match and the new book-match; new receipts recovered, hotel, book; each row of the completed group opens its item | b, inv |
| T-008 | committed-match opens its trip; in-investigation has events to both ends; two-person-waiting has an event to the second person's page | a, b, inv |
| T-009 | "Open the dispute" leads to the open dispute | b, inv |
| T-010 | New `found-late`: read 14:52, with its history. The old edge stays (registry) as "Other branch: answered at 14:13" | b, inv |
| T-011 | Four new histories (sent again, no reply possible, attempts ended, not signed), each back to its receipt; receipt-open keeps committed-ack-pending and now has signing and sending | b, inv |
| T-012 | Operation, time with zone and environment on the recorded and refused pages (a grant has its reference, or "Not created"); card, post, shop order and new offer lead to a result | a, b, inv |
| T-013 | one-time stands at 14:03 with 37 minutes left, no-difference is read at 14:03; no-difference, none-of-three and partial-consent say "Offered". The shop keeps "Asked for": the agent's order, not an offer | a |
| T-014 | new-revision says only that it is one of three items, and has no link to the trip | a, inv |
| T-015 | The way back became "Withdraw the request" with a page of the recorded withdrawal and the offer as last known at 14:10. The same on the refusal reason and on both disputes | a, b, inv |
| T-016 | New `expired-approved`, reached from queued | b, inv |
| T-017 | Names prototype aa13 and its record; "Not checked by PactLatch", "Reported as done", open rings, no issuer | b |
| T-018 | 118.00 EUR released, Riga to Tallinn. D13-REVOKE/result is d12-d13's | b |
| T-019 | The second page is Mara Lind's, after Alex Morgan at 14:12; her approval and refusal have their own pages, and Alex sees `second-refused` | a, b, inv |
| T-020 | Requested at 14:42; ends by 14:57 if no offer comes | a |
| T-021 | Order everywhere in D01: read 14:13, ticket and receipt 14:14, acknowledged 14:15 | b |
| T-022, T-023, T-024 | Other fixers. No D01 change | none |
| T-025 | Address row added | a |
| T-026 | Environment on group, comparison, dispute, evidence and request; deadline and environment on all-or-none-unavailable | a, b |
| T-027 | The strip has group, charged and environment; all-or-none-rejected has the delivery column and `grp_7d4k1m` | b |
| T-028 | "Not started yet" on both | b |
| T-029 | "Mara Lind, administrator, or Idris Vale, owner of Fernhill Labs" | a |
| T-030 | Names 206.00 EUR | a |
| T-031 | `op_5r8c1m4x` | b |
| T-032 | The consent of 14:04 is event 2 (also asked by d08): review-no-effect is 3 after 2, refusal 4, booking 5; the chain has 6 | b |
| T-033 | New `accepted-differs`: the answer names 213.00 EUR, the charge is not known; the unknown receipt leads there and back | b, inv |
| T-034 | 271.00 EUR, operation `op_5v1h8g3c`; 262.00 EUR stays the flight without free cancellation | b |
| T-035 | pending-verification says what a revocation does to a sent request; hold says since 14:11 | b |
| T-036 | Plain words; the incident in the four histories of the dispute and refund; own breadcrumb for the import; the device note left the log | b |
| T-037 | The settled ring | a |
| T-038 | First answer by 30 Dec 2026, 14:20 EET | b |
| T-039 | The organization's frame, signed in as the operator Elin Sato; the masked comparison names her too | a, b |
| T-040 to T-043 | Other fixers (D08, D13) | none |
| T-044 | D01 side: `op_8e2f5a7c`, 13:50, 199.00 EUR, received 13:51. The email in D08 must follow | b |

#### Earlier findings that were not Fixed

| ID | What was done | Files |
|---|---|---|
| A-008 | `focus` on 6 states of D01 and `right` on 7 | inv |
| A-013 | T-025 | a |
| A-023 | T-013 | a |
| A-035 | T-004 | b |
| A-047 | T-012, T-026 | a, b |
| N-010, N-015 | T-003, T-014 | a, inv |
| N-013 | Not changed: the sections carry the source and time that the strip has no room for. To shorten the page is a decision of the owner | none |
| N-021 | T-036 | b |
| Q-029 | "installation" in place of "instance" | a, b |
| A-015, Q-010, Q-018, Q-019, Q-039 | Shared engine and styles, with the integrator | none |
| A-005, A-006, A-009, A-017 | "Cannot tell from frames": need a run | none |

#### Journeys

| Path | Answer |
|---|---|
| J03, J04, H2 | Receipts open (T-007). D06 side: d06 |
| J07 | T-001, T-021 |
| J08, R4 | T-044 |
| F-02, F-04 | T-005, T-013; T-018 |
| F-05 | T-008, T-014 |
| F-06 | T-002, T-010 |
| F-07 | T-011 |
| F-15 | T-019, T-008 |
| F-16 | T-003, T-016 |
| F-18 | T-008 |
| F-27 | T-017 |
| F-28 (from d04-d09) | Event "The session ended" on `D01-APPROVE/changed-fee`: D04 says the session ended at 14:12 with the decision not given, which fits the page of 14:10 and not one-time (14:03) |

#### Requests

1. Registry: `D01-REQUEST-NEW/requested > D01-APPROVE/new-revision` should become `> D01-APPROVE/new-offer`. Until then the old edge stands as "Other branch: revision 2 came".
2. Registry: `D01-RESULT/investigating > committed-match` should become `> found-late`; then the event "Other branch: answered at 14:13" can go.
3. `design/flows.md`: F-13 steps 1 and 4 name the flight pages; the hotel pages are `changed-nonprice` and `irreversible`. F-15 step 4 ends at `recorded-second`; F-16 step 5 at `new-offer`.
4. d08: the sold-out email needs `op_8e2f5a7c`, 13:50; the prints copy the new sequence numbers by themselves. The head of a print is dated by `d.at.acked`; a receipt is issued at 14:14 (`d.at.issued`).
   `d08a.ts` dates the last attempt of the dead letter 30 Dec, 14:13; it is 14:14 now.
5. d08: the label "Group" in the strip of D01-RECEIPT is kept.
6. d12-d13: `op_7b3d2e9f` (guidebook, 27 Dec, 16:05) is another order than the trip's guidebook of 29 Dec, though both cost 18.50 EUR. Confirm, or align one.
7. Stub pages for the 31 new states.

#### Facts invented or changed, for the owner

- New operations: `op_3k8w5r1b` with `rcp_2j6v9n4e` (guidebook, agreed 14:04, read 14:05, received 14:06), `op_4m9d1x7q` (card), `op_8w3r6k2n` (post), `op_6c2p9v4h` (new offer, approved 14:48, read 14:49, booking LA4TN8), `op_9d4y6t1k` (unconfirmed sender), `op_7n4b2j9s` (replaced), `op_5v1h8g3c` (search that found nothing).
- `grp_7d4k1m` (order inside the shop), `dsp_6m2t9h` (dispute about an unknown outcome, 14:45).
- The flights grant was given at 10:05 on 29 Dec, before its first use at 10:15. The partial result was agreed at 14:04.
- Hotel receipt received 14:10; refund receipt received 15:21; records that answered late: 14:52.
- Second approval or refusal at 14:16. A request for a new offer ends after 15 minutes.
- Receipt attempts: 14:14, 14:15, next 14:17; the last of a dead letter 30 Dec, 14:14 (D08 says 14:13).
- 271.00 EUR for the cheapest fitting flight that was too dear.
- One dispute at a time can be open for an operation, and after a withdrawal a new one can be opened. The page said "only once" before. This is a rule of the product, not only a text.

#### New states (31)

- APPROVE: recorded-second (end), new-offer, recorded-new-offer
- DENY: denied-new-offer, denied-second (end), reason-saved, reason-withdrawn
- REQUEST-NEW: withdrawn
- RESULT: book-match, new-offer-match, card-changed, post-published, shop-new-match, found-late, accepted-differs, expired-approved, second-refused
- RECEIPT: recovered, hotel, book
- HISTORY: found-late, disputed-unknown, receipt-retrying, receipt-no-reply, receipt-undelivered, signature-open
- DISPUTE: compose-unknown, not-sent-unknown, withdrawn, withdrawn-unknown, submitted-unknown

#### Build risks

- The builder throws if an id of the patch is not drawn or the reverse. Both files need `inv/d01.json` applied in the same commit.
- d01b.ts imports `OPS` from d01a.ts, and both import `STAFF` from ops.ts. No cycle was seen in their imports.
- New receipts change the length of D08-PRINT/refusal and /terms-changed by at most a digit; the structure of the receipt page is the same.
- Length on a phone was not seen: the group strip with three cells, the unknown-outcome dispute form.
- 26 pages of D01 have no action or event of the inventory that leads to them (for example hold, superseded, signature-pending, chain, live). The audit named three such pages; those are linked now.

### D04 and D09 fixes after audit3 (agent d04-d09)

Nothing was built, linted, type-checked, tested or rendered. Text scans only: brackets and quotes balance in both files, all 962 `x()` calls have three arguments, action and event ids were compared with the patched inventory state by state (ids drawn through helper functions were read by eye), `apply_inv.py` without --write reports 0 problems.
Files: a = `design/preview/src/app/copy/d04.ts`, b = `design/preview/src/app/copy/d09.ts`. Patch: `inv/d04-d09.json`.

#### New findings

| ID | What was done | Files |
|---|---|---|
| D04-T-001 | The request that waits is 206.00 EUR, "7.00 EUR more than you agreed", on every home state; needs-decision shows agreed and present price. `decide` opens D01-APPROVE/changed-fee | a, patch |
| D04-T-002, D06-T-006 | Banner: book_flight and issue_equipment, Test, since 29 Dec 12:44, by Elin Sato; every other action works | a |
| D04-T-003, D06-T-004 | Banner: masked delivery queue of Test, granted by Mara Lind 29 Dec 13:00, until 30 Dec 13:00 | a |
| D09-T-004 | Ways in are added by the D10 fixer. See request 1 | none |
| D09-T-005 | Own branch for two lost keys, dated 30 Dec 2026: removed 12:00, code mailed 12:10, both installations prove new keys. Six new states; `revocation` opens D10-INSTANCES/keys-lost | b, patch |
| D04-T-006 | `returned` speaks of "the page you came from" and has events to the workspaces, the invitation, D08-LINK/returned and the request. session-expiring now lies over the request that waits, ends at 14:12, and leads to session-expired (14:12) | a, patch |
| D09-T-007, D04-T-017, D09-T-019 | Request: shared styles (glued notes, identifiers broken at the hyphen, terminal wrap). Not worked around | none |
| D04-T-008 | The first run belongs to Fernhill Labs (Idris Vale enables Live). A new organization has its own first step, D04-ONBOARD/new-organization | a, patch |
| D04-T-009 | Only a row whose own page exists is a link: room to hotel-match, lost seat to sold-out, each of the four grants to its own page. Ended grants and the trial receipt have no link | a, patch |
| D09-T-010 | All of the wizard and the claim is on 3 Nov 2026, 13:45 to 13:52, deadline 14:15 | b |
| D09-T-011 | The command stands first with "Copy the command", then the example output; new state command-expired | b, patch |
| D09-T-012 | The import link is gone from the personal lists of grants and agents | a, b, patch |
| D09-T-013 | Import in Test; the retry runs one row (`retrying`), then `report-complete`. The report says when a record joins the list of service agents | b, patch |
| D09-T-014 | Paper Lantern: "Its own rules, not asked yet", "Not started". The plan is request 3 | b |
| D04-T-015 | Old or offline lists: name without a link, reason under it. "Revoke all access" stays enabled on the old list | a, patch |
| D04-T-016 | "Idris Vale, owner" on the invitation | a |
| D09-T-018 | Import: small letter, open ring. The line break in "Did not load" is shared (request) | b |
| D04-T-020 | The switch keeps the reason of the role when stale and offline | a |
| D04-T-021 | "The test recipient PactLatch provides" in the three trial states | a |
| D04-T-022 | Laptop signed in 13:23; second action "Open my workspace" | a, patch |
| D04-T-023 | Request 4: the page is right, the email is not | none |
| D04-T-024, Q-005 | "Go to sign-in" is an outline on expired and withdrawn invitations. The pages still name nobody, on purpose (A-077) | a |
| D09-T-025, N-009 | no-connections opens D10-AGENT/no-access; the second Atlas has no link | b, patch |

#### Earlier findings that were not Fixed

| ID | What was done | Files |
|---|---|---|
| A-006, A-009, A-017 | Not a matter of these pages: evidence and a run in a browser | none |
| A-008 | `focus` added for D04-SHELL/switch-confirm and the new code form; `right` not touched | patch |
| A-023 | Answered by T-001 to T-003, T-010, T-016 | a, b |
| A-089 | The history has a sixth operation, "Flight not booked", 199.00 EUR, 29 Dec 13:50, not carried out, no charge. Counts are 6 | a |
| Q-019 | Full dates on settings saved, session ended and the page of two lost keys | a, b |
| N-012 | As T-004 | none |
| N-015 | As T-015 | a |
| N-020, N-021, N-026, N-027, N-028 | Request: shared styles | none |
| N-030 | Request: the path is drawn by the shared frame | none |
| N-031 | "Derīgs līdz ... 5. janvārim" on the invitation. A native editor has not read it | a |

#### Rule of the lost answer
Invitation (after a refusal), organization, recovery and the issuer that did not answer: no button claims that nothing happened. D09-RECOVERY/not-sent has "Send it again" and "Withdraw the request", each with its own result page.

#### Journeys
J01, R1, H1: the clock now holds inside D09. H2: no-connections reaches no-access. H5: import in Test, result found in the report. F-01, F-09: one organization from the invitation on. F-24: ORG-SELECT/list has the event `unavailable`. F-27, F-28: see T-006. F-25, F-30: see T-002 and T-003. SIGNIN/to-idp has the event `invalid`. Other states without a way in (listed in the audit as system events) were left.

#### New states (page files are for the integrator)
D04-ONBOARD/new-organization; D09-IMPORT/retrying, report-complete; D09-RECOVERY/command-expired, keys-code-wrong, keys-confirmed, keys-command-expired, keys-restored, keys-withdrawn, keys-unconfirmed.

#### Targets changed or removed
- D04-SHELL/session-expiring `extend`: D04-HOME/needs-decision, was D04-AGENTS/active. `design/flows.md` line 52 names the old target.
- D04-ORG-CREATE/created `continue`: D04-ONBOARD/new-organization.
- Every `cancel` and `agents` of the wizard and the refused claim: D09-AGENTS/first-run, because the registry is empty on 3 Nov.
- D09-RECOVERY/not-sent: `submit` to pending, `cancel` to withdrawn.
- Removed: `import` (D04-AGENTS active and empty, D09-AGENTS first-run), `open` (D04-AGENTS/finished; ORG-SELECT stale and offline, with `env`), `receipt` (ONBOARD/trial-ack).

#### Requests
1. D10: D10-INSTANCES/server-revoked should open D09-RECOVERY/pending, not start: on `start` Server is "Paused" and its key would be revoked a second time.
2. D01: F-28 step 2 needs an event from D01-APPROVE to D04-SIGNIN/session-expired; only session-expiring leads there now.
3. D15-MIGRATION/plan: say what is checked when the old issuer does not answer.
4. D08-EMAIL-ACCESS/invite: "You accept after you sign in; you can refuse without it", and "Idris Vale, owner" (D08-T-012).
5. D05-CONNECT/method is signed in as Mara Lind, while the first run is Alex Morgan, developer.
6. D13-ACTIVITY: list the lost seat (op_8e2f5a7c) as D04-HISTORY does.
7. D10-VERSIONS: version 2.1 is declared 14 Dec there, while Atlas is registered with 2.1 on 3 Nov here and in D11.
8. Integrator: `flows.md` line 52; the shared styles above; the path link (N-030).

#### Facts invented or changed (for the owner)
- A registration request, challenge and code live 30 minutes, were 15. The PRD sets no number.
- 30 Dec 2026: 12:10 code, 12:12 withdrawn, 12:13 refused, 12:14 ownership, 12:16 and 12:18 new keys, deadline 6 Jan 2027 12:10. New key of Laptop SHA256:71af…d3b8.
- One recovery command works for 15 minutes, once on each lost installation.
- An imported record joins the list of service agents only after its key is proved.
- PactLatch provides a test recipient for the trial.
- The grant at D12-GRANT/forum-shop-limits is not among the 4 grants on D04-AGENTS, as in D13-REVOKE/confirm-all.

#### Build risks
- Types were not checked: the row type of the history, the options of `activeTable` and the shared recovery functions are new.
- d04.ts now imports `STAFF` from `./ops`; `ops.ts` imports only common, ids, fixture and types.
- Ten states need their page files, and the patch must be applied together with the two files.
- Line lengths at 320 px in Russian and Latvian were counted in characters, not seen.

### d05: answers to audit3/d05.md

Files, all in `design/preview/src/app/copy/`: `d05a.ts` (a), `d05b.ts` (b), `d05c.ts` (c). `ops.ts` needed no change, every export is kept. Patch: `inv/d05.json` (inv): 57 new states, 54 changed.

**Nothing was built, typechecked, linted, tested or rendered.** Run: `apply_inv.py` without `--write` (0 problems, 0 dead ends) and a python text scan of the four files: brackets and strings balance, every `x()` has three arguments, every D05 state has a builder and no builder lacks a state. The scan also compared drawn actions with the inventory. It cannot follow helper functions, so those differences were read by eye: a missed or extra action is still possible and would stop the build.

#### New findings

| ID | What was done | Files |
|---|---|---|
| T-001 | Policy history after a publication and after a rollback has the new version on top; recipients return to a list that shows the change | b, c, inv |
| T-002 | Pages after 13:23 are signed in as, and signed by, Mara Lind. Tomas is deactivated in the list and stays author of earlier drafts and versions | a, b, c |
| T-003 | Removal names the agent Courier (Mara answers for it since 13:24) and his credentials; the result links to both | c, inv |
| T-004 | The issue is revoked at 14:05, after it was made at 13:41 | a, c |
| T-005 | passed-ack has "operation" to D06-QUEUE/all. The D16 half is d10-d11-d16's | a, inv |
| T-006 | Lists after an act keep links and actions, or say why not. Rotate and Revoke are two named buttons over the credentials. New: revoke the replaced key, resume Atlas desktop | b, c, inv |
| T-007 | Shared engine, request 3 | none |
| T-008 | The refusal is at 14:05 | c |
| T-009 | The log names `cred_test_ci_40` | c |
| T-010 | The file holds `rcp_3h8v5q2n` of the day before | c |
| T-011 | Two rules: 70%, and 90% or 100% with the operators | b |
| T-012 | The form opens with the present events; Pause has its own action, page and list | b, inv |
| T-013 | "Runs to its end"; the reason is marked required. No page for an empty reason | b |
| T-014 | After a rollback "Write settings" opens the new WRITE/held-tests. ACTIONS/version not changed: it still names manifest version 4 | a, inv |
| T-015 | The name is hidden on last-unit | a |
| T-016 | One name, `stores/api-token`; a form sets one secret | a, c, inv |
| T-017 | The copy text says what it holds and that later edits are not in it | c |
| T-018 | Rollback at 14:20, in force everywhere by 14:35 | c |
| T-019 | "Active, as last known, 14:10 EET"; the replaced key has one date | b |
| T-020 | Consequence sentences on the three dialogs | b, c |
| T-021 | 6 of 12 passed, test 7 runs and is the one that fails; quota notices at 14:10; the error field has its own note | a, b |
| T-022 | Partly: rows of held lists have no live link. The rest is the shared `held` | b, c |
| T-023 | The auditor "reads the records"; who exports the log is said without naming the right. The matrix still adds the operator, for assigned operations | c |

#### Earlier findings and rows of other reports

| ID | What was done | Files |
|---|---|---|
| A-011 | "Send it again" and "Withdraw the request" for: Live on, off; write on, off; manifest publish, rollback; policy approve, decline, rollback; role, removal; import; test revocation; application suspend, resume; credential revoke (both keys); rotation plan, cancel; recipient change, removal, resume. The older pages of invitation, publication, registration, credential and recipient got the withdrawal too. Without such a page: giving a former role back, approving the imported members, pausing a recipient | a, b, c, inv |
| A-079 | The personal workspace button is gone | a, inv |
| A-005, N-017 | Hotel Linden has "No public report"; one action under the table opens the whole registry, D03-COMPATIBILITY/matrix | a, inv |
| N-007, N-011, N-045 | See T-018, T-001, T-012 | b, c |
| N-026 | Pause is drawn. Atlas service still does not open | b |
| N-032 | "Made up too, not shown" | c |
| N-034 | Shorter option text | c |
| N-035 | Partial pages keep their head actions. Reopen: request 3 | a, b, c, inv |
| N-038 | Stale pages show times up to 13:23 | a, b, c |
| N-049 | The demonstration note is off the d05a pages without a measure; it stays elsewhere | a |
| N-056 | Receipt archive has its own test event `evt_test_8k2e` | b |
| Q-008, Q-019 | One sentence in the import review; dates carry the year | c |
| A-023, A-026, N-050, Q-020, Q-021 | Only through the rows above. No native editor read RU or LV | a, b, c |
| A-012 | Not justified: the three rights belong to moderators, site and support roles, not to roles of an organization | none |
| N-066 | The filter exists; the length at 320 stays | none |
| A-014, A-015, A-020, A-100, N-053, N-054, Q-001, Q-005, Q-006, Q-010, Q-012, Q-013, Q-028 | Not done: shared engine or components, request 3 | none |
| A-006, A-008, A-009, A-017 | Not judged: not visible in the text of D05 | none |
| D06-T-012 | ERP: 4 receipts wait, 2 undelivered, as in D06 | b |
| D12-T-010 | "Ask to publish" everywhere; POLICY-PUBLISH/confirm already named Idris Vale | c |
| D04-T-008, F-01 | D05-CONNECT is signed in as Alex Morgan, like D04-ONBOARD | a |
| Way into D16-WIZARD/unknown-system | "My system is not in the list" on CONNECT/method | a, inv |
| "Example CMS 6.7" | Unchanged, as decided | none |

#### Decisions for the owner

1. The first run still changes person one step later. CONNECT is Alex Morgan; D05-IMPORT onward and D16-WIZARD/unknown-system are Mara Lind (STORY4, J10). "Connect" on D05-SERVICES, pressed by Mara, also opens Alex's page.
2. A developer may connect, map, test and publish in Test. He may not enable write or Live (owner only) or export the configuration (owner or administrator), so the export and Live steps of D04-ONBOARD are not his. No rule was changed.
3. D05-MEMBERS does not list Alex Morgan, though the first run makes him a developer of Fernhill Labs.

#### Requests

1. Integrator: page files for the 57 new states (`apply_inv.py --stubs`) and their rows in flows.md.
2. Integrator: titles that still claim that nothing happened: D05-AGENT-APPS/register-not-sent, D05-MEMBERS/invite-not-sent, D05-POLICY-PUBLISH/not-sent, D05-CREDENTIALS/create-, rotate- and revoke-not-sent, D05-SUBSCRIPTIONS/add-not-sent, D05-CONFIG-TRANSFER/export-not-sent, D05-NOTIFY/not-saved, D05-POLICY-EDIT/not-saved, D05-MAP/save-failed.
3. Shared engine: `actsAt: base.actsAt` for reopen in `standard.ts`; the second part of a table cell on its own line; one offline sentence per screen; links that only open a page stay live on held pages; the label of a disabled file control; reserved places while loading; sorting; an own date range; breaks inside identifiers; rings.
4. d08: D08-EMAIL-ADMIN/policy-published should agree with version 7 at 14:10 (author Mara Lind, second person Idris Vale) and the rollback at 14:20.

#### Facts invented or changed

Rollback 14:20, in force by 14:35. `iss_7c41` revoked 14:05. API refusal 14:05. `evt_test_8k2e`. Elin Sato, not Tomas, changes role. 3 members wait after an import. 6 of 12 tests. ERP: 4 wait, 2 undelivered. A withdrawal takes an unanswered act back if it had arrived, but brings back no revoked credential, revoked issue or deleted key.

#### New states

- D05-MEMBERS: role-back-confirm, role-not-sent, remove-not-sent, request-withdrawn
- D05-POLICIES: history-published, history-rolled-back
- D05-POLICY-PUBLISH: rollback-not-sent, rollback-withdrawn, approve-not-sent, decision-withdrawn, decline-not-sent
- D05-CONFIG-TRANSFER: apply-not-sent, apply-withdrawn, secret-edit, secret-saved
- D05-PRODUCTION: enable-not-sent, enable-withdrawn, disable-not-sent, disable-withdrawn
- D05-TEST: revoke-not-sent, revoke-withdrawn
- D05-MANIFEST: publish-not-sent, publish-withdrawn, rollback-not-sent, rollback-withdrawn
- D05-WRITE: enable-not-sent, enable-withdrawn, held-tests, disable-not-sent, disable-withdrawn
- D05-AGENT-APPS: suspend-not-sent, suspend-withdrawn, desk-suspended, desk-resumed, register-withdrawn, resume-not-sent, resume-withdrawn
- D05-CREDENTIALS: request-withdrawn, old-revoke, old-not-sent, old-withdrawn, old-revoked, revoke-withdrawn
- D05-SIGNING-KEYS: plan-not-sent, plan-withdrawn, cancel-not-sent, cancel-withdrawn
- D05-SUBSCRIPTIONS: request-withdrawn, edit-not-sent, change-withdrawn, paused, list-paused, list-changed, remove-not-sent, resume-not-sent, resume-withdrawn, list-resumed

#### Build risks

- `w.to()` throws for an id a state lacks: the patch and the three files must land together.
- `silent`, `recall` and `takenBack` are new exports of d05c.ts, used by d05a.ts and d05b.ts; d05c.ts imports neither, so there is no cycle.
- `D16-WIZARD/unknown-system` must keep its id.

### D06 fixes after audit3 (agent d06)

Nothing was built, linted, type-checked, tested or rendered. Text scans only: brackets and quotes balance in the three files, every `x()` has three arguments, action and event ids match the patched inventory, `apply_inv.py` (no --write) reports one problem: `D06-OPERATION/ticket-pending: told -> D08-EMAIL-RESULT/ticket-pending` until the D08 patch adds that state.
Files: a = d06a.ts, b = d06b.ts, c = d06c.ts (design/preview/src/app/copy). Patch: `inv/d06.json`.

| ID | What was done | Files |
|---|---|---|
| D06-T-001, D01-T-022, D08 note, D13-T-017 | Group "Partly done", item 1 of 3, on OPERATION/indeterminate, pending-verification and RECONCILE confirm, read-not-sent, stale, source-unavailable, no-effect; "All items done" on match | a |
| D06-T-002 | Alert, ack-age, draining and source-down show 3 unknown outcomes (2 under investigation) and 2 undelivered receipts; the calm page is dated 27 Dec 2026, 10:10 | b |
| D06-T-003 | New RECONCILE/confirm-settled and settled-match (reading 14:24); overview and item lead there | a |
| D06-T-004, D04-T-003 | D06 kept as the reference: Mara Lind, 29 Dec 13:00 to 30 Dec 13:00, masked data of Test. D04 and D08 must follow | none |
| D06-T-005 | pending-verification stands at 14:12 and claims no charge; new OPERATION/ticket-pending at 14:14; the "in 27 min" is gone from confirm | a |
| D06-T-006 | D06 kept as the reference: Elin Sato, 12:44, two actions. D04 must follow | none |
| D06-T-007 | "As last known" and neutral labels on the not-sent pages; Withdraw on the pause, support grant, dispute filing, refund request and question to the service owner, each with its own result page. Export, retention, limits, escalation, answer, closing, duty and public update keep a neutral way back, not a withdrawal | a, b, c |
| D06-T-008, D08-T-006 | REDELIVER is about Linnet Air's address: 3 attempts 14:21 to 14:22, isolated 14:22, back 14:24, acknowledged 14:25. "Resend" is now true. The erp recipient keeps the 2 older receipts | a |
| D06-T-009 | Strip "Facts match" on resolve, close-confirm, resolution-not-sent | a |
| D06-T-010 | Partly: the answer and its time (16:05) are shown. No "Back to the dispute": the dispute page still says it waits for an answer | a |
| D06-T-011 | no-effect and confirm name reservations and payments | a |
| D06-T-012 | One list of the 5 attempts in the support session and the case; alert says 2 ran out and 4 newer ones wait (6 on D05) | b, c |
| D06-T-013 | New CLOUD-ORGS/created (Atelier Rowan, invitation not accepted) | c |
| D06-T-014 | New RECOVERY/feed-gap and feed-read; cdc-gap leads there | b |
| D06-T-015, D01-T-044 | RECOVERY/reconciled names op_8e2f5a7c, 199.00 EUR, nothing charged. The D01 half belongs to D01 | b |
| D06-T-016 | restore-confirm says the archived log replays every write since 03:00, eu-north since 12:43 too | b |
| D06-T-017, N-034 | "Unmask" is an action of the page, so offline holds it | a |
| D06-T-018, A-127, D06-T-027, N-035, N-003, N-037, A-020 | Request: shared CSS and Blocks. The evidence option in DISPUTE/resolve is shortened | a |
| D06-T-019 | Reason and who set the hold on hold-lifted | b |
| D06-T-020 | The Stores desk test of 13:41 is in the queue, named req_st_5521; the hotel of the trip added; page of 12 rows | a |
| D06-T-021 | exp_4w8c1d in the list (7 exports, 3 working links); "Only its author opens it" on rows without a link | b |
| D06-T-022 | Runbook names both drills, 12 Dec and 31 Dec; the link names the second. ENVIRONMENT/backups not changed | b |
| D06-T-023 | not-allowed uses op_0d5b8f31 and returns to the escalated dispute, which links to it | a |
| D06-T-024 | "Waiting for the owner" on packet-requested | a |
| D06-T-025 | The earlier reading, 27 Dec 14:20, is named | a |
| D06-T-026 | The button is now a plain saved-filter link, "Only eu-north" style, so the state filtered keeps its way in | c |
| D14-T-004 | restricted leads to D14-MODERATION/own-case; restricted 12:15, ends 5 Jan 2027, 12:15 | c |
| N-015 | Open. Request 2 | none |
| N-027 | New QUEUE/waiting-ack with the one receipt that waits | a, b |
| N-038 | Nouns in the accusative (RU, LV). Template wording is common.ts: request 3 | a, b, c |
| A-014 | Offline says when the copy was loaded on every D06 screen; the monitor has its own stale sentence | a, b, c |
| A-015 | Open. Request 1 | none |
| Q-013 | Revocation filters open empty, so no "Clear" with 3 of 3 | a |
| Q-032 | Incident log is folded (9 entries); no-limit-set lost its breakdown table | b |
| D05-T-005 | Only the queue half (T-020). The link from D05-TEST/passed-ack belongs to D05 | a |

Not in a finding: rows of CLOUD-ORGS/list, abuse-queue and SUPPORT-CASE/list are links only where the page behind them is that object.

#### Requests to the integrator
1. standard.ts: the loading shape should include `base.marks`.
2. standard.ts: on COST/partial a marked block repeats the top notice. Let the block notice take its own title, or drop the second one.
3. common.ts: RU templates "Загружаем: ..." and "Загрузить: ..." with the noun after a colon.
4. inventory titles of states that still claim nothing happened: OPERATION/unmask-not-sent, COMPENSATE/request-not-sent, DISPUTE/not-sent, INVESTIGATE/request-not-sent, CONTROLS/pause-not-sent, SUPPORT-ACCESS/grant-not-sent, CLOUD-ORGS/create-not-sent. A patch may not set titles.
5. flows.md: J07 step 4 to OPERATION/ticket-pending; F-29 step 6 to RECONCILE/confirm-settled; the feed-gap branch to RECOVERY/feed-gap; F-24 to CLOUD-ORGS/created; F-07 rows 368 and 369 no longer have a link to D05-SUBSCRIPTIONS.
6. Page files for the new states.

#### New states
QUEUE/waiting-ack; OPERATION/ticket-pending; RECONCILE/confirm-settled, settled-match; INVESTIGATE/request-withdrawn; COMPENSATE/request-withdrawn; DISPUTE/filing-withdrawn; CONTROLS/pause-withdrawn; RECOVERY/feed-gap, feed-read; SUPPORT-ACCESS/grant-withdrawn; CLOUD-ORGS/created.

#### Facts invented or changed, for the owner
- Withdrawing a request that got no answer is a new product promise: PactLatch takes back what arrived and refuses it if it arrives later.
- Linnet Air is the second recipient of the flight receipt, with the address https://linnetair.example/pactlatch/events, and it was isolated for 2 minutes.
- Restore: writes since the copy are replayed from the archived log. Please confirm this is what the product will do.
- Times: reading 14:24; feed re-read 14:16 with 29 changes; answer saved 16:05; withdrawals 12:46, 13:01, 14:26, 14:47, 15:12; restriction 12:15; first reading of the serial number 27 Dec 14:20.
- op_4e9b2c7f, the hotel of the trip, done 14:08. The guidebook, item 3 of the same group, is still not a row of the queue.

#### Risks for the build
- d06b.ts and d06c.ts now import `loadedAt` from d06a.ts.
- `own-case` and D08 `ticket-pending` are states of other groups.
- Length on narrow screens, line breaks and the word limit of the first screen were not checked by eye.

### d07-host, round 4

Nothing was built, linted, typechecked, tested or rendered. Checks run: a text scan of the four files (brackets, quotes, three arguments of x()), a scan of action ids against the patched inventory, `apply_inv.py` without --write (0 problems, 0 dead ends).

S = d07setup.ts, L = d07life.ts, H = hosts.ts, P = proof.ts, I = inv/d07-host.json

| ID | What was done | Files |
|---|---|---|
| T-005 | Member page and its journal carry the right added on 28 Dec 16:30. Forum: the role is shown as read at the sign-in of 13:20, its change is 29 Dec 13:50 as in D12-GRANT, by the role "Author". Forum journal page (LOG): request 1 | L, H |
| T-006 | "Map the field" opens the new `mapping`, with `mapping-not-saved`, then `check-updated` | S, L, I |
| T-007 | `updated`, `moved`, "Enable" land on `check-updated`, `check-moved`, `check-enabled` | S, L, I |
| T-008, A-128, N-008, Q-002 | Only PactLatch's row stands in the marked box; the host's menu marks the list page on WP, WOO, DRUPAL, JOOMLA. The other packages outside the box need an engine slot: request 3. The gap between row actions is in the integrator's styles | S, H |
| T-009, N-027 (lists) | Local ids in the lists are code cells. Headlines: engine | L |
| T-010, T-013, T-018 | In d07op.ts; rows for them are already in that file from its own fixer | none |
| T-012, N-018 | L3 and L4 offered for a separate member on every shop and in the CMS | P |
| T-017, N-025 | Revocation: mark and 2 or 3 facts, the rest folded. Member and blocked: 4 facts first, the rest folded. Role pages: sources folded. Journal rows on a phone: request 2 | L |
| T-019 | Reason by kind of site | L |
| T-020 | "Installed, failed its check and was taken back" | L |
| T-022 | Pages of disabling, removing and moving name no version in the head; disabling is asked over a page without a version | L, H |
| T-024 | Label "Observe: read only" | P |
| T-026, D11-T-003, D13-T-016 | Forum: last draft 13:23, blocked 14:10. Registration 14:11 on 3 Nov everywhere | L, H |
| D10-T-005 | "Declared by the owner, 14 Dec. The publisher has not confirmed it" | L |
| D10-N-010, D11-T-004 | Connect takes a list of trusted issuers (personal agents' and the site's own); new WP `issuers` page for the missing one. Needs request 4 | S, H, I |
| N-013 | member-47 opens `blocked-earlier`, lifting leads to `list-unblocked`. 61, 57 and 29 are still not links: nothing waits for staff there | L, I |
| Q-038 | Fifth step "First test", so check-ok has a current step. Last tab alone: engine | S |
| A-014, N-028 | Offline names the time of the copy, all five parts | H |
| Lost answers (STORY4) | Unanswered move and reconnection can be withdrawn, each with a result page | L, I |
| Q-017 | Not changed: BRIEF asks a demo value to say it is one; the simulation strip is engine | none |
| N-022 | Not fixed: request 5 | none |
| T-025, A-013, A-015 | Engine or another fixer | none |

#### Requests
1. d07-op, `buildLog` in d07op.ts: `past.role` is still 28 Dec 16:30 for WP. Use `ROLE_CHANGED(locale, host.id)`; on WP put the row among today's, above the draft, "Role change: drafting out, publishing in", "Differs both ways". The WP draft row there already says 13:23. Issuers there: `issuerOf(host)`. My message to that agent could not be delivered.
2. Same file or engine: a journal row in two lines at 320.
3. Integrator: a slot in Frame/View for host content outside the marked box; `HOST_UI[id].list.other` still holds the other package's name for it.
4. Inventory: `D16-WIZARD/metadata-failed`, action `trust`, to `D07-WP-SETUP/issuers` (now `/connect`). Without it no page leads to `issuers`.
5. Integrator: smaller mono text in code inputs at 26rem and below, so a whole address is seen at 320.

#### New states (each needs a page file from the integrator)
All ten hosts: SETUP `mapping`, `mapping-not-saved`, `check-updated`, `check-moved`, `check-enabled`; AGENTS `blocked-earlier`, `list-unblocked`; LIFE `move-withdrawn`, `reconnect-withdrawn`. WP only: SETUP `issuers`. 91 in all.

#### Facts invented or changed, for the owner
- Registration 3 Nov: 10:20 to 14:11. Forum role change: 28 Dec 16:30 to 29 Dec 13:50. Forum block: 14:11 to 14:10.
- Block of member-47: 12 Dec 18:24, by the site's staff. Withdrawals recorded 14:12 (move) and 14:27 (reconnection). Check after enabling: 14:25.
- `observed_at` is mapped to "Time PactLatch read it" or "Time of the last change".
- Issuer of personal agents: https://pactlatch.example. The stores desk uses id.fernhill.example and the secret `stores/api-token`.
- Refusal reasons for shops, hosting and stores.
- Decided by the coordinator: the stores desk trusts id.fernhill.example (service agents) and pactlatch.example (personal agents of its members). Invented with it: its proxy answers with the internal root, so no public certificate authority is needed.
- Its local role is still named "Stores clerk (service agent)", also for Atlas.

#### Build risks
- 91 page files are missing until the integrator writes them; links to them fail before that.
- `D07-WP-SETUP/issuers` points to D16-WIZARD/metadata and metadata-failed.
- Types were not checked. New text lengths at 320 px were not measured; "All facts of this revocation" and the long rights sentences are the likeliest to wrap badly.
- `labels.notOffered` was removed from proof.ts (no other reader found).

### d07-op: operation, journal, embedded and external pages of D07

Nothing was built, linted, typechecked, tested or rendered. Checked: `apply_inv.py` without `--write` (none for D07; the last run lists 5 broken links of D10-PASSPORT and D11-SIGNIN into D13, from other patches) and a text scan of brackets, quotes and the three arguments of `x()`.

| ID | What was done | Files |
|---|---|---|
| T-001 | Each host has its own `dispute` and `dispute-opened` about the stored object. EMBED-RECEIPT: `differs` opens its own dispute of order #1042; `refused` opens D01-DENY/denied-shop, `unknown` D01-APPROVE/recorded-shop, `masked` the plugin; `not-acknowledged` and `signature-pending` end in `full` by an event. Staff open the masked receipt from WOO-OP/committed | d07op, d07embed |
| T-002 | Results, receipts, refusals and new terms belong to the service. META, YOUTUBE and BILLING are decided on their own page. BOOKING returns to D01-RESULT/hotel-match with the same terms and times (14:08, 14:09). CARRIER keeps its D01 receipt and request: the same flight | d07ext |
| T-003 | `changed` at the shop is the shipping price only, as the owner is asked | d07op |
| T-004 | `awaiting-new` on nine hosts: new terms, new sum, asked at 14:08. `changed` says nobody is asked until staff send them | d07op |
| T-005 | Journal only: forum role row at 29 Dec 13:50 with "Differs both ways" (`ROLE_CHANGED`), drafts from `DRAFTED`. Pages of AGENTS: d07-host | d07op, d07embed |
| T-010 | `refunded` and `entries-refunded` on four shops. A refused refund is not drawn | d07op |
| T-011 | Local name, operation ID and receipt ID on results, receipts and journal rows | d07op, d07embed |
| T-013 | Payer and test mark, `renewed`, the refused foreign event in the journal | d07op |
| T-014 | The reason (first order) in summary, framed, narrow, reopen | d07embed |
| T-015 | `ticketed-late`: issued 14:29, read 14:30; the overdue ticket has its own dispute | d07ext |
| T-016 | `observe-only` shows an earlier object and the receipt of the reading, on all nine | d07ext |
| T-018 | Row for the delivery of the new receipt version | d07op |
| T-021 | Revocation on 29 Dec 2026, 15:10 | d07op |
| T-023 | One open tone for the evidence level on every page | d07ext |
| A-014, N-028 | Offline names 14:10 on the profiles; hosts: d07-host | d07ext |
| EMBED-AGENT/waiting | Asked 3 Nov, expires 10 Nov, as D11-REGISTER/moderation | d07embed |
| A-013, A-015, Q-002, Q-006, Q-007, N-025, N-027, N-030, T-017 | Not changed: requests below | |
| T-009, T-012 | AGENTS pages: d07-host | |
| Rows marked Fixed in the audit | Left as they are | |

#### Requests to the integrator
- Page files for the 56 new states of `inv/d07-op.json`.
- `design/flows.md` line 37: the dispute is now `D07-{HOST}-OP/dispute`, not `D01-DISPUTE/compose`. State and transition totals change too.
- Q-006, Q-007 (site/Blocks.astro, embed buttons): draw a refusal as an outline button beside the approval; use the ink of the host for the ring in the frame.
- A-015: loading shape for `pairs`. N-030: an embed alone at 1920. T-017, N-025: density of journals and boundary pages. N-027: identifiers split at a hyphen. A-013, Q-002: one template for nine profiles.

#### Facts invented or changed (for the owner)
- Changed: the shop's date change is gone. The WordPress change is the audience, Magento's the shipping method (33.00), PrestaShop's the ended voucher (41.00). The booking profile now carries the paid cancellation approved at 14:08.
- Invented times: new terms asked 14:08; disputes 14:20 (carrier 14:31); refund approved 14:26, read back 14:27; refused foreign event 14:16; invoice paid 15:10; visibility decisions 14:20.
- Invented: WHMCS client 2217 paid the invoice; VPS-2 paid until 5 Feb 2027.
- Invented identifiers: `RECORD` in d07op.ts (nine hosts, ten dispute references) and `RECORD`, `ENDED`, `DISPUTE` in d07ext.ts. The nine objects only read (`seen`) are invented too.

#### New states
- Ten hosts: `dispute`, `dispute-opened`. Nine (not WOO): `awaiting-new`. Four shops: `refunded`, LOG `entries-refunded`. WHMCS: `renewed`.
- EMBED-RECEIPT: `dispute`, `dispute-opened`.
- EXT: `receipt` (META, GOOGLE, YOUTUBE, BILLING, COMMERCE); `refused` (META, YOUTUBE, BILLING); `approved` (META); `terms-asked` (BOOKING, META, YOUTUBE, COMMERCE); CARRIER `dispute`, `dispute-opened`, `ticketed-late`.

#### Transitions removed or renamed
- Removed: shops `refund-asked.journal`; EMBED-RECEIPT `not-acknowledged.open`, `signature-pending.open`; `receipt` on YANDEX/confirmed, BILLING/refunded, COMMERCE/ticket-created and reply-approved.
- Renamed: `review` to `approve` and `deny` (META, YOUTUBE, BILLING); `receipt` to `boundary` on every observe-only and YANDEX/confirmed; `request-new-terms` to `home` on dropped of GOOGLE, YANDEX, BILLING, UNKNOWN.

#### Build risks
- Types were not checked: the tuple casts of `s.ids`, the `later` table of the journal, `satisfies Row`.
- EMBED-RECEIPT/dispute and dispute-opened use `surface: 'gate'` on a host screen, as D07-*-LIFE does.
- d07embed.ts now imports `RECORD` from d07op.ts.
- The journal rows with an identifier are taller; the mismatch page has two more rows.

### D08: answers to the third audit

Nothing was built, linted, type-checked, tested or rendered. Checked by text scans only: brackets and quotes balance, every `x()` has three arguments with the same values in each language, `apply_inv.py` without `--write` reports 0 problems.

Files: `a` = design/preview/src/app/copy/d08a.ts, `b` = design/preview/src/app/copy/d08b.ts, `inv` = inv/d08.json.

| ID | What was done | Files |
|---|---|---|
| D08-T-001, D14-T-001 | Fixed. The printed packet reads the list for the recipient: "Other services", no names. | b |
| D08-T-002 | Fixed. "Nothing to confirm", the grant was kept at PactLatch; the stopped flight (Riga to Tallinn, 118.00 EUR) and the sent one (206.00 EUR, outcome not known yet) are named. | a |
| D08-T-003 | Fixed. Linnet Air: 226.00 of 250.00 EUR, 24.00 left, 2 of 2 bookings used. | a |
| D08-T-004, D06-T-005 | Fixed. New emails `ticket-pending` and `pending-verification`, new agent message `pending-verification`. The table and the J07 path are requests 1 to 3. | a, b, inv |
| D08-T-005 | Fixed. Published by Idris Vale, 29 Dec 14:20, sent to Mara Lind; decides everywhere within 15 minutes. | a |
| D08-T-006 | Already right in D08 by STORY4 (Linnet Air, 14:25). D06 changes. | - |
| D08-T-007, D01-T-019 | Fixed. Own sentence, approve or refuse. The email goes to Mara Lind after the first approval by Alex Morgan, 14:12, as D01 now draws it. | a |
| D08-T-008 | Fixed. Both sites "Overdue since 12:00:30 EET" in the email and the terminal; `overdue_since` in the JSON. | a, b |
| D08-T-009 | Fixed. Access and role default to account and email; the hint names a confirmed revocation; the foot of an email that can be switched off gives the address of the settings. | a |
| D08-T-010, D01-T-042 | Fixed. One accent button; printing is outlined and has its own sentence. | a |
| D08-T-011 | Fixed. The three ways are actions, so the standard states should keep them in place with the reason. | a |
| D08-T-012, D04-T-016 | Fixed. "Idris Vale, the owner". | a |
| D04-T-023 | Fixed. Accept after sign-in, refuse without it. | a |
| D08-T-013 | Fixed. The sentence is dropped. | a |
| D08-T-014, A-132 | Fixed. `packet-pkt_6r1y4b.zip`, "The owner of traveler-63", purpose "Settle this dispute". | b |
| D08-T-015 | Fixed in the email and the agent message. | a, b |
| D08-T-016, D08-N-024 | Fixed. One list of 7 for unread, all, read and filtered; "3 of 7" on delivery; the sign-in is read everywhere; the hotel result is listed; the rejected mail is "Flight booked", which the list has. The guidebook result is not listed: no page gives it a minute, so the lead no longer says "every". | a, inv |
| Inbox at 768 and 1024 | Fixed in the text. Linked names of at most 28 characters in three languages; the detail is under the name; the "About" column is gone. | a |
| D08-T-017 | Fixed. The link worked until 14:40. | a |
| D08-T-018 | Fixed. Branch of the lost answer, 14:25, after a resend; opens D01-RESULT/recovered. | a, inv |
| D08-T-019, D01-T-041 | Fixed for the hotel (14:09) and sold out (13:50, 199.00 EUR, op_8e2f5a7c). The acknowledgment of sold out, and `committed`, keep the day only (for `committed` this is the documented rule). | a |
| D08-T-020 | Fixed. "The download was started"; the claim about the kept choice is gone. | a |
| D08-T-021 | Fixed. Masked address and whom to ask on the link; a personal address on the notice. | a |
| D08-T-022 | Fixed. "Charged: Nothing" on paper; the grant and that it was not used; "until 14:40". | a, b |
| D08-T-023 | Fixed. The record listed the confirmation without calling it late. Code face: request 4. | a |
| D08-T-024 | Fixed. No amount of a grant in agent messages. | b |
| D08-T-025 | Request 2. | - |
| D08-N-010, D01-T-040, D14-T-021 | Changed, not verified. The page count is an estimate: receipts two sheets, the packet four. A run that continues on a sheet repeats its head; masked and unknown get the head over "Sequence". | b |
| D01-T-021 | Fixed in D08. Issued 14:14 and acknowledged 14:15 on paper, in the terminal, the JSON and the emails to operations. | a, b |
| D01-T-023 | Fixed. The group with its number and state on every printed receipt. | b |
| D08-N-013, D01-T-032 | The sheet copies D01-RECEIPT/review-no-effect: request 7. | - |
| D01-T-033 | The sheet copies D01-RECEIPT/unknown; it is for D01. | - |
| D08-N-020 | Partly. The packet number is now a value of its own and gets the code face; the rest is request 4. | a |
| D08-N-021 | One column fewer; the label width on phones is the integrator's. | a |
| D08-N-023 | Fixed. No "Show all" where all is shown. | a, inv |
| D08-N-028 | Request 5. | - |
| D08-N-030 | Fixed in the text: "All / New / Read". | a |
| Q-015 | Not changed: one mould for emails is the design system. | - |
| Q-037 | Request 6. | - |
| D06-T-004 | Fixed. Mara Lind, 29 Dec 13:00 to 30 Dec 13:00, delivery queue of Test, data masked. | a |
| D03-T-001 | Nothing to change: D08 has the right codes; D03 changes. | - |
| D03-T-002 | Nothing to change in D08: the terminal takes the ZIP. | - |
| D03-T-007 | Fixed in the terminal: "Facts fresh until". Request 8 for D03. | b |

D04-T-006 names D08-LINK/continue; its return page is D04's, nothing was changed here.

#### Requests

1. flows.md, J07 step 5: `| 5 | D08 | Paid, the ticket is not confirmed: the charge is known, nothing to buy again | `D08-EMAIL-RESULT/ticket-pending` |`. In inventory.json the last step of the path of `journey:J07` becomes `D08-EMAIL-RESULT/ticket-pending`; add it to the pairs. Step 4 is D06's.
2. flows.md, status table: in the row `pending_verification` the last two cells become `` `D08-AGENT-MSG/pending-verification` `` and `` `D08-EMAIL-RESULT/pending-verification` ``; in the row `sold_out` "none" becomes `` `D08-EMAIL-RESULT/sold-out` ``.
3. flows.md line 837: "Text only" becomes "HTML and text". Page files for the three new states below.
4. Blocks.astro, rows of `mail`: replace `/^[a-z]{2,4}_[0-9a-z]{5,}$/` with `/^(?:[a-z]{2,4}_[0-9A-Za-z._:-]{5,}|APL-\d{4})$/`. It covers kid_2026_11, cred_test_ci_41, the 128 character operation and APL-0462.
5. app.css: `.leaf` on white paper on the screen as well (N-028).
6. Frame.astro: no HTML and text tabs for D08-EMAIL-IDENTITY/not-delivered, which is not an email.
7. d01b.ts, review-no-effect: the sequence names the consent of 14:04 (`seq` 3, after 2: your consent to revision 1).
8. D03-VERIFY: call its 60 seconds the age of the facts at signing, not "Freshness limit".

#### New states

`D08-EMAIL-RESULT/ticket-pending`, `D08-EMAIL-RESULT/pending-verification` (both open D08-LINK/continue), `D08-AGENT-MSG/pending-verification` (end).

#### Transitions changed

- D08-INBOX: `open-ticket` leads to D01-RESULT/committed-match (was stages, which says the ticket is not confirmed); new `open-hotel` to D01-RESULT/hotel-match in unread, all, read, filtered-empty and grouped; `all` removed from decision and grouped; `open-ticket` removed from grouped; grouped gains `open-terms` and `open-agent`, and its `open` leads to D01-RESULT/recovered.
- D08-LIVE-NOTICE/delivered: `open` leads to D01-RESULT/recovered.

#### Facts changed or invented, for the owner

- The email "Live environment enabled" goes to Mara Lind, because Idris Vale enabled it himself.
- Undelivered receipt: attempts 29 Dec 14:15 to 30 Dec 14:15. Late acknowledgment: sent 14:15, last answer 14:55.
- Both `pending-verification` messages say the airline accepted the request at 14:12; the email adds reconciliation until 14:42.
- `overdue_since` is a new key in the JSON of the revocation.
- The printed packet no longer repeats the two sums under "Result", and its closing notice is shorter.

#### Build risks

- The build fails until the inventory patch and the page files of the three new states are in.
- `sheets()` in d08b.ts was changed by calculation. If a sheet is taller than Letter, lower `ROOM`.
- `complete()` finds the group in `spec.marks` of D01-RECEIPT by its label; without that mark the row is missing, with no error.

### d10-d11-d16, round 4

Nothing was built, linted, typechecked or rendered. Done on this machine: bracket and quote balance of the three files, three arguments in every `x()`, drawn states and action ids compared with the patched inventory, a rough scan of label lengths, `apply_inv.py` without `--write`.

Files: d10 = `design/preview/src/app/copy/d10.ts`, d11 = `.../copy/d11.ts`, d16 = `.../copy/d16.ts`, inv = `inv/d10-d11-d16.json`.

#### Findings

| ID | What was done | Files |
|---|---|---|
| D11-T-001 (P0) | Fixed. After a lost answer Cancel is gone. "Withdraw the request" / "Take the card back" says "if it arrived, it is taken back" and leads to a page that records the withdrawal and names what is not known. The leads of these pages no longer say that nothing happened. The same change on D11-LINK/not-sent, D11-SERVICE-ROLE/not-sent, D10-TRANSFER/not-sent, and a withdrawal on D11-REGISTER/outcome-unknown | d10, d11, inv |
| D11-T-002 | Fixed. `linked` returns to the new `D11-SIGNIN/first-granted`, with the two rights in force | d11, inv |
| D11-T-003 | Fixed in my pages. The history of the link is 3 Nov 2026 (14:12, 14:15). `D11-DEVICE/allowed` (12 Dec) no longer opens the consent of 29 Dec | d11, inv |
| D16-T-001, D05-T-005 | Fixed. `unknown-system`, `system-checked` and the new `metadata-connector` are Stores desk: Fernhill Labs, Mara Lind, `stores-desk-openapi.yaml`, `stores/api-token`, `id.fernhill.example`. The next step is D05-IMPORT/parsed. The Quay Forum wizard no longer links into it; it names the way in words | d16, inv |
| D10-N-009 | Fixed. Each code box has a visible heading, the address of the file is a row, and the radio names the file in all three languages | d10 |
| D10-N-010 | Fixed. `trust` leads to `D07-WP-SETUP/issuers`, as d07-host asked. The text says: two issuers in the document, one in the list | d16, inv |
| D09-T-004 | Fixed. "Recover Atlas" on the overview and "An installation is lost" on the list lead to D09-RECOVERY/start. "Get Server a new key" on server-revoked leads to D09-RECOVERY/pending, as d04-d09 asked. The issuer case is reached through `start` | d10, inv |
| D11-T-004 | Fixed in my pages. Two issuers in the document, the metadata, the sandbox and `discovered`; one address with `/forum/` | d11, d16 |
| D11-T-005, D15-T-012, D13-T-002 | Fixed. The owner moved Atlas; version 2 ended and version 3 is active at 14:24; reading and drafts kept; the order right needs a new decision; history leads to D13-ACTIVITY/moved | d11, inv |
| D11-T-006 | Fixed. "The request was sent to Quay Forum. No answer came" | d11 |
| D10-T-001 | Request 1. The glue of names is already with the integrator | none |
| D10-T-002 | Fixed. Ink button and the confirmation `stop-old-confirm` | d10, inv |
| D10-T-003, D10-N-024 | Fixed. INSTANCES/partial keeps every action on the installations. INSTANCES/stale keeps pause, both revocations and both loss ways. PUBLISHERS/partial keeps "Prove a domain", PROFILES/partial "Add profiles" | inv |
| D10-T-004 | Fixed. "Key proof valid until 3 Jan 2027" stands at Server in the list | d10 |
| D10-T-005 | Fixed on my card: "declared by the owner, 14 Dec 2026". The other two pages are not mine | d10 |
| D10-T-006 | Partly. Issuer and mark added under the drawn passport. The role is request 2 | d10 |
| D10-T-007 | Fixed with the P0 | d10, inv |
| D11-T-007, D10-N-058, D15-T-005 | Fixed. One date, 29 Dec 14:10, given by Mara Lind. The role reads "Suspended, needs the second decision" until 30 Dec 14:02. Environment is Test. "Take the role back" while waiting, with a confirmation | d11, inv |
| D11-T-008 | Fixed. Short names in the selects, the rights and the date under them | d11 |
| D11-T-009 | Fixed. "Refuse" on shop-connection, to D12-CONSENT/shop-denied | d11, inv |
| D11-T-010 | Fixed. The page names the agent and says that it is not yours | d11 |
| D16-T-002 | Fixed. Evidence and limit stand above the submit of `upgrade`; the evidence also on `upgraded` | d16 |
| D10-N-027 | Partly. "Back to Atlas" on INSTANCES/list and on the card pages. TRANSFER/start already leads back. The crumb is request 3 | d10, inv |
| D10-N-061 | Fixed. The action stands under the head | d11 |
| D10-N-062 | Request 4 | none |
| D10-N-034 row, "observe" in lower case | Request 5 | none |
| Version by date (d04-d09) | Fixed. Forum pages of 3 Nov disclose 1.9, hotel pages of 12 Dec 2.0, pages of the last days and undated pages 2.1. The unused `unverified` in d11.ts is removed | d10, d11 |
| P3 | Fixed: the return to the forum on `repeat`; headings over the wizard's code; the Linnet Air grant after a transfer; the issuer once on REGISTER/review; a date on wrong-document; a way out of DEVICE/code; the Russian label on `suspended`; deletion of a stale report; two Latvian labels over 28 characters | d10, d11, d16, inv |
| P3, simulation stale | Fixed to STORY4: version 8 has the rules of 6, by Idris Vale, 14:20 | d16 |
| P3, identifiers broken at a hyphen; stale wording above live buttons; Cancel without a connection | Not done: shared engine, with the integrator | none |

#### New states

`D10-PASSPORT/moved`, `D10-PASSPORT/moved-declined`, `D10-INSTANCES/stop-old-confirm`, `D10-TRANSFER/withdrawn-unknown`, `D10-CARD/publish-withdrawn`, `D11-REGISTER/withdrawn-unknown`, `D11-SIGNIN/first-granted`, `D11-LINK/withdrawn`, `D11-SERVICE-ROLE/withdrawn`, `D11-SERVICE-ROLE/take-back-confirm`, `D16-WIZARD/metadata-connector`.

#### Requests

1. Integrator, table cell: a gap of one full target between two links in a cell (D10-PASSPORT/owner-view).
2. Integrator, `src/system/shared/copy.ts`: `roles.forum` becomes "Agent member" / "Участник-агент" / "Dalībnieks aģents".
3. Integrator, `View.astro` and `app/spec.ts`: let the crumb be a link; D10 sub pages would link it to D10-AGENT/overview.
4. Site, `site/copy/catalog.ts`: one product name in both places. The wizard says "WordPress 6.7", the registry "Example CMS 6.7".
5. Integrator, `proof.ts`: "observe" with a capital in the tables; "This site runs" becomes "The copy runs" where the reader is on the test copy.
6. `flows.md` and registry: J10 step 3 is `D16-WIZARD/metadata-connector`; J09 and H6 end at `D13-ACTIVITY/moved`.
7. D15: `completed` opens `D10-PASSPORT/moved`, `completed-declined` opens `D10-PASSPORT/moved-declined`. The seal of the move shows the forum at 14:21; STORY4 says 14:24.
8. D13: `one-revoked`, action `reconnect`, leads to D11-SIGNIN/reconnect, which now tells of the move to another issuer. Connecting again after a revocation is another event: send it to D11-CONNECT/discovered.
9. D05: a way into `D16-WIZARD/unknown-system`, for example from D05-CONNECT/method. Without it only the journey reaches that page. D16-AGENT-LOGIN/unknown-rest could start there too.
10. Inventory titles that claim an outcome: D11-REGISTER/not-sent ("no member was created"), D11-LINK/not-sent ("nothing is linked"), D11-SERVICE-ROLE/not-sent ("no role was given"), D10-CARD/publish-not-sent ("was not published"), D10-TRANSFER/not-sent ("was not sent"). Write "it is not known whether it arrived".

#### Facts invented or changed (for the owner)

- Times of the withdrawals: registration 3 Nov 14:20, link 3 Nov 14:14, role, card and offer 29 Dec 14:12.
- First sign-in with rights: 3 Nov 14:16. Sign-in at the forum before the link: 14:12.
- The refused agent of another issuer is called Harbor.
- Stores desk publishes its document at `stores.fernhill.example/.well-known/pactlatch.json`.
- After a withdrawn registration the forum is asked to close an account it may have made, and Atlas gets no passport for it.
- 1.9 and 2.0 read "not verified" on the days of the requests. The version history calls both confirmed by the source and does not say since when.

#### Build risks

- `D10-PASSPORT/moved`, `moved-declined` and `D11-SIGNIN/reconnect` need `moved` and `moved-declined` in the D13 patch. They are drawn in `d13.ts`.
- `D16-WIZARD/metadata-failed` needs `D07-WP-SETUP/issuers` from the d07-host patch.
- `d16.ts` imports `PERSONAL_ISSUER` from `hosts.ts`, which is an uncommitted change of another fixer.
- Types were not checked: the spreads that choose between `cancel` and `withdraw`, and the cast of `suspended` in `d11.ts`.

### D12 and D13: answers to the third audit

Nothing was built, linted, typechecked, tested or rendered. Checked by text scans only: brackets and quotes balance, every `x()` has three arguments, button and event labels keep their limits where the text is literal, the ids each state draws against the patched inventory (states drawn by a shared helper were compared by eye), and `apply_inv.py` without `--write` (no problem for D12 or D13).

Files: `12` = design/preview/src/app/copy/d12.ts, `13` = design/preview/src/app/copy/d13.ts, `inv` = inv/d12-d13.json.

| ID | What was done | Files |
|---|---|---|
| D12-T-001 (P0), N-012 | Fixed. "Is the grant in force?": Atlas may already be able to book. Ways out: send again, "Withdraw the grant" (if it arrived, it is taken back), check the connections. The withdrawal has its own page, which says the grant had arrived and is over. not-sent of the first consent works the same way. No button there claims that nothing happened. | 12, inv |
| D12-T-002, D11-T-003, N-034 | Fixed. Forum consent 3 Nov 14:15, decide by 14:45; hotel grant 29 Dec 14:07; flights 29 Dec 09:00. The connection of the hotel is of 12 Dec, its grant of 29 Dec. | 12, 13 |
| D12-T-003, N-033 | Fixed. The link is off `active`. `delegated` is reached from the limits where passing on is allowed, and says so. | 12, inv |
| D12-T-004, N-060, K03 | Fixed. Old value (read 14:10) beside new (read 14:12) with the changed one marked; the new decision is asked on the same question. | 12, inv |
| D12-T-005, H5 | Fixed. Courier is in Test; its flights and drafts were delegated by Tomas Reiniks and closed 13:23. | 12, 13 |
| D12-T-006 | Fixed. Each grant leads to the stop of its own service; the forum has one now. | 12, inv |
| D12-T-007 | Fixed. "Used: nothing", "Left: one booking up to 300.00 EUR". | 12 |
| D12-T-008 | Fixed. `version-granted` names version 2.2. | 12, inv |
| D12-T-009 | Fixed. The reason is printed; the deadline and what the forum learns stay on the second attempt. | 12 |
| D12-T-010, N-059 | Fixed in D12 ("Go to the request", publish). Rest: request 2. | 12 |
| D12-T-011, N-028 | Fixed. project-scope ends the role; the others name who can end it; the mailbox is in the list. | 12, 13, inv |
| D12-T-012 | Fixed. "A new request has to start with you." | 12 |
| D12-T-013 | Fixed. One target, D04-HISTORY/list. | inv |
| D13-T-001, N-036 | Fixed. Forum 30 Dec 09:00, hotel 10:00, shop 11:00, each with its own record; the full revocation stays 12:00. | 13 |
| D13-T-002, J09, H6 | Fixed. `D13-ACTIVITY/moved`; after a revocation "Connect Atlas again" opens D11-CONNECT/discovered. | 13, inv |
| D13-T-003, D13-T-018 | Fixed. Overdue, asked again, the sent request and its reading, the list with the stop, a history that begins with the stop. | 13, inv |
| D13-T-004, N-049 | Fixed. Each unanswered revocation names its object. `revoking` serves three dialogs: it names the flights grant and says the other choices may be included. | 13, inv |
| D13-T-005 | Fixed. "Revoke at Hotel Linden", "What ends for Atlas at Hotel Linden". | 13 |
| D13-T-006, N-048, N-064 | Fixed. Every reach leads to its own page: session, forum, hotel, shop, flights grant, installation, all grants, agent, all agents. | 13, inv |
| D13-T-007, D13-T-009, D13-T-010, D13-T-019, D13-T-021, D13-T-022, N-031, N-038, N-070, Q-018, D06-N-003 | Shared layout: the integrator. No workaround here. | - |
| D13-T-008, D01-T-043, N-051 | Fixed. The waiting flight is Riga to Tallinn, 118.00 EUR, `op_2q6w8n1d`; identifiers are separate values. | 13 |
| D13-T-011 | Fixed. "8 operations since 27 Dec 2026", with a link to the history. | 13, inv |
| D13-T-012, D13-T-013, D13-T-020 | Fixed as asked. | 13 |
| D13-T-014 | Not fixed for the hotel: "Dispute" is off `conflict` (request 3). `overdue` keeps it. | 13, inv |
| D13-T-015 | Fixed. The button is gone. | 13, inv |
| D13-T-016 | Fixed by the shared date, 14:11. | - |
| D13-T-017 | D06 and D01. | - |
| D13-T-023, N-037 | Fixed. Activity stays open when the list is old; offline pages give the time of loading. | 13, inv |
| D13-T-024 | Mitigated: the waiting block stands first, away from the simulation. | 13 |
| D13-T-025 | Fixed. The lead gives the answer. | 13 |
| D06-T-005, D01-T-021 | Fixed. flight-open is as of 14:13, the receipt is acknowledged 14:15, and the operator page follows. | 13, inv |
| N-027 | Fixed on the lists. In the history three receipts are links; four have no page of their own. | 13, inv |
| N-044, N-045 | Fixed. The log starts with the full date; the seal explains a full ring. | 13 |
| N-042 | Not done: the address is a fictional domain. | - |
| N-065 | Default forbidden page: the integrator. | - |
| N-046, Q-001, Q-004, Q-007 | Not changed beyond the above. | - |
| d04-d09, request 6 | Done. The lost seat is in every full history: 9 actions, 11 entries after the revocation. Links to D01-RESULT/sold-out and D01-RECEIPT/sold-out. | 13, inv |

#### New states

- D12-CONSENT: withdrawn, version-granted, grant-withdrawn.
- D13-CONNECTIONS: hotel-stopped, shop-stopped, moved, moved-declined.
- D13-ACTIVITY: ended-forum, ended-hotel, ended-shop, moved.
- D13-REVOKE: confirm-session, ended-session, scope-forum, preview-forum, confirm-forum, not-sent-forum, confirmed-forum, ended-forum, overdue-hotel, asking-hotel, sent-hotel, sent-hotel-resolved, grant-hotel, grant-ended-hotel, overdue-shop, asking-shop, grant-shop, grant-ended-shop, grants-not-sent, all-not-sent.

The page files are not made.

#### Requests

1. D10-PASSPORT: `owner-view` `revoke-forum` and `forum-paused` `revoke` to `D13-REVOKE/scope-forum`.
2. D05-POLICY-PUBLISH/confirm: name Idris Vale, and one verb, "publish"; d05c.ts and d16.ts still say "Ask for activation".
3. D14-APPEAL: a form with Hotel Linden and `rev_8d4s1k` filled in, for `conflict` and `overdue`. Then `conflict` can have "Dispute" again.
4. d10.ts, the `last` map: `air: clock(locale, '10:15')` to `'13:50'`. The last action at Linnet Air before 14:10 is the lost seat, as D13-CONNECTIONS/by-agent now says.
5. flows.md: J07 `D13-ACTIVITY/flight-open` to `D06-OPERATION/ticket-pending`; J09 and H6 end at `D13-ACTIVITY/moved`.

#### Facts invented or changed

- Records `rev_2f6n3c` (forum), `rev_5j8w1t` (hotel), `rev_7q4z9b` (shop). Decisions `dec_2r6y9p` (search of 28 Dec), `dec_4v8b1x` (lost seat). Hotel request `op_4n9s2x7h`, sent 30 Dec 09:58, read 10:06, not carried out.
- Checks: forum 09:01, hotel 10:06, shop 11:14. The session is ended 29 Dec 14:15.
- Withdrawals: 3 Nov 14:17 (consent), 29 Dec 09:02 (flights grant).
- The role "Author" has no time in D12 any more; D07 says 13:50. The second change of the role is at 14:11.

#### Risks for the build

- Types were not checked. Look first at `cut()`, `waiting()`, `moved()` and `over()` in d13.ts.
- An action of the inventory that a page does not draw stops the build. One such slip (mail-read-only) was found by the scan and fixed.
- D13-REVOKE/scope has ten choices and is longer than 80 words. Look at it at 320.
- After a move, "Stop access" opens the general scope page, which still lists the flights grant.
- `apply_inv.py` lists broken links of D14-PACKET to D03-VERIFY/packet-dispute, from another patch.

### d14-d15: report of the fixes

Nothing was built, linted, typechecked, tested or rendered. Run: `work4/d14-d15/scan.py` (brackets and quotes, three arguments of x(), the ids each state draws against the patched inventory, button labels) and `apply_inv.py` without --write.
Its two "extra back" lines for D15-DIRECTORY-SYNC setup and not-sent are false: that link is only drawn by `connect`. "Lemt par Linnet Air no jauna" is 28 characters with the name filled in.

Files: a = copy/d14.ts, b = copy/d15.ts, c = site/copy/directory.ts, inv = inv/d14-d15.json, d13 = copy/d13.ts and inv/d12-d13.json (asked for by the coordinator).

| ID | What was done | Files |
|---|---|---|
| D14-T-001, N-002 | The recipient's view reads the recipient's list of packet.ts. The print is d08's | a |
| D14-T-002, N-007 | Only the owner's own statement can be corrected. A confirmation dialog, new state `correction-confirm` | a, inv |
| D14-T-003, A-023 | Card: "Statement of the owner", 14 Dec 2026. The lead no longer says the publisher published everything | c |
| D14-T-004 | MOD-0414 kept at 12:20. The link and the earlier restriction are in d06's patch | (d06) |
| D14-T-005, N-006 | New state `late-decided` for APL-0462 | a, inv |
| D14-T-006 | The three entries carry one key, `key_4c81`, in accepted, rejected and the reviewer's view | a |
| D14-T-007 | The applicant's text is on submitted, in-review and reviewer-view | a |
| D14-T-008 | "Withdraw" is no longer live on the stale and offline copies | inv |
| D14-T-009 | "Dispute it" left out of the history table; the action stays on the page of the reason | a |
| D14-T-010 | "Was absent when read on"; no answer chosen in advance | a |
| D14-T-011 | Text says what PactLatch read and what it did not see | a |
| D14-T-012 | Address field for "Another recipient" | a |
| D14-T-013, N-013 | One reading of the domain; version 2.1 "Never, declared 14 Dec" | a |
| D14-T-014 | The block appeal is APL-0458 | a |
| D14-T-015 | Withdraw on late-submitted and more-evidence, each with its own confirmation and end state. Not on late-in-review: the operator reads that page too | a, inv |
| D06-REVOCATIONS/registrations | `appeal` opens `registration-in-review` (Quay Forum, APL-0455), `file` opens `compose-registration` (Hotel Linden), then `registration-submitted` (APL-0464) | a, inv, inv/d06.json |
| D14-T-016 | After the reply the decision is offered on `replied` itself. Cancelling the decision dialog still opens `case` | a, inv |
| D14-T-017 | New states `reject-confirm`, `decided-rejected` | a, inv |
| D14-T-018 | MOD-0414 marked "with Daniel Okafor" | a |
| D14-T-019 | The difference row says it follows from the charge | a |
| D14-T-020 | Request: the word is in packet.ts | |
| D14-T-021 | d08's print | |
| D15-T-001 | "Ask Paper Lantern again" opens `resumed` | b, inv |
| D15-T-002, N-031 | The end pages open D13-CONNECTIONS/moved or moved-declined and D10-PASSPORT/moved or moved-declined | inv |
| D15-T-003, N-008 | Key fingerprints on checked and key-changed, compared instead of the key ID | b |
| D15-T-004, D15-T-005 | Courier waits for the second decision, with its term and a link to D12-CONSENT/two-approvers. Test everywhere | b, inv |
| D15-T-006 | Request: height of a dialog | |
| D15-T-007 | One more email when the services answer or by 31 Dec, 12:00; the address is deleted after it | b |
| D15-T-008 | "End trust" in the row of each issuer | b, inv |
| D15-T-009 | The purpose of id.fernhill.example covers the agents of members | b |
| D15-T-010 | Row for Linnet Air, row for the forum's right to order, and "Decide on Linnet Air again" | b, inv |
| D15-T-011, N-020 | Partial lists the actions that stay; the rest is held by the shared engine with its reason | inv |
| D15-T-012 | Done by d10-d11-d16 | |
| D15-T-013 | history-export: in the file and left out, side by side. synced: before and now. curator-asked: three stages. manual-admitted and manual-refused: rights | a, b |
| D15-T-014 | "Ended at all three" on both pages | b |
| D15-T-015 | The new reminder has its own time | b |
| D15-T-016 | Last success 29 Dec 13:23, last attempt 30 Dec 14:05, 24 h 42 min; synchronized 30 Dec 14:12 | b |
| D15-T-017 | The actions stand at the head of the page | b |
| A-010, N-010 | New states `attest`, `attested` | b, inv |
| A-011 | "No answer came" for the packet export, the moderator's reply, asking a curator, trusting an issuer, the directory settings and closing the profile | a, b, inv |
| A-014, Q-001 | Own reopen sentence on trust, rules, agents, issuers, privacy, directory | a, b |
| Q-004, Q-006, Q-007 | Decision marks are the heavier ones, "Unknown" has a ring, "Trusted" is not copper, the case asks with choices | a, b |
| Q-005 | "Open connections" is quiet after a move. Copper "Back" on the packet copies: the actions were cut from the stale and offline lists | b, inv |
| Q-008 | Shared engine | |
| Q-017 | Kept: BRIEF asks for the line | |
| Q-019 | Dates added to the metadata times | b |
| N-009 | New states `local-confirm`, `local-on` | b, inv |
| N-017 | exported, original-unavailable and unknown-publisher check in D03-VERIFY/packet-dispute | inv |
| N-018 | Not a choice per field: the page says the set follows from the recipient and the purpose | |
| N-021 | Not touched | |
| N-029 | `check-failed` only goes back to the list, so no other name is shown in the form | b, inv |
| Q-018, Q-021, Q-038, N-037, A-020 | Requests to the integrator (shared styles and engine) | |
| D06, d04-d09 "instance" (Q-029) | "Installation" in the move and in privacy | b |
| D09-T-013 | New state D15-ORG-AGENTS/`imported`: Tally, Pilot and Beacon in Live, without a role | b, inv |
| D09-T-014 and the coordinator's note | plan says what each service checks when the old issuer does not answer, in the words of issuer-gone, and that no right is promised | b |
| D13-T-014 and the coordinator's request | New states D14-APPEAL/`compose-hotel` and `hotel-submitted`, for Hotel Linden and `rev_8d4s1k`; D13-REVOCATION/conflict has "Dispute the hotel's answer" again | a, inv, d13 |

#### New states (page files are the integrator's)
D14-MODERATION reply-not-sent, reject-confirm, decided-rejected. D14-APPEAL taken-back, late-decided, compose-hotel, hotel-submitted, late-withdraw-confirm, late-withdrawn, evidence-withdraw-confirm, evidence-withdrawn, compose-registration, registration-submitted, registration-in-review. D14-PACKET not-sent, correction-confirm. D15-ORG-AGENTS imported, ask-not-sent, attest, attested. D15-ISSUERS not-sent, local-confirm, local-on. D15-PRIVACY not-sent. D15-DIRECTORY-SYNC not-sent.

#### Requests
1. D03-VERIFY/packet-dispute: now added by a patch of the site group; three links of D14-PACKET depend on it. `apply_inv.py` reports 0 problems.
2. d04-d09: D09-IMPORT/report-complete `agents` to D15-ORG-AGENTS/imported. `report` made two records, not three; it should not open `imported`.
3. d06: done in the second pass, see the table.
4. d08: D08-EMAIL-IDENTITY/appeal-result `open` to D14-APPEAL/late-decided.
5. D13-REVOCATION/overdue still opens the general form: path H4 needs overdue, compose, late-submitted in a row. Two sites are late there; a second button for the hotel alone would need an edit of d13.ts beyond the request.
6. Integrator: packet.ts, Latvian "kontaktinformācija" to "Personiskie kontakti"; a dialog taller than the window; Q-008, Q-018, Q-021, Q-038, N-037, A-020.

#### Facts I made up or changed
`key_4c81`; the arrivals 18:04:05, :20, :35 and the answer 18:04:41; the fingerprints of three keys; Ledger confirmed 29 Dec 14:30; local mode on 29 Dec 14:10; the reason of the rejected complaint; APL-0463 filed 30 Dec 12:25, terms 31 Dec and 7 Jan 12:25. Withdrawals at 30 Dec 12:40 (late) and 29 Dec 17:05 (evidence), a new appeal about the late record until 29 Jan 2027; APL-0464 filed 30 Dec 12:30. Forum moved 14:24, hotel 14:27, export asked 14:21.

#### Known and left
- D14-POLICY/manual-review lets Ledger ask for equipment although its right is suspended since 27 Dec.
- Alex Morgan is not on the members list of Fernhill Labs, though its issuer vouches for Atlas "of its members".
- compose-hotel has no "no answer came" state, like compose-block.
- compose with "its answer about ended access" chosen still leads to APL-0457, the incident.
