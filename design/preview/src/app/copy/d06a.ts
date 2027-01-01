// D06, the operator's working day: the queue of operations, search, one operation, re-reading the source, redelivery, investigation,
// compensation, disputes and the queue of revocations. Every operation, amount, address and moment is fictional.
import { DELTA, NOW, SITES, agent, money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Row, type Tone } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Three } from '../spec';
import { at } from '../wire';
import { ORG_IDP } from '../ids';
import { PEOPLE, noAnswer, standard as words, trace } from './common';
import { axes, deal, mark, type State } from './deal';
import { IDS, OPS_IDS, POLICY, REVOCATION, SERVICES, STAFF, UNIT, ops } from './ops';

// What ops.ts does not name: more operations of the queue, the linked operations, the late Stores desk issue, digests and disputes.
// The flight of the story in its branches. The answer was lost: sent 14:12, read 14:20, receipt 14:21, acknowledged by Linnet Air at 14:25,
// so the queue, the search, the operation and its delivery are read at 14:22 EET. The charge differs: read 14:13, disputed 14:20, refunded by 15:20.
// The recipient erp.fernhill.example is isolated since 28 Dec 2026, 16:20 EET; the events address of Linnet Air was isolated from 14:22 to 14:24 EET on the day of the flight.
const X = {
  unknown: 'op_4c8a1e6d',
  sent: 'op_5d2e9b7a',
  asked: 'op_7b3f8d15',
  erp: 'op_3a9c2f6b',
  stay: 'op_3f8b6d17',
  relinked: 'op_6c4f2b91',
  // The hotel of the trip, item 2 of the group of the flight.
  trip: 'op_6j3t9p2v',
  airEvents: 'https://linnetair.example/pactlatch/events',
  lateItem: 'Monitor 27-inch',
  lateRequest: 'req_st_5530',
  lateIssue: 'iss_7c58',
  digest: 'sha256:6c1f…a94e',
  otherDigest: 'sha256:0b7e…d312',
  several: '10482',
  typo: 'LA7QK9',
  card: '4417',
  disputes: ['dsp_7k1m4q', 'dsp_2n9r6t', 'dsp_5v3x8c'],
  // The operations of the three older disputes: none of them is on the first page of the queue.
  disputed: ['op_1e7a4c92', 'op_0d5b8f31', 'op_0a2c6e74'],
  // One night at the hotel, approved the day before: its terms changed before anything was sent.
  nightTotal: 9600,
};
// The two issuers the organization trusts: PactLatch and its own.
const ISSUERS = ['pactlatch.example', ORG_IDP];
// The rights the inventory names for these screens.
const RIGHT = {
  reconcile: 'operations.reconcile',
  redeliver: 'deliveries.redeliver',
  compensate: 'compensations.request',
  sensitive: 'operations.read_sensitive',
  cancel: 'operations.cancel',
  disputes: 'disputes.manage',
  notices: 'revocations.redeliver',
};

type Rows = [string, Cell | Cell[]][];
type Table = Extract<Block, { kind: 'table' }>;
type Svc = keyof typeof SERVICES;
interface Op {
  id: string;
  svc: Svc;
  // Minutes since the operation was accepted, counted from 14:22 EET.
  min: number;
  action: State;
  check: State;
  delivery: State;
  group: State;
  // The word of the worklist the row belongs to, under its action.
  flag?: string;
  // What a person looks for this row by, beside its service and age.
  about?: string;
}

// An act that nobody answered, and its withdrawal. A withdrawal says its own time and, only as a condition, what became of the first request:
// PactLatch may already have passed it on, so nothing here may say that it was never sent.
export const unanswered = (locale: Locale) => {
  const x = say3(locale);
  const silence = noAnswer(locale);
  return {
    // With a form on the page what was typed is kept; without one there is nothing to keep.
    lost: (form = false): Block => ({
      kind: 'notice',
      alert: true,
      title: silence.title,
      text: form
        ? silence.text
        : x(
            'It is not known whether PactLatch received this. Send it again: the same request is never carried out twice.',
            'Неизвестно, получил ли это PactLatch. Отправьте ещё раз: один и тот же запрос дважды не выполняется.',
            'Nav zināms, vai PactLatch to saņēma. Nosūtiet vēlreiz: viens un tas pats pieprasījums divreiz netiek izpildīts.',
          ),
    }),
    lostRows: (pair: string): Rows => [[x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'), { text: trace(pair), code: true }]],
    resays: x('The same request goes out again and is never carried out twice.', 'Тот же запрос уходит снова и дважды не выполняется.', 'Tas pats pieprasījums tiek sūtīts vēlreiz un divreiz netiek izpildīts.'),
    undo: {
      text: x('Withdraw the request', 'Отозвать запрос', 'Atsaukt pieprasījumu'),
      says: x('The withdrawal is recorded. Whoever already has the request is told.', 'Отзыв записывается. Тем, у кого запрос уже есть, об этом сообщат.', 'Atsaukums tiek ierakstīts. Tiem, kam pieprasījums jau ir, par to paziņo.'),
    },
    // now: what holds after the withdrawal. ahead: what is so if the first request had already gone further.
    undone: (hm: string, now: string, ahead: string, who: string = STAFF.operator): Pick<AppSpec, 'title' | 'lead' | 'blocks'> => ({
      title: x('The request is withdrawn', 'Запрос отозван', 'Pieprasījums ir atsaukts'),
      lead: x(`PactLatch recorded the withdrawal at ${hm} EET. ${now}`, `PactLatch записал отзыв запроса в ${hm} EET. ${now}`, `PactLatch ierakstīja atsaukumu plkst. ${hm} EET. ${now}`),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Withdrawn by', 'Кто отозвал', 'Kas atsauca'), [who, x(`29 Dec 2026, ${hm} EET`, `29 декабря 2026, ${hm} EET`, `2026. gada 29. decembrī, ${hm} EET`)]],
            [x('If it had already gone further', 'Если запрос уже ушёл дальше', 'Ja tas jau bija nodots tālāk'), ahead],
          ],
        },
      ],
    }),
  };
};

const kit = (locale: Locale) => {
  const x = say3(locale);
  const o = ops(locale);
  const d0 = deal(locale);
  // The delivery of a receipt is named once for D05 and D06, in ops.ts: an acknowledgment is "Acknowledged", never "Confirmed".
  const d = {
    ...d0,
    delivery: {
      ...d0.delivery,
      acknowledged: { ...d0.delivery.acknowledged, text: o.delivery.ack.text },
      sent_unconfirmed: { ...d0.delivery.sent_unconfirmed, text: o.delivery.sent.text },
    },
  };
  // A receipt in dead_letter: the operation reads "Acknowledged by 1 of 2"; the recipient that did not acknowledge reads "Sent, not acknowledged".
  const some: State = { code: d0.delivery.dead_letter.code, ...o.delivery.some(1, 2) };
  const lone: State = { code: d0.delivery.dead_letter.code, ...o.delivery.sent };
  const m = (minor: number) => money(minor, locale);
  const id = (text: string): Cell => ({ text, code: true });
  const st = (text: string, tone: Tone, note?: string): Cell => ({ text, tone, note });
  // Moments the fixtures do not name: of 29 Dec 2026 and of the day before.
  const day = (hm: string) => x(`29 Dec 2026, ${hm} EET`, `29 декабря 2026, ${hm} EET`, `2026. gada 29. decembrī, ${hm} EET`);
  const eve = (hm: string) => x(`28 Dec 2026, ${hm} EET`, `28 декабря 2026, ${hm} EET`, `2026. gada 28. decembrī, ${hm} EET`);
  const inMin = (n: number) => x(`in ${n} min`, `через ${n} мин`, `pēc ${n} min`);
  const hidden: Cell = { text: x('Masked', 'Скрыто', 'Maskēts'), withheld: true };
  const held = d.now;
  const { lost, lostRows, undo, undone, resays } = unanswered(locale);
  return {
    x,
    d,
    o,
    some,
    lone,
    lost,
    lostRows,
    undo,
    undone,
    resays,
    isolated: (note: string): Cell => ({ ...o.delivery.isolated, note }),
    id,
    st,
    day,
    eve,
    inMin,
    hidden,
    frame: o.frame(STAFF.operator),
    pay: d.stages.record.payment,
    // The flight in reserve while its outcome is not known.
    held,
    // The flight with a wrong charge: approved, charged above it, and the difference.
    agreed: d.now,
    charged: m(NOW.total + DELTA),
    over: m(DELTA),
    // The two items of the group of the day before.
    before: {
      flight: x('Flight Riga to Lisbon, 15 Jan 2027', 'Рейс Рига — Лиссабон, 15 января 2027', 'Lidojums Rīga–Lisabona, 2027. gada 15. janvārī'),
      hotel: x('Hotel Linden, 1 night', 'Hotel Linden, 1 ночь', 'Hotel Linden, 1 nakts'),
    },
    L: {
      operation: x('Operation', 'Операция', 'Operācija'),
      service: x('Service', 'Сервис', 'Pakalpojums'),
      item: x('Item', 'Позиция', 'Pozīcija'),
      booking: x('Booking reference', 'Номер брони', 'Rezervācijas numurs'),
      request: x('Request at Linnet Air', 'Запрос у Linnet Air', 'Pieprasījums Linnet Air'),
      receipt: x('Receipt', 'Квитанция', 'Kvīts'),
      event: x('Event', 'Событие', 'Notikums'),
      recipient: x('Recipient', 'Получатель', 'Saņēmējs'),
      sent: x('Sent', 'Отправлено', 'Nosūtīts'),
      read: x('Read', 'Прочитано', 'Nolasīts'),
      answer: x('Answer', 'Ответ', 'Atbilde'),
      needed: x('Needed', 'Нужно', 'Vajadzīgs'),
      lastReading: x('Last reading', 'Последнее чтение', 'Pēdējais nolasījums'),
      nextReading: x('Next reading', 'Следующее чтение', 'Nākamais nolasījums'),
      reserve: x('Reserve', 'Резерв', 'Rezerve'),
      reserved: x(`${held} stays reserved until the outcome is proven`, `${held} остаются в резерве, пока исход не доказан`, `${held} paliek rezervē, līdz iznākums ir pierādīts`),
      deadline: x('Reconciliation deadline', 'Срок сверки', 'Salīdzināšanas termiņš'),
      incident: x('Incident', 'Инцидент', 'Incidents'),
      open: x('Open', 'Открыт', 'Atvērts'),
      nothing: x('Nothing', 'Ничего', 'Nekas'),
      // The flight is one item of the trip in every state of it.
      inGroup: [d.axes.group, [id(IDS.group), x('item 1 of 3; the hotel and the guidebook are done', 'позиция 1 из 3; отель и путеводитель выполнены', '1. pozīcija no 3; viesnīca un ceļvedis ir izpildīti')]] as Rows[number],
      again: x('Sent again', 'Отправлено повторно', 'Nosūtīts atkārtoti'),
      attempt: x('Next attempt', 'Следующая попытка', 'Nākamais mēģinājums'),
      trace: x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'),
      evidence: x('Evidence', 'Доказательство', 'Pierādījums'),
      compensation: x('Compensation', 'Компенсация', 'Kompensācija'),
      original: x('The original effect', 'Исходный эффект', 'Sākotnējā ietekme'),
      linked: x('Linked to', 'Связана с', 'Saistīta ar'),
      fresh: x('New operation', 'Новая операция', 'Jaunā operācija'),
      waits: x('Waits for a decision', 'Ждёт решения', 'Gaida lēmumu'),
      newAttempt: x('A new attempt', 'Новая попытка', 'Jauns mēģinājums'),
      ownDecision: x('A new operation with its own decision', 'Новая операция со своим решением', 'Jauna operācija ar savu lēmumu'),
      afterRequest: x('A reading made after 14:12 EET', 'Чтение, сделанное после 14:12 EET', 'Nolasījums, kas veikts pēc plkst. 14:12 EET'),
      right: x('Right needed', 'Нужное право', 'Vajadzīgās tiesības'),
      giver: x('Who can give it', 'Кто может выдать', 'Kas var piešķirt'),
      admin: x(`An administrator of the organization, such as ${STAFF.admin}`, `Администратор организации, например ${STAFF.admin}`, `Organizācijas administrators, piemēram, ${STAFF.admin}`),
      noAck: x('200 without the ACK contract', '200 без контракта ACK', '200 bez ACK līguma'),
      sendAgain: x('Send again', 'Отправить снова', 'Sūtīt vēlreiz'),
      none: x('None', 'Нет', 'Nav'),
    },
    A: {
      reread: x('Re-read the source', 'Перечитать источник', 'Nolasīt avotu vēlreiz'),
      // The button of the fixed words «Отправить квитанцию повторно»: a label is at most 24 characters.
      resend: x('Resend the receipt', 'Отправить повторно', 'Sūtīt kvīti atkārtoti'),
      toOperation: x('Back to the operation', 'К операции', 'Atpakaļ pie operācijas'),
      toQueue: x('Back to the queue', 'К очереди', 'Atpakaļ uz rindu'),
      toDelivery: x('Back to the delivery', 'К доставке', 'Atpakaļ pie piegādes'),
      toDisputes: x('Back to disputes', 'К спорам', 'Atpakaļ pie strīdiem'),
      investigation: x('Open the investigation', 'Открыть расследование', 'Atvērt izmeklēšanu'),
      toInvestigation: x('Back to investigation', 'К расследованию', 'Atpakaļ pie izmeklēšanas'),
      compensations: x('See compensations', 'Открыть компенсации', 'Skatīt kompensācijas'),
      refund: x('Request the refund', 'Запросить возврат', 'Pieprasīt atmaksu'),
    },
  };
};

// The first twelve operations of the queue, newest first: the flight, whose receipt one recipient does not have, the hotel of its trip, two whose outcome is not established,
// the test of Stores desk, the two requests for the last seat, the late Stores desk issue, an older investigation, and the day before: two undelivered receipts and the hotel.
// part: the delivery column is the part of the page that is named when it fails to load (the queue; not the search).
const book = (locale: Locale, part = false) => {
  const { x, d, L, some } = kit(locale);
  const age = (min: number) => {
    const h = Math.floor(min / 60);
    const days = Math.floor(min / 1440);
    return min < 60 ? x(`${min} min`, `${min} мин`, `${min} min`) : min < 1440 ? x(`${h} h`, `${h} ч`, `${h} h`) : x(`${days} d`, `${days} дн.`, `${days} d.`);
  };
  const all: Op[] = [
    { id: IDS.operation, svc: 'air', min: 10, action: d.action.committed, check: d.check.match, delivery: some, group: d.group.completed },
    { id: X.trip, svc: 'hotel', min: 14, action: d.action.committed, check: d.check.match, delivery: d.delivery.acknowledged, group: d.group.completed },
    { id: X.unknown, svc: 'air', min: 18, action: d.action.indeterminate, check: d.check.pending, delivery: d.delivery.pending, group: d.group.none },
    { id: X.sent, svc: 'stores', min: 26, action: d.action.pending_verification, check: d.check.pending, delivery: d.delivery.pending, group: d.group.none },
    { id: OPS_IDS.stores, svc: 'stores', min: 41, action: d.action.committed, check: d.check.match, delivery: d.delivery.acknowledged, group: d.group.none, about: x(`the test of ${UNIT.request}`, `проверка ${UNIT.request}`, `${UNIT.request} pārbaude`) },
    { id: OPS_IDS.seatA, svc: 'air', min: 102, action: d.action.committed, check: d.check.match, delivery: d.delivery.acknowledged, group: d.group.none },
    { id: OPS_IDS.seatB, svc: 'air', min: 102, action: d.action.sold_out, check: d.check.none, delivery: d.delivery.acknowledged, group: d.group.none },
    {
      id: OPS_IDS.storesLate,
      svc: 'stores',
      min: 102,
      action: d.action.investigating,
      check: d.check.unknown,
      delivery: d.delivery.pending,
      group: d.group.none,
      flag: x('Reconciliation overdue by 1 h', 'Сверка просрочена на 1 ч', 'Salīdzināšana kavēta par 1 h'),
    },
    { id: X.asked, svc: 'air', min: 212, action: d.action.investigating, check: d.check.unknown, delivery: d.delivery.pending, group: d.group.none },
    { id: X.erp, svc: 'stores', min: 1612, action: d.action.committed, check: d.check.match, delivery: some, group: d.group.none },
    { id: OPS_IDS.flightBefore, svc: 'air', min: 1690, action: d.action.committed, check: d.check.match, delivery: some, group: d.group.partial },
    {
      id: OPS_IDS.hotelReview,
      svc: 'hotel',
      min: 1690,
      action: d.action.review,
      check: d.check.none,
      delivery: d.delivery.acknowledged,
      group: d.group.partial,
      flag: x('in review', 'на пересмотре', 'pārskatīšanā'),
    },
  ];
  const head = [L.operation, d.axes.action, d.axes.check, d.axes.delivery, d.axes.group];
  // here: the row the operator opened before coming back, said in the row itself.
  // recipient: who holds the receipt, on the list where the row opens that recipient and not the operation.
  const row = (op: Op, href?: string, here?: string, recipient?: Exclude<Cell, string>): Row => ({
    cells: [
      { text: op.id, href, note: [`${SERVICES[op.svc].name}, ${age(op.min)}`, op.about, here].filter(Boolean).join('; ') },
      // A flag is what waits on the operator: it carries the alert ring itself where the state beside it does not.
      op.flag && op.action.tone !== 'alert' ? [{ text: op.action.text, tone: op.action.tone }, { text: op.flag, tone: 'alert' }] : { text: op.action.text, tone: op.action.tone, note: op.flag },
      mark(op.check),
      recipient ? [mark(op.delivery), recipient] : part ? { text: op.delivery.text, tone: op.delivery.tone, part: true } : mark(op.delivery),
      op.group.code === d.group.none.code ? L.none : mark(op.group),
    ],
    keys: { service: op.svc, action: op.action.code, delivery: op.delivery.code, group: op.group.code },
    current: here ? true : undefined,
  });
  const table = (caption: string, list: Op[], href?: string, pager?: Table['pager']): Block => ({ kind: 'table', caption, head, rows: list.map((op) => row(op, href)), pager });
  const by = (id: string) => all.find((op) => op.id === id)!;
  // An older stay that is not on the first page: the search finds it by the number the hotel gave it.
  const stay: Op = { id: X.stay, svc: 'hotel', min: 4400, action: d.action.committed, check: d.check.match, delivery: d.delivery.acknowledged, group: d.group.none };
  return { all, head, row, table, by, stay };
};

