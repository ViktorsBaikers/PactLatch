// D05, the organization's own rules: members, roles, a policy with its draft, simulation and publication, the transfer of configuration, production and the audit log.
// Every name, address, identifier, date and number is fictional. A number stands for a measure in a demonstration and is never a result of PactLatch.
import { money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Field, type Link, type Row } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import type { Wire } from '../wire';
import { noAnswer, standard as shared, trace, when } from './common';
import { IDS, OPS_IDS, ORG, POLICY, REPLAY, SERVICES, STAFF, UNIT, ops } from './ops';

// The limit of one operation in every version of the policy, and the threshold version 7 adds, written the way the reader's language writes money.
const lim = (locale: Locale) => money(25000, locale);
const thr = (locale: Locale) => money(15000, locale);
// The audit entries the detail pages are about, and the pseudonyms the log stores in place of names.
const AUDIT = { entry: 'aud_8k3n5p', view: 'aud_8k3n61', actor: 'act_4q7m2d', subject: 'sub_9t1v6x', right: 'operations.read_sensitive' };
// One event, one time (29 Dec 2026, EET). Every page of this file takes the moment of an event from here.
const AT = { refusedDev: '11:02', case: '11:20', paused: '12:44', granted: '13:00', resumed: '13:30', issued: '13:41', draft: '12:52', simulated: '13:08', deactivated: '13:23', accepted: '13:24', asked: '13:31', refusedKey: '13:47', revokedIssue: '14:05', refusedBuy: '14:05', viewed: '14:08' };
const FILE = 'fernhill-config-2026-12-29.zip';
// A file another installation made, of a newer format: never this installation's own export of the day.
const OTHER_FILE = 'fernhill-staging-config-2026-12-22.zip';
const mail = (name: string) => `${name.split(' ')[0].toLowerCase()}@${ORG.domain}`;
// The offline page of every screen of the console says of what moment its copy is.
export const COPY: [string, string, string] = [
  'This is the copy read on 29 Dec 2026, 14:10 EET, before the connection was lost. Nothing is sent until the connection returns.',
  'Это копия, прочитанная 29 декабря 2026, 14:10 EET, до потери соединения. Ничего не отправляется, пока соединение не вернётся.',
  'Šī ir kopija, kas nolasīta 2026. gada 29. decembrī, 14:10 EET, pirms savienojuma zuduma. Nekas netiek sūtīts, līdz savienojums atgriežas.',
];

// A form that was sent and got no answer: the form as the person left it, under a message that claims no outcome, with the trace of the request. title and text: when more is known than silence.
export const unsent = (locale: Locale, pair: string, spec: AppSpec, text?: string, title?: string): AppSpec => {
  const no = noAnswer(locale);
  // The page of a failed submission has no event of its own, so the events of the form are left out.
  return {
    ...spec,
    events: undefined,
    top: [{ kind: 'notice', alert: true, title: title ?? no.title, text: text ?? no.text }, { kind: 'facts', rows: [[shared(locale).error.trace, { text: trace(pair), code: true }]] }, ...(spec.top ?? [])],
  };
};
// The refusing way after a lost answer: it takes the request back, and says so without a claim about what happened.
const takeBack = (locale: Locale) => say3(locale)('Withdraw the request', 'Отозвать запрос', 'Atsaukt pieprasījumu');
// The same on a form that is kept: its second way becomes the withdrawal, which the inventory calls "withdraw". says: what the withdrawal does when the request did arrive.
export const recall = (locale: Locale, w: Wire, spec: AppSpec, says: string): AppSpec => ({
  ...spec,
  blocks: spec.blocks.map((block) => (block.kind === 'form' ? { ...block, cancel: w.link('withdraw', takeBack(locale), 'quiet'), note: says } : block)),
});
// time: the minute the request left, when it is not the present one; the act that follows is never earlier.
// A final action that got no answer. The page names its object and the request, and gives what was read before it as last known. Both ways on are decisions, "again" and "withdraw", and neither says that nothing happened.
export const silent = (
  locale: Locale,
  w: Wire,
  s: { object: string; crumb?: string; frame?: AppSpec['frame']; request: string; by: string; more?: [string, Cell][]; known: [string, string]; back: string; kind?: 'primary' | 'ink'; time?: string },
): AppSpec => {
  const x = say3(locale);
  const { time = '14:10' } = s;
  return {
    title: x(`${s.object}: no answer came`, `${s.object}: ответа не было`, `${s.object}: atbildes nebija`),
    crumb: s.crumb,
    frame: s.frame,
    lead: x('It is not known whether PactLatch received the request.', 'Неизвестно, получил ли PactLatch этот запрос.', 'Nav zināms, vai PactLatch saņēma pieprasījumu.'),
    blocks: [
      {
        kind: 'facts',
        rows: [
          [x('Request', 'Запрос', 'Pieprasījums'), s.request],
          [x('Sent', 'Отправлен', 'Nosūtīts'), [when(locale).now.replace('14:10', time), s.by]],
          ...(s.more ?? []),
          [s.known[0], { text: s.known[1], tone: 'open', note: x(`as last known, ${time} EET`, `по последним данным, ${time} EET`, `pēc pēdējām ziņām, ${time} EET`) }],
          [shared(locale).error.trace, { text: trace(w.pair), code: true }],
        ],
      },
    ],
    acts: {
      again: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: s.kind ?? 'ink', says: x('The same request is never carried out twice.', 'Один и тот же запрос дважды не выполняется.', 'Viens un tas pats pieprasījums divreiz netiek izpildīts.') },
      withdraw: { text: takeBack(locale), kind: 'quiet', says: s.back },
    },
  };
};
// The page a withdrawal leads to: the object as it was read after it. Nobody knows how far the request went, so the page never says that nothing was sent. undone: false when an action that was already carried out would not be reversed by the withdrawal.
export const takenBack = (locale: Locale, spec: AppSpec, undone = true, time = '14:10'): AppSpec => {
  const x = say3(locale);
  const what = undone
    ? x('If the request had arrived, it is taken back, and anyone it had reached is told.', 'Если запрос дошёл, он отменяется, и всем, до кого он дошёл, об этом сообщают.', 'Ja pieprasījums bija saņemts, tas tiek atcelts, un visiem, ko tas sasniedza, par to paziņo.')
    : x('If the request had arrived, it is not carried out any more. What was already done stays.', 'Если запрос дошёл, он больше не выполняется. Уже сделанное остаётся.', 'Ja pieprasījums bija saņemts, tas vairs netiek pildīts. Jau izdarītais paliek.');
  const moment = when(locale).now.replace('14:10', time);
  const read = x(`Recorded on ${moment}; what stands below was read after it.`, `Записано ${moment}; всё ниже прочитано после этого.`, `Ierakstīts ${moment}; zemāk redzamais nolasīts pēc tam.`);
  return { ...spec, events: undefined, top: [{ kind: 'notice', title: x('The withdrawal is recorded', 'Отзыв запроса записан', 'Atsaukums ir ierakstīts'), text: `${what} ${read}` }, ...(spec.top ?? [])] };
};
// A page that is old or has lost its connection: the body stays as it was loaded, and what would act on it is drawn unavailable with the reason.
export const held = (locale: Locale, w: Wire, kind: 'stale' | 'offline', spec: AppSpec, says?: Entry['says'], title?: string): AppSpec => {
  const all = shared(locale);
  const t = all[kind];
  const again = kind === 'stale' ? 'refresh' : 'retry';
  const said = says?.[kind]?.[{ en: 0, ru: 1, lv: 2 }[locale]];
  return {
    ...spec,
    top: [{ kind: 'notice', alert: kind === 'stale', title: title ?? t.title, text: said ?? t.text, action: w.link(again, all.acts[again], 'quiet'), button: true }],
    blocks: spec.blocks.map((block) => (block.kind === 'form' ? { ...block, off: t.off } : block)),
    acts: undefined,
    events: undefined,
    extra: Object.values(spec.acts ?? {}).map((say) => ({ ...(typeof say === 'string' ? { text: say } : { text: say.text, kind: say.kind }), href: w.home, off: t.off })),
  };
};

const words = (locale: Locale) => {
  const x = say3(locale);
  return {
    silence: { 'not-sent': x('No answer came', 'Ответа не было', 'Atbildes nebija') },
    roles: {
      owner: x('Owner', 'Владелец', 'Īpašnieks'),
      admin: x('Administrator', 'Администратор', 'Administrators'),
      developer: x('Developer', 'Разработчик', 'Izstrādātājs'),
      approver: x('Approver', 'Согласующий', 'Saskaņotājs'),
      operator: x('Operator', 'Оператор', 'Operators'),
      auditor: x('Auditor', 'Аудитор', 'Auditors'),
      service: x('Service principal', 'Служебная учётная запись', 'Pakalpojuma konts'),
    },
    role: x('Role', 'Роль', 'Loma'),
    env: x('Environment', 'Среда', 'Vide'),
    test: x('Test', 'Тест', 'Tests'),
    live: x('Live', 'Рабочая среда', 'Darba vide'),
    both: x('Test, Live', 'Тест, рабочая среда', 'Tests, darba vide'),
    nothing: x('Nothing', 'Ничего', 'Nekas'),
    changed: x('Changed', 'Изменено', 'Mainīts'),
    reason: x('Reason', 'Причина', 'Iemesls'),
    trace: x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'),
    author: x('Author', 'Автор', 'Autors'),
    second: x('Second person', 'Второй человек', 'Otrs cilvēks'),
    cancel: x('Cancel', 'Отменить', 'Atcelt'),
    inForce: x('In force', 'Действует', 'Spēkā'),
    replaced: x('Replaced', 'Заменена', 'Aizstāta'),
    draft: x('Draft', 'Черновик', 'Melnraksts'),
    file: x('File', 'Файл', 'Fails'),
    known: x('How it is known', 'Откуда известно', 'Kā zināms'),
    requests: x('Requests', 'Обращения', 'Pieprasījumi'),
    version: (n: number) => x(`Version ${n}`, `Версия ${n}`, `${n}. versija`),
    policy: x(`“${POLICY.name}”`, `«${POLICY.name}»`, `„${POLICY.name}”`),
    day: (hm: string) => x(`29 Dec 2026, ${hm} EET`, `29 декабря 2026, ${hm} EET`, `2026. gada 29. decembrī, ${hm} EET`),
    allowed: x('Allowed under a grant', 'Разрешено по поручению', 'Atļauts ar pilnvarojumu'),
    consent: x('Extra consent', 'Дополнительное согласие', 'Papildu piekrišana'),
    review: x('Manual review', 'Ручная проверка', 'Manuāla pārbaude'),
    each: x('A person approves each one', 'Каждый раз одобряет человек', 'Katru reizi apstiprina cilvēks'),
    sensitive: x('Deletion, payment details, wider rights', 'Удаление, платёжные реквизиты, расширение прав', 'Dzēšana, maksājumu rekvizīti, plašākas tiesības'),
  };
};

type Role = 'owner' | 'admin' | 'developer' | 'approver' | 'operator' | 'auditor';
// Every right once, with the roles that hold it. The table of the roles, the page of one role and the change of a role all read this list, so none can leave a right out.
const rights = (locale: Locale): { object: string; action: string; key: string; roles: Role[]; scope?: string }[] => {
  const x = say3(locale);
  const services = x('Services', 'Сервисы', 'Pakalpojumi');
  const policies = x('Policies', 'Политики', 'Politikas');
  const operations = x('Operations', 'Операции', 'Operācijas');
  const log = x('Audit log', 'Журнал аудита', 'Audita žurnāls');
  const offers = x('Offers and purchases', 'Предложения и покупки', 'Piedāvājumi un pirkumi');
  const assigned = x('for the operations assigned to them', 'по назначенным им операциям', 'viņiem piešķirtajām operācijām');
  const devTest = x('developer: Test only', 'разработчик: только тест', 'izstrādātājs: tikai tests');
  const operator = x(`operator: ${assigned}`, `оператор: ${assigned}`, `operators: ${assigned}`);
  const everyone: Role[] = ['owner', 'admin', 'developer', 'operator', 'auditor'];
  const run: Role[] = ['owner', 'admin'];
  return [
    { object: services, action: x('Read actions, services and manifests', 'Читать действия, сервисы и манифесты', 'Lasīt darbības, pakalpojumus un manifestus'), key: 'services.read', roles: everyone },
    { object: services, action: x('Connect, map, test, publish a manifest', 'Подключать, сопоставлять, тестировать, публиковать манифест', 'Pievienot, kartēt, testēt, publicēt manifestu'), key: 'services.manage', roles: ['admin', 'developer'], scope: x('in the environment the role is given for', 'в той среде, для которой дана роль', 'vidē, kurai loma ir piešķirta') },
    { object: services, action: x('Enable or disable write', 'Включать и отключать запись', 'Ieslēgt un izslēgt rakstīšanu'), key: 'services.enable_write', roles: ['owner'] },
    { object: x('Production', 'Рабочая среда', 'Darba vide'), action: x('Enable Live or switch it off', 'Включать и отключать рабочую среду', 'Ieslēgt un izslēgt darba vidi'), key: 'production.enable', roles: ['owner'], scope: x('Live', 'Рабочая', 'Darba') },
    { object: x('Admission rules', 'Правила допуска', 'Uzņemšanas noteikumi'), action: x('Edit and simulate', 'Править и симулировать', 'Labot un simulēt'), key: 'trust.policies', roles: run },
    { object: x('Issuers', 'Эмитенты', 'Emitenti'), action: x('Trust, suspend, end trust', 'Доверять, приостанавливать, прекращать доверие', 'Uzticēties, apturēt, izbeigt uzticību'), key: 'issuers.manage', roles: run },
    { object: policies, action: x('Edit and simulate', 'Править и симулировать', 'Labot un simulēt'), key: 'policies.edit', roles: run },
    { object: policies, action: x('Publish and roll back', 'Публиковать и откатывать', 'Publicēt un atritināt'), key: 'policies.publish', roles: run, scope: x('publication: as the second person, never the author; a rollback takes one person', 'публикация: вторым человеком, но не автор; откат делает один человек', 'publicēšana: kā otrs cilvēks, nekad autors; atritināšanu veic viens cilvēks') },
    { object: x('Members', 'Участники', 'Dalībnieki'), action: x('Invite, change a role, remove', 'Приглашать, менять роль, удалять', 'Uzaicināt, mainīt lomu, noņemt'), key: 'members.manage', roles: run, scope: x('only an owner gives the roles of owner and approver', 'роли владельца и согласующего назначает только владелец', 'īpašnieka un saskaņotāja lomu piešķir tikai īpašnieks') },
    { object: x('Credentials', 'Учётные данные', 'Akreditācijas dati'), action: x('Create, rotate, revoke', 'Создавать, заменять, отзывать', 'Izveidot, nomainīt, atsaukt'), key: 'credentials.manage', roles: ['owner', 'admin', 'developer'], scope: devTest },
    { object: x('Signing keys', 'Ключи подписи', 'Parakstīšanas atslēgas'), action: x('Rotate and archive', 'Заменять и архивировать', 'Nomainīt un arhivēt'), key: 'signing_keys.manage', roles: run },
    { object: x('Agent applications', 'Приложения агентов', 'Aģentu lietotnes'), action: x('Register, suspend, resume', 'Регистрировать, приостанавливать, возобновлять', 'Reģistrēt, apturēt, atsākt'), key: 'agent_apps.manage', roles: ['owner', 'admin', 'developer'], scope: devTest },
    { object: x('Recipients and notifications', 'Получатели и уведомления', 'Saņēmēji un paziņojumi'), action: x('Configure and test', 'Настраивать и проверять', 'Iestatīt un pārbaudīt'), key: 'subscriptions.manage', roles: run },
    { object: x('Quotas', 'Квоты', 'Kvotas'), action: x('Read the usage', 'Читать расход', 'Lasīt izlietojumu'), key: 'quotas.read', roles: ['owner', 'admin', 'developer', 'operator'] },
    { object: x('Monitoring', 'Мониторинг', 'Uzraudzība'), action: x('Read the panels and the alerts', 'Читать панели и оповещения', 'Lasīt paneļus un brīdinājumus'), key: 'monitoring.read', roles: ['owner', 'admin', 'operator', 'auditor'] },
    { object: x('Configuration', 'Конфигурация', 'Konfigurācija'), action: x('Export and import without secrets', 'Выгружать и загружать без секретов', 'Eksportēt un importēt bez noslēpumiem'), key: 'config.transfer', roles: run },
    { object: x('Retention', 'Хранение и удаление', 'Glabāšana un dzēšana'), action: x('Set the periods, hold and delete data', 'Задавать сроки, удерживать и удалять данные', 'Noteikt termiņus, aizturēt un dzēst datus'), key: 'retention.manage', roles: run },
    { object: x('Support access', 'Доступ поддержки', 'Atbalsta piekļuve'), action: x('Let PactLatch support in for a time, end it', 'Впускать поддержку PactLatch на срок и прекращать доступ', 'Ielaist PactLatch atbalstu uz laiku un to izbeigt'), key: 'support_access.grant', roles: run },
    { object: x('Service agents', 'Служебные агенты', 'Dienesta aģenti'), action: x('Assign roles and curators', 'Назначать роли и кураторов', 'Piešķirt lomas un kuratorus'), key: 'org_agents.manage', roles: run },
    { object: operations, action: x('Read, sensitive values masked', 'Читать, чувствительные значения скрыты', 'Lasīt, sensitīvās vērtības maskētas'), key: 'operations.read', roles: everyone, scope: devTest },
    { object: operations, action: x('See masked fields for one view, with a reason', 'Видеть скрытые поля в одном просмотре, с причиной', 'Redzēt maskētos laukus vienā skatījumā, ar iemeslu'), key: 'operations.read_sensitive', roles: ['owner', 'operator', 'auditor'], scope: x(`operator and auditor: ${assigned}; each view is recorded`, `оператор и аудитор: ${assigned}; каждый просмотр записывается`, `operators un auditors: ${assigned}; katrs skatījums tiek ierakstīts`) },
    { object: operations, action: x('Re-read the source', 'Перечитать источник', 'Nolasīt avotu vēlreiz'), key: 'operations.reconcile', roles: ['owner', 'operator'] },
    { object: operations, action: x('Cancel before sending', 'Отменить до отправки', 'Atcelt pirms nosūtīšanas'), key: 'operations.cancel', roles: ['operator'], scope: x('and the person whose operation it is', 'и человек, чья это операция', 'un cilvēks, kura operācija tā ir') },
    { object: operations, action: x('Ask for a compensation, which needs a decision of its own', 'Запросить компенсацию, для которой нужно отдельное решение', 'Pieprasīt kompensāciju, kurai vajag atsevišķu lēmumu'), key: 'compensations.request', roles: ['owner', 'operator'] },
    { object: operations, action: x('Pause and resume writes', 'Приостанавливать и возобновлять запись', 'Apturēt un atsākt rakstīšanu'), key: 'writes.pause', roles: ['owner', 'admin', 'operator'] },
    { object: x('Disputes', 'Споры', 'Strīdi'), action: x('Work on disputes and investigations', 'Вести споры и разбирательства', 'Vest strīdus un izmeklēšanas'), key: 'disputes.manage', roles: ['owner', 'operator'] },
    { object: x('Receipts', 'Квитанции', 'Kvītis'), action: x('Resend an original receipt', 'Отправить исходную квитанцию повторно', 'Sūtīt sākotnējo kvīti atkārtoti'), key: 'deliveries.redeliver', roles: ['owner', 'operator'], scope: operator },
    { object: x('Revocations', 'Отзывы', 'Atsaukumi'), action: x('Redeliver a revocation notice', 'Доставить уведомление об отзыве повторно', 'Piegādāt atsaukuma paziņojumu atkārtoti'), key: 'revocations.redeliver', roles: ['owner', 'operator'] },
    { object: log, action: x('Read', 'Читать', 'Lasīt'), key: 'audit.read', roles: ['owner', 'admin', 'auditor'] },
    { object: log, action: x('Export, with the history of operations', 'Выгружать, вместе с историей операций', 'Eksportēt, kopā ar operāciju vēsturi'), key: 'exports.create', roles: ['owner', 'auditor', 'operator'], scope: operator },
    { object: offers, action: x('Decide an offer addressed to them', 'Решать по предложению, адресованному им', 'Lemt par viņiem adresētu piedāvājumu'), key: 'self.decide', roles: ['approver'] },
    { object: offers, action: x('Give the second decision', 'Принять второе решение', 'Pieņemt otro lēmumu'), key: 'decisions.second', roles: ['approver'], scope: x('never the person who gave the first', 'но не тот, кто принял первое', 'nekad tas, kurš pieņēma pirmo') },
  ];
};

// The three steps of one change of a policy. A page of the path starts with them.
const path = (locale: Locale, n: number): Block => {
  const x = say3(locale);
  return { kind: 'steps', label: x('Steps of a policy change', 'Шаги изменения политики', 'Politikas izmaiņas soļi'), items: [x('Draft', 'Черновик', 'Melnraksts'), x('Simulation', 'Симуляция', 'Simulācija'), x('Publication', 'Публикация', 'Publicēšana')], at: n };
};

// What version 7 changes against version 6, one rule to a row.
const diff = (locale: Locale): Block => {
  const x = say3(locale);
  const t = words(locale);
  return {
    kind: 'compare',
    caption: x(`Version ${POLICY.published} against version ${POLICY.draft}`, `Версия ${POLICY.published} и версия ${POLICY.draft}`, `${POLICY.published}. versija pret ${POLICY.draft}. versiju`),
    cols: [x(`Version ${POLICY.published}, in force`, `Версия ${POLICY.published}, действует`, `${POLICY.published}. versija, spēkā`), x(`Version ${POLICY.draft}, draft`, `Версия ${POLICY.draft}, черновик`, `${POLICY.draft}. versija, melnraksts`)],
    same: x('Unchanged', 'Без изменений', 'Nemainās'),
    rows: [
      {
        term: x(`Bookings above ${thr(locale)}, an approver is named`, `Бронирования свыше ${thr(locale)}, согласующий назван`, `Rezervācijas virs ${thr(locale)}, saskaņotājs ir norādīts`),
        a: t.allowed,
        b: x('Extra consent of the person', 'Дополнительное согласие человека', 'Cilvēka papildu piekrišana'),
        changed: true,
        why: x(`For agents that book flights at ${SERVICES.air.name} under a grant`, `Для агентов, которые бронируют рейсы ${SERVICES.air.name} по поручению`, `Aģentiem, kas ar pilnvarojumu rezervē ${SERVICES.air.name} lidojumus`),
      },
      {
        term: x(`Bookings above ${thr(locale)}, no approver is named`, `Бронирования свыше ${thr(locale)}, согласующий не назван`, `Rezervācijas virs ${thr(locale)}, saskaņotājs nav norādīts`),
        a: t.allowed,
        b: t.review,
        changed: true,
        why: x(`Nobody is there to ask, so a person of ${ORG.name} looks at it`, `Спросить некого, поэтому смотрит человек из ${ORG.name}`, `Nav kam jautāt, tāpēc izskata cilvēks no ${ORG.name}`),
      },
      { term: x(`Bookings up to ${thr(locale)}`, `Бронирования до ${thr(locale)}`, `Rezervācijas līdz ${thr(locale)}`), both: t.allowed },
      { term: x('Issue of equipment', 'Выдача оборудования', 'Aprīkojuma izsniegšana'), both: t.each },
      { term: x('Limit per operation', 'Предел на одну операцию', 'Robeža vienai operācijai'), both: lim(locale) },
      { term: x('Two different people decide', 'Решают два разных человека', 'Lemj divi dažādi cilvēki'), both: t.sensitive },
      { term: x('Explicit denials', 'Явные запреты', 'Tiešie aizliegumi'), both: x('2, the same', '2, те же', '2, tie paši') },
    ],
  };
};

