// The agreed terms as one sentence; each keyed phrase is ruled to the fact observed now.
import { useEffect, useId, useRef, useState } from 'react';
import { ToggleButton } from 'react-aria-components';
import { copy } from '../shared/copy';
import { AGREED, DELTA, NOW, money, type Locale } from '../shared/fixture';
import s from './Readback.module.css';

type Key = 'agent' | 'recipient' | 'passenger' | 'flight' | 'baggage' | 'cancellation' | 'total';
interface Line {
  key?: Key;
  phrase: string;
  tail: string;
}
interface Rule {
  key: Key;
  d: string;
  stub?: string;
}

const half = (n: number) => Math.round(n) + 0.5;

export default function Readback({ locale, changed, detail = false }: { locale: Locale; changed: boolean; detail?: boolean }) {
  const t = copy(locale);
  const id = useId();
  const [selected, setSelected] = useState<Key | null>(changed ? 'total' : null);
  const [rules, setRules] = useState<Rule[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const sentence = useRef<HTMLParagraphElement>(null);
  const phrases = useRef<Partial<Record<Key, HTMLElement | null>>>({});
  const lamps = useRef<Partial<Record<Key, HTMLElement | null>>>({});

  // One keyed phrase opens each line of the sentence, so every rule has a text line of its own to run under.
  const lines: Line[] = [];
  for (const [text, key] of t.readback.sentence) {
    if (key) lines.push({ key: key as Key, phrase: text, tail: '' });
    else if (lines.length) lines[lines.length - 1].tail += text;
    else lines.push({ phrase: '', tail: text });
  }
  const keys = lines.flatMap((line) => (line.key ? [line.key] : []));
  const differs = (key: Key) => changed && key === 'total';

  useEffect(() => setSelected(changed ? 'total' : null), [changed]);

  useEffect(() => {
    const draw = () => {
      const frame = box.current;
      const text = sentence.current;
      if (!frame || !text || !window.matchMedia('(min-width: 48rem)').matches) return setRules([]);
      const origin = frame.getBoundingClientRect();
      const ends = keys.flatMap((key) => {
        const from = phrases.current[key]?.getBoundingClientRect();
        const to = lamps.current[key]?.getBoundingClientRect();
        if (!from || !to) return [];
        return [{ key, x0: half(from.right - origin.left), y0: half(from.bottom - origin.top - 1), x1: Math.round(to.left - origin.left), y1: half(to.top + to.height / 2 - origin.top - 0.5) }];
      });
      // Lanes in the gutter: lines that run down take the outer lanes first, lines that run up the inner ones, so no two cross.
      const gutter = text.getBoundingClientRect().right - origin.left + 16;
      const down = ends.filter((e) => e.y1 >= e.y0);
      const up = ends.filter((e) => e.y1 < e.y0);
      setRules(
        ends.map((e) => {
          const lane = e.y1 >= e.y0 ? down.length - 1 - down.indexOf(e) : up.indexOf(e);
          const x = half(gutter + lane * 11);
          const turn = Math.sign(e.y1 - e.y0);
          const r = Math.min(6, Math.abs(e.y1 - e.y0) / 2);
          const start = `M${e.x0} ${e.y0}H${x - r}Q${x} ${e.y0} ${x} ${e.y0 + turn * r}V${e.y1 - turn * r}Q${x} ${e.y1} ${x + r} ${e.y1}`;
          if (!differs(e.key)) return { key: e.key, d: `${start}H${e.x1}` };
          // The line that no longer holds stops short of its fact; two ticks mark the break.
          const a = e.x1 - 26;
          const b = e.x1 - 14;
          return { key: e.key, d: `${start}H${a}`, stub: `M${a - 3} ${e.y1 + 5}L${a + 3} ${e.y1 - 5}M${b - 3} ${e.y1 + 5}L${b + 3} ${e.y1 - 5}M${b} ${e.y1}H${e.x1}` };
        }),
      );
    };
    draw();
    const observer = new ResizeObserver(draw);
    if (box.current) observer.observe(box.current);
    document.fonts?.ready.then(draw);
    return () => observer.disconnect();
  }, [changed, detail, locale]);

  return (
    <div className={s.readback} ref={box}>
      <p className={s.sentence} ref={sentence}>
        {lines.map((line, i) => (
          <span className={s.line} key={i}>
            {line.key && (
              <ToggleButton
                ref={(el) => {
                  phrases.current[line.key!] = el;
                }}
                className={differs(line.key) ? `${s.phrase} ${s.struck}` : s.phrase}
                isSelected={selected === line.key}
                onChange={() => setSelected(line.key!)}
                aria-describedby={`${id}-${line.key}`}
              >
                {differs(line.key) ? <s>{line.phrase}</s> : line.phrase}
              </ToggleButton>
            )}
            {line.tail}
          </span>
        ))}
      </p>
      <svg className={s.rules} aria-hidden="true" focusable="false">
        {rules.map((rule) => (
          <g key={rule.key} className={selected === rule.key ? s.on : undefined}>
            <path key={rule.stub ? 'broken' : 'whole'} className={rule.stub ? `${s.rule} ${s.redrawn}` : s.rule} pathLength={rule.stub ? 1 : undefined} d={rule.d} />
            {rule.stub && <path className={s.stub} d={rule.stub} />}
          </g>
        ))}
      </svg>
      <ul className={s.facts}>
        {lines.map(
          (line) =>
            line.key && (
              <li key={line.key} id={`${id}-${line.key}`} className={s.fact} data-selected={selected === line.key || undefined} data-differs={differs(line.key) || undefined}>
                <span
                  className={s.lamp}
                  aria-hidden="true"
                  ref={(el) => {
                    lamps.current[line.key!] = el;
                  }}
                />
                <q className={s.quote}>{line.phrase}</q>
                <p className={s.text}>
                  <strong className={differs(line.key) ? s.no : s.yes}>{differs(line.key) ? t.readback.differs : t.readback.same}</strong>{' '}
                  {line.key === 'total' && !changed ? money(AGREED.total, locale) : t.readback.facts[line.key]}
                </p>
                {differs(line.key) && (
                  <>
                    <p className={s.text}>
                      {t.labels.difference}: <strong>{money(DELTA, locale, true)}</strong>
                    </p>
                    <p className={s.text}>{t.review.feeReason}</p>
                    {detail && (
                      <ul className={s.figures}>
                        <li>
                          {t.terms.fare}: {money(NOW.fare, locale)}, {t.labels.unchanged}
                        </li>
                        <li>
                          {t.terms.fee}: {t.labels.agreed} <s>{money(AGREED.fee, locale)}</s>, {t.labels.now} <strong>{money(NOW.fee, locale)}</strong>
                        </li>
                        <li>
                          {t.terms.total}: {t.labels.agreed} <s>{money(AGREED.total, locale)}</s>, {t.labels.now} <strong>{money(NOW.total, locale)}</strong>
                        </li>
                      </ul>
                    )}
                  </>
                )}
              </li>
            ),
        )}
      </ul>
    </div>
  );
}