const queue: AppBuild = (state, locale, w) => {
  const { x, d, o, frame, lone } = kit(locale);
  const b = book(locale, true);
  // The head of the list is the name of its section, so the path above it does not repeat it.
  const title = x('Queue', 'Очередь', 'Rinda');
  const names = {
    review: x('Review queue', 'Очередь пересмотра', 'Pārskatīšanas rinda'),
    overdue: x('Overdue reconciliation', 'Сверка просрочена', 'Kavēta salīdzināšana'),
    partial: x('Groups with partial results', 'Группы с частичным результатом', 'Grupas ar daļēju rezultātu'),
    investigating: x('Investigations', 'Расследования', 'Izmeklēšanas'),
    dead: x('Undelivered receipts', 'Недоставленные квитанции', 'Nepiegādātās kvītis'),
  };
  const anyOf = x('All', 'Все', 'Visi');
  const pick = (list: State[]): [string, string][] => [['', anyOf], ...list.map((each): [string, string] => [each.code, each.text])];
  // The filters run over the whole queue of 1,284 operations, not over the rows of one page.
  const matching = x('{n} of 1,284 operations match', 'Подходит операций: {n} из 1 284', 'Atbilst {n} no 1 284 operācijām');
  const sift = (chosen: Record<string, string>, clear: string, said: string = matching): Block => {
    const link = { text: x('Clear filters', 'Сбросить фильтры', 'Notīrīt filtrus'), href: clear };
    return {
      kind: 'filter',
      cols: 'four',
      label: x('Filter the operations', 'Фильтр операций', 'Filtrēt operācijas'),
      fields: [
        { name: 'service', label: x('Service', 'Сервис', 'Pakalpojums'), options: [['', anyOf], ['stores', SERVICES.stores.name], ['air', SERVICES.air.name], ['hotel', SERVICES.hotel.name]], value: chosen.service },
        { name: 'action', label: d.axes.action, options: pick([d.action.committed, d.action.indeterminate, d.action.pending_verification, d.action.investigating, d.action.review, d.action.sold_out]), value: chosen.action },
        { name: 'delivery', label: d.axes.delivery, options: [...pick([d.delivery.acknowledged, d.delivery.pending]), [lone.code, x('Not acknowledged', 'Ответа о получении нет', 'Atbildes par saņemšanu nav')]], value: chosen.delivery },
        { name: 'group', label: d.axes.group, options: pick([d.group.none, d.group.partial, d.group.completed, d.group.needs_attention]), value: chosen.group },
      ],
      said,
      clear: link,
      none: {
        title: x('Nothing matches the filters', 'Под фильтры ничего не подходит', 'Filtriem nekas neatbilst'),
        text: x(
          'None of the 1,284 operations of this environment is in this combination of service and states. Clear the filters to see the whole queue.',
          'Ни одна из 1 284 операций этой среды не подходит под такое сочетание сервиса и состояний. Сбросьте фильтры, чтобы увидеть всю очередь.',
          'Neviena no šīs vides 1 284 operācijām neatbilst šādai pakalpojuma un stāvokļu kombinācijai. Notīriet filtrus, lai redzētu visu rindu.',
        ),
        action: link,
      },
    };
  };
  const named = x('Operations, newest first', 'Операции, сначала новые', 'Operācijas, jaunākās vispirms');
  // The saved filter of the story: the receipts of Linnet Air that a recipient has not acknowledged.
  const kept = { service: 'air', delivery: lone.code };
  const pages = x('Pages', 'Страницы', 'Lapas');
  const two = { label: pages, said: x('Rows 1 to 2 of 2', 'Строки 1–2 из 2', 'Rindas 1.–2. no 2') };
  // One worklist: the same table with fewer rows, and the way back to all of them.
  const view = (name: string, lead: string, rows: Row[], caption: string): AppSpec => ({
    title: name,
    frame,
    lead,
    blocks: [{ kind: 'table', caption, head: b.head, rows }, o.demo],
    extra: [{ text: x('All operations', 'Все операции', 'Visas operācijas'), href: w.state('all'), kind: 'quiet' }],
  });
  const erp = { text: 'erp.fernhill.example', href: state === 'dead-letter' ? w.to('recipient') : undefined };
  const states: Record<string, () => AppSpec> = {
    all: () => ({
      title,
      frame,
      lead: x('1,284 operations in Test at 14:22 EET, newest first.', 'В тестовой среде на 14:22 EET 1 284 операции, сначала новые.', 'Testa vidē plkst. 14:22 EET ir 1 284 operācijas, jaunākās vispirms.'),
      actsAt: 'head',
      acts: { search: x('Search by ID', 'Найти по ID', 'Meklēt pēc ID') },
      blocks: [
        {
          kind: 'facts',
          rows: [
            [
              x('Needs an operator now', 'Сейчас нужен оператор', 'Tagad vajadzīgs operators'),
              [
                { text: x('In review: 1 operation', 'На пересмотре: 1 операция', 'Pārskatīšanā: 1 operācija'), href: w.state('review') },
                { text: x('Reconciliation overdue: 1 operation', 'Сверка просрочена: 1 операция', 'Kavēta salīdzināšana: 1 operācija'), href: w.state('overdue') },
                { text: x('Partly done: 1 group, 2 operations', 'Выполнено частично: 1 группа, 2 операции', 'Daļēji izpildīts: 1 grupa, 2 operācijas'), href: w.state('partial-groups') },
                { text: x('Under investigation: 2 operations', 'В расследовании: 2 операции', 'Izmeklēšanā: 2 operācijas'), href: w.state('investigating') },
                // This count is made from the delivery column, so it goes with it when that part does not load.
                { text: x('Receipts not acknowledged: 3', 'Квитанции без ответа о получении: 3', 'Kvītis bez atbildes par saņemšanu: 3'), href: w.state('dead-letter'), part: true },
              ],
            ],
          ],
        },
        // A saved filter is a link beside the filters, not a second button beside the search.
        { kind: 'acts', links: [w.link('filter', x('Saved filter: Linnet Air', 'Сохранённый фильтр: Linnet Air', 'Saglabāts filtrs: Linnet Air'), 'plain')] },
        sift({}, w.state('all'), x('No filter is set. Rows of this page shown: {n}', 'Фильтры не заданы. Показано строк этой страницы: {n}', 'Filtri nav iestatīti. Parādītas šīs lapas rindas: {n}')),
        b.table(
          x('Operations, newest first. Under each identifier: the service and the age.', 'Операции, сначала новые. Под идентификатором — сервис и давность.', 'Operācijas, jaunākās vispirms. Zem identifikatora: pakalpojums un vecums.'),
          b.all,
          w.to('open'),
          {
            label: pages,
            said: x('Rows 1 to 12 of 1,284', 'Строки 1–12 из 1 284', 'Rindas 1.–12. no 1 284'),
            next: { text: x('Next 12', 'Следующие 12', 'Nākamās 12'), href: w.state('all') },
          },
        ),
        o.demo,
      ],
    }),
    review: () =>
      view(
        names.review,
        x(
          'The terms of this operation changed before anything was sent, so nothing was done and the earlier consent no longer applies. A row opens the operation.',
          'Условия этой операции изменились до отправки: ничего не сделано, и прежнее согласие больше не действует. Строка открывает операцию.',
          'Šīs operācijas noteikumi mainījās pirms nosūtīšanas, tāpēc nekas nav izdarīts un iepriekšējā piekrišana vairs nav spēkā. Rinda atver operāciju.',
        ),
        [b.row(b.by(OPS_IDS.hotelReview), w.to('open'))],
        x('1 operation in review', '1 операция на пересмотре', '1 operācija pārskatīšanā'),
      ),
    overdue: () =>
      view(
        names.overdue,
        x(
          'The reconciliation deadline of this operation passed 1 h ago, so it moved to investigation, and nobody has asked for the missing fact yet. Until a fact arrives the outcome is unknown, which is neither a refusal nor a success.',
          'Срок сверки этой операции истёк 1 ч назад, поэтому она перешла в расследование, но недостающий факт ещё никто не запросил. Пока факта нет, исход неизвестен, а это не отказ и не успех.',
          'Šīs operācijas salīdzināšanas termiņš beidzās pirms 1 h, tāpēc tā pārgāja izmeklēšanā, taču trūkstošo faktu vēl neviens nav pieprasījis. Kamēr fakta nav, iznākums nav zināms, un tas nav ne atteikums, ne veiksme.',
        ),
        [b.row(b.by(OPS_IDS.storesLate), w.to('open'))],
        x('1 operation past its deadline', '1 операция с истёкшим сроком', '1 operācija ar beigušos termiņu'),
      ),
    'partial-groups': () =>
      view(
        names.partial,
        x(
          'These operations belong to one group in which one item is done and another is not. The open item is opened from its row: the done item stays done, and the group is never run again as a whole.',
          'Эти операции входят в одну группу, где одна позиция выполнена, а другая нет. Нерешённая позиция открывается из своей строки: выполненная позиция остаётся выполненной, и группа целиком повторно не запускается.',
          'Šīs operācijas ietilpst vienā grupā, kurā viena pozīcija ir izpildīta, bet otra nav. Neatrisināto pozīciju atver no tās rindas: izpildītā pozīcija paliek izpildīta, un grupa kopumā nekad netiek palaista atkārtoti.',
        ),
        [b.row({ ...b.by(OPS_IDS.flightBefore), about: x('done: nothing to decide here', 'выполнена: решать здесь нечего', 'izpildīta: šeit nav ko lemt') }), b.row(b.by(OPS_IDS.hotelReview), w.to('open'))],
        x(`1 group, ${OPS_IDS.groupBefore}: 2 operations`, `1 группа, ${OPS_IDS.groupBefore}: 2 операции`, `1 grupa, ${OPS_IDS.groupBefore}: 2 operācijas`),
      ),
    investigating: () => ({
      ...view(
        names.investigating,
        x(
          'The outcome of these operations is unknown and was not read from the source in time. A row opens the investigation: what is known, what is missing and who was asked.',
          'Исход этих операций неизвестен, и прочитать его из источника в срок не удалось. Строка открывает расследование: что известно, чего не хватает и кого уже спросили.',
          'Šo operāciju iznākums nav zināms, un no avota to laikā nolasīt neizdevās. Rinda atver izmeklēšanu: kas ir zināms, kā trūkst un kam jau ir jautāts.',
        ),
        [b.row(b.by(OPS_IDS.storesLate), w.to('open')), b.row(b.by(X.asked), w.to('open'))],
        x('2 operations under investigation', '2 операции в расследовании', '2 operācijas izmeklēšanā'),
      ),
      acts: { unit: { text: x('One settled by a reading', 'Исход, найденный чтением', 'Iznākums, ko deva nolasījums'), kind: 'quiet' } },
    }),
    'dead-letter': () =>
      view(
        names.dead,
        x(
          'These operations are done; a recipient has not acknowledged their receipts. The first waits for Linnet Air and opens its delivery. The other two wait for erp.fernhill.example, which is isolated; their rows open it.',
          'Эти операции выполнены; получатель не сообщил о получении их квитанций. Первая ждёт Linnet Air и открывает свою доставку. Две другие ждут erp.fernhill.example: он изолирован, их строки открывают его.',
          'Šīs operācijas ir izpildītas; saņēmējs nav ziņojis par to kvīšu saņemšanu. Pirmā gaida Linnet Air un atver savu piegādi. Abas pārējās gaida erp.fernhill.example, kas ir izolēts; to atver šo kvīšu rindas.',
        ),
        [b.row(b.by(IDS.operation), w.to('open')), b.row(b.by(X.erp), undefined, undefined, erp), b.row(b.by(OPS_IDS.flightBefore), undefined, undefined, erp)],
        x('3 receipts a recipient has not acknowledged, at 14:22 EET', '3 квитанции без ответа получателя о получении, на 14:22 EET', '3 kvītis bez saņēmēja atbildes par saņemšanu, plkst. 14:22 EET'),
      ),
    // The one receipt the monitor counts at 14:09:40 EET: sent at 14:08:05, acknowledged later in the minute of 14:09.
    'waiting-ack': () => ({
      title: x('Waiting for an acknowledgment', 'Ждут ответа о получении', 'Gaida saņemšanas atbildi'),
      frame,
      lead: x(
        'At 14:09:40 EET one receipt had waited 95 seconds for its acknowledgment. It is sent again by itself with the same event ID; the stay is booked and is not booked again.',
        'На 14:09:40 EET одна квитанция ждала ответа о получении 95 секунд. Она отправится снова сама с тем же ID события; проживание забронировано и второй раз не бронируется.',
        'Plkst. 14:09:40 EET viena kvīts bija gaidījusi saņemšanas atbildi 95 sekundes. Tā tiks nosūtīta vēlreiz pati ar to pašu notikuma ID; uzturēšanās ir rezervēta un netiek rezervēta vēlreiz.',
      ),
      blocks: [
        { kind: 'table', caption: x('1 receipt, at 14:09:40 EET', '1 квитанция, на 14:09:40 EET', '1 kvīts, plkst. 14:09:40 EET'), head: b.head, rows: [b.row({ ...b.by(X.trip), min: 1, about: x('nothing to open: it is sent again by itself', 'открывать нечего: отправится снова сама', 'nav ko atvērt: tiks nosūtīta vēlreiz pati'), delivery: d.delivery.sent_unconfirmed, group: d.group.partial })] },
        { kind: 'facts', rows: [[x('Recipient', 'Получатель', 'Saņēmējs'), { text: OPS_IDS.recipientOk, code: true }]] },
        o.demo,
      ],
      acts: { back: { text: x('All operations', 'Все операции', 'Visas operācijas'), kind: 'quiet' } },
    }),
    filtered: () => ({
      title,
      frame,
      lead: x(
        'Two operations of Linnet Air have a receipt that a recipient has not acknowledged.',
        'У двух операций Linnet Air есть квитанция, о получении которой получатель не сообщил.',
        'Divām Linnet Air operācijām ir kvīts, par kuras saņemšanu saņēmējs nav ziņojis.',
      ),
      blocks: [
        sift(kept, w.to('clear')),
        b.table(named, b.all, w.to('open'), two),
        { kind: 'facts', rows: [[x('Address of this list', 'Адрес этого списка', 'Šī saraksta adrese'), { text: `${w.path}?service=${kept.service}&delivery=${kept.delivery}`, code: true }]] },
        o.demo,
      ],
    }),
    'filtered-empty': () => ({ title, frame, blocks: [sift({ service: 'hotel', delivery: lone.code }, w.to('clear')), b.table(named, b.all)] }),
    empty: () => ({
      title,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('No operations yet', 'Операций пока нет', 'Operāciju vēl nav'),
          text: x(
            'An operation appears here as soon as a connected service receives a request to act from an agent. Until then there is nothing to check, deliver or investigate.',
            'Операция появляется здесь, как только подключённый сервис получает от агента запрос на действие. До тех пор проверять, доставлять и расследовать нечего.',
            'Operācija parādās šeit, tiklīdz pievienots pakalpojums saņem no aģenta pieprasījumu rīkoties. Līdz tam nav ko pārbaudīt, piegādāt vai izmeklēt.',
          ),
        },
      ],
      acts: { services: { text: x('See connected services', 'Открыть сервисы', 'Skatīt pakalpojumus'), kind: 'quiet' } },
    }),
    reopen: () => ({
      title,
      frame,
      top: [
        {
          kind: 'notice',
          title: x('You are back where you left', 'Вы вернулись туда, где были', 'Jūs esat atpakaļ turpat, kur bijāt'),
          text: x(
            'The filters and the scroll position are restored, and the focus is on the row you opened.',
            'Фильтры и положение прокрутки восстановлены, фокус стоит на строке, которую вы открывали.',
            'Filtri un ritināšanas vieta ir atjaunoti, un fokuss ir rindā, kuru atvērāt.',
          ),
        },
      ],
      blocks: [
        sift(kept, w.state('all')),
        {
          kind: 'table',
          caption: named,
          head: b.head,
          rows: b.all.map((op) => b.row(op, w.to('open'), op.id === IDS.operation ? x('you opened this row, the focus is here', 'вы открывали эту строку, фокус здесь', 'jūs atvērāt šo rindu, fokuss ir šeit') : undefined)),
          pager: two,
        },
        o.demo,
      ],
    }),
  };
  return states[state]?.();
};

