// The mass stop and what each service answered. It moves the same latches as the hero.
import { copy } from '../../shared/copy';
import { SITES, SITE_IDS, type Locale } from '../../shared/fixture';
import { words } from '../words';
import LatchSwitch, { shown } from './Latch';
import { useLatches } from '../../shared/latches';

export default function Stop({ locale }: { locale: Locale }) {
  const c = copy(locale);
  const w = words(locale);
  const { latches, set, stopAll, reset, allOff, moved } = useLatches();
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
          const state = shown(latch, id);
          return (
            <li key={id} data-latch={latch} data-wait={state === 'wait' || undefined}>
              <LatchSwitch id={id} latch={latch} locale={locale} onMove={(next) => set(id, next)} />
              <span className="stop__who">
                <span className="stop__name">{s.name}</span>
                {latch === 'off' && <span className="note">{state === 'off' ? c.access.confirmedAt : c.states.waiting}</span>}
              </span>
              <span className="stop__link code">{s.link}</span>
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
