// Every screen of the public site (D02), the docs (D03), the public directory (D14) and the page for site owners (D16): which builder draws it, and what the page says about itself to a search engine.
import type { Locale } from '../system/shared/fixture';
import { benchmarks } from './copy/bench';
import { compatibility, integration, integrations } from './copy/catalog';
import { chrome } from './copy/chrome';
import { directory } from './copy/directory';
import { api, docs, protocol, quickstart } from './copy/docs';
import { home } from './copy/home';
import { login } from './copy/login';
import { play } from './copy/play';
import { cloud, down, missing, offline, policy, releases, selfhost, status } from './copy/run';
import { abuse, accessibility, community, governance, license, privacy, security, subprocessors, support, terms } from './copy/trust';
import { words } from './copy/verify';
import { copy } from '../system/shared/copy';
import { PAGES, to, type PageId } from './routes';
import type { Draw } from './figure';

// lang: the page's text is in one language whatever the language of the site around it.
// text: a text read from top to bottom, with a smaller head and one column of reading width.
export const READ: Record<string, { build: Draw; page?: PageId; docs?: boolean; lang?: Locale; text?: boolean }> = {
  'D02-SHELL': { build: chrome },
  'D02-SECURITY': { build: security, page: 'security' },
  'D02-PRIVACY': { build: privacy, page: 'privacy', text: true },
  'D02-TERMS': { build: terms, page: 'terms', text: true },
  'D02-LICENSE': { build: license, page: 'license', text: true },
  'D02-SELFHOST': { build: selfhost, page: 'selfhost' },
  'D02-CLOUD': { build: cloud, page: 'cloud' },
  'D02-RELEASES': { build: releases, page: 'releases' },
  'D02-STATUS': { build: status, page: 'status' },
  'D02-COMMUNITY': { build: community, page: 'community' },
  'D02-OFFLINE': { build: offline },
  'D02-404': { build: missing },
  'D02-5XX': { build: down },
  'D02-SUPPORT': { build: support, page: 'support' },
  'D02-REPORT-ABUSE': { build: abuse, page: 'abuse' },
  'D02-ACCESSIBILITY': { build: accessibility, page: 'accessibility', text: true },
  'D02-SUBPROCESSORS': { build: subprocessors, page: 'subprocessors', text: true },
  'D02-GOVERNANCE': { build: governance, page: 'governance', text: true },
  'D02-SUPPORT-POLICY': { build: policy, page: 'policy', text: true },
  'D03-DOCS': { build: docs, page: 'docs', docs: true },
  'D03-QUICKSTART': { build: quickstart, page: 'quickstart', docs: true },
  'D03-API': { build: api, page: 'api', docs: true, lang: 'en' },
  'D03-PROTOCOL': { build: protocol, page: 'protocol', docs: true },
  'D03-INTEGRATIONS': { build: integrations, page: 'integrations' },
  'D03-INTEGRATION': { build: integration, page: 'integrations' },
  'D03-BENCHMARKS': { build: benchmarks, page: 'benchmarks' },
  'D03-COMPATIBILITY': { build: compatibility, page: 'compatibility' },
  'D14-DIRECTORY': { build: directory, page: 'directory' },
  'D16-AGENT-LOGIN': { build: login, page: 'login' },
};

// The tree of the docs: each part with the pages under it, in reading order.
const TREE: [page: PageId, screen: string, states: string[]][] = [
  ['docs', 'D03-DOCS', ['article', 'revocation', 'simulation', 'effective-rights']],
  ['quickstart', 'D03-QUICKSTART', ['l1-forum', 'steps', 'result', 'troubleshoot']],
  ['api', 'D03-API', ['endpoint', 'schema', 'errors']],
  ['protocol', 'D03-PROTOCOL', ['states', 'receipt', 'glossary']],
];
export interface Leaf {
  text: string;
  href: string;
  current?: boolean;
  lang?: Locale;
  sub?: Leaf[];
}
// names: the names of the four parts, from the shell. A page under a part takes its name from its own head.
export function tree(locale: Locale, pair: string, names: Record<PageId, string>): { items: Leaf[]; prev?: Leaf; next?: Leaf } {
  const [screen, state] = pair.split('/');
  // Every other state of the docs is the first article, except the one that says the article is not in the version being read.
  const at = screen !== 'D03-DOCS' || state === 'index' || TREE[0][2].includes(state) ? pair : state === 'missing-in-version' ? '' : 'D03-DOCS/article';
  const items = TREE.map(
    ([page, id, states]): Leaf => ({
      text: names[page],
      href: to(locale, PAGES[page].pair),
      current: PAGES[page].pair === at,
      sub: states.map((each): Leaf => ({ text: READ[id].build(each, locale).title, href: to(locale, `${id}/${each}`), current: `${id}/${each}` === at, lang: READ[id].lang })),
    }),
  );
  const flat = items.flatMap((item) => [item, ...(item.sub ?? [])]);
  const i = flat.findIndex((leaf) => leaf.current);
  return { items, prev: i > 0 ? flat[i - 1] : undefined, next: i >= 0 ? flat[i + 1] : undefined };
}
export const DRAWN = ['D02-HOME', 'D02-PLAYGROUND', 'D03-VERIFY', ...Object.keys(READ)];

// The title and the description of one state, or null for a screen this site does not draw.
export function seo(screen: string, state: string, locale: Locale): { title: string; description: string } | null {
  if (screen === 'D02-HOME') return { title: home(locale).title, description: copy(locale).description };
  if (screen === 'D02-PLAYGROUND') return { title: `${play(locale).title} | PactLatch`, description: play(locale).lead };
  if (screen === 'D03-VERIFY') return { title: `${words(locale).title} | PactLatch`, description: words(locale).lead };
  const spec = READ[screen]?.build(state, locale);
  return spec ? { title: `${spec.title} | PactLatch`, description: spec.lead } : null;
}
