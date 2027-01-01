// What a page of the site is made of. A screen describes itself as data; Page.astro draws it.
import type { Locale } from '../system/shared/fixture';

export type Tone = 'held' | 'lit' | 'open' | 'over' | 'alert';
export interface Link {
  text: string;
  href: string;
  // ink: a final action that is hard to undo.
  kind?: 'primary' | 'quiet' | 'plain' | 'ink';
  // Why the action cannot be taken now: it is drawn disabled with this sentence beside it.
  off?: string;
  // The second way of a form is a decision too, such as a refusal: it is held together with the submit.
  decides?: boolean;
  // In a dialog: the action that has the focus when it opens. It is the refusal.
  focus?: boolean;
}
// One value: plain words, a status with its ring, an identifier, a link, or a number that says it is a demonstration.
// part: the value belongs to the part of the page that is named when it fails to load; the partial state writes "Did not load" in its place.
// now: the value that holds at present, beside one that was agreed or asked for: it is the heavier of the two.
export type Cell = string | { text: string; tone?: Tone; code?: boolean; href?: string; note?: string; demo?: string; withheld?: boolean; part?: boolean; now?: boolean };
export interface Row {
  // A cell may hold several values, each drawn in turn.
  cells: (Cell | Cell[])[];
  // What a filter matches the row by.
  keys?: Record<string, string>;
  // The row a reopened list returns to: it is marked as the present one, by a line and for assistive technology.
  current?: boolean;
}
export interface Field {
  name: string;
  label: string;
  // A select when it has options, a text field or a text area otherwise.
  options?: [value: string, label: string][];
  value?: string;
  area?: boolean;
  hint?: string;
  required?: boolean;
  type?: string;
  // A group of radio buttons when it has choices: the value, its label, and a sentence under the label.
  choices?: [value: string, label: string, hint?: string][];
  // What is wrong with the value and what to do: it replaces the hint.
  error?: string;
  // Set by somebody else: shown as plain text with the hint saying who set it.
  readonly?: boolean;
  // An identifier or a code, in the mono face.
  code?: boolean;
  // type 'checkbox': one box with the label beside it; value 'on' draws it checked.
}
type Piece =
  // fold: the rows stay closed under this name until a reader asks for them.
  | { kind: 'facts'; rows: [string, Cell | Cell[]][]; fold?: string }
  // pager: the table shows one page of a longer list; said names the rows shown and the total.
  // pages: how many pages the list has; with it the pager offers a jump to a page by its number, as a plain GET form. page: the one shown, 1 when left out. to: where that form is sent, the page itself when left out.
  | { kind: 'table'; caption: string; head: string[]; rows: Row[]; num?: number[]; pager?: { label: string; said: string; prev?: Link; next?: Link; pages?: number; page?: number; to?: string } }
  // Measures against their limits, as a table: the bar only repeats the numbers beside it. caption names the period. share: the part of the limit used, 0 to 1 and above; without one the measure has no bar.
  // ticks: thresholds on the bar, as parts of the limit; one given with its name is also written under the bar. basis says whether the value was measured, estimated or is missing.
  | { kind: 'meter'; caption: string; head: [what: string, value: string, limit: string, basis: string]; rows: { name: string; value: string; limit: string; share?: number; ticks?: (number | [at: number, name: string])[]; basis: Cell; note?: string }[] }
  | { kind: 'code'; text: string; label: string; selected?: boolean; tabs?: { text: string; href: string; current?: boolean }[]; copy?: { action: string; done: string; failed: string; said?: string } }
  // dismiss: a control inside the notice that puts it away. With an address it is a link that works without script; without one it is a button that hides the notice.
  // button: the action is the way out of the message and is drawn as a button, not as a text link.
  | { kind: 'notice'; title?: string; text: string; alert?: boolean; action?: Link; lang?: Locale; dismiss?: { text: string; href?: string }; button?: boolean }
  // On a narrow screen the fields fold under the label, so the rows come first. The clear link is drawn only while a field has a value.
  // Over a table with a pager the list is longer than its page, so the choice is sent with a button (words in app/copy/common.ts) and never counted from the rows of the page.
  // fold: the fields stay folded under the name of the filter on every width, so the rows come first.
  | { kind: 'filter'; label: string; fold?: boolean; fields: Field[]; said: string; clear: Link; none: { title: string; text: string; action: Link }; cols?: 'three' | 'four' }
  // final: the submit is a final action and is drawn as the ink button.
  | { kind: 'form'; fields: Field[]; action: string; submit: string; note?: string; cancel?: Link; off?: string; final?: boolean }
  // off: none of them can be taken now, and the reason is said once.
  | { kind: 'acts'; links: Link[]; off?: string }
  | { kind: 'text'; text: string; sim?: boolean }
  | { kind: 'history'; items: { time: string; who: string; what: string }[] }
  | { kind: 'toc'; summary: string; open?: boolean; links: Link[] }
  | { kind: 'axes'; items: [string, Cell][] }
  // shape: the blocks that will come, so the page keeps its layout while it loads. Each is the kind of a block and the number of its rows.
  | { kind: 'busy'; text: string; rows: number; shape?: [kind: 'axes' | 'facts' | 'table' | 'form' | 'figure' | 'lines', rows: number][] }
  // The steps of a wizard: the ones before `at` are done, `at` is the present one.
  | { kind: 'steps'; label: string; items: (string | Link)[]; at: number }
  // A decision: each button with the sentence that says what follows from it.
  | { kind: 'choices'; items: { link: Link; says: string }[] }
  | { kind: 'empty'; title: string; text: string; links?: Link[] }
  // Asked and given: each right ends in the word that says whether it was granted.
  | { kind: 'rights'; label: string; items: { name: string; said: string; refused?: boolean }[] }
  // Two readers of the same facts, side by side.
  | { kind: 'pairs'; sides: { title: string; rows: [string, Cell | Cell[]][] }[] }
  // A code to carry to another device, with its address, the time it has left and the words that replace the QR code.
  | { kind: 'device'; address: string; code: string; left: string; alt: string; copy: { action: string; done: string; failed: string } }
  // The passport document with its seal, opened as the owner or as one receiving service.
  | { kind: 'passport'; view: 'owner' | 'forum' | 'hotel' }
  // What a host site embeds beside its own sign-in. line: a single status line in place of the buttons.
  // title, rows, parts: a summary, a status or a receipt inside the host's page. origin: the block is a frame served from this origin, which the host's scripts cannot reach.
  // A quiet button beside another one is an outline, so a refusal is as easy to reach as an approval; ink: the final action.
  | { kind: 'embed'; buttons: { text: string; href: string; quiet?: boolean; ink?: boolean }[]; note?: string; line?: Cell; narrow?: boolean; title?: string; status?: Cell; rows?: [string, Cell | Cell[]][]; parts?: { title: string; status: Cell; rows?: [string, Cell | Cell[]][] }[]; origin?: string }
  // The four profiles and the observe mode as the rings of one seal, with what each ring is beside it. ring: lit when on, dashed when asked for or switched off.
  | { kind: 'levels'; label: string; items: { id: 'l1' | 'l2' | 'l3' | 'l4' | 'observe'; name: string; says: string; status: Cell; ring: 'on' | 'asked' | 'off' | 'none' }[] }
  // A head inside the body, for a second group of facts on one work screen.
  | { kind: 'head'; text: string }
  // What was agreed beside what holds now, one term to a row; on a phone each term carries its own pair.
  // both: the two sides are equal. missing: the side that has no value. why: the reason of a change, said in words.
  | { kind: 'compare'; caption: string; cols: [string, string]; same: string; rows: { term: string; a?: Cell; b?: Cell; both?: Cell; changed?: boolean; missing?: 'a' | 'b'; why?: string }[]; sum?: boolean }
  // Parts of one result that are never merged: each has its own status, its own source and its own facts. ordered: stages in time.
  | { kind: 'parts'; ordered?: boolean; items: { title: string; status: Cell; by?: string; rows?: [string, Cell | Cell[]][]; note?: string }[] }
  // Notifications: what happened, to what, when. unread: the word that says so. count: how many repeated events one entry stands for.
  | { kind: 'notes'; label: string; items: { title: string; text?: string; time: string; unread?: string; href?: string; count?: string }[] }
  // A notice that arrives while a screen is open: said as text, with no sound, and the focus stays where it was.
  | { kind: 'toast'; text: string; action?: Link }
  // One email in its two renderings, both made from the same words in the same order. url: the address as plain text shows it.
  // lead: one sentence directly under the head. order: the parts of the body in the order this message needs them; left out, it is paragraphs, facts, action. A part left out of the order is not drawn.
  // A fact row may end in 'now': the value that holds at present, set heavier.
  | { kind: 'mail'; from: string; to: string; subject: string; preheader: string; head: string; lead?: string; paras: string[]; rows?: [name: string, value: string, now?: 'now'][]; action?: { text: string; href: string; url: string }; order?: ('paras' | 'rows' | 'action')[]; foot: string[] }
  // One run of a command: what was typed, what was printed, the exit code. A marked line is coloured only when colour is on.
  | { kind: 'term'; command: string; lines: (string | { text: string; mark: 'alert' | 'muted' | 'strong' })[]; exit: number; means: string }
  // Printed pages: the head and the foot repeat on each page, the body of a page is ordinary blocks.
  | { kind: 'sheet'; title: string; id: string; issued: string; foot: string; pages: Block[][] }
  // The terms of the flight as a seal with the amount at its centre: agreed, now and the difference. step: after the decision.
  | { kind: 'terms'; step?: 'approved' | 'declined' }
  // What an agent says to a person, as plain text.
  | { kind: 'msg'; from: string; lines: string[] }
  // What each site of the fixture confirmed, as the seal with one ring per site. on: verified by a check at the site. asked: the notice is stored or applied and not verified. off: no answer yet.
  // said: the count in words, such as "Confirmed at 1 of 3 sites".
  | { kind: 'sites'; label: string; said: string; items: { site: 'forum' | 'hotel' | 'shop'; name: string; status: Cell | Cell[]; ring: 'on' | 'asked' | 'off'; rows?: [string, Cell | Cell[]][]; link?: Link }[] };
