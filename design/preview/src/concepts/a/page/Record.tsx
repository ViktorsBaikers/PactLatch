// The signature: the agent's record as one paragraph. Read as a site, every part the site never receives is struck out.
import type { CSSProperties } from 'react';
import { Label, Radio, RadioGroup } from 'react-aria-components';
import { copy, say } from '../../shared/copy';
import { SITES, type Locale } from '../../shared/fixture';
import { useView } from '../../shared/flow';
import { record } from '../words';

export default function Record({ locale }: { locale: Locale }) {
  const c = copy(locale);
  const { value, go } = useView();
  const site = value !== 'owner';
  const { name, link } = SITES.forum;
  let bar = 0;
  return (
    <figure className="record" data-view={site ? 'site' : 'owner'}>
      <RadioGroup className="reader" orientation="horizontal" value={site ? 'forum' : 'owner'} onChange={(next) => go(next as 'owner' | 'forum')}>
        <Label className="reader__label">{c.view.label}</Label>
        <Radio className="reader__opt" value="owner">
          {c.view.you}
        </Radio>
        <Radio className="reader__opt" value="forum">
          {name}
        </Radio>
      </RadioGroup>
      <p className="record__text">
        {record[locale].map((part, i) => {
          if (typeof part === 'string') return part;
          if ('kept' in part)
            return (
              <span key={i} className="kept code">
                {part.kept}
              </span>
            );
          bar += 1;
          return (
            <span key={i} className={part.code ? 'held code' : 'held'} style={{ '--i': bar } as CSSProperties}>
              {/* The words stay in place under the bar so the paragraph keeps its lines; a reader of the page hears that they are withheld. */}
              <span className="held__words" aria-hidden={site || undefined}>
                {part.held}
              </span>
              {site && <span className="visually-hidden">{c.withheld}</span>}
            </span>
          );
        })}
      </p>
      <figcaption className="record__note">{site ? say(c.explain.site, { site: name, link }) : c.explain.owner}</figcaption>
    </figure>
  );
}
