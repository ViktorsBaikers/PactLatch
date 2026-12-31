// The transitions of a state come from design/inventory.json, never from the page: a builder names an action, the inventory says where it leads.
import inventory from '../../../inventory.json';
import { agent, type Locale } from '../system/shared/fixture';
import { prefix } from '../site/routes';
import type { Link } from '../site/spec';
import { IDS } from './ids';
import type { AppSpec, Say } from './spec';

interface Step {
  action?: string;
  event?: string;
  to?: string;
}
const DRAWN = new Set(Object.keys(import.meta.glob('../states/*/*.astro')).map((file) => file.slice('../states/'.length, -'.astro'.length)));
const SCREENS = new Map(inventory.screens.map((screen) => [screen.screen_id, screen]));

// A state that is drawn opens as its page. One that is not drawn yet opens the index of its group, which lists it as planned.
export const at = (locale: Locale, pair: string) => (DRAWN.has(pair) ? `${prefix(locale)}/s/${pair}/` : `/g/${pair.slice(0, 3)}/`);

// The sections of the cabinet and the state each opens in. Connections are drawn in their own group.
export const NAV = {
  home: 'D04-HOME/default',
  agents: 'D09-AGENTS/list',
  connections: 'D13-CONNECTIONS/by-agent',
  access: 'D04-AGENTS/active',
  trust: 'D14-TRUST/facts',
  history: 'D04-HISTORY/list',
  publishers: 'D10-PUBLISHERS/list',
  devices: 'D04-DEVICES/list',
  settings: 'D04-SETTINGS/default',
} as const;
// The sections of an organization's console, in groups, and the state each opens in. Only the group of the present page is drawn open.
export const ORG_NAV = {
  build: { services: 'D05-SERVICES/list', actions: 'D05-ACTIONS/list', apps: 'D05-AGENT-APPS/list', recipients: 'D05-SUBSCRIPTIONS/list', credentials: 'D05-CREDENTIALS/list' },
  rules: { policies: 'D05-POLICIES/list', admission: 'D14-POLICY/rules', quotas: 'D05-QUOTAS/usage', notify: 'D05-NOTIFY/rules' },
  operate: { queue: 'D06-QUEUE/all', revocations: 'D06-REVOCATIONS/queue', disputes: 'D06-DISPUTE/list', monitor: 'D06-MONITOR/healthy', controls: 'D06-CONTROLS/running', recovery: 'D06-RECOVERY/window', exports: 'D06-EXPORT/list' },
  org: { members: 'D05-MEMBERS/list', roles: 'D05-ROLES/matrix', orgAgents: 'D15-ORG-AGENTS/list', issuers: 'D15-ISSUERS/list', directory: 'D15-DIRECTORY-SYNC/setup', keys: 'D05-SIGNING-KEYS/active', audit: 'D05-AUDIT/list', retention: 'D06-RETENTION/policies', supportAccess: 'D06-SUPPORT-ACCESS/none', transfer: 'D05-CONFIG-TRANSFER/export', production: 'D05-PRODUCTION/checklist' },
} as const;
// The sections of the installation itself: its environment, its cost, and in a managed cloud the organizations it serves.
export const PLATFORM_NAV = { environment: 'D06-ENVIRONMENT/status', cost: 'D06-COST/overview', orgs: 'D06-CLOUD-ORGS/list', abuse: 'D06-CLOUD-ORGS/abuse-queue', moderation: 'D14-MODERATION/queue', support: 'D06-SUPPORT-SESSION/active' } as const;
type Org = typeof ORG_NAV;
export type OrgNavId = { [G in keyof Org]: keyof Org[G] }[keyof Org];
export type NavId = keyof typeof NAV | OrgNavId | keyof typeof PLATFORM_NAV;
export const SECTIONS = { ...NAV, ...ORG_NAV.build, ...ORG_NAV.rules, ...ORG_NAV.operate, ...ORG_NAV.org, ...PLATFORM_NAV } as Record<NavId, string>;

