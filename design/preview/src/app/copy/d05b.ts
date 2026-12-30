// D05, the administrator's objects: agent applications, credentials, receipt signing keys, event recipients, notification rules and quotas.
// Every name, identifier, address and number is fictional. A secret shown here is a sample that opens nothing.
import type { Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import { when } from './common';
import { deal, mark } from './deal';
import { IDS, OPS_IDS, ORG, SERVICES, STAFF, ops } from './ops';

const APPS = {
  desk: { name: 'Atlas desktop', id: 'app_atlas_desk' },
  service: { name: 'Atlas service', id: 'app_atlas_svc' },
  script: { name: 'Stock check script', id: 'app_stock_check' },
};
const AUDIENCE = `https://api.pactlatch.example/${ORG.slug}/test`;
const MCP_URL = `https://mcp.pactlatch.example/${ORG.slug}/test`;
const REDIRECTS = ['http://127.0.0.1:8765/callback', `https://atlas.${ORG.domain}/callback`];
const STDIO = JSON.stringify({ mcpServers: { pactlatch: { command: 'pactlatch', args: ['mcp', '--client-id', APPS.desk.id, '--audience', AUDIENCE] } } }, null, 2);
const SCRIPT = `pactlatch propose --action ${SERVICES.stores.action} --input request.json`;

const CRED = { fresh: 'cred_test_ct_42', erp: 'cred_test_erp_12', gone: 'cred_test_dev_03' };
// Samples: the word EXAMPLE and the tail say so in the value itself.
const SAMPLE = { fresh: 'plt_test_EXAMPLE_not_a_real_secret_42', rotated: 'plt_test_EXAMPLE_not_a_real_secret_41' };
const CI = `ci.${ORG.domain}`;
const JOBS = ['contract-tests', 'nightly-readback'];

const KID = { next: 'kid_2027_01', old: ['kid_2026_08', 'kid_2026_05'] };
const ALGORITHM = 'EdDSA (Ed25519)';
const KEY_SET = `https://keys.pactlatch.example/${ORG.slug}/receipts.json`;

const HOOK = { ok: 'Ops hook', bad: 'ERP', chat: 'Team chat' };
const CHAT_URL = `https://chat.${ORG.domain}/hooks/ops`;
const EVENTS = { bad: 'evt_3n7h4c', chat: 'evt_3n9m2d', test: 'evt_test_8k2d' };
const DIGEST = { sent: 'sha256:5e1c…9b40', other: 'sha256:a3f7…02d6' };
const bare = (url: string) => url.replace('https://', '');

type Meter = Extract<Block, { kind: 'meter' }>;

const words = (locale: Locale) => {
  const x = say3(locale);
  return {
    copy: { action: x('Copy', 'Скопировать', 'Kopēt'), done: x('Copied.', 'Скопировано.', 'Nokopēts.'), failed: x('Not copied. The text is selected: press Ctrl+C.', 'Не скопировано. Текст выделен: нажмите Ctrl+C.', 'Nav nokopēts. Teksts ir iezīmēts: nospiediet Ctrl+C.') },
    sample: x('Demonstration data: the secret above is a sample and opens nothing.', 'Демонстрационные данные: секрет выше — образец и ничего не открывает.', 'Demonstrācijas dati: augstāk redzamais noslēpums ir paraugs un neko neatver.'),
    test: x('Test', 'Тест', 'Tests'),
    state: x('State', 'Состояние', 'Stāvoklis'),
    cancel: x('Cancel', 'Отменить', 'Atcelt'),
    when: x('When', 'Когда', 'Kad'),
    environment: x('Environment', 'Среда', 'Vide'),
    record: x('Record', 'Запись', 'Ieraksts'),
    audit: x('In the audit log', 'В журнале аудита', 'Audita žurnālā'),
    right: x('Right this needs', 'Нужное право', 'Vajadzīgā tiesība'),
    history: x('History', 'История', 'Vēsture'),
    todo: x('What to do', 'Что делать', 'Ko darīt'),
    none: x('No limit', 'Без предела', 'Bez robežas'),
    today: (time: string) => x(`Today, ${time}`, `Сегодня, ${time}`, `Šodien, ${time}`),
    keeps: { text: x('Keeps working', 'Продолжает работать', 'Turpina darboties'), tone: 'held' } as Cell,
  };
};

const apps: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const frame = ops(locale).frame(STAFF.developer);
  const title = x('Agent applications', 'Приложения агентов', 'Aģentu lietotnes');
  const register = x('Register an application', 'Добавить приложение', 'Reģistrēt lietotni');
  const toList = x('Back to applications', 'К списку приложений', 'Atpakaļ pie lietotnēm');
  const ways = { stdio: x('MCP over stdio', 'MCP через stdio', 'MCP caur stdio'), http: 'Streamable HTTP', script: x('Script without AI', 'Скрипт без ИИ', 'Skripts bez MI') };
  const n = {
    way: x('Way to connect', 'Способ подключения', 'Savienojuma veids'),
    audience: x('Audience', 'Аудитория', 'Auditorija'),
    redirects: x('Redirect URIs', 'Адреса возврата (redirect URI)', 'Pāradresācijas URI'),
    scopes: x('Access scopes', 'Области доступа', 'Piekļuves tvērumi'),
  };
  const sets = {
    read: x('Read', 'Чтение', 'Lasīšana'),
    propose: x('Read and propose', 'Чтение и предложения', 'Lasīšana un priekšlikumi'),
    execute: x('Read, propose and execute', 'Чтение, предложения и исполнение', 'Lasīšana, priekšlikumi un izpilde'),
  };
  const active: Cell = { text: x('Active', 'Активно', 'Aktīva'), tone: 'held' };
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title,
      lead: x(
        `An application is the client through which an agent reaches the actions of ${ORG.name}. Its scopes limit what it may ask for; a person still decides outside the model.`,
        `Приложение — это клиент, через который агент обращается к действиям ${ORG.name}. Области доступа ограничивают, о чём оно может просить; решение по-прежнему принимает человек вне модели.`,
        `Lietotne ir klients, caur kuru aģents piekļūst ${ORG.name} darbībām. Piekļuves tvērumi ierobežo, ko tā drīkst lūgt; lēmumu joprojām pieņem cilvēks ārpus modeļa.`,
      ),
      actsAt: 'head',
      acts: { register },
      blocks: [
        {
          kind: 'table',
          caption: x('3 agent applications in Test', '3 приложения агентов в среде «Тест»', '3 aģentu lietotnes vidē «Tests»'),
          head: [x('Application', 'Приложение', 'Lietotne'), n.way, n.scopes, x('Last used', 'Использовано', 'Izmantota'), t.state],
          rows: [
            { cells: [{ text: APPS.desk.name, note: APPS.desk.id }, ways.stdio, sets.propose, t.today('14:05 EET'), active] },
            { cells: [{ text: APPS.service.name, note: APPS.service.id }, ways.http, sets.execute, t.today('13:58 EET'), active] },
            {
              cells: [
                { text: APPS.script.name, href: w.state('suspended'), note: APPS.script.id },
                ways.script,
                sets.read,
                x('27 Dec 2026', '27 декабря 2026', '2026. gada 27. decembrī'),
                { text: x('Suspended', 'Приостановлено', 'Apturēta'), tone: 'alert', note: x('Since 28 Dec 2026', 'С 28 декабря 2026', 'Kopš 2026. gada 28. decembra') },
              ],
            },
          ],
        },
      ],
    }),
    register: () => ({
      title: x('Register an agent application', 'Регистрация приложения агента', 'Aģenta lietotnes reģistrācija'),
      lead: x(
        'Test environment. Registration gives the application an identifier and scopes, and no access that a person has not approved.',
        'Среда «Тест». Регистрация даёт приложению идентификатор и области доступа, но не даёт доступа, который не одобрил человек.',
        'Vide «Tests». Reģistrācija dod lietotnei identifikatoru un piekļuves tvērumus, bet ne piekļuvi, ko nav apstiprinājis cilvēks.',
      ),
      blocks: [
        {
          kind: 'form',
          action: w.to('save'),
          submit: x('Register', 'Зарегистрировать', 'Reģistrēt'),
          cancel: { text: t.cancel, href: w.state('list'), kind: 'quiet' },
          fields: [
            { name: 'name', label: x('Name', 'Название', 'Nosaukums'), value: APPS.desk.name, required: true },
            { name: 'way', label: n.way, value: 'stdio', options: [['stdio', ways.stdio], ['http', ways.http], ['script', ways.script]] },
            {
              name: 'audience',
              label: n.audience,
              value: AUDIENCE,
              readonly: true,
              code: true,
              hint: x(
                `Set by PactLatch for ${ORG.name} in Test. A token made for another audience is refused.`,
                `Задаёт PactLatch для ${ORG.name} в среде «Тест». Токен, выпущенный для другой аудитории, отклоняется.`,
                `Nosaka PactLatch organizācijai ${ORG.name} vidē «Tests». Citai auditorijai izdots marķieris tiek noraidīts.`,
              ),
            },
            {
              name: 'redirects',
              label: n.redirects,
              value: REDIRECTS.join('\n'),
              area: true,
              required: true,
              hint: x('One per line. Only an exact match is accepted: no wildcards and no further redirects.', 'По одному в строке. Принимается только точное совпадение: без масок и без дальнейших перенаправлений.', 'Pa vienam rindā. Tiek pieņemta tikai precīza sakritība: bez aizstājējzīmēm un bez tālākas pāradresācijas.'),
            },
            {
              name: 'scopes',
              label: n.scopes,
              value: 'propose',
              choices: [
                ['read', sets.read, x('list, preview, status, verify. Nothing changes anywhere.', 'list, preview, status, verify. Нигде ничего не меняется.', 'list, preview, status, verify. Nekur nekas nemainās.')],
                ['propose', sets.propose, x('Adds propose. The application asks, a person decides.', 'Добавляет propose. Приложение просит, решает человек.', 'Pievieno propose. Lietotne lūdz, lemj cilvēks.')],
                ['execute', sets.execute, x('Adds execute and cancel. It runs only what a person or a standing grant already allowed.', 'Добавляет execute и cancel. Исполняется только то, что уже разрешил человек или действующее поручение.', 'Pievieno execute un cancel. Tiek izpildīts tikai tas, ko jau atļāvis cilvēks vai spēkā esošs pilnvarojums.')],
              ],
            },
          ],
        },
      ],
    }),
    connect: () => ({
      title: x(`Connect ${APPS.desk.name}`, `Подключение ${APPS.desk.name}`, `${APPS.desk.name} pievienošana`),
      lead: x(
        `${APPS.desk.name} is registered. A public client has no secret: it signs in with PKCE, and a person approves on a PactLatch page.`,
        `Приложение ${APPS.desk.name} зарегистрировано. У публичного клиента нет секрета: он входит по PKCE, а одобряет человек на странице PactLatch.`,
        `Lietotne ${APPS.desk.name} ir reģistrēta. Publiskam klientam nav noslēpuma: tas pierakstās ar PKCE, un apstiprina cilvēks PactLatch lapā.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Client ID', 'Идентификатор клиента', 'Klienta ID'), { text: APPS.desk.id, code: true }],
            [n.audience, { text: AUDIENCE, code: true }],
            [n.redirects, { text: REDIRECTS[0], code: true }],
            [n.scopes, [sets.propose, { text: 'list, preview, status, verify, propose', code: true }]],
            [
              x('Decisions', 'Решения', 'Lēmumi'),
              x(
                'A person approves each proposal on a PactLatch page outside the model. The application cannot approve for them.',
                'Каждое предложение человек одобряет на странице PactLatch вне модели. Приложение не может одобрить за него.',
                'Katru priekšlikumu cilvēks apstiprina PactLatch lapā ārpus modeļa. Lietotne nevar apstiprināt viņa vietā.',
              ),
            ],
          ],
        },
        {
          kind: 'code',
          label: x('Client configuration for MCP over stdio', 'Конфигурация клиента для MCP через stdio', 'Klienta konfigurācija MCP caur stdio'),
          text: STDIO,
          copy: t.copy,
        },
        {
          kind: 'facts',
          rows: [
            [
              ways.http,
              [
                { text: MCP_URL, code: true },
                x('The address publishes its authorization server, its audience and the scopes it accepts.', 'Адрес публикует свой сервер авторизации, аудиторию и принимаемые области доступа.', 'Adrese publicē savu autorizācijas serveri, auditoriju un pieņemtos piekļuves tvērumus.'),
              ],
            ],
            [
              ways.script,
              [
                { text: SCRIPT, code: true },
                x('The same contract from a terminal, with no model. A person approves in the same way.', 'Тот же контракт из терминала, без модели. Человек одобряет так же.', 'Tas pats līgums no termināļa, bez modeļa. Cilvēks apstiprina tāpat.'),
              ],
            ],
          ],
        },
      ],
      acts: { back: { text: toList, kind: 'quiet' } },
    }),
    suspended: () => ({
      title: x(`${APPS.script.name} is suspended`, `Приложение ${APPS.script.name} приостановлено`, `Lietotne ${APPS.script.name} ir apturēta`),
      lead: x(
        `${STAFF.admin}, an administrator of ${ORG.name}, suspended it on ${d.yesterday}. It can ask for nothing until an owner or an administrator resumes it.`,
        `${STAFF.admin}, администратор ${ORG.name}, приостановила его ${d.yesterday}. Пока владелец или администратор не возобновит работу, оно ни о чём не может просить.`,
        `${ORG.name} administratore ${STAFF.admin} to apturēja ${d.yesterday}. Kamēr īpašnieks vai administrators neatsāk darbu, tā neko nevar lūgt.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [
              x('New requests of this application', 'Новые запросы этого приложения', 'Šīs lietotnes jaunie pieprasījumi'),
              [
                { text: x('Refused', 'Отклоняются', 'Tiek noraidīti'), tone: 'alert' },
                x(
                  'Before anything is read or proposed. The answer says that the organization suspended the application.',
                  'До того, как что-либо прочитано или предложено. В ответе сказано, что приложение приостановила организация.',
                  'Pirms kaut kas ir nolasīts vai piedāvāts. Atbildē teikts, ka lietotni apturēja organizācija.',
                ),
              ],
            ],
            [
              x('Operations it already started', 'Операции, которые оно уже начало', 'Operācijas, ko tā jau sāka'),
              [{ text: x('Finish', 'Завершаются', 'Tiek pabeigtas'), tone: 'held' }, x('Their results stay readable.', 'Их результаты остаются доступны для чтения.', 'To rezultāti paliek lasāmi.')],
            ],
            [x('Its history and receipts', 'Его история и квитанции', 'Tās vēsture un kvītis'), { text: x('Readable', 'Доступны для чтения', 'Lasāmas'), tone: 'held' }],
            [x('The other two applications', 'Два других приложения', 'Pārējās divas lietotnes'), { text: x('Not touched', 'Не затронуты', 'Nav skartas'), tone: 'held' }],
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Suspended by', 'Кто приостановил', 'Kas apturēja'), x(`${STAFF.admin}, administrator`, `${STAFF.admin}, администратор`, `${STAFF.admin}, administratore`)],
            [t.when, d.yesterday],
            [x('Reason given', 'Указанная причина', 'Norādītais iemesls'), x('The script is being rewritten.', 'Скрипт переписывается.', 'Skripts tiek pārrakstīts.')],
            [x('Registration', 'Регистрация', 'Reģistrācija'), x('Kept: the identifier, the redirect URIs and the scopes', 'Сохранена: идентификатор, адреса возврата и области доступа', 'Saglabāta: identifikators, pāradresācijas URI un piekļuves tvērumi')],
            [t.record, t.audit],
          ],
        },
      ],
      acts: { back: { text: toList, kind: 'quiet' } },
    }),
    empty: () => ({
      title,
      blocks: [
        {
          kind: 'empty',
          title: x('No agent application', 'Приложений агентов нет', 'Aģentu lietotņu nav'),
          text: x(
            'An agent application is a registered client through which an agent reaches your actions: an MCP client or a plain script. Register the first one to get its connection details.',
            'Приложение агента — это зарегистрированный клиент, через который агент обращается к вашим действиям: клиент MCP или обычный скрипт. Зарегистрируйте первое, чтобы получить данные для подключения.',
            'Aģenta lietotne ir reģistrēts klients, caur kuru aģents piekļūst jūsu darbībām: MCP klients vai parasts skripts. Reģistrējiet pirmo, lai saņemtu savienojuma datus.',
          ),
        },
      ],
      acts: { register },
    }),
  };
  const spec = states[state]?.();
  return spec && { ...spec, frame };
};

