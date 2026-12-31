// One synthetic deal and one vocabulary of states, shared by the approval, the result, the receipt and every channel that reports them:
// the screen, the email, the printed page, the terminal and the agent's message say a state with the same word. All of it is fictional.
import { copy } from '../../system/shared/copy';
import { AGREED, DELTA, NOW, SITES, airline, money, type Locale } from '../../system/shared/fixture';
import { say3, type Cell, type Tone } from '../../site/spec';
import { IDS } from '../ids';

export { IDS };
// A state: the word a person reads, the ring that repeats it on a screen, and the stable code a machine reads.
export interface State {
  text: string;
  tone: Tone;
  code: string;
}
// States that say there is nothing to report. They carry no ring: a ring repeats a state, and "does not apply" is not one.
const ABSENT = new Set(['not_applicable', 'none', 'not_required', 'not_started']);
// On a screen: the word with its ring.
export const mark = (state: State): Cell => (ABSENT.has(state.code) ? state.text : { text: state.text, tone: state.tone });
// Where there is no ring: the word, then the code.
export const plain = (state: State) => `${state.text} (${state.code})`;

// The three items of the trip, for a group. Amounts are minor units of EUR.
export const ITEMS = { flight: NOW.total, hotel: 29900, book: 1850 };
export const HOTEL_LIMIT = 30000;

