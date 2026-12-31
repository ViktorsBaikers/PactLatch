// Sample receipts and packets for the verifier, signed at build time. The demo keys are derived from the phrases below, so anyone
// can derive them too: they show how a check reads and prove nothing about a real issuer. Never import this from an island.
import { DELTA, NOW, airline } from '../system/shared/fixture';
import { IDS } from '../app/ids';
import { PACKET, RECEIPT, b64, canonical, type Key } from './verify';

const ISSUER = 'pactlatch.example';
// The fixed head of an Ed25519 private key in PKCS #8; the 32 bytes of the seed follow it.
const PKCS8 = [0x30, 0x2e, 0x02, 0x01, 0x00, 0x30, 0x05, 0x06, 0x03, 0x2b, 0x65, 0x70, 0x04, 0x22, 0x04, 0x20];
async function pair(kid: string) {
  const seed = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`pactlatch demo key ${kid}`)));
  const secret = await crypto.subtle.importKey('pkcs8', new Uint8Array([...PKCS8, ...seed]), { name: 'Ed25519' }, true, ['sign']);
  return { kid, secret, public_key: (await crypto.subtle.exportKey('jwk', secret)).x! };
}
const sign = async (payload: unknown, secret: CryptoKey) => b64(new Uint8Array(await crypto.subtle.sign('Ed25519', secret, canonical(payload))));
const file = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;

export async function samples() {
  const [now, old, other] = await Promise.all(['demo-2026-2', 'demo-2026-1', 'other-2026-1'].map(pair));
  const keys: Key[] = [
    { kid: now.kid, issuer: ISSUER, status: 'active', public_key: now.public_key },
    { kid: old.kid, issuer: ISSUER, status: 'archived', public_key: old.public_key },
  ];
  const review = {
    receipt_id: 'rcp-demo-0001',
    issuer: ISSUER,
    kid: now.kid,
    issued_at: '2026-12-01T10:15:04Z',
    facts_as_of: '2026-12-01T10:15:02Z',
    freshness_s: 60,
    scope: 'flight:book at linnetair.example',
    operation_id: 'demo.flight.1',
    state: 'review',
    effect: 'none',
    effect_count: 0,
    verification: 'mismatch',
    diff: [{ path: '/fee', expected: 'masked', observed: 'masked' }],
  };
  const done = { ...review, receipt_id: 'rcp-demo-0002', scope: 'order:create at paperlantern.example', operation_id: 'demo.order.1', state: 'committed', effect: 'committed', effect_count: 1, verification: 'match', diff: [] };
  const receipt = async (payload: Record<string, unknown>, by = now) => ({ schema: RECEIPT, signature_state: 'signed', payload: { ...payload, kid: by.kid }, signature: await sign({ ...payload, kid: by.kid }, by.secret) });
  const packet = async (observed: string | null) => {
    const payload = {
      packet_id: observed ? 'pkt-demo-0007' : 'pkt-demo-0008',
      issuer: ISSUER,
      kid: now.kid,
      issued_at: '2026-12-02T09:00:00Z',
      facts_as_of: '2026-12-02T08:59:30Z',
      freshness_s: 60,
      scope: 'dispute over rcp-demo-0001',
      receipts: ['rcp-demo-0001'],
      facts: [
        { name: 'offer', value: 'sha256:51b07ae3' },
        { name: 'approval', value: 'sha256:0c9d27f1' },
        { name: 'observed_terms', value: observed },
      ],
      outcome: observed ? 'review' : null,
    };
    return { schema: PACKET, signature_state: 'signed', payload, signature: await sign(payload, now.secret) };
  };
  const refusal = await receipt(review);
  // The packet of the story, which D14-PACKET exports as a ZIP: this is what its manifest says. One original is not in it, and the charge is not what was agreed.
  const disputed = {
    packet_id: IDS.packet,
    issuer: ISSUER,
    kid: now.kid,
    issued_at: '2026-12-29T13:30:00Z',
    facts_as_of: '2026-12-29T12:13:00Z',
    freshness_s: 7200,
    scope: `dispute ${IDS.dispute} at ${airline.domain}`,
    receipts: [IDS.receipts.mismatch],
    facts: [
      { name: 'consent', value: 'sha256:0c9d27f1' },
      { name: 'observed_charge', value: 'sha256:7d1e44b9' },
      { name: 'payment_record', value: null },
    ],
    outcome: 'mismatch',
    amounts: { agreed: NOW.total, charged: NOW.total + DELTA },
  };
  const foreign = await receipt({ ...done, receipt_id: 'rcp-else-0017', issuer: 'elsewhere.example' }, other);
  return {
    keys,
    files: {
      valid: file(await receipt({ ...review, receipt_id: 'rcp-demo-0006', operation_id: 'demo.flight.2', state: 'committed', effect: 'committed', effect_count: 1, verification: 'match', diff: [] })),
      refusal: file(refusal),
      quickstart: file(await receipt(done)),
      'valid-archived-key': file(await receipt({ ...done, receipt_id: 'rcp-demo-0005', issued_at: '2026-06-03T08:00:04Z', facts_as_of: '2026-06-03T08:00:01Z' }, old)),
      // The signed receipt with one figure altered afterwards.
      invalid: file({ ...refusal, payload: { ...refusal.payload, effect_count: 1, effect: 'committed' } }),
      'unknown-issuer': file({ ...foreign, keys: [{ kid: other.kid, public_key: other.public_key }] }),
      'legacy-unsigned': file({ schema: RECEIPT, signature_state: 'legacy_unsigned', payload: { ...done, receipt_id: 'rcp-legacy-0412', issued_at: '2025-03-10T12:00:00Z', facts_as_of: '2025-03-10T12:00:00Z' }, signature: null }),
      'signature-pending': file({ schema: RECEIPT, signature_state: 'pending', payload: { ...done, receipt_id: 'rcp-demo-0003' }, signature: null }),
      'freshness-limited': file(await receipt({ ...done, receipt_id: 'rcp-demo-0004', facts_as_of: '2026-12-01T10:09:00Z' })),
      'packet-verdicts': file(await packet('sha256:7d1e44b9')),
      'packet-incomplete': file(await packet(null)),
      'packet-dispute': file({ schema: PACKET, signature_state: 'signed', payload: disputed, signature: await sign(disputed, now.secret) }),
      error: file({ schema: 'pactlatch.receipt/9', payload: {} }),
    } as Record<string, string>,
  };
}
