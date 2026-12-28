# Product

Sources: `HALLMARK.md` (design brief 2.1, 28 Dec 2026) and `PRD.md` (specification 2.1 of product release 1.0). The PRD wins on authority, status meaning, API contract, product coverage and accessibility. Approved design wins on layout, interaction and wording inside those limits. Items marked **Owner decision** were confirmed by the owner on 27 Dec 2026 and carry over to 2.1 unchanged; `design/migration.json` lists them as OD-01 to OD-11. Items marked **Inferred** or **Open** are not yet confirmed.

The earlier brief, its design tooling and its three concepts are history. `design/migration.json` records them and the commit that holds them; they are not an input to the design.

## Platform

web

Non-browser channels that carry the same status meaning: HTML and plain-text email, printable and exported receipts, CLI output with and without color, and agent messages a human reads.

## Stack

- Product UI, fixed by PRD 3: public site on Astro (static pages, MDX, Pagefind, React islands); console and approval surface on TypeScript strict, React, Vite, React Router, TanStack Query; React Aria Components; CSS Modules and CSS custom properties; shared tokens.
- Design preview in `design/preview/`, **Owner decision**: the same UI stack (Astro, React islands, React Aria Components, CSS Modules, custom properties) with a pinned lockfile, built only in GitHub Actions, isolated from the product build, on synthetic data.
- Never Tailwind CSS or shadcn/ui.

## Users

| Audience | Situation and main question | Must get |
|---|---|---|
| Owner of an agent | Registers an agent and confirms an installation. "Whose agent is this, where is it active, and how do I stop it?" | Within five seconds: who owns the agent, where it is active and how to end access |
| Agent developer | Proves where the agent comes from and connects a runtime | Publisher, version and installation told apart. Diagnostics without secrets |
| Service owner | Adds "Register an AI agent" and "Sign in with AI agent" to a site | The minimal profile, the install method, the record of the first agent and a block button |
| Holder of an ordinary account | Links an agent to themselves | Before the decision: the real rights, the data, the term, the recipient and what refusing means |
| Organization administrator | Assigns a role and a trusted issuer | The limits of the environment, the responsible person, the basis of trust and what switching it off does |
| Person who delegated an action (account owner) | An agent proposes a concrete action. "Whom, what and on which terms am I allowing?" | Recipient, amount, change and consequences visible within five seconds. Refusal as reachable as approval. Later: revoke, and verify the outcome without the original chat |
| Second approver | A policy needs two different people. "What is still missing before this runs?" | Terms version, each participant's status, next step, deadline |
| Developer of a service | Connecting their own API, CMS or private system. "How do I embed my operation and get confirmation?" | A path from an example to a verified result with ACK. Integration limits visible up front |
| Administrator and auditor | Limiting risk for an organization. "Who may act, and within what limits?" | Scope, environment, policy changes, revocation, exportable evidence |
| Operator and support | A disputed or stuck operation. "Was there a real effect, and what is safe to repeat?" | One history with fact source, discrepancies, delivery state and safe next actions |
| Platform (cloud) operator | Running managed or self-hosted installs | Quotas, region, suspension, export, deletion, time-limited support access |
| Site visitor | Evaluating the product. "How does this help me right now?" | Within a minute, both paths: agent sign-in on its own, and the demo of changed terms with a receipt. No real account and no outside effect |
| Agent or application (non-human caller) | Discovers operations and completes allowed ones | Its messages are shown to humans; its text is never authority |

No single audience is ranked above the others in the sources. Two entry paths lead the site: **Register an agent** and **Add agent sign-in**. Below them is a working example with a fictional agent and a "What the site sees" switch. A separate link, **Try a transaction**, opens the transaction demo of 1.4; its fee-rise scenario stays reachable within a minute.

## Product Purpose

PactLatch gives an AI agent a verifiable identity. The owner sees every connection, right, actual action and revocation. A site developer can accept a first agent without an order system. For actions with consequences the 1.4 promise stays in the product: before an action, the person sees the exact terms and consequences; after it, they can independently check what happened and find the confirmation without access to the earlier chat.

Release 1.0 has four levels, each useful alone, and an observe mode (PRD 2.1):

