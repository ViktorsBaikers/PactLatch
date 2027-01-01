# Design audit, repeated: the sixth reading

1 January 2027. Three AI models in fresh contexts, each given its groups, `DESIGN.md`, `PRODUCT.md`, the rules, the fifth audit of its groups and the frames, not the answers written by those who changed the pages. They did not draw the design. This is not a review by a person. No person has read this record.

Subject: commit `19d423f`, CI run [53132297864](https://github.com/ViktorsBaikers/PactLatch/actions/runs/53132297864). IDs here begin with the group and `X`. This reading confirms the answers to the fifth audit and opens every state added with them. New: no P0, 3 P1, 13 P2; the P3 are listed by group. It is a sample of the states that did not change: what was not opened stands at the end of each part.

The three P1: after a move in which the shop declined, a page led to the picture in which it had accepted (D13-X-001); a withdrawn consent was shown as ended at the forum before the forum confirmed it (D12-X-001); the limited profile spoke of a right to order that is not in force after the change of issuer (D16-X-001).

## Findings by group

<a id="site-d01-d09"></a>

### Sixth reading: public site (D02, D03, D14-DIRECTORY, D16-AGENT-LOGIN), D01, D04, D05, D06, D07, D08, D09

Run 53132297864, commit `19d423f`. Frames are named `screen/state/variant`.

#### 1. Verdict

The P1 that the fifth audit found in these groups (D07-W-001) is fixed, and so are its eight P2 except D01-W-003, which is partly answered; the older P1 A-009, a reading by a person, stays open. I found no P0 and no new P1; four P2 are new, three of them in what was added for the fifth audit, and four P3.

I am not a native reader of Russian or Latvian: I judged facts, sums, times and line breaks there, not style.

#### 2. Findings of the fifth audit

##### Public site

| ID | Verdict | What the frame shows | Frame |
|---|---|---|---|
| D03-W-001 (P2), D03-V-005 (P3) | Fixed | Three public articles; each ends with the link to the product and says "Needs a sign-in". Stored, applied, verified, 30 seconds and 15 minutes agree with K01 to K03 in `PRD.md` | D03-DOCS/index/320_light_ru, revocation/390_light_en and 1280_dark_en, simulation/320_light_lv, effective-rights/390_dark_ru and 1920_light_ru |
| D03-W-002 (P3) | Fixed | «Расширение 2.1.0, Example Shop 9.4» breaks between words | D03-INTEGRATION/partial-operations/320_light_ru, 390_light_lv |
| D02-W-001 (P3) | Fixed | One rule between the comparison and "Charged" | D02-PLAYGROUND/publication/320_light_en, publication-visibility-changed/390_dark_ru |
| site-N-009 (P3) | Partly | Unchanged: the page names `rcp-demo-0002`, "Verify the receipt" opens an empty verifier (`D03-VERIFY/idle` in the inventory) | D03-QUICKSTART/result/390_light_en |
| A-009 (P1) | Open | «Человеком: Пока ничего». Honest; it is work for a person, not for the page | D02-ACCESSIBILITY/statement/320_light_ru |

##### D01

| ID | Verdict | What the frame shows | Frame |
|---|---|---|---|
| D01-W-001 (P2), D01-V-009 | Fixed | "The offer of 206.00 EUR ended at 14:40 EET", "Back to the expired offer"; the approved and the dropped case have pages of their own. A small rest is D01-X-003 | D01-REQUEST-NEW/confirm-expired/320_light_en, 1280_light_en, confirm-expired-approved/390_dark_ru, confirm-dropped/320_light_en |
| D01-W-002 (P2) | Fixed | "Sent before you revoked, now accepted" | D01-RESULT/revoked-accepted/320_light_en |
| D01-W-003 (P2) | Partly | The history has the entry of 14:14 and returns to the right page; both outcomes exist. But the event on the first page still leaves the branch (D01-X-001), and the outcomes have no history and no receipt (D01-X-002) | D01-HISTORY/revoked-accepted/390_light_en, 768_light_ru, 320_light_lv, D01-RESULT/revoked-booked/320_light_lv, 1280_dark_en, revoked-not-booked/320_light_ru |
| D01-W-004, D01-V-004 (P3) | Partly | "Not acknowledged" in D01 and D08, in the mark and the text. D05 and D06 still say "not delivered": D06-X-001 | D01-RECEIPT/dead-letter/320_light_en, D08-EMAIL-OPS/dead-letter/html_600_light_en, html_320_light_ru |
| D01-W-005 (P3) | Fixed | "will be asked", "Charged: Nothing", "Go to service agents" | D01-APPROVE/recorded-second/320_light_en |
| D01-W-006 (P3) | Fixed | «после 4: одобрения, версия условий 2»; "after 4: the approval of revision 2" | D01-RECEIPT/masked/320_light_ru, D08-PRINT/masked/A4_en |
| N-013 (P3) | Partly | Each section repeats the mark of the strip; `owner.md` lists it as left on purpose | D01-RECEIPT/dead-letter/320_light_en |

##### D04, D08, D09

| ID | Verdict | What the frame shows | Frame |
|---|---|---|---|
| D04-V-001 (P2) | Fixed | The event "The service answered" leads to step 2. What step 2 offers is D04-X-001 | D04-ONBOARD/new-organization/390_light_en, new-organization-connected/320_light_en, 768_dark_lv |
| D09-V-004 (P2) | Fixed | "Open service agents" leads to a list with Tally and Pilot, "No role yet", "Waits for proof of its key", and Beacon named as failed | D09-IMPORT/report/320_light_en, D15-ORG-AGENTS/imported-first/320_light_en, 1280_light_en |
| Q-015 (P3) | Partly | Unchanged: the email of a policy opens with two paragraphs, then the facts. Taste | D08-EMAIL-ADMIN/policy-published/html_600_light_en |

##### D05

| ID | Verdict | What the frame shows | Frame |
|---|---|---|---|
| D05-W-001 (P2), A-023 | Fixed | The page says that it means 13:23 and that one more person joined since. That new sentence brings D05-X-001 | D05-MEMBERS/directory-managed/390_light_en, list/320_light_ru, 1280_light_en |
| D05-W-002 (P3) | Fixed | "29 Dec 2026, 14:25 EET" without the minutes | D05-POLICY-PUBLISH/rollback-withdrawn/390_light_en |
| D05-W-003 (P3) | Fixed | "a pause of writes is not shown here" | D05-SERVICES/stale/320_light_en |
| A-100 (P3) | Partly | Unchanged in the source: a list of periods, no typed range. I saw the head of the page only | D05-AUDIT/list/390_light_en |
| Q-012 (P3) | Partly | Unchanged: one service opens, the order is explained, nothing can be sorted | D05-SERVICES/list/390_light_en |
| N-049 (P3) | Open | "Demonstration data: every number here is made up and measures nothing" still ends most work pages | D06-RECOVERY/reconciled/390_light_en and others |
| N-053 (P3) | Open | `services.enable_write`, `issue_equipment` in the body face | D05-WRITE/confirm/320_light_ru |
| N-066 (P3) | Partly | Unchanged: 32 rights in one list, 7,856 px at 390 | D05-ROLES/matrix/390_light_en |

##### D06

| ID | Verdict | What the frame shows | Frame |
|---|---|---|---|
| D06-W-001 (P2) | Fixed | "The switch had already run: eu-north has served since 12:43 EET"; the link opens the page after the switch | D06-ENVIRONMENT/switch-withdrawn/390_light_en, switched/390_light_en |
| D06-W-002 (P2), A-023 | Fixed | "The other three services answer", LV the same | D06-MONITOR/cdc-gap/390_light_en, source-down/390_light_lv |
| D06-W-003 (P3) | Fixed | "Open the reconciliation" opens the page of 13:25, where writes may be resumed | D06-CONTROLS/resume-withdrawn/390_light_en, D06-RECOVERY/reconciled/390_light_en |
| A-020 (P3) | Partly | Still "req_LA- / 88213" | D06-DISPUTE/filed/390_light_en |
| N-015 (P3) | Partly | The stray "Did not load" stays | D06-MONITOR/partial/390_light_en, D06-COST/partial/390_light_en |

##### D07

| ID | Verdict | What the frame shows | Frame |
|---|---|---|---|
| D07-W-001 (P1) | Fixed | The suspended right is to revoke an issue, on all pages. The issue at 14:12 needs no suspended right; the revocation of an issue is asked by `stores-admins`, a person's account; at 13:52 Ledger asks for its first reservation | D15-ORG-AGENTS/list/390_light_en, D14-POLICY/manual-review/390_light_en, D07-PRIVATE-AGENTS/member/390_light_en, D07-PRIVATE-OP/committed/320_light_ru, receipt, draft, cancel-confirm, issue-revoked/390_light_en |
| D07-W-002 (P2) | Fixed | "connection version 4. Before: connection version 3", the same number in D16 and D13. A small rest is D07-X-001 | D07-WP-AGENTS/profile-switched/390_light_en, D16-PROFILES/downgraded/390_light_en, D13-ACTIVITY/profiles/390_light_en |
| D07-W-003 (P3) | Fixed | "T-5512" and "L-0412" stay whole | D07-EXT-COMMERCE/reply-approved/390_light_en, D07-PRIVATE-LOG/entries-answered/390_dark_ru |
| D07-W-004 (P3) | Fixed | «Доставка: квитанция. Получена. rcp_9v2k7b4m», 14:15 | D07-WHMCS-LOG/entries/320_light_ru |
| D07-W-005 (P3) | Fixed | The role is "Stores clerk", without "service agent" | D07-PRIVATE-AGENTS/list/390_light_en, 320_light_ru |
| D07-V-002, V-008 (one frame short) | Fixed | "four kinds of access", "4 scopes"; the dispute of the private host at 14:20 with `dsp_4v8n1c` | D07-SHOPIFY-SETUP/oauth/390_light_en, D07-PRIVATE-OP/dispute-opened/390_light_en |
| A-013 (P3) | Partly | Unchanged, known | D07-EXT-GOOGLE/forbidden/390_dark_ru |
| N-027 (P3) | Partly | Still "approve.pactlatch.exam / ple" | D07-EMBED-APPROVAL/framed/320_light_en |
| N-030 (P3) | Open | A narrow box alone on 1920 | D07-EMBED-APPROVAL/framed/1920_light_ru |

#### 3. New findings

##### P2

**D01-X-001 · P2 · D01-RESULT/revoked-after-send**, frame 320_light_en. Words: "The airline accepted the request", the simulated event under the page.
By the inventory it opens D01-RESULT/pending-verification: "As of 14:12 EET Linnet Air has accepted the request", no row about the grant. The person revoked at 14:13. From there every event leads to the ordinary results, which do not know the revocation either. "Read the status again" on the same page leads correctly to revoked-accepted.
Effect: one of two ways out of the branch goes back in time and drops the revocation (F-04; its table of alternatives names the same target).
Fix: event `accepted` to D01-RESULT/revoked-accepted, and the same pair in `flows.md`.

**D01-X-002 · P2 · D01-RESULT/revoked-booked, revoked-not-booked**, frames 1280_dark_en, 320_light_lv, 320_light_ru. Words: "Receipt: Not issued yet", "Delivery: Waiting to be sent"; the only action is "Go to Home".
The outcome is final and read at 14:20, but no event leads to its receipt and no link to its history. The history of this branch ends at 14:14 with "This is not a booking yet". The ordinary page for the same proof, D01-RESULT/failed/390_light_en, has the receipt received at 14:21, "Open the receipt" and "Open the history".
Effect: the person who revoked and was still charged 206.00 EUR has no proof and no record of it on the page that says so.
Fix: a history for each outcome with the entry of 14:20, and the receipt of 14:21, or an event that leads to it.

**D04-X-001 · P2 · D04-ONBOARD/new-organization-connected**, frames 320_light_en, 768_dark_lv. Words: "Next, connect the agent that will run the trial in step 3", then the one filled button "Open the quickstart".
It opens D03-QUICKSTART/routes/390_light_en: "Forum sign-in", "Local demo", "CMS plugin", "SDK", "Unknown REST service". All five connect a service, which is the step just finished; none registers an agent. That steps 2 to 5 are drawn for Fernhill Labs only is settled in `owner.md`; the button is not.
Effect: the new organization is sent back to step 1.
Fix: lead to the page where an agent is registered (D09-AGENTS/first-run, or D05-AGENT-APPS/register as on D04-ONBOARD/agent), or say that the next steps are shown for Fernhill Labs and link there.

**D05-X-001 · P2 · D05-MEMBERS/directory-managed**, frame 390_light_en. Words: "At 13:23 EET three of the five members came from the company directory … One more has joined by invitation since." The list shows that this is Alex Morgan, so Alex joined on 29 Dec 2026 after 13:23.
D09-NEW/owner-scope/390_light_en lets Alex Morgan choose "Fernhill Labs. The organization owns it. Mara Lind is the curator". That registration is of 3 Nov 2026 (D09-NEW/instance-proof: "Waits until 3 Nov 2026, 14:15 EET").
Effect: J01 and the members of J06 disagree by eight weeks about when this person belonged to the organization.
Fix: Alex's row in the copy of 13:23 and "three of the six", or no organization in the choice of 3 November.

##### P3

- D06-X-001 · D06-MONITOR/alert/390_light_en, 320_light_ru, D06-QUEUE/dead-letter/390_light_en, 320_light_ru, D05-SUBSCRIPTIONS/isolated/390_light_en: "2 receipts are not delivered to it", "Undelivered receipts", while the same pages say "not acknowledged" and "Last answer: HTTP 200". The rest of D01-W-004: one wording.
- D01-X-003 · D01-REQUEST-NEW/confirm-expired: reached also from D01-RESULT/expired and D07-EXT-CARRIER/fare-expired, but "Back to the expired offer" always opens D01-APPROVE/expired. The facts agree; only the place differs.
- D07-X-001 · D13-ACTIVITY/profiles/390_light_en: versions 1, 2 and 4 are named, and the entry of 29 Dec, 13:23 does not say that it made version 3.
- D07-X-002 · D07-PRIVATE-OP/dispute-opened/390_light_en: "agreed 30 Jun 2027, stored No date", a capital inside the sentence.

#### 4. Paths

All 59 steps of the journeys that lie in D01 to D09 were opened in this run, most at 390_light_en, the emails at html_320_light_lv. Steps in D10 to D16 belong to the other readers; I opened only those named in the tables.

| Path | Verdict |
|---|---|
| J01, R1, H1 | Hold: Laptop, 1.9, 3 Nov, registered 14:11, signed in 13:20, draft 13:23, blocked 14:10. The choice of owner on 3 Nov: D05-X-001 |
| J02 | Holds: `op_2d7e4b9a`, 22.50 EUR, 14:12, 14:13, 14:15, `rcp_9k4s7u2d` |
| J03, H2 | Hold: `op_6j3t9p2v`, 299.00 EUR, 14:08, 14:09; 317.50 charged, 516.50 agreed so far |
| J04, R5 | Hold: 199.00 to 206.00 EUR, 14:12 sent once, read 14:20, receipt 14:21, acknowledged 14:25 |
| J05, R3, H4 | Hold in my steps: 2 of 3 at 12:07 and 12:08, 3 of 3 at 12:14, `APL-0462` filed 12:20 |
| J06 | Holds at ROLES/same-decision (14:05) and MEMBERS/deactivated (13:23) |
| J07 | Holds: booking and charge 14:13, ticket asked 14:14, no receipt before it |
| J08, R4 | Hold: `op_8e2f5a7c`, 199.00 EUR, 13:25, acknowledged 13:26; `iss_7c41`, 13:41, 13:42. The right of Ledger no longer breaks R4 |
| J10, H3 | Hold: IMPORT/parsed, TEST/passed-ack (13:41), QUEUE/all, `op_6a1c9d40` |
| R6 | Holds at RECOVERY/restored: the correction of `APL-0457` is applied again, no revoked access came back |
| R7 | Holds: version 4 after version 3 on D07, D16 and D13; D07-X-001 |
| H5 | Holds: upload, preview, report, the list after it. The break of the fifth audit is closed |
| J09, R2, H6 | Do not pass my groups |
| F-04, revoked after sending | Breaks at D01-X-001 and ends without a receipt: D01-X-002 |
| F-15, two approvals | Holds: 14:12, 14:16, read 14:17, acknowledged 14:18 |
| F-16, expired offer | Holds |
| First run of a new organization | Goes on to step 2 and is then sent back: D04-X-001 |
| K01 | Holds in D07-WP-AGENTS/revocation-overdue, overdue-verified, D06-REVOCATIONS, and is explained in D03-DOCS/revocation |
| K02 | Holds in D05-POLICY-SIM/result: 60 + 15 + 15 + 10 = 100, coverage 90, "No access has changed" |
| K03 | Holds in D07-WP-AGENTS/role-narrowed and D03-DOCS/effective-rights |
| K04 | D03-VERIFY/packet-dispute holds: `pkt_6r1y4b`, 206.00 and 213.00 EUR, one original missing. The packet itself is in D14 |
| K05 | Holds in D07-WP-AGENTS/compatibility: four separate facts |

#### 5. States added since `56ee847`

All ten of these groups were opened: D01-REQUEST-NEW/confirm-expired, confirm-expired-approved, confirm-dropped; D01-RESULT/revoked-booked, revoked-not-booked; D01-HISTORY/revoked-accepted; D03-DOCS/revocation, simulation, effective-rights; D04-ONBOARD/new-organization-connected. Also D15-ORG-AGENTS/imported-first, which D09 leads to, and D07-PRIVATE-OP/last-unit and D07-PRIVATE-LOG/entries (390_light_en, upper part), which agree with the issue of `L-0412` at 14:12.

#### 6. Not opened, not checked

- About 181 frames were opened (counted from my tiling calls), one to three of about eleven variants of a state. States that did not change and that no finding or journey names were not opened again, among them most of D02, D04, D08 and the hosts of D07 other than WP, WOO, WHMCS, SHOPIFY and PRIVATE.
- Most phone frames were cropped at about 1,900 to 2,200 px of the tile; the end of the longest pages (D05-AUDIT, D05-ROLES, D06-QUEUE/all, D02-HOME, D07-WOO-AGENTS) was not read.
- Findings the fifth audit marked Fixed were not judged again, unless a frame above shows them.
- Where a button or an event leads was read in `design/inventory.json`, not clicked. Focus, keyboard, contrast values and motion cannot be seen in a frame.
- HALLMARK.md: the sections of my groups and the tables of scenarios and criteria. DESIGN.md: the first five sections. PRODUCT.md: not read.
- Known and not judged: D02-HOME/no-script at 1920, the label on D01-REQUEST-NEW/confirm-dropped.
- No build, server, test or browser was run, and nothing in the repository was changed.

<a id="d10-d12-d13"></a>

### Sixth check: D10, D12, D13

Frames of run 53132297864, commit `19d423f`. Without a variant the frame is `1280_light_en.png`. (I) marks a link target read in `design/inventory.json` of `19d423f`, (S) the preview source of that commit; a frame cannot show either. I am not a native reader of Russian or Latvian: there I judged cuts, breaks, numbers, names and word agreement, not style.

#### Verdict

The P1 about the rights after the move (D15-W-001) is fixed: plan, result, passport, agent, connections and history now give one answer, and every new page after a stop is right in itself. Two P1 remain, both one click away from a correct page: the branch where the shop declined leads into the branch where it accepted, and a withdrawal the forum has not confirmed opens a page that says Atlas has no rights there.

New: P0 0, P1 2, P2 5, P3 6. Earlier (P1 and P2): Fixed 6, Partly 5, Open 0, Worse 0, not judged 1.

#### Earlier findings

| ID | Was | Verdict | Frame and what it shows |
|---|---|---|---|
| D15-W-001 | P1 | Fixed | `D15-MIGRATION/plan`: "You give again", all three rights. `two-of-three`, `completed`: "Given again by you", hotel "Up to 300.00 EUR in total, one booking", 29 Dec; shop "Orders up to 50.00 EUR in total", 30 Dec. `completed-declined`: shop "Declined", "New connection: Not made". The same in `D10-PASSPORT/moved`, `moved-declined`, `D10-AGENT/moved` (also 320_light_ru), `moved-declined` (1280_dark_en), `D13-CONNECTIONS/moved`, `moved-declined`, `D13-ACTIVITY/moved`. The order right and the flights are "Not given again" on all of them. D11-SIGNIN is not mine |
| D13-W-001 | P1 | Partly | The two named links are fixed: `D13-REVOKE/ended-forum-moved` opens `D13-ACTIVITY/ended-forum-moved` (also 390_dark_ru, 320_light_lv), "No version of it is active"; `scope-moved` no longer links to the old overview. What is left is D13-X-002: the path line above these pages still does |
| D12-W-001 | P2 | Fixed | `D12-CONSENT/denied`, `expired`, `withdrawn`, `withdrawn-confirmed`, `extension-withdrawn`, `version-withdrawn`, `hotel-withdrawn` (also 320_light_lv), `shop-order-withdrawn`, `grant-withdrawn`, `D13-REVOKE/grant-confirmed-orders`, `-hotel`, `-shop`: each has "Open the connections" or "Back to connections"; the open ones have "Its confirmation: Will appear under Connections". What stands there: D12-X-001, D13-X-003 |
| D14-W-001, D10 part | P2 | Fixed | `D10-AGENT/pause-not-sent` (also 320_light_ru), `pause-withdrawn`; `D10-INSTANCES/suspend-not-sent` (320_light_lv, 390_dark_ru). `D15-MIGRATION/plan` has "No answer comes". The other acts of this finding belong to other groups |
| D10-W-001 | P2 | Fixed | `D10-TRANSFER/accept-not-sent`: "Refuse Atlas"; `accept-withdrawn` (also 320_light_lv): "Your refusal is recorded", and the acceptance stays "Not known whether it arrived" |
| D13-W-002 | P2 | Fixed | "up to 300.00 EUR in total, one booking" on `grants-revoked`, `grants-confirmed`, `all-revoked`, `preview`, `confirmed-hotel`, `D12-GRANT/revoked-stored-only`, and on the passport, overview and connections |
| D13-W-003 | P2 | Fixed | `D13-CONNECTIONS/by-agent`, `D10-AGENT/overview`: last actions 14:12, 14:08, 14:05, 14:12; `D13-REVOKE/scope`: 27.50 and 190.00 EUR left |
| D13-T-014 | P2 | Partly | `D13-REVOCATION/overdue`: "Dispute the missing answer" still opens (I) `D14-APPEAL/compose`, "What you dispute: Choose one" |
| N-027, Q-012 | P2 | Partly | `D13-ACTIVITY/timeline`: `rcp_2k9d6f3b`, `rcp_3t7v5q2k`, `rcp_8h4w2n6c` are text; on `agent-revoked` every receipt is text |
| N-042 | P2 | Partly | `D13-REVOCATION/unsupported/390_dark_ru`: the next step is at the hotel, its address is text |
| N-046 | P2 | Partly | `D13-REVOCATION/conflict/320_light_ru`: clear, still a full first screen before the services |
| D15-W-002, my side | P2 | Not judged | `D13-REVOCATION/summary-1-of-3`, `overdue`, `D13-REVOKE/preview`: "9 operations ... 8 receipts"; `agent-revoked` shows 8. `D15-PRIVACY` is not mine |

P3 of the fifth audit in these groups: `scope-forum` order, `confirm-one` ("Stop with it, if there are any"), `not-sent` (five grants named), the missing link on `confirmed-forum`, `grant-ended-orders`, `grant-ended-shop`, and the widths on `scope/320_light_ru` are Fixed. The same widths are still unequal on the sister page `scope-moved` (390_light_en, 390_dark_ru).

#### New findings

| ID | P | Screen and state | Frame and exact words | Effect | Fix |
|---|---|---|---|---|---|
| D13-X-001 | P1 | `D13-ACTIVITY/moved`, reached from `D10-PASSPORT/moved-declined`, `D13-CONNECTIONS/moved-declined`, `moved-declined-hotel-ended`, and by "Keep the connection" or "Open its history" in the forum's stop after the move | `moved-declined`: "Paper Lantern ... Ended, 30 Dec 2026, 09:07 EET, the shop declined". Its history has one button, "Open the move", which always opens (I) `D15-MIGRATION/completed`: "All three services decided", "Moved at 3 of 3 services", Paper Lantern "Given again by you: Orders up to 50.00 EUR in total". From there "Open connections" shows the shop Active | The owner whose shop declined reads, two clicks later, that Atlas may spend 50.00 EUR there. Two answers about one access | `D13-ACTIVITY/moved-declined` with "Open the move" to `completed-declined`, used by every `-declined` page; also a `-declined` form of the forum's stop (`confirm-`, `not-sent-`, `confirmed-`, `ended-forum`, and its history), as the hotel has. Cheaper: take "Open the move" off this page |
| D12-X-001 | P1 | `D12-CONSENT/withdrawn` to `D13-CONNECTIONS/no-rights` | `withdrawn`: Quay Forum "Not confirmed yet, told at 14:17 EET". "Open the connections" opens (I) `no-rights` (also 320_light_ru): "Atlas has no rights at Quay Forum. It can sign in there and do nothing more", "Rights: None" | The end is stated for the forum before the forum confirmed it, against STORY5 ("an end is stated only for PactLatch until the service confirms it"). If the consent had arrived, Atlas may still read and draft there | An unconfirmed form of this page, as `forum-stopped` is for a connection: "PactLatch gives Atlas no right at Quay Forum; the forum has not confirmed yet". Keep `no-rights` for `denied`, `expired`, `withdrawn-confirmed` |
| D13-X-002 | P2 | `D13-REVOKE/ended-forum-moved`, `D13-ACTIVITY/ended-forum-moved`; the path line of all `D13-REVOKE/*-moved`, `*-declined`, `D10-PASSPORT/moved`, `moved-declined` | The two forum pages have one button each and it opens the other one. The only other ways in the page are "Connections" and "Atlas" in the path line, which always open (S: `View.astro`, `wire.ts`) `D13-CONNECTIONS/by-agent` and `D10-AGENT/overview`: old issuer, Quay Forum "Active", orders up to 50.00 EUR, flights 190.00 EUR left | Hotel and shop have a list after their end, the forum has none. The way on shows the ended access and two rights never given again as active | `D13-CONNECTIONS/moved-forum-ended` (and `moved-declined-forum-ended`) as the button of `ended-forum-moved`; the path line of pages after the move opens the `moved` pages |
| D13-X-003 | P2 | `D13-REVOKE/grant-ended-orders`, `grant-ended-shop`, `grant-confirmed-orders`, `-hotel`, `-shop`; `D12-CONSENT/hotel-withdrawn`, `shop-order-withdrawn`; `D12-GRANT/expired` | They say "Appears here and under Connections", and `D13-CONNECTIONS/by-site` says "What a service confirms is added here, in its row". After `grant-confirmed-hotel` ("Verified, 10:06") the row of Hotel Linden there has nothing of it. "Show by agent" then shows the ended grant "Active, until 31 Jan 2027". `D12-GRANT/expired` ("The grant ended on 28 Feb 2027") opens `by-agent` directly (I): Linnet Air "Active" | The promised place has no trace of the end, and the next page contradicts it | One list state for "a grant ended, the connection stays", with the grant, its moment and "confirmed" or "not yet" in the row |
| D13-X-004 | P2 | `D13-CONNECTIONS/moved-hotel-ended`, `moved-declined-hotel-ended` (also 1920_light_ru), `moved-shop-ended` (390_light_lv) | After "Atlas has left Hotel Linden" the only button is "History at Quay Forum"; no history of the hotel or shop, and "Stop access" is gone although 1 or 2 connections are active | `scope-moved` says Atlas is stopped "at each service below, one by one", but after the first stop the owner cannot go on to the second | "Stop access" with what is left; the history of the service that ended |
| D10-X-001 | P2 | `D10-AGENT/pause-withdrawn` | "Whether the pause had begun is not known. If it had, Atlas returns after the re-check." The only button, "Back to Atlas", opens (I) `D10-AGENT/overview`: "State: Active" | If the pause had begun, the owner has no way to the re-check and is told that Atlas works | "Check the state of Atlas", with an event to `suspended`, where the re-check is |
| D12-X-002 | P2 | `D12-CONSENT/review` to `granted` or `air-denied`, as the target of "Decide on Linnet Air again" on `D15-MIGRATION/completed` and `completed-declined` | The move ended on 30 Dec 2026, 09:07. `air-denied`: "29 Dec 2026, 09:00 EET". `review` does not name the new issuer; `granted` opens (I) `by-agent`, with the old issuer's rights | The one decision the move asks for happens a day before the move, and its result undoes the picture after it | Name the issuer and the day on a `review` of its own for this case, returning to `D13-CONNECTIONS/moved` or `moved-declined`; or make "Decide on Linnet Air again" a statement that Atlas will ask |

P3, one line each:

- `D13-CONNECTIONS/no-rights`, opened from `withdrawn-confirmed` or `expired`: "A later confirmation ... is added here", though those pages say that nothing more is expected.
- `D13-CONNECTIONS/one-revoked`: the ended forum still lists "Read, draft" and "Orders up to 50.00 EUR" under Rights; the ended rows after the move say "None".
- `D13-REVOKE/confirm-hotel-declined/320_light_ru`: «Quay Forum: Не затронуты», a plural for one service.
- `D10-TRANSFER/accept-withdrawn`: "Your access to Atlas: None", but "Atlas" in the path line is a link (S) to the overview of Alex's agent.
- `D10-PASSPORT/forum-paused`, `hotel-paused`, `shop-paused`, `D12-GRANT/paused`: a pause here has no page for a missing answer (I), the pause of the agent and of an installation has.
- `D13-REVOKE/scope-moved` at 390: three buttons of three widths in one list.

#### Journeys, features, paths

Only the steps in D10, D12, D13 (and the D15 pages of the move). "Unchanged" means I did not open the step again and rest on the fifth audit.

| | Result |
|---|---|
| J01, H1, R1 | Hold. Identity without access, what the forum sees, block at 14:10 with both grants kept |
| J02 | Holds. Order right asked apart, 50.00 EUR in total, 13:23, orders nothing by itself |
| J03, R5 | Hold in `D12-GRANT/hotel-limits`: 299.00 without free cancellation and 301.00 are both blocked |
| J05 | Holds. by-agent, scope, preview, overdue, 1 of 3; the two moments of one day are gone. 2 and 3 of 3, late event: unchanged |
| J06, R4 | Hold. Courier from 13:23: reading stays, writing and booking held |
| J07 | Holds. Booking and charge read 14:13, ticket not known, no receipt |
| J09, H6 | Steps hold as drawn and the rights agree. **Break** in the branch where the shop declined (D13-X-001); after a stop at the forum no list (D13-X-002) |
| R2 | `recipient-forum` holds; `recipient-hotel` unchanged, not opened |
| R3 | Holds for connection, session and overdue. An ended grant has no trace in the lists: D13-X-003 |
| R6 | `D10-VERSIONS/unverified`: unchanged, not opened |
| R7 | Holds. Versions 1, 2, 4, one member, order right "Given, not usable while L3 is off" |
| H2 | Holds. Both limits, basis of the receipt: one-time decision, grant not used |
| H4 | Holds; the way to the appeal is the empty general form (D13-T-014) |
| H5 | `D13-CONNECTIONS/by-site` holds; `D12-GRANT/project-scope` unchanged, not opened |
| J04, J08, J10, H3 | No step opened by me |
| K01 | Holds on the revocation pages: stored, verified, overdue and not reachable are separate. D12-X-001 is the one place that states an end too early |
| K03 | Holds: `D13-CONNECTIONS/difference`, `D12-GRANT/orphaned` show granted, allowed, in effect. After the move it holds within each branch |
| K02, K04, K05 | Not in my groups |

#### Not opened, and limits

- Opened: 119 frames of 102 states: 97 of D10, D12, D13 (of 377), 4 of `D15-MIGRATION`, 1 of D14. All 21 states added since `56ee847` in these groups are among them.
- 21 frames are phones (320 or 390), 1 is 768, 1 is 1920, 2 are 1280 dark; the rest are 1280 light English.
- Not opened: `D10-CARD`, `D10-PUBLISHERS`, `D10-VERSIONS`, most of `D10-INSTANCES` and `D10-TRANSFER`, the not-sent pages of D12, `D13-REVOKE/result*`, `sent-*`, `asking-*`, `overdue-*`, `D13-REVOCATION` beyond four states, and the loading, error, offline, stale, partial, forbidden and reopen states.
- Of the states whose links changed, `D12-CONSENT/extension-denied`, `version-denied`, `shop-denied`, `air-denied` were opened in English only.
- Frames were read in tiles at about 40 to 75 percent (desktop) without the left navigation. I did not measure contrast, focus order or real behavior.
- The left navigation also always opens the pages before the move; I did not count that as a finding, because every state of the preview shares it.

<a id="d11-d14-d16"></a>

### Sixth reading: D11, D14 (without D14-DIRECTORY), D15, D16 (without D16-AGENT-LOGIN)

Frames of run 53132297864, commit `19d423f`. Without a variant the frame is `390_light_en.png`. (I) marks a link target or a missing link read in `design/inventory.json` of `19d423f`; a frame cannot show it. I am not a native reader of Russian or Latvian: I judged cuts, breaks, numbers, names and word consistency there, not style.

#### Verdict

The P1 of the fifth audit in these groups (the rights after the move) is fixed on every page it named, and of the 39 new pages none gives a right or a sum that is false; nearly all say what is unknown, what to count on, and lead on. One P1 remains, a place the same correction did not reach: after the move the profiles of Quay Forum still show the order right as given, while the connection says it needs a new decision.

New: P0 0, P1 1, P2 4, P3 7. Earlier findings: Fixed 11, Partly 3, Open 0, Worse 0, nothing to do 1, not judged 1.

#### Earlier findings

| ID | Was | Verdict | Frame and what it shows |
|---|---|---|---|
| D15-W-001 | P1 | Fixed | `D15-MIGRATION/completed` (also 1280_light_en), `completed-declined` (also 390_light_lv), `site-declined`, `two-of-three`, `resumed`: "Given again by you: Reading and drafts", "Up to 300.00 EUR in total, one booking", both 29 Dec; "Orders up to 50.00 EUR in total", 30 Dec. `plan`: "You give again" and "Needs a new decision". The same in `D13-CONNECTIONS/moved`, `moved-declined`, `D10-PASSPORT/moved`, `D11-SIGNIN/reconnect`, `D13-ACTIVITY/moved`. One page outside that list does not follow: D16-X-001 |
| D14-W-001 | P2 | Fixed in my groups | The new pages for admit, refuse, attest, handover, local mode on and off, the move, upgrade and downgrade, each linked from its action (I). The D10 acts belong to another reviewer |
| A-011 | P1, Partly | Fixed in my groups | As D14-W-001. `D15-ORG-AGENTS/self-approval` and `D14-MODERATION/own-case` have no such page and need none: their decision button is disabled |
| D14-W-002 | P2 | Fixed | `D14-APPEAL/compose-registration`, `registration-submitted/390_light_lv`, `registration-withdraw-not-sent/320_light_ru`, `registration-withdrawn`, `registration-in-review`: Elin Sato, Fernhill Labs, section Revocations, as in `D06-REVOCATIONS/registrations` |
| D14-W-003 | P2 | Fixed | `D14-APPEAL/compose-block`, `block-not-sent/390_light_lv`, `block-submitted/390_dark_ru`: "Sign-in, reading and drafts at Quay Forum, and orders in its shop" |
| D15-W-002 | P2 | Fixed | `D15-PRIVACY/close-confirm`: "8 receipts of operations". `deletion` (also 390_light_lv): "8 receipts of operations, masked", until 30 Dec 2031 |
| D09-V-004 | P2, Partly | Fixed | `D09-IMPORT/report` opens `D15-ORG-AGENTS/imported-first` (I) (390_light_en, 320_light_ru, 1280_dark_en): "5 service agents, 2 of them imported", Tally and Pilot with "No role yet", Test, and "Back to the import report". `report-complete` opens `imported` (320_light_lv), 6 agents. Only the inventory title of `imported` still says "in Live" |
| D13-T-014 | P2, Partly | Partly | `D13-REVOCATION/overdue` still opens the general form `D14-APPEAL/compose` (I), which starts with "Choose one". P2 stays |
| D14-T-015 | P3, Partly | Partly | `D14-APPEAL/late-in-review` has no withdrawal (I), though `late-submitted` and `in-review` have one. The same holds for `registration-in-review` and `independent` (I) |
| N-018 | P2, Partly | Nothing to do | `owner.md`: left out on purpose |
| D14-T-003 | P1, not judged | Not judged | The other side is `D14-DIRECTORY`, not mine |
| P3: "What you entered is kept" | P3 | Fixed | `D15-ISSUERS/suspend-not-sent`, `D14-PACKET/stop-not-sent` |
| P3: "Send it again" against "Next", "Import the sample" | P3 | Fixed | `D16-WIZARD/goal-not-sent`, `D16-SIMULATION/import-not-sent`: the button is "Send it again" |
| P3: `hotel-withdrawn` opens the state of 12:01 | P3 | Fixed | It opens `D13-REVOCATION/conflict` (I), the page the appeal started from |
| P3: the file name breaks | P3 | Fixed | `D14-APPEAL/submitted/320_light_en`: `requests-22-dec.json`, whole |
| P3: packet "as of 14:13" with an acknowledgment of 14:15 | P3 | Partly | `D08-PRINT/dispute-packet/A4_en`: now "Charge read 29 Dec 2026, 14:13". `D14-PACKET/exported/320_light_en` still says "Freshness: As of 29 Dec 2026, 14:13 EET" |

#### New findings

| ID | P | Screen and state | Frame and exact words | Effect | Fix |
|---|---|---|---|---|---|
| D16-X-001 | P1 | `D16-PROFILES/downgrade`, `downgraded`, `downgrade-withdrawn` against `D11-SIGNIN/reconnect`, `D13-ACTIVITY/moved`, `D15-MIGRATION/completed` | `downgrade`: "version 3 now ... since the change of issuer, 29 Dec 2026, 14:24", "Order up to 50.00 EUR: Cannot be used while L3 is off". `downgraded`, 14:32: "Not usable while L3 is off". `downgrade-withdrawn`, 14:34: "Back to the profiles" opens (I) `right-given`: "Order up to 50.00 EUR: Granted", "connection version 2". `reconnect`, from 14:24: "Order in the shop: Not in force. It needs a new decision of yours." | Two answers to "may Atlas order at the forum after the move". The site is told the right exists and only waits for L3; the owner is told it is not in force. The withdrawal at 14:34 leads to a page from before 14:24 that says "Granted" | In `downgrade` and `downgraded`: "Order up to 50.00 EUR: not in force since the change of issuer; it needs a new decision of the owner". Send `downgrade-withdrawn` to a profiles page with version 3 and that same line. Or place the downgrade before the move and number the versions so |
| D14-X-001 | P2 | `D14-APPEAL/withdraw-not-sent` (390_light_lv), `late-`, `hotel-`, `registration-` (320_light_ru), `evidence-withdraw-not-sent` (also 1920_light_ru) | "Until this is known, count on the case being open", then the rows "The case: Is closed without a decision", "the mark “disputed” goes", "The file asked for: No longer needed". The only button is "Send it again" | The rows are the list of the question before it, printed as facts. Who reads the rows learns that the case is closed and that no file is owed, which is not known. Nothing leads to the case itself | Put the rows under "If it arrived", as the other new pages do, and add "Open the case" |
| D14-X-002 | P2 | `D14-APPEAL/reply-not-sent` (also 320_light_lv) | Above the message: "The reviewer asks for one file", "State: Waits for you", "Next step: Your reply", "Due 2 Jan 2027, 13:05 EET" | The head says that the reply is missing; the message under it says this is not known | Title "Did the reply arrive?"; state "Not known"; keep the date as "count on this term" |
| D16-X-002 | P2 | `D16-PROFILES/upgrade-not-sent` | "Extend L1 to L4", "L2 Access: Will be added" (L3, L4 too), "Connection: version 1 now, version 2 after this step", "New right: Not asked yet" | The page shows the old state as the present one. If the request arrived, L2 to L4 are on and the version is 2. `downgrade-not-sent` does this right | A question as the title, and "If it arrived" and "If it did not", as on `downgrade-not-sent`; "as last known" beside the version |
| D14-X-003 | P2 | `D14-APPEAL/ask-withdrawn`, `ask-not-sent` against `reviewer-view` | `ask-withdrawn`, recorded 29 Dec 2026, 16:32: "The decision term does not move". "Open the case" opens (I) `reviewer-view`: "Applicant replied 30 Dec 2026, 09:20", "Decision due 7 Jan 2027, 13:05", "The hotel answered ... 30 Dec 2026, 10:05". `in-review` gives the unmoved term as 6 Jan | Right after the withdrawal the case shows a reply to that very request and the moved term. The request also starts from a page on which the reply is already there | A reviewer's page before the request: no reply, due 6 Jan 2027, 13:05. Start the request there and return there |

P3, one line each:

- `D14-APPEAL/*-withdraw-not-sent` in Russian and Latvian: two rows in a row carry one label, «Дело» and "Lieta".
- `D14-APPEAL/late-submitted`, `late-in-review`, `late-decided`: "The applicant wrote" to the applicant; the other appeals say "You wrote".
- `D15-MIGRATION/start-withdrawn`: "no service had decided" is the only branch drawn, while `start-not-sent` says "One that has decided keeps its decision".
- `D15-PRIVACY/export-withdrawn` opens `requests` (I), whose list has only the export of 12 Dec, not the withdrawn one.
- `D11-LINK/confirm-hotel` has no page for a missing answer (I), while `D11-LINK/confirm` has one.
- `D15-ORG-AGENTS/imported`: the inventory title says "in Live"; the page says Test.
- `D15-ISSUERS/add/320_light_en`: `https://id.hotellinden.example` breaks inside the word "example".

#### The new pages, by what they claim

| Pages | Result |
|---|---|
| `D14-POLICY` admit, refuse and their withdrawals | Hold. What was decided, the reason, "If it arrived"; the withdrawal says who is told and what stays ("A laptop already reserved stays reserved until Stores desk releases it") |
| `D14-APPEAL/independent-*` | Hold. "In both cases: The fact is counted and the denial stands" |
| `D14-APPEAL/ask-*` | The text holds; the way on does not: D14-X-003 |
| `D14-APPEAL/*-withdraw-not-sent`, `reply-not-sent` | D14-X-001, D14-X-002 |
| `D15-ORG-AGENTS` handover, refusal, reminder, confirmation | Hold. Each names the cautious reading ("count on Courier having no curator", "count on the right staying suspended") |
| `D15-ISSUERS` new key, local mode on and off | Hold. "Not known" stands for the present state, and the caution points the safe way each time |
| `D15-MIGRATION` start, finish | Hold, with one P3 |
| `D15-PRIVACY/export-*`, `D15-DIRECTORY-SYNC` map, sync | Hold |
| `D16-PROFILES` downgrade | `downgrade-not-sent` holds; the page after the withdrawal leads wrong: D16-X-001 |
| `D16-PROFILES` upgrade | `upgrade-withdrawn` holds; `upgrade-not-sent` does not: D16-X-002 |

#### Journeys, features, paths

I opened every step of these paths that lies in my groups. Steps in other groups belong to the other reviewers, except the few named above. J03, J04, J05, J08, R5 have no step here.

| | Result |
|---|---|
| J01, H1, R1 | Hold. Registered 3 Nov 14:11 without a right, one member after a second answer, sign-in 29 Dec 13:20, order right from 13:23, the block named with everything it closes |
| J02 | Holds. The upgrade gives no right; the owner gives orders up to 50.00 EUR at 13:23; order #1042, 22.50 EUR |
| J06, R4 | Hold. 13:23 the curator leaves, reading stays, drafts and booking are suspended, the handover widens nothing, and its missing answer now has its page |
| J07 | Holds. "Paid, ticket not known", result not known |
| J09, H6 | Hold in the steps here. Nothing copied, each right given again with its date, the two that were not are named, Linnet Air is the next decision |
| J10 | Holds. Read only, private issuer, one named cause of the failed check |
| R2 | Holds. An unknown issuer is refused, checked by name, trusted for one purpose; 2 of 3 moved |
| R3, H2 | Hold. Agent, account and service are named on both links |
| R6 | Holds for the applicant: filed, reply, accepted, counted again, the earlier denial kept, nobody decides an own case. The reviewer's side breaks at the withdrawn request: D14-X-003 |
| R7 | **Breaks** at L4 to L2: the order right after the change of issuer, D16-X-001. The steps before it hold |
| H3 | Holds |
| H4 | Holds. The way from `overdue` is still the empty general form: D13-T-014 |
| H5 | Holds, with the import step repaired: D09-V-004 |
| K01 | Holds where my groups touch it: an appeal never changes the count of confirmations |
| K02 | Holds. "No access has changed", version 6 keeps deciding; the rows I saw match 60, 15, 10 and 5 |
| K03 | Holds in `D15-ORG-AGENTS/orphaned`: granted, allowed and in effect apart. After the move it breaks in D16: D16-X-001 |
| K04 | Holds. Separate verdicts, nine statements, three named omissions; the print agrees |
| K05 | Holds. Test result, partnership and marketplace review are separate |

#### Not opened, and limits

- Opened: 139 of 464 states of my groups (D11 19 of 118, D14 50 of 146, D15 52 of 115, D16 18 of 85), among them all 39 added since `56ee847`; plus 10 states of D06, D09, D10, D12 and D13 and one print.
- Most frames were 390 or 320 light English. Of the new states I opened 9 more variants at 320 in Russian or Latvian, 768 dark Latvian, 768 light Russian, 1280 dark English and 1920 light Russian. I did not open every new state in a second variant.
- Not opened: all loading, error, offline, stale, partial, forbidden and reopen states, `D11-DEVICE`, `D11-EMBED`, `D16-SANDBOX`, most of `D14-MODERATION`, `D14-PACKET` and `D14-TRUST`, and the D11 pages for missing answers except `D11-SERVICE-ROLE/end-not-sent`. Of the D11 texts only six lines changed since the fifth reading.
- At my last look no folder was missing except 27 general states (empty, partial, stale, forbidden, reopen) of several screens. The inventory declares the five of them I looked up as not applicable.
- Frames were read in tiles, the 1280 ones without the left navigation, and long pages were cut at the bottom. I did not measure contrast, focus order or behaviour; no browser was used.

## Answers by group

Written by the models that changed the pages. An answer says what was changed in the source, not what a run showed.

### Round 7: D10, D12, D13

Nothing was built, typechecked, linted or rendered. Only text scans ran: brackets balanced in d10, d12, d13; `apply_inv.py` without `--write`: 0 problems, 0 dead ends; ids drawn in shared helpers compared with the patch by hand.

| ID | What was done | Files |
|---|---|---|
| D13-X-001 | `D13-ACTIVITY/moved-declined` opens `completed-declined`. The forum's stop has its own declined chain: confirm, not-sent, confirmed, ended, history. `scope-moved-declined`, `D13-CONNECTIONS/moved-declined` and `D10-PASSPORT/moved-declined` use it. Both forum chains now name the services that stay. | d13.ts, patch |
| D13-X-002 | Lists after the end at the forum for both branches, as the button "Back to connections" of `ended-forum-moved` and `ended-forum-declined`. The path of the pages after the move is set per page with `path`: needs request 1. | d13.ts, d10.ts, patch |
| D13-X-003 | One builder `lapsed`: the grant, its moment, confirmed or not. Five states. The hotel has no unconfirmed one, because `grant-ended-hotel` has no way to a list. `hotel-withdrawn` and `shop-order-withdrawn` open an unconfirmed withdrawal page instead. `D12-GRANT/expired` lost its link to `by-agent` and keeps the history; no list was made for that later date. | d13.ts, d12.ts, patch |
| D13-X-004 | Each list after an end opens the history of the service that ended (three new histories for hotel and shop). Row "To stop the next one: the same way, one service at a time". `scope-moved` says each service is stopped on its own. | d13.ts, patch |
| D12-X-001 | `D13-CONNECTIONS/withdrawal-open`: PactLatch gives no right, the forum has not confirmed. Event to `withdrawn-confirmed`. `no-rights` stays for denied, expired, withdrawn-confirmed. | d13.ts, patch |
| D10-X-001 | `pause-withdrawn` has "Check the state of Atlas" (action `check` replaces `back`), to the busy state `checking`, with events to `suspended` and `overview`. | d10.ts, patch |
| D12-X-002 | `decide-air` removed from both D15 states in the patch; text in request 2. | patch |
| P3 `no-rights` | The row on a later confirmation became "Still expected: nothing that could change this". Refusals in D12 now say that a confirmation changes nothing. | d13.ts, d12.ts |
| P3 `one-revoked` | Rights of the ended forum: None. | d13.ts |
| P3 `confirm-hotel-declined` | Singular in RU and LV when one service stays. | d13.ts |
| P3 `accept-withdrawn` | The path says "Offer of Atlas", plain text, on all five pages of the person who is offered Atlas. | d10.ts |
| P3 widths | Nothing in d13.ts sets a width on `scope-moved`; app.css not touched. | none |
| P3 pauses at single services | Left out on purpose, as decided. | none |
| D07-X-001 and the D16 text | `D13-ACTIVITY/profiles`: entry 29 Dec, 14:24 "Accepted the new issuer. Connection version 3. The order right was not given again."; row "The order right": "Not in force since the change of issuer. It needs a new decision of yours." EN, RU, LV. | d13.ts |

#### Requests

**1. Engine, required before the build.** d10.ts and d13.ts already set `path`; without the field the typecheck fails. The section link cannot be changed from a page today: `Screen.astro` always takes it from `SECTIONS`.

`src/app/spec.ts`, in `AppSpec` after `crumb?: string;`:

```ts
  // Where the path leads when not to the first state of the section and to the agent: another state, or false for plain text.
  path?: { section?: string | false; crumb?: string | false };
```

`src/app/View.astro`, after `const path = ...`:

```ts
const sectionTo = spec.path?.section === false ? undefined : spec.path?.section ? at(locale, spec.path.section) : section?.href;
const crumbTo = spec.crumb !== agent.name || spec.path?.crumb === false ? undefined : at(locale, spec.path?.crumb || 'D10-AGENT/overview');
```

and in the list: `{sectionTo ? <a href={sectionTo}>{section.text}</a> : section.text}` in place of `<a href={section.href}>{section.text}</a>`, and `{crumbTo ? <a href={crumbTo}>{spec.crumb}</a> : spec.crumb}` in place of the `spec.crumb === agent.name ? ... : spec.crumb` expression.

**2. d15.ts, in the same commit as the patch** (the build stops on `decide-air` otherwise):

- Delete the line `const decideAir = ...`.
- In `acts` of `completed` and `completed-declined` delete `'decide-air': decideAir, ` and make `connections` `kind: 'primary'`.
- In `open`, the row of `SERVICES.air.name`: `x('Not given again. Atlas asks you when it needs this right.', 'Снова не выдано. Atlas спросит вас, когда ему понадобится это право.', 'Nav piešķirts vēlreiz. Atlas jautās jums, kad šīs tiesības būs vajadzīgas.')`

#### New states (20)

- D10-AGENT: `checking`
- D13-CONNECTIONS: `withdrawal-open`, `withdrawal-open-orders`, `withdrawal-open-hotel`, `orders-ended`, `orders-ended-confirmed`, `hotel-grant-ended-confirmed`, `shop-grant-ended`, `shop-grant-ended-confirmed`, `moved-forum-ended`, `moved-declined-forum-ended`
- D13-ACTIVITY: `moved-declined`, `ended-forum-declined`, `ended-hotel-moved`, `ended-hotel-declined`, `ended-shop-moved`
- D13-REVOKE: `confirm-forum-declined`, `not-sent-forum-declined`, `confirmed-forum-declined`, `ended-forum-declined`

#### Invented facts

None new in time, sum or id. The new pages reuse the moments and records of `MOVED` and `ALONE`, and the acceptances of D15 (hotel 29 Dec 14:27, shop 30 Dec 09:07).

#### Risks

- `profiles` now reads version 3 at 14:24 and version 4 at 14:32 (limited to L2). `D13-CONNECTIONS/moved` and `D13-ACTIVITY/moved` still show version 3 active on 30 Dec. A reader may call that two answers; which one holds is a story decision.
- `D12-CONSENT/extension-withdrawn`, `version-withdrawn` and `grant-withdrawn` still open `by-site`, which has no row for an open withdrawal. They were not in the finding.
- RU and LV texts were not read by a native speaker.

### Round 7, D11, D14, D15 and D16

Nothing was built, typechecked, linted or rendered. Checked by text scans (brackets, three languages per text, label lengths; ids against the inventory for D14 and D15 by script, for the changed states of D11 and D16 by eye) and by `apply_inv.py` without `--write`: 0 problems, 0 dead ends.
Files: d11, d14, d15, d16 = design/preview/src/app/copy/*.ts, inv = inv/r7-d11-d14-d16.json.

| ID | What was done | Files |
|---|---|---|
| D16-X-001 | `downgrade` and `downgraded`: the order right is "Not in force since the change of issuer. It needs a new decision of the owner." New `issuer-changed`: version 3, all profiles on, the same line, reading and drafts given again. `downgrade-withdrawn` and "Keep L4" lead there; `right-given` reaches it by the event "The agent changes its issuer". `downgrade-not-sent` says "an agent with the right can still order". Other states of D16-PROFILES stand before 14:24. One page of R7 still contradicts this: request 1 | d16, inv |
| D16-X-002 | `upgrade-not-sent` is a question with "If it arrived" and "If it did not", version 1 as last known, no right in either case | d16 |
| D14-X-001 | One helper for all: the rows stand under the heading "If the withdrawal arrived", the lead names the open case, "Open the case" leads to it. The row with the case number is gone, and with it the doubled label | d14, inv |
| D14-X-002 | `reply-not-sent`: "Did the reply arrive?", reply not known, "Count on this term: 2 Jan 2027, 13:05", both branches, the same form | d14 |
| D14-X-003 | New `reviewer-first`: nothing asked for now, the hotel has not answered, decision due 6 Jan 2027, 13:05. The queue (all three states) opens it, the request starts there, and its cancel and its withdrawal return there; a missing answer returns there through the withdrawal. `reviewer-view` (after the reply) has only accept and reject | d14, inv |
| D14-T-015 | `late-in-review`, `registration-in-review` and `independent` can be withdrawn. The existing confirm pages were not true there (state "Received", another case number, a time before the review), so each has its own | d14, inv |
| D14-PACKET, Freshness | "Charge read 29 Dec 2026, 14:13" on every state that shows that reading, in the words of the print. The correction (read again 16:40) and the ticket packet keep their own times | d14 |
| D13-T-014 | Not changed. `compose` names the case in its first list as "Paper Lantern: a late end", but the visitor has to choose it | - |
| P3 "You wrote" | In all three pages of the late confirmation; `late-in-review` says "neither you nor Paper Lantern" | d14 |
| P3 start-withdrawn | A service that had already decided keeps its decision; grants stay except at a service that had accepted. The row "Issuer" is gone: it was true only if nobody had decided | d15 |
| P3 export-withdrawn | Leads to the new `requests-withdrawn`, which lists it | d15, inv |
| P3 confirm-hotel | New `hotel-not-sent` and `hotel-withdrawn` | d11, inv |
| P3 ISSUERS/add | The issuer is written `id.hotellinden.example`, as everywhere else on that screen; at 22 characters the engine draws it as a one-line field. `checked` shows the same name. The address of the metadata is longer and still wraps. Not seen at 320 | d15 |

#### Requests

1. `d13.ts`, D13-ACTIVITY/profiles: the row "The order right: Given, not usable while L3 is off" must say "Not in force since the change of issuer. It needs a new decision of yours." The history lacks 29 Dec 2026, 14:24: "Accepted the new issuer. Connection version 3. The order right was not given again."
2. `inventory.json`, title of D15-ORG-AGENTS/imported: "The agents after an import: three new records in Test with no role, each waits for the proof of its key".
3. `inventory.json`, title of D14-APPEAL/reviewer-view: "The reviewer, who is neither party, reads the disputed fact, the reply of the applicant and the answer of the service, and accepts or rejects; the applicant is shown to the reviewer only".
4. `d06a.ts` and inventory, D06-REVOCATIONS/appeal-linked: `open` leads the operator to `D14-APPEAL/late-in-review`, which is the applicant's own page and now says "You wrote" and offers the withdrawal. Remove `open`: the row there already gives the number, the state and the time of filing. The registry does not require the step, and the path of H4 needs only the states.

#### New states (13), page files needed

- D11-LINK: hotel-not-sent, hotel-withdrawn
- D14-APPEAL: reviewer-first, late-review-withdraw-confirm, late-review-withdraw-not-sent, late-review-withdrawn, registration-review-withdraw-confirm, registration-review-withdraw-not-sent, registration-review-withdrawn, independent-withdraw-confirm, independent-withdraw-not-sent
- D15-PRIVACY: requests-withdrawn
- D16-PROFILES: issuer-changed

#### Facts invented or changed

- Withdrawals: late appeal in review 30 Dec 13:10, refused registration at the forum 30 Dec 12:50, link at the hotel 12 Dec 14:08.
- The withdrawn export was asked for at 14:18 and withdrawn at 14:20 (was 14:23), so that the export asked for at 14:21 is a later one. It has no number, because no answer came.
- When an appeal in review is withdrawn, the reviewer is told and the review stops.

#### Open and risks

- `right-given` and `upgraded` keep "Limit to L2", which opens the page of version 3, after the change of issuer.
- `upgrade-not-sent` no longer shows the form, so the chosen profiles cannot be changed there.
- Bodies of four states were moved into functions (`lateInReview`, `registrationInReview`, `secondFiled`, `lateWithdrawn`), and the form of `upgrade` back into its state; no type check was run.

### The site and D01 to D09, answered by the integrator

Nothing was built or rendered here. Checked by the next CI run.

| ID | What was done | Files |
|---|---|---|
| D01-X-001 | "The airline accepted the request" opens RESULT/revoked-accepted. The registry requires the link to pending-verification: it stays as the event "Other branch: not revoked" | d01b.ts, inventory |
| D01-X-002 | Both outcomes open a history of their own, with the entries of 14:13, 14:14 and 14:20. The receipt stays "Not issued yet": it is issued after the page | d01b.ts, inventory |
| D01-X-003 | Left: the three pages that lead to the question hold the same facts as the page it returns to | none |
| D04-X-001 | Step 2 leads to "Register an agent" (D09-AGENTS/first-run), not to the quickstart | d04.ts, inventory |
| D05-X-001 | Alex Morgan was a member before 29 Dec: six members on every list, three from the directory | d05c.ts |
| D06-X-001 | The sentence that contradicted itself says "never acknowledged". "Undelivered receipts" stays: it is the name of the queue, and the page says what it means | d06b.ts |
| D07-X-002 | A stored word inside a sentence has no capital | d07op.ts |
| Run 53132297864, gate 44d | The rows of the home page without scripts are closer | site/site.css |
| Run 53132297864, gates 49a and 39b | "Back to the step" in place of a label of two lines | d01a.ts |
| site-N-009, N-013, N-015, N-030, N-049, A-013, A-100, Q-012, Q-015, N-053, N-066 | Left as they are: taste, or already in the list for the owner | none |

New states: D01-HISTORY/revoked-booked, D01-HISTORY/revoked-not-booked.

Also by the integrator, from the requests: a page may name where its path line leads (`path` in app/spec.ts and View.astro); "Decide on Linnet Air again" is a statement now (d15.ts); the limited profile is dated 31 December, after the move, so that version 4 follows version 3 on every page (d16.ts, d07life.ts, d13.ts); the operator's page of a linked appeal no longer opens the applicant's page (d06a.ts).
