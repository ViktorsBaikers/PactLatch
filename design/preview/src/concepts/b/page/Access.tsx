// The owner's stop control over the three connections. A row forks only where a service has not confirmed what the owner asked.
import { copy, say } from '../../shared/copy';
import { SITES, SITE_IDS, owner, type Locale, type SiteId } from '../../shared/fixture';
import { useAccess, type Access as State, type View } from '../../shared/flow';
import { right } from '../../shared/passport';
import { words } from '../words';
import { Reading, Split, type Row } from './Split';

export function Connections({ locale, access, go, view = 'owner', full = false }: { locale: Locale; access: State; go: (next: State) => void; view?: View; full?: boolean }) {
  const c = copy(locale);
  const w = words(locale);
  const mine = view === 'owner';
  const forum = SITES.forum;
  const stopped = (id: SiteId) => access === 'all' || (id === 'forum' && access === 'revoked');
  const waiting = (id: SiteId) => access === 'all' && SITES[id].revoked === 'waiting';
  const paused = access === 'paused';
  // aria-disabled keeps keyboard focus on a button that has just done its work.
  const act = (label: string, to: State, off: boolean, of?: string, tone = '') => (
    <button type="button" className={`btn ${tone}`} aria-disabled={off} aria-label={of && `${label}: ${of}`} onClick={off ? undefined : () => go(to)}>
      {label}
    </button>
  );
  const rows: Row[] = SITE_IDS.filter((id) => mine || id === view).map((id) => {
    const s = SITES[id];
    const about = (
      <>
        <span className={stopped(id) ? 'measured gone' : 'measured'}>{s.link}</span>
        {full && <span>{c.roles[id]}</span>}
        {full && !stopped(id) && <span className="note">{s.granted.map((r) => right(r, locale)).join(', ')}</span>}
        {stopped(id) ? (
          <span className="chip" data-sign="off">
            {c.signs.none}
          </span>
        ) : id === 'forum' && paused ? (
          <span className="chip" data-sign="open">
            {c.states.paused}
          </span>
        ) : (
          <span className="chip" data-sign="ok">
            {c.states.active}
          </span>
        )}
      </>
    );
    if (waiting(id))
      return {
        key: id,
        label: s.name,
        held: 'swap',
        right: s.name,
        mine: about,
        theirs: (
          <span className="chip" data-sign="open">
            {c.states.waiting}
          </span>
        ),
      };
    return {
      key: id,
      label: s.name,
      held: 'both',
      mine: (
        <>
          {about}
          {stopped(id) && <span className="note">{c.access.confirmedAt}</span>}
          {mine && id === 'forum' && (
            <span className="cell__acts">
              {act(paused ? c.access.resume : c.access.pause, paused ? 'on' : 'paused', stopped(id), s.name)}
              {act(c.access.revoke, 'revoked', stopped(id), s.name)}
            </span>
          )}
        </>
      ),
    };
  });
  const off = SITE_IDS.filter(stopped);
  const message = !mine
    ? say(w.ownerOnly, { owner })
    : paused
      ? say(c.access.paused, { site: forum.name, link: forum.link })
      : access === 'revoked'
        ? say(c.access.revoked, { link: forum.link })
        : access === 'all'
          ? c.access.done
          : full
            ? c.access.lead
            : '';
  return (
    <figure className="pair" data-side={mine ? 'owner' : 'site'} data-slot="access" data-kind="product" data-alt={c.access.title}>
      <figcaption className="pair__top">
        <span className="pair__title">
          {mine ? c.access.title : c.ownOnly}
          <span className="chip">{c.sim}</span>
        </span>
      </figcaption>
      {mine && (
        <div className="pair__readings">
          <Reading of="owner" who={owner} value={String(SITE_IDS.length - off.length)} what={c.access.on} />
          <Reading of="site" who={c.fields.connections} value={String(off.filter((id) => !waiting(id)).length)} what={c.states.confirmed} />
        </div>
      )}
      <Split rows={rows} left={owner} right={c.fields.connections} says={{ both: c.tally.both, swap: c.states.waiting }} />
      <div className="pair__foot">
        <p className="pair__say" aria-live="polite">
          {message}
        </p>
        {mine && (
          <p className="pair__acts">
            {act(c.access.all, 'all', access === 'all', undefined, 'btn--stop')}
            {act(c.access.reset, 'on', access === 'on')}
          </p>
        )}
      </div>
    </figure>
  );
}

export default function Access({ locale }: { locale: Locale }) {
  const { value, go } = useAccess();
  return <Connections locale={locale} access={value} go={go} />;
}
