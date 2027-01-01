// D07: two parts of the package's own page in a host's admin, drawn for all ten hosts from their descriptors.
// LIFE: update, disable, move, uninstall, reconnect. AGENTS: the agents admitted to the site, each a separate local subject.
// Every site, address, version, name, revision and moment is fictional. Nothing was tested and no partnership is claimed.
import { money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Link } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Three } from '../spec';
import { at } from '../wire';
import { ORG, noAnswer, trace, when } from './common';
import { HOSTS, HOST_MEMBER as LOCAL, DRAFTED, HOST_UI, NEW_DOMAIN, PKG_NEXT, PKG_VERSION, ROLE_CHANGED, askedObject, december, hostEntries, hostFrame, issuerOf, other, ownWords, pick3, subjects, type Host, type HostId } from './hosts';
import { proof } from './proof';

// What a local role carries on a host of this kind (base), and the right a change of the role adds (more). The object comes from HOSTS.
type Kind = 'draft' | 'shop' | 'bill' | 'issue';
const KIND: Record<HostId, Kind> = { WP: 'draft', WOO: 'shop', DRUPAL: 'draft', JOOMLA: 'draft', WHMCS: 'bill', MAGENTO: 'shop', PRESTA: 'shop', SHOPIFY: 'shop', CMS: 'draft', PRIVATE: 'issue' };
const VERBS: Record<Kind, { base: Three; also?: Three; more: Three }> = {
  draft: { base: ['Prepare', 'Подготовить', 'Sagatavot'], more: ['Publish', 'Опубликовать', 'Publicēt'] },
  shop: { base: ['Place', 'Оформить', 'Veikt'], more: ['Cancel', 'Отменить', 'Atcelt'] },
  bill: { base: ['View', 'Просмотреть', 'Skatīt'], also: ['Prepare', 'Подготовить', 'Sagatavot'], more: ['Pay', 'Оплатить', 'Apmaksāt'] },
  issue: { base: ['Prepare', 'Подготовить', 'Sagatavot'], more: ['Confirm', 'Подтвердить', 'Apstiprināt'] },
};
// The field version 2.2.0 needs in the mapping, and the owner's separate grant at the shop (minor units of EUR).
const FIELD = 'observed_at';
const GRANT = 5000;

type Rows = [string, Cell | Cell[]][];
type Level = Extract<Block, { kind: 'levels' }>['items'][number];
type Ring = 'on' | 'new' | 'off' | 'none';
const only = (on: boolean, rows: Rows): Rows => (on ? rows : []);
const an = (noun: string) => `${/^[aeiou]/.test(noun) ? 'an' : 'a'} ${noun}`;

const words = (locale: Locale) => {
  const x = say3(locale);
  return {
    yes: x('Yes', 'Да', 'Jā'),
    no: x('No', 'Нет', 'Nē'),
    installed: x('Installed version', 'Установленная версия', 'Instalētā versija'),
    next: x('New version', 'Новая версия', 'Jaunā versija'),
    commands: x('New commands', 'Новые команды', 'Jaunas komandas'),
    people: x("People's own sign-in", 'Собственный вход людей', 'Cilvēku pašu pierakstīšanās'),
    untouched: x('Untouched', 'Не затронут', 'Nav skarta'),
    agentsIn: x("Agents' sign-in", 'Вход агентов', 'Aģentu pierakstīšanās'),
    subjects: x('Local subjects', 'Местные субъекты', 'Vietējie subjekti'),
    own: x("Stay the host's own records; none can sign in as an agent", 'Остаются записями самого хоста; войти как агент ни один не может', 'Paliek paša resursdatora ieraksti; neviens nevar pierakstīties kā aģents'),
    history: x('History', 'История', 'Vēsture'),
    kept: x('Kept', 'Сохраняется', 'Saglabājas'),
    receipts: x('Issued receipts', 'Выданные квитанции', 'Izsniegtās kvītis'),
    secret: x('Secret reference', 'Ссылка на секрет', 'Atsauce uz noslēpumu'),
    connection: x('Connection', 'Подключение', 'Savienojums'),
    mapping: x('Mapping', 'Сопоставление', 'Lauku sasaiste'),
    how: x('How it was checked', 'Как проверено', 'Kā pārbaudīts'),
    reconnect: x('Reconnect', 'Подключить снова', 'Pievienot no jauna'),
    check: x('Open the check', 'Открыть проверку', 'Atvērt pārbaudi'),
    signIn: x('Sign in', 'Войти', 'Pierakstīties'),
    local: x('Local name', 'Местное имя', 'Vietējais vārds'),
    role: x('Role given here', 'Роль на этом сайте', 'Šeit piešķirtā loma'),
    state: x('State', 'Состояние', 'Stāvoklis'),
    last: x('Last activity', 'Последняя активность', 'Pēdējā aktivitāte'),
    active: x('Active', 'Активен', 'Aktīvs'),
    publisher: x('Publisher', 'Издатель', 'Izdevējs'),
    owner: x('Owner of the agent', 'Владелец агента', 'Aģenta īpašnieks'),
    v: (n: number) => x(`connection version ${n}`, `версия подключения ${n}`, `savienojuma versija ${n}`),
  };
};

const ANY_VERSION = ['disable-confirm', 'disabled', 'uninstall-confirm', 'exported', 'move', 'move-not-sent', 'move-withdrawn', 'moved', 'access-revoked'];

