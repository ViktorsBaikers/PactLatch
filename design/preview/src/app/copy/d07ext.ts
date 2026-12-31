// D07, the edge of PactLatch: nine profiles of services PactLatch does not run. Before the person leaves, on the way, and after the return.
// Every service, address, identifier, amount and moment is fictional. A profile is named by its category, never by a real company or product: no partnership is claimed.
import { SITES, agent, airline, money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Tone } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import { PEOPLE } from './common';
import { IDS, ITEMS, deal, mark, type State } from './deal';
import { HOSTS, pick3 } from './hosts';
import { proof } from './proof';

type Rows = [string, Cell | Cell[]][];
type Marks = [string, Cell][];
type Stage = Extract<Block, { kind: 'parts' }>['items'][number];
type Line = Extract<Block, { kind: 'compare' }>['rows'][number];
type Id = 'BOOKING' | 'CARRIER' | 'META' | 'GOOGLE' | 'YOUTUBE' | 'YANDEX' | 'BILLING' | 'COMMERCE' | 'UNKNOWN';
type Mode = 'assisted' | 'remote' | 'observe';

const stores = HOSTS.PRIVATE;
// The fictional service that stands for each profile, the only name it has for the agent, how PactLatch reaches it and how far that is proven.
const PARTY: Record<Id, { name: string; domain: string; local: string; mode: Mode; evidence: 'contract-only' | 'official-sandbox' }> = {
  BOOKING: { name: SITES.hotel.name, domain: SITES.hotel.domain, local: SITES.hotel.link, mode: 'assisted', evidence: 'contract-only' },
  CARRIER: { name: airline.name, domain: airline.domain, local: airline.link, mode: 'assisted', evidence: 'contract-only' },
  META: { name: 'Pictora', domain: 'pictora.example', local: 'author-29', mode: 'assisted', evidence: 'contract-only' },
  GOOGLE: { name: 'Daybook', domain: 'daybook.example', local: 'guest-51', mode: 'remote', evidence: 'contract-only' },
  YOUTUBE: { name: 'Reelhouse', domain: 'reelhouse.example', local: 'uploader-12', mode: 'remote', evidence: 'contract-only' },
  YANDEX: { name: 'Vestnik Calendar', domain: 'vestnik.example', local: 'reader-34', mode: 'observe', evidence: 'contract-only' },
  BILLING: { name: 'Paywell', domain: 'paywell.example', local: 'payer-76', mode: 'remote', evidence: 'official-sandbox' },
  COMMERCE: { name: SITES.shop.name, domain: SITES.shop.domain, local: SITES.shop.link, mode: 'remote', evidence: 'contract-only' },
  UNKNOWN: { name: stores.site, domain: stores.domain, local: 'clerk-03', mode: 'remote', evidence: 'contract-only' },
};
// The class of real services each invented one stands in for: English after "a stand-in for", Russian in the genitive, Latvian in the accusative.
const STAND: Record<Id, [en: string, ru: string, lv: string]> = {
  BOOKING: ['a hotel booking service', 'сервиса бронирования отелей', 'viesnīcu rezervēšanas pakalpojumu'],
  CARRIER: ['an airline that sells its own tickets', 'авиакомпании, которая сама продаёт билеты', 'aviokompāniju, kas pati pārdod biļetes'],
  META: ['a social network for photos and posts', 'социальной сети с фотографиями и записями', 'sociālo tīklu ar fotoattēliem un ierakstiem'],
  GOOGLE: ['a calendar service with an API', 'сервиса календаря с API', 'kalendāra pakalpojumu ar API'],
  YOUTUBE: ['a video hosting service', 'видеохостинга', 'video mitināšanas pakalpojumu'],
  YANDEX: ['a calendar service that is only read', 'сервиса календаря, который только читается', 'kalendāra pakalpojumu, ko tikai nolasa'],
  BILLING: ['a payment service with a hosted form', 'платёжного сервиса с размещённой формой', 'maksājumu pakalpojumu ar mitinātu veidlapu'],
  COMMERCE: ['an online shop with a support desk', 'интернет-магазина со службой поддержки', 'interneta veikalu ar atbalsta dienestu'],
  UNKNOWN: ['a private system with no ready adapter', 'закрытой системы без готового адаптера', 'privātu sistēmu bez gatava adaptera'],
};
// What each service calls its own object.
const REF = { booking: 'HL-48213', post: 'pst_8h4d1r', event: 'evt_6d2p9s', video: 'vid_5n8c3q', item: 'itm_4w7r2k', payment: 'pay_test_7d3k9m', refund: 'rf_test_2q8w4n', order: 'PL-2291', ticket: 'T-5512', issue: 'iss_3t6y8u' };
const HASH = { image: 'sha256:7c1e…a94b', video: 'sha256:2b9d…f310', reply: 'sha256:e41a…7b02' };
// What PactLatch calls the operation at each service and its receipt, and the receipt of a reading that changed nothing (seen).
const RECORD: Record<Id, { operation?: string; receipt?: string; seen: string }> = {
  BOOKING: { seen: 'rcp_5f7q2m9s' },
  CARRIER: { seen: 'rcp_6b3n8j1x' },
  META: { operation: 'op_2c8f4e6a', receipt: 'rcp_5w2b9n4j', seen: 'rcp_7h5z4r6d' },
  GOOGLE: { operation: 'op_3e7a9b1c', receipt: 'rcp_6k8d3v7r', seen: 'rcp_8y2c9g4f' },
  YOUTUBE: { operation: 'op_4f1c6d8b', receipt: 'rcp_7c4x1h9m', seen: 'rcp_9s8k3p7v' },
  YANDEX: { receipt: 'rcp_8g6s2q5t', seen: 'rcp_1j6t5b2q' },
  BILLING: { operation: 'op_5b8e2f7d', receipt: 'rcp_9d3y7k1w', seen: 'rcp_2v4w7h8c' },
  COMMERCE: { operation: 'op_7c2a5e8f', receipt: 'rcp_2x7j4f6b', seen: 'rcp_3k1d6y5m' },
  UNKNOWN: { seen: 'rcp_4z9x2f3g' },
};
// The operations beside the main one of a service, each with its own receipt.
const BESIDE = { refund: ['op_6f4d9a3c', 'rcp_1m5v8c2g'], ticket: ['op_8b6f1d4e', 'rcp_3r9g5w8n'], reply: ['op_9e3c7b5a', 'rcp_4b1k6t3y'], public: ['op_3b6d1f8c', 'rcp_8m1w5t3n'], late: [IDS.operation, 'rcp_7y4b2k8s'] } as const;
const DISPUTE = 'dsp_6w4t9b';
const ADDRESS = { was: 'Fernhill Labs, 12 Quay Street, Riga', next: 'Fernhill Labs, 4 Linden Row, Riga' };
// The plan paid through Paywell in test mode, in minor units of EUR.
const PLAN = { month: 600, year: 6000 };

const kit = (locale: Locale, id: Id) => {
  const x = say3(locale);
  const d = deal(locale);
  const p = proof(locale);
  const s = PARTY[id];
  const name = s.name;
  // The stores of Fernhill Labs work with the service agent of the organization. Every other service here knows the personal agent of the story.
  const who = id === 'UNKNOWN' ? HOSTS.PRIVATE.agent.name : agent.name;
  const m = (minor: number) => money(minor, locale);
  const mono = (text: string): Cell => ({ text, code: true });
  // A moment of the day of the story.
  const day = (time: string) => x(`29 Dec 2026, ${time} EET`, `29 декабря 2026, ${time} EET`, `2026. gada 29. decembrī, ${time} EET`);
  // One tone on every page: the level is an example and not a fact that was checked.
  const evidence: Cell = { ...p.levels[s.evidence], tone: 'open' };
  const ring = (text: string, tone: Tone): Cell => ({ text, tone });
  // A stage that is waited for: the word of the deal, with the ring of something that has not happened.
  const waits = (state: State): Cell => ring(state.text, 'open');
  const t = {
    nothing: x('Nothing', 'Ничего', 'Nekas'),
    write: x('Write', 'Запись', 'Rakstīšana'),
    off: x('Switched off', 'Отключена', 'Izslēgta'),
    observed: x('Observed', 'Прочитано', 'Novērots'),
    readBack: x('Read back', 'Перечитано', 'Nolasīts atkārtoti'),
    through: x('Facts are read through', 'Факты читаются через', 'Faktus nolasa caur'),
    saved: x('Saved terms', 'Сохранённые условия', 'Saglabātie noteikumi'),
    kept: x('Kept, unchanged', 'Сохранены без изменений', 'Saglabāti bez izmaiņām'),
    same: x('Agreed and now', 'Согласовано и сейчас', 'Saskaņots un tagad'),
    stay: x('Stay', 'Проживание', 'Uzturēšanās'),
    amount: x('Amount', 'Сумма', 'Summa'),
    charged: x('Charged', 'Списано', 'Iekasēts'),
    decided: x('Decided', 'Решено', 'Izlemts'),
    sent: x('Sent', 'Отправлено', 'Nosūtīts'),
    asked: x('Asked', 'Запрошено', 'Lūgts'),
    channel: x('Channel', 'Канал', 'Kanāls'),
    visibility: x('Visibility', 'Видимость', 'Redzamība'),
    followers: x('Followers only', 'Только подписчики', 'Tikai sekotāji'),
    private: x('Private: only the channel', 'Закрытое: только канал', 'Privāts: tikai kanāls'),
    public: x('Public: anyone, without signing in', 'Публично: любой, без входа', 'Publiski: ikviens, bez pierakstīšanās'),
    upload: x('Upload', 'Загрузка', 'Augšupielāde'),
    processing: x('Processing', 'Обработка', 'Apstrāde'),
    publication: x('Publication', 'Публикация', 'Publicēšana'),
    uploaded: x('Uploaded', 'Загружено', 'Augšupielādēts'),
    inProgress: x('In progress', 'Идёт', 'Notiek'),
    processed: x('Processed', 'Обработано', 'Apstrādāts'),
    published: x('Published', 'Опубликовано', 'Publicēts'),
    role: x(`Role at ${name}`, `Роль в ${name}`, `Loma pakalpojumā ${name}`),
    once: x('Repeat of the same command', 'Повтор той же команды', 'Tās pašas komandas atkārtojums'),
    noChange: x('Changes nothing', 'Ничего не меняет', 'Neko nemaina'),
    operation: x('Operation', 'Операция', 'Operācija'),
    receipt: x('Receipt', 'Квитанция', 'Kvīts'),
    refuse: x('Refuse', 'Отказаться', 'Atteikties'),
    final: x('The refusal is final. Nothing is changed there.', 'Отказ окончательный. Там ничего не меняется.', 'Atteikums ir galīgs. Tur nekas netiek mainīts.'),
    viaApi: x('Through their API, after you allow it on their page', 'Через их API, после вашего разрешения на их странице', 'Caur viņu API, kad to atļaujat viņu lapā'),
    owner: x('Owner template', 'Шаблон владельца', 'Īpašnieka veidne'),
    adapterOwner: x('Adapter, owner template', 'Адаптер, шаблон владельца', 'Adapteris, īpašnieka veidne'),
    adapter: x('Adapter', 'Адаптер', 'Adapteris'),
    generator: x('Generator, owner template', 'Генератор, шаблон владельца', 'Ģenerators, īpašnieka veidne'),
  };
  // The outcome is not known: neither mark may look like a fact that holds.
  const pending: Marks = [[d.axes.action, mark(d.action.indeterminate)], [d.axes.check, mark(d.check.pending)]];
  const running: Marks = [[d.axes.action, mark(d.action.executing)]];
  const done: Marks = [[d.axes.action, mark(d.action.committed)], [d.axes.check, mark(d.check.match)]];
  const readOnly: Marks = [[t.write, ring(t.off, 'over')], [d.axes.check, mark(d.check.match)]];
  // Every page belongs to the approval surface, names the service the person leaves for, and says that its evidence level is an example.
  // next: the person has not left yet, so the frame says where the next step is.
  const page = (spec: AppSpec, next?: boolean): AppSpec => ({ ...spec, frame: { signed: true, ...(id === 'UNKNOWN' ? { user: HOSTS.PRIVATE.agent.curator } : {}), party: { name, domain: s.domain, status: evidence, next } }, blocks: [...spec.blocks, p.demo] });
  // The identifiers of an operation whose receipt is part of this page.
  const signed = ([operation, receipt]: readonly [string, string]): Rows => [[t.operation, mono(operation)], [t.receipt, [mono(receipt), mark(d.signature.signed)]]];
  const stages = (items: Stage[]): Block => ({ kind: 'parts', ordered: true, items });
  const compare = (caption: string, cols: [string, string], same: string, rows: Line[], sum = false): Block => ({
    kind: 'compare',
    caption,
    cols,
    same,
    // A term that did not change stands under both heads: an empty column would read as a value that is missing.
    rows: rows.map((row) => (row.both === undefined ? row : { term: row.term, a: row.both, b: row.both })),
    sum,
  });
  // Upload, processing and publication are three facts, each read from its own record of the service.
  const media = (now: 'uploaded' | 'processing' | 'published', upload: Rows, publication: Rows): Block =>
    stages([
      { title: t.upload, status: ring(t.uploaded, 'held'), by: x(`${name}: upload record`, `${name}: запись о загрузке`, `${name}: augšupielādes ieraksts`), rows: upload },
      {
        title: t.processing,
        status: now === 'uploaded' ? waits(d.stages.not_started) : now === 'processing' ? ring(t.inProgress, 'open') : ring(t.processed, 'held'),
        by: x(`${name}: processing status`, `${name}: статус обработки`, `${name}: apstrādes statuss`),
      },
      {
        title: t.publication,
        status: now === 'published' ? ring(t.published, 'held') : waits(d.stages.not_started),
        by: x(`${name}: publication record`, `${name}: запись о публикации`, `${name}: publicēšanas ieraksts`),
        rows: now === 'published' ? publication : undefined,
      },
    ]);
  return { locale, x, d, p, s, name, who, m, mono, day, evidence, signed, ring, waits, t, pending, running, done, readOnly, page, stages, compare, media };
};
type Kit = ReturnType<typeof kit>;
type Wire = Parameters<AppBuild>[2];

// What a profile says about its service: the level of support, the boundary, the pending object and the service's own error.
interface Told {
  profile: string;
  kind: string;
  write: string;
  sees: string;
  blind: string;
  there: string;
  channel: string;
  // What PactLatch answers for at this class of service, and what stays outside its reach there.
  vouch: string;
  not: string;
  object: Rows;
  // The service's own identifier of the object, shown only where the object exists.
  ref: [string, Cell];
  // An earlier object that was only read there: never the one PactLatch is asked about.
  seen: Rows;
  error: [code: string, words: string];
}

