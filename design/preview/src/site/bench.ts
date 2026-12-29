// A synthetic benchmark series for the layout of the report. Nothing here was measured on the reference stand: the figures
// are computed from the constants below, and every page and file that shows them says they are a demonstration.
export const PROFILES = ['F1', 'F3'] as const;
export const MODES = ['warm', 'cold'] as const;
export const CONTROLS = ['equivalent', 'separate'] as const;
export const PAIRS = 300;
const BASE = { p50: 41, p95: 88, p99: 190 };
const SIDE = { ours: 1, equivalent: 1.3, separate: 2.4 };
const SCALE = { F1: 1, F3: 1.4, warm: 1, cold: 1.6 };
export interface Series {
  profile: (typeof PROFILES)[number];
  mode: (typeof MODES)[number];
  control: (typeof CONTROLS)[number];
  side: 'ours' | 'control';
  p50: number;
  p95: number;
  p99: number;
  pairs: number;
}
export const SERIES: Series[] = PROFILES.flatMap((profile) =>
  MODES.flatMap((mode) =>
    CONTROLS.flatMap((control) =>
      (['ours', 'control'] as const).map((side) => {
        const k = SCALE[profile] * SCALE[mode] * (side === 'ours' ? SIDE.ours : SIDE[control]);
        return { profile, mode, control, side, p50: Math.round(BASE.p50 * k), p95: Math.round(BASE.p95 * k), p99: Math.round(BASE.p99 * k), pairs: PAIRS };
      }),
    ),
  ),
);
export const NOTE = 'Demonstration data computed for the layout of the report. Not a measurement and not a published result.';
export const csv = () => [`# ${NOTE}`, 'profile,mode,control,side,p50_ms,p95_ms,p99_ms,pairs', ...SERIES.map((s) => [s.profile, s.mode, s.control, s.side, s.p50, s.p95, s.p99, s.pairs].join(','))].join('\n') + '\n';
export const json = () => `${JSON.stringify({ note: NOTE, unit: 'ms', series: SERIES }, null, 2)}\n`;
