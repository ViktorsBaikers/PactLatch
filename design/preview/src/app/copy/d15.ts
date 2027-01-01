// D15: the organization's service agents and their curators, its own and trusted issuers, the move of a passport to another issuer, privacy requests and the company directory.
// Every name, address, group, record, date and number is fictional. A count stands for a measure in a demonstration and is never a result of PactLatch.
import { SITES, SITE_IDS, agent, type Locale, type SiteId } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Row, type Tone } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Frame } from '../spec';
import { ORG_IDP } from '../ids';
import { ORG, PEOPLE } from './common';
import { dates, unanswered } from './d14';
import { SERVICES, STAFF } from './ops';

type Rows = [string, Cell | Cell[]][];
type Marks = [string, Cell][];
type Seal = 'on' | 'asked' | 'off';
const ring = (text: string, tone: Tone): Cell => ({ text, tone });
const id = (text: string): Cell => ({ text, code: true });

// The issuer the organization runs itself, the issuer of personal agents, and one nobody here trusts.
const OWN = ORG_IDP;
const HOME = 'pactlatch.example';
const STRANGER = 'issuer.northgate.example';
const ADDED = 'id.hotellinden.example';
// The first 32 of the 64 digits of the SHA-256 of a key. The key ID is a label its owner chooses and proves nothing.
const PRINTS = { known: '3b9e 51d0 7a2c 44f8 90be 16d3 c7a5 028f', now: 'c41d 8e07 2fb6 95a3 0d7e 6a18 f3c9 54b2', added: '5e90 b2f7 13ca 6d48 a7e1 0c35 98bd 42f6' };
const MIGRATION = 'mig_4d7s2p';
const REQUESTS = { old: 'prq_5c1n9w', now: 'prq_8t3k2m' };
// The curator who leaves, and the one who takes over.
const LEAVER = STAFF.developer;
const HEIR = PEOPLE.curator;
const GROUPS = { forum: 'agents-forum', stores: 'agents-stores', travel: 'agents-travel', night: 'agents-night', contractors: 'contractors-eu', failed: 'agents-depot' };
const orgFrame = (user: string): Frame => ({ org: ORG.name, env: 'test', user });

const words = (locale: Locale) => {
  const x = say3(locale);
  return {
    on: dates(locale),
    state: x('State', 'Состояние', 'Stāvoklis'),
    agent: x('Agent', 'Агент', 'Aģents'),
    service: x('Service', 'Сервис', 'Pakalpojums'),
    reason: x('Reason', 'Причина', 'Iemesls'),
    issuer: x('Issuer', 'Эмитент', 'Emitents'),
    nothing: x('Nothing', 'Ничего', 'Nekas'),
    none: x('None', 'Нет', 'Nav'),
    noReply: x('No answer comes', 'Ответа не приходит', 'Atbilde nepienāk'),
    test: x('Test', 'Тест', 'Tests'),
    live: x('Live', 'Рабочая среда', 'Darba vide'),
    suspended: x('Suspended', 'Приостановлено', 'Apturēts'),
    keeps: x('Keeps working', 'Продолжает работать', 'Turpina darboties'),
    inEffect: x('In effect', 'Действует', 'Spēkā'),
    demo: { kind: 'text', sim: true, text: x('Demonstration data: every count and term here is made up and measures nothing.', 'Демонстрационные данные: все числа и сроки здесь вымышлены и ничего не измеряют.', 'Demonstrācijas dati: visi skaitļi un termiņi šeit ir izdomāti un neko nemēra.') } as Block,
  };
};

