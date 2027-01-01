// D11: an agent registers and signs in at a third-party service. Discovery, the three account models, the device flow and the embedded buttons.
// Every name, key and moment is fictional.
import { SITES, agent, money, type Locale, type Site } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Tone } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Frame } from '../spec';
import { ORG_IDP } from '../ids';
import { ORG, PEOPLE, standard, trace, when } from './common';
import { KEY, agentRole, clock, disclosed, sendAgain, silence, unsent, withheld } from './d10';
import { HOSTS } from './hosts';
import { SERVICES, STAFF } from './ops';

const CODE = 'K7QF-2M9X';
const ISSUER = 'pactlatch.example';
// The forum trusts the issuer of personal agents and its own.
const FORUM_ISSUER = 'https://id.quayforum.example';
// An issuer Stores desk has not listed: the same one its administrator reads about.
const STRANGER = 'issuer.northgate.example';
const STRANGE_AGENT = 'Harbor';
// A service that is not one of the four Atlas is connected to.
const CINEMA = { name: 'Reed Cinema', domain: 'reedcinema.example' };
const ACCOUNT = 'alex-m';
// The account the same person already has at the hotel.
const HOTEL_ACCOUNT = 'alex-morgan';
const SUBJECT = 'svc-courier-7f2a';
const IDP = ORG_IDP;
const forum = SITES.forum;
const hotel = SITES.hotel;
// The shop of the forum: the same address and the same member.
const shop: Site = { ...forum, name: HOSTS.WOO.site };

type Fact = [string, Cell | Cell[]];
const mono = (text: string): Cell => ({ text, code: true });
const ring = (text: string, tone: Tone): Cell => ({ text, tone });

// The registration at the forum happened on 3 Nov 2026, the connection of the hotel on 12 Dec 2026: their pages keep those days.
const dates = (locale: Locale) => {
  const x = say3(locale);
  const hotelDay = x('12 Dec 2026', '12 декабря 2026', '2026. gada 12. decembrī');
  return {
    joined: (time: string) => `${when(locale).registered}, ${time} EET`,
    joinedBy: x('10 Nov 2026, 14:10 EET', '10 ноября 2026, 14:10 EET', '2026. gada 10. novembrī, 14:10 EET'),
    hotel: (time: string) => `${hotelDay}, ${time} EET`,
    hotelUntil: x('31 Jan 2027', '31 января 2027', '2027. gada 31. janvārī'),
  };
};

const words = (locale: Locale) => {
  const x = say3(locale);
  const never: Cell = { text: x('Never', 'Никогда', 'Nekad'), withheld: true };
  return {
    never,
    domain: x('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'),
    asks: (name: string) => x(`Rights ${name} asks for`, `Права, которые просит ${name}`, `Tiesības, ko prasa ${name}`),
    nothing: x('Nothing', 'Ничего', 'Nekas'),
    none: x('None', 'Нет', 'Nav'),
    noneYet: x('None yet', 'Пока нет', 'Vēl nav'),
    service: x('Service', 'Сервис', 'Pakalpojums'),
    agent: x('Agent', 'Агент', 'Aģents'),
    publisher: x('Publisher', 'Издатель', 'Izdevējs'),
    version: x('Version', 'Версия', 'Versija'),
    issuer: x('Issuer', 'Эмитент', 'Emitents'),
    environment: x('Environment', 'Среда', 'Vide'),
    test: x('Test environment', 'Тестовая среда', 'Testa vide'),
    live: x('Live environment', 'Рабочая среда', 'Darba vide'),
    status: x('Status', 'Состояние', 'Statuss'),
    rights: x('Rights', 'Права', 'Tiesības'),
    granted: x('Granted', 'Выдано', 'Piešķirts'),
    notGranted: x('Not granted', 'Не выдано', 'Nav piešķirts'),
    member: x('Local member', 'Местный участник', 'Vietējais dalībnieks'),
    localRole: x('Local role', 'Местная роль', 'Vietējā loma'),
    role: agentRole(locale),
    personRights: x('Rights of a person', 'Права человека', 'Cilvēka tiesības'),
    created: x('Created', 'Создано', 'Izveidots'),
    cancel: x('Cancel', 'Отменить', 'Atcelt'),
    toForum: x('Return to Quay Forum', 'Вернуться на Quay Forum', 'Atgriezties Quay Forum'),
    toConnections: x('Open connections', 'Открыть подключения', 'Atvērt savienojumus'),
    blocked: x('Atlas is blocked at Quay Forum', 'Atlas заблокирован на Quay Forum', 'Atlas ir bloķēts Quay Forum'),
    names: {
      read: x('Read threads', 'Читать темы', 'Lasīt tēmas'),
      draft: x('Write drafts', 'Писать черновики', 'Rakstīt melnrakstus'),
      publish: x('Publish posts', 'Публиковать сообщения', 'Publicēt ierakstus'),
      search: x('Search rooms', 'Искать номера', 'Meklēt numurus'),
      reserve: x('Reserve a stay', 'Бронировать проживание', 'Rezervēt uzturēšanos'),
      pay: x('Pay', 'Платить', 'Maksāt'),
    },
    paths: {
      member: x('Separate member', 'Отдельный участник', 'Atsevišķs dalībnieks'),
      link: x('Link to an existing account', 'Привязка к существующему аккаунту', 'Saite ar esošu kontu'),
      role: x('Service role of an organization', 'Служебная роль организации', 'Organizācijas dienesta loma'),
    },
  };
};

// A decision a service asked for: the frame names that service, so the person sees who asks and where they return.
const gate = (locale: Locale, site: Site): Frame => ({ signed: true, party: { name: site.name, domain: site.domain, status: { text: words(locale).domain, tone: 'held' } } });

// What this one service is sent and what stays with the owner. The rows come from the one list the passport, the consent and the sandbox share.
// The forum pages are of 3 Nov 2026 and the hotel pages of 12 Dec 2026, so each shows the version Atlas ran that day.
const sent = (locale: Locale, site: Site, more: Fact[] = [], version = site === forum ? '1.9' : '2.0'): Block => {
  const x = say3(locale);
  return {
    kind: 'pairs',
    sides: [
      { title: x(`${site.name} receives`, `${site.name} получает`, `${site.name} saņem`), rows: [...disclosed(locale, site, version), ...more] },
      { title: x('Stays with you', 'Остаётся у вас', 'Paliek pie jums'), rows: [withheld(locale, site.name)] },
    ],
  };
};

// Identity confirmed is not permission: what was asked is not granted by this step, and paying is not part of it at all.
const step = (locale: Locale, label: string, asked: string[], more: string[] = []): Block => {
  const x = say3(locale);
  const t = words(locale);
  return {
    kind: 'table',
    caption: label,
    head: [x('Right', 'Право', 'Tiesība'), x('State', 'Состояние', 'Stāvoklis')],
    rows: [
      ...asked.map((name) => ({
        cells: [
          name,
          name === t.names.publish
            ? ring(x('Asked. Each post needs your approval', 'Запрошено. Каждое сообщение одобряете вы', 'Prasīts. Katru ierakstu apstiprināt jūs'), 'open')
            : ring(x('Asked, not granted yet', 'Запрошено, пока не выдано', 'Prasīts, vēl nav piešķirts'), 'open'),
        ],
      })),
      ...[t.names.pay, ...more].map((name) => ({ cells: [name, x('Not asked, not granted', 'Не запрошено и не выдаётся', 'Nav prasīts un netiek piešķirts')] })),
    ],
  };
};
// The rights in force, each with its ring.
// orders: the second grant of the connection, given at 13:23, after the sign-in of 13:20.
const inForce = (locale: Locale, label: string, orders = false): Block => {
  const x = say3(locale);
  const t = words(locale);
  return {
    kind: 'table',
    caption: label,
    head: [x('Right', 'Право', 'Tiesība'), x('State', 'Состояние', 'Stāvoklis')],
    rows: [
      { cells: [t.names.read, ring(t.granted, 'lit')] },
      { cells: [t.names.draft, ring(t.granted, 'lit')] },
      ...(orders
        ? [{ cells: [{ text: x(`Order at ${shop.name}`, `Заказывать в ${shop.name}`, `Pasūtīt ${shop.name}`), note: x(`up to ${money(5000, locale)} in total`, `всего до ${money(5000, locale)}`, `kopā līdz ${money(5000, locale)}`) }, { text: t.granted, tone: 'lit' as const, note: x('since 13:23, after this sign-in', 'с 13:23, уже после этого входа', 'kopš 13:23, jau pēc šīs pierakstīšanās') }] }]
        : []),
      { cells: [t.names.publish, ring(x('Asked, not granted. Atlas cannot publish.', 'Запрошено, не выдано. Публиковать Atlas не может.', 'Prasīts, nav piešķirts. Atlas publicēt nevar.'), 'open')] },
    ],
  };
};
const note = (locale: Locale): Block => ({
  kind: 'text',
  text: say3(locale)(
    'Confirmed identity is not permission. Each right is a separate decision of yours.',
    'Подтверждённая идентичность — не разрешение. По каждому праву вы решаете отдельно.',
    'Apstiprināta identitāte nav atļauja. Par katru tiesību jūs lemjat atsevišķi.',
  ),
});