const TOLD: Record<Id, (k: Kit) => Told> = {
  BOOKING: ({ x, d, t, m, mono }) => ({
    profile: x('Lodging and booking services', 'Сервисы размещения и бронирования', 'Izmitināšanas un rezervēšanas pakalpojumi'),
    kind: t.owner,
    vouch: x('That the booking the hotel recorded matches the stay, the dates and the total you agreed, at the time it was read', 'Что бронь, записанная отелем, совпадает с согласованными проживанием, датами и суммой на момент чтения', 'Ka viesnīcas ierakstītā rezervācija sakrīt ar saskaņoto uzturēšanos, datumiem un summu nolasīšanas brīdī'),
    not: x('The room itself, the service of the hotel, and any change the hotel makes after the reading', 'Сам номер, обслуживание в отеле и любые изменения, которые отель внесёт после чтения', 'Pašu numuru, viesnīcas apkalpošanu un izmaiņas, ko viesnīca veic pēc nolasīšanas'),
    write: x("Through the hotel's own side", 'Через сторону самого отеля', 'Caur pašas viesnīcas pusi'),
    sees: x('Dates, guests, room type, taxes, cancellation terms, total, booking ID', 'Даты, гости, тип номера, налоги, условия отмены, итог, идентификатор брони', 'Datumi, viesi, numura tips, nodokļi, atcelšanas noteikumi, kopsumma, rezervācijas ID'),
    blind: x('Your payment details and anything you type on their page', 'Ваши платёжные данные и всё, что вы вводите на их странице', 'Jūsu maksājuma dati un viss, ko ievadāt viņu lapā'),
    there: x("You confirm the stay on the hotel's page, under its rules. The hotel writes the booking.", 'Вы подтверждаете проживание на странице отеля, по его правилам. Бронь записывает отель.', 'Jūs apstiprināt uzturēšanos viesnīcas lapā pēc tās noteikumiem. Rezervāciju ieraksta viesnīca.'),
    channel: x("The hotel's booking record, read by the adapter on its side", 'Запись о брони в системе отеля, которую читает адаптер на его стороне', 'Viesnīcas rezervācijas ieraksts, ko nolasa adapteris tās pusē'),
    object: [
      [t.stay, d.items.hotel],
      [x('Dates', 'Даты', 'Datumi'), x('12 to 15 Feb 2027, hotel time (WET)', '12–15 февраля 2027, время отеля (WET)', '2027. gada 12.–15. februāris, viesnīcas laiks (WET)')],
      [x('Guests', 'Гости', 'Viesi'), d.c.termValues.passenger],
      [d.c.terms.cancellation, x('Not free: you approved the changed rule', 'Не бесплатная: вы одобрили изменённое правило', 'Nav bez maksas: jūs apstiprinājāt mainīto noteikumu')],
      [d.c.terms.total, m(ITEMS.hotel)],
    ],
    ref: [x('Booking ID', 'Идентификатор брони', 'Rezervācijas ID'), mono(REF.booking)],
    seen: [
      [t.stay, x('Hotel Linden, 1 night', 'Hotel Linden, 1 ночь', 'Hotel Linden, 1 nakts')],
      [x('Dates', 'Даты', 'Datumi'), x('4 to 5 Nov 2026, hotel time (WET)', '4–5 ноября 2026, время отеля (WET)', '2026. gada 4.–5. novembris, viesnīcas laiks (WET)')],
      [x('State', 'Состояние', 'Stāvoklis'), x('Stay completed', 'Проживание завершено', 'Uzturēšanās pabeigta')],
      [x('Booking ID', 'Идентификатор брони', 'Rezervācijas ID'), mono('HL-47106')],
    ],
    error: ['RATE_UNAVAILABLE', x('This rate is no longer available for these dates.', 'Этот тариф больше недоступен на эти даты.', 'Šis tarifs šiem datumiem vairs nav pieejams.')],
  }),
  CARRIER: ({ x, d, t, name, mono }) => ({
    profile: x('Air carriers', 'Авиаперевозчики', 'Aviopārvadātāji'),
    kind: t.owner,
    vouch: x('That the reservation, the payment and the ticket each stand as the airline reports them, read one by one', 'Что бронь, оплата и билет находятся в том состоянии, о котором сообщает авиакомпания; каждое читается отдельно', 'Ka rezervācija, maksājums un biļete ir tādā stāvoklī, kā ziņo aviokompānija; katru nolasa atsevišķi'),
    not: x('That a paid booking has a ticket before the airline reports one, or that the flight operates', 'Что у оплаченной брони есть билет, пока авиакомпания о нём не сообщила, и что рейс состоится', 'Ka apmaksātai rezervācijai ir biļete, pirms aviokompānija par to ziņo, un ka lidojums notiks'),
    write: x('Unavailable through the public channel', 'Недоступна через публичный канал', 'Nav pieejama caur publisko kanālu'),
    sees: x(
      'Segment, passenger by a protected reference, fare, fees, fare deadline; reservation, payment and ticket status',
      'Сегмент, пассажир по защищённой ссылке, тариф, сборы, срок тарифа; статус брони, оплаты и билета',
      'Segments, pasažieris pēc aizsargātas atsauces, tarifs, nodevas, tarifa termiņš; rezervācijas, maksājuma un biļetes statuss',
    ),
    blind: x("The passenger's documents and your payment details", 'Документы пассажира и ваши платёжные данные', 'Pasažiera dokumenti un jūsu maksājuma dati'),
    there: x(
      `Reservation, payment and ticket issue happen at ${name}, under its fare rules. PactLatch only reads.`,
      `Бронирование, оплата и выпуск билета происходят в ${name}, по правилам тарифа. PactLatch только читает.`,
      `Rezervācija, maksājums un biļetes izdošana notiek ${name} pusē pēc tarifa noteikumiem. PactLatch tikai lasa.`,
    ),
    channel: x(`The public booking status of ${name}, by the booking reference`, `Публичный статус брони ${name} по её номеру`, `${name} publiskais rezervācijas statuss pēc rezervācijas numura`),
    object: [
      [d.c.labels.flight, d.route],
      [d.c.labels.departs, d.c.flight.departs],
      [d.c.terms.passenger, d.c.termValues.passenger],
      [d.c.terms.baggage, d.c.termValues.baggage],
      [d.c.terms.total, d.now],
      [x('Offer', 'Предложение', 'Piedāvājums'), mono(IDS.offer)],
    ],
    ref: [x('Booking reference', 'Номер брони', 'Rezervācijas numurs'), mono(IDS.booking)],
    seen: [
      [d.c.labels.flight, x('Riga (RIX) to Tallinn (TLL)', 'Из Риги (RIX) в Таллин (TLL)', 'No Rīgas (RIX) uz Tallinu (TLL)')],
      [d.c.labels.departs, x('14 Oct 2026, 08:15 EEST', '14 октября 2026, 08:15 EEST', '2026. gada 14. oktobrī, 08:15 EEST')],
      [d.stages.ticket, x('Issued, flown', 'Выпущен, рейс состоялся', 'Izdota, lidojums noticis')],
      [x('Booking reference', 'Номер брони', 'Rezervācijas numurs'), mono('LA3MD8')],
    ],
    error: ['FARE_HOLD_REJECTED', x('The fare could not be held. Search again.', 'Тариф не удалось удержать. Повторите поиск.', 'Tarifu neizdevās paturēt. Meklējiet vēlreiz.')],
  }),
  META: ({ x, t, name, mono }) => ({
    profile: x('Social networks', 'Социальные сети', 'Sociālie tīkli'),
    kind: t.owner,
    vouch: x('That the post exists with the text, the media and the visibility you approved, by its external ID', 'Что запись существует с одобренными вами текстом, медиа и видимостью, по её внешнему идентификатору', 'Ka ieraksts pastāv ar jūsu apstiprināto tekstu, mediju un redzamību, pēc tā ārējā ID'),
    not: x('Who sees the post, what the network does with it later, or that it stays published', 'Кто увидит запись, что сеть сделает с ней позже и останется ли она опубликованной', 'Kas ierakstu redz, ko tīkls ar to dara vēlāk un vai tas paliek publicēts'),
    write: x('By you, on their publishing page', 'Вами, на их странице публикации', 'Jūs pats, viņu publicēšanas lapā'),
    sees: x(
      'Account, page, text, media hash, visibility, schedule, publication status, external ID',
      'Аккаунт, страница, текст, хеш медиа, видимость, расписание, статус публикации, внешний идентификатор',
      'Konts, lapa, teksts, medija jaucējvērtība, redzamība, grafiks, publicēšanas statuss, ārējais ID',
    ),
    blind: x('Private messages, the list of followers, other pages of the account', 'Личные сообщения, список подписчиков, другие страницы аккаунта', 'Privātās ziņas, sekotāju saraksts, citas konta lapas'),
    there: x(
      `${name} uploads, processes and publishes on its own pages, under its content rules.`,
      `${name} загружает, обрабатывает и публикует на своих страницах, по своим правилам о содержимом.`,
      `${name} augšupielādē, apstrādā un publicē savās lapās pēc saviem satura noteikumiem.`,
    ),
    channel: x(`The status of the post at ${name}, by its external ID`, `Статус публикации в ${name} по её внешнему идентификатору`, `Ieraksta statuss pakalpojumā ${name} pēc tā ārējā ID`),
    object: [
      [x('Page', 'Страница', 'Lapa'), SITES.forum.name],
      [x('Text', 'Текст', 'Teksts'), x('“Tide tables 2027 are in print.”', '«Таблицы приливов 2027 вышли из печати.»', '„Plūdmaiņu tabulas 2027 ir iznākušas.“')],
      [x('Media hash', 'Хеш медиа', 'Medija jaucējvērtība'), mono(HASH.image)],
      [t.visibility, t.followers],
      [x('Schedule', 'Расписание', 'Grafiks'), x('29 Dec 2026, 15:00 EET', '29 декабря 2026, 15:00 EET', '2026. gada 29. decembrī, 15:00 EET')],
    ],
    ref: [x('External ID', 'Внешний идентификатор', 'Ārējais ID'), mono(REF.post)],
    // The post of the story does not exist before it is published, so what is only read is an earlier one.
    seen: [
      [x('Page', 'Страница', 'Lapa'), SITES.forum.name],
      [x('Text', 'Текст', 'Teksts'), x('“Winter hours start on 2 January.”', '«Зимние часы начинаются 2 января.»', '„Ziemas darba laiks sākas 2. janvārī.“')],
      [t.visibility, t.followers],
      [t.published, x('20 Dec 2026, 12:00 EET', '20 декабря 2026, 12:00 EET', '2026. gada 20. decembrī, 12:00 EET')],
      [x('External ID', 'Внешний идентификатор', 'Ārējais ID'), mono('pst_3m9k2v')],
    ],
    error: ['MEDIA_FORMAT_REJECTED', x('This image format is not supported.', 'Этот формат изображения не поддерживается.', 'Šis attēla formāts netiek atbalstīts.')],
  }),
  GOOGLE: ({ x, d, t, name, mono }) => ({
    profile: x('Calendar', 'Календарь', 'Kalendārs'),
    kind: t.adapterOwner,
    vouch: x('That one event exists with the time, the zone and the attendees you approved, read back by its ID', 'Что одно событие существует с одобренными вами временем, часовым поясом и участниками; оно перечитано по идентификатору', 'Ka viens notikums pastāv ar jūsu apstiprināto laiku, laika joslu un dalībniekiem; tas nolasīts pēc ID'),
    not: x('That the invitations were read or accepted, or what an attendee changes afterwards', 'Что приглашения прочитаны или приняты и что участник изменит потом', 'Ka ielūgumi ir izlasīti vai pieņemti un ko dalībnieks vēlāk maina'),
    write: t.viaApi,
    sees: x('One event: time, zone, attendees, notifications, its ID', 'Одно событие: время, часовой пояс, участники, уведомления, его идентификатор', 'Viens notikums: laiks, laika josla, dalībnieki, paziņojumi, tā ID'),
    blind: x('Other events and other calendars', 'Другие события и другие календари', 'Citi notikumi un citi kalendāri'),
    there: x(
      `${name} asks you on its own page to allow one calendar. What is asked and for how long is stated there.`,
      `${name} на своей странице просит разрешить один календарь. Что запрошено и на какой срок, указано там.`,
      `${name} savā lapā lūdz atļaut vienu kalendāru. Kas tiek lūgts un uz cik ilgu laiku, pateikts tur.`,
    ),
    channel: x(`The API of ${name}: the event, read back by its ID`, `API ${name}: событие, перечитанное по идентификатору`, `${name} API: notikums, nolasīts pēc tā ID`),
    object: [
      [x('Event', 'Событие', 'Notikums'), x('Flight to Lisbon', 'Перелёт в Лиссабон', 'Lidojums uz Lisabonu')],
      [x('Starts', 'Начало', 'Sākums'), d.c.flight.departs],
      [x('Ends', 'Конец', 'Beigas'), d.c.flight.arrives],
      [x('Attendees', 'Участники', 'Dalībnieki'), `${PEOPLE.owner}, ${PEOPLE.receiver}`],
      [x('Notifications', 'Уведомления', 'Paziņojumi'), x('Invitation by email, reminder 3 hours before', 'Приглашение по почте, напоминание за 3 часа', 'Ielūgums e-pastā, atgādinājums 3 stundas iepriekš')],
    ],
    ref: [x('Event ID', 'Идентификатор события', 'Notikuma ID'), mono(REF.event)],
    seen: [
      [x('Event', 'Событие', 'Notikums'), x('Call with the publisher', 'Звонок издателю', 'Zvans izdevējam')],
      [x('Starts', 'Начало', 'Sākums'), x('8 Jan 2027, 10:00 EET', '8 января 2027, 10:00 EET', '2027. gada 8. janvārī, 10:00 EET')],
      [x('Ends', 'Конец', 'Beigas'), x('8 Jan 2027, 10:30 EET', '8 января 2027, 10:30 EET', '2027. gada 8. janvārī, 10:30 EET')],
      [x('Event ID', 'Идентификатор события', 'Notikuma ID'), mono('evt_2k7f4c')],
    ],
    error: ['403 calendar_scope_denied', x('Access to this calendar was not granted.', 'Доступ к этому календарю не предоставлен.', 'Piekļuve šim kalendāram nav piešķirta.')],
  }),
  YOUTUBE: ({ x, t, name, mono }) => ({
    profile: x('Video hosting', 'Видеохостинг', 'Video mitināšana'),
    kind: t.adapterOwner,
    vouch: x('That the file with the approved hash was uploaded, and the visibility the service reports for it', 'Что файл с одобренным хешем загружен, и ту видимость, о которой сообщает сервис', 'Ka fails ar apstiprināto jaucējvērtību ir augšupielādēts, un redzamību, par kuru ziņo pakalpojums'),
    not: x('How long processing takes, the moderation of the service, or who watches the video', 'Сколько продлится обработка, модерацию сервиса и то, кто посмотрит видео', 'Cik ilgi notiks apstrāde, pakalpojuma moderāciju un to, kas video skatās'),
    write: t.viaApi,
    sees: x('Channel, video ID, processing status, visibility', 'Канал, идентификатор видео, статус обработки, видимость', 'Kanāls, video ID, apstrādes statuss, redzamība'),
    blind: x('Viewers, comments, income, other channels', 'Зрители, комментарии, доходы, другие каналы', 'Skatītāji, komentāri, ienākumi, citi kanāli'),
    there: x(
      `${name} asks you on its own page to allow uploads to one channel. Processing follows its own rules and takes its own time.`,
      `${name} на своей странице просит разрешить загрузку на один канал. Обработка идёт по правилам и в сроки самого сервиса.`,
      `${name} savā lapā lūdz atļaut augšupielādi vienā kanālā. Apstrāde notiek pēc paša pakalpojuma noteikumiem un tā tempā.`,
    ),
    channel: x(`The API of ${name}: the video, read back by its ID`, `API ${name}: видео, перечитанное по идентификатору`, `${name} API: video, nolasīts pēc tā ID`),
    object: [
      [t.channel, SITES.forum.name],
      [x('Video', 'Видео', 'Video'), x('“Reading the tide tables”', '«Как читать таблицы приливов»', '„Kā lasīt plūdmaiņu tabulas“')],
      [x('File hash', 'Хеш файла', 'Faila jaucējvērtība'), mono(HASH.video)],
      [t.visibility, t.private],
    ],
    ref: [x('Video ID', 'Идентификатор видео', 'Video ID'), mono(REF.video)],
    seen: [
      [t.channel, SITES.forum.name],
      [x('Video', 'Видео', 'Video'), x('“The harbor in winter”', '«Гавань зимой»', '„Osta ziemā“')],
      [t.visibility, t.public],
      [x('Video ID', 'Идентификатор видео', 'Video ID'), mono('vid_9t3b6w')],
    ],
    error: ['413 upload_too_large', x('The file is larger than this channel may upload.', 'Файл больше, чем разрешено загружать на этот канал.', 'Fails ir lielāks, nekā šajā kanālā atļauts augšupielādēt.')],
  }),
  YANDEX: ({ x, d, t, name, mono }) => ({
    profile: x('Calendar and business API', 'Календарь и бизнес-API', 'Kalendārs un biznesa API'),
    kind: t.owner,
    vouch: x('Only what was observed: the recipient, the time, the zone and the version of an item that already exists', 'Только наблюдённое: получателя, время, часовой пояс и версию уже существующей записи', 'Tikai novēroto: jau esoša ieraksta saņēmēju, laiku, laika joslu un versiju'),
    not: x('Any change of the item: PactLatch writes nothing there, so it cannot make, correct or undo one', 'Любое изменение записи: PactLatch туда ничего не пишет и потому не может её создать, исправить или отменить', 'Jebkuru ieraksta izmaiņu: PactLatch tur neko neraksta, tāpēc nevar to izveidot, labot vai atsaukt'),
    write: x('Unavailable. Observe: read only', 'Недоступна: режим наблюдения (observe)', 'Nav pieejama: novērošanas režīms (observe)'),
    sees: x(
      'Recipient, time and zone, item version, state, confirmation by the source',
      'Получатель, время и часовой пояс, версия записи, состояние, подтверждение источника',
      'Saņēmējs, laiks un laika josla, ieraksta versija, stāvoklis, avota apstiprinājums',
    ),
    blind: x('The text of the item, other items, the address book', 'Текст записи, другие записи, адресная книга', 'Ieraksta teksts, citi ieraksti, adrešu grāmata'),
    there: x(
      `You create or change the item at ${name} yourself. PactLatch sends nothing there.`,
      `Вы сами создаёте или меняете запись в ${name}. PactLatch туда ничего не отправляет.`,
      `Ierakstu pakalpojumā ${name} jūs veidojat vai maināt pats. PactLatch turp neko nesūta.`,
    ),
    channel: x(`The read-only API of ${name}, by the ID of the item`, `API ${name} только для чтения, по идентификатору записи`, `${name} tikai lasāmais API pēc ieraksta ID`),
    object: [
      [x('Item', 'Запись', 'Ieraksts'), x('Pickup at Lisbon airport', 'Встреча в аэропорту Лиссабона', 'Sagaidīšana Lisabonas lidostā')],
      [d.c.labels.recipient, PEOPLE.receiver],
      [x('Time and zone', 'Время и часовой пояс', 'Laiks un laika josla'), x('12 Feb 2027, 09:45 WET', '12 февраля 2027, 09:45 WET', '2027. gada 12. februārī, 09:45 WET')],
      [x('Item version', 'Версия записи', 'Ieraksta versija'), '3'],
    ],
    ref: [x('Item ID', 'Идентификатор записи', 'Ieraksta ID'), mono(REF.item)],
    seen: [
      [x('Item', 'Запись', 'Ieraksts'), x('Van booked for the book fair', 'Фургон на книжную ярмарку', 'Furgons grāmatu gadatirgum')],
      [x('Time and zone', 'Время и часовой пояс', 'Laiks un laika josla'), x('20 Jan 2027, 08:00 EET', '20 января 2027, 08:00 EET', '2027. gada 20. janvārī, 08:00 EET')],
      [x('Item version', 'Версия записи', 'Ieraksta versija'), '1'],
      [x('Item ID', 'Идентификатор записи', 'Ieraksta ID'), mono('itm_7c1p5d')],
    ],
    error: ['403 item_not_shared', x('This item is not shared for reading.', 'Доступ к чтению этой записи не открыт.', 'Šis ieraksts nav koplietots lasīšanai.')],
  }),
  BILLING: ({ x, p, t, m, name, mono }) => ({
    profile: x('Subscriptions, billing and payments', 'Подписки, биллинг и платежи', 'Abonementi, norēķini un maksājumi'),
    kind: t.adapter,
    vouch: x('The authorization, the capture and the refund as the provider reports each, in test mode', 'Авторизацию, списание и возврат в том виде, как о каждом сообщает провайдер, в тестовом режиме', 'Autorizāciju, iekasēšanu un atmaksu tā, kā par katru ziņo sniedzējs, testa režīmā'),
    not: x('The decision of the bank, a later dispute of the charge, or anything about the card', 'Решение банка, последующее оспаривание списания и всё, что касается карты', 'Bankas lēmumu, vēlāku maksājuma apstrīdēšanu un visu, kas attiecas uz karti'),
    write: x('Through their API, in test mode', 'Через их API, в тестовом режиме', 'Caur viņu API, testa režīmā'),
    sees: x(
      'Plan, period, auto-renewal, amount, provider ID; authorization, capture and refund status',
      'План, период, автопродление, сумма, идентификатор у провайдера; статусы авторизации, списания и возврата',
      'Plāns, periods, automātiskā atjaunošana, summa, sniedzēja ID; autorizācijas, iekasēšanas un atmaksas statuss',
    ),
    blind: x('Card number, expiry date, security code', 'Номер карты, срок действия, код безопасности', 'Kartes numurs, derīguma termiņš, drošības kods'),
    there: x(
      `You enter the card in the hosted form of ${name}. The bank's checks and the provider's rules apply there.`,
      `Карту вы вводите в защищённой форме ${name}. Там действуют проверки банка и правила провайдера.`,
      `Karti ievadāt ${name} drošajā formā. Tur darbojas bankas pārbaudes un sniedzēja noteikumi.`,
    ),
    channel: x(`The API of ${name} in test mode: the payment, read back by its ID`, `API ${name} в тестовом режиме: платёж, перечитанный по идентификатору`, `${name} API testa režīmā: maksājums, nolasīts pēc tā ID`),
    object: [
      [x('Plan', 'План', 'Plāns'), x('Quay Forum Supporter, yearly', 'Quay Forum Supporter, годовой', 'Quay Forum Supporter, gada')],
      [x('Period', 'Период', 'Periods'), x('12 months', '12 месяцев', '12 mēneši')],
      [x('Auto-renewal', 'Автопродление', 'Automātiskā atjaunošana'), x('On: renews 29 Dec 2027', 'Включено: продление 29 декабря 2027', 'Ieslēgta: atjaunojas 2027. gada 29. decembrī')],
      [t.amount, m(PLAN.year)],
      [p.labels.environment, x('Test: no real money moves', 'Тест: настоящие деньги не движутся', 'Tests: īsta nauda nekustas')],
    ],
    ref: [x('Provider ID', 'Идентификатор у провайдера', 'Sniedzēja ID'), mono(REF.payment)],
    seen: [
      [x('Plan', 'План', 'Plāns'), x('Quay Forum Supporter, monthly', 'Quay Forum Supporter, месячный', 'Quay Forum Supporter, mēneša')],
      [t.charged, m(PLAN.month)],
      [x('Capture', 'Списание', 'Iekasēšana'), x('29 Nov 2026, 09:00 EET', '29 ноября 2026, 09:00 EET', '2026. gada 29. novembrī, 09:00 EET')],
      [p.labels.environment, x('Test: no real money moves', 'Тест: настоящие деньги не движутся', 'Tests: īsta nauda nekustas')],
      [x('Provider ID', 'Идентификатор у провайдера', 'Sniedzēja ID'), mono('pay_test_3g5v8r')],
    ],
    error: ['card_declined', x('The card was declined. No amount was reserved.', 'Карта отклонена. Сумма не зарезервирована.', 'Karte noraidīta. Summa nav rezervēta.')],
  }),
  COMMERCE: ({ x, d, t, m, name, mono }) => ({
    profile: x('Shops, CRM and helpdesk', 'Магазины, CRM и служба поддержки', 'Veikali, CRM un palīdzības dienests'),
    kind: t.owner,
    vouch: x('That the order and the ticket hold the change you approved, read back by their numbers', 'Что в заказе и обращении записано одобренное вами изменение; оно перечитано по номерам', 'Ka pasūtījumā un pieteikumā ir jūsu apstiprinātā izmaiņa; tā nolasīta pēc numuriem'),
    not: x('The shipping itself, the answers of the shop staff, or a change the shop makes later', 'Саму доставку, ответы сотрудников магазина и изменения, которые магазин внесёт позже', 'Pašu piegādi, veikala darbinieku atbildes un izmaiņas, ko veikals veic vēlāk'),
    write: x("Through the shop's side, one command at a time", 'Через сторону магазина, по одной команде', 'Caur veikala pusi, pa vienai komandai'),
    sees: x(
      'The order, its delivery address and shipping state; the ticket, its assignee, a reply by its digest',
      'Заказ, его адрес доставки и состояние отправки; обращение, его исполнитель, ответ по дайджесту',
      'Pasūtījums, tā piegādes adrese un nosūtīšanas stāvoklis; atbalsta pieteikums, tā izpildītājs, atbilde pēc īssavilkuma',
    ),
    blind: x('Other orders, other customers, internal notes of the helpdesk', 'Другие заказы, другие покупатели, внутренние заметки поддержки', 'Citi pasūtījumi, citi klienti, palīdzības dienesta iekšējās piezīmes'),
    there: x(
      `${name} asks you to sign in on its page. Whether an order can still be changed is decided by its rules.`,
      `${name} просит войти на своей странице. Можно ли ещё изменить заказ, решают правила магазина.`,
      `${name} lūdz pierakstīties savā lapā. Vai pasūtījumu vēl var mainīt, nosaka veikala noteikumi.`,
    ),
    channel: x(`The order and ticket records of ${name}, read back by their numbers`, `Записи ${name} о заказе и обращении, перечитанные по номерам`, `${name} pasūtījuma un atbalsta pieteikuma ieraksti, nolasīti pēc numuriem`),
    object: [
      [x('Order', 'Заказ', 'Pasūtījums'), d.items.book],
      [t.asked, x('Change the delivery address before shipping', 'Изменить адрес доставки до отправки', 'Mainīt piegādes adresi pirms nosūtīšanas')],
      [x('New address', 'Новый адрес', 'Jaunā adrese'), ADDRESS.next],
      [d.c.terms.total, m(ITEMS.book)],
    ],
    ref: [x('Order number', 'Номер заказа', 'Pasūtījuma numurs'), mono(REF.order)],
    seen: [
      [x('Order', 'Заказ', 'Pasūtījums'), x('A pocket atlas, 1 copy', 'Карманный атлас, 1 экземпляр', 'Kabatas atlants, 1 eksemplārs')],
      [x('Shipping', 'Отправка', 'Nosūtīšana'), x('Shipped 11 Dec 2026, delivered 14 Dec 2026', 'Отправлен 11 декабря 2026, доставлен 14 декабря 2026', 'Nosūtīts 2026. gada 11. decembrī, piegādāts 14. decembrī')],
      [x('Order number', 'Номер заказа', 'Pasūtījuma numurs'), mono('PL-2174')],
    ],
    error: ['order_already_shipped', x('This order has shipped. Its address can no longer be changed.', 'Заказ уже отправлен. Изменить его адрес больше нельзя.', 'Pasūtījums jau nosūtīts. Tā adresi vairs nevar mainīt.')],
  }),
  UNKNOWN: ({ locale, x, t, name, mono }) => ({
    profile: x('A system unknown in advance', 'Заранее неизвестная система', 'Iepriekš nezināma sistēma'),
    kind: t.generator,
    vouch: x('That the issue record and the stock count stand as the contract reads them back, with an audit entry for each', 'Что запись о выдаче и остаток на складе таковы, какими их перечитал контракт, с записью аудита о каждом', 'Ka izsnieguma ieraksts un krājuma atlikums ir tādi, kā tos nolasa līgums, ar audita ierakstu par katru'),
    not: x('Anything outside the generated contract: only the contract was run, and no adapter was tested on this system', 'Всё за пределами сгенерированного контракта: запускался только контракт, адаптер на этой системе не проверялся', 'Visu ārpus ģenerētā līguma: palaists tikai līgums, un adapteris šajā sistēmā nav pārbaudīts'),
    write: x('Through a contract generated from their schema', 'Через контракт, сгенерированный по их схеме', 'Caur līgumu, kas ģenerēts no viņu shēmas'),
    sees: x(
      'The issue record, the stock count, a revocation, and the audit entry of each',
      'Запись о выдаче, остаток на складе, отзыв выдачи и запись аудита о каждом',
      'Izsnieguma ieraksts, krājuma atlikums, atsaukums un katra audita ieraksts',
    ),
    blind: x('Other stock, other employees, anything the schema does not name', 'Остальной склад, другие сотрудники, всё, чего нет в схеме', 'Citi krājumi, citi darbinieki, viss, kā nav shēmā'),
    there: x(
      `Sign-in and stock rules belong to ${name}. An outside developer connected them by the schema.`,
      `Вход и правила склада принадлежат ${name}. Их подключил по схеме внешний разработчик.`,
      `Pierakstīšanās un noliktavas noteikumi pieder ${name}. Tos pēc shēmas pieslēdza ārējs izstrādātājs.`,
    ),
    channel: x('The same contract: the issue record and the stock count, read back', 'Тот же контракт: запись о выдаче и остаток, перечитанные', 'Tas pats līgums: izsnieguma ieraksts un atlikums, nolasīti atkārtoti'),
    object: [
      [t.asked, pick3(locale, stores.object.label)],
      [x('Units', 'Единиц', 'Vienības'), '1'],
      [x('In stock', 'На складе', 'Noliktavā'), x('1: the last unit', '1: последняя единица', '1: pēdējā vienība')],
      [x('Revocation', 'Отзыв выдачи', 'Izsnieguma atsaukums'), x('Through the same contract, with an audit entry', 'Через тот же контракт, с записью аудита', 'Caur to pašu līgumu, ar audita ierakstu')],
    ],
    ref: [x('Issue record', 'Запись о выдаче', 'Izsnieguma ieraksts'), mono(REF.issue)],
    seen: [
      [x('Issue', 'Выдача', 'Izsniegums'), x('A label printer', 'Принтер этикеток', 'Etiķešu printeris')],
      [x('Issued', 'Выдано', 'Izsniegts'), x('2 Dec 2026, to staff number E-0207', '2 декабря 2026, табельный номер E-0207', '2026. gada 2. decembrī, darbinieka numurs E-0207')],
      [x('In stock after it', 'Остаток после выдачи', 'Atlikums pēc tam'), '3'],
      [x('Issue record', 'Запись о выдаче', 'Izsnieguma ieraksts'), mono('iss_8k2n5v')],
    ],
    error: ['STOCK_COUNT_LOCKED', x('A stock count is in progress. Issues are paused.', 'Идёт инвентаризация. Выдача приостановлена.', 'Notiek inventarizācija. Izsniegšana ir apturēta.')],
  }),
};

