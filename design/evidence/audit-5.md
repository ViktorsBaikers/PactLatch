# Design audit, repeated: the fifth reading

31 December 2026 and 1 January 2027. Three AI models in fresh contexts, each given its groups, `DESIGN.md`, `PRODUCT.md`, the rules, the fourth audit of its groups and the frames, not the answers written by those who changed the pages. They did not draw the design. This is not a review by a person. No person has read this record.

Subject: commit `56ee847`, CI run [52988527187](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52988527187). IDs here begin with the group and `W`. This reading confirms the answers to the fourth audit: its P0 and all its P1 are fixed. New: no P0, 3 P1, 16 P2; the P3 are listed by group. The reading is a sample: how many frames were opened, and what was not, stands at the end of each part.

The three P1: a service agent issued a laptop while its right to issue was shown as suspended (D07-W-001); pages disagreed on what Atlas may do after the move to another issuer (D15-W-001); a page after a stop led to one that still showed the access as active (D13-W-001).

## Findings by group

<a id="site-d01-d04-d08-d09"></a>

### Fifth audit: public site (D02, D03, D14-DIRECTORY, D16-AGENT-LOGIN), D01, D04, D09, D08

Run 52988527187, commit 56ee847. Frames are named `screen/state/variant`.

**Verdict.** The three P1 of the fourth audit in these groups are fixed, and I found no P0 and no new P1. Four P2 are new (three on D01, one on the documentation index), and two earlier P2 are only partly answered (the first run of a new organization; where the import report leads).

I am not a native reader of Russian or Latvian: I judged facts, sums, times and line breaks there, not style.

#### 1. Earlier findings

##### Public site (audit4/site.md)

| ID | Verdict | What the frame shows | Frame |
|---|---|---|---|
| D02-V-001 (P1) | Fixed | Labels stand above their values, nothing overlaps | D16-AGENT-LOGIN/unknown-rest/320_light_ru, D03-API/errors/320_light_ru, overview/320_light_en, schema/320_light_ru, D03-COMPATIBILITY/matrix/320_light_lv, D02-RELEASES/detail/320_light_lv, D02-SUBPROCESSORS/list/320_light_en, D03-BENCHMARKS/raw/320_light_lv and six more |
| D16-V-001 (P1) | Fixed | "Publish: not proven yet", "Refund: not proven yet"; levels as in the registry | D16-AGENT-LOGIN/unknown-rest/320_light_ru |
| D14-V-001 | Fixed | The seal stands on search, card, none and no-match | D14-DIRECTORY, 1280 light and dark, 1920_light_ru |
| D14-V-002 (P3) | Fixed | The dates agree | D14-DIRECTORY/card/1920_light_ru |
| D03-V-001, site-N-020 | Fixed | The catalog follows the lead, the legend comes after it | D03-INTEGRATIONS/all/1280 EN, filtered/390_light_en |
| D03-V-002 | Fixed | 201 names the grant and the decision, 202 says to look up `operation_id`, 422 the guarantee | D03-API/endpoint/390_light_en, errors/320_light_ru |
| D03-V-003 | Fixed | "Allowed: Read threads. Writing: Needs level 3" | D03-DOCS/article/390_light_en |
| D03-V-004 | Fixed | "Nothing can be installed today: no file is published" | D03-INTEGRATION/install/390_light_en, D02-SELFHOST/default/320_light_lv |
| D03-V-005 (P3) | Partly | The four entries exist. Three of them leave the documentation for pages behind a sign-in: D03-W-001 | D03-DOCS/index/320_light_en, 1280_light_en |
| D03-V-006 (P3), D03-T-011 | Fixed | «Не как согласовано» breaks between words | D03-VERIFY/packet-dispute/1920_light_ru |
| D03-V-007 (P3) | Fixed for install | The install page has its card. The benchmark report is still a plain work page, which the finding allowed | D03-INTEGRATION/install, D03-BENCHMARKS/report/390_light_lv |
| D02-V-002 (P3) | Fixed | The name breaks after the slash | D02-COMMUNITY/default/320_light_lv |
| D02-V-003 (P3) | Fixed | "Compare it with the downloaded file" | D02-RELEASES/detail/320_light_lv |
| D02-V-004 (P3) | Known, fixed in the working tree | Not judged, as the brief says | D02-HOME/what-the-site-sees, no-script |
| D02-V-005 (P3) | Fixed | "Did not load"; email late since 13:58 in both states | D02-STATUS/partial/320_light_en, degraded/390_dark_ru, incident/320_light_lv |
| D02-V-006 (P3) | Fixed | "Not open: its address is not verified" | D02-SUPPORT/unverified-contact/390_light_en |
| D03-T-003 (P1) | Fixed | Cards, registry and agent sign-in tell one story | D16-AGENT-LOGIN/unknown-rest, D03-INTEGRATION/verified-local/320_light_lv |
| D03-T-008 | Fixed | Each row has its level; the account model is on the detail page | D03-COMPATIBILITY/matrix/320_light_lv, detail/320_light_en |
| D02-T-007, site-N-024 | Fixed | The directory has its object. What is left was P3 and allowed | D14-DIRECTORY/search |
| site-N-009 | Partly | "Verify the receipt" still opens an empty verifier, by the inventory. The page names `rcp-demo-0002`, the verifier does not. P3 | D03-QUICKSTART/result/390_light_en |
| A-008 (P1) | Fixed as a record | 328 states now carry `focus`, among them D02-SHELL/menu-open (heading) and search-open (first field). The frame of search shows the focus in the field. The behaviour itself cannot be seen in frames | inventory; D02-SHELL/search-open/390_light_en |
| A-009 (P1) | Open | «Человеком: Пока ничего». Honest, and still work for a person, not for the page | D02-ACCESSIBILITY/statement/320_light_ru |
| A-015 | Fixed | The verifier loads in its full shape | D03-VERIFY/loading/1280_dark_en |

##### D01 (audit4/d01.md)

| ID | Verdict | What the frame shows | Frame |
|---|---|---|---|
| D01-V-001 (P1) | Fixed | Two people, 14:12 and 14:16, sent only after the second, read 14:17, acknowledged 14:18 | D01-RESULT/queued-second/320_light_en, second-match/1280_dark_en, D01-RECEIPT/two-person/320_light_lv |
| D01-V-002 | Fixed | The ticket has its row in every result and receipt that needs it | D01-RESULT/recovered, found-late, new-offer-match/390_dark_ru, D01-HISTORY/live/390_light_lv |
| D01-V-003 | Fixed | The guidebook of 14:05 is in the home, the history, the activity and the last observation | D04-HOME/default/390_light_en, D13-ACTIVITY/timeline/390_light_en, D13-REVOCATION/unreachable/390_light_en |
| D01-V-004 | Partly | Title and text say "never acknowledged"; the strip and the section still say "Not delivered". P3 now: D01-W-004 | D01-RECEIPT/dead-letter/320_light_en |
| D01-V-005 | Fixed | One done, two in review, 18.50 EUR charged | D01-GROUP/independent-mixed/320_light_en |
| D01-V-006 | Fixed | Acknowledged 14:09 | D01-RECEIPT/hotel |
| D01-V-007 | Fixed | "closed, nothing was sent" | D01-APPROVE/new-revision and expired |
| D01-V-008, V-010 to V-014 | Fixed | As asked | D01-RESULT, D01-GROUP/pending-items/320_light_ru, flows F-15 and F-16 |
| D01-V-009 | Fixed, with a new fault | Both ways back exist; from an expired offer they are wrong: D01-W-001 | D01-REQUEST-NEW/confirm/320_light_en |
| D01-T-012 | Fixed | The four outcomes open their own history | D01-HISTORY/card-changed/390_dark_ru, post-published/320_light_lv, shop-new/390_light_en, new-offer/390_light_lv |
| A-015 | Fixed | The result loads with its axes and rows | D01-RESULT/loading/1280 EN |
| Q-010 | Fixed | "Unchanged" with the value under "Now" | D01-DIFF/all-changed/1920_light_ru, fee-changed/1280 EN |
| Q-018, Q-019 | Fixed | The notice takes the full width; "14:40 EET." stays together | D01-HISTORY/live/1280, timeline/320_light_ru |
| N-013 | Partly | Each section of a receipt repeats the mark of the strip. P3 | D01-RECEIPT/dead-letter/320_light_en, masked/320_light_ru |
| A-005, A-006, A-009, A-017 | Not judged | Not visible in frames | none |

##### D04 and D09 (audit4/d04-d09.md)

| ID | Verdict | What the frame shows | Frame |
|---|---|---|---|
| D09-V-001, N-009 | Fixed | 1.9 and Laptop on every page of 3 Nov | D09-NEW/created/390_light_en, D10-AGENT/no-access/320_light_en, D09-AGENTS/no-connections/320_light_en |
| D09-V-002 | Fixed | Revoked 12:00, forum 12:01, code 12:02 | D09-RECOVERY/pending |
| D09-V-003 | Fixed | "Already sent" is on every page of the lost keys | D10-INSTANCES/keys-lost, keys-restored (LV), keys-unconfirmed (RU) |
| D09-V-004 | Partly | The sentence is now "A new record is in the list at once and cannot act until its key is proved", and report-complete, the list after it and every record say Test. But "Open service agents" on the first report (2 created, 1 failed) leads by the inventory to D15-ORG-AGENTS/list: "Three agents work for Fernhill Labs", Courier, Ledger and Scout, without the new Tally and Pilot. P2 stays for that step: lead it to a list with the two records. The inventory title of `imported` still says "in Live" | D09-IMPORT/report/320_light_en and 320_light_ru, report-complete/320_light_en, D15-ORG-AGENTS/list and imported/320_light_en, 320_light_ru |
| D04-V-001 | Partly | The page names three ways and says that the first run opens here when the service answers. By the inventory it leads only to D03-INTEGRATIONS/all, D03-DOCS/index and the personal home; no event leads to step 2. P2 stays | D04-ONBOARD/new-organization/320_light_en, 390_light_lv |
| D04-V-002 | Fixed | Stores desk is the service of the run and is in the list | D04-ONBOARD/trial/390_dark_ru, D05-SERVICES/list |
| D04-V-003 (P3) | Fixed | The decision is the filled button | D04-SHELL/session-expiring/320_light_ru |
| D04-V-004 (P3) | Fixed | A row without a link says where its receipt is | D04-HISTORY/list |
| D04-V-005 (P3) | Fixed | The operations are links again, the five grants are back | D04-HOME/reopen/390_light_lv |
| D04-T-024 (P3) | Fixed | Date and the reason why the inviter is not named | D04-INVITE/expired, revoked |
| D04-T-023 (P3) | Not judged | The finding was about an email I cannot match to a frame | none |
| N-027 (P3) | Fixed | The menu ends above the title | D04-SHELL/org-menu/1280_light_en |

##### D08 (audit4/d08.md)

