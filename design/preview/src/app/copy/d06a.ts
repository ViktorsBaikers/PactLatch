// D06, the operator's working day: the queue of operations, search, one operation, re-reading the source, redelivery, investigation,
// compensation, disputes and the queue of revocations. Every operation, amount, address and moment is fictional.
import { DELTA, SITES, agent, money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Row, type Tone } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import { at } from '../wire';
import { PEOPLE, TRACE, standard as words, when } from './common';
import { axes, deal, mark, type State } from './deal';
import { IDS, OPS_IDS, POLICY, REVOCATION, SERVICES, STAFF, ops } from './ops';

// What ops.ts does not name: more operations of the queue with what their services call them, the linked operations, the late Stores desk
// issue, digests and disputes. The clock of every page is o.at.now, 29 Dec 2026, 14:10 EET: the flight was booked the day before at 10:12 EET,
// its recipient is isolated since 28 Dec 2026, 16:20 EET, and the operation with a wrong charge is another booking, accepted today at 13:08 EET.
const X = {
  unknown: 'op_4c8a1e6d',
  unknownRequest: 'req_LA-88267',
  unknownBooking: 'LA9TR4',
  unknownTotal: 18400,
  sent: 'op_5d2e9b7a',
  sentRequest: 'req_st_5534',
  charged: 'op_1d6e3f9c',
  chargedRequest: 'req_LA-88241',
  chargedBooking: 'LA5WN8',
  chargedGroup: 'grp_8w4c1n',
  chargedAgreed: 17400,
  asked: 'op_7b3f8d15',
  erp: 'op_3a9c2f6b',
  relinked: 'op_2b7d4e20',
  refund: 'op_1d6e3f9d',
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
};
// The two issuers the organization trusts: PactLatch and its own.
const ISSUERS = ['pactlatch.example', 'id.fernhill.example'];
// The rights the inventory names for these screens.
const RIGHT = { reconcile: 'operations.reconcile', redeliver: 'deliveries.redeliver', compensate: 'compensations.request' };

type Rows = [string, Cell | Cell[]][];
type Table = Extract<Block, { kind: 'table' }>;
type Svc = keyof typeof SERVICES;
interface Op {
  id: string;
  svc: Svc;
  // Minutes since the operation was accepted, counted from 14:10 EET.
  min: number;
  action: State;
  check: State;
  delivery: State;
  group: State;
  // The word of the worklist the row belongs to, under its action.
  flag?: string;
}

