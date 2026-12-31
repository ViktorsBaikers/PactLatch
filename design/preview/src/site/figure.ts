// The one object of a public page: what it can be made of, and the engraved band that is drawn from a name.
import type { Locale } from '../system/shared/fixture';
import type { Cell, Link, PageSpec } from './spec';

type Rows = [string, Cell | Cell[]][];
// A ring is lit when it is in force, solid when it holds, open when it is waited for, faint when the page is not about it.
export type Ring = 'on' | 'held' | 'asked' | 'none';
export type Figure =
  // A seal, one ring for each thing the page speaks of, from the rim inward. whole: the seal is the picture and takes the room.
  | { kind: 'rings'; seal: 'brand' | 'agent' | 'levels'; rings: Ring[]; whole?: boolean; said?: string; rows?: Rows }
  // A printed record of one thing, under the band drawn from its name. serial: a digest in groups; null: the file does not exist, so its place is left blank. mark: says that the record is a demonstration.
  | { kind: 'record'; name: string; code?: boolean; sub?: string; status?: Cell; lit?: Ring[]; serial?: string | null; serialName?: string; rows: Rows; link?: Link; mark?: string }
  // How far something was checked: each step has one ring more than the step before it.
  | { kind: 'ladder'; steps: [name: string, says: string][] }
  // A limit on an engraved rule, and the pairs that must be won in each series.
  | { kind: 'scale'; said: string; unit: string; max: number; marks: [name: string, at: number][]; won: { said: string; of: number; need: number; series: number }; rows: Rows }
  // Which need goes where, as a printed index.
  | { kind: 'index'; said: string; rows: Rows }
  // One call and the answers it can get.
  | { kind: 'call'; line: string; head: string; said: string; answers: [code: string, text: string][] };

// A page and its object. A page without one is an ordinary PageSpec.
// legend: a figure that explains the marks of a list, drawn as the last part of the page.
export type Drawn = PageSpec & { object?: Figure; legend?: { id: string; title: string; figure: Figure } };
export type Draw = (state: string, locale: Locale) => Drawn;

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}
// The band of a record: a wave computed from the name it stands for, repeated until it weaves. Another name draws another band.
export function weave(name: string): { d: string; shifts: number[] } {
  const h = hash(name);
  const waves = 15 + (h % 9);
  const swell = 2 + ((h >>> 4) % 4);
  const copies = 5 + ((h >>> 7) % 3);
  const length = 1000 / waves;
  let d = '';
  for (let x = -length; x <= 1000; x += 5) {
    const y = 20 + 15 * Math.sin((2 * Math.PI * x) / length) * (0.65 + 0.35 * Math.cos((2 * Math.PI * swell * x) / 1000));
    d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return { d, shifts: Array.from({ length: copies }, (_, n) => Number(((n * length) / copies).toFixed(2))) };
}
