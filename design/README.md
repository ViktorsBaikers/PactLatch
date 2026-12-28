# PactLatch · Design index

Status: **design in progress, not accepted**. This folder holds the information architecture and user experience of every PactLatch surface, the isolated preview and the design checks. No state is rendered yet and no visual direction is selected: three concepts are built for comparison and none of them is accepted design. Check results are never written into this file: they live in the summary and artifacts of each `ci` run.

## Owner decision on the visual direction

| Item | State |
|---|---|
| Concepts to compare | A Receipt, B Version comparison, C Read-back (the brief's free concept). Sources in [`preview/src/concepts/`](preview/src/concepts/) |
| Decision | **Pending.** The owner chooses after comparing code-based interactive prototypes |
| Variants by ID | None yet. The concepts are not inventory states: CI captures them as `_concepts/{a,b,c}-{home,approval}` and reports `DIRECTION_PENDING` while they exist |
| Final approval of the whole system | Separate decision, through `design/handoff.json` (PRD 8.0) |

### Concepts under comparison

All three show the same synthetic operation from `preview/src/concepts/shared/`: a flight from Riga to Lisbon, agreed at 199.00 EUR, fee up by 7.00 EUR, now 206.00 EUR, earlier approval void, nothing charged. Each has a home page and an approval flow with four steps (`notice`, `review`, `approved`, `declined`), in EN, RU and LV, light and dark.

| Concept | Idea | Type | Brief's question |
|---|---|---|---|
| A · Receipt | A carbonless form: the approval is the receipt, started early. The total sits between two latched brackets and every figure opens to show where it was read | Podkova, Golos Text, Martian Mono | Is the total easy to read, and can each figure be traced? |
| B · Version comparison | Two editions of the same terms set in type. Every term is a pair; what changed sits on the one orange field | Sofia Sans, Sofia Sans Extra Condensed, JetBrains Mono | Is the difference clear when the price is the same and a rule changed? |
| C · Read-back | What was agreed is one sentence; each observed fact is ruled to the words it concerns, and a fact that no longer agrees breaks its line | Literata, Onest, JetBrains Mono | Does it lead to an informed decision faster? |

- Routes in the built preview: `/concepts/{a,b,c}/{home,approval}/`, the same under `/ru/` and `/lv/`. Query parameters: `theme=light|dark`, `step=` on approval, `demo=agreed|changed|declined` on home.
- Side by side: `/concepts/compare/home/` and `/concepts/compare/approval/` put the three in frames of true width (`w=390` or `w=1280`).
- CI frames: `frames/_concepts/{a,b,c}-{scene}/{width}_{theme}_{locale}_{state}.png` and the sheets `frames/_concepts/compare-{scene}/` in the `review-1` artifact. The matrix is `preview/src/concepts/manifest.json`.
- Fonts are open (OFL-1.1), come from pinned `@fontsource-variable` packages and are bundled into the build; nothing is requested from outside.
- Links to routes outside these two scenes lead nowhere on purpose.
- RU and LV wording in `shared/copy.ts` is a draft for the owner's review.
- C was the free concept. Its world came from a list of seven candidates ordered by resonance (transit line diagram, checklist read-back, chart course and fix, flight progress strips, go and no-go gauge, two-stave score, prompt book cue calling); the design skill's roll assigned the seventh. The direction contracts are in `../.impeccable/surfaces/design-preview-src-concepts.md`.
- After the owner chooses, the other two concepts and this section are removed, and `DESIGN.md` is written for the chosen one.

## Files

| File | Content |
|---|---|
| [`inventory.json`](inventory.json) | 161 screens, 1,816 applicable states, 468 states marked not applicable with a reason, 36 flows, and an index from each acceptance criterion to its screens |
| [`flows.md`](flows.md) | 36 flows with alternatives, failures and recovery; a map from every operation state to the screens that show it |
| `../PRODUCT.md` | Product context: audiences, vocabulary, trust boundaries, constraints |
| [`preview/`](preview/) | Isolated prototype on the product UI stack (Astro, React, React Aria Components): an index, the route that renders `src/states/{screen_id}/{state_id}.astro`, and the three concepts under `src/concepts/` |
| [`check.mjs`](check.mjs), [`checks/`](checks/) | The design checker, its policy, the coverage registry, the capture script and the checker's own negative fixtures. They run in GitHub Actions only |
| `tokens.json`, `components/`, `evidence/`, `handoff.json`, `../DESIGN.md` | Not created yet. CI lists each one as a missing source |

How the inventory and the flows were produced: compact screen and flow definitions were written by hand and expanded with a throwaway script that stops on a duplicate ID or a reference to a state that does not exist. That is authoring, not verification. Verification is the `ci` workflow described below.

## Identifiers

- `screen_id` is `D0n-NAME`; `n` is the surface group of the brief. `state_id` is lowercase kebab-case, unique inside its screen.
- The pair `screen_id/state_id` names one state. It does not change with theme, language or width; those are parameters of the preview.
- Every pair has a planned preview path `s/{screen_id}/{state_id}/` and a planned result path `evidence/results/{screen_id}/{state_id}.json`. All pairs are `pending`.
- A screen may list `variants`: route variants that share its states and differ in data (43 integration slugs, 20 documentation sections).
- D07 host states carry a `lifecycle` step. Each of the ten hosts covers all ten steps: install, configure, permissions, connection, operation, result, recheck, log, update, disable.

## Surface map

| Group | Screens | States | Not applicable | Screen IDs |
|---|--:|--:|--:|---|
| D01 Approval and receipt | 10 | 164 | 16 | `D01-APPROVE`, `D01-DIFF`, `D01-DENY`, `D01-REQUEST-NEW`, `D01-RESULT`, `D01-GROUP`, `D01-RECEIPT`, `D01-HISTORY`, `D01-EVIDENCE`, `D01-DISPUTE` |
| D02 Public site and demo | 15 | 60 | 106 | `D02-SHELL`, `D02-HOME`, `D02-PLAYGROUND`, `D02-SECURITY`, `D02-PRIVACY`, `D02-TERMS`, `D02-LICENSE`, `D02-SELFHOST`, `D02-CLOUD`, `D02-RELEASES`, `D02-STATUS`, `D02-COMMUNITY`, `D02-OFFLINE`, `D02-404`, `D02-5XX` |
| D03 Docs, catalogue, verification | 8 | 57 | 56 | `D03-DOCS`, `D03-QUICKSTART`, `D03-API`, `D03-PROTOCOL`, `D03-INTEGRATIONS`, `D03-INTEGRATION`, `D03-VERIFY`, `D03-BENCHMARKS` |
| D04 Sign-in and cabinet | 15 | 174 | 24 | `D04-SIGNIN`, `D04-RECOVERY`, `D04-INVITE`, `D04-ORG-SELECT`, `D04-ORG-CREATE`, `D04-ONBOARD`, `D04-SHELL`, `D04-HOME`, `D04-AGENTS`, `D04-GRANT`, `D04-GRANT-NEW`, `D04-REVOKE`, `D04-DEVICES`, `D04-HISTORY`, `D04-SETTINGS` |
| D05 Developer and administrator | 23 | 266 | 26 | `D05-ACTIONS`, `D05-SERVICES`, `D05-CONNECT`, `D05-IMPORT`, `D05-MAP`, `D05-TEST`, `D05-MANIFEST`, `D05-WRITE`, `D05-AGENT-APPS`, `D05-MEMBERS`, `D05-ROLES`, `D05-POLICIES`, `D05-POLICY-EDIT`, `D05-POLICY-SIM`, `D05-POLICY-PUBLISH`, `D05-QUOTAS`, `D05-CREDENTIALS`, `D05-SIGNING-KEYS`, `D05-SUBSCRIPTIONS`, `D05-NOTIFY`, `D05-CONFIG-TRANSFER`, `D05-PRODUCTION`, `D05-AUDIT` |
| D06 Operations, support, cloud | 17 | 219 | 21 | `D06-QUEUE`, `D06-SEARCH`, `D06-OPERATION`, `D06-RECONCILE`, `D06-REDELIVER`, `D06-INVESTIGATE`, `D06-DISPUTE`, `D06-COMPENSATE`, `D06-EXPORT`, `D06-MONITOR`, `D06-CONTROLS`, `D06-RECOVERY`, `D06-RETENTION`, `D06-SUPPORT-ACCESS`, `D06-SUPPORT-SESSION`, `D06-CLOUD-ORGS`, `D06-CLOUD-ORG` |
| D07 Embedding and CMS | 52 | 736 | 84 | `D07-EMBED-APPROVAL`, `D07-EMBED-STATUS`, `D07-EMBED-RECEIPT`; per host `D07-{HOST}-SETUP`, `-OP`, `-LOG`, `-LIFE` for `WP`, `WOO`, `DRUPAL`, `JOOMLA`, `WHMCS`, `MAGENTO`, `PRESTA`, `SHOPIFY`, `CMS`, `PRIVATE`; external boundary `D07-EXT-{PROFILE}` for `BOOKING`, `CARRIER`, `META`, `GOOGLE`, `YOUTUBE`, `YANDEX`, `BILLING`, `COMMERCE`, `UNKNOWN` |
| D08 Notifications, export, terminal | 21 | 140 | 135 | `D08-INBOX`, `D08-NOTIF-PREFS`, `D08-LIVE-NOTICE`, `D08-LINK`, `D08-EMAIL-DECISION`, `D08-EMAIL-RESULT`, `D08-EMAIL-GRANT`, `D08-EMAIL-ACCESS`, `D08-EMAIL-ADMIN`, `D08-EMAIL-OPS`, `D08-EXPORT-RECEIPT`, `D08-PRINT`, `D08-AGENT-MSG`, `D08-CLI-INIT`, `D08-CLI-DOCTOR`, `D08-CLI-DEMO`, `D08-CLI-CONNECTOR`, `D08-CLI-VERIFY`, `D08-CLI-EXPORT`, `D08-CLI-MIGRATE`, `D08-CLI-COMMON` |
| **Total** | **161** | **1,816** | **468** | |

## Routes

Site routes are the ones PRD 8.1 names. The PRD defines API resources but no app routes, so app, host and channel routes below are design proposals.

| Area | Pattern | Notes |
|---|---|---|
| Public site | `/`, `/playground`, `/docs`, `/quickstart`, `/api`, `/protocol`, `/integrations`, `/integrations/{slug}`, `/verify`, `/benchmarks`, `/security`, `/privacy`, `/terms`, `/license`, `/self-host`, `/cloud`, `/releases`, `/status`, `/community` | EN at the root, `/ru/…` and `/lv/…` prefixes. Works from a base path |
| Approval surface | `/approve/{offer_id}`, `/operations/{operation_id}`, `/groups/{group_id}`, `/receipts/{receipt_id}` | Trusted surface, signed in separately from the agent |
| Personal cabinet | `/me`, `/me/agents`, `/me/history`, `/me/devices`, `/me/notifications`, `/me/settings` | For the person who delegated |
| Console | `/org/{org}/{env}/…` | Organization and environment are in the path and named in text, so test and live never differ by color alone |
| Platform (cloud only) | `/platform/orgs`, `/platform/support/{org}` | Absent in a self-hosted install |
| Access | `/signin`, `/recover`, `/invite/{token}`, `/orgs`, `/l/{token}` | `/l/{token}` is the landing for every link sent in a message |
| Hosts | The host's own admin pages | Host navigation is kept; only PactLatch's panels are designed |
| Channels | Email, print, CLI, agent message | No route; identified by screen ID |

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
| M-01 | `D04-GRANT-NEW`: review an agent's request, set limits, confirm | The PRD says the user links an agent and sets limits; no screen was described |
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

`inventory.json` → `ac_index` lists the pairs and flows for each criterion. Seventy-two criteria map to at least one screen or flow.

| Criteria | Why they have no screen of their own |
|---|---|
| AC-016, AC-023, AC-029, AC-046, AC-049, AC-050, AC-052, AC-071 | Engine, storage or API behavior with no state a person sees beyond those already mapped |
| AC-079, AC-080, AC-083, AC-084, AC-085, AC-086 | Apply to the design set as a whole: missing sources, coverage, handoff, order of work, negative CI fixtures, product conformity |
| AC-087 to AC-100 | CI and release process |

AC-081 is covered by flows F-01 to F-12. AC-082 is attached to every standard state.

## CI and review

All automated checks run in GitHub Actions (PRD 9.4). Nothing in this folder is meant to be run on a workstation.

| Workflow | When | What it does |
|---|---|---|
| `ci` (`.github/workflows/ci.yml`) | Every push to main; manually with `expected_sha` | `plan`: workflow syntax, pinned actions, path boundary, required-check baseline. `design`: see below. `ci-required`: the single result, from job results plus evidence read back from the run |
| `design` (`design.yml`) | Called by `ci` | Checker self-test (AC-085 negative fixtures), preview build from the exported design sources only, frames and axe for every rendered state across its matrix, coverage against `checks/coverage.json`, manifest, stage B |
| `Approve design` (`approve-design.yml`) | Manually, by an authorized owner | Verifies run A and the five values, records the decision as an artifact. It does not change Git |

Profiles (`checks/policy.json`, now `design-in-progress`):

| Profile | Meaning |
|---|---|
| `bootstrap` | Workflow rules and path boundaries only |
| `design-in-progress` | An incomplete draft passes with an explicit list of gaps. The summary says "DRAFT, NOT ACCEPTED" |
| `candidate` | Manual run of `ci` with profile `candidate`: any gap fails. A complete run is commit A |
| `design-accepted` | Every push needs a complete check and a verified owner approval |

What a green `ci` means on a draft: the workflow rules hold, no product code is in the repository, the inventory agrees with the registry, every rendered state was captured, and no status claims more than the run shows. It does not mean the design is complete or accepted.

A state's real status comes from the run, not from the `status` field: `pending` (no file in `preview/src/states/`), `ready` (rendered), `verified` (every frame of its matrix exists and has no finding). A `status` above what the run shows fails the check.

Acceptance, in order:

1. Push the complete design sources (commit A). Run `ci` manually with profile `candidate` and `expected_sha` set to that commit.
2. The run summary shows `source_sha`, `design_digest`, `report_digest`, `run_id` and `run_attempt`. The owner reviews the preview and frames.
3. The owner starts `Approve design` with those five values. The run verifies them and stores `approval.json`.
4. Commit B adds `design/handoff.json` with exactly the content of `approval.json` and changes nothing else.
5. `ci` on B verifies the approval through the GitHub API and publishes `acceptance.json` (PASS, FAIL or BLOCKED) as an artifact. It is never committed.

Preview access. The preview and the frames leave the runner only as artifacts `review-N`, deleted after 7 days. Nothing is deployed. In a private repository they are readable by repository members. In a public repository any signed-in GitHub user can download artifacts, so the bundle is encrypted with the repository secret `DESIGN_PREVIEW_KEY`; without that secret it is not published and the run reports interactive review as incomplete. To open an encrypted bundle: `gpg --decrypt review-1.tar.gpg | tar -x`, then serve the `site` folder with any static file server.

What the automated checks do not cover: keyboard order, focus return, screen reader output, 200% zoom, captions, copy quality in RU and LV. These need the owner's or a reviewer's notes in `evidence/`.

## Not done in this step

- No chosen visual direction, tokens, components or state mockups. The three concepts are explorations.
- No rendered state, so every pair is `pending`.
- `IMPECCABLE.md` and `PRD.md` are not in the repository. `IMPECCABLE.md` is a required source of the design digest, so a candidate run stays blocked until the owner adds it.
- Human-facing labels in EN, RU and LV are not written yet; state titles in the inventory describe what a state must convey, not its final copy.
