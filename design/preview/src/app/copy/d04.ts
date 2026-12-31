// D04: a person signs in and works in the cabinet. Sign-in through an identity provider, recovery, an invitation, the choice of a cabinet,
// the first run of an organization, the frame itself, and the person's own pages: decisions, grants, devices, operations, settings.
// Every name, address, amount and moment is fictional.
import { AGREED, LIMITS, SITES, agent, airline, money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Field } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Frame } from '../spec';
import { LANGUAGES, ORG, PEOPLE, standard as shared, trace, when } from './common';

const MAIL = 'alex@fernhill.example';
const IDP = { name: ORG.name, domain: `id.${ORG.domain}` };
const OTHER = { name: 'Tern ID', domain: 'ternid.example' };
const SPENT = { hotel: 14200, shop: 1850 };
const HOTEL_LIMIT = LIMITS.reserve!;
const SHOP_LIMIT = LIMITS.order!;
// Gate pages a signed-in person sees before a cabinet is chosen.
const signed: Frame = { signed: true };

const words = (locale: Locale) => {
  const x = say3(locale);
  return {
    home: x('Home', 'Главная', 'Sākums'),
    test: x('Test environment', 'Тестовая среда', 'Testa vide'),
    live: x('Live environment', 'Рабочая среда', 'Darba vide'),
    signIn: x('Sign in', 'Войти', 'Pierakstīties'),
    toSignIn: x('Go to sign-in', 'Перейти ко входу', 'Uz pierakstīšanos'),
    signedAs: x('Signed in as', 'Вы вошли как', 'Pierakstījies kā'),
    provider: x('Identity provider', 'Поставщик идентификации', 'Identitātes nodrošinātājs'),
    org: x('Organization', 'Организация', 'Organizācija'),
    env: x('Environment', 'Среда', 'Vide'),
    yourRole: x('Your role', 'Ваша роль', 'Jūsu loma'),
    owner: x('Owner', 'Владелец', 'Īpašnieks'),
    developer: x('Developer', 'Разработчик', 'Izstrādātājs'),
    agent: x('Agent', 'Агент', 'Aģents'),
    laptop: x('Laptop, Riga', 'Ноутбук, Рига', 'Klēpjdators, Rīga'),
    phone: x('Phone, Riga', 'Телефон, Рига', 'Tālrunis, Rīga'),
    device: x('Device', 'Устройство', 'Ierīce'),
    signedIn: x('Signed in', 'Вход', 'Pierakstīšanās'),
    session: x('Session', 'Сеанс', 'Sesija'),
    thisSession: x('This session', 'Этот сеанс', 'Šī sesija'),
    open: x('Open', 'Открыт', 'Atvērta'),
    kept: x('Agents and grants', 'Агенты и поручения', 'Aģenti un pilnvarojumi'),
    unchanged: x('Not changed', 'Не меняются', 'Nemainās'),
    notEnabled: x('Not enabled', 'Не включена', 'Nav ieslēgta'),
    firstRun: x('Start the first run', 'Начать первый запуск', 'Sākt pirmo palaišanu'),
    filter: x('Filter the list', 'Отфильтровать список', 'Filtrēt sarakstu'),
    address: x('Address', 'Адрес', 'Adrese'),
    delivery: x('Delivery', 'Доставка', 'Piegāde'),
    verification: x('Verification', 'Проверка', 'Pārbaude'),
    match: x('Facts match', 'Факты совпадают', 'Fakti sakrīt'),
    refuse: x('Refuse', 'Отказаться', 'Atteikties'),
    // The installation of Atlas that acted: a thing of the agent, not a device of the person.
    installation: x('Laptop', 'Ноутбук', 'Klēpjdators'),
    notSent: x('No answer in 10 seconds', 'Нет ответа за 10 секунд', 'Nav atbildes 10 sekunžu laikā'),
    unsent: x('The request does not reach the server', 'Запрос не доходит до сервера', 'Pieprasījums nesasniedz serveri'),
  };
};

// A filter above a table. The chosen values are the ones the address carries.
const sift = (locale: Locale, label: string, fields: [name: string, label: string, list: [string, string][]][], chosen: Record<string, string>, clear: string, none: { title: string; text: string }): Block => {
  const x = say3(locale);
  const link = { text: x('Clear filters', 'Сбросить фильтры', 'Notīrīt filtrus'), href: clear };
  return {
    kind: 'filter',
    cols: 'three',
    label,
    fields: fields.map(([name, text, list]): Field => ({ name, label: text, options: [['', x('All', 'Все', 'Visi')], ...list], value: chosen[name] })),
    said: x('Showing {n} of {all}', 'Показано {n} из {all}', 'Parādīti {n} no {all}'),
    clear: link,
    none: { ...none, action: link },
  };
};

type Site = { name: string; domain: string; link: string };

// The records of the personal cabinet: one decision that waits, three operations, the grants at the three services of Atlas and three that ended.
// The flight is a one-time request and never one of the three grants.
const records = (locale: Locale) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const eur = (minor: number) => money(minor, locale);
  const of = (minor: number) => x(`of ${eur(minor)}`, `из ${eur(minor)}`, `no ${eur(minor)}`);
  const inForce: Cell = { text: x('In force', 'Действует', 'Spēkā'), tone: 'lit' };
  const done = x('Done', 'Выполнена', 'Izpildīta');
  const finished: Cell = { text: done, tone: 'held' };
  const match: Cell = { text: t.match, tone: 'held' };
  // An acknowledgement says the recipient received the result. It confirms nothing about the result itself.
  const acked = x('Acknowledged', 'Получена', 'Saņemta');
  const unacked = x('Not acknowledged', 'Не получена', 'Nav saņemta');
  const deadline = x('29 Dec 2026, 14:40 EET', '29 декабря 2026, 14:40 EET', '2026. gada 29. decembrī, 14:40 EET');
  const cols = {
    service: x('Service', 'Сервис', 'Pakalpojums'),
    local: x('Known there as', 'Имя в сервисе', 'Vārds pakalpojumā'),
    allowed: x('Allowed', 'Разрешено', 'Atļauts'),
    left: x('Budget left', 'Остаток бюджета', 'Budžeta atlikums'),
    term: x('Term', 'Срок действия', 'Derīguma termiņš'),
    state: x('State', 'Состояние', 'Stāvoklis'),
    ended: x('Ended', 'Завершено', 'Beidzies'),
    recipient: x('Recipient', 'Получатель', 'Saņēmējs'),
    amount: x('Amount', 'Сумма', 'Summa'),
    deadline: x('Deadline', 'Срок', 'Termiņš'),
  };
  // The local name is an identifier, so it has a cell of its own and is never broken.
  const who = (site: Site, href?: string): Cell[] => [{ text: site.name, href, note: site.domain }, agent.name, { text: site.link, code: true }];
  // Each grant: the service, what is allowed, the budget left, the term, the action a filter matches.
  const active: [Site, string, Cell, string, string][] = [
    [SITES.forum, x('Read, draft', 'Читать, черновики', 'Lasīt, melnraksti'), x('No payments', 'Без платежей', 'Bez maksājumiem'), x('Until revoked', 'До отзыва', 'Līdz atsaukšanai'), 'draft'],
    [
      SITES.hotel,
      x('Search, reserve', 'Искать, бронировать', 'Meklēt, rezervēt'),
      { text: eur(HOTEL_LIMIT - SPENT.hotel), note: of(HOTEL_LIMIT) },
      x('Until 31 Jan 2027, 23:59 EET', 'До 31 января 2027, 23:59 EET', 'Līdz 2027. gada 31. janvārim, 23:59 EET'),
      'reserve',
    ],
    [
      SITES.shop,
      x('Browse, order', 'Смотреть, заказывать', 'Pārlūkot, pasūtīt'),
      { text: eur(SHOP_LIMIT - SPENT.shop), note: of(SHOP_LIMIT) },
      x('Until 5 Jan 2027, 14:10 EET', 'До 5 января 2027, 14:10 EET', 'Līdz 2027. gada 5. janvārim, 14:10 EET'),
      'order',
    ],
  ];
  // Each ended grant: how it ended and, for a revocation, whether the service confirmed it; then the moment it ended.
  const ended: [Site, string, Cell, string, string][] = [
    [
      SITES.shop,
      x('Order once', 'Один заказ', 'Pasūtīt vienreiz'),
      { text: x('Revoked, confirmed by the service', 'Отозвано, сервис подтвердил', 'Atsaukts, pakalpojums apstiprināja'), tone: 'over', note: x('confirmed 09:41 EET', 'подтверждено в 09:41 EET', 'apstiprināts 09:41 EET') },
      d.yesterday,
      'order',
    ],
    [SITES.forum, x('Read', 'Читать', 'Lasīt'), { text: x('Expired', 'Истекло', 'Beidzies'), tone: 'over' }, x('20 Dec 2026, 23:59 EET', '20 декабря 2026, 23:59 EET', '2026. gada 20. decembrī, 23:59 EET'), 'read'],
    [SITES.hotel, x('Reserve once', 'Одна бронь', 'Rezervēt vienreiz'), { text: x('Used up', 'Исчерпано', 'Izlietots'), tone: 'over' }, x('12 Dec 2026, 16:05 EET', '12 декабря 2026, 16:05 EET', '2026. gada 12. decembrī, 16:05 EET'), 'reserve'],
  ];
  const ops: [what: string, note: string, time: string, delivery: { text: string; tone: 'open' | 'held' }, keys: Record<string, string>][] = [
    [x('Reply drafted', 'Черновик ответа', 'Atbildes melnraksts'), `${SITES.forum.name}, ${x('no payment', 'без оплаты', 'bez maksājuma')}`, d.earlier, { text: unacked, tone: 'open' }, { service: 'forum', state: 'done', delivery: 'waiting' }],
    [x('Room reserved', 'Номер забронирован', 'Istaba rezervēta'), `${SITES.hotel.name}, ${eur(SPENT.hotel)}`, d.yesterday, { text: acked, tone: 'held' }, { service: 'hotel', state: 'done', delivery: 'acknowledged' }],
    [x('Order placed', 'Заказ оформлен', 'Pasūtījums veikts'), `${SITES.shop.name}, ${eur(SPENT.shop)}`, x('27 Dec 2026, 16:05 EET', '27 декабря 2026, 16:05 EET', '2026. gada 27. decembrī, 16:05 EET'), { text: acked, tone: 'held' }, { service: 'shop', state: 'done', delivery: 'acknowledged' }],
  ];
  const waiting: Block = {
    kind: 'table',
    caption: x('1 decision waits for you', '1 решение ждёт вас', '1 lēmums gaida jūs'),
    head: [x('Request', 'Запрос', 'Pieprasījums'), cols.recipient, cols.amount, cols.deadline],
    num: [2],
    rows: [{ cells: [{ text: x('Flight booking', 'Бронирование рейса', 'Lidojuma rezervācija'), note: agent.name }, { text: airline.name, note: airline.domain }, eur(AGREED.total), deadline] }],
  };
  return {
    eur,
    cols,
    deadline,
    acked,
    unacked,
    done,
    waiting,
    // part: the delivery of each result is the part of the page that may fail to load. whole: the table itself is that part.
    opsTable: (caption: string, count: number, href?: string, part?: 'delivery' | 'whole'): Block => ({
      kind: 'table',
      caption,
      part: part === 'whole',
      head: [x('Operation', 'Операция', 'Operācija'), t.agent, x('When', 'Когда', 'Kad'), cols.state, t.verification, t.delivery],
      rows: ops.slice(0, count).map(([what, note, time, delivery, keys]) => ({
        keys,
        cells: [{ text: what, href, note }, { text: agent.name, note: t.installation }, time, finished, match, { ...delivery, part: part === 'delivery' }],
      })),
    }),
    // part: the budget left is the part of the page that may fail to load.
    activeTable: (caption: string, href?: string, part = false): Block => ({
      kind: 'table',
      caption,
      head: [cols.service, t.agent, cols.local, cols.allowed, cols.left, cols.term],
      rows: active.map(([site, allowed, left, term]) => ({ cells: [...who(site, href), allowed, typeof left === 'string' ? left : { ...left, part }, term] })),
    }),
    endedTable: (caption: string, href?: string): Block => ({
      kind: 'table',
      caption,
      head: [cols.service, t.agent, cols.local, cols.allowed, cols.state, cols.ended],
      rows: ended.map(([site, allowed, state, day]) => ({ cells: [...who(site, href), allowed, state, day] })),
    }),
    allTable: (caption: string): Block => ({
      kind: 'table',
      caption,
      head: [cols.service, t.agent, cols.local, cols.allowed, cols.state, x('Term, or ended', 'Срок или завершение', 'Termiņš vai beigas')],
      rows: [
        ...active.map(([site, allowed, , term, action]) => ({ keys: { agent: 'atlas', action, state: 'active' }, cells: [...who(site), allowed, inForce, term] })),
        ...ended.map(([site, allowed, state, day, action]) => ({ keys: { agent: 'atlas', action, state: 'ended' }, cells: [...who(site), allowed, state, day] })),
      ],
    }),
  };
};

