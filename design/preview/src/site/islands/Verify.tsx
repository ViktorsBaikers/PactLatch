// The verifier: a file or a sample goes in, verify.ts checks it here, and the verdict comes out. Nothing is sent anywhere.
import { useEffect, useState } from 'react';
import { money, type Locale } from '../../system/shared/fixture';
import { words } from '../copy/verify';
import { LIMIT, tooLarge, verify, type Key, type Result } from '../verify';
import { Icon, Status } from './Status';

interface Props {
  locale: Locale;
  files: Record<string, string>;
  keys: Key[];
  first: Result | null;
  sample?: string;
  // The file the page opens with, when it was refused by its size.
  file?: { name: string; size: number };
  busy?: boolean;
  trustOpen?: boolean;
}
type Tone = 'held' | 'lit' | 'open' | 'over' | 'alert';
const text = (value: unknown) => (value === null || value === undefined ? '' : String(value));

export default function Verify({ locale, files, keys, first, sample: firstSample = 'valid', file: firstFile, busy: firstBusy = false, trustOpen = false }: Props) {
  const c = words(locale);
  const [result, setResult] = useState(first);
  const [busy, setBusy] = useState(firstBusy);
  const [sample, setSample] = useState(firstSample);
  const [own, setOwn] = useState<Key[] | null>(null);
  const [trustSaid, setTrustSaid] = useState('');
  const sized = (file: { name: string; size: number }) => (file.size > LIMIT ? `${file.name}, ${(file.size / 1048576).toLocaleString(locale, { maximumFractionDigits: 1 })} MiB` : file.name);
  const [name, setName] = useState(firstFile ? sized(firstFile) : '');
  const [trustName, setTrustName] = useState('');
  const trusted = own ?? keys;
  const run = async (content: string) => {
    setBusy(true);
    setResult(await verify(content, trusted));
    setBusy(false);
  };
  // A page that names a sample in its link opens with that sample checked.
  useEffect(() => {
    const asked = new URLSearchParams(location.search).get('sample');
    if (!asked || !Object.hasOwn(files, asked)) return;
    setSample(asked);
    run(files[asked]);
  }, []);
  const choose = async (file: File | undefined) => {
    if (!file) return;
    // The size is read from the file's entry; an oversized file is never opened.
    if (file.size > LIMIT) return setResult(tooLarge());
    // shortcut: a ZIP is refused and never read here, until the product's packet reader exists.
    if (/\.zip$/i.test(file.name)) return setResult({ ...tooLarge(), verdict: 'error', reason: 'zip' });
    await run(await file.text());
  };
  const trust = async (file: File | undefined) => {
    if (!file || file.size > LIMIT) return;
    try {
      const set = JSON.parse(await file.text());
      const list: Key[] = set.keys.filter((key: Key) => typeof key.kid === 'string' && typeof key.issuer === 'string' && typeof key.public_key === 'string');
      if (!list.length) throw new Error('empty');
      setOwn(list);
      setTrustSaid(c.trustLoaded.replace('{n}', String(list.length)));
    } catch {
      setTrustSaid(c.trustBad);
    }
  };
  const p = result?.payload ?? null;
  const sums = result?.packet ? (p?.amounts as { agreed: number; charged: number } | undefined) : undefined;
  const amounts = Number.isInteger(sums?.agreed) && Number.isInteger(sums?.charged) ? sums : undefined;
  // An outcome is read from the packet only after its signature held.
  const differs = result?.verdict === 'valid' && result.packet && p?.outcome === 'mismatch';
  const signed = result && ['valid', 'invalid'].includes(result.verdict);
  const said = busy
    ? c.busy
    : !result
      ? c.idle
      : result.verdict === 'valid'
        ? result.packet
          ? differs && result.missing.length === 1
            ? c.said.dispute
            : result.missing.length
              ? c.said.incomplete
              : c.said.packet
          : result.stale
            ? c.said.stale
            : result.archived
              ? c.said.archived
              : c.said.valid
        : result.verdict === 'error'
          ? c.said[result.reason === 'unsupported_schema' || result.reason === 'no_ed25519' || result.reason === 'zip' ? result.reason : 'not_a_receipt']
          : c.said[result.verdict];
  const signature: [string, Tone] = !result
    ? ['', 'open']
    : result.verdict === 'valid'
      ? [c.values.matches, 'held']
      : result.verdict === 'invalid'
        ? [c.values.mismatch, 'alert']
        : result.verdict === 'signature_pending'
          ? [c.values.pending, 'open']
          : result.verdict === 'legacy_unsigned'
            ? [c.values.absent, 'over']
            : [c.values.notChecked, 'open'];
  const key: [string, Tone] = !result ? ['', 'open'] : result.verdict === 'unknown_issuer' ? [c.values.untrusted, 'alert'] : signed ? (result.archived ? [c.values.archived, 'held'] : [c.values.trusted, 'held']) : [c.values.notChecked, 'open'];
  const ok = result?.verdict === 'valid';
  // A file that failed its check claims its facts: nothing in it is given a verdict.
  const claimed = Boolean(result) && !ok;
  const fresh: [string, Tone] = !result ? ['', 'open'] : claimed ? [c.values.notChecked, 'open'] : result.stale ? [c.values.stale, 'alert'] : [c.values.fresh, 'held'];
  const axes: [string, [string, Tone], string?][] =
    result?.packet && p
      ? [
          [c.axes.integrity, ok ? [c.values.intact, 'held'] : signature],
          [c.axes.source, key],
          [c.axes.completeness, result.missing.length ? [differs && result.missing.length === 1 ? c.values.original : c.values.incomplete, 'alert'] : [c.values.complete, 'held']],
          [c.axes.freshness, fresh],
          differs ? [c.axes.outcome, [c.values.differs, 'alert']] : ok && !result.missing.length ? [c.axes.outcome, [c.values.recorded, 'held'], text(p.outcome)] : [c.axes.outcome, [c.values.unknown, 'open']],
        ]
      : [
          [c.axes.signature, signature],
          [c.axes.key, key],
          [c.axes.freshness, fresh],
          [c.axes.file, [c.values.local, 'held']],
        ];
  const diff = p && Array.isArray(p.diff) ? (p.diff as { path: string }[]) : [];
  return (
    <div className="container work">
      <div className="work__in">
        <div className="drop">
          <span className="filepick">
            <input
              className="visually-hidden"
              id="verify-file"
              type="file"
              accept=".json,application/json,.zip,application/zip"
              onChange={(event) => {
                const file = event.target.files?.[0];
                setName(file ? sized(file) : '');
                choose(file);
              }}
            />
            <label className="btn btn--primary" htmlFor="verify-file">
              {c.choose}
            </label>
            <span className="filepick__name">{name || c.none}</span>
          </span>
          <p className="note">{c.stays}</p>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="verify-sample">
            {c.sample}
          </label>
          <select className="input" id="verify-sample" value={sample} onChange={(event) => setSample(event.target.value)}>
            {Object.keys(files).map((id) => (
              <option key={id} value={id}>
                {c.samples[id]}
              </option>
            ))}
          </select>
        </div>
        <div className="acts">
          <button className="btn" type="button" onClick={() => {
              setName('');
              run(files[sample]);
            }}>
            {c.check}
          </button>
          {result && (
            <button
              className="quiet"
              type="button"
              onClick={() => {
                setResult(null);
                setName('');
              }}
            >
              {c.another}
            </button>
          )}
        </div>
        <details className="evidence" open={trustOpen}>
          <summary>
            {c.trust}
            <Icon name="chevron" />
          </summary>
          <div className="evidence__body">
            <dl className="facts">
              {trusted.map((each) => (
                <div key={each.kid}>
                  <dt className="code">{each.kid}</dt>
                  <dd>
                    {each.issuer}
                    <span className="note">{c.keyStates[each.status] ?? each.status}</span>
                  </dd>
                </div>
              ))}
            </dl>
            {!own && <p className="note">{c.trustBuilt}</p>}
            <span className="filepick">
              <input
                className="visually-hidden"
                id="verify-trust"
                type="file"
                accept=".json,application/json"
                onChange={(event) => {
                  setTrustName(event.target.files?.[0]?.name ?? '');
                  trust(event.target.files?.[0]);
                }}
              />
              <label className="btn btn--compact" htmlFor="verify-trust">
                {c.trustOwn}
              </label>
              <span className="filepick__name">{trustName || c.none}</span>
            </span>
            <p className="said" role="status">
              {trustSaid}
            </p>
            {own && (
              <button
                className="quiet"
                type="button"
                onClick={() => {
                  setOwn(null);
                  setTrustSaid('');
                  setTrustName('');
                }}
              >
                {c.trustReset}
              </button>
            )}
          </div>
        </details>
      </div>
      <div className="work__out" aria-busy={busy}>
        <h2>{c.result}</h2>
        <p className="lead" role="status">
          {said}
        </p>
        {ok && !busy && (
          <p className="note">
            {c.whoSigned} {!own && c.trustBuilt}
          </p>
        )}
        {result && !busy && (result.verdict === 'too_large' || result.verdict === 'error') && (
          <div className="notice" data-tone="alert">
            <Icon name="alert" />
            <div className="notice__body">
              <p>{c.accepted}</p>
            </div>
          </div>
        )}
        {result && !busy && result.verdict !== 'too_large' && result.verdict !== 'error' && (
          <>
            <dl className={result.packet ? 'axes axes--five' : 'axes'}>
              {axes.map(([name, [value, tone], token]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>
                    <Status tone={tone}>{value}</Status>
                    {token && <span className="note code">{token}</span>}
                  </dd>
                </div>
              ))}
            </dl>
            {result.carried && <p className="note">{c.carried}</p>}
            {p && claimed && <h3 className="claimed">{c.claimed}</h3>}
            {p && (
              <dl className="facts" data-claimed={claimed ? '' : undefined}>
                <div>
                  <dt>{c.facts.id}</dt>
                  <dd className="code">{text(p.receipt_id ?? p.packet_id)}</dd>
                </div>
                <div>
                  <dt>{c.facts.issuer}</dt>
                  <dd className="code">{text(p.issuer)}</dd>
                </div>
                <div>
                  <dt>{c.facts.kid}</dt>
                  <dd className="code">{text(p.kid)}</dd>
                </div>
                <div>
                  <dt>{c.facts.issued}</dt>
                  <dd className="code">{text(p.issued_at)}</dd>
                </div>
                <div>
                  <dt>{c.facts.scope}</dt>
                  <dd className="code">{text(p.scope)}</dd>
                </div>
                {!result.packet && (
                  <div>
                    <dt>{c.facts.effect}</dt>
                    <dd className="code">
                      {text(p.effect)}, effect_count {text(p.effect_count)}
                    </dd>
                  </div>
                )}
                <div>
                  <dt>{c.facts.limit}</dt>
                  <dd className="code">{c.facts.limitValue.replace('{n}', text(p.freshness_s)).replace('{at}', text(p.facts_as_of))}</dd>
                </div>
                {amounts && (
                  <div>
                    <dt>{c.facts.diff}</dt>
                    <dd>{c.facts.amounts.replace('{a}', money(amounts.agreed, locale)).replace('{b}', money(amounts.charged, locale))}</dd>
                  </div>
                )}
                {result.packet ? (
                  <div>
                    <dt>{c.facts.missing}</dt>
                    <dd className={result.missing.length ? 'code' : undefined}>{result.missing.join(', ') || c.facts.noDiff}</dd>
                  </div>
                ) : (
                  <div>
                    <dt>{c.facts.diff}</dt>
                    <dd>{diff.length ? diff.map((each) => c.facts.masked.replace('{path}', each.path)).join('; ') : c.facts.noDiff}</dd>
                  </div>
                )}
              </dl>
            )}
            <p className="note">
              {c.later} {result.packet && c.copyKept}
            </p>
          </>
        )}
        <p className="sim">
          {c.prototype} {!name && result?.packet && c.packetNote}
        </p>
      </div>
    </div>
  );
}
