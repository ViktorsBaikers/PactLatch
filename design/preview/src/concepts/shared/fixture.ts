// One synthetic agent, its owner and its connections, shared by every concept. All of it is fictional.
export type Locale = 'en' | 'ru' | 'lv';
export const LOCALES: Locale[] = ['en', 'ru', 'lv'];
export const CONCEPTS = ['a', 'b', 'c'] as const;
export type Concept = (typeof CONCEPTS)[number];
export const SCENES = ['home', 'passport', 'approval'] as const;
export type Scene = (typeof SCENES)[number];

export const owner = 'Alex';
// The global identifier is the owner's: no site ever receives it.
export const agent = { name: 'Atlas', id: 'agt_7k2m9x4q', version: '2.1', publisher: 'fernhill.example' };
export const INSTANCES = [
  { id: 'laptop', state: 'active' },
  { id: 'server', state: 'paused' },
] as const;

export type SiteId = 'forum' | 'hotel' | 'shop';
export type Right = 'read' | 'draft' | 'publish' | 'search' | 'reserve' | 'browse' | 'order';
export interface Site {
  name: string;
  domain: string;
  // The only name this site has for the agent.
  link: string;
  requested: Right[];
  granted: Right[];
  // What mass revocation ended with at this site.
  revoked: 'confirmed' | 'waiting';
}
export const SITES: Record<SiteId, Site> = {
  forum: { name: 'Quay Forum', domain: 'quayforum.example', link: 'member-42', requested: ['read', 'draft', 'publish'], granted: ['read', 'draft'], revoked: 'confirmed' },
  hotel: { name: 'Hotel Linden', domain: 'hotellinden.example', link: 'visitor-17', requested: ['search', 'reserve'], granted: ['search', 'reserve'], revoked: 'confirmed' },
  shop: { name: 'Paper Lantern', domain: 'paperlantern.example', link: 'buyer-08', requested: ['browse', 'order'], granted: ['browse', 'order'], revoked: 'waiting' },
};
export const SITE_IDS = Object.keys(SITES) as SiteId[];
export const LIMITS: Partial<Record<Right, number>> = { reserve: 30000, order: 5000 };

// The flight: approved at 199.00 EUR, then the fee rose by 7.00 EUR before payment.
export const CURRENCY = 'EUR';
export const AGREED = { revision: 1, fare: 16400, fee: 3500, total: 19900 };
export const NOW = { revision: 2, fare: 16400, fee: 4200, total: 20600 };
export const DELTA = NOW.total - AGREED.total;
export const airline = { name: 'Linnet Air', domain: 'linnetair.example', link: 'traveler-63', limit: 25000, instance: 'laptop' };

export type TermId = 'passenger' | 'baggage' | 'cancellation' | 'fare' | 'fee' | 'total';
export interface Term {
  id: TermId;
  agreed?: number;
  now?: number;
  changed: boolean;
}
// Reading order of the terms. Text values live in copy.ts under termValues.
export const TERMS: Term[] = [
  { id: 'passenger', changed: false },
  { id: 'baggage', changed: false },
  { id: 'cancellation', changed: false },
  { id: 'fare', agreed: AGREED.fare, now: NOW.fare, changed: false },
  { id: 'fee', agreed: AGREED.fee, now: NOW.fee, changed: true },
  { id: 'total', agreed: AGREED.total, now: NOW.total, changed: true },
];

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
