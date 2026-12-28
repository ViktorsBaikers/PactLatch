// The signature: one stack of facts under a bar. Left of the bar is what the owner sees, right of it what the site sees;
// a row that ends at the bar is one the site never receives.
import { useEffect, useState, type CSSProperties } from 'react';
import { Slider, SliderThumb, SliderTrack } from 'react-aria-components';
import { copy, say } from '../../shared/copy';
import { SITES, agent, type Locale } from '../../shared/fixture';
import { useView } from '../../shared/flow';

const { forum } = SITES;
// Machine values, the same in every language. shared: the site receives the row.
const ROWS: { words: string[]; shared: boolean }[] = [
  { words: [agent.id], shared: false },
  { words: [forum.link], shared: true },
  { words: forum.requested, shared: true },
];
// Requested by the site and not granted by the owner: drawn hollow on both sides.
const refused = new Set<string>(forum.requested.filter((right) => !forum.granted.includes(right)));

function Field({ who, site = false }: { who: string; site?: boolean }) {
  return (
    <div className={site ? 'wipe__field wipe__field--site' : 'wipe__field'} aria-hidden="true">
      <div className="container">
        <p className="wipe__who">{who}</p>
        <div className="wipe__rows">
          {ROWS.map((row) => {
            const gone = site && !row.shared;
            return (
              // --n is the row's length in characters: the row is sized so that many characters fill the measure.
              <p key={row.words[0]} className={gone ? 'wipe__row wipe__row--gone' : 'wipe__row'} style={{ '--n': row.words.join(' ').length } as CSSProperties}>
                {gone
                  ? '\u00a0'
                  : row.words.map((word, i) => (
                      <span key={word}>
                        {i > 0 && ' '}
                        <span className={refused.has(word) ? 'wipe__asked' : undefined}>{word}</span>
                      </span>
                    ))}
              </p>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function Wipe({ locale }: { locale: Locale }) {
  const c = copy(locale);
  const { value } = useView();
  const [cut, setCut] = useState(56);
  useEffect(() => {
    // ?view=site opens with the bar far left, so the site's side fills the stage.
    if (value !== 'owner') setCut(14);
  }, [value]);
  return (
    <figure className="wipe">
      <div className="wipe__stage" style={{ '--cut': `${cut}%` } as CSSProperties}>
        <Field who={c.view.owner} />
        <Field who={c.view.site} site />
        <Slider className="wipe__slider" aria-label={c.view.label} value={cut} onChange={setCut} formatOptions={{ style: 'unit', unit: 'percent' }}>
          <SliderTrack className="wipe__track">
            <SliderThumb className="wipe__bar">
              <span className="wipe__grip" />
            </SliderThumb>
          </SliderTrack>
        </Slider>
      </div>
      <figcaption className="container wipe__note">
        <p>{say(c.explain.site, { site: forum.name, link: forum.link })}</p>
        <p>{c.grant.lead}</p>
        <p>{c.simNote}</p>
      </figcaption>
    </figure>
  );
}
