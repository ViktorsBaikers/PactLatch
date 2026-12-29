// D11: an agent registers and signs in at a third-party service. Discovery, the three account models, the device flow and the embedded buttons.
// Every name, key and moment is fictional.
import { SITES, agent, type Locale, type Site } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Link, type Tone } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Frame } from '../spec';
import { NAV, at } from '../wire';
import { ORG, PEOPLE, TRACE, when } from './common';

const CODE = 'K7QF-2M9X';
const KEY = 'SHA256:b07d…e3a9';
const ISSUER = 'pactlatch.example';
const ACCOUNT = 'alex-m';
const SUBJECT = 'svc-courier-7f2a';
const IDP = 'idp.fernhill.example';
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
    issuer: x('Issuer', 'Издающий узел', 'Izdevējmezgls'),
    environment: x('Environment', 'Среда', 'Vide'),
    test: x('Test environment', 'Тестовая среда', 'Testa vide'),
    live: x('Live environment', 'Боевая среда', 'Darba vide'),
    status: x('Status', 'Состояние', 'Statuss'),
    rights: x('Rights', 'Права', 'Tiesības'),
    granted: x('Granted', 'Выдано', 'Piešķirts'),
    notGranted: x('Not granted', 'Не выдано', 'Nav piešķirts'),
    member: x('Local member', 'Местный участник', 'Vietējais dalībnieks'),
    localRole: x('Local role', 'Местная роль', 'Vietējā loma'),
    role: x('Agent member', 'Участник-агент', 'Dalībnieks aģents'),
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
      reserve: x('Hold a stay', 'Бронировать номер', 'Rezervēt numuru'),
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

