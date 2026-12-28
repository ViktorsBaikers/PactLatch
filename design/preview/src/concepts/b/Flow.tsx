import { useState } from 'react';
import { Button, Disclosure, DisclosurePanel, Heading, ToggleButton } from 'react-aria-components';
import { copy } from '../shared/copy';
import { AGREED, NOW, axes, ids, money, projectionJson, recipient, terms, agent, type Locale, type Term } from '../shared/fixture';
import { useStep } from '../shared/flow';
import { Totals } from './Pair';
import s from './Flow.module.css';

type Filter = 'all' | 'changed';

export default function Flow({ locale }: { locale: Locale }) {
  const c = copy(locale);
  const { value: step, go, heading } = useStep();
  const [filter, setFilter] = useState<Filter>('all');

  const text = c.termValues as Record<string, string>;
  const show = (term: Term, side: 'agreed' | 'now') => (term.kind === 'money' ? money(term[side] ?? 0, locale) : text[term.id]);
  const mark = (term: Term) => {
    if (!term.changed) return c.labels.unchanged;
    return term.kind === 'money' ? `${c.labels.changed} ${money((term.now ?? 0) - (term.agreed ?? 0), locale, true)}` : c.labels.changed;
  };
  const changed = terms.filter((term) => term.changed);
  const unchanged = terms.filter((term) => !term.changed);
  const listed = filter === 'changed' ? changed : terms;
  const answers = (['state', 'verification', 'delivery', 'effect'] as const).map((axis) => ({ axis, ...c.axes[axis], value: axes[axis] }));
  const outcome = step === 'approved' ? c.approved : step === 'declined' ? c.declined : null;

  return (
    <div className={s.flow}>
      <p role="status" className="cb-sr">
        {outcome?.title ?? ''}
      </p>

      {step === 'notice' && (
        <div className={s.step} data-split>
          <div className={s.main}>
            <h1 ref={heading} tabIndex={-1} className={s.title}>
              {c.notice.title}
            </h1>
            <p className={s.lead}>
              <strong>{c.notice.noCharge}</strong> {c.notice.needDecision}
            </p>
            <p className={s.pairLabel}>{c.terms.total}</p>
            <Totals c={c} locale={locale} changed />
          </div>
          <div className={s.aside}>
            <dl className={s.facts}>
              <div>
                <dt>{c.labels.recipient}</dt>
                <dd>
                  {recipient.name}
                  <span className={s.sub}>
                    {c.labels.verifiedDomain} <code>{recipient.domain}</code>
                  </span>
                </dd>
              </div>
              <div>
                <dt>{c.labels.agent}</dt>
                <dd>
                  {agent}
                  <span className={s.sub}>{c.labels.actingFor}</span>
                </dd>
              </div>
              <div>
                <dt>{c.labels.permission}</dt>
                <dd>
                  <span className={s.sub}>{c.labels.permissionNote}</span>
                </dd>
              </div>
              <div>
                <dt>{c.labels.flight}</dt>
                <dd>
                  {c.flight.route}
                  <span className={s.sub}>
                    {c.labels.departs} {c.flight.departs}
                  </span>
                  <span className={s.sub}>
                    {c.labels.arrives} {c.flight.arrives}
                  </span>
                </dd>
              </div>
              <div>
                <dt>{c.labels.decideBy}</dt>
                <dd>
                  {c.times.decideBy}
                  <span className={s.sub}>{c.labels.decideByNote}</span>
                </dd>
              </div>
            </dl>
            <div className={s.bar}>
              <Button className="cb-action" onPress={() => go('review')}>
                {c.actions.review}
              </Button>
              <Button className="cb-action" onPress={() => go('declined')}>
                {c.actions.decline}
              </Button>
            </div>
          </div>
        </div>
      )}

      {step === 'review' && (
        <div className={s.step} data-split>
          <div className={s.main}>
            <Button className={s.back} onPress={() => go('notice')}>
              {c.actions.back}
            </Button>
            <h1 ref={heading} tabIndex={-1} className={s.title}>
              {c.review.title}
            </h1>
            <p className={s.lead}>{c.review.summary}</p>
            <div className={s.filter} role="group" aria-label={`${c.labels.onlyChanged} / ${c.labels.allTerms}`}>
              <ToggleButton className={s.filterButton} isSelected={filter === 'changed'} onChange={() => setFilter('changed')}>
                {c.labels.onlyChanged} <span className={s.count}>{changed.length}</span>
              </ToggleButton>
              <ToggleButton className={s.filterButton} isSelected={filter === 'all'} onChange={() => setFilter('all')}>
                {c.labels.allTerms} <span className={s.count}>{terms.length}</span>
              </ToggleButton>
            </div>
            <div className={s.list}>
              <div className={s.columns} aria-hidden="true">
                <span />
                <span>
                  {c.labels.agreed} <small>{c.labels.revision} {AGREED.revision}</small>
                </span>
                <span>
                  {c.labels.now} <small>{c.labels.revision} {NOW.revision}</small>
                </span>
              </div>
              <ul className={s.terms} role="list">
                {listed.map((term) => (
                  <li key={term.id} className={s.term} data-changed={term.changed || undefined} data-total={term.id === 'total' || undefined}>
                    <p className={s.termLabel}>{c.terms[term.id]}</p>
                    <dl className={s.sides}>
                      <div className={s.side}>
                        <dt>{c.labels.agreed}</dt>
                        <dd>{term.changed ? <s className={s.value}>{show(term, 'agreed')}</s> : <span className={s.value}>{show(term, 'agreed')}</span>}</dd>
                      </div>
                      <div className={`${s.side} ${s.now}`}>
                        <dt>{c.labels.now}</dt>
                        <dd>
                          <span className={s.value}>{show(term, 'now')}</span>
                          <span className={s.mark}>{mark(term)}</span>
                        </dd>
                      </div>
                    </dl>
                    {term.id === 'fee' && <p className={s.reason}>{c.review.feeReason}</p>}
                  </li>
                ))}
              </ul>
              {filter === 'changed' && (
                <p className={s.rest}>
                  {c.labels.unchanged}: {unchanged.map((term) => c.terms[term.id]).join(', ')}
                </p>
              )}
            </div>
          </div>
          <div className={s.aside}>
            <dl className={s.facts}>
              <div>
                <dt>{c.actions.approve}</dt>
                <dd>
                  <span className={s.sub}>{c.review.ifApprove}</span>
                </dd>
              </div>
              <div>
                <dt>{c.actions.decline}</dt>
                <dd>
                  <span className={s.sub}>{c.review.ifDecline}</span>
                </dd>
              </div>
              <div>
                <dt>{c.labels.decideBy}</dt>
                <dd>
                  {c.times.decideBy}
                  <span className={s.sub}>{c.labels.decideByNote}</span>
                </dd>
              </div>
            </dl>
            <div className={s.bar}>
              <Button className="cb-action" onPress={() => go('approved')}>
                {c.actions.approve}
              </Button>
              <Button className="cb-action" onPress={() => go('declined')}>
                {c.actions.decline}
              </Button>
            </div>
          </div>
          <div className={s.after}>
            <Disclosure className={s.evidence}>
              <Heading level={2} className={s.evidenceHeading}>
                <Button slot="trigger" className={s.trigger}>
                  {c.evidence.toggle}
                  <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                    <rect x="2" y="9" width="16" height="2" fill="currentColor" />
                    <rect className={s.upright} x="9" y="2" width="2" height="16" fill="currentColor" />
                  </svg>
                </Button>
              </Heading>
              <DisclosurePanel>
                <div className={s.panel}>
                  <dl className={s.records}>
                    <div>
                      <dt>{c.evidence.source}</dt>
                      <dd>{c.evidence.sourceValue}</dd>
                    </div>
                    <div>
                      <dt>{c.evidence.observedAt}</dt>
                      <dd>{c.times.observedAt}</dd>
                    </div>
                    <div>
                      <dt>{c.evidence.operationId}</dt>
                      <dd>
                        <code>{ids.operation}</code>
                      </dd>
                    </div>
                    <div>
                      <dt>{c.evidence.offer}</dt>
                      <dd>
                        <code>{ids.offer}</code>, {c.labels.agreed}: {c.labels.revision} {AGREED.revision}, {c.labels.now}: {c.labels.revision} {NOW.revision}
                      </dd>
                    </div>
                    <div>
                      <dt>{c.evidence.receipt}</dt>
                      <dd>
                        <code>{ids.receipt}</code>
                      </dd>
                    </div>
                  </dl>
                  <div>
                    <h3 className={s.panelTitle}>{c.four.title}</h3>
                    <dl className={s.records}>
                      {answers.map((answer) => (
                        <div key={answer.axis}>
                          <dt>{answer.label}</dt>
                          <dd>
                            <code>{answer.value}</code> {answer.meaning}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  <div>
                    <h3 className={s.panelTitle}>{c.evidence.json}</h3>
                    <pre className={s.json} tabIndex={0} role="region" aria-label={c.evidence.json}>
                      <code>{projectionJson}</code>
                    </pre>
                  </div>
                </div>
              </DisclosurePanel>
            </Disclosure>
          </div>
        </div>
      )}

      {outcome && (
        <div className={s.step}>
          <div className={s.main}>
            <h1 ref={heading} tabIndex={-1} className={s.title}>
              {outcome.title}
            </h1>
            <p className={s.lead}>{outcome.body}</p>
            <Totals c={c} locale={locale} changed compact />
            {step === 'declined' && (
              <p className={`cb-a ${s.effect}`}>
                <strong className="cb-q">{c.axes.effect.label}</strong> <code>{axes.effect}</code> <span>{c.axes.effect.meaning}</span>
              </p>
            )}
            <p>
              <Button className="cb-action cb-action-quiet" onPress={() => go('notice')}>
                {c.actions.reset}
              </Button>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
