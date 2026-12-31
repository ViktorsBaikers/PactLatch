// Every work screen of D01 and D04 to D16: which builder draws it and inside which frame.
import { LOCALES, type Locale } from '../system/shared/fixture';
import { d01a } from './copy/d01a';
import { d01b } from './copy/d01b';
import { d04 } from './copy/d04';
import { d05a } from './copy/d05a';
import { d05b } from './copy/d05b';
import { d05c } from './copy/d05c';
import { d06a } from './copy/d06a';
import { d06b } from './copy/d06b';
import { d06c } from './copy/d06c';
import { d07embed } from './copy/d07embed';
import { d07ext } from './copy/d07ext';
import { d07agents, d07life } from './copy/d07life';
import { d07log, d07op } from './copy/d07op';
import { d07setup } from './copy/d07setup';
import { d08a } from './copy/d08a';
import { d08b } from './copy/d08b';
import { d09 } from './copy/d09';
import { d10 } from './copy/d10';
import { d11 } from './copy/d11';
import { d12 } from './copy/d12';
import { d13 } from './copy/d13';
import { d14 } from './copy/d14';
import { d15 } from './copy/d15';
import { d16 } from './copy/d16';
import { SHOP_PATH, shopPath } from './copy/hosts';
import { deal } from './copy/deal';
import { STANDARD, type AppSpec, type Entry, type Standard } from './spec';
import { standard } from './standard';
import { resolve, wire, type Resolved } from './wire';

export const APP: Record<string, Entry> = { ...d01a, ...d01b, ...d04, ...d05a, ...d05b, ...d05c, ...d06a, ...d06b, ...d06c, ...d07setup, ...d07agents, ...d07op, ...d07log, ...d07life, ...d07embed, ...d07ext, ...d08a, ...d08b, ...d09, ...d10, ...d11, ...d12, ...d13, ...d14, ...d15, ...d16 };

// States in which the outcome is not known. None of them may carry the word or the ring of a done one, in any channel.
const UNKNOWN = /\/(indeterminate|unknown|pending-verification|investigating|sent-unknown|revoked-after-send)$/;
// In a host and at the edge of an external service a signal is not a result: a callback, a return, a link that was opened.
const SIGNAL = /^D07-.*\/(signal|handoff|interrupted|returned|indeterminate|unknown)$|^D07-[A-Z]+-OP\/stale$|^D06-(OPERATION|RECONCILE)\/(indeterminate|pending-verification|investigating|stale|source-unavailable)$/;
function honest(pair: string, spec: AppSpec, locale: Locale) {
  if (!(/^D0[18]-/.test(pair) && UNKNOWN.test(pair)) && !SIGNAL.test(pair)) return;
  const d = deal(locale);
  const head = JSON.stringify([spec.title, spec.lead, spec.marks]);
  if (/"tone":"(held|lit)"/.test(head)) throw new Error(`${pair}: the outcome is not known, so the head carries no ring of a fact that holds`);
  const said = JSON.stringify([spec.title, spec.lead, spec.marks, spec.top, spec.blocks]);
  for (const done of [d.action.committed.text, d.check.match.text]) if (said.includes(`"${done}"`) || said.includes(`${done} (`)) throw new Error(`${pair}: the outcome is not known, yet the page says "${done}"`);
}

// Where an action with no target of its own leads: the first page of the frame.
const HOME = { console: 'D04-HOME/default', gate: 'D04-SIGNIN/default', host: 'D11-EMBED/both', channel: 'D08-LINK/continue' };

export function draw(screen: string, state: string, locale: Locale): { entry: Entry; spec: AppSpec; links: Resolved } {
  const entry = APP[screen];
  const w = wire(locale, screen, state, HOME[entry.frame]);
  const own = entry.build(state, locale, w);
  if (own && SHOP_PATH.includes(`${screen}/${state}`)) own.top = [...shopPath(locale, `${screen}/${state}`), ...(own.top ?? [])];
  if (own) return { entry, spec: own, links: resolve(own, w) };
  if (!(STANDARD as readonly string[]).includes(state)) throw new Error(`${screen}/${state}: the builder has no such state`);
  const from = wire(locale, screen, entry.base, HOME[entry.frame]);
  const base = entry.build(entry.base, locale, from);
  if (!base) throw new Error(`${screen}: the builder does not draw its base state "${entry.base}"`);
  const spec = standard(state as Standard, base, resolve(base, from), entry, locale, w, from);
  return { entry, spec, links: resolve(spec, w) };
}

// The build stops at the first page that throws. This draws every work-screen state first and reports all that cannot be drawn at once.
export function audit(pairs: string[]) {
  const errors = new Set<string>();
  for (const pair of pairs) {
    const [screen, state] = pair.split('/');
    if (!APP[screen]) continue;
    for (const locale of LOCALES)
      try {
        honest(pair, draw(screen, state, locale).spec, locale);
      } catch (error) {
        errors.add(`${pair}: ${(error as Error).message}`);
      }
  }
  if (errors.size) throw new Error(`${errors.size} problems in the work screens:\n${[...errors].join('\n')}`);
}
