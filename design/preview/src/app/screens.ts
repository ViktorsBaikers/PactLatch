// Every work screen of D04, D09, D10 and D11: which builder draws it and inside which frame.
import { LOCALES, type Locale } from '../system/shared/fixture';
import { d04 } from './copy/d04';
import { d09 } from './copy/d09';
import { d10 } from './copy/d10';
import { d11 } from './copy/d11';
import { STANDARD, type AppSpec, type Entry, type Standard } from './spec';
import { standard } from './standard';
import { resolve, wire, type Resolved } from './wire';

export const APP: Record<string, Entry> = { ...d04, ...d09, ...d10, ...d11 };

// Where an action with no target of its own leads: the first page of the frame.
const HOME = { console: 'D04-HOME/default', gate: 'D04-SIGNIN/default', host: 'D11-EMBED/both' };

export function draw(screen: string, state: string, locale: Locale): { entry: Entry; spec: AppSpec; links: Resolved } {
  const entry = APP[screen];
  const w = wire(locale, screen, state, HOME[entry.frame]);
  const own = entry.build(state, locale, w);
  if (own) return { entry, spec: own, links: resolve(own, w) };
  if (!(STANDARD as readonly string[]).includes(state)) throw new Error(`${screen}/${state}: the builder has no such state`);
  const from = wire(locale, screen, entry.base, HOME[entry.frame]);
  const base = entry.build(entry.base, locale, from);
  if (!base) throw new Error(`${screen}: the builder does not draw its base state "${entry.base}"`);
  const spec = standard(state as Standard, base, resolve(base, from), entry, locale, w);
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
        draw(screen, state, locale);
      } catch (error) {
        errors.add(`${pair}: ${(error as Error).message}`);
      }
  }
  if (errors.size) throw new Error(`${errors.size} problems in the work screens:\n${[...errors].join('\n')}`);
}