export interface Wire {
  pair: string;
  // The route of the screen as a person would see it in the address bar.
  path: string;
  // The same route as the inventory writes it, with the names of its identifiers in braces.
  route: string;
  // The first page of the frame: where a person goes when this page has nothing for them.
  home: string;
  steps: Step[];
  // Where an action or an event of this state leads. Naming it here counts as drawing it.
  to: (id: string) => string;
  link: (id: string, text: string, kind?: Link['kind']) => Link;
  // Another state of the same screen, for a tab or a retry the inventory does not list.
  state: (state: string) => string;
  used: Set<string>;
}

export function wire(locale: Locale, screen: string, state: string, home: string): Wire {
  const found = SCREENS.get(screen)?.states.find((each) => each.state_id === state);
  if (!found) throw new Error(`${screen}/${state} is not in the inventory`);
  const steps = ((found as { actions?: Step[] }).actions ?? []) as Step[];
  const used = new Set<string>();
  const route = SCREENS.get(screen)!.route;
  const to = (id: string) => {
    const step = steps.find((each) => (each.action ?? each.event) === id);
    if (!step) throw new Error(`${screen}/${state} has no action or event "${id}" in the inventory`);
    used.add(id);
    // An action with no target is a way back: it leads to the home of its frame.
    return at(locale, step.to ?? home);
  };
  return {
    pair: `${screen}/${state}`,
    // The frame and the embedded buttons have no route of their own: they are shown at the organization's first page.
    path: (route.startsWith('/') ? route.split(',')[0] : '/org/{org}/{env}').replace('{id}', agent.id).replace('{offer_id}', IDS.offer).replace('{operation_id}', IDS.operation).replace('{receipt_id}', IDS.receipt).replace('{group_id}', IDS.group).replace('/l/{token}', '/l/lnk_8q2v5n').replace('{code}', 'K7QF-2M9X').replace('{token}', 'inv_4t8w').replace('{org}', 'fernhill').replace('{env}', 'test').replace('{service}', 'stores-desk').replace('{policy}', 'pol_orders').replace('{delivery_id}', 'dlv_5t2k8m').replace('{dispute_id}', IDS.dispute),
    route: route.startsWith('/') ? route.split(',')[0].trim() : '/org/{org}/{env}',
    home: at(locale, home),
    steps,
    to,
    link: (id, text, kind) => ({ text, href: to(id), kind }),
    state: (other) => at(locale, `${screen}/${other}`),
    used,
  };
}

export interface Resolved {
  acts: Link[];
  choices: { link: Link; says: string }[];
  events: Link[];
}
// Every action and event the inventory gives the state must be drawn, and nothing may be drawn that it does not give.
export function resolve(spec: AppSpec, w: Wire): Resolved {
  const say = (value: Say) => (typeof value === 'string' ? { text: value } : value);
  const ids = (key: 'action' | 'event') => w.steps.map((step) => step[key]).filter((id): id is string => Boolean(id));
  for (const [kind, labels, known] of [['action', spec.acts ?? {}, ids('action')], ['event', spec.events ?? {}, ids('event')]] as const) {
    for (const id of Object.keys(labels)) if (!known.includes(id)) throw new Error(`${w.pair}: the inventory has no ${kind} "${id}"`);
    for (const id of known) if (!(id in labels) && !w.used.has(id)) throw new Error(`${w.pair}: the ${kind} "${id}" of the inventory is not drawn`);
  }
  const named = ids('action')
    .filter((id) => id in (spec.acts ?? {}))
    .map((id) => ({ id, ...say(spec.acts![id]) }));
  const link = (each: (typeof named)[number]): Link => ({ text: each.text, href: w.to(each.id), kind: each.kind, off: each.off, focus: each.focus });
  const decision = named.some((each) => each.says);
  return {
    acts: decision ? [] : named.map(link),
    choices: decision ? named.map((each) => ({ link: link(each), says: each.says ?? '' })) : [],
    events: ids('event')
      .filter((id) => id in (spec.events ?? {}))
      .map((id) => ({ text: spec.events![id], href: w.to(id) })),
  };
}
