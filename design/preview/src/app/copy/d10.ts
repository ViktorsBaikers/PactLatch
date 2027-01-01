// D10: the agent's card, its passport, its instances and versions, the transfer of ownership, publishers and the public card.
// Every name, key, record and moment is fictional.
import { LIMITS, SITES, SITE_IDS, agent, airline, money, type Locale, type Right, type Site, type SiteId } from '../../system/shared/fixture';
import { say3, type Block, type Cell } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Three } from '../spec';
import { ORG_IDP } from '../ids';
import { HOSTS } from './hosts';
import { PEOPLE, noAnswer, standard, trace, when } from './common';

type Rows = [string, Cell | Cell[]][];
export const KEY = { laptop: 'SHA256:4f9a…c21e', server: 'SHA256:b07d…e3a9', next: 'SHA256:d3c8…0b6f' };
const BUILD = 'sha256:9c1e…7ab2';
const ISSUER = 'pactlatch.example';
const RECORD = { host: '_pactlatch.fernhill.example', value: 'pactlatch-domain-verification=pl_dv_8c2f4a71', file: 'https://fernhill.example/.well-known/pactlatch-domain.txt' };
const MAIL = 'noor@haddad.example';
const AT: Record<Locale, number> = { en: 0, ru: 1, lv: 2 };

// The one name of the local role a service gives an agent, on every screen of D10, D11 and D16.
export const AGENT_ROLE: Three = ['Agent member', 'Участник-агент', 'Dalībnieks aģents'];
export const agentRole = (locale: Locale) => AGENT_ROLE[AT[locale]];
// One clock: another minute of 29 Dec 2026, written the way the frame writes "now".
export const clock = (locale: Locale, time: string, day = 29) => when(locale).now.replace('14:10', time).replace('29', String(day));

// What a service receives about Atlas: the same six facts in the same order on the passport, in the consent to a registration and in the sandbox.
// version: the build of that day. Atlas joined with 1.9, ran 2.0 from 24 Nov 2026 and 2.1 since 14 Dec 2026.
export const disclosed = (locale: Locale, site: Site, version: string = agent.version): Rows => {
  const x = say3(locale);
  return [
    [x('Issuer', 'Эмитент', 'Emitents'), { text: ISSUER, code: true }],
    [x('Name for this service', 'Имя для этого сервиса', 'Vārds šim pakalpojumam'), { text: site.link, code: true }],
    [x('Mark', 'Отметка', 'Atzīme'), { text: x('Marked as an agent', 'Отмечен как агент', 'Atzīmēts kā aģents'), tone: 'held' }],
    [x('Owner', 'Владелец', 'Īpašnieks'), { text: x('Owner confirmed', 'Владелец подтверждён', 'Īpašnieks apstiprināts'), tone: 'held' }],
    [x('Publisher', 'Издатель', 'Izdevējs'), [{ text: agent.publisher, code: true }, { text: x('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'), tone: 'held' }]],
    [x('Version', 'Версия', 'Versija'), { text: x(`${version}, not verified`, `${version}, не проверена`, `${version}, nav pārbaudīta`), tone: 'open' }],
  ];
};
// What no service receives, said once.
export const withheld = (locale: Locale, name: string): [string, Cell] => {
  const x = say3(locale);
  return [
    x(`${name} never receives`, `${name} никогда не получает`, `${name} nekad nesaņem`),
    {
      text: x(
        "The owner's name, the identifier of Atlas, its installations and keys, its other connections, its history elsewhere",
        'Имя владельца, идентификатор Atlas, его установки и ключи, другие подключения, историю в других сервисах',
        'Īpašnieka vārdu, Atlas identifikatoru, tā instalācijas un atslēgas, citus savienojumus, vēsturi citur',
      ),
      withheld: true,
    },
  ];
};
// A write that got no answer: whether it arrived is not known, and the same button sends it again. kept: the page has a field whose value is still there.
export const unsent = (locale: Locale, pair: string, kept = true): Block[] => {
  const x = say3(locale);
  const none = noAnswer(locale);
  return [
    {
      kind: 'notice',
      alert: true,
      title: none.title,
      text: kept
        ? none.text
        : x(
            'It is not known whether PactLatch received this. Send it again: the same request is never carried out twice.',
            'Неизвестно, получил ли это PactLatch. Отправьте ещё раз: один и тот же запрос дважды не выполняется.',
            'Nav zināms, vai PactLatch to saņēma. Nosūtiet vēlreiz: viens un tas pats pieprasījums divreiz netiek izpildīts.',
          ),
    },
    { kind: 'facts', rows: [[standard(locale).error.trace, { text: trace(pair), code: true }]] },
  ];
};
// The event that leads to such a page, in the words of every group.
export const silence = (locale: Locale) => say3(locale)('No answer comes', 'Ответ не приходит', 'Atbilde nepienāk');
// The button of such a page, in the words of its message.
export const sendAgain = (locale: Locale) => say3(locale)('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz');
// What holds in either case while the answer is missing.
export const either = (locale: Locale, arrived: Cell, missed: Cell): Rows => {
  const x = say3(locale);
  return [
    [x('If it arrived', 'Если запрос дошёл', 'Ja pieprasījums ir pienācis'), arrived],
    [x('If it did not', 'Если не дошёл', 'Ja nav pienācis'), missed],
  ];
};

const words = (locale: Locale) => {
  const x = say3(locale);
  const right: Record<Right, string> = {
    read: x('Read threads', 'Читать темы', 'Lasīt tēmas'),
    draft: x('Write drafts', 'Писать черновики', 'Rakstīt melnrakstus'),
    publish: x('Publish posts', 'Публиковать сообщения', 'Publicēt ierakstus'),
    search: x('Search rooms', 'Искать номера', 'Meklēt numurus'),
    reserve: x('Reserve a stay', 'Бронировать проживание', 'Rezervēt uzturēšanos'),
    browse: x('Browse the catalog', 'Смотреть каталог', 'Skatīt katalogu'),
    order: x('Order', 'Заказывать', 'Pasūtīt'),
  };
  const cols = {
    agent: x('Agent', 'Агент', 'Aģents'),
    ownership: x('Ownership', 'Владение', 'Īpašumtiesības'),
    owner: x('Owner', 'Владелец', 'Īpašnieks'),
    publisher: x('Publisher', 'Издатель', 'Izdevējs'),
    version: x('Version', 'Версия', 'Versija'),
    instance: x('Installation', 'Установка', 'Instalācija'),
    instances: x('Installations', 'Установки', 'Instalācijas'),
    connections: x('Connections', 'Подключения', 'Savienojumi'),
    service: x('Service', 'Сервис', 'Pakalpojums'),
    nameThere: x('Name there', 'Имя там', 'Vārds tur'),
    rights: x('Rights', 'Права', 'Tiesības'),
    state: x('State', 'Состояние', 'Stāvoklis'),
    key: x('Key', 'Ключ', 'Atslēga'),
    id: x('Identifier', 'Идентификатор', 'Identifikators'),
    history: x('History', 'История', 'Vēsture'),
    proof: x('Domain proof', 'Подтверждение домена', 'Domēna pierādījums'),
  };
  const working = x('Active', 'Активно', 'Aktīvs');
  // Every stop of this group is a branch of 30 Dec 2026, 12:00 EET; the forum is checked a minute later. On 29 Dec Atlas works.
  const at = { stop: clock(locale, '12:00', 30), check: clock(locale, '12:01', 30), sent: clock(locale, '11:58', 30) };
  const services4 = x('4 services', '4 сервиса', '4 pakalpojumi');
  const sentAlready = x('Requests already sent', 'Уже отправленные запросы', 'Jau nosūtītie pieprasījumi');
  const notRecalled = x(
    'Not promised. A request a service already received is settled by that service.',
    'Не обещана. Запрос, который сервис уже получил, завершает сам сервис.',
    'Netiek solīta. Pieprasījumu, ko pakalpojums jau saņēmis, nokārto pats pakalpojums.',
  );
  const cancellation = x('Cancellation', 'Отмена', 'Atcelšana');
  const kept = x('Kept', 'Сохраняется', 'Saglabājas');
  // Who confirmed an end or a pause: one of the three services with an account so far.
  const seal = (forum: string, stop: string, check: string): Block => ({
    kind: 'sites',
    label: x('Confirmations by service', 'Подтверждения по сервисам', 'Apstiprinājumi pa pakalpojumiem'),
    said: x('Confirmed at 1 of 3 services', 'Подтверждено в 1 из 3 сервисов', 'Apstiprināts 1 no 3 pakalpojumiem'),
    items: [
      {
        site: 'forum',
        name: SITES.forum.name,
        status: { text: x('Verified', 'Проверено', 'Pārbaudīts'), tone: 'held' },
        ring: 'on',
        rows: [
          [x('Checked at the service', 'Проверено в сервисе', 'Pārbaudīts pakalpojumā'), check],
          [x('It confirmed', 'Сервис подтвердил', 'Pakalpojums apstiprināja'), forum],
        ],
      },
      {
        site: 'hotel',
        name: SITES.hotel.name,
        status: { text: x('Notice stored, not verified', 'Уведомление сохранено, не проверено', 'Paziņojums saglabāts, nav pārbaudīts'), tone: 'open' },
        ring: 'asked',
        rows: [[x('Stored', 'Сохранено', 'Saglabāts'), stop]],
      },
      {
        site: 'shop',
        name: SITES.shop.name,
        status: { text: x('Offline, no answer', 'Не в сети, ответа нет', 'Bezsaistē, atbildes nav'), tone: 'open' },
        ring: 'off',
        rows: [[x('Notice', 'Уведомление', 'Paziņojums'), [stop, x('Sent again when the service returns', 'Будет отправлено снова, когда сервис вернётся', 'Tiks sūtīts vēlreiz, kad pakalpojums atgriezīsies')]]],
      },
    ],
  });
  const airEnded: [string, string] = [
    x(`Grant at ${airline.name}`, `Поручение в ${airline.name}`, `Pilnvarojums pakalpojumā ${airline.name}`),
    x('Ended at once. The airline holds no account of Atlas and has nothing to confirm.', 'Прекращено сразу. Учётной записи Atlas у авиакомпании нет, подтверждать ей нечего.', 'Beidzās uzreiz. Aviokompānijai nav Atlas konta, un tai nav ko apstiprināt.'),
  ];
  const told = (id: SiteId, en: string, ru: string, lv: string): [string, string] => [
    SITES[id].name,
    x(`Is told to ${en} ${SITES[id].link}. It confirms on its own.`, `Получает указание ${ru} ${SITES[id].link}. Подтверждает это сам.`, `Saņem norādi ${lv} ${SITES[id].link}. To apstiprina pats.`),
  ];
  return {
    cols,
    right,
    at,
    services4,
    connected: working,
    kept,
    sentAlready,
    notRecalled,
    cancellation,
    // What each connection allows, with its limit. The shop of the forum is a second grant on the connection of the forum.
    rightsOf: (id: SiteId, refused = ''): Cell[] => {
      const granted = SITES[id].granted.map((each) => right[each]).join(', ');
      const limit = money(LIMITS[id === 'hotel' ? 'reserve' : 'order'] ?? 0, locale);
      const inTotal = x(`up to ${limit} in total`, `всего до ${limit}`, `kopā līdz ${limit}`);
      if (id === 'hotel') return [{ text: granted, note: x(`up to ${limit} in total, one booking`, `всего до ${limit}, одна бронь`, `kopā līdz ${limit}, viena rezervācija`) }];
      if (id === 'shop') return [{ text: granted, note: inTotal }];
      return [{ text: granted, note: refused || undefined }, { text: x(`Order at ${HOSTS.WOO.site}`, `Заказывать в ${HOSTS.WOO.site}`, `Pasūtīt ${HOSTS.WOO.site}`), note: inTotal }];
    },
    fiveGrants: x('4 connections, 5 grants', '4 подключения, 5 поручений', '4 savienojumi, 5 pilnvarojumi'),
    laptop: x('Laptop', 'Ноутбук', 'Klēpjdators'),
    server: x('Server', 'Сервер', 'Serveris'),
    test: x('Test environment', 'Тестовая среда', 'Testa vide'),
    active: x('Active', 'Активен', 'Aktīvs'),
    paused: x('Paused', 'Приостановлен', 'Apturēts'),
    none: x('None', 'Нет', 'Nav'),
    // The fourth connection: a grant at a service that holds no account of Atlas, so nothing there has to confirm its end.
    airRight: x('Book flights', 'Бронировать рейсы', 'Rezervēt lidojumus'),
    airNote: x(`a grant, ${money(19000, locale)} left, no account there`, `поручение, осталось ${money(19000, locale)}, учётной записи там нет`, `pilnvarojums, atlikuši ${money(19000, locale)}, konta tur nav`),
    airEnded,
    // The same moments as on the page of the connections.
    last: { forum: clock(locale, '14:12'), hotel: clock(locale, '14:08'), shop: clock(locale, '14:05'), air: clock(locale, '14:12') },
    unknown: x('Unknown', 'Неизвестен', 'Nezināms'),
    ownerOk: x('Owner confirmed', 'Владелец подтверждён', 'Īpašnieks apstiprināts'),
    domainOk: x('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'),
    unverified: x('2.1, not verified', '2.1, не проверена', '2.1, nav pārbaudīta'),
    whileConnected: x('While the connection lasts', 'Пока действует подключение', 'Kamēr pastāv savienojums'),
    ownerName: x('Name of the owner', 'Имя владельца', 'Īpašnieka vārds'),
    does: x('Errands for one person: travel, stays and small orders', 'Дела одного человека: поездки, проживание и мелкие заказы', 'Viena cilvēka uzdevumi: ceļojumi, naktsmītnes un nelieli pasūtījumi'),
    dnsTxt: x('DNS TXT record', 'Запись DNS TXT', 'DNS TXT ieraksts'),
    wellKnown: x('File /.well-known/pactlatch-domain.txt', 'Файл /.well-known/pactlatch-domain.txt', 'Fails /.well-known/pactlatch-domain.txt'),
    proveDomain: x('Prove a domain', 'Подтвердить домен', 'Pierādīt domēnu'),
    proveAgain: x('Prove the domain again', 'Подтвердить домен заново', 'Pierādīt domēnu vēlreiz'),
    backAtlas: x('Back to Atlas', 'Назад к Atlas', 'Atpakaļ pie Atlas'),
    nothingChanges: x('Nothing changes.', 'Ничего не меняется.', 'Nekas nemainās.'),
    presents: x('PactLatch now presents', 'PactLatch теперь предъявляет', 'PactLatch tagad uzrāda'),
    notConfirmed: x('Publisher not confirmed', 'Издатель не подтверждён', 'Izdevējs nav apstiprināts'),
    notEnded: x('Not ended by this. Each service applies its own policy.', 'Этим не прекращаются. Каждый сервис применяет свою политику.', 'Ar šo netiek izbeigti. Katrs pakalpojums piemēro savu politiku.'),
    // The four connections as any reader of the cabinet sees them: the service, its own name for Atlas, the state.
    linked: (caption: string): Block => ({
      kind: 'table',
      caption,
      head: [cols.service, cols.nameThere, cols.state],
      rows: [...SITE_IDS.map((id) => SITES[id]), airline].map((s): { cells: Cell[] } => ({ cells: [s.name, { text: s.link, code: true }, { text: working, tone: 'lit' }] })),
    }),
    // What a confirmation lists before a pause and before a final stop: PactLatch acts at once, each service is told and confirms on its own, and what was sent is not recalled.
    pauseEnds: (): [string, string][] => [
      ['PactLatch', x('Issues Atlas no new passport and no new grant from this moment', 'С этого момента не выдаёт Atlas новых паспортов и поручений', 'No šī brīža neizdod Atlas jaunas pases un pilnvarojumus')],
      ...SITE_IDS.map((id) => told(id, 'refuse new actions of', 'не принимать новые действия', 'nepieņemt jaunas darbības no')),
      [airline.name, x('Its grant is not used while Atlas is paused. The airline has nothing to confirm.', 'Поручение не используется, пока Atlas на паузе. Авиакомпании подтверждать нечего.', 'Pilnvarojums netiek lietots, kamēr Atlas ir apturēts. Aviokompānijai nav ko apstiprināt.')],
      [sentAlready, x('Not canceled by a pause. Their outcome is established with the service.', 'Пауза их не отменяет. Их исход выясняется у сервиса.', 'Apturēšana tos neatceļ. To iznākums tiek noskaidrots pie pakalpojuma.')],
      [x('Rights and consents', 'Права и согласия', 'Tiesības un piekrišanas'), x('Kept, in force again after you resume', 'Сохраняются, снова действуют после возобновления', 'Saglabājas, atkal ir spēkā pēc atsākšanas')],
      [cols.history, kept],
    ],
    revokeEnds: (first: [string, string]): [string, string][] => [
      first,
      ...SITE_IDS.map((id) => told(id, 'end the access of', 'прекратить доступ', 'izbeigt piekļuvi vārdam')),
      [airline.name, x('Its grant ends at PactLatch at once. The airline holds no account and has nothing to confirm.', 'Поручение прекращается в PactLatch сразу. Учётной записи у авиакомпании нет, подтверждать ей нечего.', 'Pilnvarojums PactLatch beidzas uzreiz. Aviokompānijai nav konta, un tai nav ko apstiprināt.')],
      [
        sentAlready,
        x(
          'One request to reserve a stay at Hotel Linden. It is not canceled by this: its outcome is established with the hotel.',
          'Один запрос на бронирование в Hotel Linden. Этим он не отменяется: его исход выясняется у отеля.',
          'Viens pieprasījums rezervēt uzturēšanos Hotel Linden. Ar šo tas netiek atcelts: tā iznākums tiek noskaidrots ar viesnīcu.',
        ),
      ],
      [cols.history, kept],
    ],
    // The one request that was on its way when access stopped: its outcome is being established and its cancellation is never promised.
    inFlight: (by: string): Rows => [
      [x('Request', 'Запрос', 'Pieprasījums'), [x('Reserve a stay at Hotel Linden', 'Бронирование в Hotel Linden', 'Rezervēt uzturēšanos Hotel Linden'), { text: at.sent, note: by }]],
      [x('Outcome', 'Исход', 'Iznākums'), { text: x('Being established with the hotel', 'Выясняется у отеля', 'Tiek noskaidrots ar viesnīcu'), tone: 'open' }],
      [cancellation, notRecalled],
    ],
    // The new owner of a transferred agent: what is left of the former owner's access is not over until each service says so.
    former: [
      { kind: 'head', text: x('End of the earlier access', 'Прекращение прежнего доступа', 'Iepriekšējās piekļuves beigas') },
      { kind: 'text', text: x('1 of 3 services has confirmed it. The other two may still accept the earlier installations until they confirm.', 'Его подтвердил 1 сервис из 3. Два других до подтверждения ещё могут принимать прежние установки.', 'To apstiprinājis 1 no 3 pakalpojumiem. Pārējie divi līdz apstiprinājumam vēl var pieņemt iepriekšējās instalācijas.') },
      seal(x('The earlier access has ended', 'Прежний доступ прекращён', 'Iepriekšējā piekļuve ir beigusies'), when(locale).now, clock(locale, '14:11')),
      { kind: 'facts', rows: [airEnded] },
    ] as Block[],
    // What reaches other parties is told in three parts and never as one fact: what PactLatch stopped, what each service confirmed, what was already sent.
    reach: (stopped: Rows, forum: string, sent: Rows, stop = at.stop, check = at.check): Block[] => [
      { kind: 'head', text: x('What PactLatch stopped', 'Что остановил PactLatch', 'Ko pārtrauca PactLatch') },
      { kind: 'facts', rows: stopped },
      { kind: 'head', text: x('What each service says', 'Что сообщает каждый сервис', 'Ko saka katrs pakalpojums') },
      seal(forum, stop, check),
      { kind: 'head', text: x('Already sent', 'Уже отправлено', 'Jau nosūtīts') },
      { kind: 'facts', rows: sent },
    ],
  };
};

// The three connections after the move to another issuer. No grant was copied: the owner gave each one again at a service that accepted.
// ended: the shop declined the new issuer. dated: with the day of each decision.
const afterMove = (locale: Locale, ended: boolean, dated: boolean): Block[] => {
  const x = say3(locale);
  const t = words(locale);
  const on29 = x('Given again on 29 Dec 2026', 'Выдано снова 29 декабря 2026', 'Piešķirts vēlreiz 2026. gada 29. decembrī');
  const on30 = x('Given again on 30 Dec 2026', 'Выдано снова 30 декабря 2026', 'Piešķirts vēlreiz 2026. gada 30. decembrī');
  return [
    {
      kind: 'table',
      caption: ended ? x('2 connections moved, 1 ended', '2 подключения перенесены, 1 завершено', '2 savienojumi pārcelti, 1 beidzies') : x('3 connections moved', '3 подключения перенесены', '3 savienojumi pārcelti'),
      head: [t.cols.service, t.cols.rights, ...(dated ? [x('Your decision', 'Ваше решение', 'Jūsu lēmums')] : []), t.cols.state],
      rows: SITE_IDS.map((id): { cells: (Cell | Cell[])[] } => {
        const over = id === 'shop' && ended;
        return {
          cells: [
            dated ? [SITES[id].name, { text: SITES[id].link, code: true }] : SITES[id].name,
            over ? t.none : (t.rightsOf(id)[0] ?? t.none),
            ...(dated ? [over ? x('None under the new issuer', 'У нового эмитента нет', 'Pie jaunā emitenta nav') : id === 'shop' ? on30 : on29] : []),
            over ? { text: x('Ended', 'Завершено', 'Beidzies'), tone: 'over', note: clock(locale, '09:07', 30) } : { text: t.connected, tone: 'lit' },
          ],
        };
      }),
    },
    {
      kind: 'facts',
      rows: [
        [
          x('Not given again', 'Не выдано снова', 'Nav piešķirts vēlreiz'),
          [x(`Orders at ${HOSTS.WOO.site}`, `Заказы в ${HOSTS.WOO.site}`, `Pasūtījumi ${HOSTS.WOO.site}`), { text: x(`Flights at ${airline.name}`, `Рейсы в ${airline.name}`, `Lidojumi pakalpojumā ${airline.name}`), note: x('each needs a new decision of yours', 'для каждого нужно ваше новое решение', 'katram vajadzīgs jauns jūsu lēmums') }],
        ],
      ],
    },
  ];
};

