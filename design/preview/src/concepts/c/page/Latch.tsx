// The latch on the line. It pauses and resumes one service's access; an ended connection keeps it lifted for good.
import { copy, say } from '../../shared/copy';
import { SITES, type Locale, type SiteId } from '../../shared/fixture';
import type { Latch } from '../../shared/latches';
import { words } from '../words';

// A stop the service has not confirmed yet is its own state: asked for, not done.
export const shown = (latch: Latch, id: SiteId) => (latch === 'off' && SITES[id].revoked === 'waiting' ? 'wait' : latch);

export default function LatchSwitch({ id, latch, locale, foreign = false, onMove }: { id: SiteId; latch: Latch; locale: Locale; foreign?: boolean; onMove: (next: Latch) => void }) {
  const c = copy(locale);
  const state = shown(latch, id);
  const ended = latch === 'off';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={latch === 'on'}
      // An ended connection cannot be latched again, yet the switch keeps the keyboard focus.
      aria-disabled={ended || undefined}
      disabled={foreign}
      className="latch"
      data-state={state}
      data-foreign={foreign || undefined}
      title={ended || foreign ? undefined : latch === 'on' ? c.access.pause : c.access.resume}
      onClick={() => !ended && onMove(latch === 'on' ? 'paused' : 'on')}
    >
      <span className="latch__bolt" aria-hidden="true" />
      <span>
        <span className="visually-hidden">{say(c.access.of, { site: SITES[id].name })}: </span>
        {{ on: c.access.on, paused: c.states.paused, off: c.access.off, wait: words(locale).unconfirmed }[state]}
      </span>
    </button>
  );
}