| Level | What it gives | Does not need |
|---|---|---|
| L1 Identity | A site accepts an agent by its passport and recognizes it on the next sign-in. One local profile, an agent mark, a block | A central console on each site, an order engine |
| L2 Access | A link to a person or a corporate role, and revocation | An order catalogue |
| L3 Actions | A limited mandate and approval of exact terms. A new price needs a new review; an approved action runs once | |
| L4 Verification | Proof of the result, delivery, investigation and compensation | |
| observe | Reading the facts of an operation that already exists. It gives no write rights | L3 |

Mandatory goal (PRD): on every supported route a user can find out who acted and on what basis, what they agreed to, what actually changed and how that was verified. When the answer is unknown, the product says so.

The main interface object is **the agent**. From its card a person reaches a specific instance, service, permission, action and result. The way back starts from a receipt. One operation, with its history of terms, decision, actual result and delivery, stays the object of the approval and receipt surfaces. The first-run screen is useful to someone who has never made a purchase.

Success for the design: every state shows consequences, the allowed action and the way back; the control scenarios below and the journeys J01 to J10 are understood correctly; the owner approves a specific version through the handoff in PRD 8.0.

## Positioning

- An agent has one identity. Each site that accepts it keeps its own local reference and sees only the fields it was allowed, the local role and the status. In private mode the receiving side does not see the agent's other connections.
- Requested and granted rights are shown as two things. Domain, publisher, version and installation are independent facts and never merge into one trust mark.
- A revocation is confirmed site by site. It is never called complete on an ACK alone.
- Four independent axes are shown separately: operation state, fact verification, delivery, and multi-step group. A result is called success only when the target effect is confirmed and verification is `match`.
- Consent binds to an exact offer revision. Any material change creates a new revision with an explicit diff and voids the earlier decision.
- Receipts are signed, verifiable offline, and exist for refusals as well as for effects.
- The guarantee level is declared per operation by the service owner (`observe`, `assisted`, `remote`, `atomic`), and unavailable capabilities are removed instead of implied.
- Open source (Apache-2.0 core), one codebase for self-hosting and managed cloud. The core needs no LLM, AI key, subscription or vendor connection.
- Universality means any service owner can embed the protocol, write an adapter or use observe mode. It does not mean external platforms are already connected.

## Operating Context

### Identity path

Owner registers an agent → publisher and installation are confirmed → a service accepts the agent by its passport and creates one local member (L1) → the agent is linked to a person or a role with stated rights, data, term and recipient (L2) → the owner sees every connection in one access center → a revocation goes to each site, and each site's confirmation is counted separately.

### Core path of an action

Service publishes allowed actions → user links an agent and grants a scope → agent gets options → service forms a concrete offer → person reviews exact terms in a trusted surface and decides → service re-checks at the moment of change → product reads back the actual state, delivers the receipt and shows the outcome to every permitted participant. On change, a new decision is requested. Completed items are never repeated.

### Workflows the interfaces must carry

- **Approval:** recipient name and verified domain, person and agent, consequences, amount with all fees, deadline, cancellation terms, publication audience. "Agreed" beside "Now", with what changed and why on every row. One-time permission is distinct from a standing grant. Two-person approval, refusal, expiry, revoke before and after sending, partial group, compensation.
- **Grants ("My agents"):** active and finished grants, remaining budgets, term, devices, allowed actions, history. Revoke one grant, one agent or all access; the result lists commands already sent.
- **Operations and support:** search by internal and external ID, filters, review queues, overdue and partial operations, investigation, masked log, dispute, compensation, export. Filters and focus survive returning to the list.
- **Delivery:** redelivery from `dead_letter` resends the original receipt and never starts a new transaction.
- **Developer onboarding:** plugin, SDK or import of an unknown OpenAPI/JSON Schema; field and error mapping; test operation; readback; ACK. Reference private service: issuing the last unit of equipment to an employee, and revoking it.
- **Administration:** manifest versions, members, roles, quotas, policy simulation without writes, policy comparison, publish, rollback as a new version, one-time view of a test key, rotation, event recipients, config transfer without secrets, separate enabling of production.
- **First run:** invitation and its expiry, organization and environment choice, IdP sign-in, refusal, text-based recovery, connecting a test service and agent, result with ACK, config export without secrets.
- **Cloud operator:** create, limit, export, suspend and delete an organization; region; temporary support access and its end. Self-hosting does not depend on a cloud license or billing.
- **CMS and host lifecycle:** install, configure, permissions, connection check, operation, result after commit, re-check, log, update, disable. Hosts keep their own navigation conventions.
- **Receipt verification:** `/verify` checks a file locally with trusted public keys; the file stays on the user's device.
- **Playground:** simulated hotel, flight, order and publication, with changes to fee, cancellation, availability, visibility, retries and ACK loss; shows the decision, original and observed terms, effect count, JSON and reset.