const kit = (locale: Locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const o = ops(locale);
  const m = (minor: number) => money(minor, locale);
  const id = (text: string): Cell => ({ text, code: true });
  const st = (text: string, tone: Tone, note?: string): Cell => ({ text, tone, note });
  // Moments the fixtures do not name: of 29 Dec 2026 and of the day before.
  const day = (hm: string) => x(`29 Dec 2026, ${hm} EET`, `29 декабря 2026, ${hm} EET`, `2026. gada 29. decembrī, ${hm} EET`);
  const eve = (hm: string) => x(`28 Dec 2026, ${hm} EET`, `28 декабря 2026, ${hm} EET`, `2026. gada 28. decembrī, ${hm} EET`);
  const inMin = (n: number) => x(`in ${n} min`, `через ${n} мин`, `pēc ${n} min`);
  const hidden: Cell = { text: x('Masked', 'Скрыто', 'Maskēts'), withheld: true };
  const held = m(X.unknownTotal);
  return {
    x,
    d,
    o,
    id,
    st,
    day,
    eve,
    inMin,
    hidden,
    frame: o.frame(STAFF.operator),
    pay: d.stages.record.payment,
    // The booking whose outcome is not known yet: what was approved for it.
    held,
    // The booking with a wrong charge: approved, charged above it, and the difference.
    agreed: m(X.chargedAgreed),
    charged: m(X.chargedAgreed + DELTA),
    over: m(DELTA),
    // The two items of the group that booking belongs to.
    trip: { out: x('Flight Riga to Oslo', 'Рейс Рига — Осло', 'Lidojums Rīga–Oslo'), back: x('Flight Oslo to Riga', 'Рейс Осло — Рига', 'Lidojums Oslo–Rīga') },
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
      afterRequest: x('A reading made after 14:04 EET', 'Чтение, сделанное после 14:04 EET', 'Nolasījums, kas veikts pēc plkst. 14:04 EET'),
      right: x('Right needed', 'Нужное право', 'Vajadzīgās tiesības'),
      giver: x('Who can give it', 'Кто может выдать', 'Kas var piešķirt'),
      admin: x(`An administrator of the organization, such as ${STAFF.admin}`, `Администратор организации, например ${STAFF.admin}`, `Organizācijas administrators, piemēram, ${STAFF.admin}`),
      noAck: x('200 without the ACK contract', '200 без контракта ACK', '200 bez ACK līguma'),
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

// The first ten operations of the queue, newest first: two whose outcome is not established, the booking with a wrong charge, the two requests
// for the last seat, the late Stores desk issue, an older investigation, and the day before: an undelivered receipt, the flight and the hotel.
const book = (locale: Locale) => {
  const { x, d, L } = kit(locale);
  const age = (min: number) => {
    const h = Math.floor(min / 60);
    const days = Math.floor(min / 1440);
    return min < 60 ? x(`${min} min`, `${min} мин`, `${min} min`) : min < 1440 ? x(`${h} h`, `${h} ч`, `${h} h`) : x(`${days} d`, `${days} дн.`, `${days} d.`);
  };
  const all: Op[] = [
    { id: X.unknown, svc: 'air', min: 6, action: d.action.indeterminate, check: d.check.pending, delivery: d.delivery.pending, group: d.group.none },
    { id: X.sent, svc: 'stores', min: 14, action: d.action.pending_verification, check: d.check.pending, delivery: d.delivery.pending, group: d.group.none },
    { id: X.charged, svc: 'air', min: 62, action: d.action.committed, check: d.check.mismatch, delivery: d.delivery.acknowledged, group: d.group.needs_attention },
    { id: OPS_IDS.seatA, svc: 'air', min: 90, action: d.action.committed, check: d.check.match, delivery: d.delivery.acknowledged, group: d.group.none },
    { id: OPS_IDS.seatB, svc: 'air', min: 90, action: d.action.sold_out, check: d.check.none, delivery: d.delivery.acknowledged, group: d.group.none },
    {
      id: OPS_IDS.storesLate,
      svc: 'stores',
      min: 90,
      action: d.action.investigating,
      check: d.check.unknown,
      delivery: d.delivery.pending,
      group: d.group.none,
      flag: x('reconciliation overdue by 1 h', 'сверка просрочена на 1 ч', 'salīdzināšana kavēta par 1 h'),
    },
    { id: X.asked, svc: 'air', min: 200, action: d.action.investigating, check: d.check.unknown, delivery: d.delivery.pending, group: d.group.none },
    { id: X.erp, svc: 'stores', min: 1600, action: d.action.committed, check: d.check.match, delivery: d.delivery.dead_letter, group: d.group.none },
    { id: IDS.operation, svc: 'air', min: 1678, action: d.action.committed, check: d.check.match, delivery: d.delivery.dead_letter, group: d.group.partial },
    {
      id: OPS_IDS.hotel,
      svc: 'hotel',
      min: 1678,
      action: d.action.review,
      check: d.check.none,
      delivery: d.delivery.acknowledged,
      group: d.group.partial,
      flag: x('in review', 'на пересмотре', 'pārskatīšanā'),
    },
  ];
  const head = [L.operation, d.axes.action, d.axes.check, d.axes.delivery, d.axes.group];
  const row = (op: Op, href?: string): Row => ({
    cells: [
      { text: op.id, href, note: `${SERVICES[op.svc].name}, ${age(op.min)}` },
      { text: op.action.text, tone: op.action.tone, note: op.flag },
      mark(op.check),
      mark(op.delivery),
      op.group.code === d.group.none.code ? L.none : mark(op.group),
    ],
    keys: { service: op.svc, action: op.action.code, delivery: op.delivery.code, group: op.group.code },
  });
  const table = (caption: string, list: Op[], href?: string, pager?: Table['pager']): Block => ({ kind: 'table', caption, head, rows: list.map((op) => row(op, href)), pager });
  const by = (id: string) => all.find((op) => op.id === id)!;
  return { all, head, row, table, by };
};

const queue: AppBuild = (state, locale, w) => {
  const { x, d, o, frame } = kit(locale);
  const b = book(locale);
  const title = x('Operations queue', 'Очередь операций', 'Operāciju rinda');
  const names = {
    review: x('Review queue', 'Очередь пересмотра', 'Pārskatīšanas rinda'),
    overdue: x('Overdue reconciliation', 'Сверка просрочена', 'Kavēta salīdzināšana'),
    partial: x('Groups with partial results', 'Группы с частичным результатом', 'Grupas ar daļēju rezultātu'),
    investigating: x('Investigations', 'Расследования', 'Izmeklēšanas'),
    dead: x('Undelivered receipts', 'Недоставленные квитанции', 'Nepiegādātās kvītis'),
  };
  const anyOf = x('All', 'Все', 'Visi');
  const pick = (list: State[]): [string, string][] => [['', anyOf], ...list.map((each): [string, string] => [each.code, each.text])];
  const sift = (chosen: Record<string, string>, clear: string): Block => {
    const link = { text: x('Clear filters', 'Сбросить фильтры', 'Notīrīt filtrus'), href: clear };
    return {
      kind: 'filter',
      cols: 'four',
      label: x('Filter the operations', 'Фильтр операций', 'Filtrēt operācijas'),
      fields: [
        { name: 'service', label: x('Service', 'Сервис', 'Pakalpojums'), options: [['', anyOf], ['stores', SERVICES.stores.name], ['air', SERVICES.air.name], ['hotel', SERVICES.hotel.name]], value: chosen.service },
        { name: 'action', label: d.axes.action, options: pick([d.action.committed, d.action.indeterminate, d.action.pending_verification, d.action.investigating, d.action.review, d.action.sold_out]), value: chosen.action },
        { name: 'delivery', label: d.axes.delivery, options: pick([d.delivery.acknowledged, d.delivery.pending, d.delivery.dead_letter]), value: chosen.delivery },
        { name: 'group', label: d.axes.group, options: pick([d.group.none, d.group.partial, d.group.needs_attention]), value: chosen.group },
      ],
      said: x('{n} of the {all} rows on this page match', 'Подходит строк: {n} из {all} на этой странице', 'Atbilst {n} no {all} šīs lapas rindām'),
      clear: link,
      none: {
        title: x('Nothing matches the filters', 'Под фильтры ничего не подходит', 'Filtriem nekas neatbilst'),
        text: x(
          'No operation of this environment is in this combination of service and states. Clear the filters to see the whole queue.',
          'В этой среде нет операций с таким сочетанием сервиса и состояний. Сбросьте фильтры, чтобы увидеть всю очередь.',
          'Šajā vidē nav operāciju ar šādu pakalpojuma un stāvokļu kombināciju. Notīriet filtrus, lai redzētu visu rindu.',
        ),
        action: link,
      },
    };
  };
  const named = x('Operations, newest first', 'Операции, сначала новые', 'Operācijas, jaunākās vispirms');
  const kept = { service: 'air', action: d.action.committed.code };
  // One worklist: the same table with fewer rows, and the way back to all of them.
  const view = (name: string, lead: string, rows: Row[], caption: string): AppSpec => ({
    title: name,
    frame,
    lead,
    blocks: [{ kind: 'table', caption, head: b.head, rows }, o.demo],
    extra: [{ text: x('All operations', 'Все операции', 'Visas operācijas'), href: w.state('all'), kind: 'quiet' }],
  });
  const states: Record<string, () => AppSpec> = {
    all: () => ({
      title,
      frame,
      lead: x(
        'One row is one operation. Its action, its fact check, its delivery and its group are four separate facts.',
        'Одна строка — одна операция. Действие, проверка фактов, доставка и группа — четыре отдельных факта.',
        'Viena rinda ir viena operācija. Darbība, faktu pārbaude, piegāde un grupa ir četri atsevišķi fakti.',
      ),
      actsAt: 'head',
      acts: { search: x('Search by ID', 'Найти по ID', 'Meklēt pēc ID'), filter: { text: x('Done at Linnet Air', 'Выполнено у Linnet Air', 'Izpildīts pie Linnet Air'), kind: 'quiet' } },
      blocks: [
        { kind: 'head', text: x('Needs an operator now', 'Сейчас нужен оператор', 'Tagad vajadzīgs operators') },
        {
          kind: 'facts',
          rows: [
            [names.review, { text: x('1 operation', '1 операция', '1 operācija'), href: w.state('review') }],
            [names.overdue, { text: x('1 operation', '1 операция', '1 operācija'), href: w.state('overdue') }],
            [names.partial, { text: x('1 group, 2 operations', '1 группа, 2 операции', '1 grupa, 2 operācijas'), href: w.state('partial-groups') }],
            [names.investigating, { text: x('2 operations', '2 операции', '2 operācijas'), href: w.state('investigating') }],
            [names.dead, { text: x('2 receipts', '2 квитанции', '2 kvītis'), href: w.state('dead-letter') }],
          ],
        },
        sift({}, w.state('all')),
        b.table(
          x('Operations, newest first. Under each identifier: the service and the age.', 'Операции, сначала новые. Под идентификатором — сервис и давность.', 'Operācijas, jaunākās vispirms. Zem identifikatora: pakalpojums un vecums.'),
          b.all,
          w.to('open'),
          {
            label: x('Pages', 'Страницы', 'Lapas'),
            said: x('Rows 1 to 10 of 1,284', 'Строки 1–10 из 1 284', 'Rindas 1.–10. no 1 284'),
            next: { text: x('Next 10', 'Следующие 10', 'Nākamās 10'), href: w.state('all') },
          },
        ),
        o.demo,
      ],
    }),
    review: () =>
      view(
        names.review,
        x(
          'The terms of this operation changed before anything was sent, so nothing was done and the earlier consent no longer applies. A row opens the operation; a new attempt is a linked new operation with its own decision.',
          'Условия этой операции изменились до отправки: ничего не сделано, и прежнее согласие больше не действует. Строка открывает операцию; новая попытка — это связанная новая операция со своим решением.',
          'Šīs operācijas noteikumi mainījās pirms nosūtīšanas, tāpēc nekas nav izdarīts un iepriekšējā piekrišana vairs nav spēkā. Rinda atver operāciju; jauns mēģinājums ir saistīta jauna operācija ar savu lēmumu.',
        ),
        [b.row(b.by(OPS_IDS.hotel), w.to('open'))],
        x('1 operation in review', '1 операция на пересмотре', '1 operācija pārskatīšanā'),
      ),
    overdue: () =>
      view(
        names.overdue,
        x(
          'The reconciliation deadline of this operation passed 1 h ago, so it moved to investigation, and nobody has asked for the missing fact yet. A row opens the operation. Until a fact arrives the outcome is unknown, which is neither a refusal nor a success.',
          'Срок сверки этой операции истёк 1 ч назад, поэтому она перешла в расследование, но недостающий факт ещё никто не запросил. Строка открывает операцию. Пока факта нет, исход неизвестен, а это не отказ и не успех.',
          'Šīs operācijas salīdzināšanas termiņš beidzās pirms 1 h, tāpēc tā pārgāja izmeklēšanā, taču trūkstošo faktu vēl neviens nav pieprasījis. Rinda atver operāciju. Kamēr fakta nav, iznākums nav zināms, un tas nav ne atteikums, ne veiksme.',
        ),
        [b.row(b.by(OPS_IDS.storesLate), w.to('open'))],
        x('1 operation past its deadline', '1 операция с истёкшим сроком', '1 operācija ar beigušos termiņu'),
      ),
    'partial-groups': () =>
      view(
        names.partial,
        x(
          'These operations belong to one group in which one item is done and another is not. A row opens the item with its own state: the done item stays done, and the group is never run again as a whole.',
          'Эти операции входят в одну группу, где одна позиция выполнена, а другая нет. Строка открывает позицию с её собственным состоянием: выполненная позиция остаётся выполненной, и группа целиком повторно не запускается.',
          'Šīs operācijas ietilpst vienā grupā, kurā viena pozīcija ir izpildīta, bet otra nav. Rinda atver pozīciju ar tās stāvokli: izpildītā pozīcija paliek izpildīta, un grupa kopumā nekad netiek palaista atkārtoti.',
        ),
        [b.row(b.by(IDS.operation), w.to('open')), b.row(b.by(OPS_IDS.hotel), w.to('open'))],
        x(`1 group, ${IDS.group}: 2 operations`, `1 группа, ${IDS.group}: 2 операции`, `1 grupa, ${IDS.group}: 2 operācijas`),
      ),
    investigating: () =>
      view(
        names.investigating,
        x(
          'The outcome of these operations is unknown and was not read from the source in time. A row opens the investigation: what is known, what is missing and who was asked.',
          'Исход этих операций неизвестен, и прочитать его из источника в срок не удалось. Строка открывает расследование: что известно, чего не хватает и кого уже спросили.',
          'Šo operāciju iznākums nav zināms, un no avota to laikā nolasīt neizdevās. Rinda atver izmeklēšanu: kas ir zināms, kā trūkst un kam jau ir jautāts.',
        ),
        [b.row(b.by(OPS_IDS.storesLate), w.to('open')), b.row(b.by(X.asked), w.to('open'))],
        x('2 operations under investigation', '2 операции в расследовании', '2 operācijas izmeklēšanā'),
      ),
    'dead-letter': () =>
      view(
        names.dead,
        x(
          'The action of these operations is done; only their receipts did not reach a recipient. A row opens the delivery of the receipt of that operation: its attempts, the last error and the resend. The order is never run again.',
          'Действие этих операций выполнено; до получателя не дошли только квитанции. Строка открывает доставку квитанции этой операции: попытки, последнюю ошибку и повторную отправку. Заказ заново не выполняется.',
          'Šo operāciju darbība ir izpildīta; saņēmēju nav sasniegušas tikai kvītis. Rinda atver šīs operācijas kvīts piegādi: mēģinājumus, pēdējo kļūdu un atkārtoto sūtīšanu. Pasūtījums netiek izpildīts vēlreiz.',
        ),
        [b.row(b.by(X.erp), w.to('open')), b.row(b.by(IDS.operation), w.to('open'))],
        x('2 undelivered receipts', '2 недоставленные квитанции', '2 nepiegādātas kvītis'),
      ),
    filtered: () => ({
      title,
      frame,
      lead: x(
        'The filters are part of the address, so a copied link opens the same list. Coming back from an operation returns you to the row you opened.',
        'Фильтры входят в адрес страницы: скопированная ссылка открывает тот же список. Вернувшись из операции, вы попадаете на строку, которую открывали.',
        'Filtri ir daļa no adreses, tāpēc nokopēta saite atver to pašu sarakstu. Atgriežoties no operācijas, jūs nonākat rindā, kuru atvērāt.',
      ),
      blocks: [
        sift(kept, w.to('clear')),
        b.table(named, b.all, w.to('open')),
        { kind: 'facts', rows: [[x('Address of this list', 'Адрес этого списка', 'Šī saraksta adrese'), { text: `${w.path}?service=${kept.service}&action=${kept.action}`, code: true }]] },
        o.demo,
      ],
    }),
    'filtered-empty': () => ({ title, frame, blocks: [sift({ service: 'hotel', delivery: d.delivery.dead_letter.code }, w.to('clear')), b.table(named, b.all)] }),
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
    }),
    reopen: () => ({
      title,
      frame,
      top: [
        {
          kind: 'notice',
          title: x('You are back where you left', 'Вы вернулись туда, где были', 'Jūs esat atpakaļ turpat, kur bijāt'),
          text: x(
            `The filters and the scroll position are restored. The focus is on the row of ${IDS.operation}, the operation you opened.`,
            `Фильтры и положение прокрутки восстановлены. Фокус стоит на строке ${IDS.operation} — операции, которую вы открывали.`,
            `Filtri un ritināšanas vieta ir atjaunoti. Fokuss ir rindā ${IDS.operation}: operācijā, kuru atvērāt.`,
          ),
        },
      ],
      blocks: [sift(kept, w.state('all')), b.table(named, b.all, w.to('open')), o.demo],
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
      blocks: [ask(IDS.operation, 'internal'), { kind: 'table', caption: x('1 match, by internal ID', '1 совпадение, по внутреннему ID', '1 atbilstība, pēc iekšējā ID'), head: b.head, rows: [b.row(b.by(IDS.operation), w.to('open'))] }, o.demo],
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
          rows: [b.row(b.by(X.erp), w.to('open')), b.row(b.by(OPS_IDS.hotel), w.to('open'))],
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
  const { x, d, o, id, st, day, eve, inMin, hidden, frame, pay, agreed, charged, over, trip, L, A } = kit(locale);
  const stores = SERVICES.stores.name;
  const flight = { title: x('Flight booking at Linnet Air', 'Бронирование рейса у Linnet Air', 'Lidojuma rezervācija pie Linnet Air'), crumb: IDS.operation, frame };
  const matched = x(
    `Booking ${IDS.booking} exists at Linnet Air and matches what was approved. The receipt reached one of its two recipients.`,
    `Бронь ${IDS.booking} у Linnet Air существует и совпадает с одобренным. Квитанция дошла до одного из двух получателей.`,
    `Rezervācija ${IDS.booking} pie Linnet Air pastāv un atbilst apstiprinātajam. Kvīts sasniedza vienu no diviem saņēmējiem.`,
  );
  const done = { action: d.action.committed, check: d.check.match, delivery: d.delivery.dead_letter, group: d.group.partial };
  const disputed = { action: d.action.committed, check: d.check.mismatch, delivery: d.delivery.acknowledged, group: d.group.needs_attention };
  // The record of the flight as an operator reads it: acceptance, facts, discrepancies and the acknowledgement of the receipt.
  const record = (show: boolean): Block => ({
    kind: 'parts',
    items: [
      {
        title: x('Acceptance', 'Принятие', 'Pieņemšana'),
        status: st(x('Accepted', 'Принята', 'Pieņemta'), 'held'),
        rows: [
          [d.axes.action, [id(SERVICES.air.action), x(`manifest version ${SERVICES.air.manifest}`, `манифест версии ${SERVICES.air.manifest}`, `manifesta versija ${SERVICES.air.manifest}`)]],
          [x('Approved', 'Одобрено', 'Apstiprināts'), [d.now, eve('10:12')]],
          [x('Policy', 'Политика', 'Politika'), x(`${POLICY.name}, version ${POLICY.published}`, `${POLICY.name}, версия ${POLICY.published}`, `${POLICY.name}, versija ${POLICY.published}`)],
          [L.sent, [eve('10:12'), id(IDS.request)]],
        ],
      },
      {
        title: d.axes.check,
        status: mark(d.check.match),
        by: x(`Read from: ${d.stages.record.booking}`, `Прочитано из: ${d.stages.record.booking}`, `Nolasīts no: ${d.stages.record.booking}`),
        rows: [
          [L.booking, [id(IDS.booking), eve('10:13')]],
          [d.c.terms.total, d.now],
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
        title: x('Acknowledgement of the receipt', 'Подтверждение квитанции', 'Kvīts apstiprinājums'),
        status: mark(d.delivery.dead_letter),
        rows: [
          [L.receipt, id(IDS.receipt)],
          [x('First recipient', 'Первый получатель', 'Pirmais saņēmējs'), [id(OPS_IDS.recipientOk), mark(d.delivery.acknowledged), eve('10:13')]],
          [x('Second recipient', 'Второй получатель', 'Otrais saņēmējs'), [id(OPS_IDS.recipientBad), mark(d.delivery.dead_letter), L.noAck, x(`5 attempts, the last ${eve('16:20')}`, `5 попыток, последняя ${eve('16:20')}`, `5 mēģinājumi, pēdējais ${eve('16:20')}`)]],
        ],
      },
    ],
  });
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
          title: x('One receipt is undelivered', 'Одна квитанция не доставлена', 'Viena kvīts nav piegādāta'),
          text: x(
            'The booking needs nothing. Open the receipt to see where it was delivered and where it was not. A resend sends the same receipt and never runs the order again.',
            'С бронью ничего делать не нужно. Откройте квитанцию, чтобы увидеть, куда она доставлена, а куда нет. При повторной отправке уходит та же квитанция, заказ заново не выполняется.',
            'Ar rezervāciju nekas nav jādara. Atveriet kvīti, lai redzētu, kur tā ir piegādāta un kur nav. Atkārtoti tiek sūtīta tā pati kvīts, un pasūtījums netiek izpildīts vēlreiz.',
          ),
        },
        // The one primary of the page stands under its notice: the inventory lists this action third.
        { kind: 'acts', links: [w.link('receipt', x('Open the receipt', 'Открыть квитанцию', 'Atvērt kvīti'), 'primary')] },
      ],
      blocks: [
        record(false),
        {
          kind: 'text',
          text: x(
            'Two values are masked: the passenger name and the payment card. Unmasking needs its own right and a reason, and the view is recorded.',
            'Два значения скрыты: имя пассажира и платёжная карта. Чтобы раскрыть их, нужны отдельное право и причина, а просмотр записывается.',
            'Divas vērtības ir maskētas: pasažiera vārds un maksājumu karte. Atklāšanai vajag atsevišķas tiesības un iemeslu, un skatījums tiek ierakstīts.',
          ),
        },
        { kind: 'acts', links: [w.link('unmask', x('Unmask the values', 'Раскрыть значения', 'Atklāt vērtības'), 'quiet')] },
      ],
      acts: {
        reconcile: { text: A.reread, kind: 'quiet' },
        history: { text: x('Open the history', 'Открыть историю', 'Atvērt vēsturi'), kind: 'plain' },
        export: { text: x('Export', 'Экспортировать', 'Eksportēt'), kind: 'plain' },
        dispute: { text: x('See disputes', 'Открыть споры', 'Skatīt strīdus'), kind: 'plain' },
      },
      extra: [{ text: x('New linked operation', 'Связанная новая операция', 'Saistīta jauna operācija'), href: w.state('new-version'), kind: 'plain' }],
    }),
    item: () => ({
      title: x('Item of a group: the flight', 'Позиция группы: рейс', 'Grupas pozīcija: lidojums'),
      crumb: IDS.operation,
      frame,
      lead: x(
        `This operation is item 1 of 2 of the group ${IDS.group}. It is done on its own; the hotel item is in review and changes nothing here.`,
        `Эта операция — позиция 1 из 2 в группе ${IDS.group}. Она выполнена сама по себе; позиция отеля на пересмотре и здесь ничего не меняет.`,
        `Šī operācija ir 1. pozīcija no 2 grupā ${IDS.group}. Tā ir izpildīta pati par sevi; viesnīcas pozīcija ir pārskatīšanā un šeit neko nemaina.`,
      ),
      marks: axes(d, done),
      blocks: [
        {
          kind: 'table',
          caption: items,
          head: [L.item, L.service, d.axes.action, d.axes.check],
          rows: [
            { cells: [{ text: d.items.flight, note: x('this item', 'эта позиция', 'šī pozīcija') }, SERVICES.air.name, mark(d.action.committed), mark(d.check.match)] },
            { cells: [d.items.hotel, SERVICES.hotel.name, mark(d.action.review), mark(d.check.none)] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [L.booking, id(IDS.booking)],
            [L.request, id(IDS.request)],
            [x('Mode', 'Режим', 'Režīms'), x('Partial: items may complete apart', 'Частичный: позиции могут завершаться по отдельности', 'Daļējs: pozīcijas var pabeigt atsevišķi')],
            [x('The whole group', 'Вся группа', 'Visa grupa'), x('Is never run again', 'Никогда не выполняется повторно', 'Nekad netiek izpildīta atkārtoti')],
          ],
        },
      ],
      acts: { reconcile: { text: A.reread, kind: 'quiet' }, diff: { text: x('See the difference', 'Показать расхождение', 'Skatīt atšķirību'), kind: 'quiet' } },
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
          [L.right, x('Reading sensitive data: a right of its own, beside reading operations', 'Чтение чувствительных данных: отдельное право, помимо чтения операций', 'Sensitīvu datu lasīšana: atsevišķas tiesības līdzās operāciju lasīšanai')],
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
            `The view is recorded: ${STAFF.operator}, ${day('14:10')}, with the reason you gave. Leaving this page masks the values again, and copies made from here stay masked.`,
            `Просмотр записан: ${STAFF.operator}, ${day('14:10')}, с указанной вами причиной. Когда вы уйдёте со страницы, значения снова будут скрыты, а копии отсюда остаются с маской.`,
            `Skatījums ir ierakstīts: ${STAFF.operator}, ${day('14:10')}, ar jūsu norādīto iemeslu. Aizejot no lapas, vērtības atkal tiek maskētas, un no šejienes veiktās kopijas paliek maskētas.`,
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
            [L.right, x('Reading sensitive data, given apart from reading operations', 'Чтение чувствительных данных; выдаётся отдельно от чтения операций', 'Sensitīvu datu lasīšana; tiek piešķirta atsevišķi no operāciju lasīšanas')],
            [L.giver, L.admin],
          ],
        },
      ],
      acts: { back: { text: A.toOperation, kind: 'quiet' } },
    }),
    mismatch: () => ({
      title: x('Done, with a mismatch', 'Выполнено, но с расхождением', 'Izpildīts, taču ar atšķirību'),
      crumb: X.charged,
      frame,
      lead: x(
        `Booking ${X.chargedBooking} exists at Linnet Air. Its payment record shows a charge of ${charged}, and ${agreed} was approved.`,
        `Бронь ${X.chargedBooking} у Linnet Air существует. Платёжная запись показывает списание ${charged}, а одобрено было ${agreed}.`,
        `Rezervācija ${X.chargedBooking} pie Linnet Air pastāv. Maksājumu ieraksts rāda maksājumu ${charged}, bet apstiprināti bija ${agreed}.`,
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
            { term: L.booking, both: id(X.chargedBooking) },
            { term: x('Charge', 'Списание', 'Maksājums'), a: agreed, b: charged, changed: true, why: x(`Read from ${pay}, ${day('13:09')}`, `Прочитано ${day('13:09')}: ${pay}`, `Nolasīts ${day('13:09')}: ${pay}`) },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [L.incident, [st(L.open, 'alert'), day('13:09')]],
            [x('Difference', 'Разница', 'Starpība'), money(DELTA, locale, true)],
            [x('Repeat command', 'Повторная команда', 'Atkārtota komanda'), x('None: the effect already happened', 'Нет: эффект уже наступил', 'Nav: ietekme jau ir notikusi')],
            [d.axes.group, [id(X.chargedGroup), x('item 1 of 2; the return flight is done and its facts are as agreed', 'позиция 1 из 2; обратный рейс выполнен, его факты соответствуют согласованному', '1. pozīcija no 2; atpakaļceļa lidojums ir izpildīts, un tā fakti atbilst saskaņotajam')]],
          ],
        },
      ],
      acts: { dispute: { text: x('Open the dispute', 'Открыть спор', 'Atvērt strīdu'), kind: 'primary' }, compensate: { text: A.compensations, kind: 'quiet' } },
    }),
    indeterminate: () => ({
      title: x('Outcome unknown', 'Исход неизвестен', 'Iznākums nav zināms'),
      crumb: X.unknown,
      frame,
      lead: x(
        'The request went to Linnet Air at 14:04 EET, 6 min ago, and no answer came back. Whether a booking exists is not known.',
        'Запрос ушёл в Linnet Air в 14:04 EET, 6 мин назад, ответ не пришёл. Есть ли бронь, неизвестно.',
        'Pieprasījums aizgāja uz Linnet Air plkst. 14:04 EET, pirms 6 min, un atbilde nepienāca. Vai rezervācija pastāv, nav zināms.',
      ),
      marks: axes(d, { action: d.action.indeterminate, check: d.check.pending, delivery: d.delivery.pending }),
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
            [L.sent, [day('14:04'), id(X.unknownRequest)]],
            [L.answer, x('None: the connection closed after sending', 'Нет: соединение закрылось после отправки', 'Nav: savienojums aizvērās pēc nosūtīšanas')],
            [L.reserve, L.reserved],
            [L.deadline, [day('14:34'), inMin(24)]],
            [x('After the deadline', 'После срока', 'Pēc termiņa'), x('The operation moves to investigation', 'Операция переходит в расследование', 'Operācija pāriet izmeklēšanā')],
          ],
        },
      ],
      acts: { reconcile: A.reread },
    }),
    'pending-verification': () => ({
      title: x('Sent, readback not current', 'Отправлено, чтение ещё не актуально', 'Nosūtīts, nolasījums vēl nav aktuāls'),
      crumb: X.sent,
      frame,
      lead: x(
        `${stores} accepted the request at 13:56 EET, 14 min ago. Its last stock reading was made a minute earlier, so it proves nothing yet.`,
        `Сервис ${stores} принял запрос в 13:56 EET, 14 мин назад. Последнее чтение его остатков сделано минутой раньше и пока ничего не доказывает.`,
        `${stores} pieņēma pieprasījumu plkst. 13:56 EET, pirms 14 min. Pēdējais tā atlikumu nolasījums ir veikts minūti agrāk un vēl neko nepierāda.`,
      ),
      marks: axes(d, { action: d.action.pending_verification, check: d.check.pending, delivery: d.delivery.pending }),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Request accepted', 'Запрос принят', 'Pieprasījums pieņemts'), [id(X.sentRequest), day('13:56')]],
            [L.lastReading, [day('13:55'), x(`stock of ${stores}`, `остатки ${stores}`, `${stores} atlikumi`)]],
            [L.needed, x('A reading made after 13:56 EET', 'Чтение, сделанное после 13:56 EET', 'Nolasījums, kas veikts pēc plkst. 13:56 EET')],
            [L.nextReading, [day('14:11'), inMin(1)]],
            [L.reserve, x('The unit stays reserved until the outcome is proven', 'Единица остаётся в резерве, пока исход не доказан', 'Vienība paliek rezervēta, līdz iznākums ir pierādīts')],
            [L.deadline, [day('14:26'), inMin(16)]],
          ],
        },
      ],
      acts: { reconcile: A.reread },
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
      crumb: X.chargedGroup,
      frame,
      lead: x(
        `The refund of ${over} by Linnet Air was sent and is not confirmed. The booking stays done, with its mismatch, and the incident stays open.`,
        `Возврат ${over} от Linnet Air отправлен, но не подтверждён. Бронь остаётся выполненной, с расхождением, а инцидент — открытым.`,
        `Linnet Air atmaksa ${over} ir nosūtīta, taču nav apstiprināta. Rezervācija paliek izpildīta, ar atšķirību, un incidents paliek atvērts.`,
      ),
      marks: axes(d, disputed),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [L.operation, [id(X.charged), trip.out]],
            [L.compensation, [st(x('Not confirmed', 'Не подтверждена', 'Nav apstiprināta'), 'alert'), id(X.refund), x('checked 14:09 EET', 'проверено в 14:09 EET', 'pārbaudīts 14:09 EET')]],
            [L.incident, [st(L.open, 'alert'), day('13:09')]],
            [L.again, L.nothing],
          ],
        },
      ],
      acts: { open: x('Open the compensation', 'Открыть компенсацию', 'Atvērt kompensāciju') },
    }),
    'new-version': () => ({
      title: x('New operation for open items', 'Новая операция для нерешённого', 'Jauna operācija neatrisinātajam'),
      crumb: IDS.group,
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
            { cells: [d.items.flight, mark(d.action.committed), x('No: done, stays as it is', 'Нет: выполнена, остаётся как есть', 'Nē: izpildīta, paliek kā ir')] },
            { cells: [d.items.hotel, mark(d.action.review), x('Yes, at the terms of now', 'Да, на нынешних условиях', 'Jā, ar pašreizējiem noteikumiem')] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [L.linked, id(OPS_IDS.hotel)],
            [x('Old attempt', 'Прежняя попытка', 'Iepriekšējais mēģinājums'), x('Stays closed: terms changed, nothing done', 'Остаётся закрытой: условия изменились, ничего не сделано', 'Paliek slēgts: noteikumi mainījās, nekas nav izdarīts')],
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
            [L.fresh, [id(X.relinked), day('14:10')]],
            [L.linked, id(OPS_IDS.hotel)],
            [d.items.flight, x('Not touched: done, in the earlier operation', 'Не затронут: выполнен в прежней операции', 'Nav skarts: izpildīts iepriekšējā operācijā')],
          ],
        },
      ],
      acts: { back: { text: A.toOperation, kind: 'quiet' } },
    }),
    // Drawn here because the build takes this state for one whose outcome is not known: an old reading is shown without rings and without the words of a done action.
    stale: () => {
      const t = words(locale);
      const then = (was: State) => x(`${was.text}, as read at ${when(locale).earlier}`, `${was.text} — по чтению от ${when(locale).earlier}`, `${was.text}, pēc nolasījuma ${when(locale).earlier}`);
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
              [d.axes.delivery, then(d.delivery.dead_letter)],
              [d.axes.group, then(d.group.partial)],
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
  const { x, d, o, id, day, inMin, frame, held, L, A } = kit(locale);
  const title = A.reread;
  const source = d.stages.record.booking;
  const open = { action: d.action.indeterminate, check: d.check.pending, delivery: d.delivery.pending };
  const page = (spec: Omit<AppSpec, 'frame' | 'crumb'>): AppSpec => ({ crumb: X.unknown, frame, ...spec });
  const deadline: Rows[number] = [L.deadline, [day('14:34'), inMin(24)]];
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
              [x('Asked about', 'О чём спрашиваем', 'Par ko jautā'), [id(X.unknownRequest), x('the request sent to Linnet Air', 'запрос, отправленный в Linnet Air', 'pieprasījums, kas nosūtīts uz Linnet Air'), day('14:04')]],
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
    reading: () =>
      page({
        title: x('Reading the source', 'Читаем источник', 'Avots tiek nolasīts'),
        blocks: [
          {
            kind: 'busy',
            rows: 3,
            text: x(
              `Asking ${source} about the request ${X.unknownRequest}. Only the question is sent.`,
              `Спрашиваем «${source}» о запросе ${X.unknownRequest}. Отправляется только вопрос.`,
              `Jautājam «${source}» par pieprasījumu ${X.unknownRequest}. Tiek sūtīts tikai jautājums.`,
            ),
          },
        ],
        events: {
          match: x('One booking found, it matches', 'Найдена одна бронь, совпадает', 'Viena rezervācija, sakrīt'),
          none: x('A fresh reading shows no booking', 'Свежее чтение не показало брони', 'Nolasījums rezervāciju nerāda'),
          old: x('An older reading came back', 'Источник вернул старое чтение', 'Avots atgrieza vecu nolasījumu'),
          down: x('The source did not answer', 'Источник не ответил', 'Avots neatbildēja'),
        },
      }),
    match: () =>
      page({
        title: x('The effect is confirmed', 'Эффект подтверждён', 'Ietekme ir apstiprināta'),
        lead: x(
          `A reading made at 14:10 EET, after the request of 14:04, shows one booking for it: ${X.unknownBooking}. It matches what was approved.`,
          `Чтение в 14:10 EET, уже после запроса от 14:04, показало по нему одну бронь: ${X.unknownBooking}. Она совпадает с одобренным.`,
          `Nolasījums plkst. 14:10 EET, pēc 14:04 pieprasījuma, rāda tam vienu rezervāciju: ${X.unknownBooking}. Tā atbilst apstiprinātajam.`,
        ),
        marks: axes(d, { action: d.action.committed, check: d.check.match, delivery: d.delivery.pending }),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.booking, [id(X.unknownBooking), source, day('14:10')]],
              [x('Found', 'Найдено', 'Atrasts'), x('One booking for one request', 'Одна бронь на один запрос', 'Viena rezervācija vienam pieprasījumam')],
              [L.reserve, x(`${held} spent; the reserve is closed`, `${held} списаны; резерв закрыт`, `${held} iztērēti; rezerve ir slēgta`)],
              [L.receipt, x('One receipt for one operation, issued now; its delivery follows', 'Одна квитанция на одну операцию, выпущена сейчас; доставка идёт следом', 'Viena kvīts vienai operācijai, izsniegta tagad; piegāde seko')],
              [L.again, L.nothing],
            ],
          },
        ],
        acts: { back: { text: A.toOperation, kind: 'quiet' } },
      }),
    'no-effect': () =>
      page({
        title: d.action.failed.text,
        lead: x(
          'A reading made at 14:10 EET, after the request of 14:04, shows no booking for it. The operation failed: that is proven, not unknown.',
          'Чтение в 14:10 EET, уже после запроса от 14:04, не показало по нему брони. Операция не состоялась: это доказано, а не неизвестно.',
          'Nolasījums plkst. 14:10 EET, pēc 14:04 pieprasījuma, nerāda tam nevienu rezervāciju. Operācija nenotika: tas ir pierādīts, nevis nezināms.',
        ),
        marks: axes(d, { action: d.action.failed, check: d.check.none, delivery: d.delivery.pending }),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Found', 'Найдено', 'Atrasts'), x(`No booking for ${X.unknownRequest}`, `Брони по запросу ${X.unknownRequest} нет`, `Pieprasījumam ${X.unknownRequest} rezervācijas nav`)],
              [L.read, [day('14:10'), source]],
              [L.reserve, x(`${held} released`, `${held} освобождены`, `${held} atbrīvoti`)],
              [x('Charged', 'Списано', 'Iekasēts'), L.nothing],
              [L.newAttempt, L.ownDecision],
            ],
          },
        ],
        acts: { back: { text: A.toOperation, kind: 'quiet' } },
      }),
    stale: () =>
      page({
        title: x('The source returned old data', 'Источник вернул старые данные', 'Avots atgrieza vecus datus'),
        lead: x(
          'Linnet Air answered with a reading from 14:03 EET, older than the request of 14:04. It proves nothing, so the outcome is still not established.',
          'Linnet Air ответила чтением от 14:03 EET — оно старше запроса, отправленного в 14:04. Оно ничего не доказывает, и исход по-прежнему не установлен.',
          'Linnet Air atbildēja ar nolasījumu no plkst. 14:03 EET, kas ir vecāks par 14:04 sūtīto pieprasījumu. Tas neko nepierāda, un iznākums joprojām nav noskaidrots.',
        ),
        marks: axes(d, { action: d.action.pending_verification, check: d.check.pending, delivery: d.delivery.pending }),
        actsAt: 'head',
        top: [
          {
            kind: 'notice',
            title: x('Nothing is decided', 'Ничего не решено', 'Nekas nav izlemts'),
            text: x(
              'An old reading is neither a refusal nor a success. The next reading is made by itself at 14:15 EET, in 5 min, and you can read again before that. Nothing is sent to Linnet Air in between.',
              'Старое чтение — не отказ и не успех. Следующее чтение пройдёт само в 14:15 EET, через 5 мин, а до этого вы можете прочитать ещё раз. В промежутке в Linnet Air ничего не отправляется.',
              'Vecs nolasījums nav ne atteikums, ne veiksme. Nākamais nolasījums notiks pats plkst. 14:15 EET, pēc 5 min, un līdz tam varat nolasīt vēlreiz. Pa to laiku uz Linnet Air nekas netiek sūtīts.',
            ),
          },
        ],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Reading returned', 'Полученное чтение', 'Saņemtais nolasījums'), [day('14:03'), source, x('checked 14:10 EET', 'проверено в 14:10 EET', 'pārbaudīts 14:10 EET')]],
              [L.needed, L.afterRequest],
              [L.nextReading, [day('14:15'), inMin(5)]],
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
          'Linnet Air reservations did not answer in 10 seconds. The outcome is unknown, which is neither zero stock nor a failure.',
          'Система бронирования Linnet Air не ответила за 10 секунд. Исход неизвестен, а это не нулевой остаток и не сбой операции.',
          'Linnet Air rezervāciju sistēma neatbildēja 10 sekunžu laikā. Iznākums nav zināms, un tas nav ne nulles atlikums, ne operācijas neizdošanās.',
        ),
        marks: axes(d, { ...open, check: d.check.unknown }),
        actsAt: 'head',
        top: [
          {
            kind: 'notice',
            alert: true,
            title: x('Nothing was read', 'Ничего не прочитано', 'Nekas netika nolasīts'),
            text: x(
              'The operation is as it was. Try again now, or wait for the next reading at 14:15 EET, in 5 min. If the source stays silent past 14:34 EET, the operation moves to investigation.',
              'Операция осталась как была. Попробуйте ещё раз сейчас или дождитесь следующего чтения в 14:15 EET, через 5 мин. Если источник будет молчать и после 14:34 EET, операция перейдёт в расследование.',
              'Operācija palika, kā bija. Mēģiniet vēlreiz tagad vai gaidiet nākamo nolasījumu plkst. 14:15 EET, pēc 5 min. Ja avots klusēs arī pēc plkst. 14:34 EET, operācija pāries izmeklēšanā.',
            ),
          },
        ],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Asked', 'Запрошено', 'Pieprasīts'), [source, day('14:10')]],
              [L.answer, x('None in 10 seconds', 'Нет за 10 секунд', 'Nav 10 sekunžu laikā')],
              [L.trace, id(TRACE)],
              [L.nextReading, [day('14:15'), inMin(5)]],
              [L.reserve, L.reserved],
              deadline,
            ],
          },
        ],
        acts: { retry: x('Try reading again', 'Попробовать ещё раз', 'Mēģināt vēlreiz') },
      }),
    forbidden: () => ({
      title: x('Your role cannot re-read', 'Ваша роль не может перечитывать', 'Jūsu loma nevar nolasīt vēlreiz'),
      crumb: X.unknown,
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
  const { x, d, o, id, st, day, eve, inMin, frame, L, A } = kit(locale);
  const title = x('Delivery of the receipt', 'Доставка квитанции', 'Kvīts piegāde');
  const to = id(OPS_IDS.recipientBad);
  // The action and its facts hold in every state of this screen: only the delivery differs.
  const marks = (delivery: State) => axes(d, { action: d.action.committed, check: d.check.match, delivery, group: d.group.partial });
  const page = (spec: Omit<AppSpec, 'frame' | 'crumb'>): AppSpec => ({ crumb: OPS_IDS.delivery, frame, ...spec });
  const silent = x('No answer in 10 seconds', 'Нет ответа за 10 секунд', 'Nav atbildes 10 sekunžu laikā');
  const lead = x(
    'The receipt of the flight booking did not reach one recipient. The booking is done and its facts match: the delivery changes neither.',
    'Квитанция о бронировании рейса не дошла до одного получателя. Бронь выполнена, факты совпадают: доставка не меняет ни того, ни другого.',
    'Lidojuma rezervācijas kvīts nesasniedza vienu saņēmēju. Rezervācija ir izpildīta, un fakti sakrīt: piegāde nemaina ne vienu, ne otru.',
  );
  const of: Rows[number] = [L.operation, { text: IDS.operation, href: at(locale, 'D06-OPERATION/overview') }];
  // The name is shown because the operator has to write to this person.
  const owner: Rows[number] = [
    x('Owner of the recipient', 'Владелец получателя', 'Saņēmēja īpašnieks'),
    { text: STAFF.developer, note: x('added this recipient; write to him about its answers', 'добавил этого получателя; о его ответах пишите ему', 'pievienoja šo saņēmēju; par tā atbildēm rakstiet viņam') },
  ];
  const isolated = st(x('Isolated', 'Изолирован', 'Izolēts'), 'alert', eve('16:20'));
  const tries: [string, string][] = [['10:13', silent], ['10:20', silent], ['10:50', L.noAck], ['12:20', L.noAck], ['16:20', L.noAck]];
  // fixed: the owner of the recipient made it answer by the ACK contract and returned it to service.
  const body = (fixed: boolean): Block[] => [
    {
      kind: 'facts',
      rows: [
        [L.recipient, [to, fixed ? st(x('In service again', 'Снова в работе', 'Atkal darbā'), 'held', day('14:05')) : isolated]],
        owner,
        of,
        [L.receipt, id(IDS.receipt)],
        [L.event, id(OPS_IDS.event)],
        [x('Attempts', 'Попытки', 'Mēģinājumi'), x(`5, from 10:13 to 16:20 EET on 28 Dec 2026`, `5, с 10:13 до 16:20 EET 28 декабря 2026`, `5, no 10:13 līdz 16:20 EET 2026. gada 28. decembrī`)],
        [x('Last error', 'Последняя ошибка', 'Pēdējā kļūda'), x('200 without the ACK contract: neither the event ID nor a digest came back', '200 без контракта ACK: не вернулись ни ID события, ни дайджест', '200 bez ACK līguma: neatgriezās ne notikuma ID, ne jaucējvērtība')],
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
      caption: x('Attempts of this delivery', 'Попытки этой доставки', 'Šīs piegādes mēģinājumi'),
      head: [x('Attempt', 'Попытка', 'Mēģinājums'), x('Time', 'Время', 'Laiks'), x('Answer of the recipient', 'Ответ получателя', 'Saņēmēja atbilde')],
      rows: tries.map(([hm, what], n) => ({ cells: [String(n + 1), eve(hm), what] })),
    },
    o.demo,
  ];
  const untouched: Rows[number] = [x('The booking', 'Бронь', 'Rezervācija'), x('Not affected by the delivery', 'Доставка на неё не влияет', 'Piegāde to neietekmē')];
  const recipients = x('Open the recipient', 'Открыть получателя', 'Atvērt saņēmēju');
  const states: Record<string, () => AppSpec> = {
    detail: () =>
      page({
        title,
        lead,
        marks: marks(d.delivery.dead_letter),
        top: [
          {
            kind: 'notice',
            alert: true,
            title: x('The recipient is isolated', 'Получатель изолирован', 'Saņēmējs ir izolēts'),
            text: x(
              `After 5 answers without an acknowledgement nothing is sent to this recipient, by itself or by hand. ${STAFF.developer}, who owns it, has to make it answer by the ACK contract and return it to service. Only after that does a resend from here reach it.`,
              `После 5 ответов без подтверждения этому получателю ничего не отправляется — ни автоматически, ни вручную. ${STAFF.developer}, его владелец, должен добиться ответа по контракту ACK и вернуть получателя в работу. Только после этого повторная отправка отсюда до него дойдёт.`,
              `Pēc 5 atbildēm bez apstiprinājuma šim saņēmējam nekas netiek sūtīts: ne automātiski, ne ar roku. ${STAFF.developer}, tā īpašniekam, jāpanāk atbilde pēc ACK līguma un jāatgriež saņēmējs darbā. Tikai pēc tam atkārtota sūtīšana no šejienes to sasniegs.`,
            ),
          },
          { kind: 'acts', links: [w.link('redeliver', A.resend, 'quiet')] },
        ],
        blocks: body(false),
      }),
    confirm: () =>
      page({
        title,
        lead,
        marks: marks(d.delivery.dead_letter),
        blocks: body(true),
        dialog: {
          title: x('Resend this receipt?', 'Отправить эту квитанцию повторно?', 'Sūtīt šo kvīti atkārtoti?'),
          text: x(
            'Only the delivery is repeated. A recipient that already stored this event answers with the same acknowledgement.',
            'Повторяется только доставка. Получатель, который уже сохранил это событие, ответит тем же подтверждением.',
            'Tiek atkārtota tikai piegāde. Saņēmējs, kas šo notikumu jau ir saglabājis, atbildēs ar to pašu apstiprinājumu.',
          ),
          ends: [
            [L.receipt, x('The original, unchanged', 'Исходная, без изменений', 'Sākotnējā, bez izmaiņām')],
            [x('Event ID', 'ID события', 'Notikuma ID'), x(`${OPS_IDS.event}, the same as before`, `${OPS_IDS.event}, тот же`, `${OPS_IDS.event}, tas pats`)],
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
            says: x('Nothing is sent. The receipt stays undelivered.', 'Ничего не отправляется. Квитанция остаётся недоставленной.', 'Nekas netiek sūtīts. Kvīts paliek nepiegādāta.'),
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
              `The original receipt ${IDS.receipt} is on its way to the recipient with the event ID ${OPS_IDS.event}. No order is sent.`,
              `Исходная квитанция ${IDS.receipt} отправляется получателю с ID события ${OPS_IDS.event}. Заказ не отправляется.`,
              `Sākotnējā kvīts ${IDS.receipt} tiek sūtīta saņēmējam ar notikuma ID ${OPS_IDS.event}. Pasūtījums netiek sūtīts.`,
            ),
          },
        ],
        events: {
          ack: x('Acknowledged, the digest matches', 'Подтверждено, дайджест совпал', 'ACK: jaucējvērtība sakrīt'),
          'other-digest': x('Answered with another digest', 'Ответ с другим дайджестом', 'Atbilde ar citu jaucējvērtību'),
          'plain-200': x('Answered 200, no ACK contract', 'Ответ 200 без контракта ACK', 'Atbilde 200 bez ACK līguma'),
          down: x('The recipient is unreachable', 'Получатель оказался недоступен', 'Saņēmēju neizdevās sasniegt'),
        },
      }),
    acknowledged: () =>
      page({
        title: x('Acknowledged', 'Подтверждено получателем', 'Saņēmējs apstiprināja'),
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
              [L.event, id(OPS_IDS.event)],
              [x('Digest returned', 'Вернувшийся дайджест', 'Atgrieztā jaucējvērtība'), [id(X.digest), x('equal to the one sent', 'равен отправленному', 'vienāda ar nosūtīto')]],
              [x('Acknowledged at', 'Подтверждено в', 'Apstiprināts'), day('14:10')],
              [x('The order at Linnet Air', 'Заказ в Linnet Air', 'Pasūtījums Linnet Air'), x('Not run again', 'Заново не выполнялся', 'Netika izpildīts vēlreiz')],
            ],
          },
        ],
        acts: { back: { text: x('Back to undelivered', 'К недоставленным', 'Uz nepiegādātajām'), kind: 'quiet' } },
      }),
    'retry-wait': () =>
      page({
        title: x('Waiting for the next attempt', 'Ждём следующей попытки', 'Gaida nākamo mēģinājumu'),
        lead: x(
          'The recipient answered 503 at 14:10 EET and asked to wait 15 minutes. The next attempt is at 14:25 EET, and nothing needs doing until then.',
          'Получатель ответил 503 в 14:10 EET и попросил подождать 15 минут. Следующая попытка будет в 14:25 EET, до тех пор делать ничего не нужно.',
          'Saņēmējs plkst. 14:10 EET atbildēja ar 503 un lūdza pagaidīt 15 minūtes. Nākamais mēģinājums būs plkst. 14:25 EET, un līdz tam nekas nav jādara.',
        ),
        marks: marks(d.delivery.retry_wait),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.recipient, to],
              of,
              [x('Last answer', 'Последний ответ', 'Pēdējā atbilde'), ['503, Retry-After: 900', day('14:10')]],
              [L.attempt, [day('14:25'), inMin(15)]],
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
          'The recipient returned the event ID with the digest of other content. That is not an acknowledgement, and the recipient is isolated again.',
          'Получатель вернул ID события, но с дайджестом другого содержимого. Это не подтверждение, и получатель снова изолирован.',
          'Saņēmējs atgrieza notikuma ID, taču ar cita satura jaucējvērtību. Tas nav apstiprinājums, un saņēmējs atkal ir izolēts.',
        ),
        marks: marks(d.delivery.dead_letter),
        actsAt: 'head',
        top: [
          {
            kind: 'notice',
            alert: true,
            title: x('Ask the owner of the recipient', 'Спросите владельца получателя', 'Jautājiet saņēmēja īpašniekam'),
            text: x(
              `A resend does not reach an isolated recipient, and the same receipt would get the same answer. ${STAFF.developer}, who owns the recipient, has to explain what it stored under this event ID. Open the recipient to see its state.`,
              `До изолированного получателя повторная отправка не доходит, а та же квитанция получила бы тот же ответ. ${STAFF.developer}, владелец получателя, должен выяснить, что сохранено под этим ID события. Откройте получателя, чтобы увидеть его состояние.`,
              `Atkārtota sūtīšana izolētu saņēmēju nesasniedz, un tā pati kvīts saņemtu to pašu atbildi. ${STAFF.developer}, saņēmēja īpašniekam, jānoskaidro, kas ir saglabāts ar šo notikuma ID. Atveriet saņēmēju, lai redzētu tā stāvokli.`,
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
              { term: L.event, both: id(OPS_IDS.event) },
              { term: x('Digest', 'Дайджест', 'Jaucējvērtība'), a: id(X.digest), b: id(X.otherDigest), changed: true },
            ],
          },
          { kind: 'facts', rows: [[L.recipient, [to, st(x('Isolated', 'Изолирован', 'Izolēts'), 'alert', day('14:10'))]], owner, of, untouched] },
        ],
        acts: { recipients },
      }),
    'not-ack': () =>
      page({
        title: x('200 is not an acknowledgement', 'Ответ 200 — не подтверждение', 'Atbilde 200 nav apstiprinājums'),
        lead: x(
          'The recipient answered 200 and returned neither the event ID nor a digest. The receipt counts as sent and not confirmed.',
          'Получатель ответил 200, но не вернул ни ID события, ни дайджест. Квитанция считается отправленной, но не подтверждённой.',
          'Saņēmējs atbildēja ar 200, bet neatgrieza ne notikuma ID, ne jaucējvērtību. Kvīts tiek uzskatīta par nosūtītu, bet neapstiprinātu.',
        ),
        marks: marks(d.delivery.sent_unconfirmed),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.recipient, to],
              owner,
              of,
              [L.answer, [x('200, empty body', '200, пустое тело', '200, tukšs saturs'), day('14:10')]],
              [x('Expected', 'Ожидалось', 'Gaidīts'), x('The event ID, the digest of the stored content and the version', 'ID события, дайджест сохранённого содержимого и версия', 'Notikuma ID, saglabātā satura jaucējvērtība un versija')],
              [x('What to change', 'Что изменить', 'Kas jāmaina'), x('The recipient must follow the ACK contract; then resend', 'Получатель должен соблюдать контракт ACK; после этого отправьте повторно', 'Saņēmējam jāievēro ACK līgums; pēc tam sūtiet atkārtoti')],
              untouched,
            ],
          },
        ],
        acts: { recipients },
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
            text: x('The next attempt is at 14:11 EET, in 1 min, and needs nothing from you.', 'Следующая попытка — в 14:11 EET, через 1 мин, от вас ничего не требуется.', 'Nākamais mēģinājums būs plkst. 14:11 EET, pēc 1 min, un no jums nekas nav vajadzīgs.'),
          },
        ],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.recipient, to],
              of,
              [x('Error', 'Ошибка', 'Kļūda'), [x('Connection timed out', 'Время соединения истекло', 'Savienojuma noildze'), day('14:10')]],
              [L.attempt, [day('14:11'), inMin(1)]],
              [L.trace, id(TRACE)],
            ],
          },
        ],
        acts: { back: { text: A.toDelivery, kind: 'quiet' } },
      }),
    forbidden: () => ({
      title: x('Resending needs its own right', 'Для повторной отправки нужно своё право', 'Atkārtotai sūtīšanai vajag savas tiesības'),
      crumb: OPS_IDS.delivery,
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

const investigate: AppBuild = (state, locale) => {
  const { x, d, o, id, st, day, hidden, frame, L, A } = kit(locale);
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
              `The issue record of ${stores} for this request, or a stock reading made after 12:43 EET`,
              `Запись о выдаче в ${stores} по этому запросу или чтение остатка, сделанное после 12:43 EET`,
              `${stores} izsniegšanas ieraksts šim pieprasījumam vai atlikuma nolasījums, kas veikts pēc plkst. 12:43 EET`,
            ),
          ],
        ],
      },
      {
        title: x('Asked', 'Кого спросили', 'Kam jautāts'),
        status: asked ? st(x('Waiting for an answer', 'Ждём ответа', 'Gaida atbildi'), 'open') : st(x('Only the source', 'Только источник', 'Tikai avots'), 'open'),
        rows: [
          [x('The source', 'Источник', 'Avots'), x(`Read 3 times, the last ${day('13:10')}: no answer`, `Прочитан 3 раза, последний — ${day('13:10')}: ответа нет`, `Nolasīts 3 reizes, pēdējo reizi ${day('13:10')}: atbildes nav`)],
          [
            x('Service owner', 'Владелец сервиса', 'Pakalpojuma īpašnieks'),
            asked ? [STAFF.developer, x('asked in text', 'запрос отправлен текстом', 'jautāts tekstā'), day('14:10')] : [STAFF.developer, x('not asked yet', 'ещё не спрашивали', 'vēl nav jautāts')],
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
      }),
    'facts-requested': () =>
      page({
        title: x('Facts requested', 'Факты запрошены', 'Fakti ir pieprasīti'),
        lead: x(
          `${STAFF.developer}, who answers for ${stores}, was asked at 14:10 EET for the issue record. The operation stays under investigation until a verifiable fact arrives.`,
          `${STAFF.developer}, отвечающий за ${stores}, в 14:10 EET получил запрос на запись о выдаче. Операция остаётся в расследовании, пока не придёт проверяемый факт.`,
          `${STAFF.developer}, kurš atbild par ${stores}, plkst. 14:10 EET saņēma lūgumu iesniegt izsniegšanas ierakstu. Operācija paliek izmeklēšanā, līdz pienāk pārbaudāms fakts.`,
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
          `The issue record of ${stores} shows one issue for this request, made at 12:40 EET. Stock went down by one, once.`,
          `Запись о выдаче в ${stores} показывает одну выдачу по этому запросу, в 12:40 EET. Остаток уменьшился на единицу, один раз.`,
          `${stores} izsniegšanas ieraksts rāda vienu izsniegšanu šim pieprasījumam plkst. 12:40 EET. Atlikums samazinājās par vienu, vienu reizi.`,
        ),
        marks: axes(d, { action: d.action.committed, check: d.check.match, delivery: d.delivery.pending }),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.evidence, [id(X.lateIssue), x(`read from ${stores}`, `прочитано из ${stores}`, `nolasīts no ${stores}`), day('13:50')]],
              [x('Given by', 'Предоставил', 'Iesniedza'), [STAFF.developer, x('service owner', 'владелец сервиса', 'pakalpojuma īpašnieks')]],
              [x('Issued twice', 'Выдано дважды', 'Izsniegts divreiz'), x('No: one record for one request', 'Нет: одна запись на один запрос', 'Nē: viens ieraksts vienam pieprasījumam')],
              [L.receipt, x('Issued now; its delivery follows', 'Выпущена сейчас; доставка идёт следом', 'Izsniegta tagad; piegāde seko')],
            ],
          },
        ],
        acts: { back: { text: A.toOperation, kind: 'quiet' } },
      }),
    failed: () =>
      page({
        title: x('Facts received: no effect', 'Факты получены: эффекта нет', 'Fakti saņemti: ietekmes nav'),
        lead: x(
          `A reading of ${stores} made at 13:50 EET shows no issue for this request and the stock unchanged. The operation failed, and that is proven.`,
          `Чтение ${stores} в 13:50 EET не показало выдачи по этому запросу, остаток не изменился. Операция не состоялась, и это доказано.`,
          `${stores} nolasījums plkst. 13:50 EET nerāda izsniegšanu šim pieprasījumam, un atlikums nav mainījies. Operācija nenotika, un tas ir pierādīts.`,
        ),
        marks: axes(d, { action: d.action.failed, check: d.check.none, delivery: d.delivery.pending }),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.evidence, [x('Stock reading', 'Чтение остатка', 'Atlikuma nolasījums'), stores, day('13:50')]],
              [L.reserve, x('The unit is released', 'Единица освобождена', 'Vienība ir atbrīvota')],
              [L.newAttempt, L.ownDecision],
            ],
          },
        ],
        acts: { back: { text: A.toOperation, kind: 'quiet' } },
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