const credentials: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const frame = ops(locale).frame(STAFF.developer);
  const title = x('Credentials', 'Учётные данные', 'Akreditācijas dati');
  const lead = x(
    'Each credential lets one of your servers call PactLatch in Test. Its secret is shown once, when it is created.',
    'Каждый ключ доступа позволяет одному вашему серверу обращаться к PactLatch в среде «Тест». Секрет показывается один раз, при создании.',
    'Katra piekļuves atslēga ļauj vienam jūsu serverim vērsties pie PactLatch vidē «Tests». Noslēpums tiek rādīts vienreiz, izveides brīdī.',
  );
  const old = OPS_IDS.credentialOld;
  const next = OPS_IDS.credential;
  const name = 'CI pipeline';
  const n = {
    credential: x('Credential', 'Ключ доступа', 'Piekļuves atslēga'),
    scope: x('Scope', 'Область доступа', 'Tvērums'),
    created: x('Created', 'Создан', 'Izveidota'),
    secret: x('Secret', 'Секрет', 'Noslēpums'),
    clients: x('Clients that use it', 'Клиенты, которые им пользуются', 'Klienti, kas to izmanto'),
  };
  const scopes = {
    tests: x('Run test operations', 'Запуск тестовых операций', 'Testa operāciju palaišana'),
    read: x('Read only', 'Только чтение', 'Tikai lasīšana'),
  };
  const active: Cell = { text: x('Active', 'Активен', 'Aktīva'), tone: 'held' };
  const create = x('Create a credential', 'Создать ключ доступа', 'Izveidot atslēgu');
  const toList = x('Back to credentials', 'К учётным данным', 'Atpakaļ pie atslēgām');
  const keep = [{ text: x('Keep it as it is', 'Оставить как есть', 'Atstāt, kā ir'), href: w.state('list'), kind: 'quiet' as const, focus: true }];
  const body = (links: boolean): Block[] => [
    {
      kind: 'table',
      caption: x('3 test credentials. A secret is never shown here.', '3 ключа доступа среды «Тест». Секреты здесь не показываются.', '3 testa vides piekļuves atslēgas. Noslēpumi šeit netiek rādīti.'),
      head: [n.credential, n.scope, n.created, x('Last used', 'Использован', 'Izmantota'), t.state],
      rows: [
        { cells: [{ text: name, note: old }, scopes.tests, d.registered, t.today('14:02 EET'), active] },
        { cells: [{ text: 'ERP sync', note: CRED.erp }, scopes.read, x('12 Nov 2026', '12 ноября 2026', '2026. gada 12. novembrī'), x('28 Dec 2026', '28 декабря 2026', '2026. gada 28. decembrī'), active] },
        {
          cells: [
            { text: x('Laptop of Tomas', 'Ноутбук Томаса', 'Tomasa klēpjdators'), note: CRED.gone },
            scopes.read,
            x('20 Nov 2026', '20 ноября 2026', '2026. gada 20. novembrī'),
            x('2 Dec 2026', '2 декабря 2026', '2026. gada 2. decembrī'),
            { text: x('Revoked', 'Отозван', 'Atsaukta'), tone: 'over', note: x('3 Dec 2026', '3 декабря 2026', '2026. gada 3. decembrī') },
          ],
        },
      ],
    },
    ...(links
      ? ([
          { kind: 'text', text: x(`Actions on ${name}, ${old}:`, `Действия с ключом ${name}, ${old}:`, `Darbības ar atslēgu ${name}, ${old}:`) },
          { kind: 'acts', links: [w.link('rotate', x('Rotate the credential', 'Сменить ключ', 'Nomainīt atslēgu'), 'plain'), w.link('revoke', x('Revoke the credential', 'Отозвать ключ', 'Atsaukt atslēgu'), 'quiet')] },
        ] as Block[])
      : []),
  ];
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title,
      lead,
      actsAt: 'head',
      acts: { create },
      blocks: body(true),
    }),
    create: () => ({
      title: x('Create a test credential', 'Новый ключ доступа для теста', 'Jauna testa piekļuves atslēga'),
      lead: x(
        'It works in Test only and never reaches Live. Its secret is shown once, on the next page.',
        'Он действует только в среде «Тест» и никогда не работает в рабочей среде. Секрет будет показан один раз, на следующей странице.',
        'Tā darbojas tikai vidē «Tests» un nekad nedarbojas darba vidē. Noslēpums tiks parādīts vienreiz, nākamajā lapā.',
      ),
      blocks: [
        {
          kind: 'form',
          action: w.to('create'),
          submit: x('Create the credential', 'Создать ключ', 'Izveidot atslēgu'),
          cancel: { text: t.cancel, href: w.state('list'), kind: 'quiet' },
          fields: [
            { name: 'name', label: x('Name', 'Название', 'Nosaukums'), value: 'Contract tests', required: true, hint: x('Name the server or the job that will hold it.', 'Назовите сервер или задание, где он будет храниться.', 'Nosauciet serveri vai uzdevumu, kur tā glabāsies.') },
            {
              name: 'scope',
              label: n.scope,
              value: 'tests',
              choices: [
                [
                  'tests',
                  scopes.tests,
                  x(
                    `Propose and run actions of ${SERVICES.stores.name} in Test, and read their results.`,
                    `Предлагать и запускать действия сервиса ${SERVICES.stores.name} в среде «Тест» и читать их результаты.`,
                    `Piedāvāt un palaist pakalpojuma ${SERVICES.stores.name} darbības vidē «Tests» un lasīt to rezultātus.`,
                  ),
                ],
                ['read', scopes.read, x('Read operations, receipts and the state of delivery. It starts nothing.', 'Читать операции, квитанции и состояние доставки. Ничего не запускает.', 'Lasīt operācijas, kvītis un piegādes stāvokli. Neko nepalaiž.')],
              ],
            },
            {
              name: 'expires',
              label: x('Expires', 'Срок действия', 'Derīguma termiņš'),
              value: '90',
              options: [
                ['30', x('In 30 days', 'Через 30 дней', 'Pēc 30 dienām')],
                ['90', x('In 90 days', 'Через 90 дней', 'Pēc 90 dienām')],
                ['365', x('In 1 year', 'Через 1 год', 'Pēc 1 gada')],
              ],
            },
          ],
        },
      ],
    }),
    'reveal-once': () => ({
      title: x('Copy the secret now', 'Скопируйте секрет сейчас', 'Nokopējiet noslēpumu tagad'),
      lead: x(
        'This is the only time it is shown. PactLatch keeps no readable copy and cannot show it again.',
        'Он показывается только сейчас. PactLatch не хранит его в читаемом виде и показать снова не сможет.',
        'Tas tiek rādīts tikai tagad. PactLatch to neglabā lasāmā veidā un vēlreiz parādīt nevarēs.',
      ),
      blocks: [
        { kind: 'code', label: x(`Secret of ${CRED.fresh}`, `Секрет ключа ${CRED.fresh}`, `Atslēgas ${CRED.fresh} noslēpums`), text: SAMPLE.fresh, copy: t.copy },
        {
          kind: 'facts',
          rows: [
            [n.credential, ['Contract tests', { text: CRED.fresh, code: true }]],
            [n.scope, scopes.tests],
            [t.environment, t.test],
            [x('Expires', 'Истекает', 'Beidzas'), x('29 Mar 2027', '29 марта 2027', '2027. gada 29. martā')],
          ],
        },
        { kind: 'text', sim: true, text: t.sample },
      ],
      acts: { done: x('I stored the secret', 'Секрет сохранён', 'Noslēpums saglabāts') },
    }),
    'revealed-closed': () => ({
      title: x('The secret is no longer shown', 'Секрет больше не показывается', 'Noslēpums vairs netiek rādīts'),
      lead: x(
        'It was shown once, at 14:10 EET. If it was not stored, rotate the credential to get a new one.',
        'Он был показан один раз, в 14:10 EET. Если его не сохранили, смените ключ, чтобы получить новый секрет.',
        'Tas tika parādīts vienreiz, 14:10 EET. Ja tas netika saglabāts, nomainiet atslēgu, lai saņemtu jaunu noslēpumu.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [n.credential, ['Contract tests', { text: CRED.fresh, code: true }]],
            [n.secret, { text: x('Shown once and never again', 'Показан один раз и больше не показывается', 'Parādīts vienreiz un vairs netiek rādīts'), withheld: true }],
            [t.state, active],
            [n.scope, scopes.tests],
            [n.created, [d.now, STAFF.developer]],
          ],
        },
      ],
      acts: { back: { text: toList, kind: 'quiet' } },
    }),
    'rotate-confirm': () => ({
      title,
      lead,
      blocks: body(false),
      dialog: {
        title: x(`Rotate ${name}?`, `Сменить ключ ${name}?`, `Nomainīt ${name} atslēgu?`),
        text: x(
          `A new credential replaces ${old}. Both work until ${d.until}, 7 days from now, so the clients can switch without a stop.`,
          `Новый ключ заменит ${old}. Оба действуют до ${d.until}, то есть ещё 7 дней, поэтому клиенты могут перейти без остановки.`,
          `Jauna atslēga aizstās ${old}. Pārejas laiks beidzas ${d.until}, pēc 7 dienām; līdz tam darbojas abas, tāpēc klienti var pāriet bez apstāšanās.`,
        ),
        ends: [
          [old, x('Works until that time, then stops', 'Действует до этого времени, затем перестаёт', 'Darbojas līdz šim laikam, tad pārstāj')],
          [next, x('Active at once. Its secret is shown once.', 'Активен сразу. Его секрет показывается один раз.', 'Aktīva uzreiz. Tās noslēpums tiek rādīts vienreiz.')],
          [n.clients, x(`${JOBS.join(' and ')} at ${CI} need the new secret before that time`, `${JOBS.join(' и ')} на ${CI} должны получить новый секрет до этого времени`, `${JOBS.join(' un ')} serverī ${CI} līdz šim laikam jāsaņem jaunais noslēpums`)],
          [t.right, 'credentials.manage'],
        ],
      },
      acts: { rotate: { text: x('Rotate the credential', 'Сменить ключ', 'Nomainīt atslēgu'), kind: 'primary' } },
      extra: keep,
    }),
    rotated: () => ({
      title: x(`${name} was rotated`, `Ключ ${name} сменён`, `${name} atslēga nomainīta`),
      lead: x(
        `${next} is active. ${old} keeps working until ${d.until}, 7 days from now, and then stops.`,
        `Ключ ${next} активен. Ключ ${old} действует до ${d.until}, ещё 7 дней, затем перестаёт работать.`,
        `Atslēga ${next} ir aktīva. Atslēga ${old} pārstāj darboties ${d.until}, pēc 7 dienām.`,
      ),
      blocks: [
        { kind: 'code', label: x(`Secret of ${next}, shown once`, `Секрет ключа ${next}, показывается один раз`, `Atslēgas ${next} noslēpums, tiek rādīts vienreiz`), text: SAMPLE.rotated, copy: t.copy },
        {
          kind: 'facts',
          rows: [
            [x('New credential', 'Новый ключ', 'Jaunā atslēga'), [{ text: next, code: true }, { text: x('Active', 'Активен', 'Aktīva'), tone: 'lit' }]],
            [x('Old credential', 'Прежний ключ', 'Iepriekšējā atslēga'), [{ text: old, code: true }, { text: x('Works until the time below', 'Действует до указанного времени', 'Darbojas līdz norādītajam laikam'), tone: 'open' }]],
            [x('The old one stops', 'Прежний перестаёт работать', 'Iepriekšējā pārstāj darboties'), d.until],
            [x('Clients to switch', 'Клиенты, которым нужен новый секрет', 'Klienti, kam vajag jauno noslēpumu'), x(`${JOBS.join(', ')} at ${CI}`, `${JOBS.join(', ')} на ${CI}`, `${JOBS.join(', ')} serverī ${CI}`)],
            [x('Rotated by', 'Кто сменил', 'Kas nomainīja'), [STAFF.developer, d.now]],
          ],
        },
        { kind: 'text', sim: true, text: t.sample },
      ],
      acts: { back: { text: toList, kind: 'quiet' } },
    }),
    'revoke-confirm': () => ({
      title,
      lead,
      blocks: body(false),
      dialog: {
        title: x(`Revoke ${name} now?`, `Отозвать ключ ${name} сейчас?`, `Atsaukt ${name} atslēgu tagad?`),
        text: x(
          'This cannot be undone, and there is no overlap. To change the secret without stopping the clients, rotate the credential instead.',
          'Это нельзя отменить, и переходного срока нет. Чтобы сменить секрет, не останавливая клиентов, используйте смену ключа.',
          'To nevar atcelt, un pārejas laika nav. Lai nomainītu noslēpumu, neapturot klientus, izmantojiet atslēgas nomaiņu.',
        ),
        ends: [
          [old, x('Stops working at once', 'Сразу перестаёт работать', 'Uzreiz pārstāj darboties')],
          [`${JOBS[0]}, ${CI}`, x('Used it today at 14:02 EET. Its next run is refused.', 'Пользовался им сегодня в 14:02 EET. Следующий запуск будет отклонён.', 'Izmantoja to šodien 14:02 EET. Nākamā palaišana tiks noraidīta.')],
          [`${JOBS[1]}, ${CI}`, x('Used it today at 03:10 EET. Its next run is refused.', 'Пользовался им сегодня в 03:10 EET. Следующий запуск будет отклонён.', 'Izmantoja to šodien 03:10 EET. Nākamā palaišana tiks noraidīta.')],
          [x('Operations already accepted', 'Уже принятые операции', 'Jau pieņemtās operācijas'), x('Finish, and their results stay readable', 'Завершаются, результаты остаются доступны для чтения', 'Tiek pabeigtas, un rezultāti paliek lasāmi')],
          [t.history, x('Kept, with who revoked and when', 'Сохраняется: кто отозвал и когда', 'Saglabājas: kas atsauca un kad')],
          [t.right, 'credentials.manage'],
        ],
      },
      acts: { revoke: { text: x('Revoke now', 'Отозвать сейчас', 'Atsaukt tagad'), kind: 'ink' } },
      extra: keep,
    }),
    'live-locked': () => ({
      title: x('Live credentials are locked', 'Ключи рабочей среды закрыты', 'Darba vides atslēgas ir slēgtas'),
      lead: x(
        `Production is not enabled for ${ORG.name}, so no live credential can be created. A test credential never works in Live.`,
        `Рабочая среда для ${ORG.name} не включена, поэтому ключ для неё создать нельзя. Тестовый ключ в рабочей среде не действует никогда.`,
        `Darba vide organizācijai ${ORG.name} nav ieslēgta, tāpēc tai atslēgu izveidot nevar. Testa atslēga darba vidē nedarbojas nekad.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Live', 'Рабочая среда', 'Darba vide'), { text: x('Not enabled', 'Не включена', 'Nav ieslēgta'), tone: 'open' }],
            [x('Who can enable it', 'Кто может включить', 'Kas var ieslēgt'), x(`The owner, ${STAFF.owner}`, `Владелец, ${STAFF.owner}`, `Īpašnieks, ${STAFF.owner}`)],
            [x('Never copied from Test', 'Из среды «Тест» не копируются', 'No vides «Tests» netiek kopēti'), x('Secrets, credentials and decisions', 'Секреты, ключи доступа и решения', 'Noslēpumi, piekļuves atslēgas un lēmumi')],
          ],
        },
      ],
      acts: { open: x('Open the checklist', 'Открыть список условий', 'Atvērt kontrolsarakstu') },
    }),
    empty: () => ({
      title,
      blocks: [
        {
          kind: 'empty',
          title: x('No credentials', 'Ключей доступа нет', 'Piekļuves atslēgu nav'),
          text: x(
            'A credential lets one of your servers call PactLatch in Test. Create the first one: its secret is shown once, right after it is created.',
            'Ключ доступа позволяет одному вашему серверу обращаться к PactLatch в среде «Тест». Создайте первый: его секрет показывается один раз, сразу после создания.',
            'Piekļuves atslēga ļauj vienam jūsu serverim vērsties pie PactLatch vidē «Tests». Izveidojiet pirmo: tās noslēpums tiek rādīts vienreiz, uzreiz pēc izveides.',
          ),
        },
      ],
      acts: { create },
    }),
  };
  const spec = states[state]?.();
  return spec && { ...spec, frame };
};

const keys: AppBuild = (state, locale) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const d = when(locale);
  const frame = o.frame();
  const since = x('15 Nov 2026, 00:00 UTC', '15 ноября 2026, 00:00 UTC', '2026. gada 15. novembrī, 00:00 UTC');
  const n = {
    key: x('Key', 'Ключ', 'Atslēga'),
    service: x('Key service', 'Служба ключей', 'Atslēgu dienests'),
    algorithm: x('Algorithm', 'Алгоритм', 'Algoritms'),
    set: x('Published key set', 'Опубликованный набор ключей', 'Publicētais atslēgu kopums'),
  };
  const toActive = x('Back to the active key', 'К активному ключу', 'Pie aktīvās atslēgas');
  const only: Cell = { text: x('Verifies only', 'Только проверка', 'Tikai pārbauda'), tone: 'over' };
  const states: Record<string, () => AppSpec> = {
    active: () => ({
      title: x('Receipt signing key', 'Ключ подписи квитанций', 'Kvīšu parakstīšanas atslēga'),
      lead: x(
        `Every new receipt of ${ORG.name} is signed with one active key. A verifier finds the key by its kid.`,
        `Каждая новая квитанция ${ORG.name} подписывается одним активным ключом. Проверяющий находит ключ по его kid.`,
        `Katra jauna ${ORG.name} kvīts tiek parakstīta ar vienu aktīvu atslēgu. Pārbaudītājs atrod atslēgu pēc tās kid.`,
      ),
      marks: [
        [n.key, { text: x('Active', 'Активен', 'Aktīva'), tone: 'lit' }],
        [n.service, { text: x('Answers', 'Отвечает', 'Atbild'), tone: 'held', note: x('Checked 14:09 EET', 'Проверено в 14:09 EET', 'Pārbaudīts 14:09 EET') }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            ['kid', { text: IDS.key, code: true }],
            [n.algorithm, ALGORITHM],
            [x('Signs since', 'Подписывает с', 'Paraksta kopš'), since],
            [x('Private key', 'Закрытый ключ', 'Privātā atslēga'), { text: x('Stays in the key service. It is never shown or exported.', 'Остаётся в службе ключей. Не показывается и не выгружается.', 'Paliek atslēgu dienestā. Netiek rādīta un netiek eksportēta.'), withheld: true }],
            [n.set, { text: KEY_SET, code: true }],
          ],
        },
      ],
      acts: { rotate: x('Plan a rotation', 'Запланировать ротацию', 'Plānot rotāciju'), archive: x('Open the key archive', 'Открыть архив ключей', 'Atvērt atslēgu arhīvu') },
    }),
    rotation: () => ({
      title: x('Planned key rotation', 'Плановая ротация ключа', 'Plānota atslēgas rotācija'),
      lead: x(
        `From ${o.at.rotation}, in 16 days, new receipts are signed with ${KID.next}. Receipts signed before that stay verifiable with ${IDS.key}, which moves to the archive.`,
        `Начиная с ${o.at.rotation}, через 16 дней, новые квитанции подписываются ключом ${KID.next}. Подписанные раньше по-прежнему проверяются ключом ${IDS.key}, который переходит в архив.`,
        `${o.at.rotation}, pēc 16 dienām, jaunās kvītis sāk parakstīt atslēga ${KID.next}. Agrāk parakstītās joprojām var pārbaudīt ar atslēgu ${IDS.key}, kas pāriet arhīvā.`,
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('The two keys of this rotation', 'Два ключа этой ротации', 'Šīs rotācijas divas atslēgas'),
          head: ['kid', x('Role', 'Роль', 'Loma'), x('From', 'С', 'No'), x('Until', 'До', 'Līdz')],
          rows: [
            { cells: [{ text: IDS.key, code: true }, { text: x('Signs new receipts', 'Подписывает новые квитанции', 'Paraksta jaunās kvītis'), tone: 'lit' }, since, o.at.rotation] },
            { cells: [{ text: KID.next, code: true }, { text: x('Created, not in use yet', 'Создан, пока не используется', 'Izveidota, vēl netiek lietota'), tone: 'open' }, o.at.rotation, x('The next rotation', 'Следующая ротация', 'Nākamā rotācija')] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [
              x('For a verifier', 'Для проверяющего', 'Pārbaudītājam'),
              x(
                `Nothing changes if it reads the published key set. A key set stored offline must include ${KID.next} before that time.`,
                `Ничего не меняется, если он читает опубликованный набор ключей. Набор, сохранённый для работы без сети, должен получить ${KID.next} до этого времени.`,
                `Nekas nemainās, ja tas lasa publicēto atslēgu kopumu. Bezsaistei saglabātā kopumā ${KID.next} jāiekļauj līdz šim laikam.`,
              ),
            ],
            [x('What does not change', 'Что не меняется', 'Kas nemainās'), x('No receipt is signed again, and no operation runs again.', 'Ни одна квитанция не подписывается заново, ни одна операция не повторяется.', 'Neviena kvīts netiek parakstīta no jauna, un neviena operācija netiek atkārtota.')],
            [x('Planned by', 'Кто запланировал', 'Kas plānoja'), [STAFF.admin, d.now]],
            [t.record, t.audit],
          ],
        },
      ],
      acts: { back: { text: toActive, kind: 'quiet' } },
    }),
    archived: () => ({
      title: x('Archive of public keys', 'Архив открытых ключей', 'Publisko atslēgu arhīvs'),
      lead: x(
        'Keys that no longer sign. Each still verifies the receipts issued while it was active.',
        'Ключи, которые больше не подписывают. Каждый по-прежнему проверяет квитанции, выпущенные, пока он был активен.',
        'Atslēgas, kas vairs neparaksta. Katra joprojām pārbauda kvītis, kas izdotas, kamēr tā bija aktīva.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x(`Public keys of ${ORG.name}: one signs, two only verify`, `Открытые ключи ${ORG.name}: один подписывает, два только проверяют`, `${ORG.name} publiskās atslēgas: viena paraksta, divas tikai pārbauda`),
          head: ['kid', n.algorithm, x('Signed from', 'Подписывал с', 'Parakstīja no'), x('Signed until', 'Подписывал до', 'Parakstīja līdz'), t.state],
          rows: [
            { cells: [{ text: IDS.key, code: true }, ALGORITHM, x('15 Nov 2026', '15 ноября 2026', '2026. gada 15. novembra'), x('In use', 'Используется', 'Tiek lietota'), { text: x('Signs now', 'Подписывает сейчас', 'Paraksta tagad'), tone: 'lit' }] },
            { cells: [{ text: KID.old[0], code: true }, ALGORITHM, x('15 Aug 2026', '15 августа 2026', '2026. gada 15. augusta'), x('15 Nov 2026', '15 ноября 2026', '2026. gada 15. novembrim'), only] },
            { cells: [{ text: KID.old[1], code: true }, ALGORITHM, x('15 May 2026', '15 мая 2026', '2026. gada 15. maija'), x('15 Aug 2026', '15 августа 2026', '2026. gada 15. augustam'), only] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [n.set, { text: KEY_SET, code: true }],
            [x('An archived key', 'Архивный ключ', 'Arhivēta atslēga'), x('Verifies the receipts of its period. It never signs again.', 'Проверяет квитанции своего периода. Больше никогда не подписывает.', 'Pārbauda sava perioda kvītis. Vairs nekad neparaksta.')],
            [
              x('Trust', 'Доверие', 'Uzticēšanās'),
              x(
                'A verifier trusts this published set, never a key that arrives together with a receipt.',
                'Проверяющий доверяет этому опубликованному набору и никогда — ключу, присланному вместе с квитанцией.',
                'Pārbaudītājs uzticas šim publicētajam kopumam un nekad atslēgai, kas atsūtīta kopā ar kvīti.',
              ),
            ],
          ],
        },
      ],
      acts: { back: { text: toActive, kind: 'quiet' } },
    }),
    'kms-unavailable': () => ({
      title: x('Key service unavailable', 'Служба ключей недоступна', 'Atslēgu dienests nav pieejams'),
      lead: x(
        'Receipts issued since 13:52 EET wait for their signature. No operation runs again: each result gets one signature when the service answers.',
        'Квитанции, выпущенные с 13:52 EET, ждут подписи. Ни одна операция не повторяется: каждый результат получит одну подпись, когда служба ответит.',
        'Kopš 13:52 EET izdotās kvītis gaida parakstu. Neviena operācija netiek atkārtota: katrs rezultāts saņems vienu parakstu, kad dienests atbildēs.',
      ),
      marks: [
        [n.service, { text: x('Does not answer', 'Не отвечает', 'Neatbild'), tone: 'alert', note: x('Since 13:52 EET', 'С 13:52 EET', 'Kopš 13:52 EET') }],
        [x('New receipts', 'Новые квитанции', 'Jaunās kvītis'), { text: x('Wait for a signature', 'Ждут подписи', 'Gaida parakstu'), tone: 'open' }],
      ],
      top: [
        {
          kind: 'notice',
          title: x('Nothing to do here', 'Здесь ничего делать не нужно', 'Šeit nekas nav jādara'),
          text: x(
            'The waiting receipts are signed when the key service returns. Nothing has to be sent again.',
            'Ожидающие квитанции будут подписаны, когда служба ключей вернётся. Заново ничего отправлять не нужно.',
            'Gaidošās kvītis tiks parakstītas, kad atslēgu dienests atgriezīsies. Nekas nav jāsūta vēlreiz.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [
              x('Signing new receipts', 'Подписание новых квитанций', 'Jauno kvīšu parakstīšana'),
              [
                { text: x('Signature pending', 'Ожидает подписи', 'Gaida parakstu'), tone: 'alert', note: 'signature_pending' },
                x(
                  'The receipt already exists as a record. One signature is added to that same record.',
                  'Квитанция уже существует как запись. К этой же записи добавится одна подпись.',
                  'Kvīts jau pastāv kā ieraksts. Šim pašam ierakstam tiks pievienots viens paraksts.',
                ),
              ],
            ],
            [
              x('Operations', 'Операции', 'Operācijas'),
              [t.keeps, x('They run, are recorded and are checked against the source as before.', 'Выполняются, записываются и сверяются с источником как раньше.', 'Tiek izpildītas, ierakstītas un salīdzinātas ar avotu kā iepriekš.')],
            ],
            [
              x('Verifying signed receipts', 'Проверка подписанных квитанций', 'Parakstīto kvīšu pārbaude'),
              [t.keeps, x('The public keys are published apart from the key service.', 'Открытые ключи опубликованы отдельно от службы ключей.', 'Publiskās atslēgas ir publicētas atsevišķi no atslēgu dienesta.')],
            ],
            [x('Delivery of the waiting receipts', 'Доставка ожидающих квитанций', 'Gaidošo kvīšu piegāde'), { text: x('Starts after the signature', 'Начнётся после подписи', 'Sāksies pēc paraksta'), tone: 'open' }],
          ],
        },
        {
          kind: 'facts',
          rows: [
            [
              x('Checked', 'Проверено', 'Pārbaudīts'),
              x(
                '14:09 EET. The next attempt to sign is at 14:11 EET, in 1 minute.',
                '14:09 EET. Следующая попытка подписать — в 14:11 EET, через 1 минуту.',
                '14:09 EET. Nākamais parakstīšanas mēģinājums ir 14:11 EET, pēc 1 minūtes.',
              ),
            ],
            [
              x('In the managed cloud', 'В управляемом облаке', 'Pārvaldītā mākonī'),
              x(
                `The duty person of the cloud restores the key service: ${STAFF.cloud}, backup ${STAFF.dutyBackup}.`,
                `Службу ключей восстанавливает дежурный облака: ${STAFF.cloud}, резерв — ${STAFF.dutyBackup}.`,
                `Atslēgu dienestu atjauno mākoņa dežurants: ${STAFF.cloud}, rezervē ${STAFF.dutyBackup}.`,
              ),
            ],
            [x('On a self-hosted installation', 'На своей установке', 'Pašu instalācijā'), x('The duty person of its owner restores it.', 'Её восстанавливает дежурный владельца установки.', 'To atjauno instalācijas īpašnieka dežurants.')],
          ],
        },
        {
          kind: 'meter',
          caption: x('Signing from 13:52 to 14:10 EET on 29 Dec 2026', 'Подписание с 13:52 до 14:10 EET 29 декабря 2026', 'Parakstīšana no 13:52 līdz 14:10 EET 2026. gada 29. decembrī'),
          head: o.meterHead,
          rows: [
            { name: x('Receipts that wait for a signature', 'Квитанции, ждущие подписи', 'Kvītis, kas gaida parakstu'), value: '4', limit: t.none, basis: o.basis.fact },
            { name: x('Longest wait', 'Самое долгое ожидание', 'Ilgākā gaidīšana'), value: x('18 minutes', '18 минут', '18 minūtes'), limit: t.none, basis: o.basis.fact },
          ],
        },
        o.demo,
      ],
      acts: { back: { text: toActive, kind: 'quiet' } },
    }),
  };
  const spec = states[state]?.();
  return spec && { ...spec, frame };
};

const recipients: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const dl = deal(locale).delivery;
  const d = when(locale);
  const frame = ops(locale).frame();
  const title = x('Event recipients', 'Получатели событий', 'Notikumu saņēmēji');
  const n = {
    recipient: x('Recipient', 'Получатель', 'Saņēmējs'),
    address: x('Address', 'Адрес', 'Adrese'),
    events: x('Events', 'События', 'Notikumi'),
    cursor: x('Cursor', 'Курсор', 'Kursors'),
    lastAck: x('Last ACK', 'Последний ACK', 'Pēdējais ACK'),
    contract: x('ACK contract', 'Контракт ACK', 'ACK līgums'),
    sent: x('Sent', 'Отправлено', 'Nosūtīts'),
    answer: x('Answer', 'Ответ', 'Atbilde'),
    delivery: x('Delivery', 'Доставка', 'Piegāde'),
    plain: x('Plain webhook', 'Простой webhook', 'Vienkāršs webhook'),
  };
  const add = x('Add a recipient', 'Добавить получателя', 'Pievienot saņēmēju');
  const toList = x('Back to recipients', 'К списку получателей', 'Atpakaļ pie saņēmējiem');
  const receives: Cell = { text: x('Receives events', 'Получает события', 'Saņem notikumus'), tone: 'held', note: x('Since 3 Nov 2026', 'С 3 ноября 2026', 'Kopš 2026. gada 3. novembra') };
  const unacked: Cell = { text: x('Sent without confirmation', 'Отправляется без подтверждения', 'Tiek sūtīts bez apstiprinājuma'), tone: 'open', note: x('Since 10 Dec 2026', 'С 10 декабря 2026', 'Kopš 2026. gada 10. decembra') };
  const notDue = x('Not due', 'Не требуется', 'Nav vajadzīgs');
  const isolated: Cell = { text: x('Isolated', 'Изолирован', 'Izolēts'), tone: 'alert', note: x('Since 28 Dec 2026, 16:20 EET', 'С 28 декабря 2026, 16:20 EET', 'Kopš 2026. gada 28. decembra, 16:20 EET') };
  const missed: Cell = { text: x('Not acknowledged', 'Не подтверждено', 'Nav apstiprināts'), tone: 'alert' };
  const fields = x('The event ID, the digest of what was stored and the version', 'Идентификатор события, хеш сохранённого и версия', 'Notikuma ID, saglabātā jaucējvērtība un versija');
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title,
      lead: x(
        'Each recipient has its own cursor. An event counts as delivered only when the recipient acknowledges it with the digest of what it stored.',
        'У каждого получателя свой курсор. Событие считается доставленным, только когда получатель подтвердил его хешем того, что сохранил.',
        'Katram saņēmējam ir savs kursors. Notikums skaitās piegādāts tikai tad, kad saņēmējs to apstiprina ar saglabātā jaucējvērtību.',
      ),
      actsAt: 'head',
      acts: { add, test: { text: x(`Test ${HOOK.ok}`, `Проверить ${HOOK.ok}`, `Pārbaudīt ${HOOK.ok}`), kind: 'plain' } },
      blocks: [
        {
          kind: 'table',
          caption: x('3 recipients in Test', '3 получателя в среде «Тест»', '3 saņēmēji vidē «Tests»'),
          head: [n.recipient, n.events, n.cursor, n.lastAck, t.state],
          rows: [
            { cells: [{ text: HOOK.ok, note: bare(OPS_IDS.recipientOk) }, x('Receipts, revocations', 'Квитанции, отзывы', 'Kvītis, atsaukumi'), { text: OPS_IDS.event, code: true }, t.today('14:08 EET'), receives] },
            { cells: [{ text: HOOK.bad, href: w.state('isolated'), note: bare(OPS_IDS.recipientBad) }, x('Receipts', 'Квитанции', 'Kvītis'), { text: EVENTS.bad, code: true, note: x('Stopped here', 'Остановлен здесь', 'Apstājies šeit') }, x('Never', 'Не было', 'Nav bijis'), isolated] },
            { cells: [{ text: HOOK.chat, href: w.state('unconfirmed'), note: bare(CHAT_URL) }, x('Incidents', 'Инциденты', 'Incidenti'), { text: EVENTS.chat, code: true }, notDue, unacked] },
          ],
        },
      ],
    }),
    add: () => ({
      title: x('Add an event recipient', 'Новый получатель событий', 'Jauns notikumu saņēmējs'),
      lead: x(
        'The recipient starts at the next event. Nothing that was already issued is sent to it.',
        'Получатель начнёт со следующего события. Ничто из уже выпущенного ему не отправляется.',
        'Saņēmējs sāks ar nākamo notikumu. Nekas no jau izdotā tam netiek sūtīts.',
      ),
      blocks: [
        {
          kind: 'form',
          action: w.to('save'),
          submit: x('Save the recipient', 'Сохранить получателя', 'Saglabāt saņēmēju'),
          cancel: { text: t.cancel, href: w.state('list'), kind: 'quiet' },
          fields: [
            { name: 'name', label: x('Name', 'Название', 'Nosaukums'), value: HOOK.ok, required: true },
            {
              name: 'address',
              label: n.address,
              value: OPS_IDS.recipientOk,
              type: 'url',
              code: true,
              required: true,
              hint: x('HTTPS only. The address is checked again before every delivery, and redirects are not followed.', 'Только HTTPS. Адрес проверяется заново перед каждой доставкой, перенаправления не выполняются.', 'Tikai HTTPS. Adrese tiek pārbaudīta no jauna pirms katras piegādes, un pāradresācijām netiek sekots.'),
            },
            {
              name: 'events',
              label: n.events,
              value: 'both',
              options: [
                ['both', x('Receipts and revocations', 'Квитанции и отзывы', 'Kvītis un atsaukumi')],
                ['receipts', x('Receipts', 'Квитанции', 'Kvītis')],
                ['revocations', x('Revocations', 'Отзывы', 'Atsaukumi')],
                ['incidents', x('Incidents', 'Инциденты', 'Incidenti')],
              ],
            },
            {
              name: 'contract',
              label: n.contract,
              value: 'ack',
              choices: [
                [
                  'ack',
                  x('With the ACK contract', 'С контрактом ACK', 'Ar ACK līgumu'),
                  x(
                    'The recipient stores the event and returns its ID, the digest of what it stored and the version. Only then is the event acknowledged.',
                    'Получатель сохраняет событие и возвращает его идентификатор, хеш сохранённого и версию. Только тогда событие подтверждено получателем.',
                    'Saņēmējs saglabā notikumu un atgriež tā ID, saglabātā jaucējvērtību un versiju. Tikai tad saņēmējs notikumu ir apstiprinājis.',
                  ),
                ],
                [
                  'plain',
                  n.plain,
                  x(
                    'Any 2xx answer is taken as sent. The state stays "sent, not confirmed" and never becomes an acknowledgement.',
                    'Любой ответ 2xx считается отправкой. Состояние остаётся «отправлена, не подтверждена» и подтверждением не становится.',
                    'Jebkura 2xx atbilde tiek uzskatīta par nosūtīšanu. Stāvoklis paliek «nosūtīta, nav apstiprināta» un par apstiprinājumu nekļūst.',
                  ),
                ],
              ],
            },
            {
              name: 'secret',
              label: x('Secret reference for the transport signature', 'Ссылка на секрет для транспортной подписи', 'Atsauce uz noslēpumu transporta parakstam'),
              value: 'secrets/test/ops-hook-signing',
              code: true,
              hint: x('The name of the secret, never its value. PactLatch reads the value when it signs a delivery.', 'Имя секрета, а не его значение. PactLatch читает значение, когда подписывает доставку.', 'Noslēpuma nosaukums, nekad tā vērtība. PactLatch nolasa vērtību, kad paraksta piegādi.'),
            },
          ],
        },
      ],
    }),
    'test-ok': () => ({
      title: x('Test delivery acknowledged', 'Тестовая доставка подтверждена', 'Testa piegāde apstiprināta'),
      lead: x(
        `${HOOK.ok} stored the test event and returned a digest that matches the one PactLatch sent.`,
        `${HOOK.ok} сохранил тестовое событие и вернул хеш, совпадающий с отправленным PactLatch.`,
        `${HOOK.ok} saglabāja testa notikumu un atgrieza jaucējvērtību, kas sakrīt ar PactLatch nosūtīto.`,
      ),
      marks: [[n.delivery, mark(dl.acknowledged)]],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [n.recipient, [HOOK.ok, { text: OPS_IDS.recipientOk, code: true }]],
            [x('Test event', 'Тестовое событие', 'Testa notikums'), { text: EVENTS.test, code: true }],
            [n.sent, d.now],
            [x('Digest sent', 'Отправленный хеш', 'Nosūtītā jaucējvērtība'), { text: DIGEST.sent, code: true }],
            [x('Digest returned', 'Возвращённый хеш', 'Atgrieztā jaucējvērtība'), [{ text: DIGEST.sent, code: true }, { text: x('Matches', 'Совпадает', 'Sakrīt'), tone: 'held' }]],
            [x('Cursor', 'Курсор', 'Kursors'), x('Not moved: a test event carries fictional data and is marked as a test.', 'Не сдвинут: тестовое событие несёт вымышленные данные и помечено как тест.', 'Nav pārvietots: testa notikums satur izdomātus datus un ir atzīmēts kā tests.')],
          ],
        },
      ],
      acts: { back: { text: toList, kind: 'quiet' } },
    }),
    'test-failed': () => ({
      title: x('Test delivery not acknowledged', 'Тестовая доставка не подтверждена', 'Testa piegāde nav apstiprināta'),
      lead: x(
        `Three test deliveries to ${HOOK.bad} ended in three different ways, and none is an acknowledgement. Nothing was marked as delivered.`,
        `Три тестовые доставки в ${HOOK.bad} закончились по-разному, и ни одна не стала подтверждением. Ничто не отмечено как доставленное.`,
        `Trīs testa piegādes uz ${HOOK.bad} beidzās trīs dažādos veidos, un neviena nav apstiprinājums. Nekas nav atzīmēts kā piegādāts.`,
      ),
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Another digest', 'Другой хеш', 'Cita jaucējvērtība'),
              status: missed,
              rows: [
                [n.sent, t.today('13:40 EET')],
                [n.answer, [x('An ACK with this digest', 'ACK с этим хешем', 'ACK ar šo jaucējvērtību'), { text: DIGEST.other, code: true }]],
                [x('Expected', 'Ожидался', 'Gaidīta'), { text: DIGEST.sent, code: true }],
                [t.todo, x('The recipient stored something other than what was sent. Compare what it stored with what was sent.', 'Получатель сохранил не то, что было отправлено. Сравните сохранённое с отправленным.', 'Saņēmējs saglabāja ko citu, nevis nosūtīto. Salīdziniet saglabāto ar nosūtīto.')],
              ],
            },
            {
              title: x('A 200 without the ACK contract', 'Ответ 200 без контракта ACK', 'Atbilde 200 bez ACK līguma'),
              status: missed,
              rows: [
                [n.sent, t.today('13:55 EET')],
                [n.answer, { text: 'HTTP 200 {"ok":true}', code: true }],
                [x('Missing', 'Не хватает', 'Trūkst'), fields],
                [t.todo, x('Return these three fields. A bare 200 is never taken as an acknowledgement.', 'Верните эти три поля. Просто ответ 200 подтверждением не считается никогда.', 'Atgrieziet šos trīs laukus. Tikai 200 nekad netiek uzskatīts par apstiprinājumu.')],
              ],
            },
            {
              title: x('Unreachable', 'Адрес недоступен', 'Adrese nav sasniedzama'),
              status: missed,
              rows: [
                [n.sent, t.today('14:10 EET')],
                [n.answer, x('No answer (waited 10 seconds)', 'Ответа нет (ждали 10 секунд)', 'Atbildes nav (gaidīts 10 sekundes)')],
                [t.todo, x('Check that the address answers from outside your network. A real event is retried with growing pauses; a test is not.', 'Проверьте, что адрес отвечает извне вашей сети. Настоящее событие повторяется с растущими паузами, тест — нет.', 'Pārbaudiet, vai adrese atbild ārpus jūsu tīkla. Īsts notikums tiek atkārtots ar pieaugošām pauzēm, tests ne.')],
              ],
            },
          ],
        },
      ],
      acts: { back: { text: toList, kind: 'quiet' } },
    }),
    unconfirmed: () => ({
      title: x(`${HOOK.chat} has no ACK contract`, `У ${HOOK.chat} нет контракта ACK`, `${HOOK.chat} nav ACK līguma`),
      lead: x(
        'Events are sent to it, and any 2xx answer is taken as sent. PactLatch never calls them delivered.',
        'События ему отправляются, и любой ответ 2xx считается отправкой. Доставленными PactLatch их не называет никогда.',
        'Notikumi tam tiek sūtīti, un jebkura 2xx atbilde tiek uzskatīta par nosūtīšanu. Par piegādātiem PactLatch tos nesauc nekad.',
      ),
      marks: [[n.delivery, mark(dl.sent_unconfirmed)]],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [n.recipient, [HOOK.chat, { text: CHAT_URL, code: true }]],
            [n.contract, n.plain],
            [t.state, { text: dl.sent_unconfirmed.code, code: true }],
            [x('Last sent', 'Последняя отправка', 'Pēdējoreiz nosūtīts'), [t.today('13:06 EET'), { text: 'HTTP 204', code: true }]],
            [
              x('What this means', 'Что это значит', 'Ko tas nozīmē'),
              x(
                'This is the normal state of a plain webhook. It is neither an error nor a confirmation.',
                'Для простого webhook это обычное состояние. Это не ошибка и не подтверждение.',
                'Vienkāršam webhook tas ir parasts stāvoklis. Tā nav ne kļūda, ne apstiprinājums.',
              ),
            ],
            [
              x('To get acknowledgements', 'Чтобы получать подтверждения', 'Lai saņemtu apstiprinājumus'),
              x(
                'Only a recipient with the ACK contract is acknowledged. It returns the event ID, the digest of what it stored and the version.',
                'Подтверждение даёт только получатель с контрактом ACK. Он возвращает идентификатор события, хеш сохранённого и версию.',
                'Apstiprinājumu dod tikai saņēmējs ar ACK līgumu. Tas atgriež notikuma ID, saglabātā jaucējvērtību un versiju.',
              ),
            ],
          ],
        },
      ],
      acts: { back: { text: toList, kind: 'quiet' } },
    }),
    isolated: () => ({
      title: x(`${HOOK.bad} is isolated`, `Получатель ${HOOK.bad} изолирован`, `Saņēmējs ${HOOK.bad} ir izolēts`),
      lead: x(
        'Deliveries to it stopped after repeated answers without an ACK. The other two recipients get every event as before.',
        'Доставка ему остановлена после повторных ответов без ACK. Два других получателя получают каждое событие как раньше.',
        'Piegāde tam apturēta pēc atkārtotām atbildēm bez ACK. Pārējie divi saņēmēji saņem katru notikumu kā iepriekš.',
      ),
      actsAt: 'head',
      top: [
        {
          kind: 'notice',
          title: x(`${HOOK.bad} must answer with an ACK`, `${HOOK.bad} должен отвечать ACK`, `${HOOK.bad} jāatbild ar ACK`),
          text: x(
            'It must return the event ID, the digest of what it stored and the version. Until then its receipts wait among the undelivered receipts.',
            'Он должен возвращать идентификатор события, хеш сохранённого и версию. До тех пор его квитанции ждут среди недоставленных квитанций.',
            'Tam jāatgriež notikuma ID, saglabātā jaucējvērtība un versija. Līdz tam tā kvītis gaida starp nepiegādātajām kvītīm.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: HOOK.bad,
              status: isolated,
              rows: [
                [n.address, { text: OPS_IDS.recipientBad, code: true }],
                [x('Cause', 'Причина', 'Iemesls'), x('It answers 200 without the ACK contract', 'Отвечает 200 без контракта ACK', 'Atbild 200 bez ACK līguma')],
                [n.cursor, { text: EVENTS.bad, code: true }],
              ],
              note: x(
                'Its events are kept in order from the cursor. Resending a receipt sends the original one with the same event ID and runs no operation again.',
                'Его события хранятся по порядку начиная с курсора. Повторная отправка отправляет исходную квитанцию с тем же идентификатором события и не выполняет операцию заново.',
                'Tā notikumi tiek glabāti secībā no kursora. Atkārtota sūtīšana nosūta sākotnējo kvīti ar to pašu notikuma ID un nevienu operāciju neizpilda vēlreiz.',
              ),
            },
            { title: HOOK.ok, status: receives, rows: [[n.lastAck, t.today('14:08 EET')]] },
            { title: HOOK.chat, status: unacked, rows: [[n.lastAck, notDue]] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [
              x('After 24 hours without an ACK', 'Через 24 часа без ACK', 'Pēc 24 stundām bez ACK'),
              x(`An event for ${HOOK.bad} moves to the undelivered receipts.`, `Событие для ${HOOK.bad} переходит в недоставленные квитанции.`, `Notikums saņēmējam ${HOOK.bad} pāriet uz nepiegādātajām kvītīm.`),
            ],
            [x('The results themselves', 'Сами результаты', 'Paši rezultāti'), x('Not changed: delivery never changes what happened.', 'Не меняются: доставка никогда не меняет то, что произошло.', 'Nemainās: piegāde nekad nemaina to, kas notika.')],
          ],
        },
      ],
      acts: { queue: x('See undelivered receipts', 'Открыть недоставленные', 'Atvērt nepiegādātās') },
    }),
    empty: () => ({
      title,
      blocks: [
        {
          kind: 'empty',
          title: x('No recipients', 'Получателей нет', 'Saņēmēju nav'),
          text: x(
            'A recipient is an address of yours that gets receipts and other events after an operation is recorded. Results are kept here either way. Add the first address to have them sent.',
            'Получатель — это ваш адрес, на который приходят квитанции и другие события после записи операции. Результаты хранятся здесь в любом случае. Добавьте первый адрес, чтобы они отправлялись.',
            'Saņēmējs ir jūsu adrese, uz kuru pēc operācijas ierakstīšanas nonāk kvītis un citi notikumi. Rezultāti jebkurā gadījumā glabājas šeit. Pievienojiet pirmo adresi, lai tie tiktu sūtīti.',
          ),
        },
      ],
      acts: { add },
    }),
  };
  const spec = states[state]?.();
  return spec && { ...spec, frame };
};

const notify: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const d = when(locale);
  const frame = o.frame();
  const yes = x('Yes', 'Да', 'Jā');
  const no = x('No', 'Нет', 'Nē');
  const n = {
    event: x('Event', 'Событие', 'Notikums'),
    cabinet: x('In the cabinet', 'В кабинете', 'Kabinetā'),
    email: x('Email', 'Письмо', 'E-pasts'),
    webhook: 'Webhook',
    repeats: x('Repeats', 'Повторы', 'Atkārtojumi'),
  };
  const once = {
    operation: x('One per operation', 'Одно на операцию', 'Viens uz operāciju'),
    hour: x('One per recipient an hour', 'Одно на получателя в час', 'Viens uz saņēmēju stundā'),
    day: x('One per site a day', 'Одно на сайт в сутки', 'Viens uz vietni dienā'),
    period: x('One per period', 'Одно за период', 'Viens periodā'),
    rotation: x('One per rotation', 'Одно на ротацию', 'Viens uz rotāciju'),
    update: x('One per update', 'Одно на обновление', 'Viens uz atjauninājumu'),
  };
  const to = {
    approver: x('To the one who decides', 'Тому, кто решает', 'Tam, kurš lemj'),
    operators: x('To operators', 'Операторам', 'Operatoriem'),
    admins: x('To administrators', 'Администраторам', 'Administratoriem'),
    both: x('To operators and administrators', 'Операторам и администраторам', 'Operatoriem un administratoriem'),
    owners: x('To the owner and administrators', 'Владельцу и администраторам', 'Īpašniekam un administratoriem'),
  };
  const events = {
    decision: x('A decision waits for a person', 'Решение ждёт человека', 'Lēmums gaida cilvēku'),
    unknown: x('Outcome unknown', 'Исход неизвестен', 'Iznākums nav zināms'),
    undelivered: x('A receipt was not delivered', 'Квитанция не доставлена', 'Kvīts nav piegādāta'),
    revocation: x('A revocation is not confirmed', 'Отзыв не подтверждён', 'Atsaukums nav apstiprināts'),
    quota: x('A quota reached 80%', 'Квота достигла 80%', 'Kvota sasniedza 80%'),
    rotation: x('A key rotation is planned', 'Запланирована ротация ключа', 'Plānota atslēgas rotācija'),
    incident: x('An incident was opened or updated', 'Инцидент открыт или обновлён', 'Incidents atvērts vai atjaunināts'),
  };
  const toRules = x('Back to the rules', 'К правилам', 'Atpakaļ pie noteikumiem');
  const states: Record<string, () => AppSpec> = {
    rules: () => ({
      title: x('Notification rules', 'Правила уведомлений', 'Paziņojumu noteikumi'),
      lead: x(
        'Who is told about what, and through which channel. Repeats of the same event are folded into one notice.',
        'Кому и по какому каналу сообщается о событиях. Повторы одного события сворачиваются в одно уведомление.',
        'Kam un pa kuru kanālu tiek ziņots par notikumiem. Viena notikuma atkārtojumi tiek apvienoti vienā paziņojumā.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('Rules in Test, one row per event', 'Правила среды «Тест», одна строка на событие', 'Noteikumi vidē «Tests», viena rinda katram notikumam'),
          head: [n.event, n.cabinet, n.email, n.webhook, n.repeats],
          rows: [
            { cells: [{ text: events.decision, note: to.approver }, yes, yes, no, once.operation] },
            { cells: [{ text: events.unknown, note: to.operators }, yes, yes, HOOK.ok, once.operation] },
            { cells: [{ text: events.undelivered, note: to.operators }, yes, no, HOOK.ok, once.hour] },
            { cells: [{ text: events.revocation, note: to.both }, yes, yes, HOOK.ok, once.day] },
            { cells: [{ text: events.quota, note: to.owners }, yes, yes, no, once.period] },
            { cells: [{ text: events.rotation, note: to.admins }, yes, yes, no, once.rotation] },
            { cells: [{ text: events.incident, note: to.operators }, yes, yes, HOOK.ok, once.update] },
          ],
        },
        {
          kind: 'text',
          text: x(
            'A notice opens a page behind sign-in and carries no full details. No call, voice code or sound is ever required.',
            'Уведомление открывает страницу после входа и не содержит полных реквизитов. Звонок, голосовой код или звук не обязательны никогда.',
            'Paziņojums atver lapu aiz pierakstīšanās un nesatur pilnus rekvizītus. Zvans, balss kods vai skaņa nekad nav obligāti.',
          ),
        },
        { kind: 'head', text: x('Change one rule', 'Изменить одно правило', 'Mainīt vienu noteikumu') },
        {
          kind: 'form',
          action: w.to('save'),
          submit: x('Save the rule', 'Сохранить правило', 'Saglabāt noteikumu'),
          fields: [
            { name: 'event', label: n.event, value: 'undelivered', options: Object.entries(events).map(([id, text]): [string, string] => [id, text]) },
            { name: 'cabinet', label: n.cabinet, value: 'yes', options: [['yes', yes], ['no', no]] },
            { name: 'email', label: n.email, value: 'yes', options: [['yes', yes], ['no', no]] },
            { name: 'webhook', label: n.webhook, value: 'ops', options: [['', no], ['ops', HOOK.ok]] },
            { name: 'repeats', label: n.repeats, value: 'hour', options: [['operation', once.operation], ['hour', once.hour], ['day', once.day]] },
          ],
        },
      ],
      acts: { status: x('See delivery status', 'Открыть статус доставки', 'Atvērt piegādes statusu') },
    }),
    saved: () => ({
      title: x('The rule is saved', 'Правило сохранено', 'Noteikums saglabāts'),
      lead: x(
        'From now on operators also get an email when a receipt is not delivered. Notices that were already sent are not sent again.',
        'Теперь операторы получают и письмо, когда квитанция не доставлена. Уже отправленные уведомления повторно не отправляются.',
        'Turpmāk operatori saņem arī e-pastu, kad kvīts nav piegādāta. Jau nosūtītie paziņojumi netiek sūtīti atkārtoti.',
      ),
      blocks: [
        {
          kind: 'compare',
          caption: events.undelivered,
          cols: [x('Before', 'Было', 'Iepriekš'), x('Now', 'Стало', 'Tagad')],
          same: x('Before and now', 'Было и стало', 'Iepriekš un tagad'),
          rows: [
            { term: n.cabinet, both: yes },
            { term: n.email, a: no, b: yes, changed: true, why: x(`Changed by ${STAFF.admin} at 14:10 EET`, `Изменила ${STAFF.admin} в 14:10 EET`, `Mainīja ${STAFF.admin} 14:10 EET`) },
            { term: n.webhook, both: HOOK.ok },
            { term: n.repeats, both: once.hour },
          ],
        },
        { kind: 'facts', rows: [[x('Applies to', 'Действует для', 'Attiecas uz'), x('Events from this moment on', 'Событий с этого момента', 'Notikumiem no šī brīža')], [t.when, d.now], [t.record, t.audit]] },
      ],
      acts: { back: { text: toRules, kind: 'quiet' } },
    }),
    status: () => ({
      title: x('Notification delivery status', 'Статус доставки уведомлений', 'Paziņojumu piegādes statuss'),
      lead: x(
        'Each notice and each channel has its own state. A letter that a mail server accepted is not yet a letter that a person read.',
        'У каждого уведомления и каждого канала своё состояние. Письмо, принятое почтовым сервером, ещё не письмо, прочитанное человеком.',
        'Katram paziņojumam un katram kanālam ir savs stāvoklis. Vēstule, ko pieņēmis pasta serveris, vēl nav vēstule, ko izlasījis cilvēks.',
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('One email came back', 'Одно письмо вернулось', 'Viena vēstule atgriezās'),
          text: x(
            `The notice about the quota did not reach alex@${ORG.domain}. The same notice waits in the cabinet of ${STAFF.owner}, where it is read after sign-in. Check the address in the account settings.`,
            `Уведомление о квоте не дошло до alex@${ORG.domain}. То же уведомление ждёт в кабинете пользователя ${STAFF.owner}, где его читают после входа. Проверьте адрес в настройках учётной записи.`,
            `Paziņojums par kvotu nesasniedza alex@${ORG.domain}. Tas pats paziņojums gaida lietotāja ${STAFF.owner} kabinetā, kur to lasa pēc pierakstīšanās. Pārbaudiet adresi konta iestatījumos.`,
          ),
        },
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('Notices sent on 29 Dec 2026, the newest first', 'Уведомления за 29 декабря 2026, сначала новые', '2026. gada 29. decembra paziņojumi, jaunākie vispirms'),
          head: [x('Notice', 'Уведомление', 'Paziņojums'), x('Channel', 'Канал', 'Kanāls'), x('To', 'Кому', 'Kam'), t.state, x('How it is known', 'Откуда известно', 'Kā zināms')],
          rows: [
            { cells: [{ text: events.incident, note: OPS_IDS.incident }, n.cabinet, STAFF.operator, { text: x('Queued', 'В очереди', 'Rindā'), tone: 'open' }, x('In the queue since 14:10 EET', 'В очереди с 14:10 EET', 'Rindā kopš 14:10 EET')] },
            { cells: [{ text: events.quota, note: to.owners }, n.email, `alex@${ORG.domain}`, { text: x('Bounced', 'Возвращено', 'Atgriezts'), tone: 'alert' }, x('Address refused, 14:09 EET', 'Адрес отклонён, 14:09 EET', 'Adrese noraidīta, 14:09 EET')] },
            { cells: [{ text: events.revocation, note: SERVICES.hotel.name }, n.email, `mara@${ORG.domain}`, { text: x('Deferred', 'Отложено', 'Atlikts'), tone: 'open' }, x('Next attempt 14:25 EET, in 15 min', 'Следующая попытка 14:25 EET, через 15 мин', 'Nākamais mēģinājums 14:25 EET, pēc 15 min')] },
            { cells: [{ text: events.unknown, note: OPS_IDS.storesLate }, n.cabinet, STAFF.operator, { text: x('Delivered', 'Доставлено', 'Piegādāts'), tone: 'held' }, x('Opened, 12:46 EET', 'Открыто, 12:46 EET', 'Atvērts, 12:46 EET')] },
            { cells: [{ text: events.unknown, note: OPS_IDS.storesLate }, n.email, `elin@${ORG.domain}`, { text: x('Accepted', 'Принято', 'Pieņemts'), tone: 'open' }, x('Mail server accepted, 12:45 EET', 'Принято сервером, 12:45 EET', 'Serveris pieņēma, 12:45 EET')] },
            { cells: [{ text: events.unknown, note: OPS_IDS.storesLate }, n.webhook, HOOK.ok, { text: x('Delivered', 'Доставлено', 'Piegādāts'), tone: 'held' }, x('ACK, digest matches, 12:44 EET', 'ACK, хеш совпал, 12:44 EET', 'ACK, jaucējvērtība sakrīt, 12:44 EET')] },
          ],
          pager: { label: x('Pages', 'Страницы', 'Lapas'), said: x('Rows 1 to 6 of 212', 'Строки 1–6 из 212', 'Rindas 1.–6. no 212'), next: { text: x('Next 6', 'Следующие 6', 'Nākamās 6'), href: w.state('status') } },
        },
        o.demo,
      ],
      acts: { back: { text: toRules, kind: 'quiet' } },
    }),
  };
  const spec = states[state]?.();
  return spec && { ...spec, frame };
};

const quotas: AppBuild = (state, locale) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const frame = o.frame();
  const LIMIT = 120;
  const pct = (part: number) => x(`${part}% of the limit`, `${part}% предела`, `${part}% no robežas`);
  const meter = (commands: number, more: Meter['rows'] = []): Block => ({
    kind: 'meter',
    caption: x(
      'Use in Test on 29 Dec 2026, as of 14:10 EET. The tick on each bar is the warning at 80%.',
      'Использование в среде «Тест» 29 декабря 2026, на 14:10 EET. Отметка на каждой шкале — предупреждение при 80%.',
      'Izlietojums vidē «Tests» 2026. gada 29. decembrī, plkst. 14:10 EET. Atzīme uz katras joslas ir brīdinājums pie 80%.',
    ),
    head: o.meterHead,
    rows: [
      {
        name: x('Commands in the present minute', 'Команды за текущую минуту', 'Komandas pašreizējā minūtē'),
        value: String(commands),
        limit: String(LIMIT),
        share: commands / LIMIT,
        ticks: [0.8],
        basis: o.basis.fact,
        note: pct(Math.round((commands / LIMIT) * 100)),
      },
      { name: x('Bytes of requests today', 'Объём запросов за сегодня', 'Pieprasījumu apjoms šodien'), value: x('212 MiB', '212 МиБ', '212 MiB'), limit: x('1024 MiB', '1024 МиБ', '1024 MiB'), share: 212 / 1024, ticks: [0.8], basis: o.basis.fact, note: pct(21) },
      { name: x('Operations running at once', 'Операции, выполняемые одновременно', 'Vienlaikus izpildāmās operācijas'), value: '6', limit: '20', share: 0.3, ticks: [0.8], basis: o.basis.fact, note: pct(30) },
      ...more,
    ],
  });
  const rules: Block = {
    kind: 'facts',
    rows: [
      [x('At 80%', 'При 80%', 'Pie 80%'), x('The owner and the administrators are told once per period. Nothing is refused.', 'Владельцу и администраторам сообщается один раз за период. Ничто не отклоняется.', 'Īpašniekam un administratoriem tiek paziņots vienreiz periodā. Nekas netiek noraidīts.')],
      [x('At 100%', 'При 100%', 'Pie 100%'), x('New requests are refused before admission with a time to retry. Accepted ones finish.', 'Новые запросы отклоняются до приёма, с указанием времени повтора. Принятые завершаются.', 'Jauni pieprasījumi tiek noraidīti pirms pieņemšanas, norādot atkārtošanas laiku. Pieņemtie tiek pabeigti.')],
      [
        x('Who sets the limits', 'Кто задаёт пределы', 'Kas nosaka robežas'),
        x(
          'Whoever runs the installation: the cloud operator in a managed cloud, the owner of a self-hosted installation.',
          'Тот, кто отвечает за установку: оператор облака в управляемом облаке, владелец своей установки.',
          'Tas, kurš uztur instalāciju: mākoņa operators pārvaldītā mākonī, pašu instalācijas īpašnieks.',
        ),
      ],
    ],
  };
  const states: Record<string, () => AppSpec> = {
    usage: () => ({
      title: x('Quotas', 'Квоты', 'Kvotas'),
      lead: x(
        'Commands, bytes and concurrency in Test. All three are below 80% of their limits.',
        'Команды, байты и одновременность в среде «Тест». Все три показателя ниже 80% своих пределов.',
        'Komandas, baiti un vienlaicīgums vidē «Tests». Visi trīs rādītāji ir zem 80% no savām robežām.',
      ),
      blocks: [meter(42), rules, o.demo],
    }),
    'near-limit': () => ({
      title: x('A quota is at 80 percent', 'Квота достигла 80 процентов', 'Kvota sasniegusi 80 procentus'),
      lead: x(
        'Commands in the present minute reached 96 of 120, which is 80% of the limit. Nothing is refused yet.',
        'Число команд за текущую минуту достигло 96 из 120, это 80% предела. Пока ничто не отклоняется.',
        'Komandu skaits pašreizējā minūtē sasniedza 96 no 120, tas ir 80% no robežas. Pagaidām nekas netiek noraidīts.',
      ),
      top: [
        {
          kind: 'notice',
          title: x('At 120 a minute new requests are refused', 'При 120 в минуту новые запросы отклоняются', 'Pie 120 minūtē jauni pieprasījumi tiek noraidīti'),
          text: x(
            `Slow the client down, or ask whoever runs the installation for a higher limit. ${STAFF.owner} and ${STAFF.admin} were told once, at 14:09 EET.`,
            `Замедлите клиент или попросите того, кто отвечает за установку, поднять предел. ${STAFF.owner} и ${STAFF.admin} получили одно сообщение в 14:09 EET.`,
            `Palēniniet klientu vai lūdziet instalācijas uzturētājam paaugstināt robežu. ${STAFF.owner} un ${STAFF.admin} saņēma vienu paziņojumu 14:09 EET.`,
          ),
        },
      ],
      blocks: [meter(96), rules, o.demo],
    }),
    exceeded: () => ({
      title: x('The command limit is reached', 'Предел команд достигнут', 'Komandu robeža ir sasniegta'),
      lead: x(
        'New requests are refused before admission, each with the time to retry. The requests accepted in this minute finish, and their results stay readable.',
        'Новые запросы отклоняются до приёма, каждый с временем повтора. Запросы, принятые в эту минуту, завершаются, их результаты остаются доступны для чтения.',
        'Jauni pieprasījumi tiek noraidīti pirms pieņemšanas, katrs ar atkārtošanas laiku. Šajā minūtē pieņemtie pieprasījumi tiek pabeigti, un to rezultāti paliek lasāmi.',
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Retry after 14:11:00 EET, in 38 seconds', 'Повторить можно после 14:11:00 EET, через 38 секунд', 'Atkārtot var pēc 14:11:00 EET, pēc 38 sekundēm'),
          text: x(
            'Each refusal answers 429 with Retry-After. A refused request had no effect and is not counted as a success.',
            'Каждый отказ приходит с кодом 429 и заголовком Retry-After. Отклонённый запрос ни на что не повлиял и успехом не считается.',
            'Katrs atteikums atbild ar 429 un Retry-After. Noraidīts pieprasījums neko neietekmēja un netiek skaitīts kā veiksmīgs.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('New commands', 'Новые команды', 'Jaunas komandas'), [{ text: x('Refused before admission', 'Отклоняются до приёма', 'Tiek noraidītas pirms pieņemšanas'), tone: 'alert' }, { text: '429, Retry-After: 38', code: true }]],
            [x('Accepted operations', 'Принятые операции', 'Pieņemtās operācijas'), { text: x('Finish', 'Завершаются', 'Tiek pabeigtas'), tone: 'held' }],
            [x('Reading results, receipts and delivery', 'Чтение результатов, квитанции и доставка', 'Rezultātu lasīšana, kvītis un piegāde'), t.keeps],
            [x('Revoking access', 'Отзыв доступа', 'Piekļuves atsaukšana'), t.keeps],
          ],
        },
        meter(LIMIT, [
          {
            name: x('Requests refused in this minute', 'Запросы, отклонённые в эту минуту', 'Šajā minūtē noraidītie pieprasījumi'),
            value: '17',
            limit: t.none,
            basis: o.basis.fact,
            note: x('Not counted as successes', 'Успехами не считаются', 'Netiek skaitīti kā veiksmīgi'),
          },
        ]),
        o.demo,
      ],
    }),
  };
  const spec = states[state]?.();
  return spec && { ...spec, frame };
};

export const d05b: Record<string, Entry> = {
  'D05-AGENT-APPS': { build: apps, frame: 'console', nav: 'apps', base: 'list', noun: ['the agent applications', 'приложения агентов', 'aģentu lietotnes'], part: ['The last use of each application', 'последнее использование каждого приложения', 'katras lietotnes pēdējā izmantošana'] },
  'D05-CREDENTIALS': { build: credentials, frame: 'console', nav: 'credentials', base: 'list', noun: ['the credentials', 'учётные данные', 'akreditācijas dati'], part: ['The last use of each credential', 'последнее использование каждого ключа доступа', 'katras piekļuves atslēgas pēdējā izmantošana'] },
  'D05-SIGNING-KEYS': { build: keys, frame: 'console', nav: 'keys', base: 'active', noun: ['the signing keys', 'ключи подписи', 'parakstīšanas atslēgas'], part: ['The state of the key service', 'состояние службы ключей', 'atslēgu dienesta stāvoklis'] },
  'D05-SUBSCRIPTIONS': { build: recipients, frame: 'console', nav: 'recipients', base: 'list', noun: ['the event recipients', 'получатели событий', 'notikumu saņēmēji'], part: ['The last ACK of each recipient', 'последний ACK каждого получателя', 'katra saņēmēja pēdējais ACK'] },
  'D05-NOTIFY': { build: notify, frame: 'console', nav: 'notify', base: 'rules', noun: ['the notification rules', 'правила уведомлений', 'paziņojumu noteikumi'], part: ['The delivery status', 'статус доставки', 'piegādes statuss'] },
  'D05-QUOTAS': { build: quotas, frame: 'console', nav: 'quotas', base: 'usage', noun: ['the quotas', 'квоты', 'kvotas'], part: ['The present use', 'текущее использование', 'pašreizējais izlietojums'] },
};
