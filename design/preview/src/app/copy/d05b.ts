// D05, the administrator's objects: agent applications, credentials, receipt signing keys, event recipients, notification rules and quotas.
// Every name, identifier, address and number is fictional. A secret shown here is a sample that opens nothing.
import type { Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Row } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import { when } from './common';
import { COPY, held, recall, silent, takenBack, unsent } from './d05c';
import { deal, mark } from './deal';
import { IDS, OPS_IDS, ORG, SERVICES, STAFF, ops } from './ops';

const APPS = {
  desk: { name: 'Ledger desktop', id: 'app_ledger_desk' },
  service: { name: 'Ledger service', id: 'app_ledger_svc' },
  script: { name: 'Stock check script', id: 'app_stock_check' },
  fresh: { name: 'Report builder', id: 'app_report_builder' },
};
const AUDIENCE = `https://api.pactlatch.example/${ORG.slug}/test`;
const MCP_URL = `https://mcp.pactlatch.example/${ORG.slug}/test`;
const REDIRECTS = ['http://127.0.0.1:8765/callback', `https://reports.${ORG.domain}/callback`];
const STDIO = JSON.stringify({ mcpServers: { pactlatch: { command: 'pactlatch', args: ['mcp', '--client-id', APPS.fresh.id, '--audience', AUDIENCE] } } }, null, 2);
const SCRIPT = `pactlatch propose --action ${SERVICES.stores.action} --input request.json`;

const CRED = { fresh: 'cred_test_ct_42', erp: 'cred_test_erp_12', gone: 'cred_test_dev_03' };
// Samples: the word EXAMPLE and the tail say so in the value itself.
const SAMPLE = { fresh: 'plt_test_EXAMPLE_no_secret_42', rotated: 'plt_test_EXAMPLE_no_secret_41' };
const CI = `ci.${ORG.domain}`;
const JOBS = ['contract-tests', 'nightly-readback'];

const KID = { next: 'kid_2027_01', old: ['kid_2026_08', 'kid_2026_05'] };
const ALGORITHM = 'EdDSA (Ed25519)';
const KEY_SET = `https://keys.pactlatch.example/${ORG.slug}/receipts.json`;

const HOOK = { ok: 'Ops hook', bad: 'ERP', chat: 'Team chat', fresh: 'Receipt archive' };
const ARCHIVE_URL = `https://archive.${ORG.domain}/pactlatch`;
const CHAT_URL = `https://chat.${ORG.domain}/hooks/ops`;
const EVENTS = { bad: 'evt_3n7h4c', chat: 'evt_3n9m2d', test: 'evt_test_8k2d', testFresh: 'evt_test_8k2e', testBad: 'evt_test_8k3f' };
const DIGEST = { sent: 'sha256:5e1c…9b40', other: 'sha256:a3f7…02d6' };
const bare = (url: string) => url.replace('https://', '');
const mail = (name: string) => `${name.split(' ')[0].toLowerCase()}@${ORG.domain}`;

type Meter = Extract<Block, { kind: 'meter' }>;

const words = (locale: Locale) => {
  const x = say3(locale);
  return {
    named: (name: string, id: string, href?: string): Cell[] => [{ text: name, href }, { text: id, code: true }],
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
    today: (time: string) => x(`29 Dec 2026, ${time}`, `29 декабря 2026, ${time}`, `2026. gada 29. decembrī, ${time}`),
    silence: { 'not-sent': x('No answer came', 'Ответа не было', 'Atbildes nebija') },
    keeps: { text: x('Keeps working', 'Продолжает работать', 'Turpina darboties'), tone: 'held' } as Cell,
  };
};

