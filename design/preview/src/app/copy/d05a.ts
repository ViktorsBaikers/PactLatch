// D05, the developer's part: the action catalogue, the services, and the path that connects a service nobody described in advance
// (method, schema, mapping, test, manifest, write). Every name, version, date, address and number is fictional.
import { say3, type Block, type Cell, type Link, type Row } from '../../site/spec';
import type { Locale } from '../../system/shared/fixture';
import type { AppBuild, AppSpec, Entry, Say } from '../spec';
import { standard as shared, trace, when } from './common';
import { COPY, held, silent, takenBack, unsent } from './d05c';
import { IDS, deal, mark } from './deal';
import { OPS_IDS, ORG, POLICY, SERVICES, STAFF, UNIT, ops } from './ops';
import { proof } from './proof';

const S = SERVICES.stores;
// A failed load inside the six-step path: the page keeps its path, so a person keeps their place in it. The standard error page drops the path.
const lost = (locale: Locale, pair: string, head: Pick<AppSpec, 'title' | 'crumb' | 'frame'>, top: Block[], noun: string): AppSpec => {
  const no = shared(locale);
  return {
    ...head,
    top: [...top, { kind: 'notice', alert: true, title: no.error.title, text: no.error.text }],
    blocks: [{ kind: 'facts', rows: [[no.error.asked, no.error.load.replace('{noun}', noun)], [no.error.reason, no.error.timeout], [no.error.trace, { text: trace(pair), code: true }], [no.error.changed, no.error.nothing]] }],
    acts: { retry: no.acts.retry },
  };
};
const A = SERVICES.air;
const H = SERVICES.hotel;
const R = SERVICES.weather;
// The name of the secret. Its value is never part of a page, a manifest or a log.
const SECRET = 'stores/api-token';
const FILE = 'stores-desk-openapi.yaml';
const SANDBOX = 'https://sandbox.stores.fernhill.example';
const API = { resolve: 'GET /stock/{sku}', execute: 'POST /issues', readback: 'GET /issues/{id}', lookup: 'GET /requests/{request_id}', revoke: 'POST /issues/{id}/revoke' };
const FACTS = 'employee, item, quantity, stock_left, issue_id, serial';
const TEST_REQUEST = 'req_st_test_01';
const TEST_ISSUE = 'iss_test_01';

const DECLARATION = `action: issue_equipment
version: 2
service: stores-desk
profile: remote
input:
  employee: { type: string, required: true }
  item: { type: string, required: true }
  quantity: { type: integer, minimum: 1, maximum: 1 }
result:
  issue_id: { type: string }
  serial: { type: string }
  stock_left: { type: integer, minimum: 0 }
required_facts: [employee, item, quantity, stock_left, issue_id, serial]
approval: each_time
idempotency:
  key: request_id
  scope: [organization, environment, service, subject, operation]
readback: GET /issues/{id}
lookup: GET /requests/{request_id}
compensations: [revoke_issue]`;

const MANIFEST = `manifest: stores-desk
environment: test
auth:
  type: bearer
  secret_ref: stores/api-token
actions:
  issue_equipment:
    profile: remote
    resolve: GET /stock/{sku}
    execute: POST /issues
    readback: GET /issues/{id}
    lookup: GET /requests/{request_id}
    correlation_key: request_id
    post_commit_event: issue.created
    consent: each_time
    facts:
      employee: recipient.employee_id
      item: sku
      quantity: qty
      stock_left: stock.available
      issue_id: id
      serial: unit.serial
      cost_centre: recipient.cost_centre
    errors:
      409 out_of_stock: sold_out
      409 duplicate_request: first_result
      403 not_entitled: denied
      422 unit_reserved: retry
      429 rate_limited: retry
      503 not_accepted: retry
      default: unknown
    compensate: revoke_issue
    x-warehouse-zone: B2
    legacy_flags: [2, 7]
    unit.custom: {}`;

const words = (locale: Locale) => {
  const x = say3(locale);
  const o = ops(locale);
  const steps = (label: string, items: string[], at: number): Block => ({ kind: 'steps', label, items, at });
  return {
    o,
    admin: o.frame(STAFF.admin),
    owner: o.frame(STAFF.owner),
    silence: { 'not-sent': x('No answer came', 'Ответа не было', 'Atbildes nebija') },
    code: (text: string): Cell => ({ text, code: true }),
    day: (n: number) => x(`${n} Dec 2026`, `${n} декабря 2026`, `2026. gada ${n}. decembrī`),
    at: (n: number, time: string) => x(`${n} Dec 2026, ${time} EET`, `${n} декабря 2026, ${time} EET`, `2026. gada ${n}. decembrī, ${time} EET`),
    version: (n: number) => x(`Version ${n}`, `Версия ${n}`, `${n}. versija`),
    test: x('Test', 'Тест', 'Tests'),
    live: x('Live', 'Рабочая среда', 'Darba vide'),
    service: x('Service', 'Сервис', 'Pakalpojums'),
    profile: x('Guarantee profile', 'Профиль гарантий', 'Garantiju profils'),
    write: x('Write', 'Запись', 'Rakstīšana'),
    tests: x('Contract tests', 'Контрактные тесты', 'Līguma testi'),
    receipt: x('Receipt', 'Квитанция', 'Kvīts'),
    operation: x('Operation', 'Операция', 'Operācija'),
    action: x('Action', 'Действие', 'Darbība'),
    sandbox: x('Sandbox', 'Песочница', 'Smilškaste'),
    secret: x('Secret reference', 'Ссылка на секрет', 'Atsauce uz noslēpumu'),
    environment: x('Environment', 'Среда', 'Vide'),
    each: x('A person decides each issue', 'Каждую выдачу решает человек', 'Katru izsniegumu izlemj cilvēks'),
    nothing: x('Nothing', 'Ничего', 'Nekas'),
    connect: x('Connect a service', 'Подключить сервис', 'Pievienot pakalpojumu'),
    toServices: x('Back to services', 'К списку сервисов', 'Pie pakalpojumiem'),
    draft: x('Open the draft manifest', 'Открыть черновик', 'Atvērt melnrakstu'),
    unknown: { text: x('Outcome unknown', 'Исход неизвестен', 'Iznākums nav zināms'), tone: 'open' } as Cell,
    on: { text: x('On', 'Включена', 'Ieslēgta'), tone: 'lit' } as Cell,
    back: (text: string): Say => ({ text, kind: 'quiet' }),
    retry: x('Retry protection', 'Защита от повторов', 'Aizsardzība pret atkārtojumiem'),
    off: { text: x('Off, read only', 'Выключена, только чтение', 'Izslēgta, tikai lasīšana'), tone: 'over' } as Cell,
    passed: { text: x('Passed', 'Пройдены', 'Izturēti'), tone: 'held' } as Cell,
    never: { text: x('Never shown', 'Никогда не показывается', 'Nekad netiek rādīta'), withheld: true } as Cell,
    copy: { action: x('Copy', 'Скопировать', 'Kopēt'), done: x('Copied.', 'Скопировано.', 'Nokopēts.'), failed: x('Not copied. The text is selected: press Ctrl+C.', 'Не скопировано. Текст выделен: нажмите Ctrl+C.', 'Nav nokopēts. Teksts ir iezīmēts: nospiediet Ctrl+C.') },
    // The six steps of connecting a service are the one counter; the part of the mapping that is open is named under them, with the one after it.
    path: (n: number) =>
      steps(
        x('Steps of connecting a service', 'Шаги подключения сервиса', 'Pakalpojuma pievienošanas soļi'),
        [x('Method', 'Способ', 'Veids'), x('Schema', 'Схема', 'Shēma'), x('Mapping', 'Сопоставление', 'Sasaiste'), x('Test', 'Тест', 'Tests'), x('Manifest', 'Манифест', 'Manifests'), x('Write', 'Запись', 'Rakstīšana')],
        n,
      ),
    mapping: (n: number): Block => {
      const parts = [x('operation', 'операция', 'operācija'), x('authorization', 'авторизация', 'autorizācija'), x('fields', 'поля', 'lauki'), x('errors', 'ошибки', 'kļūdas'), x('correlation', 'корреляция', 'korelācija'), x('consent', 'согласие', 'piekrišana'), x('difference', 'разница', 'atšķirība')];
      const after = parts[n + 1] ?? x('the test', 'тест', 'tests');
      return { kind: 'text', text: x(`Mapping: ${parts[n]}. After it: ${after}.`, `Сопоставление: ${parts[n]}. Дальше: ${after}.`, `Sasaiste: ${parts[n]}. Pēc tam: ${after}.`) };
    },
  };
};

