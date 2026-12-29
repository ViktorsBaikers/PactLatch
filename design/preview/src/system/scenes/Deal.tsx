// The price moved after approval. This walks the decision: the notice, the comparison, and what each answer leaves behind.
// The seal of the terms beside it is static markup; this writes the step onto it.
import { useEffect } from 'react';
import { copy } from '../shared/copy';
import { TERMS, agent, airline, money, type Locale } from '../shared/fixture';
import { useStep } from '../shared/flow';

export default function Deal({ locale, target }: { locale: Locale; target: string }) {
  const c = copy(locale);
  const { value: step, go, heading } = useStep();
  useEffect(() => {
    document.getElementById(target)?.setAttribute('data-step', step);
  }, [target, step]);
  const head = { notice: c.notice.title, review: c.review.title, approved: c.approved.title, declined: c.declined.title }[step];
  const body = { notice: [c.notice.noCharge, c.notice.needDecision], review: [c.review.summary, c.review.feeReason], approved: [c.approved.body], declined: [c.declined.body] }[step];
  const by = (
    <p className="deal__by">
      {c.labels.decideBy} {c.times.decideBy}. {c.labels.decideByNote}
    </p>
  );
  return (
    <div className="deal__text">
      <div className="deal__head">
        <h1 ref={heading} tabIndex={-1}>
          {head}
        </h1>
        {body.map((text) => (
          <p key={text}>{text}</p>
        ))}
      </div>
      <div className="deal__rest">
        {step === 'notice' && (
          <>
            <p className="deal__route">{c.flight.route}</p>
            <div className="acts">
              <button type="button" className="btn btn--primary" onClick={() => go('review')}>
                {c.actions.review}
              </button>
              <button type="button" className="btn" onClick={() => go('declined')}>
                {c.actions.decline}
              </button>
            </div>
            {by}
          </>
        )}
        {step === 'review' && (
          <>
            <table className="cmp cmp--sum">
              <caption className="visually-hidden">{c.review.title}</caption>
              <thead>
                <tr>
                  <td />
                  <th scope="col">{c.labels.agreed}</th>
                  <th scope="col">{c.labels.now}</th>
                </tr>
              </thead>
              <tbody>
                {TERMS.map((term) => (
                  <tr key={term.id} data-changed={term.changed ? '' : undefined}>
                    <th scope="row">{c.terms[term.id]}</th>
                    {term.agreed === undefined || term.now === undefined ? (
                      <td colSpan={2}>{c.termValues[term.id as keyof typeof c.termValues]}</td>
                    ) : (
                      <>
                        <td>{money(term.agreed, locale)}</td>
                        <td>{money(term.now, locale)}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="pairs">
              <section aria-labelledby="flight">
                <h2 id="flight">{c.labels.flight}</h2>
                <p>{c.flight.route}</p>
                <dl className="facts">
                  <div>
                    <dt>{c.labels.departs}</dt>
                    <dd>{c.flight.departs}</dd>
                  </div>
                  <div>
                    <dt>{c.labels.arrives}</dt>
                    <dd>{c.flight.arrives}</dd>
                  </div>
                  <div>
                    <dt>{c.labels.recipient}</dt>
                    <dd>
                      {airline.name} <span className="code note">{airline.domain}</span>
                    </dd>
                  </div>
                </dl>
              </section>
              <section aria-labelledby="agent">
                <h2 id="agent">{c.labels.agent}</h2>
                <p>
                  {agent.name} <span className="note">{c.labels.actingFor}</span>
                </p>
                <dl className="facts">
                  <div>
                    <dt>{c.labels.instance}</dt>
                    <dd>{c.instances[airline.instance as keyof typeof c.instances]}</dd>
                  </div>
                  <div>
                    <dt>{c.labels.knownAs}</dt>
                    <dd className="code">{airline.link}</dd>
                  </div>
                  <div>
                    <dt>{c.labels.authority}</dt>
                    <dd>{c.labels.authorityValue}</dd>
                  </div>
                </dl>
              </section>
            </div>
            <div className="choices">
              <div className="choice">
                <button type="button" className="btn btn--primary" onClick={() => go('approved')}>
                  {c.actions.approve}
                </button>
                <p>{c.review.ifApprove}</p>
              </div>
              <div className="choice">
                <button type="button" className="btn" onClick={() => go('declined')}>
                  {c.actions.decline}
                </button>
                <p>{c.review.ifDecline}</p>
              </div>
              {by}
              <button type="button" className="quiet" onClick={() => go('notice')}>
                {c.actions.back}
              </button>
            </div>
          </>
        )}
        {(step === 'approved' || step === 'declined') && (
          <div className="acts">
            <button type="button" className="btn" onClick={() => go('notice')}>
              {c.actions.reset}
            </button>
          </div>
        )}
        <p className="sim">{c.simNote}</p>
      </div>
    </div>
  );
}
