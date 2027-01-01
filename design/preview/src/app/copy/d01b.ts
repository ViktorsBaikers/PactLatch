// D01, after the decision: the result of an operation, a group, the receipt, the history, the evidence and a dispute.
// Action, fact check, delivery and group are four facts and are never merged. Every name, amount and moment is fictional.
import { AGREED, CURRENCY, DELTA, NOW, SITES, agent, airline, amount, money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Row } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import { ORG, PEOPLE, frame as shell, noAnswer, trace, when } from './common';
import { OPS } from './d01a';
import { GRANT_LEFT, GRANT_SPENT, IDS, ITEMS, SHOP_ORDER, axes, deal, mark, type State } from './deal';
import { STAFF } from './ops';

// The mismatch scene: what the airline's own record shows against the approved total.
const CHARGED = NOW.total + DELTA;
const OVER = CHARGED - NOW.total;
// The cheapest candidate of the scene in which nothing fits the limit, and the candidate that lost because it cannot be canceled free of charge.
const TOO_DEAR = 27100;
const NO_CANCEL = 26200;
const ISSUER = 'pactlatch.example';
// The records of the story beside the flight: the stay, the guidebook, the refund, and the booking that a revocation stopped before it was sent.
const STAY = { operation: OPS.stay, receipt: 'rcp_8k2f5w7d' };
const BOOK = { operation: 'op_3k8w5r1b', receipt: 'rcp_2j6v9n4e' };
const REFUND = { operation: IDS.refund, receipt: 'rcp_3v7c1m5x' };
const STOPPED = 'op_2q6w8n1d';
const STOPPED_SUM = 11800;
// The booking that ran under the standing grant.
const UNDER_GRANT = { operation: 'op_1d6a8f3b', receipt: 'rcp_3t7v5q2k', grant: 'grt_3p8v1t' };
// The attempt that a new operation replaced, the search that found nothing, the order of three items inside one shop, and the dispute about an outcome nobody knows.
const REPLACED = 'op_7n4b2j9s';
const UNFIT = 'op_5v1h8g3c';
const SHOP_GROUP = 'grp_7d4k1m';
const OPEN_DISPUTE = 'dsp_6m2t9h';
// The receipts of the outcomes without effect, each its own record.
const EMPTY = { 'sold-out': 'rcp_4d9h2s6a', unavailable: 'rcp_7n3e8b5q', revoked: 'rcp_1y6k4u9c', 'no-effect': 'rcp_8p5r1j3f' };

type Rows = [string, Cell | Cell[]][];
type Marks = Parameters<typeof axes>[1];
// The environment stands once on a page: in the first list of its facts.
const placed = (blocks: Block[], env: Rows[number]): Block[] => {
  const at = blocks.findIndex((block) => block.kind === 'facts');
  return blocks.map((block, i) => (i === at && block.kind === 'facts' ? { ...block, rows: [...block.rows, env] } : block));
};

// A receipt whose attempts ended without an acknowledgment: whether it arrived is not known, so it is never called undelivered.
export const noAck = (locale: Locale): State => ({ ...deal(locale).delivery.dead_letter, text: say3(locale)('Not acknowledged', 'Ответа о получении нет', 'Atbildes par saņemšanu nav') });

const kit = (locale: Locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const m = (minor: number) => money(minor, locale);
  const id = (text: string): Cell => ({ text, code: true });
  // A moment of the same day that the deal does not name.
  const day = (hm: string) => x(`29 Dec 2026, ${hm} EET`, `29 декабря 2026, ${hm} EET`, `2026. gada 29. decembrī, ${hm} EET`);
  const rev = (n: number) => x(`revision ${n}`, `версия условий ${n}`, `noteikumu ${n}. versija`);
  // The trip before any of its items was carried out.
  const unstarted: State = { code: 'not_started', tone: 'open', text: x('Not started yet', 'Ещё не начата', 'Vēl nav sākta') };
  // The ticket is a required fact of a flight: no result is complete and no receipt is signed without it.
  const ticket = (at: string): [string, Cell | Cell[]] => [d.stages.ticket, [mark(d.stages.issued), x(`read ${at}`, `прочитан ${at}`, `nolasīta ${at}`)]];
  return {
    unstarted,
    ticket,
    x,
    d,
    m,
    id,
    day,
    rev,
    over: money(OVER, locale, true),
    // Said on every result and receipt: a test booking never reads as a real one.
    env: [shell(locale).envLabel, shell(locale).env.test] as Rows[number],
    // A way to another page of the same operation: a text link, so that it never competes with the action of the state.
    nav: (text: string) => ({ text, kind: 'plain' as const }),
    // Said in every state whose outcome is not known.
    calm: x(
      'Nothing is repeated. A time-out is not a refusal: sending again could book twice.',
      'Ничего не повторяется. Тайм-аут — это не отказ: повторная отправка могла бы создать вторую бронь.',
      'Nekas netiek atkārtots. Noildze nav atteikums: atkārtota sūtīšana varētu izveidot otru rezervāciju.',
    ),
    L: {
      operation: x('Operation', 'Операция', 'Operācija'),
      receipt: x('Receipt', 'Квитанция', 'Kvīts'),
      booking: x('Booking reference', 'Номер брони', 'Rezervācijas numurs'),
      request: x('Request at Linnet Air', 'Запрос у Linnet Air', 'Pieprasījums Linnet Air'),
      approved: x('You approved', 'Вы одобрили', 'Jūs apstiprinājāt'),
      charged: x('Charged', 'Списано', 'Iekasēts'),
      charge: x('Observed charge', 'Наблюдаемое списание', 'Novērotais maksājums'),
      nothing: x('Nothing', 'Ничего', 'Nekas'),
      none: x('None', 'Нет', 'Nav'),
      observed: x('Observed', 'Наблюдение', 'Novērots'),
      source: x('Source', 'Источник', 'Avots'),
      sent: x('Command sent to Linnet Air', 'Команда отправлена в Linnet Air', 'Komanda nosūtīta Linnet Air'),
      command: x('Command to Linnet Air', 'Команда в Linnet Air', 'Komanda uz Linnet Air'),
      notSent: x('Not sent', 'Не отправлена', 'Nav nosūtīta'),
      delivered: x('Delivered to Linnet Air', 'Доставлено в Linnet Air', 'Piegādāts Linnet Air'),
      noDelivery: x('Nothing to deliver', 'Доставлять нечего', 'Nav ko piegādāt'),
      local: x('Local connection', 'Локальное подключение', 'Lokālais savienojums'),
      basis: x('Basis', 'Основание', 'Pamats'),
      trace: x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'),
      reason: x('Reason', 'Причина', 'Iemesls'),
      first: x('First approval', 'Первое одобрение', 'Pirmais apstiprinājums'),
      second: x('Second approval', 'Второе одобрение', 'Otrais apstiprinājums'),
      installation: x('Installation', 'Установка', 'Instalācija'),
      incident: x('Incident', 'Инцидент', 'Incidents'),
      open: x('Open', 'Открыт', 'Atvērts'),
      reserve: x('Reserve', 'Резерв', 'Rezerve'),
      released: x(`${d.now} released`, `${d.now} освобождены`, `${d.now} atbrīvoti`),
      effect: x('Effect', 'Эффект', 'Ietekme'),
      mode: x('Mode', 'Режим', 'Režīms'),
      compensation: x('Compensation', 'Компенсация', 'Kompensācija'),
      laptop: x('Laptop', 'Ноутбук', 'Klēpjdators'),
      reference: x('Reference', 'Номер спора', 'Strīda numurs'),
      state: x('State', 'Состояние', 'Stāvoklis'),
    },
    A: {
      receipt: x('Open the receipt', 'Открыть квитанцию', 'Atvērt kvīti'),
      history: x('Open the history', 'Открыть историю', 'Atvērt vēsturi'),
      reread: x('Read the status again', 'Перечитать статус', 'Nolasīt statusu vēlreiz'),
      dispute: x('Open a dispute', 'Открыть спор', 'Pieteikt strīdu'),
      home: x('Go to Home', 'На главную', 'Uz sākumu'),
      trip: x('Open the trip', 'Открыть поездку', 'Atvērt ceļojumu'),
      result: x('Open the result', 'Открыть результат', 'Atvērt rezultātu'),
      diff: x('See the difference', 'Показать расхождение', 'Skatīt atšķirību'),
      changes: x('Review the changes', 'Посмотреть изменения', 'Izskatīt izmaiņas'),
      export: x('Export the receipt', 'Экспортировать квитанцию', 'Eksportēt kvīti'),
      print: x('Print the receipt', 'Напечатать квитанцию', 'Drukāt kvīti'),
      verify: x('Verify the receipt', 'Проверить квитанцию', 'Pārbaudīt kvīti'),
      cancel: x('Cancel the operation', 'Отменить операцию', 'Atcelt operāciju'),
      newTerms: x('Ask for new terms', 'Запросить новые условия', 'Lūgt jaunus noteikumus'),
      compensation: x('Open the compensation', 'Открыть компенсацию', 'Atvērt kompensāciju'),
    },
  };
};

