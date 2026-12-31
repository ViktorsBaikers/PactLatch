// The seven standard states of a work screen, derived from the state the screen is normally in, so that each says the same thing everywhere.
import type { Locale } from '../system/shared/fixture';
import type { Block, Link } from '../site/spec';
import { standard as words, trace } from './copy/common';
import type { AppSpec, Entry, Say, Standard } from './spec';
import { ORG_NAV, PLATFORM_NAV, type Resolved, type Wire } from './wire';

const fill = (text: string, tokens: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, key) => tokens[key]);

type Shape = NonNullable<Extract<Block, { kind: 'busy' }>['shape']>;
// The room a block takes while it loads: a figure, records, rows of a table, fields of a form, or a couple of lines.
function shape(blocks: Block[]): Shape {
  const cap = (n: number) => Math.max(1, Math.min(n, 6));
  return blocks.slice(0, 5).map((block): Shape[number] => {
    if (block.kind === 'facts') return ['facts', cap(block.rows.length)];
    if (block.kind === 'table') return ['table', cap(block.rows.length + 1)];
    if (block.kind === 'form') return ['form', cap(block.fields.length)];
    if (block.kind === 'history' || block.kind === 'notes' || block.kind === 'rights' || block.kind === 'parts') return ['facts', cap(block.items.length)];
    if (block.kind === 'pairs') return ['facts', cap(Math.max(...block.sides.map((side) => side.rows.length)))];
    if (block.kind === 'choices') return ['form', cap(block.items.length)];
    if (block.kind === 'levels' || block.kind === 'sites' || block.kind === 'passport' || block.kind === 'terms' || block.kind === 'device') return ['figure', 3];
    return ['lines', 2];
  });
}