const signin: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const s = shared(locale);
  const title = x('Sign in', 'Вход', 'Pierakstīšanās');
  // Before the person is signed in a page names the provider by its address only: no organization and no person.
  const idp: [string, Cell] = [t.provider, { text: IDP.domain, code: true }];
  const unchanged: [string, Cell] = [s.error.changed, s.error.nothing];
  const states: Record<string, () => AppSpec> = {
    default: () => ({
      title,
      lead: x(
        'PactLatch asks for no password. Your identity provider checks who you are on its own page.',
        'PactLatch не спрашивает пароль. Кто вы, проверяет ваш поставщик идентификации на своей странице.',
        'PactLatch neprasa paroli. To, kas jūs esat, savā lapā pārbauda jūsu identitātes nodrošinātājs.',
      ),
      blocks: [
        {
          kind: 'form',
          action: w.to('continue'),
          submit: x('Continue to the provider', 'Перейти к поставщику', 'Pāriet pie nodrošinātāja'),
          note: x(
            'Codes and confirmations come as text. No voice call and no spoken code is ever needed.',
            'Коды и подтверждения приходят текстом. Звонок или голосовой код не понадобятся никогда.',
            'Kodi un apstiprinājumi pienāk kā teksts. Balss zvans vai izrunāts kods nekad nav vajadzīgs.',
          ),
          fields: [
            {
              name: 'email',
              label: x('Email address', 'Адрес почты', 'E-pasta adrese'),
              type: 'email',
              required: true,
              hint: x(
                'PactLatch sends you to the provider that signs this address in. No organization and no provider is listed here.',
                'PactLatch направит вас к поставщику, через которого входит этот адрес. Ни организации, ни поставщики здесь не перечислены.',
                'PactLatch nosūtīs jūs pie nodrošinātāja, caur kuru pierakstās šī adrese. Ne organizācijas, ne nodrošinātāji šeit nav uzskaitīti.',
              ),
            },
          ],
        },
        {
          kind: 'text',
          text: x(
            'This page signs in a person. An agent never signs in here: it proves its own key and never uses your sign-in.',
            'Здесь входит человек. Агент здесь не входит: он подтверждает свой ключ и никогда не пользуется вашим входом.',
            'Šeit pierakstās cilvēks. Aģents šeit nepierakstās: tas pierāda savu atslēgu un nekad neizmanto jūsu pierakstīšanos.',
          ),
        },
      ],
      acts: { recover: x('Recover access', 'Восстановить доступ', 'Atjaunot piekļuvi') },
    }),
    'to-idp': () => ({
      title: x('Going to your provider', 'Переход к поставщику', 'Pāreja pie nodrošinātāja'),
      lead: x(
        `You are leaving PactLatch for ${IDP.domain}. That page belongs to the provider, not to PactLatch.`,
        `Вы уходите с PactLatch на ${IDP.domain}. Та страница принадлежит поставщику, а не PactLatch.`,
        `Jūs pārejat no PactLatch uz ${IDP.domain}. Tā lapa pieder nodrošinātājam, nevis PactLatch.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            idp,
            [x('PactLatch sends', 'PactLatch передаёт', 'PactLatch nosūta'), x('A request to confirm who you are. No password.', 'Запрос подтвердить, кто вы. Без пароля.', 'Lūgumu apstiprināt, kas jūs esat. Bez paroles.')],
            [x('You come back to', 'Вы вернётесь на', 'Jūs atgriezīsieties'), x('The page you asked for', 'Запрошенную страницу', 'Lapā, kuru pieprasījāt')],
          ],
        },
        { kind: 'busy', text: x('Waiting for the answer of the provider.', 'Ждём ответ поставщика.', 'Gaida nodrošinātāja atbildi.'), rows: 1 },
      ],
      events: {
        ok: x('The provider confirmed who you are', 'Поставщик подтвердил, кто вы', 'Nodrošinātājs apstiprināja, kas jūs esat'),
        refused: x('The provider refused the sign-in', 'Поставщик отказал во входе', 'Nodrošinātājs atteica pierakstīšanos'),
        abandoned: x('You came back without finishing', 'Вы вернулись, не завершив вход', 'Jūs atgriezāties, nepabeidzis pierakstīšanos'),
      },
    }),
    returned: () => ({
      title: x('You are signed in', 'Вы вошли', 'Jūs esat pierakstījies'),
      frame: signed,
      lead: x(
        'The provider confirmed who you are. The page you asked for opens by itself.',
        'Поставщик подтвердил, кто вы. Запрошенная страница откроется сама.',
        'Nodrošinātājs apstiprināja, kas jūs esat. Pieprasītā lapa atvērsies pati.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.signedAs, [PEOPLE.owner, MAIL]],
            [t.provider, [IDP.name, { text: IDP.domain, code: true }]],
            [x('You asked for', 'Вы запрашивали', 'Jūs pieprasījāt'), x('The choice of a cabinet', 'Выбор кабинета', 'Kabineta izvēle')],
            [x('Sent while you signed in', 'Отправлено за время входа', 'Nosūtīts pierakstīšanās laikā'), s.error.nothing],
          ],
        },
        { kind: 'busy', text: x('Opening the choice of a cabinet.', 'Открываем выбор кабинета.', 'Atver kabineta izvēli.'), rows: 1 },
      ],
      events: { opened: x('The page you asked for opens', 'Открывается запрошенная страница', 'Atveras pieprasītā lapa') },
    }),
    'idp-denied': () => ({
      title: x('The provider refused the sign-in', 'Поставщик отказал во входе', 'Nodrošinātājs atteica pierakstīšanos'),
      lead: x('You are not signed in. Nothing changed in PactLatch.', 'Вы не вошли. В PactLatch ничего не изменилось.', 'Jūs neesat pierakstījies. PactLatch nekas nav mainījies.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            idp,
            [
              s.error.reason,
              x(
                'The provider does not tell PactLatch. Whoever manages your account there knows it.',
                'Поставщик не сообщает её PactLatch. Её знает тот, кто ведёт вашу учётную запись у поставщика.',
                'Nodrošinātājs to PactLatch nepaziņo. To zina tas, kurš pārvalda jūsu kontu pie nodrošinātāja.',
              ),
            ],
            unchanged,
          ],
        },
      ],
      acts: { 'try-again': s.acts['try-again'] },
    }),
    interrupted: () => ({
      title: x('Sign-in was not finished', 'Вход не завершён', 'Pierakstīšanās nav pabeigta'),
      lead: x(
        'You came back before the provider confirmed you. You are not signed in, and nothing changed.',
        'Вы вернулись раньше, чем поставщик вас подтвердил. Вы не вошли, и ничего не изменилось.',
        'Jūs atgriezāties, pirms nodrošinātājs jūs apstiprināja. Jūs neesat pierakstījies, un nekas nav mainījies.',
      ),
      blocks: [],
      acts: { 'try-again': s.acts['try-again'] },
    }),
    'state-invalid': () => ({
      title: x('Start the sign-in again', 'Начните вход заново', 'Sāciet pierakstīšanos no jauna'),
      lead: x(
        'This attempt expired, or it did not start in this browser. It is not continued.',
        'Эта попытка истекла либо была начата не в этом браузере. Она не продолжается.',
        'Šis mēģinājums ir beidzies vai nav sākts šajā pārlūkā. Tas netiek turpināts.',
      ),
      blocks: [{ kind: 'facts', rows: [unchanged] }],
      acts: { restart: x('Start again', 'Начать заново', 'Sākt no jauna') },
    }),
    'session-expired': () => ({
      title: x('Your session ended', 'Сеанс завершён', 'Sesija ir beigusies'),
      lead: x(
        'Sign in again and you return to the same page. Nothing was submitted for you.',
        'Войдите снова, и вы вернётесь на ту же страницу. За вас ничего не отправлено.',
        'Pierakstieties vēlreiz, un jūs atgriezīsieties tajā pašā lapā. Jūsu vietā nekas nav nosūtīts.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('You were at', 'Вы были на странице', 'Jūs bijāt lapā'), x('The request of Atlas to book a flight', 'Запрос Atlas на бронирование рейса', 'Atlas lūgums rezervēt lidojumu')],
            [
              x('Your decision', 'Ваше решение', 'Jūsu lēmums'),
              [{ text: x('Not given', 'Не принято', 'Nav pieņemts'), tone: 'open' }, x('It is never submitted for you.', 'За вас оно не отправляется никогда.', 'Jūsu vietā tas netiek nosūtīts nekad.')],
            ],
            [x('Session ended', 'Сеанс завершён', 'Sesija beidzās'), d.now],
          ],
        },
      ],
      acts: { continue: x('Sign in again', 'Войти снова', 'Pierakstīties vēlreiz') },
    }),
    'signed-out': () => ({
      title: x('You are signed out', 'Вы вышли', 'Jūs esat izrakstījies'),
      lead: x(
        'This device has no session now. Your agents keep their grants: signing out pauses nothing and revokes nothing.',
        'На этом устройстве сеанса больше нет. Поручения ваших агентов действуют: выход ничего не приостанавливает и не отзывает.',
        'Šajā ierīcē sesijas vairs nav. Jūsu aģentu pilnvarojumi paliek spēkā: izrakstīšanās neko neaptur un neatsauc.',
      ),
      blocks: [],
      acts: { signin: t.signIn },
    }),
    error: () => ({
      title,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('The provider did not answer', 'Поставщик не ответил', 'Nodrošinātājs neatbildēja'),
          text: x('No answer came in 10 seconds. You are not signed in.', 'Ответа не было 10 секунд. Вы не вошли.', '10 sekundēs atbildes nebija. Jūs neesat pierakstījies.'),
        },
      ],
      blocks: [{ kind: 'facts', rows: [idp, [s.error.reason, s.error.timeout], [s.error.trace, { text: trace(w.pair), code: true }], unchanged] }],
      acts: { 'try-again': s.acts['try-again'], status: s.acts.status },
    }),
  };
  return states[state]?.();
};

const recovery: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const s = shared(locale);
  const title = x('Recover access', 'Восстановление доступа', 'Piekļuves atjaunošana');
  const lead = x(
    'For a personal cabinet whose provider sign-in is lost. The steps come as text: there is no voice call and no audio code.',
    'Для личного кабинета, вход в который через поставщика утрачен. Шаги придут текстом: без звонка и без звукового кода.',
    'Personīgajam kabinetam, kura pierakstīšanās caur nodrošinātāju ir zudusi. Soļi pienāks kā teksts: bez balss zvana un bez audio koda.',
  );
  const toSignIn = { text: t.toSignIn, kind: 'quiet' as const };
  // A function: the action is named only on the states that have it.
  const form = (): Block => ({
    kind: 'form',
    action: w.to('send'),
    submit: x('Send the steps', 'Отправить шаги', 'Nosūtīt soļus'),
    fields: [{ name: 'email', label: x('Email address', 'Адрес почты', 'E-pasta adrese'), type: 'email', value: MAIL, required: true }],
  });
  // What recovery is for, said before anything is sent.
  const scope: Block = {
    kind: 'facts',
    rows: [
      [
        x('What it restores', 'Что восстанавливается', 'Kas tiek atjaunots'),
        x(
          'A personal cabinet. You connect a provider sign-in to it again.',
          'Личный кабинет. Вы заново подключаете к нему вход через поставщика.',
          'Personīgais kabinets. Jūs tam no jauna pievienojat pierakstīšanos caur nodrošinātāju.',
        ),
      ],
      [
        x('What it does not do', 'Чего оно не делает', 'Ko tā nedara'),
        x(
          'It resets no password, because PactLatch holds none, and the mailed link signs nobody in.',
          'Пароль не сбрасывается, потому что в PactLatch его нет, а ссылка из письма никого не впускает.',
          'Parole netiek atiestatīta, jo PactLatch tādas nav, un saite no vēstules nevienu nepieraksta.',
        ),
      ],
      [
        x('An address an organization manages', 'Адрес, которым управляет организация', 'Adrese, ko pārvalda organizācija'),
        x('Restored by the provider of that organization, not here', 'Восстанавливается у поставщика этой организации, не здесь', 'Tiek atjaunota pie šīs organizācijas nodrošinātāja, nevis šeit'),
      ],
    ],
  };
  const states: Record<string, () => AppSpec> = {
    request: () => ({ title, lead, blocks: [form(), scope], acts: { signin: toSignIn }, events: { 'not-sent': t.unsent } }),
    'not-sent': () => ({
      title,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('The request was not sent', 'Запрос не отправлен', 'Pieprasījums nav nosūtīts'),
          text: x(
            `${t.notSent}. The address is still in the field, and no mail was sent. Send it again.`,
            `${t.notSent}. Адрес остался в поле, письмо не отправлено. Отправьте ещё раз.`,
            `${t.notSent}. Adrese joprojām ir laukā, un vēstule nav nosūtīta. Sūtiet vēlreiz.`,
          ),
        },
      ],
      blocks: [form(), { kind: 'facts', rows: [[s.error.trace, { text: trace(w.pair), code: true }]] }],
      acts: { signin: toSignIn },
    }),
    sent: () => ({
      title: x('Check your mail', 'Проверьте почту', 'Pārbaudiet e-pastu'),
      lead: x(
        'If a personal cabinet belongs to this address, a recovery link is on its way. This page reads the same for every address.',
        'Если с этим адресом связан личный кабинет, ссылка для восстановления уже в пути. Эта страница одинакова для любого адреса.',
        'Ja ar šo adresi ir saistīts personīgais kabinets, atjaunošanas saite jau ir ceļā. Šī lapa ir vienāda jebkurai adresei.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.address, MAIL],
            [x('The link works', 'Ссылка действует', 'Saite darbojas'), x('Once, for 30 minutes', 'Один раз, 30 минут', 'Vienreiz, 30 minūtes')],
            [
              x('What the link does', 'Что делает ссылка', 'Ko saite dara'),
              x(
                'It proves that you read mail at this address. It signs nobody in.',
                'Подтверждает, что вы читаете почту по этому адресу. Никого не впускает.',
                'Tā apliecina, ka lasāt pastu šajā adresē. Tā nevienu nepieraksta.',
              ),
            ],
            [x('By voice', 'Голосом', 'Ar balsi'), x('Nothing is sent', 'Ничего не передаётся', 'Nekas netiek sūtīts')],
          ],
        },
      ],
      acts: { signin: toSignIn },
      events: {
        opened: x('You open the link from the mail', 'Вы открываете ссылку из письма', 'Jūs atverat saiti no vēstules'),
        managed: x('You open the link, and an organization manages this address', 'Вы открываете ссылку, а адресом управляет организация', 'Jūs atverat saiti, un šo adresi pārvalda organizācija'),
        expired: x('You open the link after 30 minutes', 'Вы открываете ссылку через 30 минут', 'Jūs atverat saiti pēc 30 minūtēm'),
      },
    }),
    // Shown only to somebody who opened the mailed link: the mailbox is proved, so the cabinet may be named.
    'link-opened': () => ({
      title: x('The mailbox is confirmed', 'Почта подтверждена', 'Pastkaste ir apstiprināta'),
      lead: x(
        'The link proved that you read mail at this address. You are not signed in: PactLatch signs nobody in by mail.',
        'Ссылка подтвердила, что вы читаете почту по этому адресу. Вы ещё не вошли: PactLatch никого не впускает по письму.',
        'Saite apliecināja, ka lasāt pastu šajā adresē. Jūs neesat pierakstījies: PactLatch nevienu nepieraksta pēc vēstules.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('What is restored', 'Что восстанавливается', 'Kas tiek atjaunots'), x('Your personal cabinet: its agents, grants and history', 'Ваш личный кабинет: его агенты, поручения и история', 'Jūsu personīgais kabinets: tā aģenti, pilnvarojumi un vēsture')],
            [
              x('What changes', 'Что меняется', 'Kas mainās'),
              x(
                'The cabinet accepts the sign-in of the provider you name below. The provider it used before is disconnected.',
                'Кабинет принимает вход через поставщика, которого вы укажете ниже. Прежний поставщик отключается.',
                'Kabinets pieņem pierakstīšanos caur nodrošinātāju, kuru norādīsiet zemāk. Iepriekšējais nodrošinātājs tiek atvienots.',
              ),
            ],
            [x('Sessions on other devices', 'Сеансы на других устройствах', 'Sesijas citās ierīcēs'), x('Listed after you sign in, so you can end them', 'Показаны после входа, чтобы вы могли их завершить', 'Parādītas pēc pierakstīšanās, lai varat tās beigt')],
            [t.kept, t.unchanged],
          ],
        },
        {
          kind: 'form',
          action: w.to('continue'),
          submit: x('Continue to the provider', 'Перейти к поставщику', 'Pāriet pie nodrošinātāja'),
          cancel: w.link('cancel', x('Leave the cabinet as it is', 'Оставить кабинет как есть', 'Atstāt kabinetu, kā ir')),
          note: x(
            'You sign in on the page of the provider. Nothing changes if you stop there.',
            'Вы входите на странице поставщика. Если вы остановитесь там, ничего не изменится.',
            'Jūs pierakstāties nodrošinātāja lapā. Ja tur apstāsieties, nekas nemainīsies.',
          ),
          fields: [
            {
              name: 'provider',
              label: x('Identity provider to connect', 'Подключаемый поставщик идентификации', 'Pievienojamais identitātes nodrošinātājs'),
              value: OTHER.domain,
              code: true,
              required: true,
              hint: x('The address of a provider where you can sign in now.', 'Адрес поставщика, через которого вы можете войти сейчас.', 'Nodrošinātāja adrese, caur kuru varat pierakstīties tagad.'),
            },
          ],
        },
      ],
    }),
    // Shown only after the mailed link was opened. It names the provider's address and nobody else: no organization and no person.
    'idp-managed': () => ({
      title: x('Your provider restores this', 'Доступ восстанавливает поставщик', 'Piekļuvi atjauno nodrošinātājs'),
      lead: x(
        'The link proved that you read mail at this address. An organization manages its sign-in at its own identity provider, and PactLatch holds no password to reset.',
        'Ссылка подтвердила, что вы читаете почту по этому адресу. Его входом управляет организация у своего поставщика идентификации, а в PactLatch нет пароля, который можно сбросить.',
        'Saite apliecināja, ka lasāt pastu šajā adresē. Tās pierakstīšanos pārvalda organizācija pie sava identitātes nodrošinātāja, un PactLatch nav paroles, ko atiestatīt.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Restore it at', 'Где восстановить', 'Kur atjaunot'), { text: IDP.domain, code: true }],
            [
              x('If that does not work', 'Если не получается', 'Ja tas neizdodas'),
              x(
                'Write to whoever manages your account at that provider. PactLatch names nobody here.',
                'Напишите тому, кто ведёт вашу учётную запись у этого поставщика. PactLatch здесь никого не называет.',
                'Rakstiet tam, kurš pārvalda jūsu kontu pie šī nodrošinātāja. PactLatch šeit nevienu nenosauc.',
              ),
            ],
            [x('Kept meanwhile', 'Тем временем сохраняется', 'Pa to laiku saglabājas'), x('Your agents, grants and history', 'Ваши агенты, поручения и история', 'Jūsu aģenti, pilnvarojumi un vēsture')],
          ],
        },
      ],
      acts: { signin: t.toSignIn },
    }),
    'link-expired': () => ({
      title: x('The recovery link expired', 'Срок ссылки истёк', 'Saites termiņš beidzās'),
      lead: x('It worked once, for 30 minutes. Nothing was changed.', 'Она действовала один раз, 30 минут. Ничего не изменено.', 'Tā darbojās vienreiz, 30 minūtes. Nekas nav mainīts.'),
      blocks: [],
      acts: { 'request-again': x('Request a new link', 'Запросить новую ссылку', 'Pieprasīt jaunu saiti') },
    }),
    completed: () => ({
      title: x('Access is restored', 'Доступ восстановлен', 'Piekļuve ir atjaunota'),
      frame: signed,
      lead: x(
        `You signed in through ${OTHER.domain}, and your personal cabinet accepts that sign-in from now on. One other session is still open: end it if you do not recognize it.`,
        `Вы вошли через ${OTHER.domain}, и ваш личный кабинет теперь принимает этот вход. Открыт ещё один сеанс: завершите его, если он вам незнаком.`,
        `Jūs pierakstījāties caur ${OTHER.domain}, un jūsu personīgais kabinets turpmāk pieņem šo pierakstīšanos. Ir atvērta vēl viena sesija: beidziet to, ja tā jums nav pazīstama.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Connected provider', 'Подключённый поставщик', 'Pievienotais nodrošinātājs'), { text: OTHER.domain, code: true }],
            [x('The provider used before', 'Прежний поставщик', 'Iepriekšējais nodrošinātājs'), x('Disconnected', 'Отключён', 'Atvienots')],
            [t.kept, t.unchanged],
          ],
        },
        {
          kind: 'table',
          caption: x('2 sessions', '2 сеанса', '2 sesijas'),
          head: [t.device, t.signedIn, t.session],
          rows: [{ cells: [t.laptop, d.now, { text: t.thisSession, tone: 'lit' }] }, { cells: [t.phone, d.yesterday, { text: t.open, tone: 'lit' }] }],
        },
      ],
      acts: { devices: x('Review the devices', 'Проверить устройства', 'Pārbaudīt ierīces') },
    }),
  };
  return states[state]?.();
};