### Surface groups (stable codes)

| Code | Scope |
|---|---|
| D01 | Approval and receipt |
| D02 | Public site and demo: `/`, `/playground`, `/security`, `/privacy`, `/terms`, `/license`, `/self-host`, `/cloud`, `/releases`, `/status`, `/community`, offline, 404, 5xx |
| D03 | Documentation, catalogue and verification: `/docs`, `/quickstart`, `/api`, `/protocol`, `/integrations`, `/integrations/{slug}`, `/verify`, `/benchmarks` |
| D04 | Sign-in and user cabinet |
| D05 | Developer and administrator |
| D06 | Operations, support and cloud |
| D07 | Embeds and CMS: WordPress multisite, WooCommerce, Drupal, Joomla, WHMCS, Magento / Adobe Commerce, PrestaShop, Shopify, arbitrary CMS, private system; plus PRD 7.3 platform profiles (Booking.com, carriers, Meta, Google, YouTube, Yandex, billing, e-commerce/CRM/helpdesk, unknown business) |
| D08 | Notifications, HTML and plain-text email, exported and printed receipt, agent messages, CLI |
| D09 | Registry and registration wizard: `/agents`, `/agents/new` |
| D10 | Passport, publisher and instances: `/agents/{id}`, `/agents/{id}/passport`, `/agents/{id}/instances`, `/publishers` |
| D11 | Registration at a service and sign-in: `/connect`, `/register-agent`, `/agent-sign-in`, `/device` |
| D12 | Permissions and delegation: `/consent`, `/grants/{id}` |
| D13 | Access center and history: `/connections`, `/activity`, `/revocations/{id}` |
| D14 | Trust, reputation and appeals: `/trust`, `/directory`, `/appeals/{id}` |
| D15 | Organizations and federation: `/organization/agents`, `/issuers`, `/migrations/{id}`, `/privacy/requests` |
| D16 | Integration for the service owner: `/developers/agent-login` |

Screen and state IDs stay stable across theme, language and width. D01 to D08 keep every screen and ID of the 1.4 inventory; D09 to D16 were added for 2.1.

### Five functions added in 2.1

Each has mandatory states in the inventory and entry points in several groups. Every scene names the party, the scope in force, the available action, the confirmation of its result, the age of the fact and the reason for any missing data.

| Code | Criteria | Entry points | What it shows | Never |
|---|---|---|---|---|
| K01 | AC-149 to AC-151 | D13, then D12, D06, D08, D07 | The outcome of a revocation as a flat list by site: queued, stored, applying, applied, verified, overdue, unreachable, no verification, conflict | Announce a complete revocation on an ACK. Redelivery is separate from verification |
| K02 | AC-152 to AC-154 | D16, then D05, D12 | A policy change replayed on depersonalized events: current and proposed version, the summary of changed decisions down to the reason | Change any access. The sentence that access has not changed is always visible; activation is a separate approval |
| K03 | AC-155 to AC-157 | D13, then D12, D15, D07 | Three values side by side: what the owner allowed, what the site allows, what the agent can do now | Widen a right with one press from the report |
| K04 | AC-158 to AC-160 | D01, then D14, D08, D03, D06 | An evidence package for a chosen recipient and purpose: the minimal fields, the recipient's view, export, offline verification, print | Show the history of other sites. A downloaded copy cannot be revoked, and the interface says so |
| K05 | AC-161 to AC-163 | D03, then D16, D07, D02, D05 | The compatibility matrix by version, platform, database, action, model and level, with the real environment, date and limit in each row | Merge the test status with the partnership status |

### Control scenarios