const members: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const d = when(locale);
  const frame = o.frame();
  const title = x('Members', 'Участники', 'Dalībnieki');
  const toMembers = { text: x('Back to members', 'К списку участников', 'Atpakaļ pie dalībniekiem'), kind: 'quiet' as const };
  const invitedBy = (who: string): Cell => ({ text: who, note: x('invitation', 'приглашение', 'uzaicinājums') });
  const local: Cell = { text: x('Local account', 'Локальная запись', 'Vietējais konts'), note: x('created the organization', 'создатель организации', 'izveidoja organizāciju') };
  const directory = x('Company directory', 'Каталог компании', 'Uzņēmuma katalogs');
  const fromGroup = (group: string): Cell => ({ text: directory, note: x(`group ${group}`, `группа ${group}`, `grupa ${group}`) });
  const active: Cell = { text: x('Active', 'Активен', 'Aktīvs'), tone: 'lit' };
  const gone: Cell = { text: x('Deactivated', 'Деактивирован', 'Deaktivizēts'), tone: 'over' };
  // source: one for each member on every page.
  const people: [name: string, role: string, envs: string, last: string, source: Cell][] = [
    [STAFF.owner, t.roles.owner, t.both, '08:55', local],
    [STAFF.admin, t.roles.admin, t.both, '09:20', invitedBy(STAFF.owner)],
    [STAFF.developer, t.roles.developer, t.test, '09:48', fromGroup('pl-developers')],
    [STAFF.operator, t.roles.operator, t.both, '12:38', fromGroup('pl-operators')],
    [STAFF.auditor, t.roles.auditor, t.both, '13:05', fromGroup('pl-auditors')],
    [STAFF.member, t.roles.developer, t.test, '14:10', invitedBy(STAFF.owner)],
  ];
  // The last of them accepted the invitation after 13:23, so an older list does not have this person.
  const before = people.filter(([name]) => name !== STAFF.member);
  // What the signed-in administrator may do with a row: nothing with her own, with the owner's only what an owner allows, and with a member of the directory only what the directory does. off: why nothing can be done with any row now.
  const change = (name: string, off?: string): Cell[] =>
    name === STAFF.owner
      ? [x('Only an owner changes an owner', 'Владельца меняет только владелец', 'Īpašnieku maina tikai īpašnieks'), { text: x('Only owner', 'Один владелец', 'Viens īpašnieks'), href: off ? undefined : w.to('last-owner') }]
      : name === STAFF.admin
        ? [x('Another person changes your role', 'Вашу роль меняет другой человек', 'Jūsu lomu maina cits cilvēks'), x('Another person removes you', 'Вас удаляет другой человек', 'Jūs noņem cits cilvēks')]
        : off
          ? [off, off]
          : name === STAFF.member
            ? [
                { text: x('Change role', 'Изменить роль', 'Mainīt lomu'), href: w.to(state === 'role-changed' ? 'change-back' : 'change-role') },
                { text: x('Remove', 'Удалить', 'Noņemt'), href: w.to('remove') },
              ]
            : [
                x('The directory sets it by group', 'Задаёт каталог, по группе', 'Nosaka katalogs, pēc grupas'),
                { text: name === STAFF.developer ? x('Deactivated in the directory', 'Деактивирован в каталоге', 'Deaktivizēts katalogā') : x('Deactivate in the directory', 'Деактивировать в каталоге', 'Deaktivizēt katalogā'), href: w.to('directory') },
              ];
  // synced: the members as they stood after the synchronization of 13:23 EET, each with its state where the list has the last sign-in. now: the members after an act.
  const table = ({ synced = false, acts = false, off, now = synced ? before : people }: { synced?: boolean; acts?: boolean; off?: string; now?: typeof people } = {}): Block => ({
    kind: 'table',
    caption: synced
      ? x(`5 members after the synchronization of ${AT.deactivated} EET: 4 active, 1 deactivated`, `5 участников после синхронизации в ${AT.deactivated} EET: 4 активны, 1 деактивирован`, `5 dalībnieki pēc sinhronizācijas ${AT.deactivated} EET: 4 aktīvi, 1 deaktivizēts`)
      : x(`${now.length} members, ${now.length - 1} active. Sign-ins are of 29 Dec 2026`, `${now.length} участников, ${now.length - 1} активны. Входы за 29 декабря 2026`, `${now.length} dalībnieki, ${now.length - 1} aktīvi. Pierakstīšanās 2026. gada 29. decembrī`),
    head: [x('Member', 'Участник', 'Dalībnieks'), t.role, x('Environments', 'Среды', 'Vides'), synced ? x('State', 'Состояние', 'Stāvoklis') : x('Last sign-in', 'Последний вход', 'Pierakstījās'), x('Authority from', 'Полномочия от', 'Pilnvaras no'), ...(acts ? [x('Change the role', 'Смена роли', 'Lomas maiņa'), x('Removal', 'Удаление', 'Noņemšana')] : [])],
    rows: now.map(([name, role, envs, last, source]): Row => ({
      cells: [
        { text: name, note: mail(name) },
        role,
        envs,
        synced
          ? name === STAFF.developer
            ? gone
            : active
          : name === STAFF.developer
            ? [{ text: `${last} EET`, part: true }, { text: x(`Deactivated ${AT.deactivated}`, `Деактивирован в ${AT.deactivated}`, `Deaktivizēts ${AT.deactivated}`), tone: 'over' }]
            : { text: `${last} EET`, part: true },
        source,
        ...(acts ? change(name, off) : []),
      ],
    })),
  });
  // The one invitation that is not a member yet, under the members.
  const open = (state: Cell, act: Cell): Block => ({
    kind: 'table',
    caption: x('1 invitation', '1 приглашение', '1 uzaicinājums'),
    head: [x('To', 'Кому', 'Kam'), t.role, x('State', 'Состояние', 'Stāvoklis'), x('Invitation', 'Приглашение', 'Uzaicinājums')],
    rows: [{ cells: [mail(STAFF.employee), { text: t.roles.operator, note: t.test }, state, act] }],
  });
  const headActs = { invite: x('Invite a member', 'Пригласить участника', 'Uzaicināt dalībnieku'), roles: { text: x('Roles and rights', 'Роли и права', 'Lomas un tiesības'), kind: 'quiet' as const } };
  // The list right after an act: what was done, by whom and when, over the members as they are now.
  const changed = (what: string, text: string, now: typeof people): AppSpec => ({ title, frame, actsAt: 'head', acts: headActs, top: [{ kind: 'notice', title: what, text }], blocks: [table({ now, acts: true })] });
  // The change of a role: a developer becomes an operator in Test. The way back swaps the two lists.
  const gains = rights(locale).filter((each) => each.roles.includes('operator') && !each.roles.includes('developer'));
  const losses = rights(locale).filter((each) => each.roles.includes('developer') && !each.roles.includes('operator'));
  const E = STAFF.member;
  const said = (all: number) => x(
    `${all - 1} of the ${all} members of ${ORG.name} can sign in. Each row names where that person's authority comes from.`,
    `В ${ORG.name} могут войти ${all - 1} из ${all} участников. В каждой строке указано, откуда у человека полномочия.`,
    `Organizācijā ${ORG.name} var pierakstīties ${all - 1} no ${all} dalībniekiem. Katrā rindā ir norādīts, no kurienes ir cilvēka pilnvaras.`,
  );
  const lead = said(people.length);
  const invitation = (last: [string, Cell | Cell[]]): Block => ({
    kind: 'facts',
    rows: [[x('To', 'Кому', 'Kam'), mail(STAFF.employee)], [t.role, t.roles.operator], [t.env, t.test], last, [x('Sent by', 'Кто отправил', 'Kas nosūtīja'), STAFF.admin]],
  });
  // back: the way back, from an operator in Test to a developer there again.
  const roleChange = (back: boolean): AppSpec => {
    const list = (label: string, said: string, all: typeof gains, refused = false): Block => ({ kind: 'rights', label, items: all.map((each) => ({ name: `${each.object}: ${each.action}`, said, refused })) });
    const [plus, minus] = back ? [losses, gains] : [gains, losses];
    return {
      title: back ? x(`Make ${E} a developer again?`, `Снова назначить разработчиком: ${E}?`, `Vai ${E} atkal būs izstrādātājs?`) : x(`Make ${E} an operator?`, `Назначить оператором: ${E}?`, `Vai ${E} būs operators?`),
      frame,
      lead: back
        ? x('The role in Test is operator now. The change takes effect at once, in Test only.', 'Сейчас роль в тестовой среде — оператор. Изменение действует сразу и только в тестовой среде.', 'Pašlaik loma testa vidē ir operators. Izmaiņa stājas spēkā uzreiz un tikai testa vidē.')
        : x('The role in Test is developer now. The change takes effect at once, in Test only.', 'Сейчас роль в тестовой среде — разработчик. Изменение действует сразу и только в тестовой среде.', 'Pašlaik loma testa vidē ir izstrādātājs. Izmaiņa stājas spēkā uzreiz un tikai testa vidē.'),
      blocks: [
        list(x(`Rights gained: ${plus.length}`, `Новые права: ${plus.length}`, `Iegūtās tiesības: ${plus.length}`), x('Gained', 'Появится', 'Iegūst'), plus),
        list(x(`Rights lost: ${minus.length}`, `Утраченные права: ${minus.length}`, `Zaudētās tiesības: ${minus.length}`), x('Lost', 'Пропадёт', 'Zaudē'), minus, true),
        {
          kind: 'facts',
          rows: [
            [t.live, x('Unchanged: no role there', 'Без изменений: роли там нет', 'Bez izmaiņām: tur lomas nav')],
            [x('What was done before', 'Что сделано раньше', 'Agrāk paveiktais'), x(`Stays as it is, in history under the name ${E}`, `Остаётся как есть, в истории под именем ${E}`, `Paliek kā ir, vēsturē ar vārdu ${E}`)],
            [x('Sessions', 'Сеансы', 'Sesijas'), x('Stay open. The next request already uses the new role.', 'Остаются открытыми. Следующий запрос уже идёт с новой ролью.', 'Paliek atvērtas. Nākamais pieprasījums jau izmanto jauno lomu.')],
          ],
        },
      ],
      acts: {
        confirm: {
          text: x('Change the role', 'Изменить роль', 'Mainīt lomu'),
          kind: 'primary',
          says: back
            ? x('In Test the operator rights end and the developer rights begin. The audit log gets an entry.', 'В тестовой среде права оператора прекращаются, права разработчика начинают действовать. В журнале аудита появится запись.', 'Testa vidē operatora tiesības beidzas, izstrādātāja tiesības sāk darboties. Audita žurnālā būs ieraksts.')
            : x('In Test the developer rights end and the operator rights begin. The audit log gets an entry.', 'В тестовой среде права разработчика прекращаются, права оператора начинают действовать. В журнале аудита появится запись.', 'Testa vidē izstrādātāja tiesības beidzas, operatora tiesības sāk darboties. Audita žurnālā būs ieraksts.'),
        },
        keep: {
          text: x('Keep the role', 'Оставить роль', 'Paturēt lomu'),
          kind: 'quiet',
          says: back ? x(`Nothing changes. ${E} stays an operator in Test.`, `Ничего не меняется. ${E} остаётся оператором в тестовой среде.`, `Nekas nemainās. ${E} paliek operators testa vidē.`) : x(`Nothing changes. ${E} stays a developer in Test.`, `Ничего не меняется. ${E} остаётся разработчиком в тестовой среде.`, `Nekas nemainās. ${E} paliek izstrādātājs testa vidē.`),
        },
      },
      events: back ? undefined : t.silence,
    };
  };
  // Old or offline, no member can be changed: every row says why.
  const heldList = (kind: 'stale' | 'offline') => {
    const now = kind === 'stale' ? before : people;
    return held(locale, w, kind, { title, frame, lead: said(now.length), actsAt: 'head', acts: headActs, blocks: [table({ acts: true, now, off: shared(locale)[kind].off })] }, SAID['D05-MEMBERS']);
  };
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title,
      frame,
      lead,
      actsAt: 'head',
      acts: headActs,
      blocks: [table({ acts: true }), open({ text: x('Expired', 'Истекло', 'Beidzies'), tone: 'over', note: d.yesterday }, { text: x('Open the invitation', 'Открыть приглашение', 'Atvērt uzaicinājumu'), href: w.to('invitation') })],
    }),
    'list-invited': () => ({
      title,
      frame,
      lead,
      actsAt: 'head',
      acts: headActs,
      blocks: [open({ text: x('Waits for an answer', 'Ждёт ответа', 'Gaida atbildi'), tone: 'open', note: x(`until ${d.until}`, `до ${d.until}`, `līdz ${d.until}`) }, { text: x('Withdraw', 'Отозвать', 'Atsaukt'), href: w.to('withdraw') }), table({ acts: true })],
    }),
    'role-changed': () =>
      changed(
        x(`${E} is an operator in Test`, `${E} — оператор в тестовой среде`, `${E} ir operators testa vidē`),
        x(`Changed by ${STAFF.admin} on ${d.now}. Rights gained in Test: ${gains.length}, lost: ${losses.length}. The change is in the audit log.`, `Изменено: ${STAFF.admin}, ${d.now}. Новых прав в тестовой среде: ${gains.length}, утраченных: ${losses.length}. Запись есть в журнале аудита.`, `Mainīja ${STAFF.admin}, ${d.now}. Testa vidē iegūtas tiesības: ${gains.length}, zaudētas: ${losses.length}. Ieraksts ir audita žurnālā.`),
        people.map(([name, role, ...rest]): (typeof people)[number] => [name, name === E ? t.roles.operator : role, ...rest]),
      ),
    removed: () =>
      changed(
        x(`${E} is no longer a member`, `${E} больше не участник`, `${E} vairs nav dalībnieks`),
        x(`Removed by ${STAFF.admin} on ${d.now}. The role in Test and every session here ended. Decisions stay in history under the same name.`, `Удаление: ${STAFF.admin}, ${d.now}. Роль в тестовой среде снята, все сеансы здесь завершены. Решения остаются в истории под тем же именем.`, `Noņēma ${STAFF.admin}, ${d.now}. Loma testa vidē ir noņemta, visas sesijas šeit beigtas. Lēmumi paliek vēsturē ar to pašu vārdu.`),
        before,
      ),
    stale: () => heldList('stale'),
    offline: () => heldList('offline'),
    invite: () => ({
      title: x('Invite a member', 'Приглашение участника', 'Dalībnieka uzaicināšana'),
      frame,
      lead: x('The person gets the role only after they accept the invitation and sign in.', 'Человек получит роль только после того, как примет приглашение и войдёт.', 'Cilvēks saņem lomu tikai tad, kad pieņem uzaicinājumu un pierakstās.'),
      events: { 'not-sent': x('No answer came', 'Ответа не было', 'Atbildes nebija') },
      blocks: [
        {
          kind: 'form',
          action: w.to('send'),
          submit: x('Send the invitation', 'Отправить приглашение', 'Nosūtīt uzaicinājumu'),
          cancel: { text: t.cancel, href: w.state('list'), kind: 'quiet' },
          fields: [
            { name: 'email', label: x('Email', 'Электронная почта', 'E-pasts'), type: 'email', value: mail(STAFF.employee), required: true, hint: x('The invitation works once, for this address only, for 7 days.', 'Приглашение действует один раз, только для этого адреса, 7 дней.', 'Uzaicinājums der vienreiz, tikai šai adresei, 7 dienas.') },
            {
              name: 'role',
              label: t.role,
              value: 'operator',
              options: [['admin', t.roles.admin], ['developer', t.roles.developer], ['operator', t.roles.operator], ['auditor', t.roles.auditor]],
              hint: x(
                `The approver role is not in this list: an administrator cannot give it. Only the owner, ${STAFF.owner}, gives the role that decides purchases.`,
                `Роли согласующего в этом списке нет: администратор не может её назначить. Роль, которая решает о покупках, назначает только владелец, ${STAFF.owner}.`,
                `Saskaņotāja lomas šajā sarakstā nav: administrators to nevar piešķirt. Lomu, kas lemj par pirkumiem, piešķir tikai īpašnieks, ${STAFF.owner}.`,
              ),
            },
            { name: 'env', label: t.env, value: 'test', options: [['test', t.test], ['live', t.live]], hint: x('The role holds in this environment only.', 'Роль действует только в этой среде.', 'Loma ir spēkā tikai šajā vidē.') },
          ],
        },
      ],
    }),
    'invite-not-sent': () => recall(locale, w, unsent(locale, w.pair, states.invite()), x('Withdraw: if the invitation was sent, its link stops working.', 'Отзыв: если приглашение ушло, его ссылка перестаёт работать.', 'Atsaukšana: ja uzaicinājums ir nosūtīts, tā saite pārstāj darboties.')),
    invited: () => ({
      title: x('Invitation sent', 'Приглашение отправлено', 'Uzaicinājums nosūtīts'),
      frame,
      lead: x('Nobody was added yet. The invited person has no access until they accept.', 'Пока никто не добавлен. До принятия приглашения доступа у человека нет.', 'Vēl neviens nav pievienots. Līdz uzaicinājuma pieņemšanai cilvēkam piekļuves nav.'),
      blocks: [invitation([x('Expires', 'Истекает', 'Beidzas'), [d.until, x('in 7 days', 'через 7 дней', 'pēc 7 dienām')]])],
      acts: { back: toMembers, withdraw: { text: x('Withdraw the invitation', 'Отозвать приглашение', 'Atsaukt uzaicinājumu'), kind: 'quiet' } },
    }),
    'invitation-withdrawn': () => ({
      title: x('The invitation is withdrawn', 'Приглашение отозвано', 'Uzaicinājums ir atsaukts'),
      frame,
      lead: x('Nobody can join with it any more: a link in a message no longer works.', 'Присоединиться по нему больше нельзя: ссылка в письме не работает.', 'Ar to vairs nevar pievienoties: saite vēstulē nedarbojas.'),
      blocks: [invitation([x('Withdrawn', 'Отозвано', 'Atsaukts'), [d.now, STAFF.admin]])],
      acts: { resend: { text: x('Invite again', 'Пригласить снова', 'Uzaicināt atkal'), kind: 'quiet' }, back: toMembers },
    }),
    'invite-expired': () => ({
      title: x('The invitation expired', 'Срок приглашения истёк', 'Uzaicinājuma termiņš beidzās'),
      frame,
      lead: x('Nobody joined and no access was given. The link in the message no longer works.', 'Никто не присоединился, доступ не выдан. Ссылка из письма больше не действует.', 'Neviens nepievienojās, un piekļuve nav piešķirta. Saite no vēstules vairs nedarbojas.'),
      blocks: [invitation([x('Expired', 'Истекло', 'Beidzās'), d.yesterday])],
      acts: { resend: x('Invite again', 'Пригласить заново', 'Uzaicināt vēlreiz') },
    }),
    'role-edit': () => ({
      title: x('Change a role', 'Изменение роли', 'Lomas maiņa'),
      frame,
      lead: x('Choose the new role. The next page names every right gained and lost, and nothing changes before you confirm it.', 'Выберите новую роль. На следующей странице перечислены все новые и утраченные права, и до вашего подтверждения ничего не меняется.', 'Izvēlieties jauno lomu. Nākamajā lapā ir nosauktas visas iegūtās un zaudētās tiesības, un līdz jūsu apstiprinājumam nekas nemainās.'),
      blocks: [
        {
          kind: 'form',
          action: w.to('review'),
          submit: x('See what changes', 'Показать, что изменится', 'Rādīt, kas mainīsies'),
          cancel: { text: t.cancel, href: w.state('list'), kind: 'quiet' },
          fields: [
            { name: 'member', label: x('Member', 'Участник', 'Dalībnieks'), value: E, readonly: true, hint: x('A role that a group of the directory gives is changed in the directory.', 'Роль, которую даёт группа каталога, меняют в каталоге.', 'Lomu, ko dod kataloga grupa, maina katalogā.') },
            { name: 'env', label: t.env, value: 'test', options: [['test', t.test], ['live', t.live]], hint: x('The role holds in this environment only.', 'Роль действует только в этой среде.', 'Loma darbojas tikai šajā vidē.') },
            {
              name: 'role',
              label: x('New role', 'Новая роль', 'Jaunā loma'),
              value: 'operator',
              options: [['admin', t.roles.admin], ['developer', t.roles.developer], ['operator', t.roles.operator], ['auditor', t.roles.auditor]],
              hint: x(`Only the owner, ${STAFF.owner}, gives the roles of owner and approver.`, `Роли владельца и согласующего даёт только владелец, ${STAFF.owner}.`, `Īpašnieka un saskaņotāja lomu piešķir tikai īpašnieks ${STAFF.owner}.`),
            },
          ],
        },
      ],
    }),
    'role-confirm': () => roleChange(false),
    'role-back-confirm': () => roleChange(true),
    'role-not-sent': () =>
      silent(locale, w, {
        object: E,
        frame,
        request: x('Make this member an operator in Test', 'Назначить оператором в тестовой среде', 'Iecelt par operatoru testa vidē'),
        by: STAFF.admin,
        known: [t.role, x('Developer in Test', 'Разработчик в тестовой среде', 'Izstrādātājs testa vidē')],
        back: x('If it arrived, the former role comes back.', 'Если запрос дошёл, прежняя роль возвращается.', 'Ja tas ir saņemts, iepriekšējā loma tiek atjaunota.'),
        kind: 'primary',
      }),
    'remove-not-sent': () =>
      silent(locale, w, {
        object: E,
        frame,
        request: x('Remove from the members', 'Удалить из участников', 'Noņemt no dalībniekiem'),
        by: STAFF.admin,
        known: [x('Membership', 'Участие', 'Dalība'), x('In the list, active', 'В списке, активен', 'Sarakstā, aktīvs')],
        back: x('If it arrived, the member is in the list again, with the role of before.', 'Если запрос дошёл, участник снова в списке, с прежней ролью.', 'Ja tas ir saņemts, dalībnieks atkal ir sarakstā, ar iepriekšējo lomu.'),
      }),
    'request-withdrawn': () => takenBack(locale, states.list()),
    'remove-confirm': () => ({
      title,
      frame,
      lead,
      blocks: [table()],
      dialog: {
        title: x(`Remove ${E}?`, `Удалить участника ${E}?`, `Noņemt dalībnieku ${E}?`),
        text: x('This needs the right members.manage. The person can be invited again later.', 'Для этого нужно право members.manage. Позже человека можно пригласить снова.', 'Tam vajadzīgas tiesības members.manage. Vēlāk cilvēku var uzaicināt atkal.'),
        ends: [
          [x('Role and sessions', 'Роль и сеансы', 'Loma un sesijas'), x('The role in Test and every session here end at once', 'Роль в тестовой среде и все сеансы здесь прекращаются сразу', 'Loma testa vidē un visas sesijas šeit beidzas uzreiz')],
          [x('The personal workspace', 'Личный кабинет', 'Personīgais kabinets'), x(`Not touched: it and its agents do not belong to ${ORG.name}`, `Не затрагивается: он и его агенты не принадлежат ${ORG.name}`, `Netiek skarts: tas un tā aģenti nepieder ${ORG.name}`)],
          [x('Connected services', 'Подключённые сервисы', 'Pievienotie pakalpojumi'), x('Keep working', 'Работают дальше', 'Turpina darboties')],
          [x('Decisions and changes', 'Решения и изменения', 'Lēmumi un izmaiņas'), x('Stay in history under the same name', 'Остаются в истории под тем же именем', 'Paliek vēsturē ar to pašu vārdu')],
        ],
      },
      acts: {
        confirm: { text: x('Remove the member', 'Удалить участника', 'Noņemt dalībnieku'), kind: 'ink', says: x('Sign-in to this organization stops at once. A new invitation is the only way back.', 'Вход в эту организацию прекращается сразу. Вернуться можно только по новому приглашению.', 'Pierakstīšanās šajā organizācijā beidzas uzreiz. Atgriezties var tikai ar jaunu uzaicinājumu.') },
        keep: { text: x('Keep the member', 'Оставить участника', 'Paturēt dalībnieku'), says: x(`Nothing changes. ${E} stays a developer in Test.`, `Ничего не меняется. ${E} остаётся разработчиком в тестовой среде.`, `Nekas nemainās. ${E} paliek izstrādātājs testa vidē.`), focus: true },
      },
      events: t.silence,
    }),
    'last-owner': () => ({
      title: x('The last owner stays', 'Последний владелец остаётся', 'Pēdējais īpašnieks paliek'),
      frame,
      lead: x(
        `${STAFF.owner} is the only owner of ${ORG.name}, so this account cannot be removed or given a lower role. Nothing was changed.`,
        `${STAFF.owner} — единственный владелец ${ORG.name}, поэтому эту учётную запись нельзя удалить или понизить в роли. Ничего не изменено.`,
        `${STAFF.owner} ir vienīgais ${ORG.name} īpašnieks, tāpēc šo kontu nevar noņemt vai pazemināt lomā. Nekas nav mainīts.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Owners now', 'Владельцев сейчас', 'Īpašnieku pašlaik'), '1'],
            [x('To change this', 'Чтобы это изменить', 'Lai to mainītu'), x(`The owner, ${STAFF.owner}, gives the owner role to another member first. An administrator cannot give it.`, `Сначала владелец, ${STAFF.owner}, даёт роль владельца другому участнику. Администратор дать её не может.`, `Vispirms īpašnieks ${STAFF.owner} piešķir īpašnieka lomu citam dalībniekam. Administrators to piešķirt nevar.`)],
          ],
        },
      ],
      acts: { back: toMembers },
    }),
    'directory-managed': () => ({
      title: x('Members from the directory', 'Участники из каталога', 'Dalībnieki no kataloga'),
      frame,
      lead: x(
        'Three of the five members come from the company directory through SCIM, with the role of their group. What the directory controls cannot be changed here.',
        'Трое из пяти участников приходят из каталога компании по SCIM, с ролью своей группы. То, чем управляет каталог, здесь изменить нельзя.',
        'Trīs no pieciem dalībniekiem nāk no uzņēmuma kataloga ar SCIM, ar savas grupas lomu. To, ko pārvalda katalogs, šeit mainīt nevar.',
      ),
      actsAt: 'head',
      acts: { directory: x('Open directory settings', 'Настройки каталога', 'Kataloga iestatījumi'), agents: { text: x('Service agents and curators', 'Служебные агенты и кураторы', 'Dienesta aģenti un kuratori'), kind: 'quiet' } },
      top: [
        {
          kind: 'notice',
          text: x('To add a person, change a role or deactivate an account, change the group in the directory.', 'Чтобы добавить человека, изменить роль или деактивировать учётную запись, измените группу в каталоге.', 'Lai pievienotu cilvēku, mainītu lomu vai deaktivizētu kontu, mainiet grupu katalogā.'),
        },
      ],
      blocks: [
        table({ synced: true }),
        {
          kind: 'facts',
          rows: [
            [x('Set in the directory', 'Задаётся в каталоге', 'Nosaka katalogs'), x('Who is in a group, the role each group gives, deactivation', 'Кто входит в группу, роль каждой группы, деактивация', 'Kas ir grupā, katras grupas loma, deaktivizēšana')],
            [x('Set here', 'Задаётся здесь', 'Nosaka šeit'), x('Members who came by invitation, and the local account of the owner, which works when the directory does not answer', 'Участники по приглашению и локальная учётная запись владельца: она работает, когда каталог не отвечает', 'Dalībnieki ar uzaicinājumu un īpašnieka vietējais konts, kas darbojas, kad katalogs neatbild')],
            [x('Last synchronization', 'Последняя синхронизация', 'Pēdējā sinhronizācija'), [t.day(AT.deactivated), x('47 min ago', '47 мин назад', 'pirms 47 min')]],
            [x('What it changed', 'Что она изменила', 'Ko tā mainīja'), x(`Deactivated ${STAFF.developer}. His sessions ended and his role is not in force.`, `Деактивирован ${STAFF.developer}. Его сеансы завершены, роль не действует.`, `Deaktivizēts ${STAFF.developer}. Viņa sesijas ir beigtas, un loma nav spēkā.`)],
          ],
        },
      ],
    }),
    deactivated: () => ({
      title: x(`${STAFF.developer} is deactivated`, `${STAFF.developer} деактивирован`, `${STAFF.developer} ir deaktivizēts`),
      frame,
      lead: x(
        `The company directory deactivated this account on ${t.day(AT.deactivated)}. Nothing was deleted.`,
        `Каталог компании деактивировал эту учётную запись ${t.day(AT.deactivated)}. Ничего не удалено.`,
        `Uzņēmuma katalogs šo kontu deaktivizēja ${t.day(AT.deactivated)}. Nekas nav dzēsts.`,
      ),
      actsAt: 'head',
      marks: [
        [x('Source of authority', 'Источник полномочий', 'Pilnvaru avots'), `${directory}, SCIM`],
        [x('Sessions', 'Сеансы', 'Sesijas'), { text: x('Ended', 'Завершены', 'Beigtas'), tone: 'over' }],
        [x('Decisions', 'Решения', 'Lēmumi'), { text: x('Kept in history', 'Остаются в истории', 'Paliek vēsturē'), tone: 'held' }],
      ],
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('The agent Courier lost its curator', 'Агент Courier остался без куратора', 'Aģents Courier palika bez kuratora'),
          text: x(`${STAFF.developer} answered for it until ${t.day(AT.deactivated)}. Writing and booking stop until another person accepts it.`, `${STAFF.developer} отвечал за него до ${t.day(AT.deactivated)}. Запись и бронирование остановлены, пока агента не примет другой человек.`, `${STAFF.developer} par to atbildēja līdz ${t.day(AT.deactivated)}. Rakstīšana un rezervēšana ir apturēta, līdz aģentu pieņem cits cilvēks.`),
        },
      ],
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Suspended', 'Приостановлено', 'Apturēts'),
              status: { text: x(`Since ${t.day(AT.deactivated)}`, `С ${t.day(AT.deactivated)}`, `Kopš ${t.day(AT.deactivated)}`), tone: 'alert' },
              rows: [
                [x('Sign-in', 'Вход', 'Pierakstīšanās'), x('Refused', 'Отклоняется', 'Tiek noraidīta')],
                [x('Open sessions', 'Открытые сеансы', 'Atvērtās sesijas'), x('All ended', 'Все завершены', 'Visas beigtas')],
                [t.role, x('Developer in Test: not in force', 'Разработчик в тестовой среде: не действует', 'Izstrādātājs testa vidē: nav spēkā')],
                [x('Writing and booking by Courier', 'Запись и бронирование агента Courier', 'Courier rakstīšana un rezervēšana'), x('Wait for a new curator', 'Ждут нового куратора', 'Gaida jaunu kuratoru')],
              ],
            },
            {
              title: x('Keeps working', 'Продолжает работать', 'Turpina darboties'),
              status: { text: x('Unchanged', 'Без изменений', 'Bez izmaiņām'), tone: 'held' },
              rows: [
                [x('Connected services', 'Подключённые сервисы', 'Pievienotie pakalpojumi'), `${SERVICES.stores.name}, ${SERVICES.air.name}`],
                [x('Published manifests', 'Опубликованные манифесты', 'Publicētie manifesti'), x('In force', 'Действуют', 'Spēkā')],
                [x('His decisions and changes', 'Его решения и изменения', 'Viņa lēmumi un izmaiņas'), x('In history under his name', 'В истории под его именем', 'Vēsturē ar viņa vārdu')],
                [x('Reading by Courier', 'Чтение агентом Courier', 'Courier lasīšana'), x('As before', 'Как раньше', 'Kā iepriekš')],
              ],
            },
          ],
        },
        {
          kind: 'history',
          items: [
            { time: `${AT.deactivated} EET`, who: directory, what: x('Deactivated the account through SCIM.', 'Деактивировал учётную запись по SCIM.', 'Deaktivizēja kontu ar SCIM.') },
            {
              time: `${AT.deactivated} EET`,
              who: 'PactLatch',
              what: x(
                'Ended every session of the account, suspended its role and put Courier in the queue of agents without a curator.',
                'Завершил все сеансы учётной записи, приостановил её роль и поставил Courier в очередь агентов без куратора.',
                'Beidza visas konta sesijas, apturēja tā lomu un ielika Courier rindā pie aģentiem bez kuratora.',
              ),
            },
          ],
        },
      ],
      acts: { agents: x('Agents without a curator', 'Агенты без куратора', 'Aģenti bez kuratora'), back: toMembers },
    }),
  };
  return states[state]?.();
};

const roles: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const frame = o.frame();
  // The holders of a right as one phrase: the first word keeps its capital.
  const holders = (list: Role[]) => list.map((id, n) => (n ? t.roles[id].toLowerCase() : t.roles[id])).join(', ');
  const toRoles = { text: x('Back to roles', 'К списку ролей', 'Atpakaļ pie lomām'), kind: 'quiet' as const };
  const states: Record<string, () => AppSpec> = {
    matrix: () => {
      const role = (name: string, does: string, href?: string): Row => ({ cells: [{ text: name, href }, does] });
      const list = rights(locale);
      const objects = [...new Set(list.map((each) => each.object))];
      const clear = { text: x('Show every right', 'Показать все права', 'Rādīt visas tiesības'), href: w.state('matrix'), kind: 'quiet' as const };
      return {
        title: x('Roles', 'Роли', 'Lomas'),
        frame,
        lead: x(
          `7 roles in ${ORG.name}. Every right is listed once, with its object, its action and the roles that hold it. A person can hold more than one role, except the pairs named below.`,
          `В ${ORG.name} 7 ролей. Каждое право названо один раз: объект, действие и роли, у которых оно есть. У человека может быть несколько ролей, кроме пар, названных ниже.`,
          `Organizācijā ${ORG.name} ir 7 lomas. Katras tiesības nosauktas vienreiz: objekts, darbība un lomas, kam tās ir. Cilvēkam var būt vairākas lomas, izņemot zemāk nosauktos pārus.`,
        ),
        top: [
          {
            kind: 'notice',
            title: x('Managing a connection is not a right to buy', 'Управление подключением не даёт права покупать', 'Savienojuma pārvaldība nedod tiesības pirkt'),
            text: x(
              'An administrator of a connection does not inherit the right to approve a purchase. That right comes from the approver role alone, and only the owner gives that role.',
              'Администратор подключения не наследует право одобрять покупку. Это право даёт только роль согласующего, и назначает её только владелец.',
              'Savienojuma administrators nemanto tiesības apstiprināt pirkumu. Šīs tiesības dod tikai saskaņotāja loma, un to piešķir tikai īpašnieks.',
            ),
          },
        ],
        blocks: [
          {
            kind: 'table',
            caption: x('The 7 roles and what each is for', '7 ролей и для чего каждая', '7 lomas un kam katra domāta'),
            head: [t.role, x('What it is for', 'Для чего она', 'Kam tā domāta')],
            rows: [
              role(t.roles.owner, x('Answers for the organization: write, production and the roles of owner and approver.', 'Отвечает за организацию: запись, рабочая среда, роли владельца и согласующего.', 'Atbild par organizāciju: rakstīšana, darba vide, īpašnieka un saskaņotāja lomas.')),
              role(t.roles.admin, x('Runs services, policies, members and keys.', 'Ведёт сервисы, политики, участников и ключи.', 'Pārvalda pakalpojumus, politikas, dalībniekus un atslēgas.'), w.to('open')),
              role(t.roles.developer, x('Connects and tests services in the environment the role is given for.', 'Подключает и тестирует сервисы в той среде, для которой дана роль.', 'Pievieno un testē pakalpojumus vidē, kurai loma ir piešķirta.')),
              role(t.roles.approver, x('Decides the offers that need a person. Changes no settings.', 'Решает по предложениям, которым нужен человек. Настройки не меняет.', 'Lemj par piedāvājumiem, kam vajadzīgs cilvēks. Iestatījumus nemaina.')),
              role(t.roles.operator, x('Watches operations and recovers them. Changes no settings.', 'Следит за операциями и восстанавливает их. Настройки не меняет.', 'Uzrauga operācijas un tās atkopj. Iestatījumus nemaina.')),
              role(t.roles.auditor, x('Reads the records and exports them. Changes nothing.', 'Читает записи и выгружает их. Ничего не меняет.', 'Lasa ierakstus un eksportē tos. Neko nemaina.')),
              role(t.roles.service, x('A program, never a person: makes its own calls only.', 'Программа, а не человек: делает только свои вызовы.', 'Programma, nevis cilvēks: veic tikai savus izsaukumus.')),
            ],
          },
          {
            kind: 'filter',
            label: x('Filter the rights', 'Фильтр прав', 'Tiesību filtrs'),
            fields: [{ name: 'object', label: x('Object', 'Объект', 'Objekts'), options: [['', x('Every object', 'Все объекты', 'Visi objekti')], ...objects.map((name): [string, string] => [name, name])] }],
            said: x('Rights shown: {n} of {all}', 'Показано прав: {n} из {all}', 'Rāda tiesības: {n} no {all}'),
            clear,
            none: { title: x('No right matches', 'Подходящих прав нет', 'Atbilstošu tiesību nav'), text: x('No role holds a right for this object.', 'Ни одна роль не имеет прав на этот объект.', 'Nevienai lomai nav tiesību uz šo objektu.'), action: clear },
          },
          {
            kind: 'table',
            caption: x('Every right once. It holds in Test and in Live unless the row says otherwise.', 'Каждое право один раз. Оно действует в тестовой и рабочей среде, если в строке не сказано иное.', 'Katras tiesības vienreiz. Tās ir spēkā testa un darba vidē, ja rindā nav teikts citādi.'),
            head: [x('What it allows', 'Что разрешает', 'Ko atļauj'), x('Right', 'Право', 'Tiesības'), x('Roles', 'Роли', 'Lomas')],
            rows: list.map((each): Row => ({ cells: [{ text: each.action, note: each.object }, { text: each.key, code: true }, { text: holders(each.roles), note: each.scope }], keys: { object: each.object } })),
          },
          {
            kind: 'table',
            caption: x('Pairs one person cannot hold or do together', 'Пары, которые один человек не может совмещать', 'Pāri, ko viens cilvēks nevar apvienot'),
            head: [x('Cannot be combined', 'Нельзя совмещать', 'Nevar apvienot'), x('Why', 'Почему', 'Kāpēc')],
            rows: [
              { cells: [x('Author of a policy change and its second person', 'Автор изменения политики и его второй человек', 'Politikas izmaiņas autors un tās otrs cilvēks'), x('Nobody approves their own sensitive change.', 'Никто не согласует собственное чувствительное изменение.', 'Neviens nesaskaņo pats savu sensitīvu izmaiņu.')] },
              { cells: [x('First and second decision on one offer', 'Первое и второе решение по одному предложению', 'Pirmais un otrais lēmums par vienu piedāvājumu'), x('Two decisions mean two different people.', 'Два решения — это два разных человека.', 'Divi lēmumi nozīmē divus dažādus cilvēkus.')] },
              { cells: [x('Administrator and approver in one environment', 'Администратор и согласующий в одной среде', 'Administrators un saskaņotājs vienā vidē'), x('Who sets the policy does not decide purchases under it.', 'Кто задаёт политику, не решает о покупках по ней.', 'Kas nosaka politiku, nelemj par pirkumiem saskaņā ar to.')] },
              { cells: [x('Auditor and administrator, developer or operator', 'Аудитор и администратор, разработчик или оператор', 'Auditors un administrators, izstrādātājs vai operators'), x('Who checks the log does not change what it records.', 'Кто проверяет журнал, не меняет то, что в него попадает.', 'Kas pārbauda žurnālu, nemaina to, ko tas ieraksta.')] },
              { cells: [x('Service principal and any role of a person', 'Служебная учётная запись и любая роль человека', 'Pakalpojuma konts un jebkura cilvēka loma'), x('A program is never counted as a person who decides.', 'Программа никогда не считается человеком, который решает.', 'Programma nekad netiek uzskatīta par cilvēku, kurš lemj.')] },
            ],
          },
          {
            kind: 'facts',
            rows: [
              [x('Not roles of an organization', 'Не роли организации', 'Nav organizācijas lomas'), x('Moderating registrations and appeals belongs to the site, handling support cases to PactLatch cloud.', 'Регистрации и апелляции модерирует сам сайт, обращения в поддержку ведёт облако PactLatch.', 'Reģistrācijas un apelācijas moderē pati vietne, atbalsta pieteikumus vada PactLatch mākonis.')],
            ],
          },
        ],
      };
    },
    role: () => {
      const has = rights(locale).filter((each) => each.roles.includes('admin'));
      const not = rights(locale).filter((each) => !each.roles.includes('admin'));
      return {
        title: t.roles.admin,
        frame,
        lead: x('Runs the connections, the rules and the members of the organization. It does not buy, and it does not switch on write or production.', 'Ведёт подключения, правила и участников организации. Не покупает и не включает ни запись, ни рабочую среду.', 'Pārvalda organizācijas savienojumus, noteikumus un dalībniekus. Nepērk un neieslēdz ne rakstīšanu, ne darba vidi.'),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Held by', 'У кого', 'Kam ir'), STAFF.admin],
              [x('Scope', 'Область', 'Tvērums'), x(`${ORG.name}: Test and Live`, `${ORG.name}: тест и рабочая среда`, `${ORG.name}: tests un darba vide`)],
              [x('Given by', 'Кто назначил', 'Kas piešķīra'), STAFF.owner],
            ],
          },
          { kind: 'rights', label: x(`Rights of an administrator: ${has.length}`, `Права администратора: ${has.length}`, `Administratora tiesības: ${has.length}`), items: has.map((each) => ({ name: `${each.object}: ${each.action}`, said: x('Allowed', 'Разрешено', 'Atļauts') })) },
          { kind: 'rights', label: x(`Not given with this role: ${not.length}`, `С этой ролью не даются: ${not.length}`, `Ar šo lomu netiek dotas: ${not.length}`), items: not.map((each) => ({ name: `${each.object}: ${each.action}`, said: holders(each.roles), refused: true })) },
        ],
        acts: { back: toRoles },
      };
    },
    'same-decision': () => {
      const denied: Cell = { text: x('Denied', 'Отказано', 'Atteikts'), tone: 'over' };
      const why: Cell = { text: 'permission_missing', code: true, note: x('the role has no right self.decide', 'у роли нет права self.decide', 'lomai nav tiesību self.decide') };
      const place = (name: string, how: string): Row => ({ cells: [{ text: name, note: how }, denied, why] });
      return {
        title: x('One right, checked in three places', 'Одно право, три места проверки', 'Vienas tiesības, trīs pārbaudes vietas'),
        frame,
        lead: x('A role gives what it names and nothing more. The interface, the API and the audit log read the same right, so they give one decision with one reason.', 'Роль даёт только то, что в ней названо. Интерфейс, API и журнал аудита читают одно и то же право, поэтому решение и причина везде одни.', 'Loma dod tikai to, kas tajā nosaukts. Saskarne, API un audita žurnāls lasa vienas un tās pašas tiesības, tāpēc lēmums un iemesls visur ir viens.'),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [t.role, [t.roles.admin, STAFF.admin]],
              [x('Object', 'Объект', 'Objekts'), [x(`Offer of ${SERVICES.air.name}`, `Предложение ${SERVICES.air.name}`, `${SERVICES.air.name} piedāvājums`), { text: IDS.offer, code: true }]],
              [x('Action', 'Действие', 'Darbība'), x('Approve the purchase', 'Одобрить покупку', 'Apstiprināt pirkumu')],
              [x('Scope', 'Область', 'Tvērums'), x(`${ORG.name}, Test, ${SERVICES.air.name}`, `${ORG.name}, тест, ${SERVICES.air.name}`, `${ORG.name}, tests, ${SERVICES.air.name}`)],
              [x('Right needed', 'Нужное право', 'Vajadzīgās tiesības'), { text: 'self.decide', code: true }],
            ],
          },
          {
            kind: 'table',
            caption: x('What each place answers for this role', 'Что отвечает каждое место для этой роли', 'Ko katra vieta atbild šai lomai'),
            head: [x('Where', 'Где', 'Kur'), x('Decision', 'Решение', 'Lēmums'), t.reason],
            rows: [
              place(x('Interface', 'Интерфейс', 'Saskarne'), x('the button is off with the reason beside it, and it sends no request', 'кнопка отключена, причина написана рядом, запрос не отправляется', 'poga ir izslēgta, iemesls rakstīts blakus, un pieprasījums netiek sūtīts')),
              place('API', x(`the request of ${AT.refusedBuy} EET got status 403 with the reason in the body`, `запрос в ${AT.refusedBuy} EET получил статус 403 с причиной в теле ответа`, `pieprasījums ${AT.refusedBuy} EET saņēma statusu 403 ar iemeslu atbildes pamattekstā`)),
              place(x('Audit log', 'Журнал аудита', 'Audita žurnāls'), x(`one entry, of the API request of ${AT.refusedBuy} EET`, `одна запись: о запросе к API в ${AT.refusedBuy} EET`, `viens ieraksts: par API pieprasījumu ${AT.refusedBuy} EET`)),
            ],
          },
          { kind: 'head', text: x('The same rule beyond this purchase', 'То же правило вне этой покупки', 'Tas pats noteikums ārpus šī pirkuma') },
          {
            kind: 'facts',
            rows: [
              [
                x('An agent at a service', 'Агент в сервисе', 'Aģents pakalpojumā'),
                x('Does only what was granted and what the service allows, both at once. A wider role there adds nothing.', 'Делает только то, что и поручено, и разрешено сервисом. Более широкая роль там ничего не добавляет.', 'Dara tikai to, kas ir gan uzticēts, gan pakalpojumā atļauts. Plašāka loma tur neko nepievieno.'),
              ],
              [
                x('Who may accept the agent Courier', 'Кто может принять агента Courier', 'Kas var pieņemt aģentu Courier'),
                [holders(['owner', 'admin']), { text: 'org_agents.manage', code: true }, { text: x('Open the handover of Courier', 'Открыть передачу Courier', 'Atvērt Courier nodošanu'), href: w.to('handover') }],
              ],
              [
                x('Connections of a person', 'Подключения человека', 'Cilvēka savienojumi'),
                [x('Decided by that person, in another workspace. No role here reaches them.', 'Решает сам человек, в другом кабинете. Ни одна роль здесь их не касается.', 'Lemj pats cilvēks citā kabinetā. Neviena loma šeit uz tiem neattiecas.'), { text: x('See them by service', 'Посмотреть по сервисам', 'Skatīt pa pakalpojumiem'), href: w.to('by-site') }],
              ],
            ],
          },
        ],
        acts: { back: toRoles },
      };
    },
  };
  return states[state]?.();
};

const policies: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const frame = o.frame();
  const title = x('Policies', 'Политики', 'Politikas');
  const days = {
    v6: x('15 Dec 2026, 10:20 EET', '15 декабря 2026, 10:20 EET', '2026. gada 15. decembrī, 10:20 EET'),
    v5: x('3 Dec 2026, 09:15 EET', '3 декабря 2026, 09:15 EET', '2026. gada 3. decembrī, 09:15 EET'),
    v4: x('2 Dec 2026, 16:40 EET', '2 декабря 2026, 16:40 EET', '2026. gada 2. decembrī, 16:40 EET'),
    v3: x('20 Nov 2026, 11:05 EET', '20 ноября 2026, 11:05 EET', '2026. gada 20. novembrī, 11:05 EET'),
    v2: x('12 Nov 2026, 14:30 EET', '12 ноября 2026, 14:30 EET', '2026. gada 12. novembrī, 14:30 EET'),
    v1: x('4 Nov 2026, 12:00 EET', '4 ноября 2026, 12:00 EET', '2026. gada 4. novembrī, 12:00 EET'),
  };
  const rollback = x('Rollback: the content of version 3 again', 'Откат: снова содержание версии 3', 'Atritināšana: atkal 3. versijas saturs');
  const over: Cell = { text: t.replaced, tone: 'over' };
  const by = (author: string, second: string): Cell => ({ text: author, note: second });
  const alone = x('rollback: no second person', 'откат: без второго человека', 'atritināšana: bez otra cilvēka');
  type Publication = [version: number, time: string, people: Cell, what: string];
  const publications: Publication[] = [
    [6, days.v6, by(STAFF.owner, STAFF.admin), x(`Limit per operation: ${lim(locale)}`, `Предел на одну операцию: ${lim(locale)}`, `Robeža vienai operācijai: ${lim(locale)}`)],
    [5, days.v5, { text: STAFF.owner, note: alone }, rollback],
    [4, days.v4, by(STAFF.admin, STAFF.owner), x('Equipment issued without a person', 'Выдача оборудования без человека', 'Aprīkojuma izsniegšana bez cilvēka')],
    [3, days.v3, by(STAFF.admin, STAFF.owner), x('Two people decide wider rights', 'Расширение прав решают двое', 'Plašākas tiesības lemj divi')],
    [2, days.v2, by(STAFF.owner, STAFF.admin), x('Denial of passing a grant on', 'Запрет передавать поручение дальше', 'Aizliegums nodot pilnvarojumu tālāk')],
    [1, days.v1, { text: STAFF.owner, note: x('first version: no second person', 'первая версия: без второго человека', 'pirmā versija: bez otra cilvēka') }, x('A person approves every write', 'Каждую запись согласует человек', 'Katru rakstīšanu saskaņo cilvēks')],
  ];
  const seventh: Publication = [POLICY.draft, when(locale).now, by(STAFF.admin, STAFF.owner), x(`Extra consent above ${thr(locale)}`, `Дополнительное согласие свыше ${thr(locale)}`, `Papildu piekrišana virs ${thr(locale)}`)];
  const eighth: Publication = [POLICY.draft + 1, t.day('14:20'), { text: STAFF.owner, note: alone }, x('Rollback: the content of version 6 again', 'Откат: снова содержание версии 6', 'Atritināšana: atkal 6. versijas saturs')];
  const published = (more: Publication[], way: Pick<AppSpec, 'acts' | 'extra'>): AppSpec => ({
    title: x('Publication history', 'История публикаций', 'Publicēšanas vēsture'),
    crumb: POLICY.name,
    frame: more.length ? o.frame(STAFF.owner) : frame,
    lead: x(
      'Each publication is a new version, and a rollback is one too. Version 5 published the content of version 3 again, and version 4 stays in this list.',
      'Каждая публикация — новая версия, и откат тоже. Версия 5 снова опубликовала содержание версии 3, а версия 4 осталась в этом списке.',
      'Katra publicēšana ir jauna versija, un atritināšana arī. 5. versija vēlreiz publicēja 3. versijas saturu, un 4. versija paliek šajā sarakstā.',
    ),
    blocks: [
      {
        kind: 'table',
        caption: x(`${6 + more.length} publications in Test, newest first`, `Публикаций в тестовой среде: ${6 + more.length}, сначала новые`, `Publicēšanas testa vidē: ${6 + more.length}, jaunākās vispirms`),
        head: [x('Version', 'Версия', 'Versija'), x('Published', 'Опубликована', 'Publicēta'), x('Author, second', 'Автор, второй', 'Autors, otrs'), x('What it did', 'Что она сделала', 'Ko tā izdarīja')],
        rows: [...more, ...publications].map(([version, time, people, what]): Row => ({ cells: [t.version(version), time, people, what] })),
      },
    ],
    ...way,
  });
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title,
      frame,
      lead: x(
        `Version ${POLICY.published} of ${t.policy} decides in Test now. Version ${POLICY.draft} is a draft and decides nothing.`,
        `Сейчас в тестовой среде решения принимает версия ${POLICY.published} политики ${t.policy}. Версия ${POLICY.draft} — черновик и ничего не решает.`,
        `Testa vidē pašlaik lemj politikas ${t.policy} ${POLICY.published}. versija. ${POLICY.draft}. versija ir melnraksts un neko nelemj.`,
      ),
      actsAt: 'head',
      acts: { open: x('Open the draft', 'Открыть черновик', 'Atvērt melnrakstu'), history: { text: x('Publication history', 'История публикаций', 'Publicēšanas vēsture'), kind: 'quiet' } },
      blocks: [
        {
          kind: 'table',
          caption: x(`Versions of ${t.policy}, newest first`, `Версии политики ${t.policy}, сначала новые`, `Politikas ${t.policy} versijas, jaunākās vispirms`),
          head: [x('Version', 'Версия', 'Versija'), x('State', 'Состояние', 'Stāvoklis'), t.author, x('Time', 'Время', 'Laiks')],
          rows: [
            { cells: [t.version(7), { text: t.draft, tone: 'open' }, { text: STAFF.admin, part: true }, t.day(AT.draft)] },
            { cells: [t.version(6), { text: t.inForce, tone: 'lit' }, { text: STAFF.owner, part: true }, days.v6] },
            { cells: [{ text: t.version(5), note: rollback }, over, { text: STAFF.owner, part: true }, days.v5] },
            { cells: [t.version(4), over, { text: STAFF.admin, part: true }, days.v4] },
          ],
        },
      ],
    }),
    history: () =>
      published([], {
        acts: { open: x('Compare with the draft', 'Сравнить с черновиком', 'Salīdzināt ar melnrakstu') },
        extra: [{ text: x('Back to versions', 'К списку версий', 'Atpakaļ pie versijām'), href: w.state('list'), kind: 'quiet' }],
      }),
    'history-published': () => published([seventh], { acts: { back: { text: x('Back to version 7', 'К версии 7', 'Atpakaļ pie 7. versijas'), kind: 'quiet' } } }),
    'history-rolled-back': () => published([eighth, seventh], { acts: { back: { text: x('Back to version 8', 'К версии 8', 'Atpakaļ pie 8. versijas'), kind: 'quiet' } } }),
    empty: () => ({
      title,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('Only the default policy exists', 'Есть только политика по умолчанию', 'Ir tikai noklusējuma politika'),
          text: x(
            'It allows reading and asks a person to approve every write. A policy of your own starts as a draft and decides nothing until it is published.',
            'Она разрешает чтение и требует, чтобы каждую запись одобрил человек. Ваша политика начинается с черновика и ничего не решает, пока не опубликована.',
            'Tā atļauj lasīšanu un prasa, lai katru rakstīšanu saskaņo cilvēks. Jūsu politika sākas kā melnraksts un neko nelemj, līdz tiek publicēta.',
          ),
        },
      ],
      acts: { create: x('Create a policy', 'Создать политику', 'Izveidot politiku') },
    }),
  };
  if (state === 'stale' || state === 'offline') return held(locale, w, state, states.list(), SAID['D05-POLICIES']);
  return states[state]?.();
};

const policyEdit: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const frame = o.frame();
  const crumb = POLICY.name;
  const title = x('Policy draft', 'Черновик политики', 'Politikas melnraksts');
  const how: [string, string][] = [['each', t.each], ['grant', x('Allowed under a grant, within its limits', 'По поручению, в его пределах', 'Pēc pilnvarojuma, tā robežās')]];
  // An amount as the reader's language writes it. The fields take a point and a comma.
  const amount = (n: number) => (locale === 'en' ? n.toFixed(2) : n.toFixed(2).replace('.', ','));
  // One class of sensitive change to a field: who decides it is a choice of two.
  const decides: [string, string][] = [['two', x('Two different people', 'Два разных человека', 'Divi dažādi cilvēki')], ['one', x('One person', 'Один человек', 'Viens cilvēks')]];
  // An explicit denial is a row of two choices, so the check reads the same rule the person chose.
  const denials: [string, string][] = [
    ['delegate', x('Passing a grant on', 'Передача поручения', 'Pilnvaras nodošana tālāk')],
    ['payment', x('Change of payment details', 'Смена реквизитов', 'Maksājumu datu maiņa')],
    ['delete', x('Deletion of a record', 'Удаление записи', 'Ieraksta dzēšana')],
  ];
  const deniedTo: [string, string][] = [['all', x('Every agent', 'Любой агент', 'Jebkurš aģents')], ['service', x('Service agents only', 'Только служебные агенты', 'Tikai dienesta aģenti')]];
  // bad: the two values the check refused, each with the sentence that says what to do.
  const fields = (bad = false): Field[] => [
    { name: 'bookings', label: x('Bookings and purchases', 'Бронирования и покупки', 'Rezervācijas un pirkumi'), value: 'grant', options: how },
    {
      name: 'threshold',
      label: x('Extra consent above, EUR', 'Дополнительное согласие свыше, EUR', 'Papildu piekrišana virs, EUR'),
      value: bad ? `EUR ${amount(150)}` : amount(150),
      hint: x('New in version 7. Above this amount the person is asked again, even under a grant. A point and a comma both work.', 'Новое в версии 7. Свыше этой суммы человека спрашивают снова, даже при поручении. Подходят и точка, и запятая.', 'Jauns 7. versijā. Virs šīs summas cilvēkam jautā vēlreiz, pat ar pilnvarojumu. Der gan punkts, gan komats.'),
      ...(bad ? { error: x('Write the amount alone, without the currency: 150.00 or 150,00.', 'Напишите только сумму, без валюты: 150.00 или 150,00.', 'Rakstiet tikai summu, bez valūtas: 150.00 vai 150,00.') } : {}),
    },
    {
      name: 'unnamed',
      label: x('Above it, when no approver is named', 'Свыше неё, если согласующий не назван', 'Virs tās, ja saskaņotājs nav norādīts'),
      value: 'review',
      options: [['review', t.review], ['deny', x('Denied', 'Отказано', 'Atteikts')]],
      hint: x(`New in version 7. In a manual review a person of ${ORG.name} decides.`, `Новое в версии 7. При ручной проверке решает человек из ${ORG.name}.`, `Jauns 7. versijā. Manuālā pārbaudē lemj cilvēks no ${ORG.name}.`),
    },
    {
      name: 'limit',
      label: x('Limit per operation, EUR', 'Предел на одну операцию, EUR', 'Robeža vienai operācijai, EUR'),
      value: amount(bad ? 100 : 250),
      ...(bad ? { error: x('The limit is below the threshold of extra consent. Raise the limit or lower the threshold.', 'Предел ниже порога дополнительного согласия. Поднимите предел или снизьте порог.', 'Robeža ir zemāka par papildu piekrišanas slieksni. Paaugstiniet robežu vai pazeminiet slieksni.') } : {}),
    },
    { name: 'issue', label: x('Issue of equipment', 'Выдача оборудования', 'Aprīkojuma izsniegšana'), value: 'each', options: how },
    { name: 'deletion', label: x('Deletion: who decides', 'Удаление: кто решает', 'Dzēšana: kas lemj'), value: 'two', choices: decides },
    { name: 'payment', label: x('Payment details: who decides', 'Платёжные реквизиты: кто решает', 'Maksājumu rekvizīti: kas lemj'), value: 'two', choices: decides },
    { name: 'rights', label: x('Wider rights: who decides', 'Расширение прав: кто решает', 'Plašākas tiesības: kas lemj'), value: 'two', choices: decides },
    { name: 'deny1', label: x('Denial 1: what is denied', 'Запрет 1: что запрещено', '1. aizliegums: kas aizliegts'), value: 'delegate', options: denials, hint: x('A denial wins over every permission.', 'Запрет сильнее любого разрешения.', 'Aizliegums ir stiprāks par jebkuru atļauju.') },
    { name: 'deny1for', label: x('Denial 1: for whom', 'Запрет 1: для кого', '1. aizliegums: kam'), value: 'all', options: deniedTo },
    { name: 'deny2', label: x('Denial 2: what is denied', 'Запрет 2: что запрещено', '2. aizliegums: kas aizliegts'), value: 'payment', options: denials },
    { name: 'deny2for', label: x('Denial 2: for whom', 'Запрет 2: для кого', '2. aizliegums: kam'), value: 'all', options: deniedTo },
    { name: 'deny3', label: x('Denial 3: what is denied', 'Запрет 3: что запрещено', '3. aizliegums: kas aizliegts'), value: '', options: [['', x('No third denial', 'Третьего запрета нет', 'Trešā aizlieguma nav')], ...denials] },
  ];
  const marks: [string, Cell][] = [
    [t.draft, { text: t.version(POLICY.draft), tone: 'open' }],
    [t.inForce, { text: t.version(POLICY.published), tone: 'lit' }],
  ];
  const states: Record<string, () => AppSpec> = {
    editing: () => ({
      title,
      crumb,
      frame,
      lead: x('The rules of version 7. Nothing here decides anything until the version is published.', 'Правила версии 7. Ничто здесь ничего не решает, пока версия не опубликована.', '7. versijas noteikumi. Nekas šeit neko nelemj, līdz versija ir publicēta.'),
      marks,
      events: { 'not-sent': x('No answer came', 'Ответа не было', 'Atbildes nebija') },
      blocks: [
        path(locale, 0),
        {
          kind: 'form',
          action: w.to('simulate'),
          submit: x('Save and simulate', 'Сохранить и симулировать', 'Saglabāt un simulēt'),
          cancel: w.link('compare', x('Compare with version 6', 'Сравнить с версией 6', 'Salīdzināt ar 6. versiju'), 'quiet'),
          note: x('Saving publishes nothing. Version 6 stays in force.', 'Сохранение ничего не публикует. Версия 6 продолжает действовать.', 'Saglabāšana neko nepublicē. 6. versija paliek spēkā.'),
          fields: fields(),
        },
      ],
    }),
    'not-saved': () => unsent(locale, w.pair, states.editing()),
    compare: () => ({
      title: x('Draft against published', 'Черновик и опубликованная версия', 'Melnraksts pret publicēto'),
      crumb,
      frame,
      lead: x('One rule is added, with two outcomes. The rest is the same in both versions.', 'Добавлено одно правило с двумя исходами. Остальное в обеих версиях одинаково.', 'Pievienots viens noteikums ar diviem iznākumiem. Pārējais abās versijās ir vienāds.'),
      top: [path(locale, 0)],
      blocks: [
        diff(locale),
        {
          kind: 'facts',
          rows: [
            [x('For agents', 'Для агентов', 'Aģentiem'), x(`A booking above ${thr(locale)} waits for the person, even under a grant.`, `Бронирование свыше ${thr(locale)} ждёт человека даже при поручении.`, `Rezervācija virs ${thr(locale)} gaida cilvēku arī ar pilnvarojumu.`)],
            [x('For people', 'Для людей', 'Cilvēkiem'), x('One more question above the threshold. Nothing changes below it.', 'Ещё один вопрос выше порога. Ниже порога ничего не меняется.', 'Vēl viens jautājums virs sliekšņa. Zem tā nekas nemainās.')],
            [x('For services', 'Для сервисов', 'Pakalpojumiem'), x('Nothing changes in the contract or the manifest.', 'В контракте и манифесте ничего не меняется.', 'Līgumā un manifestā nekas nemainās.')],
            [x('Decisions already made', 'Уже принятые решения', 'Jau pieņemtie lēmumi'), x('Stay as they are. Each new check uses the version in force at that moment.', 'Остаются как есть. Каждая новая проверка идёт по версии, действующей в этот момент.', 'Paliek kā ir. Katra jauna pārbaude izmanto tajā brīdī spēkā esošo versiju.')],
          ],
        },
      ],
      acts: { simulate: x('Simulate version 7', 'Симулировать версию 7', 'Simulēt 7. versiju') },
      extra: [{ text: x('Back to the draft', 'Назад к черновику', 'Atpakaļ pie melnraksta'), href: w.state('editing'), kind: 'quiet' }],
    }),
    invalid: () => ({
      title,
      crumb,
      frame,
      top: [
        path(locale, 0),
        {
          kind: 'notice',
          alert: true,
          title: x('Two fields need a correction', 'Два поля нужно исправить', 'Divi lauki jāizlabo'),
          text: x('The draft is kept with your values, and nothing was published. Each field below says what to change.', 'Черновик сохранён с вашими значениями, ничего не опубликовано. У каждого поля ниже написано, что изменить.', 'Melnraksts ir saglabāts ar jūsu vērtībām, un nekas nav publicēts. Pie katra lauka zemāk ir rakstīts, kas jāmaina.'),
        },
      ],
      blocks: [{ kind: 'form', action: w.to('fix'), submit: x('Save the corrections', 'Сохранить исправления', 'Saglabāt labojumus'), fields: fields(true) }],
    }),
    stale: () => ({
      title,
      crumb,
      frame,
      actsAt: 'head',
      top: [
        path(locale, 0),
        {
          kind: 'notice',
          alert: true,
          title: x('A newer version was published while you edited', 'Пока вы правили, опубликована более новая версия', 'Kamēr labojāt, tika publicēta jaunāka versija'),
          text: x(
            'Your draft is kept as it is and was not published. Compare it with the version in force before you go on.',
            'Ваш черновик сохранён без изменений и не опубликован. Прежде чем продолжать, сравните его с действующей версией.',
            'Jūsu melnraksts ir saglabāts bez izmaiņām un nav publicēts. Pirms turpināt, salīdziniet to ar spēkā esošo versiju.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Your draft', 'Ваш черновик', 'Jūsu melnraksts'), [t.version(POLICY.draft), x(`saved ${t.day(AT.draft)}`, `сохранён ${t.day(AT.draft)}`, `saglabāts ${t.day(AT.draft)}`)]],
            [x('It started from', 'Он начат с', 'Tas sākts no'), t.version(5)],
            [x('In force now', 'Сейчас действует', 'Pašlaik spēkā'), { text: t.version(POLICY.published), tone: 'lit' }],
            [t.changed, t.nothing],
          ],
        },
      ],
      acts: { compare: x('Compare with version 6', 'Сравнить с версией 6', 'Salīdzināt ar 6. versiju') },
    }),
  };
  return states[state]?.();
};

const policySim: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const frame = o.frame();
  const crumb = POLICY.name;
  const moved = REPLAY.toConsent + REPLAY.toReview;
  const title = x('Policy simulation', 'Симуляция политики', 'Politikas simulācija');
  // K02: this sentence is in view on every page of the simulation.
  const still: Block = {
    kind: 'notice',
    title: x('No access has changed', 'Доступы не изменились', 'Piekļuves nav mainījušās'),
    text: x(`Version ${POLICY.published} keeps deciding until another version is published.`, `Решения по-прежнему принимает версия ${POLICY.published}, пока не опубликована другая.`, `Lemj joprojām ${POLICY.published}. versija, līdz tiek publicēta cita.`),
  };
  const top = [path(locale, 1), still];
  // When the run was made and by whom: a forecast without a date is worth nothing.
  const ran: [string, Cell[]] = [x('Run', 'Запуск', 'Palaidums'), [t.day(AT.simulated), STAFF.admin]];
  const changed = x('changed', 'изменится', 'mainās');
  // The requests are made for this test. None was recorded from a person or an agent.
  const sample = x(`${REPLAY.total} synthetic requests`, `${REPLAY.total} синтетических обращений`, `${REPLAY.total} sintētiski pieprasījumi`);
  const made = x('made for this test, none comes from a person', 'созданы для этой проверки, ни одно не взято у людей', 'izveidoti šai pārbaudei, neviens nav ņemts no cilvēkiem');
  const counted = x('Counted in this run', 'Подсчитано в этом прогоне', 'Saskaitīts šajā izpildē');
  const above = x(`Bookings above ${thr(locale)}`, `Бронирования свыше ${thr(locale)}`, `Rezervācijas virs ${thr(locale)}`);
  const noApprover = x('no approver is named', 'согласующий не назван', 'saskaņotājs nav norādīts');
  const tooFew = x('Not decided: facts missing', 'Не решено: не хватает фактов', 'Nav izlemts: trūkst faktu');
  const undecided = x('Not decided', 'Не решено', 'Nav izlemts');
  const allowed = x('Allowed', 'Разрешено', 'Atļauts');
  const denied = x('Denied', 'Запрещено', 'Aizliegts');
  const toPublish = x('Go to publication', 'Перейти к публикации', 'Pāriet uz publicēšanu');
  const coverage = x(`${REPLAY.covered} of ${REPLAY.total} requests`, `${REPLAY.covered} из ${REPLAY.total} обращений`, `${REPLAY.covered} no ${REPLAY.total} pieprasījumiem`);
  // One transition of the result: the two decisions, the reason and one request of the sample. review: the grant names no approver.
  const opened = (review: boolean): AppSpec => {
    const n = review ? REPLAY.toReview : REPLAY.toConsent;
    return {
      title: review ? x(`To manual review: ${n} requests`, `К ручной проверке: ${n} запросов`, `Uz manuālu pārbaudi: ${n} pieprasījumi`) : x(`To extra consent: ${n} requests`, `К дополнительному согласию: ${n} запросов`, `Uz papildu piekrišanu: ${n} pieprasījumi`),
      crumb,
      frame,
      lead: review
        ? x(`These ${n} of ${sample} are allowed under version ${POLICY.published}. Under version ${POLICY.draft} a person of ${ORG.name} would look at each.`, `Эти запросы (${n}, а всего ${sample}) версия ${POLICY.published} разрешает. По версии ${POLICY.draft} каждый смотрел бы человек из ${ORG.name}.`, `Šos ${n} (kopā ${sample}) ${POLICY.published}. versija atļauj. Pēc ${POLICY.draft}. versijas katru izskatītu cilvēks no ${ORG.name}.`)
        : x(`These ${n} of ${sample} are allowed under version ${POLICY.published} and would wait for the person under version ${POLICY.draft}.`, `Эти запросы (${n}, а всего ${sample}) версия ${POLICY.published} разрешает, а по версии ${POLICY.draft} они ждали бы человека.`, `Šos ${n} (kopā ${sample}) ${POLICY.published}. versija atļauj, bet pēc ${POLICY.draft}. versijas tie gaidītu cilvēku.`),
      top,
      blocks: [
        {
          kind: 'facts',
          rows: [
            ran,
            [t.version(POLICY.published), allowed],
            [t.version(POLICY.draft), { text: review ? t.review : t.consent, tone: 'open', now: true }],
            [
              t.reason,
              review
                ? x(`The amount is above ${thr(locale)} and the grant names no approver, so there is nobody to ask.`, `Сумма больше ${thr(locale)}, а в поручении не назван согласующий, поэтому спросить некого.`, `Summa pārsniedz ${thr(locale)}, un pilnvarojumā nav norādīts saskaņotājs, tāpēc nav kam jautāt.`)
                : x(`The amount is above ${thr(locale)}, the threshold that version ${POLICY.draft} adds.`, `Сумма больше ${thr(locale)}: этот порог добавляет версия ${POLICY.draft}.`, `Summa pārsniedz ${thr(locale)}: šo slieksni pievieno ${POLICY.draft}. versija.`),
            ],
          ],
        },
        { kind: 'head', text: x(`One of the ${n}, made up for this test`, `Один из ${n}, придуман для этой проверки`, `Viens no ${n}, izdomāts šai pārbaudei`) },
        {
          kind: 'facts',
          rows: [
            [x('Action', 'Действие', 'Darbība'), { text: SERVICES.air.action, code: true }],
            [x('Amount', 'Сумма', 'Summa'), money(review ? 18900 : 20600, locale)],
            [x('Agent', 'Агент', 'Aģents'), x('A test agent, no real one', 'Тестовый агент, не настоящий', 'Testa aģents, ne īsts')],
            [x('Other fields', 'Остальные поля', 'Pārējie lauki'), x('Made up too, not shown', 'Тоже придуманы, не показаны', 'Arī izdomāti, nav parādīti')],
          ],
        },
        o.demo,
      ],
      acts: { back: { text: x('Back to the result', 'Назад к результату', 'Atpakaļ pie rezultāta'), kind: 'quiet' } },
    };
  };
  const states: Record<string, () => AppSpec> = {
    ready: () => ({
      title,
      crumb,
      frame,
      lead: x(
        `Version 7 is run against ${sample} made for this test. Nothing is written and no command is sent.`,
        `Версия 7 проверяется на наборе, созданном для этой проверки: ${sample}. Ничего не записывается, команды не отправляются.`,
        `7. versija tiek izpildīta ar šai pārbaudei izveidotu kopu: ${sample}. Nekas netiek rakstīts, un komandas netiek sūtītas.`,
      ),
      // The steps and the sentence stand first in the body, so a page that is old or offline keeps them.
      blocks: [
        ...top,
        {
          kind: 'facts',
          rows: [
            [x('Proposed', 'Предлагается', 'Piedāvātā'), x(`Version ${POLICY.draft}, a draft`, `Версия ${POLICY.draft}, черновик`, `${POLICY.draft}. versija, melnraksts`)],
            [x('Compared with', 'Сравнивается с', 'Salīdzina ar'), x(`Version ${POLICY.published}, in force`, `Версия ${POLICY.published}, действует`, `${POLICY.published}. versija, spēkā`)],
            [x('Sample', 'Выборка', 'Izlase'), [sample, made]],
            [x('Written', 'Записывается', 'Tiek rakstīts'), t.nothing],
          ],
        },
        o.demo,
      ],
      acts: { run: x('Run the simulation', 'Запустить симуляцию', 'Palaist simulāciju') },
    }),
    running: () => ({
      title: x('Simulating version 7', 'Симуляция версии 7', 'Simulē 7. versiju'),
      crumb,
      frame,
      lead: x('You may leave this page. The run goes on, and its result waits here.', 'Со страницы можно уйти. Симуляция продолжится, а её результат будет ждать здесь.', 'Šo lapu var pamest. Simulācija turpināsies, un rezultāts gaidīs šeit.'),
      top,
      blocks: [{ kind: 'busy', text: x(`Replayed 42 of ${REPLAY.total} synthetic requests.`, `Прогнано 42 из ${REPLAY.total} синтетических запросов.`, `Atskaņoti 42 no ${REPLAY.total} sintētiskajiem pieprasījumiem.`), rows: 3 }, o.demo],
      acts: { cancel: { text: x('Stop the simulation', 'Остановить симуляцию', 'Apturēt simulāciju'), kind: 'quiet' } },
      events: {
        done: x(`Done: ${moved} decisions change`, `Готово: решений изменится — ${moved}`, `Gatavs: mainās ${moved} lēmumi`),
        none: x('Done: no decision changes', 'Готово: решения не меняются', 'Gatavs: neviens lēmums nemainās'),
        failed: x('The simulation stopped', 'Симуляция прервалась', 'Simulācija pārtrūka'),
      },
    }),
    result: () => ({
      title: x(`${moved} decisions would change`, `Изменятся ${moved} решений`, `Mainītos ${moved} lēmumi`),
      crumb,
      frame,
      lead: x(
        `Of ${sample}, ${moved} would get another decision under version 7. This is a forecast for this sample only.`,
        `Из набора (${sample}) другое решение по версии 7 получили бы ${moved}. Это прогноз только для этой выборки.`,
        `No kopas (${sample}) ar 7. versiju citu lēmumu saņemtu ${moved}. Tā ir prognoze tikai šai izlasei.`,
      ),
      top,
      blocks: [
        {
          kind: 'table',
          caption: x(`Decisions that would change, by class. Sample: ${sample}. ${counted}`, `Решения, которые изменятся, по классам. Выборка: ${sample}. ${counted}`, `Lēmumi, kas mainītos, pa klasēm. Izlase: ${sample}. ${counted}`),
          head: [x('Class', 'Класс', 'Klase'), t.version(POLICY.published), t.version(POLICY.draft), t.requests],
          num: [3],
          rows: [
            { cells: [{ text: above, href: w.to('open'), note: x('an approver is named', 'согласующий назван', 'saskaņotājs ir norādīts') }, allowed, { text: t.consent, tone: 'open', now: true, note: changed }, String(REPLAY.toConsent)] },
            { cells: [{ text: above, href: w.to('open-review'), note: noApprover }, allowed, { text: t.review, tone: 'open', now: true, note: changed }, String(REPLAY.toReview)] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            ran,
            [x('Unchanged', 'Без изменений', 'Nemainās'), x(`${REPLAY.stayAllowed} stay allowed, ${REPLAY.stayDenied} stay denied`, `${REPLAY.stayAllowed} остаются разрешёнными, ${REPLAY.stayDenied} остаются запрещёнными`, `${REPLAY.stayAllowed} paliek atļauti, ${REPLAY.stayDenied} paliek aizliegti`)],
            [tooFew, x(`${REPLAY.noFacts} requests have no amount or no grant`, `${REPLAY.noFacts} обращений: нет суммы или поручения`, `${REPLAY.noFacts} pieprasījumi: nav summas vai pilnvarojuma`)],
            [x('Coverage', 'Охват', 'Pārklājums'), coverage],
          ],
        },
        o.demo,
      ],
      acts: { publish: toPublish, copy: { text: x('Copy the simulated draft', 'Скопировать черновик', 'Kopēt melnrakstu'), kind: 'quiet' } },
      extra: [{ text: x('Open the replay report', 'Открыть отчёт о прогоне', 'Atvērt izpildes pārskatu'), href: w.state('replay-report'), kind: 'quiet' }],
    }),
    transition: () => opened(false),
    'transition-review': () => opened(true),
    'draft-copied': () => ({
      title: x('The draft was copied', 'Черновик скопирован', 'Melnraksts ir nokopēts'),
      crumb,
      frame,
      lead: x(`Version ${POLICY.draft} holds the rules as they were simulated at ${AT.simulated} EET. An edit made after that is not in it. The copy put nothing into force.`, `В версии ${POLICY.draft} те правила, которые прошли симуляцию в ${AT.simulated} EET. Более поздних правок в ней нет. Копирование ничего не ввело в действие.`, `${POLICY.draft}. versijā ir noteikumi, kādi tie tika simulēti ${AT.simulated} EET. Vēlāku labojumu tajā nav. Kopēšana neko neieviesa spēkā.`),
      top,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Copied from', 'Скопировано из', 'Kopēts no'), [x('The simulation', 'Симуляция', 'Simulācija'), t.day(AT.simulated)]],
            [t.draft, { text: t.version(POLICY.draft), tone: 'open' }],
            [t.inForce, { text: t.version(POLICY.published), tone: 'lit' }],
            [x('To put it into force', 'Чтобы она вступила в силу', 'Lai tā stātos spēkā'), x('You ask to publish it, and another person approves exactly this version', 'Вы запрашиваете публикацию, а другой человек одобряет именно эту версию', 'Jūs lūdzat to publicēt, un cits cilvēks apstiprina tieši šo versiju')],
          ],
        },
        o.demo,
      ],
      acts: {
        activate: x('Ask to publish', 'Запросить публикацию', 'Lūgt publicēšanu'),
        edit: { text: x(`Edit version ${POLICY.draft}`, `Изменить версию ${POLICY.draft}`, `Labot ${POLICY.draft}. versiju`), kind: 'quiet' },
        back: { text: x('Back to the result', 'Назад к результату', 'Atpakaļ pie rezultāta'), kind: 'quiet' },
      },
    }),
    'no-impact': () => ({
      title: x('No decision would change', 'Ни одно решение не изменится', 'Neviens lēmums nemainītos'),
      crumb,
      frame,
      lead: x(
        `Every request of the sample that could be decided gets the same decision under version 7. The sample covers ${coverage}, so it is not proof for every case.`,
        `Все обращения выборки, по которым удалось принять решение, получают то же решение по версии 7. Выборка охватывает ${coverage}, поэтому это не доказательство для всех случаев.`,
        `Visi izlases pieprasījumi, par kuriem varēja izlemt, ar 7. versiju saņem to pašu lēmumu. Izlase aptver ${coverage}, tāpēc tas nav pierādījums visiem gadījumiem.`,
      ),
      top,
      blocks: [
        {
          kind: 'table',
          caption: x(`Result of the simulation. Sample: ${sample}. ${counted}`, `Результат симуляции. Выборка: ${sample}. ${counted}`, `Simulācijas rezultāts. Izlase: ${sample}. ${counted}`),
          head: [x('Result', 'Результат', 'Rezultāts'), t.requests],
          num: [1],
          rows: [
            { cells: [x('Another decision', 'Другое решение', 'Cits lēmums'), '0'] },
            { cells: [x('The same decision', 'То же решение', 'Tas pats lēmums'), String(REPLAY.covered)] },
            { cells: [tooFew, String(REPLAY.noFacts)] },
          ],
        },
        { kind: 'facts', rows: [ran] },
        o.demo,
      ],
      acts: { publish: toPublish },
    }),
    failed: () => ({
      title: x('The simulation stopped', 'Симуляция прервалась', 'Simulācija pārtrūka'),
      crumb,
      frame,
      actsAt: 'head',
      top: [
        path(locale, 1),
        {
          kind: 'notice',
          title: x('No access has changed', 'Доступы не изменились', 'Piekļuves nav mainījušās'),
          text: x(
            'The simulation stopped before it finished and its partial result was discarded. Business data was not touched and no command was sent.',
            'Симуляция остановилась, не дойдя до конца, и её частичный результат отброшен. Бизнес-данные не затронуты, команды не отправлялись.',
            'Simulācija apstājās pirms beigām, un tās daļējais rezultāts ir atmests. Biznesa dati nav skarti, un komandas nav sūtītas.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.reason, x('The synthetic sample was not built in 10 seconds', 'Синтетическая выборка не создана за 10 секунд', 'Sintētiskā izlase netika izveidota 10 sekunžu laikā')],
            [t.trace, { text: trace(w.pair), code: true }],
            [t.changed, t.nothing],
          ],
        },
      ],
      acts: { retry: x('Try again', 'Попробовать снова', 'Mēģināt vēlreiz') },
    }),
    'replay-report': () => {
      const line = (n: number, en: string, ru: string, lv: string): Cell => x(`${n} of ${REPLAY.total}. ${en}`, `${n} из ${REPLAY.total}. ${ru}`, `${n} no ${REPLAY.total}. ${lv}`);
      const sampleRow: Cell[] = [{ text: SERVICES.air.action, code: true }, money(20600, locale), x('a synthetic request, with no person behind it', 'синтетическое обращение, за ним нет человека', 'sintētisks pieprasījums, aiz tā nav cilvēka')];
      return {
        title: x('Replay report', 'Отчёт о прогоне', 'Atkārtotās izpildes pārskats'),
        crumb,
        frame,
        lead: x(
          `Version 7 was replayed on ${sample}: ${made}. No real command was sent.`,
          `Версия 7 проверена на наборе (${sample}): ${made}. Ни одной настоящей команды не отправлено.`,
          `7. versija izpildīta ar kopu (${sample}): ${made}. Neviena īsta komanda nav nosūtīta.`,
        ),
        top,
        blocks: [
          {
            kind: 'table',
            caption: x(
              `Transitions of the decision, version ${POLICY.published} to version ${POLICY.draft}. ${counted}`,
              `Переходы решений от версии ${POLICY.published} к версии ${POLICY.draft}. ${counted}`,
              `Lēmumu pārejas no ${POLICY.published}. uz ${POLICY.draft}. versiju. ${counted}`,
            ),
            head: [x('Transition', 'Переход', 'Pāreja'), t.version(POLICY.published), t.version(POLICY.draft), t.requests],
            num: [3],
            rows: [
              { cells: [x('Stays allowed', 'Остаётся разрешённым', 'Paliek atļauts'), allowed, allowed, String(REPLAY.stayAllowed)] },
              { cells: [x('Stays denied', 'Остаётся запрещённым', 'Paliek aizliegts'), denied, denied, String(REPLAY.stayDenied)] },
              { cells: [x('To extra consent', 'К дополнительному согласию', 'Uz papildu piekrišanu'), allowed, { text: t.consent, now: true, note: changed }, String(REPLAY.toConsent)] },
              { cells: [x('To manual review', 'К ручной проверке', 'Uz manuālu pārbaudi'), allowed, { text: t.review, now: true, note: changed }, String(REPLAY.toReview)] },
              { cells: [tooFew, undecided, undecided, String(REPLAY.noFacts)] },
            ],
          },
          { kind: 'head', text: x('The same as a list, with the reason', 'То же списком, с причиной', 'Tas pats sarakstā, ar iemeslu') },
          {
            kind: 'facts',
            rows: [
              ran,
              [x('Stays allowed', 'Остаётся разрешённым', 'Paliek atļauts'), line(REPLAY.stayAllowed, `The amount is at most ${thr(locale)} and the grant covers it.`, `Сумма не больше ${thr(locale)}, и поручение её покрывает.`, `Summa nepārsniedz ${thr(locale)}, un pilnvarojums to sedz.`)],
              [x('Stays denied', 'Остаётся запрещённым', 'Paliek aizliegts'), line(REPLAY.stayDenied, 'An explicit denial or the limit per operation applies in both versions.', 'В обеих версиях действует явный запрет или предел на одну операцию.', 'Abās versijās darbojas tiešs aizliegums vai robeža vienai operācijai.')],
              [x('To extra consent', 'К дополнительному согласию', 'Uz papildu piekrišanu'), [line(REPLAY.toConsent, `The amount is above ${thr(locale)}. Example:`, `Сумма больше ${thr(locale)}. Пример:`, `Summa pārsniedz ${thr(locale)}. Piemērs:`), ...sampleRow]],
              [x('To manual review', 'К ручной проверке', 'Uz manuālu pārbaudi'), line(REPLAY.toReview, `The amount is above ${thr(locale)} and the grant names no approver.`, `Сумма больше ${thr(locale)}, а в поручении не назван согласующий.`, `Summa pārsniedz ${thr(locale)}, un pilnvarojumā nav norādīts saskaņotājs.`)],
              [tooFew, line(REPLAY.noFacts, 'The request has no amount or no grant, so neither version can decide.', 'В обращении нет суммы или поручения, поэтому ни одна версия не может решить.', 'Pieprasījumā nav summas vai pilnvarojuma, tāpēc neviena versija nevar izlemt.')],
              [x('Coverage', 'Охват', 'Pārklājums'), coverage],
              [x('Coming into force', 'Вступление в силу', 'Stāšanās spēkā'), x('Only through publication, which a second person approves', 'Только через публикацию, которую согласует второй человек', 'Tikai ar publicēšanu, ko saskaņo otrs cilvēks')],
            ],
          },
          o.demo,
        ],
        acts: { open: { text: x('Open the full report', 'Открыть полный отчёт', 'Atvērt pilno pārskatu'), kind: 'quiet' } },
      };
    },
  };
  if (state === 'stale' || state === 'offline') return held(locale, w, state, states.ready(), SAID['D05-POLICY-SIM']);
  return states[state]?.();
};

const policyPublish: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const d = when(locale);
  const frame = o.frame();
  // The second person: from the approval on, the pages are the owner's.
  const second = o.frame(STAFF.owner);
  const crumb = POLICY.name;
  const moved = REPLAY.toConsent + REPLAY.toReview;
  const history = x('Publication history', 'История публикаций', 'Publicēšanas vēsture');
  const next = POLICY.draft + 1;
  const activation: [string, string] = [x('Effective', 'Вступает в силу', 'Stājas spēkā'), x('When the second person approves it, everywhere within 15 minutes', 'После одобрения вторым человеком, везде в течение 15 минут', 'Pēc otra cilvēka apstiprinājuma, visur 15 minūšu laikā')];
  const affected = x(`${moved} of ${REPLAY.total} synthetic requests would get another decision: ${REPLAY.toConsent} to extra consent, ${REPLAY.toReview} to manual review`, `${moved} из ${REPLAY.total} синтетических обращений получили бы другое решение: ${REPLAY.toConsent} — дополнительное согласие, ${REPLAY.toReview} — ручную проверку`, `${moved} no ${REPLAY.total} sintētiskajiem pieprasījumiem saņemtu citu lēmumu: ${REPLAY.toConsent} — papildu piekrišanu, ${REPLAY.toReview} — manuālu pārbaudi`);
  const fresh: [string, string] = [x('Freshness limit', 'Предел давности', 'Svaiguma robeža'), x('15 minutes. After that a service that still holds version 6 is refused until it reads version 7.', '15 минут. После этого сервис, у которого осталась версия 6, получает отказ, пока не прочитает версию 7.', '15 minūtes. Pēc tam pakalpojums, kam vēl ir 6. versija, saņem atteikumu, līdz nolasa 7. versiju.')];
  const affects: [string, string] = [x('Operations affected', 'Затронутые операции', 'Skartās operācijas'), affected];
  const undo: [string, string] = [t.version(POLICY.published), x('Stays in history. A rollback publishes its content again under the next free number.', 'Остаётся в истории. Откат публикует её содержание снова под следующим свободным номером.', 'Paliek vēsturē. Atritināšana publicē tās saturu vēlreiz ar nākamo brīvo numuru.')];
  const asked: Cell = x(`${t.day(AT.asked)}, 39 min ago`, `${t.day(AT.asked)}, 39 мин назад`, `${t.day(AT.asked)}, pirms 39 min`);
  const whoDecides = STAFF.owner;
  const publishedMarks: [string, Cell][] = [
    [t.version(POLICY.draft), { text: t.inForce, tone: 'lit', note: x('everywhere by 14:25 EET', 'везде не позже 14:25 EET', 'visur ne vēlāk kā 14:25 EET') }],
    [t.version(POLICY.published), { text: t.replaced, tone: 'over' }],
  ];
  const publishedBody: Block[] = [
    {
      kind: 'facts',
      rows: [
        [t.author, STAFF.admin],
        [t.second, STAFF.owner],
        [x('Published', 'Опубликована', 'Publicēta'), d.now],
        [x('In force everywhere by', 'Действует везде не позже', 'Spēkā visur ne vēlāk kā'), [t.day('14:25'), x('in 15 min', 'через 15 мин', 'pēc 15 min')]],
        [t.version(POLICY.published), x('Kept in history with its author', 'Остаётся в истории со своим автором', 'Paliek vēsturē ar savu autoru')],
      ],
    },
  ];
  const publishedTitle = x('Version 7 is published', 'Версия 7 опубликована', '7. versija ir publicēta');
  const publishedLead = x(`It is in force everywhere in Test by 14:25 EET. Until then a service that has not read it yet may still decide by version ${POLICY.published}.`, `Во всей тестовой среде она действует не позже 14:25 EET. До этого сервис, который её ещё не прочитал, может решать по версии ${POLICY.published}.`, `Visā testa vidē tā ir spēkā ne vēlāk kā 14:25 EET. Līdz tam pakalpojums, kas to vēl nav nolasījis, var lemt pēc ${POLICY.published}. versijas.`);
  const states: Record<string, () => AppSpec> = {
    confirm: () => ({
      title: x('Publish version 7', 'Публикация версии 7', '7. versijas publicēšana'),
      crumb,
      frame,
      lead: x(
        `Version ${POLICY.draft} replaces version ${POLICY.published} in Test for every new check. It is a sensitive change, so it comes into force only after a second person approves it.`,
        `Версия ${POLICY.draft} заменяет версию ${POLICY.published} в тестовой среде для каждой новой проверки. Это чувствительное изменение, поэтому оно вступает в силу только после одобрения вторым человеком.`,
        `${POLICY.draft}. versija testa vidē aizstāj ${POLICY.published}. versiju katrai jaunai pārbaudei. Tā ir sensitīva izmaiņa, tāpēc tā stājas spēkā tikai pēc otra cilvēka apstiprinājuma.`,
      ),
      events: { 'not-sent': x('No answer came', 'Ответа не было', 'Atbildes nebija') },
      blocks: [
        path(locale, 2),
        {
          kind: 'facts',
          rows: [
            activation,
            fresh,
            affects,
            [x('Operations already decided', 'Уже решённые операции', 'Jau izlemtās operācijas'), x('Keep their decision', 'Сохраняют своё решение', 'Patur savu lēmumu')],
            undo,
            [t.second, x(`Needed. You are the author and cannot approve it. Who can decide: ${whoDecides}.`, `Нужен. Вы автор и одобрить не можете. Решить может: ${whoDecides}.`, `Vajadzīgs. Jūs esat autors un apstiprināt nevarat. Lemt var: ${whoDecides}.`)],
          ],
        },
        o.demo,
      ],
      acts: { publish: x('Ask to publish', 'Запросить публикацию', 'Lūgt publicēšanu') },
    }),
    'not-sent': () => ({
      ...unsent(
        locale,
        w.pair,
        states.confirm(),
        x('It is not known whether PactLatch received the request. The version comes into force only after a second person approves it.', 'Неизвестно, получил ли PactLatch запрос. Версия вступает в силу только после одобрения вторым человеком.', 'Nav zināms, vai PactLatch saņēma pieprasījumu. Versija stājas spēkā tikai pēc otra cilvēka apstiprinājuma.'),
      ),
      acts: {
        publish: { text: x('Ask again', 'Запросить ещё раз', 'Lūgt vēlreiz'), kind: 'primary', says: x('The same request is never made twice.', 'Один и тот же запрос дважды не создаётся.', 'Viens un tas pats lūgums divreiz netiek izveidots.') },
        withdraw: { text: takeBack(locale), kind: 'quiet', says: x('If it arrived, it is taken back and nobody is asked any more.', 'Если запрос дошёл, он отменяется, и решения больше ни от кого не ждут.', 'Ja tas ir saņemts, tas tiek atcelts, un nevienam vairs netiek lūgts lēmums.') },
      },
    }),
    published: () => ({
      title: publishedTitle,
      crumb,
      frame: second,
      lead: publishedLead,
      marks: publishedMarks,
      top: [path(locale, 3)],
      blocks: publishedBody,
      acts: { history: { text: history, kind: 'quiet' }, rollback: { text: x('Roll back to version 6', 'Откатить к версии 6', 'Atritināt uz 6. versiju'), kind: 'plain' } },
    }),
    'rollback-confirm': () => ({
      title: publishedTitle,
      crumb,
      frame: second,
      lead: publishedLead,
      marks: publishedMarks,
      blocks: publishedBody,
      dialog: {
        title: x('Roll back to the content of version 6?', 'Откатить к содержанию версии 6?', 'Atritināt uz 6. versijas saturu?'),
        text: x(
          `A rollback publishes the content of version ${POLICY.published} again as version ${next}. It needs the right policies.publish and no second person, because that content was in force before. Nothing is erased.`,
          `Откат заново публикует содержание версии ${POLICY.published} как версию ${next}. Для него нужно право policies.publish, а второй человек не нужен: это содержание уже действовало. Ничего не стирается.`,
          `Atritināšana vēlreiz publicē ${POLICY.published}. versijas saturu kā ${next}. versiju. Tai vajadzīgas tiesības policies.publish, bet otrs cilvēks nav vajadzīgs: šis saturs jau bija spēkā. Nekas netiek dzēsts.`,
        ),
        ends: [
          [t.version(next), x('In force everywhere within 15 minutes, with you as its author', 'Действует везде в течение 15 минут, её автор — вы', 'Spēkā visur 15 minūšu laikā, tās autors esat jūs')],
          [t.version(POLICY.draft), x('Replaced, kept with its author', 'Заменена, остаётся со своим автором', 'Aizstāta, paliek ar savu autoru')],
          [x(`Bookings above ${thr(locale)}`, `Бронирования свыше ${thr(locale)}`, `Rezervācijas virs ${thr(locale)}`), x('Allowed under a grant again', 'Снова разрешены по поручению', 'Atkal atļautas ar pilnvarojumu')],
          [x('Decisions made under version 7', 'Решения, принятые по версии 7', 'Ar 7. versiju pieņemtie lēmumi'), x('Stay as they are', 'Остаются как есть', 'Paliek kā ir')],
        ],
      },
      acts: {
        confirm: { text: x('Roll back', 'Откатить', 'Atritināt'), kind: 'ink', says: x(`The content of version ${POLICY.published} is in force again as version ${next}. Decisions made under version ${POLICY.draft} stay as they are.`, `Содержание версии ${POLICY.published} снова действует как версия ${next}. Решения, принятые по версии ${POLICY.draft}, остаются как есть.`, `${POLICY.published}. versijas saturs atkal ir spēkā kā ${next}. versija. Ar ${POLICY.draft}. versiju pieņemtie lēmumi paliek, kā ir.`) },
        keep: { text: x('Keep version 7', 'Оставить версию 7', 'Paturēt 7. versiju'), says: x(`Nothing changes. Version ${POLICY.draft} stays in force.`, `Ничего не меняется. Версия ${POLICY.draft} продолжает действовать.`, `Nekas nemainās. ${POLICY.draft}. versija paliek spēkā.`), focus: true },
      },
      events: t.silence,
    }),
    'rollback-not-sent': () =>
      silent(locale, w, {
        object: POLICY.name,
        frame: second,
        request: x('Roll back to the content of version 6', 'Откат к содержанию версии 6', 'Atritināšana uz 6. versijas saturu'),
        by: STAFF.owner,
        time: '14:19',
        known: [t.inForce, t.version(POLICY.draft)],
        back: x('If it arrived, version 7 is in force again.', 'Если запрос дошёл, снова действует версия 7.', 'Ja tas ir saņemts, atkal spēkā ir 7. versija.'),
      }),
    'rollback-withdrawn': () => takenBack(locale, states.published(), true, '14:19'),
    'rolled-back': () => ({
      title: x(`Rolled back as version ${next}`, `Откат выполнен: версия ${next}`, `Atritināts kā ${next}. versija`),
      crumb,
      frame: second,
      lead: x(
        `Version ${next} has the content of version ${POLICY.published}. Versions ${POLICY.published} and ${POLICY.draft} stay in history, each with its author.`,
        `В версии ${next} содержание версии ${POLICY.published}. Версии ${POLICY.published} и ${POLICY.draft} остаются в истории, каждая со своим автором.`,
        `${next}. versijā ir ${POLICY.published}. versijas saturs. ${POLICY.published}. un ${POLICY.draft}. versija paliek vēsturē, katra ar savu autoru.`,
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('The last three versions in Test', 'Последние три версии в тестовой среде', 'Pēdējās trīs versijas testa vidē'),
          head: [x('Version', 'Версия', 'Versija'), x('State', 'Состояние', 'Stāvoklis'), t.author, x('What it is', 'Что это', 'Kas tā ir')],
          rows: [
            { cells: [t.version(next), { text: t.inForce, tone: 'lit' }, STAFF.owner, x(`Rollback: the content of version ${POLICY.published}`, `Откат: содержание версии ${POLICY.published}`, `Atritināšana: ${POLICY.published}. versijas saturs`)] },
            { cells: [t.version(POLICY.draft), { text: t.replaced, tone: 'over' }, STAFF.admin, x(`Extra consent above ${thr(locale)}`, `Дополнительное согласие свыше ${thr(locale)}`, `Papildu piekrišana virs ${thr(locale)}`)] },
            { cells: [t.version(POLICY.published), { text: t.replaced, tone: 'over' }, STAFF.owner, x(`Limit per operation: ${lim(locale)}`, `Предел на одну операцию: ${lim(locale)}`, `Robeža vienai operācijai: ${lim(locale)}`)] },
          ],
        },
        { kind: 'facts', rows: [[x('Rolled back', 'Откат выполнен', 'Atritināts'), t.day('14:20')], [x('In force everywhere by', 'Действует везде не позже', 'Spēkā visur ne vēlāk kā'), t.day('14:35')], [t.second, x('Not needed for a rollback', 'Для отката не нужен', 'Atritināšanai nav vajadzīgs')], [x('Erased', 'Стёрто', 'Dzēsts'), t.nothing]] },
      ],
      acts: { history: { text: history, kind: 'quiet' } },
    }),
    'awaiting-second': () => ({
      title: x('Waiting for a second person', 'Ждёт второго человека', 'Gaida otru cilvēku'),
      crumb,
      frame,
      lead: x(
        `You asked to publish version ${POLICY.draft}. It is a sensitive change and you are its author, so you cannot approve it.`,
        `Вы запросили публикацию версии ${POLICY.draft}. Это чувствительное изменение, и вы его автор, поэтому согласовать его не можете.`,
        `Jūs lūdzāt publicēt ${POLICY.draft}. versiju. Tā ir sensitīva izmaiņa, un jūs esat tās autors, tāpēc jūs to apstiprināt nevarat.`,
      ),
      marks: [
        [t.version(POLICY.draft), { text: x('Waits for approval', 'Ждёт одобрения', 'Gaida apstiprinājumu'), tone: 'open' }],
        [t.version(POLICY.published), { text: t.inForce, tone: 'lit' }],
      ],
      top: [path(locale, 2)],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Asked by', 'Кто запросил', 'Kas lūdza'), [x(`${STAFF.admin} (you)`, `${STAFF.admin} (вы)`, `${STAFF.admin} (jūs)`), asked]],
            [x('Who can decide', 'Кто может решить', 'Kas var lemt'), whoDecides],
            [x('Told about it', 'Кому сообщено', 'Kam paziņots'), x(`${STAFF.owner}, in the console and by email`, `${STAFF.owner}: в консоли и по электронной почте`, `${STAFF.owner}: konsolē un e-pastā`)],
            [x('Your own approval', 'Ваше одобрение', 'Jūsu apstiprinājums'), { text: x('Not possible: you are the author', 'Невозможно: вы автор', 'Nav iespējams: jūs esat autors'), tone: 'over' }],
            [x('What changes', 'Что меняется', 'Kas mainās'), x(`Extra consent above ${thr(locale)}`, `Дополнительное согласие свыше ${thr(locale)}`, `Papildu piekrišana virs ${thr(locale)}`)],
            [x('Deadline', 'Срок', 'Termiņš'), x('None. Nothing is published by a timer.', 'Нет. По таймеру ничего не публикуется.', 'Nav. Pēc taimera nekas netiek publicēts.')],
          ],
        },
      ],
      acts: {
        history: { text: history, kind: 'quiet' },
        withdraw: { text: x('Withdraw the request', 'Отозвать запрос', 'Atsaukt lūgumu'), kind: 'quiet' },
      },
    }),
    withdrawn: () => ({
      title: x('The request is withdrawn', 'Запрос отозван', 'Lūgums ir atsaukts'),
      crumb,
      frame,
      lead: x(`Nobody is asked to approve it any more. Version ${POLICY.published} is in force, and version ${POLICY.draft} is a draft again.`, `Одобрения больше ни от кого не ждут. Действует версия ${POLICY.published}, а версия ${POLICY.draft} снова черновик.`, `Apstiprinājums vairs nevienam netiek lūgts. Spēkā ir ${POLICY.published}. versija, bet ${POLICY.draft}. versija atkal ir melnraksts.`),
      blocks: [{ kind: 'facts', rows: [[x('Withdrawn by', 'Кто отозвал', 'Kas atsauca'), [STAFF.admin, d.now]], [x('Told about it', 'Кому сообщено', 'Kam paziņots'), STAFF.owner]] }],
      acts: { edit: x(`Edit version ${POLICY.draft}`, `Изменить версию ${POLICY.draft}`, `Labot ${POLICY.draft}. versiju`), history: { text: history, kind: 'quiet' } },
    }),
    'second-review': () => ({
      title: x('Review a policy change', 'Проверка изменения политики', 'Politikas izmaiņas izskatīšana'),
      crumb,
      frame: second,
      lead: x(
        `${STAFF.admin} asks to publish version ${POLICY.draft} of ${t.policy} in Test. You did not write it, so you can decide.`,
        `${STAFF.admin} просит опубликовать версию ${POLICY.draft} политики ${t.policy} в тестовой среде. Вы её не писали, поэтому можете решить.`,
        `${STAFF.admin} lūdz testa vidē publicēt politikas ${t.policy} ${POLICY.draft}. versiju. Jūs to nerakstījāt, tāpēc varat lemt.`,
      ),
      top: [path(locale, 2)],
      blocks: [
        diff(locale),
        {
          kind: 'facts',
          rows: [
            [x('Asked by', 'Кто запросил', 'Kas lūdza'), [STAFF.admin, asked]],
            [x('For whom it changes', 'Для кого меняется', 'Kam tas mainās'), x(`Agents that book flights at ${SERVICES.air.name} under a grant, and the people they book for`, `Агенты, которые бронируют рейсы ${SERVICES.air.name} по поручению, и люди, для которых они бронируют`, `Aģenti, kas ar pilnvarojumu rezervē ${SERVICES.air.name} lidojumus, un cilvēki, kam tie rezervē`)],
            affects,
            [x('Not decided in the simulation', 'В симуляции не решено', 'Simulācijā nav izlemts'), x(`${REPLAY.noFacts} synthetic requests: no amount or no grant`, `${REPLAY.noFacts} синтетических обращений: нет суммы или поручения`, `${REPLAY.noFacts} sintētiski pieprasījumi: nav summas vai pilnvarojuma`)],
            [activation[0], x('When you approve it, everywhere within 15 minutes', 'После вашего одобрения, везде в течение 15 минут', 'Pēc jūsu apstiprinājuma, visur 15 minūšu laikā')],
            fresh,
            undo,
            [x('Right needed to approve', 'Право для одобрения', 'Apstiprināšanai vajadzīgās tiesības'), [{ text: 'policies.publish', code: true }, x('you have it as owner', 'оно у вас есть как у владельца', 'jums tās ir kā īpašniekam')]],
          ],
        },
        o.demo,
      ],
      acts: {
        approve: x(`Approve version ${POLICY.draft}`, `Одобрить версию ${POLICY.draft}`, `Apstiprināt ${POLICY.draft}. versiju`),
        decline: { text: x('Decline', 'Отклонить', 'Noraidīt'), kind: 'quiet' },
      },
    }),
    'approve-confirm': () => ({
      ...states['second-review'](),
      dialog: {
        title: x(`Approve and publish version ${POLICY.draft}?`, `Одобрить и опубликовать версию ${POLICY.draft}?`, `Apstiprināt un publicēt ${POLICY.draft}. versiju?`),
        ends: [
          [t.version(POLICY.draft), x('In force in Test, everywhere within 15 minutes', 'Действует в тестовой среде, везде в течение 15 минут', 'Spēkā testa vidē, visur 15 minūšu laikā')],
          [t.version(POLICY.published), x('Replaced, kept in history', 'Заменена, остаётся в истории', 'Aizstāta, paliek vēsturē')],
          [x(`Bookings above ${thr(locale)}`, `Бронирования свыше ${thr(locale)}`, `Rezervācijas virs ${thr(locale)}`), x('Wait for the person, or for a manual review when no approver is named', 'Ждут человека, а если согласующий не назван — ручной проверки', 'Gaida cilvēku vai, ja saskaņotājs nav norādīts, manuālu pārbaudi')],
          [x('Your name', 'Ваше имя', 'Jūsu vārds'), x('Recorded as the second person', 'Записывается как имя второго человека', 'Tiek ierakstīts kā otrs cilvēks')],
          [x('To undo', 'Чтобы отменить', 'Lai atceltu'), x('A rollback, which takes one person', 'Откат, его делает один человек', 'Atritināšana, ko veic viens cilvēks')],
        ],
      },
      acts: {
        approve: { text: x('Approve and publish', 'Одобрить и опубликовать', 'Apstiprināt un publicēt'), kind: 'ink', says: x('Version 7 comes into force in Test, with you as its second person.', 'Версия 7 вступает в силу в тестовой среде, второй человек — вы.', '7. versija stājas spēkā testa vidē, un otrs cilvēks esat jūs.') },
        keep: { text: x('Not now', 'Не сейчас', 'Ne tagad'), kind: 'quiet', says: x('Version 6 stays in force, and the request waits for you.', 'Действует версия 6, запрос ждёт вашего решения.', 'Spēkā paliek 6. versija, un pieprasījums gaida jūsu lēmumu.'), focus: true },
      },
      events: t.silence,
    }),
    'approve-not-sent': () =>
      silent(locale, w, {
        object: t.version(POLICY.draft),
        crumb,
        frame: second,
        request: x('Approve and publish it in Test', 'Одобрить и опубликовать в тестовой среде', 'Apstiprināt un publicēt testa vidē'),
        by: STAFF.owner,
        known: [t.inForce, t.version(POLICY.published)],
        back: x('If it arrived, your approval is taken back and version 6 is in force again.', 'Если запрос дошёл, ваше одобрение отменяется и снова действует версия 6.', 'Ja tas ir saņemts, jūsu apstiprinājums tiek atcelts un atkal spēkā ir 6. versija.'),
      }),
    'decision-withdrawn': () => takenBack(locale, states['second-review']()),
    'decline-not-sent': () => recall(locale, w, unsent(locale, w.pair, states['decline-reason']()), x('Withdraw: if your refusal arrived, it is taken back and the change waits for you again.', 'Отзыв: если отказ дошёл, он отменяется и изменение снова ждёт вас.', 'Atsaukšana: ja atteikums ir saņemts, tas tiek atcelts un izmaiņa atkal gaida jūs.')),
    'decline-reason': () => ({
      title: x(`Decline version ${POLICY.draft}`, `Отклонение версии ${POLICY.draft}`, `${POLICY.draft}. versijas noraidīšana`),
      crumb,
      frame: second,
      lead: x(`Version ${POLICY.published} stays in force. The author gets the draft back with your reason.`, `Действует версия ${POLICY.published}. Автор получает черновик обратно вместе с вашей причиной.`, `Spēkā paliek ${POLICY.published}. versija. Autors saņem melnrakstu atpakaļ kopā ar jūsu iemeslu.`),
      blocks: [
        {
          kind: 'form',
          action: w.to('decline'),
          submit: x('Decline and say why', 'Отклонить с причиной', 'Noraidīt ar iemeslu'),
          cancel: { text: t.cancel, href: w.state('second-review'), kind: 'quiet' },
          fields: [{ name: 'reason', label: t.reason, area: true, required: true, value: x('Five requests would go to a manual review. Name an approver in those grants first.', 'Пять запросов ушли бы на ручную проверку. Сначала назовите согласующего в этих поручениях.', 'Pieci pieprasījumi nonāktu manuālā pārbaudē. Vispirms norādiet saskaņotāju šajos pilnvarojumos.'), hint: x(`${STAFF.admin} reads it, and it stays in the audit log.`, `Её прочитает ${STAFF.admin}, и она останется в журнале аудита.`, `To izlasīs ${STAFF.admin}, un tas paliks audita žurnālā.`) }],
        },
      ],
      events: t.silence,
    }),
    declined: () => ({
      title: x('The change is declined', 'Изменение отклонено', 'Izmaiņa ir noraidīta'),
      crumb,
      frame: second,
      lead: x(`Nothing was published. Version ${POLICY.published} stays in force, and version ${POLICY.draft} went back to its author.`, `Ничего не опубликовано. Действует версия ${POLICY.published}, а версия ${POLICY.draft} вернулась к автору.`, `Nekas netika publicēts. Spēkā paliek ${POLICY.published}. versija, bet ${POLICY.draft}. versija atgriezta autoram.`),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Declined by', 'Кто отклонил', 'Kas noraidīja'), [STAFF.owner, d.now]],
            [t.reason, x('Five requests would go to a manual review. Name an approver in those grants first.', 'Пять запросов ушли бы на ручную проверку. Сначала назовите согласующего в этих поручениях.', 'Pieci pieprasījumi nonāktu manuālā pārbaudē. Vispirms norādiet saskaņotāju šajos pilnvarojumos.')],
            [x('Told about it', 'Кому сообщено', 'Kam paziņots'), STAFF.admin],
          ],
        },
      ],
      acts: { history: { text: history, kind: 'quiet' } },
    }),
  };
  if (state === 'stale' || state === 'offline') return held(locale, w, state, states.confirm(), SAID['D05-POLICY-PUBLISH']);
  return states[state]?.();
};

const transfer: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const d = when(locale);
  const frame = o.frame();
  // The import runs in the other installation, which its owner set up and signs in to.
  const here = o.frame(STAFF.owner);
  const own = x('Self-hosted installation', 'Своя установка', 'Pašu instalācija');
  const title = x('Configuration transfer', 'Перенос конфигурации', 'Konfigurācijas pārnešana');
  const never: Cell = { text: x('Never in the file', 'Никогда не попадает в файл', 'Failā nekad nav'), withheld: true };
  const file: Cell = { text: FILE, code: true };
  const notSet: Cell = { text: x('Not set', 'Не задан', 'Nav iestatīts'), tone: 'alert' };
  const inFile = x('In the file', 'В файле', 'Failā');
  const hereNow = x('Here now', 'Здесь сейчас', 'Šeit pašlaik');
  const happens = x('What happens', 'Что произойдёт', 'Kas notiks');
  // chosen: a file is in the control already.
  const importing = (chosen = false): AppSpec => ({
    title: x('Import a configuration', 'Импорт конфигурации', 'Konfigurācijas imports'),
    crumb: own,
    frame: here,
    lead: x('You are in the self-hosted installation now. Choose the file exported from the managed cloud.', 'Вы сейчас в своей установке. Выберите файл, выгруженный из управляемого облака.', 'Jūs tagad esat savā instalācijā. Izvēlieties failu, kas eksportēts no pārvaldītā mākoņa.'),
    blocks: [
      {
        kind: 'form',
        action: w.to('upload'),
        submit: x('Check the file', 'Проверить файл', 'Pārbaudīt failu'),
        cancel: { text: t.cancel, href: w.state('export'), kind: 'quiet' },
        fields: [{ name: 'file', label: x('Export file', 'Файл выгрузки', 'Eksporta fails'), type: 'file', required: true, ...(chosen ? { value: `${FILE}, ${x('48 KB', '48 КБ', '48 KB')}` } : {}), hint: x('Nothing is applied at this step. You see what will be imported first.', 'На этом шаге ничего не применяется. Сначала вы увидите, что будет импортировано.', 'Šajā solī nekas netiek piemērots. Vispirms redzēsiet, kas tiks importēts.') }],
      },
    ],
  });
  // The four references a person gives a value here, and the key, which is never typed in. A name of 20 characters or fewer never breaks.
  const refs: [ref: string, used: string][] = [
    ['stores/api-token', SERVICES.stores.name],
    ['air/sdk-secret', SERVICES.air.name],
    ['hotel/plugin-secret', SERVICES.hotel.name],
    ['hooks/signing', x('Event recipient', 'Получатель событий', 'Notikumu saņēmējs')],
  ];
  // done: how many of the five are set.
  const secrets = (done: 0 | 1 | 5): Block => {
    const isSet: Cell = { text: x('Set', 'Задано', 'Iestatīts'), tone: 'held' };
    const byService = x('The key service of this installation gives it. A private key is never typed in.', 'Его даёт служба ключей этой установки. Закрытый ключ не вводят.', 'To dod šīs instalācijas atslēgu serviss. Privāto atslēgu neievada.');
    return {
      kind: 'table',
      caption: x(`${done} of 5 are set in this installation`, `В этой установке задано ${done} из 5`, `Šajā instalācijā iestatīti ${done} no 5`),
      head: [x('Secret reference', 'Ссылка на секрет', 'Noslēpuma atsauce'), x('Used by', 'Где используется', 'Kur izmanto'), x('State', 'Состояние', 'Stāvoklis'), done === 5 ? x('Set at', 'Когда задано', 'Kad iestatīts') : x('To set it', 'Как задать', 'Kā iestatīt')],
      rows: [
        ...refs.map(([ref, used], n): Row => ({ cells: [{ text: ref, code: true }, used, n < done ? isSet : notSet, n < done ? d.now : { text: x('Set it here', 'Задать здесь', 'Iestatīt šeit'), href: w.to('set-secret') }] })),
        { cells: [{ text: 'receipts/key', code: true }, x('Signing of new receipts', 'Подпись новых квитанций', 'Jaunu kvīšu parakstīšana'), done === 5 ? isSet : { text: x('No key bound', 'Ключ не привязан', 'Atslēga nav piesaistīta'), tone: 'alert' }, done === 5 ? d.now : byService] },
      ],
    };
  };
  // The import is finished only when nothing is left to set.
  const finishLater = {
    events: { set: x('All five are set', 'Все пять заданы', 'Visi pieci ir iestatīti') },
    acts: { done: { text: x('Finish the import', 'Завершить импорт', 'Pabeigt importu'), off: x('The four secrets and the signing key come first', 'Сначала нужны четыре секрета и ключ подписи', 'Vispirms vajadzīgi četri noslēpumi un parakstīšanas atslēga') } },
  };
  // The members of the file who are not here yet: each waits for the owner.
  const waiting: [string, string, string][] = [
    [STAFF.admin, t.roles.admin, t.both],
    [STAFF.operator, t.roles.operator, t.both],
    [STAFF.auditor, t.roles.auditor, t.both],
    [STAFF.member, t.roles.developer, t.test],
  ];
  const states: Record<string, () => AppSpec> = {
    export: () => ({
      title,
      frame,
      lead: x(
        `This moves ${ORG.name} from the managed cloud to a self-hosted installation, or back. The file carries the configuration and the receipts, and no secret.`,
        `Так ${ORG.name} переезжает из управляемого облака в свою установку или обратно. В файле конфигурация и квитанции, секретов в нём нет.`,
        `Tā ${ORG.name} pārceļas no pārvaldīta mākoņa uz pašu instalāciju vai atpakaļ. Failā ir konfigurācija un kvītis, un nav neviena noslēpuma.`,
      ),
      blocks: [
        {
          kind: 'pairs',
          sides: [
            {
              title: x('In the file', 'В файле', 'Failā'),
              rows: [
                [x('Services', 'Сервисы', 'Pakalpojumi'), x('4, with mappings and every manifest version', '4, с сопоставлениями и всеми версиями манифестов', '4, ar kartējumiem un visām manifestu versijām')],
                [x('Policies', 'Политики', 'Politikas'), x('Every version with its author', 'Все версии с авторами', 'Visas versijas ar autoriem')],
                [x('Members and roles', 'Участники и роли', 'Dalībnieki un lomas'), x('6 members, 1 of them deactivated', '6 участников, 1 из них деактивирован', '6 dalībnieki, 1 no tiem deaktivizēts')],
                [x('History', 'История', 'Vēsture'), x('Receipts, with identifiers and signatures', 'Квитанции с идентификаторами и подписями', 'Kvītis ar identifikatoriem un parakstiem')],
              ],
            },
            {
              title: x('Left out', 'Не выгружается', 'Netiek eksportēts'),
              rows: [
                [x('Secrets of credentials', 'Секреты учётных данных', 'Akreditācijas datu noslēpumi'), never],
                [x('Private signing keys', 'Закрытые ключи подписи', 'Privātās parakstīšanas atslēgas'), never],
                [x('Secrets of services and recipients', 'Секреты сервисов и получателей', 'Pakalpojumu un saņēmēju noslēpumi'), never],
                [
                  x('Audit log', 'Журнал аудита', 'Audita žurnāls'),
                  x(
                    'Not in your file. An owner or an auditor exports it whole under Exports.',
                    'В вашем файле его нет. Целиком его выгружает владелец или аудитор в разделе «Выгрузки».',
                    'Jūsu failā tā nav. Visu to sadaļā „Eksporti” eksportē īpašnieks vai auditors.',
                  ),
                ],
              ],
            },
          ],
        },
        { kind: 'text', text: x('The file is kept for 24 hours and then deleted.', 'Файл хранится 24 часа, затем удаляется.', 'Fails tiek glabāts 24 stundas un pēc tam dzēsts.') },
      ],
      acts: { export: x('Create the export', 'Создать выгрузку', 'Izveidot eksportu') },
      extra: [{ text: x('Import a file', 'Импортировать файл', 'Importēt failu'), href: w.state('import'), kind: 'quiet' }],
      events: { 'not-sent': x('No answer came', 'Ответа не было', 'Atbildes nebija') },
    }),
    'export-not-sent': () =>
      unsent(
        locale,
        w.pair,
        states.export(),
        x('It is not known whether the file was made. Create the export again: the same request never makes two files.', 'Неизвестно, создан ли файл. Создайте выгрузку ещё раз: один и тот же запрос не создаёт двух файлов.', 'Nav zināms, vai fails ir izveidots. Izveidojiet eksportu vēlreiz: viens un tas pats pieprasījums neizveido divus failus.'),
      ),
    exported: () => ({
      title: x('The export is ready', 'Выгрузка готова', 'Eksports ir gatavs'),
      frame,
      lead: x('The file is kept until the time below and then deleted. It holds no secret. The import is done in the other installation, under its own sign-in.', 'Файл хранится до указанного ниже времени, затем удаляется. Секретов в нём нет. Импорт идёт в другой установке, со своим входом.', 'Fails tiek glabāts līdz zemāk norādītajam laikam un pēc tam dzēsts. Noslēpumu tajā nav. Imports notiek otrā instalācijā, ar savu pierakstīšanos.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.file, file],
            [x('Size', 'Размер', 'Izmērs'), x('48 KB', '48 КБ', '48 KB')],
            [x('Checksum, SHA-256', 'Контрольная сумма, SHA-256', 'Kontrolsumma, SHA-256'), { text: '3e7b90c41f6a2d58b7e0c9a41d3352f86a07e1bb94c2d6f05a8e37c1904fd150', code: true }],
            [x('Created', 'Создан', 'Izveidots'), [d.now, STAFF.admin]],
            [x('Kept until', 'Хранится до', 'Glabājas līdz'), [x('30 Dec 2026, 14:10 EET', '30 декабря 2026, 14:10 EET', '2026. gada 30. decembrim, 14:10 EET'), x('24 hours from now', 'ещё 24 часа', 'vēl 24 stundas')]],
          ],
        },
        {
          kind: 'table',
          caption: x('What the file holds', 'Что в файле', 'Kas ir failā'),
          head: [x('Part', 'Часть', 'Daļa'), x('Contents', 'Содержимое', 'Saturs')],
          rows: [
            { cells: [x('Services', 'Сервисы', 'Pakalpojumi'), `${SERVICES.stores.name}, ${SERVICES.air.name}, ${SERVICES.hotel.name}, ${SERVICES.weather.name}`] },
            { cells: [x('Manifests', 'Манифесты', 'Manifesti'), x('Every version: up to 4, 7, 2 and 1', 'Все версии: до 4, 7, 2 и 1', 'Visas versijas: līdz 4., 7., 2. un 1.')] },
            { cells: [x('Policies', 'Политики', 'Politikas'), x(`${t.policy}: versions 1 to 6 and draft 7`, `${t.policy}: версии с 1 по 6 и черновик 7`, `${t.policy}: 1.–6. versija un 7. melnraksts`)] },
            { cells: [x('Members and roles', 'Участники и роли', 'Dalībnieki un lomas'), x('6 members, 7 roles', '6 участников, 7 ролей', '6 dalībnieki, 7 lomas')] },
            { cells: [x('History', 'История', 'Vēsture'), x('Receipts with their signatures', 'Квитанции с подписями', 'Kvītis ar parakstiem')] },
            { cells: [x('Audit log', 'Журнал аудита', 'Audita žurnāls'), { text: x('Not in this file: the owner or the auditor exports it', 'В этом файле нет: его выгружает владелец или аудитор', 'Šajā failā nav: to eksportē īpašnieks vai auditors'), withheld: true }] },
            { cells: [x('Secrets', 'Секреты', 'Noslēpumi'), { text: x('None', 'Нет', 'Nav'), withheld: true }] },
          ],
        },
      ],
      acts: { download: x('Download the file, 48 KB', 'Скачать файл, 48 КБ', 'Lejupielādēt failu, 48 KB'), import: { text: x('Open the self-hosted import', 'Импорт в своей установке', 'Imports savā instalācijā'), kind: 'quiet' } },
    }),
    import: () => ({ ...importing(), events: { 'not-sent': x('The upload broke off', 'Загрузка прервалась', 'Augšupielāde pārtrūka') } }),
    'upload-failed': () =>
      unsent(
        locale,
        w.pair,
        importing(true),
        x('The connection closed before the whole file was sent, so it was neither checked nor applied. The file is still chosen below. Send it again.', 'Соединение закрылось раньше, чем файл был отправлен целиком, поэтому он не проверен и не применён. Файл ниже всё ещё выбран. Отправьте его снова.', 'Savienojums aizvērās, pirms viss fails bija nosūtīts, tāpēc tas nav ne pārbaudīts, ne piemērots. Fails zemāk joprojām ir izvēlēts. Nosūtiet to vēlreiz.'),
        x('The file was not uploaded', 'Файл не загружен', 'Fails netika augšupielādēts'),
      ),
    'import-review': () => ({
      title: x('Review the import', 'Проверка импорта', 'Importa pārskatīšana'),
      crumb: own,
      frame: here,
      lead: x(
        'Every identifier and every signed record stays as it was. 2 items conflict with what this installation already has, and nothing is applied yet.',
        'Все идентификаторы и все подписанные записи остаются прежними. 2 элемента конфликтуют с тем, что уже есть в этой установке, и пока ничего не применено.',
        'Visi identifikatori un visi parakstītie ieraksti paliek tādi paši. 2 vienības konfliktē ar to, kas šajā instalācijā jau ir, un vēl nekas nav piemērots.',
      ),
      marks: [
        [x('Identifiers', 'Идентификаторы', 'Identifikatori'), { text: x('Preserved', 'Сохранены', 'Saglabāti'), tone: 'held' }],
        [x('Evidence', 'Доказательства', 'Pierādījumi'), { text: x('Signatures verified', 'Подписи проверены', 'Paraksti pārbaudīti'), tone: 'held' }],
        [x('Secrets', 'Секреты', 'Noslēpumi'), { text: x('Not in the file', 'В файле нет', 'Failā nav'), tone: 'held' }],
        [x('Conflicts', 'Конфликты', 'Konflikti'), { text: x('2, resolved below', '2, решение ниже', '2, risinājums zemāk'), tone: 'held' }],
      ],
      blocks: [
        { kind: 'head', text: x('2 conflicts and what the import does with each', '2 конфликта и что импорт делает с каждым', '2 konflikti un ko imports dara ar katru') },
        {
          kind: 'parts',
          items: [
            {
              title: x('Member', 'Участник', 'Dalībnieks'),
              status: { text: x('Merged into one', 'Объединяется в одного', 'Apvienots vienā'), tone: 'held' },
              rows: [
                [x('Address', 'Адрес', 'Adrese'), mail(STAFF.owner)],
                [inFile, t.roles.owner],
                [hereNow, x('Owner who set up this installation', 'Владелец, создавший эту установку', 'Īpašnieks, kas izveidoja šo instalāciju')],
                [happens, x('One member. The local sign-in stays.', 'Один участник. Локальный вход остаётся.', 'Viens dalībnieks. Vietējā pierakstīšanās paliek.')],
              ],
            },
            {
              title: x('Event recipient', 'Получатель событий', 'Notikumu saņēmējs'),
              status: { text: x('Imported one skipped', 'Импортируемый пропущен', 'Importētais izlaists'), tone: 'held' },
              rows: [
                [x('Address', 'Адрес', 'Adrese'), { text: OPS_IDS.recipientOk, code: true }],
                [inFile, x('Event recipient in Test', 'Получатель событий в тестовой среде', 'Notikumu saņēmējs testa vidē')],
                [hereNow, x('The same address is registered', 'Тот же адрес уже зарегистрирован', 'Tā pati adrese jau ir reģistrēta')],
                [happens, x('The local one stays, the imported one is skipped.', 'Локальный остаётся, импортируемый пропускается.', 'Vietējais paliek, importētais tiek izlaists.')],
              ],
            },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [t.file, file],
            [x('Flight of 28 Dec 2026', 'Рейс 28 декабря 2026', '2026. gada 28. decembra lidojums'), [{ text: OPS_IDS.flightBefore, code: true }, x('the same identifier here', 'здесь тот же идентификатор', 'šeit tas pats identifikators')]],
            [x('Its receipt', 'Её квитанция', 'Tās kvīts'), [{ text: OPS_IDS.receiptBefore, code: true }, x(`signature verified with ${IDS.key}`, `подпись проверена ключом ${IDS.key}`, `paraksts pārbaudīts ar ${IDS.key}`)]],
            [x('Audit log', 'Журнал аудита', 'Audita žurnāls'), x('Not in this file. The owner imports it separately, whole and in the same order.', 'В этом файле его нет. Владелец импортирует его отдельно, целиком и в том же порядке.', 'Šajā failā tā nav. Īpašnieks to importē atsevišķi, visu un tajā pašā secībā.')],
          ],
        },
      ],
      acts: { apply: { text: x('Review and apply', 'Проверить и применить', 'Pārskatīt un piemērot'), kind: 'primary' }, back: { text: x('Choose another file', 'Выбрать другой файл', 'Izvēlēties citu failu'), kind: 'quiet' } },
    }),
    'apply-confirm': () => ({
      ...states['import-review'](),
      dialog: {
        title: x('Apply this import?', 'Применить этот импорт?', 'Piemērot šo importu?'),
        text: x('This needs the right config.transfer. The way back from a finished import is another import.', 'Для этого нужно право config.transfer. Обратный путь после завершённого импорта — ещё один импорт.', 'Tam vajadzīgas tiesības config.transfer. Atpakaļceļš no pabeigta importa ir vēl viens imports.'),
        ends: [
          [x('Services and manifests', 'Сервисы и манифесты', 'Pakalpojumi un manifesti'), x('4 services are added with every manifest version', 'Добавляются 4 сервиса со всеми версиями манифестов', 'Tiek pievienoti 4 pakalpojumi ar visām manifestu versijām')],
          [x('Policies', 'Политики', 'Politikas'), x(`Versions 1 to 6 and draft 7 of ${t.policy} replace the empty set here`, `Версии с 1 по 6 и черновик 7 политики ${t.policy} заменяют пустой набор этой установки`, `Politikas ${t.policy} 1.–6. versija un 7. melnraksts aizstāj šeit esošo tukšo kopu`)],
          [x('Members and roles', 'Участники и роли', 'Dalībnieki un lomas'), x(`4 members are added without access and sign in only after you approve them. ${STAFF.developer} stays deactivated.`, `4 участника добавляются без доступа и войдут только после вашего одобрения. ${STAFF.developer} остаётся деактивированным.`, `4 dalībnieki tiek pievienoti bez piekļuves un varēs pierakstīties tikai pēc jūsu apstiprinājuma. ${STAFF.developer} paliek deaktivizēts.`)],
          [x('The owner here', 'Владелец этой установки', 'Šīs instalācijas īpašnieks'), x('Merged with the owner in the file. The local sign-in stays.', 'Объединяется с владельцем из файла. Локальный вход остаётся.', 'Tiek apvienots ar failā esošo īpašnieku. Vietējā pierakstīšanās paliek.')],
          [x('Event recipient', 'Получатель событий', 'Notikumu saņēmējs'), x('The local one stays, the imported one is skipped', 'Локальный остаётся, импортируемый пропускается', 'Vietējais paliek, importētais tiek izlaists')],
          [x('Secrets', 'Секреты', 'Noslēpumi'), x('None is imported. You set them in the next step.', 'Ни один не импортируется. Вы зададите их на следующем шаге.', 'Neviens netiek importēts. Tos iestatīsiet nākamajā solī.')],
        ],
      },
      acts: {
        apply: { text: x('Apply the import', 'Применить импорт', 'Piemērot importu'), kind: 'ink', says: x(`The services, policies and members of the file are added here. No secret is imported: you set them in the next step.`, `Сервисы, политики и участники из файла добавляются сюда. Секреты не импортируются: вы зададите их на следующем шаге.`, `Faila pakalpojumi, politikas un dalībnieki tiek pievienoti šeit. Noslēpumi netiek importēti: tos iestatīsiet nākamajā solī.`) },
        keep: { text: x('Do not apply', 'Не применять', 'Nepiemērot'), says: x(`Nothing is applied. The checked file stays ready.`, `Ничего не применяется. Проверенный файл остаётся готовым.`, `Nekas netiek piemērots. Pārbaudītais fails paliek gatavs.`), focus: true },
      },
      events: t.silence,
    }),
    'apply-not-sent': () =>
      silent(locale, w, {
        object: x('Import', 'Импорт', 'Imports'),
        crumb: own,
        frame: here,
        request: x('Apply the import', 'Применить импорт', 'Piemērot importu'),
        by: STAFF.owner,
        more: [[t.file, file]],
        known: [x('Policies here', 'Политики здесь', 'Politikas šeit'), x('An empty set', 'Пустой набор', 'Tukša kopa')],
        back: x('If it arrived, what it added here is removed.', 'Если запрос дошёл, добавленное им здесь удаляется.', 'Ja tas ir saņemts, tā šeit pievienotais tiek noņemts.'),
      }),
    'apply-withdrawn': () => takenBack(locale, states['import-review']()),
    'secrets-required': () => ({
      title: x('Set the secrets again', 'Задайте секреты заново', 'Iestatiet noslēpumus no jauna'),
      crumb: own,
      frame: here,
      lead: x(
        'The configuration is imported. Secrets are never transferred, so each one below must be set in this installation before what uses it can work.',
        'Конфигурация импортирована. Секреты никогда не переносятся, поэтому каждый из перечисленных нужно задать в этой установке, иначе то, что от него зависит, не заработает.',
        'Konfigurācija ir importēta. Noslēpumi nekad netiek pārnesti, tāpēc katrs zemāk minētais jāiestata šajā instalācijā, citādi tas, kas to izmanto, nedarbosies.',
      ),
      blocks: [
        secrets(0),
        {
          kind: 'facts',
          rows: [
            [x('Credentials', 'Учётные данные', 'Akreditācijas dati'), x('Not imported. Create new ones here: each secret is shown once, when it is created.', 'Не импортируются. Создайте здесь новые: секрет каждого показывается один раз, при создании.', 'Netiek importēti. Izveidojiet šeit jaunus: katra noslēpums tiek parādīts vienreiz, izveidošanas brīdī.')],
            [x('Old receipts', 'Старые квитанции', 'Vecās kvītis'), x('Still verify: the public part of the old key is in the file.', 'Проверяются по-прежнему: открытая часть старого ключа есть в файле.', 'Joprojām pārbaudāmas: vecās atslēgas publiskā daļa ir failā.')],
            [x('Where to set a secret', 'Где задать секрет', 'Kur iestatīt noslēpumu'), x('Here, one at a time. A value is never shown again.', 'Здесь, по одному. Значение больше не показывается.', 'Šeit, pa vienam. Vērtība vairs netiek rādīta.')],
          ],
        },
      ],
      ...finishLater,
    }),
    'secret-edit': () => ({
      title: x('Set a secret', 'Задать секрет', 'Iestatīt noslēpumu'),
      crumb: own,
      frame: here,
      lead: x('The value goes to the secret store of this installation. It is not shown again, here or in the log.', 'Значение попадает в хранилище секретов этой установки. Больше оно не показывается ни здесь, ни в журнале.', 'Vērtība nonāk šīs instalācijas noslēpumu krātuvē. Ne šeit, ne žurnālā tā vairs netiek rādīta.'),
      blocks: [
        {
          kind: 'form',
          action: w.to('save'),
          submit: x('Set the secret', 'Задать секрет', 'Iestatīt noslēpumu'),
          cancel: { text: t.cancel, href: w.state('secrets-required'), kind: 'quiet' },
          fields: [
            { name: 'ref', label: x('Secret reference', 'Ссылка на секрет', 'Noslēpuma atsauce'), value: refs[0][0], options: refs.map(([ref, used]): [string, string] => [ref, `${ref}, ${used}`]) },
            { name: 'value', label: x('Value', 'Значение', 'Vērtība'), type: 'password', required: true, hint: x('Take it from the service that uses it.', 'Возьмите его в сервисе, который им пользуется.', 'Paņemiet to pakalpojumā, kas to izmanto.') },
          ],
        },
      ],
      events: t.silence,
    }),
    'secret-not-sent': () =>
      recall(
        locale,
        w,
        unsent(
          locale,
          w.pair,
          states['secret-edit'](),
          x('It is not known whether the value was stored. A page never keeps a secret, so enter it again: the same reference is set once, not twice.', 'Неизвестно, сохранено ли значение. Страница секрет не хранит, поэтому введите его снова: одна и та же ссылка задаётся один раз, не дважды.', 'Nav zināms, vai vērtība ir saglabāta. Lapa noslēpumu neglabā, tāpēc ievadiet to vēlreiz: viena un tā pati atsauce tiek iestatīta vienreiz, nevis divreiz.'),
        ),
        x('Withdraw: if the value was stored, it is deleted.', 'Отзыв: если значение сохранено, оно удаляется.', 'Atsaukšana: ja vērtība ir saglabāta, tā tiek dzēsta.'),
      ),
    'secret-withdrawn': () => takenBack(locale, states['secrets-required']()),
    'secret-saved': () => ({
      title: x('1 secret is set, 4 to go', '1 секрет задан, осталось 4', '1 noslēpums iestatīts, palikuši 4'),
      crumb: own,
      frame: here,
      lead: x(`${refs[0][0]} has a value now, so ${SERVICES.stores.name} can be read here.`, `У ${refs[0][0]} теперь есть значение, поэтому ${SERVICES.stores.name} здесь можно читать.`, `Atsaucei ${refs[0][0]} tagad ir vērtība, tāpēc ${SERVICES.stores.name} šeit var lasīt.`),
      blocks: [secrets(1)],
      ...finishLater,
    }),
    'secrets-set': () => ({
      title: x('All five are set', 'Все пять заданы', 'Visi pieci ir iestatīti'),
      crumb: own,
      frame: here,
      lead: x('What uses them can work now. No value is shown again.', 'Всё, что ими пользуется, теперь может работать. Ни одно значение больше не показывается.', 'Viss, kas tos izmanto, tagad var darboties. Neviena vērtība vairs netiek rādīta.'),
      blocks: [secrets(5)],
      acts: { done: x('Finish the import', 'Завершить импорт', 'Pabeigt importu') },
    }),
    imported: () => ({
      title: x('The configuration works here', 'Конфигурация работает здесь', 'Konfigurācija darbojas šeit'),
      crumb: own,
      frame: here,
      lead: x(
        `${ORG.name} now runs on this self-hosted installation. It needs no cloud account, no license check and no billing to work.`,
        `${ORG.name} теперь работает в своей установке. Для работы ей не нужны ни учётная запись облака, ни проверка лицензии, ни биллинг.`,
        `${ORG.name} tagad darbojas šajā pašu instalācijā. Darbam tai nav vajadzīgs ne mākoņa konts, ne licenses pārbaude, ne norēķini.`,
      ),
      marks: [
        [x('Configuration', 'Конфигурация', 'Konfigurācija'), { text: x('Imported', 'Импортирована', 'Importēta'), tone: 'held' }],
        [x('Identifiers and evidence', 'Идентификаторы и доказательства', 'Identifikatori un pierādījumi'), { text: x('Preserved', 'Сохранены', 'Saglabāti'), tone: 'held' }],
        [x('Secrets', 'Секреты', 'Noslēpumi'), { text: x('Set here', 'Заданы здесь', 'Iestatīti šeit'), tone: 'held' }],
        [x('Members', 'Участники', 'Dalībnieki'), { text: x('4 wait for your approval', '4 ждут вашего одобрения', '4 gaida jūsu apstiprinājumu'), tone: 'open' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Audit log', 'Журнал аудита', 'Audita žurnāls'), x('Not here yet. It is a file of its own: the owner or the auditor exports it in the cloud and imports it here.', 'Его здесь пока нет. Это отдельный файл: владелец или аудитор выгружает его в облаке и импортирует здесь.', 'Tā šeit vēl nav. Tas ir atsevišķs fails: īpašnieks vai auditors to eksportē mākonī un importē šeit.')],
            [x('Receipts issued in the cloud', 'Квитанции, выданные в облаке', 'Mākonī izdotās kvītis'), x('Verify here and offline, without the cloud', 'Проверяются здесь и автономно, без облака', 'Pārbaudāmas šeit un bezsaistē, bez mākoņa')],
            [x('The organization in the cloud', 'Организация в облаке', 'Organizācija mākonī'), x('Unchanged. It is closed there, by its owner, when you decide.', 'Не изменена. Её закрывает там владелец, когда вы решите.', 'Nav mainīta. To tur slēdz īpašnieks, kad jūs izlemjat.')],
            [x('The way back', 'Обратный путь', 'Ceļš atpakaļ'), x('The same export and import, in the other direction', 'Те же выгрузка и импорт в обратную сторону', 'Tas pats eksports un imports pretējā virzienā')],
          ],
        },
      ],
      acts: { members: x('See who waits', 'Посмотреть, кто ждёт', 'Skatīt, kas gaida'), services: { text: x('Open services', 'Открыть сервисы', 'Atvērt pakalpojumus'), kind: 'quiet' } },
    }),
    'members-waiting': () => ({
      title: x('Let these four members in?', 'Впустить этих четырёх участников?', 'Ielaist šos četrus dalībniekus?'),
      crumb: own,
      frame: here,
      lead: x('They came with the file and cannot sign in here yet. Each gets the role named below, and nothing more. The deactivated member is not among them.', 'Они пришли вместе с файлом и пока не могут здесь войти. Каждый получает указанную ниже роль и ничего больше. Деактивированного участника среди них нет.', 'Viņi atnāca kopā ar failu un šeit vēl nevar pierakstīties. Katrs saņem zemāk norādīto lomu un neko vairāk. Deaktivizētā dalībnieka viņu vidū nav.'),
      blocks: [{ kind: 'table', caption: x('4 members from the file', '4 участника из файла', '4 dalībnieki no faila'), head: [x('Member', 'Участник', 'Dalībnieks'), t.role, x('Environments', 'Среды', 'Vides')], rows: waiting.map(([name, role, envs]): Row => ({ cells: [{ text: name, note: mail(name) }, role, envs] })) }],
      acts: { approve: x('Let the four in', 'Впустить всех четверых', 'Ielaist visus četrus'), back: { text: x('Not now', 'Не сейчас', 'Ne tagad'), kind: 'quiet' } },
    }),
    'members-approved': () => ({
      title: x('The four members can sign in', 'Четыре участника могут войти', 'Četri dalībnieki var pierakstīties'),
      crumb: own,
      frame: here,
      lead: x('Each keeps the role of the file. The move is complete except for the audit log.', 'У каждого роль из файла. Перенос завершён, кроме журнала аудита.', 'Katram paliek loma no faila. Pārnešana ir pabeigta, izņemot audita žurnālu.'),
      blocks: [{ kind: 'facts', rows: [[x('Approved by', 'Кто одобрил', 'Kas apstiprināja'), [STAFF.owner, d.now]], [x('Members', 'Участники', 'Dalībnieki'), waiting.map(([name]) => name).join(', ')], [x('Audit log', 'Журнал аудита', 'Audita žurnāls'), x('Not here yet. It is a file of its own: the owner or the auditor exports it in the cloud and imports it here.', 'Его здесь пока нет. Это отдельный файл: владелец или аудитор выгружает его в облаке и импортирует здесь.', 'Tā šeit vēl nav. Tas ir atsevišķs fails: īpašnieks vai auditors to eksportē mākonī un importē šeit.')]] }],
      acts: { services: x('Open services', 'Открыть сервисы', 'Atvērt pakalpojumus') },
    }),
    'import-invalid': () => ({
      title: x('Import a configuration', 'Импорт конфигурации', 'Konfigurācijas imports'),
      crumb: own,
      frame: here,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('This file cannot be imported', 'Этот файл нельзя импортировать', 'Šo failu nevar importēt'),
          text: x('Nothing was applied and this installation is unchanged.', 'Ничего не применено, установка не изменилась.', 'Nekas nav piemērots, un instalācija nav mainīta.'),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.file, { text: OTHER_FILE, code: true }],
            [x('Format of the file', 'Формат файла', 'Faila formāts'), x('Version 3', 'Версия 3', '3. versija')],
            [x('This installation reads', 'Эта установка читает', 'Šī instalācija lasa'), x('Versions 1 and 2', 'Версии 1 и 2', '1. un 2. versiju')],
            [x('What to do', 'Что делать', 'Ko darīt'), x('Update this installation, or export again from an installation of the same version.', 'Обновите эту установку или сделайте выгрузку из установки той же версии.', 'Atjauniniet šo instalāciju vai eksportējiet vēlreiz no tās pašas versijas instalācijas.')],
            [t.changed, t.nothing],
          ],
        },
      ],
      acts: { back: { text: x('Choose another file', 'Выбрать другой файл', 'Izvēlēties citu failu'), kind: 'quiet' } },
    }),
  };
  if (state === 'stale' || state === 'offline') return held(locale, w, state, states.export(), SAID['D05-CONFIG-TRANSFER']);
  return states[state]?.();
};

const production: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const d = when(locale);
  const frame = o.frame(STAFF.owner);
  const title = x('Enable production', 'Включение рабочей среды', 'Darba vides ieslēgšana');
  const address = x('Address', 'Адрес', 'Adrese');
  const manifest = (n: number, said: string) => x(`Manifest version ${n}: ${said}`, `Манифест версии ${n}: ${said}`, `Manifesta ${n}. versija: ${said}`);
  const passed = x('passed', 'пройден', 'izturēts');
  // The moment this page read the four prerequisites, said once.
  const old = state === 'stale';
  const marks: [string, Cell][] = [[x('Checked', 'Проверено', 'Pārbaudīts'), t.day(old ? '13:22' : '14:09')]];
  // Each prerequisite keeps its own ring. links: where a missing one is put right.
  const checks = (links?: { tests: string; recipients: string }): Block => ({
    kind: 'parts',
    items: [
      {
        title: x('Contract tests', 'Контрактные тесты', 'Līguma testi'),
        status: links
          ? { text: x('1 not passed', '1 не пройден', '1 nav izturēts'), tone: 'alert' }
          : { text: x('3 passed, 1 has nothing to check', '3 пройдены, 1 проверять нечего', '3 izturēti, 1 nav ko pārbaudīt'), tone: 'held' },
        rows: [
          [SERVICES.stores.name, manifest(SERVICES.stores.manifest, links ? x('no passed test', 'нет пройденного теста', 'nav izturēta testa') : passed)],
          [SERVICES.air.name, manifest(SERVICES.air.manifest, passed)],
          [SERVICES.hotel.name, manifest(SERVICES.hotel.manifest, passed)],
          [SERVICES.weather.name, x('Read only: write is not enabled, nothing to test', 'Только чтение: запись не включена, проверять нечего', 'Tikai lasīšana: rakstīšana nav ieslēgta, nav ko testēt')],
          ...(links ? [[x('To put it right', 'Как исправить', 'Kā to labot'), { text: x('Open the tests', 'Открыть тесты', 'Atvērt testus'), href: links.tests }] as [string, Cell]] : []),
        ],
      },
      {
        title: x('Event recipient', 'Получатель событий', 'Notikumu saņēmējs'),
        status: links ? { text: x('Isolated', 'Изолирован', 'Izolēts'), tone: 'alert' } : { text: x('Acknowledged', 'Получено', 'Saņemts'), tone: 'held' },
        rows: links
          ? [
              [address, { text: OPS_IDS.recipientBad, code: true }],
              [x('Why', 'Почему', 'Kāpēc'), x('ERP is the recipient chosen for Live. It answers 200 without the ACK contract, so nothing proves that it stored a receipt.', 'Для рабочей среды выбран получатель ERP. Он отвечает 200 без контракта ACK, поэтому ничто не доказывает, что он сохранил квитанцию.', 'Darba videi izvēlēts saņēmējs ERP. Tas atbild 200 bez ACK līguma, tāpēc nekas nepierāda, ka tas saglabāja kvīti.')],
              [x('To put it right', 'Как исправить', 'Kā to labot'), { text: x('Open ERP', 'Открыть ERP', 'Atvērt ERP'), href: links.recipients }],
            ]
          : [
              [address, { text: OPS_IDS.recipientOk, code: true }],
              [x('Test event', 'Тестовое событие', 'Testa notikums'), x('Acknowledged with a matching digest', 'Получено, дайджест совпал', 'Saņemts, kontrolsumma sakrīt')],
            ],
      },
      {
        title: x('Policy', 'Политика', 'Politika'),
        status: { text: x('Version 6 published', 'Версия 6 опубликована', '6. versija publicēta'), tone: 'held' },
        rows: [
          [t.version(POLICY.published), x(`${t.policy}: in force, goes to Live`, `${t.policy}: действует, переходит в рабочую среду`, `${t.policy}: spēkā, pāriet uz darba vidi`)],
          [t.version(POLICY.draft), old ? x('A draft. It does not go to Live.', 'Черновик. В рабочую среду не переходит.', 'Melnraksts. Uz darba vidi nepāriet.') : x(`Waits for the second person since ${AT.asked} EET. It does not go to Live.`, `Ждёт второго человека с ${AT.asked} EET. В рабочую среду не переходит.`, `Gaida otru cilvēku kopš ${AT.asked} EET. Uz darba vidi nepāriet.`)],
        ],
      },
      {
        title: x('Receipt signing key', 'Ключ подписи квитанций', 'Kvīšu parakstīšanas atslēga'),
        status: { text: x('Active', 'Активен', 'Aktīva'), tone: 'lit' },
        rows: [[x('Key', 'Ключ', 'Atslēga'), { text: IDS.key, code: true }]],
      },
    ],
  });
  const lead = x(
    'All four prerequisites hold. Production is switched on separately from Test and starts without secrets and without decisions.',
    'Все четыре условия выполнены. Рабочая среда включается отдельно от тестовой и начинает без секретов и без решений.',
    'Visi četri priekšnosacījumi ir izpildīti. Darba vidi ieslēdz atsevišķi no testa vides, un tā sākas bez noslēpumiem un bez lēmumiem.',
  );
  const states: Record<string, () => AppSpec> = {
    checklist: () => ({ title, frame, lead, marks, blocks: [checks()], acts: { continue: x('Review and enable', 'Проверить и включить', 'Pārskatīt un ieslēgt') } }),
    blocked: () => ({
      title: x('Production is not ready', 'Рабочая среда не готова', 'Darba vide nav gatava'),
      frame,
      lead: x('2 of 4 prerequisites are missing, so production cannot be enabled yet. Nothing was switched on.', 'Не выполнены 2 условия из 4, поэтому рабочую среду пока включить нельзя. Ничего не включено.', 'Nav izpildīti 2 no 4 priekšnosacījumiem, tāpēc darba vidi vēl nevar ieslēgt. Nekas nav ieslēgts.'),
      marks,
      blocks: [checks({ tests: w.to('tests'), recipients: w.to('recipients') })],
    }),
    confirm: () => ({
      title,
      frame,
      lead,
      marks,
      blocks: [checks()],
      dialog: {
        title: x(`Enable production for ${ORG.name}?`, `Включить рабочую среду для ${ORG.name}?`, `Ieslēgt darba vidi organizācijai ${ORG.name}?`),
        text: x(
          'This needs the right production.enable, which only the owner has. Live starts with the configuration of Test and nothing else.',
          'Для этого нужно право production.enable, оно есть только у владельца. Рабочая среда начинает с конфигурации тестовой и больше ни с чем.',
          'Tam vajadzīgas tiesības production.enable, kas ir tikai īpašniekam. Darba vide sākas ar testa vides konfigurāciju un neko citu.',
        ),
        ends: [
          [x('Services and manifests', 'Сервисы и манифесты', 'Pakalpojumi un manifesti'), x('Copied to Live', 'Копируются в рабочую среду', 'Tiek kopēti uz darba vidi')],
          [t.policy, x('Version 6 goes to Live. Version 7 waits for approval and stays out.', 'В рабочую среду переходит версия 6. Версия 7 ждёт согласования и не переходит.', 'Uz darba vidi pāriet 6. versija. 7. versija gaida saskaņojumu un nepāriet.')],
          [x('Event recipient, signing key', 'Получатель событий, ключ подписи', 'Notikumu saņēmējs, parakstīšanas atslēga'), x('The same ones serve Live. The secret of the recipient is set again.', 'В рабочей среде служат те же. Секрет получателя задаётся заново.', 'Darba vidē kalpo tie paši. Saņēmēja noslēpums jāiestata no jauna.')],
          [x('Write', 'Запись', 'Rakstīšana'), x('Not enabled by this: off for every service in Live', 'Этим не включается: выключена для каждого сервиса в рабочей среде', 'Ar šo netiek ieslēgta: darba vidē izslēgta katram pakalpojumam')],
          [x('Switching off again', 'Выключить снова', 'Izslēgt atkal'), x('The owner can switch Live off later. What was done in Live stays in history.', 'Владелец может выключить рабочую среду позже. Сделанное в ней остаётся в истории.', 'Īpašnieks vēlāk var izslēgt darba vidi. Tajā paveiktais paliek vēsturē.')],
          [x('Secrets and credentials', 'Секреты и учётные данные', 'Noslēpumi un akreditācijas dati'), x('Not copied: set each in Live', 'Не копируются: задайте каждый в рабочей среде', 'Netiek kopēti: iestatiet katru darba vidē')],
          [x('Decisions, consents and grants', 'Решения, согласия и поручения', 'Lēmumi, piekrišanas un pilnvarojumi'), x('Not copied: each is given again in Live', 'Не копируются: каждое даётся в рабочей среде заново', 'Netiek kopēti: katrs darba vidē tiek dots no jauna')],
          [x('Test', 'Тестовая среда', 'Testa vide'), x('Keeps working, unchanged', 'Работает дальше без изменений', 'Turpina darboties bez izmaiņām')],
        ],
      },
      acts: {
        enable: { text: x('Enable production', 'Включить рабочую среду', 'Ieslēgt darba vidi'), kind: 'ink', says: x(`Live starts with the configuration of Test. Write stays off, and no secret, decision or grant is copied.`, `Рабочая среда запускается с конфигурацией тестовой. Запись остаётся выключенной; секреты, решения и поручения не копируются.`, `Darba vide sāk darbu ar testa vides konfigurāciju. Rakstīšana paliek izslēgta; noslēpumi, lēmumi un pilnvarojumi netiek kopēti.`) },
        keep: { text: x('Not now', 'Не сейчас', 'Ne tagad'), says: x(`Nothing changes. Live stays off.`, `Ничего не меняется. Рабочая среда остаётся выключенной.`, `Nekas nemainās. Darba vide paliek izslēgta.`), focus: true },
      },
      events: t.silence,
    }),
    'enable-not-sent': () =>
      silent(locale, w, {
        object: t.live,
        frame,
        request: x('Enable production', 'Включить рабочую среду', 'Ieslēgt darba vidi'),
        by: STAFF.owner,
        known: [t.live, x('Off', 'Выключена', 'Izslēgta')],
        back: x('If it arrived, Live is switched off again.', 'Если запрос дошёл, рабочая среда снова выключается.', 'Ja tas ir saņemts, darba vide atkal tiek izslēgta.'),
      }),
    'enable-withdrawn': () => takenBack(locale, states.checklist()),
    enabled: () => ({
      title: x('Production is enabled', 'Рабочая среда включена', 'Darba vide ir ieslēgta'),
      frame: o.frame(STAFF.owner, 'live'),
      lead: x(
        'Live has the configuration of Test and nothing else: no secret, no decision and no operation yet.',
        'В рабочей среде конфигурация тестовой и больше ничего: пока ни секретов, ни решений, ни операций.',
        'Darba vidē ir testa vides konfigurācija un nekas cits: vēl nav ne noslēpumu, ne lēmumu, ne operāciju.',
      ),
      marks: [
        [t.live, { text: x('Enabled', 'Включена', 'Ieslēgta'), tone: 'lit' }],
        [t.test, { text: x('Unchanged', 'Без изменений', 'Bez izmaiņām'), tone: 'held' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Enabled by', 'Кто включил', 'Kas ieslēdza'), STAFF.owner],
            [x('When', 'Когда', 'Kad'), d.now],
            [x('Recorded', 'Записано', 'Ierakstīts'), x('In the audit log of the organization', 'В журнале аудита организации', 'Organizācijas audita žurnālā')],
            [x('Next in Live', 'Дальше в рабочей среде', 'Tālāk darba vidē'), x('Set the secrets and create credentials. Write stays off for each service until the owner enables it.', 'Задайте секреты и создайте учётные данные. Запись для каждого сервиса выключена, пока её не включит владелец.', 'Iestatiet noslēpumus un izveidojiet akreditācijas datus. Rakstīšana katram pakalpojumam ir izslēgta, līdz to ieslēdz īpašnieks.')],
          ],
        },
      ],
      acts: { shell: x('Open Live', 'Открыть рабочую среду', 'Atvērt darba vidi'), disable: { text: x('Switch Live off', 'Выключить рабочую среду', 'Izslēgt darba vidi'), kind: 'plain' } },
    }),
    'disable-confirm': () => ({
      ...states.enabled(),
      dialog: {
        title: x(`Switch Live off for ${ORG.name}?`, `Выключить рабочую среду для ${ORG.name}?`, `Izslēgt darba vidi organizācijai ${ORG.name}?`),
        text: x(
          'This needs the right production.enable, which only the owner has. Live is switched on again through the same checklist.',
          'Для этого нужно право production.enable, оно есть только у владельца. Снова рабочая среда включается через тот же список условий.',
          'Tam vajadzīgas tiesības production.enable, kas ir tikai īpašniekam. Darba vidi atkal ieslēdz ar to pašu priekšnosacījumu sarakstu.',
        ),
        ends: [
          [x('New requests in Live', 'Новые запросы в рабочей среде', 'Jauni pieprasījumi darba vidē'), x('Refused from this moment', 'С этого момента отклоняются', 'No šī brīža tiek noraidīti')],
          [x('Operations already sent', 'Уже отправленные операции', 'Jau nosūtītās operācijas'), x('Not cut off: each is finished or reconciled and keeps its receipt', 'Не обрываются: каждая завершается или сверяется и сохраняет квитанцию', 'Netiek pārtrauktas: katra tiek pabeigta vai saskaņota un patur kvīti')],
          [x('Receipts and revocations not delivered yet', 'Ещё не доставленные квитанции и отзывы', 'Vēl nepiegādātās kvītis un atsaukumi'), x('Still sent, until each is acknowledged', 'Отправляются дальше, пока каждая не получена', 'Tiek sūtīti tālāk, līdz katrs ir saņemts')],
          [x('Waiting decisions and grants', 'Ожидающие решения и поручения', 'Gaidošie lēmumi un pilnvarojumi'), x('Kept. None can be used until Live is on again.', 'Сохраняются. Ни одним нельзя воспользоваться, пока рабочая среда снова не включена.', 'Paliek. Nevienu nevar izmantot, līdz darba vide atkal ir ieslēgta.')],
          [x('What was done in Live', 'Сделанное в рабочей среде', 'Darba vidē paveiktais'), x('Stays in history, and its receipts still verify', 'Остаётся в истории, квитанции по-прежнему проверяются', 'Paliek vēsturē, un kvītis joprojām ir pārbaudāmas')],
          [x('Secrets and credentials of Live', 'Секреты и учётные данные рабочей среды', 'Darba vides noslēpumi un akreditācijas dati'), x('Kept, and they stop working until Live is on again', 'Сохраняются, но не действуют, пока рабочая среда выключена', 'Paliek, bet nedarbojas, līdz darba vide atkal ir ieslēgta')],
          [x('Test', 'Тестовая среда', 'Testa vide'), x('Keeps working, unchanged', 'Работает дальше без изменений', 'Turpina darboties bez izmaiņām')],
        ],
      },
      acts: {
        disable: { text: x('Switch Live off', 'Выключить рабочую среду', 'Izslēgt darba vidi'), kind: 'ink', says: x(`New requests in Live are refused from this moment. Operations already sent are finished or reconciled and keep their receipts.`, `Новые запросы в рабочей среде отклоняются с этого момента. Уже отправленные операции завершаются или сверяются и сохраняют квитанции.`, `Jauni pieprasījumi darba vidē tiek noraidīti no šī brīža. Jau nosūtītās operācijas tiek pabeigtas vai saskaņotas un patur kvītis.`) },
        keep: { text: x('Keep Live on', 'Оставить включённой', 'Atstāt ieslēgtu'), says: x(`Nothing changes. Live stays on.`, `Ничего не меняется. Рабочая среда остаётся включённой.`, `Nekas nemainās. Darba vide paliek ieslēgta.`), focus: true },
      },
      events: t.silence,
    }),
    'disable-not-sent': () =>
      silent(locale, w, {
        object: t.live,
        frame: o.frame(STAFF.owner, 'live'),
        request: x('Switch Live off', 'Выключить рабочую среду', 'Izslēgt darba vidi'),
        by: STAFF.owner,
        known: [t.live, x('Enabled', 'Включена', 'Ieslēgta')],
        back: x('If it arrived, Live is on again. Requests refused in between are not repeated.', 'Если запрос дошёл, рабочая среда снова включается. Отклонённые за это время запросы не повторяются.', 'Ja tas ir saņemts, darba vide atkal ir ieslēgta. Pa to laiku atteiktie pieprasījumi netiek atkārtoti.'),
      }),
    'disable-withdrawn': () => takenBack(locale, states.enabled()),
    'live-off': () => ({
      title: x('Live is off', 'Рабочая среда выключена', 'Darba vide ir izslēgta'),
      frame,
      lead: x(`Switched off by ${STAFF.owner} on ${d.now}. Test keeps working, unchanged.`, `Выключение: ${STAFF.owner}, ${d.now}. Тестовая среда работает без изменений.`, `Izslēdza ${STAFF.owner}, ${d.now}. Testa vide darbojas bez izmaiņām.`),
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Stopped', 'Остановлено', 'Apturēts'),
              status: { text: x('New requests are refused', 'Новые запросы получают отказ', 'Jauni pieprasījumi tiek atteikti'), tone: 'over' },
              rows: [
                [x('Secrets and credentials of Live', 'Секреты и учётные данные рабочей среды', 'Darba vides noslēpumi un akreditācijas dati'), x('Kept, and do not work', 'Сохранены и не работают', 'Saglabāti un nedarbojas')],
                [x('Waiting decisions and grants', 'Ожидающие решения и поручения', 'Gaidošie lēmumi un pilnvarojumi'), x('Kept, and cannot be used', 'Сохранены, воспользоваться ими нельзя', 'Saglabāti, tos nevar izmantot')],
              ],
            },
            {
              title: x('Already sent', 'Уже отправлено', 'Jau nosūtīts'),
              status: { text: x('Followed to the end', 'Доводится до конца', 'Tiek novests līdz galam'), tone: 'open' },
              rows: [
                [x('Operations', 'Операции', 'Operācijas'), x('Each is read back at its source and keeps its receipt', 'Каждая сверяется с источником и сохраняет квитанцию', 'Katra tiek pārbaudīta avotā un patur kvīti')],
                [x('Receipts and revocations', 'Квитанции и отзывы', 'Kvītis un atsaukumi'), x('Sent until each is acknowledged', 'Отправляются, пока каждая не получена', 'Tiek sūtīti, līdz katrs ir saņemts')],
              ],
            },
            {
              title: x('Stays', 'Остаётся', 'Paliek'),
              status: { text: x('Readable', 'Доступно для чтения', 'Lasāms'), tone: 'held' },
              rows: [[x('What was done in Live', 'Сделанное в рабочей среде', 'Darba vidē paveiktais'), x('History and receipts, which still verify', 'История и квитанции, которые по-прежнему проверяются', 'Vēsture un kvītis, kas joprojām ir pārbaudāmas')]],
            },
          ],
        },
      ],
      acts: { checklist: { text: x('Open the checklist of Live', 'Открыть условия включения', 'Atvērt ieslēgšanas nosacījumus'), kind: 'quiet' } },
    }),
    forbidden: () => ({
      title: x('Only the owner can enable production', 'Включить рабочую среду может только владелец', 'Darba vidi var ieslēgt tikai īpašnieks'),
      frame: o.frame(),
      lead: x('Your role here is administrator. Nothing was changed and nothing was switched on.', 'Ваша роль здесь — администратор. Ничего не изменено и ничего не включено.', 'Jūsu loma šeit ir administrators. Nekas nav mainīts, un nekas nav ieslēgts.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Right needed', 'Нужное право', 'Vajadzīgās tiesības'), { text: 'production.enable', code: true }],
            [x('Who has it', 'У кого оно есть', 'Kam tās ir'), x(`${STAFF.owner}, owner`, `${STAFF.owner}, владелец`, `${STAFF.owner}, īpašnieks`)],
          ],
        },
      ],
      acts: { back: { text: x('Back to services', 'К списку сервисов', 'Pie pakalpojumiem'), kind: 'quiet' } },
    }),
  };
  if (state === 'stale' || state === 'offline') return held(locale, w, state, states.checklist(), SAID['D05-PRODUCTION']);
  return states[state]?.();
};

const audit: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const frame = o.frame(STAFF.auditor);
  const title = x('Audit log', 'Журнал аудита', 'Audita žurnāls');
  const toLog = { text: x('Back to the log', 'Назад к журналу', 'Atpakaļ pie žurnāla'), kind: 'quiet' as const };
  const right = (name: string) => x(`Right ${name}`, `Право ${name}`, `Tiesības ${name}`);
  const head = [x('Time', 'Время', 'Laiks'), x('Who', 'Кто', 'Kas'), x('What', 'Что', 'Ko'), x('Basis', 'Основание', 'Pamats'), x('Object, revision', 'Объект, ревизия', 'Objekts, revīzija')];
  const directory = x('Company directory', 'Каталог компании', 'Uzņēmuma katalogs');
  // A caller that asks for what it cannot reach: one label and one basis, the same for an object that does not exist.
  const unreachable = x('Asked for an object it cannot reach', 'Запрошен недоступный объект', 'Pieprasīts nepieejams objekts');
  const noSuch = x('Refused: no such object or no access', 'Отказ: объекта нет или нет доступа', 'Atteikts: objekta nav vai nav piekļuves');
  const notKept = x('Not kept', 'Не хранится', 'Netiek glabāts');
  const draft7 = x('Policy, draft 7', 'Политика, черновик 7', 'Politika, 7. melnraksts');
  const kept = x(
    'Entries are only added. None is changed or removed, and a correction is a new entry.',
    'Записи только добавляются. Ни одна не меняется и не удаляется, а исправление — это новая запись.',
    'Ieraksti tiek tikai pievienoti. Neviens netiek mainīts vai dzēsts, un labojums ir jauns ieraksts.',
  );
  const revoked = x(`Revoked issue ${UNIT.issue}`, `Отозвана выдача ${UNIT.issue}`, `Atsaukta izsniegšana ${UNIT.issue}`);
  const contract = x(`Contract ${SERVICES.stores.action}, manifest version ${SERVICES.stores.manifest}`, `Контракт ${SERVICES.stores.action}, манифест версии ${SERVICES.stores.manifest}`, `Līgums ${SERVICES.stores.action}, manifesta ${SERVICES.stores.manifest}. versija`);
  // A page read at 13:23 cannot have the entries made after it: it starts with the deactivation.
  const old = state === 'stale';
  const writes: Cell[] = [{ text: SERVICES.air.action, code: true }, { text: SERVICES.stores.action, code: true }];
  // One row: the moment, who, what, on what basis, and the object with its revision after it. keys: what a filter matches.
  const rows = (href?: string): Row[] => {
    // The names are kept apart from the log, so they are the part of this page that can fail to load.
    const row = (time: string, who: Cell, what: string, basis: string, object: Cell | Cell[], actor: string, kind: string, type: string): Row => ({
      // The entry page is about the revoked issue, so only its row leads there.
      cells: [{ text: time, href: what === revoked ? href : undefined }, typeof who === 'string' ? { text: who, part: true } : { ...who, part: true }, what, basis, object],
      keys: { actor, object: kind, type, period: 'today' },
    });
    const all = [
      row(AT.viewed, STAFF.auditor, x('Viewed masked fields', 'Просмотр скрытых полей', 'Skatīti maskētie lauki'), right(AUDIT.right), { text: AUDIT.entry, code: true }, 'priya', 'audit', 'read'),
      row(AT.revokedIssue, STAFF.operator, revoked, contract, x('Issue, rev. 2', 'Выдача, рев. 2', 'Izsniegšana, 2. rev.'), 'elin', 'operation', 'change'),
      row(AT.refusedBuy, STAFF.admin, x('Refused: approve a purchase', 'Отказ: одобрение покупки', 'Atteikts: pirkuma apstiprināšana'), x('No right self.decide', 'Нет права self.decide', 'Nav tiesību self.decide'), { text: IDS.offer, code: true }, 'mara', 'offer', 'refused'),
      row(AT.refusedKey, { text: OPS_IDS.credentialOld, code: true }, unreachable, noSuch, notKept, 'service', 'none', 'refused'),
      row(AT.issued, STAFF.admin, x(`Issued ${UNIT.issue} in a contract test`, `Выдача ${UNIT.issue} в контрактном тесте`, `Izsniegšana ${UNIT.issue} līguma testā`), contract, x('Issue, rev. 1', 'Выдача, рев. 1', 'Izsniegšana, 1. rev.'), 'mara', 'operation', 'change'),
      row(AT.asked, STAFF.admin, x('Asked to publish version 7', 'Запрошена публикация версии 7', 'Lūgta 7. versijas publicēšana'), right('policies.publish'), draft7, 'mara', 'policy', 'change'),
      row(AT.resumed, STAFF.operator, x('Ended the pause of writes', 'Снята пауза записи', 'Izbeigta rakstīšanas pauze'), right('writes.pause'), writes, 'elin', 'service', 'change'),
      row(AT.accepted, STAFF.admin, x('Became the curator of Courier', 'Принята роль куратора Courier', 'Kļuva par Courier kuratori'), right('org_agents.manage'), x('Agent Courier', 'Агент Courier', 'Aģents Courier'), 'mara', 'agent', 'change'),
      row(AT.deactivated, directory, x('Deactivated a member', 'Деактивация участника', 'Deaktivizēts dalībnieks'), x('SCIM synchronization', 'Синхронизация SCIM', 'SCIM sinhronizācija'), [x('Member, rev. 4', 'Участник, рев. 4', 'Dalībnieks, 4. rev.'), { text: STAFF.developer, part: true }], 'directory', 'member', 'change'),
      row(AT.simulated, STAFF.admin, x('Ran a simulation of version 7', 'Запущена симуляция версии 7', 'Palaista 7. versijas simulācija'), right('policies.edit'), draft7, 'mara', 'policy', 'read'),
      row(AT.granted, STAFF.admin, x('Let support in for 24 hours', 'Поддержка впущена на 24 часа', 'Atbalsts ielaists uz 24 stundām'), right('support_access.grant'), { text: OPS_IDS.case, code: true }, 'mara', 'support', 'change'),
      row(AT.draft, STAFF.admin, x('Saved the policy draft', 'Сохранён черновик политики', 'Saglabāts politikas melnraksts'), right('policies.edit'), draft7, 'mara', 'policy', 'change'),
      row(AT.paused, STAFF.operator, x('Paused writes in Test', 'Пауза записи в тестовой среде', 'Apturēta rakstīšana testa vidē'), right('writes.pause'), writes, 'elin', 'service', 'change'),
      row(AT.case, STAFF.admin, x('Opened a support case', 'Открыто обращение в поддержку', 'Atvērts atbalsta pieteikums'), x('Role of administrator', 'Роль администратора', 'Administratora loma'), { text: OPS_IDS.case, code: true }, 'mara', 'support', 'change'),
      row(AT.refusedDev, STAFF.developer, unreachable, noSuch, notKept, 'tomas', 'none', 'refused'),
    ];
    return old ? all.slice(8, 13) : all;
  };
  const caption = x('Entries of 29 Dec 2026, newest first. Times are EET', 'Записи за 29 декабря 2026, сначала новые. Время EET', '2026. gada 29. decembra ieraksti, jaunākie vispirms. Laiks ir EET');
  // found: how many entries of the whole log the filter left; without it the page is the first of the whole log.
  const table = (href?: string, found?: number): Block => ({
    kind: 'table',
    caption,
    head,
    rows: rows(href),
    ...(found === 0
      ? {}
      : {
          pager: {
            label: x('Pages of the log', 'Страницы журнала', 'Žurnāla lapas'),
            said:
              old
                ? x(`The newest 5 entries as of ${AT.deactivated} EET`, `5 последних записей на ${AT.deactivated} EET`, `5 jaunākie ieraksti uz ${AT.deactivated} EET`)
                : found === undefined
                ? x('Rows 1 to 15 of 1,284, page 1 of 86', 'Строки 1–15 из 1 284, страница 1 из 86', 'Rindas 1.–15. no 1 284, 1. lapa no 86')
                : x(`${found} found in 1,284, all on this page`, `Найдено ${found} из 1 284, все на этой странице`, `Atrasti ${found} no 1 284, visi šajā lapā`),
            ...(found === undefined && !old ? { next: { text: x('Next 15', 'Следующие 15', 'Nākamās 15'), href: w.state('list') }, pages: 86, page: 1, to: w.state('list') } : {}),
          },
        }),
  });
  const whole = x('The filter searches all 1,284 entries of the log, not only this page', 'Фильтр ищет по всем 1 284 записям журнала, а не только на этой странице', 'Filtrs meklē visos 1 284 žurnāla ierakstos, ne tikai šajā lapā');
  const matched = x('{n} of the 1,284 entries of the log match', 'Подходит записей: {n} из 1 284 в журнале', 'Atbilst {n} no 1 284 žurnāla ierakstiem');
  const filter = (chosen: Record<string, string>, clear: Link, said = matched): Block => ({
    kind: 'filter',
    cols: 'four',
    label: x('Filter of the audit log', 'Фильтр журнала аудита', 'Audita žurnāla filtrs'),
    fields: [
      {
        name: 'actor',
        label: x('Who', 'Кто', 'Kas'),
        options: [['', x('Everyone', 'Все', 'Visi')], ['mara', STAFF.admin], ['tomas', STAFF.developer], ['elin', STAFF.operator], ['priya', STAFF.auditor], ['service', t.roles.service], ['directory', directory]],
        value: chosen.actor,
      },
      {
        name: 'object',
        label: x('Object', 'Объект', 'Objekts'),
        options: [
          ['', x('Every object', 'Все объекты', 'Visi objekti')],
          ['policy', x('Policy', 'Политика', 'Politika')],
          ['member', x('Member', 'Участник', 'Dalībnieks')],
          ['offer', x('Offer', 'Предложение', 'Piedāvājums')],
          ['operation', x('Operation', 'Операция', 'Operācija')],
          ['service', x('Writes of a service', 'Запись сервиса', 'Pakalpojuma rakstīšana')],
          ['agent', x('Agent', 'Агент', 'Aģents')],
          ['support', x('Support', 'Поддержка', 'Atbalsts')],
          ['audit', title],
        ],
        value: chosen.object,
      },
      {
        name: 'type',
        label: x('Type', 'Тип', 'Veids'),
        options: [['', x('Every type', 'Все типы', 'Visi veidi')], ['change', x('Change', 'Изменение', 'Izmaiņa')], ['read', x('Reading', 'Чтение', 'Lasīšana')], ['refused', x('Refused request', 'Отклонённый запрос', 'Noraidīts pieprasījums')]],
        value: chosen.type,
      },
      {
        name: 'period',
        label: x('Period', 'Период', 'Periods'),
        options: [
          ['', x('Since 4 Nov 2026', 'С 4 ноября 2026', 'Kopš 04.11.2026.')],
          ['today', x('29 Dec 2026', '29 декабря 2026', '2026. gada 29. decembris')],
          ['week', x('23 to 29 Dec 2026', '23–29 декабря 2026', '2026. gada 23.–29. decembris')],
          ['month', x('December 2026', 'Декабрь 2026', '2026. gada decembris')],
        ],
        value: chosen.period,
      },
    ],
    said,
    clear,
    none: { title: x('No events match', 'Нет подходящих событий', 'Neviens notikums neatbilst'), text: x('Nothing was removed from the log. Clear the filters to see every entry.', 'Из журнала ничего не удалено. Сбросьте фильтры, чтобы увидеть все записи.', 'No žurnāla nekas nav dzēsts. Notīriet filtrus, lai redzētu visus ierakstus.'), action: clear },
  });
  const clearText = x('Clear filters', 'Сбросить фильтры', 'Notīrīt filtrus');
  const shared = x('The filters are part of the address, so the same view opens again from a link.', 'Фильтры входят в адрес, поэтому тот же вид откроется по ссылке.', 'Filtri ir adreses daļa, tāpēc to pašu skatu var atvērt no saites.');
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title,
      frame,
      lead: kept,
      actsAt: 'head',
      acts: {
        refused: { text: x('Refused requests', 'Запросы с отказом', 'Atteiktie pieprasījumi'), kind: 'quiet' },
        filter: { text: x('Saved view: policy', 'Сохранённый вид: политика', 'Saglabāts skats: politika'), kind: 'quiet' },
        export: { text: x('Export the log', 'Выгрузить журнал', 'Eksportēt žurnālu'), kind: 'quiet' },
      },
      blocks: [filter({}, { text: clearText, href: w.state('list') }, whole), table(state === 'list' ? w.to('open') : undefined), { kind: 'text', sim: true, text: x(`This demonstration opens the entry of ${AT.revokedIssue} on the revoked issue only.`, `В этой демонстрации открывается только запись ${AT.revokedIssue} об отозванной выдаче.`, `Šajā demonstrācijā atveras tikai ${AT.revokedIssue} ieraksts par atsaukto izsniegšanu.`) }, o.demo],
    }),
    filtered: () => ({ title, frame, lead: shared, actsAt: 'head', blocks: [filter({ object: 'policy', period: 'today' }, w.link('clear', clearText)), table(undefined, 3)], acts: { export: { text: x('Export the log', 'Выгрузить журнал', 'Eksportēt žurnālu'), kind: 'quiet' } } }),
    'filtered-empty': () => ({ title, frame, lead: shared, blocks: [filter({ actor: 'elin', type: 'read', period: 'today' }, w.link('clear', clearText)), table(undefined, 0)] }),
    event: () => ({
      title: x('Audit entry', 'Запись аудита', 'Audita ieraksts'),
      crumb: AUDIT.entry,
      frame,
      lead: x(
        'The log stores pseudonyms in place of names. A name is kept apart and can be deleted without touching this entry.',
        'В журнале вместо имён хранятся псевдонимы. Имя хранится отдельно, и его можно удалить, не трогая эту запись.',
        'Žurnālā vārdu vietā glabājas pseidonīmi. Vārds tiek glabāts atsevišķi, un to var dzēst, neskarot šo ierakstu.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Recorded', 'Записано', 'Ierakstīts'), t.day(AT.revokedIssue)],
            [x('Who', 'Кто', 'Kas'), [{ text: AUDIT.actor, code: true }, x(`shown as ${STAFF.operator} while that profile is kept`, `показывается как ${STAFF.operator}, пока этот профиль хранится`, `tiek rādīts kā ${STAFF.operator}, kamēr šis profils tiek glabāts`)]],
            [x('What', 'Что', 'Ko'), [revoked, x(`one ${UNIT.item}`, `одна единица: ${UNIT.item}`, `viena vienība: ${UNIT.item}`)]],
            [x('For whom', 'Для кого', 'Kam'), [{ text: AUDIT.subject, code: true }, { text: x('name hidden', 'имя скрыто', 'vārds slēpts'), withheld: true }]],
            [x('Basis', 'Основание', 'Pamats'), contract],
            [x('Revision', 'Ревизия', 'Revīzija'), x('Issue: revision 2, revoked', 'Выдача: ревизия 2, отозвана', 'Izsniegšana: 2. revīzija, atsaukta')],
            [x('Request', 'Запрос', 'Pieprasījums'), { text: UNIT.request, code: true }],
            [x('Entry before it', 'Предыдущая запись', 'Iepriekšējais ieraksts'), [{ text: 'sha256:5d1c…a47e', code: true }, x('its digest is part of this entry', 'её дайджест входит в эту запись', 'tā kontrolsumma ir šī ieraksta daļa')]],
            [x('Masked fields', 'Скрытые поля', 'Maskētie lauki'), x(`2: the employee and the work email. Seeing them needs the right ${AUDIT.right} and a reason.`, `2: сотрудник и рабочая почта. Чтобы их увидеть, нужны право ${AUDIT.right} и причина.`, `2: darbinieks un darba e-pasts. Lai tos redzētu, vajadzīgas tiesības ${AUDIT.right} un iemesls.`)],
          ],
        },
      ],
      acts: { unmask: { text: x('See masked fields', 'Показать скрытые поля', 'Rādīt maskētos laukus'), kind: 'quiet' }, back: toLog },
    }),
    reason: () => ({
      title: x('Why do you need the masked fields?', 'Зачем вам скрытые поля?', 'Kāpēc jums vajadzīgi maskētie lauki?'),
      crumb: AUDIT.entry,
      frame,
      lead: x(
        `You hold the right ${AUDIT.right} as the auditor assigned to this operation. The fields open for one view, and the view with your reason becomes an entry of this log.`,
        `У вас есть право ${AUDIT.right} как у аудитора, назначенного на эту операцию. Поля открываются на один просмотр, а просмотр с вашей причиной становится записью этого журнала.`,
        `Jums ir tiesības ${AUDIT.right} kā šai operācijai piešķirtajam auditoram. Lauki atveras vienam skatījumam, un skatījums ar jūsu iemeslu kļūst par šī žurnāla ierakstu.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Fields that open', 'Какие поля откроются', 'Lauki, kas atvērsies'), x('Employee, work email', 'Сотрудник, рабочая почта', 'Darbinieks, darba e-pasts')],
            [x('Stays closed', 'Останется закрытым', 'Paliek slēgts'), x('The text of the request: the log does not store it', 'Текст запроса: в журнале он не хранится', 'Pieprasījuma teksts: žurnāls to neglabā')],
            [x('Who can read your reason', 'Кто прочитает вашу причину', 'Kas var lasīt jūsu iemeslu'), x('The owner and the administrators', 'Владелец и администраторы', 'Īpašnieks un administratori')],
          ],
        },
        {
          kind: 'form',
          action: w.to('show'),
          submit: x('Show the fields', 'Показать поля', 'Rādīt laukus'),
          cancel: { text: x('Keep them masked', 'Оставить скрытыми', 'Atstāt maskētus'), href: w.state('event'), kind: 'quiet' },
          fields: [
            {
              name: 'reason',
              label: t.reason,
              area: true,
              required: true,
              value: x(`Check of the revoked issue ${UNIT.issue}`, `Проверка отозванной выдачи ${UNIT.issue}`, `Atsauktās izsniegšanas ${UNIT.issue} pārbaude`),
              hint: x('Without a reason the fields stay masked and nothing is recorded as seen.', 'Без причины поля остаются скрытыми, и просмотр не записывается.', 'Bez iemesla lauki paliek maskēti, un skatījums netiek ierakstīts.'),
            },
          ],
        },
      ],
    }),
    'sensitive-view': () => ({
      title: x('Masked fields of an entry', 'Скрытые поля записи', 'Ieraksta maskētie lauki'),
      crumb: AUDIT.entry,
      frame,
      lead: x('The fields are open on this page only. When you leave it they are masked again.', 'Поля открыты только на этой странице. Когда вы её покинете, они снова будут скрыты.', 'Lauki ir atvērti tikai šajā lapā. Kad to pametīsiet, tie atkal tiks maskēti.'),
      top: [
        {
          kind: 'notice',
          title: x('Your view was recorded', 'Ваш просмотр записан', 'Jūsu skatījums ir ierakstīts'),
          text: x(
            `Entry ${AUDIT.view}, ${t.day(AT.viewed)}: who looked, which fields and why. The owner and the administrators can read it.`,
            `Запись ${AUDIT.view}, ${t.day(AT.viewed)}: кто смотрел, какие поля и зачем. Её могут прочитать владелец и администраторы.`,
            `Ieraksts ${AUDIT.view}, ${t.day(AT.viewed)}: kas skatījās, kurus laukus un kāpēc. To var lasīt īpašnieks un administratori.`,
          ),
        },
      ],
      blocks: [
        {
          kind: 'table',
          caption: x(`Fields of entry ${AUDIT.entry}`, `Поля записи ${AUDIT.entry}`, `Ieraksta ${AUDIT.entry} lauki`),
          head: [x('Field', 'Поле', 'Lauks'), x('Value', 'Значение', 'Vērtība'), x('State', 'Состояние', 'Stāvoklis')],
          rows: [
            { cells: [x('Employee', 'Сотрудник', 'Darbinieks'), STAFF.employee, x('Shown to you on this page only', 'Показано вам только на этой странице', 'Rādīts jums tikai šajā lapā')] },
            { cells: [x('Work email', 'Рабочая почта', 'Darba e-pasts'), mail(STAFF.employee), x('Shown to you on this page only', 'Показано вам только на этой странице', 'Rādīts jums tikai šajā lapā')] },
            { cells: [x('Request', 'Запрос', 'Pieprasījums'), { text: UNIT.request, code: true }, x('Never hidden', 'Не скрывается', 'Nekad nav slēpts')] },
            { cells: [x('Text of the request', 'Текст запроса', 'Pieprasījuma teksts'), { text: x('Not stored in the log', 'В журнале не хранится', 'Žurnālā netiek glabāts'), withheld: true }, x('Nobody can open it here', 'Здесь его не откроет никто', 'Šeit to neviens nevar atvērt')] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Right used', 'Использованное право', 'Izmantotās tiesības'), { text: AUDIT.right, code: true }],
            [x('Reason you gave', 'Указанная вами причина', 'Jūsu norādītais iemesls'), x(`Check of the revoked issue ${UNIT.issue}`, `Проверка отозванной выдачи ${UNIT.issue}`, `Atsauktās izsniegšanas ${UNIT.issue} pārbaude`)],
            [x('Without a reason', 'Без причины', 'Bez iemesla'), x('The fields stay masked and nothing is recorded as seen', 'Поля остаются скрытыми, и просмотр не записывается', 'Lauki paliek maskēti, un skatījums netiek ierakstīts')],
          ],
        },
      ],
      acts: { back: toLog },
    }),
    'denied-attempts': () => {
      const key = x('Service credential', 'Ключ доступа сервиса', 'Pakalpojuma piekļuves atslēga');
      return {
        title: x('Refused requests', 'Отклонённые запросы', 'Noraidītie pieprasījumi'),
        frame,
        lead: x(
          'A request for something the caller cannot reach is refused and recorded. The answer is the same when the object does not exist and when the caller has no access to it.',
          'Запрос к тому, что вызывающему недоступно, отклоняется и записывается. Ответ один и тот же, когда объекта нет и когда к нему нет доступа.',
          'Pieprasījums pēc tā, kas izsaucējam nav pieejams, tiek noraidīts un ierakstīts. Atbilde ir tā pati gan tad, ja objekta nav, gan tad, ja tam nav piekļuves.',
        ),
        blocks: [
          {
            kind: 'table',
            caption: x(
              `3 entries “${unreachable}” of 28 and 29 Dec 2026. Each caller got the answer “Not available”. Times are EET`,
              `3 записи «${unreachable}» за 28 и 29 декабря 2026. Каждый вызывающий получил ответ «Недоступно». Время EET`,
              `3 ieraksti „${unreachable}” 2026. gada 28. un 29. decembrī. Katrs izsaucējs saņēma atbildi „Nav pieejams”. Laiks ir EET`,
            ),
            head: [x('Time', 'Время', 'Laiks'), x('Who', 'Кто', 'Kas'), x('Caller', 'Вызывающий', 'Izsaucējs')],
            rows: [
              { cells: [x(`29 Dec 2026, ${AT.refusedKey}`, `29 декабря 2026, ${AT.refusedKey}`, `2026. gada 29. decembrī, ${AT.refusedKey}`), { text: OPS_IDS.credentialOld, code: true }, key] },
              { cells: [x(`29 Dec 2026, ${AT.refusedDev}`, `29 декабря 2026, ${AT.refusedDev}`, `2026. gada 29. decembrī, ${AT.refusedDev}`), STAFF.developer, x('Member, developer', 'Участник, разработчик', 'Dalībnieks, izstrādātājs')] },
              { cells: [x('28 Dec 2026, 16:30', '28 декабря 2026, 16:30', '2026. gada 28. decembrī, 16:30'), { text: OPS_IDS.credentialOld, code: true }, key] },
            ],
          },
          {
            kind: 'facts',
            rows: [
              [x('Basis', 'Основание', 'Pamats'), noSuch],
              [x('What the entry keeps', 'Что хранит запись', 'Ko ieraksts glabā'), x('Who asked, when, with which credential, and the answer', 'Кто запросил, когда, с каким ключом доступа и какой получил ответ', 'Kas pieprasīja, kad, ar kuru piekļuves atslēgu un kādu atbildi saņēma')],
              [x('What it never keeps', 'Чего в ней никогда нет', 'Ko tas nekad neglabā'), { text: x('Which object was asked for, and whether it exists', 'Какой объект запрошен и существует ли он', 'Kurš objekts pieprasīts un vai tas pastāv'), withheld: true }],
            ],
          },
          o.demo,
        ],
        acts: { back: toLog },
      };
    },
  };
  if (state === 'stale' || state === 'offline') return held(locale, w, state, { ...states.list(), blocks: [table(), o.demo] }, SAID['D05-AUDIT']);
  return states[state]?.();
};

