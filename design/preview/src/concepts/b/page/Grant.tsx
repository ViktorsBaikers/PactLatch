// What a service asked for against what the owner granted: one line a right, and the refused one breaks in two.
import { copy, say } from '../../shared/copy';
import { SITES, owner, type Locale, type SiteId } from '../../shared/fixture';
import type { Latch } from '../../shared/latches';
import { right } from '../../shared/passport';
import { words } from '../words';

export default function Grant({ locale, site = 'forum', latch = 'on' }: { locale: Locale; site?: SiteId; latch?: Latch }) {
  const c = copy(locale);
  const w = words(locale);
  const s = SITES[site];
  const title = say(w.asked, { site: s.name, owner });
  // A right that was granted follows the connection: paused with it, ended with it.
  const state = { on: { sign: 'ok', text: c.grant.granted }, paused: { sign: 'open', text: c.states.paused }, off: { sign: 'off', text: w.ended } }[latch];
  return (
    <figure className="pair" data-slot="grant" data-kind="product" data-alt={title}>
      <figcaption className="pair__top">
        <span className="pair__title">{title}</span>
      </figcaption>
      <dl className="asks">
        {s.requested.map((id) =>
          s.granted.includes(id) ? (
            <div key={id} className="ask">
              <dt className="ask__name">{right(id, locale)}</dt>
              <dd>
                <span className="chip" data-sign={state.sign}>
                  {state.text}
                </span>
              </dd>
            </div>
          ) : (
            <div key={id} className="ask ask--broken">
              <dt className="ask__name">{right(id, locale)}</dt>
              <dd className="ask__side" data-of="owner">
                <span className="cell__who">{owner}</span>
                <span className="chip" data-sign="off">
                  {c.grant.refused}
                </span>
              </dd>
              <dd className="ask__side" data-of="site">
                <span className="cell__who">{s.name}</span>
                {c.grant.requested}
              </dd>
            </div>
          ),
        )}
      </dl>
      <div className="pair__foot">
        {/* The reason in the fixture is the forum's; a service that got everything has none. */}
        <p className="pair__say">{site === 'forum' ? c.grant.why : say(w.allGranted, { site: s.name })}</p>
      </div>
    </figure>
  );
}
