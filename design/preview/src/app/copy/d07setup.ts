// D07, setup: the package's own wizard inside the admin of each of the ten hosts. Install, connect, permissions, connection check, and what only one host has.
// Every site, role, secret name, address and version is an example. A platform's name says which host a package is written for; no partnership is claimed.
import { say3, type Block, type Cell, type Field, type Link } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Three } from '../spec';
import { ORG, TRACE, when } from './common';
import { PKG_VERSION, hostEntries, hostFrame, pick3, type Host, type HostId } from './hosts';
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
const WP_CONFIG: Three = ['A constant in wp-config.php', 'Константа в wp-config.php', 'Konstante failā wp-config.php'];
const ADMINISTRATOR: Three = ['Administrator', 'Администратор', 'Administrators'];
const EDITOR: Three = ['Editor', 'Редактор', 'Redaktors'];
const CONTENT_EDITOR: Three = ['Content editor', 'Редактор содержимого', 'Satura redaktors'];
const ORDERS_STAFF: Three = ['Staff with the Orders permission', 'Сотрудник с правом «Заказы»', 'Darbinieks ar atļauju «Pasūtījumi»'];
const PUBLISHER: Three = ['Publisher', 'Публикатор', 'Publicētājs'];
const LOCAL: Record<HostId, Local> = {
  WP: { secret: 'PACTLATCH_CLIENT_SECRET', place: WP_CONFIG, approver: EDITOR, reader: EDITOR },
  WOO: { secret: 'PACTLATCH_CLIENT_SECRET', place: WP_CONFIG, reader: ADMINISTRATOR },
  DRUPAL: { secret: 'pactlatch_client_secret', place: ['An entry of $settings in settings.php', 'Запись $settings в settings.php', 'Ieraksts $settings failā settings.php'], approver: CONTENT_EDITOR, reader: CONTENT_EDITOR },
  JOOMLA: { secret: 'PACTLATCH_CLIENT_SECRET', place: ['An environment variable of the web server', 'Переменная окружения веб-сервера', 'Tīmekļa servera vides mainīgais'], approver: ['Manager', 'Менеджер', 'Pārvaldnieks'], reader: ADMINISTRATOR },
  WHMCS: { secret: 'pactlatch_client_secret', place: ['A variable in configuration.php', 'Переменная в configuration.php', 'Mainīgais failā configuration.php'], approver: ['Sales Operator', 'Оператор продаж', 'Pārdošanas operators'], reader: ['Support Operator', 'Оператор поддержки', 'Atbalsta operators'] },
  MAGENTO: { secret: 'pactlatch/client_secret', place: ['A key in app/etc/env.php', 'Ключ в app/etc/env.php', 'Atslēga failā app/etc/env.php'], approver: ['Order desk', 'Отдел заказов', 'Pasūtījumu daļa'], reader: ['Support', 'Поддержка', 'Atbalsts'] },
  PRESTA: { secret: 'pactlatch_client_secret', place: ['A parameter in app/config/parameters.php', 'Параметр в app/config/parameters.php', 'Parametrs failā app/config/parameters.php'], approver: ['Salesman', 'Продавец', 'Pārdevējs'], reader: ['Logistician', 'Логист', 'Loģistiķis'] },
  SHOPIFY: { secret: '', place: ['', '', ''], approver: ORDERS_STAFF, reader: ORDERS_STAFF, old: 'Admin API 2025-10' },
  CMS: { secret: 'pactlatch-client-secret', place: ['A named secret in the site settings', 'Именованный секрет в настройках сайта', 'Nosaukts noslēpums vietnes iestatījumos'], approver: PUBLISHER, reader: PUBLISHER, old: '3.9' },
  PRIVATE: { secret: 'PACTLATCH_CLIENT_SECRET', place: ['An environment variable of the runtime', 'Переменная окружения runtime', 'Izpildvides vides mainīgais'], approver: ['stores-leads', 'stores-leads', 'stores-leads'], reader: ['stores-audit', 'stores-audit', 'stores-audit'], old: '3.1' },
};

