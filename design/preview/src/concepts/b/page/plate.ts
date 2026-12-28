// The plate: every fact about one connection is a bar of fine lines, ruled once for the owner and once for the site.
// The spacing of a ruling is computed from the value it stands for, so two rulings of the same value fall side by side,
// and two rulings of different values drift in and out of step: the bar ripples.
import { INSTANCES, SITES, agent, type Right } from '../../shared/fixture';

function fnv(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

// shortcut: four whole-pixel spacings keep every line crisp, so two different values can share one and read as the same; upgrade to finer spacings drawn on a canvas before the plate shows live data.
const spacing = (value: string) => 5 + (fnv(value) % 4);

// both: the same value on both sides. swap: each side has its own. owner: the site gets nothing. asked: the site asked and the owner did not grant.
export type Held = 'both' | 'swap' | 'owner' | 'asked';
export interface Bar {
  id: string;
  held: Held;
  // Spacing of the owner's ruling and of the site's, in pixels.
  mine?: number;
  theirs?: number;
  right?: Right;
}
export interface Row {
  id: 'agent' | 'id' | 'instances' | 'rights';
  size: 's' | 'm' | 'l';
  bars: Bar[];
}

const { forum } = SITES;
function bar(id: string, mine?: string, theirs?: string, right?: Right): Bar {
  const held: Held = mine && theirs ? (mine === theirs ? 'both' : 'swap') : mine ? 'owner' : 'asked';
  return { id, held, mine: mine ? spacing(mine) : undefined, theirs: theirs ? spacing(theirs) : undefined, right };
}

export const rows: Row[] = [
  { id: 'agent', size: 's', bars: [bar('agent', agent.name, agent.name)] },
  { id: 'id', size: 'l', bars: [bar('id', agent.id, forum.link)] },
  { id: 'instances', size: 's', bars: [bar('instances', INSTANCES.map((instance) => instance.id).join(' '))] },
  { id: 'rights', size: 'm', bars: forum.requested.map((right) => bar(right, forum.granted.includes(right) ? right : undefined, right, right)) },
];
