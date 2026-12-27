# PactLatch · Flows

Transitions between screens and systems, including refusal, errors and recovery. Every reference is a `screen_id/state_id` pair from
[`inventory.json`](inventory.json); each pair keeps its meaning across theme, language and width. Flows F-01 to F-12 are the eleven
journeys of AC-081 (lost response and lost ACK are separate flows).

Status: design in progress. No flow has been rendered or checked in CI yet.

## Rules that hold in every flow

1. The interface offers only the actions the server lists in `next_actions`. It never decides on its own that an action is possible.
2. Four axes are always shown separately and in this order: action, verification, delivery, group.
3. A changed offer voids the earlier decision. The change notice offers review and refusal; approval exists only on the new revision (`D01-APPROVE/changed-fee` → `D01-DIFF/fee-changed` → `D01-APPROVE/new-revision`).
4. Approval and refusal each take one activation and sit side by side. A reason for refusing is optional and comes after (`D01-DENY/denied` → `D01-DENY/reason`).
5. Nothing is approved from a message. Emails, agent messages and notices carry one link to the protected form (`D08-LINK/continue`).
6. After a decision is sent and the connection is lost, the interface reads the outcome and never resends (`D01-APPROVE/sent-unknown`).
7. After a session expires, the person returns to the same object and decides again; nothing is submitted for them (`D04-SIGNIN/session-expired`).
8. "No access" and "no such object" look the same and reveal nothing (`D01-APPROVE/forbidden`, `D06-SEARCH/empty`).
9. Redelivery resends a receipt; reconcile only reads; a dispute opens a case; compensation and "new operation" are new operations with their own decision. Each has its own label and screen.
10. External services: PactLatch designs its own side of the handoff, the return, the interruption and the error (`D07-EXT-CARRIER/handoff`). Their screens are not reproduced.
11. Every simulated state carries the Simulation mark, and every demo number is labeled as a demo number.

## Flow index