const home = (x: Kit['x']): AppSpec['acts'] => ({ home: { text: x('Go to Home', 'На главную', 'Uz sākumu'), kind: 'quiet' } });

// The states only one profile has.
const EXTRA: Record<Id, (k: Kit, o: Told, w: Wire) => Record<string, () => AppSpec>> = {
  BOOKING: ({ x, d, t, m, name, page, compare }) => ({
    'cancellation-paid': () =>
      page({
        title: x('Cancellation is no longer free', 'Отмена больше не бесплатная', 'Atcelšana vairs nav bez maksas'),
        lead: x(
          `${name} still asks ${m(ITEMS.hotel)}, but free cancellation was removed. Your approval of the earlier terms is void, and nothing was reserved or charged.`,
          `${name} по-прежнему просит ${m(ITEMS.hotel)}, но бесплатная отмена убрана. Одобрение прежних условий недействительно, ничего не забронировано и не списано.`,
          `${name} joprojām prasa ${m(ITEMS.hotel)}, taču bezmaksas atcelšana ir noņemta. Piekrišana iepriekšējiem noteikumiem vairs nav spēkā, nekas nav rezervēts un nekas nav iekasēts.`,
        ),
        marks: [[d.axes.action, mark(d.action.review)]],
        blocks: [
          compare(
            x(`Terms of the stay at ${name}, agreed and now`, `Условия проживания в ${name}: согласовано и сейчас`, `Uzturēšanās noteikumi ${name}: saskaņots un tagad`),
            [d.c.labels.agreed, d.c.labels.now],
            t.same,
            [
              { term: t.stay, both: x('3 nights', '3 ночи', '3 naktis') },
              {
                term: d.c.terms.cancellation,
                a: d.c.termValues.cancellation,
                b: x('No free cancellation', 'Бесплатной отмены нет', 'Bezmaksas atcelšanas nav'),
                changed: true,
                why: x(`Removed at ${name} after you agreed`, `Убрана на стороне ${name} после вашего согласия`, `Noņemta ${name} pusē pēc jūsu piekrišanas`),
              },
              { term: d.c.terms.total, both: m(ITEMS.hotel) },
            ],
            true,
          ),
        ],
        acts: { review: d.c.actions.review },
      }),
    'hotel-timezone': () =>
      page({
        title: x("Dates in the hotel's time", 'Даты по времени отеля', 'Datumi pēc viesnīcas laika'),
        lead: x(
          `${name} is in Lisbon. Every date of the stay is shown in the hotel's zone, WET, with your own time beside it.`,
          `${name} находится в Лиссабоне. Каждая дата проживания показана в поясе отеля, WET, а рядом стоит ваше время.`,
          `${name} atrodas Lisabonā. Katrs uzturēšanās datums rādīts viesnīcas joslā, WET, un blakus ir jūsu laiks.`,
        ),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x("Hotel's time zone", 'Часовой пояс отеля', 'Viesnīcas laika josla'), x('Lisbon, WET (UTC+0)', 'Лиссабон, WET (UTC+0)', 'Lisabona, WET (UTC+0)')],
              [x('Your time zone', 'Ваш часовой пояс', 'Jūsu laika josla'), 'EET (UTC+2)'],
              [x('Check-in from', 'Заезд с', 'Iebraukšana no'), { text: x('12 Feb 2027, 15:00 WET', '12 февраля 2027, 15:00 WET', '2027. gada 12. februārī, 15:00 WET'), note: x('17:00 EET for you', 'для вас 17:00 EET', 'jums 17:00 EET') }],
              [x('Check-out until', 'Выезд до', 'Izbraukšana līdz'), { text: x('15 Feb 2027, 11:00 WET', '15 февраля 2027, 11:00 WET', '2027. gada 15. februārī, 11:00 WET'), note: x('13:00 EET for you', 'для вас 13:00 EET', 'jums 13:00 EET') }],
              [x('Nights', 'Ночей', 'Naktis'), x("3, counted by the hotel's dates", '3, считаются по датам отеля', '3, skaitītas pēc viesnīcas datumiem')],
              [x('Zone taken from', 'Пояс взят из', 'Josla ņemta no'), x(`The booking record of ${name}`, `Записи о брони в ${name}`, `${name} rezervācijas ieraksta`)],
            ],
          },
          {
            kind: 'text',
            text: x(
              'A date is never shown without its zone, and PactLatch never moves a date to another day.',
              'Дата никогда не показывается без часового пояса, и PactLatch не переносит дату на другой день.',
              'Datums nekad netiek rādīts bez laika joslas, un PactLatch nepārceļ datumu uz citu dienu.',
            ),
          },
        ],
      }),
  }),
  CARRIER: ({ x, d, t, name, mono, day, signed, ring, waits, running, done, page, stages }, o, w) => {
    const held: Stage = { title: d.stages.booking, status: mark(d.stages.held), by: d.stages.record.booking, rows: [o.ref, [t.observed, d.at.observed]] };
    const paid: Stage = {
      title: d.stages.payment,
      status: mark(d.stages.paid),
      by: d.stages.record.payment,
      rows: [
        [d.c.terms.total, d.now],
        [x(`Request at ${name}`, `Запрос в ${name}`, `Pieprasījums ${name} pusē`), mono(IDS.request)],
        [t.observed, d.at.observed],
      ],
    };
    const noTicket: Stage = {
      title: d.stages.ticket,
      status: mark(d.stages.not_issued),
      by: d.stages.record.ticket,
      note: x('A charge is not a ticket. The ticket is read from a separate record.', 'Списание не равно билету. Билет читается из отдельной записи.', 'Maksājums nav biļete. Biļeti nolasa no atsevišķa ieraksta.'),
    };
    const again = x('Read the ticket status again', 'Перечитать статус билета', 'Pārlasīt biļetes statusu');
    return {
      reserved: () =>
        page({
          title: x('Reserved, not paid', 'Забронировано, не оплачено', 'Rezervēts, nav apmaksāts'),
          lead: x(
            `${name} holds a seat under the reference ${IDS.booking}. Nothing is paid and no ticket exists.`,
            `${name} удерживает место по брони ${IDS.booking}. Ничего не оплачено, и билета нет.`,
            `${name} tur vietu ar rezervācijas numuru ${IDS.booking}. Nekas nav apmaksāts, un biļetes nav.`,
          ),
          marks: running,
          blocks: [
            stages([
              held,
              { title: d.stages.payment, status: waits(d.stages.not_started), by: d.stages.record.payment, rows: [[t.charged, t.nothing]] },
              { title: d.stages.ticket, status: waits(d.stages.not_started), by: d.stages.record.ticket },
            ]),
          ],
        }),
      paid: () =>
        page({
          title: x('Paid, ticket not issued', 'Оплачено, билет не выпущен', 'Apmaksāts, biļete nav izdota'),
          lead: x(
            `${name} confirmed a charge of ${d.now}. Its ticketing record shows no ticket yet, so you do not hold one.`,
            `${name} подтверждает списание ${d.now}. В системе выпуска билетов билета пока нет, поэтому у вас его нет.`,
            `${name} apstiprina ${d.now} iekasēšanu. Biļešu sistēmā biļetes vēl nav, tātad jums tās nav.`,
          ),
          marks: running,
          blocks: [
            stages([
              held,
              paid,
              noTicket,
            ]),
            {
              kind: 'facts',
              rows: [
                [x('Charged at', 'Время списания', 'Iekasēšanas laiks'), d.at.sent],
                [x('Ticket status last read', 'Статус билета прочитан', 'Biļetes statuss nolasīts'), d.at.observed],
                [x(`${name} states`, `${name} заявляет`, `${name} norāda`), x('A ticket follows within 15 minutes of the charge', 'Билет выпускается в течение 15 минут после списания', 'Biļete tiek izdota 15 minūšu laikā pēc iekasēšanas')],
                [x('If none by then', 'Если к тому времени билета нет', 'Ja līdz tam biļetes nav'), x('This page offers a dispute', 'Эта страница предложит открыть спор', 'Šī lapa piedāvās atvērt strīdu')],
                [x('Paid again by a new reading', 'Повторная оплата при новом чтении', 'Atkārtota samaksa, nolasot vēlreiz'), x('Never: a reading sends nothing', 'Никогда: чтение ничего не отправляет', 'Nekad: nolasīšana neko nenosūta')],
              ],
            },
          ],
          acts: { recheck: again },
          events: { overdue: x('No ticket after 15 minutes', 'Через 15 минут билета нет', 'Pēc 15 minūtēm biļetes nav') },
        }),
      'ticket-overdue': () =>
        page({
          title: x('Paid, ticket overdue', 'Оплачено, билет просрочен', 'Apmaksāts, biļete kavējas'),
          lead: x(
            `${name} charged ${d.now} and has issued no ticket in the 15 minutes it states. You hold no ticket.`,
            `${name} списал ${d.now} и за заявленные 15 минут билет не выпустил. Билета у вас нет.`,
            `${name} iekasēja ${d.now} un norādītajās 15 minūtēs biļeti neizdeva. Biļetes jums nav.`,
          ),
          marks: [[d.stages.ticket, ring(x('Overdue', 'Просрочен', 'Kavējas'), 'alert')]],
          blocks: [
            stages([held, paid, noTicket]),
            {
              kind: 'facts',
              rows: [
                [x('Charged at', 'Время списания', 'Iekasēšanas laiks'), d.at.sent],
                [x('Ticket status last read', 'Статус билета прочитан', 'Biļetes statuss nolasīts'), x('29 Dec 2026, 14:28 EET', '29 декабря 2026, 14:28 EET', '2026. gada 29. decembrī, 14:28 EET')],
                [x(`Limit ${name} states`, `Срок, заявленный ${name}`, `${name} norādītais termiņš`), x('15 minutes, passed at 14:27 EET', '15 минут, истёк в 14:27 EET', '15 minūtes, beidzās 14:27 EET')],
                [x('Sent again by PactLatch', 'Повторно отправлено PactLatch', 'PactLatch nosūtīja atkārtoti'), t.nothing],
                [x('A dispute carries', 'В спор войдут', 'Strīdā iekļauj'), x('The charge, the three readings and the terms you approved', 'Списание, три чтения и условия, которые вы одобрили', 'Iekasēšanu, trīs nolasījumus un jūsu apstiprinātos noteikumus')],
              ],
            },
          ],
          acts: { dispute: x('Open a dispute', 'Открыть спор', 'Atvērt strīdu'), recheck: { text: again, kind: 'quiet' } },
        }),
      ticketed: () =>
        page({
          title: x('Ticket issued', 'Билет выпущен', 'Biļete izdota'),
          lead: x(
            `The seat, the charge and the ticket were each read from its own record at ${name}. All three are confirmed.`,
            `Место, списание и билет прочитаны каждый из своей записи в ${name}. Подтверждены все три.`,
            `Vieta, maksājums un biļete nolasīti katrs no sava ieraksta ${name} pusē. Apstiprināti visi trīs.`,
          ),
          marks: done,
          blocks: [stages([held, paid, { title: d.stages.ticket, status: mark(d.stages.issued), by: d.stages.record.ticket, rows: [o.ref, [x('Issued', 'Выпущен', 'Izdota'), d.at.issued]] }])],
        }),
      // The same booking as on the overdue page: the ticket came after the hour the airline states.
      'ticketed-late': () =>
        page({
          title: x('Ticket issued late', 'Билет выпущен с опозданием', 'Biļete izdota ar kavēšanos'),
          lead: x(
            `${name} issued the ticket at 14:29 EET, two minutes after its own limit. You hold a ticket, and nothing was charged again.`,
            `${name} выпускает билет в 14:29 EET, на две минуты позже своего срока. Билет у вас есть, повторно ничего не списано.`,
            `${name} izdeva biļeti 14:29 EET, divas minūtes pēc sava termiņa. Biļete jums ir, un nekas nav iekasēts vēlreiz.`,
          ),
          marks: done,
          blocks: [
            stages([held, paid, { title: d.stages.ticket, status: mark(d.stages.issued), by: d.stages.record.ticket, rows: [o.ref, [x('Issued', 'Выпущен', 'Izdota'), day('14:29')], [t.observed, day('14:30')]] }]),
            { kind: 'facts', rows: signed(BESIDE.late) },
          ],
        }),
      dispute: () =>
        page({
          title: x('Dispute the missing ticket', 'Оспорить отсутствие билета', 'Apstrīdēt neizdoto biļeti'),
          lead: x(
            `${name} charged ${d.now} and issued no ticket in time. A dispute books nothing, pays nothing and cancels nothing.`,
            `${name} списал ${d.now} и не выпустил билет в срок. Спор ничего не бронирует, не оплачивает и не отменяет.`,
            `${name} iekasēja ${d.now} un laikā neizdeva biļeti. Strīds neko nerezervē, neapmaksā un neatceļ.`,
          ),
          blocks: [
            { kind: 'head', text: x('Attached automatically', 'Прикладывается автоматически', 'Tiek pievienots automātiski') },
            {
              kind: 'facts',
              rows: [
                [t.operation, mono(IDS.operation)],
                o.ref,
                [t.charged, [d.now, d.at.sent]],
                [d.stages.ticket, [ring(x('Not issued', 'Не выпущен', 'Nav izdota'), 'alert'), x('read at 14:28 EET', 'прочитано в 14:28 EET', 'nolasīts 14:28 EET')]],
              ],
            },
            {
              kind: 'form',
              action: w.to('submit'),
              submit: x('Send the dispute', 'Отправить спор', 'Nosūtīt strīdu'),
              cancel: { text: x('Back to the booking', 'Назад к брони', 'Atpakaļ pie rezervācijas'), href: w.to('back'), kind: 'quiet' },
              fields: [
                {
                  name: 'text',
                  label: x('What happened', 'Что произошло', 'Kas notika'),
                  area: true,
                  required: true,
                  value: x(`${d.now} was charged at 14:12 EET. There is no ticket.`, `В 14:12 EET списано ${d.now}. Билета нет.`, `14:12 EET iekasēts ${d.now}. Biļetes nav.`),
                  hint: x('Plain words are enough. The facts above do not need to be copied.', 'Достаточно простых слов. Факты выше переписывать не нужно.', 'Pietiek ar vienkāršiem vārdiem. Augstāk esošie fakti nav jāpārraksta.'),
                },
              ],
            },
          ],
        }),
      'dispute-opened': () =>
        page({
          title: x('Your dispute is open', 'Ваш спор открыт', 'Jūsu strīds ir atvērts'),
          lead: x(
            `${name} has the facts and your words. The charge stays as it is until it answers or issues the ticket.`,
            `У ${name} есть факты и ваши слова. Списание не меняется, пока авиакомпания не ответит или не выпустит билет.`,
            `${name} ir fakti un jūsu vārdi. Maksājums nemainās, līdz aviokompānija atbild vai izdod biļeti.`,
          ),
          blocks: [
            {
              kind: 'facts',
              rows: [
                [x('Reference', 'Номер спора', 'Strīda numurs'), mono(DISPUTE)],
                [x('State', 'Состояние', 'Stāvoklis'), ring(x('Open, no answer yet', 'Открыт, ответа пока нет', 'Atvērts, atbildes vēl nav'), 'open')],
                [x('Opened', 'Открыт', 'Atvērts'), [PEOPLE.owner, day('14:31')]],
                [x('Disputed', 'Оспаривается', 'Tiek apstrīdēts'), x(`${d.now} charged, no ticket issued`, `Списано ${d.now}, билет не выпущен`, `Iekasēts ${d.now}, biļete nav izdota`)],
                [t.operation, mono(IDS.operation)],
                o.ref,
              ],
            },
          ],
          acts: home(x),
        }),
      'fare-expired': () =>
        page({
          title: x('The fare deadline passed', 'Срок тарифа истёк', 'Tarifa termiņš beidzās'),
          lead: x(
            `${name} kept this fare until ${d.at.decideBy}. Nothing was reserved or charged, and the saved terms can no longer be used.`,
            `${name} держит этот тариф до ${d.at.decideBy}, и этот срок прошёл. Ничего не забронировано и не списано, сохранённые условия больше не действуют.`,
            `${name} šo tarifu turēja līdz ${d.at.decideBy}. Nekas nav rezervēts un nekas nav iekasēts, un saglabātie noteikumi vairs nav izmantojami.`,
          ),
          marks: [[d.axes.action, mark(d.action.expired)]],
          blocks: [
            {
              kind: 'facts',
              rows: [
                [x('Offer', 'Предложение', 'Piedāvājums'), mono(IDS.offer)],
                [d.c.labels.flight, d.route],
                [d.c.terms.total, d.now],
                [x('Fare kept until', 'Тариф действовал до', 'Tarifs bija spēkā līdz'), d.at.decideBy],
                [x('Reserved', 'Забронировано', 'Rezervēts'), t.nothing],
                [t.charged, t.nothing],
              ],
            },
          ],
          acts: { 'request-new-terms': x('Ask for new terms', 'Запросить новые условия', 'Lūgt jaunus noteikumus') },
        }),
    };
  },
  META: ({ x, d, t, name, mono, day, signed, running, done, page, compare, media }, o) => {
    const upload: Rows = [
      [x('Media hash', 'Хеш медиа', 'Medija jaucējvērtība'), mono(HASH.image)],
      [t.observed, d.at.observed],
    ];
    const due = x('29 Dec 2026, 15:00 EET', '29 декабря 2026, 15:00 EET', '2026. gada 29. decembrī, 15:00 EET');
    return {
      uploaded: () =>
        page({
          title: x('Media uploaded, not published', 'Медиа загружено, не опубликовано', 'Medijs augšupielādēts, nav publicēts'),
          lead: x(
            `${name} has the image. An upload is not a post: nobody can see anything yet.`,
            `Изображение уже в ${name}. Загрузка не равна публикации: пока никто ничего не видит.`,
            `Attēls ir pakalpojumā ${name}. Augšupielāde nav ieraksts: neviens vēl neko neredz.`,
          ),
          marks: running,
          blocks: [media('uploaded', upload, [])],
        }),
      processing: () =>
        page({
          title: x(`Processing at ${name}`, `Обработка в ${name}`, `Apstrāde pakalpojumā ${name}`),
          lead: x(
            `${name} is processing the uploaded image. Nothing is published, and this page sends nothing while it waits.`,
            `${name} обрабатывает загруженное изображение. Ничего не опубликовано, и эта страница ничего не отправляет, пока ждёт.`,
            `${name} apstrādā augšupielādēto attēlu. Nekas nav publicēts, un šī lapa gaidot neko nesūta.`,
          ),
          marks: running,
          blocks: [media('processing', upload, []), { kind: 'busy', text: x(`Reading the status at ${name}.`, `Читаем статус в ${name}.`, `Nolasa statusu pakalpojumā ${name}.`), rows: 1 }],
        }),
      published: () =>
        page({
          title: x('Post published', 'Запись опубликована', 'Ieraksts publicēts'),
          lead: x(
            `${name} shows the post under its own ID, visible to followers as agreed. Upload, processing and publication were read as three facts.`,
            `${name} показывает публикацию под собственным идентификатором, она видна подписчикам, как согласовано. Загрузка, обработка и публикация прочитаны как три факта.`,
            `${name} rāda ierakstu ar savu ID, un tas redzams sekotājiem, kā saskaņots. Augšupielāde, apstrāde un publicēšana nolasītas kā trīs fakti.`,
          ),
          marks: done,
          blocks: [
            media('published', upload, [
              o.ref,
              [t.visibility, [t.followers, { text: x('As agreed', 'Как согласовано', 'Kā saskaņots'), tone: 'held' }]],
              [t.published, due],
              [t.readBack, x('29 Dec 2026, 15:01 EET', '29 декабря 2026, 15:01 EET', '2026. gada 29. decembrī, 15:01 EET')],
            ]),
          ],
        }),
      'visibility-changed': () =>
        page({
          title: x('Visibility differs from the agreed', 'Видимость отличается от согласованной', 'Redzamība atšķiras no saskaņotās'),
          lead: x(
            `You agreed to a post for followers. ${name} would now publish it for anyone, so that consent is void and nothing was published.`,
            `Вы согласовали публикацию для подписчиков. Сейчас ${name} показал бы её любому, поэтому то согласие недействительно и ничего не опубликовано.`,
            `Jūs piekritāt ierakstam sekotājiem. Tagad ${name} to rādītu ikvienam, tāpēc tā piekrišana vairs nav spēkā un nekas nav publicēts.`,
          ),
          marks: [[d.axes.action, mark(d.action.review)]],
          blocks: [
            compare(x(`The post at ${name}, agreed and now`, `Публикация в ${name}: согласовано и сейчас`, `Ieraksts pakalpojumā ${name}: saskaņots un tagad`), [d.c.labels.agreed, d.c.labels.now], t.same, [
              { term: x('Page', 'Страница', 'Lapa'), both: SITES.forum.name },
              { term: x('Media hash', 'Хеш медиа', 'Medija jaucējvērtība'), both: mono(HASH.image) },
              {
                term: t.visibility,
                a: t.followers,
                b: t.public,
                changed: true,
                why: x(`The default of the page was changed at ${name} after you agreed`, `Настройку страницы по умолчанию изменили в ${name} после вашего согласия`, `Lapas noklusējums pakalpojumā ${name} mainīts pēc jūsu piekrišanas`),
              },
              { term: x('Schedule', 'Расписание', 'Grafiks'), both: due },
            ]),
          ],
          acts: {
            approve: {
              text: x('Approve for anyone', 'Одобрить для всех', 'Apstiprināt visiem'),
              kind: 'ink',
              says: x('This post only, once, at 15:00 EET. Later posts stay for followers.', 'Только эта запись, один раз, в 15:00 EET. Следующие записи остаются для подписчиков.', 'Tikai šis ieraksts, vienreiz, 15:00 EET. Nākamie ieraksti paliek sekotājiem.'),
            },
            deny: { text: t.refuse, says: t.final },
          },
        }),
      // The approval is a record and not a post: nothing is public before the hour of the schedule.
      'published-public': () =>
        page({
          title: x('Post published for anyone', 'Запись опубликована для всех', 'Ieraksts publicēts visiem'),
          lead: x(
            `${name} shows the post to anyone, without signing in, as you approved at 14:20 EET. Later posts stay for followers.`,
            `${name} показывает запись любому, без входа, как вы одобрили в 14:20 EET. Следующие записи остаются для подписчиков.`,
            `${name} rāda ierakstu ikvienam, bez pierakstīšanās, kā apstiprinājāt 14:20 EET. Nākamie ieraksti paliek sekotājiem.`,
          ),
          marks: done,
          blocks: [
            media('published', upload, [
              o.ref,
              [t.visibility, [t.public, { text: x('As approved', 'Как одобрено', 'Kā apstiprināts'), tone: 'held' }]],
              [t.published, due],
              [t.readBack, day('15:01')],
            ]),
            { kind: 'facts', rows: signed(BESIDE.public) },
          ],
        }),
      approved: () =>
        page({
          title: x('Approved, not published yet', 'Одобрено, ещё не опубликовано', 'Apstiprināts, vēl nav publicēts'),
          lead: x(
            `Your approval of the post for anyone is recorded. ${name} publishes it at 15:00 EET, and until then nobody can see it.`,
            `Ваше одобрение записи для всех сохранено. ${name} опубликует её в 15:00 EET, до этого её никто не видит.`,
            `Jūsu apstiprinājums ierakstam visiem ir saglabāts. ${name} to publicēs 15:00 EET, līdz tam to neviens neredz.`,
          ),
          marks: [[d.axes.action, mark(d.action.approved)], [d.axes.check, mark(d.check.pending)]],
          blocks: [
            {
              kind: 'facts',
              rows: [
                o.object[0],
                o.object[1],
                [t.visibility, t.public],
                [x('Approved', 'Одобрено', 'Apstiprināts'), [PEOPLE.owner, day('14:20')]],
                [x('Schedule', 'Расписание', 'Grafiks'), due],
                [t.operation, mono(BESIDE.public[0])],
                [x('Published so far', 'Опубликовано к этому моменту', 'Līdz šim publicēts'), t.nothing],
              ],
            },
          ],
        }),
    };
  },
  GOOGLE: ({ x, d, t, name, done, page }, o) => ({
    'event-created': () =>
      page({
        title: x(`Event confirmed at ${name}`, `Событие подтверждено в ${name}`, `Notikums apstiprināts: ${name}`),
        lead: x(
          `${name} stores the event. Time, attendees and notifications were read back, and each matches what you approved.`,
          `Событие сохранено в ${name}. Время, участники и уведомления перечитаны, и каждое совпадает с тем, что вы одобрили.`,
          `Notikums ir saglabāts pakalpojumā ${name}. Laiks, dalībnieki un paziņojumi nolasīti atkārtoti, un katrs sakrīt ar jūsu apstiprināto.`,
        ),
        marks: done,
        blocks: [
          {
            kind: 'parts',
            items: [
              { title: x('Time', 'Время', 'Laiks'), status: mark(d.check.match), rows: [o.object[1], o.object[2]] },
              { title: x('Attendees', 'Участники', 'Dalībnieki'), status: mark(d.check.match), rows: [o.object[3]] },
              { title: x('Notifications', 'Уведомления', 'Paziņojumi'), status: mark(d.check.match), rows: [o.object[4]] },
            ],
          },
          { kind: 'facts', rows: [o.ref, [t.readBack, d.at.observed]] },
        ],
      }),
    'time-zone': () =>
      page({
        title: x('Event time with its zone', 'Время события с часовым поясом', 'Notikuma laiks ar laika joslu'),
        lead: x(
          `The event starts in one zone and ends in another. Each time is shown with the zone ${name} stores for it.`,
          `Событие начинается в одном часовом поясе и заканчивается в другом. Каждое время показано с тем поясом, который хранится в ${name}.`,
          `Notikums sākas vienā laika joslā un beidzas citā. Katrs laiks rādīts ar joslu, kas tam saglabāta pakalpojumā ${name}.`,
        ),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Starts', 'Начало', 'Sākums'), { text: d.c.flight.departs, note: x('Riga', 'Рига', 'Rīga') }],
              [x('Ends', 'Конец', 'Beigas'), { text: d.c.flight.arrives, note: x('Lisbon; 11:25 EET in Riga', 'Лиссабон; в Риге 11:25 EET', 'Lisabona; Rīgā 11:25 EET') }],
              [x('Duration', 'Длительность', 'Ilgums'), x('4 h 45 min', '4 ч 45 мин', '4 h 45 min')],
              [x('Zone stored with the event', 'Пояс, сохранённый с событием', 'Ar notikumu saglabātā josla'), { text: 'Europe/Riga', code: true }],
              [x('You read this in', 'Вы читаете это в', 'Jūs to lasāt joslā'), 'EET (UTC+2)'],
            ],
          },
          {
            kind: 'text',
            text: x('A time is never shown without its zone.', 'Время никогда не показывается без часового пояса.', 'Laiks nekad netiek rādīts bez laika joslas.'),
          },
        ],
      }),
  }),
  YOUTUBE: ({ x, d, t, name, mono, running, done, page, compare, media }, o) => {
    const upload: Rows = [o.ref, [x('File hash', 'Хеш файла', 'Faila jaucējvērtība'), mono(HASH.video)], [t.observed, d.at.observed]];
    return {
      processing: () =>
        page({
          title: x('The video is being processed', 'Видео обрабатывается', 'Video tiek apstrādāts'),
          lead: x(
            `${name} has the file and is processing it. Nobody can watch the video yet.`,
            `Файл уже в ${name} и обрабатывается. Видео пока никто не может посмотреть.`,
            `Fails ir pakalpojumā ${name} un tiek apstrādāts. Video vēl neviens nevar noskatīties.`,
          ),
          marks: running,
          blocks: [media('processing', upload, []), { kind: 'busy', text: x(`Reading the status at ${name}.`, `Читаем статус в ${name}.`, `Nolasa statusu pakalpojumā ${name}.`), rows: 1 }],
        }),
      'visibility-decision': () =>
        page({
          title: x('Visibility change needs a decision', 'Смена видимости требует решения', 'Redzamības maiņai vajag lēmumu'),
          lead: x(
            `The video on the channel ${SITES.forum.name} is private. ${agent.name} asks to make it public, and nothing changes until you decide.`,
            `Видео на канале ${SITES.forum.name} закрытое. ${agent.name} просит сделать его публичным, и ничего не меняется, пока вы не решите.`,
            `Video kanālā ${SITES.forum.name} ir privāts. ${agent.name} lūdz to padarīt publisku, un nekas nemainās, kamēr neesat izlēmis.`,
          ),
          marks: [[d.axes.action, mark(d.action.awaiting_approval)]],
          blocks: [
            compare(
              x(`The video at ${name}, stored and asked`, `Видео в ${name}: сохранено и запрошено`, `Video pakalpojumā ${name}: saglabāts un lūgts`),
              [x('Stored now', 'Сохранено сейчас', 'Pašlaik saglabāts'), t.asked],
              x('Stored and asked', 'Сохранено и запрошено', 'Saglabāts un lūgts'),
              [
                { term: t.channel, both: SITES.forum.name },
                { term: o.ref[0], both: o.ref[1] },
                { term: t.visibility, a: t.private, b: t.public, changed: true, why: x('Anyone could then watch it', 'После этого его сможет посмотреть любой', 'Pēc tam to varētu skatīties ikviens') },
              ],
            ),
          ],
          acts: {
            approve: {
              text: x('Approve making it public', 'Одобрить публичный доступ', 'Apstiprināt publisku'),
              kind: 'ink',
              says: x('This video only. PactLatch then reads its visibility back.', 'Только это видео. Затем PactLatch перечитает его видимость.', 'Tikai šis video. Pēc tam PactLatch nolasīs tā redzamību.'),
            },
            deny: { text: t.refuse, says: t.final },
          },
        }),
      published: () =>
        page({
          title: x('Video published', 'Видео опубликовано', 'Video publicēts'),
          lead: x(
            `${name} shows the video as public on the channel ${SITES.forum.name}. Channel, visibility and status were each read back.`,
            `${name} показывает видео как публичное на канале ${SITES.forum.name}. Канал, видимость и статус перечитаны по отдельности.`,
            `${name} rāda video kā publisku kanālā ${SITES.forum.name}. Kanāls, redzamība un statuss nolasīti atkārtoti katrs atsevišķi.`,
          ),
          marks: done,
          blocks: [
            {
              kind: 'parts',
              items: [
                { title: t.channel, status: mark(d.check.match), rows: [[t.channel, SITES.forum.name]] },
                { title: t.visibility, status: mark(d.check.match), rows: [[t.visibility, t.public], [t.decided, x('29 Dec 2026, 14:20 EET', '29 декабря 2026, 14:20 EET', '2026. gada 29. decembrī, 14:20 EET')]] },
                { title: x('Status', 'Статус', 'Statuss'), status: mark(d.check.match), rows: [[x('Status', 'Статус', 'Statuss'), x('Processed, available', 'Обработано, доступно', 'Apstrādāts, pieejams')], o.ref, [t.readBack, x('29 Dec 2026, 14:21 EET', '29 декабря 2026, 14:21 EET', '2026. gada 29. decembrī, 14:21 EET')]] },
              ],
            },
          ],
        }),
    };
  },
  YANDEX: ({ x, d, t, name, mono, ring, readOnly, page }, o) => ({
    confirmed: () => {
      const source = ring(x('Confirmed by the source', 'Подтверждено источником', 'Avots apstiprināja'), 'held');
      return page({
        title: x(`Confirmed by ${name}`, `Источник ${name} подтверждает`, `Apstiprināja ${name}`),
        lead: x(
          `${name} is the source. Recipient, time, zone and item version were read from it, and PactLatch wrote nothing.`,
          `Источник — ${name}. Получатель, время, часовой пояс и версия записи прочитаны из него, а PactLatch ничего не записывал.`,
          `Avots ir ${name}. Saņēmējs, laiks, laika josla un ieraksta versija nolasīti no tā, un PactLatch neko neierakstīja.`,
        ),
        marks: readOnly,
        blocks: [
          {
            kind: 'facts',
            rows: [
              o.object[0],
              [d.c.labels.recipient, [PEOPLE.receiver, source]],
              [o.object[2][0], [o.object[2][1] as Cell, { text: 'Europe/Lisbon', code: true }, source]],
              [x('Item version', 'Версия записи', 'Ieraksta versija'), ['3', source]],
              [x('State', 'Состояние', 'Stāvoklis'), x('Accepted by the recipient', 'Принято получателем', 'Saņēmējs pieņēmis')],
              o.ref,
              [x('Read from the source', 'Прочитано из источника', 'Nolasīts no avota'), d.at.observed],
              [t.receipt, [mono(RECORD.YANDEX.receipt!), mark(d.signature.signed)]],
            ],
          },
        ],
      });
    },
  }),
  BILLING: ({ x, d, p, t, m, name, mono, signed, ring, waits, running, done, page, stages, compare }, o) => {
    const amt = m(PLAN.year);
    const by = x(`Recorded by ${name}, test mode`, `Записано в ${name}, тестовый режим`, `Ierakstīts ${name}, testa režīms`);
    // Authorisation, capture and refund are separate statuses of the provider. now: how many of them are confirmed.
    const pay = (now: 1 | 2 | 3): Block =>
      stages([
        { title: x('Authorization', 'Авторизация', 'Autorizācija'), status: ring(x('Authorized', 'Авторизовано', 'Autorizēts'), 'held'), by, rows: [o.ref, [x('Reserved on the card', 'Зарезервировано на карте', 'Rezervēts kartē'), amt], [t.observed, d.at.sent]] },
        {
          title: x('Capture', 'Списание', 'Iekasēšana'),
          status: now > 1 ? mark(d.stages.paid) : waits(d.stages.not_started),
          by,
          rows: now > 1 ? [[t.charged, amt], [t.observed, d.at.observed]] : [[t.charged, t.nothing]],
        },
        {
          title: d.stages.refund,
          status: now > 2 ? mark(d.stages.refunded) : waits(d.stages.not_started),
          by: x('A separate operation, linked to this payment', 'Отдельная операция, связанная с этим платежом', 'Atsevišķa operācija, saistīta ar šo maksājumu'),
          rows:
            now > 2
              ? [
                  [x('Refund ID', 'Идентификатор возврата', 'Atmaksas ID'), mono(REF.refund)],
                  [x('Linked to', 'Связан с', 'Saistīta ar'), mono(REF.payment)],
                  [t.amount, amt],
                  [t.asked, [agent.name, x('29 Dec 2026, 15:05 EET', '29 декабря 2026, 15:05 EET', '2026. gada 29. decembrī, 15:05 EET')]],
                  [x('Approved by', 'Одобрил', 'Apstiprināja'), [PEOPLE.owner, x('29 Dec 2026, 15:08 EET', '29 декабря 2026, 15:08 EET', '2026. gada 29. decembrī, 15:08 EET')]],
                  [x('Basis', 'Основание', 'Pamats'), x('Within 14 days of the capture', 'В течение 14 дней после списания', '14 dienu laikā pēc iekasēšanas')],
                  [t.observed, x('29 Dec 2026, 15:09 EET', '29 декабря 2026, 15:09 EET', '2026. gada 29. decembrī, 15:09 EET')],
                ]
              : undefined,
        },
      ]);
    return {
      'hosted-form': () =>
        page({
          title: x(`Card details go to ${name}`, `Данные карты вводятся в ${name}`, `Kartes dati nonāk pie ${name}`),
          lead: x(
            `The payment form is a page of ${name}, not of PactLatch. PactLatch never receives, stores or shows card data.`,
            `Платёжная форма — страница ${name}, а не PactLatch. PactLatch не получает, не хранит и не показывает данные карты.`,
            `Maksājuma forma ir ${name} lapa, nevis PactLatch. PactLatch nesaņem, neglabā un nerāda kartes datus.`,
          ),
          blocks: [
            {
              kind: 'facts',
              rows: [
                [x('Form served from', 'Форма открывается с', 'Forma tiek rādīta no'), mono(`pay.${PARTY.BILLING.domain}`)],
                [p.labels.environment, x('Test: no real money moves', 'Тест: настоящие деньги не движутся', 'Tests: īsta nauda nekustas')],
                [x('To pay there', 'К оплате там', 'Tur maksājams'), amt],
                [x('PactLatch receives', 'PactLatch получает', 'PactLatch saņem'), x('Provider ID, status, amount, currency', 'Идентификатор у провайдера, статус, сумму, валюту', 'Sniedzēja ID, statusu, summu, valūtu')],
                [x('PactLatch never receives', 'PactLatch никогда не получает', 'PactLatch nekad nesaņem'), { text: x('Card number, expiry date, security code, cardholder name', 'Номер карты, срок действия, код безопасности, имя держателя', 'Kartes numuru, derīguma termiņu, drošības kodu, kartes turētāja vārdu'), withheld: true }],
              ],
            },
          ],
        }),
      authorised: () =>
        page({
          title: x('Authorized, not captured', 'Авторизовано, не списано', 'Autorizēts, nav iekasēts'),
          lead: x(
            `${name} reserved ${amt} on the card in test mode. No money was taken: capture is a separate fact.`,
            `${name} резервирует ${amt} на карте в тестовом режиме. Деньги не списаны: списание — отдельный факт.`,
            `${name} testa režīmā rezervēja kartē ${amt}. Nauda nav iekasēta: iekasēšana ir atsevišķs fakts.`,
          ),
          marks: running,
          blocks: [pay(1)],
        }),
      captured: () =>
        page({
          title: x('Payment captured', 'Платёж списан', 'Maksājums iekasēts'),
          lead: x(
            `${name} confirmed the capture of ${amt} in test mode. No refund was asked for.`,
            `${name} подтверждает списание ${amt} в тестовом режиме. Возврат не запрашивался.`,
            `${name} apstiprina ${amt} iekasēšanu testa režīmā. Atmaksa nav lūgta.`,
          ),
          marks: done,
          blocks: [pay(2)],
        }),
      refunded: () =>
        page({
          title: x('Refund, a separate operation', 'Возврат — отдельная операция', 'Atmaksa ir atsevišķa operācija'),
          lead: x(
            `The refund of ${amt} has its own ID and is linked to the captured payment. The capture stays in the history as it happened.`,
            `У возврата ${amt} свой идентификатор, и он связан со списанным платежом. Списание остаётся в истории таким, каким было.`,
            `${amt} atmaksai ir savs ID, un tā ir saistīta ar iekasēto maksājumu. Iekasēšana paliek vēsturē tāda, kāda notika.`,
          ),
          marks: done,
          blocks: [pay(3), { kind: 'facts', rows: signed(BESIDE.refund) }],
        }),
      'plan-change': () =>
        page({
          title: x('Plan change, before you decide', 'Смена плана: до решения', 'Plāna maiņa: pirms lēmuma'),
          lead: x(
            `Plan, period and auto-renewal are stated before the decision. Nothing changes at ${name} until you decide.`,
            `План, период и автопродление названы до решения. В ${name} ничего не меняется, пока вы не решите.`,
            `Plāns, periods un automātiskā atjaunošana nosaukti pirms lēmuma. Pakalpojumā ${name} nekas nemainās, kamēr neesat izlēmis.`,
          ),
          marks: [[d.axes.action, mark(d.action.awaiting_approval)]],
          blocks: [
            compare(
              x(`The plan at ${name}, current and asked`, `План в ${name}: сейчас и запрошено`, `Plāns pakalpojumā ${name}: pašlaik un lūgts`),
              [x('Current', 'Сейчас', 'Pašlaik'), t.asked],
              x('Current and asked', 'Сейчас и запрошено', 'Pašlaik un lūgts'),
              [
                { term: x('Plan', 'План', 'Plāns'), a: x('Quay Forum Supporter, monthly', 'Quay Forum Supporter, месячный', 'Quay Forum Supporter, mēneša'), b: o.object[0][1] as Cell, changed: true },
                { term: x('Period', 'Период', 'Periods'), a: x('1 month', '1 месяц', '1 mēnesis'), b: o.object[1][1] as Cell, changed: true },
                {
                  term: x('Auto-renewal', 'Автопродление', 'Automātiskā atjaunošana'),
                  a: x('On: renews 29 Jan 2027', 'Включено: продление 29 января 2027', 'Ieslēgta: atjaunojas 2027. gada 29. janvārī'),
                  b: o.object[2][1] as Cell,
                  changed: true,
                  why: x('It renews by itself each year until you switch it off', 'Продлевается само каждый год, пока вы его не отключите', 'Atjaunojas pati katru gadu, līdz to izslēdzat'),
                },
                { term: t.amount, a: x(`${m(PLAN.month)} a month`, `${m(PLAN.month)} в месяц`, `${m(PLAN.month)} mēnesī`), b: x(`${amt} a year`, `${amt} в год`, `${amt} gadā`), changed: true },
                { term: x('After capture', 'После списания', 'Pēc iekasēšanas'), both: x('Refundable for 14 days, then not', 'Возврат 14 дней, затем нет', 'Atmaksa 14 dienas, pēc tam nav') },
              ],
            ),
          ],
          acts: {
            approve: {
              text: x(`Approve ${amt}`, `Одобрить ${amt}`, `Apstiprināt ${amt}`),
              kind: 'ink',
              says: x(`Next you enter the card at ${name}. Nothing is charged by this button.`, `Дальше вы вводите карту в ${name}. Эта кнопка ничего не списывает.`, `Tālāk ievadāt karti pie ${name}. Šī poga neko neiekasē.`),
            },
            deny: { text: t.refuse, says: t.final },
          },
        }),
    };
  },
  COMMERCE: ({ x, d, t, name, s, mono, signed, ring, done, page, compare }) => {
    const ticket: [string, Cell] = [x('Ticket', 'Обращение', 'Atbalsta pieteikums'), mono(REF.ticket)];
    return {
      'address-before-ship': () =>
        page({
          title: x('Address changed before shipping', 'Адрес изменён до отправки', 'Adrese mainīta pirms nosūtīšanas'),
          lead: x(
            `${name} stores the new delivery address of order ${REF.order}. The order had not shipped, and the change was applied once.`,
            `Новый адрес доставки заказа ${REF.order} сохранён в ${name}. Заказ ещё не был отправлен, и изменение применено один раз.`,
            `Pasūtījuma ${REF.order} jaunā piegādes adrese ir saglabāta pakalpojumā ${name}. Pasūtījums vēl nebija nosūtīts, un izmaiņa veikta vienreiz.`,
          ),
          marks: done,
          blocks: [
            compare(
              x(`Order ${REF.order}, before and stored now`, `Заказ ${REF.order}: до изменения и сохранено сейчас`, `Pasūtījums ${REF.order}: iepriekš un saglabāts tagad`),
              [x('Before', 'До изменения', 'Iepriekš'), x('Stored now', 'Сохранено сейчас', 'Pašlaik saglabāts')],
              x('Before and now', 'До и сейчас', 'Iepriekš un tagad'),
              [
                { term: x('Order', 'Заказ', 'Pasūtījums'), both: d.items.book },
                { term: x('Delivery address', 'Адрес доставки', 'Piegādes adrese'), a: ADDRESS.was, b: ADDRESS.next, changed: true, why: x(`Changed by your decision of ${d.at.decided}`, `Изменён по вашему решению от ${d.at.decided}`, `Mainīta ar jūsu lēmumu ${d.at.decided}`) },
                { term: x('Shipping', 'Отправка', 'Nosūtīšana'), both: x('Not shipped', 'Не отправлен', 'Nav nosūtīts') },
              ],
            ),
            {
              kind: 'facts',
              rows: [
                [t.role, [x('Buyer', 'Покупатель', 'Pircējs'), mono(s.local)]],
                [t.readBack, d.at.observed],
                [t.once, t.noChange],
              ],
            },
          ],
        }),
      'ticket-created': () =>
        page({
          title: x('Ticket created, assignee set', 'Обращение создано, исполнитель назначен', 'Pieteikums izveidots, izpildītājs noteikts'),
          lead: x(
            `The helpdesk of ${name} has ticket ${REF.ticket} and set its assignee. Creating a ticket and setting its assignee are two facts, read separately.`,
            `В службе поддержки ${name} есть обращение ${REF.ticket}, и у него есть исполнитель. Создание обращения и назначение исполнителя — два факта, они прочитаны по отдельности.`,
            `${name} palīdzības dienestā ir atbalsta pieteikums ${REF.ticket}, un tam ir izpildītājs. Pieteikuma izveide un izpildītāja noteikšana ir divi fakti, kas nolasīti atsevišķi.`,
          ),
          marks: done,
          blocks: [
            {
              kind: 'parts',
              items: [
                {
                  title: ticket[0],
                  status: ring(x('Created', 'Создано', 'Izveidots'), 'held'),
                  rows: [ticket, [x('Subject', 'Тема', 'Temats'), x(`Delivery date of order ${REF.order}`, `Срок доставки заказа ${REF.order}`, `Pasūtījuma ${REF.order} piegādes datums`)], [x('Created', 'Создано', 'Izveidots'), d.at.sent]],
                },
                {
                  title: x('Assignee', 'Исполнитель', 'Izpildītājs'),
                  status: ring(x('Set', 'Назначен', 'Noteikts'), 'held'),
                  rows: [[x('Assignee', 'Исполнитель', 'Izpildītājs'), x('Orders desk', 'Отдел заказов', 'Pasūtījumu daļa')], [x('Set by', 'Назначил', 'Noteica'), x(`The helpdesk of ${name}`, `Служба поддержки ${name}`, `${name} palīdzības dienests`)], [t.readBack, d.at.observed]],
                },
              ],
            },
            { kind: 'facts', rows: [[t.role, [x('Buyer', 'Покупатель', 'Pircējs'), mono(s.local)]], [t.once, x('Opens no second ticket', 'Второе обращение не создаёт', 'Otru pieteikumu neizveido')], ...signed(BESIDE.ticket)] },
          ],
        }),
      'reply-approved': () =>
        page({
          title: x('Reply sent as approved', 'Ответ отправлен как одобрен', 'Atbilde nosūtīta, kā apstiprināta'),
          lead: x(
            `The reply to the customer in ticket ${REF.ticket} went out word for word as approved, once.`,
            `Ответ клиенту в обращении ${REF.ticket} ушёл слово в слово таким, каким был одобрен, и один раз.`,
            `Atbilde klientam atbalsta pieteikumā ${REF.ticket} nosūtīta vārds vārdā tāda, kāda apstiprināta, un vienreiz.`,
          ),
          marks: done,
          blocks: [
            {
              kind: 'facts',
              rows: [
                ticket,
                [d.c.labels.recipient, x('The customer who opened the ticket', 'Клиент, открывший обращение', 'Klients, kas atvēra pieteikumu')],
                [x('Approved text', 'Одобренный текст', 'Apstiprinātais teksts'), mono(HASH.reply)],
                [x('Sent text', 'Отправленный текст', 'Nosūtītais teksts'), [mono(HASH.reply), ring(x('Same as approved', 'Тот же, что одобрен', 'Tāds pats kā apstiprinātais'), 'held')]],
                [x('Approved by', 'Одобрил', 'Apstiprināja'), [x('The lead of the Orders desk', 'Руководитель отдела заказов', 'Pasūtījumu daļas vadītājs'), mono('desk-02'), d.at.decided]],
                [t.sent, [d.at.sent, x('once', 'один раз', 'vienreiz')]],
                [x('Delivery to the customer', 'Доставка клиенту', 'Piegāde klientam'), x('Accepted by the mail service. Whether it was read is not known', 'Принято почтовой службой. Прочитан ли ответ, неизвестно', 'Pieņēma pasta pakalpojums. Vai atbilde izlasīta, nav zināms')],
                [t.role, x('Drafts replies. A person of the desk approves', 'Готовит ответы. Одобряет сотрудник отдела', 'Sagatavo atbildes. Apstiprina daļas darbinieks')],
                [t.readBack, d.at.observed],
                ...signed(BESIDE.reply),
              ],
            },
          ],
        }),
    };
  },
  UNKNOWN: ({ locale, x, d, t, name, done, page }, o) => ({
    'inventory-issue': () =>
      page({
        title: x('Inventory issued to an employee', 'Оборудование выдано сотруднику', 'Inventārs izsniegts darbiniekam'),
        lead: x(
          `Nobody knew ${name} in advance: an outside developer connected it by its schema. The issue went through the same contracts as any other operation and was read back.`,
          `Систему ${name} никто не знал заранее: её подключил по схеме внешний разработчик. Выдача прошла через те же контракты, что и любая операция, и была перечитана.`,
          `Sistēmu ${name} iepriekš neviens nepazina: to pēc shēmas pieslēdza ārējs izstrādātājs. Izsniegums notika caur tiem pašiem līgumiem kā jebkura operācija un tika nolasīts atkārtoti.`,
        ),
        marks: done,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Issue', 'Выдача', 'Izsniegums'), pick3(locale, stores.object.label)],
              [d.c.labels.recipient, x('Staff number E-0318', 'Табельный номер E-0318', 'Darbinieka numurs E-0318')],
              o.ref,
              [x('Stock', 'Остаток', 'Atlikums'), x('1 before, 0 after: reduced once', 'Было 1, стало 0: уменьшен один раз', 'Bija 1, tagad 0: samazināts vienreiz')],
              [x('Competing request', 'Конкурирующий запрос', 'Konkurējošais pieprasījums'), { text: x(d.action.sold_out.text, 'Нет в наличии, ничего не сделано', d.action.sold_out.text), tone: d.action.sold_out.tone }],
              o.object[3],
              [x('Audit', 'Аудит', 'Audits'), x('An entry for each step: request, decision, command, readback', 'Запись о каждом шаге: запрос, решение, команда, перечитывание', 'Ieraksts par katru soli: pieprasījums, lēmums, komanda, nolasīšana')],
              [t.readBack, d.at.observed],
            ],
          },
        ],
        acts: { private: x('Open the operation', 'Открыть операцию', 'Atvērt operāciju') },
      }),
  }),
};

