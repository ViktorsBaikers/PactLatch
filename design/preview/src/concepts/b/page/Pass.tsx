// One connection read from two sides. A fact is set once where the sides agree and splits in two where they differ.
import { Radio, RadioGroup } from 'react-aria-components';
import { copy, say } from '../../shared/copy';
import { SITES, agent, owner, type Locale } from '../../shared/fixture';
import { useView, type View } from '../../shared/flow';
import { explain, passport, siteOf, type Fact, type Held, type Line } from '../../shared/passport';
import { words } from '../words';

const MARK: Record<Held, string> = { both: '=', swap: '≠', part: '±', owner: '−' };

function Lines({ lines }: { lines: Line[] }) {
  return (
    <>
      {lines.map((line) =>
        line.sign ? (
          <span key={line.text} className="chip" data-sign={line.sign}>
            {line.text}
          </span>
        ) : (
          <span key={line.text} className={line.code ? 'measured' : undefined}>
            {line.text}
            {line.note && <span className={line.note.includes('-') ? 'note measured' : 'note'}> {line.note}</span>}
          </span>
        ),
      )}
    </>
  );
}

export default function Pass({ locale, full = false }: { locale: Locale; full?: boolean }) {
  const c = copy(locale);
  const w = words(locale);
  const { value: view, go } = useView();
  const site = siteOf(view);
  const side = view === 'owner' ? 'owner' : 'site';
  const facts = passport(locale, site);
  const id = facts.find((f) => f.key === 'id') as Fact;
  const rows = facts.filter((f) => f.key !== 'id');
  const count = (held: Held) => facts.filter((f) => f.held === held).length;
  return (
    <figure className="pair" data-side={side} data-slot="passport" data-kind="product" data-alt={w.alt}>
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
        <p className="reading" data-of="owner">
          <span className="reading__who">{say(w.ownerSide, { owner })}</span>
          <span className="reading__value measured">{agent.id}</span>
          <span className="reading__what">{id.label}</span>
        </p>
        <p className="reading" data-of="site">
          <span className="reading__who">{say(w.siteSide, { site: SITES[site].name })}</span>
          <span className="reading__value measured">{SITES[site].link}</span>
          <span className="reading__what">{id.siteLabel}</span>
        </p>
      </div>
      <dl className="rows">
        {rows.map((fact) => (
          <div key={fact.key} className="row" data-held={fact.held}>
            <dt>
              <span className="row__mark measured" aria-hidden="true">
                {MARK[fact.held]}
              </span>
              {fact.label}
              <span className="visually-hidden">, {c.tally[fact.held]}</span>
            </dt>
            {fact.held === 'both' ? (
              <dd className="cell cell--both">
                <Lines lines={fact.mine} />
              </dd>
            ) : (
              <>
                <dd className="cell" data-of="owner">
                  <span className="cell__who">{say(w.ownerSide, { owner })}</span>
                  <Lines lines={fact.mine} />
                </dd>
                <dd className="cell" data-of="site">
                  <span className="cell__who">{say(w.siteSide, { site: SITES[site].name })}</span>
                  {fact.theirs.length ? <Lines lines={fact.theirs} /> : <span className="none">{c.withheld}</span>}
                </dd>
              </>
            )}
          </div>
        ))}
      </dl>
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