const apps: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const frame = ops(locale).frame();
  const title = x('Agent applications', 'Приложения агентов', 'Aģentu lietotnes');
  const register = x('Register an application', 'Зарегистрировать приложение', 'Reģistrēt lietotni');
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
  const active: Cell = { text: x('Active', 'Активно', 'Aktīva'), tone: 'lit' };
  const suspended = (since: string): Cell => ({ text: x('Suspended', 'Приостановлено', 'Apturēta'), tone: 'open', note: since });
  // The applications as a list. off: those suspended, each with the time; more: a row that was just added.
  const list = (off: Partial<Record<'desk' | 'script', string>>, to: { app?: string; script?: string } = {}, more: Row[] = []): AppSpec => ({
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
        caption: x(`${3 + more.length} agent applications in Test`, `Приложений агентов в тестовой среде: ${3 + more.length}`, `Aģentu lietotnes testa vidē: ${3 + more.length}`),
        head: [x('Application', 'Приложение', 'Lietotne'), n.way, n.scopes, x('Last used', 'Использовано', 'Izmantota'), t.state],
        rows: [
          ...more,
          { cells: [t.named(APPS.desk.name, APPS.desk.id, to.app), ways.stdio, sets.propose, { text: t.today(state === 'stale' ? '13:05 EET' : '14:05 EET'), part: true }, off.desk ? suspended(off.desk) : active] },
          { cells: [t.named(APPS.service.name, APPS.service.id), ways.http, sets.execute, { text: t.today(state === 'stale' ? '13:12 EET' : '13:58 EET'), part: true }, active] },
          { cells: [t.named(APPS.script.name, APPS.script.id, to.script), ways.script, sets.read, { text: x('27 Dec 2026', '27 декабря 2026', '2026. gada 27. decembrī'), part: true }, off.script ? suspended(off.script) : active] },
        ],
      },
    ],
  });
  const since = x('Since 28 Dec 2026', 'С 28 декабря 2026', 'Kopš 2026. gada 28. decembra');
  const states: Record<string, () => AppSpec> = {
    list: () => list({ script: since }, { app: w.to('open'), script: w.state('suspended') }),
    'list-registered': () => list({ script: since }, { app: w.to('open'), script: w.state('suspended') }, [{ cells: [t.named(APPS.fresh.name, APPS.fresh.id), ways.stdio, sets.propose, x('Not used yet', 'Ещё не использовалось', 'Vēl nav izmantota'), active] }]),
    'list-resumed': () => list({}, { app: w.to('open') }),
    'list-suspended': () => ({
      ...list({ desk: d.now, script: since }, { app: w.to('open'), script: w.state('suspended') }),
      top: [{ kind: 'notice', title: x(`${APPS.desk.name} is suspended`, `Приостановлено: ${APPS.desk.name}`, `Apturēta: ${APPS.desk.name}`), text: x(`Suspended by ${STAFF.admin} on ${d.now}. Its new requests are refused. What it already started runs to its end.`, `Приостановка: ${STAFF.admin}, ${d.now}. Новые запросы получают отказ, уже начатое идёт до конца.`, `Apturēja ${STAFF.admin}, ${d.now}. Jauni pieprasījumi tiek atteikti, jau sāktais turpinās līdz galam.`) }],
    }),
    register: () => ({
      title: x('Register an agent application', 'Регистрация приложения агента', 'Aģenta lietotnes reģistrācija'),
      lead: x(
        'Test environment. Registration gives the application an identifier and scopes, and no access that a person has not approved.',
        'Среда «Тест». Регистрация даёт приложению идентификатор и области доступа, но не даёт доступа, который не одобрил человек.',
        'Vide «Tests». Reģistrācija dod lietotnei identifikatoru un piekļuves tvērumus, bet ne piekļuvi, ko nav apstiprinājis cilvēks.',
      ),
      events: { 'not-sent': x('No answer came', 'Ответа не было', 'Atbildes nebija') },
      blocks: [
        {
          kind: 'form',
          action: w.to('save'),
          submit: x('Register', 'Зарегистрировать', 'Reģistrēt'),
          cancel: { text: t.cancel, href: w.state('list'), kind: 'quiet' },
          fields: [
            { name: 'name', label: x('Name', 'Название', 'Nosaukums'), value: APPS.fresh.name, required: true },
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
      title: x(`Connect ${APPS.fresh.name}`, `Подключение ${APPS.fresh.name}`, `${APPS.fresh.name} pievienošana`),
      lead: x(
        `${APPS.fresh.name} is registered. A public client has no secret: it signs in with PKCE, and a person approves on a PactLatch page.`,
        `Приложение ${APPS.fresh.name} зарегистрировано. У публичного клиента нет секрета: он входит по PKCE, а одобряет человек на странице PactLatch.`,
        `Lietotne ${APPS.fresh.name} ir reģistrēta. Publiskam klientam nav noslēpuma: tas pierakstās ar PKCE, un apstiprina cilvēks PactLatch lapā.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Client ID', 'Идентификатор клиента', 'Klienta ID'), { text: APPS.fresh.id, code: true }],
            [n.audience, { text: AUDIENCE, code: true }],
            [n.redirects, REDIRECTS.map((text) => ({ text, code: true }))],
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
    active: () => ({
      title: APPS.desk.name,
      lead: x(`It may ask for actions of ${ORG.name} within its scopes. A person approves each proposal outside the model.`, `Оно может просить о действиях ${ORG.name} в пределах своих областей доступа. Каждое предложение одобряет человек вне модели.`, `Tā drīkst lūgt ${ORG.name} darbības savu tvērumu robežās. Katru priekšlikumu apstiprina cilvēks ārpus modeļa.`),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.state, active],
            [x('Client ID', 'ID клиента', 'Klienta ID'), { text: APPS.desk.id, code: true }],
            [n.way, ways.stdio],
            [n.scopes, sets.propose],
            [x('Last used', 'Использовано', 'Izmantota'), t.today('14:05 EET')],
          ],
        },
      ],
      acts: { suspend: { text: x('Suspend it', 'Приостановить', 'Apturēt'), kind: 'plain' }, back: { text: toList, kind: 'quiet' } },
    }),
    'suspend-confirm': () => ({
      ...states.active(),
      dialog: {
        title: x(`Suspend ${APPS.desk.name}?`, `Приостановить ${APPS.desk.name}?`, `Apturēt ${APPS.desk.name}?`),
        ends: [
          [x('New requests', 'Новые запросы', 'Jauni pieprasījumi'), x('Refused at once, with the reason', 'Получают отказ сразу, с причиной', 'Tiek atteikti uzreiz, ar iemeslu')],
          [x('Operations it already started', 'Уже начатые операции', 'Jau sāktās operācijas'), x('Run to their end, and the results stay readable', 'Идут до конца, результаты остаются доступны', 'Turpinās līdz galam, rezultāti paliek lasāmi')],
          [x('Registration, grants, history', 'Регистрация, поручения, история', 'Reģistrācija, pilnvarojumi, vēsture'), x('Kept', 'Сохраняются', 'Paliek')],
          [x('To undo', 'Чтобы отменить', 'Lai atceltu'), x('Resume it here', 'Возобновите его здесь', 'Atsāciet to šeit')],
          [t.right, 'agent_apps.manage'],
        ],
        field: { label: x('Reason', 'Причина', 'Iemesls'), hint: x('Required. Kept in the audit log.', 'Обязательно. Остаётся в журнале аудита.', 'Obligāti. Paliek audita žurnālā.'), area: true },
      },
      acts: {
        confirm: { text: x('Suspend the application', 'Приостановить приложение', 'Apturēt lietotni'), kind: 'ink', says: x('Its new requests are refused at once. You can resume it here.', 'Новые запросы сразу получают отказ. Возобновить можно здесь.', 'Jauni pieprasījumi uzreiz tiek atteikti. Atsākt var šeit.') },
        keep: { text: x('Keep it active', 'Оставить активным', 'Atstāt aktīvu'), kind: 'quiet', says: x('Nothing changes. Its requests are accepted.', 'Ничего не меняется. Запросы принимаются.', 'Nekas nemainās. Pieprasījumi tiek pieņemti.'), focus: true },
      },
      events: t.silence,
    }),
    'suspend-not-sent': () =>
      silent(locale, w, {
        object: APPS.desk.name,
        frame,
        request: x('Suspend the application', 'Приостановить приложение', 'Apturēt lietotni'),
        by: STAFF.admin,
        known: [t.state, x('Active', 'Активно', 'Aktīva')],
        back: x('If it arrived, the application is active again. Requests refused in between are not repeated.', 'Если запрос дошёл, приложение снова активно. Отклонённые за это время запросы не повторяются.', 'Ja tas ir saņemts, lietotne atkal ir aktīva. Pa to laiku atteiktie pieprasījumi netiek atkārtoti.'),
      }),
    'suspend-withdrawn': () => takenBack(locale, states.active()),
    'desk-suspended': () => ({
      title: x(`${APPS.desk.name} is suspended`, `Приложение ${APPS.desk.name} приостановлено`, `Lietotne ${APPS.desk.name} ir apturēta`),
      lead: x('Its new requests are refused. What it already started runs to its end.', 'Новые запросы получают отказ. Уже начатое идёт до конца.', 'Jauni pieprasījumi tiek atteikti. Jau sāktais turpinās līdz galam.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Suspended by', 'Кто приостановил', 'Kas apturēja'), [STAFF.admin, d.now]],
            [x('Client ID', 'Идентификатор клиента', 'Klienta ID'), { text: APPS.desk.id, code: true }],
            [x('Registration, grants, history', 'Регистрация, поручения, история', 'Reģistrācija, pilnvarojumi, vēsture'), x('Kept', 'Сохраняются', 'Paliek')],
          ],
        },
      ],
      acts: { resume: x('Resume the application', 'Возобновить приложение', 'Atsākt lietotni'), back: { text: toList, kind: 'quiet' } },
    }),
    'desk-resumed': () => ({
      ...states.active(),
      top: [{ kind: 'notice', title: x(`${APPS.desk.name} works again`, `${APPS.desk.name} снова работает`, `${APPS.desk.name} atkal darbojas`), text: x(`Resumed by ${STAFF.admin} on ${d.now}. Requests refused in between are not repeated.`, `Возобновление: ${STAFF.admin}, ${d.now}. Отклонённые за это время запросы не повторяются.`, `Atsāka ${STAFF.admin}, ${d.now}. Pa to laiku atteiktie pieprasījumi netiek atkārtoti.`) }],
    }),
    'register-not-sent': () => recall(locale, w, unsent(locale, w.pair, states.register()), x('Withdraw: if the registration arrived, it is deleted.', 'Отзыв: если регистрация дошла, она удаляется.', 'Atsaukšana: ja reģistrācija ir saņemta, tā tiek dzēsta.')),
    'register-withdrawn': () => takenBack(locale, states.list()),
    suspended: () => ({
      title: x(`${APPS.script.name} is suspended`, `Приложение ${APPS.script.name} приостановлено`, `Lietotne ${APPS.script.name} ir apturēta`),
      lead: x(
        `You suspended it on ${d.yesterday}. It can ask for nothing until a person with the right agent_apps.manage resumes it. In Test you hold that right.`,
        `Вы приостановили его ${d.yesterday}. Оно ни о чём не может просить, пока его не возобновит человек с правом agent_apps.manage. В среде «Тест» это право у вас есть.`,
        `Jūs to apturējāt ${d.yesterday}. Tā neko nevar lūgt, līdz to atsāk cilvēks ar tiesībām agent_apps.manage. Vidē «Tests» šīs tiesības jums ir.`,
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
              [{ text: x('Run to their end', 'Идут до конца', 'Turpinās līdz galam'), tone: 'held' }, x('Their results stay readable.', 'Их результаты остаются доступны для чтения.', 'To rezultāti paliek lasāmi.')],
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
      acts: { resume: x('Resume the application', 'Возобновить приложение', 'Atsākt lietotni'), back: { text: toList, kind: 'quiet' } },
      events: t.silence,
    }),
    'resume-not-sent': () =>
      silent(locale, w, {
        object: APPS.script.name,
        frame,
        request: x('Resume the application', 'Возобновить приложение', 'Atsākt lietotni'),
        by: STAFF.admin,
        known: [t.state, x('Suspended', 'Приостановлено', 'Apturēta')],
        back: x('If it arrived, the application is suspended again.', 'Если запрос дошёл, приложение снова приостанавливается.', 'Ja tas ir saņemts, lietotne atkal tiek apturēta.'),
        kind: 'primary',
      }),
    'resume-withdrawn': () => takenBack(locale, states.suspended()),
    resumed: () => ({
      title: x(`${APPS.script.name} works again`, `Приложение ${APPS.script.name} снова работает`, `Lietotne ${APPS.script.name} atkal darbojas`),
      lead: x(
        'Its requests are accepted again, with the same identifier and the same scopes. Nothing that was refused while it was suspended is repeated.',
        'Его запросы снова принимаются, идентификатор и области доступа прежние. Ничто из отклонённого за время приостановки не повторяется.',
        'Tās pieprasījumi atkal tiek pieņemti ar to pašu identifikatoru un tiem pašiem piekļuves tvērumiem. Nekas no apturēšanas laikā noraidītā netiek atkārtots.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.state, active],
            [x('Resumed by', 'Кто возобновил', 'Kas atsāka'), [STAFF.admin, d.now]],
            [x('Suspended', 'Было приостановлено', 'Bija apturēta'), x(`From ${d.yesterday} until now, by ${STAFF.admin}`, `С ${d.yesterday} до этого момента, ${STAFF.admin}`, `No ${d.yesterday} līdz šim brīdim, ${STAFF.admin}`)],
            [x('Grants and decisions', 'Поручения и решения', 'Pilnvarojumi un lēmumi'), x('Unchanged: resuming gives no access a person has not approved', 'Без изменений: возобновление не даёт доступа, который не одобрил человек', 'Bez izmaiņām: atsākšana nedod piekļuvi, ko nav apstiprinājis cilvēks')],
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
  const spec = state === 'stale' || state === 'offline' ? held(locale, w, state, list({ script: since }), SAID['D05-AGENT-APPS']) : states[state]?.();
  return spec && { ...spec, frame };
};

const credentials: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const frame = ops(locale).frame();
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
  const active: Cell = { text: x('Active', 'Активен', 'Aktīva'), tone: 'lit' };
  const create = x('Create a credential', 'Создать ключ доступа', 'Izveidot atslēgu');
  const toList = x('Back to credentials', 'К учётным данным', 'Atpakaļ pie atslēgām');
  const notBack = x('A request not carried out yet is taken back. A revoked key is not brought back.', 'Ещё не выполненный запрос отменяется. Отозванный ключ не восстанавливается.', 'Vēl neizpildīts pieprasījums tiek atcelts. Atsauktu atslēgu neatjauno.');
  const rotateIt = { text: x(`Rotate ${name}`, `Сменить ${name}`, `Nomainīt ${name}`), kind: 'plain' as const };
  const revokeIt = { text: x(`Revoke ${name}`, `Отозвать ${name}`, `Atsaukt ${name}`), kind: 'plain' as const };
  // The list as it stands before an act and right after one. ended: the replaced key was revoked too.
  type View = 'now' | 'created' | 'rotated' | 'ended' | 'revoked';
  const body = (view: View = 'now'): Block[] => {
    const term = x('until 29 Mar 2027', 'до 29 марта 2027', 'līdz 2027. gada 29. martam');
    const ended = (note: string): Cell => ({ text: x('Revoked', 'Отозван', 'Atsaukta'), tone: 'over', note });
    const ci: Record<View, Cell> = {
      now: active,
      created: active,
      rotated: { text: x('Replaced, still works', 'Заменён, ещё действует', 'Nomainīta, vēl darbojas'), tone: 'open', note: x(`until ${d.until}`, `до ${d.until}`, `līdz ${d.until}`) },
      revoked: ended(d.now),
      ended: ended(d.now),
    };
    const rows: Row[] = [
      ...(view === 'created' ? [{ cells: [t.named('Contract tests', CRED.fresh), scopes.tests, { text: d.now, note: term }, x('Not used yet', 'Ещё не использован', 'Vēl nav izmantota'), active] }] : []),
      ...(view === 'rotated' || view === 'ended' ? [{ cells: [t.named(name, next), scopes.tests, { text: d.now, note: term }, x('Not used yet', 'Ещё не использован', 'Vēl nav izmantota'), active] }] : []),
      { cells: [t.named(name, old), scopes.tests, view === 'rotated' || view === 'ended' ? d.registered : { text: d.registered, note: x('until 1 Feb 2027', 'до 1 февраля 2027', 'līdz 2027. gada 1. februārim') }, { text: t.today(state === 'stale' ? '13:02 EET' : '14:02 EET'), part: true }, ci[view]] },
      { cells: [t.named('ERP sync', CRED.erp), scopes.read, { text: x('12 Nov 2026', '12 ноября 2026', '2026. gada 12. novembrī'), note: x('until 10 Feb 2027', 'до 10 февраля 2027', 'līdz 2027. gada 10. februārim') }, { text: x('28 Dec 2026', '28 декабря 2026', '2026. gada 28. decembrī'), part: true }, active] },
      {
        cells: [
          t.named(x('Laptop of Tomas', 'Ноутбук Томаса', 'Tomasa klēpjdators'), CRED.gone),
          scopes.read,
          x('20 Nov 2026', '20 ноября 2026', '2026. gada 20. novembrī'),
          { text: x('2 Dec 2026', '2 декабря 2026', '2026. gada 2. decembrī'), part: true },
          ended(x('3 Dec 2026', '3 декабря 2026', '2026. gada 3. decembrī')),
        ],
      },
    ];
    return [
      {
        kind: 'table',
        caption: x(`${rows.length} test credentials. A secret is never shown here.`, `Ключей доступа тестовой среды: ${rows.length}. Секреты здесь не показываются.`, `Testa vides piekļuves atslēgas: ${rows.length}. Noslēpumi šeit netiek rādīti.`),
        head: [n.credential, n.scope, n.created, x('Last used', 'Использован', 'Izmantota'), t.state],
        rows,
      },
      { kind: 'text', sim: true, text: x(`This demonstration rotates and revokes ${name} only. ERP sync has the same two actions; a revoked key has none.`, `В этой демонстрации меняется и отзывается только ${name}. У ERP sync те же два действия, у отозванного ключа их нет.`, `Šajā demonstrācijā nomaina un atsauc tikai ${name}. ERP sync ir tās pašas divas darbības, atsauktai atslēgai to nav.`) },
    ];
  };
  const states: Record<string, () => AppSpec> = {
    list: () => ({ title, lead, actsAt: 'head', acts: { create, rotate: rotateIt, revoke: revokeIt, live: { text: x('Live credentials', 'Ключи рабочей среды', 'Darba vides atslēgas'), kind: 'quiet' } }, blocks: body() }),
    'list-created': () => ({ title, lead, actsAt: 'head', acts: { create, rotate: rotateIt, revoke: revokeIt }, blocks: body('created') }),
    'list-rotated': () => ({
      title,
      lead,
      actsAt: 'head',
      acts: { create, revoke: { text: x('Revoke the replaced key', 'Отозвать заменённый ключ', 'Atsaukt nomainīto atslēgu'), kind: 'plain' } },
      extra: [{ ...rotateIt, href: w.home, off: x(`Its last rotation ends on ${d.until}`, `Прошлая смена завершится ${d.until}`, `Iepriekšējā nomaiņa beigsies ${d.until}`) }],
      blocks: body('rotated'),
    }),
    'old-revoke': () => ({
      title,
      lead,
      blocks: body('rotated'),
      dialog: {
        title: x(`Revoke ${old} now?`, `Отозвать ${old} сейчас?`, `Atsaukt ${old} tagad?`),
        ends: [
          [old, x('Stops working at once', 'Сразу перестаёт работать', 'Uzreiz pārstāj darboties')],
          [next, x('Keeps working', 'Продолжает работать', 'Turpina darboties')],
          [n.clients, x('A client that still has the old secret is refused', 'Клиент со старым секретом получает отказ', 'Klients ar veco noslēpumu saņem atteikumu')],
          [t.right, 'credentials.manage'],
        ],
      },
      acts: {
        revoke: { text: x('Revoke now', 'Отозвать сейчас', 'Atsaukt tagad'), kind: 'ink', says: x(`${old} stops working at once. This cannot be undone.`, `${old} сразу перестаёт работать. Отменить это нельзя.`, `${old} uzreiz pārstāj darboties. To nevar atcelt.`) },
        keep: { text: x('Keep it as it is', 'Оставить как есть', 'Atstāt, kā ir'), says: x(`Both keys work until ${d.until}.`, `Оба ключа работают до ${d.until}.`, `Abas atslēgas darbojas līdz ${d.until}.`), focus: true },
      },
      events: t.silence,
    }),
    'old-not-sent': () =>
      silent(locale, w, {
        object: old,
        frame,
        request: x('Revoke the replaced key', 'Отозвать заменённый ключ', 'Atsaukt nomainīto atslēgu'),
        by: STAFF.admin,
        known: [t.state, x('Replaced, still works', 'Заменён, ещё действует', 'Nomainīta, vēl darbojas')],
        back: notBack,
      }),
    'old-withdrawn': () => takenBack(locale, states['list-rotated'](), false),
    'old-revoked': () => ({
      title,
      lead,
      actsAt: 'head',
      acts: { create },
      top: [{ kind: 'notice', title: x(`${old} is revoked`, `Отозван: ${old}`, `Atsaukta: ${old}`), text: x(`It stopped working on ${d.now}, revoked by ${STAFF.admin}. ${name} works with ${next}.`, `Не работает с ${d.now}, отзыв: ${STAFF.admin}. ${name} работает с ключом ${next}.`, `Nedarbojas kopš ${d.now}, atsauca ${STAFF.admin}. ${name} darbojas ar ${next}.`) }],
      blocks: body('ended'),
    }),
    revoked: () => ({
      title,
      lead,
      actsAt: 'head',
      acts: { create },
      top: [{ kind: 'notice', title: x(`${name} is revoked`, `Отозван: ${name}`, `Atsaukta: ${name}`), text: x(`${old} stopped working on ${d.now}, revoked by ${STAFF.admin}. ${JOBS.join(' and ')} at ${CI} are refused until they get another credential.`, `${old} не работает с ${d.now}, отзыв: ${STAFF.admin}. ${JOBS.join(' и ')} на ${CI} получают отказ, пока им не дадут другой ключ.`, `${old} nedarbojas kopš ${d.now}, atsauca ${STAFF.admin}. ${JOBS.join(' un ')} uz ${CI} saņem atteikumu, līdz tiem iedos citu atslēgu.`) }],
      blocks: body('revoked'),
    }),
    create: () => ({
      title: x('Create a test credential', 'Новый ключ доступа для теста', 'Jauna testa piekļuves atslēga'),
      lead: x(
        'It works in Test only and never reaches Live. Its secret is shown once, on the next page.',
        'Он действует только в среде «Тест» и никогда не работает в рабочей среде. Секрет будет показан один раз, на следующей странице.',
        'Tā darbojas tikai vidē «Tests» un nekad nedarbojas darba vidē. Noslēpums tiks parādīts vienreiz, nākamajā lapā.',
      ),
      events: { 'not-sent': x('No answer came', 'Ответа не было', 'Atbildes nebija') },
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
    'create-not-sent': () => {
      const spec = unsent(
        locale,
        w.pair,
        states.create(),
        x('It is not known whether the credential was created. The list of credentials shows whether it exists. Its secret is shown once only: if it exists and you did not see the secret, rotate it.', 'Неизвестно, создан ли ключ. Есть ли он, видно в списке учётных данных. Секрет показывается только один раз: если ключ есть, а секрета вы не видели, смените его.', 'Nav zināms, vai atslēga ir izveidota. Vai tā pastāv, redzams akreditācijas datu sarakstā. Noslēpumu rāda tikai vienreiz: ja atslēga ir, bet noslēpumu neredzējāt, nomainiet to.'),
      );
      return { ...recall(locale, w, spec, x('Withdraw: if the credential was created, it is deleted.', 'Отзыв: если ключ создан, он удаляется.', 'Atsaukšana: ja atslēga ir izveidota, tā tiek dzēsta.')), acts: { list: { text: x('Look in the list', 'Посмотреть в списке', 'Skatīt sarakstā'), kind: 'quiet' } } };
    },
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
            [n.created, [d.now, STAFF.admin]],
          ],
        },
      ],
      acts: { back: { text: toList, kind: 'quiet' } },
    }),
    'rotate-confirm': () => ({
      title,
      lead,
      blocks: body(),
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
      acts: {
        rotate: { text: x('Rotate the credential', 'Сменить ключ', 'Nomainīt atslēgu'), kind: 'primary', says: x(`The new credential is active at once and its secret is shown once. ${old} works until ${d.until}.`, `Новый ключ активен сразу, его секрет показывается один раз. ${old} действует до ${d.until}.`, `Jaunā atslēga ir aktīva uzreiz, un tās noslēpums tiek rādīts vienreiz. ${old} darbojas līdz ${d.until}.`) },
        keep: { text: x('Keep it as it is', 'Оставить как есть', 'Atstāt, kā ir'), says: x(`Nothing changes. ${old} keeps working, and no new secret is made.`, `Ничего не меняется. ${old} продолжает действовать, новый секрет не создаётся.`, `Nekas nemainās. ${old} turpina darboties, un jauns noslēpums netiek izveidots.`), focus: true },
      },
      events: { 'not-sent': x('No answer came', 'Ответа не было', 'Atbildes nebija') },
    }),
    'rotate-not-sent': () =>
      silent(locale, w, {
        object: name,
        frame,
        request: x('Rotate the credential', 'Сменить ключ', 'Nomainīt atslēgu'),
        by: STAFF.admin,
        more: [[x('If it arrived', 'Если запрос дошёл', 'Ja tas ir saņemts'), x(`Nobody has seen the new secret, and ${old} works until ${d.until}.`, `Новый секрет никто не видел, а ${old} работает до ${d.until}.`, `Jauno noslēpumu neviens nav redzējis, un ${old} darbojas līdz ${d.until}.`)]],
        known: [old, x('Active', 'Активен', 'Aktīva')],
        back: x(`If it arrived, the new key is deleted and ${old} keeps its own term.`, `Если запрос дошёл, новый ключ удаляется, а срок ${old} остаётся прежним.`, `Ja tas ir saņemts, jaunā atslēga tiek dzēsta, un ${old} patur savu termiņu.`),
        kind: 'primary',
      }),
    'request-withdrawn': () => takenBack(locale, states.list()),
    rotated: () => ({
      title: x(`${name} was rotated: copy the new secret now`, `Ключ ${name} сменён: скопируйте новый секрет сейчас`, `${name} atslēga nomainīta: nokopējiet jauno noslēpumu tagad`),
      lead: x(
        `This is the only time the secret of ${next} is shown. PactLatch keeps no readable copy. ${old} keeps working until ${d.until}, 7 days from now.`,
        `Секрет ключа ${next} показывается только сейчас. PactLatch не хранит его в читаемом виде. Ключ ${old} действует до ${d.until}, ещё 7 дней.`,
        `Atslēgas ${next} noslēpums tiek rādīts tikai tagad. PactLatch to neglabā lasāmā veidā. Atslēga ${old} darbojas līdz ${d.until}, vēl 7 dienas.`,
      ),
      blocks: [
        { kind: 'code', label: x(`Secret of ${next}, shown once`, `Секрет ключа ${next}, показывается один раз`, `Atslēgas ${next} noslēpums, tiek rādīts vienreiz`), text: SAMPLE.rotated, copy: t.copy },
        {
          kind: 'facts',
          rows: [
            [x('New credential', 'Новый ключ', 'Jaunā atslēga'), [{ text: next, code: true }, active]],
            [x('Old credential', 'Прежний ключ', 'Iepriekšējā atslēga'), [{ text: old, code: true }, { text: x('Works until the time below', 'Действует до указанного времени', 'Darbojas līdz norādītajam laikam'), tone: 'open' }]],
            [x('The old one stops', 'Прежний перестаёт работать', 'Iepriekšējā pārstāj darboties'), d.until],
            [x('Clients to switch', 'Клиенты, которым нужен новый секрет', 'Klienti, kam vajag jauno noslēpumu'), x(`${JOBS.join(', ')} at ${CI}`, `${JOBS.join(', ')} на ${CI}`, `${JOBS.join(', ')} serverī ${CI}`)],
            [x('Rotated by', 'Кто сменил', 'Kas nomainīja'), [STAFF.admin, d.now]],
          ],
        },
        { kind: 'text', sim: true, text: t.sample },
      ],
      acts: { done: x('I stored the secret', 'Секрет сохранён', 'Noslēpums saglabāts') },
    }),
    'rotated-closed': () => ({
      title: x('The new secret is no longer shown', 'Новый секрет больше не показывается', 'Jaunais noslēpums vairs netiek rādīts'),
      lead: x(
        `It was shown once, at 14:10 EET. If it was not stored, rotate ${name} again to get another one.`,
        `Он был показан один раз, в 14:10 EET. Если его не сохранили, смените ключ ${name} ещё раз, чтобы получить другой.`,
        `Tas tika parādīts vienreiz, 14:10 EET. Ja tas netika saglabāts, nomainiet ${name} atslēgu vēlreiz, lai saņemtu citu.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('New credential', 'Новый ключ', 'Jaunā atslēga'), [{ text: next, code: true }, active]],
            [n.secret, { text: x('Shown once and never again', 'Показан один раз и больше не показывается', 'Parādīts vienreiz un vairs netiek rādīts'), withheld: true }],
            [x('Old credential', 'Прежний ключ', 'Iepriekšējā atslēga'), [{ text: old, code: true }, { text: x('Works until the time below', 'Действует до указанного времени', 'Darbojas līdz norādītajam laikam'), tone: 'open' }]],
            [x('The old one stops', 'Прежний перестаёт работать', 'Iepriekšējā pārstāj darboties'), d.until],
            [x('Clients to switch', 'Клиенты, которым нужен новый секрет', 'Klienti, kam vajag jauno noslēpumu'), x(`${JOBS.join(', ')} at ${CI}`, `${JOBS.join(', ')} на ${CI}`, `${JOBS.join(', ')} serverī ${CI}`)],
          ],
        },
      ],
      acts: { back: { text: toList, kind: 'quiet' } },
    }),
    'revoke-confirm': () => ({
      title,
      lead,
      blocks: body(),
      dialog: {
        title: x(`Revoke ${name} now?`, `Отозвать ключ ${name} сейчас?`, `Atsaukt ${name} atslēgu tagad?`),
        text: x(
          'This cannot be undone, and there is no overlap. To change the secret without stopping the clients, rotate the credential instead.',
          'Это нельзя отменить, и переходного срока нет. Чтобы сменить секрет, не останавливая клиентов, используйте смену ключа.',
          'To nevar atcelt, un pārejas laika nav. Lai nomainītu noslēpumu, neapturot klientus, izmantojiet atslēgas nomaiņu.',
        ),
        ends: [
          [old, x('Stops working at once', 'Сразу перестаёт работать', 'Uzreiz pārstāj darboties')],
          [`${JOBS[0]}, ${CI}`, x(`Used it on ${t.today('14:02 EET')}. Its next run is refused.`, `Использован ${t.today('14:02 EET')}. Следующий запуск получит отказ.`, `Izmantota ${t.today('14:02 EET')}. Nākamais palaidums saņems atteikumu.`)],
          [`${JOBS[1]}, ${CI}`, x(`Used it on ${t.today('03:10 EET')}. Its next run is refused.`, `Использован ${t.today('03:10 EET')}. Следующий запуск получит отказ.`, `Izmantota ${t.today('03:10 EET')}. Nākamais palaidums saņems atteikumu.`)],
          [x('Operations already accepted', 'Уже принятые операции', 'Jau pieņemtās operācijas'), x('Finish, and their results stay readable', 'Завершаются, результаты остаются доступны для чтения', 'Tiek pabeigtas, un rezultāti paliek lasāmi')],
          [t.history, x('Kept, with who revoked and when', 'Сохраняется: кто отозвал и когда', 'Saglabājas: kas atsauca un kad')],
          [t.right, 'credentials.manage'],
        ],
      },
      acts: {
        revoke: { text: x('Revoke now', 'Отозвать сейчас', 'Atsaukt tagad'), kind: 'ink', says: x(`${old} stops working at once, and the next run of each client is refused. This cannot be undone.`, `${old} сразу перестаёт действовать, следующий запуск каждого клиента будет отклонён. Отменить это нельзя.`, `${old} uzreiz pārstāj darboties, un katra klienta nākamā palaišana tiks noraidīta. To nevar atcelt.`) },
        keep: { text: x('Keep it as it is', 'Оставить как есть', 'Atstāt, kā ir'), says: x(`Nothing changes. ${old} keeps working.`, `Ничего не меняется. ${old} продолжает действовать.`, `Nekas nemainās. ${old} turpina darboties.`), focus: true },
      },
      events: { 'not-sent': x('No answer came', 'Ответа не было', 'Atbildes nebija') },
    }),
    'revoke-not-sent': () =>
      silent(locale, w, {
        object: name,
        frame,
        request: x(`Revoke ${old}`, `Отозвать ${old}`, `Atsaukt ${old}`),
        by: STAFF.admin,
        known: [old, x('Active', 'Активен', 'Aktīva')],
        back: notBack,
      }),
    'revoke-withdrawn': () => takenBack(locale, states.list(), false),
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
            [x('Who can enable it', 'Кто может включить', 'Kas var ieslēgt'), x(`Only the owner, ${STAFF.owner}`, `Только владелец, ${STAFF.owner}`, `Tikai īpašnieks, ${STAFF.owner}`)],
            [x('What you can do', 'Что можете сделать вы', 'Ko varat darīt jūs'), [x(`Ask ${STAFF.owner} to enable Live. After that you or the owner create a live credential here.`, `Попросите пользователя ${STAFF.owner} включить рабочую среду. После этого вы или владелец создадите здесь ключ рабочей среды.`, `Palūdziet, lai ${STAFF.owner} ieslēdz darba vidi. Pēc tam jūs vai īpašnieks šeit izveidojat darba vides atslēgu.`), mail(STAFF.owner)]],
            [x('Never copied from Test', 'Из среды «Тест» не копируются', 'No vides «Tests» netiek kopēti'), x('Secrets, credentials and decisions', 'Секреты, ключи доступа и решения', 'Noslēpumi, piekļuves atslēgas un lēmumi')],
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
  const spec = state === 'stale' || state === 'offline' ? held(locale, w, state, { title, lead, actsAt: 'head', acts: { create, rotate: rotateIt, revoke: revokeIt }, blocks: body() }, SAID['D05-CREDENTIALS']) : states[state]?.();
  return spec && { ...spec, frame };
};

