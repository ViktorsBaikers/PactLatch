// The agent's passport printed in two inks: the pink plate is what a site may read, the blue below it stays with the owner.
import { Radio, RadioGroup } from 'react-aria-components';
import { copy, say } from '../../shared/copy';
import { SITES, agent, owner, type Locale } from '../../shared/fixture';
import { useView, type View } from '../../shared/flow';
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

export default function Pass({ locale, full = false }: { locale: Locale; full?: boolean }) {
  const c = copy(locale);
  const w = words(locale);
  const { value: view, go } = useView();
  const site = siteOf(view);
  const looking = view !== 'owner';
  const fact = Object.fromEntries(passport(locale, site).map((f) => [f.key, f])) as Record<FactKey, Fact>;
  const plate: FactKey[] = ['role', 'status', 'rights'];
  const signs: FactKey[] = ['owner', 'publisher', 'version'];
  const kept: FactKey[] = ['owner', 'id', 'instances', 'connections'];
  return (
    <figure className="sheet" data-view={looking ? 'site' : 'owner'} data-slot="passport" data-kind="product" data-alt={w.alt}>
      <figcaption className="sheet__top">
        <span className="sheet__sim">{c.sim}</span>
        <RadioGroup className="seg" aria-label={c.view.label} value={view} onChange={(next) => go(next as View)}>
          <Radio className="seg__opt" value="owner">
            {full ? say(c.view.you, {}) : c.view.owner}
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
              <dd>
                <Lines lines={fact[key].theirs} />
              </dd>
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