export const deal = (locale: Locale) => {
  const x = say3(locale);
  const c = copy(locale);
  const st = (code: string, tone: Tone, en: string, ru: string, lv: string): State => ({ code, tone, text: x(en, ru, lv) });
  return {
    c,
    agreed: money(AGREED.total, locale),
    now: money(NOW.total, locale),
    delta: money(DELTA, locale, true),
    // What Linnet Air is asked to do, in the words of the reference scene.
    what: x('Flight booking', 'Бронирование рейса', 'Lidojuma rezervācija'),
    route: c.flight.route,
    // The flight's own terms in the notation of the work screens: a month written in full, a colon in the time, the zone named.
    flight: {
      departs: x('12 Feb 2027, 06:40 EET', '12 февраля 2027, 06:40 EET', '2027. gada 12. februārī, 06:40 EET'),
      cancellation: x('Free until 10 Feb 2027, 18:00 EET', 'Бесплатно до 10 февраля 2027, 18:00 EET', 'Bez maksas līdz 2027. gada 10. februārim, 18:00 EET'),
      feeReason: x(`${airline.name} raised the airport fee at 14:06 EET, after you agreed.`, `${airline.name} повысила аэропортовый сбор в 14:06 EET, уже после вашего согласия.`, `${airline.name} paaugstināja lidostas maksu plkst. 14:06 EET, jau pēc jūsu piekrišanas.`),
    },
    // The button that accepts an offer names its amount.
    approve: (sum: string) => x(`Approve ${sum}`, `Одобрить ${sum}`, `Apstiprināt ${sum}`),
    // Every moment of the deal. The zone is always written.
    at: {
      offered: x('29 Dec 2026, 14:02 EET', '29 декабря 2026, 14:02 EET', '2026. gada 29. decembrī, 14:02 EET'),
      changed: x('29 Dec 2026, 14:06 EET', '29 декабря 2026, 14:06 EET', '2026. gada 29. decembrī, 14:06 EET'),
      now: x('29 Dec 2026, 14:10 EET', '29 декабря 2026, 14:10 EET', '2026. gada 29. decembrī, 14:10 EET'),
      decided: x('29 Dec 2026, 14:12 EET', '29 декабря 2026, 14:12 EET', '2026. gada 29. decembrī, 14:12 EET'),
      sent: x('29 Dec 2026, 14:12 EET', '29 декабря 2026, 14:12 EET', '2026. gada 29. decembrī, 14:12 EET'),
      observed: x('29 Dec 2026, 14:13 EET', '29 декабря 2026, 14:13 EET', '2026. gada 29. decembrī, 14:13 EET'),
      acked: x('29 Dec 2026, 14:13 EET', '29 декабря 2026, 14:13 EET', '2026. gada 29. decembrī, 14:13 EET'),
      issued: x('29 Dec 2026, 14:14 EET', '29 декабря 2026, 14:14 EET', '2026. gada 29. decembrī, 14:14 EET'),
      decideBy: x('29 Dec 2026, 14:40 EET', '29 декабря 2026, 14:40 EET', '2026. gada 29. decembrī, 14:40 EET'),
      left: x('30 minutes left', 'осталось 30 минут', 'atlikušas 30 minūtes'),
      // The same moment where the reader is in another zone.
      utc: '2026-12-29T12:13:00Z',
    },
    // The four things a result keeps apart. None of them is ever folded into another.
    axes: {
      action: x('Action', 'Действие', 'Darbība'),
      check: x('Fact check', 'Проверка фактов', 'Faktu pārbaude'),
      delivery: x('Delivery', 'Доставка', 'Piegāde'),
      group: x('Group', 'Группа', 'Grupa'),
      signature: x('Signature', 'Подпись', 'Paraksts'),
    },
    // The action. An outcome that is not known is "open": it never carries the ring or the word of a done one.
    action: {
      awaiting_approval: st('awaiting_approval', 'alert', 'Needs your decision', 'Ждёт вашего решения', 'Gaida jūsu lēmumu'),
      approved: st('approved', 'lit', 'Approved', 'Одобрено', 'Apstiprināts'),
      queued: st('queued', 'open', 'Waiting for admission', 'Ждёт допуска', 'Gaida pielaidi'),
      executing: st('executing', 'open', 'Being executed', 'Исполняется', 'Tiek izpildīts'),
      pending_verification: st('pending_verification', 'open', 'Sent, not verified yet', 'Отправлено, ещё не проверено', 'Nosūtīts, vēl nav pārbaudīts'),
      indeterminate: st('indeterminate', 'open', 'Outcome not known yet', 'Исход пока неизвестен', 'Iznākums vēl nav zināms'),
      investigating: st('investigating', 'alert', 'Under investigation', 'Идёт расследование', 'Notiek izmeklēšana'),
      hold: st('hold', 'open', 'On hold: facts missing', 'Приостановлено: не хватает фактов', 'Aizturēts: trūkst faktu'),
      review: st('review', 'alert', 'Terms changed, nothing done', 'Условия изменились, ничего не сделано', 'Noteikumi mainījās, nekas nav izdarīts'),
      committed: st('committed', 'held', 'Done', 'Выполнено', 'Izpildīts'),
      sold_out: st('sold_out', 'over', 'Sold out, nothing done', 'Распродано, ничего не сделано', 'Izpārdots, nekas nav izdarīts'),
      unavailable: st('unavailable', 'over', 'Nothing fits, nothing done', 'Ничего не подошло, ничего не сделано', 'Nekas neder, nekas nav izdarīts'),
      expired: st('expired', 'over', 'Expired, nothing done', 'Истекло, ничего не сделано', 'Beidzies, nekas nav izdarīts'),
      denied: st('denied', 'over', 'Refused', 'Отказ', 'Atteikums'),
      revoked: st('revoked', 'over', 'Revoked', 'Отозвано', 'Atsaukts'),
      cancelled: st('cancelled', 'over', 'Canceled, nothing done', 'Отменено, ничего не сделано', 'Atcelts, nekas nav izdarīts'),
      failed: st('failed', 'over', 'No effect, proven', 'Эффекта нет, доказано', 'Ietekmes nav, pierādīts'),
    },
    // The check of the facts against what was agreed.
    check: {
      pending: st('pending', 'open', 'Not checked yet', 'Ещё не проверено', 'Vēl nav pārbaudīts'),
      match: st('match', 'held', 'Facts match', 'Факты совпадают', 'Fakti sakrīt'),
      mismatch: st('mismatch', 'alert', 'Differs from what was agreed', 'Отличается от согласованного', 'Atšķiras no saskaņotā'),
      unknown: st('unknown', 'open', 'Not known: facts are missing', 'Неизвестно: не хватает фактов', 'Nav zināms: trūkst faktu'),
      // Nothing was done at the service, so there is no effect to compare.
      none: st('not_applicable', 'over', 'Nothing to check', 'Проверять нечего', 'Nav ko pārbaudīt'),
    },
    // The delivery of the receipt to the one who asked. It never changes what happened.
    // An acknowledgment says the receipt was received: it is never the word for a fact that was confirmed.
    delivery: {
      not_required: st('not_required', 'over', 'Not required', 'Не требуется', 'Nav vajadzīga'),
      pending: st('pending', 'open', 'Waiting to be sent', 'Ждёт отправки', 'Gaida nosūtīšanu'),
      sending: st('sending', 'open', 'Being sent', 'Отправляется', 'Tiek sūtīta'),
      retry_wait: st('retry_wait', 'open', 'Waiting to retry', 'Ждёт повтора', 'Gaida atkārtojumu'),
      acknowledged: st('acknowledged', 'held', 'Acknowledged', 'Получена', 'Saņemta'),
      sent_unconfirmed: st('sent_unconfirmed', 'open', 'Sent, not acknowledged', 'Отправлена, ответа о получении нет', 'Nosūtīta, atbildes par saņemšanu nav'),
      dead_letter: st('dead_letter', 'alert', 'Not delivered', 'Не доставлена', 'Nav piegādāta'),
    },
    group: {
      none: st('none', 'over', 'Not part of a group', 'Не входит в группу', 'Nav grupā'),
      partial: st('partial', 'alert', 'Partly done', 'Выполнена частично', 'Daļēji izpildīta'),
      pending: st('pending', 'open', 'Items still open', 'Есть незавершённые позиции', 'Ir nepabeigtas pozīcijas'),
      compensating: st('compensating', 'open', 'Being compensated', 'Идёт компенсация', 'Notiek kompensācija'),
      compensated: st('compensated', 'held', 'Compensated', 'Компенсирована', 'Kompensēta'),
      needs_attention: st('needs_attention', 'alert', 'Needs attention', 'Требует внимания', 'Jāpievērš uzmanība'),
      completed: st('completed', 'held', 'All items done', 'Все позиции выполнены', 'Visas pozīcijas izpildītas'),
      cancelled: st('cancelled', 'over', 'Canceled, nothing done', 'Отменена, ничего не сделано', 'Atcelta, nekas nav izdarīts'),
      rejected: st('rejected', 'over', 'Rejected whole, nothing done', 'Отклонена целиком, ничего не сделано', 'Noraidīta visa, nekas nav izdarīts'),
    },
    signature: {
      signed: st('signed', 'held', 'Signed', 'Подписана', 'Parakstīta'),
      pending: st('signature_pending', 'open', 'Not signed yet', 'Ещё не подписана', 'Vēl nav parakstīta'),
      legacy: st('legacy_unsigned', 'over', 'Imported, never signed', 'Импортирована, без подписи', 'Importēta, bez paraksta'),
      masked: st('masked', 'held', 'Masked copy, signed apart', 'Маскированная копия, подписана отдельно', 'Maskēta kopija, parakstīta atsevišķi'),
    },
    // Booking, payment and the ticket are three facts with three systems of record. Paying is not holding a ticket.
    stages: {
      booking: x('Booking', 'Бронирование', 'Rezervācija'),
      payment: x('Payment', 'Оплата', 'Maksājums'),
      ticket: x('Ticket issue', 'Выпуск билета', 'Biļetes izdošana'),
      cancellation: x('Cancellation', 'Отмена', 'Atcelšana'),
      refund: x('Refund', 'Возврат', 'Atmaksa'),
      record: {
        booking: x('Linnet Air reservations', 'Система бронирования Linnet Air', 'Linnet Air rezervāciju sistēma'),
        payment: x('Linnet Air payments', 'Платёжная система Linnet Air', 'Linnet Air maksājumu sistēma'),
        ticket: x('Linnet Air ticketing', 'Система выпуска билетов Linnet Air', 'Linnet Air biļešu sistēma'),
      },
      held: st('held', 'held', 'Seat held', 'Место удержано', 'Vieta rezervēta'),
      paid: st('paid', 'held', 'Charge confirmed', 'Списание подтверждено', 'Maksājums apstiprināts'),
      issued: st('issued', 'held', 'Ticket issued', 'Билет выпущен', 'Biļete izdota'),
      not_issued: st('not_issued', 'open', 'Ticket not issued yet', 'Билет ещё не выпущен', 'Biļete vēl nav izdota'),
      ticket_unknown: st('unknown', 'open', 'Not known: ticketing did not answer', 'Неизвестно: система билетов не ответила', 'Nav zināms: biļešu sistēma neatbildēja'),
      not_started: st('not_started', 'over', 'Not started', 'Не начато', 'Nav sākts'),
      refunded: st('refunded', 'held', 'Refund confirmed', 'Возврат подтверждён', 'Atmaksa apstiprināta'),
    },
    // The parties, each under the only name the other side knows.
    recipient: { name: airline.name, domain: airline.domain, local: airline.link },
    hotel: SITES.hotel,
    shop: SITES.shop,
    items: {
      flight: x('Flight Riga to Lisbon', 'Рейс Рига — Лиссабон', 'Lidojums Rīga–Lisabona'),
      hotel: x('Hotel Linden, 3 nights', 'Hotel Linden, 3 ночи', 'Hotel Linden, 3 naktis'),
      book: x('Lisbon guidebook', 'Путеводитель по Лиссабону', 'Lisabonas ceļvedis'),
    },
  };
};
export type Deal = ReturnType<typeof deal>;

// The four marks of a result for the head of a screen, in their fixed order.
export const axes = (d: Deal, of: { action: State; check: State; delivery: State; group?: State }): [string, Cell][] => [
  [d.axes.action, mark(of.action)],
  [d.axes.check, mark(of.check)],
  [d.axes.delivery, mark(of.delivery)],
  [d.axes.group, mark(of.group ?? d.group.none)],
];
