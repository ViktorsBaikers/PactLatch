# PactLatch · Design index

Status: **design in progress, not accepted**. This folder holds the information architecture and user experience of every PactLatch surface, the isolated preview and the design checks, for specification 2.1 (`../PRD.md`) and design brief 2.1 (`../HALLMARK.md`). The visual direction is concept C (OD-14) and its system is in `../DESIGN.md`. Every applicable state of D01 to D16 has a page in the preview, drawn with that system. Whether a page is rendered clean is said by the `ci` run of its commit and by nothing else. Check results are never written into this file: they live in the summary and artifacts of each `ci` run.

## Migration from 1.4 to 2.1

Package M00 of the PRD moved this folder from the 1.4 brief and its design tooling to Hallmark and specification 2.1. [`migration.json`](migration.json) is the map; CI compares the tree with the base commit on every run.

| Item | State |
|---|---|
| Base | Commit `53352b0`, [run 52227282778](https://github.com/ViktorsBaikers/PactLatch/actions/runs/52227282778): 161 screens, 36 flows, 1,816 pending states, 468 not applicable, 72 linked criteria, 52,893 frames in the full matrix |
| Kept | Every screen, state, flow and criterion link of the base, under the same ID with the same meaning, except the 3 screens that `id_map` in the migration map replaces: `D04-GRANT` by `D12-GRANT`, `D04-GRANT-NEW` by `D12-CONSENT`, `D04-REVOKE` by `D13-REVOKE`. Their states, flow steps, criterion links and registry entries are carried to the successors |
| Added | 66 screens and, after the replacement, 2,109 more applicable states than the base, 23 flows, groups D09 to D16, features K01 to K05, criteria AC-101 to AC-200, the release register |
| Now | 224 screens, 3,975 applicable states, 605 not applicable, 59 flows, 152 criteria with something to look at, 117,141 state frames in the full matrix |
| History | The 1.4 concepts and the files of the earlier design tooling stay in Git at the base commit. The folder named under `frozen` in the migration map must stay byte for byte as it was. No active design input may name the earlier tooling; the migration map is the one place that does |
| Checked in CI | A lost screen, state, flow step or criterion link; an ID reused with another route, title, kind or applicability; a replaced ID that is in the inventory again, or whose successor is missing or not applicable; a registry that requires less than it did at the base; a changed historical file. The base commit is also restored into a temporary copy and must pass its own self-test |

Owner decisions in force. OD-01 to OD-11 are carried over without change; OD-12 and OD-13 were made during the migration, OD-14 after the concepts were compared:

| ID | Decision |
|---|---|
| OD-01 | Quality bar: exceptionally well-crafted, distinctive, trustworthy, technically sophisticated and human; a world-class open-source product designed as carefully as the best commercial software. |
| OD-02 | Priorities: clarity, precision, typography, visual hierarchy, usability and meaningful interactions. |
| OD-03 | Own recognizable identity. No generic SaaS templates, excessive cards, decorative gradients, unnecessary animations or stereotypical AI-generated interfaces. |
| OD-04 | Concepts are compared as code-based interactive prototypes; the owner personally chooses the visual direction after comparing several concepts. |
| OD-05 | The design preview uses the product UI stack (Astro, React islands, React Aria Components, CSS Modules, custom properties), is built only in GitHub Actions, is isolated from the product build and runs on synthetic data. Never Tailwind CSS or shadcn/ui. |
| OD-06 | Authorship: the publisher is shown as the PactLatch open-source project maintained by ViktorsBaikers. No company name or email address is invented. |
| OD-07 | Channels: community contact is GitHub Discussions and Issues; security disclosure is GitHub private vulnerability reporting. |
| OD-08 | Languages: EN copy uses US English spelling; dates are unambiguous with the year, time is 24-hour with an explicit zone; machine identifiers keep their PRD spelling. |
| OD-09 | The owner reviews RU and LV copy as a native reader and signs it off. |
| OD-10 | The preview bundle of a public repository is encrypted with the repository secret DESIGN_PREVIEW_KEY. |
| OD-11 | The three concepts of 1.4 (A Receipt, B Version comparison, C Read-back) are not the direction. The owner asked for three new concepts made with Hallmark. |
| OD-12 | Light and dark themes are both mandatory, and each of the three concepts is compared in both. |
| OD-13 | Agent routes: asked whether /agents or /me/agents is canonical, the owner answered that what is technically correct holds and left the reading to the migration. It is applied as the 2.1 tree whose paths match the PRD resources: /agents, /consent, /grants/{id}, /connections and /revocations/{id}. The 1.4 cabinet screens for one grant, for linking an agent and for revoking are replaced through id_map; the list of grants at /me/agents stays in the cabinet. |
| OD-14 | The visual direction of PactLatch is concept C of the 2.1 round, the seal of woven rings in two inks. The owner chose it on 2026-12-29 after comparing three interactive concepts, and the same day chose Onest as the typeface. Concepts A and B leave the preview and stay in Git history. DESIGN.md, design/tokens.json and design/components/ describe the chosen system. This is the choice of a direction; approval of a version of the whole set is a separate decision through design/handoff.json. |
| OD-15 | PRD.md and HALLMARK.md are not published. The repository records their SHA-256 in [`sources.sha256`](sources.sha256), and the design check takes that record in place of the files. CI cannot compare a recorded hash with a text it does not have; the owner can. Decided on 2027-01-02. |

Waiting for the owner:

| ID | Question |
|---|---|
| ND-02 | RU and LV copy review by the owner. |
| ND-03 | Screens, states, routes, roles and permissions added for D09 to D16 are an information-architecture draft taken from HALLMARK.md and PRD 2.1. They need the owner's review before they are designed. |
| ND-04 | The group paths of journey:R1 to journey:R7 are a proposal: PRD 10.4 gives sequences, not groups. |
| ND-05 | Open questions Q-01 to Q-05 of the 1.4 index stay open. |

## Owner decision on the visual direction

| Item | State |
|---|---|
| Concepts compared | Three made with Hallmark: A Editorial, B Comparison instrument, C Authored, on the same scenes, data and tasks, at 390 and 1280 px, in light and dark (OD-12) |
| Decision | **C, chosen by the owner on 2026-12-29** (OD-14), with Onest as the typeface. The system is described in [`../DESIGN.md`](../DESIGN.md) |
| In the tree at this commit | [`preview/src/system/`](preview/src/system/) holds the chosen system's pages, listed in its `manifest.json`: `components`, `brand`, the reference scenes `home`, `passport` and `approval`, and `social`. CI captures them as `_system/…` and reads the interface pages with the Hallmark detector. A page without a light or a dark frame at 390 or 1280 px is `SYSTEM_THEME_MISSING`; a page whose light and dark frames are the same bytes is `SYSTEM_THEME_SAME`. Concepts A and B and the comparison sheets were removed with the choice and stay in Git history |
| Isolation | The system's pages are not inventory states and are counted in no total. `DESIGN.md` is the only file of that name |
| Final approval of the whole system | Separate decision, through `design/handoff.json` (PRD 8.0) |

## Files

| File | Content |
|---|---|
| [`inventory.json`](inventory.json) | 224 screens in D01 to D16, 3,975 applicable states, 605 states marked not applicable with a reason, 59 flows, the index from each criterion to its screens and flows, and the evidence type and lead package of all 200 criteria. The only source of the link between an ID and its state |
| [`flows.md`](flows.md) | F-01 to F-36 with alternatives, failures and recovery; the journeys `journey:J01` to `journey:J10` and `journey:R1` to `journey:R7`; the handoff paths `handoff:H1` to `handoff:H6` |
| [`migration.json`](migration.json) | The base commit, what was kept, replaced and added, the owner decisions, the questions waiting for the owner |
| `../PRODUCT.md` | Product context: audiences, vocabulary, trust boundaries, constraints |
| `../HALLMARK.md`, `../PRD.md` | Brief and specification. The owner keeps them outside the public repository (OD-15); [`sources.sha256`](sources.sha256) records the SHA-256 of each |
| [`preview/`](preview/) | Isolated prototype on the product UI stack (Astro, React, React Aria Components): an index, one index per group at `/g/{group}/` built from the inventory, the route that renders `src/states/{screen_id}/{state_id}.astro`, and the pages of the chosen system under `src/system/`: the components page with every state, the brand page, the three reference scenes and the social image |
| [`check.mjs`](check.mjs), [`checks/`](checks/) | The design checker, its policy, the coverage registry, the pinned Hallmark configuration and adapter, the capture script, the JSON schemas and the checker's own fixtures. They run in GitHub Actions only |
| `../DESIGN.md` | The chosen design system: brand, colour, type, grid, surfaces, interaction, accessibility, component semantics, licences |
| [`tokens.json`](tokens.json) | The tokens. `components/tokens.css` is the same values as custom properties, and CI fails on a difference (`TOKENS_DRIFT`) |
| [`components/`](components/) | The component styles and the icon sprite, indexed in its `README.md` |
| [`brand/`](brand/) | The mark, its reversed and one-ink forms, the favicon and the lockup |
| [`evidence/`](evidence/) | The index of what was checked and how, the critique, the audit and the Hallmark record. Written by the author of the design, not by an independent reviewer; each file says so |
| `handoff.json` | Not created. Only the owner's approval creates it |

How the inventory was produced: compact screen and flow definitions were written by hand and expanded with a throwaway script that keeps the 1.4 records byte for byte and stops on a duplicate ID or a reference to a state that does not exist. That is authoring, not verification. Verification is the `ci` workflow described below.

## Identifiers

- `screen_id` is `Dnn-NAME`; `nn` is the surface group, `01` to `16`. `state_id` is lowercase kebab-case, unique inside its screen.
- The pair `screen_id/state_id` names one state. It does not change with theme, language or width; those are parameters of the preview.
- Every pair has a planned preview path `s/{screen_id}/{state_id}/` and a planned result path `evidence/results/{screen_id}/{state_id}.json`. The `status` field of a pair never says more than the last CI run showed: a pair is `pending` until a finished run of the commit that drew it shows more, and the field is raised only from that run. A state with no action says so with `end: true`; `focus` and `right` name where the focus lands and the permission a state needs.
- A screen may list `variants`: route variants that share its states and differ in data (43 integration slugs, 20 documentation sections).
- D07 host states carry a `lifecycle` step. Each of the ten hosts covers all twelve steps: install, configure, permissions, connection, operation, result, recheck, log, update, disable, migrate, reconnect.
- A state of one of the five 2.1 functions carries `feature` (K01 to K05) and, for a mandatory state, `feature_state`.
- Flow IDs have a namespace: `F-01` to `F-36`, `journey:J01`, `journey:R1`, `handoff:H1`. Release items are `release:R01` to `release:R26`; `journey:R1` and `release:R01` are different things and are never written without the prefix.
- An ID is never reused. A rename or a replacement needs an entry in `migration.json` → `id_map`; without one CI reports the old ID as lost, and a replaced ID that comes back is rejected.

## Surface map

An asterisk marks a screen added in 2.1.

| Group | Screens | States | Not applicable | Added | Screen IDs |
|---|--:|--:|--:|--:|---|
| D01 Approval and receipt | 10 | 278 | 16 | 0 | `D01-APPROVE`, `D01-DIFF`, `D01-DENY`, `D01-REQUEST-NEW`, `D01-RESULT`, `D01-GROUP`, `D01-RECEIPT`, `D01-HISTORY`, `D01-EVIDENCE`, `D01-DISPUTE` |
| D02 Public site and demo | 21 | 77 | 154 | 6 | `D02-SHELL`, `D02-HOME`, `D02-PLAYGROUND`, `D02-SECURITY`, `D02-PRIVACY`, `D02-TERMS`, `D02-LICENSE`, `D02-SELFHOST`, `D02-CLOUD`, `D02-RELEASES`, `D02-STATUS`, `D02-COMMUNITY`, `D02-OFFLINE`, `D02-404`, `D02-5XX`, `D02-SUPPORT`\*, `D02-REPORT-ABUSE`\*, `D02-ACCESSIBILITY`\*, `D02-SUBPROCESSORS`\*, `D02-GOVERNANCE`\*, `D02-SUPPORT-POLICY`\* |
| D03 Documentation, catalogue and verification | 9 | 79 | 62 | 1 | `D03-DOCS`, `D03-QUICKSTART`, `D03-API`, `D03-PROTOCOL`, `D03-INTEGRATIONS`, `D03-INTEGRATION`, `D03-VERIFY`, `D03-BENCHMARKS`, `D03-COMPATIBILITY`\* |
| D04 Sign-in and cabinet | 12 | 145 | 19 | 0 | `D04-SIGNIN`, `D04-RECOVERY`, `D04-INVITE`, `D04-ORG-SELECT`, `D04-ORG-CREATE`, `D04-ONBOARD`, `D04-SHELL`, `D04-HOME`, `D04-AGENTS`, `D04-DEVICES`, `D04-HISTORY`, `D04-SETTINGS` |
| D05 Developer and administrator | 23 | 402 | 26 | 0 | `D05-ACTIONS`, `D05-SERVICES`, `D05-CONNECT`, `D05-IMPORT`, `D05-MAP`, `D05-TEST`, `D05-MANIFEST`, `D05-WRITE`, `D05-AGENT-APPS`, `D05-MEMBERS`, `D05-ROLES`, `D05-POLICIES`, `D05-POLICY-EDIT`, `D05-POLICY-SIM`, `D05-POLICY-PUBLISH`, `D05-QUOTAS`, `D05-CREDENTIALS`, `D05-SIGNING-KEYS`, `D05-SUBSCRIPTIONS`, `D05-NOTIFY`, `D05-CONFIG-TRANSFER`, `D05-PRODUCTION`, `D05-AUDIT` Added states: `admission` in `D05-SERVICES`; `directory-managed` and `deactivated` in `D05-MEMBERS`; `awaiting-second` and `second-review` in `D05-POLICY-PUBLISH` |
| D06 Operations, support and cloud | 21 | 378 | 22 | 4 | `D06-QUEUE`, `D06-SEARCH`, `D06-OPERATION`, `D06-RECONCILE`, `D06-REDELIVER`, `D06-INVESTIGATE`, `D06-DISPUTE`, `D06-COMPENSATE`, `D06-EXPORT`, `D06-MONITOR`, `D06-CONTROLS`, `D06-RECOVERY`, `D06-RETENTION`, `D06-SUPPORT-ACCESS`, `D06-SUPPORT-SESSION`, `D06-CLOUD-ORGS`, `D06-CLOUD-ORG`, `D06-REVOCATIONS`\*, `D06-SUPPORT-CASE`\*, `D06-COST`\*, `D06-ENVIRONMENT`\* Added states: `backups`, `restore-confirm`, `rollback-confirm`, `duty`, `incidents`, `incident` and `runbooks` in `D06-ENVIRONMENT`; `abuse-queue` in `D06-CLOUD-ORGS`; `abuse-report` and `restricted` in `D06-CLOUD-ORG`; `list`, `thread`, `reply-undelivered`, `support-view` and `deleted` in `D06-SUPPORT-CASE` |
| D07 Embedding and CMS | 63 | 1,506 | 87 | 11 | Unchanged from 1.4: `D07-EMBED-APPROVAL`, `-STATUS`, `-RECEIPT`; per host `D07-{HOST}-SETUP`, `-OP`, `-LOG`, `-LIFE` for `WP`, `WOO`, `DRUPAL`, `JOOMLA`, `WHMCS`, `MAGENTO`, `PRESTA`, `SHOPIFY`, `CMS`, `PRIVATE`; external boundary `D07-EXT-{PROFILE}`. Added: `D07-EMBED-AGENT` and `D07-{HOST}-AGENTS` for the same ten hosts. Added for a move and a reconnection: `move`, `moved` and `reconnect` in every `D07-{HOST}-LIFE` |
| D08 Notifications, export and terminal | 24 | 174 | 159 | 3 | `D08-INBOX`, `D08-NOTIF-PREFS`, `D08-LIVE-NOTICE`, `D08-LINK`, `D08-EMAIL-DECISION`, `D08-EMAIL-RESULT`, `D08-EMAIL-GRANT`, `D08-EMAIL-ACCESS`, `D08-EMAIL-ADMIN`, `D08-EMAIL-OPS`, `D08-EXPORT-RECEIPT`, `D08-PRINT`, `D08-AGENT-MSG`, `D08-CLI-INIT`, `D08-CLI-DOCTOR`, `D08-CLI-DEMO`, `D08-CLI-CONNECTOR`, `D08-CLI-VERIFY`, `D08-CLI-EXPORT`, `D08-CLI-MIGRATE`, `D08-CLI-COMMON`, `D08-EMAIL-IDENTITY`\*, `D08-CLI-REVOKE`\*, `D08-AGENT-IDENTITY`\* |
| D09 Registry and registration wizard | 5 | 89 | 7 | 5 | `D09-AGENTS`\*, `D09-NEW`\*, `D09-CLAIM`\*, `D09-IMPORT`\*, `D09-RECOVERY`\* |
| D10 Passport, publisher and instances | 7 | 129 | 6 | 7 | `D10-AGENT`\*, `D10-PASSPORT`\*, `D10-INSTANCES`\*, `D10-VERSIONS`\*, `D10-TRANSFER`\*, `D10-PUBLISHERS`\*, `D10-CARD`\* |
| D11 Registration at a service and sign-in | 7 | 104 | 16 | 7 | `D11-CONNECT`\*, `D11-REGISTER`\*, `D11-SIGNIN`\*, `D11-LINK`\*, `D11-SERVICE-ROLE`\*, `D11-DEVICE`\*, `D11-EMBED`\* |
| D12 Permissions and delegation | 2 | 82 | 3 | 2 | `D12-CONSENT`\*, `D12-GRANT`\* |
| D13 Access center and history | 4 | 175 | 2 | 4 | `D13-CONNECTIONS`\*, `D13-ACTIVITY`\*, `D13-REVOKE`\*, `D13-REVOCATION`\* |
| D14 Trust, reputation and appeals | 6 | 159 | 9 | 6 | `D14-TRUST`\*, `D14-POLICY`\*, `D14-DIRECTORY`\*, `D14-MODERATION`\*, `D14-APPEAL`\*, `D14-PACKET`\* |
| D15 Organizations and federation | 5 | 115 | 1 | 5 | `D15-ORG-AGENTS`\*, `D15-ISSUERS`\*, `D15-MIGRATION`\*, `D15-PRIVACY`\*, `D15-DIRECTORY-SYNC`\* |
| D16 Integration for the service owner | 5 | 83 | 16 | 5 | `D16-AGENT-LOGIN`\*, `D16-WIZARD`\*, `D16-SANDBOX`\*, `D16-PROFILES`\*, `D16-SIMULATION`\* |
| **Total** | **224** | **3,975** | **605** | **66** | |

## Registers of 2.1

`checks/coverage.json` holds what the specification fixes, and CI rejects anything more or less: groups D01 to D16, criteria AC-001 to AC-200, features K01 to K05, journeys J01 to J10 and R1 to R7, release items `release:R01` to `release:R26` (AC-164 to AC-189) and the 30 packages with their dependencies.

Criteria by evidence type. A backend or delivery criterion is counted in the register and gets no invented page:

| Type | Criteria | Needs |
|---|--:|---|
| `screen` | 136 | At least one screen or state in `ac_index` |
| `journey` | 13 | A flow in `ac_index` |
| `backend` | 14 | Nothing in this folder; the product packages prove it |
| `delivery` | 37 | Nothing in this folder; CI and release evidence prove it |

Features. Each mandatory state exists as an inventory state, each entry group has a state of the feature, and each of its three criteria is carried by one of its states:

| Feature | Criteria | Entry groups | Mandatory states |
|---|---|---|---|
| K01 | AC-149 to AC-151 | D13, D12, D06, D08, D07 | `queued`, `stored`, `applying`, `applied`, `verified`, `overdue`, `unreachable`, `unsupported`, `conflict` |
| K02 | AC-152 to AC-154 | D16, D05, D12 | `empty-sample`, `import`, `schema-error`, `evaluating`, `stopped`, `partial-coverage`, `insufficient-data`, `ready`, `stale`, `deleted` |
| K03 | AC-155 to AC-157 | D13, D12, D15, D07 | `aligned`, `site-broader`, `site-narrower`, `diverged`, `orphaned`, `unknown`, `stale` |
| K04 | AC-158 to AC-160 | D01, D14, D08, D03, D06 | `excluded-field`, `no-rights`, `expired`, `original-unavailable`, `unknown-publisher`, `correction`, `incomplete-observation`, `dispute` |
| K05 | AC-161 to AC-163 | D03, D16, D07, D02, D05 | `contract-only`, `reference`, `official-sandbox`, `live-verified`, `pending`, `fail`, `stale`, `unavailable`, `pass`, `unsupported-version` |

Journeys and handoff paths. The order of groups is fixed in the registry and compared with the `path` of the flow:

| ID | Title | AC | Groups |
|---|---|---|---|
| `journey:J01` | Sign in to an independent forum | AC-190 | D02 → D09 → D10 → D11 → D07 → D13 |
| `journey:J02` | WordPress, then WooCommerce | AC-191 | D16 → D07 → D11 → D12 → D01 → D13 |
| `journey:J03` | One line of three changed in an order | AC-192 | D12 → D01 → D08 |
| `journey:J04` | The site wrote the order and the answer was lost | AC-193 | D01 → D06 → D08 → D03 |
| `journey:J05` | One agent, three independent sites | AC-194 | D13 → D12 → D06 → D08 |
| `journey:J06` | A curator leaves an organization | AC-195 | D15 → D12 → D13 → D05 |
| `journey:J07` | Booking and ticket issue | AC-196 | D01 → D13 → D06 → D08 |
| `journey:J08` | Parallel sale of the last seat, and recovery | AC-197 | D05 → D06 → D01 → D08 |
| `journey:J09` | Leaving PactLatch | AC-198 | D10 → D15 → D11 → D13 |
| `journey:J10` | A system unknown in advance | AC-199 | D03 → D16 → D05 → D06 |
| `journey:R1` | Registry, ownership, WordPress site, repeat sign-in, block | AC-119, AC-148 | D09 → D10 → D11 → D07 → D13 |
| `journey:R2` | Two sites, two tenants, self-hosted and federated registries, then a move | AC-109, AC-113, AC-115 | D10 → D15 → D11 → D15 |
| `journey:R3` | Existing account, partial scope, safe read, revocation, network recovery | AC-121, AC-128, AC-130 | D11 → D12 → D13 → D06 |
| `journey:R4` | Service agent, preview, two requests for the last unit, reconciliation, curator change | AC-122, AC-157 | D15 → D11 → D05 → D01 → D06 → D15 |
| `journey:R5` | Linked trip, changed terms, new consent, lost answer, receipt, repeated ACK | AC-144 | D12 → D01 → D06 → D08 |
| `journey:R6` | Version, reputation and dispute, correction, backup restore | AC-135, AC-139 | D10 → D14 → D06 |
| `journey:R7` | L1 to L4 to L2 on one CMS and on an arbitrary API | AC-142 | D16 → D07 → D13 |
| `handoff:H1` | First visit to a forum | AC-146 | D02 → D09 → D10 → D11 → D07 → D13 |
| `handoff:H2` | Hotel | AC-146 | D04 → D11 → D12 → D01 → D08 → D13 |
| `handoff:H3` | Connect an unfamiliar API | AC-146 | D03 → D16 → D05 → D06 |
| `handoff:H4` | Revocation and dispute | AC-146 | D13 → D14 → D06 → D08 |
| `handoff:H5` | Private system | AC-146 | D15 → D09 → D12 → D05 → D13 |
| `handoff:H6` | Portability | AC-146 | D10 → D15 → D11 → D13 |

The group paths of `journey:R1` to `journey:R7` are a proposal (ND-04): PRD 10.4 gives sequences, not groups.

## Routes

Site routes are the ones PRD 8.1 names. The PRD defines API resources but no app routes, so app, host and channel routes below are design proposals.

| Area | Pattern | Notes |
|---|---|---|
| Public site | `/`, `/playground`, `/docs`, `/quickstart`, `/api`, `/protocol`, `/integrations`, `/integrations/{slug}`, `/verify`, `/benchmarks`, `/security`, `/privacy`, `/terms`, `/license`, `/self-host`, `/cloud`, `/releases`, `/status`, `/community` | EN at the root, `/ru/…` and `/lv/…` prefixes. Works from a base path |
| Public site, added in 2.1 | `/agents`, `/agent-sign-in`, `/developers/agent-login`, `/directory`, `/support`, `/support/cases/{id}`, `/report-abuse`, `/accessibility`, `/subprocessors`, `/governance`, `/releases/support-policy`, `/integrations/{slug}/compatibility` | Required by the registry in the same way |
| Approval surface | `/approve/{offer_id}`, `/operations/{operation_id}`, `/groups/{group_id}`, `/receipts/{receipt_id}` | Trusted surface, signed in separately from the agent |
| Personal cabinet | `/me`, `/me/agents`, `/me/history`, `/me/devices`, `/me/notifications`, `/me/settings` | For the person who delegated |
| Console | `/org/{org}/{env}/…` | Organization and environment are in the path and named in text, so test and live never differ by color alone |
| Platform (cloud only) | `/platform/orgs`, `/platform/support/{org}` | Absent in a self-hosted install |
| Access | `/signin`, `/recover`, `/invite/{token}`, `/orgs`, `/l/{token}` | `/l/{token}` is the landing for every link sent in a message |
| Hosts | The host's own admin pages | Host navigation is kept; only PactLatch's panels are designed |
| Channels | Email, print, CLI, agent message | No route; identified by screen ID |

Routes each new group must have, from the brief:

| Group | Routes |
|---|---|
| D09 | `/agents`, `/agents/new` |
| D10 | `/agents/{id}`, `/agents/{id}/passport`, `/agents/{id}/instances`, `/publishers` |
| D11 | `/connect`, `/register-agent`, `/agent-sign-in`, `/device` |
| D12 | `/consent`, `/grants/{id}` |
| D13 | `/connections`, `/activity`, `/revocations/{id}` |
| D14 | `/trust`, `/directory`, `/appeals/{id}` |
| D15 | `/organization/agents`, `/issuers`, `/migrations/{id}`, `/privacy/requests` |
| D16 | `/developers/agent-login` |

## Actors and permissions

PRD 4.2 requires an explicit role matrix and does not give one. The table is a design proposal; screens depend on permission keys, not on role names, so the product can move a key between roles without changing a screen. Qualifiers: *test* means the test environment only, *assigned* means a separately assigned right, *own* means own objects only, *grant* means only inside an active temporary grant.

| Permission | Held by |
|---|---|
| `self.decide`, `self.history` | user, approver |
| `self.grants`, `self.dispute` | user |
| `decisions.second` | approver |
| `operations.read` (masked) | owner, admin, operator, auditor, developer (test), support (grant) |
| `operations.read_sensitive` | owner, operator (assigned), auditor (assigned) |
| `operations.reconcile`, `disputes.manage`, `compensations.request` | owner, operator |
| `operations.cancel` | user (own), operator |
| `deliveries.redeliver` | owner, operator (assigned) |
| `exports.create` | owner, auditor, operator (assigned) |
| `audit.read` | owner, admin, auditor |
| `services.read` | owner, admin, developer, operator, auditor |
| `services.manage` | admin, developer |
| `services.enable_write`, `production.enable` | owner |
| `policies.edit`, `policies.publish`, `members.manage`, `signing_keys.manage`, `subscriptions.manage`, `config.transfer`, `retention.manage`, `support_access.grant` | owner, admin |
| `credentials.manage`, `agent_apps.manage` | owner, admin, developer (test) |
| `quotas.read` | owner, admin, developer, operator |
| `writes.pause` | owner, admin, operator |
| `monitoring.read` | owner, admin, operator, auditor |
| `cloud.orgs.manage` | cloud operator |
| `cloud.support.session` | support (grant) |
| `host.configure`, `host.operate` | host administrator; host user (own) for `host.operate` |

Rules taken directly from the PRD: any explicit denial wins; a connection administrator does not inherit the right to purchase; the agent never holds `self.decide`; configuration, approval, sensitive reading, redelivery and export are separate rights.

Actors added in 2.1:

| Actor | Meaning |
|---|---|
| `publisher` | Publisher or developer of an agent: vouches for origin and version, holds no owner rights |
| `service_owner` | Owner of a site, CMS or API that accepts agents |
| `curator` | Curator answerable for a service agent inside an organization |
| `moderator` | Reviewer of registrations, directory entries, complaints and appeals; never the applicant |
| `recipient` | Recipient of a dispute packet or of a passport presentation |

Permissions added in 2.1 for D09 to D16 and the five functions. They are a draft for the owner's review (ND-03):

| Permission | Meaning | Held by |
|---|---|---|
| `agents.read` | See own agents, instances and versions | user, owner, admin, curator, auditor |
| `agents.manage` | Register, suspend, revoke and recover own agents | user, owner, admin, curator |
| `agents.transfer` | Start or answer an ownership transfer | user, owner |
| `instances.manage` | Confirm, rotate, suspend and revoke an instance | user, owner, admin, curator |
| `publishers.manage` | Verify a publisher domain and declare versions | publisher, owner, admin |
| `connections.read` | See connections, effective rights and activity | user, owner, admin, curator, auditor |
| `connections.revoke` | End a session, grant, connection, instance or agent | user, owner, admin, curator |
| `consent.decide` | Decide what an agent may do and what is disclosed | user, approver |
| `revocations.redeliver` | Redeliver a revocation notice without repeating any operation | owner, operator |
| `trust.read` | See trust facts, their source and age | user, owner, admin, service_owner, auditor |
| `trust.policies` | Edit and simulate admission rules | owner, admin, service_owner |
| `appeals.file` | Dispute a fact or a decision | user, owner, publisher |
| `appeals.decide` | Decide an appeal as someone other than the applicant | moderator |
| `directory.moderate` | Moderate directory entries, complaints and registration limits | moderator |
| `issuers.manage` | Manage the own issuer and trusted issuers | owner, admin |
| `org_agents.manage` | Assign service roles and curators | owner, admin |
| `migrations.manage` | Move a passport to another issuer | user, owner, admin |
| `privacy.request` | Export, close the profile, request deletion | user, owner |
| `site.agent_login` | Configure agent registration and sign-in for a service | service_owner, developer, admin, host_admin |
| `registrations.moderate` | Approve, decline or block an agent at this service | service_owner, host_admin, moderator |
| `packets.create` | Assemble and withdraw a dispute packet | user, owner, operator |
| `support.cases` | Open and follow own support cases | user, owner, admin, developer |
| `support.handle` | Handle a case inside the material the customer released | support |
| `costs.read` | See cost, limits and budget thresholds | owner, admin, cloud_operator |
| `infra.manage` | Switch, roll back and drain an environment | owner, cloud_operator |

## States and matrices

Every screen answers for the nine standard kinds: normal, empty, loading, partial, stale, forbidden, error, offline, reopen. A kind is either present as a state or marked `not_applicable` with a reason code from `na_reasons`. Screen-specific states add to these; `busy` marks an in-flight step.

| Channel | Matrix |
|---|---|
| Web and embeds | 320, 390, 768, 1280, 1920 px × light, dark × EN, RU, LV |
| Host admin panels | Same as web, inside a neutral frame that stands for the host chrome |
| Email | HTML and plain text × 320, 600 px × light, dark (HTML only) × EN, RU, LV |
| Print | A4, Letter × light × EN, RU, LV |
| CLI | 80, 120 columns × color, no color × EN, RU, LV for human text (see Q-01) |
| Agent message | Plain text × EN, RU, LV |

## How ambiguities were resolved

Each resolution stays inside the PRD. Where the PRD is silent and the choice is not obviously mine to make, it is repeated under "Questions for the owner".

| ID | Ambiguity | Resolution |
|---|---|---|
| U-01 | Who decides which actions a screen offers | Only the server's `next_actions`. The interface never infers availability |
| U-02 | The brief's scene offers "Review changes" and "Refuse" but no approval | The change notice has exactly those two actions. Approval exists only on the new revision, with the differences in view |
| U-03 | "Refusal as available as approval" | Both take one activation and sit side by side; neither has default focus. A reason for refusing is optional and asked afterwards |
| U-04 | Whether the diff is a screen or a region | Both: it is a region of the decision and a directly linkable state (`D01-DIFF`), paired per field on narrow widths |
| U-05 | One-time permission vs standing grant | Different states with different action labels; limits are a separate step; a one-time approval never creates a grant |
| U-06 | A second approver changes their mind | Not offered. The PRD allows one decision per person per revision; a new revision asks both again |
| U-07 | Deadlines without sound or color | Absolute time with zone plus remaining time in text |
| U-08 | Session expires during a decision | Return to the same object; the decision is never submitted automatically |
| U-09 | Connection lost after sending a decision | Read the outcome from the server; never resend |
| U-10 | "No access" vs "not found" | One state, same wording, nothing revealed (PRD 5.2, 404 rule) |
| U-11 | How links in messages behave | One link per message to `D08-LINK`, which requires sign-in. No action links, nothing approved through GET |
| U-12 | Recovery when identity belongs to an external provider | Text-only recovery; where the provider owns the account, the handoff and the organization admin path are explained |
| U-13 | Compensation, dispute, redelivery, re-read, new operation | Five different labels and screens. Compensation and "new operation" always need their own decision |
| U-14 | Unmasking sensitive data | Per view, with a reason, audited, behind its own right |
| U-15 | Test vs live without color | Environment is in the URL and named in the frame; switching asks for confirmation |
| U-16 | Legal pages before the owner verifies them | Each has a visible "pending owner verification" state |
| U-17 | Pages with no data yet (`/status`, `/releases`, `/benchmarks`, `/cloud`) | Each has an honest empty state that says nothing exists yet |
| U-18 | Locale routing | Site: path prefix. App: personal setting. API reference: English body with localized navigation (PRD 8.1) |
| U-19 | Email, print and CLI sizes | 320 and 600 px; A4 and Letter; 80 and 120 columns |
| U-20 | External services | One boundary screen per PRD 7.3 profile with level, handoff, return, interruption, error and observe-only; their own screens are not reproduced |

## Interactions the sources imply but do not describe

These were added so that no flow dead-ends. None changes a requirement.

| ID | Added | Why |
|---|---|---|
| M-01 | `D12-CONSENT`: review an agent's request, set limits, confirm | The PRD says the user links an agent and sets limits; no screen was described |
| M-02 | `D01-REQUEST-NEW`: ask for new terms | "Changing the terms" must be as reachable as refusal; `next_actions` includes `request_new_offer` |
| M-03 | `D08-LINK`: landing for links, with expiry, reuse and wrong account | The brief lists link expiry and return after sign-in |
| M-04 | `D08-LIVE-NOTICE`: in-app notice of a decision or a changed revision | AC-059 needs the change announced without moving focus |
| M-05 | `D01-DISPUTE`: dispute by the person | The brief names a dispute in D01 and D06; only the operator side was implied |
| M-06 | `D05-ACTIONS`: human view of the action catalogue | AC-001 and AC-003 need a place where removed capabilities are visible |
| M-07 | `D05-AGENT-APPS`: register and suspend agent applications, MCP details | AC-057 |
| M-08 | `D05-SIGNING-KEYS`: active key, rotation, archive, key service failure | AC-041 and AC-042 |
| M-09 | `D05-WRITE`: enabling write as its own step | PRD 7.1: read-only by default, owner plus passed tests |
| M-10 | `D06-CONTROLS`: pause and resume writes, switch off optimizations | PRD 9.2 and 6.4 |
| M-11 | `D06-RECOVERY`: loss window and reconciliation | PRD 9.2 and AC-072 |
| M-12 | `D06-RETENTION`: retention, legal hold, subject export and deletion | PRD 9.1 and AC-043 (see Q-03) |
| M-13 | `D06-SUPPORT-SESSION` and the banner in `D04-SHELL` | Support access must be visible to both sides |
| M-14 | Trusted key set on `D03-VERIFY` | Keys carried inside a receipt must not be trusted |
| M-15 | Session-expiring warning and environment switch confirmation in `D04-SHELL` | Expiry and environment separation |

## Questions for the owner

| ID | Question | What I assumed |
|---|---|---|
| Q-01 | Is human-readable CLI output localized to RU and LV? | Yes for prose; JSON, identifiers and exit codes stay invariant |
| Q-02 | Is the permission table above acceptable as the basis for screens? | Yes, as a proposal the product may adjust |
| Q-03 | Should retention, legal hold and subject deletion have a console screen, or stay CLI-only? | Console screen `D06-RETENTION` |
| Q-04 | How is an embedded approval isolated from the host page? | Terms summary in the host; the decision in a frame from the approval origin, or a full-page handoff when the frame cannot sign in |
| Q-05 | Is one-step refusal with an optional reason afterwards right? | Yes (U-03) |

## Acceptance criteria

`inventory.json` → `ac_index` lists the pairs and flows for each criterion, and `ac_evidence` gives the evidence type, the lead package and the packages that consume it. 152 of the 200 criteria map to at least one screen or flow; every `screen` and `journey` criterion is among them. AC-081 is covered by flows F-01 to F-12. AC-082 is attached to every standard state. AC-190 to AC-199 are the journeys J01 to J10.

## CI and review

All automated checks, builds, renders and tests run in GitHub Actions (PRD 9.4). Nothing in this folder is meant to be run on a workstation, and that includes Hallmark's detector.

| Workflow | When | What it does |
|---|---|---|
| `ci` (`.github/workflows/ci.yml`) | Every push to main; manually with `expected_sha` | `plan`: workflow syntax, pinned actions, path boundary, schemas of the policy and of the Hallmark configuration, cost of the whole matrix. `design`: see below. `ci-required`: the single result, from job results plus evidence read back from the run |
| `design` (`design.yml`) | Called by `ci` | Checker self-test with the migration scenarios, one preview build from the exported design sources only, the choice of pages for this run, frames and axe for each of them across its whole matrix, the pinned Hallmark detector, coverage against `checks/coverage.json`, the migration comparison, manifest, resources, stage B |
| `Approve design` (`approve-design.yml`) | Manually, by an authorized owner | Verifies run A and the five values, records the decision as an artifact. It does not change Git |

Required checks (`checks/policy.json`): `plan`, `selftest`, `preview`, `coverage`, `acceptance`, `migration`, `hallmark`. A check that is missing, skipped, cancelled or unknown fails `ci-required`.

Profiles and stages:

| Name | Meaning |
|---|---|
| `bootstrap` | Workflow rules and path boundaries only |
| `design-in-progress` | An incomplete draft passes with an explicit list of gaps. The summary says "DRAFT, NOT ACCEPTED" |
| `candidate` | Manual run of `ci` with profile `candidate`: any gap fails. A complete run is commit A |
| `design-accepted` | Never written in the policy. It is derived when `design/handoff.json` is tracked, and then every push needs a complete check and a verified owner approval. Bridge, job and DevRites paths open only at this stage |

What a green `ci` means on a draft: the workflow rules hold, no product code is in the repository, the inventory agrees with the registry and with the 2.1 shape, nothing of the base was lost, every rendered state was captured and read by the detector, and no status claims more than the run shows. It does not mean the design is complete or accepted.

A state's real status comes from the run, not from the `status` field: `pending` (no file in `preview/src/states/`), `ready` (rendered), `verified` (every frame of its matrix exists with no finding, and the detector rendered it with no Floor or Reflex finding). A `status` above what the run shows fails the check.

What the run compares, expected against actual:

| Check | Rejected |
|---|---|
| Selection | A page that changed and was not taken, a list of pages other than the one this commit needs, a result of another commit, a candidate that did not take the whole matrix |
| Frames | A frame missing from the matrix of the registry, a frame outside it, a frame byte for byte equal to the frame of another state, a page with no text, a redirect, a missing shard |
| Group indexes | An index at `/g/{group}/` that does not list exactly the applicable states of the inventory, or does not link exactly the rendered ones |
| Inventory | A group outside D01 to D16, a screen or route the registry requires and the inventory lacks, a state marked not applicable without a known reason, a link outside the index, a duplicate ID, a missing mandatory feature state, a journey whose path leaves the fixed order of groups |
| Recorded sources | A line of `sources.sha256` that is not a SHA-256 of `HALLMARK.md` or `PRD.md`, a file recorded twice, a tracked copy with another hash. CI knows the hash only; whether it is the hash of the text is checked where the text is: `sha256sum --check design/sources.sha256` in the root |
| Normative inputs | `design_digest` covers `HALLMARK.md` (through `sources.sha256` while the file is not tracked), `PRODUCT.md`, `DESIGN.md`, the two tracked Hallmark files and `design/`. The manifest of run A also records the hash of `PRD.md` and the rules version; if either changes, a new run A is needed |

### Hallmark, run only in CI

| Item | How |
|---|---|
| Tool | The public repository named in [`checks/hallmark.json`](checks/hallmark.json), checked out at the pinned commit by a pinned action. The adapter refuses any other revision |
| Detector | `sloplint` with its render tier, in the browser the frames use. A result where the render tier did not run is rejected: a static pass alone is not accepted |
| Stages | Public pages (`page` scope): first screen (`hero`) and full page, reported apart. Working screens (`app` scope): full page |
| Targets | Every rendered web and host state, every concept page and every interface page of the chosen system. Email, print, terminal and agent messages are outside the detector |
| Findings | Floor and Reflex findings and waivers are gaps: a draft passes and lists them, a candidate fails. Other grades are notes for a reviewer in the summary |
| Screenshots | Stored under `frames/_hallmark/` in the encrypted review bundle |
| Theme operations | Only those declared under `requests` in the configuration, from a fixed list (`list`, `deal`, `check`, `validate`) with fixed arguments. Nothing generates or changes a design |
| Local state | `.hallmark/brand-spec.md` and `.hallmark/log.json` may be tracked and are part of `design_digest`. The salt, screenshots and caches stay out of the repository |

### Cost of the matrix

What a run takes (PRD 1.4 and 9.4):

| Run | Pages |
|---|---|
| A push | Every page whose result can differ from the last successful run on an ancestor commit, one page for each role of the inventory, drawn from the commit, and the indexes. Each page is taken at every width, theme and language of its matrix |
| A candidate, a run started by hand, `design-accepted` | The whole matrix |
| A push that changes `check.mjs`, `checks/`, a workflow, the lock file of the preview or its Node version, or whose earlier result is missing, expired or does not match its digest | The whole matrix |

Whether a page can differ is read from the build, not guessed from paths: `check.mjs select` compares a digest of the built HTML in each language, of every script, style and font it reaches, of its source and of its matrix. A shared stylesheet is part of every page, so a change to it takes them all. A page with the same digest keeps its earlier result, and the report says how many did, from which run. The report job makes the choice again and fails the run when the two differ.

The preview is built once. The shards get it as one archive, encrypted like the review bundle, and check its digest. Each shard runs three browsers for two cores. The browser and its system packages come from a cache (`checks/browser.sh`), so a slow package mirror holds up only the first run on a new runner image. The number of shards comes from `checks/policy.json` → `budget`: as many as run at once (`max_parallel`, one less than the 20 jobs GitHub allows the account, so that a runner released late holds up no shard), fewer when one would have less than `target_seconds` of work, more only when one would pass 80% of its 30-minute limit. A run that needs more than 256 is stopped. Each run publishes `resources.json` in the report: planned and actual frames, bytes, seconds and queue time per shard. A shard above its budget is a gap; a missing shard fails the run.

Acceptance, in order:

1. Push the complete design sources (commit A). Run `ci` manually with profile `candidate` and `expected_sha` set to that commit.
2. The run summary shows `source_sha`, `design_digest`, `report_digest`, `run_id` and `run_attempt`. The owner reviews the preview and frames.
3. The owner starts `Approve design` with those five values. The run verifies them and stores `approval.json`.
4. Commit B adds `design/handoff.json` with exactly the content of `approval.json` and changes nothing else.
5. `ci` on B verifies the approval through the GitHub API and publishes `acceptance.json` (PASS, FAIL or BLOCKED) as an artifact. It is never committed.

Preview access. The preview and the frames leave the runner only as artifacts `review-N`, deleted after 7 days. Nothing is deployed. In a public repository any signed-in GitHub user can download artifacts, so the bundle is encrypted with the repository secret `DESIGN_PREVIEW_KEY`; without that secret the build cannot be handed from job to job either, and the run stops. To open an encrypted bundle: `gpg --decrypt review-1.tar.gpg | tar -x`, then serve the `site` folder with any static file server.

What the automated checks do not cover: keyboard order, focus return, screen reader output, 200% zoom, captions, copy quality in RU and LV, and the judgment of a fresh, independent reviewer. These need the owner's or a reviewer's notes in `evidence/`.

## Not done in this step

- No owner approval of a version of the whole set and no `handoff.json`.
- No independent review and no manual pass with a keyboard, a screen reader or 200% zoom. [`evidence/`](evidence/) records this as open.
- The legal pages of D02 are drafts that show "pending owner review"; the publisher, the production address (`pactlatch.example` stands in for it) and the support channels are not confirmed by the owner.
- `HALLMARK.md` and `PRD.md` are not in the repository. CI checks that their SHA-256 is recorded, not that the design was made from those texts; only someone who has the files can compare them.
- The screens, states, routes and permissions of D09 to D16 are an information-architecture draft that the owner has not reviewed (ND-03).
- Human-facing labels in EN, RU and LV are written for every group, and the RU and LV texts are drafts no native editor has read (ND-02).