const buildLife =
  (host: Host): AppBuild =>
  (state, locale, w) => {
    const x = say3(locale);
    const t = words(locale);
    const p = proof(locale);
    const d = when(locale);
    const frame = hostFrame(locale, host.id, 'LIFE', {
      // Disabling, removing and moving happen with either version, so the head of those pages names none.
      version: state === 'updated' || state === 'mapping-incomplete' ? PKG_NEXT : ANY_VERSION.includes(state) ? '' : undefined,
      fact: state === 'access-revoked' ? x('Revoked in Shopify', 'Отозван в Shopify', 'Atsaukta Shopify') : undefined,
    });
    const pkg = pick3(locale, host.pkg);
    const cap = pick3(locale, host.pkgCap);
    const name = x(`${host.platform} ${pkg}`, `${pkg} для ${host.platform}`, `${host.platform} ${pkg}`);
    // Latvian only: a package word that ends in -a or -e is feminine.
    const fem = /[ae]$/.test(host.pkg[2]);
    const shopify = host.id === 'SHOPIFY';
    const to = NEW_DOMAIN[host.id];
    const open = pick3(locale, askedObject(host));
    // A way to a sibling state that no action leads to: a text link, so the page keeps one button.
    const plain = (text: string, other: string): Link => ({ text, href: w.state(other), kind: 'plain' });
    const off = plain(x('Disable', 'Отключить', 'Atspējot'), 'disable-confirm');
    const move = plain(shopify ? x('Change the domain', 'Сменить домен', 'Mainīt domēnu') : x('Move the site', 'Перенести сайт', 'Pārcelt vietni'), 'move');
    const staff: Cell[] = [{ text: HOST_UI[host.id].staff, code: true }, pick3(locale, host.adminRole)];
    const later = x('29 Dec 2026, 14:25 EET', '29 декабря 2026, 14:25 EET', '2026. gada 29. decembrī, 14:25 EET');
    // A form that got no answer: what was entered stays, and whether it arrived is not known.
    const none = noAnswer(locale);
    const unsent: Block = { kind: 'notice', alert: true, title: none.title, text: none.text };
    const traced: Block = { kind: 'facts', rows: [[x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'), { text: trace(w.pair), code: true }]] };
    const install = x('Install again', 'Установить снова', 'Instalēt vēlreiz');
    const sendAgain = x('Send again', 'Отправить снова', 'Sūtīt vēlreiz');
    const withdraw = x('Withdraw the request', 'Отозвать запрос', 'Atsaukt pieprasījumu');
    // The PactLatch instance and the issuer do not move with the site.
    const issuer: Cell = { text: issuerOf(host), code: true };
    const issuerLabel = x('PactLatch installation and issuer', 'Сервер PactLatch и эмитент', 'PactLatch serveris un emitents');

    const head = {
      title: x(`${name} ${PKG_NEXT}`, `Обновление ${PKG_NEXT}: ${name}`, `${name} ${PKG_NEXT}`),
      lead: x(
        `Version ${PKG_NEXT} is available. Version ${PKG_VERSION} keeps working until you update.`,
        `Доступна версия ${PKG_NEXT}. Версия ${PKG_VERSION} работает, пока вы не обновитесь.`,
        `Pieejama versija ${PKG_NEXT}. Versija ${PKG_VERSION} darbojas, līdz to atjaunināt.`,
      ),
    };
    const body: Block[] = [
      {
        kind: 'facts',
        rows: [
          [t.installed, PKG_VERSION],
          [t.next, PKG_NEXT],
        ],
      },
      { kind: 'head', text: x('What changes', 'Что меняется', 'Kas mainās') },
      {
        kind: 'facts',
        rows: [
          [
            x('Result of an operation', 'Результат операции', 'Darbības rezultāts'),
            x(`Carries the moment the stored object was read back (${FIELD})`, `Содержит момент, когда сохранённый объект был перечитан (${FIELD})`, `Satur brīdi, kad saglabātais objekts tika nolasīts (${FIELD})`),
          ],
          [
            t.mapping,
            x(
              'Checked after the update. An incomplete one blocks new writes',
              'Проверяется после обновления. Неполное блокирует новые операции записи',
              'Tiek pārbaudīta pēc atjaunināšanas. Nepilnīga bloķē jaunas rakstīšanas darbības',
            ),
          ],
          [x('Local subjects, roles, history', 'Местные субъекты, роли, история', 'Vietējie subjekti, lomas, vēsture'), x('Not changed', 'Не меняются', 'Nemainās')],
          ...only(shopify, [
            [x('Access scopes', 'Области доступа', 'Piekļuves tvērumi'), x('Not changed: no new approval is asked in Shopify', 'Не меняются: нового одобрения в Shopify не требуется', 'Nemainās: jauns apstiprinājums Shopify netiek prasīts')],
          ]),
        ],
      },
      { kind: 'head', text: x(`Compatibility with ${host.platform} ${host.version}`, `Совместимость с ${host.platform} ${host.version}`, `Saderība ar ${host.platform} ${host.version}`) },
      p.axes(host),
      {
        kind: 'facts',
        rows: [
          [p.labels.yours, `${host.platform} ${host.version}`],
          [p.labels.adapter, `${cap} ${PKG_NEXT}`],
          [p.labels.tested, p.dates.tested],
          [p.labels.limit, pick3(locale, host.limit)],
        ],
      },
      {
        kind: 'text',
        text: x(
          'A combination that failed its check is shown here before the update, and the update is then not offered.',
          'Сочетание, не прошедшее проверку, показано здесь до обновления, и тогда обновление не предлагается.',
          'Kombinācija, kas pārbaudi neizturēja, tiek parādīta šeit pirms atjaunināšanas, un tad atjauninājums netiek piedāvāts.',
        ),
      },
      p.demo,
    ];

    // The package at work, with no version named: the question of disabling is asked over it before an update as well as after one.
    const on = {
      title: x(`${name} is on`, `Включено: ${name}`, `${name} ir ${fem ? 'ieslēgta' : 'ieslēgts'}`),
      lead: x(`Agents sign in at ${host.site} through PactLatch.`, `Агенты входят на ${host.site} через PactLatch.`, `Aģenti pierakstās vietnē ${host.site} ar PactLatch.`),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.agentsIn, { text: x('Open', 'Открыт', 'Atvērta'), tone: 'lit' }],
            [t.subjects, String(subjects(host))],
            [open, x('Waits for a decision', 'Ждёт решения', 'Gaida lēmumu')],
          ],
        },
      ] as Block[],
    };

    // The disabled screen, which the question of uninstalling is asked over.
    const offHead = {
      title: x(`${name} disabled`, `Отключено: ${name}`, `${name} ir ${fem ? 'atspējota' : 'atspējots'}`),
      lead: x(
        `PactLatch is switched off at ${host.site}. Agents can no longer sign in here, and people sign in as before.`,
        `PactLatch на сайте ${host.site} отключён. Агенты больше не могут здесь войти, люди входят как раньше.`,
        `PactLatch vietnē ${host.site} ir atspējots. Aģenti šeit vairs nevar pierakstīties, cilvēki pierakstās kā līdz šim.`,
      ),
    };
    const offBody: Block[] = [
      {
        kind: 'facts',
        rows: [
          [t.agentsIn, { text: x('Refused', 'Отклоняется', 'Tiek noraidīta'), tone: 'over' }],
          [t.commands, x('Not accepted', 'Не принимаются', 'Netiek pieņemtas')],
          [t.people, t.untouched],
          [t.subjects, x('Kept with their roles, not in force', 'Сохранены вместе с ролями, не действуют', 'Saglabāti kopā ar lomām, nav spēkā')],
          [t.history, x('Kept by default, readable', 'Сохраняется по умолчанию, доступна для чтения', 'Saglabājas pēc noklusējuma, ir lasāma')],
          [open, x('Still waits. Nothing is sent while PactLatch is off', 'Всё ещё ждёт. Пока PactLatch отключён, ничего не отправляется', 'Joprojām gaida. Kamēr PactLatch ir atspējots, nekas netiek sūtīts')],
          [x('Settings', 'Настройки', 'Iestatījumi'), x('Kept. Enabling checks the connection again', 'Сохранены. При включении связь проверяется заново', 'Saglabāti. Ieslēdzot savienojums tiek pārbaudīts vēlreiz')],
        ],
      },
    ];

    // After the uninstall the package cannot draw a page: what is left is the page of the ended connection at the PactLatch instance, and it says so first.
    const served: Cell[] = [
      x(
        `Served by your PactLatch installation. ${host.platform} has no page of PactLatch any more`,
        `Её отдаёт ваш сервер PactLatch. В ${host.platform} страницы PactLatch больше нет`,
        `To rāda jūsu PactLatch serveris. ${host.platform} vidē PactLatch lapas vairs nav`,
      ),
      issuer,
    ];
    const gone: { title: string; lead: string; blocks: Block[] } = {
      title: x(`${name} removed`, `Удалено: ${name}`, `${name} ir ${fem ? 'noņemta' : 'noņemts'}`),
      lead: x(
        `PactLatch no longer runs at ${host.site}. Receipts issued earlier stay verifiable without this site.`,
        `PactLatch на сайте ${host.site} больше не работает. Выданные раньше квитанции остаются проверяемыми без этого сайта.`,
        `PactLatch vietnē ${host.site} vairs nedarbojas. Agrāk izsniegtās kvītis paliek pārbaudāmas bez šīs vietnes.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('This page', 'Эта страница', 'Šī lapa'), served],
            [t.receipts, { text: x('Verifiable without this site', 'Проверяемы без этого сайта', 'Pārbaudāmas bez šīs vietnes'), tone: 'held' }],
            [
              x('How a receipt is verified', 'Как проверяется квитанция', 'Kā pārbauda kvīti'),
              x("By its signature and the issuer's published key", 'По её подписи и опубликованному ключу эмитента', 'Pēc tās paraksta un emitenta publicētās atslēgas'),
            ],
            [t.history, x('Kept at your PactLatch installation until you erase it', 'Хранится на вашем сервере PactLatch, пока вы её не сотрёте', 'Glabājas jūsu PactLatch serverī, līdz to dzēšat')],
            [x('Erasing the history', 'Стирание истории', 'Vēstures dzēšana'), x('A separate decision, asked once more. It cannot be undone', 'Отдельное решение, о нём спросят ещё раз. Отменить его нельзя', 'Atsevišķs lēmums, par ko pārjautās. To nevar atsaukt')],
            [t.subjects, t.own],
            [t.agentsIn, x(`Not possible at ${host.site}`, `На сайте ${host.site} невозможен`, `Vietnē ${host.site} nav iespējama`)],
            [t.people, t.untouched],
            [t.connection, { text: x(`Ended: ${t.v(2)}`, `Завершено: ${t.v(2)}`, `Beidzies: ${t.v(2)}`), tone: 'over' }],
            ...only(shopify, [[x('Connection data', 'Данные подключения', 'Savienojuma dati'), x('Deleted with the app', 'Удалены вместе с приложением', 'Dzēsti kopā ar lietotni')]]),
          ],
        },
      ],
    };

    // A site moves to another address or server. A hosted shop does not: its primary domain changes.
    const mv = shopify
      ? {
          title: x(`New domain for ${host.site}`, `Новый основной домен: ${host.site}`, `Jauns primārais domēns: ${host.site}`),
          lead: x(
            'A hosted shop does not move to another server: its primary domain changes. New commands pause, and no agent is admitted at the new domain before it is checked.',
            'Размещённый магазин не переезжает на другой сервер: меняется его основной домен. Новые команды приостанавливаются, и ни один агент не допускается на новом домене до его проверки.',
            'Mitināts veikals nepārceļas uz citu serveri: mainās tā primārais domēns. Jaunas komandas tiek apturētas, un neviens aģents netiek pielaists jaunajā domēnā, pirms tas pārbaudīts.',
          ),
          pause: x(
            'New commands, from your confirmation until the new domain passes its check',
            'Новые команды: с вашего подтверждения и до успешной проверки нового домена',
            'Jaunas komandas: no jūsu apstiprinājuma līdz jaunā domēna sekmīgai pārbaudei',
          ),
          file: x(
            'Nothing has to: the settings stay with the app. An export without secrets is offered as a copy',
            'Ничего переносить не нужно: настройки остаются у приложения. Экспорт без секретов предлагается как копия',
            'Nekas nav jāpārnes: iestatījumi paliek pie lietotnes. Eksports bez noslēpumiem tiek piedāvāts kā kopija',
          ),
          carried: x("Stays with the shop's own data", 'Остаётся с данными самого магазина', 'Paliek ar paša veikala datiem'),
          again: x(
            'The secret reference, only if the app is installed again',
            'Ссылка на секрет: только если приложение устанавливается заново',
            'Atsauce uz noslēpumu: tikai tad, ja lietotne tiek instalēta no jauna',
          ),
          checked: x('The new domain, against the published metadata', 'Новый домен: по опубликованным метаданным', 'Jauno domēnu: pēc publicētajiem metadatiem'),
          old: x('Old domain', 'Старый домен', 'Vecais domēns'),
          field: x('New primary domain', 'Новый основной домен', 'Jaunais primārais domēns'),
          value: to,
          hint: x(
            'The domain agents will use. It must serve the published metadata.',
            'Домен, которым будут пользоваться агенты. По нему должны отдаваться опубликованные метаданные.',
            'Domēns, ko izmantos aģenti. Tajā jābūt pieejamiem publicētajiem metadatiem.',
          ),
          submit: x('Change the domain', 'Сменить домен', 'Mainīt domēnu'),
          cancel: x('Keep the domain', 'Оставить домен', 'Paturēt domēnu'),
          done: x(`${host.site}: domain changed`, `Основной домен изменён: ${host.site}`, `Primārais domēns mainīts: ${host.site}`),
          doneLead: x(
            `${host.site} now answers at ${to}. The new domain was checked against the published metadata before any agent was admitted again.`,
            `Магазин ${host.site} теперь отвечает на домене ${to}. Новый домен проверен по опубликованным метаданным до того, как агенты были допущены снова.`,
            `Veikals ${host.site} tagad atbild domēnā ${to}. Jaunais domēns pārbaudīts pēc publicētajiem metadatiem, pirms aģenti tika pielaisti atkal.`,
          ),
          match: x('Match the new domain', 'Совпадают с новым доменом', 'Sakrīt ar jauno domēnu'),
          came: x("Stayed with the shop's own data, unchanged", 'Остались с данными самого магазина, без изменений', 'Palika ar paša veikala datiem, bez izmaiņām'),
          secret: x('Unchanged: the app was not installed again', 'Без изменений: приложение заново не устанавливалось', 'Bez izmaiņām: lietotne nav instalēta no jauna'),
        }
      : {
          title: x(`Move ${host.site}`, `Перенос сайта ${host.site}`, `Vietnes ${host.site} pārcelšana`),
          lead: x(
            'A move to another address or server keeps the connection. New commands pause, and no agent is admitted at the new address before it is checked.',
            'Перенос на другой адрес или сервер сохраняет подключение. Новые команды приостанавливаются, и ни один агент не допускается по новому адресу до его проверки.',
            'Pārcelšana uz citu adresi vai serveri saglabā savienojumu. Jaunas komandas tiek apturētas, un neviens aģents netiek pielaists jaunajā adresē, pirms tā pārbaudīta.',
          ),
          pause: x(
            'New commands, from your confirmation until the new address passes its check',
            'Новые команды: с вашего подтверждения и до успешной проверки нового адреса',
            'Jaunas komandas: no jūsu apstiprinājuma līdz jaunās adreses sekmīgai pārbaudei',
          ),
          file: x(
            'Settings without secrets: an export file you import at the new place',
            'Настройки без секретов: файл экспорта, который вы импортируете на новом месте',
            'Iestatījumi bez noslēpumiem: eksporta fails, ko importējat jaunajā vietā',
          ),
          carried: x("Travels with the host's own data", 'Переносится с данными самого хоста', 'Ceļo ar paša resursdatora datiem'),
          again: x(
            'The secret reference: the name of the secret at the new place, never its value',
            'Ссылка на секрет: имя секрета на новом месте, но не его значение',
            'Atsauce uz noslēpumu: noslēpuma nosaukums jaunajā vietā, nevis tā vērtība',
          ),
          checked: x('The new address, against the published metadata', 'Новый адрес: по опубликованным метаданным', 'Jauno adresi: pēc publicētajiem metadatiem'),
          old: x('Old address', 'Старый адрес', 'Vecā adrese'),
          field: x('New address', 'Новый адрес', 'Jaunā adrese'),
          value: `https://${to}`,
          hint: x(
            'The address agents will use. It must serve the published metadata.',
            'Адрес, которым будут пользоваться агенты. По нему должны отдаваться опубликованные метаданные.',
            'Adrese, ko izmantos aģenti. Tajā jābūt pieejamiem publicētajiem metadatiem.',
          ),
          submit: x('Start the move', 'Начать перенос', 'Sākt pārcelšanu'),
          cancel: x('Do not move', 'Не переносить', 'Nepārcelt'),
          done: x(`${host.site} moved`, `Сайт перенесён: ${host.site}`, `Vietne pārcelta: ${host.site}`),
          doneLead: x(
            `${host.site} now answers at ${to}. The new address was checked against the published metadata before any agent was admitted again.`,
            `Сайт ${host.site} теперь отвечает по адресу ${to}. Новый адрес проверен по опубликованным метаданным до того, как агенты были допущены снова.`,
            `Vietne ${host.site} tagad atbild adresē ${to}. Jaunā adrese pārbaudīta pēc publicētajiem metadatiem, pirms aģenti tika pielaisti atkal.`,
          ),
          match: x('Match the new address', 'Совпадают с новым адресом', 'Sakrīt ar jauno adresi'),
          came: x("Came with the host's own data, unchanged", 'Перенесены с данными самого хоста, без изменений', 'Atnāca ar paša resursdatora datiem, bez izmaiņām'),
          secret: x('Entered again at the new place', 'Введена заново на новом месте', 'Ievadīta no jauna jaunajā vietā'),
        };

    const common: Record<string, () => AppSpec> = {
      'update-available': () => ({
        ...head,
        frame,
        blocks: body,
        acts: { update: x(`Update to ${PKG_NEXT}`, `Обновить до ${PKG_NEXT}`, `Atjaunināt uz ${PKG_NEXT}`) },
        extra: [off, move],
      }),
      updating: () => ({
        title: x(`Updating the ${name}`, `Идёт обновление: ${name}`, `Atjaunināšana: ${name}`),
        lead: x(
          'New commands wait until the update ends. A command accepted earlier keeps its one result.',
          'Новые команды ждут конца обновления. У команды, принятой раньше, остаётся один результат.',
          'Jaunas komandas gaida atjaunināšanas beigas. Agrāk pieņemtai komandai paliek viens rezultāts.',
        ),
        frame,
        blocks: [
          {
            kind: 'busy',
            text: x(`Installing ${PKG_NEXT}, then checking the connection again.`, `Устанавливаем ${PKG_NEXT}, затем заново проверяем связь.`, `Instalē ${PKG_NEXT}, pēc tam vēlreiz pārbauda savienojumu.`),
            rows: 3,
          },
          {
            kind: 'facts',
            rows: [
              [
                x('Previous version', 'Прежняя версия', 'Iepriekšējā versija'),
                x(`${PKG_VERSION}, kept until the check passes`, `${PKG_VERSION}, хранится до успешной проверки`, `${PKG_VERSION}, glabājas līdz sekmīgai pārbaudei`),
              ],
              [t.commands, x('Wait', 'Ждут', 'Gaida')],
              [t.people, t.untouched],
            ],
          },
        ],
        events: {
          ok: x(
            `Version ${PKG_NEXT} installed`,
            `Версия ${PKG_NEXT} установлена`,
            `Versija ${PKG_NEXT} instalēta`,
          ),
          failed: x(
            `Failed: ${PKG_VERSION} restored`,
            `Сбой: возвращена ${PKG_VERSION}`,
            `Kļūme: atjaunota ${PKG_VERSION}`,
          ),
        },
      }),
      updated: () => ({
        title: x(`${name} updated`, `Обновлено до ${PKG_NEXT}: ${name}`, `Atjauninājums uzstādīts: ${name}`),
        lead: x(
          `Version ${PKG_NEXT} is installed, and the connection was checked again after the update.`,
          `Версия ${PKG_NEXT} установлена, связь после обновления проверена заново.`,
          `Versija ${PKG_NEXT} ir instalēta, un savienojums pēc atjaunināšanas pārbaudīts vēlreiz.`,
        ),
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [t.installed, PKG_NEXT],
              [x('Connection check', 'Проверка связи', 'Savienojuma pārbaude'), [{ text: x('Passed again', 'Пройдена заново', 'Izturēta vēlreiz'), tone: 'held' }, d.now]],
              [
                t.how,
                x(
                  'Your PactLatch installation answered, and the issuer matched the settings',
                  'Ваш сервер PactLatch ответил, эмитент совпал с настройками',
                  'Jūsu PactLatch serveris atbildēja, un emitents sakrita ar iestatījumiem',
                ),
              ],
              [t.mapping, { text: x('Complete', 'Полное', 'Pilnīga'), tone: 'held' }],
              [t.subjects, x('The same ones: none created, none lost', 'Те же: ни один не создан и не потерян', 'Tie paši: neviens nav izveidots vai zaudēts')],
              [x('Commands during the update', 'Команды во время обновления', 'Komandas atjaunināšanas laikā'), x('None duplicated', 'Ни одна не продублирована', 'Neviena nav dublēta')],
            ],
          },
        ],
        acts: { check: t.check },
      }),
      'update-failed': () => ({
        title: x(`Update failed: ${PKG_VERSION} restored`, `Обновление не удалось: возвращена ${PKG_VERSION}`, `Atjaunināšana neizdevās: atjaunota ${PKG_VERSION}`),
        lead: x(
          `Version ${PKG_NEXT} was installed, failed its check and was taken back. Version ${PKG_VERSION} works as before.`,
          `Версия ${PKG_NEXT} была установлена, не прошла проверку и снята. Версия ${PKG_VERSION} работает как прежде.`,
          `Versija ${PKG_NEXT} tika instalēta, neizturēja pārbaudi un ir noņemta. Versija ${PKG_VERSION} darbojas kā iepriekš.`,
        ),
        frame,
        top: [
          {
            kind: 'notice',
            title: x('Nothing was lost and nothing ran twice', 'Ничего не потеряно, и ничто не выполнено дважды', 'Nekas nav zaudēts, un nekas nav izpildīts divreiz'),
            text: x(
              'Commands that waited during the update run once, on the restored version.',
              'Команды, ждавшие во время обновления, выполняются один раз, на восстановленной версии.',
              'Komandas, kas gaidīja atjaunināšanas laikā, tiek izpildītas vienreiz, atjaunotajā versijā.',
            ),
          },
        ],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('What failed', 'Что не удалось', 'Kas neizdevās'), x('The check of the connection after the install', 'Проверка связи после установки', 'Savienojuma pārbaude pēc instalēšanas')],
              [x('Restored', 'Восстановлено', 'Atjaunots'), { text: x(`Version ${PKG_VERSION}`, `Версия ${PKG_VERSION}`, `Versija ${PKG_VERSION}`), tone: 'held' }],
              [x('Duplicated commands', 'Продублированные команды', 'Dublētas komandas'), x('None', 'Нет', 'Nav')],
              [x('Settings, local subjects, history', 'Настройки, местные субъекты, история', 'Iestatījumi, vietējie subjekti, vēsture'), x('Unchanged', 'Без изменений', 'Bez izmaiņām')],
              [x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'), { text: trace(w.pair), code: true }],
            ],
          },
        ],
        acts: { retry: { text: x('Back to the update', 'Вернуться к обновлению', 'Atpakaļ pie atjauninājuma'), kind: 'quiet' } },
      }),
      'mapping-incomplete': () => ({
        title: x(`${host.platform} mapping is incomplete`, `Сопоставление неполное: ${name}`, `Lauku sasaiste nav pilnīga: ${name}`),
        lead: x(
          `Version ${PKG_NEXT} needs one field that the mapping of this site does not have. Until it is mapped, new writes are blocked.`,
          `Версии ${PKG_NEXT} нужно поле, которого нет в сопоставлении этого сайта. Пока оно не сопоставлено, новые операции записи заблокированы.`,
          `Versijai ${PKG_NEXT} vajag lauku, kura šīs vietnes lauku sasaistē nav. Kamēr tas nav sasaistīts, jaunas rakstīšanas darbības ir bloķētas.`,
        ),
        frame,
        top: [
          {
            kind: 'notice',
            alert: true,
            title: x('New writes are blocked', 'Новые операции записи заблокированы', 'Jaunas rakstīšanas darbības ir bloķētas'),
            text: x(
              'Nothing was written with an incomplete mapping. Sign-in, reading and the history work.',
              'С неполным сопоставлением ничего не записано. Вход, чтение и история работают.',
              'Ar nepilnīgu sasaisti nekas nav ierakstīts. Pierakstīšanās, lasīšana un vēsture darbojas.',
            ),
          },
        ],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Missing field', 'Недостающее поле', 'Trūkstošais lauks'), { text: FIELD, code: true }],
              [
                x('What it is', 'Что это', 'Kas tas ir'),
                x(
                  `The moment the stored object (${host.object.one[0]}) was read back`,
                  `Момент, когда сохранённый объект (${host.object.one[1]}) был перечитан`,
                  `Brīdis, kad saglabātais objekts (${host.object.one[2]}) tika nolasīts`,
                ),
              ],
              [x('New writes', 'Новые операции записи', 'Jaunas rakstīšanas darbības'), { text: x('Blocked', 'Заблокированы', 'Bloķētas'), tone: 'alert' }],
              [x('Sign-in and reading', 'Вход и чтение', 'Pierakstīšanās un lasīšana'), x('Work', 'Работают', 'Darbojas')],
              [t.history, x('Readable', 'Доступна для чтения', 'Lasāma')],
              [t.installed, PKG_NEXT],
              [
                x('To lift the block', 'Чтобы снять блокировку', 'Lai noņemtu bloķēšanu'),
                x(
                  'Map the field. The connection is then checked again',
                  'Сопоставьте поле. После этого подключение проверяется заново',
                  'Sasaistiet lauku. Pēc tam savienojums tiek pārbaudīts vēlreiz',
                ),
              ],
            ],
          },
        ],
        acts: { setup: x('Map the field', 'Сопоставить поле', 'Sasaistīt lauku') },
      }),
      'disable-confirm': () => ({
        ...on,
        frame,
        dialog: {
          title: x(`Disable the ${pkg} at ${host.site}?`, `Отключить ${pkg} на сайте ${host.site}?`, `Atspējot PactLatch vietnē ${host.site}?`),
          text: x(
            'New commands stop first. One operation is still open: it stays as it is and is not sent while PactLatch is off.',
            'Сначала останавливаются новые команды. Одна операция ещё открыта: она остаётся как есть и не отправляется, пока PactLatch отключён.',
            'Vispirms apstājas jaunas komandas. Viena darbība vēl ir atvērta: tā paliek, kā ir, un netiek sūtīta, kamēr PactLatch ir atspējots.',
          ),
          ends: [
            [t.commands, x('Stop first', 'Останавливаются первыми', 'Apstājas vispirms')],
            [open, x('Waits for a decision and is not sent', 'Ждёт решения и не отправляется', 'Gaida lēmumu, un nosūtīšana nenotiek')],
            [t.agentsIn, x('Refused from now on', 'С этого момента отклоняется', 'No šī brīža tiek noraidīta')],
            [t.people, t.untouched],
            [t.history, t.kept],
            [x('Settings', 'Настройки', 'Iestatījumi'), x('Kept: nothing is removed by disabling', 'Сохраняются: отключение ничего не удаляет', 'Saglabājas: atspējošana neko nenoņem')],
          ],
        },
        acts: { disable: { text: x('Disable', 'Отключить', 'Atspējot'), kind: 'ink' } },
        extra: [{ text: x('Keep it on', 'Оставить включённым', 'Atstāt ieslēgtu'), href: w.state('update-available'), kind: 'quiet', focus: true }],
      }),
      disabled: () => ({
        ...offHead,
        frame,
        blocks: offBody,
        acts: { enable: x('Enable', 'Включить', 'Ieslēgt'), uninstall: { text: x('Uninstall', 'Удалить', 'Atinstalēt'), kind: 'quiet' } },
        extra: [move, { text: x('What stays of the agents', 'Что останется от агентов', 'Kas paliek no aģentiem'), href: at(locale, `D07-${host.id}-AGENTS/removed-data`), kind: 'plain' }],
      }),
      'uninstall-confirm': () => ({
        ...offHead,
        frame,
        blocks: offBody,
        dialog: {
          title: x(`Uninstall the ${pkg} from ${host.site}?`, `Удалить ${pkg} с сайта ${host.site}?`, `Noņemt PactLatch no vietnes ${host.site}?`),
          text: x(
            'The history is kept at your PactLatch installation. Erasing it is a separate decision, asked there after the uninstall.',
            'История сохраняется на вашем сервере PactLatch. Её стирание — отдельное решение, о нём спросят там после удаления.',
            'Vēsture saglabājas jūsu PactLatch serverī. Tās dzēšana ir atsevišķs lēmums, par ko jautās tur pēc noņemšanas.',
          ),
          ends: [
            shopify
              ? [
                  x('Connection data', 'Данные подключения', 'Savienojuma dati'),
                  x('Deleted at once: the access token, the shop link and the settings', 'Удаляются сразу: токен доступа, связь с магазином и настройки', 'Tiek dzēsti uzreiz: piekļuves pilnvara, saite ar veikalu un iestatījumi'),
                ]
              : [x('Settings and the secret reference', 'Настройки и ссылка на секрет', 'Iestatījumi un atsauce uz noslēpumu'), x('Removed', 'Удаляются', 'Tiek noņemti')],
            [t.subjects, t.own],
            [t.history, x('Kept at your PactLatch installation. Erasing it is asked there, separately', 'Сохраняется на вашем сервере PactLatch. О стирании спросят там, отдельно', 'Saglabājas jūsu PactLatch serverī. Par dzēšanu jautās tur, atsevišķi')],
            [t.receipts, x('Stay verifiable without this site', 'Остаются проверяемыми без этого сайта', 'Paliek pārbaudāmas bez šīs vietnes')],
            [t.people, t.untouched],
          ],
        },
        acts: {
          uninstall: { text: x('Uninstall, keep history', 'Удалить, историю оставить', 'Noņemt, vēsturi paturēt'), kind: 'ink' },
          export: { text: x('Export first', 'Сначала экспорт', 'Vispirms eksportēt'), kind: 'quiet' },
        },
        extra: [{ text: x('Keep it installed', 'Не удалять', 'Atstāt instalētu'), href: w.state('disabled'), kind: 'quiet', focus: true }],
      }),
      exported: () => ({
        title: x(`Export of ${host.site} is ready`, `Экспорт готов: ${host.site}`, `Eksports ir gatavs: ${host.site}`),
        lead: x(
          'The settings without secrets, the local subjects and the journal are in one file. Nothing was removed or changed.',
          'Настройки без секретов, местные субъекты и журнал собраны в один файл. Ничего не удалено и не изменено.',
          'Iestatījumi bez noslēpumiem, vietējie subjekti un žurnāls ir vienā failā. Nekas nav noņemts vai mainīts.',
        ),
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('File', 'Файл', 'Fails'), { text: `pactlatch-${host.domain.split('.')[0]}-2026-12-29.zip`, code: true }],
              [x('Holds', 'Содержит', 'Satur'), x('Settings without secrets, local subjects with their roles, the journal', 'Настройки без секретов, местные субъекты с ролями, журнал', 'Iestatījumi bez noslēpumiem, vietējie subjekti ar lomām, žurnāls')],
              [x('Not in the file', 'В файл не входит', 'Failā nav'), { text: x("Secrets, keys and the owners' names", 'Секреты, ключи и имена владельцев', 'Noslēpumi, atslēgas un īpašnieku vārdi'), withheld: true }],
              [x('Made', 'Создан', 'Izveidots'), d.now],
              [x('Made by', 'Создал', 'Izveidoja'), staff],
              [x('SHA-256 digest', 'Дайджест SHA-256', 'SHA-256 īssavilkums'), { text: 'sha256:9b4e27c1d0a8f6e35b7c2a914d6f08e3c5a7b1d2e4f60897a3c5e1b7d9f2046a', code: true }],
              [t.receipts, x('Not needed in the file: each is verified by its own signature', 'В файле не нужны: каждая проверяется по собственной подписи', 'Failā nav vajadzīgas: katru pārbauda pēc tās paraksta')],
              [x('This copy', 'Эта копия', 'Šī kopija'), x('Yours from now on: it cannot be recalled', 'С этого момента ваша: отозвать её нельзя', 'No šī brīža jūsu: to nevar atsaukt')],
            ],
          },
        ],
        acts: { uninstall: x('Continue to uninstall', 'Перейти к удалению', 'Turpināt noņemšanu'), keep: { text: x('Back, keep it installed', 'Назад, не удалять', 'Atpakaļ, atstāt instalētu'), kind: 'quiet' } },
      }),
      // The package is gone and cannot draw a page. This one is served by the PactLatch instance the site was connected to, outside the host's admin.
      removed: () => ({ ...gone, surface: 'gate', acts: { reconnect: t.reconnect, erase: { text: x('Erase the history', 'Стереть историю', 'Dzēst vēsturi'), kind: 'quiet' } }, extra: shopify ? [plain(x('What was deleted', 'Что удалено', 'Kas izdzēsts'), 'data-deleted')] : [] }),
      'erase-confirm': () => ({
        ...gone,
        surface: 'gate',
        dialog: {
          title: x(`Erase the history of ${host.site}?`, `Стереть историю сайта ${host.site}?`, `Dzēst vietnes ${host.site} vēsturi?`),
          text: x('This cannot be undone.', 'Это нельзя отменить.', 'Šo darbību nevar atsaukt.'),
          ends: [
            [x('Journal of this site', 'Журнал этого сайта', 'Šīs vietnes žurnāls'), x('Erased at your PactLatch installation', 'Стирается на вашем сервере PactLatch', 'Tiek dzēsts jūsu PactLatch serverī')],
            [x('Links to local subjects', 'Связи с местными субъектами', 'Saites ar vietējiem subjektiem'), x("Erased. The host's own records stay", 'Стираются. Записи самого хоста остаются', 'Tiek dzēstas. Paša resursdatora ieraksti paliek')],
            [t.receipts, x("Stay verifiable: by their signature and the issuer's published key", 'Остаются проверяемыми: по подписи и опубликованному ключу эмитента', 'Paliek pārbaudāmas: pēc paraksta un emitenta publicētās atslēgas')],
            [x('Files exported earlier', 'Файлы, экспортированные раньше', 'Agrāk eksportētie faili'), x('Not recalled: they stay with whoever holds them', 'Не отзываются: остаются у тех, у кого они есть', 'Netiek atsaukti: paliek pie tiem, kam tie ir')],
            [x('A later reconnection', 'Последующее подключение', 'Vēlāka pievienošana'), x('Starts with no earlier subjects', 'Начинается без прежних субъектов', 'Sākas bez agrākajiem subjektiem')],
          ],
        },
        acts: {
          erase: { text: x('Erase the history', 'Стереть историю', 'Dzēst vēsturi'), kind: 'ink' },
          keep: { text: x('Keep the history', 'Оставить историю', 'Paturēt vēsturi'), kind: 'quiet', focus: true },
        },
      }),
      'history-erased': () => ({
        title: x(`History of ${host.site} erased`, `История сайта ${host.site} стёрта`, `Vietnes ${host.site} vēsture ir dzēsta`),
        lead: x(
          'Your PactLatch installation no longer holds the journal of this site. Receipts issued earlier stay verifiable without it.',
          'На вашем сервере PactLatch больше нет журнала этого сайта. Выданные раньше квитанции остаются проверяемыми и без него.',
          'Jūsu PactLatch serverī šīs vietnes žurnāla vairs nav. Agrāk izsniegtās kvītis paliek pārbaudāmas arī bez tā.',
        ),
        surface: 'gate',
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('This page', 'Эта страница', 'Šī lapa'), served],
              [x('Erased', 'Стёрто', 'Dzēsts'), x('The journal of this site and its links to local subjects', 'Журнал этого сайта и его связи с местными субъектами', 'Šīs vietnes žurnāls un tā saites ar vietējiem subjektiem')],
              [x('Erased at', 'Время стирания', 'Dzēšanas laiks'), later],
              [x('Erased by', 'Кто стёр', 'Kas dzēsa'), staff],
              [t.receipts, { text: x('Still verifiable', 'По-прежнему проверяемы', 'Joprojām pārbaudāmas'), tone: 'held' }],
              [
                x('How a receipt is verified', 'Как проверяется квитанция', 'Kā pārbauda kvīti'),
                x("By its signature and the issuer's published key", 'По её подписи и опубликованному ключу эмитента', 'Pēc tās paraksta un emitenta publicētās atslēgas'),
              ],
              [x('Files exported earlier', 'Файлы, экспортированные раньше', 'Agrāk eksportētie faili'), x('Not recalled', 'Не отозваны', 'Nav atsaukti')],
              [t.subjects, t.own],
              [x('Kept of this erasure', 'Что осталось об этом стирании', 'Kas saglabāts par šo dzēšanu'), x('One entry: who erased, when, and nothing of what was erased', 'Одна запись: кто стёр, когда, и ничего из стёртого', 'Viens ieraksts: kas dzēsa, kad, un nekas no dzēstā')],
            ],
          },
        ],
        acts: { reconnect: t.reconnect },
      }),
      move: () => ({
        title: mv.title,
        lead: mv.lead,
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Pauses', 'Приостанавливается', 'Tiek apturēts'), mv.pause],
              [x('Travels as a file', 'Переносится файлом', 'Ceļo kā fails'), mv.file],
              [mv.carried, x('Local subjects, roles and history', 'Местные субъекты, роли и история', 'Vietējie subjekti, lomas un vēsture')],
              [x('Entered again', 'Вводится заново', 'Jāievada no jauna'), mv.again],
              [x('Checked before agents return', 'Проверяется до возвращения агентов', 'Pārbauda, pirms aģenti atgriežas'), mv.checked],
              [t.subjects, x('Each stays the same one: no duplicate accounts', 'Каждый остаётся тем же: дублей учётных записей нет', 'Katrs paliek tas pats: kontu dublikātu nav')],
              [mv.old, [{ text: host.domain, code: true }, x('Stops answering agents', 'Перестаёт отвечать агентам', 'Pārstāj atbildēt aģentiem')]],
              [issuerLabel, [issuer, x("Stay at their address: only the site's address changes", 'Остаются по своему адресу: меняется только адрес сайта', 'Paliek savā adresē: mainās tikai vietnes adrese')]],
            ],
          },
          {
            kind: 'form',
            fields: [{ name: 'address', label: mv.field, value: mv.value, code: true, required: true, hint: mv.hint }],
            action: w.to('confirm-move'),
            submit: mv.submit,
            cancel: { text: mv.cancel, href: w.state('update-available'), kind: 'quiet' },
            note: x(
              'New commands pause when you start. The export file holds no secret.',
              'Новые команды приостанавливаются с началом переноса. В файле экспорта нет секретов.',
              'Jaunas komandas tiek apturētas, kad sākat. Eksporta failā noslēpumu nav.',
            ),
          },
        ],
        events: { 'not-sent': x('The form could not be sent', 'Форму не удалось отправить', 'Veidlapu neizdevās nosūtīt') },
      }),
      'move-not-sent': () => ({
        title: mv.title,
        lead: x('Whether the move has started is not known yet.', 'Начался ли перенос, пока неизвестно.', 'Vai pārcelšana ir sākusies, vēl nav zināms.'),
        frame,
        top: [unsent, traced],
        blocks: [
          {
            kind: 'form',
            fields: [{ name: 'address', label: mv.field, value: mv.value, code: true, required: true, hint: mv.hint }],
            action: w.to('confirm-move'),
            submit: sendAgain,
            note: x('Withdrawing takes the move back, even if the request arrived.', 'Отзыв запроса отменяет перенос, даже если запрос дошёл.', 'Atsaukšana atceļ pārcelšanu arī tad, ja pieprasījums ir saņemts.'),
          },
        ],
        acts: { withdraw: { text: withdraw, kind: 'quiet' } },
      }),
      'move-withdrawn': () => ({
        title: shopify ? x('The domain change is withdrawn', 'Смена домена отозвана', 'Domēna maiņa ir atsaukta') : x('The move is withdrawn', 'Перенос отозван', 'Pārcelšana ir atsaukta'),
        lead: x('Your withdrawal is recorded. If the request had arrived, it was taken back.', 'Ваш отзыв записан. Если запрос успел дойти, он отменён.', 'Jūsu atsaukums ir ierakstīts. Ja pieprasījums bija saņemts, tas ir atcelts.'),
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Recorded', 'Записано', 'Ierakstīts'), d.now.replace('14:10', '14:12')],
              [x('Address agents use', 'Адрес для агентов', 'Aģentu adrese'), [{ text: host.domain, code: true }, x('read again after the withdrawal', 'прочитан снова после отзыва', 'nolasīta vēlreiz pēc atsaukuma')]],
              [t.commands, { text: x('Accepted', 'Принимаются', 'Tiek pieņemtas'), tone: 'held' }],
            ],
          },
        ],
        acts: { back: { text: x('Back to the package', 'К странице пакета', 'Atpakaļ pie pakotnes'), kind: 'quiet' } },
      }),
      moved: () => ({
        title: mv.done,
        lead: mv.doneLead,
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [mv.field, { text: to, code: true }],
              [x('Published metadata', 'Опубликованные метаданные', 'Publicētie metadati'), [{ text: mv.match, tone: 'held' }, d.now]],
              [
                t.how,
                x(
                  'Read from the new address and compared with the issuer and the keys in the settings',
                  'Прочитаны с нового адреса и сверены с эмитентом и ключами из настроек',
                  'Nolasīti no jaunās adreses un salīdzināti ar emitentu un atslēgām iestatījumos',
                ),
              ],
              [x('Agents', 'Агенты', 'Aģenti'), { text: x('Admitted again', 'Снова допускаются', 'Atkal tiek pielaisti'), tone: 'lit' }],
              [t.subjects, x(`The same ${subjects(host)}: none created twice`, `Те же ${subjects(host)}: ни один не создан дважды`, `Tie paši ${subjects(host)}: neviens nav izveidots divreiz`)],
              [x('Roles and history', 'Роли и история', 'Lomas un vēsture'), mv.came],
              [t.secret, mv.secret],
              [mv.old, [{ text: host.domain, code: true }, { text: x('No longer answers agents', 'Агентам больше не отвечает', 'Aģentiem vairs neatbild'), tone: 'over' }]],
              [issuerLabel, [issuer, x("Stayed at their address: only the site's address changed", 'Остались по своему адресу: изменился только адрес сайта', 'Palika savā adresē: mainījās tikai vietnes adrese')]],
              [t.connection, x(`Not changed by the move: ${t.v(2)}`, `При переносе не изменилось: ${t.v(2)}`, `Pārceļot nemainījās: ${t.v(2)}`)],
            ],
          },
        ],
        acts: { check: x('Open the address check', 'Открыть проверку адреса', 'Atvērt adreses pārbaudi') },
        extra: [off],
      }),
      reconnect: () => ({
        title: x(`Reconnect ${host.site}`, `Повторное подключение: ${host.site}`, `Atkārtota pievienošana: ${host.site}`),
        lead: x(
          `The ${pkg} is installed again first. The connection is a new version, and nothing of the earlier one returns by itself.`,
          `Сначала ${pkg} устанавливается заново. Подключение получает новую версию, а из прежней само ничего не возвращается.`,
          `Vispirms PactLatch instalē no jauna. Savienojums ir jauna versija, un no iepriekšējās nekas neatgriežas pats.`,
        ),
        surface: 'gate',
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('This page', 'Эта страница', 'Šī lapa'), served],
              [x('Earlier connection', 'Прежнее подключение', 'Iepriekšējais savienojums'), { text: x('Ended', 'Завершено', 'Beidzies'), tone: 'over' }],
              [x('Earlier local subjects', 'Прежние местные субъекты', 'Agrākie vietējie subjekti'), x(`${subjects(host)} found in the host's own data`, `Найдено в данных самого хоста: ${subjects(host)}`, `${subjects(host)} atrasti paša resursdatora datos`)],
              [
                x('One agent, one subject', 'Один агент, один субъект', 'Viens aģents, viens subjekts'),
                x(
                  'One agent never has two open subjects at this site',
                  'У одного агента на этом сайте никогда нет двух открытых субъектов',
                  'Vienam aģentam šajā vietnē nekad nav divu atvērtu subjektu',
                ),
              ],
              [x('Rights', 'Права', 'Tiesības'), x('Every right is asked for again', 'Каждое право запрашивается заново', 'Katra tiesība tiek prasīta no jauna')],
              [t.secret, x('Entered again after the installation', 'Вводится заново после установки', 'Jāievada no jauna pēc instalēšanas')],
            ],
          },
          {
            kind: 'form',
            fields: [
              {
                name: 'subjects',
                label: x('Earlier local subjects', 'Прежние местные субъекты', 'Agrākie vietējie subjekti'),
                value: 'reuse',
                required: true,
                choices: [
                  [
                    'reuse',
                    x('Reuse the earlier local subjects', 'Использовать прежних местных субъектов', 'Izmantot agrākos vietējos subjektus'),
                    x(
                      'An agent that proves it is the same one gets its earlier subject and history back.',
                      'Агент, доказавший, что он тот же, получает прежнего субъекта и его историю.',
                      'Aģents, kas pierāda, ka ir tas pats, atgūst agrāko subjektu un tā vēsturi.',
                    ),
                  ],
                  [
                    'none',
                    x('Start with none', 'Начать без них', 'Sākt bez tiem'),
                    x(
                      'Agents register again and get new local subjects. The earlier ones stay closed records and are not linked to the new ones.',
                      'Агенты регистрируются заново и получают новых местных субъектов. Прежние остаются закрытыми записями и с новыми не связываются.',
                      'Aģenti reģistrējas no jauna un saņem jaunus vietējos subjektus. Agrākie paliek slēgti ieraksti un ar jaunajiem netiek saistīti.',
                    ),
                  ],
                ],
                hint: x(
                  'Only this site decides this. Reuse is preselected, and you can change it.',
                  'Это решает только этот сайт. Заранее выбрано использование прежних, выбор можно изменить.',
                  'To izlemj tikai šī vietne. Iepriekš izvēlēta agrāko izmantošana, un izvēli var mainīt.',
                ),
              },
            ],
            action: w.to('connect'),
            submit: install,
            cancel: { text: x('Not now', 'Не сейчас', 'Ne tagad'), href: w.state('removed'), kind: 'quiet' },
          },
        ],
        events: { 'not-sent': x('The choice could not be sent', 'Выбор не удалось отправить', 'Izvēli neizdevās nosūtīt') },
      }),
      // After the erasure there is nothing to reuse, so nothing is asked.
      'reconnect-fresh': () => ({
        title: x(`Reconnect ${host.site} from the start`, `Подключение с начала: ${host.site}`, `Pievienošana no sākuma: ${host.site}`),
        lead: x(
          'The history of this site was erased, so the connection starts with no earlier subjects.',
          'История этого сайта стёрта, поэтому подключение начинается без прежних субъектов.',
          'Šīs vietnes vēsture ir dzēsta, tāpēc savienojums sākas bez agrākajiem subjektiem.',
        ),
        surface: 'gate',
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('This page', 'Эта страница', 'Šī lapa'), served],
              [x('Earlier local subjects', 'Прежние местные субъекты', 'Agrākie vietējie subjekti'), x('None to reuse: the links were erased', 'Использовать нечего: связи стёрты', 'Nav, ko izmantot: saites ir dzēstas')],
              [x('Agents', 'Агенты', 'Aģenti'), x('Register again, each as a new local subject', 'Регистрируются заново, каждый как новый местный субъект', 'Reģistrējas no jauna, katrs kā jauns vietējais subjekts')],
              [t.receipts, x('Still verifiable, and not linked to the new subjects', 'По-прежнему проверяемы, с новыми субъектами не связаны', 'Joprojām pārbaudāmas, ar jaunajiem subjektiem nav saistītas')],
            ],
          },
        ],
        acts: { connect: install, back: { text: x('Not now', 'Не сейчас', 'Ne tagad'), kind: 'quiet' } },
      }),
      'reconnect-not-sent': () => ({
        title: x(`Reconnect ${host.site}`, `Повторное подключение: ${host.site}`, `Atkārtota pievienošana: ${host.site}`),
        lead: x('Your choice is still selected below.', 'Ваш выбор по-прежнему отмечен ниже.', 'Jūsu izvēle joprojām ir atzīmēta zemāk.'),
        surface: 'gate',
        top: [unsent, traced],
        blocks: [
          {
            kind: 'form',
            fields: [
              {
                name: 'subjects',
                label: x('Earlier local subjects', 'Прежние местные субъекты', 'Agrākie vietējie subjekti'),
                value: 'none',
                required: true,
                choices: [
                  ['reuse', x('Reuse the earlier local subjects', 'Использовать прежних местных субъектов', 'Izmantot agrākos vietējos subjektus')],
                  ['none', x('Start with none', 'Начать без них', 'Sākt bez tiem')],
                ],
              },
            ],
            action: w.to('connect'),
            submit: sendAgain,
            note: x('Withdrawing takes the installation back, even if the request arrived.', 'Отзыв запроса отменяет установку, даже если запрос дошёл.', 'Atsaukšana atceļ instalēšanu arī tad, ja pieprasījums ir saņemts.'),
          },
        ],
        acts: { withdraw: { text: withdraw, kind: 'quiet' } },
      }),
      'reconnect-withdrawn': () => ({
        title: x(`The reconnection of ${host.site} is withdrawn`, `Повторное подключение ${host.site} отозвано`, `${host.site} atkārtotā pievienošana ir atsaukta`),
        lead: x('Your withdrawal is recorded. If the request had arrived, it was taken back.', 'Ваш отзыв записан. Если запрос успел дойти, он отменён.', 'Jūsu atsaukums ir ierakstīts. Ja pieprasījums bija saņemts, tas ir atcelts.'),
        surface: 'gate',
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Recorded', 'Записано', 'Ierakstīts'), d.now.replace('14:10', '14:27')],
              [t.connection, [{ text: x(`Ended: ${t.v(2)}`, `Завершено: ${t.v(2)}`, `Beidzies: ${t.v(2)}`), tone: 'over' }, x('read again after the withdrawal', 'прочитано снова после отзыва', 'nolasīts vēlreiz pēc atsaukuma')]],
              [t.history, x('Kept at your PactLatch installation', 'Хранится на вашем сервере PactLatch', 'Glabājas jūsu PactLatch serverī')],
            ],
          },
        ],
        acts: { back: { text: x('Back to the ended connection', 'К завершённому подключению', 'Pie beigtā savienojuma'), kind: 'quiet' } },
      }),
    };

    const extra: Partial<Record<HostId, Record<string, () => AppSpec>>> = {
      SHOPIFY: {
        'access-revoked': () => ({
          title: x('Access revoked in Shopify', 'Доступ отозван в Shopify', 'Piekļuve atsaukta Shopify'),
          lead: x(
            `The access of the app to ${host.site} was revoked in the Shopify admin. New commands have stopped.`,
            `Доступ приложения к магазину ${host.site} отозван в панели управления Shopify. Новые команды остановлены.`,
            `Lietotnes piekļuve veikalam ${host.site} ir atsaukta Shopify administrācijā. Jaunas komandas ir apturētas.`,
          ),
          frame,
          blocks: [
            {
              kind: 'facts',
              rows: [
                [x('Access', 'Доступ', 'Piekļuve'), { text: x('Revoked in Shopify', 'Отозван в Shopify', 'Atsaukta Shopify'), tone: 'over' }],
                [x('Known since', 'Известно с', 'Zināms kopš'), later],
                [t.commands, { text: x('Stopped', 'Остановлены', 'Apturētas'), tone: 'over' }],
                [
                  x('Operations already sent', 'Уже отправленные операции', 'Jau nosūtītās darbības'),
                  x('Not repeated. Their results stay readable', 'Не повторяются. Их результаты остаются доступными для чтения', 'Netiek atkārtotas. To rezultāti paliek lasāmi'),
                ],
                [t.agentsIn, x('Refused', 'Отклоняется', 'Tiek noraidīta')],
                [x("Customers' own sign-in", 'Собственный вход покупателей', 'Klientu pašu pierakstīšanās'), t.untouched],
                [t.history, t.kept],
                [
                  x('To continue', 'Чтобы продолжить', 'Lai turpinātu'),
                  x(
                    'Reconnect: access is asked for in Shopify again, and a new version of the connection is created',
                    'Подключите снова: доступ в Shopify запрашивается заново, создаётся новая версия подключения',
                    'Pievienojiet no jauna: piekļuve Shopify tiek prasīta vēlreiz, un tiek izveidota jauna savienojuma versija',
                  ),
                ],
              ],
            },
          ],
          acts: { reconnect: t.reconnect },
        }),
        'data-deleted': () => ({
          title: x('Shopify connection data deleted', 'Данные подключения Shopify удалены', 'Shopify savienojuma dati ir dzēsti'),
          lead: x(
            `The app was uninstalled from ${host.site}, and the data of the connection was deleted with it.`,
            `Приложение удалено из магазина ${host.site}, и вместе с ним удалены данные подключения.`,
            `Lietotne ir noņemta no veikala ${host.site}, un kopā ar to dzēsti savienojuma dati.`,
          ),
          surface: 'gate',
          blocks: [
            {
              kind: 'facts',
              rows: [
                [x('This page', 'Эта страница', 'Šī lapa'), served],
                [
                  x('Deleted', 'Удалено', 'Dzēsts'),
                  x(
                    'The access token, the shop link, the webhook subscriptions and the settings',
                    'Токен доступа, связь с магазином, подписки на вебхуки и настройки',
                    'Piekļuves pilnvara, saite ar veikalu, tīmekļa aizķeru abonementi un iestatījumi',
                  ),
                ],
                [x('When', 'Когда', 'Kad'), later],
                [t.receipts, x('Kept by their holders and verifiable without this shop', 'Остаются у получателей и проверяемы без этого магазина', 'Paliek pie saņēmējiem un ir pārbaudāmas bez šī veikala')],
                [t.history, x('Kept at your PactLatch installation', 'Сохранена на вашем сервере PactLatch', 'Saglabāta jūsu PactLatch serverī')],
                [x('Customers and orders in Shopify', 'Покупатели и заказы в Shopify', 'Klienti un pasūtījumi Shopify'), x('Not touched', 'Не затронуты', 'Nav skarti')],
                [t.agentsIn, x('Not possible at this shop', 'В этом магазине невозможен', 'Šajā veikalā nav iespējama')],
              ],
            },
          ],
          acts: { reconnect: t.reconnect },
        }),
      },
    };
    return (extra[host.id]?.[state] ?? common[state])?.();
  };

