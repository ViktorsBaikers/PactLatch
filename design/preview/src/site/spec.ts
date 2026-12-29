// What a page of the site is made of. A screen describes itself as data; Page.astro draws it.
import type { Locale } from '../system/shared/fixture';

export type Tone = 'held' | 'lit' | 'open' | 'over' | 'alert';
export interface Link {
  text: string;
  href: string;
  kind?: 'primary' | 'quiet' | 'plain';
}
// One value: plain words, a status with its ring, an identifier, a link, or a number that says it is a demonstration.
export type Cell = string | { text: string; tone?: Tone; code?: boolean; href?: string; note?: string; demo?: string };
export interface Row {
  cells: Cell[];
  // What a filter matches the row by.
  keys?: Record<string, string>;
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
}
export type Block =
  | { kind: 'facts'; rows: [string, Cell | Cell[]][] }
  | { kind: 'table'; caption: string; head: string[]; rows: Row[]; num?: number[] }
  | { kind: 'code'; text: string; label: string; tabs?: { text: string; href: string; current?: boolean }[]; copy?: { action: string; done: string; failed: string; said?: string } }
  | { kind: 'notice'; title?: string; text: string; alert?: boolean; action?: Link; lang?: Locale }
  | { kind: 'filter'; label: string; fields: Field[]; said: string; clear: Link; none: { title: string; text: string; action: Link }; cols?: 'three' | 'four' }
  | { kind: 'form'; fields: Field[]; action: string; submit: string; note?: string }
  | { kind: 'acts'; links: Link[] }
  | { kind: 'text'; text: string; sim?: boolean }
  | { kind: 'history'; items: { time: string; who: string; what: string }[] }
  | { kind: 'toc'; summary: string; open?: boolean; links: Link[] }
  | { kind: 'axes'; items: [string, Cell][] }
  | { kind: 'busy'; text: string; rows: number };
export interface Section {
  id: string;
  title: string;
  lead?: string;
  blocks: Block[];
}
export interface PageSpec {
  title: string;
  lead: string;
  acts?: Link[];
  // Under the actions of the head: a notice, the version and status of a text.
  more?: Block[];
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