const result: AppBuild = (state, locale, w) => {
  const { x, d, m, id, day, rev, over, env, calm, nav, unstarted, ticket, L, A } = kit(locale);
  const order = d.shopOrder;
  const pay = d.stages.record.payment;
  // The head of the page is the outcome in words; the object it belongs to stands in the path above it.
  const heads: Record<string, string> = {
    'committed-match': x('Booked, and the facts match', 'Забронировано, факты совпадают', 'Rezervēts, fakti sakrīt'),
    'committed-ack-pending': x('Booked, the receipt is on its way', 'Забронировано, квитанция доставляется', 'Rezervēts, kvīts vēl tiek piegādāta'),
    'queued-first': x('Approved, not sent yet', 'Одобрено, ещё не отправлено', 'Apstiprināts, vēl nav nosūtīts'),
    recovered: x('Booked: the lost answer was found', 'Забронировано: ответ найден в записях', 'Rezervēts: atbilde atrasta ierakstos'),
    queued: x('Approved, not sent yet', 'Одобрено, ещё не отправлено', 'Apstiprināts, vēl nav nosūtīts'),
    executing: x('Being carried out at Linnet Air', 'Выполняется в Linnet Air', 'Tiek izpildīts pie Linnet Air'),
    'pending-verification': x('Accepted, not verified yet', 'Принято, ещё не проверено', 'Pieņemts, vēl nav pārbaudīts'),
    indeterminate: x('Sent, the outcome is not known', 'Отправлено, исход неизвестен', 'Nosūtīts, iznākums nav zināms'),
    investigating: x('The outcome is being established', 'Исход выясняется', 'Iznākums tiek noskaidrots'),
    'committed-mismatch': x('Booked, but the charge differs', 'Забронировано, но списание другое', 'Rezervēts, bet maksājums atšķiras'),
    review: x('Not booked: the price changed', 'Не забронировано: цена изменилась', 'Nav rezervēts: cena mainījās'),
    hold: x('On hold: a fact is missing', 'Приостановлено: не хватает факта', 'Apturēts: trūkst fakta'),
    superseded: x('Replaced by a new operation', 'Заменена новой операцией', 'Aizstāta ar jaunu operāciju'),
    'sold-out': x('Not booked: no seats left', 'Не забронировано: мест нет', 'Nav rezervēts: vietu vairs nav'),
    'found-late': x('Booked: the records answered late', 'Забронировано: записи ответили поздно', 'Rezervēts: ieraksti atbildēja vēlu'),
    'accepted-differs': x('Accepted for another amount', 'Принято на другую сумму', 'Pieņemts par citu summu'),
    'expired-approved': x('Approved, but expired before sending', 'Одобрено, но истекло до отправки', 'Apstiprināts, bet beidzās pirms sūtīšanas'),
    'second-refused': x('A second person refused', 'Второй человек отказал', 'Otrs cilvēks atteica'),
    'queued-second': x('Approved by two people, not sent yet', 'Одобрено двумя людьми, не отправлено', 'Divi cilvēki apstiprināja, nav nosūtīts'),
    'second-match': x('Booked on two approvals', 'Забронировано по двум одобрениям', 'Rezervēts pēc diviem apstiprinājumiem'),
    'revoked-accepted': x('Sent before you revoked, now accepted', 'Отправлено до вашего отзыва, теперь принято', 'Nosūtīts pirms jūsu atsaukuma, tagad pieņemts'),
    'revoked-booked': x('Booked: sent before you revoked', 'Забронировано: отправлено до отзыва', 'Rezervēts: nosūtīts pirms atsaukuma'),
    'revoked-not-booked': x('Proven: no booking was made', 'Доказано: брони нет', 'Pierādīts: rezervācijas nav'),
    unavailable: x('Not booked: nothing fits', 'Не забронировано: ничего не подходит', 'Nav rezervēts: nekas neatbilst'),
    expired: x('Expired without a decision', 'Истекло без решения', 'Beidzās bez lēmuma'),
    denied: x('You refused, no order was sent', 'Вы отказались, заказ не отправлен', 'Jūs atteicāties, pasūtījums nav nosūtīts'),
    'revoked-before-send': x('Revoked before anything was sent', 'Отозвано до отправки', 'Atsaukts pirms nosūtīšanas'),
    'revoked-after-send': x('Revoked after sending, outcome not known', 'Отозвано после отправки, исход неизвестен', 'Atsaukts pēc nosūtīšanas, iznākums nav zināms'),
    cancelled: x('Canceled before sending', 'Отменено до отправки', 'Atcelts pirms nosūtīšanas'),
    failed: x('Proven: nothing happened', 'Доказано: ничего не произошло', 'Pierādīts: nekas nenotika'),
    'signature-pending': x('Booked, the receipt is not signed', 'Забронировано, квитанция не подписана', 'Rezervēts, kvīts nav parakstīta'),
    'compensation-linked': x('Booked, the difference was refunded', 'Забронировано, разница возвращена', 'Rezervēts, starpība atmaksāta'),
    stages: x('Paid, the ticket is not confirmed', 'Оплачено, билет не подтверждён', 'Samaksāts, biļete nav apstiprināta'),
    reopen: x('The result, as it was recorded', 'Результат в том виде, как записан', 'Rezultāts, kāds tas tika ierakstīts'),
  };
  // The states differ in the marks, the lead, a few facts and the ways forward.
  const page = (lead: string, of: Marks, rows: Rows, more: Partial<AppSpec> = {}, tail: Block[] = [], operation: string = IDS.operation, route: string = d.route): AppSpec => ({
    title: heads[state] ?? d.what,
    crumb: d.what,
    lead,
    marks: axes(d, of),
    blocks: [{ kind: 'facts', rows: [[L.operation, id(operation)], env, [d.c.labels.recipient, [d.recipient.name, id(d.recipient.domain)]], [d.c.labels.flight, route], ...rows] }, ...tail],
    ...more,
  });
  // The flight is one of the three items of the trip: with it done the trip is done, without it the trip is partly done.
  const { completed, partial, needs_attention: attention } = d.group;
  const done: Marks = { action: d.action.committed, check: d.check.match, delivery: d.delivery.acknowledged, group: completed };
  // The result of something other than the flight, or of a branch: what was read, and a receipt that is not issued yet.
  const short = (title: string, crumb: string, lead: string, operation: string, site: { name: string; domain: string }, rows: Rows, group: State = d.group.none): AppSpec => ({
    title,
    crumb,
    lead,
    marks: axes(d, { ...done, delivery: d.delivery.pending, group }),
    blocks: [{ kind: 'facts', rows: [[L.operation, id(operation)], env, [d.c.labels.recipient, [site.name, id(site.domain)]], ...rows, [L.receipt, x('Not issued yet', 'Ещё не выпущена', 'Vēl nav izsniegta')]] }],
    acts: { history: { text: A.history, kind: 'quiet' }, home: nav(A.home) },
  });
  // One item of the trip at 14:09 EET: done itself, while the trip is not.
  const itemOf = (title: string, crumb: string, lead: string, rows: Rows): AppSpec => ({
    title,
    crumb,
    lead,
    marks: [...axes(d, done).slice(0, 3), [d.axes.group, { text: partial.text, tone: partial.tone, note: x('at 14:09 EET', 'на 14:09 EET', 'plkst. 14:09 EET') }]],
    blocks: [{ kind: 'facts', rows }],
    acts: { receipt: { text: A.receipt, kind: 'quiet' }, group: nav(A.trip) },
  });
  // No effect: there is nothing to check against what was agreed.
  const none = (action: State, delivery: State = d.delivery.acknowledged): Marks => ({ action, check: d.check.none, delivery, group: partial });
  const open = (action: State, check: State = d.check.pending): Marks => ({ action, check, delivery: d.delivery.pending, group: partial });
  const approved: Rows[number] = [L.approved, [d.now, rev(2), d.at.decided]];
  const booking: Rows[number] = [L.booking, id(IDS.booking)];
  const observed: Rows[number] = [x('Booking and charge read', 'Бронь и списание прочитаны', 'Rezervācija un maksājums nolasīti'), d.at.observed];
  const request: Rows[number] = [L.request, id(IDS.request)];
  const first: Rows[number] = [L.first, [PEOPLE.owner, d.at.decided]];
  const second: Rows[number] = [L.second, [PEOPLE.curator, day('14:16')]];
  const sent: Rows[number] = [L.sent, d.at.sent];
  const nothing: Rows[number] = [L.charged, L.nothing];
  // No command left, and the receipt of the outcome is a delivery of its own: the two are never one row.
  const noCommand: Rows[number] = [L.command, L.notSent];
  const noEffect = x('The receipt of this outcome: nothing was done', 'Квитанция этого исхода: ничего не сделано', 'Šī iznākuma kvīts: nekas nav izdarīts');
  const delivered = (what: string, at: string = d.at.acked): Rows[number] => [L.delivered, [what, x(`received ${at}`, `получена ${at}`, `saņemta ${at}`)]];
  const undelivered: Rows[number] = [L.delivered, L.noDelivery];
  const charge: Rows[number] = [L.charge, [m(CHARGED), pay, d.at.observed]];
  const reserved: Rows[number] = [L.reserve, x(`${d.now} stays reserved until the outcome is established`, `${d.now} остаются в резерве, пока исход не установлен`, `${d.now} paliek rezervē, līdz iznākums ir noskaidrots`)];
  // A grant ends where it was given. The airline holds no account of the agent, so it has nothing to end and nothing to confirm.
  const confirmed: Rows[number] = [
    x('Confirmed by Linnet Air', 'Подтверждение Linnet Air', 'Linnet Air apstiprinājums'),
    x('Not needed: the grant ended at PactLatch at once', 'Не нужно: поручение сразу прекращено в PactLatch', 'Nav vajadzīgs: pilnvarojums uzreiz izbeigts PactLatch'),
  ];
  const revokedAt: Rows[number] = [x('Grant', 'Поручение', 'Pilnvarojums'), [{ text: d.action.revoked.text, tone: 'over' }, day('14:13')]];
  const proof: Rows[number] = [x('Proof', 'Доказательство', 'Pierādījums'), [d.stages.record.booking, pay, day('14:20')]];
  const noReceipt: Rows[number] = [L.receipt, x('Not issued yet', 'Ещё не выпущена', 'Vēl nav izsniegta')];
  const record = (name: string) => x(`System of record: ${name}`, `Система учёта: ${name}`, `Uzskaites sistēma: ${name}`);
  const timeout = x('The deadline passed', 'Срок сверки истёк', 'Termiņš beidzās');
  const states: Record<string, () => AppSpec> = {
    'committed-match': () =>
      page(
        x(
          `Linnet Air booked the flight for ${d.now}. The airline's own record matches what you approved, and the receipt was delivered.`,
          `Linnet Air забронировала рейс за ${d.now}. Запись самой авиакомпании совпадает с тем, что вы одобрили, квитанция доставлена.`,
          `Linnet Air rezervēja lidojumu par ${d.now}. Aviokompānijas ieraksts sakrīt ar jūsu apstiprināto, un kvīts ir piegādāta.`,
        ),
        done,
        [approved, [d.stages.booking, [mark(d.stages.held), id(IDS.booking)]], [d.stages.payment, [mark(d.stages.paid), d.now]], [d.stages.ticket, [mark(d.stages.issued), x(`issued and read ${d.at.issued}`, `выпущен и прочитан ${d.at.issued}`, `izdota un nolasīta ${d.at.issued}`)]], observed, [L.receipt, [{ text: IDS.receipt, code: true, part: true }, x(`received by Linnet Air, ${d.at.acked}`, `получена Linnet Air, ${d.at.acked}`, `Linnet Air saņēma, ${d.at.acked}`)]]],
        { acts: { receipt: A.receipt, history: nav(A.history), group: nav(A.trip) } },
      ),
    'committed-ack-pending': () =>
      page(
        x(
          `Linnet Air booked the flight for ${d.now}, and the facts match. The receipt is still on its way: Linnet Air has not acknowledged it yet.`,
          `Linnet Air забронировала рейс за ${d.now}, факты совпадают. Квитанция ещё доставляется: Linnet Air пока не ответила, что получила её.`,
          `Linnet Air rezervēja lidojumu par ${d.now}, un fakti sakrīt. Kvīts vēl tiek piegādāta: Linnet Air vēl nav atbildējusi, ka to saņēma.`,
        ),
        { ...done, delivery: d.delivery.retry_wait },
        [approved, booking, ticket(d.at.issued), observed, [x('Receipt delivery', 'Доставка квитанции', 'Kvīts piegāde'), x(`Sent ${d.at.issued}; Linnet Air has not acknowledged it yet`, `Отправлена ${d.at.issued}; ответа о получении от Linnet Air пока нет`, `Nosūtīta ${d.at.issued}; atbildes par saņemšanu no Linnet Air vēl nav`)]],
        {
          top: [
            {
              kind: 'notice',
              title: x('The booking is not repeated', 'Бронь не повторяется', 'Rezervācija netiek atkārtota'),
              text: x(
                'Only the same receipt is delivered again. A redelivery is not a new order.',
                'Повторно доставляется только та же квитанция. Повторная доставка — это не новый заказ.',
                'Atkārtoti tiek piegādāta tikai tā pati kvīts. Atkārtota piegāde nav jauns pasūtījums.',
              ),
            },
          ],
          acts: { receipt: A.receipt, history: nav(A.history) },
          events: { acked: x('The receipt was acknowledged', 'Квитанция получена', 'Kvīts saņemta') },
        },
      ),
    queued: () =>
      page(
        x(
          `You approved ${d.now} at 14:12 EET. The command waits for admission, and nothing has been sent to Linnet Air.`,
          `Вы одобрили ${d.now} в 14:12 EET. Команда ждёт допуска, в Linnet Air ничего не отправлено.`,
          `Jūs apstiprinājāt ${d.now} plkst. 14:12 EET. Komanda gaida pielaidi, un uz Linnet Air nekas nav nosūtīts.`,
        ),
        open(d.action.queued),
        [
          approved,
          noCommand,
          [x('Before sending', 'Перед отправкой', 'Pirms nosūtīšanas'), x('Your one-time permission, the total and the terms are checked again', 'Ваше разовое разрешение, итог и условия проверяются ещё раз', 'Jūsu vienreizējā atļauja, kopsumma un noteikumi tiek pārbaudīti vēlreiz')],
          nothing,
        ],
        {
          acts: {
            cancel: {
              text: A.cancel,
              kind: 'quiet',
              says: x(
                'Nothing is sent. The operation closes as canceled, with no effect and no charge.',
                'Ничего не отправляется. Операция закрывается как отменённая: без эффекта и без списания.',
                'Nekas netiek nosūtīts. Operācija tiek slēgta kā atcelta: bez ietekmes un bez maksājuma.',
              ),
            },
          },
          events: {
            executing: x('The command was admitted', 'Команда допущена', 'Komanda pielaista'),
            expired: x('The offer expired first', 'Сначала истёк срок предложения', 'Vispirms beidzās termiņš'),
          },
        },
      ),
    // Two people approve: nothing leaves before the second of them, and both stand in every record that follows.
    'queued-second': () =>
      page(
        x(
          `Both approvals of ${d.now} are recorded, the second at 14:16 EET. The command waits for admission, and nothing has been sent to Linnet Air.`,
          `Оба одобрения на ${d.now} записаны, второе в 14:16 EET. Команда ждёт допуска, в Linnet Air ничего не отправлено.`,
          `Abi apstiprinājumi par ${d.now} ir ierakstīti, otrais plkst. 14:16 EET. Komanda gaida pielaidi, un uz Linnet Air nekas nav nosūtīts.`,
        ),
        open(d.action.queued),
        [first, second, noCommand, nothing],
        { acts: { history: { text: A.history, kind: 'quiet' } }, events: { booked: x('The airline booked the seat', 'Авиакомпания забронировала место', 'Aviokompānija rezervēja vietu') } },
      ),
    'second-match': () =>
      page(
        x(
          `Linnet Air booked the flight for ${d.now} after the second approval. Its own record matches what you both approved.`,
          `Linnet Air забронировала рейс за ${d.now} после второго одобрения. Её запись совпадает с тем, что вы оба одобрили.`,
          `Linnet Air rezervēja lidojumu par ${d.now} pēc otrā apstiprinājuma. Tās ieraksts sakrīt ar to, ko abi apstiprinājāt.`,
        ),
        done,
        [
          first,
          second,
          [L.sent, day('14:16')],
          booking,
          [L.charged, [d.now, x(`read ${day('14:17')}`, `прочитано ${day('14:17')}`, `nolasīts ${day('14:17')}`)]],
          ticket(day('14:17')),
          [L.receipt, [id(IDS.receipt), x(`received by Linnet Air, ${day('14:18')}`, `получена Linnet Air, ${day('14:18')}`, `Linnet Air saņēma, ${day('14:18')}`)]],
        ],
        { acts: { receipt: A.receipt, history: nav(A.history) } },
      ),
    'queued-first': () =>
      page(
        x(
          `You approved ${d.agreed} at 14:04 EET. The terms are checked once more before the command leaves, and nothing has been sent to Linnet Air.`,
          `Вы одобрили ${d.agreed} в 14:04 EET. Перед отправкой условия проверяются ещё раз, в Linnet Air ничего не отправлено.`,
          `Jūs apstiprinājāt ${d.agreed} plkst. 14:04 EET. Pirms nosūtīšanas noteikumi tiek pārbaudīti vēlreiz, un uz Linnet Air nekas nav nosūtīts.`,
        ),
        { ...open(d.action.queued), group: unstarted },
        [[L.approved, [d.agreed, rev(1), d.at.agreed]], noCommand, nothing],
        { events: { changed: x('The airline raised its fee', 'Авиакомпания подняла сбор', 'Aviokompānija paaugstināja maksu') } },
      ),
    'hotel-match': () =>
      itemOf(
        x('The stay is booked, the facts match', 'Номер забронирован, факты совпадают', 'Numurs rezervēts, fakti sakrīt'),
        d.items.hotel,
        x(
          `Hotel Linden reserved 3 nights for ${m(ITEMS.hotel)}. Its own record matches what you approved.`,
          `Hotel Linden забронировал 3 ночи за ${m(ITEMS.hotel)}. Его собственная запись совпадает с тем, что вы одобрили.`,
          `Hotel Linden rezervēja 3 naktis par ${m(ITEMS.hotel)}. Tās ieraksts sakrīt ar jūsu apstiprināto.`,
        ),
        [
          [L.operation, id(STAY.operation)],
          env,
          [d.c.labels.recipient, [d.hotel.name, id(d.hotel.domain)]],
          [L.approved, [m(ITEMS.hotel), day('14:08')]],
          [d.c.terms.cancellation, x('Not free: you approved the changed rule', 'Не бесплатная: вы одобрили изменённое правило', 'Nav bez maksas: jūs apstiprinājāt mainīto noteikumu')],
          [L.charged, [m(ITEMS.hotel), x(`read ${day('14:09')}`, `прочитано ${day('14:09')}`, `nolasīts ${day('14:09')}`)]],
          [L.receipt, [id(STAY.receipt), x('received by Hotel Linden', 'получена Hotel Linden', 'Hotel Linden saņēma')]],
        ],
      ),
    'book-match': () =>
      itemOf(
        x('The guidebook is ordered, the facts match', 'Путеводитель заказан, факты совпадают', 'Ceļvedis pasūtīts, fakti sakrīt'),
        d.items.book,
        x(
          `${d.shop.name} took one order for ${m(ITEMS.book)}. Its own record matches what you agreed to.`,
          `${d.shop.name} принял один заказ на ${m(ITEMS.book)}. Его собственная запись совпадает с тем, на что вы согласились.`,
          `${d.shop.name} pieņēma vienu pasūtījumu par ${m(ITEMS.book)}. Tā ieraksts sakrīt ar to, kam jūs piekritāt.`,
        ),
        [
          [L.operation, id(BOOK.operation)],
          env,
          [d.c.labels.recipient, [d.shop.name, id(d.shop.domain)]],
          [d.c.labels.agreed, [m(ITEMS.book), d.at.agreed]],
          [L.charged, [m(ITEMS.book), x(`read ${day('14:05')}`, `прочитано ${day('14:05')}`, `nolasīts ${day('14:05')}`)]],
          [L.receipt, [id(BOOK.receipt), x(`received by ${d.shop.name}`, `получена ${d.shop.name}`, `${d.shop.name} saņēma`)]],
        ],
      ),
    'new-offer-match': () =>
      short(
        x('Booked on the new offer', 'Забронировано по новому предложению', 'Rezervēts pēc jaunā piedāvājuma'),
        d.what,
        x(
          `Linnet Air booked the flight for ${d.now}. Its own record matches the new offer you approved.`,
          `Linnet Air забронировала рейс за ${d.now}. Её запись совпадает с новым предложением, которое вы одобрили.`,
          `Linnet Air rezervēja lidojumu par ${d.now}. Tās ieraksts sakrīt ar jauno piedāvājumu, ko apstiprinājāt.`,
        ),
        OPS.newOffer,
        d.recipient,
        [
          [d.c.labels.flight, d.route],
          [x('Offer', 'Предложение', 'Piedāvājums'), id(IDS.nextOffer)],
          [L.approved, [d.now, day('14:48')]],
          [L.booking, id('LA4TN8')],
          [L.charged, [d.now, x(`read ${day('14:49')}`, `прочитано ${day('14:49')}`, `nolasīts ${day('14:49')}`)]],
          ticket(day('14:49')),
        ],
        completed,
      ),
    'card-changed': () =>
      short(
        x('The card was changed', 'Карта сменена', 'Karte ir nomainīta'),
        x('Payment card', 'Платёжная карта', 'Maksājumu karte'),
        x('Linnet Air charges the card ending in 9026 from now on. Its own record matches what you approved.', 'Linnet Air впредь списывает с карты на 9026. Её запись совпадает с тем, что вы одобрили.', 'Linnet Air turpmāk iekasē no kartes ar 9026. Tās ieraksts sakrīt ar jūsu apstiprināto.'),
        OPS.card,
        d.recipient,
        [
          [x('Card charged now', 'Карта сейчас', 'Pašreizējā karte'), [x('Ending in 9026', 'Оканчивается на 9026', 'Beidzas ar 9026'), x(`read ${d.at.observed}`, `прочитано ${d.at.observed}`, `nolasīts ${d.at.observed}`)]],
          [x('In place of', 'Вместо', 'Iepriekšējās vietā'), x('Ending in 4417', 'Оканчивается на 4417', 'Beidzas ar 4417')],
          [x('Approved', 'Одобрено', 'Apstiprināts'), d.at.decided],
          nothing,
        ],
      ),
    'post-published': () =>
      short(
        x('The post is published', 'Запись опубликована', 'Ieraksts ir publicēts'),
        x('Public post', 'Общедоступная запись', 'Publisks ieraksts'),
        x('Quay Forum published one post, and anyone can read it. The stored post matches what you approved.', 'Quay Forum опубликовал одну запись, прочитать её может любой. Сохранённая запись совпадает с тем, что вы одобрили.', 'Quay Forum publicēja vienu ierakstu, un to var lasīt ikviens. Saglabātais ieraksts sakrīt ar jūsu apstiprināto.'),
        OPS.post,
        SITES.forum,
        [
          [x('Author shown', 'Указанный автор', 'Norādītais autors'), id(SITES.forum.link)],
          [x('Audience', 'Аудитория', 'Auditorija'), x('Public: anyone, without signing in', 'Общедоступно: любой, без входа', 'Publiska: ikviens, bez pierakstīšanās')],
          [x('Approved', 'Одобрено', 'Apstiprināts'), d.at.decided],
          [x('Post read back', 'Запись перечитана', 'Ieraksts nolasīts'), d.at.observed],
        ],
      ),
    'shop-new-match': () =>
      short(
        x('Ordered on the new terms', 'Заказано по новым условиям', 'Pasūtīts pēc jaunajiem noteikumiem'),
        order.number,
        x(
          `${order.name} placed one test order for ${order.totalNow}. The stored order equals revision 2, which you approved.`,
          `${order.name} оформил один тестовый заказ на ${order.totalNow}. Сохранённый заказ совпадает с одобренной вами версией условий 2.`,
          `${order.name} noformēja vienu testa pasūtījumu par ${order.totalNow}. Saglabātais pasūtījums sakrīt ar jūsu apstiprināto 2. noteikumu versiju.`,
        ),
        SHOP_ORDER.operation,
        order,
        [
          [x('Order', 'Заказ', 'Pasūtījums'), [order.number, order.item]],
          [L.approved, [order.totalNow, d.at.decided]],
          [L.charged, [order.totalNow, x('test payment', 'тестовый платёж', 'testa maksājums')]],
          [x('Stored order read back', 'Сохранённый заказ перечитан', 'Saglabātais pasūtījums nolasīts'), d.at.observed],
        ],
      ),
    'shop-match': () => ({
      title: x('Ordered, and the facts match', 'Заказано, факты совпадают', 'Pasūtīts, fakti sakrīt'),
      crumb: order.number,
      lead: x(
        `${order.name} placed one test order for ${order.total}. The stored order was read back and equals what you approved.`,
        `${order.name} оформил один тестовый заказ на ${order.total}. Сохранённый заказ перечитан и совпадает с тем, что вы одобрили.`,
        `${order.name} noformēja vienu testa pasūtījumu par ${order.total}. Saglabātais pasūtījums nolasīts un sakrīt ar jūsu apstiprināto.`,
      ),
      marks: axes(d, { ...done, group: d.group.none }),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [L.operation, id(SHOP_ORDER.operation)],
            env,
            [d.c.labels.recipient, [order.name, id(order.domain)]],
            [x('Order', 'Заказ', 'Pasūtījums'), [order.number, order.item]],
            [L.approved, [order.total, d.at.decided]],
            [L.charged, order.paid],
            [x('Stored order read back', 'Сохранённый заказ перечитан', 'Saglabātais pasūtījums nolasīts'), d.at.observed],
            [L.receipt, [id(SHOP_ORDER.receipt), x(`received by ${order.name}`, `получена ${order.name}`, `${order.name} saņēma`)]],
          ],
        },
      ],
      acts: { receipt: { text: A.receipt, kind: 'quiet' } },
    }),
    recovered: () =>
      page(
        x(
          `Linnet Air had booked the flight for ${d.now}, but its answer was lost. Its records were read at 14:20 EET and match what you approved.`,
          `Linnet Air забронировала рейс за ${d.now}, но её ответ потерялся. Записи прочитаны в 14:20 EET и совпадают с тем, что вы одобрили.`,
          `Linnet Air bija rezervējusi lidojumu par ${d.now}, taču tās atbilde pazuda. Ieraksti nolasīti plkst. 14:20 EET un sakrīt ar jūsu apstiprināto.`,
        ),
        done,
        [
          approved,
          sent,
          booking,
          [L.charged, [d.now, x(`read ${day('14:20')}`, `прочитано ${day('14:20')}`, `nolasīts ${day('14:20')}`)]],
          ticket(day('14:20')),
          [L.receipt, [id(IDS.receipt), x(`issued ${day('14:21')}`, `выпущена ${day('14:21')}`, `izdota ${day('14:21')}`), x(`received by Linnet Air ${day('14:25')}, after a resend`, `получена Linnet Air ${day('14:25')}, после повторной отправки`, `Linnet Air saņēma ${day('14:25')}, pēc atkārtotas nosūtīšanas`)]],
          [x('Ordered twice', 'Заказано дважды', 'Pasūtīts divreiz'), x('No: the command was sent once', 'Нет: команда отправлена один раз', 'Nē: komanda nosūtīta vienreiz')],
        ],
        { acts: { receipt: { text: A.receipt, kind: 'quiet' }, history: nav(A.history) } },
      ),
    // The records answered after the time for reading them had passed: everything after 14:42 has its own minute.
    'found-late': () =>
      page(
        x(
          `The records of Linnet Air answered at 14:52 EET: the flight is booked for ${d.now}, as you approved. The investigation is closed.`,
          `Записи Linnet Air ответили в 14:52 EET: рейс забронирован за ${d.now}, как вы одобрили. Расследование закрыто.`,
          `Linnet Air ieraksti atbildēja plkst. 14:52 EET: lidojums rezervēts par ${d.now}, kā jūs apstiprinājāt. Izmeklēšana ir slēgta.`,
        ),
        { ...done, delivery: d.delivery.pending },
        [
          approved,
          sent,
          booking,
          [L.charged, [d.now, x(`read ${day('14:52')}`, `прочитано ${day('14:52')}`, `nolasīts ${day('14:52')}`)]],
          ticket(day('14:52')),
          [L.receipt, x('Not issued yet', 'Ещё не выпущена', 'Vēl nav izsniegta')],
          [x('Ordered twice', 'Заказано дважды', 'Pasūtīts divreiz'), x('No: the command was sent once', 'Нет: команда отправлена один раз', 'Nē: komanda nosūtīta vienreiz')],
        ],
        { acts: { history: { text: A.history, kind: 'quiet' } } },
      ),
    // An answer is not a reading: it names another amount, and only the records can say what was charged.
    'accepted-differs': () =>
      page(
        x(
          `Linnet Air answered that it accepted ${m(CHARGED)}. You approved ${d.now}. What was charged is not known until its records are read.`,
          `Linnet Air ответила, что приняла ${m(CHARGED)}. Вы одобрили ${d.now}. Сколько списано, неизвестно, пока не прочитаны её записи.`,
          `Linnet Air atbildēja, ka pieņēma ${m(CHARGED)}. Jūs apstiprinājāt ${d.now}. Cik iekasēts, nav zināms, kamēr nav nolasīti tās ieraksti.`,
        ),
        open(d.action.pending_verification, d.check.unknown),
        [
          approved,
          sent,
          [x('Answer of Linnet Air', 'Ответ Linnet Air', 'Linnet Air atbilde'), [m(CHARGED), over]],
          [L.charged, x('Not known yet', 'Пока неизвестно', 'Vēl nav zināms')],
        ],
        {
          top: [{ kind: 'notice', title: x('An answer is not a charge', 'Ответ — это ещё не списание', 'Atbilde vēl nav maksājums'), text: calm }],
          acts: { reread: A.reread, receipt: nav(A.receipt) },
          events: { read: x('Records read: another amount', 'Записи прочитаны: сумма другая', 'Ieraksti nolasīti: cita summa') },
        },
      ),
    executing: () =>
      page(
        x('The command is being executed at Linnet Air. Nothing on this page is a result yet.', 'Команда исполняется в Linnet Air. На этой странице пока нет результата.', 'Komanda tiek izpildīta Linnet Air. Šajā lapā vēl nav rezultāta.'),
        open(d.action.executing),
        [approved, [x('Started', 'Начато', 'Sākts'), d.at.sent]],
        {
          events: {
            committed: x('Confirmed, the facts match', 'Подтверждено, факты совпали', 'Apstiprināts, fakti sakrīt'),
            sent: x('Accepted, not read back yet', 'Принято, ещё не перечитано', 'Pieņemts, vēl nav nolasīts'),
            lost: x('Sent, no answer came', 'Отправлено, ответа нет', 'Nosūtīts, atbildes nav'),
            changed: x('Terms changed, nothing done', 'Условия изменились', 'Noteikumi mainījās'),
          },
        },
        [{ kind: 'busy', text: x('Waiting for the result from Linnet Air.', 'Ждём результат от Linnet Air.', 'Gaida rezultātu no Linnet Air.'), rows: 1 }],
      ),
    'pending-verification': () =>
      page(
        x(
          'As of 14:12 EET Linnet Air has accepted the request. Its own record is not read back yet, so this is not a result.',
          'На 14:12 EET Linnet Air приняла запрос. Её собственная запись ещё не перечитана, поэтому это пока не результат.',
          'Plkst. 14:12 EET Linnet Air ir pieņēmusi pieprasījumu. Tās ieraksts vēl nav nolasīts, tāpēc tas vēl nav rezultāts.',
        ),
        open(d.action.pending_verification),
        [
          approved,
          request,
          sent,
          [L.charged, x('Not known yet', 'Пока неизвестно', 'Vēl nav zināms')],
        ],
        {
          top: [{ kind: 'notice', title: x('An accepted request is not a booking', 'Принятый запрос — это ещё не бронь', 'Pieņemts pieprasījums vēl nav rezervācija'), text: calm }],
          acts: { reread: A.reread, history: nav(A.history) },
          events: { paid: x('Booked and paid, no ticket yet', 'Оплачено, билета ещё нет', 'Samaksāts, biļetes vēl nav'), verified: x('One booking found, it matches', 'Найдена одна бронь, совпала', 'Atrasta viena rezervācija'), differs: x('Accepted for another amount', 'Принято на другую сумму', 'Pieņemts par citu summu'), timeout },
        },
      ),
    indeterminate: () =>
      page(
        x(
          'The command was sent at 14:12 EET and Linnet Air did not answer. Whether a booking exists is not known yet.',
          'Команда отправлена в 14:12 EET, Linnet Air не ответила. Существует ли бронь, пока неизвестно.',
          'Komanda nosūtīta plkst. 14:12 EET, un Linnet Air neatbildēja. Vai rezervācija pastāv, vēl nav zināms.',
        ),
        open(d.action.indeterminate, d.check.unknown),
        [approved, sent, [x('Answer', 'Ответ', 'Atbilde'), x('None received', 'Не получен', 'Nav saņemta')], reserved, [x('Reconciliation until', 'Сверка до', 'Salīdzināšana līdz'), day('14:42')]],
        {
          top: [{ kind: 'notice', title: x('The outcome is being established', 'Исход устанавливается', 'Iznākums tiek noskaidrots'), text: calm }],
          acts: { reread: A.reread, history: nav(A.history) },
          events: {
            verified: x('The answer came at 14:13', 'Ответ пришёл в 14:13', 'Atbilde pienāca plkst. 14:13'),
            read: x('Records read at 14:20: booked', 'Записи прочитаны в 14:20: бронь есть', 'Ieraksti 14:20: rezervācija ir'),
            'no-effect': x('Proven: nothing happened', 'Доказано: эффекта нет', 'Pierādīts: ietekmes nav'),
            timeout,
          },
        },
      ),
    investigating: () =>
      page(
        x(
          'The reconciliation deadline passed at 14:42 EET without a verifiable fact. PactLatch and Linnet Air, the owner of the service, are establishing what happened.',
          'Срок сверки истёк в 14:42 EET без проверяемого факта. PactLatch и Linnet Air, владелец сервиса, выясняют, что произошло.',
          'Salīdzināšanas termiņš beidzās plkst. 14:42 EET bez pārbaudāma fakta. PactLatch un Linnet Air, pakalpojuma īpašnieks, noskaidro, kas notika.',
        ),
        open(d.action.investigating, d.check.unknown),
        [
          approved,
          sent,
          [x('Last reading', 'Последнее чтение', 'Pēdējā nolasīšana'), [day('14:42'), x(`no answer: ${d.stages.record.booking}`, `нет ответа: ${d.stages.record.booking}`, `nav atbildes: ${d.stages.record.booking}`)]],
          reserved,
          [x('Closing by hand', 'Закрытие вручную', 'Slēgšana ar roku'), x('Not possible without a proven fact', 'Невозможно без доказанного факта', 'Nav iespējama bez pierādīta fakta')],
        ],
        {
          top: [{ kind: 'notice', title: x('The outcome is still not known', 'Исход всё ещё неизвестен', 'Iznākums joprojām nav zināms'), text: calm }],
          acts: { history: { text: A.history, kind: 'quiet' }, dispute: { text: A.dispute, kind: 'quiet' } },
          events: {
            found: x('Records answered at 14:52', 'Записи ответили в 14:52', 'Ieraksti atbildēja plkst. 14:52'),
            facts: x('Other branch: answered at 14:13', 'Другая ветка: ответ был в 14:13', 'Cits zars: atbilde bija 14:13'),
          },
        },
      ),
    'committed-mismatch': () =>
      page(
        x(
          `The booking happened. The airline's own record shows a charge of ${m(CHARGED)}, and you approved ${d.now}.`,
          `Бронирование состоялось. Запись самой авиакомпании показывает списание ${m(CHARGED)}, а вы одобрили ${d.now}.`,
          `Rezervācija ir notikusi. Aviokompānijas ieraksts rāda maksājumu ${m(CHARGED)}, bet jūs apstiprinājāt ${d.now}.`,
        ),
        { ...done, check: d.check.mismatch, group: attention },
        [approved, charge, [d.c.labels.difference, over], booking, ticket(d.at.issued), [L.incident, [{ text: L.open, tone: 'alert' }, d.at.observed]]],
        {
          top: [
            {
              kind: 'notice',
              alert: true,
              title: x('An incident is open', 'Открыт инцидент', 'Ir atvērts incidents'),
              text: x(
                'The booking is not undone and is not run again. To contest the charge, open a dispute: the facts are attached for you.',
                'Бронь не отменяется и не выполняется повторно. Чтобы оспорить списание, откройте спор: факты будут приложены за вас.',
                'Rezervācija netiek atsaukta un netiek izpildīta vēlreiz. Lai apstrīdētu maksājumu, piesakiet strīdu: fakti tiks pievienoti jūsu vietā.',
              ),
            },
          ],
          acts: { dispute: { text: A.dispute, kind: 'primary' }, diff: { text: A.diff, kind: 'quiet' }, receipt: nav(A.receipt) },
        },
      ),
    review: () =>
      page(
        x(
          `The airport fee rose before anything was sent. Nothing was booked or charged, and your consent to ${d.agreed} no longer applies.`,
          `Аэропортовый сбор вырос до отправки. Ничего не забронировано и не списано, ваше согласие на ${d.agreed} больше не действует.`,
          `Lidostas maksa pieauga, pirms kaut kas tika nosūtīts. Nekas nav rezervēts vai iekasēts, un jūsu piekrišana summai ${d.agreed} vairs nav spēkā.`,
        ),
        none(d.action.review),
        [
          [d.c.labels.agreed, [d.agreed, rev(1), d.at.agreed]],
          [d.c.labels.now, [d.now, rev(2), d.at.changed]],
          [d.c.labels.difference, [d.delta, d.c.terms.fee]],
          nothing,
          noCommand,
          delivered(noEffect, day('14:07')),
          [x('New decision', 'Новое решение', 'Jauns lēmums'), [x('Needed for this flight only', 'Нужно только для этого рейса', 'Vajadzīgs tikai šim lidojumam'), x(`by ${d.at.decideBy}`, `до ${d.at.decideBy}`, `līdz ${d.at.decideBy}`)]],
        ],
        { acts: { 'review-changes': { text: A.changes, kind: 'primary' }, receipt: nav(A.receipt), dismiss: nav(x('Decide later, go to Home', 'Решить позже, на главную', 'Izlemt vēlāk, uz sākumu')) } },
      ),
    hold: () =>
      page(
        x('A required fact is missing, so nothing was executed and nothing was charged.', 'Не хватает обязательного факта, поэтому ничего не исполнено и не списано.', 'Trūkst obligāta fakta, tāpēc nekas nav izpildīts un nekas nav iekasēts.'),
        { action: d.action.hold, check: d.check.unknown, delivery: d.delivery.not_required, group: partial },
        [
          [x('On hold since', 'Приостановлено с', 'Apturēts kopš'), day('14:11')],
          [x('Missing fact', 'Недостающий факт', 'Trūkstošais fakts'), x(`${d.c.terms.cancellation}: Linnet Air did not return the terms`, `${d.c.terms.cancellation}: Linnet Air не вернула условия`, `${d.c.terms.cancellation}: Linnet Air neatgrieza noteikumus`)],
          [x('Known difference', 'Известное отличие', 'Zināmā atšķirība'), x(`${d.c.terms.total}: agreed ${d.agreed}, now ${d.now}, ${rev(2)}`, `${d.c.terms.total}: согласовано ${d.agreed}, сейчас ${d.now}, ${rev(2)}`, `${d.c.terms.total}: saskaņots ${d.agreed}, tagad ${d.now}, ${rev(2)}`)],
          nothing,
          noCommand,
          undelivered,
        ],
        { acts: { refresh: { text: x('Refresh the facts', 'Обновить факты', 'Atjaunināt faktus'), kind: 'primary' }, cancel: A.cancel } },
      ),
    superseded: () =>
      page(
        x(
          'This attempt is closed as canceled. After the facts were refreshed, a new operation with a new offer replaced it; nothing was executed here.',
          'Эта попытка закрыта как отменённая. После обновления фактов её заменила новая операция с новым предложением; здесь ничего не исполнено.',
          'Šis mēģinājums ir slēgts kā atcelts. Pēc faktu atjaunināšanas to aizstāja jauna operācija ar jaunu piedāvājumu; šeit nekas nav izpildīts.',
        ),
        none(d.action.cancelled, d.delivery.not_required),
        [
          [L.reason, x('Replaced after the facts were refreshed', 'Заменена после обновления фактов', 'Aizstāta pēc faktu atjaunināšanas')],
          [x('Replaced by', 'Заменена на', 'Aizstāta ar'), [id(IDS.operation), id(IDS.offer), rev(2)]],
          nothing,
          noCommand,
          undelivered,
        ],
        { acts: { 'open-new': x('Open the new operation', 'Открыть новую операцию', 'Atvērt jauno operāciju') } },
        [],
        REPLACED,
      ),
    'sold-out': () =>
      page(
        x(
          'Linnet Air confirmed that no seat is left on this flight. Nothing was booked and nothing was charged.',
          'Linnet Air подтвердила, что мест на этот рейс не осталось. Ничего не забронировано и не списано.',
          'Linnet Air apstiprināja, ka šajā lidojumā vairs nav vietu. Nekas nav rezervēts un nekas nav iekasēts.',
        ),
        { ...none(d.action.sold_out), group: d.group.none },
        [
          [x('Asked for', 'Запрошено', 'Pieprasīts'), d.agreed],
          [x('Seats left', 'Осталось мест', 'Atlikušās vietas'), ['0', d.stages.record.booking, day('13:25')]],
          [x('What this is', 'Что это значит', 'Ko tas nozīmē'), x('A confirmed zero, not a source that did not answer', 'Подтверждённый ноль, а не источник, который не ответил', 'Apstiprināta nulle, nevis avots, kas neatbildēja')],
          nothing,
          delivered(noEffect, day('13:26')),
        ],
        { acts: { receipt: A.receipt } },
        [],
        IDS.lostSeat,
      ),
    unavailable: () =>
      page(
        x(
          'No flight fits both your limit and the required terms. Nothing was done.',
          'Ни один рейс не подходит одновременно под ваш лимит и обязательные условия. Ничего не сделано.',
          'Neviens lidojums neatbilst gan jūsu limitam, gan obligātajiem noteikumiem. Nekas nav izdarīts.',
        ),
        { ...none(d.action.unavailable), group: unstarted },
        [
          [L.reason, x(`The cheapest one with your terms costs ${m(TOO_DEAR)}, more than the whole grant of ${m(airline.limit)}`, `Самый дешёвый с вашими условиями стоит ${m(TOO_DEAR)}, больше всего поручения на ${m(airline.limit)}`, `Lētākais ar jūsu noteikumiem maksā ${m(TOO_DEAR)}, vairāk nekā viss pilnvarojums (${m(airline.limit)})`)],
          [x('Candidates read', 'Прочитано вариантов', 'Nolasītie varianti'), ['3', d.at.offered]],
          nothing,
          noCommand,
          delivered(noEffect, day('14:03')),
        ],
        { acts: { receipt: A.receipt } },
        [],
        UNFIT,
      ),
    expired: () =>
      page(
        x(
          'The offer expired at 14:40 EET with no decision. No order went to Linnet Air and nothing was charged.',
          'Срок предложения истёк в 14:40 EET без решения. Заказ в Linnet Air не уходил, ничего не списано.',
          'Piedāvājuma termiņš beidzās plkst. 14:40 EET bez lēmuma. Pasūtījums uz Linnet Air netika sūtīts, un nekas nav iekasēts.',
        ),
        none(d.action.expired, d.delivery.not_required),
        [
          [d.c.labels.decideBy, d.at.decideBy],
          [x('Decision', 'Решение', 'Lēmums'), x('None was made, and none was made for you', 'Не принято, и за вас его никто не принял', 'Nav pieņemts, un neviens to nav pieņēmis jūsu vietā')],
          nothing,
          noCommand,
          undelivered,
        ],
        { acts: { 'request-new-terms': A.newTerms } },
      ),
    'expired-approved': () =>
      page(
        x(
          'You approved in time, at 14:12 EET. The command was still not admitted when the offer expired at 14:40 EET, so nothing was sent or charged.',
          'Вы одобрили вовремя, в 14:12 EET. К 14:40 EET, когда срок предложения истёк, команду ещё не допустили, поэтому ничего не отправлено и не списано.',
          'Jūs apstiprinājāt laikus, plkst. 14:12 EET. Kad plkst. 14:40 EET piedāvājums beidzās, komanda vēl nebija pielaista, tāpēc nekas nav nosūtīts un iekasēts.',
        ),
        none(d.action.expired, d.delivery.not_required),
        [
          approved,
          [x('Expired', 'Истекло', 'Beidzās'), d.at.decideBy],
          [x('Your permission', 'Ваше разрешение', 'Jūsu atļauja'), x('Ended with the offer, unused', 'Закончилось вместе с предложением, не использовано', 'Beidzās kopā ar piedāvājumu, neizmantota')],
          noCommand,
          [L.reserve, L.released],
          undelivered,
        ],
        { acts: { 'request-new-terms': A.newTerms } },
      ),
    'second-refused': () =>
      page(
        x(
          `${PEOPLE.curator} refused at 14:16 EET. One refusal is enough, so your approval no longer counts. No order was sent and nothing was charged.`,
          `Отказ второго человека записан в 14:16 EET: ${PEOPLE.curator}. Одного отказа достаточно, ваше одобрение больше не действует. Заказ не отправлен, ничего не списано.`,
          `${PEOPLE.curator} atteica plkst. 14:16 EET. Pietiek ar vienu atteikumu, un jūsu apstiprinājums vairs nav spēkā. Pasūtījums nav nosūtīts, nekas nav iekasēts.`,
        ),
        none(d.action.denied, d.delivery.pending),
        [
          [x('First approval', 'Первое одобрение', 'Pirmais apstiprinājums'), [PEOPLE.owner, d.at.decided]],
          [x('Refused by', 'Кто отказал', 'Kas atteica'), [PEOPLE.curator, day('14:16')]],
          noCommand,
          nothing,
          [L.receipt, x('Not issued yet', 'Ещё не выпущена', 'Vēl nav izsniegta')],
        ],
        { acts: { home: { text: A.home, kind: 'quiet' } } },
      ),
    denied: () =>
      page(
        x(
          'You refused at 14:12 EET, and the refusal is final. No order went to Linnet Air and nothing was charged: Linnet Air received only the receipt of the refusal.',
          'Вы отказались в 14:12 EET, и отказ окончателен. Заказ в Linnet Air не уходил, ничего не списано: Linnet Air получила только квитанцию отказа.',
          'Jūs atteicāties plkst. 14:12 EET, un atteikums ir galīgs. Pasūtījums uz Linnet Air netika sūtīts, un nekas nav iekasēts: Linnet Air saņēma tikai atteikuma kvīti.',
        ),
        none(d.action.denied),
        [
          [x('Refused by', 'Кто отказался', 'Kas atteicās'), [PEOPLE.owner, d.at.decided]],
          [agent.name, x('Was told of the refusal. It cannot decide for you.', 'Узнал об отказе. Решать за вас он не может.', 'Uzzināja par atteikumu. Lemt jūsu vietā tas nevar.')],
          noCommand,
          nothing,
          delivered(x('The receipt of your refusal', 'Квитанция вашего отказа', 'Jūsu atteikuma kvīts')),
        ],
        { acts: { receipt: x('Open the refusal receipt', 'Открыть квитанцию отказа', 'Atvērt atteikuma kvīti') } },
      ),
    'revoked-before-send': () =>
      page(
        x(
          'You revoked the grant before the command was admitted. Nothing was sent, nothing was booked and nothing was spent.',
          'Вы отозвали поручение до допуска команды. Ничего не отправлено, не забронировано и не потрачено.',
          'Jūs atsaucāt pilnvarojumu, pirms komanda tika pielaista. Nekas nav nosūtīts, rezervēts vai iztērēts.',
        ),
        { ...none(d.action.revoked), group: d.group.none },
        [[x('Revoked by', 'Кто отозвал', 'Kas atsauca'), [PEOPLE.owner, day('14:13')]], confirmed, noCommand, [L.reserve, x(`${m(STOPPED_SUM)} released`, `${m(STOPPED_SUM)} освобождены`, `${m(STOPPED_SUM)} atbrīvoti`)], delivered(noEffect, day('14:14'))],
        { acts: { grant: { text: x('Open the grant', 'Открыть поручение', 'Atvērt pilnvarojumu'), kind: 'quiet' }, receipt: nav(A.receipt) } },
        [],
        STOPPED,
        x('Riga to Tallinn', 'Рига — Таллин', 'Rīga–Tallina'),
      ),
    // Read again after a revocation: the page keeps the revocation in view, since the request goes on without the grant.
    'revoked-accepted': () =>
      page(
        x(
          'As of 14:14 EET Linnet Air has accepted the request that left before you revoked. Its own record is not read back yet, so this is not a result.',
          'На 14:14 EET Linnet Air приняла запрос, ушедший до вашего отзыва. Её запись ещё не перечитана, поэтому это пока не результат.',
          'Plkst. 14:14 EET Linnet Air ir pieņēmusi pieprasījumu, kas aizgāja pirms jūsu atsaukuma. Tās ieraksts vēl nav nolasīts, tāpēc tas vēl nav rezultāts.',
        ),
        open(d.action.pending_verification),
        [
          sent,
          revokedAt,
          [L.charged, x('Not known yet', 'Пока неизвестно', 'Vēl nav zināms')],
          reserved,
        ],
        {
          top: [{ kind: 'notice', title: x('The request is not recalled', 'Запрос не возвращается', 'Pieprasījums netiek atsaukts'), text: calm }],
          acts: { reread: A.reread, history: nav(A.history) },
          events: {
            booked: x('Records were read: booked', 'Записи прочитаны: забронировано', 'Ieraksti nolasīti: rezervēts'),
            'no-booking': x('Records were read: no booking', 'Записи прочитаны: брони нет', 'Ieraksti nolasīti: rezervācijas nav'),
          },
        },
      ),
    'revoked-booked': () =>
      page(
        x(
          `The records of Linnet Air were read at 14:20 EET: the flight is booked for ${d.now}, as you approved. Your revocation came after sending and did not cancel it.`,
          `Записи Linnet Air прочитаны в 14:20 EET: рейс забронирован за ${d.now}, как вы одобрили. Ваш отзыв был после отправки и бронь не отменил.`,
          `Linnet Air ieraksti nolasīti plkst. 14:20 EET: lidojums rezervēts par ${d.now}, kā jūs apstiprinājāt. Jūsu atsaukums bija pēc nosūtīšanas un rezervāciju neatcēla.`,
        ),
        { ...done, delivery: d.delivery.pending },
        [
          sent,
          revokedAt,
          booking,
          [L.charged, [d.now, x(`read ${day('14:20')}`, `прочитано ${day('14:20')}`, `nolasīts ${day('14:20')}`)]],
          ticket(day('14:20')),
          [L.reserve, x(`${d.now} charged, nothing stays reserved`, `${d.now} списаны, в резерве ничего не осталось`, `${d.now} iekasēti, rezervē nekas nepaliek`)],
          noReceipt,
        ],
        { acts: { history: nav(A.history), home: { text: A.home, kind: 'quiet' } } },
      ),
    'revoked-not-booked': () =>
      page(
        x(
          'The records of Linnet Air were read at 14:20 EET. They hold no booking and no charge for the request that left before you revoked.',
          'Записи Linnet Air прочитаны в 14:20 EET. По запросу, ушедшему до вашего отзыва, в них нет ни брони, ни списания.',
          'Linnet Air ieraksti nolasīti plkst. 14:20 EET. Par pieprasījumu, kas aizgāja pirms jūsu atsaukuma, tajos nav ne rezervācijas, ne maksājuma.',
        ),
        none(d.action.failed, d.delivery.pending),
        [sent, revokedAt, proof, nothing, [L.reserve, L.released], noReceipt],
        { acts: { history: nav(A.history), home: { text: A.home, kind: 'quiet' } } },
      ),
    'revoked-after-send': () =>
      page(
        x(
          'You revoked the grant at 14:13 EET, after the command was sent at 14:12 EET. Whether a booking exists is still being established.',
          'Вы отозвали поручение в 14:13 EET, уже после отправки команды в 14:12 EET. Существует ли бронь, ещё выясняется.',
          'Jūs atsaucāt pilnvarojumu plkst. 14:13 EET, kad komanda jau bija nosūtīta plkst. 14:12 EET. Vai rezervācija pastāv, vēl tiek noskaidrots.',
        ),
        open(d.action.indeterminate, d.check.unknown),
        [
          revokedAt,
          confirmed,
          [x('New actions', 'Новые действия', 'Jaunas darbības'), x('Refused from now on', 'С этого момента запрещены', 'No šī brīža aizliegtas')],
          [x('The command already sent', 'Уже отправленная команда', 'Jau nosūtītā komanda'), x('Not canceled automatically', 'Автоматически не отменяется', 'Netiek atcelta automātiski')],
          sent,
          reserved,
        ],
        {
          top: [
            {
              kind: 'notice',
              title: x('Revoking cannot recall what was sent', 'Отзыв не возвращает уже отправленное', 'Atsaukšana neatsauc jau nosūtīto'),
              text: x(
                'The command left one minute before you revoked, so the revocation could not stop it. Its outcome is read from the records of Linnet Air, and nothing is sent again.',
                'Команда ушла за минуту до отзыва, поэтому отзыв не мог её остановить. Её исход читается по записям Linnet Air, и повторно ничего не отправляется.',
                'Komanda aizgāja minūti pirms atsaukšanas, tāpēc atsaukšana to nevarēja apturēt. Tās iznākums tiek nolasīts no Linnet Air ierakstiem, un atkārtoti nekas netiek sūtīts.',
              ),
            },
          ],
          acts: { reread: A.reread, history: nav(A.history) },
          events: { accepted: x('The airline accepted the request', 'Авиакомпания приняла запрос', 'Aviokompānija pieņēma pieprasījumu'), 'not-revoked': x('Other branch: not revoked', 'Другая ветка: без отзыва', 'Cits zars: bez atsaukuma') },
        },
      ),
    cancelled: () =>
      page(
        x(
          'You canceled at 14:12 EET, before the command was sent. Nothing reached Linnet Air and nothing was charged.',
          'Вы отменили операцию в 14:12 EET, до отправки команды. До Linnet Air ничего не дошло, ничего не списано.',
          'Jūs atcēlāt operāciju plkst. 14:12 EET, pirms komanda tika nosūtīta. Linnet Air neko nesaņēma, un nekas nav iekasēts.',
        ),
        none(d.action.cancelled, d.delivery.not_required),
        [[x('Canceled by', 'Кто отменил', 'Kas atcēla'), [PEOPLE.owner, d.at.decided]], noCommand, [L.reserve, L.released], undelivered],
        { acts: { history: { text: A.history, kind: 'quiet' } } },
      ),
    failed: () =>
      page(
        x(
          'Proven: no booking and no charge exist. The records of Linnet Air were read at 14:20 EET and hold nothing for this request.',
          'Доказано: ни брони, ни списания нет. Записи Linnet Air прочитаны в 14:20 EET, по этому запросу в них ничего нет.',
          'Pierādīts: nav ne rezervācijas, ne maksājuma. Linnet Air ieraksti nolasīti plkst. 14:20 EET, un par šo pieprasījumu tajos nekā nav.',
        ),
        none(d.action.failed),
        [request, sent, proof, [L.reserve, L.released], delivered(x('The receipt of this outcome: proven, nothing happened', 'Квитанция этого исхода: доказано, ничего не произошло', 'Šī iznākuma kvīts: pierādīts, nekas nenotika'), day('14:21'))],
        { acts: { receipt: A.receipt, history: nav(A.history) } },
      ),
    'signature-pending': () =>
      page(
        x(
          'The outcome is recorded and does not change. The receipt is not signed yet, and nothing is repeated.',
          'Исход записан и не меняется. Квитанция ещё не подписана, ничего не повторяется.',
          'Iznākums ir ierakstīts un nemainās. Kvīts vēl nav parakstīta, un nekas netiek atkārtots.',
        ),
        { ...done, delivery: d.delivery.pending },
        [
          approved,
          booking,
          ticket(d.at.issued),
          [d.axes.signature, [mark(d.signature.pending), x('the signing service did not answer', 'сервис подписи не ответил', 'parakstīšanas pakalpojums neatbildēja')]],
          [x('What will be signed', 'Что будет подписано', 'Kas tiks parakstīts'), x('This same result, once', 'Этот же результат, один раз', 'Šis pats rezultāts, vienreiz')],
        ],
        { acts: { receipt: A.receipt } },
      ),
    'compensation-linked': () =>
      page(
        x(
          `This booking stands as it was observed. The refund of ${m(OVER)} is a separate linked operation with its own status.`,
          `Эта бронь остаётся такой, какой её наблюдали. Возврат ${m(OVER)} — отдельная связанная операция со своим статусом.`,
          `Šī rezervācija paliek tāda, kāda tā tika novērota. ${m(OVER)} atmaksa ir atsevišķa saistīta operācija ar savu statusu.`,
        ),
        { ...done, check: d.check.mismatch, group: d.group.compensated },
        [
          approved,
          charge,
          ticket(d.at.issued),
          [x('Linked compensation', 'Связанная компенсация', 'Saistītā kompensācija'), [x(`Refund of ${m(OVER)} by Linnet Air`, `Возврат ${m(OVER)} от Linnet Air`, `${m(OVER)} atmaksa no Linnet Air`), mark(d.stages.refunded), day('15:20'), id(REFUND.operation)]],
          [x('This result', 'Этот результат', 'Šis rezultāts'), x('Not changed by the compensation', 'Компенсация его не меняет', 'Kompensācija to nemaina')],
        ],
        { acts: { 'open-compensation': { text: x('Open the refund receipt', 'Открыть квитанцию возврата', 'Atvērt atmaksas kvīti'), kind: 'quiet' }, group: nav(x('Open the trip', 'Открыть поездку', 'Atvērt ceļojumu')) } },
      ),
    stages: () =>
      page(
        x(
          `The charge of ${d.now} is confirmed and the ticket is not: ticketing at Linnet Air did not answer.`,
          `Списание ${d.now} подтверждено, а билет — нет: система выпуска билетов Linnet Air не ответила.`,
          `Maksājums ${d.now} ir apstiprināts, bet biļete nav: Linnet Air biļešu sistēma neatbildēja.`,
        ),
        open({ code: 'paid_ticket_open', tone: 'open', text: x('Paid, the ticket is open', 'Оплачено, билета ещё нет', 'Samaksāts, biļetes vēl nav') }, d.check.unknown),
        [[L.charged, d.now]],
        {
          acts: {
            reread: { text: x('Read the ticket record again', 'Перечитать запись о билете', 'Pārlasīt biļetes ierakstu'), kind: 'primary' },
            history: nav(A.history),
          },
          events: { issued: x('The ticket was issued', 'Билет выпущен', 'Biļete izdota') },
        },
        [
          {
            kind: 'parts',
            ordered: true,
            items: [
              {
                title: d.stages.booking,
                status: mark(d.stages.held),
                by: record(d.stages.record.booking),
                rows: [booking, [L.observed, d.at.observed], [x('Seat held until', 'Место удержано до', 'Vieta rezervēta līdz'), day('15:12')]],
              },
              { title: d.stages.payment, status: mark(d.stages.paid), by: record(pay), rows: [request, [L.charged, d.now], [L.observed, d.at.observed]] },
              {
                title: d.stages.ticket,
                status: mark(d.stages.ticket_unknown),
                by: record(d.stages.record.ticket),
                rows: [
                  [x('Ticket number', 'Номер билета', 'Biļetes numurs'), x('None received', 'Не получен', 'Nav saņemts')],
                  [x('Last asked', 'Последний запрос', 'Pēdējais pieprasījums'), d.at.issued],
                ],
                note: x(
                  'Paying is not holding a ticket. The ticketing record is read again; nothing is bought again.',
                  'Оплата ещё не означает билет. Запись о выпуске билета читается снова; повторно ничего не покупается.',
                  'Samaksa vēl nav biļete. Biļešu ieraksts tiek nolasīts vēlreiz; nekas netiek pirkts atkārtoti.',
                ),
              },
              {
                title: d.stages.cancellation,
                status: mark(d.stages.not_started),
                by: record(d.stages.record.booking),
                rows: [[d.c.terms.cancellation, d.flight.cancellation]],
                note: x('A separate linked operation that you approve.', 'Отдельная связанная операция, которую одобряете вы.', 'Atsevišķa saistīta operācija, ko apstiprināt jūs.'),
              },
              {
                title: d.stages.refund,
                status: mark(d.stages.not_started),
                by: record(pay),
                note: x('Follows a cancellation, with its own evidence and its own status.', 'Следует за отменой, со своим доказательством и своим статусом.', 'Seko atcelšanai, ar savu pierādījumu un savu statusu.'),
              },
            ],
          },
        ],
      ),
    reopen: () => {
      const opened = when(locale).until;
      return page(
        x(`This is the original outcome of ${d.at.issued}, shown as it was recorded.`, `Это исходный результат от ${d.at.issued}, показанный так, как он был записан.`, `Šis ir sākotnējais iznākums (${d.at.issued}), parādīts tā, kā tas tika ierakstīts.`),
        done,
        [
          approved,
          booking,
          observed,
          ticket(d.at.issued),
          [L.receipt, id(IDS.receipt)],
          [x('Since then', 'С тех пор', 'Kopš tā laika'), x('The fare at Linnet Air changed and the offer expired. Neither changes this result.', 'Тариф Linnet Air изменился, срок предложения истёк. Этот результат от этого не меняется.', 'Linnet Air tarifs ir mainījies, un piedāvājuma termiņš ir beidzies. Šo rezultātu tas nemaina.')],
        ],
        {
          top: [
            {
              kind: 'notice',
              title: x('Opened again later', 'Открыто снова позже', 'Atvērts atkārtoti vēlāk'),
              text: x(
                `You opened this on ${opened}. Nothing was sent again, and the receipt has the same identifier.`,
                `Вы открыли это ${opened}. Повторно ничего не отправлено, идентификатор квитанции тот же.`,
                `Jūs to atvērāt ${opened}. Nekas nav nosūtīts atkārtoti, un kvīts identifikators ir tas pats.`,
              ),
            },
          ],
          acts: { receipt: A.receipt },
        },
      );
    },
  };
  return states[state]?.();
};

