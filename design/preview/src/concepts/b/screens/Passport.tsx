// The agent passport as a working screen: one view switch, one access state, three instruments that read them.
import { copy } from '../../shared/copy';
import { type Locale } from '../../shared/fixture';
import { useView } from '../../shared/flow';
import { accessOf, useLatches } from '../../shared/latches';
import { siteOf } from '../../shared/passport';
import { Connections } from '../page/Access';
import Grant from '../page/Grant';
import { PassView } from '../page/Pass';

export default function Passport({ locale }: { locale: Locale }) {
  const c = copy(locale);
  const { value: view, go } = useView();
  const { latches } = useLatches();
  const site = siteOf(view);
  return (
    <div className="screen">
      <header className="screen__head">
        <h1>{c.passport.title}</h1>
        <p className="screen__meta">
          <span className="chip">{c.sim}</span>
          {c.passport.registered}
        </p>
      </header>
      <PassView locale={locale} view={view} go={go} access={accessOf(latches[site])} full />
      <section className="panel">
        <h2>{c.fields.rights}</h2>
        <Grant locale={locale} site={site} latch={latches[site]} />
      </section>
      <section className="panel">
        <h2>{c.fields.connections}</h2>
        <Connections locale={locale} view={view} full />
      </section>
    </div>
  );
}
