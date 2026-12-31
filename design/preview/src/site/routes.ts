// The public site as one map: every route, the state the preview opens it in, and where it sits in the menu.
import type { Locale } from '../system/shared/fixture';

export const prefix = (locale: Locale) => (locale === 'en' ? '' : `/${locale}`);
// A link to one state of one screen. In the preview a state is a page of its own.
const STATES = Object.keys(import.meta.glob('../states/*/*.astro'));
// A link to a state nobody drew stops the build, so no page of the site can point at nothing.
export function to(locale: Locale, pair: string, query = '') {
  if (!STATES.includes(`../states/${pair}.astro`)) throw new Error(`no state ${pair}`);
  return `${prefix(locale)}/s/${pair}/${query ? `?${query}` : ''}`;
}

export const PAGES = {
  home: { path: '/', pair: 'D02-HOME/default' },
  quickstart: { path: '/quickstart', pair: 'D03-QUICKSTART/routes' },
  playground: { path: '/playground', pair: 'D02-PLAYGROUND/flight' },
  verify: { path: '/verify', pair: 'D03-VERIFY/idle' },
  docs: { path: '/docs', pair: 'D03-DOCS/index' },
  api: { path: '/api', pair: 'D03-API/overview' },
  protocol: { path: '/protocol', pair: 'D03-PROTOCOL/overview' },
  integrations: { path: '/integrations', pair: 'D03-INTEGRATIONS/all' },
  compatibility: { path: '/integrations/wordpress/compatibility', pair: 'D03-COMPATIBILITY/matrix' },
  login: { path: '/developers/agent-login', pair: 'D16-AGENT-LOGIN/choose' },
  benchmarks: { path: '/benchmarks', pair: 'D03-BENCHMARKS/methodology' },
  selfhost: { path: '/self-host', pair: 'D02-SELFHOST/default' },
  cloud: { path: '/cloud', pair: 'D02-CLOUD/default' },
  releases: { path: '/releases', pair: 'D02-RELEASES/list' },
  policy: { path: '/releases/support-policy', pair: 'D02-SUPPORT-POLICY/policy' },
  // No managed cloud is deployed, so every link to the status opens the page that says it reports nothing.
  status: { path: '/status', pair: 'D02-STATUS/empty' },
  community: { path: '/community', pair: 'D02-COMMUNITY/default' },
  governance: { path: '/governance', pair: 'D02-GOVERNANCE/overview' },
  support: { path: '/support', pair: 'D02-SUPPORT/channels' },
  abuse: { path: '/report-abuse', pair: 'D02-REPORT-ABUSE/form' },
  // A legal text opens as what it is today: a draft that waits for the owner's review.
  security: { path: '/security', pair: 'D02-SECURITY/pending-owner-review' },
  privacy: { path: '/privacy', pair: 'D02-PRIVACY/pending-owner-review' },
  terms: { path: '/terms', pair: 'D02-TERMS/pending-owner-review' },
  license: { path: '/license', pair: 'D02-LICENSE/default' },
  subprocessors: { path: '/subprocessors', pair: 'D02-SUBPROCESSORS/pending-owner' },
  accessibility: { path: '/accessibility', pair: 'D02-ACCESSIBILITY/statement' },
  directory: { path: '/directory', pair: 'D14-DIRECTORY/search' },
} as const;
export type PageId = keyof typeof PAGES;

export const MAIN: PageId[] = ['docs', 'integrations', 'playground', 'verify'];
export const DOCS: PageId[] = ['docs', 'quickstart', 'api', 'protocol'];
export const MENU: [group: 'start' | 'build' | 'run' | 'project' | 'legal', pages: PageId[]][] = [
  ['start', ['home', 'quickstart', 'playground', 'verify']],
  ['build', ['docs', 'api', 'protocol', 'integrations', 'compatibility', 'login', 'benchmarks']],
  ['run', ['selfhost', 'cloud', 'releases', 'policy', 'status']],
  ['project', ['directory', 'community', 'governance', 'support', 'abuse']],
  ['legal', ['security', 'privacy', 'terms', 'license', 'subprocessors', 'accessibility']],
];
export const FOOT: PageId[] = ['security', 'privacy', 'terms', 'license', 'subprocessors', 'accessibility', 'abuse', 'status', 'community', 'support'];

// The route a screen is served at. Screens with no route of their own (the shell, the error pages) have none and are not indexed.
const ROUTE: Record<string, string> = {
  ...Object.fromEntries(Object.values(PAGES).map((page) => [page.pair.split('/')[0], page.path])),
  'D03-INTEGRATION': '/integrations/wordpress',
};
// The production origin is not decided: the reserved .example name marks where it goes.
export const ORIGIN = 'https://pactlatch.example';
export const LOCALES: Locale[] = ['en', 'ru', 'lv'];
export function canonical(screen: string, locale: Locale): string | null {
  const path = ROUTE[screen];
  return path ? `${ORIGIN}${prefix(locale)}${path === '/' && locale !== 'en' ? '' : path}` : null;
}
