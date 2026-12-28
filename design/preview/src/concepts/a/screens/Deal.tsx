// The flight approval. The second ink marks what changed: Agreed stays blue on the stock, Now lands on the pink plate.
import type { ReactNode } from 'react';
import { copy, type Copy } from '../../shared/copy';
import { AGREED, DELTA, NOW, TERMS, agent, airline, money, type Locale, type Term } from '../../shared/fixture';
import { useStep } from '../../shared/flow';

// Facts that did not change are set as running text, a label and its value at a time, never as rows to fill.
function Run({ items }: { items: [string, ReactNode][] }) {
  return (
    <p className="run">
      {items.map(([label, value]) => (
        <span key={label}>
          <span className="run__k">{label}:</span> <span className="run__v">{value}</span>.{' '}
        </span>
      ))}
    </p>
  );
}

export default function Deal({ locale }: { locale: Locale }) {
  const c = copy(locale);
  const { value: step, go, heading } = useStep();
  const pair = (t: Term) => (
    <div key={t.id} className="pair">
      <dt>{c.terms[t.id]}</dt>
      <dd>
        <span className="pair__tag">{c.labels.agreed}</span>
        <span className="pair__value">{money(t.agreed ?? 0, locale)}</span>
      </dd>
      <dd className="pair__now on-plate">
        <span className="pair__tag">{c.labels.now}</span>
        <span className="pair__value">{money(t.now ?? 0, locale)}</span>
      </dd>
    </div>
  );
  const changed = TERMS.filter((t) => t.changed);
  const difference = <p className="stamp num">{`${c.labels.difference} ${money(DELTA, locale, true)}`}</p>;
  const revision = `${c.labels.revision} ${NOW.revision}`;

  if (step === 'notice')
    return (
      <section className="step step--split">
        <p className="sheet__sim">{c.sim}</p>
        <h1 ref={heading} tabIndex={-1}>
          {c.notice.title}
        </h1>
        <div className="step__object">
          <dl className="pairs pairs--lead">{changed.slice(-1).map(pair)}</dl>
          {difference}
        </div>
        <p className="step__say">
          {c.notice.noCharge} {c.notice.needDecision}
        </p>
        <div className="step__acts">
          <button type="button" className="btn btn--quiet" onClick={() => go('review')}>
            {c.actions.review}
          </button>
          <button type="button" className="btn btn--quiet" onClick={() => go('declined')}>
            {c.actions.decline}
          </button>
        </div>
      </section>
    );

  if (step === 'approved' || step === 'declined')
    return (
      <section className={step === 'approved' ? 'step step--split step--end on-plate' : 'step step--split step--end'}>
        <p className="sheet__sim">{c.sim}</p>
        <h1 ref={heading} tabIndex={-1}>
          {c[step].title}
        </h1>
        <div className="step__object">
          <p className="pair__tag">{revision}</p>
          <p className="pair__value poster">{step === 'approved' ? money(NOW.total, locale) : <s>{money(NOW.total, locale)}</s>}</p>
          {step === 'declined' && <p className="stamp">{c.notice.noCharge}</p>}
        </div>
        <p className="step__say">{c[step].body}</p>
        <div className="step__acts">
          <button type="button" className="btn btn--quiet" onClick={() => go('notice')}>
            {c.actions.reset}
          </button>
        </div>
      </section>
    );

  return (
    <section className="step step--review">
      <p className="sheet__sim">{c.sim}</p>
      <h1 ref={heading} tabIndex={-1}>
        {c.review.title}
      </h1>
      <p className="step__say">{c.review.summary}</p>
      <div className="review">
        <section aria-labelledby="changed">
          <h2 id="changed">{c.labels.changed}</h2>
          <dl className="pairs">{changed.map(pair)}</dl>
          {difference}
          <p className="run">{c.review.feeReason}</p>
          <Run
            items={[
              [`${c.labels.revision} ${AGREED.revision}`, c.times.agreedAt],
              [revision, c.times.observedAt],
            ]}
          />
        </section>
        <section aria-labelledby="unchanged">
          <h2 id="unchanged">{c.labels.unchanged}</h2>
          <Run
            items={TERMS.filter((t) => !t.changed).map((t): [string, ReactNode] => [
              c.terms[t.id],
              t.agreed === undefined ? c.termValues[t.id as keyof Copy['termValues']] : money(t.agreed, locale),
            ])}
          />
        </section>
        <section aria-labelledby="flight">
          <h2 id="flight">{c.labels.flight}</h2>
          <p className="run__title">{c.flight.route}</p>
          <Run
            items={[
              [c.labels.departs, c.flight.departs],
              [c.labels.arrives, c.flight.arrives],
            ]}
          />
        </section>
        <section aria-labelledby="who">
          <h2 id="who">{c.labels.agent}</h2>
          <p className="run">
            <span className="run__v">{agent.name}</span>. {c.labels.actingFor}. <span className="run__k">{c.labels.instance}:</span>{' '}
            <span className="run__v">{c.instances[airline.instance as keyof Copy['instances']]}</span>.{' '}
            <span className="run__k">{c.labels.recipient}:</span> <span className="run__v">{airline.name}</span>,{' '}
            <span className="code">{airline.domain}</span>. {c.labels.knownAs} <span className="code bracket">{airline.link}</span>.{' '}
            <span className="run__k">{c.labels.authority}:</span> {c.labels.authorityValue}
          </p>
        </section>
        <section className="decide" aria-labelledby="decide">
          <h2 id="decide">{c.labels.decideBy}</h2>
          <p>
            <span className="decide__time num">{c.times.decideBy}</span> <span className="note">{c.labels.decideByNote}</span>
          </p>
          <div className="choice">
            <button type="button" className="btn btn--primary" onClick={() => go('approved')}>
              {c.actions.approve}
            </button>
            <p>{c.review.ifApprove}</p>
          </div>
          <div className="choice">
            <button type="button" className="btn btn--quiet" onClick={() => go('declined')}>
              {c.actions.decline}
            </button>
            <p>{c.review.ifDecline}</p>
          </div>
          <button type="button" className="btn btn--text" onClick={() => go('notice')}>
            {c.actions.back}
          </button>
        </section>
      </div>
    </section>
  );
}