const compensate: AppBuild = (state, locale) => {
  const { x, d, id, st, day, frame, pay, over, trip, L, A } = kit(locale);
  const title = L.compensation;
  const air = SERVICES.air;
  const hotel = SERVICES.hotel;
  const disputed = { action: d.action.committed, check: d.check.mismatch, delivery: d.delivery.acknowledged };
  const refund = x('Refund of the difference', 'Возврат разницы', 'Starpības atmaksa');
  const stays: Rows[number] = [L.original, x('Stays in history: nothing is erased', 'Остаётся в истории: ничего не стирается', 'Paliek vēsturē: nekas netiek dzēsts')];
  const checked = x('checked 14:09 EET', 'проверено в 14:09 EET', 'pārbaudīts 14:09 EET');
  const states: Record<string, () => AppSpec> = {
    eligible: () => ({
      title,
      crumb: X.charged,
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
            `Compensations the manifest allows for this operation, ${trip.out}`,
            `Компенсации, которые манифест допускает для этой операции: ${trip.out}`,
            `Kompensācijas, ko manifests pieļauj šai operācijai: ${trip.out}`,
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
    }),
    'not-allowed': () => ({
      title: x('No compensation is described', 'Компенсация не описана', 'Kompensācija nav aprakstīta'),
      crumb: OPS_IDS.hotel,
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
            [L.service, hotel.name],
            [x('What remains', 'Что остаётся', 'Kas atliek'), x('A dispute about the operation', 'Спор по операции', 'Strīds par operāciju')],
            [x('To allow one later', 'Чтобы разрешить её позже', 'Lai to atļautu vēlāk'), x('The service owner publishes a manifest version that describes a compensation', 'Владелец сервиса публикует версию манифеста с описанием компенсации', 'Pakalpojuma īpašnieks publicē manifesta versiju, kurā kompensācija ir aprakstīta')],
          ],
        },
      ],
      acts: { back: { text: A.toOperation, kind: 'quiet' } },
    }),
    'awaiting-authority': () => ({
      title: x('Waiting for its own decision', 'Ждёт собственного решения', 'Gaida savu lēmumu'),
      crumb: X.refund,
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
            [L.fresh, id(X.refund)],
            [L.linked, id(X.charged)],
            [x('Asks for', 'Что запрошено', 'Kas pieprasīts'), x(`Refund of ${over} by Linnet Air`, `Возврат ${over} от Linnet Air`, `${over} atmaksa no Linnet Air`)],
            [x('Requested by', 'Запросил', 'Pieprasīja'), [STAFF.operator, x('you', 'вы', 'jūs'), day('14:10')]],
            [x('Sent to Linnet Air', 'Отправлено в Linnet Air', 'Nosūtīts uz Linnet Air'), L.nothing],
          ],
        },
      ],
      acts: { back: { text: A.toOperation, kind: 'quiet' } },
    }),
    running: () => ({
      title: x('Compensation running', 'Компенсация выполняется', 'Kompensācija tiek izpildīta'),
      crumb: X.refund,
      frame,
      blocks: [
        {
          kind: 'busy',
          rows: 3,
          text: x(
            `The refund of ${over} was sent to Linnet Air after the decision. Its payment record is being read.`,
            `Возврат ${over} отправлен в Linnet Air после решения. Читаем её платёжную запись.`,
            `${over} atmaksa pēc lēmuma ir nosūtīta uz Linnet Air. Tiek lasīts tās maksājumu ieraksts.`,
          ),
        },
      ],
      events: {
        done: x('The record shows the refund', 'В записи есть возврат', 'Ierakstā atmaksa ir'),
        failed: x('The record shows no refund', 'Возврата в записи нет', 'Ierakstā atmaksas nav'),
      },
    }),
    completed: () => ({
      title: x('Compensation confirmed', 'Компенсация подтверждена', 'Kompensācija ir apstiprināta'),
      crumb: X.refund,
      frame,
      lead: x(
        `The payment record of Linnet Air shows a refund of ${over}. The booking and its mismatch stay in history as they happened.`,
        `Платёжная запись Linnet Air показывает возврат ${over}. Бронь и её расхождение остаются в истории такими, какими были.`,
        `Linnet Air maksājumu ieraksts rāda atmaksu ${over}. Rezervācija un tās atšķirība paliek vēsturē tādas, kādas bija.`,
      ),
      marks: axes(d, { ...disputed, group: d.group.compensated }),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Refund', 'Возврат', 'Atmaksa'), [over, pay, day('14:09')]],
            [L.compensation, id(X.refund)],
            [L.linked, id(X.charged)],
            stays,
          ],
        },
      ],
      acts: { back: { text: A.toOperation, kind: 'quiet' } },
    }),
    failed: () => ({
      title: x('Compensation not confirmed', 'Компенсация не подтверждена', 'Kompensācija nav apstiprināta'),
      crumb: X.refund,
      frame,
      lead: x(
        'The refund was sent, and the payment record of Linnet Air does not show it. The group still needs attention and the incident stays open.',
        'Возврат отправлен, но в платёжной записи Linnet Air его нет. Группа по-прежнему требует внимания, инцидент остаётся открытым.',
        'Atmaksa ir nosūtīta, taču Linnet Air maksājumu ierakstā tās nav. Grupai joprojām jāpievērš uzmanība, un incidents paliek atvērts.',
      ),
      marks: axes(d, { ...disputed, group: d.group.needs_attention }),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Refund in the payment record', 'Возврат в платёжной записи', 'Atmaksa maksājumu ierakstā'), [st(x('Not found', 'Не найден', 'Nav atrasta'), 'alert'), checked]],
            [L.linked, id(X.charged)],
            [L.incident, [st(L.open, 'alert'), day('13:09')]],
            [L.again, x('Nothing: a second refund is not sent on a guess', 'Ничего: второй возврат наугад не отправляется', 'Nekas: otra atmaksa uz labu laimi netiek sūtīta')],
          ],
        },
      ],
      acts: { investigate: A.investigation },
    }),
    'partial-scope': () => ({
      title: x('Only part can be compensated', 'Компенсировать можно только часть', 'Kompensēt var tikai daļu'),
      crumb: X.chargedGroup,
      frame,
      lead: x(
        'Of the two items of this group, only the flight out differs from what was agreed, so only it can be compensated. The return flight stays as it is.',
        'Из двух позиций группы от согласованного отличается только рейс туда, поэтому компенсировать можно только его. Обратный рейс остаётся как есть.',
        'No divām grupas pozīcijām no saskaņotā atšķiras tikai turpceļa lidojums, tāpēc kompensēt var tikai to. Atpakaļceļa lidojums paliek, kā ir.',
      ),
      marks: axes(d, { ...disputed, group: d.group.needs_attention }),
      blocks: [
        {
          kind: 'table',
          caption: x('Items of the group and what can be compensated', 'Позиции группы и что можно компенсировать', 'Grupas pozīcijas un ko var kompensēt'),
          head: [L.item, d.axes.check, L.compensation, x('Limit', 'Предел', 'Robeža')],
          rows: [
            { cells: [{ text: trip.out, note: X.charged }, mark(d.check.mismatch), refund, over] },
            { cells: [trip.back, mark(d.check.match), x('None: nothing differs', 'Нет: ничего не отличается', 'Nav: nekas neatšķiras'), L.none] },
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
  const { x, d, o, id, st, day, frame, pay, agreed, charged, over, L, A } = kit(locale);
  const title = x('Disputes', 'Споры', 'Strīdi');
  const stores = SERVICES.stores.name;
  const S = {
    label: x('Dispute', 'Спор', 'Strīds'),
    open: st(x('Open', 'Открыт', 'Atvērts'), 'alert'),
    awaiting: st(x('Waiting for the source', 'Ждёт источника', 'Gaida avotu'), 'open'),
    escalated: st(x('With the service owner', 'У владельца сервиса', 'Pie pakalpojuma īpašnieka'), 'alert'),
    resolved: st(x('Resolved', 'Решён', 'Atrisināts'), 'held'),
  };
  const marks = (now: Cell): [string, Cell][] => [
    [S.label, now],
    [d.axes.action, mark(d.action.committed)],
    [d.axes.check, mark(d.check.mismatch)],
  ];
  const page = (crumb: string, spec: Omit<AppSpec, 'frame' | 'crumb'>): AppSpec => ({ crumb, frame, ...spec });
  const again = x('nothing is sent again', 'повторно ничего не отправляется', 'nekas netiek sūtīts atkārtoti');
  const next = x('Next step', 'Следующий шаг', 'Nākamais solis');
  const of = (op: string, service: string): Cell => ({ text: op, code: true, note: service });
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
          rows: [
            {
              cells: [
                { text: IDS.dispute, href: w.to('open'), note: x('Charge amount', 'Сумма списания', 'Maksājuma summa') },
                of(X.charged, SERVICES.air.name),
                S.open,
                { text: x('Ask the source', 'Запросить источник', 'Jautāt avotam'), note: x('due in 2 h 14 min', 'срок через 2 ч 14 мин', 'termiņš pēc 2 h 14 min') },
                x('46 min', '46 мин', '46 min'),
              ],
            },
            {
              cells: [
                { text: X.disputes[0], href: w.to('open'), note: x('Serial number', 'Серийный номер', 'Sērijas numurs') },
                of(X.disputed[0], stores),
                S.awaiting,
                { text: x('Reminder', 'Напоминание', 'Atgādinājums'), note: x('tomorrow, 10:00 EET', 'завтра, 10:00 EET', 'rīt, 10:00 EET') },
                x('2 days', '2 дня', '2 dienas'),
              ],
            },
            {
              cells: [
                { text: X.disputes[1], href: w.to('open'), note: x('Cancellation terms', 'Условия отмены', 'Atcelšanas noteikumi') },
                of(X.disputed[1], SERVICES.hotel.name),
                S.escalated,
                { text: x('Owner update', 'Ответ владельца', 'Īpašnieka atbilde'), note: x('in 7 days, 5 Jan 2027', 'через 7 дней, 5 января', 'pēc 7 dienām, 5. janvārī') },
                x('5 days', '5 дней', '5 dienas'),
              ],
            },
            {
              cells: [{ text: X.disputes[2], href: w.to('open'), note: x('Baggage', 'Багаж', 'Bagāža') }, of(X.disputed[2], SERVICES.air.name), S.resolved, L.none, x('12 days', '12 дней', '12 dienas')],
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
          `Linnet Air charged ${charged} where ${agreed} was approved. The facts are attached below; names and personal values in the history are masked.`,
          `Linnet Air списала ${charged} при одобренных ${agreed}. Факты приложены ниже; имена и личные значения в истории скрыты.`,
          `Linnet Air iekasēja ${charged}, lai gan apstiprināti bija ${agreed}. Fakti ir pievienoti zemāk; vārdi un personiskās vērtības vēsturē ir maskēti.`,
        ),
        marks: marks(S.open),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.operation, of(X.charged, SERVICES.air.name)],
              [x('Approved', 'Одобрено', 'Apstiprināts'), [agreed, day('13:08')]],
              [x('Charge on record', 'Списание по записи', 'Maksājums pēc ieraksta'), [charged, pay, day('13:09')]],
              [x('Difference', 'Разница', 'Starpība'), money(DELTA, locale, true)],
              [L.booking, id(X.chargedBooking)],
              [L.incident, [st(L.open, 'alert'), day('13:09')]],
              [next, [x('Ask Linnet Air to explain the charge', 'Запросить у Linnet Air объяснение списания', 'Lūgt Linnet Air paskaidrot maksājumu'), x('by 16:24 EET, in 2 h 14 min', 'до 16:24 EET, через 2 ч 14 мин', 'līdz 16:24 EET, pēc 2 h 14 min')]],
            ],
          },
          { kind: 'head', text: x('History, masked', 'История с маской', 'Vēsture, maskēta') },
          {
            kind: 'history',
            items: [
              { time: day('13:08'), who: 'PactLatch', what: x(`Sent the request ${X.chargedRequest} to Linnet Air`, `Отправлен запрос ${X.chargedRequest} в Linnet Air`, `Nosūtīts pieprasījums ${X.chargedRequest} uz Linnet Air`) },
              { time: day('13:09'), who: pay, what: x(`Charge of ${charged} read`, `Прочитано списание ${charged}`, `Nolasīts maksājums ${charged}`) },
              { time: day('13:09'), who: 'PactLatch', what: x('Mismatch recorded, incident opened', 'Расхождение записано, открыт инцидент', 'Atšķirība ierakstīta, incidents atvērts') },
              { time: day('13:24'), who: x('Name masked', 'Имя скрыто', 'Vārds maskēts'), what: x('Dispute opened', 'Спор открыт', 'Strīds pieteikts') },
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
        acts: { operation: { text: x('Open the operation', 'Открыть операцию', 'Atvērt operāciju'), kind: 'quiet' }, compensate: { text: A.compensations, kind: 'primary' } },
      }),
    'awaiting-source': () =>
      page(X.disputes[0], {
        title: x('Waiting for the source', 'Ждём ответа источника', 'Gaida avota atbildi'),
        lead: x(
          `${stores} was asked on 27 Dec 2026 to show the issue record with its serial number. It has not answered; a reminder goes out on 30 Dec 2026 at 10:00 EET.`,
          `27 декабря 2026 у сервиса ${stores} запросили запись о выдаче с серийным номером. Ответа пока нет; напоминание уйдёт 30 декабря 2026 в 10:00 EET.`,
          `2026. gada 27. decembrī ${stores} tika lūgts uzrādīt izsniegšanas ierakstu ar sērijas numuru. Atbildes vēl nav; atgādinājums tiks nosūtīts 2026. gada 30. decembrī plkst. 10:00 EET.`,
        ),
        marks: marks(S.awaiting),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [L.operation, of(X.disputed[0], stores)],
              [x('Asked', 'Запрошено', 'Pieprasīts'), [x('The issue record with its serial number', 'Запись о выдаче с серийным номером', 'Izsniegšanas ieraksts ar sērijas numuru'), x('27 Dec 2026, 14:30 EET', '27 декабря 2026, 14:30 EET', '2026. gada 27. decembrī, 14:30 EET')]],
              [x('Attached', 'Приложено', 'Pievienots'), x('The approved request and the serial number read from the source', 'Одобренный запрос и серийный номер, прочитанный из источника', 'Apstiprinātais pieprasījums un no avota nolasītais sērijas numurs')],
              [x('Reminder', 'Напоминание', 'Atgādinājums'), [x('30 Dec 2026, 10:00 EET', '30 декабря 2026, 10:00 EET', '2026. gada 30. decembrī, 10:00 EET'), x('in 19 h 50 min', 'через 19 ч 50 мин', 'pēc 19 h 50 min')]],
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
              [x('Escalated', 'Передан', 'Nodots'), x('27 Dec 2026, 10:00 EET', '27 декабря 2026, 10:00 EET', '2026. gada 27. decembrī, 10:00 EET')],
              [x('Attached', 'Приложено', 'Pievienots'), x('The approved terms and the cancellation terms read from the source', 'Одобренные условия и условия отмены, прочитанные из источника', 'Apstiprinātie noteikumi un no avota nolasītie atcelšanas noteikumi')],
              [x('Next update due', 'Следующее обновление', 'Nākamais atjauninājums'), [x('5 Jan 2027', '5 января 2027', '2027. gada 5. janvārī'), x('in 7 days', 'через 7 дней', 'pēc 7 dienām')]],
              [x('Meanwhile', 'Тем временем', 'Pa to laiku'), x(`The reservation stays done; ${again}`, `Бронь остаётся выполненной; ${again}`, `Rezervācija paliek izpildīta; ${again}`)],
            ],
          },
        ],
        acts: { back: { text: A.toDisputes, kind: 'quiet' } },
      }),
    resolved: () =>
      page(X.disputes[2], {
        title: x('Dispute resolved', 'Спор решён', 'Strīds ir atrisināts'),
        lead: x(
          'Linnet Air confirmed that the booking was made without the agreed checked bag and added it. The change was read from its reservations and was not taken on its word.',
          'Linnet Air подтвердила, что бронь оформили без согласованного багажа, и добавила его. Изменение прочитано из её системы бронирования, а не принято на слово.',
          'Linnet Air apstiprināja, ka rezervācija tika veikta bez saskaņotās bagāžas, un to pievienoja. Izmaiņa ir nolasīta no tās rezervāciju sistēmas, nevis pieņemta uz vārda.',
        ),
        marks: marks(S.resolved),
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
        marks: marks(S.open),
        actsAt: 'head',
        top: [
          {
            kind: 'notice',
            title: x('You can check it, not release it', 'Вы можете проверить досье, но не выпустить', 'Jūs varat paketi pārbaudīt, bet ne izsniegt'),
            text: x(
              `Open the packet to see what it would hold and whether the facts of the dispute are all there. The owner of the operation was told about the request at 13:50 EET and releases it from the same page; ${over} of difference stay disputed until then.`,
              `Откройте досье, чтобы увидеть, что в него войдёт и все ли факты спора на месте. Владельцу операции сообщили о запросе в 13:50 EET, и он выпускает досье с той же страницы; до тех пор разница ${over} остаётся оспоренной.`,
              `Atveriet paketi, lai redzētu, kas tajā būs un vai visi strīda fakti ir vietā. Operācijas īpašniekam par pieprasījumu paziņots plkst. 13:50 EET, un viņš paketi izsniedz no tās pašas lapas; līdz tam starpība ${over} paliek apstrīdēta.`,
            ),
          },
        ],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Packet', 'Досье', 'Pakete'), id(IDS.packet)],
              [L.operation, of(X.charged, SERVICES.air.name)],
              [L.recipient, [d.recipient.name, id(d.recipient.domain)]],
              [x('Purpose', 'Цель', 'Mērķis'), x('To settle this dispute', 'Разрешить этот спор', 'Atrisināt šo strīdu')],
              [x('It will hold', 'Что в него войдёт', 'Kas tajā būs'), x('The approved terms, the charge on record, the booking reference, the receipt and its signature', 'Одобренные условия, списание по записи, номер брони, квитанция и её подпись', 'Apstiprinātie noteikumi, maksājums pēc ieraksta, rezervācijas numurs, kvīts un tās paraksts')],
              [x('It will not hold', 'Что не войдёт', 'Kā tajā nebūs'), { text: x('Other services, other operations, masked personal values', 'Другие сервисы, другие операции, скрытые личные значения', 'Citi pakalpojumi, citas operācijas, maskētās personiskās vērtības'), withheld: true }],
              [x('Who may release it', 'Кто может выпустить', 'Kas drīkst izsniegt'), x('The owner of the operation. An operator cannot.', 'Владелец операции. Оператор не может.', 'Operācijas īpašnieks. Operators nevar.')],
              [x('Owner told', 'Владельцу сообщено', 'Īpašniekam paziņots'), [day('13:50'), x('no decision yet', 'решения пока нет', 'lēmuma vēl nav')]],
              [x('After release', 'После выпуска', 'Pēc izsniegšanas'), x('A downloaded copy cannot be recalled', 'Скачанную копию отозвать нельзя', 'Lejupielādētu kopiju atsaukt nevar')],
            ],
          },
        ],
        acts: { open: x('Open the packet', 'Открыть досье', 'Atvērt paketi') },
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
    }),
  };
  return states[state]?.();
};

