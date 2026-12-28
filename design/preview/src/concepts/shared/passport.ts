// The agent's passport as facts, each held by the owner, by the site, or by both. Every concept draws these same facts.
import { copy, say } from './copy';
import { INSTANCES, LIMITS, SITES, SITE_IDS, agent, money, owner, type Locale, type Right, type SiteId } from './fixture';
import type { Access, View } from './flow';

// ok: confirmed. open: not verified yet. off: no access.
export type Sign = 'ok' | 'open' | 'off';
export interface Line {
  text: string;
  code?: boolean;
  sign?: Sign;
  note?: string;
}
// both: the same on both sides. swap: each side has its own value. part: the site gets a part. owner: the site gets nothing.
export type Held = 'both' | 'swap' | 'part' | 'owner';
export type FactKey = 'agent' | 'id' | 'owner' | 'publisher' | 'version' | 'instances' | 'connections' | 'role' | 'rights' | 'status';
export interface Fact {
  key: FactKey;
  label: string;
  // The site's own name for the fact, where it differs.
  siteLabel?: string;
  held: Held;
  mine: Line[];
  theirs: Line[];
}

export const siteOf = (view: View): SiteId => (view === 'owner' ? 'forum' : view);
export const right = (id: Right, locale: Locale) => say(copy(locale).rights[id], { limit: money(LIMITS[id] ?? 0, locale) });

export function passport(locale: Locale, site: SiteId = 'forum', access: Access = 'on'): Fact[] {
  const c = copy(locale);
  const s = SITES[site];
  const status: Line = access === 'on' ? { text: c.states.active, sign: 'ok' } : access === 'paused' ? { text: c.states.paused, sign: 'open' } : { text: c.signs.none, sign: 'off' };
  const same = (key: FactKey, label: string, lines: Line[]): Fact => ({ key, label, held: 'both', mine: lines, theirs: lines });
  const confirmed: Line = { text: c.signs.owner, sign: 'ok' };
  return [
    same('agent', c.fields.agent, [{ text: agent.name }]),
    { key: 'id', label: c.fields.id, siteLabel: c.fields.link, held: 'swap', mine: [{ text: agent.id, code: true }], theirs: [{ text: s.link, code: true }] },
    { key: 'owner', label: c.fields.owner, held: 'part', mine: [{ text: owner }, confirmed], theirs: [confirmed] },
    same('publisher', c.fields.publisher, [{ text: agent.publisher, code: true }, { text: c.signs.publisher, sign: 'ok' }]),
    same('version', c.fields.version, [{ text: c.signs.version, sign: 'open' }]),
    { key: 'instances', label: c.fields.instances, held: 'owner', mine: INSTANCES.map((i) => ({ text: c.instances[i.id], note: c.states[i.state] })), theirs: [] },
    { key: 'connections', label: c.fields.connections, held: 'owner', mine: SITE_IDS.map((id) => ({ text: SITES[id].name, note: SITES[id].link })), theirs: [] },
    same('role', c.fields.role, [{ text: c.roles[site] }]),
    same('rights', c.fields.rights, access === 'revoked' || access === 'all' ? [] : s.granted.map((id) => ({ text: right(id, locale) }))),
    same('status', c.fields.status, [status]),
  ];
}

// The one short phrase that says how the two sides differ.
export function explain(locale: Locale, view: View): string {
  const c = copy(locale);
  return view === 'owner' ? c.explain.owner : say(c.explain.site, { site: SITES[view].name, link: SITES[view].link });
}