const agentCard: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const title = agent.name;
  const lead = x(
    `${PEOPLE.owner} owns Atlas in the test environment. It is connected to four services and nowhere else.`,
    `Владелец Atlas — ${PEOPLE.owner}, среда тестовая. Агент подключён к четырём сервисам и больше нигде.`,
    `Atlas īpašnieks ir ${PEOPLE.owner}, vide ir testa. Aģents ir pievienots četriem pakalpojumiem un nekur citur.`,
  );
  // Five facts that are never one mark: who owns it, who built it, which build, where it runs, where it has access.
  const marks = (instances: Cell, connections: Cell, version = t.unverified): [string, Cell][] => [
    [t.cols.ownership, { text: x('Confirmed', 'Подтверждено', 'Apstiprinātas'), tone: 'held' }],
    [t.cols.publisher, { text: t.domainOk, tone: 'held' }],
    [t.cols.version, { text: version, tone: 'open' }],
    [t.cols.instances, instances],
    [t.cols.connections, connections],
  ];
  const running: Cell = { text: x('1 active, 1 paused', '1 активен, 1 приостановлен', '1 aktīvs, 1 apturēts'), tone: 'lit' };
  const live = marks(running, { text: t.services4, tone: 'lit' });
  const by: Cell = { text: t.at.stop, note: PEOPLE.owner };
  const stateRow = x('State', 'Состояние', 'Stāvoklis');
  const consents = x('Rights and consents', 'Права и согласия', 'Tiesības un piekrišanas');
  const passports = x('New passports', 'Новые паспорта', 'Jaunas pases');
  const body = (links: boolean): Block[] => {
    const parts: Block[] = links
      ? [
          {
            kind: 'acts',
            links: [
              w.link('passport', x('Passport', 'Паспорт', 'Pase')),
              w.link('instances', t.cols.instances),
              w.link('versions', x('Versions', 'Версии', 'Versijas')),
              w.link('connections', t.cols.connections),
              w.link('card', x('Public card', 'Публичная карточка', 'Publiskā kartīte')),
              w.link('transfer', x('Transfer ownership', 'Передать владение', 'Nodot īpašumtiesības')),
              w.link('recover', x('Recover Atlas', 'Восстановить Atlas', 'Atkopt Atlas')),
            ],
          },
        ]
      : [];
    return [
      {
        kind: 'facts',
        rows: [
          [stateRow, { text: t.active, tone: 'lit' }],
          [t.cols.id, { text: agent.id, code: true, note: x('stays in the registry, no service receives it', 'остаётся в реестре, сервисы его не получают', 'paliek reģistrā, pakalpojumi to nesaņem') }],
          [x('Environment', 'Среда', 'Vide'), t.test],
          [x('Registered', 'Зарегистрирован', 'Reģistrēts'), d.registered],
        ],
      },
      ...parts,
      { kind: 'head', text: t.cols.instances },
      {
        kind: 'table',
        caption: x('2 installations, each with its own key', '2 установки, у каждой свой ключ', '2 instalācijas, katrai sava atslēga'),
        head: [t.cols.instance, t.cols.state, t.cols.key],
        rows: [
          { cells: [t.laptop, { text: t.active, tone: 'lit' }, { text: KEY.laptop, code: true }] },
          { cells: [t.server, { text: t.paused, tone: 'open' }, { text: KEY.server, code: true }] },
        ],
      },
      { kind: 'head', text: t.cols.connections },
      {
        kind: 'table',
        caption: t.fiveGrants,
        head: [t.cols.service, t.cols.nameThere, t.cols.rights, t.cols.state, x('Last action', 'Последнее действие', 'Pēdējā darbība')],
        rows: [
          ...SITE_IDS.map((id): { cells: (Cell | Cell[])[] } => {
            const refused = SITES[id].requested.filter((each) => !SITES[id].granted.includes(each)).map((each) => t.right[each]).join(', ');
            return {
              cells: [
                SITES[id].name,
                { text: SITES[id].link, code: true },
                t.rightsOf(id, refused ? x(`not granted: ${refused}`, `не выдано: ${refused}`, `nav piešķirts: ${refused}`) : ''),
                { text: x('Active', 'Активно', 'Aktīvs'), tone: 'lit' },
                { text: t.last[id], part: true },
              ],
            };
          }),
          { cells: [airline.name, { text: airline.link, code: true }, { text: t.airRight, note: t.airNote }, { text: x('Active', 'Активно', 'Aktīvs'), tone: 'lit' }, { text: t.last.air, part: true }] as Cell[] },
        ],
      },
    ];
  };
  const choose = { text: x('Choose a service', 'Выбрать сервис', 'Izvēlēties pakalpojumu'), kind: 'primary' as const };
  const none = (gives: string): Block => ({
    kind: 'facts',
    rows: [
      [stateRow, { text: t.active, tone: 'lit' }],
      [x('Access PactLatch gives', 'Доступ, который даёт PactLatch', 'Piekļuve, ko dod PactLatch'), t.none],
      [x('Rights to write or pay', 'Права писать или платить', 'Tiesības rakstīt vai maksāt'), t.none],
      [x('What gives access', 'Что даёт доступ', 'Kas dod piekļuvi'), gives],
    ],
  });
  // Atlas after the move to another issuer. What can be stopped then is chosen service by service.
  const moved = (ended: boolean): AppSpec => ({
    title,
    lead: ended
      ? x(
          `${PEOPLE.owner} owns Atlas, and another issuer vouches for it. Two services accepted the move; ${SITES.shop.name} declined it.`,
          `Владелец Atlas — ${PEOPLE.owner}, за агента ручается другой эмитент. Два сервиса приняли перенос, ${SITES.shop.name} отказал.`,
          `Atlas īpašnieks ir ${PEOPLE.owner}, par aģentu galvo cits emitents. Divi pakalpojumi pārcelšanu pieņēma, ${SITES.shop.name} noraidīja.`,
        )
      : x(
          `${PEOPLE.owner} owns Atlas, and another issuer vouches for it. Three services accepted the move.`,
          `Владелец Atlas — ${PEOPLE.owner}, за агента ручается другой эмитент. Три сервиса приняли перенос.`,
          `Atlas īpašnieks ir ${PEOPLE.owner}, par aģentu galvo cits emitents. Trīs pakalpojumi pārcelšanu pieņēma.`,
        ),
    marks: marks(running, ended ? { text: x('2 services', '2 сервиса', '2 pakalpojumi'), tone: 'lit' } : { text: x('3 services', '3 сервиса', '3 pakalpojumi'), tone: 'lit' }),
    blocks: [
      {
        kind: 'facts',
        rows: [
          [stateRow, { text: t.active, tone: 'lit' }],
          [x('Issuer', 'Эмитент', 'Emitents'), { text: ORG_IDP, code: true, note: x(`before: ${ISSUER}`, `раньше: ${ISSUER}`, `iepriekš: ${ISSUER}`) }],
        ],
      },
      { kind: 'head', text: t.cols.connections },
      ...afterMove(locale, ended, false),
    ],
    acts: {
      passport: { text: x('Open the passport', 'Открыть паспорт', 'Atvērt pasi'), kind: 'quiet' },
      connections: { text: x('Open connections', 'Открыть подключения', 'Atvērt savienojumus'), kind: 'quiet' },
      stop: { text: x('Stop access at a service', 'Закрыть доступ в сервисе', 'Izbeigt piekļuvi'), kind: 'ink' },
    },
  });
  const states: Record<string, () => AppSpec> = {
    moved: () => moved(false),
    'moved-declined': () => moved(true),
    overview: () => ({
      title,
      lead,
      marks: live,
      blocks: body(true),
      acts: {
        pause: { text: x('Pause Atlas', 'Приостановить Atlas', 'Apturēt Atlas'), kind: 'quiet' },
        revoke: { text: x('Revoke Atlas', 'Отозвать Atlas', 'Atsaukt Atlas'), kind: 'ink' },
      },
    }),
    // A new agent on the day it was registered, 3 Nov 2026: its version then, and the installation that registered it.
    'no-access': () => ({
      title,
      lead: x(
        'The identity of Atlas is confirmed, and it has no connection yet. A confirmed identity is not permission to read, write or pay anywhere.',
        'Идентичность Atlas подтверждена, подключений пока нет. Подтверждённая идентичность не даёт права где-либо читать, писать или платить.',
        'Atlas identitāte ir apstiprināta, savienojumu vēl nav. Apstiprināta identitāte nedod tiesības kaut kur lasīt, rakstīt vai maksāt.',
      ),
      marks: marks({ text: x('Laptop, active', 'Ноутбук, активен', 'Klēpjdators, aktīvs'), tone: 'lit' }, { text: t.none, tone: 'open' }, x('1.9, not verified', '1.9, не проверена', '1.9, nav pārbaudīta')),
      blocks: [none(x('The first connection is made here, by you', 'Первое подключение создаёте вы, отсюда', 'Pirmo savienojumu veidojat jūs, no šejienes'))],
      acts: { 'choose-service': choose, 'link-hotel': { text: x('Link to Hotel Linden', 'Привязать к Hotel Linden', 'Saistīt ar Hotel Linden'), kind: 'quiet' } },
    }),
    // The same emptiness after a transfer: the new owner, no installation of theirs, and the end of the earlier access still being confirmed.
    'after-transfer': () => ({
      title,
      frame: { user: PEOPLE.receiver },
      lead: x(
        `${PEOPLE.receiver} owns Atlas since ${d.now}. PactLatch gives it no access: you add an installation, then choose a service.`,
        `${PEOPLE.receiver} владеет Atlas с ${d.now}. PactLatch не даёт ему доступа: добавьте установку, затем выберите сервис.`,
        `${PEOPLE.receiver} ir Atlas īpašnieks kopš ${d.now}. PactLatch tam nedod piekļuvi: pievienojiet instalāciju, tad izvēlieties pakalpojumu.`,
      ),
      marks: marks({ text: x('None yet', 'Пока нет', 'Vēl nav'), tone: 'open' }, { text: t.none, tone: 'open' }),
      blocks: [
        none(x('An installation of your own, then your consent to one service', 'Ваша собственная установка, затем ваше согласие одному сервису', 'Jūsu pašu instalācija, tad jūsu piekrišana vienam pakalpojumam')),
        ...t.former,
      ],
      acts: { connect: { text: x('Add an installation', 'Добавить установку', 'Pievienot instalāciju'), kind: 'primary' }, 'choose-service': { text: x('Look at services', 'Посмотреть сервисы', 'Apskatīt pakalpojumus'), kind: 'quiet' } },
    }),
    'pause-confirm': () => ({
      title,
      lead,
      marks: live,
      blocks: body(false),
      dialog: {
        title: x('Pause Atlas?', 'Приостановить Atlas?', 'Apturēt Atlas?'),
        text: x(
          'A pause is temporary. Nothing is deleted, and Atlas returns after a re-check.',
          'Пауза временная. Ничего не удаляется, Atlas вернётся после повторной проверки.',
          'Apturēšana ir īslaicīga. Nekas netiek dzēsts, un Atlas atgriežas pēc atkārtotas pārbaudes.',
        ),
        ends: t.pauseEnds(),
      },
      acts: {
        confirm: {
          text: x('Pause Atlas', 'Приостановить Atlas', 'Apturēt Atlas'),
          says: x(
            'PactLatch stops issuing to Atlas now and tells the three services with an account. You see each confirmation next, and you resume Atlas yourself.',
            'PactLatch сразу перестаёт выдавать что-либо Atlas и сообщает трём сервисам с учётной записью. Дальше вы увидите каждое подтверждение, а возобновляете работу сами.',
            'PactLatch uzreiz pārstāj izdot Atlas jebko un paziņo trim pakalpojumiem ar kontu. Tālāk redzēsiet katru apstiprinājumu, un darbu atsākat pats.',
          ),
        },
        cancel: { text: x('Keep Atlas active', 'Оставить активным', 'Atstāt aktīvu'), says: t.nothingChanges, focus: true },
      },
      events: { 'not-sent': silence(locale) },
    }),
    'pause-not-sent': () => ({
      title: x('Is Atlas paused?', 'Приостановлен ли Atlas?', 'Vai Atlas ir apturēts?'),
      top: unsent(locale, w.pair, false),
      blocks: [
        {
          kind: 'facts',
          rows: either(
            locale,
            x('PactLatch issues Atlas nothing and tells the three services with an account', 'PactLatch ничего не выдаёт Atlas и сообщает трём сервисам с учётной записью', 'PactLatch neko neizdod Atlas un paziņo trim pakalpojumiem ar kontu'),
            x('Atlas works as before', 'Atlas работает как прежде', 'Atlas darbojas kā iepriekš'),
          ),
        },
      ],
      acts: {
        confirm: { text: sendAgain(locale), kind: 'primary' },
        withdraw: { text: x('Withdraw the pause', 'Отозвать паузу', 'Atsaukt apturēšanu'), kind: 'quiet' },
      },
    }),
    // A pause that had begun is not lifted by a withdrawal alone: the re-check stands before every return.
    'pause-withdrawn': () => ({
      title: x('The withdrawal is recorded', 'Отзыв паузы записан', 'Apturēšanas atsaukums ir ierakstīts'),
      lead: x(
        'Whether the pause had begun is not known. If it had, Atlas returns after the re-check.',
        'Неизвестно, успела ли пауза начаться. Если да, Atlas вернётся после повторной проверки.',
        'Nav zināms, vai apturēšana bija sākusies. Ja bija, Atlas atgriezīsies pēc atkārtotas pārbaudes.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Withdrawn', 'Отозвано', 'Atsaukts'), { text: clock(locale, '12:02', 30), note: PEOPLE.owner }],
            [x('A service that was told of the pause', 'Сервис, которому сообщили о паузе', 'Pakalpojums, kam paziņots par apturēšanu'), x('Is told that it is withdrawn', 'Получает сообщение об отзыве', 'Saņem ziņu, ka tā ir atsaukta')],
            [consents, t.kept],
          ],
        },
      ],
      acts: { check: { text: x('Check the state of Atlas', 'Проверить состояние Atlas', 'Pārbaudīt Atlas stāvokli'), kind: 'primary' } },
    }),
    checking: () => ({
      title: x('Reading the state of Atlas', 'Читаем состояние Atlas', 'Nolasām Atlas stāvokli'),
      crumb: agent.name,
      blocks: [
        { kind: 'busy', text: x('PactLatch reads whether the pause had begun.', 'PactLatch читает, успела ли пауза начаться.', 'PactLatch nolasa, vai apturēšana bija sākusies.'), rows: 1 },
        {
          kind: 'facts',
          rows: [
            [x('If it had', 'Если успела', 'Ja bija'), x('Atlas stays paused until you re-check it', 'Atlas на паузе, пока вы не проверите его снова', 'Atlas paliek apturēts, līdz to pārbaudāt no jauna')],
            [x('If it had not', 'Если нет', 'Ja nebija'), x('Atlas works as before', 'Atlas работает как прежде', 'Atlas darbojas kā iepriekš')],
          ],
        },
      ],
      events: { paused: x('The pause had begun', 'Пауза успела начаться', 'Apturēšana bija sākusies'), active: x('The pause had not begun', 'Пауза не началась', 'Apturēšana nebija sākusies') },
    }),
    suspended: () => ({
      title,
      lead: x(
        `PactLatch paused Atlas on ${t.at.stop} and issues it nothing. One of three services has confirmed the pause so far.`,
        `PactLatch приостановил Atlas ${t.at.stop} и ничего ему не выдаёт. Паузу пока подтвердил один сервис из трёх.`,
        `PactLatch apturēja Atlas ${t.at.stop} un neko tam neizdod. Apturēšanu pagaidām apstiprinājis viens no trim pakalpojumiem.`,
      ),
      marks: marks(
        { text: x('No new passport', 'Новых паспортов нет', 'Jaunu pasu nav'), tone: 'open' },
        { text: x('Pause confirmed at 1 of 3', 'Пауза подтверждена на 1 из 3', 'Apturēšana apstiprināta 1 no 3'), tone: 'open' },
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [stateRow, { text: x('Paused at PactLatch', 'Приостановлен в PactLatch', 'Apturēts PactLatch'), tone: 'open' }],
            [x('Paused', 'Приостановлен', 'Apturēts'), by],
            [x('The re-check', 'Повторная проверка', 'Atkārtotā pārbaude'), x('Confirms the owner and the key of each installation again', 'Заново подтверждает владельца и ключ каждой установки', 'No jauna apstiprina īpašnieku un katras instalācijas atslēgu')],
          ],
        },
        ...t.reach(
          [
            [passports, x('Not issued', 'Не выдаются', 'Netiek izdotas')],
            [x('New grants', 'Новые поручения', 'Jauni pilnvarojumi'), x('Not given', 'Не выдаются', 'Netiek doti')],
            [consents, x('Kept, not in force', 'Сохранены, не действуют', 'Saglabātas, nav spēkā')],
            [x(`Grant at ${airline.name}`, `Поручение в ${airline.name}`, `Pilnvarojums pakalpojumā ${airline.name}`), x('Kept, not used while Atlas is paused', 'Сохранено, не используется на время паузы', 'Saglabāts, apturēšanas laikā netiek lietots')],
            [t.cols.history, t.kept],
          ],
          x(`New actions of ${SITES.forum.link} are refused`, `Новые действия ${SITES.forum.link} не принимаются`, `Jaunas ${SITES.forum.link} darbības netiek pieņemtas`),
          t.inFlight(t.laptop),
        ),
      ],
      acts: {
        recheck: { text: x('Re-check and resume', 'Проверить и возобновить', 'Pārbaudīt un atsākt'), kind: 'primary' },
        revoke: { text: x('Revoke Atlas', 'Отозвать Atlas', 'Atsaukt Atlas'), kind: 'ink' },
      },
    }),
    'revoke-confirm': () => ({
      title,
      lead,
      marks: live,
      blocks: body(false),
      dialog: {
        title: x('Revoke Atlas for good?', 'Отозвать Atlas навсегда?', 'Atsaukt Atlas uz visiem laikiem?'),
        text: x(
          'This cannot be undone. A pause stops Atlas for a while.',
          'Это нельзя отменить. На время Atlas останавливает пауза.',
          'Šo darbību nevar atcelt. Uz laiku Atlas var apturēt.',
        ),
        ends: [
          [x('Scope', 'Что отзывается', 'Tvērums'), x('Agent, 2 installations, 4 connections, 5 grants', 'Агент, 2 установки, 4 подключения, 5 поручений', 'Aģents, 2 instalācijas, 4 savienojumi, 5 pilnvarojumi')],
          ...t.revokeEnds(['PactLatch', x('Revokes Atlas and both keys for good and issues nothing more', 'Отзывает Atlas и оба ключа навсегда и больше ничего не выдаёт', 'Atsauc Atlas un abas atslēgas uz visiem laikiem un vairs neko neizdod')]),
        ],
      },
      acts: {
        confirm: {
          text: x('Revoke Atlas', 'Отозвать Atlas', 'Atsaukt Atlas'),
          kind: 'ink',
          says: x(
            'PactLatch stops at once and tells the three services. Each confirms on its own, and you see every confirmation next.',
            'PactLatch останавливает всё сразу и сообщает трём сервисам. Каждый подтверждает это сам, и дальше вы увидите каждое подтверждение.',
            'PactLatch visu aptur uzreiz un paziņo trim pakalpojumiem. Katrs to apstiprina pats, un tālāk redzēsiet katru apstiprinājumu.',
          ),
        },
        cancel: { text: x('Keep Atlas', 'Оставить Atlas', 'Paturēt Atlas'), says: x('Atlas stays as it is.', 'Atlas остаётся как есть.', 'Atlas paliek, kā ir.'), focus: true },
      },
      events: { 'not-sent': silence(locale) },
    }),
    revoked: () => ({
      title,
      lead: x(
        `PactLatch revoked Atlas for good on ${t.at.stop} and issues it nothing. One of three services has confirmed the end of access so far.`,
        `PactLatch отозвал Atlas навсегда ${t.at.stop} и ничего ему не выдаёт. Прекращение доступа пока подтвердил один сервис из трёх.`,
        `PactLatch atsauca Atlas uz visiem laikiem ${t.at.stop} un neko tam neizdod. Piekļuves beigas pagaidām apstiprinājis viens no trim pakalpojumiem.`,
      ),
      marks: marks(
        { text: x('2 keys removed', '2 ключа исключены', '2 atslēgas izslēgtas'), tone: 'over' },
        { text: x('End confirmed at 1 of 3', 'Прекращение подтверждено на 1 из 3', 'Beigas apstiprinātas 1 no 3'), tone: 'open' },
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [stateRow, { text: x('Revoked for good at PactLatch', 'Отозван навсегда в PactLatch', 'Atsaukts uz visiem laikiem PactLatch'), tone: 'over' }],
            [x('Revoked', 'Отозван', 'Atsaukts'), by],
            [x('Can be enabled again', 'Можно ли включить снова', 'Vai var ieslēgt atkārtoti'), x('No. A new registration creates a different identity.', 'Нет. Новая регистрация создаёт другую идентичность.', 'Nē. Jauna reģistrācija izveido citu identitāti.')],
          ],
        },
        ...t.reach(
          [
            [x('Keys of Laptop and Server', 'Ключи ноутбука и сервера', 'Klēpjdatora un servera atslēgas'), x('Removed at the issuer', 'Исключены у эмитента', 'Izslēgtas pie emitenta')],
            [passports, x('Not issued', 'Не выдаются', 'Netiek izdotas')],
            [consents, x('Ended', 'Прекращены', 'Izbeigtas')],
            t.airEnded,
            [t.cols.history, x('Kept. After the retention period only a marker of the revocation remains.', 'Сохраняется. После срока хранения остаётся только отметка об отзыве.', 'Saglabājas. Pēc glabāšanas termiņa paliek tikai atzīme par atsaukšanu.')],
          ],
          x(`The access of ${SITES.forum.link} has ended`, `Доступ ${SITES.forum.link} прекращён`, `${SITES.forum.link} piekļuve ir beigusies`),
          t.inFlight(t.laptop),
        ),
      ],
      acts: {
        revocation: { text: x('Follow the confirmations', 'Следить за подтверждениями', 'Sekot apstiprinājumiem'), kind: 'primary' },
        history: { text: x('Open the history', 'Открыть историю', 'Atvērt vēsturi'), kind: 'quiet' },
      },
    }),
    draft: () => ({
      title,
      lead: x(
        'Atlas is a draft and waits for you to confirm ownership. Until then it cannot sign in to any service.',
        'Atlas — черновик и ждёт, пока вы подтвердите владение. До этого он не может войти ни в один сервис.',
        'Atlas ir melnraksts un gaida, līdz apstiprināsiet īpašumtiesības. Līdz tam tas nevar pierakstīties nevienā pakalpojumā.',
      ),
      marks: [
        [t.cols.ownership, { text: x('Not confirmed yet', 'Ещё не подтверждено', 'Vēl nav apstiprinātas'), tone: 'open' }],
        [t.cols.publisher, { text: x('Not checked yet', 'Ещё не проверен', 'Vēl nav pārbaudīts'), tone: 'open' }],
        [t.cols.version, { text: x('1.9, declared', '1.9, заявлена', '1.9, deklarēta'), tone: 'open' }],
        [t.cols.instances, { text: x('None yet', 'Пока нет', 'Vēl nav'), tone: 'open' }],
        [t.cols.connections, { text: x('Not possible yet', 'Пока невозможны', 'Vēl nav iespējami'), tone: 'open' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [stateRow, { text: x('Draft, waiting for ownership', 'Черновик, ждёт подтверждения владения', 'Melnraksts, gaida īpašumtiesības'), tone: 'open' }],
            [x('Saved steps', 'Сохранённые шаги', 'Saglabātie soļi'), x('Owner, details, privacy', 'Владелец, сведения, приватность', 'Īpašnieks, ziņas, privātums')],
            [x('Saved', 'Сохранено', 'Saglabāts'), `${d.registered}, 13:46 EET`],
            [x('Sign-in at services', 'Вход в сервисы', 'Pierakstīšanās pakalpojumos'), x('Does not exist yet', 'Пока не существует', 'Vēl nepastāv')],
          ],
        },
      ],
      acts: { continue: { text: x('Continue registration', 'Продолжить регистрацию', 'Turpināt reģistrāciju'), kind: 'primary' } },
    }),
  };
  return states[state]?.();
};

