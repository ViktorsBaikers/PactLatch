// D13: the access center. Every connection, the history from a sign-in to a receipt, stopping access, and what each site did with a revocation.
// Every name, identifier, amount and moment is fictional.
import { SITES, SITE_IDS, agent, airline, money, type Locale, type SiteId } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Field, type Link, type Row, type Tone } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import { IDS } from '../ids';
import { ORG, PEOPLE, noAnswer, standard, trace } from './common';
import { silence } from './d10';
import { SHOP_ORDER, deal, mark } from './deal';
import { REGISTERED } from './hosts';
import { OPS_IDS, REVOCATION, STAFF } from './ops';

type Rows = [string, Cell | Cell[]][];
type Ring = 'on' | 'asked' | 'off';
// One site of a revocation: its ring in the seal, the word for its state and, when the row is opened, its facts.
interface Target {
  site: SiteId;
  name: string;
  status: Cell | Cell[];
  ring: Ring;
  rows?: Rows;
  link?: Link;
}
const REV = REVOCATION.revision;
const REV_ID = 'rev_8d4s1k';
// Local references of the history. None of them leaves the cabinet of the owner.
const REFS = {
  forum: { con: 'con_4f1a9c', grant: 'grt_2a7c5d' },
  hotel: { con: 'con_8c2d6e', grant: 'grt_5e1h3k' },
  shop: { con: 'con_1b9e7m', grant: 'grt_9k4m2p' },
  air: { con: 'con_6d3k8q', grant: 'grt_3p8v1t', decision: 'dec_7w2n4x' },
  // The stay of D01: its operation and its receipt are those of D01-RESULT/hotel-match.
  room: { decision: 'dec_5h9t2r', operation: 'op_6j3t9p2v', receipt: 'rcp_8k2f5w7d' },
  // The order right at the shop of the forum, and the decision on its first order.
  order: { grant: 'grt_7q2n5s', decision: 'dec_8m3k6w' },
};
// The four services Atlas is connected to. Three of them hold an account of the agent and must confirm its end; Linnet Air holds none.
type Place = SiteId | 'air';
const PLACES: Record<Place, { name: string; domain: string; link: string }> = { ...SITES, air: airline };
const PLACE_IDS: Place[] = [...SITE_IDS, 'air'];
const KEY = 'SHA256:4f9a…c21e';
// What the flights grant at Linnet Air has paid for.
const SPENT = 6000;

const mono = (text: string): Cell => ({ text, code: true });
const ring = (text: string, tone: Tone, note?: string): Cell => ({ text, tone, note });
// The part of a page that is named when it fails to load.
const part = <T extends object>(value: T) => ({ ...value, part: true }) as T;
const seal = (label: string, said: string, items: Target[]): Block => ({ kind: 'sites', label, said, items }) as unknown as Block;

const kit = (locale: Locale) => {
  const x = say3(locale);
  const day = (time: string, date = 29) => x(`${date} Dec 2026, ${time} EET`, `${date} декабря 2026, ${time} EET`, `2026. gada ${date}. decembrī, ${time} EET`);
  const eur = (minor: number) => money(minor, locale);
  const t = {
    service: x('Service', 'Сервис', 'Pakalpojums'),
    agent: x('Agent', 'Агент', 'Aģents'),
    instance: x('Installation', 'Установка', 'Instalācija'),
    laptop: x('Laptop', 'Ноутбук', 'Klēpjdators'),
    server: x('Server', 'Сервер', 'Serveris'),
    rights: x('Rights', 'Права', 'Tiesības'),
    role: x('Role there', 'Роль там', 'Loma tur'),
    last: x('Last action', 'Последнее действие', 'Pēdējā darbība'),
    term: x('State and term', 'Состояние и срок', 'Stāvoklis un termiņš'),
    basis: x('Basis', 'Основание', 'Pamats'),
    environment: x('Environment', 'Среда', 'Vide'),
    test: x('Test', 'Тестовая', 'Testa'),
    live: x('Live', 'Рабочая', 'Darba'),
    status: x('Status', 'Состояние', 'Stāvoklis'),
    active: x('Active', 'Активно', 'Aktīvs'),
    ended: x('Ended', 'Завершено', 'Beidzies'),
    all: x('All', 'Все', 'Visi'),
    none: x('None', 'Нет', 'Nav'),
    nothing: x('Nothing', 'Ничего', 'Nekas'),
    kept: x('Kept', 'Сохраняются', 'Saglabājas'),
    history: x('History and receipts', 'История и квитанции', 'Vēsture un kvītis'),
    unknown: x('Outcome not known yet', 'Исход пока неизвестен', 'Iznākums vēl nav zināms'),
    refused: x('Refused', 'Отклоняются', 'Tiek noraidītas'),
    newActions: x('New actions of Atlas', 'Новые действия Atlas', 'Jaunas Atlas darbības'),
    toConnections: x('Back to connections', 'К подключениям', 'Atpakaļ pie savienojumiem'),
    stop: x('Stop access', 'Остановить доступ', 'Apturēt piekļuvi'),
    toSummary: x('Back to the three sites', 'К трём сайтам', 'Atpakaļ pie trim vietnēm'),
    clear: x('Clear filters', 'Сбросить фильтры', 'Notīrīt filtrus'),
    showing: x('Showing {n} of {all}', 'Показано {n} из {all}', 'Parādīti {n} no {all}'),
    keepAtlas: x('Keep Atlas', 'Оставить Atlas', 'Paturēt Atlas'),
    unchanged: x('Nothing changes.', 'Ничего не меняется.', 'Nekas nemainās.'),
    hold: x('A request to hold a room at Hotel Linden', 'Запрос на бронь номера в Hotel Linden', 'Pieprasījums rezervēt numuru Hotel Linden'),
    connections: x('Connections', 'Подключения', 'Savienojumi'),
    activity: x('Activity', 'История действий', 'Darbību vēsture'),
  };
  const named = (id: Place) => x(`as ${PLACES[id].link}`, `как ${PLACES[id].link}`, `kā ${PLACES[id].link}`);
  return { x, day, eur, t, named };
};

// A filter above a table. The chosen values are the ones the address carries.
const sift = (locale: Locale, label: string, fields: [name: string, label: string, list: [string, string][]][], chosen: Record<string, string>, clear: string, none: { title: string; text: string }): Block => {
  const { t } = kit(locale);
  const link = { text: t.clear, href: clear };
  return {
    kind: 'filter',
    cols: 'four',
    label,
    fields: fields.map(([name, text, list]): Field => ({ name, label: text, options: [['', t.all], ...list], value: chosen[name] })),
    said: t.showing,
    clear: link,
    none: { ...none, action: link },
  };
};

const connections: AppBuild = (state, locale, w) => {
  const { x, day, eur, t, named } = kit(locale);
  const title = t.connections;
  const lit: Cell = ring(t.active, 'lit');
  const upTo = (minor: number) => x(`up to ${eur(minor)}`, `до ${eur(minor)}`, `līdz ${eur(minor)}`);
  const consent = (date: string, ru: string, lv: string) => x(`Your consent of ${date}`, `Ваше согласие от ${ru}`, `Jūsu piekrišana, ${lv}`);
  // One connection: the role the site gave, the rights you granted, the last action, the term and the decision it rests on.
  const facts: Record<Place, { role: string; rights: Cell; last: Cell; term: string; basis: string; keys: Record<string, string> }> = {
    forum: {
      role: x('Agent member', 'Участник-агент', 'Dalībnieks aģents'),
      rights: { text: x('Read, draft', 'Чтение, черновики', 'Lasīšana, melnraksti'), note: x('not granted: publish', 'не выдано: публикация', 'nav piešķirts: publicēšana') },
      last: { text: day('13:23'), note: x('draft saved, Laptop', 'сохранён черновик, Ноутбук', 'saglabāts melnraksts, Klēpjdators') },
      term: x('until you revoke', 'до отзыва', 'līdz atsaukšanai'),
      basis: consent('3 Nov 2026', '3 ноября 2026', '2026. gada 3. novembrī'),
      keys: { agent: 'atlas', instance: 'laptop', service: 'forum', env: 'test', last: 'today', expiry: 'none', status: 'active' },
    },
    hotel: {
      role: x("Guest's agent", 'Агент гостя', 'Viesa aģents'),
      rights: { text: x('Search, reserve', 'Поиск, бронирование', 'Meklēšana, rezervēšana'), note: x(`${upTo(30000)}, free cancellation only`, `${upTo(30000)}, только с бесплатной отменой`, `${upTo(30000)}, tikai ar bezmaksas atcelšanu`) },
      last: { text: day('14:08'), note: x('room reserved, Laptop', 'забронирован номер, Ноутбук', 'rezervēts numurs, Klēpjdators') },
      term: x('until 31 Jan 2027, 23:59 EET', 'до 31 января 2027, 23:59 EET', 'līdz 2027. gada 31. janvārim, 23:59 EET'),
      basis: consent('12 Dec 2026', '12 декабря 2026', '2026. gada 12. decembrī'),
      keys: { agent: 'atlas', instance: 'laptop', service: 'hotel', env: 'test', last: 'today', expiry: 'soon', status: 'active' },
    },
    shop: {
      role: x("Buyer's agent", 'Агент покупателя', 'Pircēja aģents'),
      rights: { text: x('Browse, order', 'Просмотр, заказы', 'Pārlūkošana, pasūtīšana'), note: x(`${upTo(5000)} in total`, `всего ${upTo(5000)}`, `kopā ${upTo(5000)}`) },
      last: { text: day('16:05', 27), note: x('order placed, Laptop', 'оформлен заказ, Ноутбук', 'veikts pasūtījums, Klēpjdators') },
      term: x('until 5 Jan 2027, 14:10 EET', 'до 5 января 2027, 14:10 EET', 'līdz 2027. gada 5. janvārim, 14:10 EET'),
      basis: consent('20 Dec 2026', '20 декабря 2026', '2026. gada 20. decembrī'),
      keys: { agent: 'atlas', instance: 'laptop', service: 'shop', env: 'test', last: 'week', expiry: 'soon', status: 'active' },
    },
    air: {
      role: x('no account there', 'аккаунта там нет', 'konta tur nav'),
      rights: { text: x('Book flights', 'Бронирование рейсов', 'Lidojumu rezervēšana'), note: x(`${upTo(airline.limit)} in total`, `всего ${upTo(airline.limit)}`, `kopā ${upTo(airline.limit)}`) },
      last: { text: day('10:15'), note: x('flight booked, Laptop', 'забронирован рейс, Ноутбук', 'rezervēts lidojums, Klēpjdators') },
      term: x('until 28 Feb 2027, 23:59 EET', 'до 28 февраля 2027, 23:59 EET', 'līdz 2027. gada 28. februārim, 23:59 EET'),
      basis: consent('29 Dec 2026', '29 декабря 2026', '2026. gada 29. decembrī'),
      keys: { agent: 'atlas', instance: 'laptop', service: 'air', env: 'test', last: 'today', expiry: 'later', status: 'active' },
    },
  };
  const name = (id: Place, href?: string): Cell => ({ text: PLACES[id].name, href, note: PLACES[id].domain });
  const role = (id: Place): Cell[] => [mono(PLACES[id].link), { text: '', note: facts[id].role }];
  const head = [t.service, t.role, t.rights, t.last, t.term, t.basis];
  // over: what one row says instead of its usual state or its usual last action. open: where each row leads, the grant behind the connection; this is also the table whose last actions may fail to load.
  const table = (caption: string, over: Partial<Record<Place, { state?: Cell; last?: Cell }>> = {}, open?: Record<Place, string>): Block => ({
    kind: 'table',
    caption,
    head,
    rows: PLACE_IDS.map((id): Row => {
      const last = over[id]?.last ?? facts[id].last;
      return {
        keys: facts[id].keys,
        cells: [name(id, open?.[id]), role(id), facts[id].rights, open ? part(last as { text: string }) : last, over[id]?.state ?? { ...lit, note: facts[id].term }, facts[id].basis],
      };
    }),
  });
  const all = x('4 connections of Atlas', '4 подключения Atlas', '4 Atlas savienojumi');
  const lead = x(
    'Atlas is connected to four services. Each knows it under its own name and is told nothing of the others.',
    'Atlas подключён к четырём сервисам. Каждый знает его под своим именем, о других ему не сообщается.',
    'Atlas ir savienots ar četriem pakalpojumiem. Katrs to pazīst ar savu vārdu, par pārējiem tam netiek ziņots.',
  );
  const filter = (chosen: Record<string, string>, said: string): Block =>
    sift(
      locale,
      x('Filter the connections', 'Фильтр подключений', 'Filtrēt savienojumus'),
      [
        ['agent', t.agent, [['atlas', agent.name]]],
        ['instance', t.instance, [['laptop', t.laptop], ['server', t.server]]],
        ['service', t.service, PLACE_IDS.map((id): [string, string] => [id, PLACES[id].name])],
        ['env', t.environment, [['test', t.test], ['live', t.live]]],
        ['last', t.last, [['today', x('Today', 'Сегодня', 'Šodien')], ['week', x('In the last 7 days', 'За 7 дней', 'Pēdējās 7 dienās')]]],
        ['expiry', x('Expiry', 'Истечение', 'Termiņa beigas'), [['soon', x('Within 60 days', 'В течение 60 дней', '60 dienu laikā')], ['later', x('Later', 'Позже', 'Vēlāk')], ['none', x('No end date', 'Без срока', 'Bez termiņa')]]],
        ['status', t.status, [['active', t.active], ['ended', t.ended]]],
      ],
      chosen,
      w.to('clear'),
      { title: x('No connection matches', 'Ни одно подключение не подходит', 'Neviens savienojums neatbilst'), text: said },
    );
  const states: Record<string, () => AppSpec> = {
    'by-agent': () => ({
      title,
      lead,
      actsAt: 'head',
      blocks: [
        table(all, {}, { forum: w.to('open-grant'), hotel: w.to('open-hotel'), shop: w.to('open-shop'), air: w.to('open-air') }),
      ],
      acts: {
        'by-site': { text: x('Show by site', 'Показать по сайтам', 'Rādīt pēc vietnēm'), kind: 'quiet' },
        filter: { text: x('Filter', 'Фильтр', 'Filtrēt'), kind: 'quiet' },
        activity: { text: t.activity, kind: 'quiet' },
        revoke: { text: t.stop, kind: 'ink' },
      },
      events: {
        'access-differs': x('The check found a difference', 'Сверка нашла расхождение', 'Pārbaude atrada atšķirību'),
        'source-missing': x('Quay Forum did not answer', 'Quay Forum не ответил на сверку', 'Quay Forum neatbildēja uz pārbaudi'),
        'site-blocked': x('Quay Forum blocked the account', 'Quay Forum заблокировал аккаунт', 'Quay Forum bloķēja kontu'),
        'connection-ended': x('Quay Forum connection ended', 'Подключение к Quay Forum прекращено', 'Savienojums ar Quay Forum ir izbeigts'),
      },
    }),
    'by-site': () => ({
      title: x('Connections by site', 'Подключения по сайтам', 'Savienojumi pēc vietnēm'),
      lead: x(
        'Which of your agents each service has admitted. You own one: Atlas.',
        'Каких ваших агентов допустил каждый сервис. Агент у вас один: Atlas.',
        'Kurus jūsu aģentus ir pielaidis katrs pakalpojums. Jums ir viens: Atlas.',
      ),
      actsAt: 'head',
      blocks: [
        {
          kind: 'table',
          caption: x('4 services, 1 agent admitted at each', '4 сервиса, в каждом допущен 1 агент', '4 pakalpojumi, katrā pielaists 1 aģents'),
          head: [t.service, x('Agents admitted', 'Допущенные агенты', 'Pielaistie aģenti'), x('Account there', 'Аккаунт там', 'Konts tur'), x('Admitted', 'Допущен', 'Pielaists'), x('Open sessions', 'Открытые сеансы', 'Atvērtās sesijas')],
          rows: [
            { cells: [name('forum'), [agent.name, { text: '', note: named('forum') }], x('Its own member, separate from your account', 'Свой участник, отдельный от вашего аккаунта', 'Savs dalībnieks, atsevišķs no jūsu konta'), x('3 Nov 2026', '3 ноября 2026', '2026. gada 3. novembrī'), x('1, Laptop', '1, Ноутбук', '1, Klēpjdators')] },
            { cells: [name('hotel'), [agent.name, { text: '', note: named('hotel') }], x('Linked to your account', 'Привязан к вашему аккаунту', 'Saistīts ar jūsu kontu'), x('12 Dec 2026', '12 декабря 2026', '2026. gada 12. decembrī'), t.none] },
            { cells: [name('shop'), [agent.name, { text: '', note: named('shop') }], x('Linked to your account', 'Привязан к вашему аккаунту', 'Saistīts ar jūsu kontu'), x('20 Dec 2026', '20 декабря 2026', '2026. gada 20. decembrī'), t.none] },
            { cells: [name('air'), [agent.name, { text: '', note: named('air') }], x('None: a name for its bookings only', 'Нет: только имя для броней', 'Nav: tikai vārds rezervācijām'), x('29 Dec 2026', '29 декабря 2026', '2026. gada 29. decembrī'), t.none] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('What a service knows', 'Что знает сервис', 'Ko zina pakalpojums'), x('Its own name for Atlas, the role it gave and the rights you granted there', 'Своё имя для Atlas, выданную им роль и права, которые вы там разрешили', 'Savu vārdu aģentam Atlas, tā piešķirto lomu un tiesības, ko jūs tur atļāvāt')],
            [x('What PactLatch never sends it', 'Что PactLatch ему не передаёт', 'Ko PactLatch tam nesūta'), { text: x('The other services, the identifier of Atlas, your name', 'Другие сервисы, идентификатор Atlas, ваше имя', 'Citus pakalpojumus, Atlas identifikatoru, jūsu vārdu'), withheld: true }],
          ],
        },
      ],
      acts: {
        'by-agent': { text: x('Show by agent', 'Показать по агентам', 'Rādīt pēc aģentiem'), kind: 'quiet' },
        connect: { text: x('Connect a service', 'Подключить сервис', 'Pievienot pakalpojumu'), kind: 'quiet' },
      },
    }),
    filtered: () => ({
      title,
      lead: x('Connections of Atlas that end within 60 days.', 'Подключения Atlas, срок которых истекает в течение 60 дней.', 'Atlas savienojumi, kas beidzas 60 dienu laikā.'),
      blocks: [
        filter({ agent: 'atlas', expiry: 'soon' }, x('Clear the filters to see all 4 connections.', 'Сбросьте фильтры, чтобы увидеть все 4 подключения.', 'Notīriet filtrus, lai redzētu visus 4 savienojumus.')),
        table(t.connections),
        { kind: 'text', text: x('The filter does not narrow the revocation: it ends every grant at all four services.', 'Фильтр не сужает отзыв: он прекращает все поручения во всех четырёх сервисах.', 'Filtrs nesašaurina atsaukšanu: tā izbeidz visus pilnvarojumus visos četros pakalpojumos.') },
        {
          kind: 'acts',
          links: [
            w.link('filter-live', x('Show the Live environment', 'Показать рабочую среду', 'Rādīt darba vidi')),
            w.link('revoke-grants', x('Revoke every grant', 'Отозвать все поручения', 'Atsaukt visus pilnvarojumus'), 'ink'),
          ],
        },
      ],
    }),
    'filtered-empty': () => ({
      title,
      lead: x('Connections of Atlas in the Live environment.', 'Подключения Atlas в рабочей среде.', 'Atlas savienojumi darba vidē.'),
      blocks: [
        filter(
          { agent: 'atlas', env: 'live' },
          x(
            'The filters are: agent Atlas, environment Live. All 4 connections of Atlas are in the Test environment. Clear the filters to see them.',
            'Выбраны фильтры: агент Atlas, рабочая среда. Все 4 подключения Atlas находятся в тестовой среде. Сбросьте фильтры, чтобы увидеть их.',
            'Izvēlētie filtri: aģents Atlas, darba vide. Visi 4 Atlas savienojumi ir testa vidē. Notīriet filtrus, lai tos redzētu.',
          ),
        ),
        table(t.connections),
      ],
    }),
    'one-revoked': () => ({
      title: x('One connection ended', 'Одно подключение прекращено', 'Viens savienojums izbeigts'),
      lead: x(
        'Atlas can no longer act at Quay Forum. The three other connections work as before.',
        'Atlas больше не может действовать на Quay Forum. Три других подключения работают как раньше.',
        'Atlas vairs nevar rīkoties Quay Forum. Pārējie trīs savienojumi darbojas kā līdz šim.',
      ),
      marks: [
        [x('Atlas at Quay Forum', 'Atlas на Quay Forum', 'Atlas Quay Forum'), ring(t.ended, 'over', day('12:00', 30))],
        [x('Your own sign-in there', 'Ваш собственный вход там', 'Jūsu paša pierakstīšanās tur'), ring(x('Not touched', 'Не затронут', 'Nav skarta'), 'held')],
        [x('Other connections', 'Другие подключения', 'Citi savienojumi'), ring(x('3 active', '3 активны', '3 aktīvi'), 'lit')],
      ],
      blocks: [
        table(x('1 connection ended, 3 active', '1 подключение прекращено, 3 активны', '1 savienojums izbeigts, 3 aktīvi'), {
          forum: { state: ring(t.ended, 'over', x(`${day('12:00', 30)}, by you`, `${day('12:00', 30)}, вами`, `${day('12:00', 30)}, jūs`)) },
        }),
        {
          kind: 'facts',
          rows: [
            [x('What Quay Forum did', 'Что сделал Quay Forum', 'Ko izdarīja Quay Forum'), ring(x('Verified: it refuses member-42', 'Проверено: отказывает member-42', 'Pārbaudīts: tas atsaka member-42'), 'held', x('check at the site, 12:01 EET', 'проверка на сайте, 12:01 EET', 'pārbaude vietnē, 12:01 EET'))],
            [x('The member member-42', 'Участник member-42', 'Dalībnieks member-42'), x('Kept by Quay Forum with what it posted. It can no longer sign in.', 'Остаётся на Quay Forum вместе с его записями. Войти он больше не может.', 'Paliek Quay Forum kopā ar tā ierakstiem. Pierakstīties tas vairs nevar.')],
            [x('To connect again', 'Чтобы подключить снова', 'Lai pievienotu atkārtoti'), x('A new sign-in of Atlas and a new decision of yours', 'Новый вход Atlas и ваше новое решение', 'Jauna Atlas pierakstīšanās un jūsu jauns lēmums')],
          ],
        },
      ],
      acts: {
        activity: { text: x('History of this connection', 'История этого подключения', 'Šī savienojuma vēsture'), kind: 'quiet' },
        reconnect: { text: x('Connect Atlas again', 'Подключить Atlas снова', 'Pievienot Atlas atkārtoti'), kind: 'quiet' },
        back: { text: x('All connections', 'Все подключения', 'Visi savienojumi'), kind: 'plain' },
      },
    }),
    'sources-missing': () => ({
      title,
      lead: x(
        'The row of Quay Forum is its answer of 13:23 EET. The other three are current.',
        'В строке Quay Forum — его ответ от 13:23 EET. Остальные три актуальны.',
        'Quay Forum rindā ir tā atbilde, 13:23 EET. Pārējās trīs ir aktuālas.',
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('1 of 4 services did not answer', '1 из 4 сервисов не ответил', '1 no 4 pakalpojumiem neatbildēja'),
          text: x(
            'What Quay Forum allows Atlas now is not known until it answers.',
            'Что Quay Forum позволяет Atlas сейчас, неизвестно, пока он не ответит.',
            'Ko Quay Forum pašlaik atļauj aģentam Atlas, nav zināms, kamēr tas neatbild.',
          ),
          action: w.link('refresh', x('Ask again', 'Спросить снова', 'Jautāt vēlreiz'), 'quiet'),
        },
      ],
      blocks: [
        table(x('4 connections, 1 not current', '4 подключения, 1 не актуально', '4 savienojumi, 1 nav aktuāls'), {
          forum: { state: ring(x('Not current', 'Не актуально', 'Nav aktuāls'), 'open', x('last answer 13:23 EET', 'последний ответ в 13:23 EET', 'pēdējā atbilde 13:23 EET')) },
        }),
      ],
      acts: { 'open-unknown': { text: x('Quay Forum: what is known', 'Что известно о Quay Forum', 'Kas zināms par Quay Forum'), kind: 'quiet' }, revoke: { text: t.stop, kind: 'ink' } },
    }),
    difference: () => ({
      title,
      lead: x(
        'At Quay Forum Atlas can do less than you granted, and the forum offers a right you never granted.',
        'На Quay Forum Atlas может меньше, чем вы разрешили, а форум предлагает право, которого вы не выдавали.',
        'Quay Forum Atlas var mazāk, nekā jūs atļāvāt, un forums piedāvā tiesības, ko jūs nepiešķīrāt.',
      ),
      blocks: [
        table(x('4 connections, 1 differs from its grant', '4 подключения, 1 расходится с поручением', '4 savienojumi, 1 atšķiras no pilnvarojuma'), {
          forum: { state: ring(x('Differs from the grant', 'Расходится с поручением', 'Atšķiras no pilnvarojuma'), 'alert', x('only reading is in effect', 'действует только чтение', 'spēkā ir tikai lasīšana')) },
        }),
        {
          kind: 'facts',
          rows: [
            [x('You granted', 'Вы разрешили', 'Jūs atļāvāt'), x('Read, draft', 'Чтение, черновики', 'Lasīšana, melnraksti')],
            [x('Quay Forum allows now', 'Quay Forum позволяет сейчас', 'Quay Forum pašlaik atļauj'), x('Read, publish', 'Чтение, публикация', 'Lasīšana, publicēšana')],
            [x('Atlas can do now', 'Atlas может сейчас', 'Atlas pašlaik var'), ring(x('Read only', 'Только чтение', 'Tikai lasīt'), 'lit')],
          ],
        },
      ],
      acts: {
        open: { text: x('Open the comparison', 'Открыть сравнение', 'Atvērt salīdzinājumu'), kind: 'primary' },
        revoke: { text: t.stop, kind: 'ink' },
        back: { text: x('All connections', 'Все подключения', 'Visi savienojumi'), kind: 'quiet' },
      },
    }),
    'site-blocked': () => ({
      title: x('Quay Forum blocked Atlas', 'Quay Forum заблокировал Atlas', 'Quay Forum bloķēja Atlas'),
      lead: x(
        'The forum refuses member-42 since 14:10 EET. You did not revoke anything: the connection and your grant stay, without effect there.',
        'Форум отказывает member-42 с 14:10 EET. Вы ничего не отзывали: подключение и поручение остаются, но там не действуют.',
        'Forums atsaka member-42 kopš 14:10 EET. Jūs neko neatsaucāt: savienojums un pilnvarojums paliek, bet tur nedarbojas.',
      ),
      blocks: [
        table(x('4 connections, 1 blocked by its site', '4 подключения, 1 заблокировано сайтом', '4 savienojumi, 1 bloķējusi vietne'), {
          forum: { state: ring(x('Blocked by the site', 'Заблокировано сайтом', 'Bloķējusi vietne'), 'alert', day('14:10')) },
        }),
        {
          kind: 'facts',
          rows: [
            [x('Who can lift it', 'Кто может снять', 'Kas var atcelt'), x('Quay Forum. PactLatch cannot.', 'Quay Forum. PactLatch не может.', 'Quay Forum. PactLatch nevar.')],
            [x('Your own account there', 'Ваш собственный аккаунт там', 'Jūsu paša konts tur'), x('Not touched', 'Не затронут', 'Nav skarts')],
          ],
        },
      ],
      acts: {
        back: { text: x('All connections', 'Все подключения', 'Visi savienojumi'), kind: 'quiet' },
        revoke: { text: t.stop, kind: 'ink' },
      },
    }),
    'curator-left': () => ({
      title: x('Courier has no curator', 'У Courier нет куратора', 'Courier nav kuratora'),
      crumb: x('Connections of Courier', 'Подключения Courier', 'Courier savienojumi'),
      frame: { org: ORG.name, env: 'live', user: STAFF.admin },
      lead: x(
        `Nobody answers for Courier since ${day('13:23')}. Both connections stay; only reading works.`,
        `С ${day('13:23')} за Courier никто не отвечает. Оба подключения остаются, работает только чтение.`,
        `Kopš ${day('13:23')} par Courier neviens neatbild. Abi savienojumi paliek, darbojas tikai lasīšana.`,
      ),
      blocks: [
        {
          kind: 'table',
          caption: x(`2 connections of Courier, ${ORG.name}`, `2 подключения Courier, ${ORG.name}`, `2 Courier savienojumi, ${ORG.name}`),
          head: [t.service, x('Still works', 'Продолжает работать', 'Joprojām darbojas'), x('Held', 'Удержано', 'Aizturēts')],
          rows: [
            { cells: [{ text: SITES.forum.name, note: SITES.forum.domain }, ring(x('Reading', 'Чтение', 'Lasīšana'), 'lit'), ring(x('Writing drafts', 'Черновики', 'Melnrakstu rakstīšana'), 'alert', x('no curator', 'нет куратора', 'nav kuratora'))] },
            { cells: [{ text: airline.name, note: airline.domain }, t.none, ring(x('Booking flights', 'Бронирование рейсов', 'Lidojumu rezervēšana'), 'alert', x('no curator', 'нет куратора', 'nav kuratora'))] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Sent from what is held', 'Отправлено из удержанного', 'Nosūtīts no aizturētā'), x('Nothing: no draft and no booking since 13:23 EET', 'Ничего: с 13:23 EET ни черновика, ни брони', 'Nekas: kopš 13:23 EET ne melnraksta, ne rezervācijas')],
            [x('Before', 'Раньше', 'Iepriekš'), x(`${STAFF.developer} answered for it; his account is deactivated`, `Отвечал ${STAFF.developer}; его учётная запись деактивирована`, `Atbildēja ${STAFF.developer}; viņa konts ir deaktivizēts`)],
            [x('Asked to answer now', 'Кого просят отвечать', 'Kam lūdz atbildēt'), [STAFF.admin, x('the reserve, told 13:23 EET', 'резерв, сообщено в 13:23 EET', 'rezerves atbildīgā, paziņots 13:23 EET')]],
            [x('When it is recorded', 'Когда это записывается', 'Kad to ieraksta'), x('The moment she accepts, with her name. Writing and booking then still need two people.', 'В момент принятия, с её именем. Для записи и бронирования затем нужны ещё два человека.', 'Brīdī, kad viņa pieņem, ar viņas vārdu. Rakstīšanai un rezervēšanai pēc tam vēl vajag divus cilvēkus.')],
          ],
        },
      ],
      acts: {
        assign: { text: x('Accept it yourself', 'Принять самой', 'Pieņemt pašai'), kind: 'primary' },
        grant: { text: x('Rights of Courier', 'Права Courier', 'Courier tiesības'), kind: 'quiet' },
        decision: { text: x('How a right is checked', 'Как проверяется право', 'Kā pārbauda tiesības'), kind: 'plain' },
      },
    }),
    empty: () => ({
      title,
      blocks: [
        {
          kind: 'empty',
          title: x('No connections yet', 'Подключений пока нет', 'Savienojumu vēl nav'),
          text: x(
            'A connection appears when an agent of yours signs in at a service and you agree. Each row will show the role, the rights, the last action, the term and the decision behind it.',
            'Подключение появляется, когда ваш агент входит в сервис, а вы соглашаетесь. В каждой строке будут роль, права, последнее действие, срок и решение, на котором оно основано.',
            'Savienojums parādās, kad jūsu aģents pierakstās pakalpojumā un jūs piekrītat. Katrā rindā būs loma, tiesības, pēdējā darbība, termiņš un lēmums, uz kura tas balstās.',
          ),
          links: [w.link('connect', x('Connect a service', 'Подключить сервис', 'Pievienot pakalpojumu')), w.link('agents', x('Open my agents', 'Открыть моих агентов', 'Atvērt manus aģentus'), 'quiet')],
        },
      ],
    }),
  };
  return states[state]?.();
};

