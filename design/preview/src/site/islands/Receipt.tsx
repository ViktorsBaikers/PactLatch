// The receipt on the home page: one switch raises the flight's fee after approval, and the same engine as the playground answers.
import { useState } from 'react';
import type { Locale } from '../../system/shared/fixture';
import { beside, play, sentence, shown } from '../copy/play';
import { START, simulate } from '../engine';
import { Latch } from './Status';

export default function Receipt({ locale, change: first, more, href }: { locale: Locale; change: boolean; more: string; href: string }) {
  const c = play(locale);
  const [change, setChange] = useState(first);
  const knobs = { ...START, change };
  const o = simulate('flight', knobs);
  return (
    <div className="work__out">
      <Latch on={change} onChange={setChange}>
        {c.change.flight}
      </Latch>
      <p className="lead" role="status">
        {sentence(o, knobs, c)}
      </p>
      <table className="cmp cmp--sum cmp--rec">
        <caption className="visually-hidden">{`${c.agreed}, ${beside(o, c)}`}</caption>
        <thead>
          <tr>
            <td />
            <th scope="col">{c.agreed}</th>
            <th scope="col">{beside(o, c)}</th>
          </tr>
        </thead>
        <tbody>
          {o.lines.map((line) => (
            <tr key={line.id} data-changed={line.changed ? '' : undefined}>
              <th scope="row">{c.lines[line.id as keyof typeof c.lines]}</th>
              <td data-label={c.agreed}>{shown(line.agreed, c, locale)}</td>
              <td data-label={beside(o, c)}>{shown(line.observed, c, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="acts">
        <a className="btn" href={href}>
          {more}
        </a>
      </div>
      <p className="sim">{c.simShort}</p>
    </div>
  );
}
