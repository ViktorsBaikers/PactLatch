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
  history: 'D04-HISTORY/list',
  publishers: 'D10-PUBLISHERS/list',
  devices: 'D04-DEVICES/list',
  settings: 'D04-SETTINGS/default',
} as const;
export type NavId = keyof typeof NAV;

export interface Wire {
  pair: string;
  // The route of the screen as a person would see it in the address bar.
  path: string;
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
    path: (route.startsWith('/') ? route.split(',')[0] : '/org/{org}/{env}').replace('{id}', agent.id).replace('{offer_id}', IDS.offer).replace('{operation_id}', IDS.operation).replace('{receipt_id}', IDS.receipt).replace('{group_id}', IDS.group).replace('/l/{token}', '/l/lnk_8q2v5n').replace('{code}', 'K7QF-2M9X').replace('{token}', 'inv_4t8w').replace('{org}', 'fernhill').replace('{env}', 'test'),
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
