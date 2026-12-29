// D01, the decision: an approval asked of a person, what was agreed beside what holds now, the refusal, and the request for new terms.
// Every name, amount, rate, card and moment is fictional.
import { AGREED, DELTA, NOW, SITES, agent, airline, money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Tone } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Frame, Say } from '../spec';
import { ORG, PEOPLE, standard } from './common';
import { HOTEL_LIMIT, IDS, ITEMS, deal, mark } from './deal';

type Rows = [string, Cell | Cell[]][];
type Line = Extract<Block, { kind: 'compare' }>['rows'][number];

// The person is signed in on every page of the decision.
const frame: Frame = { signed: true };
const mono = (text: string): Cell => ({ text, code: true });
const ring = (text: string, tone: Tone): Cell => ({ text, tone });
// What the airline's own record shows after the write: the approved total and 7.00 EUR more.
const OBSERVED = NOW.total + DELTA;
// The three orders of the trip, as agreed and as they stand now.
const TRIP = { agreed: AGREED.total + ITEMS.hotel + ITEMS.book, now: ITEMS.flight + ITEMS.hotel + ITEMS.book };
// What the standing grant at Linnet Air has already paid for, in the scene where it cannot cover the order.
const SPENT = 6000;

const kit = (locale: Locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const air = d.recipient.name;
  const m = (minor: number) => money(minor, locale);
  const t = {
    title: x(`Flight booking at ${air}`, `Бронирование рейса в ${air}`, `Lidojuma rezervācija: ${air}`),
    domain: x('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'),
    person: x('Person', 'Человек', 'Persona'),
    atlas: x(`${agent.name}, instance Laptop`, `${agent.name}, экземпляр «Ноутбук»`, `${agent.name}, eksemplārs „Klēpjdators“`),
    basis: x('Basis', 'Основание', 'Pamats'),
    once: x('One-time permission', 'Разовое разрешение', 'Vienreizēja atļauja'),
    offer: x('Offer', 'Предложение', 'Piedāvājums'),
    revision: x('Revision', 'Версия условий', 'Noteikumu versija'),
    deadline: x('Decide by', 'Решить до', 'Lēmuma termiņš'),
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
    refuse: x('Refuse', 'Отказать', 'Atteikt'),
    refused: x(
      `Nothing is carried out and nothing is charged. The refusal is final, and ${agent.name} is told.`,
      `Ничего не выполняется и ничего не списывается. Отказ окончателен, ${agent.name} о нём узнаёт.`,
      `Nekas netiek izpildīts un nekas netiek iekasēts. Atteikums ir galīgs, un ${agent.name} par to uzzina.`,
    ),
    opens: x(
      'Shows every term, agreed beside now. Nothing is approved by opening it.',
      'Показывает каждое условие: согласованное рядом с нынешним. Открытие ничего не согласует.',
      'Rāda katru noteikumu: saskaņoto blakus pašreizējam. Atvēršana neko neapstiprina.',
    ),
    other: x('Ask for new terms', 'Запросить новые условия', 'Lūgt jaunus noteikumus'),
    otherSays: x(
      `Nothing is approved. You confirm on the next page, and ${agent.name} then asks ${air} for a new offer.`,
      `Ничего не согласуется. Вы подтверждаете на следующей странице, и ${agent.name} просит у ${air} новое предложение.`,
      `Nekas netiek apstiprināts. Jūs apstiprināt nākamajā lapā, un ${agent.name} lūdz ${air} jaunu piedāvājumu.`,
    ),
    back: x('Back to the decision', 'Назад к решению', 'Atpakaļ pie lēmuma'),
    history: x('Open the history', 'Открыть историю', 'Atvērt vēsturi'),
    receipt: x('Open the receipt', 'Открыть квитанцию', 'Atvērt kvīti'),
    expired: x('The offer expired', 'Срок предложения истёк', 'Piedāvājuma termiņš beidzās'),
  };
  // Who receives the order, for whom, and the only name that recipient has for the agent.
  const who = (name: string, domain: string, local: string): Rows => [
    [d.c.labels.recipient, [name, mono(domain), ring(t.domain, 'held')]],
    [t.person, PEOPLE.owner],
    [d.c.labels.agent, t.atlas],
    [x(`${name} knows ${agent.name} as`, `${name} знает ${agent.name} как`, `${name} pazīst ${agent.name} kā`), mono(local)],
  ];
  const rev = (n: number, shown: string) => x(`${n}, shown ${shown}`, `${n}, показана ${shown}`, `${n}., rādīta ${shown}`);
  // The flight with every part of its amount, in one revision.
  const offer = (r: typeof NOW, shown: string): Rows => [
    [d.c.labels.flight, d.route],
    [d.c.labels.departs, d.c.flight.departs],
    [d.c.terms.cancellation, d.c.termValues.cancellation],
    [d.c.terms.fare, m(r.fare)],
    [d.c.terms.fee, m(r.fee)],
    [d.c.terms.total, m(r.total)],
    [t.revision, rev(r.revision, shown)],
  ];
  const deadline: Rows = [
    [t.deadline, [d.at.decideBy, d.at.left]],
    [x('When the time runs out', 'Когда время выйдет', 'Kad laiks beidzas'), x('The offer expires. Nothing is submitted for you.', 'Предложение истекает. За вас ничего не отправляется.', 'Piedāvājums beidzas. Jūsu vietā nekas netiek nosūtīts.')],
  ];
  const compare = (caption: string, rows: Line[], sum = true, cols: [string, string] = [d.c.labels.agreed, d.c.labels.now], same = t.same): Block => ({ kind: 'compare', caption, cols, same, rows, sum });
  // The terms of the flight, one to a row. The fee is the only one that changed between revision 1 and revision 2.
  const flight = {
    same: [
      { term: d.c.labels.flight, both: d.route },
      { term: d.c.labels.departs, both: d.c.flight.departs },
      { term: d.c.terms.passenger, both: d.c.termValues.passenger },
      { term: d.c.terms.baggage, both: d.c.termValues.baggage },
    ] as Line[],
    cancel: { term: d.c.terms.cancellation, both: d.c.termValues.cancellation } as Line,
    fare: { term: d.c.terms.fare, both: m(NOW.fare) } as Line,
    fee: { term: d.c.terms.fee, a: m(AGREED.fee), b: m(NOW.fee), changed: true, why: d.c.review.feeReason } as Line,
    total: { term: d.c.terms.total, a: d.agreed, b: d.now, changed: true, why: x(`${d.delta} because of the fee`, `${d.delta} из-за сбора`, `${d.delta} nodevas dēļ`) } as Line,
  };
  const deny: Say = { text: t.refuse, says: t.refused };
  return { x, d, t, m, air, who, here: who(air, d.recipient.domain, d.recipient.local), rev, offer, deadline, compare, flight, deny };
};