const keys: AppBuild = (state, locale, w) => {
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
  const read = state === 'stale' ? '13:23' : '14:09';
  // The active key. more: when it stops signing and which key follows it.
  const signing = (acts: AppSpec['acts'], more: [string, Cell][] = []): AppSpec => ({
    title: x('Receipt signing key', 'Ключ подписи квитанций', 'Kvīšu parakstīšanas atslēga'),
    lead: x(
      `Every new receipt of ${ORG.name} is signed with one active key. A verifier finds the key by its kid.`,
      `Каждая новая квитанция ${ORG.name} подписывается одним активным ключом. Проверяющий находит ключ по его kid.`,
      `Katra jauna ${ORG.name} kvīts tiek parakstīta ar vienu aktīvu atslēgu. Pārbaudītājs atrod atslēgu pēc tās kid.`,
    ),
    marks: [
      [n.key, { text: x('Active', 'Активен', 'Aktīva'), tone: 'lit' }],
      [n.service, { text: x('Answers', 'Отвечает', 'Atbild'), tone: 'held', note: x(`Checked 29 Dec 2026, ${read} EET`, `Проверено 29 декабря 2026 в ${read} EET`, `Pārbaudīts 2026. gada 29. decembrī ${read} EET`), part: true }],
    ],
    blocks: [
      {
        kind: 'facts',
        rows: [
          ['kid', { text: IDS.key, code: true }],
          [n.algorithm, ALGORITHM],
          [x('Signs since', 'Подписывает с', 'Paraksta kopš'), since],
          ...more,
          [x('Private key', 'Закрытый ключ', 'Privātā atslēga'), { text: x('Stays in the key service. It is never shown or exported.', 'Остаётся в службе ключей. Не показывается и не выгружается.', 'Paliek atslēgu dienestā. Netiek rādīta un netiek eksportēta.'), withheld: true }],
          [n.set, { text: KEY_SET, code: true }],
        ],
      },
    ],
    acts,
  });
  const states: Record<string, () => AppSpec> = {
    active: () => signing({ rotate: x('Plan a rotation', 'Запланировать смену', 'Plānot nomaiņu'), archive: x('Open the key archive', 'Открыть архив ключей', 'Atvērt atslēgu arhīvu') }),
    'active-planned': () => signing({ planned: x('Open the planned rotation', 'Открыть плановую смену', 'Atvērt plānoto nomaiņu'), archive: { text: x('Open the key archive', 'Открыть архив ключей', 'Atvērt atslēgu arhīvu'), kind: 'quiet' } }, [
      [x('Signs until', 'Подписывает до', 'Paraksta līdz'), o.at.rotation],
      [x('Key after it', 'Следующий ключ', 'Nākamā atslēga'), { text: KID.next, code: true }],
    ]),
    'rotation-canceled': () => ({
      ...signing({ rotate: x('Plan a rotation', 'Запланировать смену', 'Plānot nomaiņu'), archive: x('Open the key archive', 'Открыть архив ключей', 'Atvērt atslēgu arhīvu') }),
      top: [{ kind: 'notice', title: x('The rotation is canceled', 'Смена ключа отменена', 'Nomaiņa ir atcelta'), text: x(`Canceled by ${STAFF.admin} on ${d.now}. ${KID.next} was deleted and signed nothing. The present key signs with no end date.`, `Отмена: ${STAFF.admin}, ${d.now}. ${KID.next} удалён, им ничего не подписано. Нынешний ключ подписывает без даты окончания.`, `Atcēla ${STAFF.admin}, ${d.now}. ${KID.next} ir dzēsta un neko nav parakstījusi. Pašreizējā atslēga paraksta bez beigu datuma.`) }],
    }),
    'rotation-plan': () => ({
      title: x('Plan a key rotation', 'Планирование смены ключа', 'Atslēgas nomaiņas plānošana'),
      lead: x('A new key is created now and signs from the day you choose. Until then the present key signs.', 'Новый ключ создаётся сейчас и начинает подписывать в выбранный вами день. До этого подписывает нынешний.', 'Jaunā atslēga tiek izveidota tagad un sāk parakstīt jūsu izvēlētajā dienā. Līdz tam paraksta pašreizējā.'),
      blocks: [
        {
          kind: 'form',
          action: w.to('plan'),
          submit: x('Plan the rotation', 'Запланировать смену', 'Plānot nomaiņu'),
          cancel: { text: t.cancel, href: w.state('active'), kind: 'quiet' },
          fields: [{ name: 'from', label: x('The new key signs from, 00:00 UTC', 'Новый ключ подписывает с, 00:00 UTC', 'Jaunā atslēga paraksta no, 00:00 UTC'), value: '15', options: [['08', x('8 Jan 2027', '8 января 2027', '2027. gada 8. janvāris')], ['15', x('15 Jan 2027', '15 января 2027', '2027. gada 15. janvāris')], ['01', x('1 Feb 2027', '1 февраля 2027', '2027. gada 1. februāris')]], hint: x('A key set stored offline has to be renewed before this day.', 'Набор ключей, сохранённый без сети, нужно обновить до этого дня.', 'Bezsaistē glabāts atslēgu komplekts līdz šai dienai jāatjauno.') }],
        },
      ],
      events: t.silence,
    }),
    'plan-not-sent': () => recall(locale, w, unsent(locale, w.pair, states['rotation-plan']()), x('Withdraw: if the plan arrived, the new key is deleted and the present one signs on.', 'Отзыв: если план дошёл, новый ключ удаляется, а нынешний подписывает дальше.', 'Atsaukšana: ja plāns ir saņemts, jaunā atslēga tiek dzēsta, un pašreizējā paraksta tālāk.')),
    'plan-withdrawn': () => takenBack(locale, states.active()),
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
      acts: { back: { text: toActive, kind: 'quiet' }, cancel: { text: x('Cancel the rotation', 'Отменить ротацию', 'Atcelt rotāciju'), kind: 'plain' } },
    }),
    'rotation-cancel': () => ({
      ...states.rotation(),
      dialog: {
        title: x('Cancel the planned rotation?', 'Отменить плановую ротацию?', 'Atcelt plānoto rotāciju?'),
        text: x(
          `The key ${KID.next} is deleted and cannot be brought back: a later rotation creates another key.`,
          `Ключ ${KID.next} удаляется, вернуть его нельзя: при следующей ротации будет создан другой ключ.`,
          `Atslēga ${KID.next} tiek dzēsta, un to nevar atgūt: nākamā rotācija izveidos citu atslēgu.`,
        ),
        ends: [
          [KID.next, x('Deleted. It has signed nothing.', 'Удаляется. Им ничего не подписано.', 'Tiek dzēsta. Ar to nekas nav parakstīts.')],
          [IDS.key, x('Keeps signing new receipts, with no end date', 'Продолжает подписывать новые квитанции, без даты окончания', 'Turpina parakstīt jaunās kvītis bez beigu datuma')],
          [n.set, x(`${KID.next} leaves the set. A verifier that already stored it needs to do nothing.`, `${KID.next} уходит из набора. Проверяющему, который его уже сохранил, делать ничего не нужно.`, `${KID.next} tiek izņemta no kopuma. Pārbaudītājam, kas to jau saglabāja, nekas nav jādara.`)],
          [x('Receipts already issued', 'Уже выпущенные квитанции', 'Jau izdotās kvītis'), x('Not touched', 'Не затрагиваются', 'Netiek skartas')],
          [t.right, 'signing_keys.manage'],
        ],
      },
      acts: {
        confirm: { text: x('Cancel the rotation', 'Отменить ротацию', 'Atcelt rotāciju'), kind: 'ink', says: x(`The key ${KID.next} is deleted, and the present key keeps signing with no end date.`, `Ключ ${KID.next} удаляется, нынешний ключ продолжает подписывать без даты окончания.`, `Atslēga ${KID.next} tiek dzēsta, un pašreizējā atslēga turpina parakstīt bez beigu datuma.`) },
        keep: { text: x('Keep the rotation', 'Оставить ротацию', 'Paturēt rotāciju'), says: x(`Nothing changes. The rotation stays planned.`, `Ничего не меняется. Ротация остаётся запланированной.`, `Nekas nemainās. Rotācija paliek ieplānota.`), focus: true },
      },
      events: t.silence,
    }),
    'cancel-not-sent': () =>
      silent(locale, w, {
        object: x('Planned key rotation', 'Плановая ротация ключа', 'Plānota atslēgas rotācija'),
        frame,
        request: x('Cancel the rotation', 'Отменить ротацию', 'Atcelt rotāciju'),
        by: STAFF.admin,
        known: [KID.next, x('Created, not in use yet', 'Создан, пока не используется', 'Izveidota, vēl netiek lietota')],
        back: x('A request not carried out yet is taken back. A deleted key is not brought back.', 'Ещё не выполненный запрос отменяется. Удалённый ключ не восстанавливается.', 'Vēl neizpildīts pieprasījums tiek atcelts. Dzēstu atslēgu neatjauno.'),
      }),
    'cancel-withdrawn': () => takenBack(locale, states.rotation(), false),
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
          caption: x(`Archived keys of ${ORG.name}: 2`, `Ключи ${ORG.name} в архиве: 2`, `${ORG.name} arhivētās atslēgas: 2`),
          head: ['kid', n.algorithm, x('Signed from', 'Подписывал с', 'Parakstīja no'), x('Signed until', 'Подписывал до', 'Parakstīja līdz'), t.state],
          rows: [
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
      lead: x(`Receipts issued since ${t.today('13:52 EET')} wait for their signature. No operation runs again: each result gets one signature when the service answers.`, `Квитанции, выпущенные с ${t.today('13:52 EET')}, ждут подписи. Ни одна операция не повторяется: каждый результат получит одну подпись, когда служба ответит.`, `Kopš ${t.today('13:52 EET')} izdotās kvītis gaida parakstu. Neviena operācija netiek atkārtota: katrs rezultāts saņems vienu parakstu, kad dienests atbildēs.`),
      marks: [
        [n.service, { text: x('Does not answer', 'Не отвечает', 'Neatbild'), tone: 'alert', note: x(`Since ${t.today('13:52 EET')}`, `С ${t.today('13:52 EET')}`, `Kopš ${t.today('13:52 EET')}`) }],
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
                '29 Dec 2026, 14:09 EET. The next attempt to sign is at 14:11 EET, in 1 minute.',
                '29 декабря 2026, 14:09 EET. Следующая попытка подписать — в 14:11 EET, через 1 минуту.',
                '2026. gada 29. decembrī, 14:09 EET. Nākamais parakstīšanas mēģinājums ir 14:11 EET, pēc 1 minūtes.',
              ),
            ],
            [
              x('Who restores it', 'Кто восстанавливает', 'Kas to atjauno'),
              x(
                `The duty team of the managed cloud that runs ${ORG.name}. They were paged at 13:52 EET, and you have nothing to restart.`,
                `Дежурная смена управляемого облака, в котором работает ${ORG.name}. Её вызвали в 13:52 EET; перезапускать вам ничего не нужно.`,
                `Pārvaldītā mākoņa dežūrmaiņa, kurā darbojas ${ORG.name}. Tā izsaukta 13:52 EET; jums nekas nav jārestartē.`,
              ),
            ],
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
  const spec = state === 'stale' ? held(locale, w, state, states.active(), SAID['D05-SIGNING-KEYS']) : states[state]?.();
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
  const unacked: Cell = { text: dl.sent_unconfirmed.text, tone: 'open', note: x('Since 10 Dec 2026', 'С 10 декабря 2026', 'Kopš 2026. gada 10. decembra') };
  const notDue = x('Not due', 'Не требуется', 'Nav vajadzīgs');
  const isolated: Cell = { text: x('Isolated', 'Изолирован', 'Izolēts'), tone: 'alert', note: x('Since 28 Dec 2026, 16:20 EET', 'С 28 декабря 2026, 16:20 EET', 'Kopš 2026. gada 28. decembra, 16:20 EET') };
  const missed: Cell = { text: x('Not acknowledged', 'Получение не подтверждено', 'Saņemšana nav apstiprināta'), tone: 'open' };
  const again = x(`Test ${HOOK.bad} again`, `Проверить ${HOOK.bad} ещё раз`, `Pārbaudīt ${HOOK.bad} vēlreiz`);
  const resume = x('Resume delivery', 'Возобновить доставку', 'Atsākt piegādi');
  const fields = x('The event ID, the digest of what was stored and the version', 'Идентификатор события, хеш сохранённого и версия', 'Notikuma ID, saglabātā jaucējvērtība un versija');
  const lastAck = t.today(state === 'stale' ? '13:08 EET' : '14:08 EET');
  // The event the last acknowledgment above is of: later than the one ERP and Team chat stopped at.
  const reached = state === 'stale' ? 'evt_4b6w1k' : 'evt_4c8r2w';
  const both = x('Receipts, revocations', 'Квитанции, отзывы', 'Kvītis, atsaukumi');
  const all = x('Receipts, revocations, incidents', 'Квитанции, отзывы, инциденты', 'Kvītis, atsaukumi, incidenti');
  const halted: Cell = { text: x('Paused', 'Приостановлен', 'Apturēts'), tone: 'open', note: d.now };
  const running: Cell = { text: x('Receives events', 'Получает события', 'Saņem notikumus'), tone: 'held', note: x('Since 29 Dec 2026, 14:10 EET', 'С 29 декабря 2026, 14:10 EET', 'Kopš 2026. gada 29. decembra, 14:10 EET') };
  // The recipients. to: the pages of the three; more: one just added; gone: the first one was removed; as: what an act changed in the first two.
  const list = (to: { ok?: string; bad?: string; chat?: string } = {}, more: Row[] = [], gone = false, as: { events?: string; ok?: Cell; bad?: Cell } = {}): AppSpec => ({
    title,
    lead: x(
      'Each recipient has its own cursor. An event counts as delivered only when the recipient acknowledges it with the digest of what it stored.',
      'У каждого получателя свой курсор. Событие считается доставленным, только когда получатель подтвердил получение хешем того, что сохранил.',
      'Katram saņēmējam ir savs kursors. Notikums skaitās piegādāts tikai tad, kad saņēmējs apstiprina saņemšanu ar saglabātā jaucējvērtību.',
    ),
    actsAt: 'head',
    acts: { add },
    blocks: [
      {
        kind: 'table',
        caption: x(`Recipients in Test: ${(gone ? 2 : 3) + more.length}`, `Получателей в тестовой среде: ${(gone ? 2 : 3) + more.length}`, `Saņēmēji testa vidē: ${(gone ? 2 : 3) + more.length}`),
        head: [n.recipient, n.events, n.cursor, n.lastAck, t.state],
        rows: [
          ...more,
          ...(gone ? [] : [{ cells: [{ text: HOOK.ok, href: to.ok, note: bare(OPS_IDS.recipientOk) }, as.events ?? both, { text: reached, code: true }, { text: lastAck, part: true }, as.ok ?? receives] }]),
          { cells: [{ text: HOOK.bad, href: to.bad, note: bare(OPS_IDS.recipientBad) }, x('Receipts', 'Квитанции', 'Kvītis'), { text: EVENTS.bad, code: true, note: as.bad ? x('Goes on from here', 'Продолжает отсюда', 'Turpina no šejienes') : x('Stopped here', 'Остановлен здесь', 'Apstājies šeit') }, { text: x('Never', 'Не было', 'Nav bijis'), part: true }, as.bad ?? isolated] },
          { cells: [{ text: HOOK.chat, href: to.chat, note: bare(CHAT_URL) }, x('Incidents', 'Инциденты', 'Incidenti'), { text: EVENTS.chat, code: true }, { text: notDue, part: true }, unacked] },
        ],
      },
    ],
  });
  const tested = (who: string, address: string, event = EVENTS.test): AppSpec => ({
    title: x('Test delivery acknowledged', 'Тестовая доставка получена', 'Testa piegāde saņemta'),
    lead: x(
      `${who} stored the test event and returned a digest that matches the one PactLatch sent.`,
      `${who} сохранил тестовое событие и вернул хеш, совпадающий с отправленным PactLatch.`,
      `${who} saglabāja testa notikumu un atgrieza jaucējvērtību, kas sakrīt ar PactLatch nosūtīto.`,
    ),
    marks: [[n.delivery, mark(dl.acknowledged)]],
    blocks: [
      {
        kind: 'facts',
        rows: [
          [n.recipient, [who, { text: address, code: true }]],
          [x('Test event', 'Тестовое событие', 'Testa notikums'), { text: event, code: true }],
          [n.sent, d.now],
          [x('Digest sent', 'Отправленный хеш', 'Nosūtītā jaucējvērtība'), { text: DIGEST.sent, code: true }],
          [x('Digest returned', 'Возвращённый хеш', 'Atgrieztā jaucējvērtība'), [{ text: DIGEST.sent, code: true }, { text: x('Matches', 'Совпадает', 'Sakrīt'), tone: 'held' }]],
          [x('Cursor', 'Курсор', 'Kursors'), x('Not moved: a test event carries fictional data and is marked as a test.', 'Не сдвинут: тестовое событие несёт вымышленные данные и помечено как тест.', 'Nav pārvietots: testa notikums satur izdomātus datus un ir atzīmēts kā tests.')],
        ],
      },
    ],
    acts: { back: { text: toList, kind: 'quiet' } },
  });
  // One recipient that acknowledges: its settings before and after a change.
  const single = (changed: boolean, status = receives): AppSpec => ({
    title: HOOK.ok,
    lead: x('It receives events in order and acknowledges each with the digest of what it stored.', 'Он получает события по порядку и подтверждает каждое хешем сохранённого.', 'Tas saņem notikumus secībā un apstiprina katru ar saglabātā jaucējvērtību.'),
    blocks: [
      {
        kind: 'facts',
        rows: [
          [t.state, status],
          [n.address, { text: OPS_IDS.recipientOk, code: true }],
          [n.events, changed ? { text: all, now: true, note: x(`changed ${d.now}`, `изменено ${d.now}`, `mainīts ${d.now}`) } : both],
          [n.contract, x('With the ACK contract', 'С контрактом ACK', 'Ar ACK līgumu')],
          [n.cursor, { text: reached, code: true }],
          [n.lastAck, lastAck],
        ],
      },
    ],
  });
  const pages = () => ({ ok: w.to('open'), bad: w.to('isolated'), chat: w.to('unconfirmed') });
  const states: Record<string, () => AppSpec> = {
    list: () => ({ ...list(pages()), acts: { add, test: { text: x(`Test ${HOOK.ok}`, `Проверить ${HOOK.ok}`, `Pārbaudīt ${HOOK.ok}`), kind: 'plain' } } }),
    'list-added': () => ({
      ...list(pages(), [{ cells: [{ text: HOOK.fresh, note: bare(ARCHIVE_URL) }, x('Receipts', 'Квитанции', 'Kvītis'), x('From the next event', 'Со следующего события', 'No nākamā notikuma'), { text: x('None yet', 'Пока нет', 'Vēl nav'), part: true }, { text: x('Added, not tested', 'Добавлен, не проверен', 'Pievienots, nav pārbaudīts'), tone: 'open', note: d.now }] }]),
      acts: { add, test: { text: x(`Test ${HOOK.fresh}`, `Проверить: ${HOOK.fresh}`, `Pārbaudīt: ${HOOK.fresh}`), kind: 'quiet' } },
    }),
    'test-new-ok': () => tested(HOOK.fresh, ARCHIVE_URL, EVENTS.testFresh),
    removed: () => ({
      ...list({ bad: w.to('isolated'), chat: w.to('unconfirmed') }, [], true),
      top: [{ kind: 'notice', title: x(`${HOOK.ok} is removed`, `Получатель ${HOOK.ok} удалён`, `Saņēmējs ${HOOK.ok} ir noņemts`), text: x(`Removed by ${STAFF.admin} on ${d.now}. Nothing is sent to it any more. The receipts stay here.`, `Удаление: ${STAFF.admin}, ${d.now}. Ему больше ничего не отправляется. Квитанции остаются здесь.`, `Noņēma ${STAFF.admin}, ${d.now}. Tam vairs nekas netiek sūtīts. Kvītis paliek šeit.`) }],
    }),
    recipient: () => ({ ...single(false), acts: { edit: { text: x('Change the events', 'Изменить события', 'Mainīt notikumus'), kind: 'primary' }, pause: { text: x('Pause delivery', 'Приостановить доставку', 'Apturēt piegādi'), kind: 'plain' }, remove: { text: x('Remove the recipient', 'Удалить получателя', 'Noņemt saņēmēju'), kind: 'plain' }, back: { text: toList, kind: 'quiet' } } }),
    edit: () => ({
      title: x(`Change ${HOOK.ok}`, `Изменение: ${HOOK.ok}`, `Mainīt: ${HOOK.ok}`),
      lead: x('A change holds from the next event. What was already sent stays as it is.', 'Изменение действует со следующего события. Уже отправленное остаётся как есть.', 'Izmaiņa ir spēkā no nākamā notikuma. Jau nosūtītais paliek, kā ir.'),
      blocks: [
        {
          kind: 'form',
          action: w.to('save'),
          submit: x('Save the change', 'Сохранить изменение', 'Saglabāt izmaiņu'),
          cancel: { text: t.cancel, href: w.state('recipient'), kind: 'quiet' },
          fields: [
            { name: 'address', label: n.address, value: OPS_IDS.recipientOk, readonly: true, code: true, hint: x('Another address is another recipient: add it, test it, then remove this one.', 'Другой адрес — это другой получатель: добавьте его, проверьте и потом удалите этого.', 'Cita adrese ir cits saņēmējs: pievienojiet to, pārbaudiet un tad noņemiet šo.') },
            { name: 'events', label: n.events, value: 'both', options: [['both', both], ['all', all]] },
          ],
        },
      ],
      events: t.silence,
    }),
    'edit-not-sent': () => recall(locale, w, unsent(locale, w.pair, states.edit()), x('Withdraw: if the change arrived, the former events are set again.', 'Отзыв: если изменение дошло, возвращаются прежние события.', 'Atsaukšana: ja izmaiņa ir saņemta, tiek atjaunoti iepriekšējie notikumi.')),
    'change-withdrawn': () => takenBack(locale, states.recipient()),
    paused: () => ({
      ...single(false, halted),
      top: [{ kind: 'notice', title: x(`${HOOK.ok} is paused`, `${HOOK.ok}: доставка приостановлена`, `${HOOK.ok}: piegāde apturēta`), text: x('Events wait in order at the cursor. After 24 hours each moves to the undelivered receipts.', 'События ждут по порядку у курсора. Через 24 часа каждое переходит в недоставленные квитанции.', 'Notikumi gaida secībā pie kursora. Pēc 24 stundām katrs pāriet uz nepiegādātajām kvītīm.') }],
      acts: { resume, back: { text: toList, kind: 'quiet' } },
    }),
    'list-paused': () => list(pages(), [], false, { ok: halted }),
    'list-changed': () => list(pages(), [], false, { events: all }),
    'list-resumed': () => list({ ok: w.to('open'), chat: w.to('unconfirmed') }, [], false, { bad: running }),
    changed: () => ({
      ...single(true),
      top: [{ kind: 'notice', title: x('The change is saved', 'Изменение сохранено', 'Izmaiņa ir saglabāta'), text: x(`Changed by ${STAFF.admin}. ${HOOK.ok} gets incidents too, from the next event.`, `Изменение: ${STAFF.admin}. ${HOOK.ok} получает и инциденты, со следующего события.`, `Mainīja ${STAFF.admin}. ${HOOK.ok} saņem arī incidentus, no nākamā notikuma.`) }],
      acts: { test: { text: x(`Test ${HOOK.ok}`, `Проверить: ${HOOK.ok}`, `Pārbaudīt: ${HOOK.ok}`), kind: 'quiet' }, back: { text: toList, kind: 'quiet' } },
    }),
    'remove-confirm': () => ({
      ...single(false),
      dialog: {
        title: x(`Remove ${HOOK.ok}?`, `Удалить получателя ${HOOK.ok}?`, `Noņemt saņēmēju ${HOOK.ok}?`),
        ends: [
          [x('New events', 'Новые события', 'Jauni notikumi'), x('Not sent to it from this moment', 'С этого момента ему не отправляются', 'No šī brīža tam netiek sūtīti')],
          [x('Receipts and revocations', 'Квитанции и отзывы', 'Kvītis un atsaukumi'), x('Kept here. No other recipient acknowledges them in Test.', 'Остаются здесь. Другого получателя, который их подтверждает, в тестовой среде нет.', 'Paliek šeit. Testa vidē nav cita saņēmēja, kas tos apstiprina.')],
          [x('Its cursor and history', 'Его курсор и история', 'Tā kursors un vēsture'), x('Kept in the audit log. Adding it again starts from the next event.', 'Остаются в журнале аудита. При повторном добавлении он начнёт со следующего события.', 'Paliek audita žurnālā. Pievienojot vēlreiz, tas sāks no nākamā notikuma.')],
          [t.right, 'subscriptions.manage'],
        ],
      },
      acts: {
        confirm: { text: x('Remove the recipient', 'Удалить получателя', 'Noņemt saņēmēju'), kind: 'ink', says: x('New events are not sent to it any more. Its receipts stay here.', 'Новые события ему больше не отправляются. Квитанции остаются здесь.', 'Jauni notikumi tam vairs netiek sūtīti. Kvītis paliek šeit.') },
        keep: { text: x('Keep it', 'Оставить', 'Paturēt'), kind: 'quiet', says: x('Nothing changes. It receives events as before.', 'Ничего не меняется. Он получает события, как раньше.', 'Nekas nemainās. Tas saņem notikumus kā iepriekš.'), focus: true },
      },
      events: t.silence,
    }),
    'remove-not-sent': () =>
      silent(locale, w, {
        object: HOOK.ok,
        frame,
        request: x('Remove the recipient', 'Удалить получателя', 'Noņemt saņēmēju'),
        by: STAFF.admin,
        known: [t.state, x('Receives events', 'Получает события', 'Saņem notikumus')],
        back: x('If it arrived, the recipient is back and goes on from its cursor.', 'Если запрос дошёл, получатель возвращается и продолжает со своего курсора.', 'Ja tas ir saņemts, saņēmējs ir atjaunots un turpina no sava kursora.'),
      }),
    add: () => ({
      title: x('Add an event recipient', 'Новый получатель событий', 'Jauns notikumu saņēmējs'),
      lead: x(
        'The recipient starts at the next event. Nothing that was already issued is sent to it.',
        'Получатель начнёт со следующего события. Ничто из уже выпущенного ему не отправляется.',
        'Saņēmējs sāks ar nākamo notikumu. Nekas no jau izdotā tam netiek sūtīts.',
      ),
      events: { 'not-sent': x('No answer came', 'Ответа не было', 'Atbildes nebija') },
      blocks: [
        {
          kind: 'form',
          action: w.to('save'),
          submit: x('Save the recipient', 'Сохранить получателя', 'Saglabāt saņēmēju'),
          cancel: { text: t.cancel, href: w.state('list'), kind: 'quiet' },
          fields: [
            { name: 'name', label: x('Name', 'Название', 'Nosaukums'), value: HOOK.fresh, required: true },
            {
              name: 'address',
              label: n.address,
              value: ARCHIVE_URL,
              type: 'url',
              code: true,
              required: true,
              hint: x('HTTPS only. The address is checked again before every delivery, and redirects are not followed.', 'Только HTTPS. Адрес проверяется заново перед каждой доставкой, перенаправления не выполняются.', 'Tikai HTTPS. Adrese tiek pārbaudīta no jauna pirms katras piegādes, un pāradresācijām netiek sekots.'),
            },
            {
              name: 'events',
              label: n.events,
              value: 'receipts',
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
                    'Получатель сохраняет событие и возвращает его идентификатор, хеш сохранённого и версию. Только тогда событие считается полученным.',
                    'Saņēmējs saglabā notikumu un atgriež tā ID, saglabātā jaucējvērtību un versiju. Tikai tad notikums skaitās saņemts.',
                  ),
                ],
                [
                  'plain',
                  n.plain,
                  x(
                    'Any 2xx answer is taken as sent. The state stays "sent, not acknowledged" and never becomes an acknowledgment.',
                    'Любой ответ 2xx считается отправкой. Состояние остаётся «отправлена, ответа о получении нет» и получением не становится.',
                    'Jebkura 2xx atbilde tiek uzskatīta par nosūtīšanu. Stāvoklis paliek «nosūtīta, atbildes par saņemšanu nav» un par saņemšanu nekļūst.',
                  ),
                ],
              ],
            },
            {
              name: 'secret',
              label: x('Secret reference for the transport signature', 'Ссылка на секрет для транспортной подписи', 'Atsauce uz noslēpumu transporta parakstam'),
              value: 'secrets/test/archive-signing',
              code: true,
              hint: x('The name of the secret, never its value. PactLatch reads the value when it signs a delivery.', 'Имя секрета, а не его значение. PactLatch читает значение, когда подписывает доставку.', 'Noslēpuma nosaukums, nekad tā vērtība. PactLatch nolasa vērtību, kad paraksta piegādi.'),
            },
          ],
        },
      ],
    }),
    'add-not-sent': () => recall(locale, w, unsent(locale, w.pair, states.add()), x('Withdraw: if the recipient was added, it is removed.', 'Отзыв: если получатель добавлен, он удаляется.', 'Atsaukšana: ja saņēmējs ir pievienots, tas tiek noņemts.')),
    'request-withdrawn': () => takenBack(locale, states.list()),
    'test-ok': () => tested(HOOK.ok, OPS_IDS.recipientOk),
    'test-failed': () => ({
      title: x('Test delivery not acknowledged', 'Тестовая доставка: получение не подтверждено', 'Testa piegāde: saņemšana nav apstiprināta'),
      lead: x(
        `Three test deliveries to ${HOOK.bad} ended in three different ways, and none is an acknowledgment. Nothing was marked as delivered.`,
        `Три тестовые доставки в ${HOOK.bad} закончились по-разному, и ни одна не стала подтверждением получения. Ничто не отмечено как доставленное.`,
        `Trīs testa piegādes uz ${HOOK.bad} beidzās trīs dažādos veidos, un neviena nav saņemšanas apstiprinājums. Nekas nav atzīmēts kā piegādāts.`,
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
                [t.todo, x('Return these three fields. A bare 200 is never taken as an acknowledgment.', 'Верните эти три поля. Просто ответ 200 подтверждением не считается никогда.', 'Atgrieziet šos trīs laukus. Tikai 200 nekad netiek uzskatīts par apstiprinājumu.')],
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
      acts: { test: again, back: { text: toList, kind: 'quiet' } },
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
              x('To get acknowledgments', 'Чтобы получать подтверждения', 'Lai saņemtu apstiprinājumus'),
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
          text: x('It must return the event ID, the digest of what it stored and the version. Until then its receipts wait here in order.', 'Он должен возвращать идентификатор события, хеш сохранённого и версию. До тех пор его квитанции ждут здесь по порядку.', 'Tam jāatgriež notikuma ID, saglabātā jaucējvērtība un versija. Līdz tam tā kvītis gaida šeit secībā.'),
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
                [x('Waits from the cursor', 'Ждёт с курсора', 'Gaida no kursora'), x('4 receipts, the oldest since 28 Dec 2026, 16:20 EET', '4 квитанции, самая старая с 28 декабря 2026, 16:20 EET', '4 kvītis, vecākā kopš 2026. gada 28. decembra, 16:20 EET')],
                [x('Attempts ran out', 'Попытки исчерпаны', 'Mēģinājumi izsmelti'), x('2 older receipts, now among the undelivered ones', '2 более старые квитанции, теперь среди недоставленных', '2 vecākas kvītis, tagad starp nepiegādātajām')],
              ],
              note: x(
                'Its events are kept in order from the cursor. Resending a receipt sends the original one with the same event ID and runs no operation again.',
                'Его события хранятся по порядку начиная с курсора. Повторная отправка отправляет исходную квитанцию с тем же идентификатором события и не выполняет операцию заново.',
                'Tā notikumi tiek glabāti secībā no kursora. Atkārtota sūtīšana nosūta sākotnējo kvīti ar to pašu notikuma ID un nevienu operāciju neizpilda vēlreiz.',
              ),
            },
            { title: HOOK.ok, status: receives, rows: [[n.lastAck, lastAck]] },
            { title: HOOK.chat, status: unacked, rows: [[n.lastAck, notDue]] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [
              x('When the attempts run out', 'Когда попытки исчерпаны', 'Kad mēģinājumi ir izsmelti'),
              x('Or after 24 hours at the latest, a receipt leaves this queue for the undelivered receipts, and a person resends it from there.', 'Или самое позднее через 24 часа квитанция уходит из этой очереди в недоставленные, и оттуда её отправляет человек.', 'Vai vēlākais pēc 24 stundām kvīts no šīs rindas pāriet uz nepiegādātajām, un no turienes to nosūta cilvēks.'),
            ],
            [x('The results themselves', 'Сами результаты', 'Paši rezultāti'), x('Not changed: delivery never changes what happened.', 'Не меняются: доставка никогда не меняет то, что произошло.', 'Nemainās: piegāde nekad nemaina to, kas notika.')],
          ],
        },
      ],
      acts: {
        test: again,
        resume: { text: resume, kind: 'plain', off: x('Opens after a test delivery is acknowledged', 'Станет доступно, когда тестовая доставка будет получена', 'Kļūs pieejams, kad testa piegāde būs saņemta') },
        tests: { text: x('See the failed tests', 'Посмотреть неудачные тесты', 'Skatīt neizdevušos testus'), kind: 'quiet' },
        queue: { text: x('See undelivered receipts', 'Открыть недоставленные', 'Atvērt nepiegādātās'), kind: 'quiet' },
      },
    }),
    'retest-ok': () => ({
      title: x(`${HOOK.bad} acknowledged the test`, `${HOOK.bad}: тестовая доставка получена`, `${HOOK.bad}: testa piegāde saņemta`),
      lead: x(
        'It stored the test event and returned a matching digest. It is still isolated: no real event is sent until you resume delivery.',
        'Он сохранил тестовое событие и вернул совпадающий хеш. Он всё ещё изолирован: настоящие события не отправляются, пока вы не возобновите доставку.',
        'Tas saglabāja testa notikumu un atgrieza sakrītošu jaucējvērtību. Tas joprojām ir izolēts: īsti notikumi netiek sūtīti, līdz atsākat piegādi.',
      ),
      marks: [
        [n.delivery, mark(dl.acknowledged)],
        [t.state, isolated],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [n.recipient, [HOOK.bad, { text: OPS_IDS.recipientBad, code: true }]],
            [x('Test event', 'Тестовое событие', 'Testa notikums'), { text: EVENTS.testBad, code: true }],
            [n.sent, d.now],
            [x('Digest sent', 'Отправленный хеш', 'Nosūtītā jaucējvērtība'), { text: DIGEST.sent, code: true }],
            [x('Digest returned', 'Возвращённый хеш', 'Atgrieztā jaucējvērtība'), [{ text: DIGEST.sent, code: true }, { text: x('Matches', 'Совпадает', 'Sakrīt'), tone: 'held' }]],
            [n.cursor, [{ text: EVENTS.bad, code: true }, x('not moved by a test', 'тест его не сдвигает', 'tests to nepārvieto')]],
          ],
        },
      ],
      acts: { resume, back: { text: toList, kind: 'quiet' } },
      events: t.silence,
    }),
    'resume-not-sent': () =>
      silent(locale, w, {
        object: HOOK.bad,
        frame,
        request: resume,
        by: STAFF.admin,
        known: [t.state, x('Isolated', 'Изолирован', 'Izolēts')],
        back: x('If it arrived, the recipient is isolated again. A receipt already sent is not called back.', 'Если запрос дошёл, получатель снова изолируется. Уже отправленная квитанция не возвращается.', 'Ja tas ir saņemts, saņēmējs atkal tiek izolēts. Jau nosūtīta kvīts netiek atsaukta.'),
        kind: 'primary',
      }),
    'resume-withdrawn': () => takenBack(locale, states['retest-ok']()),
    resumed: () => ({
      title: x(`Delivery to ${HOOK.bad} resumed`, `Доставка получателю ${HOOK.bad} возобновлена`, `Piegāde saņēmējam ${HOOK.bad} ir atsākta`),
      lead: x('The 4 receipts that waited are sent in order from the cursor. The same one may arrive more than once, with the same event ID. The 2 undelivered ones are resent by a person.', '4 ожидавшие квитанции отправляются по порядку с курсора. Одна и та же может прийти не раз, с тем же идентификатором события. 2 недоставленные отправляет человек.', '4 gaidošās kvītis tiek sūtītas secībā no kursora. Viena un tā pati var pienākt vairākkārt, ar to pašu notikuma ID. 2 nepiegādātās nosūta cilvēks.'),
      marks: [[t.state, running]],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [n.recipient, [HOOK.bad, { text: OPS_IDS.recipientBad, code: true }]],
            [x('Starts from', 'Начинает с', 'Sāk no'), { text: EVENTS.bad, code: true }],
            [x('Was isolated', 'Был изолирован', 'Bija izolēts'), x('From 28 Dec 2026, 16:20 EET until now', 'С 28 декабря 2026, 16:20 EET до этого момента', 'No 2026. gada 28. decembra, 16:20 EET līdz šim brīdim')],
            [x('Resumed by', 'Кто возобновил', 'Kas atsāka'), [STAFF.admin, d.now]],
            [x('No operation runs again', 'Ни одна операция не повторяется', 'Neviena operācija netiek atkārtota'), x('A delivery sends the original receipt with the same event ID.', 'Доставка отправляет исходную квитанцию с тем же идентификатором события.', 'Piegāde nosūta sākotnējo kvīti ar to pašu notikuma ID.')],
            [t.record, t.audit],
          ],
        },
      ],
      acts: { queue: x('See undelivered receipts', 'Открыть недоставленные', 'Atvērt nepiegādātās'), back: { text: toList, kind: 'quiet' } },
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
  const spec = state === 'stale' || state === 'offline' ? held(locale, w, state, list(), SAID['D05-SUBSCRIPTIONS']) : states[state]?.();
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
    cabinet: x('In the console', 'В консоли', 'Konsolē'),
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
    all: x('To the owner, administrators and operators', 'Владельцу, администраторам и операторам', 'Īpašniekam, administratoriem un operatoriem'),
  };
  const events = {
    decision: x('A decision waits for a person', 'Решение ждёт человека', 'Lēmums gaida cilvēku'),
    unknown: x('Outcome unknown', 'Исход неизвестен', 'Iznākums nav zināms'),
    undelivered: x('A receipt was not delivered', 'Квитанция не доставлена', 'Kvīts nav piegādāta'),
    revocation: x('A revocation is not confirmed', 'Отзыв не подтверждён', 'Atsaukums nav apstiprināts'),
    quota: x('A quota reached 70%', 'Квота достигла 70%', 'Kvota sasniedza 70%'),
    limit: x('A quota reached 90% or 100%', 'Квота достигла 90% или 100%', 'Kvota sasniedza 90% vai 100%'),
    rotation: x('A key rotation is planned', 'Запланирована ротация ключа', 'Plānota atslēgas rotācija'),
    incident: x('An incident was opened or updated', 'Инцидент открыт или обновлён', 'Incidents atvērts vai atjaunināts'),
  };
  const toRules = x('Back to the rules', 'К правилам', 'Atpakaļ pie noteikumiem');
  // email: whether operators get an email about an undelivered receipt; filled: what stands in the form.
  const rules = (filled = false, email = false): AppSpec => ({
    title: x('Notification rules', 'Правила уведомлений', 'Paziņojumu noteikumi'),
    lead: x(
      'Who is told about what, and through which channel. Repeats of the same event are folded into one notice.',
      'Кому и по какому каналу сообщается о событиях. Повторы одного события сворачиваются в одно уведомление.',
      'Kam un pa kuru kanālu tiek ziņots par notikumiem. Viena notikuma atkārtojumi tiek apvienoti vienā paziņojumā.',
    ),
    events: { 'not-sent': x('No answer came', 'Ответа не было', 'Atbildes nebija') },
    blocks: [
      {
        kind: 'table',
        caption: x('Rules in Test, one row per event', 'Правила среды «Тест», одна строка на событие', 'Noteikumi vidē «Tests», viena rinda katram notikumam'),
        head: [n.event, n.cabinet, n.email, n.webhook, n.repeats],
        rows: [
          { cells: [{ text: events.decision, note: to.approver }, yes, yes, no, once.operation] },
          { cells: [{ text: events.unknown, note: to.operators }, yes, yes, HOOK.ok, once.operation] },
          { cells: [{ text: events.undelivered, note: to.operators }, yes, email ? yes : no, no, once.hour] },
          { cells: [{ text: events.revocation, note: to.both }, yes, yes, HOOK.ok, once.day] },
          { cells: [{ text: events.quota, note: to.owners }, yes, yes, no, once.period] },
          { cells: [{ text: events.limit, note: to.all }, yes, yes, no, once.period] },
          { cells: [{ text: events.rotation, note: to.admins }, yes, yes, no, once.rotation] },
          { cells: [{ text: events.incident, note: to.operators }, yes, yes, HOOK.chat, once.update] },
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
          { name: 'email', label: n.email, value: filled ? 'yes' : 'no', options: [['yes', yes], ['no', no]] },
          { name: 'webhook', label: n.webhook, value: '', options: [['', no], ['ops', HOOK.ok], ['chat', HOOK.chat]] },
          { name: 'repeats', label: n.repeats, value: 'hour', options: [['operation', once.operation], ['hour', once.hour], ['day', once.day]] },
        ],
      },
    ],
    acts: { status: x('See delivery status', 'Открыть статус доставки', 'Atvērt piegādes statusu') },
  });
  const states: Record<string, () => AppSpec> = {
    rules: () => rules(),
    'rules-saved': () => rules(true, true),
    'not-saved': () => unsent(locale, w.pair, rules(true)),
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
            { term: n.webhook, both: no },
            { term: n.repeats, both: once.hour },
          ],
        },
        { kind: 'facts', rows: [[x('Applies to', 'Действует для', 'Attiecas uz'), x('Events from this moment on', 'Событий с этого момента', 'Notikumiem no šī brīža')], [t.when, d.now], [t.record, t.audit]] },
      ],
      acts: { back: { text: toRules, kind: 'quiet' } },
    }),
    status: () => ({
      title: x('Notification delivery status', 'Статус доставки уведомлений', 'Paziņojumu piegādes statuss'),
      lead: x('Each notice and each channel has its own state. An email that a mail server accepted is not yet an email that a person read.', 'У каждого уведомления и каждого канала своё состояние. Письмо, принятое почтовым сервером, ещё не письмо, прочитанное человеком.', 'Katram paziņojumam un katram kanālam ir savs stāvoklis. E-pasts, ko pieņēmis pasta serveris, vēl nav e-pasts, ko izlasījis cilvēks.'),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('One email came back', 'Одно письмо вернулось', 'Viena vēstule atgriezās'),
          text: x(`The notice about the quota did not reach ${mail(STAFF.owner)}. The same notice waits in the console, where ${STAFF.owner} reads it after signing in.`, `Уведомление о квоте не дошло до ${mail(STAFF.owner)}. То же уведомление ждёт в консоли, где ${STAFF.owner} прочитает его после входа.`, `Paziņojums par kvotu nesasniedza ${mail(STAFF.owner)}. Tas pats paziņojums gaida konsolē, kur ${STAFF.owner} to izlasīs pēc pierakstīšanās.`),
        },
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('Notices sent on 29 Dec 2026, the newest first', 'Уведомления за 29 декабря 2026, сначала новые', '2026. gada 29. decembra paziņojumi, jaunākie vispirms'),
          head: [x('Notice', 'Уведомление', 'Paziņojums'), x('Channel', 'Канал', 'Kanāls'), x('To', 'Кому', 'Kam'), t.state, x('How it is known', 'Откуда известно', 'Kā zināms')],
          rows: [
            { cells: [{ text: events.incident, note: OPS_IDS.incident }, n.cabinet, STAFF.operator, { text: x('Queued', 'В очереди', 'Rindā'), tone: 'open' }, x('In the queue since 14:10 EET', 'В очереди с 14:10 EET', 'Rindā kopš 14:10 EET')] },
            { cells: [{ text: events.quota, note: to.owners }, n.email, mail(STAFF.owner), { text: x('Bounced', 'Возвращено', 'Atgriezts'), tone: 'alert' }, x('Address refused, 14:10 EET', 'Адрес отклонён, 14:10 EET', 'Adrese noraidīta, 14:10 EET')] },
            { cells: [{ text: events.rotation, note: KID.next }, n.email, mail(STAFF.admin), { text: x('Deferred', 'Отложено', 'Atlikts'), tone: 'open' }, x('Next attempt 14:25 EET, in 15 min', 'Следующая попытка 14:25 EET, через 15 мин', 'Nākamais mēģinājums 14:25 EET, pēc 15 min')] },
            { cells: [{ text: events.unknown, note: OPS_IDS.storesLate }, n.cabinet, STAFF.operator, { text: x('Delivered', 'Доставлено', 'Piegādāts'), tone: 'held' }, x('Opened, 12:46 EET', 'Открыто, 12:46 EET', 'Atvērts, 12:46 EET')] },
            { cells: [{ text: events.unknown, note: OPS_IDS.storesLate }, n.email, mail(STAFF.operator), { text: x('Accepted', 'Принято', 'Pieņemts'), tone: 'open' }, x('Mail server accepted, 12:45 EET', 'Принято сервером, 12:45 EET', 'Serveris pieņēma, 12:45 EET')] },
            { cells: [{ text: events.unknown, note: OPS_IDS.storesLate }, n.webhook, HOOK.ok, { text: x('Delivered', 'Доставлено', 'Piegādāts'), tone: 'held' }, x('ACK, digest matches, 12:44 EET', 'ACK, хеш совпал, 12:44 EET', 'ACK, jaucējvērtība sakrīt, 12:44 EET')] },
          ],
          pager: { label: x('Pages', 'Страницы', 'Lapas'), said: x('Rows 1 to 6 of 212', 'Строки 1–6 из 212', 'Rindas 1.–6. no 212'), next: { text: x('Next 6', 'Следующие 6', 'Nākamās 6'), href: w.state('status') }, pages: 36, page: 1, to: w.state('status') },
        },
        o.demo,
      ],
      acts: { failed: { text: x('Show the failed ones', 'Показать неудачные', 'Rādīt neizdevušos'), kind: 'quiet' }, back: { text: toRules, kind: 'quiet' } },
    }),
    'status-failed': () => ({
      title: x('Notices that did not arrive', 'Недошедшие уведомления', 'Nesasniegušie paziņojumi'),
      lead: x('A notice that a channel refused is not sent there again until the address is put right.', 'Уведомление, от которого канал отказался, туда больше не отправляется, пока адрес не исправлен.', 'Paziņojums, ko kanāls atteica, tur vairs netiek sūtīts, līdz adrese ir izlabota.'),
      blocks: [
        {
          kind: 'table',
          caption: x('1 failed of 212 notices of 29 Dec 2026', 'Не дошло 1 из 212 уведомлений за 29 декабря 2026', 'Nesasniedza 1 no 212 paziņojumiem 2026. gada 29. decembrī'),
          head: [x('Notice', 'Уведомление', 'Paziņojums'), x('Channel', 'Канал', 'Kanāls'), x('To', 'Кому', 'Kam'), t.state, x('How it is known', 'Откуда известно', 'Kā zināms')],
          rows: [
            { cells: [{ text: events.quota, note: to.owners }, n.email, mail(STAFF.owner), { text: x('Bounced', 'Возвращено', 'Atgriezts'), tone: 'alert' }, x('Address refused, 14:10 EET', 'Адрес отклонён, 14:10 EET', 'Adrese noraidīta, 14:10 EET')] },
          ],
        },
        { kind: 'facts', rows: [[x('Address on record', 'Адрес в профиле', 'Adrese profilā'), [{ text: mail(STAFF.owner), code: true }, x(`Only ${STAFF.owner} changes it, in the account settings.`, `Изменить его может только ${STAFF.owner} в настройках учётной записи.`, `To maina tikai ${STAFF.owner} konta iestatījumos.`)]]] },
      ],
      acts: { members: { text: x('Open the members', 'Открыть участников', 'Atvērt dalībniekus'), kind: 'quiet' }, all: { text: x('Show all notices', 'Показать все', 'Rādīt visus'), kind: 'quiet' } },
    }),
  };
  const spec = states[state]?.();
  return spec && { ...spec, frame };
};

