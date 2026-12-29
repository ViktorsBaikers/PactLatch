// The status of the design system for an island: the word, and before it the ring that repeats it.
import type { ReactNode } from 'react';

export function Status({ tone, children }: { tone: string; children: ReactNode }) {
  return (
    <span className="status" data-tone={tone}>
      <svg className="status__ring" viewBox="0 0 14 14" aria-hidden="true">
        <circle cx="7" cy="7" r="5.5" />
        <circle className="status__dot" cx="7" cy="7" r="2" />
      </svg>
      {children}
    </span>
  );
}
export const Icon = ({ name }: { name: string }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <use href={`#i-${name}`} />
  </svg>
);
// A switch as a native checkbox, drawn as the latch of the design system.
export function Latch({ on, onChange, children, disabled = false }: { on: boolean; onChange: (next: boolean) => void; children: ReactNode; disabled?: boolean }) {
  return (
    <label className="latch" data-selected={on ? '' : undefined} data-disabled={disabled ? '' : undefined}>
      <input className="visually-hidden" type="checkbox" role="switch" checked={on} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />
      <span className="latch__track" />
      {children}
    </label>
  );
}
