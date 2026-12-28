// One connection read from two sides. A fact is set once where the sides agree and splits in two where they differ.
import { Radio, RadioGroup } from 'react-aria-components';
import { copy, say } from '../../shared/copy';
import { SITES, agent, owner, type Locale } from '../../shared/fixture';
import { useView, type Access, type View } from '../../shared/flow';
import { explain, passport, siteOf, type Fact, type Held } from '../../shared/passport';
import { words } from '../words';
import { Lines, MARK, Mask, Reading, Split } from './Split';

export function PassView({ locale, view, go, access = 'on', full = false }: { locale: Locale; view: View; go: (next: View) => void; access?: Access; full?: boolean }) {
  const c = copy(locale);
  const w = words(locale);
  const site = siteOf(view);
  // Seen from a service, what the owner holds alone is masked: its place stays, its value does not.
  const seen = view !== 'owner';
  const facts = passport(locale, site, access);
  const id = facts.find((f) => f.key === 'id') as Fact;
  const count = (held: Held) => facts.filter((f) => f.held === held).length;
  const rows = facts
    .filter((f) => f.key !== 'id')
    .map((f) => ({
      key: f.key,
      label: f.label,
      held: f.held,
      mine: seen && f.held !== 'both' ? <Mask label={c.withheld} /> : f.mine.length ? <Lines lines={f.mine} /> : <span className="none">{c.signs.none}</span>,
      theirs: f.theirs.length ? <Lines lines={f.theirs} /> : <span className="none">{c.withheld}</span>,
    }));
  // The short label shows in a narrow panel; the full one stays the accessible name.
  const opt = (value: View, long: string, short: string) => (
    <Radio className="seg__opt" value={value} aria-label={long}>
      <span className="seg__long">{long}</span>
      <span className="seg__short">{short}</span>
    </Radio>
  );
  return (
    <figure className="pair" data-side={seen ? 'site' : 'owner'} data-slot="passport" data-kind="product" data-alt={w.alt}>
      <figcaption className="pair__top">
        <span className="pair__title">
          {w.caption}
          {!full && <span className="chip">{c.sim}</span>}
        </span>
        <RadioGroup className="seg" aria-label={c.view.label} value={view} onChange={(next) => go(next as View)}>
          {opt('owner', full ? c.view.you : c.view.owner, full ? owner : w.shortOwner)}
          {opt('forum', full ? SITES.forum.name : c.view.site, full ? SITES.forum.name : w.shortSite)}
          {full && opt('hotel', SITES.hotel.name, SITES.hotel.name)}
        </RadioGroup>
      </figcaption>
      <div className="pair__readings">
        <Reading of="owner" who={say(w.ownerSide, { owner })} value={seen ? <Mask label={c.withheld} /> : agent.id} what={id.label} />
        <Reading of="site" who={say(w.siteSide, { site: SITES[site].name })} value={SITES[site].link} what={id.siteLabel ?? id.label} />
      </div>
      <Split rows={rows} left={say(w.ownerSide, { owner })} right={say(w.siteSide, { site: SITES[site].name })} says={c.tally} />
      <div className="pair__foot">
        <p className="pair__say" aria-live="polite">
          {explain(locale, view)}
        </p>
        <ul className="tally">
          {(['both', 'swap', 'part', 'owner'] as Held[]).map((held) => (
            <li key={held}>
              <span className="measured" aria-hidden="true">
                {MARK[held]}
              </span>
              <span className="measured">{count(held)}</span> {c.tally[held]}
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}

export default function Pass({ locale }: { locale: Locale }) {
  const { value, go } = useView();
  return <PassView locale={locale} view={value} go={go} />;
}