// What is old, what is held and what can still be done, said for each screen in its own words.
const SAID: Record<string, NonNullable<Entry['says']>> = {
  'D05-MEMBERS': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. A member may have been invited, changed or removed since; refresh before you change a role.',
      'Предел — 15 минут. За это время участника могли пригласить, изменить или удалить; обновите страницу, прежде чем менять роль.',
      'Robeža ir 15 minūtes. Pa šo laiku dalībnieku varēja uzaicināt, mainīt vai noņemt; atsvaidziniet, pirms maināt lomu.',
    ],
    reopen: [
      'You opened the members again. Roles are as the server holds them, and no invitation was sent twice.',
      'Вы снова открыли участников. Роли показаны такими, какими их хранит сервер, и ни одно приглашение не отправлено дважды.',
      'Jūs atvērāt dalībniekus vēlreiz. Lomas ir tādas, kādas tās ir serverī, un neviens uzaicinājums nav nosūtīts divreiz.',
    ],
  },
  'D05-ROLES': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. Refresh before you rely on this table to decide who may act.',
      'Предел — 15 минут. Обновите страницу, прежде чем решать по этой таблице, кому что разрешено.',
      'Robeža ir 15 minūtes. Atsvaidziniet, pirms pēc šīs tabulas spriežat, kas ko drīkst darīt.',
    ],
    reopen: [
      'You opened the roles again. The table shows the rights as they are now, and nothing can be changed from this page.',
      'Вы снова открыли роли. В таблице права показаны такими, какие они сейчас, и с этой страницы ничего изменить нельзя.',
      'Jūs atvērāt lomas vēlreiz. Tabulā tiesības ir tādas, kādas tās ir pašlaik, un no šīs lapas neko nevar mainīt.',
    ],
  },
  'D05-POLICIES': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. A policy may have been published or rolled back since; refresh before you open one to edit.',
      'Предел — 15 минут. За это время политику могли опубликовать или откатить; обновите страницу, прежде чем открывать её для правки.',
      'Robeža ir 15 minūtes. Pa šo laiku politiku varēja publicēt vai atritināt; atsvaidziniet, pirms atverat to labošanai.',
    ],
    reopen: [
      'You opened the policies again. The versions in force are the ones the server holds, and nothing was published twice.',
      'Вы снова открыли политики. Действуют те версии, которые хранит сервер, и ничего не опубликовано дважды.',
      'Jūs atvērāt politikas vēlreiz. Spēkā ir tās versijas, kas ir serverī, un nekas nav publicēts divreiz.',
    ],
  },
  'D05-POLICY-EDIT': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. Another person may have saved this draft since; refresh before you edit, or your change may meet theirs.',
      'Предел — 15 минут. За это время черновик мог сохранить кто-то другой; обновите страницу перед правкой, иначе ваша правка может столкнуться с чужой.',
      'Robeža ir 15 minūtes. Pa šo laiku melnrakstu varēja saglabāt kāds cits; atsvaidziniet pirms labošanas, citādi jūsu labojums var sadurties ar cita labojumu.',
    ],
    reopen: [
      'You opened the draft again. It is as it was last saved, and it is not in force until it is published.',
      'Вы снова открыли черновик. Он такой, каким его сохранили в последний раз, и не действует, пока не опубликован.',
      'Jūs atvērāt melnrakstu vēlreiz. Tas ir tāds, kāds saglabāts pēdējo reizi, un nav spēkā, kamēr nav publicēts.',
    ],
  },
  'D05-POLICY-SIM': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. The draft or the synthetic requests may have changed since; refresh before you rely on a result of the simulation.',
      'Предел — 15 минут. За это время могли измениться черновик или синтетические обращения; обновите страницу, прежде чем полагаться на результат симуляции.',
      'Robeža ir 15 minūtes. Pa šo laiku varēja mainīties melnraksts vai sintētiskie pieprasījumi; atsvaidziniet, pirms paļaujaties uz simulācijas rezultātu.',
    ],
    reopen: [
      'You opened the simulation again. A simulation changes nothing in force, and none was run twice.',
      'Вы снова открыли симуляцию. Симуляция не меняет ничего из действующего, и ни одна не запущена дважды.',
      'Jūs atvērāt simulāciju vēlreiz. Simulācija nemaina neko no spēkā esošā, un neviena nav palaista divreiz.',
    ],
  },
  'D05-POLICY-PUBLISH': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. The draft may have been changed or published since; refresh before you publish.',
      'Предел — 15 минут. За это время черновик могли изменить или опубликовать; обновите страницу перед публикацией.',
      'Robeža ir 15 minūtes. Pa šo laiku melnrakstu varēja mainīt vai publicēt; atsvaidziniet pirms publicēšanas.',
    ],
    reopen: [
      'You opened the publication again. Nothing was published while the page was closed: the version in force is the one the server holds.',
      'Вы снова открыли публикацию. Пока страница была закрыта, ничего не опубликовано: действует та версия, которую хранит сервер.',
      'Jūs atvērāt publicēšanu vēlreiz. Kamēr lapa bija aizvērta, nekas nav publicēts: spēkā ir tā versija, kas ir serverī.',
    ],
  },
  'D05-CONFIG-TRANSFER': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. The configuration may have changed since; refresh before you create an export, so that the file matches it.',
      'Предел — 15 минут. За это время конфигурация могла измениться; обновите страницу перед выгрузкой, чтобы файл ей соответствовал.',
      'Robeža ir 15 minūtes. Pa šo laiku konfigurācija varēja mainīties; atsvaidziniet pirms eksporta, lai fails tai atbilstu.',
    ],
    reopen: [
      'You opened the transfer again. No export was created and no import was applied while the page was closed.',
      'Вы снова открыли перенос. Пока страница была закрыта, выгрузка не создана и импорт не применён.',
      'Jūs atvērāt pārnešanu vēlreiz. Kamēr lapa bija aizvērta, eksports nav izveidots un imports nav piemērots.',
    ],
  },
  'D05-PRODUCTION': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. A step of the checklist may have changed since; refresh before you enable Live.',
      'Предел — 15 минут. За это время мог измениться один из шагов списка; обновите страницу, прежде чем включать рабочую среду.',
      'Robeža ir 15 minūtes. Pa šo laiku varēja mainīties kāds saraksta solis; atsvaidziniet, pirms ieslēdzat darba vidi.',
    ],
    reopen: [
      'You opened the checklist again. Live was neither enabled nor disabled while the page was closed.',
      'Вы снова открыли список проверок. Пока страница была закрыта, рабочую среду не включали и не отключали.',
      'Jūs atvērāt pārbaužu sarakstu vēlreiz. Kamēr lapa bija aizvērta, darba vide nav ne ieslēgta, ne izslēgta.',
    ],
  },
  'D05-AUDIT': {
    offline: COPY,
    stale: [
      'The limit is 15 minutes. Newer entries are not shown; refresh to see them. The entries listed here never change.',
      'Предел — 15 минут. Более новые записи не показаны; обновите страницу, чтобы их увидеть. Записи, которые здесь есть, не меняются никогда.',
      'Robeža ir 15 minūtes. Jaunāki ieraksti nav redzami; atsvaidziniet, lai tos redzētu. Šeit redzamie ieraksti nekad nemainās.',
    ],
    reopen: [
      'You opened the audit log again. Entries are only added and never changed, so everything you saw before is still here.',
      'Вы снова открыли журнал аудита. Записи только добавляются и никогда не меняются, поэтому всё, что вы видели раньше, осталось на месте.',
      'Jūs atvērāt audita žurnālu vēlreiz. Ieraksti tiek tikai pievienoti un nekad nemainās, tāpēc viss, ko redzējāt iepriekš, joprojām ir šeit.',
    ],
  },
};

