# Components

The component layer of the PactLatch design system: plain CSS over the tokens of [`../tokens.json`](../tokens.json). The system itself, its reasons and its rules are in [`../../DESIGN.md`](../../DESIGN.md). Every component is shown in every state at `/system/components/` in the preview.

## How it is put together

| File | Holds |
|---|---|
| [`index.css`](index.css) | The one import: tokens, base, then each family |
| [`tokens.css`](tokens.css) | The tokens as custom properties, day and night, three widths, print. CI compares it with `tokens.json` (`TOKENS_DRIFT`) |
| [`base.css`](base.css) | Reset, type, the focus ring, the container, `.code`, `.num`, `.icon`, `.visually-hidden`, `.skip`, reduced motion |
| [`icons.svg`](icons.svg) | The icon sprite, placed once at the start of `body`; an icon is `<svg class="icon"><use href="#i-name">` |
| the rest | One family of components each |

Conventions:

- A class names a component (`.btn`), `__` a part of it (`.status__ring`), `--` a variant (`.btn--primary`). State is never a class: it is a native state, an ARIA attribute or one of React Aria's data attributes.
- Interactive components are React Aria Components with these classes on them. A rule is written `:is(:hover, [data-hovered])`, so it holds for a native element and for a React Aria one, and so the components page can hold a state still with the same attribute.
- No literal colour, size or face appears past `tokens.css`.
- Tailwind CSS and shadcn/ui are not used.

States, wherever they apply: rest, hover (`:hover`, `data-hovered`), focus (`:focus-visible`, `data-focus-visible`), pressed (`:active`, `data-pressed`), busy (`aria-busy="true"`), disabled (`:disabled`, `aria-disabled="true"`, `data-disabled`), error (`aria-invalid="true"`, `data-invalid`), selected (`data-selected`).

The last column names the surface groups of the inventory where a component is needed first; most are used in all of them.

## Actions (`actions.css`)

| Component | Classes | Variants and states | Accessibility | Used in |
|---|---|---|---|---|
| Button | `.btn` | `--primary` (the one main action of a screen), `--ink` (a final action: stop, revoke, delete), `--compact` (36 px, table rows, fine pointer), `--icon` (square, icon only). All eight states | A `button`, or a link that looks like one when it navigates. `--icon` needs `aria-label`. Busy keeps focus and changes the label to what is happening. An action that cannot be taken now stays in its place, disabled, and the reason is said once beside the group | All |
| Text action | `.btn--text` | Hover thickens the underline | A link to another place; its text says where | D04, D09 |
| Quiet action | `.quiet` | Hover, pressed, disabled. May carry an icon before its word | A `button` for a small action inside a row or a line: copy, undo, details, retry | D05 to D16 |
| Motion control | `.motion` | Pressed | `aria-pressed`; pauses the seal (WCAG 2.2.2) | D04, D10 |
| Action row | `.acts` | Wraps as a group | Order in the DOM is order of importance | All |
| Decision | `.choices`, `.choice` (`documents.css`) | Each button with one sentence saying what follows | The refusal is a button of the same size, after the approval in the DOM | D01, D02, D12 |

## Fields (`forms.css`)