const pass: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const crumb = agent.name;
  const title = x('Passport', 'Паспорт', 'Pase');
  const sees = (id: SiteId) => x(`What ${SITES[id].name} sees`, `Что видит ${SITES[id].name}`, `Ko redz ${SITES[id].name}`);
  const on = (id: SiteId) => (id === 'forum' ? 'на' : 'в');
  const back = { text: x('Back to the owner view', 'К виду владельца', 'Atpakaļ uz īpašnieka skatu'), kind: 'quiet' as const };
  const field = x('Field', 'Поле', 'Lauks');
  const purpose = x('Purpose', 'Цель', 'Mērķis');
  const recipient = x('Recipient', 'Получатель', 'Saņēmējs');
  const source = x('Source', 'Источник', 'Avots');
  const given = x('Given', 'Передано', 'Nodots');
  const localName = x('Name for this service', 'Имя для этого сервиса', 'Vārds šim pakalpojumam');
  const contact = x('Contact address, optional', 'Контактный адрес, необязательно', 'Kontaktadrese, neobligāti');
  // Asked and given: the one list of what the forum asked for, the same on both pages about it. The words say which was given, with no strike.
  const asked: Block = {
    kind: 'rights',
    label: x(`What ${SITES.forum.name} asked for`, `Что запросил ${SITES.forum.name}`, `Ko prasīja ${SITES.forum.name}`),
    items: [
      { name: localName, said: given },
      { name: x('Confirmation of the owner', 'Подтверждение владельца', 'Īpašnieka apstiprinājums'), said: given },
      { name: x('Publisher and version', 'Издатель и версия', 'Izdevējs un versija'), said: given },
      { name: t.ownerName, said: x('Withheld by PactLatch', 'Не передано: правило PactLatch', 'Nav nodots: PactLatch noteikums') },
      { name: contact, said: x('Declined by you', 'Отклонено вами', 'Jūsu noraidīts') },
    ],
  };
  // The owner's side as records and buttons the inventory knows: every state has its ring, and a pause is told apart from a final stop.
  const owned = (links: boolean): AppSpec => ({
    title,
    crumb,
    lead: x(
      'Everything PactLatch holds about Atlas. Each service is shown its own part and nothing of the others.',
      'Всё, что PactLatch хранит об Atlas. Каждому сервису показана только его часть и ничего о других.',
      'Viss, ko PactLatch glabā par Atlas. Katram pakalpojumam tiek rādīta tikai tā daļa un nekas par citiem.',
    ),
    marks: [
      [t.cols.owner, { text: t.ownerOk, tone: 'held' }],
      [t.cols.publisher, { text: t.domainOk, tone: 'held' }],
      [t.cols.version, { text: t.unverified, tone: 'open' }],
      [t.cols.connections, { text: t.services4, tone: 'lit' }],
    ],
    blocks: [
      {
        kind: 'facts',
        rows: [
          [x('Name', 'Имя', 'Nosaukums'), agent.name],
          [t.cols.id, { text: agent.id, code: true, note: x('no service receives it', 'сервисы его не получают', 'pakalpojumi to nesaņem') }],
          [t.cols.owner, { text: PEOPLE.owner, note: x('no service receives the name', 'имя сервисы не получают', 'vārdu pakalpojumi nesaņem') }],
          [t.cols.instances, [{ text: x('Laptop, active', 'Ноутбук, активен', 'Klēpjdators, aktīvs'), tone: 'lit' }, { text: x('Server, paused', 'Сервер, приостановлен', 'Serveris, apturēts'), tone: 'open' }]],
          [x('Issuer', 'Эмитент', 'Emitents'), { text: ISSUER, code: true }],
          [x('Registered', 'Зарегистрирован', 'Reģistrēts'), d.registered],
        ],
      },
      { kind: 'head', text: t.cols.connections },
      {
        kind: 'table',
        caption: t.fiveGrants,
        head: [t.cols.service, t.cols.rights, t.cols.state, x('Last presented', 'Последнее предъявление', 'Pēdējā uzrādīšana'), ...(links ? [x('Change', 'Изменить', 'Mainīt')] : [])],
        rows: [
          ...SITE_IDS.map((id): { cells: (Cell | Cell[])[] } => ({
            cells: [
              [SITES[id].name, { text: SITES[id].link, code: true }],
              t.rightsOf(id),
              { text: t.connected, tone: 'lit' },
              { text: t.last[id], part: true },
              ...(links
                ? [
                    [
                      w.link(`pause-${id}`, x(`Pause at ${SITES[id].name}`, `Пауза ${on(id)} ${SITES[id].name}`, `Apturēt: ${SITES[id].name}`)),
                      w.link(`revoke-${id}`, x(`Revoke at ${SITES[id].name}`, `Отозвать ${on(id)} ${SITES[id].name}`, `Atsaukt: ${SITES[id].name}`)),
                    ] as Cell[],
                  ]
                : []),
            ],
          })),
          {
            cells: [
              [airline.name, { text: airline.link, code: true }],
              { text: t.airRight, note: t.airNote },
              { text: t.connected, tone: 'lit' },
              { text: t.last.air, part: true },
              ...(links ? [[w.link('revoke-air', x(`Revoke at ${airline.name}`, `Отозвать в ${airline.name}`, `Atsaukt: ${airline.name}`))] as Cell[]] : []),
            ],
          },
        ],
      },
      {
        kind: 'facts',
        rows: [
          [x('A pause', 'Пауза', 'Apturēšana'), x('Temporary, until you resume', 'Временная, пока вы не возобновите доступ', 'Īslaicīga, līdz atsākat')],
          [x('A revocation', 'Отзыв', 'Atsaukšana'), x('Final. You are asked again first.', 'Окончательный. Сначала вас спросят ещё раз.', 'Galīga. Vispirms jums pajautās vēlreiz.')],
        ],
      },
      { kind: 'head', text: x('What was asked beyond this', 'Что запрошено сверх этого', 'Kas prasīts papildus') },
      {
        kind: 'facts',
        rows: [
          [
            SITES.hotel.name,
            [
              { text: x('Asks for one more field', 'Просит ещё одно поле', 'Prasa vēl vienu lauku'), tone: 'alert' },
              ...(links ? [w.link('request', x('Look at the request', 'Посмотреть запрос', 'Apskatīt pieprasījumu')) as Cell] : []),
            ],
          ],
          [
            SITES.forum.name,
            [
              links ? (w.link('withheld', x('Name of the owner: withheld', 'Имя владельца: не передано', 'Īpašnieka vārds: nav nodots')) as Cell) : x('Name of the owner: withheld', 'Имя владельца: не передано', 'Īpašnieka vārds: nav nodots'),
              links ? (w.link('declined', x('Contact address: declined', 'Контактный адрес: отклонён', 'Kontaktadrese: noraidīta')) as Cell) : x('Contact address: declined', 'Контактный адрес: отклонён', 'Kontaktadrese: noraidīta'),
            ],
          ],
          [
            x('The public', 'Публика', 'Publika'),
            [x('Sees nothing: the profile is private', 'Не видит ничего: профиль закрыт', 'Neredz neko: profils ir privāts'), ...(links ? [w.link('private', x('Open the private profile', 'Открыть закрытый профиль', 'Atvērt privāto profilu')) as Cell] : [])],
          ],
        ],
      },
    ],
  });
  // One connection paused: what PactLatch stopped, what that one service confirmed so far, and what was already sent to it.
  const paused = (id: SiteId): AppSpec => {
    const s = SITES[id];
    const confirmed: Record<SiteId, Cell | Cell[]> = {
      forum: [{ text: x('Verified', 'Проверено', 'Pārbaudīts'), tone: 'held' }, { text: t.at.check, note: x(`new actions of ${s.link} are refused`, `новые действия ${s.link} не принимаются`, `jaunas ${s.link} darbības netiek pieņemtas`) }],
      hotel: [{ text: x('Notice stored, not verified', 'Уведомление сохранено, не проверено', 'Paziņojums saglabāts, nav pārbaudīts'), tone: 'open' }, { text: t.at.stop, note: x('it may still accept new actions until it confirms', 'до подтверждения он ещё может принимать новые действия', 'līdz apstiprinājumam tas vēl var pieņemt jaunas darbības') }],
      shop: [{ text: x('Offline, no answer', 'Не в сети, ответа нет', 'Bezsaistē, atbildes nav'), tone: 'open' }, x('It may still accept new actions. The notice is sent again when the shop returns.', 'Он ещё может принимать новые действия. Уведомление будет отправлено снова, когда магазин вернётся.', 'Tas vēl var pieņemt jaunas darbības. Paziņojums tiks sūtīts vēlreiz, kad veikals atgriezīsies.')],
    };
    const none: Rows = [
      [x('Requests in flight', 'Запросы в пути', 'Pieprasījumi ceļā'), x('None found', 'Не найдены', 'Nav atrasti')],
      [t.cancellation, t.notRecalled],
    ];
    return {
      title: x(`Atlas is paused at ${s.name}`, `Atlas на паузе ${on(id)} ${s.name}`, `Atlas ir apturēts: ${s.name}`),
      crumb,
      lead: x(
        `PactLatch presents Atlas to ${s.name} no longer, since ${t.at.stop}. What ${s.name} itself has confirmed is a separate fact.`,
        `PactLatch больше не предъявляет Atlas сервису ${s.name}: с ${t.at.stop}. Что подтвердил сам ${s.name} — отдельный факт.`,
        `PactLatch vairs neuzrāda Atlas pakalpojumam ${s.name}: kopš ${t.at.stop}. Tas, ko apstiprinājis pats ${s.name}, ir atsevišķs fakts.`,
      ),
      blocks: [
        { kind: 'head', text: x('What PactLatch stopped', 'Что остановил PactLatch', 'Ko pārtrauca PactLatch') },
        {
          kind: 'facts',
          rows: [
            [x(`Passports for ${s.name}`, `Паспорта для ${s.name}`, `Pases pakalpojumam ${s.name}`), { text: x('Not issued', 'Не выдаются', 'Netiek izdotas'), tone: 'open' }],
            id === 'forum'
              ? [x('Your 2 grants', 'Ваши 2 поручения', 'Jūsu 2 pilnvarojumi'), x(`At the forum and at ${HOSTS.WOO.site}. Kept, not in force until you resume.`, `На форуме и в ${HOSTS.WOO.site}. Сохранены, не действуют, пока вы не возобновите доступ.`, `Forumā un ${HOSTS.WOO.site}. Saglabāti, nav spēkā, līdz atsāksiet piekļuvi.`)]
              : [x('Your grant', 'Ваше поручение', 'Jūsu pilnvarojums'), x('Kept, not in force until you resume', 'Сохранено, не действует, пока вы не возобновите доступ', 'Saglabāts, nav spēkā, līdz atsāksiet piekļuvi')],
            [x('The other three connections', 'Три других подключения', 'Pārējie trīs savienojumi'), x('Not touched', 'Не затронуты', 'Nav skarti')],
          ],
        },
        { kind: 'head', text: x(`What ${s.name} says`, `Что сообщает ${s.name}`, `Ko saka ${s.name}`) },
        { kind: 'facts', rows: [[s.name, confirmed[id]]] },
        { kind: 'head', text: x('Already sent', 'Уже отправлено', 'Jau nosūtīts') },
        { kind: 'facts', rows: id === 'hotel' ? t.inFlight(t.laptop) : none },
      ],
      acts: {
        resume: { text: x(`Resume at ${s.name}`, `Возобновить: ${s.name}`, `Atsākt: ${s.name}`), kind: 'primary' },
        revoke: { text: x(`Revoke at ${s.name}`, `Отозвать ${on(id)} ${s.name}`, `Atsaukt: ${s.name}`), kind: 'quiet' },
        back: { text: x('Back to the passport', 'К паспорту', 'Atpakaļ pie pases'), kind: 'plain' },
      },
    };
  };
  // One name for the act on both pages: every access ends, the identity stays.
  const revokeAll = x('Revoke all access', 'Отозвать весь доступ', 'Atsaukt visu piekļuvi');
  // What the forum and the hotel also receive and the drawn passport does not show.
  const alsoSent = (id: SiteId): Block => ({
    kind: 'facts',
    rows: [...disclosed(locale, SITES[id]).filter((_, at) => at === 0 || at === 2), ...(id === 'forum' ? ([[x('Allowed at its shop', 'Разрешено в его магазине', 'Atļauts tā veikalā'), t.rightsOf('forum')[1]]] as Rows) : [])],
  });
  // The passport after the owner moved Atlas to another issuer. shopEnded: the shop declined the new issuer.
  const movedTo = (shopEnded: boolean): AppSpec => ({
    title: x('Passport from the new issuer', 'Паспорт от нового эмитента', 'Pase no jaunā emitenta'),
    crumb,
    path: { crumb: shopEnded ? 'D10-AGENT/moved-declined' : 'D10-AGENT/moved' },
    lead: shopEnded
      ? x(
          'Two services accepted the new issuer, and you gave the rights there again. The shop declined it, and its connection ended.',
          'Два сервиса приняли нового эмитента, и вы выдали права там снова. Магазин отказал, и его подключение завершено.',
          'Divi pakalpojumi pieņēma jauno emitentu, un jūs tur piešķīrāt tiesības vēlreiz. Veikals noraidīja, un tā savienojums ir beidzies.',
        )
      : x(
          'All three services with an account accepted the new issuer. No right was copied: you gave it again at each of them.',
          'Все три сервиса с учётной записью приняли нового эмитента. Права не копировались: в каждом вы выдали их снова.',
          'Visi trīs pakalpojumi ar kontu pieņēma jauno emitentu. Tiesības netika kopētas: katrā jūs tās piešķīrāt vēlreiz.',
        ),
    blocks: [
      {
        kind: 'facts',
        rows: [
          [x('Issuer', 'Эмитент', 'Emitents'), { text: ORG_IDP, code: true, note: x('vouches for agents of Fernhill Labs and of its members', 'ручается за агентов Fernhill Labs и её участников', 'galvo par Fernhill Labs un tās dalībnieku aģentiem') }],
          [x('Earlier issuer', 'Прежний эмитент', 'Iepriekšējais emitents'), { text: ISSUER, code: true }],
          [t.cols.owner, { text: PEOPLE.owner, note: x('the same owner', 'тот же владелец', 'tas pats īpašnieks') }],
        ],
      },
      { kind: 'head', text: t.cols.connections },
      ...afterMove(locale, shopEnded, true),
    ],
    acts: {
      connections: { text: x('Open connections', 'Открыть подключения', 'Atvērt savienojumus'), kind: 'primary' },
      agent: { text: x('Open Atlas', 'Открыть Atlas', 'Atvērt Atlas'), kind: 'quiet' },
      history: { text: x('Open the history', 'Открыть историю', 'Atvērt vēsturi'), kind: 'quiet' },
    },
  });
  const states: Record<string, () => AppSpec> = {
    moved: () => movedTo(false),
    'moved-declined': () => movedTo(true),
    'owner-view': () => ({
      ...owned(true),
      acts: {
        'what-the-site-sees': { text: sees('forum'), kind: 'quiet' },
        'stop-all': { text: revokeAll, kind: 'ink' },
        export: { text: x('Export the data of Atlas', 'Выгрузить данные Atlas', 'Eksportēt Atlas datus'), kind: 'quiet' },
        move: { text: x('Move to another issuer', 'Перенести к другому эмитенту', 'Pārcelt pie cita emitenta'), kind: 'quiet' },
      },
    }),
    // Offline nothing is sent, so nothing that changes access is offered: the rows stay, their controls do not.
    offline: () => ({
      ...owned(false),
      top: [
        {
          kind: 'notice',
          title: standard(locale).offline.title,
          text: x('Pausing and revoking are unavailable: PactLatch would not receive them. What you see was loaded earlier.', 'Пауза и отзыв недоступны: PactLatch их не получит. Показано то, что загружено раньше.', 'Apturēšana un atsaukšana nav pieejama: PactLatch tās nesaņemtu. Redzamais ir ielādēts iepriekš.'),
          action: { text: standard(locale).acts.retry, href: w.state('owner-view'), kind: 'quiet' },
          button: true,
        },
      ],
    }),
    'forum-paused': () => paused('forum'),
    'hotel-paused': () => paused('hotel'),
    'shop-paused': () => paused('shop'),
    'stop-all-confirm': () => ({
      ...owned(false),
      dialog: {
        title: x('Revoke all access of Atlas?', 'Отозвать весь доступ Atlas?', 'Atsaukt visu Atlas piekļuvi?'),
        text: x(
          'This ends all four connections and cannot be undone: connecting again is a new consent each time. To stop one service for a while, pause that connection instead.',
          'Это прекращает все четыре подключения, и отменить это нельзя: новое подключение каждый раз требует нового согласия. Чтобы остановить один сервис на время, приостановите это подключение.',
          'Tas izbeidz visus četrus savienojumus, un to nevar atcelt: jauns savienojums katru reizi ir jauna piekrišana. Lai uz laiku apturētu vienu pakalpojumu, apturiet šo savienojumu.',
        ),
        ends: [
          ...t.revokeEnds(['PactLatch', x(`Ends your five grants now, orders at ${HOSTS.WOO.site} included, and presents Atlas to no service`, `Сразу прекращает пять ваших поручений, включая заказы в ${HOSTS.WOO.site}, и не предъявляет Atlas ни одному сервису`, `Uzreiz izbeidz piecus jūsu pilnvarojumus, arī pasūtījumus ${HOSTS.WOO.site}, un neuzrāda Atlas nevienam pakalpojumam`)]),
          [agent.name, x('Stays registered, with both installations. A new connection needs a new consent.', 'Остаётся зарегистрированным, с обеими установками. Новое подключение требует нового согласия.', 'Paliek reģistrēts ar abām instalācijām. Jaunam savienojumam vajag jaunu piekrišanu.')],
        ],
      },
      acts: {
        confirm: {
          text: revokeAll,
          kind: 'ink',
          says: x(
            'PactLatch stops at once and tells the three services with an account. Each confirms on its own, and you see every confirmation next.',
            'PactLatch останавливает всё сразу и сообщает трём сервисам с учётной записью. Каждый подтверждает это сам, и дальше вы увидите каждое подтверждение.',
            'PactLatch visu aptur uzreiz un paziņo trim pakalpojumiem ar kontu. Katrs to apstiprina pats, un tālāk redzēsiet katru apstiprinājumu.',
          ),
        },
        cancel: { text: x('Keep the access', 'Оставить доступ', 'Paturēt piekļuvi'), says: t.nothingChanges, focus: true },
      },
      events: { 'not-sent': silence(locale) },
    }),
    'recipient-forum': () => ({
      title: sees('forum'),
      crumb,
      bare: true,
      blocks: [{ kind: 'passport', view: 'forum' }, alsoSent('forum')],
      acts: { switch: { text: sees('hotel'), kind: 'quiet' }, back },
    }),
    'recipient-hotel': () => ({
      title: sees('hotel'),
      crumb,
      bare: true,
      blocks: [{ kind: 'passport', view: 'hotel' }, alsoSent('hotel')],
      acts: { back },
    }),
    withheld: () => ({
      title: x('Withheld from Quay Forum', 'Скрыто от Quay Forum', 'Quay Forum netiek atklāts'),
      crumb,
      lead: x(
        'Quay Forum asked for the name of the owner and did not get it. The forum is told that an owner is confirmed, and nothing more about that person.',
        'Quay Forum запросил имя владельца и не получил его. Форуму сообщено, что владелец подтверждён, и больше ничего об этом человеке.',
        'Quay Forum prasīja īpašnieka vārdu un to nesaņēma. Forumam ir paziņots, ka īpašnieks ir apstiprināts, un nekas vairāk par šo cilvēku.',
      ),
      blocks: [
        asked,
        {
          kind: 'facts',
          rows: [
            [
              x('Reason', 'Причина', 'Iemesls'),
              x(
                'A name would tie Atlas to one person on every service. The forum needs to know that somebody answers for it, not who.',
                'Имя связало бы Atlas с одним человеком во всех сервисах. Форуму нужно знать, что за агента кто-то отвечает, а не кто именно.',
                'Vārds sasaistītu Atlas ar vienu cilvēku visos pakalpojumos. Forumam jāzina, ka par aģentu kāds atbild, nevis kurš tieši.',
              ),
            ],
            [x('Rule', 'Правило', 'Noteikums'), x('No service receives the name of the owner. This is not a setting.', 'Имя владельца не получает ни один сервис. Это не настройка.', 'Īpašnieka vārdu nesaņem neviens pakalpojums. Tas nav iestatījums.')],
          ],
        },
      ],
      acts: { back },
    }),
    'optional-declined': () => ({
      title: x('An optional field you declined', 'Необязательное поле отклонено', 'Noraidīts neobligāts lauks'),
      crumb,
      lead: x(
        'Quay Forum asked for a contact address and marked it optional. You declined, and the connection works without it.',
        'Quay Forum запросил контактный адрес как необязательное поле. Вы отказались, и подключение работает без него.',
        'Quay Forum prasīja kontaktadresi kā neobligātu lauku. Jūs atteicāties, un savienojums darbojas bez tās.',
      ),
      blocks: [
        asked,
        {
          kind: 'facts',
          rows: [
            [field, x('Contact address for this agent', 'Контактный адрес по этому агенту', 'Kontaktadrese par šo aģentu')],
            [purpose, x('To write to the responsible person when a post is disputed', 'Писать ответственному, когда публикацию оспаривают', 'Rakstīt atbildīgajam, ja ieraksts tiek apstrīdēts')],
            [recipient, SITES.forum.name],
            [source, x('The contact you gave at registration', 'Контакт, указанный вами при регистрации', 'Reģistrācijā norādītais kontakts')],
            [x('Would be kept', 'Хранилось бы', 'Tiktu glabāts'), t.whileConnected],
            [x('Your decision', 'Ваше решение', 'Jūsu lēmums'), { text: x('Declined', 'Отклонено', 'Noraidīts'), tone: 'over', note: d.registered }],
            [x('Connection', 'Подключение', 'Savienojums'), { text: x('Active without this field', 'Активно без этого поля', 'Aktīvs bez šī lauka'), tone: 'lit' }],
          ],
        },
      ],
      acts: { back },
    }),
    'extension-requested': () => ({
      title: x('Hotel Linden asks for more', 'Hotel Linden просит ещё поле', 'Hotel Linden prasa vēl lauku'),
      crumb,
      lead: x(
        'Hotel Linden asks for one more field. Nothing new is disclosed until you decide, and the connection keeps working as it is.',
        'Hotel Linden просит ещё одно поле. Пока вы не решили, ничего нового не раскрывается, а подключение работает как прежде.',
        'Hotel Linden prasa vēl vienu lauku. Kamēr neesat izlēmis, nekas jauns netiek atklāts, un savienojums darbojas kā līdz šim.',
      ),
      // The decision stands under the head, before the reference rows.
      actsAt: 'head',
      blocks: [
        {
          kind: 'facts',
          rows: [
            [field, x('What Atlas does', 'Что делает Atlas', 'Ko dara Atlas')],
            [purpose, x('To show staff why an agent reserves a room', 'Показать сотрудникам, зачем агент бронирует номер', 'Parādīt darbiniekiem, kāpēc aģents rezervē numuru')],
            [recipient, SITES.hotel.name],
            [source, x('Your description from registration', 'Ваше описание из регистрации', 'Jūsu apraksts no reģistrācijas')],
            [x('Would be kept', 'Хранилось бы', 'Tiktu glabāts'), t.whileConnected],
            [x('Request', 'Запрос', 'Pieprasījums'), { text: x('Waits for your decision', 'Ждёт вашего решения', 'Gaida jūsu lēmumu'), tone: 'alert', note: d.now }],
            [x('Disclosed so far', 'Раскрыто на сейчас', 'Līdz šim atklāts'), { text: x('Nothing of this field', 'Из этого поля ничего', 'No šī lauka nekas'), withheld: true }],
            withheld(locale, SITES.hotel.name),
          ],
        },
      ],
      acts: { decide: { text: x('Review the request', 'Рассмотреть запрос', 'Izskatīt pieprasījumu'), kind: 'primary' }, back: { ...back, kind: 'plain' } },
    }),
    private: () => ({
      title: x('Private profile', 'Закрытый профиль', 'Privāts profils'),
      crumb,
      lead: x(
        'Atlas has no public card. It still works with each service you connect, and only with that service.',
        'У Atlas нет публичной карточки. Он всё равно работает с каждым подключённым сервисом, и только с ним.',
        'Atlas nav publiskas kartītes. Tas tāpat darbojas ar katru pievienoto pakalpojumu, un tikai ar to.',
      ),
      blocks: [
        {
          kind: 'pairs',
          sides: [
            {
              title: x('The public sees', 'Публично видно', 'Publiski redzams'),
              rows: [
                [x('Public card', 'Публичная карточка', 'Publiskā kartīte'), { text: x('None', 'Нет', 'Nav'), withheld: true }],
                [x('Public search', 'Публичный поиск', 'Publiskā meklēšana'), { text: x('Atlas is not listed', 'Atlas не показывается', 'Atlas netiek rādīts'), withheld: true }],
              ],
            },
            {
              title: x(`${SITES.forum.name} receives`, `${SITES.forum.name} получает`, `${SITES.forum.name} saņem`),
              rows: [...disclosed(locale, SITES.forum), [t.cols.rights, t.rightsOf('forum')]],
            },
          ],
        },
        t.linked(x('4 connections, none of them public', '4 подключения, ни одно не публично', '4 savienojumi, neviens nav publisks')),
        { kind: 'facts', rows: [withheld(locale, x('A service', 'Сервис', 'Pakalpojums'))] },
      ],
      acts: { card: { text: x('Open the public card', 'Открыть карточку', 'Atvērt kartīti'), kind: 'quiet' }, back: { ...back, kind: 'plain' } },
    }),
  };
  return states[state]?.();
};

