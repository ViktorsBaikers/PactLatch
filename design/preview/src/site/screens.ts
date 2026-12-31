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
import type { PageId } from './routes';
import type { Build } from './spec';

// lang: the page's text is in one language whatever the language of the site around it.
export const READ: Record<string, { build: Build; page?: PageId; docs?: boolean; lang?: Locale }> = {
  'D02-SHELL': { build: chrome },
  'D02-SECURITY': { build: security, page: 'security' },
  'D02-PRIVACY': { build: privacy, page: 'privacy' },
  'D02-TERMS': { build: terms, page: 'terms' },
  'D02-LICENSE': { build: license, page: 'license' },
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
  'D02-ACCESSIBILITY': { build: accessibility, page: 'accessibility' },
  'D02-SUBPROCESSORS': { build: subprocessors, page: 'subprocessors' },
  'D02-GOVERNANCE': { build: governance, page: 'governance' },
  'D02-SUPPORT-POLICY': { build: policy, page: 'policy' },
  'D03-DOCS': { build: docs, page: 'docs', docs: true },
  'D03-QUICKSTART': { build: quickstart, page: 'quickstart', docs: true },
  'D03-API': { build: api, page: 'api', docs: true, lang: 'en' },
  'D03-PROTOCOL': { build: protocol, page: 'protocol', docs: true },
  'D03-INTEGRATIONS': { build: integrations, page: 'integrations' },
  'D03-INTEGRATION': { build: integration, page: 'integrations' },
  'D03-BENCHMARKS': { build: benchmarks, page: 'benchmarks' },
  'D03-COMPATIBILITY': { build: compatibility, page: 'integrations' },
  'D14-DIRECTORY': { build: directory, page: 'directory' },
  'D16-AGENT-LOGIN': { build: login, page: 'integrations' },
};
export const DRAWN = ['D02-HOME', 'D02-PLAYGROUND', 'D03-VERIFY', ...Object.keys(READ)];

// The title and the description of one state, or null for a screen this site does not draw.
export function seo(screen: string, state: string, locale: Locale): { title: string; description: string } | null {
  if (screen === 'D02-HOME') return { title: home(locale).title, description: copy(locale).description };
  if (screen === 'D02-PLAYGROUND') return { title: `${play(locale).title} | PactLatch`, description: play(locale).lead };
  if (screen === 'D03-VERIFY') return { title: `${words(locale).title} | PactLatch`, description: words(locale).lead };
  const spec = READ[screen]?.build(state, locale);
  return spec ? { title: `${spec.title} | PactLatch`, description: spec.lead } : null;
}
