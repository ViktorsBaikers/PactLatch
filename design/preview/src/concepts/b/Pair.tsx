import type { Copy } from '../shared/copy';
import { AGREED, CURRENCY, DELTA, NOW, amount, money, type Locale } from '../shared/fixture';
import s from './Pair.module.css';

interface Props {
  c: Copy;
  locale: Locale;
  // false: the second edition still equals the first
  changed: boolean;
  animate?: boolean;
  compact?: boolean;
}

// The two editions of the total as one pair: Agreed beside Now, or Agreed above Now when the space is narrow.
export function Totals({ c, locale, changed, animate, compact }: Props) {
  const now = changed ? NOW : AGREED;
  const agreed = amount(AGREED.total, locale);
  return (
    <div className={s.pair} data-compact={compact || undefined}>
      <dl className={s.totals}>
        <div className={s.side}>
          <dt className={s.label}>
            <span>{c.labels.agreed}</span>
            <span className={s.revision}>
              {c.labels.revision} {AGREED.revision}
            </span>
          </dt>
          <dd>
            <span className={s.amount}>
              {changed ? <s className={s.figure}>{agreed}</s> : <span className={s.figure}>{agreed}</span>}
              <span className={s.currency}> {CURRENCY}</span>
            </span>
            <span className={s.note}>{c.times.agreedAt}</span>
          </dd>
        </div>
        <div className={`${s.side} ${s.now}`} data-changed={changed || undefined} data-animate={animate || undefined}>
          <dt className={s.label}>
            <span>{c.labels.now}</span>
            <span className={s.revision}>
              {c.labels.revision} {now.revision}
            </span>
          </dt>
          <dd>
            <span className={s.amount}>
              <span className={s.figure}>{amount(now.total, locale)}</span>
              <span className={s.currency}> {CURRENCY}</span>
            </span>
            <span className={s.status}>{changed ? `${c.labels.changed} ${money(DELTA, locale, true)}` : c.labels.unchanged}</span>
            {changed && <span className={s.note}>{c.times.observedAt}</span>}
          </dd>
        </div>
      </dl>
    </div>
  );
}
