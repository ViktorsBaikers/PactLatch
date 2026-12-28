// The line. Above it the agent as its owner holds it; below it each service with what it knows; on it one latch a service.
import type { ReactNode } from 'react';
import { Radio, RadioGroup } from 'react-aria-components';
import { copy, say } from '../../shared/copy';
import { SITES, SITE_IDS, agent, type Locale } from '../../shared/fixture';
import { useView, type View } from '../../shared/flow';
import { explain, passport, right, siteOf, type Fact, type FactKey, type Line } from '../../shared/passport';
import { words } from '../words';
import { accessOf, useLatches } from './latches';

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

// full: the passport scene, with the hotel's side, requested against granted, pause, revoke and the mass stop.
export default function Stage({ locale, full = false, children }: { locale: Locale; full?: boolean; children?: ReactNode }) {
  const c = copy(locale);
  const w = words(locale);
  const { value: view, go } = useView();
  const { latches, set, stopAll, reset, allOff, moved } = useLatches();
  const looking = view !== 'owner';
  const site = siteOf(view);
  const from = SITES[site].name;
  const fact = Object.fromEntries(passport(locale, site, accessOf(latches[site])).map((f) => [f.key, f])) as Record<FactKey, Fact>;
  const record: FactKey[] = ['id', 'owner', 'publisher', 'version', 'instances'];
  const stops = full && !looking;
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
            {stops && (
              <button type="button" className="btn" onClick={allOff ? reset : stopAll}>
                {allOff ? c.access.reset : c.access.all}
              </button>
            )}
            {full && (
              <p className="who__say who__done" aria-live="polite">
                {allOff ? c.access.done : ''}
              </p>
            )}
            {moved && !(stops && allOff) && (
              <button type="button" className="who__reset" onClick={reset}>
                {c.access.reset}
              </button>
            )}
          </div>
          {SITE_IDS.map((id) => {
            const s = SITES[id];
            const latch = latches[id];
            const live = latch !== 'off';
            if (looking && id !== view)
              return (
                <div key={id} className="svc">
                  <p className="svc__unseen">
                    <span className="redact" aria-hidden="true" />
                    <span className="redact" aria-hidden="true" />
                    {say(w.unseen, { site: from })}
                  </p>
                </div>
              );
            return (
              <div key={id} className="svc" data-latch={latch} data-wait={(latch === 'off' && s.revoked === 'waiting') || undefined}>
                {/* Ending access is final, so a lifted latch stays lifted and keeps the keyboard focus; Start over is the demonstration's way back. */}
                <button type="button" role="switch" aria-checked={live} aria-disabled={!live || undefined} disabled={looking} className="latch" data-open={!live || undefined} data-foreign={looking || undefined} onClick={() => live && set(id, 'off')}>
                  <span className="latch__bolt" aria-hidden="true" />
                  <span>
                    <span className="visually-hidden">{say(c.access.of, { site: s.name })}: </span>
                    {latch === 'on' ? c.access.on : latch === 'paused' ? c.states.paused : c.access.off}
                  </span>
                </button>
                <p className="svc__name">{s.name}</p>
                <p className="svc__knows">{say(w.knows, { agent: agent.name })}</p>
                <p className="svc__link code">{s.link}</p>
                <p className="svc__role">
                  {live && c.roles[id]}
                  <span className="tag" data-sign={latch === 'on' ? 'ok' : latch === 'paused' ? 'open' : 'off'}>
                    {latch === 'on' ? c.states.active : latch === 'paused' ? c.states.paused : c.signs.none}
                  </span>
                  {!live && <span className="note">{s.revoked === 'confirmed' ? c.access.confirmedAt : c.states.waiting}</span>}
                </p>
                {live && (
                  <>
                    {full && <p className="svc__knows">{c.grant.requested}</p>}
                    <ul className="svc__rights">
                      {(full ? s.requested : s.granted).map((r) => (
                        <li key={r}>
                          {right(r, locale)}
                          {!s.granted.includes(r) && <span className="tag">{c.grant.refused}</span>}
                        </li>
                      ))}
                    </ul>
                    {full && s.requested.length > s.granted.length && <p className="svc__after">{c.grant.why}</p>}
                  </>
                )}
                {full && (
                  <p className="svc__after" aria-live="polite">
                    {latch === 'paused' ? say(c.access.paused, { site: s.name, link: s.link }) : latch === 'off' && s.revoked === 'confirmed' ? say(c.access.revoked, { link: s.link }) : ''}
                  </p>
                )}
                {stops && live && (
                  <div className="svc__acts" role="group" aria-label={say(c.access.of, { site: s.name })}>
                    <button type="button" className="act" onClick={() => set(id, latch === 'paused' ? 'on' : 'paused')}>
                      {latch === 'paused' ? c.access.resume : c.access.pause}
                    </button>
                    <button
                      type="button"
                      className="act"
                      onClick={(event) => {
                        // The two buttons leave with the access, so focus moves to the latch that now shows the result.
                        event.currentTarget.closest('.svc')?.querySelector<HTMLElement>('.latch')?.focus();
                        set(id, 'off');
                      }}
                    >
                      {c.access.revoke}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </figure>
    </>
  );
}