// The access the Shopify app asks for, in plain words, and what each is for.
const SCOPES: { name: Three; why: Three }[] = [
  { name: ['Read orders', 'Читать заказы', 'Lasīt pasūtījumus'], why: ['To read a stored order back before any result is shown', 'Чтобы перечитать сохранённый заказ, прежде чем показать результат', 'Lai nolasītu saglabāto pasūtījumu, pirms tiek rādīts rezultāts'] },
  { name: ['Write draft orders', 'Создавать черновики заказов', 'Veidot pasūtījumu melnrakstus'], why: ['To prepare an order that has no effect until a person approves it', 'Чтобы подготовить заказ, который ничего не меняет, пока человек его не одобрит', 'Lai sagatavotu pasūtījumu, kam nav seku, līdz cilvēks to apstiprina'] },
  { name: ['Read customers', 'Читать покупателей', 'Lasīt klientus'], why: ['To find the customer account an agent acts for', 'Чтобы найти аккаунт покупателя, от имени которого действует агент', 'Lai atrastu klienta kontu, kura vārdā darbojas aģents'] },
];

// The second site of the WordPress network.
const NOTES = { name: 'Quay Notes', path: '/notes' };

// The files of an air-gapped install.
const OFFLINE: { file: string; holds: Three; digest: string }[] = [
  { file: `pactlatch-runtime-${PKG_VERSION}-linux-x86_64.tar.zst`, holds: ['The local runtime', 'Локальный runtime', 'Lokālā izpildvide'], digest: 'sha256:3e7a0c5d91b2f4a68c0e2d4f6a8b1c3e5d7f9a0b2c4e6d8f1a3b5c7d9e0f2a4b' },
  { file: `pactlatch-sdk-${PKG_VERSION}-offline.tar.zst`, holds: ['SDKs and contract tests', 'SDK и контрактные тесты', 'SDK un līguma testi'], digest: 'sha256:b41f6e2a7c9d0e3b5a2f8c1d4e6b9a07d3c5f1e82b4a6c9e0f7d1a3b5c8e2f4a' },
  { file: `pactlatch-trust-${PKG_VERSION}.json`, holds: ['Trusted keys and the manifest of the release', 'Доверенные ключи и манифест выпуска', 'Uzticamās atslēgas un laidiena manifests'], digest: 'sha256:7d2c9e4f1a6b3c8d0e5f2a7b9c4d1e6f3a8b5c0d2e7f4a9b6c1d3e8f5a0b7c2d' },
];

