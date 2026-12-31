// The simulator of the playground: four fictional scenarios and what PactLatch decides when something about them changes.
// Pure and local: it takes a scenario and a few switches and returns the decision. No request is made anywhere.
export const SCENARIOS = ['flight', 'hotel', 'order', 'publication'] as const;
export type Scenario = (typeof SCENARIOS)[number];
export interface Knobs {
  // The one term of the scenario that can move after approval: the fee, the cancellation, the visibility.
  change: boolean;
  // A required fact is not provided by the source.
  missing: boolean;
  // The order's stock is known to be zero.
  soldOut: boolean;
  // Identical copies of the request sent again.
  retries: number;
  ackLost: boolean;
  recovered: boolean;
}
export const START: Knobs = { change: false, missing: false, soldOut: false, retries: 0, ackLost: false, recovered: false };
// A value is an amount in minor units, a count, or the key of a phrase. null: the source did not provide it.
export type Value = { money: number } | { count: number } | { key: string } | null;
export interface Line {
  id: string;
  agreed: Value;
  observed: Value;
  changed: boolean;
}
export interface Outcome {
  state: 'committed' | 'review' | 'sold_out' | 'hold';
  verification: 'match' | 'mismatch' | 'unknown';
  // not_required: nothing was carried out, so there is no result to deliver.
  delivery: 'acknowledged' | 'pending' | 'not_required';
  effects: number;
  charged: number;
  // How many copies of the request got this same result.
  copies: number;
  reason: 'none' | 'terms_changed' | 'sold_out' | 'fact_missing';
  next: string[];
  lines: Line[];
}
const same = (a: Value, b: Value) => JSON.stringify(a) === JSON.stringify(b);
const line = (id: string, agreed: Value, observed: Value = agreed): Line => ({ id, agreed, observed, changed: !same(agreed, observed) });
const money = (minor: number): Value => ({ money: minor });
const key = (name: string): Value => ({ key: name });

function lines(scenario: Scenario, k: Knobs): { lines: Line[]; total: number } {
  if (scenario === 'flight') {
    const fee = k.change ? 4200 : 3500;
    return { total: 16400 + fee, lines: [line('fare', money(16400)), line('fee', money(3500), money(fee)), line('baggage', key('cabin8'), k.missing ? null : key('cabin8')), line('total', money(19900), money(16400 + fee))] };
  }
  if (scenario === 'hotel') return { total: 29900, lines: [line('room', money(29900)), line('cancellation', key('free'), k.missing ? null : key(k.change ? 'paid' : 'free')), line('total', money(29900))] };
  if (scenario === 'order') return { total: 3200, lines: [line('item', money(3200)), line('stock', { count: 3 }, k.missing ? null : { count: k.soldOut ? 0 : 3 }), line('total', money(3200))] };
  return { total: 0, lines: [line('text', key('draft')), line('visibility', key('members'), k.missing ? null : key(k.change ? 'public' : 'members'))] };
}

export function simulate(scenario: Scenario, k: Knobs): Outcome {
  const { lines: all, total } = lines(scenario, k);
  const none = { effects: 0, charged: 0, copies: 1, delivery: 'acknowledged' as const, lines: all };
  // A missing required fact wins over a known difference; the difference is still listed. A hold runs nothing: only the fact check is unknown.
  if (all.some((l) => l.observed === null)) return { ...none, delivery: 'not_required', state: 'hold', verification: 'unknown', reason: 'fact_missing', next: ['refresh_facts', 'cancel'] };
  if (scenario === 'order' && k.soldOut) return { ...none, state: 'sold_out', verification: 'mismatch', reason: 'sold_out', next: ['dismiss'] };
  if (all.some((l) => l.changed)) return { ...none, state: 'review', verification: 'mismatch', reason: 'terms_changed', next: ['request_new_offer', 'dismiss'] };
  const waiting = k.ackLost && !k.recovered;
  // Retries and a lost confirmation never add an effect: every copy gets the first result.
  return { state: 'committed', verification: 'match', delivery: waiting ? 'pending' : 'acknowledged', effects: 1, charged: total, copies: 1 + k.retries, reason: 'none', next: waiting ? ['recover_delivery'] : [], lines: all };
}

const raw = (v: Value) => (v === null ? null : 'money' in v ? String(v.money) : 'count' in v ? String(v.count) : v.key);
export const decision = (scenario: Scenario, o: Outcome) =>
  JSON.stringify(
    {
      simulation: true,
      operation_id: `demo.${scenario}.1`,
      state: o.state,
      verification: o.verification,
      delivery: o.delivery,
      effect: o.effects ? 'committed' : 'none',
      effect_count: o.effects,
      reason_code: o.reason,
      diff: o.lines.filter((l) => l.changed).map((l) => ({ path: `/${l.id}`, expected: raw(l.agreed), observed: raw(l.observed) })),
      next_actions: o.next,
    },
    null,
    2,
  );

// Every state of the playground that the inventory names, as a scenario and its switches.
export const PRESETS: Record<string, { scenario: Scenario; knobs: Partial<Knobs> }> = {
  flight: { scenario: 'flight', knobs: {} },
  'flight-fee-changed': { scenario: 'flight', knobs: { change: true } },
  hotel: { scenario: 'hotel', knobs: {} },
  'hotel-cancellation-removed': { scenario: 'hotel', knobs: { change: true } },
  order: { scenario: 'order', knobs: {} },
  'order-sold-out': { scenario: 'order', knobs: { soldOut: true } },
  publication: { scenario: 'publication', knobs: {} },
  'publication-visibility-changed': { scenario: 'publication', knobs: { change: true } },
  retries: { scenario: 'order', knobs: { retries: 3 } },
  'ack-lost': { scenario: 'order', knobs: { ackLost: true } },
  'ack-recovered': { scenario: 'order', knobs: { ackLost: true, recovered: true } },
  'missing-fact': { scenario: 'flight', knobs: { change: true, missing: true } },
};