| Flow | Title | AC |
|---|---|---|
| [F-01](#f-01) | Connect a service to the first verified result with ACK | AC-002, AC-058, AC-081 |
| [F-02](#f-02) | Fee changes before payment | AC-019, AC-059, AC-066, AC-081 |
| [F-03](#f-03) | Refusal, and opening the link again | AC-060, AC-081 |
| [F-04](#f-04) | Revoke a grant before and after sending | AC-010, AC-061, AC-081 |
| [F-05](#f-05) | Partial result in a group | AC-019, AC-020, AC-026, AC-027, AC-081 |
| [F-06](#f-06) | Lost response and recovery | AC-033, AC-034, AC-081 |
| [F-07](#f-07) | Lost ACK and redelivery from dead_letter | AC-035, AC-036, AC-037, AC-073 |
| [F-08](#f-08) | Install a plugin to the first verified host operation (WooCommerce shown; the same four screens exist per host) | AC-053, AC-055, AC-081 |
| [F-09](#f-09) | First sign-in from an invitation | AC-081 |
| [F-10](#f-10) | Verify a receipt without the original chat | AC-039, AC-040, AC-041, AC-081 |
| [F-11](#f-11) | Search the documentation and reach a trial receipt | AC-068, AC-081 |
| [F-12](#f-12) | Check a performance report against its raw data | AC-067, AC-075, AC-076, AC-081 |
| [F-13](#f-13) | Same price, changed non-price terms | AC-021 |
| [F-14](#f-14) | A known difference and a missing required fact | AC-022 |
| [F-15](#f-15) | Two-person approval | AC-009 |
| [F-16](#f-16) | Offer expiry | AC-011 |
| [F-17](#f-17) | Link an agent, set limits, use up the budget | AC-006, AC-012 |
| [F-18](#f-18) | The source confirmed a different charge: dispute and compensation | AC-028, AC-030 |
| [F-19](#f-19) | Connect a private service unknown in advance (inventory issue) | AC-002, AC-025 |
| [F-20](#f-20) | Simulate, publish and roll back a policy | AC-063 |
| [F-21](#f-21) | Credentials and signing keys | AC-041, AC-042 |
| [F-22](#f-22) | Enable write and production | AC-003 |
| [F-23](#f-23) | Move configuration and history to a self-hosted install | AC-064 |
| [F-24](#f-24) | Cloud: organization lifecycle | none |
| [F-25](#f-25) | Temporary support access and its end | AC-005 |
| [F-26](#f-26) | External service: handoff, return, interruption and error | AC-003, AC-056 |
| [F-27](#f-27) | From a notification to the protected form | AC-005 |
| [F-28](#f-28) | Session expiry, loss of connection or rights, tab switch, re-entry | AC-059 |
| [F-29](#f-29) | Operator finds a disputed item by external ID | AC-062 |
| [F-30](#f-30) | Pause writes and recover after an incident | AC-024, AC-072, AC-073 |
| [F-31](#f-31) | Visitor: the first minute | AC-066 |
| [F-32](#f-32) | Export, then deletion by retention policy | AC-043 |
| [F-33](#f-33) | The agent tries to approve for the person | AC-006, AC-008, AC-032, AC-047 |
| [F-34](#f-34) | Host: update, disable, uninstall; WHMCS and Shopify specifics | AC-004, AC-054, AC-056 |
| [F-35](#f-35) | Site: not found, server error, offline, missing translation, no data | AC-069 |
| [F-36](#f-36) | Import from the prototype | AC-070 |

## Flows

<a id="f-01"></a>

### F-01 · Connect a service to the first verified result with ACK

AC: AC-002, AC-058, AC-081

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | developer | signs in | `D04-SIGNIN/default` |
| 2 | developer | lands on the first-run checklist | `D04-ONBOARD/service` |
| 3 | developer | chooses how to connect | `D05-CONNECT/method` |
| 4 | developer | imports the service schema | `D05-IMPORT/parsed` |
| 5 | developer | maps fields, errors, correlation and consent | `D05-MAP/fields` |
| 6 | developer | reviews the generated manifest difference | `D05-MAP/diff` |
| 7 | developer | runs the test operation | `D05-TEST/running` |
| 8 | developer | sees readback, receipt and ACK | `D05-TEST/passed-ack` |
| 9 | developer | checks the receipt locally | `D03-VERIFY/valid` |
| 10 | developer | exports the configuration without secrets | `D05-CONFIG-TRANSFER/exported` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| schema invalid or too large | `D05-IMPORT/invalid`, `D05-IMPORT/too-large` | Errors point to fields; nothing saved; fix and import again |
| a required fact is unmapped | `D05-MAP/incomplete` | Cannot be published until mapped |
| someone else saved a newer mapping | `D05-MAP/stale` | Draft kept; comparison offered |
| contract test fails | `D05-TEST/failed-contract`, `D05-TEST/readback-mismatch` | Step, expected and observed shown; back to mapping |
| ACK not received | `D05-TEST/ack-pending`, `D05-SUBSCRIPTIONS/test-failed` | The result is verified; recipient setup explains why there is no ACK |
| sandbox unreachable | `D05-TEST/sandbox-unreachable` | Nothing written; retry |
| write still locked | `D05-WRITE/locked-tests`, `D05-WRITE/forbidden` | The connection stays read-only until the owner enables write |
| checklist reopened on another device | `D04-ONBOARD/reopen` | Completed steps are kept |

<a id="f-02"></a>

### F-02 · Fee changes before payment

AC: AC-019, AC-059, AC-066, AC-081

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | agent | proposes a flight and asks the person to decide | `D08-AGENT-MSG/needs-decision` |
| 2 | user | gets the notification | `D08-EMAIL-DECISION/one-time` |
| 3 | user | opens the link and signs in | `D08-LINK/continue` |
| 4 | user | reads recipient, 199 EUR, deadline and consequences | `D01-APPROVE/one-time` |
| 5 | system | fee rises by 7 EUR while the offer is open | `D01-APPROVE/revised-while-reading` |
| 6 | user | sees agreed 199 EUR against now 206 EUR; old consent void; nothing charged | `D01-APPROVE/changed-fee` |
| 7 | user | reviews the paired differences | `D01-DIFF/fee-changed` |
| 8 | user | decides on the new revision | `D01-APPROVE/new-revision` |
| 9 | system | records the decision | `D01-APPROVE/submitting` |
| 10 | user | sees the verified result | `D01-RESULT/committed-match` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| the person refuses instead | `D01-DENY/denied`, `D08-AGENT-MSG/denied` | Terminal; the agent is told |
| the fee changes after approval, at execution | `D01-RESULT/review`, `D01-RECEIPT/review-no-effect` | Effect none; a new decision is needed |
| the new total no longer fits the standing grant | `D01-APPROVE/budget-exceeded` | A one-time decision is asked |
| the person wants different terms | `D01-REQUEST-NEW/confirm`, `D01-REQUEST-NEW/requested` | Agent is told to request a new offer |
| the offer expires during review | `D01-APPROVE/expired` | Approval unavailable; new terms can be requested |
| two tabs: decision made in the other one | `D01-APPROVE/decision-conflict`, `D01-APPROVE/already-decided` | Nothing recorded twice |
| visitor tries the same scene without an account | `D02-HOME/receipt-changed`, `D02-PLAYGROUND/flight-fee-changed` | Simulation, marked as such |

<a id="f-03"></a>

### F-03 · Refusal, and opening the link again

AC: AC-060, AC-081

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | user | opens the offer | `D01-APPROVE/one-time` |
| 2 | user | refuses with one activation | `D01-DENY/denied` |
| 3 | user | optionally adds a reason | `D01-DENY/reason` |
| 4 | agent | receives the terminal outcome | `D08-AGENT-MSG/denied` |
| 5 | user | gets a confirmation | `D08-EMAIL-RESULT/denied` |
| 6 | user | opens the old link later | `D01-DENY/reopen` |
| 7 | user | opens the receipt of the refusal | `D01-RECEIPT/refusal` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| the link is opened by someone else | `D01-APPROVE/forbidden` | No offer data shown |
| connection lost while refusing | `D01-DENY/offline`, `D01-DENY/error` | The recorded state is read from the server before anything else |
| refused inside a host page | `D07-EMBED-APPROVAL/returned-denied`, `D07-EMBED-STATUS/denied` | Host shows status only |

<a id="f-04"></a>

### F-04 · Revoke a grant before and after sending

AC: AC-010, AC-061, AC-081

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | user | opens My agents | `D04-AGENTS/active` |
| 2 | user | opens one grant | `D04-GRANT/active` |
| 3 | user | chooses to revoke and sees what stops and what was sent | `D04-REVOKE/confirm-one` |
| 4 | system | records the revocation | `D04-REVOKE/revoking` |
| 5 | user | sees remaining budget, stopped operations and sent commands | `D04-REVOKE/result` |
| 6 | user | opens an operation stopped before admission | `D01-RESULT/revoked-before-send` |
| 7 | user | opens a command that was already sent | `D01-RESULT/revoked-after-send` |
| 8 | user | gets a confirmation | `D08-EMAIL-GRANT/revoked` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| revoke every grant of one agent, or all access | `D04-REVOKE/confirm-agent`, `D04-REVOKE/confirm-all` | Same result screen |
| some sent commands have no confirmed outcome | `D04-REVOKE/result-unknown`, `D01-RESULT/pending-verification` | Outcome is established by readback; nothing is cancelled automatically |
| the grant has delegated children | `D04-GRANT/delegated` | Revoking the parent stops descendants |
| the agent keeps asking | `D08-AGENT-MSG/revoked` | Terminal answer |
| pause instead of revoke | `D04-GRANT/paused` | Reversible |

<a id="f-05"></a>

### F-05 · Partial result in a group

AC: AC-019, AC-020, AC-026, AC-027, AC-081

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | user | consents to partial mode separately | `D01-APPROVE/partial-consent` |
| 2 | system | one of three fees changes at execution | `D01-GROUP/partial-two-one` |
| 3 | user | opens the changed item | `D01-DIFF/one-of-three` |
| 4 | user | decides only on the unresolved item | `D01-APPROVE/new-revision` |
| 5 | user | sees the group completed | `D01-GROUP/completed` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| all three fees changed | `D01-GROUP/all-review`, `D01-DIFF/all-changed` | Zero reservations; only new decisions are offered |
| all-or-none in one transaction lacks stock | `D01-GROUP/all-or-none-rejected` | No effect in the whole group; the reason names the item |
| all-or-none across independent providers | `D01-APPROVE/all-or-none-unavailable` | Rejected before any effect; explicit partial offered |
| some items still in verification | `D01-GROUP/pending-items` | Per-item states |
| third item disputed | `D01-GROUP/two-done-one-disputed` | Result per item and compensation limits |

<a id="f-06"></a>

### F-06 · Lost response and recovery

AC: AC-033, AC-034, AC-081

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | user | approves | `D01-APPROVE/submitting` |
| 2 | system | the source accepts, the response is lost | `D01-RESULT/indeterminate` |
| 3 | agent | is told not to repeat | `D08-AGENT-MSG/indeterminate` |
| 4 | user | re-reads the status | `D01-RESULT/pending-verification` |
| 5 | system | readback confirms the effect | `D01-RESULT/committed-match` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| the connection drops on the person's side after sending | `D01-APPROVE/sent-unknown` | Outcome read from the server; never resent |
| readback proves no effect | `D01-RESULT/failed` | Proven absence of effect |
| the source returns an older revision | `D06-RECONCILE/stale`, `D06-OPERATION/pending-verification` | Stays pending |
| reconciliation deadline passes | `D01-RESULT/investigating`, `D06-INVESTIGATE/open` | Investigation with the service owner |
| operator re-reads | `D06-RECONCILE/confirm`, `D06-RECONCILE/match` | Reads only |
| source unavailable | `D06-RECONCILE/source-unavailable` | Unknown, neither zero stock nor failure |

<a id="f-07"></a>

### F-07 · Lost ACK and redelivery from dead_letter

AC: AC-035, AC-036, AC-037, AC-073

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | system | effect committed and verified; ACK missing | `D01-RESULT/committed-ack-pending` |
| 2 | operator | gets the alert on ACK age | `D06-MONITOR/ack-age` |
| 3 | operator | opens undelivered receipts | `D06-QUEUE/dead-letter` |
| 4 | operator | opens the delivery | `D06-REDELIVER/detail` |
| 5 | operator | confirms resending the same receipt | `D06-REDELIVER/confirm` |
| 6 | system | recipient acknowledges with the matching digest | `D06-REDELIVER/acknowledged` |
| 7 | operator | sees the queue shrinking | `D06-MONITOR/draining` |
| 8 | user | sees delivery acknowledged | `D01-RESULT/committed-match` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| recipient answers with another digest | `D06-REDELIVER/conflict`, `D05-SUBSCRIPTIONS/isolated` | Not acknowledged; endpoint isolated |
| recipient answers a plain 200 | `D06-REDELIVER/not-ack`, `D05-SUBSCRIPTIONS/unconfirmed` | Not acknowledged |
| no right to redeliver | `D06-REDELIVER/forbidden` | Separate right needed |
| recipient unreachable | `D06-REDELIVER/endpoint-down`, `D06-REDELIVER/retry-wait` | Next attempt time stated |
| visitor demo of the same case | `D02-PLAYGROUND/ack-lost`, `D02-PLAYGROUND/ack-recovered` | Effect count unchanged |

<a id="f-08"></a>

### F-08 · Install a plugin to the first verified host operation (WooCommerce shown; the same four screens exist per host)

AC: AC-053, AC-055, AC-081

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | developer | finds the integration | `D03-INTEGRATIONS/filtered` |
| 2 | developer | reads evidence level, limits and requirements | `D03-INTEGRATION/verified-local` |
| 3 | developer | follows the install steps | `D03-INTEGRATION/install` |
| 4 | host_admin | activates the package | `D07-WOO-SETUP/installed` |
| 5 | host_admin | connects to the instance in test mode | `D07-WOO-SETUP/connect` |
| 6 | host_admin | maps host roles | `D07-WOO-SETUP/permissions` |
| 7 | host_admin | the connection check passes | `D07-WOO-SETUP/check-ok` |
| 8 | host_admin | a draft order is prepared through Woo | `D07-WOO-OP/draft` |
| 9 | user | decides in the trusted surface | `D07-EMBED-APPROVAL/summary` |
| 10 | host_admin | sees the result confirmed from the stored order | `D07-WOO-OP/committed` |
| 11 | host_admin | reads the journal | `D07-WOO-LOG/entries` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| host version unsupported | `D07-WOO-SETUP/requirements-failed` | Nothing activated |
| connection check fails | `D07-WOO-SETUP/check-failed` | Each cause has its own fix |
| host role cannot configure | `D07-WOO-SETUP/forbidden` | Host capability missing |
| fee changed on the draft | `D07-WOO-OP/fee-changed`, `D07-EMBED-APPROVAL/changed` | Decision needed again |
| only the callback arrived | `D07-WOO-OP/signal`, `D07-WOO-OP/recheck` | Stored state is read before any result is shown |
| stored order differs | `D07-WOO-OP/mismatch` | Decision needed; nothing repeated |
| no built artifact yet | `D03-INTEGRATION/download-unavailable` | Build instructions |
| multisite | `D07-WP-SETUP/network`, `D07-WP-SETUP/site-scope` | Site scope named everywhere |

<a id="f-09"></a>

### F-09 · First sign-in from an invitation

AC: AC-081

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | user | opens the invitation | `D08-EMAIL-ACCESS/invite` |
| 2 | user | reads organization, role and environment | `D04-INVITE/valid` |
| 3 | user | continues to the identity provider | `D04-SIGNIN/to-idp` |
| 4 | user | returns signed in | `D04-SIGNIN/returned` |
| 5 | user | sees that they joined | `D04-INVITE/accepted` |
| 6 | user | chooses organization and environment | `D04-ORG-SELECT/list` |
| 7 | user | starts the checklist, or opens the cabinet | `D04-ONBOARD/service` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| invitation expired, used or withdrawn | `D04-INVITE/expired`, `D04-INVITE/used`, `D04-INVITE/revoked` | Ask the inviter |
| signed in with another identity | `D04-INVITE/forbidden` | Switch account |
| provider refuses or errors | `D04-SIGNIN/idp-denied`, `D04-SIGNIN/error` | Nothing changed |
| provider window closed | `D04-SIGNIN/interrupted`, `D04-SIGNIN/state-invalid` | Restart |
| cannot sign in at all | `D04-RECOVERY/request`, `D04-RECOVERY/idp-managed` | Text channel only |
| no organization, or organization unavailable | `D04-ORG-SELECT/empty`, `D04-ORG-SELECT/unavailable` | Receipts stay verifiable |
| a member without admin rights | `D04-HOME/empty` | Empty cabinet explains linking |

<a id="f-10"></a>

### F-10 · Verify a receipt without the original chat

AC: AC-039, AC-040, AC-041, AC-081

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | user | opens the receipt after signing in again | `D01-RECEIPT/effect-match` |
| 2 | user | exports it | `D08-EXPORT-RECEIPT/ready` |
| 3 | user | opens the verifier | `D03-VERIFY/idle` |
| 4 | user | chooses the file; it stays on the device | `D03-VERIFY/verifying` |
| 5 | user | sees issuer, time, effect, signature and freshness limits | `D03-VERIFY/valid` |
| 6 | developer | repeats the check in a terminal | `D08-CLI-VERIFY/valid` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| one field was modified | `D03-VERIFY/invalid`, `D08-CLI-VERIFY/invalid` | Authenticity not confirmed; reason stated |
| issuer key unknown | `D03-VERIFY/unknown-issuer`, `D03-VERIFY/trust-set`, `D08-CLI-VERIFY/unknown-issuer` | Keys inside the file are not trusted |
| receipt from before a key rotation | `D03-VERIFY/valid-archived-key`, `D08-CLI-VERIFY/archived-key` | Verified with the archived key |
| not a receipt | `D03-VERIFY/error`, `D03-VERIFY/too-large` | Nothing uploaded |
| no network | `D03-VERIFY/offline` | Works offline |
| unsigned or not yet signed | `D03-VERIFY/legacy-unsigned`, `D03-VERIFY/signature-pending` | Stated as such |
| facts too old | `D03-VERIFY/freshness-limited` | Signature valid; freshness limit shown |

<a id="f-11"></a>

### F-11 · Search the documentation and reach a trial receipt

AC: AC-068, AC-081

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | visitor | opens search | `D02-SHELL/search-open` |
| 2 | visitor | reads results | `D02-SHELL/search-results` |
| 3 | visitor | opens an article | `D03-DOCS/article` |
| 4 | visitor | copies a sample | `D03-DOCS/copied` |
| 5 | visitor | picks a quickstart route | `D03-QUICKSTART/routes` |
| 6 | visitor | follows the steps | `D03-QUICKSTART/steps` |
| 7 | visitor | compares with the expected receipt and ACK | `D03-QUICKSTART/result` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| nothing found | `D02-SHELL/search-empty` | Query kept; suggestions |
| search index unavailable | `D02-SHELL/search-unavailable` | Link to the docs index |
| older version selected | `D03-DOCS/old-version`, `D03-DOCS/missing-in-version` | Notice and nearest pages |
| page not translated | `D03-DOCS/untranslated`, `D02-SHELL/language-missing` | English body with a notice |
| clipboard unavailable | `D03-DOCS/copy-failed` | Sample selected for manual copy |
| a step fails | `D03-QUICKSTART/troubleshoot` | Diagnostics with exit codes |

<a id="f-12"></a>

### F-12 · Check a performance report against its raw data

AC: AC-067, AC-075, AC-076, AC-081

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | visitor | opens benchmarks | `D03-BENCHMARKS/methodology` |
| 2 | visitor | opens the labeled demonstration | `D03-BENCHMARKS/demo-labeled` |
| 3 | visitor | reads a report with its selectors | `D03-BENCHMARKS/report` |
| 4 | visitor | switches between equivalent control and separate sending | `D03-BENCHMARKS/control-switched` |
| 5 | visitor | downloads raw data and rerun commands | `D03-BENCHMARKS/raw` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| the target was not reached | `D03-BENCHMARKS/target-not-met` | Stated plainly with win shares |
| too few observations | `D03-BENCHMARKS/insufficient-data` | Count and status; no percentile |
| no equivalent control | `D03-BENCHMARKS/blocked` | BLOCKED |

<a id="f-13"></a>

### F-13 · Same price, changed non-price terms

AC: AC-021

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | user | reads the hotel offer | `D01-APPROVE/one-time` |
| 2 | system | free cancellation disappears at the same price | `D01-APPROVE/changed-nonprice` |
| 3 | user | reviews the difference | `D01-DIFF/nonprice-changed` |
| 4 | user | decides on the new revision | `D01-APPROVE/new-revision` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| the person refuses | `D01-DENY/denied` | Terminal |
| publication audience changes instead | `D01-APPROVE/changed-audience`, `D01-DIFF/audience-changed` | Decision needed |
| through an external lodging service | `D07-EXT-BOOKING/cancellation-paid` | Decision needed |
| visitor demo | `D02-PLAYGROUND/hotel-cancellation-removed` | Simulation |

<a id="f-14"></a>

### F-14 · A known difference and a missing required fact

AC: AC-022

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | user | opens the offer | `D01-APPROVE/missing-fact` |
| 2 | user | sees both the missing fact and the known difference | `D01-DIFF/missing-and-changed` |
| 3 | user | refreshes the facts | `D01-APPROVE/new-revision` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| the fact stays missing | `D01-RESULT/hold`, `D01-RECEIPT/unknown` | Verification unknown; nothing executed |
| facts refreshed into a new operation | `D01-RESULT/superseded` | Old attempt closed as superseded and linked |
| exchange rate missing | `D01-APPROVE/rate-missing` | Approval unavailable |
| source does not answer | `D01-EVIDENCE/source-unavailable` | Last observation and its age |

<a id="f-15"></a>

### F-15 · Two-person approval

AC: AC-009

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | approver | gives the first approval | `D01-APPROVE/two-person-first` |
| 2 | approver | sees it recorded and waits | `D01-APPROVE/two-person-waiting` |
| 3 | approver | the second person is notified | `D08-EMAIL-DECISION/second-approver` |
| 4 | approver | the second person decides | `D01-APPROVE/two-person-second` |
| 5 | system | the operation is admitted | `D01-RESULT/queued` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| the same person tries to give the second approval | `D01-APPROVE/two-person-same-person` | Blocked until a different person decides |
| the second person refuses | `D01-RESULT/denied` | Terminal |
| the revision changes in between | `D01-APPROVE/decision-conflict`, `D01-APPROVE/new-revision` | Both decide again on the new revision |
| the offer expires while waiting | `D01-APPROVE/expired` | New terms can be requested |

<a id="f-16"></a>

### F-16 · Offer expiry

AC: AC-011

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | user | sees the deadline approaching | `D01-APPROVE/expiring-soon` |
| 2 | system | the deadline is reached | `D01-APPROVE/expired` |
| 3 | user | asks for new terms | `D01-REQUEST-NEW/confirm` |
| 4 | user | is told the request was sent | `D01-REQUEST-NEW/requested` |
| 5 | user | decides on the new offer | `D01-APPROVE/new-revision` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| reminder by email | `D08-EMAIL-DECISION/expiring` | Link to the protected form |
| new terms cannot be requested | `D01-REQUEST-NEW/unavailable` | Reason stated |
| expired after approval, before admission | `D01-RESULT/expired` | No effect |
| fare deadline at a carrier | `D07-EXT-CARRIER/fare-expired` | New terms |

<a id="f-17"></a>

### F-17 · Link an agent, set limits, use up the budget

AC: AC-006, AC-012

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | agent | asks to be linked | `D08-AGENT-MSG/needs-decision` |
| 2 | user | reviews who asks and for what | `D04-GRANT-NEW/review` |
| 3 | user | sets limits | `D04-GRANT-NEW/limits` |
| 4 | user | sees what policy reduced | `D04-GRANT-NEW/policy-narrowed` |
| 5 | user | confirms the exact grant | `D04-GRANT-NEW/confirm` |
| 6 | user | sees the grant | `D04-GRANT/active` |
| 7 | system | an order runs under the grant; the basis is in history | `D01-HISTORY/basis` |
| 8 | user | is told the budget is nearly used | `D08-EMAIL-GRANT/budget-low` |
| 9 | user | the next order needs a decision | `D01-APPROVE/budget-exceeded` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| the person refuses the link | `D04-GRANT-NEW/denied` | Terminal answer to the agent |
| the link request expires | `D04-GRANT-NEW/expired` | Nothing granted |
| the agent asks beyond its scope | `D08-AGENT-MSG/out-of-scope` | Refused before any effect |
| a standing grant is proposed at decision time | `D01-APPROVE/standing-grant` | Distinct from one-time |
| organization suspends the agent | `D04-GRANT/org-suspended`, `D05-AGENT-APPS/suspended` | Stated as not the person's action |

<a id="f-18"></a>

### F-18 · The source confirmed a different charge: dispute and compensation

AC: AC-028, AC-030

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | system | readback shows a different charge | `D01-RESULT/committed-mismatch` |
| 2 | user | is told | `D08-EMAIL-RESULT/mismatch` |
| 3 | user | compares agreed and observed | `D01-DIFF/observed-mismatch` |
| 4 | user | opens a dispute | `D01-DISPUTE/compose` |
| 5 | user | sees the reference | `D01-DISPUTE/submitted` |
| 6 | operator | opens the operation | `D06-OPERATION/mismatch` |
| 7 | operator | works on the dispute | `D06-DISPUTE/open` |
| 8 | operator | checks which compensation is allowed | `D06-COMPENSATE/eligible` |
| 9 | operator | requests it; it needs its own decision | `D06-COMPENSATE/awaiting-authority` |
| 10 | user | decides on the compensation | `D01-APPROVE/compensation` |
| 11 | operator | sees it confirmed | `D06-COMPENSATE/completed` |
| 12 | user | sees the dispute resolved | `D01-DISPUTE/resolved-compensated` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| no compensation is described | `D06-COMPENSATE/not-allowed`, `D01-DISPUTE/resolved-unchanged` | Reasons and facts shown |
| compensation not confirmed | `D06-COMPENSATE/failed`, `D06-OPERATION/needs-attention`, `D01-GROUP/needs-attention` | First effect stays visible |
| only some items can be compensated | `D06-COMPENSATE/partial-scope` | Limits per item |
| waiting for the source | `D06-DISPUTE/awaiting-source`, `D06-DISPUTE/escalated` | State and age |

<a id="f-19"></a>

### F-19 · Connect a private service unknown in advance (inventory issue)

AC: AC-002, AC-025

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | developer | imports the schema | `D05-IMPORT/upload` |
| 2 | developer | sees the operations found | `D05-IMPORT/parsed` |
| 3 | developer | maps the issue operation | `D05-MAP/operation` |
| 4 | developer | tests the last unit under contention | `D05-TEST/last-unit` |
| 5 | developer | tests revoking the issue | `D05-TEST/issue-revoked` |
| 6 | developer | publishes the manifest | `D05-MANIFEST/publish-confirm` |
| 7 | owner | enables write | `D05-WRITE/confirm` |
| 8 | owner | sees write enabled | `D05-WRITE/enabled` |
| 9 | developer | sees the action in the catalogue | `D05-ACTIONS/list` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| the source has no retry protection | `D05-WRITE/unsupported`, `D05-ACTIONS/capability-removed` | Automatic write stays off |
| runtime without public ingress | `D07-PRIVATE-SETUP/no-ingress`, `D07-PRIVATE-SETUP/offline-packages` | Local runtime |
| in the host itself | `D07-PRIVATE-OP/last-unit`, `D07-PRIVATE-OP/issue-revoked` | Same contracts |
| a provider update breaks the mapping | `D05-MANIFEST/blocked-mapping`, `D05-MANIFEST/rollback` | Writes blocked; rollback as a new version |
| from the terminal | `D08-CLI-CONNECTOR/init-ok`, `D08-CLI-CONNECTOR/test-pass` | Equivalent CLI |

<a id="f-20"></a>

### F-20 · Simulate, publish and roll back a policy

AC: AC-063

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | admin | opens policies | `D05-POLICIES/list` |
| 2 | admin | edits a draft | `D05-POLICY-EDIT/editing` |
| 3 | admin | compares it with the published version | `D05-POLICY-EDIT/compare` |
| 4 | admin | runs the simulation | `D05-POLICY-SIM/ready` |
| 5 | admin | reads which decisions would change | `D05-POLICY-SIM/result` |
| 6 | admin | publishes | `D05-POLICY-PUBLISH/confirm` |
| 7 | admin | sees it published | `D05-POLICY-PUBLISH/published` |
| 8 | admin | rolls back | `D05-POLICY-PUBLISH/rollback-confirm` |
| 9 | admin | sees the rollback as a new version | `D05-POLICY-PUBLISH/rolled-back` |
| 10 | admin | reads both versions and authors | `D05-POLICIES/history` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| validation error | `D05-POLICY-EDIT/invalid` | Pointers to fields |
| someone published meanwhile | `D05-POLICY-EDIT/stale` | Draft kept |
| no decision would change | `D05-POLICY-SIM/no-impact` | Stated |
| simulation fails | `D05-POLICY-SIM/failed` | Business data untouched |

<a id="f-21"></a>

### F-21 · Credentials and signing keys

AC: AC-041, AC-042

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | developer | creates a test credential | `D05-CREDENTIALS/create` |
| 2 | developer | sees the secret once | `D05-CREDENTIALS/reveal-once` |
| 3 | developer | returns and cannot see it again | `D05-CREDENTIALS/revealed-closed` |
| 4 | developer | rotates it | `D05-CREDENTIALS/rotate-confirm` |
| 5 | developer | old and new overlap until a stated time | `D05-CREDENTIALS/rotated` |
| 6 | admin | plans a signing key rotation | `D05-SIGNING-KEYS/rotation` |
| 7 | user | an older receipt still verifies | `D03-VERIFY/valid-archived-key` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| live credential before production | `D05-CREDENTIALS/live-locked` | Production must be enabled first |
| key service unavailable | `D05-SIGNING-KEYS/kms-unavailable`, `D01-RECEIPT/signature-pending`, `D01-RESULT/signature-pending` | Nothing repeated |
| immediate revoke | `D05-CREDENTIALS/revoke-confirm` | Dependent clients named |

<a id="f-22"></a>

### F-22 · Enable write and production

AC: AC-003

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | owner | sees write locked | `D05-WRITE/locked-tests` |
| 2 | developer | passes the contract tests | `D05-TEST/passed-ack` |
| 3 | owner | enables write | `D05-WRITE/confirm` |
| 4 | owner | opens the production prerequisites | `D05-PRODUCTION/checklist` |
| 5 | owner | confirms | `D05-PRODUCTION/confirm` |
| 6 | owner | sees production enabled | `D05-PRODUCTION/enabled` |
| 7 | owner | the frame now names the live environment | `D04-SHELL/live` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| not the owner | `D05-PRODUCTION/forbidden`, `D05-WRITE/forbidden` | Stated |
| prerequisites missing | `D05-PRODUCTION/blocked` | Listed with links |
| switching environments | `D04-SHELL/switch-confirm` | Secrets and decisions are not shared |

<a id="f-23"></a>

### F-23 · Move configuration and history to a self-hosted install

AC: AC-064

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | admin | exports configuration and history without secrets | `D05-CONFIG-TRANSFER/export` |
| 2 | admin | downloads the export | `D05-CONFIG-TRANSFER/exported` |
| 3 | admin | reads the install options | `D02-SELFHOST/default` |
| 4 | admin | imports into the new installation | `D05-CONFIG-TRANSFER/import` |
| 5 | admin | reviews preserved identifiers and conflicts | `D05-CONFIG-TRANSFER/import-review` |
| 6 | admin | sets each secret again | `D05-CONFIG-TRANSFER/secrets-required` |
| 7 | admin | works locally without the cloud | `D05-CONFIG-TRANSFER/imported` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| file invalid | `D05-CONFIG-TRANSFER/import-invalid` | Nothing imported |
| cloud area in a self-hosted install | `D06-CLOUD-ORGS/self-host` | Does not exist; no license check |

<a id="f-24"></a>

### F-24 · Cloud: organization lifecycle

AC: none

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | cloud_operator | creates an organization | `D06-CLOUD-ORGS/create` |
| 2 | cloud_operator | reads quotas and region | `D06-CLOUD-ORG/active` |
| 3 | cloud_operator | changes limits | `D06-CLOUD-ORG/limit` |
| 4 | cloud_operator | suspends | `D06-CLOUD-ORG/suspend-confirm` |
| 5 | cloud_operator | sees it suspended | `D06-CLOUD-ORG/suspended` |
| 6 | cloud_operator | exports its data | `D06-CLOUD-ORG/export-ready` |
| 7 | cloud_operator | deletes with the exact name typed | `D06-CLOUD-ORG/delete-confirm` |
| 8 | cloud_operator | deletion is scheduled | `D06-CLOUD-ORG/deletion-scheduled` |
| 9 | cloud_operator | deleted; receipts stay verifiable | `D06-CLOUD-ORG/deleted` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| a member opens the suspended organization | `D04-ORG-SELECT/unavailable` | Receipts stay verifiable |
| quota reached | `D05-QUOTAS/exceeded`, `D08-AGENT-MSG/rate-limited` | Refused before admission |
| deletion cancelled in time | `D06-CLOUD-ORG/active` | Back to active |
| platform update | `D06-CLOUD-ORG/update` | Planned, in progress or rolled back |

<a id="f-25"></a>

### F-25 · Temporary support access and its end

AC: AC-005

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | owner | grants access with scope, duration and reason | `D06-SUPPORT-ACCESS/grant` |
| 2 | owner | sees it active until a stated time | `D06-SUPPORT-ACCESS/active` |
| 3 | support | works under a banner with masked data | `D06-SUPPORT-SESSION/active` |
| 4 | owner | everyone in the organization sees the banner | `D04-SHELL/support-present` |
| 5 | system | the time runs out | `D06-SUPPORT-ACCESS/expired` |
| 6 | support | the session closes | `D06-SUPPORT-SESSION/ended` |
| 7 | owner | reads what support viewed | `D06-SUPPORT-ACCESS/audit` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| support opens an organization without a grant | `D06-SUPPORT-SESSION/forbidden` | Nothing shown |
| access ended early | `D06-SUPPORT-ACCESS/revoked` | Session closes |
| notifications | `D08-EMAIL-ADMIN/support-granted`, `D08-EMAIL-ADMIN/support-ended` | Text only |

<a id="f-26"></a>

### F-26 · External service: handoff, return, interruption and error

AC: AC-003, AC-056

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | user | reads the support level and the boundary | `D07-EXT-CARRIER/level` |
| 2 | user | leaves to the official service | `D07-EXT-CARRIER/handoff` |
| 3 | user | returns | `D07-EXT-CARRIER/returned` |
| 4 | system | reserved, not paid | `D07-EXT-CARRIER/reserved` |
| 5 | system | paid, ticket not issued | `D07-EXT-CARRIER/paid` |
| 6 | system | ticket issued | `D07-EXT-CARRIER/ticketed` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| came back without completing | `D07-EXT-CARRIER/interrupted` | Still pending; nothing assumed |
| the external service reports an error | `D07-EXT-CARRIER/external-error` | Shown as theirs |
| only reading is allowed | `D07-EXT-CARRIER/observe-only`, `D03-INTEGRATION/write-unavailable` | Dated receipt, no write |
| payment by card | `D07-EXT-BILLING/hosted-form` | Provider's hosted form; no card data collected |
| publication platforms | `D07-EXT-META/processing`, `D07-EXT-META/published`, `D07-EXT-YOUTUBE/visibility-decision` | Upload, processing and publication are distinct |
| other profiles | `D07-EXT-BOOKING/level`, `D07-EXT-GOOGLE/level`, `D07-EXT-YANDEX/level`, `D07-EXT-COMMERCE/level`, `D07-EXT-UNKNOWN/level` | Same boundary screens |

<a id="f-27"></a>

### F-27 · From a notification to the protected form

AC: AC-005

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | user | sees a decision in the notification center or by email | `D08-INBOX/decision` |
| 2 | user | opens the link | `D08-LINK/continue` |
| 3 | user | signs in | `D04-SIGNIN/default` |
| 4 | user | returns to the linked object | `D04-SIGNIN/returned` |
| 5 | user | decides in the protected form | `D01-APPROVE/one-time` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| link expired or used | `D08-LINK/expired`, `D08-LINK/used` | The object is still reachable after sign-in |
| signed in as another person | `D08-LINK/forbidden` | Nothing shown |
| no connection | `D08-LINK/offline` | Nothing is approved from a link |
| email undeliverable | `D08-NOTIF-PREFS/email-problem` | In-app delivery kept |
| repeated events | `D08-INBOX/grouped` | One entry with a count |
| a live notice while working | `D08-LIVE-NOTICE/decision`, `D08-LIVE-NOTICE/revised` | No sound; focus not moved |

<a id="f-28"></a>

### F-28 · Session expiry, loss of connection or rights, tab switch, re-entry

AC: AC-059

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | user | the session is about to expire | `D04-SHELL/session-expiring` |
| 2 | user | the session expires mid-decision | `D04-SIGNIN/session-expired` |
| 3 | user | returns to the offer; nothing was submitted | `D01-APPROVE/one-time` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| connection lost before sending | `D01-APPROVE/offline` | Nothing sent |
| connection lost after sending | `D01-APPROVE/sent-unknown` | Outcome read from the server |
| rights lost before the request | `D01-APPROVE/forbidden` | No data shown |
| rights lost after the request | `D01-RESULT/forbidden` | The decision stays in history for those who may read it |
| returned to the tab after a revision | `D01-APPROVE/revised-while-reading` | Old action disabled |
| data older than the freshness limit | `D01-APPROVE/stale`, `D01-EVIDENCE/stale` | Age stated |
| opened on another device | `D04-HOME/reopen`, `D01-HISTORY/reopen` | Same pending decisions and history |
| operator returns to the queue | `D06-QUEUE/reopen` | Filters, position and focus restored |

<a id="f-29"></a>

### F-29 · Operator finds a disputed item by external ID

AC: AC-062

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | operator | filters the queue | `D06-QUEUE/filtered` |
| 2 | operator | searches by the provider's ID | `D06-SEARCH/external` |
| 3 | operator | opens the item, masked | `D06-OPERATION/item` |
| 4 | operator | asks to unmask with a reason | `D06-OPERATION/unmask-confirm` |
| 5 | operator | sees the fields for this view | `D06-OPERATION/unmasked` |
| 6 | operator | re-reads the source | `D06-RECONCILE/confirm` |
| 7 | operator | the readback confirms | `D06-RECONCILE/match` |
| 8 | operator | returns to the same place in the queue | `D06-QUEUE/reopen` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| no match in this scope | `D06-SEARCH/empty` | Other scopes are never revealed |
| several matches | `D06-SEARCH/several` | Choose |
| no right to unmask | `D06-OPERATION/unmask-denied` | Stated |
| role may not re-read | `D06-RECONCILE/forbidden` | Stated |
| the view is recorded | `D05-AUDIT/sensitive-view` | Audit entry |

<a id="f-30"></a>

### F-30 · Pause writes and recover after an incident

AC: AC-024, AC-072, AC-073

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | operator | gets an alert with a runbook link | `D06-MONITOR/alert` |
| 2 | operator | pauses writes for a scope | `D06-CONTROLS/pause-confirm` |
| 3 | operator | sees the pause | `D06-CONTROLS/paused` |
| 4 | operator | everyone sees the banner | `D04-SHELL/writes-paused` |
| 5 | operator | a possible loss window is reported | `D06-RECOVERY/window` |
| 6 | system | balances, receipt IDs, offsets and indeterminate operations are compared | `D06-RECOVERY/reconciling` |
| 7 | operator | reconciled | `D06-RECOVERY/reconciled` |
| 8 | operator | resumes writes | `D06-CONTROLS/resume-confirm` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| discrepancies found | `D06-RECOVERY/discrepancies`, `D06-INVESTIGATE/open` | Affected operations stay blocked |
| change feed gap | `D06-MONITOR/cdc-gap` | Unconfirmed data cannot permit writes |
| someone asks to mark success by hand | `D06-INVESTIGATE/no-manual-success` | An outcome needs evidence |
| source down | `D06-MONITOR/source-down` | Stated |

<a id="f-31"></a>

### F-31 · Visitor: the first minute

AC: AC-066

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | visitor | reads the promise and the two entry actions | `D02-HOME/default` |
| 2 | visitor | changes the fee on the interactive receipt | `D02-HOME/receipt-changed` |
| 3 | visitor | opens the playground | `D02-PLAYGROUND/flight` |
| 4 | visitor | raises the fee | `D02-PLAYGROUND/flight-fee-changed` |
| 5 | visitor | opens the JSON | `D02-PLAYGROUND/json` |
| 6 | visitor | goes on to integrate | `D03-QUICKSTART/routes` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| no JavaScript | `D02-HOME/no-script`, `D02-PLAYGROUND/text-walkthrough` | Static comparison and text walkthrough |
| engine loading or failed | `D02-PLAYGROUND/loading`, `D02-PLAYGROUND/error` | Text walkthrough offered |
| reduced motion | `D02-HOME/reduced-motion` | No animation |
| other scenarios | `D02-PLAYGROUND/hotel`, `D02-PLAYGROUND/order`, `D02-PLAYGROUND/publication`, `D02-PLAYGROUND/retries`, `D02-PLAYGROUND/missing-fact` | Each with reset |

<a id="f-32"></a>

### F-32 · Export, then deletion by retention policy

AC: AC-043

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | auditor | requests an export | `D06-EXPORT/request` |
| 2 | system | the export is prepared | `D06-EXPORT/queued` |
| 3 | auditor | downloads it within 24 hours | `D06-EXPORT/ready` |
| 4 | admin | deletes by policy | `D06-RETENTION/delete-confirm` |
| 5 | admin | sees what was removed and which marker stays | `D06-RETENTION/deleted` |
| 6 | user | the receipt shows the payload as removed | `D01-RECEIPT/payload-deleted` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| export limited to the scope | `D06-EXPORT/scope-limited` | Excluded parts named |
| export expired or failed | `D06-EXPORT/expired`, `D06-EXPORT/failed` | Request again |
| legal hold | `D06-RETENTION/legal-hold` | Deletion blocked for the scope |
| from the terminal | `D08-CLI-EXPORT/ok`, `D08-CLI-EXPORT/not-found` | Same message for not found and out of scope |

<a id="f-33"></a>

### F-33 · The agent tries to approve for the person

AC: AC-006, AC-008, AC-032, AC-047

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | agent | asks the person to decide | `D08-AGENT-MSG/needs-decision` |
| 2 | agent | passes its own approval flag; it is refused | `D08-AGENT-MSG/attempt-rejected` |
| 3 | user | the history records the attempt | `D01-HISTORY/agent-attempt-ignored` |
| 4 | user | the form still waits for the person | `D01-APPROVE/one-time` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| request outside the grant | `D08-AGENT-MSG/out-of-scope` | No private data |
| same key with another meaning | `D08-AGENT-MSG/key-conflict` | First result unchanged |
| admission limit reached | `D08-AGENT-MSG/rate-limited` | Retry time stated |
| state unknown to the client | `D08-AGENT-MSG/unsupported-state` | Execution blocked with the reason |
| no candidate fits | `D08-AGENT-MSG/unavailable`, `D01-RESULT/unavailable` | Reason stated |

<a id="f-34"></a>

### F-34 · Host: update, disable, uninstall; WHMCS and Shopify specifics

AC: AC-004, AC-054, AC-056

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | host_admin | sees an update | `D07-WHMCS-LIFE/update-available` |
| 2 | host_admin | updates | `D07-WHMCS-LIFE/updated` |
| 3 | host_admin | a renewal needs its own confirmation | `D07-WHMCS-OP/renewal` |
| 4 | host_admin | the hook is only a signal | `D07-WHMCS-OP/signal` |
| 5 | host_admin | payment confirmed from the stored status | `D07-WHMCS-OP/payment-confirmed` |
| 6 | host_admin | disables: new commands stop first | `D07-WHMCS-LIFE/disable-confirm` |
| 7 | host_admin | disabled, history kept | `D07-WHMCS-LIFE/disabled` |
| 8 | host_admin | uninstalls | `D07-WHMCS-LIFE/removed` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| update fails | `D07-WHMCS-LIFE/update-failed` | Previous version restored |
| update breaks the mapping | `D07-WHMCS-LIFE/mapping-incomplete` | Writes blocked; history readable |
| duplicate or foreign event | `D07-WHMCS-OP/duplicate-event`, `D07-WHMCS-OP/foreign-account` | One effect; refused |
| evidence level | `D07-WHMCS-SETUP/contract-only`, `D03-INTEGRATION/contract-only` | Never shown as certified |
| Shopify | `D07-SHOPIFY-SETUP/oauth`, `D07-SHOPIFY-SETUP/oauth-denied`, `D07-SHOPIFY-LIFE/access-revoked`, `D07-SHOPIFY-LIFE/data-deleted` | OAuth install, revoke and data deletion |
| other hosts | `D07-DRUPAL-LIFE/disabled`, `D07-JOOMLA-LIFE/disabled`, `D07-MAGENTO-LIFE/disabled`, `D07-PRESTA-LIFE/disabled`, `D07-CMS-LIFE/disabled`, `D07-PRIVATE-LIFE/disabled`, `D07-WP-LIFE/disabled`, `D07-WOO-LIFE/disabled` | Same lifecycle |

<a id="f-35"></a>

### F-35 · Site: not found, server error, offline, missing translation, no data

AC: AC-069

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | visitor | opens an unknown address | `D02-404/default` |
| 2 | visitor | switches language on that page | `D02-SHELL/language` |
| 3 | visitor | goes home | `D02-HOME/default` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| server failure | `D02-5XX/default` | Retry and status link |
| no network | `D02-OFFLINE/default` | Local verification and cached docs still work |
| page not translated | `D02-SHELL/language-missing` | English with a notice |
| no cloud, no releases yet | `D02-STATUS/empty`, `D02-RELEASES/none`, `D02-CLOUD/not-available` | Stated; nothing implied |
| legal text not yet verified | `D02-PRIVACY/pending-owner-review`, `D02-TERMS/pending-owner-review`, `D02-SECURITY/pending-owner-review` | Marked |

<a id="f-36"></a>

### F-36 · Import from the prototype

AC: AC-070

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | operator | inspects the old data | `D08-CLI-MIGRATE/inspect` |
| 2 | operator | reads the plan | `D08-CLI-MIGRATE/plan` |
| 3 | operator | applies with checkpoints | `D08-CLI-MIGRATE/apply` |
| 4 | operator | verifies parity | `D08-CLI-MIGRATE/verified` |
| 5 | user | an imported result is marked as unsigned | `D01-RECEIPT/legacy-unsigned` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| wrong environment | `D08-CLI-MIGRATE/wrong-environment` | Refused |
| unmatched subjects | `D08-CLI-MIGRATE/quarantined` | Isolated with a report |
| old open offers | `D01-APPROVE/expired`, `D01-REQUEST-NEW/confirm` | A new decision is needed |

## Appendix A · Where each operation state is shown

`draft` exists before an offer and has no screen of its own for the person.

| Operation state (PRD 4.3) | Person | Operator | Agent message | Email |
|---|---|---|---|---|
| offered, awaiting_approval | `D01-APPROVE/one-time` | `D06-QUEUE/all` | `D08-AGENT-MSG/needs-decision` | `D08-EMAIL-DECISION/one-time` |
| approved, queued | `D01-RESULT/queued` | `D06-QUEUE/all` | `D08-AGENT-MSG/waiting` | none |
| executing | `D01-RESULT/executing` | `D06-OPERATION/overview` | `D08-AGENT-MSG/waiting` | none |
| pending_verification | `D01-RESULT/pending-verification` | `D06-OPERATION/pending-verification` | `D08-AGENT-MSG/indeterminate` | `D08-EMAIL-RESULT/indeterminate` |
| indeterminate | `D01-RESULT/indeterminate` | `D06-OPERATION/indeterminate` | `D08-AGENT-MSG/indeterminate` | `D08-EMAIL-RESULT/indeterminate` |
| investigating | `D01-RESULT/investigating` | `D06-INVESTIGATE/open` | `D08-AGENT-MSG/indeterminate` | `D08-EMAIL-OPS/investigation` |
| hold | `D01-RESULT/hold` | `D06-QUEUE/review` | `D08-AGENT-MSG/unknown` | none |
| review | `D01-RESULT/review` | `D06-QUEUE/review` | `D08-AGENT-MSG/changed` | `D08-EMAIL-RESULT/review` |
| committed + match + acknowledged | `D01-RESULT/committed-match` | `D06-OPERATION/overview` | `D08-AGENT-MSG/committed` | `D08-EMAIL-RESULT/committed` |
| committed + match, delivery pending | `D01-RESULT/committed-ack-pending` | `D06-REDELIVER/detail` | `D08-AGENT-MSG/ack-pending` | `D08-EMAIL-RESULT/ack-pending` |
| committed + mismatch | `D01-RESULT/committed-mismatch` | `D06-OPERATION/mismatch` | `D08-AGENT-MSG/mismatch` | `D08-EMAIL-RESULT/mismatch` |
| committed, signature_pending | `D01-RESULT/signature-pending` | `D05-SIGNING-KEYS/kms-unavailable` | `D08-AGENT-MSG/committed` | none |
| sold_out | `D01-RESULT/sold-out` | `D06-OPERATION/overview` | `D08-AGENT-MSG/sold-out` | none |
| unavailable | `D01-RESULT/unavailable` | `D06-OPERATION/overview` | `D08-AGENT-MSG/unavailable` | none |
| expired | `D01-RESULT/expired` | `D06-OPERATION/overview` | `D08-AGENT-MSG/expired` | `D08-EMAIL-DECISION/expiring` |
| denied | `D01-RESULT/denied` | `D06-OPERATION/overview` | `D08-AGENT-MSG/denied` | `D08-EMAIL-RESULT/denied` |
| revoked | `D01-RESULT/revoked-before-send` | `D06-OPERATION/overview` | `D08-AGENT-MSG/revoked` | `D08-EMAIL-GRANT/revoked` |
| cancelled | `D01-RESULT/cancelled` | `D06-OPERATION/overview` | `D08-AGENT-MSG/waiting` | none |
| failed | `D01-RESULT/failed` | `D06-OPERATION/overview` | `D08-AGENT-MSG/failed` | none |

| Group status | Person |
|---|---|
| partial | `D01-GROUP/partial-two-one` |
| compensating | `D01-GROUP/compensating` |
| compensated | `D01-GROUP/compensated` |
| needs_attention | `D01-GROUP/needs-attention` |
| completed | `D01-GROUP/completed` |
| cancelled | `D01-GROUP/cancelled` |

| Delivery | Shown at |
|---|---|
| pending, sending | `D01-RECEIPT/delivery-pending` |
| retry_wait | `D06-REDELIVER/retry-wait` |
| acknowledged | `D06-REDELIVER/acknowledged` |
| dead_letter | `D01-RECEIPT/dead-letter` |
| sent_unconfirmed | `D01-RECEIPT/sent-unconfirmed` |

| Verification | Shown at |
|---|---|
| match | `D01-RECEIPT/effect-match` |
| mismatch before a write | `D01-RESULT/review` |
| mismatch after a write | `D01-RESULT/committed-mismatch` |
| unknown | `D01-RECEIPT/unknown` |
| pending | `D01-RESULT/pending-verification` |
