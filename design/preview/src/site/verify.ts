// Checking a receipt or a dispute packet on the device that holds it. Runs the same in the browser and at build time; no request is made.
// The format here is a prototype: a payload with sorted keys and a detached Ed25519 signature. The product signs JCS with JWS.
export const LIMIT = 1024 * 1024;
export const RECEIPT = 'pactlatch.receipt.demo/1';
export const PACKET = 'pactlatch.packet.demo/1';
export interface Key {
  kid: string;
  issuer: string;
  status: 'active' | 'archived';
  public_key: string;
}
export type Verdict = 'valid' | 'invalid' | 'unknown_issuer' | 'legacy_unsigned' | 'signature_pending' | 'error' | 'too_large';
export interface Result {
  verdict: Verdict;
  reason: string;
  packet: boolean;
  // The key that signed it is trusted but no longer signs new receipts.
  archived: boolean;
  // The facts were older than the receipt's own limit when it was signed.
  stale: boolean;
  // The file carries keys of its own. They are never used.
  carried: boolean;
  payload: Record<string, unknown> | null;
  // Facts a packet names and does not hold.
  missing: string[];
}
const NONE = { packet: false, archived: false, stale: false, carried: false, payload: null, missing: [] };
export const tooLarge = (): Result => ({ ...NONE, verdict: 'too_large', reason: 'over_limit' });

const sorted = (value: unknown): unknown =>
  Array.isArray(value) ? value.map(sorted) : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, sorted((value as Record<string, unknown>)[key])])) : value;
export const canonical = (payload: unknown) => new Uint8Array(new TextEncoder().encode(JSON.stringify(sorted(payload))));
export const b64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (text: string) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (char) => char.charCodeAt(0));
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);

export async function verify(text: string, trusted: Key[]): Promise<Result> {
  if (text.length > LIMIT) return tooLarge();
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    return { ...NONE, verdict: 'error', reason: 'not_json' };
  }
  if (!record(file) || !record(file.payload) || (file.schema !== RECEIPT && file.schema !== PACKET))
    return { ...NONE, verdict: 'error', reason: record(file) && typeof file.schema === 'string' && file.schema.startsWith('pactlatch.') ? 'unsupported_schema' : 'not_a_receipt' };
  const payload = file.payload;
  const facts = Array.isArray(payload.facts) ? payload.facts.filter(record) : [];
  const base = {
    ...NONE,
    packet: file.schema === PACKET,
    payload,
    carried: Array.isArray(file.keys) && file.keys.length > 0,
    stale: Date.parse(String(payload.issued_at)) - Date.parse(String(payload.facts_as_of)) > Number(payload.freshness_s) * 1000,
    missing: facts.filter((fact) => fact.value === null).map((fact) => String(fact.name)),
  };
  if (file.signature_state === 'legacy_unsigned') return { ...base, verdict: 'legacy_unsigned', reason: 'no_signature' };
  if (file.signature_state === 'pending' || typeof file.signature !== 'string') return { ...base, verdict: 'signature_pending', reason: 'not_signed_yet' };
  // Only the trusted set decides. A key the file carries is the file vouching for itself.
  const key = trusted.find((each) => each.kid === payload.kid && each.issuer === payload.issuer);
  if (!key) return { ...base, verdict: 'unknown_issuer', reason: 'key_not_trusted' };
  let signature: Uint8Array<ArrayBuffer>;
  let known: Uint8Array<ArrayBuffer>;
  try {
    signature = unb64(file.signature);
    known = unb64(key.public_key);
  } catch {
    return { ...base, verdict: 'invalid', reason: 'signature_malformed' };
  }
  try {
    const held = await crypto.subtle.importKey('raw', known, { name: 'Ed25519' }, false, ['verify']);
    if (!(await crypto.subtle.verify('Ed25519', held, signature, canonical(payload)))) return { ...base, verdict: 'invalid', reason: 'signature_mismatch' };
  } catch {
    return { ...base, verdict: 'error', reason: 'no_ed25519' };
  }
  return { ...base, verdict: 'valid', reason: 'ok', archived: key.status === 'archived' };
}
