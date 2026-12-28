// The connection rows with their stop controls: the home page shows them as a demonstration, the passport as the owner's own list.
import { useState, type ReactNode } from 'react';
import { copy, say } from '../../shared/copy';
import { SITES, SITE_IDS, type Locale, type SiteId } from '../../shared/fixture';
import { useLatches, type Latch } from '../../shared/latches';
import { right, type Sign } from '../../shared/passport';
import { words } from '../words';

type Conn = 'active' | 'paused' | 'revoked' | 'waiting';
const SIGN: Record<Conn, Sign> = { active: 'ok', paused: 'open', revoked: 'off', waiting: 'open' };
// A stopped service that is offline has not confirmed yet: it still holds its link.
export const conn = (id: SiteId, latch: Latch): Conn =>
  latch === 'on' ? 'active' : latch === 'paused' ? 'paused' : SITES[id].revoked === 'waiting' ? 'waiting' : 'revoked';

// aria-disabled, not disabled: a control that switches itself off keeps keyboard focus instead of dropping it to the page.
function Act({ off, onPress, children }: { off: boolean; onPress: () => void; children: ReactNode }) {
  return (
    <button type="button" className="btn btn--quiet btn--sm" aria-disabled={off || undefined} onClick={() => off || onPress()}>
      {children}
    </button>
  );
}

interface Props {
  locale: Locale;
  store: ReturnType<typeof useLatches>;
  sites?: SiteId[];
  // detail adds each service's role and rights.
  detail?: boolean;
  // locked: seen from a site, the controls are not that site's to move.
  locked?: boolean;
}
export function Connections({ locale, store: { latches, set, stopAll, reset, allOff, moved }, sites = SITE_IDS, detail = false, locked = false }: Props) {
  const c = copy(locale);
  const w = words(locale);
  // The consequence line speaks about the service that was moved last, while it is still stopped.
  const [last, setLast] = useState<SiteId>();
  const about = last && latches[last] !== 'on' ? last : SITE_IDS.find((id) => latches[id] !== 'on');
  const tell = (id: SiteId) => {
    const names = { site: SITES[id].name, link: SITES[id].link };
    const state = conn(id, latches[id]);
    return say(state === 'paused' ? c.access.paused : state === 'waiting' ? w.waiting : c.access.revoked, names);
  };
  const move = (id: SiteId, latch: Latch) => {
    setLast(id);
    set(id, latch);
  };
  return (
    <div className="conns" data-detail={detail || undefined}>
      <ul className="conns__rows">
        {sites.map((id) => {
          const s = SITES[id];
          const latch = latches[id];
          const state = conn(id, latch);
          return (
            <li key={id} className="conn" data-state={state}>
              <p className="conn__link">
                <span className="visually-hidden">{c.fields.link}: </span>
                <span className="code bracket">{s.link}</span>
              </p>
              <div>
                <h3 className="conn__name">{s.name}</h3>
                {detail && <p className="conn__role">{c.roles[id]}</p>}
              </div>
              {detail && <ul className="conn__rights">{latch !== 'off' && s.granted.map((item) => <li key={item}>{right(item, locale)}</li>)}</ul>}
              <p className="conn__state">
                <span className="stamp" data-sign={SIGN[state]}>
                  {c.states[state]}
                </span>
                {state === 'revoked' && <span className="conn__at">{c.access.confirmedAt}</span>}
              </p>
              <div className="conn__acts" role="group" aria-label={say(c.access.of, { site: s.name })}>
                <Act off={locked || latch === 'off'} onPress={() => move(id, latch === 'paused' ? 'on' : 'paused')}>
                  {latch === 'paused' ? c.access.resume : c.access.pause}
                </Act>
                <Act off={locked || latch === 'off'} onPress={() => move(id, 'off')}>
                  {c.access.revoke}
                </Act>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="conns__foot">
        <Act off={locked || allOff} onPress={stopAll}>
          {c.access.all}
        </Act>
        <Act off={locked || !moved} onPress={reset}>
          {c.access.reset}
        </Act>
        <p className="conns__say" aria-live="polite">
          {locked ? w.notYours : allOff ? c.access.done : about ? tell(about) : c.access.on}
        </p>
      </div>
    </div>
  );
}

export default function Stop({ locale }: { locale: Locale }) {
  return (
    <figure className="stop" data-slot="access" data-kind="product">
      <figcaption className="sheet__sim">{copy(locale).sim}</figcaption>
      <Connections locale={locale} store={useLatches()} />
    </figure>
  );
}
