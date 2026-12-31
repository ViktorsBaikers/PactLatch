# PactLatch design system

This is the one design system of PactLatch. The owner chose its direction on 2026-12-29 (OD-14 in [`design/migration.json`](design/migration.json)). Choosing a direction and approving a version of the whole set are two separate events: the second happens through `design/handoff.json` and has not happened.

| Part | Where |
|---|---|
| Tokens | [`design/tokens.json`](design/tokens.json) is the source. [`design/components/tokens.css`](design/components/tokens.css) is the same values as custom properties; CI stops a run when the two differ (`TOKENS_DRIFT`) |
| Components | [`design/components/`](design/components/), plain CSS over the tokens, indexed in its [`README.md`](design/components/README.md) |
| Brand files | [`design/brand/`](design/brand/) |
| Working page | `/system/components/` and `/system/brand/` in the isolated preview, with the reference scenes `/system/home/`, `/system/passport/`, `/system/approval/` and the social image `/system/social/` |

## 1. The idea

An agent's identity is a seal of woven rings, and each ring is drawn from one name: the agent, its publisher, its instances, each service it is connected to. A ring that a service holds is lit. A ring nobody outside holds stays in ink. When one service looks at the agent, its ring is all that is left.

Everything else is cut from the same material: two inks on paper, square sheets to read and write on, round controls to press, and a ring before every status. The reference is banknote engraving, not software chrome.

What the system refuses: cards, shadows, gradients, badges, a third colour for success or danger, a label in capitals, an icon without its word, and motion that does not report a change.

## 2. Brand

### Mark

A ring closed by a bolt. On a 32 unit square: a circle of radius 11 around the centre, stroke 3, open for 64 degrees at the upper right; across the opening a straight bolt of the same stroke. The ring is ink, the bolt is the accent. Ends are square.

| File | Use |
|---|---|
| [`mark.svg`](design/brand/mark.svg) | On paper, in day inks |
| [`mark-reversed.svg`](design/brand/mark-reversed.svg) | On night blue, the dark theme: ivory ring, brass bolt. On a band of ink inside a day page the mark is one ink, the paper colour |
| [`mark-mono.svg`](design/brand/mark-mono.svg) | One ink, `currentColor`: print, embossing, a host that allows one colour |
| [`favicon.svg`](design/brand/favicon.svg) | Stroke 4 so the opening survives at 16 px; it follows the system colour scheme by itself |
| [`lockup.svg`](design/brand/lockup.svg) | Mark and wordmark as one file, with its own copy of the face |

Smallest size: 16 px, favicon drawing only. Clear space on every side: the width of the bolt, three units of the 32.

### Wordmark

"PactLatch", one word with two capitals, in Onest 600, tracking -0.03em, the mark before it at 1.1em. The wordmark is never set in another face, weight or case, and the mark is never placed after or above it.

### Seal

Where the mark would be lost (a cover, a social image, an empty first screen) the brand is the seal computed from the name PactLatch itself: `brandBands` in `design/preview/src/system/scenes/seal.ts`. It is a computed figure, so there is no drawing to keep in step with the name.

### Social image

1200 by 630, in both themes: the wordmark, the product's one sentence and the brand seal bleeding off the right edge. It is a page (`/system/social/`), so the face and the inks are the real ones; CI renders both frames on every run and they are the image.

### Misuse

Do not fill the ring, close its opening, rotate the mark, recolour the bolt in anything but the accent of the theme it sits in, set the mark on a photograph, or use the seal of an agent as the brand.

## 3. Colour

Two inks on paper, exchanged at night, and one accent. Values are OKLCH in the tokens; the sRGB column is what a tool without OKLCH should use.