| ID | Verdict | What the frame shows | Frame |
|---|---|---|---|
| D08-V-001 | Fixed | Laptop, 1.9, 3 Nov 2026, 13:45, decide by 14:15, `K7QF-2M9X` | D08-EMAIL-IDENTITY/confirm-ownership/html_320_light_ru, text_600_en, D08-AGENT-IDENTITY/needs-owner/en |
| D08-V-002 | Fixed | "To noor@haddad.example", "Decide by 5 Jan 2027, 13:23 EET" in the rows and in the footer, in HTML and in plain text, as on the pages of the transfer | D08-EMAIL-IDENTITY/transfer-request/html_600_dark_en, text_600_en, html_320_light_ru, html_320_light_lv, D10-TRANSFER/start and incoming/320_light_en |
| D08-V-003 | Fixed | First sent 14:14 in all three, last attempt 30 Dec 14:14 | D08-EMAIL-RESULT/ack-pending/html_600_light_en, D08-EMAIL-OPS/ack-age/html_320_light_lv, dead-letter/html_600_light_en |
| D08-V-004 (P3) | Fixed | Booking, charge and ticket not read, in the message and on paper | D08-AGENT-MSG/unknown/en, D08-PRINT/unknown/Letter_en |
| D08-V-005 (P3) | Fixed | "None was acknowledged" in the line and the text. The label is part of D01-W-004 | D08-EMAIL-OPS/dead-letter/html_600_light_en |
| D08-V-006 (P3) | Fixed | "Guidebook ordered", 14:05, 8 of 8 | D08-INBOX/all/320_light_en |
| D08-N-010 | Fixed | Two sheets for a receipt, three for the packet, each well filled | D08-PRINT/extremes/Letter_en, masked/A4_ru, effect/Letter_en, unknown/A4_ru, dispute-packet/A4_en |
| D08-N-021 | Fixed | Values under their labels, a Latvian date on one line | D08-INBOX/unread/320_light_lv |
| D08-N-028 | Fixed | White paper | the five prints above |
| Q-015 | Partly | Results, grants and reminders of a delay put facts first; policy and revocation still open with text. P3, taste | D08-EMAIL-ADMIN/policy-published/html_600_light_en |
| Q-037 | Fixed | The line about a mail program and the tabs are gone | D08-EMAIL-IDENTITY/not-delivered/html_600_light_en |

#### 2. New findings

##### P2

**D01-W-001 · P2 · D01-REQUEST-NEW/confirm**, frame 320_light_en. Words: "Back to revision 2 · Nothing is sent. The offer of 206.00 EUR stays open until its deadline."
By the inventory the page is also reached from D01-APPROVE/expired, D01-RESULT/expired, D01-RESULT/expired-approved and D07-EXT-CARRIER/fare-expired. There the offer ended at 14:40. The sentence is then untrue, and the button opens D01-APPROVE/new-revision with "Approve 206.00 EUR" and "30 minutes left". There is no way back to the page the person came from.
Effect: a person is told that a closed price is still open and is offered to approve it (F-16).
Fix: a second state for the expired path, with one "Back" to the expired page and "The offer of 206.00 EUR ended at 14:40 EET".

**D01-W-002 · P2 · D01-RESULT/revoked-accepted**, frames 320_light_en, 320_light_ru. Words: "Accepted before you revoked", «Принято до вашего отзыва». The text below: "As of 14:14 EET Linnet Air has accepted the request that left before you revoked." The grant was revoked at 14:13.
The page knows when the request left (14:12) and that it was accepted by 14:14. It does not know that the acceptance came before 14:13.
Effect: the title states an order of events that nobody observed, on the page where it matters most.
Fix: "Sent before you revoked, now accepted", and the same in RU and LV.

**D01-W-003 · P2 · D01-RESULT/revoked-accepted and D01-HISTORY/revoked-after-send**, frames 320_light_en, 390_light_en. "Read the status again" leads to the same state. "Open the history" opens a history whose lead is "Its outcome is not known yet", with no entry of the acceptance, and "Back to the result" there returns to revoked-after-send, the earlier state. The page says "206.00 EUR stays reserved until the outcome is established", and no event leads to such an outcome.
Effect: the branch "revoked after sending" ends in a loop with money reserved, and the history takes the person back in time (F-04).
Fix: the events "The records were read: booked" and "no booking" to an outcome, one history entry at 14:14, and a way back to the state the person came from.

**D03-W-001 · P2 · D03-DOCS/index**, frames 320_light_en, 1280_light_en. "Revocation: Confirmed by each service", "Policy simulation: Try a policy, change nothing", "Effective rights: What was granted, what holds" lead to D13-REVOCATION/summary-1-of-3, D05-POLICY-SIM/result and D12-GRANT/diverged. The index is for the role `visitor`; those screens need `connections.read` or `policies.edit`.
Effect: a visitor who wants to read how revocation works meets a sign-in, or somebody's own revocation. K01 is still explained nowhere on the public site.
Fix: three short articles in D03-DOCS that end with the link to the screen. "Dispute packet" is right: the verifier is public.

##### P3

- D01-W-004 · D01-RECEIPT/dead-letter/320_light_en, D08-EMAIL-OPS/dead-letter/html_600_light_en: "Not delivered" as the mark, "never acknowledged" as the text. One wording: "Not acknowledged".
- D01-W-005 · D01-APPROVE/recorded-second/320_light_en: the page of the second approver has no action at all, and says "Linnet Air is asked to book the seat once" while D01-RESULT/queued-second says for the same 14:16 that nothing was sent yet. Add "Go to Home" and "will be asked".
- D01-W-006 · D01-RECEIPT/masked/320_light_ru, D08-PRINT/masked/A4_ru: "Who decided: withheld", and two rows below «5, после 4: ваше одобрение». A copy made for others should say "the approval of revision 2".
- D03-W-002 · D03-INTEGRATION/partial-operations/320_light_ru: the head of the card breaks as «Расширени / е 2.1.0».
- D02-W-001 · D02-PLAYGROUND/publication/320_light_en, publication-visibility-changed/390_dark_ru: an empty strip between two rules above "Charged".

#### 3. Journeys

| Journey | Through my groups | Result |
|---|---|---|
| J01, R1, H1 | D02-HOME/two-paths, D09-AGENTS/first-run, D09-NEW/owner-scope, instance-proof, created, D10-AGENT/no-access, D11-CONNECT/discovered, D11-REGISTER/review, registered, D11-SIGNIN/repeat, D07-WP-AGENTS/member, blocked, D13-CONNECTIONS/site-blocked | Holds: Laptop, 1.9, 3 Nov, read 14:02, registered 14:11, one member-42, blocked 29 Dec 14:10 in both places. The passport of the forum shows today (2.1, order right), not 3 Nov; accepted |
| J02 | D01-APPROVE/shop-order, recorded-shop, D01-RESULT/shop-match, D01-RECEIPT/shop, D13-ACTIVITY/basis-order | Holds: `op_2d7e4b9a`, 22.50 EUR, 14:12, 14:13, 14:15, 27.50 left |
| J03, H2 | D12-CONSENT/hotel-limits, D12-GRANT/hotel-limits, D01-APPROVE/changed-nonprice, recorded-hotel, D01-GROUP/reopen, D08-EMAIL-RESULT/partial, hotel-committed, D13-ACTIVITY/basis-hotel, D11-LINK/handoff-hotel, confirm-hotel | Holds: `op_6j3t9p2v`, 299.00 EUR, 14:08 and 14:09, decision of its own, 317.50 EUR for two |
| J04, R5 | D01-RESULT/indeterminate, D06-OPERATION/indeterminate, D06-RECONCILE/match, D06-REDELIVER/acknowledged, D08-EMAIL-RESULT/recovered | Holds: sent once 14:12, read 14:20, receipt 14:21, acknowledged 14:25, `LA7QK2` |
| J05, R3, H4 | D13-CONNECTIONS/by-agent, D13-REVOKE/preview, confirmed, D13-REVOCATION/summary-1-of-3, overdue, unreachable, D12-GRANT/revoked-stored-only, D06-REVOCATIONS/overdue, recovered, D08-EMAIL-IDENTITY/revocation-progress, revocation-complete, D08-CLI-REVOKE/one-of-three | Holds: 12:00, 12:01, 12:06, 12:14, overdue since 12:00:30, 9 operations |
| J07 | D01-RESULT/pending-verification, D08-EMAIL-RESULT/ticket-pending, committed | Holds: booking and charge 14:13, ticket 14:14 |
| J08, R4 | D05-TEST/last-unit, D06-QUEUE/investigating, D06-RECOVERY/reconciling, reconciled, D01-RESULT/sold-out, D08-EMAIL-RESULT/sold-out | Holds: `op_8e2f5a7c`, 199.00 EUR, 13:25, acknowledged 13:26 |
| J10, H3 | D03-QUICKSTART/l1-forum, D16-WIZARD/done, D05-TEST/passed-ack, D06-OPERATION/investigating | Holds at these steps |
| H5 | D09-IMPORT/preview, retrying, D15-ORG-AGENTS/imported | Holds except for one step. Test everywhere, Mara Lind as curator, Courier skipped as existing and then shown with its grant in Test, the refusal of 14:05 after the offer of 14:02. **Breaks** from the first report to the list, which lacks the two created records: D09-V-004. Local mode is described and off, so its step stays hypothetical. Also opened: D15-ISSUERS/local-mode, D09-IMPORT/upload, report, report-complete, D12-GRANT/project-scope, D05-ROLES/same-decision, D13-CONNECTIONS/by-site, D15-ORG-AGENTS/list, handover |
| R2, J09 | D10-PASSPORT/recipient-forum, D13-ACTIVITY/moved | Only these two steps opened; they agree |
| R6 | D03-VERIFY/packet-dispute, D08-PRINT/dispute-packet | Holds: `pkt_6r1y4b`, `dsp_3c8w5x`, 213.00 against 206.00 EUR, 15:30 EET |
| J06, R7, H6 | none of my groups in the steps I checked | Not judged |
| Two-person approval | D01-APPROVE/recorded-second, D01-RESULT/queued-second, second-match, D01-RECEIPT/two-person, D01-HISTORY/second-given, two-person, D08-EMAIL-DECISION/second-approver | Holds; see D01-W-005 |
| Revoked after sending (F-04) | D01-RESULT/revoked-after-send, revoked-accepted | **Breaks**: D01-W-002, D01-W-003 |
| Expired offer (F-16) | D01-APPROVE/expired, D01-REQUEST-NEW/confirm | **Breaks** at the way back: D01-W-001 |
| Transfer of an agent | D10-TRANSFER/start, incoming, email | Holds: offered 13:23, decide by 5 Jan 2027, 13:23 EET, `noor@haddad.example` on the pages and in the email; no access before both decisions; accepted 14:10, forum verified 14:11, 1 of 3 confirmed on both sides and on D10-AGENT/after-transfer; the basis is in the log. Refused, expired and withdrawn change nothing. The one button of accept-not-sent is D10-W-001 in `d10-d16.md`. Two notes, no finding: the request is the only email drawn, though the pages say that the other side "was told" of a refusal or a withdrawal; and by the inventory no action leads to D10-TRANSFER/incoming, since the shared link page goes on to D01-APPROVE/one-time |