const group: AppBuild = (state, locale, w) => {
  const { x, d, m, id, day, env, nav, L, A } = kit(locale);
  const pay = d.stages.record.payment;
  // What the trip has cost so far, which stands at the head of its page beside the outcome.
  const trip = ITEMS.flight + ITEMS.hotel + ITEMS.book;
  const paid: Record<string, Cell> = {
    'partial-two-one': m(ITEMS.hotel + ITEMS.book),
    'two-done-one-disputed': m(trip + OVER),
    'independent-mixed': m(ITEMS.book),
    'pending-items': { text: m(ITEMS.hotel + ITEMS.book), note: x('the flight is not known yet', 'о рейсе пока неизвестно', 'par lidojumu vēl nav zināms') },
    compensating: m(trip + OVER),
    compensated: { text: m(trip + OVER), note: x(`${m(OVER)} refunded`, `возвращено ${m(OVER)}`, `atmaksāti ${m(OVER)}`) },
    'needs-attention': m(trip + OVER),
    completed: m(trip),
  };
  // The head is the outcome of the trip in words; the trip itself stands in the path above it.
  const heads: Record<string, string> = {
    'partial-two-one': x('Two of three done, the flight waits', 'Готово два из трёх, рейс ждёт', 'Divi no trim gatavi, lidojums gaida'),
    'all-review': x('Nothing done: all three changed', 'Ничего не сделано: изменились все три', 'Nekas nav izdarīts: mainījās visi trīs'),
    'two-done-one-disputed': x('All done, one charge is disputed', 'Всё выполнено, одно списание оспорено', 'Viss izpildīts, viens maksājums apstrīdēts'),
    'independent-mixed': x('One of three done, two wait for you', 'Готово одно из трёх, два ждут вас', 'Viens no trim gatavs, divi gaida jūs'),
    'pending-items': x('Two of three done, the flight is open', 'Готово два из трёх, рейс открыт', 'Divi no trim gatavi, lidojums atvērts'),
    compensating: x('All done, one refund is awaited', 'Всё выполнено, ждём один возврат', 'Viss izpildīts, gaida vienu atmaksu'),
    compensated: x('All done, the difference was refunded', 'Всё выполнено, разница возвращена', 'Viss izpildīts, starpība atmaksāta'),
    'needs-attention': x('The refund did not show up', 'Возврат не появился в записях', 'Atmaksa ierakstos neparādījās'),
    completed: x('All three are done and match', 'Все три выполнены и совпадают', 'Visi trīs izpildīti un sakrīt'),
    cancelled: x('You canceled the trip, nothing done', 'Вы отменили поездку, ничего не сделано', 'Jūs atcēlāt ceļojumu, nekas nav izdarīts'),
  };
  // One item: its action, its fact check, the delivery of its receipt, where its name leads, and an amount that differs from the fixture's.
  type Item = [action: State, check: State, delivery: State, href?: string, sum?: Cell];
  const item = (name: string, site: string, minor: number, [action, check, delivery, href, sum]: Item): Row => ({ cells: [{ text: name, href, note: site }, sum ?? m(minor), mark(action), mark(check), mark(delivery)] });
  const page = (lead: string, of: Marks, caption: string, flight: Item, hotel: Item, book: Item, rows: Rows, more: Partial<AppSpec> = {}, tail: Block[] = []): AppSpec => ({
    title: heads[state],
    crumb: x('Trip of three items', 'Поездка из трёх позиций', 'Ceļojums ar trim pozīcijām'),
    lead,
    marks: [[d.axes.group, mark(of.group ?? d.group.none)], [L.charged, paid[state] ?? L.nothing], env],
    blocks: [
      {
        kind: 'table',
        caption,
        head: [x('Item', 'Позиция', 'Pozīcija'), x('Amount', 'Сумма', 'Summa'), d.axes.action, d.axes.check, d.axes.delivery],
        num: [1],
        rows: [item(d.items.flight, d.recipient.name, ITEMS.flight, flight), item(d.items.hotel, d.hotel.name, ITEMS.hotel, hotel), item(d.items.book, d.shop.name, ITEMS.book, book)],
      },
      { kind: 'facts', rows: [[d.axes.group, id(IDS.group)], ...rows] },
      ...tail,
    ],
    ...more,
  });
  const { acknowledged, not_required: noReceipt, pending } = d.delivery;
  const ok = (href?: string): Item => [d.action.committed, d.check.match, acknowledged, href];
  const changed: Item = [d.action.review, d.check.none, acknowledged];
  const off: Item = [d.action.cancelled, d.check.none, noReceipt];
  // The flight as the airline's record shows it in the mismatch scene.
  const charged = (href?: string): Item => [d.action.committed, d.check.mismatch, acknowledged, href, { text: m(CHARGED), note: x(`approved ${d.now}`, `одобрено ${d.now}`, `apstiprināts ${d.now}`) }];
  const disputed: Marks = { action: d.action.committed, check: d.check.mismatch, delivery: d.delivery.acknowledged };
  const refund = x(`Refund of ${m(OVER)} by Linnet Air`, `Возврат ${m(OVER)} от Linnet Air`, `${m(OVER)} atmaksa no Linnet Air`);
  const whole: Rows[number] = [x('The whole group', 'Вся группа', 'Visa grupa'), x('Is never run again', 'Никогда не выполняется повторно', 'Nekad netiek izpildīta atkārtoti')];
  const states: Record<string, () => AppSpec> = {
    'partial-two-one': () =>
      page(
        x(
          `At 14:10 EET the hotel and the guidebook are done. The flight waits for your decision on ${d.now}, by 14:40 EET, and nothing was charged for it.`,
          `На 14:10 EET отель и путеводитель выполнены. Рейс ждёт вашего решения о ${d.now} до 14:40 EET, за него ничего не списано.`,
          `Plkst. 14:10 EET viesnīca un ceļvedis ir izpildīti. Lidojums līdz plkst. 14:40 EET gaida jūsu lēmumu par ${d.now}, un par to nekas nav iekasēts.`,
        ),
        { action: d.action.review, check: d.check.none, delivery: acknowledged, group: d.group.partial },
        x('3 items: 2 done, 1 waits for you', '3 позиции: 2 выполнены, 1 ждёт вас', '3 pozīcijas: 2 izpildītas, 1 gaida jūs'),
        [d.action.review, d.check.none, acknowledged, undefined, { text: d.now, note: x(`agreed ${d.agreed}`, `согласовано ${d.agreed}`, `saskaņots ${d.agreed}`) }],
        ok(w.to('item')),
        ok(w.to('book')),
        [
          [x('Agreed so far', 'Согласовано на сейчас', 'Līdz šim saskaņots'), x(`${m(AGREED.total + ITEMS.hotel + ITEMS.book)} for all three`, `${m(AGREED.total + ITEMS.hotel + ITEMS.book)} за все три`, `${m(AGREED.total + ITEMS.hotel + ITEMS.book)} par visām trim`)],
          [L.charged, { text: x(`${m(ITEMS.hotel + ITEMS.book)} for two items, nothing for the flight`, `${m(ITEMS.hotel + ITEMS.book)} за две позиции, за рейс ничего`, `${m(ITEMS.hotel + ITEMS.book)} par divām pozīcijām, par lidojumu nekas`), part: true }],
          [x('What changed in the flight', 'Что изменилось в рейсе', 'Kas mainījās lidojumā'), x(`${d.c.terms.fee}: ${m(AGREED.fee)} agreed, ${m(NOW.fee)} now`, `${d.c.terms.fee}: согласовано ${m(AGREED.fee)}, сейчас ${m(NOW.fee)}`, `${d.c.terms.fee}: saskaņots ${m(AGREED.fee)}, tagad ${m(NOW.fee)}`)],
          [x('What changed at the hotel', 'Что изменилось в отеле', 'Kas mainījās viesnīcā'), x('No free cancellation: you approved it at 14:08 EET', 'Нет бесплатной отмены: вы одобрили это в 14:08 EET', 'Nav bezmaksas atcelšanas: jūs to apstiprinājāt plkst. 14:08 EET')],
          [L.mode, x('Partial: you agreed that items may complete apart', 'Частичный: вы согласились, что позиции могут завершаться по отдельности', 'Daļējs: jūs piekritāt, ka pozīcijas var pabeigt atsevišķi')],
          whole,
        ],
        { acts: { 'review-item': { text: x('Review the flight', 'Пересмотреть рейс', 'Izskatīt lidojumu'), kind: 'primary' }, diff: { text: A.diff, kind: 'quiet' }, print: { text: x('Print the group receipt', 'Напечатать квитанцию группы', 'Drukāt grupas kvīti'), kind: 'quiet' } } },
      ),
    'all-review': () =>
      page(
        x(
          'The terms of all three items changed before anything was sent. Nothing is reserved and nothing was charged.',
          'Условия всех трёх позиций изменились до отправки. Ничего не зарезервировано и не списано.',
          'Visu triju pozīciju noteikumi mainījās, pirms kaut kas tika nosūtīts. Nekas nav rezervēts un nekas nav iekasēts.',
        ),
        { action: d.action.review, check: d.check.none, delivery: d.delivery.acknowledged, group: d.group.pending },
        x('3 items, all in review', '3 позиции, все на пересмотре', '3 pozīcijas, visas pārskatāmas'),
        changed,
        changed,
        changed,
        [
          [d.items.flight, `${d.c.terms.fee}: ${d.delta}`],
          [d.items.hotel, x('Free cancellation was removed; the price is the same', 'Бесплатная отмена убрана; цена прежняя', 'Bezmaksas atcelšana ir noņemta; cena tā pati')],
          [d.items.book, x('Only the 2025 edition is left in place of 2027; the price is the same', 'Осталось только издание 2025 года вместо 2027; цена прежняя', 'Palicis tikai 2025. gada izdevums 2027. gada vietā; cena tā pati')],
          [x('Reserved', 'Зарезервировано', 'Rezervēts'), L.nothing],
        ],
        { acts: { review: { text: x('Start with the flight', 'Начать с рейса', 'Sākt ar lidojumu'), kind: 'primary' }, diff: x('See all differences', 'Показать все расхождения', 'Skatīt visas atšķirības') } },
      ),
    'two-done-one-disputed': () =>
      page(
        x(
          `The hotel and the guidebook are done and match. The flight is done too, but its charge of ${m(CHARGED)} differs from the ${d.now} you approved, and your dispute about it is open.`,
          `Отель и путеводитель выполнены, факты совпадают. Рейс тоже выполнен, но списание ${m(CHARGED)} отличается от одобренных вами ${d.now}, и ваш спор об этом открыт.`,
          `Viesnīca un ceļvedis ir izpildīti, un fakti sakrīt. Arī lidojums ir izpildīts, taču maksājums ${m(CHARGED)} atšķiras no jūsu apstiprinātajiem ${d.now}, un jūsu strīds par to ir atvērts.`,
        ),
        { ...disputed, group: d.group.needs_attention },
        x('3 items, all done; 1 differs from what was agreed and is disputed', '3 позиции, все выполнены; 1 отличается от согласованного и оспаривается', '3 pozīcijas, visas izpildītas; 1 atšķiras no saskaņotā un tiek apstrīdēta'),
        charged(),
        ok(w.to('item')),
        ok(),
        [
          [x('Dispute about the flight', 'Спор по рейсу', 'Strīds par lidojumu'), [id(IDS.dispute), { text: x('In investigation', 'Расследуется', 'Tiek izmeklēts'), tone: 'alert' }, x(`opened ${day('14:20')}`, `открыт ${day('14:20')}`, `pieteikts ${day('14:20')}`)]],
          [
            x('Compensation would cover', 'Компенсация покрыла бы', 'Kompensācija segtu'),
            x(
              `The difference on the flight: ${m(OVER)}. Linnet Air offers it; it is not requested until you approve it.`,
              `Разницу по рейсу: ${m(OVER)}. Linnet Air её предлагает; она не запрашивается, пока вы её не одобрите.`,
              `Lidojuma starpību: ${m(OVER)}. Linnet Air to piedāvā; tā netiek pieprasīta, kamēr jūs to neapstiprināt.`,
            ),
          ],
          [x('It does not cover', 'Не покрывает', 'Tā nesedz'), x('The hotel and the guidebook: both are done and stay done', 'Отель и путеводитель: обе позиции выполнены и остаются выполненными', 'Viesnīcu un ceļvedi: abas pozīcijas ir izpildītas un tādas paliek')],
          [x('How it runs', 'Как она проходит', 'Kā tā notiek'), x('As a separate linked operation that you approve, with its own receipt', 'Отдельной связанной операцией, которую одобряете вы, со своей квитанцией', 'Kā atsevišķa saistīta operācija, ko apstiprināt jūs, ar savu kvīti')],
        ],
        { acts: { compensation: { text: x('Review the refund offer', 'Рассмотреть возврат', 'Izskatīt atmaksu'), kind: 'primary' }, 'dispute-item': { text: x('Open the dispute', 'Открыть спор', 'Atvērt strīdu'), kind: 'quiet' } } },
      ),
    // Only one provider can promise that an order runs whole: this one is not the trip.
    'all-or-none-rejected': () => ({
      title: x('Order rejected whole, nothing done', 'Заказ отклонён целиком, ничего не сделано', 'Pasūtījums noraidīts viss, nekas nav izdarīts'),
      crumb: x('Order of three items', 'Заказ из трёх позиций', 'Pasūtījums ar trim pozīcijām'),
      lead: x(
        'Paper Lantern has no guidebook left, and you asked for this order whole or not at all. Nothing was reserved or charged for any item.',
        'В Paper Lantern не осталось путеводителя, а этот заказ вы просили выполнить только целиком. Ни по одной позиции ничего не зарезервировано и не списано.',
        'Paper Lantern vairs nav ceļveža, un šo pasūtījumu jūs lūdzāt izpildīt tikai visu kopā. Nevienai pozīcijai nekas nav rezervēts vai iekasēts.',
      ),
      marks: [[d.axes.group, mark(d.group.rejected)], [L.charged, L.nothing], env],
      blocks: [
        {
          kind: 'table',
          caption: x('3 items at Paper Lantern, none done', '3 позиции в Paper Lantern, ни одна не выполнена', '3 pozīcijas Paper Lantern, neviena nav izpildīta'),
          head: [x('Item', 'Позиция', 'Pozīcija'), x('Amount', 'Сумма', 'Summa'), d.axes.action, d.axes.check, d.axes.delivery],
          num: [1],
          rows: [
            { cells: [d.items.book, m(ITEMS.book), mark(d.action.sold_out), mark(d.check.none), mark(noReceipt)] },
            { cells: [x('Lisbon city map', 'Карта Лиссабона', 'Lisabonas karte'), m(600), mark(d.action.cancelled), mark(d.check.none), mark(noReceipt)] },
            { cells: [x('Portuguese phrasebook', 'Португальский разговорник', 'Portugāļu sarunvārdnīca'), m(950), mark(d.action.cancelled), mark(d.check.none), mark(noReceipt)] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [d.axes.group, id(SHOP_GROUP)],
            [L.mode, x('All or nothing, inside one provider', 'Всё или ничего, у одного поставщика', 'Viss vai nekas, pie viena piegādātāja')],
            [L.reason, x('Guidebooks in stock: 0, read at 14:12 EET', 'Путеводителей в наличии: 0, прочитано в 14:12 EET', 'Ceļveži noliktavā: 0, nolasīts plkst. 14:12 EET')],
          ],
        },
      ],
      acts: { 'request-new-terms': A.newTerms },
    }),
    'independent-mixed': () =>
      page(
        x(
          'These items are independent: each has its own outcome and its own receipt. The guidebook is done; the flight and the hotel changed their terms, and nothing was done there.',
          'Эти позиции независимы: у каждой свой исход и своя квитанция. Путеводитель выполнен; рейс и отель изменили условия, и там ничего не сделано.',
          'Šīs pozīcijas ir neatkarīgas: katrai ir savs iznākums un sava kvīts. Ceļvedis ir izpildīts; lidojums un viesnīca mainīja noteikumus, un tur nekas nav izdarīts.',
        ),
        { action: d.action.review, check: d.check.none, delivery: d.delivery.acknowledged, group: d.group.partial },
        x('3 independent items: 1 done, 2 in review', '3 независимые позиции: 1 выполнена, 2 на пересмотре', '3 neatkarīgas pozīcijas: 1 izpildīta, 2 pārskatāmas'),
        [d.action.review, d.check.none, acknowledged, w.to('flight'), { text: d.now, note: x(`agreed ${d.agreed}`, `согласовано ${d.agreed}`, `saskaņots ${d.agreed}`) }],
        changed,
        ok(w.to('item')),
        [
          [L.mode, x('Independent: no item waits for another', 'Независимый: ни одна позиция не ждёт другую', 'Neatkarīgs: neviena pozīcija negaida citu')],
          [d.items.hotel, x(`Free cancellation was removed. The price is still ${m(ITEMS.hotel)}, and that is a material change.`, `Бесплатная отмена убрана. Цена по-прежнему ${m(ITEMS.hotel)}, и это существенное изменение.`, `Bezmaksas atcelšana ir noņemta. Cena joprojām ir ${m(ITEMS.hotel)}, un tās ir būtiskas izmaiņas.`)],
          [x('Receipts', 'Квитанции', 'Kvītis'), x('One per item', 'По одной на позицию', 'Pa vienai katrai pozīcijai')],
          whole,
        ],
        { acts: { 'review-item': { text: x('Review the hotel', 'Пересмотреть отель', 'Izskatīt viesnīcu'), kind: 'primary' } } },
      ),
    'pending-items': () =>
      page(
        x(
          'The hotel and the guidebook are done. The flight was sent at 14:12 EET and is not verified yet.',
          'Отель и путеводитель выполнены. Рейс отправлен в 14:12 EET и ещё не проверен.',
          'Viesnīca un ceļvedis ir izpildīti. Lidojums nosūtīts plkst. 14:12 EET un vēl nav pārbaudīts.',
        ),
        { action: d.action.pending_verification, check: d.check.pending, delivery: d.delivery.pending, group: d.group.pending },
        x('3 items: 2 done, 1 open', '3 позиции: 2 выполнены, 1 не завершена', '3 pozīcijas: 2 izpildītas, 1 nepabeigta'),
        [d.action.pending_verification, d.check.pending, pending, w.to('item')],
        ok(w.to('hotel')),
        ok(w.to('book')),
        [
          [d.items.flight, x('Linnet Air accepted the request; its record is not read back yet', 'Linnet Air приняла запрос; её запись ещё не перечитана', 'Linnet Air pieņēma pieprasījumu; tās ieraksts vēl nav nolasīts')],
          [x('Meanwhile', 'Тем временем', 'Pa to laiku'), x('Nothing is sent again while an item is open', 'Пока позиция не завершена, повторно ничего не отправляется', 'Kamēr pozīcija nav pabeigta, nekas netiek sūtīts atkārtoti')],
        ],
        { acts: { reread: A.reread } },
      ),
    compensating: () =>
      page(
        x(
          `Linnet Air accepted the refund of ${m(OVER)}, and it is not confirmed yet. All three completed items stay as they are.`,
          `Linnet Air приняла возврат ${m(OVER)}, но он ещё не подтверждён. Все три выполненные позиции остаются как есть.`,
          `Linnet Air pieņēma ${m(OVER)} atmaksu, taču tā vēl nav apstiprināta. Visas trīs izpildītās pozīcijas paliek, kā ir.`,
        ),
        { ...disputed, group: d.group.compensating },
        x('3 items, all done; 1 being compensated', '3 позиции, все выполнены; по 1 идёт компенсация', '3 pozīcijas, visas izpildītas; 1 tiek kompensēta'),
        charged(),
        ok(),
        ok(),
        [
          [L.compensation, refund],
          [x('Approved by you', 'Одобрено вами', 'Jūsu apstiprināts'), day('14:50')],
          [x('Accepted by Linnet Air', 'Принято Linnet Air', 'Pieņēma Linnet Air'), day('14:52')],
          [x('Refund in the payment record', 'Возврат в платёжной записи', 'Atmaksa maksājumu ierakstā'), mark(d.check.pending)],
          [x('Completed items', 'Выполненные позиции', 'Izpildītās pozīcijas'), x('Stay visible and unchanged while the compensation runs', 'Остаются видимыми и неизменными, пока идёт компенсация', 'Paliek redzamas un nemainīgas, kamēr notiek kompensācija')],
        ],
        { acts: { history: { text: A.history, kind: 'quiet' } } },
        [{ kind: 'busy', text: x(`Waiting for the refund. Source: ${pay}.`, `Ждём возврат. Источник: ${pay}.`, `Gaida atmaksu. Avots: ${pay}.`), rows: 1 }],
      ),
    compensated: () =>
      page(
        x(
          `The refund of ${m(OVER)} is confirmed in the payment record of Linnet Air. The three original results are unchanged.`,
          `Возврат ${m(OVER)} подтверждён платёжной записью Linnet Air. Три исходных результата не изменились.`,
          `${m(OVER)} atmaksa ir apstiprināta Linnet Air maksājumu ierakstā. Trīs sākotnējie rezultāti nav mainījušies.`,
        ),
        { ...disputed, group: d.group.compensated },
        x('3 items, all done; 1 compensated', '3 позиции, все выполнены; 1 компенсирована', '3 pozīcijas, visas izpildītas; 1 kompensēta'),
        charged(w.to('item')),
        ok(),
        ok(),
        [
          [d.stages.refund, [mark(d.stages.refunded), m(OVER), day('15:20')]],
          [L.source, pay],
          [x('Paid for the flight after the refund', 'Оплачено за рейс после возврата', 'Par lidojumu samaksāts pēc atmaksas'), d.now],
          [x('The first result', 'Первый результат', 'Pirmais rezultāts'), x('Kept as observed; the compensation has its own receipt', 'Сохранён таким, каким его наблюдали; у компенсации своя квитанция', 'Saglabāts tāds, kāds tika novērots; kompensācijai ir sava kvīts')],
        ],
      ),
    'needs-attention': () =>
      page(
        x(
          `The refund of ${m(OVER)} is not confirmed. The charge of ${m(CHARGED)} stays shown as it was observed until there is a proven result.`,
          `Возврат ${m(OVER)} не подтверждён. Списание ${m(CHARGED)} остаётся показанным так, как его наблюдали, пока нет доказанного результата.`,
          `${m(OVER)} atmaksa nav apstiprināta. Maksājums ${m(CHARGED)} paliek redzams tāds, kāds tika novērots, līdz būs pierādīts rezultāts.`,
        ),
        { ...disputed, group: d.group.needs_attention },
        x('3 items, all done; 1 compensation not confirmed', '3 позиции, все выполнены; 1 компенсация не подтверждена', '3 pozīcijas, visas izpildītas; 1 kompensācija nav apstiprināta'),
        charged(),
        ok(),
        ok(),
        [
          [L.compensation, refund],
          [d.stages.refund, [mark(d.check.unknown), x(`${pay}: not shown by 15:20 EET`, `${pay}: к 15:20 EET возврата нет`, `${pay}: līdz plkst. 15:20 EET atmaksas nav`)]],
          [L.incident, [{ text: L.open, tone: 'alert' }, day('15:20')]],
          [x('Not assumed', 'Не предполагается', 'Netiek pieņemts'), x('Neither that the refund arrived nor that it failed', 'Ни то, что возврат пришёл, ни то, что он не удался', 'Ne tas, ka atmaksa pienāca, ne tas, ka tā neizdevās')],
          whole,
        ],
        { acts: { dispute: { text: x('Open the dispute', 'Перейти к спору', 'Atvērt strīdu'), kind: 'primary' }, history: nav(A.history) } },
      ),
    completed: () =>
      page(
        x('All three items are done, and each matches what you approved.', 'Все три позиции выполнены, и каждая совпадает с тем, что вы одобрили.', 'Visas trīs pozīcijas ir izpildītas, un katra sakrīt ar jūsu apstiprināto.'),
        { action: d.action.committed, check: d.check.match, delivery: d.delivery.acknowledged, group: d.group.completed },
        x('3 items, all done', '3 позиции, все выполнены', '3 pozīcijas, visas izpildītas'),
        ok(w.to('flight')),
        ok(w.to('hotel')),
        ok(w.to('book')),
        [
          [x('Receipts', 'Квитанции', 'Kvītis'), x('One per item, each checked apart', 'По одной на позицию, каждая проверена отдельно', 'Pa vienai katrai pozīcijai, katra pārbaudīta atsevišķi')],
        ],
        { acts: { receipt: x('Open the flight receipt', 'Открыть квитанцию рейса', 'Atvērt lidojuma kvīti') } },
      ),
    cancelled: () =>
      page(
        x(
          'You canceled the group at 14:12 EET, before any item was sent. Nothing was reserved and nothing was charged.',
          'Вы отменили группу в 14:12 EET, до отправки первой позиции. Ничего не зарезервировано и не списано.',
          'Jūs atcēlāt grupu plkst. 14:12 EET, pirms tika nosūtīta kāda pozīcija. Nekas nav rezervēts un nekas nav iekasēts.',
        ),
        { action: d.action.cancelled, check: d.check.none, delivery: d.delivery.not_required, group: d.group.cancelled },
        x('3 items, all canceled', '3 позиции, все отменены', '3 pozīcijas, visas atceltas'),
        off,
        off,
        off,
        [[x('Canceled by', 'Кто отменил', 'Kas atcēla'), [PEOPLE.owner, d.at.decided]], [x('Commands to the three services', 'Команды трём сервисам', 'Komandas trim pakalpojumiem'), x('None sent', 'Не отправлены', 'Nav nosūtītas')]],
        { acts: { history: { text: A.history, kind: 'quiet' } } },
      ),
  };
  return states[state]?.();
};

const receipt: AppBuild = (state, locale, w) => {
  const { x, d, m, id, day, rev, over, env, calm, nav, unstarted, ticket, L, A } = kit(locale);
  const order = d.shopOrder;
  const { refusal, review, mismatch, unknown, legacy } = IDS.receipts;
  const pay = d.stages.record.payment;
  type Axis = 'action' | 'check' | 'delivery' | 'group';
  type Part = { by?: string; rows?: Rows; note?: string };
  interface Opt {
    // What a state says in a part instead of the usual rows.
    parts?: Partial<Record<Axis, Part>>;
    sig?: State;
    seq?: [seq: string, previous: string];
    key?: Cell;
    // Which record this is, where it is not the receipt of the booking, and what its head says: the outcome in words.
    receipt?: string;
    // Who issued it and when, where the page is about that.
    issued?: string;
    head: string;
    // Who acted, where it is not Atlas on the laptop at Linnet Air.
    who?: Rows;
    // On what the action rested, where it is not the one-time permission for revision 2.
    basis?: Cell | Cell[];
    // More rows of the envelope, and blocks after it.
    env?: Rows;
    tail?: Block[];
    more?: Partial<AppSpec>;
  }
  const operation: Rows[number] = [L.operation, id(IDS.operation)];
  const decided: Rows[number] = [x('Decided', 'Решение', 'Lēmums'), [PEOPLE.owner, d.at.decided]];
  const booking: Rows[number] = [L.booking, id(IDS.booking)];
  const observed: Rows[number] = [L.observed, [d.at.observed, d.stages.record.booking]];
  const acked: Rows[number] = [x('Acknowledged by Linnet Air', 'Получена Linnet Air', 'Linnet Air saņēma'), d.at.acked];
  const once = x(`One-time permission: your decision on ${rev(2)}, ${d.at.decided}`, `Разовое разрешение: ваше решение, ${rev(2)}, ${d.at.decided}`, `Vienreizēja atļauja: jūsu lēmums, ${rev(2)}, ${d.at.decided}`);
  // The delivery is the part of a receipt that can still be loading when the rest is settled.
  const cell = (status: State): Cell => {
    const made = mark(status);
    return typeof made === 'string' ? made : { ...made, part: true };
  };
  const page = (lead: string, of: Marks, opt: Opt): AppSpec => {
    const part = (key: Axis, status: State, by?: string, rows?: Rows) => ({ title: d.axes[key], status: key === 'delivery' ? cell(status) : mark(status), by, rows, ...opt.parts?.[key] });
    const [seq, previous] = opt.seq ?? ['5', x(`4: your approval of ${rev(2)}`, `4: ваше одобрение, ${rev(2)}`, `4: jūsu apstiprinājums, ${rev(2)}`)];
    return {
      title: opt.head,
      crumb: L.receipt,
      lead,
      marks: axes(d, of),
      blocks: [
        {
          kind: 'parts',
          items: [
            part('action', of.action, x('Recorded by PactLatch', 'Записано PactLatch', 'Ierakstījis PactLatch'), [operation, decided]),
            part('check', of.check, x(`Read from the airline's own record`, 'Прочитано из записи самой авиакомпании', 'Nolasīts no aviokompānijas ieraksta'), [booking, observed, ticket(d.at.issued)]),
            part('delivery', of.delivery, x('To Linnet Air, the audience of this receipt', 'Для Linnet Air, адресата этой квитанции', 'Linnet Air, šīs kvīts adresātam'), [acked]),
          ],
        },
        { kind: 'head', text: x('Who acted and on what basis', 'Кто действовал и на каком основании', 'Kas rīkojās un uz kāda pamata') },
        {
          kind: 'facts',
          rows: [
            ...(opt.who ?? [
              [d.c.labels.agent, `${agent.name} (${L.laptop})`],
              [L.local, [id(d.recipient.local), x('the only name Linnet Air has for Atlas', 'единственное имя Atlas для Linnet Air', 'vienīgais Atlas vārds, ko zina Linnet Air')]],
            ] as Rows),
            [L.basis, opt.basis ?? once],
            env,
            [L.receipt, [id(opt.receipt ?? IDS.receipt), opt.issued ?? x(`issued by ${ISSUER}`, `эмитент: ${ISSUER}`, `emitents: ${ISSUER}`)]],
          ],
        },
        {
          kind: 'facts',
          // The signature stays open where it is what the page is about.
          fold: opt.sig ? undefined : x('Signature and sequence', 'Подпись и порядок', 'Paraksts un secība'),
          rows: [
            [x('Sequence', 'Порядковый номер', 'Kārtas numurs'), [seq, x(`after ${previous}`, `после ${previous}`, `pēc ${previous}`)]],
            [d.axes.signature, [mark(opt.sig ?? d.signature.signed), ...(opt.key ? [opt.key] : [id(IDS.key)])]],
            ...(opt.env ?? []),
          ],
        },
        ...(opt.tail ?? []),
      ],
      ...opt.more,
    };
  };
  const { completed, partial, needs_attention: attention } = d.group;
  const done: Marks = { action: d.action.committed, check: d.check.match, delivery: d.delivery.acknowledged, group: completed };
  const booked = x('Receipt: booked, the facts match', 'Квитанция: забронировано, факты совпали', 'Kvīts: rezervēts, fakti sakrīt');
  const hidden: Cell = { text: x('Withheld', 'Скрыто', 'Slēpts'), withheld: true };
  const removed = x('Removed by retention', 'Удалено по сроку хранения', 'Dzēsts pēc glabāšanas termiņa');
  const sentOnly: Rows = [operation, [L.sent, d.at.sent]];
  const signed = (at: string) => x(`issued by ${ISSUER}, ${at}`, `эмитент: ${ISSUER}, ${at}`, `emitents: ${ISSUER}, ${at}`);
  const received = (at: string): Rows[number] => [acked[0], at];
  const back: AppSpec['acts'] = { verify: { text: A.verify, kind: 'quiet' }, result: nav(A.result) };
  // An outcome without effect that is not a change of terms: its own record, on the page every receipt has.
  const empty = (key: keyof typeof EMPTY, action: State, group: State, why: string, of: { op?: string; closed: string; got: string; read: string; basis: string; seq: [string, string]; rows?: Rows }): AppSpec =>
    page(
      x(`This operation closed without a booking or a charge: ${why}.`, `Операция закрыта без брони и без списания: ${why}.`, `Operācija slēgta bez rezervācijas un bez maksājuma: ${why}.`),
      { action, check: d.check.none, delivery: d.delivery.acknowledged, group },
      {
        head: x('Receipt: nothing was done', 'Квитанция: ничего не сделано', 'Kvīts: nekas nav izdarīts'),
        receipt: EMPTY[key],
        parts: {
          action: { rows: [[L.operation, id(of.op ?? IDS.operation)], [x('Closed', 'Закрыта', 'Slēgta'), of.closed], ...(of.rows ?? [])] },
          check: { by: of.read, rows: [[L.effect, L.none], [L.charged, L.nothing]] },
          delivery: { rows: [[L.delivered, x('This receipt of an outcome without effect', 'Эта квитанция исхода без эффекта', 'Šī kvīts par iznākumu bez ietekmes')], received(of.got)] },
        },
        basis: of.basis,
        seq: of.seq,
        more: { acts: back },
      },
    );
  // The receipt of one of the two other items of the trip. It was signed while the flight was still open.
  const itemOf = (lead: string, site: { name: string; domain: string; link: string }, of: { op: string; receipt: string; head: string; basis: string; decided: Rows[number]; rows: Rows; got: string; seq: [string, string] }): AppSpec =>
    page(lead, done, {
      head: of.head,
      receipt: of.receipt,
      who: [[d.c.labels.agent, `${agent.name} (${L.laptop})`], [L.local, [id(site.link), x(`the only name ${site.name} has for Atlas`, `единственное имя Atlas для ${site.name}`, `vienīgais Atlas vārds, ko zina ${site.name}`)]]],
      basis: of.basis,
      seq: of.seq,
      parts: {
        action: { rows: [[L.operation, id(of.op)], of.decided] },
        check: { by: x(`Read from the own record of ${site.name}`, `Прочитано из записи самого ${site.name}`, `Nolasīts no ${site.name} ieraksta`), rows: of.rows },
        delivery: {
          by: x(`To ${site.name}, the audience of this receipt`, `Для ${site.name}, адресата этой квитанции`, `${site.name}, šīs kvīts adresātam`),
          rows: [[x(`Acknowledged by ${site.name}`, `Получена: ${site.name}`, `Saņēma ${site.name}`), of.got]],
        },
      },
      more: {
        marks: [...axes(d, done).slice(0, 3), [d.axes.group, { text: partial.text, tone: partial.tone, note: x('when it was signed', 'на момент подписи', 'parakstīšanas brīdī') }]],
        acts: back,
      },
    });
  const nobody = x('No order was sent, so there is nothing to read back', 'Заказ не отправлялся, поэтому перечитывать нечего', 'Pasūtījums netika sūtīts, tāpēc nav ko nolasīt');
  const states: Record<string, () => AppSpec> = {
    'effect-match': () =>
      page(
        x(
          `One booking at Linnet Air for ${d.now}, as you approved it.`,
          `Одна бронь в Linnet Air на ${d.now}, как вы и одобрили.`,
          `Viena rezervācija Linnet Air par ${d.now}, kā jūs apstiprinājāt.`,
        ),
        done,
        {
          head: booked,
          parts: {
            action: { rows: [operation, decided, [x('History', 'История', 'Vēsture'), { text: A.history, href: w.to('history') }]] },
            check: { rows: [booking, [L.charged, d.now], observed, ticket(d.at.issued), [x('Evidence', 'Доказательства', 'Pierādījumi'), { text: x('Open the evidence', 'Открыть доказательства', 'Atvērt pierādījumus'), href: w.to('evidence') }]] },
          },
          more: { acts: { export: A.export, print: { text: A.print, kind: 'quiet' }, verify: nav(A.verify) } },
        },
      ),
    refusal: () =>
      page(
        x(
          'This receipt records your refusal, which is final. No order went to Linnet Air and nothing was charged: the receipt itself is the only thing Linnet Air received.',
          'Эта квитанция фиксирует ваш отказ, и он окончателен. Заказ в Linnet Air не уходил, ничего не списано: Linnet Air получила только саму квитанцию.',
          'Šī kvīts fiksē jūsu atteikumu, un tas ir galīgs. Pasūtījums uz Linnet Air netika sūtīts, un nekas nav iekasēts: Linnet Air saņēma tikai pašu kvīti.',
        ),
        { action: d.action.denied, check: d.check.none, delivery: d.delivery.acknowledged, group: partial },
        {
          head: x('Receipt: you refused', 'Квитанция: вы отказались', 'Kvīts: jūs atteicāties'),
          receipt: refusal,
          parts: {
            action: { rows: [operation, [x('Refused by', 'Кто отказался', 'Kas atteicās'), [PEOPLE.owner, d.at.decided]], [L.command, L.notSent]] },
            check: { by: nobody, rows: [[L.effect, L.none], [L.charged, L.nothing]] },
            delivery: { rows: [[L.delivered, x('This receipt of the refusal', 'Эта квитанция отказа', 'Šī atteikuma kvīts')], acked] },
          },
          basis: x('None was given: you refused the offer', 'Не дано: вы отказались от предложения', 'Nav dots: jūs atteicāties no piedāvājuma'),
          seq: ['4', x('3: the offer you refused', '3: предложения, от которого вы отказались', '3: piedāvājuma, no kura atteicāties')],
          more: { acts: { export: A.export, print: { text: A.print, kind: 'quiet' }, verify: nav(A.verify), result: nav(A.result) } },
        },
      ),
    'review-no-effect': () =>
      page(
        x(
          'This receipt records an outcome without effect: the terms changed before anything was sent. The reason and the difference are attached.',
          'Эта квитанция фиксирует исход без эффекта: условия изменились до отправки. Причина и расхождение приложены.',
          'Šī kvīts fiksē iznākumu bez ietekmes: noteikumi mainījās, pirms kaut kas tika nosūtīts. Iemesls un atšķirība ir pievienoti.',
        ),
        { action: d.action.review, check: d.check.none, delivery: d.delivery.acknowledged, group: partial },
        {
          head: x('Receipt: terms changed, nothing done', 'Квитанция: условия изменились, ничего не сделано', 'Kvīts: noteikumi mainījās, nekas nav izdarīts'),
          receipt: review,
          parts: {
            action: { rows: [operation, [x('Closed', 'Закрыта', 'Slēgta'), d.at.changed], [L.command, L.notSent]] },
            delivery: { rows: [[L.delivered, x('This receipt of an outcome without effect', 'Эта квитанция исхода без эффекта', 'Šī kvīts par iznākumu bez ietekmes')], [x('Acknowledged by Linnet Air', 'Получена Linnet Air', 'Linnet Air saņēma'), day('14:07')]] },
            check: {
              by: x('Compared before anything was sent', 'Сравнение сделано до отправки', 'Salīdzināts, pirms kaut kas tika nosūtīts'),
              rows: [[L.effect, L.none], [d.c.labels.agreed, [d.agreed, rev(1)]], [d.c.labels.now, [d.now, rev(2)]], [d.c.labels.difference, [d.delta, d.c.terms.fee]], [L.reason, x('The airport fee rose', 'Вырос аэропортовый сбор', 'Pieauga lidostas maksa')]],
            },
          },
          seq: ['3', x(`2: your consent to ${rev(1)}, 14:04 EET`, `2: вашего согласия, ${rev(1)}, 14:04 EET`, `2: jūsu piekrišanas, ${rev(1)}, 14:04 EET`)],
          basis: x(`None in force: your consent to ${rev(1)} became void at 14:06 EET, when the fee rose`, `Не действует: ваше согласие (${rev(1)}) утратило силу в 14:06 EET, когда вырос сбор`, `Nav spēkā: jūsu piekrišana (${rev(1)}) zaudēja spēku plkst. 14:06 EET, kad pieauga maksa`),
          more: { acts: { export: A.export, history: nav(A.history), print: nav(A.print) } },
        },
      ),
    mismatch: () =>
      page(
        x(
          'The booking happened, and the observed charge differs from what you approved. An incident is linked to this receipt.',
          'Бронирование состоялось, но наблюдаемое списание отличается от одобренного вами. С этой квитанцией связан инцидент.',
          'Rezervācija ir notikusi, taču novērotais maksājums atšķiras no jūsu apstiprinātā. Ar šo kvīti ir saistīts incidents.',
        ),
        { ...done, check: d.check.mismatch, group: attention },
        {
          head: x('Receipt: booked, the charge differs', 'Квитанция: забронировано, списание другое', 'Kvīts: rezervēts, maksājums atšķiras'),
          receipt: mismatch,
          parts: { check: { rows: [booking, [L.approved, d.now], [L.charge, [m(CHARGED), pay, d.at.observed]], [d.c.labels.difference, over], ticket(d.at.issued), [L.incident, [{ text: L.open, tone: 'alert' }, d.at.observed]]] } },
          more: { acts: { dispute: { text: A.dispute, kind: 'primary' }, diff: { text: A.diff, kind: 'quiet' }, print: nav(A.print) } },
        },
      ),
    unknown: () =>
      page(
        x(
          'The fact check is not known: three required facts are missing. The difference already found stays listed, and it does not settle the check.',
          'Проверка фактов неизвестна: не хватает трёх обязательных фактов. Уже найденное расхождение остаётся в списке, но проверку оно не завершает.',
          'Faktu pārbaude nav zināma: trūkst trīs obligātu faktu. Jau atrastā atšķirība paliek sarakstā, taču pārbaudi tā nenoslēdz.',
        ),
        { action: d.action.pending_verification, check: d.check.unknown, delivery: d.delivery.pending, group: partial },
        {
          head: x('Receipt: the outcome is not known', 'Квитанция: исход неизвестен', 'Kvīts: iznākums nav zināms'),
          receipt: unknown,
          parts: {
            action: { rows: sentOnly },
            check: {
              by: x('With a required fact missing there is no final verdict', 'Пока не хватает обязательного факта, окончательного вывода нет', 'Kamēr trūkst obligāta fakta, galīga slēdziena nav'),
              rows: [
                [x('Missing: the booking', 'Не хватает: бронь', 'Trūkst: rezervācija'), x(`${d.stages.record.booking}: not read back yet`, `${d.stages.record.booking}: ещё не перечитана`, `${d.stages.record.booking}: vēl nav nolasīta`)],
                [x('Missing: the charge', 'Не хватает: списание', 'Trūkst: maksājums'), x(`${pay}: not read back yet`, `${pay}: ещё не перечитана`, `${pay}: vēl nav nolasīta`)],
                [x('Missing: the ticket', 'Не хватает: билет', 'Trūkst: biļete'), x(`${d.stages.record.ticket}: not read back yet`, `${d.stages.record.ticket}: ещё не прочитана`, `${d.stages.record.ticket}: vēl nav nolasīta`)],
                [x('Known difference', 'Известное расхождение', 'Zināmā atšķirība'), x(`Linnet Air accepted ${m(CHARGED)}; you approved ${d.now}`, `Linnet Air приняла ${m(CHARGED)}; вы одобрили ${d.now}`, `Linnet Air pieņēma ${m(CHARGED)}; jūs apstiprinājāt ${d.now}`)],
              ],
              note: calm,
            },
            delivery: { rows: [[L.delivered, x('Not yet: there is no outcome to deliver', 'Ещё нет: исхода для доставки пока нет', 'Vēl nav: nav iznākuma, ko piegādāt')]] },
          },
          sig: d.signature.pending,
          more: { acts: { reread: A.reread, print: nav(A.print) } },
        },
      ),
    'delivery-pending': () =>
      page(
        x(
          'The booking is done and the facts match. This receipt is still on its way: Linnet Air has not acknowledged it yet.',
          'Бронь выполнена, факты совпадают. Эта квитанция ещё доставляется: Linnet Air пока не ответила, что получила её.',
          'Rezervācija ir izpildīta, un fakti sakrīt. Šī kvīts vēl tiek piegādāta: Linnet Air vēl nav atbildējusi, ka to saņēma.',
        ),
        { ...done, delivery: d.delivery.retry_wait },
        {
          head: x('Receipt: booked, not acknowledged yet', 'Квитанция: забронировано, ещё не получена', 'Kvīts: rezervēts, vēl nav saņemta'),
        parts: {
          delivery: {
            rows: [
              [x('Attempts', 'Попытки', 'Mēģinājumi'), x('2, the last at 14:15 EET', '2, последняя в 14:15 EET', '2, pēdējais plkst. 14:15 EET')],
              [x('Next attempt', 'Следующая попытка', 'Nākamais mēģinājums'), day('14:17')],
              [x('Acknowledgment', 'Ответ о получении', 'Atbilde par saņemšanu'), x('None yet', 'Пока нет', 'Vēl nav')],
            ],
            note: x(
              'The same receipt is sent again. A redelivery never runs the order again, and the booking is unchanged.',
              'Повторно отправляется та же квитанция. Повторная доставка никогда не выполняет заказ заново, бронь не меняется.',
              'Atkārtoti tiek sūtīta tā pati kvīts. Atkārtota piegāde nekad neizpilda pasūtījumu vēlreiz, un rezervācija nemainās.',
            ),
            },
          },
          more: { acts: { history: { text: A.history, kind: 'quiet' }, print: nav(A.print) } },
        },
      ),
    'sent-unconfirmed': () =>
      page(
        x(
          'The receipt went to a plain webhook that has no acknowledgment contract. It was sent; whether Linnet Air stored it is not known.',
          'Квитанция ушла на простой webhook без контракта об ответе о получении. Она отправлена; сохранила ли её Linnet Air, неизвестно.',
          'Kvīts nosūtīta uz vienkāršu webhook bez līguma par saņemšanas atbildi. Tā ir nosūtīta; vai Linnet Air to saglabāja, nav zināms.',
        ),
        { ...done, delivery: d.delivery.sent_unconfirmed },
        {
          head: x('Receipt: booked, sent with no reply', 'Квитанция: забронировано, отправлена без ответа', 'Kvīts: rezervēts, nosūtīta bez atbildes'),
          parts: {
            delivery: {
              by: x('To a plain webhook of Linnet Air', 'На простой webhook Linnet Air', 'Uz vienkāršu Linnet Air webhook'),
              rows: [
                [x('Endpoint', 'Адрес', 'Adrese'), id(`https://${d.recipient.domain}/hooks/pactlatch`)],
                [x('Receipt sent', 'Квитанция отправлена', 'Kvīts nosūtīta'), d.at.issued],
                [x('Reply', 'Ответ', 'Atbilde'), x('HTTP 200, without the event ID and the digest', 'HTTP 200, без идентификатора события и дайджеста', 'HTTP 200, bez notikuma ID un jaucējvērtības')],
              ],
              note: x(
                'A reply of 200 is not an acknowledgment. For a webhook without the contract this is the regular final state.',
                'Ответ 200 ещё не означает, что квитанция получена. Для webhook без контракта это штатное конечное состояние.',
                'Atbilde 200 vēl nenozīmē, ka kvīts ir saņemta. Webhook bez līguma tas ir parastais galīgais stāvoklis.',
              ),
            },
          },
          more: { acts: { history: { text: A.history, kind: 'quiet' } } },
        },
      ),
    'dead-letter': () =>
      page(
        x(
          'Delivery attempts are exhausted, and Linnet Air has not acknowledged this receipt. The booking itself is unchanged.',
          'Попытки доставки исчерпаны, ответа о получении этой квитанции от Linnet Air нет. Сама бронь не изменилась.',
          'Piegādes mēģinājumi ir izsmelti, un atbildes par šīs kvīts saņemšanu no Linnet Air nav. Pati rezervācija nav mainījusies.',
        ),
        { ...done, delivery: noAck(locale) },
        {
          head: x('Receipt: booked, not acknowledged', 'Квитанция: забронировано, ответа о получении нет', 'Kvīts: rezervēts, atbildes par saņemšanu nav'),
          parts: {
            delivery: {
              rows: [
                [x('Attempts', 'Попытки', 'Mēģinājumi'), x('Exhausted after 24 hours', 'Исчерпаны за 24 часа', 'Izsmelti 24 stundu laikā')],
                [x('Last attempt', 'Последняя попытка', 'Pēdējais mēģinājums'), x('30 Dec 2026, 14:14 EET', '30 декабря 2026, 14:14 EET', '2026. gada 30. decembrī, 14:14 EET')],
                [x('Told', 'Кому сообщено', 'Kam paziņots'), x('The operators of PactLatch and Linnet Air, 30 Dec 2026, 14:14 EET', 'Операторам PactLatch и Linnet Air, 30 декабря 2026, 14:14 EET', 'PactLatch operatoriem un Linnet Air, 2026. gada 30. decembrī, 14:14 EET')],
                [x('Redelivery', 'Повторная доставка', 'Atkārtota piegāde'), x('An operator sends this same receipt again, once Linnet Air can take it', 'Оператор отправляет эту же квитанцию ещё раз, когда Linnet Air сможет её принять', 'Operators nosūta šo pašu kvīti vēlreiz, kad Linnet Air to varēs pieņemt')],
                [x('What you need to do', 'Что нужно от вас', 'Kas jādara jums'), x('Nothing: your booking does not depend on this delivery', 'Ничего: ваша бронь от этой доставки не зависит', 'Nekas: jūsu rezervācija no šīs piegādes nav atkarīga')],
              ],
              note: x('A redelivery never runs the order.', 'Повторная доставка никогда не выполняет заказ.', 'Atkārtota piegāde nekad neizpilda pasūtījumu.'),
            },
          },
          more: {
            acts: {
              history: { text: A.history, kind: 'quiet' },
              'open-ops': {
                text: x('Send the receipt again', 'Отправить квитанцию снова', 'Nosūtīt kvīti vēlreiz'),
                kind: 'quiet',
                off: x(
                  'Only an operator with the right to redeliver can do this. The operators were told, and you do not need to ask.',
                  'Это может сделать только оператор с правом повторной доставки. Операторам уже сообщено, просить об этом не нужно.',
                  'To var izdarīt tikai operators ar atkārtotas piegādes tiesībām. Operatoriem jau paziņots, un jums nav jālūdz.',
                ),
              },
            },
          },
        },
      ),
    'signature-pending': () =>
      page(
        x(
          'The outcome is recorded. The signature is pending, and the same result will be signed once.',
          'Исход записан. Подпись ожидается, и этот же результат будет подписан один раз.',
          'Iznākums ir ierakstīts. Paraksts tiek gaidīts, un šis pats rezultāts tiks parakstīts vienreiz.',
        ),
        { ...done, delivery: d.delivery.pending },
        {
          head: x('Receipt: booked, not signed yet', 'Квитанция: забронировано, не подписана', 'Kvīts: rezervēts, vēl nav parakstīta'),
          parts: { delivery: { rows: [[x('Receipt sent', 'Квитанция отправлена', 'Kvīts nosūtīta'), x('Not yet: it is sent after the signature', 'Ещё нет: она отправляется после подписи', 'Vēl nav: tā tiek sūtīta pēc paraksta')]] } },
          sig: d.signature.pending,
          env: [[x('Signing', 'Подписание', 'Parakstīšana'), x('The signing service did not answer. The order is not repeated.', 'Сервис подписи не ответил. Заказ не повторяется.', 'Parakstīšanas pakalpojums neatbildēja. Pasūtījums netiek atkārtots.')]],
          more: { acts: { history: { text: A.history, kind: 'quiet' } } },
        },
      ),
    shop: () =>
      page(
        x(
          `One test order at ${order.name} for ${order.total}, as you approved it.`,
          `Один тестовый заказ в ${order.name} на ${order.total}, как вы и одобрили.`,
          `Viens testa pasūtījums veikalā ${order.name} par ${order.total}, kā jūs apstiprinājāt.`,
        ),
        { ...done, group: d.group.none },
        {
          head: x('Receipt: ordered, the facts match', 'Квитанция: заказано, факты совпали', 'Kvīts: pasūtīts, fakti sakrīt'),
          receipt: SHOP_ORDER.receipt,
          who: [
            [d.c.labels.agent, `${agent.name} (${L.laptop})`],
            [L.local, [id(order.link), x('the member of the forum, the same in its shop', 'участник форума, тот же в его магазине', 'foruma dalībnieks, tas pats tā veikalā')]],
          ],
          basis: x(`One-time permission: your decision, ${d.at.decided}`, `Разовое разрешение: ваше решение, ${d.at.decided}`, `Vienreizēja atļauja: jūsu lēmums, ${d.at.decided}`),
          seq: ['3', x('2: your approval', '2: вашего одобрения', '2: jūsu apstiprinājuma')],
          parts: {
            action: { rows: [[L.operation, id(SHOP_ORDER.operation)], decided] },
            check: {
              by: x('Read from the order stored by the shop', 'Прочитано из заказа, сохранённого магазином', 'Nolasīts no veikalā saglabātā pasūtījuma'),
              rows: [
                [x('Order', 'Заказ', 'Pasūtījums'), [order.number, order.item]],
                [L.charged, order.paid],
                [L.observed, d.at.observed],
              ],
            },
            delivery: {
              by: x(`To ${order.name}, the audience of this receipt`, `Для ${order.name}, адресата этой квитанции`, `${order.name}, šīs kvīts adresātam`),
              rows: [[x(`Acknowledged by ${order.name}`, `Получена: ${order.name}`, `Saņēma ${order.name}`), d.at.acked]],
            },
          },
          more: { acts: { verify: { text: A.verify, kind: 'quiet' }, result: nav(x('Open the result', 'Открыть результат', 'Atvērt rezultātu')), activity: nav(x('Open the access history', 'Открыть историю доступа', 'Atvērt piekļuves vēsturi')) } },
        },
      ),
    'sold-out': () =>
      empty('sold-out', d.action.sold_out, d.group.none, x('no seat was left', 'мест не осталось', 'vietu vairs nebija'), {
        op: IDS.lostSeat,
        closed: day('13:25'),
        got: day('13:26'),
        read: x('0 seats left in the booking record of Linnet Air', 'В записи о брони Linnet Air осталось 0 мест', 'Linnet Air rezervāciju ierakstā atlikušas 0 vietas'),
        basis: x(`One-time permission for ${d.agreed}, ended unused`, `Разовое разрешение на ${d.agreed}, закончилось неиспользованным`, `Vienreizēja atļauja par ${d.agreed}, beidzās neizmantota`),
        seq: ['3', x('2: your approval', '2: вашего одобрения', '2: jūsu apstiprinājuma')],
      }),
    unavailable: () =>
      empty('unavailable', d.action.unavailable, unstarted, x('no flight fitted your limit and terms', 'ни один рейс не подошёл под лимит и условия', 'neviens lidojums neatbilda limitam un noteikumiem'), {
        op: UNFIT,
        closed: day('14:03'),
        got: day('14:03'),
        read: nobody,
        basis: x('Your request to search; it allows no booking', 'Ваш запрос на поиск; бронировать он не разрешает', 'Jūsu meklēšanas lūgums; tas neļauj rezervēt'),
        seq: ['2', x('1: 3 candidates read, 14:02 EET', '1: чтения 3 вариантов, 14:02 EET', '1: 3 variantu nolasīšanas, 14:02 EET')],
        rows: [[L.command, L.notSent]],
      }),
    revoked: () =>
      empty('revoked', d.action.revoked, d.group.none, x('you revoked the grant first', 'вы раньше отозвали поручение', 'jūs vispirms atsaucāt pilnvarojumu'), {
        op: STOPPED,
        closed: day('14:13'),
        got: day('14:14'),
        read: nobody,
        basis: x(`The grant for flights up to ${m(airline.limit)}, revoked at 14:13 EET`, `Поручение на рейсы до ${m(airline.limit)}, отозвано в 14:13 EET`, `Pilnvarojums lidojumiem līdz ${m(airline.limit)}, atsaukts plkst. 14:13 EET`),
        seq: ['3', x('2: the revocation of the grant', '2: отзыва поручения', '2: pilnvarojuma atsaukšanas')],
        rows: [[L.command, L.notSent]],
      }),
    'no-effect': () =>
      empty('no-effect', d.action.failed, partial, x('the records of Linnet Air hold no booking and no charge', 'в записях Linnet Air нет ни брони, ни списания', 'Linnet Air ierakstos nav ne rezervācijas, ne maksājuma'), {
        closed: day('14:20'),
        got: day('14:21'),
        read: x('Booking and payment records of Linnet Air, read at 14:20 EET', 'Записи Linnet Air о брони и оплате, прочитаны в 14:20 EET', 'Linnet Air rezervāciju un maksājumu ieraksti, nolasīti plkst. 14:20 EET'),
        basis: once,
        seq: ['5', x(`4: your approval of ${rev(2)}`, `4: вашего одобрения, ${rev(2)}`, `4: jūsu apstiprinājuma, ${rev(2)}`)],
        rows: [[L.sent, d.at.sent]],
      }),
    refund: () =>
      page(
        x(
          'Linnet Air returned the difference. This is a separate operation: the receipt of the booking is unchanged.',
          'Linnet Air вернула разницу. Это отдельная операция: квитанция брони не изменилась.',
          'Linnet Air atmaksāja starpību. Šī ir atsevišķa operācija: rezervācijas kvīts nav mainījusies.',
        ),
        { ...done, group: d.group.compensated },
        {
          head: x(`Receipt: ${m(OVER)} refunded`, `Квитанция: возвращено ${m(OVER)}`, `Kvīts: atmaksāts ${m(OVER)}`),
          receipt: REFUND.receipt,
          parts: {
            action: { rows: [[L.operation, id(REFUND.operation)], [x('Compensates', 'Компенсирует', 'Kompensē'), id(IDS.operation)], [x('Decided', 'Решение', 'Lēmums'), [PEOPLE.owner, day('14:50')]]] },
            check: { rows: [[x('Refunded', 'Возвращено', 'Atmaksāts'), m(OVER)], [L.observed, [day('15:20'), pay]]] },
            delivery: { rows: [received(day('15:21'))] },
          },
          basis: x(`One-time permission: you accepted the refund, ${day('14:50')}`, `Разовое разрешение: вы приняли возврат, ${day('14:50')}`, `Vienreizēja atļauja: jūs pieņēmāt atmaksu, ${day('14:50')}`),
          seq: ['3', x('2: your approval', '2: вашего одобрения', '2: jūsu apstiprinājuma')],
          more: { acts: { verify: { text: A.verify, kind: 'quiet' }, result: nav(x('Open the booking', 'Открыть бронь', 'Atvērt rezervāciju')) } },
        },
      ),
    // The branch in which the answer was lost: the same booking, read and signed later.
    recovered: () =>
      page(
        x(
          `One booking at Linnet Air for ${d.now}, as you approved it. Its answer was lost, so the records were read at 14:20 EET.`,
          `Одна бронь в Linnet Air на ${d.now}, как вы и одобрили. Ответ потерялся, поэтому записи прочитаны в 14:20 EET.`,
          `Viena rezervācija Linnet Air par ${d.now}, kā jūs apstiprinājāt. Atbilde pazuda, tāpēc ieraksti nolasīti plkst. 14:20 EET.`,
        ),
        done,
        {
          head: x('Receipt: booked, found in the records', 'Квитанция: забронировано, найдено в записях', 'Kvīts: rezervēts, atrasts ierakstos'),
          issued: signed(day('14:21')),
          parts: {
            check: { rows: [booking, [L.charged, d.now], [L.observed, [day('14:20'), d.stages.record.booking]], ticket(day('14:20'))] },
            delivery: { rows: [received(day('14:25')), [x('Sent', 'Отправлена', 'Nosūtīta'), x('Twice: the first copy got no answer', 'Дважды: на первую копию ответа не было', 'Divreiz: uz pirmo kopiju atbildes nebija')]] },
          },
          more: { acts: back },
        },
      ),
    // The receipt of a booking that two people approved names both, with both times.
    'two-person': () =>
      page(
        x(
          `One booking at Linnet Air for ${d.now}, sent only after two people approved it.`,
          `Одна бронь в Linnet Air на ${d.now}, отправленная только после одобрения двумя людьми.`,
          `Viena rezervācija Linnet Air par ${d.now}, nosūtīta tikai pēc divu cilvēku apstiprinājuma.`,
        ),
        done,
        {
          head: x('Receipt: booked on two approvals', 'Квитанция: забронировано по двум одобрениям', 'Kvīts: rezervēts pēc diviem apstiprinājumiem'),
          issued: signed(day('14:17')),
          parts: {
            action: { rows: [operation, [L.first, [PEOPLE.owner, d.at.decided]], [L.second, [PEOPLE.curator, day('14:16')]], [L.sent, day('14:16')]] },
            check: { rows: [booking, [L.charged, d.now], [L.observed, [day('14:17'), d.stages.record.booking]], ticket(day('14:17'))] },
            delivery: { rows: [received(day('14:18'))] },
          },
          basis: x(`One-time permission of two people for ${rev(2)}, complete at 14:16 EET`, `Разовое разрешение двух людей, ${rev(2)}, полное с 14:16 EET`, `Divu cilvēku vienreizēja atļauja, ${rev(2)}, pilna kopš plkst. 14:16 EET`),
          seq: ['6', x('5: the second approval, 14:16 EET', '5: второго одобрения, 14:16 EET', '5: otrā apstiprinājuma, 14:16 EET')],
          more: { acts: back },
        },
      ),
    hotel: () =>
      itemOf(
        x(`One stay at Hotel Linden for ${m(ITEMS.hotel)}, as you approved it.`, `Одно проживание в Hotel Linden за ${m(ITEMS.hotel)}, как вы и одобрили.`, `Viena uzturēšanās Hotel Linden par ${m(ITEMS.hotel)}, kā jūs apstiprinājāt.`),
        SITES.hotel,
        {
          op: STAY.operation,
          receipt: STAY.receipt,
          head: x('Receipt: the stay, the facts match', 'Квитанция: проживание, факты совпали', 'Kvīts: uzturēšanās, fakti sakrīt'),
          basis: x('One-time permission: you approved the changed rule at 14:08 EET', 'Разовое разрешение: вы одобрили изменённое правило в 14:08 EET', 'Vienreizēja atļauja: jūs apstiprinājāt mainīto noteikumu plkst. 14:08 EET'),
          decided: [decided[0], [PEOPLE.owner, day('14:08')]],
          rows: [[L.charged, m(ITEMS.hotel)], [d.c.terms.cancellation, x('Not free', 'Не бесплатная', 'Nav bez maksas')], [L.observed, day('14:09')]],
          got: day('14:09'),
          seq: ['5', x('4: your approval, 14:08 EET', '4: вашего одобрения, 14:08 EET', '4: jūsu apstiprinājuma, 14:08 EET')],
        },
      ),
    book: () =>
      itemOf(
        x(`One guidebook from ${d.shop.name} for ${m(ITEMS.book)}, as you agreed.`, `Один путеводитель из ${d.shop.name} за ${m(ITEMS.book)}, как вы и согласились.`, `Viens ceļvedis no ${d.shop.name} par ${m(ITEMS.book)}, kā jūs piekritāt.`),
        SITES.shop,
        {
          op: BOOK.operation,
          receipt: BOOK.receipt,
          head: x('Receipt: the guidebook, the facts match', 'Квитанция: путеводитель, факты совпали', 'Kvīts: ceļvedis, fakti sakrīt'),
          basis: x('Your consent to the trip, 14:04 EET', 'Ваше согласие на поездку, 14:04 EET', 'Jūsu piekrišana ceļojumam, 14:04 EET'),
          decided: [d.c.labels.agreed, [PEOPLE.owner, d.at.agreed]],
          rows: [[L.charged, m(ITEMS.book)], [L.observed, day('14:05')]],
          got: day('14:06'),
          seq: ['3', x('2: your consent, 14:04 EET', '2: вашего согласия, 14:04 EET', '2: jūsu piekrišanas, 14:04 EET')],
        },
      ),
    'legacy-unsigned': () =>
      page(
        x(
          'This result was imported from an earlier system and was never signed. It can be read, and it is not primary evidence.',
          'Этот результат импортирован из прежней системы и никогда не был подписан. Его можно читать, но это не первичное доказательство.',
          'Šis rezultāts ir importēts no agrākas sistēmas un nekad nav parakstīts. To var lasīt, taču tas nav primārs pierādījums.',
        ),
        {
          action: { code: 'imported', tone: 'open', text: x('Reported as done', 'Заявлено как выполненное', 'Paziņots kā izpildīts') },
          check: { code: 'not_checked', tone: 'open', text: x('Not checked by PactLatch', 'PactLatch не проверял', 'PactLatch nav pārbaudījis') },
          delivery: d.delivery.not_required,
        },
        {
          issued: x('a number given at the import, not a signed receipt', 'номер присвоен при импорте, подписанной квитанции нет', 'numurs piešķirts importā, parakstītas kvīts nav'),
          head: x('Imported result, never signed', 'Импортированный результат без подписи', 'Importēts rezultāts bez paraksta'),
          receipt: legacy,
          who: [[d.c.labels.agent, x('Not recorded in the import', 'В импорте не записан', 'Importā nav ierakstīts')]],
          parts: {
            action: { by: x('Imported, not recorded by PactLatch', 'Импортировано, записано не PactLatch', 'Importēts, to nav ierakstījis PactLatch'), rows: [[L.operation, id(IDS.legacyOperation)], [x('Earlier system', 'Прежняя система', 'Agrākā sistēma'), [x('prototype aa13, schema 7', 'прототип aa13, схема 7', 'prototips aa13, shēma 7'), id('aa13-order-20418')]], [x('Imported', 'Импортировано', 'Importēts'), when(locale).registered]] },
            check: { by: x('PactLatch never read this result back', 'PactLatch этот результат не перечитывал', 'PactLatch šo rezultātu nav nolasījis'), rows: [[x('Use', 'Назначение', 'Lietojums'), x('For reading only', 'Только для чтения', 'Tikai lasīšanai')]] },
            delivery: { by: x('The import carried no delivery', 'Доставки в импорте не было', 'Importā piegādes nebija'), rows: [[L.delivered, L.noDelivery]] },
          },
          sig: d.signature.legacy,
          key: L.none,
          seq: ['1', x('no earlier event', 'нет предыдущих событий', 'nav agrāku notikumu')],
          basis: x('Not recorded: the import carried no basis, so none is claimed', 'Не записано: в импорте основания не было, поэтому оно не утверждается', 'Nav ierakstīts: importā pamata nebija, tāpēc tas netiek apgalvots'),
          more: { acts: { history: { text: A.history, kind: 'quiet' } } },
        },
      ),
    masked: () =>
      page(
        x(
          'This is the masked copy of the receipt. The marked values are withheld, and the copy carries its own signature.',
          'Это маскированная копия квитанции. Отмеченные значения скрыты, у копии собственная подпись.',
          'Šī ir kvīts maskētā kopija. Atzīmētās vērtības ir slēptas, un kopijai ir savs paraksts.',
        ),
        done,
        {
          head: x('Receipt, masked copy', 'Квитанция, копия с маской', 'Kvīts, maskēta kopija'),
          parts: {
            action: { rows: [operation, [x('Decided by', 'Кто решил', 'Kas izlēma'), hidden]] },
            check: { rows: [[L.booking, hidden], [L.charged, hidden], observed, ticket(d.at.issued)] },
          },
          sig: d.signature.masked,
          seq: ['5', x(`4: the approval of ${rev(2)}`, `4: одобрения, ${rev(2)}`, `4: apstiprinājuma, ${rev(2)}`)],
          env: [
            [x('Masked fields', 'Скрытые поля', 'Maskētie lauki'), x('Who decided, booking reference, amount, request at the airline', 'Кто решил, номер брони, сумма, запрос в авиакомпании', 'Kas izlēma, rezervācijas numurs, summa, pieprasījums aviokompānijā')],
            [x('The original', 'Оригинал', 'Oriģināls'), x('Unchanged, under its own signature', 'Не изменён, под собственной подписью', 'Nav mainīts, ar savu parakstu')],
          ],
          basis: x(`One-time permission: a decision on ${rev(2)}, ${d.at.decided}; who decided is withheld`, `Разовое разрешение: решение, ${rev(2)}, ${d.at.decided}; кто решил, скрыто`, `Vienreizēja atļauja: lēmums, ${rev(2)}, ${d.at.decided}; kas izlēma, ir slēpts`),
          more: { acts: { export: x('Export the masked copy', 'Выгрузить копию с маской', 'Eksportēt maskēto kopiju'), print: { text: x('Print the masked copy', 'Напечатать копию с маской', 'Drukāt maskēto kopiju'), kind: 'quiet' } } },
        },
      ),
    chain: () =>
      page(
        x(
          'This receipt is one link of a chain. The previous event and the later revision are named, and neither replaces the other.',
          'Эта квитанция — одно звено цепочки. Предыдущее событие и более поздняя версия названы, и ни одно не заменяет другое.',
          'Šī kvīts ir viens ķēdes posms. Iepriekšējais notikums un vēlākā versija ir nosaukti, un neviens neaizstāj otru.',
        ),
        done,
        {
          head: x('Receipt 5 of 6: the booking', 'Квитанция 5 из 6: бронь', 'Kvīts 5 no 6: rezervācija'),
          env: [[x('Later revision', 'Более поздняя версия', 'Vēlāka versija'), x('6: adds the answer of Linnet Air and links back to this receipt', '6: добавляет ответ Linnet Air о получении и ссылается на эту квитанцию', '6: pievieno Linnet Air atbildi par saņemšanu un atsaucas uz šo kvīti')]],
          tail: [
            {
              kind: 'table',
              caption: x('6 events of this operation, in order', '6 событий этой операции по порядку', '6 šīs operācijas notikumi secībā'),
              head: [x('No.', '№', 'Nr.'), x('Event', 'Событие', 'Notikums'), x('Time', 'Время', 'Laiks')],
              rows: [
                { cells: ['1', x(`Offer shown: ${rev(1)}, ${d.agreed}`, `Показано предложение: ${rev(1)}, ${d.agreed}`, `Parādīts piedāvājums: ${rev(1)}, ${d.agreed}`), d.at.offered] },
                { cells: ['2', x(`Your consent: ${rev(1)}, ${d.agreed}`, `Ваше согласие: ${rev(1)}, ${d.agreed}`, `Jūsu piekrišana: ${rev(1)}, ${d.agreed}`), d.at.agreed] },
                { cells: ['3', x('Terms changed: closed with nothing done', 'Условия изменились: закрыто, ничего не сделано', 'Noteikumi mainījās: slēgts, nekas nav izdarīts'), d.at.changed] },
                { cells: ['4', x(`Your approval: ${rev(2)}, ${d.now}`, `Ваше одобрение: ${rev(2)}, ${d.now}`, `Jūsu apstiprinājums: ${rev(2)}, ${d.now}`), d.at.decided] },
                { cells: ['5', x('This receipt: the result', 'Эта квитанция: результат', 'Šī kvīts: rezultāts'), d.at.issued] },
                { cells: ['6', x('Later revision: Linnet Air acknowledged it', 'Более поздняя версия: Linnet Air её получила', 'Vēlāka versija: Linnet Air to saņēma'), d.at.acked] },
              ],
            },
          ],
          more: { acts: { history: { text: A.history, kind: 'quiet' } } },
        },
      ),
    'payload-deleted': () =>
      page(
        x(
          'The details of this receipt were removed when the retention period ended. A minimal marker remains, and the used key cannot create a new effect.',
          'Подробности этой квитанции удалены по окончании срока хранения. Остаётся минимальная отметка, а использованный ключ не может создать новый эффект.',
          'Šīs kvīts detaļas ir dzēstas, beidzoties glabāšanas termiņam. Paliek minimāla atzīme, un izmantotā atslēga nevar radīt jaunu ietekmi.',
        ),
        done,
        {
          head: x('Receipt: the details were removed', 'Квитанция: подробности удалены', 'Kvīts: detaļas ir dzēstas'),
          parts: { action: { rows: [operation, [x('Details', 'Подробности', 'Detaļas'), removed]] }, check: { rows: [[L.booking, removed], [L.observed, d.at.observed], ticket(d.at.issued)] } },
          env: [
            [x('The marker keeps', 'Отметка хранит', 'Atzīme glabā'), x('Operation, outcome, digest, sequence and signature', 'Операцию, исход, дайджест, порядковый номер и подпись', 'Operāciju, iznākumu, jaucējvērtību, kārtas numuru un parakstu')],
            [x('The used request key', 'Использованный ключ запроса', 'Izmantotā pieprasījuma atslēga'), x('Cannot create a new effect: a repeat returns this marker', 'Не может создать новый эффект: повтор возвращает эту отметку', 'Nevar radīt jaunu ietekmi: atkārtojums atgriež šo atzīmi')],
          ],
          basis: [x('One-time permission', 'Разовое разрешение', 'Vienreizēja atļauja'), x('its details were removed by retention', 'подробности удалены по сроку хранения', 'detaļas dzēstas pēc glabāšanas termiņa')],
          more: { acts: { verify: { text: A.verify, kind: 'quiet' } } },
        },
      ),
    'basis-link': () =>
      page(
        x(
          'This receipt names which installation acted, under which local connection and on what authority.',
          'Эта квитанция называет, какая установка действовала, под каким локальным подключением и на каком основании.',
          'Šī kvīts nosauc, kura instalācija rīkojās, ar kuru lokālo savienojumu un uz kāda pamata.',
        ),
        done,
        {
          head: x('Receipt: on whose authority', 'Квитанция: на каком основании', 'Kvīts: uz kāda pamata'),
          basis: [
            once,
            x(
              `The standing grant was not used: only ${m(GRANT_LEFT)} of it was left`,
              `Поручение не использовалось: в нём оставалось только ${m(GRANT_LEFT)}`,
              `Pilnvarojums netika izmantots: tajā bija atlicis tikai ${m(GRANT_LEFT)}`,
            ),
          ],
          env: [[x('Where the basis is recorded', 'Где записано основание', 'Kur ierakstīts pamats'), x('In the access history, with the decision and the revision it was given for', 'В истории доступа, вместе с решением и версией условий, для которой оно дано', 'Piekļuves vēsturē, kopā ar lēmumu un noteikumu versiju, kurai tas dots')]],
          more: { acts: { history: { text: x('Open the access history', 'Открыть историю доступа', 'Atvērt piekļuves vēsturi'), kind: 'quiet' } } },
        },
      ),
  };
  return states[state]?.();
};

const history: AppBuild = (state, locale, w) => {
  const { x, d, m, id, day, rev, nav, L, A } = kit(locale);
  const title = x('Operation history', 'История операции', 'Operācijas vēsture');
  type Entry1 = { time: string; who: string; what: string };
  const e = (time: string, who: string, what: string): Entry1 => ({ time, who, what: what.replaceAll(' EET', '\u00a0EET') });
  const us = 'PactLatch';
  const asked = e(d.at.offered, `${agent.name} (${L.laptop})`, x('Asked Linnet Air for a flight from Riga to Lisbon for you.', 'Запросил у Linnet Air рейс из Риги в Лиссабон для вас.', 'Lūdza Linnet Air lidojumu no Rīgas uz Lisabonu jūsu vārdā.'));
  const offered = e(d.at.offered, d.recipient.name, x(`Offered ${rev(1)}: ${d.agreed}. Source: its offer.`, `Предложила: ${rev(1)}, ${d.agreed}. Источник: её предложение.`, `Piedāvāja: ${rev(1)}, ${d.agreed}. Avots: tās piedāvājums.`));
  const agreed = e(day('14:04'), PEOPLE.owner, x(`Agreed to ${rev(1)} at ${d.agreed}, once.`, `Согласие, один раз: ${rev(1)}, ${d.agreed}.`, `Piekrita vienreiz: ${rev(1)}, ${d.agreed}.`));
  const raised = e(d.at.changed, d.recipient.name, x(`Raised the airport fee: ${rev(2)}, ${d.now}. Source: its offer.`, `Подняла аэропортовый сбор: ${rev(2)}, ${d.now}. Источник: её предложение.`, `Paaugstināja lidostas maksu: ${rev(2)}, ${d.now}. Avots: tās piedāvājums.`));
  const voided = e(d.at.changed, us, x(`Closed ${rev(1)}: revision 2 took its place. The earlier consent is void, and nothing was charged.`, `Закрыта ${rev(1)}: её место заняла версия 2. Прежнее согласие недействительно, ничего не списано.`, `Slēgta ${rev(1)}: tās vietā stājās 2. versija. Iepriekšējā piekrišana nav spēkā, un nekas nav iekasēts.`));
  const need = e(d.at.now, us, x(`Asked you for a new decision, to be made by ${d.at.decideBy}.`, `Запросил у вас новое решение со сроком до ${d.at.decideBy}.`, `Lūdza jums jaunu lēmumu līdz ${d.at.decideBy}.`));
  const approved = e(d.at.decided, PEOPLE.owner, x(`Approved ${rev(2)} at ${d.now}, once.`, `Одобрение, один раз: ${rev(2)}, ${d.now}.`, `Apstiprināja vienreiz: ${rev(2)}, ${d.now}.`));
  const sent = e(d.at.sent, us, x('Sent the command to Linnet Air, once.', 'Отправил команду в Linnet Air, один раз.', 'Nosūtīja komandu Linnet Air, vienreiz.'));
  const read = e(
    d.at.observed,
    us,
    x(
      `Read the booking and the charge of ${d.now}: both match. The ticket is not known yet. Source: ${d.stages.record.booking}.`,
      `Прочитал бронь и списание ${d.now}: оба совпадают. О билете пока неизвестно. Источник: ${d.stages.record.booking}.`,
      `Nolasīja rezervāciju un maksājumu ${d.now}: abi sakrīt. Par biļeti vēl nav zināms. Avots: ${d.stages.record.booking}.`,
    ),
  );
  const acked = e(d.at.acked, d.recipient.name, x('Acknowledged the receipt.', 'Получила квитанцию.', 'Saņēma kvīti.'));
  const issued = e(d.at.issued, d.recipient.name, x(`Issued the ticket. Source: ${d.stages.record.ticket}.`, `Выпустила билет. Источник: ${d.stages.record.ticket}.`, `Izdeva biļeti. Avots: ${d.stages.record.ticket}.`));
  const signed = e(d.at.issued, us, x(`Read the ticket. ${d.check.match.text}. Signed the receipt and sent it to Linnet Air.`, `Прочитал билет. ${d.check.match.text}. Подписал квитанцию и отправил её в Linnet Air.`, `Nolasīja biļeti. ${d.check.match.text}. Parakstīja kvīti un nosūtīja to Linnet Air.`));
  const full = [asked, offered, agreed, raised, voided, need, approved, sent, read, issued, signed, acked];
  const undecided = full.slice(0, 6);
  const underway = full.slice(0, 8);
  const differs = e(d.at.observed, us, x(`Read the booking back: ${m(CHARGED)} charged, ${d.now} approved. ${d.check.mismatch.text}.`, `Перечитал бронь: списано ${m(CHARGED)}, одобрено ${d.now}. ${d.check.mismatch.text}.`, `Nolasīja rezervāciju: iekasēts ${m(CHARGED)}, apstiprināts ${d.now}. ${d.check.mismatch.text}.`));
  const incident = e(d.at.observed, us, x('Opened an incident with Linnet Air about the difference.', 'Открыл инцидент с Linnet Air из-за расхождения.', 'Atvēra incidentu ar Linnet Air par atšķirību.'));
  const ended = e(day('14:13'), PEOPLE.owner, x('Revoked the standing grant. The command already sent is not recalled.', 'Отзыв поручения. Уже отправленная команда не возвращается.', 'Atsauca pilnvarojumu. Jau nosūtītā komanda netiek atsaukta.'));
  const accepted = e(day('14:14'), us, x('Read the status: Linnet Air has accepted the request. This is not a booking yet.', 'Прочитал статус: Linnet Air приняла запрос. Это ещё не бронь.', 'Nolasīja statusu: Linnet Air ir pieņēmusi pieprasījumu. Tā vēl nav rezervācija.'));
  const lost = [
    e(d.at.sent, us, x('Got no answer in time. Nothing is sent again.', 'Ответа вовремя нет. Повторно ничего не отправляется.', 'Atbilde laikus nepienāca. Atkārtoti nekas netiek sūtīts.')),
    e(day('14:42'), us, x('Opened an investigation with Linnet Air: its records did not answer.', 'Начал расследование вместе с Linnet Air: её записи не ответили.', 'Sāka izmeklēšanu kopā ar Linnet Air: tās ieraksti neatbildēja.')),
  ];
  const recorded = e(d.at.issued, us, x('Signed the receipt with the difference in it and sent it to Linnet Air.', 'Подписал квитанцию с указанным расхождением и отправил её в Linnet Air.', 'Parakstīja kvīti ar norādīto atšķirību un nosūtīja to Linnet Air.'));
  // The mismatch in full: what was read, the incident, the ticket and the receipt that names the difference.
  const mismatch = [differs, incident, issued, recorded, acked];
  const firstOf = e(d.at.decided, PEOPLE.owner, x(`Gave the first of two approvals of ${rev(2)}.`, `Первое из двух одобрений: ${rev(2)}.`, `Pirmais no diviem apstiprinājumiem: ${rev(2)}.`));
  const both = [...undecided, firstOf, e(day('14:16'), PEOPLE.curator, x(`Gave the second approval of ${rev(2)}, once.`, `Второе одобрение, один раз: ${rev(2)}.`, `Otrais apstiprinājums, vienreiz: ${rev(2)}.`))];
  const once = (time: string, what: string) => e(time, PEOPLE.owner, what);
  const command = (time: string, to: string) => e(time, us, x(`Sent the command to ${to}, once.`, `Отправил команду в ${to}, один раз.`, `Nosūtīja komandu ${to}, vienreiz.`));
  const disputed = e(day('14:20'), PEOPLE.owner, x('Opened a dispute about the charge.', 'Спор о списании: открыт.', 'Pieteica strīdu par maksājumu.'));
  const refunding = [
    e(day('14:50'), PEOPLE.owner, x(`Accepted the refund of ${m(OVER)}, once.`, `Согласие на возврат ${m(OVER)}, один раз.`, `Pieņēma ${m(OVER)} atmaksu, vienreiz.`)),
    e(day('14:52'), d.recipient.name, x(`Agreed to return ${m(OVER)}.`, `Согласилась вернуть ${m(OVER)}.`, `Piekrita atmaksāt ${m(OVER)}.`)),
  ];
  const toResult = x('Back to the result', 'Назад к результату', 'Atpakaļ pie rezultāta');
  const toDecision = x('Back to the decision', 'Назад к решению', 'Atpakaļ pie lēmuma');
  const toReceipt = x('Back to the receipt', 'Назад к квитанции', 'Atpakaļ pie kvīts');
  const toDispute = x('Back to the dispute', 'Назад к спору', 'Atpakaļ pie strīda');
  // A history opened from an operation that is not finished stops at the present, and its one way leads back to that page.
  const halts: Record<string, [lead: string, items: Entry1[], back: string, crumb?: string]> = {
    'before-decision': [
      x('Nothing was sent to Linnet Air. The offer waits for your decision.', 'В Linnet Air ничего не отправлено. Предложение ждёт вашего решения.', 'Uz Linnet Air nekas nav nosūtīts. Piedāvājums gaida jūsu lēmumu.'),
      [asked, offered, e(d.at.offered, us, x(`Asked for your decision: the standing grant has only ${m(GRANT_LEFT)} left.`, `Запросил ваше решение: в поручении осталось только ${m(GRANT_LEFT)}.`, `Lūdza jūsu lēmumu: pilnvarojumā atlicis tikai ${m(GRANT_LEFT)}.`))],
      toDecision,
    ],
    'second-awaited': [
      x('The first of two approvals is recorded. Nothing was sent to Linnet Air.', 'Первое из двух одобрений записано. В Linnet Air ничего не отправлено.', 'Pirmais no diviem apstiprinājumiem ir ierakstīts. Uz Linnet Air nekas nav nosūtīts.'),
      [...undecided, firstOf],
      toDecision,
    ],
    'second-given': [
      x('Both approvals are recorded. Nothing was sent to Linnet Air yet.', 'Оба одобрения записаны. В Linnet Air пока ничего не отправлено.', 'Abi apstiprinājumi ir ierakstīti. Uz Linnet Air vēl nekas nav nosūtīts.'),
      both,
      toResult,
    ],
    'two-person': [
      x('Two people approved, and only then the command was sent, once.', 'Одобрили два человека, и только после этого команда отправлена, один раз.', 'Apstiprināja divi cilvēki, un tikai pēc tam komanda nosūtīta, vienreiz.'),
      [
        ...both,
        command(day('14:16'), d.recipient.name),
        e(day('14:17'), us, x(`Read the booking, the charge of ${d.now} and the ticket. ${d.check.match.text}. Signed the receipt.`, `Прочитал бронь, списание ${d.now} и билет. ${d.check.match.text}. Подписал квитанцию.`, `Nolasīja rezervāciju, maksājumu ${d.now} un biļeti. ${d.check.match.text}. Parakstīja kvīti.`)),
        e(day('14:18'), d.recipient.name, x('Acknowledged the receipt.', 'Получила квитанцию.', 'Saņēma kvīti.')),
      ],
      toResult,
    ],
    'new-offer': [
      x('A new offer with a decision of its own. The earlier offer is another operation.', 'Новое предложение со своим решением. Прежнее предложение — другая операция.', 'Jauns piedāvājums ar savu lēmumu. Iepriekšējais piedāvājums ir cita operācija.'),
      [
        e(day('14:45'), d.recipient.name, x(`Sent a new offer: ${d.now}.`, `Прислала новое предложение: ${d.now}.`, `Atsūtīja jaunu piedāvājumu: ${d.now}.`)),
        once(day('14:48'), x(`Approved ${d.now}, once.`, `Одобрение, один раз: ${d.now}.`, `Apstiprināja vienreiz: ${d.now}.`)),
        command(day('14:48'), d.recipient.name),
        e(day('14:49'), us, x(`Read the booking, the charge of ${d.now} and the ticket. ${d.check.match.text}.`, `Прочитал бронь, списание ${d.now} и билет. ${d.check.match.text}.`, `Nolasīja rezervāciju, maksājumu ${d.now} un biļeti. ${d.check.match.text}.`)),
      ],
      toResult,
    ],
    'card-changed': [
      x('One change of the payment card, approved by you and read back.', 'Одна смена платёжной карты: одобрена вами и перечитана.', 'Viena maksājumu kartes maiņa: jūsu apstiprināta un nolasīta.'),
      [
        once(d.at.decided, x('Approved the card ending in 9026 in place of 4417, once.', 'Одобрение, один раз: карта на 9026 вместо 4417.', 'Apstiprināja vienreiz: karte ar 9026, nevis 4417.')),
        command(d.at.decided, d.recipient.name),
        e(d.at.observed, us, x(`Read the card on file: it ends in 9026. ${d.check.match.text}.`, `Прочитал сохранённую карту: оканчивается на 9026. ${d.check.match.text}.`, `Nolasīja saglabāto karti: beidzas ar 9026. ${d.check.match.text}.`)),
      ],
      toResult,
      x('Payment card', 'Платёжная карта', 'Maksājumu karte'),
    ],
    'post-published': [
      x('One public post, approved by you and read back.', 'Одна общедоступная запись: одобрена вами и перечитана.', 'Viens publisks ieraksts: jūsu apstiprināts un nolasīts.'),
      [
        once(d.at.decided, x('Approved the post for everyone to read, once.', 'Одобрение, один раз: запись, доступная любому.', 'Apstiprināja vienreiz: ieraksts, ko var lasīt ikviens.')),
        command(d.at.decided, SITES.forum.name),
        e(d.at.observed, us, x(`Read the stored post. ${d.check.match.text}.`, `Прочитал сохранённую запись. ${d.check.match.text}.`, `Nolasīja saglabāto ierakstu. ${d.check.match.text}.`)),
      ],
      toResult,
      x('Public post', 'Общедоступная запись', 'Publisks ieraksts'),
    ],
    'shop-new': [
      x('The shipping cost rose, so you decided on revision 2. One order was placed.', 'Доставка подорожала, поэтому вы решали по версии 2. Оформлен один заказ.', 'Piegāde kļuva dārgāka, tāpēc jūs lēmāt par 2. versiju. Noformēts viens pasūtījums.'),
      [
        once(d.at.decided, x(`Approved ${rev(2)} at ${d.shopOrder.totalNow}, once.`, `Одобрение, один раз: ${rev(2)}, ${d.shopOrder.totalNow}.`, `Apstiprināja vienreiz: ${rev(2)}, ${d.shopOrder.totalNow}.`)),
        command(d.at.decided, d.shopOrder.name),
        e(d.at.observed, us, x(`Read the stored order: ${d.shopOrder.totalNow}. ${d.check.match.text}.`, `Прочитал сохранённый заказ: ${d.shopOrder.totalNow}. ${d.check.match.text}.`, `Nolasīja saglabāto pasūtījumu: ${d.shopOrder.totalNow}. ${d.check.match.text}.`)),
      ],
      toResult,
      d.shopOrder.number,
    ],
    'approval-withdrawn': [
      x('The first approval was withdrawn. Nothing was sent to Linnet Air.', 'Первое одобрение отозвано. В Linnet Air ничего не отправлено.', 'Pirmais apstiprinājums ir atsaukts. Uz Linnet Air nekas nav nosūtīts.'),
      [
        ...undecided,
        firstOf,
        e(d.at.issued, PEOPLE.owner, x('Withdrew the approval before the second was given.', 'Отзыв одобрения до того, как дано второе.', 'Atsauca apstiprinājumu, pirms dots otrais.')),
      ],
      toDecision,
    ],
    'terms-changed': [
      x('The terms changed before anything was sent. A new decision is needed.', 'Условия изменились до отправки. Нужно новое решение.', 'Noteikumi mainījās pirms nosūtīšanas. Vajadzīgs jauns lēmums.'),
      [...undecided.slice(0, 5), e(day('14:07'), d.recipient.name, x('Acknowledged the receipt: nothing was done.', 'Получила квитанцию: ничего не сделано.', 'Saņēma kvīti: nekas nav izdarīts.')), need],
      toReceipt,
    ],
    canceled: [
      x('You canceled before the command was sent.', 'Вы отменили операцию до отправки команды.', 'Jūs atcēlāt operāciju pirms komandas nosūtīšanas.'),
      [...undecided, e(d.at.decided, PEOPLE.owner, x('Canceled the operation. Nothing was sent to Linnet Air.', 'Отмена операции. В Linnet Air ничего не отправлено.', 'Atcēla operāciju. Uz Linnet Air nekas nav nosūtīts.'))],
      toResult,
    ],
    'outcome-open': [
      x('Linnet Air accepted the request. Its own record is not read yet, so there is no result.', 'Linnet Air приняла запрос. Её запись ещё не прочитана, поэтому результата нет.', 'Linnet Air pieņēma pieprasījumu. Tās ieraksts vēl nav nolasīts, tāpēc rezultāta nav.'),
      [...underway, e(d.at.sent, d.recipient.name, x('Accepted the request. This is not a booking yet.', 'Приняла запрос. Это ещё не бронь.', 'Pieņēma pieprasījumu. Tā vēl nav rezervācija.'))],
      toResult,
    ],
    'no-answer': [
      x('No answer came from Linnet Air. Whether a booking exists is not known.', 'Linnet Air не ответила. Существует ли бронь, неизвестно.', 'Linnet Air neatbildēja. Vai rezervācija pastāv, nav zināms.'),
      [...underway, e(d.at.sent, us, x('Got no answer in time. Began to read the records of Linnet Air; nothing is sent again.', 'Ответа вовремя нет. Начал читать записи Linnet Air; повторно ничего не отправляется.', 'Atbilde laikus nepienāca. Sāka lasīt Linnet Air ierakstus; atkārtoti nekas netiek sūtīts.'))],
      toResult,
    ],
    'ticket-open': [
      x('The seat and the charge are confirmed. The ticket is not.', 'Место и списание подтверждены. Билет — нет.', 'Vieta un maksājums ir apstiprināti. Biļete nav.'),
      [
        ...underway,
        e(d.at.observed, us, x(`Read the reservation and the charge of ${d.now}.`, `Прочитал запись о месте и списание ${d.now}.`, `Nolasīja vietas ierakstu un maksājumu ${d.now}.`)),
        e(d.at.issued, us, x('Asked for the ticket. No answer came.', 'Запросил билет. Ответа нет.', 'Pieprasīja biļeti. Atbildes nav.')),
      ],
      toResult,
    ],
    'revoked-after-send': [
      x('You revoked the grant after the command was sent. Its outcome is not known yet.', 'Вы отозвали поручение после отправки команды. Её исход пока неизвестен.', 'Jūs atsaucāt pilnvarojumu pēc komandas nosūtīšanas. Tās iznākums vēl nav zināms.'),
      [...underway, ended],
      toResult,
    ],
    'revoked-accepted': [
      x('Linnet Air has accepted the request sent before you revoked. Its own record is not read yet, so there is no result.', 'Linnet Air приняла запрос, отправленный до вашего отзыва. Её запись ещё не прочитана, поэтому результата нет.', 'Linnet Air ir pieņēmusi pieprasījumu, kas nosūtīts pirms jūsu atsaukuma. Tās ieraksts vēl nav nolasīts, tāpēc rezultāta nav.'),
      [...underway, ended, accepted],
      toResult,
    ],
    'revoked-booked': [
      x('The flight is booked. Your revocation came after the command was sent and did not cancel it.', 'Рейс забронирован. Ваш отзыв был после отправки команды и бронь не отменил.', 'Lidojums ir rezervēts. Jūsu atsaukums bija pēc komandas nosūtīšanas un rezervāciju neatcēla.'),
      [...underway, ended, accepted, e(day('14:20'), us, x(`Read the booking, the charge of ${d.now} and the ticket at Linnet Air. ${d.check.match.text}.`, `Прочитал в Linnet Air бронь, списание ${d.now} и билет. ${d.check.match.text}.`, `Nolasīja Linnet Air rezervāciju, maksājumu ${d.now} un biļeti. ${d.check.match.text}.`))],
      toResult,
    ],
    'revoked-not-booked': [
      x('No booking and no charge exist for the request sent before you revoked.', 'По запросу, отправленному до вашего отзыва, нет ни брони, ни списания.', 'Par pieprasījumu, kas nosūtīts pirms jūsu atsaukuma, nav ne rezervācijas, ne maksājuma.'),
      [...underway, ended, accepted, e(day('14:20'), us, x(`Read the records of Linnet Air: no booking and no charge. Released ${d.now}.`, `Прочитал записи Linnet Air: ни брони, ни списания. Освободил ${d.now}.`, `Nolasīja Linnet Air ierakstus: nav ne rezervācijas, ne maksājuma. Atbrīvoja ${d.now}.`))],
      toResult,
    ],
    'under-investigation': [
      x('The time for reading the records ended without a proven fact.', 'Срок чтения записей истёк без доказанного факта.', 'Ierakstu lasīšanas termiņš beidzās bez pierādīta fakta.'),
      [...underway, ...lost],
      toResult,
    ],
    'found-late': [
      x('The records of Linnet Air answered after the investigation began. The command was sent once.', 'Записи Linnet Air ответили уже после начала расследования. Команда отправлена один раз.', 'Linnet Air ieraksti atbildēja jau pēc izmeklēšanas sākuma. Komanda nosūtīta vienreiz.'),
      [
        ...underway,
        ...lost,
        e(day('14:52'), us, x(`Read the booking, the charge of ${d.now} and the ticket at Linnet Air. ${d.check.match.text}. Closed the investigation.`, `Прочитал в Linnet Air бронь, списание ${d.now} и билет. ${d.check.match.text}. Закрыл расследование.`, `Nolasīja Linnet Air rezervāciju, maksājumu ${d.now} un biļeti. ${d.check.match.text}. Slēdza izmeklēšanu.`)),
      ],
      toResult,
    ],
    'disputed-unknown': [
      x('Whether a booking or a charge exists is not known. Your dispute asks Linnet Air to establish it.', 'Есть ли бронь или списание, неизвестно. Ваш спор требует, чтобы Linnet Air это установила.', 'Vai pastāv rezervācija vai maksājums, nav zināms. Jūsu strīds prasa, lai Linnet Air to noskaidro.'),
      [...underway, ...lost, e(day('14:45'), PEOPLE.owner, x('Opened a dispute about the missing answer.', 'Спор об отсутствии ответа: открыт.', 'Pieteica strīdu par trūkstošo atbildi.'))],
      toDispute,
    ],
    'proven-no-effect': [
      x('The records of Linnet Air hold no booking and no charge for this request.', 'В записях Linnet Air по этому запросу нет ни брони, ни списания.', 'Linnet Air ierakstos šim pieprasījumam nav ne rezervācijas, ne maksājuma.'),
      [
        ...underway,
        e(day('14:20'), us, x('Read the reservations and the payments: nothing for this request.', 'Прочитал брони и платежи: по этому запросу ничего.', 'Nolasīja rezervācijas un maksājumus: šim pieprasījumam nekā nav.')),
        e(day('14:21'), d.recipient.name, x('Acknowledged the receipt: nothing was done.', 'Получила квитанцию: ничего не сделано.', 'Saņēma kvīti: nekas nav izdarīts.')),
      ],
      toResult,
    ],
    'receipt-open': [
      x('The booking is done. Linnet Air has not confirmed that it holds the receipt.', 'Бронь выполнена. Linnet Air не подтвердила, что получила квитанцию.', 'Rezervācija ir izpildīta. Linnet Air nav apstiprinājusi, ka saņēma kvīti.'),
      [...underway, read, issued, signed],
      toResult,
    ],
    'receipt-retrying': [
      x('The booking is done. The receipt is sent again until Linnet Air acknowledges it.', 'Бронь выполнена. Квитанция отправляется снова, пока Linnet Air не сообщит о получении.', 'Rezervācija ir izpildīta. Kvīts tiek sūtīta vēlreiz, līdz Linnet Air apstiprina saņemšanu.'),
      [...underway, read, issued, signed, e(d.at.acked, us, x('Sent the same receipt again: no acknowledgment came. The next attempt is at 14:17 EET.', 'Отправил ту же квитанцию снова: ответа о получении не было. Следующая попытка в 14:17 EET.', 'Nosūtīja to pašu kvīti vēlreiz: atbildes par saņemšanu nebija. Nākamais mēģinājums plkst. 14:17 EET.'))],
      toReceipt,
    ],
    'receipt-no-reply': [
      x('The booking is done. The receipt was sent once, and this webhook cannot acknowledge it.', 'Бронь выполнена. Квитанция отправлена один раз, и этот webhook не может сообщить о получении.', 'Rezervācija ir izpildīta. Kvīts nosūtīta vienreiz, un šis webhook nevar apstiprināt saņemšanu.'),
      [...underway, read, issued, signed, e(d.at.issued, d.recipient.name, x('Replied HTTP 200, without the event ID and the digest. No attempt follows.', 'Ответила HTTP 200 без идентификатора события и дайджеста. Новых попыток не будет.', 'Atbildēja HTTP 200 bez notikuma ID un jaucējvērtības. Jaunu mēģinājumu nebūs.'))],
      toReceipt,
    ],
    'receipt-undelivered': [
      x('The booking is done. No attempt to deliver the receipt was acknowledged.', 'Бронь выполнена. Ни на одну попытку доставить квитанцию не пришёл ответ о получении.', 'Rezervācija ir izpildīta. Ne uz vienu kvīts piegādes mēģinājumu nav atbildes par saņemšanu.'),
      [
        ...underway,
        read,
        issued,
        signed,
        e(x('30 Dec 2026, 14:14 EET', '30 декабря 2026, 14:14 EET', '2026. gada 30. decembrī, 14:14 EET'), us, x('Made the last attempt after 24 hours and stopped. Told the operators of PactLatch and Linnet Air.', 'Сделал последнюю попытку через 24 часа и остановился. Сообщил операторам PactLatch и Linnet Air.', 'Veica pēdējo mēģinājumu pēc 24 stundām un apstājās. Paziņoja PactLatch un Linnet Air operatoriem.')),
      ],
      toReceipt,
    ],
    'signature-open': [
      x('The booking is done. The receipt waits for its signature and was not sent.', 'Бронь выполнена. Квитанция ждёт подписи и не отправлена.', 'Rezervācija ir izpildīta. Kvīts gaida parakstu un nav nosūtīta.'),
      [...underway, read, issued, e(d.at.issued, us, x('Asked for the signature. The signing service did not answer, and the order is not repeated.', 'Запросил подпись. Сервис подписи не ответил, заказ не повторяется.', 'Pieprasīja parakstu. Parakstīšanas pakalpojums neatbildēja, un pasūtījums netiek atkārtots.'))],
      toReceipt,
    ],
    disputed: [
      x('The booking stands. The charge is in dispute.', 'Бронь остаётся в силе. Списание оспаривается.', 'Rezervācija ir spēkā. Maksājums tiek apstrīdēts.'),
      [...underway, ...mismatch, disputed],
      toDispute,
    ],
    'refund-open': [
      x('You accepted the refund. It is not confirmed yet.', 'Вы приняли возврат. Он ещё не подтверждён.', 'Jūs pieņēmāt atmaksu. Tā vēl nav apstiprināta.'),
      [...underway, ...mismatch, disputed, ...refunding],
      x('Back to the trip', 'Назад к поездке', 'Atpakaļ pie ceļojuma'),
    ],
    'refund-missing': [
      x('The refund did not show up in the payment record.', 'Возврат не появился в платёжной записи.', 'Atmaksa maksājumu ierakstā neparādījās.'),
      [...underway, ...mismatch, disputed, ...refunding, e(day('15:20'), us, x('Read the payment record: no refund yet. Opened an incident.', 'Прочитал платёжную запись: возврата пока нет. Открыл инцидент.', 'Nolasīja maksājumu ierakstu: atmaksas vēl nav. Atvēra incidentu.'))],
      x('Back to the trip', 'Назад к поездке', 'Atpakaļ pie ceļojuma'),
    ],
    settled: [
      x('The settled charge equals what you approved. The dispute is closed.', 'Итоговое списание равно одобренному вами. Спор закрыт.', 'Galīgais maksājums ir vienāds ar jūsu apstiprināto. Strīds ir slēgts.'),
      [
        ...underway,
        ...mismatch,
        disputed,
        e(x('31 Dec 2026, 10:05 EET', '31 декабря 2026, 10:05 EET', '2026. gada 31. decembrī, 10:05 EET'), us, x(`Read the settled charge: ${d.now}. Closed the dispute without change.`, `Прочитал итоговое списание: ${d.now}. Закрыл спор без изменений.`, `Nolasīja galīgo maksājumu: ${d.now}. Slēdza strīdu bez izmaiņām.`)),
      ],
      toDispute,
    ],
    imported: [
      x('One entry came with the import. What happened before it is not recorded.', 'С импортом пришла одна запись. Что было до неё, не записано.', 'Ar importu pienāca viens ieraksts. Kas bija pirms tā, nav ierakstīts.'),
      [e(when(locale).registered, us, x('Imported this result from the earlier system aa13, without a signature.', 'Импортировал этот результат из прежней системы aa13, без подписи.', 'Importēja šo rezultātu no agrākās sistēmas aa13, bez paraksta.'))],
      toReceipt,
      x('Imported result', 'Импортированный результат', 'Importēts rezultāts'),
    ],
    recovered: [
      x('The answer was lost and the booking was found in the records. The command was sent once.', 'Ответ потерялся, бронь нашлась в записях. Команда отправлена один раз.', 'Atbilde pazuda, rezervācija atrasta ierakstos. Komanda nosūtīta vienreiz.'),
      [
        ...underway,
        e(d.at.sent, us, x('Got no answer in time. Nothing is sent again.', 'Ответа вовремя нет. Повторно ничего не отправляется.', 'Atbilde laikus nepienāca. Atkārtoti nekas netiek sūtīts.')),
        e(day('14:20'), us, x(`Read the booking, the charge of ${d.now} and the ticket at Linnet Air. ${d.check.match.text}.`, `Прочитал в Linnet Air бронь, списание ${d.now} и билет. ${d.check.match.text}.`, `Nolasīja Linnet Air rezervāciju, maksājumu ${d.now} un biļeti. ${d.check.match.text}.`)),
        e(day('14:21'), us, x('Issued the receipt.', 'Выпустил квитанцию.', 'Izdeva kvīti.')),
        e(day('14:25'), d.recipient.name, x('Acknowledged the receipt, sent a second time.', 'Получила квитанцию, отправленную второй раз.', 'Saņēma kvīti, kas nosūtīta otrreiz.')),
      ],
      toResult,
    ],
  };
  const page = (lead: string, items: Entry1[], more: Partial<AppSpec> = {}, head: Block[] = []): AppSpec => ({ title, crumb: d.what, lead, blocks: [...head, { kind: 'history', items }], ...more });
  const updates = x('Updates', 'Обновления', 'Atjauninājumi');
  const states: Record<string, () => AppSpec> = {
    timeline: () =>
      page(
        x(
          'Terms, decisions, result and delivery in the order they happened. Each entry names who observed it and from which source.',
          'Условия, решения, результат и доставка в том порядке, в каком они происходили. В каждой записи указано, кто это наблюдал и по какому источнику.',
          'Noteikumi, lēmumi, rezultāts un piegāde tādā secībā, kādā tie notika. Katrā ierakstā norādīts, kas to novēroja un no kura avota.',
        ),
        full,
        { acts: { receipt: { text: A.receipt, kind: 'quiet' }, evidence: nav(x('Open the evidence', 'Открыть доказательства', 'Atvērt pierādījumus')) } },
      ),
    live: () =>
      page(
        x(
          'Live updates are connected. A new event is announced as text and added at the end; the focus stays where it is.',
          'Обновления в реальном времени подключены. Новое событие объявляется текстом и добавляется в конец; фокус остаётся на месте.',
          'Tiešie atjauninājumi ir pieslēgti. Jauns notikums tiek paziņots kā teksts un pievienots beigās; fokuss paliek savā vietā.',
        ),
        full.slice(0, 9),
        {
          marks: [[updates, { text: x('Connected', 'Подключены', 'Pieslēgti'), tone: 'held' }]],
          top: [
            {
              kind: 'notice',
              title: x('New event', 'Новое событие', 'Jauns notikums'),
              text: x('14:13 EET: booking and charge match; the ticket is not known yet.', '14:13 EET: бронь и списание совпадают; о билете пока неизвестно.', '14:13 EET: rezervācija un maksājums sakrīt; par biļeti vēl nav zināms.'),
            },
          ],
          acts: { result: { text: A.result, kind: 'quiet' } },
        },
      ),
    offline: () =>
      page(
        x(
          'The event stream is lost and is being reconnected. The entries below are the ones known up to 14:12 EET.',
          'Поток событий потерян и переподключается. Ниже записи, известные на 14:12 EET.',
          'Notikumu plūsma ir zudusi un tiek atjaunota. Zemāk ir ieraksti, kas zināmi līdz plkst. 14:12 EET.',
        ),
        underway,
        {
          marks: [
            [updates, { text: x('Reconnecting', 'Переподключение', 'Savienojums tiek atjaunots'), tone: 'open' }],
            [x('Last known event', 'Последнее известное событие', 'Pēdējais zināmais notikums'), d.at.sent],
          ],
          top: [
            {
              kind: 'notice',
              alert: true,
              title: x('Later events are not shown yet', 'Более поздние события пока не показаны', 'Vēlāki notikumi vēl nav parādīti'),
              text: x(
                'This page may be behind the log. Nothing here says that the operation stopped at 14:12 EET.',
                'Эта страница может отставать от журнала. Здесь ничто не говорит, что операция остановилась в 14:12 EET.',
                'Šī lapa var atpalikt no žurnāla. Nekas šeit nenozīmē, ka operācija apstājās plkst. 14:12 EET.',
              ),
            },
          ],
          acts: { retry: x('Reconnect now', 'Подключиться снова', 'Savienot vēlreiz') },
        },
      ),
    replayed: () =>
      page(
        x(
          'The connection was away from 14:12 to 14:16 EET. The four events missed in that gap are restored from the log, in their order.',
          'Соединения не было с 14:12 до 14:16 EET. Четыре события, пропущенные за это время, восстановлены из журнала по порядку.',
          'Savienojuma nebija no plkst. 14:12 līdz 14:16 EET. Četri šajā laikā izlaistie notikumi ir atjaunoti no žurnāla to secībā.',
        ),
        full,
        { acts: { receipt: { text: A.receipt, kind: 'quiet' } } },
        [
          {
            kind: 'facts',
            rows: [
              [x('Restored from the log', 'Восстановлено из журнала', 'Atjaunots no žurnāla'), x('4 events: readback, ticket issue, the receipt, its acknowledgment', '4 события: независимое чтение, выпуск билета, квитанция, её получение', '4 notikumi: nolasīšana, biļetes izdošana, kvīts, tās saņemšana')],
              [x('Order', 'Порядок', 'Secība'), x('By sequence number, not by arrival', 'По порядковому номеру, а не по времени прихода', 'Pēc kārtas numura, nevis pēc pienākšanas laika')],
              [x('Sent twice', 'Отправлено дважды', 'Nosūtīts divreiz'), L.nothing],
            ],
          },
        ],
      ),
    'agent-attempt-ignored': () =>
      page(
        x(
          'Atlas tried to approve in your place. That was ignored: the decision is still yours, and nothing was sent.',
          'Atlas попытался одобрить за вас. Это проигнорировано: решение по-прежнему за вами, ничего не отправлено.',
          'Atlas mēģināja apstiprināt jūsu vietā. Tas tika ignorēts: lēmums joprojām ir jūsu, un nekas nav nosūtīts.',
        ),
        [
          asked,
          offered,
          e(
            day('14:03'),
            agent.name,
            x(
              'Sent the request again, marked as already approved. Ignored: an agent cannot approve for a person.',
              'Отправил запрос повторно с пометкой, что он уже одобрен. Проигнорировано: агент не может одобрить за человека.',
              'Nosūtīja pieprasījumu vēlreiz ar atzīmi, ka tas jau ir apstiprināts. Ignorēts: aģents nevar apstiprināt cilvēka vietā.',
            ),
          ),
          e(day('14:03'), us, x('Still waiting for your decision. Nothing was sent to Linnet Air.', 'По-прежнему ждёт вашего решения. В Linnet Air ничего не отправлено.', 'Joprojām gaida jūsu lēmumu. Uz Linnet Air nekas nav nosūtīts.')),
        ],
        { marks: [[d.axes.action, mark(d.action.awaiting_approval)]], acts: { decide: x('Open the decision', 'Открыть решение', 'Atvērt lēmumu') } },
      ),
    revisions: () =>
      page(
        x(
          'The offer has two revisions. Revision 2 took the place of revision 1 and waits for your decision.',
          'У предложения две версии условий. Версия 1 заменена; версия 2 действует сейчас и ждёт вашего решения.',
          'Piedāvājumam ir divas noteikumu versijas. 1. versija ir aizstāta; 2. versija ir pašreizējā un gaida jūsu lēmumu.',
        ),
        [asked, offered, agreed, raised, voided, need],
        { acts: { 'open-current': x('Open revision 2', 'Открыть версию 2', 'Atvērt 2. versiju') } },
        [
          {
            kind: 'table',
            caption: x('2 revisions of the offer', '2 версии условий предложения', 'Piedāvājuma 2 noteikumu versijas'),
            head: [d.c.labels.revision, d.c.terms.total, x('Shown', 'Показана', 'Parādīta'), L.state],
            num: [1],
            rows: [
              { cells: ['1', d.agreed, d.at.offered, { text: x('Replaced', 'Заменена', 'Aizstāta'), tone: 'over' }] },
              { cells: ['2', d.now, d.at.changed, { text: x('Current', 'Действует', 'Pašreizējā'), tone: 'held' }] },
            ],
          },
        ],
      ),
    // The one order of the story that ran under the standing grant: the page shows what allowed it, so it is not the flight you approved yourself.
    basis: () =>
      page(
        x(
          `What allowed this booking: your standing grant for flights up to ${m(airline.limit)}. It covered the price, so you were not asked.`,
          `Что разрешило эту бронь: ваше поручение на рейсы до ${m(airline.limit)}. Его хватало на эту цену, поэтому вас не спрашивали.`,
          `Kas atļāva šo rezervāciju: jūsu pilnvarojums lidojumiem līdz ${m(airline.limit)}. Tas sedza cenu, tāpēc jums nejautāja.`,
        ),
        [
          e(day('09:00'), PEOPLE.owner, x(`Gave the standing grant for flights up to ${m(airline.limit)}.`, `Поручение на рейсы до ${m(airline.limit)}: выдано.`, `Deva pilnvarojumu lidojumiem līdz ${m(airline.limit)}.`)),
          e(day('10:15'), agent.name, x(`Asked for a flight at ${m(GRANT_SPENT)}.`, `Запросил рейс за ${m(GRANT_SPENT)}.`, `Lūdza lidojumu par ${m(GRANT_SPENT)}.`)),
          e(day('10:15'), us, x('Found the price within the grant and sent the command, once.', 'Цена в пределах поручения: отправил команду, один раз.', 'Cena ir pilnvarojuma robežās: nosūtīja komandu, vienreiz.')),
          e(day('10:15'), us, x(`Read the booking, the charge and the ticket. ${d.check.match.text}. Signed the receipt.`, `Прочитал бронь, списание и билет. ${d.check.match.text}. Подписал квитанцию.`, `Nolasīja rezervāciju, maksājumu un biļeti. ${d.check.match.text}. Parakstīja kvīti.`)),
        ],
        { crumb: x('Flight under the grant', 'Рейс по поручению', 'Lidojums pēc pilnvarojuma'), acts: { grant: { text: x('Open the grant', 'Открыть поручение', 'Atvērt pilnvarojumu'), kind: 'quiet' } } },
        [
          {
            kind: 'facts',
            rows: [
              [L.operation, [id(UNDER_GRANT.operation), m(GRANT_SPENT)]],
              [L.receipt, id(UNDER_GRANT.receipt)],
              [L.basis, [x('Standing grant', 'Поручение', 'Pilnvarojums'), id(UNDER_GRANT.grant), x(`${m(GRANT_LEFT)} left after this booking`, `после этой брони осталось ${m(GRANT_LEFT)}`, `pēc šīs rezervācijas atlika ${m(GRANT_LEFT)}`)]],
              [x('Decision', 'Решение', 'Lēmums'), [PEOPLE.owner, x('gave the grant', 'выдача поручения', 'pilnvarojuma piešķiršana'), day('09:00')]],
              [x('Policy version', 'Версия политики', 'Politikas versija'), x(`3, in force since ${when(locale).registered}`, `3, действует с ${when(locale).registered}`, `3, spēkā kopš ${when(locale).registered}`)],
              [L.installation, [agent.name, L.laptop]],
              [L.local, id(d.recipient.local)],
            ],
          },
        ],
      ),
    reopen: () =>
      page(
        x(
          'The history is kept on the server. It is the same after you sign in again and on another device.',
          'История хранится на сервере. Она та же после повторного входа и на другом устройстве.',
          'Vēsture tiek glabāta serverī. Tā ir tāda pati pēc atkārtotas pierakstīšanās un citā ierīcē.',
        ),
        full,
        {
          top: [
            {
              kind: 'notice',
              title: x('Opened again', 'Открыто снова', 'Atvērts atkārtoti'),
              text: x(
                `You signed in again on ${when(locale).until}. All 12 entries are here, and nothing was sent twice.`,
                `Вы снова вошли ${when(locale).until}. Все 12 записей на месте, ничего не отправлено дважды.`,
                `Jūs atkal pierakstījāties ${when(locale).until}. Visi 12 ieraksti ir šeit, un nekas nav nosūtīts divreiz.`,
              ),
            },
          ],
          acts: { receipt: { text: A.receipt, kind: 'quiet' } },
        },
      ),
  };
  if (halts[state]) {
    const [lead, items, back, crumb = d.what] = halts[state];
    return page(lead, items, { crumb, acts: { back: { text: back, kind: 'quiet' } } });
  }
  return states[state]?.();
};

const evidence: AppBuild = (state, locale, w) => {
  const { x, d, m, id, day, rev, env, L } = kit(locale);
  const pay = d.stages.record.payment;
  const title = x('Evidence', 'Доказательства', 'Pierādījumi');
  const page = (lead: string, blocks: Block[], more: Partial<AppSpec> = {}): AppSpec => ({ title, crumb: d.what, lead, blocks: placed(blocks, env), ...more });
  const reread = x('Read the source again', 'Прочитать источник снова', 'Nolasīt avotu vēlreiz');
  const toFacts = { text: x('Back to the facts', 'Назад к фактам', 'Atpakaļ pie faktiem'), kind: 'quiet' as const };
  const toDecision = { text: x('Back to the decision', 'Назад к решению', 'Atpakaļ pie lēmuma'), kind: 'quiet' as const };
  const soFar = (of: string, by = x('nothing was sent', 'ничего не отправлено', 'nekas nav nosūtīts')): Rows[number] => [of, [x('None', 'Нет', 'Nav'), by]];
  const hidden: Cell = { text: x('Masked', 'Скрыто', 'Maskēts'), withheld: true };
  // What a record holds, where it was read, when, and under which external ID.
  const rows = (ref: Cell, sum: Cell, request: Cell = id(IDS.request)): Rows => [
    [d.stages.booking, [ref, d.stages.record.booking, d.at.observed]],
    [d.stages.payment, [typeof sum === 'string' ? { text: sum, part: true } : sum, request, pay, d.at.observed]],
    [d.stages.ticket, [mark(d.stages.issued), d.stages.record.ticket, d.at.issued]],
    [x('Offer', 'Предложение', 'Piedāvājums'), [id(IDS.offer), rev(2), d.recipient.name, d.at.changed]],
    [x('Delivery of the receipt', 'Доставка квитанции', 'Kvīts piegāde'), [id(IDS.receipt), d.recipient.name, d.at.acked]],
  ];
  const raw = JSON.stringify(
    {
      environment: 'test',
      operation: IDS.operation,
      receipt: IDS.receipt,
      issuer: ISSUER,
      audience: d.recipient.domain,
      subject: d.recipient.local,
      action: d.action.committed.code,
      fact_check: d.check.match.code,
      delivery: d.delivery.acknowledged.code,
      observed: {
        source: `${d.recipient.domain}/reservations`,
        at: d.at.utc,
        booking: IDS.booking,
        ticket: d.stages.issued.code,
        request: IDS.request,
        total: { amount: amount(NOW.total, 'en'), currency: CURRENCY },
        passenger_name: '[masked]',
        payment_card: '[masked]',
      },
      kid: IDS.key,
    },
    null,
    2,
  );
  const states: Record<string, () => AppSpec> = {
    facts: () =>
      page(
        x(
          'Each fact with its source, the time it was observed and the identifier it has there.',
          'Каждый факт с его источником, временем наблюдения и идентификатором в этом источнике.',
          'Katrs fakts ar tā avotu, novērošanas laiku un identifikatoru šajā avotā.',
        ),
        [
          { kind: 'facts', rows: rows(id(IDS.booking), d.now) },
          {
            kind: 'text',
            text: x(
              'A signature shows who wrote a record and that it was not changed. Whether a fact is true depends on its source.',
              'Подпись показывает, кто написал запись и что её не меняли. Истинность факта зависит от его источника.',
              'Paraksts rāda, kas uzrakstīja ierakstu un ka tas nav mainīts. Tas, vai fakts ir patiess, ir atkarīgs no tā avota.',
            ),
          },
        ],
        {
          acts: { json: { text: x('Show the raw JSON', 'Показать исходный JSON', 'Rādīt neapstrādāto JSON'), kind: 'quiet' }, back: { text: x('Back to the result', 'Назад к результату', 'Atpakaļ pie rezultāta'), kind: 'plain' } },
        },
      ),
    'offer-facts': () =>
      page(
        x(
          'What is known before your decision: the offer and who made it. Nothing was sent, so there is no booking and no charge.',
          'Что известно до вашего решения: предложение и кто его сделал. Ничего не отправлено, поэтому нет ни брони, ни списания.',
          'Kas zināms pirms jūsu lēmuma: piedāvājums un kas to izteica. Nekas nav nosūtīts, tāpēc nav ne rezervācijas, ne maksājuma.',
        ),
        [
          {
            kind: 'facts',
            rows: [
              [x('Offer', 'Предложение', 'Piedāvājums'), [id(IDS.offer), rev(1), d.agreed, d.at.offered]],
              [d.c.labels.recipient, [d.recipient.name, id(d.recipient.domain), { text: x('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'), tone: 'held' }]],
              [x('Standing grant', 'Поручение', 'Pilnvarojums'), x(`${m(GRANT_LEFT)} left, less than this flight costs`, `Осталось ${m(GRANT_LEFT)}, меньше цены рейса`, `Atlicis ${m(GRANT_LEFT)}, mazāk par lidojuma cenu`)],
              soFar(d.stages.booking),
              soFar(d.stages.payment),
            ],
          },
        ],
        {
          acts: { back: toDecision },
          extra: [{ text: x('Why this flight', 'Почему этот рейс', 'Kāpēc šis lidojums'), href: w.state('selection-reason') }],
        },
      ),
    'recipient-check': () =>
      page(
        x(
          'What was checked about this domain. Nothing was sent to it.',
          'Что проверено по этому домену. На него ничего не отправлено.',
          'Kas pārbaudīts par šo domēnu. Uz to nekas nav nosūtīts.',
        ),
        [
          {
            kind: 'facts',
            rows: [
              [x('The offer came from', 'Предложение пришло с', 'Piedāvājums nāca no'), [id('linnetair-booking.example'), d.at.changed]],
              [x('Confirmed domain of Linnet Air', 'Подтверждённый домен Linnet Air', 'Linnet Air apstiprinātais domēns'), id(d.recipient.domain)],
              [x('Do they match', 'Совпадают ли они', 'Vai tie sakrīt'), { text: x('No: these are two domains', 'Нет: это два разных домена', 'Nē: tie ir divi domēni'), tone: 'alert' }],
              [x('Proof of ownership', 'Подтверждение владения', 'Īpašumtiesību pierādījums'), [x('None published by this domain', 'Этот домен его не публикует', 'Šis domēns to nepublicē'), d.at.now]],
              [x('What this does not say', 'Чего это не значит', 'Ko tas nenozīmē'), x('That the offer is a fraud: only that nobody confirmed who sent it', 'Что это обман: только то, что никто не подтвердил отправителя', 'Ka tā ir krāpšana: tikai to, ka neviens nav apstiprinājis sūtītāju')],
            ],
          },
        ],
        { acts: { back: toDecision } },
      ),
    'rate-facts': () =>
      page(
        x(
          'Where the amount in USD comes from. The charge is in EUR, so this rate changes nothing you authorize.',
          'Откуда взята сумма в USD. Списание идёт в EUR, поэтому курс не меняет того, что вы разрешаете.',
          'No kurienes ņemta summa USD. Maksājums ir EUR, tāpēc kurss nemaina to, ko jūs atļaujat.',
        ),
        [
          {
            kind: 'facts',
            rows: [
              [x('Charged amount', 'Сумма списания', 'Iekasējamā summa'), d.now],
              [x('Rate', 'Курс', 'Kurss'), x('1 EUR = 1.0800 USD', '1 EUR = 1,0800 USD', '1 EUR = 1,0800 USD')],
              [x('Rate date', 'Дата курса', 'Kursa datums'), x('29 Dec 2026', '29 декабря 2026', '2026. gada 29. decembris')],
              [x('Equivalent', 'Эквивалент', 'Ekvivalents'), x('222.48\u00a0USD, rounded to the cent', '222,48\u00a0USD, с округлением до цента', '222,48\u00a0USD, noapaļots līdz centam')],
              [x('Your bank', 'Ваш банк', 'Jūsu banka'), x('May use another rate if your account is in USD', 'Может применить другой курс, если счёт в USD', 'Var piemērot citu kursu, ja konts ir USD')],
            ],
          },
        ],
        { acts: { back: toDecision } },
      ),
    json: () => {
      // The copy button of the sample is the action; it leads nowhere.
      w.to('copy');
      return page(
        x(
          'The raw record, shown because you asked for it. Sensitive fields are masked here and in every copy made from here.',
          'Исходная запись, показанная по вашему запросу. Чувствительные поля скрыты здесь и в каждой сделанной отсюда копии.',
          'Neapstrādātais ieraksts, parādīts pēc jūsu lūguma. Sensitīvie lauki ir maskēti šeit un katrā no šejienes veidotā kopijā.',
        ),
        [
          {
            kind: 'code',
            label: x('Evidence record, JSON', 'Запись доказательства, JSON', 'Pierādījuma ieraksts, JSON'),
            text: raw,
            copy: {
              action: x('Copy the JSON', 'Скопировать JSON', 'Kopēt JSON'),
              done: x('Copied.', 'Скопировано.', 'Nokopēts.'),
              failed: x('Not copied. The text is selected: press Ctrl+C.', 'Не скопировано. Текст выделен: нажмите Ctrl+C.', 'Nav nokopēts. Teksts ir iezīmēts: nospiediet Ctrl+C.'),
            },
          },
          { kind: 'facts', rows: [[x('Masked fields', 'Скрытые поля', 'Maskētie lauki'), [id('passenger_name'), id('payment_card')]]] },
        ],
        { acts: { back: toFacts } },
      );
    },
    'selection-reason': () =>
      page(
        x(
          'Atlas asked for the cheapest flight that fits your terms. Two candidates cost the same, so the order Linnet Air declared decided.',
          'Atlas запросил самый дешёвый рейс, подходящий под ваши условия. Два варианта стоят одинаково, поэтому решил порядок, объявленный Linnet Air.',
          'Atlas lūdza lētāko lidojumu, kas atbilst jūsu noteikumiem. Divi varianti maksā vienādi, tāpēc izšķīra Linnet Air deklarētā secība.',
        ),
        [
          {
            kind: 'table',
            caption: x('3 candidates, 1 selected', '3 варианта, выбран 1', '3 varianti, izvēlēts 1'),
            head: [x('Candidate', 'Вариант', 'Variants'), d.c.terms.total, x('Fits the terms', 'Подходит под условия', 'Atbilst noteikumiem'), x('Selected', 'Выбран', 'Izvēlēts')],
            num: [1],
            rows: [
              { cells: [x('Departs 06:40 EET', 'Вылет 06:40 EET', 'Izlido 06:40 EET'), d.agreed, x('Yes', 'Да', 'Jā'), { text: x('Yes: cheapest, first in the order', 'Да: самый дешёвый, первый по порядку', 'Jā: lētākais, pirmais secībā'), tone: 'held' }] },
              { cells: [x('Departs 11:15 EET', 'Вылет 11:15 EET', 'Izlido 11:15 EET'), d.agreed, x('Yes', 'Да', 'Jā'), x('No: same price, later in the order', 'Нет: та же цена, позже по порядку', 'Nē: tā pati cena, vēlāk secībā')] },
              { cells: [x('Departs 17:50 EET', 'Вылет 17:50 EET', 'Izlido 17:50 EET'), m(NO_CANCEL), x('No: no free cancellation', 'Нет: без бесплатной отмены', 'Nē: nav bezmaksas atcelšanas'), x('No', 'Нет', 'Nē')] },
            ],
          },
          {
            kind: 'facts',
            rows: [
              [x('Rule', 'Правило', 'Noteikums'), x('The cheapest candidate that fits', 'Самый дешёвый подходящий вариант', 'Lētākais atbilstošais variants')],
              [x('On a tie', 'При равенстве', 'Vienādības gadījumā'), x('The order the service declared, never a random pick', 'Порядок, объявленный сервисом, никогда не случайный выбор', 'Pakalpojuma deklarētā secība, nekad nejauša izvēle')],
              [L.observed, [d.at.offered, d.recipient.name]],
            ],
          },
        ],
        { acts: { back: toFacts } },
      ),
    'source-unavailable': () =>
      page(
        x(
          'The source did not answer the last reading. The last observation is shown with its age and is not treated as current.',
          'Источник не ответил на последнее чтение. Последнее наблюдение показано с его возрастом и не считается актуальным.',
          'Avots neatbildēja uz pēdējo nolasīšanu. Pēdējais novērojums ir parādīts ar tā vecumu un netiek uzskatīts par aktuālu.',
        ),
        [
          {
            kind: 'facts',
            rows: [
              [L.source, [d.stages.record.booking, { text: x('Did not answer', 'Не ответил', 'Neatbildēja'), tone: 'alert' }]],
              [x('Last attempt', 'Последняя попытка', 'Pēdējais mēģinājums'), day('14:25')],
              [x('Last observation', 'Последнее наблюдение', 'Pēdējais novērojums'), [d.at.observed, x('12 minutes old', 'возраст 12 минут', '12 minūtes vecs')]],
              [L.booking, id(IDS.booking)],
              [x('What no answer means', 'Что значит отсутствие ответа', 'Ko nozīmē atbildes trūkums'), x('Neither that the booking is gone nor that it was refused', 'Ни того, что брони больше нет, ни того, что в ней отказано', 'Ne to, ka rezervācijas vairs nav, ne to, ka tā ir atteikta')],
            ],
          },
        ],
        { acts: { reread } },
      ),
    stale: () =>
      page(
        x(
          'The readback is older than the write, so it says nothing about it. The fact check stays pending.',
          'Независимое чтение старше записи, поэтому о ней оно ничего не говорит. Проверка фактов остаётся в ожидании.',
          'Nolasījums ir vecāks par ierakstīšanu, tāpēc par to neko nepasaka. Faktu pārbaude paliek gaidīšanā.',
        ),
        [
          {
            kind: 'facts',
            rows: [
              [x('Write sent', 'Запись отправлена', 'Ierakstīšana nosūtīta'), d.at.sent],
              [x('Readback observed', 'Чтение наблюдалось', 'Nolasījums novērots'), [day('14:11'), d.stages.record.booking]],
              [d.axes.check, mark(d.check.pending)],
              [x('Needed', 'Нужно', 'Vajadzīgs'), x('A reading made after 14:12 EET', 'Чтение, сделанное после 14:12 EET', 'Nolasījums, kas veikts pēc plkst. 14:12 EET')],
            ],
          },
        ],
        { acts: { reread } },
      ),
    masked: () =>
      page(
        x(
          'Sensitive values are masked in this view. Unmasking needs a separate right, and each use of it is written to the audit log.',
          'Чувствительные значения в этом виде скрыты. Для раскрытия нужно отдельное право, и каждое его применение записывается в журнал аудита.',
          'Sensitīvās vērtības šajā skatā ir maskētas. Atklāšanai vajadzīgas atsevišķas tiesības, un katra to izmantošana tiek ierakstīta audita žurnālā.',
        ),
        [
          { kind: 'facts', rows: [...rows(hidden, hidden, hidden), [d.c.terms.passenger, hidden]] },
        ],
        { frame: { org: ORG.name, env: 'test', user: STAFF.operator }, nav: 'queue', acts: { unmask: x('Unmask the values', 'Раскрыть значения', 'Atklāt vērtības') } },
      ),
  };
  return states[state]?.();
};

const dispute: AppBuild = (state, locale, w) => {
  const { x, d, m, id, day, rev, over, env, L, A } = kit(locale);
  const silent = noAnswer(locale);
  const pay = d.stages.record.payment;
  const page = (title: string, lead: string, blocks: Block[], more: Partial<AppSpec> = {}): AppSpec => ({ title, crumb: d.what, lead, blocks: placed(blocks, env), ...more });
  const reference: Rows[number] = [L.reference, id(IDS.dispute)];
  const about: Rows[number] = [x('Disputed', 'Оспаривается', 'Tiek apstrīdēts'), x(`The charge: ${m(CHARGED)} observed, ${d.now} approved`, `Списание: наблюдается ${m(CHARGED)}, одобрено ${d.now}`, `Maksājums: novērots ${m(CHARGED)}, apstiprināts ${d.now}`)];
  const unread = (source: string): Cell[] => [x('Not known', 'Неизвестно', 'Nav zināms'), x(`${source}: no answer by 14:42 EET`, `${source}: к 14:42 EET ответа нет`, `${source}: līdz plkst. 14:42 EET atbildes nav`)];
  // What goes with a dispute: about a charge that was read, or about an outcome that nobody could read.
  const attached: Record<'charge' | 'unknown', Rows> = {
    charge: [
      [L.receipt, id(IDS.receipts.mismatch)],
      [L.approved, [d.now, rev(2), d.at.decided]],
      [L.charge, [m(CHARGED), pay, d.at.observed]],
      [d.c.labels.difference, over],
      [L.booking, id(IDS.booking)],
    ],
    unknown: [
      [L.approved, [d.now, rev(2), d.at.decided]],
      [L.sent, d.at.sent],
      [d.stages.booking, unread(d.stages.record.booking)],
      [d.stages.payment, unread(pay)],
    ],
  };
  // The form of a dispute: the same before sending and after a sending that got no answer, when what was chosen and typed is kept.
  const form = (of: 'charge' | 'unknown', silentAfter = false): Block[] => {
    const typed =
      of === 'charge'
        ? x(`I approved ${d.now}. The airline charged ${m(CHARGED)}.`, `С моей стороны одобрено ${d.now}. Авиакомпания списала ${m(CHARGED)}.`, `Es apstiprināju ${d.now}. Aviokompānija iekasēja ${m(CHARGED)}.`)
        : x('No answer came. I need to know whether the flight is booked and paid.', 'Ответа не было. Мне нужно знать, забронирован ли рейс и оплачен ли он.', 'Atbildes nebija. Man jāzina, vai lidojums ir rezervēts un samaksāts.');
    const kept = of === 'charge' || silentAfter;
    return [
      { kind: 'head', text: x('Attached automatically', 'Прикладывается автоматически', 'Tiek pievienots automātiski') },
      {
        kind: 'facts',
        part: true,
        rows: [
          [L.operation, id(IDS.operation)],
          ...attached[of],
          [x('Your other services', 'Ваши другие сервисы', 'Jūsu citi pakalpojumi'), { text: x('Never attached', 'Никогда не прикладываются', 'Nekad netiek pievienoti'), withheld: true }],
        ],
      },
      {
        kind: 'form',
        action: w.to('submit'),
        submit: x('Send the dispute', 'Отправить спор', 'Nosūtīt strīdu'),
        cancel: silentAfter
          ? { text: x('Withdraw the dispute', 'Отозвать спор', 'Atsaukt strīdu'), href: w.to('withdraw'), kind: 'quiet' }
          : { text: x('Back to the result', 'Назад к результату', 'Atpakaļ pie rezultāta'), href: w.to('back'), kind: 'quiet' },
        note: silentAfter
          ? x(
              'If the dispute arrived, sending it again opens no second one, and withdrawing it takes it back.',
              'Если спор дошёл, повторная отправка не открывает второй, а отзыв забирает его назад.',
              'Ja strīds pienāca, atkārtota nosūtīšana otru neatver, bet atsaukšana to paņem atpakaļ.',
            )
          : x(
              'Sending opens a dispute with a reference. Nothing is booked, charged or canceled by it.',
              'Отправка открывает спор с номером. Она ничего не бронирует, не списывает и не отменяет.',
              'Nosūtīšana atver strīdu ar numuru. Tā neko nerezervē, neiekasē un neatceļ.',
            ),
        fields: [
          {
            name: 'about',
            label: x('What you dispute', 'Что вы оспариваете', 'Ko jūs apstrīdat'),
            ...(kept ? { value: of === 'charge' ? 'charge' : 'outcome' } : {}),
            choices: [
              of === 'charge'
                ? ['charge', x('The amount charged', 'Сумму списания', 'Iekasēto summu'), x(`${m(CHARGED)} was observed; you approved ${d.now}.`, `Наблюдается ${m(CHARGED)}; вы одобрили ${d.now}.`, `Novērots ${m(CHARGED)}; jūs apstiprinājāt ${d.now}.`)]
                : ['outcome', x('The missing answer', 'Отсутствие ответа', 'Trūkstošo atbildi'), x('Linnet Air has to say whether a booking and a charge exist.', 'Linnet Air должна сообщить, есть ли бронь и списание.', 'Linnet Air jāpasaka, vai ir rezervācija un maksājums.')],
              // With nothing read there is no other term to compare.
              ...(of === 'unknown' ? [] : ([['terms', x('Another term', 'Другое условие', 'Citu noteikumu'), x('Passenger, baggage or cancellation differ from what was agreed.', 'Пассажир, багаж или отмена отличаются от согласованного.', 'Pasažieris, bagāža vai atcelšana atšķiras no saskaņotā.')]] as [string, string, string][])),
              ['decision', x('The decision itself', 'Само решение', 'Pašu lēmumu'), x('You did not approve this operation.', 'Вы не одобряли эту операцию.', 'Jūs šo operāciju neapstiprinājāt.')],
            ],
          },
          {
            name: 'text',
            label: x('What happened', 'Что произошло', 'Kas notika'),
            area: true,
            required: true,
            ...(kept ? { value: typed } : {}),
            hint: x('Plain words are enough. The facts above do not need to be copied.', 'Достаточно простых слов. Факты выше переписывать не нужно.', 'Pietiek ar vienkāršiem vārdiem. Augstāk esošie fakti nav jāpārraksta.'),
          },
        ],
      },
    ];
  };
  const composing = x('Open a dispute', 'Открыть спор', 'Pieteikt strīdu');
  const unsure = x('The outcome: no answer about the booking or the charge', 'Исход: нет ответа ни о брони, ни о списании', 'Iznākums: nav atbildes ne par rezervāciju, ne par maksājumu');
  const events = { 'not-sent': x('The server did not answer', 'Сервер не ответил', 'Serveris neatbildēja') };
  // No answer came to the dispute itself: whether it is open is not known, and neither way claims it.
  const unanswered = (of: 'charge' | 'unknown', at: string): AppSpec =>
    page(
      composing,
      x('Only one dispute about this operation can be open at a time, so sending it again is safe.', 'По этой операции может быть открыт только один спор, поэтому повторная отправка безопасна.', 'Par šo operāciju var būt atvērts tikai viens strīds, tāpēc atkārtota nosūtīšana ir droša.'),
      [
        ...form(of, true),
        {
          kind: 'facts',
          rows: [
            [x('Dispute', 'Спор', 'Strīds'), [{ text: x('Not known whether it was opened', 'Неизвестно, открыт ли', 'Nav zināms, vai ir pieteikts'), tone: 'open' }, x(`sent ${at}`, `отправлен ${at}`, `nosūtīts ${at}`)]],
            [L.trace, id(trace(w.pair))],
          ],
        },
      ],
      { top: [{ kind: 'notice', alert: true, title: silent.title, text: silent.text }] },
    );
  const withdrawn = (what: Rows[number], at: string, now: Rows): AppSpec =>
    page(
      x('The dispute was withdrawn', 'Спор отозван', 'Strīds ir atsaukts'),
      x('PactLatch recorded the withdrawal, so no dispute about this operation is open. You can open one later.', 'PactLatch записал отзыв, поэтому открытого спора по этой операции нет. Его можно открыть позже.', 'PactLatch ierakstīja atsaukšanu, tāpēc par šo operāciju atvērta strīda nav. To var pieteikt vēlāk.'),
      [{ kind: 'facts', rows: [[L.operation, id(IDS.operation)], what, [L.state, { text: x('Withdrawn', 'Отозван', 'Atsaukts'), tone: 'over' }], [x('Withdrawn', 'Отозван', 'Atsaukts'), [PEOPLE.owner, at]], ...now] }],
      { acts: { result: { text: A.result, kind: 'quiet' } } },
    );
  // The facts can be taken to another recipient while the dispute is open, not only when it is closed.
  const toPacket: AppSpec['extra'] = [{ text: x('Assemble a packet', 'Собрать пакет', 'Sagatavot paketi'), href: w.state('packet'), kind: 'quiet' }];
  const states: Record<string, () => AppSpec> = {
    compose: () =>
      page(
        composing,
        x(
          'Say what is wrong with this operation. A dispute never starts a new operation and never runs this one again.',
          'Опишите, что не так с этой операцией. Спор никогда не запускает новую операцию и не выполняет эту повторно.',
          'Aprakstiet, kas šajā operācijā nav kārtībā. Strīds nekad nesāk jaunu operāciju un neizpilda šo vēlreiz.',
        ),
        form('charge'),
        { events },
      ),
    'compose-unknown': () =>
      page(
        composing,
        x(
          'Whether a booking or a charge exists is not known. A dispute asks Linnet Air to establish it, and the order is not sent again.',
          'Есть ли бронь или списание, неизвестно. Спор требует, чтобы Linnet Air это установила; заказ повторно не отправляется.',
          'Vai pastāv rezervācija vai maksājums, nav zināms. Strīds prasa, lai Linnet Air to noskaidro; pasūtījums netiek sūtīts vēlreiz.',
        ),
        form('unknown'),
        { events },
      ),
    'not-sent': () => unanswered('charge', day('14:20')),
    'not-sent-unknown': () => unanswered('unknown', day('14:45')),
    withdrawn: () => withdrawn(about, day('14:22'), [[L.charge, [m(CHARGED), pay, d.at.observed]]]),
    'withdrawn-unknown': () => withdrawn([about[0], unsure], day('14:47'), [[x('Investigation', 'Расследование', 'Izmeklēšana'), x('Goes on without the dispute', 'Продолжается и без спора', 'Turpinās arī bez strīda')]]),
    'submitted-unknown': () =>
      page(
        x('Dispute opened', 'Спор открыт', 'Strīds ir pieteikts'),
        x(
          'Your dispute is open. Linnet Air has to say whether a booking and a charge exist. The order is not sent again.',
          'Ваш спор открыт. Linnet Air должна сообщить, есть ли бронь и списание. Заказ повторно не отправляется.',
          'Jūsu strīds ir pieteikts. Linnet Air jāpasaka, vai ir rezervācija un maksājums. Pasūtījums netiek sūtīts vēlreiz.',
        ),
        [
          {
            kind: 'facts',
            rows: [
              [L.reference, id(OPEN_DISPUTE)],
              [L.state, { text: x('Open, not yet taken up', 'Открыт, ещё не взят в работу', 'Pieteikts, vēl nav sākts izskatīt'), tone: 'open' }],
              [x('Opened', 'Открыт', 'Pieteikts'), [PEOPLE.owner, day('14:45')]],
              [about[0], unsure],
              [x('First answer by', 'Первый ответ до', 'Pirmā atbilde līdz'), x('30 Dec 2026, 14:45 EET', '30 декабря 2026, 14:45 EET', '2026. gada 30. decembrī, 14:45 EET')],
              [x('Attached', 'Приложено', 'Pievienots'), x('Operation, approved terms, the command and the readings without an answer', 'Операция, одобренные условия, команда и чтения без ответа', 'Operācija, apstiprinātie noteikumi, komanda un nolasījumi bez atbildes')],
            ],
          },
        ],
        { acts: { history: { text: A.history, kind: 'quiet' } } },
      ),
    submitted: () =>
      page(
        x('Dispute opened', 'Спор открыт', 'Strīds ir pieteikts'),
        x(
          `Your dispute is open. No operation was started, and the booking is unchanged.`,
          `Ваш спор открыт. Никакая операция не запущена, бронь не изменилась.`,
          `Jūsu strīds ir pieteikts. Neviena operācija nav sākta, un rezervācija nav mainījusies.`,
        ),
        [
          {
            kind: 'facts',
            rows: [
              reference,
              [L.state, { text: x('Open, not yet taken up', 'Открыт, ещё не взят в работу', 'Pieteikts, vēl nav sākts izskatīt'), tone: 'open' }],
              [x('Opened', 'Открыт', 'Pieteikts'), [PEOPLE.owner, day('14:20')]],
              about,
              [x('First answer by', 'Первый ответ до', 'Pirmā atbilde līdz'), x('30 Dec 2026, 14:20 EET', '30 декабря 2026, 14:20 EET', '2026. gada 30. decembrī, 14:20 EET')],
              [x('Attached', 'Приложено', 'Pievienots'), x('Operation, receipt, approved and observed terms', 'Операция, квитанция, одобренные и наблюдаемые условия', 'Operācija, kvīts, apstiprinātie un novērotie noteikumi')],
            ],
          },
        ],
        { acts: { history: { text: A.history, kind: 'quiet' } }, extra: toPacket },
      ),
    'in-investigation': () =>
      page(
        x('Dispute in investigation', 'Спор расследуется', 'Strīds tiek izmeklēts'),
        x(
          'PactLatch and Linnet Air, the owner of the service, are investigating. The booking and the charge stay as observed until there is a proven result.',
          'PactLatch и Linnet Air, владелец сервиса, ведут расследование. Бронь и списание остаются такими, какими их наблюдали, пока нет доказанного результата.',
          'PactLatch un Linnet Air, pakalpojuma īpašnieks, veic izmeklēšanu. Rezervācija un maksājums paliek tādi, kādi tika novēroti, līdz būs pierādīts rezultāts.',
        ),
        [
          {
            kind: 'facts',
            rows: [
              reference,
              [L.state, { text: x('In investigation', 'Расследуется', 'Tiek izmeklēts'), tone: 'alert' }],
              [x('With', 'Вместе с', 'Kopā ar'), [d.recipient.name, x('the owner of the service', 'владелец сервиса', 'pakalpojuma īpašnieks')]],
              [x('Asked of Linnet Air', 'Запрошено у Linnet Air', 'Pieprasīts no Linnet Air'), [x('The payment record for', 'Платёжная запись по запросу', 'Maksājuma ieraksts pieprasījumam'), id(IDS.request)]],
              [x('Next update by', 'Следующее обновление до', 'Nākamais atjauninājums līdz'), x('30 Dec 2026, 14:20 EET', '30 декабря 2026, 14:20 EET', '2026. gada 30. decembrī, 14:20 EET')],
              about,
            ],
          },
        ],
        {
          acts: { history: { text: A.history, kind: 'quiet' } },
          events: {
            compensated: x('The refund is confirmed', 'Возврат подтверждён', 'Atmaksa ir apstiprināta'),
            unchanged: x('Settled at the approved sum', 'Списано ровно одобренное', 'Norēķins par apstiprināto summu'),
          },
          extra: toPacket,
        },
      ),
    'resolved-compensated': () =>
      page(
        x('Dispute resolved, compensated', 'Спор решён с компенсацией', 'Strīds atrisināts ar kompensāciju'),
        x(
          `Linnet Air refunded the difference of ${m(OVER)}, and the refund is confirmed in its payment record. The booking stands.`,
          `Linnet Air вернула разницу ${m(OVER)}, возврат подтверждён её платёжной записью. Бронь остаётся в силе.`,
          `Linnet Air atmaksāja starpību ${m(OVER)}, un atmaksa ir apstiprināta tās maksājumu ierakstā. Rezervācija paliek spēkā.`,
        ),
        [
          {
            kind: 'facts',
            rows: [
              reference,
              [L.state, { text: x('Resolved with compensation', 'Решён с компенсацией', 'Atrisināts ar kompensāciju'), tone: 'held' }],
              [d.stages.refund, [mark(d.stages.refunded), m(OVER), day('15:20')]],
              [L.source, pay],
              [L.compensation, x('A separate linked operation with its own receipt', 'Отдельная связанная операция со своей квитанцией', 'Atsevišķa saistīta operācija ar savu kvīti')],
              [x('The first result', 'Первый результат', 'Pirmais rezultāts'), x('Kept as it was observed', 'Сохранён таким, каким его наблюдали', 'Saglabāts tāds, kāds tika novērots')],
            ],
          },
        ],
        { acts: { open: { text: A.compensation, kind: 'quiet' } } },
      ),
    'resolved-unchanged': () =>
      page(
        x('Dispute resolved, no change', 'Спор решён без изменений', 'Strīds atrisināts bez izmaiņām'),
        x(
          'The dispute is closed and nothing was changed. The reason and the facts it rests on are below.',
          'Спор закрыт, ничего не изменено. Причина и факты, на которых она основана, ниже.',
          'Strīds ir slēgts, un nekas nav mainīts. Iemesls un fakti, uz kuriem tas balstās, ir zemāk.',
        ),
        [
          {
            kind: 'facts',
            rows: [
              reference,
              [L.state, { text: x('Closed without change', 'Закрыт без изменений', 'Slēgts bez izmaiņām'), tone: 'over' }],
              [L.reason, x('The settled charge equals what you approved', 'Итоговое списание равно одобренному вами', 'Galīgais maksājums ir vienāds ar jūsu apstiprināto')],
              [x('Settled charge', 'Итоговое списание', 'Galīgais maksājums'), [d.now, pay, x('31 Dec 2026, 10:05 EET', '31 декабря 2026, 10:05 EET', '2026. gada 31. decembrī, 10:05 EET')]],
              [x('The earlier reading', 'Прежнее чтение', 'Agrākais nolasījums'), x(`${m(CHARGED)} was a hold on the card, released on settlement`, `${m(CHARGED)} были блокировкой на карте, снятой при расчёте`, `${m(CHARGED)} bija rezervācija kartē, kas atbrīvota norēķinā`)],
              [x('If you disagree', 'Если вы не согласны', 'Ja nepiekrītat'), x('Assemble a packet of these facts for another recipient', 'Соберите пакет этих фактов для другого получателя', 'Sagatavojiet šo faktu paketi citam saņēmējam')],
            ],
          },
        ],
        { acts: { history: { text: A.history, kind: 'quiet' } }, extra: toPacket },
      ),
    packet: () =>
      page(
        x('Dispute packet', 'Пакет спора', 'Strīda pakete'),
        x(
          'A packet is a signed copy of the facts of this dispute. It is assembled for one recipient you choose, and for one purpose.',
          'Пакет — это подписанная копия фактов этого спора. Он собирается для одного выбранного вами получателя и для одной цели.',
          'Pakete ir parakstīta šī strīda faktu kopija. Tā tiek sagatavota vienam jūsu izvēlētam saņēmējam un vienam mērķim.',
        ),
        [
          {
            kind: 'facts',
            rows: [
              reference,
              [
                x('What goes in', 'Что входит', 'Kas tajā ir'),
                x(
                  'The authority at that time, the terms revision, your consent, the result, the observed facts, the receipt, the acknowledgment, the gaps and the disputed fields',
                  'Полномочие на тот момент, версия условий, ваше согласие, результат, наблюдаемые факты, квитанция, ответ о её получении, пропуски и спорные поля',
                  'Tā brīža pilnvaras, noteikumu versija, jūsu piekrišana, rezultāts, novērotie fakti, kvīts, atbilde par tās saņemšanu, iztrūkumi un apstrīdētie lauki',
                ),
              ],
              [x('Recipient', 'Получатель', 'Saņēmējs'), x('One, chosen at the next step', 'Один, выбирается на следующем шаге', 'Viens, izvēlas nākamajā solī')],
              [x('Left out', 'Не входит', 'Netiek iekļauts'), { text: x('Other services, other connections, personal contacts', 'Другие сервисы, другие подключения, личные контакты', 'Citi pakalpojumi, citi savienojumi, personiskie kontakti'), withheld: true }],
              [x('The original', 'Оригинал', 'Oriģināls'), x('Not changed: the packet is a derived statement with its own signature', 'Не меняется: пакет — производное утверждение с собственной подписью', 'Netiek mainīts: pakete ir atvasināts apgalvojums ar savu parakstu')],
              [x('The recipient checks', 'Получатель проверяет', 'Saņēmējs pārbauda'), x('Integrity, trust in the source, completeness, freshness and result, each apart', 'Целостность, доверие к источнику, полноту, свежесть и результат, каждое отдельно', 'Veselumu, uzticēšanos avotam, pilnīgumu, aktualitāti un rezultātu, katru atsevišķi')],
              [x('The download', 'Выгрузка', 'Lejupielāde'), x('Available for 24 hours', 'Доступна 24 часа', 'Pieejama 24 stundas')],
            ],
          },
          {
            kind: 'notice',
            title: x('A downloaded copy cannot be revoked', 'Скачанную копию нельзя отозвать', 'Lejupielādētu kopiju nevar atsaukt'),
            text: x(
              'Withdrawing a packet stops further downloads. It does not remove a copy the recipient already has.',
              'Отзыв пакета прекращает дальнейшую выдачу. Копию, которая уже у получателя, он не удаляет.',
              'Paketes atsaukšana pārtrauc turpmāku izsniegšanu. Kopiju, kas saņēmējam jau ir, tā nedzēš.',
            ),
          },
        ],
        { acts: { assemble: x('Choose the recipient', 'Выбрать получателя', 'Izvēlēties saņēmēju') } },
      ),
  };
  return states[state]?.();
};

export const d01b: Record<string, Entry> = {
  'D01-RESULT': {
    build: result,
    frame: 'console',
    nav: 'history',
    base: 'committed-match',
    noun: ['the result', 'результат операции', 'operācijas rezultāts'],
    part: ['The receipt of the result', 'квитанция результата', 'rezultāta kvīts'],
    plain: ['Result of the operation', 'Результат операции', 'Operācijas rezultāts'],
    says: {
      stale: [
        'A check or a delivery may have finished since this page was loaded. Refresh to read the result again: refreshing sends nothing to Linnet Air.',
        'С момента загрузки страницы проверка или доставка могли завершиться. Обновите страницу, чтобы прочитать результат заново: обновление ничего не отправляет в Linnet Air.',
        'Kopš lapas ielādes pārbaude vai piegāde varēja beigties. Atsvaidziniet, lai nolasītu rezultātu vēlreiz: atsvaidzināšana uz Linnet Air neko nenosūta.',
      ],
      offline: [
        'This is the result as it was loaded before the connection was lost. Nothing is sent or repeated from this page.',
        'Это результат в том виде, в каком он был загружен до потери соединения. С этой страницы ничего не отправляется и не повторяется.',
        'Šis ir rezultāts, kāds tas bija ielādēts pirms savienojuma zuduma. No šīs lapas nekas netiek sūtīts un nekas netiek atkārtots.',
      ],
    },
  },
  'D01-GROUP': {
    build: group,
    frame: 'console',
    nav: 'history',
    base: 'partial-two-one',
    noun: ['the group', 'группа операций', 'operāciju grupa'],
    part: ['The amounts charged', 'списанные суммы', 'iekasētās summas'],
    plain: ['Trip of three items', 'Поездка из трёх позиций', 'Ceļojums ar trim pozīcijām'],
    says: {
      stale: [
        'An item may have moved on since this page was loaded. Refresh before you act on one: refreshing runs nothing.',
        'С момента загрузки страницы состояние какой-то позиции могло измениться. Обновите страницу, прежде чем действовать: обновление ничего не запускает.',
        'Kopš lapas ielādes kādas pozīcijas stāvoklis varēja mainīties. Atsvaidziniet, pirms rīkojaties: atsvaidzināšana neko nepalaiž.',
      ],
      offline: [
        'These are the three items as they were loaded before the connection was lost. No item is run or repeated from this page.',
        'Это три позиции в том виде, в каком они были загружены до потери соединения. С этой страницы ни одна позиция не выполняется и не повторяется.',
        'Šīs ir trīs pozīcijas, kādas tās bija ielādētas pirms savienojuma zuduma. No šīs lapas neviena pozīcija netiek izpildīta un netiek atkārtota.',
      ],
      reopen: [
        'This is the same group with the same three items. Opening it again runs nothing.',
        'Это та же группа с теми же тремя позициями. Повторное открытие ничего не запускает.',
        'Šī ir tā pati grupa ar tām pašām trim pozīcijām. Atkārtota atvēršana neko nepalaiž.',
      ],
    },
  },
  'D01-RECEIPT': {
    build: receipt,
    frame: 'console',
    nav: 'history',
    base: 'effect-match',
    noun: ['the receipt', 'квитанция', 'kvīts'],
    part: ['The delivery status', 'статус доставки', 'piegādes statuss'],
    plain: ['Receipt', 'Квитанция', 'Kvīts'],
    says: {
      stale: [
        'A signed receipt does not change. Its delivery status can: refresh to read it again.',
        'Подписанная квитанция не меняется. Меняться может статус её доставки: обновите страницу, чтобы прочитать его заново.',
        'Parakstīta kvīts nemainās. Mainīties var tās piegādes statuss: atsvaidziniet, lai nolasītu to vēlreiz.',
      ],
      offline: [
        'This is the receipt as it was loaded before the connection was lost. It can be read, and it cannot be exported or verified until the connection returns.',
        'Это квитанция в том виде, в каком она была загружена до потери соединения. Её можно читать, а экспортировать и проверять нельзя, пока соединение не вернётся.',
        'Šī ir kvīts, kāda tā bija ielādēta pirms savienojuma zuduma. To var lasīt, bet eksportēt un pārbaudīt nevar, līdz savienojums atgriežas.',
      ],
      reopen: [
        'This is the same receipt with the same identifier. Opening it again sends nothing and changes nothing.',
        'Это та же квитанция с тем же идентификатором. Повторное открытие ничего не отправляет и ничего не меняет.',
        'Šī ir tā pati kvīts ar to pašu identifikatoru. Atkārtota atvēršana neko nenosūta un neko nemaina.',
      ],
    },
  },
  'D01-HISTORY': {
    build: history,
    frame: 'console',
    nav: 'history',
    base: 'timeline',
    noun: ['the history', 'история операции', 'operācijas vēsture'],
    part: ['The latest events', 'последние события', 'jaunākie notikumi'],
    says: {
      stale: [
        'Later events may be missing from this page. Refresh to read the log again: nothing in the log is lost.',
        'На этой странице может не быть более поздних событий. Обновите её, чтобы прочитать журнал заново: в журнале ничего не теряется.',
        'Šajā lapā var trūkt vēlāku notikumu. Atsvaidziniet, lai nolasītu žurnālu vēlreiz: žurnālā nekas nezūd.',
      ],
    },
  },
  'D01-EVIDENCE': {
    build: evidence,
    frame: 'console',
    nav: 'history',
    base: 'facts',
    noun: ['the evidence', 'доказательства', 'pierādījumi'],
    part: ['The payment record', 'платёжная запись', 'maksājuma ieraksts'],
    says: {
      offline: [
        'These are the facts as they were read before the connection was lost. No source is read again until the connection returns.',
        'Это факты в том виде, в каком они были прочитаны до потери соединения. Пока соединение не вернётся, ни один источник не читается заново.',
        'Šie ir fakti, kādi tie tika nolasīti pirms savienojuma zuduma. Līdz savienojums atgriežas, neviens avots netiek nolasīts vēlreiz.',
      ],
      reopen: [
        'These are the same facts from the same sources. Opening the page again reads nothing anew and sends nothing.',
        'Это те же факты из тех же источников. Повторное открытие страницы ничего не читает заново и ничего не отправляет.',
        'Šie ir tie paši fakti no tiem pašiem avotiem. Lapas atkārtota atvēršana neko nenolasa no jauna un neko nenosūta.',
      ],
    },
  },
  'D01-DISPUTE': {
    build: dispute,
    frame: 'console',
    nav: 'history',
    base: 'compose',
    noun: ['the dispute', 'спор', 'strīds'],
    part: ['The facts of the operation', 'факты операции', 'operācijas fakti'],
    says: {
      stale: [
        'The facts attached to a dispute may have changed since this page was loaded. Refresh before you send: what you typed is kept.',
        'Факты, которые прикладываются к спору, могли измениться с момента загрузки страницы. Обновите её перед отправкой: написанное вами сохранится.',
        'Strīdam pievienojamie fakti kopš lapas ielādes varēja mainīties. Atsvaidziniet pirms nosūtīšanas: jūsu rakstītais tiek saglabāts.',
      ],
      offline: [
        'A dispute cannot be sent without a connection. What you typed stays in the form.',
        'Без соединения спор отправить нельзя. Написанное вами остаётся в форме.',
        'Bez savienojuma strīdu nevar nosūtīt. Jūsu rakstītais paliek veidlapā.',
      ],
      reopen: [
        'Nothing was sent while this page was closed, and no dispute is open yet.',
        'Пока страница была закрыта, ничего не отправлено, и спор ещё не открыт.',
        'Kamēr lapa bija aizvērta, nekas nav nosūtīts, un strīds vēl nav pieteikts.',
      ],
    },
  },
};