const instances: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const crumb = agent.name;
  const title = t.cols.instances;
  const stop = x('30 Dec 2026, 14:10 EET', '30 декабря 2026, 14:10 EET', '2026. gada 30. decembrī, 14:10 EET');
  const active: Cell = { text: t.active, tone: 'lit' };
  const paused: Cell = { text: t.paused, tone: 'open' };
  const gone: Cell = { text: x('Revoked at PactLatch', 'Отозван в PactLatch', 'Atsaukts PactLatch'), tone: 'over' };
  const by: Cell = { text: t.at.stop, note: PEOPLE.owner };
  const consents = x('Rights and consents', 'Права и согласия', 'Tiesības un piekrišanas');
  const passports = x('New passports', 'Новые паспорта', 'Jaunas pases');
  const services = x('The 3 services with an account', '3 сервиса с учётной записью', '3 pakalpojumi ar kontu');
  const removed = x('Removed at the issuer', 'Исключён у эмитента', 'Izslēgta pie emitenta');
  const backToList = { text: x('Back to installations', 'К установкам', 'Atpakaļ pie instalācijām'), kind: 'quiet' as const };
  // full: the list itself, which also says when each instance last signed in.
  const may = {
    laptop: x('may act at all 4 services', 'может действовать во всех 4 сервисах', 'drīkst darboties visos 4 pakalpojumos'),
    server: x('may only read at the 3 services with an account', 'может только читать в 3 сервисах с учётной записью', 'drīkst tikai lasīt 3 pakalpojumos ar kontu'),
  };
  // A stopped key may do nothing: its row says what it had.
  const had = (what: string) => x(`had: ${what}`, `было: ${what}`, `bija: ${what}`);
  // The proof of a paused key has an end of its own: it stands where Server is restored.
  const proofUntil: Cell = { text: t.paused, tone: 'open', note: x('key proof valid until 3 Jan 2027', 'ключ подтверждён до 3 января 2027', 'atslēga pierādīta līdz 2027. gada 3. janvārim') };
  const table = (laptop: Cell, server: Cell, { full = false, stopped = [] as string[] } = {}): Block => ({
    kind: 'table',
    caption: x('2 installations', '2 установки', '2 instalācijas'),
    head: [t.cols.instance, t.cols.state, t.cols.key, ...(full ? [x('Last sign-in', 'Последний вход', 'Pēdējā pierakstīšanās')] : [])],
    rows: [
      { cells: [{ text: t.laptop, note: stopped.includes('laptop') ? had(may.laptop) : may.laptop }, laptop, { text: KEY.laptop, code: true }, ...(full ? [{ text: t.last.hotel, part: true }] : [])] },
      { cells: [{ text: t.server, note: stopped.includes('server') ? had(may.server) : may.server }, server, { text: KEY.server, code: true }, ...(full ? [{ text: d.yesterday, part: true }] : [])] },
    ],
  });
  const listed = {
    title,
    crumb,
    lead: x(
      'Atlas runs on two installations. Each has its own key, state and rights, and neither inherits anything from the other.',
      'Atlas работает на двух установках. У каждой свой ключ, своё состояние и свои права, и ни одна ничего не наследует от другой.',
      'Atlas darbojas divās instalācijās. Katrai ir sava atslēga, stāvoklis un tiesības, un neviena neko nemanto no otras.',
    ),
    blocks: [table(active, paused)],
  };
  const keys = (old: Cell, last: string, until: string, since: string): Block => ({
    kind: 'table',
    caption: x('Keys of Laptop', 'Ключи ноутбука', 'Klēpjdatora atslēgas'),
    head: [t.cols.key, x('Fingerprint', 'Отпечаток', 'Nospiedums'), t.cols.state, last],
    rows: [
      { cells: [x('Old key', 'Старый ключ', 'Vecā atslēga'), { text: KEY.laptop, code: true }, old, until] },
      { cells: [x('New key', 'Новый ключ', 'Jaunā atslēga'), { text: KEY.next, code: true }, { text: x('Accepted', 'Принимается', 'Tiek pieņemta'), tone: 'lit' }, since] },
    ],
  });
  const noneInFlight = (why: string): [string, Cell | Cell[]][] => [
    [x('Requests in flight', 'Запросы в пути', 'Pieprasījumi ceļā'), why],
    [t.cancellation, t.notRecalled],
  ];
  // The old key ends at the end of the overlap, or earlier when the owner stops it.
  const rotated = (since: string, checked: string): AppSpec => ({
    title: x('The key of Laptop was rotated', 'Ключ ноутбука сменён', 'Klēpjdatora atslēga nomainīta'),
    crumb,
    lead: x(
      `Since ${since} PactLatch accepts only the new key of Laptop. One of three services has confirmed that sessions under the old key ended.`,
      `С ${since} PactLatch принимает только новый ключ ноутбука. Завершение сеансов со старым ключом пока подтвердил один сервис из трёх.`,
      `Kopš ${since} PactLatch pieņem tikai klēpjdatora jauno atslēgu. To, ka sesijas ar veco atslēgu ir beigušās, pagaidām apstiprinājis viens no trim pakalpojumiem.`,
    ),
    blocks: [
      keys({ text: x('Not accepted by PactLatch', 'PactLatch не принимает', 'PactLatch nepieņem'), tone: 'over' }, x('Since', 'С какого момента', 'Kopš kura brīža'), since, d.now),
      ...t.reach(
        [
          [x('Old key', 'Старый ключ', 'Vecā atslēga'), removed],
          [passports, x('Signed for the new key only', 'Выдаются только для нового ключа', 'Tiek izdotas tikai jaunajai atslēgai')],
          [x('Rights and connections', 'Права и подключения', 'Tiesības un savienojumi'), x('Unchanged', 'Без изменений', 'Bez izmaiņām')],
        ],
        x('Sessions under the old key have ended', 'Сеансы со старым ключом завершены', 'Sesijas ar veco atslēgu ir beigušās'),
        noneInFlight(x('Those a service received under the old key stay as they are. Their outcome is established with that service.', 'Те, что сервис получил со старым ключом, остаются как есть. Их исход выясняется у этого сервиса.', 'Tie, ko pakalpojums saņēma ar veco atslēgu, paliek, kā ir. To iznākums tiek noskaidrots pie šī pakalpojuma.')),
        since,
        checked,
      ),
    ],
    acts: { back: backToList },
  });
  // An end that got no answer. what: the act, by name; open: what may still work until it is recorded.
  const silent = (what: string, open: string, act: string): AppSpec => ({
    title: x('Was the end recorded?', 'Записано ли прекращение?', 'Vai izbeigšana ir ierakstīta?'),
    crumb,
    top: [
      {
        kind: 'notice',
        alert: true,
        title: noAnswer(locale).title,
        text: x(
          `It is not known whether PactLatch received this. ${open} Send it again: the same end is never recorded twice.`,
          `Неизвестно, получил ли это PactLatch. ${open} Отправьте ещё раз: одно и то же прекращение дважды не записывается.`,
          `Nav zināms, vai PactLatch to saņēma. ${open} Nosūtiet vēlreiz: viena un tā pati izbeigšana divreiz netiek ierakstīta.`,
        ),
      },
    ],
    blocks: [{ kind: 'facts', rows: [[x('To be ended', 'Прекратить', 'Izbeigt'), what], [standard(locale).error.trace, { text: trace(w.pair), code: true }]] }],
    acts: {
      [act]: { text: sendAgain(locale), kind: 'ink' },
      list: { text: x('Check the installations', 'Проверить установки', 'Pārbaudīt instalācijas'), kind: 'quiet' },
    },
  });
  const overlap: AppSpec = {
    title: x('Both keys are accepted', 'Принимаются оба ключа', 'Tiek pieņemtas abas atslēgas'),
    crumb,
    lead: x(
      'Laptop proved its new key. The old key is accepted until 30 Dec 2026, 14:10 EET, and after that only the new one.',
      'Ноутбук подтвердил новый ключ. Старый принимается до 30 декабря 2026, 14:10 EET, после этого только новый.',
      'Klēpjdators pierādīja jauno atslēgu. Vecā tiek pieņemta līdz 2026. gada 30. decembrim, 14:10 EET, pēc tam tikai jaunā.',
    ),
    blocks: [keys({ text: x('Accepted', 'Принимается', 'Tiek pieņemta'), tone: 'lit' }, x('Accepted until', 'Принимается до', 'Pieņem līdz'), stop, x('No end date', 'Без срока', 'Bez termiņa'))],
  };
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      ...listed,
      blocks: [table(active, proofUntil, { full: true })],
      acts: {
        rotate: { text: x('Rotate the key of Laptop', 'Сменить ключ ноутбука', 'Mainīt klēpjdatora atslēgu'), kind: 'quiet' },
        suspend: { text: x('Pause Laptop', 'Приостановить ноутбук', 'Apturēt klēpjdatoru'), kind: 'quiet' },
        revoke: { text: x('Revoke Laptop', 'Отозвать ноутбук', 'Atsaukt klēpjdatoru'), kind: 'ink' },
        'restore-server': { text: x('Restore Server', 'Восстановить сервер', 'Atjaunot serveri'), kind: 'quiet' },
        'revoke-server': { text: x('Revoke Server', 'Отозвать сервер', 'Atsaukt serveri'), kind: 'ink' },
        lost: { text: x('An installation is lost', 'Установка потеряна', 'Instalācija ir zaudēta'), kind: 'plain' },
        'keys-lost': { text: x('Every key is lost', 'Потеряны все ключи', 'Zaudētas visas atslēgas'), kind: 'plain' },
        back: { text: t.backAtlas, kind: 'plain' },
      },
    }),
    // Restoring asks nothing more: the key is the same, and the check of the owner and of the key comes first.
    'server-restored': () => ({
      title: x('Server is active again', 'Сервер снова активен', 'Serveris atkal ir aktīvs'),
      crumb,
      lead: x(
        'Server proved the same key, and PactLatch issues it passports again. It may do what it could before the pause and nothing more.',
        'Сервер подтвердил тот же ключ, и PactLatch снова выдаёт ему паспорта. Он может то же, что до паузы, и ничего сверх этого.',
        'Serveris pierādīja to pašu atslēgu, un PactLatch tam atkal izdod pases. Tas drīkst to pašu, ko pirms apturēšanas, un neko vairāk.',
      ),
      blocks: [table(active, active), { kind: 'facts', rows: [[x('Restored', 'Восстановлен', 'Atjaunots'), { text: d.now, note: PEOPLE.owner }]] }],
      acts: { suspend: { text: x('Pause Server again', 'Снова приостановить сервер', 'Atkal apturēt serveri'), kind: 'quiet' } },
    }),
    'server-revoke-confirm': () => ({
      ...listed,
      dialog: {
        title: x('Revoke Server for good?', 'Отозвать сервер навсегда?', 'Atsaukt serveri uz visiem laikiem?'),
        text: x('This cannot be undone. Server is paused already, so nothing it does stops now.', 'Это нельзя отменить. Сервер уже на паузе, поэтому никакая его работа сейчас не прервётся.', 'Šo darbību nevar atcelt. Serveris jau ir apturēts, tāpēc nekāds tā darbs tagad netiek pārtraukts.'),
        ends: [
          [t.server, x('Its key is removed at the issuer for good', 'Его ключ навсегда исключается у эмитента', 'Tā atslēga uz visiem laikiem tiek izslēgta pie emitenta')],
          [services, x('Are told to end the sessions of Server. Each confirms on its own.', 'Получают указание завершить сеансы сервера. Каждый подтверждает это сам.', 'Saņem norādi izbeigt servera sesijas. Katrs to apstiprina pats.')],
          [t.laptop, x('Not touched. It stays active.', 'Не затрагивается. Он остаётся активным.', 'Netiek skarts. Tas paliek aktīvs.')],
          [t.cols.history, t.kept],
        ],
      },
      acts: {
        confirm: {
          text: x('Revoke Server', 'Отозвать сервер', 'Atsaukt serveri'),
          kind: 'ink',
          says: x('PactLatch removes the key at once and tells the services. You see each confirmation next.', 'PactLatch сразу исключает ключ и сообщает сервисам. Дальше вы увидите каждое подтверждение.', 'PactLatch uzreiz izslēdz atslēgu un paziņo pakalpojumiem. Tālāk redzēsiet katru apstiprinājumu.'),
        },
        cancel: { text: x('Keep Server', 'Оставить сервер', 'Paturēt serveri'), says: t.nothingChanges, focus: true },
      },
      events: { 'not-sent': silence(locale) },
    }),
    'server-revoked': () => ({
      title: x('Server is revoked', 'Сервер отозван', 'Serveris ir atsaukts'),
      crumb,
      lead: x(
        `PactLatch removed the key of Server on ${t.at.stop}. Laptop works as before. One of three services has confirmed so far.`,
        `PactLatch исключил ключ сервера ${t.at.stop}. Ноутбук работает как прежде. Пока подтвердил один сервис из трёх.`,
        `PactLatch izslēdza servera atslēgu ${t.at.stop}. Klēpjdators darbojas kā iepriekš. Pagaidām apstiprinājis viens no trim pakalpojumiem.`,
      ),
      blocks: [
        table(active, gone, { stopped: ['server'] }),
        ...t.reach(
          [
            [x('Revoked', 'Отозван', 'Atsaukts'), by],
            [x('Key of Server', 'Ключ сервера', 'Servera atslēga'), removed],
            [t.laptop, x('Not touched', 'Не затронут', 'Nav skarts')],
          ],
          x('Sessions of Server have ended', 'Сеансы сервера завершены', 'Servera sesijas ir beigušās'),
          noneInFlight(x('None found. Server was paused before.', 'Не найдены. Сервер был приостановлен раньше.', 'Nav atrasti. Serveris bija apturēts jau iepriekš.')),
        ),
      ],
      acts: { recover: { text: x('Get Server a new key', 'Получить новый ключ', 'Iegūt jaunu atslēgu'), kind: 'quiet' }, history: { text: x('Open the history', 'Открыть историю', 'Atvērt vēsturi'), kind: 'quiet' } },
    }),
    rotate: () => ({
      title: x('Rotate the key of Laptop', 'Смена ключа ноутбука', 'Klēpjdatora atslēgas maiņa'),
      crumb,
      lead: x(
        'Laptop makes a new key and proves it. For 24 hours both keys are accepted, then the old one stops.',
        'Ноутбук создаёт новый ключ и подтверждает его. 24 часа принимаются оба ключа, затем старый перестаёт действовать.',
        'Klēpjdators izveido jaunu atslēgu un to pierāda. 24 stundas tiek pieņemtas abas atslēgas, pēc tam vecā vairs nedarbojas.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Current key', 'Текущий ключ', 'Pašreizējā atslēga'), { text: KEY.laptop, code: true }],
            [x('New key', 'Новый ключ', 'Jaunā atslēga'), x('Made on Laptop after you confirm', 'Создаётся на ноутбуке после вашего подтверждения', 'Tiek izveidota klēpjdatorā pēc jūsu apstiprinājuma')],
            [x('Overlap', 'Перекрытие', 'Pārklāšanās'), x('24 hours, both keys accepted', '24 часа, принимаются оба ключа', '24 stundas, tiek pieņemtas abas atslēgas')],
            [x('Old key stops', 'Старый ключ перестаёт действовать', 'Vecā atslēga beidz darboties'), stop],
            [x('Private key', 'Закрытый ключ', 'Privātā atslēga'), x('Never shown here and never leaves the device', 'Здесь не показывается и не покидает устройство', 'Šeit netiek rādīta un neatstāj ierīci')],
            [x('Rights and connections', 'Права и подключения', 'Tiesības un savienojumi'), x('Unchanged', 'Без изменений', 'Bez izmaiņām')],
            [t.server, x('Not touched', 'Не затрагивается', 'Netiek skarts')],
          ],
        },
      ],
      acts: { confirm: { text: x('Start the rotation', 'Начать смену ключа', 'Sākt atslēgas maiņu'), kind: 'primary' }, cancel: { text: x('Keep the current key', 'Оставить текущий ключ', 'Paturēt pašreizējo atslēgu'), kind: 'quiet' } },
    }),
    'rotation-overlap': () => ({
      ...overlap,
      acts: {
        'stop-old': {
          text: x('Stop the old key now', 'Остановить старый ключ', 'Apturēt veco atslēgu tagad'),
          kind: 'ink',
          says: x('Do this if the old key may be known to someone else. You are asked once more.', 'Сделайте это, если старый ключ мог стать известен другим. Вас спросят ещё раз.', 'Dariet to, ja veco atslēgu varētu zināt kāds cits. Jums pajautās vēlreiz.'),
        },
        back: { text: backToList.text, kind: 'quiet', says: x('Both keys stay accepted until the time above.', 'Оба ключа принимаются до указанного времени.', 'Abas atslēgas tiek pieņemtas līdz norādītajam laikam.') },
      },
      events: { ended: x('The overlap period ended', 'Период перекрытия закончился', 'Pārklāšanās periods beidzās') },
    }),
    'stop-old-confirm': () => ({
      ...overlap,
      dialog: {
        title: x('Stop the old key of Laptop?', 'Остановить старый ключ ноутбука?', 'Apturēt klēpjdatora veco atslēgu?'),
        text: x('This cannot be undone. The old key never works again.', 'Это нельзя отменить. Старый ключ больше никогда не заработает.', 'Šo darbību nevar atcelt. Vecā atslēga vairs nekad nedarbosies.'),
        ends: [
          [x('Old key', 'Старый ключ', 'Vecā atslēga'), x('Is removed at the issuer at once, before the end of the overlap', 'Сразу исключается у эмитента, до конца перекрытия', 'Uzreiz tiek izslēgta pie emitenta, pirms pārklāšanās beigām')],
          [services, x('Are told to end the sessions under it. Each confirms on its own.', 'Получают указание завершить сеансы с ним. Каждый подтверждает это сам.', 'Saņem norādi izbeigt sesijas ar to. Katrs to apstiprina pats.')],
          [x('New key', 'Новый ключ', 'Jaunā atslēga'), x('Keeps working', 'Продолжает работать', 'Turpina darboties')],
        ],
      },
      acts: {
        confirm: {
          text: x('Stop the old key', 'Остановить старый ключ', 'Apturēt veco atslēgu'),
          kind: 'ink',
          says: x('You see each confirmation next.', 'Дальше вы увидите каждое подтверждение.', 'Tālāk redzēsiet katru apstiprinājumu.'),
        },
        cancel: { text: x('Keep both keys', 'Оставить оба ключа', 'Paturēt abas atslēgas'), says: t.nothingChanges, focus: true },
      },
      events: { 'not-sent': silence(locale) },
    }),
    rotated: () => rotated(stop, stop.replace('14:10', '14:11')),
    'old-key-stopped': () => rotated(clock(locale, '14:20'), clock(locale, '14:21')),
    'suspend-confirm': () => ({
      ...listed,
      dialog: {
        title: x('Pause Laptop?', 'Приостановить ноутбук?', 'Apturēt klēpjdatoru?'),
        text: x(
          'A pause is temporary. You restore the installation from its paused state, with the same key.',
          'Пауза временная. Вы восстановите установку из приостановленного состояния, с тем же ключом.',
          'Apturēšana ir īslaicīga. Instalāciju atjaunosiet no apturētā stāvokļa, ar to pašu atslēgu.',
        ),
        ends: [
          [t.laptop, x('PactLatch issues it no passport until you restore it', 'PactLatch не выдаёт ему паспортов, пока вы его не восстановите', 'PactLatch tam neizdod pases, līdz to atjaunojat')],
          [services, x('Are told to refuse the sessions of Laptop. Each confirms on its own.', 'Получают указание не принимать сеансы ноутбука. Каждый подтверждает это сам.', 'Saņem norādi nepieņemt klēpjdatora sesijas. Katrs to apstiprina pats.')],
          [t.sentAlready, x('Not canceled by a pause. Their outcome is established with the service.', 'Пауза их не отменяет. Их исход выясняется у сервиса.', 'Apturēšana tos neatceļ. To iznākums tiek noskaidrots pie pakalpojuma.')],
          [agent.name, x('Server is paused too, so nothing runs until you restore one', 'Сервер тоже приостановлен, поэтому ничего не работает, пока вы не восстановите один из них', 'Arī serveris ir apturēts, tāpēc nekas nedarbojas, līdz atjaunojat vienu no tiem')],
          [consents, t.kept],
          [t.cols.history, t.kept],
        ],
      },
      acts: {
        confirm: {
          text: x('Pause Laptop', 'Приостановить ноутбук', 'Apturēt klēpjdatoru'),
          says: x('PactLatch stops issuing to Laptop now and tells the services. You restore it yourself.', 'PactLatch сразу перестаёт выдавать паспорта ноутбуку и сообщает сервисам. Восстанавливаете его вы сами.', 'PactLatch uzreiz pārstāj izdot pases klēpjdatoram un paziņo pakalpojumiem. Atjaunojat to jūs pats.'),
        },
        cancel: { text: x('Keep Laptop active', 'Оставить активным', 'Atstāt aktīvu'), says: t.nothingChanges, focus: true },
      },
      events: { 'not-sent': silence(locale) },
    }),
    'suspend-not-sent': () => ({
      title: x('Is Laptop paused?', 'Приостановлен ли ноутбук?', 'Vai klēpjdators ir apturēts?'),
      crumb,
      top: unsent(locale, w.pair, false),
      blocks: [
        {
          kind: 'facts',
          rows: either(
            locale,
            x('PactLatch issues Laptop no passport and tells the services', 'PactLatch не выдаёт ноутбуку паспортов и сообщает сервисам', 'PactLatch neizdod klēpjdatoram pases un paziņo pakalpojumiem'),
            x('Laptop still acts as Atlas', 'Ноутбук по-прежнему действует как Atlas', 'Klēpjdators joprojām darbojas kā Atlas'),
          ),
        },
      ],
      acts: {
        suspend: { text: sendAgain(locale), kind: 'primary' },
        list: { text: x('Check the installations', 'Проверить установки', 'Pārbaudīt instalācijas'), kind: 'quiet' },
      },
    }),
    suspended: () => ({
      title: x('Laptop is paused', 'Ноутбук приостановлен', 'Klēpjdators ir apturēts'),
      crumb,
      lead: x(
        `PactLatch issues Laptop no passport since ${t.at.stop}, so it cannot sign in anywhere new. One of three services has confirmed that its sessions are refused.`,
        `С ${t.at.stop} PactLatch не выдаёт ноутбуку паспортов, поэтому войти куда-либо заново он не может. Отказ в его сеансах пока подтвердил один сервис из трёх.`,
        `Kopš ${t.at.stop} PactLatch neizdod klēpjdatoram pases, tāpēc tas nekur nevar pierakstīties no jauna. To, ka tā sesijas tiek noraidītas, pagaidām apstiprinājis viens no trim pakalpojumiem.`,
      ),
      blocks: [
        table(paused, paused, { stopped: ['laptop', 'server'] }),
        ...t.reach(
          [
            [x('Paused', 'Приостановлен', 'Apturēts'), by],
            [t.cols.key, x('Kept, refused by PactLatch while paused', 'Сохранён, PactLatch не принимает его на время паузы', 'Saglabāta, PactLatch to apturēšanas laikā nepieņem')],
            [t.server, x('Not touched: it was paused before', 'Не затронут: был приостановлен раньше', 'Nav skarts: tas bija apturēts jau iepriekš')],
            [x('Restore', 'Восстановление', 'Atjaunošana'), x('From this state only, with the same key. A revoked installation never returns.', 'Только из этого состояния, с тем же ключом. Отозванная установка не возвращается.', 'Tikai no šī stāvokļa, ar to pašu atslēgu. Atsaukta instalācija neatgriežas.')],
          ],
          x('Sessions of Laptop are refused', 'Сеансы ноутбука не принимаются', 'Klēpjdatora sesijas netiek pieņemtas'),
          t.inFlight(t.laptop),
        ),
      ],
      acts: { restore: { text: x('Restore Laptop', 'Восстановить ноутбук', 'Atjaunot klēpjdatoru'), kind: 'primary' }, revoke: { text: x('Revoke Laptop', 'Отозвать ноутбук', 'Atsaukt klēpjdatoru'), kind: 'ink' }, history: { text: x('Open the history', 'Открыть историю', 'Atvērt vēsturi'), kind: 'quiet' } },
    }),
    'revoke-confirm': () => ({
      ...listed,
      dialog: {
        title: x('Revoke Laptop for good?', 'Отозвать ноутбук навсегда?', 'Atsaukt klēpjdatoru uz visiem laikiem?'),
        text: x(
          'This cannot be undone. A removed installation never returns under its old key. To stop it for a while, pause it instead.',
          'Это нельзя отменить. Удалённая установка не возвращается под старым ключом. Чтобы остановить её на время, используйте паузу.',
          'Šo darbību nevar atcelt. Noņemta instalācija neatgriežas ar veco atslēgu. Lai to apturētu uz laiku, izmantojiet apturēšanu.',
        ),
        ends: [
          [t.laptop, x('Its key is removed at the issuer for good, and its new actions are refused', 'Его ключ навсегда исключается у эмитента, а его новые действия не принимаются', 'Tā atslēga uz visiem laikiem tiek izslēgta pie emitenta, un tā jaunās darbības netiek pieņemtas')],
          [services, x('Are told to end the sessions of Laptop. Each confirms on its own.', 'Получают указание завершить сеансы ноутбука. Каждый подтверждает это сам.', 'Saņem norādi izbeigt klēpjdatora sesijas. Katrs to apstiprina pats.')],
          [
            t.sentAlready,
            x(
              `One request to reserve a stay at Hotel Linden, sent on ${t.at.sent}. It is not canceled by this: its outcome is established with the hotel.`,
              `Один запрос на бронирование в Hotel Linden, отправлен ${t.at.sent}. Этим он не отменяется: его исход выясняется у отеля.`,
              `Viens pieprasījums rezervēt uzturēšanos Hotel Linden, nosūtīts ${t.at.sent}. Ar šo tas netiek atcelts: tā iznākums tiek noskaidrots ar viesnīcu.`,
            ),
          ],
          [t.server, x('Not touched. It stays paused, so nothing runs as Atlas until you restore it.', 'Не затрагивается. Он остаётся приостановленным, поэтому от имени Atlas ничего не работает, пока вы его не восстановите.', 'Netiek skarts. Tas paliek apturēts, tāpēc Atlas vārdā nekas nedarbojas, līdz to atjaunojat.')],
          [x('To use that machine again', 'Чтобы снова использовать эту машину', 'Lai šo iekārtu lietotu atkal'), x('Enroll it as a new installation with a new key', 'Зарегистрируйте её как новую установку с новым ключом', 'Reģistrējiet to kā jaunu instalāciju ar jaunu atslēgu')],
          [t.cols.history, t.kept],
        ],
      },
      acts: {
        confirm: {
          text: x('Revoke Laptop', 'Отозвать ноутбук', 'Atsaukt klēpjdatoru'),
          kind: 'ink',
          says: x('PactLatch removes the key at once and tells the services. You see each confirmation next.', 'PactLatch сразу исключает ключ и сообщает сервисам. Дальше вы увидите каждое подтверждение.', 'PactLatch uzreiz izslēdz atslēgu un paziņo pakalpojumiem. Tālāk redzēsiet katru apstiprinājumu.'),
        },
        cancel: { text: x('Keep Laptop', 'Оставить ноутбук', 'Paturēt klēpjdatoru'), says: t.nothingChanges, focus: true },
      },
      events: { 'not-sent': silence(locale) },
    }),
    'revoke-not-sent': () => silent(x('Laptop, for good, with its key', 'Ноутбук, навсегда, вместе с ключом', 'Klēpjdators uz visiem laikiem, kopā ar atslēgu'), x('Laptop may still act at the services.', 'Ноутбук, возможно, ещё может действовать в сервисах.', 'Klēpjdators, iespējams, vēl var darboties pakalpojumos.'), 'revoke'),
    'server-revoke-not-sent': () => silent(x('Server, for good, with its key', 'Сервер, навсегда, вместе с ключом', 'Serveris uz visiem laikiem, kopā ar atslēgu'), x('Server is paused, so it does not act meanwhile.', 'Сервер на паузе, поэтому пока он не действует.', 'Serveris ir apturēts, tāpēc pa to laiku nedarbojas.'), 'revoke'),
    'keys-lost-not-sent': () => silent(x('Both keys of Atlas: Laptop and Server', 'Оба ключа Atlas: ноутбук и сервер', 'Abas Atlas atslēgas: klēpjdators un serveris'), x('Whoever holds the key of Laptop may still act as Atlas.', 'Тот, у кого ключ ноутбука, возможно, ещё может действовать как Atlas.', 'Tas, kam ir klēpjdatora atslēga, iespējams, vēl var darboties kā Atlas.'), 'exclude'),
    'stop-old-not-sent': () => silent(x('The old key of Laptop', 'Старый ключ ноутбука', 'Klēpjdatora vecā atslēga'), x(`The old key may still be accepted, until ${stop} at the latest.`, `Старый ключ, возможно, ещё принимается, самое позднее до ${stop}.`, `Vecā atslēga, iespējams, vēl tiek pieņemta, vēlākais līdz ${stop}.`), 'stop-old'),
    // Revoked while one of its requests was on its way: new actions are refused, and the request already sent is settled by the service that received it.
    revoked: () => ({
      title: x('Laptop is revoked', 'Ноутбук отозван', 'Klēpjdators ir atsaukts'),
      crumb,
      lead: x(
        `PactLatch removed the key of Laptop on ${t.at.stop} and refuses its new actions. A request it sent two minutes earlier is still being settled by Hotel Linden.`,
        `PactLatch исключил ключ ноутбука ${t.at.stop} и не принимает его новые действия. Запрос, отправленный им двумя минутами раньше, всё ещё завершает Hotel Linden.`,
        `PactLatch izslēdza klēpjdatora atslēgu ${t.at.stop} un nepieņem tā jaunās darbības. Pieprasījumu, ko tas nosūtīja divas minūtes agrāk, joprojām kārto Hotel Linden.`,
      ),
      blocks: [
        table(gone, paused, { stopped: ['laptop'] }),
        ...t.reach(
          [
            [x('Revoked', 'Отозван', 'Atsaukts'), by],
            [x('Key of Laptop', 'Ключ ноутбука', 'Klēpjdatora atslēga'), removed],
            [x('New actions of Laptop', 'Новые действия ноутбука', 'Klēpjdatora jaunas darbības'), { text: x('Refused', 'Не принимаются', 'Netiek pieņemtas'), tone: 'over' }],
            [passports, x('Not issued to Laptop', 'Ноутбуку не выдаются', 'Klēpjdatoram netiek izdotas')],
            [t.server, x('Not touched: its key and rights are its own. It stays paused.', 'Не затронут: ключ и права у него свои. Он остаётся приостановленным.', 'Nav skarts: atslēga un tiesības tam ir savas. Tas paliek apturēts.')],
          ],
          x('Sessions of Laptop have ended', 'Сеансы ноутбука завершены', 'Klēpjdatora sesijas ir beigušās'),
          t.inFlight(t.laptop),
        ),
      ],
      acts: { history: { text: x('Open the history', 'Открыть историю', 'Atvērt vēsturi'), kind: 'quiet' } },
    }),
    'keys-lost-confirm': () => ({
      ...listed,
      dialog: {
        title: x('Exclude every key of Atlas?', 'Исключить все ключи Atlas?', 'Izslēgt visas Atlas atslēgas?'),
        text: x(
          'Use this when both keys are lost or stolen. It cannot be undone: getting Atlas back is a separate recovery with a new proof of ownership.',
          'Используйте это, когда оба ключа потеряны или украдены. Отменить это нельзя: вернуть Atlas можно только отдельным восстановлением с новым подтверждением владения.',
          'Izmantojiet to, ja abas atslēgas ir pazudušas vai nozagtas. To nevar atcelt: Atlas atgūšana ir atsevišķa atkopšana ar jaunu īpašumtiesību pierādījumu.',
        ),
        ends: [
          [x('Laptop and Server', 'Ноутбук и сервер', 'Klēpjdators un serveris'), x('Both keys are removed at the issuer at once', 'Оба ключа сразу исключаются у эмитента', 'Abas atslēgas uzreiz tiek izslēgtas pie emitenta')],
          [x('Grants tied to these keys', 'Поручения, связанные с этими ключами', 'Ar šīm atslēgām saistītie pilnvarojumi'), x('End at PactLatch now', 'Сразу прекращаются в PactLatch', 'Uzreiz beidzas PactLatch')],
          [services, x('Are told to end every session of Atlas. Each confirms on its own.', 'Получают указание завершить все сеансы Atlas. Каждый подтверждает это сам.', 'Saņem norādi izbeigt visas Atlas sesijas. Katrs to apstiprina pats.')],
          [t.sentAlready, x('Not recalled. Their outcome is established with the service.', 'Не отзываются. Их исход выясняется у сервиса.', 'Netiek atsaukti. To iznākums tiek noskaidrots pie pakalpojuma.')],
          [x('Recovery', 'Восстановление', 'Atkopšana'), x('A separate request. No right returns by itself.', 'Отдельная заявка. Само ни одно право не возвращается.', 'Atsevišķs pieteikums. Neviena tiesība neatgriežas pati.')],
          [t.cols.history, t.kept],
        ],
      },
      acts: {
        confirm: {
          text: x('Exclude both keys', 'Исключить оба ключа', 'Izslēgt abas atslēgas'),
          kind: 'ink',
          says: x('PactLatch removes both keys at once and tells the services. Nothing can act as Atlas through PactLatch after that.', 'PactLatch сразу исключает оба ключа и сообщает сервисам. После этого через PactLatch никто не может действовать как Atlas.', 'PactLatch uzreiz izslēdz abas atslēgas un paziņo pakalpojumiem. Pēc tam caur PactLatch neviens nevar darboties kā Atlas.'),
        },
        cancel: { text: x('Keep the keys', 'Оставить ключи', 'Paturēt atslēgas'), says: t.nothingChanges, focus: true },
      },
      events: { 'not-sent': silence(locale) },
    }),
    'keys-lost': () => ({
      title: x('Both keys are excluded', 'Оба ключа исключены', 'Abas atslēgas ir izslēgtas'),
      crumb,
      lead: x(
        `PactLatch removed both keys on ${t.at.stop} and issues Atlas nothing. One of three services has confirmed so far, and getting Atlas back is a separate recovery.`,
        `PactLatch исключил оба ключа ${t.at.stop} и ничего не выдаёт Atlas. Пока это подтвердил один сервис из трёх, а вернуть Atlas можно отдельным восстановлением.`,
        `PactLatch izslēdza abas atslēgas ${t.at.stop} un neko neizdod Atlas. Pagaidām to apstiprinājis viens no trim pakalpojumiem, un Atlas atgūšana ir atsevišķa atkopšana.`,
      ),
      blocks: [
        table({ text: x('Excluded at PactLatch', 'Исключён в PactLatch', 'Izslēgts PactLatch'), tone: 'over' }, { text: x('Excluded at PactLatch', 'Исключён в PactLatch', 'Izslēgts PactLatch'), tone: 'over' }, { stopped: ['laptop', 'server'] }),
        ...t.reach(
          [
            [x('Both keys', 'Оба ключа', 'Abas atslēgas'), x('Removed at the issuer', 'Исключены у эмитента', 'Izslēgtas pie emitenta')],
            [x('Grants tied to these keys', 'Поручения, связанные с этими ключами', 'Ar šīm atslēgām saistītie pilnvarojumi'), x('Ended at PactLatch', 'Прекращены в PactLatch', 'Izbeigti PactLatch')],
            [x('You were notified', 'Вам сообщено', 'Jums paziņots'), x('In this workspace and by email', 'В этом кабинете и по почте', 'Šajā kabinetā un pa e-pastu')],
            [x('Recovery', 'Восстановление', 'Atkopšana'), x('A separate request. No right returns by itself.', 'Отдельная заявка. Само ни одно право не возвращается.', 'Atsevišķs pieteikums. Neviena tiesība neatgriežas pati.')],
          ],
          x('Sessions of Atlas have ended', 'Сеансы Atlas завершены', 'Atlas sesijas ir beigušās'),
          t.inFlight(t.laptop),
        ),
      ],
      acts: {
        recover: { text: x('Start the recovery', 'Начать восстановление', 'Sākt atkopšanu'), kind: 'primary' },
        history: { text: x('Open the history', 'Открыть историю', 'Atvērt vēsturi'), kind: 'quiet' },
      },
    }),
    empty: () => ({
      title,
      crumb,
      blocks: [
        {
          kind: 'empty',
          title: x('No installation yet', 'Установок пока нет', 'Instalāciju vēl nav'),
          text: x(
            'An installation is one copy of Atlas on one machine, with its own key, state and rights. The first one appears when it proves its key during registration.',
            'Установка — это одна копия Atlas на одном устройстве, со своим ключом, состоянием и правами. Первая появится, когда она подтвердит свой ключ при регистрации.',
            'Instalācija ir viena Atlas kopija vienā ierīcē ar savu atslēgu, stāvokli un tiesībām. Pirmā parādās, kad tā reģistrācijā pierāda savu atslēgu.',
          ),
        },
      ],
      acts: { connect: { text: x('Connect an installation', 'Подключить установку', 'Pievienot instalāciju'), kind: 'primary' } },
    }),
  };
  return states[state]?.();
};