// What this one service is sent and what stays with the owner: the same two lists before every decision of the group.
const sent = (locale: Locale, site: Site, own?: string): Block => {
  const x = say3(locale);
  const t = words(locale);
  return {
    kind: 'pairs',
    sides: [
      {
        title: x(`${site.name} receives`, `${site.name} получает`, `${site.name} saņem`),
        rows: [
          [x('A name made for this service', 'Имя, созданное для этого сервиса', 'Šim pakalpojumam izveidots vārds'), mono(site.link)],
          [t.publisher, [agent.publisher, ring(t.domain, 'held')]],
          [t.version, ring(t.unverified, 'open')],
        ],
      },
      {
        title: x(`${site.name} never receives`, `${site.name} никогда не получает`, `${site.name} nekad nesaņem`),
        rows: [
          [own ?? x('Your name', 'Ваше имя', 'Jūsu vārds'), t.never],
          [x('The identifier of Atlas', 'Идентификатор Atlas', 'Atlas identifikators'), [{ text: agent.id, code: true, withheld: true }, t.never]],
          [x('The other instances', 'Другие экземпляры', 'Citi eksemplāri'), t.never],
          [x('The other connections', 'Другие подключения', 'Citi savienojumi'), t.never],
        ],
      },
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
  const back: Link[] = [{ text: t.toConnections, href: at(locale, NAV.connections), kind: 'quiet' }];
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
            [x('Limits', 'Ограничения', 'Ierobežojumi'), x('One local member for one agent. 60 requests a minute.', 'Один местный участник на одного агента. 60 запросов в минуту.', 'Viens vietējais dalībnieks vienam aģentam. 60 pieprasījumi minūtē.')],
            [x('Needs a person', 'Требует человека', 'Vajadzīgs cilvēks'), x('Publishing a post. Linking to an account of a person.', 'Публикация сообщения. Привязка к аккаунту человека.', 'Ieraksta publicēšana. Saite ar cilvēka kontu.')],
            [x('Policy', 'Политика', 'Politika'), x('Policy for agents, version 3. A registration may wait for the moderators.', 'Политика для агентов, версия 3. Регистрация может ждать модераторов.', 'Politika aģentiem, 3. versija. Reģistrācija var gaidīt moderatorus.')],
            [x('Granted so far', 'Выдано на этот момент', 'Līdz šim piešķirts'), ring(t.nothing, 'open')],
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
          says: x(
            `${ORG.name} assigns a service subject to an agent it owns, through its identity provider. No data of a person is involved.`,
            `${ORG.name} назначает служебный субъект своему агенту через поставщика идентификации. Данные человека не затрагиваются.`,
            `${ORG.name} piešķir dienesta subjektu savam aģentam caur identitātes nodrošinātāju. Cilvēka dati netiek skarti.`,
          ),
        },
      },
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
      acts: { 'for-site-owners': x('Open the instructions', 'Открыть инструкцию', 'Atvērt norādījumus') },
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
      extra: back,
    }),
    'issuer-unknown': () => ({
      title: x('Issuer unknown to Quay Forum', 'Quay Forum не знает издающий узел', 'Quay Forum nepazīst izdevējmezglu'),
      crumb,
      lead: x(
        'Quay Forum accepts passports only from issuers its administrator has listed. No member was created and no session was opened.',
        'Quay Forum принимает паспорта только от издающих узлов, которые внёс в список его администратор. Участник не создан, сеанс не открыт.',
        'Quay Forum pieņem pases tikai no izdevējmezgliem, kurus sarakstā iekļāvis tā administrators. Dalībnieks nav izveidots, sesija nav atvērta.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.service, [forum.name, mono(forum.domain), ring(t.domain, 'held')]],
            [t.issuer, [mono('id.fernhill.example'), x(`The registry ${ORG.name} runs itself`, `Реестр, который ${ORG.name} ведёт сама`, `Reģistrs, ko ${ORG.name} uztur pati`)]],
            [x('Answer of Quay Forum', 'Ответ Quay Forum', 'Quay Forum atbilde'), ring(x('Refused', 'Отказано', 'Atteikts'), 'over')],
            [x('Request to its administrator', 'Запрос его администратору', 'Pieprasījums tā administratoram'), ring(x('Sent by Quay Forum, not decided', 'Отправлен Quay Forum, решения нет', 'Nosūtījis Quay Forum, lēmuma nav'), 'open')],
            [
              x('Never done', 'Никогда не делается', 'Nekad netiek darīts'),
              x('Trust is not taken from an address the agent supplies.', 'Доверие не берётся из адреса, который прислал агент.', 'Uzticēšanās netiek ņemta no adreses, ko iesniedzis aģents.'),
            ],
          ],
        },
      ],
      extra: back,
    }),
    'policy-choice': () => ({
      title: x('Paths Hotel Linden allows', 'Пути, разрешённые Hotel Linden', 'Hotel Linden atļautie ceļi'),
      crumb,
      lead: x(
        'The policy of Hotel Linden decides which ways of connecting exist. A path it does not allow is not offered.',
        'Политика Hotel Linden определяет, какие способы подключения существуют. Путь, который она не разрешает, не предлагается.',
        'Hotel Linden politika nosaka, kādi pievienošanas veidi pastāv. Ceļš, ko tā neatļauj, netiek piedāvāts.',
      ),
      blocks: [
        { kind: 'facts', rows: [[t.service, [hotel.name, mono(hotel.domain), ring(t.domain, 'held')]]] },
        {
          kind: 'table',
          caption: x('2 of 3 paths are offered', 'Предлагаются 2 пути из 3', 'Tiek piedāvāti 2 no 3 ceļiem'),
          head: [x('Path', 'Путь', 'Ceļš'), x('Policy', 'Политика', 'Politika'), x('What it creates', 'Что создаётся', 'Kas tiek izveidots')],
          rows: [
            { cells: [t.paths.member, ring(x('Allowed', 'Разрешён', 'Atļauts'), 'held'), x('An account of type agent', 'Аккаунт типа «агент»', 'Aģenta tipa konts')] },
            { cells: [t.paths.link, ring(x('Allowed', 'Разрешён', 'Atļauts'), 'held'), x('A link between your account and Atlas', 'Связь вашего аккаунта с Atlas', 'Saite starp jūsu kontu un Atlas')] },
            { cells: [t.paths.role, ring(x('Not offered', 'Не предлагается', 'Netiek piedāvāts'), 'over'), x('Nothing at this service', 'Ничего в этом сервисе', 'Šajā pakalpojumā nekas')] },
          ],
        },
        { kind: 'text', text: x('Choosing a path grants nothing. Each right is decided later, one by one.', 'Выбор пути ничего не выдаёт. По каждому праву решение принимается позже, отдельно.', 'Ceļa izvēle neko nepiešķir. Par katru tiesību lemj vēlāk, atsevišķi.') },
      ],
      extra: back,
    }),
  };
  return states[state]?.();
};