const quotas: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const frame = o.frame();
  const LIMIT = 120;
  const pct = (part: number) => x(`${part}% of the limit`, `${part}% предела`, `${part}% no robežas`);
  const read = state === 'stale' ? '13:23' : '14:10';
  const meter = (commands: number, more: Meter['rows'] = []): Block => ({
    kind: 'meter',
    caption: x(
      `Use in Test on 29 Dec 2026, as of ${read} EET. The two ticks on each bar are the notices at 70% and 90%.`,
      `Использование в среде «Тест» 29 декабря 2026, на ${read} EET. Две отметки на каждой шкале — уведомления при 70% и 90%.`,
      `Izlietojums vidē «Tests» 2026. gada 29. decembrī, plkst. ${read} EET. Divas atzīmes uz katras joslas ir paziņojumi pie 70% un 90%.`,
    ),
    head: [x('Measure', 'Показатель', 'Rādītājs'), x('Now', 'Сейчас', 'Tagad'), x('Limit', 'Предел', 'Robeža'), x('Basis', 'Основа', 'Pamats')],
    rows: [
      {
        name: x('Commands in the present minute', 'Команды за текущую минуту', 'Komandas pašreizējā minūtē'),
        value: String(commands),
        limit: String(LIMIT),
        share: commands / LIMIT,
        ticks: [0.7, 0.9],
        basis: o.basis.fact,
        note: pct(Math.round((commands / LIMIT) * 100)),
      },
      { name: x('Bytes of requests today', 'Объём запросов за сегодня', 'Pieprasījumu apjoms šodien'), value: x('212 MiB', '212 МиБ', '212 MiB'), limit: x('1024 MiB', '1024 МиБ', '1024 MiB'), share: 212 / 1024, ticks: [0.7, 0.9], basis: o.basis.fact, note: pct(21) },
      { name: x('Operations running at once', 'Операции, выполняемые одновременно', 'Vienlaikus izpildāmās operācijas'), value: '6', limit: '20', share: 0.3, ticks: [0.7, 0.9], basis: o.basis.fact, note: pct(30) },
      ...more,
    ],
  });
  const rules: Block = {
    kind: 'facts',
    rows: [
      [x('At 70%', 'При 70%', 'Pie 70%'), x('The owner and the administrators are told once per period. Nothing is refused.', 'Владельцу и администраторам сообщается один раз за период. Ничто не отклоняется.', 'Īpašniekam un administratoriem tiek paziņots vienreiz periodā. Nekas netiek noraidīts.')],
      [x('At 90%', 'При 90%', 'Pie 90%'), x('They are told again, and the operators too. Nothing is refused.', 'Им сообщается ещё раз, и операторам тоже. Ничто не отклоняется.', 'Viņiem tiek paziņots vēlreiz, un arī operatoriem. Nekas netiek noraidīts.')],
      [x('At 100%', 'При 100%', 'Pie 100%'), x('New requests are refused before admission with a time to retry. Accepted ones finish.', 'Новые запросы отклоняются до приёма, с указанием времени повтора. Принятые завершаются.', 'Jauni pieprasījumi tiek noraidīti pirms pieņemšanas, norādot atkārtošanas laiku. Pieņemtie tiek pabeigti.')],
      [
        x('Who sets the limits', 'Кто задаёт пределы', 'Kas nosaka robežas'),
        x(
          `The operator of the managed cloud that runs ${ORG.name}. A higher limit is asked for in a support case.`,
          `Оператор управляемого облака, в котором работает ${ORG.name}. Более высокий предел запрашивают через обращение в поддержку.`,
          `Pārvaldītā mākoņa operators, kurā darbojas ${ORG.name}. Augstāku robežu lūdz atbalsta pieteikumā.`,
        ),
      ],
    ],
  };
  const told = { text: x('Change who is told', 'Изменить, кому сообщается', 'Mainīt, kam tiek ziņots'), kind: 'quiet' as const };
  const next = {
    apps: x('Open the agent applications', 'Открыть приложения агентов', 'Atvērt aģentu lietotnes'),
    raise: { text: x('Ask for a higher limit', 'Запросить больший предел', 'Lūgt augstāku robežu'), kind: 'plain' as const },
    notify: told,
  };
  const states: Record<string, () => AppSpec> = {
    usage: () => ({
      title: x('Quotas', 'Квоты', 'Kvotas'),
      lead: x(
        'Commands, bytes and concurrency in Test. All three are below 70% of their limits, so no notice was sent.',
        'Команды, байты и одновременность в среде «Тест». Все три показателя ниже 70% своих пределов, поэтому уведомлений не было.',
        'Komandas, baiti un vienlaicīgums vidē «Tests». Visi trīs rādītāji ir zem 70% no savām robežām, tāpēc paziņojumu nav bijis.',
      ),
      blocks: [meter(42), rules, o.demo],
      acts: { notify: told },
    }),
    'at-70': () => ({
      title: x('A quota is at 70 percent', 'Квота достигла 70 процентов', 'Kvota sasniegusi 70 procentus'),
      lead: x(
        'Commands in the present minute reached 84 of 120, which is 70% of the limit. Nothing is refused; the next notice comes at 90%, which is 108.',
        'Число команд за текущую минуту достигло 84 из 120, это 70% предела. Ничто не отклоняется; следующее уведомление будет при 90%, то есть при 108.',
        'Komandu skaits pašreizējā minūtē sasniedza 84 no 120, tas ir 70% no robežas. Nekas netiek noraidīts; nākamais paziņojums būs pie 90%, tas ir, pie 108.',
      ),
      top: [
        {
          kind: 'notice',
          title: x('The first notice was sent', 'Отправлено первое уведомление', 'Nosūtīts pirmais paziņojums'),
          text: x(`${STAFF.owner} and ${STAFF.admin} were told at 14:10 EET, when it passed 70%. The operators are told at 90%.`, `${STAFF.owner} и ${STAFF.admin} извещены в 14:10 EET, при переходе через 70%. Операторов известят при 90%.`, `${STAFF.owner} un ${STAFF.admin} informēti 14:10 EET, kad tika pārsniegti 70%. Operatorus informēs pie 90%.`),
        },
      ],
      blocks: [meter(84), rules, o.demo],
      acts: next,
    }),
    'near-limit': () => ({
      title: x('A quota is at 80 percent', 'Квота достигла 80 процентов', 'Kvota sasniegusi 80 procentus'),
      lead: x(
        'Commands in the present minute reached 96 of 120, which is 80% of the limit: past the notice at 70%, and 12 below the one at 90%. Nothing is refused yet.',
        'Число команд за текущую минуту достигло 96 из 120, это 80% предела: уведомление при 70% уже было, до уведомления при 90% осталось 12. Пока ничто не отклоняется.',
        'Komandu skaits pašreizējā minūtē sasniedza 96 no 120, tas ir 80% no robežas: paziņojums pie 70% jau bija, līdz paziņojumam pie 90% atlikušas 12. Pagaidām nekas netiek noraidīts.',
      ),
      top: [
        {
          kind: 'notice',
          title: x('At 120 a minute new requests are refused', 'При 120 в минуту новые запросы отклоняются', 'Pie 120 minūtē jauni pieprasījumi tiek noraidīti'),
          text: x(
            `Slow the client down, or ask for a higher limit. ${STAFF.owner} and ${STAFF.admin} were told once, at 70%, at 14:10 EET.`,
            `Замедлите клиент или запросите более высокий предел. ${STAFF.owner} и ${STAFF.admin} получили одно сообщение, при 70%, в 14:10 EET.`,
            `Palēniniet klientu vai lūdziet augstāku robežu. ${STAFF.owner} un ${STAFF.admin} saņēma vienu paziņojumu, pie 70%, 14:10 EET.`,
          ),
        },
      ],
      blocks: [meter(96), rules, o.demo],
      acts: next,
    }),
    'at-90': () => ({
      title: x('A quota is at 90 percent', 'Квота достигла 90 процентов', 'Kvota sasniegusi 90 procentus'),
      lead: x(
        'Commands in the present minute reached 108 of 120, which is 90% of the limit. Nothing is refused yet; 12 more in this minute reach the limit.',
        'Число команд за текущую минуту достигло 108 из 120, это 90% предела. Пока ничто не отклоняется; ещё 12 в эту минуту — и предел достигнут.',
        'Komandu skaits pašreizējā minūtē sasniedza 108 no 120, tas ir 90% no robežas. Pagaidām nekas netiek noraidīts; vēl 12 šajā minūtē, un robeža ir sasniegta.',
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('The second notice was sent', 'Отправлено второе уведомление', 'Nosūtīts otrais paziņojums'),
          text: x(
            `${STAFF.owner}, ${STAFF.admin} and the operator ${STAFF.operator} were told at 14:10 EET. At 120 a minute new requests are refused with a time to retry.`,
            `${STAFF.owner}, ${STAFF.admin} и оператор ${STAFF.operator} получили сообщение в 14:10 EET. При 120 в минуту новые запросы отклоняются с указанием времени повтора.`,
            `${STAFF.owner}, ${STAFF.admin} un operatore ${STAFF.operator} saņēma paziņojumu 14:10 EET. Pie 120 minūtē jauni pieprasījumi tiek noraidīti, norādot atkārtošanas laiku.`,
          ),
        },
      ],
      blocks: [meter(108), rules, o.demo],
      acts: next,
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
        rules,
        o.demo,
      ],
      acts: { raise: next.raise.text, apps: { text: next.apps, kind: 'quiet' } },
    }),
  };
  const spec = state === 'stale' ? held(locale, w, state, states.usage(), SAID['D05-QUOTAS']) : states[state]?.();
  return spec && { ...spec, frame };
};

