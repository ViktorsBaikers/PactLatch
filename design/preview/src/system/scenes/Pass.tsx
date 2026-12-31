// The passport as a document: read as the owner it lists everything, read as a service it keeps the rows and blanks what that service never gets.
import { Fragment } from 'react';
import { Switch } from 'react-aria-components';
import { copy, say } from '../shared/copy';
import { SITES, SITE_IDS, agent, type Locale } from '../shared/fixture';
import { useView, type View } from '../shared/flow';
import { accessOf, useLatches } from '../shared/latches';
import { explain, passport, right, type Fact, type FactKey, type Line } from '../shared/passport';
import { Who, useSeal } from './sealing';

// The name and the identifier are set large above the rows. The owner's connections are a list of switches below them.
const OWNER_ROWS: FactKey[] = ['owner', 'publisher', 'version', 'instances'];
const SITE_ROWS: FactKey[] = [...OWNER_ROWS, 'connections', 'role', 'rights', 'status'];

// views: the readers offered above the document. A page that has no state for one of them leaves it out.
export default function Pass({ locale, first, views }: { locale: Locale; first?: View; views?: View[] }) {
  const c = copy(locale);
  const { value: view, go } = useView(first);
  const { latches, set, stopAll, reset, allOff, moved } = useLatches();
  useSeal('seal', { view, latches });
  const id = view === 'owner' ? null : view;
  const site = id ? SITES[id] : null;
  const rows = passport(locale, id ?? 'forum', id ? accessOf(latches[id]) : 'on').filter((fact) => (id ? SITE_ROWS : OWNER_ROWS).includes(fact.key));
  const state = { on: c.states.active, paused: c.states.paused, off: c.states.revoked };

  function lines(fact: Fact): Line[] {
    if (!id || !site) return fact.mine;
    if (fact.held === 'owner') return [{ text: fact.key === 'connections' ? c.ownOnly : c.withheld }];
    if (fact.key !== 'rights') return fact.theirs;
    return latches[id] === 'off' ? [{ text: c.signs.none }] : fact.theirs;
  }
  // What was asked for and not granted has a row of its own: it is not among what is allowed.
  const refused = id && site && latches[id] !== 'off' ? site.requested.filter((asked) => !site.granted.includes(asked)).map((asked) => right(asked, locale)) : [];

  return (
    <div className="doc">
      <div className="doc__top">
        <header className="doc__head">
          <h1>{c.passport.title}</h1>
          <p>{c.passport.registered}</p>
        </header>
        <Who locale={locale} value={view} onChange={go} views={views} />
        <p className="doc__name">{agent.name}</p>
        <p className="doc__id code" data-site={site ? '' : undefined}>
          {site ? site.link : agent.id}
        </p>
        <p className="doc__note">{explain(locale, view)}</p>
      </div>
      <div className="doc__rest">
        <dl className="facts">
          {rows.map((fact) => (
            <Fragment key={fact.key}>
              <div data-withheld={id && fact.held === 'owner' ? '' : undefined}>
                <dt>{fact.label}</dt>
                <dd>
                  {lines(fact).map((line) => (
                    <span key={line.text} className={line.code ? 'code' : undefined}>
                      {line.text}
                      {line.note && <span className="note"> {line.note}</span>}
                    </span>
                  ))}
                </dd>
              </div>
              {fact.key === 'rights' && refused.length > 0 && (
                <div data-refused="">
                  <dt>{c.grant.refused}</dt>
                  <dd>
                    {refused.map((text) => (
                      <span key={text}>{text}</span>
                    ))}
                  </dd>
                </div>
              )}
            </Fragment>
          ))}
        </dl>
        {!id && (
          <section className="links" aria-labelledby="links">
            <h2 id="links">{c.fields.connections}</h2>
            <ul>
              {SITE_IDS.map((each) => {
                const s = SITES[each];
                const latch = latches[each];
                const tokens = { site: s.name, link: s.link };
                return (
                  <li key={each}>
                    <Switch className="latch" isSelected={latch === 'on'} isDisabled={latch === 'off'} onChange={(on) => set(each, on ? 'on' : 'paused')}>
                      <span className="latch__track" />
                      {s.name}
                    </Switch>
                    <span className="code">{s.link}</span>
                    <span className="links__state">{state[latch]}</span>
                    <button type="button" className="quiet" disabled={latch === 'off'} onClick={() => set(each, 'off')}>
                      {c.access.revoke}
                    </button>
                    {latch === 'paused' && <p className="links__note">{say(c.access.paused, tokens)}</p>}
                    {latch === 'off' && (
                      <p className="links__note">
                        {say(c.access.revoked, tokens)} {s.revoked === 'confirmed' ? c.access.confirmedAt : c.states.waiting}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="links__acts">
              <button type="button" className="btn" onClick={allOff ? reset : stopAll}>
                {allOff ? c.access.reset : c.access.all}
              </button>
              {moved && !allOff && (
                <button type="button" className="quiet" onClick={reset}>
                  {c.access.reset}
                </button>
              )}
            </div>
            <p className="links__done" aria-live="polite">
              {allOff ? c.access.done : ''}
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