| Token | Day | Night | Role |
|---|---|---|---|
| `--color-paper` | `oklch(95.5% 0.015 90)` `#f4f0e5` | `oklch(17% 0.035 262)` `#070f1f` | The page |
| `--color-paper-2` | `oklch(92% 0.018 90)` `#e9e4d7` | `oklch(21.5% 0.04 262)` `#0f192c` | A place to write in or read code from: fields, code, a hovered row. Never a card |
| `--color-ink` | `oklch(25% 0.06 262)` `#11213e` | `oklch(93% 0.02 90)` `#ede8d9` | Text, the edge of every control, rings nobody outside holds |
| `--color-muted` | `oklch(45% 0.045 262)` `#48566f` | `oklch(74% 0.025 250)` `#9facba` | Labels, notes, a value that is withheld or no longer in force |
| `--color-rule` | `oklch(82% 0.02 90)` `#c9c4b6` | `oklch(32% 0.04 262)` `#283347` | Hairlines between rows. Decoration only |
| `--color-accent` | `oklch(52% 0.17 42)` `#b43a00` | `oklch(80% 0.14 72)` `#f5ae4b` | Lit: what a service holds, what changed, what is on, an error to correct, the one primary action |
| `--color-accent-ink` | `oklch(98% 0.01 90)` `#fbf8f1` | `oklch(18% 0.04 262)` `#081123` | Text on the accent |
| `--color-focus` | `oklch(45% 0.2 262)` `#0647c1` | `oklch(88% 0.08 90)` `#ecd69b` | The focus ring |

Contrast, computed from the sRGB values (WCAG 2.x ratio):

| Pair | Day | Night | Needed |
|---|---|---|---|
| ink on paper | 14.1 | 15.6 | 4.5 |
| ink on paper-2 | 12.7 | 14.3 | 4.5 |
| muted on paper | 6.5 | 8.3 | 4.5 |
| muted on paper-2 | 5.9 | 7.6 | 4.5 |
| accent on paper | 5.2 | 10.0 | 4.5 |
| accent on paper-2 | 4.7 | 9.2 | 4.5 |
| accent-ink on accent | 5.6 | 9.9 | 4.5 |
| focus on paper | 6.9 | 13.3 | 3 |
| rule on paper | 1.5 | 1.5 | none: it never carries meaning or marks a control |

Rules that follow from the table:

- The edge of a control is ink, never the rule colour.
- There are no green, red or yellow states. A state is its word, and the ring before it repeats it by line: whole, lit, dashed, dotted, or with a centre. The accent means "look here", whether the news is good or bad; the word says which.
- Colour is never the only carrier. A changed value is heavier and named "Now"; a refused right has its words; an invalid field has a message and an icon.
- On a band of ink (a reversed block), `--color-focus` is set to the paper colour, because the day focus blue is too close to ink.
- Paper is printed in the day inks whatever the screen showed.

Both themes are mandatory. The theme follows the system setting, and `data-theme="light"` or `"dark"` on the root overrides it.

## 4. Type

| Role | Face | Weights | Use |
|---|---|---|---|
| Display and body | Onest Variable | 300 heads, 350 reading, 500 controls and names, 600 wordmark, changed values and totals | Everything a person reads |
| Outlier | Sometype Mono Variable | 400 | Machine identifiers, codes, a raw record. Never a label |
| Plain | The reader's own fixed-width face (`ui-monospace`) | 400 | Plain text of a channel without a screen: terminal output, a plain-text email, an agent's message |

Heads are light and large, tracked -0.03em, one weight and one colour. Body text is 16 px at least. Labels, table heads and captions are the body face a step smaller, sentence case, untracked. Numbers that are compared are tabular.

| Token | Value | Use |
|---|---|---|
| `--text-display` | `clamp(3rem, 5.4vw + 0.5rem, 5.75rem)` | The one head of a public page, the name on a passport |
| `--text-section` | `clamp(2rem, 2.5vw + 1rem, 3.5rem)` | A section, the head of a decision |
| `--text-name` | `clamp(1.75rem, 2.4vw + 0.5rem, 2.75rem)` | An identifier shown as the subject, the head of a work screen |
| `--text-title` | `clamp(1.25rem, 0.75vw + 0.875rem, 1.625rem)` | A document, a block, a dialog |
| `--text-lead` | `clamp(1.125rem, 0.35vw + 1rem, 1.375rem)` | The sentence under a head |
| `--text-xl`, `-lg`, `-md`, `-sm`, `-xs` | 1.5625, 1.25, 1, 0.875, 0.8125 rem | Reading sizes; `xs` is the floor |

The longest line of running text is `--measure`, 52ch.

### Languages