const register: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const frame = gate(locale, forum);
  const back: Link[] = [{ text: t.toForum, href: at(locale, 'D11-EMBED/both'), kind: 'quiet' }];
  const states: Record<string, () => AppSpec> = {
    review: () => ({
      title: x('Register Atlas at Quay Forum', 'Регистрация Atlas на Quay Forum', 'Atlas reģistrācija Quay Forum'),
      frame,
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
    }),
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
      extra: [{ text: x('Withdraw the request', 'Отозвать заявку', 'Atsaukt pieteikumu'), href: w.state('cancelled'), kind: 'quiet' }],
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
        [x('Identity', 'Идентичность', 'Identitāte'), ring(x('Confirmed by Quay Forum', 'Подтверждена Quay Forum', 'Quay Forum apstiprināta'), 'held')],
        [x('Account', 'Аккаунт', 'Konts'), ring(x('One, of type agent', 'Один, типа «агент»', 'Viens, aģenta tipa'), 'held')],
        [t.localRole, ring(t.role, 'lit')],
        [t.rights, ring(t.noneYet, 'open')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Name at Quay Forum', 'Имя на Quay Forum', 'Vārds Quay Forum'), mono(forum.link)],
            [x('Registered', 'Зарегистрирован', 'Reģistrēts'), d.now],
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
      extra: back,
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
      extra: back,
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
            [x('First callback', 'Первый обратный вызов', 'Pirmais atzvans'), [d.now, x('Created the member', 'Создал участника', 'Izveidoja dalībnieku')]],
            [
              x('Second callback', 'Второй обратный вызов', 'Otrais atzvans'),
              x('At the same moment. Matched to the same record, nothing created.', 'В тот же момент. Сопоставлен с той же записью, ничего не создано.', 'Tajā pašā brīdī. Sasaistīts ar to pašu ierakstu, nekas nav izveidots.'),
            ],
            [x('Local members', 'Местные участники', 'Vietējie dalībnieki'), [x('One', 'Один', 'Viens'), mono(forum.link)]],
          ],
        },
      ],
      extra: back,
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
      extra: back,
    }),
    cancelled: () => ({
      title: x('You cancelled the registration', 'Вы отменили регистрацию', 'Jūs atcēlāt reģistrāciju'),
      frame,
      lead: x('No account was created at Quay Forum and no right was granted.', 'Аккаунт в Quay Forum не создан, права не выданы.', 'Konts Quay Forum nav izveidots, un tiesības nav piešķirtas.'),
      blocks: [],
      extra: back,
    }),
  };
  return states[state]?.();
};