const orgAgents: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const on = t.on;
  const frame = orgFrame(HEIR);
  const title = x('Service agents', 'Служебные агенты', 'Dienesta aģenti');
  const forum = SITES.forum.name;
  const air = SERVICES.air.name;
  const left = on(29, 'dec', 2026, '13:23');
  const backList = { text: x('Back to the agents', 'К агентам', 'Atpakaļ pie aģentiem'), kind: 'quiet' as const };
  const draft = x(`Write drafts at ${forum}`, `Черновики на ${forum}`, `Melnrakstu rakstīšana ${forum}`);
  const read = x(`Read at ${forum}`, `Чтение на ${forum}`, `Lasīšana ${forum}`);
  // Ledger issues equipment by a one-time approval; what ran out is its right to take an issue back.
  const issue = x(`Issue equipment at ${SERVICES.stores.name}`, `Выдача оборудования в ${SERVICES.stores.name}`, `Aprīkojuma izsniegšana ${SERVICES.stores.name}`);
  const undo = x(`Revoke an issue at ${SERVICES.stores.name}`, `Отзыв выдачи в ${SERVICES.stores.name}`, `Izsnieguma atsaukšana ${SERVICES.stores.name}`);
  const book = x(`Book flights at ${air}`, `Бронирование рейсов в ${air}`, `Lidojumu rezervēšana ${air}`);
  const standing = x('Service role, approved 3 Nov 2026', 'Служебная роль, утверждена 3 ноября 2026', 'Dienesta loma, apstiprināta 2026. gada 3. novembrī');
  // Mara Lind approved the new decision; the second person has a day.
  const secondDue = on(30, 'dec', 2026, '14:02');
  const waitsSecond: Cell = { text: x('Suspended', 'Приостановлено', 'Apturēts'), tone: 'alert', note: x(`waits for ${PEOPLE.admin}`, `ждёт: ${PEOPLE.admin}`, `gaida: ${PEOPLE.admin}`) };
  const toDecision = { text: x('The waiting decision', 'Ожидающее решение', 'Gaidošais lēmums'), kind: 'quiet' as const };
  const delegated: Cell = { text: x(`Delegated by ${LEAVER}`, `Делегировал ${LEAVER}`, `Deleģēja ${LEAVER}`), note: x('closed 13:23 EET', 'закрыто в 13:23 EET', 'slēgts 13:23 EET') };
  const noCurator = ring(x('Suspended: no curator', 'Приостановлено: нет куратора', 'Apturēts: nav kuratora'), 'alert');
  const attest = (again = false): AppSpec => ({
      title: x('Re-attestation of rights', 'Переаттестация прав', 'Tiesību atkārtota atestācija'),
      frame,
      lead: x(
        'The curator of an agent confirms each of its rights again every 90 days and at every change of role. One right is overdue and is suspended until that happens.',
        'Куратор агента заново подтверждает каждое его право каждые 90 дней и при каждой смене роли. Одно право просрочено и приостановлено, пока это не сделано.',
        'Aģenta kurators katru tā tiesību apstiprina no jauna ik pēc 90 dienām un pie katras lomas maiņas. Viena tiesība ir kavēta un apturēta, līdz tas izdarīts.',
      ),
      marks: [
        [x('Overdue', 'Просрочено', 'Kavēts'), ring(x('1 right', '1 право', '1 tiesība'), 'alert')],
        [x('Attested', 'Аттестовано', 'Atestēts'), ring(x('4 rights', '4 права', '4 tiesības'), 'held')],
        [x('Wait for a decision', 'Ждут решения', 'Gaida lēmumu'), ring(x('2 rights', '2 права', '2 tiesības'), 'alert')],
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('7 rights, the overdue one first', '7 прав, сначала просроченное', '7 tiesības, vispirms kavētā'),
          head: [t.agent, x('Right', 'Право', 'Tiesība'), x('Last attested', 'Последняя аттестация', 'Pēdējā atestācija'), x('Due', 'Срок', 'Termiņš'), t.state],
          rows: [
            { cells: [{ text: 'Ledger', note: STAFF.operator }, undo, on(28, 'sep', 2026), on(27, 'dec', 2026), ring(x('Overdue 2 days: suspended', 'Просрочено на 2 дня: приостановлено', 'Kavēts 2 dienas: apturēts'), 'alert')] },
            { cells: [{ text: 'Courier', note: HEIR }, read, { text: on(29, 'dec', 2026), note: x('at the change of curator', 'при смене куратора', 'mainoties kuratoram') }, on(29, 'mar', 2027), ring(x('Attested', 'Аттестовано', 'Atestēts'), 'held')] },
            { cells: [{ text: 'Courier', note: HEIR }, draft, { text: on(3, 'nov', 2026), note: x(`by ${LEAVER}`, `${LEAVER}`, `${LEAVER}`) }, { text: x('With the new decision', 'С новым решением', 'Ar jauno lēmumu'), note: secondDue }, waitsSecond] },
            { cells: [{ text: 'Courier', note: HEIR }, book, { text: on(3, 'nov', 2026), note: x(`by ${LEAVER}`, `${LEAVER}`, `${LEAVER}`) }, { text: x('With the new decision', 'С новым решением', 'Ar jauno lēmumu'), note: secondDue }, waitsSecond] },
            { cells: [{ text: 'Scout', note: HEIR }, x(`Search rooms at ${SITES.hotel.name}`, `Поиск номеров в ${SITES.hotel.name}`, `Numuru meklēšana ${SITES.hotel.name}`), on(14, 'nov', 2026), on(12, 'feb', 2027), ring(x('Attested', 'Аттестовано', 'Atestēts'), 'held')] },
            { cells: [{ text: 'Ledger', note: STAFF.operator }, issue, { text: on(28, 'dec', 2026), note: x('at the change of role', 'при смене роли', 'mainoties lomai') }, on(28, 'mar', 2027), ring(x('Attested', 'Аттестовано', 'Atestēts'), 'held')] },
            { cells: [{ text: 'Ledger', note: STAFF.operator }, x('Read the stock list', 'Чтение списка запасов', 'Krājumu saraksta lasīšana'), on(14, 'nov', 2026), on(12, 'feb', 2027), ring(x('Attested', 'Аттестовано', 'Atestēts'), 'held')] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Who attests', 'Кто аттестует', 'Kas atestē'), again
              ? x(`The curator of the agent. For Ledger that is ${STAFF.operator}, reminded on ${on(27, 'dec', 2026)} and again on ${on(29, 'dec', 2026, '14:10')}.`, `Куратор агента. Для Ledger это ${STAFF.operator}, ей напомнили ${on(27, 'dec', 2026)} и ещё раз ${on(29, 'dec', 2026, '14:10')}.`, `Aģenta kurators. Ledger tā ir ${STAFF.operator}, viņai atgādināts ${on(27, 'dec', 2026)} un vēlreiz ${on(29, 'dec', 2026, '14:10')}.`)
              : x(`The curator of the agent. For Ledger that is ${STAFF.operator}, who was reminded on ${on(27, 'dec', 2026)}.`, `Куратор агента. Для Ledger это ${STAFF.operator}, ей напомнили ${on(27, 'dec', 2026)}.`, `Aģenta kurators. Ledger tā ir ${STAFF.operator}, viņai atgādināts ${on(27, 'dec', 2026)}.`)],
            [x('The period', 'Период', 'Periods'), x('90 days by default. The owner may shorten it, never skip it.', '90 дней по умолчанию. Владелец может его сократить, но не отменить.', '90 dienas pēc noklusējuma. Īpašnieks to var saīsināt, bet ne izlaist.')],
          ],
        },
      ],
  });
  // Asking somebody to be the curator, before it is sent and again when no answer came.
  const asking = (): Omit<AppSpec, 'blocks'> => ({
    title: x('Ask another person', 'Попросить другого человека', 'Lūgt citam cilvēkam'),
    frame,
    lead: x('Courier stays without a curator until that person accepts it.', 'Courier остаётся без куратора, пока этот человек его не примет.', 'Courier paliek bez kuratora, līdz šis cilvēks to pieņem.'),
  });
  const askForm = (submit: string, leave: string): Block => ({
    kind: 'form',
    action: w.to('send'),
    submit,
    cancel: w.link('back', leave, 'quiet'),
    fields: [
      { name: 'person', label: x('Who should answer for Courier', 'Кто будет отвечать за Courier', 'Kas atbildēs par Courier'), required: true, value: 'operator', options: [['operator', x(`${STAFF.operator}, operator`, `${STAFF.operator}, оператор`, `${STAFF.operator}, operatore`)], ['admin', x(`${PEOPLE.admin}, owner`, `${PEOPLE.admin}, владелец`, `${PEOPLE.admin}, īpašnieks`)]] },
      { name: 'note', label: x('Message', 'Сообщение', 'Ziņa'), area: true, hint: x('Optional.', 'Необязательно.', 'Nav obligāti.') },
    ],
  });
  // role: where the name of Courier leads. more: records an import has just made.
  const agentTable = (role?: string, more: Row[] = []): Block => ({
    kind: 'table',
    caption: more.length ? x(`${3 + more.length} service agents, ${more.length} of them imported`, `${3 + more.length} служебных агентов, ${more.length} из них импортированы`, `${3 + more.length} dienesta aģenti, ${more.length} no tiem importēti`) : x('3 service agents', '3 служебных агента', '3 dienesta aģenti'),
    head: [t.agent, x('Service role', 'Служебная роль', 'Dienesta loma'), x('Environment', 'Среда', 'Vide'), x('Answers for it', 'Кто отвечает', 'Kas atbild'), x('Basis of authority', 'Основание полномочий', 'Pilnvaru pamats')],
    rows: [
      { cells: [{ text: 'Courier', href: role }, { text: x(`Draft writer at ${forum}, books at ${air}`, `Автор черновиков на ${forum}, бронирует в ${air}`, `Melnrakstu autors ${forum}, rezervē ${air}`), tone: 'alert', note: x('drafts and booking suspended, need the second decision', 'черновики и бронирование приостановлены, нужно второе решение', 'melnraksti un rezervēšana apturēti, vajadzīgs otrs lēmums') }, t.test, { text: HEIR, note: x('since 29 Dec 2026', 'с 29 декабря 2026', 'kopš 2026. gada 29. decembra') }, { text: x(`Directory group ${GROUPS.forum}`, `Группа каталога ${GROUPS.forum}`, `Kataloga grupa ${GROUPS.forum}`), note: x('attested 29 Dec 2026', 'аттестовано 29 декабря 2026', 'atestēts 2026. gada 29. decembrī'), part: true }] },
      { cells: ['Ledger', { text: x(`Issues equipment at ${SERVICES.stores.name}`, `Выдаёт оборудование в ${SERVICES.stores.name}`, `Izsniedz aprīkojumu ${SERVICES.stores.name}`), tone: 'alert', note: x('revoking an issue is suspended until attested', 'отзыв выдачи приостановлен до аттестации', 'izsnieguma atsaukšana apturēta līdz atestācijai') }, t.test, STAFF.operator, { text: x(`Directory group ${GROUPS.stores}`, `Группа каталога ${GROUPS.stores}`, `Kataloga grupa ${GROUPS.stores}`), tone: 'alert', note: x('attestation overdue since 27 Dec 2026', 'аттестация просрочена с 27 декабря 2026', 'atestācija kavēta kopš 2026. gada 27. decembra'), part: true }] },
      { cells: ['Scout', x(`Searches rooms at ${SITES.hotel.name}`, `Ищет номера в ${SITES.hotel.name}`, `Meklē numurus ${SITES.hotel.name}`), t.test, HEIR, { text: x(`Directory group ${GROUPS.travel}`, `Группа каталога ${GROUPS.travel}`, `Kataloga grupa ${GROUPS.travel}`), note: x('attested 14 Nov 2026', 'аттестовано 14 ноября 2026', 'atestēts 2026. gada 14. novembrī'), part: true }] },
      ...more,
    ],
  });
  // A record an import has just made: it cannot act yet.
  const fresh = (name: string): Row => ({ cells: [name, { text: x('No role yet', 'Роли пока нет', 'Lomas vēl nav'), tone: 'open' }, t.test, HEIR, { text: x('Waits for proof of its key', 'Ждёт подтверждения ключа', 'Gaida atslēgas pierādījumu'), tone: 'open' }] });
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title,
      frame,
      lead: x(
        `Three agents work for ${ORG.name} under a service role. Each has one person who answers for it and one basis its authority rests on.`,
        `На ${ORG.name} по служебной роли работают три агента. У каждого есть один человек, который за него отвечает, и одно основание полномочий.`,
        `${ORG.name} ar dienesta lomu strādā trīs aģenti. Katram ir viens cilvēks, kas par to atbild, un viens pilnvaru pamats.`,
      ),
      blocks: [
        agentTable(w.to('role')),
        {
          kind: 'facts',
          rows: [
            [x('A service agent', 'Служебный агент', 'Dienesta aģents'), x('Has an identity of its own. It never signs in as an employee and takes nothing personal from its curator.', 'Имеет собственную идентичность. Он никогда не входит как сотрудник и ничего личного от куратора не получает.', 'Ir ar savu identitāti. Tas nekad nepierakstās kā darbinieks un no kuratora neko personisku nesaņem.')],
            [x('Without a curator', 'Без куратора', 'Bez kuratora'), x('None now. If one is, its writing and booking stop until somebody accepts it.', 'Сейчас таких нет. У такого агента запись и бронирование останавливаются, пока его кто-нибудь не примет.', 'Tagad tādu nav. Šādam aģentam rakstīšana un rezervēšana apstājas, līdz kāds to pieņem.')],
          ],
        },
      ],
      acts: {
        recertify: { text: x('Re-attestation: 1 overdue', 'Переаттестация: 1 просрочена', 'Atestācija: 1 kavēta'), kind: 'primary' },
        decision: toDecision,
        import: { text: x('Import agents', 'Импорт агентов', 'Importēt aģentus'), kind: 'quiet' },
        members: { text: x('Members', 'Участники', 'Dalībnieki'), kind: 'quiet' },
        directory: { text: x('Company directory', 'Каталог компании', 'Uzņēmuma katalogs'), kind: 'quiet' },
      },
    }),
    // After an import: the new records stand beside the working agents, in Test, and none of them can act.
    imported: () => ({
      title,
      frame,
      top: [{ kind: 'notice', title: x('3 records were imported', 'Импортировано 3 записи', 'Importēti 3 ieraksti'), text: x('None can act until its installation proves its key and you give it a role.', 'Ни одна не может действовать, пока её установка не подтвердит ключ и вы не выдадите роль.', 'Neviens nevar rīkoties, līdz tā instalācija pierāda atslēgu un jūs piešķirat lomu.') }],
      blocks: [agentTable(undefined, ['Tally', 'Pilot', 'Beacon'].map(fresh))],
      acts: { report: { text: x('Open the import report', 'Открыть отчёт об импорте', 'Atvērt importa pārskatu'), kind: 'quiet' } },
    }),
    // The first run of the import: one of its rows failed and has no record here.
    'imported-first': () => ({
      title,
      frame,
      top: [
        {
          kind: 'notice',
          title: x('2 records were imported', 'Импортировано 2 записи', 'Importēti 2 ieraksti'),
          text: x(
            'Neither can act until its installation proves its key and you give it a role. Beacon failed and has no record; its row can be retried in the report.',
            'Ни одна не может действовать, пока её установка не подтвердит ключ и вы не выдадите роль. Beacon не создан; его строку можно повторить в отчёте.',
            'Neviens nevar rīkoties, līdz tā instalācija pierāda atslēgu un jūs piešķirat lomu. Beacon nav izveidots; tā rindu var atkārtot pārskatā.',
          ),
        },
      ],
      blocks: [agentTable(undefined, ['Tally', 'Pilot'].map(fresh))],
      acts: { report: { text: x('Back to the import report', 'К отчёту об импорте', 'Atpakaļ pie importa pārskata'), kind: 'primary' } },
    }),
    'curator-leaving': () => ({
      title: x(`${LEAVER} has left`, `${LEAVER} ушёл`, `${LEAVER} ir aizgājis`),
      frame,
      lead: x(
        `The directory deactivated his account on ${left}. He answered for Courier, so what he delegated has closed and you, the reserve, were told.`,
        `Каталог деактивировал его учётную запись ${left}. Он отвечал за Courier, поэтому выданное им делегирование закрыто, а вам как резервному ответственному сообщили.`,
        `Katalogs deaktivizēja viņa kontu ${left}. Viņš atbildēja par Courier, tāpēc viņa deleģētais ir slēgts, un jums kā rezerves atbildīgajai ir paziņots.`,
      ),
      marks: [
        [x('His account', 'Его учётная запись', 'Viņa konts'), ring(x('Deactivated', 'Деактивирована', 'Deaktivizēts'), 'over')],
        [x('Agents he answered for', 'Агенты, за которых он отвечал', 'Aģenti, par kuriem viņš atbildēja'), ring(x('1: Courier', '1: Courier', '1: Courier'), 'alert')],
        [x('Reserve', 'Резервный ответственный', 'Rezerves atbildīgā'), ring(x(`${HEIR}, told 13:23 EET`, `${HEIR}, сообщено в 13:23 EET`, `${HEIR}, paziņots 13:23 EET`), 'held')],
      ],
      blocks: [
        {
          kind: 'parts',
          items: [
            { title: x('Closed with him', 'Закрыто вместе с ним', 'Slēgts kopā ar viņu'), status: ring(x('Closed 13:23 EET', 'Закрыто в 13:23 EET', 'Slēgts 13:23 EET'), 'over'), rows: [[x('His delegation to Courier', 'Его делегирование Courier', 'Viņa deleģējums Courier'), x('Drafts and booking', 'Черновики и бронирование', 'Melnraksti un rezervēšana')], [x('His own sessions and role', 'Его сеансы и роль', 'Viņa sesijas un loma'), x('Ended, not in force', 'Завершены, не действуют', 'Beigtas, nav spēkā')]] },
            { title: x('Counted again', 'Пересчитано', 'Pārrēķināts'), status: ring(x('2 connections of Courier', '2 подключения Courier', '2 Courier savienojumi'), 'held'), rows: [[forum, x('Reading stays; writing drafts is suspended', 'Чтение остаётся; черновики приостановлены', 'Lasīšana paliek; melnrakstu rakstīšana ir apturēta')], [air, x('Booking is suspended', 'Бронирование приостановлено', 'Rezervēšana ir apturēta')]] },
            { title: t.keeps, status: ring(x('Unchanged', 'Без изменений', 'Bez izmaiņām'), 'held'), rows: [[x('Reading, by the service role', 'Чтение по служебной роли', 'Lasīšana ar dienesta lomu'), standing], [x('What Courier already did', 'Уже сделанное Courier', 'Courier jau paveiktais'), x('Its results and receipts stay', 'Результаты и квитанции остаются', 'Rezultāti un kvītis paliek')]] },
            { title: x('Handover', 'Передача', 'Nodošana'), status: ring(x('Waits for a new curator', 'Ждёт нового куратора', 'Gaida jaunu kuratoru'), 'alert'), rows: [[x('Task', 'Задача', 'Uzdevums'), x('Accept Courier or assign somebody else', 'Принять Courier или назначить другого человека', 'Pieņemt Courier vai norīkot citu cilvēku')]] },
          ],
        },
      ],
      acts: { task: { text: x('Choose a new curator', 'Выбрать нового куратора', 'Izvēlēties jaunu kuratoru'), kind: 'primary' }, member: { text: x(`Open ${LEAVER}`, `Открыть: ${LEAVER}`, `Atvērt: ${LEAVER}`), kind: 'quiet' } },
      events: { left: x('Courier has no curator', 'Courier остался без куратора', 'Courier paliek bez kuratora') },
    }),
    orphaned: () => ({
      title: x('Courier has no curator', 'У Courier нет куратора', 'Courier nav kuratora'),
      frame,
      lead: x(
        `Nobody answers for Courier since ${left}. It keeps reading; writing drafts and booking are suspended.`,
        `С ${left} за Courier никто не отвечает. Он продолжает читать; черновики и бронирование приостановлены.`,
        `Kopš ${left} par Courier neviens neatbild. Tas turpina lasīt; melnrakstu rakstīšana un rezervēšana ir apturēta.`,
      ),
      marks: [
        [x('Level', 'Уровень', 'Līmenis'), ring(x('No curator', 'Нет куратора', 'Nav kuratora'), 'alert')],
        [x('Since', 'С', 'Kopš'), left],
        [x('Read from the services', 'Прочитано у сервисов', 'Nolasīts no pakalpojumiem'), left],
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('Each right of Courier: granted, allowed by the service, in effect now', 'Каждое право Courier: выдано, разрешено сервисом, действует сейчас', 'Katra Courier tiesība: piešķirta, pakalpojuma atļauta, spēkā tagad'),
          head: [x('Right', 'Право', 'Tiesība'), x('The organization granted', 'Выдала организация', 'Organizācija piešķīra'), x('The service allows', 'Разрешает сервис', 'Pakalpojums atļauj'), x('In effect now', 'Действует сейчас', 'Spēkā tagad')],
          rows: [
            { cells: [read, standing, x('Allows reading', 'Разрешает чтение', 'Atļauj lasīšanu'), ring(t.inEffect, 'lit')] },
            { cells: [draft, delegated, x('Allows drafts', 'Разрешает черновики', 'Atļauj melnrakstus'), noCurator] },
            { cells: [book, delegated, x('Allows booking', 'Разрешает бронирование', 'Atļauj rezervēšanu'), noCurator] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Blocked', 'Заблокировано', 'Bloķēts'), x('Writing drafts, booking flights and any new sensitive assignment', 'Черновики, бронирование рейсов и любые новые чувствительные поручения', 'Melnrakstu rakstīšana, lidojumu rezervēšana un jebkuri jauni sensitīvi uzdevumi')],
            [t.keeps, x('Reading at the forum, and the receipts of what Courier already did', 'Чтение на форуме и квитанции по уже сделанному Courier', 'Lasīšana forumā un kvītis par Courier jau paveikto')],
          ],
        },
      ],
      acts: { assign: { text: x('Accept it yourself', 'Принять самой', 'Pieņemt pašai'), kind: 'primary' }, ask: { text: x('Ask another person', 'Попросить другого', 'Lūgt citam'), kind: 'quiet' }, grant: x('Effective access of Courier', 'Фактический доступ Courier', 'Courier faktiskā piekļuve') },
    }),
    'ask-curator': () => ({ ...asking(), blocks: [askForm(x('Send the request', 'Отправить запрос', 'Nosūtīt lūgumu'), x('Go back', 'Вернуться', 'Atgriezties'))], events: { 'not-sent': x('No answer comes', 'Ответа не приходит', 'Atbilde nepienāk') } }),
    'ask-not-sent': () => ({ ...asking(), top: unanswered(locale, w.pair), blocks: [askForm(x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), x('Open Courier', 'Открыть Courier', 'Atvērt Courier'))] }),
    'curator-asked': () => ({
      title: x(`${STAFF.operator} was asked`, `Запрос отправлен: ${STAFF.operator}`, `Lūgums nosūtīts: ${STAFF.operator}`),
      frame,
      lead: x('Courier has no curator until she accepts. She sees its rights first and may refuse.', 'У Courier нет куратора, пока она не согласится. Сначала она увидит его права и может отказаться.', 'Courier nav kuratora, līdz viņa piekrīt. Vispirms viņa redzēs tā tiesības un var atteikties.'),
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            { title: x('The request', 'Запрос', 'Lūgums'), status: ring(x('Sent', 'Отправлен', 'Nosūtīts'), 'held'), by: HEIR, rows: [[x('Sent at', 'Отправлен', 'Nosūtīts'), on(29, 'dec', 2026, '13:30')]] },
            { title: x('Her answer', 'Её ответ', 'Viņas atbilde'), status: ring(x('Not received yet', 'Пока не получен', 'Vēl nav saņemta'), 'open'), by: STAFF.operator },
            { title: x('Drafts and booking', 'Черновики и бронирование', 'Melnraksti un rezervēšana'), status: ring(t.suspended, 'alert'), note: x('Accepting does not restore them: that is a separate decision by two people.', 'Согласие их не вернёт: это отдельное решение двух человек.', 'Piekrišana tos neatjauno: tas ir atsevišķs divu cilvēku lēmums.') },
          ],
        },
      ],
      acts: { assign: { text: x('Accept it yourself', 'Принять самой', 'Pieņemt pašai'), kind: 'quiet' }, back: backList },
    }),
    handover: () => ({
      title: x('Accept Courier as its curator', 'Принять Courier как куратор', 'Pieņemt Courier kā kuratorei'),
      frame,
      lead: x(
        'You become the person who answers for Courier. Accepting widens nothing: what is suspended stays suspended.',
        'Вы становитесь человеком, который отвечает за Courier. Принятие ничего не расширяет: приостановленное остаётся приостановленным.',
        'Jūs kļūstat par cilvēku, kas atbild par Courier. Pieņemšana neko nepaplašina: apturētais paliek apturēts.',
      ),
      marks: [
        [x('You take on', 'Вы принимаете', 'Jūs uzņematies'), x('Courier, 2 connections', 'Courier, 2 подключения', 'Courier, 2 savienojumi')],
        [x('Old consent', 'Прежнее согласие', 'Iepriekšējā piekrišana'), ring(x('Not widened', 'Не расширяется', 'Netiek paplašināta'), 'held')],
        [x('Decided on', 'Решается по', 'Lemj pēc'), x('Revision 13', 'Ревизии 13', '13. revīzijas')],
      ],
      blocks: [
        {
          kind: 'compare',
          caption: x('What your acceptance changes', 'Что меняет ваше принятие', 'Ko maina jūsu pieņemšana'),
          cols: [x('Now, without a curator', 'Сейчас, без куратора', 'Tagad, bez kuratora'), x('After you accept', 'После вашего принятия', 'Pēc jūsu pieņemšanas')],
          same: x('Unchanged', 'Без изменений', 'Nemainās'),
          rows: [
            { term: x('Who answers for Courier', 'Кто отвечает за Courier', 'Kas atbild par Courier'), a: x('Nobody', 'Никто', 'Neviens'), b: HEIR, changed: true },
            { term: x('New sensitive assignments', 'Новые чувствительные поручения', 'Jauni sensitīvi uzdevumi'), a: x('Blocked', 'Заблокированы', 'Bloķēti'), b: x('Possible, each by your own delegation', 'Возможны, каждое по вашему собственному делегированию', 'Iespējami, katrs ar jūsu pašas deleģējumu'), changed: true },
            { term: draft, both: x('Suspended until two different people approve it', 'Приостановлено, пока не одобрят два разных человека', 'Apturēts, līdz apstiprina divi dažādi cilvēki') },
            { term: book, both: x(`Suspended. The delegation of ${LEAVER} does not pass to you.`, `Приостановлено. Делегирование ${LEAVER} к вам не переходит.`, `Apturēts. ${LEAVER} deleģējums pie jums nepāriet.`) },
            { term: read, both: t.inEffect },
            { term: x('Your personal rights', 'Ваши личные права', 'Jūsu personīgās tiesības'), both: x('Never passed to Courier', 'Никогда не переходят к Courier', 'Nekad nepāriet pie Courier') },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('To let Courier write and book', 'Чтобы Courier писал и бронировал', 'Lai Courier rakstītu un rezervētu'), x('A new decision of yours, approved by a second person', 'Ваше новое решение, утверждённое вторым человеком', 'Jauns jūsu lēmums, ko apstiprina otrs cilvēks')],
            [x('If the facts moved meanwhile', 'Если факты тем временем изменились', 'Ja fakti pa to laiku mainījušies'), x('A decision on an older revision is refused and you see the new one first', 'Решение по старой ревизии отклоняется, сначала вы видите новую', 'Lēmums pēc vecākas revīzijas tiek noraidīts, un vispirms redzat jauno')],
            [x('Next re-attestation', 'Следующая переаттестация', 'Nākamā atestācija'), on(29, 'mar', 2027)],
          ],
        },
      ],
      acts: {
        accept: { text: x('Accept Courier', 'Принять Courier', 'Pieņemt Courier'), kind: 'primary', says: x('You answer for Courier from now. Drafts and booking stay suspended.', 'С этого момента за Courier отвечаете вы. Черновики и бронирование остаются приостановленными.', 'No šī brīža par Courier atbildat jūs. Melnraksti un rezervēšana paliek apturēti.') },
        refuse: { text: x('Refuse', 'Отказаться', 'Atteikties'), says: x('Courier stays in the queue, and the owner of the organization is told.', 'Courier остаётся в очереди, владельцу организации сообщают.', 'Courier paliek rindā, un organizācijas īpašniekam paziņo.') },
      },
      events: {
        'not-sent': x('No answer to the acceptance', 'Нет ответа на принятие', 'Nav atbildes uz pieņemšanu'),
        'refusal-not-sent': x('No answer to the refusal', 'Нет ответа на отказ', 'Nav atbildes uz atteikumu'),
      },
    }),
    'refusal-not-sent': () => ({
      title: x('Did you refuse Courier?', 'Отказались ли вы от Courier?', 'Vai esat atteikusies no Courier?'),
      frame,
      lead: x('Courier has no curator in either case, and a refusal gives nobody a right.', 'Куратора у Courier нет в любом случае, и отказ никому не даёт прав.', 'Courier kuratora nav nevienā gadījumā, un atteikums nevienam nedod tiesības.'),
      top: unanswered(locale, w.pair, false),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('If it arrived', 'Если отказ дошёл', 'Ja atteikums pienāca'), x(`Courier is back in the queue, and ${PEOPLE.admin} is told`, `Courier снова в очереди, ${PEOPLE.admin} об этом знает`, `Courier atkal ir rindā, un ${PEOPLE.admin} par to zina`)],
            [x('You may still accept', 'Принять ещё можно', 'Pieņemt vēl var'), x('Until another person becomes the curator', 'Пока куратором не стал другой человек', 'Kamēr par kuratoru nav kļuvis cits cilvēks')],
          ],
        },
      ],
      acts: { refuse: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'ink' }, back: { text: x('Open the handover', 'Открыть передачу', 'Atvērt nodošanu'), kind: 'quiet' } },
    }),
    'handover-not-sent': () => ({
      title: x('Did you accept Courier?', 'Приняли ли вы Courier?', 'Vai esat pieņēmusi Courier?'),
      frame,
      lead: x('Until this is known, count on Courier having no curator.', 'Пока это неизвестно, считайте, что куратора у Courier нет.', 'Kamēr tas nav zināms, rēķinieties, ka Courier kuratora nav.'),
      top: unanswered(locale, w.pair, false),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('If it arrived', 'Если принятие дошло', 'Ja pieņemšana pienāca'), x('You answer for Courier', 'За Courier отвечаете вы', 'Par Courier atbildat jūs')],
            [x('In both cases', 'В обоих случаях', 'Abos gadījumos'), x('Courier reads; drafts and booking stay suspended', 'Courier читает; черновики и бронирование приостановлены', 'Courier lasa; melnraksti un rezervēšana paliek apturēti')],
          ],
        },
      ],
      acts: { accept: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'primary' }, withdraw: { text: x('Withdraw the acceptance', 'Отозвать принятие', 'Atsaukt pieņemšanu'), kind: 'quiet' } },
    }),
    'handover-withdrawn': () => ({
      title: x('Your acceptance is withdrawn', 'Ваше принятие отозвано', 'Jūsu pieņemšana ir atsaukta'),
      frame,
      lead: x(
        `Nobody answers for Courier. If the acceptance had arrived, ${PEOPLE.admin} has it and is told that it is withdrawn.`,
        `За Courier никто не отвечает. Если принятие дошло, ${PEOPLE.admin} о нём знает и получит сообщение, что оно отозвано.`,
        `Par Courier neviens neatbild. Ja pieņemšana pienāca, ${PEOPLE.admin} par to zina un saņems ziņu, ka tā atsaukta.`,
      ),
      marks: [
        [x('Curator of Courier', 'Куратор Courier', 'Courier kurators'), ring(x('Nobody', 'Никто', 'Neviens'), 'alert')],
        [x('Recorded at', 'Записано', 'Ierakstīts'), on(29, 'dec', 2026, '13:58')],
      ],
      blocks: [{ kind: 'facts', rows: [[read, t.inEffect], [x('Drafts and booking', 'Черновики и бронирование', 'Melnraksti un rezervēšana'), noCurator]] }],
      acts: { back: { text: x('Choose a curator', 'Выбрать куратора', 'Izvēlēties kuratoru'), kind: 'primary' } },
    }),
    recertification: () => ({
      ...attest(),
      actsAt: 'head',
      acts: { remind: { text: x('Remind the curator', 'Напомнить куратору', 'Atgādināt kuratorei'), kind: 'primary' }, decision: toDecision, audit: { text: x('Open the audit log', 'Открыть журнал аудита', 'Atvērt audita žurnālu'), kind: 'quiet' }, back: backList },
      events: { 'not-sent': t.noReply },
    }),
    'remind-not-sent': () => ({
      title: x('Was the reminder sent?', 'Отправлено ли напоминание?', 'Vai atgādinājums ir nosūtīts?'),
      frame,
      lead: x('The right of Ledger stays suspended in either case, until its curator confirms it.', 'Право Ledger в любом случае приостановлено, пока его не подтвердит куратор.', 'Ledger tiesība jebkurā gadījumā ir apturēta, līdz to apstiprina kurators.'),
      top: unanswered(locale, w.pair, false),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Reminder to', 'Кому напоминание', 'Atgādinājums'), STAFF.operator],
            [x('Right', 'Право', 'Tiesība'), undo],
            [x('If it arrived', 'Если запрос дошёл', 'Ja pieprasījums pienāca'), x('She has one email. Sending again adds no second one.', 'У неё одно письмо. Повторная отправка второго не добавит.', 'Viņai ir viena vēstule. Atkārtota nosūtīšana otru nepievieno.')],
          ],
        },
      ],
      acts: { remind: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'primary' }, back: backList },
    }),
    reminded: () => ({
      ...attest(true),
      top: [{ kind: 'notice', title: x(`A reminder was sent to ${STAFF.operator}`, `Напоминание отправлено: ${STAFF.operator}`, `Atgādinājums nosūtīts: ${STAFF.operator}`), text: x('Only she can confirm the right of Ledger. It stays suspended until she does.', 'Подтвердить право Ledger может только она. До этого оно остаётся приостановленным.', 'Ledger tiesību var apstiprināt tikai viņa. Līdz tam tā paliek apturēta.') }],
      acts: { audit: { text: x('Open the audit log', 'Открыть журнал аудита', 'Atvērt audita žurnālu'), kind: 'quiet' }, back: backList },
      events: { opened: x(`${STAFF.operator} opens the reminder`, `${STAFF.operator} открывает письмо`, `${STAFF.operator} atver atgādinājumu`) },
    }),
    // The page her reminder opens: she is the one signed in.
    attest: () => ({
      title: x('Confirm a right of Ledger', 'Подтвердить право Ledger', 'Apstiprināt Ledger tiesību'),
      frame: orgFrame(STAFF.operator),
      lead: x(
        `You answer for Ledger. This right has been suspended since ${on(27, 'dec', 2026)}, when its 90 days ran out.`,
        `За Ledger отвечаете вы. Это право приостановлено с ${on(27, 'dec', 2026)}, когда истекли его 90 дней.`,
        `Par Ledger atbildat jūs. Šī tiesība ir apturēta kopš ${on(27, 'dec', 2026)}, kad beidzās tās 90 dienas.`,
      ),
      marks: [
        [t.state, ring(t.suspended, 'alert')],
        [x('Last confirmed', 'Последнее подтверждение', 'Pēdējoreiz apstiprināts'), on(28, 'sep', 2026)],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Right', 'Право', 'Tiesība'), undo],
            [x('Basis', 'Основание', 'Pamats'), x(`Directory group ${GROUPS.stores}`, `Группа каталога ${GROUPS.stores}`, `Kataloga grupa ${GROUPS.stores}`)],
            [x('Your confirmation', 'Ваше подтверждение', 'Jūsu apstiprinājums'), x('Keeps this right as it was, for 90 days. It adds nothing.', 'Сохраняет это право прежним на 90 дней. Нового не добавляет.', 'Saglabā šo tiesību, kāda tā bija, 90 dienas. Neko nepievieno.')],
          ],
        },
      ],
      acts: { confirm: { text: x('Confirm for 90 days', 'Подтвердить на 90 дней', 'Apstiprināt uz 90 dienām'), kind: 'primary' }, back: { text: x('Leave it suspended', 'Оставить приостановленным', 'Atstāt apturētu'), kind: 'quiet' } },
      events: { 'not-sent': t.noReply },
    }),
    'attest-not-sent': () => ({
      title: x('Is the right confirmed?', 'Подтверждено ли право?', 'Vai tiesība ir apstiprināta?'),
      frame: orgFrame(STAFF.operator),
      lead: x('Until this is known, count on the right staying suspended.', 'Пока это неизвестно, считайте, что право приостановлено.', 'Kamēr tas nav zināms, rēķinieties, ka tiesība ir apturēta.'),
      top: unanswered(locale, w.pair, false),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.agent, 'Ledger'],
            [x('Right', 'Право', 'Tiesība'), undo],
            [x('If it arrived', 'Если подтверждение дошло', 'Ja apstiprinājums pienāca'), x('The right is in effect for 90 days', 'Право действует 90 дней', 'Tiesība ir spēkā 90 dienas')],
          ],
        },
      ],
      acts: { confirm: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'primary' }, withdraw: { text: x('Withdraw the confirmation', 'Отозвать подтверждение', 'Atsaukt apstiprinājumu'), kind: 'quiet' } },
    }),
    'attest-withdrawn': () => ({
      title: x('Your confirmation is withdrawn', 'Ваше подтверждение отозвано', 'Jūsu apstiprinājums ir atsaukts'),
      frame: orgFrame(STAFF.operator),
      lead: x(
        `The right is suspended. If the confirmation had arrived, Ledger and ${SERVICES.stores.name} are told that it is withdrawn.`,
        `Право приостановлено. Если подтверждение дошло, Ledger и ${SERVICES.stores.name} узнают, что оно отозвано.`,
        `Tiesība ir apturēta. Ja apstiprinājums pienāca, Ledger un ${SERVICES.stores.name} uzzinās, ka tas atsaukts.`,
      ),
      marks: [
        [t.state, ring(t.suspended, 'alert')],
        [x('Recorded at', 'Записано', 'Ierakstīts'), on(29, 'dec', 2026, '14:31')],
      ],
      blocks: [{ kind: 'facts', rows: [[x('Right', 'Право', 'Tiesība'), undo], [x('Used in between', 'Если право применялось', 'Ja tiesība tika izmantota'), x('What Ledger did stays on record', 'Сделанное Ledger остаётся в записях', 'Ledger paveiktais paliek ierakstos')]] }],
      acts: { back: { text: x('Open the right', 'Открыть право', 'Atvērt tiesību'), kind: 'primary' } },
    }),
    attested: () => ({
      title: x('The right is confirmed', 'Право подтверждено', 'Tiesība ir apstiprināta'),
      frame: orgFrame(STAFF.operator),
      lead: x('Ledger may use it again. No other right changed.', 'Ledger снова может им пользоваться. Другие права не изменились.', 'Ledger to atkal drīkst izmantot. Citas tiesības nav mainījušās.'),
      marks: [
        [t.state, { text: t.inEffect, tone: 'lit', now: true }],
        [x('Confirmed', 'Подтверждено', 'Apstiprināts'), on(29, 'dec', 2026, '14:30')],
        [x('Next confirmation by', 'Следующее до', 'Nākamais līdz'), on(29, 'mar', 2027, undefined, true)],
      ],
      blocks: [{ kind: 'facts', rows: [[x('Right', 'Право', 'Tiesība'), undo], [x('Confirmed by', 'Кто подтвердил', 'Kas apstiprināja'), { text: STAFF.operator, note: x('you', 'вы', 'jūs') }]] }],
      acts: { audit: { text: x('Open the audit log', 'Открыть журнал аудита', 'Atvērt audita žurnālu'), kind: 'quiet' } },
    }),
    'self-approval': () => ({
      title: x('You cannot approve your own change', 'Собственное изменение утвердить нельзя', 'Savu izmaiņu apstiprināt nevar'),
      frame,
      lead: x(
        `You wrote version 4 of the admission rules, so a second person must approve it. ${PEOPLE.admin} was asked at 14:02 EET.`,
        `Версию 4 правил допуска написали вы, поэтому утвердить её должен второй человек. ${PEOPLE.admin} получил запрос в 14:02 EET.`,
        `Uzņemšanas noteikumu 4. versiju uzrakstījāt jūs, tāpēc to jāapstiprina otram cilvēkam. ${PEOPLE.admin} saņēma lūgumu 14:02 EET.`,
      ),
      marks: [
        [x('Author', 'Автор', 'Autore'), { text: HEIR, note: x('you', 'вы', 'jūs') }],
        [x('Approval', 'Утверждение', 'Apstiprinājums'), ring(x(`Waits for ${PEOPLE.admin}`, `Ждёт: ${PEOPLE.admin}`, `Gaida: ${PEOPLE.admin}`), 'open')],
        [x('In force meanwhile', 'Пока действует', 'Pagaidām spēkā'), x('Version 3', 'Версия 3', '3. versija')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Change', 'Изменение', 'Izmaiņa'), x('Admission rules, version 4: two more rules', 'Правила допуска, версия 4: ещё два правила', 'Uzņemšanas noteikumi, 4. versija: vēl divi noteikumi')],
            [x('Why a second person', 'Зачем второй человек', 'Kāpēc otrs cilvēks'), x('The author of a sensitive change is never its only approver', 'Автор чувствительного изменения никогда не бывает единственным утверждающим', 'Sensitīvas izmaiņas autors nekad nav tās vienīgais apstiprinātājs')],
            [x('May approve', 'Может утвердить', 'Drīkst apstiprināt'), x(`${PEOPLE.admin}, owner`, `${PEOPLE.admin}, владелец`, `${PEOPLE.admin}, īpašnieks`)],
            [x('If nobody else can', 'Если больше некому', 'Ja neviens cits nevar'), x('The change waits. There is no way around the second person.', 'Изменение ждёт. Обойти второго человека нельзя.', 'Izmaiņa gaida. Otro cilvēku apiet nevar.')],
          ],
        },
      ],
      acts: {
        approve: { text: x('Approve version 4', 'Утвердить версию 4', 'Apstiprināt 4. versiju'), off: x('You are the author of this change', 'Вы автор этого изменения', 'Jūs esat šīs izmaiņas autore') },
        open: { text: x('Rules that differ', 'Различающиеся правила', 'Atšķirīgie noteikumi'), kind: 'quiet' },
        back: backList,
      },
    }),
    empty: () => ({
      title,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('No service agent yet', 'Служебных агентов пока нет', 'Dienesta aģentu vēl nav'),
          text: x(
            'A service agent works for the organization under a role, never as an employee. It appears here when an administrator registers it, gives it a role and names the person who answers for it.',
            'Служебный агент работает на организацию по роли и никогда — как сотрудник. Он появится здесь, когда администратор зарегистрирует его, выдаст роль и назовёт ответственного.',
            'Dienesta aģents strādā organizācijai ar lomu un nekad kā darbinieks. Tas šeit parādīsies, kad administrators to reģistrēs, piešķirs lomu un nosauks atbildīgo.',
          ),
        },
      ],
      acts: { register: { text: x('Register an agent', 'Зарегистрировать агента', 'Reģistrēt aģentu'), kind: 'primary' }, directory: { text: x('Company directory', 'Каталог компании', 'Uzņēmuma katalogs'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const issuers: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const on = t.on;
  const frame = orgFrame(PEOPLE.admin);
  const title = x('Issuers', 'Эмитенты', 'Emitenti');
  const backList = { text: x('Back to the issuers', 'К эмитентам', 'Atpakaļ pie emitentiem'), kind: 'quiet' as const };
  const trusted = ring(x('Trusted', 'Доверенный', 'Uzticams'), 'held');
  const print = x('Fingerprint, first 32 digits', 'Отпечаток, первые 32 знака', 'Nospiedums, pirmās 32 zīmes');
  const readAt = on(28, 'dec', 2026, '09:40');
  const ended = on(29, 'dec', 2026, '14:10');
  const refused = ring(x('Refused', 'Отклоняется', 'Tiek noraidīts'), 'over');
  // more: an issuer that was added.
  const list = (home: Cell | Cell[], meta: Cell, more: Row[] = []): Block => ({
    kind: 'table',
    caption: more.length ? x('3 issuers on the list', '3 эмитента в списке', '3 emitenti sarakstā') : x('2 issuers on the list', '2 эмитента в списке', '2 emitenti sarakstā'),
    head: [t.issuer, x('Trusted for', 'Для чего доверен', 'Kam uzticams'), x('Permitted claims', 'Разрешённые утверждения', 'Atļautie apgalvojumi'), x('Metadata', 'Метаданные', 'Metadati'), t.state],
    rows: [
      { cells: [{ text: OWN, code: true, note: x('your own', 'собственный', 'pašu') }, x(`Agents of ${ORG.name} and of its members`, `Агенты ${ORG.name} и её участников`, `${ORG.name} un tās dalībnieku aģenti`), x('Service role, environment', 'Служебная роль, среда', 'Dienesta loma, vide'), { text: x('Version 14', 'Версия 14', '14. versija'), note: x(`updated ${on(29, 'dec', 2026, '14:05')}`, `обновлено ${on(29, 'dec', 2026, '14:05')}`, `atjaunota ${on(29, 'dec', 2026, '14:05')}`), part: true }, trusted] },
      { cells: [id(HOME), x('Personal agents', 'Личные агенты', 'Personīgie aģenti'), x('Owner confirmed, publisher, key of the installation', 'Владелец подтверждён, издатель, ключ установки', 'Īpašnieks apstiprināts, izdevējs, instalācijas atslēga'), meta, home] },
      ...more,
    ],
  });
  const fresh: Cell = { text: x('Version 31', 'Версия 31', '31. versija'), note: x(`updated ${on(29, 'dec', 2026, '14:08')}`, `обновлено ${on(29, 'dec', 2026, '14:08')}`, `atjaunota ${on(29, 'dec', 2026, '14:08')}`), part: true };
  const old: Cell = { text: x('Version 30', 'Версия 30', '30. versija'), tone: 'alert', note: x('28 h 30 min old', 'давность 28 ч 30 мин', '28 h 30 min veca') };
  const rules: Block = {
    kind: 'facts',
    rows: [
      [x('Anyone not on the list', 'Все, кого нет в списке', 'Visi, kuru sarakstā nav'), x('Refused. Nothing is trusted from an address an agent brings.', 'Отклоняются. Адресу, который принёс агент, не доверяют.', 'Tiek noraidīti. Adresei, ko atnes aģents, neuzticas.')],
      [x('Trust in an issuer', 'Доверие к эмитенту', 'Uzticēšanās emitentam'), x('Stops at that issuer. It never passes to the issuers it trusts.', 'На нём и заканчивается. К тем, кому доверяет он, оно не переходит.', 'Pie tā arī beidzas. Uz tiem, kam uzticas tas, tā nepāriet.')],
      [x('Freshness limit', 'Предел свежести', 'Aktualitātes robeža'), x('24 hours. Past it, new sensitive admissions stop.', '24 часа. После него новые чувствительные допуски прекращаются.', '24 stundas. Pēc tās jaunas sensitīvas pielaides tiek pārtrauktas.')],
    ],
  };
  const toImport = { text: x('Import agents', 'Импорт агентов', 'Importēt aģentus'), kind: 'quiet' as const };
  const toOwn = { text: x('Your own issuer', 'Собственный эмитент', 'Pašu emitents'), kind: 'quiet' as const };
  // Local mode before and after it is turned on: the same three parts, said as what would be and as what is.
  const circuit = (isOn: boolean): AppSpec => ({
    title: isOn ? x('Local mode is on', 'Локальный режим включён', 'Lokālais režīms ir ieslēgts') : x('Local mode', 'Локальный режим', 'Lokālais režīms'),
    frame,
    lead: isOn
      ? x('Nothing leaves your network, and only your own issuer is accepted.', 'Ничто не выходит за пределы вашей сети, принимается только собственный эмитент.', 'Nekas neiziet no jūsu tīkla, un pieņem tikai pašu emitentu.')
      : x('Local mode is off, and outside issuers on your list are accepted. This is what would change if you turned it on.', 'Локальный режим выключен, внешних эмитентов из вашего списка принимают. Вот что изменится, если вы его включите.', 'Lokālais režīms ir izslēgts, un ārējos emitentus no jūsu saraksta pieņem. Lūk, kas mainītos, ja to ieslēgtu.'),
    marks: [
      [x('Mode', 'Режим', 'Režīms'), isOn ? { text: x('On', 'Включён', 'Ieslēgts'), tone: 'held', now: true } : ring(x('Off now', 'Сейчас выключен', 'Tagad izslēgts'), 'over')],
      isOn ? [x('Turned on', 'Включён', 'Ieslēgts'), { text: ended, note: PEOPLE.admin }] : [x('Who turns it on', 'Кто включает', 'Kas ieslēdz'), { text: PEOPLE.admin, note: x('the owner, you', 'владелец, вы', 'īpašnieks, jūs') }],
      [x('Trusted roots', 'Доверенные корни', 'Uzticamās saknes'), x('1, your own', '1, собственный', '1, pašu')],
    ],
    blocks: [
      {
        kind: 'parts',
        items: [
          { title: isOn ? x('Works', 'Работает', 'Darbojas') : x('Would work', 'Будет работать', 'Darbotos'), status: x('Inside your network', 'Внутри вашей сети', 'Jūsu tīklā'), rows: [[x('Sign-in of your agents', 'Вход ваших агентов', 'Jūsu aģentu pierakstīšanās'), x(`By ${OWN}`, `Через ${OWN}`, `Caur ${OWN}`)], [x('Revocation', 'Отзыв', 'Atsaukšana'), x('Reaches every service of the circuit', 'Доходит до каждого сервиса контура', 'Sasniedz katru kontūra pakalpojumu')], [x('Receipts', 'Квитанции', 'Kvītis'), x('Signed by your own key', 'Подписаны вашим ключом', 'Parakstītas ar jūsu atslēgu')]] },
          { title: isOn ? x('Stopped', 'Остановлено', 'Apturēts') : x('Would stop', 'Прекратится', 'Apstātos'), status: x('Calls to the outside', 'Обращения наружу', 'Vēršanās uz āru'), rows: [[x('Agents of outside issuers', 'Агенты внешних эмитентов', 'Ārējo emitentu aģenti'), x('Refused', 'Отклоняются', 'Tiek noraidīti')], [x('The public directory', 'Публичный каталог', 'Publiskais katalogs'), x('Not reached', 'Недоступен', 'Nav sasniedzams')]] },
          { title: x('Metadata', 'Метаданные', 'Metadati'), status: x('Brought in by file', 'Вносятся файлом', 'Ienes ar failu'), rows: [[x('Root', 'Корень', 'Sakne'), id('fernhill-root-2026')], [x('Agents', 'Агенты', 'Aģenti'), x('From a manifest file', 'Из файла манифеста', 'No manifesta faila')], [x('Synchronization', 'Синхронизация', 'Sinhronizācija'), x('None: there is nobody to synchronize with', 'Нет: синхронизироваться не с кем', 'Nav: nav ar ko sinhronizēties')]] },
        ],
      },
    ],
  });
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title,
      frame,
      lead: x(
        `${ORG.name} accepts identities from two issuers and from nobody else. Each is trusted for one purpose and a set of claims.`,
        `${ORG.name} принимает идентичности от двух эмитентов и больше ни от кого. Каждому доверяют для одной цели и набора утверждений.`,
        `${ORG.name} pieņem identitātes no diviem emitentiem un ne no viena cita. Katram uzticas vienam mērķim un apgalvojumu kopai.`,
      ),
      // Ending trust stands beside the issuer it ends: the page lists two.
      blocks: [list([trusted, { text: x('End trust', 'Прекратить доверие', 'Izbeigt uzticēšanos'), href: w.to('suspend') }], fresh), rules],
      acts: {
        add: { text: x('Add a trusted issuer', 'Добавить эмитента', 'Pievienot uzticamu emitentu'), kind: 'primary' },
        own: { text: x('Your own issuer', 'Собственный эмитент', 'Pašu emitents'), kind: 'quiet' },
        local: { text: x('Local mode', 'Локальный режим', 'Lokālais režīms'), kind: 'quiet' },
      },
      events: { 'unknown-asked': x('Agent of an unknown issuer asks', 'Просит агент неизвестного эмитента', 'Nezināma emitenta aģents lūdz pielaidi') },
    }),
    own: () => ({
      title: x('Your own issuer', 'Собственный эмитент', 'Pašu emitents'),
      frame,
      lead: x(
        `${OWN} gives your service agents their identities. It runs inside your network and calls no PactLatch domain.`,
        `${OWN} выдаёт идентичности вашим служебным агентам. Он работает внутри вашей сети и не обращается ни к одному домену PactLatch.`,
        `${OWN} izdod identitātes jūsu dienesta aģentiem. Tas darbojas jūsu tīklā un nevēršas ne pie viena PactLatch domēna.`,
      ),
      marks: [
        [t.state, ring(x('Issuing', 'Выдаёт', 'Izdod'), 'lit')],
        [x('Calls to PactLatch', 'Обращения к PactLatch', 'Vēršanās pie PactLatch'), ring(t.none, 'held')],
        [x('Synchronization', 'Синхронизация', 'Sinhronizācija'), ring(x(`In step, ${on(29, 'dec', 2026, '14:05')}`, `Синхронно, ${on(29, 'dec', 2026, '14:05')}`, `Saskaņots, ${on(29, 'dec', 2026, '14:05')}`), 'held')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Address', 'Адрес', 'Adrese'), id(`https://${OWN}`)],
            [x('Source of metadata', 'Источник метаданных', 'Metadatu avots'), { text: `https://${OWN}/issuer/metadata.json`, code: true, note: x('the exact address, given at setup', 'точный адрес, задан при установке', 'precīza adrese, norādīta uzstādot') }],
            [x('Issues', 'Выдаёт', 'Izdod'), x('Identities of Courier, Ledger and Scout', 'Идентичности Courier, Ledger и Scout', 'Courier, Ledger un Scout identitātes')],
            [x('Signing key', 'Ключ подписи', 'Parakstīšanas atslēga'), { text: 'kid_fh_2026_12', code: true, note: x(`rotates ${on(15, 'jan', 2027)}`, `ротация ${on(15, 'jan', 2027)}`, `rotācija ${on(15, 'jan', 2027)}`) }],
            [x('Trusted by', 'Кто ему доверяет', 'Kas tam uzticas'), x(`${SITES.forum.name}, by a direct agreement between the two of you`, `${SITES.forum.name}, по прямому соглашению между вами`, `${SITES.forum.name}, ar tiešu vienošanos starp jums`)],
            [x('Without PactLatch', 'Без PactLatch', 'Bez PactLatch'), x('Sign-in between the two installations works with no public cloud', 'Вход между двумя установками работает без публичного облака', 'Pierakstīšanās starp abām instalācijām darbojas bez publiskā mākoņa')],
          ],
        },
      ],
      acts: { local: { text: x('Local mode', 'Локальный режим', 'Lokālais režīms'), kind: 'quiet' }, back: backList },
    }),
    add: () => ({
      title: x('Add a trusted issuer', 'Добавить доверенного эмитента', 'Pievienot uzticamu emitentu'),
      frame,
      lead: x(
        'You trust one named issuer for one purpose and a list of claims. The trust never extends to the issuers that one trusts.',
        'Вы доверяете одному названному эмитенту для одной цели и перечня утверждений. На эмитентов, которым доверяет он, доверие не распространяется.',
        'Jūs uzticaties vienam nosauktam emitentam vienam mērķim un apgalvojumu sarakstam. Uz emitentiem, kam uzticas tas, uzticēšanās neattiecas.',
      ),
      blocks: [
        {
          kind: 'form',
          action: w.to('check'),
          submit: x('Check this issuer', 'Проверить эмитента', 'Pārbaudīt emitentu'),
          cancel: { ...backList, href: w.to('back') },
          note: x('Nothing is trusted yet. You see the result of the check first.', 'Пока ничему не доверяют. Сначала вы увидите результат проверки.', 'Vēl nekam netiek uzticēts. Vispirms redzēsiet pārbaudes rezultātu.'),
          fields: [
            { name: 'issuer', label: x('Issuer, exactly as it names itself', 'Эмитент, в точности как он себя называет', 'Emitents, tieši kā tas sevi nosauc'), value: ADDED, code: true, required: true },
            { name: 'metadata', label: x('Address of its metadata', 'Адрес его метаданных', 'Tā metadatu adrese'), value: `https://${ADDED}/issuer/metadata.json`, code: true, required: true, hint: x('The exact address. No address is guessed or searched for.', 'Точный адрес. Адреса не угадываются и не ищутся.', 'Precīza adrese. Adreses netiek minētas un netiek meklētas.') },
            { name: 'purpose', label: x('Trusted for', 'Для чего доверять', 'Kam uzticēties'), value: 'service', options: [['service', x('Its service agents', 'Его служебные агенты', 'Tā dienesta aģenti')], ['personal', x('Personal agents', 'Личные агенты', 'Personīgie aģenti')]] },
            { name: 'claims', label: x('Permitted claims', 'Разрешённые утверждения', 'Atļautie apgalvojumi'), value: 'role', choices: [['role', x('Service role and environment', 'Служебная роль и среда', 'Dienesta loma un vide'), x('The smallest set for a service agent.', 'Наименьший набор для служебного агента.', 'Mazākā kopa dienesta aģentam.')], ['publisher', x('Also the publisher', 'Ещё и издатель', 'Arī izdevējs'), x('Only when your rules read it.', 'Только если его читают ваши правила.', 'Tikai tad, ja to lasa jūsu noteikumi.')]] },
            { name: 'fresh', label: x('Freshness limit', 'Предел свежести', 'Aktualitātes robeža'), value: '24', options: [['24', x('24 hours', '24 часа', '24 stundas')], ['1', x('1 hour', '1 час', '1 stunda')]] },
          ],
        },
      ],
    }),
    checked: () => ({
      title: x('The check passed', 'Проверка пройдена', 'Pārbaude ir izturēta'),
      frame,
      lead: x(
        'The name matches, and the metadata is signed by the key it names. That does not prove who runs this issuer: compare the fingerprint with them first.',
        'Имя совпадает, метаданные подписаны названным в них ключом. Кто управляет эмитентом, это не доказывает: сначала сверьте с ним отпечаток.',
        'Nosaukums sakrīt, un metadati ir parakstīti ar tajos nosaukto atslēgu. Kas pārvalda emitentu, tas nepierāda: vispirms salīdziniet ar to nospiedumu.',
      ),
      marks: [
        [x('Check', 'Проверка', 'Pārbaude'), ring(x('Passed', 'Пройдена', 'Izturēta'), 'held')],
        [x('Trust', 'Доверие', 'Uzticēšanās'), ring(x('Not yet', 'Пока нет', 'Vēl nav'), 'open')],
        [x('Checked', 'Проверено', 'Pārbaudīts'), ended],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Name in the metadata', 'Имя в метаданных', 'Nosaukums metadatos'), { text: ADDED, code: true, note: x('the same as you entered', 'совпадает с введённым', 'sakrīt ar ievadīto') }],
            [x('Key', 'Ключ', 'Atslēga'), { text: 'kid_hl_2026_11', code: true, note: x('signed version 9 of the metadata', 'подписал версию 9 метаданных', 'parakstīja metadatu 9. versiju') }],
            [print, id(PRINTS.added)],
            [x('You will trust it for', 'Для чего доверите', 'Kam uzticēsieties'), x('Service agents of that organization', 'Служебные агенты той организации', 'Tās organizācijas dienesta aģenti')],
            [x('Permitted claims', 'Разрешённые утверждения', 'Atļautie apgalvojumi'), x('Service role, environment', 'Служебная роль, среда', 'Dienesta loma, vide')],
            [x('Freshness limit', 'Предел свежести', 'Aktualitātes robeža'), x('24 hours', '24 часа', '24 stundas')],
          ],
        },
      ],
      acts: { save: { text: x('Trust this issuer', 'Доверять этому эмитенту', 'Uzticēties šim emitentam'), kind: 'primary' }, back: { text: x('Change the details', 'Изменить данные', 'Mainīt datus'), kind: 'quiet' } },
      events: { 'not-sent': x('No answer comes', 'Ответа не приходит', 'Atbilde nepienāk') },
    }),
    'not-sent': () => ({
      title: x('Trust this issuer', 'Доверие этому эмитенту', 'Uzticēšanās šim emitentam'),
      frame,
      top: unanswered(locale, w.pair),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.issuer, id(ADDED)],
            [x('Trust now', 'Доверие сейчас', 'Uzticēšanās tagad'), { text: x('Not known', 'Неизвестно', 'Nav zināms'), tone: 'open', now: true }],
            [x('Trusted for', 'Для чего доверять', 'Kam uzticēties'), x('Service agents of that organization', 'Служебные агенты той организации', 'Tās organizācijas dienesta aģenti')],
          ],
        },
      ],
      acts: { save: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'primary' }, withdraw: { text: x('Withdraw the trust', 'Отозвать доверие', 'Atsaukt uzticēšanos'), kind: 'quiet' } },
    }),
    'trust-withdrawn': () => ({
      title: x('Your withdrawal is recorded', 'Отзыв доверия записан', 'Uzticēšanās atsaukums ir ierakstīts'),
      frame,
      lead: x(
        `${ADDED} is not trusted. If the trust had arrived, this issuer is told that it is withdrawn.`,
        `${ADDED} не входит в число доверенных. Если доверие было записано, эмитенту сообщают, что оно отозвано.`,
        `${ADDED} nav uzticams. Ja uzticēšanās bija ierakstīta, emitentam paziņo, ka tā atsaukta.`,
      ),
      marks: [
        [x('Trust', 'Доверие', 'Uzticēšanās'), ring(x('Withdrawn', 'Отозвано', 'Atsaukta'), 'over')],
        [x('Recorded at', 'Записано', 'Ierakstīts'), on(29, 'dec', 2026, '14:13')],
        [x('Withdrawn by', 'Кто отозвал', 'Kas atsauca'), PEOPLE.admin],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Its agents from now', 'Его агенты с этого момента', 'Tā aģenti no šī brīža'), ring(x('Refused', 'Отклоняются', 'Tiek noraidīti'), 'over')],
            [x('Admitted in between', 'Допущенные за это время', 'Pa šo laiku pielaistie'), x('Checked at their next request, and refused', 'Проверяются при следующем запросе и отклоняются', 'Tiek pārbaudīti nākamajā pieprasījumā un noraidīti')],
            [x('To trust it later', 'Чтобы доверять позже', 'Lai uzticētos vēlāk'), x('Add it and check it again', 'Добавьте и проверьте его заново', 'Pievienojiet un pārbaudiet to no jauna')],
          ],
        },
      ],
      acts: { back: { ...backList, kind: 'primary' as const } },
    }),
    added: () => ({
      title,
      frame,
      top: [{ kind: 'notice', title: x(`${ADDED} is trusted`, `${ADDED} добавлен`, `${ADDED} ir pievienots`), text: x('Its service agents may ask for admission. Your admission rules still decide.', 'Его служебные агенты могут просить о допуске. Решают по-прежнему ваши правила допуска.', 'Tā dienesta aģenti var lūgt pielaidi. Joprojām lemj jūsu uzņemšanas noteikumi.') }],
      blocks: [
        list(trusted, fresh, [{ cells: [id(ADDED), x('Service agents of that organization', 'Служебные агенты той организации', 'Tās organizācijas dienesta aģenti'), x('Service role, environment', 'Служебная роль, среда', 'Dienesta loma, vide'), { text: x('Version 9', 'Версия 9', '9. versija'), note: x(`updated ${ended}`, `обновлено ${ended}`, `atjaunota ${ended}`) }, trusted] }]),
        rules,
      ],
      acts: { own: { text: x('Your own issuer', 'Собственный эмитент', 'Pašu emitents'), kind: 'quiet' }, back: backList },
    }),
    'check-failed': () => ({
      title: x('The check failed', 'Проверка не пройдена', 'Pārbaude nav izturēta'),
      frame,
      lead: x(
        `${STRANGER} gives another name in its metadata. It was not added, and its agents are still refused.`,
        `${STRANGER} называет в метаданных другое имя. Он не добавлен, его агентам по-прежнему отказывают.`,
        `${STRANGER} metadatos nosauc citu vārdu. Tas nav pievienots, un tā aģenti joprojām tiek noraidīti.`,
      ),
      marks: [
        [x('Check', 'Проверка', 'Pārbaude'), ring(x('Failed: the name', 'Не пройдена: имя', 'Nav izturēta: nosaukums'), 'alert')],
        [x('Trust', 'Доверие', 'Uzticēšanās'), ring(t.none, 'over')],
        [x('Checked', 'Проверено', 'Pārbaudīts'), ended],
      ],
      blocks: [
        {
          kind: 'compare',
          caption: x('The name you asked for and the name it gives', 'Запрошенное имя и имя в метаданных', 'Prasītais nosaukums un nosaukums metadatos'),
          cols: [x('Asked for', 'Запрошено', 'Prasīts'), x('In the metadata', 'В метаданных', 'Metadatos')],
          same: x('The same', 'То же', 'Tas pats'),
          rows: [{ term: t.issuer, a: id(STRANGER), b: id('northgate.example'), changed: true }],
        },
        { kind: 'facts', rows: [[x('What to do', 'Что делать', 'Ko darīt'), x('Ask the issuer for its exact name, then add it from the list of issuers under that name', 'Узнайте у эмитента его точное имя и добавьте его под этим именем из списка эмитентов', 'Uzziniet no emitenta tā precīzo nosaukumu un pievienojiet to ar šo nosaukumu no emitentu saraksta')]] },
      ],
      acts: { back: backList },
    }),
    'key-changed': () => ({
      title: x('This issuer has a new key', 'У эмитента новый ключ', 'Emitentam ir jauna atslēga'),
      frame,
      lead: x(
        `The new key of ${HOME} is not signed by the one you knew. Compare it with the issuer before you trust it.`,
        `Новый ключ ${HOME} не подписан тем, который вы знали. Сверьте его с эмитентом, прежде чем доверять.`,
        `${HOME} jauno atslēgu nav parakstījusi jums zināmā. Salīdziniet to ar emitentu, pirms uzticaties.`,
      ),
      marks: [
        [x('Name', 'Имя', 'Nosaukums'), ring(x('Matches', 'Совпадает', 'Sakrīt'), 'held')],
        [x('Key', 'Ключ', 'Atslēga'), ring(x('Changed, not confirmed', 'Изменён, не подтверждён', 'Mainīta, nav apstiprināta'), 'alert')],
        [x('Trust', 'Доверие', 'Uzticēšanās'), ring(x('Ended', 'Прекращено', 'Izbeigta'), 'over')],
      ],
      blocks: [
        {
          kind: 'compare',
          caption: x('The key you knew and the key it gives now', 'Известный ключ и нынешний', 'Zināmā atslēga un tagadējā'),
          cols: [x('Known', 'Известный', 'Zināmā'), x('Now', 'Сейчас', 'Tagad')],
          same: x('The same', 'То же', 'Tas pats'),
          rows: [
            { term: x('Key', 'Ключ', 'Atslēga'), a: id('kid_pl_2026_06'), b: id('kid_pl_2026_12'), changed: true },
            { term: print, a: id(PRINTS.known), b: id(PRINTS.now), changed: true },
            { term: x('Metadata', 'Метаданные', 'Metadati'), a: x('Version 31', 'Версия 31', '31. versija'), b: x('Version 32', 'Версия 32', '32. versija'), changed: true },
          ],
        },
        {
          kind: 'form',
          final: true,
          action: w.to('confirm'),
          submit: x('Trust the new key', 'Доверять новому ключу', 'Uzticēties jaunajai atslēgai'),
          cancel: w.link('back', x('Keep refusing it', 'Оставить отказ', 'Turpināt noraidīt'), 'quiet'),
          fields: [{ name: 'fingerprint', label: x('Fingerprint the issuer told you', 'Отпечаток, который назвал эмитент', 'Nospiedums, ko nosauca emitents'), code: true, required: true, hint: x('Get it by phone or another way you already trust, not from the metadata. A different one is refused.', 'Получите его по телефону или иным проверенным путём, не из метаданных. Несовпадающий отклоняется.', 'Saņemiet to pa tālruni vai citā jau uzticamā ceļā, nevis no metadatiem. Atšķirīgu noraida.') }],
        },
      ],
      events: { 'not-sent': t.noReply },
    }),
    'restore-not-sent': () => ({
      title: x('Is this issuer trusted again?', 'Доверен ли эмитент снова?', 'Vai emitents atkal ir uzticams?'),
      frame,
      lead: x(`Until this is known, count on new agents of ${HOME} being admitted.`, `Пока это неизвестно, считайте, что новых агентов ${HOME} допускают.`, `Kamēr tas nav zināms, rēķinieties, ka jaunus ${HOME} aģentus pielaiž.`),
      top: unanswered(locale, w.pair),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.issuer, id(HOME)],
            [x('Trust now', 'Доверие сейчас', 'Uzticēšanās tagad'), { text: x('Not known', 'Неизвестно', 'Nav zināms'), tone: 'open', now: true }],
            [print, id(PRINTS.now)],
          ],
        },
      ],
      acts: { confirm: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'ink' }, withdraw: { text: x('Withdraw the trust', 'Отозвать доверие', 'Atsaukt uzticēšanos'), kind: 'quiet' } },
    }),
    'restore-withdrawn': () => ({
      title: x('The new key is not trusted', 'Новому ключу не доверяют', 'Jaunajai atslēgai neuzticas'),
      frame,
      lead: x(`Your withdrawal is recorded. If the new key of ${HOME} had been trusted meanwhile, that has ended.`, `Ваш отзыв записан. Если новому ключу ${HOME} успели начать доверять, это прекращено.`, `Jūsu atsaukums ir ierakstīts. Ja jaunajai ${HOME} atslēgai pa to laiku bija sākts uzticēties, tas ir beidzies.`),
      marks: [
        [x('Trust', 'Доверие', 'Uzticēšanās'), ring(x('Withdrawn', 'Отозвано', 'Atsaukta'), 'over')],
        [x('Recorded at', 'Записано', 'Ierakstīts'), on(29, 'dec', 2026, '14:22')],
        [x('Withdrawn by', 'Кто отозвал', 'Kas atsauca'), PEOPLE.admin],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Its agents from now', 'Его агенты с этого момента', 'Tā aģenti no šī brīža'), refused],
            [x('Admitted in between', 'Допущенные за это время', 'Pa šo laiku pielaistie'), x('Checked at their next request, and refused', 'Проверяются при следующем запросе и отклоняются', 'Tiek pārbaudīti nākamajā pieprasījumā un noraidīti')],
          ],
        },
      ],
      acts: { back: { text: x('Compare the keys again', 'Сверить ключи снова', 'Salīdzināt atslēgas vēlreiz'), kind: 'primary' } },
    }),
    restored: () => ({
      title,
      frame,
      top: [{ kind: 'notice', title: x(`${HOME} is trusted again`, `${HOME} снова доверенный`, `${HOME} atkal ir uzticams`), text: x('New admissions are possible. What was refused is not repeated by itself.', 'Новые допуски возможны. То, что было отклонено, само не повторяется.', 'Jaunas pielaides ir iespējamas. Noraidītais pats neatkārtojas.') }],
      blocks: [list(trusted, { text: x('Version 32', 'Версия 32', '32. versija'), note: x('the new key', 'новый ключ', 'jaunā atslēga') }), rules],
      acts: { own: { text: x('Your own issuer', 'Собственный эмитент', 'Pašu emitents'), kind: 'quiet' }, back: backList },
    }),
    'unknown-request': () => ({
      title: x('An unknown issuer was refused', 'Неизвестному эмитенту отказано', 'Nezināms emitents ir noraidīts'),
      frame,
      lead: x(
        `Harbor, not an agent of ${ORG.name}, came to ${SERVICES.stores.name} with an identity from ${STRANGER}, which is not on your list. It was refused, and nothing was trusted from the address it brought.`,
        `Harbor, не агент ${ORG.name}, пришёл в ${SERVICES.stores.name} с идентичностью от ${STRANGER}, которого нет в вашем списке. Ему отказано, и адресу, который он принёс, не поверили.`,
        `Harbor, nav ${ORG.name} aģents, ieradās ${SERVICES.stores.name} ar identitāti no ${STRANGER}, kura jūsu sarakstā nav. Tas ir noraidīts, un adresei, ko tas atnesa, nav uzticēts.`,
      ),
      marks: [
        [x('Admission', 'Допуск', 'Pielaide'), { text: x('Refused', 'Отказано', 'Atteikts'), tone: 'over', note: 'issuer_untrusted' }],
        [x('Trusted from its address', 'Принято на веру с его адреса', 'Uzticēts no tā adreses'), t.nothing],
        [x('Asked', 'Запрошено', 'Lūgts'), on(29, 'dec', 2026, '13:52')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.issuer, id(STRANGER)],
            [x('Harbor was told', 'Сообщено Harbor', 'Harbor paziņots'), x('That its issuer is not trusted here. Not who is.', 'Что его эмитенту здесь не доверяют. Кому доверяют — не сообщено.', 'Ka tā emitentam šeit neuzticas. Kam uzticas, nav paziņots.')],
            [x('Other trusted issuers', 'Другие доверенные эмитенты', 'Citi uzticamie emitenti'), x('None of them vouches for it: trust does not pass on', 'Ни один за него не ручается: доверие не передаётся', 'Neviens par to negalvo: uzticēšanās netiek nodota tālāk')],
            [x('To admit its agents', 'Чтобы допускать его агентов', 'Lai pielaistu tā aģentus'), x('An administrator checks the issuer and adds it by name', 'Администратор проверяет эмитента и добавляет его по имени', 'Administrators pārbauda emitentu un pievieno to pēc nosaukuma')],
          ],
        },
      ],
      acts: { review: { text: x('Check this issuer', 'Проверить эмитента', 'Pārbaudīt emitentu'), kind: 'primary' }, back: { text: x('Leave it refused', 'Оставить отказ', 'Atstāt noraidītu'), kind: 'quiet' } },
    }),
    stale: () => ({
      title: x('Issuer data is stale', 'Данные эмитента устарели', 'Emitenta dati ir novecojuši'),
      frame,
      lead: x(
        `The metadata of ${HOME} was last read on ${readAt}. The limit is 24 hours, so new sensitive admissions of its agents have stopped.`,
        `Метаданные ${HOME} последний раз прочитаны ${readAt}. Предел — 24 часа, поэтому новые чувствительные допуски его агентов прекращены.`,
        `${HOME} metadati pēdējo reizi nolasīti ${readAt}. Robeža ir 24 stundas, tāpēc jaunas sensitīvas tā aģentu pielaides ir pārtrauktas.`,
      ),
      marks: [
        [x('Last read', 'Последнее чтение', 'Pēdējā nolasīšana'), readAt],
        [x('Age', 'Давность', 'Vecums'), ring(x('28 h 30 min', '28 ч 30 мин', '28 h 30 min'), 'alert')],
        [x('Limit', 'Предел', 'Robeža'), x('24 hours', '24 часа', '24 stundas')],
      ],
      blocks: [
        list(ring(x('Stale', 'Устарел', 'Novecojis'), 'alert'), old),
        {
          kind: 'parts',
          items: [
            { title: x('Stopped', 'Остановлено', 'Apturēts'), status: ring(x(`Since ${on(29, 'dec', 2026, '09:40')}`, `С ${on(29, 'dec', 2026, '09:40')}`, `Kopš ${on(29, 'dec', 2026, '09:40')}`), 'over'), rows: [[x('Agents of this issuer', 'Агенты этого эмитента', 'Šī emitenta aģenti'), x('No new sensitive admission', 'Новых чувствительных допусков нет', 'Jaunu sensitīvu pielaižu nav')]] },
            { title: t.keeps, status: ring(x('Unchanged', 'Без изменений', 'Bez izmaiņām'), 'held'), rows: [[x(`Agents of ${OWN}`, `Агенты ${OWN}`, `${OWN} aģenti`), x('Admitted as before', 'Допускаются как раньше', 'Tiek pielaisti kā iepriekš')], [x('What was already done', 'Уже сделанное', 'Jau paveiktais'), x('Its results and receipts stay', 'Результаты и квитанции остаются', 'Rezultāti un kvītis paliek')]] },
            { title: x('Check needed', 'Нужная проверка', 'Vajadzīgā pārbaude'), status: ring(x('Not done yet', 'Ещё не выполнена', 'Vēl nav veikta'), 'open'), rows: [[x('What', 'Что', 'Kas'), x('A fresh read of the metadata and of the status list', 'Свежее чтение метаданных и списка статусов', 'Metadatu un statusu saraksta nolasīšana no jauna')], [x('Why it is missing', 'Почему её нет', 'Kāpēc tās nav'), x(`The source has not answered since ${readAt}`, `Источник не отвечает с ${readAt}`, `Avots neatbild kopš ${readAt}`)]] },
          ],
        },
      ],
      acts: { refresh: { text: x('Read the metadata again', 'Прочитать метаданные заново', 'Nolasīt metadatus no jauna'), kind: 'primary' }, suspend: { text: x('End trust in this issuer', 'Прекратить доверие', 'Izbeigt uzticēšanos'), kind: 'ink' } },
    }),
    'suspend-confirm': () => ({
      title,
      frame,
      lead: x(
        `${ORG.name} accepts identities from two issuers and from nobody else. Each is trusted for one purpose and a set of claims.`,
        `${ORG.name} принимает идентичности от двух эмитентов и больше ни от кого. Каждому доверяют для одной цели и набора утверждений.`,
        `${ORG.name} pieņem identitātes no diviem emitentiem un ne no viena cita. Katram uzticas vienam mērķim un apgalvojumu kopai.`,
      ),
      blocks: [list(trusted, fresh)],
      dialog: {
        title: x(`End trust in ${HOME}?`, `Прекратить доверие к ${HOME}?`, `Izbeigt uzticēšanos ${HOME}?`),
        text: x(
          'New sensitive admissions of its agents stop at once. Nothing is deleted.',
          'Новые чувствительные допуски его агентов прекращаются сразу. Ничего не удаляется.',
          'Jaunas sensitīvas tā aģentu pielaides tiek pārtrauktas uzreiz. Nekas netiek dzēsts.',
        ),
        ends: [
          [x('New sensitive admissions', 'Новые чувствительные допуски', 'Jaunas sensitīvas pielaides'), x('Refused from now', 'Отклоняются с этого момента', 'No šī brīža tiek noraidītas')],
          [x('3 connections of its agents', '3 подключения его агентов', '3 tā aģentu savienojumi'), x('Stay on record; each is checked at its next request', 'Остаются в записи; каждое проверяется при следующем запросе', 'Paliek ierakstos; katru pārbauda nākamajā pieprasījumā')],
          [x('Operations already sent', 'Уже отправленные операции', 'Jau nosūtītās operācijas'), x('Not canceled; their results still arrive', 'Не отменяются; их результаты всё ещё приходят', 'Netiek atceltas; to rezultāti joprojām pienāk')],
          [x(`Agents of ${OWN}`, `Агенты ${OWN}`, `${OWN} aģenti`), x('Not affected', 'Не затронуты', 'Nav skarti')],
          [x('To trust it again', 'Чтобы доверять снова', 'Lai uzticētos atkal'), x('A new decision and a fresh check of its metadata', 'Новое решение и свежая проверка его метаданных', 'Jauns lēmums un metadatu pārbaude no jauna')],
        ],
        field: { label: x('Reason, kept in the audit log', 'Причина, хранится в журнале аудита', 'Iemesls, glabājas audita žurnālā'), area: true },
      },
      acts: {
        confirm: { text: x('End trust in this issuer', 'Прекратить доверие', 'Izbeigt uzticēšanos'), kind: 'ink', says: x('New sensitive actions of its agents are refused from now.', 'С этого момента новые чувствительные действия его агентов отклоняются.', 'No šī brīža jaunas sensitīvas tā aģentu darbības tiek noraidītas.') },
        cancel: { text: x('Keep trusting it', 'Сохранить доверие', 'Turpināt uzticēties'), says: x('Nothing changes.', 'Ничего не меняется.', 'Nekas nemainās.'), focus: true },
      },
      events: { 'not-sent': x('No answer comes', 'Ответа не приходит', 'Atbilde nepienāk') },
    }),
    'suspend-not-sent': () => ({
      title: x('Has the trust ended?', 'Прекращено ли доверие?', 'Vai uzticēšanās ir izbeigta?'),
      frame,
      lead: x(
        `Until it is confirmed, count on agents of ${HOME} still being admitted.`,
        `Пока это не подтверждено, считайте, что агентов ${HOME} ещё допускают.`,
        `Kamēr tas nav apstiprināts, rēķinieties, ka ${HOME} aģentus vēl pielaiž.`,
      ),
      top: unanswered(locale, w.pair, false),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.issuer, id(HOME)],
            [x('Trust now', 'Доверие сейчас', 'Uzticēšanās tagad'), { text: x('Not known', 'Неизвестно', 'Nav zināms'), tone: 'open', now: true }],
            [x('If it has ended', 'Если прекращено', 'Ja ir izbeigta'), x('It returns only by a new decision and a fresh check', 'Вернуть его можно только новым решением и проверкой', 'To atgriež tikai jauns lēmums un jauna pārbaude')],
          ],
        },
      ],
      acts: { confirm: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'ink' } },
    }),
    suspended: () => ({
      title: x(`Trust in ${HOME} has ended`, `Доверие к ${HOME} прекращено`, `Uzticēšanās ${HOME} ir izbeigta`),
      frame,
      lead: x(
        `New sensitive admissions of its agents stopped on ${ended}. The three connections they had are listed apart, each with its own state.`,
        `Новые чувствительные допуски его агентов прекращены ${ended}. Три их подключения перечислены отдельно, у каждого своё состояние.`,
        `Jaunas sensitīvas tā aģentu pielaides pārtrauktas ${ended}. To trīs savienojumi uzskaitīti atsevišķi, katram savs stāvoklis.`,
      ),
      marks: [
        [x('Trust', 'Доверие', 'Uzticēšanās'), ring(x('Ended', 'Прекращено', 'Izbeigta'), 'over')],
        [x('New sensitive admissions', 'Новые чувствительные допуски', 'Jaunas sensitīvas pielaides'), ring(x('Refused', 'Отклоняются', 'Tiek noraidītas'), 'over')],
        [x('Ended by', 'Кто прекратил', 'Kas izbeidza'), PEOPLE.admin],
      ],
      blocks: [
        { kind: 'head', text: x('What it did to each connection', 'Что это значит для каждого подключения', 'Ko tas nozīmē katram savienojumam') },
        {
          kind: 'table',
          caption: x(`3 connections of agents of ${HOME}`, `3 подключения агентов ${HOME}`, `3 ${HOME} aģentu savienojumi`),
          head: [x('Name here', 'Имя здесь', 'Vārds šeit'), t.service, x('New sensitive action', 'Новое чувствительное действие', 'Jauna sensitīva darbība'), x('What remains', 'Что остаётся', 'Kas paliek')],
          rows: [
            { cells: [id('agent-12'), SERVICES.stores.name, refused, x('Its history and receipts', 'Его история и квитанции', 'Tā vēsture un kvītis')] },
            { cells: [id('agent-07'), SERVICES.air.name, refused, { text: x('1 operation already sent', '1 уже отправленная операция', '1 jau nosūtīta operācija'), tone: 'open', note: x('its result still arrives', 'её результат ещё придёт', 'tās rezultāts vēl pienāks') }] },
            { cells: [id('agent-03'), SERVICES.hotel.name, refused, x('Its history', 'Его история', 'Tā vēsture')] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x(`Agents of ${OWN}`, `Агенты ${OWN}`, `${OWN} aģenti`), ring(x('Not affected', 'Не затронуты', 'Nav skarti'), 'held')],
            [x('Each agent was told', 'Каждому агенту сообщено', 'Katram aģentam paziņots'), { text: x('That its issuer is not trusted here', 'Что его эмитенту здесь не доверяют', 'Ka tā emitentam šeit neuzticas'), note: 'issuer_untrusted' }],
            [x('To trust it again', 'Чтобы доверять снова', 'Lai uzticētos atkal'), x('Check it again, then decide anew. Nothing returns by itself.', 'Проверьте его заново и решите снова. Само ничего не возвращается.', 'Pārbaudiet to no jauna un izlemiet vēlreiz. Pats nekas neatgriežas.')],
          ],
        },
      ],
      acts: { restore: { text: x('Check it again', 'Проверить заново', 'Pārbaudīt no jauna'), kind: 'quiet' }, back: backList },
    }),
    'local-mode': () => ({
      ...circuit(false),
      acts: { 'turn-on': { text: x('Turn on local mode', 'Включить локальный режим', 'Ieslēgt lokālo režīmu'), kind: 'ink' }, import: toImport, own: toOwn, back: backList },
    }),
    'local-confirm': () => ({
      ...circuit(false),
      dialog: {
        title: x('Turn on local mode?', 'Включить локальный режим?', 'Ieslēgt lokālo režīmu?'),
        ends: [
          [x(`Agents of ${HOME}`, `Агенты ${HOME}`, `${HOME} aģenti`), x('Refused at once', 'Сразу отклоняются', 'Uzreiz tiek noraidīti')],
          [x(`Agents of ${OWN}`, `Агенты ${OWN}`, `${OWN} aģenti`), x('Work as before', 'Работают как раньше', 'Darbojas kā iepriekš')],
          [x('Operations already sent out', 'Уже отправленные наружу операции', 'Jau ārā nosūtītās operācijas'), x('Not canceled. Their results wait outside until you turn it off.', 'Не отменяются. Их результаты ждут снаружи, пока режим не выключен.', 'Netiek atceltas. To rezultāti gaida ārpusē, līdz režīmu izslēdzat.')],
        ],
        field: { label: x('Reason, kept in the audit log', 'Причина, хранится в журнале аудита', 'Iemesls, glabājas audita žurnālā'), area: true },
      },
      acts: {
        confirm: { text: x('Turn on local mode', 'Включить локальный режим', 'Ieslēgt lokālo režīmu'), kind: 'ink' },
        cancel: { text: x('Leave it off', 'Оставить выключенным', 'Atstāt izslēgtu'), kind: 'quiet', focus: true },
      },
      events: { 'not-sent': t.noReply },
    }),
    'local-not-sent': () => ({
      title: x('Is local mode on?', 'Включён ли локальный режим?', 'Vai lokālais režīms ir ieslēgts?'),
      frame,
      lead: x('Until it is confirmed, do not count on your network being closed.', 'Пока это не подтверждено, не считайте свою сеть закрытой.', 'Kamēr tas nav apstiprināts, nerēķinieties, ka jūsu tīkls ir slēgts.'),
      top: unanswered(locale, w.pair, false),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Local mode now', 'Локальный режим сейчас', 'Lokālais režīms tagad'), { text: x('Not known', 'Неизвестно', 'Nav zināms'), tone: 'open', now: true }],
            [x('If it is on', 'Если он включён', 'Ja tas ir ieslēgts'), x(`Agents of ${HOME} are refused, and results from outside wait`, `Агентам ${HOME} отказывают, а результаты снаружи ждут`, `${HOME} aģentus noraida, un rezultāti no ārpuses gaida`)],
          ],
        },
      ],
      acts: { confirm: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'ink' }, withdraw: { text: x('Withdraw the request', 'Отозвать запрос', 'Atsaukt pieprasījumu'), kind: 'quiet' } },
    }),
    'local-withdrawn': () => ({
      title: x('Local mode is off', 'Локальный режим выключен', 'Lokālais režīms ir izslēgts'),
      frame,
      lead: x('Your withdrawal is recorded. If local mode had come on meanwhile, it is off again.', 'Ваш отзыв записан. Если локальный режим успел включиться, он снова выключен.', 'Jūsu atsaukums ir ierakstīts. Ja lokālais režīms pa to laiku bija ieslēdzies, tas atkal ir izslēgts.'),
      marks: [
        [x('Local mode', 'Локальный режим', 'Lokālais režīms'), ring(x('Off', 'Выключен', 'Izslēgts'), 'over')],
        [x('Recorded at', 'Записано', 'Ierakstīts'), on(29, 'dec', 2026, '14:16')],
        [x('Withdrawn by', 'Кто отозвал', 'Kas atsauca'), PEOPLE.admin],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x(`Agents of ${HOME}`, `Агенты ${HOME}`, `${HOME} aģenti`), x('Accepted as before', 'Принимаются как раньше', 'Tiek pieņemti kā iepriekš')],
            [x('Refused in between', 'Получившие отказ за это время', 'Pa šo laiku noraidītie'), x('May ask again. PactLatch repeats nothing for them.', 'Могут попросить снова. PactLatch за них ничего не повторяет.', 'Var lūgt vēlreiz. PactLatch viņu vietā neko neatkārto.')],
          ],
        },
      ],
      acts: { back: { ...backList, kind: 'primary' as const } },
    }),
    'local-on': () => ({
      ...circuit(true),
      acts: { import: { ...toImport, kind: 'primary' }, own: toOwn, 'turn-off': { text: x('Turn off local mode', 'Выключить локальный режим', 'Izslēgt lokālo režīmu'), kind: 'quiet' } },
      events: { 'not-sent': t.noReply },
    }),
    'local-off-not-sent': () => ({
      title: x('Is local mode off?', 'Выключен ли локальный режим?', 'Vai lokālais režīms ir izslēgts?'),
      frame,
      lead: x('Until it is confirmed, count on outside issuers being accepted again.', 'Пока это не подтверждено, считайте, что внешних эмитентов снова принимают.', 'Kamēr tas nav apstiprināts, rēķinieties, ka ārējos emitentus atkal pieņem.'),
      top: unanswered(locale, w.pair, false),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Local mode now', 'Локальный режим сейчас', 'Lokālais režīms tagad'), { text: x('Not known', 'Неизвестно', 'Nav zināms'), tone: 'open', now: true }],
            [x('If it is off', 'Если он выключен', 'Ja tas ir izslēgts'), x(`Agents of ${HOME} are accepted, and the results that waited outside come in`, `Агентов ${HOME} принимают, а ждавшие снаружи результаты приходят`, `${HOME} aģentus pieņem, un rezultāti, kas gaidīja ārpusē, pienāk`)],
          ],
        },
      ],
      acts: { 'turn-off': { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'ink' }, withdraw: { text: x('Withdraw the request', 'Отозвать запрос', 'Atsaukt pieprasījumu'), kind: 'quiet' } },
    }),
    'local-off-withdrawn': () => ({
      title: x('Local mode stays on', 'Локальный режим остаётся включённым', 'Lokālais režīms paliek ieslēgts'),
      frame,
      lead: x('Your withdrawal is recorded. If local mode had gone off meanwhile, it is on again.', 'Ваш отзыв записан. Если локальный режим успел выключиться, он снова включён.', 'Jūsu atsaukums ir ierakstīts. Ja lokālais režīms pa to laiku bija izslēdzies, tas atkal ir ieslēgts.'),
      marks: [
        [x('Local mode', 'Локальный режим', 'Lokālais režīms'), ring(x('On', 'Включён', 'Ieslēgts'), 'held')],
        [x('Recorded at', 'Записано', 'Ierakstīts'), on(29, 'dec', 2026, '14:40')],
        [x('Withdrawn by', 'Кто отозвал', 'Kas atsauca'), PEOPLE.admin],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x(`Agents of ${HOME}`, `Агенты ${HOME}`, `${HOME} aģenti`), refused],
            [x('Came in between', 'Пришло за это время', 'Pa šo laiku ienākušais'), x('Results already received stay. Admissions are checked at the next request, and refused.', 'Полученные результаты остаются. Допуски проверяются при следующем запросе и отклоняются.', 'Saņemtie rezultāti paliek. Pielaides pārbauda nākamajā pieprasījumā un noraida.')],
          ],
        },
      ],
      acts: { back: { text: x('Open local mode', 'Открыть локальный режим', 'Atvērt lokālo režīmu'), kind: 'primary' } },
    }),
    empty: () => ({
      title,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('No issuer is trusted yet', 'Доверенных эмитентов пока нет', 'Uzticamu emitentu vēl nav'),
          text: x(
            'An issuer gives agents their identities. Until you add one by name, every identity is refused, and none is trusted because an agent says so.',
            'Эмитент выдаёт агентам идентичности. Пока вы не добавите его по имени, отклоняется любая идентичность, и ни одной не доверяют со слов агента.',
            'Emitents izdod aģentiem identitātes. Kamēr nepievienosiet to pēc nosaukuma, tiek noraidīta jebkura identitāte, un nevienai neuzticas pēc aģenta vārdiem.',
          ),
        },
      ],
      acts: { add: { text: x('Add a trusted issuer', 'Добавить эмитента', 'Pievienot uzticamu emitentu'), kind: 'primary' } },
    }),
  };
  return states[state]?.();
};