EN is the main language; RU and LV are complete. Onest covers Latin, Latin Extended (Latvian diacritics) and Cyrillic. Sometype Mono is used for ASCII identifiers only, so it needs no Cyrillic. Plain text of a terminal, an email or an agent's message holds whole sentences in any script and its columns must stay aligned, so it is set in the reader's own fixed-width face and loads no font. A layout must hold a string 40% longer than its English: controls grow with their label and wrap as a group, never truncate. Amounts follow the reader's notation (`206.00 EUR`, `206,00 EUR`) and the currency is always written. Dates name their time zone. Machine identifiers are never translated.

### Licences

| Asset | Origin | Licence | Attribution |
|---|---|---|---|
| Onest | `@fontsource-variable/onest`, from github.com/googlefonts/onest | SIL Open Font License 1.1 | Copyright 2021 The Onest Project Authors |
| Sometype Mono | `@fontsource-variable/sometype-mono`, from github.com/googlefonts/sometype-mono | SIL Open Font License 1.1 | Copyright 2018 The Sometype Mono Project Authors |
| Mark, wordmark, favicon, seal, icons, social image | Drawn for PactLatch in this repository | The repository's licence | None needed |

`lockup.svg` embeds a subset of Onest, which the OFL allows; the file keeps the font's name. There are no photographs, illustrations or third-party icons.

## 5. Space, grid and widths

Spacing is one scale: 2, 4, 8, 12, 16, 24, 40, 64, 96 px (`--space-3xs` to `--space-3xl`). 64 px is the one gap between columns. Sections of a public page are `--section-gap` apart.

| Width | Gutter | Section gap | What changes |
|---|---|---|---|
| over 60rem | 64 px | 144 px | Full layout |
| up to 60rem | 24 px | 96 px | Same layout, tighter margins |
| up to 56rem | | | Two-column layouts become one; the work screen's side navigation moves above the content |
| up to 40rem | 16 px | 72 px | Tables become stacked records, a dialog becomes a sheet at the bottom, the policy rule becomes one field per line |

The container is 1440 px at most and centred. Past it only the margins grow: at 1920 the measure and the grids are what they are at 1440. The system is checked at 320, 390, 768, 1280 and 1920 px. Nothing scrolls sideways except a code block and a table that says so, inside its own focusable region.

## 6. Surfaces

| Surface | What it is | Rules |
|---|---|---|
| Public page | Home and the pages that explain the product | One idea per screen, about 80 words on any one screen, one head in `--text-display`, the seal as the picture on the home page and one drawn object beside the head on every other |
| Work screen | Cabinet and console: agents, connections, activity, policies, settings | `.console`: side navigation, a path, a head in `--text-name`, then tables and documents. Dense, not decorated. The environment is always named |
| Document | Passport, receipt, grant, evidence | A square sheet with a head and facts under hairlines. It prints as it reads |
| Decision | Approval, consent, revocation | The comparison first, the consequence of each choice in a sentence beside its button, the refusal as easy to reach as the approval |
| Embedded | Buttons and a status line on somebody else's page | `.pl-embed`: its own paper, ink and face; it takes nothing from the host and gives the host nothing but a local name, a role and a status. The approval is an ink button and the refusal an outline button: the accent belongs to the host |
| Channels without a screen | Terminal, plain text, email, an agent's message | The same words in the same order as the screen; state is carried by words alone, since there is no ring or colour |

There is one level of surface. A sheet does not sit on another sheet; a group inside a document is separated by a rule and a head, not by a box.

## 7. Shape and line

Buttons and the switch are round (`--radius-pill`). Everything else is square, like paper. Lines are 1 px; 2 px marks focus, an invalid field and a selected row. The engraved line of a ring is 0.8 px at any size. There are no shadows: an overlay is separated by an ink edge and by the page fading towards paper behind it.

## 8. Iconography

Fourteen icons in [`design/components/icons.svg`](design/components/icons.svg): check, minus, plus, close, chevron, sort, search, copy, external, download, info, alert, clock, menu. One line of 1.5 on a 24 unit grid, square ends, no fill, `currentColor`, drawn at 1.25em beside the text they belong to.

