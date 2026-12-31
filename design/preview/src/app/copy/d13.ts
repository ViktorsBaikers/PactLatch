// D13: the access center. Every connection, the history from a sign-in to a receipt, stopping access, and what each site did with a revocation.
// Every name, identifier, amount and moment is fictional.
import { SITES, SITE_IDS, agent, airline, money, type Locale, type SiteId } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Field, type Link, type Row, type Tone } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import { IDS } from '../ids';
import { PEOPLE } from './common';
import { OPS_IDS, REVOCATION } from './ops';

type Rows = [string, Cell | Cell[]][];
type Ring = 'on' | 'asked' | 'off';
// One site of a revocation: its ring in the seal, the word for its state and, when the row is opened, its facts.
interface Target {
  site: SiteId;
  name: string;
  status: Cell;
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
};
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
    instance: x('Instance', 'Экземпляр', 'Eksemplārs'),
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
    toSummary: x('Back to the three sites', 'К трём сайтам', 'Atpakaļ pie trim vietnēm'),
    clear: x('Clear filters', 'Сбросить фильтры', 'Notīrīt filtrus'),
    showing: x('Showing {n} of {all}', 'Показано {n} из {all}', 'Parādīti {n} no {all}'),
    keepAtlas: x('Keep Atlas', 'Оставить Atlas', 'Paturēt Atlas'),
    unchanged: x('Nothing changes.', 'Ничего не меняется.', 'Nekas nemainās.'),
    hold: x('A request to hold a room at Hotel Linden', 'Запрос на бронь номера в Hotel Linden', 'Pieprasījums rezervēt numuru Hotel Linden'),
    connections: x('Connections', 'Подключения', 'Savienojumi'),
    activity: x('Activity', 'История действий', 'Darbību vēsture'),
  };
  const named = (id: SiteId) => x(`as ${SITES[id].link}`, `как ${SITES[id].link}`, `kā ${SITES[id].link}`);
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
  const facts: Record<SiteId, { role: string; rights: Cell; last: Cell; term: string; basis: string; keys: Record<string, string> }> = {
    forum: {
      role: x('Agent member', 'Участник-агент', 'Dalībnieks aģents'),
      rights: { text: x('Read, draft', 'Чтение, черновики', 'Lasīšana, melnraksti'), note: x('not granted: publish', 'не выдано: публикация', 'nav piešķirts: publicēšana') },
      last: { text: day('11:42'), note: x('draft saved, Laptop', 'сохранён черновик, Ноутбук', 'saglabāts melnraksts, Klēpjdators') },
      term: x('until you revoke', 'до отзыва', 'līdz atsaukšanai'),
      basis: consent('3 Nov 2026', '3 ноября 2026', '2026. gada 3. novembrī'),
      keys: { agent: 'atlas', instance: 'laptop', service: 'forum', env: 'test', last: 'today', expiry: 'none', status: 'active' },
    },
    hotel: {
      role: x("Guest's agent", 'Агент гостя', 'Viesa aģents'),
      rights: { text: x('Search, reserve', 'Поиск, бронирование', 'Meklēšana, rezervēšana'), note: x(`${upTo(30000)}, free cancellation only`, `${upTo(30000)}, только с бесплатной отменой`, `${upTo(30000)}, tikai ar bezmaksas atcelšanu`) },
      last: { text: day('09:40', 28), note: x('rooms searched, Laptop', 'поиск номеров, Ноутбук', 'meklēti numuri, Klēpjdators') },
      term: x('until 31 Jan 2027', 'до 31 января 2027', 'līdz 2027. gada 31. janvārim'),
      basis: consent('12 Dec 2026', '12 декабря 2026', '2026. gada 12. decembrī'),
      keys: { agent: 'atlas', instance: 'laptop', service: 'hotel', env: 'test', last: 'week', expiry: 'soon', status: 'active' },
    },
    shop: {
      role: x("Buyer's agent", 'Агент покупателя', 'Pircēja aģents'),
      rights: { text: x('Browse, order', 'Просмотр, заказы', 'Pārlūkošana, pasūtīšana'), note: x(`${upTo(5000)} an order`, `${upTo(5000)} за заказ`, `${upTo(5000)} par pasūtījumu`) },
      last: { text: day('16:05', 27), note: x('order placed, Server', 'оформлен заказ, Сервер', 'veikts pasūtījums, Serveris') },
      term: x('until 30 Jun 2027', 'до 30 июня 2027', 'līdz 2027. gada 30. jūnijam'),
      basis: consent('20 Dec 2026', '20 декабря 2026', '2026. gada 20. decembrī'),
      keys: { agent: 'atlas', instance: 'server', service: 'shop', env: 'test', last: 'week', expiry: 'later', status: 'active' },
    },
  };
  const name = (id: SiteId): Cell => ({ text: SITES[id].name, note: SITES[id].domain });
  const role = (id: SiteId): Cell[] => [mono(SITES[id].link), { text: '', note: facts[id].role }];
  const head = [t.service, t.role, t.rights, t.last, t.term, t.basis];
  // over: what one row says instead of its usual state or its usual last action.
  const table = (caption: string, over: Partial<Record<SiteId, { state?: Cell; last?: Cell }>> = {}, marked = false): Block => ({
    kind: 'table',
    caption,
    head,
    rows: SITE_IDS.map((id): Row => {
      const last = over[id]?.last ?? facts[id].last;
      return {
        keys: facts[id].keys,
        cells: [name(id), role(id), facts[id].rights, marked ? part(last as { text: string }) : last, over[id]?.state ?? { ...lit, note: facts[id].term }, facts[id].basis],
      };
    }),
  });
  const three = x('3 connections of Atlas', '3 подключения Atlas', '3 Atlas savienojumi');
  const lead = x(
    'Atlas is connected to three services. Each knows it under its own name and knows nothing of the other two.',
    'Atlas подключён к трём сервисам. Каждый знает его под своим именем и ничего не знает о двух других.',
    'Atlas ir savienots ar trim pakalpojumiem. Katrs to pazīst ar savu vārdu un neko nezina par pārējiem diviem.',
  );
  const filter = (chosen: Record<string, string>, said: string): Block =>
    sift(
      locale,
      x('Filter the connections', 'Фильтр подключений', 'Filtrēt savienojumus'),
      [
        ['agent', t.agent, [['atlas', agent.name]]],
        ['instance', t.instance, [['laptop', t.laptop], ['server', t.server]]],
        ['service', t.service, SITE_IDS.map((id): [string, string] => [id, SITES[id].name])],
        ['env', t.environment, [['test', t.test], ['live', t.live]]],
        ['last', t.last, [['today', x('Today', 'Сегодня', 'Šodien')], ['week', x('In the last 7 days', 'За 7 дней', 'Pēdējās 7 dienās')]]],
        ['expiry', x('Expiry', 'Истечение', 'Termiņa beigas'), [['soon', x('Within 60 days', 'В течение 60 дней', '60 dienu laikā')], ['later', x('Later', 'Позже', 'Vēlāk')], ['none', x('No end date', 'Без срока', 'Bez termiņa')]]],
        ['status', t.status, [['active', t.active], ['ended', t.ended]]],
      ],
      chosen,
      w.to('clear'),
      { title: x('No connection matches', 'Ни одно подключение не подходит', 'Neviens savienojums neatbilst'), text: said },
    );
  const kept = x(
    'The filters stay when you open this page again or share its address.',
    'Фильтры сохраняются, когда вы открываете страницу снова или делитесь её адресом.',
    'Filtri saglabājas, kad atverat lapu vēlreiz vai dalāties ar tās adresi.',
  );
  const states: Record<string, () => AppSpec> = {
    'by-agent': () => ({
      title,
      lead,
      actsAt: 'head',
      blocks: [
        table(three, {}, true),
        {
          kind: 'acts',
          links: [
            w.link('open-grant', x('Compare the rights at Quay Forum', 'Сверить права на Quay Forum', 'Salīdzināt tiesības Quay Forum')),
            w.link('open-hotel', x('The two limits at Hotel Linden', 'Два ограничения в Hotel Linden', 'Divi ierobežojumi Hotel Linden')),
          ],
        },
      ],
      acts: {
        'by-site': { text: x('Show by site', 'Показать по сайтам', 'Rādīt pēc vietnēm'), kind: 'quiet' },
        filter: { text: x('Filter', 'Фильтр', 'Filtrēt'), kind: 'quiet' },
        activity: { text: t.activity, kind: 'quiet' },
        revoke: { text: x('Stop access', 'Остановить доступ', 'Apturēt piekļuvi'), kind: 'ink' },
      },
      events: {
        'access-differs': x('A check found that Quay Forum allows something else', 'Сверка показала, что Quay Forum позволяет другое', 'Pārbaude atklāja, ka Quay Forum atļauj ko citu'),
        'source-missing': x('Quay Forum did not answer the check', 'Quay Forum не ответил на сверку', 'Quay Forum neatbildēja uz pārbaudi'),
        'connection-ended': x('The connection with Quay Forum was ended', 'Подключение к Quay Forum прекращено', 'Savienojums ar Quay Forum ir izbeigts'),
      },
    }),
    'by-site': () => ({
      title: x('Connections by site', 'Подключения по сайтам', 'Savienojumi pēc vietnēm'),
      lead: x(
        'For each service: which of your agents it has admitted, and how. You own one agent, so each service lists Atlas once.',
        'По каждому сервису: каких ваших агентов он допустил и как. Агент у вас один, поэтому в каждом сервисе Atlas указан один раз.',
        'Par katru pakalpojumu: kurus jūsu aģentus tas ir pielaidis un kā. Jums ir viens aģents, tāpēc katrā pakalpojumā Atlas ir norādīts vienreiz.',
      ),
      actsAt: 'head',
      blocks: [
        {
          kind: 'table',
          caption: x('3 services, 1 agent admitted at each', '3 сервиса, в каждом допущен 1 агент', '3 pakalpojumi, katrā pielaists 1 aģents'),
          head: [t.service, x('Agents admitted', 'Допущенные агенты', 'Pielaistie aģenti'), x('Account there', 'Аккаунт там', 'Konts tur'), x('Admitted', 'Допущен', 'Pielaists'), x('Open sessions', 'Открытые сеансы', 'Atvērtās sesijas')],
          rows: [
            { cells: [name('forum'), [agent.name, { text: '', note: named('forum') }], x('Its own member, separate from your account', 'Свой участник, отдельный от вашего аккаунта', 'Savs dalībnieks, atsevišķs no jūsu konta'), x('3 Nov 2026', '3 ноября 2026', '2026. gada 3. novembrī'), x('1, Laptop', '1, Ноутбук', '1, Klēpjdators')] },
            { cells: [name('hotel'), [agent.name, { text: '', note: named('hotel') }], x('Linked to your account', 'Привязан к вашему аккаунту', 'Saistīts ar jūsu kontu'), x('12 Dec 2026', '12 декабря 2026', '2026. gada 12. decembrī'), t.none] },
            { cells: [name('shop'), [agent.name, { text: '', note: named('shop') }], x('Linked to your account', 'Привязан к вашему аккаунту', 'Saistīts ar jūsu kontu'), x('20 Dec 2026', '20 декабря 2026', '2026. gada 20. decembrī'), t.none] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('What a service knows', 'Что знает сервис', 'Ko zina pakalpojums'), x('Its own name for Atlas, the role it gave and the rights you granted there', 'Своё имя для Atlas, выданную им роль и права, которые вы там разрешили', 'Savu vārdu aģentam Atlas, tā piešķirto lomu un tiesības, ko jūs tur atļāvāt')],
            [x('What it never learns', 'Чего он не узнаёт', 'Ko tas neuzzina'), { text: x('The other services, the identifier of Atlas, your name', 'Другие сервисы, идентификатор Atlas, ваше имя', 'Citus pakalpojumus, Atlas identifikatoru, jūsu vārdu'), withheld: true }],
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
      lead: kept,
      blocks: [
        filter({ agent: 'atlas', expiry: 'soon' }, x('Clear the filters to see all 3 connections.', 'Сбросьте фильтры, чтобы увидеть все 3 подключения.', 'Notīriet filtrus, lai redzētu visus 3 savienojumus.')),
        table(t.connections),
        {
          kind: 'acts',
          links: [
            w.link('filter-live', x('Show the Live environment', 'Показать рабочую среду', 'Rādīt darba vidi')),
            w.link('revoke-grants', x('Revoke every grant of Atlas', 'Отозвать все поручения Atlas', 'Atsaukt visus Atlas pilnvarojumus'), 'ink'),
          ],
        },
      ],
    }),
    'filtered-empty': () => ({
      title,
      lead: kept,
      blocks: [
        filter(
          { agent: 'atlas', env: 'live' },
          x(
            'The filters are: agent Atlas, environment Live. All 3 connections of Atlas are in the Test environment. Clear the filters to see them.',
            'Выбраны фильтры: агент Atlas, рабочая среда. Все 3 подключения Atlas находятся в тестовой среде. Сбросьте фильтры, чтобы увидеть их.',
            'Izvēlētie filtri: aģents Atlas, darba vide. Visi 3 Atlas savienojumi ir testa vidē. Notīriet filtrus, lai tos redzētu.',
          ),
        ),
        table(t.connections),
      ],
    }),
    'one-revoked': () => ({
      title: x('One connection ended', 'Одно подключение прекращено', 'Viens savienojums izbeigts'),
      lead: x(
        'Atlas can no longer act at Quay Forum. Your own account there still signs in, and the two other connections work as before.',
        'Atlas больше не может действовать на Quay Forum. Ваш собственный аккаунт там по-прежнему входит, а два других подключения работают как раньше.',
        'Atlas vairs nevar rīkoties Quay Forum. Jūsu paša konts tur joprojām pierakstās, un abi pārējie savienojumi darbojas kā līdz šim.',
      ),
      marks: [
        [x('Atlas at Quay Forum', 'Atlas на Quay Forum', 'Atlas Quay Forum'), ring(t.ended, 'over')],
        [x('Your own sign-in there', 'Ваш собственный вход там', 'Jūsu paša pierakstīšanās tur'), ring(x('Not touched', 'Не затронут', 'Nav skarta'), 'held')],
        [x('Other connections', 'Другие подключения', 'Citi savienojumi'), ring(x('2 active', '2 активны', '2 aktīvi'), 'lit')],
      ],
      blocks: [
        table(x('1 connection ended, 2 active', '1 подключение прекращено, 2 активны', '1 savienojums izbeigts, 2 aktīvi'), {
          forum: { state: ring(t.ended, 'over', x('29 Dec 2026, by you', '29 декабря 2026, вами', '2026. gada 29. decembrī, jūs')) },
        }),
        {
          kind: 'facts',
          rows: [
            [x('What Quay Forum did', 'Что сделал Quay Forum', 'Ko izdarīja Quay Forum'), ring(x('Verified: it refuses member-42', 'Проверено: отказывает member-42', 'Pārbaudīts: tas atsaka member-42'), 'held', x('by a check at the site', 'проверкой на сайте', 'ar pārbaudi vietnē'))],
            [x('The member member-42', 'Участник member-42', 'Dalībnieks member-42'), x('Kept by Quay Forum with what it posted. It can no longer sign in.', 'Остаётся на Quay Forum вместе с его записями. Войти он больше не может.', 'Paliek Quay Forum kopā ar tā ierakstiem. Pierakstīties tas vairs nevar.')],
            [x('To connect again', 'Чтобы подключить снова', 'Lai pievienotu atkārtoti'), x('A new sign-in of Atlas and a new decision of yours', 'Новый вход Atlas и ваше новое решение', 'Jauna Atlas pierakstīšanās un jūsu jauns lēmums')],
          ],
        },
      ],
      acts: {
        activity: { text: x('History of the ended connection', 'История прекращённого подключения', 'Izbeigtā savienojuma vēsture'), kind: 'quiet' },
        reconnect: { text: x('Connect Atlas again', 'Подключить Atlas снова', 'Pievienot Atlas atkārtoti'), kind: 'quiet' },
        back: { text: x('All connections', 'Все подключения', 'Visi savienojumi'), kind: 'plain' },
      },
    }),
    'sources-missing': () => ({
      title,
      lead: x(
        'Quay Forum did not answer the last check, so its row is the last answer it gave and is marked as not current. The other two rows are current.',
        'Quay Forum не ответил на последнюю сверку, поэтому в его строке — последний полученный ответ с отметкой «не актуально». Две другие строки актуальны.',
        'Quay Forum neatbildēja uz pēdējo pārbaudi, tāpēc tā rindā ir pēdējā saņemtā atbilde ar atzīmi «nav aktuāls». Pārējās divas rindas ir aktuālas.',
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('1 of 3 services did not answer', '1 из 3 сервисов не ответил', '1 no 3 pakalpojumiem neatbildēja'),
          text: x(
            'The row of Quay Forum stays in the list. What the forum allows Atlas now is not known until it answers.',
            'Строка Quay Forum остаётся в списке. Что форум позволяет Atlas сейчас, неизвестно, пока он не ответит.',
            'Quay Forum rinda paliek sarakstā. Ko forums pašlaik atļauj aģentam Atlas, nav zināms, kamēr tas neatbild.',
          ),
          action: w.link('refresh', x('Ask again', 'Спросить снова', 'Jautāt vēlreiz'), 'quiet'),
        },
      ],
      blocks: [
        table(x('3 connections, 1 not current', '3 подключения, 1 не актуально', '3 savienojumi, 1 nav aktuāls'), {
          forum: { state: ring(x('Not current', 'Не актуально', 'Nav aktuāls'), 'open', x('last answer 47 minutes ago', 'последний ответ 47 минут назад', 'pēdējā atbilde pirms 47 minūtēm')) },
        }),
      ],
      acts: { 'open-unknown': { text: x('What is known about Quay Forum', 'Что известно о Quay Forum', 'Kas zināms par Quay Forum'), kind: 'quiet' } },
    }),
    difference: () => ({
      title,
      lead: x(
        'At Quay Forum Atlas can do less than you granted, and the forum offers a right you never granted. The row says so and opens the comparison.',
        'На Quay Forum Atlas может меньше, чем вы разрешили, а форум предлагает право, которого вы не выдавали. Строка говорит об этом и открывает сравнение.',
        'Quay Forum Atlas var mazāk, nekā jūs atļāvāt, un forums piedāvā tiesības, ko jūs nepiešķīrāt. Rinda to pasaka un atver salīdzinājumu.',
      ),
      blocks: [
        table(x('3 connections, 1 differs from its grant', '3 подключения, 1 расходится с поручением', '3 savienojumi, 1 atšķiras no pilnvarojuma'), {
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
        back: { text: x('All connections', 'Все подключения', 'Visi savienojumi'), kind: 'quiet' },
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
  // The actions of Atlas, newest first. Each row carries the local references of its own chain and of nobody else's.
  const rows = {
    flight: (basis?: string, open?: string): Row => ({
      keys: { agent: 'atlas', site: 'air', role: 'traveler', version: '2.1', env: 'test', date: 'today', result: 'done' },
      cells: [
        day('14:12'),
        on(t.laptop, airline.name, airline.link),
        mono(REFS.air.con),
        [{ text: decision, note: x('revision 2, once', 'версия условий 2, разово', '2. noteikumu versija, vienreiz') }, mono(REFS.air.decision), ...(basis ? [{ text: x('Open the basis', 'Открыть основание', 'Atvērt pamatu'), href: basis }] : [])],
        [mono(IDS.operation), { text: '', note: x(`flight booked, ${eur(20600)}`, `рейс забронирован, ${eur(20600)}`, `lidojums rezervēts, ${eur(20600)}`) }],
        part(open ? { text: IDS.receipt, href: open } : { text: IDS.receipt, code: true }),
      ],
    }),
    draft: (): Row => ({
      keys: { agent: 'atlas', site: 'forum', role: 'member', version: '2.1', env: 'test', date: 'today', result: 'done' },
      cells: [
        day('11:42'),
        on(t.laptop, SITES.forum.name, SITES.forum.link),
        mono(REFS.forum.con),
        [{ text: grant, note: x('read, draft', 'чтение, черновики', 'lasīšana, melnraksti') }, mono(REFS.forum.grant)],
        [mono('op_4c8e1a7d'), { text: '', note: x('reply drafted', 'подготовлен черновик ответа', 'sagatavots atbildes melnraksts') }],
        part(mono('rcp_2k9d6f3b') as { text: string }),
      ],
    }),
    signin: (open?: string): Row => ({
      keys: { agent: 'atlas', site: 'forum', role: 'member', version: '2.1', env: 'test', date: 'today', result: 'signed-in' },
      cells: [
        day('11:40'),
        on(t.laptop, SITES.forum.name, SITES.forum.link),
        mono(REFS.forum.con),
        x('The connection: a sign-in needs no grant', 'Подключение: для входа поручение не нужно', 'Savienojums: pierakstīšanās pilnvarojumu neprasa'),
        open ? { text: x('None: a sign-in', 'Нет: только вход', 'Nav: tikai pierakstīšanās'), href: open } : x('None: a sign-in', 'Нет: только вход', 'Nav: tikai pierakstīšanās'),
        part({ text: t.none }),
      ],
    }),
    search: (): Row => ({
      keys: { agent: 'atlas', site: 'hotel', role: 'guest', version: '2.1', env: 'test', date: 'week', result: 'done' },
      cells: [
        day('09:40', 28),
        on(t.laptop, SITES.hotel.name, SITES.hotel.link),
        mono(REFS.hotel.con),
        [{ text: grant, note: x('search', 'поиск', 'meklēšana') }, mono(REFS.hotel.grant)],
        [mono('op_5a2f9c1e'), { text: '', note: x('rooms searched', 'поиск номеров', 'meklēti numuri') }],
        part({ text: noReceipt }),
      ],
    }),
    order: (): Row => ({
      keys: { agent: 'atlas', site: 'shop', role: 'buyer', version: '2.0', env: 'test', date: 'week', result: 'done' },
      cells: [
        day('16:05', 27),
        on(t.server, SITES.shop.name, SITES.shop.link),
        mono(REFS.shop.con),
        [{ text: grant, note: x(`order up to ${eur(5000)}`, `заказ до ${eur(5000)}`, `pasūtījums līdz ${eur(5000)}`) }, mono(REFS.shop.grant)],
        [mono('op_7b3d2e9f'), { text: '', note: x(`order placed, ${eur(1850)}`, `заказ оформлен, ${eur(1850)}`, `pasūtījums veikts, ${eur(1850)}`) }],
        part(mono('rcp_8h4w2n6c') as { text: string }),
      ],
    }),
  };
  const lead = x(
    'What Atlas did, newest first. Each row leads from the actor through the connection and the basis to the operation and its receipt.',
    'Что делал Atlas, сначала новое. Каждая строка ведёт от действующего лица через подключение и основание к операции и её квитанции.',
    'Ko Atlas darīja, jaunākais vispirms. Katra rinda ved no rīkotāja caur savienojumu un pamatu līdz operācijai un tās kvītij.',
  );
  // The chain behind one receipt, link by link.
  const step = (titleOf: string, status: Cell, rowsOf: Rows, by?: string) => ({ title: titleOf, status, rows: rowsOf, by });
  const id = x('Reference', 'Ссылка', 'Atsauce');
  const states: Record<string, () => AppSpec> = {
    timeline: () => ({
      title,
      lead,
      actsAt: 'head',
      blocks: [
        {
          kind: 'table',
          caption: x('5 actions, 27 to 29 Dec 2026', '5 действий, 27–29 декабря 2026', '5 darbības, 2026. gada 27.–29. decembris'),
          head,
          rows: [rows.flight(w.to('open-basis'), w.to('open-receipt')), rows.draft(), rows.signin(w.to('sign-in')), rows.search(), rows.order()],
        },
      ],
      acts: { filter: { text: x('Filter', 'Фильтр', 'Filtrēt'), kind: 'quiet' } },
    }),
    basis: () => ({
      title: x('What stands behind this receipt', 'Что стоит за этой квитанцией', 'Kas stāv aiz šīs kvīts'),
      crumb: IDS.receipt,
      lead: x(
        'From the receipt back to the instance that acted. Every link is yours and local: nothing on this page belongs to another service or another owner.',
        'От квитанции назад к экземпляру, который действовал. Каждое звено ваше и локальное: на этой странице нет ничего от другого сервиса или другого владельца.',
        'No kvīts atpakaļ līdz eksemplāram, kas rīkojās. Katrs posms ir jūsu un lokāls: šajā lapā nav nekā no cita pakalpojuma vai cita īpašnieka.',
      ),
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            step(t.instance, ring(t.active, 'lit'), [[x('Which', 'Какой', 'Kurš'), `${agent.name}, ${t.laptop}`], [x('Key', 'Ключ', 'Atslēga'), mono(KEY)]]),
            step(connection, ring(t.active, 'lit'), [[t.service, [airline.name, mono(airline.domain)]], [x('Name there', 'Имя там', 'Vārds tur'), mono(airline.link)], [id, mono(REFS.air.con)]]),
            step(
              x('Authority', 'Полномочие', 'Pilnvara'),
              ring(x('Your one-time decision', 'Ваше разовое решение', 'Jūsu vienreizējs lēmums'), 'held'),
              [
                [x('Decided by', 'Решил', 'Lēma'), [PEOPLE.owner, day('14:12')]],
                [id, mono(REFS.air.decision)],
                [grant, [mono(REFS.air.grant), x('Not used: it never covers a changed price', 'Не использовано: изменённую цену оно не покрывает', 'Nav izmantots: mainītu cenu tas neaptver')]],
              ],
            ),
            step(
              x('Consent version', 'Версия согласия', 'Piekrišanas versija'),
              ring(x('Revision 2', 'Версия условий 2', '2. noteikumu versija'), 'held'),
              [
                [x('Terms you agreed to', 'Согласованные условия', 'Saskaņotie noteikumi'), x(`${eur(20600)}, with the fee of revision 2`, `${eur(20600)}, со сбором версии 2`, `${eur(20600)}, ar 2. versijas nodevu`)],
                [x('Revision 1', 'Версия условий 1', '1. noteikumu versija'), x(`${eur(19900)}. Void since the fee changed; nothing was charged under it`, `${eur(19900)}. Недействительна после изменения сбора; по ней ничего не списано`, `${eur(19900)}. Nav spēkā kopš nodevas maiņas; pēc tās nekas nav iekasēts`)],
              ],
            ),
            step(operation, ring(x('Done', 'Выполнено', 'Izpildīts'), 'held'), [[id, mono(IDS.operation)], [x('Sent', 'Отправлено', 'Nosūtīts'), day('14:12')]]),
            step(
              x('Observations', 'Наблюдения', 'Novērojumi'),
              ring(x('Facts match', 'Факты совпадают', 'Fakti sakrīt'), 'held'),
              [[x("Linnet Air's own record", 'Запись самой Linnet Air', 'Pašas Linnet Air ieraksts'), [x(`booking ${IDS.booking}, ${eur(20600)}`, `бронь ${IDS.booking}, ${eur(20600)}`, `rezervācija ${IDS.booking}, ${eur(20600)}`), day('14:13')]]],
            ),
            step(receipt, ring(x('Acknowledged', 'Получена', 'Saņemta'), 'held'), [[id, mono(IDS.receipt)], [x('Acknowledged by Atlas', 'Получена агентом Atlas', 'Saņēmis Atlas'), day('14:13')]]),
          ],
        },
        {
          kind: 'facts',
          rows: [
            [
              x('Not on this page', 'Чего нет на этой странице', 'Kā šajā lapā nav'),
              { text: x('Connections of Atlas at other services, and anything Linnet Air holds beyond traveler-63', 'Подключения Atlas к другим сервисам и всё, что Linnet Air хранит помимо traveler-63', 'Atlas savienojumi ar citiem pakalpojumiem un viss, ko Linnet Air glabā ārpus traveler-63'), withheld: true },
            ],
          ],
        },
      ],
      acts: {
        back: { text: x('Back to the receipt', 'Назад к квитанции', 'Atpakaļ pie kvīts'), kind: 'primary' },
        revisions: { text: x('Both revisions of the decision', 'Обе версии решения', 'Abas lēmuma versijas'), kind: 'quiet' },
        timeline: { text: x('All activity', 'Вся история', 'Visa vēsture'), kind: 'plain' },
      },
    }),
    'sign-in-only': () => ({
      title: x('A sign-in with no operation', 'Вход без операции', 'Pierakstīšanās bez operācijas'),
      crumb: SITES.forum.name,
      lead: x(
        'Atlas signed in at Quay Forum at 11:40 EET and did nothing that changes anything. The chain rightly ends at the connection, and no empty receipt is made.',
        'Atlas вошёл на Quay Forum в 11:40 EET и не сделал ничего, что что-либо меняет. Цепочка законно заканчивается на подключении, пустая квитанция не создаётся.',
        'Atlas pierakstījās Quay Forum plkst. 11:40 EET un neizdarīja neko, kas kaut ko maina. Ķēde likumīgi beidzas pie savienojuma, un tukša kvīts netiek veidota.',
      ),
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            step(t.instance, ring(t.active, 'lit'), [[x('Which', 'Какой', 'Kurš'), `${agent.name}, ${t.laptop}`]]),
            step(connection, ring(x('Signed in', 'Вход выполнен', 'Pierakstījies'), 'held'), [[x('Name there', 'Имя там', 'Vārds tur'), mono(SITES.forum.link)], [id, mono(REFS.forum.con)], [when, day('11:40')]]),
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
        'The connection of Atlas with Quay Forum has ended. What it did there stays readable to you, inside your rights and until the retention period ends.',
        'Подключение Atlas к Quay Forum прекращено. То, что он там делал, остаётся для вас читаемым — в пределах ваших прав и до конца срока хранения.',
        'Atlas savienojums ar Quay Forum ir izbeigts. Tur paveiktais paliek jums lasāms — jūsu tiesību robežās un līdz glabāšanas termiņa beigām.',
      ),
      marks: [
        [connection, ring(t.ended, 'over', x('29 Dec 2026', '29 декабря 2026', '2026. gada 29. decembrī'))],
        [x('History', 'История', 'Vēsture'), ring(x('Readable', 'Доступна для чтения', 'Lasāma'), 'held')],
        [x('Kept until', 'Хранится до', 'Glabā līdz'), { text: x('29 Dec 2027', '29 декабря 2027', '2027. gada 29. decembrim'), demo: x('example period', 'условный срок', 'piemēra termiņš') }],
      ],
      blocks: [
        { kind: 'table', caption: x('2 actions at Quay Forum before the end', '2 действия на Quay Forum до прекращения', '2 darbības Quay Forum pirms izbeigšanas'), head, rows: [rows.draft(), rows.signin()] },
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
      lead: x(
        'The filters stay when you open this page again or share its address.',
        'Фильтры сохраняются, когда вы открываете страницу снова или делитесь её адресом.',
        'Filtri saglabājas, kad atverat lapu vēlreiz vai dalāties ar tās adresi.',
      ),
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
            text: x('Clear the filters to see all 5 actions.', 'Сбросьте фильтры, чтобы увидеть все 5 действий.', 'Notīriet filtrus, lai redzētu visas 5 darbības.'),
          },
        ),
        { kind: 'table', caption: title, head, rows: [rows.flight(), rows.draft(), rows.signin(), rows.search(), rows.order()] },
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
  const { x, day, eur, t, named } = kit(locale);
  const crumb = agent.name;
  const left = eur(airline.limit - SPENT);
  const limit = eur(airline.limit);
  const forGood = (id: SiteId) => x(`Access of ${SITES[id].link} ends for good`, `Доступ ${SITES[id].link} прекращается навсегда`, `${SITES[id].link} piekļuve beidzas uz visiem laikiem`);
  const notRecalled = x('Not canceled: only Hotel Linden can cancel what it already holds', 'Не отменяется: отменить то, что уже у Hotel Linden, может только он сам', 'Netiek atcelts: to, kas jau ir Hotel Linden, var atcelt tikai tas pats');
  const sentLabel = x('Already sent', 'Уже отправлено', 'Jau nosūtīts');
  // What revoking the agent touches: the services, what is finished and stays, what was sent and cannot be recalled.
  const touched = (): Block[] => [
    {
      kind: 'table',
      caption: x('3 services lose Atlas', '3 сервиса теряют Atlas', '3 pakalpojumi zaudē Atlas'),
      head: [t.service, x('Name there', 'Имя там', 'Vārds tur'), x('What ends', 'Что прекращается', 'Kas beidzas'), x('How it learns', 'Как он узнаёт', 'Kā tas uzzina')],
      rows: SITE_IDS.map((id): Row => ({
        cells: [
          { text: SITES[id].name, note: SITES[id].domain },
          mono(SITES[id].link),
          x('Sign-in and every granted right', 'Вход и все выданные права', 'Pierakstīšanās un visas piešķirtās tiesības'),
          x('A notice from PactLatch, then its own confirmation', 'Уведомление от PactLatch, затем его собственное подтверждение', 'PactLatch paziņojums, pēc tam tā paša apstiprinājums'),
        ],
      })),
    },
    { kind: 'head', text: x('Already done or sent', 'Уже выполнено или отправлено', 'Jau izpildīts vai nosūtīts') },
    {
      kind: 'table',
      caption: x('2 finished operations and 1 sent command', '2 завершённые операции и 1 отправленная команда', '2 pabeigtas operācijas un 1 nosūtīta komanda'),
      head: [x('Operation', 'Операция', 'Operācija'), t.service, x('When', 'Когда', 'Kad'), x('What revoking does to it', 'Что с ней делает отзыв', 'Ko ar to dara atsaukšana')],
      rows: [
        { cells: [x('Reply drafted', 'Черновик ответа', 'Atbildes melnraksts'), SITES.forum.name, day('11:42'), ring(x('Nothing: the result stays', 'Ничего: результат остаётся', 'Neko: rezultāts paliek'), 'held')] },
        { cells: [x(`Order placed, ${eur(1850)}`, `Заказ оформлен, ${eur(1850)}`, `Pasūtījums veikts, ${eur(1850)}`), SITES.shop.name, day('16:05', 27), ring(x('Nothing: the result stays', 'Ничего: результат остаётся', 'Neko: rezultāts paliek'), 'held')] },
        { cells: [x('Room hold, sent', 'Бронь номера, отправлена', 'Numura rezervācija, nosūtīta'), SITES.hotel.name, day('11:58'), ring(x('Not canceled: the hotel decides', 'Не отменяется: решает отель', 'Netiek atcelta: lemj viesnīca'), 'open')] },
      ],
    },
    {
      kind: 'facts',
      rows: [
        [x('Also ends', 'Также прекращается', 'Beidzas arī'), x('The keys of Laptop and Server', 'Ключи экземпляров «Ноутбук» и «Сервер»', 'Eksemplāru «Klēpjdators» un «Serveris» atslēgas')],
        [x('Stays', 'Остаётся', 'Paliek'), x('History, receipts, and your own accounts at the three services', 'История, квитанции и ваши собственные аккаунты в трёх сервисах', 'Vēsture, kvītis un jūsu paša konti trijos pakalpojumos')],
      ],
    },
  ];
  // The flights grant, behind the question that ends it.
  const flights = (): Block => ({
    kind: 'facts',
    rows: [
      [x('Grant', 'Поручение', 'Pilnvarojums'), x(`Flights at ${airline.name}, up to ${limit} in total`, `Рейсы в ${airline.name}, до ${limit} всего`, `Lidojumi pie ${airline.name}, līdz ${limit} kopā`)],
      [t.agent, [agent.name, { text: '', note: x(`as ${airline.link}`, `как ${airline.link}`, `kā ${airline.link}`) }]],
      [x('Budget left', 'Остаток бюджета', 'Budžeta atlikums'), x(`${left} of ${limit}`, `${left} из ${limit}`, `${left} no ${limit}`)],
      [x('Waiting, not sent', 'Ждёт, не отправлено', 'Gaida, nav nosūtīts'), x('1 booking', '1 бронь', '1 rezervācija')],
      [sentLabel, x('1 command', '1 команда', '1 komanda')],
    ],
  });
  const scope = (top?: Block[], stale = false): AppSpec => ({
    title: x('What do you want to stop?', 'Что вы хотите остановить?', 'Ko vēlaties apturēt?'),
    crumb,
    lead: x(
      'Choose how far it reaches. The next step lists every service it touches and what was already sent; nothing is revoked on this page.',
      'Выберите, как далеко это действует. Следующий шаг покажет все затронутые сервисы и то, что уже отправлено; на этой странице ничего не отзывается.',
      'Izvēlieties, cik tālu tas sniedzas. Nākamais solis parādīs visus skartos pakalpojumus un jau nosūtīto; šajā lapā nekas netiek atsaukts.',
    ),
    top,
    blocks: [
      {
        kind: 'form',
        action: w.to('continue'),
        submit: x('Show what it touches', 'Показать, что будет затронуто', 'Parādīt, ko tas skar'),
        cancel: stale ? undefined : w.link('cancel', x('Stop nothing', 'Ничего не останавливать', 'Neko neapturēt'), 'quiet'),
        note: x(
          'Disconnecting at one site reaches that site only. Revoking the agent reaches every site it is connected to.',
          'Отключение на одном сайте действует только на этом сайте. Отзыв агента действует на всех сайтах, к которым он подключён.',
          'Atvienošana vienā vietnē attiecas tikai uz šo vietni. Aģenta atsaukšana attiecas uz visām vietnēm, ar kurām tas ir savienots.',
        ),
        fields: [
          {
            name: 'scope',
            label: x('Scope', 'Что отозвать', 'Tvērums'),
            required: true,
            choices: [
              ['session', x('One session', 'Один сеанс', 'Viena sesija'), x('The session of Laptop at Quay Forum ends. Atlas can sign in again.', 'Сеанс «Ноутбука» на Quay Forum завершается. Atlas может войти снова.', 'Eksemplāra «Klēpjdators» sesija Quay Forum beidzas. Atlas var pierakstīties vēlreiz.')],
              ['grant', x('One grant', 'Одно поручение', 'Viens pilnvarojums'), x(`Flights at ${airline.name}, up to ${limit}. The connection stays; each booking then needs your decision.`, `Рейсы в ${airline.name}, до ${limit}. Подключение остаётся; каждая бронь после этого требует вашего решения.`, `Lidojumi pie ${airline.name}, līdz ${limit}. Savienojums paliek; katrai rezervācijai pēc tam vajadzīgs jūsu lēmums.`)],
              ['connection', x('One connection', 'Одно подключение', 'Viens savienojums'), x(`Atlas at Quay Forum, ${named('forum')}. The two other connections and your own account there stay.`, `Atlas на Quay Forum, ${named('forum')}. Два других подключения и ваш собственный аккаунт там остаются.`, `Atlas Quay Forum, ${named('forum')}. Abi pārējie savienojumi un jūsu paša konts tur paliek.`)],
              ['instance', x('One instance', 'Один экземпляр', 'Viens eksemplārs'), x('Laptop. Its key is revoked at every service; Server stays paused.', '«Ноутбук». Его ключ отзывается во всех сервисах; «Сервер» остаётся приостановленным.', '«Klēpjdators». Tā atslēga tiek atsaukta visos pakalpojumos; «Serveris» paliek apturēts.')],
              ['agent', x('The agent Atlas', 'Агент Atlas', 'Aģents Atlas'), x('Both instances and all 3 connections, for good.', 'Оба экземпляра и все 3 подключения, навсегда.', 'Abi eksemplāri un visi 3 savienojumi, uz visiem laikiem.')],
              ['all', x('Every agent of mine', 'Все мои агенты', 'Visi mani aģenti'), x('Every agent you own. Today that is Atlas alone.', 'Все агенты, которыми вы владеете. Сейчас это только Atlas.', 'Visi jums piederošie aģenti. Pašlaik tas ir tikai Atlas.')],
            ],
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
        'Three services lose Atlas for good. Two finished operations keep their results, and one command already sent cannot be taken back.',
        'Три сервиса теряют Atlas навсегда. Две завершённые операции сохраняют результат, а одну уже отправленную команду вернуть нельзя.',
        'Trīs pakalpojumi zaudē Atlas uz visiem laikiem. Divas pabeigtas operācijas saglabā rezultātu, un vienu jau nosūtītu komandu atsaukt nevar.',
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
          [x('Laptop, Server', '«Ноутбук», «Сервер»', '«Klēpjdators», «Serveris»'), x('Keys revoked', 'Ключи отозваны', 'Atslēgas atsauktas')],
          [x('Room hold already sent', 'Уже отправленная бронь номера', 'Jau nosūtītā numura rezervācija'), notRecalled],
          [t.history, t.kept],
        ],
      },
      acts: {
        revoke: {
          text: x('Revoke Atlas', 'Отозвать Atlas', 'Atsaukt Atlas'),
          kind: 'ink',
          says: x(
            'PactLatch refuses Atlas at once. Each of the three services then confirms on its own, and you see each confirmation separately.',
            'PactLatch сразу начинает отказывать Atlas. Затем каждый из трёх сервисов подтверждает сам, и каждое подтверждение вы видите отдельно.',
            'PactLatch uzreiz sāk atteikt aģentam Atlas. Pēc tam katrs no trim pakalpojumiem apstiprina pats, un katru apstiprinājumu redzat atsevišķi.',
          ),
        },
        cancel: { text: t.keepAtlas, says: t.unchanged, focus: true },
      },
    }),
    confirmed: () => ({
      title: x('New issuing is stopped', 'Новая выдача остановлена', 'Jauna izdošana ir apturēta'),
      crumb,
      lead: x(
        'Since 12:00 EET (10:00 UTC) PactLatch gives Atlas nothing new. What each of the three services did with the notice is a separate fact, and none has confirmed yet.',
        'С 12:00 EET (10:00 UTC) PactLatch не выдаёт Atlas ничего нового. Что каждый из трёх сервисов сделал с уведомлением — отдельный факт, и пока ни один не подтвердил.',
        'Kopš 12:00 EET (10:00 UTC) PactLatch aģentam Atlas neko jaunu neizdod. Ko katrs no trim pakalpojumiem izdarīja ar paziņojumu, ir atsevišķs fakts, un pagaidām neviens nav apstiprinājis.',
      ),
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('New issuing stopped', 'Новая выдача остановлена', 'Jauna izdošana apturēta'),
              status: ring(x('Done', 'Выполнено', 'Izpildīts'), 'held', day('12:00')),
              by: x(`Source: PactLatch, revision ${REV}`, `Источник: PactLatch, ревизия ${REV}`, `Avots: PactLatch, ${REV}. revīzija`),
            },
            {
              title: x('The service confirmed', 'Сервис подтвердил', 'Pakalpojums apstiprināja'),
              status: ring(x('0 of 3 so far', 'Пока 0 из 3', 'Pagaidām 0 no 3'), 'open'),
              by: x('Source: a check at each service, shown per service', 'Источник: проверка в каждом сервисе, показана по каждому отдельно', 'Avots: pārbaude katrā pakalpojumā, rādīta par katru atsevišķi'),
            },
            {
              title: x('The service is not reachable yet', 'Сервис пока недоступен', 'Pakalpojums vēl nav sasniedzams'),
              status: ring(x('Not known yet', 'Пока неизвестно', 'Vēl nav zināms'), 'open'),
              by: x('Shown as soon as a delivery fails', 'Появится, как только доставка не удастся', 'Parādīsies, tiklīdz piegāde neizdosies'),
            },
          ],
        },
        { kind: 'facts', rows: [[sentLabel, [t.hold, { text: x('Open it', 'Открыть', 'Atvērt'), href: w.to('sent') }]]] },
      ],
      acts: { open: { text: x('See each service', 'Смотреть по сервисам', 'Skatīt pa pakalpojumiem'), kind: 'primary' } },
      events: { queued: x('The notices are queued for the three services', 'Уведомления поставлены в очередь для трёх сервисов', 'Paziņojumi ir ielikti rindā trim pakalpojumiem') },
    }),
    'sent-in-flight': () => ({
      title: x('One command was already sent', 'Одна команда уже отправлена', 'Viena komanda jau ir nosūtīta'),
      crumb,
      lead: x(
        'A request to hold a room went to Hotel Linden at 11:58 EET, two minutes before the revocation. New actions of Atlas are refused; whether the hotel made the hold is being established, and nothing here can cancel it.',
        'Запрос на бронь номера ушёл в Hotel Linden в 11:58 EET, за две минуты до отзыва. Новые действия Atlas отклоняются; создал ли отель бронь, выясняется, и отсюда её отменить нельзя.',
        'Pieprasījums rezervēt numuru tika nosūtīts Hotel Linden plkst. 11:58 EET, divas minūtes pirms atsaukšanas. Jaunas Atlas darbības tiek noraidītas; vai viesnīca izveidoja rezervāciju, tiek noskaidrots, un no šejienes to atcelt nevar.',
      ),
      marks: [
        [t.newActions, ring(t.refused, 'over', day('12:00'))],
        [x('The command already sent', 'Уже отправленная команда', 'Jau nosūtītā komanda'), ring(t.unknown, 'open')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Command', 'Команда', 'Komanda'), [t.hold, mono(OPS_IDS.hotel)]],
            [x('Sent', 'Отправлена', 'Nosūtīta'), day('11:58')],
            [x('Revoked', 'Отозвано', 'Atsaukts'), day('12:00')],
            [x('Canceling it', 'Её отмена', 'Tās atcelšana'), x('Not promised. Only Hotel Linden can cancel a hold it made.', 'Не обещана. Отменить созданную бронь может только Hotel Linden.', 'Netiek solīta. Izveidotu rezervāciju var atcelt tikai Hotel Linden.')],
            [x('If the hold exists', 'Если бронь существует', 'Ja rezervācija pastāv'), x('Its result and its proof are kept. You cancel at the hotel, or open a dispute.', 'Её результат и доказательство сохраняются. Отменить можно в отеле или открыть спор.', 'Tās rezultāts un pierādījums tiek saglabāti. Atcelt var viesnīcā vai atvērt strīdu.')],
            [x('Sent again', 'Повторная отправка', 'Atkārtota sūtīšana'), x('Never: the command is not repeated', 'Никогда: команда не повторяется', 'Nekad: komanda netiek atkārtota')],
          ],
        },
      ],
      acts: {
        reconcile: { text: x("Re-read the hotel's record", 'Перечитать запись отеля', 'Nolasīt viesnīcas ierakstu vēlreiz'), kind: 'primary' },
        back: { text: t.toSummary, kind: 'quiet' },
      },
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
            { cells: [SITES.hotel.name, x('Search, reserve', 'Поиск, бронирование', 'Meklēšana, rezervēšana'), eur(30000)] },
            { cells: [SITES.shop.name, x('Browse, order', 'Просмотр, заказы', 'Pārlūkošana, pasūtīšana'), x(`${eur(5000)} an order`, `${eur(5000)} за заказ`, `${eur(5000)} par pasūtījumu`)] },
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
          [x('4 grants', '4 поручения', '4 pilnvarojumi'), x('End now, at each service', 'Прекращаются сейчас, в каждом сервисе', 'Beidzas tagad, katrā pakalpojumā')],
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
            'All four end now. Each service is told and confirms on its own.',
            'Все четыре прекращаются сейчас. Каждый сервис получает уведомление и подтверждает сам.',
            'Visi četri beidzas tagad. Katrs pakalpojums saņem paziņojumu un apstiprina pats.',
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
            [x('Agents you own', 'Ваши агенты', 'Jūsu aģenti'), x('1: Atlas, with Laptop and Server', '1: Atlas, с экземплярами «Ноутбук» и «Сервер»', '1: Atlas ar eksemplāriem «Klēpjdators» un «Serveris»')],
            [t.connections, x(`3: ${SITES.forum.name}, ${SITES.hotel.name}, ${SITES.shop.name}`, `3: ${SITES.forum.name}, ${SITES.hotel.name}, ${SITES.shop.name}`, `3: ${SITES.forum.name}, ${SITES.hotel.name}, ${SITES.shop.name}`)],
            [x('Grants', 'Поручения', 'Pilnvarojumi'), x(`4, with the flights at ${airline.name}`, `4, включая рейсы в ${airline.name}`, `4, ieskaitot lidojumus pie ${airline.name}`)],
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
          [agent.name, x('Revoked for good, with both instances', 'Отозван навсегда, вместе с обоими экземплярами', 'Atsaukts uz visiem laikiem, kopā ar abiem eksemplāriem')],
          [x('3 connections, 4 grants', '3 подключения, 4 поручения', '3 savienojumi, 4 pilnvarojumi'), x('End now; each service confirms on its own', 'Прекращаются сейчас; каждый сервис подтверждает сам', 'Beidzas tagad; katrs pakalpojums apstiprina pats')],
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
      lead: x(
        'The new revision is being written. From the moment it is recorded, PactLatch refuses every new action under what you revoked.',
        'Записывается новая ревизия. С момента записи PactLatch отклоняет любое новое действие по тому, что вы отозвали.',
        'Tiek ierakstīta jauna revīzija. No ieraksta brīža PactLatch noraida jebkuru jaunu darbību saskaņā ar jūsu atsaukto.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Recorded', 'Записано', 'Ierakstīts'), ring(x('Not yet', 'Ещё нет', 'Vēl nav'), 'open')],
            [x('If you close this page', 'Если закрыть страницу', 'Ja aizverat šo lapu'), x('The revocation goes on. Its result stays under Connections.', 'Отзыв продолжается. Его результат останется в разделе «Подключения».', 'Atsaukšana turpinās. Tās rezultāts paliks sadaļā «Savienojumi».')],
          ],
        },
        { kind: 'busy', text: x('Writing the revision.', 'Записываем ревизию.', 'Ieraksta revīziju.'), rows: 1 },
      ],
      events: {
        done: x('Recorded: the flights grant is revoked', 'Записано: поручение на рейсы отозвано', 'Ierakstīts: lidojumu pilnvarojums ir atsaukts'),
        unknown: x('Recorded; one sent command has no outcome yet', 'Записано; у одной отправленной команды пока нет исхода', 'Ierakstīts; vienai nosūtītai komandai vēl nav iznākuma'),
        'reaches-sites': x('Recorded; the notices go to the services', 'Записано; уведомления уходят в сервисы', 'Ierakstīts; paziņojumi tiek sūtīti pakalpojumiem'),
      },
    }),
    result: () => ({
      title: x('The flights grant is revoked', 'Поручение на рейсы отозвано', 'Lidojumu pilnvarojums ir atsaukts'),
      crumb,
      lead: x(
        `Atlas can no longer book at ${airline.name} without your decision. One booking was stopped before it was sent; one command had already left.`,
        `Atlas больше не может бронировать в ${airline.name} без вашего решения. Одна бронь остановлена до отправки; одна команда уже ушла.`,
        `Atlas vairs nevar rezervēt pie ${airline.name} bez jūsu lēmuma. Viena rezervācija apturēta pirms nosūtīšanas; viena komanda jau bija nosūtīta.`,
      ),
      marks: [
        [x('Grant', 'Поручение', 'Pilnvarojums'), ring(x('Revoked', 'Отозвано', 'Atsaukts'), 'over', day('14:13'))],
        [x('Budget left', 'Остаток бюджета', 'Budžeta atlikums'), { text: left, note: x('no longer available', 'больше недоступны', 'vairs nav pieejami') }],
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('2 operations under this grant', '2 операции по этому поручению', '2 operācijas ar šo pilnvarojumu'),
          head: [x('Operation', 'Операция', 'Operācija'), x('Where it was', 'Где она была', 'Kur tā bija'), x('What happened', 'Что произошло', 'Kas notika')],
          rows: [
            { cells: [{ text: x('Flight booking, waiting', 'Бронь рейса, ждала', 'Lidojuma rezervācija, gaidīja'), href: w.to('open-stopped') }, x('Not sent yet', 'Ещё не отправлена', 'Vēl nebija nosūtīta'), ring(x('Stopped: nothing sent or spent', 'Остановлена: ничего не отправлено и не потрачено', 'Apturēta: nekas nav nosūtīts vai iztērēts'), 'over')] },
            { cells: [{ text: x('Flight booking, sent', 'Бронь рейса, отправлена', 'Lidojuma rezervācija, nosūtīta'), href: w.to('open-sent') }, x(`Sent ${day('14:12')}`, `Отправлена ${day('14:12')}`, `Nosūtīta ${day('14:12')}`), ring(x('Not canceled by the revocation', 'Отзывом не отменяется', 'Atsaukšana to neatceļ'), 'open')] },
          ],
        },
        { kind: 'facts', rows: [[t.history, t.kept], [x('Connection', 'Подключение', 'Savienojums'), x(`Stays: Atlas can still sign in at ${airline.name}`, `Остаётся: Atlas по-прежнему может входить в ${airline.name}`, `Paliek: Atlas joprojām var pierakstīties pie ${airline.name}`)]] },
      ],
      acts: { grant: { text: x('Open the grant', 'Открыть поручение', 'Atvērt pilnvarojumu'), kind: 'quiet' } },
    }),
    'result-unknown': () => ({
      title: x('Revoked; one outcome is not known', 'Отозвано; один исход неизвестен', 'Atsaukts; viens iznākums nav zināms'),
      crumb,
      lead: x(
        `The revocation is recorded and Atlas books nothing more under the grant. A command sent to ${airline.name} one minute earlier has no confirmed outcome yet: it may have booked the flight.`,
        `Отзыв записан, по этому поручению Atlas больше ничего не бронирует. У команды, отправленной в ${airline.name} минутой раньше, пока нет подтверждённого исхода: рейс мог быть забронирован.`,
        `Atsaukšana ir ierakstīta, un Atlas ar šo pilnvarojumu vairs neko nerezervē. Komandai, kas minūti iepriekš nosūtīta ${airline.name}, vēl nav apstiprināta iznākuma: lidojums varēja tikt rezervēts.`,
      ),
      marks: [
        [x('Grant', 'Поручение', 'Pilnvarojums'), ring(x('Revoked', 'Отозвано', 'Atsaukts'), 'over', day('14:13'))],
        [x('The command already sent', 'Уже отправленная команда', 'Jau nosūtītā komanda'), ring(t.unknown, 'open')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Command', 'Команда', 'Komanda'), [x('Book the flight', 'Забронировать рейс', 'Rezervēt lidojumu'), mono(IDS.operation)]],
            [x('Sent', 'Отправлена', 'Nosūtīta'), day('14:12')],
            [x('Answer of the service', 'Ответ сервиса', 'Pakalpojuma atbilde'), ring(x('None yet', 'Пока нет', 'Vēl nav'), 'open')],
            [x('Charged', 'Списано', 'Iekasēts'), x('Not known until the service is read', 'Неизвестно, пока не прочитан сервис', 'Nav zināms, kamēr pakalpojums nav nolasīts')],
            [x('Sent again', 'Повторная отправка', 'Atkārtota sūtīšana'), x('Never: reading the outcome repeats nothing', 'Никогда: чтение исхода ничего не повторяет', 'Nekad: iznākuma nolasīšana neko neatkārto')],
            [x('Budget left', 'Остаток бюджета', 'Budžeta atlikums'), { text: left, note: x('no longer available', 'больше недоступны', 'vairs nav pieejami') }],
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
  const { x, t } = kit(locale);
  const crumb = x('Revocation of Atlas', 'Отзыв Atlas', 'Atlas atsaukšana');
  const said = (n: number) => x(`Confirmed at ${n} of 3 sites`, `Подтверждено на ${n} из 3 сайтов`, `Apstiprināts ${n} no 3 vietnēm`);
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
    stored: ring(x('Notice stored', 'Уведомление сохранено', 'Paziņojums saglabāts'), 'open', x('12:00 EET, not applied', '12:00 EET, не применено', '12:00 EET, nav piemērots')),
    queued: ring(x('Queued', 'В очереди', 'Rindā'), 'open', x('not delivered yet', 'ещё не доставлено', 'vēl nav piegādāts')),
    offline: ring(x('Not reachable', 'Недоступен', 'Nav sasniedzams'), 'open', x('notice not delivered', 'уведомление не доставлено', 'paziņojums nav piegādāts')),
    overdue: (note: string) => ring(x('Overdue', 'Просрочено', 'Kavēts'), 'alert', note),
    unsupported: ring(x('Stored, cannot be checked', 'Сохранено, проверка невозможна', 'Saglabāts, pārbaudīt nevar'), 'open'),
    conflict: ring(x('Conflict: not a confirmation', 'Конфликт: это не подтверждение', 'Konflikts: tas nav apstiprinājums'), 'alert'),
  };
  const site = (id: SiteId, status: Cell, r: Ring, more: { rows?: Rows; link?: Link } = {}): Target => ({ site: id, name: SITES[id].name, status, ring: r, ...more });
  const forum = (more: { rows?: Rows } = {}) => site('forum', s.verified('12:01'), 'on', more);
  const openShop = () => w.link('open-shop', x('Open Paper Lantern', 'Открыть Paper Lantern', 'Atvērt Paper Lantern'));
  // The three results that are never one: what PactLatch stopped, what the services confirmed, what is not reachable.
  const marks = (n: number, away: Cell, tone: Tone = 'open'): [string, Cell][] => [
    [x('New issuing', 'Новая выдача', 'Jauna izdošana'), ring(x('Stopped', 'Остановлена', 'Apturēta'), 'held', '12:00 EET')],
    [x('The service confirmed', 'Сервис подтвердил', 'Pakalpojums apstiprināja'), ring(x(`${n} of 3`, `${n} из 3`, `${n} no 3`), n === 3 ? 'held' : tone)],
    [x('Not reachable yet', 'Пока недоступен', 'Vēl nav sasniedzams'), away],
  ];
  const shopAway = ring(SITES.shop.name, 'open');
  const notKnown = ring(x('Not known yet', 'Пока неизвестно', 'Vēl nav zināms'), 'open');
  // What had left before 12:00 EET. This is the part that may fail to load on its own.
  const sent = (href?: string): Block =>
    part<Block>({
      kind: 'facts',
      rows: [
        [
          x('Sent before 12:00 EET', 'Отправлено до 12:00 EET', 'Nosūtīts pirms 12:00 EET'),
          [t.hold, ring(t.unknown, 'open'), ...(href ? [{ text: x('Open it', 'Открыть', 'Atvērt'), href }] : [])],
        ],
        [x('Finished before 12:00 EET', 'Завершено до 12:00 EET', 'Pabeigts pirms 12:00 EET'), x('2 operations. Their results and receipts stay.', '2 операции. Их результаты и квитанции остаются.', '2 operācijas. To rezultāti un kvītis paliek.')],
      ],
    });
  const hotelStored: Rows = [
    [f.rev, x(`${REV} asked; applied: no report`, `Целевая ${REV}; применённая: сообщения нет`, `Mērķa ${REV}; piemērotā: ziņojuma nav`)],
    [f.points, x('0 of 3 reported: sign-in, search, reserve', '0 из 3 сообщили: вход, поиск, бронирование', '0 no 3 ziņoja: pierakstīšanās, meklēšana, rezervēšana')],
    [f.method, x('Acknowledgment of the notice (ACK). It proves storage and nothing more.', 'Сообщение о получении уведомления (ACK). Оно доказывает хранение и больше ничего.', 'Paziņojuma saņemšanas apliecinājums (ACK). Tas pierāda glabāšanu un neko vairāk.')],
    [f.time, x('Stored 12:00 EET, 1 delivery', 'Сохранено в 12:00 EET, 1 доставка', 'Saglabāts 12:00 EET, 1 piegāde')],
    [f.next, x('The hotel reports the revision in force; then PactLatch checks it', 'Отель сообщает действующую ревизию; затем PactLatch её проверяет', 'Viesnīca ziņo spēkā esošo revīziju; pēc tam PactLatch to pārbauda')],
  ];
  const sim = (text: string): Block => ({ kind: 'text', sim: true, text });
  const branch = sim(
    x(
      'A separate branch of the demonstration. In the main story Hotel Linden is checked and verified at 12:06 EET.',
      'Отдельная ветка демонстрации. В основном сценарии Hotel Linden проверен и подтверждён в 12:06 EET.',
      'Atsevišķs demonstrācijas zars. Pamatstāstā Hotel Linden ir pārbaudīts un apstiprināts 12:06 EET.',
    ),
  );
  const log = (items: [string, string, string][]): Block => ({ kind: 'history', items: items.map(([time, who, what]) => ({ time: `${time} EET`, who, what })) });
  const recorded = x(`Recorded revision ${REV} and stopped issuing to Atlas.`, `Записал ревизию ${REV} и прекратил выдачу для Atlas.`, `Ierakstīja ${REV}. revīziju un pārtrauca izdošanu aģentam Atlas.`);
  const acked = x('Acknowledged the notice (ACK).', 'Сообщил о получении уведомления (ACK).', 'Apliecināja paziņojuma saņemšanu (ACK).');
  const refusedCheck = x('Refused the rights check because of the revocation.', 'Отказал при проверке права из-за отзыва.', 'Atteica tiesību pārbaudē atsaukuma dēļ.');
  const checkHotel = x('Check at Hotel Linden', 'Проверить в Hotel Linden', 'Pārbaudīt Hotel Linden');
  const states: Record<string, () => AppSpec> = {
    'summary-1-of-3': () => ({
      title: said(1),
      crumb,
      lead: x(
        'You revoked Atlas at 12:00 EET (10:00 UTC), and PactLatch has refused it since. So far only Quay Forum has proven that access ended there.',
        'Вы отозвали Atlas в 12:00 EET (10:00 UTC), и с этого момента PactLatch ему отказывает. Пока только Quay Forum доказал, что доступ у него прекращён.',
        'Jūs atsaucāt Atlas plkst. 12:00 EET (10:00 UTC), un kopš tā brīža PactLatch tam atsaka. Pagaidām tikai Quay Forum ir pierādījis, ka piekļuve tur ir beigusies.',
      ),
      marks: marks(1, shopAway),
      blocks: [
        seal(label, said(1), [
          forum(),
          site('hotel', s.stored, 'asked', { link: w.link('expand', x('Open Hotel Linden', 'Открыть Hotel Linden', 'Atvērt Hotel Linden')) }),
          site('shop', s.offline, 'off', { link: openShop() }),
        ]),
        sent(w.to('sent')),
      ],
      events: {
        'hotel-applied': x('Hotel Linden reports that it applied the policy', 'Hotel Linden сообщает, что применил политику', 'Hotel Linden ziņo, ka piemēroja politiku'),
        overdue: x('30 seconds passed without a confirmation from two sites', 'Прошло 30 секунд без подтверждения от двух сайтов', 'Pagāja 30 sekundes bez apstiprinājuma no divām vietnēm'),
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
          site('hotel', s.applied, 'asked', {
            rows: [
              [f.rev, x(`${REV} asked, ${REV} applied by its report`, `Целевая ${REV}, применена ${REV} по его сообщению`, `Mērķa ${REV}, piemērota ${REV} pēc tās ziņojuma`)],
              [f.points, x('3 of 3 reported: sign-in, search, reserve', '3 из 3 сообщили: вход, поиск, бронирование', '3 no 3 ziņoja: pierakstīšanās, meklēšana, rezervēšana')],
              [f.method, x("The site's own statement. It is not an independent check.", 'Заявление самого сайта. Это не независимая проверка.', 'Pašas vietnes paziņojums. Tā nav neatkarīga pārbaude.')],
              [f.time, x('Stored 12:00 EET, applied 12:04 EET', 'Сохранено в 12:00 EET, применено в 12:04 EET', 'Saglabāts 12:00 EET, piemērots 12:04 EET')],
              [f.next, x('A rights check by PactLatch, without a write', 'Проверка права со стороны PactLatch, без записи', 'PactLatch tiesību pārbaude bez rakstīšanas')],
            ],
          }),
          site('shop', s.offline, 'off'),
        ]),
      ],
      acts: { check: { text: checkHotel, kind: 'primary' } },
      events: { verified: x('The check at Hotel Linden found the refusal', 'Проверка в Hotel Linden зафиксировала отказ', 'Pārbaude Hotel Linden konstatēja atteikumu') },
    }),
    'summary-2-of-3': () => ({
      title: said(2),
      crumb,
      lead: x(
        'A separate check at 12:06 EET found that Hotel Linden refuses Atlas because of the revocation. Paper Lantern has not answered yet and stays in the list.',
        'Отдельная проверка в 12:06 EET показала, что Hotel Linden отказывает Atlas из-за отзыва. Paper Lantern пока не ответил и остаётся в списке.',
        'Atsevišķa pārbaude plkst. 12:06 EET parādīja, ka Hotel Linden atsaka aģentam Atlas atsaukuma dēļ. Paper Lantern vēl nav atbildējis un paliek sarakstā.',
      ),
      marks: marks(2, shopAway),
      blocks: [
        seal(label, said(2), [forum(), site('hotel', s.verified('12:06'), 'on'), site('shop', s.offline, 'off', { link: openShop() })]),
        log([
          ['12:00', 'PactLatch', recorded],
          ['12:00', SITES.hotel.name, acked],
          ['12:01', SITES.forum.name, refusedCheck],
          ['12:04', SITES.hotel.name, x(`Reported revision ${REV} for its 3 decision points.`, `Сообщил ревизию ${REV} для своих 3 точек решения.`, `Ziņoja ${REV}. revīziju savos 3 lēmuma punktos.`)],
          ['12:06', SITES.hotel.name, refusedCheck],
        ]),
      ],
      events: {
        'shop-back': x('Paper Lantern is back and was checked', 'Paper Lantern снова в сети и проверен', 'Paper Lantern atkal ir tiešsaistē un ir pārbaudīts'),
        'late-event': x('A late event of an older revision arrived', 'Пришло опоздавшее событие старой ревизии', 'Pienāca novēlots vecākas revīzijas notikums'),
      },
    }),
    'summary-3-of-3': () => ({
      title: said(3),
      crumb,
      lead: x(
        'Each of the three sites has proven the end of access by a check of its own, each under its own revision. The history of this revocation stays.',
        'Каждый из трёх сайтов доказал прекращение доступа собственной проверкой, каждый — по своей ревизии. История этого отзыва сохраняется.',
        'Katra no trim vietnēm ir pierādījusi piekļuves izbeigšanu ar savu pārbaudi, katra — pēc savas revīzijas. Šīs atsaukšanas vēsture saglabājas.',
      ),
      marks: marks(3, ring(t.none, 'held')),
      blocks: [
        seal(label, said(3), [
          forum({ rows: [[f.rev, x(`${REV}, applied at once`, `${REV}, применена сразу`, `${REV}, piemērota uzreiz`)], [f.time, x('Checked 12:01 EET', 'Проверено в 12:01 EET', 'Pārbaudīts 12:01 EET')]] }),
          site('hotel', s.verified('12:06'), 'on', { rows: [[f.rev, x(`${REV}, applied 12:04 EET`, `${REV}, применена в 12:04 EET`, `${REV}, piemērota 12:04 EET`)], [f.time, x('Checked 12:06 EET', 'Проверено в 12:06 EET', 'Pārbaudīts 12:06 EET')]] }),
          site('shop', s.verified('16:42'), 'on', {
            rows: [
              [f.rev, x(`${REV}: when it came back it took the highest revision before it admitted anyone`, `${REV}: вернувшись, он принял старшую ревизию, прежде чем кого-либо допустить`, `${REV}: atgriezies tas pieņēma augstāko revīziju, pirms kādu pielaida`)],
              [f.time, x('Checked 16:42 EET', 'Проверено в 16:42 EET', 'Pārbaudīts 16:42 EET')],
            ],
          }),
        ]),
        log([
          ['12:00', 'PactLatch', recorded],
          ['12:01', SITES.forum.name, refusedCheck],
          ['12:06', SITES.hotel.name, refusedCheck],
          ['16:42', SITES.shop.name, refusedCheck],
        ]),
      ],
      acts: {
        history: { text: x('History of an ended connection', 'История прекращённого подключения', 'Izbeigta savienojuma vēsture'), kind: 'quiet' },
        agent: { text: x('Open Atlas', 'Открыть Atlas', 'Atvērt Atlas'), kind: 'plain' },
      },
    }),
    'target-detail': () => ({
      title: x('Hotel Linden: notice stored', 'Hotel Linden: уведомление сохранено', 'Hotel Linden: paziņojums saglabāts'),
      crumb,
      lead: x(
        'Hotel Linden acknowledged the notice at 12:00 EET and has reported nothing since. That is storage, not the end of access.',
        'Hotel Linden сообщил о получении уведомления в 12:00 EET и с тех пор ничего не сообщал. Это хранение, а не прекращение доступа.',
        'Hotel Linden apliecināja paziņojuma saņemšanu plkst. 12:00 EET un kopš tā laika neko nav ziņojis. Tā ir glabāšana, nevis piekļuves izbeigšana.',
      ),
      blocks: [
        seal(label, said(1), [forum(), site('hotel', s.stored, 'asked', { rows: hotelStored }), site('shop', s.offline, 'off')]),
        log([
          ['12:00', 'PactLatch', x(`Sent the notice of revision ${REV}.`, `Отправил уведомление о ревизии ${REV}.`, `Nosūtīja paziņojumu par ${REV}. revīziju.`)],
          ['12:00', SITES.hotel.name, acked],
        ]),
        {
          kind: 'text',
          text: x(
            'Sending the notice again and checking at the site are two different things. Sending again repeats no operation and proves nothing about access.',
            'Повторная отправка уведомления и проверка на сайте — разные вещи. Повторная отправка не повторяет ни одной операции и ничего не доказывает о доступе.',
            'Paziņojuma atkārtota sūtīšana un pārbaude vietnē ir divas dažādas lietas. Atkārtota sūtīšana neatkārto nevienu operāciju un par piekļuvi neko nepierāda.',
          ),
        },
      ],
      acts: {
        verify: { text: checkHotel, kind: 'primary' },
        redeliver: { text: x('Send the notice again', 'Отправить уведомление снова', 'Sūtīt paziņojumu vēlreiz'), kind: 'quiet' },
        'stored-means': { text: x('What a stored notice proves', 'Что доказывает сохранённое уведомление', 'Ko pierāda saglabāts paziņojums'), kind: 'plain' },
        back: { text: t.toSummary, kind: 'plain' },
      },
    }),
    queued: () => ({
      title: x('The notices are queued', 'Уведомления в очереди', 'Paziņojumi ir rindā'),
      crumb,
      lead: x(
        `PactLatch recorded revision ${REV} at 12:00 EET and gives Atlas nothing new. The notices for the three sites wait in the queue, and no site has answered yet.`,
        `PactLatch записал ревизию ${REV} в 12:00 EET и ничего нового Atlas не выдаёт. Уведомления для трёх сайтов ждут в очереди, ни один сайт ещё не ответил.`,
        `PactLatch ierakstīja ${REV}. revīziju plkst. 12:00 EET un aģentam Atlas neko jaunu neizdod. Paziņojumi trim vietnēm gaida rindā, un neviena vietne vēl nav atbildējusi.`,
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
      events: { stored: x('Hotel Linden acknowledged the notice', 'Hotel Linden сообщил о получении уведомления', 'Hotel Linden apliecināja paziņojuma saņemšanu') },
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
            [x('At PactLatch', 'В PactLatch', 'PactLatch pusē'), ring(x('Atlas is refused', 'Atlas получает отказ', 'Atlas saņem atteikumu'), 'held', '12:00 EET')],
            [x('Counted as confirmed', 'Считается подтверждённым', 'Skaitīts kā apstiprināts'), x('No. The count is 1 of 3.', 'Нет. Счёт — 1 из 3.', 'Nē. Skaits ir 1 no 3.')],
            [x('An older revision that arrives late', 'Опоздавшая старая ревизия', 'Novēlota vecāka revīzija'), x('Changes nothing: the hotel keeps the highest one', 'Ничего не меняет: отель хранит старшую', 'Neko nemaina: viesnīca glabā augstāko')],
          ],
        },
      ],
      acts: {
        verify: { text: checkHotel, kind: 'primary' },
        detail: { text: x('Open the row of Hotel Linden', 'Открыть строку Hotel Linden', 'Atvērt Hotel Linden rindu'), kind: 'quiet' },
        grant: { text: x('Open the hotel grant', 'Открыть поручение отеля', 'Atvērt viesnīcas pilnvarojumu'), kind: 'plain' },
        back: { text: t.toSummary, kind: 'plain' },
      },
      events: { applying: x('Hotel Linden reports that it is applying the revision', 'Hotel Linden сообщает, что применяет ревизию', 'Hotel Linden ziņo, ka piemēro revīziju') },
    }),
    applying: () => ({
      title: x('Hotel Linden is applying the revision', 'Hotel Linden применяет ревизию', 'Hotel Linden piemēro revīziju'),
      crumb,
      lead: x(
        `The hotel reports revision ${REV} at one of its three decision points. Until it reports all three, this is not applied, and it is not verified in any case.`,
        `Отель сообщает ревизию ${REV} в одной из трёх своих точек решения. Пока он не сообщит обо всех трёх, это не «применено» и в любом случае не «проверено».`,
        `Viesnīca ziņo ${REV}. revīziju vienā no trim saviem lēmuma punktiem. Kamēr tā nav ziņojusi par visiem trim, tas nav «piemērots» un nekādā gadījumā nav «pārbaudīts».`,
      ),
      marks: marks(1, shopAway),
      blocks: [
        seal(label, said(1), [
          forum(),
          site('hotel', s.applying, 'asked', {
            rows: [
              [x('Reported so far', 'Сообщено на этот момент', 'Līdz šim ziņots'), x('Sign-in', 'Вход', 'Pierakstīšanās')],
              [x('Still open', 'Ещё не сообщено', 'Vēl nav ziņots'), x('Search, reserve', 'Поиск, бронирование', 'Meklēšana, rezervēšana')],
            ],
          }),
          site('shop', s.offline, 'off'),
        ]),
        { kind: 'busy', text: x('Waiting for the report of Hotel Linden.', 'Ждём сообщение Hotel Linden.', 'Gaida Hotel Linden ziņojumu.'), rows: 1 },
      ],
      events: { applied: x('Hotel Linden reported all three decision points', 'Hotel Linden сообщил обо всех трёх точках решения', 'Hotel Linden ziņoja par visiem trim lēmuma punktiem') },
    }),
    overdue: () => ({
      title: x('Two sites are overdue', 'Два сайта просрочили подтверждение', 'Divas vietnes kavē apstiprinājumu'),
      crumb,
      lead: x(
        '30 seconds passed without a confirmation from Hotel Linden and Paper Lantern. The operator on duty was notified, and sensitive operations at both stay unavailable.',
        'Прошло 30 секунд без подтверждения от Hotel Linden и Paper Lantern. Дежурный оператор уведомлён, чувствительные операции на обоих сайтах остаются недоступными.',
        'Pagāja 30 sekundes bez apstiprinājuma no Hotel Linden un Paper Lantern. Dežurējošais operators ir informēts, un sensitīvas operācijas abās vietnēs paliek nepieejamas.',
      ),
      marks: marks(1, shopAway, 'alert'),
      blocks: [
        seal(label, said(1), [
          forum(),
          site('hotel', s.overdue(x('last observation: notice stored, 12:00 EET', 'последнее наблюдение: уведомление сохранено, 12:00 EET', 'pēdējais novērojums: paziņojums saglabāts, 12:00 EET')), 'asked'),
          site('shop', s.overdue(x('last observation: not reachable', 'последнее наблюдение: недоступен', 'pēdējais novērojums: nav sasniedzams')), 'off'),
        ]),
        {
          kind: 'facts',
          rows: [
            [x('Overdue since', 'Просрочено с', 'Kavēts kopš'), x('12:00:30 EET, 30 seconds after the revocation', '12:00:30 EET, через 30 секунд после отзыва', '12:00:30 EET, 30 sekundes pēc atsaukšanas')],
            [x('Notified', 'Уведомлён', 'Informēts'), x('The operator on duty, at 12:00:30 EET', 'Дежурный оператор, в 12:00:30 EET', 'Dežurējošais operators, 12:00:30 EET')],
            [x('Sensitive operations at both sites', 'Чувствительные операции на обоих сайтах', 'Sensitīvas operācijas abās vietnēs'), x('Unavailable until there is a fresh basis', 'Недоступны, пока нет свежего основания', 'Nepieejamas, kamēr nav svaiga pamata')],
            [x('Operations closed before 12:00 EET', 'Операции, закрытые до 12:00 EET', 'Operācijas, kas slēgtas pirms 12:00 EET'), x('Not undone by the revocation', 'Отзывом не аннулируются', 'Atsaukšana tās neatceļ')],
          ],
        },
      ],
      acts: {
        verify: { text: checkHotel, kind: 'primary' },
        redeliver: { text: x('Send the notices again', 'Отправить уведомления снова', 'Sūtīt paziņojumus vēlreiz'), kind: 'quiet' },
        dispute: { text: x('Dispute the late confirmation', 'Оспорить несвоевременный ответ', 'Apstrīdēt novēloto apstiprinājumu'), kind: 'quiet' },
        back: { text: t.toSummary, kind: 'plain' },
      },
    }),
    unreachable: () => ({
      title: x('Paper Lantern is not reachable', 'Paper Lantern недоступен', 'Paper Lantern nav sasniedzams'),
      crumb,
      lead: x(
        'Paper Lantern does not answer, so the notice has not been delivered. PactLatch refuses Atlas itself; what the shop still accepts on its own is not known.',
        'Paper Lantern не отвечает, поэтому уведомление не доставлено. Сам PactLatch отказывает Atlas; что магазин ещё принимает сам по себе, неизвестно.',
        'Paper Lantern neatbild, tāpēc paziņojums nav piegādāts. PactLatch pats atsaka aģentam Atlas; ko veikals vēl pieņem pats, nav zināms.',
      ),
      marks: marks(1, shopAway),
      blocks: [
        seal(label, said(1), [
          forum(),
          site('hotel', s.stored, 'asked'),
          site('shop', s.offline, 'off', {
            rows: [
              [f.rev, x(`${REV} asked; delivered: none`, `Целевая ${REV}; доставленная: нет`, `Mērķa ${REV}; piegādātā: nav`)],
              [f.seen, x('27 Dec 2026, 16:05 EET: buyer-08 placed an order. Kept as it is.', '27 декабря 2026, 16:05 EET: buyer-08 оформил заказ. Сохраняется как есть.', '2026. gada 27. decembrī, 16:05 EET: buyer-08 veica pasūtījumu. Saglabāts, kā ir.')],
              [f.method, x('None yet: nothing was delivered', 'Пока нет: ничего не доставлено', 'Pagaidām nav: nekas nav piegādāts')],
              [f.time, x('3 attempts, the last at 12:01 EET; the next at 12:05 EET', '3 попытки, последняя в 12:01 EET; следующая в 12:05 EET', '3 mēģinājumi, pēdējais 12:01 EET; nākamais 12:05 EET')],
              [f.next, x('Deliver, then check. When the shop returns, it takes the highest revision before it admits anyone.', 'Доставить, затем проверить. Вернувшись, магазин принимает старшую ревизию, прежде чем кого-либо допустить.', 'Piegādāt, pēc tam pārbaudīt. Atgriezies veikals pieņem augstāko revīziju, pirms kādu pielaiž.')],
            ],
          }),
        ]),
        {
          kind: 'text',
          text: x(
            'Nobody can switch off a site that is offline. It stays in this list until a check at the site shows the refusal.',
            'Никто не может отключить сайт, который не в сети. Он остаётся в этом списке, пока проверка на сайте не покажет отказ.',
            'Neviens nevar atslēgt vietni, kas nav tiešsaistē. Tā paliek šajā sarakstā, līdz pārbaude vietnē parāda atteikumu.',
          ),
        },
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
        branch,
        seal(label, said(1), [
          forum(),
          site('hotel', s.unsupported, 'asked', {
            rows: [
              [f.method, x('Acknowledgment only. The integration declares no report of the applied revision and no rights check.', 'Только сообщение о получении. Интеграция не объявляет ни отчёта о применённой ревизии, ни проверки права.', 'Tikai saņemšanas apliecinājums. Integrācija nedeklarē ne piemērotās revīzijas ziņojumu, ne tiesību pārbaudi.')],
              [f.time, x('Stored 12:00 EET', 'Сохранено в 12:00 EET', 'Saglabāts 12:00 EET')],
              [f.next, x('End the access of visitor-17 in your own account at Hotel Linden. PactLatch cannot verify it for you.', 'Прекратите доступ visitor-17 в своём аккаунте в Hotel Linden. PactLatch не может проверить это за вас.', 'Izbeidziet visitor-17 piekļuvi savā kontā Hotel Linden. PactLatch to jūsu vietā pārbaudīt nevar.')],
            ],
          }),
          site('shop', s.offline, 'off'),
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
        history: { text: x('History of an ended connection', 'История прекращённого подключения', 'Izbeigta savienojuma vēsture'), kind: 'quiet' },
        back: { text: t.toSummary, kind: 'plain' },
      },
    }),
    conflict: () => ({
      title: x('The check at Hotel Linden proves nothing', 'Проверка в Hotel Linden ничего не доказывает', 'Pārbaude Hotel Linden neko nepierāda'),
      crumb,
      lead: x(
        `Hotel Linden refused the check for another reason, "account locked", and reported revision ${REV} for two of its three decision points. Neither is a confirmation, so the count stays at 1 of 3.`,
        `Hotel Linden отказал при проверке по другой причине — «аккаунт заблокирован» — и сообщил ревизию ${REV} для двух из трёх точек решения. Ни то, ни другое не подтверждение, поэтому счёт остаётся 1 из 3.`,
        `Hotel Linden atteica pārbaudē cita iemesla dēļ — «konts bloķēts» — un ziņoja ${REV}. revīziju diviem no trim lēmuma punktiem. Ne viens, ne otrs nav apstiprinājums, tāpēc skaits paliek 1 no 3.`,
      ),
      marks: marks(1, shopAway, 'alert'),
      blocks: [
        branch,
        seal(label, said(1), [
          forum(),
          site('hotel', s.conflict, 'asked', {
            rows: [
              [f.rev, x(`${REV} asked; reported for sign-in and search, nothing for reserve`, `Целевая ${REV}; сообщена для входа и поиска, для бронирования — нет`, `Mērķa ${REV}; ziņota pierakstīšanās un meklēšanas punktam, rezervēšanas punktam nav`)],
              [f.points, x('2 of 3', '2 из 3', '2 no 3')],
              [f.method, x('Rights check without a write: refused, reason "account locked", not "revoked"', 'Проверка права без записи: отказ, причина «аккаунт заблокирован», а не «отозвано»', 'Tiesību pārbaude bez rakstīšanas: atteikums, iemesls «konts bloķēts», nevis «atsaukts»')],
              [f.time, x('Checked 12:06 EET', 'Проверено в 12:06 EET', 'Pārbaudīts 12:06 EET')],
              [f.next, x('Check again once the hotel reports the third decision point', 'Проверить снова, когда отель сообщит о третьей точке решения', 'Pārbaudīt vēlreiz, kad viesnīca ziņos par trešo lēmuma punktu')],
            ],
          }),
          site('shop', s.offline, 'off'),
        ]),
        {
          kind: 'facts',
          rows: [[x('A new grant for Atlas', 'Новое поручение для Atlas', 'Jauns pilnvarojums aģentam Atlas'), x('Belongs to a new generation. It never revives this connection.', 'Относится к новому поколению. Это подключение оно не оживляет.', 'Pieder jaunai paaudzei. Šo savienojumu tas neatdzīvina.')]],
        },
      ],
      acts: {
        verify: { text: x('Check again', 'Проверить снова', 'Pārbaudīt vēlreiz'), kind: 'primary' },
        dispute: { text: x('Dispute the answer of the hotel', 'Оспорить ответ отеля', 'Apstrīdēt viesnīcas atbildi'), kind: 'quiet' },
        back: { text: t.toSummary, kind: 'plain' },
      },
    }),
    'late-old-revision': () => ({
      title: x('A late event changed nothing', 'Опоздавшее событие ничего не изменило', 'Novēlots notikums neko nemainīja'),
      crumb,
      lead: x(
        `At 12:09 EET an event of revision ${REV - 1}, sent before the revocation, reached Quay Forum. The forum kept revision ${REV}: the count did not change and access did not return.`,
        `В 12:09 EET до Quay Forum дошло событие ревизии ${REV - 1}, отправленное до отзыва. Форум сохранил ревизию ${REV}: счёт не изменился, доступ не вернулся.`,
        `Plkst. 12:09 EET Quay Forum sasniedza ${REV - 1}. revīzijas notikums, kas nosūtīts pirms atsaukšanas. Forums paturēja ${REV}. revīziju: skaits nemainījās, un piekļuve neatgriezās.`,
      ),
      marks: marks(2, shopAway),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Event', 'Событие', 'Notikums'), x(`Activation, revision ${REV - 1}, sent 11:58 EET`, `Активация, ревизия ${REV - 1}, отправлена в 11:58 EET`, `Aktivizācija, ${REV - 1}. revīzija, nosūtīta 11:58 EET`)],
            [x('Arrived', 'Пришло', 'Pienāca'), x(`12:09 EET, after revision ${REV}`, `12:09 EET, уже после ревизии ${REV}`, `12:09 EET, jau pēc ${REV}. revīzijas`)],
            [x('What Quay Forum did', 'Что сделал Quay Forum', 'Ko izdarīja Quay Forum'), x('Ignored it: a site keeps the highest revision', 'Проигнорировал: сайт хранит старшую ревизию', 'Ignorēja: vietne glabā augstāko revīziju')],
            [x('A duplicate of the notice', 'Дубликат уведомления', 'Paziņojuma dublikāts'), x('Also ignored', 'Тоже проигнорирован', 'Arī ignorēts')],
            [x('Access of member-42', 'Доступ member-42', 'member-42 piekļuve'), ring(x('Still ended', 'По-прежнему прекращён', 'Joprojām izbeigta'), 'over')],
          ],
        },
        seal(label, said(2), [forum(), site('hotel', s.verified('12:06'), 'on'), site('shop', s.offline, 'off')]),
      ],
      acts: { back: { text: x('Back to the summary', 'Назад к сводке', 'Atpakaļ pie kopsavilkuma'), kind: 'quiet' } },
    }),
    redelivering: () => ({
      title: x('Sending the notices again', 'Отправляем уведомления снова', 'Sūta paziņojumus vēlreiz'),
      crumb,
      lead: x(
        `The same notice of revision ${REV} goes once more to Hotel Linden and Paper Lantern. It repeats no operation and proves nothing about access: the check is a separate step.`,
        `То же уведомление о ревизии ${REV} ещё раз уходит в Hotel Linden и Paper Lantern. Оно не повторяет ни одной операции и ничего не доказывает о доступе: проверка — отдельный шаг.`,
        `Tas pats paziņojums par ${REV}. revīziju vēlreiz tiek sūtīts Hotel Linden un Paper Lantern. Tas neatkārto nevienu operāciju un par piekļuvi neko nepierāda: pārbaude ir atsevišķs solis.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Notice', 'Уведомление', 'Paziņojums'), [mono(REV_ID), x(`revision ${REV}`, `ревизия ${REV}`, `${REV}. revīzija`)]],
            [x('Sent to', 'Кому', 'Kam'), `${SITES.hotel.name}, ${SITES.shop.name}`],
            [x('Operations repeated', 'Повторено операций', 'Atkārtotas operācijas'), t.none],
            [x('Count of confirmations', 'Счёт подтверждений', 'Apstiprinājumu skaits'), x('Unchanged by a delivery', 'Доставка его не меняет', 'Piegāde to nemaina')],
          ],
        },
        { kind: 'busy', text: x('Waiting for the two sites to acknowledge.', 'Ждём сообщения о получении от двух сайтов.', 'Gaida saņemšanas apliecinājumu no divām vietnēm.'), rows: 2 },
      ],
      events: { done: x('Hotel Linden acknowledged again; Paper Lantern did not answer', 'Hotel Linden снова сообщил о получении; Paper Lantern не ответил', 'Hotel Linden atkal apliecināja saņemšanu; Paper Lantern neatbildēja') },
    }),
    verifying: () => ({
      title: x('Checking at Hotel Linden', 'Проверяем в Hotel Linden', 'Pārbauda Hotel Linden'),
      crumb,
      lead: x(
        'PactLatch asks Hotel Linden whether visitor-17 may still reserve, in the ordinary rights check and without a write. The revoked session is not used.',
        'PactLatch спрашивает Hotel Linden, может ли visitor-17 ещё бронировать, — в обычной проверке права и без записи. Отозванный сеанс не используется.',
        'PactLatch jautā Hotel Linden, vai visitor-17 vēl drīkst rezervēt, — parastajā tiesību pārbaudē un bez rakstīšanas. Atsauktā sesija netiek izmantota.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Question', 'Вопрос', 'Jautājums'), x('May visitor-17 reserve a room?', 'Может ли visitor-17 забронировать номер?', 'Vai visitor-17 drīkst rezervēt numuru?')],
            [x('Counts as a confirmation', 'Считается подтверждением', 'Skaitās apstiprinājums'), x('A refusal with the reason "revoked"', 'Отказ с причиной «отозвано»', 'Atteikums ar iemeslu «atsaukts»')],
            [x('Does not count', 'Не считается', 'Neskaitās'), x('A network error, "no such member", or a refusal for another reason', 'Ошибка сети, «нет такого участника» или отказ по другой причине', 'Tīkla kļūda, «šāda dalībnieka nav» vai atteikums cita iemesla dēļ')],
            [x('Written at the hotel', 'Записано в отеле', 'Ierakstīts viesnīcā'), t.nothing],
          ],
        },
        { kind: 'busy', text: x('Waiting for the answer of Hotel Linden.', 'Ждём ответ Hotel Linden.', 'Gaida Hotel Linden atbildi.'), rows: 1 },
      ],
      events: {
        done: x('Hotel Linden refused because of the revocation', 'Hotel Linden отказал из-за отзыва', 'Hotel Linden atteica atsaukuma dēļ'),
        unsupported: x('Branch: the integration offers no check', 'Ветка: интеграция не предлагает проверки', 'Zars: integrācija nepiedāvā pārbaudi'),
        conflict: x('Branch: the hotel refused for another reason', 'Ветка: отель отказал по другой причине', 'Zars: viesnīca atteica cita iemesla dēļ'),
      },
    }),
    reopened: () => ({
      title: x('One site is still open', 'Один сайт ещё не подтвердил', 'Viena vietne vēl nav apstiprinājusi'),
      crumb,
      lead: x(
        'You closed this page and came back at 14:10 EET. Nothing was lost: two sites are verified, and Paper Lantern is still waited for.',
        'Вы закрыли эту страницу и вернулись в 14:10 EET. Ничего не потеряно: два сайта проверены, Paper Lantern по-прежнему ожидается.',
        'Jūs aizvērāt šo lapu un atgriezāties plkst. 14:10 EET. Nekas nav zaudēts: divas vietnes ir pārbaudītas, un Paper Lantern joprojām tiek gaidīts.',
      ),
      marks: marks(2, shopAway),
      blocks: [
        seal(label, said(2), [
          forum(),
          site('hotel', s.verified('12:06'), 'on'),
          site('shop', s.offline, 'off', {
            rows: [
              [f.time, x('4 attempts, the last at 13:40 EET', '4 попытки, последняя в 13:40 EET', '4 mēģinājumi, pēdējais 13:40 EET')],
              [f.next, x('Delivery is tried again without you. A check follows the first answer.', 'Доставка повторяется без вашего участия. За первым ответом следует проверка.', 'Piegāde tiek atkārtota bez jūsu līdzdalības. Pēc pirmās atbildes seko pārbaude.')],
            ],
            link: openShop(),
          }),
        ]),
        {
          kind: 'facts',
          rows: [[x('While the page was closed', 'Пока страница была закрыта', 'Kamēr lapa bija aizvērta'), x('The notice was sent again 3 times. No operation was repeated.', 'Уведомление отправлено повторно 3 раза. Ни одна операция не повторена.', 'Paziņojums nosūtīts atkārtoti 3 reizes. Neviena operācija nav atkārtota.')]],
        },
      ],
      acts: {
        redeliver: { text: x('Try the delivery now', 'Попробовать доставить сейчас', 'Mēģināt piegādāt tagad'), kind: 'quiet' },
        summary: { text: x('Open the summary', 'Открыть сводку', 'Atvērt kopsavilkumu'), kind: 'plain' },
      },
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
    noun: ['the revocation', 'отзыв', 'atsaukšana'],
    part: ['The operations sent before the revocation', 'операции, отправленные до отзыва', 'pirms atsaukšanas nosūtītās operācijas'],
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
