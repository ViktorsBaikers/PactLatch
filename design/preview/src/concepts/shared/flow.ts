// Client state shared by the three concepts, so they differ in form and not in behavior.
import { useEffect, useRef, useState } from 'react';

function useQueryState<T extends string>(name: string, values: readonly T[]) {
  // The server always renders the first value; ?name=value selects another one after hydration (used by CI frames and deep links).
  const [value, setValue] = useState<T>(values[0]);
  const moved = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get(name) as T | null;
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

export const DEMO = ['agreed', 'changed', 'declined'] as const;
export type Demo = (typeof DEMO)[number];
// Home page demo. agreed: approved at 199.00. changed: fee raised, approval void. declined: the visitor declined the new terms.
export const useDemo = () => useQueryState<Demo>('demo', DEMO);