const migration: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const on = t.on;
  const crumb = agent.name;
  const { forum, hotel, shop } = SITES;
  const label = x('Each service decides for itself', 'Каждый сервис решает сам', 'Katrs pakalpojums lemj pats');
  const moved = (n: number) => x(`Moved at ${n} of 3 services`, `Перенесено в ${n} из 3 сервисов`, `Pārcelts ${n} no 3 pakalpojumiem`);
  const decidedAt = x('Decided', 'Решено', 'Izlemts');
  const oldLink = x('Old connection', 'Прежнее подключение', 'Iepriekšējais savienojums');
  const nameThere = x('Name there', 'Имя там', 'Vārds tur');
  const asKnown: Cell = { text: x(`In force under ${HOME}`, `Действует у ${HOME}`, `Spēkā pie ${HOME}`), note: x('as last known', 'по последним данным', 'pēc pēdējām ziņām') };
  const kept = (link: string) => x(`${link}, kept by the service`, `${link}, сохранено сервисом`, `${link}, pakalpojums saglabāja`);
  // The seal of the three services: one ring each, lit only when the service decided and the new connection was checked there.
  const seal = (said: string, of: Record<SiteId, { status: Cell; ring: Seal; rows?: Rows }>): Block => ({ kind: 'sites', label, said, items: SITE_IDS.map((site) => ({ site, name: SITES[site].name, ...of[site] })) }) as Block;
  // Nothing is copied: at a service that accepted, the owner gives the grant again on the day of its decision.
  const given = {
    forum: x('Reading and drafts', 'Чтение и черновики', 'Lasīšana un melnraksti'),
    hotel: x('Up to 300.00 EUR in total, one booking', 'Всего до 300,00 EUR, одна бронь', 'Kopā līdz 300,00 EUR, viena rezervācija'),
    shop: x('Orders up to 50.00 EUR in total', 'Заказы всего до 50,00 EUR', 'Pasūtījumi kopā līdz 50,00 EUR'),
  };
  const done = (link: string, time: string, grant: string, givenOn: string, extra: Rows = []) => ({ status: ring(x('Moved', 'Перенесено', 'Pārcelts'), 'held'), ring: 'on' as Seal, rows: [[decidedAt, { text: time, part: true }], [nameThere, kept(link)], [oldLink, x('Ended', 'Завершено', 'Beidzies')], [x('Given again by you', 'Вы выдали снова', 'Jūs piešķīrāt vēlreiz'), { text: grant, note: givenOn }], ...extra] as Rows });
  const forumDone = (extra?: Rows) => done(forum.link, on(29, 'dec', 2026, '14:24'), given.forum, on(29, 'dec', 2026), extra);
  const hotelDone = (extra?: Rows) => done(hotel.link, on(29, 'dec', 2026, '14:27'), given.hotel, on(29, 'dec', 2026), extra);
  const notCopied: Rows[number] = [x('Not copied', 'Не копируется', 'Netiek kopēts'), { text: x('Secrets, rating', 'Секреты, рейтинг', 'Noslēpumi, vērtējums'), withheld: true }];
  const ends: Marks = [
    [x('From', 'Откуда', 'No'), id(HOME)],
    [x('To', 'Куда', 'Uz'), id(OWN)],
    [x('Migration', 'Перенос', 'Pārcelšana'), id(MIGRATION)],
  ];
  // The end of the move at a shop that declined: the same on the page of the refusal and on the page after it.
  const declinedSeal: Block = seal(x('Moved at 2 of 3 services, declined at 1', 'Перенесено в 2 из 3 сервисов, отклонено в 1', 'Pārcelts 2 no 3 pakalpojumiem, noraidīts 1'), {
    forum: forumDone(),
    hotel: hotelDone(),
    shop: { status: ring(x('Declined', 'Отклонено', 'Noraidīts'), 'over'), ring: 'off', rows: [[decidedAt, { text: on(30, 'dec', 2026, '09:07'), part: true }], [oldLink, x('Ended', 'Завершено', 'Beidzies')], [x('New connection', 'Новое подключение', 'Jauns savienojums'), x('Not made', 'Не создано', 'Nav izveidots')]] },
  });
  const declinedRows: Rows = [
    [x(`At ${shop.name} now`, `В ${shop.name} сейчас`, `${shop.name} tagad`), x(`${shop.link} can no longer sign in. Orders already placed stay with the shop.`, `${shop.link} больше не может войти. Уже сделанные заказы остаются у магазина.`, `${shop.link} vairs nevar pierakstīties. Jau veiktie pasūtījumi paliek pie veikala.`)],
    [x('To connect again', 'Чтобы подключиться снова', 'Lai pievienotos no jauna'), x('A new registration at the shop under the new issuer. The shop decides.', 'Новая регистрация в магазине у нового эмитента. Решает магазин.', 'Jauna reģistrācija veikalā pie jaunā emitenta. Lemj veikals.')],
  ];
  const server: Rows[number] = [x('Server', '«Сервер»', '«Serveris»'), x('Still paused. It proves its key when it resumes.', 'По-прежнему приостановлен. Подтвердит ключ при возобновлении.', 'Joprojām apturēts. Atslēgu pierādīs, kad atsāks darbu.')];
  // What the move left for a new decision.
  const open: Rows = [
    [x('Orders in the shop of the forum', 'Заказы в магазине форума', 'Pasūtījumi foruma veikalā'), x('Not given again: this right needs a new decision of yours.', 'Не выдано снова: для этого права нужно ваше новое решение.', 'Nav piešķirts vēlreiz: šīm tiesībām vajadzīgs jauns jūsu lēmums.')],
    [SERVICES.air.name, x('Not given again. Atlas asks you when it needs this right.', 'Снова не выдано. Atlas спросит вас, когда ему понадобится это право.', 'Nav piešķirts vēlreiz. Atlas jautās jums, kad šīs tiesības būs vajadzīgas.')],
  ];
  const notAsked = x('Not asked again', 'Повторно не запрашивается', 'Atkārtoti netiek jautāts');
  const states: Record<string, () => AppSpec> = {
    plan: () => ({
      title: x('Move Atlas to another issuer', 'Перенести Atlas к другому эмитенту', 'Pārcelt Atlas pie cita emitenta'),
      crumb,
      lead: x(
        `${OWN} confirms you and each installation again. Then each of the three services decides for itself; nothing moves by copying.`,
        `${OWN} заново подтверждает вас и каждую установку. Затем каждый из трёх сервисов решает сам; копированием ничего не переносится.`,
        `${OWN} no jauna apstiprina jūs un katru instalāciju. Tad katrs no trim pakalpojumiem lemj pats; kopējot nekas netiek pārcelts.`,
      ),
      marks: ends,
      blocks: [
        seal(moved(0), {
          forum: { status: x('Not asked yet', 'Ещё не запрошено', 'Vēl nav jautāts'), ring: 'off', rows: [[x('It will check', 'Что он проверит', 'Ko tas pārbaudīs'), x('Both issuers, then your sign-in at the forum', 'Обоих эмитентов, затем ваш вход на форум', 'Abus emitentus, tad jūsu pierakstīšanos forumā')]] },
          hotel: { status: x('Not asked yet', 'Ещё не запрошено', 'Vēl nav jautāts'), ring: 'off', rows: [[x('It will check', 'Что он проверит', 'Ko tas pārbaudīs'), x('Both issuers, then a code it sends you', 'Обоих эмитентов, затем код, который он вам пришлёт', 'Abus emitentus, tad kodu, ko tas jums nosūtīs')]] },
          shop: { status: x('Not asked yet', 'Ещё не запрошено', 'Vēl nav jautāts'), ring: 'off', rows: [[x('It will check', 'Что он проверит', 'Ko tas pārbaudīs'), x('Both issuers, then its own rules', 'Обоих эмитентов, затем свои правила', 'Abus emitentus, tad savus noteikumus')]] },
        }),
        {
          kind: 'notice',
          alert: true,
          title: x('A service may decline', 'Сервис может отказать', 'Pakalpojums var atteikt'),
          text: x('Then the old connection there ends and no new one is made: Atlas loses its access at that service.', 'Тогда прежнее подключение там завершится, а новое не появится: Atlas потеряет доступ в этом сервисе.', 'Tad iepriekšējais savienojums tur beidzas un jauns netiek izveidots: Atlas zaudē piekļuvi šajā pakalpojumā.'),
        },
        {
          kind: 'facts',
          rows: [
            [x('New proof', 'Новое доказательство', 'Jauns pierādījums'), x('You sign in at the new issuer; Laptop proves its key. Server is paused and proves its key when it resumes.', 'Вы входите у нового эмитента; «Ноутбук» подтверждает свой ключ. «Сервер» приостановлен и подтвердит ключ при возобновлении.', 'Jūs pierakstāties pie jaunā emitenta; «Klēpjdators» pierāda savu atslēgu. «Serveris» ir apturēts un atslēgu pierādīs, kad atsāks darbu.')],
            notCopied,
            [x('You give again', 'Вы выдаёте снова', 'Jūs piešķirat vēlreiz'), {
              text: `${forum.name}: ${given.forum}. ${hotel.name}: ${given.hotel}. ${shop.name}: ${given.shop}.`,
              note: x('You are asked for each once its service accepts.', 'О каждом вас спросят, когда сервис примет перенос.', 'Par katru jums jautās, kad pakalpojums pārcelšanu pieņems.'),
            }],
            [x('At each service', 'В каждом сервисе', 'Katrā pakalpojumā'), x('The old connection ends and a new one is made, only after the service decides', 'Прежнее подключение завершается и создаётся новое — только после решения сервиса', 'Iepriekšējais savienojums beidzas un tiek izveidots jauns tikai pēc pakalpojuma lēmuma')],
            [x('If the old issuer does not answer', 'Если прежний эмитент не отвечает', 'Ja iepriekšējais emitents neatbild'), {
              text: x(
                `Its word is missing, so each service checks the new issuer and you: ${forum.name} by your sign-in, ${hotel.name} by a code, ${shop.name} by its own rules.`,
                `Его подтверждения нет, поэтому каждый сервис проверяет нового эмитента и вас: ${forum.name} — вашим входом, ${hotel.name} — кодом, ${shop.name} — по своим правилам.`,
                `Tā apliecinājuma nav, tāpēc katrs pakalpojums pārbauda jauno emitentu un jūs: ${forum.name} ar jūsu pierakstīšanos, ${hotel.name} ar kodu, ${shop.name} pēc saviem noteikumiem.`,
              ),
              note: x('No right is promised: a service that cannot confirm you declines.', 'Права не обещаны: сервис, который не может вас подтвердить, откажет.', 'Tiesības netiek solītas: pakalpojums, kas nevar jūs apstiprināt, atteiks.'),
            }],
            [x('Needs a new decision', 'Нужно новое решение', 'Vajadzīgs jauns lēmums'), x(`Orders in the shop of ${forum.name}, and flights at ${SERVICES.air.name}, which has no account of Atlas to move. The move does not ask for them.`, `Заказы в магазине ${forum.name} и рейсы в ${SERVICES.air.name}, где у Atlas нет учётной записи для переноса. Перенос о них не спрашивает.`, `Pasūtījumi ${forum.name} veikalā un lidojumi ${SERVICES.air.name}, kur Atlas nav konta, ko pārcelt. Pārcelšana par tiem nejautā.`)],
          ],
        },
      ],
      acts: { start: { text: x('Start the move', 'Начать перенос', 'Sākt pārcelšanu'), kind: 'primary' }, back: { text: x('Keep Atlas where it is', 'Оставить Atlas как есть', 'Atstāt Atlas, kur tas ir'), kind: 'quiet' } },
      events: { 'not-sent': t.noReply },
    }),
    'start-not-sent': () => ({
      title: x('Has the move started?', 'Начался ли перенос?', 'Vai pārcelšana ir sākusies?'),
      crumb,
      lead: x('Until this is known, count on the services already being asked.', 'Пока это неизвестно, считайте, что сервисы уже запрашиваются.', 'Kamēr tas nav zināms, rēķinieties, ka pakalpojumiem jau tiek jautāts.'),
      top: unanswered(locale, w.pair, false),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Atlas now', 'Atlas сейчас', 'Atlas tagad'), asKnown],
            [x('If it arrived', 'Если запрос дошёл', 'Ja pieprasījums pienāca'), x('The three services are deciding. One that has decided keeps its decision.', 'Три сервиса решают. Тот, что уже решил, сохраняет своё решение.', 'Trīs pakalpojumi lemj. Tas, kurš jau izlēmis, savu lēmumu patur.')],
          ],
        },
      ],
      acts: { start: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'primary' }, withdraw: { text: x('Withdraw the move', 'Отозвать перенос', 'Atsaukt pārcelšanu'), kind: 'quiet' } },
    }),
    'start-withdrawn': () => ({
      title: x('The move is withdrawn', 'Перенос отозван', 'Pārcelšana ir atsaukta'),
      crumb,
      lead: x('If a service had already been asked, it has the request and is told that it is withdrawn.', 'Если сервис уже получил запрос, ему сообщают, что запрос отозван.', 'Ja pakalpojums pieprasījumu jau bija saņēmis, tam paziņo, ka tas atsaukts.'),
      marks: [
        [x('Move', 'Перенос', 'Pārcelšana'), ring(x('Withdrawn', 'Отозван', 'Atsaukta'), 'over')],
        [x('Recorded at', 'Записано', 'Ierakstīts'), on(29, 'dec', 2026, '14:26')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Connections', 'Подключения', 'Savienojumi'), x('Stay as they were. A service that had already decided keeps its decision.', 'Остаются прежними. Сервис, который уже решил, сохраняет своё решение.', 'Paliek, kā bija. Pakalpojums, kas jau bija izlēmis, savu lēmumu patur.')],
            [x('Grants', 'Поручения', 'Pilnvarojumi'), x('Stay in force, except at a service that had accepted the move', 'Действуют, кроме как в сервисе, который уже принял перенос', 'Paliek spēkā, izņemot pakalpojumā, kas pārcelšanu jau bija pieņēmis')],
            [x('To move later', 'Чтобы перенести позже', 'Lai pārceltu vēlāk'), x('Start again from the plan. Every service is asked anew.', 'Начните с плана. Каждый сервис будет запрошен заново.', 'Sāciet no plāna. Katram pakalpojumam jautās no jauna.')],
          ],
        },
      ],
      acts: { back: { text: x('Open Atlas', 'Открыть Atlas', 'Atvērt Atlas'), kind: 'primary' } },
    }),
    'in-progress': () => ({
      title: x('Moving Atlas', 'Atlas переносится', 'Atlas tiek pārcelts'),
      crumb,
      lead: x(
        'The new issuer confirmed you and Laptop. Each service is being asked now, and each answers on its own.',
        'Новый эмитент подтвердил вас и «Ноутбук». Сейчас запрашивается каждый сервис, и каждый отвечает сам.',
        'Jaunais emitents apstiprināja jūs un «Klēpjdatoru». Tagad tiek jautāts katram pakalpojumam, un katrs atbild pats.',
      ),
      marks: ends,
      blocks: [
        seal(moved(1), {
          forum: forumDone(),
          hotel: { status: ring(x('Asked, deciding', 'Запрошено, решает', 'Jautāts, lemj'), 'open'), ring: 'asked', rows: [[x('Asked', 'Запрошено', 'Jautāts'), on(29, 'dec', 2026, '14:24')], [oldLink, x('Still in force', 'Пока действует', 'Joprojām spēkā')]] },
          shop: { status: ring(x('No answer yet', 'Ответа пока нет', 'Atbildes vēl nav'), 'open'), ring: 'off', rows: [[x('Asked', 'Запрошено', 'Jautāts'), on(29, 'dec', 2026, '14:24')], [oldLink, x('Still in force', 'Пока действует', 'Joprojām spēkā')]] },
        }),
        { kind: 'facts', rows: [[x('You can leave this page', 'Страницу можно закрыть', 'Lapu var aizvērt'), x('The move goes on, and what is finished is never asked twice', 'Перенос продолжается, а завершённое дважды не запрашивается', 'Pārcelšana turpinās, un pabeigtais netiek jautāts divreiz')], notCopied] },
      ],
      events: {
        partial: x('Two decide, one does not answer', 'Два решают, один не отвечает', 'Divi izlemj, viens neatbild'),
      },
    }),
    'two-of-three': () => ({
      title: x('2 of 3 connections moved', 'Перенесено 2 из 3 подключений', 'Pārcelti 2 no 3 savienojumiem'),
      crumb,
      lead: x(
        `${forum.name} and ${hotel.name} accepted the move and need nothing more. ${shop.name} does not answer, so its connection is shown as last known.`,
        `${forum.name} и ${hotel.name} приняли перенос, и от вас им больше ничего не нужно. ${shop.name} не отвечает, поэтому его подключение показано по последним данным.`,
        `${forum.name} un ${hotel.name} pārcelšanu pieņēma, un no jums tiem vairs nekas nav vajadzīgs. ${shop.name} neatbild, tāpēc tā savienojums parādīts pēc pēdējām ziņām.`,
      ),
      marks: ends,
      blocks: [
        seal(moved(2), {
          forum: forumDone(),
          hotel: hotelDone(),
          shop: { status: ring(x('Unavailable: no answer', 'Недоступен: нет ответа', 'Nav pieejams: nav atbildes'), 'open'), ring: 'off', rows: [[x('Last tried', 'Последняя попытка', 'Pēdējais mēģinājums'), { text: on(29, 'dec', 2026, '14:35'), part: true }], [oldLink, asKnown], [nameThere, id(shop.link)]] },
        }),
        {
          kind: 'facts',
          rows: [
            [x('Resuming', 'Возобновление', 'Atsākšana'), x(`Asks ${shop.name} only. The two that moved are not asked again.`, `Запрашивает только ${shop.name}. Два перенесённых повторно не запрашиваются.`, `Jautā tikai ${shop.name}. Abiem pārceltajiem atkārtoti netiek jautāts.`)],
            notCopied,
            [x(`The grant at ${shop.name}`, `Поручение в ${shop.name}`, `Pilnvarojums ${shop.name}`), x('You are asked to give it again once the shop accepts', 'Вас попросят выдать его снова, когда магазин примет перенос', 'Jums lūgs to piešķirt vēlreiz, kad veikals pārcelšanu pieņems')],
            [x('Until the shop answers', 'Пока магазин не ответит', 'Kamēr veikals neatbild'), x('It is not known whether the request reached it. Asking again never moves the connection twice.', 'Неизвестно, дошёл ли до него запрос. Повторный запрос не перенесёт подключение дважды.', 'Nav zināms, vai pieprasījums to sasniedza. Atkārtots pieprasījums savienojumu divreiz nepārcels.')],
          ],
        },
      ],
      acts: { resume: { text: x(`Ask ${shop.name} again`, `Запросить ${shop.name} снова`, `Jautāt ${shop.name} vēlreiz`), kind: 'primary' }, export: { text: x('Export the public history', 'Выгрузить публичную историю', 'Eksportēt publisko vēsturi'), kind: 'quiet' } },
    }),
    'site-declined': () => ({
      title: x(`${shop.name} declined the move`, `${shop.name} отклонил перенос`, `${shop.name} pārcelšanu noraidīja`),
      crumb,
      lead: x(
        'The shop does not accept the new issuer. Its old connection has ended and no new one was made; the other two moved.',
        'Магазин не принимает нового эмитента. Его прежнее подключение завершено, новое не создано; два других перенесены.',
        'Veikals jauno emitentu nepieņem. Tā iepriekšējais savienojums ir beidzies, un jauns nav izveidots; abi pārējie ir pārcelti.',
      ),
      marks: ends,
      blocks: [
        declinedSeal,
        {
          kind: 'facts',
          rows: [
            ...declinedRows,
            notCopied,
          ],
        },
      ],
      acts: { finish: { text: x('Finish with 2 of 3 moved', 'Завершить: 2 из 3', 'Pabeigt: 2 no 3'), kind: 'primary' }, connections: { text: x('Open connections', 'Открыть подключения', 'Atvērt savienojumus'), kind: 'quiet' } },
      events: { 'not-sent': t.noReply },
    }),
    'finish-not-sent': () => ({
      title: x('Is the move finished?', 'Завершён ли перенос?', 'Vai pārcelšana ir pabeigta?'),
      crumb,
      lead: x('Nothing at the services depends on it: each has already decided.', 'В сервисах от этого ничего не зависит: каждый уже решил.', 'Pakalpojumos no tā nekas nav atkarīgs: katrs jau ir izlēmis.'),
      top: unanswered(locale, w.pair, false),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x(`${forum.name}, ${hotel.name}`, `${forum.name}, ${hotel.name}`, `${forum.name}, ${hotel.name}`), ring(x('Moved', 'Перенесено', 'Pārcelts'), 'held')],
            [shop.name, ring(x('Declined', 'Отклонено', 'Noraidīts'), 'over')],
            [x('If it arrived', 'Если запрос дошёл', 'Ja pieprasījums pienāca'), x('The move is closed. It asks no service again.', 'Перенос закрыт. Сервисы больше не запрашиваются.', 'Pārcelšana ir slēgta. Pakalpojumiem vairs nejautā.')],
          ],
        },
      ],
      acts: { finish: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'primary' }, connections: { text: x('Open connections', 'Открыть подключения', 'Atvērt savienojumus'), kind: 'quiet' } },
    }),
    'completed-declined': () => ({
      title: x('The move is over: 2 of 3 moved', 'Перенос окончен: 2 из 3', 'Pārcelšana beigusies: 2 no 3'),
      crumb,
      lead: x(
        `Atlas is now issued by ${OWN}. ${shop.name} declined, and Atlas has no access there.`,
        `Теперь Atlas выдаёт ${OWN}. ${shop.name} отказал, и доступа там у Atlas нет.`,
        `Tagad Atlas izdod ${OWN}. ${shop.name} noraidīja, un tur Atlas piekļuves nav.`,
      ),
      marks: ends,
      blocks: [declinedSeal, { kind: 'facts', rows: [[x('Finished', 'Завершено', 'Pabeigts'), on(30, 'dec', 2026, '09:10')], [x(`Access under ${HOME}`, `Доступ у ${HOME}`, `Piekļuve pie ${HOME}`), ring(x('Ended at all three', 'Прекращён во всех трёх', 'Beigusies visos trijos'), 'over')], ...declinedRows.slice(1), ...open, server] }],
      acts: { connections: { text: x('Open connections', 'Открыть подключения', 'Atvērt savienojumus'), kind: 'primary' }, passport: { text: x('Open the passport', 'Открыть паспорт', 'Atvērt pasi'), kind: 'quiet' } },
    }),
    'history-export': () => ({
      title: x('The public history of Atlas', 'Публичная история Atlas', 'Atlas publiskā vēsture'),
      crumb,
      lead: x(
        'A signed file for the new issuer and for you. It holds what is public anyway and gives nobody any access.',
        'Подписанный файл для нового эмитента и для вас. В нём то, что и так публично, и доступа он никому не даёт.',
        'Parakstīts fails jaunajam emitentam un jums. Tajā ir tas, kas tāpat ir publisks, un piekļuvi tas nevienam nedod.',
      ),
      blocks: [
        {
          kind: 'pairs',
          sides: [
            {
              title: x('In the file', 'В файле', 'Failā'),
              rows: [
                [x('Versions', 'Версии', 'Versijas'), '2.0, 2.1'],
                [x('Publisher', 'Издатель', 'Izdevējs'), agent.publisher],
                [x('Registered', 'Зарегистрирован', 'Reģistrēts'), on(3, 'nov', 2026)],
              ],
            },
            {
              title: x('Left out', 'Не включено', 'Nav iekļauts'),
              rows: [
                [x('Your services', 'Ваши сервисы', 'Jūsu pakalpojumi'), { text: x('Connections and names there', 'Подключения и имена в них', 'Savienojumi un vārdi tajos'), withheld: true }],
                [x('Your decisions', 'Ваши решения', 'Jūsu lēmumi'), { text: x('Consents and receipts', 'Согласия и квитанции', 'Piekrišanas un kvītis'), withheld: true }],
              ],
            },
          ],
        },
        { kind: 'facts', rows: [[x('File', 'Файл', 'Fails'), { text: 'atlas-public-history.json', code: true, note: x(`signed by ${HOME}`, `подписан ${HOME}`, `parakstīja ${HOME}`) }]] },
      ],
      acts: { download: { text: x('Download the history', 'Скачать историю', 'Lejupielādēt vēsturi'), kind: 'primary' }, back: { text: x('Back to the move', 'К переносу', 'Atpakaļ pie pārcelšanas'), kind: 'quiet' } },
    }),
    completed: () => ({
      title: x('The move is complete', 'Перенос завершён', 'Pārcelšana ir pabeigta'),
      crumb,
      lead: x(
        `All three services decided, and Atlas is now issued by ${OWN}. Each old connection ended at the time shown, and you gave its grant again the same day.`,
        `Решили все три сервиса, и теперь Atlas выдаёт ${OWN}. Каждое прежнее подключение завершилось в указанное время, и в тот же день вы выдали поручение снова.`,
        `Izlēma visi trīs pakalpojumi, un tagad Atlas izdod ${OWN}. Katrs iepriekšējais savienojums beidzās norādītajā laikā, un tajā pašā dienā jūs pilnvarojumu piešķīrāt vēlreiz.`,
      ),
      marks: ends,
      blocks: [
        seal(moved(3), { forum: forumDone(), hotel: hotelDone(), shop: done(shop.link, on(30, 'dec', 2026, '09:07'), given.shop, on(30, 'dec', 2026)) }),
        {
          kind: 'facts',
          rows: [
            [x(`Access under ${HOME}`, `Доступ у ${HOME}`, `Piekļuve pie ${HOME}`), ring(x('Ended at all three', 'Прекращён во всех трёх', 'Beigusies visos trijos'), 'over')],
            [x('Local history', 'Местная история', 'Vietējā vēsture'), x('Kept by each service, under the same name there', 'Хранится у каждого сервиса под тем же именем', 'Glabājas pie katra pakalpojuma ar to pašu vārdu')],
            notCopied,
            ...open,
            server,
          ],
        },
      ],
      acts: { connections: { text: x('Open connections', 'Открыть подключения', 'Atvērt savienojumus'), kind: 'primary' }, passport: { text: x('Open the passport', 'Открыть паспорт', 'Atvērt pasi'), kind: 'quiet' } },
    }),
    resumed: () => ({
      title: x('Resumed where it stopped', 'Возобновлено с места остановки', 'Atsākts no vietas, kur apstājās'),
      crumb,
      lead: x(
        `You came back on ${on(30, 'dec', 2026, '09:05')}. Only ${shop.name} was asked: the two finished connections were not repeated.`,
        `Вы вернулись ${on(30, 'dec', 2026, '09:05')}. Запрошен только ${shop.name}: два завершённых подключения не повторялись.`,
        `Jūs atgriezāties ${on(30, 'dec', 2026, '09:05')}. Jautāts tikai ${shop.name}: abi pabeigtie savienojumi netika atkārtoti.`,
      ),
      marks: ends,
      blocks: [
        seal(moved(2), {
          forum: forumDone([[x('On resuming', 'При возобновлении', 'Atsākot'), notAsked]]),
          hotel: hotelDone([[x('On resuming', 'При возобновлении', 'Atsākot'), notAsked]]),
          shop: { status: ring(x('Asked, deciding', 'Запрошено, решает', 'Jautāts, lemj'), 'open'), ring: 'asked', rows: [[x('Asked', 'Запрошено', 'Jautāts'), { text: on(30, 'dec', 2026, '09:05'), part: true }], [oldLink, asKnown]] },
        }),
        {
          kind: 'facts',
          rows: [
            [x('Requests sent on resuming', 'Запросов при возобновлении', 'Pieprasījumi atsākot'), x('1, to the shop', '1, в магазин', '1, veikalam')],
            [x('Second migration', 'Второй перенос', 'Otra pārcelšana'), x('None: it is the same one', 'Нет: это тот же перенос', 'Nav: tā ir tā pati')],
          ],
        },
      ],
      events: { decided: x(`${shop.name} accepts the move`, `${shop.name} принимает перенос`, `${shop.name} pārcelšanu pieņem`), declined: x(`${shop.name} declines`, `${shop.name} отклоняет`, `${shop.name} noraida`) },
    }),
  };
  return states[state]?.();
};

