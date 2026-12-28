// Parts of the slip shared by the home demo and the approval.
import { Button, Disclosure, DisclosurePanel, Heading } from 'react-aria-components';
import { AGREED, NOW, amount, money, recipient, type Locale, type Term } from '../shared/fixture';
import type { Copy } from '../shared/copy';
import s from './slip.module.css';

export const Chevron = () => (
  <svg className={s.chev} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
  </svg>
);

const Check = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
    <path d="M2.5 8.5 6 12l7.5-8" fill="none" stroke="currentColor" strokeWidth="2" />
  </svg>
);

// One half of the latch. The right half is the same piece turned around, so the two hook into each other.
const LatchPiece = ({ side }: { side: 'l' | 'r' }) => (
  <span className={`${s.lp} ${side === 'l' ? s.lpL : s.lpR}`} aria-hidden="true">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
      <path d="M100 14V0H0v100h55" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" vectorEffect="non-scaling-stroke" />
    </svg>
  </span>
);

export function SlipHead({ t, mark, stamp = false }: { t: Copy; mark: string; stamp?: boolean }) {
  return (
    <div className={s.head}>
      <div>
        <p className={s.cap}>{t.labels.recipient}</p>
        <p className={s.merchant}>{recipient.name}</p>
      </div>
      <p className={stamp ? s.mark : s.rev}>{mark}</p>
      <div className={s.headMore}>
        <p className={s.domain}>
          <Check />
          <span className={s.cap}>{t.labels.verifiedDomain}</span> <code>{recipient.domain}</code>
        </p>
        <p className={s.route}>{t.flight.route}</p>
      </div>
    </div>
  );
}

const Status = ({ changed, t }: { changed: boolean; t: Copy }) => (
  <span className={changed ? s.tagChanged : s.tagSame}>{changed ? t.labels.changed : t.labels.unchanged}</span>
);

function Pair({ agreed, now, changed, t, mono = false, big = false }: { agreed: string; now: string; changed: boolean; t: Copy; mono?: boolean; big?: boolean }) {
  const num = mono ? 'ca-num ' : '';
  return (
    <span className={s.pair}>
      <span className={s.cell}>
        <span className={s.cap}>{t.labels.agreed} </span>
        {changed ? <s className={`${num}${s.was}`}>{agreed}</s> : <span className={`${num}${s.val}`}>{agreed}</span>}
      </span>
      <span className={s.cell}>
        <span className={s.cap}>{t.labels.now} </span>
        <span className={`${num}${changed ? (big ? s.big : s.nowChanged) : s.val}`}>{now}</span>
      </span>
    </span>
  );
}

// agreed: only the agreed value. pair: agreed against now. now: only the current value.
export type Mode = 'agreed' | 'pair' | 'now';

export function MoneyLine({ term, mode, level, t, locale, reason }: { term: Term; mode: Mode; level: 2 | 3; t: Copy; locale: Locale; reason?: string }) {
  const total = term.id === 'total';
  const changed = mode === 'pair' && term.changed;
  const agreed = money(term.agreed ?? 0, locale);
  const now = money(term.now ?? 0, locale);
  const revision = mode === 'agreed' ? AGREED : NOW;
  return (
    <Disclosure className={s.line}>
      <Heading level={level} className={s.lineHead}>
        <Button slot="trigger" className={[s.lineBtn, total && s.latch, total && changed && s.open].filter(Boolean).join(' ')}>
          {total && <LatchPiece side="l" />}
          {total && <LatchPiece side="r" />}
          <span className={s.lineTop}>
            <span className={s.term}>{t.terms[term.id]} </span>
            {mode === 'pair' && <Status changed={changed} t={t} />}
            <Chevron />
          </span>
          {mode === 'pair' ? (
            <Pair agreed={agreed} now={now} changed={changed} t={t} mono big={total} />
          ) : (
            <span className={`ca-num ${total ? s.big : s.val}`}>{mode === 'agreed' ? agreed : now}</span>
          )}
          {changed && (
            <span className={s.delta}>
              {t.labels.difference} <span className="ca-num">{money((term.now ?? 0) - (term.agreed ?? 0), locale, true)}</span>
            </span>
          )}
        </Button>
      </Heading>
      {changed && reason && <p className={s.reason}>{reason}</p>}
      <DisclosurePanel>
        <dl className={s.origin}>
          {mode !== 'now' && (
            <div>
              <dt>
                {t.labels.agreed} · {t.labels.revision} {AGREED.revision} · {t.times.agreedAt}
              </dt>
              <dd className="ca-num">{agreed}</dd>
            </div>
          )}
          {mode !== 'agreed' && (
            <div>
              <dt>
                {t.labels.now} · {t.labels.revision} {NOW.revision} · {t.times.observedAt}
              </dt>
              <dd className="ca-num">{now}</dd>
            </div>
          )}
          {total && (
            <div>
              <dt>
                {t.terms.fare} + {t.terms.fee}
              </dt>
              <dd className="ca-num">
                {amount(revision.fare, locale)} + {amount(revision.fee, locale)}
              </dd>
            </div>
          )}
          <div>
            <dt>{t.evidence.source}</dt>
            <dd>{t.evidence.sourceValue}</dd>
          </div>
        </dl>
      </DisclosurePanel>
    </Disclosure>
  );
}

export function TextLine({ term, t }: { term: Term; t: Copy }) {
  const value = t.termValues[term.id as keyof Copy['termValues']];
  return (
    <div className={s.line}>
      <div className={s.textLine}>
        <span className={s.lineTop}>
          <span className={s.term}>{t.terms[term.id]} </span>
          <Status changed={false} t={t} />
        </span>
        <Pair agreed={value} now={value} changed={false} t={t} />
      </div>
    </div>
  );
}