| Rule | Result in my groups |
|---|---|
| K01 | Holds in the product: each site is counted only after its own check; the registration gives no access and says so. Not explained on the public site: D03-W-001 |
| K02 to K05 | Not judged one by one: I followed them only as far as the journeys above carry them, and saw no break there |

#### 4. States added since 293ce2e

All twelve in these groups were opened: D01-RESULT/queued-second, second-match, revoked-accepted; D01-RECEIPT/two-person; D01-HISTORY/second-given, two-person, new-offer, card-changed, post-published, shop-new; D04-DEVICES/end-not-sent, end-withdrawn. Apart from D01-W-002 and D01-W-003 they hold.

#### 5. What I did not open

- All 3,870 states are unpacked, so no folder was missing at the end. For D09-V-004, D08-V-002, H5 and the transfer I opened the named frames, mostly 320_light_en. Not opened there: D10-TRANSFER/loading, stale, forbidden, error, offline, reopen; the other states of D09-IMPORT (running, invalid, not-sent and the service states); transfer-request/html_600_light_en and text_320_ru.
- Most states of my groups that did not change since the fourth audit, and most variants of each state: one to three of eleven were opened.
- The full text of the group rules in HALLMARK.md: I read extracts only.
- Behaviour: focus, keyboard, links and transitions. Statements about where a button leads come from `design/inventory.json`, not from a click.
- The items the brief lists as known.
- No build, test, server or browser was run. The repository was not changed.

<a id="d05-d06-d07"></a>

### D05, D06, D07: fifth reading, run 52988527187 on `56ee847`

Frames: `run5/frames/{screen}/{state}/{variant}.png`. Short names of variants: EN = 1280_light_en, m = 390_light_en, mr = 390_dark_ru, ml = 390_light_lv, sr = 320_light_ru, sl = 320_light_lv, tl = 768_dark_lv, tr = 768_light_ru, xr = 1920_light_ru.

#### 1. Verdict

All 42 findings (V) of the fourth audit in these three groups are answered, and all 54 states added since `293ce2e` say only what is known. One P1 is new: at Fernhill Labs stores the service agent Ledger issues a laptop with a right that two other groups show as suspended; no P0 was found.

New findings: P0 0, P1 1, P2 4, P3 6.

#### 2. Earlier findings

##### D05

| ID | Verdict | Frame and what it shows |
|---|---|---|
| D05-V-001 (P1) | Fixed | `D05-MEMBERS/list` EN, tl, sr: Elin Sato and Priya Nair "Company directory", "The directory sets it by group", link "Deactivate in the directory"; the same on `role-changed/m`, `request-withdrawn/m` |
| D05-V-002 (P1) | Fixed | `D05-SERVICES/list/EN` "Three may write; Harbor Weather is read only"; `D05-ACTIONS/list/EN`; `D05-PRODUCTION/checklist` EN, m |
| D05-V-003 (P2) | Fixed | `D05-TEST/revoke-not-sent/EN`: sent 14:04, last known 14:04 |
| D05-V-004, V-005 (P2) | Fixed | `D05-AUDIT/list` EN, sl: 12:44, 13:00, 13:24, 13:30 and 13:41 are there; the row of 10:40 is gone |
| D05-V-006, T-006 | Fixed | `D05-CREDENTIALS/list/EN`: the note names which keys have the two actions and why one has none |
| D05-V-007 | Fixed | `D05-CONFIG-TRANSFER/secret-not-sent` EN, sr, tl; `secret-withdrawn` EN, mr |
| D05-V-008 | Fixed | `D05-SUBSCRIPTIONS/isolated/EN`: "Or after 24 hours at the latest" |
| D05-V-009 | Fixed | `D05-SUBSCRIPTIONS/list-added/EN`: `evt_4c8r2w` |
| D05-V-010 | Fixed | `D05-POLICY-PUBLISH/rollback-withdrawn/EN`: recorded 14:19. A rest is D05-W-002 |
| A-012 | Fixed | `D05-ROLES/matrix/EN`: the last row says where moderation, appeals and support cases are decided |
| A-014 | Fixed | `D05-SIGNING-KEYS/offline/EN`, `D05-CREDENTIALS/offline/EN`: "copy read on 29 Dec 2026, 14:10 EET" |
| A-015 | Fixed | `D05-SIGNING-KEYS/loading/EN`: the lines follow the strip and rows of the page |
| A-020 | Fixed | `D05-AUDIT/list/sl`; at 390 the long right breaks after the underscore (`D06-EXPORT/scope-limited/mr`) |
| A-023 | Partly | The named breaks are gone; D05-W-001 is new |
| A-100 | Partly | `D05-AUDIT/list`: page number and a list of periods, no typed range |
| Q-005, Q-028, N-035 | Fixed | `D05-AUDIT/reopen/EN`: the buttons keep their place |
| Q-006 | Fixed | `D05-MAP/errors/EN`: unknown and refused have different signs |
| Q-008 | Fixed | `D05-POLICY-SIM/ready/m`: "Version 7, a draft" on one line |
| Q-010 | Fixed | `D05-MANIFEST/compare/EN`: unchanged values carry "Both" |
| Q-012 | Partly | `D05-SERVICES/list/EN` gives the reason and the order; still one service opens and nothing can be sorted |
| N-049 (P3) | Open | "Demonstration data: every number here is made up" on most pages |
| N-053 (P3) | Open | `D05-WRITE/confirm/sr`: `services.enable_write`, `issue_equipment` in the body face |
| N-056 | Fixed | `D05-SUBSCRIPTIONS/test-new-ok/EN`, `retest-ok/EN`: own event numbers |
| N-066 | Partly | `D05-ROLES/matrix`: a filter by object; the list stays long at 320 |
| A-006, A-008, A-009, A-017, A-026, Q-020, Q-021 | Not judged | Not visible in a frame, or a matter for a native editor |

##### D06

| ID | Verdict | Frame and what it shows |
|---|---|---|
| D06-V-001 (P1) | Fixed | `D06-CONTROLS/paused/EN` (read 12:50), `D06-RECOVERY/feed-read/EN` "the pause ran 12:44 to 13:30 EET", `D06-ENVIRONMENT/incident/EN`, `D06-QUEUE/all/EN` |
| D06-V-002, T-002 (P1) | Fixed | `D06-MONITOR/cdc-gap/EN`, `source-down/EN`: Delivery "Needs attention", undelivered receipts 2, as on `alert/EN`, `ack-age/m`, `draining/m`. A rest is D06-W-002 |
| D06-V-003 (P1) | Fixed | `D06-DISPUTE/filing-withdrawn/EN`, `not-sent/EN`: "not known whether the question left"; `D06-INVESTIGATE/request-withdrawn/EN` |
| D06-V-004 (P2) | Fixed | `D06-QUEUE/all/EN`, `waiting-ack/EN`: `op_6j3t9p2v` is there |
| D06-V-005 (P2) | Fixed | All five acts have "No answer came" and a withdrawal: `D06-CONTROLS/resume-*` EN, sl; `D06-SUPPORT-ACCESS/revoke-*` ml, tr; `D06-CLOUD-ORG/suspend-*` mr, ml, xr; `D06-RETENTION/delete-*` m; `D06-ENVIRONMENT/switch-*` m, sr. A rest is D06-W-001 |
| D06-V-006, N-030 (P2) | Fixed | `D06-CLOUD-ORGS/list/EN`, `filtered/EN`: a row without a page gives the reason |
| D06-V-007 (P2) | Fixed | `D06-QUEUE/dead-letter` EN, sr |
| D06-V-008 to V-012 | Fixed | `D06-CLOUD-ORGS/created/EN`, `D06-COMPENSATE/request-withdrawn/EN`, "Review and send again", `D08-EMAIL-ADMIN/support-ended`, `D06-RECONCILE/unit-match/EN` |
| T-022, T-026 (P3) | Fixed | `D06-RECOVERY/runbook/EN` "the next one; its page is read after it"; the link of the region is a simulation link |
| A-015 | Fixed | `D06-RECONCILE/loading/m`, `D06-COMPENSATE/loading/sr` |
| A-020 | Partly | `D06-DISPUTE/filed/EN` still splits "req_LA- / 88213" |
| A-023 | Partly | The named breaks are gone; D06-W-002 is new |
| N-003 | Fixed | `D06-REVOCATIONS/overdue/tl`: nothing over the names |
| N-015 | Partly | `D06-MONITOR/partial/EN`, `D06-COST/partial/EN`: one stray "Did not load" remains |
| A-006, A-008, A-009, A-017 | Not judged | Not visible in a frame |

##### D07

| ID | Verdict | Frame and what it shows |
|---|---|---|
| D07-V-001, T-013 (P1) | Fixed | `D07-WHMCS-OP/renewed`: "Service period, stored now", invoice "Not paid yet", `op_3a6f8d2e`; `renewal-receipt/xr` says it does not state a payment; `payment-confirmed` 15:10, 15:11; `D07-WHMCS-LOG/entries-paid/m` |
| D07-V-002 (P1) | Fixed, one frame short | `D07-SHOPIFY-SETUP/oauth-granted` "4 scopes", `D07-SHOPIFY-OP/cancelled/m`, `refund-asked`, `refunded/m`. The page of the request itself, `oauth`, is not unpacked |
| D07-V-003 (P1) | Fixed | `D07-PRIVATE-AGENTS/list`, `member/m`: Ledger, curator Elin Sato, 28 Sep 2026; `D07-EXT-UNKNOWN/level`. The new name brings D07-W-001 |
| D07-V-004 (P2) | Fixed | `D07-WP-AGENTS/list/m` (6), `D07-PRESTA-AGENTS/list/m` (4), `D07-MAGENTO-AGENTS/list/mr` (5), `D07-JOOMLA-AGENTS/list-revoked/ml`, `D07-PRESTA-AGENTS/list-revoked/m`: own agents, numbers and times |
| D07-V-005 (P2) | Fixed | `D13-ACTIVITY/basis-order/EN`, `D01-RECEIPT/shop/m`, `D07-WOO-OP/committed/m`: 14:15 on all three |
| D07-V-006 (P2) | Fixed | `D11-SIGNIN/repeat/m` 13:20, `D07-WP-AGENTS/member/m` 13:20, `blocked/m` 14:10 |
| D07-V-007 (P2) | Fixed | `D07-WP-SETUP/check-ok/m` 13:18; `oauth-granted` "3 Dec 2026, 13:55 EET". The order holds; the fact sheet names 29 Dec for the grant |
| D07-V-008 (P2) | Fixed | Ten hosts, `-OP/dispute-opened` (PRIVATE not unpacked), `-OP/dispute-answered`, `-LOG/entries-disputed`, `-LOG/entries-answered`: ways back, a row at 14:20, the answer at 14:21, the new receipt at 14:22, each host with its own `dsp_` |
| D07-V-009 (P2) | Fixed | WOO, MAGENTO, PRESTA, SHOPIFY `-OP/refunded`, `refund-receipt`: operation, receipt and local approver, the same in `D07-WOO-LOG/`, `D07-PRESTA-LOG/entries-refunded/m` |
| D07-V-010 (P2) | Fixed | `D07-EXT-CARRIER/ticketed-late/m`, `receipt-late/m`: `rcp_7y4b2k8s`, issued 14:29 |
| D07-V-011 (P2) | Fixed | `D07-EXT-META/approved/m`, `published-public/mr`, `receipt-public/m`: "Public: anyone, without signing in", 15:00, read 15:01 |
| D07-V-012, V-013 (P2) | Fixed | `D07-WHMCS-AGENTS/member` "Prepare an invoice"; `D07-PRIVATE-SETUP/no-ingress`: one sentence about the issuer |
| D07-V-014 (P3) | Fixed | `D07-WP-AGENTS/block-confirm/sr`, `D07-JOOMLA-AGENTS/block-confirm/sl`, `D07-WOO-AGENTS/profile-switched/m`. Other numbers still break, D07-W-003 |
| D07-V-015 to V-020 (P3) | Fixed | `D07-WP-AGENTS/member/m`; `D07-EMBED-RECEIPT/dispute-opened/m` (`dsp_9k5c3w`, its own); `D07-DRUPAL-SETUP/in-admin/EN`; `D07-EXT-COMMERCE/ticket-receipt/m`, `reply-receipt/sr`, `D07-EXT-BILLING/refund-receipt/ml`; `D07-EXT-YANDEX/external-error/m` (403, not shared); `D07-MAGENTO-OP/draft/m` (price 24.00) |
| D07-T-017 | Fixed | `D07-WHMCS-LOG/entries/sr`: result first, then the day, then what waits; the rest is folded |
| Q-017 | Fixed | The simulation and the demonstration line stand under the marked box: `D07-WP-AGENTS/list/m`, `compatibility/sr` |
| A-013 | Partly | `D07-EXT-GOOGLE/forbidden/mr`: unchanged, one page for nine, known |
| N-027 (P3) | Partly | `D07-WP-AGENTS/compatibility/sr` is right; `D07-EMBED-APPROVAL/framed/320_light_en` still "approve.pactlatch.exam / ple" |
| N-030 (P3) | Open | `D07-EMBED-APPROVAL/framed/xr`: a small box alone on 1920 |