| Event | Person must understand | Never |
|---|---|---|
| Registration succeeded, no site is connected | An identity exists. The agent has no authority yet | Show access as granted |
| A forum and a hotel accept the same passport | Each side has its own local reference | Show the lists of other sites or the owner's identifier |
| Reading and publishing were requested, only reading is available | Part of the authority was granted | An active publish button |
| The domain is confirmed, the version is unknown | The facts are independent | One green trust mark |
| A revocation went to three sites, two answered | One service has not confirmed yet | Show completion everywhere |
| Two identical registration callbacks | One local member was created | Create two accounts |
| An installation is revoked during an outside request | A new action is forbidden; the earlier outcome is being established | Promise that what was already sent is cancelled |
| Fee rose by 7 EUR before payment | New total 206 EUR, nothing charged, a new decision is needed | Pay under the old consent |
| Same price, free cancellation gone | A material change of terms | A green match on price alone |
| A difference is known and a required fact is missing | Verification is `unknown`; the known difference stays visible | Issue a final verification |
| Source did not answer after sending | The outcome is being established; status can be re-read | Buy again or declare failure |
| Source confirmed a different charge | The operation happened, there is a discrepancy and a path to dispute | Hide the effect behind a request to approve a price |
| Fact confirmed, ACK lost | Done; delivery is pending | Repeat the transaction with a delivery button |
| Two items completed, third disputed | Each item's result and the limits of compensation | Repeat the whole group |

## Capabilities and Constraints

### Terminology

Machine identifiers are English, fixed by the PRD, and shown verbatim wherever an identifier is displayed.

| Concept | Values |
|---|---|
| Operation state | `draft`, `offered`, `awaiting_approval`, `approved`, `queued`, `executing`, `pending_verification`, `indeterminate`, `investigating`, `hold`, `review`; terminal `committed`, `sold_out`, `unavailable`, `expired`, `denied`, `revoked`, `cancelled`, `failed` |
| Fact verification | `pending`, `match`, `mismatch`, `unknown` (`unknown` outranks `mismatch` when a required field is missing; known differences are still listed) |
| Delivery | `not_required`, `pending`, `sending`, `retry_wait`, `acknowledged`, `dead_letter`; `sent_unconfirmed` for plain webhooks without an ACK contract |
| Group mode | `independent`, `partial`, `all_or_none` |
| Group status | `cancelled`, `partial`, `compensating`, `compensated`, `needs_attention`, `completed` |
| Guarantee profile | `observe`, `assisted`, `remote`, `atomic` |
| Receipt markers | `signature_pending`, `legacy_unsigned` |
| Integration evidence level | `contract-only`, `reference`, `official-sandbox`, `live-verified`. The test status and the partnership status are independent. WHMCS is `contract-only` until a licensed stand exists |
| Levels | L1 Identity, L2 Access, L3 Actions, L4 Verification, observe |
| Agent identity objects | agent, instance (installation), publisher, passport, issuer, curator, local member |
| Roles | owner, admin, developer, approver, operator, auditor, service principal |
| Identity objects | organization, environment (test, live), service, user, agent application, grant, approver, recipient |
| Install modes | Embedded, Sidecar/HTTP, Managed |
| Other nouns | offer, offer revision, decision, preview, receipt, masked receipt, observation, readback, reconcile, compensation, diff, `reason_code`, `next_actions`, `operation_id`, Idempotency-Key, ACK, subscription, inbox, outbox |

Meanings that copy must not blur:

- `failed` means proven absence of effect. A timeout is not a failure and HTTP 200 is not success.
- `review` is a terminal outcome of the old attempt before any effect. After an external write, a confirmed difference is `committed` + `mismatch` plus an incident, never `review`.
- A source that is unavailable is not the same as zero stock (`sold_out`).
- After commit and before ACK, with a verified result, the wording is «Выполнено, подтверждение доставки ожидается».
- A receipt confirms a decision, including a refusal. A signature proves author and integrity; the truth of a fact depends on the source.
- Dispute, re-read, redelivery and a new operation have different consequences and different labels.

Confirmed human-facing strings:

