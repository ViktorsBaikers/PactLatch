# PactLatch · Flows

Transitions between screens and systems, including refusal, errors and recovery. Every reference is a `screen_id/state_id` pair from
[`inventory.json`](inventory.json); each pair keeps its meaning across theme, language and width. Flows F-01 to F-12 are the eleven
journeys of AC-081 (lost response and lost ACK are separate flows).

Status: design in progress, not accepted. Every state of D01 to D16 is drawn in the preview and checked by CI on every push ([what is drawn](#what-is-drawn)). F-01 to F-36 are the flows of the 1.4 inventory with the same IDs, titles and steps; the steps of F-04 and F-17 that stood on the three replaced cabinet screens are written with their successors in D12 and D13 (`migration.json` → `id_map`). The journeys and handoff paths of 2.1 follow them.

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

<a id="what-is-drawn"></a>

## What is drawn

Every applicable state of D01 to D16 has a page in the preview: 3,975 states on 224 screens. Whether a page renders clean is said by the `ci` run of its commit and by the `status` the inventory takes from that run.

The inventory holds 5,908 transitions (actions and events), 733 of them between groups. Every one leads to a drawn state; no page leads to the index of a group any more. A normal, busy or empty state has at least one action or event, or is one of the 86 states marked `end: true`, where the task is over and the page says so.

The answers to the repeated independent audit then added 357 states and 959 transitions, pointed 320 at another state and removed 93; a comparison of `inventory.json` with commit `19ac4dd` lists them.

The answers to the third independent audit added 328 more states and gave 78 states without an answer a title that claims no outcome; a comparison with commit `5642069` lists them.

Transitions of the earlier inventory that the pass before it removed or pointed elsewhere (1,790 were added, with 369 states):

| From | Action or event | Led to | Now |
|---|---|---|---|
| `D07-{HOST}-OP/mismatch` on all ten hosts | `review` | `D07-EMBED-APPROVAL/changed` | removed; the page now offers `dispute` (`…-OP/dispute`), `cancel` (`…-OP/cancel-confirm`) and `accept` (`…-OP/accepted`). On WooCommerce the registry's required way to the changed terms stays as `next-time`, worded as what the owner is asked before the next order |
| `D04-SIGNIN/returned` | `continue` | `D04-ORG-SELECT/list` | removed |
| `D05-CREDENTIALS/rotated` | `back` | `D05-CREDENTIALS/list` | removed |
| `D05-CREDENTIALS/live-locked` | `open` | `D05-PRODUCTION/checklist` | removed |
| `D09-RECOVERY/pending` | `confirmed` | `D09-RECOVERY/restored` | removed |
| `D10-TRANSFER/completed` | `open` | `D10-AGENT/overview` | removed |
| `D11-CONNECT/discovered` | `standalone` | `D11-REGISTER/review` | removed |
| `D11-CONNECT/discovered` | `delegated` | `D11-LINK/handoff` | removed |
| `D11-CONNECT/discovered` | `enterprise` | `D11-SERVICE-ROLE/assign` | removed |
| `D06-ENVIRONMENT/switched` | `recovery` | `D06-RECOVERY/window` | removed |
| `D06-ENVIRONMENT/incident` | `recovery` | `D06-RECOVERY/window` | removed |
| `D06-ENVIRONMENT/incident` | `controls` | `D06-CONTROLS/paused` | removed |
| `D01-DIFF/nonprice-changed` | `decide` | `D01-APPROVE/new-revision` | `D01-APPROVE/irreversible` |
| `D01-GROUP/two-done-one-disputed` | `dispute-item` | `D01-DISPUTE/compose` | `D01-DISPUTE/in-investigation` |
| `D04-ORG-SELECT/env` | `open` | `D04-HOME/default` | `D04-SHELL/test` |
| `D04-SHELL/session-expiring` | `extend` | `D04-SHELL/test` | `D04-HOME/needs-decision` |
| `D04-HOME/empty` | `agents` | `D04-AGENTS/empty` | `D09-AGENTS/no-connections` |
| `D05-TEST/last-unit` | `revoke-issue` | `D05-TEST/issue-revoked` | `D05-TEST/revoke-confirm` |
| `D05-CONFIG-TRANSFER/import-review` | `apply` | `D05-CONFIG-TRANSFER/secrets-required` | `D05-CONFIG-TRANSFER/apply-confirm` |
| `D06-QUEUE/review` | `open` | `D06-OPERATION/overview` | `D06-OPERATION/in-review` |
| `D06-REDELIVER/confirm` | `cancel` | `D06-REDELIVER/detail` | `D06-REDELIVER/ready` |
| `D06-CONTROLS/running` | `pause` | `D06-CONTROLS/pause-confirm` | `D06-CONTROLS/pause-scope` |
| `D06-RETENTION/subject` | `delete` | `D06-RETENTION/delete-confirm` | `D06-RETENTION/subject-delete-confirm` |
| `D06-SUPPORT-ACCESS/active` | `revoke` | `D06-SUPPORT-ACCESS/revoked` | `D06-SUPPORT-ACCESS/revoke-confirm` |
| `D06-SUPPORT-SESSION/active` | `queue` | `D06-QUEUE/all` | `D06-SUPPORT-SESSION/queue` |
| `D06-CLOUD-ORG/abuse-report` | `restrict` | `D06-CLOUD-ORG/restricted` | `D06-CLOUD-ORG/restrict-confirm` |
| `D09-AGENTS/first-run` | `connect-existing` | `D09-NEW/method` | `D09-NEW/connect-existing` |
| `D09-RECOVERY/start` | `submit` | `D09-RECOVERY/pending` | `D09-RECOVERY/confirm` |
| `D10-TRANSFER/incoming` | `accept` | `D10-TRANSFER/completed` | `D10-TRANSFER/accepted` |
| `D10-TRANSFER/incoming` | `decline` | `D10-TRANSFER/declined` | `D10-TRANSFER/refused` |
| `D11-SIGNIN/first` | `sign-out` | `D11-SIGNIN/repeat` | `D11-EMBED/both` |
| `D12-CONSENT/extension` | `grant` | `D12-CONSENT/partial-grant` | `D12-CONSENT/extension-granted` |
| `D13-REVOKE/preview` | `confirm` | `D13-REVOKE/confirmed` | `D13-REVOKE/confirm-scope` |
| `D06-SUPPORT-CASE/closed` | `delete` | `D06-SUPPORT-CASE/deleted` | `D06-SUPPORT-CASE/delete-confirm` |

"Register an agent" on the home page now opens `D09-AGENTS/first-run`, and `D02-HOME/what-the-site-sees` links to `D10-PASSPORT/recipient-forum`. The eight transitions of D04, D10 and D11 into D01 and D08 now lead to the drawn states: a decision that waits in the cabinet opens `D01-APPROVE`, an entry of the history opens `D01-RESULT`. "Add agent sign-in" on the home page and "Register the site" in the quickstart now open `D16-AGENT-LOGIN/choose`; the 37 transitions of D07 into D01, D04 and D11 and the one of D16 into D03 lead to the drawn states.

Since D05 and D06 are drawn, "Open a case" on `D02-SUPPORT/channels` opens `D06-SUPPORT-CASE/compose`, and the eleven transitions of D01, D04, D07 to D11 and D16 into D05 and D06 lead to the states they name: a dispute goes to the operator's queue, the draft of a policy copied in D16 opens in the editor of D05.

### Work screens (D01, D04 to D16)

- The transitions come from `inventory.json`, not from the page. A state names an action or an event by its ID and the build looks up where it leads. The build stops, listing every case at once, when a state draws a transition the inventory does not give it or leaves one out. Of the 5,685 transitions of these groups 5,088 are actions a person takes and 597 are events the system produces.
- An event is drawn as a link under the words "Simulation. What the system does next", so each path can be walked by hand: for example `D09-NEW/instance-proof` offers "The installation proved its key" and "Another instance answered".
- The seven standard states (loading, partial, stale, forbidden, error, offline, reopen) are derived from the screen's base state by one rule each, in `preview/src/app/standard.ts`, unless the inventory gives that state a requirement or an action of its own. A partial state adds the part that did not load as a named row; stale and offline keep the data readable and leave the actions of the page in their place, switched off, with the reason said once; forbidden shows the address and nothing about the object.
- A state whose ID ends in `-confirm` is the question asked over the screen it belongs to: a modal sheet that lists what ends, with the focus on the refusal. The final action is the ink button.
- Links the inventory does not model are few: a cancel link on a form, a way out of a closed result (back to the list or to the service), the switch between active and ended grants, and "Withdraw the request" in `D11-REGISTER/moderation`. They never stand for a transition the inventory has.
- Three frames. The cabinet (the bar that names the organization and the environment in words, the sections down the side). The gate: one column for pages before sign-in and for a decision a service asked for, with that service and its confirmed domain named above the head. The host page: `D11-EMBED` shows the two buttons inside a page that says it belongs to the service.
- A state that somebody outside the cabinet sees is drawn in the gate even when its screen is a cabinet screen: the installation's own view in `D09-CLAIM` (`waiting`, `cancelled`, `expired`, `code-used`, `quota`).
- D07, the page of a host. The ten hosts (`WP`, `WOO`, `DRUPAL`, `JOOMLA`, `WHMCS`, `MAGENTO`, `PRESTA`, `SHOPIFY`, `CMS`, `PRIVATE`) share one frame: a sentence says the page belongs to the site's own admin and where it lives in its menus, and the PactLatch part has five tabs, one per screen: setup (`-SETUP`), agents (`-AGENTS`), operations (`-OP`), journal (`-LOG`) and the package (`-LIFE`). The site in scope and the environment are named on every one. Each host is drawn from one descriptor in `preview/src/app/copy/hosts.ts`: platform and version, site, the word for the package, the role for agents, the object of its test operation.
- Setup is a wizard of four steps: install, connect, permissions, check. A failed requirement is said before anything is switched on; a secret is entered as a reference and never typed (on Shopify the access comes through OAuth and the scopes are listed first); the check shows the instance version, the clock difference and the issuer as three facts.
- In a host a signal is not a result. `signal`, `stale` and `recheck` of an operation, and `handoff`, `returned` and `interrupted` at an external service, keep an open ring and offer a re-check; the build stops if one of them carries the ring or the word of a done action or of a matching fact. `committed` says which stored fields were read back.
- The life of a package is twelve steps and the inventory now has a state for each: `move`, `moved` and `reconnect` were added to every `D07-{HOST}-LIFE` (AC-174). A move pauses new commands, carries the settings without secrets, and the new address is checked against the published metadata before agents are admitted again; a reconnection makes a new version of the connection and reuses the earlier local subjects only by the site's choice. In both, one agent has one local subject before and after.
- K05 is one card, in `preview/src/app/copy/proof.ts`: three statuses that are never merged (test result, partnership, marketplace review), the level of evidence, the key of the combination, the dates, the limit, the commit and digests, and a table of the five profiles against the three subject models. `D07-{HOST}-AGENTS/compatibility` is the case of a version nobody ran: the last verified one is shown and named as such, and nothing is promised for the new one. Every card is demonstration data and says so.
- The embedded part (`D07-EMBED-*`) is one block inside a page of the host with its own paper and ink. It shows a summary and a status and opens the decision in PactLatch; the host cannot press its buttons. The receipt shown to the staff of a host withholds who decided and the buyer.
- The nine screens `D07-EXT-*` are the edge of PactLatch, drawn in the gate: the level of support before leaving, the hand-off, the return, the interruption, the service's own error, and reading only. Every service is fictional. Stages stay apart: reserved, paid and ticketed; uploaded, processed and published; authorised, captured and refunded.
- D16. `D16-AGENT-LOGIN` is a page of the public site at `/developers/agent-login`: the seal of five rings with L1 lit, one sentence and two actions. `D16-WIZARD`, `D16-PROFILES` and `D16-SIMULATION` are a console with no sections beside it; `D16-SANDBOX` is drawn in the gate for a visitor. The wizard starts from what the owner wants agents to do and ends at L1 working; `unknown-system` is the path for a system unknown in advance (import of a schema, mapping of operations, a local test); `compat-check` shows the card of K05. A change of levels shows the seal before and after and what is kept.
- D05 and D06, the console of an organization. The side list has 23 sections in four groups: Integration (services, actions, agent applications, recipients of events, credentials), Rules (policies, quotas, notifications), Operations (the queue, revocations, disputes, monitoring, write controls, recovery, exports) and Organization (members, roles, signing keys, audit, retention, support access, transfer of configuration, production). The group of the open page is open and the others are closed; on a narrow screen all of them stay inside the list "Sections". A state can belong to another section than the rest of its screen and says so (`nav` in its specification): the abuse reports of `D06-CLOUD-ORGS` and `D06-CLOUD-ORG`.
- The installation. `D06-ENVIRONMENT`, `D06-COST`, `D06-CLOUD-ORGS`, `D06-CLOUD-ORG`, `D06-SUPPORT-SESSION` and `D06-SUPPORT-CASE/support-view` are pages outside any organization, with their own bar that says "Managed cloud" or "Self-hosted installation". A managed cloud has five sections: Environment, Cost, Organizations, Abuse reports, Support. A self-hosted installation has two, Environment and Cost: `D06-ENVIRONMENT/backups`, `restore-confirm` and `runbooks` are drawn in that profile with the owner's own people on duty, and `D06-CLOUD-ORGS/self-host` says where organizations are managed instead.
- Connecting a service (`D05-CONNECT`, `D05-IMPORT`, `D05-MAP`, `D05-TEST`, `D05-MANIFEST`, `D05-WRITE`) is one path of six steps; the mapping has seven parts and says which one is open in a line. Write is a step of its own, locked until the tests pass, and production is another (`D05-PRODUCTION`).
- A policy is published by two people. `D05-POLICY-PUBLISH/confirm` asks, `awaiting-second` waits and lets the author withdraw, `second-review` is what the other person sees, with what changes and the right the approval needs. The inventory was changed for this: `publish` led to `published` before.
- An unknown outcome in D06 follows the rule of D01: in `D06-OPERATION` and `D06-RECONCILE` the states `indeterminate`, `pending-verification`, `investigating`, `stale` and `source-unavailable` cannot carry the ring or the word of a done action or of a matching fact, and the build stops if one does. Nobody can mark an operation as succeeded by hand (`D06-INVESTIGATE/no-manual-success`); a receipt sent again proves nothing about access (`D06-REVOCATIONS/overdue`).
- A measure is a row "thing, now, limit" with a bar only where a limit exists, and its table says once how the numbers are known: measured, estimated or not available. A long list shows its first page, the count of all rows in words and the next page.
- An incident (`D06-ENVIRONMENT/incidents`, `incident`, `duty`, `runbooks`) is the cloud's: it names who leads, the severity in words, what is known, what the cloud suspended, what an organization paused itself, what keeps working, when the next update is due, and keeps the internal log apart from the published sentence. `status`, `switch-confirm`, `switched`, `rollback-confirm`, `backups` and `restore-confirm` say the window of possible loss before the action.
- Support (`D06-SUPPORT-CASE`) is text only and is drawn in the gate for the person who writes: `compose`, the preview of the diagnostic packet with a choice per field (`diagnostics`), `list`, `thread`, `reply-undelivered`, `support-view` (what the support person sees), `deleted`. A packet releases its fields and nothing else; wider access is a separate grant on `D06-SUPPORT-ACCESS` with its own end, and `D06-SUPPORT-SESSION` names the grant it runs under.
- Abuse (`D06-CLOUD-ORGS/abuse-queue`, `D06-CLOUD-ORG/abuse-report`, `restricted`): a report is confidential, the page says what was checked and what is not established, and the three ways out are equal choices with their consequences; a restriction names every limit before it is applied, its end and the way to appeal (D14, not drawn).
- Every decision page of D11 lists what that one service receives (the name made for it, the publisher, the version) and what it never receives (the owner's name, the agent's identifier, the other instances, the other connections), and then the rights, none of which is granted by registering or signing in.
- D01 and D08 share one vocabulary, `preview/src/app/copy/deal.ts`: each state of the action, of the fact check, of the delivery and of the group has one word per language, one ring and one stable code. A screen shows the word with its ring; an email, a printed page, terminal output and an agent's message show the word with the code. The four are never folded into one status: the head of a result carries all four, a receipt has a part for each.
- An outcome that is not known is never drawn as a done one. Its ring is dashed, its words say what is not known, and the only actions are to read the status again, to open the history or to open a dispute; nothing offers to send the order again. The build stops if a state with an unknown outcome carries the ring of a fact that holds in its head or the words of a done result as a status.
- `D01-RESULT/stages` separates booking, payment and ticket issue: three stages with three systems of record, each with its own evidence and status, then cancellation and refund as stages of their own. The drawn case is "seat held, charge confirmed, ticket issue not known". `D01-RESULT/committed-match` names the three as rows and links to it.
- A decision in D01 is drawn in the gate with the person signed in. Where the terms changed, approval is not offered: the page leads to the comparison, and the comparison to a new decision. On a phone the comparison is paired per term.
- A fourth frame, the channel, shows one message that has no screen: an email in its HTML and plain-text renderings made from the same fields, a printed page at the size of the paper, the output of one command, or the plain text an agent shows. The address chooses the rendering (`?rendering=text`, `?paper=Letter`, `?columns=80&color=no-color`), which is how CI captures each. Nothing is approved from an email: its one link opens `D08-LINK`, which asks for sign-in first.
- `D08-PRINT/dispute-packet` is the packet of K04 on paper: the recipient and the purpose, the claims it includes, and five separate verdicts (integrity, trust in the source, completeness, freshness, result), with the sentence that a copy already handed over cannot be recalled.

The home page links "Try a transaction" to `D02-PLAYGROUND/flight` and "Open the playground" under the receipt to `D02-PLAYGROUND/flight-fee-changed`; `D02-HOME/default` and `D02-HOME/two-paths` name one each for the same link, and both are reachable from every state of the page.

Three states of the home page are one frame: `D02-HOME/default`, `D02-HOME/two-paths` and `D02-HOME/reduced-motion`. The first two describe the same first screen, and CI always captures with reduced motion. They are declared as twins in `checks/coverage.json`, so the check for one page standing in for another does not fire on them and fires on every other pair.

The work screens use one synthetic world: the owner Alex Morgan, the organization Fernhill Labs, the agent Atlas with the instances Laptop and Server, and the services Quay Forum, Hotel Linden, Paper Lantern and Linnet Air, all on `.example` domains. D07 and D16 add the administrator Idris Vale of Quay Forum, its shop, eight more sites, one per host, and nine fictional external services. D01 and D08 follow one deal in it: a flight from Riga to Lisbon at Linnet Air, agreed at 199.00 EUR and asked at 206.00 EUR after a fee rose. No request is sent anywhere: a form leads to the state its action names.

Every scenario is synthetic. The playground computes its decisions in the browser from four fictional deals; the verifier checks Ed25519 signatures in the browser against demo keys that anyone can derive, in a simplified format that is not the product's JCS and JWS; the benchmark pages show the method and a computed series in which every figure carries the word "demo". No page shows a customer, a partner, a review or a measured result.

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
| [journey:J01](#journey-j01) | Sign in to an independent forum | AC-190 |
| [journey:J02](#journey-j02) | WordPress, then WooCommerce | AC-191 |
| [journey:J03](#journey-j03) | One line of three changed in an order | AC-192 |
| [journey:J04](#journey-j04) | The site wrote the order and the answer was lost | AC-193 |
| [journey:J05](#journey-j05) | One agent, three independent sites | AC-194 |
| [journey:J06](#journey-j06) | A curator leaves an organization | AC-195 |
| [journey:J07](#journey-j07) | Booking and ticket issue | AC-196 |
| [journey:J08](#journey-j08) | Parallel sale of the last seat, and recovery | AC-197 |
| [journey:J09](#journey-j09) | Leaving PactLatch | AC-198 |
| [journey:J10](#journey-j10) | A system unknown in advance | AC-199 |
| [journey:R1](#journey-r1) | Registry, ownership, WordPress site, repeat sign-in, block | AC-119, AC-148 |
| [journey:R2](#journey-r2) | Two sites, two tenants, self-hosted and federated registries, then a move | AC-109, AC-113, AC-115 |
| [journey:R3](#journey-r3) | Existing account, partial scope, safe read, revocation, network recovery | AC-121, AC-128, AC-130 |
| [journey:R4](#journey-r4) | Service agent, preview, two requests for the last unit, reconciliation, curator change | AC-122, AC-157 |
| [journey:R5](#journey-r5) | Linked trip, changed terms, new consent, lost answer, receipt, repeated ACK | AC-144 |
| [journey:R6](#journey-r6) | Version, reputation and dispute, correction, backup restore | AC-135, AC-139 |
| [journey:R7](#journey-r7) | L1 to L4 to L2 on one CMS and on an arbitrary API | AC-142 |
| [handoff:H1](#handoff-h1) | First visit to a forum | AC-146 |
| [handoff:H2](#handoff-h2) | Hotel | AC-146 |
| [handoff:H3](#handoff-h3) | Connect an unfamiliar API | AC-146 |
| [handoff:H4](#handoff-h4) | Revocation and dispute | AC-146 |
| [handoff:H5](#handoff-h5) | Private system | AC-146 |
| [handoff:H6](#handoff-h6) | Portability | AC-146 |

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
| 2 | user | opens one grant | `D12-GRANT/active` |
| 3 | user | chooses to revoke and sees what stops and what was sent | `D13-REVOKE/confirm-one` |
| 4 | system | records the revocation | `D13-REVOKE/revoking` |
| 5 | user | sees remaining budget, stopped operations and sent commands | `D13-REVOKE/result` |
| 6 | user | opens an operation stopped before admission | `D01-RESULT/revoked-before-send` |
| 7 | user | opens a command that was already sent | `D01-RESULT/revoked-after-send` |
| 8 | user | gets a confirmation | `D08-EMAIL-GRANT/revoked` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| revoke every grant of one agent, or all access | `D13-REVOKE/confirm-agent`, `D13-REVOKE/confirm-all` | Same result screen |
| some sent commands have no confirmed outcome | `D13-REVOKE/result-unknown`, `D01-RESULT/pending-verification` | Outcome is established by readback; nothing is cancelled automatically |
| the grant has delegated children | `D12-GRANT/delegated` | Revoking the parent stops descendants |
| the agent keeps asking | `D08-AGENT-MSG/revoked` | Terminal answer |
| pause instead of revoke | `D12-GRANT/paused` | Reversible |
| the command sent before the revocation is accepted by the service | `D01-RESULT/revoked-accepted`, `D01-HISTORY/revoked-accepted` | The reserve stays until the records are read |
| the records of the service are read | `D01-RESULT/revoked-booked`, `D01-RESULT/revoked-not-booked` | The reserve is charged, or released |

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
| stored order differs | `D07-WOO-OP/mismatch` | The order stands as stored and the page says so; it ends in a dispute, a cancellation by the shop or the owner's acceptance of the difference. Nothing is repeated |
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
| 5 | system | both approvals are recorded and the operation is admitted | `D01-RESULT/queued-second` |
| 6 | user | sees the result with both people and both times | `D01-RESULT/second-match` |
| 7 | user | opens the receipt that names both | `D01-RECEIPT/two-person` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| the same person tries to give the second approval | `D01-APPROVE/two-person-same-person` | Blocked until a different person decides |
| the second person refuses | `D01-RESULT/second-refused` | Terminal |
| the revision changes in between | `D01-APPROVE/decision-conflict`, `D01-APPROVE/new-revision` | Both decide again on the new revision |
| the offer expires while waiting | `D01-APPROVE/expired` | New terms can be requested |

<a id="f-16"></a>

### F-16 · Offer expiry

AC: AC-011

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | user | sees the deadline approaching | `D01-APPROVE/expiring-soon` |
| 2 | system | the deadline is reached | `D01-APPROVE/expired` |
| 3 | user | asks for new terms, after the offer has ended | `D01-REQUEST-NEW/confirm-expired` |
| 4 | user | is told the request was sent | `D01-REQUEST-NEW/requested` |
| 5 | user | decides on the new offer | `D01-APPROVE/new-offer` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| reminder by email | `D08-EMAIL-DECISION/expiring` | Link to the protected form |
| new terms cannot be requested | `D01-REQUEST-NEW/unavailable` | Reason stated |
| asked in time, while the offer is still open | `D01-REQUEST-NEW/confirm` | The open offer is closed without approval |
| expired after approval, before admission | `D01-RESULT/expired-approved`, `D01-REQUEST-NEW/confirm-expired-approved` | No effect; the request for new terms says so |
| fare deadline at a carrier | `D07-EXT-CARRIER/fare-expired` | New terms |

<a id="f-17"></a>

### F-17 · Link an agent, set limits, use up the budget

AC: AC-006, AC-012

| # | Who | What happens | Screen / state |
|--:|---|---|---|
| 1 | agent | asks to be linked | `D08-AGENT-MSG/needs-decision` |
| 2 | user | reviews who asks and for what | `D12-CONSENT/review` |
| 3 | user | sets limits | `D12-CONSENT/limits` |
| 4 | user | sees what policy reduced | `D12-CONSENT/policy-narrowed` |
| 5 | user | confirms the exact grant | `D12-CONSENT/confirm` |
| 6 | user | sees the grant | `D12-GRANT/active` |
| 7 | system | an order runs under the grant; the basis is in history | `D01-HISTORY/basis` |
| 8 | user | is told the budget is nearly used | `D08-EMAIL-GRANT/budget-low` |
| 9 | user | the next order needs a decision | `D01-APPROVE/budget-exceeded` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| the person refuses the link | `D12-CONSENT/denied` | Terminal answer to the agent |
| the link request expires | `D12-CONSENT/expired` | Nothing granted |
| the agent asks beyond its scope | `D08-AGENT-MSG/out-of-scope` | Refused before any effect |
| a standing grant is proposed at decision time | `D01-APPROVE/standing-grant` | Distinct from one-time |
| organization suspends the agent | `D12-GRANT/org-suspended`, `D05-AGENT-APPS/suspended` | Stated as not the person's action |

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
| 6 | admin | asks to publish | `D05-POLICY-PUBLISH/confirm` |
| 7 | admin | waits for a second person, and can withdraw the request | `D05-POLICY-PUBLISH/awaiting-second` |
| 8 | second admin | reads what changes and approves | `D05-POLICY-PUBLISH/second-review` |
| 9 | admin | sees it published | `D05-POLICY-PUBLISH/published` |
| 10 | admin | rolls back | `D05-POLICY-PUBLISH/rollback-confirm` |
| 11 | admin | sees the rollback as a new version | `D05-POLICY-PUBLISH/rolled-back` |
| 12 | admin | reads both versions and authors | `D05-POLICIES/history` |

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
| 2 | cloud_operator | sees it created; the owner has not accepted yet | `D06-CLOUD-ORGS/created` |
| 3 | cloud_operator | reads quotas and region | `D06-CLOUD-ORG/active` |
| 4 | cloud_operator | changes limits | `D06-CLOUD-ORG/limit` |
| 5 | cloud_operator | suspends | `D06-CLOUD-ORG/suspend-confirm` |
| 6 | cloud_operator | sees it suspended | `D06-CLOUD-ORG/suspended` |
| 7 | cloud_operator | exports its data | `D06-CLOUD-ORG/export-ready` |
| 8 | cloud_operator | deletes with the exact name typed | `D06-CLOUD-ORG/delete-confirm` |
| 9 | cloud_operator | deletion is scheduled | `D06-CLOUD-ORG/deletion-scheduled` |
| 10 | cloud_operator | deleted; receipts stay verifiable | `D06-CLOUD-ORG/deleted` |

Alternatives, failures and recovery:

| When | Screen / state | Outcome |
|---|---|---|
| a member opens the suspended organization | `D04-ORG-SELECT/unavailable` | Receipts stay verifiable |
| quota reached | `D05-QUOTAS/exceeded`, `D08-AGENT-MSG/rate-limited` | Refused before admission |
| deletion cancelled in time | `D06-CLOUD-ORG/active` | Back to active |
| platform update | `D06-CLOUD-ORG/update` | Planned, in progress or rolled back |
| a report of abuse arrives | `D06-CLOUD-ORGS/abuse-queue`, `D06-CLOUD-ORG/abuse-report`, `D06-CLOUD-ORG/restricted` | Checked first; a restriction names its limits, its end and the appeal |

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
| notifications | `D08-EMAIL-ADMIN/support-granted`, `D08-EMAIL-ADMIN/support-ended` | HTML and text |
| the person writes to support | `D06-SUPPORT-CASE/compose`, `diagnostics`, `thread`, `support-view` | A packet releases named fields only; wider access is a separate grant |
| a reply cannot be delivered by email | `D06-SUPPORT-CASE/reply-undelivered` | It stays in the case and another channel is offered |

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
| 6 | operator | re-reads the source | `D06-RECONCILE/confirm-settled` |
| 7 | operator | the readback confirms | `D06-RECONCILE/settled-match` |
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
| the end of the pause gets no answer | `D06-CONTROLS/resume-not-sent`, `resume-withdrawn` | It is not known whether writes run; sent again or withdrawn |
| change feed gap | `D06-MONITOR/cdc-gap` | Unconfirmed data cannot permit writes |
| someone asks to mark success by hand | `D06-INVESTIGATE/no-manual-success` | An outcome needs evidence |
| source down | `D06-MONITOR/source-down` | Stated |
| the region fails | `D06-ENVIRONMENT/status`, `switch-confirm`, `switch-not-sent`, `switched`, `incident` | The window of possible loss is said before the switch; the incident names who leads |
| a restore or a rollback is needed | `D06-ENVIRONMENT/backups`, `restore-confirm`, `rollback-confirm` | The copy, its age and what is undone are named first |
| who is on duty | `D06-ENVIRONMENT/duty`, `runbooks` | Text channels only; an instruction per role |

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
| move to another address | `D07-WHMCS-LIFE/move`, `D07-WHMCS-LIFE/moved` (and the same two states of every host) | Settings travel without secrets; the same local subjects |
| reconnection after a removal or a revoked access | `D07-WHMCS-LIFE/reconnect`, from `D07-WHMCS-LIFE/removed`; on Shopify also from `D07-SHOPIFY-LIFE/access-revoked` | A new version of the connection; no subject is created twice |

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

## Journeys and handoff paths of 2.1

These sections are written from `inventory.json` → `flows`. The numbered steps are the `path` of the flow, in the order of groups that the registry fixes; the second table lists the other states of the flow: alternatives, failures and recovery. Two neighbouring steps are joined by a link when one person can go from one to the other. Where the person, the service or the channel changes (an email arrives, an operator takes over, the site's administrator opens their own page) there is no link, and the two pages agree on the operation, the names and the times instead. `journey:J01` to `journey:J10` are the acceptance journeys of the brief (AC-190 to AC-199). `journey:R1` to `journey:R7` are the end-to-end routes of PRD 10.4, and their group paths are a proposal until the owner confirms them. `handoff:H1` to `handoff:H6` are the control paths of the design handoff (AC-146). `journey:R1` is not `release:R01`: release items live in `checks/coverage.json`.

<a id="journey-j01"></a>

### journey:J01 · Sign in to an independent forum

AC: AC-190

Groups: D02 → D09 → D10 → D11 → D07 → D13

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D02 | One identity for every AI agent. Two main actions: Register an agent and Add agent sign-in; Try a transaction is a separate link | `D02-HOME/two-paths` |
| 2 | D09 | No agent yet: two plain actions, create an agent or connect an existing one | `D09-AGENTS/first-run` |
| 3 | D09 | Personal or organization owner; an organization names an authorized curator | `D09-NEW/owner-scope` |
| 4 | D09 | The installation proves control of its own key against a one-time challenge bound to instance and audience | `D09-NEW/instance-proof` |
| 5 | D09 | The owner confirms the binding in a separate signed-in session; this is not the instance proof | `D09-NEW/owner-confirm` |
| 6 | D09 | One active agent, proofs tied to the version; the next step is to choose a service, and zero connections is a valid result | `D09-NEW/created` |
| 7 | D10 | Identity confirmed and no connection yet: confirmed identity is not permission to write | `D10-AGENT/no-access` |
| 8 | D10 | What the forum sees: allowed fields, local role, status and its own reference member-42; no other connection, no global ID | `D10-PASSPORT/recipient-forum` |
| 9 | D11 | Versions, sign-in methods, account model, limits and what needs a person, read from the service's published document | `D11-CONNECT/discovered` |
| 10 | D11 | Verified domain, issuer, recipient and the kind of account that will be created; no human rights by default | `D11-REGISTER/review` |
| 11 | D11 | One account of type agent with a local role; return to the site | `D11-REGISTER/registered` |
| 12 | D11 | First entry after registration: the local member and its role | `D11-SIGNIN/first` |
| 13 | D11 | Repeat entry finds the same member; no second registration | `D11-SIGNIN/repeat` |
| 14 | D07 | The transaction module is off: registration, repeat sign-in and block still work | `D07-EMBED-AGENT/module-off` |
| 15 | D07 | One local subject: the role given here, the rights it carries and the journal | `D07-WP-AGENTS/member` |
| 16 | D07 | Blocked here only; the person's own account is untouched and a new registration does not go around the block | `D07-WP-AGENTS/blocked` |
| 17 | D13 | The site blocked the account of the agent: the connection and the grant stay at PactLatch and have no effect there | `D13-CONNECTIONS/site-blocked` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D13-CONNECTIONS/by-agent` | Agent to sites: Atlas at the forum, the hotel and the shop |
| `D11-REGISTER/duplicate-callback` | Two identical callbacks arrived: one local member exists |
| `D11-REGISTER/blocked` | Blocked at this service: registering again does not go around the block |
| `D11-SIGNIN/blocked` | Blocked at this service only; the block does not reach other services |

<a id="journey-j02"></a>

### journey:J02 · WordPress, then WooCommerce

AC: AC-191

Groups: D16 → D07 → D11 → D12 → D01 → D13

Shown on its own in the preview as a strip of six linked steps marked "Demonstration story", on the page of each step that is drawn: `D07-WP-AGENTS/member` (registered at the forum), `D16-PROFILES/upgrade` (L1 extended to L4), `D07-WOO-AGENTS/profile-switched` (the same member in the shop), `D12-CONSENT/shop-order` (the owner allows orders), `D07-EMBED-APPROVAL/summary` (the order is decided) and `D07-WOO-OP/committed` (the order is verified). Atlas is `member-42` at every step: the account made at the forum on 3 Nov 2026 is the one that orders in the shop.

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D16 | L1 to L4: what is kept, which rights are newly requested, client and transport support | `D16-PROFILES/upgrade` |
| 2 | D16 | Extended: the local subject and audit are the same, the new rights were given explicitly | `D16-PROFILES/upgraded` |
| 3 | D07 | A profile was added or removed: the local subject is the same | `D07-WOO-AGENTS/profile-switched` |
| 4 | D11 | The shop signs the agent in over the connection it already has and asks for one new right, to order | `D11-SIGNIN/shop-connection` |
| 5 | D12 | The shop of the forum asks for one new right, to order up to a total: the connection and the rights at the forum stay | `D12-CONSENT/shop-order` |
| 6 | D12 | The order right is granted up to its total; nothing is ordered by it | `D12-CONSENT/shop-granted` |
| 7 | D01 | One order at a shop is decided once by the owner | `D01-APPROVE/shop-order` |
| 8 | D01 | The approval of the shop order is recorded; the answer of the shop is awaited | `D01-APPROVE/recorded-shop` |
| 9 | D01 | The shop order is placed and the facts match | `D01-RESULT/shop-match` |
| 10 | D01 | Receipt of the shop order: action, check, delivery and group as separate sections | `D01-RECEIPT/shop` |
| 11 | D13 | What stands behind the receipt of the first shop order: connection, decision, terms, operation, observation and acknowledgment | `D13-ACTIVITY/basis-order` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D07-WOO-SETUP/installed` | Package installed and activated: the next step is the connection |
| `D11-SIGNIN/existing-connection` | A connection already exists: it is reused only by the service's decision |
| `D12-CONSENT/requested-granted` | Forum asks for read, draft and publish; each right with purpose, resource, term and limit; nothing is preselected |
| `D12-CONSENT/partial-grant` | Read and draft granted, publish not granted and the reason is stated; the publish action stays unavailable |
| `D01-APPROVE/one-time` | One-time permission, terms current: recipient and verified domain, person and agent, amount with all fees, deadline, consequences |
| `D01-RESULT/committed-match` | Done and verified: effect confirmed, facts match, delivery acknowledged |
| `D01-RECEIPT/effect-match` | Effect confirmed and matching: action, verification, delivery and group as separate sections |
| `D13-ACTIVITY/basis` | From a receipt to the exact instance, connection, authority, consent version, observations and ACK; no connection of another party |
| `D07-WOO-LIFE/disabled` | Disabled: history kept by default |
| `D12-CONSENT/denied` | Denied: what still works without these rights; the refusal was not hidden and the agent receives a terminal answer |

<a id="journey-j03"></a>

### journey:J03 · One line of three changed in an order

AC: AC-192

Groups: D12 → D01 → D08

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D12 | 299 EUR within the 300 EUR limit, yet free cancellation is gone: automatic execution is blocked; 301 EUR is blocked on its own | `D12-GRANT/hotel-limits` |
| 2 | D01 | Same price, free cancellation removed: flagged as a material change | `D01-APPROVE/changed-nonprice` |
| 3 | D01 | Price equal, cancellation terms changed: marked as a difference in text | `D01-DIFF/nonprice-changed` |
| 4 | D01 | Irreversible or recurring-charge consequences stated before the decision | `D01-APPROVE/irreversible` |
| 5 | D01 | The approval of the stay is recorded; the answer of the hotel is awaited | `D01-APPROVE/recorded-hotel` |
| 6 | D01 | Partial mode: two items committed, one in review with its exact difference | `D01-GROUP/partial-two-one` |
| 7 | D08 | Group: result per item | `D08-EMAIL-RESULT/partial` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D01-APPROVE/changed-fee` | Fee changed after consent: agreed 199 EUR, now 206 EUR; old consent void; nothing charged |
| `D01-DIFF/fee-changed` | One fee changed: rows paired Agreed / Now, total 199 EUR to 206 EUR, reason per row |
| `D01-APPROVE/new-revision` | Decision on the new revision, with its differences from the agreed one in view |
| `D08-EMAIL-RESULT/review` | Terms changed; nothing charged |
| `D01-DIFF/no-difference` | All required fields match |

<a id="journey-j04"></a>

### journey:J04 · The site wrote the order and the answer was lost

AC: AC-193

Groups: D01 → D06 → D08 → D03

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D01 | Connection lost after the decision was sent: the outcome is read from the server, never assumed or resent | `D01-APPROVE/sent-unknown` |
| 2 | D01 | The source did not answer after sending: the outcome is being established and nothing is repeated | `D01-RESULT/indeterminate` |
| 3 | D06 | Outcome unknown after sending: budget stays reserved; first establish the outcome | `D06-OPERATION/indeterminate` |
| 4 | D06 | A fresh readback confirms the effect | `D06-RECONCILE/match` |
| 5 | D06 | Acknowledged with a matching digest | `D06-REDELIVER/acknowledged` |
| 6 | D08 | The answer was lost, the booking was found in the records: booked and charged once | `D08-EMAIL-RESULT/recovered` |
| 7 | D03 | Authentic: issuer, time, scope, effect, signature state, freshness limits, masked difference | `D03-VERIFY/valid` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D08-EMAIL-RESULT/committed` | Done and verified |
| `D06-RECONCILE/source-unavailable` | Source unavailable: unknown, which is neither zero stock nor failure |
| `D06-INVESTIGATE/no-manual-success` | There is no manual success: an outcome needs evidence |

<a id="journey-j05"></a>

### journey:J05 · One agent, three independent sites

AC: AC-194

Groups: D13 → D12 → D06 → D08

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D13 | Agent to sites: Atlas at the forum, the hotel and the shop | `D13-CONNECTIONS/by-agent` |
| 2 | D13 | Session, grant, one connection, instance, agent or every agent: disconnecting at one site and global revocation differ in reach | `D13-REVOKE/scope` |
| 3 | D13 | Before the decision: services affected, operations already completed and operations already sent | `D13-REVOKE/preview` |
| 4 | D13 | Revoke the agent for good: asked again over the list of what it touches, with the focus on keeping the agent | `D13-REVOKE/confirm-scope` |
| 5 | D13 | New grants are stopped now; confirmation per service follows and is shown separately | `D13-REVOKE/confirmed` |
| 6 | D13 | Atlas revoked at 10:00 UTC. Confirmed at 1 of 3 sites: the forum verified, the hotel only stored the notice, the shop is offline | `D13-REVOCATION/summary-1-of-3` |
| 7 | D13 | 30 seconds without confirmation: overdue, the operator is notified, sensitive operations stay unavailable | `D13-REVOCATION/overdue` |
| 8 | D12 | Grant revoked: the site has stored the notice and has not confirmed that it applied it | `D12-GRANT/revoked-stored-only` |
| 9 | D06 | Overdue targets: an unconfirmed end of access is never shown as finished | `D06-REVOCATIONS/overdue` |
| 10 | D06 | After the directory came back: the highest revision is reconciled and the missing notices are sent again | `D06-REVOCATIONS/recovered` |
| 11 | D08 | Revocation follow-up: confirmed at 3 of 3 sites, with the time of each check | `D08-EMAIL-IDENTITY/revocation-complete` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D13-REVOCATION/applied-not-verified` | The hotel applied the policy: the count of confirmations is still 1 |
| `D13-REVOCATION/summary-2-of-3` | After a separate check, 2 of 3 sites are verified; the shop is still waiting |
| `D08-EMAIL-IDENTITY/revocation-progress` | Revocation: confirmed at 1 of 3 sites, the same share as on screen; never "revoked everywhere" on an ACK |
| `D13-REVOCATION/unreachable` | The site cannot be reached: the last observation is kept and the target stays visible |
| `D13-REVOCATION/late-old-revision` | A late event of an older revision arrived: the counter did not change and access did not return |
| `D13-REVOCATION/summary-3-of-3` | 3 of 3 with the time of each check, each confirmed under its own revision |
| `D08-CLI-REVOKE/one-of-three` | Confirmed at 1 of 3 sites, with stored, applied and verified in words; the same with and without color |

<a id="journey-j06"></a>

### journey:J06 · A curator leaves an organization

AC: AC-195

Groups: D15 → D12 → D13 → D05

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D15 | A curator is leaving: delegated rights that depend on them close, connections are recalculated, the reserve is notified | `D15-ORG-AGENTS/curator-leaving` |
| 2 | D15 | Agents with no curator: new sensitive assignments are blocked, what keeps working is listed | `D15-ORG-AGENTS/orphaned` |
| 3 | D12 | A corporate installation has no curator: sensitive rights are suspended until someone accepts | `D12-GRANT/orphaned` |
| 4 | D13 | The connections of a service agent whose curator left: what still works, what is held with nothing sent, and who was asked to answer | `D13-CONNECTIONS/curator-left` |
| 5 | D05 | Role by object by action by scope: the interface, the API and the log give the same decision and the same reason | `D05-ROLES/same-decision` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D13-CONNECTIONS/difference` | A row whose effective access differs from the grant, with a way to the comparison |
| `D15-ORG-AGENTS/handover` | A new curator accepts: the old consent is not widened by the acceptance |
| `D15-DIRECTORY-SYNC/deactivated` | A deactivated user: what was suspended and what continues |

<a id="journey-j07"></a>

### journey:J07 · Booking and ticket issue

AC: AC-196

Groups: D01 → D13 → D06 → D08

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D01 | Decision on the new revision, with its differences from the agreed one in view | `D01-APPROVE/new-revision` |
| 2 | D01 | Booking, payment, ticket issue, expiry, cancellation and refund as separate stages, each with its system of record | `D01-RESULT/stages` |
| 3 | D13 | The history while the ticket is not confirmed: booked and paid, each with its system of record, and no receipt | `D13-ACTIVITY/flight-open` |
| 4 | D06 | The booking and the charge are read back; the ticketing system has not answered, so the ticket is not confirmed and there is no receipt | `D06-OPERATION/ticket-pending` |
| 5 | D08 | Paid, the ticket is not confirmed: the charge is known and nothing is bought again | `D08-EMAIL-RESULT/ticket-pending` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D13-ACTIVITY/timeline` | Actions with actor, connection, grant, decision, operation and receipt as local references |
| `D06-OPERATION/pending-verification` | Readback not current yet |
| `D08-EMAIL-RESULT/indeterminate` | Outcome being established: nothing to repeat |
| `D01-RESULT/expired` | Expired before execution |
| `D01-RESULT/cancelled` | Cancelled before sending |
| `D14-PACKET/incomplete-observation` | Payment confirmed, ticket issue unknown: the signature is valid and the outcome is still unknown |

<a id="journey-j08"></a>

### journey:J08 · Parallel sale of the last seat, and recovery

AC: AC-197

Groups: D05 → D06 → D01 → D08

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D05 | Private-service example: the last unit is issued once; the competing request gets sold_out | `D05-TEST/last-unit` |
| 2 | D06 | Investigations | `D06-QUEUE/investigating` |
| 3 | D06 | The last unit of the private service: one issue found for the first request, sold_out for the second, nothing issued twice | `D06-RECONCILE/unit-match` |
| 4 | D06 | Comparing balances, receipt IDs, event offsets and indeterminate operations | `D06-RECOVERY/reconciling` |
| 5 | D06 | Reconciled: no lost and no repeated effects | `D06-RECOVERY/reconciled` |
| 6 | D01 | Stock is confirmed zero: no effect | `D01-RESULT/sold-out` |
| 7 | D08 | The last seat went to another request: nothing carried out, nothing charged | `D08-EMAIL-RESULT/sold-out` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D08-EMAIL-RESULT/committed` | Done and verified |
| `D06-RECOVERY/discrepancies` | Discrepancies listed: affected operations stay blocked |
| `D01-RESULT/indeterminate` | The source did not answer after sending: the outcome is being established and nothing is repeated |

<a id="journey-j09"></a>

### journey:J09 · Leaving PactLatch

AC: AC-198

Groups: D10 → D15 → D11 → D13

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D10 | Owner side: agent, instance and the list of services | `D10-PASSPORT/owner-view` |
| 2 | D15 | A masked export limited to the owner's scope | `D15-PRIVACY/export` |
| 3 | D15 | The new issuer confirms owner and instance again; secrets, permissions and rating are not copied | `D15-MIGRATION/plan` |
| 4 | D15 | 2 of 3 connections moved: one service is unavailable, the other two need nothing more | `D15-MIGRATION/two-of-three` |
| 5 | D11 | Reconnected after a break: a new version of the connection, the same local subject | `D11-SIGNIN/reconnect` |
| 6 | D13 | History at Quay Forum after the move: version 2 ended, version 3 active under the new issuer | `D13-ACTIVITY/moved` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D13-ACTIVITY/after-revocation` | History stays readable after the connection ended, inside rights and retention |
| `D15-MIGRATION/site-declined` | One service declined the move: the old connection there ended and no new one was made |
| `D15-MIGRATION/resumed` | Resumed after a break: finished connections are not repeated |

<a id="journey-j10"></a>

### journey:J10 · A system unknown in advance

AC: AC-199

Groups: D03 → D16 → D05 → D06

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D03 | Quickstart begins with L1 on a forum and the role of a separate agent; no organization is needed | `D03-QUICKSTART/l1-forum` |
| 2 | D16 | A system unknown in advance: connected without a fork, with diagnostics and a private issuer | `D16-WIZARD/unknown-system` |
| 3 | D16 | The metadata of the unlisted system is checked: its own address, the private issuer, writing off | `D16-WIZARD/metadata-connector` |
| 4 | D05 | Operations found: unknown fields and limits listed | `D05-IMPORT/parsed` |
| 5 | D05 | Test operation verified by readback, receipt issued, ACK received | `D05-TEST/passed-ack` |
| 6 | D06 | Operations with state, verification, delivery and group in separate columns | `D06-QUEUE/all` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D16-WIZARD/metadata` | Published metadata is checked: origin, issuers, versions; a base path works without owning the domain root |
| `D03-COMPATIBILITY/no-readback` | A host with no readback: L4 is not announced |
| `D16-WIZARD/metadata-failed` | Diagnostics tell metadata, trust, local role, expired decision and unavailable fact source apart |

<a id="journey-r1"></a>

### journey:R1 · Registry, ownership, WordPress site, repeat sign-in, block

AC: AC-119, AC-148

Groups: D09 → D10 → D11 → D07 → D13

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D09 | Personal or organization owner; an organization names an authorized curator | `D09-NEW/owner-scope` |
| 2 | D09 | One active agent, proofs tied to the version; the next step is to choose a service, and zero connections is a valid result | `D09-NEW/created` |
| 3 | D10 | Identity confirmed and no connection yet: confirmed identity is not permission to write | `D10-AGENT/no-access` |
| 4 | D11 | Verified domain, issuer, recipient and the kind of account that will be created; no human rights by default | `D11-REGISTER/review` |
| 5 | D11 | One account of type agent with a local role; return to the site | `D11-REGISTER/registered` |
| 6 | D11 | Repeat entry finds the same member; no second registration | `D11-SIGNIN/repeat` |
| 7 | D07 | One local subject: the role given here, the rights it carries and the journal | `D07-WP-AGENTS/member` |
| 8 | D07 | Blocked here only; the person's own account is untouched and a new registration does not go around the block | `D07-WP-AGENTS/blocked` |
| 9 | D13 | The site blocked the account of the agent: the connection and the grant stay at PactLatch and have no effect there | `D13-CONNECTIONS/site-blocked` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D10-AGENT/overview` | Four separate marks: owner verified, publisher domain verified, version not verified, no access; instances and services below |
| `D13-CONNECTIONS/by-agent` | Agent to sites: Atlas at the forum, the hotel and the shop |
| `D11-REGISTER/duplicate-callback` | Two identical callbacks arrived: one local member exists |
| `D11-SIGNIN/blocked` | Blocked at this service only; the block does not reach other services |

<a id="journey-r2"></a>

### journey:R2 · Two sites, two tenants, self-hosted and federated registries, then a move

AC: AC-109, AC-113, AC-115

Groups: D10 → D15 → D11 → D15

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D10 | What the forum sees: allowed fields, local role, status and its own reference member-42; no other connection, no global ID | `D10-PASSPORT/recipient-forum` |
| 2 | D10 | What the hotel sees: its own reference visitor-17; matching facts keep their place, the difference is explained in one sentence | `D10-PASSPORT/recipient-hotel` |
| 3 | D15 | The own issuer: works with no call to a PactLatch domain | `D15-ISSUERS/own` |
| 4 | D15 | Add a trusted issuer explicitly; trust is not transitive | `D15-ISSUERS/add` |
| 5 | D15 | The check of an issuer passed: name, metadata version, key and purpose, before it is trusted | `D15-ISSUERS/checked` |
| 6 | D15 | The issuer is trusted and stands on the list | `D15-ISSUERS/added` |
| 7 | D11 | First entry after registration: the local member and its role | `D11-SIGNIN/first` |
| 8 | D15 | 2 of 3 connections moved: one service is unavailable, the other two need nothing more | `D15-MIGRATION/two-of-three` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D15-ISSUERS/unknown-request` | An unknown issuer asked for admission: refused, or sent to the administrator; never trusted automatically |
| `D11-CONNECT/issuer-unknown` | The service does not trust this issuer: refusal, or a request for its administrator; trust is never imported from a URL the agent supplied |

<a id="journey-r3"></a>

### journey:R3 · Existing account, partial scope, safe read, revocation, network recovery

AC: AC-121, AC-128, AC-130

Groups: D11 → D12 → D13 → D06

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D11 | The person signs in at the service itself: shown as a boundary and a return, never as a copy of the service's form | `D11-LINK/handoff` |
| 2 | D11 | Exact link: acting user, agent and the specific rights, each named | `D11-LINK/confirm` |
| 3 | D12 | Forum asks for read, draft and publish; each right with purpose, resource, term and limit; nothing is preselected | `D12-CONSENT/requested-granted` |
| 4 | D12 | Read and draft granted, publish not granted and the reason is stated; the publish action stays unavailable | `D12-CONSENT/partial-grant` |
| 5 | D13 | Session, grant, one connection, instance, agent or every agent: disconnecting at one site and global revocation differ in reach | `D13-REVOKE/scope` |
| 6 | D13 | New grants are stopped now; confirmation per service follows and is shown separately | `D13-REVOKE/confirmed` |
| 7 | D13 | Atlas revoked at 10:00 UTC. Confirmed at 1 of 3 sites: the forum verified, the hotel only stored the notice, the shop is offline | `D13-REVOCATION/summary-1-of-3` |
| 8 | D13 | 30 seconds without confirmation: overdue, the operator is notified, sensitive operations stay unavailable | `D13-REVOCATION/overdue` |
| 9 | D06 | After the directory came back: the highest revision is reconciled and the missing notices are sent again | `D06-REVOCATIONS/recovered` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D13-REVOCATION/late-old-revision` | A late event of an older revision arrived: the counter did not change and access did not return |
| `D13-REVOCATION/unreachable` | The site cannot be reached: the last observation is kept and the target stays visible |
| `D13-CONNECTIONS/one-revoked` | One connection ended: the person's own sign-in and the other connections are intact |

<a id="journey-r4"></a>

### journey:R4 · Service agent, preview, two requests for the last unit, reconciliation, curator change

AC: AC-122, AC-157

Groups: D15 → D11 → D05 → D01 → D06 → D15

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D15 | Service agents with role, environment, responsibility owner and basis of authority | `D15-ORG-AGENTS/list` |
| 2 | D11 | Each instance has its own identity; the agent never appears as an employee and inherits nothing personal from its curator | `D11-SERVICE-ROLE/assigned` |
| 3 | D05 | Private-service example: the last unit is issued once; the competing request gets sold_out | `D05-TEST/last-unit` |
| 4 | D01 | Stock is confirmed zero: no effect | `D01-RESULT/sold-out` |
| 5 | D06 | The last unit of the private service: one issue found for the first request, sold_out for the second, nothing issued twice | `D06-RECONCILE/unit-match` |
| 6 | D15 | A curator is leaving: delegated rights that depend on them close, connections are recalculated, the reserve is notified | `D15-ORG-AGENTS/curator-leaving` |
| 7 | D15 | A new curator accepts: the old consent is not widened by the acceptance | `D15-ORG-AGENTS/handover` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D06-RECONCILE/match` | A fresh readback confirms the effect |
| `D15-ORG-AGENTS/orphaned` | Agents with no curator: new sensitive assignments are blocked, what keeps working is listed |

<a id="journey-r5"></a>

### journey:R5 · Linked trip, changed terms, new consent, lost answer, receipt, repeated ACK

AC: AC-144

Groups: D12 → D01 → D06 → D08

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D12 | 299 EUR within the 300 EUR limit, yet free cancellation is gone: automatic execution is blocked; 301 EUR is blocked on its own | `D12-GRANT/hotel-limits` |
| 2 | D01 | Fee changed after consent: agreed 199 EUR, now 206 EUR; old consent void; nothing charged | `D01-APPROVE/changed-fee` |
| 3 | D01 | One fee changed: rows paired Agreed / Now, total 199 EUR to 206 EUR, reason per row | `D01-DIFF/fee-changed` |
| 4 | D01 | Decision on the new revision, with its differences from the agreed one in view | `D01-APPROVE/new-revision` |
| 5 | D01 | Connection lost after the decision was sent: the outcome is read from the server, never assumed or resent | `D01-APPROVE/sent-unknown` |
| 6 | D06 | A fresh readback confirms the effect | `D06-RECONCILE/match` |
| 7 | D06 | Acknowledged with a matching digest | `D06-REDELIVER/acknowledged` |
| 8 | D08 | The answer was lost, the booking was found in the records: booked and charged once | `D08-EMAIL-RESULT/recovered` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D08-EMAIL-RESULT/committed` | Done and verified |
| `D01-RESULT/indeterminate` | The source did not answer after sending: the outcome is being established and nothing is repeated |
| `D01-RECEIPT/delivery-pending` | Delivery pending or retrying: the business outcome is unchanged |

<a id="journey-r6"></a>

### journey:R6 · Version, reputation and dispute, correction, backup restore

AC: AC-135, AC-139

Groups: D10 → D14 → D06

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D10 | Publisher domain confirmed, version 2.1 not confirmed: two independent facts, no single green mark | `D10-VERSIONS/unverified` |
| 2 | D14 | Origin card: self-declared, verified, expired, revoked and unknown are told apart in text | `D14-TRUST/facts` |
| 3 | D14 | Which fact or decision is disputed and why; attach evidence | `D14-APPEAL/compose` |
| 4 | D14 | Case number, status, next step and its deadline | `D14-APPEAL/submitted` |
| 5 | D14 | The correction is accepted: basis, notice to affected parties, recalculation | `D14-APPEAL/accepted` |
| 6 | D14 | History of recalculation: past decisions stay reproducible under the facts they had | `D14-APPEAL/recalculated` |
| 7 | D14 | A corrected fact points to the earlier record; the window is recalculated and the old basis is kept | `D14-TRUST/corrected` |
| 8 | D06 | Restored from a backup in a drill: a correction newer than the backup is applied again, and revoked access does not come back | `D06-RECOVERY/restored` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D06-RECOVERY/reconciled` | Reconciled: no lost and no repeated effects |
| `D14-APPEAL/rejected` | Rejected with reasons; an independent appeal of this decision is offered |
| `D14-MODERATION/own-case` | The reviewer is the applicant or the author of the disputed decision: deciding is unavailable and the case is handed on |

<a id="journey-r7"></a>

### journey:R7 · L1 to L4 to L2 on one CMS and on an arbitrary API

AC: AC-142

Groups: D16 → D07 → D13

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D16 | Each profile as enabled, disabled or unavailable with the reason | `D16-PROFILES/current` |
| 2 | D16 | Extended: the local subject and audit are the same, the new rights were given explicitly | `D16-PROFILES/upgraded` |
| 3 | D16 | Limited to L2: the local subject is kept and switched-off functions are no longer announced | `D16-PROFILES/downgraded` |
| 4 | D07 | A profile was added or removed: the local subject is the same | `D07-WP-AGENTS/profile-switched` |
| 5 | D13 | One local member through a change of profiles, L1 to L4 to L2: the right given separately, the results still readable | `D13-ACTIVITY/profiles` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D13-ACTIVITY/timeline` | Actions with actor, connection, grant, decision, operation and receipt as local references |
| `D07-CMS-AGENTS/profile-switched` | A profile was added or removed: the local subject is the same |

<a id="handoff-h1"></a>

### handoff:H1 · First visit to a forum

AC: AC-146

Groups: D02 → D09 → D10 → D11 → D07 → D13

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D02 | One identity for every AI agent. Two main actions: Register an agent and Add agent sign-in; Try a transaction is a separate link | `D02-HOME/two-paths` |
| 2 | D09 | One active agent, proofs tied to the version; the next step is to choose a service, and zero connections is a valid result | `D09-NEW/created` |
| 3 | D10 | What the forum sees: allowed fields, local role, status and its own reference member-42; no other connection, no global ID | `D10-PASSPORT/recipient-forum` |
| 4 | D11 | One account of type agent with a local role; return to the site | `D11-REGISTER/registered` |
| 5 | D07 | Blocked here only; the person's own account is untouched and a new registration does not go around the block | `D07-WP-AGENTS/blocked` |
| 6 | D13 | The site blocked the account of the agent: the connection and the grant stay at PactLatch and have no effect there | `D13-CONNECTIONS/site-blocked` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D13-CONNECTIONS/by-agent` | Agent to sites: Atlas at the forum, the hotel and the shop |

<a id="handoff-h2"></a>

### handoff:H2 · Hotel

AC: AC-146

Groups: D04 → D11 → D12 → D01 → D08 → D13

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D04 | Empty cabinet: no agent linked yet; how linking works | `D04-HOME/empty` |
| 2 | D11 | The person leaves for the hotel to sign in to the account they already have there | `D11-LINK/handoff-hotel` |
| 3 | D11 | Exact link at the hotel: acting user, agent and the specific rights, each named | `D11-LINK/confirm-hotel` |
| 4 | D12 | Booking up to 300 EUR and only with free cancellation: both limits must hold | `D12-CONSENT/hotel-limits` |
| 5 | D12 | 299 EUR within the 300 EUR limit, yet free cancellation is gone: automatic execution is blocked; 301 EUR is blocked on its own | `D12-GRANT/hotel-limits` |
| 6 | D01 | Same price, free cancellation removed: flagged as a material change | `D01-APPROVE/changed-nonprice` |
| 7 | D01 | Price equal, cancellation terms changed: marked as a difference in text | `D01-DIFF/nonprice-changed` |
| 8 | D01 | Irreversible or recurring-charge consequences stated before the decision | `D01-APPROVE/irreversible` |
| 9 | D01 | The approval of the stay is recorded; the answer of the hotel is awaited | `D01-APPROVE/recorded-hotel` |
| 10 | D01 | The stay is booked and the facts match | `D01-RESULT/hotel-match` |
| 11 | D08 | The stay is done and verified: the facts match, the receipt is acknowledged | `D08-EMAIL-RESULT/hotel-committed` |
| 12 | D13 | What stands behind the receipt of the stay: connection, decision, terms, operation, observation and acknowledgment | `D13-ACTIVITY/basis-hotel` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D04-HOME/no-agents` | A person signs in and sees the empty registry of D09; an organization is optional |
| `D11-LINK/confirm` | Exact link: acting user, agent and the specific rights, each named |
| `D01-APPROVE/new-revision` | Decision on the new revision, with its differences from the agreed one in view |
| `D08-EMAIL-RESULT/committed` | Done and verified |
| `D13-ACTIVITY/basis` | From a receipt to the exact instance, connection, authority, consent version, observations and ACK; no connection of another party |
| `D12-CONSENT/denied` | Denied: what still works without these rights; the refusal was not hidden and the agent receives a terminal answer |

<a id="handoff-h3"></a>

### handoff:H3 · Connect an unfamiliar API

AC: AC-146

Groups: D03 → D16 → D05 → D06

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D03 | Quickstart begins with L1 on a forum and the role of a separate agent; no organization is needed | `D03-QUICKSTART/l1-forum` |
| 2 | D16 | L1 is working; people's regular sign-in, agent sign-in and acting subjects are shown apart | `D16-WIZARD/done` |
| 3 | D16 | L1 to L4: what is kept, which rights are newly requested, client and transport support | `D16-PROFILES/upgrade` |
| 4 | D05 | Test operation verified by readback, receipt issued, ACK received | `D05-TEST/passed-ack` |
| 5 | D06 | Under investigation | `D06-OPERATION/investigating` |

<a id="handoff-h4"></a>

### handoff:H4 · Revocation and dispute

AC: AC-146

Groups: D13 → D14 → D06 → D08

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D13 | 30 seconds without confirmation: overdue, the operator is notified, sensitive operations stay unavailable | `D13-REVOCATION/overdue` |
| 2 | D14 | Which fact or decision is disputed and why; attach evidence | `D14-APPEAL/compose` |
| 3 | D14 | The appeal about the end of access that a site confirmed late is filed; access stays ended | `D14-APPEAL/late-submitted` |
| 4 | D14 | The appeal about a late confirmation is reviewed by someone else; access stays ended | `D14-APPEAL/late-in-review` |
| 5 | D06 | A failure linked to an appeal | `D06-REVOCATIONS/appeal-linked` |
| 6 | D08 | Result of an appeal | `D08-EMAIL-IDENTITY/appeal-result` |

<a id="handoff-h5"></a>

### handoff:H5 · Private system

AC: AC-146

Groups: D15 → D09 → D12 → D05 → D13

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D15 | Closed circuit: local mode with its own trusted roots | `D15-ISSUERS/local-mode` |
| 2 | D09 | Choose a manifest; nothing is registered at this step | `D09-IMPORT/upload` |
| 3 | D09 | Preview of every row before anything is created | `D09-IMPORT/preview` |
| 4 | D09 | Report per row: created, skipped as identical, failed with the reason | `D09-IMPORT/report` |
| 5 | D12 | Limited to one corporate project and environment | `D12-GRANT/project-scope` |
| 6 | D05 | Role by object by action by scope: the interface, the API and the log give the same decision and the same reason | `D05-ROLES/same-decision` |
| 7 | D13 | Site to agents: which agents a service has admitted for this owner | `D13-CONNECTIONS/by-site` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D15-ORG-AGENTS/handover` | A new curator accepts: the old consent is not widened by the acceptance |

<a id="handoff-h6"></a>

### handoff:H6 · Portability

AC: AC-146

Groups: D10 → D15 → D11 → D13

| # | Group | What the state shows | Screen / state |
|--:|---|---|---|
| 1 | D10 | Owner side: agent, instance and the list of services | `D10-PASSPORT/owner-view` |
| 2 | D15 | 2 of 3 connections moved: one service is unavailable, the other two need nothing more | `D15-MIGRATION/two-of-three` |
| 3 | D11 | Reconnected after a break: a new version of the connection, the same local subject | `D11-SIGNIN/reconnect` |
| 4 | D13 | History at Quay Forum after the move: version 2 ended, version 3 active under the new issuer | `D13-ACTIVITY/moved` |

Alternatives, failures and recovery:

| Screen / state | What the state shows |
|---|---|
| `D13-ACTIVITY/after-revocation` | History stays readable after the connection ended, inside rights and retention |

## Appendix A · Where each operation state is shown

`draft` exists before an offer and has no screen of its own for the person.

| Operation state (PRD 4.3) | Person | Operator | Agent message | Email |
|---|---|---|---|---|
| offered, awaiting_approval | `D01-APPROVE/one-time` | `D06-QUEUE/all` | `D08-AGENT-MSG/needs-decision` | `D08-EMAIL-DECISION/one-time` |
| approved, queued | `D01-RESULT/queued` | `D06-QUEUE/all` | `D08-AGENT-MSG/waiting` | none |
| executing | `D01-RESULT/executing` | `D06-OPERATION/overview` | `D08-AGENT-MSG/waiting` | none |
| pending_verification | `D01-RESULT/pending-verification` | `D06-OPERATION/pending-verification` | `D08-AGENT-MSG/pending-verification` | `D08-EMAIL-RESULT/pending-verification` |
| indeterminate | `D01-RESULT/indeterminate` | `D06-OPERATION/indeterminate` | `D08-AGENT-MSG/indeterminate` | `D08-EMAIL-RESULT/indeterminate` |
| investigating | `D01-RESULT/investigating` | `D06-INVESTIGATE/open` | `D08-AGENT-MSG/indeterminate` | `D08-EMAIL-OPS/investigation` |
| hold | `D01-RESULT/hold` | `D06-QUEUE/review` | `D08-AGENT-MSG/unknown` | none |
| review | `D01-RESULT/review` | `D06-QUEUE/review` | `D08-AGENT-MSG/changed` | `D08-EMAIL-RESULT/review` |
| committed + match + acknowledged | `D01-RESULT/committed-match` | `D06-OPERATION/overview` | `D08-AGENT-MSG/committed` | `D08-EMAIL-RESULT/committed` |
| committed + match, delivery pending | `D01-RESULT/committed-ack-pending` | `D06-REDELIVER/detail` | `D08-AGENT-MSG/ack-pending` | `D08-EMAIL-RESULT/ack-pending` |
| committed + mismatch | `D01-RESULT/committed-mismatch` | `D06-OPERATION/mismatch` | `D08-AGENT-MSG/mismatch` | `D08-EMAIL-RESULT/mismatch` |
| committed, signature_pending | `D01-RESULT/signature-pending` | `D05-SIGNING-KEYS/kms-unavailable` | `D08-AGENT-MSG/committed` | none |
| sold_out | `D01-RESULT/sold-out` | `D06-OPERATION/overview` | `D08-AGENT-MSG/sold-out` | `D08-EMAIL-RESULT/sold-out` |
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