const actions: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const frame = t.admin;
  const title = x('Actions', 'Действия', 'Darbības');
  const back = x('Back to actions', 'К списку действий', 'Atpakaļ pie darbībām');
  const states: Record<string, () => AppSpec> = {
    list: () => {
      const clear = { text: x('Show all', 'Показать все', 'Rādīt visas'), href: w.state('list'), kind: 'quiet' as const };
      const row = (name: string, service: { id: string; name: string }, version: string, profile: string, limit: string, href?: string) => ({
        cells: [href ? { text: name, href } : t.code(name), service.name, version, t.code(profile), { text: limit, part: true }] as Cell[],
        keys: { service: service.id },
      });
      return {
        title,
        frame,
        lead: x(
          'These are the actions published in Test that your role may read. An action you may not see is not listed and not counted.',
          'Здесь действия, опубликованные в среде «Тест», которые ваша роль может читать. Действие, которое вам видеть нельзя, не показано и не сосчитано.',
          'Šeit ir vidē «Tests» publicētās darbības, kuras jūsu loma drīkst lasīt. Darbība, kuru jums redzēt nav ļauts, nav ne rādīta, ne ieskaitīta.',
        ),
        blocks: [
          {
            kind: 'filter',
            label: x('Filter the actions', 'Фильтр действий', 'Darbību filtrs'),
            fields: [{ name: 'service', label: t.service, options: [['', x('All services', 'Все сервисы', 'Visi pakalpojumi')], [S.id, S.name], [A.id, A.name], [H.id, H.name], [R.id, R.name]] }],
            said: x('Showing {n} of {all}', 'Показано {n} из {all}', 'Parādītas {n} no {all}'),
            clear,
            none: { title: x('No action matches', 'Подходящих действий нет', 'Neviena darbība neatbilst'), text: x('This service has published no action that you may read.', 'У этого сервиса нет опубликованных действий, которые вам можно читать.', 'Šim pakalpojumam nav publicētu darbību, kuras jums ļauts lasīt.'), action: clear },
          },
          {
            kind: 'table',
            caption: x('Actions published in Test', 'Действия, опубликованные в среде «Тест»', 'Vidē «Tests» publicētās darbības'),
            head: [t.action, t.service, x('Version', 'Версия', 'Versija'), t.profile, x('Limit', 'Предел', 'Robeža')],
            rows: [
              row(S.action, S, '2', 'remote', x('1 unit per request', '1 единица на запрос', '1 vienība pieprasījumā'), w.to('open')),
              row('revoke_issue', S, '1', 'remote', x('Own issues only', 'Только свои выдачи', 'Tikai savi izsniegumi')),
              row(A.action, A, '3', 'remote', x('1 passenger', '1 пассажир', '1 pasažieris')),
              row(H.action, H, '1', 'remote', x('1 room per request', '1 номер на запрос', '1 numurs pieprasījumā')),
              row(R.action, R, '1', 'observe', x('Read only since 9 Dec', 'Только чтение с 9 декабря', 'Tikai lasīšana kopš 09.12.'), w.to('removed')),
            ],
          },
        ],
      };
    },
    version: () => ({
      title: x(`${S.action}, version 2`, `${S.action}, версия 2`, `${S.action}, 2. versija`),
      frame,
      lead: x(
        `Issues one unit of equipment to an employee at ${S.name}. Published in Test; version 1 stays readable.`,
        `Выдаёт сотруднику одну единицу оборудования в ${S.name}. Опубликовано в тестовой среде; версия 1 остаётся доступной для чтения.`,
        `Izsniedz darbiniekam vienu aprīkojuma vienību pakalpojumā ${S.name}. Publicēts testa vidē; 1. versija paliek lasāma.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.service, [S.name, t.code(S.domain)]],
            [t.profile, [t.code('remote'), x('The command is sent, then the result is read at the source.', 'Команда отправляется, затем результат читается у источника.', 'Komanda tiek nosūtīta, pēc tam rezultātu nolasa pie avota.')]],
            [x('Approval', 'Одобрение', 'Apstiprināšana'), x('A person decides each issue. There is no standing grant.', 'Каждую выдачу решает человек. Постоянного поручения нет.', 'Katru izsniegumu izlemj cilvēks. Pastāvīga pilnvarojuma nav.')],
            [t.retry, [t.code('request_id'), x('A repeat with the same key returns the first result.', 'Повтор с тем же ключом возвращает первый результат.', 'Atkārtojums ar to pašu atslēgu atgriež pirmo rezultātu.')]],
            [x('Readback', 'Независимое чтение', 'Neatkarīgā nolasīšana'), [t.code(API.readback), x('The issue, the unit and the stock left', 'Выдача, единица и остаток', 'Izsniegums, vienība un atlikums')]],
            [x('Compensations', 'Компенсации', 'Kompensācijas'), [t.code('revoke_issue'), x('The only reverse operation that is declared.', 'Единственная объявленная обратная операция.', 'Vienīgā deklarētā apgrieztā darbība.')]],
          ],
        },
        { kind: 'code', label: x('Declaration with the input and result schemas', 'Объявление со схемами входа и результата', 'Deklarācija ar ievades un rezultāta shēmām'), text: DECLARATION, copy: t.copy },
      ],
      acts: { back: t.back(back) },
    }),
    'capability-removed': () => {
      const declared: Cell = { text: x('Declared', 'Объявлено', 'Deklarēts'), tone: 'held' };
      const removed: Cell = { text: x('Removed', 'Убрано', 'Izņemts'), tone: 'over' };
      return {
        title: x(`Write removed at ${R.name}`, `Запись убрана для ${R.name}`, `Rakstīšana izņemta: ${R.name}`),
        frame,
        lead: x(
          `${R.name} cannot protect a repeated request and cannot say what became of a lost one. The declaration therefore offers reading only, and no agent is shown a write it cannot rely on.`,
          `${R.name} не защищает от повторного запроса и не может сказать, чем закончился потерянный. Поэтому объявление предлагает только чтение, и ни один агент не видит запись, на которую нельзя положиться.`,
          `${R.name} neaizsargā pret atkārtotu pieprasījumu un nevar pateikt, ar ko beidzās pazudušais. Tāpēc deklarācija piedāvā tikai lasīšanu, un neviens aģents neredz rakstīšanu, uz kuru nevar paļauties.`,
        ),
        blocks: [
          {
            kind: 'table',
            caption: x('Capabilities in the declaration: forecasts and storm alerts', 'Возможности в объявлении: прогнозы и штормовые оповещения', 'Iespējas deklarācijā: prognozes un vētras brīdinājumi'),
            head: [x('Capability', 'Возможность', 'Iespēja'), x('In the declaration', 'В объявлении', 'Deklarācijā'), x('Reason', 'Причина', 'Iemesls')],
            rows: [
              { cells: [t.code('resolve'), declared, x('Reads harbors and hours', 'Читает гавани и часы', 'Nolasa ostas un stundas')] },
              { cells: [t.code('readback'), declared, x('Reads a published forecast', 'Читает опубликованный прогноз', 'Nolasa publicētu prognozi')] },
              { cells: [t.code('execute'), removed, x('Setting a storm alert: the source has no retry protection', 'Установка штормового оповещения: у источника нет защиты от повторов', 'Vētras brīdinājuma iestatīšana: avotam nav aizsardzības pret atkārtojumiem')] },
              { cells: [t.code('lookup'), removed, x('The source cannot answer what became of a request', 'Источник не отвечает, чем закончился запрос', 'Avots neatbild, ar ko beidzās pieprasījums')] },
              { cells: [t.code('compensate'), removed, x('Nothing to reverse when nothing is written', 'Без записи отменять нечего', 'Bez rakstīšanas nav ko atcelt')] },
            ],
          },
          {
            kind: 'facts',
            rows: [
              [x('Guarantee profile now', 'Профиль гарантий сейчас', 'Garantiju profils tagad'), [t.code('observe'), x('It reads a forecast that is already published.', 'Читает уже опубликованный прогноз.', 'Nolasa jau publicētu prognozi.')]],
              [x('Removed', 'Убрано', 'Izņemts'), [t.day(9), x('by the registry, from the health report of the service', 'реестром, по отчёту сервиса о готовности', 'to izdarīja reģistrs pēc pakalpojuma gatavības ziņojuma')]],
              [x('Comes back when', 'Вернётся, когда', 'Atgriezīsies, kad'), x('The source offers both, the contract tests pass and the owner enables write.', 'Источник предложит оба механизма, контрактные тесты пройдут и владелец включит запись.', 'Avots piedāvās abus mehānismus, līguma testi būs izturēti un īpašnieks ieslēgs rakstīšanu.')],
            ],
          },
        ],
        acts: { back: t.back(back) },
      };
    },
    empty: () => ({
      title,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('No action is published', 'Опубликованных действий нет', 'Nav publicētu darbību'),
          text: x(
            'An action appears here when a connected service publishes a manifest that declares it. Connect a service to get the first one.',
            'Действие появляется здесь, когда подключённый сервис публикует манифест, в котором оно объявлено. Подключите сервис, чтобы появилось первое.',
            'Darbība šeit parādās, kad pievienots pakalpojums publicē manifestu, kurā tā deklarēta. Pievienojiet pakalpojumu, lai parādītos pirmā.',
          ),
          links: [w.link('connect', t.connect, 'primary')],
        },
      ],
    }),
  };
  return states[state]?.();
};

const services: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const p = proof(locale);
  const frame = t.admin;
  const title = x('Services', 'Сервисы', 'Pakalpojumi');
  // The health of a service is read apart from the list, so it is the part that can fail to load; each value says when it was read.
  const read = state === 'stale' ? '13:23' : '14:09';
  const checked = x(`checked 29 Dec 2026, ${read} EET`, `проверено 29 декабря 2026 в ${read} EET`, `pārbaudīts 2026. gada 29. decembrī ${read} EET`);
  const ready: Cell = { text: x('Ready', 'Готов', 'Gatavs'), tone: 'held', note: checked, part: true };
  const limited: Cell = { text: x('Limited', 'С ограничениями', 'Ar ierobežojumiem'), tone: 'alert', note: checked, part: true };
  const toList = [{ text: t.toServices, href: w.state('list'), kind: 'quiet' as const }];
  // The four connected services. Only Stores desk opens: its manifest is the one drawn.
  const table = (health: Cell, writes = t.on, href?: string): Block => ({
    kind: 'table',
    caption: x('4 services connected in Test', '4 сервиса подключены в среде «Тест»', '4 pakalpojumi pievienoti vidē «Tests»'),
    head: [t.service, x('Install mode', 'Способ подключения', 'Pievienošana'), t.profile, t.write, x('Health', 'Готовность', 'Gatavība')],
    rows: [
      { cells: [{ text: S.name, href, note: S.domain }, x('Schema import', 'Импорт схемы', 'Shēmas imports'), t.code('remote'), writes, health] },
      { cells: [{ text: A.name, note: A.domain }, 'SDK', t.code('remote'), t.on, ready] },
      { cells: [{ text: H.name, note: H.domain }, x('Plugin', 'Плагин', 'Spraudnis'), t.code('remote'), t.on, ready] },
      { cells: [{ text: R.name, note: R.domain }, x('Schema import', 'Импорт схемы', 'Shēmas imports'), t.code('observe'), t.off, ready] },
    ],
  });
  // open: where the first service leads; a page that is old opens none.
  const listed = (open?: string): AppSpec => ({
    title,
    frame,
    lead: x(
      `Four services are connected in Test. Three may write; ${R.name} is read only.`,
      `В среде «Тест» подключено четыре сервиса. Трём разрешена запись; ${R.name} только читает.`,
      `Vidē «Tests» ir pievienoti četri pakalpojumi. Trim ir atļauta rakstīšana; ${R.name} tikai lasa.`,
    ),
    actsAt: 'head',
    acts: { add: t.connect, admission: { text: x('Agent admission', 'Приём агентов', 'Aģentu uzņemšana'), kind: 'plain' } },
    blocks: [
      table(ready, t.on, open),
      { kind: 'text', sim: true, text: x(`This demonstration opens ${S.name} only. The services stand in the order they were connected.`, `В этой демонстрации открывается только ${S.name}. Сервисы стоят в порядке подключения.`, `Šajā demonstrācijā atveras tikai ${S.name}. Pakalpojumi ir pievienošanas secībā.`) },
    ],
    extra: [{ text: x('Proven combinations', 'Проверенные сочетания', 'Pārbaudītās kombinācijas'), href: w.state('compatibility'), kind: 'quiet' }],
  });
  const states: Record<string, () => AppSpec> = {
    list: () => listed(w.to('open')),
    'health-limited': () => ({
      title: x(`${S.name} reports limits`, `${S.name} сообщает об ограничениях`, `${S.name} ziņo par ierobežojumiem`),
      frame,
      lead: x(
        'New issues are not sent while the stock cannot be read. Earlier results and their receipts stay readable.',
        'Новые выдачи не отправляются, пока нельзя прочитать остаток. Прежние результаты и их квитанции остаются доступными.',
        'Jauni izsniegumi netiek sūtīti, kamēr nevar nolasīt atlikumu. Agrākie rezultāti un to kvītis paliek lasāmi.',
      ),
      blocks: [
        table(limited, { text: x('On, paused now', 'Включена, приостановлена', 'Ieslēgta, tagad apturēta'), tone: 'open' }, w.to('open')),
        { kind: 'head', text: x(`Reasons reported by ${S.name}`, `Причины, о которых сообщил ${S.name}`, `Iemesli, par kuriem ziņoja ${S.name}`) },
        {
          kind: 'facts',
          rows: [
            [x('Reading the stock', 'Чтение остатка', 'Atlikuma nolasīšana'), [t.code(API.resolve), x(`Answers 503 since ${t.at(29, '13:52')}, so the stock is not known.`, `Отвечает 503 с ${t.at(29, '13:52')}, поэтому остаток неизвестен.`, `Atbild 503 kopš ${t.at(29, '13:52')}, tāpēc atlikums nav zināms.`)]],
            [x('Outcome lookup', 'Установление исхода', 'Iznākuma noskaidrošana'), [t.code(API.lookup), x('Answers later than its deadline, so a lost request cannot be settled in time.', 'Отвечает позже срока, поэтому исход потерянного запроса не установить вовремя.', 'Atbild vēlāk par termiņu, tāpēc pazuduša pieprasījuma iznākumu nevar noskaidrot laikā.')]],
            [x('Paused', 'Приостановлено', 'Apturēts'), [t.code(S.action), x('Refused before sending, with this reason.', 'Отклоняется до отправки, с этой причиной.', 'Tiek noraidīts pirms nosūtīšanas, ar šo iemeslu.')]],
            [x('Next check', 'Следующая проверка', 'Nākamā pārbaude'), x(`${t.at(29, '14:14')}, by itself. Sending resumes when both answers are back.`, `${t.at(29, '14:14')}, сама. Отправка возобновится, когда вернутся оба ответа.`, `${t.at(29, '14:14')}, pati. Sūtīšana atsāksies, kad būs abas atbildes.`)],
          ],
        },
      ],
      acts: { recheck: { text: x('Check now', 'Проверить сейчас', 'Pārbaudīt tagad'), kind: 'quiet' } },
    }),
    compatibility: () => ({
      title: x('Proven combinations', 'Проверенные сочетания', 'Pārbaudītās kombinācijas'),
      frame,
      lead: x(
        'For each connected service: what was actually run, when, and where the proof ends. A passed test is not a partnership.',
        'По каждому подключённому сервису: что действительно запускалось, когда и где доказательство заканчивается. Пройденный тест не означает партнёрства.',
        'Par katru pievienoto pakalpojumu: kas patiešām tika palaists, kad un kur pierādījums beidzas. Izturēts tests nav partnerība.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('4 services, each with its last proven combination', '4 сервиса, у каждого последнее проверенное сочетание', '4 pakalpojumi, katram pēdējā pārbaudītā kombinācija'),
          head: [t.service, p.labels.level, p.labels.tested, p.labels.limit],
          rows: [
            {
              cells: [
                { text: S.name, note: x(`Schema import, manifest version ${S.manifest}, API 2.4`, `Импорт схемы, манифест версии ${S.manifest}, API 2.4`, `Shēmas imports, manifesta ${S.manifest}. versija, API 2.4`) },
                p.levels.local,
                t.day(28),
                [x(`Test only. The card stays inside ${ORG.name}.`, `Только «Тест». Карточка не покидает ${ORG.name}.`, `Tikai «Tests». Kartīte nepamet ${ORG.name}.`), { text: x('No public report', 'Публичного отчёта нет', 'Publiska ziņojuma nav') }],
              ],
            },
            {
              cells: [
                { text: A.name, note: x(`SDK, manifest version ${A.manifest}, ${A.action}`, `SDK, манифест версии ${A.manifest}, ${A.action}`, `SDK, manifesta ${A.manifest}. versija, ${A.action}`) },
                p.levels['contract-only'],
                t.day(19),
                [x('Never run against the airline itself', 'У самой авиакомпании не запускалось', 'Pie pašas aviokompānijas nav palaists'), { text: x('No public report', 'Публичного отчёта нет', 'Publiska ziņojuma nav') }],
              ],
            },
            {
              cells: [
                { text: H.name, note: x(`Plugin 2.1.0 on Example CMS 6.7, manifest version ${H.manifest}`, `Плагин 2.1.0 на Example CMS 6.7, манифест версии ${H.manifest}`, `Spraudnis 2.1.0 uz Example CMS 6.7, manifesta ${H.manifest}. versija`) },
                p.levels.reference,
                p.dates.tested,
                [x('Run with an example hotel, never with a real one', 'Запускалось с учебным отелем, с настоящим — никогда', 'Palaists ar mācību viesnīcu, ar īstu nekad'), { text: x('No public report', 'Публичного отчёта нет', 'Publiska ziņojuma nav') }],
              ],
            },
            {
              cells: [
                { text: R.name, note: x(`Schema import, manifest version ${R.manifest}, ${R.action}`, `Импорт схемы, манифест версии ${R.manifest}, ${R.action}`, `Shēmas imports, manifesta ${R.manifest}. versija, ${R.action}`) },
                p.levels.local,
                t.day(9),
                [x('Reading only: write was removed on that day', 'Только чтение: запись убрана в тот же день', 'Tikai lasīšana: rakstīšana izņemta tajā pašā dienā'), { text: x('No public report', 'Публичного отчёта нет', 'Publiska ziņojuma nav') }],
              ],
            },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [p.labels.partner, [p.partner.none, x('With none of the four. The names stand for example services.', 'Ни с одним из четырёх. Названия обозначают учебные сервисы.', 'Ne ar vienu no četriem. Nosaukumi apzīmē mācību pakalpojumus.')]],
            [x('A version nobody ran', 'Версия, которую не запускали', 'Versija, ko neviens nav palaidis'), p.labels.never],
          ],
        },
        t.o.demo,
      ],
      acts: { open: { text: x('Open the whole registry', 'Открыть весь реестр', 'Atvērt visu reģistru'), kind: 'quiet' }, recheck: { text: x(`Test ${S.name} again`, `Проверить ${S.name} снова`, `Vēlreiz testēt ${S.name}`), kind: 'plain' } },
      extra: toList,
    }),
    // The rules are the ones in force on D14-POLICY/rules; every other row names whose setting its page shows.
    admission: () => ({
      title: x('Agent admission', 'Допуск агентов', 'Aģentu uzņemšana'),
      frame,
      lead: x(`Five settings of ${ORG.name} decide which agents are admitted and what they may do. Each is changed in its own place; this page shows where.`, `Пять настроек ${ORG.name} решают, каких агентов допускать и что им можно. Каждая меняется в своём разделе, а здесь показано, где именно.`, `Pieci ${ORG.name} iestatījumi nosaka, kurus aģentus uzņem un ko tie drīkst. Katru maina savā vietā, un šī lapa rāda, kur.`),
      blocks: [
        {
          kind: 'table',
          caption: x('Admission settings, as they are now', 'Настройки допуска, как они есть сейчас', 'Uzņemšanas iestatījumi, kādi tie ir tagad'),
          head: [x('Setting', 'Настройка', 'Iestatījums'), x('Now', 'Сейчас', 'Tagad'), x('Set in', 'Где меняется', 'Kur maina')],
          rows: [
            {
              cells: [
                x('Rules', 'Правила', 'Noteikumi'),
                x('An unconfirmed publisher that writes needs extra consent. The first sensitive action of an agent goes to a person.', 'Неподтверждённому издателю для записи нужно дополнительное согласие. Первое чувствительное действие агента проверяет человек.', 'Neapstiprinātam izdevējam rakstīšanai vajag papildu piekrišanu. Aģenta pirmo jutīgo darbību izskata cilvēks.'),
                { text: x('Admission rules', 'Правила допуска', 'Uzņemšanas noteikumi'), href: w.to('rules') },
              ],
            },
            {
              cells: [
                x('Waiting for a person', 'Ждут человека', 'Gaida cilvēku'),
                x(`1 request: the first laptop that Ledger asked for at ${S.name}`, `1 запрос: первый ноутбук, который запросил Ledger в ${S.name}`, `1 pieprasījums: pirmais dators, ko Ledger lūdza ${S.name}`),
                { text: x('Manual review', 'Ручная проверка', 'Manuāla pārbaude'), href: w.to('applications') },
              ],
            },
            {
              cells: [
                x('Trusted issuers', 'Доверенные эмитенты', 'Uzticamie emitenti'),
                x(`2 issuers: PactLatch and the private issuer of ${ORG.name}`, `2 эмитента: PactLatch и собственный эмитент ${ORG.name}`, `2 emitenti: PactLatch un ${ORG.name} privātais emitents`),
                { text: x('Issuers', 'Эмитенты', 'Emitenti'), href: w.to('issuers') },
              ],
            },
            {
              cells: [
                x('Roles of service agents', 'Роли служебных агентов', 'Dienesta aģentu lomas'),
                x('Given one by one, each with a curator, a service and a term', 'Даются по одной, у каждой куратор, сервис и срок', 'Piešķir pa vienai, katrai ir kurators, pakalpojums un termiņš'),
                { text: x('Give a role to Courier', 'Дать роль агенту Courier', 'Piešķirt lomu Courier'), href: w.to('roles') },
              ],
            },
            {
              cells: [
                x('Profiles of a site', 'Профили сайта', 'Vietnes profili'),
                x('Chosen for each site that has agent login, starting with L1', 'Выбираются для каждого сайта со входом агентов, начиная с L1', 'Izvēlas katrai vietnei ar aģentu pieteikšanos, sākot ar L1'),
                { text: x('Profiles of Quay Forum', 'Профили Quay Forum', 'Quay Forum profili'), href: w.to('profiles') },
              ],
            },
          ],
        },
      ],
      extra: toList,
    }),
    empty: () => ({
      title,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('No service is connected', 'Сервисы не подключены', 'Nav pievienotu pakalpojumu'),
          text: x(
            'A service appears here once you connect it with a plugin, with the SDK or by importing its schema. Every new connection starts read only.',
            'Сервис появляется здесь, когда вы подключаете его плагином, через SDK или импортом схемы. Любое новое подключение сначала только читает.',
            'Pakalpojums šeit parādās, kad to pievienojat ar spraudni, ar SDK vai importējot tā shēmu. Katrs jauns savienojums sākumā tikai lasa.',
          ),
          links: [w.link('add', t.connect, 'primary')],
        },
      ],
    }),
  };
  if (state === 'stale') return held(locale, w, 'stale', listed(), SAID['D05-SERVICES']);
  return states[state]?.();
};

const connect: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  // D04-ONBOARD opens these pages, so its person is signed in here too: a frame that names no user shows Alex Morgan.
  const frame: AppSpec['frame'] = { org: ORG.name, env: 'test' };
  // way: where each way of connecting leads, or why it cannot be taken now.
  const ways = (way: (id: string, text: string) => Link): AppSpec => ({
    title: t.connect,
    frame,
    lead: x(
      'Choose how the service reaches PactLatch. Whichever you choose, the new connection starts read only.',
      'Выберите, как сервис связывается с PactLatch. При любом выборе новое подключение сначала только читает.',
      'Izvēlieties, kā pakalpojums sasniedz PactLatch. Lai ko izvēlētos, jaunais savienojums sākumā tikai lasa.',
    ),
    blocks: [
      t.path(0),
      {
        kind: 'choices',
        items: [
          { link: way('plugin', x('Use a plugin', 'Использовать плагин', 'Izmantot spraudni')), says: x('For a site on a platform that has a ready package. You leave for the list of integrations.', 'Для сайта на платформе, у которой есть готовый пакет. Вы перейдёте к списку интеграций.', 'Vietnei uz platformas, kurai ir gatava pakotne. Jūs pāriesiet uz integrāciju sarakstu.') },
          { link: way('unlisted', x('Another system', 'Другая система', 'Cita sistēma')), says: x('For a system without a ready package. You leave for the setup, which makes a connector from its schema.', 'Для системы без готового пакета. Вы перейдёте к настройке, где по схеме системы создаётся коннектор.', 'Sistēmai bez gatavas pakotnes. Jūs pāriesiet uz iestatīšanu, kur no tās shēmas tiek izveidots savienotājs.') },
          { link: way('sdk', x('Use the SDK', 'Использовать SDK', 'Izmantot SDK')), says: x('For a service whose code you can change. You leave for the documentation.', 'Для сервиса, код которого вы можете менять. Вы перейдёте к документации.', 'Pakalpojumam, kura kodu varat mainīt. Jūs pāriesiet uz dokumentāciju.') },
          { link: way('import', x('Import a schema', 'Импортировать схему', 'Importēt shēmu')), says: x(
          'For a REST service nobody described in advance. You bring its OpenAPI or JSON Schema, and nothing in PactLatch itself is changed.',
          'Для REST-сервиса, который никто заранее не описывал. Вы даёте его OpenAPI или JSON Schema, а в самом PactLatch ничего не меняется.',
          'REST pakalpojumam, kuru neviens iepriekš nav aprakstījis. Jūs dodat tā OpenAPI vai JSON Schema, un pašā PactLatch nekas netiek mainīts.',
        ) },
        ],
      },
    ],
    extra: [{ text: x('What a connection may do', 'Права нового подключения', 'Ko savienojums drīkst'), href: w.state('read-only-notice'), kind: 'quiet' }],
  });
  const states: Record<string, () => AppSpec> = {
    method: () => ways((id, text) => w.link(id, text, 'quiet')),
    'read-only-notice': () => ({
      title: x('A new connection only reads', 'Новое подключение только читает', 'Jauns savienojums tikai lasa'),
      frame,
      lead: x(
        'The connection you are about to make can read facts and check results. It cannot change anything at the service until write is enabled.',
        'Подключение, которое вы создаёте, может читать факты и проверять результаты. Менять что-либо в сервисе оно не может, пока не включена запись.',
        'Savienojums, ko veidojat, var lasīt faktus un pārbaudīt rezultātus. Mainīt kaut ko pakalpojumā tas nevar, kamēr nav ieslēgta rakstīšana.',
      ),
      top: [t.path(0)],
      blocks: [
        {
          kind: 'rights',
          label: x('What the connection may do from the start', 'Что подключение может с самого начала', 'Ko savienojums drīkst no paša sākuma'),
          items: [
            { name: x('Read the facts of the service', 'Читать факты сервиса', 'Lasīt pakalpojuma faktus'), said: x('Allowed', 'Разрешено', 'Atļauts') },
            { name: x('Check a result by reading it back', 'Проверять результат независимым чтением', 'Pārbaudīt rezultātu, to nolasot'), said: x('Allowed', 'Разрешено', 'Atļauts') },
            { name: x('Report its health', 'Сообщать о готовности', 'Ziņot par gatavību'), said: x('Allowed', 'Разрешено', 'Atļauts') },
            { name: x('Send a command that changes something', 'Отправлять команду, которая что-то меняет', 'Sūtīt komandu, kas kaut ko maina'), said: x('Not until write is enabled', 'Только после включения записи', 'Tikai pēc rakstīšanas ieslēgšanas'), refused: true },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Write needs first', 'Для записи сначала нужны', 'Rakstīšanai vispirms vajag'), x('Contract tests that passed in Test', 'Контрактные тесты, пройденные в среде «Тест»', 'Vidē «Tests» izturēti līguma testi')],
            [x('Write is enabled by', 'Запись включает', 'Rakstīšanu ieslēdz'), x(`The owner of the organization, ${STAFF.owner}, and nobody else`, `Владелец организации, ${STAFF.owner}, и больше никто`, `Organizācijas īpašnieks ${STAFF.owner} un neviens cits`)],
            [x('Enabled for', 'Включается для', 'Ieslēdz'), x('Named operations, one environment at a time', 'Названных операций, по одной среде за раз', 'Nosauktām operācijām, vienai videi reizē')],
          ],
        },
      ],
      acts: { continue: { text: x('Continue to the schema', 'Перейти к схеме', 'Turpināt ar shēmu'), kind: 'primary' }, write: { text: x('What write needs', 'Что нужно для записи', 'Ko vajag rakstīšanai'), kind: 'quiet' } },
    }),
  };
  if (state === 'stale' || state === 'offline') return held(locale, w, state, ways((_, text) => ({ text, href: w.home, kind: 'quiet', off: shared(locale)[state].off })), SAID['D05-CONNECT'], state === 'stale' ? x('This page was opened 47 minutes ago', 'Эта страница открыта 47 минут назад', 'Šī lapa atvērta pirms 47 minūtēm') : undefined);
  return states[state]?.();
};

const schema: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const frame = t.admin;
  const file = x('File', 'Файл', 'Fails');
  // chosen: the file that is in the control already.
  const form = (action: string, chosen?: string): AppSpec => ({
    title: x('Import a schema', 'Импорт схемы', 'Shēmas imports'),
    frame,
    lead: x(
      'Step 2 of 6: the schema. Give the OpenAPI or JSON Schema of the service as a file or as text.',
      'Шаг 2 из 6: схема. Дайте OpenAPI или JSON Schema сервиса файлом или текстом.',
      '2. solis no 6: shēma. Dodiet pakalpojuma OpenAPI vai JSON Schema kā failu vai kā tekstu.',
    ),
    events: { 'not-sent': x('The upload broke off', 'Загрузка прервалась', 'Augšupielāde pārtrūka'), 'too-large': x('The file is over 1 MiB', 'Файл больше 1 МиБ', 'Fails ir lielāks par 1 MiB') },
    blocks: [
      t.path(1),
      {
        kind: 'form',
        action,
        submit: x('Read the schema', 'Прочитать схему', 'Nolasīt shēmu'),
        fields: [
          { name: 'name', label: x('Name of the service', 'Название сервиса', 'Pakalpojuma nosaukums'), value: S.name, required: true, hint: x(`${S.name} is connected, so reading its schema again starts a new draft. Another name connects another service.`, `${S.name} уже подключён, поэтому повторное чтение схемы начинает новый черновик. Другое имя подключает другой сервис.`, `${S.name} jau ir pievienots, tāpēc shēmas atkārtota nolasīšana sāk jaunu melnrakstu. Cits nosaukums pievieno citu pakalpojumu.`) },
          { name: 'file', label: x('Schema file', 'Файл схемы', 'Shēmas fails'), type: 'file', value: chosen, hint: x('OpenAPI 3 or JSON Schema, in YAML or JSON, up to 1 MiB.', 'OpenAPI 3 или JSON Schema, в YAML или JSON, до 1 МиБ.', 'OpenAPI 3 vai JSON Schema, YAML vai JSON formātā, līdz 1 MiB.') },
          {
            name: 'text',
            label: x('Or the schema as text', 'Или схема текстом', 'Vai shēma kā teksts'),
            area: true,
            hint: x('Give the file or the text, not both. A schema needs no secret: leave tokens out of it.', 'Дайте файл или текст, но не оба сразу. Секрет схеме не нужен: токены в неё не вставляйте.', 'Dodiet failu vai tekstu, nevis abus. Shēmai noslēpums nav vajadzīgs: marķierus tajā neiekļaujiet.'),
          },
        ],
      },
    ],
  });
  const states: Record<string, () => AppSpec> = {
    upload: () => form(w.to('parse')),
    'upload-failed': () =>
      unsent(
        locale,
        w.pair,
        form(w.to('parse'), `${FILE}, ${x('212 KB', '212 КБ', '212 KB')}`),
        x(
          'The connection closed before the whole file arrived. The name and the chosen file are kept below, and nothing was read or saved. Send it again.',
          'Соединение закрылось раньше, чем файл дошёл целиком. Название и выбранный файл сохранены ниже; ничего не прочитано и не сохранено. Отправьте ещё раз.',
          'Savienojums aizvērās, pirms fails bija saņemts pilnībā. Nosaukums un izvēlētais fails ir saglabāti zemāk; nekas nav nolasīts vai saglabāts. Sūtiet vēlreiz.',
        ),
        x('The schema was not uploaded', 'Схема не загружена', 'Shēma nav augšupielādēta'),
      ),
    parsing: () => ({
      title: x('Reading the schema', 'Читаем схему', 'Shēmas nolasīšana'),
      frame,
      lead: x('Step 2 of 6: the schema. The file is checked whole before anything is kept.', 'Шаг 2 из 6: схема. Файл проверяется целиком, прежде чем что-либо сохранить.', '2. solis no 6: shēma. Fails tiek pārbaudīts viss, pirms kaut ko saglabā.'),
      top: [t.path(1)],
      blocks: [
        { kind: 'facts', rows: [[file, t.code(FILE)], [t.service, S.name]] },
        { kind: 'busy', text: x('Reading the operations and their schemas.', 'Читаем операции и их схемы.', 'Nolasa operācijas un to shēmas.'), rows: 3 },
      ],
      events: { ok: x('The schema was read', 'Схема прочитана', 'Shēma ir nolasīta'), bad: x('The schema is invalid', 'Схема некорректна', 'Shēma nav derīga') },
    }),
    parsed: () => ({
      title: x('Five operations found', 'Найдено пять операций', 'Atrastas piecas operācijas'),
      frame,
      lead: x(
        'Step 2 of 6 is done: the schema was read whole. Step 3 maps one operation that writes.',
        'Шаг 2 из 6 пройден: схема прочитана целиком. На шаге 3 сопоставляется одна операция, которая записывает.',
        '2. solis no 6 ir pabeigts: shēma ir nolasīta visa. 3. solī tiek sasaistīta viena operācija, kas raksta.',
      ),
      top: [t.path(1)],
      blocks: [
        {
          kind: 'table',
          caption: x(`Operations in ${FILE}`, `Операции в ${FILE}`, `Operācijas failā ${FILE}`),
          head: [t.operation, x('Role in the contract', 'Роль в контракте', 'Loma līgumā'), x('Changes data', 'Меняет данные', 'Maina datus')],
          rows: [
            { cells: [t.code(API.resolve), { text: 'resolve', code: true, note: x('reads the stock', 'читает остаток', 'nolasa atlikumu') }, x('No', 'Нет', 'Nē')] },
            { cells: [t.code(API.execute), { text: 'execute', code: true, note: x('issues a unit', 'выдаёт единицу', 'izsniedz vienību') }, x('Yes', 'Да', 'Jā')] },
            { cells: [t.code(API.readback), { text: 'readback', code: true, note: x('reads an issue', 'читает выдачу', 'nolasa izsniegumu') }, x('No', 'Нет', 'Nē')] },
            { cells: [t.code(API.lookup), { text: 'lookup', code: true, note: x('says what became of a request', 'говорит, чем закончился запрос', 'pasaka, ar ko beidzās pieprasījums') }, x('No', 'Нет', 'Nē')] },
            { cells: [t.code(API.revoke), { text: 'compensate', code: true, note: x('revokes an issue', 'отзывает выдачу', 'atsauc izsniegumu') }, x('Yes', 'Да', 'Jā')] },
          ],
        },
        { kind: 'head', text: x('Unknown fields and limits', 'Неизвестные поля и ограничения', 'Nezināmi lauki un ierobežojumi') },
        {
          kind: 'facts',
          rows: [
            [x('Fields not understood', 'Непонятые поля', 'Nesaprasti lauki'), [t.code('x-warehouse-zone, legacy_flags, unit.custom'), x('Kept as they are.', 'Сохранены как есть.', 'Saglabāti, kādi tie ir.')]],
            [x('Retry protection', 'Защита от повторов', 'Aizsardzība pret atkārtojumiem'), [t.code('Idempotency-Key'), x(`Declared on ${API.execute} and on the revocation.`, `Объявлена для ${API.execute} и для отзыва.`, `Deklarēta operācijai ${API.execute} un atsaukšanai.`)]],
            [x('Rate limit', 'Ограничение частоты', 'Biežuma ierobežojums'), x('Not declared. PactLatch waits as long as the source asks in its answers.', 'Не объявлено. PactLatch ждёт столько, сколько источник просит в ответах.', 'Nav deklarēts. PactLatch gaida tik ilgi, cik avots prasa savās atbildēs.')],
            [x('Errors of the revocation', 'Ошибки отзыва', 'Atsaukšanas kļūdas'), x('No schema. Until you map them, each gives Outcome unknown.', 'Схемы нет. Пока вы их не сопоставите, каждая даёт «Исход неизвестен».', 'Shēmas nav. Kamēr tās nesasaistāt, katra dod «Iznākums nav zināms».')],
            [t.sandbox, t.code(SANDBOX)],
          ],
        },
      ],
      acts: { next: { text: x('Map an operation', 'Сопоставить операцию', 'Sasaistīt operāciju'), kind: 'primary' } },
    }),
    invalid: () => ({
      title: x('The schema is invalid', 'Схема некорректна', 'Shēma nav derīga'),
      frame,
      actsAt: 'head',
      top: [
        t.path(1),
        {
          kind: 'notice',
          alert: true,
          title: x('Nothing was saved', 'Ничего не сохранено', 'Nekas nav saglabāts'),
          text: x('Two places in the file do not follow OpenAPI 3. Correct them and give the file again.', 'Два места в файле не соответствуют OpenAPI 3. Исправьте их и дайте файл заново.', 'Divas vietas failā neatbilst OpenAPI 3. Izlabojiet tās un dodiet failu vēlreiz.'),
        },
      ],
      blocks: [
        {
          kind: 'table',
          caption: x(`Errors in ${FILE}`, `Ошибки в ${FILE}`, `Kļūdas failā ${FILE}`),
          head: [x('Line', 'Строка', 'Rinda'), x('Field', 'Поле', 'Lauks'), x('Problem', 'Проблема', 'Problēma')],
          rows: [
            { cells: ['112', t.code('paths./issues.post.requestBody'), x('The request body has no content section, so it has no schema.', 'В теле запроса нет раздела content, поэтому нет и схемы.', 'Pieprasījuma ķermenī nav sadaļas content, tāpēc nav arī shēmas.')] },
            { cells: ['187', t.code('components.schemas.Issue.properties.qty.type'), x('The type "intgr" is not known. The allowed types include integer and number.', 'Тип «intgr» неизвестен. Среди допустимых типов есть integer и number.', 'Tips «intgr» nav zināms. Starp atļautajiem tipiem ir integer un number.')] },
          ],
        },
      ],
      acts: { fix: { text: x('Choose the file again', 'Выбрать файл заново', 'Izvēlēties failu vēlreiz'), kind: 'primary' } },
    }),
    'too-large': () => ({
      title: x('The file is over the limit', 'Файл больше предела', 'Fails pārsniedz robežu'),
      frame,
      actsAt: 'head',
      top: [
        t.path(1),
        {
          kind: 'notice',
          alert: true,
          title: x('Nothing was read', 'Ничего не прочитано', 'Nekas nav nolasīts'),
          text: x('The file was refused before reading, so nothing was saved. Choose a file within the limit.', 'Файл отклонён до чтения, поэтому ничего не сохранено. Выберите файл в пределах ограничения.', 'Fails tika noraidīts pirms nolasīšanas, tāpēc nekas nav saglabāts. Izvēlieties failu, kas iekļaujas robežā.'),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [file, t.code('stores-desk-openapi-full.yaml')],
            [x('Size', 'Размер', 'Izmērs'), x('1.4 MiB', '1,4 МиБ', '1,4 MiB')],
            [x('Limit', 'Предел', 'Robeža'), x('1 MiB', '1 МиБ', '1 MiB')],
            [x('What helps', 'Что поможет', 'Kas palīdz'), x('Keep only the paths you want to connect and the schemas they use.', 'Оставьте только пути, которые хотите подключить, и схемы, которые они используют.', 'Atstājiet tikai ceļus, kurus vēlaties pievienot, un shēmas, ko tie izmanto.')],
          ],
        },
      ],
      acts: { fix: { text: x('Choose a smaller file', 'Выбрать файл меньше', 'Izvēlēties mazāku failu'), kind: 'primary' } },
    }),
  };
  if (state === 'stale' || state === 'offline') return held(locale, w, state, form(w.home), SAID['D05-IMPORT'], state === 'stale' ? x('This page was opened 47 minutes ago', 'Эта страница открыта 47 минут назад', 'Šī lapa atvērta pirms 47 minūtēm') : undefined);
  return states[state]?.();
};

const map: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const dl = deal(locale);
  const frame = t.admin;
  const crumb = S.name;
  const top = (n: number): Block[] => [t.path(2), t.mapping(n)];
  const required = x('Required', 'Обязательное', 'Obligāts');
  const optional = x('Optional', 'Необязательное', 'Neobligāts');
  const mapped: Cell = { text: x('Mapped', 'Сопоставлено', 'Sasaistīts'), tone: 'held' };
  const unmapped: Cell = { text: x('Not mapped', 'Не сопоставлено', 'Nav sasaistīts'), tone: 'open' };
  const none = x('Not declared', 'Не объявлено', 'Nav deklarēts');
  // The one draft of this path: version 5, started from version 4. field and answer: whether the optional fact and the new answer are mapped in it.
  const draft = S.manifest + 1;
  // Every row of the fields is changed on the page of one field.
  const change = (): Cell => ({ text: x('Change', 'Изменить', 'Mainīt'), href: w.to('edit') });
  // What the page of one field or one answer saved, said over the list it returns to.
  const kept = (title: string): Block => ({ kind: 'notice', title, text: x(`Saved in the draft of version ${draft}. Nothing is published.`, `Сохранено в черновике версии ${draft}. Ничего не опубликовано.`, `Saglabāts ${draft}. versijas melnrakstā. Nekas nav publicēts.`) });
  const fieldsPage = (saved: boolean): AppSpec => ({
    title: x('Map the fields', 'Сопоставление полей', 'Lauku sasaiste'),
    crumb,
    frame,
    lead: x(
      'Each fact PactLatch expects is tied to a field of the schema. A required fact without a field stops publishing.',
      'Каждый факт, которого ждёт PactLatch, привязан к полю схемы. Обязательный факт без поля не даёт опубликовать манифест.',
      'Katrs fakts, ko gaida PactLatch, ir piesaistīts shēmas laukam. Obligāts fakts bez lauka neļauj publicēt manifestu.',
    ),
    top: saved ? [kept(x('The field is mapped', 'Поле сопоставлено', 'Lauks ir sasaistīts')), ...top(2)] : top(2),
    blocks: [
      {
        kind: 'table',
        caption: x(`Fields of ${API.execute} and of its readback: 7 expected, ${saved ? 7 : 6} mapped`, `Поля ${API.execute} и его независимого чтения: ожидается 7, сопоставлено ${saved ? 7 : 6}`, `${API.execute} un tā nolasīšanas lauki: gaidīti 7, sasaistīti ${saved ? 7 : 6}`),
        head: [x('Expected field', 'Ожидаемое поле', 'Gaidītais lauks'), x('Field in the schema', 'Поле в схеме', 'Lauks shēmā'), x('Needed', 'Нужно ли', 'Vajadzība'), x('Mapping', 'Сопоставление', 'Sasaiste'), x('Change', 'Изменение', 'Maiņa')],
        rows: [
          { cells: [t.code('employee'), t.code('recipient.employee_id'), required, mapped, change()] },
          { cells: [t.code('item'), t.code('sku'), required, mapped, change()] },
          { cells: [t.code('quantity'), t.code('qty'), required, mapped, change()] },
          { cells: [t.code('stock_left'), t.code('stock.available'), required, mapped, change()] },
          { cells: [t.code('issue_id'), t.code('id'), required, mapped, change()] },
          { cells: [t.code('serial'), t.code('unit.serial'), required, mapped, change()] },
          saved
            ? { cells: [t.code('cost_centre'), t.code('recipient.cost_centre'), optional, mapped, change()] }
            : { cells: [t.code('cost_centre'), x('No field chosen', 'Поле не выбрано', 'Lauks nav izvēlēts'), optional, unmapped, { text: x('Choose a field', 'Выбрать поле', 'Izvēlēties lauku'), href: w.to('edit') }] },
        ],
      },
    ],
    acts: { next: { text: x('Next: errors', 'Далее: ошибки', 'Tālāk: kļūdas'), kind: 'primary' } },
    extra: [{ text: x('Unknown fields: 3', 'Неизвестные поля: 3', 'Nezināmi lauki: 3'), href: w.state('unknown-fields'), kind: 'quiet' }],
  });
  const errorsPage = (saved: boolean): AppSpec => ({
    title: x('Map the errors', 'Сопоставление ошибок', 'Kļūdu sasaiste'),
    crumb,
    frame,
    lead: x(
      'Each answer of the source becomes one outcome. An answer nobody mapped means Outcome unknown: it is never read as a refusal or as a success.',
      'Каждый ответ источника становится одним исходом. Ответ, который никто не сопоставил, означает «Исход неизвестен»: его не читают ни как отказ, ни как успех.',
      'Katra avota atbilde kļūst par vienu iznākumu. Atbilde, kuru neviens nav sasaistījis, nozīmē «Iznākums nav zināms»: to nelasa ne kā atteikumu, ne kā veiksmi.',
    ),
    top: saved ? [kept(x('The answer is mapped', 'Ответ сопоставлен', 'Atbilde ir sasaistīta')), ...top(3)] : top(3),
    blocks: [
      {
        kind: 'table',
        caption: x(`Answers of ${API.execute} and their outcomes`, `Ответы ${API.execute} и их исходы`, `${API.execute} atbildes un to iznākumi`),
        head: [x('Answer of the source', 'Ответ источника', 'Avota atbilde'), x('Outcome', 'Исход', 'Iznākums'), x('What PactLatch does', 'Что делает PactLatch', 'Ko dara PactLatch')],
        rows: [
          { cells: [t.code('201 created'), mark(dl.action.pending_verification), x('Reads the issue back before it counts as done', 'Читает выдачу у источника, прежде чем считать её выполненной', 'Nolasa izsniegumu pie avota, pirms uzskata to par izpildītu')] },
          { cells: [t.code('409 out_of_stock'), mark(dl.action.sold_out), x('Final. Nothing is sent again.', 'Окончательно. Повторно ничего не отправляется.', 'Galīgi. Atkārtoti nekas netiek sūtīts.')] },
          { cells: [t.code('409 duplicate_request'), x('The first result', 'Первый результат', 'Pirmais rezultāts'), x('Returns the stored result of the same request', 'Возвращает сохранённый результат того же запроса', 'Atgriež tā paša pieprasījuma saglabāto rezultātu')] },
          { cells: [t.code('403 not_entitled'), mark(dl.action.denied), x('Final. A receipt of the refusal is issued.', 'Окончательно. Выдаётся квитанция об отказе.', 'Galīgi. Tiek izdota atteikuma kvīts.')] },
          { cells: [t.code('429 rate_limited, 503 not_accepted'), { text: x('Not accepted', 'Не принято', 'Nav pieņemts'), tone: 'over' }, x('The source refused before it accepted the command, so nothing changed. Sent again with the same key after the wait the source names.', 'Источник отказал до того, как принял команду, поэтому ничего не изменилось. Отправляется снова с тем же ключом после паузы, названной источником.', 'Avots atteica, pirms pieņēma komandu, tāpēc nekas nav mainījies. Tiek sūtīts vēlreiz ar to pašu atslēgu pēc avota nosauktās pauzes.')] },
          { cells: [x('No answer, or any other 5xx', 'Нет ответа или любой другой 5xx', 'Nav atbildes vai jebkurš cits 5xx'), t.unknown, x('The command may have taken effect. The source is re-read through the outcome lookup, and the command is never sent again.', 'Команда могла сработать. Источник перечитывается запросом об исходе, и команда повторно не отправляется никогда.', 'Komanda varēja nostrādāt. Avots tiek nolasīts vēlreiz ar iznākuma noskaidrošanu, un komanda nekad netiek sūtīta atkārtoti.')] },
          saved
            ? { cells: [t.code('422 unit_reserved'), { text: x('Not accepted', 'Не принято', 'Nav pieņemts'), tone: 'over' }, [x('Nothing changed at the source. Sent again with the same key after the wait it names.', 'У источника ничего не изменилось. Отправляется снова с тем же ключом после названной им паузы.', 'Avotā nekas nav mainījies. Tiek sūtīts vēlreiz ar to pašu atslēgu pēc tā nosauktās pauzes.'), { text: x('Change', 'Изменить', 'Mainīt'), href: w.to('edit') }]] }
            : {
              cells: [
                t.code('422 unit_reserved'),
                t.unknown,
                [x('Not mapped yet. Seen twice in Test and kept.', 'Ещё не сопоставлен. Дважды встречался в тестовой среде и сохранён.', 'Vēl nav sasaistīta. Testa vidē saņemta divreiz un saglabāta.'), { text: x('Map this answer', 'Сопоставить этот ответ', 'Sasaistīt šo atbildi'), href: w.to('edit') }],
              ],
            },
          { cells: [x('Any other answer', 'Любой другой ответ', 'Jebkura cita atbilde'), t.unknown, x('The same, and the answer is kept so that you can map it', 'То же самое, а ответ сохраняется, чтобы вы могли его сопоставить', 'Tas pats, un atbilde tiek saglabāta, lai jūs to varētu sasaistīt')] },
        ],
      },
    ],
    acts: { next: { text: x('Next: correlation', 'Далее: корреляция', 'Tālāk: korelācija'), kind: 'primary' } },
    extra: [{ text: x('Field of the error code', 'Поле кода ошибки', 'Kļūdas koda lauks'), href: w.state('error-field'), kind: 'quiet' }],
  });
  const states: Record<string, () => AppSpec> = {
    error: () => lost(locale, w.pair, { title: x('Choose the operation', 'Выбор операции', 'Operācijas izvēle'), crumb, frame }, top(0), x('the mapping', 'сопоставление', 'sasaiste')),
    operation: () => ({
      title: x('Choose the operation', 'Выбор операции', 'Operācijas izvēle'),
      crumb,
      frame,
      lead: x(
        `One operation is mapped at a time. In Test nothing reaches the real ${S.name}.`,
        `За один раз сопоставляется одна операция. В среде «Тест» ничто не доходит до настоящего ${S.name}.`,
        `Vienā reizē tiek sasaistīta viena operācija. Vidē «Tests» nekas nesasniedz īsto ${S.name}.`,
      ),
      blocks: [
        ...top(0),
        {
          kind: 'form',
          action: w.to('next'),
          submit: x('Next: authorization', 'Далее: авторизация', 'Tālāk: autorizācija'),
          fields: [
            {
              name: 'operation',
              label: t.operation,
              value: 'issue',
              options: [
                ['issue', x(`${API.execute}: issue a unit`, `${API.execute}: выдать единицу`, `${API.execute}: izsniegt vienību`)],
                ['revoke', x(`${API.revoke}: revoke an issue`, `${API.revoke}: отозвать выдачу`, `${API.revoke}: atsaukt izsniegumu`)],
              ],
              hint: x('Operations that only read are taken from the schema as they are and need no mapping of their own.', 'Операции, которые только читают, взяты из схемы как есть и отдельного сопоставления не требуют.', 'Operācijas, kas tikai lasa, ir pārņemtas no shēmas, kādas tās ir, un atsevišķa sasaiste tām nav vajadzīga.'),
            },
            { name: 'action', label: x('Name of the action', 'Название действия', 'Darbības nosaukums'), value: S.action, code: true, required: true },
            {
              name: 'env',
              label: t.environment,
              value: 'test',
              choices: [
                ['test', t.test, x(`Calls go to the sandbox of ${S.name}.`, `Вызовы идут в песочницу ${S.name}.`, `Izsaukumi nonāk ${S.name} smilškastē.`)],
                ['live', t.live, x('Chosen after production is enabled. Secrets and decisions are never copied from Test.', 'Выбирается после включения рабочей среды. Секреты и решения из среды «Тест» не копируются.', 'Izvēlas pēc darba vides ieslēgšanas. Noslēpumi un lēmumi no vides «Tests» netiek kopēti.')],
              ],
            },
            { name: 'base', label: x('Address in Test', 'Адрес в среде «Тест»', 'Adrese vidē «Tests»'), value: SANDBOX, readonly: true, code: true, hint: x('Taken from the list of servers in the schema.', 'Взят из списка серверов в схеме.', 'Ņemta no serveru saraksta shēmā.') },
          ],
        },
      ],
    }),
    auth: () => ({
      title: x('Authorization of the service', 'Авторизация сервиса', 'Pakalpojuma autorizācija'),
      crumb,
      frame,
      lead: x(
        `PactLatch calls ${S.name} with a secret that it finds by name. The value is never shown here, in the manifest or in a log.`,
        `PactLatch обращается к ${S.name} с секретом, который находит по имени. Значение не показывается ни здесь, ни в манифесте, ни в журнале.`,
        `PactLatch vēršas pie ${S.name} ar noslēpumu, ko atrod pēc nosaukuma. Vērtība netiek rādīta ne šeit, ne manifestā, ne žurnālā.`,
      ),
      top: top(1),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Secret store', 'Хранилище секретов', 'Noslēpumu glabātava'), x('Of the Test environment. Live has its own.', 'Среды «Тест». У рабочей среды своё.', 'Vides «Tests». Darba videi ir sava.')],
            [t.secret, [t.code(SECRET), { text: x('Found in the store', 'Найден в хранилище', 'Atrasts glabātavā'), tone: 'held' }]],
            [x('Value', 'Значение', 'Vērtība'), t.never],
            [x('In the manifest', 'В манифесте', 'Manifestā'), x('Only the name', 'Только имя', 'Tikai nosaukums')],
          ],
        },
        {
          kind: 'form',
          action: w.to('next'),
          submit: x('Next: fields', 'Далее: поля', 'Tālāk: lauki'),
          fields: [
            {
              name: 'method',
              label: x('How the service checks a call', 'Как сервис проверяет вызов', 'Kā pakalpojums pārbauda izsaukumu'),
              value: 'bearer',
              options: [
                ['bearer', x('Bearer token', 'Токен Bearer', 'Bearer marķieris')],
                ['header', x('API key in a header', 'Ключ API в заголовке', 'API atslēga galvenē')],
                ['mtls', x('Client certificate', 'Клиентский сертификат', 'Klienta sertifikāts')],
              ],
            },
            {
              name: 'secret',
              label: t.secret,
              value: SECRET,
              code: true,
              required: true,
              hint: x('The name of a secret in the store of this environment. Type a name, never a value.', 'Имя секрета в хранилище этой среды. Введите имя, но не значение.', 'Noslēpuma nosaukums šīs vides glabātavā. Ievadiet nosaukumu, nevis vērtību.'),
            },
          ],
        },
      ],
    }),
    fields: () => fieldsPage(false),
    'fields-saved': () => fieldsPage(true),
    'field-edit': () => ({
      title: x('Map one field', 'Сопоставление одного поля', 'Viena lauka sasaiste'),
      crumb,
      frame,
      lead: x(
        'The fact cost_centre has no field yet. It is optional: the manifest can be published without it, and then no receipt carries a cost centre.',
        'У факта cost_centre пока нет поля. Он необязательный: манифест можно опубликовать и без него, но тогда центра затрат не будет ни в одной квитанции.',
        'Faktam cost_centre vēl nav lauka. Tas nav obligāts: manifestu var publicēt arī bez tā, bet tad nevienā kvītī nebūs izmaksu centra.',
      ),
      top: top(2),
      blocks: [
        {
          kind: 'form',
          action: w.to('save'),
          submit: x('Save this mapping', 'Сохранить сопоставление', 'Saglabāt sasaisti'),
          cancel: { text: x('Leave it unmapped', 'Оставить без поля', 'Atstāt bez lauka'), href: w.state('fields'), kind: 'quiet' },
          note: x('Saving changes the draft only. Nothing is published.', 'Сохранение меняет только черновик. Ничего не публикуется.', 'Saglabāšana maina tikai melnrakstu. Nekas netiek publicēts.'),
          fields: [
            { name: 'expected', label: x('Expected field', 'Ожидаемое поле', 'Gaidītais lauks'), value: 'cost_centre', readonly: true, code: true, hint: optional },
            {
              name: 'field',
              label: x('Field in the schema', 'Поле в схеме', 'Lauks shēmā'),
              value: 'recipient.cost_centre',
              options: [
                ['', x('No field', 'Без поля', 'Bez lauka')],
                ['recipient.cost_centre', x('recipient.cost_centre, text', 'recipient.cost_centre, текст', 'recipient.cost_centre, teksts')],
                ['recipient.department', x('recipient.department, text', 'recipient.department, текст', 'recipient.department, teksts')],
                ['order.reference', x('order.reference, text', 'order.reference, текст', 'order.reference, teksts')],
              ],
              hint: x(`Only the text fields of ${API.execute} and of its readback are offered.`, `Предлагаются только текстовые поля ${API.execute} и его независимого чтения.`, `Tiek piedāvāti tikai ${API.execute} un tā nolasīšanas teksta lauki.`),
            },
            {
              name: 'empty',
              label: x('When the source leaves it empty', 'Если источник оставил его пустым', 'Ja avots to atstāj tukšu'),
              value: 'absent',
              options: [['absent', x('The fact is absent from the receipt', 'Факта в квитанции нет', 'Fakta kvītī nav')], ['refuse', x('The result is not accepted', 'Результат не принимается', 'Rezultāts netiek pieņemts')]],
            },
          ],
        },
      ],
    }),
    errors: () => errorsPage(false),
    'errors-saved': () => errorsPage(true),
    'error-edit': () => ({
      title: x('Map one answer', 'Сопоставление одного ответа', 'Vienas atbildes sasaiste'),
      crumb,
      frame,
      lead: x(
        'The source answered 422 unit_reserved twice in Test. Nobody mapped it, so both operations read Outcome unknown and were re-read at the source.',
        'Источник дважды ответил 422 unit_reserved в тестовой среде. Ответ никто не сопоставил, поэтому у обеих операций стоит «Исход неизвестен», и их перечитали у источника.',
        'Avots testa vidē divreiz atbildēja 422 unit_reserved. Atbildi neviens nebija sasaistījis, tāpēc abām operācijām ir «Iznākums nav zināms», un tās nolasīja pie avota vēlreiz.',
      ),
      top: top(3),
      blocks: [
        {
          kind: 'form',
          action: w.to('save'),
          submit: x('Save this mapping', 'Сохранить сопоставление', 'Saglabāt sasaisti'),
          cancel: { text: x('Leave it unmapped', 'Оставить без сопоставления', 'Atstāt nesasaistītu'), href: w.state('errors'), kind: 'quiet' },
          note: x(
            'Saving changes the draft only. Nothing is published, and the two earlier operations keep the outcome that was read at the source.',
            'Сохранение меняет только черновик. Ничего не публикуется, а у двух прежних операций остаётся исход, прочитанный у источника.',
            'Saglabāšana maina tikai melnrakstu. Nekas netiek publicēts, un abām agrākajām operācijām paliek pie avota nolasītais iznākums.',
          ),
          fields: [
            { name: 'answer', label: x('Answer of the source', 'Ответ источника', 'Avota atbilde'), value: '422 unit_reserved', readonly: true, code: true, hint: x(`Returned by ${API.execute}.`, `Возвращает ${API.execute}.`, `Atgriež ${API.execute}.`) },
            {
              name: 'outcome',
              label: x('Outcome', 'Исход', 'Iznākums'),
              value: 'not_accepted',
              options: [
                ['', x('Outcome unknown: not mapped', 'Исход неизвестен: не сопоставлен', 'Iznākums nav zināms: nav sasaistīta')],
                ['not_accepted', x('Not accepted', 'Не принято', 'Nav pieņemts')],
                ['sold_out', dl.action.sold_out.text],
                ['denied', dl.action.denied.text],
              ],
              hint: x(
                'A success cannot be chosen here: an operation counts as done only after the readback that 201 created starts.',
                'Успех здесь выбрать нельзя: операция считается выполненной только после независимого чтения, которое запускает ответ 201 created.',
                'Veiksmi šeit izvēlēties nevar: operācija skaitās izpildīta tikai pēc nolasīšanas, ko sāk atbilde 201 created.',
              ),
            },
            {
              name: 'then',
              label: x('What PactLatch does', 'Что делает PactLatch', 'Ko dara PactLatch'),
              value: 'retry',
              options: [
                ['retry', x('Sends again with the same key after the wait the source names', 'Отправляет снова с тем же ключом после ожидания, названного источником', 'Sūta vēlreiz ar to pašu atslēgu pēc avota nosauktās gaidīšanas')],
                ['final', x('Final: nothing is sent again', 'Окончательно: повторно ничего не отправляется', 'Galīgi: atkārtoti nekas netiek sūtīts')],
              ],
            },
          ],
        },
      ],
    }),
    'error-field': () => ({
      title: x('Field of the error code', 'Поле кода ошибки', 'Kļūdas koda lauks'),
      crumb,
      frame,
      lead: x('PactLatch reads the code of a refusal from one field of the answer. In the last run the sandbox put it in another field than the schema says.', 'PactLatch читает код отказа из одного поля ответа. При последнем запуске песочница поместила его не в то поле, которое указано в схеме.', 'PactLatch atteikuma kodu lasa no viena atbildes lauka. Pēdējā palaidumā smilškaste to ielika citā laukā, nekā teikts shēmā.'),
      top: top(3),
      blocks: [
        {
          kind: 'form',
          action: w.to('save'),
          submit: x('Save and run the tests', 'Сохранить и к тестам', 'Saglabāt un uz testiem'),
          cancel: { text: x('Back to the errors', 'Назад к ошибкам', 'Atpakaļ pie kļūdām'), href: w.state('errors'), kind: 'quiet' },
          note: x('This is a setting of the connection in Test. It is kept apart from the manifest, so the difference does not list it.', 'Это настройка подключения в тестовой среде. Она хранится отдельно от манифеста, поэтому в различиях её нет.', 'Tas ir savienojuma iestatījums testa vidē. To glabā atsevišķi no manifesta, tāpēc atšķirībās tā nav.'),
          fields: [
            { name: 'seen', label: x('Answer in the last run', 'Ответ при последнем запуске', 'Atbilde pēdējā palaidumā'), value: '409 {"code": "out_of_stock"}', readonly: true, code: true },
            { name: 'field', label: x('Read the code from', 'Читать код из поля', 'Lasīt kodu no lauka'), value: 'code', options: [['error.code', x('error.code, as the schema says', 'error.code, как в схеме', 'error.code, kā shēmā')], ['code', x('code, as the sandbox answers', 'code, как отвечает песочница', 'code, kā atbild smilškaste')]], hint: x('An answer whose code is not found there gives Outcome unknown.', 'Ответ, в котором кода там нет, даёт «Исход неизвестен».', 'Atbilde, kurā koda tur nav, dod «Iznākums nav zināms».') },
          ],
        },
      ],
    }),
    correlation: () => ({
      title: x('Correlation and the event', 'Корреляция и событие', 'Korelācija un notikums'),
      crumb,
      frame,
      lead: x(
        'The correlation key ties an answer, a readback and an event to one request. With it a lost answer never becomes a second issue.',
        'Ключ корреляции связывает ответ, независимое чтение и событие с одним запросом. С ним потерянный ответ не превращается во вторую выдачу.',
        'Korelācijas atslēga saista atbildi, nolasīšanu un notikumu ar vienu pieprasījumu. Ar to pazudusi atbilde nekļūst par otru izsniegumu.',
      ),
      top: top(4),
      blocks: [
        {
          kind: 'form',
          action: w.to('next'),
          submit: x('Next: consent', 'Далее: согласие', 'Tālāk: piekrišana'),
          fields: [
            {
              name: 'key',
              label: x('Correlation key', 'Ключ корреляции', 'Korelācijas atslēga'),
              value: 'request_id',
              code: true,
              required: true,
              hint: x(`Sent in the Idempotency-Key header. ${S.name} stores it with the issue.`, `Передаётся в заголовке Idempotency-Key. ${S.name} хранит его вместе с выдачей.`, `Tiek sūtīta galvenē Idempotency-Key. ${S.name} to glabā kopā ar izsniegumu.`),
            },
            { name: 'lookup', label: x('Outcome lookup', 'Установление исхода', 'Iznākuma noskaidrošana'), value: API.lookup, readonly: true, code: true, hint: x('Found in the schema. It says what became of a request whose answer was lost.', 'Найдено в схеме. Говорит, чем закончился запрос, ответ на который потерян.', 'Atrasts shēmā. Pasaka, ar ko beidzās pieprasījums, kura atbilde pazuda.') },
            {
              name: 'event',
              label: x('Post-commit event', 'Событие после фиксации', 'Notikums pēc fiksācijas'),
              value: 'webhook',
              choices: [
                ['webhook', x(`${S.name} sends issue.created`, `${S.name} присылает событие issue.created`, `${S.name} sūta notikumu issue.created`), x('PactLatch checks the signature and the correlation key, then reads the issue back.', 'PactLatch проверяет подпись и ключ корреляции, затем читает выдачу у источника.', 'PactLatch pārbauda parakstu un korelācijas atslēgu, pēc tam nolasa izsniegumu pie avota.')],
                ['poll', x('PactLatch asks by itself', 'PactLatch спрашивает сам', 'PactLatch jautā pats'), x('It reads the issue until the deadline of the check passes.', 'Читает выдачу, пока не истечёт срок проверки.', 'Nolasa izsniegumu, līdz beidzas pārbaudes termiņš.')],
                ['none', x('No event', 'Без события', 'Bez notikuma'), x('The result is known only from the readback right after the answer.', 'Результат известен только из чтения сразу после ответа.', 'Rezultāts ir zināms tikai no nolasīšanas uzreiz pēc atbildes.')],
              ],
            },
          ],
        },
      ],
    }),
    consent: () => ({
      title: x('Consent for this operation', 'Согласие для операции', 'Piekrišana šai operācijai'),
      crumb,
      frame,
      lead: x(
        `${S.action} hands company property to a person. Somebody decides each time, unless a grant says otherwise.`,
        `Действие ${S.action} передаёт человеку имущество компании. Каждый раз решает человек, если поручение не говорит иного.`,
        `Darbība ${S.action} nodod cilvēkam uzņēmuma mantu. Katru reizi izlemj cilvēks, ja vien pilnvarojums nenosaka citādi.`,
      ),
      top: top(5),
      blocks: [
        {
          kind: 'form',
          action: w.to('next'),
          submit: x('Next: difference', 'Далее: разница', 'Tālāk: atšķirība'),
          fields: [
            {
              name: 'mode',
              label: x('Who decides', 'Кто решает', 'Kas izlemj'),
              value: 'each',
              choices: [
                ['each', t.each, x('A one-time permission. The approver sees the employee, the item and the stock left.', 'Разовое разрешение. Согласующий видит сотрудника, предмет и остаток.', 'Vienreizēja atļauja. Apstiprinātājs redz darbinieku, priekšmetu un atlikumu.')],
                ['grant', x('A standing grant within limits', 'Поручение в пределах лимитов', 'Pilnvarojums noteiktās robežās'), x('No new decision up to the limits of the grant. Anything above them asks a person.', 'В пределах лимитов поручения нового решения не нужно. Всё, что выше, спрашивают у человека.', 'Pilnvarojuma robežās jauns lēmums nav vajadzīgs. Par visu, kas tās pārsniedz, jautā cilvēkam.')],
                ['two', x('Two different people', 'Два разных человека', 'Divi dažādi cilvēki'), x('For the classes the policy names. The person who asked cannot be one of the two.', 'Для классов, названных в политике. Тот, кто просил, не может быть одним из двух.', 'Politikā nosauktajām klasēm. Tas, kurš lūdza, nevar būt viens no abiem.')],
              ],
            },
            {
              name: 'policy',
              label: x('Policy', 'Политика', 'Politika'),
              value: x(`${POLICY.name}, version ${POLICY.published}`, `${POLICY.name}, версия ${POLICY.published}`, `${POLICY.name}, ${POLICY.published}. versija`),
              readonly: true,
              hint: x('The published policy of Test. An explicit denial in it always wins.', 'Опубликованная политика среды «Тест». Явный запрет в ней всегда сильнее.', 'Vides «Tests» publicētā politika. Skaidrs aizliegums tajā vienmēr ir stiprāks.'),
            },
          ],
        },
      ],
    }),
    diff: () => ({
      title: x('What saving changes', 'Что изменит сохранение', 'Ko mainīs saglabāšana'),
      crumb,
      frame,
      lead: x(`Saving puts two changes into the draft of version ${draft}. It publishes nothing and does not touch write.`, `Сохранение вносит два изменения в черновик версии ${draft}. Оно ничего не публикует и не трогает запись.`, `Saglabāšana ieraksta ${draft}. versijas melnrakstā divas izmaiņas. Tā neko nepublicē un neskar rakstīšanu.`),
      top: top(6),
      events: { 'not-sent': x('No answer came', 'Ответа не было', 'Atbildes nebija') },
      blocks: [
        {
          kind: 'compare',
          caption: x(`Manifest of ${S.name}: version ${S.manifest}, and the draft after saving`, `Манифест ${S.name}: версия ${S.manifest} и черновик после сохранения`, `${S.name} manifests: ${S.manifest}. versija un melnraksts pēc saglabāšanas`),
          cols: [t.version(S.manifest), x('Draft after saving', 'Черновик после сохранения', 'Melnraksts pēc saglabāšanas')],
          same: x('In both', 'В обоих', 'Abos'),
          rows: [
            { term: x('Operations that read', 'Операции чтения', 'Lasīšanas operācijas'), both: t.code(`${API.resolve}, ${API.readback}, ${API.lookup}`) },
            { term: t.secret, both: t.code(SECRET) },
            { term: t.action, both: t.code(`${S.action}: ${API.execute}`) },
            { term: x('Required facts', 'Обязательные факты', 'Obligātie fakti'), both: t.code(FACTS) },
            { term: x('Optional facts', 'Необязательные факты', 'Neobligātie fakti'), a: none, b: t.code('cost_centre'), changed: true, missing: 'a' },
            { term: x('Answer 422 unit_reserved', 'Ответ 422 unit_reserved', 'Atbilde 422 unit_reserved'), a: t.unknown, b: { text: x('Not accepted', 'Не принято', 'Nav pieņemts'), tone: 'over' }, changed: true, why: x('Sent again with the same key, instead of being re-read', 'Отправляется снова с тем же ключом, а не перечитывается', 'Tiek sūtīts vēlreiz ar to pašu atslēgu, nevis nolasīts') },
            { term: x('Correlation key', 'Ключ корреляции', 'Korelācijas atslēga'), both: t.code('request_id') },
            { term: x('Consent', 'Согласие', 'Piekrišana'), both: t.each },
          ],
        },
      ],
      acts: { save: { text: x('Save and go to tests', 'Сохранить и к тестам', 'Saglabāt un testēt'), kind: 'primary' }, file: { text: x('Show as a file', 'Показать файлом', 'Rādīt kā failu'), kind: 'plain' } },
    }),
    'save-failed': () =>
      unsent(
        locale,
        w.pair,
        states.diff(),
        x('It is not known whether the draft was saved. All seven parts of the mapping are kept in this browser as you left them. Save again: a second attempt changes nothing twice.', 'Неизвестно, сохранён ли черновик. Все семь частей сопоставления остались в этом браузере такими, как вы их оставили. Сохраните ещё раз: повтор ничего не меняет дважды.', 'Nav zināms, vai melnraksts ir saglabāts. Visas septiņas sasaistes daļas šajā pārlūkā palika tādas, kādas jūs tās atstājāt. Saglabājiet vēlreiz: atkārtojums neko nemaina divreiz.'),
      ),
    file: () => ({
      title: x('The manifest as a file', 'Манифест как файл', 'Manifests kā fails'),
      crumb,
      frame,
      lead: x(
        'The file and the editor hold the same manifest. Converting either way loses nothing, including what the editor does not understand.',
        'В файле и в редакторе один и тот же манифест. Преобразование в любую сторону ничего не теряет, включая то, чего редактор не понимает.',
        'Failā un redaktorā ir viens un tas pats manifests. Pārveidojot jebkurā virzienā, nekas nepazūd, arī tas, ko redaktors nesaprot.',
      ),
      top: top(6),
      blocks: [
        { kind: 'code', label: x(`Draft manifest of ${S.name}`, `Черновик манифеста ${S.name}`, `${S.name} manifesta melnraksts`), text: MANIFEST, copy: t.copy },
        { kind: 'text', text: x('The file carries the name of the secret and never its value.', 'В файле есть имя секрета и никогда нет его значения.', 'Failā ir noslēpuma nosaukums un nekad nav tā vērtības.') },
      ],
      acts: { back: t.back(x('Back to the difference', 'Назад к разнице', 'Atpakaļ pie atšķirības')) },
    }),
    'unknown-fields': () => {
      const kept: Cell = { text: x('Kept as it is', 'Сохранено как есть', 'Saglabāts, kāds ir'), tone: 'held' };
      return {
        title: x('Fields the editor keeps', 'Поля, которые редактор сохраняет', 'Lauki, ko redaktors saglabā'),
        crumb,
        frame,
        lead: x(
          'The editor does not understand three fields. It shows them and writes them back exactly as they were, and it never maps or drops one by itself.',
          'Три поля редактор не понимает. Он показывает их и записывает обратно в точности такими, какими они были, и сам ни одного не сопоставляет и не удаляет.',
          'Trīs laukus redaktors nesaprot. Tas tos parāda un ieraksta atpakaļ tieši tādus, kādi tie bija, un pats nevienu nesasaista un neizmet.',
        ),
        top: top(2),
        blocks: [
          {
            kind: 'table',
            caption: x('3 fields the editor does not understand', '3 поля, которые редактор не понимает', '3 lauki, kurus redaktors nesaprot'),
            head: [x('Field', 'Поле', 'Lauks'), x('Where it is', 'Где находится', 'Kur atrodas'), x('Why it is not understood', 'Почему не понято', 'Kāpēc nav saprasts'), x('In the file', 'В файле', 'Failā')],
            rows: [
              { cells: [t.code('x-warehouse-zone'), t.code(API.execute), x('An extension of the vendor', 'Расширение поставщика', 'Piegādātāja paplašinājums'), kept] },
              { cells: [t.code('legacy_flags'), t.code(API.readback), x('No type is declared', 'Тип не объявлен', 'Tips nav deklarēts'), kept] },
              { cells: [t.code('unit.custom'), t.code(API.readback), x('A free-form object', 'Объект произвольной формы', 'Brīvas formas objekts'), kept] },
            ],
          },
        ],
        acts: { back: t.back(x('Back to the fields', 'Назад к полям', 'Atpakaļ pie laukiem')) },
      };
    },
    incomplete: () => ({
      title: x('The mapping is incomplete', 'Сопоставление неполное', 'Sasaiste nav pilnīga'),
      crumb,
      frame,
      actsAt: 'head',
      top: [
        ...top(2),
        {
          kind: 'notice',
          alert: true,
          title: x('This draft cannot be published', 'Этот черновик нельзя опубликовать', 'Šo melnrakstu nevar publicēt'),
          text: x('One required fact has no field: map it to publish. The draft is saved, and the published version stays as it is.', 'У одного обязательного факта нет поля: сопоставьте его, чтобы опубликовать. Черновик сохранён, опубликованная версия не меняется.', 'Vienam obligātajam faktam nav lauka: sasaistiet to, lai publicētu. Melnraksts ir saglabāts, publicētā versija nemainās.'),
        },
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('Missing: 1 of 6 required facts', 'Не хватает: 1 из 6 обязательных фактов', 'Trūkst: 1 no 6 obligātajiem faktiem'),
          head: [x('Expected field', 'Ожидаемое поле', 'Gaidītais lauks'), x('Was mapped to', 'Было сопоставлено с', 'Bija sasaistīts ar'), x('What is wrong', 'Что не так', 'Kas nav kārtībā')],
          rows: [{ cells: [t.code('serial'), t.code('unit.serial'), { text: x('The schema no longer has this field', 'В схеме больше нет этого поля', 'Shēmā šī lauka vairs nav'), tone: 'alert' }] }],
        },
        {
          kind: 'facts',
          rows: [
            [x('Still mapped', 'По-прежнему сопоставлены', 'Joprojām sasaistīti'), t.code('employee, item, quantity, stock_left, issue_id')],
            [x('Publishing', 'Публикация', 'Publicēšana'), { text: x('Blocked until the list above is empty', 'Заблокирована, пока список выше не опустеет', 'Bloķēta, līdz saraksts augstāk ir tukšs'), tone: 'alert' }],
          ],
        },
      ],
      acts: { fix: { text: x('Map the missing field', 'Сопоставить поле', 'Sasaistīt lauku'), kind: 'primary' } },
    }),
    stale: () => ({
      title: x('A newer version was saved', 'Сохранена более новая версия', 'Saglabāta jaunāka versija'),
      crumb,
      frame,
      lead: x(
        `You published version ${S.manifest} in another window while this draft was open. Your draft is kept as it is, and nothing of it was published.`,
        `Пока этот черновик был открыт, вы опубликовали версию ${S.manifest} в другом окне. Черновик сохранён без изменений, и ничего из него не опубликовано.`,
        `Kamēr šis melnraksts bija atvērts, jūs citā logā publicējāt ${S.manifest}. versiju. Melnraksts ir saglabāts nemainīts, un nekas no tā nav publicēts.`,
      ),
      top: [t.path(2)],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Published now', 'Опубликовано сейчас', 'Tagad publicēts'), [t.version(S.manifest), STAFF.admin, d.yesterday]],
            [x('Your draft', 'Ваш черновик', 'Jūsu melnraksts'), [x(`Started from version ${S.manifest - 1}`, `Начат с версии ${S.manifest - 1}`, `Sākts no ${S.manifest - 1}. versijas`), { text: x('Kept', 'Сохранён', 'Saglabāts'), tone: 'held' }]],
            [x('Saving it', 'Сохранить его', 'To saglabāt'), x('Possible after you compare: nothing is overwritten without being shown.', 'Можно после сравнения: ничто не перезаписывается, пока вам этого не показали.', 'Var pēc salīdzināšanas: nekas netiek pārrakstīts, kamēr tas jums nav parādīts.')],
          ],
        },
      ],
      acts: { compare: { text: x(`Compare with version ${S.manifest}`, `Сравнить с версией ${S.manifest}`, `Salīdzināt ar ${S.manifest}. versiju`), kind: 'primary' } },
    }),
  };
  return states[state]?.();
};

const test: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const dl = deal(locale);
  const frame = t.admin;
  // An issue is revoked by an operator, as the audit log has it.
  const operator = t.o.frame(STAFF.operator);
  const crumb = S.name;
  const top = [t.path(3)];
  const ran = t.at(29, '13:41');
  const title = x('Contract tests', 'Контрактные тесты', 'Līguma testi');
  const ack = x('ACK of the recipient', 'ACK получателя', 'Saņēmēja ACK');
  const fromSandbox = x(`The sandbox of ${S.name}`, `Песочница ${S.name}`, `${S.name} smilškaste`);
  // The facts of a verified test operation: where each comes from and what proves it.
  const sources = (delivery: Cell): Block => ({
    kind: 'table',
    caption: x(`Run of ${ran}: four facts of the test operation, each from its own source`, `Запуск ${ran}: четыре факта тестовой операции, каждый из своего источника`, `Palaidums ${ran}: četri testa operācijas fakti, katrs no sava avota`),
    head: [x('Fact', 'Факт', 'Fakts'), x('Who says so', 'Кто это утверждает', 'Kas to apgalvo'), x('Evidence', 'Свидетельство', 'Liecība')],
    rows: [
      { cells: [dl.axes.action, fromSandbox, { text: TEST_REQUEST, code: true, note: x('answered 201 created', 'ответ 201 created', 'atbilde 201 created') }] },
      { cells: [dl.axes.check, x(`The readback ${API.readback}`, `Независимое чтение ${API.readback}`, `Nolasīšana ${API.readback}`), x('Employee, item, quantity, stock left and serial are as agreed', 'Сотрудник, предмет, количество, остаток и серийный номер соответствуют согласованному', 'Darbinieks, priekšmets, daudzums, atlikums un sērijas numurs ir, kā saskaņots')] },
      { cells: [t.receipt, 'PactLatch', x(`Signed with the key ${IDS.key} after the check`, `Подписана ключом ${IDS.key} после проверки`, `Parakstīta ar atslēgu ${IDS.key} pēc pārbaudes`)] },
      { cells: [ack, t.code(OPS_IDS.recipientOk), delivery] },
    ],
  });
  const way = (text: string, href?: string): Cell[] => (href ? [{ text, href }] : []);
  // to: where the same rule is seen elsewhere; the question to revoke is asked over the page without those links.
  const lastUnit = (to?: Record<'soldOut' | 'lost' | 'agents', string>): AppSpec => ({
    title: x('The last unit is issued once', 'Последняя единица выдана один раз', 'Pēdējā vienība izsniegta vienreiz'),
    crumb,
    frame: operator,
    lead: x(
      `Two requests asked for the last ${UNIT.item} at the same moment. One got it, the other was told that none is left, and the stock went from 1 to 0 exactly once.`,
      `Два запроса одновременно попросили последний ${UNIT.item}. Один его получил, другому сообщили, что единиц не осталось, а остаток изменился с 1 до 0 ровно один раз.`,
      `Divi pieprasījumi vienlaikus lūdza pēdējo ${UNIT.item}. Viens to saņēma, otram paziņoja, ka vienību vairs nav, un atlikums no 1 uz 0 mainījās tieši vienu reizi.`,
    ),
    top,
    blocks: [
      {
        kind: 'table',
        caption: x(`Two requests for the last ${UNIT.item}, ${UNIT.sku}`, `Два запроса за последним ${UNIT.item}, ${UNIT.sku}`, `Divi pieprasījumi pēc pēdējā ${UNIT.item}, ${UNIT.sku}`),
        head: [x('Request', 'Запрос', 'Pieprasījums'), x('For', 'Для кого', 'Kam'), dl.axes.action, dl.axes.check, x('Stock left', 'Остаток', 'Atlikums')],
        num: [4],
        rows: [
          { cells: [t.code(UNIT.request), { text: x('An employee, name hidden', 'Сотрудник, имя скрыто', 'Darbinieks, vārds slēpts'), withheld: true }, mark(dl.action.committed), mark(dl.check.match), '0'] },
          { cells: [t.code(UNIT.competing), x('Another employee', 'Другой сотрудник', 'Cits darbinieks'), mark(dl.action.sold_out), mark(dl.check.none), '0'] },
        ],
      },
      {
        kind: 'facts',
        rows: [
          [x('Issue', 'Выдача', 'Izsniegums'), t.code(UNIT.issue)],
          [x('Serial number', 'Серийный номер', 'Sērijas numurs'), t.code(UNIT.serial)],
          [x('Why only one', 'Почему только одна', 'Kāpēc tikai viens'), x(`${S.name} checks the stock at the moment it writes.`, `${S.name} проверяет остаток в момент записи.`, `${S.name} pārbauda atlikumu ierakstīšanas brīdī.`)],
          [x('The second request', 'Второй запрос', 'Otrais pieprasījums'), x('The source answers 409 out_of_stock, and PactLatch reports it as sold_out: nothing was issued.', 'Источник отвечает 409 out_of_stock, а PactLatch сообщает об этом как sold_out: ничего не выдано.', 'Avots atbild 409 out_of_stock, un PactLatch par to ziņo kā sold_out: nekas nav izsniegts.')],
          [x('A repeat of the first request', 'Повтор первого запроса', 'Pirmā pieprasījuma atkārtojums'), x('Returns the same issue. Nothing is issued twice.', 'Возвращает ту же выдачу. Дважды ничего не выдаётся.', 'Atgriež to pašu izsniegumu. Nekas netiek izsniegts divreiz.')],
          [x('Revoking the issue', 'Отзыв выдачи', 'Izsnieguma atsaukšana'), x('In the sandbox the unit returns to stock and an audit entry is written, through the same contract that made the issue.', 'В песочнице единица возвращается на склад и появляется запись аудита, через тот же контракт, которым выдача сделана.', 'Smilškastē vienība atgriežas noliktavā un tiek veikts audita ieraksts, ar to pašu līgumu, ar kuru izsniegums veikts.')],
        ],
      },
      { kind: 'head', text: x('The same rule elsewhere', 'То же правило в других местах', 'Tas pats noteikums citur') },
      {
        kind: 'facts',
        rows: [
          [x('An agent with a role', 'Агент с ролью', 'Aģents ar lomu'), [x('A role lets an agent ask. It reserves nothing, so the agent can still be told that none is left.', 'Роль позволяет агенту просить. Она ничего не резервирует, поэтому агент тоже может услышать, что ничего не осталось.', 'Loma ļauj aģentam lūgt. Tā neko nerezervē, tāpēc arī aģentam var pateikt, ka nekas nav palicis.'), ...way(x('Open service agents', 'Открыть служебных агентов', 'Atvērt dienesta aģentus'), to?.agents)]],
          [x('The last seat of a flight', 'Последнее место на рейс', 'Pēdējā vieta reisā'), [x('The buyer who comes second reads the same words, and nothing is paid.', 'Второй покупатель читает те же слова и ничего не платит.', 'Otrais pircējs izlasa tos pašus vārdus un neko nemaksā.'), ...way(x('See it as a buyer', 'Посмотреть как покупатель', 'Skatīt kā pircējam'), to?.soldOut)]],
          [x('If the answer is lost', 'Если ответ потерян', 'Ja atbilde pazūd'), [x('The outcome stays unknown and is read at the source. The request is not sent again.', 'Исход остаётся неизвестным, и его читают у источника. Запрос повторно не отправляется.', 'Iznākums paliek nezināms, un to nolasa avotā. Pieprasījumu nesūta atkārtoti.'), ...way(x('See such an operation', 'Посмотреть такую операцию', 'Skatīt tādu operāciju'), to?.lost)]],
        ],
      },
      t.o.demo,
    ],
  });
  const states: Record<string, () => AppSpec> = {
    error: () => lost(locale, w.pair, { title, crumb, frame }, top, x('the contract tests', 'контрактные тесты', 'līguma testi')),
    ready: () => ({
      title,
      crumb,
      frame,
      lead: x(
        `Step 4 of 6: the test. It runs against the sandbox of ${S.name}, with made-up people and stock, and nothing reaches the real stores.`,
        `Шаг 4 из 6: тест. Он идёт против песочницы ${S.name}, с вымышленными людьми и остатками, и до настоящего склада ничего не доходит.`,
        `4. solis no 6: tests. Tas darbojas pret ${S.name} smilškasti, ar izdomātiem cilvēkiem un atlikumiem, un īsto noliktavu nekas nesasniedz.`,
      ),
      blocks: [
        ...top,
        {
          kind: 'facts',
          rows: [
            [t.tests, [x('12 tests of the 8 parts of the contract', '12 тестов по 8 частям контракта', '12 testi 8 līguma daļām'), t.code('describe, authorize, resolve, execute, readback, lookup, compensate, health')]],
            [x('Test operation', 'Тестовая операция', 'Testa operācija'), x(`${S.action}: one ${UNIT.item} to a made-up employee, then the readback`, `${S.action}: один ${UNIT.item} вымышленному сотруднику, затем независимое чтение`, `${S.action}: viens ${UNIT.item} izdomātam darbiniekam, pēc tam nolasīšana`)],
            [t.sandbox, t.code(SANDBOX)],
            [t.secret, [t.code(SECRET), t.never]],
            [x('The receipt goes to', 'Квитанция уходит на', 'Kvīts tiek sūtīta uz'), t.code(OPS_IDS.recipientOk)],
          ],
        },
      ],
      acts: { run: { text: x('Run the tests', 'Запустить тесты', 'Palaist testus'), kind: 'primary' } },
    }),
    running: () => ({
      title: x('Running the tests', 'Тесты выполняются', 'Testi tiek izpildīti'),
      crumb,
      frame,
      lead: x('You may leave this page: the run goes on. A step that gets no answer is reported as unknown, not as failed.', 'Со страницы можно уйти: запуск продолжится. Шаг без ответа показывается как неизвестный, а не как неудачный.', 'Šo lapu var pamest: palaidums turpināsies. Solis bez atbildes tiek rādīts kā nezināms, nevis kā neizdevies.'),
      top,
      blocks: [
        {
          kind: 'table',
          caption: x('Steps of this run, in order', 'Шаги этого запуска по порядку', 'Šī palaiduma soļi pēc kārtas'),
          head: [x('Step', 'Шаг', 'Solis'), x('State', 'Состояние', 'Stāvoklis')],
          rows: [
            { cells: [t.tests, { text: x('6 of 12 passed', 'Пройдено 6 из 12', 'Izturēti 6 no 12'), tone: 'lit' }] },
            ...[x('Test operation', 'Тестовая операция', 'Testa operācija'), dl.axes.check, t.receipt, ack].map((step): Row => ({ cells: [step, { text: x('Not started', 'Не начат', 'Nav sākts'), tone: 'open' }] })),
          ],
        },
        { kind: 'busy', text: x('Test 7 of 12 is running.', 'Идёт тест 7 из 12.', 'Notiek 7. tests no 12.'), rows: 1 },
        t.o.demo,
      ],
      acts: { cancel: { text: x('Stop the run', 'Остановить запуск', 'Apturēt palaidumu'), kind: 'quiet' } },
      events: {
        ok: x('Verified, ACK received', 'Подтверждено, ACK получен', 'Apstiprināts, ACK saņemts'),
        pending: x('Verified, no ACK yet', 'Подтверждено, ACK ещё нет', 'Apstiprināts, ACK vēl nav'),
        failed: x('A contract test failed', 'Контрактный тест не пройден', 'Līguma tests nav izturēts'),
        mismatch: x('The readback differs', 'Независимое чтение расходится', 'Nolasīšana atšķiras'),
      },
    }),
    'passed-ack': () => ({
      title: x('The test operation is verified', 'Тестовая операция проверена', 'Testa operācija ir pārbaudīta'),
      crumb,
      frame,
      lead: x(
        'Four separate facts hold for it. They come from four places, and none of them stands for another.',
        'Для неё верны четыре отдельных факта. Они получены из четырёх мест, и ни один не заменяет другого.',
        'Par to ir spēkā četri atsevišķi fakti. Tie nāk no četrām vietām, un neviens neaizstāj citu.',
      ),
      marks: [
        [dl.axes.action, mark(dl.action.committed)],
        [dl.axes.check, mark(dl.check.match)],
        [t.receipt, mark(dl.signature.signed)],
        [ack, mark(dl.delivery.acknowledged)],
      ],
      top,
      blocks: [sources(x('Acknowledged by the recipient: the digest matches', 'Получена получателем: дайджест совпал', 'Saņēmējs saņēma: īssavilkums sakrīt'))],
      acts: { manifest: { text: t.draft, kind: 'primary' }, verify: { text: x('Verify the receipt', 'Проверить квитанцию', 'Pārbaudīt kvīti'), kind: 'plain' }, operation: { text: x('Open the operation', 'Открыть операцию', 'Atvērt operāciju'), kind: 'plain' }, 'last-unit': { text: x('Two requests, one unit', 'Два запроса, одна единица', 'Divi lūdz pēdējo vienību'), kind: 'quiet' } },
    }),
    'ack-pending': () => ({
      title: x('Verified, the ACK is not here', 'Проверено, ACK ещё не пришёл', 'Pārbaudīts, ACK vēl nav'),
      crumb,
      frame,
      lead: x(
        'The test operation is done and its facts match. The receipt was sent and the recipient has not acknowledged it, so the delivery stays open.',
        'Тестовая операция выполнена, факты совпали. Квитанция отправлена, но получатель её не подтвердил, поэтому доставка остаётся открытой.',
        'Testa operācija ir izpildīta, un fakti sakrīt. Kvīts ir nosūtīta, bet saņēmējs to nav apstiprinājis, tāpēc piegāde paliek atvērta.',
      ),
      marks: [
        [dl.axes.action, mark(dl.action.committed)],
        [dl.axes.check, mark(dl.check.match)],
        [t.receipt, mark(dl.signature.signed)],
        [ack, mark(dl.delivery.retry_wait)],
      ],
      top,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Recipient', 'Получатель', 'Saņēmējs'), t.code(OPS_IDS.recipientOk)],
            [x('Test run', 'Запуск теста', 'Testa palaidums'), ran],
            [x('First sent', 'Первая отправка', 'Pirmā nosūtīšana'), [x('13:42 EET, 28 min ago', '13:42 EET, 28 мин назад', '13:42 EET, pirms 28 min'), x('The same receipt is sent again, with the same event identifier.', 'Повторно отправляется та же квитанция с тем же идентификатором события.', 'Atkārtoti tiek sūtīta tā pati kvīts ar to pašu notikuma identifikatoru.')]],
            [x('Next try', 'Следующая попытка', 'Nākamais mēģinājums'), x(`${t.at(29, '14:12')}, by itself`, `${t.at(29, '14:12')}, сама`, `${t.at(29, '14:12')}, pats`)],
            [x('The result', 'Результат', 'Rezultāts'), x('Not changed by the delivery. Nothing is issued again.', 'От доставки не зависит. Повторно ничего не выдаётся.', 'No piegādes nav atkarīgs. Atkārtoti nekas netiek izsniegts.')],
            [x('This test', 'Этот тест', 'Šis tests'), { text: x('Not complete until the ACK arrives', 'Не завершён, пока не придёт ACK', 'Nav pabeigts, līdz pienāk ACK'), tone: 'open' }],
          ],
        },
      ],
      acts: { recipients: { text: x('Open event recipients', 'К получателям событий', 'Atvērt saņēmējus'), kind: 'primary' } },
    }),
    'failed-contract': () => ({
      title: x('A contract test failed', 'Контрактный тест не пройден', 'Līguma tests nav izturēts'),
      crumb,
      frame,
      lead: x(
        'The run stopped at the second request for the last unit. Nothing was written outside the sandbox.',
        'Запуск остановился на втором запросе за последней единицей. За пределами песочницы ничего не записано.',
        'Palaidums apstājās pie otrā pieprasījuma pēc pēdējās vienības. Ārpus smilškastes nekas nav ierakstīts.',
      ),
      top,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Step', 'Шаг', 'Solis'), x('7 of 12: a request when the stock is 0', '7 из 12: запрос при нулевом остатке', '7. no 12: pieprasījums, kad atlikums ir 0')],
            [x('Request', 'Запрос', 'Pieprasījums'), t.code(API.execute)],
          ],
        },
        {
          kind: 'compare',
          caption: x('Step 7, expected and observed', 'Шаг 7: ожидалось и получено', '7. solis: gaidītais un novērotais'),
          cols: [x('Expected', 'Ожидалось', 'Gaidīts'), x('Observed', 'Получено', 'Novērots')],
          same: x('Expected and observed', 'Ожидалось и получено', 'Gaidīts un novērots'),
          rows: [
            { term: x('Status', 'Статус', 'Statuss'), both: t.code('409') },
            { term: x('Error code', 'Код ошибки', 'Kļūdas kods'), both: t.code('out_of_stock') },
            { term: x('Field of the code', 'Поле с кодом', 'Koda lauks'), a: t.code('error.code'), b: t.code('code'), changed: true, why: x('The sandbox puts the code in another field than the schema says', 'Песочница кладёт код не в то поле, которое названо в схеме', 'Smilškaste kodu ieliek citā laukā, nekā teikts shēmā') },
            { term: x('Outcome', 'Исход', 'Iznākums'), a: mark(dl.action.sold_out), b: t.unknown, changed: true, why: x('An answer whose code was not read is never taken for a refusal', 'Ответ, код которого не прочитан, никогда не считается отказом', 'Atbilde, kuras kods nav nolasīts, nekad netiek uzskatīta par atteikumu') },
            { term: x('Stock left', 'Остаток', 'Atlikums'), both: '0' },
          ],
        },
      ],
      acts: { fix: { text: x('Open the mapping', 'Открыть сопоставление', 'Atvērt sasaisti'), kind: 'primary' } },
    }),
    'readback-mismatch': () => ({
      title: x('The readback differs', 'Прочитанное отличается', 'Nolasītais atšķiras'),
      crumb,
      frame,
      lead: x('The sandbox accepted the issue, but the stock read back is not the one that was agreed. The field is mapped to the stock before the issue.', 'Песочница приняла выдачу, но прочитанный остаток не тот, что согласован. Поле привязано к остатку до выдачи.', 'Smilškaste pieņēma izsniegumu, taču nolasītais atlikums nav tas, par kuru vienojās. Lauks ir piesaistīts atlikumam pirms izsnieguma.'),
      marks: [
        [dl.axes.action, mark(dl.action.committed)],
        [dl.axes.check, mark(dl.check.mismatch)],
      ],
      top,
      blocks: [
        {
          kind: 'compare',
          caption: x('The test issue, agreed and read back', 'Тестовая выдача: согласовано и прочитано', 'Testa izsniegums: saskaņotais un nolasītais'),
          cols: [x('Agreed', 'Согласовано', 'Saskaņots'), x('Read back', 'Прочитано', 'Nolasīts')],
          same: x('Agreed and read back', 'Согласовано и прочитано', 'Saskaņots un nolasīts'),
          rows: [
            { term: x('Issue', 'Выдача', 'Izsniegums'), both: t.code(TEST_ISSUE) },
            { term: x('Item', 'Предмет', 'Priekšmets'), both: `${UNIT.item}, ${UNIT.sku}` },
            { term: x('Quantity', 'Количество', 'Daudzums'), both: '1' },
            {
              term: x('Stock left', 'Остаток', 'Atlikums'),
              a: '0',
              b: '1',
              changed: true,
              why: x('The field stock.available holds the stock before the issue. The stock after it is in stock.after.', 'В поле stock.available остаток до выдачи. Остаток после неё находится в stock.after.', 'Laukā stock.available ir atlikums pirms izsnieguma. Atlikums pēc tā ir laukā stock.after.'),
            },
          ],
        },
      ],
      acts: { fix: { text: x('Fix the field mapping', 'Исправить сопоставление', 'Labot lauku sasaisti'), kind: 'primary' } },
    }),
    'sandbox-unreachable': () => ({
      title: x('The sandbox did not answer', 'Песочница не ответила', 'Smilškaste neatbildēja'),
      crumb,
      frame,
      actsAt: 'head',
      top: [
        ...top,
        {
          kind: 'notice',
          title: x('Nothing was written', 'Ничего не записано', 'Nekas nav ierakstīts'),
          text: x('The first request got no answer, so no test ran and no test operation was sent. Try again when the sandbox answers.', 'Первый запрос остался без ответа, поэтому ни один тест не запускался и тестовая операция не отправлялась. Попробуйте снова, когда песочница ответит.', 'Pirmais pieprasījums palika bez atbildes, tāpēc neviens tests netika palaists un testa operācija netika sūtīta. Mēģiniet vēlreiz, kad smilškaste atbild.'),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.sandbox, t.code(SANDBOX)],
            [x('Step', 'Шаг', 'Solis'), x('The health check before the first test', 'Проверка готовности перед первым тестом', 'Gatavības pārbaude pirms pirmā testa')],
            [x('Reason', 'Причина', 'Iemesls'), x('No answer in 10 seconds, at 13:41 EET', 'Нет ответа за 10 секунд, в 13:41 EET', 'Nav atbildes 10 sekunžu laikā, 13:41 EET')],
            [x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'), t.code(trace(w.pair))],
            [x('Changed', 'Изменено', 'Mainīts'), t.nothing],
          ],
        },
      ],
      acts: { retry: { text: x('Try again', 'Попробовать снова', 'Mēģināt vēlreiz'), kind: 'primary' } },
    }),
    'last-unit': () => ({ ...lastUnit({ soldOut: w.to('sold-out'), lost: w.to('lost-answer'), agents: w.to('agents') }), acts: { 'revoke-issue': { text: x('Revoke the issue', 'Отозвать выдачу', 'Atsaukt izsniegumu'), kind: 'ink' } } }),
    'revoke-confirm': () => ({
      ...lastUnit(),
      dialog: {
        title: x(`Revoke issue ${UNIT.issue}?`, `Отозвать выдачу ${UNIT.issue}?`, `Atsaukt izsniegumu ${UNIT.issue}?`),
        text: x(
          'This runs in the sandbox and cannot be undone: issuing the unit again would be a new operation with a new decision.',
          'Это выполняется в песочнице, и отменить это нельзя: выдать единицу снова — значит начать новую операцию с новым решением.',
          'Tas notiek smilškastē, un to nevar atcelt: izsniegt vienību vēlreiz nozīmē jaunu operāciju ar jaunu lēmumu.',
        ),
        ends: [
          [x('Issue', 'Выдача', 'Izsniegums'), x('Revoked through revoke_issue, the contract that made it', 'Отзывается действием revoke_issue, тем же контрактом, которым сделана', 'Tiek atsaukts ar revoke_issue, to pašu līgumu, ar kuru veikts')],
          [`${UNIT.item}, ${UNIT.serial}`, x('Returns to stock: 0 becomes 1', 'Возвращается на склад: остаток 0 становится 1', 'Atgriežas noliktavā: atlikums 0 kļūst par 1')],
          [x('The receipt of the issue', 'Квитанция о выдаче', 'Izsnieguma kvīts'), x('Stays. The revocation is a new linked operation.', 'Остаётся. Отзыв — новая связанная операция.', 'Paliek. Atsaukums ir jauna saistīta operācija.')],
          [x('Audit entry', 'Запись аудита', 'Audita ieraksts'), x('Written with your name and the time', 'Создаётся с вашим именем и временем', 'Tiek izveidots ar jūsu vārdu un laiku')],
        ],
      },
      acts: {
        confirm: { text: x('Revoke the issue', 'Отозвать выдачу', 'Atsaukt izsniegumu'), kind: 'ink', says: x(`The issue ends at once and the unit returns to stock. The revocation is a new linked operation with its own receipt.`, `Выдача прекращается сразу, единица возвращается на склад. Отзыв — новая связанная операция со своей квитанцией.`, `Izsniegums beidzas uzreiz, un vienība atgriežas krājumā. Atsaukums ir jauna saistīta operācija ar savu kvīti.`) },
        keep: { text: x('Keep the issue', 'Оставить выдачу', 'Paturēt izsniegumu'), says: x(`Nothing changes. The unit stays issued.`, `Ничего не меняется. Единица остаётся выданной.`, `Nekas nemainās. Vienība paliek izsniegta.`), focus: true },
      },
      events: t.silence,
    }),
    'revoke-not-sent': () =>
      silent(locale, w, {
        object: UNIT.issue,
        crumb,
        frame: operator,
        request: x('Revoke the issue', 'Отозвать выдачу', 'Atsaukt izsniegumu'),
        by: STAFF.operator,
        time: '14:04',
        known: [x('Issue', 'Выдача', 'Izsniegums'), x('In force, stock left 0', 'Действует, остаток 0', 'Spēkā, atlikums 0')],
        back: x('If it arrived and is not carried out yet, it is taken back. An issue already revoked stays revoked.', 'Если запрос дошёл, но ещё не выполнен, он отменяется. Уже отозванная выдача остаётся отозванной.', 'Ja tas ir saņemts, bet vēl nav izpildīts, tas tiek atcelts. Jau atsaukts izsniegums paliek atsaukts.'),
      }),
    'revoke-withdrawn': () => ({ ...takenBack(locale, lastUnit(), false, '14:04'), acts: { 'revoke-issue': { text: x('Revoke the issue', 'Отозвать выдачу', 'Atsaukt izsniegumu'), kind: 'ink' } } }),
    'issue-revoked': () => ({
      title: x('The issue is revoked', 'Выдача отозвана', 'Izsniegums ir atsaukts'),
      crumb,
      frame: operator,
      lead: x(
        `Issue ${UNIT.issue} was revoked through revoke_issue, the same contract that made it. The readback confirms it, and the audit log has the entry.`,
        `Выдача ${UNIT.issue} отозвана действием revoke_issue, тем же контрактом, которым она была сделана. Независимое чтение это подтверждает, запись в журнале аудита есть.`,
        `Izsniegums ${UNIT.issue} ir atsaukts ar revoke_issue, to pašu līgumu, ar kuru tas tika veikts. Nolasīšana to apstiprina, un audita žurnālā ir ieraksts.`,
      ),
      marks: [
        [dl.axes.action, mark(dl.action.revoked)],
        [dl.axes.check, mark(dl.check.match)],
      ],
      top,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Revoked by', 'Кто отозвал', 'Kas atsauca'), [STAFF.operator, t.at(29, '14:05')]],
            [x('Read back', 'Прочитано у источника', 'Nolasīts pie avota'), x(`The issue is revoked, and the stock of ${UNIT.sku} is 1 again.`, `Выдача отозвана, остаток ${UNIT.sku} снова равен 1.`, `Izsniegums ir atsaukts, un ${UNIT.sku} atlikums atkal ir 1.`)],
            [x('Audit entry', 'Запись аудита', 'Audita ieraksts'), [t.code('issue.revoked'), x('with who, when and the request it answers', 'кто, когда и на какой запрос', 'kas, kad un uz kuru pieprasījumu')]],
            [x('History', 'История', 'Vēsture'), x('The issue and its receipt stay. A revocation is a new linked operation and erases nothing.', 'Выдача и её квитанция остаются. Отзыв — новая связанная операция, он ничего не стирает.', 'Izsniegums un tā kvīts paliek. Atsaukums ir jauna saistīta operācija un neko neizdzēš.')],
          ],
        },
      ],
      acts: { manifest: { text: t.draft, kind: 'primary' } },
    }),
  };
  return states[state]?.();
};

const manifest: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const frame = t.admin;
  const crumb = S.name;
  const top = [t.path(4)];
  const now = S.manifest;
  const next = now + 1;
  const back = t.back(x('Back to versions', 'К списку версий', 'Atpakaļ pie versijām'));
  const drafted = t.at(29, '11:36');
  // The authors are read from the members, apart from the versions: the part that can fail to load.
  const who = (name: string, time: string): Cell => ({ text: name, note: time, part: true });
  const replaced: Cell = { text: x('Replaced', 'Заменена', 'Aizstāta'), tone: 'over' };
  const inForce = { text: x('In force', 'Действует', 'Spēkā'), tone: 'lit' } satisfies Cell;
  // The versions as the base state shows them: the draft and the version in force open.
  const listed = (to: { open?: string; draft?: string } = {}): AppSpec => ({
    title: x('Manifest versions', 'Версии манифеста', 'Manifesta versijas'),
    crumb,
    frame,
    lead: x(
      `Version ${now} is in force in Test. A published version is never edited: a change of meaning becomes a new version.`,
      `В среде «Тест» действует версия ${now}. Опубликованную версию не правят: изменение смысла становится новой версией.`,
      `Vidē «Tests» spēkā ir ${now}. versija. Publicētu versiju nelabo: nozīmes maiņa kļūst par jaunu versiju.`,
    ),
    blocks: [
      ...top,
      {
        kind: 'table',
        caption: x(`Manifest of ${S.name}: ${now} versions and 1 draft`, `Манифест ${S.name}: ${now} версии и 1 черновик`, `${S.name} manifests: ${now} versijas un 1 melnraksts`),
        head: [x('Version', 'Версия', 'Versija'), x('Author and time', 'Автор и время', 'Autors un laiks'), x('State', 'Состояние', 'Stāvoklis'), x('What changed', 'Что изменилось', 'Kas mainījās')],
        rows: [
          { cells: [{ text: x('Draft', 'Черновик', 'Melnraksts'), href: to.draft }, who(STAFF.developer, drafted), { text: x('Not published', 'Не опубликован', 'Nav publicēts'), tone: 'open' }, x('An optional fact, and one answer mapped', 'Необязательный факт и один сопоставленный ответ', 'Neobligāts fakts un viena sasaistīta atbilde')] },
          { cells: [{ text: t.version(now), href: to.open }, who(STAFF.admin, d.yesterday), inForce, x('The serial number became a required fact', 'Серийный номер стал обязательным фактом', 'Sērijas numurs kļuva par obligātu faktu')] },
          { cells: [t.version(3), who(STAFF.developer, t.day(21)), replaced, x('Revoking an issue declared as the compensation', 'Отзыв выдачи объявлен компенсацией', 'Izsnieguma atsaukšana deklarēta kā kompensācija')] },
          { cells: [t.version(2), who(STAFF.developer, t.day(17)), replaced, x('The issue of equipment mapped', 'Сопоставлена выдача оборудования', 'Sasaistīta aprīkojuma izsniegšana')] },
          { cells: [t.version(1), who(STAFF.developer, t.day(14)), replaced, x('The first import, read only', 'Первый импорт, только чтение', 'Pirmais imports, tikai lasīšana')] },
        ],
      },
    ],
  });
  // The versions right after a new one came into force: it stands first, and the version before it is replaced. draft: the draft that is kept beside a rollback.
  const after = (title: string, text: string, what: string, author: string, draft?: Row): AppSpec => {
    const list = listed();
    const [path, table] = list.blocks as [Block, Extract<Block, { kind: 'table' }>];
    const [, current, ...older] = table.rows;
    return {
      ...list,
      lead: x(`Version ${next} is in force in Test. A published version is never edited: a change of meaning becomes a new version.`, `В тестовой среде действует версия ${next}. Опубликованную версию не правят: изменение смысла становится новой версией.`, `Testa vidē spēkā ir ${next}. versija. Publicētu versiju nelabo: jēgas maiņa kļūst par jaunu versiju.`),
      top: [{ kind: 'notice', title, text }],
      blocks: [
        path,
        {
          ...table,
          caption: draft ? x(`Manifest of ${S.name}: ${next} versions and 1 draft`, `Манифест ${S.name}: версий — ${next}, черновик — 1`, `${S.name} manifests: ${next} versijas un 1 melnraksts`) : x(`Manifest of ${S.name}: ${next} versions`, `Манифест ${S.name}: версий — ${next}`, `${S.name} manifests: ${next} versijas`),
          rows: [...(draft ? [draft] : []), { cells: [t.version(next), who(author, d.now), inForce, what] }, { cells: [current.cells[0], current.cells[1], replaced, current.cells[3]] }, ...older],
        },
      ],
      acts: { actions: x('Open the actions', 'Открыть действия', 'Atvērt darbības'), write: { text: x('Write settings', 'Настройки записи', 'Rakstīšanas iestatījumi'), kind: 'quiet' } },
    };
  };

  // A publication or a rollback of the manifest that got no answer.
  const unanswered = (request: string): AppSpec =>
    silent(locale, w, {
      object: x(`Manifest of ${S.name}`, `Манифест ${S.name}`, `${S.name} manifests`),
      frame,
      request,
      by: STAFF.admin,
      known: [inForce.text, t.version(now)],
      back: x(`If it arrived, it is taken back and version ${now} is in force.`, `Если запрос дошёл, он отменяется и действует версия ${now}.`, `Ja tas ir saņemts, tas tiek atcelts un spēkā ir ${now}. versija.`),
    });

  const states: Record<string, () => AppSpec> = {
    versions: () => ({
      ...listed({ open: w.to('open'), draft: w.to('draft') }),
      acts: { compare: x('Compare with the draft', 'Сравнить с черновиком', 'Salīdzināt ar melnrakstu'), write: { text: x('Write settings', 'Настройки записи', 'Rakstīšanas iestatījumi'), kind: 'plain' } },
    }),
    version: () => ({
      title: x(`Manifest version ${now}`, `Манифест, версия ${now}`, `Manifesta ${now}. versija`),
      crumb,
      frame,
      lead: x(
        `In force in Test. Published by ${STAFF.admin} on ${d.yesterday}.`,
        `Действует в среде «Тест». Опубликовала ${STAFF.admin}, ${d.yesterday}.`,
        `Spēkā vidē «Tests». Publicēja ${STAFF.admin}, ${d.yesterday}.`,
      ),
      top,
      blocks: [
        {
          kind: 'table',
          caption: x(`Operations of version ${now} and their guarantees`, `Операции версии ${now} и их гарантии`, `${now}. versijas operācijas un to garantijas`),
          head: [t.operation, x('Role in the contract', 'Роль в контракте', 'Loma līgumā'), t.action, t.profile],
          rows: [
            { cells: [t.code(API.resolve), t.code('resolve'), x('For both actions', 'Для обоих действий', 'Abām darbībām'), t.code('observe')] },
            { cells: [t.code(API.execute), t.code('execute'), t.code(S.action), t.code('remote')] },
            { cells: [t.code(API.readback), t.code('readback'), x('For both actions', 'Для обоих действий', 'Abām darbībām'), t.code('observe')] },
            { cells: [t.code(API.lookup), t.code('lookup'), x('For both actions', 'Для обоих действий', 'Abām darbībām'), t.code('observe')] },
            { cells: [t.code(API.revoke), t.code('compensate'), t.code('revoke_issue'), t.code('remote')] },
          ],
        },
        { kind: 'head', text: x('Mapping', 'Сопоставление', 'Sasaiste') },
        {
          kind: 'facts',
          rows: [
            [x('Required facts', 'Обязательные факты', 'Obligātie fakti'), t.code(FACTS)],
            [x('Errors', 'Ошибки', 'Kļūdas'), x('5 answers mapped; every other gives Outcome unknown', 'Сопоставлено 5 ответов; любой другой даёт «Исход неизвестен»', 'Sasaistītas 5 atbildes; jebkura cita dod «Iznākums nav zināms»')],
            [x('Correlation key', 'Ключ корреляции', 'Korelācijas atslēga'), t.code('request_id')],
            [x('Post-commit event', 'Событие после фиксации', 'Notikums pēc fiksācijas'), t.code('issue.created')],
            [t.secret, [t.code(SECRET), t.never]],
            [x('Consent', 'Согласие', 'Piekrišana'), t.each],
            [t.write, [t.on, x(`enabled by ${STAFF.owner}, ${t.at(22, '16:05')}`, `включил ${STAFF.owner}, ${t.at(22, '16:05')}`, `ieslēdza ${STAFF.owner}, ${t.at(22, '16:05')}`)]],
          ],
        },
      ],
      acts: { back },
    }),
    draft: () => ({
      title: x(`Draft of version ${next}`, `Черновик версии ${next}`, `${next}. versijas melnraksts`),
      crumb,
      frame,
      lead: x(
        `Not published. Version ${now} stays in force until you publish this draft.`,
        `Не опубликован. Версия ${now} действует, пока вы не опубликуете этот черновик.`,
        `Nav publicēts. ${now}. versija ir spēkā, līdz publicējat šo melnrakstu.`,
      ),
      marks: [
        [x('Published', 'Публикация', 'Publicēšana'), { text: x('Not published', 'Не опубликован', 'Nav publicēts'), tone: 'open' }],
        [t.tests, { text: x('12 of 12 passed on this draft', 'На этом черновике пройдено 12 из 12', 'Ar šo melnrakstu izturēti 12 no 12'), tone: 'held' }],
      ],
      top,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Author', 'Автор', 'Autors'), [STAFF.developer, drafted]],
            [x('Started from', 'Начат с', 'Sākts no'), t.version(now)],
            [x('Change 1', 'Изменение 1', '1. izmaiņa'), x('A new optional fact, cost_centre', 'Новый необязательный факт cost_centre', 'Jauns neobligāts fakts cost_centre')],
            [x('Change 2', 'Изменение 2', '2. izmaiņa'), x('The answer 422 unit_reserved now means Not accepted, and the request is sent again with the same key. Before, it meant Outcome unknown.', 'Ответ 422 unit_reserved теперь означает «Не принято», и запрос отправляется снова с тем же ключом. Раньше он означал «Исход неизвестен».', 'Atbilde 422 unit_reserved tagad nozīmē „Nav pieņemts”, un pieprasījumu sūta vēlreiz ar to pašu atslēgu. Agrāk tā nozīmēja „Iznākums nav zināms”.')],
            [x('After another change', 'После нового изменения', 'Pēc jaunas izmaiņas'), x('The tests must pass again before publishing.', 'Перед публикацией тесты нужно пройти заново.', 'Pirms publicēšanas testi jāiztur vēlreiz.')],
            [t.write, x('Not changed by publishing: it stays on for the same two actions.', 'Публикация её не меняет: она остаётся включённой для тех же двух действий.', 'Publicēšana to nemaina: tā paliek ieslēgta tām pašām divām darbībām.')],
          ],
        },
      ],
      acts: {
        test: { text: x('Run the tests again', 'Запустить тесты снова', 'Palaist testus vēlreiz'), kind: 'plain' },
        publish: { text: x(`Publish as version ${next}`, `Опубликовать версию ${next}`, `Publicēt ${next}. versiju`), kind: 'primary' },
      },
    }),
    'publish-confirm': () => ({
      ...states.draft(),
      dialog: {
        title: x(`Publish version ${next}?`, `Опубликовать версию ${next}?`, `Publicēt ${next}. versiju?`),
        text: x(
          `A change of meaning always needs a new version. Version ${now} is not edited and stays in the history with its author.`,
          `Изменение смысла всегда требует новой версии. Версия ${now} не правится и остаётся в истории вместе со своим автором.`,
          `Nozīmes maiņai vienmēr vajag jaunu versiju. ${now}. versija netiek labota un paliek vēsturē kopā ar savu autoru.`,
        ),
        ends: [
          [t.version(next), x('In force in Test at once', 'Сразу действует в среде «Тест»', 'Uzreiz spēkā vidē «Tests»')],
          [t.version(now), x('Replaced, still readable', 'Заменена, остаётся доступной для чтения', 'Aizstāta, paliek lasāma')],
          [x('Operations already accepted', 'Уже принятые операции', 'Jau pieņemtās operācijas'), x(`Finish under version ${now}`, `Завершаются по версии ${now}`, `Tiek pabeigtas pēc ${now}. versijas`)],
          [x('New operations', 'Новые операции', 'Jaunās operācijas'), x(`Use version ${next}`, `Идут по версии ${next}`, `Izmanto ${next}. versiju`)],
          [t.write, x('Unchanged', 'Без изменений', 'Nemainās')],
          [t.live, x('Not touched', 'Не затрагивается', 'Netiek skarta')],
        ],
      },
      acts: {
        publish: { text: x(`Publish version ${next}`, `Опубликовать версию ${next}`, `Publicēt ${next}. versiju`), kind: 'ink', says: x(`Version ${next} is in force in Test at once. Operations already accepted finish under version ${now}.`, `Версия ${next} сразу действует в тестовой среде. Уже принятые операции завершаются по версии ${now}.`, `${next}. versija uzreiz ir spēkā testa vidē. Jau pieņemtās operācijas tiek pabeigtas ar ${now}. versiju.`) },
        keep: { text: x('Keep the draft', 'Оставить черновиком', 'Atstāt melnrakstu'), says: x(`Nothing is published. Version ${now} stays in force and the draft is kept.`, `Ничего не публикуется. Версия ${now} продолжает действовать, черновик сохраняется.`, `Nekas netiek publicēts. ${now}. versija paliek spēkā, un melnraksts saglabājas.`), focus: true },
      },
      events: t.silence,
    }),
    'publish-not-sent': () => unanswered(x(`Publish version ${next}`, `Опубликовать версию ${next}`, `Publicēt ${next}. versiju`)),
    'publish-withdrawn': () => takenBack(locale, states.draft()),
    published: () =>
      after(
        x(`Version ${next} is published`, `Версия ${next} опубликована`, `${next}. versija ir publicēta`),
        x(`Published by ${STAFF.admin} on ${d.now}. Write stays on for the same two actions.`, `Публикация: ${STAFF.admin}, ${d.now}. Запись остаётся включённой для тех же двух действий.`, `Publicēja ${STAFF.admin}, ${d.now}. Rakstīšana paliek ieslēgta tām pašām divām darbībām.`),
        x('An optional fact, and one answer mapped', 'Необязательный факт и один сопоставленный ответ', 'Neobligāts fakts un viena sasaistīta atbilde'),
        STAFF.admin,
      ),
    compare: () => ({
      title: x(`Version ${now} and the draft`, `Версия ${now} и черновик`, `${now}. versija un melnraksts`),
      crumb,
      frame,
      lead: x('Two rows differ. Everything else is the same on both sides.', 'Различаются две строки. Всё остальное одинаково с обеих сторон.', 'Atšķiras divas rindas. Viss pārējais abās pusēs ir vienāds.'),
      top,
      blocks: [
        {
          kind: 'compare',
          caption: x(`Manifest of ${S.name}: version ${now} and the draft`, `Манифест ${S.name}: версия ${now} и черновик`, `${S.name} manifests: ${now}. versija un melnraksts`),
          cols: [x(`Version ${now}, in force`, `Версия ${now}, действует`, `${now}. versija, spēkā`), x('Draft', 'Черновик', 'Melnraksts')],
          same: x('Both', 'Обе', 'Abas'),
          rows: [
            { term: t.action, both: t.code(`${S.action}: ${API.execute}`) },
            { term: x('Required facts', 'Обязательные факты', 'Obligātie fakti'), both: t.code(FACTS) },
            { term: x('Optional facts', 'Необязательные факты', 'Neobligātie fakti'), a: x('None', 'Нет', 'Nav'), b: t.code('cost_centre'), changed: true, missing: 'a', why: x(`Added by ${STAFF.developer}`, `Добавил ${STAFF.developer}`, `Pievienoja ${STAFF.developer}`) },
            {
              term: x('Answer 422 unit_reserved', 'Ответ 422 unit_reserved', 'Atbilde 422 unit_reserved'),
              a: t.unknown,
              b: { text: x('Not accepted', 'Не принято', 'Nav pieņemts'), tone: 'over' },
              changed: true,
              why: x('A change of meaning: the request is now sent again with the same key', 'Изменение смысла: запрос теперь отправляется снова с тем же ключом', 'Jēgas maiņa: pieprasījumu tagad sūta vēlreiz ar to pašu atslēgu'),
            },
            { term: x('Correlation key', 'Ключ корреляции', 'Korelācijas atslēga'), both: t.code('request_id') },
            { term: x('Consent', 'Согласие', 'Piekrišana'), both: t.each },
            { term: t.secret, both: t.code(SECRET) },
          ],
        },
      ],
      acts: { back },
    }),
    'blocked-mapping': () => ({
      title: x('New writes are blocked', 'Новые записи заблокированы', 'Jauna rakstīšana ir bloķēta'),
      crumb,
      frame,
      actsAt: 'head',
      lead: x(
        `${S.name} changed its API, and version ${now} can no longer read a required fact. PactLatch stopped sending new issues instead of guessing.`,
        `${S.name} изменил свой API, и версия ${now} больше не может прочитать обязательный факт. PactLatch перестал отправлять новые выдачи, вместо того чтобы угадывать.`,
        `${S.name} mainīja savu API, un ${now}. versija vairs nevar nolasīt obligātu faktu. PactLatch pārstāja sūtīt jaunus izsniegumus, nevis minēja.`,
      ),
      top: [
        ...top,
        {
          kind: 'notice',
          alert: true,
          title: x('Map the missing field, or roll back', 'Сопоставьте поле или откатите манифест', 'Sasaistiet lauku vai atritiniet manifestu'),
          text: x('Either one publishes a new version. Until then no new issue is sent.', 'И то и другое публикует новую версию. До этого новые выдачи не отправляются.', 'Abos gadījumos tiek publicēta jauna versija. Līdz tam jauni izsniegumi netiek sūtīti.'),
        },
      ],
      blocks: [
        {
          kind: 'parts',
          items: [
            { title: x('New issues', 'Новые выдачи', 'Jauni izsniegumi'), status: { text: x('Blocked', 'Заблокированы', 'Bloķēti'), tone: 'alert' }, note: x('Refused before sending, with this reason. Nothing reaches the source.', 'Отклоняются до отправки, с этой причиной. До источника ничего не доходит.', 'Tiek noraidīti pirms nosūtīšanas, ar šo iemeslu. Avotu nekas nesasniedz.') },
            { title: x('Earlier issues and their receipts', 'Прежние выдачи и их квитанции', 'Agrākie izsniegumi un to kvītis'), status: { text: x('Readable', 'Доступны для чтения', 'Lasāmi'), tone: 'held' } },
            { title: x('Revoking an issue', 'Отзыв выдачи', 'Izsnieguma atsaukšana'), status: { text: x('Works', 'Работает', 'Darbojas'), tone: 'held' }, note: x('It does not need the missing field.', 'Отсутствующее поле ему не нужно.', 'Trūkstošais lauks tai nav vajadzīgs.') },
            { title: x('The history of versions', 'История версий', 'Versiju vēsture'), status: { text: x('Readable', 'Доступна для чтения', 'Lasāma'), tone: 'held' } },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('What changed at the source', 'Что изменилось у источника', 'Kas mainījās pie avota'), [x('API 2.5 no longer returns', 'API 2.5 больше не возвращает', 'API 2.5 vairs neatgriež'), t.code('unit.serial')]],
            [x('Required fact without a field', 'Обязательный факт без поля', 'Obligāts fakts bez lauka'), t.code('serial')],
            [x('Noticed', 'Замечено', 'Pamanīts'), [t.at(29, '13:05'), x('by the contract tests that run after an update of the source', 'контрактными тестами, которые идут после обновления источника', 'to pamanīja līguma testi, kas darbojas pēc avota atjauninājuma')]],
            [t.version(3), x('Does not need the serial number, so its content would restore the writes.', 'Не требует серийного номера, поэтому её содержимое вернуло бы запись.', 'Tai sērijas numurs nav vajadzīgs, tāpēc tās saturs atjaunotu rakstīšanu.')],
          ],
        },
      ],
      acts: { fix: { text: x('Map the missing field', 'Сопоставить поле', 'Sasaistīt lauku'), kind: 'primary' }, rollback: { text: x('Roll back to version 3', 'Откатить к версии 3', 'Atritināt uz 3. versiju'), kind: 'plain' } },
    }),
    rollback: () => ({
      ...states['blocked-mapping'](),
      dialog: {
        title: x(`Publish version ${next} with the content of version 3?`, `Опубликовать версию ${next} с содержимым версии 3?`, `Publicēt ${next}. versiju ar 3. versijas saturu?`),
        text: x(
          'A published version is never edited. To undo this you publish one more version.',
          'Опубликованную версию не правят. Чтобы это отменить, придётся опубликовать ещё одну версию.',
          'Publicētu versiju nelabo. Lai to atceltu, būs jāpublicē vēl viena versija.',
        ),
        ends: [
          [t.version(now), x('Replaced at once for every new check in Test', 'Сразу заменяется для каждой новой проверки в среде «Тест»', 'Uzreiz tiek aizstāta katrai jaunai pārbaudei vidē «Tests»')],
          [x('Serial number', 'Серийный номер', 'Sērijas numurs'), x('No longer a required fact', 'Перестаёт быть обязательным фактом', 'Vairs nav obligāts fakts')],
          [x('Operations waiting for admission', 'Операции, ждущие допуска', 'Operācijas, kas gaida pielaidi'), x(`Checked under version ${next}`, `Проверяются по версии ${next}`, `Tiek pārbaudītas pēc ${next}. versijas`)],
          [x('Commands already sent', 'Уже отправленные команды', 'Jau nosūtītās komandas'), x('Not sent again', 'Повторно не отправляются', 'Atkārtoti netiek sūtītas')],
          [t.write, x('Stays on for the same two actions', 'Остаётся включённой для тех же двух действий', 'Paliek ieslēgta tām pašām divām darbībām')],
          [t.tests, x(`Run again on version ${next} before the first new issue`, `Проходят снова на версии ${next} до первой новой выдачи`, `Tiek izpildīti vēlreiz uz ${next}. versijas pirms pirmā jaunā izsnieguma`)],
          [x('Your draft', 'Ваш черновик', 'Jūsu melnraksts'), x(`Kept. It becomes the draft of version ${next + 1}.`, `Сохраняется. Он становится черновиком версии ${next + 1}.`, `Paliek. Tas kļūst par ${next + 1}. versijas melnrakstu.`)],
          [x('Right needed', 'Нужное право', 'Vajadzīgās tiesības'), x('services.manage: you have it as an administrator', 'services.manage: оно у вас есть как у администратора', 'services.manage: jums tās ir kā administratoram')],
        ],
      },
      acts: {
        confirm: { text: x(`Publish as version ${next}`, `Опубликовать версию ${next}`, `Publicēt ${next}. versiju`), kind: 'ink', says: x(`Version ${next} replaces version ${now} for every new check in Test. Commands already sent are not sent again.`, `Версия ${next} заменяет версию ${now} для каждой новой проверки в тестовой среде. Уже отправленные команды повторно не отправляются.`, `${next}. versija aizstāj ${now}. versiju katrai jaunai pārbaudei testa vidē. Jau nosūtītās komandas netiek sūtītas vēlreiz.`) },
        keep: { text: x(`Keep version ${now}`, `Оставить версию ${now}`, `Paturēt ${now}. versiju`), says: x(`Nothing is published. Version ${now} stays in force.`, `Ничего не публикуется. Версия ${now} продолжает действовать.`, `Nekas netiek publicēts. ${now}. versija paliek spēkā.`), focus: true },
      },
      events: t.silence,
    }),
    'rollback-not-sent': () => unanswered(x('Roll back to the content of version 3', 'Откат к содержанию версии 3', 'Atritināšana uz 3. versijas saturu')),
    'rollback-withdrawn': () => takenBack(locale, states['blocked-mapping']()),
    'rolled-back': () => {
      const list = after(
        x(`Version ${next} is published`, `Версия ${next} опубликована`, `${next}. versija ir publicēta`),
        x('It has the content of version 3. The contract tests run on it once more, and new issues are sent again after they pass.', 'В ней содержание версии 3. Контрактные тесты проходят на ней ещё раз, и после этого новые выдачи снова отправляются.', 'Tajā ir 3. versijas saturs. Līguma testi uz tās tiek izpildīti vēlreiz, un pēc tam jauni izsniegumi atkal tiek sūtīti.'),
        x('Rollback: the content of version 3 again', 'Откат: снова содержание версии 3', 'Atritināšana: atkal 3. versijas saturs'),
        STAFF.admin,
        { cells: [x(`Draft of version ${next + 1}`, `Черновик версии ${next + 1}`, `${next + 1}. versijas melnraksts`), who(STAFF.developer, drafted), { text: x('Not published', 'Не опубликован', 'Nav publicēts'), tone: 'open' }, x('An optional fact, and one answer mapped', 'Необязательный факт и один сопоставленный ответ', 'Neobligāts fakts un viena sasaistīta atbilde')] },
      );
      return { ...list, acts: { tests: { text: x('Run the contract tests', 'Запустить контрактные тесты', 'Palaist līguma testus'), kind: 'primary' }, ...list.acts } };
    },
    empty: () => ({
      title: x('Manifest versions', 'Версии манифеста', 'Manifesta versijas'),
      crumb,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('No manifest yet', 'Манифеста пока нет', 'Manifesta vēl nav'),
          text: x(
            `A manifest says which operations of ${S.name} PactLatch may call, and how each field and each error is read. The first one appears when you map an operation and save it.`,
            `Манифест говорит, какие операции ${S.name} может вызывать PactLatch и как читается каждое поле и каждая ошибка. Первый появится, когда вы сопоставите операцию и сохраните её.`,
            `Manifests nosaka, kuras ${S.name} operācijas PactLatch drīkst izsaukt un kā tiek lasīts katrs lauks un katra kļūda. Pirmais parādīsies, kad sasaistīsiet operāciju un to saglabāsiet.`,
          ),
          links: [w.link('create', x('Map an operation', 'Сопоставить операцию', 'Sasaistīt operāciju'), 'primary')],
        },
      ],
    }),
    // The person refused holds no role in the console, so no version listed on this screen is theirs. The page still does not say whether the manifest exists.
    forbidden: () => {
      const no = shared(locale);
      return {
        title: no.forbidden.title,
        lead: no.forbidden.lead,
        frame: { ...frame, user: STAFF.employee },
        blocks: [{ kind: 'facts', rows: [[no.forbidden.ask, no.forbidden.who.org], [no.forbidden.address, { text: w.route.replace(/\{[^}]+\}/g, '…'), code: true }]] }],
        acts: { back: { text: no.acts.back, kind: 'quiet' } },
      };
    },
  };
  if (state === 'stale' || state === 'offline') return held(locale, w, state, { ...listed(), acts: { compare: x('Compare with the draft', 'Сравнить с черновиком', 'Salīdzināt ar melnrakstu') } }, SAID['D05-MANIFEST']);
  return states[state]?.();
};

const write: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const frame = t.owner;
  const crumb = S.name;
  const top = [t.path(5)];
  const right = t.code('services.enable_write');
  const two = [t.code(S.action), t.code('revoke_issue')];
  const enabledAt = t.at(22, '16:05');
  const asked = x(
    'This needs the right services.enable_write, which only the owner has. It is recorded with your name.',
    'Для этого нужно право services.enable_write, которое есть только у владельца. Действие записывается с вашим именем.',
    'Tam vajadzīga tiesība services.enable_write, kas ir tikai īpašniekam. Darbība tiek ierakstīta ar jūsu vārdu.',
  );
  // Write as it stands once it is on; the question to disable it is asked over the same page.
  const enabled = (): AppSpec => ({
    title: x('Write is enabled', 'Запись включена', 'Rakstīšana ir ieslēgta'),
    crumb,
    frame,
    lead: x(
      `${S.name} can carry out approved issues in Test. Each issue still needs its own approval.`,
      `${S.name} может выполнять одобренные выдачи в среде «Тест». Каждой выдаче по-прежнему нужно своё одобрение.`,
      `${S.name} var izpildīt apstiprinātus izsniegumus vidē «Tests». Katram izsniegumam joprojām vajag savu apstiprinājumu.`,
    ),
    marks: [
      [t.write, { text: x('On', 'Включена', 'Ieslēgta'), tone: 'lit' }],
      [t.tests, t.passed],
    ],
    top,
    blocks: [
      {
        kind: 'facts',
        rows: [
          [x('Enabled by', 'Включил', 'Ieslēdza'), [STAFF.owner, x('owner of the organization', 'владелец организации', 'organizācijas īpašnieks')]],
          [x('When', 'Когда', 'Kad'), enabledAt],
          [x('Operations', 'Операции', 'Operācijas'), two],
          [t.environment, x('Test. Live is enabled separately.', '«Тест». Рабочая среда включается отдельно.', '«Tests». Darba vidi ieslēdz atsevišķi.')],
          [x('Recorded', 'Записано', 'Ierakstīts'), x('In the audit log, with the manifest version', 'В журнале аудита, вместе с версией манифеста', 'Audita žurnālā kopā ar manifesta versiju')],
        ],
      },
    ],
  });
  const states: Record<string, () => AppSpec> = {
    'locked-tests': () => ({
      title: x('Write is locked', 'Запись заблокирована', 'Rakstīšana ir bloķēta'),
      crumb,
      frame,
      lead: x(
        'Step 6 of 6: write. It can be enabled only after the contract tests pass on the published manifest.',
        'Шаг 6 из 6: запись. Её можно включить лишь после того, как на опубликованном манифесте пройдут контрактные тесты.',
        '6. solis no 6: rakstīšana. To var ieslēgt tikai pēc tam, kad ar publicēto manifestu ir izturēti līguma testi.',
      ),
      marks: [
        [t.write, t.off],
        [t.tests, { text: x('Not passed yet', 'Ещё не пройдены', 'Vēl nav izturēti'), tone: 'open' }],
      ],
      blocks: [
        ...top,
        {
          kind: 'facts',
          rows: [
            [x('Last run', 'Последний запуск', 'Pēdējais palaidums'), [x('Stopped at step 7 of 12, the error mapping', 'Остановился на шаге 7 из 12, сопоставление ошибок', 'Apstājās 7. solī no 12, kļūdu sasaistē'), t.at(22, '15:20')]],
            [x('Works now', 'Работает сейчас', 'Tagad darbojas'), x('Reading facts, checking results, health', 'Чтение фактов, проверка результатов, готовность', 'Faktu lasīšana, rezultātu pārbaude, gatavība')],
            [x('Off', 'Выключено', 'Izslēgts'), [...two, x('No command is sent.', 'Команды не отправляются.', 'Komandas netiek sūtītas.')]],
            [x('Who enables write', 'Кто включает запись', 'Kas ieslēdz rakstīšanu'), [x('Only you, as the owner', 'Только вы как владелец', 'Tikai jūs kā īpašnieks'), right]],
          ],
        },
      ],
      acts: { tests: { text: x('Open the contract tests', 'К контрактным тестам', 'Atvērt līguma testus'), kind: 'primary' } },
    }),
    ready: () => ({
      title: x(`Enable write for ${S.name}`, `Включение записи: ${S.name}`, `Rakstīšanas ieslēgšana: ${S.name}`),
      crumb,
      frame,
      lead: x(
        'The contract tests passed on the published manifest. Two operations are ready to write.',
        'Контрактные тесты на опубликованном манифесте пройдены. К записи готовы две операции.',
        'Līguma testi ar publicēto manifestu ir izturēti. Rakstīšanai ir gatavas divas operācijas.',
      ),
      marks: [
        [t.write, t.off],
        [t.tests, t.passed],
      ],
      top,
      blocks: [
        {
          kind: 'table',
          caption: x('Operations that will write', 'Операции, которые будут записывать', 'Operācijas, kas rakstīs'),
          head: [t.operation, t.action, t.tests],
          rows: [
            { cells: [t.code(API.execute), t.code(S.action), t.passed] },
            { cells: [t.code(API.revoke), t.code('revoke_issue'), t.passed] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Last run', 'Последний запуск', 'Pēdējais palaidums'), [x('12 of 12 passed', 'Пройдено 12 из 12', 'Izturēti 12 no 12'), t.at(22, '15:48')]],
            [t.retry, [t.code('Idempotency-Key'), x('On both operations', 'У обеих операций', 'Abām operācijām')]],
            [x('Outcome lookup', 'Установление исхода', 'Iznākuma noskaidrošana'), [t.code(API.lookup), x('For both operations', 'Для обеих операций', 'Abām operācijām')]],
          ],
        },
      ],
      acts: { enable: x('Enable write', 'Включить запись', 'Ieslēgt rakstīšanu') },
    }),
    confirm: () => ({
      ...states.ready(),
      dialog: {
        title: x('Enable write for two operations?', 'Включить запись для двух операций?', 'Ieslēgt rakstīšanu divām operācijām?'),
        text: asked,
        ends: [
          [S.action, x('Agents can issue equipment in Test, after each approval', 'Агенты смогут выдавать оборудование в среде «Тест» после каждого одобрения', 'Aģenti varēs izsniegt aprīkojumu vidē «Tests» pēc katra apstiprinājuma')],
          ['revoke_issue', x('An issue can be revoked through the same contract', 'Выдачу можно будет отозвать через тот же контракт', 'Izsniegumu varēs atsaukt ar to pašu līgumu')],
          [x('Approval', 'Одобрение', 'Apstiprināšana'), x('Still needed for each issue: this approves nothing', 'По-прежнему нужно каждой выдаче: это действие ничего не согласует', 'Joprojām vajadzīga katram izsniegumam: šī darbība neko neapstiprina')],
          [x('Reading and readback', 'Чтение и проверка чтением', 'Lasīšana un nolasīšana'), x('Unchanged', 'Без изменений', 'Nemainās')],
          [t.live, x('Not touched: production is enabled separately', 'Не затрагивается: рабочая среда включается отдельно', 'Netiek skarta: darba vidi ieslēdz atsevišķi')],
          [x('To undo', 'Чтобы отменить', 'Lai atceltu'), x('Disable write on this page: new commands stop', 'Выключите запись на этой странице: новые команды прекратятся', 'Izslēdziet rakstīšanu šajā lapā: jaunas komandas apstāsies')],
        ],
      },
      acts: {
        enable: { text: x('Enable write', 'Включить запись', 'Ieslēgt rakstīšanu'), kind: 'ink', says: x(`Agents can issue equipment in Test, each time after an approval. Production is not touched.`, `Агенты смогут выдавать оборудование в тестовой среде, каждый раз после одобрения. Рабочая среда не затрагивается.`, `Aģenti varēs izsniegt aprīkojumu testa vidē, katru reizi pēc apstiprinājuma. Darba vide netiek skarta.`) },
        keep: { text: x('Keep it read only', 'Оставить только чтение', 'Atstāt tikai lasīšanu'), says: x(`Nothing changes. The service stays read only.`, `Ничего не меняется. Сервис остаётся только для чтения.`, `Nekas nemainās. Pakalpojums paliek tikai lasāms.`), focus: true },
      },
      events: t.silence,
    }),
    'enable-not-sent': () =>
      silent(locale, w, {
        object: x(`Write for ${S.name}`, `Запись для ${S.name}`, `${S.name} rakstīšana`),
        frame,
        request: x('Enable write', 'Включить запись', 'Ieslēgt rakstīšanu'),
        by: STAFF.owner,
        known: [t.write, x('Off, read only', 'Выключена, только чтение', 'Izslēgta, tikai lasīšana')],
        back: x('If it arrived, write is switched off again.', 'Если запрос дошёл, запись снова выключается.', 'Ja tas ir saņemts, rakstīšana atkal tiek izslēgta.'),
      }),
    'enable-withdrawn': () => takenBack(locale, states.ready()),
    enabled: () => ({ ...enabled(), acts: { disable: { text: x('Disable write', 'Выключить запись', 'Izslēgt rakstīšanu'), kind: 'plain' } } }),
    'disable-confirm': () => ({
      ...enabled(),
      dialog: {
        title: x(`Disable write for ${S.name}?`, `Выключить запись для ${S.name}?`, `Izslēgt rakstīšanu: ${S.name}?`),
        text: asked,
        ends: [
          [x('New commands', 'Новые команды', 'Jaunas komandas'), x('Stop at once: none is sent to the service', 'Прекращаются сразу: в сервис не уходит ни одна', 'Apstājas uzreiz: pakalpojumam netiek sūtīta neviena')],
          [x('Commands already sent', 'Уже отправленные команды', 'Jau nosūtītās komandas'), x('Their outcome is read back as before', 'Их исход читается у источника, как и раньше', 'To iznākumu nolasa pie avota tāpat kā līdz šim')],
          [x('Readback', 'Независимое чтение', 'Neatkarīgā nolasīšana'), x('Continues', 'Продолжается', 'Turpinās')],
          [x('Delivery of receipts', 'Доставка квитанций', 'Kvīšu piegāde'), x('Continues', 'Продолжается', 'Turpinās')],
          ['revoke_issue', x('Stops too: revoking an issue is a write', 'Тоже прекращается: отзыв выдачи — это запись', 'Arī apstājas: izsnieguma atsaukšana ir rakstīšana')],
          [x('To enable again', 'Чтобы включить снова', 'Lai ieslēgtu atkal'), x('The owner, after the contract tests pass', 'Владелец, после пройденных контрактных тестов', 'Īpašnieks, pēc izturētiem līguma testiem')],
        ],
      },
      acts: {
        disable: { text: x('Disable write', 'Выключить запись', 'Izslēgt rakstīšanu'), kind: 'ink', says: x(`New commands stop at once. Commands already sent are read back as before, and receipts are still delivered.`, `Новые команды сразу останавливаются. Исход уже отправленных читается, как и раньше, квитанции по-прежнему доставляются.`, `Jaunas komandas apstājas uzreiz. Jau nosūtīto iznākums tiek nolasīts kā līdz šim, un kvītis joprojām tiek piegādātas.`) },
        keep: { text: x('Keep write on', 'Оставить включённой', 'Atstāt ieslēgtu'), says: x(`Nothing changes. Write stays on.`, `Ничего не меняется. Запись остаётся включённой.`, `Nekas nemainās. Rakstīšana paliek ieslēgta.`), focus: true },
      },
      events: t.silence,
    }),
    'disable-not-sent': () =>
      silent(locale, w, {
        object: x(`Write for ${S.name}`, `Запись для ${S.name}`, `${S.name} rakstīšana`),
        frame,
        request: x('Disable write', 'Выключить запись', 'Izslēgt rakstīšanu'),
        by: STAFF.owner,
        known: [t.write, x('On', 'Включена', 'Ieslēgta')],
        back: x('If it arrived, write is on again. Commands refused in between are not repeated.', 'Если запрос дошёл, запись снова включается. Отклонённые за это время команды не повторяются.', 'Ja tas ir saņemts, rakstīšana atkal ir ieslēgta. Pa to laiku atteiktās komandas netiek atkārtotas.'),
      }),
    'disable-withdrawn': () => takenBack(locale, states.enabled()),
    // Right after a rollback of the manifest: write is on, and its first command waits for the tests of the new version.
    'held-tests': () => ({
      title: x('Write waits for the tests', 'Запись ждёт тестов', 'Rakstīšana gaida testus'),
      crumb,
      frame,
      lead: x(`Write is on, but no new issue is sent until the contract tests pass on version ${S.manifest + 1} of the manifest.`, `Запись включена, но новые выдачи не отправляются, пока на версии ${S.manifest + 1} манифеста не пройдут контрактные тесты.`, `Rakstīšana ir ieslēgta, bet jauni izsniegumi netiek sūtīti, līdz ar manifesta ${S.manifest + 1}. versiju ir izturēti līguma testi.`),
      marks: [
        [t.write, { text: x('On, waiting', 'Включена, ждёт', 'Ieslēgta, gaida'), tone: 'open' }],
        [t.tests, { text: x('Not run on this version', 'На этой версии не запускались', 'Ar šo versiju nav palaisti'), tone: 'open' }],
      ],
      top,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Manifest in force', 'Действующий манифест', 'Spēkā esošais manifests'), [t.version(S.manifest + 1), x(`a rollback by ${STAFF.admin}, ${when(locale).now}`, `откат: ${STAFF.admin}, ${when(locale).now}`, `atritināšana: ${STAFF.admin}, ${when(locale).now}`)]],
            [x('Waits', 'Ждёт', 'Gaida'), t.code(S.action)],
            [x('Works', 'Работает', 'Darbojas'), [t.code('revoke_issue'), x('Readback and receipts too', 'Независимое чтение и квитанции тоже', 'Arī nolasīšana un kvītis')]],
            [x('Starts again', 'Возобновится', 'Atsāksies'), x('By itself, when all 12 tests pass', 'Само, когда пройдут все 12 тестов', 'Pati, kad izturēti visi 12 testi')],
          ],
        },
      ],
      acts: { tests: { text: x('Open the contract tests', 'К контрактным тестам', 'Atvērt līguma testus'), kind: 'primary' }, disable: { text: x('Disable write', 'Выключить запись', 'Izslēgt rakstīšanu'), kind: 'plain' } },
    }),
    disabled: () => ({
      title: x('Write is disabled', 'Запись отключена', 'Rakstīšana ir izslēgta'),
      crumb,
      frame,
      lead: x(`${S.name} takes no new commands from PactLatch. Reading, results and receipts work as before.`, `${S.name} больше не получает новых команд от PactLatch. Чтение, результаты и квитанции работают как раньше.`, `${S.name} vairs nesaņem jaunas komandas no PactLatch. Lasīšana, rezultāti un kvītis darbojas kā iepriekš.`),
      marks: [
        [t.write, t.off],
        [t.tests, t.passed],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Disabled by', 'Кто отключил', 'Kas izslēdza'), [STAFF.owner, when(locale).now]],
            [x('Operations stopped', 'Остановленные операции', 'Apturētās operācijas'), two],
            [x('Commands already sent', 'Уже отправленные команды', 'Jau nosūtītās komandas'), x('Read back to the end', 'Их результат дочитывается', 'To rezultāts tiek nolasīts līdz galam')],
            [x('Recorded', 'Записано', 'Ierakstīts'), x('In the audit log, with the manifest version', 'В журнале аудита, с версией манифеста', 'Audita žurnālā, ar manifesta versiju')],
          ],
        },
      ],
      acts: { enable: { text: x('Enable write again', 'Включить запись снова', 'Ieslēgt rakstīšanu atkal'), kind: 'quiet' } },
    }),
    unsupported: () => {
      const missing: Cell = { text: x('Not offered', 'Не предлагается', 'Netiek piedāvāts'), tone: 'over' };
      return {
        title: x('Automatic write stays off', 'Автоматическая запись выключена', 'Automātiskā rakstīšana paliek izslēgta'),
        crumb: R.name,
        frame,
        lead: x(
          `${R.name} gives no protection against a repeated request and no way to ask what became of one. Without both, a lost answer could become a second storm alert.`,
          `${R.name} не защищает от повторного запроса и не даёт спросить, чем он закончился. Без того и другого потерянный ответ мог бы стать вторым оповещением о шторме.`,
          `${R.name} neaizsargā pret atkārtotu pieprasījumu un neļauj pajautāt, ar ko tas beidzās. Bez abiem pazudusi atbilde varētu kļūt par otru vētras brīdinājumu.`,
        ),
        marks: [[t.write, t.off]],
        blocks: [
          {
            kind: 'table',
            caption: x(`What write needs from the source, and what ${R.name} offers`, `Что нужно для записи от источника и что предлагает ${R.name}`, `Kas rakstīšanai vajadzīgs no avota un ko piedāvā ${R.name}`),
            head: [x('Requirement', 'Требование', 'Prasība'), x(`At ${R.name}`, `В ${R.name}`, `Pakalpojumā ${R.name}`), x('Why it matters', 'Зачем это нужно', 'Kāpēc tas ir svarīgi')],
            rows: [
              { cells: [x('Retry protection', 'Защита от повторов', 'Aizsardzība pret atkārtojumiem'), missing, x('A repeated request must return the first result', 'Повторный запрос должен возвращать первый результат', 'Atkārtotam pieprasījumam jāatgriež pirmais rezultāts')] },
              { cells: [x('Outcome lookup', 'Установление исхода', 'Iznākuma noskaidrošana'), missing, x('After a lost answer the outcome must be readable', 'После потерянного ответа исход должен читаться', 'Pēc pazudušas atbildes iznākumam jābūt nolasāmam')] },
              { cells: [x('Readback', 'Независимое чтение', 'Neatkarīgā nolasīšana'), { text: x('Works', 'Работает', 'Darbojas'), tone: 'held' }, x('A result is checked at the source', 'Результат проверяется у источника', 'Rezultātu pārbauda pie avota')] },
            ],
          },
          {
            kind: 'facts',
            rows: [
              [x('What works now', 'Что работает сейчас', 'Kas darbojas tagad'), [t.code('observe'), x('It reads a forecast that is already published.', 'Читает уже опубликованный прогноз.', 'Nolasa jau publicētu prognozi.')]],
              [x('Enabling write', 'Включение записи', 'Rakstīšanas ieslēgšana'), x('Not offered on this page. Nobody can override it, the owner included.', 'На этой странице не предлагается. Обойти это не может никто, включая владельца.', 'Šajā lapā netiek piedāvāta. To nevar apiet neviens, arī īpašnieks.')],
              [x('What would change it', 'Что это изменит', 'Kas to mainītu'), x('The source adds both, and the contract tests pass.', 'Источник добавит оба механизма, и контрактные тесты пройдут.', 'Avots pievienos abus mehānismus, un līguma testi būs izturēti.')],
            ],
          },
        ],
        acts: { actions: { text: x('See the declaration', 'Открыть объявление', 'Atvērt deklarāciju'), kind: 'primary' } },
      };
    },
    forbidden: () => ({
      title: x('Only the owner can enable write', 'Включить запись может только владелец', 'Rakstīšanu var ieslēgt tikai īpašnieks'),
      frame: t.admin,
      lead: x(
        'You are signed in as an administrator. The right to enable write belongs to the owner of the organization alone and cannot be handed to another role.',
        'Вы вошли как администратор. Право включать запись есть только у владельца организации и другой роли не передаётся.',
        'Jūs esat pierakstījusies kā administratore. Tiesība ieslēgt rakstīšanu ir tikai organizācijas īpašniekam, un citai lomai to nevar nodot.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Right needed', 'Нужное право', 'Vajadzīgā tiesība'), right],
            [x('Who has it', 'У кого оно есть', 'Kam tā ir'), x('The owner of the organization', 'У владельца организации', 'Organizācijas īpašniekam')],
            [x('What you can do', 'Что можете вы', 'Ko varat jūs'), x('Run the contract tests and publish the manifest, then ask the owner.', 'Пройти контрактные тесты и опубликовать манифест, затем обратиться к владельцу.', 'Izturēt līguma testus un publicēt manifestu, pēc tam vērsties pie īpašnieka.')],
          ],
        },
      ],
      acts: { back: t.back(x('Back to the manifest', 'К манифесту', 'Atpakaļ pie manifesta')) },
    }),
  };
  return states[state]?.();
};

// What is old, what is held and what can still be done, said for each screen in its own words.
const SAID: Record<string, NonNullable<Entry['says']>> = {
  'D05-ACTIONS': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. Actions and their limits may have changed since; refresh before you rely on a limit shown here.',
      'Предел — 15 минут. Действия и их пределы могли с тех пор измениться; обновите страницу, прежде чем полагаться на показанный здесь предел.',
      'Robeža ir 15 minūtes. Darbības un to robežas kopš tā laika varēja mainīties; atsvaidziniet, pirms paļaujaties uz šeit redzamo robežu.',
    ],
    reopen: [
      'You opened the actions again. The list is the one the server holds now, and opening it changed nothing.',
      'Вы снова открыли действия. Список взят с сервера заново, и от его открытия ничего не изменилось.',
      'Jūs atvērāt darbības vēlreiz. Saraksts ir tāds, kāds tas pašlaik ir serverī, un tā atvēršana neko nemainīja.',
    ],
  },
  'D05-SERVICES': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. The health of a service may have changed since, and a pause of writes is not shown here; refresh before you connect or change one.',
      'Предел — 15 минут. Готовность сервиса могла с тех пор измениться, а пауза записи здесь не показана; обновите страницу, прежде чем подключать или менять сервис.',
      'Robeža ir 15 minūtes. Pakalpojuma gatavība kopš tā laika varēja mainīties, un rakstīšanas pauze šeit nav redzama; atsvaidziniet, pirms pievienojat vai maināt pakalpojumu.',
    ],
    reopen: [
      'You opened the services again. Their connections are as the server holds them now, and nothing was connected twice.',
      'Вы снова открыли сервисы. Подключения показаны такими, какими их хранит сервер, и ничего не подключено дважды.',
      'Jūs atvērāt pakalpojumus vēlreiz. Pieslēgumi ir tādi, kādi tie pašlaik ir serverī, un nekas nav pievienots divreiz.',
    ],
  },
  'D05-CONNECT': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. The list of ready packages may have grown since; refresh before you choose a way to connect.',
      'Предел — 15 минут. Список готовых пакетов мог с тех пор пополниться; обновите страницу, прежде чем выбирать способ подключения.',
      'Robeža ir 15 minūtes. Gatavo pakotņu saraksts kopš tā laika varēja papildināties; atsvaidziniet, pirms izvēlaties pievienošanas veidu.',
    ],
    reopen: [
      'You opened the ways to connect again. No way was chosen while the page was closed, and nothing was connected.',
      'Вы снова открыли способы подключения. Пока страница была закрыта, способ не выбран и ничего не подключено.',
      'Jūs atvērāt pievienošanas veidus vēlreiz. Kamēr lapa bija aizvērta, veids nav izvēlēts un nekas nav pievienots.',
    ],
  },
  'D05-IMPORT': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. Another person may have imported a schema since; refresh before you upload one.',
      'Предел — 15 минут. За это время схему мог импортировать кто-то другой; обновите страницу, прежде чем загружать свою.',
      'Robeža ir 15 minūtes. Pa šo laiku shēmu varēja importēt kāds cits; atsvaidziniet, pirms augšupielādējat savu.',
    ],
    reopen: [
      'You opened the schema import again. Nothing was uploaded while the page was closed, and the schema imported last is unchanged.',
      'Вы снова открыли импорт схемы. Пока страница была закрыта, ничего не загружено, и последняя импортированная схема не изменилась.',
      'Jūs atvērāt shēmas importu vēlreiz. Kamēr lapa bija aizvērta, nekas nav augšupielādēts, un pēdējā importētā shēma nav mainījusies.',
    ],
  },
  'D05-MAP': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. Another person may have changed this mapping since; refresh before you edit it.',
      'Предел — 15 минут. За это время сопоставление мог изменить кто-то другой; обновите страницу, прежде чем его править.',
      'Robeža ir 15 minūtes. Pa šo laiku sasaisti varēja mainīt kāds cits; atsvaidziniet, pirms to labojat.',
    ],
    reopen: [
      'You opened the mapping again. The draft is as it was last saved, and nothing was published.',
      'Вы снова открыли сопоставление. Черновик такой, каким его сохранили в последний раз, и ничего не опубликовано.',
      'Jūs atvērāt sasaisti vēlreiz. Melnraksts ir tāds, kāds tas saglabāts pēdējo reizi, un nekas nav publicēts.',
    ],
  },
  'D05-TEST': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. A newer run may have finished since; refresh before you rely on this result or start a run.',
      'Предел — 15 минут. За это время мог завершиться более новый запуск; обновите страницу, прежде чем полагаться на этот результат или запускать тесты.',
      'Robeža ir 15 minūtes. Pa šo laiku varēja beigties jaunāks palaidums; atsvaidziniet, pirms paļaujaties uz šo rezultātu vai palaižat testus.',
    ],
    reopen: [
      'You opened the contract tests again. The last run is the one the server recorded, and no run was started twice.',
      'Вы снова открыли контрактные тесты. Последний запуск показан таким, каким его записал сервер, и ни один запуск не начат дважды.',
      'Jūs atvērāt līguma testus vēlreiz. Pēdējais palaidums ir tāds, kādu to ierakstīja serveris, un neviens palaidums nav sākts divreiz.',
    ],
  },
  'D05-MANIFEST': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. A version may have been published or rolled back since; refresh before you publish.',
      'Предел — 15 минут. За это время версию могли опубликовать или откатить; обновите страницу перед публикацией.',
      'Robeža ir 15 minūtes. Pa šo laiku versiju varēja publicēt vai atritināt; atsvaidziniet pirms publicēšanas.',
    ],
    reopen: [
      'You opened the manifest versions again. The version in force is the one the server holds, and nothing was published twice.',
      'Вы снова открыли версии манифеста. Действует та версия, которую хранит сервер, и ничего не опубликовано дважды.',
      'Jūs atvērāt manifesta versijas vēlreiz. Spēkā ir tā versija, kas ir serverī, un nekas nav publicēts divreiz.',
    ],
  },
  'D05-WRITE': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. The tests or the manifest may have changed since; refresh to see whether write is still locked.',
      'Предел — 15 минут. За это время могли измениться тесты или манифест; обновите страницу, чтобы увидеть, закрыта ли запись по-прежнему.',
      'Robeža ir 15 minūtes. Pa šo laiku varēja mainīties testi vai manifests; atsvaidziniet, lai redzētu, vai rakstīšana joprojām ir slēgta.',
    ],
    reopen: [
      'You opened the write settings again. Write was neither enabled nor disabled while the page was closed.',
      'Вы снова открыли настройки записи. Пока страница была закрыта, запись не включали и не отключали.',
      'Jūs atvērāt rakstīšanas iestatījumus vēlreiz. Kamēr lapa bija aizvērta, rakstīšana nav ne ieslēgta, ne izslēgta.',
    ],
  },
};

export const d05a: Record<string, Entry> = {
  'D05-ACTIONS': { build: actions, frame: 'console', nav: 'actions', base: 'list', noun: ['the actions', 'действия', 'darbības'], part: ['The list of limits', 'список пределов', 'robežu saraksts'], says: SAID['D05-ACTIONS'] },
  'D05-SERVICES': { build: services, frame: 'console', nav: 'services', base: 'list', noun: ['the services', 'сервисы', 'pakalpojumi'], part: ['The health of the services', 'готовность сервисов', 'pakalpojumu gatavība'], says: SAID['D05-SERVICES'] },
  'D05-CONNECT': { build: connect, frame: 'console', nav: 'services', base: 'method', noun: ['the ways to connect', 'способы подключения', 'pievienošanas veidi'], part: ['The list of ready packages', 'список готовых пакетов', 'gatavo pakotņu saraksts'], says: SAID['D05-CONNECT'] },
  'D05-IMPORT': { build: schema, frame: 'console', nav: 'services', base: 'upload', noun: ['the schema import', 'импорт схемы', 'shēmas imports'], part: ['The size limit', 'предел размера', 'izmēra robeža'], says: SAID['D05-IMPORT'] },
  'D05-MAP': { build: map, frame: 'console', nav: 'services', base: 'operation', noun: ['the mapping', 'сопоставление', 'sasaiste'], part: ['The list of operations', 'список операций', 'operāciju saraksts'], says: SAID['D05-MAP'] },
  'D05-TEST': { build: test, frame: 'console', nav: 'services', base: 'ready', noun: ['the contract tests', 'контрактные тесты', 'līguma testi'], part: ['The last run of the tests', 'последний запуск тестов', 'pēdējais testu palaidums'], says: SAID['D05-TEST'] },
  'D05-MANIFEST': { build: manifest, frame: 'console', nav: 'services', base: 'versions', noun: ['the manifest versions', 'версии манифеста', 'manifesta versijas'], part: ['The list of authors', 'список авторов', 'autoru saraksts'], says: SAID['D05-MANIFEST'] },
  'D05-WRITE': { build: write, frame: 'console', nav: 'services', base: 'locked-tests', noun: ['the write settings', 'настройки записи', 'rakstīšanas iestatījumi'], plain: ['Write settings', 'Настройки записи', 'Rakstīšanas iestatījumi'], part: ['The result of the contract tests', 'результат контрактных тестов', 'līguma testu rezultāts'], says: SAID['D05-WRITE'] },
};
