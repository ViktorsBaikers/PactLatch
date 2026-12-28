// One synthetic operation shared by every concept. All of it is fictional.
// Identifiers and the projection follow the POST /v1/offers example of PRD 5.
export type Locale = 'en' | 'ru' | 'lv';
export const LOCALES: Locale[] = ['en', 'ru', 'lv'];
export const CONCEPTS = ['a', 'b', 'c'] as const;
export type Concept = (typeof CONCEPTS)[number];
export type Scene = 'home' | 'approval';

export const CURRENCY = 'EUR';
export const AGREED = { revision: 1, fare: 16400, fee: 3500, total: 19900 };
export const NOW = { revision: 2, fare: 16400, fee: 4200, total: 20600 };
export const DELTA = NOW.total - AGREED.total;

export const person = 'Marta Ozola';
export const agent = 'Trip Planner';
export const recipient = { name: 'Linnet Air', domain: 'linnetair.example' };
export const ids = {
  operation: 'trip-842.flight.1',
  offer: 'offer-52',
  decision: 'decision-54',
  receipt: 'receipt-55',
  grant: 'grant-18',
  action: 'travel.reserve',
};
export const axes = { state: 'review', verification: 'mismatch', delivery: 'acknowledged', effect: 'none', group: 'independent' };

export type TermId = 'fare' | 'fee' | 'total' | 'cancellation' | 'baggage' | 'passenger';
export interface Term {
  id: TermId;
  kind: 'money' | 'text';
  agreed?: number;
  now?: number;
  changed: boolean;
}
// Order is the reading order of the terms. Text values live in copy.ts under termValues.
export const terms: Term[] = [
  { id: 'passenger', kind: 'text', changed: false },
  { id: 'baggage', kind: 'text', changed: false },
  { id: 'cancellation', kind: 'text', changed: false },
  { id: 'fare', kind: 'money', agreed: AGREED.fare, now: NOW.fare, changed: false },
  { id: 'fee', kind: 'money', agreed: AGREED.fee, now: NOW.fee, changed: true },
  { id: 'total', kind: 'money', agreed: AGREED.total, now: NOW.total, changed: true },
];

// What the client application received after the re-check (PRD 5 projection, with this scene's numbers).
export const projection = {
  operation_id: ids.operation,
  state: axes.state,
  verification: axes.verification,
  delivery: axes.delivery,
  effect: axes.effect,
  receipt_id: ids.receipt,
  reason_code: 'terms_changed',
  diff: [
    { path: '/items/0/fee/minor', expected: String(AGREED.fee), observed: String(NOW.fee) },
    { path: '/items/0/total/minor', expected: String(AGREED.total), observed: String(NOW.total) },
  ],
  next_actions: ['request_new_offer', 'dismiss'],
};
export const projectionJson = JSON.stringify(projection, null, 2);

// The request a developer sends to create this offer.
export const offerRequestJson = JSON.stringify(
  {
    operation_id: ids.operation,
    action: ids.action,
    version: '1.0.0',
    grant_id: ids.grant,
    mode: axes.group,
    items: [{ line_id: 'outbound', candidates: ['fare-1', 'fare-2'], quantity: 1, select: 'cheapest', max_total: { minor: '25000', currency: CURRENCY } }],
  },
  null,
  2,
);

const SEPARATOR: Record<Locale, string> = { en: '.', ru: ',', lv: ',' };
// Minor units to a display string. The source value is never changed, only its notation.
export function amount(minor: number, locale: Locale, signed = false): string {
  const abs = Math.abs(minor);
  const text = `${Math.floor(abs / 100)}${SEPARATOR[locale]}${String(abs % 100).padStart(2, '0')}`;
  return signed ? `${minor < 0 ? '−' : '+'}${text}` : text;
}
export const money = (minor: number, locale: Locale, signed = false) => `${amount(minor, locale, signed)}\u00a0${CURRENCY}`;

const prefix = (locale: Locale) => (locale === 'en' ? '' : `/${locale}`);
export function href(locale: Locale, concept: Concept, scene: Scene, query = ''): string {
  return `${prefix(locale)}/concepts/${concept}/${scene}/${query ? `?${query}` : ''}`;
}
export const localeLinks = (concept: Concept, scene: Scene) =>
  LOCALES.map((locale) => ({ locale, code: locale.toUpperCase(), name: { en: 'English', ru: 'Русский', lv: 'Latviešu' }[locale], href: href(locale, concept, scene) }));
export const REPOSITORY = 'https://github.com/ViktorsBaikers/PactLatch';
// Routes outside the two compared scenes are not part of this prototype.
export const ELSEWHERE = '#not-in-this-prototype';