const versions: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const crumb = agent.name;
  const title = x('Versions', 'Версии', 'Versijas');
  const dec14 = x('14 Dec 2026', '14 декабря 2026', '2026. gada 14. decembrī');
  const declared = x('Declared', 'Заявлена', 'Deklarēta');
  const basis = x('Basis', 'Основание', 'Pamats');
  const origin = x('Origin', 'Происхождение', 'Izcelsme');
  const bySource: Cell = { text: x('Confirmed', 'Подтверждена', 'Apstiprināta'), tone: 'held', note: x('by the source', 'источником', 'avots') };
  const toHistory = { text: x('Back to versions', 'К версиям', 'Atpakaļ pie versijām'), kind: 'quiet' as const };
  const states: Record<string, () => AppSpec> = {
    history: () => ({
      title,
      crumb,
      lead: x(
        'Every build declared for Atlas, with who declared it and why. Declared, confirmed by the source, outdated and withdrawn are separate facts.',
        'Все сборки, заявленные для Atlas: кто заявил и на каком основании. «Заявлена», «подтверждена источником», «устарела» и «отозвана» — разные факты.',
        'Visi Atlas deklarētie būvējumi: kas deklarēja un uz kāda pamata. Deklarēta, avota apstiprināta, novecojusi un atsaukta ir atšķirīgi fakti.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('3 versions', '3 версии', '3 versijas'),
          head: [t.cols.version, declared, basis, origin, t.cols.state],
          rows: [
            {
              cells: [
                { text: '2.1', href: w.to('open') },
                { text: dec14, note: PEOPLE.owner },
                x('New build installed', 'Установлена новая сборка', 'Uzstādīts jauns būvējums'),
                { text: declared, tone: 'open', note: x('by the owner', 'владельцем', 'īpašnieks'), part: true },
                { text: x('In use', 'Используется', 'Tiek lietota'), tone: 'lit' },
              ],
            },
            {
              cells: [
                { text: '2.0', href: w.to('withdrawn') },
                { text: x('24 Nov 2026', '24 ноября 2026', '2026. gada 24. novembrī'), note: PEOPLE.owner },
                x('Fix from the publisher', 'Исправление от издателя', 'Izdevēja labojums'),
                { ...bySource, part: true },
                { text: x('Withdrawn', 'Отозвана', 'Atsaukta'), tone: 'over' },
              ],
            },
            {
              cells: [
                '1.9',
                { text: d.registered, note: PEOPLE.owner },
                x('Registration of the agent', 'Регистрация агента', 'Aģenta reģistrācija'),
                { ...bySource, part: true },
                { text: x('Outdated', 'Устарела', 'Novecojusi'), tone: 'over' },
              ],
            },
          ],
        },
      ],
      events: { 'more-rights': x('Version 2.2 asks for more', 'Версия 2.2 просит больше прав', 'Versija 2.2 prasa vairāk tiesību') },
    }),
    unverified: () => ({
      title: x('Version 2.1', 'Версия 2.1', 'Versija 2.1'),
      crumb,
      lead: x(
        'The domain of the publisher is confirmed. Build 2.1 is not: so far only you have said that it comes from that publisher.',
        'Домен издателя подтверждён. Сборка 2.1 — нет: пока только вы заявили, что она от этого издателя.',
        'Izdevēja domēns ir apstiprināts. Būvējums 2.1 nav: pagaidām tikai jūs esat paziņojis, ka tas nāk no šī izdevēja.',
      ),
      marks: [
        [t.cols.publisher, { text: t.domainOk, tone: 'held' }],
        [t.cols.version, { text: t.unverified, tone: 'open' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Build 2.1', 'Сборка 2.1', 'Būvējums 2.1'), { text: BUILD, code: true }],
            [declared, { text: dec14, note: PEOPLE.owner }],
            [x('Statement of the source', 'Заявление источника', 'Avota paziņojums'), [x('None published for this build', 'Для этой сборки не опубликовано', 'Šim būvējumam nav publicēts'), { text: d.yesterday, note: x('last looked', 'последняя проверка', 'pēdējoreiz skatīts') }]],
            [
              x('Who can confirm it', 'Кто может подтвердить', 'Kas to var apstiprināt'),
              [{ text: agent.publisher, code: true }, x('Whoever publishes at this domain. Saying it here is not enough, for you or for PactLatch.', 'Тот, кто публикует на этом домене. Слов на этой странице мало — и ваших, и PactLatch.', 'Tas, kurš publicē šajā domēnā. Ar vārdiem šeit nepietiek — ne jūsu, ne PactLatch.')],
            ],
            [
              x('How', 'Как', 'Kā'),
              x(
                'The publisher publishes a statement for this build at its confirmed domain. PactLatch reads it at the next daily check, and the mark changes by itself.',
                'Издатель публикует заявление об этой сборке на своём подтверждённом домене. PactLatch прочитает его при следующей ежедневной проверке, и отметка изменится сама.',
                'Izdevējs publicē paziņojumu par šo būvējumu savā apstiprinātajā domēnā. PactLatch to nolasa nākamajā ikdienas pārbaudē, un atzīme mainās pati.',
              ),
            ],
            [x('What you can do', 'Что можете сделать вы', 'Ko varat darīt jūs'), x('Publish the statement at the domain if you manage it, or ask the one who does', 'Опубликовать заявление на домене, если им управляете вы, или попросить того, кто управляет', 'Publicēt paziņojumu domēnā, ja to pārvaldāt jūs, vai palūgt tam, kurš to pārvalda')],
            [x('Services are told', 'Сервисам сообщается', 'Pakalpojumiem tiek paziņots'), x('Version 2.1, not verified', 'Версия 2.1, не проверена', 'Versija 2.1, nav pārbaudīta')],
            [t.cols.rights, x('The same as before. A version adds none.', 'Те же, что раньше. Версия прав не добавляет.', 'Tādas pašas kā iepriekš. Versija tiesības nepievieno.')],
          ],
        },
      ],
      acts: {
        publisher: { text: x('Open the publisher', 'Открыть издателя', 'Atvērt izdevēju'), kind: 'quiet' },
        trust: { text: x('Open the trust facts', 'Открыть факты доверия', 'Atvērt uzticēšanās faktus'), kind: 'quiet' },
        back: toHistory,
      },
    }),
    'more-rights': () => ({
      title: x('Version 2.2 asks for more', 'Версия 2.2 просит больше прав', 'Versija 2.2 prasa vairāk tiesību'),
      crumb,
      lead: x(
        'Build 2.2 asks to publish posts at Quay Forum. It does not get that right until you decide, and your earlier consent is not widened.',
        'Сборка 2.2 просит право публиковать на Quay Forum. Пока вы не решите, этого права у неё нет, а прежнее согласие не расширяется.',
        'Būvējums 2.2 prasa tiesības publicēt Quay Forum. Līdz jūsu lēmumam tam šo tiesību nav, un iepriekšējā piekrišana netiek paplašināta.',
      ),
      blocks: [
        {
          kind: 'rights',
          label: x('Rights at Quay Forum', 'Права на Quay Forum', 'Tiesības Quay Forum'),
          items: [
            { name: x('Read threads', 'Читать темы', 'Lasīt tēmas'), said: x('In force', 'Действует', 'Spēkā') },
            { name: x('Write drafts', 'Писать черновики', 'Rakstīt melnrakstus'), said: x('In force', 'Действует', 'Spēkā') },
            { name: x('Publish posts', 'Публиковать сообщения', 'Publicēt ierakstus'), said: x('Asked, not decided yet', 'Запрошено, решения ещё нет', 'Prasīts, lēmuma vēl nav') },
          ],
        },
        {
          kind: 'table',
          caption: x('Policies checked again for version 2.2', 'Политики, проверенные заново для версии 2.2', 'Politikas, kas versijai 2.2 pārbaudītas no jauna'),
          head: [t.cols.service, x('Result', 'Результат', 'Rezultāts')],
          rows: [
            { cells: [SITES.forum.name, { text: x('Waits for your decision', 'Ждёт вашего решения', 'Gaida jūsu lēmumu'), tone: 'alert' }] },
            { cells: [SITES.hotel.name, { text: x('No change', 'Без изменений', 'Bez izmaiņām'), tone: 'held' }] },
            { cells: [SITES.shop.name, { text: x('No change', 'Без изменений', 'Bez izmaiņām'), tone: 'held' }] },
            { cells: [airline.name, { text: x('No change', 'Без изменений', 'Bez izmaiņām'), tone: 'held' }] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [declared, { text: d.now, note: x(`by the publisher, ${agent.publisher}`, `издателем, ${agent.publisher}`, `izdevējs, ${agent.publisher}`) }],
            [x('Running now', 'Сейчас работает', 'Pašlaik darbojas'), x('Version 2.1, with the rights you gave. Until you decide, 2.2 does not run as Atlas.', 'Версия 2.1 с выданными вами правами. Пока вы не решили, 2.2 от имени Atlas не работает.', 'Versija 2.1 ar jūsu piešķirtajām tiesībām. Līdz jūsu lēmumam 2.2 Atlas vārdā nedarbojas.')],
          ],
        },
      ],
      acts: { decide: { text: x('Review the request', 'Рассмотреть запрос', 'Izskatīt pieprasījumu'), kind: 'primary' }, back: toHistory },
    }),
    withdrawn: () => ({
      title: x('Version 2.0 is withdrawn', 'Версия 2.0 отозвана', 'Versija 2.0 ir atsaukta'),
      crumb,
      lead: x(
        'The publisher withdrew this build. PactLatch issues no passport under 2.0, and what the build did stays in the history.',
        'Издатель отозвал эту сборку. PactLatch не выдаёт паспортов под версией 2.0, а всё сделанное ею остаётся в истории.',
        'Izdevējs atsauca šo būvējumu. PactLatch neizdod pases ar versiju 2.0, un tā paveiktais paliek vēsturē.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Withdrawn', 'Отозвана', 'Atsaukta'), { text: x('16 Dec 2026', '16 декабря 2026', '2026. gada 16. decembrī'), note: agent.publisher }],
            [basis, x('A fault in the build, stated by the publisher', 'Ошибка в сборке, о которой заявил издатель', 'Kļūda būvējumā, par ko paziņoja izdevējs')],
            [x('New passport under 2.0', 'Новый паспорт под версией 2.0', 'Jauna pase ar 2.0'), { text: x('Not issued', 'Не выдаётся', 'Netiek izdota'), tone: 'open' }],
            [origin, bySource],
            [x('Installations on 2.0', 'Установки на версии 2.0', 'Instalācijas ar 2.0'), x('None. Both run 2.1.', 'Нет. Обе работают на 2.1.', 'Nav. Abas darbojas ar 2.1.')],
            [t.cols.history, t.kept],
          ],
        },
      ],
      acts: { back: toHistory },
    }),
    empty: () => ({
      title,
      crumb,
      blocks: [
        {
          kind: 'empty',
          title: x('No version yet', 'Версий пока нет', 'Versiju vēl nav'),
          text: x(
            'This is the log of builds: what was declared, by whom and why, and what the source confirmed. The first entry appears when a build is declared at registration.',
            'Это журнал сборок: что заявлено, кем и на каком основании, и что подтвердил источник. Первая запись появится, когда сборка будет заявлена при регистрации.',
            'Šis ir būvējumu žurnāls: kas deklarēts, kurš to darīja un uz kāda pamata, un ko apstiprināja avots. Pirmais ieraksts parādās, kad būvējums tiek deklarēts reģistrācijā.',
          ),
        },
      ],
      acts: { continue: { text: x('Continue registration', 'Продолжить регистрацию', 'Turpināt reģistrāciju'), kind: 'primary' } },
    }),
  };
  return states[state]?.();
};