// One builder for the nine profiles: the six states every edge has, then the states of the profile.
const boundary =
  (id: Id): AppBuild =>
  (state, locale, w) => {
    const k = kit(locale, id);
    const { x, d, p, s, name, who, m, mono, day, evidence, ring, waits, t, pending, done, readOnly, page } = k;
    const o = TOLD[id](k);
    // The guarantee mode in a sentence: what PactLatch does there, and so what it can answer for.
    const modes: Record<Mode, string> = {
      assisted: x(
        'Assisted: you act on their page yourself. PactLatch saves the terms before and reads the facts after',
        'С сопровождением: на их странице вы действуете сами. PactLatch сохраняет условия до и читает факты после',
        'Ar pavadību: viņu lapā rīkojaties pats. PactLatch saglabā noteikumus pirms un nolasa faktus pēc',
      ),
      remote: x(
        'Remote: PactLatch sends one command through their API and reads the result back',
        'Удалённо: PactLatch отправляет одну команду через их API и перечитывает результат',
        'Attālināti: PactLatch nosūta vienu komandu caur viņu API un nolasa rezultātu',
      ),
      observe: x('Read only: PactLatch writes nothing there and vouches only for what it read', 'Только чтение: PactLatch там ничего не записывает и ручается лишь за прочитанное', 'Tikai lasīšana: PactLatch tur neko neraksta un galvo tikai par nolasīto'),
    };
    const stand = STAND[id];
    // The stay is approved and read before the flight of the same trip: its page of the result says 14:08 and 14:09.
    const at = id === 'BOOKING' ? { decided: day('14:08'), sent: day('14:08'), observed: day('14:09') } : d.at;
    const receipt = { receipt: x('Open the receipt', 'Открыть квитанцию', 'Atvērt kvīti') };
    const again = { status: x('Read the status again', 'Перечитать состояние', 'Nolasīt stāvokli vēlreiz') };
    const processed = { processed: x('Processing finished', 'Обработка завершена', 'Apstrāde pabeigta') };
    const toBoundary = { boundary: x('What PactLatch checks', 'За что ручается PactLatch', 'Par ko PactLatch galvo') };
    // Where a state of a profile leads when its own page names no step: the receipt of a confirmed fact, the next reading of one that is still running.
    const onward: Partial<Record<Id, Record<string, Pick<AppSpec, 'acts' | 'events'>>>> = {
      BOOKING: { 'hotel-timezone': { acts: toBoundary } },
      CARRIER: { reserved: { acts: again }, ticketed: { acts: receipt }, 'ticketed-late': { acts: receipt } },
      META: { uploaded: { acts: again }, processing: { events: processed }, published: { acts: receipt }, approved: { acts: again }, 'published-public': { acts: receipt } },
      GOOGLE: { 'event-created': { acts: receipt }, 'time-zone': { acts: receipt } },
      YOUTUBE: { processing: { events: processed }, published: { acts: receipt } },
      YANDEX: { confirmed: { acts: toBoundary } },
      BILLING: { 'hosted-form': { acts: { continue: x(id === 'UNKNOWN' ? 'Continue to the stores' : `Continue to ${name}`, `Перейти в ${name}`, `Pāriet uz ${name}`) } }, authorised: { acts: again }, captured: { acts: receipt }, refunded: { acts: receipt } },
      COMMERCE: { 'address-before-ship': { acts: receipt }, 'ticket-created': { acts: receipt }, 'reply-approved': { acts: receipt } },
    };
    // What each receipt says: the object as it was read back, who decided it and when, and when it was read. The key is the state that shows it.
    interface Fact {
      ids: readonly [operation: string, receipt: string];
      title: string;
      rows: Rows;
      by?: Cell;
      decided: string;
      read: string;
    }
    const own = (rows: Rows, decided: string, read: string): Fact => ({ ids: [RECORD[id].operation!, RECORD[id].receipt!], title: x(`${name}: the receipt`, `${name}: квитанция`, `${name}: kvīts`), rows, decided, read });
    const ticket: Rows[number] = [x('Ticket', 'Обращение', 'Atbalsta pieteikums'), mono(REF.ticket)];
    const facts: Partial<Record<Id, Record<string, Fact>>> = {
      META: {
        receipt: own([o.object[0], o.object[1], o.object[3], o.ref], d.at.decided, day('15:01')),
        'receipt-public': { ids: BESIDE.public, title: x(`${name}: receipt of the public post`, `${name}: квитанция публичной записи`, `${name}: publiskā ieraksta kvīts`), rows: [o.object[0], o.object[1], [t.visibility, t.public], o.ref], decided: day('14:20'), read: day('15:01') },
      },
      CARRIER: {
        'receipt-late': {
          ids: BESIDE.late,
          title: x(`${name}: receipt of the late ticket`, `${name}: квитанция позднего билета`, `${name}: vēlās biļetes kvīts`),
          rows: [o.object[0], [t.charged, [d.now, d.at.sent]], o.ref, [x('Ticket issued', 'Билет выпущен', 'Biļete izdota'), day('14:29')]],
          decided: d.at.decided,
          read: day('14:30'),
        },
      },
      GOOGLE: { receipt: own([...o.object.slice(0, 4), o.ref], d.at.decided, d.at.observed) },
      YOUTUBE: { receipt: own([o.object[0], o.object[1], [t.visibility, t.public], o.ref], day('14:20'), day('14:21')) },
      BILLING: {
        receipt: own([o.object[0], [t.charged, m(PLAN.year)], o.object[4], o.ref], d.at.decided, d.at.observed),
        'refund-receipt': {
          ids: BESIDE.refund,
          title: x(`${name}: receipt of the refund`, `${name}: квитанция о возврате`, `${name}: atmaksas kvīts`),
          rows: [[x('Returned', 'Возвращено', 'Atmaksāts'), m(PLAN.year)], o.object[4], [x('Refund ID', 'Идентификатор возврата', 'Atmaksas ID'), mono(REF.refund)], [x('Of the payment', 'По платежу', 'Par maksājumu'), mono(REF.payment)]],
          decided: day('15:08'),
          read: day('15:09'),
        },
      },
      COMMERCE: {
        receipt: own([o.ref, o.object[0], [x('Delivery address', 'Адрес доставки', 'Piegādes adrese'), ADDRESS.next], [x('Shipping', 'Отправка', 'Nosūtīšana'), x('Not shipped', 'Не отправлен', 'Nav nosūtīts')]], d.at.decided, d.at.observed),
        'ticket-receipt': {
          ids: BESIDE.ticket,
          title: x(`${name}: receipt of the ticket`, `${name}: квитанция обращения`, `${name}: pieteikuma kvīts`),
          rows: [ticket, [x('Subject', 'Тема', 'Temats'), x(`Delivery date of order ${REF.order}`, `Срок доставки заказа ${REF.order}`, `Pasūtījuma ${REF.order} piegādes datums`)], [x('Assignee', 'Исполнитель', 'Izpildītājs'), x('Orders desk', 'Отдел заказов', 'Pasūtījumu daļa')]],
          decided: d.at.decided,
          read: d.at.observed,
        },
        'reply-receipt': {
          ids: BESIDE.reply,
          title: x(`${name}: receipt of the reply`, `${name}: квитанция ответа`, `${name}: atbildes kvīts`),
          rows: [ticket, [x('Sent text', 'Отправленный текст', 'Nosūtītais teksts'), mono(HASH.reply)], [t.sent, d.at.sent]],
          by: { text: 'desk-02', code: true },
          decided: d.at.decided,
          read: d.at.observed,
        },
      },
    };
    // A refusal on the page of the service: what was asked, and what stays as it is.
    const refusals: Partial<Record<Id, { what: string; stays: string; at: string }>> = {
      META: { what: x('The post for anyone', 'Записи для всех', 'Ieraksts visiem'), stays: x('Nothing is published. The terms for followers are closed too', 'Ничего не опубликовано. Условия для подписчиков тоже закрыты', 'Nekas nav publicēts. Arī noteikumi sekotājiem ir slēgti'), at: day('14:20') },
      YOUTUBE: { what: x('Making the video public', 'Публичного доступа к видео', 'Video padarīšana par publisku'), stays: t.private, at: day('14:20') },
      BILLING: { what: x(`The yearly plan for ${m(PLAN.year)}`, `Годового плана за ${m(PLAN.year)}`, `Gada plāns par ${m(PLAN.year)}`), stays: x(`The monthly plan, ${m(PLAN.month)} a month, renews 29 Jan 2027`, `Месячный план, ${m(PLAN.month)} в месяц, продление 29 января 2027`, `Mēneša plāns, ${m(PLAN.month)} mēnesī, atjaunojas 2027. gada 29. janvārī`), at: d.at.decided },
    };
    const refusal = refusals[id];
    const terms: Block[] = [
      { kind: 'head', text: t.saved },
      { kind: 'facts', rows: o.object },
    ];
    // The way out of an error of the service follows from the error: the same terms would meet the same refusal, or something can be put right on their page.
    const blind = id === 'GOOGLE' || id === 'YANDEX';
    const fixes: Partial<Record<Id, string>> = {
      GOOGLE: x('On their page you can allow this calendar. Opening it sends nothing by itself.', 'На их странице можно разрешить этот календарь. Само открытие ничего не отправляет.', 'Viņu lapā varat atļaut šo kalendāru. Pati atvēršana neko nenosūta.'),
      YANDEX: x('On their page you can share this item for reading. PactLatch still writes nothing there.', 'На их странице можно открыть эту запись для чтения. PactLatch по-прежнему ничего туда не пишет.', 'Viņu lapā varat koplietot šo ierakstu lasīšanai. PactLatch tur joprojām neko neraksta.'),
      BILLING: x('On their page you can use another card. Opening it reserves nothing by itself.', 'На их странице можно указать другую карту. Само открытие ничего не резервирует.', 'Viņu lapā varat norādīt citu karti. Pati atvēršana neko nerezervē.'),
      UNKNOWN: x('Issues open again when the count is over. Until then the saved terms wait.', 'Выдача откроется после инвентаризации. До тех пор сохранённые условия ждут.', 'Izsniegšana atsāksies pēc inventarizācijas. Līdz tam saglabātie noteikumi gaida.'),
    };
    const stuck = !fixes[id];
    const wayOut = fixes[id] ?? x('The same terms would meet the same refusal, so new ones are needed.', 'С теми же условиями отказ повторится, поэтому нужны новые.', 'Ar tiem pašiem noteikumiem atteikums atkārtotos, tāpēc vajag jaunus.');
    // Before leaving the frame names the next step.
    const ahead = (spec: AppSpec) => page(spec, true);
    const common: Record<string, () => AppSpec> = {
      // One page per class of service: what PactLatch answers for there and what it does not, then how the class is supported.
      level: () =>
        ahead({
          title: x(`${o.profile}: the boundary`, `${o.profile}: граница`, `${o.profile}: robeža`),
          lead: x(
            `The next step is at ${name}, invented for this demonstration as a stand-in for ${stand[0]}. PactLatch does not run it and claims no partnership.`,
            `Следующий шаг происходит в ${name}: сервис придуман для этой демонстрации и стоит на месте ${stand[1]}. PactLatch им не управляет и о партнёрстве не заявляет.`,
            `Nākamais solis notiek pakalpojumā ${name}: tas ir izdomāts šai demonstrācijai un aizstāj ${stand[2]}. PactLatch to nepārvalda un par partnerību neko neapgalvo.`,
          ),
          blocks: [
            {
              kind: 'pairs',
              sides: [
                {
                  title: x('PactLatch vouches for', 'За что PactLatch ручается', 'Par ko PactLatch galvo'),
                  rows: [
                    [x('The fact', 'Факт', 'Fakts'), o.vouch],
                    [x('Read through', 'Прочитано через', 'Nolasīts caur'), o.channel],
                    [x('What it reads', 'Что читается', 'Kas tiek nolasīts'), o.sees],
                  ],
                },
                {
                  title: x('PactLatch does not vouch for', 'За что PactLatch не ручается', 'Par ko PactLatch negalvo'),
                  rows: [
                    [x('Outside its reach', 'Вне его досягаемости', 'Ārpus tā sniedzamības'), o.not],
                    [x(`Decided at ${name}`, `Решается в ${name}`, `Izlemj ${name}`), o.there],
                    [x('Never seen', 'Никогда не видит', 'Nekad neredz'), { text: o.blind, withheld: true }],
                  ],
                },
              ],
            },
            { kind: 'head', text: x('How this class is supported', 'Как поддерживается этот класс', 'Kā šī klase tiek atbalstīta') },
            {
              kind: 'facts',
              rows: [
                [p.labels.profile, [o.profile, ring(o.kind, 'open')]],
                [p.labels.guarantee, modes[s.mode]],
                [t.write, o.write],
                [p.labels.level, evidence],
              ],
            },
            {
              kind: 'facts',
              rows: [
                [x(`${name} knows ${who} as`, `${name} знает ${who} как`, `${name} pazīst ${who} kā`), mono(s.local)],
                [
                  x('Never sent there', 'Туда никогда не передаётся', 'Turp nekad netiek sūtīts'),
                  {
                    text:
                      id === 'UNKNOWN'
                        ? x('Its identifier in PactLatch, the other services of the organization', 'Его идентификатор в PactLatch, другие сервисы организации', 'Tā identifikators PactLatch, citi organizācijas pakalpojumi')
                        : x(`The identifier ${agent.id}, your other services`, `Идентификатор ${agent.id}, ваши другие сервисы`, `Identifikators ${agent.id}, jūsu citi pakalpojumi`),
                    withheld: true,
                  },
                ],
              ],
            },
          ],
          acts: { continue: x(id === 'UNKNOWN' ? 'Continue to the stores' : `Continue to ${name}`, `Перейти в ${name}`, `Pāriet uz ${name}`) },
        }),
      handoff: () =>
        ahead({
          title: x(`Leaving for ${name}`, `Переход в ${name}`, `Pāreja uz ${name}`),
          lead: x(
            `Nothing has been sent to ${name} yet. It opens on its own page: the terms below are saved, and opening that page is not a result.`,
            `В ${name} пока ничего не отправлено. Он открывается на своей странице: условия ниже сохранены, а открытие страницы — ещё не результат.`,
            `Pakalpojumam ${name} vēl nekas nav nosūtīts. Tas atveras savā lapā: zemāk redzamie noteikumi ir saglabāti, un lapas atvēršana vēl nav rezultāts.`,
          ),
          marks: [[d.axes.action, waits(d.stages.not_started)]],
          blocks: [
            {
              kind: 'facts',
              rows: [...o.object, [x('Saved', 'Сохранено', 'Saglabāts'), at.decided], [x('Sent so far', 'Отправлено к этому моменту', 'Līdz šim nosūtīts'), t.nothing], [x('If you stay here', 'Если вы останетесь здесь', 'Ja paliekat šeit'), x('Nothing happens: the saved terms wait', 'Ничего не происходит: сохранённые условия ждут', 'Nekas nenotiek: saglabātie noteikumi gaida')]],
            },
            {
              kind: 'notice',
              title: x('How you come back', 'Как вы вернётесь', 'Kā jūs atgriezīsieties'),
              text: x(
                `When the step at ${name} ends, you are sent back to this page. You can also open PactLatch yourself at any time: the facts are read again either way.`,
                `Когда шаг в ${name} заканчивается, вас возвращают на эту страницу. PactLatch можно открыть и самому в любой момент: факты в обоих случаях читаются заново.`,
                `Kad solis pakalpojumā ${name} beidzas, jūs tiekat atgriezts šajā lapā. PactLatch varat atvērt arī pats jebkurā brīdī: abos gadījumos fakti tiek nolasīti no jauna.`,
              ),
            },
          ],
          acts: { open: x(`Open ${name}`, `Открыть ${name}`, `Atvērt ${name}`), stay: { text: x('Stay here', 'Остаться здесь', 'Palikt šeit'), kind: 'quiet' } },
        }),
      returned: () =>
        page({
          title: x(`Back from ${name}`, `Возврат из ${name}`, `Atgriešanās no ${name}`),
          lead: x(
            'You are back. That is a signal: the outcome stays pending until PactLatch has read the facts through the allowed channel.',
            'Вы вернулись. Это сигнал, а не результат: исход пока не известен, PactLatch ещё не прочитал факты по разрешённому каналу.',
            'Jūs esat atpakaļ. Tas ir signāls: iznākums paliek gaidošs, līdz PactLatch nolasa faktus pa atļauto kanālu.',
          ),
          marks: pending,
          blocks: [
            {
              kind: 'facts',
              rows: [
                [x('Return', 'Возврат', 'Atgriešanās'), [at.observed, ring(x('A signal, not a result', 'Сигнал, а не результат', 'Signāls, nevis rezultāts'), 'open')]],
                [t.through, o.channel],
                [x('Read so far', 'Прочитано к этому моменту', 'Līdz šim nolasīts'), ring(x('Nothing yet', 'Пока ничего', 'Vēl nekas'), 'open')],
                [t.saved, t.kept],
              ],
            },
            ...terms,
          ],
          acts: { result: x('Read the facts now', 'Перечитать факты', 'Nolasīt faktus tagad') },
        }),
      interrupted: () =>
        page({
          title: x(`${name}: not finished`, `${name}: не завершено`, `${name}: nav pabeigts`),
          lead: x(
            `You came back before the step at ${name} was finished. The terms stay pending: nothing is assumed and nothing is repeated.`,
            `Вы вернулись до завершения шага в ${name}. Сохранённые условия не тронуты: ничего не предполагается и ничего не повторяется.`,
            `Jūs atgriezāties, pirms solis pakalpojumā ${name} bija pabeigts. Noteikumi paliek gaidoši: nekas netiek pieņemts un nekas netiek atkārtots.`,
          ),
          marks: pending,
          blocks: [
            {
              kind: 'facts',
              rows: [
                [x(`Step at ${name}`, `Шаг в ${name}`, `Solis pakalpojumā ${name}`), ring(x('Not finished, by the return', 'Не завершён, судя по возврату', 'Nav pabeigts, spriežot pēc atgriešanās'), 'open')],
                [t.through, o.channel],
                [x('Found there', 'Найдено там', 'Tur atrasts'), ring(x('Nothing so far', 'Пока ничего', 'Pagaidām nekas'), 'open')],
                [t.saved, t.kept],
                [x('Repeated', 'Повторено', 'Atkārtots'), t.nothing],
              ],
            },
            ...terms,
          ],
          acts: { continue: x('Continue at the service', 'Продолжить в сервисе', 'Turpināt pakalpojumā'), drop: { text: x('Drop this step', 'Отказаться от этого шага', 'Atteikties no šī soļa'), kind: 'quiet' } },
        }),
      dropped: () =>
        page({
          title: x(`${name}: step dropped`, `${name}: шаг отменён вами`, `${name}: solis atmests`),
          lead: x(
            `You dropped the step at ${name}. PactLatch sent nothing there, and the saved terms are closed.`,
            `Вы отказались от шага в ${name}. PactLatch туда ничего не отправлял, сохранённые условия закрыты.`,
            `Jūs atteicāties no soļa pakalpojumā ${name}. PactLatch turp neko nenosūtīja, un saglabātie noteikumi ir slēgti.`,
          ),
          marks: [[d.axes.action, ring(x('Dropped by you', 'Отменено вами', 'Jūsu atmests'), 'over')]],
          blocks: [
            {
              kind: 'facts',
              rows: [
                [x('Sent by PactLatch', 'Отправлено PactLatch', 'PactLatch nosūtīja'), t.nothing],
                [t.through, o.channel],
                [x('Found there at the last reading', 'Найдено там при последнем чтении', 'Tur atrasts pēdējā nolasīšanā'), [t.nothing, at.observed]],
                [
                  x('What you did on their page', 'Что вы сделали на их странице', 'Ko darījāt viņu lapā'),
                  { text: x(`Not visible to PactLatch. If you entered anything there, check it at ${name}`, `PactLatch этого не видит. Если вы что-то там ввели, проверьте это в ${name}`, `PactLatch to neredz. Ja tur ko ievadījāt, pārbaudiet to pakalpojumā ${name}`), withheld: true },
                ],
                [t.saved, x('Closed: they are not used again', 'Закрыты: повторно не используются', 'Slēgti: atkārtoti netiek izmantoti')],
                [x('To do it after all', 'Чтобы всё же выполнить', 'Lai tomēr izpildītu'), stuck
                    ? x('Ask for new terms: the step starts from the beginning', 'Запросите новые условия: шаг начнётся сначала', 'Lūdziet jaunus noteikumus: solis sāksies no sākuma')
                    : x(`Ask ${who} again: the step starts from the beginning`, `Поручите ${who} заново: шаг начнётся сначала`, `Uzdodiet ${who} vēlreiz: solis sāksies no sākuma`)],
              ],
            },
          ],
          acts: stuck ? { 'request-new-terms': { text: x('Ask for new terms', 'Запросить новые условия', 'Lūgt jaunus noteikumus'), kind: 'quiet' } } : home(x),
        }),
      'external-error': () =>
        page({
          title: x(`${name} reported an error`, `${name} сообщает об ошибке`, `${name} ziņo par kļūdu`),
          lead: blind
            ? x(
                `The error is theirs and is shown in their words. PactLatch has no access to this ${id === 'YANDEX' ? 'item' : 'calendar'}, so it could not check what is there.`,
                `Ошибка на их стороне, и она показана их словами. Доступа к ${id === 'YANDEX' ? 'этой записи' : 'этому календарю'} у PactLatch нет, поэтому проверить, что там хранится, он не смог.`,
                `Kļūda ir viņu pusē un rādīta viņu vārdiem. PactLatch ${id === 'YANDEX' ? 'šim ierakstam' : 'šim kalendāram'} piekļuves nav, tāpēc pārbaudīt, kas tur ir, tas nevarēja.`,
              )
            : x(
            'The error is theirs and is shown in their words. PactLatch read their side afterwards and found nothing written.',
            'Ошибка на их стороне, и она показана их словами. После неё PactLatch перечитал их сторону и не нашёл ничего записанного.',
            'Kļūda ir viņu pusē un rādīta viņu vārdiem. Pēc tās PactLatch nolasīja viņu pusi un neatrada neko ierakstītu.',
          ),
          blocks: [
            {
              kind: 'pairs',
              sides: [
                {
                  title: x(`${name} says`, `${name} сообщает`, `${name} ziņo`),
                  rows: [
                    [x('Their code', 'Их код', 'Viņu kods'), mono(o.error[0])],
                    [x('Their words', 'Их слова', 'Viņu vārdi'), o.error[1]],
                    [x('Reported', 'Сообщено', 'Ziņots'), at.sent],
                  ],
                },
                {
                  title: x('PactLatch knows', 'PactLatch знает', 'PactLatch zina'),
                  rows: [
                    [id === 'YANDEX' ? x('Stored there', 'Что там хранится', 'Kas tur glabājas') : x('Written there', 'Записано там', 'Tur ierakstīts'), blind ? ring(x('Not known: it could not be read', 'Неизвестно: прочитать не удалось', 'Nav zināms: nolasīt neizdevās'), 'open') : x('Nothing, as far as PactLatch can read', 'Ничего, насколько PactLatch может прочитать', 'Nekas, ciktāl PactLatch var nolasīt')],
                    ...(blind ? [] : ([[t.through, o.channel], [x('Read', 'Прочитано', 'Nolasīts'), at.observed]] as Rows)),
                    [t.saved, t.kept],
                  ],
                },
              ],
            },
            {
              kind: 'text',
              text: wayOut,
            },
          ],
          acts: stuck
            ? { 'request-new-terms': x('Ask for new terms', 'Запросить новые условия', 'Lūgt jaunus noteikumus'), drop: { text: x('Drop this step', 'Отказаться от этого шага', 'Atteikties no šī soļa'), kind: 'quiet' } }
            : { retry: x('Open their page again', 'Открыть страницу снова', 'Atvērt lapu vēlreiz') },
        }),
      'observe-only': () =>
        page({
          title: x(`${name}: read only`, `${name}: только чтение`, `${name}: tikai lasīšana`),
          lead: x(
            `This object already exists at ${name}. PactLatch only read it: the receipt says what was there at the time of the reading.`,
            `Этот объект уже существует в ${name}. PactLatch его только прочитал: квитанция говорит, что там было в момент чтения.`,
            `Šis objekts pakalpojumā ${name} jau pastāv. PactLatch to tikai nolasīja: kvīts pasaka, kas tur bija nolasīšanas brīdī.`,
          ),
          marks: [readOnly[0]],
          blocks: [
            {
              kind: 'facts',
              rows: [
                ...o.seen,
                [x('Read', 'Прочитано', 'Nolasīts'), at.observed],
                [x('Read through', 'Прочитано через', 'Nolasīts caur'), o.channel],
                [x('Written by PactLatch', 'Записано PactLatch', 'PactLatch ierakstīja'), t.nothing],
                [t.receipt, [mono(RECORD[id].seen), mark(d.signature.signed)]],
                [
                  x('What it proves', 'Что она доказывает', 'Ko tā pierāda'),
                  x('Carries the date of the reading and says nothing about later changes', 'Несёт дату чтения и ничего не говорит о более поздних изменениях', 'Satur nolasīšanas datumu un neko nesaka par vēlākām izmaiņām'),
                ],
              ],
            },
          ],
          acts: toBoundary,
        }),
      'terms-asked': () =>
        page({
          title: x('New terms asked for', 'Новые условия запрошены', 'Jaunie noteikumi pieprasīti'),
          lead: x(
            `${who} was told to bring new terms for ${name}. Nothing is sent there until you decide on them.`,
            `${who} получил поручение принести новые условия для ${name}. Пока вы по ним не решите, туда ничего не отправляется.`,
            `${who} saņēma uzdevumu atnest jaunus noteikumus pakalpojumam ${name}. Kamēr par tiem neizlemjat, turp nekas netiek sūtīts.`,
          ),
          marks: [[d.axes.action, ring(x('Waiting for new terms', 'Ждёт новых условий', 'Gaida jaunus noteikumus'), 'open')]],
          blocks: [
            {
              kind: 'facts',
              rows: [
                ...o.object.slice(0, 2),
                [t.asked, [PEOPLE.owner, day('14:20')]],
                [t.saved, x('Closed: they are not used again', 'Закрыты: повторно не используются', 'Slēgti: atkārtoti netiek izmantoti')],
                [x('Next', 'Дальше', 'Tālāk'), x('The new terms come to you as a separate request', 'Новые условия придут вам отдельным запросом', 'Jaunie noteikumi pienāks jums kā atsevišķs pieprasījums')],
              ],
            },
          ],
          acts: home(x),
        }),
    };
    for (const [key, fact] of Object.entries(facts[id] ?? {}))
      common[key] = () =>
        page({
          title: fact.title,
          lead: x(
            `What was approved and what PactLatch read back at ${name}. It says nothing about later changes.`,
            `Что было одобрено и что PactLatch перечитал в ${name}. О более поздних изменениях она не говорит.`,
            `Kas tika apstiprināts un ko PactLatch nolasīja pakalpojumā ${name}. Par vēlākām izmaiņām tā neko nesaka.`,
          ),
          marks: done,
          blocks: [
            {
              kind: 'facts',
              rows: [
                [t.receipt, mono(fact.ids[1])],
                [t.operation, mono(fact.ids[0])],
                ...fact.rows,
                [x('Approved', 'Одобрено', 'Apstiprināts'), [fact.by ?? PEOPLE.owner, fact.decided]],
                [t.readBack, fact.read],
                [d.axes.signature, mark(d.signature.signed)],
                [d.axes.delivery, mark(d.delivery.acknowledged)],
              ],
            },
          ],
          acts: { back: { text: x('Back to the result', 'К результату', 'Atpakaļ pie rezultāta'), kind: 'quiet' } },
        });
    if (refusal)
      common.refused = () =>
        page({
          title: x(`${name}: you refused`, `${name}: вы отказались`, `${name}: jūs atteicāties`),
          lead: x(
            `Nothing was changed at ${name}. ${who} is told, and this request cannot be approved later.`,
            `В ${name} ничего не изменено. ${who} узнает об отказе, одобрить этот запрос позже нельзя.`,
            `Pakalpojumā ${name} nekas nav mainīts. ${who} par to uzzina, un šo pieprasījumu vēlāk apstiprināt nevar.`,
          ),
          marks: [[d.axes.action, mark(d.action.denied)]],
          blocks: [
            {
              kind: 'facts',
              rows: [
                [x('Refused', 'От чего вы отказались', 'Atteikts'), refusal.what],
                [x('Stays', 'Остаётся', 'Paliek'), refusal.stays],
                [t.decided, [PEOPLE.owner, refusal.at]],
              ],
            },
          ],
          acts: home(x),
        });
    const extra: Record<string, () => AppSpec> = EXTRA[id](k, o, w);
    const spec = (common[state] ?? extra[state])?.();
    return spec && { ...spec, ...onward[id]?.[state] };
  };

