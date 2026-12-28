// One latch a service, held outside the islands so the hero's latches and the mass stop on one page never disagree.
import { useEffect, useSyncExternalStore } from 'react';
import { SITE_IDS, type SiteId } from '../../shared/fixture';
import { useAccess, type Access } from '../../shared/flow';

export type Latch = 'on' | 'paused' | 'off';
type Latches = Record<SiteId, Latch>;
const every = (latch: Latch): Latches => ({ forum: latch, hotel: latch, shop: latch });
const START = every('on');
// ?access= names the forum's connection (paused, revoked) or the mass stop (all), as in the other concepts.
const ASKED: Record<Access, Latches> = { on: START, paused: { ...START, forum: 'paused' }, revoked: { ...START, forum: 'off' }, all: every('off') };

let state = START;
const told = new Set<() => void>();
function put(next: Latches) {
  state = next;
  told.forEach((tell) => tell());
}
function subscribe(tell: () => void) {
  told.add(tell);
  return () => {
    told.delete(tell);
  };
}

export const accessOf = (latch: Latch): Access => (latch === 'off' ? 'revoked' : latch);

export function useLatches() {
  const latches = useSyncExternalStore(
    subscribe,
    () => state,
    () => START,
  );
  const { value: asked } = useAccess();
  useEffect(() => {
    if (asked !== 'on') put(ASKED[asked]);
  }, [asked]);
  return {
    latches,
    set: (id: SiteId, latch: Latch) => put({ ...state, [id]: latch }),
    stopAll: () => put(every('off')),
    reset: () => put(START),
    allOff: SITE_IDS.every((id) => latches[id] === 'off'),
    moved: SITE_IDS.some((id) => latches[id] !== 'on'),
  };
}