// What is old, what is held and what can still be done, said for each screen in its own words.
const SAID: Record<string, NonNullable<Entry['says']>> = {
  'D05-AGENT-APPS': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. An application may have been added or revoked since; refresh before you change one.',
      'Предел — 15 минут. За это время приложение могли добавить или отозвать; обновите страницу, прежде чем что-то менять.',
      'Robeža ir 15 minūtes. Pa šo laiku lietotni varēja pievienot vai atsaukt; atsvaidziniet, pirms kaut ko maināt.',
    ],
    reopen: [
      'You opened the agent applications again. The list is the one the server holds, and no application was created twice.',
      'Вы снова открыли приложения агентов. Список взят с сервера, и ни одно приложение не создано дважды.',
      'Jūs atvērāt aģentu lietotnes vēlreiz. Saraksts ir tāds, kāds tas ir serverī, un neviena lietotne nav izveidota divreiz.',
    ],
  },
  'D05-CREDENTIALS': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. A credential may have been rotated or revoked since; refresh before you rotate or revoke one.',
      'Предел — 15 минут. За это время учётные данные могли сменить или отозвать; обновите страницу, прежде чем менять или отзывать их.',
      'Robeža ir 15 minūtes. Pa šo laiku akreditācijas datus varēja nomainīt vai atsaukt; atsvaidziniet, pirms tos maināt vai atsaucat.',
    ],
    reopen: [
      'You opened the credentials again. No secret is shown a second time, and nothing was rotated or revoked while the page was closed.',
      'Вы снова открыли учётные данные. Секрет второй раз не показывается, и пока страница была закрыта, ничего не сменили и не отозвали.',
      'Jūs atvērāt akreditācijas datus vēlreiz. Noslēpums otrreiz netiek rādīts, un, kamēr lapa bija aizvērta, nekas nav nomainīts vai atsaukts.',
    ],
  },
  'D05-SIGNING-KEYS': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. A key may have been rotated or archived since; refresh before you start a rotation.',
      'Предел — 15 минут. За это время ключ могли сменить или отправить в архив; обновите страницу, прежде чем начинать смену.',
      'Robeža ir 15 minūtes. Pa šo laiku atslēgu varēja nomainīt vai arhivēt; atsvaidziniet, pirms sākat nomaiņu.',
    ],
    reopen: [
      'You opened the signing keys again. The active key is the one the server holds, and no rotation was started twice.',
      'Вы снова открыли ключи подписи. Действующий ключ — тот, который хранит сервер, и ни одна смена не начата дважды.',
      'Jūs atvērāt parakstīšanas atslēgas vēlreiz. Aktīvā atslēga ir tā, kas ir serverī, un neviena nomaiņa nav sākta divreiz.',
    ],
  },
  'D05-SUBSCRIPTIONS': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. A delivery may have been acknowledged or have failed since; refresh before you change a recipient.',
      'Предел — 15 минут. За это время доставку могли подтвердить, или она могла не удаться; обновите страницу, прежде чем менять получателя.',
      'Robeža ir 15 minūtes. Pa šo laiku piegāde varēja tikt apstiprināta vai neizdoties; atsvaidziniet, pirms maināt saņēmēju.',
    ],
    reopen: [
      'You opened the recipients again. Deliveries went on while the page was closed, and no test message was sent twice.',
      'Вы снова открыли получателей. Пока страница была закрыта, доставка шла своим чередом, и ни одно тестовое сообщение не отправлено дважды.',
      'Jūs atvērāt saņēmējus vēlreiz. Kamēr lapa bija aizvērta, piegāde turpinājās, un neviens testa ziņojums nav nosūtīts divreiz.',
    ],
  },
  'D05-NOTIFY': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. Another person may have changed a rule since; refresh before you edit one.',
      'Предел — 15 минут. За это время правило мог изменить кто-то другой; обновите страницу, прежде чем его править.',
      'Robeža ir 15 minūtes. Pa šo laiku noteikumu varēja mainīt kāds cits; atsvaidziniet, pirms to labojat.',
    ],
    reopen: [
      'You opened the notification rules again. The rules are as they were last saved, and no notice was sent twice.',
      'Вы снова открыли правила уведомлений. Правила такие, какими их сохранили в последний раз, и ни одно уведомление не отправлено дважды.',
      'Jūs atvērāt paziņojumu noteikumus vēlreiz. Noteikumi ir tādi, kādi tie saglabāti pēdējo reizi, un neviens paziņojums nav nosūtīts divreiz.',
    ],
  },
  'D05-QUOTAS': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. Usage is counted by the minute, so these numbers are not the present load; refresh to see it.',
      'Предел — 15 минут. Расход считается по минутам, поэтому эти числа не показывают нынешнюю нагрузку; обновите страницу, чтобы её увидеть.',
      'Robeža ir 15 minūtes. Patēriņu skaita pa minūtēm, tāpēc šie skaitļi nerāda pašreizējo slodzi; atsvaidziniet, lai to redzētu.',
    ],
    reopen: [
      'You opened the quotas again. The numbers are read from the server anew, and opening the page counts against no quota.',
      'Вы снова открыли квоты. Числа прочитаны с сервера заново, и открытие страницы не расходует ни одну квоту.',
      'Jūs atvērāt kvotas vēlreiz. Skaitļi ir nolasīti no servera no jauna, un lapas atvēršana netērē nevienu kvotu.',
    ],
  },
};