#### 3. New findings

##### P1

| ID | Screen, state | Frame and exact words | Effect | Fix |
|---|---|---|---|---|
| D07-W-001 | D07-PRIVATE-OP committed, receipt, last-unit, dispute-*; D07-PRIVATE-LOG entries, entries-*; D07-PRIVATE-AGENTS member; against D15-ORG-AGENTS list, D14-POLICY manual-review | `D07-PRIVATE-OP/committed/390_light_en`: "Stored inventory issue confirmed", Ledger, `clerk-03`, `op_2e9a6b7d`, "Done", "Facts match", read 14:13. `D07-PRIVATE-AGENTS/member/390_light_en`: "Active", "Confirm an inventory issue: In the role since 28 Dec 2026, only with the organization's one-time approval". `D15-ORG-AGENTS/list/390_light_en`: Ledger, Test, "Issues equipment at Stores desk, suspended until attested", "attestation overdue since 27 Dec 2026". `D14-POLICY/manual-review/390_light_en`: "Its right to issue: Suspended since 27 Dec 2026". The fact sheet ends the suspension on 29 Dec at 14:30 | An action is carried out with a suspended right in the same organization, service and environment, and nothing at the site mentions the suspension. A reader concludes that a suspension stops nothing. D14 also calls the request of 13:52 the "first sensitive action" of Ledger there | Give the issue of this host to another service agent of the stores, or move the whole operation after 14:30 and name the attestation in the journal. Adjust "In the role since 28 Dec" to the choice |

##### P2

| ID | Screen, state | Frame and exact words | Effect | Fix |
|---|---|---|---|---|
| D05-W-001 | D05-MEMBERS directory-managed, against list | `directory-managed` EN and m: "Three of the five members come from the company directory", "5 members after the synchronization of 13:23 EET: 4 active", "47 min ago", no Alex Morgan. `list/EN`, also of 14:10: "5 of the 6 members", "6 members, 5 active", Alex Morgan, developer in Test | The source means a copy of 13:23, before he joined. The page does not say so: its first sentence speaks of now, and a person with access is missing | "Three of the six" with his row, or one sentence: "One person joined by invitation after it" with a link to the list |
| D06-W-001 | D06-ENVIRONMENT switch-withdrawn | m and sr: withdrawn 12:44, "The environment page names the region that serves". Its only link opens `status`, which is of 12:41: "Primary database: Not answering", "New writes fail until the standby takes over", button "Switch to the standby" | In a SEV1 incident the operator does not learn which region serves and is offered the withdrawn act again | State the region read at 12:44 on this page, or lead to a status read after it |
| D06-W-002 | D06-MONITOR cdc-gap, source-down | EN: "The other two services answer". `alert/EN`, `ack-age/m`: "All four services answer" | With Stores desk out, three are left; one service has no state | "The other three services answer", in all three languages |
| D07-W-002 | D07-WP-AGENTS profile-switched, against D16-PROFILES downgraded and D13-ACTIVITY profiles | `profile-switched/m`: switched off 29 Dec, 14:32, "connection version 3. Before: connection version 2". `D16-PROFILES/downgraded/m`: "connection version 4, limited to L2, 29 Dec 2026, 14:32 EET". `D13-ACTIVITY/profiles/m`: "Limited the connection to L2. Connection version 4" | R7, steps 3, 4 and 5: one event has two version numbers. A regression: the fourth audit saw version 3 on D07 and D13 | Version 4, before version 3, at the forum. The other hosts may keep 3 |

##### P3

- D05-W-002: `D05-POLICY-PUBLISH/rollback-withdrawn/EN`, recorded 14:19, still says "In force everywhere by 14:25 EET, in 15 min"; it is 6 minutes.
- D05-W-003: `D05-SERVICES/stale/EN` is a copy of 13:23, inside the pause of 12:44 to 13:30, and shows Write "On" for Linnet Air and Stores desk without a word on it.
- D06-W-003: `D06-CONTROLS/resume-withdrawn/EN` (13:31): "Back to the pause" opens the page read at 12:50, where the outcome of 3 operations is not known, though the reconciliation ended at 13:25.
- D07-W-003: numbers break after the hyphen in a lead: "ticket T- / 5512" (`D07-EXT-COMMERCE/reply-approved/m`), "L- / 0412" (`D07-PRIVATE-LOG/entries-answered/mr`).
- D07-W-004: `D07-WHMCS-LOG/entries/sr` has no delivery row for `rcp_9v2k7b4m`; `D07-WHMCS-OP/renewal-receipt/xr` calls that receipt received.
- D07-W-005: `D07-PRIVATE-AGENTS/list` has four agents of the role "Stores clerk (service agent)"; `D15-ORG-AGENTS/list/m` says "Three agents work for Fernhill Labs under a service role", and one of them works at the stores.

#### 4. Paths

Only steps whose frames I opened are judged. Steps in D02, D03, D04, D09, D10 and most of D01, D08, D12, D15 belong to other groups and were not opened.

| Path | Verdict |
|---|---|
| J01, R1, H1 | Hold from D11-SIGNIN/repeat over EMBED-AGENT/module-off, WP-AGENTS/member and blocked to D13-CONNECTIONS/site-blocked: `member-42`, 13:20, 13:23, 14:10 |
| J02 | Holds: D16-PROFILES/upgraded, WOO-AGENTS/profile-switched, D11-SIGNIN/shop-connection, D12-CONSENT/shop-order and shop-granted, WOO-OP/committed, D01-RESULT/shop-match, D01-RECEIPT/shop, D13-ACTIVITY/basis-order. `op_2d7e4b9a`, 22.50 EUR, 50.00 EUR, 14:12, 14:13, 14:15 |
| J04, R5 | Hold in D06: indeterminate, pending-verification, source-unavailable (next reading 14:20), match (14:20), acknowledged (14:25) |
| J05, R3, H4 | Hold in D06: overdue, recovered ("Confirmed at 2 of 3 sites", the same as before), appeal-linked (`APL-0462`, 12:14, 12:20) |
| J06 | Holds at ROLES/same-decision and MEMBERS/deactivated (13:23, Courier). The page of the directory members has D05-W-001 |
| J07 | Holds: D13-ACTIVITY/flight-open (14:13), OPERATION/ticket-pending (14:14) |
| J08, R4 | Hold: TEST/last-unit, QUEUE/investigating, RECONCILE/unit-match, RECOVERY/reconciling and reconciled, D01-RESULT/sold-out (`op_8e2f5a7c`, 13:25). R4 starts at D15-ORG-AGENTS/list, where the right of Ledger is suspended: D07-W-001 |
| J10, H3 | Hold: IMPORT/parsed, TEST/passed-ack (13:41), QUEUE/all; H3 ends at OPERATION/investigating (`op_6a1c9d40`) |
| R6 | Holds at RECOVERY/restored: `APL-0457`, no revoked access came back |
| R7 | Breaks at D07-W-002: version 3 against version 4 |
| H5 | ROLES/same-decision holds; the rights of the service agent break at D07-W-001 |
| J03, J09, R2, H2, H6 | Do not pass D05, D06 or D07 |
| K01 | Holds in WP-AGENTS/revocation-overdue, overdue-verified and D06-REVOCATIONS: received, applied and verified are apart |
| K02 | Holds in POLICY-SIM/ready, result (60 + 15 + 15 + 10 = 100) and draft-copied: "No access has changed" stays in view |
| K03 | Holds in WP-AGENTS/role-changed and role-narrowed: three values for each right; nothing is widened from the report |
| K04 | D06-EXPORT/ready and scope-limited hold; the packet itself lies in D14 and D08 and was not opened |
| K05 | Holds in WP-AGENTS/compatibility/sr: test, partnership, marketplace review and evidence are four facts |

#### 5. Not opened, not checked

- I opened 256 logged frames, and about ten more with an earlier tool that kept no log, out of about eleven variants of 2,421 states: 45 states of D05, 65 of D06, 111 of D07 and 20 of other groups. Everything else is unread. Most frames were cropped to the main column, so side navigation and footers were not checked.
- Not unpacked when I looked for the last time (163 states; 28 without the `empty` and `partial` ones). They are no findings. Those that matter here: `D07-SHOPIFY-SETUP/oauth` (V-002), `D06-SUPPORT-ACCESS/revoke-confirm`, `D07-PRIVATE-OP/dispute-opened` and `draft`, `D06-INVESTIGATE/open`, `D05-POLICY-PUBLISH/rolled-back` and `second-review`.
- All 54 added states were opened at least once, most at 390. Widths 768 and 1920 were seen on few of them.
- For the other hosts I opened the added states and samples of lists, not every page of agents, set-up and life cycle.
- Behaviour, focus, keyboard, contrast values and links cannot be judged from pictures. Where I say what a link opens, I read it in the source or the inventory.
- I am not a native reader of Russian or Latvian: wording in these languages is not judged.
- PRODUCT.md and the tables of HALLMARK.md were read in extracts, DESIGN.md in its first part.

<a id="d10-d16"></a>

### Fifth check: D10, D11, D12, D13, D14, D15, D16 (without D14-DIRECTORY and D16-AGENT-LOGIN)

