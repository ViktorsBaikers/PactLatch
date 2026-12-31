// D10: the agent's card, its passport, its instances and versions, the transfer of ownership, publishers and the public card.
// Every name, key, record and moment is fictional.
import { SITES, SITE_IDS, agent, type Locale, type Right, type Site, type SiteId } from '../../system/shared/fixture';
import { say3, type Block, type Cell } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Three } from '../spec';
import { PEOPLE, standard, trace, when } from './common';

type Rows = [string, Cell | Cell[]][];
export const KEY = { laptop: 'SHA256:4f9a…c21e', server: 'SHA256:b07d…e3a9', next: 'SHA256:d3c8…0b6f' };
const BUILD = 'sha256:9c1e…7ab2';
const RECORD = { host: '_pactlatch.fernhill.example', value: 'pactlatch-domain-verification=pl_dv_8c2f4a71', file: 'https://fernhill.example/.well-known/pactlatch-domain.txt' };
const MAIL = 'noor@haddad.example';
const AT: Record<Locale, number> = { en: 0, ru: 1, lv: 2 };

// The one name of the local role a service gives an agent, on every screen of D10, D11 and D16.
export const AGENT_ROLE: Three = ['Agent member', 'Участник-агент', 'Dalībnieks aģents'];
export const agentRole = (locale: Locale) => AGENT_ROLE[AT[locale]];
// One clock: another minute of 29 Dec 2026, written the way the frame writes "now".
export const clock = (locale: Locale, time: string) => when(locale).now.replace('14:10', time);

// What a service receives about Atlas: the same five facts in the same order on the passport, in the consent to a registration and in the sandbox.
// detail: why each one is asked and where it comes from.
export const disclosed = (locale: Locale, site: Site, detail = false): Rows => {
  const x = say3(locale);
  const about = (why: string, from: string): Cell[] =>
    detail ? [{ text: '', note: `${x('Purpose', 'Цель', 'Mērķis')}: ${why}` }, { text: '', note: `${x('Source', 'Источник', 'Avots')}: ${from}` }] : [];
  return [
    [
      x('Name for this service', 'Имя для этого сервиса', 'Vārds šim pakalpojumam'),
      [
        { text: site.link, code: true },
        ...about(
          x('to recognize Atlas at its next sign-in', 'узнавать Atlas при следующем входе', 'atpazīt Atlas nākamajā pierakstīšanās reizē'),
          x('made by PactLatch for this service', 'создано PactLatch для этого сервиса', 'PactLatch izveidots šim pakalpojumam'),
        ),
      ],
    ],
    [
      x('Mark', 'Отметка', 'Atzīme'),
      [
        { text: x('Marked as an agent', 'Отмечен как агент', 'Atzīmēts kā aģents'), tone: 'held' },
        ...about(
          x('to tell an agent from a person', 'отличать агента от человека', 'atšķirt aģentu no cilvēka'),
          x('the registration of the agent', 'регистрация агента', 'aģenta reģistrācija'),
        ),
      ],
    ],
    [
      x('Owner', 'Владелец', 'Īpašnieks'),
      [
        { text: x('Owner confirmed', 'Владелец подтверждён', 'Īpašnieks apstiprināts'), tone: 'held' },
        ...about(
          x('to know that a person answers for the agent', 'знать, что за агента отвечает человек', 'zināt, ka par aģentu atbild cilvēks'),
          x('the PactLatch check of the owner', 'проверка владельца в PactLatch', 'PactLatch īpašnieka pārbaude'),
        ),
      ],
    ],
    [
      x('Publisher', 'Издатель', 'Izdevējs'),
      [
        { text: agent.publisher, code: true },
        { text: x('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'), tone: 'held' },
        ...about(
          x('to show who built the agent', 'показать, кто собрал агента', 'parādīt, kas izveidoja aģentu'),
          x('the domain proof of the publisher', 'подтверждение домена издателя', 'izdevēja domēna pierādījums'),
        ),
      ],
    ],
    [
      x('Version', 'Версия', 'Versija'),
      [
        { text: x('2.1, not verified', '2.1, не проверена', '2.1, nav pārbaudīta'), tone: 'open' },
        ...about(
          x('to apply its rules for this build', 'применять свои правила к этой сборке', 'piemērot savus noteikumus šim būvējumam'),
          x('declared by the owner', 'заявлено владельцем', 'īpašnieka deklarēts'),
        ),
      ],
    ],
  ];
};
// What no service receives, said once.
export const withheld = (locale: Locale, name: string): [string, Cell] => {
  const x = say3(locale);
  return [
    x(`${name} never receives`, `${name} никогда не получает`, `${name} nekad nesaņem`),
    {
      text: x(
        "The owner's name, the identifier of Atlas, its instances and keys, its other connections, its history elsewhere",
        'Имя владельца, идентификатор Atlas, его экземпляры и ключи, другие подключения, историю в других сервисах',
        'Īpašnieka vārdu, Atlas identifikatoru, tā eksemplārus un atslēgas, citus savienojumus, vēsturi citur',
      ),
      withheld: true,
    },
  ];
};
// A write that did not go through: nothing was sent, what was entered is kept, and the same button sends it again.
export const unsent = (locale: Locale, pair: string, title: string): Block[] => {
  const x = say3(locale);
  return [
    {
      kind: 'notice',
      alert: true,
      title,
      text: x(
        'PactLatch did not answer in 10 seconds, so nothing was sent and nothing changed. What you entered is kept: send it again.',
        'PactLatch не ответил за 10 секунд, поэтому ничего не отправлено и ничего не изменилось. Введённое сохранено: отправьте ещё раз.',
        'PactLatch neatbildēja 10 sekunžu laikā, tāpēc nekas nav nosūtīts un nekas nav mainījies. Ievadītais ir saglabāts: sūtiet vēlreiz.',
      ),
    },
    { kind: 'facts', rows: [[standard(locale).error.trace, { text: trace(pair), code: true }]] },
  ];
};