const privacy: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const on = t.on;
  const title = x('Your data', 'Ваши данные', 'Jūsu dati');
  const lead = x(
    'Export what PactLatch holds about you, or close the profile.',
    'Выгрузите то, что PactLatch хранит о вас, или закройте профиль.',
    'Eksportējiet to, ko PactLatch glabā par jums, vai slēdziet profilu.',
  );
  const readyTill = on(30, 'dec', 2026, '14:52');
  const closed = on(30, 'dec', 2026, '12:00');
  // open: where the export that is being prepared leads, once one was asked for.
  // gone: a request withdrawn before its answer came, so it never got a number.
  const listed = (open?: string, gone = false): Block => ({
    kind: 'table',
    caption: open || gone ? x('2 requests', '2 запроса', '2 pieprasījumi') : x('1 earlier request', '1 прежний запрос', '1 agrāks pieprasījums'),
    head: [x('Request', 'Запрос', 'Pieprasījums'), x('Asked', 'Запрошено', 'Lūgts'), t.state],
    rows: [...(gone ? [{ cells: [{ text: x('Export', 'Выгрузка', 'Eksports'), note: x('no number: no answer came', 'без номера: ответа не было', 'bez numura: atbildes nebija') }, on(29, 'dec', 2026, '14:18'), { text: x('Withdrawn', 'Отозван', 'Atsaukts'), tone: 'over' as const, note: on(29, 'dec', 2026, '14:20') }] }] : []), ...(open ? [{ cells: [{ text: x('Export', 'Выгрузка', 'Eksports'), note: REQUESTS.now, href: open }, on(29, 'dec', 2026, '14:21'), ring(x('Being prepared', 'Готовится', 'Tiek gatavots'), 'open')] }] : []), { cells: [{ text: x('Export', 'Выгрузка', 'Eksports'), note: REQUESTS.old }, on(12, 'dec', 2026), { text: x('File deleted after 24 hours', 'Файл удалён через 24 часа', 'Fails dzēsts pēc 24 stundām'), tone: 'over', part: true }] }],
  });
  const requests = listed();
  const exportAct = x('Request an export', 'Запросить выгрузку', 'Pieprasīt eksportu');
  const closeAct = { text: x('Close the profile', 'Закрыть профиль', 'Slēgt profilu'), kind: 'ink' as const };
  const scope: Rows = [
    [x('In the export', 'В выгрузке', 'Eksportā'), x('Atlas and its installations, your 4 connections, consents, receipts and history', 'Atlas и его установки, 4 ваших подключения, согласия, квитанции и история', 'Atlas un tā instalācijas, jūsu 4 savienojumi, piekrišanas, kvītis un vēsture')],
    [x('Masked', 'Замаскировано', 'Maskēts'), x('Names and contacts of other people, and the services’ own internal identifiers', 'Имена и контакты других людей и внутренние идентификаторы сервисов', 'Citu cilvēku vārdi un kontakti, kā arī pakalpojumu iekšējie identifikatori')],
    [x('Never exported', 'Не выгружается никогда', 'Nekad netiek eksportēts'), { text: x('Private keys of installations, full presentations, tokens', 'Закрытые ключи установок, полные предъявления, токены', 'Instalāciju privātās atslēgas, pilnas uzrādīšanas, žetoni'), withheld: true }],
  ];
  const states: Record<string, () => AppSpec> = {
    requests: () => ({ title, lead, blocks: [requests], acts: { export: { text: exportAct, kind: 'primary' }, close: closeAct }, events: { 'not-sent': t.noReply } }),
    'export-not-sent': () => ({
      title: x('Is the export requested?', 'Запрошена ли выгрузка?', 'Vai eksports ir pieprasīts?'),
      lead: x('Sending it again never makes a second export. Your data stays as it is.', 'Повторная отправка не создаст второй выгрузки. Ваши данные остаются как есть.', 'Atkārtota nosūtīšana otru eksportu neizveido. Jūsu dati paliek, kā ir.'),
      top: unanswered(locale, w.pair, false),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('If it arrived', 'Если запрос дошёл', 'Ja pieprasījums pienāca'), x('The file is being prepared. Only you can download it.', 'Файл готовится. Скачать его сможете только вы.', 'Fails tiek gatavots. To varēsiet lejupielādēt tikai jūs.')],
          ],
        },
      ],
      acts: { export: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'primary' }, withdraw: { text: x('Withdraw the request', 'Отозвать запрос', 'Atsaukt pieprasījumu'), kind: 'quiet' } },
    }),
    'export-withdrawn': () => ({
      title: x('The export is withdrawn', 'Выгрузка отозвана', 'Eksports ir atsaukts'),
      lead: x('The withdrawal is recorded. If a file had been started, it is deleted.', 'Отзыв записан. Если файл начали готовить, он удалён.', 'Atsaukums ir ierakstīts. Ja failu bija sākts gatavot, tas ir dzēsts.'),
      marks: [
        [x('Request', 'Запрос', 'Pieprasījums'), ring(x('Withdrawn', 'Отозван', 'Atsaukts'), 'over')],
        [x('Recorded at', 'Записано', 'Ierakstīts'), on(29, 'dec', 2026, '14:20')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Your data', 'Ваши данные', 'Jūsu dati'), x('Stays as it is', 'Остаются как есть', 'Paliek, kā ir')],
            [x('A new export', 'Новая выгрузка', 'Jauns eksports'), x('Can be requested at any time', 'Её можно запросить в любое время', 'To var pieprasīt jebkurā laikā')],
          ],
        },
      ],
      acts: { back: { text: x('Back to your data', 'К вашим данным', 'Atpakaļ pie jūsu datiem'), kind: 'primary' } },
    }),
    'requests-withdrawn': () => ({ title, lead, blocks: [listed(undefined, true)], acts: { export: { text: exportAct, kind: 'primary' }, close: closeAct }, events: { 'not-sent': t.noReply } }),
    'requests-preparing': () => ({ title, lead, blocks: [listed(w.to('open'))], acts: { close: closeAct } }),
    export: () => ({
      title: x('The export is being prepared', 'Выгрузка готовится', 'Eksports tiek gatavots'),
      lead: x(
        'It covers what is yours and nothing of anybody else. You are told here and by email when the file is ready.',
        'В неё входит только ваше и ничего чужого. Когда файл будет готов, вам сообщат здесь и по почте.',
        'Tajā ir tikai jūsu dati un nekā sveša. Kad fails būs gatavs, jums paziņos šeit un pa e-pastu.',
      ),
      marks: [
        [x('Request', 'Запрос', 'Pieprasījums'), id(REQUESTS.now)],
        [t.state, ring(x('Being prepared', 'Готовится', 'Tiek gatavots'), 'open')],
        [x('Asked', 'Запрошено', 'Lūgts'), on(29, 'dec', 2026, '14:21')],
      ],
      blocks: [{ kind: 'facts', rows: [...scope, [x('Format', 'Формат', 'Formāts'), x('A ZIP file with JSON and a page to read', 'Файл ZIP с JSON и страницей для чтения', 'ZIP fails ar JSON un lasāmu lapu')]] }],
      acts: { back: { text: x('Back to your data', 'К вашим данным', 'Atpakaļ pie jūsu datiem'), kind: 'quiet' } },
      events: { ready: x('The file is ready', 'Файл готов', 'Fails ir gatavs') },
    }),
    'export-ready': () => ({
      title: x('The export is ready', 'Выгрузка готова', 'Eksports ir gatavs'),
      lead: x(
        `Download it until ${readyTill}. After that the file is deleted, and a new request makes a new one.`,
        `Скачайте её до ${readyTill}. После этого файл удаляется, а новый запрос создаёт новый.`,
        `Lejupielādējiet to līdz ${on(30, 'dec', 2026, '14:52', true)}. Pēc tam fails tiek dzēsts, un jauns pieprasījums izveido jaunu.`,
      ),
      marks: [
        [x('Request', 'Запрос', 'Pieprasījums'), id(REQUESTS.now)],
        [t.state, ring(x('Ready for 24 hours', 'Готово, 24 часа', 'Gatavs 24 stundas'), 'lit')],
        [x('Made', 'Создано', 'Izveidots'), on(29, 'dec', 2026, '14:52')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('File', 'Файл', 'Fails'), id(`pactlatch-export-${REQUESTS.now}.zip`)],
            ...scope,
            [x('Who can download', 'Кто может скачать', 'Kas var lejupielādēt'), x('Only you, signed in. Each download is recorded.', 'Только вы после входа. Каждое скачивание записывается.', 'Tikai jūs pēc pierakstīšanās. Katra lejupielāde tiek ierakstīta.')],
          ],
        },
      ],
      acts: { download: { text: x('Download the export', 'Скачать выгрузку', 'Lejupielādēt eksportu'), kind: 'primary' }, close: closeAct },
    }),
    'close-confirm': () => ({
      title,
      lead,
      blocks: [requests],
      dialog: {
        title: x('Close your profile for good?', 'Закрыть профиль навсегда?', 'Slēgt profilu uz visiem laikiem?'),
        text: x(
          'This cannot be undone. Copies already downloaded and operations already sent stay as they are.',
          'Это нельзя отменить. Скачанные копии и уже отправленные операции остаются как есть.',
          'To nevar atcelt. Lejupielādētās kopijas un jau nosūtītās operācijas paliek, kā ir.',
        ),
        ends: [
          [x('Atlas and its 2 installations', 'Atlas и 2 его установки', 'Atlas un tā 2 instalācijas'), x('Revoked for good', 'Отзываются навсегда', 'Tiek atsaukti uz visiem laikiem')],
          [x('4 connections, 5 grants', '4 подключения, 5 поручений', '4 savienojumi, 5 pilnvarojumi'), x('Stopped by PactLatch at once', 'PactLatch останавливает сразу', 'PactLatch aptur uzreiz')],
          [x('Profile, consents, public card', 'Профиль, согласия, карточка', 'Profils, piekrišanas, kartīte'), x('Deleted, your email last', 'Удаляются, почта последней', 'Tiek dzēsti, e-pasts pēdējais')],
          [x('8 receipts of operations', '8 квитанций операций', '8 operāciju kvītis'), x('Kept 5 years, masked', 'Хранятся 5 лет, маскированы', 'Glabājas 5 gadus, maskētas')],
          [x('Security entries', 'Записи безопасности', 'Drošības ieraksti'), x('Kept 1 year', 'Хранятся 1 год', 'Glabājas 1 gadu')],
          [x('The record of this deletion', 'Запись об этом удалении', 'Ieraksts par šo dzēšanu'), x('Kept 35 days', 'Хранится 35 дней', 'Glabājas 35 dienas')],
        ],
        field: { label: x(`Write “${PEOPLE.owner}” to confirm`, `Напишите «${PEOPLE.owner}» для подтверждения`, `Lai apstiprinātu, ierakstiet «${PEOPLE.owner}»`) },
      },
      acts: {
        confirm: { text: x('Close and delete my data', 'Закрыть и удалить данные', 'Slēgt un dzēst manus datus'), kind: 'ink' },
        export: { text: x('Export my data first', 'Сначала выгрузить данные', 'Vispirms eksportēt datus'), kind: 'quiet' },
        cancel: { text: x('Keep my profile', 'Оставить профиль', 'Paturēt profilu'), kind: 'quiet', focus: true },
      },
      events: { 'not-sent': x('No answer comes', 'Ответа не приходит', 'Atbilde nepienāk') },
    }),
    'not-sent': () => ({
      title: x('Closing the profile', 'Закрытие профиля', 'Profila slēgšana'),
      lead: x(
        'If the request arrived, your rights at PactLatch have ended and the deletion has begun. If not, the profile is still open.',
        'Если запрос дошёл, ваши права в PactLatch прекращены и удаление началось. Если нет, профиль ещё открыт.',
        'Ja pieprasījums pienāca, jūsu tiesības PactLatch ir beigušās un dzēšana sākusies. Ja nē, profils vēl ir atvērts.',
      ),
      top: unanswered(locale, w.pair),
      blocks: [{ kind: 'facts', rows: [[x('Taking it back', 'Отозвать закрытие', 'Atsaukt slēgšanu'), x('Not possible once the request has arrived', 'Нельзя, если запрос уже дошёл', 'Nevar, ja pieprasījums jau pienācis')]] }],
      acts: { confirm: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'ink' } },
    }),
    deletion: () => ({
      title: x('The profile is closed', 'Профиль закрыт', 'Profils ir slēgts'),
      surface: 'gate',
      lead: x(
        `Your rights at PactLatch ended on ${closed}. Nothing more is asked of you, and one more email will come.`,
        `Ваши права в PactLatch прекращены ${closed}. От вас больше ничего не требуется, придёт ещё одно письмо.`,
        `Jūsu tiesības PactLatch beidzās ${closed}. No jums vairs nekas netiek prasīts, atnāks vēl viena vēstule.`,
      ),
      marks: [
        [x('Rights', 'Права', 'Tiesības'), ring(x('Ended', 'Прекращены', 'Beigušās'), 'over')],
        [x('Deletion', 'Удаление', 'Dzēšana'), ring(x('4 of 5 categories done', 'Выполнено по 4 из 5 категорий', 'Pabeigta 4 no 5 kategorijām'), 'open')],
        [x('Kept', 'Хранится', 'Glabājas'), x('3 categories, each with a term', '3 категории, у каждой срок', '3 kategorijas, katrai termiņš')],
      ],
      blocks: [
        { kind: 'head', text: x('Deleted', 'Удалено', 'Dzēsts') },
        {
          kind: 'table',
          caption: x('5 categories that are deleted', '5 удаляемых категорий', '5 dzēšamās kategorijas'),
          head: [x('Category', 'Категория', 'Kategorija'), t.state, x('When', 'Когда', 'Kad')],
          rows: [
            { cells: [x('Profile and phone number', 'Профиль и номер телефона', 'Profils un tālruņa numurs'), ring(x('Deleted', 'Удалено', 'Dzēsts'), 'held'), closed] },
            { cells: [x('Atlas, its installations and their keys', 'Atlas, его установки и их ключи', 'Atlas, tā instalācijas un to atslēgas'), ring(x('Revoked and deleted', 'Отозвано и удалено', 'Atsaukts un dzēsts'), 'held'), closed] },
            { cells: [x('Public card and search index', 'Публичная карточка и поисковый индекс', 'Publiskā kartīte un meklēšanas indekss'), ring(x('Deleted', 'Удалено', 'Dzēsts'), 'held'), closed] },
            { cells: [x('Consents and grants', 'Согласия и поручения', 'Piekrišanas un pilnvarojumi'), ring(x('Ended and deleted', 'Прекращены и удалены', 'Izbeigti un dzēsti'), 'held'), closed] },
            { cells: [x('Email address, caches, queued notifications', 'Адрес почты, кеши, уведомления в очереди', 'E-pasta adrese, kešatmiņas, rindā esošie paziņojumi'), ring(x('Being deleted', 'Удаляются', 'Tiek dzēsti'), 'open'), x(`By ${on(31, 'dec', 2026, '12:00')}`, `До ${on(31, 'dec', 2026, '12:00')}`, `Līdz ${on(31, 'dec', 2026, '12:00', true)}`)] },
          ],
        },
        { kind: 'head', text: x('Kept for a stated term', 'Хранится на названный срок', 'Glabājas nosauktu termiņu') },
        {
          kind: 'table',
          caption: x('3 categories that are kept', '3 сохраняемые категории', '3 glabājamās kategorijas'),
          head: [x('Category', 'Категория', 'Kategorija'), x('Why it is kept', 'Зачем хранится', 'Kāpēc glabājas'), x('Until', 'До', 'Līdz'), x('Who can read it', 'Кто может читать', 'Kas var lasīt')],
          rows: [
            { cells: [x('8 receipts of operations, masked', '8 квитанций операций, маскированные', '8 operāciju kvītis, maskētas'), x('Accounting records of the operations', 'Учётные записи об операциях', 'Operāciju grāmatvedības ieraksti'), on(30, 'dec', 2031, undefined, true), x('An auditor, and you on request', 'Аудитор и вы по запросу', 'Auditors un jūs pēc pieprasījuma')] },
            { cells: [x('Security entries of the audit log', 'Записи безопасности в журнале аудита', 'Drošības ieraksti audita žurnālā'), x('To investigate misuse', 'Для расследования злоупотреблений', 'Ļaunprātīgas izmantošanas izmeklēšanai'), on(30, 'dec', 2027, undefined, true), x('An auditor', 'Аудитор', 'Auditors')] },
            { cells: [x('The record of this deletion', 'Запись об этом удалении', 'Ieraksts par šo dzēšanu'), x('So that a restored backup deletes the same data before anyone signs in', 'Чтобы восстановленная копия удалила те же данные до любого входа', 'Lai atjaunota kopija dzēstu tos pašus datus pirms jebkuras pierakstīšanās'), on(3, 'feb', 2027, undefined, true), x('Nobody: it is applied by the system', 'Никто: её применяет система', 'Neviens: to piemēro sistēma')] },
          ],
        },
        {
          kind: 'sites',
          label: x('End of access at each service', 'Прекращение доступа в каждом сервисе', 'Piekļuves beigas katrā pakalpojumā'),
          said: x('Confirmed at 1 of 3 sites', 'Подтверждено на 1 из 3 сайтов', 'Apstiprināts 1 no 3 vietnēm'),
          items: [
            { site: 'forum', name: SITES.forum.name, status: ring(x('Verified: access ended', 'Проверено: доступ прекращён', 'Pārbaudīts: piekļuve beigusies'), 'held'), ring: 'on', rows: [[x('Checked', 'Проверено', 'Pārbaudīts'), on(30, 'dec', 2026, '12:01')]] },
            { site: 'hotel', name: SITES.hotel.name, status: ring(x('Notice stored, not verified', 'Уведомление сохранено, не проверено', 'Paziņojums saglabāts, nav pārbaudīts'), 'open'), ring: 'asked', rows: [[x('Stored', 'Сохранено', 'Saglabāts'), closed]] },
            { site: 'shop', name: SITES.shop.name, status: ring(x('Offline: no answer yet', 'Не в сети: ответа пока нет', 'Bezsaistē: atbildes vēl nav'), 'open'), ring: 'off', rows: [[x('New grants', 'Новые выдачи', 'Jaunas piešķiršanas'), x('Stopped by PactLatch at 12:00 EET', 'Остановлены PactLatch в 12:00 EET', 'PactLatch apturēja 12:00 EET')]] },
          ],
        } as Block,
        {
          kind: 'facts',
          rows: [
            [SERVICES.air.name, x('Had a grant and no account. The grant ended at PactLatch at once; nothing is left to confirm.', 'Было поручение, учётной записи не было. Поручение сразу прекращено в PactLatch, подтверждать нечего.', 'Bija pilnvarojums, konta nebija. Pilnvarojums PactLatch beidzās uzreiz; nav ko apstiprināt.')],
            [x('What a service keeps', 'Что хранит сервис', 'Ko glabā pakalpojums'), x('Its own local record, under its own policy. PactLatch cannot delete it.', 'Собственную местную запись по своей политике. PactLatch не может её удалить.', 'Savu vietējo ierakstu pēc savas politikas. PactLatch to dzēst nevar.')],
            [x('You were told', 'Вам сообщено', 'Jums paziņots'), x(`By email, with this page. The last email comes when the services answer, or by ${on(31, 'dec', 2026, '12:00')}. Then your address is deleted.`, `По почте, со ссылкой на эту страницу. Последнее письмо придёт, когда ответят сервисы, или до ${on(31, 'dec', 2026, '12:00')}. Затем адрес удаляется.`, `Pa e-pastu, ar šo lapu. Pēdējā vēstule atnāks, kad pakalpojumi atbildēs, vai līdz ${on(31, 'dec', 2026, '12:00', true)}. Tad adrese tiek dzēsta.`)],
          ],
        },
        t.demo,
      ],
    }),
    empty: () => ({
      title,
      blocks: [
        {
          kind: 'empty',
          title: x('No request yet', 'Запросов пока нет', 'Pieprasījumu vēl nav'),
          text: x(
            'From here you export what PactLatch holds about you, or close the profile and have your data deleted. Each request appears on this page with its state.',
            'Отсюда вы выгружаете то, что PactLatch хранит о вас, либо закрываете профиль с удалением данных. Каждый запрос появляется на этой странице со своим состоянием.',
            'No šejienes eksportējat to, ko PactLatch glabā par jums, vai slēdzat profilu un dzēšat datus. Katrs pieprasījums parādās šajā lapā ar savu stāvokli.',
          ),
        },
      ],
      acts: { export: { text: exportAct, kind: 'primary' }, close: closeAct },
    }),
  };
  return states[state]?.();
};