const invite: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const s = shared(locale);
  const title = x(`Invitation to ${ORG.name}`, `Приглашение в ${ORG.name}`, `Uzaicinājums uz ${ORG.name}`);
  const facts: Block = {
    kind: 'facts',
    rows: [
      [t.org, ORG.name],
      [x('Role', 'Роль', 'Loma'), t.developer],
      [t.env, t.test],
      [x('Invited by', 'Пригласил', 'Uzaicināja'), x(`${PEOPLE.admin}, administrator`, `${PEOPLE.admin}, администратор`, `${PEOPLE.admin}, administrators`)],
      [x('Sent to', 'Кому', 'Kam'), MAIL],
      [x('Valid until', 'Действует до', 'Derīgs līdz'), d.until],
    ],
  };
  const choice = {
    accept: {
      text: x('Accept and sign in', 'Принять и войти', 'Pieņemt un pierakstīties'),
      says: x(
        `You sign in as ${MAIL} and join as a developer, in the test environment only.`,
        `Вы входите как ${MAIL} и присоединяетесь как разработчик, только в тестовой среде.`,
        `Jūs pierakstāties kā ${MAIL} un pievienojaties kā izstrādātājs, tikai testa vidē.`,
      ),
    },
    decline: {
      text: t.refuse,
      says: x(
        `Nothing is joined. ${PEOPLE.admin} learns only that you refused.`,
        `Вы ни к чему не присоединяетесь. ${PEOPLE.admin} узнает только, что вы отказались.`,
        `Jūs nekam nepievienojaties. ${PEOPLE.admin} uzzina tikai to, ka atteicāties.`,
      ),
    },
  };
  const states: Record<string, () => AppSpec> = {
    valid: () => ({
      title,
      lead: x(
        'Nothing is joined until you accept, and accepting needs your sign-in.',
        'Вы ни к чему не присоединяетесь, пока не примете приглашение, а для этого нужно войти.',
        'Jūs nekam nepievienojaties, kamēr nepieņemat uzaicinājumu, un tam ir jāpierakstās.',
      ),
      blocks: [facts],
      acts: choice,
      events: { 'not-sent': t.unsent },
    }),
    'not-sent': () => ({
      title,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Your answer was not sent', 'Ваш ответ не отправлен', 'Jūsu atbilde nav nosūtīta'),
          text: x(
            `${t.notSent}. Nothing is joined and nothing is refused. The invitation still works: answer again.`,
            `${t.notSent}. Вы ни к чему не присоединились и ни от чего не отказались. Приглашение действует: ответьте ещё раз.`,
            `${t.notSent}. Jūs nekam nepievienojāties un ne no kā neatteicāties. Uzaicinājums joprojām darbojas: atbildiet vēlreiz.`,
          ),
        },
      ],
      blocks: [facts, { kind: 'facts', rows: [[s.error.trace, { text: trace(w.pair), code: true }]] }],
      acts: choice,
    }),
    expired: () => ({
      title: x('The invitation expired', 'Срок приглашения истёк', 'Uzaicinājuma termiņš beidzās'),
      lead: x(
        'Nothing was joined. Ask the person who invited you for a new one.',
        'Вы ни к чему не присоединились. Попросите пригласившего прислать новое.',
        'Jūs nekam nepievienojāties. Palūdziet uzaicinātājam jaunu.',
      ),
      blocks: [],
      acts: { signin: t.toSignIn },
    }),
    used: () => ({
      title: x('Already accepted', 'Приглашение уже принято', 'Uzaicinājums jau pieņemts'),
      lead: x(
        'This invitation works once, and it was accepted. Sign in to open the organization.',
        'Приглашение действует один раз, и оно уже принято. Войдите, чтобы открыть организацию.',
        'Uzaicinājums darbojas vienreiz, un tas jau ir pieņemts. Pierakstieties, lai atvērtu organizāciju.',
      ),
      blocks: [],
      acts: { signin: t.signIn },
    }),
    revoked: () => ({
      title: x('The invitation was withdrawn', 'Приглашение отозвано', 'Uzaicinājums ir atsaukts'),
      lead: x('The organization withdrew it. Nothing was joined.', 'Его отозвала организация. Вы ни к чему не присоединились.', 'To atsauca organizācija. Jūs nekam nepievienojāties.'),
      blocks: [],
      acts: { signin: t.toSignIn },
    }),
    declined: () => ({
      title: x('You refused the invitation', 'Вы отказались от приглашения', 'Jūs atteicāties no uzaicinājuma'),
      lead: x(
        `Nothing was joined. ${PEOPLE.admin} was told only that you refused. To join later, ask for a new invitation.`,
        `Вы ни к чему не присоединились. ${PEOPLE.admin} узнал только, что вы отказались. Чтобы присоединиться позже, попросите новое приглашение.`,
        `Jūs nekam nepievienojāties. ${PEOPLE.admin} uzzināja tikai to, ka atteicāties. Lai pievienotos vēlāk, palūdziet jaunu uzaicinājumu.`,
      ),
      blocks: [],
      acts: { signin: { text: t.toSignIn, kind: 'quiet' } },
    }),
    accepted: () => ({
      title: x(`You joined ${ORG.name}`, `Вы в ${ORG.name}`, `Jūs pievienojāties ${ORG.name}`),
      frame: signed,
      lead: x(
        'Your role covers the test environment. Access to the live environment is given separately.',
        'Ваша роль действует в тестовой среде. Доступ к рабочей среде выдаётся отдельно.',
        'Jūsu loma darbojas testa vidē. Piekļuve darba videi tiek piešķirta atsevišķi.',
      ),
      marks: [
        [t.yourRole, { text: t.developer, tone: 'held' }],
        [t.test, { text: x('You have access', 'Доступ есть', 'Piekļuve ir'), tone: 'lit' }],
        [t.live, { text: x('No access', 'Доступа нет', 'Piekļuves nav'), tone: 'open' }],
      ],
      blocks: [],
      acts: { continue: t.firstRun },
    }),
    forbidden: () => ({
      title: x('Not for this identity', 'Не для этой идентичности', 'Nav šai identitātei'),
      frame: signed,
      lead: x(
        `You are signed in as ${PEOPLE.owner}, and this invitation was issued to another identity. Nothing about it is shown.`,
        `Вы вошли как ${PEOPLE.owner}, а приглашение выдано другой идентичности. О нём ничего не показано.`,
        `Jūs esat pierakstījies kā ${PEOPLE.owner}, bet uzaicinājums izdots citai identitātei. Par to nekas netiek rādīts.`,
      ),
      blocks: [],
      acts: { switch: x('Sign in with another account', 'Войти под другой учётной записью', 'Pierakstīties ar citu kontu') },
    }),
  };
  return states[state]?.();
};