An icon never stands in for a word. The one icon-only control, the square button, carries an accessible name. A new icon is added only when a word alone was tried and failed.

The status ring is not an icon set but one figure with five lines:

| Tone | Line | Means | Examples |
|---|---|---|---|
| `held` | whole, ink | The fact holds | Owner confirmed, Applied and verified |
| `lit` | whole, accent | In force now | Active, Access on |
| `open` | dashed, muted | Waited for, or not known | Notice stored, Offline, Version not verified |
| `over` | dotted, ink | Ended | Expired, Revoked |
| `alert` | accent, with a centre | Someone has to act | Conflict, needs you |

## 9. Motion

| Token | Value | Use |
|---|---|---|
| `--dur-micro` | 120 ms | Colour under the pointer |
| `--dur-short` | 220 ms | A switch, a panel that opens, an overlay |
| `--dur-long` | 420 ms | A ring that lights or opens |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Everything that moves |

Only `transform`, `opacity` and colour are animated. Motion reports a change of state and nothing else; the one ambient motion is the slow turning of the seal, and it has a visible "Pause motion" control (WCAG 2.2.2). With `prefers-reduced-motion: reduce` every animation and transition ends at once and the seal is still. Focus appears instantly, never animated. Content is visible with scripting off.

## 10. Interaction

Every control has these states, and each is shown on the components page:

| State | How it shows |
|---|---|
| Rest | Ink edge on paper; the primary action is filled with the accent |
| Hover | The fill inverts: an outlined button fills with ink, a filled one empties. A field darkens its rule |
| Focus | A 2 px ring in `--color-focus`, 2 px away from the control, at once |
| Pressed | The control moves down 1 px |
| Busy | `aria-busy="true"`: a turning ring before the label, the label says what is happening, a second press does nothing |
| Disabled | Muted text and a dashed edge; the reason is written next to it, not in a tooltip |
| Error | A 2 px accent rule under the field, an icon and a sentence that says what to do |
| Selected, on | The accent: a filled box, a filled ring, a switch whose knob has moved |
| Read only | No sunk strip; the value is plain text with a note saying who set it |

Rules of behaviour:

- One primary action on a screen. A final, hard to undo action (stop all access) is the ink button, never the accent, and is confirmed in an alert dialog whose focus starts on the refusal.
- Refusing an offer is the one final action without a dialog: one press on the outline button records it, because a refusal runs nothing and charges nothing. The page that follows says it is final.
- A decision is never submitted by timeout, by closing a dialog or by pressing Escape.
- An action that takes time says what it is doing, then what happened, with the service's own confirmation apart from PactLatch's ("Confirmed by 2 of 3 services").
- A message stays where the thing it is about is. A toast is only for something already done and undoable; an error is never a toast.
- Fields validate when left and again on submit, never while typing. The message replaces the hint, in the same place.
- Nothing depends on hover. Whatever hover reveals is also there on focus and on touch.
- A pointer target is 44 px at least; the compact button (36 px) is for a fine pointer inside a table row and grows on a coarse one.
- The confirmation of a final action is a modal dialog while scripting runs. Without scripting the same question stands open on its page with the same actions in the same order; the page behind it can then be reached, and the action still needs its own press.
- The theme is a choice of two, Light and Dark. The one in force is marked as selected; the other names what a press gives.
- A page that loaded in part writes "Did not load" in the place of every value it does not have and leaves that value out of any total. The missing part is never added at the foot of the page, and a value the page does not have is never drawn as current.
- A page that is loading keeps the room of what will come: a ring for a figure, open lines for records, rows and fields.
- A request that failed names what was asked for, the reason and its own trace identifier, and its one button tries again. A form that was not sent keeps what the person wrote.
- A page a person has no access to says whom to ask and gives its address without the identifier in it.
- A file is chosen with the house button, which names the chosen file in the language of the page.
- An identifier of 20 characters or fewer is never split across lines; its column takes its width. A longer one breaks only after a dot, a slash, a hyphen or an underscore; in a stacked record at 360 px and below it stands under its label. A code block never wraps: it scrolls sideways inside its own focusable region.
- A request that got no answer says that its result is not known, never that nothing happened. It can be sent again under the same number or withdrawn, and the page after a withdrawal says what stays done.
- The end of a story says it is the end and leaves one way on; it is never a page without an action.
- In a dialog longer than its window the title and the actions stay in view.
- A value that changed, was withheld or was not granted is named beside the one that holds ("Agreed", "Now"), the one that holds being heavier. Nothing is struck through.