const connect: AppBuild = (state, locale) => {
  const x = say3(locale);
  const t = words(locale);
  const read = dates(locale).joined('14:02');
  const crumb = agent.name;
  const toConnections = { text: t.toConnections, kind: 'quiet' as const };
  // The forum lives under a path of its domain, and so does its document.
  const document = `${forum.domain}/forum/.well-known/pactlatch.json`;
  const desk = SERVICES.stores;
  const profile = (v: string) => x(`Basic passport profile, version ${v}`, `Базовый профиль паспорта, версия ${v}`, `Pases pamatprofils, ${v}. versija`);
  const states: Record<string, () => AppSpec> = {
    discovered: () => ({
      title: x('What Quay Forum supports', 'Что поддерживает Quay Forum', 'Ko atbalsta Quay Forum'),
      crumb,
      lead: x(
        'This is read from the document Quay Forum publishes at its confirmed domain. Reading it grants no right.',
        'Это прочитано из документа, который Quay Forum публикует на подтверждённом домене. Чтение не даёт никаких прав.',
        'Tas ir nolasīts no dokumenta, ko Quay Forum publicē savā apstiprinātajā domēnā. Nolasīšana nedod nekādas tiesības.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [
              x('Ways to connect', 'Способы подключения', 'Pievienošanas veidi'),
              [t.paths.member, t.paths.link, { text: t.paths.role, note: x('only for an agent of an organization', 'только для агента организации', 'tikai organizācijas aģentam') }],
            ],
            [x('Rights it may ask for', 'Права, которые он может просить', 'Tiesības, ko tas var prasīt'), [t.names.read, t.names.draft, t.names.publish]],
            [x('Needs a person', 'Требует человека', 'Vajadzīgs cilvēks'), x('Publishing a post. Linking to an account of a person.', 'Публикация сообщения. Привязка к аккаунту человека.', 'Ieraksta publicēšana. Saite ar cilvēka kontu.')],
            [x('Granted so far', 'Выдано на этот момент', 'Līdz šim piešķirts'), ring(t.nothing, 'open')],
          ],
        },
        { kind: 'head', text: x('From the published document', 'Из опубликованного документа', 'No publicētā dokumenta') },
        {
          kind: 'facts',
          rows: [
            [x('Document', 'Документ', 'Dokuments'), [mono(document), ring(t.domain, 'held'), x(`Read ${read}`, `Прочитан ${read}`, `Nolasīts ${read}`)]],
            [x('Issuers it trusts', 'Доверенные эмитенты', 'Uzticamie emitenti'), [mono(ISSUER), mono(FORUM_ISSUER)]],
            [x('Sign-in methods', 'Способы входа', 'Pierakstīšanās veidi'), x('In a browser with a return, or with a code', 'В браузере с возвратом или по коду', 'Pārlūkā ar atgriešanos vai ar kodu')],
            [x('Limit of requests', 'Лимит запросов', 'Pieprasījumu ierobežojums'), { text: x('60 a minute', '60 в минуту', '60 minūtē'), part: true }],
            [x('Policy', 'Политика', 'Politika'), x('For agents, version 3. A registration may wait for the moderators.', 'Для агентов, версия 3. Регистрация может ждать модераторов.', 'Aģentiem, 3. versija. Reģistrācija var gaidīt moderatorus.')],
          ],
        },
      ],
      actsAt: 'head',
      acts: { paths: { text: x('Choose how to connect', 'Выбрать способ подключения', 'Izvēlēties veidu'), kind: 'primary' } },
    }),
    unsupported: () => ({
      title: x('Marsh Library cannot be connected', 'Marsh Library подключить нельзя', 'Marsh Library nevar pievienot'),
      crumb,
      lead: x(
        'This service publishes no document for agents, so there is no official way to connect. Nothing was created.',
        'Этот сервис не публикует документ для агентов, поэтому официального способа подключения нет. Ничего не создано.',
        'Šis pakalpojums nepublicē dokumentu aģentiem, tāpēc oficiāla pievienošanas veida nav. Nekas nav izveidots.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.service, ['Marsh Library', mono('marshlibrary.example')]],
            [x('Looked for', 'Искали', 'Meklēts'), [mono('marshlibrary.example/.well-known/pactlatch.json'), x('Not found', 'Не найден', 'Nav atrasts')]],
            [x('Result', 'Результат', 'Rezultāts'), ring(x('Not supported', 'Не поддерживается', 'Netiek atbalstīts'), 'over')],
            [
              x('What Atlas will not do', 'Чего Atlas не сделает', 'Ko Atlas nedarīs'),
              x('Fill in the sign-in form made for people. That is never automated.', 'Не заполнит форму входа для людей. Это никогда не автоматизируется.', 'Neaizpildīs cilvēkiem domāto pierakstīšanās veidlapu. Tas nekad netiek automatizēts.'),
            ],
            [
              x('How it can be added', 'Как это добавить', 'Kā to pievienot'),
              x('The owner of the site adds the two buttons for agents. The instructions are public.', 'Владелец сайта добавляет две кнопки для агентов. Инструкция открыта.', 'Vietnes īpašnieks pievieno divas pogas aģentiem. Norādījumi ir publiski.'),
            ],
          ],
        },
      ],
      acts: { 'for-site-owners': x('Open the instructions', 'Открыть инструкцию', 'Atvērt norādījumus'), connections: toConnections },
    }),
    incompatible: () => ({
      title: x('The versions do not match', 'Версии не совпадают', 'Versijas nesakrīt'),
      crumb,
      lead: x(
        `${CINEMA.name} requires a profile version that Atlas does not support. The connection stopped here and nothing was created.`,
        `${CINEMA.name} требует версию профиля, которую Atlas не поддерживает. Подключение остановлено, ничего не создано.`,
        `${CINEMA.name} prasa profila versiju, ko Atlas neatbalsta. Pievienošana ir apturēta, nekas nav izveidots.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.service, [CINEMA.name, mono(CINEMA.domain), ring(t.domain, 'held')]],
            [x(`${CINEMA.name} requires`, `${CINEMA.name} требует`, `${CINEMA.name} prasa`), profile('2')],
            [x(`Atlas ${agent.version} supports`, `Atlas ${agent.version} поддерживает`, `Atlas ${agent.version} atbalsta`), profile('1')],
            [x('Stopped', 'Остановлено', 'Apturēts'), x(`Before any request was sent to ${CINEMA.name}`, `До отправки любого запроса в ${CINEMA.name}`, `Pirms uz ${CINEMA.name} tika nosūtīts kāds pieprasījums`)],
            [
              x('What would change it', 'Что это изменит', 'Kas to mainītu'),
              x(`A build of Atlas that supports version 2, from its publisher ${agent.publisher}`, `Сборка Atlas с поддержкой версии 2 от издателя ${agent.publisher}`, `Atlas būvējums ar 2. versijas atbalstu no izdevēja ${agent.publisher}`),
            ],
          ],
        },
      ],
      acts: { versions: { text: x('Open the versions of Atlas', 'Открыть версии Atlas', 'Atvērt Atlas versijas'), kind: 'quiet' }, connections: toConnections },
    }),
    // The page of the service that refused, because the agent belongs to nobody in this cabinet.
    'issuer-unknown': () => ({
      title: x(`Issuer unknown to ${desk.name}`, `${desk.name} не знает эмитента`, `${desk.name} nepazīst emitentu`),
      crumb: desk.name,
      frame: { org: ORG.name, user: STAFF.admin },
      lead: x(
        `An agent came with a passport from an issuer that is not on your list, and ${desk.name} refused it. No member was created and no session was opened.`,
        `Агент пришёл с паспортом от эмитента, которого нет в вашем списке, и ${desk.name} отказал ему. Участник не создан, сеанс не открыт.`,
        `Aģents ieradās ar pasi no emitenta, kura nav jūsu sarakstā, un ${desk.name} to noraidīja. Dalībnieks nav izveidots, sesija nav atvērta.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.service, [desk.name, mono(desk.domain), ring(t.domain, 'held')]],
            [t.agent, x(`${STRANGE_AGENT}, not an agent of ${ORG.name}`, `${STRANGE_AGENT}, не агент ${ORG.name}`, `${STRANGE_AGENT}, nav ${ORG.name} aģents`)],
            [t.issuer, [mono(STRANGER), x('Named in the passport the agent brought', 'Назван в паспорте, который принёс агент', 'Nosaukts pasē, ko atnesa aģents')]],
            [x(`Answer of ${desk.name}`, `Ответ ${desk.name}`, `${desk.name} atbilde`), ring(x('Refused', 'Отказано', 'Atteikts'), 'over')],
            [x('Request to you', 'Запрос вам', 'Pieprasījums jums'), { text: x('Not decided', 'Решения нет', 'Lēmuma nav'), tone: 'open', note: clock(locale, '13:52') }],
            [
              x('Who decides', 'Кто решает', 'Kas lemj'),
              x(`An administrator of ${ORG.name}. PactLatch adds no issuer to your list.`, `Администратор ${ORG.name}. PactLatch не добавляет эмитентов в ваш список.`, `${ORG.name} administrators. PactLatch jūsu sarakstam emitentus nepievieno.`),
            ],
            [
              x('Never done', 'Никогда не делается', 'Nekad netiek darīts'),
              x('Trust is not taken from an address the agent supplies.', 'Доверие не берётся из адреса, который прислал агент.', 'Uzticēšanās netiek ņemta no adreses, ko iesniedzis aģents.'),
            ],
          ],
        },
      ],
      acts: { request: { text: x('Open the request', 'Открыть запрос', 'Atvērt pieprasījumu'), kind: 'primary' } },
    }),
    // The outcome of the policy on one screen: a path that is offered is a button, a path that is not says why.
    'policy-choice': () => ({
      title: x('Paths Quay Forum offers', 'Пути, которые предлагает Quay Forum', 'Quay Forum piedāvātie ceļi'),
      crumb,
      lead: x(
        'The policy of Quay Forum decides which ways of connecting exist for Atlas. A path that is not offered says why.',
        'Политика Quay Forum определяет, какие способы подключения есть у Atlas. У пути, который не предлагается, указана причина.',
        'Quay Forum politika nosaka, kādi pievienošanas veidi ir Atlas. Ceļam, kas netiek piedāvāts, ir norādīts iemesls.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.service, [forum.name, mono(forum.domain), ring(t.domain, 'held')]],
            [x('Policy', 'Политика', 'Politika'), x('Policy for agents, version 3', 'Политика для агентов, версия 3', 'Politika aģentiem, 3. versija')],
            [x('Offered to Atlas', 'Предлагается Atlas', 'Tiek piedāvāts Atlas'), x('2 of 3 paths', '2 пути из 3', '2 no 3 ceļiem')],
            [x('Granted by choosing', 'Что даёт выбор', 'Ko piešķir izvēle'), ring(x('Nothing. Each right is decided later, one by one.', 'Ничего. По каждому праву решение принимается позже, отдельно.', 'Neko. Par katru tiesību lemj vēlāk, atsevišķi.'), 'open')],
          ],
        },
      ],
      acts: {
        standalone: {
          text: x('Register as a member', 'Создать участника', 'Reģistrēt kā dalībnieku'),
          says: x(
            'Atlas becomes a member of Quay Forum in its own right, with a local account. No payment or order can pass through it.',
            'Atlas становится самостоятельным участником Quay Forum с местным аккаунтом. Платежи и заказы через него невозможны.',
            'Atlas kļūst par patstāvīgu Quay Forum dalībnieku ar vietēju kontu. Maksājumi un pasūtījumi caur to nav iespējami.',
          ),
        },
        delegated: {
          text: x('Link to my account', 'Привязать к аккаунту', 'Saistīt ar manu kontu'),
          says: x(
            'You sign in at Quay Forum yourself and link Atlas to the account you already have there.',
            'Вы сами входите на Quay Forum и привязываете Atlas к аккаунту, который у вас там уже есть.',
            'Jūs pats pierakstāties Quay Forum un saistāt Atlas ar kontu, kas jums tur jau ir.',
          ),
        },
        enterprise: {
          text: x('Assign a service role', 'Назначить служебную роль', 'Piešķirt dienesta lomu'),
          off: x('Not offered to a personal agent', 'Личному агенту не предлагается', 'Personīgam aģentam netiek piedāvāts'),
          says: x(
            'A service role is given by an organization to an agent it owns, through its identity provider. Atlas is yours personally.',
            'Служебную роль организация назначает своему агенту через поставщика идентификации. Atlas принадлежит лично вам.',
            'Dienesta lomu organizācija piešķir savam aģentam caur identitātes nodrošinātāju. Atlas pieder jums personīgi.',
          ),
        },
      },
    }),
  };
  return states[state]?.();
};
const register: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const on = dates(locale);
  const frame = gate(locale, forum);
  const toForum = { text: t.toForum, kind: 'quiet' as const };
  const again = { text: x('Start a new request', 'Начать новую заявку', 'Sākt jaunu pieteikumu'), kind: 'quiet' as const };
  // Taking a request back after its answer was lost: nothing beside the button says that nothing happened.
  const withdraw = { text: x('Withdraw the request', 'Отозвать заявку', 'Atsaukt pieteikumu'), kind: 'quiet' as const };
  const takenBack = x('If it arrived, it is taken back.', 'Если она дошла, она отзывается.', 'Ja tas ir pienācis, tas tiek atsaukts.');
  // The decision before anything is sent. top: the message of a request whose answer was lost, above the same decision.
  const reviewed = (top?: Block[]): AppSpec => ({
      title: x('Register Atlas at Quay Forum', 'Регистрация Atlas на Quay Forum', 'Atlas reģistrācija Quay Forum'),
      frame,
      top,
      lead: top
        ? x(
            'Whether an account already exists is not known. Send the same request again, or take it back.',
            'Неизвестно, создан ли уже аккаунт. Отправьте ту же заявку ещё раз или отзовите её.',
            'Nav zināms, vai konts jau ir izveidots. Nosūtiet to pašu pieteikumu vēlreiz vai atsauciet to.',
          )
        : x(
            'Quay Forum will create a member account for Atlas itself. Read what it receives before you decide.',
            'Quay Forum создаст для Atlas собственный аккаунт участника. Прежде чем решать, прочитайте, что он получит.',
            'Quay Forum izveidos Atlas pašam savu dalībnieka kontu. Pirms lemjat, izlasiet, ko tas saņems.',
          ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Recipient', 'Получатель', 'Saņēmējs'), [forum.name, mono(forum.domain), ring(t.domain, 'held')]],
            [
              x('Account to be created', 'Создаваемый аккаунт', 'Izveidojamais konts'),
              x('One account of type agent, separate from every person', 'Один аккаунт типа «агент», отдельный от любого человека', 'Viens aģenta tipa konts, atsevišķs no jebkura cilvēka'),
            ],
            [t.personRights, x('None. Atlas cannot sign in as you or act as you.', 'Нет. Atlas не может войти как вы или действовать от вашего имени.', 'Nav. Atlas nevar pierakstīties kā jūs vai rīkoties jūsu vārdā.')],
            [t.environment, t.test],
          ],
        },
        sent(locale, forum),
        step(locale, t.asks(forum.name), [t.names.read, t.names.draft, t.names.publish]),
        note(locale),
      ],
      acts: {
        register: {
          text: top ? sendAgain(locale) : x('Register Atlas', 'Зарегистрировать Atlas', 'Reģistrēt Atlas'),
          says: top
            ? x(
                'The same request goes again. If Quay Forum has it already, no second account is created.',
                'Уходит та же заявка. Если Quay Forum её уже получил, второй аккаунт не создаётся.',
                'Tiek nosūtīts tas pats pieteikums. Ja Quay Forum to jau ir saņēmis, otrs konts netiek izveidots.',
              )
            : x(
                'The request goes to Quay Forum, which creates one account of type agent. Its moderators may look at it first.',
                'Заявка уходит в Quay Forum, и он создаёт один аккаунт типа «агент». Сначала её могут рассмотреть модераторы.',
                'Pieteikums tiek nosūtīts Quay Forum, un tas izveido vienu aģenta tipa kontu. Vispirms to var izskatīt moderatori.',
              ),
        },
        ...(top
          ? { withdraw: { ...withdraw, says: takenBack } }
          : {
              cancel: {
                text: t.cancel,
                kind: 'quiet' as const,
                says: x('Nothing is sent to Quay Forum and nothing is created.', 'В Quay Forum ничего не отправляется, ничего не создаётся.', 'Uz Quay Forum nekas netiek sūtīts, un nekas netiek izveidots.'),
              },
            }),
      },
  });
  const states: Record<string, () => AppSpec> = {
    review: () => reviewed(),
    'not-sent': () => reviewed(unsent(locale, w.pair, false)),
    submitting: () => ({
      title: x('Sending the request', 'Отправляем заявку', 'Sūta pieteikumu'),
      frame,
      lead: x(
        'The request is on its way to Quay Forum. You can leave this page: the result is kept, and the request is not sent twice.',
        'Заявка отправляется в Quay Forum. Страницу можно закрыть: результат сохранится, а заявка не уйдёт дважды.',
        'Pieteikums tiek sūtīts uz Quay Forum. Lapu var aizvērt: rezultāts saglabāsies, un pieteikums netiks sūtīts divreiz.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Request key', 'Ключ запроса', 'Pieprasījuma atslēga'), mono('idem_8d4k1w')],
            [x('Sent', 'Отправлено', 'Nosūtīts'), on.joined('14:10')],
            [t.created, x('Not known yet', 'Пока неизвестно', 'Vēl nav zināms')],
          ],
        },
        { kind: 'busy', text: x('Waiting for the answer of Quay Forum.', 'Ждём ответ Quay Forum.', 'Gaida Quay Forum atbildi.'), rows: 1 },
      ],
      events: {
        active: x('Quay Forum registered the member', 'Quay Forum зарегистрировал участника', 'Quay Forum reģistrēja dalībnieku'),
        moderation: x('Quay Forum queued the request', 'Заявка в очереди модерации', 'Pieteikums moderācijas rindā'),
        'not-sent': silence(locale),
        lost: x('The forum does not answer', 'Форум не отвечает', 'Forums neatbild'),
      },
      acts: { leave: toForum },
    }),
    // The request was sent and no answer came: nobody here knows whether it arrived or whether a member exists.
    'outcome-unknown': () => ({
      title: x('The answer of Quay Forum is missing', 'Ответ Quay Forum не получен', 'Quay Forum atbilde nav saņemta'),
      frame,
      lead: x(
        'The request was sent to Quay Forum. No answer came: a member may exist or not.',
        'Заявка отправлена в Quay Forum. Ответ не пришёл: участник мог быть создан, а мог и не быть.',
        'Pieteikums ir nosūtīts Quay Forum. Atbilde nepienāca: dalībnieks var būt izveidots, un var arī nebūt.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.created, ring(x('Not known yet', 'Пока неизвестно', 'Vēl nav zināms'), 'open')],
            [x('Request key', 'Ключ запроса', 'Pieprasījuma atslēga'), mono('idem_8d4k1w')],
            [x('Sent', 'Отправлено', 'Nosūtīts'), on.joined('14:10')],
            [x('Next', 'Дальше', 'Tālāk'), x('PactLatch reads the recorded result under the same key. The request is not sent as a new one.', 'PactLatch прочитает записанный результат по тому же ключу. Новой заявкой она не отправляется.', 'PactLatch nolasīs ierakstīto rezultātu ar to pašu atslēgu. Kā jauns pieteikums tas netiek sūtīts.')],
          ],
        },
      ],
      acts: {
        check: {
          text: x('Read the result again', 'Прочитать результат снова', 'Nolasīt rezultātu vēlreiz'),
          says: x('Reading creates nothing.', 'Чтение ничего не создаёт.', 'Nolasīšana neko neizveido.'),
        },
        withdraw: { ...withdraw, says: takenBack },
        return: { ...toForum, says: x('The question stays open, and PactLatch keeps reading.', 'Вопрос остаётся открытым, PactLatch продолжает проверять.', 'Jautājums paliek atklāts, un PactLatch turpina pārbaudīt.') },
      },
    }),
    moderation: () => ({
      title: x('Waiting for Quay Forum', 'Ждём решения Quay Forum', 'Gaida Quay Forum lēmumu'),
      frame,
      lead: x(
        'The moderators of Quay Forum decide on this request. Waiting grants nothing: no member exists yet.',
        'Заявку рассматривают модераторы Quay Forum. Ожидание ничего не даёт: участника ещё нет.',
        'Par pieteikumu lemj Quay Forum moderatori. Gaidīšana neko nedod: dalībnieka vēl nav.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.status, ring(x('In the moderation queue of Quay Forum', 'В очереди модерации Quay Forum', 'Quay Forum moderācijas rindā'), 'open')],
            [x('Who decides', 'Кто решает', 'Kas lemj'), x('Quay Forum alone. Neither you nor PactLatch can decide for it.', 'Только Quay Forum. Ни вы, ни PactLatch не можете решить за него.', 'Tikai Quay Forum. Ne jūs, ne PactLatch nevar izlemt tā vietā.')],
            [x('While it waits', 'Пока идёт ожидание', 'Kamēr gaida'), x('No account, no session, no rights', 'Нет аккаунта, нет сеанса, нет прав', 'Nav konta, nav sesijas, nav tiesību')],
            [
              x('What Atlas can do', 'Что может Atlas', 'Ko Atlas var darīt'),
              x('Ask for the status of this request, and keep working with its other services.', 'Запрашивать состояние этой заявки и продолжать работу с другими сервисами.', 'Pieprasīt šī pieteikuma statusu un turpināt darbu ar citiem pakalpojumiem.'),
            ],
            [
              x('Deadline', 'Срок', 'Termiņš'),
              [on.joinedBy, x('After it the request expires. It is never approved by a timer.', 'После него заявка истекает. По таймеру она не одобряется.', 'Pēc tā pieteikums beidzas. Ar taimeri tas netiek apstiprināts.')],
            ],
          ],
        },
      ],
      events: {
        approved: x('Moderators approved the request', 'Модераторы одобрили заявку', 'Moderatori apstiprināja pieteikumu'),
        declined: x('Moderators declined the request', 'Модераторы отклонили заявку', 'Moderatori noraidīja pieteikumu'),
        expired: x('Nobody decided in time', 'До срока никто не решил', 'Līdz termiņam neviens neizlēma'),
      },
      acts: { withdraw },
    }),
    registered: () => ({
      title: x('Atlas joined Quay Forum', 'Atlas стал участником Quay Forum', 'Atlas kļuva par Quay Forum dalībnieku'),
      frame,
      lead: x(
        'Quay Forum created one account of type agent. It holds no rights yet: each right is decided separately.',
        'Quay Forum создал один аккаунт типа «агент». Прав у него пока нет: каждое право решается отдельно.',
        'Quay Forum izveidoja vienu aģenta tipa kontu. Tiesību tam vēl nav: par katru tiesību lemj atsevišķi.',
      ),
      marks: [
        [x('Passport', 'Паспорт', 'Pase'), ring(x('Accepted by Quay Forum', 'Принят Quay Forum', 'Quay Forum pieņēma'), 'held')],
        [x('Account', 'Аккаунт', 'Konts'), ring(x('One, of type agent', 'Один, типа «агент»', 'Viens, aģenta tipa'), 'held')],
        [t.localRole, ring(t.role, 'lit')],
        [t.rights, ring(t.noneYet, 'open')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Name at Quay Forum', 'Имя на Quay Forum', 'Vārds Quay Forum'), mono(forum.link)],
            [x('Registered', 'Зарегистрирован', 'Reģistrēts'), on.joined('14:11')],
            [t.personRights, t.none],
          ],
        },
      ],
      acts: { return: { text: t.toForum, kind: 'primary' } },
    }),
    declined: () => ({
      title: x('Quay Forum declined the request', 'Quay Forum отклонил заявку', 'Quay Forum noraidīja pieteikumu'),
      frame,
      lead: x(
        'No member exists and nothing was granted. If the same answer arrives again, it still creates no member.',
        'Участника нет, ничего не выдано. Если тот же ответ придёт снова, участник всё равно не будет создан.',
        'Dalībnieka nav, un nekas nav piešķirts. Ja tā pati atbilde pienāks vēlreiz, dalībnieks tik un tā netiks izveidots.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Decided by', 'Кто решил', 'Kas izlēma'), x('The moderators of Quay Forum', 'Модераторы Quay Forum', 'Quay Forum moderatori')],
            [x('Decided', 'Решено', 'Izlemts'), on.joined('15:05')],
            [x('Reason', 'Причина', 'Iemesls'), x('Not stated by Quay Forum', 'Quay Forum не указал', 'Quay Forum nav norādījis')],
            [x('Atlas elsewhere', 'Atlas в других сервисах', 'Atlas citur'), x('Unchanged. No other service was told.', 'Без изменений. Другим сервисам ничего не сообщено.', 'Bez izmaiņām. Citiem pakalpojumiem nekas nav paziņots.')],
          ],
        },
      ],
      acts: { return: toForum },
    }),
    expired: () => ({
      title: x('The request expired', 'Срок заявки истёк', 'Pieteikuma termiņš beidzās'),
      frame,
      lead: x(
        'Nobody confirmed it before the deadline. Nothing was created at Quay Forum, and the request cannot be used again.',
        'До срока её никто не подтвердил. В Quay Forum ничего не создано, и использовать заявку повторно нельзя.',
        'Līdz termiņam to neviens neapstiprināja. Quay Forum nekas nav izveidots, un pieteikumu nevar izmantot atkārtoti.',
      ),
      blocks: [{ kind: 'facts', rows: [[x('Expired', 'Истёк', 'Beidzās'), on.joinedBy], [t.created, t.nothing]] }],
      acts: { again, return: toForum },
    }),
    'already-redeemed': () => ({
      title: x('This request is already complete', 'Эта заявка уже выполнена', 'Šis pieteikums jau ir izpildīts'),
      frame,
      lead: x(
        'It was completed once, and the recorded result is shown. Opening it again started no second session.',
        'Она выполнена один раз, и показан записанный результат. Повторное открытие не начало второй сеанс.',
        'Tas ir izpildīts vienreiz, un tiek rādīts ierakstītais rezultāts. Atkārtota atvēršana nesāka otru sesiju.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Recorded result', 'Записанный результат', 'Ierakstītais rezultāts'), [x('Registered as', 'Зарегистрирован как', 'Reģistrēts kā'), mono(forum.link)]],
            [x('Completed', 'Выполнена', 'Izpildīts'), on.joined('14:11')],
            [x('Sessions opened now', 'Сеансов открыто сейчас', 'Tagad atvērtas sesijas'), t.none],
          ],
        },
      ],
      acts: { open: x('Sign in at Quay Forum', 'Войти на Quay Forum', 'Pierakstīties Quay Forum') },
    }),
    'duplicate-callback': () => ({
      title: x('The answer came twice', 'Ответ пришёл дважды', 'Atbilde pienāca divreiz'),
      frame,
      lead: x(
        'Quay Forum received the same answer twice. Both lead to one record: one local member exists.',
        'Quay Forum получил один и тот же ответ дважды. Оба ведут к одной записи: местный участник один.',
        'Quay Forum vienu un to pašu atbildi saņēma divreiz. Abas ved pie viena ieraksta: vietējais dalībnieks ir viens.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('First answer', 'Первый ответ', 'Pirmā atbilde'), [on.joined('14:11'), x('Created the member', 'Создал участника', 'Izveidoja dalībnieku')]],
            [
              x('Second answer', 'Второй ответ', 'Otrā atbilde'),
              x('At the same moment. Matched to the same record, nothing created.', 'В тот же момент. Сопоставлен с той же записью, ничего не создано.', 'Tajā pašā brīdī. Sasaistīta ar to pašu ierakstu, nekas nav izveidots.'),
            ],
            [x('Local members', 'Местные участники', 'Vietējie dalībnieki'), [x('One', 'Один', 'Viens'), mono(forum.link)]],
          ],
        },
      ],
      acts: { open: { text: x('Sign in at Quay Forum', 'Войти на Quay Forum', 'Pierakstīties Quay Forum'), kind: 'primary' }, return: toForum },
    }),
    blocked: () => ({
      title: t.blocked,
      frame,
      lead: x(
        'Quay Forum blocked this agent, so the request was refused. Registering again does not go around the block.',
        'Quay Forum заблокировал этого агента, поэтому заявка отклонена. Повторная регистрация блокировку не обходит.',
        'Quay Forum ir bloķējis šo aģentu, tāpēc pieteikums ir noraidīts. Atkārtota reģistrācija bloķēšanu neapiet.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Blocked by', 'Кто заблокировал', 'Kas bloķēja'), forum.name],
            [x('Applies to', 'Где действует', 'Kur darbojas'), x('Quay Forum only', 'Только на Quay Forum', 'Tikai Quay Forum')],
            [
              x('A new request', 'Новая заявка', 'Jauns pieteikums'),
              x('Carries the same name for this service, so it is refused too.', 'Несёт то же имя для этого сервиса, поэтому тоже отклоняется.', 'Satur to pašu vārdu šim pakalpojumam, tāpēc arī tiek noraidīts.'),
            ],
            [t.created, t.nothing],
            [x('Who can lift it', 'Кто может снять', 'Kas var atcelt'), x('Quay Forum, by its own procedure. PactLatch cannot.', 'Quay Forum по своей процедуре. PactLatch не может.', 'Quay Forum pēc savas kārtības. PactLatch nevar.')],
          ],
        },
      ],
      acts: { appeal: { text: x('Dispute the block', 'Оспорить блокировку', 'Apstrīdēt bloķēšanu'), kind: 'quiet' }, return: toForum },
    }),
    cancelled: () => ({
      title: x('You canceled the registration', 'Вы отменили регистрацию', 'Jūs atcēlāt reģistrāciju'),
      frame,
      lead: x('No account was created at Quay Forum and no right was granted.', 'Аккаунт в Quay Forum не создан, права не выданы.', 'Konts Quay Forum nav izveidots, un tiesības nav piešķirtas.'),
      blocks: [],
      acts: { again, return: toForum },
    }),
    // Withdrawn after it was sent: the forum already has what the request carried.
    withdrawn: () => ({
      title: x('You withdrew the request', 'Вы отозвали заявку', 'Jūs atsaucāt pieteikumu'),
      frame,
      lead: x(
        'Quay Forum is told to close it, and PactLatch takes no answer to it any more. No member was reported before that.',
        'Quay Forum получает указание закрыть заявку, а PactLatch больше не принимает ответов на неё. До этого об участнике не сообщалось.',
        'Quay Forum saņem norādi to slēgt, un PactLatch atbildes uz to vairs nepieņem. Pirms tam par dalībnieku netika ziņots.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Withdrawn', 'Отозвана', 'Atsaukts'), on.joined('16:20')],
            [x('Quay Forum already has', 'Quay Forum уже получил', 'Quay Forum jau ir'), x('What the request carried: the name for this service, the marks, the publisher and the version', 'То, что было в заявке: имя для этого сервиса, отметки, издателя и версию', 'Tas, kas bija pieteikumā: vārds šim pakalpojumam, atzīmes, izdevējs un versija')],
            [x('How long it keeps that', 'Сколько он это хранит', 'Cik ilgi tas to glabā'), x('By its own policy. PactLatch cannot delete it there.', 'По своей политике. PactLatch не может удалить это там.', 'Pēc savas politikas. PactLatch to tur nevar dzēst.')],
          ],
        },
      ],
      acts: { again, return: toForum },
    }),
    // Withdrawn after its answer was lost: the withdrawal is known, the account is not.
    'withdrawn-unknown': () => ({
      title: x('The withdrawal is recorded', 'Отзыв заявки записан', 'Atsaukums ir ierakstīts'),
      frame,
      lead: x(
        'PactLatch gives Atlas no passport for this request any more. Whether Quay Forum had already created an account is not known yet.',
        'По этой заявке PactLatch больше не выдаёт Atlas паспорт. Успел ли Quay Forum создать аккаунт, пока неизвестно.',
        'Šim pieteikumam PactLatch vairs neizdod Atlas pasi. Vai Quay Forum jau paspēja izveidot kontu, vēl nav zināms.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Withdrawn', 'Отозвана', 'Atsaukts'), on.joined('14:20')],
            [x('Account at Quay Forum', 'Аккаунт на Quay Forum', 'Konts Quay Forum'), ring(x('Not known yet', 'Пока неизвестно', 'Vēl nav zināms'), 'open')],
            [x('If it exists', 'Если он есть', 'Ja tas ir'), x('Quay Forum is asked to close it. Atlas cannot sign in to it.', 'Quay Forum получает просьбу его закрыть. Войти в него Atlas не может.', 'Quay Forum tiek lūgts to slēgt. Atlas tajā nevar pierakstīties.')],
            [x('How it becomes known', 'Как это выяснится', 'Kā to uzzinās'), [x('PactLatch keeps asking under the same key. The result will be under Connections.', 'PactLatch продолжает спрашивать по тому же ключу. Результат появится в разделе «Подключения».', 'PactLatch turpina jautāt ar to pašu atslēgu. Rezultāts būs sadaļā «Savienojumi».'), mono('idem_8d4k1w')]],
          ],
        },
      ],
      acts: { return: toForum },
    }),
  };
  return states[state]?.();
};