const orgs: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const title = x('Choose a cabinet', 'Выберите кабинет', 'Izvēlieties kabinetu');
  const create = x('Create an organization', 'Создать организацию', 'Izveidot organizāciju');
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title,
      frame: signed,
      lead: x(
        'Your personal cabinet needs no organization. An organization adds shared agents and two environments.',
        'Личному кабинету организация не нужна. Организация добавляет общих агентов и две среды.',
        'Personīgajam kabinetam organizācija nav vajadzīga. Organizācija pievieno kopīgus aģentus un divas vides.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('2 cabinets', '2 кабинета', '2 kabineti'),
          head: [x('Cabinet', 'Кабинет', 'Kabinets'), t.yourRole, x('Environments', 'Среды', 'Vides')],
          rows: [
            { cells: [{ text: x('Personal cabinet', 'Личный кабинет', 'Personīgais kabinets'), href: w.to('open') }, t.owner, x('Set per agent', 'У каждого агента своя', 'Katram aģentam sava')] },
            { cells: [{ text: ORG.name, href: w.to('env') }, t.developer, { text: x('Test, live', 'Тестовая, рабочая', 'Testa, darba'), part: true }] },
          ],
        },
      ],
      acts: { create: { text: create, kind: 'quiet' } },
    }),
    env: () => ({
      title: x(`Environment of ${ORG.name}`, `Среда ${ORG.name}`, `${ORG.name} vide`),
      frame: signed,
      lead: x(
        'The two environments share no secret and no decision. The one you open is named on every page.',
        'У двух сред нет общих секретов и решений. Открытая среда названа на каждой странице.',
        'Abām vidēm nav kopīgu noslēpumu un lēmumu. Atvērtā vide ir nosaukta katrā lapā.',
      ),
      blocks: [
        {
          kind: 'form',
          action: w.to('open'),
          submit: x('Open the cabinet', 'Открыть кабинет', 'Atvērt kabinetu'),
          fields: [
            {
              name: 'env',
              label: t.env,
              value: 'test',
              choices: [
                ['test', t.test, x('Trial services and trial data. Nothing here reaches a live service.', 'Пробные сервисы и пробные данные. Отсюда ничто не попадает в настоящий сервис.', 'Izmēģinājuma pakalpojumi un dati. No šejienes nekas nenonāk darba pakalpojumā.')],
                ['live', t.live, x('Real services. An action approved here has a real effect.', 'Настоящие сервисы. У действия, одобренного здесь, настоящие последствия.', 'Īsti pakalpojumi. Šeit apstiprinātai darbībai ir īstas sekas.')],
              ],
            },
          ],
        },
      ],
    }),
    unavailable: () => ({
      title: x('This organization is unavailable', 'Организация недоступна', 'Organizācija nav pieejama'),
      frame: signed,
      lead: x(
        'It was suspended or deleted, or your access to it was removed. This page does not say which.',
        'Она приостановлена или удалена, либо у вас убрали к ней доступ. Что именно, здесь не сказано.',
        'Tā ir apturēta vai dzēsta, vai jums ir noņemta piekļuve. Kas tieši, šeit nav teikts.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Receipts already issued', 'Уже выданные квитанции', 'Jau izdotās kvītis'), { text: x('Still verifiable', 'По-прежнему проверяются', 'Joprojām pārbaudāmas'), tone: 'held' }],
            [x('Your personal cabinet', 'Ваш личный кабинет', 'Jūsu personīgais kabinets'), x('Not affected', 'Не затронут', 'Nav skarts')],
          ],
        },
      ],
      acts: {
        verify: { text: x('Verify a receipt', 'Проверить квитанцию', 'Pārbaudīt kvīti'), kind: 'quiet' },
        other: { text: x('Choose another cabinet', 'Выбрать другой кабинет', 'Izvēlēties citu kabinetu'), kind: 'primary' },
      },
    }),
    empty: () => ({
      title,
      frame: signed,
      blocks: [
        {
          kind: 'empty',
          title: x('No organization yet', 'Организаций пока нет', 'Organizāciju vēl nav'),
          text: x(
            'You do not need one: your personal cabinet holds your own agents. Create an organization when agents belong to a team.',
            'Она не обязательна: ваши агенты живут в личном кабинете. Создайте организацию, когда агенты принадлежат команде.',
            'Tā nav obligāta: jūsu aģenti ir personīgajā kabinetā. Izveidojiet organizāciju, kad aģenti pieder komandai.',
          ),
        },
      ],
      acts: { create, personal: { text: x('Open my personal cabinet', 'Открыть личный кабинет', 'Atvērt personīgo kabinetu'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const orgCreate: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const title = x('Create an organization', 'Создание организации', 'Organizācijas izveide');
  const lead = x('An organization owns agents together. It starts in the test environment.', 'Организация владеет агентами совместно. Она начинает работу в тестовой среде.', 'Organizācija aģentus pārvalda kopīgi. Tā sāk darbu testa vidē.');
  const submit = x('Create the organization', 'Создать организацию', 'Izveidot organizāciju');
  // bad: the form as it came back from the server, with what is wrong written under each field.
  const fields = (bad: boolean): Field[] => [
    {
      name: 'name',
      label: x('Name', 'Название', 'Nosaukums'),
      value: bad ? '' : ORG.name,
      required: true,
      hint: x('Shown to everyone you invite.', 'Его видят все, кого вы приглашаете.', 'To redz visi, kurus uzaicināt.'),
      ...(bad ? { error: x('Enter a name. The field was left empty.', 'Введите название. Поле осталось пустым.', 'Ievadiet nosaukumu. Lauks palika tukšs.') } : {}),
    },
    {
      name: 'region',
      label: x('Storage region', 'Регион хранения', 'Glabāšanas reģions'),
      value: bad ? '' : 'eu',
      options: [
        ['', x('Not chosen', 'Не выбран', 'Nav izvēlēts')],
        ['eu', x('European Union', 'Европейский союз', 'Eiropas Savienība')],
        ['us', x('United States', 'США', 'ASV')],
      ],
      hint: x(
        'Asked only in the managed cloud. A self-hosted installation stores data where it runs.',
        'Спрашивается только в управляемом облаке. Своя установка хранит данные там, где она работает.',
        'Tiek prasīts tikai pārvaldītajā mākonī. Pašu uzturēta instalācija glabā datus tur, kur tā darbojas.',
      ),
      ...(bad ? { error: x('Choose a region. None is chosen.', 'Выберите регион. Ни один не выбран.', 'Izvēlieties reģionu. Neviens nav izvēlēts.') } : {}),
    },
    {
      name: 'env',
      label: x('First environment', 'Первая среда', 'Pirmā vide'),
      value: t.test,
      readonly: true,
      hint: x('Set by PactLatch. The live environment is enabled later and separately.', 'Задано PactLatch. Рабочая среда включается позже и отдельно.', 'Iestatījis PactLatch. Darba vide tiek ieslēgta vēlāk un atsevišķi.'),
    },
  ];
  const s = shared(locale);
  const cancel = () => w.link('cancel', x('Back to the cabinets', 'К выбору кабинета', 'Atpakaļ pie kabinetiem'));
  const states: Record<string, () => AppSpec> = {
    form: () => ({ title, frame: signed, lead, blocks: [{ kind: 'form', action: w.to('create'), submit, cancel: cancel(), fields: fields(false) }], events: { 'not-sent': t.unsent } }),
    'not-sent': () => ({
      title,
      frame: signed,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('The form was not sent', 'Форма не отправлена', 'Veidlapa nav nosūtīta'),
          text: x(
            `${t.notSent}. What you entered is still in the fields, and no organization was created. Send it again.`,
            `${t.notSent}. Введённое осталось в полях, организация не создана. Отправьте ещё раз.`,
            `${t.notSent}. Ievadītais joprojām ir laukos, un organizācija nav izveidota. Sūtiet vēlreiz.`,
          ),
        },
      ],
      blocks: [
        { kind: 'form', action: w.to('create'), submit, cancel: cancel(), fields: fields(false) },
        { kind: 'facts', rows: [[s.error.trace, { text: trace(w.pair), code: true }]] },
      ],
    }),
    invalid: () => ({
      title,
      frame: signed,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Nothing was created', 'Ничего не создано', 'Nekas nav izveidots'),
          text: x('Two fields need a correction. Each one says what to do.', 'Два поля нужно исправить. У каждого написано, что сделать.', 'Divi lauki jāizlabo. Pie katra ir rakstīts, kas jādara.'),
        },
      ],
      blocks: [{ kind: 'form', action: w.to('fix'), submit, fields: fields(true) }],
    }),
    created: () => ({
      title: x(`${ORG.name} is created`, `${ORG.name} создана`, `${ORG.name} ir izveidota`),
      frame: signed,
      lead: x(
        'It exists in the test environment only. Nothing in it can reach a live service yet.',
        'Она существует только в тестовой среде. Пока ничто в ней не может достать до настоящего сервиса.',
        'Tā pastāv tikai testa vidē. Nekas tajā vēl nevar sasniegt darba pakalpojumu.',
      ),
      marks: [
        [t.yourRole, { text: t.owner, tone: 'held' }],
        [t.test, { text: x('In use', 'Работает', 'Darbojas'), tone: 'lit' }],
        [t.live, { text: t.notEnabled, tone: 'open' }],
      ],
      blocks: [],
      acts: { continue: t.firstRun },
    }),
  };
  return states[state]?.();
};