export const d05c: Record<string, Entry> = {
  'D05-MEMBERS': { build: members, frame: 'console', nav: 'members', base: 'list', noun: ['the members', 'участники', 'dalībnieki'], part: ['The last sign-in of each member', 'последний вход каждого участника', 'katra dalībnieka pēdējā pierakstīšanās'], says: SAID['D05-MEMBERS'] },
  'D05-ROLES': { build: roles, frame: 'console', nav: 'roles', base: 'matrix', noun: ['the roles', 'роли', 'lomas'], part: ['The list of who holds each role', 'список тех, у кого есть каждая роль', 'saraksts, kam ir katra loma'], says: SAID['D05-ROLES'] },
  'D05-POLICIES': { build: policies, frame: 'console', nav: 'policies', base: 'list', noun: ['the policy versions', 'версии политики', 'politikas versijas'], part: ['The list of authors', 'список авторов', 'autoru saraksts'], says: SAID['D05-POLICIES'] },
  'D05-POLICY-EDIT': { build: policyEdit, frame: 'console', nav: 'policies', base: 'editing', noun: ['the policy draft', 'черновик политики', 'politikas melnraksts'], part: ['The published version', 'опубликованная версия', 'publicētā versija'], says: SAID['D05-POLICY-EDIT'] },
  'D05-POLICY-SIM': { build: policySim, frame: 'console', nav: 'policies', base: 'ready', noun: ['the simulation', 'симуляция', 'simulācija'], part: ['The synthetic sample', 'синтетическая выборка', 'sintētiskā izlase'], says: SAID['D05-POLICY-SIM'] },
  'D05-POLICY-PUBLISH': { build: policyPublish, frame: 'console', nav: 'policies', base: 'confirm', noun: ['the publication', 'публикация', 'publicēšana'], part: ['The result of the simulation', 'результат симуляции', 'simulācijas rezultāts'], says: SAID['D05-POLICY-PUBLISH'] },
  'D05-CONFIG-TRANSFER': { build: transfer, frame: 'console', nav: 'transfer', base: 'export', noun: ['the configuration transfer', 'перенос конфигурации', 'konfigurācijas pārnešana'], part: ['The list of what is exported', 'список того, что выгружается', 'eksportējamā saraksts'], says: SAID['D05-CONFIG-TRANSFER'] },
  'D05-PRODUCTION': { build: production, frame: 'console', nav: 'production', base: 'checklist', noun: ['the prerequisites of production', 'условия включения рабочей среды', 'darba vides priekšnosacījumi'], part: ['The state of the contract tests', 'состояние контрактных тестов', 'līguma testu stāvoklis'], says: SAID['D05-PRODUCTION'] },
  'D05-AUDIT': { build: audit, frame: 'console', nav: 'audit', base: 'list', noun: ['the audit log', 'журнал аудита', 'audita žurnāls'], part: ['The list of names', 'список имён', 'vārdu saraksts'], says: SAID['D05-AUDIT'] },
};