export const d07ext: Record<string, Entry> = Object.fromEntries(
  (Object.keys(PARTY) as Id[]).map((id): [string, Entry] => {
    const { name } = PARTY[id];
    return [
      `D07-EXT-${id}`,
      {
        build: boundary(id),
        frame: 'gate',
        base: 'level',
        // The page of a refusal names the address and nothing else, so each service has its own.
        path: `/approve/1/${id.toLowerCase()}`,
        noun: [`the boundary of ${name}`, `граница сервиса ${name}`, `pakalpojuma ${name} robeža`],
        part: [`The support level of ${name}`, `уровень поддержки ${name}`, `pakalpojuma ${name} atbalsta līmenis`],
        says: {
          offline: [
            `This is the copy read at 14:10 EET, before the connection was lost. Nothing is sent to ${name} until it returns, and the saved terms are unchanged.`,
            `Это копия, прочитанная в 14:10 EET, до потери соединения. Пока оно не вернётся, в ${name} ничего не отправляется; сохранённые условия не изменились.`,
            `Šī ir kopija, kas nolasīta 14:10 EET, pirms savienojuma zuduma. Kamēr tas neatgriežas, pakalpojumam ${name} nekas netiek sūtīts; saglabātie noteikumi nav mainījušies.`,
          ],
          stale: [
            `The limit is 15 minutes. What PactLatch can read at ${name} may have changed since; refresh before you leave for the service.`,
            `Предел — 15 минут. За это время могло измениться то, что PactLatch может прочитать в ${name}; обновите страницу, прежде чем переходить в сервис.`,
            `Robeža ir 15 minūtes. Pa šo laiku varēja mainīties tas, ko PactLatch var nolasīt pakalpojumā ${name}; atsvaidziniet, pirms pārejat uz pakalpojumu.`,
          ],
          reopen: [
            `You opened this page again. Nothing was sent to ${name} while it was closed, and the saved terms are unchanged.`,
            `Вы снова открыли эту страницу. Пока она была закрыта, в ${name} ничего не отправлено, и сохранённые условия не изменились.`,
            `Jūs atvērāt šo lapu vēlreiz. Kamēr tā bija aizvērta, pakalpojumam ${name} nekas nav nosūtīts, un saglabātie noteikumi nav mainījušies.`,
          ],
        },
      },
    ];
  }),
);
