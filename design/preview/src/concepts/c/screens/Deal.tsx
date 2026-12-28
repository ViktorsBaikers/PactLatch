// The price moved after approval. Above the line what the owner agreed to, below it what the airline asks now; the latch between them stays open until the owner decides.
import { copy } from '../../shared/copy';
import { AGREED, DELTA, NOW, TERMS, agent, airline, money, type Locale } from '../../shared/fixture';
import { useStep } from '../../shared/flow';
import { words } from '../words';

export default function Deal({ locale }: { locale: Locale }) {
  const c = copy(locale);
  const w = words(locale);
  const { value: step, go, heading } = useStep();
  const decided = step === 'approved' || step === 'declined';
  const head = { notice: c.notice.title, review: c.review.title, approved: c.approved.title, declined: c.declined.title }[step];
  const body = { notice: [c.notice.noCharge, c.notice.needDecision], review: [c.review.summary], approved: [c.approved.body], declined: [c.declined.body] }[step];
  const fee = TERMS.find((term) => term.id === 'fee');
  return (
    <>
      <div className="held">
        <div className="container held__grid">
          <div className="held__text">
            <p className="rec__sim">
              <span className="tag">{c.sim}</span>
            </p>
            <h1 ref={heading} tabIndex={-1}>
              {head}
            </h1>
            {body.map((text) => (
              <p key={text} className="sub">
                {text}
              </p>
            ))}
            {step === 'notice' && (
              <div className="acts">
                <button type="button" className="btn" onClick={() => go('review')}>
                  {c.actions.review}
                </button>
                <button type="button" className="btn" onClick={() => go('declined')}>
                  {c.actions.decline}
                </button>
              </div>
            )}
            {decided && (
              <div className="acts">
                <button type="button" className="btn" onClick={() => go('notice')}>
                  {c.actions.reset}
                </button>
              </div>
            )}
          </div>
          <figure className="sum" data-slot="agreed" data-kind="product" data-alt={w.agreedAlt}>
            <p className="sum__label">
              <span>{c.labels.agreed}</span>
              <span>{c.terms.total}</span>
            </p>
            <p className="sum__amount num">{money(AGREED.total, locale)}</p>
            <p className="sum__meta">
              {c.labels.revision} {AGREED.revision}, {c.times.agreedAt}
            </p>
          </figure>
        </div>
      </div>
      <div className="board">
        <div className="container dec__grid">
          <figure className="sum dec__now" data-slot="now" data-kind="product" data-alt={w.nowAlt}>
            <p className="latch latch--status" data-state={step === 'approved' ? 'on' : 'paused'}>
              <span className="latch__bolt" aria-hidden="true" />
              <span>{step === 'approved' ? w.latched : step === 'declined' ? w.refused : w.pending}</span>
            </p>
            <p className="sum__label">
              <span>{c.labels.now}</span>
              <span>{c.terms.total}</span>
            </p>
            <p className="sum__amount num">{money(NOW.total, locale)}</p>
            <p className="sum__meta">
              {c.labels.difference} {money(DELTA, locale, true)}
            </p>
            <p className="sum__meta">
              {c.labels.revision} {NOW.revision}, {c.times.observedAt}
            </p>
            {!decided && (
              <p className="sum__meta">
                {c.labels.decideBy} {c.times.decideBy}. {c.labels.decideByNote}
              </p>
            )}
          </figure>
          <div className="dec__more">
            {step === 'review' && fee && (
              <>
                <section aria-labelledby="changed">
                  <h2 id="changed">{c.labels.changed}</h2>
                  <div className="pair">
                    <h3>{c.terms.fee}</h3>
                    <p className="pair__side">
                      <span>{c.labels.agreed}</span>
                      <span className="pair__num num">{money(fee.agreed ?? 0, locale)}</span>
                    </p>
                    <p className="pair__rule">
                      <span className="tag">
                        {c.labels.difference} {money(DELTA, locale, true)}
                      </span>
                    </p>
                    <p className="pair__side">
                      <span>{c.labels.now}</span>
                      <span className="pair__num num">{money(fee.now ?? 0, locale)}</span>
                    </p>
                    <p className="pair__why">{c.review.feeReason}</p>
                  </div>
                </section>
                <section aria-labelledby="unchanged">
                  <h2 id="unchanged">{c.labels.unchanged}</h2>
                  <dl className="facts">
                    {TERMS.filter((term) => !term.changed).map((term) => (
                      <div key={term.id}>
                        <dt>{c.terms[term.id]}</dt>
                        <dd className="num">{term.agreed === undefined ? c.termValues[term.id as keyof typeof c.termValues] : money(term.agreed, locale)}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              </>
            )}
            <section aria-labelledby="flight">
              <h2 id="flight">{c.labels.flight}</h2>
              <p className="dec__lead">{c.flight.route}</p>
              <dl className="facts">
                <div>
                  <dt>{c.labels.recipient}</dt>
                  <dd>
                    {airline.name} <span className="code note">{airline.domain}</span>
                  </dd>
                </div>
                <div>
                  <dt>{c.labels.departs}</dt>
                  <dd>{c.flight.departs}</dd>
                </div>
                <div>
                  <dt>{c.labels.arrives}</dt>
                  <dd>{c.flight.arrives}</dd>
                </div>
              </dl>
            </section>
            {step === 'review' && (
              <section aria-labelledby="agent">
                <h2 id="agent">{c.labels.agent}</h2>
                <p className="dec__lead">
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
            )}
          </div>
          {step === 'review' && (
            <div className="dec__choice">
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
              <button type="button" className="who__reset" onClick={() => go('notice')}>
                {c.actions.back}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