const words = (locale: Locale) => {
  const x = say3(locale);
  const right: Record<Right, string> = {
    read: x('read', 'чтение', 'lasīšana'),
    draft: x('draft', 'черновики', 'melnraksti'),
    publish: x('publish', 'публикация', 'publicēšana'),
    search: x('search', 'поиск', 'meklēšana'),
    reserve: x('reserve', 'бронирование', 'rezervēšana'),
    browse: x('browse', 'просмотр', 'pārlūkošana'),
    order: x('order', 'заказы', 'pasūtīšana'),
  };
  const cols = {
    agent: x('Agent', 'Агент', 'Aģents'),
    ownership: x('Ownership', 'Владение', 'Īpašumtiesības'),
    owner: x('Owner', 'Владелец', 'Īpašnieks'),
    publisher: x('Publisher', 'Издатель', 'Izdevējs'),
    version: x('Version', 'Версия', 'Versija'),
    instance: x('Instance', 'Экземпляр', 'Eksemplārs'),
    instances: x('Instances', 'Экземпляры', 'Eksemplāri'),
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
  // The revocation of Atlas and every other stop of this group happen at 12:00 EET; the forum is checked a minute later.
  const at = { stop: clock(locale, '12:00'), check: clock(locale, '12:01'), sent: clock(locale, '11:59') };
  const sentAlready = x('Requests already sent', 'Уже отправленные запросы', 'Jau nosūtītie pieprasījumi');
  const notRecalled = x(
    'Not promised. A request a service already received is settled by that service.',
    'Не обещана. Запрос, который сервис уже получил, завершает сам сервис.',
    'Netiek solīta. Pieprasījumu, ko pakalpojums jau saņēmis, nokārto pats pakalpojums.',
  );
  const cancellation = x('Cancellation', 'Отмена', 'Atcelšana');
  const kept = x('Kept', 'Сохраняется', 'Saglabājas');
  const told = (id: SiteId, en: string, ru: string, lv: string): [string, string] => [
    SITES[id].name,
    x(`Is told to ${en} ${SITES[id].link}. It confirms on its own.`, `Получает указание ${ru} ${SITES[id].link}. Подтверждает это сам.`, `Saņem norādi ${lv} ${SITES[id].link}. To apstiprina pats.`),
  ];
  return {
    cols,
    right,
    at,
    kept,
    sentAlready,
    notRecalled,
    cancellation,
    rightsOf: (id: SiteId) => SITES[id].granted.map((each) => right[each]).join(', '),
    laptop: x('Laptop', 'Ноутбук', 'Klēpjdators'),
    server: x('Server', 'Сервер', 'Serveris'),
    test: x('Test environment', 'Тестовая среда', 'Testa vide'),
    active: x('Active', 'Активен', 'Aktīvs'),
    paused: x('Paused', 'Приостановлен', 'Apturēts'),
    none: x('None', 'Нет', 'Nav'),
    unknown: x('Unknown', 'Неизвестен', 'Nezināms'),
    ownerOk: x('Owner confirmed', 'Владелец подтверждён', 'Īpašnieks apstiprināts'),
    domainOk: x('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'),
    unverified: x('2.1, not verified', '2.1, не проверена', '2.1, nav pārbaudīta'),
    whileConnected: x('While the connection lasts', 'Пока действует подключение', 'Kamēr pastāv savienojums'),
    ownerName: x('Name of the owner', 'Имя владельца', 'Īpašnieka vārds'),
    does: x('Books travel and drafts forum replies.', 'Бронирует поездки и готовит ответы на форуме.', 'Rezervē ceļojumus un sagatavo foruma atbildes.'),
    dnsTxt: x('DNS TXT record', 'Запись DNS TXT', 'DNS TXT ieraksts'),
    wellKnown: x('File at a well-known address', 'Файл по известному адресу', 'Fails adresē /.well-known/pactlatch-domain.txt'),
    proveDomain: x('Prove a domain', 'Подтвердить домен', 'Pierādīt domēnu'),
    proveAgain: x('Prove the domain again', 'Подтвердить домен заново', 'Pierādīt domēnu vēlreiz'),
    backAtlas: x('Back to Atlas', 'Назад к Atlas', 'Atpakaļ pie Atlas'),
    nothingChanges: x('Nothing changes.', 'Ничего не меняется.', 'Nekas nemainās.'),
    presents: x('PactLatch now presents', 'PactLatch теперь предъявляет', 'PactLatch tagad uzrāda'),
    notConfirmed: x('Publisher not confirmed', 'Издатель не подтверждён', 'Izdevējs nav apstiprināts'),
    notEnded: x('Not ended by this. Each service applies its own policy.', 'Этим не прекращаются. Каждый сервис применяет свою политику.', 'Ar šo netiek izbeigti. Katrs pakalpojums piemēro savu politiku.'),
    // The three connections as any reader of the cabinet sees them: the service, its own name for Atlas, the state.
    linked: (caption: string): Block => ({
      kind: 'table',
      caption,
      head: [cols.service, cols.nameThere, cols.state],
      rows: SITE_IDS.map((id): { cells: Cell[] } => ({ cells: [SITES[id].name, { text: SITES[id].link, code: true }, { text: working, tone: 'lit' }] })),
    }),
    // What a confirmation lists before a pause and before a final stop: PactLatch acts at once, each service is told and confirms on its own, and what was sent is not recalled.
    pauseEnds: (): [string, string][] => [
      ['PactLatch', x('Issues Atlas no new passport and no new grant from this moment', 'С этого момента не выдаёт Atlas новых паспортов и разрешений', 'No šī brīža neizdod Atlas jaunas pases un atļaujas')],
      ...SITE_IDS.map((id) => told(id, 'refuse new actions of', 'не принимать новые действия', 'nepieņemt jaunas darbības no')),
      [sentAlready, x('Not canceled by a pause. Their outcome is established with the service.', 'Пауза их не отменяет. Их исход выясняется у сервиса.', 'Apturēšana tos neatceļ. To iznākums tiek noskaidrots pie pakalpojuma.')],
      [x('Rights and consents', 'Права и согласия', 'Tiesības un piekrišanas'), x('Kept, in force again after you resume', 'Сохраняются, снова действуют после возобновления', 'Saglabājas, atkal ir spēkā pēc atsākšanas')],
      [cols.history, kept],
    ],
    revokeEnds: (first: [string, string]): [string, string][] => [
      first,
      ...SITE_IDS.map((id) => told(id, 'end the access of', 'прекратить доступ', 'izbeigt piekļuvi vārdam')),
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
    // What reaches other parties is told in three parts and never as one fact: what PactLatch stopped, what each service confirmed, what was already sent.
    reach: (stopped: Rows, forum: string, sent: Rows, stop = at.stop, check = at.check): Block[] => [
      { kind: 'head', text: x('Stopped at PactLatch', 'Остановлено в PactLatch', 'Apturēts PactLatch') },
      { kind: 'facts', rows: stopped },
      { kind: 'head', text: x('Confirmed by each service', 'Что подтвердил каждый сервис', 'Ko apstiprināja katrs pakalpojums') },
      {
        kind: 'sites',
        label: x('Confirmations by service', 'Подтверждения по сервисам', 'Apstiprinājumi pa pakalpojumiem'),
        said: x('Confirmed at 1 of 3 sites', 'Подтверждено на 1 из 3 сайтов', 'Apstiprināts 1 no 3 vietnēm'),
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
      },
      { kind: 'head', text: x('Already sent', 'Уже отправлено', 'Jau nosūtīts') },
      { kind: 'facts', rows: sent },
    ],
  };
};

const agentCard: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const title = agent.name;
  const lead = x(
    `${PEOPLE.owner} owns Atlas in the test environment. It has access at three services and nowhere else.`,
    `Владелец Atlas — ${PEOPLE.owner}, среда тестовая. Доступ у агента есть в трёх сервисах и больше нигде.`,
    `Atlas īpašnieks ir ${PEOPLE.owner}, vide ir testa. Aģentam ir piekļuve trim pakalpojumiem un nekur citur.`,
  );
  // Five facts that are never one mark: who owns it, who built it, which build, where it runs, where it has access.
  const marks = (instances: Cell, connections: Cell): [string, Cell][] => [
    [t.cols.ownership, { text: x('Confirmed', 'Подтверждено', 'Apstiprinātas'), tone: 'held' }],
    [t.cols.publisher, { text: t.domainOk, tone: 'held' }],
    [t.cols.version, { text: t.unverified, tone: 'open' }],
    [t.cols.instances, instances],
    [t.cols.connections, connections],
  ];
  const running: Cell = { text: x('1 active, 1 paused', '1 активен, 1 приостановлен', '1 aktīvs, 1 apturēts'), tone: 'lit' };
  const live = marks(running, { text: x('3 services', '3 сервиса', '3 pakalpojumi'), tone: 'lit' });
  const by: Cell = { text: t.at.stop, note: PEOPLE.owner };
  const stateRow = x('State', 'Состояние', 'Stāvoklis');
  const consents = x('Rights and consents', 'Права и согласия', 'Tiesības un piekrišanas');
  const passports = x('New passports', 'Новые паспорта', 'Jaunas pases');
  const acted: Record<SiteId, string> = { forum: d.earlier, hotel: t.at.sent, shop: d.yesterday };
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
        caption: x('2 instances, each with its own key', '2 экземпляра, у каждого свой ключ', '2 eksemplāri, katram sava atslēga'),
        head: [t.cols.instance, t.cols.state, t.cols.key],
        rows: [
          { cells: [t.laptop, { text: t.active, tone: 'lit' }, { text: KEY.laptop, code: true }] },
          { cells: [t.server, { text: t.paused, tone: 'open' }, { text: KEY.server, code: true }] },
        ],
      },
      { kind: 'head', text: t.cols.connections },
      {
        kind: 'table',
        caption: x('3 connections, each under its own name', '3 подключения, каждое под своим именем', '3 savienojumi, katrs ar savu vārdu'),
        head: [t.cols.service, t.cols.nameThere, t.cols.rights, t.cols.state, x('Last action', 'Последнее действие', 'Pēdējā darbība')],
        rows: SITE_IDS.map((id): { cells: Cell[] } => {
          const refused = SITES[id].requested.filter((each) => !SITES[id].granted.includes(each)).map((each) => t.right[each]).join(', ');
          return {
            cells: [
              SITES[id].name,
              { text: SITES[id].link, code: true },
              { text: t.rightsOf(id), note: refused ? x(`not granted: ${refused}`, `не выдано: ${refused}`, `nav piešķirts: ${refused}`) : undefined },
              { text: x('Active', 'Активно', 'Aktīvs'), tone: 'lit' },
              { text: acted[id], part: true },
            ],
          };
        }),
      },
    ];
  };
  const states: Record<string, () => AppSpec> = {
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
    'no-access': () => ({
      title,
      lead: x(
        'The identity of Atlas is confirmed, and it has no connection yet. A confirmed identity is not permission to read, write or pay anywhere.',
        'Идентичность Atlas подтверждена, подключений пока нет. Подтверждённая идентичность не даёт права где-либо читать, писать или платить.',
        'Atlas identitāte ir apstiprināta, savienojumu vēl nav. Apstiprināta identitāte nedod atļauju kaut kur lasīt, rakstīt vai maksāt.',
      ),
      marks: marks(running, { text: x('No access', 'Доступа нет', 'Piekļuves nav'), tone: 'open' }),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [stateRow, { text: t.active, tone: 'lit' }],
            [x('Access to services', 'Доступ к сервисам', 'Piekļuve pakalpojumiem'), t.none],
            [x('Rights to write or pay', 'Права писать или платить', 'Tiesības rakstīt vai maksāt'), t.none],
            [x('What gives access', 'Что даёт доступ', 'Kas dod piekļuvi'), x('Your consent to one service, for the rights it asks', 'Ваше согласие одному сервису на права, которые он просит', 'Jūsu piekrišana vienam pakalpojumam par tā prasītajām tiesībām')],
          ],
        },
      ],
      acts: { 'choose-service': { text: x('Choose a service', 'Выбрать сервис', 'Izvēlēties pakalpojumu'), kind: 'primary' } },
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
            'PactLatch stops issuing to Atlas now and tells the three services. You see each confirmation next, and you resume Atlas yourself.',
            'PactLatch сразу перестаёт выдавать что-либо Atlas и сообщает трём сервисам. Дальше вы увидите каждое подтверждение, а возобновляете работу сами.',
            'PactLatch uzreiz pārstāj izdot Atlas jebko un paziņo trim pakalpojumiem. Tālāk redzēsiet katru apstiprinājumu, un darbu atsākat pats.',
          ),
        },
        cancel: { text: x('Keep Atlas active', 'Оставить активным', 'Atstāt aktīvu'), says: t.nothingChanges, focus: true },
      },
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
            [x('The re-check', 'Повторная проверка', 'Atkārtotā pārbaude'), x('Confirms the owner and the key of each instance again', 'Заново подтверждает владельца и ключ каждого экземпляра', 'No jauna apstiprina īpašnieku un katra eksemplāra atslēgu')],
          ],
        },
        ...t.reach(
          [
            [passports, x('Not issued', 'Не выдаются', 'Netiek izdotas')],
            [x('New grants', 'Новые разрешения', 'Jaunas atļaujas'), x('Not given', 'Не выдаются', 'Netiek dotas')],
            [consents, x('Kept, not in force', 'Сохранены, не действуют', 'Saglabātas, nav spēkā')],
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
          'This cannot be undone. To stop Atlas for a while, pause it instead.',
          'Это нельзя отменить. Чтобы остановить Atlas на время, используйте паузу.',
          'Šo darbību nevar atcelt. Lai apturētu Atlas uz laiku, izmantojiet apturēšanu.',
        ),
        ends: [
          [x('Scope', 'Что отзывается', 'Tvērums'), x('The agent, 2 instances, 3 connections', 'Агент, 2 экземпляра, 3 подключения', 'Aģents, 2 eksemplāri, 3 savienojumi')],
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
        cancel: { text: x('Keep Atlas', 'Оставить Atlas', 'Paturēt Atlas'), says: x('Nothing changes. Atlas stays active.', 'Ничего не меняется. Atlas остаётся активным.', 'Nekas nemainās. Atlas paliek aktīvs.'), focus: true },
      },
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
        [t.cols.version, { text: x('2.1, declared', '2.1, заявлена', '2.1, deklarēta'), tone: 'open' }],
        [t.cols.instances, { text: x('None yet', 'Пока нет', 'Vēl nav'), tone: 'open' }],
        [t.cols.connections, { text: x('Not possible yet', 'Пока невозможны', 'Vēl nav iespējami'), tone: 'open' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [stateRow, { text: x('Draft, waiting for ownership', 'Черновик, ждёт подтверждения владения', 'Melnraksts, gaida īpašumtiesības'), tone: 'open' }],
            [x('Saved steps', 'Сохранённые шаги', 'Saglabātie soļi'), x('Owner, details, privacy', 'Владелец, сведения, приватность', 'Īpašnieks, ziņas, privātums')],
            [x('Saved', 'Сохранено', 'Saglabāts'), d.earlier],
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
  const back = { text: x('Back to the owner view', 'К виду владельца', 'Atpakaļ uz īpašnieka skatu'), kind: 'quiet' as const };
  const field = x('Field', 'Поле', 'Lauks');
  const purpose = x('Purpose', 'Цель', 'Mērķis');
  const recipient = x('Recipient', 'Получатель', 'Saņēmējs');
  const source = x('Source', 'Источник', 'Avots');
  const given = x('Given', 'Передано', 'Nodots');
  const localName = x('Name for this service', 'Имя для этого сервиса', 'Vārds šim pakalpojumam');
  const grantedRights = x('Granted rights', 'Выданные права', 'Piešķirtās tiesības');
  const presented: Record<SiteId, string> = { forum: d.earlier, hotel: t.at.sent, shop: d.yesterday };
  // Asked and given: the fields the forum was given, then the one it asked for and did not get. The words say which, with no strike.
  const asked = (name: string, said: string): Block => ({
    kind: 'rights',
    label: x(`What ${SITES.forum.name} asked for`, `Что запросил ${SITES.forum.name}`, `Ko prasīja ${SITES.forum.name}`),
    items: [
      { name: localName, said: given },
      { name: x('Confirmation of the owner', 'Подтверждение владельца', 'Īpašnieka apstiprinājums'), said: given },
      { name: x('Publisher and version', 'Издатель и версия', 'Izdevējs un versija'), said: given },
      { name, said },
    ],
  });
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
      [t.cols.connections, { text: x('3, access on', '3, доступ включён', '3, piekļuve ieslēgta'), tone: 'lit' }],
    ],
    blocks: [
      {
        kind: 'facts',
        rows: [
          [x('Name', 'Имя', 'Nosaukums'), agent.name],
          [t.cols.id, { text: agent.id, code: true, note: x('no service receives it', 'сервисы его не получают', 'pakalpojumi to nesaņem') }],
          [t.cols.owner, { text: PEOPLE.owner, note: x('no service receives the name', 'имя сервисы не получают', 'vārdu pakalpojumi nesaņem') }],
          [t.cols.instances, [{ text: x('Laptop, active', 'Ноутбук, активен', 'Klēpjdators, aktīvs'), tone: 'lit' }, { text: x('Server, paused', 'Сервер, приостановлен', 'Serveris, apturēts'), tone: 'open' }]],
          [x('Registered', 'Зарегистрирован', 'Reģistrēts'), d.registered],
        ],
      },
      { kind: 'head', text: t.cols.connections },
      {
        kind: 'table',
        caption: x('3 connections, each under its own name', '3 подключения, каждое под своим именем', '3 savienojumi, katrs ar savu vārdu'),
        head: [t.cols.service, t.cols.nameThere, t.cols.rights, t.cols.state, x('Last presented', 'Последнее предъявление', 'Pēdējā uzrādīšana')],
        rows: SITE_IDS.map((id): { cells: Cell[] } => ({
          cells: [SITES[id].name, { text: SITES[id].link, code: true }, t.rightsOf(id), { text: x('Access on', 'Доступ включён', 'Piekļuve ieslēgta'), tone: 'lit' }, { text: presented[id], part: true }],
        })),
      },
      {
        kind: 'facts',
        rows: [
          [
            x('Pause', 'Пауза', 'Apturēšana'),
            x(
              'Temporary. PactLatch presents Atlas to that service no longer, and the service is told to refuse new actions until you resume.',
              'Временная. PactLatch перестаёт предъявлять Atlas этому сервису, а сервис получает указание не принимать новые действия, пока вы не возобновите доступ.',
              'Īslaicīga. PactLatch vairs neuzrāda Atlas šim pakalpojumam, un pakalpojums saņem norādi nepieņemt jaunas darbības, līdz atsāksiet piekļuvi.',
            ),
          ],
          [
            x('Revoke', 'Отзыв', 'Atsaukšana'),
            x(
              'Final. The consent ends, the service is told to end the access, and connecting again is a new consent. You are asked again first.',
              'Окончательный. Согласие прекращается, сервис получает указание прекратить доступ, а новое подключение — это новое согласие. Сначала вас спросят ещё раз.',
              'Galīga. Piekrišana beidzas, pakalpojums saņem norādi izbeigt piekļuvi, un jauns savienojums ir jauna piekrišana. Vispirms jums pajautās vēlreiz.',
            ),
          ],
        ],
      },
      ...(links
        ? SITE_IDS.map(
            (id): Block => ({
              kind: 'acts',
              links: [
                w.link(`pause-${id}`, x(`Pause ${SITES[id].name}`, `Приостановить: ${SITES[id].name}`, `Apturēt: ${SITES[id].name}`), 'quiet'),
                w.link(`revoke-${id}`, x(`Revoke ${SITES[id].name}`, `Отозвать доступ: ${SITES[id].name}`, `Atsaukt piekļuvi: ${SITES[id].name}`), 'quiet'),
              ],
            }),
          )
        : []),
    ],
  });
  // One connection paused: what PactLatch stopped, what that one service confirmed so far, and what was already sent to it.
  const paused = (id: SiteId): AppSpec => {
    const s = SITES[id];
    const confirmed: Record<SiteId, Cell | Cell[]> = {
      forum: [{ text: x('Verified', 'Проверено', 'Pārbaudīts'), tone: 'held' }, { text: t.at.check, note: x(`new actions of ${s.link} are refused`, `новые действия ${s.link} не принимаются`, `jaunas ${s.link} darbības netiek pieņemtas`) }],
      hotel: [{ text: x('Notice stored, not verified', 'Уведомление сохранено, не проверено', 'Paziņojums saglabāts, nav pārbaudīts'), tone: 'open' }, { text: t.at.stop, note: x('whether it refuses new actions is not known yet', 'принимает ли он новые действия, пока неизвестно', 'vai tas noraida jaunas darbības, vēl nav zināms') }],
      shop: [{ text: x('Offline, no answer', 'Не в сети, ответа нет', 'Bezsaistē, atbildes nav'), tone: 'open' }, x('The notice is sent again when the service returns', 'Уведомление будет отправлено снова, когда сервис вернётся', 'Paziņojums tiks sūtīts vēlreiz, kad pakalpojums atgriezīsies')],
    };
    const none: Rows = [
      [x('Requests in flight', 'Запросы в пути', 'Pieprasījumi ceļā'), x('None found', 'Не найдены', 'Nav atrasti')],
      [t.cancellation, t.notRecalled],
    ];
    return {
      title: x(`Pause of ${s.name}`, `Пауза: ${s.name}`, `Apturēšana: ${s.name}`),
      crumb,
      lead: x(
        `PactLatch presents Atlas to ${s.name} no longer, since ${t.at.stop}. What ${s.name} itself has confirmed is a separate fact.`,
        `PactLatch больше не предъявляет Atlas сервису ${s.name}: с ${t.at.stop}. Что подтвердил сам ${s.name} — отдельный факт.`,
        `PactLatch vairs neuzrāda Atlas pakalpojumam ${s.name}: kopš ${t.at.stop}. Tas, ko apstiprinājis pats ${s.name}, ir atsevišķs fakts.`,
      ),
      blocks: [
        { kind: 'head', text: x('Stopped at PactLatch', 'Остановлено в PactLatch', 'Apturēts PactLatch') },
        {
          kind: 'facts',
          rows: [
            [x(`Passports for ${s.name}`, `Паспорта для ${s.name}`, `Pases pakalpojumam ${s.name}`), { text: x('Not issued', 'Не выдаются', 'Netiek izdotas'), tone: 'open' }],
            [x('Your consent', 'Ваше согласие', 'Jūsu piekrišana'), x('Kept, not in force until you resume', 'Сохранено, не действует, пока вы не возобновите доступ', 'Saglabāta, nav spēkā, līdz atsāksiet piekļuvi')],
            [x('The other two connections', 'Два других подключения', 'Pārējie divi savienojumi'), x('Not touched', 'Не затронуты', 'Nav skarti')],
          ],
        },
        { kind: 'head', text: x(`Confirmed by ${s.name}`, `Что подтвердил ${s.name}`, `Ko apstiprināja ${s.name}`) },
        { kind: 'facts', rows: [[s.name, confirmed[id]]] },
        { kind: 'head', text: x('Already sent', 'Уже отправлено', 'Jau nosūtīts') },
        { kind: 'facts', rows: id === 'hotel' ? t.inFlight(t.laptop) : none },
      ],
      acts: {
        resume: { text: x(`Resume ${s.name}`, `Возобновить: ${s.name}`, `Atsākt: ${s.name}`), kind: 'primary' },
        revoke: { text: x(`Revoke ${s.name}`, `Отозвать доступ: ${s.name}`, `Atsaukt piekļuvi: ${s.name}`), kind: 'quiet' },
      },
    };
  };
  const states: Record<string, () => AppSpec> = {
    'owner-view': () => ({
      ...owned(true),
      acts: {
        'what-the-site-sees': { text: sees('forum'), kind: 'quiet' },
        'stop-all': { text: x('Stop all access', 'Остановить весь доступ', 'Apturēt visu piekļuvi'), kind: 'ink' },
      },
    }),
    'forum-paused': () => paused('forum'),
    'hotel-paused': () => paused('hotel'),
    'shop-paused': () => paused('shop'),
    'stop-all-confirm': () => ({
      ...owned(false),
      dialog: {
        title: x('Stop all access of Atlas?', 'Остановить весь доступ Atlas?', 'Apturēt visu Atlas piekļuvi?'),
        text: x(
          'This ends all three connections and cannot be undone: connecting again is a new consent each time. To stop one service for a while, pause that connection instead.',
          'Это прекращает все три подключения, и отменить это нельзя: новое подключение каждый раз требует нового согласия. Чтобы остановить один сервис на время, приостановите это подключение.',
          'Tas izbeidz visus trīs savienojumus, un to nevar atcelt: jauns savienojums katru reizi ir jauna piekrišana. Lai uz laiku apturētu vienu pakalpojumu, apturiet šo savienojumu.',
        ),
        ends: [
          ...t.revokeEnds(['PactLatch', x('Ends the three consents now and presents Atlas to no service', 'Сразу прекращает три согласия и не предъявляет Atlas ни одному сервису', 'Uzreiz izbeidz trīs piekrišanas un neuzrāda Atlas nevienam pakalpojumam')]),
          [agent.name, x('Stays registered: an identity with no access anywhere', 'Остаётся зарегистрированным: идентичность без доступа где-либо', 'Paliek reģistrēts: identitāte bez piekļuves jebkur')],
        ],
      },
      acts: {
        confirm: {
          text: x('Stop all access', 'Остановить весь доступ', 'Apturēt visu piekļuvi'),
          kind: 'ink',
          says: x(
            'PactLatch stops at once and tells the three services. Each confirms on its own, and you see every confirmation next.',
            'PactLatch останавливает всё сразу и сообщает трём сервисам. Каждый подтверждает это сам, и дальше вы увидите каждое подтверждение.',
            'PactLatch visu aptur uzreiz un paziņo trim pakalpojumiem. Katrs to apstiprina pats, un tālāk redzēsiet katru apstiprinājumu.',
          ),
        },
        cancel: { text: x('Keep the access', 'Оставить доступ', 'Paturēt piekļuvi'), says: t.nothingChanges, focus: true },
      },
    }),
    'recipient-forum': () => ({
      title: sees('forum'),
      crumb,
      bare: true,
      blocks: [{ kind: 'passport', view: 'forum' }],
      acts: { switch: { text: sees('hotel'), kind: 'quiet' }, back },
    }),
    'recipient-hotel': () => ({
      title: sees('hotel'),
      crumb,
      bare: true,
      blocks: [{ kind: 'passport', view: 'hotel' }],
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
        asked(t.ownerName, x('Withheld', 'Не передано', 'Nav nodots')),
        {
          kind: 'facts',
          rows: [
            [x('Withheld fact', 'Скрытый факт', 'Neatklātais fakts'), { text: t.ownerName, withheld: true }],
            [
              x('Reason', 'Причина', 'Iemesls'),
              x(
                'A name would tie Atlas to one person on every service. The forum needs to know that somebody answers for it, not who.',
                'Имя связало бы Atlas с одним человеком во всех сервисах. Форуму нужно знать, что за агента кто-то отвечает, а не кто именно.',
                'Vārds sasaistītu Atlas ar vienu cilvēku visos pakalpojumos. Forumam jāzina, ka par aģentu kāds atbild, nevis kurš tieši.',
              ),
            ],
            [x('Rule', 'Правило', 'Noteikums'), x('No service receives the name of the owner. This is not a setting.', 'Имя владельца не получает ни один сервис. Это не настройка.', 'Īpašnieka vārdu nesaņem neviens pakalpojums. Tas nav iestatījums.')],
            [x('The forum was told', 'Форуму сообщено', 'Forumam paziņots'), x('The field is not available', 'Поле недоступно', 'Lauks nav pieejams')],
          ],
        },
        { kind: 'head', text: x(`Disclosed to ${SITES.forum.name}`, `Раскрыто сервису ${SITES.forum.name}`, `Atklāts pakalpojumam ${SITES.forum.name}`) },
        {
          kind: 'facts',
          rows: [...disclosed(locale, SITES.forum, true), [grantedRights, [t.rightsOf('forum'), { text: '', note: x('until you revoke', 'пока вы не отзовёте', 'līdz atsaucat') }]], [x('Kept by the forum', 'Хранится на форуме', 'Forums glabā'), t.whileConnected], withheld(locale, SITES.forum.name)],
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
        asked(x('Contact address, optional', 'Контактный адрес, необязательно', 'Kontaktadrese, neobligāti'), x('Declined by you', 'Отклонено вами', 'Jūsu noraidīts')),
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
            withheld(locale, SITES.forum.name),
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
      acts: { decide: { text: x('Review the request', 'Рассмотреть запрос', 'Izskatīt pieprasījumu'), kind: 'primary' } },
    }),
    private: () => ({
      title: x('Private profile', 'Закрытый профиль', 'Privāts profils'),
      crumb,
      lead: x(
        'Atlas has no public card. It is still presented to each service you connect, and only to that service.',
        'У Atlas нет публичной карточки. Он всё равно предъявляется каждому подключённому сервису, и только ему.',
        'Atlas nav publiskas kartītes. Tas tāpat tiek uzrādīts katram pievienotajam pakalpojumam, un tikai tam.',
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
        t.linked(x('Presented privately to 3 services', 'Предъявляется частным образом 3 сервисам', 'Privāti uzrādīts 3 pakalpojumiem')),
        { kind: 'facts', rows: [withheld(locale, x('A service', 'Сервис', 'Pakalpojums'))] },
      ],
      acts: { card: { text: x('Open the public card', 'Открыть карточку', 'Atvērt kartīti'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const instances: AppBuild = (state, locale) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const crumb = agent.name;
  const title = t.cols.instances;
  const stop = x('30 Dec 2026, 14:10 EET', '30 декабря 2026, 14:10 EET', '2026. gada 30. decembrī, 14:10 EET');
  const active: Cell = { text: t.active, tone: 'lit' };
  const paused: Cell = { text: t.paused, tone: 'open' };
  const by: Cell = { text: t.at.stop, note: PEOPLE.owner };
  const consents = x('Rights and consents', 'Права и согласия', 'Tiesības un piekrišanas');
  const passports = x('New passports', 'Новые паспорта', 'Jaunas pases');
  const services = x('The 3 services', '3 сервиса', '3 pakalpojumi');
  const removed = x('Removed at the issuer', 'Исключён у эмитента', 'Izslēgta pie emitenta');
  const backToList = { text: x('Back to instances', 'К экземплярам', 'Atpakaļ pie eksemplāriem'), kind: 'quiet' as const };
  // The paused Server has no action of its own in the inventory: its row says how it comes back.
  const held: Cell = {
    text: t.paused,
    tone: 'open',
    note: x('restored only from this state, by the owner, with the same key', 'восстанавливает владелец, только из этого состояния, с тем же ключом', 'atjauno īpašnieks, tikai no šī stāvokļa, ar to pašu atslēgu'),
  };
  // full: the list itself, which also says when each instance last signed in.
  const table = (laptop: Cell, server: Cell, full = false): Block => ({
    kind: 'table',
    caption: x('2 instances', '2 экземпляра', '2 eksemplāri'),
    head: [t.cols.instance, t.cols.state, t.cols.key, ...(full ? [x('Last sign-in', 'Последний вход', 'Pēdējā pierakstīšanās')] : [])],
    rows: [
      {
        cells: [
          { text: t.laptop, note: x('may act at all 3 services', 'может действовать во всех 3 сервисах', 'drīkst darboties visos 3 pakalpojumos') },
          laptop,
          { text: KEY.laptop, code: true },
          ...(full ? [{ text: d.earlier, part: true }] : []),
        ],
      },
      {
        cells: [
          { text: t.server, note: x('may only read at the 3 services', 'в 3 сервисах может только читать', '3 pakalpojumos drīkst tikai lasīt') },
          server,
          { text: KEY.server, code: true },
          ...(full ? [{ text: d.yesterday, part: true }] : []),
        ],
      },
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
    blocks: [table(active, held)],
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
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      ...listed,
      blocks: [table(active, held, true)],
      acts: {
        rotate: { text: x('Rotate the key of Laptop', 'Сменить ключ ноутбука', 'Mainīt klēpjdatora atslēgu'), kind: 'quiet' },
        suspend: { text: x('Pause Laptop', 'Приостановить ноутбук', 'Apturēt klēpjdatoru'), kind: 'quiet' },
        revoke: { text: x('Revoke Laptop', 'Отозвать ноутбук', 'Atsaukt klēpjdatoru'), kind: 'ink' },
        'keys-lost': { text: x('Every key is lost', 'Потеряны все ключи', 'Zaudētas visas atslēgas'), kind: 'plain' },
      },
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
      title: x('Both keys are accepted', 'Принимаются оба ключа', 'Tiek pieņemtas abas atslēgas'),
      crumb,
      lead: x(
        'Laptop proved its new key. The old key is accepted until 30 Dec 2026, 14:10 EET, and after that only the new one.',
        'Ноутбук подтвердил новый ключ. Старый принимается до 30 декабря 2026, 14:10 EET, после этого только новый.',
        'Klēpjdators pierādīja jauno atslēgu. Vecā tiek pieņemta līdz 2026. gada 30. decembrim, 14:10 EET, pēc tam tikai jaunā.',
      ),
      blocks: [keys({ text: x('Accepted', 'Принимается', 'Tiek pieņemta'), tone: 'lit' }, x('Accepted until', 'Принимается до', 'Pieņem līdz'), stop, x('No end date', 'Без срока', 'Bez termiņa'))],
      acts: { back: backToList },
      events: { ended: x('The overlap period ended', 'Период перекрытия закончился', 'Pārklāšanās periods beidzās') },
    }),
    rotated: () => ({
      title: x('The key of Laptop was rotated', 'Ключ ноутбука сменён', 'Klēpjdatora atslēga nomainīta'),
      crumb,
      lead: x(
        `Since ${stop} PactLatch accepts only the new key of Laptop. One of three services has confirmed that sessions under the old key ended.`,
        `С ${stop} PactLatch принимает только новый ключ ноутбука. Завершение сеансов со старым ключом пока подтвердил один сервис из трёх.`,
        `Kopš ${stop} PactLatch pieņem tikai klēpjdatora jauno atslēgu. To, ka sesijas ar veco atslēgu ir beigušās, pagaidām apstiprinājis viens no trim pakalpojumiem.`,
      ),
      blocks: [
        keys({ text: x('Not accepted by PactLatch', 'PactLatch не принимает', 'PactLatch nepieņem'), tone: 'over' }, x('Since', 'С какого момента', 'Kopš kura brīža'), stop, d.now),
        ...t.reach(
          [
            [x('Old key', 'Старый ключ', 'Vecā atslēga'), removed],
            [passports, x('Signed for the new key only', 'Выдаются только для нового ключа', 'Tiek izdotas tikai jaunajai atslēgai')],
            [x('Rights and connections', 'Права и подключения', 'Tiesības un savienojumi'), x('Unchanged', 'Без изменений', 'Bez izmaiņām')],
          ],
          x('Sessions under the old key have ended', 'Сеансы со старым ключом завершены', 'Sesijas ar veco atslēgu ir beigušās'),
          noneInFlight(x('Those a service received under the old key stay as they are. Their outcome is established with that service.', 'Те, что сервис получил со старым ключом, остаются как есть. Их исход выясняется у этого сервиса.', 'Tie, ko pakalpojums saņēma ar veco atslēgu, paliek, kā ir. To iznākums tiek noskaidrots pie šī pakalpojuma.')),
          stop,
          stop.replace('14:10', '14:11'),
        ),
      ],
      acts: { back: backToList },
    }),
    'suspend-confirm': () => ({
      ...listed,
      dialog: {
        title: x('Pause Laptop?', 'Приостановить ноутбук?', 'Apturēt klēpjdatoru?'),
        text: x(
          'A pause is temporary. You restore the instance from its paused state, with the same key.',
          'Пауза временная. Вы восстановите экземпляр из приостановленного состояния, с тем же ключом.',
          'Apturēšana ir īslaicīga. Eksemplāru atjaunosiet no apturētā stāvokļa, ar to pašu atslēgu.',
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
        table(paused, held),
        ...t.reach(
          [
            [x('Paused', 'Приостановлен', 'Apturēts'), by],
            [t.cols.key, x('Kept, refused by PactLatch while paused', 'Сохранён, PactLatch не принимает его на время паузы', 'Saglabāta, PactLatch to apturēšanas laikā nepieņem')],
            [t.server, x('Not touched: it was paused before', 'Не затронут: был приостановлен раньше', 'Nav skarts: tas bija apturēts jau iepriekš')],
            [x('Restore', 'Восстановление', 'Atjaunošana'), x('From this state only, with the same key. A revoked instance never returns.', 'Только из этого состояния, с тем же ключом. Отозванный экземпляр не возвращается.', 'Tikai no šī stāvokļa, ar to pašu atslēgu. Atsaukts eksemplārs neatgriežas.')],
          ],
          x('Sessions of Laptop are refused', 'Сеансы ноутбука не принимаются', 'Klēpjdatora sesijas netiek pieņemtas'),
          t.inFlight(t.laptop),
        ),
      ],
      acts: { restore: { text: x('Restore Laptop', 'Восстановить ноутбук', 'Atjaunot klēpjdatoru'), kind: 'primary' } },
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
              `One request to reserve a stay at Hotel Linden, sent at ${t.at.sent}. It is not canceled by this: its outcome is established with the hotel.`,
              `Один запрос на бронирование в Hotel Linden, отправлен ${t.at.sent}. Этим он не отменяется: его исход выясняется у отеля.`,
              `Viens pieprasījums rezervēt uzturēšanos Hotel Linden, nosūtīts ${t.at.sent}. Ar šo tas netiek atcelts: tā iznākums tiek noskaidrots ar viesnīcu.`,
            ),
          ],
          [t.server, x('Not touched. It stays paused, so nothing runs as Atlas until you restore it.', 'Не затрагивается. Он остаётся приостановленным, поэтому от имени Atlas ничего не работает, пока вы его не восстановите.', 'Netiek skarts. Tas paliek apturēts, tāpēc Atlas vārdā nekas nedarbojas, līdz to atjaunojat.')],
          [x('To use that machine again', 'Чтобы снова использовать эту машину', 'Lai šo iekārtu lietotu atkal'), x('Enrol it as a new instance with a new key', 'Зарегистрируйте её как новый экземпляр с новым ключом', 'Reģistrējiet to kā jaunu eksemplāru ar jaunu atslēgu')],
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
    }),
    // Revoked while one of its requests was on its way: new actions are refused, and the request already sent is settled by the service that received it.
    revoked: () => ({
      title: x('Laptop is revoked', 'Ноутбук отозван', 'Klēpjdators ir atsaukts'),
      crumb,
      lead: x(
        `PactLatch removed the key of Laptop on ${t.at.stop} and refuses its new actions. A request it sent a minute earlier is still being settled by Hotel Linden.`,
        `PactLatch исключил ключ ноутбука ${t.at.stop} и не принимает его новые действия. Запрос, отправленный им минутой раньше, всё ещё завершает Hotel Linden.`,
        `PactLatch izslēdza klēpjdatora atslēgu ${t.at.stop} un nepieņem tā jaunās darbības. Pieprasījumu, ko tas nosūtīja minūti agrāk, joprojām kārto Hotel Linden.`,
      ),
      blocks: [
        table({ text: x('Revoked at PactLatch', 'Отозван в PactLatch', 'Atsaukts PactLatch'), tone: 'over' }, held),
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
      acts: { revocation: { text: x('Follow the confirmations', 'Следить за подтверждениями', 'Sekot apstiprinājumiem'), kind: 'primary' }, back: backToList },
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
          [x('Permissions tied to these keys', 'Разрешения, связанные с этими ключами', 'Ar šīm atslēgām saistītās atļaujas'), x('End at PactLatch now', 'Сразу прекращаются в PactLatch', 'Uzreiz beidzas PactLatch')],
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
        table({ text: x('Excluded at PactLatch', 'Исключён в PactLatch', 'Izslēgts PactLatch'), tone: 'over' }, { text: x('Excluded at PactLatch', 'Исключён в PactLatch', 'Izslēgts PactLatch'), tone: 'over' }),
        ...t.reach(
          [
            [x('Both keys', 'Оба ключа', 'Abas atslēgas'), x('Removed at the issuer', 'Исключены у эмитента', 'Izslēgtas pie emitenta')],
            [x('Permissions tied to these keys', 'Разрешения, связанные с этими ключами', 'Ar šīm atslēgām saistītās atļaujas'), x('Ended at PactLatch', 'Прекращены в PactLatch', 'Izbeigtas PactLatch')],
            [x('You were notified', 'Вам сообщено', 'Jums paziņots'), x('In this cabinet and by email', 'В этом кабинете и по почте', 'Šajā kabinetā un pa e-pastu')],
            [x('Recovery', 'Восстановление', 'Atkopšana'), x('A separate request. No right returns by itself.', 'Отдельная заявка. Само ни одно право не возвращается.', 'Atsevišķs pieteikums. Neviena tiesība neatgriežas pati.')],
          ],
          x('Sessions of Atlas have ended', 'Сеансы Atlas завершены', 'Atlas sesijas ir beigušās'),
          t.inFlight(t.laptop),
        ),
      ],
      acts: {
        recover: { text: x('Start the recovery', 'Начать восстановление', 'Sākt atkopšanu'), kind: 'primary' },
        revocation: { text: x('Follow the confirmations', 'Следить за подтверждениями', 'Sekot apstiprinājumiem'), kind: 'quiet' },
      },
    }),
    empty: () => ({
      title,
      crumb,
      blocks: [
        {
          kind: 'empty',
          title: x('No instance yet', 'Экземпляров пока нет', 'Eksemplāru vēl nav'),
          text: x(
            'An instance is one installation of Atlas with its own key, state and rights. The first one appears when an installation proves its key during registration.',
            'Экземпляр — это одна установка Atlas со своим ключом, состоянием и правами. Первый появится, когда установка подтвердит свой ключ при регистрации.',
            'Eksemplārs ir viena Atlas instalācija ar savu atslēgu, stāvokli un tiesībām. Pirmais parādās, kad instalācija reģistrācijā pierāda savu atslēgu.',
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
  const bySource: Cell = { text: x('Confirmed', 'Подтверждена', 'Apstiprināta'), tone: 'held', note: x('by the source', 'источником', 'apstiprināja avots') };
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
                { text: declared, tone: 'open', note: x('by the owner', 'владельцем', 'deklarēja īpašnieks'), part: true },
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
            [x('Statement of the source', 'Заявление источника', 'Avota paziņojums'), [x('None published for this build', 'Для этой сборки не опубликовано', 'Šim būvējumam nav publicēts'), { text: d.now, note: x('last looked', 'последняя проверка', 'pēdējoreiz skatīts') }]],
            [
              x('Who can confirm it', 'Кто может подтвердить', 'Kas to var apstiprināt'),
              [{ text: agent.publisher, code: true }, x('The publisher alone. Neither you nor PactLatch can.', 'Только издатель. Ни вы, ни PactLatch этого сделать не можете.', 'Tikai izdevējs. Ne jūs, ne PactLatch to nevar.')],
            ],
            [
              x('How', 'Как', 'Kā'),
              x(
                'The publisher publishes a statement for this build at its confirmed domain. PactLatch reads it at the next daily check, and the mark changes by itself.',
                'Издатель публикует заявление об этой сборке на своём подтверждённом домене. PactLatch прочитает его при следующей ежедневной проверке, и отметка изменится сама.',
                'Izdevējs publicē paziņojumu par šo būvējumu savā apstiprinātajā domēnā. PactLatch to nolasa nākamajā ikdienas pārbaudē, un atzīme mainās pati.',
              ),
            ],
            [x('What you can do', 'Что можете сделать вы', 'Ko varat darīt jūs'), x('Ask the publisher for the statement. Nothing else is needed from you.', 'Попросить издателя опубликовать заявление. Больше от вас ничего не нужно.', 'Palūgt izdevējam publicēt paziņojumu. Nekas cits no jums nav vajadzīgs.')],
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
          ],
        },
        {
          kind: 'facts',
          rows: [
            [declared, { text: d.now, note: PEOPLE.owner }],
            [x('Running now', 'Сейчас работает', 'Pašlaik darbojas'), x('Version 2.1, with the rights you gave', 'Версия 2.1 с выданными вами правами', 'Versija 2.1 ar jūsu piešķirtajām tiesībām')],
          ],
        },
      ],
      acts: { decide: { text: x('Review the request', 'Рассмотреть запрос', 'Izskatīt pieprasījumu'), kind: 'primary' } },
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
            [x('New passport under 2.0', 'Новый паспорт под версией 2.0', 'Jauna pase ar 2.0'), { text: x('Not issued', 'Не выдаётся', 'Netiek izdota'), tone: 'over' }],
            [origin, bySource],
            [x('Instances on 2.0', 'Экземпляры на версии 2.0', 'Eksemplāri ar 2.0'), x('None. Both run 2.1.', 'Нет. Оба работают на 2.1.', 'Nav. Abi darbojas ar 2.1.')],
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
  // The offer as a form. top: the message of a send that did not go through, above the same form with the same address in it.
  const offer = (top?: Block[]): AppSpec => ({
    title,
    crumb,
    lead: x(
      'Give Atlas to another owner. It takes two decisions: yours here, and theirs in their own cabinet.',
      'Передайте Atlas другому владельцу. Нужны два решения: ваше здесь и его — в его собственном кабинете.',
      'Nododiet Atlas citam īpašniekam. Vajadzīgi divi lēmumi: jūsu šeit un viņa paša kabinetā.',
    ),
    top,
    blocks: [
      {
        kind: 'facts',
        rows: [
          [x('Moves', 'Передаётся', 'Tiek nodots'), [x('The agent, its name and its history', 'Агент, его имя и история', 'Aģents, tā nosaukums un vēsture'), { text: '', note: `${t.cols.history}: ${includes}` }]],
          [
            x('Does not move', 'Не передаётся', 'Netiek nodots'),
            x('Your consents and every access. The new owner connects each service again.', 'Ваши согласия и все доступы. Новый владелец подключает каждый сервис заново.', 'Jūsu piekrišanas un visas piekļuves. Jaunais īpašnieks katru pakalpojumu pievieno no jauna.'),
          ],
          [x('Until both decide', 'Пока не решили оба', 'Kamēr nav izlēmuši abi'), x('Nothing changes. You remain the owner.', 'Ничего не меняется. Владельцем остаётесь вы.', 'Nekas nemainās. Īpašnieks joprojām esat jūs.')],
        ],
      },
      {
        kind: 'form',
        action: w.to('send'),
        submit: x('Send the offer', 'Отправить предложение', 'Nosūtīt piedāvājumu'),
        cancel: w.link('cancel', x('Keep ownership', 'Оставить владение себе', 'Paturēt īpašumtiesības'), 'quiet'),
        fields: [
          {
            name: 'receiver',
            label: x('Address of the receiving owner', 'Адрес принимающего владельца', 'Saņemošā īpašnieka adrese'),
            value: MAIL,
            type: 'email',
            required: true,
            hint: x(
              'The person at this address signs in and decides in their own cabinet. Nothing about an account is shown to you here.',
              'Человек с этим адресом входит и решает в своём кабинете. Об аккаунте вам здесь ничего не сообщается.',
              'Cilvēks ar šo adresi pierakstās un lemj savā kabinetā. Par kontu jums šeit nekas netiek rādīts.',
            ),
          },
        ],
      },
    ],
  });
  const states: Record<string, () => AppSpec> = {
    start: () => ({ ...offer(), events: { 'not-sent': x('The offer could not be sent', 'Предложение не удалось отправить', 'Piedāvājumu neizdevās nosūtīt') } }),
    'not-sent': () => offer(unsent(locale, w.pair, x('The offer was not sent', 'Предложение не отправлено', 'Piedāvājums nav nosūtīts'))),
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
      acts: { withdraw: { text: x('Withdraw the offer', 'Отозвать предложение', 'Atsaukt piedāvājumu'), kind: 'quiet' } },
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
    incoming: () => ({
      title: x(`${giver} offers you Atlas`, `${giver} предлагает вам Atlas`, `${giver} piedāvā jums Atlas`),
      crumb,
      frame: { user: taker },
      lead: x(
        `This is the cabinet of ${taker}. Nothing is yours until you accept, and opening this page accepted nothing.`,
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
                [x('Access to services', 'Доступ к сервисам', 'Piekļuve pakalpojumiem'), { text: x('None. You connect each service yourself.', 'Нет. Каждый сервис вы подключаете сами.', 'Nav. Katru pakalpojumu pievienojat pats.'), withheld: true }],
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
            'You become the owner. Atlas has no access anywhere until you connect a service.',
            'Вы становитесь владельцем. Доступа у Atlas не будет нигде, пока вы не подключите сервис.',
            'Jūs kļūstat par īpašnieku. Atlas nekur nav piekļuves, līdz pievienojat pakalpojumu.',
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
    }),
    // The receiver's side of a refusal. The former owner reads "declined".
    refused: () => ({
      title: x('You refused Atlas', 'Вы отказались от Atlas', 'Jūs atteicāties no Atlas'),
      crumb,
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
      crumb,
      frame: { user: taker },
      lead: x(
        'You are the owner of Atlas now. It is an identity with no authority: it has no access anywhere until you connect a service.',
        'Теперь владелец Atlas — вы. Это идентичность без полномочий: доступа у него нет нигде, пока вы не подключите сервис.',
        'Tagad Atlas īpašnieks esat jūs. Tā ir identitāte bez pilnvarām: tai nekur nav piekļuves, līdz pievienojat pakalpojumu.',
      ),
      marks: [
        [t.cols.owner, { text: taker, tone: 'held' }],
        [t.cols.connections, { text: x('No access', 'Доступа нет', 'Piekļuves nav'), tone: 'open' }],
        [x(`Consents of ${giver}`, `Согласия ${giver}`, `${giver} piekrišanas`), { text: x('Not carried over', 'Не перенесены', 'Nav pārnestas'), tone: 'over' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Accepted', 'Принято', 'Pieņemts'), d.now],
            [t.cols.instances, x('None yet. The installations of the former owner were excluded.', 'Пока нет. Установки прежнего владельца исключены.', 'Vēl nav. Iepriekšējā īpašnieka instalācijas ir izslēgtas.')],
            [t.cols.history, includes],
            [x('Next', 'Дальше', 'Tālāk'), x('Add your installation, then choose a service', 'Добавьте свою установку, затем выберите сервис', 'Pievienojiet savu instalāciju, tad izvēlieties pakalpojumu')],
          ],
        },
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
            [x('Your history', 'Ваша история', 'Jūsu vēsture'), x('Every decision and receipt of yours up to the transfer, kept in your cabinet', 'Все ваши решения и квитанции до передачи, сохранены в вашем кабинете', 'Visi jūsu lēmumi un kvītis līdz nodošanai, saglabāti jūsu kabinetā')],
            [agent.name, x('No longer in your cabinet. What it does from now on is not shown to you.', 'Больше нет в вашем кабинете. Что он делает дальше, вам не показывается.', 'Vairs nav jūsu kabinetā. Ko tas dara turpmāk, jums netiek rādīts.')],
            [x('The new owner', 'Новый владелец', 'Jaunais īpašnieks'), [them, x('No name is shown to you', 'Имя вам не показывается', 'Vārds jums netiek rādīts')]],
          ],
        },
        { kind: 'head', text: x('Basis in the log', 'Основание в журнале', 'Pamats žurnālā') },
        {
          kind: 'history',
          items: [
            { time: d.earlier, who: giver, what: x('Offered to give Atlas.', 'Предложение передать Atlas.', 'Piedāvājums nodot Atlas.') },
            { time: d.now, who: them, what: x('Accepted in their own cabinet.', 'Принятие в своём кабинете.', 'Pieņemšana savā kabinetā.') },
            { time: d.now, who: 'PactLatch', what: x('Changed the owner. Basis: two decisions by two signed-in people.', 'Владелец изменён. Основание: два решения двух вошедших людей.', 'Īpašnieks nomainīts. Pamats: divu pierakstījušos cilvēku divi lēmumi.') },
          ],
        },
        ...t.reach(
          [
            [x('Your authority over Atlas', 'Ваши полномочия в отношении Atlas', 'Jūsu pilnvaras pār Atlas'), x('Ended', 'Прекращены', 'Beigušās')],
            [x('Your consents', 'Ваши согласия', 'Jūsu piekrišanas'), x('Ended, not carried over', 'Прекращены, не перенесены', 'Izbeigtas, nav pārnestas')],
            [x('Keys of Laptop and Server', 'Ключи ноутбука и сервера', 'Klēpjdatora un servera atslēgas'), x('Removed at the issuer', 'Исключены у эмитента', 'Izslēgtas pie emitenta')],
          ],
          x(`The access of ${SITES.forum.link} under your consent has ended`, `Доступ ${SITES.forum.link} по вашему согласию прекращён`, `${SITES.forum.link} piekļuve pēc jūsu piekrišanas ir beigusies`),
          [
            ...t.inFlight(t.laptop),
            [x('Who settles it', 'Кто его завершает', 'Kas to nokārto'), x('You and the hotel: it was sent under your consent. The new owner does not inherit it.', 'Вы и отель: запрос отправлен по вашему согласию. Новый владелец его не наследует.', 'Jūs un viesnīca: tas nosūtīts ar jūsu piekrišanu. Jaunais īpašnieks to nemanto.')],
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
            [x('Decision of the receiver', 'Решение принимающей стороны', 'Saņēmēja lēmums'), { text: x('Not made', 'Не принято', 'Nav pieņemts'), tone: 'over' }],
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
      { kind: 'head', text: x(`What to publish for ${domain}`, `Что опубликовать для ${domain}`, `Kas jāpublicē domēnam ${domain}`) },
      { kind: 'code', label: t.dnsTxt, text: record, copy },
      { kind: 'code', label: x(`Or a file at ${RECORD.file}`, `Или файл по адресу ${RECORD.file}`, `Vai fails adresē ${RECORD.file}`), text: RECORD.value, copy },
      {
        kind: 'form',
        action: w.to('check'),
        submit: x('Check the record', 'Проверить запись', 'Pārbaudīt ierakstu'),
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
          rows: [{ cells: [{ text: domain, href: w.to('open') }, { text: t.domainOk, tone: 'held' }, agent.name, { text: d.now, part: true }] }],
        },
        { kind: 'text', text: x('PactLatch checks the record of a confirmed domain again every day.', 'PactLatch каждый день заново проверяет запись подтверждённого домена.', 'PactLatch katru dienu no jauna pārbauda apstiprināta domēna ierakstu.') },
      ],
      events: {
        lost: x('The daily check did not find the record', 'Ежедневная проверка не нашла запись', 'Ikdienas pārbaude ierakstu neatrada'),
        disputed: x('Another account proved the same domain', 'Тот же домен подтвердил другой аккаунт', 'To pašu domēnu pierādīja cits konts'),
      },
    }),
    verify: () => ({ ...proof(), events: { 'not-sent': x('The check could not be started', 'Проверку не удалось начать', 'Pārbaudi neizdevās sākt') } }),
    'check-not-sent': () => proof(unsent(locale, w.pair, x('The check was not started', 'Проверка не начата', 'Pārbaude nav sākta'))),
    checking: () => ({
      title: x(`Checking ${domain}`, `Проверяем ${domain}`, `Pārbauda ${domain}`),
      lead: x(
        'PactLatch is asking the DNS for the record. Nothing is confirmed until the answer arrives.',
        'PactLatch запрашивает запись в DNS. Пока ответ не пришёл, ничего не подтверждено.',
        'PactLatch prasa ierakstu DNS. Kamēr atbilde nav saņemta, nekas nav apstiprināts.',
      ),
      blocks: [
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
            [x('Covers', 'Относится к', 'Attiecas uz'), x(`${domain} only`, `только ${domain}`, `tikai ${domain}`)],
            [x('Agents of this publisher', 'Агенты этого издателя', 'Šī izdevēja aģenti'), agent.name],
          ],
        },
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
        [x('Publisher mark', 'Отметка издателя', 'Izdevēja atzīme'), { text: x('Off', 'Снята', 'Noņemta'), tone: 'over' }],
        [x('Dispute', 'Спор', 'Strīds'), { text: t.none, tone: 'held' }],
        [x('Ownership of Atlas', 'Владение Atlas', 'Atlas īpašumtiesības'), { text: x('Not affected', 'Не затронуто', 'Nav skartas'), tone: 'held' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [lastConfirmed, d.yesterday],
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
        [x('Publisher mark', 'Отметка издателя', 'Izdevēja atzīme'), { text: x('Off', 'Снята', 'Noņemta'), tone: 'over' }],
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
      acts: { register: { text: x('Register an agent', 'Зарегистрировать агента', 'Reģistrēt aģentu'), kind: 'primary' } },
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
        [t.cols.version, { text: t.unverified, tone: 'open' }],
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
    lead: x(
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
                'The name of the owner, the identifier, the connections and the names at services, the instances and keys, the history',
                'Имя владельца, идентификатор, подключения и имена в сервисах, экземпляры и ключи, история',
                'Īpašnieka vārds, identifikators, savienojumi un vārdi pakalpojumos, eksemplāri un atslēgas, vēsture',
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
        text: x('Publish the card', 'Опубликовать карточку', 'Publicēt kartīti'),
        says: x(
          'These four fields become public and searchable. You can unpublish the card later.',
          'Эти четыре поля становятся публичными и доступными в поиске. Позже карточку можно снять с публикации.',
          'Šie četri lauki kļūst publiski un atrodami meklēšanā. Vēlāk kartīti var noņemt no publikācijas.',
        ),
      },
      cancel: {
        text: x('Keep it private', 'Оставить закрытым', 'Atstāt privātu'),
        says: x('Nothing is published. Atlas stays out of public search.', 'Ничего не публикуется. Atlas не появляется в публичном поиске.', 'Nekas netiek publicēts. Atlas neparādās publiskajā meklēšanā.'),
      },
    },
  });
  const states: Record<string, () => AppSpec> = {
    off: () => ({
      title,
      crumb,
      lead: x(
        'Atlas has no public card, so nothing about it is public. A card is voluntary: every connection works without one.',
        'У Atlas нет публичной карточки, поэтому о нём ничего не опубликовано. Карточка добровольна: все подключения работают и без неё.',
        'Atlas nav publiskas kartītes, tāpēc par to nekas nav publisks. Kartīte ir brīvprātīga: visi savienojumi darbojas arī bez tās.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [title, { text: x('Off', 'Выключена', 'Izslēgta'), tone: 'open' }],
            [search, x('Atlas is not listed', 'Atlas не показывается', 'Atlas netiek rādīts')],
            [x('Set by', 'Кем задано', 'Kas iestatīja'), x('The default. You have never published a card.', 'По умолчанию. Вы ещё не публиковали карточку.', 'Noklusējums. Jūs vēl neesat publicējis kartīti.')],
            [t.cols.connections, x('Managed apart from the card', 'Управляются отдельно от карточки', 'Tiek pārvaldīti atsevišķi no kartītes')],
          ],
        },
      ],
      acts: { preview: { text: x('Preview a card', 'Показать предпросмотр', 'Priekšskatīt kartīti'), kind: 'quiet' } },
    }),
    preview: () => ({ ...preview(), events: { 'not-sent': x('The card could not be published', 'Карточку не удалось опубликовать', 'Kartīti neizdevās publicēt') } }),
    'publish-not-sent': () => preview(unsent(locale, w.pair, x('The card was not published', 'Карточка не опубликована', 'Kartīte nav publicēta'))),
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
      },
    }),
    unpublished: () => ({
      title: x('The card was unpublished', 'Карточка снята с публикации', 'Kartīte noņemta no publikācijas'),
      crumb,
      lead: x(
        'Atlas is out of public search. Unpublishing touches no connection: each of the three stays under its own policy.',
        'Atlas убран из публичного поиска. Снятие с публикации не затрагивает подключения: каждое из трёх остаётся под своей политикой.',
        'Atlas ir izņemts no publiskās meklēšanas. Noņemšana no publikācijas neskar savienojumus: katrs no trim paliek savā politikā.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Unpublished', 'Снята', 'Noņemta'), d.now],
            [search, { text: x('Not listed', 'Не показывается', 'Netiek rādīts'), tone: 'over' }],
            [x('Copies made while it was public', 'Копии, сделанные за время публикации', 'Kopijas, kas veiktas publicēšanas laikā'), x('Not removed by this', 'Этим не удаляются', 'Ar šo netiek dzēstas')],
          ],
        },
        t.linked(x('3 connections, not affected', '3 подключения, не затронуты', '3 savienojumi, nav skarti')),
      ],
      acts: { back: { text: x('Back to the card', 'К карточке', 'Atpakaļ pie kartītes'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

export const d10: Record<string, Entry> = {
  'D10-AGENT': { build: agentCard, frame: 'console', nav: 'agents', base: 'overview', noun: ['the agent', 'агент', 'aģents'], part: ['The last action at each service', 'последнее действие в каждом сервисе', 'pēdējā darbība katrā pakalpojumā'] },
  'D10-PASSPORT': { build: pass, frame: 'console', nav: 'agents', base: 'owner-view', noun: ['the passport', 'паспорт', 'pase'], part: ['The time of the last presentation', 'время последнего предъявления', 'pēdējās uzrādīšanas laiks'] },
  'D10-INSTANCES': { build: instances, frame: 'console', nav: 'agents', base: 'list', noun: ['the instances', 'экземпляры', 'eksemplāri'], part: ['The last sign-in of each instance', 'последний вход каждого экземпляра', 'katra eksemplāra pēdējā pierakstīšanās'] },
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
