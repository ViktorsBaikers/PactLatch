// D13: the access center. Every connection, the history from a sign-in to a receipt, stopping access, and what each site did with a revocation.
// Every name, identifier, amount and moment is fictional.
import { SITES, SITE_IDS, agent, airline, money, type Locale, type SiteId } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Field, type Link, type Row, type Tone } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import { IDS, ORG_IDP } from '../ids';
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
  // Before the grant of 29 December each action at the hotel was decided once.
  search: 'dec_2r6y9p',
  // The guidebook of the trip: its operation and its receipt are those of D01-RESULT/book-match. It stands on the consent of 14:04, not on the grant at the shop.
  book: { decision: 'dec_9c4f7n', operation: 'op_3k8w5r1b', receipt: 'rcp_2j6v9n4e', sum: 1850 },
  // The last seat went to another buyer: approved once, not carried out, nothing charged.
  seat: { decision: 'dec_4v8b1x', receipt: 'rcp_4d9h2s6a' },
};
// The flight that waited when the flights grant was revoked: another trip, inside what was left of the grant.
const WAITING = { operation: 'op_2q6w8n1d', sum: 11800 };
// The end of one connection alone, each on its own morning with its own record. They are branches of the end of Atlas as a whole, at 12:00 of the same day, and share no moment with it.
const ALONE: Record<SiteId, { at: string; done: string; id: string }> = {
  forum: { at: '09:00', done: '09:01', id: 'rev_2f6n3c' },
  hotel: { at: '10:00', done: '10:06', id: 'rev_5j8w1t' },
  shop: { at: '11:00', done: '11:14', id: 'rev_7q4z9b' },
};
// After the move to another issuer one service is stopped at a moment of its own. Each of the three is a branch with its own record.
const MOVED: { at: string; done: string; id: Record<SiteId, string> } = { at: '09:20', done: '09:21', id: { forum: 'rev_4t8y2c', hotel: 'rev_8c5m2x', shop: 'rev_6h1v9d' } };
// Every grant ended with the connections kept, and all access ended with the agent kept: two more branches of 30 December. The request of 11:58 had left before the second one.
const EVERY = { at: '08:00', forum: '08:01', hotel: '08:06', shop: '08:14', id: 'rev_9k2h6d' };
const WHOLE = { at: '11:59', forum: '12:00', hotel: '12:05', shop: '12:13', id: 'rev_3b7x5m' };
// The session at the forum, open since the sign-in of the day.
const SESSION = { since: '13:20', at: '14:15', done: '14:16' };
// The request that had left for the hotel two minutes before its connection alone was ended.
const HOLD = { operation: 'op_4n9s2x7h', at: '09:58' };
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
    // What the grant at Hotel Linden covers, in the words every page uses.
    oneStay: x(`up to ${eur(30000)} in total, one booking`, `всего до ${eur(30000)}, одна бронь`, `kopā līdz ${eur(30000)}, viena rezervācija`),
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
  const threads: Cell = { text: x('Read, draft', 'Чтение, черновики', 'Lasīšana, melnraksti'), note: x('not granted: publish', 'не выдано: публикация', 'nav piešķirts: publicēšana') };
  // One connection: the role the site gave, the rights you granted, the last action, the term and the decision it rests on.
  const facts: Record<Place, { role: string; rights: Cell | Cell[]; last: Cell; term: string; basis: string; keys: Record<string, string> }> = {
    forum: {
      role: x('Agent member', 'Участник-агент', 'Dalībnieks aģents'),
      // Two grants stand on this connection: the threads, and orders in the shop of the forum.
      rights: [threads, { text: x(`Orders ${upTo(SHOP_ORDER.limit)}`, `Заказы ${upTo(SHOP_ORDER.limit)}`, `Pasūtījumi ${upTo(SHOP_ORDER.limit)}`), note: x('in the shop of the forum, in total', 'в магазине форума, всего', 'foruma veikalā, kopā') }],
      last: { text: day('14:12'), note: x('order placed, Laptop', 'оформлен заказ, Ноутбук', 'veikts pasūtījums, Klēpjdators') },
      term: x('until you revoke', 'до отзыва', 'līdz atsaukšanai'),
      basis: x('Your consents of 3 Nov and 29 Dec 2026', 'Ваши согласия от 3 ноября и 29 декабря 2026', 'Jūsu piekrišanas, 2026. gada 3. novembrī un 29. decembrī'),
      keys: { agent: 'atlas', instance: 'laptop', service: 'forum', env: 'test', last: 'today', expiry: 'none', status: 'active' },
    },
    hotel: {
      role: x("Guest's agent", 'Агент гостя', 'Viesa aģents'),
      rights: { text: x('Search, reserve', 'Поиск, бронирование', 'Meklēšana, rezervēšana'), note: x(`${t.oneStay}; free cancellation only`, `${t.oneStay}; только с бесплатной отменой`, `${t.oneStay}; tikai ar bezmaksas atcelšanu`) },
      last: { text: day('14:08'), note: x('room reserved, Laptop', 'забронирован номер, Ноутбук', 'rezervēts numurs, Klēpjdators') },
      term: x('until 31 Jan 2027, 23:59 EET', 'до 31 января 2027, 23:59 EET', 'līdz 2027. gada 31. janvārim, 23:59 EET'),
      basis: consent('29 Dec 2026', '29 декабря 2026', '2026. gada 29. decembrī'),
      keys: { agent: 'atlas', instance: 'laptop', service: 'hotel', env: 'test', last: 'today', expiry: 'soon', status: 'active' },
    },
    shop: {
      role: x("Buyer's agent", 'Агент покупателя', 'Pircēja aģents'),
      rights: { text: x('Browse, order', 'Просмотр, заказы', 'Pārlūkošana, pasūtīšana'), note: x(`${upTo(5000)} in total`, `всего ${upTo(5000)}`, `kopā ${upTo(5000)}`) },
      last: { text: day('14:05'), note: x('guidebook ordered, Laptop', 'заказан путеводитель, Ноутбук', 'pasūtīts ceļvedis, Klēpjdators') },
      term: x('until 5 Jan 2027, 14:10 EET', 'до 5 января 2027, 14:10 EET', 'līdz 2027. gada 5. janvārim, 14:10 EET'),
      basis: consent('20 Dec 2026', '20 декабря 2026', '2026. gada 20. decembrī'),
      keys: { agent: 'atlas', instance: 'laptop', service: 'shop', env: 'test', last: 'today', expiry: 'soon', status: 'active' },
    },
    air: {
      role: x('no account there', 'аккаунта там нет', 'konta tur nav'),
      rights: { text: x('Book flights', 'Бронирование рейсов', 'Lidojumu rezervēšana'), note: x(`${upTo(airline.limit)} in total`, `всего ${upTo(airline.limit)}`, `kopā ${upTo(airline.limit)}`) },
      last: { text: day('14:12'), note: x('flight booked, Laptop', 'забронирован рейс, Ноутбук', 'rezervēts lidojums, Klēpjdators') },
      term: x('until 28 Feb 2027, 23:59 EET', 'до 28 февраля 2027, 23:59 EET', 'līdz 2027. gada 28. februārim, 23:59 EET'),
      basis: consent('29 Dec 2026', '29 декабря 2026', '2026. gada 29. decembrī'),
      keys: { agent: 'atlas', instance: 'laptop', service: 'air', env: 'test', last: 'today', expiry: 'later', status: 'active' },
    },
  };
  const name = (id: Place, href?: string): Cell => ({ text: PLACES[id].name, href, note: PLACES[id].domain });
  const role = (id: Place): Cell[] => [mono(PLACES[id].link), { text: '', note: facts[id].role }];
  const head = [t.service, t.role, t.rights, t.last, t.term, t.basis];
  // over: what one row says instead of its usual values. open: where each row leads, the grant behind the connection as a rule; this is also the table whose last actions may fail to load.
  type Over = Partial<Record<Place, { state?: Cell; last?: Cell; rights?: Cell | Cell[]; basis?: string }>>;
  const table = (caption: string, over: Over = {}, open?: Partial<Record<Place, string>>): Block => ({
    kind: 'table',
    caption,
    head,
    rows: PLACE_IDS.map((id): Row => {
      const last = over[id]?.last ?? facts[id].last;
      return {
        keys: facts[id].keys,
        cells: [name(id, open?.[id]), role(id), over[id]?.rights ?? facts[id].rights, open ? part(last as { text: string }) : last, over[id]?.state ?? { ...lit, note: facts[id].term }, over[id]?.basis ?? facts[id].basis],
      };
    }),
  });
  // The last action at the forum before its order: for the pages where the forum was read, or closed to Atlas, before 14:12.
  const drafted: Cell = { text: day('13:23'), note: x('draft saved, Laptop', 'сохранён черновик, Ноутбук', 'saglabāts melnraksts, Klēpjdators') };
  // The grant behind each row that is not the subject of the page.
  const opens = (...ids: ('hotel' | 'shop' | 'air')[]): Partial<Record<Place, string>> => Object.fromEntries(ids.map((id) => [id, w.to(`open-${id}`)]));
  const shop = deal(locale).shopOrder;
  const others = x('The other connections', 'Другие подключения', 'Citi savienojumi');
  // One connection was stopped and its service has not confirmed: the row says both, and leads to the page that follows it.
  const waiting = (id: SiteId): AppSpec => {
    const { name: site, link } = SITES[id];
    const { at } = ALONE[id];
    // The forum answers within a minute, so its page stands inside the 30 seconds; the two others are past them.
    const late = id !== 'forum';
    return {
      title: x(`${site} has not confirmed yet`, `${site} ещё не подтвердил`, `${site} vēl nav apstiprinājis`),
      lead: x(
        `You ended the connection of Atlas there on ${day(at, 30)}. PactLatch refuses ${link}; what ${site} still accepts is not known.`,
        `Вы прекратили подключение Atlas там ${day(at, 30)}. PactLatch отказывает ${link}; что ещё принимает ${site}, неизвестно.`,
        `Jūs izbeidzāt Atlas savienojumu tur ${day(at, 30)}. PactLatch atsaka ${link}; ko ${site} vēl pieņem, nav zināms.`,
      ),
      marks: [
        [x(`Atlas at ${site}`, `Atlas в ${site}`, `Atlas pakalpojumā ${site}`), late ? ring(x('Overdue', 'Просрочено', 'Nokavēts'), 'alert', x(`since ${at}:30 EET`, `с ${at}:30 EET`, `kopš ${at}:30 EET`)) : ring(x('Not confirmed yet', 'Пока не подтверждено', 'Vēl nav apstiprināts'), 'open', x(`told at ${at} EET`, `уведомлён в ${at} EET`, `paziņots ${at} EET`))],
        [others, ring(x('3 active', '3 активны', '3 aktīvi'), 'lit')],
      ],
      blocks: [
        table(
          x('1 connection stopped, 3 active', '1 подключение остановлено, 3 активны', '1 savienojums apturēts, 3 aktīvi'),
          {
            [id]: {
              state: ring(x('Stopped, not confirmed', 'Остановлено, не подтверждено', 'Apturēts, nav apstiprināts'), late ? 'alert' : 'open', x(`${day(at, 30)}, by you`, `${day(at, 30)}, вами`, `${day(at, 30)}, jūs`)),
              ...(id === 'hotel' ? { last: { text: day(HOLD.at, 30), note: x('room requested, Laptop', 'запрошен номер, Ноутбук', 'pieprasīts numurs, Klēpjdators') } } : {}),
            },
          },
          { ...(late ? { forum: w.to('open-grant') } : {}), [id]: w.to('status'), ...opens(...(['hotel', 'shop', 'air'] as const).filter((each) => each !== id)) },
        ),
      ],
      acts: { status: { text: x(`Follow ${site}`, `Следить: ${site}`, `Sekot: ${site}`), kind: 'primary' } },
    };
  };
  const openYet = (at: string): Cell => ring(x('Not confirmed yet', 'Пока не подтверждено', 'Vēl nav apstiprināts'), 'open', x(`told at ${at} EET`, `уведомлён в ${at} EET`, `paziņots ${at} EET`));
  // A decision of the owner was withdrawn after a send without an answer. PactLatch gives nothing under it; the service has not confirmed, so what it still accepts is not stated.
  const withdrawn = (id: 'forum' | 'orders' | 'hotel'): AppSpec => {
    const site = id === 'orders' ? shop.name : SITES[id].name;
    const at = { forum: '14:17', orders: '13:25', hotel: '14:09' }[id];
    const said = {
      forum: {
        title: x('PactLatch gives no right at Quay Forum', 'PactLatch не даёт прав на Quay Forum', 'PactLatch nedod tiesības vietnē Quay Forum'),
        may: x('read and draft there', 'читать и писать черновики там', 'tur lasīt un rakstīt melnrakstus'),
        was: x('Reading and drafts', 'Чтение и черновики', 'Lasīšana un melnraksti'),
        works: x('The sign-in', 'Вход', 'Pierakstīšanās'),
      },
      orders: {
        title: x('PactLatch gives no right to order', 'PactLatch не даёт права заказывать', 'PactLatch nedod tiesības pasūtīt'),
        may: x('order there', 'заказывать там', 'tur pasūtīt'),
        was: x(`Orders ${upTo(SHOP_ORDER.limit)} in total`, `Заказы, всего ${upTo(SHOP_ORDER.limit)}`, `Pasūtījumi, kopā ${upTo(SHOP_ORDER.limit)}`),
        works: x('Reading and drafts at the forum', 'Чтение и черновики на форуме', 'Lasīšana un melnraksti forumā'),
      },
      hotel: {
        title: x('PactLatch gives no grant at Hotel Linden', 'PactLatch не даёт поручения в Hotel Linden', 'PactLatch nedod pilnvarojumu Hotel Linden'),
        may: x('reserve there', 'бронировать там', 'tur rezervēt'),
        was: x(`The grant: ${t.oneStay}`, `Поручение: ${t.oneStay}`, `Pilnvarojums: ${t.oneStay}`),
        works: x('The sign-in', 'Вход', 'Pierakstīšanās'),
      },
    }[id];
    return {
      title: said.title,
      path: { section: false },
      lead: x(
        `You withdrew your decision. ${site} has not confirmed: if the decision had arrived, Atlas may still ${said.may}.`,
        `Вы отозвали решение. ${site} пока не подтвердил: если решение дошло, Atlas, возможно, ещё может ${said.may}.`,
        `Jūs atsaucāt lēmumu. ${site} vēl nav apstiprinājis: ja lēmums nonāca, Atlas, iespējams, vēl var ${said.may}.`,
      ),
      marks: [
        ['PactLatch', ring(x('Gives nothing', 'Ничего не выдаёт', 'Neko neizdod'), 'held', x(`since ${at} EET`, `с ${at} EET`, `kopš ${at} EET`))],
        [site, openYet(at)],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Withdrawn', 'Отозвано', 'Atsaukts'), [said.was, id === 'forum' ? x('3 Nov 2026, 14:17 EET', '3 ноября 2026, 14:17 EET', '2026. gada 3. novembrī, 14:17 EET') : day(at)]],
            [x('Still works', 'Продолжает работать', 'Joprojām darbojas'), said.works],
            [x('The confirmation', 'Подтверждение', 'Apstiprinājums'), x(`Stands above as soon as ${site} sends it`, `Появится выше, как только ${site} его пришлёт`, `Parādīsies augstāk, tiklīdz ${site} to atsūtīs`)],
          ],
        },
      ],
      acts: { status: { text: x('Open the withdrawal', 'Открыть отзыв решения', 'Atvērt atsaukumu'), kind: 'quiet' } },
      events: id === 'forum' ? { confirmed: x('Quay Forum confirms', 'Quay Forum подтверждает', 'Quay Forum apstiprina') } : undefined,
    };
  };
  // One grant ended and its connection stays: the row says which grant, when, and whether the service confirmed it.
  const lapsed = (id: 'orders' | 'hotel' | 'shop', confirmed: boolean): AppSpec => {
    const place: SiteId = id === 'orders' ? 'forum' : id;
    const site = id === 'orders' ? shop.name : SITES[id].name;
    const { at, done } = ALONE[place];
    const said = confirmed ? ring(x('Confirmed by the service', 'Подтверждено сервисом', 'Pakalpojums apstiprināja'), 'held', `${done} EET`) : openYet(at);
    const gone = ring(id === 'orders' ? x('Orders: ended', 'Заказы: прекращено', 'Pasūtījumi: izbeigts') : x('Grant ended', 'Поручение прекращено', 'Pilnvarojums izbeigts'), 'over', x(`${day(at, 30)}, by you`, `${day(at, 30)}, вами`, `${day(at, 30)}, jūs`));
    return {
      title: x(`Grant ended at ${site}`, `Поручение в ${site} прекращено`, `Pilnvarojums pie ${site} izbeigts`),
      path: { section: false },
      lead: x(
        'Atlas stays connected there. What this grant allowed now needs your decision each time.',
        'Atlas остаётся там подключённым. То, что разрешало это поручение, теперь каждый раз требует вашего решения.',
        'Atlas tur paliek savienots. Tam, ko atļāva šis pilnvarojums, tagad katru reizi vajadzīgs jūsu lēmums.',
      ),
      marks: [
        ['PactLatch', ring(x('Grant ended', 'Поручение прекращено', 'Pilnvarojums izbeigts'), 'held', day(at, 30))],
        [site, said],
      ],
      blocks: [
        table(
          x('4 connections, 4 grants in force', '4 подключения, 4 поручения действуют', '4 savienojumi, 4 pilnvarojumi spēkā'),
          {
            [place]: {
              rights: id === 'orders' ? [threads, gone, said] : [gone, said],
              basis: id === 'orders' ? consent('3 Nov 2026', '3 ноября 2026', '2026. gada 3. novembrī') : x('None: each action needs your decision', 'Нет: каждое действие требует вашего решения', 'Nav: katrai darbībai vajadzīgs jūsu lēmums'),
              state: { ...lit, note: x('connected', 'подключено', 'savienots') },
              ...(id === 'hotel' ? { last: { text: day(HOLD.at, 30), note: x('room requested, not carried out', 'запрос номера, не выполнен', 'numura pieprasījums, nav izpildīts') } } : {}),
            },
          },
          { ...(id === 'orders' ? {} : { forum: w.to('open-grant') }), ...opens(...(['hotel', 'shop', 'air'] as const).filter((each) => each !== id)) },
        ),
      ],
      acts: { status: { text: x('Open the end of the grant', 'Открыть прекращение', 'Atvērt izbeigšanu'), kind: 'quiet' } },
      events: confirmed ? undefined : { confirmed: x('The shop was checked', 'Магазин проверен', 'Veikals pārbaudīts') },
    };
  };
  // After Atlas moved to another issuer. Nothing was copied: the owner gave the grant again at each service that accepted, and gave neither the order right nor the flights grant.
  const again = (date: [string, string, string]): string => x(`Given again on ${date[0]}`, `Выдано снова ${date[1]}`, `Piešķirts vēlreiz ${date[2]}`);
  const today: [string, string, string] = ['29 Dec 2026', '29 декабря 2026', '2026. gada 29. decembrī'];
  const morning: [string, string, string] = ['30 Dec 2026', '30 декабря 2026', '2026. gada 30. decembrī'];
  // stopped: the service whose connection the owner ended after that. What stays active is counted, so a shop that declined is never among it.
  const moved = (declined: boolean, stopped?: SiteId): AppSpec => {
    const off = (id: SiteId) => (stopped === id ? { rights: t.none, state: ring(t.ended, 'over', x(`${day(MOVED.at, 30)}, by you`, `${day(MOVED.at, 30)}, вами`, `${day(MOVED.at, 30)}, jūs`)), basis: x('Ended by your decision', 'Прекращено вашим решением', 'Izbeigts ar jūsu lēmumu') } : undefined);
    const site = stopped && SITES[stopped];
    const inside = stopped === 'forum' ? 'на' : 'в';
    const active = SITE_IDS.filter((id) => id !== stopped && !(declined && id === 'shop')).map((id) => SITES[id].name);
    const two = x('2 connections active, 1 ended, 1 without a grant', '2 подключения активны, 1 прекращено, 1 без поручения', '2 savienojumi aktīvi, 1 izbeigts, 1 bez pilnvarojuma');
    return {
      title: site ? x(`Atlas has left ${site.name}`, `Atlas больше не ${inside} ${site.name}`, `Atlas vairs nav ${site.name}`) : declined ? x('Two connections moved, one ended', 'Два подключения перенесены, одно прекращено', 'Divi savienojumi pārcelti, viens izbeigts') : x('Connections under the new issuer', 'Подключения у нового эмитента', 'Savienojumi pie jaunā emitenta'),
      lead: site
        ? [
            x(`PactLatch checked ${site.name} on ${day(MOVED.done, 30)}, and it refused ${site.link} because of the revocation.`, `PactLatch проверил ${site.name} ${day(MOVED.done, 30)}, и он отказал ${site.link} из-за отзыва.`, `PactLatch pārbaudīja ${site.name} ${day(MOVED.done, 30)}, un tas atteica ${site.link} atsaukuma dēļ.`),
            declined
              ? x(`Only ${active[0]} stays active: Paper Lantern declined the move.`, `Активным остаётся только ${active[0]}: Paper Lantern отказался от переноса.`, `Aktīvs paliek tikai ${active[0]}: Paper Lantern atteicās no pārcelšanas.`)
              : x(`${active[0]} and ${active[1]} stay active.`, `${active[0]} и ${active[1]} остаются активными.`, `${active[0]} un ${active[1]} paliek aktīvi.`),
          ].join(' ')
        : declined
          ? x('You moved Atlas to another issuer. Paper Lantern declined, so Atlas has no access there.', 'Вы перенесли Atlas к другому эмитенту. Paper Lantern отказался, поэтому доступа там у Atlas нет.', 'Jūs pārcēlāt Atlas pie cita emitenta. Paper Lantern atteicās, tāpēc Atlas tur nav piekļuves.')
          : x('You moved Atlas to another issuer. Three services accepted it, and you gave your grants there again. Nothing was copied.', 'Вы перенесли Atlas к другому эмитенту. Три сервиса его приняли, и вы выдали там поручения снова. Ничего не скопировано.', 'Jūs pārcēlāt Atlas pie cita emitenta. Trīs pakalpojumi to pieņēma, un jūs tur piešķīrāt pilnvarojumus vēlreiz. Nekas netika kopēts.'),
      marks: site ? [
        [x(`Atlas at ${site.name}`, `Atlas ${inside} ${site.name}`, `Atlas pakalpojumā ${site.name}`), ring(t.ended, 'over', day(MOVED.at, 30))],
        [x(`Checked at ${site.name}`, `Проверено: ${site.name}`, `Pārbaudīts: ${site.name}`), ring(x('It refuses Atlas', 'Отказывает Atlas', 'Atsaka Atlas'), 'held', `${MOVED.done} EET`)],
        [others, ring(declined ? x('1 active', '1 активно', '1 aktīvs') : x('2 active', '2 активны', '2 aktīvi'), 'lit')],
      ] : [
        [x('Issuer', 'Эмитент', 'Emitents'), mono(ORG_IDP)],
        [x('Moved', 'Перенесено', 'Pārcelts'), declined ? ring(x('2 of 3 services', '2 из 3 сервисов', '2 no 3 pakalpojumiem'), 'open') : ring(x('3 of 3 services', '3 из 3 сервисов', '3 no 3 pakalpojumiem'), 'lit')],
      ],
      blocks: [
        table(site && declined ? x('1 connection active, 2 ended, 1 without a grant', '1 подключение активно, 2 прекращены, 1 без поручения', '1 savienojums aktīvs, 2 izbeigti, 1 bez pilnvarojuma') : site || declined ? two : x('3 connections active, 1 without a grant', '3 подключения активны, 1 без поручения', '3 savienojumi aktīvi, 1 bez pilnvarojuma'), {
          forum: off('forum') ?? { rights: threads, state: { ...lit, note: x('version 3, since 29 Dec 2026, 14:24 EET', 'версия 3, с 29 декабря 2026, 14:24 EET', 'versija 3, kopš 2026. gada 29. decembra, 14:24 EET') }, basis: again(today) },
          hotel: off('hotel') ?? { basis: again(today) },
          shop: declined
            ? { rights: t.none, state: ring(t.ended, 'over', x('30 Dec 2026, 09:07 EET, the shop declined', '30 декабря 2026, 09:07 EET, магазин отказался', '2026. gada 30. decembrī, 09:07 EET, veikals atteicās')), basis: x('None under the new issuer', 'У нового эмитента нет', 'Pie jaunā emitenta nav') }
            : off('shop') ?? { basis: again(morning) },
          air: { rights: x('None: each booking needs your decision', 'Нет: каждая бронь требует вашего решения', 'Nav: katrai rezervācijai vajadzīgs jūsu lēmums'), state: ring(x('No grant', 'Поручения нет', 'Pilnvarojuma nav'), 'open', x('not given again', 'снова не выдано', 'nav piešķirts vēlreiz')), basis: x('A new decision of yours, when Atlas asks', 'Ваше новое решение, когда Atlas запросит', 'Jūsu jauns lēmums, kad Atlas prasīs') },
        }),
        { kind: 'facts', rows: [...(stopped === 'forum' ? [] : [[x('Orders in the shop of the forum', 'Заказы в магазине форума', 'Pasūtījumi foruma veikalā'), x('This right was not given again: it needs a new decision', 'Это право снова не выдано: нужно новое решение', 'Šīs tiesības nav piešķirtas vēlreiz: vajadzīgs jauns lēmums')]]) as Rows, ...(stopped ? [[x('To stop the next one', 'Чтобы остановить следующий', 'Lai apturētu nākamo'), x('The same way, one service at a time', 'Тем же путём, по одному сервису', 'Tāpat, pa vienam pakalpojumam')], [x('Record', 'Запись', 'Ieraksts'), mono(MOVED.id[stopped])], [t.history, t.kept]] as Rows : [])] },
      ],
      // The path stands on a list of its own: the general list shows the connections before the move.
      path: { section: false },
      acts: { activity: { text: site ? x(`History at ${site.name}`, `История ${inside} ${site.name}`, `Vēsture ${site.name}`) : x('History at Quay Forum', 'История на Quay Forum', 'Vēsture Quay Forum'), kind: 'quiet' }, ...(site ? {} : { revoke: { text: t.stop, kind: 'ink' as const } }) },
    };
  };
  const all = x('4 connections and 5 grants of Atlas', '4 подключения и 5 поручений Atlas', '4 Atlas savienojumi un 5 pilnvarojumi');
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
        table(all, { forum: { rights: [threads, { ...(facts.forum.rights as Cell[])[1] as { text: string }, href: w.to('open-orders') }] } }, { forum: w.to('open-grant'), hotel: w.to('open-hotel'), shop: w.to('open-shop'), air: w.to('open-air') }),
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
            [x('A later confirmation', 'Позднее подтверждение', 'Vēlāks apstiprinājums'), x('What a service confirms is added here, in its row', 'То, что подтвердит сервис, добавляется здесь, в его строке', 'Ko pakalpojums apstiprina, tiek pievienots šeit, tā rindā')],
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
        table(t.connections, {}, { forum: w.to('open-grant'), ...opens('hotel', 'shop', 'air') }),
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
        [x('Atlas at Quay Forum', 'Atlas на Quay Forum', 'Atlas Quay Forum'), ring(t.ended, 'over', day(ALONE.forum.at, 30))],
        [x('Your own sign-in there', 'Ваш собственный вход там', 'Jūsu paša pierakstīšanās tur'), ring(x('Not touched', 'Не затронут', 'Nav skarta'), 'held')],
        [others, ring(x('3 active', '3 активны', '3 aktīvi'), 'lit')],
      ],
      blocks: [
        table(x('1 connection ended, 3 active', '1 подключение прекращено, 3 активны', '1 savienojums izbeigts, 3 aktīvi'), {
          forum: { rights: t.none, state: ring(t.ended, 'over', x(`${day(ALONE.forum.at, 30)}, by you`, `${day(ALONE.forum.at, 30)}, вами`, `${day(ALONE.forum.at, 30)}, jūs`)) },
        }, { forum: w.to('activity'), ...opens('hotel', 'shop', 'air') }),
        {
          kind: 'facts',
          rows: [
            [x('What Quay Forum did', 'Что сделал Quay Forum', 'Ko izdarīja Quay Forum'), ring(x('Verified: it refuses member-42', 'Проверено: отказывает member-42', 'Pārbaudīts: tas atsaka member-42'), 'held', x('check at the site, 09:01 EET', 'проверка на сайте, 09:01 EET', 'pārbaude vietnē, 09:01 EET'))],
            [x('The member member-42', 'Участник member-42', 'Dalībnieks member-42'), x('Kept by Quay Forum with what it posted. It can no longer sign in.', 'Остаётся на Quay Forum вместе с его записями. Войти он больше не может.', 'Paliek Quay Forum kopā ar tā ierakstiem. Pierakstīties tas vairs nevar.')],
            [x('To connect again', 'Чтобы подключить снова', 'Lai pievienotu atkārtoti'), x('A new sign-in of Atlas and a new decision of yours', 'Новый вход Atlas и ваше новое решение', 'Jauna Atlas pierakstīšanās un jūsu jauns lēmums')],
            [x('Record', 'Запись', 'Ieraksts'), mono(ALONE.forum.id)],
          ],
        },
      ],
      acts: {
        activity: { text: x('History of this connection', 'История этого подключения', 'Šī savienojuma vēsture'), kind: 'quiet' },
        reconnect: { text: x('Connect Atlas again', 'Подключить Atlas снова', 'Pievienot Atlas atkārtoti'), kind: 'quiet' },
      },
    }),
    // The day Atlas joined: one connection, and no decision of the owner in force.
    'no-rights': () => ({
      title: x('Atlas has no rights at Quay Forum', 'У Atlas нет прав на Quay Forum', 'Atlas nav tiesību vietnē Quay Forum'),
      lead: x(
        'It can sign in there and do nothing more. Any right needs a new decision of yours.',
        'Он может там войти и больше ничего. Для любого права нужно ваше новое решение.',
        'Tas tur var pierakstīties un neko vairāk. Jebkurām tiesībām vajadzīgs jūsu jauns lēmums.',
      ),
      marks: [
        [x('Connection', 'Подключение', 'Savienojums'), ring(t.active, 'lit', x('since 3 Nov 2026', 'с 3 ноября 2026', 'kopš 2026. gada 3. novembra'))],
        [t.rights, ring(t.none, 'open')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.role, role('forum')],
            [x('Given by PactLatch there', 'Что PactLatch там выдаёт', 'Ko PactLatch tur izdod'), x('Only the sign-in: no reading, no drafts, no posts', 'Только вход: ни чтения, ни черновиков, ни сообщений', 'Tikai pierakstīšanos: ne lasīšanu, ne melnrakstus, ne ierakstus')],
            [x('Still expected', 'Ещё ожидается', 'Vēl gaidāms'), x('Nothing that could change this', 'Ничего, что могло бы это изменить', 'Nekas, kas to varētu mainīt')],
          ],
        },
      ],
      acts: { reconnect: { text: x('Start a new request', 'Начать новый запрос', 'Sākt jaunu pieprasījumu'), kind: 'quiet' } },
    }),
    'withdrawal-open': () => withdrawn('forum'),
    'withdrawal-open-orders': () => withdrawn('orders'),
    'withdrawal-open-hotel': () => withdrawn('hotel'),
    'orders-ended': () => lapsed('orders', false),
    'orders-ended-confirmed': () => lapsed('orders', true),
    'hotel-grant-ended-confirmed': () => lapsed('hotel', true),
    'shop-grant-ended': () => lapsed('shop', false),
    'shop-grant-ended-confirmed': () => lapsed('shop', true),
    'forum-stopped': () => waiting('forum'),
    'hotel-stopped': () => waiting('hotel'),
    'shop-stopped': () => waiting('shop'),
    moved: () => moved(false),
    'moved-declined': () => moved(true),
    'moved-forum-ended': () => moved(false, 'forum'),
    'moved-declined-forum-ended': () => moved(true, 'forum'),
    'moved-hotel-ended': () => moved(false, 'hotel'),
    'moved-declined-hotel-ended': () => moved(true, 'hotel'),
    'moved-shop-ended': () => moved(false, 'shop'),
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
          forum: { last: drafted, state: ring(x('Not current', 'Не актуально', 'Nav aktuāls'), 'open', x('last answer 13:23 EET', 'последний ответ в 13:23 EET', 'pēdējā atbilde 13:23 EET')) },
        }, { forum: w.to('open-unknown'), ...opens('hotel', 'shop', 'air') }),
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
          forum: { state: ring(x('Differs from the grant', 'Расходится с поручением', 'Atšķiras no pilnvarojuma'), 'alert', x('in the threads only reading is in effect', 'в темах действует только чтение', 'tēmās spēkā ir tikai lasīšana')) },
        }, { forum: w.to('open'), ...opens('hotel', 'shop', 'air') }),
        {
          kind: 'facts',
          rows: [
            [x('You granted for the threads', 'Вы разрешили для тем', 'Jūs atļāvāt tēmām'), x('Read, draft', 'Чтение, черновики', 'Lasīšana, melnraksti')],
            [x('Quay Forum allows now', 'Quay Forum позволяет сейчас', 'Quay Forum pašlaik atļauj'), x('Read, publish', 'Чтение, публикация', 'Lasīšana, publicēšana')],
            [x('Atlas can do there now', 'Atlas может там сейчас', 'Atlas tur pašlaik var'), ring(x('Read only', 'Только чтение', 'Tikai lasīt'), 'lit')],
            [x('Orders in the shop', 'Заказы в магазине', 'Pasūtījumi veikalā'), x(`As granted: ${upTo(SHOP_ORDER.limit)} in total`, `Как выдано: всего ${upTo(SHOP_ORDER.limit)}`, `Kā piešķirts: kopā ${upTo(SHOP_ORDER.limit)}`)],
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
        'The forum refuses member-42 since 14:10 EET. You did not revoke anything: the connection and both your grants stay, without effect there.',
        'Форум отказывает member-42 с 14:10 EET. Вы ничего не отзывали: подключение и оба поручения остаются, но там не действуют.',
        'Forums atsaka member-42 kopš 14:10 EET. Jūs neko neatsaucāt: savienojums un abi pilnvarojumi paliek, bet tur nedarbojas.',
      ),
      blocks: [
        table(x('4 connections, 1 blocked by its site', '4 подключения, 1 заблокировано сайтом', '4 savienojumi, 1 bloķējusi vietne'), {
          forum: { last: drafted, state: ring(x('Blocked by the site', 'Заблокировано сайтом', 'Bloķējusi vietne'), 'alert', day('14:10')) },
        }, { ...opens('hotel', 'shop', 'air') }),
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
      frame: { org: ORG.name, env: 'test', user: STAFF.admin },
      lead: x(`Nobody answers for Courier since ${day('13:23')}. Its connections stay; only reading works.`, `С ${day('13:23')} за Courier никто не отвечает. Подключения остаются; работает только чтение.`, `Kopš ${day('13:23')} par Courier neviens neatbild. Savienojumi paliek; darbojas tikai lasīšana.`),
      blocks: [
        {
          kind: 'table',
          caption: x(`2 services and 1 mailbox of Courier, ${ORG.name}`, `2 сервиса и 1 почтовый ящик Courier, ${ORG.name}`, `2 pakalpojumi un 1 Courier pastkaste, ${ORG.name}`),
          head: [t.service, x('Still works', 'Продолжает работать', 'Joprojām darbojas'), x('Held', 'Удержано', 'Aizturēts')],
          rows: [
            { cells: [{ text: SITES.forum.name, note: SITES.forum.domain }, ring(x('Reading', 'Чтение', 'Lasīšana'), 'lit'), ring(x('Writing drafts', 'Черновики', 'Melnrakstu rakstīšana'), 'alert', x('no curator', 'нет куратора', 'nav kuratora'))] },
            { cells: [{ text: airline.name, note: airline.domain }, t.none, ring(x('Booking flights', 'Бронирование рейсов', 'Lidojumu rezervēšana'), 'alert', x('no curator', 'нет куратора', 'nav kuratora'))] },
            { cells: [{ text: x('Mailbox', 'Почтовый ящик', 'Pastkaste'), note: `announcements@${ORG.domain}` }, ring(x('Reading', 'Чтение', 'Lasīšana'), 'lit'), t.none] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Sent from what is held', 'Отправлено из удержанного', 'Nosūtīts no aizturētā'), x('Nothing: no draft and no booking since 13:23 EET', 'Ничего: с 13:23 EET ни черновика, ни брони', 'Nekas: kopš 13:23 EET ne melnraksta, ne rezervācijas')],
            [x('Before', 'Раньше', 'Iepriekš'), x(`${STAFF.developer} answered for it; his account is deactivated`, `Отвечал ${STAFF.developer}; его учётная запись деактивирована`, `Atbildēja ${STAFF.developer}; viņa konts ir deaktivizēts`)],
            [x('Asked to answer now', 'Кого просят отвечать', 'Kam lūdz atbildēt'), [STAFF.admin, x('the reserve, told 13:23 EET', 'резерв, сообщено в 13:23 EET', 'rezerves atbildīgā, paziņots 13:23 EET')]],
            [x('Who can end it', 'Кто может прекратить', 'Kas var izbeigt'), x(`An owner or an administrator of ${ORG.name}`, `Владелец или администратор ${ORG.name}`, `${ORG.name} īpašnieks vai administrators`)],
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
    first: (basis?: string, open?: string): Row => ({
      keys: { agent: 'atlas', site: 'forum', role: 'member', version: '2.1', env: 'test', date: 'today', result: 'done' },
      cells: [
        day('14:12'),
        on(t.laptop, shopOrder.name, shopOrder.link),
        mono(REFS.forum.con),
        basisOf(decision, once, REFS.order.decision, basis),
        [mono(SHOP_ORDER.operation), { text: '', note: `${shopOrder.number}, ${shopOrder.total}` }],
        part(open ? { text: SHOP_ORDER.receipt, href: open } : { text: SHOP_ORDER.receipt, code: true }),
      ],
    }),
    room: (basis?: string, open?: string): Row => ({
      keys: { agent: 'atlas', site: 'hotel', role: 'guest', version: '2.1', env: 'test', date: 'today', result: 'done' },
      cells: [
        day('14:08'),
        on(t.laptop, SITES.hotel.name, SITES.hotel.link),
        mono(REFS.hotel.con),
        basisOf(decision, once, REFS.room.decision, basis),
        [mono(REFS.room.operation), { text: '', note: x(`room reserved, ${eur(29900)}`, `забронирован номер, ${eur(29900)}`, `rezervēts numurs, ${eur(29900)}`) }],
        part(open ? { text: REFS.room.receipt, href: open } : { text: REFS.room.receipt, code: true }),
      ],
    }),
    book: (open?: string, proof?: string): Row => ({
      keys: { agent: 'atlas', site: 'shop', role: 'buyer', version: '2.1', env: 'test', date: 'today', result: 'done' },
      cells: [
        day('14:05'),
        on(t.laptop, SITES.shop.name, SITES.shop.link),
        mono(REFS.shop.con),
        basisOf(decision, once, REFS.book.decision),
        [open ? { text: REFS.book.operation, href: open } : mono(REFS.book.operation), { text: '', note: x(`guidebook ordered, ${eur(REFS.book.sum)}`, `заказан путеводитель, ${eur(REFS.book.sum)}`, `pasūtīts ceļvedis, ${eur(REFS.book.sum)}`) }],
        part(proof ? { text: REFS.book.receipt, href: proof } : { text: REFS.book.receipt, code: true }),
      ],
    }),
    // Approved and not carried out: no seat was left. The receipt states that nothing was done.
    seat: (open?: string, proof?: string): Row => ({
      keys: { agent: 'atlas', site: 'air', role: 'traveler', version: '2.1', env: 'test', date: 'today', result: 'none' },
      cells: [
        day('13:25'),
        on(t.laptop, airline.name, airline.link),
        mono(REFS.air.con),
        basisOf(decision, once, REFS.seat.decision),
        [open ? { text: IDS.lostSeat, href: open } : mono(IDS.lostSeat), { text: '', note: x(`flight for ${eur(19900)} not booked, nothing charged`, `рейс за ${eur(19900)} не забронирован, ничего не списано`, `lidojums par ${eur(19900)} nav rezervēts, nekas nav iekasēts`) }],
        part(proof ? { text: REFS.seat.receipt, href: proof } : { text: REFS.seat.receipt, code: true }),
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
    hold: (operation = OPS_IDS.hotel, at = '11:58'): Row => ({
      cells: [
        day(at, 30),
        on(t.laptop, SITES.hotel.name, SITES.hotel.link),
        mono(REFS.hotel.con),
        basisOf(grant, x('search, reserve', 'поиск, бронирование', 'meklēšana, rezervēšana'), REFS.hotel.grant),
        [mono(operation), { text: '', note: x('room requested, not carried out', 'запрос номера, не выполнен', 'numura pieprasījums, nav izpildīts') }],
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
    // The end of one connection alone, by the owner.
    ended: (id: SiteId, end: { at: string; id: string } = ALONE[id]): Row => ({
      cells: [
        day(end.at, 30),
        { text: PEOPLE.owner, note: x('the owner', 'владелец', 'īpašnieks') },
        mono(REFS[id].con),
        basisOf(decision, x('for good', 'навсегда', 'uz visiem laikiem'), end.id),
        x('Connection ended', 'Подключение прекращено', 'Savienojums izbeigts'),
        t.none,
      ],
    }),
    // The move to another issuer, accepted by the service, and the grant the owner gave again there.
    accepted: (id: 'hotel' | 'shop'): Row => ({
      cells: [
        id === 'hotel' ? day('14:27') : day('09:07', 30),
        SITES[id].name,
        mono(REFS[id].con),
        x('The move to another issuer', 'Перенос к другому эмитенту', 'Pārcelšana pie cita emitenta'),
        { text: x('New issuer accepted', 'Новый эмитент принят', 'Jaunais emitents pieņemts'), note: x('you gave the grant again that day', 'в тот же день вы снова выдали поручение', 'tajā pašā dienā jūs pilnvarojumu piešķīrāt vēlreiz') },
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
        day(SESSION.since),
        on(t.laptop, SITES.forum.name, SITES.forum.link),
        mono(REFS.forum.con),
        x('The connection: a sign-in needs no grant', 'Подключение: для входа поручение не нужно', 'Savienojums: pierakstīšanās pilnvarojumu neprasa'),
        open ? { text: x('None: a sign-in', 'Нет: только вход', 'Nav: tikai pierakstīšanās'), href: open } : x('None: a sign-in', 'Нет: только вход', 'Nav: tikai pierakstīšanās'),
        t.none,
      ],
    }),
    search: (): Row => ({
      keys: { agent: 'atlas', site: 'hotel', role: 'guest', version: '2.1', env: 'test', date: 'week', result: 'done' },
      cells: [
        day('09:38', 28),
        on(t.laptop, SITES.hotel.name, SITES.hotel.link),
        mono(REFS.hotel.con),
        basisOf(decision, once, REFS.search),
        [mono('op_5a2f9c1e'), { text: '', note: x('rooms searched', 'поиск номеров', 'meklēti numuri') }],
        noReceipt,
      ],
    }),
    order: (basis?: string): Row => ({
      keys: { agent: 'atlas', site: 'shop', role: 'buyer', version: '2.1', env: 'test', date: 'week', result: 'done' },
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
  const counted = x('10 actions, 27 to 29 Dec 2026', '10 действий, 27–29 декабря 2026', '10 darbības, 2026. gada 27.–29. decembris');
  const agreedTerms = x('Terms you agreed to', 'Согласованные условия', 'Saskaņotie noteikumi');
  const firstTerms = x('Revision 1', 'Версия условий 1', '1. noteikumu versija');
  // What stands behind one receipt, from the installation to the acknowledgment. Every reference is of that operation alone.
  const chain = (of: { place: { name: string; domain: string; link: string }; con: string; decision: string; decided: string; grant: Cell[]; version: string; terms: Rows; operation: string; fact: string; read: string; receipt: string; acked: string; why?: string; acts: AppSpec['acts'] }): AppSpec => ({
    title: x('What stands behind this receipt', 'Что стоит за этой квитанцией', 'Kas stāv aiz šīs kvīts'),
    crumb: of.receipt,
    lead: of.why ?? x(
      `Your one-time decision at ${of.decided} EET allowed this, not the standing grant.`,
      `Это разрешило ваше разовое решение в ${of.decided} EET, а не постоянное поручение.`,
      `To atļāva jūsu vienreizējais lēmums ${of.decided} EET, nevis pastāvīgais pilnvarojums.`,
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
  // The history of one service after its connection alone ended: the end stands first, and leads to what the service confirmed.
  // after: the same after the move to another issuer: the services still active then, and the list that shows them.
  const over = (id: SiteId, caption: string, before: Row[], after?: { left: SiteId[]; list: string }): AppSpec => {
    const { name } = SITES[id];
    const { at, done } = after ? MOVED : ALONE[id];
    const [one, two] = (after?.left ?? []).map((each) => SITES[each].name);
    return {
      title: x('History of an ended connection', 'История прекращённого подключения', 'Izbeigta savienojuma vēsture'),
      crumb: name,
      path: after && { section: after.list },
      lead: !after
        ? x(
            `You ended the connection of Atlas with ${name}. The three others stay active.`,
            `Вы прекратили подключение Atlas к ${name}. Три других остаются активными.`,
            `Jūs izbeidzāt Atlas savienojumu ar ${name}. Pārējie trīs paliek aktīvi.`,
          )
        : two
          ? x(
              `You ended the connection of Atlas with ${name} after the move to another issuer. ${one} and ${two} stay active.`,
              `Вы прекратили подключение Atlas к ${name} после переноса к другому эмитенту. ${one} и ${two} остаются активными.`,
              `Jūs izbeidzāt Atlas savienojumu ar ${name} pēc pārcelšanas pie cita emitenta. ${one} un ${two} paliek aktīvi.`,
            )
          : x(
              `You ended the connection of Atlas with ${name} after the move to another issuer. Only ${one} stays active.`,
              `Вы прекратили подключение Atlas к ${name} после переноса к другому эмитенту. Активным остаётся только ${one}.`,
              `Jūs izbeidzāt Atlas savienojumu ar ${name} pēc pārcelšanas pie cita emitenta. Aktīvs paliek tikai ${one}.`,
            ),
      marks: [
        [connection, ring(t.ended, 'over', day(at, 30))],
        [x(`Checked at ${name}`, `Проверено: ${name}`, `Pārbaudīts: ${name}`), ring(x('It refuses Atlas', 'Отказывает Atlas', 'Atsaka Atlas'), 'held', `${done} EET`)],
      ],
      blocks: [{ kind: 'table', caption, head, rows: [rows.ended(id, after && { at, id: MOVED.id[id] }), ...before] }],
      acts: after ? { connections: { text: t.toConnections, kind: 'quiet' } } : { status: { text: x('What the service confirmed', 'Что подтвердил сервис', 'Ko pakalpojums apstiprināja'), kind: 'quiet' } },
    };
  };
  // The connection of the forum through the move to another issuer, and through its end after that move. declined: the branch where Paper Lantern did not accept the new issuer.
  const twoIssuers = (ended: boolean, declined: boolean): AppSpec => ({
    title: ended ? x('History of an ended connection', 'История прекращённого подключения', 'Izbeigta savienojuma vēsture') : x('One member, two issuers', 'Один участник, два эмитента', 'Viens dalībnieks, divi emitenti'),
    crumb: SITES.forum.name,
    path: { section: `D13-CONNECTIONS/moved${declined ? '-declined' : ''}${ended ? '-forum-ended' : ''}` },
    lead: ended
      ? x(
          'You ended the connection of Atlas with Quay Forum after the move to another issuer. No version of it is active.',
          'Вы прекратили подключение Atlas к Quay Forum после переноса к другому эмитенту. Ни одна его версия не активна.',
          'Jūs izbeidzāt Atlas savienojumu ar Quay Forum pēc pārcelšanas pie cita emitenta. Neviena tā versija nav aktīva.',
        )
      : x(
          'You moved Atlas to another issuer. Quay Forum kept member-42 and its history; you gave its rights again for the new version.',
          'Вы перенесли Atlas к другому эмитенту. Quay Forum сохранил member-42 и его историю; права для новой версии вы выдали снова.',
          'Jūs pārcēlāt Atlas pie cita emitenta. Quay Forum saglabāja member-42 un tā vēsturi; tiesības jaunajai versijai jūs piešķīrāt vēlreiz.',
        ),
    marks: [
      [x('Version 2', 'Версия 2', 'Versija 2'), ring(t.ended, 'over', day('14:24'))],
      [x('Version 3', 'Версия 3', 'Versija 3'), ended ? ring(t.ended, 'over', day(MOVED.at, 30)) : ring(t.active, 'lit', x('from the same minute', 'с той же минуты', 'no tās pašas minūtes'))],
      ...(ended ? [[x('Checked at Quay Forum', 'Проверено: Quay Forum', 'Pārbaudīts: Quay Forum'), ring(x('It refuses Atlas', 'Отказывает Atlas', 'Atsaka Atlas'), 'held', `${MOVED.done} EET`)] as [string, Cell]] : []),
    ],
    blocks: [
      {
        kind: 'history',
        items: [
          { time: REGISTERED(locale), who: SITES.forum.name, what: x('Registered member-42. Connection version 1.', 'Зарегистрировал member-42. Версия подключения 1.', 'Reģistrēja member-42. Savienojuma versija 1.') },
          { time: day('09:40', 28), who: SITES.forum.name, what: x('Added its shop to the connection. Version 2.', 'Добавил к подключению свой магазин. Версия 2.', 'Pievienoja savienojumam savu veikalu. Versija 2.') },
          { time: day('14:24'), who: SITES.forum.name, what: x('Accepted the new issuer. Version 2 ended, version 3 began.', 'Принял нового эмитента. Версия 2 прекращена, началась версия 3.', 'Pieņēma jauno emitentu. Versija 2 izbeigta, sākās versija 3.') },
          { time: day('14:24'), who: PEOPLE.owner, what: x('Gave reading and drafts again, for version 3.', 'Снова выдал чтение и черновики, для версии 3.', 'Vēlreiz piešķīra lasīšanu un melnrakstus versijai 3.') },
          ...(ended
            ? [
                { time: day(MOVED.at, 30), who: PEOPLE.owner, what: x(`Ended the connection. Version 3 ended, record ${MOVED.id.forum}.`, `Прекратил подключение. Версия 3 прекращена, запись ${MOVED.id.forum}.`, `Izbeidza savienojumu. Versija 3 izbeigta, ieraksts ${MOVED.id.forum}.`) },
                { time: day(MOVED.done, 30), who: 'PactLatch', what: x('Checked Quay Forum: it refuses member-42.', 'Проверил Quay Forum: он отказывает member-42.', 'Pārbaudīja Quay Forum: tas atsaka member-42.') },
              ]
            : []),
        ],
      },
      {
        kind: 'facts',
        rows: [
          [x('Issuer', 'Эмитент', 'Emitents'), [mono(ORG_IDP), { text: '', note: x('before: pactlatch.example', 'раньше: pactlatch.example', 'iepriekš: pactlatch.example') }]],
          [x('Reading and drafts', 'Чтение и черновики', 'Lasīšana un melnraksti'), ended ? ring(x('Ended with the connection', 'Прекращены с подключением', 'Izbeigti ar savienojumu'), 'over') : ring(x('Given again', 'Выданы снова', 'Piešķirti vēlreiz'), 'lit', x('29 Dec 2026', '29 декабря 2026', '2026. gada 29. decembrī'))],
          [x('The order right', 'Право заказывать', 'Tiesības pasūtīt'), ring(x('Not given again', 'Снова не выдано', 'Nav piešķirtas vēlreiz'), 'open', ended ? undefined : x('it needs a new decision', 'нужно новое решение', 'vajadzīgs jauns lēmums'))],
          [x('Results and receipts', 'Результаты и квитанции', 'Rezultāti un kvītis'), ring(x('Readable as before', 'Доступны как раньше', 'Lasāmi kā līdz šim'), 'held')],
          [
            x('The other services', 'Другие сервисы', 'Citi pakalpojumi'),
            declined
              ? x('Hotel Linden is active. Paper Lantern declined the move: no access there.', 'Hotel Linden активен. Paper Lantern отказался от переноса: доступа там нет.', 'Hotel Linden ir aktīvs. Paper Lantern atteicās no pārcelšanas: tur piekļuves nav.')
              : x('Hotel Linden and Paper Lantern accepted the move and are active', 'Hotel Linden и Paper Lantern приняли перенос и активны', 'Hotel Linden un Paper Lantern pieņēma pārcelšanu un ir aktīvi'),
          ],
        ],
      },
    ],
    acts: ended
      ? { status: { text: x('What the service confirmed', 'Что подтвердил сервис', 'Ko pakalpojums apstiprināja'), kind: 'quiet' } }
      : { migration: { text: x('Open the move', 'Открыть перенос', 'Atvērt pārcelšanu'), kind: 'quiet' } },
  });
  const hotelMoved = x('4 entries at Hotel Linden, 28 to 30 Dec 2026', '4 записи в Hotel Linden, 28–30 декабря 2026', '4 ieraksti Hotel Linden, 2026. gada 28.–30. decembris');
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
            rows.first(w.to('first-basis'), w.to('open-order-receipt')),
            rows.room(w.to('room-basis'), w.to('open-room-receipt')),
            rows.book(w.to('open-book'), w.to('open-book-receipt')),
            rows.seat(w.to('open-lost'), w.to('open-lost-receipt')),
            rows.draft(w.to('draft-basis')),
            rows.signin(w.to('sign-in')),
            rows.fare(w.to('fare-basis')),
            rows.search(),
            rows.order(w.to('order-basis')),
          ],
        },
      ],
      acts: {
        filter: { text: x('Filter', 'Фильтр', 'Filtrēt'), kind: 'quiet' },
        profiles: { text: x('Profile changes at the forum', 'Изменения профиля Quay Forum', 'Quay Forum profilu izmaiņas'), kind: 'plain' },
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
          caption: x('12 entries, 27 to 30 Dec 2026', '12 записей, 27–30 декабря 2026', '12 ieraksti, 2026. gada 27.–30. decembris'),
          head,
          rows: [rows.revoked(), rows.hold(), rows.flight(), rows.first(), rows.room(), rows.book(), rows.seat(), rows.draft(), rows.signin(), rows.fare(), rows.search(), rows.order()],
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
        acked: '14:15',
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
        grant: [mono(REFS.order.grant), shopOrder.grant, x(`${shopOrder.total} used, ${eur(SHOP_ORDER.limit - SHOP_ORDER.price - SHOP_ORDER.shipping)} left. The shop wants the owner to confirm the first order`, `Использовано ${shopOrder.total}, осталось ${eur(SHOP_ORDER.limit - SHOP_ORDER.price - SHOP_ORDER.shipping)}. Первый заказ магазин просит подтвердить владельца`, `Izmantoti ${shopOrder.total}, atlikuši ${eur(SHOP_ORDER.limit - SHOP_ORDER.price - SHOP_ORDER.shipping)}. Pirmo pasūtījumu veikals lūdz apstiprināt īpašniekam`)],
        version: x('The terms as asked', 'Условия без изменений', 'Noteikumi, kā prasīts'),
        terms: [
          [x('Item', 'Товар', 'Prece'), shopOrder.item],
          [agreedTerms, x(`${shopOrder.total}: ${eur(SHOP_ORDER.price)} and shipping ${eur(SHOP_ORDER.shipping)}`, `${shopOrder.total}: ${eur(SHOP_ORDER.price)} и доставка ${eur(SHOP_ORDER.shipping)}`, `${shopOrder.total}: ${eur(SHOP_ORDER.price)} un piegāde ${eur(SHOP_ORDER.shipping)}`)],
        ],
        operation: SHOP_ORDER.operation,
        fact: `${shopOrder.number}, ${shopOrder.paid}`,
        read: '14:13',
        receipt: SHOP_ORDER.receipt,
        acked: '14:15',
        why: x(
          'Your decision at 14:12 EET allowed this. The order counts in the grant for the shop of the forum.',
          'Это разрешило ваше решение в 14:12 EET. Заказ засчитан в поручение для магазина форума.',
          'To atļāva jūsu lēmums 14:12 EET. Pasūtījums ieskaitīts foruma veikala pilnvarojumā.',
        ),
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
        'The history as of 29 Dec 2026, 14:13 EET. The flight has no receipt until ticketing answers.',
        'История на 29 декабря 2026, 14:13 EET. Квитанции за рейс нет, пока не ответит система билетов.',
        'Vēsture uz 2026. gada 29. decembri, 14:13 EET. Lidojumam nav kvīts, līdz atbildēs biļešu sistēma.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('The flight, from three systems of Linnet Air', 'Рейс по трём системам Linnet Air', 'Lidojums trijās Linnet Air sistēmās'),
          head: [x('Stage', 'Этап', 'Posms'), x('State', 'Состояние', 'Stāvoklis'), x('System of record', 'Система учёта', 'Uzskaites sistēma'), x('Read', 'Прочитано', 'Nolasīts')],
          rows: [
            { cells: [d.stages.booking, mark(d.stages.held), d.stages.record.booking, '14:13 EET'] },
            { cells: [d.stages.payment, mark(d.stages.paid), d.stages.record.payment, '14:13 EET'] },
            { cells: [d.stages.ticket, mark(d.stages.ticket_unknown), d.stages.record.ticket, x('asked 14:13 EET', 'запрос в 14:13 EET', 'jautāts 14:13 EET')] },
          ],
        },
        { kind: 'table', caption: counted, head, rows: [rows.unticketed(w.to('stages')), rows.first(), rows.room(), rows.book(), rows.seat(), rows.draft(), rows.signin(), rows.fare(), rows.search(), rows.order()] },
      ],
      events: { operator: x('The operator opens the flight', 'Рейс открывает оператор', 'Lidojumu atver operators'), ticketed: x('Ticketing confirms the ticket', 'Билет подтверждён', 'Biļete ir apstiprināta') },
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
            { time: day('14:24'), who: SITES.forum.name, what: x('Accepted the new issuer. Connection version 3. The order right was not given again.', 'Принял нового эмитента. Версия подключения 3. Право заказывать снова не выдано.', 'Pieņēma jauno emitentu. Savienojuma versija 3. Tiesības pasūtīt netika piešķirtas vēlreiz.') },
            { time: day('14:32', 31), who: SITES.forum.name, what: x('Limited the connection to L2. Connection version 4. New orders are refused.', 'Ограничил подключение до L2. Версия подключения 4. Новые заказы отклоняются.', 'Ierobežoja savienojumu līdz L2. Savienojuma versija 4. Jauni pasūtījumi tiek noraidīti.') },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [connection, [mono(REFS.forum.con), mono(SITES.forum.link)]],
            [x('The order right', 'Право заказывать', 'Tiesības pasūtīt'), ring(x('Not in force since the change of issuer. It needs a new decision of yours.', 'Не действует с момента смены эмитента. Нужно ваше новое решение.', 'Nav spēkā kopš emitenta maiņas. Vajadzīgs jūsu jauns lēmums.'), 'open')],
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
            step(connection, ring(x('Signed in', 'Вход выполнен', 'Pierakstījies'), 'held'), [[x('Name there', 'Имя там', 'Vārds tur'), mono(SITES.forum.link)], [id, mono(REFS.forum.con)], [when, day(SESSION.since)]]),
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
    'ended-forum': () => over('forum', x('4 entries at Quay Forum, 29 to 30 Dec 2026', '4 записи на Quay Forum, 29–30 декабря 2026', '4 ieraksti Quay Forum, 2026. gada 29.–30. decembris'), [rows.first(), rows.draft(), rows.signin()]),
    'ended-hotel': () => over('hotel', x('4 entries at Hotel Linden, 28 to 30 Dec 2026', '4 записи в Hotel Linden, 28–30 декабря 2026', '4 ieraksti Hotel Linden, 2026. gada 28.–30. decembris'), [rows.hold(HOLD.operation, HOLD.at), rows.room(), rows.search()]),
    'ended-shop': () => over('shop', x('3 entries at Paper Lantern, 27 to 30 Dec 2026', '3 записи в Paper Lantern, 27–30 декабря 2026', '3 ieraksti Paper Lantern, 2026. gada 27.–30. decembris'), [rows.book(), rows.order()]),
    moved: () => twoIssuers(false, false),
    'moved-declined': () => twoIssuers(false, true),
    'ended-forum-moved': () => twoIssuers(true, false),
    'ended-forum-declined': () => twoIssuers(true, true),
    'ended-hotel-moved': () => over('hotel', hotelMoved, [rows.accepted('hotel'), rows.room(), rows.search()], { left: ['forum', 'shop'], list: 'D13-CONNECTIONS/moved-hotel-ended' }),
    'ended-hotel-declined': () => over('hotel', hotelMoved, [rows.accepted('hotel'), rows.room(), rows.search()], { left: ['forum'], list: 'D13-CONNECTIONS/moved-declined-hotel-ended' }),
    'ended-shop-moved': () => over('shop', x('4 entries at Paper Lantern, 27 to 30 Dec 2026', '4 записи в Paper Lantern, 27–30 декабря 2026', '4 ieraksti Paper Lantern, 2026. gada 27.–30. decembris'), [rows.accepted('shop'), rows.book(), rows.order()], { left: ['forum', 'hotel'], list: 'D13-CONNECTIONS/moved-shop-ended' }),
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
            ['version', x('Version', 'Версия', 'Versija'), [['2.1', '2.1']]],
            ['env', t.environment, [['test', t.test], ['live', t.live]]],
            ['date', x('Date', 'Дата', 'Datums'), [['today', x('Today', 'Сегодня', 'Šodien')], ['week', x('Earlier this week', 'Ранее на этой неделе', 'Agrāk šonedēļ')]]],
            ['result', x('Result', 'Результат', 'Rezultāts'), [['done', x('Done', 'Выполнено', 'Izpildīts')], ['none', x('Not carried out', 'Не выполнено', 'Nav izpildīts')], ['signed-in', x('Sign-in only', 'Только вход', 'Tikai pierakstīšanās')], ['refused', x('Refused', 'Отказано', 'Atteikts')]]],
          ],
          { site: 'forum', date: 'today' },
          w.to('clear'),
          {
            title: x('No action matches', 'Ни одно действие не подходит', 'Neviena darbība neatbilst'),
            text: x('Clear the filters to see all 10 actions.', 'Сбросьте фильтры, чтобы увидеть все 10 действий.', 'Notīriet filtrus, lai redzētu visas 10 darbības.'),
          },
        ),
        { kind: 'table', caption: title, head, rows: [rows.flight(), rows.first(), rows.room(), rows.book(), rows.seat(), rows.draft(), rows.signin(), rows.fare(), rows.search(), rows.order()] },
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
  const shopOrder = deal(locale).shopOrder;
  const ordersLeft = eur(SHOP_ORDER.limit - SHOP_ORDER.price - SHOP_ORDER.shipping);
  const left = eur(airline.limit - SPENT);
  const limit = eur(airline.limit);
  const forGood = (id: SiteId) => x(`Access of ${SITES[id].link} ends for good`, `Доступ ${SITES[id].link} прекращается навсегда`, `${SITES[id].link} piekļuve beidzas uz visiem laikiem`);
  const notRecalled = x('Not canceled: only Hotel Linden can cancel what it already holds', 'Не отменяется: отменить то, что уже у Hotel Linden, может только он сам', 'Netiek atcelts: to, kas jau ir Hotel Linden, var atcelt tikai tas pats');
  const sentLabel = x('Already sent', 'Уже отправлено', 'Jau nosūtīts');
  const notCanceled = x('Not canceled: the hotel decides', 'Не отменяется: решает отель', 'Netiek atcelta: lemj viesnīca');
  const airEnds = x('Its grant ends at PactLatch at once. It holds no account of Atlas and has nothing to confirm.', 'Поручение прекращается в PactLatch сразу. Аккаунта Atlas там нет, подтверждать нечего.', 'Pilnvarojums beidzas PactLatch uzreiz. Atlas konta tur nav, nav ko apstiprināt.');
  const noneOpen = x('Nothing: no request is open', 'Ничего: открытых запросов нет', 'Nekas: atvērtu pieprasījumu nav');
  const notYet = (note?: string): Cell => ring(x('Not confirmed yet', 'Пока не подтверждено', 'Vēl nav apstiprināts'), 'open', note);
  const verified = (time: string): Cell => ring(x('Verified', 'Проверено', 'Pārbaudīts'), 'held', x(`check at the site, ${time} EET`, `проверка на сайте, ${time} EET`, `pārbaude vietnē, ${time} EET`));
  // What Atlas may do at each service, in the words every list of this screen uses. The forum holds two grants: the threads, and orders in its shop.
  const may = {
    threads: x('Read threads, write drafts', 'Читать темы, писать черновики', 'Lasīt tēmas, rakstīt melnrakstus'),
    orders: x(`Order up to ${eur(SHOP_ORDER.limit)} in total`, `Заказывать всего до ${eur(SHOP_ORDER.limit)}`, `Pasūtīt kopā līdz ${eur(SHOP_ORDER.limit)}`),
    hotel: x(`Search rooms, reserve a stay: ${t.oneStay}`, `Искать номера, бронировать проживание: ${t.oneStay}`, `Meklēt numurus, rezervēt uzturēšanos: ${t.oneStay}`),
    shop: x(`Browse the catalog, order up to ${eur(5000)} in total`, `Смотреть каталог, заказывать всего до ${eur(5000)}`, `Skatīt katalogu, pasūtīt kopā līdz ${eur(5000)}`),
    air: x(`Book flights up to ${limit} in total`, `Бронировать рейсы всего до ${limit}`, `Rezervēt lidojumus kopā līdz ${limit}`),
  };
  const inForum = x(`${may.threads}. In its shop: order up to ${eur(SHOP_ORDER.limit)} in total`, `${may.threads}. В его магазине: заказывать всего до ${eur(SHOP_ORDER.limit)}`, `${may.threads}. Tā veikalā: pasūtīt kopā līdz ${eur(SHOP_ORDER.limit)}`);
  // What revoking the agent touches: the services, what was sent and cannot be recalled, what stays.
  const touched = (finished?: string): Block[] => [
    {
      kind: 'table',
      caption: x('4 services lose Atlas', '4 сервиса теряют Atlas', '4 pakalpojumi zaudē Atlas'),
      head: [t.service, x('Name there', 'Имя там', 'Vārds tur'), x('What ends', 'Что прекращается', 'Kas beidzas'), x('Confirmation', 'Подтверждение', 'Apstiprinājums')],
      rows: [
        ...SITE_IDS.map((id): Row => ({
          cells: [
            { text: SITES[id].name, note: SITES[id].domain },
            mono(SITES[id].link),
            { text: x('Sign-in and every right:', 'Вход и все права:', 'Pierakstīšanās un visas tiesības:'), note: id === 'forum' ? inForum : may[id] },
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
        [x('Finished', 'Завершено', 'Pabeigts'), [x('9 operations since 27 Dec 2026: the results and 8 receipts stay', '9 операций с 27 декабря 2026: результаты и 8 квитанций остаются', '9 operācijas kopš 2026. gada 27. decembra: rezultāti un 8 kvītis paliek'), ...(finished ? [{ text: x('Open the history', 'Открыть историю', 'Atvērt vēsturi'), href: finished }] : [])]],
        [x('Also ends', 'Также прекращается', 'Beidzas arī'), x('The keys of Laptop and Server', 'Ключи установок «Ноутбук» и «Сервер»', 'Instalāciju «Klēpjdators» un «Serveris» atslēgas')],
        [x('Your own accounts', 'Ваши собственные аккаунты', 'Jūsu paša konti'), x('Not touched', 'Не затронуты', 'Nav skarti')],
      ],
    },
  ];
  // Stopping Atlas at one service: the same steps for each of the three, with the moments of that service alone.
  // moved: the same step after the move to another issuer, with the services that stay active then: where the shop declined the move, it is not among them.
  const cut = (id: SiteId, moved?: SiteId[]) => {
    const { name, link } = SITES[id];
    const { at, done } = moved ? MOVED : ALONE[id];
    const record = moved ? MOVED.id[id] : ALONE[id].id;
    // The request on its way to the hotel left later that morning, so after the move nothing is open there.
    const hotel = id === 'hotel' && !moved;
    const inside = id === 'forum' ? 'на' : 'в';
    const does = id === 'forum' ? (moved ? may.threads : inForum) : may[id];
    const keep = x('Keep the connection', 'Оставить подключение', 'Paturēt savienojumu');
    const revokeIt = x(`Revoke at ${name}`, `Отозвать ${inside} ${name}`, `Atsaukt pie ${name}`);
    const nothingSent = x('Nothing: no request is open there', 'Ничего: открытых запросов там нет', 'Nekas: atvērtu pieprasījumu tur nav');
    const branch = moved && (id === 'shop' || moved.includes('shop') ? 'moved' : 'moved-declined');
    // The path of a page after the move: to the pages of its own branch, and to none once the access is stopped and they would still show it.
    const before: AppSpec['path'] = branch && { section: `D13-CONNECTIONS/${branch}`, crumb: `D10-AGENT/${branch}` };
    const stopped: AppSpec['path'] = branch && { section: false, crumb: false };
    const others = moved ? moved.map((each) => SITES[each].name).join(', ') : PLACE_IDS.filter((each) => each !== id).map((each) => PLACES[each].name).join(', ');
    const stay: Cell[] = moved ? moved.map((each) => ({ text: SITES[each].name, note: each === 'forum' ? may.threads : may[each] })) : [others];
    const stays: Rows = moved ? [[x('Not touched', 'Не затронуто', 'Netiek skarts'), stay]] : [];
    const history = { text: x('History of this connection', 'История этого подключения', 'Šī savienojuma vēsture'), kind: 'quiet' as const };
    const title = x(`Atlas at ${name}`, `Atlas ${inside} ${name}`, `Atlas pakalpojumā ${name}`);
    const back = x(`Back to ${name}`, `Назад к ${name}`, `Atpakaļ pie ${name}`);
    const checked = x(`${name} was checked`, `${name}: проверка пройдена`, `${name}: pārbaude izturēta`);
    const sentRow: Rows[number] = [sentLabel, hotel ? [t.hold, { text: day(HOLD.at, 30), note: x('its outcome is not known yet', 'исход пока неизвестен', 'iznākums vēl nav zināms') }, ring(notCanceled, 'open')] : nothingSent];
    const touches: Block[] = [
      {
        kind: 'facts',
        rows: [
          [x('What ends', 'Что прекращается', 'Kas beidzas'), [mono(link), x(`Sign-in at ${name}. ${does}`, `Вход ${inside} ${name}. ${does}`, `Pierakstīšanās pakalpojumā ${name}. ${does}`)]],
          sentRow,
          [x('Confirmation', 'Подтверждение', 'Apstiprinājums'), x(`${name} confirms on its own, after a notice from PactLatch`, `${name} подтверждает сам, после уведомления от PactLatch`, `${name} apstiprina pats, pēc PactLatch paziņojuma`)],
          [x('Not touched', 'Не затронуто', 'Netiek skarts'), [...stay, x('the keys of Laptop and Server', 'ключи установок «Ноутбук» и «Сервер»', 'instalāciju «Klēpjdators» un «Serveris» atslēgas'), x(`your own account at ${name}`, `ваш собственный аккаунт ${inside} ${name}`, `jūsu paša konts pakalpojumā ${name}`)]],
          [t.history, t.kept],
        ],
      },
    ];
    // The three results that are never one, up to the moment of the page.
    const stages = (confirmed: Cell): Block => ({
      kind: 'parts',
      items: [
        { title: x('Stopped by PactLatch', 'Остановлено в PactLatch', 'Apturējis PactLatch'), status: ring(x('Done', 'Выполнено', 'Izpildīts'), 'held', `${at} EET`), by: does },
        {
          title: x(`Confirmed by ${name}`, `Подтверждено: ${name}`, `Apstiprinājis ${name}`),
          status: confirmed,
          by: moved ? x(`The notice is on its way. Until ${name} confirms, it may still accept new actions.`, `Уведомление в пути. Пока ${name} не подтвердит, он ещё может принимать новые действия.`, `Paziņojums ir ceļā. Kamēr ${name} neapstiprina, tas vēl var pieņemt jaunas darbības.`) : {
            forum: x('The notice is on its way. Until the forum confirms, it may still accept new actions.', 'Уведомление в пути. Пока форум не подтвердит, он ещё может принимать новые действия.', 'Paziņojums ir ceļā. Kamēr forums neapstiprina, tas vēl var pieņemt jaunas darbības.'),
            hotel: x(`It stored the notice at ${at} EET. Until it confirms, it may still accept new actions.`, `Он сохранил уведомление в ${at} EET. Пока он не подтвердит, он ещё может принимать новые действия.`, `Tas saglabāja paziņojumu plkst. ${at} EET. Kamēr tas neapstiprina, tas vēl var pieņemt jaunas darbības.`),
            shop: x('It does not answer and may still accept new actions. The notice is sent again when it returns.', 'Он не отвечает и ещё может принимать новые действия. Уведомление отправится снова, когда он вернётся.', 'Tas neatbild un vēl var pieņemt jaunas darbības. Paziņojums tiks nosūtīts vēlreiz, kad tas atgriezīsies.'),
          }[id],
        },
        hotel
          ? { title: sentLabel, status: ring(t.unknown, 'open', x(`sent ${HOLD.at} EET`, `отправлено в ${HOLD.at} EET`, `nosūtīts ${HOLD.at} EET`)), by: t.hold, rows: [[x('Request', 'Запрос', 'Pieprasījums'), { text: x('Open it', 'Открыть', 'Atvērt'), href: w.to('sent') }]] }
          : { title: sentLabel, status: ring(t.nothing, 'held'), by: x('No request is open there.', 'Открытых запросов там нет.', 'Atvērtu pieprasījumu tur nav.') },
      ],
    });
    // What the end of the grant alone takes away, where a grant lets Atlas spend.
    const leftNow = id === 'forum' ? x(`${ordersLeft} of ${eur(SHOP_ORDER.limit)}`, `${ordersLeft} из ${eur(SHOP_ORDER.limit)}`, `${ordersLeft} no ${eur(SHOP_ORDER.limit)}`) : hotel ? t.oneStay : x(`${eur(3150)} of ${eur(5000)}`, `${eur(3150)} из ${eur(5000)}`, `${eur(3150)} no ${eur(5000)}`);
    const big = (text: string) => `${text[0]!.toUpperCase()}${text.slice(1)}`;
    // The grant that can be ended alone: at the forum it is the order right in its shop, and reading and drafts stay.
    const g = id === 'forum' ? { name: shopOrder.name, does: may.orders, ref: REFS.order.grant, inside: 'в', stays: x('Reading and drafts at the forum stay.', 'Чтение и черновики на форуме остаются.', 'Lasīšana un melnraksti forumā paliek.') } : { name, does, ref: REFS[id].grant, inside, stays: x('Atlas stays connected.', 'Atlas остаётся подключённым.', 'Atlas paliek savienots.') };
    return {
      scope: (): AppSpec => ({
        title: x(`What do you want to stop at ${name}?`, `Что остановить ${inside} ${name}?`, `Ko apturēt pakalpojumā ${name}?`),
        crumb,
        lead: x(
          `Atlas acts there as ${link}. Nothing is revoked on this page.`,
          `Atlas действует там как ${link}. На этой странице ничего не отзывается.`,
          `Atlas tur rīkojas kā ${link}. Šajā lapā nekas netiek atsaukts.`,
        ),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Open session', 'Открытый сеанс', 'Atvērtā sesija'), id === 'forum' ? x('1, Laptop', '1, «Ноутбук»', '1, «Klēpjdators»') : x('None now', 'Сейчас нет', 'Pašlaik nav')],
              [sentLabel, hotel ? [x('1 request, not taken back by a revocation', '1 запрос, отзыв его не возвращает', '1 pieprasījums, atsaukšana to neatceļ'), { text: day(HOLD.at, 30), note: t.hold }] : nothingSent],
            ],
          },
        ],
        acts: {
          continue: { text: x('The connection', 'Подключение', 'Savienojums'), kind: 'quiet', says: x(`${does}. All of it ends.`, `${does}. Всё это прекращается.`, `${does}. Tas viss beidzas.`) },
          ...(id === 'forum'
            ? { session: { text: x('The session', 'Сеанс', 'Sesija'), kind: 'quiet' as const, says: x('Atlas can sign in there again.', 'Atlas сможет войти там снова.', 'Atlas tur varēs pierakstīties vēlreiz.') }, orders: { text: x('The order right', 'Право заказывать', 'Tiesības pasūtīt'), kind: 'quiet' as const, says: x(`Only orders in the shop of the forum, ${ordersLeft} left. Reading and drafts stay.`, `Только заказы в магазине форума, осталось ${ordersLeft}. Чтение и черновики остаются.`, `Tikai pasūtījumi foruma veikalā, atlikuši ${ordersLeft}. Lasīšana un melnraksti paliek.`) } }
            : { grant: { text: x('The grant', 'Поручение', 'Pilnvarojums'), kind: 'quiet' as const, says: x('The connection stays; each action there then needs your decision.', 'Подключение остаётся; каждое действие там требует вашего решения.', 'Savienojums paliek; katrai darbībai tur vajadzīgs jūsu lēmums.') } }),
          cancel: { text: x('Stop nothing', 'Ничего не останавливать', 'Neko neapturēt'), kind: 'plain', says: t.unchanged },
        },
      }),
      preview: (): AppSpec => ({
        title: x(`What ends for Atlas at ${name}`, `Что прекращается у Atlas ${inside} ${name}`, `Kas Atlas beidzas pakalpojumā ${name}`),
        crumb,
        lead: x(
          `Atlas leaves ${name} and stays at its other services.`,
          `Atlas уходит из ${name} и остаётся в других своих сервисах.`,
          `Atlas aiziet no ${name} un paliek savos citos pakalpojumos.`,
        ),
        blocks: touches,
        acts: { confirm: { text: revokeIt, kind: 'ink' }, cancel: { text: keep, kind: 'quiet' } },
      }),
      confirm: (): AppSpec => ({
        title,
        crumb,
        path: before,
        blocks: touches,
        dialog: {
          title: x(`Revoke Atlas at ${name}?`, `Отозвать доступ Atlas ${inside} ${name}?`, `Atsaukt Atlas piekļuvi ${name}?`),
          text: x(
            'To let Atlas back in, you connect it again and decide on its rights anew.',
            'Чтобы вернуть Atlas, его нужно подключить снова и заново решить о его правах.',
            'Lai Atlas atgrieztos, tas jāpievieno vēlreiz un no jauna jālemj par tā tiesībām.',
          ),
          ends: [
            [name, x(`Access of ${link} ends`, `Доступ ${link} прекращается`, `${link} piekļuve beidzas`)],
            [sentLabel, hotel ? notRecalled : nothingSent],
            [others, moved?.length === 1 ? x('Not touched', 'Не затронут', 'Nav skarts') : x('Not touched', 'Не затронуты', 'Nav skarti')],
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
        title: x(`New actions at ${name} are stopped`, `Новые действия ${inside} ${name} остановлены`, `Jaunas darbības ${name} ir apturētas`),
        crumb,
        path: stopped,
        lead: x(
          `PactLatch refuses ${link} since ${day(at, 30)}. ${name} itself has not confirmed the end of access yet.`,
          `PactLatch отказывает ${link} с ${day(at, 30)}. Сам ${name} прекращение доступа пока не подтвердил.`,
          `PactLatch atsaka ${link} kopš ${day(at, 30)}. Pats ${name} piekļuves beigas vēl nav apstiprinājis.`,
        ),
        blocks: [stages(ring(x('Not yet', 'Ещё нет', 'Vēl nav'), 'open')), ...(stays.length ? [{ kind: 'facts' as const, rows: stays }] : [])],
        acts: moved ? undefined : { connections: { text: t.toConnections, kind: 'quiet' } },
        events: { verified: checked, ...(id === 'forum' || moved ? {} : { late: x('30 seconds pass in silence', '30 секунд без подтверждения', '30 sekundes bez apstiprinājuma') }) },
      }),
      overdue: (): AppSpec => ({
        title: x(`${name} is overdue`, `${name}: подтверждение просрочено`, `${name} kavējas ar apstiprinājumu`),
        crumb,
        lead: x(
          `You ended the connection on ${day(at, 30)}. PactLatch refuses ${link}; what ${name} still accepts is not known.`,
          `Вы прекратили подключение ${day(at, 30)}. PactLatch отказывает ${link}; что ещё принимает ${name}, неизвестно.`,
          `Jūs izbeidzāt savienojumu ${day(at, 30)}. PactLatch atsaka ${link}; ko ${name} vēl pieņem, nav zināms.`,
        ),
        blocks: [stages(ring(x('Overdue', 'Просрочено', 'Nokavēts'), 'alert', x(`since ${at}:30 EET`, `с ${at}:30 EET`, `kopš ${at}:30 EET`)))],
        acts: {
          ask: { text: x(`Ask ${name} again`, `Спросить ${name} снова`, `Vēlreiz jautāt ${name}`), kind: 'primary' },
          connections: { text: t.toConnections, kind: 'quiet' },
        },
      }),
      asking: (): AppSpec => ({
        title: x(`Asking ${name} again`, `Снова спрашиваем ${name}`, `Vēlreiz jautājam ${name}`),
        crumb,
        lead: x('The notice is sent again, then PactLatch checks. You can close this page: it goes on without you.', 'Уведомление отправляется снова, затем PactLatch проверяет. Страницу можно закрыть: всё продолжится без вас.', 'Paziņojums tiek nosūtīts vēlreiz, tad PactLatch pārbauda. Lapu var aizvērt: tas turpinās bez jums.'),
        blocks: [
          { kind: 'busy', text: x(`Waiting for the answer of ${name}.`, `Ждём ответа ${name}.`, `Gaidām ${name} atbildi.`), rows: 1 },
          {
            kind: 'facts',
            rows: [
              [x('Counts as a confirmation', 'Считается подтверждением', 'Skaitās kā apstiprinājums'), x(`A refusal of ${link} with the reason "revoked"`, `Отказ для ${link} с причиной «отозвано»`, `Atteikums ${link} ar iemeslu «atsaukts»`)],
              [x('Repeated there', 'Повторено там', 'Tur atkārtots'), x('No operation: only the notice', 'Ни одной операции: только уведомление', 'Neviena operācija: tikai paziņojums')],
            ],
          },
        ],
        acts: { back: { text: back, kind: 'plain' } },
        events: { done: checked, late: x('Still no confirmation', 'Подтверждения всё ещё нет', 'Apstiprinājuma joprojām nav') },
      }),
      ended: (): AppSpec => ({
        title: x(`Atlas has left ${name}`, `Atlas больше не ${inside} ${name}`, `Atlas vairs nav ${name}`),
        crumb,
        path: branch && { section: `D13-CONNECTIONS/${branch}-forum-ended`, crumb: false },
        lead: x(
          `PactLatch checked ${name} on ${day(done, 30)}, and it refused ${link} because of the revocation.`,
          `PactLatch проверил ${name} ${day(done, 30)}, и он отказал ${link} из-за отзыва.`,
          `PactLatch pārbaudīja ${name} ${day(done, 30)}, un tas atteica ${link} atsaukuma dēļ.`,
        ),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [name, ring(x('Verified', 'Проверено', 'Pārbaudīts'), 'held', x(`check at the site, ${done} EET`, `проверка на сайте, ${done} EET`, `pārbaude vietnē, ${done} EET`))],
              [x('Revoked by you', 'Отозвано вами', 'Jūsu atsaukts'), [day(at, 30), mono(record)]],
              [sentLabel, hotel ? [t.hold, ring(x('Not carried out', 'Не выполнен', 'Nav izpildīts'), 'held', x(`read ${done} EET`, `прочитано в ${done} EET`, `nolasīts ${done} EET`))] : nothingSent],
              [x('Still connected', 'Остаются подключены', 'Joprojām savienoti'), others],
              [t.history, t.kept],
            ],
          },
        ],
        acts: { activity: history, ...(id === 'forum' ? { connections: { text: t.toConnections, kind: 'plain' as const } } : {}) },
      }),
      grantAsked: (): AppSpec => ({
        title,
        crumb,
        blocks: [{ kind: 'facts', rows: [[x('Grant', 'Поручение', 'Pilnvarojums'), [g.name, g.does, mono(g.ref)]], [x('Left', 'Осталось', 'Atlicis'), big(leftNow)], sentRow] }],
        dialog: {
          title: x(`End only the grant at ${g.name}?`, `Прекратить только поручение ${g.inside} ${g.name}?`, `Izbeigt tikai pilnvarojumu pie ${g.name}?`),
          text: x(`${g.stays} PactLatch then sends nothing under this grant without your decision.`, `${g.stays} Без вашего решения PactLatch больше ничего не отправит по этому поручению.`, `${g.stays} Bez jūsu lēmuma PactLatch ar šo pilnvarojumu vairs neko nesūtīs.`),
          ends: [
            [big(leftNow), x('No longer available', 'Больше не доступно', 'Vairs nav pieejams')],
            [sentLabel, hotel ? notRecalled : nothingSent],
            [t.history, t.kept],
          ],
        },
        acts: {
          revoke: { text: x('End the grant', 'Прекратить поручение', 'Izbeigt pilnvarojumu'), kind: 'ink', says: x(`The grant ends at PactLatch now. ${g.name} then confirms on its own.`, `Поручение прекращается в PactLatch сейчас. Затем ${g.name} подтверждает сам.`, `Pilnvarojums PactLatch beidzas tagad. Pēc tam ${g.name} apstiprina pats.`) },
          cancel: { text: x('Keep the grant', 'Оставить поручение', 'Paturēt pilnvarojumu'), says: t.unchanged, focus: true },
        },
        events: { 'not-sent': silence(locale) },
      }),
      // The grant ended at PactLatch at its moment; whether the service ended it too is its own word, or not known yet.
      grantEnded: (confirmed = false): AppSpec => ({
        title: confirmed ? x(`The grant at ${g.name} is ended`, `Поручение ${g.inside} ${g.name} прекращено`, `Pilnvarojums pie ${g.name} ir izbeigts`) : x(`PactLatch ended the grant at ${g.name}`, `PactLatch прекратил поручение ${g.inside} ${g.name}`, `PactLatch izbeidza pilnvarojumu pie ${g.name}`),
        crumb,
        lead: confirmed
          ? x(`${g.stays} Anything under this grant now needs your decision.`, `${g.stays} Всё, что шло по этому поручению, теперь требует вашего решения.`, `${g.stays} Visam, ko aptvēra šis pilnvarojums, tagad vajadzīgs jūsu lēmums.`)
          : x(`${g.stays} ${g.name} has not confirmed the end of the grant yet.`, `${g.stays} ${g.name} пока не подтвердил прекращение поручения.`, `${g.stays} ${g.name} vēl nav apstiprinājis pilnvarojuma beigas.`),
        blocks: [
          {
            kind: 'facts',
            rows: [
              ['PactLatch', ring(x('Grant ended', 'Поручение прекращено', 'Pilnvarojums izbeigts'), 'held', day(at, 30))],
              [g.name, confirmed ? verified(done) : notYet(x(`told at ${at} EET`, `уведомлён в ${at} EET`, `paziņots ${at} EET`))],
              [x('What it allowed', 'Что оно разрешало', 'Ko tas atļāva'), [g.does, mono(g.ref)]],
              [sentLabel, hotel ? [t.hold, confirmed ? ring(x('Not carried out', 'Не выполнен', 'Nav izpildīts'), 'held', x(`read ${done} EET`, `прочитано в ${done} EET`, `nolasīts ${done} EET`)) : ring(t.unknown, 'open', x(`sent ${HOLD.at} EET`, `отправлено в ${HOLD.at} EET`, `nosūtīts ${HOLD.at} EET`))] : nothingSent],
              ...(confirmed ? [] : [[x('Its confirmation', 'Его подтверждение', 'Tā apstiprinājums'), x('Appears here and under Connections', 'Появится здесь и в разделе «Подключения»', 'Parādīsies šeit un sadaļā «Savienojumi»')] as Rows[number]]),
              [t.history, t.kept],
            ],
          },
        ],
        acts: hotel && !confirmed ? { reconcile: { text: x("Read the hotel's record", 'Прочитать запись отеля', 'Nolasīt viesnīcas ierakstu'), kind: 'primary' } } : { connections: { text: t.toConnections, kind: 'quiet' } },
        events: hotel || confirmed ? undefined : { verified: x('The shop was checked', 'Магазин проверен', 'Veikals pārbaudīts') },
      }),
      grantLost: () => silent(x(`Only the grant at ${g.name}, ${leftNow}`, `Только поручение ${g.inside} ${g.name}, ${leftNow}`, `Tikai pilnvarojums pie ${g.name}, ${leftNow}`)),
      lost: (): AppSpec => ({ path: before, ...silent(x(`Atlas at ${name}, ${link}`, `Atlas ${inside} ${name}, ${link}`, `Atlas pakalpojumā ${name}, ${link}`), id === 'forum' && Boolean(moved), stays) }),
    };
  };
  // The one session that is open: at the forum, from Laptop.
  const session = (status: Cell, more: Rows = []): Block => ({
    kind: 'facts',
    rows: [
      [t.service, SITES.forum.name],
      [x('Signed in from', 'Вход выполнен с', 'Pierakstījies no'), t.laptop],
      [x('Session', 'Сеанс', 'Sesija'), status],
      ...more,
    ],
  });
  const afterSession = (): AppSpec['acts'] => ({
    connection: { text: x('End the connection too', 'Прекратить подключение', 'Izbeigt arī savienojumu'), kind: 'quiet' },
    connections: { text: t.toConnections, kind: 'plain' },
  });
  // A revocation that got no answer. Whether it was recorded is not known, so nothing here says that access stopped.
  const silent = (what: string, moved = false, stays: Rows = []): AppSpec => ({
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
    blocks: [{ kind: 'facts', rows: [[x('What you asked to end', 'Что вы просили прекратить', 'Ko lūdzāt izbeigt'), what], ...stays, [standard(locale).error.trace, { text: trace(w.pair), code: true }]] }],
    acts: {
      revoke: { text: x('Send the revocation again', 'Отправить отзыв ещё раз', 'Nosūtīt atsaukumu vēlreiz'), kind: 'ink' },
      ...(moved ? { activity: { text: x('Open its history', 'Открыть историю', 'Atvērt vēsturi'), kind: 'quiet' as const } } : { connections: { text: x('Check the connections', 'Проверить подключения', 'Pārbaudīt savienojumus'), kind: 'quiet' as const } }),
    },
  });
  // Recording what was chosen: the page names that and nothing else.
  const recording = (what: Cell[], events: Record<string, string>): AppSpec => ({
    title: x('Recording the revocation', 'Записываем отзыв', 'Ieraksta atsaukšanu'),
    crumb,
    lead: x(
      'You can close this page: the revocation goes on, and its result stays under Connections.',
      'Страницу можно закрыть: отзыв продолжится, а его результат останется в разделе «Подключения».',
      'Lapu var aizvērt: atsaukšana turpināsies, un tās rezultāts paliks sadaļā «Savienojumi».',
    ),
    blocks: [
      { kind: 'busy', text: x('Writing the revision.', 'Записываем ревизию.', 'Ieraksta revīziju.'), rows: 0 },
      {
        kind: 'facts',
        rows: [
          [x('Being revoked', 'Отзывается', 'Tiek atsaukts'), what],
          [x('Recorded', 'Записано', 'Ierakstīts'), ring(x('Not yet', 'Ещё нет', 'Vēl nav'), 'open')],
        ],
      },
    ],
    acts: { connections: { text: t.toConnections, kind: 'plain' } },
    events,
  });
  // The five grants of Atlas, by the service that holds them: the four connections, and the shop of the forum.
  const inTotal = (sum: string) => x(`up to ${sum} in total`, `всего до ${sum}`, `kopā līdz ${sum}`);
  const five: [name: string, allows: string, sum: string | undefined, site: Place][] = [
    [SITES.forum.name, x('Read, draft', 'Чтение, черновики', 'Lasīšana, melnraksti'), undefined, 'forum'],
    [shopOrder.name, x('Order', 'Заказы', 'Pasūtīšana'), inTotal(eur(SHOP_ORDER.limit)), 'forum'],
    [SITES.hotel.name, x('Search, reserve', 'Поиск, бронирование', 'Meklēšana, rezervēšana'), t.oneStay, 'hotel'],
    [SITES.shop.name, x('Browse, order', 'Просмотр, заказы', 'Pārlūkošana, pasūtīšana'), inTotal(eur(5000)), 'shop'],
    [airline.name, x('Book flights', 'Бронировать рейсы', 'Rezervēt lidojumus'), inTotal(limit), 'air'],
  ];
  const fiveNames = five.map(([name]) => name).join(', ');
  // The result of the two widest choices that keep the agent: every grant (the connections stay), or all access (only the registration stays). Each service confirms on its own.
  const everything = (all: boolean, done: boolean): AppSpec => {
    const end = all ? WHOLE : EVERY;
    const said = (id: Place): Cell => (id === 'air' ? ring(x('Nothing to confirm', 'Подтверждать нечего', 'Nav ko apstiprināt'), 'held', x('no account there', 'аккаунта там нет', 'konta tur nav')) : done || id === 'forum' ? verified(end[id]) : notYet());
    const n = done ? 3 : 1;
    return {
      title: all
        ? done ? x('All access of Atlas is ended', 'Весь доступ Atlas прекращён', 'Visa Atlas piekļuve ir izbeigta') : x('PactLatch ended all access of Atlas', 'PactLatch прекратил весь доступ Atlas', 'PactLatch izbeidza visu Atlas piekļuvi')
        : done ? x('Every grant of Atlas is ended', 'Все поручения Atlas прекращены', 'Visi Atlas pilnvarojumi ir izbeigti') : x('PactLatch ended every grant of Atlas', 'PactLatch прекратил все поручения Atlas', 'PactLatch izbeidza visus Atlas pilnvarojumus'),
      crumb,
      lead: all
        ? x('Atlas stays registered, with both installations, and is connected nowhere. A new connection needs a new decision of yours.', 'Atlas остаётся зарегистрированным, с обеими установками, и никуда не подключён. Для нового подключения нужно ваше новое решение.', 'Atlas paliek reģistrēts ar abām instalācijām un nekur nav savienots. Jaunam savienojumam vajadzīgs jūsu jauns lēmums.')
        : x('Atlas stays connected and can sign in. Everything more now needs your decision.', 'Atlas остаётся подключённым и может входить. Всё остальное теперь требует вашего решения.', 'Atlas paliek savienots un var pierakstīties. Visam pārējam tagad vajadzīgs jūsu lēmums.'),
      marks: [
        ['PactLatch', ring(all ? x('Access stopped', 'Доступ остановлен', 'Piekļuve apturēta') : x('5 grants ended', '5 поручений прекращено', '5 pilnvarojumi izbeigti'), 'held', day(end.at, 30))],
        [x('Confirmed by the services', 'Подтверждено сервисами', 'Apstiprinājuši pakalpojumi'), ring(x(`${n} of 3`, `${n} из 3`, `${n} no 3`), done ? 'held' : 'open')],
        all ? [x('Registration', 'Регистрация', 'Reģistrācija'), ring(x('Stays', 'Остаётся', 'Paliek'), 'lit')] : [x('4 connections', '4 подключения', '4 savienojumi'), ring(x('Stay', 'Остаются', 'Paliek'), 'lit')],
      ],
      blocks: [
        {
          kind: 'table',
          caption: all ? x('4 connections and 5 grants ended', 'Прекращено: 4 подключения и 5 поручений', 'Izbeigti 4 savienojumi un 5 pilnvarojumi') : x('5 grants ended', '5 поручений прекращено', '5 pilnvarojumi izbeigti'),
          head: [t.service, x('What ended at PactLatch', 'Что прекращено в PactLatch', 'Kas izbeigts PactLatch'), x('At the service', 'На стороне сервиса', 'Pakalpojumā')],
          rows: all
            ? PLACE_IDS.map((id): Row => ({ cells: [{ text: PLACES[id].name, note: PLACES[id].link }, { text: id === 'forum' ? x('Connection, 2 grants', 'Подключение, 2 поручения', 'Savienojums, 2 pilnvarojumi') : x('Connection, 1 grant', 'Подключение, 1 поручение', 'Savienojums, 1 pilnvarojums'), note: id === 'forum' ? inForum : may[id] }, said(id)] }))
            : five.map(([name, allows, sum, id]): Row => ({ cells: [name, { text: allows, note: sum }, said(id)] })),
        },
        {
          kind: 'facts',
          rows: [
            [sentLabel, all ? [t.hold, mono(OPS_IDS.hotel), done ? ring(x('Not carried out', 'Не выполнен', 'Nav izpildīts'), 'held', x(`read ${WHOLE.hotel} EET`, `прочитано в ${WHOLE.hotel} EET`, `nolasīts ${WHOLE.hotel} EET`)) : ring(t.unknown, 'open', x('sent 11:58 EET; ending access does not cancel it', 'отправлен в 11:58 EET; прекращение доступа его не отменяет', 'nosūtīts 11:58 EET; piekļuves izbeigšana to neatceļ'))] : noneOpen],
            [x('Record', 'Запись', 'Ieraksts'), mono(end.id)],
            [t.history, t.kept],
          ],
        },
      ],
      acts: { activity: { text: x('What Atlas did before', 'Что Atlas делал раньше', 'Ko Atlas darīja iepriekš'), kind: 'quiet' } },
      events: done ? undefined : { confirmed: x('The two others confirm', 'Два других подтверждают', 'Abi pārējie apstiprina') },
    };
  };
  const waitingFlight = x(`Flight Riga to Tallinn, ${eur(WAITING.sum)}`, `Рейс Рига — Таллин, ${eur(WAITING.sum)}`, `Lidojums Rīga–Tallina, ${eur(WAITING.sum)}`);
  // The flights grant, behind the question that ends it.
  const flights = (): Block => ({
    kind: 'facts',
    rows: [
      [x('Grant', 'Поручение', 'Pilnvarojums'), x(`Flights at ${airline.name}, up to ${limit} in total`, `Рейсы в ${airline.name}, до ${limit} всего`, `Lidojumi pie ${airline.name}, līdz ${limit} kopā`)],
      [t.agent, [agent.name, { text: '', note: x(`as ${airline.link}`, `как ${airline.link}`, `kā ${airline.link}`) }]],
      [x('Budget left', 'Остаток бюджета', 'Budžeta atlikums'), x(`${left} of ${limit}`, `${left} из ${limit}`, `${left} no ${limit}`)],
      [x('Waiting, not sent', 'Ждёт, не отправлено', 'Gaida, nav nosūtīts'), [waitingFlight, mono(WAITING.operation)]],
      [sentLabel, [x(`1 booking, ${eur(20600)}, by your one-time decision`, `1 бронь, ${eur(20600)}, по вашему разовому решению`, `1 rezervācija, ${eur(20600)}, ar jūsu vienreizēju lēmumu`), mono(IDS.operation)]],
    ],
  });
  // Every reach leads to the page of its own: what it touches, or the question that ends it. Nothing here stands for something wider.
  const reach = (text: string, says: string) => ({ text, kind: 'quiet' as const, says });
  // The present installations of Atlas, above the choices.
  const now: Block = { kind: 'facts', rows: [[t.agent, [agent.name, x('Laptop active, Server paused', '«Ноутбук» активен, «Сервер» приостановлен', '«Klēpjdators» aktīvs, «Serveris» apturēts')]]] };
  // The choices in three groups, from the narrowest to the widest. Each line says what that choice alone takes away.
  const groups: [string, [id: string, text: string, says: string][]][] = [
    [
      x('One session or one grant', 'Один сеанс или одно поручение', 'Viena sesija vai viens pilnvarojums'),
      [
        ['session', x('The open session', 'Открытый сеанс', 'Atvērtā sesija'), x('Quay Forum, Laptop. Atlas can sign in there again.', 'Quay Forum, «Ноутбук». Atlas сможет войти там снова.', 'Quay Forum, «Klēpjdators». Atlas tur varēs pierakstīties vēlreiz.')],
        ['orders', x('The order right', 'Право заказывать', 'Tiesības pasūtīt'), x(`${shopOrder.name}, ${ordersLeft} left. Reading and drafts stay.`, `${shopOrder.name}, осталось ${ordersLeft}. Чтение и черновики остаются.`, `${shopOrder.name}, atlikuši ${ordersLeft}. Lasīšana un melnraksti paliek.`)],
        ['flights', x('The flights grant', 'Поручение на рейсы', 'Lidojumu pilnvarojums'), x(`${airline.name}, ${left} left. Every booking then needs your decision.`, `${airline.name}, осталось ${left}. Каждая бронь потребует вашего решения.`, `${airline.name}, atlikuši ${left}. Katrai rezervācijai vajadzēs jūsu lēmumu.`)],
      ],
    ],
    [
      x('Atlas at one service', 'Atlas в одном сервисе', 'Atlas vienā pakalpojumā'),
      [
        ['at-forum', x('Atlas at Quay Forum', 'Atlas на Quay Forum', 'Atlas vietnē Quay Forum'), x(`Sign-in, reading, drafts, and orders up to ${eur(SHOP_ORDER.limit)}.`, `Вход, чтение, черновики и заказы до ${eur(SHOP_ORDER.limit)}.`, `Pierakstīšanās, lasīšana, melnraksti un pasūtījumi līdz ${eur(SHOP_ORDER.limit)}.`)],
        ['at-hotel', x('Atlas at Hotel Linden', 'Atlas в Hotel Linden', 'Atlas pie Hotel Linden'), x(`Sign-in, search, and a stay: ${t.oneStay}.`, `Вход, поиск и проживание: ${t.oneStay}.`, `Pierakstīšanās, meklēšana un uzturēšanās: ${t.oneStay}.`)],
        ['at-shop', x('Atlas at Paper Lantern', 'Atlas в Paper Lantern', 'Atlas pie Paper Lantern'), x(`Sign-in, the catalog, and orders up to ${eur(5000)}.`, `Вход, каталог и заказы до ${eur(5000)}.`, `Pierakstīšanās, katalogs un pasūtījumi līdz ${eur(5000)}.`)],
      ],
    ],
    [
      x('Atlas everywhere', 'Atlas везде', 'Atlas visur'),
      [
        ['instance', x('The installation Laptop', 'Установка «Ноутбук»', 'Instalācija «Klēpjdators»'), x('Its key is revoked at every service. Server stays paused.', 'Её ключ отзывается во всех сервисах. «Сервер» остаётся приостановленным.', 'Tās atslēga tiek atsaukta visos pakalpojumos. «Serveris» paliek apturēts.')],
        ['grants', x('Every grant of Atlas', 'Все поручения Atlas', 'Visi Atlas pilnvarojumi'), x('5 grants. Atlas stays connected and can only sign in.', '5 поручений. Atlas остаётся подключённым и может только входить.', '5 pilnvarojumi. Atlas paliek savienots un var tikai pierakstīties.')],
        ['all', x('All access', 'Весь доступ', 'Visa piekļuve'), x('4 connections and 5 grants, for every agent of yours: today Atlas alone. It stays registered.', '4 подключения и 5 поручений, у всех ваших агентов: сейчас это только Atlas. Он остаётся зарегистрированным.', '4 savienojumi un 5 pilnvarojumi visiem jūsu aģentiem: pašlaik tas ir tikai Atlas. Tas paliek reģistrēts.')],
        ['continue', x('The agent Atlas', 'Агент Atlas', 'Aģents Atlas'), x('Both installations, every connection and the registration, for good.', 'Обе установки, все подключения и регистрация, навсегда.', 'Abas instalācijas, visi savienojumi un reģistrācija, uz visiem laikiem.')],
      ],
    ],
  ];
  const askedTitle = x('What do you want to stop?', 'Что вы хотите остановить?', 'Ko vēlaties apturēt?');
  const askedLead = x(
    'Nothing is revoked on this page. The next step shows what your choice touches.',
    'На этой странице ничего не отзывается. Следующий шаг покажет, что затронет ваш выбор.',
    'Šajā lapā nekas netiek atsaukts. Nākamais solis parādīs, ko skars jūsu izvēle.',
  );
  const stopNothing = { text: x('Stop nothing', 'Ничего не останавливать', 'Neko neapturēt'), kind: 'plain' as const, says: t.unchanged };
  const scope = (top?: Block[]): AppSpec => ({
    title: askedTitle,
    crumb,
    lead: askedLead,
    top,
    blocks: [
      now,
      ...groups.flatMap(([text, items]): Block[] => [
        { kind: 'head', text },
        { kind: 'choices', items: items.map(([id, label, says]) => ({ link: w.link(id, label, 'quiet'), says })) },
      ]),
    ],
    acts: { cancel: stopNothing },
  });
  // After the move to another issuer: no flights grant and no order right, so neither is offered. The agent itself is issued elsewhere now, so here it is stopped service by service.
  const scopeMoved = (declined: boolean): AppSpec => ({
    title: askedTitle,
    crumb,
    path: declined ? { section: 'D13-CONNECTIONS/moved-declined', crumb: 'D10-AGENT/moved-declined' } : { section: 'D13-CONNECTIONS/moved', crumb: 'D10-AGENT/moved' },
    lead: askedLead,
    blocks: [
      {
        kind: 'facts',
        rows: [
          [x('Nothing to stop', 'Останавливать нечего', 'Nav ko apturēt'), x('The flights grant and the order right in the shop of the forum: neither was given again after the move', 'Поручение на рейсы и право заказывать в магазине форума: после переноса они снова не выданы', 'Lidojumu pilnvarojums un tiesības pasūtīt foruma veikalā: pēc pārcelšanas tie nav piešķirti vēlreiz')],
          [x('The agent as a whole', 'Агент целиком', 'Aģents kopumā'), [x('Each service below is stopped on its own, one at a time. The identity of Atlas is revoked at its issuer:', 'Каждый сервис ниже останавливается отдельно, по одному. Идентичность Atlas отзывает эмитент:', 'Katrs pakalpojums zemāk tiek apturēts atsevišķi, pa vienam. Atlas identitāti atsauc emitents:'), mono(ORG_IDP)]],
          ...(declined ? [[SITES.shop.name, x('Declined the move. Atlas has no access there.', 'Отказался от переноса. Доступа там у Atlas нет.', 'Atteicās no pārcelšanas. Atlas tur nav piekļuves.')] as Rows[number]] : []),
        ],
      },
    ],
    acts: {
      'at-forum': reach(x('Atlas at Quay Forum', 'Atlas на Quay Forum', 'Atlas vietnē Quay Forum'), x('Sign-in, reading and drafts.', 'Вход, чтение и черновики.', 'Pierakstīšanās, lasīšana un melnraksti.')),
      'at-hotel': reach(x('Atlas at Hotel Linden', 'Atlas в Hotel Linden', 'Atlas pie Hotel Linden'), x(`Sign-in, search, and a stay: ${t.oneStay}.`, `Вход, поиск и проживание: ${t.oneStay}.`, `Pierakstīšanās, meklēšana un uzturēšanās: ${t.oneStay}.`)),
      ...(declined ? {} : { 'at-shop': reach(x('Atlas at Paper Lantern', 'Atlas в Paper Lantern', 'Atlas pie Paper Lantern'), x(`Sign-in, the catalog, and orders up to ${eur(5000)}.`, `Вход, каталог и заказы до ${eur(5000)}.`, `Pierakstīšanās, katalogs un pasūtījumi līdz ${eur(5000)}.`)) }),
      cancel: stopNothing,
    },
  });
  const states: Record<string, () => AppSpec> = {
    scope: () => scope(),
    'scope-moved': () => scopeMoved(false),
    'scope-moved-declined': () => scopeMoved(true),
    // The choices stay readable and none of them can be made: nothing is sent without a connection.
    offline: () => {
      const { offline, acts } = standard(locale);
      return {
        title: askedTitle,
        crumb,
        lead: askedLead,
        top: [
          {
            kind: 'notice',
            title: offline.title,
            text: x(
              'A revocation cannot be recorded without a connection, and nothing is sent until it returns.',
              'Без соединения отзыв записать нельзя, и до его возвращения ничего не отправляется.',
              'Bez savienojuma atsaukšanu ierakstīt nevar, un līdz tā atgriešanai nekas netiek sūtīts.',
            ),
            action: { text: acts.retry, href: w.state('scope'), kind: 'quiet' },
            button: true,
          },
        ],
        blocks: [now, { kind: 'acts', links: groups.flatMap(([, items]) => items.map(([, label]) => ({ text: label, href: '' }))), off: offline.off }],
      };
    },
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
      blocks: touched(w.to('finished')),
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
    'not-sent': () => silent(x(`Atlas, for good: 2 installations, 4 connections and 5 grants (${fiveNames})`, `Atlas, навсегда: 2 установки, 4 подключения и 5 поручений (${fiveNames})`, `Atlas, uz visiem laikiem: 2 instalācijas, 4 savienojumi un 5 pilnvarojumi (${fiveNames})`)),
    'grant-not-sent': () => silent(x(`The flights grant at ${airline.name}, ${left} left`, `Поручение на рейсы в ${airline.name}, осталось ${left}`, `Lidojumu pilnvarojums pie ${airline.name}, atlicis ${left}`)),
    'grants-not-sent': () => silent(x(`Every grant of Atlas, 5 in all: ${fiveNames}. The connections stay.`, `Все поручения Atlas, всего 5: ${fiveNames}. Подключения остаются.`, `Visi Atlas pilnvarojumi, kopā 5: ${fiveNames}. Savienojumi paliek.`)),
    'all-not-sent': () => silent(x('All access of Atlas, your only agent: 4 connections and 5 grants. It stays registered.', 'Весь доступ Atlas, вашего единственного агента: 4 подключения и 5 поручений. Он остаётся зарегистрированным.', 'Visa Atlas, jūsu vienīgā aģenta, piekļuve: 4 savienojumi un 5 pilnvarojumi. Tas paliek reģistrēts.')),
    'scope-forum': () => cut('forum').scope(),
    'preview-forum': () => cut('forum').preview(),
    'confirm-forum': () => cut('forum').confirm(),
    'not-sent-forum': () => cut('forum').lost(),
    'confirmed-forum': () => cut('forum').confirmed(),
    'ended-forum': () => cut('forum').ended(),
    'confirm-forum-moved': () => cut('forum', ['hotel', 'shop']).confirm(),
    'not-sent-forum-moved': () => cut('forum', ['hotel', 'shop']).lost(),
    'confirmed-forum-moved': () => cut('forum', ['hotel', 'shop']).confirmed(),
    'ended-forum-moved': () => cut('forum', ['hotel', 'shop']).ended(),
    'confirm-forum-declined': () => cut('forum', ['hotel']).confirm(),
    'not-sent-forum-declined': () => cut('forum', ['hotel']).lost(),
    'confirmed-forum-declined': () => cut('forum', ['hotel']).confirmed(),
    'ended-forum-declined': () => cut('forum', ['hotel']).ended(),
    'confirm-hotel-moved': () => cut('hotel', ['forum', 'shop']).confirm(),
    'not-sent-hotel-moved': () => cut('hotel', ['forum', 'shop']).lost(),
    'confirmed-hotel-moved': () => cut('hotel', ['forum', 'shop']).confirmed(),
    'confirm-hotel-declined': () => cut('hotel', ['forum']).confirm(),
    'not-sent-hotel-declined': () => cut('hotel', ['forum']).lost(),
    'confirmed-hotel-declined': () => cut('hotel', ['forum']).confirmed(),
    'confirm-shop-moved': () => cut('shop', ['forum', 'hotel']).confirm(),
    'not-sent-shop-moved': () => cut('shop', ['forum', 'hotel']).lost(),
    'confirmed-shop-moved': () => cut('shop', ['forum', 'hotel']).confirmed(),
    'grant-orders': () => cut('forum').grantAsked(),
    'grant-not-sent-orders': () => cut('forum').grantLost(),
    'grant-ended-orders': () => cut('forum').grantEnded(),
    'grant-confirmed-orders': () => cut('forum').grantEnded(true),
    'scope-hotel': () => cut('hotel').scope(),
    'preview-hotel': () => cut('hotel').preview(),
    'confirm-hotel': () => cut('hotel').confirm(),
    'not-sent-hotel': () => cut('hotel').lost(),
    'confirmed-hotel': () => cut('hotel').confirmed(),
    'overdue-hotel': () => cut('hotel').overdue(),
    'asking-hotel': () => cut('hotel').asking(),
    'ended-hotel': () => cut('hotel').ended(),
    'grant-hotel': () => cut('hotel').grantAsked(),
    'grant-ended-hotel': () => cut('hotel').grantEnded(),
    'grant-not-sent-hotel': () => cut('hotel').grantLost(),
    'grant-confirmed-hotel': () => cut('hotel').grantEnded(true),
    'scope-shop': () => cut('shop').scope(),
    'preview-shop': () => cut('shop').preview(),
    'confirm-shop': () => cut('shop').confirm(),
    'not-sent-shop': () => cut('shop').lost(),
    'confirmed-shop': () => cut('shop').confirmed(),
    'overdue-shop': () => cut('shop').overdue(),
    'asking-shop': () => cut('shop').asking(),
    'ended-shop': () => cut('shop').ended(),
    'grant-shop': () => cut('shop').grantAsked(),
    'grant-ended-shop': () => cut('shop').grantEnded(),
    'grant-not-sent-shop': () => cut('shop').grantLost(),
    'grant-confirmed-shop': () => cut('shop').grantEnded(true),
    'confirm-session': () => ({
      title: x('Atlas at Quay Forum', 'Atlas на Quay Forum', 'Atlas vietnē Quay Forum'),
      crumb,
      blocks: [session(ring(x('Open', 'Открыт', 'Atvērta'), 'lit', x(`since ${SESSION.since} EET`, `с ${SESSION.since} EET`, `kopš ${SESSION.since} EET`)))],
      dialog: {
        title: x('End the open session?', 'Завершить открытый сеанс?', 'Beigt atvērto sesiju?'),
        text: x('This stops what Atlas is doing at Quay Forum now. It does not keep Atlas out.', 'Это прервёт то, что Atlas делает на Quay Forum сейчас. Вход для него останется.', 'Tas pārtrauks to, ko Atlas pašlaik dara Quay Forum. Pierakstīties tas joprojām varēs.'),
        ends: [
          [x('The session', 'Сеанс', 'Sesija'), x('PactLatch stops it at once; the forum confirms on its own', 'PactLatch останавливает его сразу; форум подтверждает сам', 'PactLatch to aptur uzreiz; forums apstiprina pats')],
          [x('The connection and the rights', 'Подключение и права', 'Savienojums un tiesības'), x('Stay as they are', 'Остаются как есть', 'Paliek kā ir')],
          [x('Saved drafts', 'Сохранённые черновики', 'Saglabātie melnraksti'), x('Stay at Quay Forum', 'Остаются на Quay Forum', 'Paliek Quay Forum')],
        ],
      },
      acts: {
        revoke: { text: x('End the session', 'Завершить сеанс', 'Beigt sesiju'), kind: 'ink', says: x('Atlas has to sign in again before it can act there.', 'Чтобы действовать там, Atlas должен войти снова.', 'Lai tur rīkotos, Atlas jāpierakstās vēlreiz.') },
        cancel: { text: x('Keep the session', 'Оставить сеанс', 'Paturēt sesiju'), says: t.unchanged, focus: true },
      },
      events: { 'not-sent': silence(locale) },
    }),
    'ended-session': () => ({
      title: x('PactLatch stopped the session', 'PactLatch остановил сеанс', 'PactLatch apturēja sesiju'),
      crumb,
      lead: x('Quay Forum has not confirmed the end of the session yet. Atlas is still connected and can sign in again.', 'Quay Forum пока не подтвердил конец сеанса. Atlas по-прежнему подключён и может войти снова.', 'Quay Forum vēl nav apstiprinājis sesijas beigas. Atlas joprojām ir savienots un var pierakstīties vēlreiz.'),
      blocks: [
        {
          kind: 'parts',
          items: [
            { title: x('Stopped by PactLatch', 'Остановлено в PactLatch', 'Apturējis PactLatch'), status: ring(x('Done', 'Выполнено', 'Izpildīts'), 'held', day(SESSION.at)), by: x('PactLatch accepts nothing more from this session.', 'PactLatch больше ничего не принимает от этого сеанса.', 'PactLatch no šīs sesijas vairs neko nepieņem.') },
            { title: x('Confirmed by Quay Forum', 'Подтверждено: Quay Forum', 'Apstiprinājis Quay Forum'), status: ring(x('Not yet', 'Ещё нет', 'Vēl nav'), 'open'), by: x('The notice is on its way. Until the forum confirms, the session may still work there.', 'Уведомление в пути. Пока форум не подтвердит, сеанс там ещё может работать.', 'Paziņojums ir ceļā. Kamēr forums neapstiprina, sesija tur vēl var darboties.') },
            { title: sentLabel, status: ring(t.nothing, 'held'), by: x('No request is open there.', 'Открытых запросов там нет.', 'Atvērtu pieprasījumu tur nav.') },
          ],
        },
      ],
      acts: afterSession(),
      events: { verified: x('Quay Forum was checked', 'Quay Forum: проверка пройдена', 'Quay Forum: pārbaude izturēta') },
    }),
    'session-confirmed': () => ({
      title: x('The session is ended', 'Сеанс завершён', 'Sesija ir beigusies'),
      crumb,
      lead: x('PactLatch checked Quay Forum, and it refused the old session. Atlas is still connected and can sign in again.', 'PactLatch проверил Quay Forum, и он отказал старому сеансу. Atlas по-прежнему подключён и может войти снова.', 'PactLatch pārbaudīja Quay Forum, un tas atteica vecajai sesijai. Atlas joprojām ir savienots un var pierakstīties vēlreiz.'),
      blocks: [session(ring(x('Ended', 'Завершён', 'Beigusies'), 'over', x(`stopped by PactLatch ${day(SESSION.at)}`, `остановлен в PactLatch ${day(SESSION.at)}`, `PactLatch apturēja ${day(SESSION.at)}`)), [[x('Confirmed by the forum', 'Подтверждено форумом', 'Apstiprinājis forums'), verified(SESSION.done)]])],
      acts: afterSession(),
    }),
    'session-not-sent': () => silent(x(`The open session at Quay Forum, from Laptop since ${SESSION.since} EET`, `Открытый сеанс на Quay Forum, с «Ноутбука» с ${SESSION.since} EET`, `Atvērtā sesija vietnē Quay Forum, no «Klēpjdatora» kopš ${SESSION.since} EET`)),
    // The request that had left before the connection of the hotel, or its grant, was ended alone.
    'sent-hotel': () => ({
      title: x('One request was already sent', 'Один запрос уже отправлен', 'Viens pieprasījums jau ir nosūtīts'),
      crumb: SITES.hotel.name,
      lead: x('It left two minutes before you ended the connection. Whether a room is held is not known yet.', 'Он ушёл за две минуты до того, как вы прекратили подключение. Забронирован ли номер, пока неизвестно.', 'Tas tika nosūtīts divas minūtes, pirms jūs izbeidzāt savienojumu. Vai numurs ir rezervēts, vēl nav zināms.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Request', 'Запрос', 'Pieprasījums'), [t.hold, mono(HOLD.operation)]],
            [x('Sent', 'Отправлен', 'Nosūtīts'), day(HOLD.at, 30)],
            [x('Outcome', 'Исход', 'Iznākums'), ring(t.unknown, 'open')],
            [x('Canceling it', 'Его отмена', 'Tā atcelšana'), x('Not promised. Only Hotel Linden can cancel a hold it made.', 'Не обещана. Отменить созданную бронь может только Hotel Linden.', 'Netiek solīta. Izveidotu rezervāciju var atcelt tikai Hotel Linden.')],
          ],
        },
      ],
      acts: {
        reconcile: { text: x("Read the hotel's record", 'Прочитать запись отеля', 'Nolasīt viesnīcas ierakstu'), kind: 'primary' },
        back: { text: x('Back to Hotel Linden', 'Назад к Hotel Linden', 'Atpakaļ pie Hotel Linden'), kind: 'quiet' },
      },
    }),
    'sent-hotel-resolved': () => ({
      title: x('No room was reserved', 'Номер не забронирован', 'Numurs nav rezervēts'),
      crumb: SITES.hotel.name,
      lead: x('The record of Hotel Linden holds no reservation for this request, so there is nothing to cancel or pay.', 'В записи Hotel Linden нет брони по этому запросу, поэтому отменять и оплачивать нечего.', 'Hotel Linden ierakstā šim pieprasījumam nav rezervācijas, tāpēc nav ko atcelt vai maksāt.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Request', 'Запрос', 'Pieprasījums'), [t.hold, mono(HOLD.operation)]],
            [x('Sent', 'Отправлен', 'Nosūtīts'), day(HOLD.at, 30)],
            [x('Outcome', 'Исход', 'Iznākums'), ring(x('Not carried out', 'Не выполнен', 'Nav izpildīts'), 'held', x("the hotel's own record, read 10:06 EET", 'собственная запись отеля, прочитано в 10:06 EET', 'viesnīcas paša ieraksts, nolasīts 10:06 EET'))],
            [x('Charged', 'Списано', 'Iekasēts'), t.nothing],
          ],
        },
      ],
      acts: { status: { text: x('What the hotel confirmed', 'Что подтвердил отель', 'Ko viesnīca apstiprināja'), kind: 'quiet' } },
    }),
    confirmed: () => ({
      title: x('New access is stopped', 'Новый доступ остановлен', 'Jauna piekļuve ir apturēta'),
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
              by: x(`New access, and the grant at ${airline.name}, which has nothing to confirm`, `Новый доступ и поручение в ${airline.name}, которому нечего подтверждать`, `Jauna piekļuve un pilnvarojums pie ${airline.name}, kam nav ko apstiprināt`),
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
          [x('Grants passed on from this one', 'Поручения, переданные из этого', 'No šī tālāk nodotie pilnvarojumi'), x('Stop with it, if there are any', 'Если они есть, прекращаются вместе с ним', 'Ja tādi ir, beidzas kopā ar to')],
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
          caption: x('5 grants in force', '5 действующих поручений', '5 spēkā esoši pilnvarojumi'),
          head: [t.service, x('Allowed', 'Разрешено', 'Atļauts'), x('Limit', 'Лимит', 'Limits')],
          rows: five.map(([name, allows, sum]) => ({ cells: [name, allows, sum ? x(`${sum} in total`, `${sum} всего`, `${sum} kopā`) : x('No payments', 'Без платежей', 'Bez maksājumiem')] })),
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
          [x(`5 grants: ${fiveNames}`, `5 поручений: ${fiveNames}`, `5 pilnvarojumi: ${fiveNames}`), x('End now at PactLatch; each service confirms on its own', 'Прекращаются в PactLatch сейчас; каждый сервис подтверждает сам', 'Beidzas PactLatch tagad; katrs pakalpojums apstiprina pats')],
          [airline.name, airEnds],
          [x('Sign-in of Atlas', 'Вход Atlas', 'Atlas pierakstīšanās'), x('Stays: a grant is not the connection', 'Остаётся: поручение — это не подключение', 'Paliek: pilnvarojums nav savienojums')],
          [sentLabel, noneOpen],
          [t.history, t.kept],
        ],
      },
      events: { 'not-sent': silence(locale), 'flights-left': x('Only the flights grant is left', 'Осталось только поручение на рейсы', 'Palicis tikai lidojumu pilnvarojums') },
      acts: {
        revoke: {
          text: x('Revoke 5 grants', 'Отозвать 5 поручений', 'Atsaukt 5 pilnvarojumus'),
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
            [x('Grants', 'Поручения', 'Pilnvarojumi'), x('5: two at Quay Forum, one at each other service', '5: два на Quay Forum, по одному в остальных сервисах', '5: divi vietnē Quay Forum, pa vienam pārējos pakalpojumos')],
            [x('Your own sign-in', 'Ваш собственный вход', 'Jūsu paša pierakstīšanās'), ring(x('Not part of this', 'Сюда не входит', 'Šeit neietilpst'), 'held')],
          ],
        },
      ],
      dialog: {
        title: x('Revoke all access?', 'Отозвать весь доступ?', 'Atsaukt visu piekļuvi?'),
        text: x(
          'Every agent you own loses every connection and every grant. Today that is Atlas alone. It stays registered.',
          'Каждый ваш агент теряет все подключения и все поручения. Сейчас это только Atlas. Он остаётся зарегистрированным.',
          'Katrs jūsu aģents zaudē visus savienojumus un visus pilnvarojumus. Pašlaik tas ir tikai Atlas. Tas paliek reģistrēts.',
        ),
        ends: [
          [agent.name, x('Stays registered, with both installations. A new connection needs a new decision.', 'Остаётся зарегистрированным, с обеими установками. Новое подключение требует нового решения.', 'Paliek reģistrēts ar abām instalācijām. Jaunam savienojumam vajadzīgs jauns lēmums.')],
          [x('4 connections, 5 grants', '4 подключения, 5 поручений', '4 savienojumi, 5 pilnvarojumi'), x('End now at PactLatch; each service confirms on its own', 'Прекращаются в PactLatch сейчас; каждый сервис подтверждает сам', 'Beidzas PactLatch tagad; katrs pakalpojums apstiprina pats')],
          [airline.name, airEnds],
          [x('A service that is offline', 'Сервис, который не в сети', 'Pakalpojums, kas nav tiešsaistē'), x('Stays listed as not confirmed until it answers', 'Остаётся в списке как неподтверждённый, пока не ответит', 'Paliek sarakstā kā neapstiprināts, līdz atbild')],
          [t.hold, notRecalled],
          [x('Your own accounts', 'Ваши собственные аккаунты', 'Jūsu paša konti'), x('Not touched', 'Не затронуты', 'Nav skarti')],
        ],
      },
      events: { 'not-sent': silence(locale), 'flights-left': x('Only the flights grant is left', 'Осталось только поручение на рейсы', 'Palicis tikai lidojumu pilnvarojums') },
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
    revoking: () =>
      recording([x(`The flights grant at ${airline.name}`, `Поручение на рейсы в ${airline.name}`, `Lidojumu pilnvarojums pie ${airline.name}`)], {
        done: x('The flights grant is revoked', 'Поручение на рейсы отозвано', 'Lidojumu pilnvarojums atsaukts'),
        unknown: x('One booking has no outcome yet', 'У одной брони пока нет исхода', 'Vienai rezervācijai nav iznākuma'),
        'not-sent': silence(locale),
      }),
    'revoking-grants': () =>
      recording([x('Every grant of Atlas, 5 in all', 'Все поручения Atlas, всего 5', 'Visi Atlas pilnvarojumi, kopā 5'), { text: '', note: fiveNames }], {
        done: x('The 5 grants are ended', '5 поручений прекращено', '5 pilnvarojumi ir izbeigti'),
        'not-sent': silence(locale),
      }),
    'grants-revoked': () => everything(false, false),
    'grants-confirmed': () => everything(false, true),
    'revoking-all': () =>
      recording([x('All access of Atlas', 'Весь доступ Atlas', 'Visa Atlas piekļuve'), { text: '', note: x('4 connections and 5 grants; Atlas stays registered', '4 подключения и 5 поручений; Atlas остаётся зарегистрированным', '4 savienojumi un 5 pilnvarojumi; Atlas paliek reģistrēts') }], {
        done: x('All access is ended', 'Весь доступ прекращён', 'Visa piekļuve ir izbeigta'),
        'not-sent': silence(locale),
      }),
    'all-revoked': () => everything(true, false),
    'all-confirmed': () => everything(true, true),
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
            { cells: [[{ text: waitingFlight, href: w.to('open-stopped') }, mono(WAITING.operation)], x('Not sent yet', 'Ещё не отправлена', 'Vēl nebija nosūtīta'), ring(x('Stopped: nothing sent or spent', 'Остановлена: ничего не отправлено и не потрачено', 'Apturēta: nekas nav nosūtīts vai iztērēts'), 'held')] },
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
  const sites = x('A full ring: a check showed that access ended there', 'Полное кольцо: проверка показала, что доступ там прекращён', 'Pilns gredzens: pārbaude parādīja, ka piekļuve tur beigusies');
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
    late: ring(x('Overdue', 'Просрочено', 'Nokavēts'), 'alert', x('since 12:00:30 EET', 'с 12:00:30 EET', 'kopš 12:00:30 EET')),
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
    [x('New access', 'Новый доступ', 'Jauna piekļuve'), ring(x('Stopped', 'Остановлен', 'Apturēta'), 'held', date)],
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
        [x('Finished before 12:00 EET', 'Завершено до 12:00 EET', 'Pabeigts pirms 12:00 EET'), x('9 operations: the results and 8 receipts stay', '9 операций: результаты и 8 квитанций остаются', '9 operācijas: rezultāti un 8 kvītis paliek')],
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
  const log = (items: [string, string, string][]): Block => ({ kind: 'history', items: items.map(([time, who, what], i) => ({ time: i ? `${time} EET` : day(time, 30), who, what })) });
  const recorded = x(`Recorded revision ${REV}. Atlas gets no new access.`, `Записал ревизию ${REV}. Нового доступа Atlas не получает.`, `Ierakstīja ${REV}. revīziju. Jaunu piekļuvi Atlas nesaņem.`);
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
      { kind: 'busy', text: x(`Waiting for ${name} to acknowledge.`, `Ждём, пока ${name} сообщит о получении.`, `Gaida, kad ${name} apliecinās saņemšanu.`), rows: 1 },
      {
        kind: 'facts',
        rows: [
          [x('Notice', 'Уведомление', 'Paziņojums'), [mono(REV_ID), x(`revision ${REV}, recorded ${date}`, `ревизия ${REV}, записана ${date}`, `${REV}. revīzija, ierakstīta ${date}`)]],
          [x('Operations repeated', 'Повторено операций', 'Atkārtotas operācijas'), t.none],
          [x('Count of confirmations', 'Счёт подтверждений', 'Apstiprinājumu skaits'), x('A delivery does not change it. A check does.', 'Доставка его не меняет. Меняет проверка.', 'Piegāde to nemaina. Maina pārbaude.')],
        ],
      },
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
      title: x('Hotel Linden reports the end of access', 'Hotel Linden сообщает о прекращении доступа', 'Hotel Linden ziņo par piekļuves beigām'),
      crumb,
      lead: x(
        'The hotel says it applied the revocation. The count stays at 1 of 3 until a separate check shows that Atlas is refused there.',
        'Отель сообщает, что применил отзыв. Счёт остаётся 1 из 3, пока отдельная проверка не покажет, что Atlas там получает отказ.',
        'Viesnīca ziņo, ka piemēroja atsaukumu. Skaits paliek 1 no 3, līdz atsevišķa pārbaude parāda, ka Atlas tur saņem atteikumu.',
      ),
      marks: marks(1, shopAway),
      blocks: [
        seal(label, sites, [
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
        seal(label, sites, [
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
        grant: { text: x('Open the hotel grant', 'Открыть поручение отеля', 'Viesnīcas pilnvarojums'), kind: 'plain' },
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
        { kind: 'busy', text: x('Waiting for the report of Hotel Linden.', 'Ждём сообщение Hotel Linden.', 'Gaida Hotel Linden ziņojumu.'), rows: 1 },
        seal(label, sites, [
          forum(),
          hotelWaits(s.applying, {
            rows: [
              [x('Reported so far', 'Сообщено на этот момент', 'Līdz šim ziņots'), x('Sign-in', 'Вход', 'Pierakstīšanās')],
              [x('Still open', 'Ещё не сообщено', 'Vēl nav ziņots'), x('Search, reserve', 'Поиск, бронирование', 'Meklēšana, rezervēšana')],
            ],
          }),
          shopWaits(),
        ]),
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
        seal(label, sites, [forum(), hotelWaits(s.stored), shopWaits()]),
        {
          kind: 'facts',
          rows: [
            [x('New actions at both sites', 'Новые действия на обоих сайтах', 'Jaunas darbības abās vietnēs'), x('PactLatch refuses them for good. Whether a site still accepts them is not known.', 'PactLatch отказывает в них навсегда. Принимает ли их ещё сайт, неизвестно.', 'PactLatch tās atsaka uz visiem laikiem. Vai vietne tās vēl pieņem, nav zināms.')],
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
        seal(label, sites, [
          forum(),
          hotelDone(),
          shopWaits({
            rows: [
              [f.rev, x(`${REV} asked; delivered: none`, `Целевая ${REV}; доставленная: нет`, `Mērķa ${REV}; piegādātā: nav`)],
              [f.seen, x('29 Dec 2026, 14:05 EET: buyer-08 ordered a guidebook. Kept as it is.', '29 декабря 2026, 14:05 EET: buyer-08 заказал путеводитель. Сохраняется как есть.', '2026. gada 29. decembrī, 14:05 EET: buyer-08 pasūtīja ceļvedi. Saglabāts, kā ir.')],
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
        seal(label, sites, [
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
        seal(label, sites, [
          forum(),
          hotelWaits(s.conflict, {
            rows: [
              [f.rev, x(`${REV} asked; reported for sign-in and search, nothing for reserve`, `Целевая ${REV}; сообщена для входа и поиска, для бронирования — нет`, `Mērķa ${REV}; ziņota pierakstīšanās un meklēšanas punktam, rezervēšanas punktam nav`)],
              [f.method, x('Rights check: refused, reason "account locked", not "revoked"', 'Проверка права: отказ, причина «аккаунт заблокирован», а не «отозвано»', 'Tiesību pārbaude: atteikums, iemesls «konts bloķēts», nevis «atsaukts»')],
              [f.time, x('Checked 12:06 EET', 'Проверено в 12:06 EET', 'Pārbaudīts 12:06 EET')],
              [f.next, x('Check again when it reports for reserve', 'Проверить снова, когда он сообщит о бронировании', 'Pārbaudīt vēlreiz, kad tā ziņos par rezervēšanu')],
            ],
          }),
          shopWaits(),
        ]),
      ],
      acts: {
        verify: { text: x('Check again', 'Проверить снова', 'Pārbaudīt vēlreiz'), kind: 'primary' },
        dispute: { text: x('Dispute the hotel’s answer', 'Оспорить ответ отеля', 'Apstrīdēt viesnīcas atbildi'), kind: 'quiet' },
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
        seal(label, sites, [forum(), hotelDone(), shopWaits({}, s.back)]),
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
        { kind: 'busy', text: x('Waiting for the answer of Hotel Linden.', 'Ждём ответ Hotel Linden.', 'Gaida Hotel Linden atbildi.'), rows: 1 },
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
        seal(label, sites, [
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
        'Your device loaded this list at 14:20 EET, and it is not current. Nothing can be sent from here, a revocation included, until the connection returns.',
        'Этот список ваше устройство загрузило в 14:20 EET, и он уже не актуален. Отсюда ничего нельзя отправить, включая отзыв, пока соединение не вернётся.',
        'Šo sarakstu jūsu ierīce ielādēja 14:20 EET, un tas vairs nav aktuāls. No šejienes neko nevar nosūtīt, arī atsaukšanu, līdz savienojums atgriežas.',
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
        'Your device loaded this history at 14:16 EET. Later actions are missing from it until the connection returns.',
        'Эту историю ваше устройство загрузило в 14:16 EET. Более поздних действий в ней нет, пока соединение не вернётся.',
        'Šo vēsturi jūsu ierīce ielādēja 14:16 EET. Vēlāku darbību tajā nav, līdz savienojums atgriežas.',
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
    noun: ['what you can stop', 'что можно остановить', 'ko var apturēt'],
    part: ['The list of services it touches', 'список затронутых сервисов', 'skarto pakalpojumu saraksts'],
    says: {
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
        'Your device loaded this count at 12:01 EET, and it is not current. The revocation itself goes on at the server; a site may have confirmed since.',
        'Этот счёт ваше устройство загрузило в 12:01 EET, и он уже не актуален. Сам отзыв продолжается на сервере; какой-то сайт мог с тех пор подтвердить.',
        'Šo skaitu jūsu ierīce ielādēja 12:01 EET, un tas vairs nav aktuāls. Pati atsaukšana turpinās serverī; kāda vietne kopš tā laika varēja apstiprināt.',
      ],
      reopen: [
        'You signed in again and came back to this revocation. The count is the one the server holds: no confirmation was lost and no notice repeated an operation.',
        'Вы снова вошли и вернулись к этому отзыву. Счёт — тот, что хранит сервер: ни одно подтверждение не потеряно, и ни одно уведомление не повторило операцию.',
        'Jūs atkal pierakstījāties un atgriezāties pie šīs atsaukšanas. Skaits ir serverī glabātais: neviens apstiprinājums nav zaudēts, un neviens paziņojums nav atkārtojis operāciju.',
      ],
    },
  },
};
