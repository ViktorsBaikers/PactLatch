// The passport as a working screen. The plate's edge is the answer to one question: where the owner's information ends and the site's reading begins.
import { RadioGroup } from 'react-aria-components';
import { copy, say } from '../../shared/copy';
import { SITES, agent, owner, type Locale } from '../../shared/fixture';
import { useView, type View } from '../../shared/flow';
import { accessOf, useLatches } from '../../shared/latches';
import { explain, passport, right, siteOf, type Fact, type FactKey } from '../../shared/passport';
import { Lines, Opt } from '../page/Pass';
import { Connections } from '../page/Stop';
import { words } from '../words';

export default function Sheet({ locale }: { locale: Locale }) {
  const c = copy(locale);
  const w = words(locale);
  const { value: view, go } = useView();
  const store = useLatches();
  const site = siteOf(view);
  const s = SITES[site];
  const looking = view !== 'owner';
  const ended = store.latches[site] === 'off';
  const fact = Object.fromEntries(passport(locale, site, accessOf(store.latches[site])).map((f) => [f.key, f])) as Record<FactKey, Fact>;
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
          <Opt value="owner" full={c.view.you} short={w.short.owner} />
          <Opt value="forum" full={SITES.forum.name} short={w.short.forum} />
          <Opt value="hotel" full={SITES.hotel.name} short={w.short.hotel} />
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
                  <li key={id} data-granted={granted && !ended}>
                    <span>{right(id, locale)}</span>
                    <span className="stamp" data-sign={granted && !ended ? 'ok' : 'off'}>
                      {!granted ? c.grant.refused : ended ? w.was : c.grant.granted}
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
        <Connections locale={locale} store={store} sites={looking ? [site] : undefined} detail locked={looking} />
        {looking && <p className="screen__note">{say(w.others, { site: s.name })}</p>}
      </section>
    </>
  );
}
