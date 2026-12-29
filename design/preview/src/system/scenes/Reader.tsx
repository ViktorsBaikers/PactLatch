// Who is looking at the seal, and the one switch that stops a service. The seal itself is static markup; this writes its state.
import { useState } from 'react';
import { Switch } from 'react-aria-components';
import { copy, say } from '../shared/copy';
import { SITES, agent, type Locale } from '../shared/fixture';
import { useView, type View } from '../shared/flow';
import { useLatches } from '../shared/latches';
import { Who, useSeal } from './sealing';

export default function Reader({ locale, first }: { locale: Locale; first?: View }) {
  const c = copy(locale);
  const { value, go } = useView(first);
  const { latches, set } = useLatches();
  const [paused, setPaused] = useState(false);
  useSeal('seal', { view: value, latches, paused });
  const id = value === 'owner' ? null : value;
  const site = id ? SITES[id] : null;
  const on = id ? latches[id] === 'on' : true;
  const tokens: Record<string, string> = site ? { site: site.name, link: site.link } : {};
  return (
    <div className="reader">
      <Who locale={locale} value={value} onChange={go} />
      <div className="known">
        <p className="known__name code" data-site={site ? '' : undefined}>
          {site ? site.link : agent.id}
        </p>
        <p className="known__note">{!site ? c.explain.owner : on ? say(c.explain.site, tokens) : say(c.access.paused, tokens)}</p>
      </div>
      <div className="reader__acts">
        {site && id && (
          <Switch className="latch" isSelected={on} onChange={(selected) => set(id, selected ? 'on' : 'paused')}>
            <span className="latch__track" />
            {say(c.access.of, tokens)}
          </Switch>
        )}
        <button className="motion" type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>
          {c.motion}
        </button>
      </div>
    </div>
  );
}