const approve: AppBuild = (state, locale, w) => {
  const { x, d, t, m, air, who, here, rev, offer, deadline, compare, flight, deny } = kit(locale);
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
  const first = x('First approval', 'Первое согласование', 'Pirmais apstiprinājums');
  const second = x('Second approval', 'Второе согласование', 'Otrais apstiprinājums');
  const second2 = x(`Revision 2, ${d.now}`, `Версия условий 2, ${d.now}`, `2. noteikumu versija, ${d.now}`);
  const states: Record<string, () => AppSpec> = {
    'one-time': () => ({
      title: t.title,
      frame,
      lead: x(
        `${agent.name} asks to book this flight for you. It is a one-time permission: it covers this booking and creates no grant.`,
        `${agent.name} просит забронировать для вас этот рейс. Это разовое разрешение: оно действует для одной этой брони и не создаёт поручения.`,
        `${agent.name} lūdz rezervēt jums šo lidojumu. Tā ir vienreizēja atļauja: tā attiecas uz šo vienu rezervāciju un nerada pilnvarojumu.`,
      ),
      blocks: [
        { kind: 'facts', rows: [...here, [t.basis, t.once]] },
        { kind: 'facts', rows: [...offer(AGREED, d.at.offered), ...deadline] },
        {
          kind: 'acts',
          links: [w.link('diff', x('Compare the terms', 'Сверить условия', 'Salīdzināt noteikumus')), w.link('details', x('Open the facts', 'Открыть факты', 'Atvērt faktus')), w.link('history', t.history)],
        },
      ],
      acts: {
        approve: { text: x(`Approve ${d.agreed}`, `Одобрить ${d.agreed}`, `Apstiprināt ${d.agreed}`), says: yes(d.agreed) },
        deny,
        'request-change': { text: t.other, says: t.otherSays },
      },
      events: { revised: x(`${air} sent revision 2`, `${air} прислал версию условий 2`, `${air} atsūtīja 2. noteikumu versiju`), expired: t.expired },
    }),
    'standing-grant': () => ({
      title: x(`Standing grant for ${air}`, `Поручение для ${air}`, `Pilnvarojums: ${air}`),
      frame,
      lead: x(
        `${agent.name} asks for a standing grant: it could book flights at ${air} without asking you each time. A one-time approval never creates a grant: only this separate decision does.`,
        `${agent.name} просит поручение: он сможет бронировать рейсы в ${air}, не спрашивая вас каждый раз. Разовое согласование никогда не создаёт поручение: его создаёт только это отдельное решение.`,
        `${agent.name} lūdz pilnvarojumu: tas varētu rezervēt lidojumus pie ${air}, nejautājot jums katru reizi. Vienreizēja apstiprināšana nekad nerada pilnvarojumu: to rada tikai šis atsevišķais lēmums.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...here,
            [t.basis, x('A standing grant, created by this decision', 'Поручение, создаётся этим решением', 'Pilnvarojums, ko rada šis lēmums')],
            [x('What it allows', 'Что оно разрешает', 'Ko tas atļauj'), x(`Booking flights at ${air}`, `Бронировать рейсы в ${air}`, `Rezervēt lidojumus pie ${air}`)],
            [x('Limit', 'Лимит', 'Limits'), x(`${limit} in total for the whole period`, `${limit} всего за весь срок`, `${limit} kopā par visu termiņu`)],
            [x('Period', 'Срок', 'Termiņš'), x('From 29 Dec 2026 to 28 Feb 2027', 'С 29 декабря 2026 по 28 февраля 2027', 'No 2026. gada 29. decembra līdz 2027. gada 28. februārim')],
            [
              x('Ends', 'Заканчивается', 'Beidzas'),
              x('28 Feb 2027, 23:59 EET. After that every booking needs your decision.', '28 февраля 2027, 23:59 EET. После этого каждая бронь требует вашего решения.', '2027. gada 28. februārī, 23:59 EET. Pēc tam katrai rezervācijai vajadzīgs jūsu lēmums.'),
            ],
            [
              x('Never covered', 'Никогда не покрывает', 'Nekad neaptver'),
              x('A price or a term that changed after the offer was shown', 'Цену или условие, изменившиеся после показа предложения', 'Cenu vai noteikumu, kas mainījies pēc piedāvājuma parādīšanas'),
            ],
            [x('Booked or charged now', 'Забронировано или списано сейчас', 'Tagad rezervēts vai iekasēts'), t.nothing],
          ],
        },
      ],
      acts: {
        'approve-grant': {
          text: x('Create the grant', 'Создать поручение', 'Izveidot pilnvarojumu'),
          says: x(
            `Until 28 Feb 2027 ${agent.name} may book flights at ${air} within ${limit} without asking you. You can revoke the grant at any time.`,
            `До 28 февраля 2027 ${agent.name} может бронировать рейсы в ${air} в пределах ${limit}, не спрашивая вас. Поручение можно отозвать в любой момент.`,
            `Līdz 2027. gada 28. februārim ${agent.name} drīkst rezervēt lidojumus pie ${air} ${limit} robežās, jums nejautājot. Pilnvarojumu var atsaukt jebkurā brīdī.`,
          ),
        },
        deny: {
          text: t.refuse,
          says: x(
            `No grant is created and nothing is booked. The refusal is final, and ${agent.name} is told.`,
            `Поручение не создаётся, ничего не бронируется. Отказ окончателен, ${agent.name} о нём узнаёт.`,
            `Pilnvarojums netiek izveidots, un nekas netiek rezervēts. Atteikums ir galīgs, un ${agent.name} par to uzzina.`,
          ),
        },
        'edit-limits': {
          text: x('Change the limits', 'Изменить лимиты', 'Mainīt limitus'),
          says: x('Set a lower limit or an earlier end first. Nothing is created by opening it.', 'Сначала задайте меньший лимит или более ранний срок. Открытие ничего не создаёт.', 'Vispirms iestatiet mazāku limitu vai agrāku termiņu. Atvēršana neko nerada.'),
        },
      },
    }),
    'changed-fee': () => ({
      title: x('The price changed before payment', 'Цена изменилась до оплаты', 'Cena mainījās pirms maksājuma'),
      frame,
      lead: x(
        `You agreed to ${d.agreed} and ${air} now asks ${d.now}, so that consent is void and nothing was charged.`,
        `Вы согласовали ${d.agreed}, а ${air} теперь просит ${d.now}: то согласие недействительно, и ничего не списано.`,
        `Jūs piekritāt ${d.agreed}, bet ${air} tagad prasa ${d.now}: tā piekrišana vairs nav spēkā, un nekas nav iekasēts.`,
      ),
      blocks: [{ kind: 'terms' }],
      acts: { 'review-changes': { text: d.c.actions.review, says: t.opens }, deny },
    }),
    'changed-nonprice': () => ({
      title: x('The cancellation terms changed', 'Условия отмены изменились', 'Atcelšanas noteikumi mainījās'),
      frame,
      lead: x(
        `${hotel.name} still asks ${stay}, but free cancellation was removed. That is a material change: your earlier consent is void, and nothing was reserved or charged.`,
        `${hotel.name} по-прежнему просит ${stay}, но бесплатная отмена убрана. Это существенное изменение: прежнее согласие недействительно, ничего не забронировано и не списано.`,
        `${hotel.name} joprojām prasa ${stay}, taču bezmaksas atcelšana ir noņemta. Tā ir būtiska izmaiņa: iepriekšējā piekrišana vairs nav spēkā, nekas nav rezervēts un nekas nav iekasēts.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...who(hotel.name, hotel.domain, hotel.link),
            [t.stay, d.items.hotel],
            [t.price, [stay, x('the same as agreed', 'та же, что согласована', 'tāda pati kā saskaņotā')]],
            [d.c.terms.cancellation, ring(x('Changed: no longer free', 'Изменилось: больше не бесплатная', 'Mainīts: vairs nav bez maksas'), 'alert')],
            [
              x('Grant limit', 'Лимит поручения', 'Pilnvarojuma limits'),
              x(`${m(HOTEL_LIMIT)}. The price is under it, but a changed term is never covered.`, `${m(HOTEL_LIMIT)}. Цена в его пределах, но изменённое условие он не покрывает никогда.`, `${m(HOTEL_LIMIT)}. Cena ir tā robežās, taču mainītu noteikumu tas neaptver nekad.`),
            ],
          ],
        },
      ],
      acts: { 'review-changes': { text: d.c.actions.review, says: t.opens }, deny },
    }),
    'changed-audience': () => ({
      title: x('The audience of the post changed', 'Аудитория публикации изменилась', 'Ieraksta auditorija mainījās'),
      frame,
      lead: x(
        `You agreed to a post that only members of ${forum.name} can read. It would now be public, so that consent is void and nothing was published.`,
        `Вы согласовали публикацию, которую читают только участники ${forum.name}. Теперь она стала бы общедоступной, поэтому то согласие недействительно и ничего не опубликовано.`,
        `Jūs piekritāt ierakstam, ko var lasīt tikai ${forum.name} dalībnieki. Tagad tas būtu publisks, tāpēc tā piekrišana vairs nav spēkā un nekas nav publicēts.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...who(forum.name, forum.domain, forum.link),
            [x('What is asked', 'Что запрошено', 'Kas tiek lūgts'), x('Publish one post', 'Опубликовать одну запись', 'Publicēt vienu ierakstu')],
            [x('Audience, agreed', 'Аудитория, согласовано', 'Auditorija, saskaņots'), x('Members only', 'Только участники', 'Tikai dalībnieki')],
            [x('Audience, now', 'Аудитория, сейчас', 'Auditorija, tagad'), ring(x('Public: anyone, without signing in', 'Общедоступно: любой, без входа', 'Publiska: ikviens, bez pierakstīšanās'), 'alert')],
            [x('Published', 'Опубликовано', 'Publicēts'), t.nothing],
          ],
        },
      ],
      acts: { 'review-changes': { text: d.c.actions.review, says: t.opens }, deny },
    }),
    'revised-while-reading': () => ({
      title: t.title,
      frame,
      lead: x('This page shows revision 1, the one you were reading.', 'На странице показана версия условий 1: её вы читали.', 'Šajā lapā ir 1. noteikumu versija, ko jūs lasījāt.'),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x(`${air} sent revision 2`, `${air} прислал версию условий 2`, `${air} atsūtīja 2. noteikumu versiju`),
          text: x(
            'Revision 1 can no longer be approved, so its approval is not offered. Nothing was approved or charged, and your place on this page was kept.',
            'Версию 1 больше нельзя согласовать, поэтому согласование не предлагается. Ничего не согласовано и не списано, ваше место на странице сохранено.',
            '1. versiju vairs nevar apstiprināt, tāpēc apstiprināšana netiek piedāvāta. Nekas nav apstiprināts un nekas nav iekasēts, un jūsu vieta lapā ir saglabāta.',
          ),
        },
      ],
      blocks: [
        { kind: 'facts', rows: [...here, [x('State of revision 1', 'Состояние версии 1', '1. versijas stāvoklis'), ring(x('Replaced by revision 2', 'Заменена версией 2', 'Aizstāta ar 2. versiju'), 'over')]] },
        { kind: 'facts', rows: offer(AGREED, d.at.offered) },
      ],
      acts: {
        'review-new': {
          text: x('Review revision 2', 'Открыть версию 2', 'Skatīt 2. versiju'),
          says: x(
            'Opens the decision on revision 2 with its differences in view. Nothing is approved by opening it.',
            'Открывает решение по версии 2, отличия видны сразу. Открытие ничего не согласует.',
            'Atver lēmumu par 2. versiju ar redzamām atšķirībām. Atvēršana neko neapstiprina.',
          ),
        },
        deny,
      },
    }),
    'new-revision': () => ({
      title: t.title,
      frame,
      lead: x(
        `Revision 2 replaces the terms you agreed to, and the total is now ${d.now}. Your decision applies to revision 2 only: nothing was charged under revision 1.`,
        `Версия условий 2 заменяет согласованные вами условия, итог теперь ${d.now}. Ваше решение относится только к версии 2: по версии 1 ничего не списано.`,
        `2. noteikumu versija aizstāj jūsu saskaņotos noteikumus, un kopsumma tagad ir ${d.now}. Jūsu lēmums attiecas tikai uz 2. versiju: par 1. versiju nekas nav iekasēts.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...here,
            [
              t.basis,
              [t.once, x(`The grant for flights up to ${limit} never covers a changed price.`, `Поручение на рейсы до ${limit} никогда не покрывает изменённую цену.`, `Pilnvarojums lidojumiem līdz ${limit} nekad neaptver mainītu cenu.`)],
            ],
            [t.revision, rev(2, d.at.changed)],
            ...deadline,
          ],
        },
        compare(x('Terms of the flight, agreed and now', 'Условия рейса: согласовано и сейчас', 'Lidojuma noteikumi: saskaņots un tagad'), [...flight.same, flight.cancel, flight.fare, flight.fee, flight.total]),
        { kind: 'acts', links: [w.link('diff', x('Open the comparison', 'Открыть сравнение', 'Atvērt salīdzinājumu'))] },
      ],
      acts: { 'approve-new': { text: d.c.actions.approve, says: yes(d.now) }, deny, 'request-change': { text: t.other, says: t.otherSays } },
    }),
    'missing-fact': () => ({
      title: t.title,
      frame,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('A required fact is missing', 'Не хватает обязательного факта', 'Trūkst obligāta fakta'),
          text: x(
            `${air} did not send the cancellation terms of revision 2. The check is not known, so approval is not offered. Nothing was charged.`,
            `${air} не прислал условия отмены для версии 2. Проверка неизвестна, поэтому согласование не предлагается. Ничего не списано.`,
            `${air} neatsūtīja 2. versijas atcelšanas noteikumus. Pārbaude nav zināma, tāpēc apstiprināšana netiek piedāvāta. Nekas nav iekasēts.`,
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...here,
            [t.revision, rev(2, d.at.changed)],
            [t.verdict, mark(d.check.unknown)],
            [d.c.terms.cancellation, ring(t.notReceived, 'open')],
            [
              x('Known difference', 'Известное отличие', 'Zināmā atšķirība'),
              x(
                `${d.c.terms.fee}: ${m(AGREED.fee)} agreed, ${m(NOW.fee)} now. ${d.c.terms.total}: ${d.agreed} agreed, ${d.now} now.`,
                `${d.c.terms.fee}: согласовано ${m(AGREED.fee)}, сейчас ${m(NOW.fee)}. ${d.c.terms.total}: согласовано ${d.agreed}, сейчас ${d.now}.`,
                `${d.c.terms.fee}: saskaņots ${m(AGREED.fee)}, tagad ${m(NOW.fee)}. ${d.c.terms.total}: saskaņots ${d.agreed}, tagad ${d.now}.`,
              ),
            ],
            [x('Every term', 'Все условия', 'Visi noteikumi'), { text: x('Open the comparison', 'Открыть сравнение', 'Atvērt salīdzinājumu'), href: w.to('diff') }],
          ],
        },
      ],
      acts: {
        'refresh-facts': {
          text: x('Read the facts again', 'Запросить факты снова', 'Nolasīt faktus vēlreiz'),
          says: x(`Asks ${air} for the missing term. Nothing is approved and no order is sent.`, `Запрашивает у ${air} недостающее условие. Ничего не согласуется, заказ не отправляется.`, `Lūdz ${air} trūkstošo noteikumu. Nekas netiek apstiprināts, un pasūtījums netiek sūtīts.`),
        },
        deny,
      },
    }),
    'rate-missing': () => ({
      title: t.title,
      frame,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('The exchange rate is missing', 'Нет обменного курса', 'Trūkst valūtas kursa'),
          text: x(
            'There is no rate for 29 Dec 2026, the date this charge needs. An older rate is never used in its place, so approval is not offered. Nothing was charged.',
            'Курса на 29 декабря 2026, который нужен для этого списания, нет. Более старый курс вместо него не используется, поэтому согласование не предлагается. Ничего не списано.',
            'Nav kursa 2026. gada 29. decembrim, kas vajadzīgs šim maksājumam. Vecāks kurss tā vietā netiek izmantots, tāpēc apstiprināšana netiek piedāvāta. Nekas nav iekasēts.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...here,
            [x('Charge', 'Списание', 'Maksājums'), d.now],
            [x('Shown to you in', 'Вам показывается в', 'Jums tiek rādīts'), 'USD'],
            [x('Equivalent in USD', 'Эквивалент в USD', 'Ekvivalents USD'), ring(x('Not known: no rate for the date', 'Неизвестен: нет курса на дату', 'Nav zināms: nav kursa šim datumam'), 'open')],
            [x('Rate needed', 'Нужен курс', 'Vajadzīgais kurss'), x('From EUR to USD, for 29 Dec 2026', 'Из EUR в USD на 29 декабря 2026', 'No EUR uz USD, 2026. gada 29. decembrim')],
            [t.source, t.rates],
          ],
        },
      ],
      acts: {
        'refresh-facts': {
          text: x('Read the rate again', 'Запросить курс снова', 'Nolasīt kursu vēlreiz'),
          says: x(`Asks the source for the rate of that date. Nothing is approved and nothing is sent to ${air}.`, `Запрашивает у источника курс на эту дату. Ничего не согласуется и ничего не отправляется в ${air}.`, `Lūdz avotam šī datuma kursu. Nekas netiek apstiprināts, un uz ${air} nekas netiek sūtīts.`),
        },
        deny,
      },
    }),
    'display-currency': () => ({
      title: t.title,
      frame,
      lead: x(
        `${air} charges in EUR. You see an equivalent in USD, but you authorize only the amount in EUR.`,
        `${air} списывает в EUR. Вы видите эквивалент в USD, но разрешаете только сумму в EUR.`,
        `${air} iekasē EUR. Jūs redzat ekvivalentu USD, taču atļaujat tikai summu EUR.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...here,
            [x('Charge, authorized', 'Списание, разрешается', 'Maksājums, tiek atļauts'), d.now],
            [x('Equivalent, for reading only', 'Эквивалент, только для сведения', 'Ekvivalents, tikai informācijai'), x('222.48\u00a0USD', '222,48\u00a0USD', '222,48\u00a0USD')],
            [x('Rate', 'Курс', 'Kurss'), x('1 EUR = 1.0800 USD', '1 EUR = 1,0800 USD', '1 EUR = 1,0800 USD')],
            [x('Direction', 'Направление', 'Virziens'), x('From EUR to USD', 'Из EUR в USD', 'No EUR uz USD')],
            [x('Rate date', 'Дата курса', 'Kursa datums'), x('29 Dec 2026', '29 декабря 2026', '2026. gada 29. decembris')],
            [t.source, [t.rates, { text: x('Open the rate facts', 'Открыть факты о курсе', 'Atvērt kursa faktus'), href: w.to('rate-details') }]],
            ...deadline,
          ],
        },
      ],
      acts: {
        approve: {
          text: d.c.actions.approve,
          says: x(
            `${air} is asked to book the seat and charge ${d.now} once. The amount in USD is not part of the approval and is not sent to ${air}.`,
            `${air} получает запрос забронировать место и один раз списать ${d.now}. Сумма в USD не входит в согласование и в ${air} не отправляется.`,
            `${air} saņem lūgumu rezervēt vietu un vienreiz iekasēt ${d.now}. Summa USD nav apstiprinājuma daļa un uz ${air} netiek sūtīta.`,
          ),
        },
        deny,
      },
    }),
    'budget-exceeded': () => ({
      title: t.title,
      frame,
      lead: x(
        `The standing grant at ${air} cannot cover this order: ${m(airline.limit - SPENT)} is left and the order is ${d.now}. Nothing was booked, and a new decision of yours is required.`,
        `Поручение в ${air} не может покрыть этот заказ: осталось ${m(airline.limit - SPENT)}, а заказ стоит ${d.now}. Ничего не забронировано, нужно ваше новое решение.`,
        `Pilnvarojums pie ${air} nevar segt šo pasūtījumu: atlicis ${m(airline.limit - SPENT)}, bet pasūtījums ir ${d.now}. Nekas nav rezervēts, un vajadzīgs jūsu jauns lēmums.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...here,
            [
              x('Grant', 'Поручение', 'Pilnvarojums'),
              [x(`Flights up to ${limit} in total`, `Рейсы до ${limit} всего`, `Lidojumi līdz ${limit} kopā`), { text: x('Open the grant', 'Открыть поручение', 'Atvērt pilnvarojumu'), href: w.to('view-grant') }],
            ],
            [x('Used', 'Использовано', 'Izmantots'), m(SPENT)],
            [x('Left', 'Осталось', 'Atlicis'), m(airline.limit - SPENT)],
            [x('This order', 'Этот заказ', 'Šis pasūtījums'), d.now],
            [x('Short by', 'Не хватает', 'Pietrūkst'), m(NOW.total - (airline.limit - SPENT))],
            ...deadline,
          ],
        },
      ],
      acts: {
        'approve-once': {
          text: x(`Allow once: ${d.now}`, `Разрешить раз: ${d.now}`, `Atļaut reizi: ${d.now}`),
          says: x(
            `A one-time permission for this booking only: ${air} is asked to charge ${d.now} once. The grant and its limit stay as they are.`,
            `Разовое разрешение только для этой брони: ${air} получает запрос один раз списать ${d.now}. Поручение и его лимит не меняются.`,
            `Vienreizēja atļauja tikai šai rezervācijai: ${air} saņem lūgumu vienreiz iekasēt ${d.now}. Pilnvarojums un tā limits nemainās.`,
          ),
        },
        deny,
      },
    }),
    'two-person-first': () => ({
      title: t.title,
      frame,
      lead: x(
        `${ORG.name} requires two different people to approve this booking. You are the first: nothing is sent until a second person approves.`,
        `${ORG.name} требует, чтобы эту бронь согласовали два разных человека. Вы первый: пока не согласует второй, ничего не отправляется.`,
        `${ORG.name} prasa, lai šo rezervāciju apstiprina divi dažādi cilvēki. Jūs esat pirmais: kamēr nav apstiprinājis otrs, nekas netiek sūtīts.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...here,
            [first, ring(x('Waits for you', 'Ждёт вас', 'Gaida jūs'), 'alert')],
            [second, x('Another person. Nobody gives both.', 'Другой человек. Оба не даёт никто.', 'Cits cilvēks. Abus nedod neviens.')],
            [t.offer, second2],
            ...deadline,
          ],
        },
      ],
      acts: {
        approve: {
          text: d.c.actions.approve,
          says: x(
            `Your approval is recorded as the first of two. Nothing is sent to ${air} until a second person approves the same revision.`,
            `Ваше согласование записывается как первое из двух. В ${air} ничего не отправляется, пока ту же версию условий не согласует второй человек.`,
            `Jūsu apstiprinājums tiek ierakstīts kā pirmais no diviem. Uz ${air} nekas netiek sūtīts, kamēr to pašu noteikumu versiju nav apstiprinājis otrs cilvēks.`,
          ),
        },
        deny: {
          text: t.refuse,
          says: x(
            'One refusal is final. Nothing is booked or charged, and the second person is not asked.',
            'Одного отказа достаточно, и он окончателен. Ничего не бронируется и не списывается, второго человека не спрашивают.',
            'Viens atteikums ir galīgs. Nekas netiek rezervēts un nekas netiek iekasēts, un otram cilvēkam netiek jautāts.',
          ),
        },
      },
    }),
    'two-person-waiting': () => ({
      title: x('Waiting for a second approval', 'Ждём второе согласование', 'Gaida otro apstiprinājumu'),
      frame,
      lead: x(
        'Your approval is recorded. A second authorized person has to approve the same revision, and approving again yourself changes nothing.',
        'Ваше согласование записано. Ту же версию условий должен согласовать второй уполномоченный человек, а ваше повторное согласование ничего не изменит.',
        'Jūsu apstiprinājums ir ierakstīts. To pašu noteikumu versiju jāapstiprina otram pilnvarotam cilvēkam, un jūsu atkārtots apstiprinājums neko nemaina.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [first, [PEOPLE.owner, ring(t.recorded, 'held'), d.at.decided]],
            [second, ring(x('Waited for', 'Ожидается', 'Tiek gaidīts'), 'open')],
            [t.offer, second2],
            [t.sent, t.nothing],
            [t.charged, t.nothing],
            ...deadline,
          ],
        },
      ],
      acts: { history: t.history },
      events: { 'second-approved': x('A second person approved', 'Второй человек согласовал', 'Otrs cilvēks apstiprināja'), 'second-denied': x('A second person refused', 'Второй человек отказал', 'Otrs cilvēks atteica') },
    }),
    'two-person-second': () => ({
      title: t.title,
      frame,
      lead: x(
        `${PEOPLE.curator} gave the first approval. You are the second approver: with your approval the booking is sent.`,
        `${PEOPLE.curator} дала первое согласование. Вы второй согласующий: после вашего согласования бронь отправляется.`,
        `${PEOPLE.curator} deva pirmo apstiprinājumu. Jūs esat otrais apstiprinātājs: pēc jūsu apstiprinājuma rezervācija tiek nosūtīta.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...here,
            [first, [PEOPLE.curator, ring(t.recorded, 'held'), d.at.now]],
            [second, ring(x('Waits for you', 'Ждёт вас', 'Gaida jūs'), 'alert')],
            [t.revision, [rev(2, d.at.changed), x(`the one ${PEOPLE.curator} approved`, `её согласовала ${PEOPLE.curator}`, `to apstiprināja ${PEOPLE.curator}`)]],
            [d.c.terms.total, d.now],
            ...deadline,
          ],
        },
      ],
      acts: {
        approve: {
          text: d.c.actions.approve,
          says: x(
            `Both approvals are then recorded, and ${air} is asked to book the seat and charge ${d.now} once.`,
            `После этого записаны оба согласования, и ${air} получает запрос забронировать место и один раз списать ${d.now}.`,
            `Tad ir ierakstīti abi apstiprinājumi, un ${air} saņem lūgumu rezervēt vietu un vienreiz iekasēt ${d.now}.`,
          ),
        },
        deny: {
          text: t.refuse,
          says: x(
            'The booking is refused for good, whatever the first approval was. Nothing is booked or charged.',
            'Бронь отклоняется окончательно, каким бы ни было первое согласование. Ничего не бронируется и не списывается.',
            'Rezervācija tiek atteikta galīgi, lai kāds bija pirmais apstiprinājums. Nekas netiek rezervēts un nekas netiek iekasēts.',
          ),
        },
      },
    }),
    'two-person-same-person': () => ({
      title: x('A second person must approve', 'Нужен второй человек', 'Vajadzīgs otrs cilvēks'),
      frame,
      lead: x(
        'You already gave the first approval of this revision. One person never gives both, so nothing was recorded now.',
        'Первое согласование этой версии условий уже дали вы. Один человек никогда не даёт оба, поэтому сейчас ничего не записано.',
        'Šīs noteikumu versijas pirmo apstiprinājumu jau devāt jūs. Viens cilvēks nekad nedod abus, tāpēc tagad nekas nav ierakstīts.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [first, [PEOPLE.owner, ring(t.recorded, 'held'), d.at.decided]],
            [second, x(`Must come from a different person authorized by ${ORG.name}`, `Должно прийти от другого человека, уполномоченного ${ORG.name}`, `Jānāk no cita cilvēka, ko pilnvarojis ${ORG.name}`)],
            [x('Recorded now', 'Записано сейчас', 'Ierakstīts tagad'), t.nothing],
            [t.offer, second2],
            [t.deadline, [d.at.decideBy, d.at.left]],
          ],
        },
      ],
      acts: { history: t.history },
    }),
    'step-up': () => ({
      title: x('Confirm that it is you', 'Подтвердите, что это вы', 'Apstipriniet, ka tas esat jūs'),
      frame,
      lead: x(
        `Approving ${d.agreed} at ${air} is a sensitive action, so you confirm it once more. Nothing is approved until you do.`,
        `Согласование ${d.agreed} в ${air} относится к чувствительным действиям, поэтому вы подтверждаете его ещё раз. До этого ничего не согласовано.`,
        `${d.agreed} apstiprināšana pie ${air} ir sensitīva darbība, tāpēc jūs to apstiprināt vēlreiz. Līdz tam nekas nav apstiprināts.`,
      ),
      blocks: [
        {
          kind: 'form',
          action: w.to('confirm-factor'),
          submit: x('Confirm', 'Подтвердить', 'Apstiprināt'),
          cancel: w.link('cancel', x('Cancel', 'Отменить', 'Atcelt'), 'quiet'),
          note: x(
            'There is no call, no voice code and no sound. Nothing is confirmed by waiting.',
            'Ни звонка, ни голосового кода, ни звукового сигнала нет. Ожидание ничего не подтверждает.',
            'Nav ne zvana, ne balss koda, ne skaņas signāla. Gaidīšana neko neapstiprina.',
          ),
          fields: [
            {
              name: 'factor',
              label: x('How to confirm', 'Как подтвердить', 'Kā apstiprināt'),
              value: 'passkey',
              choices: [
                ['passkey', x('Passkey', 'Ключ доступа', 'Piekļuves atslēga'), x('This device asks for your fingerprint, your face or a PIN.', 'Это устройство попросит отпечаток пальца, лицо или ПИН-код.', 'Šī ierīce lūgs pirksta nospiedumu, seju vai PIN kodu.')],
                [
                  'code',
                  x('Recovery code, typed by hand', 'Код восстановления, вручную', 'Atkopšanas kods, ar roku'),
                  x('One of the codes you saved when you set up sign-in. Each works once.', 'Один из кодов, которые вы сохранили при настройке входа. Каждый действует один раз.', 'Viens no kodiem, ko saglabājāt, iestatot pierakstīšanos. Katrs der vienreiz.'),
                ],
              ],
            },
            {
              name: 'code',
              label: x('Recovery code', 'Код восстановления', 'Atkopšanas kods'),
              code: true,
              hint: x('Only for the second way. Leave it empty to use the passkey.', 'Только для второго способа. Оставьте пустым, чтобы использовать ключ доступа.', 'Tikai otrajam veidam. Atstājiet tukšu, lai izmantotu piekļuves atslēgu.'),
            },
          ],
        },
      ],
    }),
    'step-up-failed': () => ({
      title: x('Not confirmed', 'Не подтверждено', 'Nav apstiprināts'),
      frame,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('The confirmation did not complete', 'Подтверждение не завершено', 'Apstiprināšana netika pabeigta'),
          text: x(
            'The passkey prompt was closed, or the code did not match. Nothing was approved and nothing was sent.',
            'Окно ключа доступа было закрыто, либо код не совпал. Ничего не согласовано и ничего не отправлено.',
            'Piekļuves atslēgas logs tika aizvērts, vai kods nesakrita. Nekas nav apstiprināts un nekas nav nosūtīts.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.decision, x('None recorded', 'Не записано', 'Nav ierakstīts')],
            [t.offer, x('Still open, revision 1', 'Ещё открыто, версия условий 1', 'Joprojām atvērts, 1. noteikumu versija')],
            [t.deadline, [d.at.decideBy, d.at.left]],
            [x('Recovery codes', 'Коды восстановления', 'Atkopšanas kodi'), x('None was used up', 'Ни один не израсходован', 'Neviens nav izlietots')],
          ],
        },
      ],
      acts: { 'try-again': { text: x('Try again', 'Попробовать снова', 'Mēģināt vēlreiz'), kind: 'primary' }, cancel: t.back },
    }),
    'exact-confirm': () => ({
      title: x(`Payment card at ${air}`, `Платёжная карта в ${air}`, `Maksājumu karte: ${air}`),
      frame,
      lead: x(
        `${agent.name} asks ${air} to charge another card from now on. A change of payment details is never covered by a grant or by an earlier approval.`,
        `${agent.name} просит ${air} списывать впредь с другой карты. Изменение платёжных данных никогда не покрывается поручением или прежним согласованием.`,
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
          says: x(`The card stays as it is. The refusal is final, and ${agent.name} is told.`, `Карта остаётся прежней. Отказ окончателен, ${agent.name} о нём узнаёт.`, `Karte paliek tā pati. Atteikums ir galīgs, un ${agent.name} par to uzzina.`),
        },
      },
    }),
    irreversible: () => ({
      title: x(`Stay at ${hotel.name}`, `Проживание в ${hotel.name}`, `Uzturēšanās: ${hotel.name}`),
      frame,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('This charge cannot be returned', 'Это списание нельзя вернуть', 'Šo maksājumu nevar atgūt'),
          text: x(
            `There is no free cancellation. Once ${hotel.name} charges ${stay}, cancelling the stay returns nothing.`,
            `Бесплатной отмены нет. После того как ${hotel.name} спишет ${stay}, отмена проживания ничего не вернёт.`,
            `Bezmaksas atcelšanas nav. Kad ${hotel.name} būs iekasējis ${stay}, uzturēšanās atcelšana neko neatgriezīs.`,
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...who(hotel.name, hotel.domain, hotel.link),
            [t.basis, t.once],
            [t.stay, d.items.hotel],
            [t.price, stay],
            [d.c.terms.cancellation, x('Not free: the full price is kept', 'Не бесплатная: удерживается полная цена', 'Nav bez maksas: tiek paturēta pilna cena')],
            [x('Repeats', 'Повторяется', 'Atkārtojas'), x('No. One charge, once.', 'Нет. Одно списание, один раз.', 'Nē. Viens maksājums, vienreiz.')],
            ...deadline,
          ],
        },
      ],
      acts: {
        approve: {
          text: x(`Approve ${stay}`, `Одобрить ${stay}`, `Apstiprināt ${stay}`),
          says: x(
            `${hotel.name} is asked to reserve 3 nights and charge ${stay} once. Cancelling later does not bring the money back.`,
            `${hotel.name} получает запрос забронировать 3 ночи и один раз списать ${stay}. Последующая отмена деньги не вернёт.`,
            `${hotel.name} saņem lūgumu rezervēt 3 naktis un vienreiz iekasēt ${stay}. Vēlāka atcelšana naudu neatgriezīs.`,
          ),
        },
        deny,
      },
    }),
    'partial-consent': () => ({
      title: x('Consent to a partial result', 'Согласие на частичный результат', 'Piekrišana daļējam rezultātam'),
      frame,
      lead: x(
        'The trip is three independent orders, and no one can promise that all of them succeed. This is a separate consent: approving the amounts did not include it.',
        'Поездка состоит из трёх независимых заказов, и никто не может обещать, что удадутся все. Это отдельное согласие: согласование сумм его не включало.',
        'Ceļojums ir trīs neatkarīgi pasūtījumi, un neviens nevar apsolīt, ka izdosies visi. Šī ir atsevišķa piekrišana: summu apstiprināšana to neietvēra.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x(`Group ${IDS.group}: 3 independent orders`, `Группа ${IDS.group}: 3 независимых заказа`, `Grupa ${IDS.group}: 3 neatkarīgi pasūtījumi`),
          head: [x('Order', 'Заказ', 'Pasūtījums'), x('Provider', 'Поставщик', 'Piegādātājs'), x('Amount', 'Сумма', 'Summa')],
          num: [2],
          rows: [
            { cells: [d.items.flight, air, m(ITEMS.flight)] },
            { cells: [d.items.hotel, hotel.name, m(ITEMS.hotel)] },
            { cells: [d.items.book, d.shop.name, m(ITEMS.book)] },
            { cells: [d.c.terms.total, '', m(TRIP.now)] },
          ],
        },
        { kind: 'facts', rows: [[x('Without this consent', 'Без этого согласия', 'Bez šīs piekrišanas'), x('No order of the group starts', 'Не начинается ни один заказ группы', 'Nesākas neviens grupas pasūtījums')]] },
      ],
      acts: {
        'allow-partial': {
          text: x('Allow a partial result', 'Разрешить частично', 'Atļaut daļēju rezultātu'),
          says: x(
            'Each order runs on its own. What succeeds stays, with its own receipt. What cannot be carried out is reported, and is never replaced or repeated.',
            'Каждый заказ выполняется отдельно. Удавшееся остаётся, со своей квитанцией. О невыполнимом сообщается, оно не заменяется и не повторяется.',
            'Katrs pasūtījums tiek izpildīts atsevišķi. Izdevušais paliek, ar savu kvīti. Par neizpildāmo tiek paziņots, tas netiek aizstāts un netiek atkārtots.',
          ),
        },
        deny: {
          text: t.refuse,
          says: x(
            `Nothing is ordered at any of the three providers. The refusal is final, and ${agent.name} is told.`,
            `Ни у одного из трёх поставщиков ничего не заказывается. Отказ окончателен, ${agent.name} о нём узнаёт.`,
            `Ne pie viena no trim piegādātājiem nekas netiek pasūtīts. Atteikums ir galīgs, un ${agent.name} par to uzzina.`,
          ),
        },
      },
    }),
    'all-or-none-unavailable': () => ({
      title: x('All or nothing is not possible', 'Режим «всё или ничего» недоступен', '„Viss vai nekas“ nav iespējams'),
      frame,
      lead: x(
        `${air}, ${hotel.name} and ${d.shop.name} are independent providers, so nobody can guarantee that all three orders succeed or none does. The group was rejected before anything was reserved or charged.`,
        `${air}, ${hotel.name} и ${d.shop.name} независимы друг от друга, поэтому никто не может гарантировать, что удадутся все три заказа либо ни один. Группа отклонена до того, как что-либо было забронировано или списано.`,
        `${air}, ${hotel.name} un ${d.shop.name} ir neatkarīgi piegādātāji, tāpēc neviens nevar garantēt, ka izdosies visi trīs pasūtījumi vai neviens. Grupa tika noraidīta, pirms kaut kas tika rezervēts vai iekasēts.`,
      ),
      blocks: [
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
      acts: {
        'choose-partial': {
          text: x('Choose partial handling', 'Выбрать частичный режим', 'Izvēlēties daļēju režīmu'),
          says: x('Opens the question of a partial result. Nothing starts before you answer it.', 'Открывает вопрос о частичном результате. Пока вы не ответите, ничего не начинается.', 'Atver jautājumu par daļēju rezultātu. Kamēr neatbildat, nekas nesākas.'),
        },
        deny: {
          text: t.refuse,
          says: x(
            `The group stays rejected and nothing is ordered. The refusal is final, and ${agent.name} is told.`,
            `Группа остаётся отклонённой, ничего не заказывается. Отказ окончателен, ${agent.name} о нём узнаёт.`,
            `Grupa paliek noraidīta, un nekas netiek pasūtīts. Atteikums ir galīgs, un ${agent.name} par to uzzina.`,
          ),
        },
      },
    }),
    compensation: () => ({
      title: x(`Refund from ${air}`, `Возврат от ${air}`, `Atmaksa no ${air}`),
      frame,
      lead: x(
        `${air} charged ${m(OBSERVED)} where you approved ${d.now}, and now offers to return the difference. This compensation is a separate operation with its own decision: the original stays as it happened.`,
        `${air} списал ${m(OBSERVED)}, хотя вы согласовали ${d.now}, и теперь предлагает вернуть разницу. Эта компенсация оформляется отдельной операцией со своим решением: исходная остаётся такой, какой была.`,
        `${air} iekasēja ${m(OBSERVED)}, lai gan jūs apstiprinājāt ${d.now}, un tagad piedāvā atmaksāt starpību. Šī kompensācija ir atsevišķa operācija ar savu lēmumu: sākotnējā paliek tāda, kāda notika.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...here,
            [x('Refund', 'Возврат', 'Atmaksa'), [m(DELTA), x('to the payment method that was charged', 'на тот же способ оплаты', 'uz to pašu maksāšanas līdzekli')]],
            [
              x('Compensates', 'Компенсирует', 'Kompensē'),
              [mono(IDS.operation), { text: x('Open the original', 'Открыть исходную', 'Atvērt sākotnējo'), href: w.to('original') }],
            ],
            [
              x('Does not change', 'Не меняет', 'Nemaina'),
              x('The booking, the original receipt and your right to a dispute', 'Бронь, исходную квитанцию и ваше право на спор', 'Rezervāciju, sākotnējo kvīti un jūsu tiesības uz strīdu'),
            ],
          ],
        },
      ],
      acts: {
        'approve-compensation': {
          text: x(`Accept ${m(DELTA)} refund`, `Принять возврат ${m(DELTA)}`, `Pieņemt atmaksu ${m(DELTA)}`),
          says: x(
            `${air} is asked to return ${m(DELTA)}. The refund gets its own result and its own receipt, linked to the original operation.`,
            `${air} получает запрос вернуть ${m(DELTA)}. У возврата свой результат и своя квитанция, связанные с исходной операцией.`,
            `${air} saņem lūgumu atmaksāt ${m(DELTA)}. Atmaksai ir savs rezultāts un sava kvīts, kas saistīti ar sākotnējo operāciju.`,
          ),
        },
        deny: {
          text: t.refuse,
          says: x(
            'No refund is asked for. The original operation and its difference stay as they are.',
            'Возврат не запрашивается. Исходная операция и её расхождение остаются как есть.',
            'Atmaksa netiek lūgta. Sākotnējā operācija un tās atšķirība paliek, kā ir.',
          ),
        },
      },
    }),
    'unverified-recipient': () => ({
      title: x('The recipient is not confirmed', 'Получатель не подтверждён', 'Saņēmējs nav apstiprināts'),
      frame,
      lead: x(
        `The offer names ${air}, but it came from a domain that nobody has confirmed. Approval is not offered: the server allows a refusal and a look at the facts.`,
        `В предложении назван ${air}, но оно пришло с домена, который никто не подтвердил. Согласование не предлагается: сервер разрешает отказ и просмотр фактов.`,
        `Piedāvājumā nosaukts ${air}, taču tas nāca no domēna, ko neviens nav apstiprinājis. Apstiprināšana netiek piedāvāta: serveris atļauj atteikumu un faktu apskati.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [
              d.c.labels.recipient,
              [x(`Calls itself ${air}`, `Называет себя ${air}`, `Sauc sevi par ${air}`), mono('linnetair-booking.example'), ring(x('Domain not confirmed', 'Домен не подтверждён', 'Domēns nav apstiprināts'), 'alert')],
            ],
            [x(`Confirmed domain of ${air}`, `Подтверждённый домен ${air}`, `${air} apstiprinātais domēns`), mono(d.recipient.domain)],
            [t.person, PEOPLE.owner],
            [d.c.labels.agent, t.atlas],
            [
              x('Known to this domain as', 'Этому домену известен как', 'Šim domēnam zināms kā'),
              x(`No name: ${agent.name} has no connection with it`, `Имени нет: у ${agent.name} нет с ним подключения`, `Vārda nav: ${agent.name} ar to nav savienojuma`),
            ],
            [x('Asked', 'Запрошено', 'Lūgts'), `${d.what}, ${d.now}`],
            [x('Sent to this domain', 'Отправлено на этот домен', 'Nosūtīts uz šo domēnu'), t.nothing],
          ],
        },
      ],
      acts: {
        deny: {
          text: t.refuse,
          says: x(
            `Nothing is sent to this domain. The refusal is final, and ${agent.name} is told.`,
            `На этот домен ничего не отправляется. Отказ окончателен, ${agent.name} о нём узнаёт.`,
            `Uz šo domēnu nekas netiek sūtīts. Atteikums ir galīgs, un ${agent.name} par to uzzina.`,
          ),
        },
        details: {
          text: x('Open the facts', 'Открыть факты', 'Atvērt faktus'),
          says: x('Shows what was checked about this domain and when. Nothing is approved by opening it.', 'Показывает, что и когда проверялось по этому домену. Открытие ничего не согласует.', 'Rāda, kas un kad par šo domēnu pārbaudīts. Atvēršana neko neapstiprina.'),
        },
      },
    }),
    'expiring-soon': () => ({
      title: t.title,
      frame,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('2 minutes left to decide', 'На решение осталось 2 минуты', 'Lēmumam atlikušas 2 minūtes'),
          text: x(
            `The offer expires: ${d.at.decideBy}. When the time runs out nothing is submitted for you: the offer ends and nothing is booked.`,
            `Предложение истекает: ${d.at.decideBy}. Когда время выйдет, за вас ничего не отправится: предложение закончится, ничего не будет забронировано.`,
            `Piedāvājums beidzas: ${d.at.decideBy}. Kad laiks beigsies, jūsu vietā nekas netiks nosūtīts: piedāvājums beigsies un nekas netiks rezervēts.`,
          ),
        },
      ],
      blocks: [
        { kind: 'facts', rows: [...here, [t.basis, t.once]] },
        { kind: 'facts', rows: [...offer(NOW, d.at.changed), [t.deadline, [d.at.decideBy, x('2 minutes left', 'осталось 2 минуты', 'atlikušas 2 minūtes')]]] },
      ],
      acts: { approve: { text: d.c.actions.approve, says: yes(d.now) }, deny },
      events: { expired: t.expired },
    }),
    expired: () => ({
      title: t.expired,
      frame,
      lead: x(
        'The offer ended without a decision, so approval is no longer offered. Nothing was booked and nothing was charged.',
        'Предложение закончилось без решения, поэтому согласование больше не предлагается. Ничего не забронировано и не списано.',
        'Piedāvājums beidzās bez lēmuma, tāpēc apstiprināšana vairs netiek piedāvāta. Nekas nav rezervēts un nekas nav iekasēts.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [d.c.labels.recipient, [air, mono(d.recipient.domain)]],
            [t.offer, [mono(IDS.offer), second2]],
            [d.axes.action, mark(d.action.expired)],
            [x('Expired', 'Истекло', 'Beidzās'), d.at.decideBy],
            [t.decision, x('None was given, and none was made for you', 'Не принято, и за вас его никто не принял', 'Nav pieņemts, un jūsu vietā to neviens nepieņēma')],
          ],
        },
      ],
      acts: { 'request-new-terms': { text: x('Ask for a new offer', 'Запросить предложение', 'Lūgt jaunu piedāvājumu'), kind: 'primary' }, dismiss: x('Close', 'Закрыть', 'Aizvērt') },
    }),
    submitting: () => ({
      title: x('Recording your decision', 'Записываем ваше решение', 'Ieraksta jūsu lēmumu'),
      frame,
      lead: x(
        'Your decision is on its way to the server. A second press does nothing: one decision is recorded once.',
        'Ваше решение отправляется на сервер. Повторное нажатие ничего не делает: одно решение записывается один раз.',
        'Jūsu lēmums tiek sūtīts uz serveri. Atkārtots spiediens neko nedara: viens lēmums tiek ierakstīts vienreiz.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.decision, x(`Approval of revision 2, ${d.now}`, `Согласование версии условий 2, ${d.now}`, `2. noteikumu versijas apstiprinājums, ${d.now}`)],
            [x('Recorded so far', 'Записано на этот момент', 'Līdz šim ierakstīts'), t.nothing],
            [t.sent, t.nothing],
          ],
        },
        { kind: 'busy', text: x('Waiting for the server to answer.', 'Ждём ответ сервера.', 'Gaida servera atbildi.'), rows: 1 },
      ],
      events: {
        recorded: x('The server recorded the decision', 'Сервер записал решение', 'Serveris ierakstīja lēmumu'),
        conflict: x('The offer changed earlier', 'Предложение изменилось раньше', 'Piedāvājums mainījās agrāk'),
        'network-lost': x('The connection was lost', 'Соединение пропало', 'Savienojums pazuda'),
      },
    }),
    'sent-unknown': () => ({
      title: x('Decision sent, answer not received', 'Решение отправлено, ответа нет', 'Lēmums nosūtīts, atbildes nav'),
      frame,
      lead: x(
        'The connection dropped after your decision left this device. Whether the server received it is not known, and it is not sent a second time.',
        'Соединение пропало после того, как решение ушло с этого устройства. Получил ли его сервер, неизвестно, и повторно оно не отправляется.',
        'Savienojums pazuda pēc tam, kad lēmums bija aizgājis no šīs ierīces. Nav zināms, vai serveris to saņēma, un otrreiz tas netiek sūtīts.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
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
      blocks: [
        {
          kind: 'facts',
          rows: [
            [
              x('Your decision', 'Ваше решение', 'Jūsu lēmums'),
              [x(`Approval of revision 1, ${d.agreed}`, `Согласование версии условий 1, ${d.agreed}`, `1. noteikumu versijas apstiprinājums, ${d.agreed}`), ring(x('Not recorded', 'Не записано', 'Nav ierakstīts'), 'over')],
            ],
            [x('What changed', 'Что изменилось', 'Kas mainījās'), x(`${air} sent revision 2: ${d.at.changed}`, `${air} прислал версию условий 2: ${d.at.changed}`, `${air} atsūtīja 2. noteikumu versiju: ${d.at.changed}`)],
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
        'Версию условий 2 этого предложения вы согласовали раньше. Повторное открытие ссылки ничего не запускает и ничего не меняет.',
        'Šī piedāvājuma 2. noteikumu versiju jūs apstiprinājāt agrāk. Saites atkārtota atvēršana neko nepalaiž un neko nemaina.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.decision, [mark(d.action.approved), d.at.decided]],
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
      acts: { 'open-result': x('Open the result', 'Открыть результат', 'Atvērt rezultātu') },
    }),
    forbidden: () => {
      const s = standard(locale);
      return {
        title: s.forbidden.title,
        frame,
        lead: x(
          'This page does not exist, or it is not addressed to the account you are signed in with. The two are not told apart, and nothing more is shown.',
          'Такой страницы нет, либо она адресована не той учётной записи, под которой вы вошли. Эти случаи не различаются, и больше ничего не показано.',
          'Šādas lapas nav, vai tā nav adresēta kontam, ar kuru esat pierakstījies. Šie gadījumi netiek atšķirti, un vairāk nekas netiek rādīts.',
        ),
        blocks: [{ kind: 'facts', rows: [[s.forbidden.address, mono(w.path)], [x('Signed in as', 'Вы вошли как', 'Pierakstījies kā'), PEOPLE.owner]] }],
        acts: { 'switch-account': x('Switch account', 'Сменить учётную запись', 'Mainīt kontu'), back: s.acts.back },
      };
    },
  };
  return states[state]?.();
};

const diff: AppBuild = (state, locale) => {
  const { x, d, t, m, air, rev, compare, flight, deny } = kit(locale);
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
    says: x('Opens the decision on the terms as they are now. Nothing is approved by opening it.', 'Открывает решение по нынешним условиям. Открытие ничего не согласует.', 'Atver lēmumu par pašreizējiem noteikumiem. Atvēršana neko neapstiprina.'),
  });
  const terms = x('Decide on the new terms', 'Решить по новым условиям', 'Lemt par jauno versiju');
  const flightTerms = x('Terms of the flight, agreed and now', 'Условия рейса: согласовано и сейчас', 'Lidojuma noteikumi: saskaņots un tagad');
  const masked: Cell = { text: x('Masked, equal on both sides', 'Скрыто, с обеих сторон одинаково', 'Maskēts, abās pusēs vienāds'), withheld: true };
  const states: Record<string, () => AppSpec> = {
    'fee-changed': () => ({
      title,
      frame,
      lead: d.c.review.summary,
      blocks: [{ kind: 'facts', rows: [...revisions, [t.verdict, mark(d.check.mismatch)], [t.charged, t.nothing]] }, compare(flightTerms, [...flight.same, flight.cancel, flight.fare, flight.fee, flight.total])],
      acts: { decide: decide(x('Decide on revision 2', 'Решить по версии 2', 'Lemt par 2. versiju')), deny },
    }),
    'nonprice-changed': () => ({
      title,
      frame,
      lead: x(
        'The price is the same. The cancellation terms are not, and that is a difference: your consent to the earlier terms is void.',
        'Цена та же. Условия отмены другие, и это отличие: ваше согласие с прежними условиями недействительно.',
        'Cena ir tā pati. Atcelšanas noteikumi nav, un tā ir atšķirība: jūsu piekrišana iepriekšējiem noteikumiem vairs nav spēkā.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [d.c.labels.recipient, [hotel.name, mono(hotel.domain), ring(t.domain, 'held')]],
            [t.verdict, mark(d.check.mismatch)],
            [x('Grant limit', 'Лимит поручения', 'Pilnvarojuma limits'), x(`${m(HOTEL_LIMIT)}: the price is under it`, `${m(HOTEL_LIMIT)}: цена в его пределах`, `${m(HOTEL_LIMIT)}: cena ir tā robežās`)],
            none,
          ],
        },
        compare(x(`Terms of the stay at ${hotel.name}, agreed and now`, `Условия проживания в ${hotel.name}: согласовано и сейчас`, `Uzturēšanās noteikumi ${hotel.name}: saskaņots un tagad`), [
          { term: t.stay, both: x('3 nights', '3 ночи', '3 naktis') },
          {
            term: d.c.terms.cancellation,
            a: d.c.termValues.cancellation,
            b: t.noFree,
            changed: true,
            why: x(`${hotel.name} removed free cancellation after you agreed`, `${hotel.name} убрал бесплатную отмену после вашего согласия`, `${hotel.name} noņēma bezmaksas atcelšanu pēc jūsu piekrišanas`),
          },
          { term: d.c.terms.total, both: m(ITEMS.hotel) },
        ]),
      ],
      acts: { decide: decide(terms), deny },
    }),
    'audience-changed': () => ({
      title,
      frame,
      lead: x(
        'The post is the same. Who can read it is not: it would be public where you agreed to members only.',
        'Запись та же. Круг читателей другой: она стала бы общедоступной, хотя вы согласовали показ только участникам.',
        'Ieraksts ir tas pats. Lasītāju loks nav: tas būtu publisks, lai gan jūs piekritāt rādīšanai tikai dalībniekiem.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [d.c.labels.recipient, [forum.name, mono(forum.domain), ring(t.domain, 'held')]],
            [t.verdict, mark(d.check.mismatch)],
            [x('Published', 'Опубликовано', 'Publicēts'), t.nothing],
          ],
        },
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
      ],
      acts: { decide: decide(terms), deny },
    }),
    'one-of-three': () => ({
      title,
      frame,
      lead: x(
        'One of the three items changed: the flight. The hotel and the guidebook are as agreed, and only the flight needs a new decision.',
        'Из трёх позиций изменилась одна: рейс. Отель и путеводитель соответствуют согласованному, новое решение нужно только по рейсу.',
        'No trim pozīcijām mainījās viena: lidojums. Viesnīca un ceļvedis atbilst saskaņotajam, un jauns lēmums vajadzīgs tikai par lidojumu.',
      ),
      blocks: [
        { kind: 'facts', rows: [[d.axes.group, mono(IDS.group)], [x('Changed', 'Изменилось', 'Mainījās'), x('1 of 3 items', '1 позиция из 3', '1 no 3 pozīcijām')], [x('Charged for the flight', 'Списано за рейс', 'Iekasēts par lidojumu'), t.nothing]] },
        compare(x('The three items, agreed and now', 'Три позиции: согласовано и сейчас', 'Trīs pozīcijas: saskaņots un tagad'), [
          { term: d.items.flight, a: d.agreed, b: d.now, changed: true, why: d.c.review.feeReason },
          { term: d.items.hotel, both: m(ITEMS.hotel) },
          { term: d.items.book, both: m(ITEMS.book) },
          { term: d.c.terms.total, a: m(TRIP.agreed), b: m(TRIP.now), changed: true, why: x('Only the flight differs', 'Отличается только рейс', 'Atšķiras tikai lidojums') },
        ]),
      ],
      acts: {
        decide: {
          text: x('Decide on the flight', 'Решить по рейсу', 'Lemt par lidojumu'),
          says: x(
            'Opens the decision on the flight alone. The two unchanged items are not asked again and are not run again.',
            'Открывает решение только по рейсу. Две неизменённые позиции повторно не согласуются и не выполняются.',
            'Atver lēmumu tikai par lidojumu. Par abām nemainītajām pozīcijām vēlreiz netiek jautāts, un tās netiek izpildītas atkārtoti.',
          ),
        },
        group: { text: x('Open the group', 'Открыть группу', 'Atvērt grupu'), says: x('Shows the result of each of the three items apart.', 'Показывает результат каждой из трёх позиций отдельно.', 'Rāda katras no trim pozīcijām rezultātu atsevišķi.') },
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
      blocks: [
        { kind: 'facts', rows: [[d.axes.group, mono(IDS.group)], [x('Changed', 'Изменилось', 'Mainījās'), x('3 of 3 items', '3 позиции из 3', '3 no 3 pozīcijām')], none] },
        compare(x('The three items, agreed and now', 'Три позиции: согласовано и сейчас', 'Trīs pozīcijas: saskaņots un tagad'), [
          { term: d.items.flight, a: d.agreed, b: d.now, changed: true, why: d.c.review.feeReason },
          {
            term: x(`${hotel.name}: cancellation`, `${hotel.name}: отмена`, `${hotel.name}: atcelšana`),
            a: d.c.termValues.cancellation,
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
      ],
      acts: { decide: decide(terms), deny },
    }),
    'missing-and-changed': () => ({
      title,
      frame,
      lead: x(
        `The fee differs, and ${air} did not send the cancellation terms of revision 2. With a required fact missing the check is not known, and the known difference stays listed.`,
        `Сбор отличается, а условия отмены для версии 2 ${air} не прислал. Без обязательного факта проверка неизвестна, а найденное отличие остаётся в списке.`,
        `Nodeva atšķiras, un ${air} neatsūtīja 2. versijas atcelšanas noteikumus. Bez obligāta fakta pārbaude nav zināma, un zināmā atšķirība paliek sarakstā.`,
      ),
      blocks: [
        { kind: 'facts', rows: [...revisions, [t.verdict, mark(d.check.unknown)], [x('Approval', 'Согласование', 'Apstiprināšana'), x('Not offered while a fact is missing', 'Не предлагается, пока не хватает факта', 'Netiek piedāvāta, kamēr trūkst fakta')], [t.charged, t.nothing]] },
        compare(flightTerms, [
          ...flight.same,
          { term: d.c.terms.cancellation, a: d.c.termValues.cancellation, b: t.notReceived, missing: 'b', why: x(`${air} did not send this term with revision 2`, `${air} не прислал это условие с версией 2`, `${air} neatsūtīja šo noteikumu ar 2. versiju`) },
          flight.fare,
          flight.fee,
          flight.total,
        ]),
      ],
      acts: { back: t.back },
    }),
    'observed-mismatch': () => ({
      title: x('Agreed and observed', 'Согласовано и наблюдается', 'Saskaņots un novērots'),
      frame,
      lead: x(
        `The booking happened. The record of ${air}, read back after the order, shows a charge of ${m(OBSERVED)} where you approved ${d.now}.`,
        `Бронирование состоялось. Запись ${air}, прочитанная после заказа, показывает списание ${m(OBSERVED)}, хотя вы согласовали ${d.now}.`,
        `Rezervācija notika. ${air} ieraksts, kas nolasīts pēc pasūtījuma, rāda maksājumu ${m(OBSERVED)}, lai gan jūs apstiprinājāt ${d.now}.`,
      ),
      marks: [
        [d.axes.action, mark(d.action.committed)],
        [d.axes.check, mark(d.check.mismatch)],
      ],
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('The operation took effect', 'Операция состоялась', 'Operācija ir notikusi'),
          text: x(
            'It is not waiting for a new approval, and it cannot be run again. An incident is open, and a dispute is yours to start.',
            'Она не ждёт нового согласования, и выполнить её повторно нельзя. Инцидент открыт, а спор можете начать вы.',
            'Tā negaida jaunu apstiprinājumu, un to nevar izpildīt atkārtoti. Incidents ir atvērts, un strīdu varat sākt jūs.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.operation, mono(IDS.operation)],
            [x(`Request at ${air}`, `Запрос в ${air}`, `Pieprasījums pie ${air}`), mono(IDS.request)],
            [x('Approved', 'Согласовано', 'Apstiprināts'), [x(`Revision 2, ${d.now}`, `Версия условий 2, ${d.now}`, `2. noteikumu versija, ${d.now}`), d.at.decided]],
            [x('Observed', 'Наблюдение', 'Novērots'), d.at.observed],
          ],
        },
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
            { term: d.c.terms.total, a: d.now, b: m(OBSERVED), changed: true, why: x(`${d.delta} above what you approved`, `${d.delta} сверх согласованного`, `${d.delta} virs apstiprinātā`) },
          ],
          true,
          [d.c.labels.agreed, x('Observed', 'Наблюдается', 'Novērots')],
          x('Agreed and observed', 'Согласовано и наблюдается', 'Saskaņots un novērots'),
        ),
      ],
      acts: {
        dispute: {
          text: x('Open a dispute', 'Открыть спор', 'Sākt strīdu'),
          says: x(
            'Starts a dispute with these facts attached. It does not run the order again and does not cancel the booking.',
            'Начинает спор, к которому приложены эти факты. Заказ не выполняется повторно, бронь не отменяется.',
            'Sāk strīdu, kam pievienoti šie fakti. Pasūtījums netiek izpildīts atkārtoti, un rezervācija netiek atcelta.',
          ),
        },
        result: {
          text: x('Open the result', 'Открыть результат', 'Atvērt rezultātu'),
          says: x('Shows the action, the fact check, the delivery and the incident, each apart.', 'Показывает действие, проверку фактов, доставку и инцидент, каждое отдельно.', 'Rāda darbību, faktu pārbaudi, piegādi un incidentu, katru atsevišķi.'),
        },
      },
    }),
    'no-difference': () => ({
      title,
      frame,
      lead: x(
        `The terms you were shown and the terms ${air} holds now are equal in every required field. That is not an approval and not a result.`,
        `Показанные вам условия и условия, которые ${air} держит сейчас, совпадают во всех обязательных полях. Это ещё не согласование и не результат.`,
        `Jums rādītie noteikumi un noteikumi, kas ${air} ir tagad, sakrīt visos obligātajos laukos. Tas nav ne apstiprinājums, ne rezultāts.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.offer, mono(IDS.offer)],
            [t.revision, rev(1, d.at.offered)],
            [x('Read from the source', 'Прочитано у источника', 'Nolasīts no avota'), d.at.now],
            [t.verdict, mark(d.check.match)],
            [x('Missing fields', 'Отсутствующие поля', 'Trūkstošie lauki'), x('None', 'Нет', 'Nav')],
            [t.charged, t.nothing],
          ],
        },
        compare(flightTerms, [...flight.same, flight.cancel, { term: d.c.terms.fare, both: m(AGREED.fare) }, { term: d.c.terms.fee, both: m(AGREED.fee) }, { term: d.c.terms.total, both: d.agreed }]),
      ],
      acts: { back: t.back },
    }),
    masked: () => ({
      title,
      frame: { signed: true, user: PEOPLE.admin },
      lead: x(
        `You read this as an operator of ${ORG.name}. Personal and travel details are masked on both sides, and a masked term still says whether it changed.`,
        `Вы читаете это как оператор ${ORG.name}. Личные данные и детали поездки скрыты с обеих сторон, а скрытое условие всё равно сообщает, изменилось ли оно.`,
        `Jūs to lasāt kā ${ORG.name} operators. Personas un ceļojuma dati ir maskēti abās pusēs, un maskēts noteikums tomēr pasaka, vai tas mainījās.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.operation, mono(IDS.operation)],
            [t.offer, mono(IDS.offer)],
            [t.person, { text: x('Masked', 'Скрыто', 'Maskēts'), withheld: true }],
            [t.verdict, mark(d.check.mismatch)],
            [t.charged, t.nothing],
          ],
        },
        compare(x('Terms of the offer with sensitive values masked, agreed and now', 'Условия предложения со скрытыми чувствительными значениями: согласовано и сейчас', 'Piedāvājuma noteikumi ar maskētām sensitīvām vērtībām: saskaņots un tagad'), [
          { term: d.c.labels.flight, both: masked },
          { term: d.c.labels.departs, both: masked },
          { term: d.c.terms.passenger, both: masked },
          { term: d.c.terms.baggage, both: d.c.termValues.baggage },
          { term: d.c.terms.cancellation, both: x('Free until a date that is masked', 'Бесплатно до даты, которая скрыта', 'Bez maksas līdz datumam, kas ir maskēts') },
          flight.fare,
          flight.fee,
          flight.total,
        ]),
      ],
      acts: { back: x('Back to the operation', 'Назад к операции', 'Atpakaļ pie operācijas') },
    }),
  };
  return states[state]?.();
};