const signin: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const frame = gate(locale, forum);
  const toForum = { text: t.toForum, kind: 'quiet' as const };
  const toConnections = { text: t.toConnections, kind: 'quiet' as const };
  const gets = x('Quay Forum receives', 'Quay Forum получает', 'Quay Forum saņem');
  const same = x('The same name. Nothing new about Atlas.', 'То же имя. Ничего нового об Atlas.', 'To pašu vārdu. Neko jaunu par Atlas.');
  const kept: Fact = withheld(locale, forum.name);
  const refused = x('Refused. No session was opened.', 'Отказано. Сеанс не открыт.', 'Atteikta. Sesija nav atvērta.');
  const entry = x('This sign-in', 'Этот вход', 'Šī pierakstīšanās');
  const whatToDo = x('What you can do', 'Что можете сделать вы', 'Ko varat darīt jūs');
  const moved = clock(locale, '14:24');
  const dispute = { text: x('Dispute the block', 'Оспорить блокировку', 'Apstrīdēt bloķēšanu'), kind: 'quiet' as const };
  const states: Record<string, () => AppSpec> = {
    first: () => ({
      title: x('Atlas signed in at Quay Forum', 'Atlas вошёл на Quay Forum', 'Atlas pierakstījās Quay Forum'),
      frame,
      lead: x(
        `Atlas is signed in as ${forum.link} for the first time. No right is in force yet: you decide each one.`,
        `Atlas впервые вошёл как ${forum.link}. Ни одно право пока не действует: по каждому решаете вы.`,
        `Atlas pirmo reizi pierakstījās kā ${forum.link}. Neviena tiesība vēl nav spēkā: par katru lemjat jūs.`,
      ),
      marks: [
        [t.member, mono(forum.link)],
        [t.localRole, ring(t.role, 'lit')],
        [x('Session', 'Сеанс', 'Sesija'), ring(x('Open', 'Открыт', 'Atvērta'), 'lit')],
        [t.rights, ring(x('None in force yet', 'Пока ни одно не действует', 'Vēl neviena nav spēkā'), 'open')],
      ],
      blocks: [{ kind: 'facts', rows: [[t.service, [forum.name, mono(forum.domain), ring(t.domain, 'held')]]] }, sent(locale, forum), step(locale, t.asks(forum.name), [t.names.read, t.names.draft, t.names.publish]), note(locale)],
      acts: {
        rights: { text: x('Decide the rights', 'Решить по правам', 'Lemt par tiesībām'), kind: 'primary' },
        'sign-out': { text: x('Sign Atlas out', 'Завершить сеанс Atlas', 'Izrakstīt Atlas'), kind: 'quiet' },
      },
    }),
    // The first entry after a link: the rights were decided a minute before, so they are in force.
    'first-granted': () => ({
      title: x('Atlas signed in with your rights', 'Atlas вошёл с вашими правами', 'Atlas pierakstījās ar jūsu tiesībām'),
      frame,
      lead: x(
        `This is the first sign-in of ${forum.link}. The two rights you gave are in force, and nothing else is.`,
        `Это первый вход ${forum.link}. Действуют два права, которые вы дали, и больше ничего.`,
        `Šī ir ${forum.link} pirmā pierakstīšanās. Ir spēkā abas tiesības, ko devāt, un nekas cits.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.member, mono(forum.link)],
            [t.localRole, t.role],
            [entry, dates(locale).joined('14:16')],
            [x('Your decision', 'Ваше решение', 'Jūsu lēmums'), dates(locale).joined('14:15')],
          ],
        },
        inForce(locale, x('Rights in force at Quay Forum', 'Права, действующие на Quay Forum', 'Quay Forum spēkā esošās tiesības')),
      ],
      acts: { return: toForum, connections: toConnections },
    }),
    repeat: () => ({
      title: x('The same member came back', 'Вернулся тот же участник', 'Atgriezās tas pats dalībnieks'),
      frame,
      lead: x(
        `Quay Forum found the member it registered on ${d.registered}. Nothing was registered a second time.`,
        `Quay Forum нашёл участника, зарегистрированного ${d.registered}. Второй раз ничего не регистрировалось.`,
        `Quay Forum atrada dalībnieku, ko reģistrēja ${d.registered}. Otrreiz nekas netika reģistrēts.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.member, mono(forum.link)],
            [t.localRole, t.role],
            [entry, clock(locale, '13:20')],
            [gets, x('The same name and a fresh passport. Nothing new about Atlas.', 'То же имя и свежий паспорт. Ничего нового об Atlas.', 'To pašu vārdu un jaunu pasi. Neko jaunu par Atlas.')],
            kept,
          ],
        },
        inForce(locale, x('Rights in force at Quay Forum', 'Права, действующие на Quay Forum', 'Quay Forum spēkā esošās tiesības'), true),
      ],
      acts: { return: toForum, connections: toConnections },
    }),
    'account-choice': () => ({
      title: x('Choose the account to enter', 'Выберите аккаунт для входа', 'Izvēlieties kontu'),
      frame,
      lead: x(
        'Quay Forum has two local accounts Atlas could enter. You choose: nothing is merged because a contact matches.',
        'На Quay Forum есть два местных аккаунта, в которые может войти Atlas. Выбираете вы: по совпавшим контактам ничего не объединяется.',
        'Quay Forum ir divi vietējie konti, kuros Atlas var pierakstīties. Izvēlaties jūs: sakrītošu kontaktu dēļ nekas netiek apvienots.',
      ),
      blocks: [
        {
          kind: 'form',
          action: w.to('choose'),
          cancel: w.link('cancel', t.cancel, 'quiet'),
          submit: x('Sign in to this account', 'Войти в этот аккаунт', 'Pierakstīties šajā kontā'),
          note: x(
            'Whichever you choose, the two accounts stay separate, and Quay Forum never receives your name from PactLatch.',
            'Что бы вы ни выбрали, аккаунты остаются раздельными, и Quay Forum никогда не получает ваше имя от PactLatch.',
            'Lai ko jūs izvēlētos, konti paliek atsevišķi, un Quay Forum nekad nesaņem jūsu vārdu no PactLatch.',
          ),
          fields: [
            {
              name: 'account',
              value: 'member',
              label: x('Enter Quay Forum as', 'Войти на Quay Forum как', 'Pierakstīties Quay Forum kā'),
              required: true,
              choices: [
                [
                  'member',
                  forum.link,
                  x(`The account of Atlas itself, of type agent. Local role: ${t.role}.`, `Собственный аккаунт Atlas типа «агент». Местная роль: ${t.role}.`, `Paša Atlas konts, aģenta tipa. Vietējā loma: ${t.role}.`),
                ],
                [
                  'linked',
                  ACCOUNT,
                  x('Your own account at the forum. Atlas acts for it, only within what you delegated.', 'Ваш собственный аккаунт на форуме. Atlas действует от его имени и только в пределах делегированного.', 'Jūsu paša konts forumā. Atlas rīkojas tā vārdā un tikai deleģētā ietvaros.'),
                ],
              ],
            },
          ],
        },
      ],
    }),
    'existing-connection': () => ({
      title: x('A connection already exists', 'Подключение уже есть', 'Savienojums jau pastāv'),
      frame,
      lead: x(
        'Atlas already has a connection with Quay Forum. Whether the same local account is used again was decided by Quay Forum.',
        'У Atlas уже есть подключение к Quay Forum. Использовать ли тот же местный аккаунт, решил Quay Forum.',
        'Atlas jau ir savienojums ar Quay Forum. To, vai izmantot to pašu vietējo kontu, izlēma Quay Forum.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Existing connection', 'Существующее подключение', 'Esošais savienojums'), [mono(forum.link), ring(x('Active', 'Активно', 'Aktīvs'), 'lit')]],
            [x('Decision of Quay Forum', 'Решение Quay Forum', 'Quay Forum lēmums'), ring(x('Use the same local account', 'Использовать тот же местный аккаунт', 'Izmantot to pašu vietējo kontu'), 'held')],
            [x('PactLatch', 'PactLatch', 'PactLatch'), x('Decided nothing here. It merged nothing and created no second account.', 'Здесь ничего не решал. Ничего не объединял и второй аккаунт не создавал.', 'Šeit neko nelēma. Neko neapvienoja un otru kontu neizveidoja.')],
            [gets, same],
            kept,
          ],
        },
      ],
      acts: { continue: { text: x(`Sign in as ${forum.link}`, `Войти как ${forum.link}`, `Pierakstīties kā ${forum.link}`), kind: 'primary' }, return: toForum },
    }),
    // The path from a forum profile to a shop order: the connection exists, the right to order does not yet.
    'shop-connection': () => ({
      title: x(`${shop.name} signed Atlas in`, `${shop.name}: Atlas вошёл`, `${shop.name}: Atlas pierakstījās`),
      frame: gate(locale, shop),
      lead: x(
        `It used the connection it already has, as ${shop.link}. Now the shop asks for one new right, and you decide it.`,
        `Вход выполнен по уже существующему подключению, как ${shop.link}. Теперь магазин просит одно новое право, решаете вы.`,
        `Ieeja notika ar jau esošo savienojumu, kā ${shop.link}. Tagad veikals prasa vienas jaunas tiesības, lemjat jūs.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Existing connection', 'Существующее подключение', 'Esošais savienojums'), [mono(shop.link), ring(x('Active', 'Активно', 'Aktīvs'), 'lit')]],
            [x('Decision of the shop', 'Решение магазина', 'Veikala lēmums'), ring(x('Use the same local account', 'Использовать тот же местный аккаунт', 'Izmantot to pašu vietējo kontu'), 'held')],
            [entry, clock(locale, '13:20')],
          ],
        },
        {
          kind: 'table',
          caption: x('The right the shop asks for', 'Право, которое просит магазин', 'Tiesības, ko prasa veikals'),
          head: [x('Right', 'Право', 'Tiesība'), x('State', 'Состояние', 'Stāvoklis')],
          rows: [{ cells: [x(`Order up to ${money(5000, locale)}`, `Заказывать до ${money(5000, locale)}`, `Pasūtīt līdz ${money(5000, locale)}`), ring(x('Asked, not granted yet', 'Запрошено, пока не выдано', 'Prasīts, vēl nav piešķirts'), 'open')] }],
        },
        note(locale),
      ],
      acts: { rights: { text: x('Decide the right', 'Решить по праву', 'Lemt par tiesībām'), kind: 'primary' }, refuse: { text: x('Refuse', 'Отказаться', 'Atteikties'), kind: 'quiet' } },
    }),
    invited: () => ({
      title: x('Quay Forum invited Atlas', 'Quay Forum пригласил Atlas', 'Quay Forum uzaicināja Atlas'),
      frame,
      lead: x(
        'Quay Forum invites Atlas to join. Nothing is created until you accept, and the invitation grants no right by itself.',
        'Quay Forum приглашает Atlas стать участником. Пока вы не приняли приглашение, ничего не создаётся, и само оно прав не даёт.',
        'Quay Forum aicina Atlas pievienoties. Kamēr neesat pieņēmis, nekas netiek izveidots, un uzaicinājums pats tiesības nedod.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Invitation', 'Приглашение', 'Uzaicinājums'), [mono('inv_4t8w'), x('Works once, for Atlas only', 'Действует один раз, только для Atlas', 'Der vienreiz, tikai Atlas')]],
            [x('Sent by', 'Отправил', 'Nosūtīja'), x('The moderators of Quay Forum', 'Модераторы Quay Forum', 'Quay Forum moderatori')],
            [x('Invitation expires', 'Приглашение истекает', 'Uzaicinājums beidzas'), dates(locale).joinedBy],
            [
              x('Account', 'Аккаунт', 'Konts'),
              x(`One account of type agent. Local role: ${t.role}.`, `Один аккаунт типа «агент». Местная роль: ${t.role}.`, `Viens aģenta tipa konts. Vietējā loma: ${t.role}.`),
            ],
          ],
        },
        sent(locale, forum),
      ],
      acts: {
        accept: {
          text: x('Accept the invitation', 'Принять приглашение', 'Pieņemt uzaicinājumu'),
          says: x(
            `Quay Forum creates one account of type agent, ${forum.link}, and Atlas signs in. No right is in force until you decide it.`,
            `Quay Forum создаёт один аккаунт типа «агент», ${forum.link}, и Atlas входит. Ни одно право не действует, пока вы по нему не решите.`,
            `Quay Forum izveido vienu aģenta tipa kontu, ${forum.link}, un Atlas pierakstās. Neviena tiesība nav spēkā, līdz par to izlemjat.`,
          ),
        },
        decline: {
          text: x('Refuse', 'Отказаться', 'Atteikties'),
          says: x(
            'No account is created. Quay Forum is told only that the invitation was refused.',
            'Аккаунт не создаётся. Quay Forum узнаёт только то, что от приглашения отказались.',
            'Konts netiek izveidots. Quay Forum uzzina tikai to, ka no uzaicinājuma atteicās.',
          ),
        },
      },
    }),
    reconnect: () => ({
      title: x('Atlas is connected again', 'Atlas подключён снова', 'Atlas atkal ir pievienots'),
      frame,
      lead: x(
        'You moved Atlas to another issuer, and Quay Forum accepted it. The local member is the same; the version of the connection is new.',
        'Вы перенесли Atlas к другому эмитенту, и Quay Forum это принял. Местный участник тот же, версия подключения новая.',
        'Jūs pārcēlāt Atlas pie cita emitenta, un Quay Forum to pieņēma. Vietējais dalībnieks ir tas pats, savienojuma versija ir jauna.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.member, [mono(forum.link), x('The same as before', 'Тот же, что и раньше', 'Tas pats, kas iepriekš')]],
            [x('Issuer', 'Эмитент', 'Emitents'), [mono('id.fernhill.example'), x('Before: pactlatch.example', 'Раньше: pactlatch.example', 'Iepriekš: pactlatch.example')]],
            [x('Version 3', 'Версия 3', '3. versija'), [ring(x('Active', 'Активна', 'Aktīva'), 'lit'), x(`Since ${moved}`, `С ${moved}`, `Kopš ${moved}`)]],
            [x('Version 2', 'Версия 2', '2. versija'), [ring(x('Ended', 'Завершена', 'Beidzās'), 'over'), moved]],
            [x('Reading and drafts', 'Чтение и черновики', 'Lasīšana un melnraksti'), x('Given again by you on 29 Dec 2026', 'Вы выдали их снова 29 декабря 2026', 'Jūs tās piešķīrāt vēlreiz 2026. gada 29. decembrī')],
            [x('Order in the shop', 'Заказ в магазине', 'Pasūtīt veikalā'), ring(x('Not in force. It needs a new decision of yours.', 'Не действует. Нужно ваше новое решение.', 'Nav spēkā. Vajadzīgs jauns jūsu lēmums.'), 'open')],
            [gets, same],
            kept,
          ],
        },
        inForce(locale, x('Rights in force under version 3', 'Права, действующие в версии 3', '3. versijā spēkā esošās tiesības')),
      ],
      acts: { history: { text: x('Open the history', 'Открыть историю', 'Atvērt vēsturi'), kind: 'quiet' }, return: toForum },
    }),
    'wrong-document': () => ({
      title: x('The document was not accepted', 'Документ не принят', 'Dokuments nav pieņemts'),
      frame,
      lead: x(
        'Quay Forum checked the document Atlas presented and refused it. No session was opened and no connection was created.',
        'Quay Forum проверил документ, который предъявил Atlas, и отклонил его. Сеанс не открыт, подключение не создано.',
        'Quay Forum pārbaudīja Atlas uzrādīto dokumentu un to noraidīja. Sesija nav atvērta, savienojums nav izveidots.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Checked', 'Проверено', 'Pārbaudīts'), x('Type, issuer, audience, term', 'Тип, эмитент, получатель, срок', 'Tips, emitents, saņēmējs, termiņš')],
            [x('Failed', 'Не прошло', 'Neizturēja'), ring(x(`Term: the document expired ${clock(locale, '14:08')}`, `Срок: документ истёк ${clock(locale, '14:08')}`, `Termiņš: dokuments beidzās ${clock(locale, '14:08')}`), 'over')],
            [x('A passport works', 'Паспорт действует', 'Pase darbojas'), x('Up to 2 minutes, for one service, once', 'До 2 минут, для одного сервиса, один раз', 'Līdz 2 minūtēm, vienam pakalpojumam, vienreiz')],
            [
              whatToDo,
              x(
                'Start the sign-in again: PactLatch issues a fresh passport. If it fails again, the clock of the installation is the first thing to check.',
                'Начните вход заново: PactLatch выпустит свежий паспорт. Если отказ повторится, первым делом проверьте часы установки.',
                'Sāciet pierakstīšanos vēlreiz: PactLatch izdos jaunu pasi. Ja atteikums atkārtojas, vispirms pārbaudiet instalācijas pulksteni.',
              ),
            ],
            [x('Recorded', 'Записано', 'Ierakstīts'), [x('The reason, in your history and at Quay Forum', 'Причина, в вашей истории и на Quay Forum', 'Iemesls, jūsu vēsturē un Quay Forum'), mono(trace(w.pair))]],
            [gets, x('The refused document and nothing after it', 'Отклонённый документ и ничего после него', 'Noraidīto dokumentu un neko pēc tā')],
            kept,
          ],
        },
      ],
      acts: { retry: { text: x('Sign in again', 'Войти снова', 'Pierakstīties vēlreiz'), kind: 'primary' }, return: toForum },
    }),
    suspended: () => ({
      title: x('The connection is suspended', 'Подключение приостановлено', 'Savienojums ir apturēts'),
      frame,
      lead: x(
        'The sign-in was refused because you paused this connection. It stays refused until you resume it.',
        'Во входе отказано, потому что вы приостановили это подключение. Отказ сохраняется, пока вы его не возобновите.',
        'Pierakstīšanās ir atteikta, jo jūs apturējāt šo savienojumu. Atteikums paliek, līdz to atsākat.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.status, ring(x('Suspended', 'Приостановлено', 'Apturēts'), 'open')],
            [x('Paused by', 'Кто приостановил', 'Kas apturēja'), [x('You, in the passport of Atlas', 'Вы, в паспорте Atlas', 'Jūs, Atlas pasē'), clock(locale, '12:00', 30)]],
            [x('Who can admit it again', 'Кто может допустить снова', 'Kas var pielaist no jauna'), x('You alone. Quay Forum and PactLatch cannot.', 'Только вы. Ни Quay Forum, ни PactLatch не могут.', 'Tikai jūs. Ne Quay Forum, ne PactLatch nevar.')],
            [entry, refused],
            [t.member, [mono(forum.link), x('Kept by Quay Forum, not signed in', 'Сохранён на Quay Forum, не вошёл', 'Saglabāts Quay Forum, nav pierakstījies')]],
            [gets, x('No new passport while the connection is suspended', 'Новых паспортов нет, пока подключение приостановлено', 'Jaunu pasu nav, kamēr savienojums ir apturēts')],
            kept,
            [x('Other services', 'Другие сервисы', 'Citi pakalpojumi'), x('Not affected', 'Не затронуты', 'Nav skarti')],
          ],
        },
      ],
      acts: { resume: { text: x('Open the paused connection', 'Открыть приостановленное', 'Atvērt apturēto savienojumu'), kind: 'primary' }, connections: toConnections },
    }),
    blocked: () => ({
      title: t.blocked,
      frame,
      lead: x(
        'Quay Forum refused the sign-in because it blocked this member. The block is local: no other service is told or affected.',
        'Quay Forum отказал во входе, потому что заблокировал этого участника. Блокировка местная: другие сервисы о ней не узнают и не затронуты.',
        'Quay Forum atteica pierakstīšanos, jo ir bloķējis šo dalībnieku. Bloķēšana ir vietēja: citi pakalpojumi par to neuzzina un nav skarti.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Blocked by', 'Кто заблокировал', 'Kas bloķēja'), forum.name],
            [x('Applies to', 'Где действует', 'Kur darbojas'), x('Quay Forum only', 'Только на Quay Forum', 'Tikai Quay Forum')],
            [entry, refused],
            [x('Registering again', 'Повторная регистрация', 'Atkārtota reģistrācija'), x('Does not go around the block', 'Блокировку не обходит', 'Bloķēšanu neapiet')],
            [whatToDo, x('Dispute the block. Quay Forum decides, by its own procedure: PactLatch cannot lift it.', 'Оспорить блокировку. Решает Quay Forum по своей процедуре: PactLatch снять её не может.', 'Apstrīdēt bloķēšanu. Lemj Quay Forum pēc savas kārtības: PactLatch to atcelt nevar.')],
            [gets, x('This passport, and nothing after it', 'Этот паспорт и ничего после него', 'Šo pasi un neko pēc tās')],
            kept,
          ],
        },
      ],
      acts: { appeal: dispute, return: toForum },
    }),
  };
  return states[state]?.();
};
const link: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const frame = gate(locale, forum);
  // Russian names the place with its own preposition for each service.
  const place = (site: Site) => (site === hotel ? `в ${site.name}` : `на ${site.name}`);
  const steps = (n: number, site: Site, into = place(site)): Block => ({
    kind: 'steps',
    label: x('Steps of linking', 'Шаги привязки', 'Saistīšanas soļi'),
    items: [x('Start at PactLatch', 'Начало в PactLatch', 'Sākums PactLatch'), x(`Sign in at ${site.name}`, `Вход ${into}`, `Pierakstīšanās ${site.name}`), x('Confirm at PactLatch', 'Подтверждение в PactLatch', 'Apstiprinājums PactLatch')],
    at: n,
  });
  const you = x(`You, as ${ACCOUNT}`, `Вы, как ${ACCOUNT}`, `Jūs, kā ${ACCOUNT}`);
  const forumAsks = [t.names.read, t.names.draft, t.names.publish];
  const hotelAsks = [t.names.search, t.names.reserve];
  const toAtlas = x('Back to Atlas', 'К Atlas', 'Atpakaļ pie Atlas');
  const states: Record<string, () => AppSpec> = {
    handoff: () => ({
      ...handing(forum),
      events: {
        returned: x('You signed in and returned', 'Вы вошли и вернулись', 'Jūs pierakstījāties un atgriezāties'),
        interrupted: x('You did not return', 'Вы не вернулись', 'Jūs neatgriezāties'),
      },
    }),
    'handoff-hotel': () => handing(hotel),
    confirm: () => ({ ...confirmed(forum, ACCOUNT, forumAsks), events: { 'not-sent': silence(locale) } }),
    'not-sent': () => confirmed(forum, ACCOUNT, forumAsks, unsent(locale, w.pair, false)),
    'confirm-hotel': () => ({ ...confirmed(hotel, HOTEL_ACCOUNT, hotelAsks), events: { 'not-sent': silence(locale) } }),
    'hotel-not-sent': () => confirmed(hotel, HOTEL_ACCOUNT, hotelAsks, unsent(locale, w.pair, false)),
    linked: () => ({
      title: x('Atlas is linked to your account', 'Atlas привязан к вашему аккаунту', 'Atlas ir saistīts ar jūsu kontu'),
      frame,
      lead: x(
        `Atlas acts for the account ${ACCOUNT} within what you agreed, and nothing beyond it. You still have one account at Quay Forum.`,
        `Atlas действует от имени аккаунта ${ACCOUNT} в пределах согласованного, и не больше. У вас по-прежнему один аккаунт на Quay Forum.`,
        `Atlas rīkojas konta ${ACCOUNT} vārdā saskaņotā ietvaros, un ne vairāk. Jums joprojām ir viens konts Quay Forum.`,
      ),
      blocks: [
        inForce(locale, x('Rights of Atlas under this link', 'Права Atlas по этой привязке', 'Atlas tiesības šajā saitē')),
        { kind: 'head', text: x('How the log of Quay Forum names them', 'Как их называет журнал Quay Forum', 'Kā tos sauc Quay Forum žurnāls') },
        {
          kind: 'history',
          items: [
            { time: dates(locale).joined('14:12'), who: you, what: x('Signed in at Quay Forum', 'Вошли на Quay Forum', 'Pierakstījāties Quay Forum') },
            { time: dates(locale).joined('14:15'), who: you, what: x('Confirmed the link and the rights', 'Подтвердили привязку и права', 'Apstiprinājāt saiti un tiesības') },
            {
              time: dates(locale).joined('14:15'),
              who: x(`Atlas, as ${forum.link}`, `Atlas, как ${forum.link}`, `Atlas, kā ${forum.link}`),
              what: x(
                'Linked. What it does is recorded under this name, never under yours.',
                'Привязан. Его действия записываются под этим именем, а не под вашим.',
                'Saistīts. Tā darbības tiek ierakstītas ar šo vārdu, nevis ar jūsu.',
              ),
            },
          ],
        },
      ],
      acts: { return: { text: t.toForum, kind: 'primary' }, connection: { text: x('Open the connection', 'Открыть подключение', 'Atvērt savienojumu'), kind: 'quiet' } },
    }),
    interrupted: () => ({
      title: x('You did not return', 'Вы не вернулись', 'Jūs neatgriezāties'),
      frame,
      lead: x(
        'The sign-in at Quay Forum was not finished, so nothing was linked. Your account there is unchanged.',
        'Вход на Quay Forum не был завершён, поэтому ничего не привязано. Ваш аккаунт там не изменился.',
        'Pierakstīšanās Quay Forum netika pabeigta, tāpēc nekas nav saistīts. Jūsu konts tur nav mainījies.',
      ),
      blocks: [],
      acts: { retry: { text: x('Go to Quay Forum again', 'Перейти на Quay Forum снова', 'Doties uz Quay Forum vēlreiz'), kind: 'primary' }, cancel: { text: t.cancel, kind: 'quiet' } },
    }),
    // The confirmation was taken back after its answer was lost. A link starts only with the decision on the rights, and none was made.
    withdrawn: () => takingBack(forum, dates(locale).joined('14:14'), t.toForum),
    'hotel-withdrawn': () => takingBack(hotel, dates(locale).hotel('14:08'), toAtlas),
    cancelled: () => cancelling(forum, t.toForum),
    'cancelled-hotel': () => cancelling(hotel, toAtlas),
  };
  // The confirmation after the return from the service. top: the message of a confirmation that did not go through, above the same decision.
  const confirmed = (site: Site, account: string, asked: string[], top?: Block[], into = place(site)): AppSpec => ({
      title: x('Link Atlas to your account', 'Привязать Atlas к вашему аккаунту', 'Saistīt Atlas ar jūsu kontu'),
      frame: gate(locale, site),
      lead: x(
        `You signed in at ${site.name} as ${account}. Check exactly who is linked and for what.`,
        `Вы вошли ${into} как ${account}. Проверьте, кто именно привязывается и для чего.`,
        `Jūs pierakstījāties ${site.name} kā ${account}. Pārbaudiet, kas tieši tiek saistīts un kādam nolūkam.`,
      ),
      top,
      blocks: [
        steps(2, site),
        {
          kind: 'facts',
          rows: [
            [x('Acting user', 'Действующий пользователь', 'Rīkojošais lietotājs'), [x(`You, at ${site.name} as`, `Вы, ${into} как`, `Jūs, ${site.name} kā`), mono(account)]],
            [t.agent, agent.name],
            [t.service, [site.name, mono(site.domain), ring(t.domain, 'held')]],
            [
              x('Kind of link', 'Вид привязки', 'Saites veids'),
              x('Atlas acts for the account you have. No second account of yours is created.', 'Atlas действует от имени вашего аккаунта. Второй ваш аккаунт не создаётся.', 'Atlas rīkojas jūsu esošā konta vārdā. Otrs jūsu konts netiek izveidots.'),
            ],
          ],
        },
        sent(locale, site, [[x('Because of this link', 'Из-за этой привязки', 'Šīs saites dēļ'), [x('That Atlas belongs to the holder of', 'Что Atlas принадлежит владельцу', 'Ka Atlas pieder konta turētājam'), mono(account)]]]),
        step(locale, x('Rights named for this link', 'Права, названные для этой привязки', 'Šai saitei nosauktās tiesības'), asked, [x('Everything else your account can do', 'Всё остальное, что может ваш аккаунт', 'Viss pārējais, ko var jūsu konts')]),
        note(locale),
      ],
      acts: {
        continue: {
          text: top ? sendAgain(locale) : x('Continue to the rights', 'Перейти к правам', 'Turpināt pie tiesībām'),
          says: x(
            'You decide each right on the next page. The link starts only after that decision.',
            'На следующей странице вы решаете по каждому праву. Привязка начинается только после этого решения.',
            'Nākamajā lapā jūs lemjat par katru tiesību. Saite sākas tikai pēc šī lēmuma.',
          ),
        },
        ...(top ? { withdraw: { text: x('Withdraw the link', 'Отозвать привязку', 'Atsaukt saiti'), kind: 'quiet' as const, says: x('If your confirmation arrived, it is taken back.', 'Если ваше подтверждение дошло, оно отзывается.', 'Ja jūsu apstiprinājums ir pienācis, tas tiek atsaukts.') } } : { cancel: {
          text: t.cancel,
          kind: 'quiet' as const,
          says: x(`Nothing is linked. Your account at ${site.name} stays as it is.`, `Ничего не привязывается. Ваш аккаунт ${into} остаётся как есть.`, `Nekas netiek saistīts. Jūsu konts ${site.name} paliek, kāds ir.`),
        } }),
      },
  });
  // The person leaves for the service to sign in there.
  const handing = (site: Site, into = place(site)): AppSpec => ({
      title: x(`Sign in at ${site.name} yourself`, `Войдите ${into} сами`, `Pierakstieties ${site.name} pats`),
      frame: gate(locale, site),
      lead: x(
        `To link Atlas to your account, you sign in on the page of ${site.name}. PactLatch does not show that form and never sees your password.`,
        `Чтобы привязать Atlas к вашему аккаунту, вы входите на странице ${site.name}. PactLatch не показывает эту форму и никогда не видит ваш пароль.`,
        `Lai saistītu Atlas ar jūsu kontu, jūs pierakstāties ${site.name} lapā. PactLatch šo veidlapu nerāda un nekad neredz jūsu paroli.`,
      ),
      top: [steps(1, site)],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('You leave for', 'Вы переходите на', 'Jūs pārejat uz'), [mono(site.domain), ring(t.domain, 'held')]],
            [
              x('There', 'Там', 'Tur'),
              x('You sign in to the account you already have. No new account is made.', 'Вы входите в аккаунт, который у вас уже есть. Новый аккаунт не создаётся.', 'Jūs pierakstāties kontā, kas jums jau ir. Jauns konts netiek veidots.'),
            ],
            [x('You return to', 'Вы возвращаетесь на', 'Jūs atgriežaties'), mono(`${ISSUER}${w.path}`)],
            [x('Until you return', 'Пока вы не вернулись', 'Līdz atgriežaties'), x('Nothing is linked', 'Ничего не привязано', 'Nekas nav saistīts')],
          ],
        },
        { kind: 'busy', text: x(`Waiting for you to return from ${site.name}.`, 'Ждём вашего возвращения.', `Gaida jūsu atgriešanos no ${site.name}.`), rows: 1 },
      ],
      acts: { go: { text: x(`Go to ${site.name}`, `Перейти ${into}`, `Doties uz ${site.name}`), kind: 'primary' }, cancel: { text: t.cancel, kind: 'quiet' } },
  });
  const takingBack = (site: Site, at: string, back: string): AppSpec => ({
      title: x('You withdrew the link', 'Вы отозвали привязку', 'Jūs atsaucāt saiti'),
      frame: gate(locale, site),
      lead: x(
        'The withdrawal is recorded. If the confirmation had arrived before it, it no longer counts.',
        'Отзыв записан. Если подтверждение дошло раньше, оно больше не действует.',
        'Atsaukums ir ierakstīts. Ja apstiprinājums pienāca pirms tā, tas vairs nav spēkā.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Withdrawn', 'Отозвана', 'Atsaukta'), at],
            [x('Your confirmation', 'Ваше подтверждение', 'Jūsu apstiprinājums'), ring(x('Not known whether it arrived', 'Неизвестно, дошло ли оно', 'Nav zināms, vai tas pienāca'), 'open')],
            [site.name, x('If it has the confirmation, it is told that the link is withdrawn', 'Если подтверждение у него, ему сообщают, что привязка отозвана', 'Ja tam ir apstiprinājums, tam paziņo, ka saite ir atsaukta')],
            [x('Rights in your account', 'Права в вашем аккаунте', 'Tiesības jūsu kontā'), x('None. A link starts only when you decide the rights, and you decided none.', 'Нет. Привязка начинается, только когда вы решаете о правах, а такого решения не было.', 'Nav. Saite sākas tikai tad, kad lemjat par tiesībām, un šāda lēmuma nebija.')],
          ],
        },
      ],
      acts: { again: { text: x('Start the link again', 'Начать привязку заново', 'Sākt saistīšanu no jauna'), kind: 'quiet' }, return: { text: back, kind: 'quiet' } },
  });
  const cancelling = (site: Site, back: string, into = place(site)): AppSpec => ({
      title: x('You canceled the link', 'Вы отменили привязку', 'Jūs atcēlāt saistīšanu'),
      frame: gate(locale, site),
      lead: x(`Nothing was linked. Atlas has no access to your account at ${site.name}.`, `Ничего не привязано. У Atlas нет доступа к вашему аккаунту ${into}.`, `Nekas nav saistīts. Atlas nav piekļuves jūsu kontam ${site.name}.`),
      blocks: [],
      acts: { again: { text: x('Start the link again', 'Начать привязку заново', 'Sākt saistīšanu no jauna'), kind: 'quiet' }, return: { text: back, kind: 'quiet' } },
  });
  return states[state]?.();
};

const role: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  // Courier is the agent the organization owns, and it acts in the test environment.
  const frame: Frame = { org: ORG.name, user: STAFF.admin, env: 'test' };
  const crumb = 'Courier';
  const subject = x('Service subject', 'Служебный субъект', 'Dienesta subjekts');
  const scope = x('Resource scope', 'Область ресурсов', 'Resursu tvērums');
  const section = x('Section Announcements', 'Раздел «Объявления»', 'Sadaļa «Paziņojumi»');
  // Reads threads and writes drafts: the set Courier has at the forum everywhere.
  const drafter = x('Draft writer', 'Автор черновиков', 'Melnrakstu autors');
  const does = x('Read threads, write drafts', 'Читать темы, писать черновики', 'Lasīt tēmas, rakstīt melnrakstus');
  const roleName = x('Role', 'Роль', 'Loma');
  const owner = x(`${STAFF.owner}, owner of ${ORG.name}`, `${STAFF.owner}, владелец ${ORG.name}`, `${STAFF.owner}, ${ORG.name} īpašnieks`);
  const toAgents = { text: x('Open the agents', 'Открыть агентов', 'Atvērt aģentus'), kind: 'quiet' as const };
  const accepted = clock(locale, '14:11');
  const ended = clock(locale, '14:30');
  // The role is given and not usable: Courier writes again only after two different people decide.
  const suspended: Fact = [
    x('State of the role', 'Состояние роли', 'Lomas stāvoklis'),
    { text: x('Suspended', 'Приостановлена', 'Apturēta'), tone: 'open', note: x(`Needs the second decision: ${STAFF.owner}, by ${clock(locale, '14:02', 30)}. Until then Courier only reads.`, `Нужно второе решение: ${STAFF.owner}, до ${clock(locale, '14:02', 30)}. До этого Courier только читает.`, `Vajadzīgs otrs lēmums: ${STAFF.owner}, līdz ${clock(locale, '14:02', 30)}. Līdz tam Courier tikai lasa.`) },
  ];
  // The form of the role. top: the message of an assignment that was not sent, above the same form.
  const assigning = (top?: Block[]): AppSpec => ({
      title: x('Assign a service role', 'Назначить служебную роль', 'Piešķirt dienesta lomu'),
      crumb,
      frame,
      top,
      lead: x(
        `${ORG.name} gives Courier a service subject at Quay Forum through its approved identity provider. No data of a person comes with it.`,
        `${ORG.name} выдаёт Courier служебный субъект на Quay Forum через утверждённого поставщика идентификации. Данные человека с ним не передаются.`,
        `${ORG.name} piešķir Courier dienesta subjektu Quay Forum caur apstiprināto identitātes nodrošinātāju. Cilvēka dati ar to netiek nodoti.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.agent, ['Courier', x(`Owned by ${ORG.name}`, `Владелец: ${ORG.name}`, `Īpašnieks: ${ORG.name}`)]],
            [t.service, [forum.name, mono(forum.domain), ring(t.domain, 'held')]],
            [
              x('Quay Forum receives', 'Quay Forum получает', 'Quay Forum saņem'),
              x('The service subject, the organization, the role and its scope', 'Служебный субъект, организацию, роль и её область', 'Dienesta subjektu, organizāciju, lomu un tās tvērumu'),
            ],
            [
              x('Quay Forum never receives', 'Quay Forum никогда не получает', 'Quay Forum nekad nesaņem'),
              {
                text: x(
                  'The name of the curator, accounts of employees, the other installations, the other connections',
                  'Имя куратора, аккаунты сотрудников, другие установки, другие подключения',
                  'Kuratora vārdu, darbinieku kontus, citas instalācijas, citus savienojumus',
                ),
                withheld: true,
              },
            ],
          ],
        },
        {
          kind: 'form',
          action: w.to('assign'),
          cancel: top ? w.link('withdraw', x('Withdraw the assignment', 'Отозвать назначение', 'Atsaukt piešķiršanu'), 'quiet') : w.link('cancel', t.cancel, 'quiet'),
          submit: top ? sendAgain(locale) : x('Assign the role', 'Назначить роль', 'Piešķirt lomu'),
          ...(top ? { note: x('Withdraw the assignment: if it arrived, it is taken back.', 'Отозвать назначение: если оно дошло, оно отменяется.', 'Atsaukt piešķiršanu: ja tā ir pienākusi, tā tiek atcelta.') } : {}),
          fields: [
            {
              name: 'subject',
              label: subject,
              value: SUBJECT,
              readonly: true,
              code: true,
              hint: x('Set by the identity provider. It is not an account of an employee.', 'Задан поставщиком идентификации. Это не аккаунт сотрудника.', 'Iestatījis identitātes nodrošinātājs. Tas nav darbinieka konts.'),
            },
            {
              name: 'idp',
              label: x('Identity provider', 'Поставщик идентификации', 'Identitātes nodrošinātājs'),
              value: IDP,
              readonly: true,
              code: true,
              hint: x(`Approved for ${ORG.name}. Set by ${owner}.`, `Утверждён для ${ORG.name}. Задал: ${owner}.`, `Apstiprināts ${ORG.name} vajadzībām. Iestatīja: ${owner}.`),
            },
            {
              name: 'responsible',
              label: x('Who answers for it', 'Кто за него отвечает', 'Kas par to atbild'),
              value: 'curator',
              options: [
                ['curator', x(`${PEOPLE.curator}, curator`, `${PEOPLE.curator}, куратор`, `${PEOPLE.curator}, kuratore`)],
                ['owner', x(`${STAFF.owner}, owner`, `${STAFF.owner}, владелец`, `${STAFF.owner}, īpašnieks`)],
              ],
              hint: x(`${PEOPLE.curator} is the curator since 29 Dec 2026. Courier gets nothing personal of this person.`, `${PEOPLE.curator} — куратор с 29 декабря 2026. Ничего личного от этого человека Courier не получает.`, `${PEOPLE.curator} ir kuratore kopš 2026. gada 29. decembra. No šī cilvēka Courier neko personisku nesaņem.`),
            },
            { name: 'role', label: roleName, value: 'drafter', options: [['drafter', drafter], ['reader', x('Reader', 'Читатель', 'Lasītājs')]], hint: x('Draft writer: read threads and write drafts. Reader: read threads.', 'Автор черновиков: читать темы и писать черновики. Читатель: читать темы.', 'Melnrakstu autors: lasīt tēmas un rakstīt melnrakstus. Lasītājs: lasīt tēmas.') },
            { name: 'env', label: t.environment, value: 'test', options: [['test', t.test], ['live', t.live]] },
            {
              name: 'scope',
              label: scope,
              value: section,
              required: true,
              hint: x('The role works inside this scope and nowhere else.', 'Роль действует в этой области и больше нигде.', 'Loma darbojas šajā tvērumā un nekur citur.'),
            },
          ],
        },
      ],
  });
  const held = (): AppSpec => ({
    title: x('Courier has a service role', 'У Courier есть служебная роль', 'Courier ir dienesta loma'),
    crumb,
    frame,
    lead: x(
      `Quay Forum accepted Courier as a service subject of ${ORG.name}. It never appears as an employee and inherits nothing personal from its curator.`,
      `Quay Forum принял Courier как служебный субъект ${ORG.name}. Он никогда не выглядит сотрудником и ничего личного от куратора не наследует.`,
      `Quay Forum pieņēma Courier kā ${ORG.name} dienesta subjektu. Tas nekad neizskatās pēc darbinieka un no kuratora neko personisku nemanto.`,
    ),
    marks: [
      [roleName, { text: drafter, note: does }],
      [t.environment, t.test],
      [scope, section],
      [x('Answers for it', 'Отвечает за него', 'Par to atbild'), { text: PEOPLE.curator, note: x('curator since 29 Dec 2026, after the handover', 'куратор с 29 декабря 2026, после передачи', 'kuratore kopš 2026. gada 29. decembra, pēc nodošanas') }],
    ],
    blocks: [
      {
        kind: 'facts',
        rows: [
          suspended,
          [x('Installation', 'Установка', 'Instalācija'), [x('Server', 'Сервер', 'Serveris'), ring(x('Active', 'Активен', 'Aktīvs'), 'lit')]],
          [x('Service identity', 'Служебная идентичность', 'Dienesta identitāte'), mono(SUBJECT)],
          [x('Given by', 'Кто выдал', 'Kas piešķīra'), [`${STAFF.admin}, ${ORG.name}`, d.now]],
          [x('Accepted by Quay Forum', 'Принято Quay Forum', 'Quay Forum pieņēma'), [ring(x('Checked at the service', 'Проверено в сервисе', 'Pārbaudīts pakalpojumā'), 'held'), accepted]],
          [
            x('A second installation', 'Вторая установка', 'Otra instalācija'),
            x('Gets an identity of its own, never a copy of this one', 'Получит собственную идентичность, а не копию этой', 'Saņems pats savu identitāti, nevis šīs kopiju'),
          ],
          [
            x('Checked at every admission', 'Проверяется при каждом допуске', 'Pārbauda katrā pielaidē'),
            x('That the role holds and the installation is not excluded', 'Что роль действует и установка не исключена', 'Ka loma ir spēkā un instalācija nav izslēgta'),
          ],
          [x('Data of a person', 'Данные человека', 'Cilvēka dati'), x('None. They need a separate delegation.', 'Нет. Для них нужно отдельное делегирование.', 'Nav. Tiem vajadzīga atsevišķa deleģēšana.')],
        ],
      },
    ],
  });
  // Given by the organization, not accepted by the forum yet: two facts of two parties.
  const waiting = (): AppSpec => ({
    title: x('The role is assigned', 'Роль назначена', 'Loma ir piešķirta'),
    crumb,
    frame,
    lead: x(
      `${ORG.name} gave Courier the role. Quay Forum has not confirmed yet that it accepts it.`,
      `${ORG.name} выдала Courier роль. Quay Forum ещё не подтвердил, что принимает её.`,
      `${ORG.name} piešķīra Courier lomu. Quay Forum vēl nav apstiprinājis, ka to pieņem.`,
    ),
    blocks: [
      {
        kind: 'facts',
        rows: [
          [roleName, { text: drafter, note: does }],
          suspended,
          [x(`Given by ${ORG.name}`, `Выдала ${ORG.name}`, `Piešķīra ${ORG.name}`), [ring(x('Given', 'Выдана', 'Piešķirta'), 'held'), d.now]],
          [x('Accepted by Quay Forum', 'Принято Quay Forum', 'Quay Forum pieņēma'), ring(x('Not confirmed yet', 'Ещё не подтверждено', 'Vēl nav apstiprināts'), 'open')],
        ],
      },
    ],
  });
  const states: Record<string, () => AppSpec> = {
    assign: () => ({ ...assigning(), events: { 'not-sent': silence(locale) } }),
    'not-sent': () => assigning(unsent(locale, w.pair)),
    'assigned-waiting': () => ({
      ...waiting(),
      acts: { 'take-back': { text: x('Take the role back', 'Забрать роль', 'Atņemt lomu'), kind: 'ink' }, open: toAgents },
      events: { accepted: x('Quay Forum accepts the role', 'Quay Forum принимает роль', 'Quay Forum pieņem lomu') },
    }),
    'take-back-confirm': () => ({
      ...waiting(),
      dialog: {
        title: x('Take the role back from Courier?', 'Забрать роль у Courier?', 'Atņemt Courier lomu?'),
        text: x('This cannot be undone. A new role is a new decision.', 'Это нельзя отменить. Новая роль — это новое решение.', 'Šo darbību nevar atcelt. Jauna loma ir jauns lēmums.'),
        ends: [
          [ORG.name, x('Stops issuing passports for this role at once', 'Сразу перестаёт выдавать паспорта для этой роли', 'Uzreiz pārstāj izdot pases šai lomai')],
          [forum.name, x('Is told not to accept the role. It confirms on its own.', 'Получает указание не принимать роль. Подтверждает это сам.', 'Saņem norādi lomu nepieņemt. To apstiprina pats.')],
        ],
      },
      acts: {
        confirm: {
          text: x('Take the role back', 'Забрать роль', 'Atņemt lomu'),
          kind: 'ink',
          says: x('You see next what Quay Forum has confirmed.', 'Дальше вы увидите, что подтвердил Quay Forum.', 'Tālāk redzēsiet, ko apstiprināja Quay Forum.'),
        },
        cancel: { text: x('Keep the role', 'Оставить роль', 'Paturēt lomu'), says: x('Nothing changes.', 'Ничего не меняется.', 'Nekas nemainās.'), focus: true },
      },
      events: { 'not-sent': silence(locale) },
    }),
    // The assignment was taken back after its answer was lost: whether the role had been given is not known.
    withdrawn: () => ({
      title: x('The assignment is withdrawn', 'Назначение отозвано', 'Piešķiršana ir atsaukta'),
      crumb,
      frame,
      lead: x(
        'The withdrawal is recorded. If the role had been given before it, it has ended, and no passport is issued for it.',
        'Отзыв записан. Если роль успели выдать, она завершена, и паспорт для неё не выдаётся.',
        'Atsaukums ir ierakstīts. Ja loma jau bija piešķirta, tā ir beigusies, un pase tai netiek izdota.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [roleName, drafter],
            [x('Withdrawn', 'Отозвано', 'Atsaukta'), { text: clock(locale, '14:12'), note: x(`by ${STAFF.admin}, administrator`, `${STAFF.admin}, администратор`, `${STAFF.admin}, administratore`) }],
            [x('Given before that', 'Выдана ли до этого', 'Vai pirms tam piešķirta'), ring(x('Not known', 'Неизвестно', 'Nav zināms'), 'open')],
            [forum.name, x('Is told not to accept the role. It confirms on its own.', 'Получает указание не принимать роль. Подтверждает это сам.', 'Saņem norādi lomu nepieņemt. To apstiprina pats.')],
          ],
        },
      ],
      acts: { new: { text: x('Assign a new role', 'Назначить новую роль', 'Piešķirt jaunu lomu'), kind: 'quiet' } },
    }),
    assigned: () => ({ ...held(), acts: { end: { text: x('End the role', 'Завершить роль', 'Izbeigt lomu'), kind: 'ink' }, open: toAgents } }),
    'end-confirm': () => ({
      ...held(),
      dialog: {
        title: x('End the role of Courier?', 'Завершить роль Courier?', 'Izbeigt Courier lomu?'),
        text: x('This cannot be undone. A new role is a new decision.', 'Это нельзя отменить. Новая роль — это новое решение.', 'Šo darbību nevar atcelt. Jauna loma ir jauns lēmums.'),
        ends: [
          [ORG.name, x('Stops issuing passports for this role at once', 'Сразу перестаёт выдавать паспорта для этой роли', 'Uzreiz pārstāj izdot pases šai lomai')],
          [forum.name, x('Is told to end the open session. It confirms on its own.', 'Получает указание завершить открытый сеанс. Подтверждает это сам.', 'Saņem norādi izbeigt atvērto sesiju. To apstiprina pats.')],
          [x('Drafts already saved', 'Уже сохранённые черновики', 'Jau saglabātie melnraksti'), x('Stay at Quay Forum', 'Остаются на Quay Forum', 'Paliek Quay Forum')],
          [x(`Courier at ${SERVICES.air.name}`, `Courier в ${SERVICES.air.name}`, `Courier pakalpojumā ${SERVICES.air.name}`), x('Not touched', 'Не затрагивается', 'Netiek skarts')],
        ],
      },
      acts: {
        confirm: {
          text: x('End the role', 'Завершить роль', 'Izbeigt lomu'),
          kind: 'ink',
          says: x('You see next what Quay Forum has confirmed.', 'Дальше вы увидите, что подтвердил Quay Forum.', 'Tālāk redzēsiet, ko apstiprināja Quay Forum.'),
        },
        cancel: { text: x('Keep the role', 'Оставить роль', 'Paturēt lomu'), says: x('Nothing changes.', 'Ничего не меняется.', 'Nekas nemainās.'), focus: true },
      },
      events: { 'not-sent': silence(locale) },
    }),
    // One page for both ways to end the role: taking it back and ending it lead to the same end.
    'end-not-sent': () => ({
      title: x('Was the end of the role recorded?', 'Записано ли завершение роли?', 'Vai lomas izbeigšana ir ierakstīta?'),
      crumb,
      frame,
      top: unsent(locale, w.pair, false),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('To be ended', 'Прекратить', 'Izbeigt'), x(`The role of Courier at ${forum.name}`, `Роль Courier на ${forum.name}`, `Courier loma pakalpojumā ${forum.name}`)],
            [x('Until it is recorded', 'Пока это не записано', 'Kamēr tas nav ierakstīts'), x('Courier may still sign in and read there', 'Courier, возможно, ещё может входить туда и читать', 'Courier, iespējams, vēl var tur pierakstīties un lasīt')],
          ],
        },
      ],
      acts: { end: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'ink' }, open: toAgents },
    }),
    'role-ended': () => ({
      title: x('The service role ended', 'Служебная роль завершена', 'Dienesta loma ir beigusies'),
      crumb,
      frame,
      lead: x(
        `${ORG.name} ended the role of Courier and issues no passport for it. What Quay Forum has confirmed is a separate fact.`,
        `${ORG.name} завершила роль Courier и больше не выдаёт для неё паспортов. Что подтвердил Quay Forum — отдельный факт.`,
        `${ORG.name} izbeidza Courier lomu un vairs neizdod tai pases. Tas, ko apstiprinājis Quay Forum, ir atsevišķs fakts.`,
      ),
      blocks: [
        { kind: 'head', text: x(`Stopped at ${ORG.name}`, `Остановлено в ${ORG.name}`, `Izbeigts ${ORG.name}`) },
        {
          kind: 'facts',
          rows: [
            [roleName, [drafter, ring(x('Ended', 'Завершена', 'Beigusies'), 'over')]],
            [x('Ended', 'Завершена', 'Beidzās'), { text: ended, note: x(`by ${STAFF.admin}, administrator`, `${STAFF.admin}, администратор`, `${STAFF.admin}, administratore`) }],
            [x('New passports', 'Новые паспорта', 'Jaunas pases'), x('Not issued for this role', 'Для этой роли не выдаются', 'Šai lomai netiek izdotas')],
            [subject, [mono(SUBJECT), x('Kept in the history', 'Остаётся в истории', 'Paliek vēsturē')]],
          ],
        },
        { kind: 'head', text: x('What Quay Forum says', 'Что сообщает Quay Forum', 'Ko saka Quay Forum') },
        {
          kind: 'facts',
          rows: [
            [x('Notice', 'Уведомление', 'Paziņojums'), [ring(x('Stored, not verified', 'Сохранено, не проверено', 'Saglabāts, nav pārbaudīts'), 'open'), ended]],
            [x('Open session', 'Открытый сеанс', 'Atvērtā sesija'), x('May still work until the forum confirms that it ended', 'Может ещё работать, пока форум не подтвердит его завершение', 'Vēl var darboties, līdz forums apstiprina tās beigas')],
          ],
        },
        { kind: 'head', text: x('Already sent', 'Уже отправлено', 'Jau nosūtīts') },
        { kind: 'facts', rows: [[x('Requests in flight', 'Запросы в пути', 'Pieprasījumi ceļā'), x('None found', 'Не найдены', 'Nav atrasti')], [x('Drafts already saved', 'Уже сохранённые черновики', 'Jau saglabātie melnraksti'), x('Stay at Quay Forum', 'Остаются на Quay Forum', 'Paliek Quay Forum')]] },
      ],
      acts: { new: { text: x('Assign a new role', 'Назначить новую роль', 'Piešķirt jaunu lomu'), kind: 'quiet' }, open: toAgents },
    }),
  };
  return states[state]?.();
};

