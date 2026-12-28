// What a service asked for against what the owner granted. A right forks only where it was refused.
import { copy, say } from '../../shared/copy';
import { SITES, owner, type Locale, type SiteId } from '../../shared/fixture';
import { right } from '../../shared/passport';
import { words } from '../words';
import { Reading, Split, type Row } from './Split';

export default function Grant({ locale, site = 'forum' }: { locale: Locale; site?: SiteId }) {
  const c = copy(locale);
  const w = words(locale);
  const s = SITES[site];
  const title = say(w.asked, { site: s.name, owner });
  const rows: Row[] = s.requested.map((id) =>
    s.granted.includes(id)
      ? {
          key: id,
          label: right(id, locale),
          held: 'both',
          mine: (
            <>
              <span>{c.grant.requested}</span>
              <span className="chip" data-sign="ok">
                {c.grant.granted}
              </span>
            </>
          ),
        }
      : {
          key: id,
          label: right(id, locale),
          held: 'swap',
          mine: (
            <span className="chip" data-sign="off">
              {c.grant.refused}
            </span>
          ),
          theirs: <span>{c.grant.requested}</span>,
        },
  );
  return (
    <figure className="pair" data-side="owner" data-slot="grant" data-kind="product" data-alt={title}>
      <figcaption className="pair__top">
        <span className="pair__title">
          {title}
          <span className="chip">{c.sim}</span>
        </span>
      </figcaption>
      <div className="pair__readings">
        <Reading of="owner" who={owner} value={String(s.granted.length)} what={c.grant.granted} />
        <Reading of="site" who={s.name} value={String(s.requested.length)} what={c.grant.requested} />
      </div>
      <Split rows={rows} left={owner} right={s.name} says={{ both: c.grant.granted, swap: c.grant.refused }} />
      <div className="pair__foot">
        {/* The reason in the fixture is the forum's; a service that got everything has none. */}
        <p className="pair__say">{site === 'forum' ? c.grant.why : say(w.allGranted, { site: s.name })}</p>
      </div>
    </figure>
  );
}