const onboard: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const s = shared(locale);
  const title = x('First run', 'Первый запуск', 'Pirmā palaišana');
  const frame: Frame = { org: ORG.name, env: 'test' };
  const steps = (n: number): Block => ({
    kind: 'steps',
    label: x('Steps of the first run', 'Шаги первого запуска', 'Pirmās palaišanas soļi'),
    items: [x('Service', 'Сервис', 'Pakalpojums'), t.agent, x('Trial', 'Проба', 'Izmēģinājums'), x('Export', 'Экспорт', 'Eksports'), x('Live', 'Рабочая среда', 'Darba vide')],
    at: n,
  });
  const connected: Cell = { text: x('Connected', 'Подключён', 'Pievienots'), tone: 'held' };
  const service: [string, Cell[]] = [x('Test service', 'Тестовый сервис', 'Testa pakalpojums'), [SITES.forum.name, { text: SITES.forum.domain, code: true }, connected]];
  const atlas: [string, Cell[]] = [t.agent, [agent.name, connected]];
  // The three parts of the trial are three facts: what was done, whether the service confirms it, whether the result reached the recipient.
  const parts = (verification: Cell, delivery: Cell): [string, Cell][] => [
    [x('Action', 'Действие', 'Darbība'), { text: x('Done', 'Выполнено', 'Izpildīta'), tone: 'held' }],
    [t.verification, verification],
    [t.delivery, delivery],
  ];
  const matched: Cell = { text: t.match, tone: 'held' };
  const states: Record<string, () => AppSpec> = {
    service: () => ({
      title,
      frame,
      lead: x(
        'Step 1 of 5. Connect one service of yours in the test environment: the trial in step 3 acts on it.',
        'Шаг 1 из 5. Подключите один свой сервис в тестовой среде: с ним работает проба на шаге 3.',
        '1. solis no 5. Pievienojiet vienu savu pakalpojumu testa vidē: ar to strādā 3. soļa izmēģinājums.',
      ),
      blocks: [
        steps(0),
        {
          kind: 'facts',
          rows: [
            [x('Ways to connect', 'Способы подключения', 'Pievienošanas veidi'), x('A plugin, the SDK or an imported schema', 'Плагин, SDK или импорт схемы', 'Spraudnis, SDK vai importēta shēma')],
            [x('Data', 'Данные', 'Dati'), x('Trial data only', 'Только пробные', 'Tikai izmēģinājuma dati')],
            [x('Live services', 'Настоящие сервисы', 'Darba pakalpojumi'), x('Not touched', 'Не затрагиваются', 'Netiek skarti')],
          ],
        },
      ],
      acts: { connect: x('Connect a test service', 'Подключить сервис', 'Pievienot pakalpojumu') },
    }),
    agent: () => ({
      title,
      frame,
      lead: x(
        'Step 2 of 5. Connect the agent that will act at the test service.',
        'Шаг 2 из 5. Подключите агента, который будет действовать в тестовом сервисе.',
        '2. solis no 5. Pievienojiet aģentu, kas darbosies testa pakalpojumā.',
      ),
      blocks: [
        steps(1),
        {
          kind: 'facts',
          rows: [
            service,
            [x('The agent gets', 'Агент получает', 'Aģents saņem'), x('Its own credentials for the test environment', 'Собственные учётные данные для тестовой среды', 'Savus akreditācijas datus testa videi')],
            [
              x('The agent never gets', 'Агент никогда не получает', 'Aģents nekad nesaņem'),
              { text: x('Your sign-in, your password or your cookies', 'Ваш вход, ваш пароль и ваши cookies', 'Jūsu pierakstīšanos, paroli vai sīkdatnes'), withheld: true },
            ],
          ],
        },
      ],
      acts: { connect: x('Connect an agent', 'Подключить агента', 'Pievienot aģentu') },
    }),
    trial: () => ({
      title,
      frame,
      lead: x(
        'Step 3 of 5. Atlas does one test action, and PactLatch checks the result with the service itself.',
        'Шаг 3 из 5. Atlas выполняет одно пробное действие, а PactLatch сверяет результат с самим сервисом.',
        '3. solis no 5. Atlas veic vienu izmēģinājuma darbību, un PactLatch salīdzina rezultātu ar pašu pakalpojumu.',
      ),
      blocks: [
        steps(2),
        {
          kind: 'facts',
          rows: [
            service,
            atlas,
            [
              x('The trial does', 'Что делает проба', 'Ko dara izmēģinājums'),
              x(
                'One draft reply, read back from the service, then delivered to your event recipient',
                'Один черновик ответа, повторное чтение из сервиса, затем доставка вашему получателю событий',
                'Viens atbildes melnraksts, nolasīšana no pakalpojuma, tad piegāde jūsu notikumu saņēmējam',
              ),
            ],
          ],
        },
      ],
      acts: { run: x('Run the trial', 'Запустить пробу', 'Palaist izmēģinājumu') },
    }),
    'trial-running': () => ({
      title,
      frame,
      lead: x(
        'The trial is running in the test environment. Each of its three parts reports on its own.',
        'Проба идёт в тестовой среде. Каждая из трёх её частей отчитывается отдельно.',
        'Izmēģinājums notiek testa vidē. Katra no trim tā daļām ziņo atsevišķi.',
      ),
      marks: parts({ text: x('Running', 'Идёт', 'Notiek'), tone: 'lit' }, { text: x('Not started', 'Не начата', 'Nav sākta'), tone: 'open' }),
      blocks: [steps(2), { kind: 'busy', text: x('Reading the draft back from Quay Forum.', 'Читаем черновик из Quay Forum.', 'Nolasa melnrakstu no Quay Forum.'), rows: 1 }],
      events: {
        ok: x('Verified and acknowledged', 'Проверено, получение подтверждено получателем', 'Pārbaudīts, saņēmējs paziņoja par saņemšanu'),
        pending: x('Verified, but no acknowledgment yet', 'Проверено, получатель о получении пока не сообщил', 'Pārbaudīts, saņēmējs par saņemšanu vēl nav paziņojis'),
        failed: x('The trial failed', 'Проба не прошла', 'Izmēģinājums neizdevās'),
      },
    }),
    'trial-ack': () => ({
      title,
      frame,
      lead: x(
        'The trial passed. The result was read back from the service, and your recipient acknowledged the delivery.',
        'Проба пройдена. Результат прочитан из сервиса, а ваш получатель сообщил о получении.',
        'Izmēģinājums izdevās. Rezultāts nolasīts no pakalpojuma, un jūsu saņēmējs paziņoja par saņemšanu.',
      ),
      marks: parts(matched, { text: x('Acknowledged', 'Получена', 'Saņemta'), tone: 'held' }),
      blocks: [steps(2), { kind: 'facts', rows: [[x('Receipt', 'Квитанция', 'Kvīts'), { text: 'rcp_2h7m4c', code: true }], [x('Acknowledged', 'Получена', 'Saņemta'), d.now]] }],
      acts: { next: { text: x('Go to step 4: export', 'К шагу 4: экспорт', 'Uz 4. soli: eksports'), kind: 'primary' }, receipt: x('Open the receipt', 'Открыть квитанцию', 'Atvērt kvīti') },
    }),
    'trial-ack-pending': () => ({
      title,
      frame,
      lead: x(
        'The result is verified. The delivery was sent, and your recipient has not acknowledged it yet.',
        'Результат проверен. Сообщение отправлено, но ваш получатель ещё не сообщил о получении.',
        'Rezultāts ir pārbaudīts. Ziņa ir nosūtīta, bet jūsu saņēmējs par saņemšanu vēl nav paziņojis.',
      ),
      marks: parts(matched, { text: x('Not acknowledged', 'Не получена', 'Nav saņemta'), tone: 'open' }),
      blocks: [
        steps(2),
        {
          kind: 'facts',
          rows: [
            [x('Sent', 'Отправлено', 'Nosūtīts'), d.now],
            [x('Step 3', 'Шаг 3', '3. solis'), x('Stays open until the acknowledgment arrives', 'Открыт, пока получатель не сообщит о получении', 'Paliek atvērts, līdz saņēmējs paziņo par saņemšanu')],
          ],
        },
      ],
      acts: { recipients: x('Open event recipients', 'Открыть получателей', 'Atvērt saņēmējus') },
    }),
    'trial-failed': () => ({
      title,
      frame,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('The trial failed at part 2 of 3', 'Проба не прошла на части 2 из 3', 'Izmēģinājums neizdevās 2. daļā no 3'),
          text: x(
            'Step 3 is not marked as done. Nothing left the test environment.',
            'Шаг 3 не отмечен как выполненный. За пределы тестовой среды ничего не вышло.',
            '3. solis nav atzīmēts kā izpildīts. Nekas nav izgājis ārpus testa vides.',
          ),
        },
      ],
      blocks: [
        steps(2),
        {
          kind: 'facts',
          rows: [
            [x('Failed part', 'Часть с ошибкой', 'Neizdevusies daļa'), x('Reading the result back', 'Повторное чтение результата', 'Rezultāta nolasīšana')],
            [x('Expected', 'Ожидалось', 'Gaidīts'), x('The draft that Atlas created', 'Черновик, созданный Atlas', 'Atlas izveidotais melnraksts')],
            [x('Observed', 'Получено', 'Novērots'), x('The service returned no such draft', 'Сервис не вернул такого черновика', 'Pakalpojums šādu melnrakstu neatgrieza')],
            [s.error.trace, { text: trace(w.pair), code: true }],
          ],
        },
      ],
      acts: { diagnostics: x('Open diagnostics', 'Открыть диагностику', 'Atvērt diagnostiku'), retry: x('Run the trial again', 'Запустить пробу снова', 'Palaist vēlreiz') },
    }),
    export: () => ({
      title,
      frame,
      lead: x(
        'Step 4 of 5. Save the configuration as a file. It holds no secret.',
        'Шаг 4 из 5. Сохраните конфигурацию в файл. Секретов в нём нет.',
        '4. solis no 5. Saglabājiet konfigurāciju failā. Noslēpumu tajā nav.',
      ),
      blocks: [
        steps(3),
        {
          kind: 'facts',
          rows: [
            [x('The file holds', 'В файле есть', 'Failā ir'), x('Services, policies, roles and event recipients', 'Сервисы, политики, роли и получатели событий', 'Pakalpojumi, politikas, lomas un notikumu saņēmēji')],
            [x('The file never holds', 'В файле никогда нет', 'Failā nekad nav'), { text: x('Keys, credentials and decisions', 'Ключей, учётных данных и решений', 'Atslēgu, akreditācijas datu un lēmumu'), withheld: true }],
            [x('In another environment', 'В другой среде', 'Citā vidē'), x('Secrets are entered again by hand', 'Секреты вводятся заново вручную', 'Noslēpumi tiek ievadīti no jauna ar roku')],
          ],
        },
      ],
      acts: { export: x('Export the configuration', 'Экспортировать', 'Eksportēt konfigurāciju') },
    }),
    production: () => ({
      title,
      frame,
      lead: x(
        'Step 5 of 5. The live environment is not switched on by this checklist: an owner enables it in a separate step.',
        'Шаг 5 из 5. Этот список не включает рабочую среду: её отдельным шагом включает владелец.',
        '5. solis no 5. Šis saraksts neieslēdz darba vidi: to atsevišķā solī ieslēdz īpašnieks.',
      ),
      blocks: [
        steps(4),
        {
          kind: 'facts',
          rows: [
            [t.live, { text: t.notEnabled, tone: 'open' }],
            [x('Who enables it', 'Кто включает', 'Kas ieslēdz'), x('An owner of the organization', 'Владелец организации', 'Organizācijas īpašnieks')],
            [x('Copied from test', 'Копируется из тестовой', 'Tiek kopēts no testa vides'), x('Nothing: no secret and no decision', 'Ничего: ни секреты, ни решения', 'Nekas: ne noslēpumi, ne lēmumi')],
            [x('Needed first', 'Сначала нужны', 'Vispirms vajag'), x('Passed tests, event recipients, a policy and keys', 'Пройденные тесты, получатели событий, политика и ключи', 'Izturēti testi, notikumu saņēmēji, politika un atslēgas')],
          ],
        },
      ],
      acts: { open: x('Open the prerequisites', 'Открыть условия', 'Atvērt priekšnoteikumus') },
    }),
    done: () => ({
      title: x('The first run is complete', 'Первый запуск завершён', 'Pirmā palaišana ir pabeigta'),
      frame,
      lead: x(
        `All five steps are done. ${ORG.name} works in the test environment, and live stays off until an owner enables it.`,
        `Все пять шагов выполнены. ${ORG.name} работает в тестовой среде, а рабочая выключена, пока её не включит владелец.`,
        `Visi pieci soļi ir izpildīti. ${ORG.name} strādā testa vidē, un darba vide ir izslēgta, līdz to ieslēdz īpašnieks.`,
      ),
      blocks: [steps(5)],
      acts: {
        services: { text: x('Open the services', 'Открыть сервисы', 'Atvērt pakalpojumus'), kind: 'primary' },
        home: { text: x('Open my personal cabinet', 'Открыть личный кабинет', 'Atvērt personīgo kabinetu'), kind: 'quiet' },
      },
    }),
    reopen: () => ({
      title,
      frame,
      top: [
        {
          kind: 'notice',
          title: s.reopen.title,
          text: x(
            'Two steps were kept from 13:23 EET on another device. Nothing has to be connected again.',
            'Два шага сохранены с 13:23 EET на другом устройстве. Заново ничего подключать не нужно.',
            'Divi soļi ir saglabāti kopš 13:23 EET citā ierīcē. Nekas nav jāpievieno no jauna.',
          ),
        },
      ],
      blocks: [steps(2), { kind: 'facts', rows: [service, atlas, [x('Next', 'Дальше', 'Tālāk'), x('Step 3: run the trial', 'Шаг 3: запустить пробу', '3. solis: palaist izmēģinājumu')]] }],
      acts: { continue: s.acts.continue },
    }),
  };
  return states[state]?.();
};