## 11. Accessibility

The target is WCAG 2.2 AA on every surface, in both themes and three languages.

Keyboard:

| Component | Keys |
|---|---|
| Everything | Tab order follows reading order. A "Skip to content" link is first |
| Button, link | Enter; Space for a button |
| Checkbox, switch | Space |
| Radio group, view switch, tabs | Arrow keys move, Tab leaves the group |
| Select | Enter or Space opens, arrows move, typing finds, Escape closes and returns focus |
| Dialog | Focus moves in and is held; Escape closes as the refusal; focus returns to what opened it |
| Table | Sort buttons and row actions are ordinary buttons in the tab order; a detail row follows its row in the DOM |
| Code block, wide table | Focusable, so it can be scrolled with the arrow keys |

Screen reader:

- Structure is native: one `h1`, heads in order, lists, tables with a caption and scoped headers, `nav` landmarks with distinct names.
- A status is text. The ring is hidden from assistive technology.
- A change that does not move focus is announced: `role="status"` for a result, `role="alert"` for something that needs the person now.
- A table that becomes stacked records keeps its table roles, and each value is preceded by its column name.
- An amount that changed reads as "Agreed 199.00 EUR, Now 206.00 EUR", not as struck text.
- A decorative figure (the seal, the mark beside the name) is hidden; the same facts are in the text next to it.
- Each page states its language, and a term kept in English inside RU or LV text carries `lang="en"`.

Also: text can be zoomed to 200% and reflows at 320 px without loss; focus is never hidden under a sticky bar; no content flashes; nothing times out without warning.

The interactive components are React Aria Components, styled through the classes in `design/components/` and the data attributes React Aria sets (`data-hovered`, `data-pressed`, `data-focus-visible`, `data-selected`, `data-disabled`, `data-invalid`). Tailwind CSS and shadcn/ui are not used.

## 12. Components

Each is specified, with its classes, variants, states and accessibility contract, in [`design/components/README.md`](design/components/README.md).

| Family | Components | File |
|---|---|---|
| Brand | Wordmark, mark | `brand.css` |
| Base | Type, focus ring, container, code, icon, skip link | `base.css` |
| Actions | Button (primary, plain, final, compact, icon), text action, quiet action, decision | `actions.css`, `documents.css` |
| Fields | Text field, text area, select, code field, filter | `forms.css` |
| Choices | Checkbox, radio, switch, view switch | `forms.css` |
| Values | Status, amount with currency, deadline, recipient and domain, identifier | `data.css` |
| Comparison | Asked and given, agreed and now, three sides | `data.css` |
| Tables | Work table with sorting, selection and detail rows; loading, empty and failed states | `data.css`, `feedback.css` |
| Messages | Notice, toast, confirmation dialog, simulation mark, empty state, skeleton | `feedback.css`, `overlays.css` |
| Navigation | Masthead, footer, work screen, path, tabs, steps, pager, environment | `navigation.css` |
| Documents | Document head, facts, receipt, history, evidence panel, notifications, device code | `documents.css`, `data.css`, `overlays.css` |
| Policy | Rule editor, simulation result | `documents.css` |
| Seal | Seal, rings, terms of a decision | `seal.css` |
| Embedded | Sign-in buttons, status line | `embed.css` |

## 13. Words

The interface says what happened, to what, and what the person can do. It does not praise, promise or apologise. A button names its result ("Stop all access", "Approve 206.00 EUR"). Fictional data in the preview is marked as fictional. No metric, quotation or customer is invented.

## 14. What is not decided

- Approval of this version of the whole set by the owner (`design/handoff.json`).
- The owner's review of the RU and LV wording (ND-02).
- Outlined, font-free exports of the lockup, and PNG exports of the favicon and the social image for hosts that do not take SVG.
- The checks by keyboard, at 200% zoom and with a screen reader on the journeys J01 to J10 are not done; `design/evidence/index.md` lists them.