const search: AppBuild = (state, locale, w) => {
  const { x, o, id, frame, L, A } = kit(locale);
  const b = book(locale);
  const title = x('Search by ID', 'Поиск по ID', 'Meklēšana pēc ID');
  // The query and the way to ask again. Submitting leads to the same page: the inventory has no other search here.
  const ask = (q: string, self: string): Block => ({
    kind: 'form',
    action: w.state(self),
    submit: x('Search', 'Найти', 'Meklēt'),
    fields: [
      {
        name: 'q',
        label: x('Internal or external ID', 'Внутренний или внешний ID', 'Iekšējais vai ārējais ID'),
        value: q,
        code: true,
        required: true,
        hint: x(
          'The whole identifier, as written. The search covers this organization and this environment only.',
          'Идентификатор целиком, как он написан. Поиск идёт только по этой организации и этой среде.',
          'Viss identifikators, kā tas rakstīts. Meklēts tiek tikai šajā organizācijā un šajā vidē.',
        ),
      },
    ],
  });
  const states: Record<string, () => AppSpec> = {
    internal: () => ({
      title,
      frame,
      lead: x('One operation has this internal identifier.', 'Этот внутренний идентификатор принадлежит одной операции.', 'Šis iekšējais identifikators pieder vienai operācijai.'),
      blocks: [
        ask(IDS.operation, 'internal'),
        { kind: 'table', caption: x('1 match, by internal ID', '1 совпадение, по внутреннему ID', '1 atbilstība, pēc iekšējā ID'), head: b.head, rows: [b.row(b.by(IDS.operation), w.to('open'))] },
        // The same text is also looked up among the identifiers the connected services gave: that lookup is the part named when it does not load.
        { kind: 'facts', rows: [[x('Matches by external ID', 'Совпадения по внешнему ID', 'Atbilstības pēc ārējā ID'), { text: x('None in 3 connected services', 'Нет ни в одном из 3 подключённых сервисов', 'Nav nevienā no 3 pievienotajiem pakalpojumiem'), part: true }]] },
        o.demo,
      ],
    }),
    external: () => ({
      title,
      frame,
      lead: x(
        `${IDS.booking} is the booking reference Linnet Air gave to one operation. That operation is an item of a group.`,
        `${IDS.booking} — номер брони, который Linnet Air присвоила одной операции. Эта операция — позиция группы.`,
        `${IDS.booking} ir rezervācijas numurs, ko Linnet Air piešķīra vienai operācijai. Šī operācija ir grupas pozīcija.`,
      ),
      blocks: [
        ask(IDS.booking, 'external'),
        {
          kind: 'table',
          caption: x('1 match, by the booking reference of Linnet Air', '1 совпадение, по номеру брони Linnet Air', '1 atbilstība, pēc Linnet Air rezervācijas numura'),
          head: b.head,
          rows: [b.row(b.by(IDS.operation), w.to('open'))],
        },
        { kind: 'facts', rows: [[x('Also found by', 'Также находится по', 'Atrodama arī pēc'), [id(IDS.request), id(IDS.operation)]]] },
        o.demo,
      ],
    }),
    several: () => ({
      title,
      frame,
      lead: x(
        `Two services use ${X.several} as their own request number. An external ID is unique only inside its service, so both operations are listed.`,
        `Два сервиса используют ${X.several} как собственный номер запроса. Внешний ID уникален только внутри своего сервиса, поэтому показаны обе операции.`,
        `Divi pakalpojumi izmanto ${X.several} kā savu pieprasījuma numuru. Ārējais ID ir unikāls tikai sava pakalpojuma ietvaros, tāpēc ir parādītas abas operācijas.`,
      ),
      blocks: [
        ask(X.several, 'several'),
        {
          kind: 'table',
          caption: x('2 matches by the request number, in 2 services', '2 совпадения по номеру запроса, в 2 сервисах', '2 atbilstības pēc pieprasījuma numura, 2 pakalpojumos'),
          head: b.head,
          rows: [b.row(b.by(X.erp), w.to('open')), b.row(b.stay, w.to('open'))],
        },
        o.demo,
      ],
    }),
    empty: () => ({
      title,
      frame,
      blocks: [
        ask(X.typo, 'empty'),
        {
          kind: 'empty',
          title: x('No operation has this identifier', 'Операции с таким идентификатором нет', 'Operācijas ar šādu identifikatoru nav'),
          text: x(
            'Internal identifiers and the identifiers given by connected services were searched, in this organization and this environment. Whether it exists anywhere else is never shown.',
            'Проверены внутренние идентификаторы и идентификаторы подключённых сервисов — в этой организации и этой среде. Есть ли такой где-то ещё, не показывается никогда.',
            'Pārmeklēti iekšējie identifikatori un pievienoto pakalpojumu piešķirtie identifikatori šajā organizācijā un šajā vidē. Vai tāds ir kur citur, netiek rādīts nekad.',
          ),
        },
        { kind: 'facts', rows: [[x('Searched for', 'Искали', 'Meklēts'), id(X.typo)], [x('Found', 'Найдено', 'Atrasts'), L.nothing]] },
      ],
      acts: { back: { text: A.toQueue, kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const operation: AppBuild = (state, locale, w) => {
  const { x, d, o, id, st, day, inMin, hidden, frame, pay, agreed, charged, over, before, L, A, some, lost, lostRows, isolated } = kit(locale);
  const stores = SERVICES.stores.name;
  const flight = { title: x('Flight booking at Linnet Air', 'Бронирование рейса у Linnet Air', 'Lidojuma rezervācija pie Linnet Air'), crumb: IDS.operation, frame };
  const matched = x(
    `Booking ${IDS.booking} exists at Linnet Air and matches what was approved. One of the two recipients acknowledged its receipt.`,
    `Бронь ${IDS.booking} у Linnet Air существует и совпадает с одобренным. О получении квитанции сообщил один из двух получателей.`,
    `Rezervācija ${IDS.booking} pie Linnet Air pastāv un atbilst apstiprinātajam. Par kvīts saņemšanu ziņoja viens no diviem saņēmējiem.`,
  );
  const done = { action: d.action.committed, check: d.check.match, delivery: some, group: d.group.completed };
  const disputed = { action: d.action.committed, check: d.check.mismatch, delivery: d.delivery.acknowledged, group: d.group.needs_attention };
  // The record of the flight as an operator reads it: acceptance, facts, discrepancies and the acknowledgment of the receipt.
  // delivery: where the page of the second recipient's delivery is, on the one state that links to it.
  const record = (show: boolean, delivery?: string): Block => ({
    kind: 'parts',
    items: [
      {
        title: x('Acceptance', 'Принятие', 'Pieņemšana'),
        status: st(x('Accepted', 'Принята', 'Pieņemta'), 'held'),
        rows: [
          [d.axes.action, [id(SERVICES.air.action), x(`manifest version ${SERVICES.air.manifest}`, `манифест версии ${SERVICES.air.manifest}`, `manifesta versija ${SERVICES.air.manifest}`)]],
          [x('Approved', 'Одобрено', 'Apstiprināts'), [d.now, d.at.decided]],
          [x('Policy', 'Политика', 'Politika'), x(`${POLICY.name}, version ${POLICY.published}`, `${POLICY.name}, версия ${POLICY.published}`, `${POLICY.name}, versija ${POLICY.published}`)],
          [L.sent, [d.at.sent, id(IDS.request)]],
        ],
      },
      {
        title: d.axes.check,
        status: mark(d.check.match),
        by: x(`Read from: ${d.stages.record.booking}`, `Прочитано из: ${d.stages.record.booking}`, `Nolasīts no: ${d.stages.record.booking}`),
        rows: [
          [L.booking, [id(IDS.booking), day('14:20')]],
          [d.c.terms.total, d.now],
          [d.stages.ticket, [mark(d.stages.issued), d.stages.record.ticket, day('14:20')]],
          [x('Passenger name', 'Имя пассажира', 'Pasažiera vārds'), show ? PEOPLE.owner : hidden],
          [x('Payment card', 'Платёжная карта', 'Maksājumu karte'), show ? x(`Card ending in ${X.card}`, `Карта с окончанием ${X.card}`, `Karte, kas beidzas ar ${X.card}`) : hidden],
        ],
      },
      {
        title: x('Discrepancies', 'Расхождения', 'Atšķirības'),
        status: st(x('None found', 'Не найдено', 'Nav atrastas'), 'held'),
        rows: [[x('Compared', 'Сравнивалось', 'Salīdzināts'), x('Passenger, baggage, cancellation, fare, fee, total', 'Пассажир, багаж, отмена, тариф, сбор, итог', 'Pasažieris, bagāža, atcelšana, tarifs, nodeva, kopsumma')]],
      },
      {
        title: x('Delivery of the receipt', 'Доставка квитанции', 'Kvīts piegāde'),
        status: mark(some),
        rows: [
          [L.receipt, id(IDS.receipt)],
          [x('First recipient', 'Первый получатель', 'Pirmais saņēmējs'), [id(OPS_IDS.recipientOk), mark(d.delivery.acknowledged), day('14:21')]],
          [
            x('Second recipient', 'Второй получатель', 'Otrais saņēmējs'),
            [
              id(X.airEvents),
              mark(d.delivery.sent_unconfirmed),
              isolated(x(`since ${day('14:22')}`, `с ${day('14:22')}`, `kopš ${day('14:22')}`)),
              ...(delivery ? [{ text: x('Open this delivery', 'Открыть эту доставку', 'Atvērt šo piegādi'), href: delivery }] : []),
            ],
          ],
        ],
      },
    ],
  });
  // The hotel item of the day before: its terms changed before anything was sent, so it waits in review.
  const stay = money(X.nightTotal, locale);
  const review = {
    title: x('Terms changed, nothing sent', 'Условия изменились, ничего не отправлено', 'Noteikumi mainījās, nekas nav nosūtīts'),
    crumb: OPS_IDS.hotelReview,
    frame,
    lead: x(
      `Hotel Linden changed its cancellation terms after the stay at ${stay} was approved, so the request was never sent. The earlier consent no longer applies.`,
      `Hotel Linden изменил условия отмены уже после одобрения проживания за ${stay}, поэтому запрос не отправлялся. Прежнее согласие больше не действует.`,
      `Hotel Linden mainīja atcelšanas noteikumus pēc tam, kad uzturēšanās par ${stay} bija apstiprināta, tāpēc pieprasījums netika nosūtīts. Iepriekšējā piekrišana vairs nav spēkā.`,
    ),
    marks: axes(d, { action: d.action.review, check: d.check.none, delivery: d.delivery.acknowledged, group: d.group.partial }),
  };
  const reviewed: Block = {
    kind: 'facts',
    rows: [
      [L.item, [before.hotel, x(`item 2 of 2 of the group ${OPS_IDS.groupBefore}`, `позиция 2 из 2 в группе ${OPS_IDS.groupBefore}`, `2. pozīcija no 2 grupā ${OPS_IDS.groupBefore}`)]],
      [x('What changed', 'Что изменилось', 'Kas mainījās'), x('The cancellation terms. The price is as approved.', 'Условия отмены. Цена — как одобрено.', 'Atcelšanas noteikumi. Cena ir tāda, kā apstiprināts.')],
      [x('Request to Hotel Linden', 'Запрос в Hotel Linden', 'Pieprasījums Hotel Linden'), x('Not sent', 'Не отправлялся', 'Nav sūtīts')],
      [x('Delivered', 'Доставлено', 'Piegādāts'), x('The notice that the terms changed and nothing was done; its recipient acknowledged it', 'Уведомление о том, что условия изменились и ничего не сделано; получатель сообщил о получении', 'Paziņojums, ka noteikumi mainījās un nekas nav izdarīts; saņēmējs par saņemšanu ir ziņojis')],
      [before.flight, x('Done on its own; nothing here changes it', 'Выполнена сама по себе; здесь её ничто не меняет', 'Izpildīta pati par sevi; šeit to nekas nemaina')],
      [L.newAttempt, L.ownDecision],
      [x('Canceling', 'Отмена', 'Atcelšana'), [x('Closes this operation without a new attempt', 'Закрывает эту операцию без новой попытки', 'Slēdz šo operāciju bez jauna mēģinājuma'), id(RIGHT.cancel)]],
    ],
  };
  const items = x('Items of the group', 'Позиции группы', 'Grupas pozīcijas');
  const waiting: [string, Cell][] = [
    [d.axes.action, st(L.waits, 'open')],
    [d.axes.check, mark(d.check.pending)],
    [d.axes.delivery, mark(d.delivery.pending)],
    [d.axes.group, mark(d.group.pending)],
  ];
  const states: Record<string, () => AppSpec> = {
    overview: () => ({
      ...flight,
      lead: matched,
      marks: axes(d, done),
      top: [
        {
          kind: 'notice',
          title: x('One recipient has not acknowledged the receipt', 'Один получатель не сообщил о получении квитанции', 'Viens saņēmējs nav ziņojis par kvīts saņemšanu'),
          text: x(
            'The booking needs nothing. Open the delivery to see why the receipt is held.',
            'С бронью ничего делать не нужно. Откройте доставку, чтобы увидеть, почему квитанция ждёт.',
            'Ar rezervāciju nekas nav jādara. Atveriet piegādi, lai redzētu, kāpēc kvīts gaida.',
          ),
        },
        // The one primary of the page stands under its notice: the inventory lists this action last.
        { kind: 'acts', links: [w.link('delivery', x('Open the delivery', 'Открыть доставку', 'Atvērt piegādi'), 'primary')] },
      ],
      blocks: [
        record(false, w.to('delivery')),
        {
          kind: 'text',
          text: x(
            'Two values are masked: the passenger name and the payment card. Unmasking needs its own right and a reason, and the view is recorded.',
            'Два значения скрыты: имя пассажира и платёжная карта. Чтобы раскрыть их, нужны отдельное право и причина, а просмотр записывается.',
            'Divas vērtības ir maskētas: pasažiera vārds un maksājumu karte. Atklāšanai vajag atsevišķas tiesības un iemeslu, un skatījums tiek ierakstīts.',
          ),
        },
      ],
      acts: {
        reconcile: { text: A.reread, kind: 'quiet' },
        // Among the actions of the page, so that a page without a connection holds it with the others.
        unmask: { text: x('Unmask the values', 'Раскрыть значения', 'Atklāt vērtības'), kind: 'quiet' },
        history: { text: x('Open the history', 'Открыть историю', 'Atvērt vēsturi'), kind: 'plain' },
        receipt: { text: x('Open the receipt', 'Открыть квитанцию', 'Atvērt kvīti'), kind: 'plain' },
        export: { text: x('Export', 'Экспортировать', 'Eksportēt'), kind: 'plain' },
        dispute: { text: x('See disputes', 'Открыть споры', 'Skatīt strīdus'), kind: 'plain' },
      },
    }),
    item: () => ({
      title: x('Item of a group: the flight', 'Позиция группы: рейс', 'Grupas pozīcija: lidojums'),
      crumb: IDS.operation,
      frame,
      lead: x(
        `This operation is item 1 of 3 of the group ${IDS.group}. Each item was done on its own, with its own receipt.`,
        `Эта операция — позиция 1 из 3 в группе ${IDS.group}. Каждая позиция выполнена отдельно и имеет свою квитанцию.`,
        `Šī operācija ir 1. pozīcija no 3 grupā ${IDS.group}. Katra pozīcija ir izpildīta atsevišķi, ar savu kvīti.`,
      ),
      marks: axes(d, done),
      blocks: [
        {
          kind: 'table',
          caption: items,
          head: [L.item, L.service, d.axes.action, d.axes.check],
          rows: [
            { cells: [{ text: d.items.flight, note: x('this item', 'эта позиция', 'šī pozīcija') }, SERVICES.air.name, mark(d.action.committed), mark(d.check.match)] },
            { cells: [d.items.hotel, SERVICES.hotel.name, mark(d.action.committed), mark(d.check.match)] },
            { cells: [d.items.book, d.shop.name, mark(d.action.committed), mark(d.check.match)] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [L.booking, id(IDS.booking)],
            [d.stages.ticket, [mark(d.stages.issued), d.stages.record.ticket, day('14:20')]],
            [L.request, id(IDS.request)],
            [x('Mode', 'Режим', 'Režīms'), x('Partial: items may complete apart', 'Частичный: позиции могут завершаться по отдельности', 'Daļējs: pozīcijas var pabeigt atsevišķi')],
            [x('The whole group', 'Вся группа', 'Visa grupa'), x('Is never run again', 'Никогда не выполняется повторно', 'Nekad netiek izpildīta atkārtoti')],
          ],
        },
      ],
      acts: { reconcile: { text: A.reread, kind: 'quiet' }, diff: { text: x('Compare the revisions', 'Сравнить редакции условий', 'Salīdzināt redakcijas'), kind: 'quiet' } },
    }),
    'unmask-confirm': () => ({
      ...flight,
      lead: matched,
      marks: axes(d, done),
      blocks: [record(false)],
      dialog: {
        title: x('Unmask two values?', 'Раскрыть два значения?', 'Atklāt divas vērtības?'),
        text: x(
          'You will see them on this page only. The view is recorded in the audit log with your name and your reason.',
          'Вы увидите их только на этой странице. Просмотр записывается в журнал аудита с вашим именем и причиной.',
          'Jūs tās redzēsiet tikai šajā lapā. Skatījums tiek ierakstīts audita žurnālā ar jūsu vārdu un iemeslu.',
        ),
        ends: [
          [x('Shown', 'Будет показано', 'Tiks parādīts'), x('Passenger name; last four digits of the card', 'Имя пассажира; последние четыре цифры карты', 'Pasažiera vārds; kartes pēdējie četri cipari')],
          [x('For how long', 'На какое время', 'Uz cik ilgu laiku'), x('This view only: leaving the page masks them again', 'Только этот просмотр: при уходе со страницы значения снова скрываются', 'Tikai šis skatījums: aizejot no lapas, vērtības atkal tiek maskētas')],
          [x('Recorded', 'Записывается', 'Tiek ierakstīts'), x('Who, when, which values, the reason', 'Кто, когда, какие значения, причина', 'Kas, kad, kuras vērtības, iemesls')],
          [x('Copies and exports', 'Копии и выгрузки', 'Kopijas un eksporti'), x('Stay masked', 'Остаются с маской', 'Paliek maskēti')],
          [L.right, RIGHT.sensitive],
        ],
        field: {
          label: x('Reason', 'Причина', 'Iemesls'),
          area: true,
          hint: x('Required. The auditor reads it beside your name.', 'Обязательно. Аудитор увидит её рядом с вашим именем.', 'Obligāts. Auditors to redz blakus jūsu vārdam.'),
        },
      },
      acts: {
        confirm: {
          text: x('Unmask the values', 'Раскрыть значения', 'Atklāt vērtības'),
          kind: 'ink',
          says: x(
            'The two values are shown on this page until you leave it. The view and your reason are recorded.',
            'Два значения показываются на этой странице, пока вы с неё не уйдёте. Просмотр и ваша причина записываются.',
            'Abas vērtības tiek rādītas šajā lapā, līdz jūs no tās aizejat. Skatījums un jūsu iemesls tiek ierakstīti.',
          ),
        },
        cancel: {
          text: x('Keep them masked', 'Оставить скрытыми', 'Atstāt maskētas'),
          focus: true,
          says: x('Nothing is shown and nothing is recorded.', 'Ничего не показывается и ничего не записывается.', 'Nekas netiek parādīts, un nekas netiek ierakstīts.'),
        },
      },
      events: { lost: x('No answer came', 'Ответа не было', 'Atbildes nebija') },
    }),
    unmasked: () => ({
      ...flight,
      lead: x(
        'The passenger name and the payment card are visible below. Everything else is as in the masked view.',
        'Имя пассажира и платёжная карта видны ниже. Всё остальное — как в виде с маской.',
        'Pasažiera vārds un maksājumu karte ir redzami zemāk. Viss pārējais ir tāpat kā maskētajā skatā.',
      ),
      marks: axes(d, done),
      top: [
        {
          kind: 'notice',
          title: x('Unmasked for this view only', 'Раскрыто только на этот просмотр', 'Atklāts tikai šim skatījumam'),
          text: x(
            `The view is recorded: ${STAFF.operator}, ${day('14:23')}, with the reason you gave. Leaving this page masks the values again, and copies made from here stay masked.`,
            `Просмотр записан: ${STAFF.operator}, ${day('14:23')}, с указанной вами причиной. Когда вы уйдёте со страницы, значения снова будут скрыты, а копии отсюда остаются с маской.`,
            `Skatījums ir ierakstīts: ${STAFF.operator}, ${day('14:23')}, ar jūsu norādīto iemeslu. Aizejot no lapas, vērtības atkal tiek maskētas, un no šejienes veiktās kopijas paliek maskētas.`,
          ),
        },
      ],
      blocks: [record(true)],
      acts: { back: { text: x('Mask and go back', 'Скрыть и вернуться', 'Maskēt un atgriezties'), kind: 'quiet' } },
    }),
    'unmask-denied': () => ({
      title: x('The values stay masked', 'Значения остаются скрытыми', 'Vērtības paliek maskētas'),
      crumb: IDS.operation,
      frame: o.frame(STAFF.auditor),
      lead: x(
        'Your role reads this operation and does not read sensitive data. Nothing was shown.',
        'Ваша роль читает эту операцию, но не читает чувствительные данные. Ничего не показано.',
        'Jūsu loma lasa šo operāciju, bet nelasa sensitīvus datus. Nekas netika parādīts.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [L.right, [id(RIGHT.sensitive), x('given apart from reading operations', 'выдаётся отдельно от чтения операций', 'tiek piešķirtas atsevišķi no operāciju lasīšanas')]],
            [L.giver, L.admin],
          ],
        },
      ],
      acts: { back: { text: A.toOperation, kind: 'quiet' } },
    }),
    mismatch: () => ({
      title: x('Done, with a mismatch', 'Выполнено, но с расхождением', 'Izpildīts, taču ar atšķirību'),
      crumb: IDS.operation,
      frame,
      lead: x(
        `Booking ${IDS.booking} exists at Linnet Air. Its payment record shows a charge of ${charged}, and ${agreed} was approved.`,
        `Бронь ${IDS.booking} у Linnet Air существует. Платёжная запись показывает списание ${charged}, а одобрено было ${agreed}.`,
        `Rezervācija ${IDS.booking} pie Linnet Air pastāv. Maksājumu ieraksts rāda maksājumu ${charged}, bet apstiprināti bija ${agreed}.`,
      ),
      marks: axes(d, disputed),
      actsAt: 'head',
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('An incident is open', 'Открыт инцидент', 'Ir atvērts incidents'),
          text: x(
            'The booking is not undone, and no command is sent again. Open the dispute to contest the charge; a compensation is a separate step with its own decision.',
            'Бронь не отменяется, и повторно никакая команда не отправляется. Откройте спор, чтобы оспорить списание; компенсация — отдельный шаг со своим решением.',
            'Rezervācija netiek atsaukta, un neviena komanda netiek sūtīta atkārtoti. Atveriet strīdu, lai apstrīdētu maksājumu; kompensācija ir atsevišķs solis ar savu lēmumu.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'compare',
          caption: x('Approved and read from the source', 'Одобрено и прочитано у источника', 'Apstiprināts un nolasīts no avota'),
          cols: [x('Approved', 'Одобрено', 'Apstiprināts'), x('Read from the source', 'Прочитано у источника', 'Nolasīts no avota')],
          same: x('Approved and read from the source', 'Одобрено и прочитано у источника', 'Apstiprināts un nolasīts no avota'),
          rows: [
            { term: L.booking, both: id(IDS.booking) },
            { term: x('Charge', 'Списание', 'Maksājums'), a: agreed, b: charged, changed: true, why: x(`Read from ${pay}, ${day('14:13')}`, `Прочитано ${day('14:13')}: ${pay}`, `Nolasīts ${day('14:13')}: ${pay}`) },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [L.receipt, id(IDS.receipts.mismatch)],
            [L.incident, [st(L.open, 'alert'), day('14:13')]],
            [x('Difference', 'Разница', 'Starpība'), money(DELTA, locale, true)],
            [x('Repeat command', 'Повторная команда', 'Atkārtota komanda'), x('None: the effect already happened', 'Нет: эффект уже наступил', 'Nav: ietekme jau ir notikusi')],
            [d.axes.group, [id(IDS.group), x('item 1 of 3; the hotel and the guidebook are done and match', 'позиция 1 из 3; отель и путеводитель выполнены и совпадают', '1. pozīcija no 3; viesnīca un ceļvedis ir izpildīti un atbilst')]],
          ],
        },
      ],
      acts: { dispute: { text: x('Open the dispute', 'Открыть спор', 'Atvērt strīdu'), kind: 'primary' }, compensate: { text: A.compensations, kind: 'quiet' } },
    }),
    indeterminate: () => ({
      title: x('Outcome unknown', 'Исход неизвестен', 'Iznākums nav zināms'),
      crumb: IDS.operation,
      frame,
      lead: x(
        'The request went to Linnet Air at 14:12 EET, 3 min ago, and no answer came back. Whether a booking exists is not known.',
        'Запрос ушёл в Linnet Air в 14:12 EET, 3 мин назад, ответ не пришёл. Есть ли бронь, неизвестно.',
        'Pieprasījums aizgāja uz Linnet Air plkst. 14:12 EET, pirms 3 min, un atbilde nepienāca. Vai rezervācija pastāv, nav zināms.',
      ),
      marks: axes(d, { action: d.action.indeterminate, check: d.check.pending, delivery: d.delivery.pending, group: d.group.partial }),
      actsAt: 'head',
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('First establish the outcome', 'Сначала установите исход', 'Vispirms noskaidrojiet iznākumu'),
          text: x(
            'Reading changes nothing at the source. There is no command to send the order again: a time-out is not a refusal, and a second sending could book twice.',
            'Чтение ничего не меняет у источника. Команды «отправить заказ ещё раз» здесь нет: тайм-аут — не отказ, а вторая отправка могла бы создать вторую бронь.',
            'Nolasīšana avotā neko nemaina. Komandas sūtīt pasūtījumu vēlreiz šeit nav: noildze nav atteikums, un otra sūtīšana varētu izveidot otru rezervāciju.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [L.sent, [d.at.sent, id(IDS.request)]],
            L.inGroup,
            [L.answer, x('None: the connection closed after sending', 'Нет: соединение закрылось после отправки', 'Nav: savienojums aizvērās pēc nosūtīšanas')],
            [L.reserve, L.reserved],
            [L.deadline, [day('14:42'), inMin(27)]],
            [x('After the deadline', 'После срока', 'Pēc termiņa'), x('The operation moves to investigation', 'Операция переходит в расследование', 'Operācija pāriet izmeklēšanā')],
          ],
        },
      ],
      acts: { reconcile: A.reread },
    }),
    'pending-verification': () => ({
      title: x('Sent, readback not current', 'Отправлено, чтение ещё не актуально', 'Nosūtīts, nolasījums vēl nav aktuāls'),
      crumb: IDS.operation,
      frame,
      lead: x(
        'Linnet Air accepted the request at 14:12 EET. Whether it booked and charged has not been read yet: the last reading is older than the request.',
        'Linnet Air приняла запрос в 14:12 EET. Оформила ли она бронь и списание, ещё не прочитано: последнее чтение старше запроса.',
        'Linnet Air pieņēma pieprasījumu plkst. 14:12 EET. Vai tā rezervēja un iekasēja, vēl nav nolasīts: pēdējais nolasījums ir vecāks par pieprasījumu.',
      ),
      marks: axes(d, { action: d.action.pending_verification, check: d.check.pending, delivery: d.delivery.pending, group: d.group.partial }),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Request accepted', 'Запрос принят', 'Pieprasījums pieņemts'), [id(IDS.request), d.at.sent]],
            L.inGroup,
            [L.lastReading, [day('14:11'), d.stages.record.booking]],
            [L.needed, L.afterRequest],
            [L.nextReading, [day('14:13'), inMin(1)]],
            [L.reserve, L.reserved],
            [L.deadline, [day('14:42'), inMin(30)]],
          ],
        },
      ],
      acts: { reconcile: A.reread },
    }),
    // Two of the three stages are read back; the third system has not answered, so the flight has no receipt yet.
    'ticket-pending': () => ({
      title: x('Paid, the ticket is not confirmed', 'Оплачено, билет не подтверждён', 'Samaksāts, biļete nav apstiprināta'),
      crumb: IDS.operation,
      frame,
      lead: x(
        `As of 14:14 EET the booking and the charge of ${d.now} are read back. Ticketing has not answered, so whether the ticket is issued is not known.`,
        `На 14:14 EET бронь и списание ${d.now} прочитаны. Система билетов не ответила, поэтому выпущен ли билет, неизвестно.`,
        `Plkst. 14:14 EET rezervācija un maksājums ${d.now} ir nolasīti. Biļešu sistēma nav atbildējusi, tāpēc nav zināms, vai biļete ir izdota.`,
      ),
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            { title: d.stages.booking, status: mark(d.stages.held), by: d.stages.record.booking, rows: [[L.booking, [id(IDS.booking), d.at.observed]]] },
            { title: d.stages.payment, status: mark(d.stages.paid), by: d.stages.record.payment, rows: [[x('Charge', 'Списание', 'Maksājums'), [d.now, d.at.observed]]] },
            { title: d.stages.ticket, status: mark(d.stages.ticket_unknown), by: d.stages.record.ticket, rows: [[x('Asked', 'Запрошено', 'Pieprasīts'), day('14:14')], [L.nextReading, x('By itself, until ticketing answers', 'Само, пока система билетов не ответит', 'Pats, līdz biļešu sistēma atbildēs')]] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            L.inGroup,
            [L.receipt, x('None until the ticket is confirmed', 'Нет, пока билет не подтверждён', 'Nav, līdz biļete ir apstiprināta')],
            [L.again, L.nothing],
          ],
        },
      ],
      acts: { back: { text: A.toQueue, kind: 'quiet' } },
      events: { told: x('The owner is told by email', 'Владельцу уходит письмо', 'Īpašniekam aiziet e-pasts') },
    }),
    investigating: () => ({
      title: d.action.investigating.text,
      crumb: OPS_IDS.storesLate,
      frame,
      lead: x(
        `The reconciliation deadline passed at 13:10 EET, 1 h ago, without a verifiable fact. Whether ${stores} issued the ${X.lateItem} is not known.`,
        `Срок сверки истёк в 13:10 EET, 1 ч назад, без проверяемого факта. Выдал ли сервис ${stores} «${X.lateItem}», неизвестно.`,
        `Salīdzināšanas termiņš beidzās plkst. 13:10 EET, pirms 1 h, bez pārbaudāma fakta. Vai ${stores} izsniedza «${X.lateItem}», nav zināms.`,
      ),
      marks: axes(d, { action: d.action.investigating, check: d.check.unknown, delivery: d.delivery.pending }),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [d.axes.action, [id(SERVICES.stores.action), stores]],
            [L.sent, [day('12:40'), x(`inside the window of possible loss ${o.lossWindow}`, `внутри окна возможной потери ${o.lossWindow}`, `iespējamā zuduma logā ${o.lossWindow}`)]],
            [L.lastReading, [day('13:10'), x('no answer from the source', 'источник не ответил', 'avots neatbildēja')]],
            [L.deadline, [day('13:10'), x('overdue by 1 h', 'просрочен на 1 ч', 'kavēts par 1 h')]],
            [L.reserve, x('The unit stays reserved for this request', 'Единица остаётся в резерве за этим запросом', 'Vienība paliek rezervēta šim pieprasījumam')],
            [x('Closing by hand', 'Закрытие вручную', 'Slēgšana ar roku'), x('Not possible without a proven fact', 'Невозможно без доказанного факта', 'Nav iespējama bez pierādīta fakta')],
          ],
        },
      ],
      acts: { open: A.investigation },
    }),
    'needs-attention': () => ({
      title: x('The group needs attention', 'Группа требует внимания', 'Grupai jāpievērš uzmanība'),
      crumb: IDS.group,
      frame,
      lead: x(
        `The refund of ${over} by Linnet Air was sent and is not confirmed. The booking stays done, with its mismatch, and the incident stays open.`,
        `Возврат ${over} от Linnet Air отправлен, но не подтверждён. Бронь остаётся выполненной, с расхождением, а инцидент — открытым.`,
        `Linnet Air atmaksa ${over} ir nosūtīta, taču nav apstiprināta. Rezervācija paliek izpildīta, ar atšķirību, un incidents paliek atvērts.`,
      ),
      // Three facts of three things: the group, the booking in it, and the refund, which is an operation of its own.
      marks: [
        [d.axes.group, mark(d.group.needs_attention)],
        [x('The booking', 'Бронь', 'Rezervācija'), mark(d.action.committed)],
        [L.compensation, mark(d.action.indeterminate)],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [L.operation, [id(IDS.operation), d.items.flight, mark(d.check.mismatch)]],
            [L.compensation, [id(IDS.refund), x(`not in the payment record by ${day('15:20')}`, `в платёжной записи нет на ${day('15:20')}`, `maksājumu ierakstā nav līdz ${day('15:20')}`)]],
            [L.incident, [st(L.open, 'alert'), day('14:13')]],
            [L.again, L.nothing],
          ],
        },
      ],
      acts: { open: x('Open the compensation', 'Открыть компенсацию', 'Atvērt kompensāciju') },
    }),
    'new-version': () => ({
      title: x('New operation for open items', 'Новая операция для нерешённого', 'Jauna operācija neatrisinātajam'),
      crumb: OPS_IDS.groupBefore,
      frame,
      lead: x(
        'One item of this group is unresolved: the hotel, whose terms changed before anything was sent. The new operation would hold that item only.',
        'В этой группе не решена одна позиция — отель: его условия изменились до отправки. Новая операция будет содержать только её.',
        'Šajā grupā nav atrisināta viena pozīcija: viesnīca, kuras noteikumi mainījās pirms nosūtīšanas. Jaunajā operācijā būs tikai tā.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('Items of the group and what the new operation takes', 'Позиции группы и что войдёт в новую операцию', 'Grupas pozīcijas un kas nonāk jaunajā operācijā'),
          head: [L.item, d.axes.action, x('In the new operation', 'В новой операции', 'Jaunajā operācijā')],
          rows: [
            { cells: [before.flight, mark(d.action.committed), x('No: done, stays as it is', 'Нет: выполнена, остаётся как есть', 'Nē: izpildīta, paliek kā ir')] },
            { cells: [before.hotel, mark(d.action.review), x('Yes, at the terms of now', 'Да, на нынешних условиях', 'Jā, ar pašreizējiem noteikumiem')] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [L.linked, id(OPS_IDS.hotelReview)],
            [x('Old attempt', 'Прежняя попытка', 'Iepriekšējais mēģinājums'), x('Is closed by this: terms changed, nothing done', 'Закроется при этом: условия изменились, ничего не сделано', 'Tiks slēgts ar šo: noteikumi mainījās, nekas nav izdarīts')],
            [
              x('Decision', 'Решение', 'Lēmums'),
              x(
                'Needed again from the owner of the operation: the earlier consent does not carry over',
                'Нужно заново от владельца операции: прежнее согласие не переносится',
                'Vajadzīgs no jauna no operācijas īpašnieka: iepriekšējā piekrišana netiek pārnesta',
              ),
            ],
            [x('Sent before the decision', 'Отправляется до решения', 'Tiek sūtīts pirms lēmuma'), L.nothing],
          ],
        },
      ],
      acts: { confirm: x('Create the operation', 'Создать операцию', 'Izveidot operāciju') },
    }),
    'new-version-created': () => ({
      title: x('Linked operation created', 'Связанная операция создана', 'Saistītā operācija ir izveidota'),
      crumb: X.relinked,
      frame,
      lead: x(
        'It holds the hotel item only and waits for the decision of the owner of the operation. Nothing was sent to Hotel Linden.',
        'В ней только позиция отеля, и она ждёт решения владельца операции. В Hotel Linden ничего не отправлено.',
        'Tajā ir tikai viesnīcas pozīcija, un tā gaida operācijas īpašnieka lēmumu. Uz Hotel Linden nekas nav nosūtīts.',
      ),
      marks: waiting,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [L.fresh, [id(X.relinked), day('14:24')]],
            [L.linked, id(OPS_IDS.hotelReview)],
            [before.flight, x('Not touched: done, in the earlier operation', 'Не затронут: выполнен в прежней операции', 'Nav skarts: izpildīts iepriekšējā operācijā')],
          ],
        },
      ],
      acts: { back: { text: A.toOperation, kind: 'quiet' } },
    }),
    'in-review': () => ({
      ...review,
      blocks: [reviewed],
      acts: {
        'new-version': x('New linked operation', 'Связанная новая операция', 'Saistīta jauna operācija'),
        // Cancelling closes the operation for good: the ink button, then a confirmation.
        cancel: { text: x('Cancel the operation', 'Отменить операцию', 'Atcelt operāciju'), kind: 'ink' },
        back: { text: A.toQueue, kind: 'quiet' },
      },
    }),
    'cancel-confirm': () => ({
      ...review,
      blocks: [reviewed],
      dialog: {
        title: x('Cancel this operation?', 'Отменить эту операцию?', 'Atcelt šo operāciju?'),
        text: x(
          'Nothing was sent to Hotel Linden, so there is nothing to undo there. A canceled operation is not opened again.',
          'В Hotel Linden ничего не отправлено, так что отменять там нечего. Отменённая операция заново не открывается.',
          'Uz Hotel Linden nekas nav nosūtīts, tāpēc tur nav ko atsaukt. Atcelta operācija netiek atvērta no jauna.',
        ),
        ends: [
          [before.hotel, x('Closed as canceled, nothing done', 'Закрывается как отменённая, ничего не сделано', 'Tiek slēgta kā atcelta, nekas nav izdarīts')],
          [before.flight, x('Stays done', 'Остаётся выполненной', 'Paliek izpildīta')],
          [d.axes.group, x('Stays partly done', 'Остаётся выполненной частично', 'Paliek daļēji izpildīta')],
          [L.newAttempt, L.ownDecision],
          [x('Owner of the operation', 'Владелец операции', 'Operācijas īpašnieks'), x('Is told that it was canceled and by whom', 'Узнаёт, что операция отменена и кем', 'Uzzina, ka operācija ir atcelta un kas to atcēla')],
          [L.right, RIGHT.cancel],
        ],
      },
      acts: {
        confirm: {
          text: x('Cancel the operation', 'Отменить операцию', 'Atcelt operāciju'),
          kind: 'ink',
          says: x('The operation closes as canceled. Nothing is sent to Hotel Linden.', 'Операция закрывается как отменённая. В Hotel Linden ничего не отправляется.', 'Operācija tiek slēgta kā atcelta. Uz Hotel Linden nekas netiek sūtīts.'),
        },
        keep: {
          text: x('Keep it in review', 'Оставить на пересмотре', 'Atstāt pārskatīšanā'),
          focus: true,
          says: x('Nothing changes. The operation stays in review.', 'Ничего не меняется. Операция остаётся на пересмотре.', 'Nekas nemainās. Operācija paliek pārskatīšanā.'),
        },
      },
    }),
    cancelled: () => ({
      title: d.action.cancelled.text,
      crumb: OPS_IDS.hotelReview,
      frame,
      lead: x(
        'You canceled the hotel item before anything was sent. Nothing was reserved at Hotel Linden and nothing was charged.',
        'Вы отменили позицию отеля до отправки. В Hotel Linden ничего не забронировано и ничего не списано.',
        'Jūs atcēlāt viesnīcas pozīciju, pirms kaut kas tika nosūtīts. Hotel Linden nekas nav rezervēts un nekas nav iekasēts.',
      ),
      marks: axes(d, { action: d.action.cancelled, check: d.check.none, delivery: d.delivery.pending, group: d.group.partial }),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Canceled by', 'Отменил', 'Atcēla'), [STAFF.operator, day('14:24')]],
            [x('Sent to Hotel Linden', 'Отправлено в Hotel Linden', 'Nosūtīts uz Hotel Linden'), L.nothing],
            [before.flight, x('Stays done, in its own operation', 'Остаётся выполненной, в своей операции', 'Paliek izpildīta, savā operācijā')],
            [x('Owner of the operation', 'Владелец операции', 'Operācijas īpašnieks'), x('The notice of the cancellation waits to be sent', 'Уведомление об отмене ждёт отправки', 'Paziņojums par atcelšanu gaida nosūtīšanu')],
            [L.newAttempt, L.ownDecision],
          ],
        },
      ],
      acts: { back: { text: A.toQueue, kind: 'quiet' } },
    }),
    'unmask-not-sent': () => ({
      ...flight,
      marks: axes(d, done),
      top: [lost(true)],
      blocks: [
        {
          kind: 'form',
          action: w.to('confirm'),
          submit: L.sendAgain,
          cancel: w.link('cancel', A.toOperation),
          fields: [
            {
              name: 'reason',
              label: x('Reason', 'Причина', 'Iemesls'),
              area: true,
              required: true,
              value: x(
                `The traveler asked us to confirm the name on booking ${IDS.booking}.`,
                `Путешественник просит подтвердить имя в брони ${IDS.booking}.`,
                `Ceļotājs lūdz apstiprināt vārdu rezervācijā ${IDS.booking}.`,
              ),
              hint: x('Kept as you wrote it. The auditor reads it beside your name.', 'Сохранено так, как вы написали. Аудитор увидит её рядом с вашим именем.', 'Saglabāts, kā uzrakstījāt. Auditors to redz blakus jūsu vārdam.'),
            },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('On this page', 'На этой странице', 'Šajā lapā'), x('The values are masked. If the request arrived, the view is in the audit log', 'Значения скрыты. Если запрос дошёл, просмотр есть в журнале аудита', 'Vērtības ir maskētas. Ja pieprasījums pienāca, skatījums ir audita žurnālā')],
            ...lostRows(w.pair),
            [L.right, id(RIGHT.sensitive)],
          ],
        },
      ],
    }),
    // Drawn here because the build takes this state for one whose outcome is not known: an old reading is shown without rings and without the words of a done action.
    stale: () => {
      const t = words(locale);
      const read = day('14:22');
      const then = (was: State) => x(`${was.text}, as read at ${read}`, `${was.text} — по чтению от ${read}`, `${was.text}, pēc nolasījuma ${read}`);
      return {
        ...flight,
        lead: x(
          'The states below were read 47 minutes ago and may have changed since. None of them is shown as current until you refresh.',
          'Состояния ниже прочитаны 47 минут назад и могли с тех пор измениться. Пока вы не обновите страницу, ни одно из них не показано как текущее.',
          'Zemāk redzamie stāvokļi ir nolasīti pirms 47 minūtēm un kopš tā laika varēja mainīties. Kamēr neatsvaidzināt lapu, neviens no tiem netiek rādīts kā pašreizējs.',
        ),
        top: [{ kind: 'notice', alert: true, title: t.stale.title, text: t.stale.text, action: w.link('refresh', t.acts.refresh, 'quiet') }],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [d.axes.action, then(d.action.committed)],
              [d.axes.check, then(d.check.match)],
              [d.axes.delivery, then(some)],
              [d.axes.group, then(d.group.completed)],
              [L.booking, id(IDS.booking)],
            ],
          },
        ],
      };
    },
  };
  return states[state]?.();
};

