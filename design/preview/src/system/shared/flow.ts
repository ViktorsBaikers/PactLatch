// Client state of the reference scenes: who is looking, which step, which connections are on.
import { useEffect, useRef, useState } from 'react';

function useQueryState<T extends string>(name: string, values: readonly T[], alias: Record<string, T> = {}, first: T = values[0]) {
  // The server renders the first value, or the one a page asks for; ?name=value selects another one after hydration (used by CI frames and deep links).
  const [value, setValue] = useState<T>(first);
  const moved = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get(name);
    const asked = (raw && alias[raw]) || (raw as T | null);
    if (asked && values.includes(asked)) setValue(asked);
  }, []);
  useEffect(() => {
    // After a person changes the step, focus goes to its heading and never to an action button.
    if (moved.current) heading.current?.focus();
  }, [value]);
  const go = (next: T) => {
    moved.current = true;
    setValue(next);
  };
  return { value, go, heading };
}

export const STEPS = ['notice', 'review', 'approved', 'declined'] as const;
export type Step = (typeof STEPS)[number];
// notice: terms changed, earlier approval void. review: agreed against now, with the new decision. approved / declined: outcome.
export const useStep = () => useQueryState<Step>('step', STEPS);

export const VIEWS = ['owner', 'forum', 'hotel', 'shop'] as const;
export type View = (typeof VIEWS)[number];
// Who is looking at the agent. ?view=site is the home page's name for the forum's side.
export const useView = (first?: View) => useQueryState<View>('view', VIEWS, { site: 'forum' }, first);

export const ACCESS = ['on', 'paused', 'revoked', 'all'] as const;
export type Access = (typeof ACCESS)[number];
// The forum's connection. paused keeps the local link, revoked ends it, all is mass revocation across the three services.
export const useAccess = () => useQueryState<Access>('access', ACCESS);