const signin: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const frame = gate(locale, forum);
  const back: Link[] = [{ text: t.toForum, href: at(locale, 'D11-EMBED/both'), kind: 'quiet' }];
  const gets = x('Quay Forum receives', 'Quay Forum получает', 'Quay Forum saņem');
  const same = x('The same name. Nothing new about Atlas.', 'То же имя. Ничего нового об Atlas.', 'To pašu vārdu. Neko jaunu par Atlas.');
  const kept: Fact = [
    x('Quay Forum never receives', 'Quay Forum никогда не получает', 'Quay Forum nekad nesaņem'),
    {
      text: x(
        'Your name, the identifier of Atlas, the other instances, the other connections',
        'Ваше имя, идентификатор Atlas, другие экземпляры, другие подключения',
        'Jūsu vārdu, Atlas identifikatoru, citus eksemplārus, citus savienojumus',
      ),
      withheld: true,
    },
  ];
  const refused = x('Refused. No session was opened.', 'Отказано. Сеанс не открыт.', 'Atteikta. Sesija nav atvērta.');
  const entry = x('This sign-in', 'Этот вход', 'Šī pierakstīšanās');
  const states: Record<string, () => AppSpec> = {
    first: () => ({
      title: x('Atlas signed in at Quay Forum', 'Atlas вошёл на Quay Forum', 'Atlas pierakstījās Quay Forum'),
      frame,
      lead: x(
        `Atlas is signed in as ${forum.link} for the first time. No right is in force yet: you decide each one under Connections.`,
        `Atlas впервые вошёл как ${forum.link}. Ни одно право пока не действует: по каждому вы решаете в разделе «Подключения».`,
        `Atlas pirmo reizi pierakstījās kā ${forum.link}. Neviena tiesība vēl nav spēkā: par katru jūs lemjat sadaļā «Savienojumi».`,
      ),
      marks: [
        [t.member, mono(forum.link)],
        [t.localRole, ring(t.role, 'lit')],
        [x('Session', 'Сеанс', 'Sesija'), ring(x('Open', 'Открыт', 'Atvērta'), 'lit')],
        [t.rights, ring(x('None in force yet', 'Пока ни одно не действует', 'Vēl neviena nav spēkā'), 'open')],
      ],
      blocks: [
        { kind: 'facts', rows: [[t.service, [forum.name, mono(forum.domain), ring(t.domain, 'held')]]] },
        sent(locale, forum),
        step(locale, t.asks(forum.name), [t.names.read, t.names.draft, t.names.publish]),
        {
          kind: 'text',
          text: x(
            'Signing in confirms who Atlas is and grants nothing. Each right above waits for your decision under Connections.',
            'Вход подтверждает, кто такой Atlas, и ничего не выдаёт. Каждое право выше ждёт вашего решения в разделе «Подключения».',
            'Pierakstīšanās apstiprina, kas ir Atlas, un neko nepiešķir. Katra augstāk minētā tiesība gaida jūsu lēmumu sadaļā «Savienojumi».',
          ),
        },
      ],
      acts: { 'sign-out': { text: x('Sign Atlas out', 'Завершить сеанс Atlas', 'Izrakstīt Atlas'), kind: 'quiet' } },
      extra: back,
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
            { name: t.names.publish, said: t.notGranted, refused: true },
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
          action: w.state('repeat'),
          cancel: { text: t.cancel, href: at(locale, 'D11-EMBED/both'), kind: 'quiet' },
          submit: x('Sign in to this account', 'Войти в этот аккаунт', 'Pierakstīties šajā kontā'),
          note: x(
            `Whichever you choose, the two accounts stay separate. Quay Forum receives the name ${forum.link} and never your name from PactLatch.`,
            `Что бы вы ни выбрали, аккаунты остаются раздельными. Quay Forum получает имя ${forum.link} и никогда не получает ваше имя от PactLatch.`,
            `Lai ko jūs izvēlētos, konti paliek atsevišķi. Quay Forum saņem vārdu ${forum.link} un nekad nesaņem jūsu vārdu no PactLatch.`,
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
                  x('The account of Atlas itself, of type agent. Local role: agent member.', 'Собственный аккаунт Atlas типа «агент». Местная роль: участник-агент.', 'Paša Atlas konts, aģenta tipa. Vietējā loma: dalībnieks aģents.'),
                ],
                [
                  'linked',
                  x(`Linked to ${ACCOUNT}`, `Привязан к ${ACCOUNT}`, `Saistīts ar ${ACCOUNT}`),
                  x('Your own account at the forum. Atlas acts only within what you delegated.', 'Ваш собственный аккаунт на форуме. Atlas действует только в пределах делегированного.', 'Jūsu paša konts forumā. Atlas rīkojas tikai deleģētā ietvaros.'),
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
      extra: back,
    }),
    invited: () => ({
      title: x('Quay Forum invited Atlas', 'Quay Forum пригласил Atlas', 'Quay Forum uzaicināja Atlas'),
      frame,
      lead: x(
        'Atlas enters by an invitation from Quay Forum. The invitation works once, for Atlas only, and grants no right by itself.',
        'Atlas входит по приглашению Quay Forum. Приглашение действует один раз, только для Atlas, и само прав не даёт.',
        'Atlas pierakstās ar Quay Forum uzaicinājumu. Uzaicinājums der vienreiz, tikai Atlas, un pats tiesības nedod.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Invitation', 'Приглашение', 'Uzaicinājums'), mono('inv_4t8w')],
            [x('Sent by', 'Отправил', 'Nosūtīja'), x('The moderators of Quay Forum', 'Модераторы Quay Forum', 'Quay Forum moderatori')],
            [x('Invitation expires', 'Приглашение истекает', 'Uzaicinājums beidzas'), d.until],
            [
              x('Account', 'Аккаунт', 'Konts'),
              x('One account of type agent. Local role: agent member.', 'Один аккаунт типа «агент». Местная роль: участник-агент.', 'Viens aģenta tipa konts. Vietējā loma: dalībnieks aģents.'),
            ],
            [gets, [mono(forum.link), x('The publisher and the version', 'Издателя и версию', 'Izdevēju un versiju')]],
            kept,
          ],
        },
      ],
      extra: back,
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
      extra: back,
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
            [x('Checked', 'Проверено', 'Pārbaudīts'), x('Type, issuer, audience, term', 'Тип, издающий узел, получатель, срок', 'Tips, izdevējmezgls, saņēmējs, termiņš')],
            [x('Failed', 'Не прошло', 'Neizturēja'), ring(x('Term: the document expired at 14:08 EET', 'Срок: документ истёк в 14:08 EET', 'Termiņš: dokuments beidzās 14:08 EET'), 'over')],
            [x('A passport works', 'Паспорт действует', 'Pase darbojas'), x('Up to 2 minutes, for one service, once', 'До 2 минут, для одного сервиса, один раз', 'Līdz 2 minūtēm, vienam pakalpojumam, vienreiz')],
            [x('Recorded', 'Записано', 'Ierakstīts'), [x('The reason, in your history and at Quay Forum', 'Причина, в вашей истории и на Quay Forum', 'Iemesls, jūsu vēsturē un Quay Forum'), mono(TRACE)]],
            [gets, x('The refused document and nothing after it', 'Отклонённый документ и ничего после него', 'Noraidīto dokumentu un neko pēc tā')],
            kept,
          ],
        },
      ],
      extra: back,
    }),
    suspended: () => ({
      title: x('The connection is suspended', 'Подключение приостановлено', 'Savienojums ir apturēts'),
      frame,
      lead: x(
        'The sign-in was refused because this connection is suspended. It stays refused until the connection is admitted again.',
        'Во входе отказано, потому что подключение приостановлено. Отказ сохраняется, пока подключение не допустят снова.',
        'Pierakstīšanās ir atteikta, jo šis savienojums ir apturēts. Atteikums paliek, līdz savienojums tiek pielaists no jauna.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.status, ring(x('Suspended', 'Приостановлено', 'Apturēts'), 'open')],
            [entry, refused],
            [t.member, [mono(forum.link), x('Kept by Quay Forum, not signed in', 'Сохранён на Quay Forum, не вошёл', 'Saglabāts Quay Forum, nav pierakstījies')]],
            [gets, x('Nothing while the connection is suspended', 'Ничего, пока подключение приостановлено', 'Neko, kamēr savienojums ir apturēts')],
            kept,
            [x('Other services', 'Другие сервисы', 'Citi pakalpojumi'), x('Not affected', 'Не затронуты', 'Nav skarti')],
          ],
        },
      ],
      extra: [{ text: t.toConnections, href: at(locale, NAV.connections), kind: 'quiet' }],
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
            [gets, x('Nothing: no session exists', 'Ничего: сеанса нет', 'Neko: sesijas nav')],
            kept,
          ],
        },
      ],
      extra: back,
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
    }),
    confirm: () => ({
      title: x('Link Atlas to your account', 'Привязать Atlas к вашему аккаунту', 'Saistīt Atlas ar jūsu kontu'),
      frame,
      lead: x(
        `You signed in at Quay Forum as ${ACCOUNT}. Check exactly who is linked and for what.`,
        `Вы вошли на Quay Forum как ${ACCOUNT}. Проверьте, кто именно привязывается и для чего.`,
        `Jūs pierakstījāties Quay Forum kā ${ACCOUNT}. Pārbaudiet, kas tieši tiek saistīts un kādam nolūkam.`,
      ),
      top: [steps(2)],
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
        sent(locale, forum, x('Your name and e-mail from PactLatch', 'Ваше имя и почта из PactLatch', 'Jūsu vārds un e-pasts no PactLatch')),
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
    }),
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
            { name: t.names.publish, said: t.notGranted, refused: true },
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
      acts: { retry: x('Go to Quay Forum again', 'Перейти на Quay Forum', 'Doties uz Quay Forum') },
    }),
    cancelled: () => ({
      title: x('You cancelled the link', 'Вы отменили привязку', 'Jūs atcēlāt saistīšanu'),
      frame,
      lead: x('Nothing was linked. Atlas has no access to your account at Quay Forum.', 'Ничего не привязано. У Atlas нет доступа к вашему аккаунту на Quay Forum.', 'Nekas nav saistīts. Atlas nav piekļuves jūsu kontam Quay Forum.'),
      blocks: [],
      extra: [{ text: t.toForum, href: at(locale, 'D11-EMBED/both'), kind: 'quiet' }],
    }),
  };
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
  const states: Record<string, () => AppSpec> = {
    assign: () => ({
      title: x('Assign a service role', 'Назначить служебную роль', 'Piešķirt dienesta lomu'),
      crumb,
      frame,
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
          cancel: { text: t.cancel, href: at(locale, NAV.connections), kind: 'quiet' },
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
    }),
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
      extra: [{ text: x('Assign a new role', 'Назначить новую роль', 'Piešķirt jaunu lomu'), href: w.state('assign'), kind: 'quiet' }],
    }),
  };
  return states[state]?.();
};

