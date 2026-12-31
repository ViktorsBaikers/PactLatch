// The playground: pick a scenario, change one thing, read the decision. Everything is computed here by engine.ts.
import { useState } from 'react';
import type { Locale } from '../../system/shared/fixture';
import { money } from '../../system/shared/fixture';
import { TONES, beside, play, sentence, shown } from '../copy/play';
import { SCENARIOS, START, decision, simulate, type Knobs, type Scenario } from '../engine';
import { Icon, Latch, Status } from './Status';

interface Props {
  locale: Locale;
  scenario: Scenario;
  knobs: Partial<Knobs>;
  json?: boolean;
  walkthrough: string;
}
export default function Playground({ locale, scenario: first, knobs: preset, json = false, walkthrough }: Props) {
  const c = play(locale);
  const [scenario, setScenario] = useState(first);
  const [knobs, setKnobs] = useState<Knobs>({ ...START, ...preset });
  const [copied, setCopied] = useState('');
  const set = (next: Partial<Knobs>) => setKnobs({ ...knobs, ...next });
  const o = simulate(scenario, knobs);
  const text = decision(scenario, o);
  const done = o.state === 'committed';
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(c.copied);
    } catch {
      const code = document.getElementById('play-json');
      if (code) getSelection()?.selectAllChildren(code);
      setCopied(c.copyFailed);
    }
  };
  return (
    <div className="container work">
      <div className="work__in">
        <fieldset className="options options--row">
          <legend className="field__label">{c.scenario}</legend>
          {SCENARIOS.map((id) => (
            <label key={id} className="radio" data-selected={id === scenario ? '' : undefined}>
              <input
                className="visually-hidden"
                type="radio"
                name="scenario"
                checked={id === scenario}
                onChange={() => {
                  setScenario(id);
                  setKnobs(START);
                }}
              />
              <span className="radio__ring" />
              {c.scenarios[id]}
            </label>
          ))}
        </fieldset>
        <p className="note">{c.about[scenario]}</p>
        <fieldset className="options">
          <legend className="field__label">{c.knobs}</legend>
          {c.change[scenario] && (
            <Latch on={knobs.change} onChange={(change) => set({ change })}>
              {c.change[scenario]}
            </Latch>
          )}
          {scenario === 'order' && (
            <Latch on={knobs.soldOut} onChange={(soldOut) => set({ soldOut })}>
              {c.soldOut}
            </Latch>
          )}
          <Latch on={knobs.missing} onChange={(missing) => set({ missing })}>
            {c.missing}
          </Latch>
          <Latch on={knobs.ackLost} onChange={(ackLost) => set({ ackLost, recovered: false })}>
            {c.ackLost}
          </Latch>
          <div className="field">
            <label className="field__label" htmlFor="play-retries">
              {c.retries}
            </label>
            <select className="input" id="play-retries" value={knobs.retries} onChange={(event) => set({ retries: Number(event.target.value) })}>
              {[0, 1, 3, 10].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </fieldset>
        <p className="work__now">
          <Status tone={TONES[o.state]}>{c.states[o.state]}</Status>
          <a href="#play-decision">{c.decision}</a>
        </p>
        <div className="acts">
          {o.delivery === 'pending' && (
            <button className="btn btn--primary" type="button" onClick={() => set({ recovered: true })}>
              {c.recover}
            </button>
          )}
          <button className="btn" type="button" onClick={() => setKnobs(START)}>
            {c.reset}
          </button>
          <a className="btn--text" href={walkthrough}>
            {c.walkthrough}
          </a>
        </div>
        {o.delivery === 'pending' && <p className="note">{c.recoverNote}</p>}
      </div>
      <div className="work__out">
        <h2 id="play-decision">{c.decision}</h2>
        <p className="sim">{c.simShort}</p>
        <p className="lead" role="status">
          {sentence(o, knobs, c)}
        </p>
        <dl className="axes">
          {(['state', 'verification', 'delivery'] as const).map((axis) => (
            <div key={axis}>
              <dt>{c.axes[axis]}</dt>
              <dd>
                <Status tone={TONES[o[axis]]}>{c.states[o[axis]]}</Status>
                <span className="note code">{o[axis]}</span>
              </dd>
            </div>
          ))}
          <div>
            <dt>{c.axes.effects}</dt>
            <dd className="num">{o.effects ?? c.states.unknown}</dd>
          </div>
        </dl>
        <table className="cmp cmp--rec">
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
        <dl className="facts">
          <div>
            <dt>{c.charged}</dt>
            <dd className="num">{o.charged === null ? c.states.unknown : done && o.charged ? money(o.charged, locale) : c.nothing}</dd>
          </div>
          <div>
            <dt>{c.delivered}</dt>
            <dd>{o.delivery === 'pending' ? c.nothingYet : c.receipts[o.state]}</dd>
          </div>
          <div>
            <dt>{c.copies}</dt>
            <dd className="num">{o.copies}</dd>
          </div>
        </dl>
        <details className="evidence" open={json}>
          <summary>
            {c.json}
            <Icon name="chevron" />
          </summary>
          <div className="evidence__body sample">
            <div className="sample__copy">
              <span className="said" role="status">
                {copied}
              </span>
              <button className="quiet" type="button" onClick={copy}>
                <Icon name="copy" />
                {c.copy}
              </button>
            </div>
            <pre className="codeblock" tabIndex={0} lang="en" aria-label={c.json}>
              <code id="play-json">{text}</code>
            </pre>
          </div>
        </details>
      </div>
    </div>
  );
}
