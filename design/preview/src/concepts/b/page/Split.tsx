// The split row: a fact is set once where the two sides agree and forks into two named fields where they differ.
import type { ReactNode } from 'react';
import type { Held, Line } from '../../shared/passport';

export const MARK: Record<Held, string> = { both: '=', swap: '≠', part: '±', owner: '−' };
export interface Row {
  key: string;
  label: string;
  held: Held;
  mine: ReactNode;
  theirs?: ReactNode;
}

export function Lines({ lines }: { lines: Line[] }) {
  return (
    <>
      {lines.map((line) =>
        line.sign ? (
          <span key={line.text} className="chip" data-sign={line.sign}>
            {line.text}
          </span>
        ) : (
          <span key={line.text} className={line.code ? 'measured' : undefined}>
            {line.text}
            {line.note && <span className={line.note.includes('-') ? 'note measured' : 'note'}> {line.note}</span>}
          </span>
        ),
      )}
    </>
  );
}

// A value one side holds and the other is not given.
export function Mask({ label }: { label: string }) {
  return (
    <>
      <span className="mask" aria-hidden="true" />
      <span className="visually-hidden">{label}</span>
    </>
  );
}

export function Reading({ of, who, value, what }: { of: 'owner' | 'site'; who: string; value: ReactNode; what: string }) {
  return (
    <p className="reading" data-of={of}>
      <span className="reading__who">{who}</span>
      <span className="reading__value measured">{value}</span>
      <span className="reading__what">{what}</span>
    </p>
  );
}

export function Split({ rows, left, right, says }: { rows: Row[]; left: string; right: string; says: Partial<Record<Held, string>> }) {
  return (
    <dl className="rows">
      {rows.map((row) => (
        <div key={row.key} className="row" data-held={row.held}>
          <dt>
            <span className="row__mark measured" aria-hidden="true">
              {MARK[row.held]}
            </span>
            {row.label}
            <span className="visually-hidden">, {says[row.held]}</span>
          </dt>
          {row.held === 'both' ? (
            <dd className="cell cell--both">{row.mine}</dd>
          ) : (
            <>
              <dd className="cell" data-of="owner">
                <span className="cell__who">{left}</span>
                {row.mine}
              </dd>
              <dd className="cell" data-of="site">
                <span className="cell__who">{right}</span>
                {row.theirs}
              </dd>
            </>
          )}
        </div>
      ))}
    </dl>
  );
}