const transfer: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const crumb = agent.name;
  const title = x('Transfer of ownership', 'Передача владения', 'Īpašumtiesību nodošana');
  const giver = PEOPLE.owner;
  const taker = PEOPLE.receiver;
  // The path of the person who is offered Atlas: the agent is not theirs, so its page is not linked.
  const offered = x('Offer of Atlas', 'Предложение Atlas', 'Atlas piedāvājums');
  // The former owner typed an address and is never shown whose it is.
  const them = x(`The person at ${MAIL}`, `Человек с адресом ${MAIL}`, `Cilvēks ar adresi ${MAIL}`);
  const carried = x('Not carried over', 'Не переносятся', 'Netiek pārnestas');
  const deadline = x('Deadline', 'Срок', 'Termiņš');
  // Seven days after the offer of 29 Dec 2026, 13:23 EET.
  const until = d.until.replace('14:10', '13:23');
  const includes = x(
    'Every sign-in, decision and receipt of Atlas since registration, with the services named',
    'Все входы, решения и квитанции Atlas с момента регистрации, с названиями сервисов',
    'Visas Atlas pierakstīšanās, lēmumi un kvītis kopš reģistrācijas, ar pakalpojumu nosaukumiem',
  );
  const again = { text: x('Start a new transfer', 'Начать новую передачу', 'Sākt jaunu nodošanu'), kind: 'quiet' as const };
  const toAtlas = { text: t.backAtlas, kind: 'quiet' as const };
  const withdrawOffer = x('Withdraw the offer', 'Отозвать предложение', 'Atsaukt piedāvājumu');
  // The offer as a form. top: the message of a send that did not go through, above the same form with the same address in it.
  const offer = (top?: Block[]): AppSpec => ({
    title,
    crumb,
    lead: x(
      'Give Atlas to another owner. It takes two decisions: yours here, and theirs in their own workspace.',
      'Передайте Atlas другому владельцу. Нужны два решения: ваше здесь и его — в его собственном кабинете.',
      'Nododiet Atlas citam īpašniekam. Vajadzīgi divi lēmumi: jūsu šeit un viņa paša kabinetā.',
    ),
    top,
    blocks: [
      {
        kind: 'facts',
        rows: [
          [x('Moves', 'Передаётся', 'Tiek nodots'), x('The agent and its name', 'Агент и его имя', 'Aģents un tā nosaukums')],
          [t.cols.history, x(`Goes to the new owner in full: ${includes[0].toLowerCase()}${includes.slice(1)}`, `Целиком переходит новому владельцу: ${includes[0].toLowerCase()}${includes.slice(1)}`, `Pilnībā pāriet jaunajam īpašniekam: ${includes[0].toLowerCase()}${includes.slice(1)}`)],
          [
            x('Does not move', 'Не передаётся', 'Netiek nodots'),
            x('Your consents and every access. The new owner connects each service again.', 'Ваши согласия и все доступы. Новый владелец подключает каждый сервис заново.', 'Jūsu piekrišanas un visas piekļuves. Jaunais īpašnieks katru pakalpojumu pievieno no jauna.'),
          ],
          [
            x('When they accept', 'Когда он примет', 'Kad viņš pieņems'),
            x(
              'The keys of Laptop and Server are excluded and your four connections end at PactLatch. The three services with an account are told, and each confirms on its own.',
              'Ключи ноутбука и сервера исключаются, а четыре ваших подключения прекращаются в PactLatch. Три сервиса с учётной записью получают указание, и каждый подтверждает сам.',
              'Klēpjdatora un servera atslēgas tiek izslēgtas, un jūsu četri savienojumi PactLatch beidzas. Trīs pakalpojumi ar kontu saņem norādi, un katrs apstiprina pats.',
            ),
          ],
          [x('Until both decide', 'Пока не решили оба', 'Kamēr nav izlēmuši abi'), x('Nothing changes. You remain the owner.', 'Ничего не меняется. Владельцем остаётесь вы.', 'Nekas nemainās. Īpašnieks joprojām esat jūs.')],
        ],
      },
      {
        kind: 'form',
        action: w.to('send'),
        submit: top ? sendAgain(locale) : x('Send the offer', 'Отправить предложение', 'Nosūtīt piedāvājumu'),
        ...(top
          ? {
              cancel: w.link('withdraw', withdrawOffer, 'quiet'),
              note: x('Withdraw the offer: if it arrived, it is taken back.', 'Отозвать предложение: если оно дошло, оно отзывается.', 'Atsaukt piedāvājumu: ja tas ir pienācis, tas tiek atsaukts.'),
            }
          : { cancel: w.link('cancel', x('Keep ownership', 'Оставить владение себе', 'Paturēt īpašumtiesības'), 'quiet') }),
        fields: [
          {
            name: 'receiver',
            label: x('Address of the receiving owner', 'Адрес принимающего владельца', 'Saņemošā īpašnieka adrese'),
            value: MAIL,
            type: 'email',
            required: true,
            hint: x(
              'The person at this address signs in and decides in their own workspace. Nothing about an account is shown to you here.',
              'Человек с этим адресом входит и решает в своём кабинете. Об аккаунте вам здесь ничего не сообщается.',
              'Cilvēks ar šo adresi pierakstās un lemj savā kabinetā. Par kontu jums šeit nekas netiek rādīts.',
            ),
          },
        ],
      },
    ],
  });
  const states: Record<string, () => AppSpec> = {
    start: () => ({ ...offer(), events: { 'not-sent': silence(locale) } }),
    'not-sent': () => offer(unsent(locale, w.pair)),
    awaiting: () => ({
      title: x('The transfer needs both decisions', 'Передаче нужны оба решения', 'Nodošanai vajadzīgi abi lēmumi'),
      crumb,
      lead: x(
        `You are still the owner. ${them} has no access to Atlas yet, and opening the link accepts nothing.`,
        `Владелец по-прежнему вы. ${them} пока не имеет доступа к Atlas, а открытие ссылки ничего не принимает.`,
        `Īpašnieks joprojām esat jūs. ${them} vēl nav piekļuves Atlas, un saites atvēršana neko nepieņem.`,
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('Two decisions by two people', 'Два решения двух людей', 'Divu cilvēku divi lēmumi'),
          head: [x('Person', 'Человек', 'Cilvēks'), x('Decision', 'Решение', 'Lēmums'), t.cols.state],
          rows: [
            { cells: [giver, x('Gives Atlas', 'Передаёт Atlas', 'Nodod Atlas'), { text: x('Made', 'Принято', 'Pieņemts'), tone: 'held', note: d.earlier }] },
            { cells: [them, x('Receives Atlas', 'Принимает Atlas', 'Saņem Atlas'), { text: x('Not made yet', 'Ещё не принято', 'Vēl nav pieņemts'), tone: 'open' }] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [deadline, until],
            [x('Access of the receiver', 'Доступ принимающей стороны', 'Saņēmēja piekļuve'), { text: t.none, tone: 'open' }],
            [x('If the deadline passes', 'Если срок истечёт', 'Ja termiņš beigsies'), x('The offer expires and nothing changes', 'Предложение истекает, ничего не меняется', 'Piedāvājums beidzas, nekas nemainās')],
            [x('Sent to a wrong address', 'Отправлено не на тот адрес', 'Nosūtīts uz nepareizu adresi'), x('Withdraw the offer: the link stops working at once', 'Отзовите предложение: ссылка сразу перестаёт действовать', 'Atsauciet piedāvājumu: saite uzreiz pārstāj darboties')],
          ],
        },
      ],
      acts: { withdraw: { text: withdrawOffer, kind: 'quiet' } },
      events: {
        both: x('Both decisions were made', 'Приняты оба решения', 'Pieņemti abi lēmumi'),
        declined: x('The receiver refuses', 'Принимающая сторона отказывается', 'Saņēmējs atsakās'),
        expired: x('The deadline passed', 'Срок истёк', 'Termiņš beidzās'),
      },
    }),
    withdrawn: () => ({
      title: x('You withdrew the offer', 'Вы отозвали предложение', 'Jūs atsaucāt piedāvājumu'),
      crumb,
      lead: x(
        'Nothing changed. You are the owner of Atlas, and the link that was sent no longer works.',
        'Ничего не изменилось. Владелец Atlas — вы, а отправленная ссылка больше не действует.',
        'Nekas nav mainījies. Atlas īpašnieks esat jūs, un nosūtītā saite vairs nedarbojas.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Withdrawn', 'Отозвано', 'Atsaukts'), d.now],
            [t.cols.owner, { text: giver, tone: 'held' }],
            [x('The receiver was told', 'Принимающей стороне сообщено', 'Saņēmējam paziņots'), x('That the offer was withdrawn, and nothing else', 'Что предложение отозвано, и больше ничего', 'Ka piedāvājums ir atsaukts, un nekas vairāk')],
          ],
        },
      ],
      acts: { new: again, back: toAtlas },
    }),
    // Withdrawn after the answer to the offer was lost: whether a letter went out is not known, and its link opens nothing.
    'withdrawn-unknown': () => ({
      title: x('The withdrawal is recorded', 'Отзыв предложения записан', 'Atsaukums ir ierakstīts'),
      crumb,
      lead: x(
        'You are the owner of Atlas. If the offer had been sent before the withdrawal, its link no longer works.',
        'Владелец Atlas — вы. Если предложение успело уйти до отзыва, его ссылка больше не действует.',
        'Atlas īpašnieks esat jūs. Ja piedāvājums tika nosūtīts pirms atsaukuma, tā saite vairs nedarbojas.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Withdrawn', 'Отозвано', 'Atsaukts'), clock(locale, '14:12')],
            [x('Letter to the receiver', 'Письмо принимающей стороне', 'Vēstule saņēmējam'), { text: x('Not known whether it went out', 'Неизвестно, ушло ли оно', 'Nav zināms, vai tā tika nosūtīta'), tone: 'open', note: x('if it did, a second one says that the offer is withdrawn', 'если ушло, второе сообщит, что предложение отозвано', 'ja tika, otra paziņos, ka piedāvājums ir atsaukts') }],
            [t.cols.owner, { text: giver, tone: 'held' }],
          ],
        },
      ],
      acts: { new: again, back: toAtlas },
    }),
    incoming: () => ({
      title: x(`${giver} offers you Atlas`, `${giver} предлагает вам Atlas`, `${giver} piedāvā jums Atlas`),
      crumb: offered,
      frame: { user: taker },
      lead: x(
        `This is the workspace of ${taker}. Nothing is yours until you accept, and opening this page accepted nothing.`,
        `Это кабинет ${taker}. Вы открыли страницу, но ещё ничего не приняли: до вашего решения Atlas вам не принадлежит.`,
        `Šis ir ${taker} kabinets. Kamēr neesat pieņēmis, jums nekas nepieder, un šīs lapas atvēršana neko nepieņēma.`,
      ),
      blocks: [
        {
          kind: 'pairs',
          sides: [
            {
              title: x('Offered to you', 'Вам предлагают', 'Jums piedāvā'),
              rows: [
                [t.cols.agent, agent.name],
                [t.cols.publisher, [{ text: agent.publisher, code: true }, { text: t.domainOk, tone: 'held' }]],
                [t.cols.version, { text: t.unverified, tone: 'open' }],
                [t.cols.history, includes],
              ],
            },
            {
              title: x('Does not come with it', 'Что не передаётся', 'Kas netiek nodots'),
              rows: [
                [x(`Consents of ${giver}`, `Согласия ${giver}`, `${giver} piekrišanas`), { text: carried, withheld: true }],
                [x('Access to services', 'Доступ к сервисам', 'Piekļuve pakalpojumiem'), { text: x('None from PactLatch. You connect each service yourself.', 'PactLatch его не даёт. Каждый сервис вы подключаете сами.', 'PactLatch to nedod. Katru pakalpojumu pievienojat pats.'), withheld: true }],
                [x(`Installations of ${giver}`, `Установки ${giver}`, `${giver} instalācijas`), { text: x('Excluded when you accept. You add your own.', 'Исключаются, когда вы примете. Свои вы добавляете сами.', 'Tiek izslēgtas, kad pieņemat. Savas pievienojat pats.'), withheld: true }],
              ],
            },
          ],
        },
        { kind: 'facts', rows: [[deadline, until]] },
      ],
      acts: {
        accept: {
          text: x('Accept Atlas', 'Принять Atlas', 'Pieņemt Atlas'),
          says: x(
            'You become the owner. PactLatch gives Atlas no access until you connect a service. Each service confirms the end of the earlier access on its own.',
            'Вы становитесь владельцем. PactLatch не даёт Atlas доступа, пока вы не подключите сервис. Прекращение прежнего доступа каждый сервис подтверждает сам.',
            'Jūs kļūstat par īpašnieku. PactLatch nedod Atlas piekļuvi, līdz pievienojat pakalpojumu. Iepriekšējās piekļuves beigas katrs pakalpojums apstiprina pats.',
          ),
        },
        decline: {
          text: x('Refuse', 'Отказаться', 'Atteikties'),
          says: x(
            `Nothing changes, and this offer is closed for good. ${giver} remains the owner and is told that you refused.`,
            `Ничего не меняется, а это предложение закрывается окончательно. Владельцем остаётся ${giver}, ему сообщат об отказе.`,
            `Nekas nemainās, un šis piedāvājums tiek slēgts galīgi. Īpašnieks paliek ${giver}, un viņam paziņo par atteikumu.`,
          ),
        },
      },
      events: { 'not-sent': silence(locale) },
    }),
    'accept-not-sent': () => ({
      title: x('Did you accept Atlas?', 'Принят ли Atlas?', 'Vai Atlas ir pieņemts?'),
      crumb: offered,
      frame: { user: taker },
      top: unsent(locale, w.pair, false),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('If it arrived', 'Если решение дошло', 'Ja lēmums ir pienācis'), x('Atlas is already yours', 'Atlas уже ваш', 'Atlas jau ir jūsu')],
            [x('If it did not', 'Если не дошло', 'Ja nav pienācis'), x(`${giver} remains the owner, and the offer stays open`, `Владельцем остаётся ${giver}, а предложение ещё открыто`, `Īpašnieks paliek ${giver}, un piedāvājums vēl ir atvērts`)],
            [deadline, until],
          ],
        },
      ],
      acts: { accept: { text: sendAgain(locale), kind: 'primary' }, decline: { text: x('Refuse Atlas', 'Отказаться от Atlas', 'Atteikties no Atlas'), kind: 'quiet' } },
    }),
    // Refused after the answer to the acceptance was lost. Ownership can go back; what an arrived acceptance ended does not come back.
    'accept-withdrawn': () => ({
      title: x('Your refusal is recorded', 'Ваш отказ записан', 'Jūsu atteikums ir ierakstīts'),
      crumb: offered,
      frame: { user: taker },
      lead: x(
        `The owner of Atlas is ${giver}, who is told that you refused. This offer is closed for good.`,
        `Владелец Atlas — ${giver}, ему сообщат об отказе. Это предложение закрыто окончательно.`,
        `Atlas īpašnieks ir ${giver}, un viņam paziņo par atteikumu. Šis piedāvājums ir slēgts galīgi.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Refused', 'Отказ', 'Atteikums'), clock(locale, '14:12')],
            [
              x('Your acceptance', 'Ваше согласие', 'Jūsu piekrišana'),
              {
                text: x('Not known whether it arrived', 'Неизвестно, дошло ли оно', 'Nav zināms, vai tā pienāca'),
                tone: 'open',
                note: x('if it did, it is taken back; the access it ended stays ended', 'если дошло, оно отменено; прекращённый им доступ не возвращается', 'ja pienāca, tā ir atcelta; piekļuve, ko tā izbeidza, neatgriežas'),
              },
            ],
            [x('Your access to Atlas', 'Ваш доступ к Atlas', 'Jūsu piekļuve Atlas'), { text: t.none, tone: 'held' }],
          ],
        },
      ],
      acts: { agents: { text: x('Open your agents', 'Открыть ваших агентов', 'Atvērt jūsu aģentus'), kind: 'quiet' } },
    }),
    // The receiver's side of a refusal. The former owner reads "declined".
    refused: () => ({
      title: x('You refused Atlas', 'Вы отказались от Atlas', 'Jūs atteicāties no Atlas'),
      crumb: offered,
      frame: { user: taker },
      lead: x(
        `Nothing changed for you, and this offer is closed for good. ${giver} remains the owner and was told that you refused.`,
        `Для вас ничего не изменилось, а это предложение закрыто окончательно. Владельцем остаётся ${giver}, ему сообщено об отказе.`,
        `Jums nekas nav mainījies, un šis piedāvājums ir slēgts galīgi. Īpašnieks paliek ${giver}, un viņam ir paziņots par atteikumu.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Refused', 'Отказ', 'Atteikums'), d.now],
            [x('Your access to Atlas', 'Ваш доступ к Atlas', 'Jūsu piekļuve Atlas'), { text: t.none, tone: 'held' }],
            [x('Kept about you', 'Что о вас сохранено', 'Kas par jums saglabāts'), x('The refusal and its time, in the history of the offer', 'Отказ и его время, в истории предложения', 'Atteikums un tā laiks, piedāvājuma vēsturē')],
          ],
        },
      ],
      acts: { agents: { text: x('Open your agents', 'Открыть ваших агентов', 'Atvērt jūsu aģentus'), kind: 'quiet' } },
    }),
    accepted: () => ({
      title: x('Atlas is yours', 'Atlas теперь ваш', 'Atlas tagad ir jūsu'),
      crumb: offered,
      frame: { user: taker },
      lead: x(
        'You are the owner of Atlas now. PactLatch gives it no access until you connect a service.',
        'Теперь владелец Atlas — вы. PactLatch не даёт ему доступа, пока вы не подключите сервис.',
        'Tagad Atlas īpašnieks esat jūs. PactLatch tam nedod piekļuvi, līdz pievienojat pakalpojumu.',
      ),
      marks: [
        [t.cols.owner, { text: taker, tone: 'held' }],
        [x('Access from PactLatch', 'Доступ от PactLatch', 'Piekļuve no PactLatch'), { text: t.none, tone: 'open' }],
        [x('Earlier access', 'Прежний доступ', 'Iepriekšējā piekļuve'), { text: x('End confirmed at 1 of 3', 'Прекращение подтверждено в 1 из 3', 'Beigas apstiprinātas 1 no 3'), tone: 'open' }],
        [x(`Consents of ${giver}`, `Согласия ${giver}`, `${giver} piekrišanas`), { text: x('Not carried over', 'Не перенесены', 'Nav pārnestas'), tone: 'over' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Accepted', 'Принято', 'Pieņemts'), d.now],
            [t.cols.instances, x('None yet. PactLatch excluded the keys of the former owner.', 'Пока нет. PactLatch исключил ключи прежнего владельца.', 'Vēl nav. PactLatch izslēdza iepriekšējā īpašnieka atslēgas.')],
            [t.cols.history, includes],
            [x('Next', 'Дальше', 'Tālāk'), x('Add your installation, then choose a service', 'Добавьте свою установку, затем выберите сервис', 'Pievienojiet savu instalāciju, tad izvēlieties pakalpojumu')],
          ],
        },
        ...t.former,
      ],
      acts: { open: { text: x('Open Atlas', 'Открыть Atlas', 'Atvērt Atlas'), kind: 'primary' } },
    }),
    // The former owner's side. The receiver reads "accepted".
    completed: () => ({
      title: x('Atlas was transferred', 'Atlas передан', 'Atlas ir nodots'),
      crumb,
      lead: x(
        `Your authority over Atlas ended on ${d.now}, and no consent or access moved. One of three services has confirmed the end of your connections so far.`,
        `Ваши полномочия в отношении Atlas прекращены ${d.now}, согласия и доступы не перенесены. Прекращение ваших подключений пока подтвердил один сервис из трёх.`,
        `Jūsu pilnvaras pār Atlas beidzās ${d.now}, piekrišanas un piekļuves nav pārnestas. Jūsu savienojumu beigas pagaidām apstiprinājis viens no trim pakalpojumiem.`,
      ),
      marks: [
        [x('Your authority', 'Ваши полномочия', 'Jūsu pilnvaras'), { text: x('Ended', 'Прекращены', 'Beigušās'), tone: 'over' }],
        [x('Your consents', 'Ваши согласия', 'Jūsu piekrišanas'), { text: x('Not carried over', 'Не перенесены', 'Nav pārnestas'), tone: 'over' }],
        [t.cols.connections, { text: x('End confirmed at 1 of 3', 'Прекращение подтверждено на 1 из 3', 'Beigas apstiprinātas 1 no 3'), tone: 'open' }],
      ],
      blocks: [
        { kind: 'head', text: x('What you still see', 'Что вы по-прежнему видите', 'Ko jūs joprojām redzat') },
        {
          kind: 'facts',
          rows: [
            [x('Your history', 'Ваша история', 'Jūsu vēsture'), x('Every decision and receipt of yours up to the transfer, kept in your workspace', 'Все ваши решения и квитанции до передачи, сохранены в вашем кабинете', 'Visi jūsu lēmumi un kvītis līdz nodošanai, saglabāti jūsu kabinetā')],
            [agent.name, x('No longer in your workspace. What it does from now on is not shown to you.', 'Больше нет в вашем кабинете. Что он делает дальше, вам не показывается.', 'Vairs nav jūsu kabinetā. Ko tas dara turpmāk, jums netiek rādīts.')],
            [x('The new owner', 'Новый владелец', 'Jaunais īpašnieks'), [them, x('No name is shown to you', 'Имя вам не показывается', 'Vārds jums netiek rādīts')]],
          ],
        },
        { kind: 'head', text: x('Basis in the log', 'Основание в журнале', 'Pamats žurnālā') },
        {
          kind: 'history',
          items: [
            { time: d.earlier, who: giver, what: x('Offered to give Atlas.', 'Предложение передать Atlas.', 'Piedāvājums nodot Atlas.') },
            { time: d.now, who: them, what: x('Accepted in their own workspace.', 'Принятие в своём кабинете.', 'Pieņemšana savā kabinetā.') },
            { time: d.now, who: 'PactLatch', what: x('Changed the owner. Basis: two decisions by two signed-in people.', 'Владелец изменён. Основание: два решения двух вошедших людей.', 'Īpašnieks nomainīts. Pamats: divu pierakstījušos cilvēku divi lēmumi.') },
          ],
        },
        ...t.reach(
          [
            [x('Your authority over Atlas', 'Ваши полномочия в отношении Atlas', 'Jūsu pilnvaras pār Atlas'), x('Ended', 'Прекращены', 'Beigušās')],
            [x('Your consents', 'Ваши согласия', 'Jūsu piekrišanas'), x('Ended, not carried over', 'Прекращены, не перенесены', 'Izbeigtas, nav pārnestas')],
            [x('Keys of Laptop and Server', 'Ключи ноутбука и сервера', 'Klēpjdatora un servera atslēgas'), x('Removed at the issuer', 'Исключены у эмитента', 'Izslēgtas pie emitenta')],
            t.airEnded,
          ],
          x(`The access of ${SITES.forum.link} under your consent has ended`, `Доступ ${SITES.forum.link} по вашему согласию прекращён`, `${SITES.forum.link} piekļuve pēc jūsu piekrišanas ir beigusies`),
          [
            [x('Requests in flight', 'Запросы в пути', 'Pieprasījumi ceļā'), x('None found', 'Не найдены', 'Nav atrasti')],
            [x('A request found later', 'Запрос, найденный позже', 'Vēlāk atrasts pieprasījums'), x('Is settled by you and the service: it was sent under your consent. The new owner does not inherit it.', 'Завершаете вы и сервис: он отправлен по вашему согласию. Новый владелец его не наследует.', 'Nokārtojat jūs un pakalpojums: tas nosūtīts ar jūsu piekrišanu. Jaunais īpašnieks to nemanto.')],
          ],
          d.now,
          clock(locale, '14:11'),
        ),
      ],
      acts: { history: { text: x('Open the history', 'Открыть историю', 'Atvērt vēsturi'), kind: 'primary' } },
    }),
    declined: () => ({
      title: x('The transfer was refused', 'От передачи отказались', 'No nodošanas atteicās'),
      crumb,
      lead: x(
        `The receiver refused. ${giver} is still the owner, and no consent, access or key changed.`,
        `Принимающая сторона отказалась. Владельцем остаётся ${giver}, согласия, доступы и ключи не изменились.`,
        `Saņēmējs atteicās. Īpašnieks joprojām ir ${giver}, un neviena piekrišana, piekļuve vai atslēga nav mainījusies.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Refused', 'Отказ', 'Atteikums'), d.now],
            [t.cols.owner, { text: giver, tone: 'held' }],
            [x('Offer', 'Предложение', 'Piedāvājums'), x('Closed for good and kept in the history', 'Закрыто окончательно и сохранено в истории', 'Slēgts galīgi un saglabāts vēsturē')],
          ],
        },
      ],
      acts: { new: again, back: toAtlas },
    }),
    expired: () => ({
      title: x('The offer expired', 'Срок предложения истёк', 'Piedāvājuma termiņš beidzās'),
      crumb,
      lead: x(
        'The receiver did not decide in time. Nothing changed, and the link no longer works.',
        'Принимающая сторона не приняла решение в срок. Ничего не изменилось, ссылка больше не действует.',
        'Saņēmējs neizlēma laikā. Nekas nav mainījies, un saite vairs nedarbojas.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Expired', 'Истёк', 'Beidzās'), until],
            [t.cols.owner, { text: giver, tone: 'held' }],
            [x('Your decision', 'Ваше решение', 'Jūsu lēmums'), { text: x('Made', 'Принято', 'Pieņemts'), tone: 'held', note: d.earlier }],
            [x('Decision of the receiver', 'Решение принимающей стороны', 'Saņēmēja lēmums'), { text: x('Not made', 'Не принято', 'Nav pieņemts'), tone: 'open' }],
          ],
        },
      ],
      acts: { new: again, back: toAtlas },
    }),
  };
  return states[state]?.();
};

const publishers: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const title = x('Publishers', 'Издатели', 'Izdevēji');
  const domain = agent.publisher;
  const copy = { action: x('Copy', 'Скопировать', 'Kopēt'), done: x('Copied.', 'Скопировано.', 'Nokopēts.'), failed: x('Not copied. The text is selected: press Ctrl+C.', 'Не скопировано. Текст выделен: нажмите Ctrl+C.', 'Nav nokopēts. Teksts ir iezīmēts: nospiediet Ctrl+C.') };
  const record = `${RECORD.host}. 300 IN TXT "${RECORD.value}"`;
  const expected = x('The record PactLatch looks for', 'Запись, которую ищет PactLatch', 'Ieraksts, ko meklē PactLatch');
  const checked = x('Checked', 'Проверено', 'Pārbaudīts');
  const toList = { text: x('Back to publishers', 'К издателям', 'Atpakaļ pie izdevējiem'), kind: 'quiet' as const };
  const reprove = { text: t.proveAgain, kind: 'primary' as const };
  const lastConfirmed = x('Last confirmed', 'Последнее подтверждение', 'Pēdējais apstiprinājums');
  const connectionsOf = x('Connections of Atlas', 'Подключения Atlas', 'Atlas savienojumi');
  // The proof as a form with the domain in a field of its own. top: the message of a check that was not sent.
  const proof = (top?: Block[]): AppSpec => ({
    title: t.proveDomain,
    lead: x(
      'Show that you control a domain in one of two ways. The proof covers that domain only: it says nothing about a person or a build.',
      'Покажите, что вы управляете доменом, одним из двух способов. Подтверждение относится только к этому домену: о человеке или сборке оно ничего не говорит.',
      'Parādiet, ka pārvaldāt domēnu, vienā no diviem veidiem. Pierādījums attiecas tikai uz šo domēnu: par cilvēku vai būvējumu tas neko nesaka.',
    ),
    top,
    blocks: [
      { kind: 'head', text: x(`DNS TXT record for ${domain}`, `Запись DNS TXT для ${domain}`, `DNS TXT ieraksts domēnam ${domain}`) },
      { kind: 'code', label: t.dnsTxt, text: record, copy },
      { kind: 'head', text: x('Or a file with this text', 'Или файл с этим текстом', 'Vai fails ar šo tekstu') },
      { kind: 'facts', rows: [[x('Address of the file', 'Адрес файла', 'Faila adrese'), { text: RECORD.file, code: true }]] },
      { kind: 'code', label: x(`Or a file at ${RECORD.file}`, `Или файл по адресу ${RECORD.file}`, `Vai fails adresē ${RECORD.file}`), text: RECORD.value, copy },
      {
        kind: 'form',
        action: w.to('check'),
        submit: top ? sendAgain(locale) : x('Check the record', 'Проверить запись', 'Pārbaudīt ierakstu'),
        cancel: w.link('back', toList.text, 'quiet'),
        fields: [
          {
            name: 'domain',
            label: x('Domain', 'Домен', 'Domēns'),
            value: domain,
            code: true,
            required: true,
            hint: x('The records above are for this domain. Another domain gets its own record.', 'Записи выше относятся к этому домену. Для другого домена запись будет своя.', 'Augstāk redzamie ieraksti ir šim domēnam. Citam domēnam ieraksts būs savs.'),
          },
          {
            name: 'way',
            label: x('What to check', 'Что проверить', 'Ko pārbaudīt'),
            value: 'dns',
            choices: [
              ['dns', t.dnsTxt, x('PactLatch asks the DNS for the record above.', 'PactLatch запрашивает в DNS запись, показанную выше.', 'PactLatch prasa DNS augstāk parādīto ierakstu.')],
              ['https', t.wellKnown, x('PactLatch fetches the file over HTTPS.', 'PactLatch загружает файл по HTTPS.', 'PactLatch ielādē failu, izmantojot HTTPS.')],
            ],
          },
        ],
      },
    ],
  });
  // The proof belongs to the account that could publish at the domain. It does not make that account the author of a build.
  const holder: [string, Cell] = [x('Who holds the proof', 'Кому принадлежит подтверждение', 'Kam pieder pierādījums'), x('This account: it published the record at the domain. Who built a version is a separate fact.', 'Этому аккаунту: он опубликовал запись на домене. Кто собрал версию — отдельный факт.', 'Šim kontam: tas publicēja ierakstu domēnā. Kas izveidoja versiju, ir atsevišķs fakts.')];
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title,
      lead: x(
        'A publisher is where a build comes from. That is a separate fact from who owns an agent.',
        'Издатель — это источник сборки. Кто владеет агентом — отдельный факт.',
        'Izdevējs ir būvējuma izcelsme. Tas, kam pieder aģents, ir atsevišķs fakts.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('1 publisher of your agent', '1 издатель вашего агента', '1 jūsu aģenta izdevējs'),
          head: [t.cols.publisher, t.cols.proof, t.cols.agent, x('Last check', 'Последняя проверка', 'Pēdējā pārbaude')],
          rows: [{ cells: [{ text: domain, href: w.to('open') }, { text: t.domainOk, tone: 'held' }, agent.name, { text: d.yesterday, part: true }] }],
        },
        { kind: 'text', text: x('PactLatch reads the record again every day. A result counts for 30 days at most, and a missing record turns the mark off at once.', 'PactLatch каждый день читает запись заново. Результат действует не дольше 30 дней, а пропавшая запись сразу снимает отметку.', 'PactLatch katru dienu nolasa ierakstu no jauna. Rezultāts ir derīgs ne ilgāk par 30 dienām, un pazudis ieraksts uzreiz noņem atzīmi.') },
      ],
      acts: { prove: { text: t.proveDomain, kind: 'primary' } },
      events: {
        lost: x('The daily check found no record', 'Проверка не нашла запись', 'Pārbaude ierakstu neatrada'),
        disputed: x('Someone else proved the domain', 'Домен подтвердил другой аккаунт', 'Domēnu pierādīja cits konts'),
        unnamed: x('An agent names no publisher', 'Агент не называет издателя', 'Aģents nenosauc izdevēju'),
      },
    }),
    verify: () => ({ ...proof(), events: { 'not-sent': silence(locale) } }),
    'check-not-sent': () => proof(unsent(locale, w.pair)),
    checking: () => ({
      title: x(`Checking ${domain}`, `Проверяем ${domain}`, `Pārbauda ${domain}`),
      lead: x(
        'PactLatch is asking the DNS for the record. Nothing is confirmed until the answer arrives.',
        'PactLatch запрашивает запись в DNS. Пока ответ не пришёл, ничего не подтверждено.',
        'PactLatch prasa ierakstu DNS. Kamēr atbilde nav saņemta, nekas nav apstiprināts.',
      ),
      blocks: [
        { kind: 'head', text: expected },
        { kind: 'code', label: expected, text: record },
        {
          kind: 'facts',
          rows: [
            [x('Started', 'Начато', 'Sākts'), d.now],
            [t.cols.proof, { text: x('Being checked', 'Проверяется', 'Tiek pārbaudīts'), tone: 'open' }],
          ],
        },
        { kind: 'busy', text: x('Waiting for the DNS answer.', 'Ждём ответ DNS.', 'Gaida DNS atbildi.'), rows: 1 },
      ],
      events: { ok: x('The record was found and matches', 'Запись найдена и совпадает', 'Ieraksts atrasts un sakrīt'), failed: x('The record was not found', 'Запись не найдена', 'Ieraksts nav atrasts') },
    }),
    verified: () => ({
      title: x(`${domain} is confirmed`, `Домен ${domain} подтверждён`, `Domēns ${domain} ir apstiprināts`),
      lead: x(
        'The DNS record matched. This proves control of the domain and nothing else: not the authority of any user, and not any version.',
        'Запись DNS совпала. Это подтверждает управление доменом и больше ничего: ни полномочий пользователя, ни какой-либо версии.',
        'DNS ieraksts sakrita. Tas pierāda domēna pārvaldību un neko vairāk: ne lietotāja pilnvaras, ne kādu versiju.',
      ),
      marks: [
        [t.cols.publisher, { text: t.domainOk, tone: 'held' }],
        [x('Authority of a user', 'Полномочия пользователя', 'Lietotāja pilnvaras'), { text: x('Not shown by this', 'Этим не подтверждаются', 'Ar šo netiek apliecinātas'), tone: 'open' }],
        [t.cols.version, { text: t.unverified, tone: 'open' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('First confirmed', 'Первое подтверждение', 'Pirmais apstiprinājums'), d.registered],
            [x('Last check', 'Последняя проверка', 'Pēdējā pārbaude'), [d.now, { text: x('Matched', 'Совпало', 'Sakrita'), tone: 'held' }]],
            [x('Way', 'Способ', 'Veids'), t.dnsTxt],
            holder,
            [x('Covers', 'Относится к', 'Attiecas uz'), x(`${domain} only`, `только ${domain}`, `tikai ${domain}`)],
            [x('Agents of this publisher', 'Агенты этого издателя', 'Šī izdevēja aģenti'), agent.name],
          ],
        },
        { kind: 'head', text: x('Record found', 'Найденная запись', 'Atrastais ieraksts') },
        { kind: 'code', label: x('Record found', 'Найденная запись', 'Atrastais ieraksts'), text: record },
      ],
      acts: { back: toList },
    }),
    failed: () => ({
      title: x('The record was not found', 'Запись не найдена', 'Ieraksts nav atrasts'),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Nothing was confirmed', 'Ничего не подтверждено', 'Nekas nav apstiprināts'),
          text: x(
            'The domain is still not proved. No agent and no connection changed.',
            'Домен по-прежнему не подтверждён. Ни один агент и ни одно подключение не изменились.',
            'Domēns joprojām nav pierādīts. Neviens aģents un neviens savienojums nav mainījies.',
          ),
        },
      ],
      blocks: [
        { kind: 'head', text: expected },
        { kind: 'code', label: expected, text: record, copy },
        {
          kind: 'facts',
          rows: [
            [x('Found', 'Найдено', 'Atrasts'), x('No TXT record with this value', 'Нет записи TXT с таким значением', 'Nav TXT ieraksta ar šādu vērtību')],
            [checked, d.now],
            [
              x('What to do', 'Что сделать', 'Ko darīt'),
              x(
                'Add the record exactly as shown, then check again. A new DNS record can take time to appear.',
                'Добавьте запись в точности как показано и проверьте снова. Новая запись DNS может появиться не сразу.',
                'Pievienojiet ierakstu tieši tā, kā parādīts, un pārbaudiet vēlreiz. Jauns DNS ieraksts var parādīties ne uzreiz.',
              ),
            ],
          ],
        },
      ],
      acts: { retry: { text: x('Check again', 'Проверить снова', 'Pārbaudīt vēlreiz'), kind: 'primary' }, back: toList },
    }),
    unknown: () => ({
      title: x('Unknown publisher', 'Неизвестный издатель', 'Nezināms izdevējs'),
      lead: x(
        'Atlas names no publisher that can be checked. It is shown as unknown to you and to every service, and the field is never left out.',
        'Atlas не называет издателя, которого можно проверить. И вам, и каждому сервису он показан как неизвестный, и это поле никогда не скрывается.',
        'Atlas nenosauc izdevēju, ko var pārbaudīt. Gan jums, gan katram pakalpojumam tas tiek rādīts kā nezināms, un šis lauks nekad netiek izlaists.',
      ),
      marks: [
        [t.cols.publisher, { text: t.unknown, tone: 'open' }],
        [t.cols.ownership, { text: x(`${PEOPLE.owner}, confirmed`, `${PEOPLE.owner}, подтверждено`, `${PEOPLE.owner}, apstiprinātas`), tone: 'held' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.cols.agent, { text: agent.name, note: x('version 2.1, test environment', 'версия 2.1, тестовая среда', 'versija 2.1, testa vide') }],
            [x('Declared domain', 'Заявленный домен', 'Deklarētais domēns'), t.none],
            [t.presents, x('Publisher unknown', 'Издатель неизвестен', 'Izdevējs nezināms')],
            [x('What changes it', 'Что это изменит', 'Kas to mainītu'), x('Declare the domain the build comes from and prove that you control it', 'Заявите домен, с которого приходит сборка, и подтвердите, что управляете им', 'Deklarējiet domēnu, no kura nāk būvējums, un pierādiet, ka to pārvaldāt')],
          ],
        },
      ],
      acts: { declare: { text: t.proveDomain, kind: 'primary' }, back: toList },
    }),
    // The record is gone and nobody disputes the domain: the owner proves it again, and nobody else decides anything.
    'domain-lost': () => ({
      title: x(`The record of ${domain} is missing`, `Запись домена ${domain} пропала`, `Domēna ${domain} ieraksts ir pazudis`),
      lead: x(
        'The daily check no longer finds the record that proved the domain. Nobody disputes it: the publisher mark is off until the check passes again.',
        'Ежедневная проверка больше не находит запись, подтверждавшую домен. Его никто не оспаривает: отметка издателя снята, пока проверка снова не пройдёт.',
        'Ikdienas pārbaude vairs neatrod ierakstu, kas pierādīja domēnu. To neviens neapstrīd: izdevēja atzīme ir noņemta, līdz pārbaude atkal izdodas.',
      ),
      marks: [
        [t.cols.proof, { text: x('Record missing', 'Записи нет', 'Ieraksta nav'), tone: 'alert' }],
        [x('Publisher mark', 'Отметка издателя', 'Izdevēja atzīme'), { text: x('Off', 'Снята', 'Noņemta'), tone: 'open' }],
        [x('Dispute', 'Спор', 'Strīds'), { text: t.none, tone: 'held' }],
        [x('Ownership of Atlas', 'Владение Atlas', 'Atlas īpašumtiesības'), { text: x('Not affected', 'Не затронуто', 'Nav skartas'), tone: 'held' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [lastConfirmed, d.yesterday],
            holder,
            [x('Found now', 'Обнаружено сейчас', 'Atrasts tagad'), { text: x('The record is missing', 'Запись отсутствует', 'Ieraksta nav'), note: d.now }],
            [x('Who decides', 'Кто решает', 'Kas lemj'), x('Nobody. The next check that passes puts the mark back.', 'Никто. Отметку возвращает следующая успешная проверка.', 'Neviens. Atzīmi atgriež nākamā veiksmīgā pārbaude.')],
            [x('By when', 'К какому сроку', 'Līdz kuram laikam'), x('No deadline. Until then no new agent or version can be bound to this domain.', 'Срока нет. До тех пор к этому домену нельзя привязать новых агентов и версии.', 'Termiņa nav. Līdz tam šim domēnam nevar piesaistīt jaunus aģentus un versijas.')],
            [t.presents, t.notConfirmed],
            [connectionsOf, t.notEnded],
          ],
        },
      ],
      acts: { reprove, back: toList },
    }),
    'domain-disputed': () => ({
      title: x(`${domain} is disputed`, `Домен ${domain} оспаривается`, `Domēns ${domain} tiek apstrīdēts`),
      lead: x(
        'Another account has proved control of this domain. Until the dispute is decided, the publisher mark is off and nothing new can be bound to the domain.',
        'Управление этим доменом подтвердил другой аккаунт. Пока спор не решён, отметка издателя снята, и ничего нового к домену привязать нельзя.',
        'Šī domēna pārvaldību pierādījis cits konts. Kamēr strīds nav izlemts, izdevēja atzīme ir noņemta, un domēnam neko jaunu piesaistīt nevar.',
      ),
      marks: [
        [t.cols.proof, { text: x('Disputed', 'Оспаривается', 'Apstrīdēts'), tone: 'alert' }],
        [x('Publisher mark', 'Отметка издателя', 'Izdevēja atzīme'), { text: x('Off', 'Снята', 'Noņemta'), tone: 'open' }],
        [x('New bindings', 'Новые привязки', 'Jaunas piesaistes'), { text: x('Stopped', 'Остановлены', 'Apturētas'), tone: 'over' }],
        [x('Ownership of Atlas', 'Владение Atlas', 'Atlas īpašumtiesības'), { text: x('Not affected', 'Не затронуто', 'Nav skartas'), tone: 'held' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [
              x('The other side', 'Другая сторона', 'Otra puse'),
              [x('An account that passed the same check', 'Аккаунт, прошедший ту же проверку', 'Konts, kas izturēja to pašu pārbaudi'), { text: d.earlier, note: x('its name is not shown to you, and yours is not shown to it', 'его имя вам не показывается, ваше — ему', 'tā vārds jums netiek rādīts, jūsu vārds — tam') }],
            ],
            [x('Who decides', 'Кто решает', 'Kas lemj'), x('A reviewer of this registry who is neither side', 'Проверяющий этого реестра, не являющийся ни одной из сторон', 'Šī reģistra izskatītājs, kurš nav neviena no pusēm')],
            [x('Decision by', 'Решение до', 'Lēmums līdz'), d.until],
            [x('What counts', 'Что учитывается', 'Ko ņem vērā'), x('A check that passes now, and the record of earlier checks', 'Проверка, которая проходит сейчас, и история прежних проверок', 'Pārbaude, kas izdodas tagad, un iepriekšējo pārbaužu vēsture')],
            [x('Your next step', 'Ваш следующий шаг', 'Jūsu nākamais solis'), x('Prove the domain again. A passing check is your evidence.', 'Подтвердите домен заново. Успешная проверка — ваше доказательство.', 'Pierādiet domēnu vēlreiz. Veiksmīga pārbaude ir jūsu pierādījums.')],
            [lastConfirmed, d.yesterday],
            holder,
            [t.presents, t.notConfirmed],
            [connectionsOf, t.notEnded],
          ],
        },
      ],
      acts: { reprove, report: { text: x('Report abuse', 'Сообщить о нарушении', 'Ziņot par pārkāpumu'), kind: 'quiet' } },
    }),
    empty: () => ({
      title,
      blocks: [
        {
          kind: 'empty',
          title: x('No publisher yet', 'Издателей пока нет', 'Izdevēju vēl nav'),
          text: x(
            'A publisher is the domain a build comes from. The first one appears when you register an agent and name its publisher.',
            'Издатель — это домен, с которого приходит сборка. Первый появится, когда вы зарегистрируете агента и назовёте его издателя.',
            'Izdevējs ir domēns, no kura nāk būvējums. Pirmais parādās, kad reģistrējat aģentu un nosaucat tā izdevēju.',
          ),
        },
      ],
      acts: { register: { text: x('Register an agent', 'Зарегистрировать агента', 'Reģistrēt aģentu'), kind: 'primary' }, prove: { text: t.proveDomain, kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const publicCard: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const crumb = agent.name;
  const title = x('Public card', 'Публичная карточка', 'Publiskā kartīte');
  const search = x('Public search', 'Публичный поиск', 'Publiskā meklēšana');
  // The card itself, as the directory draws it: the name, what the agent does, and two facts that keep their own rings.
  const card: Block[] = [
    { kind: 'head', text: x('The card as the directory shows it', 'Карточка так, как её показывает каталог', 'Kartīte tā, kā to rāda katalogs') },
    {
      kind: 'axes',
      items: [
        [x('Name', 'Имя', 'Nosaukums'), agent.name],
        [x('What it does', 'Что он делает', 'Ko tas dara'), t.does],
        [t.cols.publisher, { text: x(`${agent.publisher}, domain confirmed`, `${agent.publisher}, домен подтверждён`, `${agent.publisher}, domēns apstiprināts`), tone: 'held' }],
        [t.cols.version, { text: t.unverified, tone: 'open', note: x('declared by the owner, 14 Dec 2026', 'заявил владелец, 14 декабря 2026', 'deklarēja īpašnieks 2026. gada 14. decembrī') }],
      ],
    },
  ];
  const offCard: Cell = { text: x('Not on the card', 'На карточке нет', 'Kartītē nav'), withheld: true };
  const guess = x(
    'A service that already receives this publisher and version may guess that its member is Atlas',
    'Сервис, который уже получает этого издателя и версию, может догадаться, что его участник — Atlas',
    'Pakalpojums, kas jau saņem šo izdevēju un versiju, var nojaust, ka tā dalībnieks ir Atlas',
  );
  // The card before the decision. top: the message of a publication that was not sent.
  const preview = (top?: Block[]): AppSpec => ({
    title: x('Preview of the public card', 'Предпросмотр публичной карточки', 'Publiskās kartītes priekšskatījums'),
    crumb,
    lead: top
      ? x(
          'Whether these four fields are public already is not known. Publish them again, or take the card back.',
          'Неизвестно, опубликованы ли уже эти четыре поля. Опубликуйте их ещё раз или отзовите карточку.',
          'Nav zināms, vai šie četri lauki jau ir publiski. Publicējiet tos vēlreiz vai atsauciet kartīti.',
        )
      : x(
          'These four fields are everything the public would see. Nothing is published until you decide.',
          'Эти четыре поля — всё, что увидит публика. Пока вы не решили, ничего не опубликовано.',
          'Šie četri lauki ir viss, ko redzētu publika. Kamēr neesat izlēmis, nekas netiek publicēts.',
        ),
    top,
    blocks: [
      ...card,
      {
        kind: 'facts',
        rows: [
          [
            x('Never public', 'Никогда не публикуется', 'Nekad nav publisks'),
            {
              text: x(
                'The name of the owner, the identifier, the connections and the names at services, the installations and keys, the history',
                'Имя владельца, идентификатор, подключения и имена в сервисах, установки и ключи, история',
                'Īpašnieka vārds, identifikators, savienojumi un vārdi pakalpojumos, instalācijas un atslēgas, vēsture',
              ),
              withheld: true,
            },
          ],
          [x('What publishing makes possible', 'Что становится возможным после публикации', 'Ko publicēšana padara iespējamu'), guess],
        ],
      },
    ],
    acts: {
      publish: {
        text: top ? sendAgain(locale) : x('Publish the card', 'Опубликовать карточку', 'Publicēt kartīti'),
        says: x(
          'These four fields become public and searchable. You can unpublish the card later.',
          'Эти четыре поля становятся публичными и доступными в поиске. Позже карточку можно снять с публикации.',
          'Šie četri lauki kļūst publiski un atrodami meklēšanā. Vēlāk kartīti var noņemt no publikācijas.',
        ),
      },
      ...(top
        ? {
            withdraw: {
              text: x('Take the card back', 'Отозвать карточку', 'Atsaukt kartīti'),
              says: x('If it was published, it is unpublished.', 'Если она опубликована, она снимается с публикации.', 'Ja tā ir publicēta, tā tiek noņemta no publikācijas.'),
            },
          }
        : {
            cancel: {
              text: x('Keep it private', 'Оставить закрытым', 'Atstāt privātu'),
              says: x('Nothing is published. Atlas stays out of public search.', 'Ничего не публикуется. Atlas не появляется в публичном поиске.', 'Nekas netiek publicēts. Atlas neparādās publiskajā meklēšanā.'),
            },
          }),
    },
  });
  const ended = clock(locale, '14:25');
  // The card while it is not public. by: whose decision that is.
  const closed = (by: string, lead: string): AppSpec => ({
    title,
    crumb,
    lead,
    blocks: [
      {
        kind: 'facts',
        rows: [
          [title, { text: x('Off', 'Выключена', 'Izslēgta'), tone: 'open' }],
          [search, x('Atlas is not listed', 'Atlas не показывается', 'Atlas netiek rādīts')],
          [x('Set by', 'Кем задано', 'Kas iestatīja'), by],
          [t.cols.connections, x('Managed apart from the card', 'Управляются отдельно от карточки', 'Tiek pārvaldīti atsevišķi no kartītes')],
        ],
      },
    ],
    acts: { preview: { text: x('Preview a card', 'Показать предпросмотр', 'Priekšskatīt kartīti'), kind: 'quiet' }, back: { text: t.backAtlas, kind: 'plain' } },
  });
  const states: Record<string, () => AppSpec> = {
    off: () =>
      closed(
        x('The default. You have never published a card.', 'По умолчанию. Вы ещё не публиковали карточку.', 'Noklusējums. Jūs vēl neesat publicējis kartīti.'),
        x(
          'Atlas has no public card, so nothing about it is public. A card is voluntary: every connection works without one.',
          'У Atlas нет публичной карточки, поэтому о нём ничего не опубликовано. Карточка добровольна: все подключения работают и без неё.',
          'Atlas nav publiskas kartītes, tāpēc par to nekas nav publisks. Kartīte ir brīvprātīga: visi savienojumi darbojas arī bez tās.',
        ),
      ),
    'off-again': () =>
      closed(
        x(`You, ${ended}. The card had been public since ${d.now}.`, `Вы, ${ended}. Карточка была публичной с ${d.now}.`, `Jūs, ${ended}. Kartīte bija publiska kopš ${d.now}.`),
        x(
          'The card of Atlas is off again. Copies made while it was public may still exist elsewhere.',
          'Карточка Atlas снова выключена. Копии, сделанные за время публикации, могли где-то сохраниться.',
          'Atlas kartīte atkal ir izslēgta. Kopijas, kas veiktas publicēšanas laikā, citur var būt saglabājušās.',
        ),
      ),
    preview: () => ({ ...preview(), events: { 'not-sent': silence(locale) } }),
    'publish-not-sent': () => preview(unsent(locale, w.pair, false)),
    // Taken back after the answer to the publication was lost: the card is off now, and what happened before is not claimed.
    'publish-withdrawn': () => ({
      title: x('The card is taken back', 'Карточка отозвана', 'Kartīte ir atsaukta'),
      crumb,
      lead: x(
        'Your withdrawal is recorded, and the card is off now. It is not known whether it was public for a short time before.',
        'Ваш отзыв записан, сейчас карточка выключена. Была ли она до этого недолго публичной, неизвестно.',
        'Jūsu atsaukums ir ierakstīts, un kartīte tagad ir izslēgta. Vai tā pirms tam īsu brīdi bija publiska, nav zināms.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Taken back', 'Отозвана', 'Atsaukta'), clock(locale, '14:12')],
            [title, { text: x('Off', 'Выключена', 'Izslēgta'), tone: 'open' }],
            [x('Copies', 'Копии', 'Kopijas'), x('If it was public, copies made then may still exist elsewhere', 'Если она была публичной, сделанные тогда копии могли где-то сохраниться', 'Ja tā bija publiska, tobrīd veiktās kopijas citur var būt saglabājušās')],
          ],
        },
      ],
      acts: { preview: { text: x('Preview a card', 'Показать предпросмотр', 'Priekšskatīt kartīti'), kind: 'quiet' } },
    }),
    published: () => ({
      title: x('The card is public', 'Карточка опубликована', 'Kartīte ir publiska'),
      crumb,
      lead: x(
        'Four fields of Atlas are public. The card lists no connection and carries no identifier of Atlas.',
        'Публичны четыре поля Atlas. На карточке нет ни списка подключений, ни идентификатора Atlas.',
        'Publiski ir četri Atlas lauki. Kartītē nav ne savienojumu saraksta, ne Atlas identifikatora.',
      ),
      blocks: [
        ...card,
        {
          kind: 'facts',
          rows: [
            [x('Published', 'Опубликована', 'Publicēta'), d.now],
            [t.cols.connections, offCard],
            [t.cols.id, offCard],
            [x('What a service can match', 'Что может сопоставить сервис', 'Ko pakalpojums var salīdzināt'), x(`The publisher and the version, which it already receives. ${guess}.`, `Издателя и версию, которые он и так получает. ${guess}.`, `Izdevēju un versiju, ko tas jau saņem. ${guess}.`)],
          ],
        },
      ],
      acts: {
        unpublish: { text: x('Unpublish the card', 'Снять с публикации', 'Noņemt no publikācijas'), kind: 'quiet' },
        directory: { text: x('Open in the directory', 'Открыть в каталоге', 'Atvērt katalogā'), kind: 'plain' },
        back: { text: t.backAtlas, kind: 'plain' },
      },
    }),
    unpublished: () => ({
      title: x('The card was unpublished', 'Карточка снята с публикации', 'Kartīte noņemta no publikācijas'),
      crumb,
      lead: x(
        'Atlas is out of public search. Unpublishing touches no connection: each of the four stays under its own policy.',
        'Atlas убран из публичного поиска. Снятие с публикации не затрагивает подключения: каждое из четырёх остаётся под своей политикой.',
        'Atlas ir izņemts no publiskās meklēšanas. Noņemšana no publikācijas neskar savienojumus: katrs no četriem paliek savā politikā.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Unpublished', 'Снята', 'Noņemta'), ended],
            [search, { text: x('Not listed', 'Не показывается', 'Netiek rādīts'), tone: 'over' }],
            [x('Copies made while it was public', 'Копии, сделанные за время публикации', 'Kopijas, kas veiktas publicēšanas laikā'), x('Not removed by this', 'Этим не удаляются', 'Ar šo netiek dzēstas')],
          ],
        },
        t.linked(x('4 connections, not affected', '4 подключения, не затронуты', '4 savienojumi, nav skarti')),
      ],
      acts: { back: { text: x('Back to the card', 'К карточке', 'Atpakaļ pie kartītes'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

export const d10: Record<string, Entry> = {
  'D10-AGENT': { build: agentCard, frame: 'console', nav: 'agents', base: 'overview', noun: ['the agent', 'агент', 'aģents'], part: ['The last action at each service', 'последнее действие в каждом сервисе', 'pēdējā darbība katrā pakalpojumā'] },
  'D10-PASSPORT': { build: pass, frame: 'console', nav: 'agents', base: 'owner-view', noun: ['the passport', 'паспорт', 'pase'], part: ['The time of the last presentation', 'время последнего предъявления', 'pēdējās uzrādīšanas laiks'] },
  'D10-INSTANCES': { build: instances, frame: 'console', nav: 'agents', base: 'list', noun: ['the installations', 'установки', 'instalācijas'], part: ['The last sign-in of each installation', 'последний вход каждой установки', 'katras instalācijas pēdējā pierakstīšanās'] },
  'D10-VERSIONS': { build: versions, frame: 'console', nav: 'agents', base: 'history', noun: ['the versions', 'версии', 'versijas'], part: ['The confirmation of each build by its source', 'подтверждение каждой сборки источником', 'katra būvējuma apstiprinājums no avota'] },
  'D10-TRANSFER': {
    build: transfer,
    frame: 'console',
    nav: 'agents',
    base: 'start',
    noun: ['the transfer', 'передача', 'nodošana'],
    part: ['The earlier transfer offers', 'прежние предложения передачи', 'iepriekšējie nodošanas piedāvājumi'],
    says: { stale: ['The offer may have been decided since this was loaded. Refresh before you send anything.', 'С момента загрузки по предложению могли принять решение. Обновите страницу, прежде чем что-то отправлять.', 'Kopš ielādes par piedāvājumu var būt izlemts. Atsvaidziniet, pirms kaut ko sūtāt.'] },
  },
  'D10-PUBLISHERS': { build: publishers, frame: 'console', nav: 'publishers', base: 'list', noun: ['the publishers', 'издатели', 'izdevēji'], part: ['The last check of each domain', 'последняя проверка каждого домена', 'katra domēna pēdējā pārbaude'] },
  'D10-CARD': { build: publicCard, frame: 'console', nav: 'agents', base: 'off', noun: ['the public card', 'публичная карточка', 'publiskā kartīte'], part: ['The history of the card', 'история карточки', 'kartītes vēsture'] },
};