const reconcile: AppBuild = (state, locale, w) => {
  const { x, d, o, id, day, inMin, frame, held, L, A, some, lost, lostRows } = kit(locale);
  const title = A.reread;
  const source = d.stages.record.booking;
  const open = { action: d.action.indeterminate, check: d.check.pending, delivery: d.delivery.pending, group: d.group.partial };
  const both = d.stages.record;
  const page = (spec: Omit<AppSpec, 'frame' | 'crumb'>): AppSpec => ({ crumb: IDS.operation, frame, ...spec });
  const deadline: Rows[number] = [L.deadline, day('14:42')];
  const states: Record<string, () => AppSpec> = {
    confirm: () =>
      page({
        title,
        lead: x(
          'PactLatch will ask Linnet Air what it stored for this request. Reading changes nothing at the source: no order is sent and nothing is repeated.',
          'PactLatch спросит у Linnet Air, что она сохранила по этому запросу. Чтение ничего не меняет у источника: заказ не отправляется и ничего не повторяется.',
          'PactLatch pajautās Linnet Air, ko tā ir saglabājusi šim pieprasījumam. Nolasīšana avotā neko nemaina: pasūtījums netiek sūtīts un nekas netiek atkārtots.',
        ),
        marks: axes(d, open),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Read from', 'Откуда читаем', 'No kurienes lasa'), source],
              [x('Asked about', 'О чём спрашиваем', 'Par ko jautā'), [id(IDS.request), x('the request sent to Linnet Air', 'запрос, отправленный в Linnet Air', 'pieprasījums, kas nosūtīts uz Linnet Air'), d.at.sent]],
              L.inGroup,
              [x('Compared with', 'С чем сравниваем', 'Ar ko salīdzina'), x('The approved terms', 'С одобренными условиями', 'Ar apstiprinātajiem noteikumiem')],
              [x('Sent to Linnet Air', 'Отправляется в Linnet Air', 'Tiek sūtīts uz Linnet Air'), x('A question only: no order, no payment', 'Только вопрос: ни заказа, ни оплаты', 'Tikai jautājums: ne pasūtījums, ne maksājums')],
              [L.reserve, x(`${held}, unchanged by reading`, `${held}, чтение его не меняет`, `${held}, nolasīšana to nemaina`)],
              deadline,
              [L.right, id(RIGHT.reconcile)],
            ],
          },
        ],
        acts: { read: x('Read now', 'Прочитать сейчас', 'Nolasīt tagad') },
      }),
    // The outcome was read before: the page keeps its facts, and one more reading can only add to them.
    'confirm-settled': () =>
      page({
        title: x('Read a settled operation again', 'Перечитать выполненную операцию', 'Nolasīt izpildītu operāciju vēlreiz'),
        lead: x(
          'The outcome is established: read at 14:20 EET, it matches what was approved. A new reading only checks that nothing changed at Linnet Air since.',
          'Исход установлен: чтение в 14:20 EET совпало с одобренным. Новое чтение только проверяет, не изменилось ли с тех пор что-то в Linnet Air.',
          'Iznākums ir noskaidrots: nolasījums plkst. 14:20 EET atbilst apstiprinātajam. Jauns nolasījums tikai pārbauda, vai kopš tā laika Linnet Air kaut kas nav mainījies.',
        ),
        marks: axes(d, { action: d.action.committed, check: d.check.match, delivery: some, group: d.group.completed }),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.booking, [id(IDS.booking), day('14:20')]],
              [d.stages.ticket, [mark(d.stages.issued), d.stages.record.ticket, day('14:20')]],
              [x('Read from', 'Откуда читаем', 'No kurienes lasa'), [both.booking, both.payment, both.ticket]],
              [x('If the source is silent', 'Если источник промолчит', 'Ja avots klusēs'), x('The facts of 14:20 EET stay as they are', 'Факты от 14:20 EET остаются как есть', 'Plkst. 14:20 EET fakti paliek, kā ir')],
              [x('Sent to Linnet Air', 'Отправляется в Linnet Air', 'Tiek sūtīts uz Linnet Air'), x('A question only: no order, no payment', 'Только вопрос: ни заказа, ни оплаты', 'Tikai jautājums: ne pasūtījums, ne maksājums')],
              [L.right, id(RIGHT.reconcile)],
            ],
          },
        ],
        acts: { read: x('Read now', 'Прочитать сейчас', 'Nolasīt tagad'), back: { text: A.toOperation, kind: 'quiet' } },
      }),
    'settled-match': () =>
      page({
        title: x('Nothing changed at the source', 'У источника ничего не изменилось', 'Avotā nekas nav mainījies'),
        lead: x(
          `The reading of 14:24 EET shows the same booking, charge and ticket as at 14:20 EET. The operation stays done.`,
          `Чтение в 14:24 EET показало ту же бронь, то же списание и тот же билет, что и в 14:20 EET. Операция остаётся выполненной.`,
          `Nolasījums plkst. 14:24 EET rāda to pašu rezervāciju, maksājumu un biļeti, ko plkst. 14:20 EET. Operācija paliek izpildīta.`,
        ),
        marks: axes(d, { action: d.action.committed, check: d.check.match, delivery: some, group: d.group.completed }),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.booking, [id(IDS.booking), both.booking, day('14:24')]],
              [x('Charge', 'Списание', 'Maksājums'), [d.now, both.payment, day('14:24')]],
              [d.stages.ticket, [mark(d.stages.issued), d.stages.record.ticket, day('14:24')]],
              [L.again, L.nothing],
            ],
          },
        ],
        acts: { back: { text: A.toOperation, kind: 'quiet' } },
      }),
    reading: () =>
      page({
        title: x('Reading the source', 'Читаем источник', 'Avots tiek nolasīts'),
        blocks: [
          {
            kind: 'busy',
            rows: 3,
            text: x(
              `Asking ${source} about the request ${IDS.request}. Only the question is sent.`,
              `Спрашиваем «${source}» о запросе ${IDS.request}. Отправляется только вопрос.`,
              `Jautājam «${source}» par pieprasījumu ${IDS.request}. Tiek sūtīts tikai jautājums.`,
            ),
          },
        ],
        events: {
          match: x('One booking found, it matches', 'Найдена одна бронь, совпадает', 'Viena rezervācija, sakrīt'),
          none: x('A fresh reading shows no booking', 'Свежее чтение не показало брони', 'Nolasījums rezervāciju nerāda'),
          old: x('An older reading came back', 'Источник вернул старое чтение', 'Avots atgrieza vecu nolasījumu'),
          down: x('The source did not answer', 'Источник не ответил', 'Avots neatbildēja'),
          lost: x('No answer came', 'Ответа не было', 'Atbildes nebija'),
        },
      }),
    'read-not-sent': () =>
      page({
        title,
        marks: axes(d, open),
        top: [lost()],
        blocks: [
          {
            kind: 'facts',
            rows: [
              ...lostRows(w.pair),
              [L.reserve, L.reserved],
              deadline,
            ],
          },
        ],
        acts: { read: x('Read now', 'Прочитать сейчас', 'Nolasīt tagad'), back: { text: A.toOperation, kind: 'quiet' } },
      }),
    match: () =>
      page({
        title: x('The effect is confirmed', 'Эффект подтверждён', 'Ietekme ir apstiprināta'),
        lead: x(
          `A reading made at 14:20 EET, after the request of 14:12, shows one booking for it: ${IDS.booking}. It matches what was approved.`,
          `Чтение в 14:20 EET, уже после запроса от 14:12, показало по нему одну бронь: ${IDS.booking}. Она совпадает с одобренным.`,
          `Nolasījums plkst. 14:20 EET, pēc 14:12 pieprasījuma, rāda tam vienu rezervāciju: ${IDS.booking}. Tā atbilst apstiprinātajam.`,
        ),
        marks: axes(d, { action: d.action.committed, check: d.check.match, delivery: d.delivery.pending, group: d.group.completed }),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.booking, [id(IDS.booking), source, day('14:20')]],
              [d.stages.ticket, [mark(d.stages.issued), d.stages.record.ticket, day('14:20')]],
              [x('Found', 'Найдено', 'Atrasts'), x('One booking for one request', 'Одна бронь на один запрос', 'Viena rezervācija vienam pieprasījumam')],
              [L.reserve, x(`${held} spent; the reserve is closed`, `${held} списаны; резерв закрыт`, `${held} iztērēti; rezerve ir slēgta`)],
              [L.receipt, [id(IDS.receipt), x('one for one operation; its delivery follows', 'одна на одну операцию; доставка идёт следом', 'viena vienai operācijai; piegāde seko'), day('14:21')]],
              [L.again, L.nothing],
            ],
          },
        ],
        acts: { delivery: { text: x('Open the delivery', 'Открыть доставку', 'Atvērt piegādi'), kind: 'quiet' }, back: { text: A.toOperation, kind: 'quiet' } },
      }),
    // The last unit of the private service: the answer to the first of the two requests was lost, so the source was read.
    'unit-match': () => ({
      title: x('One unit, issued once', 'Одна единица, выдана один раз', 'Viena vienība, izsniegta vienreiz'),
      crumb: UNIT.request,
      frame,
      lead: x(
        `The answer to the first request was lost. A reading made at 13:42 EET, after both requests of 13:41, shows one issue of the last ${UNIT.item}.`,
        `Ответ на первый запрос потерялся. Чтение в 13:42 EET, уже после обоих запросов от 13:41, показало одну выдачу последнего ${UNIT.item}.`,
        `Atbilde uz pirmo pieprasījumu pazuda. Nolasījums plkst. 13:42 EET, pēc abiem 13:41 pieprasījumiem, rāda vienu pēdējā ${UNIT.item} izsniegumu.`,
      ),
      blocks: [
        {
          kind: 'table',
          caption: x(`Two requests for the last ${UNIT.item}, ${UNIT.sku}`, `Два запроса за последним ${UNIT.item}, ${UNIT.sku}`, `Divi pieprasījumi pēc pēdējā ${UNIT.item}, ${UNIT.sku}`),
          head: [x('Request', 'Запрос', 'Pieprasījums'), d.axes.action, d.axes.check, x('Found at the source', 'Найдено у источника', 'Atrasts avotā')],
          rows: [
            { cells: [id(UNIT.request), mark(d.action.committed), mark(d.check.match), id(UNIT.issue)] },
            { cells: [{ text: UNIT.competing, code: true, note: x('another employee; refused at once, so the queue has no operation for it', 'другой сотрудник; отказ сразу, поэтому операции в очереди нет', 'cits darbinieks; atteikts uzreiz, tāpēc rindā operācijas nav') }, mark(d.action.sold_out), mark(d.check.none), x('No issue', 'Выдачи нет', 'Izsnieguma nav')] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Read from', 'Откуда читаем', 'No kurienes lasa'), [SERVICES.stores.name, day('13:42')]],
            [x('Serial number', 'Серийный номер', 'Sērijas numurs'), id(UNIT.serial)],
            [x('Stock', 'Остаток', 'Atlikums'), x('From 1 to 0, once', 'С 1 до 0, один раз', 'No 1 uz 0, vienreiz')],
            [L.again, L.nothing],
          ],
        },
        o.demo,
      ],
      acts: { back: { text: x('Back to investigations', 'К расследованиям', 'Atpakaļ pie izmeklēšanām'), kind: 'quiet' } },
    }),
    'no-effect': () =>
      page({
        title: d.action.failed.text,
        lead: x(
          'A reading made at 14:20 EET, after the request of 14:12, shows no booking for it. The operation failed: that is proven, not unknown.',
          'Чтение в 14:20 EET, уже после запроса от 14:12, не показало по нему брони. Операция не состоялась: это доказано, а не неизвестно.',
          'Nolasījums plkst. 14:20 EET, pēc 14:12 pieprasījuma, nerāda tam nevienu rezervāciju. Operācija nenotika: tas ir pierādīts, nevis nezināms.',
        ),
        marks: axes(d, { action: d.action.failed, check: d.check.none, delivery: d.delivery.pending, group: d.group.partial }),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Found', 'Найдено', 'Atrasts'), x(`No booking for ${IDS.request}`, `Брони по запросу ${IDS.request} нет`, `Pieprasījumam ${IDS.request} rezervācijas nav`)],
              L.inGroup,
              [L.read, [day('14:20'), both.booking, both.payment]],
              [L.reserve, x(`${held} released`, `${held} освобождены`, `${held} atbrīvoti`)],
              [x('Charged', 'Списано', 'Iekasēts'), x('Nothing: the payment record has no charge for this request', 'Ничего: в платёжной записи нет списания по этому запросу', 'Nekas: maksājumu ierakstā šim pieprasījumam maksājuma nav')],
              [L.newAttempt, L.ownDecision],
            ],
          },
        ],
        acts: { back: { text: A.toQueue, kind: 'quiet' } },
      }),
    stale: () =>
      page({
        title: x('The source returned old data', 'Источник вернул старые данные', 'Avots atgrieza vecus datus'),
        lead: x(
          'Linnet Air answered with a reading from 14:11 EET, older than the request of 14:12. It proves nothing, so the outcome is still not established.',
          'Linnet Air ответила чтением от 14:11 EET — оно старше запроса, отправленного в 14:12. Оно ничего не доказывает, и исход по-прежнему не установлен.',
          'Linnet Air atbildēja ar nolasījumu no plkst. 14:11 EET, kas ir vecāks par 14:12 sūtīto pieprasījumu. Tas neko nepierāda, un iznākums joprojām nav noskaidrots.',
        ),
        // An old reading is no new fact, so the action keeps the word it had before the reading.
        marks: axes(d, open),
        actsAt: 'head',
        top: [
          {
            kind: 'notice',
            title: x('Nothing is decided', 'Ничего не решено', 'Nekas nav izlemts'),
            text: x(
              'An old reading is neither a refusal nor a success. The next reading is made by itself at 14:20 EET, in 5 min, and you can read again before that. Nothing is sent to Linnet Air in between.',
              'Старое чтение — не отказ и не успех. Следующее чтение пройдёт само в 14:20 EET, через 5 мин, а до этого вы можете прочитать ещё раз. В промежутке в Linnet Air ничего не отправляется.',
              'Vecs nolasījums nav ne atteikums, ne veiksme. Nākamais nolasījums notiks pats plkst. 14:20 EET, pēc 5 min, un līdz tam varat nolasīt vēlreiz. Pa to laiku uz Linnet Air nekas netiek sūtīts.',
            ),
          },
        ],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Reading returned', 'Полученное чтение', 'Saņemtais nolasījums'), [day('14:11'), source, x('checked 14:15 EET', 'проверено в 14:15 EET', 'pārbaudīts 14:15 EET')]],
              [L.needed, L.afterRequest],
              [L.nextReading, [day('14:20'), inMin(5)]],
              [L.reserve, L.reserved],
              deadline,
            ],
          },
        ],
        acts: { retry: x('Read again', 'Прочитать ещё раз', 'Nolasīt vēlreiz') },
      }),
    'source-unavailable': () =>
      page({
        title: x('The source did not answer', 'Источник не ответил', 'Avots neatbildēja'),
        lead: x(
          'Linnet Air reservations did not answer in 10 seconds. Whether a booking exists is still not known: silence is neither a refusal nor a booking.',
          'Система бронирования Linnet Air не ответила за 10 секунд. Есть ли бронь, по-прежнему неизвестно: молчание — не отказ и не бронь.',
          'Linnet Air rezervāciju sistēma neatbildēja 10 sekunžu laikā. Vai rezervācija pastāv, joprojām nav zināms: klusēšana nav ne atteikums, ne rezervācija.',
        ),
        marks: axes(d, { ...open, check: d.check.unknown }),
        actsAt: 'head',
        top: [
          {
            kind: 'notice',
            alert: true,
            title: x('Nothing was read', 'Ничего не прочитано', 'Nekas netika nolasīts'),
            text: x(
              'The operation is as it was. Try again now, or wait for the next reading at 14:20 EET, in 5 min. If the source stays silent past 14:42 EET, the operation moves to investigation.',
              'Операция осталась как была. Попробуйте ещё раз сейчас или дождитесь следующего чтения в 14:20 EET, через 5 мин. Если источник будет молчать и после 14:42 EET, операция перейдёт в расследование.',
              'Operācija palika, kā bija. Mēģiniet vēlreiz tagad vai gaidiet nākamo nolasījumu plkst. 14:20 EET, pēc 5 min. Ja avots klusēs arī pēc plkst. 14:42 EET, operācija pāries izmeklēšanā.',
            ),
          },
        ],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Asked', 'Запрошено', 'Pieprasīts'), [source, day('14:15')]],
              [L.answer, x('None in 10 seconds', 'Нет за 10 секунд', 'Nav 10 sekunžu laikā')],
              [L.trace, id(trace(w.pair))],
              [L.nextReading, [day('14:20'), inMin(5)]],
              [L.reserve, L.reserved],
              deadline,
            ],
          },
        ],
        acts: { retry: x('Try reading again', 'Попробовать ещё раз', 'Mēģināt vēlreiz') },
      }),
    forbidden: () => ({
      title: x('Your role cannot re-read', 'Ваша роль не может перечитывать', 'Jūsu loma nevar nolasīt vēlreiz'),
      crumb: IDS.operation,
      frame: o.frame(STAFF.auditor),
      lead: x(
        'Reading the source again needs its own right, which your role does not have. Nothing was read.',
        'Чтобы перечитать источник, нужно отдельное право, которого у вашей роли нет. Ничего не прочитано.',
        'Avota atkārtotai nolasīšanai vajag atsevišķas tiesības, kuru jūsu lomai nav. Nekas netika nolasīts.',
      ),
      blocks: [{ kind: 'facts', rows: [[L.right, id(RIGHT.reconcile)], [L.giver, L.admin]] }],
      acts: { back: { text: A.toOperation, kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const redeliver: AppBuild = (state, locale, w) => {
  const { x, d, o, id, st, day, inMin, frame, L, A, lone, lost, lostRows, isolated } = kit(locale);
  const title = x('Delivery of the receipt', 'Доставка квитанции', 'Kvīts piegāde');
  const to = id(X.airEvents);
  const airName = d.recipient.name;
  // The action and its facts hold in every state of this screen: only the delivery to this one recipient differs.
  const marks = (delivery: State) => axes(d, { action: d.action.committed, check: d.check.match, delivery, group: d.group.completed });
  const page = (spec: Omit<AppSpec, 'frame' | 'crumb'>): AppSpec => ({ crumb: OPS_IDS.flightDelivery, frame, ...spec });
  const silent = x('No answer in 10 seconds', 'Нет ответа за 10 секунд', 'Nav atbildes 10 sekunžu laikā');
  const lead = x(
    'Linnet Air has not acknowledged the receipt of the flight booking. The booking is done and its facts match: the delivery changes neither.',
    'Linnet Air не сообщила о получении квитанции за рейс. Бронь выполнена, факты совпадают: доставка не меняет ни того, ни другого.',
    'Linnet Air nav ziņojusi par lidojuma kvīts saņemšanu. Rezervācija ir izpildīta, un fakti sakrīt: piegāde nemaina ne vienu, ne otru.',
  );
  const of: Rows[number] = [L.operation, { text: IDS.operation, href: at(locale, 'D06-OPERATION/overview') }];
  const owner: Rows[number] = [
    x('Who answers for it', 'Кто за него отвечает', 'Kas par to atbild'),
    x(`The delivery contact ${airName} names in its manifest, version ${SERVICES.air.manifest}`, `Контакт по доставке, который ${airName} указала в манифесте версии ${SERVICES.air.manifest}`, `Piegādes kontakts, ko ${airName} norādījusi manifesta ${SERVICES.air.manifest}. versijā`),
  ];
  const since = (when: string) => x(`since ${when}`, `с ${when}`, `kopš ${when}`);
  // The answers of this recipient to this receipt: they are why it was isolated.
  const tries: [string, string][] = [['14:21:05', silent], ['14:21:25', L.noAck], ['14:22:05', L.noAck]];
  const resendOff = x(
    `Unavailable while the recipient is isolated. ${airName} has to answer a test event by the ACK contract first.`,
    `Недоступно, пока получатель изолирован. Сначала ${airName} должна ответить на тестовое событие по контракту ACK.`,
    `Nav pieejams, kamēr saņēmējs ir izolēts. Vispirms ${airName} jāatbild uz testa notikumu pēc ACK līguma.`,
  );
  // fixed: the owner of the recipient made it answer by the ACK contract and returned it to service.
  const body = (fixed: boolean): Block[] => [
    {
      kind: 'facts',
      rows: [
        [L.recipient, [to, fixed ? st(x('In service again', 'Снова в работе', 'Atkal darbā'), 'held') : isolated(since(day('14:22')))]],
        owner,
        of,
        [L.receipt, id(IDS.receipt)],
        [L.event, id(OPS_IDS.flightEvent)],
        [x('Sent to it', 'Отправлено ему', 'Nosūtīts tam'), x('3 times since 14:21 EET, not acknowledged', '3 раза с 14:21 EET, о получении не сообщено', '3 reizes kopš plkst. 14:21 EET, par saņemšanu nav ziņots')],
        [
          L.attempt,
          fixed
            ? x('None by itself: the receipt is resent by hand', 'Сама не пройдёт: квитанция отправляется повторно вручную', 'Pats nenotiks: kvīts tiek sūtīta atkārtoti ar roku')
            : x('None while the recipient is isolated', 'Не будет, пока получатель изолирован', 'Nebūs, kamēr saņēmējs ir izolēts'),
        ],
      ],
    },
    {
      kind: 'table',
      caption: x('Attempts to deliver this receipt', 'Попытки доставить эту квитанцию', 'Šīs kvīts piegādes mēģinājumi'),
      head: [x('Attempt', 'Попытка', 'Mēģinājums'), x('Time', 'Время', 'Laiks'), x('Answer of the recipient', 'Ответ получателя', 'Saņēmēja atbilde')],
      rows: tries.map(([hm, what], n) => ({ cells: [String(n + 1), day(hm), what] })),
    },
    o.demo,
  ];
  const untouched: Rows[number] = [x('The booking', 'Бронь', 'Rezervācija'), x('Not affected by the delivery', 'Доставка на неё не влияет', 'Piegāde to neietekmē')];
  const toUndelivered = { text: x('Back to undelivered', 'К недоставленным', 'Uz nepiegādātajām'), kind: 'quiet' as const };
  const states: Record<string, () => AppSpec> = {
    detail: () =>
      page({
        title,
        lead,
        marks: marks(lone),
        top: [
          {
            kind: 'notice',
            alert: true,
            title: x('The recipient is isolated', 'Получатель изолирован', 'Saņēmējs ir izolēts'),
            text: x(
              `Three attempts brought no acknowledgment. Nothing is sent until ${airName} answers a test event by the ACK contract. The resend opens here after that.`,
              `Три попытки не дали ответа о получении. Ничего не отправляется, пока ${airName} не ответит на тестовое событие по контракту ACK. После этого здесь откроется повторная отправка.`,
              `Trīs mēģinājumi nedeva atbildi par saņemšanu. Nekas netiek sūtīts, līdz ${airName} atbild uz testa notikumu pēc ACK līguma. Pēc tam šeit atvērsies atkārtotā sūtīšana.`,
            ),
          },
        ],
        blocks: body(false),
        acts: {
          // The resend stays in its place and says why it cannot be taken now.
          redeliver: { text: A.resend, kind: 'ink', off: resendOff },
          back: toUndelivered,
        },
        events: { returned: x('The recipient is back in service', 'Получатель снова в работе', 'Saņēmējs atkal ir darbā') },
      }),
    ready: () =>
      page({
        title: x('The recipient is back in service', 'Получатель снова в работе', 'Saņēmējs atkal ir darbā'),
        lead: x(
          `${airName} answered a test event by the ACK contract at 14:24 EET. A receipt whose attempts ran out is sent again by a person: send it from here.`,
          `В 14:24 EET ${airName} ответила на тестовое событие по контракту ACK. Квитанцию, попытки которой исчерпаны, снова отправляет человек: отправьте её отсюда.`,
          `Plkst. 14:24 EET ${airName} atbildēja uz testa notikumu pēc ACK līguma. Kvīti, kuras mēģinājumi ir izsmelti, vēlreiz nosūta cilvēks: sūtiet to no šejienes.`,
        ),
        marks: marks(lone),
        blocks: body(true),
        acts: {
          // Opens a confirmation: only the delivery is repeated, never the order.
          redeliver: { text: A.resend, kind: 'ink' },
          back: toUndelivered,
        },
      }),
    confirm: () =>
      page({
        title,
        lead,
        marks: marks(lone),
        blocks: body(true),
        dialog: {
          title: x('Resend this receipt?', 'Отправить эту квитанцию повторно?', 'Sūtīt šo kvīti atkārtoti?'),
          text: x(
            'Only the delivery is repeated. A recipient that already stored this event answers with the same acknowledgment.',
            'Повторяется только доставка. Получатель, который уже сохранил это событие, ответит тем же сообщением о получении.',
            'Tiek atkārtota tikai piegāde. Saņēmējs, kas šo notikumu jau ir saglabājis, atbildēs ar to pašu ziņu par saņemšanu.',
          ),
          ends: [
            [L.receipt, x('The original, unchanged', 'Исходная, без изменений', 'Sākotnējā, bez izmaiņām')],
            [x('Event ID', 'ID события', 'Notikuma ID'), x(`${OPS_IDS.flightEvent}, the same as before`, `${OPS_IDS.flightEvent}, тот же`, `${OPS_IDS.flightEvent}, tas pats`)],
            [x('The order at Linnet Air', 'Заказ в Linnet Air', 'Pasūtījums Linnet Air'), x('Not run again', 'Заново не выполняется', 'Netiek izpildīts vēlreiz')],
            [L.right, RIGHT.redeliver],
          ],
        },
        acts: {
          confirm: {
            text: A.resend,
            kind: 'ink',
            says: x(
              'The same receipt goes to the same recipient once more. No order is sent to Linnet Air.',
              'Та же квитанция уходит тому же получателю ещё раз. В Linnet Air заказ не отправляется.',
              'Tā pati kvīts vēlreiz aiziet tam pašam saņēmējam. Uz Linnet Air pasūtījums netiek sūtīts.',
            ),
          },
          cancel: {
            text: x('Do not resend', 'Не отправлять', 'Nesūtīt'),
            focus: true,
            says: x('Nothing is sent. The receipt waits among the undelivered ones.', 'Ничего не отправляется. Квитанция ждёт среди недоставленных.', 'Nekas netiek sūtīts. Kvīts gaida starp nepiegādātajām.'),
          },
        },
      }),
    sending: () =>
      page({
        title: x('Sending the receipt', 'Отправляем квитанцию', 'Kvīts tiek sūtīta'),
        blocks: [
          {
            kind: 'busy',
            rows: 3,
            text: x(
              `The original receipt ${IDS.receipt} is on its way to the recipient with the event ID ${OPS_IDS.flightEvent}. No order is sent.`,
              `Исходная квитанция ${IDS.receipt} отправляется получателю с ID события ${OPS_IDS.flightEvent}. Заказ не отправляется.`,
              `Sākotnējā kvīts ${IDS.receipt} tiek sūtīta saņēmējam ar notikuma ID ${OPS_IDS.flightEvent}. Pasūtījums netiek sūtīts.`,
            ),
          },
        ],
        events: {
          ack: x('Acknowledged, the digest matches', 'Получена, дайджест совпал', 'Saņemta, jaucējvērtība sakrīt'),
          'other-digest': x('Answered with another digest', 'Ответ с другим дайджестом', 'Atbilde ar citu jaucējvērtību'),
          'plain-200': x('Answered 200, no ACK contract', 'Ответ 200 без контракта ACK', 'Atbilde 200 bez ACK līguma'),
          down: x('The recipient is unreachable', 'Получатель оказался недоступен', 'Saņēmēju neizdevās sasniegt'),
          wait: x('Answered 503, asked to wait', 'Ответ 503, просит подождать', 'Atbilde 503, lūdz pagaidīt'),
          lost: x('No answer came', 'Ответа не было', 'Atbildes nebija'),
        },
      }),
    'not-sent': () =>
      page({
        title,
        marks: marks({ ...lone, text: x(`${lone.text}, as last known at 14:24 EET`, `${lone.text} — по данным на 14:24 EET`, `${lone.text}, pēc stāvokļa 14:24 EET`) }),
        top: [lost()],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.receipt, id(IDS.receipt)],
              [L.recipient, to],
              ...lostRows(w.pair),
              untouched,
            ],
          },
        ],
        acts: { 'send-again': { text: A.resend, kind: 'ink' }, back: { text: A.toDelivery, kind: 'quiet' } },
      }),
    acknowledged: () =>
      page({
        title: x('Linnet Air acknowledged the receipt', 'Linnet Air получила квитанцию', 'Linnet Air saņēma kvīti'),
        lead: x(
          'The recipient stored the receipt and returned its event ID with a matching digest. Nothing about the booking changed.',
          'Получатель сохранил квитанцию и вернул её ID события с совпавшим дайджестом. В брони ничего не изменилось.',
          'Saņēmējs saglabāja kvīti un atgrieza tās notikuma ID ar atbilstošu jaucējvērtību. Rezervācijā nekas nemainījās.',
        ),
        marks: marks(d.delivery.acknowledged),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.recipient, to],
              of,
              [L.event, id(OPS_IDS.flightEvent)],
              [x('Digest returned', 'Вернувшийся дайджест', 'Atgrieztā jaucējvērtība'), [id(X.digest), x('equal to the one sent', 'равен отправленному', 'vienāda ar nosūtīto')]],
              [x('Acknowledged at', 'Получена', 'Saņemta'), day('14:25')],
              [x('Recipients that acknowledged', 'Получатели, сообщившие о получении', 'Saņēmēji, kas ziņoja par saņemšanu'), x('2 of 2', '2 из 2', '2 no 2')],
              [x('The order at Linnet Air', 'Заказ в Linnet Air', 'Pasūtījums Linnet Air'), x('Not run again', 'Заново не выполнялся', 'Netika izpildīts vēlreiz')],
            ],
          },
        ],
        acts: { back: toUndelivered },
      }),
    'retry-wait': () =>
      page({
        title: x('Waiting for the next attempt', 'Ждём следующей попытки', 'Gaida nākamo mēģinājumu'),
        lead: x(
          'The recipient answered 503 at 14:25 EET and asked to wait 15 minutes. The next attempt is at 14:40 EET, and nothing needs doing until then.',
          'Получатель ответил 503 в 14:25 EET и попросил подождать 15 минут. Следующая попытка будет в 14:40 EET, до тех пор делать ничего не нужно.',
          'Saņēmējs plkst. 14:25 EET atbildēja ar 503 un lūdza pagaidīt 15 minūtes. Nākamais mēģinājums būs plkst. 14:40 EET, un līdz tam nekas nav jādara.',
        ),
        marks: marks(d.delivery.retry_wait),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.recipient, to],
              of,
              [x('Last answer', 'Последний ответ', 'Pēdējā atbilde'), ['503, Retry-After: 900', day('14:25')]],
              [L.attempt, [day('14:40'), inMin(15)]],
              [L.receipt, [id(IDS.receipt), x('the same, in a fresh transport envelope', 'та же, в новом транспортном конверте', 'tā pati, jaunā transporta aploksnē')]],
            ],
          },
        ],
        acts: { back: { text: A.toDelivery, kind: 'quiet' } },
      }),
    conflict: () =>
      page({
        title: x('A different digest came back', 'Вернулся другой дайджест', 'Atgriezās cita jaucējvērtība'),
        lead: x(
          'The recipient returned the event ID with the digest of other content. That is not an acknowledgment, and the recipient is isolated again.',
          'Получатель вернул ID события, но с дайджестом другого содержимого. Это не сообщение о получении, и получатель снова изолирован.',
          'Saņēmējs atgrieza notikuma ID, taču ar cita satura jaucējvērtību. Tā nav ziņa par saņemšanu, un saņēmējs atkal ir izolēts.',
        ),
        marks: marks(lone),
        actsAt: 'head',
        top: [
          {
            kind: 'notice',
            alert: true,
            title: x('Ask Linnet Air', 'Спросите Linnet Air', 'Jautājiet Linnet Air'),
            text: x(
              `The same receipt would get the same answer. ${airName} has to find out what it stored under this event ID.`,
              `Та же квитанция получила бы тот же ответ. ${airName} должна выяснить, что она сохранила под этим ID события.`,
              `Tā pati kvīts saņemtu to pašu atbildi. ${airName} jānoskaidro, ko tā ir saglabājusi ar šo notikuma ID.`,
            ),
          },
        ],
        blocks: [
          {
            kind: 'compare',
            caption: x('Digest sent and digest returned', 'Дайджест отправленный и вернувшийся', 'Nosūtītā un atgrieztā jaucējvērtība'),
            cols: [x('Sent', 'Отправлено', 'Nosūtīts'), x('Returned', 'Вернулось', 'Atgriezts')],
            same: x('Sent and returned', 'Отправлено и вернулось', 'Nosūtīts un atgriezts'),
            rows: [
              { term: L.event, both: id(OPS_IDS.flightEvent) },
              { term: x('Digest', 'Дайджест', 'Jaucējvērtība'), a: id(X.digest), b: id(X.otherDigest), changed: true },
            ],
          },
          { kind: 'facts', rows: [[L.recipient, [to, isolated(since(day('14:25')))]], owner, of, untouched] },
        ],
        acts: { back: { text: A.toDelivery, kind: 'quiet' } },
      }),
    'not-ack': () =>
      page({
        title: x('200 is not an acknowledgment', 'Ответ 200 — не сообщение о получении', 'Atbilde 200 nav ziņa par saņemšanu'),
        lead: x(
          'The recipient answered 200 and returned neither the event ID nor a digest. The receipt counts as sent and not acknowledged.',
          'Получатель ответил 200, но не вернул ни ID события, ни дайджест. Квитанция считается отправленной, о получении не сообщено.',
          'Saņēmējs atbildēja ar 200, bet neatgrieza ne notikuma ID, ne jaucējvērtību. Kvīts tiek uzskatīta par nosūtītu, par saņemšanu nav ziņots.',
        ),
        marks: marks(lone),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.recipient, to],
              owner,
              of,
              [L.answer, [x('200, empty body', '200, пустое тело', '200, tukšs saturs'), day('14:25')]],
              [x('Expected', 'Ожидалось', 'Gaidīts'), x('The event ID, the digest of the stored content and the version', 'ID события, дайджест сохранённого содержимого и версия', 'Notikuma ID, saglabātā satura jaucējvērtība un versija')],
              [x('What to change', 'Что изменить', 'Kas jāmaina'), x('The recipient must follow the ACK contract; then resend', 'Получатель должен соблюдать контракт ACK; после этого отправьте повторно', 'Saņēmējam jāievēro ACK līgums; pēc tam sūtiet atkārtoti')],
              untouched,
            ],
          },
        ],
        acts: { back: { text: A.toDelivery, kind: 'quiet' } },
      }),
    'endpoint-down': () =>
      page({
        title: x('Recipient unreachable', 'Получатель недоступен', 'Saņēmējs nav sasniedzams'),
        lead: x(
          'No connection to the recipient in 10 seconds. The receipt was not delivered; the booking and its facts are as they were.',
          'Соединиться с получателем за 10 секунд не удалось. Квитанция не доставлена; бронь и её факты остались прежними.',
          'Ar saņēmēju 10 sekunžu laikā neizdevās savienoties. Kvīts nav piegādāta; rezervācija un tās fakti palika, kā bija.',
        ),
        marks: marks(d.delivery.retry_wait),
        top: [
          {
            kind: 'notice',
            alert: true,
            title: x('Nothing was delivered', 'Ничего не доставлено', 'Nekas netika piegādāts'),
            text: x('The next attempt is at 14:26 EET, in 1 min, and needs nothing from you.', 'Следующая попытка — в 14:26 EET, через 1 мин, от вас ничего не требуется.', 'Nākamais mēģinājums būs plkst. 14:26 EET, pēc 1 min, un no jums nekas nav vajadzīgs.'),
          },
        ],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.recipient, to],
              of,
              [x('Error', 'Ошибка', 'Kļūda'), [x('Connection timed out', 'Время соединения истекло', 'Savienojuma noildze'), day('14:25')]],
              [L.attempt, [day('14:26'), inMin(1)]],
              [L.trace, id(trace(w.pair))],
            ],
          },
        ],
        acts: { back: { text: A.toDelivery, kind: 'quiet' } },
      }),
    forbidden: () => ({
      title: x('Resending needs its own right', 'Для повторной отправки нужно своё право', 'Atkārtotai sūtīšanai vajag savas tiesības'),
      crumb: OPS_IDS.flightDelivery,
      frame: o.frame(STAFF.auditor),
      lead: x(
        'Your role reads deliveries and cannot resend a receipt. Nothing was sent.',
        'Ваша роль читает доставки, но не может отправлять квитанцию повторно. Ничего не отправлено.',
        'Jūsu loma lasa piegādes, bet nevar sūtīt kvīti atkārtoti. Nekas netika nosūtīts.',
      ),
      blocks: [{ kind: 'facts', rows: [[L.right, id(RIGHT.redeliver)], [L.giver, L.admin]] }],
      acts: { back: { text: A.toOperation, kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const investigate: AppBuild = (state, locale, w) => {
  const { x, d, o, id, st, day, hidden, frame, L, A, lost, lostRows, undo, undone, resays } = kit(locale);
  const stores = SERVICES.stores.name;
  const title = x('Investigation', 'Расследование', 'Izmeklēšana');
  const open = { action: d.action.investigating, check: d.check.unknown, delivery: d.delivery.pending };
  const page = (spec: Omit<AppSpec, 'frame' | 'crumb'>): AppSpec => ({ crumb: OPS_IDS.storesLate, frame, ...spec });
  const byHand: Rows[number] = [x('Closing by hand', 'Закрытие вручную', 'Slēgšana ar roku'), x('Not possible: an outcome needs a fact read from the source', 'Невозможно: исходу нужен факт, прочитанный из источника', 'Nav iespējama: iznākumam vajag no avota nolasītu faktu')];
  // What is known, what is missing, who was asked: three parts that are never one status.
  const known = (asked: boolean): Block => ({
    kind: 'parts',
    items: [
      {
        title: x('Known', 'Известно', 'Zināms'),
        status: st(x('3 facts', '3 факта', '3 fakti'), 'held'),
        rows: [
          [x('Approved', 'Одобрено', 'Apstiprināts'), [x(`1 ${X.lateItem}`, `1 «${X.lateItem}»`, `1 «${X.lateItem}»`), day('12:39')]],
          [x('For whom', 'Для кого', 'Kam'), hidden],
          [L.sent, [day('12:40'), id(X.lateRequest)]],
          [L.answer, x(`None: sent inside the window of possible loss ${o.lossWindow}`, `Нет: отправлено внутри окна возможной потери ${o.lossWindow}`, `Nav: nosūtīts iespējamā zuduma logā ${o.lossWindow}`)],
        ],
      },
      {
        title: x('Missing', 'Не хватает', 'Trūkst'),
        status: st(x('1 fact', '1 факт', '1 fakts'), 'alert'),
        rows: [
          [
            L.needed,
            x(
              `The issue record of ${stores} for this request, or a complete stock reading made after 12:43 EET`,
              `Запись о выдаче в ${stores} по этому запросу или полное чтение остатка, сделанное после 12:43 EET`,
              `${stores} izsniegšanas ieraksts šim pieprasījumam vai pilnīgs atlikuma nolasījums, kas veikts pēc plkst. 12:43 EET`,
            ),
          ],
        ],
      },
      {
        title: x('Asked', 'Кого спросили', 'Kam jautāts'),
        status: asked ? st(x('Waiting for an answer', 'Ждём ответа', 'Gaida atbildi'), 'open') : st(x('Only the source', 'Только источник', 'Tikai avots'), 'open'),
        rows: [
          [x('The source', 'Источник', 'Avots'), x(`Read 3 times, the last ${day('13:10')}: no answer`, `Прочитан 3 раза, последний — ${day('13:10')}: ответа нет`, `Nolasīts 3 reizes, pēdējo reizi ${day('13:10')}: atbildes nav`)],
          [x('Comparison', 'Сверка', 'Salīdzināšana'), [day('13:25'), x('the records were not complete, so it proves nothing', 'записи были неполными, поэтому она ничего не доказывает', 'ieraksti nebija pilnīgi, tāpēc tā neko nepierāda')]],
          [
            x('Service owner', 'Владелец сервиса', 'Pakalpojuma īpašnieks'),
            asked ? [STAFF.admin, x('asked in text', 'запрос отправлен текстом', 'jautāts tekstā'), day('14:24')] : [STAFF.admin, x('not asked yet', 'ещё не спрашивали', 'vēl nav jautāts')],
          ],
        ],
      },
    ],
  });
  const states: Record<string, () => AppSpec> = {
    open: () =>
      page({
        title,
        lead: x(
          `Whether ${stores} issued the ${X.lateItem} is not known. One fact is missing, and the service owner has not been asked yet.`,
          `Выдал ли сервис ${stores} «${X.lateItem}», неизвестно. Не хватает одного факта, и владельца сервиса ещё не спрашивали.`,
          `Vai ${stores} izsniedza «${X.lateItem}», nav zināms. Trūkst viena fakta, un pakalpojuma īpašniekam vēl nav jautāts.`,
        ),
        marks: axes(d, open),
        blocks: [known(false), { kind: 'facts', rows: [byHand] }],
        acts: { 'request-facts': x('Ask the service owner', 'Спросить владельца', 'Jautāt īpašniekam') },
        events: { lost: x('No answer came', 'Ответа не было', 'Atbildes nebija') },
      }),
    'request-not-sent': () =>
      page({
        title,
        marks: axes(d, open),
        top: [lost()],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('The question', 'Вопрос', 'Jautājums'), x(`The issue record of ${stores} for the request ${X.lateRequest}`, `Запись о выдаче в ${stores} по запросу ${X.lateRequest}`, `${stores} izsniegšanas ieraksts pieprasījumam ${X.lateRequest}`)],
              [x('Service owner', 'Владелец сервиса', 'Pakalpojuma īpašniece'), STAFF.admin],
              ...lostRows(w.pair),
              byHand,
            ],
          },
        ],
        acts: { 'request-facts': { text: x('Ask again', 'Спросить ещё раз', 'Jautāt vēlreiz'), says: resays }, withdraw: { text: undo.text, kind: 'quiet', says: undo.says } },
      }),
    'request-withdrawn': () =>
      page({
        ...undone(
          '14:26',
          x('The operation stays under investigation.', 'Операция остаётся в расследовании.', 'Operācija paliek izmeklēšanā.'),
          x(`${STAFF.admin} has the question and is told that it is withdrawn`, `Вопрос есть у ${STAFF.admin}; ей сообщают, что он отозван`, `Jautājums ir pie ${STAFF.admin}; viņai paziņo, ka tas ir atsaukts`),
        ),
        marks: axes(d, open),
        acts: { back: { text: A.toInvestigation, kind: 'quiet' } },
      }),
    'facts-requested': () =>
      page({
        title: x('Facts requested', 'Факты запрошены', 'Fakti ir pieprasīti'),
        lead: x(
          `${STAFF.admin}, who answers for ${stores}, was asked at 14:24 EET for the issue record. The operation stays under investigation until a verifiable fact arrives.`,
          `${STAFF.admin}, отвечающая за ${stores}, в 14:24 EET получила запрос на запись о выдаче. Операция остаётся в расследовании, пока не придёт проверяемый факт.`,
          `${STAFF.admin}, kura atbild par ${stores}, plkst. 14:24 EET saņēma lūgumu iesniegt izsniegšanas ierakstu. Operācija paliek izmeklēšanā, līdz pienāk pārbaudāms fakts.`,
        ),
        marks: axes(d, open),
        blocks: [
          known(true),
          {
            kind: 'facts',
            rows: [
              [x('Counts as evidence', 'Считается доказательством', 'Der kā pierādījums'), x(`A record read from ${stores}, or its signed export`, `Запись, прочитанная из ${stores}, или её подписанная выгрузка`, `No ${stores} nolasīts ieraksts vai tā parakstīts eksports`)],
              [x('Does not count', 'Не считается', 'Neder'), x('A statement that the unit was handed over', 'Утверждение, что единицу выдали', 'Apgalvojums, ka vienība ir izsniegta')],
            ],
          },
        ],
        acts: { back: { text: A.toInvestigation, kind: 'quiet' } },
      }),
    committed: () =>
      page({
        title: x('Facts received: done', 'Факты получены: выполнено', 'Fakti saņemti: izpildīts'),
        lead: x(
          `A complete reading of ${stores} at 14:35 EET shows one issue for this request, made at 12:40 EET. Stock went down by one, once.`,
          `Полное чтение ${stores} в 14:35 EET показало одну выдачу по этому запросу, в 12:40 EET. Остаток уменьшился на единицу, один раз.`,
          `Pilnīgs ${stores} nolasījums plkst. 14:35 EET rāda vienu izsniegšanu šim pieprasījumam plkst. 12:40 EET. Atlikums samazinājās par vienu, vienu reizi.`,
        ),
        marks: axes(d, { action: d.action.committed, check: d.check.match, delivery: d.delivery.pending }),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.evidence, [id(X.lateIssue), x(`read from ${stores}`, `прочитано из ${stores}`, `nolasīts no ${stores}`), day('14:35')]],
              [x('Given by', 'Предоставил', 'Iesniedza'), [STAFF.admin, x('service owner', 'владелец сервиса', 'pakalpojuma īpašniece')]],
              [x('Issued twice', 'Выдано дважды', 'Izsniegts divreiz'), x('No: one record for one request', 'Нет: одна запись на один запрос', 'Nē: viens ieraksts vienam pieprasījumam')],
              [L.receipt, x('Issued now; its delivery follows', 'Выпущена сейчас; доставка идёт следом', 'Izsniegta tagad; piegāde seko')],
            ],
          },
        ],
        acts: { back: { text: A.toQueue, kind: 'quiet' } },
      }),
    failed: () =>
      page({
        title: x('Facts received: no effect', 'Факты получены: эффекта нет', 'Fakti saņemti: ietekmes nav'),
        lead: x(
          `A complete reading of ${stores} at 14:35 EET, made after the request, shows no issue for it, and every change of the stock belongs to another request. That proves there was no effect.`,
          `Полное чтение ${stores} в 14:35 EET, уже после запроса, не показало выдачи по нему, а каждое изменение остатка относится к другим запросам. Это доказывает, что эффекта не было.`,
          `Pilnīgs ${stores} nolasījums plkst. 14:35 EET, veikts pēc pieprasījuma, nerāda tam izsniegšanu, un katra atlikuma izmaiņa pieder citam pieprasījumam. Tas pierāda, ka ietekmes nebija.`,
        ),
        marks: axes(d, { action: d.action.failed, check: d.check.none, delivery: d.delivery.pending }),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.evidence, [x('Issue records and stock, complete', 'Записи о выдаче и остаток, полностью', 'Izsniegšanas ieraksti un atlikums, pilnībā'), stores, day('14:35')]],
              [L.reserve, x('The unit is released', 'Единица освобождена', 'Vienība ir atbrīvota')],
              [L.newAttempt, L.ownDecision],
            ],
          },
        ],
        acts: { back: { text: A.toQueue, kind: 'quiet' } },
      }),
    'no-manual-success': () =>
      page({
        title: x('No manual success', 'Успех вручную не ставится', 'Veiksmi ar roku neatzīmē'),
        lead: x(
          'An operation becomes done only on evidence read from the source. Nobody can set that state by hand, whatever their role.',
          'Операция становится выполненной только по доказательству, прочитанному из источника. Поставить это состояние вручную не может никто, какой бы ни была роль.',
          'Operācija kļūst izpildīta tikai pēc pierādījuma, kas nolasīts no avota. Ar roku šo stāvokli nevar iestatīt neviens, lai kāda būtu loma.',
        ),
        marks: axes(d, open),
        actsAt: 'head',
        top: [
          {
            kind: 'notice',
            title: x('What you can do: ask for the record', 'Что можно сделать: запросить запись', 'Ko varat darīt: lūgt ierakstu'),
            text: x(
              `The issue record of ${stores} is the one fact that closes this investigation. The service owner is asked for it from the page of the investigation.`,
              `Запись о выдаче в ${stores} — единственный факт, который закрывает это расследование. Запросить её у владельца сервиса можно на странице расследования.`,
              `${stores} izsniegšanas ieraksts ir vienīgais fakts, kas noslēdz šo izmeklēšanu. Pakalpojuma īpašniekam to lūdz izmeklēšanas lapā.`,
            ),
          },
        ],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Closes an investigation', 'Закрывает расследование', 'Noslēdz izmeklēšanu'), x('A verifiable fact: the effect exists, or it is proven absent', 'Проверяемый факт: эффект есть или доказано, что его нет', 'Pārbaudāms fakts: ietekme ir, vai ir pierādīts, ka tās nav')],
              [x('Does not close it', 'Не закрывает', 'Nenoslēdz'), x('A statement, a screenshot, an HTTP 200, a time-out', 'Утверждение, снимок экрана, HTTP 200, тайм-аут', 'Apgalvojums, ekrānuzņēmums, HTTP 200, noildze')],
              [x('Until then', 'До тех пор', 'Līdz tam'), x('The operation stays under investigation and the unit stays reserved', 'Операция остаётся в расследовании, единица — в резерве', 'Operācija paliek izmeklēšanā, un vienība paliek rezervēta')],
            ],
          },
        ],
        acts: { back: { text: A.toInvestigation, kind: 'quiet' } },
      }),
  };
  return states[state]?.();
};