export const d05b: Record<string, Entry> = {
  'D05-AGENT-APPS': { build: apps, frame: 'console', nav: 'apps', base: 'list', noun: ['the agent applications', 'приложения агентов', 'aģentu lietotnes'], part: ['The last use of each application', 'последнее использование каждого приложения', 'katras lietotnes pēdējā izmantošana'], says: SAID['D05-AGENT-APPS'] },
  'D05-CREDENTIALS': { build: credentials, frame: 'console', nav: 'credentials', base: 'list', noun: ['the credentials', 'учётные данные', 'akreditācijas dati'], part: ['The last use of each credential', 'последнее использование каждого ключа доступа', 'katras piekļuves atslēgas pēdējā izmantošana'], says: SAID['D05-CREDENTIALS'] },
  'D05-SIGNING-KEYS': { build: keys, frame: 'console', nav: 'keys', base: 'active', noun: ['the signing keys', 'ключи подписи', 'parakstīšanas atslēgas'], part: ['The state of the key service', 'состояние службы ключей', 'atslēgu dienesta stāvoklis'], says: SAID['D05-SIGNING-KEYS'] },
  'D05-SUBSCRIPTIONS': { build: recipients, frame: 'console', nav: 'recipients', base: 'list', noun: ['the event recipients', 'получатели событий', 'notikumu saņēmēji'], part: ['The last ACK of each recipient', 'последний ACK каждого получателя', 'katra saņēmēja pēdējais ACK'], says: SAID['D05-SUBSCRIPTIONS'] },
  'D05-NOTIFY': { build: notify, frame: 'console', nav: 'notify', base: 'rules', noun: ['the notification rules', 'правила уведомлений', 'paziņojumu noteikumi'], part: ['The delivery status', 'статус доставки', 'piegādes statuss'], says: SAID['D05-NOTIFY'] },
  'D05-QUOTAS': { build: quotas, frame: 'console', nav: 'quotas', base: 'usage', noun: ['the quotas', 'квоты', 'kvotas'], part: ['The present use', 'текущее использование', 'pašreizējais izlietojums'], says: SAID['D05-QUOTAS'] },
};
