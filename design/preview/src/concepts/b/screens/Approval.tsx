// The flight approval in four steps. Focus moves to the step's heading and never to a paying action.
import { copy } from '../../shared/copy';
import { agent, airline, href, type Locale } from '../../shared/fixture';
import { useStep } from '../../shared/flow';
import Terms from '../page/Terms';

export default function Approval({ locale }: { locale: Locale }) {
  const c = copy(locale);
  const { value: step, go, heading } = useStep();
  const title = { notice: c.notice.title, review: c.review.title, approved: c.approved.title, declined: c.declined.title }[step];
  return (
    <div className="screen flow" data-step={step}>
      <header className="screen__head">
        <h1 ref={heading} tabIndex={-1}>
          {title}
        </h1>
        <p className="screen__meta">
          <span className="chip">{c.sim}</span>
          {airline.name}, {c.flight.route}
        </p>
      </header>
      {step === 'notice' && (
        <>
          <p className="flow__lead">
            {c.notice.noCharge} {c.notice.needDecision}
          </p>
          <Terms locale={locale} note={c.review.summary} short />
          <p className="screen__meta">
            {c.labels.decideBy} {c.times.decideBy}. {c.labels.decideByNote}
          </p>
          <div className="flow__acts">
            <button type="button" className="btn" onClick={() => go('review')}>
              {c.actions.review}
            </button>
            <button type="button" className="btn" onClick={() => go('declined')}>
              {c.actions.decline}
            </button>
          </div>
        </>
      )}
      {step === 'review' && (
        <>
          <p className="flow__lead">{c.review.summary}</p>
          <Terms locale={locale} note={c.review.feeReason} />
          <div className="facts">
            <section className="panel">
              <h2>{c.labels.agent}</h2>
              <dl>
                <div>
                  <dt>{c.labels.agent}</dt>
                  <dd>
                    {agent.name} <span className="note">{c.labels.actingFor}</span>
                  </dd>
                </div>
                <div>
                  <dt>{c.labels.instance}</dt>
                  <dd>{c.instances[airline.instance as keyof typeof c.instances]}</dd>
                </div>
                <div>
                  <dt>{c.labels.knownAs}</dt>
                  <dd className="measured">{airline.link}</dd>
                </div>
                <div>
                  <dt>{c.labels.authority}</dt>
                  <dd>{c.labels.authorityValue}</dd>
                </div>
              </dl>
            </section>
            <section className="panel">
              <h2>{c.labels.flight}</h2>
              <dl>
                <div>
                  <dt>{c.labels.flight}</dt>
                  <dd>{c.flight.route}</dd>
                </div>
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
                    {airline.name} <span className="note measured">{airline.domain}</span>
                  </dd>
                </div>
                <div>
                  <dt>{c.labels.decideBy}</dt>
                  <dd>
                    {c.times.decideBy} <span className="note">{c.labels.decideByNote}</span>
                  </dd>
                </div>
              </dl>
            </section>
          </div>
          <section className="panel">
            <h2>{c.notice.needDecision}</h2>
            <div className="choice">
              <div className="choice__cell">
                <p>{c.review.ifApprove}</p>
                <button type="button" className="btn btn--primary" onClick={() => go('approved')}>
                  {c.actions.approve}
                </button>
              </div>
              <div className="choice__cell">
                <p>{c.review.ifDecline}</p>
                <button type="button" className="btn" onClick={() => go('declined')}>
                  {c.actions.decline}
                </button>
              </div>
            </div>
          </section>
          <button type="button" className="back" onClick={() => go('notice')}>
            {c.actions.back}
          </button>
        </>
      )}
      {(step === 'approved' || step === 'declined') && (
        <>
          <p className="flow__lead">{c[step].body}</p>
          <Terms locale={locale} note={step === 'approved' ? c.review.feeReason : c.notice.noCharge} short />
          <div className="flow__acts">
            <button type="button" className="btn" onClick={() => go('notice')}>
              {c.actions.reset}
            </button>
            <a className="btn" href={href(locale, 'b', 'passport')}>
              {c.passport.title}
            </a>
          </div>
        </>
      )}
    </div>
  );
}