Frames of run 52988527187, commit `56ee847`. Without a variant the frame is `1280_light_en.png`. (I) marks a link target or a missing link read in `design/inventory.json` of `56ee847`; a frame cannot show it. I am not a native reader of Russian or Latvian: I judged cuts, breaks, numbers, names and word consistency there, not style.

#### Verdict

The one P0 and all P1 findings of the fourth audit in these groups are fixed: the five grants of Atlas are named with the same count, sums and dates on every page before the move, and I found no page that claims an end at a service that the service has not confirmed. Two P1 remain, both after the move to the new issuer: the pages disagree about whether the rights at the hotel and the shop are in force, and a connection that was ended after the move leads to a page that calls it active.

New: P0 0, P1 2, P2 8, P3 10. Earlier: Fixed 29, Partly 7, Open 0, Worse 0, not judged 1.

#### Earlier findings

| ID | Was | Verdict | Frame and what it shows |
|---|---|---|---|
| D13-V-001 | P0 | Fixed | `D13-CONNECTIONS/by-agent` (also 320_light_ru, 390_light_lv, 768_light_ru), `D10-PASSPORT/owner-view`, `recipient-forum`, `D10-AGENT/overview`, `D11-SIGNIN/repeat`: the order right up to 50.00 EUR is there. `D13-REVOKE/confirm-agent`: "Revoke 5 grants", all named. `D10-PASSPORT/stop-all-confirm`: "your five grants". `D15-PRIVACY/close-confirm`: 4 connections, 5 grants |
| D13-V-002 | P1 | Fixed | `D13-REVOKE/revoking-grants`, `grants-revoked`, `grants-confirmed` (also 1920_light_ru): 5 rows, then 3 of 3. `revoking-all`, `all-revoked`, `all-confirmed`. The passport leads there (I) |
| D13-V-003 | P1 | Fixed | `ended-session` (also 320_light_ru): "PactLatch stopped the session", the forum "Not yet"; `session-confirmed`; `session-not-sent` (1280_dark_en) |
| D12-V-001 | P1 | Fixed | `D12-CONSENT/withdrawn`: "Not confirmed yet, told at 14:17"; `withdrawn-confirmed`: 14:18 |
| D14-V-001 | P1 | Fixed | `D14-POLICY/manual-review`: "Reserve one laptop"; the right to issue is "Suspended since 27 Dec 2026, and not part of this request" |
| D10-V-001 | P2 | Fixed | `D10-INSTANCES/revoke-not-sent`, `server-revoke-not-sent`, `stop-old-not-sent`, `keys-lost-not-sent`; `D13-REVOKE/not-sent`, `all-not-sent`, linked from the agent and the passport (I) |
| D10-V-002 | P2 | Fixed | `D10-PASSPORT/owner-view/320_light_ru`, `D10-AGENT/overview/320_light_lv`: «поручение», "pilnvarojums". No «разрешение» or "atļauja" is left for a grant in the D10 text |
| D11-V-001, D11-T-010 | P2 | Fixed | `D11-CONNECT/issuer-unknown`: Mara Lind sees it at Stores desk |
| D11-V-002 | P2 | Fixed | `D11-SERVICE-ROLE/assigned/320_light_ru`: status and identifier whole |
| D11-V-003 | P2 | Fixed | `D11-REGISTER/withdrawn-unknown`: "The result will be under Connections" |
| D12-V-002 | P2 | Fixed | `D12-CONSENT/hotel-not-sent`, `shop-order-not-sent`, `version-not-sent`, `extension-not-sent`, each with its withdrawal. The end of the story: D12-W-001 |
| D13-V-004 | P2 | Fixed | `D13-REVOKE/grant-not-sent-hotel`, `grant-not-sent-shop`, `grant-not-sent-orders` |
| D13-V-005 | P2 | Fixed | `D13-ACTIVITY/moved` opens `D15-MIGRATION/completed` (I); `D13-REVOKE/scope-moved` (also 768_dark_lv) says that flights and the order right were not moved |
| N-049 | P2 | Fixed | `D13-REVOKE/revoking` names only the flights grant |
| D13-T-007, A-020 | P2 | Fixed | `D13-REVOKE/ended-forum/320_light_en`, `overdue-hotel/320_light_ru`, `D15-MIGRATION/completed-declined/320_light_en`: names and addresses under 20 characters are whole |
| D13-T-010 | P2 | Fixed | `D13-ACTIVITY/timeline/768_dark_lv`, `D13-CONNECTIONS/shop-stopped/768_dark_lv`: the note stands under its value |
| D13-T-014 | P2 | Partly | `D13-REVOCATION/overdue`: "Dispute the missing answer" still opens the empty general form `D14-APPEAL/compose` (I), which offers "Choose one" |
| D13-T-024 | P3 | Fixed | `D13-REVOKE/revoking`: one dashed line |
| N-027, Q-012 | P2 | Partly | `D13-ACTIVITY/timeline`: some operations and receipts are links, `rcp_2k9d6f3b`, `rcp_3t7v5q2k`, `rcp_8h4w2n6c` are not; `agent-revoked` has none |
| N-042 | P2 | Partly | `D13-REVOCATION/unsupported/390_dark_ru`: the address of the hotel is still text |
| N-046 | P2 | Partly | `D13-REVOCATION/conflict/320_light_ru`: clear, still a full first screen |
| N-064 | P2 | Fixed | `D13-REVOKE/loading/320_light_ru`: the shape of the choices |
| N-065, A-013 | P2 | Fixed | `D12-CONSENT/forbidden`: "Whom to ask: Whoever gave you this link" |
| D14-V-002 | P2 | Fixed | `D14-PACKET/not-sent`: "Stop the release"; `D15-ISSUERS/not-sent` (also 390_dark_ru): withdraw the trust; then `release-stopped` (390_dark_ru), `trust-withdrawn` (320_light_lv) |
| D14-V-003 | P2 | Fixed | `D14-APPEAL/late-decided`: only Paper Lantern may ask for a review, and the page says why |
| D14-V-004 | P2 | Fixed | `D14-MODERATION/decide-not-sent`, `reject-not-sent`; `D14-APPEAL/accept-not-sent` (also 390_light_lv), `reject-not-sent`, `hotel-`, `registration-`, `block-not-sent`; `D14-PACKET/correction-not-sent` |
| A-011 | P1 | Partly | All acts named then have the page. The acts of D14-W-001 below do not |
| D14-T-003 | P1 | Not judged | The other side is `D14-DIRECTORY`, not mine. `D14-TRUST/facts`: declared 14 Dec 2026 |
| D14-T-007 | P2 | Fixed | "You wrote" or "The applicant wrote" on `hotel-submitted`, `registration-submitted`, `block-submitted`, `late-in-review` (320_light_ru) |
| D14-T-015 | P3 | Partly | The hotel and registration appeals can be withdrawn; `late-in-review` still cannot (I) |
| D14-T-016 | P3 | Fixed | `D14-MODERATION/queue-replied` (also 320_light_ru): "Replied, 29 Dec 2026, 14:10" |
| D14-T-021 | P3 | Fixed | `D08-PRINT/dispute-packet/A4_en`: three filled pages |
| N-018 | P2 | Partly | Still no choice per field. `owner.md` says this is on purpose, so nothing to do unless the owner decides |
| D15-T-006 | P2 | Fixed | `D15-PRIVACY/close-confirm` (also 320_light_ru, 320_light_lv): all lines and "Keep my profile" are visible |
| N-037, Q-038 | P2 | Fixed | `D15-ISSUERS/add/320_light_ru`: «Его служебные агенты»; `D14-APPEAL/not-sent/320_light_ru`: «Hotel Linden: инцидент», both whole |
| Q-004 | P1 | Fixed | `D14-TRUST/reason-visible`: "Denied" in full ink; `D14-POLICY/manual-refused`: the decision "Refused" in full ink. Only the word in the list "What Ledger may do now" is pale |
| Q-017, Q-018 | P2 | Fixed | `D14-TRUST/facts`, `D15-PRIVACY/deletion`: the demonstration note stands under the page; `D13-CONNECTIONS/stale`: the notice spans the table |

#### New findings

| ID | P | Screen and state | Frame and exact words | Effect | Fix |
|---|---|---|---|---|---|
| D15-W-001 | P1 | `D15-MIGRATION/completed`, `completed-declined`, `two-of-three`, `plan` against `D13-CONNECTIONS/moved`, `D11-SIGNIN/reconnect`, `D10-PASSPORT/moved` | MIGRATION: "Not copied: Secrets, grants, rating"; a new decision is named only for the forum's order right and Linnet Air. CONNECTIONS/moved: Hotel Linden "up to 300.00 EUR", Active, "Given again on 29 Dec 2026"; Paper Lantern "up to 50.00 EUR in total", "Given again on 30 Dec 2026"; Quay Forum "Given again on 29 Dec 2026". SIGNIN/reconnect: reading and drafts "Kept ... as you decided on 3 Nov 2026" | Two pages give two answers to "may Atlas still spend 300 and 50 EUR", and no page shows the owner giving these rights again | One fact in all four places. If they are given again, show that decision and let `completed`, `plan` and the passport name both rights; if they are not, `moved` must not show them active |
| D13-W-001 | P1 | `D13-REVOKE/ended-forum-moved`, `scope-moved` | `ended-forum-moved`: the forum was checked at 09:21 and refuses Atlas; "History of this connection" opens (I) `D13-ACTIVITY/moved`: "Version 3 Active", "Reading and drafts: Kept". `scope-moved`: the flights grant and the order right were not moved; "The agent Atlas" opens (I) `D10-AGENT/overview`, which shows both active, with 190.00 EUR left | Right after a stop the person reads that the access is active | A history state for the ended moved connection, as `ended-forum` has one; an overview of Atlas after the move |
| D12-W-001 | P2 | `D12-CONSENT/denied`, `expired`, `extension-withdrawn`, `version-withdrawn`, `hotel-withdrawn` (also 320_light_lv), `shop-order-withdrawn` (also 320_light_ru); `D13-REVOKE/grant-confirmed-orders`, `-hotel` (also 390_dark_ru), `-shop`; `D12-CONSENT/withdrawn-confirmed` | "Not confirmed yet", then no action, no event and no place where the confirmation will appear. `denied`, `expired` and the confirmed pages also end without an action | The person never learns whether the withdrawal arrived; `DESIGN.md` section 10: an end is "never a page without an action" | "Open connections" on each, and "The confirmation will be under Connections" on the four open ones |
| D14-W-001 | P2 | `D14-POLICY/admit-confirm`, `refuse-confirm`; `D15-ISSUERS/local-confirm`; `D15-ORG-AGENTS/attest`, `handover`; `D16-PROFILES/downgrade`, `upgrade`; `D10-AGENT/pause-confirm`; `D10-INSTANCES/suspend-confirm`; `D15-MIGRATION/plan` | Only a success and a cancel (I). `local-confirm`: "Agents of pactlatch.example: Refused at once". `downgrade`: "New orders stop now" | Each gives, stops or decides a right, and the page for a missing answer that the rest of the product has is absent | The existing `not-sent` form for each |
| D14-W-002 | P2 | `D14-APPEAL/compose-registration`, `registration-submitted`, `registration-withdrawn` | `D06-REVOCATIONS/registrations` belongs to Elin Sato, Fernhill Labs. Its "File an appeal" opens (I) the form of Alex Morgan, Personal, for "Ledger, version 0.4", `id.fernhill.example`. "Open revocations" then leads him to her queue (I) | The person and the organization change in the middle of one task; Alex appeals for an agent that is not his | Elin Sato, Fernhill Labs, on all states of this appeal |
| D14-W-003 | P2 | `D14-APPEAL/compose-block`, `block-not-sent`, `block-submitted` | "Closed meanwhile: Sign-in, reading and drafts at Quay Forum". `D13-CONNECTIONS/site-blocked`: "the connection and both your grants stay, without effect there", with "Orders up to 50.00 EUR" | The only list of forum rights I found that leaves out the order right: the owner may think that Atlas can still order | "Sign-in, reading, drafts and orders in its shop" |
| D10-W-001 | P2 | `D10-TRANSFER/accept-not-sent` (also 320_light_ru) | "Did you accept Atlas?"; the only button is "Send it again" | Noor cannot take the acceptance back or decline, against the rule for unanswered requests | "Decline Atlas", with a page like the other withdrawals |
| D15-W-002 | P2 | `D15-PRIVACY/close-confirm`, `deletion` | "Receipts of 4 operations". `D13-REVOCATION/summary-1-of-3`: "9 operations: results and receipts stay"; `D13-ACTIVITY/agent-revoked` shows 8 receipts, same agent, same time | What is kept until 2031 is counted wrongly in one of them | One number from the log: 8 receipts |
| D13-W-002 | P2 | `D13-REVOKE/grants-revoked`, `grants-confirmed` (also 1920_light_ru «всего до 300,00 EUR»), `all-revoked`, `preview`, `confirmed-hotel`; `D12-GRANT/revoked-stored-only` | "up to 300.00 EUR in total". `D12-CONSENT/hotel-limits`: "one booking under this grant, and no second one"; `D10-PASSPORT/owner-view`: one stay | A total can be split into several bookings; this grant cannot | "one stay up to 300.00 EUR" everywhere |
| D13-W-003 | P2 | `D13-CONNECTIONS/by-agent`, `D10-AGENT/overview` against `D13-REVOKE/scope` | Last action at the forum 13:23 and "flight not booked" 13:25, but `scope`, the next step, has 27.50 EUR left, which is only true after the order of 14:12 | One path shows two moments of the same day | Take the last actions of 14:12, as `one-revoked` does |