const compensate: AppBuild = (state, locale, w) => {
  const { x, d, id, st, day, frame, pay, over, L, A, lost, lostRows, undo, undone, resays } = kit(locale);
  const title = L.compensation;
  const air = SERVICES.air;
  const hotel = SERVICES.hotel;
  const disputed = { action: d.action.committed, check: d.check.mismatch, delivery: d.delivery.acknowledged };
  const refund = x('Refund of the difference', 'Возврат разницы', 'Starpības atmaksa');
  const stays: Rows[number] = [L.original, x('Stays in history: nothing is erased', 'Остаётся в истории: ничего не стирается', 'Paliek vēsturē: nekas netiek dzēsts')];
  const checked = x(`checked ${day('15:20')}`, `проверено ${day('15:20')}`, `pārbaudīts ${day('15:20')}`);
  // The refund is an operation of its own, so it has its own four facts: they are never read off the booking.
  const refundOpen: [string, Cell][] = [
    [d.axes.action, mark(d.action.indeterminate)],
    [d.axes.check, mark(d.check.unknown)],
    [d.axes.delivery, mark(d.delivery.pending)],
    [d.axes.group, mark(d.group.needs_attention)],
  ];
  const refundSent = axes(d, { action: d.action.pending_verification, check: d.check.pending, delivery: d.delivery.pending, group: d.group.compensating });
  const states: Record<string, () => AppSpec> = {
    eligible: () => ({
      title,
      crumb: IDS.operation,
      frame,
      lead: x(
        `The manifest of ${air.action}, version ${air.manifest}, describes two compensations. One fits this mismatch: a refund of the difference, ${over}.`,
        `Манифест действия ${air.action} версии ${air.manifest} описывает две компенсации. К этому расхождению подходит одна: возврат разницы, ${over}.`,
        `Darbības ${air.action} manifesta ${air.manifest}. versija apraksta divas kompensācijas. Šai atšķirībai der viena: starpības atmaksa, ${over}.`,
      ),
      marks: axes(d, { ...disputed, group: d.group.needs_attention }),
      blocks: [
        {
          kind: 'table',
          caption: x(
            `Compensations the manifest allows for this operation, ${d.items.flight}`,
            `Компенсации, которые манифест допускает для этой операции: ${d.items.flight}`,
            `Kompensācijas, ko manifests pieļauj šai operācijai: ${d.items.flight}`,
          ),
          head: [L.compensation, x('Limit', 'Предел', 'Robeža'), x('For this case', 'Для этого случая', 'Šim gadījumam')],
          rows: [
            { cells: [refund, x(`Up to ${over}`, `Не больше ${over}`, `Ne vairāk par ${over}`), st(x('Fits', 'Подходит', 'Der'), 'held')] },
            {
              cells: [
                x('Cancellation of the booking', 'Отмена брони', 'Rezervācijas atcelšana'),
                d.c.termValues.cancellation,
                st(x('Does not fit: only the amount differs', 'Не подходит: отличается только сумма', 'Neder: atšķiras tikai summa'), 'over'),
              ],
            },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('How it runs', 'Как она проходит', 'Kā tā notiek'), x('As a new linked operation with its own decision and its own receipt', 'Отдельной связанной операцией со своим решением и своей квитанцией', 'Kā jauna saistīta operācija ar savu lēmumu un savu kvīti')],
            stays,
            [L.right, id(RIGHT.compensate)],
          ],
        },
      ],
      acts: { request: A.refund },
      events: { lost: x('No answer came', 'Ответа не было', 'Atbildes nebija') },
    }),
    'request-not-sent': () => ({
      title,
      crumb: IDS.operation,
      frame,
      marks: axes(d, { ...disputed, group: d.group.needs_attention }),
      top: [lost()],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Asks for', 'Что запрашивается', 'Kas tiek pieprasīts'), [refund, x(`up to ${over}`, `не больше ${over}`, `ne vairāk par ${over}`)]],
            ...lostRows(w.pair),
            stays,
          ],
        },
      ],
      acts: { request: { text: A.refund, says: resays }, withdraw: { text: undo.text, kind: 'quiet', says: undo.says } },
    }),
    'request-withdrawn': () => ({
      ...undone(
        '14:47',
        x(`The difference of ${over} stays open.`, `Разница ${over} остаётся открытой.`, `Starpība ${over} paliek atvērta.`),
        x('The owner of the operation has it and is told that it is withdrawn. Linnet Air is asked for a refund only after the owner decides, and the owner had not decided', 'Запрос есть у владельца операции; ему сообщают, что он отозван. Linnet Air просят о возврате только после решения владельца, а он ещё не решил', 'Pieprasījums ir operācijas īpašniekam; viņam paziņo, ka tas ir atsaukts. Linnet Air atmaksu lūdz tikai pēc īpašnieka lēmuma, un viņš vēl nebija izlēmis'),
      ),
      crumb: IDS.operation,
      frame,
      marks: axes(d, { ...disputed, group: d.group.needs_attention }),
      acts: { back: { text: x('Back to compensations', 'К компенсациям', 'Atpakaļ pie kompensācijām'), kind: 'quiet' } },
    }),
    'not-allowed': () => ({
      title: x('No compensation is described', 'Компенсация не описана', 'Kompensācija nav aprakstīta'),
      crumb: X.disputed[1],
      frame,
      lead: x(
        `The manifest of ${hotel.action}, version ${hotel.manifest}, describes no compensation, so none can be started from here. Nothing is changed by hand.`,
        `Манифест действия ${hotel.action} версии ${hotel.manifest} не описывает ни одной компенсации, поэтому отсюда её начать нельзя. Вручную ничего не меняется.`,
        `Darbības ${hotel.action} manifesta ${hotel.manifest}. versija neapraksta nevienu kompensāciju, tāpēc no šejienes to sākt nevar. Ar roku nekas netiek mainīts.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [L.operation, [id(X.disputed[1]), hotel.name, mark(d.action.committed), mark(d.check.mismatch)]],
            [x('What remains', 'Что остаётся', 'Kas atliek'), [x('The dispute about its cancellation terms', 'Спор об условиях отмены', 'Strīds par atcelšanas noteikumiem'), id(X.disputes[1])]],
            [x('To allow one later', 'Чтобы разрешить её позже', 'Lai to atļautu vēlāk'), x('The service owner publishes a manifest version that describes a compensation', 'Владелец сервиса публикует версию манифеста с описанием компенсации', 'Pakalpojuma īpašnieks publicē manifesta versiju, kurā kompensācija ir aprakstīta')],
          ],
        },
      ],
      acts: { back: { text: x('Back to the dispute', 'К спору', 'Atpakaļ pie strīda'), kind: 'quiet' } },
    }),
    'awaiting-authority': () => ({
      title: x('Waiting for its own decision', 'Ждёт собственного решения', 'Gaida savu lēmumu'),
      crumb: IDS.refund,
      frame,
      lead: x(
        'The refund is a new operation linked to the booking. It runs only after the owner of the operation decides on it: the consent to the booking does not cover it.',
        'Возврат — новая операция, связанная с бронью. Она выполнится только после решения владельца операции: согласие на бронь на неё не распространяется.',
        'Atmaksa ir jauna operācija, kas saistīta ar rezervāciju. Tā tiks izpildīta tikai pēc operācijas īpašnieka lēmuma: piekrišana rezervācijai uz to neattiecas.',
      ),
      marks: [
        [d.axes.action, st(L.waits, 'open')],
        [d.axes.check, mark(d.check.pending)],
        [d.axes.delivery, mark(d.delivery.pending)],
        [d.axes.group, mark(d.group.needs_attention)],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [L.fresh, id(IDS.refund)],
            [L.linked, id(IDS.operation)],
            [x('Asks for', 'Что запрошено', 'Kas pieprasīts'), x(`Refund of ${over} by Linnet Air`, `Возврат ${over} от Linnet Air`, `${over} atmaksa no Linnet Air`)],
            [x('Requested by', 'Запросил', 'Pieprasīja'), [STAFF.operator, x('you', 'вы', 'jūs'), day('14:45')]],
            [x('Sent to Linnet Air', 'Отправлено в Linnet Air', 'Nosūtīts uz Linnet Air'), L.nothing],
          ],
        },
      ],
      acts: { back: { text: A.toOperation, kind: 'quiet' } },
    }),
    running: () => ({
      title: x('Compensation running', 'Компенсация выполняется', 'Kompensācija tiek izpildīta'),
      crumb: IDS.refund,
      frame,
      marks: refundSent,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [L.sent, [day('14:52'), x(`refund of ${over}, asked of Linnet Air`, `возврат ${over}, запрошен у Linnet Air`, `atmaksa ${over}, pieprasīta Linnet Air`)]],
            [L.linked, id(IDS.operation)],
            [L.again, L.nothing],
          ],
        },
        {
          kind: 'busy',
          rows: 1,
          text: x('Waiting for the refund in the payment record of Linnet Air.', 'Ждём возврата в платёжной записи Linnet Air.', 'Gaidām atmaksu Linnet Air maksājumu ierakstā.'),
        },
      ],
      acts: { back: { text: A.toOperation, kind: 'quiet' } },
      events: {
        done: x('The record shows the refund', 'В записи есть возврат', 'Ierakstā atmaksa ir'),
        failed: x('The record shows no refund', 'Возврата в записи нет', 'Ierakstā atmaksas nav'),
      },
    }),
    completed: () => ({
      title: x('Compensation confirmed', 'Компенсация подтверждена', 'Kompensācija ir apstiprināta'),
      crumb: IDS.refund,
      frame,
      lead: x(
        `The payment record of Linnet Air shows a refund of ${over}. The booking and its mismatch stay in history as they happened.`,
        `Платёжная запись Linnet Air показывает возврат ${over}. Бронь и её расхождение остаются в истории такими, какими были.`,
        `Linnet Air maksājumu ieraksts rāda atmaksu ${over}. Rezervācija un tās atšķirība paliek vēsturē tādas, kādas bija.`,
      ),
      // The four facts of the refund itself: its check is about the refund, never about the charge it answers.
      marks: axes(d, { action: d.action.committed, check: d.check.match, delivery: d.delivery.pending, group: d.group.compensated }),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Refund', 'Возврат', 'Atmaksa'), [over, pay, day('15:20')]],
            [L.compensation, id(IDS.refund)],
            [L.linked, [id(IDS.operation), mark(d.check.mismatch)]],
            stays,
          ],
        },
      ],
      acts: { back: { text: A.toOperation, kind: 'quiet' } },
    }),
    failed: () => ({
      title: x('Compensation not confirmed', 'Компенсация не подтверждена', 'Kompensācija nav apstiprināta'),
      crumb: IDS.refund,
      frame,
      lead: x(
        'The refund was sent at 14:52 EET, and at 15:20 EET the payment record of Linnet Air does not show it. Whether it will arrive is not known. The group still needs attention and the incident stays open.',
        'Возврат отправлен в 14:52 EET, но в 15:20 EET в платёжной записи Linnet Air его нет. Придёт ли он, неизвестно. Группа по-прежнему требует внимания, инцидент остаётся открытым.',
        'Atmaksa nosūtīta plkst. 14:52 EET, taču plkst. 15:20 EET Linnet Air maksājumu ierakstā tās nav. Vai tā pienāks, nav zināms. Grupai joprojām jāpievērš uzmanība, un incidents paliek atvērts.',
      ),
      marks: refundOpen,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Refund in the payment record', 'Возврат в платёжной записи', 'Atmaksa maksājumu ierakstā'), [x('Not found', 'Не найден', 'Nav atrasta'), checked]],
            [x('The booking', 'Бронь', 'Rezervācija'), [id(IDS.operation), mark(d.action.committed), mark(d.check.mismatch)]],
            [L.incident, [st(L.open, 'alert'), day('14:13')]],
            [L.again, x('Nothing: a second refund is not sent on a guess', 'Ничего: второй возврат наугад не отправляется', 'Nekas: otra atmaksa uz labu laimi netiek sūtīta')],
          ],
        },
      ],
      acts: { investigate: x('Open the dispute', 'Открыть спор', 'Atvērt strīdu'), back: { text: A.toOperation, kind: 'quiet' } },
    }),
    'partial-scope': () => ({
      title: x('Only part can be compensated', 'Компенсировать можно только часть', 'Kompensēt var tikai daļu'),
      crumb: IDS.group,
      frame,
      lead: x(
        'Of the three items of this group, only the flight differs from what was approved, so only it can be compensated. The hotel and the guidebook stay as they are.',
        'Из трёх позиций группы от одобренного отличается только рейс, поэтому компенсировать можно только его. Отель и путеводитель остаются как есть.',
        'No trim grupas pozīcijām no apstiprinātā atšķiras tikai lidojums, tāpēc kompensēt var tikai to. Viesnīca un ceļvedis paliek, kā ir.',
      ),
      marks: axes(d, { ...disputed, group: d.group.needs_attention }),
      blocks: [
        {
          kind: 'table',
          caption: x('Items of the group and what can be compensated', 'Позиции группы и что можно компенсировать', 'Grupas pozīcijas un ko var kompensēt'),
          head: [L.item, d.axes.check, L.compensation, x('Limit', 'Предел', 'Robeža')],
          rows: [
            { cells: [{ text: d.items.flight, note: IDS.operation }, mark(d.check.mismatch), refund, over] },
            ...[d.items.hotel, d.items.book].map((item) => ({ cells: [item, mark(d.check.match), x('None: nothing differs', 'Нет: ничего не отличается', 'Nav: nekas neatšķiras'), L.none] })),
          ],
        },
        { kind: 'facts', rows: [stays] },
      ],
      acts: { request: A.refund },
    }),
  };
  return states[state]?.();
};

const dispute: AppBuild = (state, locale, w) => {
  const { x, d, o, id, st, day, frame, pay, agreed, charged, over, L, A, lost, lostRows, undo, undone } = kit(locale);
  const title = x('Disputes', 'Споры', 'Strīdi');
  const stores = SERVICES.stores.name;
  const S = {
    label: x('Dispute', 'Спор', 'Strīds'),
    open: st(x('Open', 'Открыт', 'Atvērts'), 'alert'),
    unsure: st(x('Open', 'Открыт', 'Atvērts'), 'alert', x('not known whether the question left', 'неизвестно, ушёл ли вопрос', 'nav zināms, vai jautājums ir nosūtīts')),
    awaiting: st(x('Waiting for the source', 'Ждёт источника', 'Gaida avotu'), 'open'),
    escalated: st(x('With the service owner', 'У владельца сервиса', 'Pie pakalpojuma īpašnieka'), 'alert'),
    resolved: st(x('Resolved', 'Решён', 'Atrisināts'), 'held'),
    // The packet waits for the owner of the operation, not for the source.
    owner: st(x('Waiting for the owner', 'Ждёт владельца операции', 'Gaida operācijas īpašnieku'), 'open'),
    // After silence the state before the request is the last one known, never the present one.
    before: st(x('Waiting for the source', 'Ждёт источника', 'Gaida avotu'), 'open', x('as last known', 'по последним данным', 'pēc pēdējiem datiem')),
    handed: st(x('With the service owner', 'У владельца сервиса', 'Pie pakalpojuma īpašnieka'), 'open', x('as last known', 'по последним данным', 'pēc pēdējiem datiem')),
  };
  // The reading that opened the oldest dispute of the source.
  const serialRead = x('27 Dec 2026, 14:20 EET', '27 декабря 2026, 14:20 EET', '2026. gada 27. decembrī, 14:20 EET');
  const serial: Cell[] = [x('The serial number is not the approved one', 'Серийный номер не тот, что одобрен', 'Sērijas numurs nav apstiprinātais'), x(`read ${serialRead}, before the question`, `прочитано ${serialRead}, до вопроса`, `nolasīts ${serialRead}, pirms jautājuma`)];
  const reply = x('We are checking the record and will correct it if it is wrong.', 'Проверяем запись и исправим её, если она неверна.', 'Pārbaudām ierakstu un izlabosim to, ja tas ir nepareizs.');
  const toDispute = x('Back to the dispute', 'К спору', 'Atpakaļ pie strīda');
  const marks = (now: Cell, check: State = d.check.mismatch): [string, Cell][] => [
    [S.label, now],
    [d.axes.action, mark(d.action.committed)],
    [d.axes.check, mark(check)],
  ];
  const page = (crumb: string, spec: Omit<AppSpec, 'frame' | 'crumb'>): AppSpec => ({ crumb, frame, ...spec });
  const again = x('nothing is sent again', 'повторно ничего не отправляется', 'nekas netiek sūtīts atkārtoti');
  const next = x('Next step', 'Следующий шаг', 'Nākamais solis');
  const of = (op: string, service: string): Cell => ({ text: op, code: true, note: service });
  // Moments of the older disputes. Each carries its year and its zone.
  const T = {
    asked: x('27 Dec 2026, 14:30 EET', '27 декабря 2026, 14:30 EET', '2026. gada 27. decembrī, 14:30 EET'),
    answerWas: x('28 Dec 2026, 14:30 EET', '28 декабря 2026, 14:30 EET', '2026. gada 28. decembrī, 14:30 EET'),
    reminder: x('30 Dec 2026, 10:00 EET', '30 декабря 2026, 10:00 EET', '2026. gada 30. decembrī, 10:00 EET'),
    handed: x('27 Dec 2026, 10:00 EET', '27 декабря 2026, 10:00 EET', '2026. gada 27. decembrī, 10:00 EET'),
    update: x('5 Jan 2027, 10:00 EET', '5 января 2027, 10:00 EET', '2027. gada 5. janvārī, 10:00 EET'),
    answered: x('5 Jan 2027, 09:30 EET', '5 января 2027, 09:30 EET', '2027. gada 5. janvārī, 09:30 EET'),
    read: x('5 Jan 2027, 09:34 EET', '5 января 2027, 09:34 EET', '2027. gada 5. janvārī, 09:34 EET'),
    answerDue: x('30 Dec 2026, 15:10 EET', '30 декабря 2026, 15:10 EET', '2026. gada 30. decembrī, 15:10 EET'),
    ownerDue: x('5 Jan 2027, 15:10 EET', '5 января 2027, 15:10 EET', '2027. gada 5. janvārī, 15:10 EET'),
    told: x('30 Dec 2026, 14:20 EET', '30 декабря 2026, 14:20 EET', '2026. gada 30. decembrī, 14:20 EET'),
  };
  const fileBy = x('29 Dec 2026, 17:20 EET', '29 декабря 2026, 17:20 EET', '2026. gada 29. decembrī, 17:20 EET');
  const fileIt = x('File with Linnet Air', 'Подать в Linnet Air', 'Iesniegt Linnet Air');
  // What goes to the source with the question, and what never does.
  const attached: Rows = [
    [x('Goes with it', 'Передаётся вместе с ним', 'Tiek nodots līdzi'), x(`Approved ${agreed}; charge on record ${charged}; booking ${IDS.booking}; request ${IDS.request}`, `Одобрено ${agreed}; списание по записи ${charged}; бронь ${IDS.booking}; запрос ${IDS.request}`, `Apstiprināts ${agreed}; maksājums pēc ieraksta ${charged}; rezervācija ${IDS.booking}; pieprasījums ${IDS.request}`)],
    [x('Does not go', 'Не передаётся', 'Netiek nodots'), { text: x('Names, the payment card, other operations and other services', 'Имена, платёжная карта, другие операции и другие сервисы', 'Vārdi, maksājumu karte, citas operācijas un citi pakalpojumi'), withheld: true }],
    [x('Sent to', 'Кому', 'Kam'), x(`The dispute contact Linnet Air names in its manifest, version ${SERVICES.air.manifest}`, `Контакт по спорам, который Linnet Air указала в манифесте версии ${SERVICES.air.manifest}`, `Strīdu kontakts, ko Linnet Air norādījusi manifesta ${SERVICES.air.manifest}. versijā`)],
  ];
  // The form of the filing, with what the operator wrote in it.
  const claim = (submit: string, again?: boolean): Block => ({
    kind: 'form',
    action: w.to('send'),
    submit,
    note: again ? undo.says : undefined,
    cancel: again ? w.link('withdraw', undo.text) : w.link('cancel', toDispute),
    fields: [
      {
        name: 'question',
        label: x('Question to Linnet Air', 'Вопрос к Linnet Air', 'Jautājums Linnet Air'),
        area: true,
        required: true,
        value: x(
          `The payment record shows a charge of ${charged} for booking ${IDS.booking}. ${agreed} was approved. Please explain the difference of ${over} or correct the charge.`,
          `Платёжная запись показывает списание ${charged} по брони ${IDS.booking}. Одобрено было ${agreed}. Объясните разницу ${over} или исправьте списание.`,
          `Maksājumu ieraksts rāda maksājumu ${charged} par rezervāciju ${IDS.booking}. Apstiprināti bija ${agreed}. Lūdzu, paskaidrojiet starpību ${over} vai izlabojiet maksājumu.`,
        ),
      },
      {
        name: 'due',
        label: x('Answer due in', 'Срок ответа', 'Atbildes termiņš'),
        value: '24h',
        options: [
          ['24h', x('24 hours', '24 часа', '24 stundas')],
          ['3d', x('3 days', '3 дня', '3 dienas')],
          ['7d', x('7 days', '7 дней', '7 dienas')],
        ],
      },
    ],
  });
  const silence = x('No answer came', 'Ответа не было', 'Atbildes nebija');
  const record = { text: x('Record the answer', 'Записать ответ', 'Ierakstīt atbildi'), kind: 'quiet' as const };
  // What the other side answered is written down in words. A dispute closes on a fact read from the source, never on the answer.
  const answer = (dispute: string, who: string, operation: Rows[number], fact: Rows[number]): AppSpec =>
    page(dispute, {
      title: x(`Record the answer of ${who}`, `Записать ответ: ${who}`, `Ierakstīt atbildi: ${who}`),
      lead: x(
        'The answer is kept in the history of the dispute. It does not close it: that takes a fact read from the source after the question.',
        'Ответ сохраняется в истории спора. Спор он не закрывает: для этого нужен факт, прочитанный из источника уже после вопроса.',
        'Atbilde tiek saglabāta strīda vēsturē. Strīdu tā nenoslēdz: tam vajag faktu, kas no avota nolasīts pēc jautājuma.',
      ),
      marks: marks(state === 'answer-not-sent' ? S.before : S.awaiting),
      blocks: [
        { kind: 'facts', rows: [operation, fact, [L.right, id(RIGHT.disputes)]] },
        {
          kind: 'form',
          action: w.to('save'),
          submit: x('Save the answer', 'Сохранить ответ', 'Saglabāt atbildi'),
          cancel: w.link('cancel', x('Back to the dispute', 'К спору', 'Atpakaļ pie strīda')),
          fields: [
            {
              name: 'answer',
              label: x('What was answered', 'Что ответили', 'Kas tika atbildēts'),
              area: true,
              required: true,
              value: reply,
            },
          ],
        },
      ],
      ...(dispute === IDS.dispute ? { events: { lost: silence } } : {}),
    });
  const saved = (dispute: string, who: string, operation: Rows[number]): AppSpec =>
    page(dispute, {
      title: x('Answer saved, dispute open', 'Ответ сохранён, спор открыт', 'Atbilde saglabāta, strīds atvērts'),
      lead: x(`The dispute stays open until the record of ${who} is read again and shows how the fact stands.`, `Спор открыт, пока запись ${who} не прочитана заново и не покажет, каков факт.`, `Strīds paliek atvērts, līdz ${who} ieraksts ir nolasīts vēlreiz un parāda, kāds ir fakts.`),
      marks: marks(S.awaiting),
      blocks: [
        {
          kind: 'facts',
          rows: [
            operation,
            [x('The answer', 'Ответ', 'Atbilde'), reply],
            [x('Recorded by', 'Записал', 'Ierakstīja'), [STAFF.operator, day('16:05')]],
            [next, x('A new reading of the source: it is added here by itself', 'Новое чтение источника: оно добавится сюда само', 'Jauns avota nolasījums: tas šeit tiks pievienots pats')],
          ],
        },
      ],
      acts: { back: { text: A.toDisputes, kind: 'quiet' } },
    });
  // The answer of Hotel Linden and the reading that settles the dispute: the form and its confirmation stand on the same facts.
  const outcome = {
    title: x('Record the outcome', 'Записать итог спора', 'Ierakstīt strīda iznākumu'),
    lead: x(
      `The service owner at Hotel Linden answered on ${T.answered}: free cancellation is restored. A dispute closes on a fact read from the source, so the terms were read again.`,
      `Владелец сервиса в Hotel Linden ответил ${T.answered}: бесплатная отмена восстановлена. Спор закрывается по факту, прочитанному из источника, поэтому условия прочитаны заново.`,
      `Hotel Linden pakalpojuma īpašnieks atbildēja ${T.answered}: bezmaksas atcelšana ir atjaunota. Strīdu noslēdz no avota nolasīts fakts, tāpēc noteikumi ir nolasīti vēlreiz.`,
    ),
    marks: marks(state === 'resolution-not-sent' ? S.handed : S.escalated, d.check.match),
  };
  const outcomeFacts: Block = {
    kind: 'facts',
    rows: [
      [L.operation, of(X.disputed[1], SERVICES.hotel.name)],
      [x('Read from the source', 'Прочитано из источника', 'Nolasīts no avota'), [x('Cancellation: free until the day before arrival, as approved', 'Отмена: бесплатно до дня перед заездом, как одобрено', 'Atcelšana: bez maksas līdz dienai pirms ierašanās, kā apstiprināts'), T.read]],
      [x('Does not close a dispute', 'Не закрывает спор', 'Strīdu nenoslēdz'), x('A statement, a screenshot, an answer taken on its word', 'Утверждение, снимок экрана, ответ, принятый на слово', 'Apgalvojums, ekrānuzņēmums, uz vārda pieņemta atbilde')],
      [L.right, id(RIGHT.disputes)],
    ],
  };
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title,
      frame,
      lead: x(
        'A dispute contests one fact of one operation. It never changes what happened.',
        'Спор оспаривает один факт одной операции. Случившегося он не меняет.',
        'Strīds apstrīd vienu vienas operācijas faktu. Notikušo tas nemaina.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x(
            '4 disputes: 3 not resolved, 1 resolved. Under each dispute: the fact it contests.',
            '4 спора: 3 не решены, 1 решён. Под каждым спором — факт, который он оспаривает.',
            '4 strīdi: 3 nav atrisināti, 1 ir atrisināts. Zem katra strīda: fakts, ko tas apstrīd.',
          ),
          head: [S.label, L.operation, x('State', 'Состояние', 'Stāvoklis'), next, x('Age', 'Давность', 'Vecums')],
          // The ages are the part of the list that is named when it fails to load.
          rows: [
            {
              cells: [
                { text: IDS.dispute, href: w.to('open'), note: x('Charge amount', 'Сумма списания', 'Maksājuma summa') },
                of(IDS.operation, SERVICES.air.name),
                S.open,
                { text: fileIt, note: x(`by ${fileBy}`, `до ${fileBy}`, `līdz ${fileBy}`) },
                { text: x('46 min', '46 мин', '46 min'), part: true },
              ],
            },
            {
              cells: [
                { text: X.disputes[0], href: w.to('waiting'), note: x('Serial number', 'Серийный номер', 'Sērijas numurs') },
                of(X.disputed[0], stores),
                S.awaiting,
                { text: x('Reminder', 'Напоминание', 'Atgādinājums'), note: T.reminder },
                { text: x('2 days', '2 дня', '2 dienas'), part: true },
              ],
            },
            {
              cells: [
                { text: X.disputes[1], href: w.to('escalated'), note: x('Cancellation terms', 'Условия отмены', 'Atcelšanas noteikumi') },
                of(X.disputed[1], SERVICES.hotel.name),
                S.escalated,
                { text: x('Owner update', 'Ответ владельца', 'Īpašnieka atbilde'), note: T.update },
                { text: x('5 days', '5 дней', '5 dienas'), part: true },
              ],
            },
            {
              cells: [
                { text: X.disputes[2], href: w.to('resolved'), note: x('Baggage', 'Багаж', 'Bagāža') },
                of(X.disputed[2], SERVICES.air.name),
                S.resolved,
                L.none,
                { text: x('12 days', '12 дней', '12 dienas'), part: true },
              ],
            },
          ],
        },
        o.demo,
      ],
    }),
    open: () =>
      page(IDS.dispute, {
        title: x('Dispute about the charge', 'Спор о списании', 'Strīds par maksājumu'),
        lead: x(
          `Linnet Air charged ${charged} where ${agreed} was approved. The dispute is not filed with Linnet Air yet: that is due by 17:20 EET today.`,
          `Linnet Air списала ${charged} при одобренных ${agreed}. Спор ещё не подан в Linnet Air: это нужно сделать сегодня до 17:20 EET.`,
          `Linnet Air iekasēja ${charged}, lai gan apstiprināti bija ${agreed}. Strīds Linnet Air vēl nav iesniegts: tas jāizdara šodien līdz 17:20 EET.`,
        ),
        marks: marks(S.open),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.operation, of(IDS.operation, SERVICES.air.name)],
              [x('Approved', 'Одобрено', 'Apstiprināts'), [agreed, d.at.decided]],
              [x('Charge on record', 'Списание по записи', 'Maksājums pēc ieraksta'), [charged, pay, day('14:13')]],
              [x('Difference', 'Разница', 'Starpība'), money(DELTA, locale, true)],
              [L.booking, id(IDS.booking)],
              [L.receipt, id(IDS.receipts.mismatch)],
              [L.incident, [st(L.open, 'alert'), day('14:13')]],
              [next, [fileIt, x(`by ${fileBy}`, `до ${fileBy}`, `līdz ${fileBy}`)]],
            ],
          },
          { kind: 'head', text: x('History, masked', 'История с маской', 'Vēsture, maskēta') },
          {
            kind: 'history',
            items: [
              { time: d.at.decided, who: 'PactLatch', what: x(`Sent the request ${IDS.request} to Linnet Air`, `Отправлен запрос ${IDS.request} в Linnet Air`, `Nosūtīts pieprasījums ${IDS.request} uz Linnet Air`) },
              { time: day('14:13'), who: pay, what: x(`Charge of ${charged} read`, `Прочитано списание ${charged}`, `Nolasīts maksājums ${charged}`) },
              { time: day('14:13'), who: 'PactLatch', what: x('Mismatch recorded, incident opened', 'Расхождение записано, открыт инцидент', 'Atšķirība ierakstīta, incidents atvērts') },
              { time: day('14:20'), who: x('Name masked', 'Имя скрыто', 'Vārds maskēts'), what: x('Dispute opened by the owner of the operation', 'Спор открыт владельцем операции', 'Strīdu pieteica operācijas īpašnieks') },
            ],
          },
          {
            kind: 'text',
            text: x(
              'Masked values are unmasked on the page of the operation, with a reason, and each view is recorded.',
              'Скрытые значения раскрываются на странице операции, с указанием причины, и каждый просмотр записывается.',
              'Maskētās vērtības tiek atklātas operācijas lapā, norādot iemeslu, un katrs skatījums tiek ierakstīts.',
            ),
          },
        ],
        acts: { file: fileIt, operation: { text: x('Open the operation', 'Открыть операцию', 'Atvērt operāciju'), kind: 'quiet' }, compensate: { text: A.compensations, kind: 'quiet' } },
      }),
    file: () =>
      page(IDS.dispute, {
        title: x('File the dispute with Linnet Air', 'Подать спор в Linnet Air', 'Iesniegt strīdu Linnet Air'),
        lead: x(
          'Linnet Air is asked to explain the charge. Filing sends a question and four facts; it sends no order and changes nothing at the source.',
          'У Linnet Air запрашивается объяснение списания. При подаче уходят вопрос и четыре факта; заказ не отправляется, и у источника ничего не меняется.',
          'Linnet Air tiek lūgts paskaidrot maksājumu. Iesniedzot tiek nosūtīts jautājums un četri fakti; pasūtījums netiek sūtīts, un avotā nekas nemainās.',
        ),
        marks: marks(S.open),
        blocks: [{ kind: 'facts', rows: [...attached, [L.right, id(RIGHT.disputes)]] }, claim(x('Send to Linnet Air', 'Отправить в Linnet Air', 'Nosūtīt Linnet Air'))],
        events: { lost: x('No answer came', 'Ответа не было', 'Atbildes nebija') },
      }),
    'not-sent': () =>
      page(IDS.dispute, {
        title: x('File the dispute with Linnet Air', 'Подать спор в Linnet Air', 'Iesniegt strīdu Linnet Air'),
        marks: marks(S.unsure),
        top: [lost(true)],
        blocks: [
          claim(L.sendAgain, true),
          { kind: 'facts', rows: [...lostRows(w.pair), [x('Due', 'Срок', 'Termiņš'), fileBy]] },
        ],
      }),
    'filing-withdrawn': () =>
      page(IDS.dispute, {
        ...undone(
          '15:12',
          x(`The dispute stays open. It can be filed until ${fileBy}.`, `Спор остаётся открытым. Подать его можно до ${fileBy}.`, `Strīds paliek atvērts. To var iesniegt līdz ${fileBy}.`),
          x('Linnet Air has the question and the four facts, and is told that the question is withdrawn', 'У Linnet Air есть вопрос и четыре факта; ей сообщают, что вопрос отозван', 'Linnet Air ir jautājums un četri fakti; tai paziņo, ka jautājums ir atsaukts'),
        ),
        marks: marks(S.unsure),
        acts: { back: { text: toDispute, kind: 'quiet' } },
      }),
    filed: () =>
      page(IDS.dispute, {
        title: x('Filed with Linnet Air', 'Подан в Linnet Air', 'Iesniegts Linnet Air'),
        lead: x(
          `The question went to Linnet Air at 15:10 EET with four facts. Its answer is due by ${T.answerDue}. Until then the charge stays disputed and ${again}.`,
          `Вопрос ушёл в Linnet Air в 15:10 EET с четырьмя фактами. Ответ ожидается до ${T.answerDue}. До тех пор списание остаётся оспоренным, и ${again}.`,
          `Jautājums plkst. 15:10 EET nosūtīts Linnet Air ar četriem faktiem. Atbilde gaidāma līdz ${T.answerDue}. Līdz tam maksājums paliek apstrīdēts, un ${again}.`,
        ),
        marks: marks(S.awaiting),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.operation, of(IDS.operation, SERVICES.air.name)],
              [x('Filed by', 'Подал', 'Iesniedza'), [STAFF.operator, x('you', 'вы', 'jūs'), day('15:10')]],
              ...attached,
              [x('Answer due', 'Срок ответа', 'Atbildes termiņš'), T.answerDue],
              [x('Owner of the operation hears by', 'Владелец операции узнает до', 'Operācijas īpašnieks uzzinās līdz'), T.told],
              [x('If no answer comes', 'Если ответа не будет', 'Ja atbildes nebūs'), x('One reminder goes out by itself; after that you can hand the dispute to the service owner', 'Одно напоминание уйдёт само; после этого спор можно передать владельцу сервиса', 'Viens atgādinājums tiks nosūtīts pats; pēc tam strīdu var nodot pakalpojuma īpašniekam')],
              [x('A refund', 'Возврат', 'Atmaksa'), x('A separate step with its own decision; it does not wait for the answer', 'Отдельный шаг со своим решением; ответа он не ждёт', 'Atsevišķs solis ar savu lēmumu; atbildi tas negaida')],
            ],
          },
        ],
        acts: { record, compensate: { text: A.compensations, kind: 'quiet' }, back: { text: A.toDisputes, kind: 'quiet' } },
        events: { 'packet-asked': x('Linnet Air asks for a packet', 'Linnet Air запрашивает досье', 'Linnet Air pieprasa paketi') },
      }),
    'awaiting-source': () =>
      page(X.disputes[0], {
        title: x('Waiting for the source', 'Ждём ответа источника', 'Gaida avota atbildi'),
        lead: x(
          `${stores} was asked on ${T.asked} to show the issue record with its serial number. The answer was due a day later and has not come.`,
          `${T.asked} у сервиса ${stores} запросили запись о выдаче с серийным номером. Ответ ожидался через сутки и не пришёл.`,
          `${T.asked} ${stores} tika lūgts uzrādīt izsniegšanas ierakstu ar sērijas numuru. Atbilde bija gaidāma pēc diennakts un nav pienākusi.`,
        ),
        marks: marks(S.awaiting),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.operation, of(X.disputed[0], stores)],
              [x('Asked', 'Запрошено', 'Pieprasīts'), [x('The issue record with its serial number', 'Запись о выдаче с серийным номером', 'Izsniegšanas ieraksts ar sērijas numuru'), T.asked]],
              [x('Answer was due', 'Срок ответа истёк', 'Atbilde bija gaidāma'), [T.answerWas, st(x('Overdue', 'Просрочен', 'Kavēta'), 'alert')]],
              [x('What differs', 'В чём расхождение', 'Kas atšķiras'), serial],
              [x('Attached', 'Приложено', 'Pievienots'), x('The approved request and the serial number read from the source', 'Одобренный запрос и серийный номер, прочитанный из источника', 'Apstiprinātais pieprasījums un no avota nolasītais sērijas numurs')],
              [x('Next reminder', 'Следующее напоминание', 'Nākamais atgādinājums'), T.reminder],
              [x('Meanwhile', 'Тем временем', 'Pa to laiku'), x(`The issue stays done; ${again}`, `Выдача остаётся выполненной; ${again}`, `Izsniegšana paliek izpildīta; ${again}`)],
            ],
          },
        ],
        acts: { escalate: x('Hand to the service owner', 'Передать владельцу', 'Nodot īpašniekam'), record, back: { text: A.toDisputes, kind: 'quiet' } },
      }),
    escalate: () =>
      page(X.disputes[0], {
        title: x('Hand the dispute to the service owner', 'Передать спор владельцу сервиса', 'Nodot strīdu pakalpojuma īpašniekam'),
        lead: x(
          `${stores} has not shown the issue record. Handing the dispute over asks the person who answers for the service; it changes nothing at the source.`,
          `Сервис ${stores} так и не показал запись о выдаче. Передача спора — это вопрос тому, кто отвечает за сервис; у источника она ничего не меняет.`,
          `${stores} izsniegšanas ierakstu nav uzrādījis. Strīda nodošana ir jautājums tam, kurš atbild par pakalpojumu; avotā tā neko nemaina.`,
        ),
        marks: marks(state === 'escalation-not-sent' ? S.before : S.awaiting),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Goes to', 'Кому передаётся', 'Kam tiek nodots'), { text: STAFF.admin, note: x(`answers for ${stores}`, `отвечает за ${stores}`, `atbild par ${stores}`) }],
              [x('Goes with it', 'Передаётся вместе с ним', 'Tiek nodots līdzi'), x('The approved request, the serial number read from the source, the question and its dates', 'Одобренный запрос, серийный номер из источника, вопрос и его даты', 'Apstiprinātais pieprasījums, no avota nolasītais sērijas numurs, jautājums un tā datumi')],
              [x('Reminders to the source', 'Напоминания источнику', 'Atgādinājumi avotam'), x('Stop: the owner answers from now on', 'Прекращаются: дальше отвечает владелец', 'Tiek pārtraukti: turpmāk atbild īpašnieks')],
              [L.right, id(RIGHT.disputes)],
            ],
          },
          {
            kind: 'form',
            action: w.to('send'),
            submit: x('Hand over the dispute', 'Передать спор', 'Nodot strīdu'),
            cancel: w.link('cancel', state === 'escalation-not-sent' ? toDispute : x('Keep waiting', 'Ждать дальше', 'Gaidīt tālāk')),
            fields: [
              {
                name: 'reason',
                label: x('Reason', 'Причина', 'Iemesls'),
                area: true,
                required: true,
                value: x(`No answer to the request of ${T.asked}; the answer was due ${T.answerWas}.`, `Нет ответа на запрос от ${T.asked}; срок ответа истёк ${T.answerWas}.`, `Nav atbildes uz ${T.asked} pieprasījumu; atbilde bija gaidāma ${T.answerWas}.`),
              },
              {
                name: 'update',
                label: x('Update due in', 'Срок ответа владельца', 'Īpašnieka atbildes termiņš'),
                value: '7d',
                options: [
                  ['3d', x('3 days', '3 дня', '3 dienas')],
                  ['7d', x('7 days', '7 дней', '7 dienas')],
                ],
              },
            ],
          },
        ],
        events: { lost: silence },
      }),
    'escalation-not-sent': () => ({ ...states.escalate(), lead: undefined, events: undefined, top: [lost(true), { kind: 'facts', rows: lostRows(w.pair) }] }),
    'escalation-recorded': () =>
      page(X.disputes[0], {
        title: x('The service owner has the dispute', 'Спор у владельца сервиса', 'Strīds ir pie pakalpojuma īpašnieka'),
        lead: x(
          `${STAFF.admin} was told at 15:10 EET and owes an update by ${T.ownerDue}. Reminders to ${stores} have stopped.`,
          `${STAFF.admin} получила уведомление в 15:10 EET и должна ответить до ${T.ownerDue}. Напоминания сервису ${stores} прекращены.`,
          `${STAFF.admin} saņēma paziņojumu plkst. 15:10 EET, un viņai jāatbild līdz ${T.ownerDue}. Atgādinājumi ${stores} ir pārtraukti.`,
        ),
        marks: marks(S.escalated),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.operation, of(X.disputed[0], stores)],
              [x('Handed over by', 'Передал', 'Nodeva'), [STAFF.operator, x('you', 'вы', 'jūs'), day('15:10')]],
              [x('Update due', 'Срок ответа', 'Atbildes termiņš'), T.ownerDue],
              [x('Closes the dispute', 'Что закроет спор', 'Kas noslēgs strīdu'), x('The issue record read from the source, never a statement', 'Запись о выдаче, прочитанная из источника, но не утверждение', 'No avota nolasīts izsniegšanas ieraksts, nevis apgalvojums')],
              [x('Meanwhile', 'Тем временем', 'Pa to laiku'), x(`The issue stays done; ${again}`, `Выдача остаётся выполненной; ${again}`, `Izsniegšana paliek izpildīta; ${again}`)],
            ],
          },
        ],
        acts: { back: { text: A.toDisputes, kind: 'quiet' } },
      }),
    escalated: () =>
      page(X.disputes[1], {
        title: x('Escalated to the service owner', 'Передан владельцу сервиса', 'Nodots pakalpojuma īpašniekam'),
        lead: x(
          'Hotel Linden did not explain the cancellation terms after two reminders, so the dispute went to the person who answers for the service there.',
          'После двух напоминаний Hotel Linden так и не объяснил условия отмены, поэтому спор передан тому, кто отвечает там за сервис.',
          'Pēc diviem atgādinājumiem Hotel Linden atcelšanas noteikumus nepaskaidroja, tāpēc strīds ir nodots tam, kurš tur atbild par pakalpojumu.',
        ),
        marks: marks(S.escalated),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.operation, of(X.disputed[1], SERVICES.hotel.name)],
              [x('Escalated', 'Передан', 'Nodots'), T.handed],
              [x('Attached', 'Приложено', 'Pievienots'), x('The approved terms and the cancellation terms read from the source', 'Одобренные условия и условия отмены, прочитанные из источника', 'Apstiprinātie noteikumi un no avota nolasītie atcelšanas noteikumi')],
              [x('Next update due', 'Следующее обновление', 'Nākamais atjauninājums'), T.update],
              [x('Meanwhile', 'Тем временем', 'Pa to laiku'), x(`The reservation stays done; ${again}`, `Бронь остаётся выполненной; ${again}`, `Rezervācija paliek izpildīta; ${again}`)],
            ],
          },
        ],
        acts: { record, compensate: { text: A.compensations, kind: 'quiet' }, back: { text: A.toDisputes, kind: 'quiet' } },
        events: { answered: x('The service owner answered', 'Владелец сервиса ответил', 'Pakalpojuma īpašnieks atbildēja') },
      }),
    resolve: () =>
      page(X.disputes[1], {
        ...outcome,
        blocks: [
          outcomeFacts,
          {
            kind: 'form',
            action: w.to('close'),
            final: true,
            submit: x('Close the dispute', 'Закрыть спор', 'Slēgt strīdu'),
            cancel: w.link('cancel', state === 'resolution-not-sent' ? x('Back to the outcome', 'К итогу спора', 'Atpakaļ pie iznākuma') : x('Leave it open', 'Оставить открытым', 'Atstāt atvērtu')),
            fields: [
              {
                name: 'outcome',
                label: x('Outcome', 'Итог', 'Iznākums'),
                value: 'corrected',
                choices: [
                  ['corrected', x('The source corrected the fact', 'Источник исправил факт', 'Avots faktu izlaboja'), x('The terms at the source now match what was approved', 'Условия у источника теперь совпадают с одобренными', 'Noteikumi avotā tagad atbilst apstiprinātajiem')],
                  ['stands', x('The fact stands as stored', 'Факт остаётся как записан', 'Fakts paliek, kā ierakstīts'), x('The mismatch stays; a compensation is a separate step', 'Расхождение остаётся; компенсация — отдельный шаг', 'Atšķirība paliek; kompensācija ir atsevišķs solis')],
                  ['withdrawn', x('Withdrawn by the person who opened it', 'Отозван тем, кто его открыл', 'Atsaucis tas, kurš to pieteica')],
                ],
              },
              {
                name: 'evidence',
                label: x('Evidence', 'Доказательство', 'Pierādījums'),
                required: true,
                value: 'reading',
                options: [
                  ['reading', x('Terms read 5 Jan 2027', 'Условия от 5 января 2027', 'Noteikumi, 2027. gada 5. janvārī')],
                  ['', x('No reading chosen', 'Чтение не выбрано', 'Nolasījums nav izvēlēts')],
                ],
                hint: x('Required. Only a record read from the source can be chosen.', 'Обязательно. Выбрать можно только запись, прочитанную из источника.', 'Obligāts. Izvēlēties var tikai no avota nolasītu ierakstu.'),
              },
            ],
          },
        ],
      }),
    'close-confirm': () => ({
      ...page(X.disputes[1], { ...outcome, blocks: [outcomeFacts] }),
      dialog: {
        title: x('Close this dispute?', 'Закрыть этот спор?', 'Slēgt šo strīdu?'),
        text: x('A closed dispute is not opened again. A new one can be filed about the same operation.', 'Закрытый спор заново не открывается. По той же операции можно подать новый.', 'Slēgts strīds netiek atvērts no jauna. Par to pašu operāciju var iesniegt jaunu.'),
        ends: [
          [x('Outcome', 'Итог', 'Iznākums'), x('The source corrected the fact', 'Источник исправил факт', 'Avots faktu izlaboja')],
          [L.evidence, x(`Terms read from Hotel Linden, ${T.read}`, `Условия, прочитанные из Hotel Linden, ${T.read}`, `No Hotel Linden nolasītie noteikumi, ${T.read}`)],
          [x('Told', 'Узнают', 'Uzzinās'), x('The owner of the operation and the service owner', 'Владелец операции и владелец сервиса', 'Operācijas īpašnieks un pakalpojuma īpašnieks')],
          [x('The reservation', 'Бронь', 'Rezervācija'), x('Not run again; the earlier mismatch stays in its history', 'Повторно не выполняется; прежнее расхождение остаётся в истории', 'Netiek izpildīta vēlreiz; agrākā atšķirība paliek vēsturē')],
          [L.right, RIGHT.disputes],
        ],
      },
      acts: {
        confirm: {
          text: x('Close the dispute', 'Закрыть спор', 'Slēgt strīdu'),
          kind: 'ink',
          says: x('The outcome is recorded with your name and the reading.', 'Итог записывается с вашим именем и этим чтением.', 'Iznākums tiek ierakstīts ar jūsu vārdu un šo nolasījumu.'),
        },
        cancel: {
          text: x('Leave it open', 'Оставить открытым', 'Atstāt atvērtu'),
          focus: true,
          says: x('Nothing changes. The outcome you chose is kept on the page.', 'Ничего не меняется. Выбранный итог остаётся на странице.', 'Nekas nemainās. Izvēlētais iznākums paliek lapā.'),
        },
      },
      events: { lost: silence },
    }),
    'resolution-not-sent': () => ({ ...states.resolve(), lead: undefined, top: [lost(true), { kind: 'facts', rows: lostRows(w.pair) }] }),
    answer: () => answer(IDS.dispute, 'Linnet Air', [L.operation, of(IDS.operation, SERVICES.air.name)], [x('The charge', 'Списание', 'Maksājums'), [charged, x('read before the question', 'прочитано до вопроса', 'nolasīts pirms jautājuma'), day('14:13')]]),
    'answer-not-sent': () => ({ ...states.answer(), lead: undefined, events: undefined, top: [lost(true), { kind: 'facts', rows: lostRows(w.pair) }] }),
    'answer-saved': () => saved(IDS.dispute, 'Linnet Air', [L.operation, of(IDS.operation, SERVICES.air.name)]),
    'answer-source': () => answer(X.disputes[0], stores, [L.operation, of(X.disputed[0], stores)], [x('The issue record', 'Запись о выдаче', 'Izsniegšanas ieraksts'), serial]),
    'answer-source-saved': () => saved(X.disputes[0], stores, [L.operation, of(X.disputed[0], stores)]),
    'resolution-recorded': () =>
      page(X.disputes[1], {
        title: x('Dispute closed', 'Спор закрыт', 'Strīds ir slēgts'),
        lead: x(
          `Closed on ${T.read}: Hotel Linden restored free cancellation, and the terms read from its reservations match what was approved. The reservation was not run again.`,
          `Закрыт ${T.read}: Hotel Linden восстановил бесплатную отмену, и условия, прочитанные из его системы бронирования, совпадают с одобренными. Бронь повторно не выполнялась.`,
          `Slēgts ${T.read}: Hotel Linden atjaunoja bezmaksas atcelšanu, un no tā rezervāciju sistēmas nolasītie noteikumi atbilst apstiprinātajiem. Rezervācija netika izpildīta vēlreiz.`,
        ),
        marks: [
          [S.label, S.resolved],
          [d.axes.action, mark(d.action.committed)],
          [d.axes.check, mark(d.check.match)],
        ],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.operation, of(X.disputed[1], SERVICES.hotel.name)],
              [x('Outcome', 'Итог', 'Iznākums'), x('The source corrected the fact', 'Источник исправил факт', 'Avots faktu izlaboja')],
              [L.evidence, [x('Cancellation terms', 'Условия отмены', 'Atcelšanas noteikumi'), x('read from Hotel Linden', 'прочитано из Hotel Linden', 'nolasīts no Hotel Linden'), T.read]],
              [x('Closed by', 'Закрыл', 'Slēdza'), STAFF.operator],
              [x('Told', 'Уведомлены', 'Paziņots'), x('The owner of the operation and the service owner', 'Владелец операции и владелец сервиса', 'Operācijas īpašniekam un pakalpojuma īpašniekam')],
              [x('The original operation', 'Исходная операция', 'Sākotnējā operācija'), x('Unchanged: the earlier mismatch stays in its history', 'Не изменена: прежнее расхождение остаётся в её истории', 'Nav mainīta: agrākā atšķirība paliek tās vēsturē')],
            ],
          },
        ],
        acts: { back: { text: A.toDisputes, kind: 'quiet' } },
      }),
    resolved: () =>
      page(X.disputes[2], {
        title: x('Dispute resolved', 'Спор решён', 'Strīds ir atrisināts'),
        lead: x(
          'Linnet Air confirmed that the booking was made without the approved checked bag and added it. The change was read from its reservations and was not taken on its word.',
          'Linnet Air подтвердила, что бронь оформили без одобренного багажа, и добавила его. Изменение прочитано из её системы бронирования, а не принято на слово.',
          'Linnet Air apstiprināja, ka rezervācija tika veikta bez apstiprinātās bagāžas, un to pievienoja. Izmaiņa ir nolasīta no tās rezervāciju sistēmas, nevis pieņemta uz vārda.',
        ),
        marks: marks(S.resolved, d.check.match),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.operation, of(X.disputed[2], SERVICES.air.name)],
              [x('Outcome', 'Итог', 'Iznākums'), x('The baggage was wrong; the checked bag is added', 'Багаж был оформлен неверно; место багажа добавлено', 'Bagāža bija noformēta nepareizi; bagāžas vieta ir pievienota')],
              [L.evidence, [x('Booking record', 'Запись о брони', 'Rezervācijas ieraksts'), d.stages.record.booking, x('22 Dec 2026, 11:05 EET', '22 декабря 2026, 11:05 EET', '2026. gada 22. decembrī, 11:05 EET')]],
              [x('The original operation', 'Исходная операция', 'Sākotnējā operācija'), x('Unchanged: the mismatch stays in its history', 'Не изменена: расхождение остаётся в её истории', 'Nav mainīta: atšķirība paliek tās vēsturē')],
            ],
          },
        ],
        acts: { back: { text: A.toDisputes, kind: 'quiet' } },
      }),
    'packet-requested': () =>
      page(IDS.dispute, {
        title: x('A dispute packet was requested', 'Запрошено досье по спору', 'Pieprasīta strīda pakete'),
        lead: x(
          'Linnet Air asked for the evidence of this dispute as a packet. Nothing has left yet: only the owner of the operation chooses its fields and releases it.',
          'Linnet Air запросила доказательства по этому спору в виде досье. Пока ничего не передано: поля выбирает и досье выпускает только владелец операции.',
          'Linnet Air pieprasīja šī strīda pierādījumus kā paketi. Vēl nekas nav nodots: laukus izvēlas un paketi izsniedz tikai operācijas īpašnieks.',
        ),
        marks: marks(S.owner),
        actsAt: 'head',
        top: [
          {
            kind: 'notice',
            title: x('You can check it, not release it', 'Вы можете проверить досье, но не выпустить', 'Jūs varat paketi pārbaudīt, bet ne izsniegt'),
            text: x(
              `Open the packet to see what it would hold and whether the facts of the dispute are all there. The owner of the operation was told about the request at 15:20 EET and releases it from the same page; ${over} of difference stay disputed until then.`,
              `Откройте досье, чтобы увидеть, что в него войдёт и все ли факты спора на месте. Владельцу операции сообщили о запросе в 15:20 EET, и он выпускает досье с той же страницы; до тех пор разница ${over} остаётся оспоренной.`,
              `Atveriet paketi, lai redzētu, kas tajā būs un vai visi strīda fakti ir vietā. Operācijas īpašniekam par pieprasījumu paziņots plkst. 15:20 EET, un viņš paketi izsniedz no tās pašas lapas; līdz tam starpība ${over} paliek apstrīdēta.`,
            ),
          },
        ],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Packet', 'Досье', 'Pakete'), id(IDS.packet)],
              [L.receipt, id(IDS.receipts.mismatch)],
              [L.operation, of(IDS.operation, SERVICES.air.name)],
              [L.recipient, [d.recipient.name, id(d.recipient.domain)]],
              [x('Purpose', 'Цель', 'Mērķis'), x('To settle this dispute', 'Разрешить этот спор', 'Atrisināt šo strīdu')],
              [x('It will hold', 'Что в него войдёт', 'Kas tajā būs'), x('The two revisions, the consent, the request, the charge read back, the receipt and its acknowledgment', 'Две редакции условий, согласие, запрос, прочитанное списание, квитанция и ответ о её получении', 'Abas noteikumu redakcijas, piekrišana, pieprasījums, nolasītais maksājums, kvīts un tās saņemšana')],
              [x('It will not hold', 'Что не войдёт', 'Kā tajā nebūs'), { text: x('Other services, other operations, masked personal values', 'Другие сервисы, другие операции, скрытые личные значения', 'Citi pakalpojumi, citas operācijas, maskētās personiskās vērtības'), withheld: true }],
              [x('Who may release it', 'Кто может выпустить', 'Kas drīkst izsniegt'), x('The owner of the operation. An operator cannot.', 'Владелец операции. Оператор не может.', 'Operācijas īpašnieks. Operators nevar.')],
              [x('Owner told', 'Владельцу сообщено', 'Īpašniekam paziņots'), [day('15:20'), x('no decision yet', 'решения пока нет', 'lēmuma vēl nav')]],
              [x('After release', 'После выпуска', 'Pēc izsniegšanas'), x('A downloaded copy cannot be recalled', 'Скачанную копию отозвать нельзя', 'Lejupielādētu kopiju atsaukt nevar')],
            ],
          },
        ],
        acts: { open: x('Open the packet', 'Открыть досье', 'Atvērt paketi'), back: { text: x('Back to the dispute', 'К спору', 'Atpakaļ pie strīda'), kind: 'quiet' } },
      }),
    empty: () => ({
      title,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('No disputes', 'Споров нет', 'Strīdu nav'),
          text: x(
            'A dispute appears here when somebody contests a fact of an operation: a charge, a term, a delivery. None was opened in this environment.',
            'Спор появляется здесь, когда кто-то оспаривает факт операции: списание, условие, доставку. В этой среде не открыт ни один.',
            'Strīds parādās šeit, kad kāds apstrīd operācijas faktu: maksājumu, noteikumu, piegādi. Šajā vidē neviens nav pieteikts.',
          ),
        },
      ],
      acts: { queue: { text: x('Open the queue', 'Открыть очередь', 'Atvērt rindu'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const revocations: AppBuild = (state, locale, w) => {
  const { x, o, id, st, eve, frame, L } = kit(locale);
  // The day after the flight. One clock with the pages of the owner: revoked 12:00, Quay Forum 12:01, Hotel Linden 12:06, this queue 12:07.
  const day = (hm: string) => x(`30 Dec 2026, ${hm} EET`, `30 декабря 2026, ${hm} EET`, `2026. gada 30. decembrī, ${hm} EET`);
  const confirmed = 2;
  const APPEAL = 'APL-0462';
  const title = x('Revocations', 'Отзыв доступа', 'Atsaukumi');
  const rev = REVOCATION.revision;
  const site = x('Site', 'Сайт', 'Vietne');
  const now = x('State at the site', 'Состояние на сайте', 'Stāvoklis vietnē');
  const end = x('End of access', 'Прекращение доступа', 'Piekļuves izbeigšana');
  const issuer = x('Issuer', 'Эмитент', 'Emitents');
  const anyOf = x('All', 'Все', 'Visi');
  const one = x(`${agent.name}, revision ${rev}`, `${agent.name}, ревизия ${rev}`, `${agent.name}, ${rev}. revīzija`);
  const count = x(`Confirmed at ${confirmed} of ${REVOCATION.of} sites`, `Подтверждено на ${confirmed} из ${REVOCATION.of} сайтов`, `Apstiprināts ${confirmed} no ${REVOCATION.of} vietnēm`);
  const marks: [string, Cell][] = [[one, st(count, 'alert')]];
  // The two states a site can be in here. Only the first is an end of access.
  const verified = (hm: string) => st(x('Applied and verified', 'Применено и проверено', 'Piemērots un pārbaudīts'), 'held', x(`checked at the site ${day(hm)}`, `проверено на сайте ${day(hm)}`, `pārbaudīts vietnē ${day(hm)}`));
  const offText = x('Offline', 'Не в сети', 'Bezsaistē');
  const offNote = x('notice not delivered', 'уведомление не доставлено', 'paziņojums nav piegādāts');
  const offline = () => st(offText, 'open', offNote);
  const open = () => st(x('Not confirmed', 'Не подтверждено', 'Nav apstiprināts'), 'open');
  // An address is text that may break, never a link.
  const mail = (domain: string): Cell => id(`admin@${domain}`);
  const wait = (): Cell => ({ text: one, note: x('7 min', '7 мин', '7 min') });
  // The rule of this queue: a site that has not confirmed 30 seconds after the revocation is overdue.
  const dueAt = day('12:00:30');
  const rule = x(
    'A confirmation is overdue 30 seconds after the revocation',
    'Подтверждение просрочено через 30 секунд после отзыва',
    'Apstiprinājums ir kavēts 30 sekundes pēc atsaukuma',
  );
  const late = x('overdue for 6 min', 'просрочено на 6 мин', 'kavēts par 6 min');
  const toQueue = { text: x('Back to revocations', 'К отзывам доступа', 'Atpakaļ pie atsaukumiem'), kind: 'quiet' as const };
  const refused = () => st(x('Refused by the site', 'Сайт отказал', 'Vietne atteica'), 'over', x('the publisher of the agent is not verified', 'издатель агента не проверен', 'aģenta izdevējs nav pārbaudīts'));
  const ledger = x('Ledger, version 0.4', 'Ledger, версия 0.4', 'Ledger, versija 0.4');
  // What the revocation did apart from the sites: PactLatch itself, what had left before it, and the grant that needs no site.
  const apart: Rows = [
    [x('Stopped at PactLatch', 'Остановлено в PactLatch', 'Apturēts PactLatch'), st(x('New actions refused', 'Новые действия отклоняются', 'Jaunas darbības tiek atteiktas'), 'held', o.at.revoked)],
    [x('Sent before that', 'Отправлено до этого', 'Nosūtīts pirms tam'), [x('1 request to hold a room at Hotel Linden', '1 запрос на удержание номера в Hotel Linden', '1 pieprasījums paturēt numuru Hotel Linden'), x(`not carried out, read ${day('12:06')}`, `не выполнен, прочитано ${day('12:06')}`, `nav izpildīts, nolasīts ${day('12:06')}`)]],
    [SERVICES.air.name, x('The grant ended at PactLatch at once: no site has to confirm it', 'Разрешение прекращено в PactLatch сразу: подтверждать на сайте нечего', 'Atļauja PactLatch beidzās uzreiz: vietnē nav ko apstiprināt')],
  ];
  const states: Record<string, () => AppSpec> = {
    queue: () => {
      const clear = { text: x('Clear the filter', 'Сбросить фильтр', 'Notīrīt filtru'), href: w.state('queue') };
      const lag = (which: keyof typeof SITES, state: Cell, since: Cell, whom: Cell): Row => ({
        cells: [{ text: SITES[which].name, href: w.to('open'), note: SITES[which].domain }, state, since, whom],
        keys: { issuer: ISSUERS[0] },
      });
      return {
        title,
        frame,
        lead: x(
          `The end of access of ${agent.name}, revoked ${o.at.revoked}, is not confirmed at every site. A row opens the site with its notices; the last column says whom to write to.`,
          `Прекращение доступа ${agent.name}, отозванного ${o.at.revoked}, подтверждено не на всех сайтах. Строка открывает сайт с его уведомлениями; в последнем столбце — кому написать.`,
          `${agent.name} piekļuves izbeigšana (atsaukts ${o.at.revoked}) nav apstiprināta visās vietnēs. Rinda atver vietni ar tās paziņojumiem; pēdējā kolonnā ir norādīts, kam rakstīt.`,
        ),
        // The count is made from the states of the sites, so it goes with the one that does not load.
        marks: [[one, { text: count, tone: 'alert', part: true }]],
        actsAt: 'head',
        acts: {
          overdue: { text: x('Overdue confirmations', 'Просроченные подтверждения', 'Kavētie apstiprinājumi'), kind: 'quiet' },
          registrations: { text: x('Failed registrations', 'Несостоявшиеся регистрации', 'Neizdevušās reģistrācijas'), kind: 'quiet' },
        },
        blocks: [
          {
            kind: 'filter',
            label: x('Filter the sites', 'Фильтр сайтов', 'Filtrēt vietnes'),
            fields: [{ name: 'issuer', label: issuer, options: [['', anyOf], [ISSUERS[0], ISSUERS[0]], [ISSUERS[1], ISSUERS[1]]], value: '' }],
            said: x('{n} of {all} sites shown', 'Показано сайтов: {n} из {all}', 'Parādītas {n} no {all} vietnēm'),
            clear,
            none: {
              title: x('No site of this issuer is lagging', 'У этого эмитента отстающих сайтов нет', 'Šim emitentam kavējošu vietņu nav'),
              text: x(
                'Every site that receives revocations of this issuer has confirmed them. Clear the filter to see the sites of every issuer.',
                'Все сайты, получающие отзывы этого эмитента, их подтвердили. Сбросьте фильтр, чтобы увидеть сайты всех эмитентов.',
                'Visas vietnes, kas saņem šī emitenta atsaukumus, tos ir apstiprinājušas. Notīriet filtru, lai redzētu visu emitentu vietnes.',
              ),
              action: clear,
            },
          },
          {
            kind: 'table',
            caption: x(
              `Sites that receive revocations of the issuer ${ISSUERS[0]}, the longest without a confirmation first. The address is the administrator of the site.`,
              `Сайты, получающие отзывы эмитента ${ISSUERS[0]}; сначала те, что дольше всех без подтверждения. Адрес — администратор сайта.`,
              `Vietnes, kas saņem emitenta ${ISSUERS[0]} atsaukumus; vispirms tās, kas visilgāk bez apstiprinājuma. Adrese ir vietnes administrators.`,
            ),
            head: [site, now, x('Longest unconfirmed', 'Дольше всех без подтверждения', 'Visilgāk bez apstiprinājuma'), x('Whom to notify', 'Кого уведомить', 'Kam paziņot')],
            rows: [
              // The state of this site is the part that is named when it does not load.
              lag('shop', { text: offText, tone: 'open', note: offNote, part: true }, wait(), mail(SITES.shop.domain)),
              lag('hotel', verified('12:06'), L.none, x('Nobody', 'Никого', 'Nevienam')),
              lag('forum', verified('12:01'), L.none, x('Nobody', 'Никого', 'Nevienam')),
            ],
          },
          { kind: 'facts', rows: [...apart, [x('Overdue', 'Просрочка', 'Kavējums'), [rule, x(`for this revocation: since ${dueAt}`, `по этому отзыву: с ${dueAt}`, `šim atsaukumam: kopš ${dueAt}`)]]] },
          o.demo,
        ],
      };
    },
    overdue: () => ({
      title: x('Overdue confirmations', 'Просроченные подтверждения', 'Kavētie apstiprinājumi'),
      frame,
      lead: x(
        `At 12:07 EET ${SITES.shop.name} has not confirmed the end of access of ${agent.name}. It is overdue since ${dueAt}. Until it confirms, its access is shown as not confirmed, never as ended.`,
        `На 12:07 EET ${SITES.shop.name} не подтвердил прекращение доступа ${agent.name}. Просрочка идёт с ${dueAt}. Пока подтверждения нет, доступ там показан как неподтверждённый и никогда — как прекращённый.`,
        `Plkst. 12:07 EET ${SITES.shop.name} nav apstiprinājis ${agent.name} piekļuves izbeigšanu. Tā ir kavēta kopš ${dueAt}. Kamēr apstiprinājuma nav, piekļuve tur tiek rādīta kā neapstiprināta un nekad kā izbeigta.`,
      ),
      marks,
      top: [
        {
          kind: 'notice',
          title: x('A resent notice proves nothing', 'Повторное уведомление ничего не доказывает', 'Atkārtots paziņojums neko nepierāda'),
          text: x(
            `The end of access is established only by a check at the site that refuses ${agent.name}.`,
            `Прекращение доступа устанавливает только проверка на сайте, которая отказывает ${agent.name}.`,
            `Piekļuves izbeigšanu nosaka tikai pārbaude vietnē, kas ${agent.name} atsaka.`,
          ),
        },
      ],
      blocks: [
        // Each site has its own next step: a check where the notice arrived, a resend where it did not.
        {
          kind: 'sites',
          label: x('Sites and what each confirmed', 'Сайты и что подтвердил каждый', 'Vietnes un ko katra apstiprināja'),
          said: count,
          items: [
            {
              site: 'forum',
              name: SITES.forum.name,
              status: verified('12:01'),
              ring: 'on',
              rows: [[x('Next step', 'Следующий шаг', 'Nākamais solis'), x('None: the end of access is established', 'Нет: прекращение доступа установлено', 'Nav: piekļuves izbeigšana ir noskaidrota')]],
            },
            {
              site: 'hotel',
              name: SITES.hotel.name,
              status: verified('12:06'),
              ring: 'on',
              rows: [[x('Next step', 'Следующий шаг', 'Nākamais solis'), x('None: the end of access is established', 'Нет: прекращение доступа установлено', 'Nav: piekļuves izbeigšana ir noskaidrota')]],
              link: w.link('check', x('See the check', 'Открыть проверку', 'Skatīt pārbaudi'), 'quiet'),
            },
            {
              site: 'shop',
              name: SITES.shop.name,
              status: offline(),
              ring: 'off',
              rows: [
                [x('Notice', 'Уведомление', 'Paziņojums'), [x('Not delivered', 'Не доставлено', 'Nav piegādāts'), x(`4 attempts, the last ${day('12:05')}`, `4 попытки, последняя — ${day('12:05')}`, `4 mēģinājumi, pēdējais ${day('12:05')}`)]],
                [x('Confirmation due', 'Срок подтверждения', 'Apstiprinājuma termiņš'), [dueAt, late]],
                [x('Check at the site', 'Проверка на сайте', 'Pārbaude vietnē'), x('Not possible while the site is offline', 'Невозможна, пока сайт не в сети', 'Nav iespējama, kamēr vietne ir bezsaistē')],
                [x('Whom to notify', 'Кого уведомить', 'Kam paziņot'), mail(SITES.shop.domain)],
              ],
              link: w.link('redeliver', x('Resend the notice', 'Повторить уведомление', 'Atkārtot paziņojumu'), 'quiet'),
            },
          ],
        },
        {
          kind: 'facts',
          rows: [
            ...apart,
            [x('Rule', 'Правило', 'Noteikums'), rule],
            [x('Operator notified', 'Оператор уведомлён', 'Operatoram paziņots'), [dueAt, x('automatically', 'автоматически', 'automātiski')]],
            [x('Shown to the owner as', 'Что видит владелец', 'Ko redz īpašnieks'), [open(), SITES.shop.name]],
            [x('Resending a notice', 'Повтор уведомления', 'Paziņojuma atkārtošana'), [id(RIGHT.notices), x('repeats no operation', 'не повторяет ни одной операции', 'neatkārto nevienu operāciju')]],
          ],
        },
        o.demo,
      ],
      acts: {
        recovered: { text: x('When its directory is back', 'Когда каталог вернётся', 'Kad katalogs atgriezīsies'), kind: 'quiet' },
        back: toQueue,
      },
    }),
    recovered: () => ({
      title: x('After the directory came back', 'После восстановления каталога', 'Pēc kataloga atjaunošanas'),
      frame,
      lead: x(
        `The directory of ${SITES.shop.name} answered again on ${day('12:08')}. The highest revision, ${rev}, was sent to it once more. Nothing is confirmed by that: the check at the site comes next.`,
        `Каталог ${SITES.shop.name} снова ответил ${day('12:08')}. Ему ещё раз отправлена старшая ревизия, ${rev}. Это ничего не подтверждает: следующий шаг — проверка на сайте.`,
        `${SITES.shop.name} katalogs atkal atbildēja ${day('12:08')}. Tam vēlreiz nosūtīta augstākā revīzija, ${rev}. Tas neko neapstiprina: nākamais solis ir pārbaude vietnē.`,
      ),
      marks,
      blocks: [
        {
          kind: 'table',
          caption: x(`Sites compared with revision ${rev}`, `Сайты, сверенные с ревизией ${rev}`, `Vietnes, kas salīdzinātas ar ${rev}. revīziju`),
          head: [site, x('Revision at the site', 'Ревизия на сайте', 'Revīzija vietnē'), x('Notice sent again', 'Повтор уведомления', 'Paziņojuma atkārtojums'), end],
          rows: [
            { cells: [SITES.forum.name, String(rev), x('Not needed', 'Не требовался', 'Nebija vajadzīgs'), st(x('Confirmed', 'Подтверждено', 'Apstiprināts'), 'held', x(`verified ${day('12:01')}`, `проверено ${day('12:01')}`, `pārbaudīts ${day('12:01')}`))] },
            { cells: [SITES.hotel.name, String(rev), x('Not needed', 'Не требовался', 'Nebija vajadzīgs'), st(x('Confirmed', 'Подтверждено', 'Apstiprināts'), 'held', x(`verified ${day('12:06')}`, `проверено ${day('12:06')}`, `pārbaudīts ${day('12:06')}`))] },
            { cells: [SITES.shop.name, { text: String(rev - 1), note: x('no report yet of a higher one', 'о более высокой пока не сообщил', 'par augstāku vēl nav ziņojis') }, day('12:08'), open()] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('An older revision that arrives late', 'Опоздавшая старая ревизия', 'Vecāka revīzija, kas pienāk vēlu'), x('Changes nothing: a site keeps the highest one', 'Ничего не меняет: сайт хранит старшую', 'Neko nemaina: vietne patur augstāko')],
            [x('Count', 'Счёт', 'Skaits'), [st(count, 'alert'), x('the same as before', 'тот же, что и раньше', 'tāds pats kā iepriekš')]],
          ],
        },
        o.demo,
      ],
      acts: { back: toQueue },
      events: { appealed: x('Confirmed late; appeal filed', 'Подтверждено поздно; подана апелляция', 'Apstiprināts vēlu; iesniegta apelācija') },
    }),
    // Registrations that did not happen, by the issuer that vouches for the agent. A refusal can be appealed; an offline site cannot.
    registrations: () => {
      const clear = { text: x('Clear the filter', 'Сбросить фильтр', 'Notīrīt filtru'), href: w.state('registrations') };
      const failed = (which: keyof typeof SITES, reason: Cell, appeal: Cell): Row => ({
        cells: [{ text: SITES[which].name, note: SITES[which].domain }, ledger, id(ISSUERS[1]), reason, appeal],
        keys: { issuer: ISSUERS[1] },
      });
      return {
        title: x('Failed registrations', 'Несостоявшиеся регистрации', 'Neizdevušās reģistrācijas'),
        frame,
        lead: x(
          'Three registrations of the agent Ledger did not happen. A refusal names its reason and can be appealed; nothing is tried again while an appeal is open.',
          'Три регистрации агента Ledger не состоялись. У отказа названа причина, и его можно обжаловать; пока апелляция открыта, повторных попыток нет.',
          'Trīs aģenta Ledger reģistrācijas nenotika. Atteikumam ir nosaukts iemesls, un to var pārsūdzēt; kamēr apelācija ir atvērta, atkārtotu mēģinājumu nav.',
        ),
        blocks: [
          {
            kind: 'filter',
            label: x('Filter the registrations', 'Фильтр регистраций', 'Filtrēt reģistrācijas'),
            fields: [{ name: 'issuer', label: issuer, options: [['', anyOf], [ISSUERS[0], ISSUERS[0]], [ISSUERS[1], ISSUERS[1]]], value: '' }],
            said: x('{n} of {all} failed registrations shown', 'Показано несостоявшихся регистраций: {n} из {all}', 'Parādītas {n} no {all} neizdevušām reģistrācijām'),
            clear,
            none: {
              title: x('No registration of this issuer failed', 'У этого эмитента несостоявшихся регистраций нет', 'Šim emitentam neizdevušos reģistrāciju nav'),
              text: x(
                'Every agent this issuer vouches for is registered where it asked to be. Clear the filter to see the registrations of every issuer.',
                'Все агенты, за которых ручается этот эмитент, зарегистрированы там, где запрашивали. Сбросьте фильтр, чтобы увидеть регистрации всех эмитентов.',
                'Visi aģenti, par kuriem galvo šis emitents, ir reģistrēti tur, kur to lūdza. Notīriet filtru, lai redzētu visu emitentu reģistrācijas.',
              ),
              action: clear,
            },
          },
          {
            kind: 'table',
            caption: x('Failed registrations, newest first', 'Несостоявшиеся регистрации, сначала новые', 'Neizdevušās reģistrācijas, jaunākās vispirms'),
            head: [site, x('Agent', 'Агент', 'Aģents'), issuer, x('Reason', 'Причина', 'Iemesls'), x('Appeal', 'Апелляция', 'Apelācija')],
            rows: [
              failed('hotel', refused(), { text: x('File an appeal', 'Подать апелляцию', 'Iesniegt apelāciju'), href: w.to('file'), note: x('none filed', 'не подана', 'nav iesniegta') }),
              failed('forum', refused(), { text: x('In review', 'На рассмотрении', 'Tiek izskatīta'), href: w.to('appeal'), note: x(`filed ${eve('11:30')}`, `подана ${eve('11:30')}`, `iesniegta ${eve('11:30')}`) }),
              failed('shop', st(offText, 'open', x('the request did not reach the site', 'запрос не дошёл до сайта', 'pieprasījums vietni nesasniedza')), x('Nothing to appeal: tried again when the site is back', 'Обжаловать нечего: попытка повторится, когда сайт вернётся в сеть', 'Nav ko pārsūdzēt: mēģinājums tiks atkārtots, kad vietne atgriezīsies tīklā')),
            ],
          },
          o.demo,
        ],
        acts: { revocations: { text: x('Back to revocations', 'К отзывам доступа', 'Atpakaļ pie atsaukumiem'), kind: 'quiet' } },
      };
    },
    'appeal-linked': () => ({
      title: x('A late confirmation is appealed', 'Поздний ответ сайта обжалован', 'Vēls apstiprinājums ir pārsūdzēts'),
      crumb: APPEAL,
      frame,
      lead: x(
        `${SITES.shop.name} confirmed the end of access of ${agent.name} 14 minutes after the revocation, and the owner of the agent appealed that. Access stays ended while the appeal is reviewed.`,
        `${SITES.shop.name} подтвердил прекращение доступа ${agent.name} через 14 минут после отзыва, и владелец агента подал апелляцию. Пока её рассматривают, доступ остаётся прекращённым.`,
        `${SITES.shop.name} apstiprināja ${agent.name} piekļuves izbeigšanu 14 minūtes pēc atsaukuma, un aģenta īpašnieks iesniedza apelāciju. Kamēr to izskata, piekļuve paliek izbeigta.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Revoked', 'Отозван', 'Atsaukts'), o.at.revoked],
            [x('Confirmation due', 'Срок подтверждения', 'Apstiprinājuma termiņš'), dueAt],
            [SITES.shop.name, verified('12:14')],
            [x('Count', 'Счёт', 'Skaits'), x(`3 of ${REVOCATION.of} sites`, `3 из ${REVOCATION.of} сайтов`, `3 no ${REVOCATION.of} vietnēm`)],
            [x('Appeal', 'Апелляция', 'Apelācija'), [id(APPEAL), st(x('In review', 'На рассмотрении', 'Tiek izskatīta'), 'open'), x(`filed ${day('12:20')}`, `подана ${day('12:20')}`, `iesniegta ${day('12:20')}`)]],
            [x('Whom to notify', 'Кого уведомить', 'Kam paziņot'), x('Nobody: the appeal has its own reviewer', 'Никого: у апелляции есть свой рассматривающий', 'Nevienam: apelācijai ir savs izskatītājs')],
          ],
        },
      ],
      acts: { open: x('Open the appeal', 'Открыть апелляцию', 'Atvērt apelāciju'), back: toQueue },
    }),
    empty: () => ({
      title,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('Nothing is lagging', 'Отставаний нет', 'Kavējumu nav'),
          text: x(
            'This queue shows sites that have not confirmed a revocation, and registrations that failed. A row appears when a site has not confirmed 30 seconds after a revocation, or when a registration is refused or does not reach its site.',
            'В этой очереди — сайты, не подтвердившие отзыв доступа, и несостоявшиеся регистрации. Строка появляется, когда сайт не подтвердил отзыв через 30 секунд или когда регистрации отказано либо она не дошла до сайта.',
            'Šajā rindā ir vietnes, kas nav apstiprinājušas atsaukumu, un neizdevušās reģistrācijas. Rinda parādās, kad vietne 30 sekundes pēc atsaukuma to nav apstiprinājusi vai kad reģistrācija ir atteikta vai nav sasniegusi vietni.',
          ),
        },
      ],
    }),
  };
  return states[state]?.();
};

