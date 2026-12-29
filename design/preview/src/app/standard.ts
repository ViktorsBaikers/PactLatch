// The seven standard states of a work screen, derived from the state the screen is normally in, so that each says the same thing everywhere.
import type { Locale } from '../system/shared/fixture';
import type { Block, Link } from '../site/spec';
import { TRACE, standard as words } from './copy/common';
import type { AppSpec, Entry, Standard } from './spec';
import type { Resolved, Wire } from './wire';

const fill = (text: string, tokens: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, key) => tokens[key]);

// base: the screen in its base state. links: the actions of that base state, already resolved.
export function standard(kind: Standard, base: AppSpec, links: Resolved, entry: Entry, locale: Locale, w: Wire): AppSpec {
  const t = words(locale);
  const at = { en: 0, ru: 1, lv: 2 }[locale];
  if (!entry.noun || !entry.part) throw new Error(`${w.pair}: the screen names neither what loads nor its part`);
  const tokens = { noun: entry.noun[at], part: entry.part[at] };
  // The inventory may give a standard state actions of its own (retry, refresh, back): they get their usual words.
  const acts = Object.fromEntries(
    w.steps.filter((step) => step.action).map((step) => {
      if (!t.acts[step.action!]) throw new Error(`${w.pair}: no standard words for the action "${step.action}"`);
      return [step.action!, t.acts[step.action!]];
    }),
  );
  const own = Object.keys(acts).length > 0;
  const head = { title: base.title, crumb: base.crumb, frame: base.frame };
  // The way out of a message stands in the message: the first action the inventory gives the state, or the retry of the base state.
  const first = w.steps.find((step) => step.action)?.action;
  const out = (text: string): Link => (first ? w.link(first, t.acts[first], 'quiet') : { text, href: w.state(entry.base), kind: 'quiet' });
  const rest = Object.fromEntries(Object.entries(acts).filter(([id]) => id !== first));
  const said = (title: string, text: string, alert: boolean, action: string): Block => ({ kind: 'notice', alert, title, text, action: out(action) });
  // What cannot be acted on stays readable: a form keeps its fields and loses its submit, a decision is left out.
  const held = (off: string): Block[] => base.blocks.filter((block) => block.kind !== 'choices').map((block) => (block.kind === 'form' ? { ...block, off } : block));
  const part = tokens.part[0].toUpperCase() + tokens.part.slice(1);
  if (kind === 'loading') return { ...head, blocks: [{ kind: 'busy', text: fill(t.loading, tokens), rows: 5 }], acts };
  if (kind === 'partial')
    return {
      ...head,
      lead: base.lead,
      marks: base.marks,
      bare: base.bare,
      top: [said(t.partial.title, fill(t.partial.text, tokens), true, t.acts['retry-part'])],
      blocks: [...base.blocks, { kind: 'facts', rows: [[part, { text: t.partial.missing, tone: 'alert' }]] }],
      acts: rest,
    };
  if (kind === 'stale') return { ...head, lead: base.lead, marks: base.marks, bare: base.bare, top: [said(t.stale.title, t.stale.text, true, t.acts.refresh)], blocks: held(t.stale.off), acts: rest };
  if (kind === 'forbidden')
    return { title: t.forbidden.title, lead: t.forbidden.lead, frame: base.frame, blocks: [{ kind: 'facts', rows: [[t.forbidden.address, { text: entry.path ?? w.path, code: true }]] }], acts, extra: own ? [] : [{ text: t.acts.back, href: w.home, kind: 'quiet' }] };
  if (kind === 'error')
    return {
      ...head,
      top: [said(t.error.title, t.error.text, true, t.acts.retry)],
      blocks: [{ kind: 'facts', rows: [[t.error.asked, fill(t.loading, tokens)], [t.error.reason, t.error.timeout], [t.error.trace, { text: TRACE, code: true }], [t.error.changed, t.error.nothing]] }],
      acts: rest,
    };
  if (kind === 'offline') return { ...head, lead: base.lead, marks: base.marks, bare: base.bare, top: [said(t.offline.title, t.offline.text, false, t.acts.retry)], blocks: held(t.offline.off), acts: rest };
  // Reopened: the same state with the same ways forward, which belong to the base state.
  return { ...head, lead: base.lead, marks: base.marks, bare: base.bare, top: [{ kind: 'notice', title: t.reopen.title, text: t.reopen.text }], blocks: base.blocks, acts, extra: own ? [] : [...links.acts, ...links.choices.map((choice) => choice.link)] };
}