// from: the wire of the base state, which knows the actions its blocks drew themselves.
export function standard(kind: Standard, base: AppSpec, links: Resolved, entry: Entry, locale: Locale, w: Wire, from: Wire): AppSpec {
  const t = words(locale);
  const at = { en: 0, ru: 1, lv: 2 }[locale];
  if (!entry.noun || !entry.part) throw new Error(`${w.pair}: the screen names neither what loads nor its part`);
  // The part stands inside a sentence: its article is written small.
  const tokens = { noun: entry.noun[at], part: entry.part[at].replace(/^The /, 'the ') };
  const says = entry.says?.[kind as keyof NonNullable<Entry['says']>]?.[at];
  // A state that keeps the body of the base state keeps the actions that body drew.
  const keeps = kind === 'partial' || kind === 'stale' || kind === 'offline' || kind === 'reopen';
  // The inventory may give a standard state actions of its own. retry, refresh and back get their usual words; any other is an action of the base state and keeps its words there.
  const acts: Record<string, Say> = {};
  for (const step of w.steps) {
    const id = step.action;
    if (!id) continue;
    const own = base.acts?.[id];
    if (t.acts[id]) acts[id] = t.acts[id];
    else if (own) acts[id] = typeof own === 'string' ? own : kind === 'reopen' ? own : { text: own.text, kind: own.kind, off: own.off };
    else if (keeps && from.used.has(id)) w.to(id);
    else throw new Error(`${w.pair}: no words for the action "${id}": it is neither a standard one nor an action of the base state "${entry.base}"`);
  }
  const own = Object.keys(acts).length > 0;
  const head = { title: base.title, crumb: base.crumb, frame: base.frame };
  const unread = entry.plain ? { ...head, title: entry.plain[at], crumb: entry.plain[at] } : head;
  // The way out of a message stands in the message: the first action the inventory gives the state, or the retry of the base state.
  const first = Object.keys(acts)[0];
  const label = (id: string) => (typeof acts[id] === 'string' ? acts[id] : acts[id].text);
  const out = (text: string): Link => (first ? w.link(first, label(first), 'quiet') : { text, href: w.state(entry.base), kind: 'quiet' });
  const rest = Object.fromEntries(Object.entries(acts).filter(([id]) => id !== first));
  // The way out is a button with a full target, never a bare text link.
  const said = (title: string, text: string, alert: boolean, action: string): Block => ({ kind: 'notice', alert, title, text, action: out(action), button: true });
  // What cannot be acted on stays readable: a form keeps its fields and loses its submit, a decision is left out.
  const held = (off: string): Block[] => base.blocks.filter((block) => block.kind !== 'choices').map((block) => (block.kind === 'form' ? { ...block, off } : block));
  // The actions of the page that wait stay in sight, unavailable, with the reason said once. Links that only lead on are left to the refreshed page.
  const drawn = new Set(Object.keys(acts).map(label));
  const waiting = [...links.acts, ...links.choices.map((choice) => choice.link)].filter((link) => link.kind !== 'plain' && !drawn.has(link.text)).map((link) => ({ ...link, focus: undefined }));
  const wait = (off: string): Block[] => (waiting.length ? [{ kind: 'acts', links: waiting, off }] : []);
  const part = tokens.part[0].toUpperCase() + tokens.part.slice(1);
  if (kind === 'loading') return { ...unread, blocks: [{ kind: 'busy', text: fill(t.loading, tokens), rows: 5, shape: [...(base.marks?.length ? [['lines', 2] as Shape[number]] : []), ...shape(base.blocks)] }], acts };
  if (kind === 'partial') {
    // The part that did not load is marked where it stands: its cells say so, its block gives way to the message. Nothing of it is drawn as current.
    let marked = 0;
    const mark = (value: unknown): unknown => {
      if (Array.isArray(value)) return value.map(mark);
      if (!value || typeof value !== 'object') return value;
      const each = value as Record<string, unknown>;
      if (each.part === true) {
        marked += 1;
        return 'kind' in each ? { kind: 'notice', alert: true, title: part, text: t.partial.missing } : { text: t.partial.missing, tone: 'open' };
      }
      return Object.fromEntries(Object.entries(each).map(([key, inner]) => [key, mark(inner)]));
    };
    const spec: AppSpec = {
      ...head,
      lead: base.lead,
      marks: mark(base.marks) as AppSpec['marks'],
      bare: base.bare,
      actsAt: base.actsAt,
      top: [said(t.partial.title, fill(t.partial.text, tokens), true, t.acts['retry-part'])],
      // An action the inventory does not leave to a partial page stays in its place and says why it waits.
      blocks: [...(mark(base.blocks) as Block[]), ...wait(t.partial.off)],
      acts: rest,
    };
    if (!marked) throw new Error(`${w.pair}: the base state "${entry.base}" marks no cell and no block with part: true, so the page cannot show what did not load`);
    return spec;
  }
  if (kind === 'stale') {
    const acted = base.blocks.some((block) => block.kind === 'form' || block.kind === 'choices') || links.acts.length + links.choices.length > 0;
    return { ...head, lead: base.lead, marks: base.marks, bare: base.bare, top: [said(t.stale.title, says ?? (acted ? t.stale.text : t.stale.read), true, t.acts.refresh)], blocks: [...held(t.stale.off), ...wait(t.stale.off)], acts: rest };
  }
  if (kind === 'forbidden') {
    const where = entry.frame === 'host' ? 'host' : base.frame?.platform || (entry.nav && entry.nav in PLATFORM_NAV) ? 'platform' : base.frame?.org || Object.values(ORG_NAV).some((group) => entry.nav && entry.nav in group) ? 'org' : 'personal';
    // The address is given without the identifier in it: the page does not say whether the object exists.
    const address = entry.path ? entry.path.replace(/\/[^/?]*\d[^/?]*/g, '/…') : w.route.replace(/\{[^}]+\}/g, '…');
    return {
      title: t.forbidden.title,
      lead: says ?? t.forbidden.lead,
      // The service a person came from is a fact of the request this page does not confirm.
      frame: base.frame && { ...base.frame, party: undefined },
      blocks: [{ kind: 'facts', rows: [[t.forbidden.ask, t.forbidden.who[where]], [t.forbidden.address, { text: address, code: true }]] }],
      // The way out of a closed page is not the action of the page.
      acts: Object.fromEntries(Object.entries(acts).map(([id, say]): [string, Say] => [id, typeof say === 'string' ? { text: say, kind: 'quiet' } : say])),
      extra: own ? [] : [{ text: t.acts.back, href: w.home, kind: 'quiet' }],
    };
  }
  if (kind === 'error')
    return {
      ...unread,
      top: [{ kind: 'notice', alert: true, title: t.error.title, text: t.error.text }],
      blocks: [{ kind: 'facts', rows: [[t.error.asked, fill(t.error.load, tokens)], [t.error.reason, t.error.timeout], [t.error.trace, { text: trace(w.pair), code: true }], [t.error.changed, t.error.nothing]] }],
      // The way out is the one button of the page.
      acts,
      extra: own ? [] : [{ text: t.acts.retry, href: w.state(entry.base), kind: 'primary' }],
    };
  if (kind === 'offline') return { ...head, lead: base.lead, marks: base.marks, bare: base.bare, top: [said(t.offline.title, says ?? t.offline.text, false, t.acts.retry)], blocks: [...held(t.offline.off), ...wait(t.offline.off)], acts: rest };
  // Reopened: the same state with the same ways forward, which belong to the base state.
  return { ...head, lead: base.lead, marks: base.marks, bare: base.bare, actsAt: base.actsAt, top: [{ kind: 'notice', title: t.reopen.title, text: says ?? t.reopen.text }], blocks: base.blocks, acts, extra: own ? [] : [...links.acts, ...links.choices.map((choice) => choice.link)] };
}