// A copy says when it was loaded: without a connection nothing on it can be checked.
export const loadedAt = (day: string, hm: string): Three => [
  `This copy was loaded on ${day} Dec 2026, ${hm} EET, before the connection was lost. Nothing is sent until the connection returns.`,
  `Эта копия загружена ${day} декабря 2026, ${hm} EET, до потери соединения. Пока соединение не вернётся, ничего не отправляется.`,
  `Šī kopija ielādēta 2026. gada ${day}. decembrī, ${hm} EET, pirms savienojuma zuduma. Līdz savienojums atgriežas, nekas netiek sūtīts.`,
];
export const d06a: Record<string, Entry> = {
  'D06-QUEUE': { build: queue, frame: 'console', nav: 'queue', base: 'all', noun: ['the queue of operations', 'очередь операций', 'operāciju rindu'], part: ['The delivery column', 'столбец доставки', 'piegādes kolonna'], says: { offline: loadedAt('29', '14:22') } },
  'D06-SEARCH': { build: search, frame: 'console', nav: 'queue', base: 'internal', noun: ['the search results', 'результаты поиска', 'meklēšanas rezultātus'], part: ['The matches by external ID', 'совпадения по внешнему ID', 'atbilstības pēc ārējā ID'], says: { offline: loadedAt('29', '14:22') } },
  'D06-OPERATION': { build: operation, frame: 'console', nav: 'queue', base: 'overview', noun: ['the operation', 'операцию', 'operāciju'], part: ['The delivery status', 'статус доставки', 'piegādes statuss'], says: { offline: loadedAt('29', '14:22') } },
  'D06-RECONCILE': { build: reconcile, frame: 'console', nav: 'queue', base: 'confirm', noun: ['the state of the source', 'состояние источника', 'avota stāvokli'], part: ['The last reading', 'последнее чтение', 'pēdējais nolasījums'], says: { offline: loadedAt('29', '14:15') } },
  'D06-REDELIVER': { build: redeliver, frame: 'console', nav: 'queue', base: 'detail', noun: ['the delivery', 'доставку', 'piegādi'], part: ['The list of attempts', 'список попыток', 'mēģinājumu saraksts'], says: { offline: loadedAt('29', '14:22') } },
  'D06-INVESTIGATE': { build: investigate, frame: 'console', nav: 'queue', base: 'open', noun: ['the investigation', 'расследование', 'izmeklēšanu'], part: ['The answers of those asked', 'ответы опрошенных', 'aptaujāto atbildes'], says: { offline: loadedAt('29', '14:22') } },
  'D06-COMPENSATE': { build: compensate, frame: 'console', nav: 'queue', base: 'eligible', noun: ['the compensations', 'компенсации', 'kompensācijas'], part: ['The limits per item', 'пределы по позициям', 'robežas pa pozīcijām'], says: { offline: loadedAt('29', '14:45') } },
  'D06-DISPUTE': { build: dispute, frame: 'console', nav: 'disputes', base: 'list', noun: ['the disputes', 'споры', 'strīdus'], part: ['The ages of the disputes', 'давность споров', 'strīdu vecums'], says: { offline: loadedAt('29', '15:06') } },
  'D06-REVOCATIONS': { build: revocations, frame: 'console', nav: 'revocations', base: 'queue', noun: ['the revocation queue', 'очередь отзыва доступа', 'atsaukumu rindu'], part: ['The state of one site', 'состояние одного сайта', 'vienas vietnes stāvoklis'], says: { offline: loadedAt('30', '12:07') } },
};
