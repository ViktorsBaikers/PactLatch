// The receipt on the home page: one switch raises the flight's fee after approval, and the same engine as the playground answers.
import { useState } from 'react';
import { money, type Locale } from '../../system/shared/fixture';
import { TONES, play, sentence, shown } from '../copy/play';
import { START, simulate } from '../engine';
import { Latch, Status } from './Status';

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
      <table className="cmp cmp--sum">
        <caption className="visually-hidden">{c.compare}</caption>
        <thead>
          <tr>
            <td />
            <th scope="col">{c.agreed}</th>
            <th scope="col">{c.observed}</th>
          </tr>
        </thead>
        <tbody>
          {o.lines.map((line) => (
            <tr key={line.id} data-changed={line.changed ? '' : undefined}>
              <th scope="row">{c.lines[line.id as keyof typeof c.lines]}</th>
              <td>{shown(line.agreed, c, locale)}</td>
              <td>{shown(line.observed, c, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="axes">
        <div>
          <dt>{c.axes.state}</dt>
          <dd>
            <Status tone={TONES[o.state]}>{c.states[o.state]}</Status>
          </dd>
        </div>
        <div>
          <dt>{c.axes.verification}</dt>
          <dd>
            <Status tone={TONES[o.verification]}>{c.states[o.verification]}</Status>
          </dd>
        </div>
        <div>
          <dt>{c.axes.effects}</dt>
          <dd className="num">{o.effects}</dd>
        </div>
        <div>
          <dt>{c.charged}</dt>
          <dd className="num">{o.charged ? money(o.charged, locale) : c.nothing}</dd>
        </div>
      </dl>
      <div className="acts">
        <a className="btn" href={href}>
          {more}
        </a>
      </div>
      <p className="sim">{c.sim}</p>
    </div>
  );
}