// part: the whole block belongs to the part of the page that is named when it fails to load.
export type Block = Piece & { part?: boolean };
export interface Section {
  id: string;
  title: string;
  lead?: string;
  blocks: Block[];
  // The number of the step this section is, on a page that is a procedure.
  n?: number;
}
export interface PageSpec {
  title: string;
  lead: string;
  acts?: Link[];
  // Under the actions of the head: a notice, the version and status of a text.
  more?: Block[];
  // The picture of the page, beside its head.
  figure?: Block;
  sections: Section[];
  // What the shell around this state shows: the page asked for in another language, or the version list open.
  shell?: { missing?: Locale; open?: 'menu' | 'search' | 'language' | 'version'; query?: string; broken?: boolean; skip?: boolean; docs?: boolean };
}
export type Build = (state: string, locale: Locale) => PageSpec;
export const pick = <T,>(locale: Locale, all: Record<Locale, T>): T => all[locale];

// A ledger of facts, the commonest section: a head, an optional sentence, rows of a name and what is true of it.
export interface Listed {
  title: string;
  lead?: string;
  rows: [string, Cell | Cell[]][];
}
export const facts = (id: string, part: Listed): Section => ({ id, title: part.title, lead: part.lead, blocks: [{ kind: 'facts', rows: part.rows }] });

