// The identifiers of the one synthetic deal every approval, result, receipt and message is about. All of them are fictional.
export const IDS = {
  offer: 'ofr_5p8d2w',
  operation: 'op_9f3k7c2a',
  receipt: 'rcp_4m7t1q9z',
  // One record, one identifier: every other outcome of the story has a receipt of its own.
  receipts: { refusal: 'rcp_7d2w9k3e', review: 'rcp_2c5n8v1h', mismatch: 'rcp_9x3b6j4m', unknown: 'rcp_5g8r2t7y', group: 'rcp_6h1z4p8u', legacy: 'rcp_0b1t5s8y' },
  // An operation imported from an earlier system, long before the trip.
  legacyOperation: 'op_1a0c5e7f',
  group: 'grp_2h6n8v',
  dispute: 'dsp_3c8w5x',
  packet: 'pkt_6r1y4b',
  // What the airline calls its own request and its own booking.
  // The refund of the 7.00 EUR, the new offer after the first one ended, and the last seat lost to another buyer.
  refund: 'op_5r8c1m4x',
  nextOffer: 'ofr_8h3n6q',
  lostSeat: 'op_8e2f5a7c',
  request: 'req_LA-88213',
  booking: 'LA7QK2',
  key: 'kid_2026_11',
  // The longest identifier a channel must carry without cutting it: 128 characters.
  long: 'op_9f3k7c2a-4d81-4b6e-9a57-0c2e7f1b8d36.eu-central-1.fernhill.test.trip-2026-12-29.flight-rix-lis.item-03.attempt-002.retry-0003',
};
// The second organization of the story: the one Alex Morgan creates and runs first (D04). Fernhill Labs has another owner, Idris Vale.
export const NEW_ORG = { name: 'Harbor Lane Studio', slug: 'harbor-lane' };
// The identity provider Fernhill Labs runs for its own people and service agents. It is not the issuer of personal agents (pactlatch.example).
export const ORG_IDP = 'id.fernhill.example';