const activity: AppBuild = (state, locale, w) => {
  const { x, day, eur, t } = kit(locale);
  const title = t.activity;
  const when = x('When', 'Когда', 'Kad');
  const actor = x('Actor', 'Кто действовал', 'Kas rīkojās');
  const connection = x('Connection', 'Подключение', 'Savienojums');
  const operation = x('Operation', 'Операция', 'Operācija');
  const receipt = x('Receipt', 'Квитанция', 'Kvīts');
  const grant = x('Grant', 'Поручение', 'Pilnvarojums');
  const decision = x('Decision', 'Решение', 'Lēmums');
  const head = [when, actor, connection, t.basis, operation, receipt];
  const on = (device: string, where: string, link: string): Cell => ({ text: `${agent.name}, ${device}`, note: x(`as ${link} at ${where}`, `как ${link} в ${where}`, `kā ${link} pakalpojumā ${where}`) });
  const noReceipt = x('None: a read leaves no receipt', 'Нет: чтение не оставляет квитанции', 'Nav: lasīšana neatstāj kvīti');
  // The basis of a row. open: the page that shows it, on a line of its own under the reference.
  const basisOf = (what: string, note: string, id: string, open?: string): Cell[] => [{ text: what, note }, mono(id), ...(open ? [{ text: x('Open the basis', 'Открыть основание', 'Atvērt pamatu'), href: open }] : [])];
  const once = x('once', 'разово', 'vienreiz');
  const d = deal(locale);
  const shopOrder = d.shopOrder;
  // The actions of Atlas, newest first. Each row carries the local references of its own chain and of nobody else's.
  const rows = {
    flight: (basis?: string, open?: string): Row => ({
      keys: { agent: 'atlas', site: 'air', role: 'traveler', version: '2.1', env: 'test', date: 'today', result: 'done' },
      cells: [
        day('14:12'),
        on(t.laptop, airline.name, airline.link),
        mono(REFS.air.con),
        basisOf(decision, x('revision 2, once', 'версия условий 2, разово', '2. noteikumu versija, vienreiz'), REFS.air.decision, basis),
        [mono(IDS.operation), { text: '', note: x(`flight booked, ${eur(20600)}`, `рейс забронирован, ${eur(20600)}`, `lidojums rezervēts, ${eur(20600)}`) }],
        part(open ? { text: IDS.receipt, href: open } : { text: IDS.receipt, code: true }),
      ],
    }),
    // The same row while the ticket is not confirmed: booked and paid, and no receipt.
    unticketed: (stages: string): Row => ({
      cells: [
        day('14:12'),
        on(t.laptop, airline.name, airline.link),
        mono(REFS.air.con),
        basisOf(decision, x('revision 2, once', 'версия условий 2, разово', '2. noteikumu versija, vienreiz'), REFS.air.decision),
        [mono(IDS.operation), { text: x('Ticket not confirmed', 'Билет не подтверждён', 'Biļete nav apstiprināta'), tone: 'open' }, { text: x('Open the stages', 'Открыть этапы', 'Atvērt posmus'), href: stages }],
        x('None yet', 'Пока нет', 'Vēl nav'),
      ],
    }),
    first: (basis?: string): Row => ({
      keys: { agent: 'atlas', site: 'forum', role: 'member', version: '2.1', env: 'test', date: 'today', result: 'done' },
      cells: [
        day('14:12'),
        on(t.laptop, shopOrder.name, shopOrder.link),
        mono(REFS.forum.con),
        basisOf(decision, once, REFS.order.decision, basis),
        [mono(SHOP_ORDER.operation), { text: '', note: `${shopOrder.number}, ${shopOrder.total}` }],
        part(mono(SHOP_ORDER.receipt) as { text: string }),
      ],
    }),
    room: (basis?: string): Row => ({
      keys: { agent: 'atlas', site: 'hotel', role: 'guest', version: '2.1', env: 'test', date: 'today', result: 'done' },
      cells: [
        day('14:08'),
        on(t.laptop, SITES.hotel.name, SITES.hotel.link),
        mono(REFS.hotel.con),
        basisOf(decision, once, REFS.room.decision, basis),
        [mono(REFS.room.operation), { text: '', note: x(`room reserved, ${eur(29900)}`, `забронирован номер, ${eur(29900)}`, `rezervēts numurs, ${eur(29900)}`) }],
        part(mono(REFS.room.receipt) as { text: string }),
      ],
    }),
    fare: (basis?: string): Row => ({
      keys: { agent: 'atlas', site: 'air', role: 'traveler', version: '2.1', env: 'test', date: 'today', result: 'done' },
      cells: [
        day('10:15'),
        on(t.laptop, airline.name, airline.link),
        mono(REFS.air.con),
        basisOf(grant, x(`flights up to ${eur(airline.limit)}`, `рейсы до ${eur(airline.limit)}`, `lidojumi līdz ${eur(airline.limit)}`), REFS.air.grant, basis),
        [mono('op_1d6a8f3b'), { text: '', note: x(`flight booked, ${eur(SPENT)}`, `рейс забронирован, ${eur(SPENT)}`, `lidojums rezervēts, ${eur(SPENT)}`) }],
        part(mono('rcp_3t7v5q2k') as { text: string }),
      ],
    }),
    // A request sent two minutes before Atlas was revoked: it stays in the history with the outcome that was read later.
    hold: (): Row => ({
      cells: [
        day('11:58', 30),
        on(t.laptop, SITES.hotel.name, SITES.hotel.link),
        mono(REFS.hotel.con),
        basisOf(grant, x('search, reserve', 'поиск, бронирование', 'meklēšana, rezervēšana'), REFS.hotel.grant),
        [mono(OPS_IDS.hotel), { text: '', note: x('room requested, not carried out', 'запрос номера, не выполнен', 'numura pieprasījums, nav izpildīts') }],
        x('None: nothing was done', 'Нет: ничего не сделано', 'Nav: nekas nav izdarīts'),
      ],
    }),
    revoked: (): Row => ({
      cells: [
        day('12:00', 30),
        { text: PEOPLE.owner, note: x('the owner', 'владелец', 'īpašnieks') },
        x('All 4 of Atlas', 'Все 4 у Atlas', 'Visi 4 Atlas'),
        basisOf(decision, x('for good', 'навсегда', 'uz visiem laikiem'), REV_ID),
        x('Atlas revoked', 'Atlas отозван', 'Atlas atsaukts'),
        t.none,
      ],
    }),
    draft: (basis?: string): Row => ({
      keys: { agent: 'atlas', site: 'forum', role: 'member', version: '2.1', env: 'test', date: 'today', result: 'done' },
      cells: [
        day('13:23'),
        on(t.laptop, SITES.forum.name, SITES.forum.link),
        mono(REFS.forum.con),
        basisOf(grant, x('read, draft', 'чтение, черновики', 'lasīšana, melnraksti'), REFS.forum.grant, basis),
        [mono('op_4c8e1a7d'), { text: '', note: x('reply drafted', 'подготовлен черновик ответа', 'sagatavots atbildes melnraksts') }],
        part(mono('rcp_2k9d6f3b') as { text: string }),
      ],
    }),
    signin: (open?: string): Row => ({
      keys: { agent: 'atlas', site: 'forum', role: 'member', version: '2.1', env: 'test', date: 'today', result: 'signed-in' },
      cells: [
        day('13:21'),
        on(t.laptop, SITES.forum.name, SITES.forum.link),
        mono(REFS.forum.con),
        x('The connection: a sign-in needs no grant', 'Подключение: для входа поручение не нужно', 'Savienojums: pierakstīšanās pilnvarojumu neprasa'),
        open ? { text: x('None: a sign-in', 'Нет: только вход', 'Nav: tikai pierakstīšanās'), href: open } : x('None: a sign-in', 'Нет: только вход', 'Nav: tikai pierakstīšanās'),
        t.none,
      ],
    }),
    search: (basis?: string): Row => ({
      keys: { agent: 'atlas', site: 'hotel', role: 'guest', version: '2.1', env: 'test', date: 'week', result: 'done' },
      cells: [
        day('09:38', 28),
        on(t.laptop, SITES.hotel.name, SITES.hotel.link),
        mono(REFS.hotel.con),
        basisOf(grant, x('search', 'поиск', 'meklēšana'), REFS.hotel.grant, basis),
        [mono('op_5a2f9c1e'), { text: '', note: x('rooms searched', 'поиск номеров', 'meklēti numuri') }],
        noReceipt,
      ],
    }),
    order: (basis?: string): Row => ({
      keys: { agent: 'atlas', site: 'shop', role: 'buyer', version: '2.0', env: 'test', date: 'week', result: 'done' },
      cells: [
        day('16:05', 27),
        on(t.laptop, SITES.shop.name, SITES.shop.link),
        mono(REFS.shop.con),
        basisOf(grant, x(`orders up to ${eur(5000)}`, `заказы до ${eur(5000)}`, `pasūtījumi līdz ${eur(5000)}`), REFS.shop.grant, basis),
        [mono('op_7b3d2e9f'), { text: '', note: x(`order placed, ${eur(1850)}`, `заказ оформлен, ${eur(1850)}`, `pasūtījums veikts, ${eur(1850)}`) }],
        part(mono('rcp_8h4w2n6c') as { text: string }),
      ],
    }),
  };
  const lead = x(
    'What Atlas did and on what basis, newest first.',
    'Что делал Atlas и на каком основании, сначала новое.',
    'Ko Atlas darīja un uz kāda pamata, jaunākais vispirms.',
  );
  // The chain behind one receipt, link by link.
  const step = (titleOf: string, status: Cell, rowsOf: Rows, by?: string) => ({ title: titleOf, status, rows: rowsOf, by });
  const id = x('Reference', 'Ссылка', 'Atsauce');
  const counted = x('8 actions, 27 to 29 Dec 2026', '8 действий, 27–29 декабря 2026', '8 darbības, 2026. gada 27.–29. decembris');
  const agreedTerms = x('Terms you agreed to', 'Согласованные условия', 'Saskaņotie noteikumi');
  const firstTerms = x('Revision 1', 'Версия условий 1', '1. noteikumu versija');
  // What stands behind one receipt, from the installation to the acknowledgment. Every reference is of that operation alone.
  const chain = (of: { place: { name: string; domain: string; link: string }; con: string; decision: string; decided: string; grant: Cell[]; version: string; terms: Rows; operation: string; fact: string; read: string; receipt: string; acked: string; acts: AppSpec['acts'] }): AppSpec => ({
    title: x('What stands behind this receipt', 'Что стоит за этой квитанцией', 'Kas stāv aiz šīs kvīts'),
    crumb: of.receipt,
    lead: x(
      'From the installation that acted to the receipt.',
      'От установки, которая действовала, до квитанции.',
      'No instalācijas, kas rīkojās, līdz kvītij.',
    ),
    blocks: [
      {
        kind: 'parts',
        ordered: true,
        items: [
          step(t.instance, ring(t.active, 'lit'), [[x('Which', 'Какой', 'Kurš'), `${agent.name}, ${t.laptop}`], [x('Key', 'Ключ', 'Atslēga'), mono(KEY)]]),
          step(connection, ring(t.active, 'lit'), [[t.service, [of.place.name, mono(of.place.domain)]], [x('Name there', 'Имя там', 'Vārds tur'), mono(of.place.link)], [id, mono(of.con)]]),
          step(
            x('Authority', 'Полномочие', 'Pilnvara'),
            ring(x('Your one-time decision', 'Ваше разовое решение', 'Jūsu vienreizējs lēmums'), 'held'),
            [
              [x('Decided by', 'Решил', 'Lēma'), [PEOPLE.owner, day(of.decided)]],
              [id, mono(of.decision)],
              [grant, of.grant],
            ],
          ),
          step(x('Consent version', 'Версия согласия', 'Piekrišanas versija'), ring(of.version, 'held'), of.terms),
          step(operation, ring(x('Done', 'Выполнено', 'Izpildīts'), 'held'), [[id, mono(of.operation)], [x('Sent', 'Отправлено', 'Nosūtīts'), day(of.decided)]]),
          step(
            x('Observations', 'Наблюдения', 'Novērojumi'),
            ring(x('Facts match', 'Факты совпадают', 'Fakti sakrīt'), 'held'),
            [[x(`The record of ${of.place.name}`, `Запись ${of.place.name}`, `${of.place.name} ieraksts`), [of.fact, day(of.read)]]],
          ),
          step(receipt, ring(x('Acknowledged', 'Получена', 'Saņemta'), 'held'), [[id, mono(of.receipt)], [x(`Acknowledged by ${of.place.name}`, `Получена: ${of.place.name}`, `Saņēma ${of.place.name}`), day(of.acked)]]),
        ],
      },
      {
        kind: 'facts',
        rows: [
          [
            x('Not on this page', 'Чего нет на этой странице', 'Kā šajā lapā nav'),
            { text: x(`Connections of Atlas at other services, and anything ${of.place.name} holds beyond ${of.place.link}`, `Подключения Atlas к другим сервисам и всё, что ${of.place.name} хранит помимо ${of.place.link}`, `Atlas savienojumi ar citiem pakalpojumiem un viss, ko ${of.place.name} glabā ārpus ${of.place.link}`), withheld: true },
          ],
        ],
      },
    ],
    acts: of.acts,
  });
  const states: Record<string, () => AppSpec> = {
    timeline: () => ({
      title,
      lead,
      actsAt: 'head',
      blocks: [
        {
          kind: 'table',
          caption: counted,
          head,
          rows: [
            rows.flight(w.to('open-basis'), w.to('open-receipt')),
            rows.first(w.to('first-basis')),
            rows.room(w.to('room-basis')),
            rows.draft(w.to('draft-basis')),
            rows.signin(w.to('sign-in')),
            rows.fare(w.to('fare-basis')),
            rows.search(w.to('search-basis')),
            rows.order(w.to('order-basis')),
          ],
        },
      ],
      acts: {
        filter: { text: x('Filter', 'Фильтр', 'Filtrēt'), kind: 'quiet' },
        profiles: { text: x('Profile changes at Quay Forum', 'Изменения профиля Quay Forum', 'Quay Forum profilu izmaiņas'), kind: 'plain' },
      },
      events: { 'ticket-open': x('The ticket is not confirmed yet', 'Билет ещё не подтверждён', 'Biļete vēl nav apstiprināta') },
    }),
    'agent-revoked': () => ({
      title,
      crumb: agent.name,
      lead: x(
        'Atlas was revoked for good on 30 Dec 2026 at 12:00 EET. What it did before stays here.',
        'Atlas отозван навсегда 30 декабря 2026 в 12:00 EET. То, что он сделал до этого, остаётся здесь.',
        'Atlas tika atsaukts uz visiem laikiem 2026. gada 30. decembrī plkst. 12:00 EET. Iepriekš paveiktais paliek šeit.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('10 entries, 27 to 30 Dec 2026', '10 записей, 27–30 декабря 2026', '10 ieraksti, 2026. gada 27.–30. decembris'),
          head,
          rows: [rows.revoked(), rows.hold(), rows.flight(), rows.first(), rows.room(), rows.draft(), rows.signin(), rows.fare(), rows.search(), rows.order()],
        },
      ],
      acts: { revocation: { text: x('Open the revocation', 'Открыть отзыв', 'Atvērt atsaukšanu'), kind: 'quiet' } },
    }),
    basis: () =>
      chain({
        place: airline,
        con: REFS.air.con,
        decision: REFS.air.decision,
        decided: '14:12',
        grant: [mono(REFS.air.grant), x('Not used: it never covers a changed price', 'Не использовано: изменённую цену оно не покрывает', 'Nav izmantots: mainītu cenu tas neaptver')],
        version: x('Revision 2', 'Версия условий 2', '2. noteikumu versija'),
        terms: [
          [agreedTerms, x(`${eur(20600)}, with the fee of revision 2`, `${eur(20600)}, со сбором версии 2`, `${eur(20600)}, ar 2. versijas nodevu`)],
          [firstTerms, x(`${eur(19900)}. Void since the fee changed; nothing was charged under it`, `${eur(19900)}. Недействительна после изменения сбора; по ней ничего не списано`, `${eur(19900)}. Nav spēkā kopš nodevas maiņas; pēc tās nekas nav iekasēts`)],
        ],
        operation: IDS.operation,
        fact: x(`booking ${IDS.booking}, ${eur(20600)}`, `бронь ${IDS.booking}, ${eur(20600)}`, `rezervācija ${IDS.booking}, ${eur(20600)}`),
        read: '14:13',
        receipt: IDS.receipt,
        acked: '14:13',
        acts: {
          back: { text: x('Back to the receipt', 'Назад к квитанции', 'Atpakaļ pie kvīts'), kind: 'quiet' },
          revisions: { text: x('Both decision revisions', 'Обе версии решения', 'Abas lēmuma versijas'), kind: 'quiet' },
          timeline: { text: x('All activity', 'Вся история', 'Visa vēsture'), kind: 'plain' },
        },
      }),
    'basis-hotel': () =>
      chain({
        place: SITES.hotel,
        con: REFS.hotel.con,
        decision: REFS.room.decision,
        decided: '14:08',
        grant: [mono(REFS.hotel.grant), x('Not used: it covers only a stay with free cancellation', 'Не использовано: оно покрывает только проживание с бесплатной отменой', 'Nav izmantots: tas aptver tikai uzturēšanos ar bezmaksas atcelšanu')],
        version: x('The changed terms', 'Изменённые условия', 'Mainītie noteikumi'),
        terms: [
          [agreedTerms, x(`${eur(29900)}, 3 nights, cancellation not free`, `${eur(29900)}, 3 ночи, отмена не бесплатная`, `${eur(29900)}, 3 naktis, atcelšana nav bez maksas`)],
          [x('Earlier terms', 'Прежние условия', 'Iepriekšējie noteikumi'), x(`${eur(29900)} with free cancellation. Void since the hotel removed it; nothing was charged under them`, `${eur(29900)} с бесплатной отменой. Недействительны: отель её убрал; по ним ничего не списано`, `${eur(29900)} ar bezmaksas atcelšanu. Nav spēkā, jo viesnīca to noņēma; pēc tiem nekas nav iekasēts`)],
        ],
        operation: REFS.room.operation,
        fact: x(`3 nights reserved, ${eur(29900)} charged`, `забронировано 3 ночи, списано ${eur(29900)}`, `rezervētas 3 naktis, iekasēti ${eur(29900)}`),
        read: '14:09',
        receipt: REFS.room.receipt,
        acked: '14:09',
        acts: {
          result: { text: x('Open the result', 'Открыть результат', 'Atvērt rezultātu'), kind: 'quiet' },
          grant: { text: x('The grant at Hotel Linden', 'Поручение в Hotel Linden', 'Pilnvarojums Hotel Linden'), kind: 'quiet' },
          timeline: { text: x('All activity', 'Вся история', 'Visa vēsture'), kind: 'plain' },
        },
      }),
    'basis-order': () =>
      chain({
        place: shopOrder,
        con: REFS.forum.con,
        decision: REFS.order.decision,
        decided: '14:12',
        grant: [mono(REFS.order.grant), shopOrder.grant, x('Not used: the shop wants the owner to confirm the first order', 'Не использовано: первый заказ должен подтвердить владелец', 'Nav izmantots: pirmo pasūtījumu jāapstiprina īpašniekam')],
        version: x('The terms as asked', 'Условия без изменений', 'Noteikumi, kā prasīts'),
        terms: [
          [x('Item', 'Товар', 'Prece'), shopOrder.item],
          [agreedTerms, x(`${shopOrder.total}: ${eur(SHOP_ORDER.price)} and shipping ${eur(SHOP_ORDER.shipping)}`, `${shopOrder.total}: ${eur(SHOP_ORDER.price)} и доставка ${eur(SHOP_ORDER.shipping)}`, `${shopOrder.total}: ${eur(SHOP_ORDER.price)} un piegāde ${eur(SHOP_ORDER.shipping)}`)],
        ],
        operation: SHOP_ORDER.operation,
        fact: `${shopOrder.number}, ${shopOrder.paid}`,
        read: '14:13',
        receipt: SHOP_ORDER.receipt,
        acked: '14:13',
        acts: {
          back: { text: x('Back to the receipt', 'Назад к квитанции', 'Atpakaļ pie kvīts'), kind: 'quiet' },
          grant: { text: x('The order right', 'Право заказывать', 'Tiesības pasūtīt'), kind: 'quiet' },
          timeline: { text: x('All activity', 'Вся история', 'Visa vēsture'), kind: 'plain' },
        },
      }),
    'flight-open': () => ({
      title: x('Paid, the ticket is not confirmed', 'Оплачено, билет не подтверждён', 'Samaksāts, biļete nav apstiprināta'),
      crumb: IDS.operation,
      lead: x(
        'The history as of 29 Dec 2026, 14:14 EET. The flight has no receipt until ticketing answers.',
        'История на 29 декабря 2026, 14:14 EET. Квитанции за рейс нет, пока не ответит система билетов.',
        'Vēsture uz 2026. gada 29. decembri, 14:14 EET. Lidojumam nav kvīts, līdz atbildēs biļešu sistēma.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('The flight, from three systems of Linnet Air', 'Рейс по трём системам Linnet Air', 'Lidojums trijās Linnet Air sistēmās'),
          head: [x('Stage', 'Этап', 'Posms'), x('State', 'Состояние', 'Stāvoklis'), x('System of record', 'Система учёта', 'Uzskaites sistēma'), x('Read', 'Прочитано', 'Nolasīts')],
          rows: [
            { cells: [d.stages.booking, mark(d.stages.held), d.stages.record.booking, '14:13 EET'] },
            { cells: [d.stages.payment, mark(d.stages.paid), d.stages.record.payment, '14:13 EET'] },
            { cells: [d.stages.ticket, mark(d.stages.ticket_unknown), d.stages.record.ticket, x('asked 14:14 EET', 'запрос в 14:14 EET', 'jautāts 14:14 EET')] },
          ],
        },
        { kind: 'table', caption: counted, head, rows: [rows.unticketed(w.to('stages')), rows.first(), rows.room(), rows.draft(), rows.signin(), rows.fare(), rows.search(), rows.order()] },
      ],
      events: { ticketed: x('Ticketing confirms the ticket', 'Билет подтверждён', 'Biļete ir apstiprināta') },
    }),
    profiles: () => ({
      title: x('Profile changes at Quay Forum', 'Изменения профиля на Quay Forum', 'Quay Forum profilu izmaiņas'),
      crumb: SITES.forum.link,
      lead: x(
        'The site changed its profiles twice. Atlas stayed member-42 there, with one history.',
        'Сайт дважды менял профили. Atlas остался там участником member-42 с одной историей.',
        'Vietne divreiz mainīja profilus. Atlas tur palika member-42 ar vienu vēsturi.',
      ),
      blocks: [
        {
          kind: 'history',
          items: [
            { time: REGISTERED(locale), who: SITES.forum.name, what: x('Registered member-42. L1 only: sign-in. Connection version 1.', 'Зарегистрировал member-42. Только L1: вход. Версия подключения 1.', 'Reģistrēja member-42. Tikai L1: pierakstīšanās. Savienojuma versija 1.') },
            { time: day('09:40', 28), who: SITES.forum.name, what: x('Added L2, L3 and L4 for its shop. Connection version 2. No right came with them.', 'Добавил L2, L3 и L4 для магазина. Версия подключения 2. Прав это не дало.', 'Pievienoja L2, L3 un L4 savam veikalam. Savienojuma versija 2. Tiesības tas nedeva.') },
            { time: day('13:23'), who: PEOPLE.owner, what: x(`Gave the right to order up to ${eur(SHOP_ORDER.limit)}, separately.`, `Отдельно выдал право заказывать до ${eur(SHOP_ORDER.limit)}.`, `Atsevišķi deva tiesības pasūtīt līdz ${eur(SHOP_ORDER.limit)}.`) },
            { time: day('14:32'), who: SITES.forum.name, what: x('Limited the connection to L2. Connection version 3. New orders are refused.', 'Ограничил подключение до L2. Версия подключения 3. Новые заказы отклоняются.', 'Ierobežoja savienojumu līdz L2. Savienojuma versija 3. Jauni pasūtījumi tiek noraidīti.') },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [connection, [mono(REFS.forum.con), mono(SITES.forum.link)]],
            [x('The order right', 'Право заказывать', 'Tiesības pasūtīt'), ring(x('Given, not usable while L3 is off', 'Выдано, но не действует, пока L3 выключен', 'Piešķirtas, bet nav lietojamas, kamēr L3 ir izslēgts'), 'open')],
            [x('Results and receipts', 'Результаты и квитанции', 'Rezultāti un kvītis'), ring(x('Readable as before', 'Доступны для чтения, как раньше', 'Lasāmi kā līdz šim'), 'held')],
          ],
        },
      ],
      acts: { connections: { text: x('Open the connections', 'Открыть подключения', 'Atvērt savienojumus'), kind: 'quiet' } },
    }),
    'sign-in-only': () => ({
      title: x('A sign-in with no operation', 'Вход без операции', 'Pierakstīšanās bez operācijas'),
      crumb: SITES.forum.name,
      lead: x(
        'Atlas only signed in at Quay Forum. There is nothing to prove, so there is no receipt.',
        'Atlas только вошёл на Quay Forum. Доказывать нечего, поэтому квитанции нет.',
        'Atlas tikai pierakstījās Quay Forum. Nav ko pierādīt, tāpēc kvīts nav.',
      ),
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            step(t.instance, ring(t.active, 'lit'), [[x('Which', 'Какой', 'Kurš'), `${agent.name}, ${t.laptop}`]]),
            step(connection, ring(x('Signed in', 'Вход выполнен', 'Pierakstījies'), 'held'), [[x('Name there', 'Имя там', 'Vārds tur'), mono(SITES.forum.link)], [id, mono(REFS.forum.con)], [when, day('13:21')]]),
            step(grant, ring(x('Not used', 'Не использовано', 'Nav izmantots'), 'over'), [[x('Why', 'Почему', 'Kāpēc'), x('Signing in is a right of the connection, not of a grant', 'Вход — право подключения, а не поручения', 'Pierakstīšanās ir savienojuma, nevis pilnvarojuma tiesība')]]),
            step(operation, ring(t.none, 'over'), [[x('Why', 'Почему', 'Kāpēc'), x('Nothing was asked of Quay Forum', 'У Quay Forum ничего не запрошено', 'Quay Forum nekas netika lūgts')]]),
            step(receipt, ring(t.none, 'over'), [[x('Why', 'Почему', 'Kāpēc'), x('A receipt records an operation. There was none.', 'Квитанция фиксирует операцию. Её не было.', 'Kvīts fiksē operāciju. Tās nebija.')]]),
          ],
        },
      ],
      acts: {
        back: { text: x('All activity', 'Вся история', 'Visa vēsture'), kind: 'quiet' },
        connection: { text: x('Open the connections', 'Открыть подключения', 'Atvērt savienojumus'), kind: 'plain' },
      },
    }),
    'after-revocation': () => ({
      title: x('History of an ended connection', 'История прекращённого подключения', 'Izbeigta savienojuma vēsture'),
      crumb: SITES.forum.name,
      lead: x(
        'The connection of Atlas with Quay Forum has ended. What it did there stays readable to you.',
        'Подключение Atlas к Quay Forum прекращено. То, что он там делал, вы по-прежнему можете читать.',
        'Atlas savienojums ar Quay Forum ir izbeigts. Tur paveiktais paliek jums lasāms.',
      ),
      marks: [
        [connection, ring(t.ended, 'over', day('12:00', 30))],
        [x('History', 'История', 'Vēsture'), ring(x('Readable', 'Доступна для чтения', 'Lasāma'), 'held')],
        [x('Kept until', 'Хранится до', 'Glabā līdz'), x('30 Dec 2027', '30 декабря 2027', '2027. gada 30. decembrim')],
      ],
      blocks: [
        { kind: 'table', caption: x('3 actions at Quay Forum before the end', '3 действия на Quay Forum до прекращения', '3 darbības Quay Forum pirms izbeigšanas'), head, rows: [rows.first(), rows.draft(), rows.signin()] },
        {
          kind: 'facts',
          rows: [
            [x('Who can read it', 'Кто может читать', 'Kas var lasīt'), x('You. An auditor only with access granted to them, checked on its own.', 'Вы. Аудитор — только с выданным ему доступом, который проверяется отдельно.', 'Jūs. Auditors tikai ar tam piešķirtu piekļuvi, ko pārbauda atsevišķi.')],
            [x('What Quay Forum keeps', 'Что хранит Quay Forum', 'Ko glabā Quay Forum'), x('Its own log under member-42, by its own rules', 'Свой журнал под именем member-42, по своим правилам', 'Savu žurnālu ar vārdu member-42, pēc saviem noteikumiem')],
            [x('A new grant later', 'Новое поручение позже', 'Jauns pilnvarojums vēlāk'), x('Starts a new chain. It does not change this history.', 'Начинает новую цепочку. Эту историю оно не меняет.', 'Sāk jaunu ķēdi. Šo vēsturi tas nemaina.')],
          ],
        },
      ],
      acts: {
        revocation: { text: x('Open the revocation', 'Открыть отзыв', 'Atvērt atsaukšanu'), kind: 'quiet' },
        timeline: { text: x('All activity', 'Вся история', 'Visa vēsture'), kind: 'plain' },
      },
    }),
    filtered: () => ({
      title,
      lead: x('What Atlas did today at Quay Forum.', 'Что Atlas сделал сегодня на Quay Forum.', 'Ko Atlas šodien darīja Quay Forum.'),
      blocks: [
        sift(
          locale,
          x('Filter the activity', 'Фильтр истории', 'Filtrēt vēsturi'),
          [
            ['agent', t.agent, [['atlas', agent.name]]],
            ['site', x('Site', 'Сайт', 'Vietne'), [['forum', SITES.forum.name], ['hotel', SITES.hotel.name], ['shop', SITES.shop.name], ['air', airline.name]]],
            ['role', x('Role', 'Роль', 'Loma'), [['member', x('Agent member', 'Участник-агент', 'Dalībnieks aģents')], ['guest', x("Guest's agent", 'Агент гостя', 'Viesa aģents')], ['buyer', x("Buyer's agent", 'Агент покупателя', 'Pircēja aģents')], ['traveler', x("Traveler's agent", 'Агент пассажира', 'Ceļotāja aģents')]]],
            ['version', x('Version', 'Версия', 'Versija'), [['2.1', '2.1'], ['2.0', '2.0']]],
            ['env', t.environment, [['test', t.test], ['live', t.live]]],
            ['date', x('Date', 'Дата', 'Datums'), [['today', x('Today', 'Сегодня', 'Šodien')], ['week', x('Earlier this week', 'Ранее на этой неделе', 'Agrāk šonedēļ')]]],
            ['result', x('Result', 'Результат', 'Rezultāts'), [['done', x('Done', 'Выполнено', 'Izpildīts')], ['signed-in', x('Sign-in only', 'Только вход', 'Tikai pierakstīšanās')], ['refused', x('Refused', 'Отказано', 'Atteikts')]]],
          ],
          { site: 'forum', date: 'today' },
          w.to('clear'),
          {
            title: x('No action matches', 'Ни одно действие не подходит', 'Neviena darbība neatbilst'),
            text: x('Clear the filters to see all 8 actions.', 'Сбросьте фильтры, чтобы увидеть все 8 действий.', 'Notīriet filtrus, lai redzētu visas 8 darbības.'),
          },
        ),
        { kind: 'table', caption: title, head, rows: [rows.flight(), rows.first(), rows.room(), rows.draft(), rows.signin(), rows.fare(), rows.search(), rows.order()] },
      ],
    }),
    empty: () => ({
      title,
      blocks: [
        {
          kind: 'empty',
          title: x('No activity yet', 'Действий пока нет', 'Darbību vēl nav'),
          text: x(
            'The first row appears when an agent of yours signs in at a service. Each row will lead from the agent to the connection, the basis, the operation and its receipt.',
            'Первая строка появится, когда ваш агент войдёт в сервис. Каждая строка будет вести от агента к подключению, основанию, операции и её квитанции.',
            'Pirmā rinda parādīsies, kad jūsu aģents pierakstīsies pakalpojumā. Katra rinda vedīs no aģenta līdz savienojumam, pamatam, operācijai un tās kvītij.',
          ),
          links: [w.link('connections', x('Open the connections', 'Открыть подключения', 'Atvērt savienojumus'))],
        },
      ],
    }),
  };
  return states[state]?.();
};

