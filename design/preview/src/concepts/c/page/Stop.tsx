// The mass stop and what each service answered. It moves the same latches as the hero.
import { copy } from '../../shared/copy';
import { SITES, SITE_IDS, type Locale } from '../../shared/fixture';
import { words } from '../words';
import { useLatches } from './latches';

export default function Stop({ locale }: { locale: Locale }) {
  const c = copy(locale);
  const w = words(locale);
  const { latches, stopAll, reset, allOff, moved } = useLatches();
  return (
    <figure className="stop__fig" data-slot="stop" data-kind="product" data-alt={w.stop}>
      <div className="stop__acts">
        <button type="button" className="btn" onClick={allOff ? reset : stopAll}>
          {allOff ? c.access.reset : c.access.all}
        </button>
        {moved && !allOff && (
          <button type="button" className="who__reset" onClick={reset}>
            {c.access.reset}
          </button>
        )}
        <span className="tag">{c.sim}</span>
      </div>
      <ul className="stop__rows">
        {SITE_IDS.map((id) => {
          const s = SITES[id];
          const latch = latches[id];
          return (
            <li key={id} data-latch={latch} data-wait={(latch === 'off' && s.revoked === 'waiting') || undefined}>
              <span className="stop__name">{s.name}</span>
              <span className="stop__link code">{s.link}</span>
              <span className="stop__state">
                <span className="tag" data-sign={latch === 'on' ? 'ok' : latch === 'paused' ? 'open' : 'off'}>
                  {latch === 'on' ? c.states.active : latch === 'paused' ? c.states.paused : c.signs.none}
                </span>
                {latch === 'off' && <span className="note">{s.revoked === 'confirmed' ? c.access.confirmedAt : c.states.waiting}</span>}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="stop__done" aria-live="polite">
        {allOff ? c.access.done : ''}
      </p>
    </figure>
  );
}