// The pages about a registration are about an agent of somebody else, so they keep the word "owner" at the stores desk too.
const ASKING = ['moderation', 'refuse-reason', 'approved', 'refused'];

const buildAgents =
  (host: Host): AppBuild =>
  (state, locale, w) => {
    const plain = say3(locale);
    const x = ASKING.includes(state) ? plain : ownWords(host, plain);
    const { agent, others } = host;
    // A moment as its time alone.
    const hm = (full: string) => full.slice(full.lastIndexOf(',') + 1).trim();
    const registered = pick3(locale, agent.registered);
    const t = words(locale);
    const p = proof(locale);
    const d = when(locale);
    const drafted = DRAFTED(locale, host.id);
    const frame = hostFrame(locale, host.id, 'AGENTS');
    const pkg = pick3(locale, host.pkg);
    const local = LOCAL[host.id];
    const role = pick3(locale, host.agentRole);
    const admin = pick3(locale, host.adminRole);
    const woo = host.id === 'WOO';
    const wp = host.id === 'WP';
    const limit = money(GRANT, locale);
    const upTo = x(`Up to ${limit}`, `До ${limit}`, `Līdz ${limit}`);
    const verbs = VERBS[KIND[host.id]];
    const right = (verb: Three) => x(`${verb[0]} ${an(host.object.acc[0])}`, `${verb[1]} ${host.object.acc[1]}`, `${verb[2]} ${host.object.acc[2]}`);
    const base = right(verbs.base);
    const also = verbs.also && right(verbs.also);
    const more = right(verbs.more);
    const never: Cell = { text: x('Never', 'Никогда', 'Nekad'), withheld: true };
    const title = x(`Agents at ${host.site}`, `Агенты на сайте ${host.site}`, `Aģenti vietnē ${host.site}`);
    const toList = { text: x('Back to the list', 'К списку агентов', 'Atpakaļ pie saraksta'), kind: 'quiet' as const };
    // The account of the host that is signed in and acts on these pages.
    const staff: Cell[] = [{ text: HOST_UI[host.id].staff, code: true }, admin];
    const read = x('Read', 'Читать', 'Lasīt');
    // The revocation of this host's agent. A site is overdue when it has not confirmed in 30 seconds. The overdue one is of another agent, on the day of the story: the list of that day shows it.
    const late = state === 'revocation-overdue' || state === 'overdue-verified';
    const gone = late ? other(host, others.late.n) : local;
    const asked = late ? others.late.revision : agent.ends.revision;
    const soon = x('29 Dec 2026, 14:11 EET', '29 декабря 2026, 14:11 EET', '2026. gada 29. decembrī, 14:11 EET');
    const minute = late ? others.late.at : agent.ends.at;
    const rev = {
      sent: december(locale, late ? 29 : agent.ends.day, `${minute}:00`),
      received: `${minute}:02 EET`,
      applied: `${minute}:03 EET`,
      due: `${minute}:30 EET`,
      verified: late ? soon : december(locale, agent.ends.day, agent.ends.verified),
    };
    const revision = (n: number) => x(`Revision ${n}`, `Ревизия ${n}`, `Revīzija ${n}`);
    const point = {
      both: x('Sign-in and API', 'Вход и API', 'Pierakstīšanās un API'),
      signIn: x('Decision point: sign-in', 'Точка решения: вход', 'Lēmuma punkts: pierakstīšanās'),
      api: x('Decision point: API', 'Точка решения: API', 'Lēmuma punkts: API'),
      refuses: { text: x('Refuses', 'Отказывает', 'Noraida'), tone: 'over' } as Cell,
      admits: { text: x('Still admits', 'Пока допускает', 'Joprojām pielaiž'), tone: 'open' } as Cell,
      unseen: { text: x('Set to refuse, not observed yet', 'Настроена на отказ, отказ ещё не наблюдался', 'Iestatīts noraidīt, atteikums vēl nav novērots'), tone: 'open' } as Cell,
    };
    const ownerSees = x('The owner sees', 'Владелец видит', 'Īpašnieks redz');
    const notYet: Cell = { text: x('Not yet', 'Ещё нет', 'Vēl ne'), tone: 'open' };
    // One page of the revocation at this site: the mark and the few facts of this step (key), then every other fact, folded.
    const revoked = (o: { title: string; lead: string; mark: Cell; key: Rows; rows: Rows; acts: AppSpec['acts']; events?: AppSpec['events'] }): AppSpec => ({
      title: o.title,
      lead: o.lead,
      marks: [[x('Revocation', 'Отзыв', 'Atsaukums'), o.mark]],
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: o.key,
        },
        {
          kind: 'facts',
          fold: x('All facts of this revocation', 'Все факты этого отзыва', 'Visi šī atsaukuma fakti'),
          rows: [
            [x("Sent by the owner's PactLatch", 'Отправлен сервером PactLatch владельца', 'Nosūtīja īpašnieka PactLatch'), rev.sent],
            [x('Revision asked for', 'Запрошенная ревизия', 'Prasītā revīzija'), revision(asked)],
            [x('Received here', 'Получен здесь', 'Saņemts šeit'), rev.received],
            ...o.rows,
            [x('Scope of this report', 'О чём этот отчёт', 'Šī ziņojuma tvērums'), x('This site only: it reports for itself', 'Только этот сайт: он отчитывается за себя', 'Tikai šī vietne: tā ziņo par sevi')],
            [x('Closed operations', 'Закрытые операции', 'Slēgtās darbības'), x('Not undone by the revocation', 'Отзывом не отменяются', 'Atsaukums tās neatceļ')],
            [x('Local subject and history', 'Местный субъект и история', 'Vietējais subjekts un vēsture'), x('Kept as a closed record', 'Сохранены как закрытая запись', 'Saglabāti kā slēgts ieraksts')],
          ],
        },
      ],
      acts: o.acts,
      events: o.events,
    });
    // Another agent asks to be admitted.
    const guest = { ...others.waits, local: other(host, others.waits.n), since: pick3(locale, others.waits.since) };
    // The queue of registrations, shown alone and under the question about a refusal.
    const queue = {
      title: x(`Registrations waiting at ${host.site}`, `Заявки на сайте ${host.site}`, `Pieteikumi vietnē ${host.site}`),
      lead: x(
        `${host.site} decides on each registration itself. Until then the agent has no role and cannot sign in.`,
        `Каждую заявку сайт ${host.site} рассматривает сам. До решения у агента нет роли, и войти он не может.`,
        `Par katru pieteikumu vietne ${host.site} lemj pati. Līdz lēmumam aģentam nav lomas, un pierakstīties tas nevar.`,
      ),
      frame,
      blocks: [
        {
          kind: 'table',
          caption: x("1 registration waits for this site's decision", '1 заявка ждёт решения этого сайта', '1 pieteikums gaida šīs vietnes lēmumu'),
          head: [x('Agent', 'Агент', 'Aģents'), t.publisher, t.local, x('Role it gets', 'Будущая роль', 'Paredzētā loma'), x('Waiting since', 'Ждёт с', 'Gaida kopš')],
          rows: [{ cells: [x(`${guest.name} ${guest.version}, as the publisher states`, `${guest.name} ${guest.version}, по данным издателя`, `${guest.name} ${guest.version}, pēc izdevēja ziņām`), { text: guest.publisher, code: true }, { text: guest.local, code: true }, role, guest.since] }],
        },
        {
          kind: 'facts',
          rows: [
            [x('Until you decide', 'Пока вы не решили', 'Kamēr neesat izlēmis'), x('No role and no sign-in', 'Роли нет, вход невозможен', 'Lomas nav, pierakstīties nevar')],
            [
              x('After approval', 'После одобрения', 'Pēc apstiprināšanas'),
              x(
                `${guest.local} becomes a local subject with the role ${role}. Rights are asked from its owner separately`,
                `${guest.local} становится местным субъектом с ролью «${role}». Права запрашиваются у владельца отдельно`,
                `${guest.local} kļūst par vietējo subjektu ar lomu «${role}». Tiesības īpašniekam tiek prasītas atsevišķi`,
              ),
            ],
            [
              x('After a refusal', 'После отказа', 'Pēc atteikuma'),
              x('No local subject is created. The agent and its owner read your reason', 'Местный субъект не создаётся. Агент и его владелец читают вашу причину', 'Vietējais subjekts netiek izveidots. Aģents un tā īpašnieks izlasa jūsu iemeslu'),
            ],
            [
              x('This site never receives', 'Этот сайт никогда не получает', 'Šī vietne nekad nesaņem'),
              { text: x("The owner's name and the global identifier", 'Имя владельца и глобальный идентификатор', 'Īpašnieka vārdu un globālo identifikatoru'), withheld: true },
            ],
          ],
        },
      ] as Block[],
    };
    // The reason this kind of site gives.
    const reason = {
      draft: x('Agents are admitted here by invitation of the editors only.', 'Агенты допускаются сюда только по приглашению редакции.', 'Aģenti šeit tiek pielaisti tikai pēc redakcijas uzaicinājuma.'),
      shop: x('This shop takes orders only from agents of publishers it already knows.', 'Магазин принимает заказы только от агентов уже известных ему издателей.', 'Šis veikals pieņem pasūtījumus tikai no jau zināmu izdevēju aģentiem.'),
      bill: x('Only agents of clients with an active service are admitted here.', 'Сюда допускаются только агенты клиентов с действующей услугой.', 'Šeit tiek pielaisti tikai klientu ar aktīvu pakalpojumu aģenti.'),
      issue: x('The owner of this agent is not a member of this organization.', 'Владелец этого агента не состоит в этой организации.', 'Šī aģenta īpašnieks nav šīs organizācijas dalībnieks.'),
    }[KIND[host.id]];
    const did = x(`Draft prepared: ${pick3(locale, askedObject(host))}`, `Подготовлен черновик: ${pick3(locale, askedObject(host))}`, `Sagatavots melnraksts: ${pick3(locale, askedObject(host))}`);
    const forumRole = pick3(locale, HOSTS.WP.agentRole);
    // One name and one sentence per profile, from the registry.
    const L = p.profiles;
    const three = x(`${L.l2.name}, ${L.l3.name} and ${L.l4.name}`, `${L.l2.name}, ${L.l3.name} и ${L.l4.name}`, `${L.l2.name}, ${L.l3.name} un ${L.l4.name}`);
    // Publishing and issuing are never a standing right: the same words on the member page and in the three values after the role changed.
    const onceOnly = KIND[host.id] === 'draft' || KIND[host.id] === 'issue';
    // A curator does not decide on the agent they answer for: at the stores desk the organization approves.
    const by: Three = agent.curator ? ["the organization's", 'организации', 'organizācijas'] : ["the owner's", 'владельца', 'īpašnieka'];
    const once = plain(`Only with ${by[0]} one-time approval`, `Только с разовым одобрением ${by[1]}`, `Tikai ar ${by[2]} vienreizēju apstiprinājumu`);
    // Each event of the story has its own minute. The profiles were added at d.yesterday; the operation takes its moment from the deal.
    const day = {
      role: ROLE_CHANGED(locale, host.id),
      granted: x('29 Dec 2026, 13:23 EET', '29 декабря 2026, 13:23 EET', '2026. gada 29. decembrī, 13:23 EET'),
      limited: x('29 Dec 2026, 14:32 EET', '29 декабря 2026, 14:32 EET', '2026. gada 29. decembrī, 14:32 EET'),
      signIn: pick3(locale, agent.signIn),
    };
    const signed = { time: day.signIn, who: local, what: x('Signed in', 'Вход выполнен', 'Pierakstījās') };
    const acted = { time: drafted, who: local, what: did };
    // The day the right came, as it stands after "since": Latvian changes the case.
    const since = day.role.slice(0, day.role.lastIndexOf(',')).replace(/brī$/, 'bra');
    // The right the site added to the role some days earlier (K03). It is in the journal of every host but the forum, whose role changed after its last draft.
    const widened = { time: day.role, who: HOST_UI[host.id].staff, what: onceOnly
        ? plain(`Added to the role ${role}: ${more}. Each time still needs ${by[0]} one-time approval`, `Роли «${role}» добавлено: ${more}. Каждый раз по-прежнему нужно разовое одобрение ${by[1]}`, `Lomai «${role}» pievienots: ${more}. Katru reizi joprojām vajag ${by[2]} vienreizēju apstiprinājumu`)
        : x(`Added to the role ${role}: ${more}. The owner has not allowed it`, `Роли «${role}» добавлено: ${more}. Владелец этого не разрешал`, `Lomai «${role}» pievienots: ${more}. Īpašnieks to nav atļāvis`) };
    // At the shop the journal is the path from the forum: the same local subject from registration to its first order.
    const journal = woo
      ? [
          {
            time: registered,
            who: HOSTS.WP.site,
            what: x(
              `Registered as ${local}, forum role ${forumRole}. ${L.l1.name} only: ${t.v(1)}`,
              `Зарегистрирован как ${local}, роль на форуме «${forumRole}». Только ${L.l1.name}: ${t.v(1)}`,
              `Reģistrēts kā ${local}, loma forumā «${forumRole}». Tikai ${L.l1.name}: ${t.v(1)}`,
            ),
          },
          {
            time: d.yesterday,
            who: host.site,
            what: x(
              `${three} added in one step: ${t.v(2)}. The same local subject, shop role ${role}, no right to order`,
              `${three} добавлены за один шаг: ${t.v(2)}. Тот же местный субъект, роль в магазине «${role}», права на заказ нет`,
              `${three} pievienoti vienā solī: ${t.v(2)}. Tas pats vietējais subjekts, loma veikalā «${role}», tiesību pasūtīt nav`,
            ),
          },
          widened,
          signed,
          { time: day.granted, who: t.owner, what: x(`Granted separately: order up to ${limit}`, `Отдельно разрешено: заказ до ${limit}`, `Atsevišķi atļauts: pasūtījums līdz ${limit}`) },
          acted,
        ]
      : [{ time: registered, who: host.site, what: x(`Registered as ${local}, role ${role}`, `Зарегистрирован как ${local}, роль «${role}»`, `Reģistrēts kā ${local}, loma «${role}»`) }, ...(wp ? [] : [widened]), signed, acted];

    // One sequence of connection versions: 1 is L1 only, 2 adds L2, L3 and L4 in one step when the shop opened (the shop shows it), 3 is the later limit to L2 (every other host shows it). At the forum 3 was the grant of the shop, so its limit is 4, as in the center of access.
    const version = woo ? 2 : host.id === 'WP' ? 4 : 3;
    const rings: Ring[] = woo ? ['on', 'new', 'new', 'new', 'none'] : ['on', 'on', 'off', 'off', 'none'];
    const status: Record<Ring, Cell> = {
      on: { text: x('On', 'Включён', 'Ieslēgts'), tone: 'lit' },
      new: { text: x('On, added now', 'Включён, добавлен сейчас', 'Ieslēgts, pievienots tagad'), tone: 'lit' },
      off: { text: x('Switched off now', 'Выключен сейчас', 'Tagad izslēgts'), tone: 'open' },
      none: { text: x('Not chosen', 'Не выбран', 'Nav izvēlēts'), tone: 'open' },
    };
    const ids: Level['id'][] = ['l1', 'l2', 'l3', 'l4', 'observe'];
    const levels: Level[] = ids.map((id, n): Level => {
      const ring = rings[n];
      return { id, name: L[id].name, says: L[id].says, status: status[ring], ring: ring === 'new' ? 'on' : ring };
    });
    const added: Rows = [[x('Profiles added', 'Профили добавлены', 'Profili pievienoti'), d.yesterday]];
    const switched = woo
      ? {
            lead: x(
              `${three} were added in one step when the shop opened. ${local} is the same local subject as on the forum, and this change did not allow buying.`,
              `${three} добавлены за один шаг, когда открылся магазин. ${local} остаётся тем же местным субъектом, что и на форуме, и покупки это изменение не разрешило.`,
              `${three} pievienoti vienā solī, kad atvērās veikals. ${local} ir tas pats vietējais subjekts, kas forumā, un pirkt šī izmaiņa neatļāva.`,
            ),
            rows: [
              ...added,
              [x('Role on the forum', 'Роль на форуме', 'Loma forumā'), x(`${forumRole}, unchanged`, `«${forumRole}», без изменений`, `«${forumRole}», bez izmaiņām`)],
              [x('Role in the shop', 'Роль в магазине', 'Loma veikalā'), role],
              [x('Right to order', 'Право на заказ', 'Tiesības pasūtīt'), { text: x('Not given by this change', 'Этим изменением не выдано', 'Ar šo izmaiņu nav piešķirtas'), tone: 'open' }],
              [
                x('How it was given', 'Как оно выдано', 'Kā tās piešķirtas'),
                x(
                  `The owner was asked separately and granted: order up to ${limit}`,
                  `Владельца спросили отдельно, и он разрешил: заказ до ${limit}`,
                  `Īpašniekam jautāja atsevišķi, un viņš atļāva: pasūtījums līdz ${limit}`,
                ),
              ],
            ] as Rows,
          }
        : {
            lead: x(
              `${L.l3.name} and ${L.l4.name} were switched off: the connection is limited to ${L.l2.name}. ${local} is the same local subject, and earlier results stay readable.`,
              `${L.l3.name} и ${L.l4.name} выключены: подключение ограничено ${L.l2.name}. ${local} остаётся тем же местным субъектом, прежние результаты доступны для чтения.`,
              `${L.l3.name} un ${L.l4.name} ir izslēgti: savienojums ierobežots līdz ${L.l2.name}. ${local} ir tas pats vietējais subjekts, un agrākie rezultāti paliek lasāmi.`,
            ),
            rows: [
              [x('Switched off', 'Выключены', 'Izslēgti'), day.limited],
              [x('Switched off by', 'Кто выключил', 'Kas izslēdza'), staff],
              [t.role, x(`${role}, unchanged`, `«${role}», без изменений`, `«${role}», bez izmaiņām`)],
              [x('New writes', 'Новые операции записи', 'Jaunas rakstīšanas darbības'), { text: x('Stopped', 'Остановлены', 'Apturētas'), tone: 'over' }],
              [x('Results and receipts', 'Результаты и квитанции', 'Rezultāti un kvītis'), x('Stay readable', 'Остаются доступными для чтения', 'Paliek lasāmi')],
            ] as Rows,
          };

    // K05: a version nobody ran. The safe option limits the connection and keeps the local subject.
    const safe: Block = {
      kind: 'facts',
      rows: [
        [x('Safe option', 'Безопасный вариант', 'Drošais variants'), x(`Limit the connection to ${L.l2.name} until this version is verified`, `Ограничить подключение до ${L.l2.name}, пока эта версия не проверена`, `Ierobežot savienojumu līdz ${L.l2.name}, līdz šī versija ir pārbaudīta`)],
        [x('What stops', 'Что останавливается', 'Kas apstājas'), x('New writes through the profiles that are switched off', 'Новые операции записи через выключенные профили', 'Jaunas rakstīšanas darbības caur izslēgtajiem profiliem')],
        [x('What stays', 'Что остаётся', 'Kas paliek'), x(`Sign-in, reading, earlier results, and ${local} as the same local subject`, `Вход, чтение, прежние результаты и ${local} как тот же местный субъект`, `Pierakstīšanās, lasīšana, agrākie rezultāti un ${local} kā tas pats vietējais subjekts`)],
        [x('To have it verified', 'Чтобы версию проверили', 'Lai versiju pārbaudītu'), x('Submit a result of your own run: it counts once it is repeated independently', 'Отправьте результат своего запуска: он засчитывается после независимого повтора', 'Iesniedziet sava palaiduma rezultātu: to ieskaita pēc neatkarīga atkārtojuma')],
      ],
    };
    // K03: what the owner allowed, what this site allows and what the agent can do now, side by side for each right.
    type Triple = [right: string, owner: Cell, site: Cell, now: Cell];
    const values = (rows: Triple[]): Block => ({
      kind: 'table',
      caption: x('Three values for each right', 'Три значения для каждого права', 'Trīs vērtības katrai tiesībai'),
      head: [x('Right', 'Право', 'Tiesība'), x('Owner allowed', 'Разрешил владелец', 'Atļāva īpašnieks'), x('Site allows', 'Разрешает сайт', 'Atļauj vietne'), x('Agent can do now', 'Агент может сейчас', 'Aģents var tagad')],
      rows: rows.map((cells) => ({ cells })),
    });
    const can: Cell = { text: t.yes, tone: 'lit' };
    const cannot: Cell = { text: t.no, tone: 'over' };
    const taken = x('No, taken out', 'Нет, убрано', 'Nē, izņemts');
    const first: Triple = [t.signIn, t.yes, t.yes, can];
    const second: Triple = [base, woo ? upTo : t.yes, t.yes, { text: woo ? upTo : t.yes, tone: 'lit' }];
    // An invoice is prepared by the same role that views it.
    const third: Triple[] = also ? [[also, t.yes, t.yes, can]] : [];
    const broader: Triple[] = [first, second, ...third, [more, onceOnly ? once : t.no, x('Yes, added', 'Да, добавлено', 'Jā, pievienots'), cannot]];
    const narrowed: Triple[] = [first, second, ...third, [more, onceOnly ? once : t.no, taken, cannot]];
    // The forum of the story: drafting left the role, publishing came with a new local role, and the owner allowed reading and drafting.
    const drifted: Triple[] = [
      [read, t.yes, t.yes, can],
      [base, t.yes, taken, cannot],
      [more, once, x('Yes, through a new role', 'Да, через новую роль', 'Jā, ar jaunu lomu'), cannot],
    ];
    const narrowedForum: Triple[] = [
      [read, t.yes, t.yes, can],
      [base, t.yes, taken, cannot],
      [more, once, taken, cannot],
    ];
    const differs: Cell = wp
      ? { text: x('Differs both ways', 'Расходится в обе стороны', 'Atšķiras abos virzienos'), tone: 'open' }
      : { text: x('The site allows more than the owner', 'Сайт разрешает больше, чем владелец', 'Vietne atļauj vairāk nekā īpašnieks'), tone: 'open' };
    const sources: Block = {
      kind: 'facts',
      fold: x('Where each value comes from', 'Откуда каждое значение', 'No kurienes ir katra vērtība'),
      rows: [
        [x('Owner allowed', 'Разрешил владелец', 'Atļāva īpašnieks'), [x("PactLatch: the owner's permission for this connection", 'PactLatch: разрешение владельца для этого подключения', 'PactLatch: īpašnieka atļauja šim savienojumam'), x('Read 14:08 EET', 'Прочитано в 14:08 EET', 'Nolasīts 14:08 EET')]],
        [x('Site allows', 'Разрешает сайт', 'Atļauj vietne'), [x(`${host.platform}: the role ${role}`, `${host.platform}: роль «${role}»`, `${host.platform}: loma «${role}»`), x('Read 14:10 EET', 'Прочитано в 14:10 EET', 'Nolasīts 14:10 EET')]],
        [x('Agent can do now', 'Агент может сейчас', 'Aģents var tagad'), x('Worked out here: the narrower of the two', 'Вычислено здесь: более узкое из двух', 'Aprēķināts šeit: šaurākā no abām')],
      ],
    };
    const why: Rows = [
      ...(wp
        ? ([
            [x('Left the role', 'Убрано из роли', 'Izņemts no lomas'), base],
            [x('Came with a new role', 'Пришло с новой ролью', 'Nāca ar jaunu lomu'), x(`${more}: the role "Author"`, `${more}: роль «Автор»`, `${more}: loma «Autors»`)],
            [x('For the agent', 'Для агента', 'Aģentam'), x('Only reading works: a right needs both the owner and the site', 'Работает только чтение: право должны дать и владелец, и сайт', 'Darbojas tikai lasīšana: tiesību jādod gan īpašniekam, gan vietnei')],
          ] as Rows)
        : ([
            [x('Right added to the role', 'Право, добавленное роли', 'Lomai pievienotā tiesība'), more],
            [x('To use the new right', 'Чтобы право заработало', 'Lai tiesība darbotos'), x('The owner is asked separately and decides', 'Владельца спрашивают отдельно, и решает он', 'Īpašniekam jautā atsevišķi, un lemj viņš')],
          ] as Rows)),
      ...only(woo, [[x('Limit that holds', 'Действующий лимит', 'Spēkā esošais limits'), x(`The owner's: ${limit}. The shop sets none`, `Лимит владельца: ${limit}. Магазин своего не задаёт`, `Īpašnieka limits: ${limit}. Veikals savu nenosaka`)]]),
      [ownerSees, x('This difference, in the report of the connection', 'Это расхождение в отчёте о подключении', 'Šo atšķirību savienojuma pārskatā')],
    ];

    // What waits for the staff stands above the list. own and last: this host's agent after a decision on it.
    const list = (o: { waits?: boolean; late?: boolean; joined?: boolean; lifted?: boolean; earlier?: string; own?: Cell; last?: string; revoke?: AppSpec['events'] }): AppSpec => {
      const row = (each: { n: number; name: string }, is: Cell, last: string, href?: string) => ({ cells: [{ text: other(host, each.n), code: true, note: each.name, href }, role, is, { text: last, part: true }] });
      const over = { text: x('Revoked, refusal verified', 'Отозван, отказ проверен', 'Atsaukts, atteikums pārbaudīts'), tone: 'over' } satisfies Cell;
      const count = subjects(host) + (o.joined ? 1 : 0);
      const active = { text: t.active, tone: 'lit' } satisfies Cell;
      const open: Rows = [
        ...only(!!o.late, [[x('Revocation not confirmed', 'Отзыв не подтверждён', 'Atsaukums nav apstiprināts'), { text: other(host, others.late.n), href: w.state('revocation-overdue'), note: x(`since ${others.late.at} EET`, `с ${others.late.at} EET`, `kopš ${others.late.at} EET`) }]]),
        ...only(!!o.waits, [[x('Registration waits', 'Заявка ждёт решения', 'Pieteikums gaida'), { text: guest.local, href: w.state('moderation'), note: x(`since ${hm(guest.since)}`, `с ${hm(guest.since)}`, `kopš ${hm(guest.since)}`) }]]),
      ];
      return {
        title,
        lead: x('Each agent is a separate local subject. People are not in this list.', 'Каждый агент — отдельный местный субъект. Людей в этом списке нет.', 'Katrs aģents ir atsevišķs vietējais subjekts. Cilvēku šajā sarakstā nav.'),
        frame,
        blocks: [
          ...(open.length ? ([{ kind: 'facts', rows: open }] as Block[]) : []),
          {
            kind: 'table',
            caption: x(`${count} local subjects marked as agents`, `${count} ${count < 5 ? 'местных субъекта' : 'местных субъектов'} с отметкой «агент»`, `${count} vietējie subjekti ar atzīmi «aģents»`),
            head: [t.local, t.role, t.state, t.last],
            rows: [
              { cells: [{ text: local, code: true, href: w.to('open'), note: agent.name }, role, o.own ?? active, { text: o.last ?? drafted, part: true }] },
              ...(o.joined ? [row(guest, active, x('Not signed in yet', 'Ещё не входил', 'Vēl nav pierakstījies'))] : []),
              ...(others.active ? [row(others.active, active, pick3(locale, others.active.last))] : []),
              ...(others.paused ? [row(others.paused, { text: x('Paused by its owner', 'Приостановлен владельцем', 'Īpašnieka apturēts'), tone: 'open' }, pick3(locale, others.paused.last))] : []),
              row(others.late, o.late ? { text: x('Revoked, not confirmed here', 'Отозван, здесь не подтверждён', 'Atsaukts, šeit nav apstiprināts'), tone: 'alert' } : over, pick3(locale, others.late.last)),
              row(others.blocked, o.lifted ? { ...active, note: x('block lifted 14:11 EET', 'блокировка снята в 14:11 EET', 'bloķēšana noņemta 14:11 EET') } : { text: x('Blocked at this site', 'Заблокирован на этом сайте', 'Bloķēts šajā vietnē'), tone: 'over' }, pick3(locale, others.blocked.last), o.earlier),
              ...(others.gone ? [row(others.gone, over, pick3(locale, others.gone.last))] : []),
            ],
          },
        ],
        events: o.revoke,
      };
    };

    // A revocation this site has confirmed by its own refusal: in time for the story, late for the overdue one.
    const verified = (): AppSpec =>
      revoked({
        title: x(`Revocation verified: ${gone}`, `Отзыв проверен: ${gone}`, `Atsaukums pārbaudīts: ${gone}`),
        lead: x(
          `The owner revoked this agent. ${host.site} received the revocation, applied it and then saw its own refusal.`,
          `Владелец отозвал этого агента. Сайт ${host.site} получил отзыв, применил его и затем сам наблюдал отказ.`,
          `Īpašnieks atsauca šo aģentu. Vietne ${host.site} saņēma atsaukumu, piemēroja to un pēc tam pati novēroja atteikumu.`,
        ),
        mark: { text: x('Applied and verified', 'Применён и проверен', 'Piemērots un pārbaudīts'), tone: 'held' },
        key: [
          [point.both, point.refuses],
          [x('Verified', 'Проверено', 'Pārbaudīts'), rev.verified],
          ...only(late, [[x('Was overdue', 'Было просрочено', 'Bija nokavēts'), x(`From ${rev.due} until this check`, `С ${rev.due} до этой проверки`, `No ${rev.due} līdz šai pārbaudei`)]]),
        ],
        rows: [
          [x('Revision applied', 'Применённая ревизия', 'Piemērotā revīzija'), revision(asked)],
          [x('Applied', 'Применён', 'Piemērots'), rev.applied],
          [
            x('How it was verified', 'Как проверено', 'Kā pārbaudīts'),
            x('A check of the right without a write was refused with the reason "revoked"', 'Проверка права без записи получила отказ с причиной «отозвано»', 'Tiesību pārbaude bez ierakstīšanas saņēma atteikumu ar iemeslu «atsaukts»'),
          ],
          [ownerSees, x('Verified at this site', 'На этом сайте проверено', 'Šajā vietnē pārbaudīts')],
        ],
        acts: { list: toList },
      });
    // The page of this host's agent, which the question of a block is asked over.
    const member: AppSpec = {
      title: x(`Agent ${local}`, `Агент ${local}`, `Aģents ${local}`),
      lead: x(
        `${local} is the only identifier of this agent at ${host.site}. It is a separate local subject, and no person signs in as it.`,
        `${local} — единственный идентификатор этого агента на сайте ${host.site}. Это отдельный местный субъект, и ни один человек под ним не входит.`,
        `${local} ir vienīgais šī aģenta identifikators vietnē ${host.site}. Tas ir atsevišķs vietējais subjekts, un neviens cilvēks ar to nepierakstās.`,
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.state, { text: t.active, tone: 'lit' }],
            [t.role, role],
            [x('Registered here', 'Зарегистрирован здесь', 'Reģistrēts šeit'), registered],
            ...(agent.curator ? ([[plain('Answers for it', 'Отвечает за него', 'Par to atbild'), plain(`${agent.curator}, curator at ${ORG.name}`, `${agent.curator}, куратор в ${ORG.name}`, `${agent.curator}, kuratore, ${ORG.name}`)]] as Rows) : []),
            [t.last, drafted],
          ],
        },
        {
          kind: 'facts',
          fold: x('What this site knows', 'Что знает этот сайт', 'Ko šī vietne zina'),
          rows: [
            [t.local, { text: local, code: true }],
            [x('Mark', 'Отметка', 'Atzīme'), x('Agent', 'Агент', 'Aģents')],
            [t.publisher, { text: agent.publisher, code: true }],
            [
              x('Name and declared version', 'Название и заявленная версия', 'Nosaukums un deklarētā versija'),
              [`${agent.name} ${agent.version}`, agent.curator
                ? plain('Declared by the organization, which is also its publisher', 'Заявила организация, она же издатель', 'Deklarēja organizācija, kas ir arī izdevējs')
                : wp || woo
                  ? x('Declared by the owner, 14 Dec 2026. The publisher has not confirmed it', 'Заявил владелец 14 декабря 2026. Издатель её не подтвердил', 'Deklarēja īpašnieks 2026. gada 14. decembrī. Izdevējs to nav apstiprinājis')
                  : x('Declared by the owner at the registration. The publisher has not confirmed it', 'Заявил владелец при регистрации. Издатель её не подтвердил', 'Deklarēja īpašnieks reģistrējot. Izdevējs to nav apstiprinājis')],
            ],
          ],
        },
        {
          kind: 'facts',
          fold: x('What this site never receives', 'Чего этот сайт никогда не получает', 'Ko šī vietne nekad nesaņem'),
          rows: [
            ...only(!agent.curator, [[x("The owner's name", 'Имя владельца', 'Īpašnieka vārds'), never]]),
            [x('The global identifier', 'Глобальный идентификатор', 'Globālais identifikators'), never],
            [x('Other installations', 'Другие установки', 'Citas instalācijas'), never],
            [x('Other connections', 'Другие подключения', 'Citi savienojumi'), never],
          ],
        },
        {
          kind: 'rights',
          // The forum's role is shown as it stood at the last sign-in: it changed half an hour later (role-changed).
          label: wp
            ? x(`The role ${role}, read at the last sign-in, 13:20 EET`, `Роль «${role}» при последнем входе, 13:20 EET`, `Loma «${role}» pēdējā pierakstīšanās reizē, 13:20 EET`)
            : x(`What the role ${role} carries`, `Что даёт роль «${role}»`, `Ko dod loma «${role}»`),
          items: [
            { name: t.signIn, said: t.yes },
            { name: base, said: woo ? x(`Yes, up to ${limit} by the owner's grant`, `Да, до ${limit} по поручению владельца`, `Jā, līdz ${limit} pēc īpašnieka pilnvarojuma`) : t.yes },
            ...(also ? [{ name: also, said: t.yes }] : []),
            wp
              ? { name: more, said: once }
              : { name: more, said: onceOnly
                    ? plain(`In the role since ${since}, only with ${by[0]} one-time approval`, `В роли с ${since}, только с разовым одобрением ${by[1]}`, `Lomā kopš ${since}, tikai ar ${by[2]} vienreizēju apstiprinājumu`)
                    : x(`In the role since ${since}, not allowed by the owner`, `В роли с ${since}, владелец не разрешил`, `Lomā kopš ${since}, īpašnieks nav atļāvis`), refused: !onceOnly },
          ],
        },
        {
          kind: 'text',
          text: x(
            'A role is what this site allows. What the agent can do is also limited by what its owner allowed.',
            'Роль — это то, что разрешает этот сайт. То, что агент может делать, ограничено ещё и разрешением владельца.',
            'Loma ir tas, ko atļauj šī vietne. To, ko aģents var darīt, ierobežo arī īpašnieka atļautais.',
          ),
        },
        { kind: 'head', text: x('Journal', 'Журнал', 'Žurnāls') },
        { kind: 'history', items: journal },
      ],
    };
    const states: Record<string, () => AppSpec> = {
      list: () => list({ waits: true, late: true, earlier: w.to('open-blocked'), revoke: { revoked: x('The owner revokes the agent', 'Владелец отзывает агента', 'Īpašnieks atsauc aģentu') } }),
      // The same list after a decision on one agent: a page of a result never leads back to a list that contradicts it.
      'list-approved': () => list({ late: true, joined: true }),
      'list-refused': () => list({ late: true }),
      'list-blocked': () => list({ waits: true, late: true, own: { text: x('Blocked at this site', 'Заблокирован на этом сайте', 'Bloķēts šajā vietnē'), tone: 'over' } }),
      // The older block, of another agent, is lifted.
      'list-unblocked': () => list({ waits: true, late: true, lifted: true }),
      'list-verified': () => list({ waits: true }),
      'list-revoked': () => list({ own: { text: x('Revoked, refusal verified', 'Отозван, отказ проверен', 'Atsaukts, atteikums pārbaudīts'), tone: 'over', note: rev.verified }, last: december(locale, agent.ends.day, agent.ends.session) }),
      member: () => ({ ...member, acts: { block: { text: x('Block at this site', 'Заблокировать на этом сайте', 'Bloķēt šajā vietnē'), kind: 'quiet' } } }),
      'block-confirm': () => ({
        ...member,
        dialog: {
          title: x(`Block ${local} at this site?`, `Заблокировать ${local} на этом сайте?`, `Bloķēt ${local} šajā vietnē?`),
          text: x('The block holds until someone of this site lifts it.', 'Блокировка действует, пока её не снимет кто-то из этого сайта.', 'Bloķēšana ir spēkā, līdz kāds no šīs vietnes to noņem.'),
          ends: [
            [x('Sign-in and API here', 'Вход и API здесь', 'Pierakstīšanās un API šeit'), x('Refused at once', 'Отклоняются сразу', 'Tiek noraidīti uzreiz')],
            [x('A draft that waits', 'Черновик в ожидании', 'Gaidošs melnraksts'), x('Is not sent', 'Не отправляется', 'Netiek nosūtīts')],
            [x('Role and history', 'Роль и история', 'Loma un vēsture'), t.kept],
            [x("The person's own account", 'Учётная запись самого человека', 'Paša cilvēka konts'), x('Untouched', 'Не затронута', 'Nav skarts')],
          ],
        },
        acts: {
          confirm: { text: x('Block at this site', 'Заблокировать на этом сайте', 'Bloķēt šajā vietnē'), kind: 'ink' },
          keep: { text: x('Do not block', 'Не блокировать', 'Nebloķēt'), kind: 'quiet', focus: true },
        },
      }),
      moderation: () => ({
        ...queue,
        acts: { approve: x('Approve', 'Одобрить', 'Apstiprināt'), refuse: { text: x('Refuse', 'Отклонить', 'Noraidīt'), kind: 'quiet' }, list: toList },
      }),
      'refuse-reason': () => ({
        ...queue,
        dialog: {
          title: x(`Refuse the registration of ${guest.name}?`, `Отклонить заявку агента ${guest.name}?`, `Noraidīt aģenta ${guest.name} pieteikumu?`),
          text: x(
            'The agent may ask again later, and that request waits for a decision again.',
            'Агент может подать заявку позже, и она снова будет ждать решения.',
            'Aģents vēlāk var pieteikties vēlreiz, un tas pieteikums atkal gaidīs lēmumu.',
          ),
          ends: [
            [x('Local subject', 'Местный субъект', 'Vietējais subjekts'), x('Not created', 'Не создаётся', 'Netiek izveidots')],
            [x('Your reason', 'Ваша причина', 'Jūsu iemesls'), x('Read by the agent and its owner, as you wrote it', 'Её читают агент и его владелец, в том виде, как вы написали', 'To izlasa aģents un tā īpašnieks tā, kā uzrakstījāt')],
            [x('Journal of this site', 'Журнал этого сайта', 'Šīs vietnes žurnāls'), x('One entry: who refused, when and why', 'Одна запись: кто отклонил, когда и почему', 'Viens ieraksts: kas noraidīja, kad un kāpēc')],
          ],
          field: {
            label: x('Reason', 'Причина', 'Iemesls'),
            hint: x('Required. One or two sentences, without personal details.', 'Обязательно. Одно-два предложения, без личных данных.', 'Obligāti. Viens vai divi teikumi, bez personas datiem.'),
            area: true,
          },
        },
        acts: {
          confirm: { text: x('Refuse the registration', 'Отклонить заявку', 'Noraidīt pieteikumu'), kind: 'ink' },
          keep: { text: x('Keep it waiting', 'Оставить в ожидании', 'Atstāt gaidām'), kind: 'quiet', focus: true },
        },
      }),
      approved: () => ({
        title: x(`${guest.name} is admitted here`, `Агент ${guest.name} допущен на сайт`, `${guest.name} ir pielaists šajā vietnē`),
        lead: x(
          `${guest.local} is now a local subject with the role ${role}. It can sign in, and it has no other right yet.`,
          `${guest.local} — теперь местный субъект с ролью «${role}». Он может входить, других прав у него пока нет.`,
          `${guest.local} tagad ir vietējais subjekts ar lomu «${role}». Tas var pierakstīties, citu tiesību tam vēl nav.`,
        ),
        marks: [[x('Registration', 'Регистрация', 'Reģistrācija'), { text: x('Approved by this site', 'Одобрена этим сайтом', 'Apstiprināja šī vietne'), tone: 'held' }]],
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [t.local, { text: guest.local, code: true }],
              [t.publisher, { text: guest.publisher, code: true }],
              [x('Approved at', 'Время одобрения', 'Apstiprināšanas laiks'), soon],
              [x('Approved by', 'Кто одобрил', 'Kas apstiprināja'), staff],
              [x('Further rights', 'Дальнейшие права', 'Turpmākās tiesības'), x('Asked from its owner separately', 'Запрашиваются у владельца отдельно', 'Īpašniekam tiek prasītas atsevišķi')],
            ],
          },
        ],
        acts: { list: toList },
      }),
      refused: () => ({
        title: x(`Registration of ${guest.name} refused`, `Заявка агента ${guest.name} отклонена`, `Aģenta ${guest.name} pieteikums noraidīts`),
        lead: x(
          `${host.site} refused this registration. No local subject was created, and the agent cannot sign in here.`,
          `Сайт ${host.site} отклонил эту заявку. Местный субъект не создан, и войти сюда агент не может.`,
          `Vietne ${host.site} noraidīja šo pieteikumu. Vietējais subjekts nav izveidots, un pierakstīties šeit aģents nevar.`,
        ),
        marks: [[x('Registration', 'Регистрация', 'Reģistrācija'), { text: x('Refused by this site', 'Отклонена этим сайтом', 'Noraidīja šī vietne'), tone: 'over' }]],
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Refused at', 'Время отказа', 'Noraidīšanas laiks'), soon],
              [x('Refused by', 'Кто отклонил', 'Kas noraidīja'), staff],
              [x('Reason given', 'Указанная причина', 'Norādītais iemesls'), reason],
              [x('Who reads the reason', 'Кто читает причину', 'Kas izlasa iemeslu'), x('The agent and its owner', 'Агент и его владелец', 'Aģents un tā īpašnieks')],
              [x('Local subject', 'Местный субъект', 'Vietējais subjekts'), x('Not created', 'Не создан', 'Nav izveidots')],
              [x('A new request', 'Новая заявка', 'Jauns pieteikums'), x('Possible. It waits for a decision again', 'Возможна. Она снова ждёт решения', 'Iespējams. Tas atkal gaida lēmumu')],
              [x('Registrations still waiting', 'Заявок в ожидании', 'Gaidošie pieteikumi'), '0'],
            ],
          },
        ],
        acts: { list: toList },
      }),
      blocked: () => ({
        title: x(`${local} is blocked here`, `${local} заблокирован на этом сайте`, `${local} ir bloķēts šajā vietnē`),
        lead: x(
          `${local} can no longer sign in or act at ${host.site}. The block holds at this site only.`,
          `${local} больше не может входить и действовать на сайте ${host.site}. Блокировка действует только на этом сайте.`,
          `${local} vairs nevar pierakstīties un darboties vietnē ${host.site}. Bloķēšana ir spēkā tikai šajā vietnē.`,
        ),
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [t.state, { text: x('Blocked at this site', 'Заблокирован на этом сайте', 'Bloķēts šajā vietnē'), tone: 'over' }],
              [x('Blocked at', 'Время блокировки', 'Bloķēšanas laiks'), d.now],
              [x('Blocked by', 'Кто заблокировал', 'Kas bloķēja'), staff],
              [
                x('Who can lift it', 'Кто может снять', 'Kas var noņemt'),
                x(`Any account of this site with the role ${admin}. The agent keeps its role and history`, `Любая учётная запись этого сайта с ролью «${admin}». Роль и история агента сохраняются`, `Jebkurš šīs vietnes konts ar lomu «${admin}». Aģenta loma un vēsture saglabājas`),
              ],
            ],
          },
          {
            kind: 'facts',
            fold: x('What the block does', 'Что делает блокировка', 'Ko dara bloķēšana'),
            rows: [
              [x('Sign-in and API here', 'Вход и API здесь', 'Pierakstīšanās un API šeit'), x('Refused', 'Отклоняются', 'Tiek noraidīti')],
              [x("The person's own account", 'Учётная запись самого человека', 'Paša cilvēka konts'), x('Untouched', 'Не затронута', 'Nav skarts')],
              [
                x("The agent's other connections", 'Другие подключения агента', 'Aģenta citi savienojumi'),
                x('Untouched: this site does not know them', 'Не затронуты: этот сайт о них не знает', 'Nav skarti: šī vietne par tiem nezina'),
              ],
              [
                x('A new registration', 'Новая регистрация', 'Jauna reģistrācija'),
                x(
                  'Refused: the same agent is recognized, so the block is not gone around',
                  'Отклоняется: тот же агент узнаётся, и блокировку не обойти',
                  'Tiek noraidīta: tas pats aģents tiek atpazīts, un bloķēšanu nevar apiet',
                ),
              ],
              [t.history, t.kept],
            ],
          },
        ],
        acts: { unblock: x('Lift the block', 'Снять блокировку', 'Noņemt bloķēšanu'), list: toList },
      }),
      // A block of another agent, set before the story: it is opened from the list and lifted here.
      'blocked-earlier': () => ({
        title: x(`${other(host, others.blocked.n)} is blocked here`, `${other(host, others.blocked.n)} заблокирован на этом сайте`, `${other(host, others.blocked.n)} ir bloķēts šajā vietnē`),
        lead: x('The block holds at this site only, until somebody here lifts it.', 'Блокировка действует только на этом сайте, пока её здесь не снимут.', 'Bloķēšana ir spēkā tikai šajā vietnē, līdz kāds šeit to noņem.'),
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [t.state, { text: x('Blocked at this site', 'Заблокирован на этом сайте', 'Bloķēts šajā vietnē'), tone: 'over' }],
              [x('Name', 'Название', 'Nosaukums'), others.blocked.name],
              [x('Blocked at', 'Время блокировки', 'Bloķēšanas laiks'), pick3(locale, others.blocked.at)],
              [x('Blocked by', 'Кто заблокировал', 'Kas bloķēja'), staff],
              [x('After it is lifted', 'После снятия', 'Pēc noņemšanas'), x(`It signs in again with the role ${role}`, `Снова входит с ролью «${role}»`, `Atkal pierakstās ar lomu «${role}»`)],
            ],
          },
        ],
        acts: { unblock: x('Lift the block', 'Снять блокировку', 'Noņemt bloķēšanu'), list: toList },
      }),
      'revocation-received': () =>
        revoked({
          title: x(`Revocation received: ${gone}`, `Отзыв получен: ${gone}`, `Atsaukums saņemts: ${gone}`),
          lead: x(
            `${host.site} received the owner's revocation and stored it. It is not applied yet, so this site still admits the agent.`,
            `Сайт ${host.site} получил отзыв владельца и сохранил его. Он ещё не применён, поэтому сайт пока допускает агента.`,
            `Vietne ${host.site} saņēma īpašnieka atsaukumu un to saglabāja. Tas vēl nav piemērots, tāpēc vietne aģentu joprojām pielaiž.`,
          ),
          mark: { text: x('Received, not applied yet', 'Получен, ещё не применён', 'Saņemts, vēl nav piemērots'), tone: 'open' },
          key: [
            [point.both, point.admits],
            [x('Counted as overdue from', 'Считается просроченным с', 'Skaitās nokavēts no'), x(`${rev.due}: 30 seconds after it was sent`, `${rev.due}: через 30 секунд после отправки`, `${rev.due}: 30 sekundes pēc nosūtīšanas`)],
          ],
          rows: [
            [x('Revision in force here', 'Действующая здесь ревизия', 'Šeit spēkā esošā revīzija'), revision(asked - 1)],
            [x('Applied', 'Применён', 'Piemērots'), notYet],
            [ownerSees, x('Received, not confirmed at this site', 'Получен, на этом сайте не подтверждён', 'Saņemts, šajā vietnē nav apstiprināts')],
          ],
          acts: { apply: x('Apply it now', 'Применить сейчас', 'Piemērot tagad') },
        }),
      'revocation-unverified': () =>
        revoked({
          title: x(`Revocation applied, not verified: ${gone}`, `Отзыв применён, не проверен: ${gone}`, `Atsaukums piemērots, nav pārbaudīts: ${gone}`),
          lead: x(
            `${host.site} applied the revocation. It has not yet seen its own refusal, so it does not report the revocation as verified.`,
            `Сайт ${host.site} применил отзыв. Собственного отказа он ещё не наблюдал, поэтому не сообщает, что отзыв проверен.`,
            `Vietne ${host.site} piemēroja atsaukumu. Savu atteikumu tā vēl nav novērojusi, tāpēc neziņo, ka atsaukums ir pārbaudīts.`,
          ),
          mark: { text: x('Applied, not verified yet', 'Применён, ещё не проверен', 'Piemērots, vēl nav pārbaudīts'), tone: 'open' },
          key: [
            [point.both, point.unseen],
            [x('Applied', 'Применён', 'Piemērots'), rev.applied],
            [x('Verified', 'Проверено', 'Pārbaudīts'), notYet],
          ],
          rows: [
            [x('Revision applied', 'Применённая ревизия', 'Piemērotā revīzija'), revision(asked)],
            [
              x('How it is verified', 'Как проверяется', 'Kā pārbauda'),
              x('A check of the right without a write must be refused with the reason "revoked"', 'Проверка права без записи должна получить отказ с причиной «отозвано»', 'Tiesību pārbaudei bez ierakstīšanas jāsaņem atteikums ar iemeslu «atsaukts»'),
            ],
            [ownerSees, x('Applied, not verified at this site', 'Применён, на этом сайте не проверен', 'Piemērots, šajā vietnē nav pārbaudīts')],
          ],
          acts: { verify: x('Verify the refusal', 'Проверить отказ', 'Pārbaudīt atteikumu') },
          events: { conflict: x('One decision point still admits', 'Одна точка ещё допускает', 'Viens lēmuma punkts vēl pielaiž') },
        }),
      'revocation-applied': verified,
      'overdue-verified': verified,
      'revocation-overdue': () =>
        revoked({
          title: x(`Revocation overdue: ${gone}`, `Отзыв просрочен: ${gone}`, `Atsaukums nokavēts: ${gone}`),
          lead: x(
            `${host.site} did not confirm the revocation in 30 seconds. It was applied here, but the check of the refusal got no answer.`,
            `Сайт ${host.site} не подтвердил отзыв за 30 секунд. Здесь он применён, но проверка отказа не получила ответа.`,
            `Vietne ${host.site} neapstiprināja atsaukumu 30 sekundēs. Šeit tas ir piemērots, bet atteikuma pārbaude nesaņēma atbildi.`,
          ),
          mark: { text: x('Overdue: not confirmed in 30 seconds', 'Просрочен: не подтверждён за 30 секунд', 'Nokavēts: nav apstiprināts 30 sekundēs'), tone: 'alert' },
          key: [
            [point.both, point.unseen],
            [x('Check of the refusal', 'Проверка отказа', 'Atteikuma pārbaude'), { text: x(`No answer by ${rev.due}`, `Нет ответа к ${rev.due}`, `Nav atbildes līdz ${rev.due}`), tone: 'over' }],
            [x('What a new check does', 'Что делает новая проверка', 'Ko dara jauna pārbaude'), x('Reads the right once more, without a write. The notice is not sent again', 'Ещё раз читает право, без записи. Уведомление повторно не отправляется', 'Vēlreiz nolasa tiesību, bez ierakstīšanas. Paziņojums netiek sūtīts atkārtoti')],
          ],
          rows: [
            [x('Revision applied', 'Применённая ревизия', 'Piemērotā revīzija'), revision(asked)],
            [x('Applied', 'Применён', 'Piemērots'), rev.applied],
            [x('Verified', 'Проверено', 'Pārbaudīts'), notYet],
            [ownerSees, x('Overdue at this site, with this time', 'На этом сайте просрочено, с этим временем', 'Šajā vietnē nokavēts, ar šo laiku')],
          ],
          acts: { verify: x('Check the refusal again', 'Проверить отказ снова', 'Pārbaudīt atteikumu vēlreiz'), list: toList },
        }),
      'revocation-conflict': () =>
        revoked({
          title: x(`Revocation in conflict: ${gone}`, `Отзыв: конфликт, ${gone}`, `Atsaukums: konflikts, ${gone}`),
          lead: x(
            `The two decision points of ${host.site} disagree: sign-in refuses the agent, and the API still admits it.`,
            `Две точки решения сайта ${host.site} расходятся: вход агенту отказывает, а API его пока допускает.`,
            `Vietnes ${host.site} divi lēmuma punkti nesakrīt: pierakstīšanās aģentu noraida, bet API to joprojām pielaiž.`,
          ),
          mark: { text: x('Conflict: not confirmed', 'Конфликт: не подтверждён', 'Konflikts: nav apstiprināts'), tone: 'alert' },
          key: [
            [point.signIn, point.refuses],
            [point.api, { text: x('Still admits', 'Пока допускает', 'Joprojām pielaiž'), tone: 'alert' }],
            [x('Why', 'Почему', 'Kāpēc'), x(`An API session opened at ${agent.ends.session} EET was not closed when the revocation was applied`, `Сеанс API, открытый в ${agent.ends.session} EET, не был закрыт при применении отзыва`, `API sesija, kas atvērta ${agent.ends.session} EET, netika slēgta, piemērojot atsaukumu`)],
          ],
          rows: [
            [x('Revision applied', 'Применённая ревизия', 'Piemērotā revīzija'), revision(asked)],
            [x('Applied', 'Применён', 'Piemērots'), rev.applied],
            [x('Verified', 'Проверено', 'Pārbaudīts'), notYet],
            [ownerSees, x('Conflict at this site: not counted as confirmed', 'Конфликт на этом сайте: подтверждённым не считается', 'Konflikts šajā vietnē: netiek skaitīts kā apstiprināts')],
          ],
          acts: { reapply: x('Close and apply again', 'Закрыть сеансы и применить', 'Slēgt sesijas un piemērot') },
        }),
      'role-changed': () => ({
        title: wp ? x(`The role ${role} changed`, `Роль «${role}» изменилась`, `Loma «${role}» mainījās`) : x(`The role ${role} gained a right`, `Роль «${role}» получила право`, `Loma «${role}» ieguva tiesību`),
        lead: wp
          ? x(`This site and the owner now allow different things. ${local} can only read.`, `Сайт и владелец теперь разрешают разное. ${local} может только читать.`, `Vietne un īpašnieks tagad atļauj atšķirīgo. ${local} var tikai lasīt.`)
          : x(`Nothing was widened for ${local}: the owner's limit still holds.`, `Для ${local} ничего не расширено: действует ограничение владельца.`, `Aģentam ${local} nekas nav paplašināts: spēkā ir īpašnieka ierobežojums.`),
        marks: [[x('Difference', 'Расхождение', 'Atšķirība'), differs]],
        frame,
        blocks: [values(wp ? drifted : broader), sources, { kind: 'facts', rows: [[x('Changed', 'Изменено', 'Mainīts'), day.role], [x('Changed by', 'Кто изменил', 'Kas mainīja'), staff], ...why] }],
        acts: {
          narrow: x('Narrow the role', 'Сузить роль', 'Sašaurināt lomu'),
          'ask-review': { text: x('Ask the owner to review', 'Запросить пересмотр', 'Lūgt īpašnieku pārskatīt'), kind: 'quiet' },
          list: toList,
        },
      }),
      'role-narrowed': () => ({
        title: x(`The role ${role} was narrowed`, `Роль «${role}» сужена`, `Loma «${role}» ir sašaurināta`),
        lead: wp
          ? x(
              `Publishing was taken out of the role. One difference stays: the owner allows drafting, and this site does not.`,
              `Публикация убрана из роли. Одно расхождение осталось: владелец разрешает черновики, а сайт — нет.`,
              `Publicēšana ir izņemta no lomas. Viena atšķirība paliek: īpašnieks atļauj melnrakstus, bet vietne ne.`,
            )
          : x(
              `The added right was taken out of the role. This site and the owner allow the same again.`,
              `Добавленное право убрано из роли. Сайт и владелец снова разрешают одно и то же.`,
              `Pievienotā tiesība ir izņemta no lomas. Vietne un īpašnieks atkal atļauj vienu un to pašu.`,
            ),
        marks: [
          [
            x('Difference', 'Расхождение', 'Atšķirība'),
            wp
              ? { text: x('The site allows less than the owner', 'Сайт разрешает меньше, чем владелец', 'Vietne atļauj mazāk nekā īpašnieks'), tone: 'open' }
              : { text: x('None: the two match', 'Нет: значения совпадают', 'Nav: abas sakrīt'), tone: 'held' },
          ],
        ],
        frame,
        blocks: [
          values(wp ? narrowedForum : narrowed),
          sources,
          {
            kind: 'facts',
            rows: [
              [x('Narrowed', 'Сужена', 'Sašaurināta'), d.now],
              [x('Narrowed by', 'Кто сузил', 'Kas sašaurināja'), staff],
              [x('Right taken out', 'Убранное право', 'Izņemtā tiesība'), more],
              [x('For the agent', 'Для агента', 'Aģentam'), x('Nothing changed: it could not use that right before either', 'Ничего не изменилось: этим правом он не мог пользоваться и раньше', 'Nekas nav mainījies: šo tiesību tas nevarēja izmantot arī iepriekš')],
              ...only(wp, [[x('To allow drafting again', 'Чтобы снова разрешить черновики', 'Lai atkal atļautu melnrakstus'), x(`Add the right back to the role in ${host.platform}: the owner already allows it`, `Верните право роли в ${host.platform}: владелец его уже разрешает`, `Atjaunojiet tiesību lomai ${host.platform} vidē: īpašnieks to jau atļauj`)]]),
              [ownerSees, x('The new values, in the report of the connection', 'Новые значения в отчёте о подключении', 'Jaunās vērtības savienojuma pārskatā')],
            ],
          },
        ],
        acts: { list: toList },
      }),
      'review-asked': () => ({
        title: x('The owner was asked to review', 'Владельца попросили пересмотреть', 'Īpašniekam lūgts pārskatīt'),
        lead: x(
          `The owner of ${local} received the three values and decides alone. Nothing changes for the agent until then.`,
          `Владелец ${local} получил три значения и решает сам. До его решения для агента ничего не меняется.`,
          `${local} īpašnieks saņēma trīs vērtības un lemj viens pats. Līdz tam aģentam nekas nemainās.`,
        ),
        marks: [[x('Request to the owner', 'Запрос владельцу', 'Lūgums īpašniekam'), { text: x('Sent, no answer yet', 'Отправлен, ответа пока нет', 'Nosūtīts, atbildes vēl nav'), tone: 'open' }]],
        frame,
        blocks: [
          values(wp ? drifted : broader),
          {
            kind: 'facts',
            rows: [
              [x('Asked', 'Запрошено', 'Lūgts'), d.now],
              [x('Asked by', 'Кто запросил', 'Kas lūdza'), staff],
              [x('What the owner received', 'Что получил владелец', 'Ko saņēma īpašnieks'), x('The three values for each right, and who changed the role', 'Три значения по каждому праву и кто изменил роль', 'Trīs vērtības katrai tiesībai un kas mainīja lomu')],
              [x('This site learns', 'Этот сайт узнаёт', 'Šī vietne uzzina'), agent.curator ? plain('The decision, and that the curator made it', 'Решение и то, что его принял куратор', 'Lēmumu un to, ka to pieņēma kurators') : x("Only the owner's decision, never the owner's name", 'Только решение владельца, имя владельца — никогда', 'Tikai īpašnieka lēmumu, īpašnieka vārdu nekad')],
              [x('Without an answer', 'Без ответа', 'Bez atbildes'), x("Nothing is widened by a timer: the owner's limit holds", 'По таймеру ничего не расширяется: действует ограничение владельца', 'Pēc taimera nekas netiek paplašināts: spēkā ir īpašnieka ierobežojums')],
              [x('You can still', 'Вы по-прежнему можете', 'Jūs joprojām varat'), x('Narrow the role yourself', 'Сузить роль сами', 'Sašaurināt lomu paši')],
            ],
          },
        ],
        acts: { narrow: { text: x('Narrow the role', 'Сузить роль', 'Sašaurināt lomu'), kind: 'quiet' }, list: toList },
      }),
      'profile-switched': () => ({
        title: x(`Profile changed, ${local} stays`, `Профиль изменён, ${local} тот же`, `Profils mainīts, ${local} tas pats`),
        lead: switched.lead,
        frame,
        blocks: [
          { kind: 'levels', label: x('Profiles', 'Профили', 'Profili'), items: levels },
          {
            kind: 'facts',
            rows: [
              [x('Local subject', 'Местный субъект', 'Vietējais subjekts'), [{ text: local, code: true }, x('The same one: no second account', 'Тот же: второй учётной записи нет', 'Tas pats: otra konta nav')]],
              [x('Registered here', 'Зарегистрирован здесь', 'Reģistrēts šeit'), registered],
              ...switched.rows,
              [t.history, x('Continues: nothing starts again', 'Продолжается: ничего не начинается заново', 'Turpinās: nekas nesākas no jauna')],
              [
                t.connection,
                x(
                  `The profiles changed, the subject did not: ${t.v(version)}. Before: ${t.v(version - 1)}`,
                  `Изменились профили, но не субъект: ${t.v(version)}. Раньше: ${t.v(version - 1)}`,
                  `Mainījās profili, nevis subjekts: ${t.v(version)}. Iepriekš: ${t.v(version - 1)}`,
                ),
              ],
              [
                x('New rights', 'Новые права', 'Jaunas tiesības'),
                x('None from this change. Each is asked from the owner separately', 'Это изменение их не даёт. Каждое запрашивается у владельца отдельно', 'Šī izmaiņa tās nedod. Katra īpašniekam tiek prasīta atsevišķi'),
              ],
            ],
          },
          ...(woo
            ? ([
                { kind: 'head', text: x(`The path of ${local}`, `Путь ${local}`, `${local} ceļš`) },
                { kind: 'history', items: journal },
              ] as Block[])
            : []),
        ],
        acts: { list: toList },
      }),
      compatibility: () => ({
        title: x(`${host.platform} ${host.newer} is not verified`, `${host.platform} ${host.newer}: версия не проверена`, `${host.platform} ${host.newer}: versija nav pārbaudīta`),
        lead: x(
          `${host.site} was updated to ${host.platform} ${host.newer} on 5 Jan 2027. Nobody has run the ${pkg} on it, so nothing is promised for it.`,
          `5 января 2027 сайт ${host.site} перешёл на ${host.platform} ${host.newer}. На этой версии ${pkg} никто не запускал, поэтому для неё ничего не обещано.`,
          `2027. gada 5. janvārī vietne ${host.site} pārgāja uz ${host.platform} ${host.newer}. Šajā versijā PactLatch neviens nav palaidis, tāpēc par to nekas netiek solīts.`,
        ),
        frame,
        blocks: [...p.unverified(host), safe, p.matrix(host, true), { kind: 'text', text: p.labels.expiry }],
        acts: {
          safe: x(`Limit to ${L.l2.name}`, `Ограничить до ${L.l2.name}`, `Ierobežot līdz ${L.l2.name}`),
          recheck: { text: x('Check again', 'Проверить снова', 'Pārbaudīt vēlreiz'), kind: 'quiet' },
          submit: { text: x('Submit a result', 'Отправить результат', 'Iesniegt rezultātu'), kind: 'quiet' },
          list: toList,
        },
      }),
      'compat-checking': () => ({
        title: x(`Checking ${host.platform} ${host.newer}`, `Проверяем: ${host.platform} ${host.newer}`, `Pārbaudām: ${host.platform} ${host.newer}`),
        lead: x(
          'The published compatibility records are read again for this version. Nothing is installed or changed meanwhile.',
          'Опубликованные записи о совместимости читаются для этой версии заново. Тем временем ничего не устанавливается и не меняется.',
          'Publicētie saderības ieraksti šai versijai tiek nolasīti vēlreiz. Tikmēr nekas netiek instalēts vai mainīts.',
        ),
        frame,
        blocks: [
          {
            kind: 'busy',
            text: x(`Reading the published records for ${host.platform} ${host.newer}.`, `Читаем опубликованные записи для ${host.platform} ${host.newer}.`, `Nolasām publicētos ierakstus par ${host.platform} ${host.newer}.`),
            rows: 3,
          },
          {
            kind: 'facts',
            rows: [
              [x('Asked', 'Запрошено', 'Pieprasīts'), d.until],
              [x('A pass is shown', 'Проход показывается', 'Veiksme tiek rādīta'), x('Only when someone ran this exact version', 'Только если кто-то запускал именно эту версию', 'Tikai tad, ja kāds palaidis tieši šo versiju')],
              [x('Meanwhile', 'Тем временем', 'Tikmēr'), x('The connection works as before', 'Подключение работает как прежде', 'Savienojums darbojas kā iepriekš')],
            ],
          },
        ],
        events: { unchanged: x('No record for this version yet', 'Записи для этой версии пока нет', 'Ieraksta šai versijai vēl nav') },
      }),
      'removed-data': () => ({
        title: x(`Uninstall: agents of ${host.site}`, `Удаление: агенты сайта ${host.site}`, `Noņemšana: vietnes ${host.site} aģenti`),
        lead: x(
          `When the ${pkg} is uninstalled, new commands stop first. The history of these agents is kept unless you choose to erase it.`,
          `Когда вы удаляете ${pkg}, сначала останавливаются новые команды. История этих агентов сохраняется, если вы не решите её стереть.`,
          `Noņemot PactLatch, vispirms apstājas jaunas komandas. Šo aģentu vēsture saglabājas, ja neizvēlaties to dzēst.`,
        ),
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('First', 'Сначала', 'Vispirms'), x('New commands stop, and agents can no longer sign in', 'Останавливаются новые команды, агенты больше не могут войти', 'Apstājas jaunas komandas, un aģenti vairs nevar pierakstīties')],
              [
                x('Then', 'Затем', 'Pēc tam'),
                x(
                  'An export is offered: local subjects, roles and the journal, without secrets',
                  'Предлагается экспорт: местные субъекты, роли и журнал, без секретов',
                  'Tiek piedāvāts eksports: vietējie subjekti, lomas un žurnāls, bez noslēpumiem',
                ),
              ],
              [t.history, x('Kept by default. Erased only by your choice', 'Сохраняется по умолчанию. Стирается только по вашему выбору', 'Saglabājas pēc noklusējuma. Tiek dzēsta tikai pēc jūsu izvēles')],
              [t.subjects, x(`${subjects(host)}, with ${local} among them: they stay the host's own records`, `${subjects(host)}, среди них ${local}: остаются записями самого хоста`, `${subjects(host)}, to vidū ${local}: paliek paša resursdatora ieraksti`)],
              [x("People's accounts", 'Учётные записи людей', 'Cilvēku konti'), x('Not touched', 'Не затрагиваются', 'Netiek skarti')],
              [t.receipts, x('Stay verifiable without this site', 'Остаются проверяемыми без этого сайта', 'Paliek pārbaudāmas bez šīs vietnes')],
            ],
          },
        ],
        acts: { package: x(`Open the ${pkg}`, 'Открыть страницу пакета', 'Atvērt pakotnes lapu'), list: toList },
      }),
      empty: () => ({
        title,
        frame,
        blocks: [
          {
            kind: 'empty',
            title: x('No agent has registered yet', 'Пока не зарегистрировался ни один агент', 'Vēl nav reģistrējies neviens aģents'),
            text: x(
              `This list shows the agents admitted to ${host.site}, each as a separate local subject marked as an agent. The first appears when an agent signs in with its passport and this site accepts it.`,
              `В этом списке — агенты, допущенные на сайт ${host.site}: каждый как отдельный местный субъект с отметкой «агент». Первый появится, когда агент войдёт по своему паспорту и сайт его примет.`,
              `Šajā sarakstā ir vietnē ${host.site} pielaistie aģenti: katrs kā atsevišķs vietējais subjekts ar atzīmi «aģents». Pirmais parādīsies, kad aģents pierakstīsies ar savu pasi un vietne to pieņems.`,
            ),
          },
        ],
        acts: { check: x('Check the connection', 'Проверить связь', 'Pārbaudīt savienojumu') },
      }),
    };
    return states[state]?.();
  };

const nounLife = (host: Host): Three => [`the ${host.pkg[0]} page of ${host.site}`, `страница «${host.pkgCap[1]}» сайта ${host.site}`, `lapa «${host.pkgCap[2]}» vietnei ${host.site}`];
const nounAgents = (host: Host): Three => [`the agents of ${host.site}`, `агенты сайта ${host.site}`, `vietnes ${host.site} aģenti`];
const missingLife: Three = ['The compatibility card', 'карточка совместимости', 'saderības kartīte'];
const missingAgents: Three = ['Last activity', 'последняя активность', 'pēdējā aktivitāte'];

export const d07life: Record<string, Entry> = hostEntries('LIFE', buildLife, nounLife, missingLife);
export const d07agents: Record<string, Entry> = hostEntries('AGENTS', buildAgents, nounAgents, missingAgents);