| Component | Classes | Variants and states | Accessibility | Used in |
|---|---|---|---|---|
| Field | `.field`, `.field__label`, `.field__hint`, `.field__error` | The error replaces the hint in the same place | The label is a `label`; hint and error are tied by `aria-describedby`; the error says what to do | All forms |
| Input | `.input`, `textarea.input`, `button.input` (the select's trigger), `.input--code` | Rest, hover, focus, filled, error, read only, disabled | A sunk strip with an ink rule under it, never round, so it is not taken for a button. `autocomplete` and `inputmode` are set per field | All forms |
| Select | `button.input` + `.popover`, `.listbox`, `.option` (`overlays.css`) | Option: hover, focus, selected (a check), disabled | React Aria `Select`: arrows, type to find, Escape returns focus | D06, D09, D14 |
| Filter | `.sift`, `.sift__fold`, `.sift__go`, `.filter`, `.filter__said` | Fields in a row; on a phone they fold under the name of the filter | `role="search"`; the result count is text that is announced when it changes; "Clear filters" is shown once a field has a value; over a paged table the filter is sent with "Apply filters" | D05, D06, D13 |
| Checkbox | `.check`, `.check__box` | Off, on, mixed (`data-indeterminate`), hover, focus, pressed, error, disabled | React Aria `Checkbox`; a group has a name | D12, D13, D14 |
| Radio | `.radio`, `.radio__ring`, `.options` | Off, on, focus, disabled | React Aria `RadioGroup`; arrows move | D09, D14 |
| Switch | `.latch`, `.latch__track` | Off, on, pressed, focus, disabled | React Aria `Switch`; the label names what is switched, and the state is also said in words next to it | D10, D13 |
| View switch | `.who`, `.who__label`, `.who__opt` | Selected, hover, focus | A radio group: "Who is looking" | D10, D12 |

## Values (`data.css`)

| Component | Classes | Variants and states | Accessibility | Used in |
|---|---|---|---|---|
| Status | `.status`, `.status__ring`, `.status__dot` | `data-tone`: `held`, `lit`, `open`, `over`, `alert` | The word is the status; the ring is `aria-hidden` | All |
| Amount | `.amount` | `--was`, `--now`, `--delta` | Always with its currency; a changed pair is read with "Agreed" and "Now" from hidden text | D01, D02, D03 |
| Date and time | `.when` | | Always with its time zone | All |
| Deadline | `.deadline`, `.deadline__left` | `data-state`: none, `due`, `past` | What is left is text; nothing is submitted when it runs out | D01, D11 |
| Recipient | `.party`, `.party__name`, `.party__domain` | With a status: domain confirmed or not | The domain is text in the mono face, never only a logo | D01, D03, D12 |
| Identifier | `.ident`, `.code` | With a copy action | The copy button says "Copied" in a live region | D09, D10, D13 |
| Facts | `.facts` | `data-withheld` on a row for a value that is not shared. Rows a reader needs only to check may stand closed under a name (a native `details`) | A `dl`; a withheld value says so in words | Documents |
| Note | `.note` | | Plain text | All |

## Comparison (`data.css`)

| Component | Classes | Variants and states | Accessibility | Used in |
|---|---|---|---|---|
| Asked and given | `.rights`, `.rights__name` | `data-refused` on a row | A list; each row ends in "Granted" or "Not granted" | D12, D13 |
| Agreed and now | `.cmp`, `.cmp--sum` | `data-changed` on a row; `--sum` rules off the total | A table with scoped headers; the change is in weight and words, not only colour | D01, D02 |
| Three sides | `.cmp.cmp--three` | `td[data-differs]`, `td[data-absent]` | What the owner allowed, what the site permits, what is in force, row by row | D13, D14 |
| Side by side | `.pairs` | One column up to 56rem | Two `section`s, each with a head | D10 |
| Connections | `.links`, `.links__state`, `.links__note`, `.links__acts`, `.links__done` | Per connection: on, paused, revoked | Each switch is named after its service; the outcome is announced | D10, D13 |

## Tables (`data.css`, `feedback.css`)

| Component | Classes | Variants and states | Accessibility | Used in |
|---|---|---|---|---|
| Work table | `.table`, `.table__sort`, `.table__detail`, `.table__state` | Row: hover, selected (`data-selected`). Column: `data-num`, `aria-sort`. `--stack` turns rows into records up to 40rem, with `data-label` naming each value | A caption; scoped headers; explicit table roles so the stacked form is still a table; sort is a button in the header; a detail row follows its row | D05 to D16 |
| Loading | `.table[aria-busy="true"]`, `.skeleton` | | The caption says what is loading | D05 to D16 |
| Empty | `.empty` | A head, a sentence, one action | Says why it is empty and what to do next | D05 to D16 |
| Failed | `.notice[data-tone="alert"]` with a retry | | Says that nothing was changed | D05 to D16 |

## Messages (`feedback.css`, `overlays.css`)

| Component | Classes | Variants and states | Accessibility | Used in |
|---|---|---|---|---|
| Notice | `.notice`, `.notice__body`, `.notice__title`, `.notice__act` | `data-tone="alert"` | Between two rules, where the thing it is about is. A notice that can be closed carries its own close control. `role="alert"` only when it appears in answer to an action | All |
| Toast | `.toasts`, `.toast` | With an undo | `role="status"`; only for something already done; never an error | D05 to D16 |
| Confirmation | `.scrim`, `.modal`, `.dialog`, `.dialog__title`, `.dialog__acts`, `.conseq` | A sheet at the bottom up to 40rem | React Aria `Dialog` with `role="alertdialog"`; lists what happens to each thing; focus starts on the refusal and returns to the trigger | D02, D13, D14 |
| Simulation mark | `.sim` | | Says in words that the data is fictional | Preview, D04 |
| Evidence panel | `.evidence`, `.evidence__body`, `.codeblock` | Closed, open | A native `details`; the raw record is a focusable block marked `lang="en"` | D03, D13, D14 |

## Navigation (`navigation.css`)

| Component | Classes | Variants and states | Accessibility | Used in |
|---|---|---|---|---|
| Masthead | `.mast`, `.mast__main`, `.mast__theme` | `aria-current="page"` | Skip link first; two named `nav`s (main, language); the theme button has `aria-pressed` | D04 |
| Footer | `.foot`, `.foot__in`, `.foot__mark`, `.foot__legal` | | One line of links and the legal note | D04 |
| Work screen | `.console`, `.console__side`, `.console__nav`, `.console__main`, `.console__title` | Navigation above the content up to 56rem | A named `nav`; the current section has `aria-current="page"` | D05 to D16 |
| Environment | `.env` | `data-env`: `test` (dashed), `production` (solid) | The word, always shown | D06, D15 |
| Path | `.crumbs` | | A named `nav` with an ordered list; it leads to the page and does not repeat its title | D05 to D16 |
| Tabs | `.tabs__list`, `.tab`, `.tabs__panel` | Selected, hover, focus, disabled | React Aria `Tabs` | D10, D13 |
| Steps | `.steps` | `data-done`, `aria-current="step"` | An ordered list with a name | D09, D11 |
| Pager | `.pager`, `.pager__jump` | | A named `nav`; says the page and the count; a long list has a field to go to a page | D05 to D16 |

## Documents (`documents.css`)

| Component | Classes | Variants and states | Accessibility | Used in |
|---|---|---|---|---|
| Document head | `.doc__head` | | A head and one line of provenance | D03, D10 |
| Receipt | `.receipt`, `.receipt__part` | Four parts, each with its own status: the action, the facts checked, the delivery, the group | The four statuses are never merged into one; a missing fact is listed as missing | D03 |
| History | `.history`, `.history__what`, `.history__who`, `.history__note` | | An ordered list, oldest first; each entry has a time with its zone, who, and what | D03, D13 |
| Notifications | `.notes`, `.notes__title`, `.notes__text` | `data-unread` | An unread item says "New" in hidden text, not only in weight | D08 |
| Device code | `.device`, `.device__code` | | The code is text that can be typed and copied; no camera is required | D11 |
| Rule editor | `.policy`, `.policy__rule` | A rule is one line of four fields; one field per line up to 40rem | Each rule is a `fieldset`; the remove button names its rule | D14 |
| Simulation result | `.notice` + `.table` | | Says first that no access has changed, then the counts, then what could not be judged | D14 |

## Seal (`seal.css`)

| Component | Classes | Variants and states | Accessibility | Used in |
|---|---|---|---|---|
| Seal | `.seal`, `.band` | `data-site` (a ring a service holds), `data-view` (who is looking), `data-off`, `data-gone`, `data-refused`, `data-paused` | `aria-hidden`; every fact it shows is in the text beside it. Turning stops under reduced motion and with the motion control | D04, D10 |
| Terms | `.terms`, `.sum`, `.sum__was`, `.sum__now`, `.sum__diff` | `data-rev`: `was`, `now`. `data-step`: `approved`, `declined` | The sum in the middle is real text | D01 |

## Embedded (`embed.css`)

| Component | Classes | Variants and states | Accessibility | Used in |
|---|---|---|---|---|
| Sign-in buttons | `.pl-embed`, `.pl-embed__note` | "Register an AI agent", "Sign in with AI agent" | Ordinary buttons with the mark and the words; the note says what the site will receive | D11 |
| Status line | `.pl-embed.pl-embed--line` | Any status tone | One line of text | D11 |

In the preview the embed inherits the tokens of the page. The file shipped to a host site must declare the tokens on `.pl-embed` itself and load the face itself, so that it takes nothing from the host and changes nothing in it. That build is product work and is not in this repository yet.

## Brand (`brand.css`)

| Component | Classes | Variants and states | Accessibility | Used in |
|---|---|---|---|---|
| Wordmark | `.wordmark` | | The name is text; as a link it leads home | All |
| Mark | `.mark`, `.mark__bolt` | `--mono` | `aria-hidden` beside the name; `role="img"` with a label when it stands alone | All |
