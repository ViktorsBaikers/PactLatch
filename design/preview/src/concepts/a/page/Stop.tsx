// The connection rows with their stop controls: the home page shows them as a demonstration, the passport as the owner's own list.
import type { ReactNode } from 'react';
import { copy, say } from '../../shared/copy';
import { SITES, SITE_IDS, type Locale, type SiteId } from '../../shared/fixture';
import { useAccess, type Access } from '../../shared/flow';
import { right, type Sign } from '../../shared/passport';
import { words } from '../words';

type Conn = 'active' | 'paused' | 'revoked' | 'waiting';
const SIGN: Record<Conn, Sign> = { active: 'ok', paused: 'open', revoked: 'off', waiting: 'open' };
// Pause and revoke act on the forum connection; the mass stop reaches all three, and an offline service has not confirmed yet.
export const conn = (id: SiteId, access: Access): Conn =>
  access === 'all' ? (SITES[id].revoked === 'waiting' ? 'waiting' : 'revoked') : id !== 'forum' || access === 'on' ? 'active' : access;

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
  access: Pick<ReturnType<typeof useAccess>, 'value' | 'go'>;
  sites?: SiteId[];
  // detail adds each service's role and rights.
  detail?: boolean;
  // locked: seen from a site, the controls are not that site's to move.
  locked?: boolean;
}
export function Connections({ locale, access: { value, go }, sites = SITE_IDS, detail = false, locked = false }: Props) {
  const c = copy(locale);
  const forum = SITES.forum;
  const gone = value === 'revoked' || value === 'all';
  const told = {
    on: c.access.on,
    paused: say(c.access.paused, { site: forum.name, link: forum.link }),
    revoked: say(c.access.revoked, { link: forum.link }),
    all: c.access.done,
  }[value];
  return (
    <div className="conns" data-detail={detail || undefined}>
      <ul className="conns__rows">
        {sites.map((id) => {
          const s = SITES[id];
          const state = conn(id, value);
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
              {detail && (
                <ul className="conn__rights">
                  {(state === 'active' || state === 'paused') && s.granted.map((item) => <li key={item}>{right(item, locale)}</li>)}
                </ul>
              )}
              <p className="conn__state">
                <span className="stamp" data-sign={SIGN[state]}>
                  {c.states[state]}
                </span>
                {value === 'all' && state === 'revoked' && <span className="conn__at">{c.access.confirmedAt}</span>}
              </p>
              {id === 'forum' && (
                <div className="conn__acts" role="group" aria-label={say(c.access.of, { site: s.name })}>
                  <Act off={locked || gone} onPress={() => go(value === 'paused' ? 'on' : 'paused')}>
                    {value === 'paused' ? c.access.resume : c.access.pause}
                  </Act>
                  <Act off={locked || gone} onPress={() => go('revoked')}>
                    {c.access.revoke}
                  </Act>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="conns__foot">
        <Act off={locked || value === 'all'} onPress={() => go('all')}>
          {c.access.all}
        </Act>
        <Act off={locked || value === 'on'} onPress={() => go('on')}>
          {c.access.reset}
        </Act>
        <p className="conns__say" aria-live="polite">
          {locked ? words(locale).notYours : told}
        </p>
      </div>
    </div>
  );
}

export default function Stop({ locale }: { locale: Locale }) {
  return (
    <figure className="stop" data-slot="access" data-kind="product">
      <figcaption className="sheet__sim">{copy(locale).sim}</figcaption>
      <Connections locale={locale} access={useAccess()} />
    </figure>
  );
}