const revoke: AppBuild = (state, locale, w) => {
  const { x, day, eur, t } = kit(locale);
  const crumb = agent.name;
  const left = eur(airline.limit - SPENT);
  const limit = eur(airline.limit);
  const forGood = (id: SiteId) => x(`Access of ${SITES[id].link} ends for good`, `Доступ ${SITES[id].link} прекращается навсегда`, `${SITES[id].link} piekļuve beidzas uz visiem laikiem`);
  const notRecalled = x('Not canceled: only Hotel Linden can cancel what it already holds', 'Не отменяется: отменить то, что уже у Hotel Linden, может только он сам', 'Netiek atcelts: to, kas jau ir Hotel Linden, var atcelt tikai tas pats');
  const sentLabel = x('Already sent', 'Уже отправлено', 'Jau nosūtīts');
  const notCanceled = x('Not canceled: the hotel decides', 'Не отменяется: решает отель', 'Netiek atcelta: lemj viesnīca');
  const airEnds = x('Its grant ends at PactLatch at once. It holds no account of Atlas and has nothing to confirm.', 'Поручение прекращается в PactLatch сразу. Аккаунта Atlas там нет, подтверждать нечего.', 'Pilnvarojums beidzas PactLatch uzreiz. Atlas konta tur nav, nav ko apstiprināt.');
  // What revoking the agent touches: the services, what was sent and cannot be recalled, what stays.
  const touched = (): Block[] => [
    {
      kind: 'table',
      caption: x('4 services lose Atlas', '4 сервиса теряют Atlas', '4 pakalpojumi zaudē Atlas'),
      head: [t.service, x('Name there', 'Имя там', 'Vārds tur'), x('What ends', 'Что прекращается', 'Kas beidzas'), x('Confirmation', 'Подтверждение', 'Apstiprinājums')],
      rows: [
        ...SITE_IDS.map((id): Row => ({
          cells: [
            { text: SITES[id].name, note: SITES[id].domain },
            mono(SITES[id].link),
            x('Sign-in and every granted right', 'Вход и все выданные права', 'Pierakstīšanās un visas piešķirtās tiesības'),
            x('Its own, after a notice from PactLatch', 'Своё, после уведомления от PactLatch', 'Savs, pēc PactLatch paziņojuma'),
          ],
        })),
        { cells: [{ text: airline.name, note: airline.domain }, mono(airline.link), x(`The flights grant, ${left} left`, `Поручение на рейсы, остаток ${left}`, `Lidojumu pilnvarojums, atlikums ${left}`), x('None needed: it ends at PactLatch at once', 'Не нужно: прекращается в PactLatch сразу', 'Nav vajadzīgs: beidzas PactLatch uzreiz')] },
      ],
    },
    {
      kind: 'facts',
      rows: [
        [sentLabel, [t.hold, { text: day('11:58', 30), note: x('its outcome is not known yet', 'исход пока неизвестен', 'iznākums vēl nav zināms') }, ring(notCanceled, 'open')]],
        [x('Finished', 'Завершено', 'Pabeigts'), x('Every result and receipt stays', 'Все результаты и квитанции остаются', 'Visi rezultāti un kvītis paliek')],
        [x('Also ends', 'Также прекращается', 'Beidzas arī'), x('The keys of Laptop and Server', 'Ключи установок «Ноутбук» и «Сервер»', 'Instalāciju «Klēpjdators» un «Serveris» atslēgas')],
        [x('Your own accounts', 'Ваши собственные аккаунты', 'Jūsu paša konti'), x('Not touched', 'Не затронуты', 'Nav skarti')],
      ],
    },
  ];
  // A revocation that got no answer. Whether it was recorded is not known, so nothing here says that access stopped.
  const chosen = x('What you confirmed: the flights grant, every grant of Atlas, or all access', 'То, что вы подтвердили: поручение на рейсы, все поручения Atlas или весь доступ', 'Tas, ko apstiprinājāt: lidojumu pilnvarojums, visi Atlas pilnvarojumi vai visa piekļuve');
  // Stopping Atlas at one service, asked from its row of the passport: the same five steps, for the hotel and for the shop.
  type Single = 'hotel' | 'shop';
  const cut = (id: Single) => {
    const { name, link } = SITES[id];
    const hotel = id === 'hotel';
    const does = hotel
      ? x(`Search rooms, reserve a stay up to ${eur(30000)} in total`, `Искать номера, бронировать проживание всего до ${eur(30000)}`, `Meklēt numurus, rezervēt uzturēšanos kopā līdz ${eur(30000)}`)
      : x(`Browse the catalog, order up to ${eur(5000)} in total`, `Смотреть каталог, заказывать всего до ${eur(5000)}`, `Skatīt katalogu, pasūtīt kopā līdz ${eur(5000)}`);
    const keep = x('Keep the connection', 'Оставить подключение', 'Paturēt savienojumu');
    const revokeIt = x(`Revoke ${name}`, `Отозвать доступ: ${name}`, `Atsaukt: ${name}`);
    const nothingSent = x('Nothing: no request is open there', 'Ничего: открытых запросов там нет', 'Nekas: atvērtu pieprasījumu tur nav');
    const others = PLACE_IDS.filter((each) => each !== id).map((each) => PLACES[each].name).join(', ');
    const history = { text: t.activity, kind: 'quiet' as const };
    const touches: Block[] = [
      {
        kind: 'facts',
        rows: [
          [x('What ends', 'Что прекращается', 'Kas beidzas'), [mono(link), x(`Sign-in at ${name}. ${does}`, `Вход в ${name}. ${does}`, `Pierakstīšanās pakalpojumā ${name}. ${does}`)]],
          [sentLabel, hotel ? [t.hold, { text: day('11:58', 30), note: x('its outcome is not known yet', 'исход пока неизвестен', 'iznākums vēl nav zināms') }, ring(notCanceled, 'open')] : nothingSent],
          [x('Confirmation', 'Подтверждение', 'Apstiprinājums'), x(`${name} confirms on its own, after a notice from PactLatch`, `${name} подтверждает сам, после уведомления от PactLatch`, `${name} apstiprina pats, pēc PactLatch paziņojuma`)],
          [x('Not touched', 'Не затронуто', 'Netiek skarts'), [others, x('the keys of Laptop and Server', 'ключи установок «Ноутбук» и «Сервер»', 'instalāciju «Klēpjdators» un «Serveris» atslēgas'), x(`your own account at ${name}`, `ваш собственный аккаунт в ${name}`, `jūsu paša konts pakalpojumā ${name}`)]],
          [t.history, t.kept],
        ],
      },
    ];
    const title = x(`Atlas at ${name}`, `Atlas в ${name}`, `Atlas pakalpojumā ${name}`);
    return {
      scope: (): AppSpec => ({
        title: x(`What do you want to stop at ${name}?`, `Что остановить в ${name}?`, `Ko apturēt pakalpojumā ${name}?`),
        crumb,
        lead: x(
          `Atlas acts there as ${link}. Nothing is revoked on this page.`,
          `Atlas действует там как ${link}. На этой странице ничего не отзывается.`,
          `Atlas tur rīkojas kā ${link}. Šajā lapā nekas netiek atsaukts.`,
        ),
        blocks: [
          {
            kind: 'form',
            action: w.to('continue'),
            submit: x('Show what it touches', 'Показать, что будет затронуто', 'Parādīt, ko tas skar'),
            cancel: w.link('cancel', x('Stop nothing', 'Ничего не останавливать', 'Neko neapturēt'), 'quiet'),
            fields: [
              {
                name: 'scope',
                label: x('Scope', 'Что отозвать', 'Tvērums'),
                required: true,
                value: 'connection',
                choices: [
                  ['session', x('The session', 'Сеанс', 'Sesiju'), x('Atlas can sign in there again.', 'Atlas сможет войти там снова.', 'Atlas tur varēs pierakstīties vēlreiz.')],
                  ['grant', x('The grant', 'Поручение', 'Pilnvarojumu'), x('The connection stays; each action there then needs your decision.', 'Подключение остаётся; каждое действие там требует вашего решения.', 'Savienojums paliek; katrai darbībai tur vajadzīgs jūsu lēmums.')],
                  ['connection', x('The connection', 'Подключение', 'Savienojumu'), x('Atlas leaves this service. The three others stay.', 'Atlas уходит из этого сервиса. Три других остаются.', 'Atlas aiziet no šī pakalpojuma. Pārējie trīs paliek.')],
                ],
              },
            ],
          },
          { kind: 'facts', rows: [[sentLabel, hotel ? [x('1 request, not taken back by a revocation', '1 запрос, отзыв его не возвращает', '1 pieprasījums, atsaukšana to neatceļ'), { text: day('11:58', 30), note: t.hold }] : nothingSent]] },
        ],
      }),
      preview: (): AppSpec => ({
        title: x(`What revoking ${name} touches`, `Что затронет отзыв: ${name}`, `Ko skar atsaukšana: ${name}`),
        crumb,
        lead: x(
          `Atlas leaves ${name} and stays at the three other services.`,
          `Atlas уходит из ${name} и остаётся в трёх других сервисах.`,
          `Atlas aiziet no ${name} un paliek trīs pārējos pakalpojumos.`,
        ),
        blocks: touches,
        acts: { confirm: { text: revokeIt, kind: 'ink' }, cancel: { text: keep, kind: 'quiet' } },
      }),
      confirm: (): AppSpec => ({
        title,
        crumb,
        blocks: touches,
        dialog: {
          title: x(`Revoke Atlas at ${name}?`, `Отозвать доступ Atlas в ${name}?`, `Atsaukt Atlas piekļuvi ${name}?`),
          text: x(
            'To let Atlas back in, you connect it again and decide on its rights anew.',
            'Чтобы вернуть Atlas, его нужно подключить снова и заново решить о его правах.',
            'Lai Atlas atgrieztos, tas jāpievieno vēlreiz un no jauna jālemj par tā tiesībām.',
          ),
          ends: [
            [name, x(`Access of ${link} ends`, `Доступ ${link} прекращается`, `${link} piekļuve beidzas`)],
            [sentLabel, hotel ? notRecalled : nothingSent],
            [others, x('Not touched', 'Не затронуты', 'Nav skarti')],
            [t.history, t.kept],
          ],
        },
        acts: {
          revoke: {
            text: revokeIt,
            kind: 'ink',
            says: x(`PactLatch refuses ${link} at once. ${name} then confirms on its own.`, `PactLatch сразу отказывает ${link}. Затем ${name} подтверждает сам.`, `PactLatch uzreiz atsaka ${link}. Pēc tam ${name} apstiprina pats.`),
          },
          cancel: { text: keep, says: t.unchanged, focus: true },
        },
        events: { 'not-sent': silence(locale) },
      }),
      confirmed: (): AppSpec => ({
        title: x(`New actions at ${name} are stopped`, `Новые действия в ${name} остановлены`, `Jaunas darbības ${name} ir apturētas`),
        crumb,
        lead: x(
          `PactLatch refuses ${link} since ${day('12:00', 30)}. ${name} itself has not confirmed the end of access yet.`,
          `PactLatch отказывает ${link} с ${day('12:00', 30)}. Сам ${name} прекращение доступа пока не подтвердил.`,
          `PactLatch atsaka ${link} kopš ${day('12:00', 30)}. Pats ${name} piekļuves beigas vēl nav apstiprinājis.`,
        ),
        blocks: [
          {
            kind: 'parts',
            items: [
              { title: x('Stopped by PactLatch', 'Остановлено в PactLatch', 'Apturējis PactLatch'), status: ring(x('Done', 'Выполнено', 'Izpildīts'), 'held', '12:00 EET'), by: does },
              {
                title: x(`Confirmed by ${name}`, `Подтверждено: ${name}`, `Apstiprinājis ${name}`),
                status: ring(x('Not yet', 'Ещё нет', 'Vēl nav'), 'open'),
                by: hotel
                  ? x('It stored the notice at 12:00 EET. Until it confirms, it may still accept new actions.', 'Он сохранил уведомление в 12:00 EET. Пока он не подтвердит, он ещё может принимать новые действия.', 'Tas saglabāja paziņojumu plkst. 12:00 EET. Kamēr tas neapstiprina, tas vēl var pieņemt jaunas darbības.')
                  : x('It does not answer and may still accept new actions. The notice is sent again when it returns.', 'Он не отвечает и ещё может принимать новые действия. Уведомление отправится снова, когда он вернётся.', 'Tas neatbild un vēl var pieņemt jaunas darbības. Paziņojums tiks nosūtīts vēlreiz, kad tas atgriezīsies.'),
              },
              hotel
                ? { title: sentLabel, status: ring(t.unknown, 'open', x('sent 11:58 EET', 'отправлено в 11:58 EET', 'nosūtīts 11:58 EET')), by: t.hold, rows: [[x('Request', 'Запрос', 'Pieprasījums'), mono(OPS_IDS.hotel)]] }
                : { title: sentLabel, status: ring(t.nothing, 'held'), by: x('No request is open there.', 'Открытых запросов там нет.', 'Atvērtu pieprasījumu tur nav.') },
            ],
          },
        ],
        acts: { activity: history },
        events: { verified: x(`${name} was checked`, `${name}: проверка пройдена`, `${name}: pārbaude izturēta`) },
      }),
      ended: (): AppSpec => {
        const at = hotel ? '12:06' : '12:14';
        return {
          title: x(`Atlas has left ${name}`, `Atlas больше не в ${name}`, `Atlas vairs nav ${name}`),
          crumb,
          lead: x(
            `PactLatch checked ${name} on ${day(at, 30)}, and it refused ${link} because of the revocation.`,
            `PactLatch проверил ${name} ${day(at, 30)}, и он отказал ${link} из-за отзыва.`,
            `PactLatch pārbaudīja ${name} ${day(at, 30)}, un tas atteica ${link} atsaukuma dēļ.`,
          ),
          blocks: [
            {
              kind: 'facts',
              rows: [
                [name, ring(x('Verified', 'Проверено', 'Pārbaudīts'), 'held', x(`check at the site, ${at} EET`, `проверка на сайте, ${at} EET`, `pārbaude vietnē, ${at} EET`))],
                [sentLabel, hotel ? [t.hold, ring(x('Not carried out', 'Не выполнен', 'Nav izpildīts'), 'held', x('read 12:06 EET', 'прочитано в 12:06 EET', 'nolasīts 12:06 EET'))] : nothingSent],
                [x('Still connected', 'Остаются подключены', 'Joprojām savienoti'), others],
                [t.history, t.kept],
              ],
            },
          ],
          acts: { activity: history },
        };
      },
      lost: () => silent(x(`Atlas at ${name}, ${link}`, `Atlas в ${name}, ${link}`, `Atlas pakalpojumā ${name}, ${link}`)),
    };
  };
  const silent = (what: string): AppSpec => ({
    title: x('Was the revocation recorded?', 'Записан ли отзыв?', 'Vai atsaukums ir ierakstīts?'),
    crumb,
    top: [
      {
        kind: 'notice',
        alert: true,
        title: noAnswer(locale).title,
        text: x(
          'It is not known whether PactLatch received this: access may still be open at the services. Send it again: the same revocation is never recorded twice.',
          'Неизвестно, получил ли это PactLatch: доступ в сервисах может быть ещё открыт. Отправьте ещё раз: один и тот же отзыв дважды не записывается.',
          'Nav zināms, vai PactLatch to saņēma: piekļuve pakalpojumos vēl var būt atvērta. Nosūtiet vēlreiz: viens un tas pats atsaukums divreiz netiek ierakstīts.',
        ),
      },
    ],
    blocks: [{ kind: 'facts', rows: [[x('To be revoked', 'Отозвать', 'Atsaukt'), what], [standard(locale).error.trace, { text: trace(w.pair), code: true }]] }],
    acts: {
      revoke: { text: x('Send the revocation again', 'Отправить отзыв ещё раз', 'Nosūtīt atsaukumu vēlreiz'), kind: 'ink' },
      connections: { text: x('Check the connections', 'Проверить подключения', 'Pārbaudīt savienojumus'), kind: 'quiet' },
    },
  });
  // The flights grant, behind the question that ends it.
  const flights = (): Block => ({
    kind: 'facts',
    rows: [
      [x('Grant', 'Поручение', 'Pilnvarojums'), x(`Flights at ${airline.name}, up to ${limit} in total`, `Рейсы в ${airline.name}, до ${limit} всего`, `Lidojumi pie ${airline.name}, līdz ${limit} kopā`)],
      [t.agent, [agent.name, { text: '', note: x(`as ${airline.link}`, `как ${airline.link}`, `kā ${airline.link}`) }]],
      [x('Budget left', 'Остаток бюджета', 'Budžeta atlikums'), x(`${left} of ${limit}`, `${left} из ${limit}`, `${left} no ${limit}`)],
      [x('Waiting, not sent', 'Ждёт, не отправлено', 'Gaida, nav nosūtīts'), x('1 booking', '1 бронь', '1 rezervācija')],
      [sentLabel, [x(`1 booking, ${eur(20600)}, by your one-time decision`, `1 бронь, ${eur(20600)}, по вашему разовому решению`, `1 rezervācija, ${eur(20600)}, ar jūsu vienreizēju lēmumu`), mono(IDS.operation)]],
    ],
  });
  const scope = (top?: Block[], stale = false): AppSpec => ({
    title: x('What do you want to stop?', 'Что вы хотите остановить?', 'Ko vēlaties apturēt?'),
    crumb,
    lead: x(
      'Nothing is revoked on this page. The next step shows what your choice touches.',
      'На этой странице ничего не отзывается. Следующий шаг покажет, что затронет ваш выбор.',
      'Šajā lapā nekas netiek atsaukts. Nākamais solis parādīs, ko skars jūsu izvēle.',
    ),
    top,
    blocks: [
      {
        kind: 'form',
        action: w.to('continue'),
        submit: x('Show what it touches', 'Показать, что будет затронуто', 'Parādīt, ko tas skar'),
        cancel: stale ? undefined : w.link('cancel', x('Stop nothing', 'Ничего не останавливать', 'Neko neapturēt'), 'quiet'),
        fields: [
          {
            name: 'scope',
            label: x('Scope', 'Что отозвать', 'Tvērums'),
            required: true,
            choices: [
              ['session', x('One session', 'Один сеанс', 'Viena sesija'), x('Atlas can sign in there again.', 'Atlas сможет войти там снова.', 'Atlas tur varēs pierakstīties vēlreiz.')],
              ['grant', x('One grant', 'Одно поручение', 'Viens pilnvarojums'), x('The connection stays; each action there then needs your decision.', 'Подключение остаётся; каждое действие там требует вашего решения.', 'Savienojums paliek; katrai darbībai tur vajadzīgs jūsu lēmums.')],
              ['connection', x('One connection', 'Одно подключение', 'Viens savienojums'), x('Atlas leaves one service. Your own account there stays.', 'Atlas уходит из одного сервиса. Ваш собственный аккаунт там остаётся.', 'Atlas aiziet no viena pakalpojuma. Jūsu paša konts tur paliek.')],
              ['instance', x('One installation: Laptop', 'Одна установка: «Ноутбук»', 'Viena instalācija: «Klēpjdators»'), x('Its key is revoked at every service. Server stays paused.', 'Её ключ отзывается во всех сервисах. «Сервер» остаётся приостановленным.', 'Tās atslēga tiek atsaukta visos pakalpojumos. «Serveris» paliek apturēts.')],
              ['grants', x('Every grant of Atlas', 'Все поручения Atlas', 'Visi Atlas pilnvarojumi'), x('Atlas stays connected and can only sign in.', 'Atlas остаётся подключённым и может только входить.', 'Atlas paliek savienots un var tikai pierakstīties.')],
              ['agent', x('The agent Atlas', 'Агент Atlas', 'Aģents Atlas'), x('Both installations and all 4 connections, for good.', 'Обе установки и все 4 подключения, навсегда.', 'Abas instalācijas un visi 4 savienojumi, uz visiem laikiem.')],
              ['all', x('Every agent of mine', 'Все мои агенты', 'Visi mani aģenti'), x('Today that is Atlas alone.', 'Сейчас это только Atlas.', 'Pašlaik tas ir tikai Atlas.')],
            ],
          },
          {
            name: 'service',
            label: t.service,
            options: PLACE_IDS.map((id): [string, string] => [id, `${PLACES[id].name}, ${PLACES[id].link}`]),
            value: 'forum',
            hint: x('For one session, one grant or one connection', 'Для одного сеанса, поручения или подключения', 'Vienai sesijai, pilnvarojumam vai savienojumam'),
          },
        ],
      },
    ],
  });
  const states: Record<string, () => AppSpec> = {
    scope: () => scope(),
    // The list this page leads to is read again at the next step, so its age never blocks stopping access.
    stale: () => ({
      ...scope(
        [
          {
            kind: 'notice',
            alert: true,
            title: x('This page is 47 minutes old', 'Этой странице 47 минут', 'Šī lapa ir 47 minūtes veca'),
            text: x(
              'Stopping access is never blocked by age. The next step reads again what it touches, so you decide on the present list.',
              'Давность никогда не мешает остановить доступ. Следующий шаг заново читает, что будет затронуто, и вы решаете по актуальному списку.',
              'Datu vecums nekad neliedz apturēt piekļuvi. Nākamais solis no jauna nolasa, ko tas skar, un jūs lemjat pēc aktuālā saraksta.',
            ),
            action: w.link('refresh', x('Refresh', 'Обновить', 'Atsvaidzināt'), 'quiet'),
          },
        ],
        true,
      ),
    }),
    preview: () => ({
      title: x('What revoking Atlas touches', 'Что затронет отзыв Atlas', 'Ko skar Atlas atsaukšana'),
      crumb,
      lead: x(
        'Four services lose Atlas for good. One request already sent cannot be taken back.',
        'Четыре сервиса теряют Atlas навсегда. Один уже отправленный запрос вернуть нельзя.',
        'Četri pakalpojumi zaudē Atlas uz visiem laikiem. Vienu jau nosūtītu pieprasījumu atsaukt nevar.',
      ),
      blocks: touched(),
      acts: {
        confirm: { text: x('Revoke Atlas', 'Отозвать Atlas', 'Atsaukt Atlas'), kind: 'ink' },
        cancel: { text: t.keepAtlas, kind: 'quiet' },
      },
    }),
    'confirm-scope': () => ({
      title: x('What revoking Atlas touches', 'Что затронет отзыв Atlas', 'Ko skar Atlas atsaukšana'),
      crumb,
      blocks: touched(),
      dialog: {
        title: x('Revoke Atlas for good?', 'Отозвать Atlas навсегда?', 'Atsaukt Atlas uz visiem laikiem?'),
        text: x(
          'This cannot be undone. To stop Atlas for a while, pause it instead.',
          'Это нельзя отменить. Чтобы остановить Atlas на время, используйте паузу.',
          'Šo darbību nevar atcelt. Lai apturētu Atlas uz laiku, izmantojiet apturēšanu.',
        ),
        ends: [
          ...SITE_IDS.map((id): [string, string] => [SITES[id].name, forGood(id)]),
          [airline.name, airEnds],
          [x('Laptop, Server', '«Ноутбук», «Сервер»', '«Klēpjdators», «Serveris»'), x('Keys are revoked', 'Ключи отзываются', 'Atslēgas tiek atsauktas')],
          [x('Room hold already sent', 'Уже отправленная бронь номера', 'Jau nosūtītā numura rezervācija'), notRecalled],
          [t.history, t.kept],
        ],
      },
      acts: {
        revoke: {
          text: x('Revoke Atlas', 'Отозвать Atlas', 'Atsaukt Atlas'),
          kind: 'ink',
          says: x(
            'PactLatch refuses Atlas at once. The three sites then confirm on their own, one by one.',
            'PactLatch сразу начинает отказывать Atlas. Затем три сайта подтверждают сами, каждый отдельно.',
            'PactLatch uzreiz sāk atteikt aģentam Atlas. Pēc tam trīs vietnes apstiprina pašas, katra atsevišķi.',
          ),
        },
        cancel: { text: t.keepAtlas, says: t.unchanged, focus: true },
      },
      events: { 'not-sent': silence(locale) },
    }),
    'not-sent': () => silent(x('Atlas, for good: 2 installations and 4 connections', 'Atlas, навсегда: 2 установки и 4 подключения', 'Atlas, uz visiem laikiem: 2 instalācijas un 4 savienojumi')),
    'grant-not-sent': () => silent(chosen),
    'scope-hotel': () => cut('hotel').scope(),
    'preview-hotel': () => cut('hotel').preview(),
    'confirm-hotel': () => cut('hotel').confirm(),
    'not-sent-hotel': () => cut('hotel').lost(),
    'confirmed-hotel': () => cut('hotel').confirmed(),
    'ended-hotel': () => cut('hotel').ended(),
    'scope-shop': () => cut('shop').scope(),
    'preview-shop': () => cut('shop').preview(),
    'confirm-shop': () => cut('shop').confirm(),
    'not-sent-shop': () => cut('shop').lost(),
    'confirmed-shop': () => cut('shop').confirmed(),
    'ended-shop': () => cut('shop').ended(),
    confirmed: () => ({
      title: x('New issuing is stopped', 'Новая выдача остановлена', 'Jauna izdošana ir apturēta'),
      crumb,
      lead: x(
        `Since ${day('12:00', 30)} (10:00 UTC) PactLatch gives Atlas nothing new. No site has confirmed the end of access yet.`,
        `С ${day('12:00', 30)} (10:00 UTC) PactLatch не выдаёт Atlas ничего нового. Прекращение доступа пока не подтвердил ни один сайт.`,
        `Kopš ${day('12:00', 30)} (10:00 UTC) PactLatch aģentam Atlas neko jaunu neizdod. Piekļuves beigas vēl nav apstiprinājusi neviena vietne.`,
      ),
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Stopped by PactLatch', 'Остановлено в PactLatch', 'Apturējis PactLatch'),
              status: ring(x('Done', 'Выполнено', 'Izpildīts'), 'held', '12:00 EET'),
              by: x(`New issuing, and the grant at ${airline.name}, which has nothing to confirm`, `Новая выдача и поручение в ${airline.name}, где подтверждать нечего`, `Jauna izdošana un pilnvarojums pie ${airline.name}, kur nav ko apstiprināt`),
            },
            {
              title: x('Confirmed by the sites', 'Подтверждено сайтами', 'Apstiprinājušas vietnes'),
              status: ring(x('0 of 3 so far', 'Пока 0 из 3', 'Pagaidām 0 no 3'), 'open'),
              by: `${SITES.forum.name}, ${SITES.hotel.name}, ${SITES.shop.name}`,
            },
            {
              title: sentLabel,
              status: ring(t.unknown, 'open', x('sent 11:58 EET', 'отправлено в 11:58 EET', 'nosūtīts 11:58 EET')),
              by: t.hold,
              rows: [[x('Request', 'Запрос', 'Pieprasījums'), { text: x('Open it', 'Открыть', 'Atvērt'), href: w.to('sent') }]],
            },
          ],
        },
      ],
      acts: { open: { text: x('See each site', 'Смотреть по сайтам', 'Skatīt pa vietnēm'), kind: 'quiet' } },
      events: { queued: x('The notices are queued', 'Уведомления в очереди', 'Paziņojumi ir rindā') },
    }),
    'sent-in-flight': () => ({
      title: x('One request was already sent', 'Один запрос уже отправлен', 'Viens pieprasījums jau ir nosūtīts'),
      crumb,
      lead: x(
        'It went to Hotel Linden two minutes before the revocation. Whether a room is held is not known yet.',
        'Он ушёл в Hotel Linden за две минуты до отзыва. Забронирован ли номер, пока неизвестно.',
        'Tas tika nosūtīts Hotel Linden divas minūtes pirms atsaukšanas. Vai numurs ir rezervēts, vēl nav zināms.',
      ),
      marks: [
        [t.newActions, ring(t.refused, 'held', day('12:00', 30))],
        [x('The request already sent', 'Уже отправленный запрос', 'Jau nosūtītais pieprasījums'), ring(t.unknown, 'open')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Request', 'Запрос', 'Pieprasījums'), [t.hold, mono(OPS_IDS.hotel)]],
            [x('Sent', 'Отправлен', 'Nosūtīts'), day('11:58', 30)],
            [x('Canceling it', 'Его отмена', 'Tā atcelšana'), x('Not promised. Only Hotel Linden can cancel a hold it made.', 'Не обещана. Отменить созданную бронь может только Hotel Linden.', 'Netiek solīta. Izveidotu rezervāciju var atcelt tikai Hotel Linden.')],
            [x('Sent again', 'Повторная отправка', 'Atkārtota sūtīšana'), x('Never. Reading the record repeats nothing.', 'Никогда. Чтение записи ничего не повторяет.', 'Nekad. Ieraksta nolasīšana neko neatkārto.')],
          ],
        },
      ],
      acts: {
        reconcile: { text: x("Read the hotel's record", 'Прочитать запись отеля', 'Nolasīt viesnīcas ierakstu'), kind: 'primary' },
        back: { text: t.toSummary, kind: 'quiet' },
      },
    }),
    'sent-resolved': () => ({
      title: x('The room was not reserved', 'Номер не забронирован', 'Numurs nav rezervēts'),
      crumb,
      lead: x(
        'The record of Hotel Linden holds no reservation for this request, so there is nothing to cancel.',
        'В записях Hotel Linden нет брони по этому запросу, поэтому отменять нечего.',
        'Hotel Linden ierakstos šim pieprasījumam nav rezervācijas, tāpēc nav ko atcelt.',
      ),
      marks: [[x('The request', 'Запрос', 'Pieprasījums'), ring(x('Not carried out', 'Не выполнен', 'Nav izpildīts'), 'held', x('read 12:06 EET', 'прочитано в 12:06 EET', 'nolasīts 12:06 EET'))]],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Request', 'Запрос', 'Pieprasījums'), [t.hold, mono(OPS_IDS.hotel)]],
            [x('Sent', 'Отправлен', 'Nosūtīts'), day('11:58', 30)],
            [x('Source', 'Источник', 'Avots'), x("Hotel Linden's own record", 'Запись самого Hotel Linden', 'Paša Hotel Linden ieraksts')],
            [x('Charged', 'Списано', 'Iekasēts'), t.nothing],
          ],
        },
      ],
      acts: { back: { text: t.toSummary, kind: 'quiet' } },
    }),
    'confirm-one': () => ({
      title: x(`Flights at ${airline.name}`, `Рейсы в ${airline.name}`, `Lidojumi pie ${airline.name}`),
      crumb,
      blocks: [flights()],
      dialog: {
        title: x('Revoke the flights grant?', 'Отозвать поручение на рейсы?', 'Atsaukt lidojumu pilnvarojumu?'),
        text: x(
          `Atlas stays connected to ${airline.name}. Every booking then needs your decision.`,
          `Atlas остаётся подключён к ${airline.name}. Каждая бронь после этого требует вашего решения.`,
          `Atlas paliek savienots ar ${airline.name}. Katrai rezervācijai pēc tam vajadzīgs jūsu lēmums.`,
        ),
        ends: [
          [x('Budget left', 'Остаток бюджета', 'Budžeta atlikums'), x(`${left} is no longer available`, `${left} больше недоступны`, `${left} vairs nav pieejami`)],
          [x('The booking that waits', 'Бронь, которая ждёт', 'Rezervācija, kas gaida'), x('Stopped before it is sent: nothing is booked or charged', 'Остановлена до отправки: ничего не бронируется и не списывается', 'Apturēta pirms nosūtīšanas: nekas netiek rezervēts vai iekasēts')],
          [x('The command already sent', 'Уже отправленная команда', 'Jau nosūtītā komanda'), x('Not canceled: its outcome is established and shown', 'Не отменяется: её исход выясняется и будет показан', 'Netiek atcelta: tās iznākums tiek noskaidrots un parādīts')],
          [x('Grants passed on from this one', 'Поручения, переданные из этого', 'No šī tālāk nodotie pilnvarojumi'), x('Stop with it', 'Прекращаются вместе с ним', 'Beidzas kopā ar to')],
          [t.history, t.kept],
        ],
      },
      acts: {
        revoke: {
          text: x('Revoke the grant', 'Отозвать поручение', 'Atsaukt pilnvarojumu'),
          kind: 'ink',
          says: x(
            'The grant ends now. You then see what was stopped and what had already been sent.',
            'Поручение прекращается сейчас. Затем вы увидите, что остановлено и что уже было отправлено.',
            'Pilnvarojums beidzas tagad. Pēc tam redzēsiet, kas apturēts un kas jau bija nosūtīts.',
          ),
        },
        cancel: { text: x('Keep the grant', 'Оставить поручение', 'Paturēt pilnvarojumu'), says: t.unchanged, focus: true },
      },
    }),
    'confirm-agent': () => ({
      title: x('Grants of Atlas', 'Поручения Atlas', 'Atlas pilnvarojumi'),
      crumb,
      blocks: [
        {
          kind: 'table',
          caption: x('4 grants in force', '4 действующих поручения', '4 spēkā esoši pilnvarojumi'),
          head: [t.service, x('Allowed', 'Разрешено', 'Atļauts'), x('Limit', 'Лимит', 'Limits')],
          rows: [
            { cells: [SITES.forum.name, x('Read, draft', 'Чтение, черновики', 'Lasīšana, melnraksti'), x('No payments', 'Без платежей', 'Bez maksājumiem')] },
            { cells: [SITES.hotel.name, x('Search, reserve', 'Поиск, бронирование', 'Meklēšana, rezervēšana'), x(`${eur(30000)} in total`, `${eur(30000)} всего`, `${eur(30000)} kopā`)] },
            { cells: [SITES.shop.name, x('Browse, order', 'Просмотр, заказы', 'Pārlūkošana, pasūtīšana'), x(`${eur(5000)} in total`, `${eur(5000)} всего`, `${eur(5000)} kopā`)] },
            { cells: [airline.name, x('Book flights', 'Бронировать рейсы', 'Rezervēt lidojumus'), x(`${limit} in total`, `${limit} всего`, `${limit} kopā`)] },
          ],
        },
      ],
      dialog: {
        title: x('Revoke every grant of Atlas?', 'Отозвать все поручения Atlas?', 'Atsaukt visus Atlas pilnvarojumus?'),
        text: x(
          'Atlas stays registered and connected. It can sign in, and can do nothing more without asking you.',
          'Atlas остаётся зарегистрированным и подключённым. Он может входить, но без вашего решения больше ничего не может.',
          'Atlas paliek reģistrēts un savienots. Tas var pierakstīties, bet bez jūsu lēmuma neko vairāk nevar.',
        ),
        ends: [
          [x('4 grants', '4 поручения', '4 pilnvarojumi'), x('Stop now at PactLatch; each site confirms on its own', 'Прекращаются в PactLatch сейчас; каждый сайт подтверждает сам', 'Beidzas PactLatch tagad; katra vietne apstiprina pati')],
          [airline.name, airEnds],
          [x('Sign-in of Atlas', 'Вход Atlas', 'Atlas pierakstīšanās'), x('Stays: a grant is not the connection', 'Остаётся: поручение — это не подключение', 'Paliek: pilnvarojums nav savienojums')],
          [x('Commands already sent', 'Уже отправленные команды', 'Jau nosūtītās komandas'), x('Not canceled: each outcome is established', 'Не отменяются: исход каждой выясняется', 'Netiek atceltas: katras iznākums tiek noskaidrots')],
          [t.history, t.kept],
        ],
      },
      acts: {
        revoke: {
          text: x('Revoke 4 grants', 'Отозвать 4 поручения', 'Atsaukt 4 pilnvarojumus'),
          kind: 'ink',
          says: x(
            'Atlas can act nowhere without your decision. You see each confirmation next.',
            'Atlas нигде не действует без вашего решения. Дальше вы увидите каждое подтверждение.',
            'Atlas nekur nerīkojas bez jūsu lēmuma. Tālāk redzēsiet katru apstiprinājumu.',
          ),
        },
        cancel: { text: x('Keep the grants', 'Оставить поручения', 'Paturēt pilnvarojumus'), says: t.unchanged, focus: true },
      },
    }),
    'confirm-all': () => ({
      title: x('All access', 'Весь доступ', 'Visa piekļuve'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Agents you own', 'Ваши агенты', 'Jūsu aģenti'), x('1: Atlas, with Laptop and Server', '1: Atlas, с установками «Ноутбук» и «Сервер»', '1: Atlas ar instalācijām «Klēpjdators» un «Serveris»')],
            [t.connections, `4: ${PLACE_IDS.map((id) => PLACES[id].name).join(', ')}`],
            [x('Grants', 'Поручения', 'Pilnvarojumi'), x('4, one at each service', '4, по одному в каждом сервисе', '4, pa vienam katrā pakalpojumā')],
            [x('Your own sign-in', 'Ваш собственный вход', 'Jūsu paša pierakstīšanās'), ring(x('Not part of this', 'Сюда не входит', 'Šeit neietilpst'), 'held')],
          ],
        },
      ],
      dialog: {
        title: x('Revoke all access?', 'Отозвать весь доступ?', 'Atsaukt visu piekļuvi?'),
        text: x(
          'Every agent you own loses every connection and every grant, for good. Today that is Atlas alone.',
          'Каждый ваш агент навсегда теряет все подключения и все поручения. Сейчас это только Atlas.',
          'Katrs jūsu aģents uz visiem laikiem zaudē visus savienojumus un visus pilnvarojumus. Pašlaik tas ir tikai Atlas.',
        ),
        ends: [
          [agent.name, x('Revoked for good, with both installations', 'Отозван навсегда, вместе с обеими установками', 'Atsaukts uz visiem laikiem, kopā ar abām instalācijām')],
          [x('4 connections, every grant', '4 подключения, все поручения', '4 savienojumi, visi pilnvarojumi'), x('Stop now at PactLatch; each site confirms on its own', 'Прекращаются в PactLatch сейчас; каждый сайт подтверждает сам', 'Beidzas PactLatch tagad; katra vietne apstiprina pati')],
          [airline.name, airEnds],
          [x('A service that is offline', 'Сервис, который не в сети', 'Pakalpojums, kas nav tiešsaistē'), x('Stays listed as not confirmed until it answers', 'Остаётся в списке как неподтверждённый, пока не ответит', 'Paliek sarakstā kā neapstiprināts, līdz atbild')],
          [x('Commands already sent', 'Уже отправленные команды', 'Jau nosūtītās komandas'), x('Not canceled', 'Не отменяются', 'Netiek atceltas')],
          [x('Your own accounts', 'Ваши собственные аккаунты', 'Jūsu paša konti'), x('Not touched', 'Не затронуты', 'Nav skarti')],
        ],
      },
      acts: {
        revoke: {
          text: x('Revoke all access', 'Отозвать весь доступ', 'Atsaukt visu piekļuvi'),
          kind: 'ink',
          says: x(
            'PactLatch refuses every agent of yours at once. Completion is never stated before each service confirms.',
            'PactLatch сразу начинает отказывать всем вашим агентам. Завершение не объявляется, пока не подтвердит каждый сервис.',
            'PactLatch uzreiz sāk atteikt visiem jūsu aģentiem. Pabeigšana netiek paziņota, kamēr nav apstiprinājis katrs pakalpojums.',
          ),
        },
        cancel: { text: x('Keep all access', 'Оставить доступ', 'Paturēt piekļuvi'), says: t.unchanged, focus: true },
      },
    }),
    revoking: () => ({
      title: x('Recording the revocation', 'Записываем отзыв', 'Ieraksta atsaukšanu'),
      crumb,
      lead: x(
        'You can close this page: the revocation goes on, and its result stays under Connections.',
        'Страницу можно закрыть: отзыв продолжится, а его результат останется в разделе «Подключения».',
        'Lapu var aizvērt: atsaukšana turpināsies, un tās rezultāts paliks sadaļā «Savienojumi».',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Being revoked', 'Отзывается', 'Tiek atsaukts'), chosen],
            [x('Recorded', 'Записано', 'Ierakstīts'), ring(x('Not yet', 'Ещё нет', 'Vēl nav'), 'open')],
          ],
        },
        { kind: 'busy', text: x('Writing the revision.', 'Записываем ревизию.', 'Ieraksta revīziju.'), rows: 1 },
      ],
      acts: { connections: { text: t.toConnections, kind: 'plain' } },
      events: {
        done: x('The flights grant is revoked', 'Поручение на рейсы отозвано', 'Lidojumu pilnvarojums atsaukts'),
        unknown: x('One booking has no outcome yet', 'У одной брони пока нет исхода', 'Vienai rezervācijai nav iznākuma'),
        'reaches-sites': x('The notices go to the sites', 'Уведомления уходят на сайты', 'Paziņojumi aiziet vietnēm'),
        'not-sent': silence(locale),
      },
    }),
    result: () => ({
      title: x('The flights grant is revoked', 'Поручение на рейсы отозвано', 'Lidojumu pilnvarojums ir atsaukts'),
      crumb,
      lead: x(
        `Atlas can no longer book at ${airline.name} without your decision. One booking had already left.`,
        `Atlas больше не может бронировать в ${airline.name} без вашего решения. Одна бронь уже ушла.`,
        `Atlas vairs nevar rezervēt pie ${airline.name} bez jūsu lēmuma. Viena rezervācija jau bija nosūtīta.`,
      ),
      marks: [
        ['PactLatch', ring(x('Grant revoked', 'Поручение отозвано', 'Pilnvarojums atsaukts'), 'held', day('14:13'))],
        [airline.name, ring(x('Nothing to confirm', 'Подтверждать нечего', 'Nav ko apstiprināt'), 'held')],
        [sentLabel, ring(t.unknown, 'open')],
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('2 bookings when you revoked', '2 брони на момент отзыва', '2 rezervācijas atsaukšanas brīdī'),
          head: [x('Booking', 'Бронь', 'Rezervācija'), x('Where it was', 'Где она была', 'Kur tā bija'), x('What happened', 'Что произошло', 'Kas notika')],
          rows: [
            { cells: [{ text: x('Flight, waiting', 'Рейс, ожидал', 'Lidojums, gaidīja'), href: w.to('open-stopped') }, x('Not sent yet', 'Ещё не отправлена', 'Vēl nebija nosūtīta'), ring(x('Stopped: nothing sent or spent', 'Остановлена: ничего не отправлено и не потрачено', 'Apturēta: nekas nav nosūtīts vai iztērēts'), 'held')] },
            { cells: [[{ text: x(`Flight, ${eur(20600)}`, `Рейс, ${eur(20600)}`, `Lidojums, ${eur(20600)}`), href: w.to('open-sent') }, mono(IDS.operation)], x(`Sent ${day('14:12')}`, `Отправлена ${day('14:12')}`, `Nosūtīta ${day('14:12')}`), ring(t.unknown, 'open', x('revoking does not cancel it', 'отзыв её не отменяет', 'atsaukšana to neatceļ'))] },
          ],
        },
        { kind: 'facts', rows: [[x('Left when it was revoked', 'Остаток на момент отзыва', 'Atlikums atsaukšanas brīdī'), { text: left, note: x('no longer available', 'больше недоступны', 'vairs nav pieejami') }], [t.history, t.kept]] },
      ],
      acts: { grant: { text: x('Open the grant', 'Открыть поручение', 'Atvērt pilnvarojumu'), kind: 'quiet' } },
    }),
    'result-unknown': () => ({
      title: x('Revoked; one outcome is not known', 'Отозвано; один исход неизвестен', 'Atsaukts; viens iznākums nav zināms'),
      crumb,
      lead: x(
        `The grant is revoked. A booking sent to ${airline.name} one minute earlier may still have gone through.`,
        `Поручение отозвано. Бронь, отправленная в ${airline.name} минутой раньше, всё же могла пройти.`,
        `Pilnvarojums ir atsaukts. Rezervācija, kas minūti iepriekš nosūtīta ${airline.name}, tomēr varēja tikt izpildīta.`,
      ),
      marks: [
        [x('Grant', 'Поручение', 'Pilnvarojums'), ring(x('Revoked', 'Отозвано', 'Atsaukts'), 'held', day('14:13'))],
        [x('The booking already sent', 'Уже отправленная бронь', 'Jau nosūtītā rezervācija'), ring(t.unknown, 'open')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Booking', 'Бронь', 'Rezervācija'), [x(`Flight, ${eur(20600)}`, `Рейс, ${eur(20600)}`, `Lidojums, ${eur(20600)}`), mono(IDS.operation)]],
            [x('Sent', 'Отправлена', 'Nosūtīta'), day('14:12')],
            [x('Answer of the service', 'Ответ сервиса', 'Pakalpojuma atbilde'), ring(x('None yet', 'Пока нет', 'Vēl nav'), 'open')],
            [x('Charged', 'Списано', 'Iekasēts'), x('Not known until the service is read', 'Неизвестно, пока не прочитан сервис', 'Nav zināms, kamēr pakalpojums nav nolasīts')],
            [x('Sent again', 'Повторная отправка', 'Atkārtota sūtīšana'), x('Never: reading the outcome repeats nothing', 'Никогда: чтение исхода ничего не повторяет', 'Nekad: iznākuma nolasīšana neko neatkārto')],
            [x('Left when it was revoked', 'Остаток на момент отзыва', 'Atlikums atsaukšanas brīdī'), { text: left, note: x('the sent booking stands on a one-time decision, not on this grant', 'отправленная бронь опирается на разовое решение, а не на это поручение', 'nosūtītā rezervācija balstās uz vienreizēju lēmumu, nevis uz šo pilnvarojumu') }],
          ],
        },
      ],
      acts: {
        reread: { text: x('Read the outcome again', 'Перечитать исход', 'Nolasīt iznākumu vēlreiz'), kind: 'primary' },
        grant: { text: x('Open the grant', 'Открыть поручение', 'Atvērt pilnvarojumu'), kind: 'quiet' },
      },
    }),
  };
  return states[state]?.();
};

