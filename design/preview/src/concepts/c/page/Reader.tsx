// Who is looking at the seal, and the one switch that stops a service. The seal itself is static markup; this writes its state.
import { useEffect, useState } from 'react';
import { Label, Radio, RadioGroup, Switch } from 'react-aria-components';
import { copy, say } from '../../shared/copy';
import { SITES, SITE_IDS, agent, owner, type Locale } from '../../shared/fixture';
import { useView, type View } from '../../shared/flow';
import { useLatches } from '../../shared/latches';
import { words } from '../words';

export default function Reader({ locale }: { locale: Locale }) {
  const c = copy(locale);
  const w = words[locale];
  const { value, go } = useView();
  const { latches, set } = useLatches();
  const [paused, setPaused] = useState(false);
  const id = value === 'owner' ? null : value;
  const site = id ? SITES[id] : null;
  const on = id ? latches[id] === 'on' : true;
  useEffect(() => {
    const seal = document.getElementById('seal');
    if (!seal) return;
    seal.dataset.view = value;
    seal.dataset.off = SITE_IDS.filter((each) => latches[each] !== 'on').join(' ');
    seal.toggleAttribute('data-paused', paused);
  }, [value, latches, paused]);
  const tokens: Record<string, string> = site ? { site: site.name, link: site.link } : {};
  return (
    <div className="reader">
      <RadioGroup className="who" orientation="horizontal" value={value} onChange={(next) => go(next as View)}>
        <Label className="who__label">{c.view.label}</Label>
        <Radio className="who__opt" value="owner">
          {owner}
        </Radio>
        {SITE_IDS.map((each) => (
          <Radio key={each} className="who__opt" value={each}>
            {SITES[each].name}
          </Radio>
        ))}
      </RadioGroup>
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
            {say(w.access, tokens)}
          </Switch>
        )}
        <button className="motion" type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>
          {w.motion}
        </button>
      </div>
    </div>
  );
}
