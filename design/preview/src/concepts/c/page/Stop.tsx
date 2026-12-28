// One switch per service and the stop for all three. The rings above are static markup; this writes their state.
import { Switch } from 'react-aria-components';
import { copy } from '../../shared/copy';
import { SITES, SITE_IDS, type Locale } from '../../shared/fixture';
import { useLatches } from '../../shared/latches';
import { useSeal } from './sealing';

export default function Stop({ locale, target }: { locale: Locale; target: string }) {
  const c = copy(locale);
  const { latches, set, stopAll, reset, allOff } = useLatches();
  useSeal(target, { latches });
  const state = { on: c.states.active, paused: c.states.paused, off: c.states.revoked };
  return (
    <div className="stopper">
      <ul className="stopper__rows">
        {SITE_IDS.map((id) => (
          <li key={id}>
            <Switch className="latch" isSelected={latches[id] === 'on'} isDisabled={latches[id] === 'off'} onChange={(on) => set(id, on ? 'on' : 'paused')}>
              <span className="latch__track" />
              {SITES[id].name}
            </Switch>
            <span className="stopper__state">{state[latches[id]]}</span>
          </li>
        ))}
      </ul>
      <div className="stopper__acts">
        <button type="button" className="btn" onClick={allOff ? reset : stopAll}>
          {allOff ? c.access.reset : c.access.all}
        </button>
        <p className="stopper__done" aria-live="polite">
          {allOff ? c.access.done : ''}
        </p>
      </div>
    </div>
  );
}
