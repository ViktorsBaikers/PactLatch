// Home page demo: the slip of the simulated flight. Raising the fee opens the latch.
import { Button } from 'react-aria-components';
import { href, ids, terms, type Locale } from '../shared/fixture';
import { copy } from '../shared/copy';
import { useDemo } from '../shared/flow';
import { MoneyLine, SlipHead } from './Slip';
import s from './slip.module.css';

export default function Demo({ locale }: { locale: Locale }) {
  const t = copy(locale);
  const { value, go, heading } = useDemo();
  const mode = value === 'agreed' ? 'agreed' : 'pair';
  return (
    <div className={s.stack}>
      <section className={s.slip} aria-labelledby="ca-demo-title">
        <SlipHead t={t} mark={t.simulation} stamp />
        <h2 id="ca-demo-title" ref={heading} tabIndex={-1} className={s.title}>
          {t.demo.title}
        </h2>
        <p>{t.demo.intro}</p>
        <div className={s.lines}>
          {terms
            .filter((term) => term.kind === 'money')
            .map((term) => (
              <MoneyLine key={term.id} term={term} mode={mode} level={3} t={t} locale={locale} />
            ))}
        </div>
        <div aria-live="polite" className={s.live}>
          <p className={value === 'agreed' ? undefined : s.strong}>{value === 'agreed' ? t.demo.approvedAt : value === 'changed' ? t.demo.changed : t.demo.declined}</p>
        </div>
        <div className={s.foot}>
          {value === 'agreed' && (
            <Button className={`ca-btn ca-btn--fill ${s.wide}`} onPress={() => go('changed')}>
              {t.demo.raise}
            </Button>
          )}
          {value === 'changed' && (
            <>
              <a className="ca-btn" href={href(locale, 'a', 'approval', 'step=review')}>
                {t.actions.review}
              </a>
              <Button className="ca-btn" onPress={() => go('declined')}>
                {t.actions.decline}
              </Button>
            </>
          )}
          {value !== 'agreed' && (
            <Button className={`${s.textBtn} ${s.wide}`} onPress={() => go('agreed')}>
              {t.demo.reset}
            </Button>
          )}
        </div>
      </section>
      <p className={s.under}>
        <code>{ids.operation}</code>
      </p>
    </div>
  );
}