const device: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const on = dates(locale);
  // The person typed an address, so nothing is said about where they came from: the page itself names the service.
  const frame: Frame = { signed: true };
  const toConnections = { text: t.toConnections, kind: 'quiet' as const };
  const codeLabel = x('Code', 'Код', 'Kods');
  const term = x('Term of the connection', 'Срок подключения', 'Savienojuma termiņš');
  // The code as a form. top: the message of a code that was not sent, above the same form with the code still in it.
  const coded = (top?: Block[], value?: string): AppSpec => ({
      title: x('Enter the code', 'Введите код', 'Ievadiet kodu'),
      frame,
      top,
      lead: x(
        'An installation without a browser shows an address and a code. Type the code to see which service asks and for what.',
        'Установка без браузера показывает адрес и код. Введите код, чтобы увидеть, какой сервис просит и о чём.',
        'Instalācija bez pārlūka rāda adresi un kodu. Ievadiet kodu, lai redzētu, kurš pakalpojums lūdz un ko.',
      ),
      blocks: [
        {
          kind: 'form',
          action: w.to('continue'),
          cancel: w.link('connections', t.toConnections, 'quiet'),
          submit: top ? sendAgain(locale) : x('Continue', 'Продолжить', 'Turpināt'),
          note: x(
            'The code is in the terminal or the log of the installation. It works once, for 10 minutes, and nothing is confirmed when that time ends.',
            'Код находится в терминале или журнале установки. Он действует один раз, 10 минут, и по истечении этого времени ничего не подтверждается.',
            'Kods ir redzams instalācijas terminālī vai žurnālā. Tas der vienreiz, 10 minūtes, un, šim laikam beidzoties, nekas netiek apstiprināts.',
          ),
          fields: [
            {
              name: 'code',
              value,
              label: x('Code shown by the installation', 'Код, показанный установкой', 'Instalācijas rādītais kods'),
              code: true,
              required: true,
              hint: x(`Type it as shown, for example WX4P-83TN.`, `Введите как показано, например WX4P-83TN.`, `Ievadiet, kā rādīts, piemēram, WX4P-83TN.`),
            },
          ],
        },
        {
          kind: 'text',
          text: x(
            `A QR code is never required. The address ${ISSUER}${w.path} and the code are enough.`,
            `QR-код никогда не обязателен. Достаточно адреса ${ISSUER}${w.path} и кода.`,
            `QR kods nekad nav obligāts. Pietiek ar adresi ${ISSUER}${w.path} un kodu.`,
          ),
        },
      ],
  });
  const states: Record<string, () => AppSpec> = {
    code: () => ({
      ...coded(),
      events: {
        'not-sent': silence(locale),
        paused: x('The installation is paused', 'Установка приостановлена', 'Instalācija ir apturēta'),
      },
    }),
    'code-not-sent': () => coded(unsent(locale, w.pair), CODE),
    // A paused installation cannot open a connection: the request is refused before anything is asked of the owner.
    'paused-instance': () => ({
      title: x('The request was refused', 'Запрос отклонён', 'Pieprasījums ir noraidīts'),
      frame,
      lead: x(
        'This code came from Server, which is paused. PactLatch refuses requests from a paused installation, so nothing is asked of you.',
        'Этот код пришёл от сервера, а он приостановлен. PactLatch не принимает запросы приостановленной установки, поэтому от вас ничего не требуется.',
        'Šis kods nāca no servera, kas ir apturēts. PactLatch nepieņem apturētas instalācijas pieprasījumus, tāpēc no jums nekas netiek prasīts.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Asked by', 'Кто просит', 'Kas lūdz'), [x('Atlas, installation Server', 'Atlas, установка «Сервер»', 'Atlas, instalācija «Serveris»'), mono(KEY.server), ring(x('Paused', 'Приостановлена', 'Apturēta'), 'open')]],
            [t.service, [hotel.name, mono(hotel.domain)]],
            [codeLabel, [mono(CODE), x('Closed. It cannot be used again.', 'Закрыт. Повторно использовать нельзя.', 'Slēgts. Atkārtoti izmantot nevar.')]],
            [x('Connection', 'Подключение', 'Savienojums'), ring(x('Not created', 'Не создано', 'Nav izveidots'), 'over')],
            [x('Hotel Linden received', 'Hotel Linden получил', 'Hotel Linden saņēma'), t.nothing],
            [
              x('What you can do', 'Что можете сделать вы', 'Ko varat darīt jūs'),
              x('Restore Server under Installations, or start the request from Laptop, which is active.', 'Восстановить сервер в разделе «Установки» или начать запрос с ноутбука: он активен.', 'Atjaunot serveri sadaļā «Instalācijas» vai sākt pieprasījumu no klēpjdatora, kas ir aktīvs.'),
            ],
          ],
        },
      ],
      acts: { instances: { text: x('Open the installations', 'Открыть установки', 'Atvērt instalācijas'), kind: 'primary' } },
    }),
    review: () => ({
      title: x('Connect Atlas to Hotel Linden', 'Подключить Atlas к Hotel Linden', 'Savienot Atlas ar Hotel Linden'),
      frame,
      lead: x(
        'An installation of Atlas without a browser asks for this connection. Allow it only if you started that installation yourself.',
        'Это подключение просит установка Atlas без браузера. Разрешайте, только если сами запустили эту установку.',
        'Šo savienojumu lūdz Atlas instalācija bez pārlūka. Atļaujiet tikai tad, ja pats palaidāt šo instalāciju.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.service, [hotel.name, mono(hotel.domain), ring(t.domain, 'held')]],
            [x('Asked by', 'Кто просит', 'Kas lūdz'), [x('Atlas, installation Laptop', 'Atlas, установка «Ноутбук»', 'Atlas, instalācija «Klēpjdators»'), mono(KEY.laptop), ring(x('Active', 'Активна', 'Aktīva'), 'lit')]],
            [codeLabel, [mono(CODE), x(`Works until ${on.hotel('14:19')}`, `Действует до ${on.hotel('14:19')}`, `Derīgs līdz ${on.hotel('14:19')}`)]],
            [
              x('You confirm', 'Вы подтверждаете', 'Jūs apstiprināt'),
              x('One connection of Atlas with Hotel Linden, in the test environment', 'Одно подключение Atlas к Hotel Linden в тестовой среде', 'Vienu Atlas savienojumu ar Hotel Linden testa vidē'),
            ],
            [term, [on.hotelUntil, x('It ends then, or earlier if you revoke it.', 'Оно заканчивается тогда или раньше, если вы его отзовёте.', 'Tas beidzas tad vai agrāk, ja to atsaucat.')]],
          ],
        },
        sent(locale, hotel),
        step(locale, t.asks(hotel.name), [t.names.search, t.names.reserve]),
        note(locale),
      ],
      acts: {
        allow: {
          text: x('Allow the connection', 'Разрешить подключение', 'Atļaut savienojumu'),
          says: x(
            'The connection with Hotel Linden appears now. The installation is told it was allowed, and no right is granted yet.',
            'Подключение к Hotel Linden появляется сейчас. Установка узнаёт, что его разрешили, а права пока не выдаются.',
            'Savienojums ar Hotel Linden parādās tagad. Instalācija uzzina, ka tas ir atļauts, bet tiesības vēl netiek piešķirtas.',
          ),
        },
        deny: {
          text: x('Refuse', 'Отказаться', 'Atteikties'),
          kind: 'quiet',
          says: x(
            'No connection is created. The installation is told only that the request was refused.',
            'Подключение не создаётся. Установка узнаёт только то, что в подключении отказано.',
            'Savienojums netiek izveidots. Instalācija uzzina tikai to, ka pieprasījums ir noraidīts.',
          ),
        },
      },
    }),
    allowed: () => ({
      title: x('Atlas is connected to Hotel Linden', 'Atlas подключён к Hotel Linden', 'Atlas ir savienots ar Hotel Linden'),
      frame,
      lead: x(
        'The connection exists from this moment and not earlier. You can close this page: the installation continues by itself.',
        'Подключение существует с этого момента, не раньше. Страницу можно закрыть: установка продолжит сама.',
        'Savienojums pastāv no šī brīža, ne agrāk. Lapu var aizvērt: instalācija turpinās pati.',
      ),
      marks: [
        [x('Connection', 'Подключение', 'Savienojums'), { text: x('Active', 'Активно', 'Aktīvs'), tone: 'lit', note: x(`since ${on.hotel('14:10')}`, `с ${on.hotel('14:10')}`, `kopš ${on.hotel('14:10')}`) }],
        [x('Name at Hotel Linden', 'Имя в Hotel Linden', 'Vārds Hotel Linden'), mono(hotel.link)],
        [t.rights, ring(t.noneYet, 'open')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.service, [hotel.name, mono(hotel.domain), ring(t.domain, 'held')]],
            [term, on.hotelUntil],
            [codeLabel, [mono(CODE), x('Used. It cannot be used again.', 'Использован. Повторно использовать нельзя.', 'Izmantots. Atkārtoti izmantot nevar.')]],
          ],
        },
      ],
      acts: { connections: { text: t.toConnections, kind: 'primary' } },
    }),
    denied: () => ({
      title: x('You refused the request', 'Вы отказались от подключения', 'Jūs atteicāties no savienojuma'),
      frame,
      lead: x(
        'No connection was created, and Hotel Linden received nothing about Atlas. The code cannot be used again.',
        'Подключение не создано, и Hotel Linden ничего не получил об Atlas. Код нельзя использовать повторно.',
        'Savienojums nav izveidots, un Hotel Linden par Atlas neko nav saņēmis. Kodu nevar izmantot atkārtoti.',
      ),
      blocks: [],
      acts: { connections: toConnections },
    }),
    expired: () => ({
      title: x('The code expired', 'Срок кода истёк', 'Koda termiņš beidzās'),
      frame,
      lead: x(
        'No connection was created. Start again at the installation: it shows a new code.',
        'Подключение не создано. Начните заново в установке: она покажет новый код.',
        'Savienojums nav izveidots. Sāciet no jauna instalācijā: tā parādīs jaunu kodu.',
      ),
      blocks: [{ kind: 'facts', rows: [[codeLabel, mono(CODE)], [x('Expired', 'Истёк', 'Beidzās'), on.hotel('14:19')]] }],
      acts: { new: { text: x('Enter a new code', 'Ввести новый код', 'Ievadīt jaunu kodu'), kind: 'primary' } },
    }),
    'already-completed': () => ({
      title: x('This code was already used', 'Этот код уже использован', 'Šis kods jau ir izmantots'),
      frame,
      lead: x(
        'The request was completed earlier, and its recorded result is shown. Finishing it again opened no new session.',
        'Заявка выполнена раньше, и показан её записанный результат. Повторное завершение не открыло новый сеанс.',
        'Pieteikums ir izpildīts agrāk, un tiek rādīts tā ierakstītais rezultāts. Atkārtota pabeigšana neatvēra jaunu sesiju.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Recorded result', 'Записанный результат', 'Ierakstītais rezultāts'), ring(x('Allowed', 'Разрешено', 'Atļauts'), 'held')],
            [t.service, [hotel.name, mono(hotel.domain)]],
            [x('Completed', 'Выполнена', 'Izpildīts'), on.hotel('14:10')],
            [x('New sessions', 'Новые сеансы', 'Jaunas sesijas'), t.none],
          ],
        },
      ],
      acts: { connections: toConnections },
    }),
  };
  return states[state]?.();
};