// One datum in three languages, picked where it is used.
export const say3 = (locale: Locale) => (en: string, ru: string, lv: string) => ({ en, ru, lv })[locale];

// An identifier, an address or a command as markup that wraps between its tokens and never inside a short one:
// a token of 20 characters or fewer stays whole, a longer one offers a break only after / . _ - ? & = :
// whole: false leaves short tokens as plain text, for running plain text that holds an address.
const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const breaks = (text: string, whole = true) =>
  text
    .split(/(\s+)/)
    .map((part) => {
      const safe = escape(part);
      const soft = safe.replace(/([\/._\-?=:]|&amp;)(?=.)/g, '$1<wbr>');
      if (part.length <= 20) return whole && part.trim() ? `<span class="code--whole${part.length <= 12 ? ' code--short' : ''}">${soft}</span>` : safe;
      return soft;
    })
    .join('');
// A time keeps its zone on its line, a number its unit, and the name of an agent at a service (member-42) its number: none of them breaks.
export const tie = (text: string) =>
  text
    .replace(/(\d{1,2}:\d{2}(?::\d{2})?) (?=[A-Z]{2,5}\b)/g, '$1\u00a0')
    .replace(/(\d) (?=kg|кг|EUR)/g, '$1\u00a0')
    .replace(/\b([a-z]+)-(?=\d{1,3}\b)/g, '$1-\u2060')
    .replace(/\b([Ee])-(?=pas)/g, '$1-\u2060')
    .replace(/\b([A-Z]{1,4})-(?=\d)/g, '$1-\u2060');