P3, one line each:

- `D13-REVOKE/scope-forum`: "Stop nothing" stands before "The order right".
- `D13-REVOKE/confirm-one`: "Grants passed on from this one: Stop with it", while the grant says "Passing on: Off".
- `D15-ISSUERS/suspend-not-sent`, `D14-PACKET/stop-not-sent` (also 320_light_ru): "What you entered is kept", but nothing was entered.
- `D16-WIZARD/goal-not-sent` and `D16-SIMULATION/import-not-sent` say "Send it again"; the buttons are "Next" and "Import the sample".
- `D13-REVOKE/not-sent`: "2 installations and 4 connections" does not name the five grants that the dialog before it names.
- `D14-APPEAL/hotel-withdrawn` (12:40) opens `D13-REVOCATION/summary-1-of-3`, the state of 12:01 (I).
- `D13-REVOKE/confirmed-forum`, `grant-ended-orders`, `grant-ended-shop`: the only link is the one of the simulation.
- `D13-REVOKE/scope/320_light_ru`: buttons of unequal width in one list.
- The file name `atlas-requests-2026-12-22.json` breaks at a hyphen on narrow appeal pages.
- `D08-PRINT/dispute-packet`: "Facts as of 14:13", with an acknowledgment of 14:15 among them.

#### The five grants of Atlas

| Grant | Sum | Date | Same on |
|---|---|---|---|
| Quay Forum, read and draft | none | 3 Nov 2026, 14:15 | passport, overview, connections, grant, every revocation page, `SIGNIN/first-granted` |
| Quay Forum shop `grt_7q2n5s` | 50.00 EUR in total, 27.50 left after 22.50 | 29 Dec 2026, 13:23 | the same, `D16-PROFILES/right-given`. Missing only in D14-W-003 |
| Hotel Linden `grt_5e1h3k` | one booking up to 300.00 EUR | 29 Dec 2026 | the same. The wording differs: D13-W-002 |
| Paper Lantern `grt_9k4m2p` | 50.00 EUR in total, 31.50 left | 20 Dec 2026 | the same |
| Linnet Air `grt_3p8v1t` | 250.00 EUR in total, 190.00 left | 29 Dec 2026 | the same |

Count: 4 connections and 5 grants wherever both are stated. After the move the picture breaks: D15-W-001.

#### Journeys, features, paths

I opened every step of these paths that lies in my groups, except `D15-ISSUERS/checked` in R2 (not unpacked). Steps in other groups belong to the other reviewers. J04 and J08 have no step in my groups.

| | Result |
|---|---|
| J01, H1 | Hold. Registered 3 Nov 14:11, rights 14:15, one member after a repeated answer, block since 29 Dec 14:10. The dispute of the block forgets the order right: D14-W-003 |
| J02 | Holds. L4 gives no right; the owner gives orders up to 50.00 EUR at 13:23; order #1042 rests on its own decision |
| J03, R5 | Hold in their one step here, `D12-GRANT/hotel-limits` |
| J05 | Holds. By-agent, scope, preview, revocation, 1, 2 and 3 of 3; a late old event changes nothing. `by-agent` and `scope` show two moments of one day: D13-W-003 |
| J06 | Holds. The curator leaves at 13:23, writing and booking are suspended, reading stays, the handover widens nothing. The handover has no page for a missing answer: D14-W-001 |
| J07 | Holds. "Paid, the ticket is not confirmed" in the history and in the packet, no receipt before the ticket |
| J09, H6 | **Break** after the move: D15-W-001, D13-W-001. The steps before it hold |
| J10 | Holds. Unlisted system read only, private issuer, the failed check names one cause |
| R1 | Holds, as J01 |
| R2 | Holds on the steps opened: other names per service, own issuer, an unknown issuer is refused, 2 of 3 moved |
| R3 | Holds. Link, partial scope, stop at one site, overdue, late event |
| R4 | Holds in the steps here, as J06 |
| R6 | Holds. Unverified version, appeal, correction, window counted again, the earlier denial is kept, nobody decides an own case |
| R7 | Holds. Versions 1, 2, 4 of the connection, one member, order right "Not usable while L3 is off". The downgrade has no page for a missing answer: D14-W-001 |
| H2 | Holds. Link, both limits, basis of the receipt |
| H3 | Holds |
| H4 | Holds. The only way from `overdue` is the empty general appeal: D13-T-014 |
| H5 | Holds. Turning on local mode has no page for a missing answer: D14-W-001 |
| K01 confirmation of a revocation | Holds: stored, applied, verified, overdue and unreachable are separate, and only a check counts as confirmation |
| K02 policy dry run | Holds: "No access has changed", the five rows add up to 100 |
| K03 granted against actual rights | Holds: `D13-CONNECTIONS/difference` and `curator-left` show granted, allowed and in effect, the order right on its own line. After the move it breaks: D15-W-001 |
| K04 dispute packet | Holds: five separate verdicts, the release can be stopped, the correction points to the first packet, the print agrees |
| K05 proven compatibility | Holds in its card here, `D16-WIZARD/compat-check`: test result, partnership and marketplace review are separate |

#### Not opened, and limits

- Opened: 293 frames of 250 states; D10 21 of 128 states, D11 21 of 118, D12 34 of 85, D13 79 of 143, D14 48 of 132, D15 28 of 94, D16 17 of 81, and 2 states of D06. Plus one print. 239 frames are 1280 light English; 768 has 4 frames, 1920 and 1280 dark one each. The other widths are 320 and 390.
- Of the 59 states added since `293ce2e` I opened 58. `D13-REVOKE/scope-moved-declined` was not unpacked at my last look.
- Also not unpacked then, so not opened: `D13-REVOKE/scope-shop`, `D12-GRANT/delegated` and `changed-meanwhile`, `D15-ISSUERS/checked` and `check-failed`, and general states (empty, partial, stale, forbidden, reopen, error) of several screens. None of this is a finding.
- Not opened although present: most loading, error, offline, forbidden and reopen states, `D10-PUBLISHERS`, `D10-CARD`, `D11-DEVICE`, `D11-EMBED`, and most of `D16-SANDBOX` and `D15-DIRECTORY-SYNC`.
- Most frames were read in tiles at about 55 to 70 percent of their size and without the left navigation. Long pages were cut at the bottom in some tiles. I did not measure contrast, focus order or real behavior; there was no browser.

## Answers by group

Written by the models that changed the pages. An answer says what was changed in the source, not what a run showed.

### D01, round 6

Text scans only (brackets and quotes, three arguments of `x()`, ids against the inventory by eye, `apply_inv.py` without `--write`: 0 problems). Nothing was built, linted, typechecked, tested or rendered. Patch: `inv/r6-d01.json`.

| ID | What was done | Files |
|---|---|---|
| D01-W-001 | New REQUEST-NEW/confirm-expired: "The offer of 206.00 EUR ended at 14:40 EET", one way back, to APPROVE/expired. All four expired pages lead to it. The registry requires APPROVE/expired > REQUEST-NEW/confirm, so that edge stays as the event `in-time`, "Other branch: asked in time" | d01a.ts, patch |
| D01-W-002 | Title "Sent before you revoked, now accepted", RU and LV alike | d01b.ts |
| D01-W-003 | RESULT/revoked-accepted has the events `booked` > revoked-booked (206.00 EUR charged, ticket read 14:20) and `no-booking` > revoked-not-booked (206.00 EUR released). HISTORY/revoked-accepted has the entry of 14:14 and leads back to revoked-accepted | d01b.ts, patch |
| D01-W-004 | "Not acknowledged", «Ответа о получении нет», "Atbildes par saņemšanu nav" on RECEIPT/dead-letter and D08-EMAIL-OPS/dead-letter: mark, title, subject, head, text. One helper, `noAck` in d01b.ts. A bounced email in D08 still says "Not delivered", which is true there | d01b.ts, d08a.ts |
| D01-W-005 | APPROVE/recorded-second: "Linnet Air will be asked", "Charged: Nothing" as on queued-second, "Go to service agents"; no longer an end | d01a.ts, patch |
| D01-W-006 | The masked receipt says "after 4: the approval of revision 2"; the masked print takes its rows from it, so d08b.ts needed no change | d01b.ts |

#### New states (6)
D01-REQUEST-NEW/confirm-expired-approved, D01-REQUEST-NEW/confirm-dropped, D01-REQUEST-NEW/confirm-expired, D01-RESULT/revoked-booked, D01-RESULT/revoked-not-booked, D01-HISTORY/revoked-accepted. Their page files are the integrator's.

