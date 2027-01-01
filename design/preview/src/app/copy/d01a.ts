// D01, the decision: an approval asked of a person, what was agreed beside what holds now, the refusal, and the request for new terms.
// A decision page is read in this order: how much and by when in the head, the choice, then the terms and the parties.
// Every name, amount, rate, card and moment is fictional.
import { AGREED, DELTA, NOW, SITES, agent, airline, money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Link, type Tone } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Frame, Say } from '../spec';
import { ORG, PEOPLE, frame as shell, noAnswer, standard as words, trace } from './common';
import { GRANT_LEFT, GRANT_SPENT, HOTEL_LIMIT, IDS, ITEMS, SHOP_ORDER, deal, mark } from './deal';
import { STAFF } from './ops';

type Rows = [string, Cell | Cell[]][];
type Line = Extract<Block, { kind: 'compare' }>['rows'][number];
type Mark = [string, Cell];
// One way forward of a decision: its button and the sentence that says what follows.
type Way = [link: Link, says: string];

// The person is signed in on every page of the decision.
const frame: Frame = { signed: true };
const mono = (text: string): Cell => ({ text, code: true });
const ring = (text: string, tone: Tone): Cell => ({ text, tone });
// What the airline's own record shows after the write: the approved total and 7.00 EUR more.
const OBSERVED = NOW.total + DELTA;
// The three orders of the trip, as agreed and as they stand now.
const TRIP = { agreed: AGREED.total + ITEMS.hotel + ITEMS.book, now: ITEMS.flight + ITEMS.hotel + ITEMS.book };
// The operations of the decisions that are not about the first flight, shared with their results in d01b.ts.
export const OPS = { stay: 'op_6j3t9p2v', card: 'op_4m9d1x7q', post: 'op_8w3r6k2n', newOffer: 'op_6c2p9v4h', sender: 'op_9d4y6t1k' };
// The domain an offer came from that nobody has confirmed.
const UNKNOWN_DOMAIN = 'linnetair-booking.example';

const kit = (locale: Locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const sh = shell(locale);
  const air = d.recipient.name;
  const m = (minor: number) => money(minor, locale);
  const day = (hm: string) => x(`29 Dec 2026, ${hm} EET`, `29 декабря 2026, ${hm} EET`, `2026. gada 29. decembrī, ${hm} EET`);
  const t = {
    // The head of a decision carries the whole amount.
    flight: (sum: string) => x(`Flight at ${air}: ${sum} in total`, `Рейс ${air}: всего ${sum}`, `${air} lidojums: kopā ${sum}`),
    domain: x('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'),
    person: x('Person', 'Человек', 'Persona'),
    atlas: x(`${agent.name}, installation Laptop`, `${agent.name}, установка «Ноутбук»`, `${agent.name}, instalācija „Klēpjdators“`),
    basis: x('Basis', 'Основание', 'Pamats'),
    once: x('One-time permission', 'Разовое разрешение', 'Vienreizēja atļauja'),
    offer: x('Offer', 'Предложение', 'Piedāvājums'),
    revision: x('Revision', 'Версия условий', 'Noteikumu versija'),
    deadline: x('Decide by', 'Решить до', 'Lēmuma termiņš'),
    left: x('Time left', 'Осталось времени', 'Atlikušais laiks'),
    decision: x('Decision', 'Решение', 'Lēmums'),
    charged: x('Charged', 'Списано', 'Iekasēts'),
    sent: x(`Sent to ${air}`, `Отправлено в ${air}`, `Nosūtīts uz ${air}`),
    nothing: x('Nothing', 'Ничего', 'Nekas'),
    notKnown: x('Not known', 'Неизвестно', 'Nav zināms'),
    notReceived: x('Not received', 'Не получено', 'Nav saņemts'),
    noFree: x('No free cancellation', 'Бесплатной отмены нет', 'Bezmaksas atcelšanas nav'),
    recorded: x('Recorded', 'Записано', 'Ierakstīts'),
    price: x('Price', 'Цена', 'Cena'),
    stay: x('Stay', 'Проживание', 'Uzturēšanās'),
    source: x('Source', 'Источник', 'Avots'),
    operation: x('Operation', 'Операция', 'Operācija'),
    rates: x(`Rate table of ${air}`, `Таблица курсов ${air}`, `${air} kursu tabula`),
    same: x('Agreed and now', 'Согласовано и сейчас', 'Saskaņots un tagad'),
    verdict: x('Comparison', 'Сравнение условий', 'Noteikumu salīdzinājums'),
    compare: x('Compare the terms', 'Сравнить условия', 'Salīdzināt noteikumus'),
    trace: x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'),
    refuse: x('Refuse', 'Отказаться', 'Atteikties'),
    // The columns of a comparison made before the person agreed to anything.
    offered: x('Offered', 'Предложено', 'Piedāvāts'),
    offeredNow: x('Offered and now', 'Предложено и сейчас', 'Piedāvāts un tagad'),
    until: x('Not known until the server answers', 'Неизвестно, пока сервер не ответит', 'Nav zināms, kamēr serveris neatbild'),
    known: x('as last known, 14:10 EET', 'по данным на 14:10 EET', 'pēc ziņām plkst. 14:10 EET'),
    // Said beside every refusal: it is the one final action taken with one press.
    refused: x(
      `Final: a refusal cannot be undone. Nothing is carried out or charged, and ${agent.name} is told.`,
      `Окончательно: отказ нельзя отменить. Ничего не выполняется и не списывается, ${agent.name} узнаёт об отказе.`,
      `Galīgi: atteikumu nevar atsaukt. Nekas netiek izpildīts un nekas netiek iekasēts, un ${agent.name} par to uzzina.`,
    ),
    final: x('Final: a refusal cannot be undone.', 'Окончательно: отказ нельзя отменить.', 'Galīgi: atteikumu nevar atsaukt.'),
    opens: x(
      'Shows every term, agreed beside now. Nothing is approved by opening it.',
      'Показывает каждое условие: согласованное рядом с нынешним. Открытие ничего не одобряет.',
      'Rāda katru noteikumu: saskaņoto blakus pašreizējam. Atvēršana neko neapstiprina.',
    ),
    other: x('Ask for new terms', 'Запросить новые условия', 'Lūgt jaunus noteikumus'),
    otherSays: x(
      `Nothing is approved. You confirm on the next page, and ${agent.name} then asks ${air} for a new offer.`,
      `Ничего не одобряется. Вы подтверждаете на следующей странице, и ${agent.name} просит у ${air} новое предложение.`,
      `Nekas netiek apstiprināts. Jūs apstiprināt nākamajā lapā, un ${agent.name} lūdz ${air} jaunu piedāvājumu.`,
    ),
    back: x('Back to the decision', 'Назад к решению', 'Atpakaļ pie lēmuma'),
    history: x('Open the history', 'Открыть историю', 'Atvērt vēsturi'),
    facts: x('Open the facts', 'Открыть факты', 'Atvērt faktus'),
    receipt: x('Open the receipt', 'Открыть квитанцию', 'Atvērt kvīti'),
    home: x('Go to Home', 'На главную', 'Uz sākumu'),
    expired: x('The offer expired', 'Срок предложения истёк', 'Piedāvājuma termiņš beidzās'),
    lapse: x('When the time runs out', 'Когда время выйдет', 'Kad laiks beidzas'),
    lapses: x('The offer expires. Nothing is submitted for you.', 'Предложение истекает. За вас ничего не отправляется.', 'Piedāvājums beidzas. Jūsu vietā nekas netiek nosūtīts.'),
  };
  // Who receives the order, for whom, and the only name that recipient has for the agent.
  const who = (name: string, domain: string, local: string): Rows => [
    [d.c.labels.recipient, [name, mono(domain), ring(t.domain, 'held')]],
    [t.person, PEOPLE.owner],
    [d.c.labels.agent, t.atlas],
    [x(`${name} knows ${agent.name} as`, `${name} знает ${agent.name} как`, `${name} pazīst ${agent.name} kā`), mono(local)],
  ];
  const here = who(air, d.recipient.domain, d.recipient.local);
  // The parties, then what the decision rests on and what silence does. The environment stands in the head.
  const party = (basis: Cell | Cell[], rows: Rows = here): Rows => [...rows, [t.basis, basis], [t.lapse, t.lapses]];
  // The head of a decision: by when, with the time left only on a page that stands at a named minute, and the environment.
  const due = (left?: string): Mark => [t.deadline, left ? { text: d.at.decideBy, note: left } : d.at.decideBy];
  const env: Mark = [sh.envLabel, sh.env.test];
  const pick = (...ways: Way[]): Block => ({ kind: 'choices', items: ways.map(([link, says]) => ({ link, says })) });
  const rev = (n: number, shown: string) => x(`${n}, shown ${shown}`, `${n}, показана ${shown}`, `${n}., rādīta ${shown}`);
  // The one terms block of an approval: what it buys, each part of the amount, the cancellation terms, and the way to the comparison.
  const terms = (r: typeof NOW, shown: string, link?: Cell): Rows => [
    [d.c.labels.flight, d.route],
    [d.c.labels.departs, d.flight.departs],
    [d.c.terms.passenger, [d.c.termValues.passenger, d.c.termValues.baggage]],
    [d.c.terms.cancellation, { text: d.flight.cancellation, part: true }],
    [d.c.terms.fare, m(r.fare)],
    [d.c.terms.fee, m(r.fee)],
    [d.c.terms.total, { text: m(r.total), now: true }],
    [t.revision, rev(r.revision, shown)],
    ...(link ? ([[t.verdict, link]] as Rows) : []),
  ];
  const compare = (caption: string, rows: Line[], sum = true, cols: [string, string] = [d.c.labels.agreed, d.c.labels.now], same = d.c.labels.unchanged): Block => ({ kind: 'compare', caption, cols, same, rows, sum });
  // The terms of the flight, one to a row. The fee is the only one that changed between revision 1 and revision 2.
  const flight = {
    same: [
      { term: d.c.labels.flight, both: d.route },
      { term: d.c.labels.departs, both: d.flight.departs },
      { term: d.c.terms.passenger, both: d.c.termValues.passenger },
      { term: d.c.terms.baggage, both: d.c.termValues.baggage },
    ] as Line[],
    cancel: { term: d.c.terms.cancellation, both: d.flight.cancellation } as Line,
    fare: { term: d.c.terms.fare, both: m(NOW.fare) } as Line,
    fee: { term: d.c.terms.fee, a: m(AGREED.fee), b: m(NOW.fee), changed: true, why: d.flight.feeReason } as Line,
    total: { term: d.c.terms.total, a: d.agreed, b: d.now, changed: true, why: x(`${d.delta} because of the fee`, `${d.delta} из-за сбора`, `${d.delta} maksas dēļ`) } as Line,
  };
  // The shop raised shipping before a decision was taken, so the first terms were asked for and never agreed to.
  const asked = x('Asked for', 'Запрошено', 'Pieprasīts');
  const order = d.shopOrder;
  const shipping = x('Shipping', 'Доставка товара', 'Preces piegāde');
  const shopTerms = {
    cols: [asked, d.c.labels.now] as [string, string],
    marks: [[asked, order.total], [d.c.labels.now, { text: order.totalNow, note: order.delta, now: true }]] as Mark[],
    same: [
      { term: x('Item', 'Товар', 'Prece'), both: order.item },
      { term: x('Arrives by', 'Прибудет до', 'Piegādās līdz'), both: order.arrives },
      { term: t.price, both: m(SHOP_ORDER.price) },
    ] as Line[],
    moved: [
      { term: shipping, a: m(SHOP_ORDER.shipping), b: m(SHOP_ORDER.shippingNow), changed: true, why: x('Raised by the shop at 14:06 EET', 'Повышено магазином в 14:06 EET', 'Veikals paaugstināja 14:06 EET') },
      { term: d.c.terms.total, a: order.total, b: order.totalNow, changed: true, why: x(`${order.delta} because of shipping`, `${order.delta} из-за доставки`, `${order.delta} piegādes dēļ`) },
    ] as Line[],
  };
  // The two totals of the flight for a head: the agreed one, and the present one with the difference beside it.
  const totals: Mark[] = [
    [d.c.labels.agreed, d.agreed],
    [d.c.labels.now, { text: d.now, note: d.delta, now: true }],
  ];
  return { x, d, t, m, order, shipping, shopTerms, air, who, here, party, due, env, pick, rev, terms, compare, flight, totals, day };
};

