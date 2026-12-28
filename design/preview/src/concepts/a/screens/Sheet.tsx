// The passport as a working screen. The plate's edge is the answer to one question: where the owner's information ends and the site's reading begins.
import { Radio, RadioGroup } from 'react-aria-components';
import { copy, say } from '../../shared/copy';
import { SITES, agent, owner, type Locale } from '../../shared/fixture';
import { useAccess, useView, type View } from '../../shared/flow';
import { explain, passport, right, siteOf, type Fact, type FactKey } from '../../shared/passport';
import { Lines } from '../page/Pass';
import { Connections } from '../page/Stop';
import { words } from '../words';

export default function Sheet({ locale }: { locale: Locale }) {
  const c = copy(locale);
  const w = words(locale);
  const { value: view, go } = useView();
  const access = useAccess();
  const site = siteOf(view);
  const s = SITES[site];
  const looking = view !== 'owner';
  // Pause and revoke belong to the forum connection; only the mass stop reaches the hotel.
  const reach = site === 'forum' || access.value === 'all' ? access.value : 'on';
  const fact = Object.fromEntries(passport(locale, site, reach).map((f) => [f.key, f])) as Record<FactKey, Fact>;
  const plate: FactKey[] = ['role', 'status', 'rights'];
  const signs: FactKey[] = ['owner', 'publisher', 'version'];
  const kept: FactKey[] = ['owner', 'id', 'instances'];
  return (
    <>
      <header className="screen__head">
        <div>
          <h1>{c.passport.title}</h1>
          <p className="screen__meta">
            <span>{c.sim}</span>
            <span>{c.passport.registered}</span>
          </p>
        </div>
        <RadioGroup className="seg" aria-label={c.view.label} value={view} onChange={(next) => go(next as View)}>
          <Radio className="seg__opt" value="owner">
            {c.view.you}
          </Radio>
          <Radio className="seg__opt" value="forum">
            {SITES.forum.name}
          </Radio>
          <Radio className="seg__opt" value="hotel">
            {SITES.hotel.name}
          </Radio>
        </RadioGroup>
      </header>
      <p className="screen__say" aria-live="polite">
        {explain(locale, view)}
      </p>
      <div className="pass" data-view={looking ? 'site' : 'owner'}>
        <div className="pass__site">
          <section className="plate" aria-labelledby="shown">
            <h2 id="shown" className="plate__who">
              {say(w.shown, { site: s.name })}
            </h2>
            <div className="plate__id">
              <p className="plate__name">{agent.name}</p>
              <p className="plate__link">
                <span className="visually-hidden">{c.fields.link}: </span>
                <span className="code bracket">{s.link}</span>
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
          </section>
          <section className="asked" aria-labelledby="asked">
            <h2 id="asked" className="kept__who">
              {c.grant.requested}
            </h2>
            <ul>
              {s.requested.map((id) => {
                const granted = s.granted.includes(id);
                return (
                  <li key={id} data-granted={granted}>
                    <span>{right(id, locale)}</span>
                    <span className="stamp" data-sign={granted ? 'ok' : 'off'}>
                      {granted ? c.grant.granted : c.grant.refused}
                    </span>
                  </li>
                );
              })}
            </ul>
            {site === 'forum' && <p className="asked__why">{c.grant.why}</p>}
          </section>
        </div>
        <section className="kept" aria-labelledby="kept" key={view}>
          <h2 id="kept" className="kept__who">
            {say(w.kept, { owner })}
          </h2>
          <dl className="facts">
            {kept.map((key) => (
              <div key={key} data-fact={key}>
                <dt>{fact[key].label}</dt>
                <dd>{looking ? <span className="blank">{c.withheld}</span> : <Lines lines={fact[key].mine.filter((line) => !line.sign)} />}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      <section className="screen__block" aria-labelledby="conns">
        <h2 id="conns">{c.fields.connections}</h2>
        <Connections locale={locale} access={access} sites={looking ? [site] : undefined} detail locked={looking} />
        {looking && <p className="blank">{c.ownOnly}</p>}
      </section>
    </>
  );
}
