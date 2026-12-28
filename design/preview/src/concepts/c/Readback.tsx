// The agreed terms as one sentence; each keyed phrase is ruled to the fact observed now.
import { useEffect, useId, useRef, useState } from 'react';
import { Button, Disclosure, DisclosurePanel, Pressable } from 'react-aria-components';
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
// Connecting words and punctuation stay on the phrase before them: no break can fall inside or in front of them.
const glue = (text: string) => text.trimEnd().replace(/ /g, '\u00a0');
// A one-letter word (RU "с", "и", "у") must not end a line of running text, so it also holds on to the next phrase.
const after = (tail: string) => (/(^|\s)\p{L}$/u.test(tail) ? '\u00a0' : ' ');

export default function Readback({ locale, changed, detail = false, openSame = false }: { locale: Locale; changed: boolean; detail?: boolean; openSame?: boolean }) {
  const t = copy(locale);
  const id = useId();
  const [selected, setSelected] = useState<Key | null>(changed ? 'total' : null);
  const [rules, setRules] = useState<Rule[]>([]);
  const [wide, setWide] = useState(false);
  const [open, setOpen] = useState(openSame);
  const box = useRef<HTMLDivElement>(null);
  const sentence = useRef<HTMLParagraphElement>(null);

  // From 48rem one keyed phrase opens each line of the sentence, so every rule has a text line of its own to run under.
  const lines: Line[] = [];
  for (const [text, key] of t.readback.sentence) {
    if (key) lines.push({ key: key as Key, phrase: text, tail: '' });
    else if (lines.length) lines[lines.length - 1].tail += glue(text);
    else lines.push({ phrase: '', tail: text.trimEnd() });
  }
  const keys = lines.flatMap((line) => (line.key ? [line.key] : []));
  const differs = (key: Key) => changed && key === 'total';
  const facts = lines.filter((line) => line.key);
  const same = facts.filter((line) => !differs(line.key!));

  useEffect(() => setSelected(changed ? 'total' : null), [changed]);
  useEffect(() => setOpen(openSame), [openSame]);
  useEffect(() => {
    const query = window.matchMedia('(min-width: 48rem)');
    const sync = () => setWide(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const draw = () => {
      const frame = box.current;
      const text = sentence.current;
      if (!frame || !text || !wide) return setRules([]);
      const origin = frame.getBoundingClientRect();
      const ends = keys.flatMap((key) => {
        // A phrase that wraps is ruled from the end of its last line.
        const pieces = frame.querySelector(`[data-phrase="${key}"]`)?.getClientRects();
        const from = pieces?.[pieces.length - 1];
        const to = frame.querySelector(`[data-lamp="${key}"]`)?.getBoundingClientRect();
        if (!from || !to?.width) return [];
        return [{ key, x0: half(from.right - origin.left), y0: half(from.bottom - origin.top - 1), x1: Math.round(to.left - origin.left), y1: half(to.top + to.height / 2 - origin.top - 0.5) }];
      });
      // Lanes in the gutter: lines that run up take the inner lanes in order, lines that run down the outer ones in reverse, so no two cross.
      const gutter = text.getBoundingClientRect().right - origin.left + 16;
      const up = ends.filter((e) => e.y1 < e.y0);
      const down = ends.filter((e) => e.y1 >= e.y0);
      setRules(
        ends.map((e) => {
          const lane = e.y1 < e.y0 ? up.indexOf(e) : up.length + down.length - 1 - down.indexOf(e);
          const x = half(gutter + lane * 10);
          const turn = Math.sign(e.y1 - e.y0);
          const r = Math.min(6, Math.abs(e.y1 - e.y0) / 2);
          const start = `M${e.x0} ${e.y0}H${x - r}Q${x} ${e.y0} ${x} ${e.y0 + turn * r}V${e.y1 - turn * r}Q${x} ${e.y1} ${x + r} ${e.y1}`;
          if (!differs(e.key)) return { key: e.key, d: `${start}H${e.x1}` };
          // The line that no longer holds stops well short of its fact: a slash closes it, an open gap follows, and a second slash opens the short piece left on the fact.
          const b = e.x1 - 30;
          const a = Math.max(x + r + 8, b - 22);
          const slash = (p: number) => `M${p - 4} ${e.y1 + 8}L${p + 4} ${e.y1 - 8}`;
          return { key: e.key, d: `${start}H${a}`, stub: `${slash(a)}${slash(b)}M${b} ${e.y1}H${e.x1}` };
        }),
      );
    };
    draw();
    const observer = new ResizeObserver(draw);
    if (box.current) observer.observe(box.current);
    document.fonts?.ready.then(draw);
    return () => observer.disconnect();
  }, [changed, detail, locale, wide]);

  const fact = (line: Line) => {
    const key = line.key!;
    const off = differs(key);
    return (
      <li key={key} id={`${id}-${key}`} className={s.fact} data-selected={selected === key || undefined} data-differs={off || undefined}>
        <span className={s.lamp} aria-hidden="true" data-lamp={key} />
        <q className={s.quote}>{line.phrase}</q>
        <p className={s.text}>
          <strong className={off ? s.no : s.yes}>{off ? t.readback.differs : t.readback.same}</strong> {key === 'total' && !changed ? money(AGREED.total, locale) : t.readback.facts[key]}
        </p>
        {off && (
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
    );
  };

  return (
    <div className={s.readback} ref={box}>
      <p className={s.sentence} ref={sentence}>
        {lines.map((line, i) => (
          <span className={s.line} key={i}>
            {line.key && (
              // A span, not a button element: a button is laid out as one box and could not wrap inside running text.
              <Pressable
                onPress={() => {
                  setSelected(line.key!);
                  if (!differs(line.key!)) setOpen(true);
                }}
              >
                <span
                  role="button"
                  tabIndex={0}
                  className={differs(line.key) ? `${s.phrase} ${s.struck}` : s.phrase}
                  aria-pressed={selected === line.key}
                  aria-describedby={`${id}-${line.key}`}
                  data-phrase={line.key}
                  data-selected={selected === line.key || undefined}
                >
                  {differs(line.key) ? <s>{line.phrase}</s> : line.phrase}
                </span>
              </Pressable>
            )}
            {line.tail}
            {after(line.tail)}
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
      {/* Below 48rem the fact that differs is read first and the facts that agree wait behind one line; from 48rem all are laid out, in the order of the sentence. */}
      <div className={s.facts}>
        {same.length < facts.length && <ul className={`${s.list} ${s.first}`}>{facts.filter((line) => differs(line.key!)).map(fact)}</ul>}
        <Disclosure className={s.same} isExpanded={wide || open} onExpandedChange={setOpen}>
          <Button slot="trigger" className={s.trigger}>
            <svg className={s.chevron} viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
              <path d="M4 1.5 8.5 6 4 10.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            {t.labels.unchanged} ({same.length})
          </Button>
          <DisclosurePanel className={s.samePanel}>
            <ul className={s.list}>{same.map(fact)}</ul>
          </DisclosurePanel>
        </Disclosure>
      </div>
    </div>
  );
}
