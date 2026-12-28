// The agent's passport printed in two inks: the pink plate is what a site may read, the blue below it stays with the owner.
import { Radio, RadioGroup } from 'react-aria-components';
import { copy, say } from '../../shared/copy';
import { SITES, agent, owner, type Locale } from '../../shared/fixture';
import { useView, type View } from '../../shared/flow';
import { accessOf, useLatches } from '../../shared/latches';
import { explain, passport, siteOf, type Fact, type FactKey, type Line } from '../../shared/passport';
import { words } from '../words';

export function Lines({ lines }: { lines: Line[] }) {
  return (
    <>
      {lines.map((line) =>
        line.sign ? (
          <span key={line.text} className="stamp" data-sign={line.sign}>
            {line.text}
          </span>
        ) : (
          <span key={line.text} className={line.code ? 'code' : undefined}>
            {line.text}
            {line.note && <span className={line.note.includes('-') ? 'note code' : 'note'}> {line.note}</span>}
          </span>
        ),
      )}
    </>
  );
}

// On a phone the option shows a short label on one line; its accessible name stays the full one.
export function Opt({ value, full, short }: { value: View; full: string; short: string }) {
  return (
    <Radio className="seg__opt" value={value} aria-label={full}>
      <span className="seg__full">{full}</span>
      <span className="seg__short" aria-hidden="true">
        {short}
      </span>
    </Radio>
  );
}

export default function Pass({ locale, full = false }: { locale: Locale; full?: boolean }) {
  const c = copy(locale);
  const w = words(locale);
  const { value: view, go } = useView();
  const site = siteOf(view);
  const looking = view !== 'owner';
  const { latches } = useLatches();
  const fact = Object.fromEntries(passport(locale, site, accessOf(latches[site])).map((f) => [f.key, f])) as Record<FactKey, Fact>;
  const plate: FactKey[] = ['role', 'status', 'rights'];
  const signs: FactKey[] = ['owner', 'publisher', 'version'];
  const kept: FactKey[] = ['owner', 'id', 'instances', 'connections'];
  return (
    <figure className="sheet" data-view={looking ? 'site' : 'owner'} data-slot="passport" data-kind="product" data-alt={w.alt}>
      <figcaption className="sheet__top">
        <span className="sheet__sim">{c.sim}</span>
        <RadioGroup className="seg" aria-label={c.view.label} value={view} onChange={(next) => go(next as View)}>
          <Opt value="owner" full={full ? c.view.you : c.view.owner} short={w.short.owner} />
          <Opt value="forum" full={full ? SITES.forum.name : c.view.site} short={full ? w.short.forum : w.short.site} />
          {full && <Opt value="hotel" full={SITES.hotel.name} short={w.short.hotel} />}
        </RadioGroup>
      </figcaption>
      <div className="plate">
        <p className="plate__who">{say(w.shown, { site: SITES[site].name })}</p>
        <div className="plate__id">
          <p className="plate__name">{agent.name}</p>
          <p className="plate__link">
            <span className="visually-hidden">{c.fields.link}: </span>
            <span className="code bracket">{SITES[site].link}</span>
          </p>
        </div>
        <dl className="facts facts--3">
          {plate.map((key) => (
            <div key={key} data-fact={key}>
              <dt>{fact[key].label}</dt>
              <dd>{fact[key].theirs.length ? <Lines lines={fact[key].theirs} /> : c.signs.none}</dd>
            </div>
          ))}
        </dl>
        <ul className="signs">
          {signs.map((key) => (
            <li key={key}>
              <Lines lines={fact[key].theirs} />
            </li>
          ))}
        </ul>
      </div>
      <div className="kept" key={view}>
        <p className="kept__who">{say(w.kept, { owner })}</p>
        <dl className="facts">
          {kept.map((key) => (
            <div key={key} data-fact={key}>
              <dt>{fact[key].label}</dt>
              <dd>{looking ? <span className="blank">{c.withheld}</span> : <Lines lines={fact[key].mine.filter((line) => !line.sign)} />}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="sheet__say" aria-live="polite">
        {explain(locale, view)}
      </p>
    </figure>
  );
}
