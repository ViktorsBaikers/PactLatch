// Home page demonstration: the agreed sentence, and what raising the fee does to it.
import { Button } from 'react-aria-components';
import { copy } from '../shared/copy';
import { href, type Locale } from '../shared/fixture';
import { useDemo } from '../shared/flow';
import Readback from './Readback';
import s from './Demo.module.css';

export default function Demo({ locale }: { locale: Locale }) {
  const t = copy(locale);
  const { value, go, heading } = useDemo();
  const status = { agreed: t.demo.approvedAt, changed: t.demo.changed, declined: t.demo.declined }[value];

  return (
    <div className={s.demo}>
      <div className={s.head}>
        <div className={s.title}>
          <h2 ref={heading} tabIndex={-1}>
            {t.demo.title}
          </h2>
          <p className="cc-simmark">{t.simulation}</p>
        </div>
        <p className={s.intro}>{t.demo.intro}</p>
      </div>
      <div className={s.status}>
        <p role="status">{status}</p>
        {value === 'agreed' ? (
          <Button className="cc-btn" onPress={() => go('changed')}>
            {t.demo.raise}
          </Button>
        ) : (
          <Button className="cc-btn cc-btn-quiet" onPress={() => go('agreed')}>
            {t.demo.reset}
          </Button>
        )}
      </div>
      <Readback locale={locale} changed={value !== 'agreed'} />
      {value === 'changed' && (
        <div className={s.answers}>
          <a className="cc-btn" href={href(locale, 'c', 'approval', 'step=review')}>
            {t.actions.review}
          </a>
          <Button className="cc-btn" onPress={() => go('declined')}>
            {t.actions.decline}
          </Button>
        </div>
      )}
    </div>
  );
}