#### Re-targeted
- request-new-terms of D01-APPROVE/expired, D01-RESULT/expired, D01-RESULT/expired-approved, D07-EXT-CARRIER/fare-expired: confirm > confirm-expired.
- history of D01-RESULT/revoked-accepted: HISTORY/revoked-after-send > HISTORY/revoked-accepted.

#### Added by the integrator
- The approved offer that expired, and the step dropped at the carrier, have their own question with their own way back: REQUEST-NEW/confirm-expired-approved and confirm-dropped.
- The second approver goes on to the service agents of the organization (D15-ORG-AGENTS/list), her own page, not to the home of Alex Morgan.
- D04 and the filter of D06-QUEUE use the same Russian and Latvian words for "Not acknowledged" as the receipt.

#### Requests: design/flows.md
- F-16 step 3: `D01-REQUEST-NEW/confirm-expired`.
- F-04 alternatives: `| the sent command was accepted, then read | D01-RESULT/revoked-accepted, D01-RESULT/revoked-booked, D01-RESULT/revoked-not-booked | The reserve is charged or released |`. The flows of the inventory may need the same pairs.

#### Facts for the owner
In the revocation branch the records are read at 14:20, the receipt is not issued yet, and the ticket is read at 14:20 when booked.

#### Build risks
- The 4 new states fail the build until their page files exist.
- d08a.ts now imports from d01b.ts (d08b.ts already did; d01b.ts imports nothing of D08).
- The patch replaces the whole action list of D07-EXT-CARRIER/fare-expired: a D07 patch for the same state would collide.

### D04-V-001, round 6

Nothing was built, linted, type-checked, tested or rendered. Text scan of d04.ts (brackets, quotes, three arguments of each `x()`, ids against the patch) and `apply_inv.py` without --write: 0 problems.

| ID | What was done | Files |
|---|---|---|
| D04-V-001 | `D04-ONBOARD/new-organization` has the event `connected`, "The service answered", which leads to the new state `D04-ONBOARD/new-organization-connected` of Harbor Lane Studio. It is step 2 of 5: the service is connected, live is not enabled, next comes the agent that runs the trial of step 3. Ways on: the public quickstart (`D03-QUICKSTART/routes`) and "Later" (`D04-HOME/default`). No page of Fernhill Labs opens | `design/preview/src/app/copy/d04.ts`, `inv/r6-d04.json` |

#### Invented (for the owner)
- Only that the first service of Harbor Lane Studio answered. It has no name, domain or time.
- The agent comes before the test, because the first run has that order (service, agent, trial, export, live).

#### What stays
- Steps 2 to 5 as working console pages are drawn once, for Fernhill Labs. For Harbor Lane Studio step 2 leads to the public guide, not to a form that registers an agent.

#### For the integrator
- The page file `design/preview/src/states/D04-ONBOARD/new-organization-connected.astro` does not exist yet; the build stops without it.

### D10, D11, D16, round 6

Nothing was built, linted, type-checked, tested or rendered. Text scans only: brackets and quotes of the three files, three arguments of each `x()`, states, actions and events against inventory plus patch, label lengths, `apply_inv.py` without --write (0 problems).

| ID | What was done | Files |
|---|---|---|
| D10-W-001 | `D10-TRANSFER/accept-not-sent` has "Refuse Atlas", which opens the new `accept-withdrawn`: refused 29 Dec 14:12, the owner is Alex Morgan, whether the acceptance arrived is not known; if it did, it is taken back and the access it ended stays ended | `d10.ts` |
| D15-W-001 (own side) | `D11-SIGNIN/reconnect`: reading and drafts "Given again by you on 29 Dec 2026". `D10-PASSPORT/moved`, `moved-declined`: rights, sum and day of the new decision per service; "Not given again": orders at Quay Forum shop, flights at Linnet Air | `d11.ts`, `d10.ts` |
| D13-W-001 (own side) | New `D10-AGENT/moved`, `moved-declined`: issuer, connections and rights after the move. They lead to the passport, the connections and the stop of the same story | `d10.ts` |
| D14-W-001 (own side) | "No answer came" for the pause of Atlas, the pause of Laptop, the upgrade and the downgrade. Each can be sent again. Atlas, upgrade and downgrade can be withdrawn; Laptop has "Check the installations", like the other pages of that screen | `d10.ts`, `d16.ts` |
| P3, `D16-WIZARD/goal-not-sent`, `D16-SIMULATION/import-not-sent` | The button says "Send it again", as the message does. Same fix where the same mismatch stood: `D10-TRANSFER/not-sent`, `D10-PUBLISHERS/check-not-sent`, `D10-CARD/publish-not-sent`, `D11-REGISTER/not-sent`, `D11-LINK/not-sent`, `D11-SERVICE-ROLE/not-sent`, `D11-DEVICE/code-not-sent` | `d10.ts`, `d11.ts`, `d16.ts` |
| D13-W-003 (own side) | `D10-AGENT/overview`, `D10-PASSPORT/owner-view`: the last action at the forum and at Linnet Air is 14:12, as `D13-CONNECTIONS/by-agent` has it now in `d13.ts` | `d10.ts` |

#### New states (10), patch `inv/r6-d10-d11-d16.json`
`D10-AGENT/moved`, `moved-declined`, `pause-not-sent`, `pause-withdrawn`; `D10-INSTANCES/suspend-not-sent`; `D10-TRANSFER/accept-withdrawn`; `D16-PROFILES/upgrade-not-sent`, `upgrade-withdrawn`, `downgrade-not-sent`, `downgrade-withdrawn`.

#### Requests
1. D15, `completed`, `completed-declined`, `two-of-three`, `plan`: name the rights given again at the forum and the hotel (29 Dec) and at the shop (30 Dec).
2. Integrator: the last actions of 14:12 are later than the clock 14:10 of `when().now`, on the D13 page too. If a page of this group shows that clock, it needs a later one.

#### Left out
After the move Atlas has no pause or revocation as a whole on my pages. `d13.ts` now says on `scope-moved` that access is stopped service by service and the identity is revoked at its issuer; the new pages follow that and link to `scope-moved`. They are reached from the passport after the move ("Open Atlas").

#### Invented (for the owner)
- Times of withdrawals: pause 30 Dec 12:02, upgrade 28 Dec 09:42, downgrade 29 Dec 14:34, refusal by Noor 29 Dec 14:12.
- A withdrawn pause that had begun still needs the re-check before Atlas returns.
- A withdrawn acceptance gives Atlas back to Alex Morgan, but ended connections and excluded keys do not come back.
- The shop's grant was given again on 30 Dec, as in `D13-CONNECTIONS/moved`; the message of this round says "the day of that move".

#### Build risks
- `D16-PROFILES/upgrade` moved into the function `extending`, its text is unchanged.
- New exports of `d10.ts`: `sendAgain`, `either`. `d16.ts` and `d11.ts` import them.
- The table of `D10-PASSPORT/moved` has four columns now; its narrow frames need a look.

### D12 and D13, round 6

Nothing was built, typechecked or rendered. Only text scans ran: brackets, drawn ids against the patched inventory (pages drawn by a shared helper were compared by hand), button lengths, three languages, `apply_inv.py` without `--write` (0 problems, 0 dead ends with all patches of the folder).
Files: a = `design/preview/src/app/copy/d12.ts`, b = `design/preview/src/app/copy/d13.ts`, inv = `inv/r6-d12-d13.json`.

| ID | What was done | Files |
|---|---|---|
| D13-W-001 (P1) | `ended-forum-moved` opens the new `D13-ACTIVITY/ended-forum-moved`: version 3 ended 30 Dec 09:20, checked 09:21, no version active. `scope-moved` and `-declined` no longer offer "The agent Atlas"; a row says that it is stopped service by service and that its issuer revokes the identity. `one-revoked` loses "All connections", which led to a list showing the forum as active | b, inv |
| D15-W-001, side of D13 | `CONNECTIONS/moved`, `ACTIVITY/moved`, `scope-moved`: nothing was copied; the owner gave reading and drafts again on 29 Dec (own line in the history, 14:24); the order right and the flights grant were not given again | b |
| After the move, hotel and shop | `scope-moved` and `scope-moved-declined` open confirm, no answer and recorded pages of their own, made by the helper of the forum chain (30 Dec 09:20, checked 09:21, own record each, no request open at the hotel). The confirmed end is a state of `D13-CONNECTIONS`, in place of an ended page: it lists what stays active in that branch, with its rights; the order right and Linnet Air are named as not given again; after a declined move Paper Lantern has no connection. The hotel has one chain for each branch, because its survivors differ. The forum keeps one chain: it says "every other connection of Atlas", true in both | b, inv |
| D10-AGENT/moved, -declined | Read only, `d10.ts` unchanged: their "Stop access at a service" opens `scope-moved` and `scope-moved-declined`, and their rights match | none |
| D12-W-001 | Every withdrawn, confirmed, denied and expired page has "Open the connections" and a row about the confirmation: "Will appear under Connections, at ...". Confirmed and expired pages say that nothing more is expected; `grant-withdrawn` already says there is nothing to confirm. Pages of 3 Nov open the new `D13-CONNECTIONS/no-rights`; the others open `by-site`, which names no rights, so it never shows the refused or withdrawn right as active. `by-site` says where a later confirmation is added | a, b, inv |
| D12-W-001, D13 part | `grant-confirmed-orders`, `-hotel`, `-shop` open `by-site` and are no ends any more | b, inv |
| D13-W-002 | One wording on all D12 and D13 pages: "up to 300.00 EUR in total, one booking" / «всего до 300,00 EUR, одна бронь» / "kopā līdz 300,00 EUR, viena rezervācija". The consent page says it too, with "no second one" | a, b |
| D13-W-003 | The list of connections shows the last actions of 14:12 (order placed, flight booked). `sources-missing` and `site-blocked` keep 13:23, because the forum was read, or closed to Atlas, before 14:12 | b |
| P3 scope-forum | "Stop nothing" is last | inv |
| P3 confirm-one | "Stop with it, if there are any": true for the grant that is not passed on and for `D12-GRANT/delegated`, which opens the same dialog | b |
| P3 not-sent | Names 2 installations, 4 connections and the five grants | b |
| P3 only the simulation link | `confirmed-forum` opens the new `D13-CONNECTIONS/forum-stopped`; `grant-ended-orders` and `-shop` open `by-site` | b, inv |
| P3 unequal buttons | The coordinator changes `app.css` | engine |
| D15-W-002, side of D13 | Both counts say "9 operations: the results and 8 receipts" (the search leaves no receipt) | b |

#### Requests

1. and 2. (`.choices` in `app.css`, "one stay" in `d10.ts` and `d15.ts`): the coordinator does them.
3. `D10-AGENT/overview`: the last actions of 14:12 (D13-W-003). I did not check whether its fixer did this.
4. Page files of the new states (integrator).

#### Facts invented

- After the move PactLatch stops Atlas at each service, and the identity itself is revoked at the new issuer.
- The owner gave reading and drafts again at 14:24, the minute the forum accepted the new issuer.

- Records of the two other ends after the move: hotel `rev_8c5m2x`, shop `rev_6h1v9d`.

#### New states (15)

