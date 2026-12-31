// What every island of the reference scenes shares: the control that says who is looking, and the writing of state onto the rings.
import { useEffect } from 'react';
import { Label, Radio, RadioGroup } from 'react-aria-components';
import { copy } from '../shared/copy';
import { SITES, SITE_IDS, owner, type Locale, type SiteId } from '../shared/fixture';
import type { View } from '../shared/flow';
import type { Latch } from '../shared/latches';

// views: the readers that can be chosen here; left out, the owner and every site.
export function Who({ locale, value, onChange, views }: { locale: Locale; value: View; onChange: (next: View) => void; views?: View[] }) {
  const c = copy(locale);
  return (
    <RadioGroup className="who" orientation="horizontal" value={value} onChange={(next) => onChange(next as View)}>
      <Label className="who__label">{c.view.label}</Label>
      {(!views || views.includes('owner')) && (
        <Radio className="who__opt" value="owner">
          {owner}
        </Radio>
      )}
      {SITE_IDS.filter((each) => !views || views.includes(each)).map((each) => (
        <Radio key={each} className="who__opt" value={each}>
          {SITES[each].name}
        </Radio>
      ))}
    </RadioGroup>
  );
}

interface Sealed {
  view?: View;
  latches: Record<SiteId, Latch>;
  paused?: boolean;
}
// The rings are static markup. This writes onto the element around them who is looking, which services are stopped
// (data-off: paused or ended, data-gone: ended) and whether the motion is paused.
export function useSeal(target: string, { view, latches, paused = false }: Sealed) {
  useEffect(() => {
    const seal = document.getElementById(target);
    if (!seal) return;
    if (view) seal.dataset.view = view;
    seal.dataset.off = SITE_IDS.filter((id) => latches[id] !== 'on').join(' ');
    seal.dataset.gone = SITE_IDS.filter((id) => latches[id] === 'off').join(' ');
    seal.toggleAttribute('data-paused', paused);
  }, [target, view, latches, paused]);
}