| EN | RU |
|---|---|
| Approve the terms. Verify the outcome. | Согласуйте условия. Проверьте результат. |
| One identity for every AI agent. | not specified |
| Register your agent. Connect to services you trust. Verify what happened. | not specified |
| Register an agent | not specified |
| Add agent sign-in | not specified |
| Register an AI agent (on a service's site) | not specified |
| Sign in with AI agent (on a service's site) | not specified |
| Try a transaction | not specified |
| Simulation (visible mark on every demo state) | not specified |
| not specified | Согласовано / Сейчас |
| not specified | Изучить изменения / Отказаться |
| not specified | Запрошено / Выдано |
| not specified | Что видит сайт |

**Open:** human-facing labels for states and actions in EN and LV, the missing RU and EN counterparts above, the LV tagline, and whether "Simulation" is localized. These are drafted during design and approved by the owner.

### Trust boundaries

- An agent's text is not authority. The agent never decides for the person and cannot pass an approval flag. The person approves in a trusted surface outside the model, signed in separately.
- The agent never receives the user's password, cookies, payment details or standing owner rights.
- Effective permission is the intersection of the user's rights in the source service, agent scopes, organization policy, grant limits and the specific consent. Any explicit denial wins. Requested and granted capabilities are shown separately. A connection admin does not inherit the right to purchase.
- A notification only opens the protected form. Nothing is approved through a GET link. Emails carry no full payment or personal details; links open authenticated reading. A receipt is never exposed by a guessable ID.
- A client-side preview is never permission for a server write.
- No manual "mark as success" without proof. Delivery retry never re-executes the operation.
- External services: design covers only PactLatch's own part of the request plus handoff, return, interruption and error. No copies of third-party sign-in forms. Opening an external URL does not confirm success. No card data is ever collected.
- Test and live environments are distinguishable without color. Secrets and decisions are not copied between environments.
- PII is masked by default; sensitive details are hidden; viewing sensitive fields is audited. By default the cloud receives neither order contents nor secrets.
- Support staff access a tenant only through an explicit, time-limited, audited grant.
- A mockup never grants "verified live" status. Integration cards show the real evidence level, required scopes, date checked and the external service boundary.
- Demo data: every demo state carries the Simulation mark; all data is fictional; no real payments, publications, customer keys or calls to live systems. Numbers from a demo scenario are labeled as such.

### Functional constraints on the interface

- A price update never moves focus onto the payment button. New terms need a separate decision; the previous button cannot execute the new revision.
- Approval is unavailable once an offer has expired or changed (`now >= expires_at` means expired).
- Comparison covers missing data as well as changed data, and non-monetary terms as well as price.
- On a phone, the diff is laid out pairwise per field.
- Refusal and changing the terms are as reachable as approval. Action labels name the object, the consequence and the amount where one applies.
- Status never depends on a single icon, color or sound. Differences are readable without color.
- Evidence detail, external IDs and JSON are available on request, not in the primary hierarchy.
- History and receipt remain available after signing in again and on another device.
- The text channel works along the whole path. No operation is blocked by missing sound, voice input or the ability to place a call. No mandatory calls, voice codes or audio signals.
- States per screen: normal, empty, loading, partial, stale, forbidden, error; loss of rights or connection before and after a request; tab switch; expiry; re-entry.
- Content extremes: IDs up to 128 characters, fractional amounts, 1 to 50 items per call, long translations, time zones and DST (Europe/Riga, America/New_York).
- Public home page: at most 150 KiB compressed initial JS; heavy resources and WASM load on demand. Prototype and product measurements are reported separately.
- Site must also provide correct 404, 5xx, offline, language switch, version switch, search with an empty result, and work from a base path.

### Localization

- Primary language EN. Full localization in RU and LV for interfaces, emails, scenarios, quickstart and general product pages. Exception (PRD 8.1): the API reference is generated in English with localized navigation, glossary and examples.
- **Owner decision:** EN copy uses US English spelling. Dates are written unambiguously (for example 27 Dec 2026) with 24-hour time and an explicit zone. Machine identifiers keep their PRD spelling (`cancelled`).
- **Owner decision:** the owner reviews RU and LV copy as a native reader and signs it off.
- **Inferred:** RU addresses the user formally (вы) and LV formally (jūs), following the imperative in the RU tagline.
- Currency, precision, date and time zone keep their original meaning. Amounts and times are formatted by locale without changing source values. A displayed equivalent in another currency is never permission to charge that currency.
- Money travels as integer minor units plus currency code and exponent. Fixtures cover EUR, GBP, JPY (no minor unit) and KWD (three decimals).
- Strings live in i18n resources. Fonts must cover Cyrillic and Latvian diacritics.

### Binding design-system constraints from the brief

Recorded as constraints only; the visual world is not chosen here.

- Light and dark themes. Semantic tokens for color, size, type, grid, spacing, borders, focus and motion.
- Locally hosted licensed fonts with Cyrillic and Latvian glyphs; tabular figures; monospaced identifiers.
- Shared components named by the brief: comparison row, amount with currency, deadline, recipient and domain, status, item list, approval, refusal, receipt, history, filter, notification, dialog, evidence panel. Interactive elements define rest, hover, focus, pressed, busy, disabled and error states.
- Site and dense console must read as one product at different information densities.
- Web matrix: every applicable state × 320, 390, 768, 1280, 1920 px × light and dark × EN, RU, LV. Email and CLI use the sizes of their channel.

### Design process constraints

- The owner directs design. It is made with Hallmark, and Hallmark is never started by automation: no workflow generates or changes a design.
- Automated checks, builds, Hallmark's detector (static and rendered), the separate first-screen and full-page stages, frames, browser runs and measurements happen only in GitHub Actions (PRD 9.4), from the tool revision pinned in `design/checks/hallmark.json`. Personal review uses the protected preview produced by CI.
- A Floor finding is not allowed. Each Reflex finding needs a fix or a justified individual waiver with a visible effect. Finish findings are listed apart for a reviewer. A mandatory PRD requirement is never waived. A review by a fresh, independent eye is required, and its absence is shown.
- Public pages are judged as pages, first screen first. Cabinet, registration, settings, CMS modules and console are working screens. The embedded button, the approval, the comparison row and the receipt are components. In email, CLI and export the channel's abilities come first.
- Product code, API implementation and work with real external services are outside the design scope.
- Handoff: commit A (design sources) → CI manifest with `design_digest` and `report_digest` → owner approval through the `Approve design` workflow → commit B changing only `design/handoff.json`. Design approval does not authorize publishing the product.
- Deliverables: `PRODUCT.md`, `DESIGN.md`, `design/README.md`, `design/inventory.json`, `design/flows.md`, `design/migration.json`, `design/tokens.json`, `design/components/`, `design/preview/`, `design/evidence/`, `design/handoff.json`. After the owner's choice the root holds exactly one `DESIGN.md`.
- The canonical source of a state is `design/preview/src/states/{screen_id}/{state_id}.astro`. Each group D01 to D16 has its own index with direct links to its states, built from `design/inventory.json`.

### Undecided

- **Open:** the visual direction. Three new concepts (A Editorial, B Comparison instrument, C Authored) are compared on the same three scenes: home, the agent passport with the receiving side's view, and the flight review from 199 to 206 EUR, at 390 and 1280 px, in light and dark, with the same data and the same tasks. The choice belongs to the owner and is separate from final approval of the whole system. Until the choice there is no final design system. The three concepts of the 1.4 round are not candidates.
- **Open:** legal entity and final legal texts for `/privacy`, `/terms`, `/security`; the owner verifies them before any public placement.
- **Open:** domains. `pactlatch.com` is planned as primary but nothing is registered, so no email address on that domain exists.

## Brand Commitments

- Name: **PactLatch**, from *pact* (agreed terms) and *latch* (the catch that fixes them before the action). Pronounced «Пактлэтч». CLI `pactlatch`, daemon `pactlatchd`.
- Promise: **One identity for every AI agent.** Register your agent. Connect to services you trust. Verify what happened. For actions with consequences: **Approve the terms. Verify the outcome.** RU: **Согласуйте условия. Проверьте результат.**
- Recognizable detail: one connection seen from two sides. The owner's side shows the agent, the instance and the list of services. The site's side shows only the allowed fields, the local role and the status. Switching the side changes the perspective and leaves matching facts in place; one short sentence explains a difference. The same device carries "Requested / Granted" and "Agreed / Now".
- Character: calm, precise, humane. Hierarchy comes from the meaning of the operation, the amount, the difference and the decision.
- Voice: states what is known and says "unknown" when it is unknown; names object, consequence and amount; no hype.
- **Owner decision**, quality bar: the product feels exceptionally well-crafted, distinctive, trustworthy, technically sophisticated and human; a world-class open-source product designed as carefully as the best commercial software.
- **Owner decision**, priorities: clarity, precision, typography, visual hierarchy, usability and meaningful interactions.
- **Owner decision**, identity: its own recognizable identity. Avoid generic SaaS templates, excessive cards, decorative gradients, unnecessary animations and stereotypical AI-generated interfaces.
- **Owner decision**, process: concepts are compared as code-based interactive prototypes; the owner personally chooses the visual direction after comparing multiple concepts.
- **Owner decision:** publisher is shown as the PactLatch open-source project maintained by ViktorsBaikers. Community contact is GitHub Discussions and Issues; security disclosure is GitHub private vulnerability reporting. No company name or email address is invented.
- Required original assets, none of which exist yet: SVG mark, wordmark, favicon, social card. For fonts, illustrations and other assets the origin, the license and any required attribution are recorded. Visual material is by default the product's own drawn screens and example data.
- Excluded: invented metrics, testimonials and customer logos; imitation of partnership; stock robots; decoration without content; unconfirmed speed promises; a "10× faster" banner; a random transaction counter; claims that external platforms are already connected; fictitious certification.

## Evidence on Hand

- `HALLMARK.md` and `PRD.md` are the sources. Until both are in the repository root, CI lists each as a missing source and a candidate run cannot pass. No other product material exists: no logo, fonts, screenshots or design system.
- The 1.4 inventory, flows and concepts at commit `53352b0` are the migration baseline. They are compared against, not designed from.
- Agreed fixtures of the brief: the Atlas revocation at 10:00 UTC confirmed on 1 of 3 sites, then 2 of 3, then 3 of 3, where a late event of an old revision does not change the count; a simulation on 100 synthetic requests (60 still allowed, 15 still denied, 10 move to extra consent, 5 to manual review, 10 lack facts; coverage 90 of 100); the forum where the draft right is gone and reading is what works; WordPress without purchases, then WooCommerce added and switched off again.
- Shared comparison scene: flight approval, original total 199 EUR, fee up by 7 EUR, new total 206 EUR, old consent void, nothing charged, actions «Изучить изменения» and «Отказаться».
- PRD example: `POST /v1/offers` for `trip-842.flight.1`, base 8 999 + fee 2 500 = 11 499 minor units, shown as 114,99 EUR; fee later 3 200, total 12 199, state `review`, `mismatch`, `effect: none`, `next_actions: request_new_offer, dismiss`.
- Synthetic test vectors usable as fixtures (PRD 10.2): F1, F3, H (two nights at 10 900, tax 1 200 bp, fee 495, total 24 911; free-24h becomes non-refundable), R (GBP to EUR display at 1 174 100 / 1 000 000), M, D, J, C.
- CLI commands and exit codes from PRD 7.1 (0 expected result, 2 bad input, 3 mismatch or denial, 4 insufficient data, 5 temporary failure).

Do not fabricate:

- Benchmarks. Prototype numbers in PRD 2.3 are targets for a new stand, not publishable results. Until data is published, `/benchmarks` shows the methodology and a labeled local demonstration.
- Speed or "minutes to integrate" promises. The p90 targets in PRD 12.2 are unmeasured.
- Customers, testimonials, partner logos, partnerships, certifications, SLSA level, live-integration status.
- Cloud status data, release history, download checksums or signatures: none exist yet.
- Pricing. Built-in monetization is off and the sources define no prices.

## Product Principles

1. **Unknown is a first-class answer.** Never show success without a confirmed effect and `match`; never show failure without proven absence of effect.
2. **Consent belongs to an exact revision.** Any material change produces a visible diff and requires a new decision.
3. **An effect that happened stays visible.** Outcomes are never rewritten, and delivery is never confused with execution.
4. **Refusal is equal to approval.** The person can always decline, revoke and find the way back.
5. **Honest limits.** Show the real guarantee level, evidence level and service boundary; label every simulation.

## Accessibility & Inclusion

- WCAG 2.2 AA across all surfaces.
- Full keyboard operation, visible focus, predictable focus order and focus return; a price update does not move focus to the payment action.
- Screen reader support, 200% zoom, reduced motion, text alternatives, and captions for every demonstration.
- Meaning never carried by color, a single icon or sound alone. Test and live environments, differences and errors are distinguishable without color.
- Approve, refuse, open the diff and verify a receipt without a mouse or sound, in all three locales (AC-065).
- Tables, dialogs and the mobile keyboard must not cover critical data.
- An automated report does not replace a human check. Manual review results are recorded separately and are never fabricated.
