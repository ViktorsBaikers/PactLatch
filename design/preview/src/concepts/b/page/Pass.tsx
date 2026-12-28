// One connection read from two sides. A fact is set once where the sides agree and splits in two where they differ.
import { Radio, RadioGroup } from 'react-aria-components';
import { copy, say } from '../../shared/copy';
import { SITES, agent, owner, type Locale } from '../../shared/fixture';
import { useView, type Access, type View } from '../../shared/flow';
import { explain, passport, siteOf, type Fact, type Held } from '../../shared/passport';
import { words } from '../words';
import { Lines, MARK, Reading, Split } from './Split';

export function PassView({ locale, view, go, access = 'on', full = false }: { locale: Locale; view: View; go: (next: View) => void; access?: Access; full?: boolean }) {
  const c = copy(locale);
  const w = words(locale);
  const site = siteOf(view);
  // Pausing and revoking act on the forum's connection; only the mass stop reaches the other services.
  const facts = passport(locale, site, site === 'forum' || access === 'all' ? access : 'on');
  const id = facts.find((f) => f.key === 'id') as Fact;
  const count = (held: Held) => facts.filter((f) => f.held === held).length;
  const rows = facts
    .filter((f) => f.key !== 'id')
    .map((f) => ({ key: f.key, label: f.label, held: f.held, mine: f.mine.length ? <Lines lines={f.mine} /> : <span className="none">{c.signs.none}</span>, theirs: f.theirs.length ? <Lines lines={f.theirs} /> : <span className="none">{c.withheld}</span> }));
  return (
    <figure className="pair" data-side={view === 'owner' ? 'owner' : 'site'} data-slot="passport" data-kind="product" data-alt={w.alt}>
      <figcaption className="pair__top">
        <span className="pair__title">
          {w.caption}
          <span className="chip">{c.sim}</span>
        </span>
        <RadioGroup className="seg" aria-label={c.view.label} value={view} onChange={(next) => go(next as View)}>
          <Radio className="seg__opt" value="owner">
            {full ? c.view.you : c.view.owner}
          </Radio>
          <Radio className="seg__opt" value="forum">
            {full ? SITES.forum.name : c.view.site}
          </Radio>
          {full && (
            <Radio className="seg__opt" value="hotel">
              {SITES.hotel.name}
            </Radio>
          )}
        </RadioGroup>
      </figcaption>
      <div className="pair__readings">
        <Reading of="owner" who={say(w.ownerSide, { owner })} value={agent.id} what={id.label} />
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