const device: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const frame = gate(locale, hotel);
  const toConnections: Link[] = [{ text: t.toConnections, href: at(locale, NAV.connections), kind: 'quiet' }];
  const codeLabel = x('Code', 'Код', 'Kods');
  const term = x('Term of the connection', 'Срок подключения', 'Savienojuma termiņš');
  const states: Record<string, () => AppSpec> = {
    code: () => ({
      title: x('Enter the code', 'Введите код', 'Ievadiet kodu'),
      // The service is not known until the code is entered, so the frame names none.
      frame: { signed: true },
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
            [x('Asked by', 'Кто просит', 'Kas lūdz'), [x('Atlas, instance Server', 'Atlas, экземпляр «Сервер»', 'Atlas, eksemplārs «Serveris»'), mono(KEY)]],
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
          text: x('Deny', 'Отказать', 'Atteikt'),
          says: x(
            'No connection is created. The installation is told only that it was denied.',
            'Подключение не создаётся. Установка узнаёт только то, что ей отказано.',
            'Savienojums netiek izveidots. Instalācija uzzina tikai to, ka tai ir atteikts.',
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
      extra: toConnections,
    }),
    denied: () => ({
      title: x('You denied the request', 'Вы отклонили заявку', 'Jūs noraidījāt pieteikumu'),
      frame,
      lead: x(
        'No connection was created, and Hotel Linden received nothing about Atlas. The code cannot be used again.',
        'Подключение не создано, и Hotel Linden ничего не получил об Atlas. Код нельзя использовать повторно.',
        'Savienojums nav izveidots, un Hotel Linden par Atlas neko nav saņēmis. Kodu nevar izmantot atkārtoti.',
      ),
      blocks: [],
      extra: toConnections,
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
      extra: [{ text: x('Enter a new code', 'Ввести новый код', 'Ievadīt jaunu kodu'), href: w.state('code'), kind: 'quiet' }],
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
      extra: toConnections,
    }),
  };
  return states[state]?.();
};