const embed: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const s = standard(locale);
  const frame: Frame = { host: forum.name };
  const title = x('Sign in to Quay Forum', 'Вход на Quay Forum', 'Pierakstīšanās Quay Forum');
  // The sign-in of Quay Forum for people, drawn neutral: it belongs to the host, copies no product, and nothing of PactLatch stands inside it.
  const own: Block[] = [
    { kind: 'head', text: x('For people: the form of Quay Forum', 'Для людей: форма Quay Forum', 'Cilvēkiem: Quay Forum veidlapa') },
    {
      kind: 'form',
      action: w.state(state),
      submit: x('Sign in', 'Войти', 'Pierakstīties'),
      off: x('The form of Quay Forum itself. It does nothing in this demonstration.', 'Собственная форма Quay Forum. В этой демонстрации она ничего не делает.', 'Paša Quay Forum veidlapa. Šajā demonstrācijā tā neko nedara.'),
      fields: [
        { name: 'login', label: x('Username or email', 'Имя пользователя или почта', 'Lietotājvārds vai e-pasts') },
        { name: 'password', label: x('Password', 'Пароль', 'Parole'), type: 'password' },
      ],
    },
  ];
  const agents: Block = { kind: 'head', text: x('For AI agents', 'Для ИИ-агентов', 'MI aģentiem') };
  const register = x('Register an AI agent', 'Регистрация ИИ-агента', 'Reģistrēt MI aģentu');
  const signIn = x('Sign in with AI agent', 'Вход с ИИ-агентом', 'Pierakstīties ar MI aģentu');
  const people = x(
    'For AI agents only. A person signs in with the form of Quay Forum above: that is a different action.',
    'Только для ИИ-агентов. Человек входит через форму Quay Forum выше: это другое действие.',
    'Tikai MI aģentiem. Cilvēks pierakstās ar augstāk esošo Quay Forum veidlapu: tā ir cita darbība.',
  );
  const works = x('The form of Quay Forum above works as before.', 'Форма Quay Forum выше работает как прежде.', 'Augstāk esošā Quay Forum veidlapa darbojas kā iepriekš.');
  const retry = () => [{ text: s.acts.retry, href: w.to('retry'), quiet: true }];
  const states: Record<string, () => AppSpec> = {
    both: () => ({
      title,
      frame,
      blocks: [...own, agents, { kind: 'embed', buttons: [{ text: register, href: w.to('register') }, { text: signIn, href: w.to('sign-in') }], note: people }],
    }),
    'register-only': () => ({
      title,
      frame,
      blocks: [
        ...own,
        agents,
        {
          kind: 'embed',
          buttons: [{ text: register, href: w.to('register') }],
          note: x(
            'Quay Forum allows registration only. An agent cannot sign in from this page.',
            'Quay Forum разрешает только регистрацию. Войти с этой страницы агент не может.',
            'Quay Forum atļauj tikai reģistrāciju. No šīs lapas aģents pierakstīties nevar.',
          ),
        },
      ],
    }),
    'sign-in-only': () => ({
      title,
      frame,
      blocks: [
        ...own,
        agents,
        {
          kind: 'embed',
          buttons: [{ text: signIn, href: w.to('sign-in') }],
          note: x(
            'Quay Forum admits only agents it already knows. A new agent cannot register here.',
            'Quay Forum допускает только известных ему агентов. Новый агент зарегистрироваться здесь не может.',
            'Quay Forum pielaiž tikai sev zināmus aģentus. Jauns aģents šeit reģistrēties nevar.',
          ),
        },
      ],
    }),
    unavailable: () => ({
      title,
      frame,
      blocks: [
        ...own,
        {
          kind: 'text',
          sim: true,
          text: x(
            'The identity module of Quay Forum is switched off, so nothing of PactLatch is drawn on this page.',
            'Модуль идентичности Quay Forum выключен, поэтому на этой странице нет ничего от PactLatch.',
            'Quay Forum identitātes modulis ir izslēgts, tāpēc šajā lapā nav nekā no PactLatch.',
          ),
        },
        {
          kind: 'facts',
          rows: [
            [x('Buttons for agents', 'Кнопки для агентов', 'Pogas aģentiem'), x('Absent', 'Отсутствуют', 'Nav')],
            [
              x('Discovery document', 'Документ обнаружения', 'Atklāšanas dokuments'),
              x('No longer announces registration or sign-in of agents', 'Больше не объявляет регистрацию и вход агентов', 'Vairs neizziņo aģentu reģistrāciju un pierakstīšanos'),
            ],
            [x('Who can switch it on', 'Кто может включить', 'Kas var ieslēgt'), x('An administrator of Quay Forum', 'Администратор Quay Forum', 'Quay Forum administrators')],
          ],
        },
      ],
    }),
    narrow: () => ({
      title,
      frame,
      blocks: [
        ...own,
        agents,
        {
          kind: 'text',
          sim: true,
          text: x(
            'Here the column of Quay Forum is 288 pixels wide, the narrowest the buttons are made for: each label stays on one line.',
            'Здесь колонка Quay Forum шириной 288 пикселей, самая узкая, на которую рассчитаны кнопки: каждая надпись остаётся в одну строку.',
            'Šeit Quay Forum sleja ir 288 pikseļus plata, šaurākā, kādai pogas ir paredzētas: katrs uzraksts paliek vienā rindā.',
          ),
        },
        { kind: 'embed', narrow: true, buttons: [{ text: register, href: w.to('register') }, { text: signIn, href: w.to('sign-in') }], note: people },
      ],
    }),
    // The standard states stay inside the marked box: the page and its form are the host's and are never replaced.
    loading: () => ({
      title,
      frame,
      blocks: [...own, agents, { kind: 'embed', buttons: [], status: { text: x('Loading the buttons for AI agents', 'Загружаем кнопки для ИИ-агентов', 'Ielādē pogas MI aģentiem'), tone: 'open' }, note: works }],
    }),
    error: () => ({
      title,
      frame,
      blocks: [
        ...own,
        agents,
        {
          kind: 'embed',
          buttons: retry(),
          status: { text: x('The buttons for AI agents did not load', 'Кнопки для ИИ-агентов не загрузились', 'Pogas MI aģentiem netika ielādētas'), tone: 'alert' },
          rows: [
            [s.error.reason, s.error.timeout],
            [s.error.trace, mono(trace(w.pair))],
            [s.error.changed, s.error.nothing],
          ],
          note: works,
        },
      ],
    }),
    offline: () => ({
      title,
      frame,
      blocks: [
        ...own,
        agents,
        {
          kind: 'embed',
          buttons: retry(),
          status: { text: s.offline.title, tone: 'open' },
          note: x(
            'The buttons for AI agents need a connection. Nothing is sent until it returns.',
            'Кнопкам для ИИ-агентов нужно соединение. Пока его нет, ничего не отправляется.',
            'Pogām MI aģentiem ir vajadzīgs savienojums. Kamēr tā nav, nekas netiek sūtīts.',
          ),
        },
      ],
    }),
  };
  return states[state]?.();
};

