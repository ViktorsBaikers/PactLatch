// D07, setup: the package's own wizard inside the admin of each of the ten hosts. Install, connect, permissions, connection check, and what only one host has.
// Every site, role, secret name, address and version is an example. A platform's name says which host a package is written for; no partnership is claimed.
import { say3, type Block, type Cell, type Field, type Link } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Three } from '../spec';
import { ORG, noAnswer, trace, when } from './common';
import { HOST_UI, NEW_DOMAIN, PKG_NEXT, PKG_VERSION, askedObject, december, hostEntries, hostFrame, issuerOf, pick3, testObject, trustedBy, type Host, type HostId } from './hosts';
import { proof } from './proof';

// What the descriptor of a host does not hold. All of it is invented for the preview.
interface Local {
  // The name the secret is read by and the place that holds it. Shopify has none: access comes through OAuth.
  secret: string;
  place: Three;
  // The host roles offered beside the configuring one: who approves, who reads the journal. Without one, the configuring role.
  approver?: Three;
  reader?: Three;
  // An older version of the host, found when the requirement is the host's own version. Without one the requirement is PHP 8.2 and PHP 7.4 is found.
  old?: string;
}
// The way out of the private network, named where it is set and where a check fails.
const PROXY = `http://proxy.${ORG.domain}:3128`;
const ROOTS = '/etc/pactlatch/roots.pem';
const WP_CONFIG: Three = ['A constant in wp-config.php', 'Константа в wp-config.php', 'Konstante failā wp-config.php'];
const ADMINISTRATOR: Three = ['Administrator', 'Администратор', 'Administrators'];
const EDITOR: Three = ['Editor', 'Редактор', 'Redaktors'];
const CONTENT_EDITOR: Three = ['Content editor', 'Редактор содержимого', 'Satura redaktors'];
const ORDERS_STAFF: Three = ['Staff with the Orders permission', 'Сотрудник с правом «Заказы»', 'Darbinieks ar atļauju «Pasūtījumi»'];
const PUBLISHER: Three = ['Publisher', 'Публикатор', 'Publicētājs'];
const LOCAL: Record<HostId, Local> = {
  WP: { secret: 'PACTLATCH_CLIENT_SECRET', place: WP_CONFIG, approver: EDITOR, reader: EDITOR },
  WOO: { secret: 'PACTLATCH_CLIENT_SECRET', place: WP_CONFIG, reader: ADMINISTRATOR, old: '8.2' },
  DRUPAL: { secret: 'pactlatch_client_secret', place: ['An entry of $settings in settings.php', 'Запись $settings в settings.php', 'Ieraksts $settings failā settings.php'], approver: CONTENT_EDITOR, reader: CONTENT_EDITOR, old: '10.2' },
  JOOMLA: { secret: 'PACTLATCH_CLIENT_SECRET', place: ['An environment variable of the web server', 'Переменная окружения веб-сервера', 'Tīmekļa servera vides mainīgais'], approver: ['Manager', 'Менеджер', 'Pārvaldnieks'], reader: ADMINISTRATOR, old: '4.4' },
  WHMCS: { secret: 'pactlatch_client_secret', place: ['A variable in configuration.php', 'Переменная в configuration.php', 'Mainīgais failā configuration.php'], approver: ['Sales Operator', 'Оператор продаж', 'Pārdošanas operators'], reader: ['Support Operator', 'Оператор поддержки', 'Atbalsta operators'], old: '8.6' },
  MAGENTO: { secret: 'pactlatch/client_secret', place: ['A key in app/etc/env.php', 'Ключ в app/etc/env.php', 'Atslēga failā app/etc/env.php'], approver: ['Order desk', 'Отдел заказов', 'Pasūtījumu daļa'], reader: ['Support', 'Поддержка', 'Atbalsts'], old: '2.4.4' },
  PRESTA: { secret: 'pactlatch_client_secret', place: ['A parameter in app/config/parameters.php', 'Параметр в app/config/parameters.php', 'Parametrs failā app/config/parameters.php'], approver: ['Salesman', 'Продавец', 'Pārdevējs'], reader: ['Logistician', 'Логист', 'Loģistiķis'], old: '1.7.8' },
  SHOPIFY: { secret: '', place: ['', '', ''], approver: ORDERS_STAFF, reader: ORDERS_STAFF, old: 'Admin API 2025-10' },
  CMS: { secret: 'pactlatch-client-secret', place: ['A named secret in the site settings', 'Именованный секрет в настройках сайта', 'Nosaukts noslēpums vietnes iestatījumos'], approver: PUBLISHER, reader: PUBLISHER, old: '3.9' },
  PRIVATE: { secret: 'stores/api-token', place: ['A named secret of the runtime', 'Именованный секрет среды выполнения', 'Nosaukts izpildvides noslēpums'], approver: ['stores-leads', 'stores-leads', 'stores-leads'], reader: ['stores-audit', 'stores-audit', 'stores-audit'], old: '3.1' },
};

// The access the Shopify app asks for, in plain words, and what each is for.
const SCOPES: { name: Three; why: Three }[] = [
  { name: ['Read orders', 'Читать заказы', 'Lasīt pasūtījumus'], why: ['To read a stored order back before any result is shown', 'Чтобы перечитать сохранённый заказ, прежде чем показать результат', 'Lai nolasītu saglabāto pasūtījumu, pirms tiek rādīts rezultāts'] },
  { name: ['Change and refund orders', 'Изменять и возвращать заказы', 'Mainīt un atmaksāt pasūtījumus'], why: ['To cancel an order or return its money, each only after its own decision', 'Чтобы отменить заказ или вернуть деньги, каждый раз по отдельному решению', 'Lai atceltu pasūtījumu vai atmaksātu naudu, katru reizi pēc atsevišķa lēmuma'] },
  { name: ['Write draft orders', 'Создавать черновики заказов', 'Veidot pasūtījumu melnrakstus'], why: ['To prepare an order that has no effect until a person approves it', 'Чтобы подготовить заказ, который ничего не меняет, пока человек его не одобрит', 'Lai sagatavotu pasūtījumu, kam nav seku, līdz cilvēks to apstiprina'] },
  { name: ['Read customers', 'Читать покупателей', 'Lasīt klientus'], why: ['To find the customer account an agent acts for', 'Чтобы найти аккаунт покупателя, от имени которого действует агент', 'Lai atrastu klienta kontu, kura vārdā darbojas aģents'] },
];

// The second site of the WordPress network.
const NOTES = { name: 'Quay Notes', path: '/notes' };

// A site that lives under a path of its domain and not at its root, and a neighbour under the same domain that is another site.
const UNDER: Partial<Record<HostId, { base: string; other: string }>> = { CMS: { base: '/news', other: '/archive' }, PRIVATE: { base: '/internal', other: '/payroll' } };

// The files of an air-gapped install.
const OFFLINE: { file: string; holds: Three; digest: string }[] = [
  { file: `pactlatch-runtime-${PKG_VERSION}-linux-x86_64.tar.zst`, holds: ['The local runtime', 'Локальный runtime', 'Lokālā izpildvide'], digest: 'sha256:3e7a0c5d91b2f4a68c0e2d4f6a8b1c3e5d7f9a0b2c4e6d8f1a3b5c7d9e0f2a4b' },
  { file: `pactlatch-sdk-${PKG_VERSION}-offline.tar.zst`, holds: ['SDKs and contract tests', 'SDK и контрактные тесты', 'SDK un līguma testi'], digest: 'sha256:b41f6e2a7c9d0e3b5a2f8c1d4e6b9a07d3c5f1e82b4a6c9e0f7d1a3b5c8e2f4a' },
  { file: `pactlatch-trust-${PKG_VERSION}.json`, holds: ['Trusted keys and the manifest of the release', 'Доверенные ключи и манифест выпуска', 'Uzticamās atslēgas un laidiena manifests'], digest: 'sha256:7d2c9e4f1a6b3c8d0e5f2a7b9c4d1e6f3a8b5c0d2e7f4a9b6c1d3e8f5a0b7c2d' },
];

// The states that follow an update: the head names the new version. After a move or a pause it names none, because both happen with either version.
const SINCE_UPDATE = ['mapping', 'mapping-not-saved', 'check-updated'];

