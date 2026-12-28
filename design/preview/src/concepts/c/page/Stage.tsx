// The line. Above it the agent as its owner holds it; below it each service with what it knows; on it one latch a service.
import { useState, type ReactNode } from 'react';
import { Radio, RadioGroup } from 'react-aria-components';
import { copy, say } from '../../shared/copy';
import { SITES, SITE_IDS, agent, type Locale, type SiteId } from '../../shared/fixture';
import { useView, type View } from '../../shared/flow';
import { explain, passport, right, siteOf, type Fact, type FactKey, type Line } from '../../shared/passport';
import { words } from '../words';

const ALL_ON: Record<SiteId, boolean> = { forum: true, hotel: true, shop: true };

function Lines({ lines }: { lines: Line[] }) {
  return (
    <>
      {lines.map((line) =>
        line.sign ? (
          <span key={line.text} className="tag" data-sign={line.sign}>
            {line.text}
          </span>
        ) : (
          <span key={line.text} className={line.code ? 'code' : undefined}>
            {line.text}
            {line.note && <span className="note"> {line.note}</span>}
          </span>
        ),
      )}
    </>
  );
}

export default function Stage({ locale, full = false, children }: { locale: Locale; full?: boolean; children?: ReactNode }) {
  const c = copy(locale);
  const w = words(locale);
  const { value: view, go } = useView();
  const [on, setOn] = useState(ALL_ON);
  const looking = view !== 'owner';
  const from = SITES[siteOf(view)].name;
  const fact = Object.fromEntries(passport(locale, siteOf(view)).map((f) => [f.key, f])) as Record<FactKey, Fact>;
  const record: FactKey[] = ['id', 'owner', 'publisher', 'version', 'instances'];
  return (
    <>
      <div className="held">
        <div className="container held__grid">
          <div className="held__text">{children}</div>
          <figure className="rec" data-slot="record" data-kind="product" data-alt={w.record}>
            <p className="rec__sim">
              <span className="tag">{c.sim}</span>
              {looking && <span>{say(w.closed, { site: from })}</span>}
            </p>
            <p className="rec__name">{agent.name}</p>
            <dl className="rec__facts" key={view}>
              {record.map((key) => {
                const lines = looking ? fact[key].theirs : fact[key].mine;
                return (
                  <div key={key}>
                    <dt>{fact[key].label}</dt>
                    <dd>
                      {looking && fact[key].held !== 'both' && (
                        <>
                          <span className="redact" aria-hidden="true" />
                          <span className="visually-hidden">{c.withheld}</span>
                        </>
                      )}
                      {!(looking && fact[key].held === 'swap') && <Lines lines={lines} />}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </figure>
        </div>
      </div>
      <figure className="board" data-slot="board" data-kind="product" data-alt={w.board}>
        <div className="container board__grid">
          <div className="who">
            <RadioGroup className="look" aria-label={c.view.label} value={view} onChange={(next) => go(next as View)}>
              <Radio className="look__opt" value="owner">
                {full ? c.view.you : c.view.owner}
              </Radio>
              <Radio className="look__opt" value="forum">
                {full ? SITES.forum.name : c.view.site}
              </Radio>
              {full && (
                <Radio className="look__opt" value="hotel">
                  {SITES.hotel.name}
                </Radio>
              )}
            </RadioGroup>
            <p className="who__say" aria-live="polite">
              {explain(locale, view)}
            </p>
            {SITE_IDS.some((id) => !on[id]) && (
              <button type="button" className="who__reset" onClick={() => setOn(ALL_ON)}>
                {c.access.reset}
              </button>
            )}
          </div>
          {SITE_IDS.map((id) => {
            const s = SITES[id];
            const unseen = looking && id !== view;
            return (
              <div key={id} className="svc" data-on={on[id]} data-unseen={unseen}>
                {!unseen && (
                  <button type="button" role="switch" aria-checked={on[id]} className="latch" disabled={looking} onClick={() => setOn({ ...on, [id]: !on[id] })}>
                    <span className="latch__bolt" aria-hidden="true" />
                    <span>
                      <span className="visually-hidden">{say(c.access.of, { site: s.name })}: </span>
                      {on[id] ? c.access.on : c.access.off}
                    </span>
                  </button>
                )}
                {unseen ? (
                  <p className="svc__unseen">
                    <span className="redact" aria-hidden="true" />
                    <span className="redact" aria-hidden="true" />
                    {say(w.unseen, { site: from })}
                  </p>
                ) : (
                  <>
                    <p className="svc__name">{s.name}</p>
                    <p className="svc__knows">{say(w.knows, { agent: agent.name })}</p>
                    <p className="svc__link code">{s.link}</p>
                    {on[id] ? (
                      <>
                        <p className="svc__role">
                          {c.roles[id]}
                          <span className="tag" data-sign="ok">
                            {c.states.active}
                          </span>
                        </p>
                        <ul className="svc__rights">
                          {s.granted.map((r) => (
                            <li key={r}>{right(r, locale)}</li>
                          ))}
                        </ul>
                      </>
                    ) : (
                      <p className="svc__role">
                        <span className="tag" data-sign="off">
                          {c.signs.none}
                        </span>
                        <span className="note">{s.revoked === 'confirmed' ? c.access.confirmedAt : c.states.waiting}</span>
                      </p>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </figure>
    </>
  );
}