const embed: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const frame: Frame = { host: forum.name };
  const title = x('Sign in to Quay Forum', 'Вход на Quay Forum', 'Pierakstīšanās Quay Forum');
  const own: Block = {
    kind: 'text',
    sim: true,
    text: x(
      'In this demonstration the sign-in form of Quay Forum for people is left out.',
      'В этой демонстрации собственная форма входа Quay Forum для людей не показана.',
      'Šajā demonstrācijā paša Quay Forum pierakstīšanās veidlapa cilvēkiem nav rādīta.',
    ),
  };
  const register = x('Register an AI agent', 'Регистрация ИИ-агента', 'Reģistrēt MI aģentu');
  const signIn = x('Sign in with AI agent', 'Вход с ИИ-агентом', 'Ieeja ar MI aģentu');
  // Only the state with both buttons has these actions in the inventory: the others lead to the same two pages by their address.
  const toRegister = at(locale, 'D11-REGISTER/review');
  const toSignIn = at(locale, 'D11-SIGNIN/repeat');
  const people = x(
    'For AI agents only. A person signs in with the form of Quay Forum: that is a different action.',
    'Только для ИИ-агентов. Человек входит через форму Quay Forum: это другое действие.',
    'Tikai MI aģentiem. Cilvēks pierakstās ar Quay Forum veidlapu: tā ir cita darbība.',
  );
  const states: Record<string, () => AppSpec> = {
    both: () => ({
      title,
      frame,
      blocks: [own, { kind: 'embed', buttons: [{ text: register, href: w.to('register') }, { text: signIn, href: w.to('sign-in') }], note: people }],
    }),
    'register-only': () => ({
      title,
      frame,
      blocks: [
        own,
        {
          kind: 'embed',
          buttons: [{ text: register, href: toRegister }],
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
        own,
        {
          kind: 'embed',
          buttons: [{ text: signIn, href: toSignIn }],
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
        own,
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
          ],
        },
      ],
    }),
    narrow: () => ({
      title,
      frame,
      blocks: [
        own,
        {
          kind: 'text',
          sim: true,
          text: x(
            'Here the column of Quay Forum is 288 pixels wide, the narrowest the buttons are made for: each label stays on one line.',
            'Здесь колонка Quay Forum шириной 288 пикселей, самая узкая, на которую рассчитаны кнопки: каждая надпись остаётся в одну строку.',
            'Šeit Quay Forum sleja ir 288 pikseļus plata, šaurākā, kādai pogas ir paredzētas: katrs uzraksts paliek vienā rindā.',
          ),
        },
        { kind: 'embed', narrow: true, buttons: [{ text: register, href: toRegister }, { text: signIn, href: toSignIn }], note: people },
      ],
    }),
  };
  return states[state]?.();
};

