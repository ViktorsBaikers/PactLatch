// The approval as one slip: notice, review with the new decision, then the stamped outcome.
import { Button, Disclosure, DisclosurePanel, Heading } from 'react-aria-components';
import { AGREED, NOW, agent, axes, ids, projectionJson, terms, type Locale } from '../shared/fixture';
import { copy } from '../shared/copy';
import { useStep } from '../shared/flow';
import { Chevron, MoneyLine, SlipHead, TextLine } from './Slip';
import s from './slip.module.css';

export default function Flow({ locale }: { locale: Locale }) {
  const t = copy(locale);
  const { value: step, go, heading } = useStep();
  const outcome = step === 'approved' ? t.approved : step === 'declined' ? t.declined : null;
  const total = terms.filter((term) => term.id === 'total');
  const answers = [
    { ...t.axes.state, value: axes.state },
    { ...t.axes.verification, value: axes.verification },
    { ...t.axes.delivery, value: axes.delivery },
    { ...t.axes.effect, value: axes.effect },
  ];
  return (
    <div className={s.board}>
      <div className={s.stack}>
        <section className={s.slip} aria-labelledby="ca-step">
          <SlipHead t={t} mark={`${t.labels.revision} ${NOW.revision}`} />
          {step === 'notice' && (
            <>
              <h1 id="ca-step" ref={heading} tabIndex={-1} className={s.title}>
                {t.notice.title}
              </h1>
              <p className={s.strong}>{t.notice.noCharge}</p>
              <p>{t.notice.needDecision}</p>
            </>
          )}
          {step === 'review' && (
            <>
              <h1 id="ca-step" ref={heading} tabIndex={-1} className={s.title}>
                {t.review.title}
              </h1>
              <p>{t.review.summary}</p>
            </>
          )}
          {outcome && (
            <h1 id="ca-step" ref={heading} tabIndex={-1} className={s.stamp}>
              {outcome.title}
            </h1>
          )}
          <div aria-live="polite" className={s.live}>
            {outcome && <p>{outcome.body}</p>}
          </div>

          <div className={s.lines}>
            {(step === 'review' ? terms : total).map((term) =>
              term.kind === 'money' ? (
                <MoneyLine key={term.id} term={term} mode={step === 'approved' ? 'now' : 'pair'} level={2} t={t} locale={locale} reason={term.id === 'fee' ? t.review.feeReason : undefined} />
              ) : (
                <TextLine key={term.id} term={term} t={t} />
              ),
            )}
          </div>

          {!outcome && (
            <dl className={s.field}>
              <dt className={s.cap}>{t.labels.decideBy}</dt>
              <dd>
                <span className="ca-num">{t.times.decideBy}</span>
                <span>{t.labels.decideByNote}</span>
              </dd>
            </dl>
          )}

          <div className={s.foot}>
            {step === 'notice' && (
              <>
                <Button className="ca-btn" onPress={() => go('review')}>
                  {t.actions.review}
                </Button>
                <Button className="ca-btn" onPress={() => go('declined')}>
                  {t.actions.decline}
                </Button>
              </>
            )}
            {step === 'review' && (
              <>
                <div className={s.choice}>
                  <p>{t.review.ifApprove}</p>
                  <Button className="ca-btn" onPress={() => go('approved')}>
                    {t.actions.approve}
                  </Button>
                </div>
                <div className={s.choice}>
                  <p>{t.review.ifDecline}</p>
                  <Button className="ca-btn" onPress={() => go('declined')}>
                    {t.actions.decline}
                  </Button>
                </div>
                <Button className={`${s.textBtn} ${s.wide}`} onPress={() => go('notice')}>
                  {t.actions.back}
                </Button>
              </>
            )}
            {outcome && (
              <Button className={`ca-btn ${s.wide}`} onPress={() => go('notice')}>
                {t.actions.reset}
              </Button>
            )}
          </div>
        </section>
        <p className={s.under}>
          <code>{ids.operation}</code> · <code>{ids.offer}</code>
        </p>
      </div>

      <div className={s.side}>
        <dl className={s.fields}>
          <div>
            <dt>{t.labels.agent}</dt>
            <dd>
              <strong>{agent}</strong>
              <span>{t.labels.actingFor}</span>
            </dd>
          </div>
          <div>
            <dt>{t.labels.permission}</dt>
            <dd>{t.labels.permissionNote}</dd>
          </div>
          <div>
            <dt>{t.labels.flight}</dt>
            <dd>{t.flight.route}</dd>
          </div>
          <div>
            <dt>{t.labels.departs}</dt>
            <dd className="ca-num">{t.flight.departs}</dd>
          </div>
          <div>
            <dt>{t.labels.arrives}</dt>
            <dd className="ca-num">{t.flight.arrives}</dd>
          </div>
        </dl>

        <Disclosure className={s.evidence}>
          <Heading level={2} className={s.lineHead}>
            <Button slot="trigger" className={s.evBtn}>
              {t.evidence.toggle}
              <Chevron />
            </Button>
          </Heading>
          <DisclosurePanel>
            <div className={s.evBody}>
              <dl className={s.fields}>
                <div>
                  <dt>{t.evidence.source}</dt>
                  <dd>{t.evidence.sourceValue}</dd>
                </div>
                <div>
                  <dt>{t.evidence.observedAt}</dt>
                  <dd className="ca-num">{t.times.observedAt}</dd>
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
                    <code>{ids.offer}</code>
                    <span>
                      {t.labels.revision} {AGREED.revision} → {NOW.revision}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>{t.evidence.receipt}</dt>
                  <dd>
                    <code>{ids.receipt}</code>
                  </dd>
                </div>
                {answers.map((answer) => (
                  <div key={answer.label}>
                    <dt>{answer.label}</dt>
                    <dd>
                      <code>{answer.value}</code>
                      <span>{answer.meaning}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <p className={s.cap}>{t.evidence.json}</p>
              <pre className={s.pre} tabIndex={0} role="region" aria-label={t.evidence.json}>
                <code>{projectionJson}</code>
              </pre>
            </div>
          </DisclosurePanel>
        </Disclosure>
      </div>
    </div>
  );
}
