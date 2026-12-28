// Approval of the changed offer: the notice, the read-back with the new decision, and the two outcomes.
import { Button, Disclosure, DisclosurePanel, Heading } from 'react-aria-components';
import { copy } from '../shared/copy';
import { AGREED, DELTA, NOW, axes, ids, money, projectionJson, type Locale } from '../shared/fixture';
import { useStep } from '../shared/flow';
import Readback from './Readback';
import s from './Flow.module.css';

const ANSWERS = ['state', 'verification', 'delivery', 'effect'] as const;

export default function Flow({ locale }: { locale: Locale }) {
  const t = copy(locale);
  const { value: step, go, heading } = useStep();

  // The status region stays mounted across steps, so an outcome is announced when it arrives.
  const status = (
    <p className="cc-vh" role="status">
      {step === 'approved' || step === 'declined' ? t[step].title : ''}
    </p>
  );

  if (step === 'approved' || step === 'declined') {
    return (
      <div className={s.outcome}>
        {status}
        <h1 ref={heading} tabIndex={-1}>
          {t[step].title}
        </h1>
        <p>{t[step].body}</p>
        <dl className={`${s.rows} ${s.record}`}>
          {step === 'approved' && (
            <div>
              <dt>{t.labels.agreed}</dt>
              <dd>
                <s>{money(AGREED.total, locale)}</s>, {t.labels.now} <strong>{money(NOW.total, locale)}</strong>
              </dd>
            </div>
          )}
          <div>
            <dt>{t.evidence.offer}</dt>
            <dd>
              <code>{ids.offer}</code> {t.labels.revision} {NOW.revision}
            </dd>
          </div>
          <div>
            <dt>{t.evidence.operationId}</dt>
            <dd>
              <code>{ids.operation}</code>
            </dd>
          </div>
        </dl>
        <Button className="cc-btn cc-btn-quiet" onPress={() => go('notice')}>
          {t.actions.reset}
        </Button>
      </div>
    );
  }

  const review = step === 'review';
  return (
    <div className={s.flow}>
      {status}
      <div className={s.head}>
        <h1 ref={heading} tabIndex={-1}>
          {review ? t.review.title : t.notice.title}
        </h1>
        {review ? (
          <p>{t.review.summary}</p>
        ) : (
          <p>
            <strong>{t.notice.noCharge}</strong> {t.notice.needDecision}
          </p>
        )}
        <dl className={s.totals}>
          <div>
            <dt>{t.labels.agreed}</dt>
            <dd>
              <s>{money(AGREED.total, locale)}</s>
            </dd>
          </div>
          <div>
            <dt>{t.labels.now}</dt>
            <dd className={s.now}>{money(NOW.total, locale)}</dd>
          </div>
          <div>
            <dt>{t.labels.difference}</dt>
            <dd>{money(DELTA, locale, true)}</dd>
          </div>
        </dl>
      </div>

      <Readback locale={locale} changed detail={review} openSame={review} />

      <div className={s.decision}>
        <p className={s.deadline}>
          <strong>{t.labels.decideBy}</strong> {t.times.decideBy}. {t.labels.decideByNote}
        </p>
        <div className={s.answers}>
          <div className={s.answer}>
            {review ? (
              <Button className="cc-btn" onPress={() => go('approved')}>
                {t.actions.approve}
              </Button>
            ) : (
              <Button className="cc-btn" onPress={() => go('review')}>
                {t.actions.review}
              </Button>
            )}
            {review && <p>{t.review.ifApprove}</p>}
          </div>
          <div className={s.answer}>
            <Button className="cc-btn" onPress={() => go('declined')}>
              {t.actions.decline}
            </Button>
            <p>{t.review.ifDecline}</p>
          </div>
        </div>
        {review && (
          <Button className="cc-textbtn" onPress={() => go('notice')}>
            {t.actions.back}
          </Button>
        )}
      </div>

      {review && (
        <Disclosure className={s.evidence}>
          <Heading level={2} className={s.evidenceHead}>
            <Button slot="trigger" className={s.trigger}>
              <svg className={s.chevron} viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
                <path d="M4 1.5 8.5 6 4 10.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
              {t.evidence.toggle}
            </Button>
          </Heading>
          <DisclosurePanel>
            <div className={s.panel}>
              <dl className={s.rows}>
                <div>
                  <dt>{t.evidence.source}</dt>
                  <dd>{t.evidence.sourceValue}</dd>
                </div>
                <div>
                  <dt>{t.evidence.observedAt}</dt>
                  <dd>{t.times.observedAt}</dd>
                </div>
                <div>
                  <dt>{t.evidence.operationId}</dt>
                  <dd>
                    <code>{ids.operation}</code>
                  </dd>
                </div>
                <div>
                  <dt>{t.evidence.offer}</dt>
                  <dd>
                    <code>{ids.offer}</code> {t.labels.revision} {AGREED.revision} ({t.labels.agreed}), {t.labels.revision} {NOW.revision} ({t.labels.now})
                  </dd>
                </div>
                <div>
                  <dt>{t.evidence.receipt}</dt>
                  <dd>
                    <code>{ids.receipt}</code>
                  </dd>
                </div>
              </dl>
              <dl className={s.rows}>
                {ANSWERS.map((name) => (
                  <div key={name}>
                    <dt>{t.axes[name].label}</dt>
                    <dd>
                      <code>{axes[name]}</code> {t.axes[name].meaning}
                    </dd>
                  </div>
                ))}
              </dl>
              <pre className="cc-pre" tabIndex={0} role="region" aria-label={t.evidence.json}>
                <code>{projectionJson}</code>
              </pre>
            </div>
          </DisclosurePanel>
        </Disclosure>
      )}
    </div>
  );
}
