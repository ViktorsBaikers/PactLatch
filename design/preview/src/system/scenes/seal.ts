// The seal: woven rings, one for each name the agent goes by. A ring's weave is computed from the name it stands for,
// so another agent or another local link draws another seal.
import { copy } from '../shared/copy';
import { SITES, SITE_IDS, TERMS, agent, type SiteId, type Term, type TermId } from '../shared/fixture';

function fnv(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

export interface Band {
  id: string;
  site?: SiteId;
  term?: TermId;
  // Set on the two rings of a term that changed: what was agreed, and what is asked now.
  rev?: 'was' | 'now';
  d: string;
  // One wave, repeated at these angles, weaves the band.
  turns: number[];
  outer: number;
  inner: number;
  // Seconds for one full turn.
  pace: number;
}

// swell: how much the weave breathes around the ring. The core is small, so it weaves evenly.
function band(id: string, name: string, radius: number, depth: number, site?: SiteId, swell = 0.3): Band {
  const h = fnv(name);
  const lobes = Math.round(radius / 13) + (h % 7);
  const waves = 3 + ((h >>> 3) % 4);
  const copies = 6 + ((h >>> 6) % 3);
  const shift = (((h >>> 9) % 360) * Math.PI) / 180;
  const steps = lobes * 20;
  let d = '';
  for (let i = 0; i < steps; i += 1) {
    const t = (2 * Math.PI * i) / steps;
    const r = radius + depth * Math.sin(lobes * t) * (1 - swell + swell * Math.cos(waves * t + shift));
    d += `${i ? 'L' : 'M'}${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}`;
  }
  const turns = Array.from({ length: copies }, (_, j) => Number(((360 * j) / (lobes * copies)).toFixed(3)));
  return { id, site, d: `${d}Z`, turns, outer: radius + depth + 5, inner: radius - depth - 5, pace: 240 + (h % 5) * 40 };
}

// The seal of the project, drawn from its own name: the rim from the whole name, a ring from each of its two words, the latch lit.
export const brandBands: Band[] = [band('name', 'PactLatch', 452, 30), band('pact', 'Pact', 352, 26), { ...band('latch', 'Latch', 262, 26), rev: 'now' }, band('heart', 'pactlatch', 120, 60, undefined, 0)];

// From the rim inward: the global identifier, one ring per service's local link, the agent itself at the core. The view box is 1000 wide.
export const bands: Band[] = [
  band('id', agent.id, 452, 30),
  ...SITE_IDS.map((site, n) => band(site, SITES[site].link, 372 - n * 66, 24, site)),
  band('core', agent.name, 106, 68, undefined, 0),
];

// What a service can take from PactLatch, as rings: the observe mode at the rim, then L4 to L2, and L1 at the core, since every other one stands on it.
export const LEVELS = ['observe', 'l4', 'l3', 'l2', 'l1'] as const;
export type Level = (typeof LEVELS)[number];
const LEVEL_NAMES: Record<Level, string> = { observe: 'observe', l4: 'L4 Verification', l3: 'L3 Actions', l2: 'L2 Access', l1: 'L1 Identity' };
export const levelBands: Band[] = LEVELS.map((id, n) => (id === 'l1' ? band(id, LEVEL_NAMES[id], 106, 68, undefined, 0) : band(id, LEVEL_NAMES[id], 452 - n * 78, n ? 26 : 22)));

// The flight's terms as a second seal: one ring per term, the total nearest the centre, which is left open for the amount.
// A ring is drawn from the term's value, so a term that changed after approval draws two rings that do not match.
const said = copy('en').termValues;
const valueOf = (term: Term, minor?: number) => `${term.id}:${minor ?? said[term.id as keyof typeof said]}`;
export const termBands: Band[] = TERMS.flatMap((term, n) => {
  const ring = (rev: 'was' | 'now', minor?: number): Band => ({ ...band(`${term.id}-${rev}`, valueOf(term, minor), 456 - n * 40, 15), term: term.id, rev: term.changed ? rev : undefined });
  return term.changed ? [ring('was', term.agreed), ring('now', term.now)] : [ring('now', term.now)];
});