const revocation: AppBuild = (state, locale, w) => {
  const { x, day, t } = kit(locale);
  // The full date stands once on each page; every other moment of it is a time of that day.
  const date = day('12:00', 30);
  const crumb = x('Revocation of Atlas', 'Отзыв Atlas', 'Atlas atsaukšana');
  const said = (n: number) => x(`Confirmed at ${n} of 3 sites`, `Подтверждено на ${n} из 3 сайтов`, `Apstiprināts ${n} no 3 vietnēm`);
  const sites = x('The three sites', 'Три сайта', 'Trīs vietnes');
  const label = x('What each site did with the revocation', 'Что каждый сайт сделал с отзывом', 'Ko katra vietne izdarīja ar atsaukumu');
  const f = {
    rev: x('Revision', 'Ревизия', 'Revīzija'),
    points: x('Decision points covered', 'Охвачено точек решения', 'Aptvertie lēmuma punkti'),
    method: x('Method', 'Метод', 'Metode'),
    time: x('Time', 'Время', 'Laiks'),
    next: x('Next step', 'Следующий шаг', 'Nākamais solis'),
    seen: x('Last observation', 'Последнее наблюдение', 'Pēdējais novērojums'),
  };
  // Stored, applied and verified are three facts with three words. Only the last one lights a ring.
  const s = {
    verified: (time: string) => ring(x('Verified', 'Проверено', 'Pārbaudīts'), 'held', x(`check at the site, ${time} EET`, `проверка на сайте, ${time} EET`, `pārbaude vietnē, ${time} EET`)),
    applied: ring(x('Applied, not verified', 'Применено, не проверено', 'Piemērots, nav pārbaudīts'), 'open', x('its own report, 12:04 EET', 'по его сообщению, 12:04 EET', 'pēc tās ziņojuma, 12:04 EET')),
    applying: ring(x('Applying', 'Применяется', 'Tiek piemērots'), 'open', x('1 of 3 decision points', '1 из 3 точек решения', '1 no 3 lēmuma punktiem')),
    stored: ring(x('Notice stored', 'Уведомление сохранено', 'Paziņojums saglabāts'), 'open', x('12:00 EET, no report since', '12:00 EET, с тех пор сообщений нет', '12:00 EET, kopš tā laika ziņojumu nav')),
    queued: ring(x('Queued', 'В очереди', 'Rindā'), 'open', x('not delivered yet', 'ещё не доставлено', 'vēl nav piegādāts')),
    offline: ring(x('Not reachable', 'Недоступен', 'Nav sasniedzams'), 'open', x('the notice was not delivered', 'уведомление не доставлено', 'paziņojums nav piegādāts')),
    back: ring(x('Answers again', 'Снова отвечает', 'Atkal atbild'), 'open', x('notice sent again 12:08 EET, not confirmed', 'уведомление отправлено снова в 12:08 EET, не подтверждено', 'paziņojums nosūtīts vēlreiz 12:08 EET, nav apstiprināts')),
    late: ring(x('Overdue', 'Просрочено', 'Kavēts'), 'alert', x('since 12:00:30 EET', 'с 12:00:30 EET', 'kopš 12:00:30 EET')),
    unsupported: ring(x('Stored, cannot be checked', 'Сохранено, проверка невозможна', 'Saglabāts, pārbaudīt nevar'), 'open'),
    conflict: ring(x('Conflict: not a confirmation', 'Конфликт: это не подтверждение', 'Konflikts: tas nav apstiprinājums'), 'alert'),
  };
  const site = (id: SiteId, status: Cell | Cell[], r: Ring, more: { rows?: Rows; link?: Link } = {}): Target => ({ site: id, name: SITES[id].name, status, ring: r, ...more });
  const forum = (more: { rows?: Rows } = {}) => site('forum', s.verified('12:01'), 'on', more);
  // A site without a confirmation after 12:00:30 EET is late on every page, and its own state stays beside that word.
  const hotelWaits = (status: Cell, more: { rows?: Rows; link?: Link } = {}) => site('hotel', [status, s.late], 'asked', more);
  const hotelDone = (more: { rows?: Rows } = {}) => site('hotel', s.verified('12:06'), 'on', more);
  const shopWaits = (more: { rows?: Rows; link?: Link } = {}, status = s.offline) => site('shop', [status, s.late], 'off', more);
  const openShop = () => w.link('open-shop', x('Open Paper Lantern', 'Открыть Paper Lantern', 'Atvērt Paper Lantern'));
  // The three results that are never one: what PactLatch stopped, what the services confirmed, what is not reachable.
  const marks = (n: number, away: Cell, tone: Tone = 'open'): [string, Cell][] => [
    [x('New issuing', 'Новая выдача', 'Jauna izdošana'), ring(x('Stopped', 'Остановлена', 'Apturēta'), 'held', date)],
    [x('Confirmed by the sites', 'Подтверждено сайтами', 'Apstiprinājušas vietnes'), ring(x(`${n} of 3`, `${n} из 3`, `${n} no 3`), n === 3 ? 'held' : tone)],
    [x('Not reachable', 'Недоступен', 'Nav sasniedzams'), away],
  ];
  const shopAway = ring(SITES.shop.name, 'open');
  const notKnown = ring(x('Not known yet', 'Пока неизвестно', 'Vēl nav zināms'), 'open');
  // What had left before 12:00 EET, and what was finished. This is the part that may fail to load on its own. known: the outcome of the request was read at 12:06 EET.
  const sent = (known: boolean, href?: string): Block =>
    part<Block>({
      kind: 'facts',
      rows: [
        [
          x('Sent before 12:00 EET', 'Отправлено до 12:00 EET', 'Nosūtīts pirms 12:00 EET'),
          [t.hold, known ? ring(x('Not carried out', 'Не выполнен', 'Nav izpildīts'), 'held', x('read 12:06 EET', 'прочитано в 12:06 EET', 'nolasīts 12:06 EET')) : ring(t.unknown, 'open'), ...(href ? [{ text: x('Open it', 'Открыть', 'Atvērt'), href }] : [])],
        ],
        [x('Finished before 12:00 EET', 'Завершено до 12:00 EET', 'Pabeigts pirms 12:00 EET'), x('Results and receipts stay', 'Результаты и квитанции остаются', 'Rezultāti un kvītis paliek')],
      ],
    });
  // The fourth connection is not one of the three sites: nothing there has to confirm.
  const air: Block = {
    kind: 'facts',
    rows: [[airline.name, x('Its grant ended at PactLatch at once. It holds no account of Atlas and has nothing to confirm.', 'Поручение прекращено в PactLatch сразу. Аккаунта Atlas там нет, подтверждать нечего.', 'Pilnvarojums beidzās PactLatch uzreiz. Atlas konta tur nav, nav ko apstiprināt.')]],
  };
  const hotelStored: Rows = [
    [f.rev, x(`${REV} asked; applied: no report`, `Целевая ${REV}; применённая: сообщения нет`, `Mērķa ${REV}; piemērotā: ziņojuma nav`)],
    [f.points, x('0 of 3 reported: sign-in, search, reserve', '0 из 3 сообщили: вход, поиск, бронирование', '0 no 3 ziņoja: pierakstīšanās, meklēšana, rezervēšana')],
    [f.method, x('Acknowledgment of the notice (ACK). It proves storage and nothing more.', 'Сообщение о получении уведомления (ACK). Оно доказывает хранение и больше ничего.', 'Paziņojuma saņemšanas apliecinājums (ACK). Tas pierāda glabāšanu un neko vairāk.')],
    [f.time, x('Stored 12:00 EET, 1 delivery', 'Сохранено в 12:00 EET, 1 доставка', 'Saglabāts 12:00 EET, 1 piegāde')],
    [f.next, x('The hotel reports the revision in force; then PactLatch checks it', 'Отель сообщает действующую ревизию; затем PactLatch её проверяет', 'Viesnīca ziņo spēkā esošo revīziju; pēc tam PactLatch to pārbauda')],
  ];
  const log = (items: [string, string, string][]): Block => ({ kind: 'history', items: items.map(([time, who, what]) => ({ time: `${time} EET`, who, what })) });
  const recorded = x(`Recorded revision ${REV} and stopped issuing to Atlas.`, `Записал ревизию ${REV} и прекратил выдачу для Atlas.`, `Ierakstīja ${REV}. revīziju un pārtrauca izdošanu aģentam Atlas.`);
  const acked = x('Acknowledged the notice (ACK).', 'Сообщил о получении уведомления (ACK).', 'Apliecināja paziņojuma saņemšanu (ACK).');
  const refusedCheck = x('Refused the rights check because of the revocation.', 'Отказал при проверке права из-за отзыва.', 'Atteica tiesību pārbaudē atsaukuma dēļ.');
  // The whole record of the revocation, oldest first. A page shows it up to its own moment.
  const record: [string, string, string][] = [
    ['12:00', 'PactLatch', recorded],
    ['12:00', SITES.hotel.name, acked],
    ['12:01', SITES.forum.name, refusedCheck],
    ['12:04', SITES.hotel.name, x(`Reported revision ${REV} for its 3 decision points.`, `Сообщил ревизию ${REV} для своих 3 точек решения.`, `Ziņoja ${REV}. revīziju savos 3 lēmuma punktos.`)],
    ['12:06', SITES.hotel.name, refusedCheck],
    ['12:08', 'PactLatch', x('Sent the notice to Paper Lantern again: it answers.', 'Снова отправил уведомление в Paper Lantern: он отвечает.', 'Vēlreiz nosūtīja paziņojumu Paper Lantern: tas atbild.')],
    ['12:09', SITES.forum.name, x(`Refused a late event of revision ${REV - 1}.`, `Отклонил опоздавшее событие ревизии ${REV - 1}.`, `Noraidīja novēlotu ${REV - 1}. revīzijas notikumu.`)],
    ['12:14', SITES.shop.name, refusedCheck],
  ];
  const until = (time: string) => log(record.filter(([at]) => at <= time));
  const checkHotel = x('Check at Hotel Linden', 'Проверить в Hotel Linden', 'Pārbaudīt Hotel Linden');
  const resending = (name: string): AppSpec => ({
    title: x(`Sending the notice to ${name}`, `Отправляем уведомление в ${name}`, `Sūta paziņojumu pakalpojumam ${name}`),
    crumb,
    lead: x(
      'You can close this page: the delivery goes on without you.',
      'Страницу можно закрыть: доставка продолжится без вас.',
      'Lapu var aizvērt: piegāde turpināsies bez jums.',
    ),
    blocks: [
      {
        kind: 'facts',
        rows: [
          [x('Notice', 'Уведомление', 'Paziņojums'), [mono(REV_ID), x(`revision ${REV}, recorded ${date}`, `ревизия ${REV}, записана ${date}`, `${REV}. revīzija, ierakstīta ${date}`)]],
          [x('Operations repeated', 'Повторено операций', 'Atkārtotas operācijas'), t.none],
          [x('Count of confirmations', 'Счёт подтверждений', 'Apstiprinājumu skaits'), x('A delivery does not change it. A check does.', 'Доставка его не меняет. Меняет проверка.', 'Piegāde to nemaina. Maina pārbaude.')],
        ],
      },
      { kind: 'busy', text: x(`Waiting for ${name} to acknowledge.`, `Ждём, пока ${name} сообщит о получении.`, `Gaida, kad ${name} apliecinās saņemšanu.`), rows: 1 },
    ],
    acts: { back: { text: t.toSummary, kind: 'plain' } },
  });
  const states: Record<string, () => AppSpec> = {
    'summary-1-of-3': () => ({
      title: said(1),
      crumb,
      lead: x(
        'You revoked Atlas, and PactLatch refuses it. So far only Quay Forum has proven that access ended there.',
        'Вы отозвали Atlas, и PactLatch ему отказывает. Пока только Quay Forum доказал, что доступ у него прекращён.',
        'Jūs atsaucāt Atlas, un PactLatch tam atsaka. Pagaidām tikai Quay Forum ir pierādījis, ka piekļuve tur ir beigusies.',
      ),
      marks: marks(1, shopAway),
      blocks: [
        seal(label, sites, [forum(), hotelWaits(s.stored, { link: w.link('expand', x('Open Hotel Linden', 'Открыть Hotel Linden', 'Atvērt Hotel Linden')) }), shopWaits()]),
        sent(false, w.to('sent')),
        air,
      ],
      events: {
        'hotel-applied': x('Hotel Linden reports: applied', 'Hotel Linden сообщает: применено', 'Hotel Linden ziņo: piemērots'),
        overdue: x('Two sites stay silent', 'Два сайта не отвечают', 'Divas vietnes neatbild'),
      },
    }),
    'applied-not-verified': () => ({
      title: x('Hotel Linden applied the policy', 'Hotel Linden применил политику', 'Hotel Linden piemēroja politiku'),
      crumb,
      lead: x(
        "That is the hotel's own report. The count stays at 1 of 3 until a separate check at the site shows that Atlas is refused there.",
        'Это сообщение самого отеля. Счёт остаётся 1 из 3, пока отдельная проверка на сайте не покажет, что Atlas там получает отказ.',
        'Tas ir pašas viesnīcas ziņojums. Skaits paliek 1 no 3, līdz atsevišķa pārbaude vietnē parāda, ka Atlas tur saņem atteikumu.',
      ),
      marks: marks(1, shopAway),
      blocks: [
        seal(label, said(1), [
          forum(),
          hotelWaits(s.applied, {
            rows: [
              [f.rev, x(`${REV} asked, ${REV} applied by its report`, `Целевая ${REV}, применена ${REV} по его сообщению`, `Mērķa ${REV}, piemērota ${REV} pēc tās ziņojuma`)],
              [f.points, x('3 of 3 reported: sign-in, search, reserve', '3 из 3 сообщили: вход, поиск, бронирование', '3 no 3 ziņoja: pierakstīšanās, meklēšana, rezervēšana')],
              [f.method, x("The site's own statement. It is not an independent check.", 'Заявление самого сайта. Это не независимая проверка.', 'Pašas vietnes paziņojums. Tā nav neatkarīga pārbaude.')],
              [f.time, x('Stored 12:00 EET, applied 12:04 EET', 'Сохранено в 12:00 EET, применено в 12:04 EET', 'Saglabāts 12:00 EET, piemērots 12:04 EET')],
              [f.next, x('A rights check by PactLatch, without a write', 'Проверка права со стороны PactLatch, без записи', 'PactLatch tiesību pārbaude bez rakstīšanas')],
            ],
          }),
          shopWaits(),
        ]),
      ],
      acts: { check: { text: checkHotel, kind: 'primary' } },
      events: { verified: x('The check found the refusal', 'Проверка зафиксировала отказ', 'Pārbaude konstatēja atteikumu') },
    }),
    'summary-2-of-3': () => ({
      title: said(2),
      crumb,
      lead: x(
        'A check at 12:06 EET found that Hotel Linden refuses Atlas because of the revocation. Paper Lantern has not answered.',
        'Проверка в 12:06 EET показала, что Hotel Linden отказывает Atlas из-за отзыва. Paper Lantern не ответил.',
        'Pārbaude plkst. 12:06 EET parādīja, ka Hotel Linden atsaka aģentam Atlas atsaukuma dēļ. Paper Lantern nav atbildējis.',
      ),
      marks: marks(2, shopAway),
      blocks: [seal(label, sites, [forum(), hotelDone(), shopWaits({ link: openShop() })]), sent(true), air, until('12:06')],
      events: {
        'came-back': x('You come back at 12:11 EET', 'Вы вернулись в 12:11 EET', 'Jūs atgriežaties 12:11 EET'),
        'shop-back': x('Paper Lantern is back, checked', 'Paper Lantern вернулся и проверен', 'Paper Lantern atgriezās, pārbaudīts'),
        'late-event': x('A late event arrived', 'Пришло опоздавшее событие', 'Pienāca novēlots notikums'),
      },
    }),
    'summary-3-of-3': () => ({
      title: said(3),
      crumb,
      lead: x(
        `PactLatch checked each site, and each refused Atlas because of revision ${REV}.`,
        `PactLatch проверил каждый сайт, и каждый отказал Atlas из-за ревизии ${REV}.`,
        `PactLatch pārbaudīja katru vietni, un katra atteica aģentam Atlas ${REV}. revīzijas dēļ.`,
      ),
      marks: marks(3, ring(t.none, 'held')),
      blocks: [
        seal(label, sites, [
          forum({ rows: [[f.rev, x(`${REV}, applied at once`, `${REV}, применена сразу`, `${REV}, piemērota uzreiz`)]] }),
          hotelDone({ rows: [[f.rev, x(`${REV}, applied 12:04 EET`, `${REV}, применена в 12:04 EET`, `${REV}, piemērota 12:04 EET`)]] }),
          site('shop', s.verified('12:14'), 'on', { rows: [[f.rev, x(`${REV}, taken before it admitted anyone`, `${REV}, принята до того, как кого-либо допустили`, `${REV}, pieņemta, pirms kāds tika pielaists`)]] }),
        ]),
        sent(true),
        air,
        until('12:14'),
      ],
      acts: {
        history: { text: x('See the ended connection', 'К прекращённому подключению', 'Uz izbeigto savienojumu'), kind: 'quiet' },
        agent: { text: x('Open Atlas', 'Открыть Atlas', 'Atvērt Atlas'), kind: 'plain' },
      },
    }),
    'target-detail': () => ({
      title: x('Hotel Linden: notice stored', 'Hotel Linden: уведомление сохранено', 'Hotel Linden: paziņojums saglabāts'),
      crumb,
      lead: x(
        `Hotel Linden acknowledged the notice on ${date} and has reported nothing since. That is storage, not the end of access.`,
        `Hotel Linden сообщил о получении уведомления ${date} и с тех пор молчит. Это хранение, а не прекращение доступа.`,
        `Hotel Linden apliecināja paziņojuma saņemšanu ${date} un kopš tā laika neko nav ziņojis. Tā ir glabāšana, nevis piekļuves izbeigšana.`,
      ),
      blocks: [
        seal(label, said(1), [forum(), hotelWaits(s.stored, { rows: hotelStored }), shopWaits()]),
        log([
          ['12:00', 'PactLatch', x(`Sent the notice of revision ${REV}.`, `Отправил уведомление о ревизии ${REV}.`, `Nosūtīja paziņojumu par ${REV}. revīziju.`)],
          ['12:00', SITES.hotel.name, acked],
        ]),
      ],
      acts: {
        verify: { text: checkHotel, kind: 'primary' },
        redeliver: { text: x('Send the notice again', 'Отправить уведомление снова', 'Sūtīt paziņojumu vēlreiz'), kind: 'quiet' },
        'stored-means': { text: x('What a stored notice proves', 'Что доказывает «сохранено»', 'Ko pierāda «saglabāts»'), kind: 'plain' },
        back: { text: t.toSummary, kind: 'plain' },
      },
    }),
    queued: () => ({
      title: x('The notices are queued', 'Уведомления в очереди', 'Paziņojumi ir rindā'),
      crumb,
      lead: x(
        'PactLatch gives Atlas nothing new. The notices for the three sites wait in the queue.',
        'PactLatch ничего нового Atlas не выдаёт. Уведомления для трёх сайтов ждут в очереди.',
        'PactLatch aģentam Atlas neko jaunu neizdod. Paziņojumi trim vietnēm gaida rindā.',
      ),
      marks: marks(0, notKnown),
      blocks: [
        seal(label, said(0), [
          site('forum', s.queued, 'off'),
          site('hotel', s.queued, 'off', {
            rows: [
              [f.rev, x(`${REV} asked`, `Целевая ${REV}`, `Mērķa ${REV}`)],
              [f.time, x('Queued 12:00 EET', 'В очереди с 12:00 EET', 'Rindā kopš 12:00 EET')],
              [f.next, x('The first delivery within seconds; if it fails, it is repeated with a growing pause', 'Первая доставка в течение секунд; при неудаче она повторяется с растущей паузой', 'Pirmā piegāde dažu sekunžu laikā; ja neizdodas, to atkārto ar pieaugošu pauzi')],
            ],
          }),
          site('shop', s.queued, 'off'),
        ]),
        {
          kind: 'facts',
          rows: [[x('The list of sites', 'Список сайтов', 'Vietņu saraksts'), x('Fixed at the moment of the revocation: these three. A site connected later applies the present revision when it admits Atlas.', 'Зафиксирован в момент отзыва: эти три. Сайт, подключённый позже, применяет текущую ревизию при допуске Atlas.', 'Fiksēts atsaukšanas brīdī: šīs trīs. Vēlāk pievienota vietne piemēro pašreizējo revīziju, kad pielaiž Atlas.')]],
        },
      ],
      acts: { back: { text: x('Open the summary', 'Открыть сводку', 'Atvērt kopsavilkumu'), kind: 'quiet' } },
      events: { stored: x('Hotel Linden acknowledged', 'Hotel Linden: уведомление получено', 'Hotel Linden: paziņojums saņemts') },
    }),
    stored: () => ({
      title: x('Stored is not ended', 'Сохранено — не значит прекращено', 'Saglabāts nenozīmē izbeigts'),
      crumb,
      lead: x(
        'An acknowledgment proves one thing: the notice arrived at Hotel Linden. Whether Atlas can still act there is not known, so access there is not marked as ended.',
        'Сообщение о получении доказывает одно: уведомление дошло до Hotel Linden. Может ли Atlas там ещё действовать, неизвестно, поэтому доступ там не отмечен как прекращённый.',
        'Saņemšanas apliecinājums pierāda vienu: paziņojums nonāca Hotel Linden. Vai Atlas tur vēl var rīkoties, nav zināms, tāpēc piekļuve tur nav atzīmēta kā izbeigta.',
      ),
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            {
              title: x('Stored', 'Сохранено', 'Saglabāts'),
              status: ring(x('Yes', 'Да', 'Jā'), 'held', '12:00 EET'),
              by: x("Source: the hotel's acknowledgment (ACK)", 'Источник: сообщение отеля о получении (ACK)', 'Avots: viesnīcas saņemšanas apliecinājums (ACK)'),
            },
            {
              title: x('Applied', 'Применено', 'Piemērots'),
              status: ring(x('No report', 'Сообщения нет', 'Ziņojuma nav'), 'open'),
              by: x('Source: the hotel must report the revision in force at every decision point', 'Источник: отель должен сообщить действующую ревизию для каждой точки решения', 'Avots: viesnīcai jāziņo spēkā esošā revīzija katrā lēmuma punktā'),
            },
            {
              title: x('Verified', 'Проверено', 'Pārbaudīts'),
              status: ring(x('Not checked yet', 'Ещё не проверено', 'Vēl nav pārbaudīts'), 'open'),
              by: x('Source: a rights check by PactLatch, without a write', 'Источник: проверка права со стороны PactLatch, без записи', 'Avots: PactLatch tiesību pārbaude bez rakstīšanas'),
            },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('At PactLatch', 'В PactLatch', 'PactLatch pusē'), ring(x('Atlas is refused', 'Atlas получает отказ', 'Atlas saņem atteikumu'), 'held', date)],
            [x('Counted as confirmed', 'Считается подтверждённым', 'Skaitīts kā apstiprināts'), x('No. The count is 1 of 3.', 'Нет. Счёт — 1 из 3.', 'Nē. Skaits ir 1 no 3.')],
            [x('An older revision that arrives late', 'Опоздавшая старая ревизия', 'Novēlota vecāka revīzija'), x('Changes nothing: the hotel keeps the highest one', 'Ничего не меняет: отель хранит старшую', 'Neko nemaina: viesnīca glabā augstāko')],
          ],
        },
      ],
      acts: {
        verify: { text: checkHotel, kind: 'primary' },
        detail: { text: x('Open the Hotel Linden row', 'Открыть строку Hotel Linden', 'Atvērt Hotel Linden rindu'), kind: 'quiet' },
        grant: { text: x('Open the hotel grant', 'Открыть поручение отеля', 'Atvērt viesnīcas pilnvarojumu'), kind: 'plain' },
        back: { text: t.toSummary, kind: 'plain' },
      },
      events: { applying: x('Hotel Linden reports: applying', 'Hotel Linden сообщает: применяет', 'Hotel Linden ziņo: piemēro') },
    }),
    applying: () => ({
      title: x('Hotel Linden is applying the revision', 'Hotel Linden применяет ревизию', 'Hotel Linden piemēro revīziju'),
      crumb,
      lead: x(
        `The hotel reports revision ${REV} at one of its three decision points. You can close this page: the report is awaited without you.`,
        `Отель сообщает ревизию ${REV} в одной из трёх точек решения. Страницу можно закрыть: сообщение ждут и без вас.`,
        `Viesnīca ziņo ${REV}. revīziju vienā no trim lēmuma punktiem. Lapu var aizvērt: ziņojumu gaida arī bez jums.`,
      ),
      marks: marks(1, shopAway),
      blocks: [
        seal(label, said(1), [
          forum(),
          hotelWaits(s.applying, {
            rows: [
              [x('Reported so far', 'Сообщено на этот момент', 'Līdz šim ziņots'), x('Sign-in', 'Вход', 'Pierakstīšanās')],
              [x('Still open', 'Ещё не сообщено', 'Vēl nav ziņots'), x('Search, reserve', 'Поиск, бронирование', 'Meklēšana, rezervēšana')],
            ],
          }),
          shopWaits(),
        ]),
        { kind: 'busy', text: x('Waiting for the report of Hotel Linden.', 'Ждём сообщение Hotel Linden.', 'Gaida Hotel Linden ziņojumu.'), rows: 1 },
      ],
      acts: { back: { text: t.toSummary, kind: 'plain' } },
      events: { applied: x('All three points reported', 'Сообщено о всех трёх точках', 'Ziņots par visiem trim punktiem') },
    }),
    overdue: () => ({
      title: x('Two sites are overdue', 'Два сайта просрочили подтверждение', 'Divas vietnes kavē apstiprinājumu'),
      crumb,
      lead: x(
        'Hotel Linden and Paper Lantern did not confirm in 30 seconds. The operator on duty was notified.',
        'Hotel Linden и Paper Lantern не подтвердили за 30 секунд. Дежурный оператор уведомлён.',
        'Hotel Linden un Paper Lantern neapstiprināja 30 sekunžu laikā. Dežurējošais operators ir informēts.',
      ),
      marks: marks(1, shopAway, 'alert'),
      blocks: [
        seal(label, said(1), [forum(), hotelWaits(s.stored), shopWaits()]),
        {
          kind: 'facts',
          rows: [
            [x('Sensitive operations at both sites', 'Чувствительные операции на обоих сайтах', 'Sensitīvas operācijas abās vietnēs'), x('Unavailable until a site confirms', 'Недоступны, пока сайт не подтвердит', 'Nepieejamas, līdz vietne apstiprina')],
          ],
        },
        sent(false),
      ],
      acts: {
        verify: { text: checkHotel, kind: 'primary' },
        redeliver: { text: x('Resend to Paper Lantern', 'Отправить в Paper Lantern', 'Sūtīt Paper Lantern vēlreiz'), kind: 'quiet' },
        dispute: { text: x('Dispute the missing answer', 'Оспорить отсутствие ответа', 'Apstrīdēt atbildes trūkumu'), kind: 'quiet' },
        back: { text: t.toSummary, kind: 'plain' },
      },
    }),
    unreachable: () => ({
      title: x('Paper Lantern is not reachable', 'Paper Lantern недоступен', 'Paper Lantern nav sasniedzams'),
      crumb,
      lead: x(
        'The notice has not been delivered. PactLatch refuses Atlas itself; what the shop still accepts on its own is not known.',
        'Уведомление не доставлено. Сам PactLatch отказывает Atlas; что магазин ещё принимает сам, неизвестно.',
        'Paziņojums nav piegādāts. PactLatch pats atsaka aģentam Atlas; ko veikals vēl pieņem pats, nav zināms.',
      ),
      marks: marks(2, shopAway),
      blocks: [
        seal(label, said(2), [
          forum(),
          hotelDone(),
          shopWaits({
            rows: [
              [f.rev, x(`${REV} asked; delivered: none`, `Целевая ${REV}; доставленная: нет`, `Mērķa ${REV}; piegādātā: nav`)],
              [f.seen, x('27 Dec 2026, 16:05 EET: buyer-08 placed an order. Kept as it is.', '27 декабря 2026, 16:05 EET: buyer-08 оформил заказ. Сохраняется как есть.', '2026. gada 27. decembrī, 16:05 EET: buyer-08 veica pasūtījumu. Saglabāts, kā ir.')],
              [f.time, x('4 attempts, the last at 12:05 EET; the next at 12:08 EET', '4 попытки, последняя в 12:05 EET; следующая в 12:08 EET', '4 mēģinājumi, pēdējais 12:05 EET; nākamais 12:08 EET')],
              [f.next, x('Deliver, then check. Nobody can switch off a site that is offline.', 'Доставить, затем проверить. Сайт, который не в сети, не может отключить никто.', 'Piegādāt, pēc tam pārbaudīt. Vietni, kas nav tiešsaistē, neviens nevar atslēgt.')],
            ],
          }),
        ]),
      ],
      acts: {
        redeliver: { text: x('Try the delivery now', 'Попробовать доставить сейчас', 'Mēģināt piegādāt tagad'), kind: 'quiet' },
        back: { text: t.toSummary, kind: 'plain' },
      },
    }),
    unsupported: () => ({
      title: x('Hotel Linden cannot be checked', 'Hotel Linden нельзя проверить', 'Hotel Linden nevar pārbaudīt'),
      crumb,
      lead: x(
        'Its integration acknowledges a notice and declares no way to check it. The hotel stays at "Notice stored" and is never counted as confirmed.',
        'Его интеграция сообщает о получении уведомления и не объявляет способа проверки. Отель остаётся в состоянии «Уведомление сохранено» и никогда не считается подтвердившим.',
        'Tā integrācija apliecina paziņojuma saņemšanu un nedeklarē pārbaudes veidu. Viesnīca paliek stāvoklī «Paziņojums saglabāts» un nekad netiek skaitīta kā apstiprinājusi.',
      ),
      marks: marks(1, shopAway),
      blocks: [
        seal(label, said(1), [
          forum(),
          hotelWaits(s.unsupported, {
            rows: [
              [f.method, x('Acknowledgment only. The integration declares no report of the applied revision and no rights check.', 'Только сообщение о получении. Интеграция не объявляет ни отчёта о применённой ревизии, ни проверки права.', 'Tikai saņemšanas apliecinājums. Integrācija nedeklarē ne piemērotās revīzijas ziņojumu, ne tiesību pārbaudi.')],
              [f.time, x('Stored 12:00 EET', 'Сохранено в 12:00 EET', 'Saglabāts 12:00 EET')],
              [f.next, [x('End the access of visitor-17 in your own account at Hotel Linden:', 'Прекратите доступ visitor-17 в своём аккаунте в Hotel Linden:', 'Izbeidziet visitor-17 piekļuvi savā kontā Hotel Linden:'), mono(SITES.hotel.domain)]],
            ],
          }),
          shopWaits(),
        ]),
        {
          kind: 'facts',
          rows: [
            [x('What PactLatch guarantees', 'Что гарантирует PactLatch', 'Ko garantē PactLatch'), x('It has given Atlas nothing new since 12:00 EET', 'С 12:00 EET он не выдаёт Atlas ничего нового', 'Kopš 12:00 EET tas aģentam Atlas neko jaunu neizdod')],
            [x('What it cannot show', 'Чего он показать не может', 'Ko tas nevar parādīt'), x('That Hotel Linden stopped accepting what it already holds', 'Что Hotel Linden перестал принимать то, что у него уже есть', 'Ka Hotel Linden pārstāja pieņemt to, kas tam jau ir')],
          ],
        },
      ],
      acts: {
        history: { text: x('See the ended connection', 'К прекращённому подключению', 'Uz izbeigto savienojumu'), kind: 'quiet' },
        back: { text: t.toSummary, kind: 'plain' },
      },
    }),
    conflict: () => ({
      title: x('The check at Hotel Linden proves nothing', 'Проверка в Hotel Linden ничего не доказывает', 'Pārbaude Hotel Linden neko nepierāda'),
      crumb,
      lead: x(
        'It refused for another reason, "account locked". That is not a confirmation, so the count stays at 1 of 3.',
        'Он отказал по другой причине: «аккаунт заблокирован». Это не подтверждение, поэтому счёт остаётся 1 из 3.',
        'Tas atteica cita iemesla dēļ: «konts bloķēts». Tas nav apstiprinājums, tāpēc skaits paliek 1 no 3.',
      ),
      marks: marks(1, shopAway, 'alert'),
      blocks: [
        seal(label, said(1), [
          forum(),
          hotelWaits(s.conflict, {
            rows: [
              [f.rev, x(`${REV} asked; reported for sign-in and search, nothing for reserve`, `Целевая ${REV}; сообщена для входа и поиска, для бронирования — нет`, `Mērķa ${REV}; ziņota pierakstīšanās un meklēšanas punktam, rezervēšanas punktam nav`)],
              [f.method, x('Rights check without a write: refused, reason "account locked", not "revoked"', 'Проверка права без записи: отказ, причина «аккаунт заблокирован», а не «отозвано»', 'Tiesību pārbaude bez rakstīšanas: atteikums, iemesls «konts bloķēts», nevis «atsaukts»')],
              [f.time, x('Checked 12:06 EET', 'Проверено в 12:06 EET', 'Pārbaudīts 12:06 EET')],
              [f.next, x('Check again once the hotel reports the third decision point', 'Проверить снова, когда отель сообщит о третьей точке решения', 'Pārbaudīt vēlreiz, kad viesnīca ziņos par trešo lēmuma punktu')],
            ],
          }),
          shopWaits(),
        ]),
        {
          kind: 'facts',
          rows: [[x('A new grant for Atlas', 'Новое поручение для Atlas', 'Jauns pilnvarojums aģentam Atlas'), x('Belongs to a new generation. It never revives this connection.', 'Относится к новому поколению. Это подключение оно не оживляет.', 'Pieder jaunai paaudzei. Šo savienojumu tas neatdzīvina.')]],
        },
      ],
      acts: {
        verify: { text: x('Check again', 'Проверить снова', 'Pārbaudīt vēlreiz'), kind: 'primary' },
        dispute: { text: x("Dispute the hotel's answer", 'Оспорить ответ отеля', 'Apstrīdēt viesnīcas atbildi'), kind: 'quiet' },
        back: { text: t.toSummary, kind: 'plain' },
      },
    }),
    'late-old-revision': () => ({
      title: x('A late event changed nothing', 'Опоздавшее событие ничего не изменило', 'Novēlots notikums neko nemainīja'),
      crumb,
      lead: x(
        `At 12:09 EET an event of revision ${REV - 1} reached Quay Forum. The forum kept revision ${REV}, so access did not return.`,
        `В 12:09 EET до Quay Forum дошло событие ревизии ${REV - 1}. Форум сохранил ревизию ${REV}, поэтому доступ не вернулся.`,
        `Plkst. 12:09 EET Quay Forum sasniedza ${REV - 1}. revīzijas notikums. Forums paturēja ${REV}. revīziju, tāpēc piekļuve neatgriezās.`,
      ),
      marks: marks(2, ring(t.none, 'held')),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Event', 'Событие', 'Notikums'), x(`Activation, revision ${REV - 1}, sent 11:58 EET`, `Активация, ревизия ${REV - 1}, отправлена в 11:58 EET`, `Aktivizācija, ${REV - 1}. revīzija, nosūtīta 11:58 EET`)],
            [x('Arrived', 'Пришло', 'Pienāca'), x(`12:09 EET, after revision ${REV}`, `12:09 EET, уже после ревизии ${REV}`, `12:09 EET, jau pēc ${REV}. revīzijas`)],
            [x('What Quay Forum did', 'Что сделал Quay Forum', 'Ko izdarīja Quay Forum'), x('Ignored it: a site keeps the highest revision', 'Проигнорировал: сайт хранит старшую ревизию', 'Ignorēja: vietne glabā augstāko revīziju')],
            [x('Access of member-42', 'Доступ member-42', 'member-42 piekļuve'), ring(x('Refused', 'Отказ', 'Atteikta'), 'held', x('checked again 12:09 EET', 'проверено снова в 12:09 EET', 'pārbaudīta vēlreiz 12:09 EET'))],
          ],
        },
        seal(label, said(2), [forum(), hotelDone(), shopWaits({}, s.back)]),
      ],
      acts: { back: { text: x('Back to the summary', 'Назад к сводке', 'Atpakaļ pie kopsavilkuma'), kind: 'quiet' } },
    }),
    redelivering: () => ({
      ...resending(SITES.shop.name),
      events: { done: x('Still no answer', 'Ответа по-прежнему нет', 'Atbildes joprojām nav') },
    }),
    'redelivering-hotel': () => ({
      ...resending(SITES.hotel.name),
      events: { done: x('Hotel Linden acknowledged again', 'Hotel Linden: получено снова', 'Hotel Linden: saņemts vēlreiz') },
    }),
    verifying: () => ({
      title: x('Checking at Hotel Linden', 'Проверяем в Hotel Linden', 'Pārbauda Hotel Linden'),
      crumb,
      lead: x(
        'PactLatch asks whether visitor-17 may still reserve, without a write. You can close this page: the check goes on.',
        'PactLatch спрашивает, может ли visitor-17 ещё бронировать, без записи. Страницу можно закрыть: проверка продолжится.',
        'PactLatch jautā, vai visitor-17 vēl drīkst rezervēt, bez rakstīšanas. Lapu var aizvērt: pārbaude turpināsies.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Revocation', 'Отзыв', 'Atsaukums'), x(`Revision ${REV}, ${date}`, `Ревизия ${REV}, ${date}`, `${REV}. revīzija, ${date}`)],
            [x('Question', 'Вопрос', 'Jautājums'), x('May visitor-17 reserve a room?', 'Может ли visitor-17 забронировать номер?', 'Vai visitor-17 drīkst rezervēt numuru?')],
            [x('Counts as a confirmation', 'Считается подтверждением', 'Skaitās apstiprinājums'), x('A refusal with the reason "revoked"', 'Отказ с причиной «отозвано»', 'Atteikums ar iemeslu «atsaukts»')],
            [x('Does not count', 'Не считается', 'Neskaitās'), x('A network error, "no such member", or a refusal for another reason', 'Ошибка сети, «нет такого участника» или отказ по другой причине', 'Tīkla kļūda, «šāda dalībnieka nav» vai atteikums cita iemesla dēļ')],
            [x('Written at the hotel', 'Записано в отеле', 'Ierakstīts viesnīcā'), t.nothing],
          ],
        },
        { kind: 'busy', text: x('Waiting for the answer of Hotel Linden.', 'Ждём ответ Hotel Linden.', 'Gaida Hotel Linden atbildi.'), rows: 1 },
      ],
      acts: { back: { text: t.toSummary, kind: 'plain' } },
      events: {
        done: x('Refused due to the revocation', 'Hotel Linden отказал из-за отзыва', 'Hotel Linden atteica atsaukuma dēļ'),
        unsupported: x('The site offers no check', 'Сайт не предлагает проверку', 'Vietne nepiedāvā pārbaudi'),
        conflict: x('Refused for another reason', 'Отказ по другой причине', 'Atteikums cita iemesla dēļ'),
      },
    }),
    reopened: () => ({
      title: x('One site is still open', 'Один сайт ещё не подтвердил', 'Viena vietne vēl nav apstiprinājusi'),
      crumb,
      lead: x(
        'You came back at 12:11 EET. Two sites are verified; Paper Lantern answers again and has not confirmed yet.',
        'Вы вернулись в 12:11 EET. Два сайта проверены; Paper Lantern снова отвечает, но ещё не подтвердил.',
        'Jūs atgriezāties plkst. 12:11 EET. Divas vietnes ir pārbaudītas; Paper Lantern atkal atbild, bet vēl nav apstiprinājis.',
      ),
      marks: marks(2, ring(t.none, 'held')),
      blocks: [
        seal(label, said(2), [
          forum(),
          hotelDone(),
          shopWaits(
            {
              rows: [
                [f.time, x('5 attempts, the last at 12:08 EET', '5 попыток, последняя в 12:08 EET', '5 mēģinājumi, pēdējais 12:08 EET')],
                [f.next, x('A check at the shop, without you', 'Проверка в магазине, без вашего участия', 'Pārbaude veikalā, bez jūsu līdzdalības')],
              ],
            },
            s.back,
          ),
        ]),
        sent(true),
        until('12:09'),
      ],
      acts: { summary: { text: x('Open the summary', 'Открыть сводку', 'Atvērt kopsavilkumu'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

export const d13: Record<string, Entry> = {
  'D13-CONNECTIONS': {
    build: connections,
    frame: 'console',
    nav: 'connections',
    base: 'by-agent',
    noun: ['your connections', 'ваши подключения', 'jūsu savienojumi'],
    part: ['The last action of each connection', 'последнее действие каждого подключения', 'katra savienojuma pēdējā darbība'],
    says: {
      stale: [
        'The services were last asked 47 minutes ago; the limit is 15 minutes. A right may have changed since: refresh to see the present list. Stopping access stays available.',
        'Сервисы последний раз опрошены 47 минут назад; предел — 15 минут. Права с тех пор могли измениться: обновите страницу, чтобы увидеть актуальный список. Остановить доступ можно в любом случае.',
        'Pakalpojumi pēdējo reizi aptaujāti pirms 47 minūtēm; robeža ir 15 minūtes. Tiesības kopš tā laika varēja mainīties: atsvaidziniet, lai redzētu aktuālo sarakstu. Apturēt piekļuvi var jebkurā gadījumā.',
      ],
      offline: [
        'This list is the one your device loaded last and is not current. Nothing can be sent from here, a revocation included, until the connection returns.',
        'Этот список загружен вашим устройством в прошлый раз и уже не актуален. Отсюда ничего нельзя отправить, включая отзыв, пока соединение не вернётся.',
        'Šis saraksts ir tas, ko jūsu ierīce ielādēja iepriekš, un tas vairs nav aktuāls. No šejienes neko nevar nosūtīt, arī atsaukšanu, līdz savienojums atgriežas.',
      ],
      reopen: [
        'You signed in again and came back to your connections. This is the list the server holds: nothing was changed while you were away.',
        'Вы снова вошли и вернулись к подключениям. Это список, который хранит сервер: пока вас не было, ничего не изменилось.',
        'Jūs atkal pierakstījāties un atgriezāties pie savienojumiem. Šis ir serverī glabātais saraksts: kamēr bijāt prom, nekas nav mainīts.',
      ],
    },
  },
  'D13-ACTIVITY': {
    build: activity,
    frame: 'console',
    nav: 'connections',
    base: 'timeline',
    noun: ['the activity', 'история действий', 'darbību vēsture'],
    part: ['The receipts of the operations', 'квитанции операций', 'operāciju kvītis'],
    says: {
      stale: [
        'This history was read 47 minutes ago. Later actions are missing from it until you refresh; nothing that is shown was changed.',
        'Эта история прочитана 47 минут назад. Более поздних действий в ней нет, пока вы не обновите страницу; показанное не менялось.',
        'Šī vēsture nolasīta pirms 47 minūtēm. Vēlāku darbību tajā nav, līdz atsvaidzināt; parādītais nav mainīts.',
      ],
      offline: [
        'This history is the one your device loaded last. Later actions are missing from it until the connection returns.',
        'Эта история загружена вашим устройством в прошлый раз. Более поздних действий в ней нет, пока соединение не вернётся.',
        'Šī vēsture ir tā, ko jūsu ierīce ielādēja iepriekš. Vēlāku darbību tajā nav, līdz savienojums atgriežas.',
      ],
      reopen: [
        'You signed in again and came back to the history. It is kept on the server and reads the same on any device.',
        'Вы снова вошли и вернулись к истории. Она хранится на сервере и одинакова на любом устройстве.',
        'Jūs atkal pierakstījāties un atgriezāties pie vēstures. Tā tiek glabāta serverī un ir vienāda jebkurā ierīcē.',
      ],
    },
  },
  'D13-REVOKE': {
    build: revoke,
    frame: 'console',
    nav: 'connections',
    base: 'scope',
    noun: ['the scopes of a revocation', 'области отзыва', 'atsaukšanas tvērumi'],
    part: ['The list of services it touches', 'список затронутых сервисов', 'skarto pakalpojumu saraksts'],
    says: {
      offline: [
        'A revocation cannot be recorded without a connection, and nothing is sent until it returns. What you choose here stays on this page.',
        'Без соединения отзыв записать нельзя, и до его возвращения ничего не отправляется. То, что вы здесь выберете, останется на этой странице.',
        'Bez savienojuma atsaukšanu ierakstīt nevar, un līdz tā atgriešanai nekas netiek sūtīts. Šeit izvēlētais paliek šajā lapā.',
      ],
      reopen: [
        'You signed in again and came back to this step. Nothing was revoked while you were away: a revocation is recorded only when you confirm it.',
        'Вы снова вошли и вернулись к этому шагу. Пока вас не было, ничего не отозвано: отзыв записывается, только когда вы его подтверждаете.',
        'Jūs atkal pierakstījāties un atgriezāties pie šī soļa. Kamēr bijāt prom, nekas nav atsaukts: atsaukšana tiek ierakstīta tikai tad, kad to apstiprināt.',
      ],
    },
  },
  'D13-REVOCATION': {
    build: revocation,
    frame: 'console',
    nav: 'connections',
    base: 'summary-1-of-3',
    plain: ['Revocation of Atlas', 'Отзыв Atlas', 'Atlas atsaukšana'],
    noun: ['the revocation', 'отзыв', 'atsaukšana'],
    part: ['What was sent or finished before the revocation', 'всё отправленное и завершённое до отзыва', 'viss, kas nosūtīts vai pabeigts pirms atsaukšanas'],
    says: {
      stale: [
        'The sites were last read 47 minutes ago. One of them may have confirmed since: refresh to see the present count. The count never goes down.',
        'Сайты последний раз прочитаны 47 минут назад. Какой-то из них мог с тех пор подтвердить: обновите страницу, чтобы увидеть актуальный счёт. Счёт никогда не уменьшается.',
        'Vietnes pēdējo reizi nolasītas pirms 47 minūtēm. Kāda no tām kopš tā laika varēja apstiprināt: atsvaidziniet, lai redzētu aktuālo skaitu. Skaits nekad nesamazinās.',
      ],
      offline: [
        'This is the count your device loaded last and it is not current. The revocation itself goes on at the server; a site may have confirmed since.',
        'Это счёт, загруженный вашим устройством в прошлый раз, и он уже не актуален. Сам отзыв продолжается на сервере; какой-то сайт мог с тех пор подтвердить.',
        'Šis ir skaits, ko jūsu ierīce ielādēja iepriekš, un tas vairs nav aktuāls. Pati atsaukšana turpinās serverī; kāda vietne kopš tā laika varēja apstiprināt.',
      ],
      reopen: [
        'You signed in again and came back to this revocation. The count is the one the server holds: no confirmation was lost and no notice repeated an operation.',
        'Вы снова вошли и вернулись к этому отзыву. Счёт — тот, что хранит сервер: ни одно подтверждение не потеряно, и ни одно уведомление не повторило операцию.',
        'Jūs atkal pierakstījāties un atgriezāties pie šīs atsaukšanas. Skaits ir serverī glabātais: neviens apstiprinājums nav zaudēts, un neviens paziņojums nav atkārtojis operāciju.',
      ],
    },
  },
};
