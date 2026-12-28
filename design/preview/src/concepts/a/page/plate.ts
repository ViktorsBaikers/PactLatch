// The nameplate: five woven ribbons run through the letters of the agent's name, one for each name it goes by.
// A ribbon's weave is computed from the name it stands for, so another agent or another local link engraves another plate.
import { SITES, SITE_IDS, agent, type SiteId } from '../../shared/fixture';

function fnv(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

// The view box of the plate. The name sits on BASE and is spread to WIDTH.
export const WIDTH = 1200;
export const HEIGHT = 350;
export const BASE = 338;

export interface Ribbon {
  id: string;
  site?: SiteId;
  d: string;
  // One wave, repeated at these offsets, weaves the ribbon.
  shifts: number[];
  // Length of one wave: the ribbon runs this far and is back where it began.
  wave: number;
  // Seconds for that run.
  pace: number;
}

function ribbon(id: string, name: string, middle: number, depth: number, site?: SiteId): Ribbon {
  const h = fnv(name);
  const wave = 36 + (h % 25);
  const copies = 6 + ((h >>> 6) % 3);
  const lean = (((h >>> 9) % 360) * Math.PI) / 180;
  let d = '';
  // Drawn two waves past each edge, so the run never shows an end.
  for (let x = -wave; x <= WIDTH + 2 * wave; x += 3) {
    const t = (2 * Math.PI * x) / wave;
    const y = middle + depth * (0.8 * Math.sin(t) + 0.2 * Math.sin(2 * t + lean));
    d += `${d ? 'L' : 'M'}${x} ${y.toFixed(1)}`;
  }
  const shifts = Array.from({ length: copies }, (_, j) => Number(((wave * j) / copies).toFixed(2)));
  return { id, site, d, shifts, wave, pace: 18 + (h % 5) * 4 };
}

// From the top of the letters down: the global identifier, one ribbon per service's local link, the agent's own name.
export const ribbons: Ribbon[] = [
  ribbon('id', agent.id, 40, 27),
  ...SITE_IDS.map((site, n) => ribbon(site, SITES[site].link, 106 + n * 66, 27, site)),
  ribbon('name', agent.name, 304, 27),
];
