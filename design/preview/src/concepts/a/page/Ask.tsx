// What the forum asked for and what it got. The plate holds the granted rights until access is stopped.
import { copy } from '../../shared/copy';
import { SITES, type Locale } from '../../shared/fixture';
import { useLatches } from '../../shared/latches';
import { right } from '../../shared/passport';
import { words } from '../words';

export default function Ask({ locale }: { locale: Locale }) {
  const c = copy(locale);
  const forum = SITES.forum;
  const ended = useLatches().latches.forum === 'off';
  return (
    <figure className="ask" data-slot="grant" data-kind="product" data-ended={ended || undefined}>
      <figcaption className="ask__top">
        <span className="sheet__sim">{c.sim}</span>
        <span className="code">{forum.domain}</span>
      </figcaption>
      <div className={ended ? 'ask__plate' : 'ask__plate on-plate'}>
        <p className="plate__who" aria-live="polite">
          {ended ? words(locale).was : c.grant.granted}
        </p>
        <ul>
          {forum.granted.map((id) => (
            <li key={id} className="ask__right">
              {ended ? <s>{right(id, locale)}</s> : right(id, locale)}
            </li>
          ))}
        </ul>
      </div>
      <div className="ask__kept">
        <p className="kept__who">{c.grant.refused}</p>
        <ul>
          {forum.requested
            .filter((id) => !forum.granted.includes(id))
            .map((id) => (
              <li key={id} className="ask__right">
                <s>{right(id, locale)}</s>
              </li>
            ))}
        </ul>
        <p className="ask__why">{c.grant.why}</p>
      </div>
    </figure>
  );
}
