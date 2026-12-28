// Who is looking at a concept's object. The object is static markup with an id; this writes the view onto it.
import { useEffect, useState } from 'react';
import { Label, Radio, RadioGroup } from 'react-aria-components';
import { copy } from './copy';
import { SITES, owner, type Locale, type SiteId } from './fixture';
import { useView, type View } from './flow';
import { explain } from './passport';

interface Props {
  locale: Locale;
  // id of the element that takes data-view and data-paused.
  target: string;
  // The services a visitor may look as.
  sites: SiteId[];
  // Set when the object moves: it then gets a pause control.
  moves?: boolean;
}

export default function Looking({ locale, target, sites, moves = false }: Props) {
  const c = copy(locale);
  const { value, go } = useView();
  const [paused, setPaused] = useState(false);
  // A deep link to a service this object does not show falls to the first one it does.
  const view: View = value === 'owner' || sites.includes(value) ? value : sites[0];
  useEffect(() => {
    const object = document.getElementById(target);
    if (!object) return;
    object.dataset.view = view;
    object.toggleAttribute('data-paused', paused);
  }, [target, view, paused]);
  return (
    <div className="reader">
      <RadioGroup className="who" orientation="horizontal" value={view} onChange={(next) => go(next as View)}>
        <Label className="who__label">{c.view.label}</Label>
        <Radio className="who__opt" value="owner">
          {owner}
        </Radio>
        {sites.map((site) => (
          <Radio key={site} className="who__opt" value={site}>
            {SITES[site].name}
          </Radio>
        ))}
      </RadioGroup>
      <p className="reader__note">{explain(locale, view)}</p>
      {moves && (
        <button className="motion" type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>
          {c.motion}
        </button>
      )}
    </div>
  );
}
