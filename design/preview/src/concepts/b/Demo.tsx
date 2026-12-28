import { useState } from 'react';
import { Button } from 'react-aria-components';
import { copy } from '../shared/copy';
import { href, type Locale } from '../shared/fixture';
import { useDemo, type Demo as DemoState } from '../shared/flow';
import { Totals } from './Pair';
import s from './Demo.module.css';

// Home page demo. It renders two siblings so the pair and its controls sit in separate cells of the hero grid.
export default function Demo({ locale }: { locale: Locale }) {
  const c = copy(locale);
  const { value, go, heading } = useDemo();
  const [pressed, setPressed] = useState(false);
  const move = (next: DemoState) => {
    setPressed(true);
    go(next);
  };
  const status = { agreed: c.demo.approvedAt, changed: c.demo.changed, declined: c.demo.declined }[value];
  return (
    <>
      <div id="demo" className={s.pair}>
        <Totals c={c} locale={locale} changed={value !== 'agreed'} animate={pressed} />
      </div>
      <section className={s.control} aria-labelledby="cb-demo-title">
        <div className={s.head}>
          <h2 id="cb-demo-title" className={s.title}>
            {c.demo.title}
          </h2>
          <p className="cb-tag cb-tag-solid">{c.simulation}</p>
        </div>
        <p className={s.intro}>{c.demo.intro}</p>
        <h3 ref={heading} tabIndex={-1} className={s.status}>
          {status}
        </h3>
        <div className={s.buttons}>
          {value === 'agreed' && (
            <Button className="cb-action" onPress={() => move('changed')}>
              {c.demo.raise}
            </Button>
          )}
          {value === 'changed' && (
            <>
              <a className="cb-action" href={href(locale, 'b', 'approval', 'step=review')}>
                {c.actions.review}
              </a>
              <Button className="cb-action" onPress={() => move('declined')}>
                {c.actions.decline}
              </Button>
            </>
          )}
          {value !== 'agreed' && (
            <Button className="cb-action cb-action-quiet" onPress={() => move('agreed')}>
              {c.demo.reset}
            </Button>
          )}
        </div>
      </section>
    </>
  );
}