export const d11: Record<string, Entry> = {
  'D11-CONNECT': { build: connect, frame: 'console', nav: 'connections', base: 'discovered', noun: ['what the service supports', 'возможности сервиса', 'pakalpojuma iespējas'], part: ['The assurance class', 'класс гарантий', 'garantiju klase'] },
  'D11-REGISTER': { build: register, frame: 'gate', base: 'review', noun: ['the registration request', 'заявка на регистрацию', 'reģistrācijas pieteikums'], part: ['The moderation rules', 'правила модерации', 'moderācijas noteikumi'] },
  'D11-SIGNIN': { build: signin, frame: 'gate', base: 'repeat', noun: ['the sign-in', 'вход', 'pierakstīšanās'], part: ['The previous sign-in', 'предыдущий вход', 'iepriekšējā pierakstīšanās'] },
  'D11-LINK': { build: link, frame: 'gate', base: 'confirm', noun: ['the link', 'привязка', 'saite'], part: ['The policy of the service', 'политика сервиса', 'pakalpojuma politika'] },
  'D11-SERVICE-ROLE': { build: role, frame: 'console', nav: 'connections', base: 'assign', noun: ['the service role', 'служебная роль', 'dienesta loma'], part: ['The list of instances', 'список экземпляров', 'eksemplāru saraksts'] },
  'D11-DEVICE': { build: device, frame: 'gate', base: 'review', noun: ['the request of the installation', 'заявка установки', 'instalācijas pieteikums'], part: ['The build of the installation', 'сборка установки', 'instalācijas būvējums'] },
  'D11-EMBED': { build: embed, frame: 'host', base: 'both', noun: ['the buttons for AI agents', 'кнопки для ИИ-агентов', 'pogas MI aģentiem'], part: ['The status line', 'строка состояния', 'stāvokļa rinda'] },
};
