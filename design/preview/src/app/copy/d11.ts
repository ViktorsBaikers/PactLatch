// D11: an agent registers and signs in at a third-party service. Discovery, the three account models, the device flow and the embedded buttons.
// Every name, key and moment is fictional.
import { SITES, agent, type Locale, type Site } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Tone } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Frame } from '../spec';
import { ORG, PEOPLE, standard, trace, when } from './common';
import { KEY, agentRole, clock, disclosed, unsent, withheld } from './d10';

const CODE = 'K7QF-2M9X';
const ISSUER = 'pactlatch.example';
const ACCOUNT = 'alex-m';
const SUBJECT = 'svc-courier-7f2a';
const IDP = 'id.fernhill.example';
const forum = SITES.forum;
const hotel = SITES.hotel;
const shop = SITES.shop;

type Fact = [string, Cell | Cell[]];
const mono = (text: string): Cell => ({ text, code: true });
const ring = (text: string, tone: Tone): Cell => ({ text, tone });

const words = (locale: Locale) => {
  const x = say3(locale);
  const never: Cell = { text: x('Never', 'Никогда', 'Nekad'), withheld: true };
  return {
    never,
    domain: x('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'),
    unverified: x(`${agent.version}, not verified`, `${agent.version}, не проверена`, `${agent.version}, nav pārbaudīta`),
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
const sent = (locale: Locale, site: Site): Block => {
  const x = say3(locale);
  return {
    kind: 'pairs',
    sides: [
      { title: x(`${site.name} receives`, `${site.name} получает`, `${site.name} saņem`), rows: disclosed(locale, site) },
      { title: x('Stays with you', 'Остаётся у вас', 'Paliek pie jums'), rows: [withheld(locale, site.name)] },
    ],
  };
};

// Identity confirmed is not permission: what was asked is not granted by this step, and paying is not part of it at all.
const step = (locale: Locale, label: string, asked: string[], more: { name: string; said: string; refused?: boolean }[] = []): Block => {
  const x = say3(locale);
  const t = words(locale);
  return {
    kind: 'rights',
    label,
    items: [
      ...asked.map((name) => ({ name, said: x('Asked, not granted yet', 'Запрошено, пока не выдано', 'Prasīts, vēl nav piešķirts') })),
      { name: t.names.pay, said: x('Not asked, not granted', 'Не запрошено и не выдаётся', 'Nav prasīts un netiek piešķirts') },
      ...more,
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
  const d = when(locale);
  const crumb = agent.name;
  const toConnections = { text: t.toConnections, kind: 'quiet' as const };
  const published = (domain: string) => `${domain}/.well-known/pactlatch.json`;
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
            [t.service, [forum.name, mono(forum.domain), ring(t.domain, 'held')]],
            [x('Published document', 'Опубликованный документ', 'Publicētais dokuments'), [mono(published(forum.domain)), x(`Read ${d.now}`, `Прочитан ${d.now}`, `Nolasīts ${d.now}`)]],
            [x('Versions', 'Версии', 'Versijas'), ['API v1', profile('1')]],
            [
              x('Sign-in methods', 'Способы входа', 'Pierakstīšanās veidi'),
              [x('In a browser, with a return to the forum', 'В браузере, с возвратом на форум', 'Pārlūkā, ar atgriešanos forumā'), x('With a code, for an agent without a browser', 'По коду, для агента без браузера', 'Ar kodu, aģentam bez pārlūka')],
            ],
            [x('Account models', 'Модели аккаунта', 'Konta modeļi'), [t.paths.member, t.paths.link, t.paths.role]],
            [x('Rights it may ask for', 'Права, которые он может просить', 'Tiesības, ko tas var prasīt'), [t.names.read, t.names.draft, t.names.publish]],
            [
              x('Limits', 'Ограничения', 'Ierobežojumi'),
              { text: x('One local member for one agent. 60 requests a minute.', 'Один местный участник на одного агента. 60 запросов в минуту.', 'Viens vietējais dalībnieks vienam aģentam. 60 pieprasījumi minūtē.'), part: true },
            ],
            [x('Needs a person', 'Требует человека', 'Vajadzīgs cilvēks'), x('Publishing a post. Linking to an account of a person.', 'Публикация сообщения. Привязка к аккаунту человека.', 'Ieraksta publicēšana. Saite ar cilvēka kontu.')],
            [x('Policy', 'Политика', 'Politika'), x('Policy for agents, version 3. A registration may wait for the moderators.', 'Политика для агентов, версия 3. Регистрация может ждать модераторов.', 'Politika aģentiem, 3. versija. Reģistrācija var gaidīt moderatorus.')],
            [x('Granted so far', 'Выдано на этот момент', 'Līdz šim piešķirts'), ring(t.nothing, 'open')],
          ],
        },
      ],
      acts: { paths: { text: x('Choose how to connect', 'Выбрать способ подключения', 'Izvēlēties pievienošanas veidu'), kind: 'primary' } },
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
            [x('Looked for', 'Искали', 'Meklēts'), [mono(published('marshlibrary.example')), x('Not found', 'Не найден', 'Nav atrasts')]],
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
        'Paper Lantern requires a profile version that Atlas does not support. The connection stopped here and nothing was created.',
        'Paper Lantern требует версию профиля, которую Atlas не поддерживает. Подключение остановлено, ничего не создано.',
        'Paper Lantern prasa profila versiju, ko Atlas neatbalsta. Pievienošana ir apturēta, nekas nav izveidots.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.service, [shop.name, mono(shop.domain), ring(t.domain, 'held')]],
            [x('Paper Lantern requires', 'Paper Lantern требует', 'Paper Lantern prasa'), profile('2')],
            [x(`Atlas ${agent.version} supports`, `Atlas ${agent.version} поддерживает`, `Atlas ${agent.version} atbalsta`), profile('1')],
            [x('Stopped', 'Остановлено', 'Apturēts'), x('Before any request was sent to Paper Lantern', 'До отправки любого запроса в Paper Lantern', 'Pirms uz Paper Lantern tika nosūtīts kāds pieprasījums')],
            [
              x('What would change it', 'Что это изменит', 'Kas to mainītu'),
              x(`A build of Atlas that supports version 2, from its publisher ${agent.publisher}`, `Сборка Atlas с поддержкой версии 2 от издателя ${agent.publisher}`, `Atlas būvējums ar 2. versijas atbalstu no izdevēja ${agent.publisher}`),
            ],
          ],
        },
      ],
      acts: { versions: { text: x('Open the versions of Atlas', 'Открыть версии Atlas', 'Atvērt Atlas versijas'), kind: 'quiet' }, connections: toConnections },
    }),
    'issuer-unknown': () => ({
      title: x('Issuer unknown to Quay Forum', 'Quay Forum не знает эмитента', 'Quay Forum nepazīst emitentu'),
      crumb,
      lead: x(
        'Quay Forum accepts passports only from issuers its administrator has listed. No member was created and no session was opened.',
        'Quay Forum принимает паспорта только от эмитентов, которых внёс в список его администратор. Участник не создан, сеанс не открыт.',
        'Quay Forum pieņem pases tikai no emitentiem, kurus sarakstā iekļāvis tā administrators. Dalībnieks nav izveidots, sesija nav atvērta.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.service, [forum.name, mono(forum.domain), ring(t.domain, 'held')]],
            [t.issuer, [mono(ISSUER), x('The issuer of the passport of Atlas', 'Эмитент паспорта Atlas', 'Atlas pases emitents')]],
            [x('Answer of Quay Forum', 'Ответ Quay Forum', 'Quay Forum atbilde'), ring(x('Refused', 'Отказано', 'Atteikts'), 'over')],
            [x('Request to its administrator', 'Запрос его администратору', 'Pieprasījums tā administratoram'), ring(x('Sent by Quay Forum, not decided', 'Отправлен Quay Forum, решения нет', 'Nosūtījis Quay Forum, lēmuma nav'), 'open')],
            [
              x('Who decides', 'Кто решает', 'Kas lemj'),
              x('The administrator of Quay Forum alone. Neither you nor PactLatch can add an issuer to its list.', 'Только администратор Quay Forum. Ни вы, ни PactLatch не можете добавить эмитента в его список.', 'Tikai Quay Forum administrators. Ne jūs, ne PactLatch nevar pievienot emitentu tā sarakstam.'),
            ],
            [
              x('Never done', 'Никогда не делается', 'Nekad netiek darīts'),
              x('Trust is not taken from an address the agent supplies.', 'Доверие не берётся из адреса, который прислал агент.', 'Uzticēšanās netiek ņemta no adreses, ko iesniedzis aģents.'),
            ],
          ],
        },
      ],
      acts: { connections: toConnections },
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
  const d = when(locale);
  const frame = gate(locale, forum);
  const toForum = { text: t.toForum, kind: 'quiet' as const };
  const again = { text: x('Start a new request', 'Начать новую заявку', 'Sākt jaunu pieteikumu'), kind: 'quiet' as const };
  // The decision before anything is sent. top: the message of a request that did not leave, above the same decision.
  const reviewed = (top?: Block[]): AppSpec => ({
      title: x('Register Atlas at Quay Forum', 'Регистрация Atlas на Quay Forum', 'Atlas reģistrācija Quay Forum'),
      frame,
      top,
      lead: x(
        'Quay Forum will create a member account for Atlas itself. Read what it receives before you decide.',
        'Quay Forum создаст для Atlas собственный аккаунт участника. Прежде чем решать, прочитайте, что он получит.',
        'Quay Forum izveidos Atlas pašam savu dalībnieka kontu. Pirms lemjat, izlasiet, ko tas saņems.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Recipient', 'Получатель', 'Saņēmējs'), [forum.name, mono(forum.domain), ring(t.domain, 'held')]],
            [t.issuer, [mono(ISSUER), x('Issues the passport of Atlas for this one service', 'Выпускает паспорт Atlas только для этого сервиса', 'Izdod Atlas pasi tikai šim pakalpojumam')]],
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
          text: x('Register Atlas', 'Зарегистрировать Atlas', 'Reģistrēt Atlas'),
          says: x(
            'The request goes to Quay Forum, which creates one account of type agent. Its moderators may look at it first.',
            'Заявка уходит в Quay Forum, и он создаёт один аккаунт типа «агент». Сначала её могут рассмотреть модераторы.',
            'Pieteikums tiek nosūtīts Quay Forum, un tas izveido vienu aģenta tipa kontu. Vispirms to var izskatīt moderatori.',
          ),
        },
        cancel: {
          text: t.cancel,
          says: x('Nothing is sent to Quay Forum and nothing is created.', 'В Quay Forum ничего не отправляется, ничего не создаётся.', 'Uz Quay Forum nekas netiek sūtīts, un nekas netiek izveidots.'),
        },
      },
  });
  const states: Record<string, () => AppSpec> = {
    review: () => reviewed(),
    'not-sent': () => reviewed(unsent(locale, w.pair, x('The request was not sent', 'Заявка не отправлена', 'Pieteikums nav nosūtīts'))),
    submitting: () => ({
      title: x('Sending the request', 'Отправляем заявку', 'Sūta pieteikumu'),
      frame,
      lead: x(
        'The request is on its way to Quay Forum. If the answer is lost, the recorded result is read back and the request is not sent again.',
        'Заявка отправляется в Quay Forum. Если ответ потеряется, будет прочитан записанный результат, а заявка не уйдёт повторно.',
        'Pieteikums tiek sūtīts uz Quay Forum. Ja atbilde pazudīs, tiks nolasīts ierakstītais rezultāts, un pieteikums netiks sūtīts vēlreiz.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Request key', 'Ключ запроса', 'Pieprasījuma atslēga'), mono('idem_8d4k1w')],
            [x('Sent', 'Отправлено', 'Nosūtīts'), d.now],
            [x('Created so far', 'Создано на этот момент', 'Līdz šim izveidots'), t.nothing],
          ],
        },
        { kind: 'busy', text: x('Waiting for the answer of Quay Forum.', 'Ждём ответ Quay Forum.', 'Gaida Quay Forum atbildi.'), rows: 1 },
      ],
      events: {
        active: x('Quay Forum registered the member', 'Quay Forum зарегистрировал участника', 'Quay Forum reģistrēja dalībnieku'),
        moderation: x('Quay Forum queued the request', 'Заявка в очереди модерации', 'Pieteikums moderācijas rindā'),
        'not-sent': x('The request could not be sent', 'Заявку не удалось отправить', 'Pieteikumu neizdevās nosūtīt'),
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
              [d.until, x('After it the request expires. It is never approved by a timer.', 'После него заявка истекает. По таймеру она не одобряется.', 'Pēc tā pieteikums beidzas. Ar taimeri tas netiek apstiprināts.')],
            ],
          ],
        },
      ],
      events: {
        approved: x('The moderators approved the request', 'Модераторы одобрили заявку', 'Moderatori apstiprināja pieteikumu'),
        declined: x('The moderators declined the request', 'Модераторы отклонили заявку', 'Moderatori noraidīja pieteikumu'),
        expired: x('Nobody decided before the deadline', 'До срока никто не решил', 'Līdz termiņam neviens neizlēma'),
      },
      acts: { withdraw: { text: x('Withdraw the request', 'Отозвать заявку', 'Atsaukt pieteikumu'), kind: 'quiet' } },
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
            [x('Registered', 'Зарегистрирован', 'Reģistrēts'), d.registered],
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
        'No member exists and nothing was granted. If the same callback arrives again, it still creates no member.',
        'Участника нет, ничего не выдано. Если тот же обратный вызов придёт снова, участник всё равно не будет создан.',
        'Dalībnieka nav, un nekas nav piešķirts. Ja tas pats atzvans pienāks vēlreiz, dalībnieks tik un tā netiks izveidots.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Decided by', 'Кто решил', 'Kas izlēma'), x('The moderators of Quay Forum', 'Модераторы Quay Forum', 'Quay Forum moderatori')],
            [x('Decided', 'Решено', 'Izlemts'), d.now],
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
      blocks: [{ kind: 'facts', rows: [[x('Expired', 'Истёк', 'Beidzās'), d.now], [t.created, t.nothing]] }],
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
            [x('Completed', 'Выполнена', 'Izpildīts'), d.earlier],
            [x('Sessions opened now', 'Сеансов открыто сейчас', 'Tagad atvērtas sesijas'), t.none],
          ],
        },
      ],
      acts: { open: x('Sign in at Quay Forum', 'Войти на Quay Forum', 'Pierakstīties Quay Forum') },
    }),
    'duplicate-callback': () => ({
      title: x('The answer arrived twice', 'Ответ пришёл дважды', 'Atbilde pienāca divreiz'),
      frame,
      lead: x(
        'Quay Forum received two identical callbacks. Both lead to one record: one local member exists.',
        'Quay Forum получил два одинаковых обратных вызова. Оба ведут к одной записи: местный участник один.',
        'Quay Forum saņēma divus vienādus atzvanus. Abi ved pie viena ieraksta: vietējais dalībnieks ir viens.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('First callback', 'Первый обратный вызов', 'Pirmais atzvans'), [d.registered, x('Created the member', 'Создал участника', 'Izveidoja dalībnieku')]],
            [
              x('Second callback', 'Второй обратный вызов', 'Otrais atzvans'),
              x('At the same moment. Matched to the same record, nothing created.', 'В тот же момент. Сопоставлен с той же записью, ничего не создано.', 'Tajā pašā brīdī. Sasaistīts ar to pašu ierakstu, nekas nav izveidots.'),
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
            [entry, d.now],
            [gets, x('The same name and a fresh passport. Nothing new about Atlas.', 'То же имя и свежий паспорт. Ничего нового об Atlas.', 'To pašu vārdu un jaunu pasi. Neko jaunu par Atlas.')],
            kept,
          ],
        },
        {
          kind: 'rights',
          label: x('Rights in force at Quay Forum', 'Права, действующие на Quay Forum', 'Quay Forum spēkā esošās tiesības'),
          items: [
            { name: t.names.read, said: t.granted },
            { name: t.names.draft, said: t.granted },
            { name: t.names.publish, said: x('Asked, not granted. Atlas cannot publish.', 'Запрошено, не выдано. Публиковать Atlas не может.', 'Prasīts, nav piešķirts. Atlas publicēt nevar.') },
          ],
        },
      ],
      acts: { connections: t.toConnections },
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
            [x('Invitation expires', 'Приглашение истекает', 'Uzaicinājums beidzas'), d.until],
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
        'The connection was confirmed again after a break. It is a new version of the connection, and Quay Forum sees the same local member.',
        'Подключение подтверждено заново после перерыва. Это новая версия подключения, а Quay Forum видит того же местного участника.',
        'Savienojums pēc pārtraukuma ir apstiprināts no jauna. Tā ir jauna savienojuma versija, un Quay Forum redz to pašu vietējo dalībnieku.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.member, [mono(forum.link), x('The same as before', 'Тот же, что и раньше', 'Tas pats, kas iepriekš')]],
            [x('Connection', 'Подключение', 'Savienojums'), ring(x('Version 2, active', 'Версия 2, активно', '2. versija, aktīvs'), 'lit')],
            [x('Version 1', 'Версия 1', '1. versija'), ring(x(`Ended ${d.yesterday}`, `Завершена ${d.yesterday}`, `Beidzās ${d.yesterday}`), 'over')],
            [gets, same],
            kept,
          ],
        },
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
            [x('Failed', 'Не прошло', 'Neizturēja'), ring(x('Term: the document expired at 14:08 EET', 'Срок: документ истёк в 14:08 EET', 'Termiņš: dokuments beidzās 14:08 EET'), 'over')],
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
            [x('Paused by', 'Кто приостановил', 'Kas apturēja'), [x('You, in the passport of Atlas', 'Вы, в паспорте Atlas', 'Jūs, Atlas pasē'), clock(locale, '12:00')]],
            [x('Who can admit it again', 'Кто может допустить снова', 'Kas var pielaist no jauna'), x('You alone. Quay Forum and PactLatch cannot.', 'Только вы. Ни Quay Forum, ни PactLatch не могут.', 'Tikai jūs. Ne Quay Forum, ne PactLatch nevar.')],
            [entry, refused],
            [t.member, [mono(forum.link), x('Kept by Quay Forum, not signed in', 'Сохранён на Quay Forum, не вошёл', 'Saglabāts Quay Forum, nav pierakstījies')]],
            [gets, x('Nothing while the connection is suspended', 'Ничего, пока подключение приостановлено', 'Neko, kamēr savienojums ir apturēts')],
            kept,
            [x('Other services', 'Другие сервисы', 'Citi pakalpojumi'), x('Not affected', 'Не затронуты', 'Nav skarti')],
          ],
        },
      ],
      acts: { resume: { text: x('Open the paused connection', 'Открыть приостановленное подключение', 'Atvērt apturēto savienojumu'), kind: 'primary' }, connections: toConnections },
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
            [gets, x('Nothing: no session exists', 'Ничего: сеанса нет', 'Neko: sesijas nav')],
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
  const steps = (n: number): Block => ({
    kind: 'steps',
    label: x('Steps of linking', 'Шаги привязки', 'Saistīšanas soļi'),
    items: [x('Start at PactLatch', 'Начало в PactLatch', 'Sākums PactLatch'), x('Sign in at Quay Forum', 'Вход на Quay Forum', 'Pierakstīšanās Quay Forum'), x('Confirm at PactLatch', 'Подтверждение в PactLatch', 'Apstiprinājums PactLatch')],
    at: n,
  });
  const you = x(`You, as ${ACCOUNT}`, `Вы, как ${ACCOUNT}`, `Jūs, kā ${ACCOUNT}`);
  const states: Record<string, () => AppSpec> = {
    handoff: () => ({
      title: x('Sign in at Quay Forum yourself', 'Войдите на Quay Forum сами', 'Pierakstieties Quay Forum pats'),
      frame,
      lead: x(
        'To link Atlas to your account, you sign in on the page of Quay Forum. PactLatch does not show that form and never sees your password.',
        'Чтобы привязать Atlas к вашему аккаунту, вы входите на странице Quay Forum. PactLatch не показывает эту форму и никогда не видит ваш пароль.',
        'Lai saistītu Atlas ar jūsu kontu, jūs pierakstāties Quay Forum lapā. PactLatch šo veidlapu nerāda un nekad neredz jūsu paroli.',
      ),
      top: [steps(1)],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('You leave for', 'Вы переходите на', 'Jūs pārejat uz'), [mono(forum.domain), ring(t.domain, 'held')]],
            [
              x('There', 'Там', 'Tur'),
              x('You sign in to the account you already have. No new account is made.', 'Вы входите в аккаунт, который у вас уже есть. Новый аккаунт не создаётся.', 'Jūs pierakstāties kontā, kas jums jau ir. Jauns konts netiek veidots.'),
            ],
            [x('You return to', 'Вы возвращаетесь на', 'Jūs atgriežaties'), mono(`${ISSUER}${w.path}`)],
            [x('Until you return', 'Пока вы не вернулись', 'Līdz atgriežaties'), x('Nothing is linked', 'Ничего не привязано', 'Nekas nav saistīts')],
          ],
        },
        { kind: 'busy', text: x('Waiting for you to return from Quay Forum.', 'Ждём вашего возвращения с Quay Forum.', 'Gaida jūsu atgriešanos no Quay Forum.'), rows: 1 },
      ],
      events: {
        returned: x('You signed in and returned', 'Вы вошли и вернулись', 'Jūs pierakstījāties un atgriezāties'),
        interrupted: x('You did not return', 'Вы не вернулись', 'Jūs neatgriezāties'),
      },
      acts: { go: { text: x('Go to Quay Forum', 'Перейти на Quay Forum', 'Doties uz Quay Forum'), kind: 'primary' }, cancel: { text: t.cancel, kind: 'quiet' } },
    }),
    confirm: () => ({ ...confirmed(), events: { 'not-sent': x('The confirmation could not be sent', 'Подтверждение не удалось отправить', 'Apstiprinājumu neizdevās nosūtīt') } }),
    'not-sent': () => confirmed(unsent(locale, w.pair, x('Your confirmation was not sent', 'Ваше подтверждение не отправлено', 'Jūsu apstiprinājums nav nosūtīts'))),
    linked: () => ({
      title: x('Atlas is linked to your account', 'Atlas привязан к вашему аккаунту', 'Atlas ir saistīts ar jūsu kontu'),
      frame,
      lead: x(
        `Atlas acts for the account ${ACCOUNT} within what you agreed, and nothing beyond it. You still have one account at Quay Forum.`,
        `Atlas действует от имени аккаунта ${ACCOUNT} в пределах согласованного, и не больше. У вас по-прежнему один аккаунт на Quay Forum.`,
        `Atlas rīkojas konta ${ACCOUNT} vārdā saskaņotā ietvaros, un ne vairāk. Jums joprojām ir viens konts Quay Forum.`,
      ),
      blocks: [
        {
          kind: 'rights',
          label: x('Rights of Atlas under this link', 'Права Atlas по этой привязке', 'Atlas tiesības šajā saitē'),
          items: [
            { name: t.names.read, said: t.granted },
            { name: t.names.draft, said: t.granted },
            { name: t.names.publish, said: x('Asked, not granted. Atlas cannot publish.', 'Запрошено, не выдано. Публиковать Atlas не может.', 'Prasīts, nav piešķirts. Atlas publicēt nevar.') },
          ],
        },
        { kind: 'head', text: x('How the log of Quay Forum names them', 'Как их называет журнал Quay Forum', 'Kā tos sauc Quay Forum žurnāls') },
        {
          kind: 'history',
          items: [
            { time: '14:08 EET', who: you, what: x('Signed in at Quay Forum', 'Вошли на Quay Forum', 'Pierakstījāties Quay Forum') },
            { time: '14:10 EET', who: you, what: x('Confirmed the link and the rights', 'Подтвердили привязку и права', 'Apstiprinājāt saiti un tiesības') },
            {
              time: '14:10 EET',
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
      acts: { return: { text: t.toForum, kind: 'primary' } },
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
    cancelled: () => ({
      title: x('You canceled the link', 'Вы отменили привязку', 'Jūs atcēlāt saistīšanu'),
      frame,
      lead: x('Nothing was linked. Atlas has no access to your account at Quay Forum.', 'Ничего не привязано. У Atlas нет доступа к вашему аккаунту на Quay Forum.', 'Nekas nav saistīts. Atlas nav piekļuves jūsu kontam Quay Forum.'),
      blocks: [],
      acts: { again: { text: x('Start the link again', 'Начать привязку заново', 'Sākt saistīšanu no jauna'), kind: 'quiet' }, return: { text: t.toForum, kind: 'quiet' } },
    }),
  };
  // The confirmation after the return from the forum. top: the message of a confirmation that did not go through, above the same decision.
  const confirmed = (top?: Block[]): AppSpec => ({
      title: x('Link Atlas to your account', 'Привязать Atlas к вашему аккаунту', 'Saistīt Atlas ar jūsu kontu'),
      frame,
      lead: x(
        `You signed in at Quay Forum as ${ACCOUNT}. Check exactly who is linked and for what.`,
        `Вы вошли на Quay Forum как ${ACCOUNT}. Проверьте, кто именно привязывается и для чего.`,
        `Jūs pierakstījāties Quay Forum kā ${ACCOUNT}. Pārbaudiet, kas tieši tiek saistīts un kādam nolūkam.`,
      ),
      top: [...(top ?? []), steps(2)],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Acting user', 'Действующий пользователь', 'Rīkojošais lietotājs'), [x('You, at Quay Forum as', 'Вы, на Quay Forum как', 'Jūs, Quay Forum kā'), mono(ACCOUNT)]],
            [t.agent, agent.name],
            [t.service, [forum.name, mono(forum.domain), ring(t.domain, 'held')]],
            [
              x('Kind of link', 'Вид привязки', 'Saites veids'),
              x('Atlas acts for the account you have. No second account of yours is created.', 'Atlas действует от имени вашего аккаунта. Второй ваш аккаунт не создаётся.', 'Atlas rīkojas jūsu esošā konta vārdā. Otrs jūsu konts netiek izveidots.'),
            ],
          ],
        },
        sent(locale, forum),
        step(locale, x('Rights named for this link', 'Права, названные для этой привязки', 'Šai saitei nosauktās tiesības'), [t.names.read, t.names.draft, t.names.publish], [
          {
            name: x('Everything else your account can do', 'Всё остальное, что может ваш аккаунт', 'Viss pārējais, ko var jūsu konts'),
            said: x('Not asked, not granted', 'Не запрошено и не выдаётся', 'Nav prasīts un netiek piešķirts'),
          },
        ]),
        note(locale),
      ],
      acts: {
        continue: {
          text: x('Continue to the rights', 'Перейти к правам', 'Turpināt pie tiesībām'),
          says: x(
            'You decide each right on the next page. The link starts only after that decision.',
            'На следующей странице вы решаете по каждому праву. Привязка начинается только после этого решения.',
            'Nākamajā lapā jūs lemjat par katru tiesību. Saite sākas tikai pēc šī lēmuma.',
          ),
        },
        cancel: {
          text: t.cancel,
          says: x('Nothing is linked. Your account at Quay Forum stays as it is.', 'Ничего не привязывается. Ваш аккаунт на Quay Forum остаётся как есть.', 'Nekas netiek saistīts. Jūsu konts Quay Forum paliek, kāds ir.'),
        },
      },
  });
  return states[state]?.();
};

const role: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  // Courier is the agent the organization owns, and it is registered in the live environment.
  const frame: Frame = { org: ORG.name, env: 'live' };
  const crumb = 'Courier';
  const subject = x('Service subject', 'Служебный субъект', 'Dienesta subjekts');
  const scope = x('Resource scope', 'Область ресурсов', 'Resursu tvērums');
  const section = x('Section Announcements', 'Раздел «Объявления»', 'Sadaļa «Paziņojumi»');
  const reader = x('Archive reader', 'Читатель архива', 'Arhīva lasītājs');
  const roleName = x('Role', 'Роль', 'Loma');
  const admin = x(`${PEOPLE.admin}, administrator`, `${PEOPLE.admin}, администратор`, `${PEOPLE.admin}, administrators`);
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
                  'The name of the curator, accounts of employees, the other instances, the other connections',
                  'Имя куратора, аккаунты сотрудников, другие экземпляры, другие подключения',
                  'Kuratora vārdu, darbinieku kontus, citus eksemplārus, citus savienojumus',
                ),
                withheld: true,
              },
            ],
          ],
        },
        {
          kind: 'form',
          action: w.to('assign'),
          cancel: w.link('cancel', t.cancel, 'quiet'),
          submit: x('Assign the role', 'Назначить роль', 'Piešķirt lomu'),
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
              hint: x(`Approved for ${ORG.name}. Set by ${admin}.`, `Утверждён для ${ORG.name}. Задал: ${admin}.`, `Apstiprināts ${ORG.name} vajadzībām. Iestatīja: ${admin}.`),
            },
            {
              name: 'responsible',
              label: x('Who answers for it', 'Кто за него отвечает', 'Kas par to atbild'),
              value: 'curator',
              options: [
                ['curator', x(`${PEOPLE.curator}, curator`, `${PEOPLE.curator}, куратор`, `${PEOPLE.curator}, kuratore`)],
                ['admin', admin],
              ],
              hint: x('This person answers for the role. Courier gets nothing personal of theirs.', 'Этот человек отвечает за роль. Ничего личного от него Courier не получает.', 'Šis cilvēks atbild par lomu. Courier no viņa neko personisku nesaņem.'),
            },
            { name: 'role', label: roleName, value: 'reader', options: [['reader', reader], ['drafter', x('Draft writer', 'Автор черновиков', 'Melnrakstu autors')]] },
            { name: 'env', label: t.environment, value: 'live', options: [['test', t.test], ['live', t.live]] },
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
  const states: Record<string, () => AppSpec> = {
    assign: () => ({ ...assigning(), events: { 'not-sent': x('The role could not be assigned', 'Роль не удалось назначить', 'Lomu neizdevās piešķirt') } }),
    'not-sent': () => assigning(unsent(locale, w.pair, x('The role was not assigned', 'Роль не назначена', 'Loma nav piešķirta'))),
    assigned: () => ({
      title: x('Courier has a service role', 'У Courier есть служебная роль', 'Courier ir dienesta loma'),
      crumb,
      frame,
      lead: x(
        `Quay Forum admits Courier as a service subject of ${ORG.name}. It never appears as an employee and inherits nothing personal from its curator.`,
        `Quay Forum допускает Courier как служебный субъект ${ORG.name}. Он никогда не выглядит сотрудником и ничего личного от куратора не наследует.`,
        `Quay Forum pielaiž Courier kā ${ORG.name} dienesta subjektu. Tas nekad neizskatās pēc darbinieka un no kuratora neko personisku nemanto.`,
      ),
      marks: [
        [roleName, ring(reader, 'lit')],
        [t.environment, t.live],
        [scope, section],
        [x('Answers for it', 'Отвечает за него', 'Par to atbild'), PEOPLE.curator],
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('1 instance, 1 identity of its own', '1 экземпляр, 1 собственная идентичность', '1 eksemplārs, 1 sava identitāte'),
          head: [x('Instance', 'Экземпляр', 'Eksemplārs'), x('Service identity', 'Служебная идентичность', 'Dienesta identitāte'), x('State', 'Состояние', 'Stāvoklis')],
          rows: [{ cells: [x('Server', 'Сервер', 'Serveris'), mono(SUBJECT), ring(x('Active', 'Активен', 'Aktīvs'), 'lit')] }],
        },
        {
          kind: 'facts',
          rows: [
            [
              x('A second instance', 'Второй экземпляр', 'Otrs eksemplārs'),
              x('Gets an identity of its own, never a copy of this one', 'Получит собственную идентичность, а не копию этой', 'Saņems pats savu identitāti, nevis šīs kopiju'),
            ],
            [
              x('Checked at every admission', 'Проверяется при каждом допуске', 'Pārbauda katrā pielaidē'),
              x('That the role holds and the instance is not excluded', 'Что роль действует и экземпляр не исключён', 'Ka loma ir spēkā un eksemplārs nav izslēgts'),
            ],
            [x('Data of a person', 'Данные человека', 'Cilvēka dati'), x('None. They need a separate delegation.', 'Нет. Для них нужно отдельное делегирование.', 'Nav. Tiem vajadzīga atsevišķa deleģēšana.')],
          ],
        },
      ],
      acts: { open: x('Open the agents', 'Открыть агентов', 'Atvērt aģentus') },
    }),
    'role-ended': () => ({
      title: x('The service role ended', 'Служебная роль завершена', 'Dienesta loma ir beigusies'),
      crumb,
      frame,
      lead: x(
        `${ORG.name} ended the role of Courier at Quay Forum. The next time Courier asks to be admitted, it is refused.`,
        `${ORG.name} завершила роль Courier на Quay Forum. При следующем запросе допуска Courier получит отказ.`,
        `${ORG.name} izbeidza Courier lomu Quay Forum. Nākamajā pielaides pieprasījumā Courier saņems atteikumu.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [roleName, [reader, ring(x('Ended', 'Завершена', 'Beigusies'), 'over')]],
            [x('Ended', 'Завершена', 'Beidzās'), d.yesterday],
            [x('Ended by', 'Кто завершил', 'Kas izbeidza'), admin],
            [x('Next admission', 'Следующий допуск', 'Nākamā pielaide'), x('Refused', 'Отказ', 'Atteikums')],
            [subject, [mono(SUBJECT), x('Kept in the history, cannot be used', 'Остался в истории, использовать нельзя', 'Paliek vēsturē, izmantot nevar')]],
          ],
        },
      ],
      acts: { new: { text: x('Assign a new role', 'Назначить новую роль', 'Piešķirt jaunu lomu'), kind: 'quiet' }, open: { text: x('Open the agents', 'Открыть агентов', 'Atvērt aģentus'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const device: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const frame = gate(locale, hotel);
  const toConnections = { text: t.toConnections, kind: 'quiet' as const };
  const codeLabel = x('Code', 'Код', 'Kods');
  const term = x('Term of the connection', 'Срок подключения', 'Savienojuma termiņš');
  // The code as a form. top: the message of a code that was not sent, above the same form with the code still in it.
  const coded = (top?: Block[], value?: string): AppSpec => ({
      title: x('Enter the code', 'Введите код', 'Ievadiet kodu'),
      // The service is not known until the code is entered, so the frame names none.
      frame: { signed: true },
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
          submit: x('Continue', 'Продолжить', 'Turpināt'),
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
              hint: x(`Type it as shown, for example ${CODE}.`, `Введите как показано, например ${CODE}.`, `Ievadiet, kā rādīts, piemēram, ${CODE}.`),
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
        'not-sent': x('The code could not be sent', 'Код не удалось отправить', 'Kodu neizdevās nosūtīt'),
        paused: x('The code came from a paused installation', 'Код пришёл от приостановленной установки', 'Kods nāca no apturētas instalācijas'),
      },
    }),
    'code-not-sent': () => coded(unsent(locale, w.pair, x('The code was not sent', 'Код не отправлен', 'Kods nav nosūtīts')), CODE),
    // A paused installation cannot open a connection: the request is refused before anything is asked of the owner.
    'paused-instance': () => ({
      title: x('The request was refused', 'Запрос отклонён', 'Pieprasījums ir noraidīts'),
      frame,
      lead: x(
        'This code came from Server, which is paused. A paused installation cannot sign in, act or open a connection, so nothing is asked of you.',
        'Этот код пришёл от сервера, а он приостановлен. Приостановленная установка не может входить, действовать и открывать подключения, поэтому от вас ничего не требуется.',
        'Šis kods nāca no servera, kas ir apturēts. Apturēta instalācija nevar pierakstīties, darboties vai atvērt savienojumu, tāpēc no jums nekas netiek prasīts.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Asked by', 'Кто просит', 'Kas lūdz'), [x('Atlas, instance Server', 'Atlas, экземпляр «Сервер»', 'Atlas, eksemplārs «Serveris»'), mono(KEY.server), ring(x('Paused', 'Приостановлен', 'Apturēts'), 'open')]],
            [codeLabel, [mono(CODE), x('Closed. It cannot be used again.', 'Закрыт. Повторно использовать нельзя.', 'Slēgts. Atkārtoti izmantot nevar.')]],
            [x('Connection', 'Подключение', 'Savienojums'), ring(x('Not created', 'Не создано', 'Nav izveidots'), 'over')],
            [x('Hotel Linden received', 'Hotel Linden получил', 'Hotel Linden saņēma'), t.nothing],
            [
              x('What you can do', 'Что можете сделать вы', 'Ko varat darīt jūs'),
              x('Restore Server under Instances, or start the request from Laptop, which is active.', 'Восстановить сервер в разделе «Экземпляры» или начать запрос с ноутбука: он активен.', 'Atjaunot serveri sadaļā «Eksemplāri» vai sākt pieprasījumu no klēpjdatora, kas ir aktīvs.'),
            ],
          ],
        },
      ],
      acts: { instances: { text: x('Open the instances', 'Открыть экземпляры', 'Atvērt eksemplārus'), kind: 'primary' } },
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
            [x('Asked by', 'Кто просит', 'Kas lūdz'), [x('Atlas, instance Laptop', 'Atlas, экземпляр «Ноутбук»', 'Atlas, eksemplārs «Klēpjdators»'), mono(KEY.laptop), ring(x('Active', 'Активен', 'Aktīvs'), 'lit')]],
            [codeLabel, [mono(CODE), x('Valid for 9 minutes 40 seconds more', 'Действует ещё 9 минут 40 секунд', 'Derīgs vēl 9 minūtes 40 sekundes')]],
            [
              x('You confirm', 'Вы подтверждаете', 'Jūs apstiprināt'),
              x('One connection of Atlas with Hotel Linden, in the test environment', 'Одно подключение Atlas к Hotel Linden в тестовой среде', 'Vienu Atlas savienojumu ar Hotel Linden testa vidē'),
            ],
            [term, [d.until, x('It ends then, or earlier if you revoke it.', 'Оно заканчивается тогда или раньше, если вы его отзовёте.', 'Tas beidzas tad vai agrāk, ja to atsaucat.')]],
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
        [x('Connection', 'Подключение', 'Savienojums'), ring(x('Active since 14:10 EET', 'Активно с 14:10 EET', 'Aktīvs kopš 14:10 EET'), 'lit')],
        [x('Name at Hotel Linden', 'Имя в Hotel Linden', 'Vārds Hotel Linden'), mono(hotel.link)],
        [t.rights, ring(t.noneYet, 'open')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [term, d.until],
            [codeLabel, [mono(CODE), x('Used. It cannot be used again.', 'Использован. Повторно использовать нельзя.', 'Izmantots. Atkārtoti izmantot nevar.')]],
          ],
        },
      ],
      acts: { rights: { text: x('Decide the rights', 'Решить по правам', 'Lemt par tiesībām'), kind: 'primary' }, connections: toConnections },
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
      blocks: [{ kind: 'facts', rows: [[codeLabel, mono(CODE)], [x('Expired', 'Истёк', 'Beidzās'), d.now]] }],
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
            [x('Completed', 'Выполнена', 'Izpildīts'), d.earlier],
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
      submit: x('Log in', 'Войти', 'Pieteikties'),
      off: x('The form of Quay Forum itself. It does nothing in this demonstration.', 'Собственная форма Quay Forum. В этой демонстрации она ничего не делает.', 'Paša Quay Forum veidlapa. Šajā demonstrācijā tā neko nedara.'),
      fields: [
        { name: 'login', label: x('Username or e-mail', 'Имя пользователя или почта', 'Lietotājvārds vai e-pasts') },
        { name: 'password', label: x('Password', 'Пароль', 'Parole'), type: 'password' },
      ],
    },
  ];
  const agents: Block = { kind: 'head', text: x('For AI agents', 'Для ИИ-агентов', 'MI aģentiem') };
  const register = x('Register an AI agent', 'Регистрация ИИ-агента', 'Reģistrēt MI aģentu');
  const signIn = x('Sign in with AI agent', 'Вход с ИИ-агентом', 'Ieeja ar MI aģentu');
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
  'D11-CONNECT': { build: connect, frame: 'console', nav: 'connections', base: 'discovered', noun: ['what the service supports', 'возможности сервиса', 'pakalpojuma iespējas'], part: ['The limits of the service', 'ограничения сервиса', 'pakalpojuma ierobežojumi'] },
  'D11-REGISTER': { build: register, frame: 'gate', base: 'review', noun: ['the registration request', 'заявка на регистрацию', 'reģistrācijas pieteikums'], part: ['The moderation rules', 'правила модерации', 'moderācijas noteikumi'] },
  'D11-SIGNIN': {
    build: signin,
    frame: 'gate',
    base: 'repeat',
    noun: ['the sign-in', 'вход', 'pierakstīšanās'],
    part: ['The previous sign-in', 'предыдущий вход', 'iepriekšējā pierakstīšanās'],
    says: {
      stale: ['This sign-in is finished. The session may have ended since: refresh to see how it stands now.', 'Этот вход завершён. С тех пор сеанс мог закончиться: обновите страницу, чтобы увидеть, как обстоит дело сейчас.', 'Šī pierakstīšanās ir pabeigta. Sesija kopš tā laika var būt beigusies: atsvaidziniet, lai redzētu, kā ir tagad.'],
      reopen: ['This is the recorded result of the sign-in. Opening it again signed nobody in a second time.', 'Это записанный результат входа. Повторное открытие не привело ко второму входу.', 'Šis ir ierakstītais pierakstīšanās rezultāts. Atkārtota atvēršana nevienu nepierakstīja otrreiz.'],
    },
  },
  'D11-LINK': { build: link, frame: 'gate', base: 'confirm', noun: ['the link', 'привязка', 'saite'], part: ['The policy of the service', 'политика сервиса', 'pakalpojuma politika'] },
  'D11-SERVICE-ROLE': { build: role, frame: 'console', nav: 'connections', base: 'assign', noun: ['the service role', 'служебная роль', 'dienesta loma'], part: ['The list of instances', 'список экземпляров', 'eksemplāru saraksts'] },
  'D11-DEVICE': { build: device, frame: 'gate', base: 'review', noun: ['the request of the installation', 'заявка установки', 'instalācijas pieteikums'], part: ['The build of the installation', 'сборка установки', 'instalācijas būvējums'] },
  'D11-EMBED': { build: embed, frame: 'host', base: 'both', noun: ['the buttons for AI agents', 'кнопки для ИИ-агентов', 'pogas MI aģentiem'], part: ['The status line', 'строка состояния', 'stāvokļa rinda'] },
};
