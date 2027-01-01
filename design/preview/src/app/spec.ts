// What a work screen is made of. A screen describes one of its states as data; View.astro draws it inside its frame.
import type { Locale } from '../system/shared/fixture';
import type { Block, Cell, Link } from '../site/spec';
import type { NavId, Wire } from './wire';

// The words for one action of the inventory: the label, how the button looks, and for a decision the sentence that says what follows.
export type Say = string | { text: string; kind?: Link['kind']; says?: string; off?: string; focus?: boolean };

// What the frame around the screen shows.
export interface Frame {
  env?: 'test' | 'live';
  // The organization named in the frame; without one the frame says the cabinet is personal.
  org?: string;
  // Console only: the screen has no sections of the cabinet beside it.
  bare?: boolean;
  // Console only: the page belongs to the installation and not to one organization. cloud: a managed cloud that serves many organizations. self: an installation its owner runs.
  platform?: 'cloud' | 'self';
  // One message of the frame itself: writes paused, support present, the session about to end.
  banner?: Block;
  // A list of the frame drawn open.
  open?: 'org' | 'nav';
  // Gate only: the service the person came from and will return to.
  // next: the person has not been there yet and is about to leave for it.
  party?: { name: string; domain: string; status: Cell; next?: boolean };
  // Gate only: the owner is signed in on this page, so the frame names them.
  signed?: boolean;
  // Host only: the name of the site whose page this is.
  host?: string;
  // Host only: the page is the package's own page inside the host's admin. where: its place in the host's own menu, in words. facts: what every screen of the package names (the site in scope, the environment).
  // menu: the host's own menu, in plain words and neutral ink, with the item the package's page stands under. It shows where the page lives and leads nowhere.
  admin?: { where: string; pkg: string; label: string; tabs: { text: string; href: string; current?: boolean }[]; facts?: [string, string][]; menu?: { place: 'side' | 'top'; items: string[]; current: number } };
  // Whose cabinet this is, when it is not the owner's of the fixture.
  user?: string;
}

export interface AppSpec {
  title: string;
  lead?: string;
  // The object in the path above the head, such as the agent's name.
  crumb?: string;
  // Where the path leads when not to the first state of the section and to the agent: another state, or false for plain text.
  path?: { section?: string | false; crumb?: string | false };
  // Facts about the object that are never merged into one mark, each with its own ring.
  marks?: [string, Cell][];
  // Messages above the body.
  top?: Block[];
  blocks: Block[];
  // A label for each action the inventory gives this state. An action a block already used through w.to() needs none.
  acts?: Record<string, Say>;
  // A sentence for each event the inventory gives this state: what the system does next. Drawn as a marked simulation.
  events?: Record<string, string>;
  // Links the inventory does not list: a retry in a standard state, a tab of the same object.
  extra?: Link[];
  // The actions stand under the head, before the body: the one way forward from a list.
  actsAt?: 'head';
  // The body draws its own head (the passport).
  bare?: boolean;
  // This state is drawn in another frame than its screen: in the gate for somebody who is not signed in to the cabinet, in the console for the one state of a gate screen that staff see.
  surface?: 'gate' | 'console';
  // This state belongs to another section of the console than the rest of its screen.
  nav?: NavId;
  // A final action asked again over the screen: what it ends, then the actions of the state, with the focus on the refusal.
  // field: the one thing the person must write before the action counts: a reason, or the exact name of what is deleted.
  dialog?: { title: string; text?: string; ends?: [what: string, result: string][]; field?: { label: string; hint?: string; area?: boolean } };
  frame?: Frame;
}
// Returns nothing for a state it does not draw itself: a standard state is then derived from the screen's base state.
export type AppBuild = (state: string, locale: Locale, w: Wire) => AppSpec | undefined;

export const STANDARD = ['loading', 'partial', 'stale', 'forbidden', 'error', 'offline', 'reopen'] as const;
export type Standard = (typeof STANDARD)[number];

export type Three = [en: string, ru: string, lv: string];
export interface Entry {
  build: AppBuild;
  frame: 'console' | 'gate' | 'host' | 'channel';
  // A channel without a screen: which one this message belongs to.
  channel?: 'email' | 'print' | 'cli' | 'agent';
  // Which item of the side navigation is the present one.
  nav?: NavId;
  // The state a standard state is derived from, and the one a retry leads to.
  base: string;
  // What is loading, and the part that is named when it fails to load. A channel without a screen has no standard states and needs neither.
  noun?: Three;
  part?: Three;
  // The heading while the page loads or fails to load, where the heading of the base state tells an outcome ("Booked", "You refused"): nothing was read yet, so nothing is claimed.
  plain?: Three;
  // The address of the page when the inventory's route is not one: a page inside a host's admin.
  path?: string;
  // The sentence of a standard state for this screen, where the common one would not be true of it.
  says?: Partial<Record<'stale' | 'offline' | 'reopen' | 'forbidden', Three>>;
}