const shell: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const frame = (more: Frame = {}): Frame => ({ org: ORG.name, env: 'test', ...more });
  const page = (env: 'test' | 'live'): Block => ({
    kind: 'facts',
    rows: [
      [t.org, ORG.name],
      [t.env, { text: env === 'test' ? t.test : t.live, tone: 'lit' }],
      [x('Shared with the other environment', 'Общее с другой средой', 'Kopīgs ar otru vidi'), x('Nothing: no secret and no decision', 'Ничего: ни секреты, ни решения', 'Nekas: ne noslēpumi, ne lēmumi')],
      [t.signedAs, PEOPLE.owner],
    ],
  });
  const lead = x(
    `You work in the test environment of ${ORG.name}. Nothing here reaches a live service.`,
    `Вы работаете в тестовой среде ${ORG.name}. Отсюда ничто не попадает в настоящий сервис.`,
    `Jūs strādājat ${ORG.name} testa vidē. No šejienes nekas nenonāk darba pakalpojumā.`,
  );
  const swap = { text: x('Switch environment', 'Сменить среду', 'Mainīt vidi'), kind: 'quiet' as const };
  const org = { text: x('Choose a cabinet', 'Выбрать кабинет', 'Izvēlēties kabinetu'), kind: 'quiet' as const };
  const continues: Cell = { text: x('Continues', 'Продолжается', 'Turpinās'), tone: 'lit' };
  const states: Record<string, () => AppSpec> = {
    test: () => ({ title: t.test, frame: frame(), lead, blocks: [page('test')], acts: { 'switch-env': swap, org } }),
    live: () => ({
      title: t.live,
      frame: frame({ env: 'live' }),
      lead: x(
        'This is the live environment. An action approved here has a real effect at a real service.',
        'Это рабочая среда. У действия, одобренного здесь, настоящие последствия в настоящем сервисе.',
        'Šī ir darba vide. Šeit apstiprinātai darbībai ir īstas sekas īstā pakalpojumā.',
      ),
      blocks: [page('live')],
      acts: { 'switch-env': swap, org },
    }),
    'switch-confirm': () => ({
      title: t.test,
      frame: frame(),
      lead,
      blocks: [page('test')],
      dialog: {
        title: x('Switch to the live environment?', 'Перейти в рабочую среду?', 'Pārslēgt uz darba vidi?'),
        text: x(
          'The two environments share nothing. What you set up in the test environment does not follow you.',
          'У двух сред нет ничего общего. Настроенное в тестовой среде за вами не переходит.',
          'Abām vidēm nav nekā kopīga. Testa vidē iestatītais jums nesekos.',
        ),
        ends: [
          [x('Secrets', 'Секреты', 'Noslēpumi'), x('Not carried over', 'Не переносятся', 'Netiek pārnesti')],
          [x('Decisions', 'Решения', 'Lēmumi'), x('Not carried over', 'Не переносятся', 'Netiek pārnesti')],
          [x('Services', 'Сервисы', 'Pakalpojumi'), x('Real ones, with real effects', 'Настоящие, с настоящими последствиями', 'Īsti, ar īstām sekām')],
        ],
      },
      acts: {
        confirm: {
          text: x('Switch to live', 'Перейти в рабочую', 'Pārslēgt uz darba vidi'),
          kind: 'primary',
          says: x(
            'You work in the live environment. Actions approved from now on are real. You can switch back.',
            'Вы работаете в рабочей среде. Одобренные с этого момента действия настоящие. Вернуться можно.',
            'Jūs strādājat darba vidē. No šī brīža apstiprinātās darbības ir īstas. Atpakaļ pārslēgt var.',
          ),
        },
        cancel: {
          text: x('Stay in test', 'Остаться в тестовой', 'Palikt testa vidē'),
          focus: true,
          says: x('Nothing changes. You stay in the test environment.', 'Ничего не меняется. Вы остаётесь в тестовой среде.', 'Nekas nemainās. Jūs paliekat testa vidē.'),
        },
      },
    }),
    'org-menu': () => ({
      title: x('Choose a cabinet', 'Выбор кабинета', 'Kabineta izvēle'),
      frame: frame({ open: 'org' }),
      lead: x(
        'Choose where to work: your personal cabinet or an organization you belong to.',
        'Выберите, где работать: в личном кабинете или в организации, в которой вы состоите.',
        'Izvēlieties, kur strādāt: personīgajā kabinetā vai organizācijā, kurā esat.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Open now', 'Сейчас открыта', 'Pašlaik atvērta'), ORG.name],
            [
              x('When you change it', 'При смене', 'Mainot'),
              x('The first page of the other cabinet opens. Nothing is carried over.', 'Открывается первая страница другого кабинета. Ничего не переносится.', 'Atveras otra kabineta pirmā lapa. Nekas netiek pārnests.'),
            ],
          ],
        },
      ],
      acts: { choose: x('Open all cabinets', 'Открыть все кабинеты', 'Atvērt visus kabinetus') },
    }),
    'nav-mobile': () => ({
      title: x('Sections', 'Разделы', 'Sadaļas'),
      frame: frame({ open: 'nav' }),
      lead: x(
        `Choose a section of the cabinet. You stay in the test environment of ${ORG.name}.`,
        `Выберите раздел кабинета. Вы остаётесь в тестовой среде ${ORG.name}.`,
        `Izvēlieties kabineta sadaļu. Jūs paliekat ${ORG.name} testa vidē.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.org, ORG.name],
            [t.env, { text: t.test, tone: 'lit' }],
            [t.signedAs, PEOPLE.owner],
          ],
        },
      ],
      acts: { open: x('Open a section', 'Открыть раздел', 'Atvērt sadaļu') },
    }),
    // The message of the frame over a page a person works on: the grants of the personal cabinet. The page under it is not changed.
    'session-expiring': () => ({
      nav: 'access',
      title: x('Access', 'Доступ', 'Piekļuve'),
      frame: {
        banner: {
          kind: 'notice',
          alert: true,
          text: x(
            'Your session ends in 1 minute 50 seconds, at 14:12 EET. You then sign in again and return to this page. No decision is submitted for you, and your agents keep their grants.',
            'Ваш сеанс завершится через 1 минуту 50 секунд, в 14:12 EET. После этого вы войдёте снова и вернётесь на эту страницу. Ни одно решение не отправляется за вас, а поручения ваших агентов действуют.',
            'Jūsu sesija beigsies pēc 1 minūtes 50 sekundēm, 14:12 EET. Pēc tam jūs pierakstīsieties vēlreiz un atgriezīsieties šajā lapā. Neviens lēmums netiek nosūtīts jūsu vietā, un jūsu aģentu pilnvarojumi paliek spēkā.',
          ),
          action: w.link('extend', x('Extend the session', 'Продлить сеанс', 'Pagarināt sesiju')),
        },
      },
      lead: x(
        'Atlas holds 3 grants: at Quay Forum, Hotel Linden and Paper Lantern.',
        'У Atlas 3 поручения: в Quay Forum, Hotel Linden и Paper Lantern.',
        'Atlas ir 3 pilnvarojumi: Quay Forum, Hotel Linden un Paper Lantern.',
      ),
      blocks: [records(locale).activeTable(x('3 grants in force', '3 действующих поручения', '3 spēkā esoši pilnvarojumi'))],
      acts: { 'sign-out': { text: x('Sign out now', 'Выйти сейчас', 'Izrakstīties tagad'), kind: 'quiet' } },
    }),
    'writes-paused': () => ({
      nav: 'controls',
      title: x('Writes are paused', 'Запись приостановлена', 'Rakstīšana ir apturēta'),
      frame: frame({
        banner: {
          kind: 'notice',
          alert: true,
          text: x(
            `Writes are paused in ${ORG.name}. Reading results back and delivery continue.`,
            `В ${ORG.name} запись приостановлена. Повторное чтение результатов и доставка продолжаются.`,
            `${ORG.name} rakstīšana ir apturēta. Rezultātu nolasīšana un piegāde turpinās.`,
          ),
          action: { text: x('See what is paused', 'Что приостановлено', 'Kas ir apturēts'), href: w.to('details') },
        },
      }),
      marks: [
        [x('Writes', 'Запись', 'Rakstīšana'), { text: x('Paused', 'Приостановлена', 'Apturēta'), tone: 'alert' }],
        [x('Reading back', 'Повторное чтение', 'Nolasīšana'), continues],
        [t.delivery, continues],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Paused by', 'Приостановил', 'Apturēja'), PEOPLE.admin],
            [x('Since', 'С', 'Kopš'), d.earlier],
            [x('Until writes resume', 'Пока запись не возобновится', 'Līdz rakstīšana atsāksies'), x('No agent can change anything at a service', 'Ни один агент ничего не может изменить в сервисе', 'Neviens aģents neko nevar mainīt pakalpojumā')],
          ],
        },
      ],
    }),
    'support-present': () => ({
      nav: 'supportAccess',
      title: x('Support access is active', 'Доступ поддержки активен', 'Atbalsta piekļuve ir aktīva'),
      frame: frame({
        banner: {
          kind: 'notice',
          text: x(`Support can open ${ORG.name} until 16:10 EET today.`, `Поддержка может открывать ${ORG.name} сегодня до 16:10 EET.`, `Atbalsts var atvērt ${ORG.name} šodien līdz 16:10 EET.`),
          action: { text: x('See the access', 'Открыть доступ', 'Skatīt piekļuvi'), href: w.to('details') },
        },
      }),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Granted by', 'Выдал', 'Piešķīra'), PEOPLE.admin],
            [x('Granted', 'Выдан', 'Piešķirta'), d.now],
            [x('Ends', 'Заканчивается', 'Beidzas'), x('29 Dec 2026, 16:10 EET', '29 декабря 2026, 16:10 EET', '2026. gada 29. decembrī, 16:10 EET')],
            [x('Recorded', 'Записывается', 'Tiek ierakstīts'), x('Everything support opens, in the audit log', 'Всё, что открывает поддержка, в журнале аудита', 'Viss, ko atbalsts atver, audita žurnālā')],
            [x('Without this grant', 'Без этой выдачи', 'Bez šīs piešķiršanas'), x('Support has no access', 'У поддержки нет доступа', 'Atbalstam nav piekļuves')],
          ],
        },
      ],
    }),
  };
  return states[state]?.();
};

const home: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const s = shared(locale);
  const r = records(locale);
  const recent = x('The 2 latest operations', '2 последние операции', '2 pēdējās operācijas');
  const states: Record<string, () => AppSpec> = {
    default: () => ({
      title: t.home,
      lead: x('One decision waits for you. Three grants are in force.', 'Одно решение ждёт вас. Действуют три поручения.', 'Viens lēmums gaida jūs. Spēkā ir trīs pilnvarojumi.'),
      actsAt: 'head',
      acts: { decide: x('Review the request', 'Рассмотреть запрос', 'Izskatīt pieprasījumu') },
      blocks: [
        r.waiting,
        r.opsTable(recent, 2, w.to('operation'), 'whole'),
        { kind: 'acts', links: [w.link('history', x('Open the history', 'Открыть историю', 'Atvērt vēsturi'), 'quiet')] },
        r.activeTable(x('3 grants in force', '3 действующих поручения', '3 spēkā esoši pilnvarojumi')),
        { kind: 'acts', links: [w.link('grants', x('Open the grants', 'Открыть поручения', 'Atvērt pilnvarojumus'), 'quiet')] },
      ],
    }),
    'needs-decision': () => ({
      title: x('A decision is waiting', 'Вас ждёт решение', 'Jūs gaida lēmums'),
      lead: x(
        'Atlas asks to book a flight. Nothing is booked and nothing is paid until you decide.',
        'Atlas просит забронировать рейс. Пока вы не решили, ничего не бронируется и не оплачивается.',
        'Atlas lūdz rezervēt lidojumu. Kamēr neesat izlēmis, nekas netiek rezervēts un apmaksāts.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [r.cols.recipient, [airline.name, { text: airline.domain, code: true }]],
            [t.agent, agent.name],
            [r.cols.amount, x(`${r.eur(AGREED.total)}, all fees included`, `${r.eur(AGREED.total)}, все сборы включены`, `${r.eur(AGREED.total)}, visas maksas iekļautas`)],
            [x('Kind of permission', 'Вид разрешения', 'Atļaujas veids'), x('One-time. No grant is created.', 'Разовое. Поручение не создаётся.', 'Vienreizēja. Pilnvarojums netiek izveidots.')],
            [r.cols.deadline, x(`${r.deadline}, in 30 minutes`, `${r.deadline}, через 30 минут`, `${r.deadline}, pēc 30 minūtēm`)],
            [
              x('Without your answer', 'Без вашего ответа', 'Bez jūsu atbildes'),
              x('The request expires. Nothing is approved for you.', 'Запрос истекает. За вас ничего не одобряется.', 'Pieprasījums beidzas. Jūsu vietā nekas netiek apstiprināts.'),
            ],
          ],
        },
      ],
      acts: { decide: x('Review and decide', 'Рассмотреть и решить', 'Izskatīt un izlemt') },
    }),
    'no-agents': () => ({
      title: t.home,
      blocks: [
        {
          kind: 'empty',
          title: x('No agent yet', 'Агентов пока нет', 'Aģentu vēl nav'),
          text: x(
            'Your cabinet starts with the list of your agents, and it is empty. You can register an agent without an organization.',
            'Кабинет начинается со списка ваших агентов, и он пуст. Зарегистрировать агента можно без организации.',
            'Kabinets sākas ar jūsu aģentu sarakstu, un tas ir tukšs. Aģentu var reģistrēt bez organizācijas.',
          ),
          links: [
            w.link('create', x('Create an agent', 'Создать агента', 'Izveidot aģentu')),
            w.link('connect-existing', x('Connect an existing one', 'Подключить существующего', 'Pievienot esošu'), 'quiet'),
          ],
        },
      ],
      acts: { open: { text: x('Open the agent list', 'Открыть список агентов', 'Atvērt aģentu sarakstu'), kind: 'plain' } },
    }),
    empty: () => ({
      title: t.home,
      blocks: [
        {
          kind: 'empty',
          title: x('Nothing here yet', 'Здесь пока пусто', 'Šeit vēl nekā nav'),
          text: x(
            'No agent holds a grant from you, so there is no decision, no operation and no access to show.',
            'Ни у одного агента нет вашего поручения, поэтому показывать нечего: ни решений, ни операций, ни доступа.',
            'Nevienam aģentam nav jūsu pilnvarojuma, tāpēc nav ko rādīt: ne lēmumu, ne operāciju, ne piekļuves.',
          ),
        },
        { kind: 'head', text: x('How an agent gets a grant', 'Как агент получает поручение', 'Kā aģents saņem pilnvarojumu') },
        {
          kind: 'facts',
          rows: [
            [x('The agent asks', 'Агент просит', 'Aģents lūdz'), x('It names the service, the actions, the amount and the term.', 'Он называет сервис, действия, сумму и срок.', 'Tas nosauc pakalpojumu, darbības, summu un termiņu.')],
            [
              x('You decide', 'Вы решаете', 'Jūs lemjat'),
              x(
                'On a PactLatch page, signed in as yourself. The agent never sees your sign-in.',
                'На странице PactLatch, войдя под своим именем. Ваш вход агент не видит.',
                'PactLatch lapā, pierakstījies pats. Jūsu pierakstīšanos aģents neredz.',
              ),
            ],
            [
              x('The grant appears here', 'Поручение появляется здесь', 'Pilnvarojums parādās šeit'),
              x('You can limit it, pause it or revoke it at any time.', 'Его можно ограничить, приостановить или отозвать в любой момент.', 'To var ierobežot, apturēt vai atsaukt jebkurā brīdī.'),
            ],
          ],
        },
      ],
      acts: { agents: x('Open your agents', 'Открыть ваших агентов', 'Atvērt jūsu aģentus') },
    }),
    reopen: () => ({
      title: t.home,
      top: [
        {
          kind: 'notice',
          title: s.reopen.title,
          text: x(
            'You opened the cabinet on another device. The same decision waits, and the history is the same.',
            'Вы открыли кабинет на другом устройстве. Ждёт то же решение, и история та же.',
            'Jūs atvērāt kabinetu citā ierīcē. Gaida tas pats lēmums, un vēsture ir tā pati.',
          ),
        },
      ],
      blocks: [r.waiting, r.opsTable(recent, 2)],
      acts: { decide: x('Review the request', 'Рассмотреть запрос', 'Izskatīt pieprasījumu') },
    }),
  };
  return states[state]?.();
};

const grants: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const r = records(locale);
  const title = x('Access', 'Доступ', 'Piekļuve');
  // Under a filter the caption only names the list: the filter says how many rows are shown.
  const all = x('Grants', 'Поручения', 'Pilnvarojumi');
  const s = shared(locale);
  const lead = x(
    'Atlas holds 3 grants: at Quay Forum, Hotel Linden and Paper Lantern.',
    'У Atlas 3 поручения: в Quay Forum, Hotel Linden и Paper Lantern.',
    'Atlas ir 3 pilnvarojumi: Quay Forum, Hotel Linden un Paper Lantern.',
  );
  const inForce = x('3 grants in force', '3 действующих поручения', '3 spēkā esoši pilnvarojumi');
  const revokeAll = { text: x('Revoke all access', 'Отозвать весь доступ', 'Atsaukt visu piekļuvi'), kind: 'ink' as const };
  const ended = { text: x('Ended grants', 'Завершённые поручения', 'Beigušies pilnvarojumi'), kind: 'quiet' as const };
  const filter = (chosen: Record<string, string>, clear: string): Block =>
    sift(
      locale,
      x('Filter the grants', 'Фильтр поручений', 'Filtrēt pilnvarojumus'),
      [
        ['agent', t.agent, [['atlas', agent.name], ['courier', 'Courier']]],
        [
          'action',
          x('Action', 'Действие', 'Darbība'),
          [
            ['reserve', x('Reserve a room', 'Бронировать номер', 'Rezervēt istabu')],
            ['draft', x('Draft a reply', 'Готовить черновик', 'Gatavot melnrakstu')],
            ['read', x('Read', 'Читать', 'Lasīt')],
            ['order', x('Order', 'Заказывать', 'Pasūtīt')],
          ],
        ],
        ['state', r.cols.state, [['active', x('In force', 'Действует', 'Spēkā')], ['ended', r.cols.ended]]],
      ],
      chosen,
      clear,
      {
        title: x('No grant matches', 'Ни одно поручение не подходит', 'Neviens pilnvarojums neatbilst'),
        text: x('Clear the filters to see all 6 grants.', 'Сбросьте фильтры, чтобы увидеть все 6 поручений.', 'Notīriet filtrus, lai redzētu visus 6 pilnvarojumus.'),
      },
    );
  const states: Record<string, () => AppSpec> = {
    active: () => ({ title, lead, blocks: [{ kind: 'acts', links: [w.link('filter', t.filter, 'quiet')] }, r.activeTable(inForce, w.to('open'), true)], acts: { 'revoke-all': revokeAll, ended } }),
    // Without a connection the list stays readable. A revocation cannot be sent, and the page says so on the button.
    offline: () => ({
      title,
      lead,
      top: [
        {
          kind: 'notice',
          title: s.offline.title,
          text: x(
            'This list was loaded at 14:10 EET, before the connection was lost. A budget or a term may have changed since. Nothing is sent until the connection returns.',
            'Этот список загружен в 14:10 EET, до потери соединения. Бюджет или срок могли измениться. Ничего не отправляется, пока соединение не вернётся.',
            'Šis saraksts ielādēts 14:10 EET, pirms savienojuma zuduma. Budžets vai termiņš kopš tā laika var būt mainījies. Nekas netiek sūtīts, līdz savienojums atgriežas.',
          ),
          action: w.link('retry', s.acts.retry, 'quiet'),
        },
      ],
      blocks: [r.activeTable(inForce)],
      acts: {
        'revoke-all': {
          ...revokeAll,
          off: x(
            'No connection: a revocation cannot be sent, and nothing is revoked. Try again when the connection returns.',
            'Нет соединения: отзыв нельзя отправить, и ничего не отозвано. Повторите, когда соединение вернётся.',
            'Nav savienojuma: atsaukumu nevar nosūtīt, un nekas nav atsaukts. Mēģiniet vēlreiz, kad savienojums atgriežas.',
          ),
        },
        ended: { ...ended, off: s.offline.off },
      },
    }),
    finished: () => ({
      title: x('Ended grants', 'Завершённые поручения', 'Beigušies pilnvarojumi'),
      lead: x(
        '3 grants ended: one revoked, one expired, one used up. None gives access any more.',
        '3 поручения завершены: одно отозвано, одно истекло, одно исчерпано. Доступа больше не даёт ни одно.',
        '3 pilnvarojumi ir beigušies: viens atsaukts, viens beidzies, viens izlietots. Neviens vairs nedod piekļuvi.',
      ),
      blocks: [r.endedTable(x('3 ended grants', '3 завершённых поручения', '3 beigušies pilnvarojumi'), w.to('open'))],
      acts: { active: { text: x('Grants in force', 'Действующие поручения', 'Spēkā esošie pilnvarojumi'), kind: 'quiet' } },
    }),
    filtered: () => ({ title, blocks: [filter({ action: 'reserve' }, w.to('clear')), r.allTable(all)] }),
    'filtered-empty': () => ({ title, blocks: [filter({ agent: 'courier' }, w.to('clear')), r.allTable(all)] }),
    empty: () => ({
      title,
      blocks: [
        {
          kind: 'empty',
          title: x('No grants yet', 'Поручений пока нет', 'Pilnvarojumu vēl nav'),
          text: x(
            'An agent gets a grant when it asks to act for you at a service and you agree. Until then no agent can do anything in your name.',
            'Агент получает поручение, когда просит действовать за вас в сервисе, а вы соглашаетесь. До этого ни один агент ничего не может делать от вашего имени.',
            'Aģents saņem pilnvarojumu, kad lūdz rīkoties jūsu vietā pakalpojumā un jūs piekrītat. Līdz tam neviens aģents neko nevar darīt jūsu vārdā.',
          ),
          links: [w.link('agents', x('Open your agents', 'Открыть ваших агентов', 'Atvērt jūsu aģentus'))],
        },
      ],
    }),
  };
  return states[state]?.();
};

const devices: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const title = x('Devices', 'Устройства', 'Ierīces');
  const lead = x('You are signed in on 2 devices. This one is the laptop.', 'Вы вошли на 2 устройствах. Это устройство — ноутбук.', 'Jūs esat pierakstījies 2 ierīcēs. Šī ierīce ir klēpjdators.');
  const end = x('End the session', 'Завершить сеанс', 'Beigt sesiju');
  // phone: what the row of the other session says: a way to end it, or that it is ended. The result of ending stays in its row.
  const body = (caption: string, phone: Cell): Block[] => [
    {
      kind: 'table',
      caption,
      head: [t.device, t.signedIn, x('Last active', 'Последняя активность', 'Pēdējā aktivitāte'), t.session],
      rows: [
        { cells: [t.laptop, d.earlier, { text: d.now, part: true }, { text: t.thisSession, tone: 'lit' }] },
        { cells: [t.phone, d.yesterday, { text: x('28 Dec 2026, 21:15 EET', '28 декабря 2026, 21:15 EET', '2026. gada 28. decembrī, 21:15 EET'), part: true }, phone] },
      ],
    },
    {
      kind: 'text',
      text: x(
        'These are your own sign-ins. An agent is not a device: its installations are listed under Agents.',
        'Это ваши собственные входы. Агент — не устройство: его установки перечислены в разделе «Агенты».',
        'Šīs ir jūsu pašu pierakstīšanās. Aģents nav ierīce: tā instalācijas ir uzskaitītas sadaļā Aģenti.',
      ),
    },
  ];
  const two = x('2 sessions', '2 сеанса', '2 sesijas');
  const states: Record<string, () => AppSpec> = {
    list: () => ({ title, lead, blocks: body(two, { text: end, href: w.to('end') }) }),
    'end-confirm': () => ({
      title,
      lead,
      // Behind the question the row reads as it did in the list.
      blocks: body(two, { text: end, href: w.state('end-confirm') }),
      dialog: {
        title: x('End the session on the phone?', 'Завершить сеанс на телефоне?', 'Beigt sesiju tālrunī?'),
        ends: [
          [t.phone, x('Signed out at once', 'Выходит сразу', 'Tiek izrakstīts uzreiz')],
          [x('This device', 'Это устройство', 'Šī ierīce'), x('Stays signed in', 'Остаётся в системе', 'Paliek pierakstīta')],
          [t.kept, t.unchanged],
        ],
      },
      acts: { confirm: { text: end, kind: 'ink' }, cancel: { text: x('Keep the session', 'Оставить сеанс', 'Paturēt sesiju'), kind: 'quiet', focus: true } },
    }),
    ended: () => ({
      title,
      lead: x('You are signed in on 1 device: this laptop.', 'Вы вошли на 1 устройстве: на этом ноутбуке.', 'Jūs esat pierakstījies 1 ierīcē: šajā klēpjdatorā.'),
      top: [
        {
          kind: 'notice',
          title: x('The session on the phone is ended', 'Сеанс на телефоне завершён', 'Sesija tālrunī ir beigta'),
          text: x(
            'The phone is signed out. To come back it signs in through the identity provider again. Your agents and grants are not changed.',
            'Телефон вышел из системы. Чтобы вернуться, на нём нужно снова войти через поставщика идентификации. Ваши агенты и поручения не изменились.',
            'Tālrunis ir izrakstīts. Lai atgrieztos, tajā vēlreiz jāpierakstās caur identitātes nodrošinātāju. Jūsu aģenti un pilnvarojumi nav mainīti.',
          ),
          action: w.link('back', x('Hide this message', 'Скрыть сообщение', 'Paslēpt ziņojumu'), 'quiet'),
        },
      ],
      blocks: body(x('1 session open, 1 ended', '1 сеанс открыт, 1 завершён', '1 sesija atvērta, 1 beigta'), { text: x('Ended 14:10 EET', 'Завершён в 14:10 EET', 'Beigta 14:10 EET'), tone: 'over' }),
    }),
  };
  return states[state]?.();
};

const history: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const r = records(locale);
  const title = x('History', 'История', 'Vēsture');
  const all = x('3 operations', '3 операции', '3 operācijas');
  // Under a filter the caption only names the list: the filter says how many rows are shown.
  const named = x('Operations', 'Операции', 'Operācijas');
  const filter = (chosen: Record<string, string>, clear: string): Block =>
    sift(
      locale,
      x('Filter the operations', 'Фильтр операций', 'Filtrēt operācijas'),
      [
        ['service', r.cols.service, [['forum', SITES.forum.name], ['hotel', SITES.hotel.name], ['shop', SITES.shop.name]]],
        ['state', r.cols.state, [['done', r.done], ['failed', x('Failed', 'Не выполнена', 'Neizdevās')]]],
        ['delivery', t.delivery, [['acknowledged', r.acked], ['waiting', r.unacked]]],
      ],
      chosen,
      clear,
      {
        title: x('Nothing matches', 'Ничего не подходит', 'Nekas neatbilst'),
        text: x(
          'No operation of yours is in this state. Clear the filters to see all 3.',
          'В этом состоянии нет ни одной вашей операции. Сбросьте фильтры, чтобы увидеть все 3.',
          'Šādā stāvoklī nav nevienas jūsu operācijas. Notīriet filtrus, lai redzētu visas 3.',
        ),
      },
    );
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title,
      lead: x(
        '3 operations of Atlas. Each is done, and its facts match what the service holds.',
        '3 операции Atlas. Каждая выполнена, и её факты совпадают с данными сервиса.',
        '3 Atlas operācijas. Katra ir izpildīta, un tās fakti sakrīt ar pakalpojuma datiem.',
      ),
      blocks: [{ kind: 'acts', links: [w.link('filter', t.filter, 'quiet')] }, r.opsTable(all, 3, w.to('open'), 'delivery')],
    }),
    filtered: () => ({
      title,
      blocks: [filter({ delivery: 'acknowledged' }, w.to('clear')), r.opsTable(named, 3, w.to('open'))],
    }),
    'filtered-empty': () => ({ title, blocks: [filter({ state: 'failed' }, w.to('clear')), r.opsTable(named, 3)] }),
    empty: () => ({
      title,
      blocks: [
        {
          kind: 'empty',
          title: x('No operations yet', 'Операций пока нет', 'Operāciju vēl nav'),
          text: x(
            'An operation appears here after an agent acts under one of your grants. Nothing is listed that did not happen.',
            'Операция появляется здесь после того, как агент действует по вашему поручению. Того, чего не было, в списке нет.',
            'Operācija parādās šeit pēc tam, kad aģents rīkojas saskaņā ar jūsu pilnvarojumu. Sarakstā nav nekā, kas nav noticis.',
          ),
          links: [w.link('grants', x('Open the grants', 'Открыть поручения', 'Atvērt pilnvarojumus'))],
        },
      ],
    }),
  };
  return states[state]?.();
};

const settings: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const title = x('Settings', 'Настройки', 'Iestatījumi');
  const names = {
    language: x('Language', 'Язык', 'Valoda'),
    zone: x('Time zone', 'Часовой пояс', 'Laika josla'),
    dates: x('Dates', 'Даты', 'Datumi'),
    amounts: x('Amounts', 'Суммы', 'Summas'),
  };
  const riga = x('Riga, EET', 'Рига, EET', 'Rīga, EET');
  const day = x('29 Dec 2026', '29 декабря 2026', '2026. gada 29. decembris');
  const states: Record<string, () => AppSpec> = {
    default: () => ({
      title,
      lead: x(
        'These apply to you on every device. They change nothing about what your agents may do.',
        'Они действуют для вас на каждом устройстве. На то, что разрешено вашим агентам, они не влияют.',
        'Tie attiecas uz jums katrā ierīcē. To, ko drīkst jūsu aģenti, tie nemaina.',
      ),
      blocks: [
        {
          kind: 'form',
          action: w.to('save'),
          submit: x('Save', 'Сохранить', 'Saglabāt'),
          fields: [
            { name: 'language', label: names.language, value: locale, options: [['en', LANGUAGES.en], ['ru', LANGUAGES.ru], ['lv', LANGUAGES.lv]] },
            {
              name: 'zone',
              label: names.zone,
              value: 'riga',
              options: [['riga', riga], ['utc', 'UTC']],
              hint: x('Every moment is shown with its zone.', 'Каждый момент времени показан с поясом.', 'Katrs laika brīdis tiek rādīts ar joslu.'),
            },
            { name: 'dates', label: names.dates, value: 'words', options: [['words', day], ['iso', '2026-12-29']] },
            {
              name: 'amounts',
              label: names.amounts,
              value: locale === 'en' ? 'point' : 'comma',
              options: [['point', money(123450, 'en')], ['comma', money(123450, 'lv')]],
              hint: x('The currency is always written next to the amount.', 'Валюта всегда написана рядом с суммой.', 'Valūta vienmēr ir rakstīta blakus summai.'),
            },
          ],
        },
      ],
      acts: {
        notifications: x('Notification settings', 'Настройки уведомлений', 'Paziņojumu iestatījumi'),
        devices: x('Devices and sessions', 'Устройства и сеансы', 'Ierīces un sesijas'),
      },
      events: { 'not-sent': x('The request does not reach the server', 'Запрос не доходит до сервера', 'Pieprasījums nesasniedz serveri') },
    }),
    // The same form with what the person chose, under the reason it was not saved.
    'not-sent': () => {
      const base = states.default!();
      return {
        ...base,
        lead: undefined,
        events: undefined,
        top: [
          {
            kind: 'notice',
            alert: true,
            title: x('The settings were not saved', 'Настройки не сохранены', 'Iestatījumi nav saglabāti'),
            text: x(
              'No answer in 10 seconds. What you chose is still in the form, and the earlier settings apply. Save again.',
              'Нет ответа за 10 секунд. Выбранное осталось в форме, действуют прежние настройки. Сохраните ещё раз.',
              'Nav atbildes 10 sekunžu laikā. Izvēlētais joprojām ir veidlapā, un spēkā ir iepriekšējie iestatījumi. Saglabājiet vēlreiz.',
            ),
          },
        ],
        blocks: [...base.blocks, { kind: 'facts', rows: [[shared(locale).error.trace, { text: trace(w.pair), code: true }]] }],
      };
    },
    saved: () => ({
      title: x('Settings saved', 'Настройки сохранены', 'Iestatījumi saglabāti'),
      lead: x(
        'Saved at 14:10 EET. They apply on every device where you are signed in.',
        'Сохранено в 14:10 EET. Они действуют на каждом устройстве, где вы вошли.',
        'Saglabāts 14:10 EET. Tie darbojas katrā ierīcē, kurā esat pierakstījies.',
      ),
      blocks: [{ kind: 'facts', rows: [[names.language, LANGUAGES[locale]], [names.zone, riga], [names.dates, day], [names.amounts, money(123450, locale)]] }],
      acts: { back: { text: x('Back to settings', 'К настройкам', 'Uz iestatījumiem'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

export const d04: Record<string, Entry> = {
  'D04-SIGNIN': {
    build: signin,
    frame: 'gate',
    base: 'default',
    noun: ['the sign-in page', 'страница входа', 'pierakstīšanās lapa'],
    part: ['The time of your last sign-in', 'время вашего последнего входа', 'jūsu pēdējās pierakstīšanās laiks'],
    says: {
      offline: [
        'The provider cannot be reached without a connection. You are not signed in, and nothing is sent until the connection returns.',
        'Без соединения до поставщика не дойти. Вы не вошли, и ничего не отправляется, пока соединение не вернётся.',
        'Bez savienojuma nodrošinātājs nav sasniedzams. Jūs neesat pierakstījies, un nekas netiek sūtīts, līdz savienojums atgriežas.',
      ],
      reopen: [
        'This is the sign-in page as it was. Nobody is signed in on this device, and nothing was sent.',
        'Это страница входа в прежнем виде. На этом устройстве никто не вошёл, и ничего не отправлено.',
        'Šī ir pierakstīšanās lapa, kāda tā bija. Šajā ierīcē neviens nav pierakstījies, un nekas nav nosūtīts.',
      ],
    },
  },
  'D04-RECOVERY': {
    build: recovery,
    frame: 'gate',
    base: 'request',
    noun: ['the recovery form', 'форма восстановления', 'atjaunošanas veidlapa'],
    part: ['The list of sessions', 'список сеансов', 'sesiju saraksts'],
    says: {
      offline: [
        'What you typed stays in the field. No mail is sent until the connection returns.',
        'Введённое остаётся в поле. Письмо не отправляется, пока соединение не вернётся.',
        'Ievadītais paliek laukā. Vēstule netiek sūtīta, līdz savienojums atgriežas.',
      ],
      reopen: [
        'The form is as you left it. No request was sent, and no mail is on its way.',
        'Форма в том виде, в каком вы её оставили. Запрос не отправлен, и письма в пути нет.',
        'Veidlapa ir tāda, kādu to atstājāt. Pieprasījums nav nosūtīts, un vēstule nav ceļā.',
      ],
    },
  },
  'D04-INVITE': {
    build: invite,
    frame: 'gate',
    base: 'valid',
    noun: ['the invitation', 'приглашение', 'uzaicinājums'],
    part: ['The description of the role', 'описание роли', 'lomas apraksts'],
    says: {
      stale: [
        'The limit is 15 minutes: the invitation may have been withdrawn or may have expired. Refresh before you answer.',
        'Предел — 15 минут: приглашение могли отозвать, или оно могло истечь. Обновите страницу, прежде чем отвечать.',
        'Robeža ir 15 minūtes: uzaicinājums var būt atsaukts vai beidzies. Atsvaidziniet, pirms atbildat.',
      ],
      offline: [
        'An answer cannot be sent without a connection. The invitation keeps its own deadline meanwhile.',
        'Без соединения ответ отправить нельзя. Срок приглашения тем временем идёт.',
        'Bez savienojuma atbildi nevar nosūtīt. Uzaicinājuma termiņš pa to laiku turpinās.',
      ],
      reopen: [
        'The invitation is as it was: not accepted and not refused.',
        'Приглашение в прежнем состоянии: оно не принято, и от него не отказались.',
        'Uzaicinājums ir tāds pats: nav pieņemts, un no tā neviens nav atteicies.',
      ],
    },
  },
  'D04-ORG-SELECT': {
    build: orgs,
    frame: 'gate',
    base: 'list',
    noun: ['your cabinets', 'ваши кабинеты', 'jūsu kabineti'],
    part: ['The environments of Fernhill Labs', 'среды Fernhill Labs', 'Fernhill Labs vides'],
    says: {
      reopen: [
        'Your cabinets are the same as before. None was opened for you.',
        'Ваши кабинеты те же, что и раньше. Ни один не открыт за вас.',
        'Jūsu kabineti ir tie paši, kas iepriekš. Neviens nav atvērts jūsu vietā.',
      ],
    },
  },
  'D04-ORG-CREATE': {
    build: orgCreate,
    frame: 'gate',
    base: 'form',
    noun: ['the form', 'форма', 'veidlapa'],
    part: ['The check of the name', 'проверка названия', 'nosaukuma pārbaude'],
    says: {
      stale: [
        'The limit is 15 minutes: the list of storage regions may have changed. What you entered is kept; refresh before you create.',
        'Предел — 15 минут: список регионов хранения мог измениться. Введённое сохранено; обновите страницу, прежде чем создавать.',
        'Robeža ir 15 minūtes: glabāšanas reģionu saraksts var būt mainījies. Ievadītais ir saglabāts; atsvaidziniet, pirms veidojat.',
      ],
      offline: [
        'What you entered stays in the fields. Nothing is created until the connection returns.',
        'Введённое остаётся в полях. Ничего не создаётся, пока соединение не вернётся.',
        'Ievadītais paliek laukos. Nekas netiek izveidots, līdz savienojums atgriežas.',
      ],
      reopen: [
        'The form is as you left it. No organization was created.',
        'Форма в том виде, в каком вы её оставили. Организация не создана.',
        'Veidlapa ir tāda, kādu to atstājāt. Organizācija nav izveidota.',
      ],
    },
  },
  // The first run and the frame belong to the organization, so both stand in its console, like the pages they lead to.
  'D04-ONBOARD': {
    build: onboard,
    frame: 'console',
    nav: 'services',
    base: 'service',
    noun: ['the first run', 'первый запуск', 'pirmā palaišana'],
    part: ['The list of connected services', 'список подключённых сервисов', 'pievienoto pakalpojumu saraksts'],
    says: {
      stale: [
        'The limit is 15 minutes: a step may have been completed on another device. Refresh before you go on.',
        'Предел — 15 минут: шаг могли выполнить на другом устройстве. Обновите страницу, прежде чем продолжать.',
        'Robeža ir 15 minūtes: solis var būt izpildīts citā ierīcē. Atsvaidziniet, pirms turpināt.',
      ],
      offline: [
        'The completed steps are saved. A step cannot be started until the connection returns.',
        'Выполненные шаги сохранены. Начать шаг нельзя, пока соединение не вернётся.',
        'Izpildītie soļi ir saglabāti. Soli nevar sākt, līdz savienojums atgriežas.',
      ],
    },
  },
  'D04-SHELL': {
    build: shell,
    frame: 'console',
    nav: 'services',
    base: 'test',
    noun: ['the cabinet', 'кабинет', 'kabinets'],
    part: ['The number of unread notifications', 'число непрочитанных уведомлений', 'nelasīto paziņojumu skaits'],
    says: {
      stale: [
        'The limit is 15 minutes: the environment or your role may have changed. Refresh before you switch.',
        'Предел — 15 минут: среда или ваша роль могли измениться. Обновите страницу, прежде чем переключаться.',
        'Robeža ir 15 minūtes: vide vai jūsu loma var būt mainījusies. Atsvaidziniet, pirms pārslēdzat.',
      ],
      offline: [
        'The frame names the organization and the environment loaded before the connection was lost. Nothing is switched until the connection returns.',
        'Рамка называет организацию и среду, загруженные до потери соединения. Ничего не переключается, пока соединение не вернётся.',
        'Ietvars nosauc organizāciju un vidi, kas ielādētas pirms savienojuma zuduma. Nekas netiek pārslēgts, līdz savienojums atgriežas.',
      ],
      reopen: [
        'You are in the same organization and the same environment as before: the test environment of Fernhill Labs.',
        'Вы в той же организации и в той же среде, что и раньше: в тестовой среде Fernhill Labs.',
        'Jūs esat tajā pašā organizācijā un tajā pašā vidē kā iepriekš: Fernhill Labs testa vidē.',
      ],
    },
  },
  'D04-HOME': {
    build: home,
    frame: 'console',
    nav: 'home',
    base: 'default',
    noun: ['your cabinet', 'ваш кабинет', 'jūsu kabinets'],
    part: ['The recent operations', 'последние операции', 'pēdējās operācijas'],
    says: {
      stale: [
        'The limit is 15 minutes: the request that waits may have expired or been answered. Refresh before you decide.',
        'Предел — 15 минут: ожидающий запрос мог истечь, или на него могли ответить. Обновите страницу, прежде чем решать.',
        'Robeža ir 15 minūtes: gaidošais pieprasījums var būt beidzies vai atbildēts. Atsvaidziniet, pirms lemjat.',
      ],
      offline: [
        'This is the cabinet as loaded before the connection was lost. A decision cannot be sent until the connection returns, and the deadline of the request keeps running.',
        'Это кабинет в том виде, в каком он загружен до потери соединения. Решение нельзя отправить, пока соединение не вернётся, а срок запроса идёт.',
        'Šis ir kabinets, kāds tas ielādēts pirms savienojuma zuduma. Lēmumu nevar nosūtīt, līdz savienojums atgriežas, un pieprasījuma termiņš turpinās.',
      ],
    },
  },
  'D04-AGENTS': {
    build: grants,
    frame: 'console',
    nav: 'access',
    base: 'active',
    noun: ['your grants', 'ваши поручения', 'jūsu pilnvarojumi'],
    part: ['The budget left of each grant', 'остаток бюджета каждого поручения', 'katra pilnvarojuma budžeta atlikums'],
    says: {
      stale: [
        'The limit is 15 minutes: a budget or a term may have changed. Refresh before you open a grant. Revoking all access needs no fresh list: it ends every grant, whatever the list shows.',
        'Предел — 15 минут: бюджет или срок могли измениться. Обновите страницу, прежде чем открывать поручение. Для отзыва всего доступа свежий список не нужен: он прекращает каждое поручение, что бы ни показывал список.',
        'Robeža ir 15 minūtes: budžets vai termiņš var būt mainījies. Atsvaidziniet, pirms atverat pilnvarojumu. Visas piekļuves atsaukšanai svaigs saraksts nav vajadzīgs: tā izbeidz katru pilnvarojumu, lai ko saraksts rādītu.',
      ],
      reopen: [
        'The same three grants are in force. Nothing was revoked while you were away.',
        'Действуют те же три поручения. Пока вас не было, ничего не отозвано.',
        'Spēkā ir tie paši trīs pilnvarojumi. Kamēr bijāt prom, nekas nav atsaukts.',
      ],
    },
  },
  'D04-DEVICES': {
    build: devices,
    frame: 'console',
    nav: 'devices',
    base: 'list',
    noun: ['your devices', 'ваши устройства', 'jūsu ierīces'],
    part: ['The last activity of each device', 'последняя активность каждого устройства', 'katras ierīces pēdējā aktivitāte'],
    says: {
      stale: [
        'The limit is 15 minutes: a session may have been opened or ended since. Refresh before you end one.',
        'Предел — 15 минут: сеанс могли открыть или завершить. Обновите страницу, прежде чем завершать сеанс.',
        'Robeža ir 15 minūtes: sesija kopš tā laika var būt atvērta vai beigta. Atsvaidziniet, pirms beidzat sesiju.',
      ],
      offline: [
        'A session cannot be ended without a connection. This is the list loaded before the connection was lost.',
        'Без соединения сеанс завершить нельзя. Это список, загруженный до потери соединения.',
        'Bez savienojuma sesiju nevar beigt. Šis ir saraksts, kas ielādēts pirms savienojuma zuduma.',
      ],
      reopen: [
        'The same two sessions are open. None was ended while you were away.',
        'Открыты те же два сеанса. Пока вас не было, ни один не завершён.',
        'Atvērtas ir tās pašas divas sesijas. Kamēr bijāt prom, neviena nav beigta.',
      ],
    },
  },
  'D04-HISTORY': {
    build: history,
    frame: 'console',
    nav: 'history',
    base: 'list',
    noun: ['your operations', 'ваши операции', 'jūsu operācijas'],
    part: ['The delivery of each result', 'доставка каждого результата', 'katra rezultāta piegāde'],
    says: {
      stale: [
        'The limit is 15 minutes: a result may have been acknowledged since. Refresh to see how it stands now.',
        'Предел — 15 минут: получатель мог сообщить о получении. Обновите страницу, чтобы увидеть, как обстоит дело сейчас.',
        'Robeža ir 15 minūtes: saņēmējs kopš tā laika var būt paziņojis par saņemšanu. Atsvaidziniet, lai redzētu, kā ir tagad.',
      ],
      reopen: [
        'The same three operations, in the same states. Nothing was added while you were away.',
        'Те же три операции в тех же состояниях. Пока вас не было, ничего не добавилось.',
        'Tās pašas trīs operācijas tajos pašos stāvokļos. Kamēr bijāt prom, nekas nav pievienots.',
      ],
    },
  },
  'D04-SETTINGS': {
    build: settings,
    frame: 'console',
    nav: 'settings',
    base: 'default',
    noun: ['your settings', 'ваши настройки', 'jūsu iestatījumi'],
    part: ['The time of the last change', 'время последнего изменения', 'pēdējās izmaiņas laiks'],
    says: {
      stale: [
        'The limit is 15 minutes: the settings may have been changed on another device. Refresh before you save.',
        'Предел — 15 минут: настройки могли изменить на другом устройстве. Обновите страницу, прежде чем сохранять.',
        'Robeža ir 15 minūtes: iestatījumi var būt mainīti citā ierīcē. Atsvaidziniet, pirms saglabājat.',
      ],
      offline: [
        'What you chose stays in the form. Nothing is saved until the connection returns.',
        'Выбранное остаётся в форме. Ничего не сохраняется, пока соединение не вернётся.',
        'Izvēlētais paliek veidlapā. Nekas netiek saglabāts, līdz savienojums atgriežas.',
      ],
      reopen: [
        'The settings are as they were saved last. Nothing was changed while you were away.',
        'Настройки в том виде, в каком они сохранены последний раз. Пока вас не было, ничего не изменилось.',
        'Iestatījumi ir tādi, kādi tie saglabāti pēdējoreiz. Kamēr bijāt prom, nekas nav mainīts.',
      ],
    },
  },
};