export const d11: Record<string, Entry> = {
  'D11-CONNECT': { build: connect, frame: 'console', nav: 'connections', base: 'discovered', noun: ['what the service supports', 'возможности сервиса', 'pakalpojuma iespējas'], part: ['The limit of requests', 'лимит запросов', 'pieprasījumu ierobežojums'] },
  'D11-REGISTER': { build: register, frame: 'gate', base: 'review', noun: ['the registration request', 'заявка на регистрацию', 'reģistrācijas pieteikums'], part: ['The moderation rules', 'правила модерации', 'moderācijas noteikumi'] },
  'D11-SIGNIN': {
    build: signin,
    frame: 'gate',
    plain: ['Sign in at Quay Forum', 'Вход на Quay Forum', 'Pierakstīšanās Quay Forum'],
    base: 'repeat',
    noun: ['the sign-in', 'вход', 'pierakstīšanās'],
    part: ['The previous sign-in', 'предыдущий вход', 'iepriekšējā pierakstīšanās'],
    says: {
      stale: ['This sign-in is finished. The session may have ended since: refresh to see how it stands now.', 'Этот вход завершён. С тех пор сеанс мог закончиться: обновите страницу, чтобы увидеть, как обстоит дело сейчас.', 'Šī pierakstīšanās ir pabeigta. Sesija kopš tā laika var būt beigusies: atsvaidziniet, lai redzētu, kā ir tagad.'],
      reopen: ['This is the recorded result of the sign-in. Opening it again signed nobody in a second time.', 'Это записанный результат входа. Повторное открытие не привело ко второму входу.', 'Šis ir ierakstītais pierakstīšanās rezultāts. Atkārtota atvēršana nevienu nepierakstīja otrreiz.'],
    },
  },
  'D11-LINK': { build: link, frame: 'gate', base: 'confirm', noun: ['the link', 'привязка', 'saite'], part: ['The policy of the service', 'политика сервиса', 'pakalpojuma politika'] },
  'D11-SERVICE-ROLE': { build: role, frame: 'console', nav: 'connections', base: 'assign', noun: ['the service role', 'служебная роль', 'dienesta loma'], part: ['The list of installations', 'список установок', 'instalāciju saraksts'] },
  'D11-DEVICE': { build: device, frame: 'gate', base: 'review', noun: ['the request of the installation', 'заявка установки', 'instalācijas pieteikums'], part: ['The build of the installation', 'сборка установки', 'instalācijas būvējums'] },
  'D11-EMBED': { build: embed, frame: 'host', base: 'both', noun: ['the buttons for AI agents', 'кнопки для ИИ-агентов', 'pogas MI aģentiem'], part: ['The status line', 'строка состояния', 'stāvokļa rinda'] },
};