const approve: AppBuild = (state, locale, w) => {
  const { x, d, t, m, air, who, here, party, due, env, pick, rev, terms, compare, flight, totals, day, order, shipping, shopTerms } = kit(locale);
  const sh = shell(locale);
  const hotel = d.hotel;
  const forum = SITES.forum;
  const limit = m(airline.limit);
  const stay = m(ITEMS.hotel);
  const yes = (total: string) =>
    x(
      `${air} is asked to book the seat and charge ${total} once. If a term has changed by then, nothing is charged and you are asked again.`,
      `${air} получает запрос забронировать место и один раз списать ${total}. Если к этому моменту условие изменится, списания не будет и вас спросят снова.`,
      `${air} saņem lūgumu rezervēt vietu un vienreiz iekasēt ${total}. Ja līdz tam kāds noteikums mainīsies, nekas netiks iekasēts un jums jautās vēlreiz.`,
    );
  // The refusal stands beside every approval, with the sentence that says it is final.
  const no = (says = t.refused, kind?: Link['kind']): Way => [w.link('deny', t.refuse, kind), says];
  const cmp = (): Cell => ({ text: t.compare, href: w.to('diff') });
  const review = (): Way => [w.link('review-changes', d.c.actions.review), t.opens];
  const other = (): Way => [w.link('request-change', t.other), t.otherSays];
  const trip = x('Trip', 'Поездка', 'Ceļojums');
  // The page is reached from trips in different states, so it says nothing about the two other items.
  const oneOf = x('One of its three items. Each item has its own decision.', 'Одна из трёх её позиций. По каждой своё решение.', 'Viena no trim tā pozīcijām. Par katru ir savs lēmums.');
  const first = x('First approval', 'Первое одобрение', 'Pirmais apstiprinājums');
  const second = x('Second approval', 'Второе одобрение', 'Otrais apstiprinājums');
  const second2 = x(`Revision 2, ${d.now}`, `Версия условий 2, ${d.now}`, `2. noteikumu versija, ${d.now}`);
  const approvers = x(
    `${PEOPLE.curator}, administrator, or ${PEOPLE.admin}, owner of ${ORG.name}`,
    `${PEOPLE.curator}, администратор, или ${PEOPLE.admin}, владелец ${ORG.name}`,
    `${PEOPLE.curator}, administratore, vai ${PEOPLE.admin}, ${ORG.name} īpašnieks`,
  );
  const grantNever = x(`The grant for flights up to ${limit} never covers a changed price.`, `Поручение на рейсы до ${limit} никогда не покрывает изменённую цену.`, `Pilnvarojums lidojumiem līdz ${limit} nekad neaptver mainītu cenu.`);
  // A term changed after the person agreed: the same page for a price, a cancellation term and an audience.
  const changed = (title: string, lead: string, marks: Mark[], caption: string, lines: Line[], rows: Rows, figure: Block[] = [], cols?: [string, string]): AppSpec => ({
    title,
    frame,
    lead,
    marks: [...marks, env],
    blocks: [pick(review(), no()), ...figure, compare(caption, lines, false, cols), { kind: 'facts', rows }],
  });
  // The page is older than its limit, or the connection is gone: the deadline stands, the time left is not claimed, approval is not offered.
  const aged = (title: string, said: string, text: string, when: string, ways: Way[]): AppSpec => ({
    title,
    frame,
    top: [{ kind: 'notice', alert: true, title: said, text }],
    marks: [due(), [t.left, ring(when, 'open')], env],
    blocks: [
      pick(...ways),
      { kind: 'facts', rows: [[x('Last read from the source', 'Последнее чтение у источника', 'Pēdējoreiz nolasīts no avota'), d.at.offered], ...terms(AGREED, d.at.offered)] },
      { kind: 'facts', rows: party(t.once) },
    ],
  });
  // The page after a decision that is not about the flight: it names what was decided, and what the service did stays open until it answers.
  const recorded = (title: string, lead: string, decision: Cell | Cell[], when: string, rows: Rows, events?: Record<string, string>): AppSpec => ({
    title,
    frame,
    lead,
    blocks: [{ kind: 'facts', rows: [[t.decision, decision], [t.recorded, when], ...rows, [sh.envLabel, sh.env.test]] }],
    acts: { home: { text: t.home, kind: 'quiet' } },
    events,
  });
  // The order at the shop of the forum, asked for on the first terms or on the new revision.
  const shopAsk = (total: string, ship: number, lead: string, more: Rows = []): AppSpec => ({
    title: x(`Test order at ${order.name}: ${total} in total`, `Тестовый заказ в ${order.name}: всего ${total}`, `Testa pasūtījums veikalā ${order.name}: kopā ${total}`),
    frame,
    lead,
    marks: [due(d.at.left), env],
    blocks: [
      pick(
        [
          w.link('approve', d.approve(total)),
          x(
            `${order.name} is asked to place the order and take ${total} as a test payment, once. If a term has changed by then, nothing is charged and you are asked again.`,
            `${order.name} получает запрос один раз оформить заказ и списать ${total} тестовым платежом. Если к этому моменту условие изменится, списания не будет и вас спросят снова.`,
            `${order.name} saņem lūgumu vienreiz noformēt pasūtījumu un iekasēt ${total} ar testa maksājumu. Ja līdz tam kāds noteikums mainīsies, nekas netiks iekasēts un jums jautās vēlreiz.`,
          ),
        ],
        no(
          x(
            `${t.final} Nothing is ordered or charged, and ${agent.name} is told. Your grant and the connection stay as they are.`,
            `${t.final} Ничего не заказывается и не списывается, ${agent.name} узнаёт об отказе. Ваше поручение и подключение остаются как есть.`,
            `${t.final} Nekas netiek pasūtīts un nekas netiek iekasēts, un ${agent.name} par to uzzina. Jūsu pilnvarojums un savienojums paliek, kā ir.`,
          ),
        ),
      ),
      {
        kind: 'facts',
        rows: [
          [x('Item', 'Товар', 'Prece'), order.item],
          [x('Arrives by', 'Прибудет до', 'Piegādās līdz'), order.arrives],
          [t.price, m(SHOP_ORDER.price)],
          [shipping, m(ship)],
          [d.c.terms.total, { text: total, note: x('test payment', 'тестовый платёж', 'testa maksājums'), now: true }],
          ...more,
          [x('Your grant', 'Ваше поручение', 'Jūsu pilnvarojums'), order.grant],
        ],
      },
      { kind: 'facts', rows: party(t.once, who(order.name, order.domain, order.link)) },
    ],
  });
  const shopRecorded = (total: string, events: Record<string, string>): AppSpec =>
    recorded(
      x('Your approval of the order is recorded', 'Ваше одобрение заказа записано', 'Jūsu pasūtījuma apstiprinājums ir ierakstīts'),
      x(
        `${order.name} is asked to place the test order once. Its answer has not come yet, so the order has no number.`,
        `${order.name} получает запрос один раз оформить тестовый заказ. Ответа пока нет, поэтому номера у заказа ещё нет.`,
        `${order.name} saņem lūgumu vienreiz noformēt testa pasūtījumu. Atbildes vēl nav, tāpēc pasūtījumam vēl nav numura.`,
      ),
      [order.item, total],
      d.at.decided,
      [[d.c.labels.recipient, [order.name, mono(order.domain)]], [t.operation, mono(SHOP_ORDER.operation)], [t.charged, ring(t.notKnown, 'open')]],
      events,
    );
  const states: Record<string, () => AppSpec> = {
    'one-time': () => ({
      title: t.flight(d.agreed),
      frame,
      lead: x(
        `${agent.name} asks to book this flight for you, once. Your standing grant has only ${m(GRANT_LEFT)} left, so the booking needs your decision.`,
        `${agent.name} просит один раз забронировать для вас этот рейс. В вашем поручении осталось только ${m(GRANT_LEFT)}, поэтому нужно ваше решение.`,
        `${agent.name} lūdz vienreiz rezervēt jums šo lidojumu. Jūsu pilnvarojumā atlicis tikai ${m(GRANT_LEFT)}, tāpēc vajadzīgs jūsu lēmums.`,
      ),
      // This page stands at 14:03 EET, before the fee rose.
      marks: [due(x('37 minutes left', 'осталось 37 минут', 'atlikušas 37 minūtes')), env],
      blocks: [
        pick([w.link('approve', d.approve(d.agreed)), yes(d.agreed)], no(), other()),
        { kind: 'facts', rows: terms(AGREED, d.at.offered, cmp()) },
        { kind: 'facts', rows: party(t.once) },
        { kind: 'acts', links: [w.link('details', t.facts), w.link('history', t.history)] },
      ],
      events: { revised: x(`${air} sent revision 2`, `${air} прислала версию условий 2`, `${air}: 2. noteikumu versija`), expired: t.expired },
    }),
    'standing-grant': () => ({
      title: x(`Standing grant: flights up to ${limit}`, `Поручение: рейсы до ${limit}`, `Pilnvarojums: lidojumi līdz ${limit}`),
      frame,
      lead: x(
        `${agent.name} asks to book flights at ${air} without asking you each time. Only this decision creates a grant: a one-time approval never does.`,
        `${agent.name} просит разрешить бронировать рейсы в ${air}, не спрашивая вас каждый раз. Поручение создаёт только это решение: разовое одобрение его не создаёт никогда.`,
        `${agent.name} lūdz atļaut rezervēt lidojumus pie ${air}, nejautājot jums katru reizi. Pilnvarojumu rada tikai šis lēmums: vienreizējs apstiprinājums to nerada nekad.`,
      ),
      marks: [
        [x('Limit', 'Лимит', 'Limits'), x(`${limit} for the whole period`, `${limit} на весь срок`, `${limit} visam termiņam`)],
        [x('Period', 'Срок', 'Termiņš'), x('29 Dec 2026 to 28 Feb 2027', 'С 29 декабря 2026 по 28 февраля 2027', 'No 2026. gada 29. decembra līdz 2027. gada 28. februārim')],
        due(),
        env,
      ],
      blocks: [
        pick(
          [
            w.link('approve-grant', x(`Allow up to ${limit}`, `Разрешить до ${limit}`, `Atļaut līdz ${limit}`)),
            x(
              `Until 28 Feb 2027 ${agent.name} may book flights at ${air} within ${limit} without asking you. You can revoke the grant at any time.`,
              `До 28 февраля 2027 ${agent.name} может бронировать рейсы в ${air} в пределах ${limit}, не спрашивая вас. Поручение можно отозвать в любой момент.`,
              `Līdz 2027. gada 28. februārim ${agent.name} drīkst rezervēt lidojumus pie ${air} ${limit} robežās, jums nejautājot. Pilnvarojumu var atsaukt jebkurā brīdī.`,
            ),
          ],
          no(
            x(
              `${t.final} No grant is created and nothing is booked, and ${agent.name} is told.`,
              `${t.final} Поручение не создаётся, ничего не бронируется, ${agent.name} узнаёт об отказе.`,
              `${t.final} Pilnvarojums netiek izveidots, nekas netiek rezervēts, un ${agent.name} par to uzzina.`,
            ),
          ),
          [
            w.link('edit-limits', x('Change the limits', 'Изменить лимиты', 'Mainīt limitus')),
            x('Set a lower limit or an earlier end first. Nothing is created by opening it.', 'Сначала задайте меньший лимит или более ранний срок. Открытие ничего не создаёт.', 'Vispirms iestatiet mazāku limitu vai agrāku termiņu. Atvēršana neko nerada.'),
          ],
        ),
        {
          kind: 'facts',
          rows: [
            [x('What it allows', 'Что оно разрешает', 'Ko tas atļauj'), x(`Booking flights at ${air}, each without a question to you`, `Бронировать рейсы в ${air}, каждый раз без вопроса к вам`, `Rezervēt lidojumus pie ${air}, katru reizi jums nejautājot`)],
            [
              x('Ends', 'Заканчивается', 'Beidzas'),
              x('28 Feb 2027. After that every booking needs your decision.', '28 февраля 2027. После этого каждая бронь требует вашего решения.', '2027. gada 28. februārī. Pēc tam katrai rezervācijai vajadzīgs jūsu lēmums.'),
            ],
            [
              x('Never covered', 'Никогда не покрывает', 'Nekad neaptver'),
              x('A price or a term that changed after the offer was shown', 'Цену или условие, изменившиеся после показа предложения', 'Cenu vai noteikumu, kas mainījies pēc piedāvājuma parādīšanas'),
            ],
            [x('Booked or charged now', 'Забронировано или списано сейчас', 'Tagad rezervēts vai iekasēts'), t.nothing],
            ...here,
            [t.basis, x('A standing grant, created by this decision', 'Поручение, создаётся этим решением', 'Pilnvarojums, ko rada šis lēmums')],
          ],
        },
      ],
    }),
    'changed-fee': () => ({
      ...changed(
        x('The flight price rose before payment', 'Цена рейса выросла до оплаты', 'Lidojuma cena pieauga pirms maksājuma'),
        x(
          `You agreed to ${d.agreed}. ${air} now asks ${d.now}, so that consent is void and nothing was charged. The new total needs a new decision.`,
          `Вы согласились на ${d.agreed}. ${air} теперь просит ${d.now}, поэтому то согласие недействительно и ничего не списано. Новый итог требует нового решения.`,
          `Jūs piekritāt ${d.agreed}. ${air} tagad prasa ${d.now}, tāpēc tā piekrišana vairs nav spēkā un nekas nav iekasēts. Jaunajai kopsummai vajadzīgs jauns lēmums.`,
        ),
        [...totals, due()],
        x('What changed in the flight, agreed and now', 'Что изменилось в условиях рейса: согласовано и сейчас', 'Kas mainījās lidojuma noteikumos: saskaņots un tagad'),
        [flight.fee, flight.total],
        [...party([x('None in force: the consent to revision 1 is void', 'Не действует: согласие с версией условий 1 недействительно', 'Nav spēkā: piekrišana 1. noteikumu versijai ir zaudējusi spēku'), grantNever]), [trip, oneOf], [t.charged, t.nothing]],
        [{ kind: 'terms' }],
      ),
      events: { 'signed-out': x('The session ended', 'Сеанс завершился', 'Sesija beidzās') },
    }),
    'changed-nonprice': () =>
      changed(
        x('Free cancellation was removed', 'Бесплатная отмена убрана', 'Bezmaksas atcelšana ir noņemta'),
        x(
          `${hotel.name} still asks ${stay}, but canceling is no longer free. That is a material change: your consent is void, and nothing was reserved or charged.`,
          `${hotel.name} по-прежнему просит ${stay}, но отмена больше не бесплатная. Это существенное изменение: ваше согласие недействительно, ничего не забронировано и не списано.`,
          `${hotel.name} joprojām prasa ${stay}, taču atcelšana vairs nav bez maksas. Tā ir būtiska izmaiņa: jūsu piekrišana vairs nav spēkā, nekas nav rezervēts un nekas nav iekasēts.`,
        ),
        [
          [t.price, { text: stay, note: x('as agreed', 'как согласовано', 'kā saskaņots') }],
          [d.c.terms.cancellation, ring(x('Changed: no longer free', 'Изменилось: больше не бесплатная', 'Mainīts: vairs nav bez maksas'), 'alert')],
          due(),
        ],
        x(`What changed in the stay at ${hotel.name}, agreed and now`, `Что изменилось в условиях проживания в ${hotel.name}: согласовано и сейчас`, `Kas mainījās uzturēšanās noteikumos ${hotel.name}: saskaņots un tagad`),
        [
          {
            term: d.c.terms.cancellation,
            a: d.flight.cancellation,
            b: t.noFree,
            changed: true,
            why: x(`${hotel.name} removed free cancellation after you agreed`, `${hotel.name} убрал бесплатную отмену после вашего согласия`, `${hotel.name} noņēma bezmaksas atcelšanu pēc jūsu piekrišanas`),
          },
          { term: t.price, both: stay },
        ],
        [
          ...party(
            x(
              `None in force. The grant limit is ${m(HOTEL_LIMIT)} and the price is under it, but a changed term is never covered.`,
              `Не действует. Лимит поручения ${m(HOTEL_LIMIT)}, цена в его пределах, но изменённое условие оно не покрывает никогда.`,
              `Nav spēkā. Pilnvarojuma limits ir ${m(HOTEL_LIMIT)}, un cena ir tā robežās, taču mainītu noteikumu tas neaptver nekad.`,
            ),
            who(hotel.name, hotel.domain, hotel.link),
          ),
          [t.stay, d.items.hotel],
          [x('Reserved or charged', 'Забронировано или списано', 'Rezervēts vai iekasēts'), t.nothing],
        ],
      ),
    'changed-audience': () =>
      changed(
        x('The audience of the post changed', 'Аудитория публикации изменилась', 'Ieraksta auditorija mainījās'),
        x(
          `You agreed to a post that only members of ${forum.name} can read. It would now be public, so that consent is void and nothing was published.`,
          `Вы согласились на публикацию, которую читают только участники ${forum.name}. Теперь она стала бы общедоступной, поэтому то согласие недействительно и ничего не опубликовано.`,
          `Jūs piekritāt ierakstam, ko var lasīt tikai ${forum.name} dalībnieki. Tagad tas būtu publisks, tāpēc tā piekrišana vairs nav spēkā un nekas nav publicēts.`,
        ),
        [
          [x('Audience, agreed', 'Аудитория, согласовано', 'Auditorija, saskaņots'), x('Members only', 'Только участники', 'Tikai dalībnieki')],
          [x('Audience, now', 'Аудитория, сейчас', 'Auditorija, tagad'), ring(x('Public: anyone, without signing in', 'Общедоступно: любой, без входа', 'Publiska: ikviens, bez pierakstīšanās'), 'alert')],
          due(),
        ],
        x(`What changed in the post at ${forum.name}, agreed and now`, `Что изменилось в условиях публикации в ${forum.name}: согласовано и сейчас`, `Kas mainījās ieraksta noteikumos ${forum.name}: saskaņots un tagad`),
        [
          {
            term: x('Audience', 'Аудитория', 'Auditorija'),
            a: x('Members only', 'Только участники', 'Tikai dalībnieki'),
            b: x('Public: anyone, without signing in', 'Общедоступно: любой, без входа', 'Publiska: ikviens, bez pierakstīšanās'),
            changed: true,
            why: x(`${forum.name} opened this section to the public after you agreed`, `${forum.name} открыл этот раздел для всех после вашего согласия`, `${forum.name} atvēra šo sadaļu visiem pēc jūsu piekrišanas`),
          },
          { term: x('What is asked', 'Что запрошено', 'Kas tiek lūgts'), both: x('Publish one post', 'Опубликовать одну запись', 'Publicēt vienu ierakstu') },
        ],
        [
          ...party(x('None in force: the consent to the earlier audience is void', 'Не действует: согласие с прежней аудиторией недействительно', 'Nav spēkā: piekrišana iepriekšējai auditorijai ir zaudējusi spēku'), who(forum.name, forum.domain, forum.link)),
          [x('Published', 'Опубликовано', 'Publicēts'), t.nothing],
        ],
      ),
    'revised-while-reading': () => ({
      title: x('Revision 1 was replaced', 'Версия условий 1 заменена', '1. noteikumu versija ir aizstāta'),
      frame,
      lead: x('This page still shows revision 1, the one you were reading.', 'На странице по-прежнему показана версия условий 1: её вы читали.', 'Šajā lapā joprojām ir 1. noteikumu versija, ko jūs lasījāt.'),
      marks: [due(), env],
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x(`${air} sent revision 2: ${d.now}`, `${air} прислала версию условий 2: ${d.now}`, `${air} atsūtīja 2. noteikumu versiju: ${d.now}`),
          text: x(
            'Revision 1 can no longer be approved, so its approval is not offered. Nothing was approved or charged, and your place on this page was kept.',
            'Версию 1 больше нельзя одобрить, поэтому одобрение не предлагается. Ничего не одобрено и не списано, ваше место на странице сохранено.',
            '1. versiju vairs nevar apstiprināt, tāpēc apstiprināšana netiek piedāvāta. Nekas nav apstiprināts un nekas nav iekasēts, un jūsu vieta lapā ir saglabāta.',
          ),
        },
      ],
      blocks: [
        pick(
          [
            w.link('review-new', x('Review revision 2', 'Открыть версию 2', 'Skatīt 2. versiju')),
            x(
              'Opens the decision on revision 2 with its differences in view. Nothing is approved by opening it.',
              'Открывает решение по версии 2, отличия видны сразу. Открытие ничего не одобряет.',
              'Atver lēmumu par 2. versiju ar redzamām atšķirībām. Atvēršana neko neapstiprina.',
            ),
          ],
          no(),
        ),
        { kind: 'facts', rows: [[x('State of revision 1', 'Состояние версии 1', '1. versijas stāvoklis'), ring(x('Replaced by revision 2', 'Заменена версией 2', 'Aizstāta ar 2. versiju'), 'over')], ...terms(AGREED, d.at.offered)] },
        { kind: 'facts', rows: party(t.once) },
      ],
    }),
    'new-revision': () => ({
      title: x(`Flight at ${air}: now ${d.now}`, `Рейс ${air}: теперь ${d.now}`, `${air} lidojums: tagad ${d.now}`),
      frame,
      lead: x(
        'Revision 2 replaces revision 1. Nothing was charged under revision 1, and your decision applies to revision 2 only.',
        'Версия условий 2 заменяет версию 1. По версии 1 ничего не списано, и ваше решение относится только к версии 2.',
        '2. noteikumu versija aizstāj 1. versiju. Par 1. versiju nekas nav iekasēts, un jūsu lēmums attiecas tikai uz 2. versiju.',
      ),
      marks: [...totals, due(d.at.left), env],
      blocks: [
        pick([w.link('approve-new', d.approve(d.now)), yes(d.now)], no(), other()),
        compare(x('Terms of the flight, agreed and now', 'Условия рейса: согласовано и сейчас', 'Lidojuma noteikumi: saskaņots un tagad'), [...flight.same, flight.cancel, flight.fare, flight.fee, flight.total]),
        { kind: 'acts', links: [w.link('diff', x('Open the comparison', 'Открыть сравнение', 'Atvērt salīdzinājumu'))] },
        {
          kind: 'facts',
          rows: [
            ...party([t.once, grantNever]),
            [t.revision, rev(2, d.at.changed)],
            [trip, oneOf],
          ],
        },
      ],
    }),
    'missing-fact': () => ({
      title: x('A required fact is missing', 'Не хватает обязательного факта', 'Trūkst obligāta fakta'),
      frame,
      lead: x(
        `${air} did not send the cancellation terms of revision 2. The check is not known, so approval is not offered. Nothing was charged.`,
        `${air} не прислала условия отмены для версии 2. Проверка неизвестна, поэтому одобрение не предлагается. Ничего не списано.`,
        `${air} neatsūtīja 2. versijas atcelšanas noteikumus. Pārbaude nav zināma, tāpēc apstiprināšana netiek piedāvāta. Nekas nav iekasēts.`,
      ),
      marks: [[t.verdict, mark(d.check.unknown)], due(), env],
      blocks: [
        pick(
          [
            w.link('refresh-facts', x('Read the facts again', 'Запросить факты снова', 'Nolasīt faktus vēlreiz')),
            x(`Asks ${air} for the missing term. Nothing is approved and no order is sent.`, `Запрашивает у ${air} недостающее условие. Ничего не одобряется, заказ не отправляется.`, `Lūdz ${air} trūkstošo noteikumu. Nekas netiek apstiprināts, un pasūtījums netiek sūtīts.`),
          ],
          no(),
        ),
        {
          kind: 'facts',
          rows: [
            [d.c.terms.cancellation, ring(t.notReceived, 'open')],
            [
              x('Known difference', 'Известное отличие', 'Zināmā atšķirība'),
              [
                x(`${d.c.terms.fee}: agreed ${m(AGREED.fee)}, now ${m(NOW.fee)}`, `${d.c.terms.fee}: согласовано ${m(AGREED.fee)}, сейчас ${m(NOW.fee)}`, `${d.c.terms.fee}: saskaņots ${m(AGREED.fee)}, tagad ${m(NOW.fee)}`),
                x(`${d.c.terms.total}: agreed ${d.agreed}, now ${d.now}`, `${d.c.terms.total}: согласовано ${d.agreed}, сейчас ${d.now}`, `${d.c.terms.total}: saskaņots ${d.agreed}, tagad ${d.now}`),
              ],
            ],
            [x('Every term', 'Все условия', 'Visi noteikumi'), { text: x('Open the comparison', 'Открыть сравнение', 'Atvērt salīdzinājumu'), href: w.to('diff') }],
            [t.revision, rev(2, d.at.changed)],
          ],
        },
        { kind: 'facts', rows: party([t.once, grantNever]) },
      ],
    }),
    'rate-missing': () => ({
      title: x('The exchange rate is missing', 'Нет обменного курса', 'Trūkst valūtas kursa'),
      frame,
      lead: x(
        'There is no rate for 29 Dec 2026, the date this charge needs. An older rate is never used in its place, so approval is not offered. Nothing was charged.',
        'Курса на 29 декабря 2026, который нужен для этого списания, нет. Более старый курс вместо него не используется, поэтому одобрение не предлагается. Ничего не списано.',
        'Nav kursa 2026. gada 29. decembrim, kas vajadzīgs šim maksājumam. Vecāks kurss tā vietā netiek izmantots, tāpēc apstiprināšana netiek piedāvāta. Nekas nav iekasēts.',
      ),
      marks: [
        [x('Charge', 'Списание', 'Maksājums'), d.now],
        [x('Equivalent in USD', 'Эквивалент в USD', 'Ekvivalents USD'), ring(x('Not known: no rate for the date', 'Неизвестен: нет курса на дату', 'Nav zināms: nav kursa šim datumam'), 'open')],
        due(),
        env,
      ],
      blocks: [
        pick(
          [
            w.link('refresh-facts', x('Read the rate again', 'Запросить курс снова', 'Nolasīt kursu vēlreiz')),
            x(`Asks the source for the rate of that date. Nothing is approved and nothing is sent to ${air}.`, `Запрашивает у источника курс на эту дату. Ничего не одобряется и ничего не отправляется в ${air}.`, `Lūdz avotam šī datuma kursu. Nekas netiek apstiprināts, un uz ${air} nekas netiek sūtīts.`),
          ],
          no(),
        ),
        {
          kind: 'facts',
          rows: [
            [x('Shown to you in', 'Вам показывается в', 'Jums tiek rādīts'), 'USD'],
            [x('Rate needed', 'Нужен курс', 'Vajadzīgais kurss'), x('From EUR to USD, for 29 Dec 2026', 'Из EUR в USD на 29 декабря 2026', 'No EUR uz USD, 2026. gada 29. decembrim')],
            [t.source, t.rates],
          ],
        },
        { kind: 'facts', rows: party(t.once) },
      ],
    }),
    'display-currency': () => ({
      title: t.flight(d.now),
      frame,
      lead: x(
        `${air} charges in EUR. The amount in USD is shown for reading only: you authorize ${d.now}.`,
        `${air} списывает в EUR. Сумма в USD показана только для сведения: вы разрешаете ${d.now}.`,
        `${air} iekasē EUR. Summa USD ir rādīta tikai informācijai: jūs atļaujat ${d.now}.`,
      ),
      marks: [
        [x('You authorize', 'Вы разрешаете', 'Jūs atļaujat'), d.now],
        [x('Equivalent', 'Эквивалент', 'Ekvivalents'), { text: x('222.48\u00a0USD', '222,48\u00a0USD', '222,48\u00a0USD'), note: x('for reading only', 'только для сведения', 'tikai informācijai') }],
        due(d.at.left),
        env,
      ],
      blocks: [
        pick(
          [
            w.link('approve', d.approve(d.now)),
            x(
              `${air} is asked to book the seat and charge ${d.now} once. The amount in USD is not part of the approval and is not sent to ${air}.`,
              `${air} получает запрос забронировать место и один раз списать ${d.now}. Сумма в USD не входит в одобрение и в ${air} не отправляется.`,
              `${air} saņem lūgumu rezervēt vietu un vienreiz iekasēt ${d.now}. Summa USD nav apstiprinājuma daļa un uz ${air} netiek sūtīta.`,
            ),
          ],
          no(),
        ),
        {
          kind: 'facts',
          rows: [
            [x('Rate', 'Курс', 'Kurss'), x('1 EUR = 1.0800 USD', '1 EUR = 1,0800 USD', '1 EUR = 1,0800 USD')],
            [x('Direction', 'Направление', 'Virziens'), x('From EUR to USD', 'Из EUR в USD', 'No EUR uz USD')],
            [x('Rate date', 'Дата курса', 'Kursa datums'), x('29 Dec 2026', '29 декабря 2026', '2026. gada 29. decembris')],
            [t.source, [t.rates, { text: x('Open the rate facts', 'Открыть факты о курсе', 'Atvērt kursa faktus'), href: w.to('rate-details') }]],
          ],
        },
        { kind: 'facts', rows: terms(NOW, d.at.changed, cmp()) },
        { kind: 'facts', rows: party(t.once) },
      ],
    }),
    'budget-exceeded': () => ({
      title: t.flight(d.now),
      frame,
      lead: x(
        `The standing grant at ${air} has ${m(GRANT_LEFT)} left, so it cannot cover this order. Nothing was booked: the order needs a decision of yours.`,
        `В поручении для ${air} осталось ${m(GRANT_LEFT)}, поэтому оно не может покрыть этот заказ. Ничего не забронировано: заказу нужно ваше решение.`,
        `Pilnvarojumā pie ${air} atlicis ${m(GRANT_LEFT)}, tāpēc tas nevar segt šo pasūtījumu. Nekas nav rezervēts: pasūtījumam vajadzīgs jūsu lēmums.`,
      ),
      marks: [
        [x('Left in the grant', 'Осталось в поручении', 'Atlicis pilnvarojumā'), m(GRANT_LEFT)],
        [x('Short by', 'Не хватает', 'Pietrūkst'), m(NOW.total - GRANT_LEFT)],
        due(d.at.left),
        env,
      ],
      blocks: [
        pick(
          [
            w.link('approve-once', x(`Allow once: ${d.now}`, `Разрешить раз: ${d.now}`, `Atļaut reizi: ${d.now}`)),
            x(
              `A one-time permission for this booking only: ${air} is asked to charge ${d.now} once. The grant and its limit stay as they are.`,
              `Разовое разрешение только для этой брони: ${air} получает запрос один раз списать ${d.now}. Поручение и его лимит не меняются.`,
              `Vienreizēja atļauja tikai šai rezervācijai: ${air} saņem lūgumu vienreiz iekasēt ${d.now}. Pilnvarojums un tā limits nemainās.`,
            ),
          ],
          no(),
        ),
        {
          kind: 'facts',
          rows: [
            [
              x('Grant', 'Поручение', 'Pilnvarojums'),
              [x(`Flights up to ${limit} in total`, `Рейсы до ${limit} всего`, `Lidojumi līdz ${limit} kopā`), { text: x('Open the grant', 'Открыть поручение', 'Atvērt pilnvarojumu'), href: w.to('view-grant') }],
            ],
            [x('Used', 'Использовано', 'Izmantots'), m(GRANT_SPENT)],
            [x('This order', 'Этот заказ', 'Šis pasūtījums'), d.now],
          ],
        },
        { kind: 'facts', rows: terms(NOW, d.at.changed, cmp()) },
        { kind: 'facts', rows: party(x('One-time permission, if you allow it. The grant does not apply.', 'Разовое разрешение, если вы его дадите. Поручение не применяется.', 'Vienreizēja atļauja, ja to dosiet. Pilnvarojums netiek piemērots.')) },
      ],
    }),
    'two-person-first': () => ({
      title: t.flight(d.now),
      frame,
      lead: x(
        `${ORG.name} requires two different people to approve this booking. You are the first: nothing is sent until a second person approves.`,
        `${ORG.name} требует, чтобы эту бронь одобрили два разных человека. Вы первый из двух: пока не одобрит второй, ничего не отправляется.`,
        `${ORG.name} prasa, lai šo rezervāciju apstiprina divi dažādi cilvēki. Jūs esat pirmais: kamēr nav apstiprinājis otrs, nekas netiek sūtīts.`,
      ),
      marks: [[first, ring(x('Waits for you', 'Ждёт вас', 'Gaida jūs'), 'alert')], [second, x('Another person', 'Другой человек', 'Cits cilvēks')], due(d.at.left), env],
      blocks: [
        pick(
          [
            w.link('approve', d.approve(d.now)),
            x(
              `Your approval is recorded as the first of two. Nothing is sent to ${air} until a second person approves the same revision.`,
              `Ваше одобрение записывается как первое из двух. В ${air} ничего не отправляется, пока ту же версию условий не одобрит второй человек.`,
              `Jūsu apstiprinājums tiek ierakstīts kā pirmais no diviem. Uz ${air} nekas netiek sūtīts, kamēr to pašu noteikumu versiju nav apstiprinājis otrs cilvēks.`,
            ),
          ],
          no(
            x(
              `${t.final} One refusal is enough: nothing is booked or charged, and the second person is not asked.`,
              `${t.final} Одного отказа достаточно: ничего не бронируется и не списывается, второго человека не спрашивают.`,
              `${t.final} Pietiek ar vienu atteikumu: nekas netiek rezervēts un nekas netiek iekasēts, un otram cilvēkam netiek jautāts.`,
            ),
          ),
        ),
        { kind: 'facts', rows: terms(NOW, d.at.changed, cmp()) },
        { kind: 'facts', rows: [...party(t.once), [x('Who can give the second', 'Кто может дать второе', 'Kas var dot otro'), approvers]] },
      ],
    }),
    'two-person-waiting': () => ({
      title: x('Waiting for a second approval', 'Ждём второе одобрение', 'Gaida otro apstiprinājumu'),
      frame,
      lead: x(
        'Your approval is recorded. A second authorized person has to approve the same revision, and approving again yourself changes nothing.',
        'Ваше одобрение записано. Ту же версию условий должен одобрить второй уполномоченный человек, а ваше повторное одобрение ничего не изменит.',
        'Jūsu apstiprinājums ir ierakstīts. To pašu noteikumu versiju jāapstiprina otram pilnvarotam cilvēkam, un jūsu atkārtots apstiprinājums neko nemaina.',
      ),
      marks: [[first, { text: t.recorded, tone: 'held', note: d.at.decided }], [second, ring(x('Waited for', 'Ожидается', 'Tiek gaidīts'), 'open')], due(), env],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Who can give the second', 'Кто может дать второе', 'Kas var dot otro'), approvers],
            [x('They were told', 'Им сообщено', 'Viņiem paziņots'), d.at.decided],
            [t.offer, second2],
            [t.sent, t.nothing],
            [t.charged, t.nothing],
            [t.lapse, t.lapses],
          ],
        },
        pick([
          w.link('withdraw', x('Withdraw my approval', 'Отозвать моё одобрение', 'Atsaukt manu apstiprinājumu'), 'quiet'),
          x(
            'Takes your approval back before the second is given. Nothing was sent, so nothing has to be undone, and you can approve again before the deadline.',
            'Забирает ваше одобрение до того, как дано второе. Ничего не отправлено, поэтому отменять нечего, и до срока вы можете одобрить снова.',
            'Atsauc jūsu apstiprinājumu, pirms dots otrais. Nekas nav nosūtīts, tāpēc nav ko atcelt, un līdz termiņam varat apstiprināt vēlreiz.',
          ),
        ]),
        { kind: 'acts', links: [w.link('history', t.history)] },
      ],
      events: {
        'second-turn': x('The second person opens it', 'Второй человек открыл запрос', 'Otrs cilvēks to atver'),
        'second-approved': x('A second person approved', 'Второй человек одобрил бронь', 'Otrs cilvēks apstiprināja'),
        'second-denied': x('A second person refused', 'Второй человек отказался', 'Otrs cilvēks atteicās'),
      },
    }),
    'approval-withdrawn': () => ({
      title: x('You withdrew your approval', 'Вы отозвали своё одобрение', 'Jūs atsaucāt savu apstiprinājumu'),
      frame,
      lead: x(
        `Nothing was sent to ${air} and nothing was charged. The offer stays open until its deadline, and the second approvers were told that nothing waits for them.`,
        `В ${air} ничего не отправлено, и ничего не списано. Предложение остаётся открытым до своего срока, а вторым одобряющим сообщено, что их решения никто не ждёт.`,
        `Uz ${air} nekas nav nosūtīts, un nekas nav iekasēts. Piedāvājums paliek atvērts līdz termiņam, un otrajiem apstiprinātājiem paziņots, ka viņu lēmums netiek gaidīts.`,
      ),
      marks: [[first, { text: x('Withdrawn', 'Отозвано', 'Atsaukts'), tone: 'over', note: d.at.issued }], [second, x('No longer asked', 'Больше не запрашивается', 'Vairs netiek lūgts')], due(), env],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.offer, [second2, x('still open', 'ещё открыто', 'joprojām atvērts')]],
            [t.sent, t.nothing],
            [t.charged, t.nothing],
            [x('To approve after all', 'Если всё же одобрить', 'Ja tomēr apstiprināt'), x('Open the decision again: your approval is then the first of two once more', 'Откройте решение снова: ваше одобрение опять станет первым из двух', 'Atveriet lēmumu vēlreiz: jūsu apstiprinājums atkal būs pirmais no diviem')],
          ],
        },
      ],
      acts: { decide: { text: x('Open the decision', 'Открыть решение', 'Atvērt lēmumu'), kind: 'quiet' }, history: { text: t.history, kind: 'plain' } },
    }),
    'two-person-second': () => ({
      title: t.flight(d.now),
      frame: { signed: true, user: PEOPLE.curator },
      lead: x(
        `${PEOPLE.owner} gave the first approval. You are the second approver: with your approval the booking is sent.`,
        `Первое одобрение уже есть: ${PEOPLE.owner}. Ваше одобрение второе: после него бронь отправляется.`,
        `Pirmais apstiprinājums jau ir: ${PEOPLE.owner}. Jūsu apstiprinājums ir otrais: pēc tā rezervācija tiek nosūtīta.`,
      ),
      marks: [[first, { text: t.recorded, tone: 'held', note: `${PEOPLE.owner}, ${d.at.decided}` }], [second, ring(x('Waits for you', 'Ждёт вас', 'Gaida jūs'), 'alert')], due(), env],
      blocks: [
        pick(
          [
            w.link('approve', d.approve(d.now)),
            x(
              `Both approvals are then recorded, and ${air} is asked to book the seat and charge ${d.now} once.`,
              `После этого записаны оба одобрения, и ${air} получает запрос забронировать место и один раз списать ${d.now}.`,
              `Tad ir ierakstīti abi apstiprinājumi, un ${air} saņem lūgumu rezervēt vietu un vienreiz iekasēt ${d.now}.`,
            ),
          ],
          no(
            x(
              `${t.final} The booking is refused whatever the first approval was. Nothing is booked or charged.`,
              `${t.final} Бронь отклоняется, каким бы ни было первое одобрение. Ничего не бронируется и не списывается.`,
              `${t.final} Rezervācija tiek atteikta, lai kāds bija pirmais apstiprinājums. Nekas netiek rezervēts un nekas netiek iekasēts.`,
            ),
          ),
        ),
        { kind: 'facts', rows: terms(NOW, d.at.changed, cmp()) },
        { kind: 'facts', rows: [...party(t.once), [x('Approved first', 'Первое одобрение относится к', 'Pirmais apstiprinājums attiecas uz'), x('The same revision 2 that you see here', 'Той же версии условий 2, что показана здесь', 'To pašu 2. noteikumu versiju, kas redzama šeit')]] },
      ],
    }),
    'two-person-same-person': () => ({
      title: x('A second person must approve', 'Нужен второй человек', 'Vajadzīgs otrs cilvēks'),
      frame,
      lead: x(
        'You already gave the first approval of this revision. One person never gives both, so nothing was recorded now.',
        'Первое одобрение этой версии условий уже дали вы. Один человек никогда не даёт оба, поэтому сейчас ничего не записано.',
        'Šīs noteikumu versijas pirmo apstiprinājumu jau devāt jūs. Viens cilvēks nekad nedod abus, tāpēc tagad nekas nav ierakstīts.',
      ),
      marks: [[first, { text: t.recorded, tone: 'held', note: d.at.decided }], [second, ring(x('Waited for', 'Ожидается', 'Tiek gaidīts'), 'open')], due(), env],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Who can give the second', 'Кто может дать второе', 'Kas var dot otro'), approvers],
            [x('Recorded now', 'Записано сейчас', 'Ierakstīts tagad'), t.nothing],
            [t.offer, second2],
            [t.sent, t.nothing],
          ],
        },
      ],
      acts: { history: { text: t.history, kind: 'quiet' } },
    }),
    'step-up': () => ({
      title: x('Confirm that it is you', 'Подтвердите, что это вы', 'Apliecinājums, ka tas esat jūs'),
      frame,
      lead: x(
        `Approving ${d.agreed} at ${air} is a sensitive action, so you confirm it once more. Nothing is approved until you do.`,
        `Одобрение ${d.agreed} в ${air} относится к чувствительным действиям, поэтому вы подтверждаете его ещё раз. До этого ничего не одобрено.`,
        `${d.agreed} apstiprināšana pie ${air} ir sensitīva darbība, tāpēc jūs to apliecināt vēlreiz. Līdz tam nekas nav apstiprināts.`,
      ),
      marks: [due(), env],
      blocks: [
        {
          kind: 'form',
          action: w.to('confirm-factor'),
          submit: x(`Approve ${d.agreed}`, `Одобрить ${d.agreed}`, `Apstiprināt ${d.agreed}`),
          cancel: w.link('cancel', x('Cancel', 'Отменить', 'Atcelt'), 'quiet'),
          note: x(
            'There is no call, no voice code and no sound. Nothing is confirmed by waiting.',
            'Ни звонка, ни голосового кода, ни звукового сигнала нет. Ожидание ничего не подтверждает.',
            'Nav ne zvana, ne balss koda, ne skaņas signāla. Gaidīšana neko neapstiprina.',
          ),
          fields: [
            {
              name: 'factor',
              label: x('How to confirm', 'Как подтвердить', 'Kā apliecināt'),
              value: 'passkey',
              choices: [
                ['passkey', x('Passkey', 'Ключ доступа', 'Piekļuves atslēga'), x('This device asks for your fingerprint, your face or a PIN.', 'Это устройство попросит отпечаток пальца, лицо или ПИН-код.', 'Šī ierīce lūgs pirksta nospiedumu, seju vai PIN kodu.')],
                [
                  'code',
                  x('Recovery code, typed by hand', 'Код восстановления, вручную', 'Atkopšanas kods, ar roku'),
                  x('One of the codes you saved when you set up sign-in. Each works once. A field for the code opens when you choose this.', 'Один из кодов, которые вы сохранили при настройке входа. Каждый действует один раз. Поле для кода откроется, когда вы выберете этот способ.', 'Viens no kodiem, ko saglabājāt, iestatot pierakstīšanos. Katrs der vienreiz. Lauks kodam atveras, kad izvēlaties šo veidu.'),
                ],
              ],
            },
          ],
        },
        { kind: 'facts', rows: terms(AGREED, d.at.offered, cmp()) },
      ],
    }),
    'step-up-failed': () => ({
      title: x('Not confirmed', 'Не подтверждено', 'Nav apliecināts'),
      frame,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('The confirmation did not complete', 'Подтверждение не завершено', 'Apliecināšana netika pabeigta'),
          text: x(
            'The passkey prompt was closed, or the code did not match. Nothing was approved and nothing was sent.',
            'Окно ключа доступа было закрыто, либо код не совпал. Ничего не одобрено и ничего не отправлено.',
            'Piekļuves atslēgas logs tika aizvērts, vai kods nesakrita. Nekas nav apstiprināts un nekas nav nosūtīts.',
          ),
        },
      ],
      marks: [due(), env],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.decision, x('None recorded', 'Не записано', 'Nav ierakstīts')],
            [t.offer, x(`Still open, revision 1, ${d.agreed}`, `Ещё открыто, версия условий 1, ${d.agreed}`, `Joprojām atvērts, 1. noteikumu versija, ${d.agreed}`)],
            [x('Recovery codes', 'Коды восстановления', 'Atkopšanas kodi'), x('None was used up', 'Ни один не израсходован', 'Neviens nav izlietots')],
          ],
        },
      ],
      acts: { 'try-again': { text: x('Try again', 'Попробовать снова', 'Mēģināt vēlreiz'), kind: 'primary' }, cancel: { text: t.back, kind: 'plain' } },
    }),
    'exact-confirm': () => ({
      title: x(`Payment card at ${air}`, `Платёжная карта в ${air}`, `Maksājumu karte: ${air}`),
      frame,
      lead: x(
        `${agent.name} asks ${air} to charge another card from now on. A change of payment details is never covered by a grant or by an earlier approval.`,
        `${agent.name} просит ${air} списывать впредь с другой карты. Изменение платёжных данных никогда не покрывается поручением или прежним одобрением.`,
        `${agent.name} lūdz ${air} turpmāk iekasēt no citas kartes. Maksājumu datu maiņu nekad neaptver pilnvarojums vai agrāks apstiprinājums.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...here,
            [x('Card charged now', 'Карта сейчас', 'Pašreizējā karte'), x('Ending in 4417', 'Оканчивается на 4417', 'Beidzas ar 4417')],
            [x('Card asked for', 'Запрошенная карта', 'Lūgtā karte'), x('Ending in 9026', 'Оканчивается на 9026', 'Beidzas ar 9026')],
            [x('Booked or charged now', 'Забронировано или списано сейчас', 'Tagad rezervēts vai iekasēts'), t.nothing],
          ],
        },
      ],
      dialog: {
        title: x('Change the card to the one ending in 9026?', 'Сменить карту на ту, что оканчивается на 9026?', 'Mainīt karti uz to, kas beidzas ar 9026?'),
        text: x('This confirms exactly this change and nothing else.', 'Подтверждается именно это изменение и ничего больше.', 'Tiek apstiprināta tieši šī izmaiņa un nekas cits.'),
        ends: [
          [x('Card ending in 4417', 'Карта на 4417', 'Karte ar 4417'), x(`No longer charged by ${air}`, `${air} больше с неё не списывает`, `${air} no tās vairs neiekasē`)],
          [x('Card ending in 9026', 'Карта на 9026', 'Karte ar 9026'), x(`Charged for later bookings of ${d.recipient.local}`, `С неё списываются следующие брони ${d.recipient.local}`, `No tās tiek iekasēts par nākamajām ${d.recipient.local} rezervācijām`)],
          [x('Grant and its limit', 'Поручение и его лимит', 'Pilnvarojums un tā limits'), x('Not changed', 'Не меняются', 'Nemainās')],
          [x('Bookings', 'Брони', 'Rezervācijas'), x('None is made, nothing is charged', 'Не создаются, ничего не списывается', 'Netiek veidotas, nekas netiek iekasēts')],
        ],
      },
      acts: {
        'confirm-exact': {
          text: x('Change the card', 'Сменить карту', 'Mainīt karti'),
          kind: 'ink',
          says: x(`${air} is told to charge the card ending in 9026 from now on.`, `${air} получает указание впредь списывать с карты на 9026.`, `${air} saņem norādi turpmāk iekasēt no kartes ar 9026.`),
        },
        deny: {
          text: t.refuse,
          focus: true,
          says: x(`${t.final} The card stays as it is, and ${agent.name} is told.`, `${t.final} Карта остаётся прежней, ${agent.name} узнаёт об отказе.`, `${t.final} Karte paliek tā pati, un ${agent.name} par to uzzina.`),
        },
      },
    }),
    irreversible: () => ({
      title: x(`Stay at ${hotel.name}: ${stay} in total`, `Проживание в ${hotel.name}: всего ${stay}`, `Uzturēšanās ${hotel.name}: kopā ${stay}`),
      frame,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('This charge cannot be returned', 'Это списание нельзя вернуть', 'Šo maksājumu nevar atgūt'),
          text: x(
            `There is no free cancellation. Once ${hotel.name} charges ${stay}, canceling the stay returns nothing.`,
            `Бесплатной отмены нет. После того как ${hotel.name} спишет ${stay}, отмена проживания ничего не вернёт.`,
            `Bezmaksas atcelšanas nav. Kad ${hotel.name} būs iekasējis ${stay}, uzturēšanās atcelšana neko neatgriezīs.`,
          ),
        },
      ],
      marks: [due(), env],
      blocks: [
        pick(
          [
            w.link('approve', d.approve(stay)),
            x(
              `${hotel.name} is asked to reserve 3 nights and charge ${stay} once. Canceling later does not bring the money back.`,
              `${hotel.name} получает запрос забронировать 3 ночи и один раз списать ${stay}. Последующая отмена деньги не вернёт.`,
              `${hotel.name} saņem lūgumu rezervēt 3 naktis un vienreiz iekasēt ${stay}. Vēlāka atcelšana naudu neatgriezīs.`,
            ),
          ],
          no(),
        ),
        {
          kind: 'facts',
          rows: [
            [t.stay, d.items.hotel],
            [d.c.terms.cancellation, x('Not free: the full price is kept', 'Не бесплатная: удерживается полная цена', 'Nav bez maksas: tiek paturēta pilna cena')],
            [d.c.terms.total, [stay, x('no separate fees', 'без отдельных сборов', 'bez atsevišķām maksām')]],
            [x('Repeats', 'Повторяется', 'Atkārtojas'), x('No. One charge, once.', 'Нет. Одно списание, один раз.', 'Nē. Viens maksājums, vienreiz.')],
            [t.verdict, cmp()],
          ],
        },
        { kind: 'facts', rows: party(t.once, who(hotel.name, hotel.domain, hotel.link)) },
      ],
    }),
    'partial-consent': () => ({
      title: x('Consent to a partial result', 'Согласие на частичный результат', 'Piekrišana daļējam rezultātam'),
      frame,
      lead: x(
        'The trip is three independent orders, and no one can promise that all of them succeed. This consent is separate: approving an amount never includes it.',
        'Поездка состоит из трёх независимых заказов, и никто не может обещать, что удадутся все. Это согласие отдельное: одобрение суммы его никогда не включает.',
        'Ceļojums ir trīs neatkarīgi pasūtījumi, un neviens nevar apsolīt, ka izdosies visi. Šī piekrišana ir atsevišķa: summas apstiprināšana to nekad neietver.',
      ),
      marks: [[x('Three orders', 'Три заказа', 'Trīs pasūtījumi'), m(TRIP.agreed)], due(), env],
      blocks: [
        pick(
          [
            w.link('allow-partial', x('Allow a partial result', 'Разрешить частично', 'Atļaut daļēju rezultātu')),
            x(
              'Each order runs on its own. What succeeds stays, with its own receipt. What cannot be carried out is reported, and is never replaced or repeated.',
              'Каждый заказ выполняется отдельно. Удавшееся остаётся, со своей квитанцией. О невыполнимом сообщается, оно не заменяется и не повторяется.',
              'Katrs pasūtījums tiek izpildīts atsevišķi. Izdevušais paliek, ar savu kvīti. Par neizpildāmo tiek paziņots, tas netiek aizstāts un netiek atkārtots.',
            ),
          ],
          no(
            x(
              `${t.final} Nothing is ordered at any of the three providers, and ${agent.name} is told.`,
              `${t.final} Ни у одного из трёх поставщиков ничего не заказывается, ${agent.name} узнаёт об отказе.`,
              `${t.final} Ne pie viena no trim piegādātājiem nekas netiek pasūtīts, un ${agent.name} par to uzzina.`,
            ),
          ),
        ),
        {
          kind: 'table',
          caption: x('3 independent orders, as they were offered', '3 независимых заказа, как они предложены', '3 neatkarīgi pasūtījumi, kā tie piedāvāti'),
          head: [x('Order', 'Заказ', 'Pasūtījums'), x('Provider', 'Поставщик', 'Piegādātājs'), d.c.terms.cancellation, x('Amount', 'Сумма', 'Summa')],
          num: [3],
          rows: [
            { cells: [d.items.flight, air, d.flight.cancellation, m(AGREED.total)] },
            { cells: [d.items.hotel, hotel.name, d.flight.cancellation, m(ITEMS.hotel)] },
            { cells: [d.items.book, d.shop.name, x('Free until dispatch', 'Бесплатно до отправки', 'Bez maksas līdz nosūtīšanai'), m(ITEMS.book)] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Without this consent', 'Без этого согласия', 'Bez šīs piekrišanas'), x('No order of the group starts', 'Не начинается ни один заказ группы', 'Nesākas neviens grupas pasūtījums')],
            [t.verdict, { text: x('Compare with the offer', 'Сравнить с предложением', 'Salīdzināt ar piedāvājumu'), href: w.to('diff') }],
            [d.axes.group, mono(IDS.group)],
            [d.c.labels.agent, t.atlas],
          ],
        },
      ],
    }),
    'all-or-none-unavailable': () => ({
      title: x('All or nothing is not possible', 'Режим «всё или ничего» недоступен', '„Viss vai nekas“ nav iespējams'),
      frame,
      lead: x(
        `${air}, ${hotel.name} and ${d.shop.name} are independent providers, so nobody can guarantee that all three orders succeed or none does. The group was rejected before anything was reserved or charged.`,
        `${air}, ${hotel.name} и ${d.shop.name} независимы друг от друга, поэтому никто не может гарантировать, что удадутся все три заказа либо ни один. Группа отклонена до того, как что-либо было забронировано или списано.`,
        `${air}, ${hotel.name} un ${d.shop.name} ir neatkarīgi piegādātāji, tāpēc neviens nevar garantēt, ka izdosies visi trīs pasūtījumi vai neviens. Grupa tika noraidīta, pirms kaut kas tika rezervēts vai iekasēts.`,
      ),
      marks: [due(), env],
      blocks: [
        pick(
          [
            w.link('choose-partial', x('Choose partial handling', 'Выбрать частичный режим', 'Izvēlēties daļēju režīmu')),
            x('Opens the question of a partial result. Nothing starts before you answer it.', 'Открывает вопрос о частичном результате. Пока вы не ответите, ничего не начинается.', 'Atver jautājumu par daļēju rezultātu. Kamēr neatbildat, nekas nesākas.'),
          ],
          no(
            x(
              `${t.final} The group stays rejected and nothing is ordered, and ${agent.name} is told.`,
              `${t.final} Группа остаётся отклонённой, ничего не заказывается, ${agent.name} узнаёт об отказе.`,
              `${t.final} Grupa paliek noraidīta, nekas netiek pasūtīts, un ${agent.name} par to uzzina.`,
            ),
          ),
        ),
        {
          kind: 'facts',
          rows: [
            [d.axes.group, [mono(IDS.group), mark(d.group.rejected)]],
            [x('Reserved', 'Забронировано', 'Rezervēts'), t.nothing],
            [t.charged, t.nothing],
            [
              x('What is possible', 'Что возможно', 'Kas ir iespējams'),
              x('Three orders that run on their own, after you consent to a partial result', 'Три заказа, каждый сам по себе, после вашего согласия на частичный результат', 'Trīs pasūtījumi, katrs pats par sevi, pēc jūsu piekrišanas daļējam rezultātam'),
            ],
          ],
        },
      ],
    }),
    compensation: () => ({
      title: x(`Refund of ${m(DELTA)} from ${air}`, `Возврат ${m(DELTA)} от ${air}`, `Atmaksa ${m(DELTA)} no ${air}`),
      frame,
      lead: x(
        `${air} charged ${m(OBSERVED)} where you approved ${d.now}, and offers to return the difference. The refund is a separate operation with its own decision: the original stays as it happened.`,
        `${air} списала ${m(OBSERVED)}, хотя вы одобрили ${d.now}, и предлагает вернуть разницу. Возврат оформляется отдельной операцией со своим решением: исходная остаётся такой, какой была.`,
        `${air} iekasēja ${m(OBSERVED)}, lai gan jūs apstiprinājāt ${d.now}, un piedāvā atmaksāt starpību. Atmaksa ir atsevišķa operācija ar savu lēmumu: sākotnējā paliek tāda, kāda notika.`,
      ),
      marks: [[x('Charged', 'Списано', 'Iekasēts'), m(OBSERVED)], [x('You approved', 'Вы одобрили', 'Jūs apstiprinājāt'), d.now], [x('Refund offered', 'Предложен возврат', 'Piedāvātā atmaksa'), m(DELTA)], [t.deadline, x('30 Dec 2026, 14:20 EET', '30 декабря 2026, 14:20 EET', '2026. gada 30. decembrī, 14:20 EET')], env],
      blocks: [
        pick(
          [
            w.link('approve-compensation', x('Accept the refund', `Принять возврат ${m(DELTA)}`, `Pieņemt atmaksu ${m(DELTA)}`)),
            x(
              `${air} is asked to return ${m(DELTA)}. The refund gets its own result and its own receipt, linked to the original operation.`,
              `${air} получает запрос вернуть ${m(DELTA)}. У возврата свой результат и своя квитанция, связанные с исходной операцией.`,
              `${air} saņem lūgumu atmaksāt ${m(DELTA)}. Atmaksai ir savs rezultāts un sava kvīts, kas saistīti ar sākotnējo operāciju.`,
            ),
          ],
          no(
            x(
              `${t.final} No refund is asked for. The booking, the difference and your right to a dispute stay as they are.`,
              `${t.final} Возврат не запрашивается. Бронь, расхождение и ваше право на спор остаются как есть.`,
              `${t.final} Atmaksa netiek lūgta. Rezervācija, atšķirība un jūsu tiesības uz strīdu paliek, kā ir.`,
            ),
          ),
        ),
        {
          kind: 'facts',
          rows: [
            [t.operation, mono(IDS.refund)],
            [x('Refund', 'Возврат', 'Atmaksa'), [m(DELTA), x('to the payment method that was charged', 'на тот же способ оплаты', 'uz to pašu maksāšanas līdzekli')]],
            [
              x('Compensates', 'Компенсирует', 'Kompensē'),
              [mono(IDS.operation), { text: x('Open the original', 'Открыть исходную', 'Atvērt sākotnējo'), href: w.to('original') }],
            ],
            [
              x('Does not change', 'Не меняет', 'Nemaina'),
              x('The booking, the original receipt and your right to a dispute', 'Бронь, исходную квитанцию и ваше право на спор', 'Rezervāciju, sākotnējo kvīti un jūsu tiesības uz strīdu'),
            ],
            ...here,
          ],
        },
      ],
    }),
    'unverified-recipient': () => ({
      title: x('The recipient is not confirmed', 'Получатель не подтверждён', 'Saņēmējs nav apstiprināts'),
      frame,
      lead: x(
        `The offer names ${air}, but it came from a domain that nobody has confirmed. Approval is not offered: you can refuse the offer or look at the facts first.`,
        `В предложении названа ${air}, но оно пришло с домена, который никто не подтвердил. Одобрение не предлагается: вы можете отказаться или сначала посмотреть факты.`,
        `Piedāvājumā nosaukts ${air}, taču tas nāca no domēna, ko neviens nav apstiprinājis. Apstiprināšana netiek piedāvāta: varat atteikties vai vispirms apskatīt faktus.`,
      ),
      marks: [[d.c.labels.recipient, ring(x('Domain not confirmed', 'Домен не подтверждён', 'Domēns nav apstiprināts'), 'alert')], [x('Asked', 'Запрошено', 'Lūgts'), `${d.what}, ${d.now}`], due(), env],
      blocks: [
        pick(
          no(
            x(
              `${t.final} Nothing is sent to this domain, and ${agent.name} is told.`,
              `${t.final} На этот домен ничего не отправляется, ${agent.name} узнаёт об отказе.`,
              `${t.final} Uz šo domēnu nekas netiek sūtīts, un ${agent.name} par to uzzina.`,
            ),
            'quiet',
          ),
          [
            w.link('details', t.facts, 'plain'),
            x('Shows what was checked about this domain and when. Nothing is approved by opening it.', 'Показывает, что и когда проверялось по этому домену. Открытие ничего не одобряет.', 'Rāda, kas un kad par šo domēnu pārbaudīts. Atvēršana neko neapstiprina.'),
          ],
        ),
        {
          kind: 'facts',
          rows: [
            [x('Calls itself', 'Называет себя', 'Sauc sevi par'), [air, mono(UNKNOWN_DOMAIN)]],
            [x(`Confirmed domain of ${air}`, `Подтверждённый домен ${air}`, `${air} apstiprinātais domēns`), mono(d.recipient.domain)],
            [t.person, PEOPLE.owner],
            [d.c.labels.agent, t.atlas],
            [
              x('Known to this domain as', 'Этому домену известен как', 'Šim domēnam zināms kā'),
              x(`No name: ${agent.name} has no connection with it`, `Имени нет: у ${agent.name} нет с ним подключения`, `Vārda nav: ${agent.name} ar to nav savienojuma`),
            ],
            [x('Sent to this domain', 'Отправлено на этот домен', 'Nosūtīts uz šo domēnu'), t.nothing],
          ],
        },
      ],
    }),
    'expiring-soon': () => ({
      title: t.flight(d.now),
      frame,
      lead: x(
        'When the time runs out the offer ends. Nothing is submitted for you, and nothing is booked.',
        'Когда время выйдет, предложение закончится. За вас ничего не отправится, и ничего не будет забронировано.',
        'Kad laiks beigsies, piedāvājums beigsies. Jūsu vietā nekas netiks nosūtīts, un nekas netiks rezervēts.',
      ),
      marks: [[t.left, ring(x('2 minutes left', 'Осталось 2 минуты', 'Atlikušas 2 minūtes'), 'alert')], due(), env],
      blocks: [
        pick(
          [
            w.link('approve', d.approve(d.now)),
            x(`2 minutes left. ${yes(d.now)}`, `Осталось 2 минуты. ${yes(d.now)}`, `Atlikušas 2 minūtes. ${yes(d.now)}`),
          ],
          no(),
        ),
        { kind: 'facts', rows: terms(NOW, d.at.changed, cmp()) },
        { kind: 'facts', rows: party(t.once) },
      ],
      events: { expired: t.expired },
    }),
    expired: () => ({
      title: t.expired,
      frame,
      lead: x(
        'The offer ended without a decision, so approval is no longer offered. Nothing was booked and nothing was charged.',
        'Предложение закончилось без решения, поэтому одобрение больше не предлагается. Ничего не забронировано и не списано.',
        'Piedāvājums beidzās bez lēmuma, tāpēc apstiprināšana vairs netiek piedāvāta. Nekas nav rezervēts un nekas nav iekasēts.',
      ),
      marks: [[d.axes.action, mark(d.action.expired)], [x('Expired', 'Истекло', 'Beidzās'), d.at.decideBy], env],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [d.c.labels.recipient, [air, mono(d.recipient.domain)]],
            [t.offer, [mono(IDS.offer), second2]],
            [t.decision, x('None was given, and none was made for you', 'Не принято, и за вас его никто не принял', 'Nav pieņemts, un jūsu vietā to neviens nepieņēma')],
            [t.charged, t.nothing],
          ],
        },
      ],
      acts: { 'request-new-terms': { text: t.other, kind: 'primary' }, dismiss: { text: t.home, kind: 'plain' } },
      events: { 'in-time': x('Other branch: asked in time', 'Другая ветка: запрос до срока', 'Cits zars: lūgts laikus') },
    }),
    submitting: () => ({
      title: x('Recording your decision', 'Записываем ваше решение', 'Ieraksta jūsu lēmumu'),
      frame,
      lead: x(
        `Your approval of the flight at ${air} is on its way to the server. It covers the revision and the total you saw on the button, and is recorded once.`,
        `Ваше одобрение рейса ${air} отправляется на сервер. Оно относится к той версии условий и тому итогу, что были на кнопке, и записывается один раз.`,
        `Jūsu ${air} lidojuma apstiprinājums tiek sūtīts uz serveri. Tas attiecas uz to noteikumu versiju un kopsummu, ko redzējāt uz pogas, un tiek ierakstīts vienreiz.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.decision, x('Approval of the flight, once', 'Одобрение рейса, один раз', 'Lidojuma apstiprinājums, vienreiz')],
            [t.offer, [mono(IDS.offer), air]],
            [t.recorded, ring(t.until, 'open')],
            [t.sent, ring(t.until, 'open')],
          ],
        },
        { kind: 'busy', text: x('Waiting for the server to answer.', 'Ждём ответ сервера.', 'Gaida servera atbildi.'), rows: 1 },
      ],
      events: {
        recorded: x('Revision 2 was recorded', 'Записано одобрение версии 2', 'Ierakstīta 2. versija'),
        'recorded-first': x('Revision 1 was recorded', 'Записано одобрение версии 1', 'Ierakstīta 1. versija'),
        conflict: x('The offer changed earlier', 'Предложение изменилось раньше', 'Piedāvājums mainījās agrāk'),
        'network-lost': x('The connection was lost', 'Соединение пропало', 'Savienojums pazuda'),
      },
    }),
    'public-post': () => ({
      title: x('Publish the post for anyone to read?', 'Опубликовать запись для всех?', 'Publicēt ierakstu visiem?'),
      frame,
      lead: x(
        `${agent.name} asks to publish one post at ${forum.name}. The section is public now, so your consent to members only is void.`,
        `${agent.name} просит опубликовать одну запись в ${forum.name}. Раздел теперь общедоступен, поэтому согласие на показ только участникам недействительно.`,
        `${agent.name} lūdz publicēt vienu ierakstu ${forum.name}. Sadaļa tagad ir publiska, tāpēc piekrišana rādīšanai tikai dalībniekiem vairs nav spēkā.`,
      ),
      marks: [[x('Audience', 'Аудитория', 'Auditorija'), { text: x('Public: anyone, without signing in', 'Общедоступно: любой, без входа', 'Publiska: ikviens, bez pierakstīšanās'), now: true }], due(), env],
      blocks: [
        pick(
          [
            w.link('approve', x('Approve the public post', 'Одобрить общую публикацию', 'Apstiprināt publisko ierakstu')),
            x(
              `${forum.name} is asked to publish the post once. Search engines and people without an account can then read it.`,
              `${forum.name} получает запрос один раз опубликовать запись. После этого её прочтут поисковые системы и люди без учётной записи.`,
              `${forum.name} saņem lūgumu vienreiz publicēt ierakstu. Pēc tam to varēs lasīt meklētājprogrammas un cilvēki bez konta.`,
            ),
          ],
          no(
            x(
              `${t.final} Nothing is published, and ${agent.name} is told.`,
              `${t.final} Ничего не публикуется, ${agent.name} узнаёт об отказе.`,
              `${t.final} Nekas netiek publicēts, un ${agent.name} par to uzzina.`,
            ),
          ),
        ),
        { kind: 'facts', rows: [[t.verdict, cmp()], ...party(t.once, who(forum.name, forum.domain, forum.link))] },
      ],
    }),
    'shop-order': () =>
      shopAsk(
        order.total,
        SHOP_ORDER.shipping,
        x(
          `${agent.name} asks to order one item for you, once. ${order.name} wants the owner to confirm the first order of an agent, even within your grant.`,
          `${agent.name} просит один раз заказать для вас один товар. ${order.name} требует, чтобы первый заказ агента подтвердил владелец, даже в пределах вашего поручения.`,
          `${agent.name} lūdz vienreiz pasūtīt jums vienu preci. ${order.name} prasa, lai aģenta pirmo pasūtījumu apstiprina īpašnieks, arī jūsu pilnvarojuma robežās.`,
        ),
      ),
    'shop-changed': () =>
      changed(
        x('Shipping rose before the order was sent', 'Доставка подорожала до отправки заказа', 'Piegāde sadārdzinājās pirms nosūtīšanas'),
        x(
          `${agent.name} asked for ${order.total}. ${order.name} now asks ${order.totalNow}, so the first terms are no longer offered. Nothing was ordered or charged.`,
          `${agent.name} запросил ${order.total}. ${order.name} теперь просит ${order.totalNow}, поэтому первые условия больше не предлагаются. Ничего не заказано и не списано.`,
          `${agent.name} pieprasīja ${order.total}. ${order.name} tagad prasa ${order.totalNow}, tāpēc pirmie noteikumi vairs netiek piedāvāti. Nekas nav pasūtīts un nekas nav iekasēts.`,
        ),
        [...shopTerms.marks, due()],
        x('What changed in the order, asked for and now', 'Что изменилось в заказе: запрошено и сейчас', 'Kas mainījās pasūtījumā: pieprasīts un tagad'),
        shopTerms.moved,
        [...party(x('None: no revision was approved', 'Нет: ни одна версия условий не одобрена', 'Nav: neviena noteikumu versija nav apstiprināta'), who(order.name, order.domain, order.link)), [t.charged, t.nothing]],
        [],
        shopTerms.cols,
      ),
    'shop-new-revision': () =>
      shopAsk(
        order.totalNow,
        SHOP_ORDER.shippingNow,
        x(
          'Revision 2 replaces revision 1. Nothing was ordered or charged under revision 1, and your decision applies to revision 2 only.',
          'Версия условий 2 заменяет версию 1. По версии 1 ничего не заказано и не списано, и ваше решение относится только к версии 2.',
          '2. noteikumu versija aizstāj 1. versiju. Pēc 1. versijas nekas nav pasūtīts un iekasēts, un jūsu lēmums attiecas tikai uz 2. versiju.',
        ),
        [
          [t.revision, rev(2, d.at.changed)],
          [t.verdict, cmp()],
        ],
      ),
    'recorded-shop': () => shopRecorded(order.total, { placed: x('The shop placed the order', 'Магазин оформил заказ', 'Veikals noformēja pasūtījumu') }),
    'recorded-shop-new': () => shopRecorded(order.totalNow, { placed: x('The shop placed the order', 'Магазин оформил заказ', 'Veikals noformēja pasūtījumu') }),
    'recorded-hotel': () =>
      recorded(
        x('Your approval of the stay is recorded', 'Ваше одобрение проживания записано', 'Jūsu uzturēšanās apstiprinājums ierakstīts'),
        x(
          `${hotel.name} is asked to reserve 3 nights and charge ${stay} once. Its answer has not come yet.`,
          `${hotel.name} получает запрос забронировать 3 ночи и один раз списать ${stay}. Ответа пока нет.`,
          `${hotel.name} saņem lūgumu rezervēt 3 naktis un vienreiz iekasēt ${stay}. Atbildes vēl nav.`,
        ),
        x(`Approval of ${stay} without free cancellation`, `Одобрено: ${stay} без бесплатной отмены`, `Apstiprināts: ${stay} bez bezmaksas atcelšanas`),
        day('14:08'),
        [[d.c.labels.recipient, [hotel.name, mono(hotel.domain)]], [t.operation, mono(OPS.stay)], [t.charged, ring(t.notKnown, 'open')]],
        { booked: x('The hotel booked the stay', 'Отель забронировал номер', 'Viesnīca rezervēja numuru') },
      ),
    'recorded-grant': () =>
      recorded(
        x('Your standing grant is recorded', 'Ваше поручение записано', 'Jūsu pilnvarojums ir ierakstīts'),
        x(
          `${agent.name} may now book flights at ${air} within ${limit} until 28 Feb 2027 without asking you. Nothing was booked by this decision.`,
          `Теперь ${agent.name} может до 28 февраля 2027 бронировать рейсы в ${air} в пределах ${limit}, не спрашивая вас. Само решение ничего не забронировало.`,
          `Tagad ${agent.name} līdz 2027. gada 28. februārim drīkst rezervēt lidojumus pie ${air} ${limit} robežās, jums nejautājot. Pats lēmums neko nerezervēja.`,
        ),
        x(`Standing grant: flights up to ${limit}`, `Поручение: рейсы до ${limit}`, `Pilnvarojums: lidojumi līdz ${limit}`),
        day('10:05'),
        [[x('Reference', 'Номер', 'Numurs'), mono('grt_3p8v1t')], [t.charged, t.nothing], [x('To end it', 'Чтобы прекратить', 'Lai izbeigtu'), x('Revoke it at any time from Access', 'Отзовите его в любой момент в разделе «Доступ»', 'Atsauciet to jebkurā brīdī sadaļā „Piekļuve“')]],
        { used: x('A first booking was made', 'По нему сделана первая бронь', 'Veikta pirmā rezervācija') },
      ),
    'recorded-partial': () =>
      recorded(
        x('Your consent to a partial result is recorded', 'Ваше согласие на частичный результат записано', 'Jūsu piekrišana daļējam rezultātam ierakstīta'),
        x(
          'The three orders start, each on its own. What each provider did is not known yet.',
          'Три заказа начинаются, каждый сам по себе. Что сделал каждый поставщик, пока неизвестно.',
          'Trīs pasūtījumi sākas, katrs pats par sevi. Ko izdarīja katrs piegādātājs, vēl nav zināms.',
        ),
        x(`Partial result allowed, three orders for ${m(TRIP.agreed)}`, `Частичный результат разрешён, три заказа на ${m(TRIP.agreed)}`, `Daļējs rezultāts atļauts, trīs pasūtījumi par ${m(TRIP.agreed)}`),
        d.at.agreed,
        [[d.axes.group, mono(IDS.group)], [t.charged, ring(t.notKnown, 'open')]],
        { ran: x('Two orders are done, one waits', 'Два заказа готовы, один ждёт', 'Divi pasūtījumi gatavi, viens gaida') },
      ),
    'recorded-refund': () =>
      recorded(
        x('You accepted the refund', 'Вы приняли возврат', 'Jūs pieņēmāt atmaksu'),
        x(
          `${air} is asked to return ${m(DELTA)}. The money is not back yet, and the booking stays as it is.`,
          `${air} получает запрос вернуть ${m(DELTA)}. Деньги ещё не вернулись, бронь остаётся как есть.`,
          `${air} saņem lūgumu atmaksāt ${m(DELTA)}. Nauda vēl nav atgriezta, un rezervācija paliek, kā ir.`,
        ),
        x(`Refund of ${m(DELTA)}, once`, `Возврат ${m(DELTA)}, один раз`, `Atmaksa ${m(DELTA)}, vienreiz`),
        day('14:50'),
        [[t.operation, mono(IDS.refund)], [x('Compensates', 'Компенсирует', 'Kompensē'), mono(IDS.operation)], [x('Refunded', 'Возвращено', 'Atmaksāts'), ring(x('Not confirmed yet', 'Ещё не подтверждено', 'Vēl nav apstiprināts'), 'open')]],
        { accepted: x('The airline accepted the refund', 'Авиакомпания приняла возврат', 'Aviokompānija pieņēma atmaksu') },
      ),
    'recorded-card': () =>
      recorded(
        x('Your change of the card is recorded', 'Ваша смена карты записана', 'Jūsu kartes maiņa ir ierakstīta'),
        x(
          `${air} is told to charge the card ending in 9026 from now on. It has not confirmed the change yet.`,
          `${air} получает указание впредь списывать с карты на 9026. Смену она пока не подтвердила.`,
          `${air} saņem norādi turpmāk iekasēt no kartes ar 9026. Maiņu tā vēl nav apstiprinājusi.`,
        ),
        x('Card ending in 9026 in place of 4417', 'Карта на 9026 вместо карты на 4417', 'Karte ar 9026 kartes ar 4417 vietā'),
        d.at.decided,
        [[d.c.labels.recipient, [air, mono(d.recipient.domain)]], [t.operation, mono(OPS.card)], [x('Until it confirms', 'Пока не подтвердит', 'Līdz tā apstiprina'), x('The card ending in 4417 may still be charged', 'Списание ещё возможно с карты на 4417', 'Vēl var tikt iekasēts no kartes ar 4417')]],
        { changed: x('The airline changed the card', 'Авиакомпания сменила карту', 'Aviokompānija nomainīja karti') },
      ),
    'recorded-post': () =>
      recorded(
        x('Your approval of the post is recorded', 'Ваше одобрение публикации записано', 'Jūsu ieraksta apstiprinājums ir ierakstīts'),
        x(
          `${forum.name} is asked to publish the post once, for anyone to read. Its answer has not come yet.`,
          `${forum.name} получает запрос один раз опубликовать запись для всех. Ответа пока нет.`,
          `${forum.name} saņem lūgumu vienreiz publicēt ierakstu visiem. Atbildes vēl nav.`,
        ),
        x('One public post', 'Одна общедоступная запись', 'Viens publisks ieraksts'),
        d.at.decided,
        [[d.c.labels.recipient, [forum.name, mono(forum.domain)]], [t.operation, mono(OPS.post)], [x('Published', 'Опубликовано', 'Publicēts'), ring(t.notKnown, 'open')]],
        { published: x('The forum published the post', 'Форум опубликовал запись', 'Forums publicēja ierakstu') },
      ),
    // The second of two different people: her own page, in her own name.
    'recorded-second': () => ({
      ...recorded(
        x('Your approval is the second of two', 'Ваше одобрение второе из двух', 'Jūsu apstiprinājums ir otrais no diviem'),
        x(
          `Both approvals are recorded. ${air} will be asked to book the seat once, and its answer goes to ${PEOPLE.owner}.`,
          `Оба одобрения записаны. ${air} получит запрос один раз забронировать место, её ответ увидит ${PEOPLE.owner}.`,
          `Abi apstiprinājumi ir ierakstīti. ${air} saņems lūgumu vienreiz rezervēt vietu, un tās atbildi redzēs ${PEOPLE.owner}.`,
        ),
        second2,
        day('14:16'),
        [[first, `${PEOPLE.owner}, ${d.at.decided}`], [second, `${PEOPLE.curator}, ${day('14:16')}`], [t.operation, mono(IDS.operation)], [t.charged, t.nothing]],
      ),
      frame: { signed: true, user: PEOPLE.curator },
      acts: { agents: { text: x('Go to service agents', 'К служебным агентам', 'Uz dienesta aģentiem'), kind: 'quiet' } },
    }),
    // The offer that comes after the first one expired or was closed: a new number, a new clock, and nothing carried over.
    'new-offer': () => ({
      title: t.flight(d.now),
      frame,
      lead: x(
        `${air} sent a new offer for the same flight. The earlier offer is closed, and nothing you agreed to there applies here.`,
        `${air} прислала новое предложение на тот же рейс. Прежнее предложение закрыто, и согласие с ним здесь не действует.`,
        `${air} atsūtīja jaunu piedāvājumu tam pašam lidojumam. Iepriekšējais piedāvājums ir slēgts, un piekrišana tam šeit nav spēkā.`,
      ),
      marks: [[t.deadline, { text: day('15:10'), note: x('25 minutes left', 'осталось 25 минут', 'atlikušas 25 minūtes') }], env],
      blocks: [
        pick([w.link('approve', d.approve(d.now)), yes(d.now)], no()),
        {
          kind: 'facts',
          rows: [
            [t.offer, [mono(IDS.nextOffer), x(`shown ${day('14:45')}`, `показано ${day('14:45')}`, `parādīts ${day('14:45')}`)]],
            [x('Earlier offer', 'Прежнее предложение', 'Iepriekšējais piedāvājums'), [mono(IDS.offer), x('closed, nothing was sent', 'закрыто, ничего не отправлено', 'slēgts, nekas nav nosūtīts')]],
            ...terms(NOW, '').slice(0, -1),
          ],
        },
        { kind: 'facts', rows: party(t.once) },
      ],
    }),
    'recorded-new-offer': () =>
      recorded(
        x('Your approval of the flight is recorded', 'Ваше одобрение рейса записано', 'Jūsu lidojuma apstiprinājums ir ierakstīts'),
        x(
          `${air} is asked to book the seat and charge ${d.now} once. Its answer has not come yet.`,
          `${air} получает запрос забронировать место и один раз списать ${d.now}. Ответа пока нет.`,
          `${air} saņem lūgumu rezervēt vietu un vienreiz iekasēt ${d.now}. Atbildes vēl nav.`,
        ),
        [d.route, d.now],
        day('14:48'),
        [[t.offer, mono(IDS.nextOffer)], [t.operation, mono(OPS.newOffer)], [t.charged, ring(t.notKnown, 'open')]],
        { booked: x('The airline booked the seat', 'Авиакомпания забронировала место', 'Aviokompānija rezervēja vietu') },
      ),
    'sent-unknown': () => ({
      title: x('Decision sent, answer not received', 'Решение отправлено, ответа нет', 'Lēmums nosūtīts, atbildes nav'),
      frame,
      lead: x(
        `Your approval of ${d.now} left this device, and then the connection dropped. Whether the server received it is not known, and it is not sent a second time.`,
        `Ваше одобрение ${d.now} ушло с этого устройства, после чего соединение пропало. Получил ли его сервер, неизвестно, и повторно оно не отправляется.`,
        `Jūsu apstiprinājums par ${d.now} aizgāja no šīs ierīces, un tad savienojums pazuda. Nav zināms, vai serveris to saņēma, un otrreiz tas netiek sūtīts.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.decision, x(`Approval of revision 2, ${d.now}`, `Одобрение версии условий 2, ${d.now}`, `2. noteikumu versijas apstiprinājums, ${d.now}`)],
            [t.offer, [mono(IDS.offer), air]],
            [x('Left this device', 'Ушло с устройства', 'Aizgāja no ierīces'), d.at.decided],
            [x('Held by the server', 'Что хранит сервер', 'Kas ir serverī'), ring(t.notKnown, 'open')],
            [t.sent, ring(t.notKnown, 'open')],
            [t.charged, ring(t.notKnown, 'open')],
            [x('Sent a second time', 'Отправлено повторно', 'Nosūtīts otrreiz'), x('No, and it will not be', 'Нет и не будет', 'Nē, un netiks')],
          ],
        },
        {
          kind: 'text',
          text: x(
            'Reading the status sends nothing. It shows what the server holds, whatever that is.',
            'Чтение статуса ничего не отправляет. Оно показывает то, что хранит сервер, каким бы оно ни было.',
            'Statusa nolasīšana neko nenosūta. Tā parāda to, kas ir serverī, lai kas tas būtu.',
          ),
        },
      ],
      acts: { reread: { text: x('Read the status', 'Прочитать статус', 'Nolasīt statusu'), kind: 'primary' } },
    }),
    'decision-conflict': () => ({
      title: x('The offer changed while you decided', 'Предложение изменилось, пока вы решали', 'Piedāvājums mainījās, kamēr lēmāt'),
      frame,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Nothing was recorded under revision 1', 'По версии 1 ничего не записано', 'Par 1. versiju nekas nav ierakstīts'),
          text: x(
            'The offer changed before your decision reached the server, so the decision was turned away whole. The same happens when another decision comes first or the offer expires.',
            'Предложение изменилось раньше, чем ваше решение дошло до сервера, поэтому решение отклонено целиком. Так же бывает, когда раньше приходит другое решение или предложение истекает.',
            'Piedāvājums mainījās, pirms jūsu lēmums sasniedza serveri, tāpēc lēmums tika noraidīts pilnībā. Tāpat notiek, ja pirmais pienāk cits lēmums vai piedāvājums beidzas.',
          ),
        },
      ],
      marks: [...totals, due(), env],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [
              x('Your decision', 'Ваше решение', 'Jūsu lēmums'),
              [x(`Approval of revision 1, ${d.agreed}`, `Одобрение версии условий 1, ${d.agreed}`, `1. noteikumu versijas apstiprinājums, ${d.agreed}`), ring(x('Not recorded', 'Не записано', 'Nav ierakstīts'), 'over')],
            ],
            [x('What changed', 'Что изменилось', 'Kas mainījās'), x(`${air} sent revision 2: ${d.at.changed}`, `${air} прислала версию условий 2: ${d.at.changed}`, `${air} atsūtīja 2. noteikumu versiju: ${d.at.changed}`)],
            [x('Holds now', 'Действует сейчас', 'Tagad spēkā'), second2],
            [t.charged, t.nothing],
          ],
        },
      ],
      acts: { reload: { text: x('Open revision 2', 'Открыть версию 2', 'Atvērt 2. versiju'), kind: 'primary' } },
    }),
    'already-decided': () => ({
      title: x('Already decided', 'Решение уже принято', 'Lēmums jau pieņemts'),
      frame,
      lead: x(
        'You approved revision 2 of this offer earlier. Opening the link again runs nothing and changes nothing.',
        'Версию условий 2 этого предложения вы одобрили раньше. Повторное открытие ссылки ничего не запускает и ничего не меняет.',
        'Šī piedāvājuma 2. noteikumu versiju jūs apstiprinājāt agrāk. Saites atkārtota atvēršana neko nepalaiž un neko nemaina.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            // The decision is made, so its ring is the settled one, not the one that waits.
            [t.decision, [ring(d.action.approved.text, 'held'), d.at.decided]],
            [t.offer, [mono(IDS.offer), second2]],
            [t.operation, mono(IDS.operation)],
            [x('Run by opening this link', 'Запущено открытием ссылки', 'Palaists, atverot saiti'), t.nothing],
          ],
        },
        {
          kind: 'text',
          text: x(
            'The decision is one fact and the outcome is another. The outcome is on the result page.',
            'Решение и исход относятся к разным фактам. Исход показан на странице результата.',
            'Lēmums ir viens fakts, iznākums ir cits. Iznākums ir rezultāta lapā.',
          ),
        },
      ],
      acts: { 'open-result': { text: x('Open the result', 'Открыть результат', 'Atvērt rezultātu'), kind: 'quiet' } },
    }),
    forbidden: () => ({
      title: x('Not available', 'Недоступно', 'Nav pieejams'),
      frame,
      lead: x(
        'This page does not exist, or it is not addressed to the account you are signed in with. The two are not told apart, and nothing more is shown.',
        'Такой страницы нет, либо она адресована не той учётной записи, под которой вы вошли. Эти случаи не различаются, и больше ничего не показано.',
        'Šādas lapas nav, vai tā nav adresēta kontam, ar kuru esat pierakstījies. Šie gadījumi netiek atšķirti, un vairāk nekas netiek rādīts.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Signed in as', 'Вы вошли как', 'Pierakstījies kā'), PEOPLE.owner],
            [words(locale).forbidden.address, mono('/approve/…')],
            [x('Whom to ask', 'К кому обратиться', 'Kam jautāt'), x('The person or the service that gave you this address', 'К человеку или сервису, который дал вам этот адрес', 'Cilvēkam vai pakalpojumam, kas jums iedeva šo adresi')],
          ],
        },
      ],
      acts: { 'switch-account': { text: x('Switch account', 'Сменить учётную запись', 'Mainīt kontu'), kind: 'quiet' }, back: { text: x('Back', 'Назад', 'Atpakaļ'), kind: 'plain' } },
    }),
    stale: () =>
      aged(
        x('These terms may be out of date', 'Эти условия могли устареть', 'Šie noteikumi var būt novecojuši'),
        x('Refresh before you decide', 'Обновите страницу перед решением', 'Atsvaidziniet pirms lēmuma'),
        x(
          'This page is older than its freshness limit, so approval is not offered and the time left is not known until you refresh. The deadline itself has not moved.',
          'Странице больше допустимого срока свежести, поэтому одобрение не предлагается, а оставшееся время неизвестно, пока вы не обновите страницу. Сам срок не сдвинулся.',
          'Šī lapa ir vecāka par pieļaujamo, tāpēc apstiprināšana netiek piedāvāta un atlikušais laiks nav zināms, līdz atsvaidzināsiet lapu. Pats termiņš nav mainījies.',
        ),
        x('Not known until you refresh', 'Неизвестно, пока не обновите', 'Nav zināms, līdz atsvaidzināsiet'),
        [
          [
            w.link('refresh', x('Refresh the terms', 'Обновить условия', 'Atsvaidzināt noteikumus')),
            x(`Reads the offer from ${air} again. Nothing is approved by refreshing.`, `Заново читает предложение ${air}. Обновление ничего не одобряет.`, `Vēlreiz nolasa ${air} piedāvājumu. Atsvaidzināšana neko neapstiprina.`),
          ],
          no(
            x(
              `${t.final} A refusal needs no fresh terms: nothing is carried out or charged, and ${agent.name} is told.`,
              `${t.final} Отказу свежие условия не нужны: ничего не выполняется и не списывается, ${agent.name} узнаёт об отказе.`,
              `${t.final} Atteikumam svaigi noteikumi nav vajadzīgi: nekas netiek izpildīts un nekas netiek iekasēts, un ${agent.name} par to uzzina.`,
            ),
          ),
        ],
      ),
    offline: () =>
      aged(
        x('No connection', 'Нет соединения', 'Nav savienojuma'),
        x('Nothing can be decided from this page now', 'С этой страницы сейчас нельзя принять решение', 'No šīs lapas pašlaik nevar pieņemt lēmumu'),
        x(
          'This is the copy loaded before the connection was lost. A decision is not sent, and none is made for you. The deadline has not moved, and the time left is not known here.',
          'Это копия, загруженная до потери соединения. Решение не отправляется, и за вас его никто не принимает. Срок не сдвинулся, а оставшееся время здесь неизвестно.',
          'Šī ir kopija, kas ielādēta pirms savienojuma zuduma. Lēmums netiek sūtīts, un jūsu vietā to neviens nepieņem. Termiņš nav mainījies, un atlikušais laiks šeit nav zināms.',
        ),
        x('Not known without a connection', 'Неизвестно без соединения', 'Nav zināms bez savienojuma'),
        [
          [
            w.link('retry', x('Try the connection again', 'Проверить соединение снова', 'Pārbaudīt savienojumu vēlreiz')),
            x('Loads the offer again when the connection is back. Nothing is approved by it.', 'Заново загружает предложение, когда соединение вернётся. Это ничего не одобряет.', 'Vēlreiz ielādē piedāvājumu, kad savienojums ir atpakaļ. Tas neko neapstiprina.'),
          ],
        ],
      ),
  };
  return states[state]?.();
};

const diff: AppBuild = (state, locale) => {
  const { x, d, t, m, air, due, env, rev, compare, flight, totals, order, shopTerms, day } = kit(locale);
  const again = words(locale).reopen;
  const hotel = d.hotel;
  const forum = SITES.forum;
  const title = t.same;
  const none: Rows[number] = [x('Reserved or charged', 'Забронировано или списано', 'Rezervēts vai iekasēts'), t.nothing];
  const revisions: Rows = [
    [t.offer, mono(IDS.offer)],
    [d.c.labels.agreed, x(`Revision ${rev(1, d.at.offered)}`, `Версия условий ${rev(1, d.at.offered)}`, `Noteikumu versija ${rev(1, d.at.offered)}`)],
    [d.c.labels.now, x(`Revision ${rev(2, d.at.changed)}`, `Версия условий ${rev(2, d.at.changed)}`, `Noteikumu versija ${rev(2, d.at.changed)}`)],
  ];
  const decide = (text: string): Say => ({
    text,
    says: x('Opens the decision on the terms as they are now. Nothing is approved by opening it.', 'Открывает решение по нынешним условиям. Открытие ничего не одобряет.', 'Atver lēmumu par pašreizējiem noteikumiem. Atvēršana neko neapstiprina.'),
  });
  const deny: Say = { text: t.refuse, says: t.refused };
  const onNew = x('Decide on the new terms', 'Решить по новым условиям', 'Uz jaunajiem noteikumiem');
  const flightTerms = x('Terms of the flight, agreed and now', 'Условия рейса: согласовано и сейчас', 'Lidojuma noteikumi: saskaņots un tagad');
  const offered: [string, string] = [t.offered, d.c.labels.now];
  const masked: Cell = { text: x('Masked, equal on both sides', 'Скрыто, с обеих сторон одинаково', 'Maskēts, abās pusēs vienāds'), withheld: true };
  const states: Record<string, () => AppSpec> = {
    // Drawn here and not by the common words: the refusal keeps its button and the sentence that says it is final.
    reopen: () => ({
      ...states['fee-changed'](),
      top: [
        {
          kind: 'notice',
          title: again.title,
          text: x(
            'This is the same comparison of the same two revisions. Nothing was decided while it was closed.',
            'Это то же сравнение тех же двух версий условий. Пока страница была закрыта, ничего не решено.',
            'Šis ir tas pats to pašu divu versiju salīdzinājums. Kamēr lapa bija aizvērta, nekas nav izlemts.',
          ),
        },
      ],
    }),
    'none-of-three': () => ({
      title: t.offeredNow,
      frame,
      lead: x(
        'All three items are as they were offered. Whether you accept a partial result is a separate question.',
        'Все три позиции такие, как предложены. Согласны ли вы на частичный результат — отдельный вопрос.',
        'Visas trīs pozīcijas ir tādas, kā piedāvātas. Vai pieņemat daļēju rezultātu, ir atsevišķs jautājums.',
      ),
      marks: [
        [t.verdict, mark(d.check.match)],
        [x('All three together', 'Все три вместе', 'Visas trīs kopā'), m(TRIP.agreed)],
      ],
      blocks: [
        compare(
          x('The three items, offered and now', 'Три позиции: предложено и сейчас', 'Trīs pozīcijas: piedāvāts un tagad'),
          [
            { term: d.items.flight, both: d.agreed },
            { term: d.items.hotel, both: m(ITEMS.hotel) },
            { term: d.items.book, both: m(ITEMS.book) },
          ],
          false,
          offered,
        ),
        { kind: 'facts', rows: [[d.axes.group, mono(IDS.group)], [t.charged, t.nothing]] },
      ],
      acts: { back: { text: t.back, kind: 'quiet' } },
    }),
    'fee-changed': () => ({
      title,
      frame,
      lead: x(
        `The fee changed, so the total is ${m(DELTA)} higher. The other terms are the same, and nothing was charged.`,
        `Изменился сбор, поэтому итог вырос на ${m(DELTA)}. Остальные условия прежние, и ничего не списано.`,
        `Mainījās maksa, tāpēc kopsumma ir par ${m(DELTA)} lielāka. Pārējie noteikumi nav mainījušies, un nekas nav iekasēts.`,
      ),
      marks: [...totals, [t.verdict, { text: d.check.mismatch.text, tone: d.check.mismatch.tone, part: true }], due()],
      blocks: [compare(flightTerms, [...flight.same, flight.cancel, flight.fare, flight.fee, flight.total]), { kind: 'facts', rows: [...revisions, [t.charged, t.nothing]] }],
      acts: { decide: decide(x('Decide on revision 2', 'Решить по версии 2', 'Lemt par 2. versiju')), deny },
    }),
    'shop-fee-changed': () => ({
      title,
      frame,
      lead: x(
        `${order.name} raised shipping, so the total is ${m(SHOP_ORDER.shippingNow - SHOP_ORDER.shipping)} higher. The other terms are the same, and nothing was charged.`,
        `${order.name} поднял стоимость доставки, поэтому итог вырос на ${m(SHOP_ORDER.shippingNow - SHOP_ORDER.shipping)}. Остальные условия прежние, и ничего не списано.`,
        `${order.name} paaugstināja piegādes cenu, tāpēc kopsumma ir par ${m(SHOP_ORDER.shippingNow - SHOP_ORDER.shipping)} lielāka. Pārējie noteikumi nav mainījušies, un nekas nav iekasēts.`,
      ),
      marks: [...shopTerms.marks, [t.verdict, { text: x('Differs from what was asked for', 'Отличается от запрошенного', 'Atšķiras no pieprasītā'), tone: d.check.mismatch.tone }], due()],
      blocks: [
        compare(x('Terms of the order, asked for and now', 'Условия заказа: запрошено и сейчас', 'Pasūtījuma noteikumi: pieprasīts un tagad'), [...shopTerms.same, ...shopTerms.moved], true, shopTerms.cols),
        { kind: 'facts', rows: [[d.c.labels.recipient, [order.name, mono(order.domain)]], [t.charged, t.nothing]] },
      ],
      acts: { decide: decide(x('Decide on revision 2', 'Решить по версии 2', 'Lemt par 2. versiju')), deny },
    }),
    'nonprice-changed': () => ({
      title,
      frame,
      lead: x(
        'The price is the same. The cancellation terms are not, and that is a material difference: your consent to the earlier terms is void.',
        'Цена та же. Условия отмены другие, и это существенное отличие: ваше согласие с прежними условиями недействительно.',
        'Cena ir tā pati. Atcelšanas noteikumi nav, un tā ir būtiska atšķirība: jūsu piekrišana iepriekšējiem noteikumiem vairs nav spēkā.',
      ),
      marks: [
        [t.verdict, mark(d.check.mismatch)],
        [t.price, { text: m(ITEMS.hotel), note: x('as agreed', 'как согласовано', 'kā saskaņots') }],
        due(),
      ],
      blocks: [
        compare(x(`Terms of the stay at ${hotel.name}, agreed and now`, `Условия проживания в ${hotel.name}: согласовано и сейчас`, `Uzturēšanās noteikumi ${hotel.name}: saskaņots un tagad`), [
          { term: t.stay, both: x('3 nights', '3 ночи', '3 naktis') },
          {
            term: d.c.terms.cancellation,
            a: d.flight.cancellation,
            b: t.noFree,
            changed: true,
            why: x(`${hotel.name} removed free cancellation after you agreed`, `${hotel.name} убрал бесплатную отмену после вашего согласия`, `${hotel.name} noņēma bezmaksas atcelšanu pēc jūsu piekrišanas`),
          },
          { term: d.c.terms.total, both: m(ITEMS.hotel) },
        ]),
        {
          kind: 'facts',
          rows: [
            [d.c.labels.recipient, [hotel.name, mono(hotel.domain), ring(t.domain, 'held')]],
            [x('Grant limit', 'Лимит поручения', 'Pilnvarojuma limits'), x(`${m(HOTEL_LIMIT)}: the price is under it, but a changed term is never covered`, `${m(HOTEL_LIMIT)}: цена в его пределах, но изменённое условие оно не покрывает`, `${m(HOTEL_LIMIT)}: cena ir tā robežās, taču mainītu noteikumu tas neaptver`)],
            none,
          ],
        },
      ],
      acts: { decide: decide(onNew), deny },
    }),
    'audience-changed': () => ({
      title,
      frame,
      lead: x(
        'The post is the same. Who can read it is not: it would be public where you agreed to members only.',
        'Запись та же. Круг читателей другой: она стала бы общедоступной, хотя вы согласились на показ только участникам.',
        'Ieraksts ir tas pats. Lasītāju loks nav: tas būtu publisks, lai gan jūs piekritāt rādīšanai tikai dalībniekiem.',
      ),
      marks: [[t.verdict, mark(d.check.mismatch)], due()],
      blocks: [
        compare(
          x(`Terms of the post at ${forum.name}, agreed and now`, `Условия публикации в ${forum.name}: согласовано и сейчас`, `Ieraksta noteikumi ${forum.name}: saskaņots un tagad`),
          [
            { term: x('What is published', 'Что публикуется', 'Kas tiek publicēts'), both: x(`One post, drafted by ${agent.name}`, `Одна запись, подготовленная ${agent.name}`, `Viens ieraksts, ko sagatavojis ${agent.name}`) },
            { term: x('Author shown', 'Указанный автор', 'Norādītais autors'), both: mono(forum.link) },
            {
              term: x('Audience', 'Аудитория', 'Auditorija'),
              a: x('Members only', 'Только участники', 'Tikai dalībnieki'),
              b: x('Public: anyone, without signing in', 'Общедоступно: любой, без входа', 'Publiska: ikviens, bez pierakstīšanās'),
              changed: true,
              why: x(`${forum.name} opened this section to the public after you agreed`, `${forum.name} открыл этот раздел для всех после вашего согласия`, `${forum.name} atvēra šo sadaļu visiem pēc jūsu piekrišanas`),
            },
            {
              term: x('Search engines', 'Поисковые системы', 'Meklētājprogrammas'),
              a: x('Cannot read it', 'Не могут прочитать', 'Nevar to nolasīt'),
              b: x('Can read it', 'Могут прочитать', 'Var to nolasīt'),
              changed: true,
              why: x('Follows from the public audience', 'Следует из общедоступной аудитории', 'Izriet no publiskās auditorijas'),
            },
          ],
          false,
        ),
        {
          kind: 'facts',
          rows: [
            [d.c.labels.recipient, [forum.name, mono(forum.domain), ring(t.domain, 'held')]],
            [x('Published', 'Опубликовано', 'Publicēts'), t.nothing],
          ],
        },
      ],
      acts: { decide: decide(onNew), deny },
    }),
    'one-of-three': () => ({
      title,
      frame,
      lead: x(
        'One of the three items changed: the flight. The hotel and the guidebook are as agreed, and only the flight needs a new decision.',
        'Из трёх позиций изменилась одна: рейс. Отель и путеводитель соответствуют согласованному, новое решение нужно только по рейсу.',
        'No trim pozīcijām mainījās viena: lidojums. Viesnīca un ceļvedis atbilst saskaņotajam, un jauns lēmums vajadzīgs tikai par lidojumu.',
      ),
      marks: [
        [x('To decide', 'Требует решения', 'Jāizlemj'), { text: d.now, note: d.items.flight }],
        [x('Changed', 'Изменилось', 'Mainījās'), x('1 of 3 items', '1 позиция из 3', '1 no 3 pozīcijām')],
        due(),
      ],
      blocks: [
        compare(
          x('The three items, agreed and now', 'Три позиции: согласовано и сейчас', 'Trīs pozīcijas: saskaņots un tagad'),
          [
            { term: d.items.flight, a: d.agreed, b: d.now, changed: true, why: d.flight.feeReason },
            { term: d.items.hotel, both: m(ITEMS.hotel) },
            { term: d.items.book, both: m(ITEMS.book) },
          ],
          false,
        ),
        {
          kind: 'facts',
          rows: [
            [d.axes.group, mono(IDS.group)],
            [
              x('All three together', 'Все три вместе', 'Visas trīs kopā'),
              x(`Agreed ${m(TRIP.agreed)}, now ${m(TRIP.now)}. Only the flight is asked again.`, `Согласовано ${m(TRIP.agreed)}, сейчас ${m(TRIP.now)}. Повторно спрашивают только о рейсе.`, `Saskaņots ${m(TRIP.agreed)}, tagad ${m(TRIP.now)}. Vēlreiz tiek jautāts tikai par lidojumu.`),
            ],
            [x('Charged for the flight', 'Списано за рейс', 'Iekasēts par lidojumu'), t.nothing],
          ],
        },
      ],
      acts: {
        decide: {
          text: x('Decide on the flight', 'Решить по рейсу', 'Lemt par lidojumu'),
          says: x(
            'Opens the decision on the flight alone. The two unchanged items are not asked again and are not run again.',
            'Открывает решение только по рейсу. Две неизменённые позиции повторно не одобряются и не выполняются.',
            'Atver lēmumu tikai par lidojumu. Par abām nemainītajām pozīcijām vēlreiz netiek jautāts, un tās netiek izpildītas atkārtoti.',
          ),
        },
        group: { text: x('Open the group', 'Открыть группу', 'Atvērt grupu'), kind: 'plain', says: x('Shows the result of each of the three items apart.', 'Показывает результат каждой из трёх позиций отдельно.', 'Rāda katras no trim pozīcijām rezultātu atsevišķi.') },
      },
    }),
    'all-changed': () => ({
      title,
      frame,
      lead: x(
        'All three items differ from what you agreed. Nothing was reserved and nothing was charged at any provider.',
        'Все три позиции отличаются от согласованного. Ни у одного поставщика ничего не забронировано и не списано.',
        'Visas trīs pozīcijas atšķiras no saskaņotā. Ne pie viena piegādātāja nekas nav rezervēts un nekas nav iekasēts.',
      ),
      marks: [
        [x('Changed', 'Изменилось', 'Mainījās'), x('3 of 3 items', '3 позиции из 3', '3 no 3 pozīcijām')],
        [x('Reserved or charged', 'Забронировано или списано', 'Rezervēts vai iekasēts'), t.nothing],
        due(),
      ],
      blocks: [
        compare(x('The three items, agreed and now', 'Три позиции: согласовано и сейчас', 'Trīs pozīcijas: saskaņots un tagad'), [
          { term: d.items.flight, a: d.agreed, b: d.now, changed: true, why: x('The airport fee rose at 14:06 EET', 'Аэропортовый сбор вырос в 14:06 EET', 'Lidostas maksa pieauga plkst. 14:06 EET') },
          {
            term: x(`${hotel.name}: cancellation`, `${hotel.name}: отмена`, `${hotel.name}: atcelšana`),
            a: d.flight.cancellation,
            b: t.noFree,
            changed: true,
            why: x(`${hotel.name} removed free cancellation`, `${hotel.name} убрал бесплатную отмену`, `${hotel.name} noņēma bezmaksas atcelšanu`),
          },
          { term: x(`${hotel.name}: price`, `${hotel.name}: цена`, `${hotel.name}: cena`), both: m(ITEMS.hotel) },
          {
            term: x(`${d.items.book}: edition`, `${d.items.book}: издание`, `${d.items.book}: izdevums`),
            a: x('2027 edition', 'Издание 2027 года', '2027. gada izdevums'),
            b: x('2025 edition', 'Издание 2025 года', '2025. gada izdevums'),
            changed: true,
            why: x(`${d.shop.name} has only the older edition. It is never swapped in for you.`, `У ${d.shop.name} есть только старое издание. За вас оно не подставляется никогда.`, `${d.shop.name} ir tikai vecākais izdevums. Jūsu vietā tas nekad netiek aizstāts.`),
          },
          { term: x(`${d.items.book}: price`, `${d.items.book}: цена`, `${d.items.book}: cena`), both: m(ITEMS.book) },
          { term: d.c.terms.total, a: m(TRIP.agreed), b: m(TRIP.now), changed: true, why: x(`${d.delta} because of the flight`, `${d.delta} из-за рейса`, `${d.delta} lidojuma dēļ`) },
        ]),
        { kind: 'facts', rows: [[d.axes.group, mono(IDS.group)]] },
      ],
      acts: {
        decide: {
          text: x('Decide on the flight first', 'Сначала решить рейс', 'Vispirms par lidojumu'),
          says: x('Each item has its own decision. Nothing is approved by opening this one.', 'По каждой позиции своё решение. Открытие этого ничего не одобряет.', 'Par katru pozīciju ir savs lēmums. Šī atvēršana neko neapstiprina.'),
        },
        deny: {
          text: t.refuse,
          says: x(
            `${t.final} This refuses all three items: nothing is reserved or charged, and ${agent.name} is told.`,
            `${t.final} Это отказ от всех трёх позиций: ничего не бронируется и не списывается, ${agent.name} узнаёт об отказе.`,
            `${t.final} Tas ir atteikums visām trim pozīcijām: nekas netiek rezervēts un nekas netiek iekasēts, un ${agent.name} par to uzzina.`,
          ),
        },
      },
    }),
    'missing-and-changed': () => ({
      title,
      frame,
      lead: x(
        `The fee differs, and ${air} did not send the cancellation terms of revision 2. With a required fact missing the check is not known, and the known difference stays listed.`,
        `Сбор отличается, а условия отмены для версии 2 ${air} не прислала. Без обязательного факта проверка неизвестна, а найденное отличие остаётся в списке.`,
        `Maksa atšķiras, un ${air} neatsūtīja 2. versijas atcelšanas noteikumus. Bez obligāta fakta pārbaude nav zināma, un zināmā atšķirība paliek sarakstā.`,
      ),
      marks: [[t.verdict, mark(d.check.unknown)], ...totals],
      blocks: [
        compare(flightTerms, [
          ...flight.same,
          { term: d.c.terms.cancellation, a: d.flight.cancellation, b: t.notReceived, missing: 'b', why: x(`${air} did not send this term with revision 2`, `${air} не прислала это условие с версией 2`, `${air} neatsūtīja šo noteikumu ar 2. versiju`) },
          flight.fare,
          flight.fee,
          flight.total,
        ]),
        { kind: 'facts', rows: [...revisions, [x('Approval', 'Одобрение', 'Apstiprināšana'), x('Not offered while a fact is missing', 'Не предлагается, пока не хватает факта', 'Netiek piedāvāta, kamēr trūkst fakta')], [t.charged, t.nothing]] },
      ],
      acts: { back: { text: t.back, kind: 'quiet' } },
    }),
    'observed-mismatch': () => ({
      title: x('Agreed and observed', 'Согласовано и наблюдается', 'Saskaņots un novērots'),
      frame,
      lead: x(
        `The booking happened. The record of ${air}, read back after the order, shows a charge of ${m(OBSERVED)} where you approved ${d.now}.`,
        `Бронирование состоялось. Запись ${air}, прочитанная после заказа, показывает списание ${m(OBSERVED)}, хотя вы одобрили ${d.now}.`,
        `Rezervācija notika. ${air} ieraksts, kas nolasīts pēc pasūtījuma, rāda maksājumu ${m(OBSERVED)}, lai gan jūs apstiprinājāt ${d.now}.`,
      ),
      marks: [
        [d.axes.action, mark(d.action.committed)],
        [d.axes.check, mark(d.check.mismatch)],
        [x('You approved', 'Вы одобрили', 'Jūs apstiprinājāt'), d.now],
        [x('Charged', 'Списано', 'Iekasēts'), { text: m(OBSERVED), note: d.delta }],
      ],
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('The operation took effect', 'Операция состоялась', 'Operācija ir notikusi'),
          text: x(
            'It is not waiting for a new approval, and it cannot be run again. An incident is open, and a dispute is yours to start.',
            'Она не ждёт нового одобрения, и выполнить её повторно нельзя. Инцидент открыт, а спор можете начать вы.',
            'Tā negaida jaunu apstiprinājumu, un to nevar izpildīt atkārtoti. Incidents ir atvērts, un strīdu varat sākt jūs.',
          ),
        },
      ],
      blocks: [
        compare(
          x(`Terms of the flight, agreed and observed at ${air}`, `Условия рейса: согласовано и наблюдается у ${air}`, `Lidojuma noteikumi: saskaņots un novērots pie ${air}`),
          [
            ...flight.same,
            flight.cancel,
            flight.fare,
            { term: d.c.terms.fee, both: m(NOW.fee) },
            {
              term: x('Charged outside the terms', 'Списано сверх условий', 'Iekasēts ārpus noteikumiem'),
              a: t.nothing,
              b: m(DELTA),
              changed: true,
              why: x(`In the record of ${air}, with no term that explains it`, `Есть в записи ${air}, но ни одно условие этого не объясняет`, `Ir ${air} ierakstā, bet neviens noteikums to neizskaidro`),
            },
            { term: d.c.terms.total, a: d.now, b: m(OBSERVED), changed: true, why: x(`${d.delta} above what you approved`, `${d.delta} сверх одобренного`, `${d.delta} virs apstiprinātā`) },
          ],
          true,
          [d.c.labels.agreed, x('Observed', 'Наблюдается', 'Novērots')],
        ),
        {
          kind: 'facts',
          rows: [
            [t.operation, mono(IDS.operation)],
            [x(`Request at ${air}`, `Запрос в ${air}`, `Pieprasījums pie ${air}`), mono(IDS.request)],
            [x('Approved', 'Одобрено', 'Apstiprināts'), [x(`Revision 2, ${d.now}`, `Версия условий 2, ${d.now}`, `2. noteikumu versija, ${d.now}`), d.at.decided]],
            [x('Observed', 'Наблюдение', 'Novērots'), d.at.observed],
          ],
        },
      ],
      acts: {
        dispute: {
          text: x('Open a dispute', 'Открыть спор', 'Pieteikt strīdu'),
          says: x(
            'Starts a dispute with these facts attached. It does not run the order again and does not cancel the booking.',
            'Начинает спор, к которому приложены эти факты. Заказ не выполняется повторно, бронь не отменяется.',
            'Sāk strīdu, kam pievienoti šie fakti. Pasūtījums netiek izpildīts atkārtoti, un rezervācija netiek atcelta.',
          ),
        },
        result: {
          text: x('Open the result', 'Открыть результат', 'Atvērt rezultātu'),
          kind: 'plain',
          says: x('Shows the action, the fact check, the delivery and the incident, each apart.', 'Показывает действие, проверку фактов, доставку и инцидент, каждое отдельно.', 'Rāda darbību, faktu pārbaudi, piegādi un incidentu, katru atsevišķi.'),
        },
      },
    }),
    'no-difference': () => ({
      title: t.offeredNow,
      frame,
      lead: x(
        `The terms you were shown and the terms ${air} holds now are equal in every required field. That is not an approval and not a result.`,
        `Показанные вам условия и условия, которые ${air} держит сейчас, совпадают во всех обязательных полях. Это ещё не одобрение и не результат.`,
        `Jums rādītie noteikumi un noteikumi, kas ${air} ir tagad, sakrīt visos obligātajos laukos. Tas nav ne apstiprinājums, ne rezultāts.`,
      ),
      marks: [
        [t.verdict, mark(d.check.match)],
        [d.c.terms.total, d.agreed],
      ],
      blocks: [
        compare(
          x('Terms of the flight, offered and now', 'Условия рейса: предложено и сейчас', 'Lidojuma noteikumi: piedāvāts un tagad'),
          [...flight.same, flight.cancel, { term: d.c.terms.fare, both: m(AGREED.fare) }, { term: d.c.terms.fee, both: m(AGREED.fee) }, { term: d.c.terms.total, both: d.agreed }],
          true,
          offered,
        ),
        {
          kind: 'facts',
          rows: [
            [t.offer, mono(IDS.offer)],
            [t.revision, rev(1, d.at.offered)],
            [x('Read from the source', 'Прочитано у источника', 'Nolasīts no avota'), day('14:03')],
            [x('Missing fields', 'Отсутствующие поля', 'Trūkstošie lauki'), x('None', 'Нет', 'Nav')],
            [t.charged, t.nothing],
          ],
        },
      ],
      acts: { back: { text: t.back, kind: 'quiet' } },
    }),
    masked: () => ({
      title,
      frame: { signed: true, user: STAFF.operator },
      lead: x(
        `You read this as an operator of ${ORG.name}. Personal and travel details are masked on both sides, and a masked term still says whether it changed.`,
        `Вы читаете это как оператор ${ORG.name}. Личные данные и детали поездки скрыты с обеих сторон, а скрытое условие всё равно сообщает, изменилось ли оно.`,
        `Jūs to lasāt kā ${ORG.name} operators. Personas un ceļojuma dati ir maskēti abās pusēs, un maskēts noteikums tomēr pasaka, vai tas mainījās.`,
      ),
      marks: [[t.verdict, mark(d.check.mismatch)], ...totals],
      blocks: [
        compare(x('Terms of the offer with sensitive values masked, agreed and now', 'Условия предложения со скрытыми чувствительными значениями: согласовано и сейчас', 'Piedāvājuma noteikumi ar maskētām sensitīvām vērtībām: saskaņots un tagad'), [
          { term: d.c.labels.flight, both: masked },
          { term: d.c.labels.departs, both: masked },
          { term: d.c.terms.passenger, both: masked },
          { term: d.c.terms.baggage, both: d.c.termValues.baggage },
          { term: d.c.terms.cancellation, both: x('Free until a date that is masked', 'Бесплатно до даты, которая скрыта', 'Bez maksas līdz datumam, kas ir maskēts') },
          flight.fare,
          // The operator is not the one who agreed: the reason names the person in the third person.
          { ...flight.fee, why: x(`${air} raised the airport fee at 14:06 EET, after the person agreed.`, `${air} повысила аэропортовый сбор в 14:06 EET, уже после согласия человека.`, `${air} paaugstināja lidostas maksu plkst. 14:06 EET, jau pēc personas piekrišanas.`) },
          flight.total,
        ]),
        {
          kind: 'facts',
          rows: [
            [t.operation, mono(IDS.operation)],
            [t.offer, mono(IDS.offer)],
            [t.person, { text: x('Masked', 'Скрыто', 'Maskēts'), withheld: true }],
            [t.charged, t.nothing],
          ],
        },
      ],
      acts: { back: { text: x('Back to the operation', 'Назад к операции', 'Atpakaļ pie operācijas'), kind: 'quiet' } },
    }),
  };
  const spec = states[state]?.();
  // Every comparison names the environment, as the decision it belongs to does.
  return spec && { ...spec, marks: [...(spec.marks ?? []), env] };
};

const refusal: AppBuild = (state, locale, w) => {
  const { x, d, t, m, air, env, day } = kit(locale);
  const { forum, hotel } = SITES;
  const silent = noAnswer(locale);
  // A refusal covers the whole offer, whichever of its revisions was on the page.
  const what: Rows = [
    [d.c.labels.recipient, [air, mono(d.recipient.domain)]],
    [x('Refused', 'От чего вы отказались', 'Atteikts'), x('The flight from Riga to Lisbon, in every revision of the offer', 'Рейса из Риги в Лиссабон, во всех версиях предложения', 'Lidojums no Rīgas uz Lisabonu, visās piedāvājuma versijās')],
    [t.offer, mono(IDS.offer)],
    [d.axes.action, mark(d.action.denied)],
    [t.recorded, d.at.decided],
    env,
  ];
  const mara: Frame = { signed: true, user: PEOPLE.curator };
  const receipt: Say = { text: x('Open the refusal receipt', 'Открыть квитанцию отказа', 'Atvērt atteikuma kvīti'), kind: 'quiet' };
  // The refusal of something other than the flight: it names what was refused and what stays as it was.
  const other = (title: string, rest: string, rows: Rows, acts: AppSpec['acts'] = {}, when = d.at.decided): AppSpec => ({
    title,
    frame,
    lead: x(`The refusal is final and cannot be undone. ${rest}`, `Отказ окончателен, отменить его нельзя. ${rest}`, `Atteikums ir galīgs, un to nevar atsaukt. ${rest}`),
    blocks: [
      {
        kind: 'facts',
        rows: [
          ...rows,
          [d.axes.action, mark(d.action.denied)],
          [t.recorded, when],
          env,
          [
            x('To change your mind', 'Если передумаете', 'Ja pārdomājat'),
            x(`${agent.name} has to bring a new request, and you decide on it anew.`, `${agent.name} должен принести новый запрос, и вы решаете по нему заново.`, `${agent.name} jāatnes jauns pieprasījums, un jūs par to lemjat no jauna.`),
          ],
        ],
      },
    ],
    acts: { ...acts, home: { text: t.home, kind: acts.result ? 'plain' : 'quiet' } },
  });
  // The optional reason: the same field when it is first written and when its saving failed, with the text the person typed.
  const typed = x('The total changed after I agreed to it.', 'Итог изменился уже после моего согласия.', 'Kopsumma mainījās jau pēc manas piekrišanas.');
  const reason = (leave: string, value?: string, note?: string): Block => ({
    kind: 'form',
    action: w.to('save'),
    submit: x('Save the reason', 'Сохранить причину', 'Saglabāt iemeslu'),
    cancel: w.link('leave', leave, 'quiet'),
    note,
    fields: [
      {
        name: 'reason',
        label: x('Reason, optional', 'Причина, необязательно', 'Iemesls, nav obligāts'),
        area: true,
        value,
        hint: x(
          `Plain text, up to 500 characters. ${agent.name} and ${air} receive it with the refusal, so write no payment details.`,
          `Обычный текст, до 500 знаков. ${agent.name} и ${air} получат его вместе с отказом, поэтому не пишите платёжные данные.`,
          `Vienkāršs teksts, līdz 500 zīmēm. ${agent.name} un ${air} to saņem kopā ar atteikumu, tāpēc nerakstiet maksājumu datus.`,
        ),
      },
    ],
  });
  const states: Record<string, () => AppSpec> = {
    'denied-hotel': () =>
      other(
        x('You refused the stay', 'Вы отказались от проживания', 'Jūs atteicāties no uzturēšanās'),
        x('Nothing will be reserved or charged at the hotel.', 'В отеле ничего не будет забронировано и списано.', 'Viesnīcā nekas netiks rezervēts un nekas netiks iekasēts.'),
        [[d.c.labels.recipient, [hotel.name, mono(hotel.domain)]], [x('Refused', 'От чего вы отказались', 'Atteikts'), [d.items.hotel, m(ITEMS.hotel)]], [t.operation, mono(OPS.stay)]],
        {},
        day('14:08'),
      ),
    'denied-post': () =>
      other(
        x('You refused the public post', 'Вы отказались от публикации', 'Jūs atteicāties no publikācijas'),
        x('Nothing will be published.', 'Ничего не будет опубликовано.', 'Nekas netiks publicēts.'),
        [[d.c.labels.recipient, [forum.name, mono(forum.domain)]], [x('Refused', 'От чего вы отказались', 'Atteikts'), x('One post that anyone could read', 'Записи, доступной любому', 'Ieraksts, ko varētu lasīt ikviens')], [t.operation, mono(OPS.post)]],
      ),
    'denied-shop': () =>
      other(
        x('You refused the order', 'Вы отказались от заказа', 'Jūs atteicāties no pasūtījuma'),
        x(
          `Nothing will be ordered or charged at ${d.shopOrder.name}. Your grant and the connection stay as they are.`,
          `В ${d.shopOrder.name} ничего не будет заказано и списано. Ваше поручение и подключение остаются как есть.`,
          `Veikalā ${d.shopOrder.name} nekas netiks pasūtīts un iekasēts. Jūsu pilnvarojums un savienojums paliek, kā ir.`,
        ),
        [[d.c.labels.recipient, [d.shopOrder.name, mono(d.shopOrder.domain)]], [x('Refused', 'От чего вы отказались', 'Atteikts'), [d.shopOrder.item, x('in every revision of the terms', 'во всех версиях условий', 'visās noteikumu versijās')]], [t.operation, mono(SHOP_ORDER.operation)]],
      ),
    'denied-grant': () =>
      other(
        x('You refused the standing grant', 'Вы отказались выдать поручение', 'Jūs atteicāties dot pilnvarojumu'),
        x(`No grant is created, so ${agent.name} asks you about each flight.`, `Поручение не создано, поэтому ${agent.name} спрашивает вас о каждом рейсе.`, `Pilnvarojums nav izveidots, tāpēc ${agent.name} jums jautā par katru lidojumu.`),
        [[d.c.labels.recipient, [air, mono(d.recipient.domain)]], [x('Refused', 'От чего вы отказались', 'Atteikts'), x(`A standing grant for flights up to ${m(airline.limit)}`, `Поручения на рейсы до ${m(airline.limit)}`, `Pilnvarojums lidojumiem līdz ${m(airline.limit)}`)], [x('Grant', 'Поручение', 'Pilnvarojums'), x('Not created', 'Не создано', 'Nav izveidots')]],
        {},
        day('10:05'),
      ),
    'denied-group': () =>
      other(
        x('You refused the trip', 'Вы отказались от поездки', 'Jūs atteicāties no ceļojuma'),
        x('None of the three items will be ordered or charged.', 'Ни одна из трёх позиций не будет заказана и списана.', 'Neviena no trim pozīcijām netiks pasūtīta un iekasēta.'),
        [[x('Refused', 'От чего вы отказались', 'Atteikts'), [d.items.flight, d.items.hotel, d.items.book]], [d.axes.group, mono(IDS.group)]],
        {},
        d.at.agreed,
      ),
    'denied-refund': () =>
      other(
        x('You refused the refund', 'Вы отказались от возврата', 'Jūs atteicāties no atmaksas'),
        x(
          'The booking and the difference stay as they are, and you can still dispute the charge.',
          'Бронь и расхождение остаются как есть, и вы по-прежнему можете оспорить списание.',
          'Rezervācija un atšķirība paliek, kā ir, un maksājumu joprojām varat apstrīdēt.',
        ),
        [[x('Refused', 'От чего вы отказались', 'Atteikts'), x(`A refund of ${m(DELTA)} from ${air}`, `Возврата ${m(DELTA)} от ${air}`, `Atmaksa ${m(DELTA)} no ${air}`)], [t.charged, m(OBSERVED)], [t.operation, mono(IDS.refund)], [x('Would compensate', 'Компенсировала бы', 'Kompensētu'), mono(IDS.operation)]],
        { result: { text: x('Open the result', 'Открыть результат', 'Atvērt rezultātu'), kind: 'quiet' } },
        day('14:50'),
      ),
    'denied-card': () =>
      other(
        x('You refused the change of the card', 'Вы отказались менять карту', 'Jūs atteicāties mainīt karti'),
        x(`${air} keeps the card ending in 4417.`, `У ${air} остаётся карта на 4417.`, `${air} paliek karte ar 4417.`),
        [[d.c.labels.recipient, [air, mono(d.recipient.domain)]], [x('Refused', 'От чего вы отказались', 'Atteikts'), x('The card ending in 9026', 'Карты на 9026', 'Karte ar 9026')], [t.operation, mono(OPS.card)]],
      ),
    'denied-sender': () =>
      other(
        x('You refused the unconfirmed sender', 'Вы отказали неподтверждённому отправителю', 'Jūs atteicāt neapstiprinātam sūtītājam'),
        x('Nothing was sent to its domain, not even this refusal.', 'На его домен ничего не отправлено, даже этот отказ.', 'Uz tā domēnu nekas nav nosūtīts, pat ne šis atteikums.'),
        [[x('Calls itself', 'Называет себя', 'Sauc sevi par'), [air, mono(UNKNOWN_DOMAIN)]], [x('Refused', 'От чего вы отказались', 'Atteikts'), `${d.what}, ${d.now}`], [t.operation, mono(OPS.sender)]],
      ),
    'denied-new-offer': () =>
      other(
        x('You refused the new offer', 'Вы отказались от нового предложения', 'Jūs atteicāties no jaunā piedāvājuma'),
        x('Nothing will be booked or charged. The earlier offer stays closed.', 'Ничего не будет забронировано и списано. Прежнее предложение остаётся закрытым.', 'Nekas netiks rezervēts un iekasēts. Iepriekšējais piedāvājums paliek slēgts.'),
        [[d.c.labels.recipient, [air, mono(d.recipient.domain)]], [x('Refused', 'От чего вы отказались', 'Atteikts'), [d.items.flight, d.now]], [t.offer, mono(IDS.nextOffer)], [t.operation, mono(OPS.newOffer)]],
        {},
        day('14:48'),
      ),
    // The refusal of the second person, on her own page. One refusal is enough, so the first approval counts for nothing.
    'denied-second': () => ({
      title: x('You refused the booking', 'Вы отказали в бронировании', 'Jūs atteicāt rezervāciju'),
      frame: mara,
      lead: x(
        `The refusal is final. One is enough: nothing will be booked or charged, and ${PEOPLE.owner} is told.`,
        `Отказ окончателен. Одного достаточно: ничего не будет забронировано и списано, ${PEOPLE.owner} узнаёт об отказе.`,
        `Atteikums ir galīgs. Pietiek ar vienu: nekas netiks rezervēts un iekasēts, un ${PEOPLE.owner} par to uzzina.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [d.c.labels.recipient, [air, mono(d.recipient.domain)]],
            [x('Refused', 'От чего вы отказались', 'Atteikts'), [d.items.flight, d.now]],
            [x('First approval', 'Первое одобрение', 'Pirmais apstiprinājums'), [`${PEOPLE.owner}, ${d.at.decided}`, x('no longer counts', 'больше не действует', 'vairs nav spēkā')]],
            [t.operation, mono(IDS.operation)],
            [d.axes.action, mark(d.action.denied)],
            [t.recorded, `${PEOPLE.curator}, ${day('14:16')}`],
            env,
          ],
        },
      ],
    }),
    denied: () => ({
      title: x('You refused the flight', 'Вы отказались от рейса', 'Jūs atteicāties no lidojuma'),
      frame,
      lead: x(
        `The refusal is final and cannot be undone. Nothing will be booked or charged, and ${agent.name} was told.`,
        `Отказ окончателен, отменить его нельзя. Ничего не будет забронировано и списано, ${agent.name} об этом узнал.`,
        `Atteikums ir galīgs, un to nevar atsaukt. Nekas netiks rezervēts un nekas netiks iekasēts, un ${agent.name} par to uzzināja.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...what,
            [x('Will be carried out', 'Будет выполнено', 'Tiks izpildīts'), t.nothing],
            [t.charged, t.nothing],
            [
              x('Reason', 'Причина', 'Iemesls'),
              [{ text: x('None given. It is optional.', 'Не указана. Она необязательна.', 'Nav norādīts. Tas nav obligāts.'), part: true }, { text: x('Add a reason', 'Добавить причину', 'Pievienot iemeslu'), href: w.to('add-reason') }],
            ],
            [
              x('To change your mind', 'Если передумаете', 'Ja pārdomājat'),
              x(`${agent.name} has to bring a new offer, and you decide on it anew.`, `${agent.name} должен принести новое предложение, и вы решаете по нему заново.`, `${agent.name} jāatnes jauns piedāvājums, un jūs par to lemjat no jauna.`),
            ],
          ],
        },
      ],
      acts: { receipt, home: { text: t.home, kind: 'plain' } },
    }),
    reason: () => ({
      title: x('Add a reason', 'Добавить причину', 'Pievienot iemeslu'),
      frame,
      lead: x(
        'The refusal is recorded and stays final with or without a reason.',
        'Отказ записан и остаётся окончательным и с причиной, и без неё.',
        'Atteikums ir ierakstīts un paliek galīgs gan ar iemeslu, gan bez tā.',
      ),
      blocks: [reason(x('Leave it without a reason', 'Оставить без причины', 'Atstāt bez iemesla')), { kind: 'facts', rows: what }],
      events: { 'not-sent': x('The server did not answer', 'Сервер не ответил', 'Serveris neatbildēja') },
    }),
    'reason-not-sent': () => ({
      title: x('Add a reason', 'Добавить причину', 'Pievienot iemeslu'),
      frame,
      lead: x(
        'The refusal itself is recorded and stays final, whatever happened to the reason.',
        'Сам отказ записан и остаётся окончательным, что бы ни случилось с причиной.',
        'Pats atteikums ir ierakstīts un paliek galīgs neatkarīgi no tā, kas notika ar iemeslu.',
      ),
      top: [{ kind: 'notice', alert: true, title: silent.title, text: silent.text }],
      blocks: [
        reason(
          x('Withdraw the reason', 'Отозвать причину', 'Atsaukt iemeslu'),
          typed,
          x('If the reason arrived, withdrawing takes it back. The refusal stays.', 'Если причина дошла, отзыв забирает её назад. Отказ остаётся.', 'Ja iemesls pienāca, atsaukšana to paņem atpakaļ. Atteikums paliek.'),
        ),
        { kind: 'facts', rows: [[x('Reason saved', 'Причина сохранена', 'Iemesls saglabāts'), ring(t.notKnown, 'open')], [t.trace, mono(trace(w.pair))], ...what] },
      ],
    }),
    'reason-saved': () => ({
      title: x('The reason is saved', 'Причина сохранена', 'Iemesls ir saglabāts'),
      frame,
      lead: x(
        `${agent.name} and ${air} receive it as an addition to your refusal. The receipt was signed before it, so the reason is not in it.`,
        `${agent.name} и ${air} получают её как дополнение к отказу. Квитанция подписана раньше, поэтому причины в ней нет.`,
        `${agent.name} un ${air} to saņem kā papildinājumu atteikumam. Kvīts parakstīta agrāk, tāpēc iemesla tajā nav.`,
      ),
      blocks: [{ kind: 'facts', rows: [[x('Reason', 'Причина', 'Iemesls'), [typed, day('14:15')]], ...what] }],
      acts: { receipt, home: { text: t.home, kind: 'plain' } },
    }),
    'reason-withdrawn': () => ({
      title: x('The reason was withdrawn', 'Причина отозвана', 'Iemesls ir atsaukts'),
      frame,
      lead: x(
        'PactLatch recorded the withdrawal and keeps no reason. The refusal stands as it was recorded.',
        'PactLatch записал отзыв и причину не хранит. Отказ остаётся таким, каким записан.',
        'PactLatch ierakstīja atsaukšanu un iemeslu neglabā. Atteikums paliek tāds, kāds ierakstīts.',
      ),
      blocks: [{ kind: 'facts', rows: [[x('Reason', 'Причина', 'Iemesls'), [ring(x('Withdrawn', 'Отозвана', 'Atsaukts'), 'over'), day('14:16')]], ...what] }],
      acts: { receipt, home: { text: t.home, kind: 'plain' } },
    }),
    reopen: () => ({
      title: x('Already refused', 'Отказ уже записан', 'Atteikums jau ierakstīts'),
      frame,
      lead: x(
        'You refused this offer earlier. Opening the link again runs nothing, and the decision cannot be changed here.',
        'От этого предложения вы отказались раньше. Повторное открытие ссылки ничего не запускает, и изменить решение здесь нельзя.',
        'No šī piedāvājuma jūs atteicāties agrāk. Saites atkārtota atvēršana neko nepalaiž, un lēmumu šeit mainīt nevar.',
      ),
      blocks: [{ kind: 'facts', rows: [...what, [x('Run by opening this link', 'Запущено открытием ссылки', 'Palaists, atverot saiti'), t.nothing], [t.charged, t.nothing]] }],
      acts: { receipt },
    }),
  };
  return states[state]?.();
};

// An open offer and one that expired have a page each: only an open one can still be gone back to and approved.
const request: AppBuild = (state, locale, w) => {
  const { x, d, t, air, env, day } = kit(locale);
  const silent = noAnswer(locale);
  const shop = d.shop;
  const offer: Rows[number] = [t.offer, [mono(IDS.offer), x('flight from Riga to Lisbon', 'рейс из Риги в Лиссабон', 'lidojums no Rīgas uz Lisabonu')]];
  const consent: Rows[number] = [x('Consent given by asking', 'Согласие этим запросом', 'Piekrišana ar šo lūgumu'), x('None. A consent that became void stays void.', 'Не даётся. Утратившее силу согласие не возвращается.', 'Netiek dota. Spēku zaudējusi piekrišana neatgriežas.')];
  const told: Rows[number] = [x(`What ${agent.name} is told`, `Что получит ${agent.name}`, `Ko saņems ${agent.name}`), x('To request a new offer for the same flight', 'Запросить новое предложение на тот же рейс', 'Lūgt jaunu piedāvājumu tam pašam lidojumam')];
  // One question for the three offers that can no longer be approved: each says why, and leads back to its own page.
  const askEnded = (why: string, ended: Rows[number], back: { text: string; says: string }): AppSpec => ({
      title: t.other,
      frame,
      lead: why,
      marks: [env],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [d.c.labels.recipient, [air, mono(d.recipient.domain), ring(t.domain, 'held')]],
            offer,
            ended,
            told,
            consent,
          ],
        },
      ],
      acts: {
        request: {
          text: t.other,
          says: x(
            `${agent.name} asks ${air} for a new offer. Asking approves nothing, and nothing is charged.`,
            `${agent.name} просит у ${air} новое предложение. Сам запрос ничего не одобряет, ничего не списывается.`,
            `${agent.name} lūdz ${air} jaunu piedāvājumu. Lūgums neko neapstiprina, un nekas netiek iekasēts.`,
          ),
        },
        back,
      },
    });
  const silence = (hm: string): Rows[number] => [
    x(`If no offer comes by ${hm} EET`, `Если до ${hm} EET предложения нет`, `Ja līdz ${hm} EET piedāvājuma nav`),
    x('The request ends and you are told. Silence is never an approval.', 'Запрос закрывается, и вам сообщают. Молчание никогда не означает согласия.', 'Pieprasījums beidzas, un jums paziņo. Klusēšana nekad nav apstiprinājums.'),
  ];
  const asking = (name: string) => ({
    text: t.other,
    says: x(
      `${agent.name} asks ${name} for a new offer. An offer that is still open is closed without approval, and nothing is charged.`,
      `${agent.name} просит у ${name} новое предложение. Ещё открытое предложение закрывается без одобрения, ничего не списывается.`,
      `${agent.name} lūdz ${name} jaunu piedāvājumu. Vēl atvērts piedāvājums tiek slēgts bez apstiprinājuma, un nekas netiek iekasēts.`,
    ),
  });
  // The two ways forward before the request is sent, for whoever made the offer.
  const ask = (name: string, back = t.back) => ({
    request: asking(name),
    back: {
      text: back,
      says: x('Nothing is sent. An open offer stays open until its deadline.', 'Ничего не отправляется. Открытое предложение остаётся открытым до своего срока.', 'Nekas netiek sūtīts. Atvērts piedāvājums paliek atvērts līdz savam termiņam.'),
    },
  });
  const lead = (name: string) =>
    x(
      `${agent.name} will be told to ask ${name} for a new offer. Nothing is approved by asking, and you decide again when a new offer exists.`,
      `${agent.name} получит указание запросить у ${name} новое предложение. Сам запрос ничего не одобряет, а когда появится новое предложение, вы решите заново.`,
      `${agent.name} saņems norādi lūgt ${name} jaunu piedāvājumu. Lūgums neko neapstiprina, un, kad būs jauns piedāvājums, jūs lemsiet no jauna.`,
    );
  const asked = (name: string) =>
    x(
      `${agent.name} was told to ask ${name} for a new offer, and you will be asked again when one exists. Until then nothing is approved and nothing is charged.`,
      `${agent.name} получил указание запросить у ${name} новое предложение, и когда оно появится, вас спросят снова. До тех пор ничего не одобрено и не списано.`,
      `${agent.name} saņēma norādi lūgt ${name} jaunu piedāvājumu, un, kad tāds būs, jums jautās vēlreiz. Līdz tam nekas nav apstiprināts un nekas nav iekasēts.`,
    );
  const waits = (hm: string): Rows[number] => [x('Request', 'Запрос', 'Pieprasījums'), [ring(x('Waiting for a new offer', 'Ждёт нового предложения', 'Gaida jaunu piedāvājumu'), 'open'), day(hm)]];
  const order: Rows[number] = [x('Order', 'Заказ', 'Pasūtījums'), x('Three items that run whole or not at all', 'Три позиции: выполняются только вместе', 'Trīs pozīcijas: tiek izpildītas tikai visas kopā')];
  const single: Rows[number] = [x('Order', 'Заказ', 'Pasūtījums'), d.shopOrder.item];
  const orderAsk = (site: { name: string; domain: string }, what: Rows[number], back: string): AppSpec => ({
    title: t.other,
    frame,
    lead: lead(site.name),
    marks: [env],
    blocks: [{ kind: 'facts', rows: [[d.c.labels.recipient, [site.name, mono(site.domain), ring(t.domain, 'held')]], what, consent] }],
    acts: ask(site.name, back),
  });
  const orderAsked = (name: string, what: Rows[number], from: string, until: string): AppSpec => ({
    title: x('A new order was requested', 'Новый заказ запрошен', 'Jauns pasūtījums pieprasīts'),
    frame,
    lead: asked(name),
    blocks: [{ kind: 'facts', rows: [waits(from), what, consent, silence(until), env] }],
    acts: { home: { text: t.home, kind: 'quiet' } },
  });
  const cannot = x('New terms cannot be requested', 'Запросить новые условия нельзя', 'Jaunus noteikumus nevar pieprasīt');
  const states: Record<string, () => AppSpec> = {
    confirm: () => ({
      title: t.other,
      frame,
      lead: lead(air),
      marks: [env],
      blocks: [{ kind: 'facts', rows: [[d.c.labels.recipient, [air, mono(d.recipient.domain), ring(t.domain, 'held')]], offer, told, consent] }],
      // The page is opened from either revision, so the ways back name them.
      acts: {
        ...ask(air, x('Back to revision 1', 'Назад к версии 1', 'Atpakaļ pie 1. versijas')),
        'back-revised': {
          text: x('Back to revision 2', 'Назад к версии 2', 'Atpakaļ pie 2. versijas'),
          says: x(`Nothing is sent. The offer of ${d.now} stays open until its deadline.`, `Ничего не отправляется. Предложение на ${d.now} остаётся открытым до своего срока.`, `Nekas netiek sūtīts. Piedāvājums par ${d.now} paliek atvērts līdz savam termiņam.`),
        },
      },
      events: {
        'not-sent': x('The server did not answer', 'Сервер не ответил', 'Serveris neatbildēja'),
        unavailable: x('The airline does not answer', 'Авиакомпания не отвечает', 'Aviokompānija neatbild'),
        closed: x('The operation is closed', 'Операция уже закрыта', 'Operācija jau ir slēgta'),
      },
    }),
    'confirm-expired': () =>
      askEnded(
        x(
        `The offer of ${d.now} ended at 14:40 EET. ${agent.name} will be told to ask ${air} for a new one, and you decide again when it exists.`,
        `Предложение на ${d.now} закончилось в 14:40 EET. ${agent.name} получит указание запросить у ${air} новое, и когда оно появится, вы решите заново.`,
        `Piedāvājums par ${d.now} beidzās plkst. 14:40 EET. ${agent.name} saņems norādi lūgt ${air} jaunu, un, kad tāds būs, jūs lemsiet no jauna.`,
      ),
        [x('Ended', 'Закончилось', 'Beidzās'), d.at.decideBy],
        {
          text: x('Back to the expired offer', 'Назад к предложению', 'Atpakaļ pie piedāvājuma'),
          says: x('Nothing is sent. The offer has already ended.', 'Ничего не отправляется. Предложение уже закончилось.', 'Nekas netiek sūtīts. Piedāvājums jau ir beidzies.'),
        },
      ),
    'confirm-expired-approved': () =>
      askEnded(
        x(
          `You approved ${d.now} in time, but the offer ended at 14:40 EET before anything was sent. ${agent.name} will be told to ask ${air} for a new one, and you decide again.`,
          `Вы одобрили ${d.now} вовремя, но в 14:40 EET предложение закончилось, и ничего не было отправлено. ${agent.name} получит указание запросить у ${air} новое, и вы решите заново.`,
          `Jūs laikus apstiprinājāt ${d.now}, taču plkst. 14:40 EET piedāvājums beidzās, pirms kaut kas tika nosūtīts. ${agent.name} saņems norādi lūgt ${air} jaunu, un jūs lemsiet no jauna.`,
        ),
        [x('Ended', 'Закончилось', 'Beidzās'), d.at.decideBy],
        {
          text: x('Back to the result', 'Назад к результату', 'Atpakaļ pie rezultāta'),
          says: x('Nothing is sent. Your approval ended with the offer.', 'Ничего не отправляется. Ваше одобрение закончилось вместе с предложением.', 'Nekas netiek sūtīts. Jūsu apstiprinājums beidzās kopā ar piedāvājumu.'),
        },
      ),
    'confirm-dropped': () =>
      askEnded(
        x(
          `You dropped the step at ${air}, and its saved terms are closed. ${agent.name} will be told to ask for a new offer, and you decide again when it exists.`,
          `Вы отказались от шага в ${air}, и сохранённые условия закрыты. ${agent.name} получит указание запросить новое предложение, и когда оно появится, вы решите заново.`,
          `Jūs atteicāties no soļa pakalpojumā ${air}, un saglabātie noteikumi ir slēgti. ${agent.name} saņems norādi lūgt jaunu piedāvājumu, un, kad tāds būs, jūs lemsiet no jauna.`,
        ),
        [x('The saved terms', 'Сохранённые условия', 'Saglabātie noteikumi'), x('Closed by you', 'Закрыты вами', 'Jūsu slēgti')],
        {
          text: x('Back to the dropped step', 'Назад к отменённому шагу', 'Atpakaļ pie atmestā soļa'),
          says: x('Nothing is sent. The step stays dropped.', 'Ничего не отправляется. Шаг остаётся отменённым.', 'Nekas netiek sūtīts. Solis paliek atmests.'),
        },
      ),
    'confirm-order': () => orderAsk(shop, order, x('Back to the order', 'Назад к заказу', 'Atpakaļ pie pasūtījuma')),
    'confirm-shop': () => orderAsk(d.shopOrder, single, x('Back to the shop', 'Назад в магазин', 'Atpakaļ uz veikalu')),
    'not-sent': () => ({
      title: t.other,
      frame,
      lead: lead(air),
      marks: [env],
      top: [
        {
          kind: 'notice',
          alert: true,
          title: silent.title,
          text: x(
            'It is not known whether PactLatch received the request. Ask again: the same request is never carried out twice.',
            'Неизвестно, получил ли PactLatch запрос. Запросите снова: один и тот же запрос дважды не выполняется.',
            'Nav zināms, vai PactLatch saņēma pieprasījumu. Lūdziet vēlreiz: viens un tas pats pieprasījums divreiz netiek izpildīts.',
          ),
        },
      ],
      blocks: [{ kind: 'facts', rows: [[x('Request', 'Запрос', 'Pieprasījums'), ring(x('Not known whether it arrived', 'Неизвестно, дошёл ли', 'Nav zināms, vai pienāca'), 'open')], [t.trace, mono(trace(w.pair))], offer, told, consent] }],
      acts: {
        request: asking(air),
        withdraw: {
          text: x('Withdraw the request', 'Отозвать запрос', 'Atsaukt pieprasījumu'),
          says: x('If the request arrived, it is taken back. The next page shows what is recorded.', 'Если запрос дошёл, он забирается назад. Следующая страница показывает, что записано.', 'Ja pieprasījums pienāca, tas tiek paņemts atpakaļ. Nākamā lapa rāda, kas ir ierakstīts.'),
        },
      },
    }),
    withdrawn: () => ({
      title: x('The request was withdrawn', 'Запрос отозван', 'Pieprasījums ir atsaukts'),
      frame,
      lead: x(
        `PactLatch recorded the withdrawal, so ${agent.name} asks for no new offer. The decision page shows whether the present offer is still open.`,
        `PactLatch записал отзыв, поэтому ${agent.name} не запрашивает новое предложение. Открыто ли нынешнее, видно на странице решения.`,
        `PactLatch ierakstīja atsaukšanu, tāpēc ${agent.name} jaunu piedāvājumu nelūdz. Vai pašreizējais vēl ir atvērts, redzams lēmuma lapā.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Request', 'Запрос', 'Pieprasījums'), [ring(x('Withdrawn', 'Отозван', 'Atsaukts'), 'over'), day('14:11')]],
            [t.offer, [mono(IDS.offer), x(`open, ${t.known}`, `открыто, ${t.known}`, `atvērts, ${t.known}`)]],
            [t.deadline, d.at.decideBy],
            consent,
            env,
          ],
        },
      ],
      acts: { decide: { text: x('Open the decision', 'Открыть решение', 'Atvērt lēmumu'), kind: 'primary' }, home: { text: t.home, kind: 'plain' } },
    }),
    requested: () => ({
      title: x('New terms requested', 'Новые условия запрошены', 'Jauni noteikumi pieprasīti'),
      frame,
      lead: asked(air),
      blocks: [
        {
          kind: 'facts',
          rows: [
            waits('14:42'),
            [x('Offer you were shown', 'Показанное вам предложение', 'Jums rādītais piedāvājums'), [mono(IDS.offer), x('closed, nothing was sent', 'закрыто, ничего не отправлено', 'slēgts, nekas nav nosūtīts')]],
            consent,
            silence('14:57'),
            env,
          ],
        },
      ],
      acts: { home: { text: t.home, kind: 'quiet' } },
      events: {
        offered: x(`${air} sent a new offer`, `${air} прислала новое предложение`, `${air} atsūtīja jaunu piedāvājumu`),
        revised: x('Other branch: revision 2 came', 'Другая ветка: пришла версия 2', 'Cits zars: pienāca 2. versija'),
      },
    }),
    'requested-order': () => orderAsked(shop.name, order, '14:15', '14:30'),
    'requested-shop': () => orderAsked(d.shopOrder.name, single, '14:42', '14:57'),
    unavailable: () => ({
      title: cannot,
      frame,
      lead: x(
        `${air} does not answer requests for a new offer now. Nothing was approved or charged, and no request was left waiting.`,
        `${air} сейчас не отвечает на запросы нового предложения. Ничего не одобрено и не списано, и ни один запрос не оставлен в ожидании.`,
        `${air} pašlaik neatbild uz jauna piedāvājuma lūgumiem. Nekas nav apstiprināts vai iekasēts, un neviens pieprasījums nav atstāts gaidot.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Reason', 'Причина', 'Iemesls'), x('The source is unavailable', 'Источник недоступен', 'Avots nav pieejams')],
            offer,
            [t.charged, t.nothing],
          ],
        },
      ],
      acts: { dismiss: { text: t.home, kind: 'quiet' } },
    }),
    closed: () => ({
      title: cannot,
      frame,
      lead: x(
        'This operation is already closed, and a closed operation never gets new terms. Nothing was sent.',
        'Эта операция уже закрыта, а закрытая операция новых условий не получает. Ничего не отправлено.',
        'Šī operācija jau ir slēgta, un slēgta operācija jaunus noteikumus nesaņem. Nekas nav nosūtīts.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Reason', 'Причина', 'Iemesls'), x('The operation is closed', 'Операция закрыта', 'Operācija ir slēgta')],
            offer,
            [x('For the same flight', 'На тот же рейс', 'Tam pašam lidojumam'), x(`${agent.name} starts a new operation, and you decide on it anew`, `${agent.name} начинает новую операцию, и вы решаете по ней заново`, `${agent.name} sāk jaunu operāciju, un jūs par to lemjat no jauna`)],
          ],
        },
      ],
      acts: { dismiss: { text: t.home, kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

export const d01a: Record<string, Entry> = {
  'D01-APPROVE': {
    build: approve,
    frame: 'gate',
    base: 'one-time',
    noun: ['the decision', 'решение', 'lēmums'],
    part: ['The cancellation terms', 'условия отмены', 'atcelšanas noteikumi'],
    plain: ['Decision on an offer', 'Решение по предложению', 'Lēmums par piedāvājumu'],
    says: {
      reopen: [
        'You opened this decision again. It is the same offer with the same deadline, and nothing was decided or sent while it was closed.',
        'Вы снова открыли это решение. Предложение и срок те же, и пока страница была закрыта, ничего не решено и не отправлено.',
        'Jūs atvērāt šo lēmumu vēlreiz. Piedāvājums un termiņš ir tie paši, un, kamēr lapa bija aizvērta, nekas nav izlemts un nekas nav nosūtīts.',
      ],
    },
  },
  'D01-DIFF': {
    build: diff,
    frame: 'gate',
    base: 'fee-changed',
    noun: ['the comparison', 'сравнение', 'salīdzinājums'],
    part: ['The verdict of the comparison', 'итог сравнения', 'salīdzinājuma slēdziens'],
    says: {
      stale: [
        'The terms may have changed again since this comparison was made. Refresh before you decide.',
        'С момента этого сравнения условия могли измениться ещё раз. Обновите страницу перед решением.',
        'Kopš šī salīdzinājuma noteikumi varēja mainīties vēlreiz. Atsvaidziniet pirms lēmuma.',
      ],
      offline: [
        'This comparison was loaded before the connection was lost and may be behind the offer. Nothing is decided or sent from here until the connection returns.',
        'Это сравнение загружено до потери соединения и может отставать от предложения. Отсюда ничего не решается и не отправляется, пока соединение не вернётся.',
        'Šis salīdzinājums ielādēts pirms savienojuma zuduma un var atpalikt no piedāvājuma. No šejienes nekas netiek izlemts un nekas netiek sūtīts, līdz savienojums atgriežas.',
      ],
    },
  },
  'D01-DENY': {
    build: refusal,
    frame: 'gate',
    base: 'denied',
    noun: ['the decision', 'решение', 'lēmums'],
    part: ['The reason of the refusal', 'причина отказа', 'atteikuma iemesls'],
    plain: ['Your decision on the offer', 'Ваше решение по предложению', 'Jūsu lēmums par piedāvājumu'],
    says: {
      stale: [
        'The refusal is final and does not change. Refresh to see whether a reason or a receipt was added since.',
        'Отказ окончателен и не меняется. Обновите страницу, чтобы увидеть, добавлены ли с тех пор причина или квитанция.',
        'Atteikums ir galīgs un nemainās. Atsvaidziniet, lai redzētu, vai kopš tā laika pievienots iemesls vai kvīts.',
      ],
      offline: [
        'The refusal was recorded before the connection was lost and stays final. A reason cannot be saved until the connection returns.',
        'Отказ записан до потери соединения и остаётся окончательным. Причину нельзя сохранить, пока соединение не вернётся.',
        'Atteikums ierakstīts pirms savienojuma zuduma un paliek galīgs. Iemeslu nevar saglabāt, līdz savienojums atgriežas.',
      ],
    },
  },
  'D01-REQUEST-NEW': {
    build: request,
    frame: 'gate',
    base: 'confirm',
    noun: ['the request for new terms', 'запрос новых условий', 'jaunu noteikumu pieprasījums'],
    part: ['The present revision of the offer', 'нынешняя версия условий предложения', 'piedāvājuma pašreizējā noteikumu versija'],
    says: {
      stale: [
        'The offer may have changed or expired since this page was loaded. Refresh before you ask.',
        'С момента загрузки страницы предложение могло измениться или истечь. Обновите страницу перед запросом.',
        'Kopš lapas ielādes piedāvājums varēja mainīties vai beigties. Atsvaidziniet pirms lūguma.',
      ],
      offline: [
        'Nothing is asked of the agent until the connection returns. An open offer keeps its deadline meanwhile.',
        'Пока соединение не вернётся, агенту ничего не передаётся. Срок открытого предложения при этом не сдвигается.',
        'Līdz savienojums atgriežas, aģentam nekas netiek nodots. Atvērta piedāvājuma termiņš tikmēr nemainās.',
      ],
      reopen: [
        'Nothing was asked while this page was closed. The offer may have expired since.',
        'Пока страница была закрыта, ничего не запрошено. Срок предложения с тех пор мог истечь.',
        'Kamēr lapa bija aizvērta, nekas nav pieprasīts. Piedāvājuma termiņš kopš tā laika varēja beigties.',
      ],
    },
  },
};
