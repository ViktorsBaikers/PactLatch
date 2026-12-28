// The owner's stop control: a count of connections that are on, and one line for each service with its own pause and revoke.
import { copy, say } from '../../shared/copy';
import { SITES, SITE_IDS, owner, type Locale, type SiteId } from '../../shared/fixture';
import type { View } from '../../shared/flow';
import { useLatches } from '../../shared/latches';
import { right } from '../../shared/passport';
import { words } from '../words';
import { Reading } from './Split';

export function Connections({ locale, view = 'owner', full = false }: { locale: Locale; view?: View; full?: boolean }) {
  const c = copy(locale);
  const w = words(locale);
  const { latches, set, stopAll, reset, allOff, moved } = useLatches();
  const mine = view === 'owner';
  // A stopped service that is offline has not confirmed yet: it keeps its link until it does.
  const pending = (id: SiteId) => latches[id] === 'off' && SITES[id].revoked === 'waiting';
  const off = SITE_IDS.filter((id) => latches[id] === 'off');
  // aria-disabled keeps keyboard focus on a button that has just done its work.
  const act = (label: string, run: () => void, disabled: boolean, of?: string, tone = '') => (
    <button type="button" className={`btn ${tone}`} aria-disabled={disabled} aria-label={of && `${label}: ${of}`} onClick={disabled ? undefined : run}>
      {label}
    </button>
  );
  const said = allOff
    ? [c.access.done]
    : SITE_IDS.flatMap((id) => (latches[id] === 'paused' ? [say(c.access.paused, { site: SITES[id].name, link: SITES[id].link })] : latches[id] === 'off' && !pending(id) ? [say(c.access.revoked, { link: SITES[id].link })] : []));
  const message = !mine ? say(w.ownerOnly, { owner }) : said.length ? said.join(' ') : full ? c.access.lead : '';
  return (
    <figure className="pair" data-side={mine ? 'owner' : 'site'} data-slot="access" data-kind="product" data-alt={c.access.title}>
      <figcaption className="pair__top">
        <span className="pair__title">{mine ? c.access.title : c.ownOnly}</span>
      </figcaption>
      <div className={mine ? 'stop' : undefined}>
        {mine && (
          <div className="stop__count">
            <Reading of="owner" who={owner} value={String(SITE_IDS.length - off.length)} what={c.access.on} />
            {off.length > 0 && <Reading of="site" who={c.fields.connections} value={`${off.filter((id) => !pending(id)).length}/${off.length}`} what={w.stops} />}
            <p className="pair__acts">
              {act(c.access.all, stopAll, allOff, undefined, 'btn--stop')}
              {act(c.access.reset, reset, !moved)}
            </p>
          </div>
        )}
        <ul className="svcs">
          {SITE_IDS.filter((id) => mine || id === view).map((id) => {
            const s = SITES[id];
            const latch = latches[id];
            const gone = latch === 'off' && !pending(id);
            return (
              <li key={id} className="svc">
                <span className="svc__name">{s.name}</span>
                <span className={gone ? 'measured gone' : 'measured'}>{s.link}</span>
                {full && <span>{c.roles[id]}</span>}
                {full && latch !== 'off' && <span className="note">{s.granted.map((r) => right(r, locale)).join(', ')}</span>}
                {pending(id) ? (
                  <span className="chip" data-sign="open">
                    {c.states.waiting}
                  </span>
                ) : latch === 'off' ? (
                  <span className="chip" data-sign="off">
                    {c.signs.none}
                  </span>
                ) : latch === 'paused' ? (
                  <span className="chip" data-sign="open">
                    {c.states.paused}
                  </span>
                ) : (
                  <span className="chip" data-sign="ok">
                    {c.states.active}
                  </span>
                )}
                {gone && <span className="note">{c.access.confirmedAt}</span>}
                {mine && (
                  <span className="cell__acts">
                    {act(latch === 'paused' ? c.access.resume : c.access.pause, () => set(id, latch === 'paused' ? 'on' : 'paused'), latch === 'off', s.name)}
                    {act(c.access.revoke, () => set(id, 'off'), latch === 'off', s.name)}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <div className="pair__foot">
        <p className="pair__say" aria-live="polite">
          {message}
        </p>
      </div>
    </figure>
  );
}

export default function Access({ locale }: { locale: Locale }) {
  return <Connections locale={locale} />;
}
