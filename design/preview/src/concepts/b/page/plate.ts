// The plate: one fine ruling is the agent. Each service looks at it through a grille of its own, and where the two
// cross a figure appears that belongs to that pair alone. A grille's spacing and tilt are computed from the service's
// local link, so another link gives another figure.
import { SITES, SITE_IDS, agent, type SiteId } from '../../shared/fixture';

function fnv(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

// Width of every line, in pixels. The plate is never scaled, so the ruling stays on whole pixels.
export const LINE = 2;
// Lines in one tile: a spacing in fifths of a pixel then still makes a tile of whole pixels.
const LINES = 5;

function tile(spacing: number) {
  return { tile: Math.round(spacing * LINES), lines: Array.from({ length: LINES }, (_, j) => Number((j * spacing).toFixed(1))) };
}

const SPACING = 4 + (fnv(agent.id) % 3);
export const ruling = tile(SPACING);

export interface Grille {
  site: SiteId;
  link: string;
  // Degrees the grille is turned against the ruling.
  tilt: number;
  // The grille runs this far sideways and is back where it began.
  step: number;
  tile: number;
  lines: number[];
}

// shortcut: ten tilts and five spacings, so two links can draw the same figure; upgrade to finer steps before the plate shows live data.
export const grilles: Grille[] = SITE_IDS.map((site) => {
  const { link } = SITES[site];
  const h = fnv(link);
  const tilt = (3 + ((h >>> 13) % 10)) * ((h >>> 20) & 1 ? 1 : -1);
  const spacing = SPACING + (((h >>> 5) % 5) - 2) / LINES;
  return { site, link, tilt, step: Number((spacing / Math.cos((tilt * Math.PI) / 180)).toFixed(3)), ...tile(spacing) };
});