`D13-CONNECTIONS/no-rights`, `D13-CONNECTIONS/forum-stopped`, `D13-ACTIVITY/ended-forum-moved`.
After the move: `D13-REVOKE/confirm-`, `not-sent-` and `confirmed-` for `hotel-moved`, `hotel-declined`, `shop-moved` (9); `D13-CONNECTIONS/moved-hotel-ended`, `moved-declined-hotel-ended`, `moved-shop-ended`.

#### Open

- After the move a grant alone cannot be ended, only the connection; an overdue service is not drawn there. A list after such an end offers no second stop: every stop after the move is at 09:20.
- The recorded pages after the move have only the event of the check, as `confirmed-forum-moved` had.
- After every grant or all access is ended, "What Atlas did before" still opens the history of 29 Dec. It lists actions, not active rights.
- `D13-REVOCATION/overdue` still opens the general appeal (D13-T-014): the registry requires that step.

### Round 6, D14 and D15

Nothing was built, typechecked, linted or rendered. Checked by text scans (brackets, three languages per text, ids against the inventory, label lengths) and by `apply_inv.py` without `--write`: 0 problems, 0 dead ends with all patches present.
Files: `d14` = design/preview/src/app/copy/d14.ts, `d15` = .../d15.ts, `inv` = inv/r6-d14-d15.json.

| ID | What was done | Files |
|---|---|---|
| D15-W-001 | "Not copied" now says "Secrets, rating". Each service that accepted has a row "Given again by you" with the right and the day: forum reading and drafts 29 Dec, hotel one stay up to 300.00 EUR 29 Dec, shop orders up to 50.00 EUR in total 30 Dec. `plan` says what you will be asked to give again and what needs a new decision. `two-of-three` says the shop's grant waits for the shop. `completed` and `completed-declined` say the forum's order right and the flights grant were not given again | d15 |
| D14-W-001 | No-answer and withdrawn pages for admit, refuse, local mode, attest, handover and start of the move. Follow-up: the same for every other final action of D14 and D15, listed under New states. Left to their fixers: D10-AGENT/pause-confirm, D10-INSTANCES/suspend-confirm, D16-PROFILES/downgrade and upgrade | d14, d15, inv |
| D14-W-002 | Every state of the registration appeal is Elin Sato's, in Fernhill Labs, under Revocations. `registration-in-review` says "You wrote" | d14 |
| D14-W-003 | The block also closes "orders in its shop" | d14 |
| D15-W-002 | 8 receipts on `close-confirm` and `deletion` | d15 |
| D09-V-004 | New `imported-first`: Tally and Pilot, Test, no role, key not proved; Beacon is named as failed, with the way back to the report. D09-IMPORT/report `agents` leads there; `retry-unfinished` is unchanged. `imported` led through re-attestation back to the list without the records, so its two actions are replaced by "Open the import report" | d15, inv |
| Ledger's suspended right | Kept as you changed it. No text of D14 or D15 still says that issuing is suspended | - |
| P3 "What you entered is kept" | Gone from `suspend-not-sent` and `stop-not-sent`; the new pages without a form do not say it either | d14, d15 |
| P3 hotel-withdrawn | Opens D13-REVOCATION/conflict (checked 12:06, the hotel's answer that was disputed), not the summary of 12:01 | inv |
| P3 file name | Shortened to `requests-22-dec.json` and `requests-10-min.json`, 20 letters each. Whether they fit one line at 320 is not seen | d14 |
| P3 D08-PRINT, 14:13 and 14:15 | Not mine: request 1 | - |
| D14-T-015 | Not changed: D06 staff open `late-in-review` too, and a withdrawal there would be offered to them | - |
| D13-T-014 | Not changed: path H4 requires D13-REVOCATION/overdue to open D14-APPEAL/compose | - |
| N-018 | Not changed: on purpose, see owner.md | - |

#### Requests

1. `d08b.ts` (dispute-packet): the print says "Facts as of 14:13" and holds an acknowledgment of 14:15. Give the acknowledgment its own time beside it, or leave it out.
2. `d11.ts`, SIGNIN/reconnect, row "Kept": "Reading and drafts, as you decided on 3 Nov 2026" goes against the decided fact. It should say: given again on 29 Dec 2026.
3. `d10.ts`, `movedTo`, row "Kept at the forum: Reading and drafts": should name what was given again: forum 29 Dec, hotel one stay up to 300.00 EUR 29 Dec, shop up to 50.00 EUR in total 30 Dec (the last one not on `moved-declined`).

#### New states (35), page files needed

- D14-POLICY: admit-not-sent, admit-withdrawn, refuse-not-sent, refuse-withdrawn
- D15-ORG-AGENTS: imported-first, handover-not-sent, handover-withdrawn, attest-not-sent, attest-withdrawn
- D15-ISSUERS: local-not-sent, local-withdrawn
- D15-MIGRATION: start-not-sent, start-withdrawn

Added by the follow-up (22):

- D14-APPEAL: withdraw-not-sent, late-withdraw-not-sent, hotel-withdraw-not-sent, registration-withdraw-not-sent, evidence-withdraw-not-sent, reply-not-sent, independent-not-sent, independent-withdrawn, ask-not-sent, ask-withdrawn
- D15-ORG-AGENTS: refusal-not-sent, remind-not-sent
- D15-ISSUERS: local-off-not-sent, local-off-withdrawn, restore-not-sent, restore-withdrawn
- D15-MIGRATION: finish-not-sent
- D15-PRIVACY: export-not-sent, export-withdrawn
- D15-DIRECTORY-SYNC: map-not-sent, map-withdrawn, sync-not-sent

Only "send again", no withdrawal: withdrawing an appeal (it is itself the withdrawal), the reply to the reviewer (the appeal can be withdrawn there), refusing the handover (accepting stays open), the reminder, finishing the move, the synchronization.

#### Final actions left without a page

- D15-MIGRATION/two-of-three `resume`: the page it starts from already says that it is not known whether the request reached the shop, and that asking again never moves the connection twice.
- D14-MODERATION/own-case `decide` and D15-ORG-AGENTS/self-approval `approve`: held, they cannot be pressed.
- D15-PRIVACY/close-confirm `export`: the no-answer page of that screen names the closing, and the export has its own from `requests`. The same holds for `export` on `empty`, `partial` and `stale`.
- Reads and steps that change nothing: preview, verify, print, download, simulate, compare, check an issuer, refresh.

#### Facts invented

Times of withdrawal on 29 Dec: admission or refusal 14:14, local mode 14:16, move 14:26, attestation 14:31, handover 13:58, export 14:23, mapping of the group 14:20, trust in the new key 14:22, turning local mode off 14:40, the reviewer's request 16:32; on 30 Dec the second appeal 10:32. When the move was withdrawn, no service had decided yet.

#### Open and risks

- While turning local mode off is unknown, the page tells the reader to count on outside issuers being accepted again, the less protected of the two cases.
- The third parameter of `unanswered` in d14.ts was an unused text and is now `kept` (true by default). d15.ts is the only other file that uses it.
- `scan.py` cannot follow shared helpers; its "missing" and "not drawn" lines for D14 were read by hand.

### D05 to D09 and the detector, answered by the integrator

Nothing was built or rendered here. Checked by the next CI run.

| ID | What was done | Files |
|---|---|---|
| D05-W-001 | The directory page names the synchronization of 13:23 and the member who came after it, so it agrees with the list | d05c.ts |
| D05-W-002 | The withdrawn rollback no longer says how many minutes are left | d05c.ts |
| D05-W-003 | The copy of 13:23 says that the pause of writes, 12:44 to 13:30, is not shown on it | d05a.ts |
| D06-W-001 | The withdrawn switch says that eu-north serves since 12:43 and leads to that state | d06b.ts, inventory |
| D06-W-002 | "The other three services answer", in three languages | d06b.ts |
| D06-W-003 | The withdrawn resumption leads to the recovery page with the outcomes of 13:25 | d06b.ts, inventory |
| D07-W-001 | The suspended right of Ledger is to revoke an issue, so issuing a laptop contradicts nothing | d14.ts, d15.ts |
| D07-W-002 | The limit after the switch of the profile is that of connection version 4 | d07life.ts |
| D07-W-003 | `L-0412` and `T-5512` stay whole | site/spec.ts |
| D07-W-004 | The journal of the billing host has the delivery row of the renewal receipt | d07op.ts |
| D07-W-005 | The role is "Stores clerk", not a service agent of the organization; the count of three holds | hosts.ts |
| D10 to D13, last actions | The copy of the connections kept offline is of 14:20, after the order and the flight of 14:12 that it lists | d13.ts |
| D08, print of the dispute | The time beside "Freshness" is named as the reading of the charge; the acknowledgement of 14:15 keeps its own | d08b.ts |
| Run 52988527187, width | Shorter cells in the table of members | d05c.ts |
| Run 52988527187, gates 44d, 58, 59, 77 | Less text before the actions and in the demonstration of the home page, one object fewer in the head of the catalog, more rows in "Outcomes, not errors" and in "Three checks" | Home.astro, home.ts, catalog.ts, docs.ts, site.css |

### site, round 6

Nothing was built, linted, typechecked, tested or rendered. Text scan of the four edited .ts files (brackets, strings, three arguments of x()) and `apply_inv.py` without --write: 0 problems. Word counts below are estimates from the sources and the 1280 frames.

| ID | What was done | Files (design/preview/src/site/) |
|---|---|---|
| D03-W-001, K01 | Three articles: how a revocation works (K01 is its first section), try a policy, effective rights. Each ends with its product screen and "Needs a sign-in". The index, the tree of the docs and the search lead to them | copy/docs.ts, screens.ts, copy/shell.ts |
| Gate 77, D03-INTEGRATION/install | Under the commands three rows: checksum, provenance, SBOM, each with what it proves and when it fails. The long demonstration line of this section is now "Example commands." | copy/catalog.ts |
| D03-W-002 | At 24rem and below the name of a record is one step smaller and its gap to the stamp is 16 px, so "Расширение" should fit | site.css |
| D02-W-001 | The facts under the comparison continue its rows: one rule, no empty strip | site.css |
| site-N-009 | No edit. The link carries `?sample=quickstart`, and the verifier then checks that sample and names it "Quickstart: rcp-demo-0002". A frame of D03-VERIFY/idle cannot show it | |

#### New states
D03-DOCS/revocation, D03-DOCS/simulation, D03-DOCS/effective-rights (`inv/r6-site.json`). Re-targeted: D03-DOCS/index revocation, simulation, effective-rights, from D13-REVOCATION/summary-1-of-3, D05-POLICY-SIM/result, D12-GRANT/diverged. The registry requires none of the three old edges.

#### Facts from PRD.md
4.6, 4.7, K01 to K03: stored, applied, verified; overdue after 30 s; two fixed policy versions, anonymized sample; comparison every 15 minutes; an explicit ban comes first. Invented: the example table of effective rights (read, drafts, publish), after the K03 fixture.

#### Build risks
- The three page files under src/states/D03-DOCS do not exist yet; `to()` stops the build without them.
- Words in 900 px at 1440: about 80 at the densest place of the revocation article and of the install page.
- RU: "Моделирование политики" in the docs index is now "Симуляция политики", the word of D05.