const build =
  (host: Host): AppBuild =>
  (state, locale, w) => {
    const x = say3(locale);
    const p = proof(locale);
    const L = LOCAL[host.id];
    const ui = HOST_UI[host.id];
    const pkg = pick3(locale, host.pkg);
    const cap = pick3(locale, host.pkgCap);
    const admin = pick3(locale, host.adminRole);
    const approver = pick3(locale, L.approver ?? host.adminRole);
    const reader = pick3(locale, L.reader ?? host.adminRole);
    const url = issuerOf(host);
    const trusted = trustedBy(host);
    const oauth = host.id === 'SHOPIFY';
    const need = L.old ? `${host.platform} ${host.version}` : 'PHP 8.2';
    const found = L.old ? `${host.platform} ${L.old}` : 'PHP 7.4';
    const t = {
      nothing: x('Nothing', 'Ничего', 'Nekas'),
      none: x('None', 'Нет', 'Nav'),
      test: x('Test', 'Тест', 'Tests'),
      live: x('Live', 'Рабочая среда', 'Darba vide'),
      env: x('Environment', 'Среда', 'Vide'),
      issuer: x('Issuer', 'Эмитент', 'Emitents'),
      trusted: x('Trusted issuers', 'Доверенные эмитенты', 'Uzticamie emitenti'),
      missing: x('Missing field', 'Недостающее поле', 'Trūkstošais lauks'),
      writes: x('New writes', 'Новые операции записи', 'Jaunas rakstīšanas darbības'),
      blocked: x('Blocked', 'Заблокированы', 'Bloķētas'),
      version: x('Installation version', 'Версия сервера', 'Servera versija'),
      clock: x('Clock difference', 'Расхождение часов', 'Pulksteņu starpība'),
      signin: x("People's sign-in", 'Вход людей', 'Cilvēku pierakstīšanās'),
      unchanged: x('Unchanged', 'Без изменений', 'Bez izmaiņām'),
      changed: x('Changed on this site', 'Изменено на сайте', 'Mainīts šajā vietnē'),
      connected: x('Connected', 'Подключено', 'Savienots'),
      access: x('Access given', 'Выданный доступ', 'Piešķirtā piekļuve'),
      means: x('What it means', 'Что это значит', 'Ko tas nozīmē'),
      fix: x('What to do', 'Что сделать', 'Ko darīt'),
      back: x('Back to setup', 'К настройке', 'Atpakaļ uz iestatīšanu'),
      offline: x('Offline packages', 'Офлайн-пакеты', 'Bezsaistes pakotnes'),
      network: x('Network settings', 'Сетевые настройки', 'Tīkla iestatījumi'),
      root: x('Limited access to the site root', 'Ограниченный доступ к корню сайта', 'Ierobežota piekļuve vietnes saknei'),
      never: x('Never required', 'Никогда не требуется', 'Nekad nav vajadzīgs'),
      again: x('Send again', 'Отправить снова', 'Sūtīt vēlreiz'),
      toSetup: { text: x('Back to setup', 'К настройке', 'Atpakaļ uz iestatīšanu'), kind: 'quiet' as const },
      setUp: x('Set up the connection', 'Настроить подключение', 'Izveidot savienojumu'),
    };
    const staff: Cell[] = [{ text: ui.staff, code: true }, admin];
    const under = UNDER[host.id];
    const traced: [string, Cell] = [x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'), { text: trace(w.pair), code: true }];
    // A form that got no answer: what was typed stays, and whether it arrived is not known.
    const none = noAnswer(locale);
    const unsent: Block[] = [{ kind: 'notice', alert: true, title: none.title, text: none.text }, { kind: 'facts', rows: [traced] }];
    const waiting: Cell = { text: x('Waiting', 'Ожидается', 'Gaida'), tone: 'open' };
    const unchecked: Cell = { text: x('Not checked yet', 'Ещё не проверялось', 'Vēl nav pārbaudīts'), tone: 'open' };
    const quiet = (to: string, text: string): Link => ({ text, href: w.state(to), kind: 'quiet' });
    const steps = (n: number): Block => ({
      kind: 'steps',
      label: x('Steps of the setup', 'Шаги настройки', 'Iestatīšanas soļi'),
      items: [x('Install', 'Установка', 'Instalēšana'), x('Connect', 'Подключение', 'Savienojums'), x('Permissions', 'Права', 'Tiesības'), x('Check', 'Проверка', 'Pārbaude'), x('First test', 'Первый тест', 'Pirmais tests')],
      at: n,
    });
    const rootLink = x('Limited root access', 'Доступ к корню ограничен', 'Ierobežota saknes piekļuve');
    // What only this host has, reached from the first page of its setup.
    const also: Partial<Record<HostId, Link[]>> = {
      WP: [quiet('network', x('Network and sites', 'Сеть и сайты', 'Tīkls un vietnes'))],
      WOO: [quiet('storage', x('Order storage', 'Хранение заказов', 'Pasūtījumu glabāšana'))],
      WHMCS: [quiet('contract-only', p.labels.level)],
      SHOPIFY: [quiet('oauth', x('Requested access', 'Запрошенный доступ', 'Pieprasītā piekļuve'))],
      CMS: [quiet('generator', x('Connector generator', 'Генератор коннектора', 'Savienotāja ģenerators')), quiet('root-limited', rootLink)],
      PRIVATE: [quiet('no-ingress', t.network), quiet('offline-packages', t.offline), quiet('root-limited', rootLink)],
    };
    const connectTitle = x(`Connect ${host.platform}`, `Подключение ${host.platform}`, `${host.platform} pievienošana`);
    // The connection: the address, the issuer, the environment, and the secret by its name only.
    const fields = (bad: boolean): Field[] => [
      {
        name: 'url',
        label: x('Address of your PactLatch installation', 'Адрес вашего сервера PactLatch', 'Jūsu PactLatch servera adrese'),
        value: bad ? url.replace('https://', 'http://') : url,
        code: true,
        required: true,
        hint: x('The installation you run or chose yourself. Nothing is registered anywhere else.', 'Сервер, который вы держите или выбрали сами. Больше нигде ничего не регистрируется.', 'Serveris, ko uzturat vai izvēlējāties pats. Nekur citur nekas netiek reģistrēts.'),
        ...(bad ? { error: x('This address does not start with https://. Nothing was saved and nothing was sent.', 'Этот адрес начинается не с https://. Ничего не сохранено и никуда не отправлено.', 'Šī adrese nesākas ar https://. Nekas nav saglabāts, un nekas nav nosūtīts.') } : {}),
      },
      {
        name: 'issuers',
        label: t.trusted,
        value: trusted.join('\n'),
        area: true,
        required: true,
        hint: x('One on a line. A passport is accepted only when one of these issuers signed it.', 'По одному в строке. Паспорт принимается, только если его подписал один из них.', 'Pa vienam rindā. Pase tiek pieņemta tikai tad, ja to parakstījis kāds no tiem.'),
      },
      {
        name: 'env',
        label: t.env,
        value: t.test,
        readonly: true,
        hint: x(
          'A new connection always starts in Test: nothing real is created. Live is switched on later, on its own page, after a test operation was verified.',
          'Новое подключение всегда начинается в тестовой среде: ничего настоящего не создаётся. Рабочая среда включается позже, на отдельной странице, после проверенной тестовой операции.',
          'Jauns savienojums vienmēr sākas testa vidē: nekas īsts netiek izveidots. Darba vidi ieslēdz vēlāk, atsevišķā lapā, pēc pārbaudītas testa darbības.',
        ),
      },
      oauth
        ? {
            name: 'secret',
            label: x('Access to the store', 'Доступ к магазину', 'Piekļuve veikalam'),
            value: x(`Granted through ${host.platform} OAuth`, `Выдан через OAuth ${host.platform}`, `Piešķirta ar ${host.platform} OAuth`),
            readonly: true,
            hint: x(
              `No secret is typed. ${host.platform} issued the access when you approved the install, and you can revoke it there.`,
              `Секрет не вводится. ${host.platform} выдал доступ, когда вы одобрили установку, и там же его можно отозвать.`,
              `Noslēpums netiek ievadīts. ${host.platform} piešķīra piekļuvi, kad apstiprinājāt instalēšanu, un turpat to var atsaukt.`,
            ),
          }
        : {
            name: 'secret',
            label: x('Secret, by reference', 'Секрет, по ссылке', 'Noslēpums, ar atsauci'),
            value: L.secret,
            code: true,
            required: true,
            hint: x(
              `${pick3(locale, L.place)}. Type its name only: the value is never typed, shown or stored on this page.`,
              `${pick3(locale, L.place)}. Введите только имя: значение на этой странице не вводится, не показывается и не хранится.`,
              `${pick3(locale, L.place)}. Ievadiet tikai nosaukumu: vērtība šajā lapā netiek ne ievadīta, ne rādīta, ne glabāta.`,
            ),
          },
    ];
    // The field the update asks for, chosen from the times this host stores with an object.
    const readBack: Field = {
      name: 'observed_at',
      label: x('Time of the reading back', 'Время перечитывания', 'Nolasīšanas laiks'),
      value: 'read',
      options: [
        ['read', x('Time PactLatch read it', 'Время чтения PactLatch', 'PactLatch nolasīšanas laiks')],
        ['changed', x('Time of the last change', 'Время последнего изменения', 'Pēdējo izmaiņu laiks')],
      ],
      required: true,
      hint: x('It says when the stored object was read, not when it was changed.', 'Говорит, когда сохранённый объект прочитан, а не когда изменён.', 'Norāda, kad saglabātais objekts nolasīts, nevis kad mainīts.'),
    };
    const rechecked = (o: { lead: string; rows: [string, Cell | Cell[]][] }): AppSpec => ({
      title: x(`Connection checked again: ${host.platform}`, `Подключение проверено снова: ${host.platform}`, `Savienojums pārbaudīts vēlreiz: ${host.platform}`),
      lead: o.lead,
      marks: [
        [t.clock, { text: x('2 seconds', '2 секунды', '2 sekundes'), tone: 'held', note: x('limit 60 seconds', 'предел 60 секунд', 'robeža 60 sekundes') }],
        [t.issuer, { text: x('Matches', 'Совпадает', 'Sakrīt'), tone: 'held' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...o.rows,
            [x('PactLatch installation', 'Сервер PactLatch', 'PactLatch serveris'), { text: url, code: true }],
            [x('Checked', 'Проверено', 'Pārbaudīts'), state === 'check-enabled' ? when(locale).now.replace('14:10', '14:25') : when(locale).now],
          ],
        },
      ],
      acts: { agents: x('Open the agents', 'Открыть агентов', 'Atvērt aģentus') },
    });
    const connectLead = (second: string) => `${x(`Tell ${host.site} which PactLatch installation to trust.`, `Укажите, какому серверу PactLatch доверяет ${host.site}.`, `Norādiet, kuram PactLatch serverim uzticas ${host.site}.`)} ${second}`;
    const roles = Array.from(new Set([admin, approver, reader])).map((role): [string, string] => [role, role]);

    const common: Record<string, () => AppSpec> = {
      installed: () => ({
        title: x(`Installed on ${host.platform}`, `Установлено на ${host.platform}`, `Instalēts: ${host.platform}`),
        lead: x(
          `PactLatch ${PKG_VERSION} runs on ${host.site} as a ${host.platform} ${pkg}. It is not connected to anything yet.`,
          `PactLatch ${PKG_VERSION} работает на ${host.site} как ${pkg} ${host.platform}. Он пока ни к чему не подключён.`,
          `PactLatch ${PKG_VERSION} darbojas vietnē ${host.site} kā ${host.platform} ${pkg}. Tas vēl nekam nav pievienots.`,
        ),
        top: [steps(0)],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [p.labels.platform, `${host.platform} ${host.version}`],
              [x('Connection', 'Подключение', 'Savienojums'), { text: x('None yet', 'Пока нет', 'Vēl nav'), tone: 'open' }],
              [x('Still missing', 'Ещё не хватает', 'Vēl trūkst'), x('The address of your PactLatch installation, roles, a connection check', 'Адреса вашего сервера PactLatch, ролей, проверки связи', 'Jūsu PactLatch servera adreses, lomu, savienojuma pārbaudes')],
              [x('Registered outside this site', 'Зарегистрировано вне сайта', 'Reģistrēts ārpus vietnes'), t.nothing],
              [t.signin, t.unchanged],
              [x('Agents', 'Агенты', 'Aģenti'), x('None can sign in until the check passes', 'Не могут войти, пока не пройдёт проверка', 'Nevar pierakstīties, līdz pārbaude ir izturēta')],
            ],
          },
        ],
        acts: { connect: t.setUp, place: x('See where it sits', 'Где это находится', 'Skatīt, kur tas atrodas') },
        extra: also[host.id] ?? [],
      }),
      // The host's own list of packages, in its own columns and with its own row actions: the one page of this admin that is not PactLatch's.
      'in-admin': () => {
        const { page, head, ops, under, byName, mid } = ui.list;
        const p3 = (three: Three) => pick3(locale, three);
        const open = w.state('connect');
        // Only the package's own row stands inside the box that marks PactLatch: the other packages of the list are the host's.
        const row = (name: string, version: string, about: string) => {
          const link = (text: string): Cell => ({ text, href: open });
          const all: Cell[] = byName ? ops.map(p3) : [link(p3(ops[0])), ...ops.slice(1).map(p3)];
          return { cells: under ? [[name, ...all], about, version] : [byName ? link(name) : name, mid ? p3(mid) : version, all] };
        };
        return {
          title: x(`PactLatch in the admin of ${host.platform}`, `PactLatch в панели управления ${host.platform}`, `PactLatch ${host.platform} administrācijā`),
          lead: x(`${p3(page)}: the ${pkg} is listed there. Only its own row is shown here.`, `${p3(page)}: ${pkg} есть в этом списке. Здесь показана только его строка.`, `${p3(page)}: PactLatch ir šajā sarakstā. Šeit redzama tikai tā rinda.`),
          blocks: [
            { kind: 'notice', text: x(`PactLatch ${PKG_VERSION} is installed. Set up the connection to use it.`, `PactLatch ${PKG_VERSION} установлен. Чтобы им пользоваться, настройте подключение.`, `PactLatch ${PKG_VERSION} ir instalēts. Lai to lietotu, izveidojiet savienojumu.`) },
            {
              kind: 'table',
              caption: x(`${p3(page)}: the row of PactLatch`, `${p3(page)}: строка PactLatch`, `${p3(page)}: PactLatch rinda`),
              head: head.map(p3),
              rows: [
                row('PactLatch', PKG_VERSION, x('Admits agents as local members of their own', 'Допускает агентов как отдельных местных участников', 'Pielaiž aģentus kā atsevišķus vietējos dalībniekus')),
              ],
            },
            {
              kind: 'facts',
              rows: [
                [x('In the menu', 'В меню', 'Izvēlnē'), p3(host.where)],
                [x('Address of the page', 'Адрес страницы', 'Lapas adrese'), { text: host.address, code: true }],
                [x('Settings are kept in', 'Настройки хранятся в', 'Iestatījumi glabājas'), p3(ui.keeps)],
              ],
            },
          ],
          acts: { connect: t.setUp, back: t.toSetup },
        };
      },
      'requirements-failed': () => ({
        title: x(`${host.platform}: requirement not met`, `${host.platform}: требование не выполнено`, `${host.platform}: prasība nav izpildīta`),
        lead: x(
          `PactLatch needs ${need} or newer, and ${host.site} runs ${found}. Nothing was activated.`,
          `PactLatch требует ${need} или новее, а на ${host.site} работает ${found}. Ничего не включено.`,
          `PactLatch vajag ${need} vai jaunāku versiju, bet vietnē ${host.site} darbojas ${found}. Nekas nav aktivizēts.`,
        ),
        top: [steps(0)],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Required', 'Требуется', 'Nepieciešams'), x(`${need} or newer`, `${need} или новее`, `${need} vai jaunāka versija`)],
              [x('Found', 'Найдено', 'Atrasts'), { text: found, tone: 'alert' }],
              [x('Activated', 'Включено', 'Aktivizēts'), t.nothing],
              [t.changed, t.nothing],
              [t.signin, t.unchanged],
              [t.fix, x(`Move ${host.site} to ${need} or newer, then check again`, `Переведите ${host.site} на ${need} или новее и проверьте снова`, `Pārejiet vietnē ${host.site} uz ${need} vai jaunāku versiju un pārbaudiet vēlreiz`)],
            ],
          },
        ],
        acts: { recheck: x('Check again', 'Проверить снова', 'Pārbaudīt vēlreiz') },
      }),
      connect: () => ({
        title: connectTitle,
        lead: connectLead(
          oauth
            ? x(`Access to the store came through ${host.platform} OAuth, so no secret is typed.`, `Доступ к магазину выдан через OAuth ${host.platform}, поэтому секрет не вводится.`, `Piekļuve veikalam piešķirta ar ${host.platform} OAuth, tāpēc noslēpums netiek ievadīts.`)
            : x('The secret is given by its name and never by its value.', 'Секрет указывается по имени и никогда по значению.', 'Noslēpums tiek norādīts ar nosaukumu un nekad ar vērtību.'),
        ),
        top: [steps(1)],
        blocks: [
          {
            kind: 'form',
            action: w.to('save'),
            submit: x('Save and continue', 'Сохранить и продолжить', 'Saglabāt un turpināt'),
            fields: fields(false),
            note: x(
              'Only these values are saved, and only on this site. No agent can sign in until the connection check passes.',
              'Сохраняются только эти значения и только на этом сайте. Агенты не смогут войти, пока не пройдёт проверка связи.',
              'Tiek saglabātas tikai šīs vērtības un tikai šajā vietnē. Aģenti nevar pierakstīties, līdz savienojuma pārbaude ir izturēta.',
            ),
          },
        ],
        events: {
          rejected: x('The address is refused', 'Адрес не принят', 'Adrese nav pieņemta'),
          'not-sent': x('The form could not be sent', 'Форму не удалось отправить', 'Veidlapu neizdevās nosūtīt'),
        },
      }),
      invalid: () => ({
        title: connectTitle,
        lead: x('One field needs a correction. Nothing was saved.', 'Одно поле нужно исправить. Ничего не сохранено.', 'Viens lauks jāizlabo. Nekas nav saglabāts.'),
        top: [steps(1)],
        blocks: [{ kind: 'form', action: w.to('fix'), submit: x('Correct the address', 'Исправить адрес', 'Labot adresi'), fields: fields(true) }],
      }),
      'not-sent': () => ({
        title: connectTitle,
        lead: x('Whether the connection was saved is not known yet.', 'Сохранено ли подключение, пока неизвестно.', 'Vai savienojums ir saglabāts, vēl nav zināms.'),
        top: [steps(1), ...unsent],
        blocks: [{ kind: 'form', action: w.to('save'), submit: t.again, fields: fields(false) }],
      }),
      'test-mode': () => ({
        title: x(`Test mode: ${host.site}`, `Тестовый режим: ${host.site}`, `Testa režīms: ${host.site}`),
        lead: x(
          `${host.site} is connected in the Test environment. Every PactLatch screen here says so in words, beside the name of the site.`,
          `${host.site} подключён в тестовой среде. Каждый экран PactLatch здесь говорит об этом словами, рядом с названием сайта.`,
          `${host.site} ir savienots testa vidē. Katrs PactLatch ekrāns šeit to pasaka vārdiem, blakus vietnes nosaukumam.`,
        ),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [t.env, { text: t.test, tone: 'lit' }],
              [x('Named on', 'Где названа', 'Kur nosaukta'), x('Every page of PactLatch here, beside the name of the site', 'На каждой странице PactLatch здесь, рядом с названием сайта', 'Katrā PactLatch lapā šeit, blakus vietnes nosaukumam')],
              [x('Real objects', 'Настоящие объекты', 'Īsti objekti'), x('None is created, charged or published', 'Не создаются, не оплачиваются и не публикуются', 'Netiek ne veidoti, ne apmaksāti, ne publicēti')],
              [x('Receipts', 'Квитанции', 'Kvītis'), x('Marked as test: no proof of a real operation', 'С пометкой «тест»: не доказывают настоящую операцию', 'Ar atzīmi «tests»: nepierāda īstu darbību')],
              [x('Switch to Live', 'Переход в рабочую среду', 'Pāreja uz darba vidi'), x(`Only from this page, by the role ${admin}, and asked once more before it happens`, `Только с этой страницы, ролью «${admin}», с повторным вопросом перед переходом`, `Tikai no šīs lapas, ar lomu «${admin}», un pirms tam tiek pārjautāts`)],
            ],
          },
        ],
        acts: { 'go-live': { text: x('Switch to Live', 'Перейти в рабочую среду', 'Pāriet uz darba vidi'), kind: 'quiet' } },
        extra: [quiet('connect', x('Open the connection', 'Открыть подключение', 'Atvērt savienojumu'))],
      }),
      'live-confirm': () => ({
        title: x(`Switch ${host.site} to Live`, `Перевод ${host.site} в рабочую среду`, `${host.site} pāreja uz darba vidi`),
        lead: x(
          `${host.site} is connected in Test, and its test operation was verified. From Live on, what agents do here is real.`,
          `${host.site} подключён в тестовой среде, его тестовая операция проверена. В рабочей среде действия агентов здесь настоящие.`,
          `${host.site} ir savienots testa vidē, un tā testa darbība ir pārbaudīta. Darba vidē aģentu darbības šeit ir īstas.`,
        ),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [t.env, { text: t.test, tone: 'lit' }],
              [x('Test operation', 'Тестовая операция', 'Testa darbība'), [pick3(locale, testObject(host)), { text: x('Verified', 'Проверено', 'Pārbaudīts'), tone: 'held' }]],
              [x('Asked by', 'Запросил', 'Pieprasīja'), staff],
            ],
          },
        ],
        dialog: {
          title: x(`Switch ${host.site} to Live?`, `Перевести ${host.site} в рабочую среду?`, `Pārslēgt ${host.site} uz darba vidi?`),
          text: x('From this moment operations here are real.', 'С этого момента операции здесь настоящие.', 'No šī brīža darbības šeit ir īstas.'),
          ends: [
            [x('What agents do here', 'Действия агентов здесь', 'Aģentu darbības šeit'), x('Real, once a person approved them', 'Настоящие, после одобрения человеком', 'Īstas, kad cilvēks tās apstiprinājis')],
            [x('Test receipts', 'Тестовые квитанции', 'Testa kvītis'), x('Stay marked as test', 'Остаются с пометкой «тест»', 'Paliek ar atzīmi «tests»')],
            [x('Local members and their rights', 'Локальные участники и их права', 'Lokālie dalībnieki un to tiesības'), t.unchanged],
            [x('The way back to Test', 'Возврат в тестовую среду', 'Atgriešanās testa vidē'), x('Open to the same role at any time', 'Доступен той же роли в любой момент', 'Pieejama tai pašai lomai jebkurā brīdī')],
          ],
        },
        acts: {
          'enable-live': { text: x('Switch to Live', 'Перейти в рабочую среду', 'Pāriet uz darba vidi'), kind: 'primary' },
          stay: { text: x('Stay in Test', 'Остаться в тестовой среде', 'Palikt testa vidē'), kind: 'quiet', focus: true },
        },
      }),
      live: () => ({
        title: x(`Live: ${host.site}`, `Рабочая среда: ${host.site}`, `Darba vide: ${host.site}`),
        lead: x(
          `${host.site} now works in the Live environment. An operation an agent prepares here is real once a person approves it.`,
          `${host.site} теперь работает в рабочей среде. Операция, которую агент готовит здесь, становится настоящей после одобрения человеком.`,
          `${host.site} tagad darbojas darba vidē. Darbība, ko aģents šeit sagatavo, ir īsta, kad cilvēks to apstiprina.`,
        ),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [t.env, { text: t.live, tone: 'held' }],
              [x('Switched', 'Переключено', 'Pārslēgts'), x('29 Dec 2026, 14:30 EET', '29 декабря 2026, 14:30 EET', '2026. gada 29. decembrī, 14:30 EET')],
              [x('Switched by', 'Переключил', 'Pārslēdza'), staff],
              [x('Test receipts', 'Тестовые квитанции', 'Testa kvītis'), x('Kept, and still marked as test', 'Сохранены и по-прежнему с пометкой «тест»', 'Saglabātas un joprojām ar atzīmi «tests»')],
              [x('Local members and their rights', 'Локальные участники и их права', 'Lokālie dalībnieki un to tiesības'), t.unchanged],
              [x('Recorded in', 'Записано в', 'Ierakstīts'), pick3(locale, ui.log)],
            ],
          },
        ],
        acts: { agents: x('Open the agents', 'Открыть агентов', 'Atvērt aģentus'), test: { text: x('Return to Test', 'Вернуться в тестовую среду', 'Atgriezties testa vidē'), kind: 'quiet' } },
      }),
      permissions: () => ({
        title: x(`${host.platform}: roles and rights`, `${host.platform}: роли и права`, `${host.platform}: lomas un tiesības`),
        lead: x(
          `Choose which ${host.platform} role holds each of the three rights. Nobody gains a new role, and ordinary sign-in stays as it is.`,
          `Выберите, какая роль ${host.platform} получает каждое из трёх прав. Новых ролей никто не получает, обычный вход людей не меняется.`,
          `Izvēlieties, kurai ${host.platform} lomai pieder katra no trim tiesībām. Neviens neiegūst jaunu lomu, un parastā pierakstīšanās nemainās.`,
        ),
        top: [steps(2)],
        blocks: [
          {
            kind: 'form',
            action: w.to('save'),
            submit: x('Save and check', 'Сохранить и проверить', 'Saglabāt un pārbaudīt'),
            fields: [
              {
                name: 'approve',
                label: x('May approve', 'Может одобрять', 'Drīkst apstiprināt'),
                value: approver,
                options: roles,
                hint: x("Decides for this site: agent registrations and the site's own approvals.", 'Решает за сайт: регистрации агентов и одобрения со стороны сайта.', 'Lemj vietnes vārdā: aģentu reģistrācijas un vietnes puses apstiprinājumi.'),
              },
              {
                name: 'configure',
                label: x('May configure', 'Может настраивать', 'Drīkst iestatīt'),
                value: admin,
                options: roles,
                hint: x('Opens this setup and changes the connection.', 'Открывает эту настройку и меняет подключение.', 'Atver šo iestatīšanu un maina savienojumu.'),
              },
              {
                name: 'journal',
                label: x('May read the journal', 'Может читать журнал', 'Drīkst lasīt žurnālu'),
                value: reader,
                options: roles,
                hint: x('Reads operations, checks and deliveries. Changes nothing.', 'Читает операции, проверки и доставки. Ничего не меняет.', 'Lasa darbības, pārbaudes un piegādes. Neko nemaina.'),
              },
              {
                name: 'agent',
                label: x('Local role of an agent', 'Местная роль агента', 'Aģenta vietējā loma'),
                value: pick3(locale, host.agentRole),
                readonly: true,
                hint: x(
                  `Every agent that registers here gets this ${host.platform} role and no other. A wider role is always a separate decision.`,
                  `Каждый агент, который регистрируется здесь, получает эту роль ${host.platform} и никакую другую. Более широкая роль всегда требует отдельного решения.`,
                  `Katrs aģents, kas šeit reģistrējas, saņem šo ${host.platform} lomu un nevienu citu. Plašāka loma vienmēr ir atsevišķs lēmums.`,
                ),
              },
            ],
            note: x(
              'The check that follows only reads from your PactLatch installation. It changes nothing on this site.',
              'Проверка, которая последует, только читает с вашего сервера PactLatch. На этом сайте она ничего не меняет.',
              'Sekojošā pārbaude tikai lasa no jūsu PactLatch servera. Šajā vietnē tā neko nemaina.',
            ),
          },
        ],
        events: { 'not-saved': x('The roles could not be sent', 'Роли не удалось отправить', 'Lomas neizdevās nosūtīt') },
      }),
      'permissions-not-saved': () => ({
        title: x(`${host.platform}: roles and rights`, `${host.platform}: роли и права`, `${host.platform}: lomas un tiesības`),
        lead: x('Whether the roles were saved is not known yet.', 'Сохранены ли роли, пока неизвестно.', 'Vai lomas ir saglabātas, vēl nav zināms.'),
        top: [steps(2), ...unsent],
        blocks: [
          {
            kind: 'form',
            action: w.to('save'),
            submit: t.again,
            fields: [
              { name: 'approve', label: x('May approve', 'Может одобрять', 'Drīkst apstiprināt'), value: approver, options: roles },
              { name: 'configure', label: x('May configure', 'Может настраивать', 'Drīkst iestatīt'), value: admin, options: roles },
              { name: 'journal', label: x('May read the journal', 'Может читать журнал', 'Drīkst lasīt žurnālu'), value: reader, options: roles },
            ],
          },
        ],
      }),
      forbidden: () => ({
        title: x(`No setup access: ${host.platform}`, `Нет доступа к настройке: ${host.platform}`, `Nav piekļuves iestatīšanai: ${host.platform}`),
        lead: x(
          `Your ${host.platform} role cannot configure the ${pkg}. Nothing was changed.`,
          `Ваша роль в ${host.platform} не позволяет настраивать ${pkg}. Ничего не изменено.`,
          `Jūsu ${host.platform} loma neļauj iestatīt PactLatch. Nekas nav mainīts.`,
        ),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Role that can configure', 'Роль с правом настройки', 'Loma ar iestatīšanas tiesībām'), admin],
              [x('Settings of the connection', 'Настройки подключения', 'Savienojuma iestatījumi'), { text: x('Not shown', 'Не показаны', 'Netiek rādīti'), withheld: true }],
              [x('Your own account', 'Ваша учётная запись', 'Jūsu konts'), t.unchanged],
              [t.fix, x(`Ask somebody with the role ${admin} at ${host.site}`, `Обратитесь к тому, у кого на ${host.site} есть роль «${admin}»`, `Vērsieties pie kāda, kam vietnē ${host.site} ir loma «${admin}»`)],
            ],
          },
        ],
        acts: { back: { text: x('Back to the site', 'Вернуться на сайт', 'Atpakaļ uz vietni'), kind: 'quiet' } },
      }),
      checking: () => ({
        title: x(`Checking the ${host.platform} connection`, `Проверка подключения ${host.platform}`, `${host.platform} savienojuma pārbaude`),
        lead: x(
          'Three facts are being read from your PactLatch installation: its version, its clock and its issuer. Nothing is written on either side.',
          'С вашего сервера PactLatch читаются три факта: версия, время и эмитент. Ни на одной стороне ничего не записывается.',
          'No jūsu PactLatch servera tiek nolasīti trīs fakti: versija, pulkstenis un emitents. Nevienā pusē nekas netiek rakstīts.',
        ),
        top: [steps(3)],
        blocks: [
          { kind: 'facts', rows: [[t.version, waiting], [t.clock, waiting], [t.issuer, waiting]] },
          { kind: 'busy', text: x(`Waiting for ${url}.`, `Ждём ответа от ${url}.`, `Gaida atbildi no ${url}.`), rows: 1 },
        ],
        events: {
          ok: x('All three facts hold', 'Все три факта подтверждены', 'Visi trīs fakti apstiprināti'),
          failed: x('The installation did not answer', 'Сервер не ответил', 'Serveris neatbildēja'),
        },
      }),
      'check-ok': () => ({
        title: x(`Connection verified: ${host.platform}`, `Подключение проверено: ${host.platform}`, `Savienojums pārbaudīts: ${host.platform}`),
        lead: x(
          'Three facts were read from your PactLatch installation, and each holds on its own. One test operation is the next step.',
          'С вашего сервера PactLatch прочитаны три факта, каждый подтверждён отдельно. Следующий шаг: одна тестовая операция.',
          'No jūsu PactLatch servera nolasīti trīs fakti, un katrs apstiprināts atsevišķi. Nākamais solis ir viena testa darbība.',
        ),
        marks: [
          [t.version, { text: PKG_VERSION, tone: 'held', note: x('supported', 'поддерживается', 'tiek atbalstīta') }],
          [t.clock, { text: x('2 seconds', '2 секунды', '2 sekundes'), tone: 'held', note: x('limit 60 seconds', 'предел 60 секунд', 'robeža 60 sekundes') }],
          [t.issuer, { text: x('Matches', 'Совпадает', 'Sakrīt'), tone: 'held' }],
        ],
        top: [steps(4)],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('PactLatch installation', 'Сервер PactLatch', 'PactLatch serveris'), { text: url, code: true }],
              [t.trusted, trusted.map((each): Cell => ({ text: each, code: true }))],
              [x('Checked', 'Проверено', 'Pārbaudīts'), december(locale, 29, host.id === 'WP' ? '13:18' : '13:58')],
              [t.env, t.test],
              [t.changed, t.nothing],
              [x('Object of the test operation', 'Объект тестовой операции', 'Testa darbības objekts'), pick3(locale, askedObject(host))],
            ],
          },
          {
            kind: 'text',
            text: x(
              'The test operation only prepares a draft. Nothing takes effect until a person approves it.',
              'Тестовая операция только готовит черновик. Ничего не вступает в силу, пока человек не одобрит.',
              'Testa darbība tikai sagatavo melnrakstu. Nekas nestājas spēkā, līdz cilvēks to apstiprina.',
            ),
          },
        ],
        acts: { test: x('Run a test operation', 'Начать тестовую операцию', 'Sākt testa darbību') },
      }),
      // The way out of a stop of writes: the one field version 2.2.0 needs, and where this host keeps it.
      mapping: () => ({
        title: x('Map the missing field', 'Сопоставьте недостающее поле', 'Sasaistiet trūkstošo lauku'),
        lead: x(
          `Version ${PKG_NEXT} needs one more field. New writes stay blocked until it is mapped and checked.`,
          `Версии ${PKG_NEXT} нужно ещё одно поле. Новые операции записи заблокированы, пока оно не сопоставлено и не проверено.`,
          `Versijai ${PKG_NEXT} vajag vēl vienu lauku. Jaunas rakstīšanas darbības ir bloķētas, līdz tas ir sasaistīts un pārbaudīts.`,
        ),
        blocks: [
          { kind: 'facts', rows: [[t.missing, { text: 'observed_at', code: true }], [t.writes, { text: t.blocked, tone: 'alert' }]] },
          {
            kind: 'form',
            action: w.to('save'),
            submit: x('Save and check', 'Сохранить и проверить', 'Saglabāt un pārbaudīt'),
            fields: [readBack],
            note: x('The check that follows reads one stored object and writes nothing.', 'Проверка после этого читает один сохранённый объект и ничего не записывает.', 'Sekojošā pārbaude nolasa vienu saglabātu objektu un neko neraksta.'),
          },
        ],
        events: { 'not-saved': x('The field could not be sent', 'Поле не удалось отправить', 'Lauku neizdevās nosūtīt') },
      }),
      'mapping-not-saved': () => ({
        title: x('Map the missing field', 'Сопоставьте недостающее поле', 'Sasaistiet trūkstošo lauku'),
        lead: x('Whether the field was saved is not known yet. New writes were blocked when last read, 14:10 EET.', 'Сохранено ли поле, пока неизвестно. По последним данным, 14:10 EET, новые операции записи заблокированы.', 'Vai lauks ir saglabāts, vēl nav zināms. Pēc pēdējiem datiem, 14:10 EET, jaunas rakstīšanas darbības ir bloķētas.'),
        top: unsent,
        blocks: [{ kind: 'form', action: w.to('save'), submit: t.again, fields: [readBack] }],
      }),
      // The check after a change of the package or of the site: what was changed stands first, and no step of a first setup is named.
      'check-updated': () =>
        rechecked({
          lead: x(`The ${pkg} was updated to ${PKG_NEXT}, and the connection was checked again.`, `Обновлено до версии ${PKG_NEXT}, подключение проверено снова.`, `Atjaunināts uz versiju ${PKG_NEXT}, un savienojums pārbaudīts vēlreiz.`),
          rows: [
            [x('Installed version', 'Установленная версия', 'Instalētā versija'), PKG_NEXT],
            [x('Mapping of the fields', 'Сопоставление полей', 'Lauku sasaiste'), { text: x('Complete', 'Полное', 'Pilnīga'), tone: 'held' }],
            [t.writes, x('Accepted', 'Принимаются', 'Tiek pieņemtas')],
          ],
        }),
      'check-moved': () =>
        rechecked({
          lead: x(`${host.site} answers at its new address, and the connection was checked there.`, `${host.site} отвечает по новому адресу, подключение проверено там.`, `${host.site} atbild jaunajā adresē, un savienojums ir pārbaudīts tajā.`),
          rows: [
            [x('Address of this site', 'Адрес этого сайта', 'Šīs vietnes adrese'), { text: NEW_DOMAIN[host.id], code: true }],
            [x('Published metadata', 'Опубликованные метаданные', 'Publicētie metadati'), { text: x('Match the new address', 'Совпадают с новым адресом', 'Sakrīt ar jauno adresi'), tone: 'held' }],
            [x('Earlier address', 'Прежний адрес', 'Iepriekšējā adrese'), [{ text: host.domain, code: true }, x('No longer answers agents', 'Агентам больше не отвечает', 'Aģentiem vairs neatbild')]],
          ],
        }),
      'check-enabled': () =>
        rechecked({
          lead: x('PactLatch is on again. The connection was checked before any agent was admitted.', 'PactLatch снова включён. Подключение проверено до того, как агенты были допущены.', 'PactLatch atkal ir ieslēgts. Savienojums pārbaudīts, pirms aģenti tika pielaisti.'),
          rows: [
            [x("Agents' sign-in", 'Вход агентов', 'Aģentu pierakstīšanās'), { text: x('Open again', 'Снова открыт', 'Atkal atvērta'), tone: 'lit' }],
            [x('Local members and their rights', 'Локальные участники и их права', 'Lokālie dalībnieki un to tiesības'), x('In force again, unchanged', 'Снова действуют, без изменений', 'Atkal spēkā, bez izmaiņām')],
            [pick3(locale, askedObject(host)), x('Still waits for a decision', 'Всё ещё ждёт решения', 'Joprojām gaida lēmumu')],
          ],
        }),
      'check-failed': () => ({
        title: x(`Check failed: ${host.platform}`, `Проверка не прошла: ${host.platform}`, `Pārbaude neizdevās: ${host.platform}`),
        lead: x(
          `${host.site} could not verify its PactLatch installation. Nothing was switched on, and no agent can sign in.`,
          `${host.site}: проверить сервер PactLatch не удалось. Ничего не включено, агенты войти не могут.`,
          `${host.site}: PactLatch serveri pārbaudīt neizdevās. Nekas nav ieslēgts, un aģenti nevar pierakstīties.`,
        ),
        top: [steps(3)],
        blocks: [
          {
            kind: 'parts',
            items: [
              {
                title: x('The installation did not answer', 'Сервер не ответил', 'Serveris neatbildēja'),
                status: { text: x('The cause now', 'Причина сейчас', 'Iemesls šobrīd'), tone: 'alert' },
                rows: [
                  [x('Seen', 'Что видно', 'Kas redzams'), x(`No answer from ${url} in 10 seconds`, `Нет ответа от ${url} за 10 секунд`, `Nav atbildes no ${url} 10 sekunžu laikā`)],
                  [
                    t.fix,
                    x(
                      `Check that the server of ${host.site} may send outgoing requests to this address, then check again`,
                      `Убедитесь, что серверу ${host.site} разрешены исходящие запросы на этот адрес, и проверьте снова`,
                      `Pārliecinieties, ka ${host.site} serveris drīkst sūtīt izejošus pieprasījumus uz šo adresi, un pārbaudiet vēlreiz`,
                    ),
                  ],
                  ...(host.id === 'PRIVATE' ? ([[x('Proxy it went through', 'Через какой прокси', 'Caur kuru starpniekserveri'), { text: PROXY, code: true }], [x('Trusted roots', 'Доверенные корни', 'Uzticamās saknes'), { text: ROOTS, code: true }]] as [string, Cell][]) : []),
                  traced,
                ],
              },
              {
                title: x('The installation refused the request', 'Сервер отклонил запрос', 'Serveris noraidīja pieprasījumu'),
                status: unchecked,
                rows: oauth
                  ? [
                      [t.means, x('The installation answered and did not accept this store', 'Сервер ответил, но не принял этот магазин', 'Serveris atbildēja, bet nepieņēma šo veikalu')],
                      [t.fix, x('Compare the issuers in the Connect step with the one your installation shows', 'Сравните эмитентов на шаге «Подключение» с тем, что показывает ваш сервер', 'Salīdziniet emitentus solī «Savienojums» ar to, ko rāda jūsu serveris')],
                    ]
                  : [
                      [t.means, x(`The secret behind ${L.secret} is not the one the installation expects`, `Секрет под именем ${L.secret} не тот, которого ждёт сервер`, `Noslēpums ar nosaukumu ${L.secret} nav tas, ko serveris gaida`)],
                      [
                        t.fix,
                        x(
                          `Issue a new secret at your installation, put it in the same place, and keep the name ${L.secret} here`,
                          `Выпустите на сервере новый секрет, положите его в то же место и оставьте здесь имя ${L.secret}`,
                          `Izdodiet serverī jaunu noslēpumu, ielieciet to tajā pašā vietā un atstājiet šeit nosaukumu ${L.secret}`,
                        ),
                      ],
                    ],
              },
              {
                title: x('Versions do not match', 'Версии не совпадают', 'Versijas nesakrīt'),
                status: unchecked,
                rows: [
                  [
                    t.means,
                    x(
                      `The installation speaks a protocol version that the ${pkg} ${PKG_VERSION} does not`,
                      `Сервер использует версию протокола, которой нет в PactLatch ${PKG_VERSION} для ${host.platform}`,
                      `Serveris lieto protokola versiju, kuras nav PactLatch ${PKG_VERSION} laidienā platformai ${host.platform}`,
                    ),
                  ],
                  [t.fix, x('Update whichever is older. The check names both versions once the installation answers', 'Обновите то, что старше. Проверка назовёт обе версии, когда сервер ответит', 'Atjauniniet to, kas ir vecāks. Pārbaude nosauks abas versijas, kad serveris atbildēs')],
                ],
              },
            ],
          },
        ],
        acts: { retry: x('Check again', 'Проверить снова', 'Pārbaudīt vēlreiz') },
      }),
    };

    // Two cases of a site that does not own the root of its domain, drawn for the two hosts that meet them: a connector and a local runtime.
    const site = `https://${host.domain}${under?.base ?? ''}`;
    const edge: Record<string, () => AppSpec> = !under
      ? {}
      : {
          'root-limited': () => ({
            title: t.root,
            lead: x(
              `The ${pkg} cannot write to the root of ${host.domain}, and it does not need to. Owning the root of a domain is never required.`,
              `${cap} не может писать в корень ${host.domain}, и ему это не нужно. Владеть корнем домена никогда не требуется.`,
              `${cap} nevar rakstīt ${host.domain} saknē, un tam tas nav vajadzīgs. Domēna saknes īpašumtiesības nekad nav vajadzīgas.`,
            ),
            blocks: [
              {
                kind: 'facts',
                rows: [
                  [x('Access of the package', 'Доступ пакета', 'Pakotnes piekļuve'), x('Its own folder only: the root of the site is closed to it', 'Только своя папка: корень сайта для него закрыт', 'Tikai sava mape: vietnes sakne tai ir slēgta')],
                  [x('Placed at the root of the domain', 'Размещается в корне домена', 'Tiek novietots domēna saknē'), t.nothing],
                  [x('Metadata of this site', 'Метаданные этого сайта', 'Šīs vietnes metadati'), { text: `${site}/pactlatch/metadata.json`, code: true }],
                  [x('How control is shown', 'Чем подтверждается контроль', 'Kā tiek pierādīta kontrole'), host.id === 'PRIVATE'
                      ? x('Your PactLatch installation, inside the same network, reads a signed answer from that address. Nothing answers outside it', 'Ваш сервер PactLatch в той же сети читает подписанный ответ с этого адреса. Извне по нему ничего не отвечает', 'Jūsu PactLatch serveris tajā pašā tīklā nolasa parakstītu atbildi no šīs adreses. Ārpus tīkla tā neatbild')
                      : x('Your PactLatch installation reads a signed answer from that address', 'Ваш сервер PactLatch читает подписанный ответ с этого адреса', 'Jūsu PactLatch serveris nolasa parakstītu atbildi no šīs adreses')],
                  [x('Ownership of the root domain', 'Владение корневым доменом', 'Saknes domēna īpašumtiesības'), t.never],
                  [x('What an agent is given', 'Что получает агент', 'Ko saņem aģents'), x('The full address of the site, never the bare domain', 'Полный адрес сайта, а не один домен', 'Pilna vietnes adrese, nevis tikai domēns')],
                ],
              },
            ],
            acts: { connect: t.setUp, 'base-path': { text: x('See a path address', 'Адрес с путём', 'Skatīt adresi ar ceļu'), kind: 'quiet' }, back: t.toSetup },
          }),
          'base-path': () => ({
            title: x('Trusted address under a path', 'Доверенный адрес с путём', 'Uzticama adrese ar ceļu'),
            lead: x(
              `${host.site} lives under a path of ${host.domain} and not at its root. The trusted address is the whole of it, with the path.`,
              `${host.site} находится по пути внутри ${host.domain}, а не в его корне. Доверенный адрес — весь адрес целиком, вместе с путём.`,
              `${host.site} atrodas ${host.domain} ceļā, nevis tā saknē. Uzticamā adrese ir visa adrese kopā ar ceļu.`,
            ),
            blocks: [
              {
                kind: 'facts',
                rows: [
                  [x('Trusted address', 'Доверенный адрес', 'Uzticamā adrese'), { text: `${site}/`, code: true }],
                  [x('Compared', 'Сравнивается', 'Tiek salīdzināts'), x('Scheme, host and path, exactly', 'Схема, хост и путь, точно', 'Shēma, resursdators un ceļš, precīzi')],
                  [x('Return address', 'Адрес возврата', 'Atgriešanās adrese'), { text: `${site}/pactlatch/return`, code: true }],
                  [
                    x('Another path of the same domain', 'Другой путь того же домена', 'Cits tā paša domēna ceļš'),
                    [{ text: `https://${host.domain}${under.other}/`, code: true }, x('Another site: not trusted by this connection, it needs its own', 'Другой сайт: этому подключению не доверен, ему нужно своё', 'Cita vietne: šim savienojumam nav uzticama, tai vajag savu')],
                  ],
                  [x('Root of the domain', 'Корень домена', 'Domēna sakne'), x('Not used, and owning it is never required', 'Не используется, и владеть им никогда не требуется', 'Netiek izmantota, un tās īpašumtiesības nekad nav vajadzīgas')],
                  [x('If the path changes', 'Если путь изменится', 'Ja ceļš mainās'), x(`It is a move of the site, made on the tab ${cap}`, `Это переезд сайта, он делается на вкладке «${cap}»`, `Tā ir vietnes pārcelšana, ko veic cilnē «${cap}»`)],
                ],
              },
            ],
            acts: { connect: t.setUp, back: t.toSetup },
          }),
        };

    const extra: Partial<Record<HostId, Record<string, () => AppSpec>>> = {
      WP: {
        // Reached from the wizard when the document names an issuer this site does not trust yet.
        issuers: () => ({
          title: x('Trusted issuers', 'Доверенные эмитенты', 'Uzticamie emitenti'),
          lead: x(
            `${host.site} trusts one issuer. Its published document names a second one that is missing here.`,
            `${host.site} доверяет одному эмитенту. В опубликованном документе назван второй, которого здесь нет.`,
            `${host.site} uzticas vienam emitentam. Publicētajā dokumentā nosaukts otrs, kura šeit nav.`,
          ),
          blocks: [
            {
              kind: 'facts',
              rows: [
                [x('Trusted now', 'Доверенный сейчас', 'Uzticams tagad'), [{ text: trusted[0], code: true }, x('Issuer of personal agents', 'Эмитент личных агентов', 'Personīgo aģentu emitents')]],
                [x('Missing', 'Не хватает', 'Trūkst'), { text: url, tone: 'alert' }],
              ],
            },
            {
              kind: 'form',
              action: w.to('save'),
              submit: x('Add and check again', 'Добавить и проверить', 'Pievienot un pārbaudīt'),
              fields: [
                {
                  name: 'issuer',
                  label: x('Issuer to add', 'Добавляемый эмитент', 'Pievienojamais emitents'),
                  value: url,
                  code: true,
                  required: true,
                  hint: x('Taken from the document. A passport this issuer signed is accepted once you add it.', 'Взят из документа. Паспорта, подписанные этим эмитентом, принимаются после добавления.', 'Ņemts no dokumenta. Šī emitenta parakstītās pases tiek pieņemtas pēc pievienošanas.'),
                },
              ],
            },
          ],
          acts: { back: { text: x('Do not add it', 'Не добавлять', 'Nepievienot'), kind: 'quiet' } },
        }),
        network: () => ({
          title: x(`${host.site} network: two sites`, `Сеть ${host.site}: два сайта`, `${host.site} tīkls: divas vietnes`),
          lead: x(
            `The ${pkg} is network-activated: one install serves the whole ${host.platform} network. Each site keeps its own scope, connection and settings.`,
            `${cap} включён для всей сети ${host.platform}: одна установка на все сайты. У каждого сайта своя область действия, своё подключение и свои настройки.`,
            `${cap} ir aktivizēts visam ${host.platform} tīklam: viena instalācija visām vietnēm. Katrai vietnei ir savs tvērums, savs savienojums un savi iestatījumi.`,
          ),
          blocks: [
            {
              kind: 'table',
              caption: x('2 sites', '2 сайта', '2 vietnes'),
              head: [x('Site', 'Сайт', 'Vietne'), x('Address', 'Адрес', 'Adrese'), x('Connection', 'Подключение', 'Savienojums'), x('Agents', 'Агенты', 'Aģenti')],
              rows: [
                { cells: [host.site, { text: host.domain, code: true }, { text: x('Connected', 'Подключён', 'Savienota'), tone: 'lit' }, x('6 local members', '6 местных участников', '6 vietējie dalībnieki')] },
                { cells: [NOTES.name, { text: `${host.domain}${NOTES.path}`, code: true }, { text: x('Not connected', 'Не подключён', 'Nav savienota'), tone: 'open' }, t.none] },
              ],
            },
            {
              kind: 'facts',
              rows: [
                [x('Shared by the network', 'Общее для сети', 'Kopīgs visam tīklam'), x('The files of PactLatch and their version', 'Файлы PactLatch и их версия', 'PactLatch faili un to versija')],
                [x('Separate for each site', 'Отдельно для каждого сайта', 'Katrai vietnei atsevišķi'), x('Connection, roles, local members, journal', 'Подключение, роли, местные участники, журнал', 'Savienojums, lomas, vietējie dalībnieki, žurnāls')],
              ],
            },
          ],
          acts: { site: x(`Open ${host.site}`, `Открыть ${host.site}`, `Atvērt ${host.site}`) },
        }),
        'site-scope': () => ({
          title: x(`Site in scope: ${host.site}`, `Область действия: ${host.site}`, `Darbības tvērums: ${host.site}`),
          lead: x(
            `Everything on these screens belongs to ${host.site} alone, and every screen names it. Data of ${NOTES.name} is never listed here.`,
            `Всё на этих экранах относится только к ${host.site}, и каждый экран его называет. Данные ${NOTES.name} здесь никогда не показываются.`,
            `Viss šajos ekrānos attiecas tikai uz ${host.site}, un katrs ekrāns to nosauc. ${NOTES.name} dati šeit nekad netiek rādīti.`,
          ),
          blocks: [
            {
              kind: 'facts',
              rows: [
                [x('Site in scope', 'Сайт в области действия', 'Vietne tvērumā'), [host.site, { text: host.domain, code: true }]],
                [x('Named on', 'Где назван', 'Kur nosaukta'), x('Every screen, beside the environment', 'На каждом экране, рядом со средой', 'Katrā ekrānā, blakus videi')],
                [x('Listed here', 'Показано здесь', 'Šeit rādīts'), x(`Local members, operations and journal of ${host.site}`, `Местные участники, операции и журнал ${host.site}`, `${host.site} vietējie dalībnieki, darbības un žurnāls`)],
                [x(`Data of ${NOTES.name}`, `Данные ${NOTES.name}`, `${NOTES.name} dati`), { text: x('Never listed here', 'Здесь не показываются', 'Šeit netiek rādīti'), withheld: true }],
                [x('To work with another site', 'Чтобы работать с другим сайтом', 'Lai strādātu ar citu vietni'), x('Open PactLatch from the admin of that site', 'Откройте PactLatch из панели управления того сайта', 'Atveriet PactLatch no tās vietnes administrācijas')],
              ],
            },
          ],
          acts: { network: { text: x('Back to the network', 'К сети', 'Atpakaļ uz tīklu'), kind: 'quiet' } },
        }),
      },
      WOO: {
        storage: () => ({
          title: x(`${host.platform}: order storage`, `${host.platform}: хранение заказов`, `${host.platform}: pasūtījumu glabāšana`),
          lead: x(
            `${host.site} keeps its orders in HPOS. PactLatch reads and writes them only through the order functions of ${host.platform} itself.`,
            `${host.site} хранит заказы в HPOS. PactLatch читает и записывает их только через функции заказов самого ${host.platform}.`,
            `${host.site} glabā pasūtījumus HPOS. PactLatch tos lasa un raksta tikai ar paša ${host.platform} pasūtījumu funkcijām.`,
          ),
          blocks: [
            {
              kind: 'facts',
              rows: [
                [x('Detected storage', 'Обнаруженное хранилище', 'Atrastā glabātuve'), { text: 'HPOS', tone: 'held', note: 'High-Performance Order Storage' }],
                [x('Order tables', 'Таблицы заказов', 'Pasūtījumu tabulas'), x('Never read or written directly', 'Напрямую не читаются и не изменяются', 'Tieši netiek ne lasītas, ne mainītas')],
                [x('Stock', 'Остатки', 'Krājumi'), x(`Reduced by ${host.platform} itself, once for an order`, `Списывает сам ${host.platform}, один раз на заказ`, `Samazina pats ${host.platform}, vienreiz par pasūtījumu`)],
                [x('Detected', 'Определяется', 'Tiek noteikta'), x('Again at every connection check', 'Заново при каждой проверке связи', 'No jauna katrā savienojuma pārbaudē')],
                [x('Covered by the compatibility card', 'Покрыто карточкой совместимости', 'Ietver saderības kartīte'), pick3(locale, host.limit)],
                [x('A shop that keeps orders in posts', 'Магазин, хранящий заказы в записях', 'Veikals, kas glabā pasūtījumus ierakstos'), x('Not covered by the card: it gets its own page and stays in Test', 'Карточкой не покрыт: для него своя страница, и он остаётся в тестовой среде', 'Kartīte to neietver: tam ir sava lapa, un tas paliek testa vidē')],
              ],
            },
            p.demo,
          ],
          acts: { back: t.toSetup },
          extra: [quiet('storage-legacy', x('See storage in posts', 'Хранение в записях', 'Skatīt glabāšanu ierakstos'))],
        }),
        'storage-legacy': () => ({
          title: x(`${host.platform}: orders kept in posts`, `${host.platform}: заказы хранятся в записях`, `${host.platform}: pasūtījumi glabājas ierakstos`),
          lead: x(
            'This shop keeps its orders in the earlier storage. The compatibility card covers HPOS only, so nothing here was proven for this shop.',
            'Этот магазин хранит заказы в прежнем хранилище. Карточка совместимости покрывает только HPOS, поэтому для этого магазина здесь ничего не доказано.',
            'Šis veikals glabā pasūtījumus agrākajā glabātuvē. Saderības kartīte ietver tikai HPOS, tāpēc šim veikalam šeit nekas nav pierādīts.',
          ),
          blocks: [
            {
              kind: 'facts',
              rows: [
                [x('Detected storage', 'Обнаруженное хранилище', 'Atrastā glabātuve'), { text: x('Posts (the earlier storage)', 'Записи (прежнее хранилище)', 'Ieraksti (agrākā glabātuve)'), tone: 'open' }],
                [x('Covered by the compatibility card', 'Покрыто карточкой совместимости', 'Ietver saderības kartīte'), pick3(locale, host.limit)],
                [x('This shop', 'Этот магазин', 'Šis veikals'), { text: x('Not verified', 'Не проверено', 'Nav pārbaudīts'), tone: 'open' }],
                [t.env, x('Test only, until the storage is HPOS and the check passes', 'Только тестовая, пока хранилище не HPOS и проверка не пройдена', 'Tikai testa, līdz glabātuve ir HPOS un pārbaude izturēta')],
                [x('Orders already stored', 'Уже сохранённые заказы', 'Jau saglabātie pasūtījumi'), t.unchanged],
                [t.fix, x(`Switch order storage to HPOS in the settings of ${host.platform}, then check again`, `Переключите хранение заказов на HPOS в настройках ${host.platform} и проверьте снова`, `Pārslēdziet pasūtījumu glabāšanu uz HPOS ${host.platform} iestatījumos un pārbaudiet vēlreiz`)],
              ],
            },
          ],
          acts: { recheck: x('Check the storage again', 'Проверить хранилище снова', 'Pārbaudīt glabātuvi vēlreiz'), back: t.toSetup },
        }),
      },
      WHMCS: {
        'contract-only': () => {
          const level = p.levels['contract-only'];
          return {
            title: x(`Evidence for ${host.platform}`, `Доказательства: ${host.platform}`, `Pierādījumi: ${host.platform}`),
            lead: x(
              `This ${pkg} passed its contract tests on a reference server and was never run on a licensed ${host.platform}. This is an evidence level and never a partner confirmation.`,
              `${cap} прошёл контрактные тесты на эталонном сервере и ни разу не запускался на лицензированном ${host.platform}. Это уровень доказательства и никогда не подтверждение партнёрства.`,
              `${cap} izturēja līguma testus etalona serverī un nekad nav palaists licencētā ${host.platform} vidē. Tas ir pierādījuma līmenis un nekad nav partnera apstiprinājums.`,
            ),
            top: [
              {
                kind: 'notice',
                title: `${p.labels.level}: ${level.text}`,
                text: x(
                  `Stated here, inside the module, and on every card. Before Live, run a test operation on your own ${host.platform} and read the stored ${pick3(locale, host.object.acc)} back.`,
                  `Указано здесь, в самом модуле, и на каждой карточке. Перед рабочей средой запустите тестовую операцию на своём ${host.platform} и перечитайте сохранённый ${pick3(locale, host.object.acc)}.`,
                  `Norādīts šeit, pašā modulī, un katrā kartītē. Pirms darba vides palaidiet testa darbību savā ${host.platform} un nolasiet saglabāto ${pick3(locale, host.object.acc)}.`,
                ),
              },
            ],
            blocks: [
              p.demo,
              p.axes(host),
              {
                kind: 'facts',
                rows: [
                  [p.labels.adapter, `${cap} ${PKG_VERSION}`],
                  [p.labels.tested, p.dates.tested],
                  [p.labels.limit, pick3(locale, host.limit)],
                ],
              },
            ],
            acts: { back: t.toSetup },
          };
        },
      },
      SHOPIFY: {
        oauth: () => ({
          title: x(`Install through ${host.platform}`, `Установка через ${host.platform}`, `Instalēšana caur ${host.platform}`),
          lead: x(
            `PactLatch asks ${host.platform} for four kinds of access and nothing more. You approve or refuse on the screen of ${host.platform} itself.`,
            `PactLatch просит у ${host.platform} четыре вида доступа и ничего сверх этого. Одобрить или отказаться вы сможете на экране самого ${host.platform}.`,
            `PactLatch lūdz ${host.platform} četrus piekļuves veidus un neko vairāk. Apstiprināt vai atteikties varēsiet paša ${host.platform} ekrānā.`,
          ),
          top: [steps(0)],
          blocks: [
            {
              kind: 'table',
              caption: x('Access requested: 4 scopes', 'Запрашиваемый доступ: 4 области', 'Pieprasītā piekļuve: 4 tvērumi'),
              head: [x('Access', 'Доступ', 'Piekļuve'), x('What it is for', 'Зачем он нужен', 'Kam tā vajadzīga')],
              rows: SCOPES.map((scope) => ({ cells: [pick3(locale, scope.name), pick3(locale, scope.why)] })),
            },
            {
              kind: 'facts',
              rows: [
                [x('Not asked for', 'Не запрашивается', 'Netiek prasīts'), { text: x('Payment settings, products, themes, staff accounts', 'Настройки платежей, товары, темы, учётные записи сотрудников', 'Maksājumu iestatījumi, preces, motīvi, darbinieku konti'), withheld: true }],
                [x('Secret typed here', 'Секрет вводится здесь', 'Šeit ievadāms noslēpums'), t.none],
                [x('Until you approve', 'Пока вы не одобрили', 'Līdz apstiprināsiet'), x('Nothing is connected', 'Ничего не подключено', 'Nekas nav savienots')],
                [x('To take the access back', 'Чтобы забрать доступ', 'Lai atņemtu piekļuvi'), x(`Revoke it in the admin of ${host.platform}, at any time`, `Отзовите его в панели управления ${host.platform} в любой момент`, `Atsauciet to ${host.platform} administrācijā jebkurā brīdī`)],
              ],
            },
          ],
          acts: { continue: x(`Continue to ${host.platform}`, `Перейти в ${host.platform}`, `Turpināt uz ${host.platform}`), back: t.toSetup },
          events: {
            denied: x('The install is refused', 'От установки отказались', 'No instalēšanas atteicās'),
            interrupted: x('You come back before the end', 'Вы возвращаетесь до завершения', 'Jūs atgriežaties pirms beigām'),
          },
        }),
        'oauth-granted': () => ({
          title: x(`${host.platform}: access granted`, `${host.platform}: доступ выдан`, `${host.platform}: piekļuve piešķirta`),
          lead: x(
            `${host.platform} confirmed that the store owner approved the four kinds of access. The store is not connected to a PactLatch installation yet.`,
            `${host.platform} подтвердил, что владелец магазина одобрил четыре вида доступа. К серверу PactLatch магазин ещё не подключён.`,
            `${host.platform} apstiprināja, ka veikala īpašnieks ir apstiprinājis četrus piekļuves veidus. PactLatch serverim veikals vēl nav pievienots.`,
          ),
          top: [steps(1)],
          blocks: [
            {
              kind: 'facts',
              rows: [
                [t.access, { text: x('4 scopes, as listed before', '4 области, как было показано', '4 tvērumi, kā tika rādīts'), tone: 'held' }],
                [x('Granted by', 'Выдал', 'Piešķīra'), [{ text: ui.staff, code: true }, admin]],
                [x('Granted', 'Выдан', 'Piešķirts'), december(locale, 3, '13:55')],
                [x('Read from the store so far', 'Прочитано из магазина', 'Līdz šim nolasīts no veikala'), t.nothing],
                [t.connected, { text: x('Not yet', 'Ещё нет', 'Vēl nav'), tone: 'open' }],
                [x('To take the access back', 'Чтобы забрать доступ', 'Lai atņemtu piekļuvi'), x(`Revoke it in the admin of ${host.platform}, at any time`, `Отзовите его в панели управления ${host.platform} в любой момент`, `Atsauciet to ${host.platform} administrācijā jebkurā brīdī`)],
              ],
            },
          ],
          acts: { connect: t.setUp },
        }),
        'oauth-denied': () => ({
          title: x(`${host.platform}: install refused`, `${host.platform}: установка отклонена`, `${host.platform}: instalēšana noraidīta`),
          lead: x(
            `The install was refused on the screen of ${host.platform}. Nothing was connected and no access was given.`,
            `Установку отклонили на экране ${host.platform}. Ничего не подключено, доступ не выдан.`,
            `Instalēšana tika noraidīta ${host.platform} ekrānā. Nekas nav savienots, un piekļuve nav piešķirta.`,
          ),
          top: [steps(0)],
          blocks: [
            {
              kind: 'facts',
              rows: [
                [t.access, t.none],
                [t.connected, t.nothing],
                [x('Orders and customers', 'Заказы и покупатели', 'Pasūtījumi un klienti'), x('Not read', 'Не читались', 'Nav lasīti')],
                [x('The store itself', 'Сам магазин', 'Pats veikals'), x('Works as before', 'Работает как раньше', 'Darbojas kā iepriekš')],
              ],
            },
          ],
          acts: { retry: x('Review the access again', 'Посмотреть доступ снова', 'Skatīt piekļuvi vēlreiz') },
        }),
        'oauth-interrupted': () => ({
          title: x(`${host.platform}: install not finished`, `${host.platform}: установка не завершена`, `${host.platform}: instalēšana nav pabeigta`),
          lead: x(
            `You came back from ${host.platform} before the install was finished. A return is not an approval, so nothing was connected.`,
            `Вы вернулись из ${host.platform} до завершения установки. Возврат ещё не одобрение, поэтому ничего не подключено.`,
            `Jūs atgriezāties no ${host.platform}, pirms instalēšana bija pabeigta. Atgriešanās nav apstiprinājums, tāpēc nekas nav savienots.`,
          ),
          top: [steps(0)],
          blocks: [
            {
              kind: 'facts',
              rows: [
                [x(`Approval at ${host.platform}`, `Одобрение в ${host.platform}`, `Apstiprinājums ${host.platform} pusē`), { text: x('Not received', 'Не получено', 'Nav saņemts'), tone: 'open' }],
                [t.access, t.none],
                [t.connected, t.nothing],
                [x('Starting again', 'Начать заново', 'Sākt no jauna'), x('Safe: a second approval never makes a second connection', 'Безопасно: второе одобрение не создаёт второго подключения', 'Droši: otrs apstiprinājums neveido otru savienojumu')],
              ],
            },
          ],
          acts: { retry: x('Start the install again', 'Начать установку заново', 'Sākt instalēšanu vēlreiz') },
        }),
      },
      CMS: {
        generator: () => ({
          title: x(`Connector generator: ${host.platform}`, `Генератор коннектора: ${host.platform}`, `Savienotāja ģenerators: ${host.platform}`),
          lead: x(
            `There is no ready-made package for ${host.platform}, so the ${pkg} is generated from the description of its own API. It works over REST and webhooks and starts read-only.`,
            `Готового пакета для ${host.platform} нет, поэтому ${pkg} создаётся по описанию его собственного API. Он работает через REST и вебхуки и поначалу только читает.`,
            `Gatavas pakotnes platformai ${host.platform} nav, tāpēc ${pkg} tiek ģenerēts no tās API apraksta. Tas darbojas ar REST un tīmekļa aizķerēm un sākumā tikai lasa.`,
          ),
          top: [steps(0)],
          blocks: [
            {
              kind: 'facts',
              rows: [
                [x('Imported file', 'Импортированный файл', 'Importētais fails'), [{ text: `${host.platform.toLowerCase()}-openapi.yaml`, code: true }, x('OpenAPI 3.1. A JSON Schema file works too', 'OpenAPI 3.1. Подойдёт и файл JSON Schema', 'OpenAPI 3.1. Der arī JSON Schema fails')]],
                [p.labels.operation, [{ text: 'POST /pages/{id}/publish', code: true }, pick3(locale, host.operation)]],
              ],
            },
            {
              kind: 'table',
              caption: x('Fields, expected and observed', 'Поля: ожидаемые и наблюдаемые', 'Lauki: gaidāmie un novērotie'),
              head: [x('Fact', 'Факт', 'Fakts'), x('Expected, in the request', 'Ожидается, в запросе', 'Gaidāms, pieprasījumā'), x('Observed, read back', 'Наблюдается, при чтении', 'Novērots, nolasot')],
              rows: [
                { cells: [x('Identifier', 'Идентификатор', 'Identifikators'), { text: 'id', code: true }, { text: 'page.id', code: true }] },
                { cells: [x('Revision', 'Ревизия', 'Revīzija'), { text: 'revision', code: true }, { text: 'page.revision', code: true }] },
                { cells: [x('Status', 'Статус', 'Statuss'), { text: 'status', code: true }, { text: 'page.status', code: true }] },
                { cells: [x('Audience', 'Получатель', 'Saņēmējs'), { text: 'audience', code: true }, { text: 'page.visibility', code: true }] },
              ],
            },
            {
              kind: 'facts',
              rows: [
                [x('Correlation key', 'Ключ корреляции', 'Korelācijas atslēga'), { text: 'operation_id', code: true }],
                [
                  x('Post-commit event', 'Событие после фиксации', 'Notikums pēc fiksācijas'),
                  [{ text: 'page.published', code: true }, x('A webhook. It is a signal to read the stored state back, never a result', 'Вебхук. Это сигнал перечитать сохранённое состояние и никогда не результат', 'Tīmekļa aizķere. Tas ir signāls nolasīt saglabāto stāvokli un nekad nav rezultāts')],
                ],
                [x('Unknown fields', 'Неизвестные поля', 'Nezināmi lauki'), x('Listed as unmapped, never guessed', 'Показаны как несопоставленные, без догадок', 'Rādīti kā nesaistīti, bez minējumiem')],
                [x('Writes', 'Запись', 'Rakstīšana'), { text: x('Off: read-only by default', 'Выключена: по умолчанию только чтение', 'Izslēgta: pēc noklusējuma tikai lasīšana'), tone: 'open' }],
                [x('To switch writes on', 'Чтобы включить запись', 'Lai ieslēgtu rakstīšanu'), x(`A decision of the role ${admin}, after the contract tests pass`, `Решение роли «${admin}» после прохождения контрактных тестов`, `Lomas «${admin}» lēmums pēc līguma testu izturēšanas`)],
                [p.labels.limit, pick3(locale, host.limit)],
              ],
            },
            p.demo,
          ],
          acts: { back: t.toSetup },
        }),
        ...edge,
      },
      PRIVATE: {
        ...edge,
        'no-ingress': () => ({
          title: x(`${host.platform}: no public ingress`, `${host.platform}: без входа извне`, `${host.platform}: bez ieejas no ārpuses`),
          lead: x(
            `The ${pkg} runs inside your network and opens no port to the internet. It only sends outgoing requests, through your proxy, to the two issuers you name.`,
            `${cap} работает внутри вашей сети и не открывает наружу ни одного порта. Он отправляет только исходящие запросы: через ваш прокси, к двум эмитентам, которых вы назвали.`,
            `${cap} darbojas jūsu tīklā un neatver internetam nevienu portu. Tā sūta tikai izejošus pieprasījumus: caur jūsu starpniekserveri, pie diviem jūsu norādītajiem emitentiem.`,
          ),
          blocks: [
            {
              kind: 'facts',
              rows: [
                [x('Public ingress', 'Вход извне', 'Ieeja no ārpuses'), x('None: no port is open to the internet', 'Нет: наружу не открыт ни один порт', 'Nav: internetam nav atvērts neviens ports')],
                [x('Outgoing requests', 'Исходящие запросы', 'Izejošie pieprasījumi'), x('Only to the two issuers below, through the proxy', 'Только к двум эмитентам ниже, через прокси', 'Tikai pie diviem zemāk norādītajiem emitentiem, caur starpniekserveri')],
                [x('Custom issuer', 'Свой эмитент', 'Pašu emitents'), [{ text: url, code: true }, x(`Vouches for the agents of ${ORG.name} and of its members`, `Ручается за агентов ${ORG.name} и её участников`, `Galvo par ${ORG.name} un tās dalībnieku aģentiem`)]],
                [x('Issuer of personal agents', 'Эмитент личных агентов', 'Personīgo aģentu emitents'), [{ text: trusted[0], code: true }, x('Vouches for personal agents registered at PactLatch', 'Ручается за личных агентов, зарегистрированных в PactLatch', 'Galvo par personīgajiem aģentiem, kas reģistrēti PactLatch')]],
                [x('Proxy', 'Прокси', 'Starpniekserveris'), { text: PROXY, code: true }],
                [x('Trusted roots', 'Доверенные корни', 'Uzticamās saknes'), [{ text: ROOTS, code: true }, x(`1 root: ${ORG.name} Internal CA`, `1 корень: ${ORG.name} Internal CA`, `1 sakne: ${ORG.name} Internal CA`)]],
                [x('Public certificate authorities', 'Публичные центры сертификации', 'Publiskās sertifikācijas iestādes'), x('Not trusted here: the proxy answers with the internal root', 'Здесь не доверены: прокси отвечает с внутренним корнем', 'Šeit nav uzticamas: starpniekserveris atbild ar iekšējo sakni')],
                [x('Metadata', 'Метаданные', 'Metadati'), x('Private and approved by hand: nothing is published at a public address', 'Закрытые, утверждены вручную: по публичному адресу ничего не публикуется', 'Privāti un apstiprināti ar roku: publiskā adresē nekas netiek publicēts')],
                [x('Registered at an outside cloud', 'Зарегистрировано во внешнем облаке', 'Reģistrēts ārējā mākonī'), t.nothing],
              ],
            },
          ],
          acts: { back: t.toSetup },
          extra: [quiet('offline-packages', t.offline)],
        }),
        'offline-packages': () => ({
          title: x(`Offline packages: ${host.platform}`, `Офлайн-пакеты: ${host.platform}`, `Bezsaistes pakotnes: ${host.platform}`),
          lead: x(
            'Everything an air-gapped install needs comes as three files. Carry them in, compare each digest, and install with no network at all.',
            'Всё, что нужно для установки в изолированной сети, приходит тремя файлами. Перенесите их, сверьте каждый дайджест и установите без сети.',
            'Viss, kas vajadzīgs instalēšanai izolētā tīklā, ir trīs faili. Ienesiet tos, salīdziniet katru īssavilkumu un instalējiet bez tīkla.',
          ),
          top: [steps(0)],
          blocks: [
            {
              kind: 'table',
              caption: x(`3 packages of version ${PKG_VERSION}`, `3 пакета версии ${PKG_VERSION}`, `3 pakotnes, versija ${PKG_VERSION}`),
              head: [x('File', 'Файл', 'Fails'), x('Holds', 'Содержит', 'Satur')],
              rows: OFFLINE.map((each) => ({ cells: [{ text: each.file, code: true }, pick3(locale, each.holds)] })),
            },
            { kind: 'head', text: x('SHA-256 digests', 'Дайджесты SHA-256', 'SHA-256 īssavilkumi') },
            { kind: 'facts', rows: OFFLINE.map((each): [string, Cell] => [pick3(locale, each.holds), { text: each.digest, code: true }]) },
            {
              kind: 'code',
              label: x('Check of the digests', 'Проверка дайджестов', 'Īssavilkumu pārbaude'),
              text: ['$ sha256sum --check SHA256SUMS', ...OFFLINE.map((each) => `${each.file}: OK`)].join('\n'),
            },
            {
              kind: 'facts',
              rows: [
                [x('Network needed', 'Нужна сеть', 'Vajadzīgs tīkls'), t.none],
                [x('Updates', 'Обновления', 'Atjauninājumi'), x('Brought in the same way, as a new set of files', 'Приносятся так же, новым набором файлов', 'Tiek ienesti tāpat, kā jauns failu komplekts')],
                [x('Sent out of this network', 'Отправляется из этой сети', 'Tiek sūtīts ārpus šī tīkla'), t.nothing],
              ],
            },
          ],
          acts: { back: t.toSetup },
          extra: [quiet('no-ingress', t.network)],
        }),
      },
    };

    const spec = (extra[host.id]?.[state] ?? common[state])?.();
    if (!spec) return undefined;
    // The head never contradicts the page under it: the storage that was found, the access that was not given, the tabs of a package that is not active.
    const odd: Record<string, string> = {
      'storage-legacy': x('Posts', 'Записи', 'Ieraksti'),
      oauth: x('Not granted yet', 'Ещё не выдан', 'Vēl nav piešķirta'),
      'oauth-denied': x('Refused', 'Отклонён', 'Atteikta'),
      'oauth-interrupted': x('Not granted yet', 'Ещё не выдан', 'Vēl nav piešķirta'),
    };
    const frame = hostFrame(locale, host.id, 'SETUP', { env: state === 'live' ? 'live' : 'test', fact: odd[state], version: SINCE_UPDATE.includes(state) ? PKG_NEXT : state === 'check-moved' || state === 'check-enabled' ? '' : undefined, list: state === 'in-admin', tabs: state === 'requirements-failed' ? ['SETUP'] : undefined });
    // The page about the whole network names the network where every other page names one site.
    if (state === 'network' && frame.admin?.facts) frame.admin.facts = [[pick3(locale, ui.fact[0]), x(`${host.domain}, 2 sites`, `${host.domain}, 2 сайта`, `${host.domain}, 2 vietnes`)], frame.admin.facts[1]];
    return { ...spec, frame };
  };

const noun = (host: Host): Three => [`the PactLatch setup of ${host.site}`, `настройка PactLatch на ${host.site}`, `PactLatch iestatīšana vietnē ${host.site}`];
const missing: Three = ['The connection check', 'проверка связи', 'savienojuma pārbaude'];

export const d07setup: Record<string, Entry> = hostEntries('SETUP', build, noun, missing, (host) => [`Setup on ${host.platform}`, `Настройка на ${host.platform}`, `Iestatīšana: ${host.platform}`]);