const build =
  (host: Host): AppBuild =>
  (state, locale, w) => {
    const x = say3(locale);
    const p = proof(locale);
    const L = LOCAL[host.id];
    const pkg = pick3(locale, host.pkg);
    const cap = pick3(locale, host.pkgCap);
    const admin = pick3(locale, host.adminRole);
    const approver = pick3(locale, L.approver ?? host.adminRole);
    const reader = pick3(locale, L.reader ?? host.adminRole);
    const url = `https://id.${host.domain}`;
    const oauth = host.id === 'SHOPIFY';
    const need = L.old ? `${host.platform} ${host.version}` : 'PHP 8.2';
    const found = L.old ? `${host.platform} ${L.old}` : 'PHP 7.4';
    const t = {
      nothing: x('Nothing', 'Ничего', 'Nekas'),
      none: x('None', 'Нет', 'Nav'),
      test: x('Test', 'Тест', 'Tests'),
      live: x('Live', 'Рабочая среда', 'Darba vide'),
      env: x('Environment', 'Среда', 'Vide'),
      issuer: x('Issuer', 'Эмитент', 'Izdevējs (emitents)'),
      version: x('Instance version', 'Версия сервера', 'Servera versija'),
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
    };
    const waiting: Cell = { text: x('Waiting', 'Ожидается', 'Gaida'), tone: 'open' };
    const unchecked: Cell = { text: x('Not checked yet', 'Ещё не проверялось', 'Vēl nav pārbaudīts'), tone: 'open' };
    const quiet = (to: string, text: string): Link => ({ text, href: w.state(to), kind: 'quiet' });
    const steps = (n: number): Block => ({
      kind: 'steps',
      label: x('Steps of the setup', 'Шаги настройки', 'Iestatīšanas soļi'),
      items: [x('Install', 'Установка', 'Instalēšana'), x('Connect', 'Подключение', 'Savienojums'), x('Permissions', 'Права', 'Tiesības'), x('Check', 'Проверка', 'Pārbaude')],
      at: n,
    });
    // What only this host has, reached from the first page of its setup.
    const also: Partial<Record<HostId, Link[]>> = {
      WP: [quiet('network', x('Network and sites', 'Сеть и сайты', 'Tīkls un vietnes'))],
      WOO: [quiet('storage', x('Order storage', 'Хранение заказов', 'Pasūtījumu glabāšana'))],
      WHMCS: [quiet('contract-only', p.labels.level)],
      SHOPIFY: [quiet('oauth', x('Requested access', 'Запрошенный доступ', 'Pieprasītā piekļuve'))],
      CMS: [quiet('generator', x('Connector generator', 'Генератор коннектора', 'Savienotāja ģenerators'))],
      PRIVATE: [quiet('no-ingress', t.network), quiet('offline-packages', t.offline)],
    };
    const connectTitle = x(`Connect ${host.platform}`, `Подключение ${host.platform}`, `${host.platform} pievienošana`);
    // The connection: the address, the issuer, the environment, and the secret by its name only.
    const fields = (bad: boolean): Field[] => [
      {
        name: 'url',
        label: x('Address of your PactLatch instance', 'Адрес вашего сервера PactLatch', 'Jūsu PactLatch servera adrese'),
        value: bad ? `http://id.${host.domain}` : url,
        code: true,
        required: true,
        hint: x('The instance you run or chose yourself. Nothing is registered anywhere else.', 'Сервер, который вы держите или выбрали сами. Больше нигде ничего не регистрируется.', 'Serveris, ko uzturat vai izvēlējāties pats. Nekur citur nekas netiek reģistrēts.'),
        ...(bad ? { error: x('This address does not start with https://. Nothing was saved and nothing was sent.', 'Этот адрес начинается не с https://. Ничего не сохранено и никуда не отправлено.', 'Šī adrese nesākas ar https://. Nekas nav saglabāts, un nekas nav nosūtīts.') } : {}),
      },
      {
        name: 'issuer',
        label: t.issuer,
        value: url,
        code: true,
        required: true,
        hint: x('A passport is accepted only when this issuer signed it.', 'Паспорт принимается, только если его подписал этот эмитент.', 'Pase tiek pieņemta tikai tad, ja to parakstījis šis izdevējs (emitents).'),
      },
      {
        name: 'env',
        label: t.env,
        value: 'test',
        choices: [
          ['test', t.test, x('Test data only: nothing real is created.', 'Только тестовые данные: ничего настоящего не создаётся.', 'Tikai testa dati: nekas īsts netiek izveidots.')],
          ['live', t.live, x('Real operations. Choose it after a test operation went through.', 'Настоящие операции. Выбирайте после того, как прошла тестовая операция.', 'Īstas darbības. Izvēlieties pēc tam, kad izdevusies testa darbība.')],
        ],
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
    const connectLead = (second: string) => `${x(`Tell ${host.site} which PactLatch instance to trust.`, `Укажите, какому серверу PactLatch доверяет ${host.site}.`, `Norādiet, kuram PactLatch serverim uzticas ${host.site}.`)} ${second}`;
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
              [x('Still missing', 'Ещё не хватает', 'Vēl trūkst'), x('The address of your PactLatch instance, roles, a connection check', 'Адреса вашего сервера PactLatch, ролей, проверки связи', 'Jūsu PactLatch servera adreses, lomu, savienojuma pārbaudes')],
              [x('Registered outside this site', 'Зарегистрировано вне сайта', 'Reģistrēts ārpus vietnes'), t.nothing],
              [t.signin, t.unchanged],
              [x('Agents', 'Агенты', 'Aģenti'), x('None can sign in until the check passes', 'Не могут войти, пока не пройдёт проверка', 'Nevar pierakstīties, līdz pārbaude ir izturēta')],
            ],
          },
        ],
        acts: { connect: x('Set up the connection', 'Настроить подключение', 'Izveidot savienojumu') },
        extra: also[host.id] ?? [],
      }),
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
              [t.fix, x(`Move ${host.site} to ${need} or newer, then open this page again`, `Переведите ${host.site} на ${need} или новее и откройте эту страницу снова`, `Pārejiet vietnē ${host.site} uz ${need} vai jaunāku versiju un atveriet šo lapu vēlreiz`)],
            ],
          },
        ],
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
      }),
      invalid: () => ({
        title: connectTitle,
        lead: x('One field needs a correction. Nothing was saved.', 'Одно поле нужно исправить. Ничего не сохранено.', 'Viens lauks jāizlabo. Nekas nav saglabāts.'),
        top: [steps(1)],
        blocks: [{ kind: 'form', action: w.to('fix'), submit: x('Correct the address', 'Исправить адрес', 'Labot adresi'), fields: fields(true) }],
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
              [x('Named on', 'Где названа', 'Kur nosaukta'), x(`Every screen: Setup, Agents, Operations, Journal, ${cap}`, `Каждый экран: Настройка, Агенты, Операции, Журнал, ${cap}`, `Katrs ekrāns: Iestatīšana, Aģenti, Darbības, Žurnāls, ${cap}`)],
              [x('Real objects', 'Настоящие объекты', 'Īsti objekti'), x('None is created, charged or published', 'Не создаются, не оплачиваются и не публикуются', 'Netiek ne veidoti, ne apmaksāti, ne publicēti')],
              [x('Receipts', 'Квитанции', 'Kvītis'), x('Marked as test: no proof of a real operation', 'С пометкой «тест»: не доказывают настоящую операцию', 'Ar atzīmi «tests»: nepierāda īstu darbību')],
              [x('Switch to Live', 'Переход в рабочую среду', 'Pāreja uz darba vidi'), x(`A separate decision of the role ${admin}`, `Отдельное решение роли «${admin}»`, `Atsevišķs lomas «${admin}» lēmums`)],
            ],
          },
        ],
        extra: [quiet('connect', x('Open the connection', 'Открыть подключение', 'Atvērt savienojumu'))],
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
              'The check that follows only reads from your PactLatch instance. It changes nothing on this site.',
              'Проверка, которая последует, только читает с вашего сервера PactLatch. На этом сайте она ничего не меняет.',
              'Sekojošā pārbaude tikai lasa no jūsu PactLatch servera. Šajā vietnē tā neko nemaina.',
            ),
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
            ],
          },
        ],
      }),
      checking: () => ({
        title: x(`Checking the ${host.platform} connection`, `Проверка подключения ${host.platform}`, `${host.platform} savienojuma pārbaude`),
        lead: x(
          'Three facts are being read from your PactLatch instance: its version, its clock and its issuer. Nothing is written on either side.',
          'С вашего сервера PactLatch читаются три факта: версия, время и эмитент. Ни на одной стороне ничего не записывается.',
          'No jūsu PactLatch servera tiek nolasīti trīs fakti: versija, pulkstenis un izdevējs (emitents). Nevienā pusē nekas netiek rakstīts.',
        ),
        top: [steps(3)],
        blocks: [
          { kind: 'facts', rows: [[t.version, waiting], [t.clock, waiting], [t.issuer, waiting]] },
          { kind: 'busy', text: x(`Waiting for ${url}.`, `Ждём ответа от ${url}.`, `Gaida atbildi no ${url}.`), rows: 1 },
        ],
        events: {
          ok: x('All three facts were read and hold', 'Все три факта прочитаны и подтверждены', 'Visi trīs fakti nolasīti un apstiprināti'),
          failed: x('The instance did not answer', 'Сервер не ответил', 'Serveris neatbildēja'),
        },
      }),
      'check-ok': () => ({
        title: x(`Connection verified: ${host.platform}`, `Подключение проверено: ${host.platform}`, `Savienojums pārbaudīts: ${host.platform}`),
        lead: x(
          'Three facts were read from your PactLatch instance, and each holds on its own. One test operation is the next step.',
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
              [x('PactLatch instance', 'Сервер PactLatch', 'PactLatch serveris'), { text: url, code: true }],
              [t.issuer, { text: url, code: true }],
              [x('Checked', 'Проверено', 'Pārbaudīts'), when(locale).now],
              [t.env, t.test],
              [t.changed, t.nothing],
              [x('Object of the test operation', 'Объект тестовой операции', 'Testa darbības objekts'), pick3(locale, host.object.label)],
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
      'check-failed': () => ({
        title: x(`Check failed: ${host.platform}`, `Проверка не прошла: ${host.platform}`, `Pārbaude neizdevās: ${host.platform}`),
        lead: x(
          `${host.site} could not verify its PactLatch instance. Nothing was switched on, and no agent can sign in.`,
          `${host.site}: проверить сервер PactLatch не удалось. Ничего не включено, агенты войти не могут.`,
          `${host.site}: PactLatch serveri pārbaudīt neizdevās. Nekas nav ieslēgts, un aģenti nevar pierakstīties.`,
        ),
        top: [steps(3)],
        blocks: [
          {
            kind: 'parts',
            items: [
              {
                title: x('The instance did not answer', 'Сервер не ответил', 'Serveris neatbildēja'),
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
                  [x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'), { text: TRACE, code: true }],
                ],
              },
              {
                title: x('The instance refused the request', 'Сервер отклонил запрос', 'Serveris noraidīja pieprasījumu'),
                status: unchecked,
                rows: oauth
                  ? [
                      [t.means, x('The instance answered and did not accept this store', 'Сервер ответил, но не принял этот магазин', 'Serveris atbildēja, bet nepieņēma šo veikalu')],
                      [t.fix, x('Compare the issuer in the Connect step with the one your instance shows', 'Сравните эмитента на шаге «Подключение» с тем, что показывает ваш сервер', 'Salīdziniet izdevēju (emitentu) solī «Savienojums» ar to, ko rāda jūsu serveris')],
                    ]
                  : [
                      [t.means, x(`The secret behind ${L.secret} is not the one the instance expects`, `Секрет под именем ${L.secret} не тот, которого ждёт сервер`, `Noslēpums ar nosaukumu ${L.secret} nav tas, ko serveris gaida`)],
                      [
                        t.fix,
                        x(
                          `Issue a new secret at your instance, put it in the same place, and keep the name ${L.secret} here`,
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
                      `The instance speaks a protocol version that the ${pkg} ${PKG_VERSION} does not`,
                      `Сервер использует версию протокола, которой нет в PactLatch ${PKG_VERSION} для ${host.platform}`,
                      `Serveris lieto protokola versiju, kuras nav PactLatch ${PKG_VERSION} laidienā platformai ${host.platform}`,
                    ),
                  ],
                  [t.fix, x('Update whichever is older. The check names both versions once the instance answers', 'Обновите то, что старше. Проверка назовёт обе версии, когда сервер ответит', 'Atjauniniet to, kas ir vecāks. Pārbaude nosauks abas versijas, kad serveris atbildēs')],
                ],
              },
            ],
          },
        ],
        acts: { retry: x('Check again', 'Проверить снова', 'Pārbaudīt vēlreiz') },
      }),
    };

    const extra: Partial<Record<HostId, Record<string, () => AppSpec>>> = {
      WP: {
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
                { cells: [host.site, { text: host.domain, code: true }, { text: x('Connected', 'Подключён', 'Savienota'), tone: 'lit' }, x('1 local member', '1 местный участник', '1 vietējais dalībnieks')] },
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
                [x('To work with another site', 'Чтобы работать с другим сайтом', 'Lai strādātu ar citu vietni'), x('Open PactLatch from the admin of that site', 'Откройте PactLatch из админки того сайта', 'Atveriet PactLatch no tās vietnes administrācijas')],
              ],
            },
          ],
          extra: [quiet('network', x('Back to the network', 'К сети', 'Atpakaļ uz tīklu'))],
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
                [x('Also supported', 'Также поддерживается', 'Tiek atbalstīta arī'), x('The earlier storage in posts, through the same order functions (Woo CRUD)', 'Прежнее хранение в записях, через те же функции заказов (Woo CRUD)', 'Agrākā glabāšana ierakstos, ar tām pašām pasūtījumu funkcijām (Woo CRUD)')],
                [x('Order tables', 'Таблицы заказов', 'Pasūtījumu tabulas'), x('Never read or written directly', 'Напрямую не читаются и не изменяются', 'Tieši netiek ne lasītas, ne mainītas')],
                [x('Stock', 'Остатки', 'Krājumi'), x(`Reduced by ${host.platform} itself, once for an order`, `Списывает сам ${host.platform}, один раз на заказ`, `Samazina pats ${host.platform}, vienreiz par pasūtījumu`)],
                [x('Detected', 'Определяется', 'Tiek noteikta'), x('Again at every connection check', 'Заново при каждой проверке связи', 'No jauna katrā savienojuma pārbaudē')],
                [x('Covered by the compatibility card', 'Покрыто карточкой совместимости', 'Ietver saderības kartīte'), pick3(locale, host.limit)],
              ],
            },
            p.demo,
          ],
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
                title: `${p.labels.level}: ${level.text} (${level.note})`,
                text: x(
                  `Stated here, inside the module, and on every card. Before Live, run a test operation on your own ${host.platform} and read the stored ${pick3(locale, host.object.acc)} back.`,
                  `Указано здесь, в самом модуле, и на каждой карточке. Перед рабочей средой запустите тестовую операцию на своём ${host.platform} и перечитайте сохранённый ${pick3(locale, host.object.acc)}.`,
                  `Norādīts šeit, pašā modulī, un katrā kartītē. Pirms darba vides palaidiet testa darbību savā ${host.platform} un nolasiet saglabāto ${pick3(locale, host.object.acc)}.`,
                ),
              },
            ],
            blocks: [...p.card(host), { kind: 'text', text: p.labels.never }],
          };
        },
      },
      SHOPIFY: {
        oauth: () => ({
          title: x(`Install through ${host.platform}`, `Установка через ${host.platform}`, `Instalēšana caur ${host.platform}`),
          lead: x(
            `PactLatch asks ${host.platform} for three kinds of access and nothing more. You approve or refuse on the screen of ${host.platform} itself, which is not drawn here.`,
            `PactLatch просит у ${host.platform} три вида доступа и ничего сверх этого. Одобрить или отказать вы сможете на экране самого ${host.platform}: здесь он не нарисован.`,
            `PactLatch lūdz ${host.platform} trīs piekļuves veidus un neko vairāk. Apstiprināt vai atteikt varēsiet paša ${host.platform} ekrānā, kas šeit nav zīmēts.`,
          ),
          top: [steps(0)],
          blocks: [
            {
              kind: 'table',
              caption: x('Access requested: 3 scopes', 'Запрашиваемый доступ: 3 области', 'Pieprasītā piekļuve: 3 tvērumi'),
              head: [x('Access', 'Доступ', 'Piekļuve'), x('What it is for', 'Зачем он нужен', 'Kam tā vajadzīga')],
              rows: SCOPES.map((scope) => ({ cells: [pick3(locale, scope.name), pick3(locale, scope.why)] })),
            },
            {
              kind: 'facts',
              rows: [
                [x('Not asked for', 'Не запрашивается', 'Netiek prasīts'), { text: x('Payments, products, themes, staff accounts', 'Платежи, товары, темы, учётные записи сотрудников', 'Maksājumi, preces, motīvi, darbinieku konti'), withheld: true }],
                [x('Secret typed here', 'Секрет вводится здесь', 'Šeit ievadāms noslēpums'), t.none],
                [x('Until you approve', 'Пока вы не одобрили', 'Līdz apstiprināsiet'), x('Nothing is connected', 'Ничего не подключено', 'Nekas nav savienots')],
                [x('To take the access back', 'Чтобы забрать доступ', 'Lai atņemtu piekļuvi'), x(`Revoke it in the admin of ${host.platform}, at any time`, `Отзовите его в админке ${host.platform} в любой момент`, `Atsauciet to ${host.platform} administrācijā jebkurā brīdī`)],
              ],
            },
          ],
          extra: [quiet('installed', t.back)],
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
          extra: [quiet('installed', t.back)],
        }),
      },
      PRIVATE: {
        'no-ingress': () => ({
          title: x(`${host.platform}: no public ingress`, `${host.platform}: без входа извне`, `${host.platform}: bez ieejas no ārpuses`),
          lead: x(
            `The ${pkg} runs inside your network and opens no port to the internet. It only sends outgoing requests, through your proxy, to the issuer you name.`,
            `${cap} работает внутри вашей сети и не открывает наружу ни одного порта. Он отправляет только исходящие запросы: через ваш прокси, к эмитенту, которого вы назвали.`,
            `${cap} darbojas jūsu tīklā un neatver internetam nevienu portu. Tā sūta tikai izejošus pieprasījumus: caur jūsu starpniekserveri, pie jūsu norādītā izdevēja (emitenta).`,
          ),
          blocks: [
            {
              kind: 'facts',
              rows: [
                [x('Public ingress', 'Вход извне', 'Ieeja no ārpuses'), x('None: no port is open to the internet', 'Нет: наружу не открыт ни один порт', 'Nav: internetam nav atvērts neviens ports')],
                [x('Outgoing requests', 'Исходящие запросы', 'Izejošie pieprasījumi'), x('Only to the issuer below, through the proxy', 'Только к эмитенту ниже, через прокси', 'Tikai pie zemāk norādītā izdevēja (emitenta), caur starpniekserveri')],
                [x('Custom issuer', 'Свой эмитент', 'Pašu izdevējs (emitents)'), [{ text: url, code: true }, x(`Run by ${ORG.name}`, `Ведёт ${ORG.name}`, `Uztur ${ORG.name}`)]],
                [x('Proxy', 'Прокси', 'Starpniekserveris'), { text: `http://proxy.${ORG.domain}:3128`, code: true }],
                [x('Trusted roots', 'Доверенные корни', 'Uzticamās saknes'), [{ text: '/etc/pactlatch/roots.pem', code: true }, x(`1 root: ${ORG.name} Internal CA`, `1 корень: ${ORG.name} Internal CA`, `1 sakne: ${ORG.name} Internal CA`)]],
                [x('Public certificate authorities', 'Публичные центры сертификации', 'Publiskās sertifikācijas iestādes'), x('Not trusted here', 'Здесь не считаются доверенными', 'Šeit netiek uzskatītas par uzticamām')],
                [x('Metadata', 'Метаданные', 'Metadati'), x('Private and approved by hand: nothing is published at a public address', 'Закрытые, утверждены вручную: по публичному адресу ничего не публикуется', 'Privāti un apstiprināti ar roku: publiskā adresē nekas netiek publicēts')],
                [x('Registered at an outside cloud', 'Зарегистрировано во внешнем облаке', 'Reģistrēts ārējā mākonī'), t.nothing],
              ],
            },
          ],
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
          extra: [quiet('no-ingress', t.network)],
        }),
      },
    };

    const spec = (extra[host.id]?.[state] ?? common[state])?.();
    return spec && { ...spec, frame: hostFrame(locale, host.id, 'SETUP') };
  };

const noun = (host: Host): Three => [`the PactLatch setup of ${host.site}`, `настройка PactLatch на ${host.site}`, `PactLatch iestatīšana vietnē ${host.site}`];
const missing: Three = ['The connection check', 'проверка связи', 'savienojuma pārbaude'];

export const d07setup: Record<string, Entry> = hostEntries('SETUP', build, noun, missing);
