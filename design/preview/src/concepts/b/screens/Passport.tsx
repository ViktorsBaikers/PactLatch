// The agent passport as a working screen: one view switch, one access state, three instruments that read them.
import { copy } from '../../shared/copy';
import { type Locale } from '../../shared/fixture';
import { useAccess, useView } from '../../shared/flow';
import { siteOf } from '../../shared/passport';
import { Connections } from '../page/Access';
import Grant from '../page/Grant';
import { PassView } from '../page/Pass';

export default function Passport({ locale }: { locale: Locale }) {
  const c = copy(locale);
  const { value: view, go } = useView();
  const { value: access, go: set } = useAccess();
  return (
    <div className="screen">
      <header className="screen__head">
        <h1>{c.passport.title}</h1>
        <p className="screen__meta">{c.passport.registered}</p>
      </header>
      <PassView locale={locale} view={view} go={go} access={access} full />
      <section className="panel">
        <h2>{c.fields.rights}</h2>
        <Grant locale={locale} site={siteOf(view)} />
      </section>
      <section className="panel">
        <h2>{c.fields.connections}</h2>
        <Connections locale={locale} access={access} go={set} view={view} full />
      </section>
    </div>
  );
}
