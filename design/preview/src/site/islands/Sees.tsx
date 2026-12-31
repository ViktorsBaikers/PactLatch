// The example of the home page: the switch "What the site sees". Off, the owner looks at the whole agent; on, one service looks and holds one name.
// The seal itself is static markup; this writes its state, as the reader of the reference scene does.
import { useState } from 'react';
import { useSeal } from '../../system/scenes/sealing';
import { copy, say } from '../../system/shared/copy';
import { SITES, SITE_IDS, agent, type Locale } from '../../system/shared/fixture';
import { useView, type View } from '../../system/shared/flow';
import { useLatches } from '../../system/shared/latches';
import { Latch } from './Status';

export default function Sees({ locale, first }: { locale: Locale; first?: View }) {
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
      <div className="sees">
        <Latch on={Boolean(id)} onChange={(looking) => go(looking ? 'forum' : 'owner')}>
          {c.view.site}
        </Latch>
        {id && (
          <fieldset className="options options--row">
            <legend className="visually-hidden">{c.view.site}</legend>
            {SITE_IDS.map((each) => (
              <label key={each} className="radio" data-selected={each === id ? '' : undefined}>
                <input className="visually-hidden" type="radio" name="sees" checked={each === id} onChange={() => go(each)} />
                <span className="radio__ring" />
                {SITES[each].name}
              </label>
            ))}
          </fieldset>
        )}
      </div>
      <div className="known">
        <p className="known__name code" data-site={site ? '' : undefined}>
          {site ? site.link : agent.id}
        </p>
        <p className="known__note">{!site ? c.explain.owner : on ? say(c.explain.site, tokens) : say(c.access.paused, tokens)}</p>
      </div>
      <div className="reader__acts">
        {site && id && (
          <Latch on={on} onChange={(selected) => set(id, selected ? 'on' : 'paused')}>
            {say(c.access.of, tokens)}
          </Latch>
        )}
        <button className="motion" type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>
          {c.motion}
        </button>
      </div>
    </div>
  );
}