const refusal: AppBuild = (state, locale, w) => {
  const { x, d, t, air } = kit(locale);
  const what: Rows = [
    [d.c.labels.recipient, [air, mono(d.recipient.domain)]],
    [t.offer, [mono(IDS.offer), x(`revision 2, ${d.now}`, `версия условий 2, ${d.now}`, `2. noteikumu versija, ${d.now}`)]],
    [d.axes.action, mark(d.action.denied)],
    [t.recorded, d.at.decided],
  ];
  const states: Record<string, () => AppSpec> = {
    denied: () => ({
      title: x('You refused', 'Вы отказали', 'Jūs atteicāt'),
      frame,
      lead: x(
        `The refusal was recorded with one press and is final. Nothing will be booked or charged, and ${agent.name} received a final outcome.`,
        `Отказ записан одним нажатием и окончателен. Ничего не будет забронировано и списано, а ${agent.name} получил окончательный исход.`,
        `Atteikums ierakstīts ar vienu spiedienu un ir galīgs. Nekas netiks rezervēts un nekas netiks iekasēts, un ${agent.name} saņēma galīgu iznākumu.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...what,
            [x('Will be carried out', 'Будет выполнено', 'Tiks izpildīts'), t.nothing],
            [t.charged, t.nothing],
            [x('Reason', 'Причина', 'Iemesls'), [x('None given. It is optional.', 'Не указана. Она необязательна.', 'Nav norādīts. Tas nav obligāts.'), { text: x('Add a reason', 'Добавить причину', 'Pievienot iemeslu'), href: w.to('add-reason') }]],
            [
              x('To change your mind', 'Если передумаете', 'Ja pārdomājat'),
              x(`A refusal is never taken back. ${agent.name} has to bring a new offer, and you decide on it anew.`, `Отказ не отменяется. ${agent.name} должен принести новое предложение, и вы решаете по нему заново.`, `Atteikums netiek atsaukts. ${agent.name} jāatnes jauns piedāvājums, un jūs par to lemjat no jauna.`),
            ],
          ],
        },
        { kind: 'text', text: x('A refusal has a receipt too.', 'У отказа тоже есть квитанция.', 'Arī atteikumam ir kvīts.') },
      ],
      acts: { receipt: t.receipt, home: x('Open the cabinet', 'Открыть кабинет', 'Atvērt kabinetu') },
    }),
    reason: () => ({
      title: x('Add a reason', 'Добавить причину', 'Pievienot iemeslu'),
      frame,
      lead: x(
        'The refusal is recorded and stays final with or without a reason.',
        'Отказ записан и остаётся окончательным и с причиной, и без неё.',
        'Atteikums ir ierakstīts un paliek galīgs gan ar iemeslu, gan bez tā.',
      ),
      blocks: [
        { kind: 'facts', rows: what },
        {
          kind: 'form',
          action: w.to('save'),
          submit: x('Save the reason', 'Сохранить причину', 'Saglabāt iemeslu'),
          cancel: { text: x('Leave it without a reason', 'Оставить без причины', 'Atstāt bez iemesla'), href: w.state('denied'), kind: 'quiet' },
          fields: [
            {
              name: 'reason',
              label: x('Reason, optional', 'Причина, необязательно', 'Iemesls, nav obligāts'),
              area: true,
              hint: x(
                `Plain text, up to 500 characters. ${agent.name} and ${air} receive it with the refusal, so write no payment details.`,
                `Обычный текст, до 500 знаков. ${agent.name} и ${air} получат его вместе с отказом, поэтому не пишите платёжные данные.`,
                `Vienkāršs teksts, līdz 500 zīmēm. ${agent.name} un ${air} to saņem kopā ar atteikumu, tāpēc nerakstiet maksājumu datus.`,
              ),
            },
          ],
        },
      ],
    }),
    reopen: () => ({
      title: x('Already refused', 'Отказ уже записан', 'Atteikums jau ierakstīts'),
      frame,
      lead: x(
        'You refused this offer earlier. Opening the link again runs nothing, and the decision cannot be changed here.',
        'Это предложение вы отклонили раньше. Повторное открытие ссылки ничего не запускает, и изменить решение здесь нельзя.',
        'Šo piedāvājumu jūs atteicāt agrāk. Saites atkārtota atvēršana neko nepalaiž, un lēmumu šeit mainīt nevar.',
      ),
      blocks: [{ kind: 'facts', rows: [...what, [x('Run by opening this link', 'Запущено открытием ссылки', 'Palaists, atverot saiti'), t.nothing], [t.charged, t.nothing]] }],
      acts: { receipt: t.receipt },
    }),
  };
  return states[state]?.();
};

const request: AppBuild = (state, locale) => {
  const { x, d, t, air } = kit(locale);
  const offer: Rows[number] = [t.offer, [mono(IDS.offer), x(`revision 2, ${d.now}`, `версия условий 2, ${d.now}`, `2. noteikumu versija, ${d.now}`)]];
  const consent: Rows[number] = [x(`Earlier consent to ${d.agreed}`, `Прежнее согласие на ${d.agreed}`, `Iepriekšējā piekrišana ${d.agreed}`), ring(x('Void, and it stays void', 'Недействительно и таким останется', 'Nav spēkā un tāda paliek'), 'over')];
  const states: Record<string, () => AppSpec> = {
    confirm: () => ({
      title: x('Ask for new terms', 'Запросить новые условия', 'Lūgt jaunus noteikumus'),
      frame,
      lead: x(
        `${agent.name} will be told to ask ${air} for a new offer. Nothing is approved by asking, and you decide again when a new offer exists.`,
        `${agent.name} получит указание запросить у ${air} новое предложение. Сам запрос ничего не согласует, а когда появится новое предложение, вы решите заново.`,
        `${agent.name} saņems norādi lūgt ${air} jaunu piedāvājumu. Lūgums neko neapstiprina, un, kad būs jauns piedāvājums, jūs lemsiet no jauna.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [d.c.labels.recipient, [air, mono(d.recipient.domain), ring(t.domain, 'held')]],
            offer,
            consent,
            [x(`What ${agent.name} is told`, `Что получит ${agent.name}`, `Ko saņems ${agent.name}`), x('To request a new offer for the same flight', 'Запросить новое предложение на тот же рейс', 'Lūgt jaunu piedāvājumu tam pašam lidojumam')],
            [t.charged, t.nothing],
          ],
        },
      ],
      acts: {
        request: {
          text: x('Ask for new terms', 'Запросить новые условия', 'Lūgt jaunus noteikumus'),
          says: x(
            `${agent.name} asks ${air} for a new offer. The present offer is closed without approval, and nothing is charged.`,
            `${agent.name} просит у ${air} новое предложение. Нынешнее закрывается без согласования, ничего не списывается.`,
            `${agent.name} lūdz ${air} jaunu piedāvājumu. Pašreizējais tiek slēgts bez apstiprinājuma, un nekas netiek iekasēts.`,
          ),
        },
        back: {
          text: t.back,
          says: x('Nothing is sent. The present offer stays open until its deadline.', 'Ничего не отправляется. Нынешнее предложение остаётся открытым до своего срока.', 'Nekas netiek sūtīts. Pašreizējais piedāvājums paliek atvērts līdz savam termiņam.'),
        },
      },
    }),
    requested: () => ({
      title: x('New terms requested', 'Новые условия запрошены', 'Jauni noteikumi pieprasīti'),
      frame,
      lead: x(
        `${agent.name} was told to ask ${air} for a new offer, and you will be asked again when one exists. Until then nothing is approved and nothing is charged.`,
        `${agent.name} получил указание запросить у ${air} новое предложение, и когда оно появится, вас спросят снова. До тех пор ничего не согласовано и не списано.`,
        `${agent.name} saņēma norādi lūgt ${air} jaunu piedāvājumu, un, kad tāds būs, jums jautās vēlreiz. Līdz tam nekas nav apstiprināts un nekas nav iekasēts.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Request', 'Запрос', 'Pieprasījums'), [ring(x('Waiting for a new offer', 'Ждёт нового предложения', 'Gaida jaunu piedāvājumu'), 'open'), d.at.decided]],
            [x('Offer you were shown', 'Показанное вам предложение', 'Jums rādītais piedāvājums'), [mono(IDS.offer), x('closed without approval', 'закрыто без согласования', 'slēgts bez apstiprinājuma')]],
            consent,
            [x('If no offer comes', 'Если предложения не будет', 'Ja piedāvājuma nebūs'), x('Nothing happens. Silence is never an approval.', 'Ничего не происходит. Молчание никогда не означает согласия.', 'Nekas nenotiek. Klusēšana nekad nav apstiprinājums.')],
          ],
        },
      ],
      acts: { home: x('Open the cabinet', 'Открыть кабинет', 'Atvērt kabinetu') },
      events: { offered: x(`${air} sent a new offer`, `${air} прислал новое предложение`, `${air} atsūtīja jaunu piedāvājumu`) },
    }),
    unavailable: () => ({
      title: x('New terms cannot be requested', 'Запросить новые условия нельзя', 'Jaunus noteikumus nevar pieprasīt'),
      frame,
      lead: x(
        `${air} does not answer requests for a new offer now. Nothing was sent and no request was left waiting.`,
        `${air} сейчас не отвечает на запросы нового предложения. Ничего не отправлено, и ни один запрос не оставлен в ожидании.`,
        `${air} pašlaik neatbild uz jauna piedāvājuma lūgumiem. Nekas nav nosūtīts, un neviens pieprasījums nav atstāts gaidot.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Reason', 'Причина', 'Iemesls'), [x('The source is unavailable', 'Источник недоступен', 'Avots nav pieejams'), x(`last tried ${d.at.now}`, `последняя попытка ${d.at.now}`, `pēdējais mēģinājums ${d.at.now}`)]],
            offer,
            consent,
            [t.charged, t.nothing],
            [
              x('The other reason', 'Другая причина', 'Otrs iemesls'),
              x('This page also shows when the operation is already closed. A closed operation never gets new terms.', 'Эта страница показывается и тогда, когда операция уже закрыта. Закрытая операция новых условий не получает.', 'Šī lapa tiek rādīta arī tad, ja operācija jau ir slēgta. Slēgta operācija jaunus noteikumus nesaņem.'),
            ],
          ],
        },
      ],
      acts: { dismiss: x('Close', 'Закрыть', 'Aizvērt') },
    }),
  };
  return states[state]?.();
};

export const d01a: Record<string, Entry> = {
  'D01-APPROVE': { build: approve, frame: 'gate', base: 'one-time', noun: ['the decision', 'решение', 'lēmums'], part: ['The history of this offer', 'история этого предложения', 'šī piedāvājuma vēsture'] },
  'D01-DIFF': { build: diff, frame: 'gate', base: 'fee-changed', noun: ['the comparison', 'сравнение', 'salīdzinājums'], part: ['The reasons of the changes', 'причины изменений', 'izmaiņu iemesli'] },
  'D01-DENY': { build: refusal, frame: 'gate', base: 'denied', noun: ['the refusal', 'отказ', 'atteikums'], part: ['The receipt of the refusal', 'квитанция отказа', 'atteikuma kvīts'] },
  'D01-REQUEST-NEW': { build: request, frame: 'gate', base: 'confirm', noun: ['the request for new terms', 'запрос новых условий', 'jaunu noteikumu pieprasījums'], part: ['The state of the offer', 'состояние предложения', 'piedāvājuma stāvoklis'] },
};
