// The flight's terms as agreed and as they stand now. Only a changed term forks; the totals are the two readings.
import { copy } from '../../shared/copy';
import { AGREED, DELTA, NOW, TERMS, money, type Locale } from '../../shared/fixture';
import { words } from '../words';
import { Reading, Split, type Row } from './Split';

export default function Terms({ locale, note, short = false }: { locale: Locale; note: string; short?: boolean }) {
  const c = copy(locale);
  const w = words(locale);
  const texts: Record<string, string> = c.termValues;
  const rows: Row[] = TERMS.filter((t) => t.id !== 'total' && (!short || t.agreed !== undefined)).map((t) => ({
    key: t.id,
    label: c.terms[t.id],
    held: t.changed ? 'swap' : 'both',
    mine: t.agreed === undefined ? <span>{texts[t.id]}</span> : <span className="measured">{money(t.agreed, locale)}</span>,
    theirs: t.now === undefined ? undefined : <span className="measured">{money(t.now, locale)}</span>,
  }));
  const who = (label: string, revision: number) => `${label}, ${c.labels.revision.toLocaleLowerCase(locale)} ${revision}`;
  const what = (time: string) => (short ? c.terms.total : `${c.terms.total}, ${time}`);
  return (
    <figure className="pair" data-side="site" data-slot="terms" data-kind="product" data-alt={w.terms}>
      <figcaption className="pair__top">
        <span className="pair__title">
          {w.terms}
          <span className="chip">{c.sim}</span>
        </span>
      </figcaption>
      <div className="pair__readings">
        <Reading of="owner" who={who(c.labels.agreed, AGREED.revision)} value={money(AGREED.total, locale)} what={what(c.times.agreedAt)} />
        <Reading of="site" who={who(c.labels.now, NOW.revision)} value={money(NOW.total, locale)} what={what(c.times.observedAt)} />
      </div>
      <Split rows={rows} left={c.labels.agreed} right={c.labels.now} says={{ both: c.labels.unchanged, swap: c.labels.changed }} />
      <div className="pair__foot">
        <p className="pair__say">{note}</p>
        <p className="tally">
          <span>{c.labels.difference}</span>
          <span className="measured delta">{money(DELTA, locale, true)}</span>
        </p>
      </div>
    </figure>
  );
}