const revocations: AppBuild = (state, locale, w) => {
  const { x, o, id, st, day, frame, L } = kit(locale);
  const title = x('Revocations', 'Отзыв доступа', 'Atsaukumi');
  const rev = REVOCATION.revision;
  const site = x('Site', 'Сайт', 'Vietne');
  const now = x('State at the site', 'Состояние на сайте', 'Stāvoklis vietnē');
  const end = x('End of access', 'Прекращение доступа', 'Piekļuves izbeigšana');
  const one = x(`${agent.name}, revision ${rev}`, `${agent.name}, ревизия ${rev}`, `${agent.name}, ${rev}. revīzija`);
  const count = x(`Confirmed at ${REVOCATION.confirmed} of ${REVOCATION.of} sites`, `Подтверждено на ${REVOCATION.confirmed} из ${REVOCATION.of} сайтов`, `Apstiprināts ${REVOCATION.confirmed} no ${REVOCATION.of} vietnēm`);
  const marks: [string, Cell][] = [[one, st(count, 'alert')]];
  const stored = () => st(x('Notice stored', 'Уведомление сохранено', 'Paziņojums saglabāts'), 'open', x('not applied', 'не применено', 'nav piemērots'));
  const offline = () => st(x('Offline', 'Не в сети', 'Bezsaistē'), 'alert', x('notice not delivered', 'уведомление не доставлено', 'paziņojums nav piegādāts'));
  const open = () => st(x('Not confirmed', 'Не подтверждено', 'Nav apstiprināts'), 'alert');
  // An address is text that may break, never a link.
  const mail = (domain: string): Cell => id(`admin@${domain}`);
  const wait = (): Cell => ({ text: one, note: x('2 h 10 min', '2 ч 10 мин', '2 h 10 min') });
  const due: Cell = { text: day('13:00'), note: x('overdue by 1 h 10 min', 'просрочен на 1 ч 10 мин', 'kavēts par 1 h 10 min') };
  const toQueue = { text: x('Back to the queue', 'К очереди', 'Atpakaļ uz rindu'), href: w.state('queue'), kind: 'quiet' as const };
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
          `2 sites have not confirmed the end of access, across 1 revocation: ${agent.name}, revoked ${o.at.revoked}. A row opens the site with its notices; the last column says whom to write to.`,
          `2 сайта не подтвердили прекращение доступа — по 1 отзыву: ${agent.name}, отозван ${o.at.revoked}. Строка открывает сайт с его уведомлениями; в последнем столбце — кому написать.`,
          `2 vietnes nav apstiprinājušas piekļuves izbeigšanu — 1 atsaukumam: ${agent.name}, atsaukts ${o.at.revoked}. Rinda atver vietni ar tās paziņojumiem; pēdējā kolonnā ir norādīts, kam rakstīt.`,
        ),
        marks,
        blocks: [
          {
            kind: 'filter',
            label: x('Filter the sites', 'Фильтр сайтов', 'Filtrēt vietnes'),
            fields: [{ name: 'issuer', label: x('Issuer', 'Издающий узел', 'Izdevējmezgls'), options: [['', x('All', 'Все', 'Visi')], [ISSUERS[0], ISSUERS[0]], [ISSUERS[1], ISSUERS[1]]], value: ISSUERS[0] }],
            said: x('{n} of {all} sites shown', 'Показано сайтов: {n} из {all}', 'Parādītas {n} no {all} vietnēm'),
            clear,
            none: {
              title: x('No site of this issuer is lagging', 'У этого издающего узла отстающих сайтов нет', 'Šim izdevējmezglam kavējošu vietņu nav'),
              text: x(
                'Every site that receives revocations of this issuer has confirmed them. Clear the filter to see the sites of every issuer.',
                'Все сайты, получающие отзывы этого издающего узла, их подтвердили. Сбросьте фильтр, чтобы увидеть сайты всех узлов.',
                'Visas vietnes, kas saņem šī izdevējmezgla atsaukumus, tos ir apstiprinājušas. Notīriet filtru, lai redzētu visu mezglu vietnes.',
              ),
              action: clear,
            },
          },
          {
            kind: 'table',
            caption: x(
              `Sites that receive revocations of the issuer ${ISSUERS[0]}, the longest without a confirmation first. The address is the administrator of the site.`,
              `Сайты, получающие отзывы издающего узла ${ISSUERS[0]}; сначала те, что дольше всех без подтверждения. Адрес — администратор сайта.`,
              `Vietnes, kas saņem izdevējmezgla ${ISSUERS[0]} atsaukumus; vispirms tās, kas visilgāk bez apstiprinājuma. Adrese ir vietnes administrators.`,
            ),
            head: [site, now, x('Longest unconfirmed', 'Дольше всех без подтверждения', 'Visilgāk bez apstiprinājuma'), x('Whom to notify', 'Кого уведомить', 'Kam paziņot')],
            rows: [
              lag('shop', offline(), wait(), mail(SITES.shop.domain)),
              lag('hotel', stored(), wait(), mail(SITES.hotel.domain)),
              lag('forum', st(x('Applied and confirmed', 'Применено и подтверждено', 'Piemērots un apstiprināts'), 'held'), L.none, x('Nobody', 'Никого', 'Nevienam')),
            ],
          },
          o.demo,
        ],
      };
    },
    overdue: () => ({
      title: x('Overdue confirmations', 'Просроченные подтверждения', 'Kavētie apstiprinājumi'),
      frame,
      lead: x(
        `Two sites did not confirm the end of access of ${agent.name} by 13:00 EET, 1 h 10 min ago. Until a site confirms, its access is shown as not confirmed and never as ended.`,
        `Два сайта не подтвердили прекращение доступа ${agent.name} к 13:00 EET, 1 ч 10 мин назад. Пока сайт не подтвердил, его доступ показан как неподтверждённый и никогда — как прекращённый.`,
        `Divas vietnes līdz plkst. 13:00 EET, pirms 1 h 10 min, nav apstiprinājušas ${agent.name} piekļuves izbeigšanu. Kamēr vietne nav apstiprinājusi, tās piekļuve tiek rādīta kā neapstiprināta un nekad kā izbeigta.`,
      ),
      marks,
      actsAt: 'head',
      top: [
        {
          kind: 'notice',
          title: x('A resent notice proves nothing', 'Повторное уведомление ничего не доказывает', 'Atkārtots paziņojums neko nepierāda'),
          text: x(
            `Resending delivers the same notice once more and says nothing about access. The end of access is established only when the site answers that it applied revision ${rev}, or when a check at the site shows that ${agent.name} can no longer act there.`,
            `Повторная отправка ещё раз доставляет то же уведомление и ничего не говорит о доступе. Прекращение доступа установлено, только когда сайт отвечает, что применил ревизию ${rev}, или когда проверка на сайте показывает, что ${agent.name} там больше не может действовать.`,
            `Atkārtota sūtīšana vēlreiz piegādā to pašu paziņojumu un par piekļuvi neko nepasaka. Piekļuves izbeigšana ir noskaidrota tikai tad, kad vietne atbild, ka ir piemērojusi ${rev}. revīziju, vai kad pārbaude vietnē rāda, ka ${agent.name} tur vairs nevar rīkoties.`,
          ),
        },
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('2 sites with an overdue confirmation', '2 сайта с просроченным подтверждением', '2 vietnes ar kavētu apstiprinājumu'),
          head: [site, now, x('Notice', 'Уведомление', 'Paziņojums'), x('Confirmation due', 'Срок подтверждения', 'Apstiprinājuma termiņš')],
          rows: [
            { cells: [SITES.shop.name, offline(), { text: x('Not delivered', 'Не доставлено', 'Nav piegādāts'), note: x(`4 attempts, the last ${day('13:40')}`, `4 попытки, последняя — ${day('13:40')}`, `4 mēģinājumi, pēdējais ${day('13:40')}`) }, due] },
            { cells: [SITES.hotel.name, stored(), { text: x('Delivered', 'Доставлено', 'Piegādāts'), note: day('12:00') }, due] },
          ],
        },
        { kind: 'facts', rows: [[x('Shown to the owner as', 'Что видит владелец', 'Ko redz īpašnieks'), [open(), x('at both sites', 'на обоих сайтах', 'abās vietnēs')]]] },
        o.demo,
      ],
      acts: { redeliver: { text: x('Resend the notices', 'Повторить уведомления', 'Atkārtot paziņojumus'), kind: 'quiet' } },
    }),
    recovered: () => ({
      title: x('After the directory came back', 'После восстановления каталога', 'Pēc kataloga atjaunošanas'),
      frame,
      lead: x(
        `The revocation directory did not answer from 12:40 to 12:43 EET on 29 Dec 2026. Each site was then compared with the highest revision, ${rev}, and the notices it had missed were sent again.`,
        `Каталог отзывов не отвечал с 12:40 до 12:43 EET 29 декабря 2026. После этого каждый сайт сверили со старшей ревизией, ${rev}, и пропущенные им уведомления отправили повторно.`,
        `Atsaukumu katalogs neatbildēja no 12:40 līdz 12:43 EET 2026. gada 29. decembrī. Pēc tam katra vietne tika salīdzināta ar augstāko revīziju, ${rev}, un tās nesaņemtie paziņojumi tika nosūtīti atkārtoti.`,
      ),
      marks,
      blocks: [
        {
          kind: 'table',
          caption: x(`Sites compared with revision ${rev}`, `Сайты, сверенные с ревизией ${rev}`, `Vietnes, kas salīdzinātas ar ${rev}. revīziju`),
          head: [site, x('Revision at the site', 'Ревизия на сайте', 'Revīzija vietnē'), x('Notice sent again', 'Повтор уведомления', 'Paziņojuma atkārtojums'), end],
          rows: [
            { cells: [SITES.forum.name, String(rev), x('Not needed', 'Не требовался', 'Nebija vajadzīgs'), st(x('Confirmed', 'Подтверждено', 'Apstiprināts'), 'held')] },
            { cells: [SITES.hotel.name, { text: String(rev), note: x('stored', 'сохранена', 'saglabāta') }, x('Not needed', 'Не требовался', 'Nebija vajadzīgs'), open()] },
            { cells: [SITES.shop.name, { text: String(rev - 1), note: x('the site is offline', 'сайт не в сети', 'vietne ir bezsaistē') }, { text: x('Not delivered', 'Не доставлено', 'Nav piegādāts'), note: day('12:44') }, open()] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [
              x('Late event', 'Опоздавшее событие', 'Novēlots notikums'),
              x(
                `An event of revision ${rev - 1} arrived from ${SITES.forum.name} on ${day('12:50')}. It is older than revision ${rev} and changes nothing.`,
                `${day('12:50')} от ${SITES.forum.name} пришло событие ревизии ${rev - 1}. Оно старше ревизии ${rev} и ничего не меняет.`,
                `${day('12:50')} no ${SITES.forum.name} pienāca ${rev - 1}. revīzijas notikums. Tas ir vecāks par ${rev}. revīziju un neko nemaina.`,
              ),
            ],
            [x('Count', 'Счёт', 'Skaits'), [st(count, 'alert'), x('the same as before the outage', 'тот же, что до сбоя', 'tāds pats kā pirms pārtraukuma')]],
          ],
        },
        o.demo,
      ],
      extra: [toQueue],
    }),
    'appeal-linked': () => ({
      title: x('Failure linked to an appeal', 'Сбой, связанный с апелляцией', 'Kļūme, kas saistīta ar apelāciju'),
      frame,
      lead: x(
        `${SITES.forum.name} refused the registration of the agent Courier, and its owner appealed. The registration is not tried again until the appeal is decided.`,
        `${SITES.forum.name} отказал в регистрации агента Courier, и владелец агента подал апелляцию. Пока она не рассмотрена, регистрация повторно не запускается.`,
        `${SITES.forum.name} atteica aģenta Courier reģistrāciju, un tā īpašnieks iesniedza apelāciju. Kamēr tā nav izlemta, reģistrācija netiek mēģināta vēlreiz.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Failure', 'Сбой', 'Kļūme'), [st(x('Registration refused by the site', 'Сайт отказал в регистрации', 'Vietne atteica reģistrāciju'), 'over'), when(locale).yesterday]],
            [x('Agent', 'Агент', 'Aģents'), x('Courier, version 0.9, publisher unknown', 'Courier, версия 0.9, издатель неизвестен', 'Courier, versija 0.9, izdevējs nav zināms')],
            [site, [SITES.forum.name, id(SITES.forum.domain)]],
            [x('Appeal', 'Апелляция', 'Apelācija'), st(x('In review', 'На рассмотрении', 'Tiek izskatīta'), 'open')],
            [x('Retry', 'Повтор', 'Atkārtojums'), x('Held until the appeal is decided', 'Отложен до решения по апелляции', 'Atlikts līdz apelācijas lēmumam')],
            [x('Whom to notify', 'Кого уведомить', 'Kam paziņot'), x('Nobody: the appeal has its own reviewer', 'Никого: у апелляции есть свой рассматривающий', 'Nevienam: apelācijai ir savs izskatītājs')],
          ],
        },
      ],
      acts: { open: x('Open the appeal', 'Открыть апелляцию', 'Atvērt apelāciju') },
      extra: [toQueue],
    }),
    empty: () => ({
      title,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('Nothing is lagging', 'Отставаний нет', 'Kavējumu nav'),
          text: x(
            'This queue shows sites that have not confirmed a revocation, and registrations that failed. A row appears when a site misses the time for its confirmation or refuses a registration.',
            'В этой очереди — сайты, не подтвердившие отзыв доступа, и несостоявшиеся регистрации. Строка появляется, когда сайт пропускает срок подтверждения или отказывает в регистрации.',
            'Šajā rindā ir vietnes, kas nav apstiprinājušas atsaukumu, un neizdevušās reģistrācijas. Rinda parādās, kad vietne nokavē apstiprinājuma laiku vai atsaka reģistrāciju.',
          ),
        },
      ],
    }),
  };
  return states[state]?.();
};

export const d06a: Record<string, Entry> = {
  'D06-QUEUE': { build: queue, frame: 'console', nav: 'queue', base: 'all', noun: ['the queue of operations', 'очередь операций', 'operāciju rinda'], part: ['The delivery column', 'столбец доставки', 'piegādes kolonna'] },
  'D06-SEARCH': { build: search, frame: 'console', nav: 'queue', base: 'internal', noun: ['the search results', 'результаты поиска', 'meklēšanas rezultāti'], part: ['The matches by external ID', 'совпадения по внешнему ID', 'atbilstības pēc ārējā ID'] },
  'D06-OPERATION': { build: operation, frame: 'console', nav: 'queue', base: 'overview', noun: ['the operation', 'операция', 'operācija'], part: ['The delivery status', 'статус доставки', 'piegādes statuss'] },
  'D06-RECONCILE': { build: reconcile, frame: 'console', nav: 'queue', base: 'confirm', noun: ['the state of the source', 'состояние источника', 'avota stāvoklis'], part: ['The last reading', 'последнее чтение', 'pēdējais nolasījums'] },
  'D06-REDELIVER': { build: redeliver, frame: 'console', nav: 'queue', base: 'detail', noun: ['the delivery', 'доставка', 'piegāde'], part: ['The list of attempts', 'список попыток', 'mēģinājumu saraksts'] },
  'D06-INVESTIGATE': { build: investigate, frame: 'console', nav: 'queue', base: 'open', noun: ['the investigation', 'расследование', 'izmeklēšana'], part: ['The answers of those asked', 'ответы опрошенных', 'aptaujāto atbildes'] },
  'D06-COMPENSATE': { build: compensate, frame: 'console', nav: 'queue', base: 'eligible', noun: ['the compensations', 'компенсации', 'kompensācijas'], part: ['The limits per item', 'пределы по позициям', 'robežas pa pozīcijām'] },
  'D06-DISPUTE': { build: dispute, frame: 'console', nav: 'disputes', base: 'list', noun: ['the disputes', 'споры', 'strīdi'], part: ['The ages of the disputes', 'давность споров', 'strīdu vecums'] },
  'D06-REVOCATIONS': { build: revocations, frame: 'console', nav: 'revocations', base: 'queue', noun: ['the revocation queue', 'очередь отзыва доступа', 'atsaukumu rinda'], part: ['The state of one site', 'состояние одного сайта', 'vienas vietnes stāvoklis'] },
};