const sync: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const on = t.on;
  const frame = orgFrame(PEOPLE.admin);
  const title = x('Company directory', 'Каталог компании', 'Uzņēmuma katalogs');
  const lastSync = on(29, 'dec', 2026, '13:23');
  const backSetup = { text: x('Back to the directory', 'К каталогу', 'Atpakaļ pie kataloga'), kind: 'quiet' as const };
  const noReply = x('No answer comes', 'Ответа не приходит', 'Atbilde nepienāk');
  const authority: Block = {
    kind: 'facts',
    rows: [
      [x('Decided in the directory', 'Решается в каталоге', 'Nosaka katalogs'), x('Who is a member, which groups they are in, and deactivation', 'Кто участник, в каких он группах и деактивация', 'Kas ir dalībnieks, kurās grupās viņš ir, un deaktivizēšana')],
      [x('To deactivate a member', 'Чтобы деактивировать участника', 'Lai deaktivizētu dalībnieku'), x('Do it in the directory. Access here stops as soon as the directory reports it.', 'Сделайте это в каталоге. Доступ здесь прекратится, как только каталог сообщит об этом.', 'Dariet to katalogā. Piekļuve šeit beidzas, tiklīdz katalogs to paziņo.')],
      [x('Decided here', 'Решается здесь', 'Nosaka šeit'), x('Which role a group carries, and the local account of the owner', 'Какую роль несёт группа и локальная учётная запись владельца', 'Kādu lomu nes grupa, un īpašnieka vietējais konts')],
      [x('When the directory is silent', 'Когда каталог молчит', 'Kad katalogs klusē'), x('The owner signs in with the local account. Past 24 hours, sensitive rights that rest on the directory are suspended.', 'Владелец входит по локальной учётной записи. После 24 часов чувствительные права, основанные на каталоге, приостанавливаются.', 'Īpašnieks pierakstās ar vietējo kontu. Pēc 24 stundām sensitīvās tiesības, kas balstās uz katalogu, tiek apturētas.')],
    ],
  };
  // filled: the connection that works; blank at the first set-up.
  // again: the same settings after no answer came.
  const connection = (filled: boolean, again = false): Block => ({
  kind: 'form',
  action: w.to('save'),
  submit: again ? x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz') : x('Save and run the import', 'Сохранить и запустить импорт', 'Saglabāt un palaist importu'),
  cancel: filled ? undefined : w.link('back', x('Do not connect', 'Не подключать', 'Nepievienot'), 'quiet'),
  note: x('An import is idempotent: running it again creates nothing twice. A full reconciliation runs every night at 03:00 EET.', 'Импорт идемпотентен: повторный запуск ничего не создаёт дважды. Полная сверка выполняется каждую ночь в 03:00 EET.', 'Imports ir idempotents: atkārtota palaišana neko neizveido divreiz. Pilna salīdzināšana notiek katru nakti 03:00 EET.'),
  fields: [
    { name: 'protocol', label: x('Sign-in protocol', 'Протокол входа', 'Pierakstīšanās protokols'), value: 'oidc', options: [['oidc', 'OIDC'], ['saml', x('SAML, same provider', 'SAML, тот же поставщик', 'SAML, tas pats nodrošinātājs')]] },
    { name: 'issuer', label: x('Identity provider', 'Поставщик идентификации', 'Identitātes nodrošinātājs'), value: filled ? `https://${OWN}` : undefined, code: true, required: true },
    { name: 'client', label: x('Client ID', 'Идентификатор клиента', 'Klienta ID'), value: filled ? 'pactlatch-fernhill' : undefined, code: true, required: true },
    { name: 'secret', label: x('Client secret, by reference', 'Секрет клиента, ссылкой', 'Klienta noslēpums, ar atsauci'), value: filled ? 'secret://vault/fernhill/idp-client' : undefined, code: true, required: true, hint: x('A reference to your secret store. The value itself is never shown or stored here.', 'Ссылка на ваше хранилище секретов. Само значение здесь не показывается и не хранится.', 'Atsauce uz jūsu noslēpumu glabātuvi. Pati vērtība šeit netiek rādīta un netiek glabāta.') },
    { name: 'scim', label: x('SCIM 2.0 address of the directory', 'Адрес SCIM 2.0 каталога', 'Kataloga SCIM 2.0 adrese'), value: filled ? `https://${OWN}/scim/v2` : undefined, code: true, required: true, hint: x('Users and Groups, read in pages, with PATCH and deactivation.', 'Users и Groups, постраничное чтение, PATCH и деактивация.', 'Users un Groups, lasīšana pa lapām, PATCH un deaktivizēšana.') },
    { name: 'token', label: x('SCIM token, by reference', 'Токен SCIM, ссылкой', 'SCIM žetons, ar atsauci'), value: filled ? 'secret://vault/fernhill/scim-token' : undefined, code: true, required: true },
  ],
});
  const groupRows = (night: Row): Row[] => [
    night,
    { cells: [id(GROUPS.contractors), '5', ring(x('Not mapped', 'Не сопоставлена', 'Nav kartēta'), 'alert'), t.nothing] },
    { cells: [id('pl-admins'), '2', x('Administrator', 'Администратор', 'Administrators'), ring(t.inEffect, 'held')] },
    { cells: [id('pl-developers'), '4', x('Developer', 'Разработчик', 'Izstrādātājs'), ring(t.inEffect, 'held')] },
    { cells: [id('pl-operators'), '1', x('Operator', 'Оператор', 'Operators'), ring(t.inEffect, 'held')] },
    { cells: [id('pl-auditors'), '1', x('Auditor', 'Аудитор', 'Auditors'), ring(t.inEffect, 'held')] },
    { cells: [id(GROUPS.forum), '1', x('Curator of Courier', 'Куратор Courier', 'Courier kurators'), ring(t.inEffect, 'held')] },
  ];
  const states: Record<string, () => AppSpec> = {
    setup: () => ({
      title,
      frame,
      lead: x(
        `People and their groups come from ${OWN}: sign-in by OIDC, accounts and groups by SCIM 2.0. Secrets are named by reference and never typed here.`,
        `Люди и их группы приходят из ${OWN}: вход по OIDC, учётные записи и группы по SCIM 2.0. Секреты указываются ссылкой и здесь не вводятся.`,
        `Cilvēki un viņu grupas nāk no ${OWN}: pierakstīšanās ar OIDC, konti un grupas ar SCIM 2.0. Noslēpumus norāda ar atsauci un šeit neievada.`,
      ),
      marks: [
        [x('Sign-in', 'Вход', 'Pierakstīšanās'), ring(x('OIDC, connected', 'OIDC, подключён', 'OIDC, savienots'), 'lit')],
        [x('Provisioning', 'Синхронизация учётных записей', 'Kontu sinhronizācija'), ring(x('SCIM 2.0, 2 errors', 'SCIM 2.0, 2 ошибки', 'SCIM 2.0, 2 kļūdas'), 'alert')],
        [x('Last synchronization', 'Последняя синхронизация', 'Pēdējā sinhronizācija'), { text: lastSync, note: x('47 min ago', '47 мин назад', 'pirms 47 min'), part: true }],
      ],
      blocks: [
        authority,
        connection(true),
      ],
      acts: { errors: { text: x('Import: 2 errors', 'Импорт: 2 ошибки', 'Imports: 2 kļūdas'), kind: 'quiet' }, groups: { text: x('Groups: 2 unmapped', 'Группы: 2 без роли', 'Grupas: 2 bez lomas'), kind: 'quiet' }, members: { text: x('Members from the directory', 'Участники из каталога', 'Dalībnieki no kataloga'), kind: 'quiet' } },
      events: {
        deactivated: x('The directory deactivates a user', 'Каталог деактивирует пользователя', 'Katalogs deaktivizē lietotāju'),
        stale: x('One day without synchronization', 'Сутки без синхронизации', 'Diennakts bez sinhronizācijas'),
        'not-sent': noReply,
      },
    }),
    'not-sent': () => ({
      title: x('Settings of the directory', 'Настройки каталога', 'Kataloga iestatījumi'),
      frame,
      lead: x('If they arrived, they are saved and the import runs already.', 'Если настройки дошли, они сохранены и импорт уже идёт.', 'Ja iestatījumi pienāca, tie ir saglabāti un imports jau notiek.'),
      top: unanswered(locale, w.pair),
      blocks: [connection(true, true)],
    }),
    'import-errors': () => ({
      title: x('The import finished with 2 errors', 'Импорт завершён с 2 ошибками', 'Imports pabeigts ar 2 kļūdām'),
      frame,
      lead: x(
        `41 of 43 records came in on ${lastSync}. The two that failed gave nobody an account or a right; fix each in the directory and it comes with the next run.`,
        `${lastSync} получена 41 запись из 43. Две неудачные никому не дали ни учётной записи, ни права; исправьте каждую в каталоге, и она придёт при следующем запуске.`,
        `${lastSync} saņemts 41 ieraksts no 43. Abi neizdevušies nevienam nedeva ne kontu, ne tiesības; izlabojiet katru katalogā, un tas atnāks nākamajā palaišanā.`,
      ),
      marks: [
        [x('Imported', 'Импортировано', 'Importēts'), ring('41', 'held')],
        [x('Failed', 'С ошибкой', 'Ar kļūdu'), ring('2', 'alert')],
        [x('Granted by a failed record', 'Выдано по ошибочной записи', 'Piešķirts pēc kļūdaina ieraksta'), t.nothing],
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('2 records that failed', '2 записи с ошибкой', '2 neizdevušies ieraksti'),
          head: [x('Record', 'Запись', 'Ieraksts'), t.reason, x('Fix in the directory', 'Что исправить в каталоге', 'Ko labot katalogā')],
          rows: [
            { cells: [{ text: 'User 3f2a91', code: true, note: x('a user', 'пользователь', 'lietotājs') }, x('The record has no userName', 'В записи нет userName', 'Ierakstā nav userName'), x('Give the account a sign-in name', 'Задайте учётной записи имя для входа', 'Piešķiriet kontam pierakstīšanās vārdu')] },
            { cells: [{ text: GROUPS.failed, code: true, note: x('a group', 'группа', 'grupa') }, x('It names a member that is not in the import', 'В ней указан участник, которого нет в импорте', 'Tajā nosaukts dalībnieks, kura importā nav'), x('Remove the member or let the user be provisioned', 'Уберите участника или включите пользователя в синхронизацию', 'Noņemiet dalībnieku vai iekļaujiet lietotāju sinhronizācijā')] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('The 41 that came in', '41 полученная запись', '41 saņemtais ieraksts'), x('In force. Nothing waits for the two that failed.', 'Действуют. Две неудачные ничего не задерживают.', 'Ir spēkā. Abi neizdevušies neko neaizkavē.')],
            [x('The source itself', 'Сам источник', 'Pats avots'), ring(x('Answered every page', 'Ответил на каждую страницу', 'Atbildēja uz katru lapu'), 'held')],
            [x('Next full reconciliation', 'Следующая полная сверка', 'Nākamā pilnā salīdzināšana'), on(30, 'dec', 2026, '03:00')],
          ],
        },
        t.demo,
      ],
      acts: { groups: { text: x('Group mapping', 'Соответствие групп', 'Grupu kartēšana'), kind: 'quiet' }, back: backSetup },
    }),
    'unmapped-groups': () => ({
      title: x('2 groups carry no role', '2 группы не дают роли', '2 grupas nedod lomu'),
      frame,
      lead: x(
        'The directory sent these groups, and nobody mapped them to a role here. Their members got nothing from them, and get nothing until you map the group.',
        'Каталог прислал эти группы, но здесь им не сопоставили роль. Их участники ничего от них не получили и не получат, пока вы не сопоставите группу.',
        'Katalogs atsūtīja šīs grupas, bet šeit tām nav piesaistīta loma. To dalībnieki no tām neko nav saņēmuši un nesaņems, līdz grupu kartēsiet.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('Groups of the directory and the role each carries', 'Группы каталога и роль каждой', 'Kataloga grupas un katras loma'),
          head: [x('Group', 'Группа', 'Grupa'), x('Members', 'Участники', 'Dalībnieki'), x('Role here', 'Роль здесь', 'Loma šeit'), x('Granted', 'Выдано', 'Piešķirts')],
          num: [1],
          rows: groupRows({ cells: [id(GROUPS.night), '3', ring(x('Not mapped', 'Не сопоставлена', 'Nav kartēta'), 'alert'), t.nothing] }),
        },
        {
          kind: 'form',
          action: w.to('map'),
          submit: x('Map the group to this role', 'Сопоставить группу с ролью', 'Kartēt grupu uz šo lomu'),
          cancel: { ...backSetup, href: w.to('back') },
          note: x('A mapping to a role with sensitive rights is approved by a second person before it takes effect.', 'Сопоставление с ролью, дающей чувствительные права, до вступления в силу утверждает второй человек.', 'Kartēšanu uz lomu ar sensitīvām tiesībām pirms stāšanās spēkā apstiprina otrs cilvēks.'),
          fields: [
            { name: 'group', label: x('Group', 'Группа', 'Grupa'), value: GROUPS.night, readonly: true, code: true, hint: x('Set by the directory.', 'Задаётся каталогом.', 'Nosaka katalogs.') },
            { name: 'role', label: x('Role here', 'Роль здесь', 'Loma šeit'), value: 'operator', options: [['operator', x('Operator', 'Оператор', 'Operators')], ['auditor', x('Auditor', 'Аудитор', 'Auditors')], ['none', x('No role: leave it unmapped', 'Без роли: не сопоставлять', 'Bez lomas: atstāt nekartētu')]] },
          ],
        },
      ],
      acts: { roles: { text: x('Open the roles', 'Открыть роли', 'Atvērt lomas'), kind: 'quiet' } },
      events: { 'not-sent': noReply },
    }),
    'map-not-sent': () => ({
      title: x('Is the group mapped?', 'Сопоставлена ли группа?', 'Vai grupa ir kartēta?'),
      frame,
      lead: x('Its members get nothing in either case, until a second person approves the mapping.', 'Участники в любом случае ничего не получают, пока сопоставление не утвердит второй человек.', 'Dalībnieki jebkurā gadījumā neko nesaņem, līdz kartēšanu apstiprina otrs cilvēks.'),
      top: unanswered(locale, w.pair),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Group', 'Группа', 'Grupa'), id(GROUPS.night)],
            [x('Role here', 'Роль здесь', 'Loma šeit'), x('Operator', 'Оператор', 'Operators')],
            [x('If it arrived', 'Если запрос дошёл', 'Ja pieprasījums pienāca'), x(`${PEOPLE.curator} is asked to approve it`, `${PEOPLE.curator} получила запрос на утверждение`, `${PEOPLE.curator} ir lūgta to apstiprināt`)],
          ],
        },
      ],
      acts: { map: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'primary' }, withdraw: { text: x('Withdraw the mapping', 'Отозвать сопоставление', 'Atsaukt kartēšanu'), kind: 'quiet' } },
    }),
    'map-withdrawn': () => ({
      title: x('The mapping is withdrawn', 'Сопоставление отозвано', 'Kartēšana ir atsaukta'),
      frame,
      lead: x(`${GROUPS.night} carries no role. If the mapping had arrived, ${PEOPLE.curator} has the request and is told that it is withdrawn.`, `${GROUPS.night} не даёт роли. Если сопоставление дошло, запрос есть у ${PEOPLE.curator}, и ей сообщают, что он отозван.`, `${GROUPS.night} lomu nedod. Ja kartēšana pienāca, pieprasījums ir pie ${PEOPLE.curator}, un viņai paziņo, ka tas atsaukts.`),
      marks: [
        [x('Mapping', 'Сопоставление', 'Kartēšana'), ring(x('Withdrawn', 'Отозвано', 'Atsaukta'), 'over')],
        [x('Recorded at', 'Записано', 'Ierakstīts'), on(29, 'dec', 2026, '14:20')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Members of the group', 'Участники группы', 'Grupas dalībnieki'), x('3, with nothing from it', '3, ничего от неё не получают', '3, no tās neko nesaņem')],
          ],
        },
      ],
      acts: { back: { text: x('Open the groups', 'Открыть группы', 'Atvērt grupas'), kind: 'primary' } },
    }),
    mapped: () => ({
      title: x('The mapping waits for approval', 'Сопоставление ждёт утверждения', 'Kartēšana gaida apstiprinājumu'),
      frame,
      lead: x(
        `${GROUPS.night} gets the role Operator when ${PEOPLE.curator} approves it. Until then its members get nothing.`,
        `${GROUPS.night} получит роль «Оператор», когда это утвердит ${PEOPLE.curator}. До этого участники ничего не получают.`,
        `${GROUPS.night} saņems lomu «Operators», kad to apstiprinās ${PEOPLE.curator}. Līdz tam dalībnieki neko nesaņem.`,
      ),
      marks: [
        [x('Mapped by', 'Кто сопоставил', 'Kas kartēja'), { text: PEOPLE.admin, note: x('you', 'вы', 'jūs') }],
        [x('Approval', 'Утверждение', 'Apstiprinājums'), ring(x(`Waits for ${PEOPLE.curator}`, `Ждёт: ${PEOPLE.curator}`, `Gaida: ${PEOPLE.curator}`), 'open')],
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('Groups of the directory and the role each carries', 'Группы каталога и роль каждой', 'Kataloga grupas un katras loma'),
          head: [x('Group', 'Группа', 'Grupa'), x('Members', 'Участники', 'Dalībnieki'), x('Role here', 'Роль здесь', 'Loma šeit'), x('Granted', 'Выдано', 'Piešķirts')],
          num: [1],
          rows: groupRows({ cells: [id(GROUPS.night), '3', ring(x('Operator, not approved yet', 'Оператор, ещё не утверждено', 'Operators, vēl nav apstiprināts'), 'open'), t.nothing] }),
        },
      ],
      acts: { roles: { text: x('Open the roles', 'Открыть роли', 'Atvērt lomas'), kind: 'quiet' }, back: backSetup },
    }),
    connect: () => ({
      title: x('Connect a directory', 'Подключить каталог', 'Pievienot katalogu'),
      frame,
      lead: x(
        'People and groups will come from your identity provider. Secrets are named by reference and never typed here.',
        'Люди и группы будут приходить от вашего поставщика идентификации. Секреты указываются ссылкой и здесь не вводятся.',
        'Cilvēki un grupas nāks no jūsu identitātes nodrošinātāja. Noslēpumus norāda ar atsauci un šeit neievada.',
      ),
      blocks: [connection(false)],
      events: { 'not-sent': noReply },
    }),
    synced: () => ({
      title: x('The directory answered', 'Каталог ответил', 'Katalogs atbildēja'),
      frame,
      lead: x(
        'The full reconciliation succeeded, so the rights that rest on the directory are in force again.',
        'Полная сверка прошла успешно, поэтому права, основанные на каталоге, снова действуют.',
        'Pilnā salīdzināšana izdevās, tāpēc tiesības, kas balstās uz katalogu, atkal ir spēkā.',
      ),
      blocks: [
        {
          kind: 'compare',
          caption: x('Before and after the synchronization', 'До и после синхронизации', 'Pirms un pēc sinhronizācijas'),
          cols: [x('While it was silent', 'Пока он молчал', 'Kamēr tas klusēja'), x('Now', 'Сейчас', 'Tagad')],
          same: x('Unchanged', 'Без изменений', 'Nemainās'),
          rows: [
            { term: x('Approvals by a directory role', 'Утверждения по роли из каталога', 'Apstiprinājumi ar kataloga lomu'), a: x('Refused', 'Отклонялись', 'Tika noraidīti'), b: ring(t.inEffect, 'held'), changed: true },
            { term: x('New sensitive assignments to agents', 'Новые чувствительные поручения агентам', 'Jauni sensitīvi uzdevumi aģentiem'), a: x('Blocked', 'Были заблокированы', 'Bija bloķēti'), b: ring(x('Possible', 'Возможны', 'Iespējami'), 'held'), changed: true },
            { term: x('Last synchronization', 'Последняя синхронизация', 'Pēdējā sinhronizācija'), a: lastSync, b: on(30, 'dec', 2026, '14:12'), changed: true },
            { term: x('Decisions refused meanwhile', 'Отклонённые за это время решения', 'Pa to laiku noraidītie lēmumi'), both: x('Still refused: decide again', 'Остаются отклонёнными: примите заново', 'Paliek noraidīti: pieņemiet no jauna') },
          ],
        },
      ],
      acts: { members: { text: x('Members from the directory', 'Участники из каталога', 'Dalībnieki no kataloga'), kind: 'quiet' }, back: backSetup },
    }),
    deactivated: () => ({
      title: x(`${LEAVER} was deactivated`, `${LEAVER} деактивирован`, `${LEAVER} ir deaktivizēts`),
      frame,
      lead: x(
        `The directory set his account inactive on ${lastSync}. This page shows what stopped with it and what goes on without him.`,
        `Каталог сделал его учётную запись неактивной ${lastSync}. На этой странице — что вместе с ней остановилось и что продолжается без него.`,
        `Katalogs viņa kontu padarīja neaktīvu ${lastSync}. Šajā lapā redzams, kas līdz ar to apstājās un kas turpinās bez viņa.`,
      ),
      marks: [
        [x('Source of authority', 'Источник полномочий', 'Pilnvaru avots'), x('The directory, by SCIM', 'Каталог, по SCIM', 'Katalogs, ar SCIM')],
        [x('Applied here', 'Применено здесь', 'Piemērots šeit'), ring(lastSync, 'held')],
        [x('Deleted', 'Удалено', 'Dzēsts'), t.nothing],
      ],
      blocks: [
        {
          kind: 'parts',
          items: [
            { title: t.suspended, status: ring(x('Since 13:23 EET', 'С 13:23 EET', 'Kopš 13:23 EET'), 'alert'), rows: [[x('His sign-in and sessions', 'Его вход и сеансы', 'Viņa pierakstīšanās un sesijas'), x('Refused, all ended', 'Отклоняется, все завершены', 'Tiek noraidīta, visas beigtas')], [x('His role', 'Его роль', 'Viņa loma'), x('Developer in Test: not in force', 'Разработчик в тестовой среде: не действует', 'Izstrādātājs testa vidē: nav spēkā')], [x('What he delegated to Courier', 'Что он делегировал Courier', 'Ko viņš deleģēja Courier'), x('Drafts and booking: closed. Courier waits for a new curator.', 'Черновики и бронирование: закрыто. Courier ждёт нового куратора.', 'Melnraksti un rezervēšana: slēgts. Courier gaida jaunu kuratoru.')]] },
            { title: t.keeps, status: ring(x('Unchanged', 'Без изменений', 'Bez izmaiņām'), 'held'), rows: [[x('Services he connected', 'Подключённые им сервисы', 'Viņa pievienotie pakalpojumi'), `${SERVICES.stores.name}, ${SERVICES.air.name}`], [x('Courier under its service role', 'Courier по служебной роли', 'Courier ar dienesta lomu'), x(`Reads at ${SITES.forum.name} as before`, `Читает на ${SITES.forum.name}, как раньше`, `Lasa ${SITES.forum.name} kā iepriekš`)], [x('His decisions', 'Его решения', 'Viņa lēmumi'), x('In the history, under his name', 'В истории под его именем', 'Vēsturē ar viņa vārdu')]] },
          ],
        },
        { kind: 'facts', rows: [[x('To bring him back', 'Чтобы вернуть его', 'Lai viņu atgrieztu'), x('Activate the account in the directory. Nothing here can do it.', 'Активируйте учётную запись в каталоге. Здесь этого сделать нельзя.', 'Aktivizējiet kontu katalogā. Šeit to izdarīt nevar.')], [x('What does not return with him', 'Что с ним не вернётся', 'Kas ar viņu neatgriezīsies'), x('The closed delegation: it needs a new decision', 'Закрытое делегирование: нужно новое решение', 'Slēgtais deleģējums: tam vajadzīgs jauns lēmums')]] },
      ],
      acts: { agents: { text: x('Agents without a curator', 'Агенты без куратора', 'Aģenti bez kuratora'), kind: 'primary' }, member: { text: x('Open the member', 'Открыть участника', 'Atvērt dalībnieku'), kind: 'quiet' }, back: backSetup },
    }),
    'catalog-stale': () => ({
      title: x('The directory is out of date', 'Каталог устарел', 'Katalogs ir novecojis'),
      frame,
      lead: x(
        `The last synchronization that succeeded was on ${lastSync}. The limit is 24 hours, so sensitive rights that rest on the directory are suspended until one full reconciliation succeeds.`,
        `Последняя успешная синхронизация была ${lastSync}. Предел — 24 часа, поэтому чувствительные права, основанные на каталоге, приостановлены до одной успешной полной сверки.`,
        `Pēdējā veiksmīgā sinhronizācija bija ${lastSync}. Robeža ir 24 stundas, tāpēc sensitīvās tiesības, kas balstās uz katalogu, ir apturētas līdz vienai veiksmīgai pilnai salīdzināšanai.`,
      ),
      marks: [
        [x('Last synchronization', 'Последняя синхронизация', 'Pēdējā sinhronizācija'), lastSync],
        [x('Age', 'Давность', 'Vecums'), ring(x('24 h 42 min', '24 ч 42 мин', '24 h 42 min'), 'alert')],
        [x('Limit', 'Предел', 'Robeža'), x('24 hours', '24 часа', '24 stundas')],
      ],
      blocks: [
        {
          kind: 'parts',
          items: [
            { title: t.suspended, status: ring(x('Until a full reconciliation', 'До полной сверки', 'Līdz pilnai salīdzināšanai'), 'alert'), rows: [[x('Approvals by a directory role', 'Утверждения по роли из каталога', 'Apstiprinājumi ar kataloga lomu'), x('Refused: the role has no current basis', 'Отклоняются: у роли нет актуального основания', 'Tiek noraidīti: lomai nav aktuāla pamata')], [x('New sensitive assignments to agents', 'Новые чувствительные поручения агентам', 'Jauni sensitīvi uzdevumi aģentiem'), x('Blocked', 'Заблокированы', 'Bloķēti')], [x('A decision made on the old copy', 'Решение по старой копии', 'Lēmums pēc vecās kopijas'), x('Refused, and shown again on the new one', 'Отклоняется и показывается заново по новой', 'Tiek noraidīts un rādīts no jauna pēc jaunās')]] },
            { title: t.keeps, status: ring(x('Unchanged', 'Без изменений', 'Bez izmaiņām'), 'held'), rows: [[x('Revoking and pausing access', 'Отзыв и приостановка доступа', 'Piekļuves atsaukšana un apturēšana'), x('Always available', 'Доступны всегда', 'Vienmēr pieejamas')], [x('Reading, and what is not sensitive', 'Чтение и всё нечувствительное', 'Lasīšana un viss, kas nav sensitīvs'), x('As before', 'Как раньше', 'Kā iepriekš')], [x('The local account of the owner', 'Локальная учётная запись владельца', 'Īpašnieka vietējais konts'), x('Signs in without the directory', 'Входит без каталога', 'Pierakstās bez kataloga')]] },
            { title: x('Why', 'Почему', 'Kāpēc'), status: ring(x('The directory does not answer', 'Каталог не отвечает', 'Katalogs neatbild'), 'open'), rows: [[x('Last attempt', 'Последняя попытка', 'Pēdējais mēģinājums'), on(30, 'dec', 2026, '14:05')], [x('Check needed', 'Нужная проверка', 'Vajadzīgā pārbaude'), x('One full reconciliation that succeeds', 'Одна успешная полная сверка', 'Viena veiksmīga pilnā salīdzināšana')]] },
          ],
        },
      ],
      acts: { sync: { text: x('Try the synchronization now', 'Синхронизировать сейчас', 'Mēģināt sinhronizēt tagad'), kind: 'primary' }, members: { text: x('Members from the directory', 'Участники из каталога', 'Dalībnieki no kataloga'), kind: 'quiet' } },
      events: { 'not-sent': noReply },
    }),
    'sync-not-sent': () => ({
      title: x('Is the synchronization running?', 'Идёт ли синхронизация?', 'Vai sinhronizācija notiek?'),
      frame,
      lead: x('Until it succeeds, sensitive rights that rest on the directory stay suspended.', 'Пока она не удалась, чувствительные права, основанные на каталоге, приостановлены.', 'Kamēr tā nav izdevusies, sensitīvās tiesības, kas balstās uz katalogu, ir apturētas.'),
      top: unanswered(locale, w.pair, false),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Last synchronization', 'Последняя синхронизация', 'Pēdējā sinhronizācija'), lastSync],
            [x('If it arrived', 'Если запрос дошёл', 'Ja pieprasījums pienāca'), x('One reconciliation is running. Sending again starts no second one.', 'Идёт одна сверка. Повторная отправка второй не начнёт.', 'Notiek viena salīdzināšana. Atkārtota nosūtīšana otru nesāk.')],
          ],
        },
      ],
      acts: { sync: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'primary' }, members: { text: x('Members from the directory', 'Участники из каталога', 'Dalībnieki no kataloga'), kind: 'quiet' } },
    }),
    empty: () => ({
      title,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('No directory is connected', 'Каталог не подключён', 'Katalogs nav pievienots'),
          text: x(
            'Members are invited here by hand. A connected directory makes your company’s own list the source of who is a member and which groups they are in; which role a group carries is still decided here.',
            'Участников сейчас приглашают вручную. Подключённый каталог делает список вашей компании источником того, кто участник и в каких он группах; какую роль несёт группа, по-прежнему решается здесь.',
            'Dalībniekus pašlaik uzaicina ar roku. Pievienots katalogs padara jūsu uzņēmuma sarakstu par avotu tam, kas ir dalībnieks un kurās grupās viņš ir; kādu lomu nes grupa, joprojām nosaka šeit.',
          ),
        },
      ],
      acts: { connect: { text: x('Connect a directory', 'Подключить каталог', 'Pievienot katalogu'), kind: 'primary' }, members: { text: x('Members', 'Участники', 'Dalībnieki'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

export const d15: Record<string, Entry> = {
  'D15-ORG-AGENTS': { build: orgAgents, frame: 'console', nav: 'orgAgents', base: 'list', noun: ['the service agents', 'служебные агенты', 'dienesta aģenti'], part: ['The basis of each agent’s authority', 'основание полномочий каждого агента', 'katra aģenta pilnvaru pamats'], says: { reopen: ['These are the agents as they stand now, read again from the server.', 'Это агенты на текущий момент, прочитанные с сервера заново.', 'Šie ir aģenti pašreizējā stāvoklī, no servera nolasīti no jauna.'] } },
  'D15-ISSUERS': { build: issuers, frame: 'console', nav: 'issuers', base: 'list', noun: ['the issuers', 'эмитенты', 'emitenti'], part: ['The time of the last metadata update', 'время последнего обновления метаданных', 'metadatu pēdējās atjaunošanas laiks'], says: { reopen: ['This is the list in force. An issuer you began to add and did not save is not on it.', 'Это действующий список. Эмитента, которого вы начали добавлять и не сохранили, в нём нет.', 'Šis ir spēkā esošais saraksts. Emitenta, ko sākāt pievienot un nesaglabājāt, tajā nav.'] } },
  'D15-MIGRATION': {
    build: migration,
    frame: 'console',
    nav: 'agents',
    base: 'two-of-three',
    // The route carries {id}, which the wire fills with the agent's identifier: a migration has its own number.
    path: `/migrations/${MIGRATION}`,
    plain: ['The move of Atlas', 'Перенос Atlas', 'Atlas pārcelšana'],
    noun: ['the move', 'перенос', 'pārcelšana'],
    part: ['The time of each service’s answer', 'время ответа каждого сервиса', 'katra pakalpojuma atbildes laiks'],
    says: {
      offline: ['This copy was loaded before the connection was lost. No service is asked until the connection returns; what already moved stays moved.', 'Эта копия загружена до потери соединения. Пока соединение не вернётся, сервисы не запрашиваются; уже перенесённое остаётся перенесённым.', 'Šī kopija ielādēta pirms savienojuma zuduma. Kamēr savienojums neatgriežas, pakalpojumiem netiek jautāts; jau pārceltais paliek pārcelts.'],
      reopen: ['The move stands where you left it. No service was asked twice.', 'Перенос там, где вы его оставили. Ни один сервис не запрошен дважды.', 'Pārcelšana ir tur, kur to atstājāt. Nevienam pakalpojumam nav jautāts divreiz.'],
    },
  },
  'D15-PRIVACY': { build: privacy, frame: 'console', nav: 'settings', base: 'requests', noun: ['the privacy requests', 'запросы о данных', 'datu pieprasījumi'], part: ['The state of each request', 'состояние каждого запроса', 'katra pieprasījuma stāvoklis'], says: { reopen: ['These are your requests as they stand. The profile is open.', 'Это ваши запросы на текущий момент. Профиль открыт.', 'Šie ir jūsu pieprasījumi pašreizējā stāvoklī. Profils ir atvērts.'] } },
  'D15-DIRECTORY-SYNC': { build: sync, frame: 'console', nav: 'directory', base: 'setup', noun: ['the directory connection', 'подключение каталога', 'kataloga savienojums'], part: ['The time of the last synchronization', 'время последней синхронизации', 'pēdējās sinhronizācijas laiks'], says: { reopen: ['These are the settings in force. Nothing you left unsaved was applied.', 'Это действующие настройки. Несохранённое не применено.', 'Šie ir spēkā esošie iestatījumi. Nesaglabātais nav piemērots.'] } },
};
