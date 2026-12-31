// D07: the PactLatch part inside somebody else's page. The approval summary, the compact status and the receipt on the pages of Quay Forum shop; registration and sign-in on Quay Forum.
// The embedded part never decides: a decision opens in PactLatch, and coming back shows status only. Every order, amount and moment is fictional.
import { agent, money, SITES, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Frame } from '../spec';
import { PEOPLE, trace, when } from './common';
import { RECORD } from './d07op';
import { deal, mark } from './deal';
import { DRAFTED, HOSTS, HOST_UI, REGISTERED, askedObject, pick3, testObject, testSum } from './hosts';

type Rows = [string, Cell | Cell[]][];
type Embed = Extract<Block, { kind: 'embed' }>;
// The origin the isolated frame of a decision is served from.
const ORIGIN = 'approve.pactlatch.example';
// Minor units of EUR: the book, its shipping as agreed and as raised, and the limit of the owner's grant.
const PRICE = 1800;
const SHIPPING = 450;
const SHIPPING_NOW = 600;
const LIMIT = 5000;
// The dispute the owner opens. The one the shop opens about the same order has a reference of its own.
const OWNER_DISPUTE = 'dsp_9k5c3w';

// Test order #1042 of the story, and the words the three shop screens share. The shop is in Test: its order and its payment say so. Before the decision there is no order yet, so a request has no number.
const story = (locale: Locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const shop = HOSTS.WOO.site;
  const local = SITES.forum.link;
  const frame: Frame = { host: shop };
  const order = pick3(locale, testObject(HOSTS.WOO));
  const asked = pick3(locale, askedObject(HOSTS.WOO));
  const total = money(PRICE + SHIPPING, locale);
  const totalNow = money(PRICE + SHIPPING_NOW, locale);
  return {
    x,
    d,
    shop,
    frame,
    order,
    asked,
    total,
    totalNow,
    // The same two sums where they are charged.
    paid: testSum(locale, total),
    paidNow: testSum(locale, totalNow),
    price: money(PRICE, locale),
    shipping: money(SHIPPING, locale),
    shippingNow: money(SHIPPING_NOW, locale),
    // The demonstration leaves the host's own page out and says which page it is.
    page: (text: string): Block => ({ kind: 'text', sim: true, text }),
    at: x(`${order} at ${shop}`, `${order} в ${shop}`, `${order} veikalā ${shop}`),
    request: x(`New test order at ${shop}`, `Новый тестовый заказ в ${shop}`, `Jauns testa pasūtījums veikalā ${shop}`),
    item: x('"Tide tables 2027", 1 printed copy', '«Tide tables 2027», 1 печатный экземпляр', '«Tide tables 2027», 1 drukāts eksemplārs'),
    atlas: { text: agent.name, note: x(`known here as ${local}`, `здесь известен как ${local}`, `šeit zināms kā ${local}`) } satisfies Cell,
    grant: x(`Orders up to ${money(LIMIT, locale)}`, `Заказы до ${money(LIMIT, locale)}`, `Pasūtījumi līdz ${money(LIMIT, locale)}`),
    deadline: { text: d.at.decideBy, note: d.at.left } satisfies Cell,
    nothing: x('Nothing', 'Ничего', 'Nekas'),
    // The identifiers the owner and the staff of the shop both see: the order is found by them on either side.
    ids: [
      [x('Operation ID', 'ID операции', 'Operācijas ID'), { text: RECORD.WOO.operation, code: true }],
      [x('Receipt ID', 'ID квитанции', 'Kvīts ID'), { text: RECORD.WOO.receipt, code: true }],
    ] as [string, Cell][],
    reason: [
      x('Why you are asked', 'Почему спрашивают вас', 'Kāpēc jautā jums'),
      x(`First order of the agent at ${shop}: the shop asks the owner, even within your grant`, `Первый заказ агента в ${shop}: магазин спрашивает владельца даже в пределах поручения`, `Aģenta pirmais pasūtījums veikalā ${shop}: veikals jautā īpašniekam arī pilnvarojuma robežās`),
    ] as [string, Cell],
    l: {
      item: x('Item', 'Товар', 'Prece'),
      price: x('Price', 'Цена', 'Cena'),
      shipping: x('Shipping', 'Доставка товара', 'Preces piegāde'),
      total: d.c.terms.total,
      agent: x('Agent', 'Агент', 'Aģents'),
      grant: x('Your grant', 'Ваше поручение', 'Jūsu pilnvarojums'),
      by: x('Decide by', 'Решить до', 'Jāizlemj līdz'),
      decided: x('Decided', 'Решено', 'Izlemts'),
      charged: x('Charged', 'Списано', 'Iekasēts'),
      agreed: x('Agreed', 'Согласовано', 'Saskaņots'),
      operation: x('Operation', 'Операция', 'Operācija'),
      readBack: x('Stored order read back', 'Сохранённый заказ перечитан', 'Saglabātais pasūtījums nolasīts'),
    },
    decide: x('Decide in PactLatch', 'Решить в PactLatch', 'Izlemt PactLatch lapā'),
    openIn: x('Open in PactLatch', 'Открыть в PactLatch', 'Atvērt PactLatch'),
  };
};

type Wire = Parameters<AppBuild>[2];
// The standard states of an embedded part are drawn inside its own box: the page around it is the host's and never changes.
// What was read earlier is shown as of its moment, without a countdown, and the only action is the one that reads it again.
const boxed = (locale: Locale, w: Wire, state: string, o: { title: string; noun: string; asOf: string; then: Rows; stale: string; who: string; ask?: string; again?: string; live?: Embed }): Embed | undefined => {
  const x = say3(locale);
  const then: Rows = [[x('As of', 'По состоянию на', 'Stāvoklis uz'), o.asOf], ...o.then];
  const again = x('Try again', 'Повторить', 'Mēģināt vēlreiz');
  const live = o.live;
  const states: Record<string, () => Embed | undefined> = {
    loading: () => ({
      kind: 'embed',
      title: o.title,
      status: { text: x('Loading', 'Загружается', 'Notiek ielāde'), tone: 'open' },
      rows: [
        [x('What loads', 'Что загружается', 'Kas tiek ielādēts'), o.noun],
        [x('Until then', 'До тех пор', 'Līdz tam'), x('Nothing is shown and nothing can be pressed', 'Ничего не показано, и нажать ничего нельзя', 'Nekas nav rādīts, un neko nevar nospiest')],
      ],
      buttons: [],
      note: x('The page around this part belongs to the site and is already complete.', 'Страница вокруг этой части принадлежит сайту и уже загружена полностью.', 'Lapa ap šo daļu pieder vietnei un jau ir pilnībā ielādēta.'),
    }),
    stale: () => ({
      kind: 'embed',
      title: o.title,
      status: { text: x('Not current', 'Неактуально', 'Nav aktuāls'), tone: 'open' },
      rows: then,
      buttons: [{ text: x('Refresh', 'Обновить', 'Atsvaidzināt'), href: w.to('refresh') }],
      note: o.stale,
    }),
    offline: () => ({
      kind: 'embed',
      title: o.title,
      status: { text: x('No connection', 'Нет соединения', 'Nav savienojuma'), tone: 'open' },
      rows: then,
      buttons: [{ text: again, href: w.to('retry') }],
      note: x(
        'This is the copy read before the connection was lost. Nothing is sent from this part until it returns.',
        'Это копия, прочитанная до потери соединения. Пока оно не вернётся, из этой части ничего не отправляется.',
        'Šī ir kopija, kas nolasīta pirms savienojuma zuduma. Kamēr tas neatgriežas, no šīs daļas nekas netiek sūtīts.',
      ),
    }),
    error: () => ({
      kind: 'embed',
      title: o.title,
      status: { text: x('Could not load', 'Не удалось загрузить', 'Neizdevās ielādēt'), tone: 'alert' },
      rows: [
        [x('Request', 'Запрос', 'Pieprasījums'), o.noun],
        [x('Changed', 'Изменено', 'Mainīts'), x('Nothing', 'Ничего', 'Nekas')],
        [x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'), { text: trace(w.pair), code: true }],
      ],
      buttons: [{ text: again, href: w.to('retry') }],
      note: x(
        'PactLatch did not answer. The page of the site around this part works as before.',
        'PactLatch не ответил. Страница сайта вокруг этой части работает как прежде.',
        'PactLatch neatbildēja. Vietnes lapa ap šo daļu darbojas kā iepriekš.',
      ),
    }),
    forbidden: () => ({
      kind: 'embed',
      title: x('Nothing is shown here', 'Здесь ничего не показано', 'Šeit nekas nav rādīts'),
      rows: [
        [x('Why', 'Почему', 'Kāpēc'), o.who],
        [x('Whom to ask', 'К кому обратиться', 'Kam jautāt'), o.ask ?? x('The owner of the agent', 'К владельцу агента', 'Aģenta īpašniekam')],
      ],
      buttons: [{ text: x('Back to the site', 'Вернуться на сайт', 'Atpakaļ uz vietni'), href: w.to('back'), quiet: true }],
      note: x(
        'This part does not say whether anything exists for another account.',
        'Эта часть не сообщает, существует ли что-то для другой учётной записи.',
        'Šī daļa nepasaka, vai citam kontam kaut kas pastāv.',
      ),
    }),
    reopen: () => live && { ...live, rows: [[x('Opened again', 'Открыто снова', 'Atvērts atkārtoti'), o.again ?? deal(locale).at.now], ...(live.rows ?? [])] },
  };
  return states[state]?.();
};

const approval: AppBuild = (state, locale, w) => {
  const s = story(locale);
  const { x, d, l } = s;
  const title = x('Checkout', 'Оформление заказа', 'Pasūtījuma noformēšana');
  const page = s.page(
    x(`Checkout of ${s.shop}. The shop's own cart and forms are left out of this demonstration.`, `Оформление заказа в ${s.shop}. Собственная корзина и формы магазина в этой демонстрации не показаны.`, `${s.shop} pasūtījuma noformēšana. Paša veikala grozs un veidlapas šajā demonstrācijā nav rādītas.`),
  );
  const terms = (shipping: string, total: string): Rows => [
    [l.item, s.item],
    [l.price, s.price],
    [l.shipping, shipping],
    [l.total, total],
    [l.agent, s.atlas],
    [l.grant, s.grant],
    s.reason,
    [l.by, s.deadline],
  ];
  const elsewhere = x('The decision opens in PactLatch. This page cannot approve.', 'Решение открывается в PactLatch. Эта страница одобрить не может.', 'Lēmums atveras PactLatch. Šī lapa apstiprināt nevar.');
  const seeStatus = x('See the status', 'Смотреть состояние', 'Skatīt stāvokli');
  const one = (embed: Embed): AppSpec => ({ title, frame: s.frame, blocks: [page, embed] });
  // One set of actions at every width: the decision and the refusal, both in PactLatch.
  const both = () => [
    { text: s.decide, href: w.to('decide') },
    { text: x('Refuse in PactLatch', 'Отказаться в PactLatch', 'Atteikties PactLatch lapā'), href: w.to('refuse'), quiet: true },
  ];
  const summary = (): Embed => ({ kind: 'embed', title: s.request, status: mark(d.action.awaiting_approval), rows: terms(s.shipping, s.paid), buttons: both(), note: elsewhere });
  const states: Record<string, () => AppSpec> = {
    summary: () => one(summary()),
    framed: () =>
      one({
        kind: 'embed',
        origin: ORIGIN,
        title: s.request,
        status: mark(d.action.awaiting_approval),
        rows: [
          ...terms(s.shipping, s.paid),
          [x('Signed in as', 'Вы вошли как', 'Pierakstījies kā'), PEOPLE.owner],
          [x('If you approve', 'Если одобрите', 'Ja apstiprināsiet'), x('The order is sent once, for exactly these terms', 'Заказ отправляется один раз, ровно на этих условиях', 'Pasūtījums tiek nosūtīts vienreiz, tieši ar šiem noteikumiem')],
          [x('If you refuse', 'Если откажетесь', 'Ja atteiksieties'), x('Nothing is sent and nothing is charged', 'Ничего не отправляется и ничего не списывается', 'Nekas netiek nosūtīts un nekas netiek iekasēts')],
        ],
        buttons: [
          { text: x(`Approve ${s.total}`, `Одобрить ${s.total}`, `Apstiprināt ${s.total}`), href: w.to('approve'), ink: true },
          { text: x('Refuse', 'Отказаться', 'Atteikties'), href: w.to('deny'), quiet: true },
        ],
        note: x(
          `This frame is served from ${ORIGIN}. Scripts of ${s.shop} cannot read it or press its buttons.`,
          `Этот фрейм отдаёт ${ORIGIN}. Скрипты ${s.shop} не могут ни прочитать его, ни нажать его кнопки.`,
          `Šo ietvaru piegādā ${ORIGIN}. ${s.shop} skripti nevar ne to nolasīt, ne nospiest tā pogas.`,
        ),
      }),
    'top-level': () =>
      one({
        kind: 'embed',
        origin: ORIGIN,
        title: x('This frame cannot sign you in', 'В этом фрейме войти нельзя', 'Šajā ietvarā pierakstīties nevar'),
        status: mark(d.action.awaiting_approval),
        rows: [
          [x('Why', 'Почему', 'Kāpēc'), x('Your browser blocks storage for a frame from another site', 'Браузер блокирует хранилище для фрейма с другого сайта', 'Pārlūks bloķē krātuvi ietvaram no citas vietnes')],
          [l.decided, s.nothing],
          [x('Afterwards', 'После решения', 'Pēc lēmuma'), x(`You come back to this page of ${s.shop}`, `Вы вернётесь на эту страницу ${s.shop}`, `Jūs atgriezīsieties šajā ${s.shop} lapā`)],
          [l.by, s.deadline],
        ],
        buttons: [{ text: x('Continue in a full page', 'Открыть полную страницу', 'Turpināt pilnā lapā'), href: w.to('open') }],
        note: x('The full page is PactLatch itself. The request waits for you there, unchanged.', 'Полная страница принадлежит самому PactLatch. Запрос ждёт вас там без изменений.', 'Pilnā lapa ir pats PactLatch. Pieprasījums jūs tur gaida nemainīts.'),
      }),
    'returned-approved': () =>
      one({
        kind: 'embed',
        title: s.request,
        status: mark(d.action.approved),
        rows: [
          [l.decided, d.at.decided],
          [l.total, s.paid],
          [d.axes.check, mark(d.check.pending)],
        ],
        buttons: [{ text: seeStatus, href: w.to('status'), quiet: true }],
        note: x(
          'An approval is not the result. The order counts as placed only after the stored order is read back.',
          'Одобрение ещё не результат. Заказ считается оформленным только после того, как сохранённый заказ перечитан.',
          'Apstiprinājums vēl nav rezultāts. Pasūtījums ir noformēts tikai pēc saglabātā pasūtījuma nolasīšanas.',
        ),
      }),
    'returned-denied': () =>
      one({
        kind: 'embed',
        title: s.request,
        status: mark(d.action.denied),
        rows: [
          [l.decided, d.at.decided],
          [l.charged, s.nothing],
          [d.axes.check, mark(d.check.none)],
        ],
        buttons: [{ text: seeStatus, href: w.to('status'), quiet: true }],
        note: x('Nothing was sent to the shop. A refusal has a receipt too.', 'Магазину ничего не отправлено. У отказа тоже есть квитанция.', 'Veikalam nekas nav nosūtīts. Arī atteikumam ir kvīts.'),
      }),
    interrupted: () =>
      one({
        kind: 'embed',
        title: x('You came back without a decision', 'Вы вернулись без решения', 'Jūs atgriezāties bez lēmuma'),
        status: mark(d.action.awaiting_approval),
        rows: [
          [l.operation, s.request],
          [x('Decision on record', 'Записанное решение', 'Reģistrētais lēmums'), x('None', 'Нет', 'Nav')],
          [l.charged, s.nothing],
          [l.by, s.deadline],
        ],
        buttons: [{ text: s.decide, href: w.to('decide') }],
        note: x(
          'Coming back to this page is not a decision, so nothing is assumed.',
          'Возврат на эту страницу не считается решением, поэтому ничего не предполагается.',
          'Atgriešanās šajā lapā nav lēmums, tāpēc nekas netiek pieņemts.',
        ),
      }),
    changed: () =>
      one({
        kind: 'embed',
        title: s.request,
        status: mark(d.action.review),
        rows: [
          [x('Shipping, asked for', 'Доставка товара, запрошено', 'Preces piegāde, pieprasīts'), s.shipping],
          [x('Shipping now', 'Доставка товара сейчас', 'Preces piegāde tagad'), s.shippingNow],
          [x('Total, asked for', 'Итого, запрошено', 'Kopā, pieprasīts'), s.total],
          [x('Total now', 'Итого сейчас', 'Kopā tagad'), s.totalNow],
          [x('The first terms', 'Первые условия', 'Pirmie noteikumi'), { text: x('No longer offered', 'Больше не предлагаются', 'Vairs netiek piedāvāti'), tone: 'over' }],
          [x('Charged for this request', 'Списано по этому запросу', 'Iekasēts par šo pieprasījumu'), s.nothing],
        ],
        buttons: [{ text: x('Review the new terms', 'Смотреть новые условия', 'Skatīt jaunos noteikumus'), href: w.to('review') }],
        note: x(
          `${s.shop} raised shipping before this order was placed, so it has no number yet. An order placed earlier is another one and keeps its own charge.`,
          `${s.shop} поднял стоимость доставки до оформления этого заказа, поэтому номера у него ещё нет. Оформленный раньше заказ — другой, его списание остаётся.`,
          `${s.shop} paaugstināja piegādes cenu, pirms šis pasūtījums tika noformēts, tāpēc numura tam vēl nav. Agrāk noformēts pasūtījums ir cits, un tā maksājums paliek.`,
        ),
      }),
    expired: () =>
      one({
        kind: 'embed',
        title: s.request,
        status: mark(d.action.expired),
        rows: [
          [x('Was open until', 'Действовало до', 'Bija spēkā līdz'), d.at.decideBy],
          [l.charged, s.nothing],
          [x('Approval', 'Одобрение', 'Apstiprināšana'), x('No longer offered', 'Больше не предлагается', 'Vairs netiek piedāvāta')],
        ],
        buttons: [{ text: x('Ask for new terms', 'Запросить новые условия', 'Lūgt jaunus noteikumus'), href: w.to('request-new-terms') }],
        note: x(
          'No decision arrived by the deadline, so nothing was sent. A deadline never approves anything.',
          'К сроку решения не было, поэтому ничего не отправлено. Срок сам ничего не одобряет.',
          'Līdz termiņam lēmuma nebija, tāpēc nekas nav nosūtīts. Termiņš pats neko neapstiprina.',
        ),
      }),
    'signed-out': () =>
      one({
        kind: 'embed',
        title: x('Sign in to see this request', 'Войдите, чтобы увидеть запрос', 'Pierakstieties, lai redzētu pieprasījumu'),
        buttons: [{ text: x('Sign in to PactLatch', 'Войти в PactLatch', 'Pierakstīties PactLatch'), href: w.to('signin') }],
        note: x(
          `The terms are shown only to the person who can decide. ${s.shop} never sees your PactLatch sign-in.`,
          `Условия видит только тот, кто может решать. ${s.shop} не видит ваш вход в PactLatch.`,
          `Noteikumus redz tikai tas, kurš var lemt. ${s.shop} neredz jūsu pierakstīšanos PactLatch.`,
        ),
      }),
    narrow: () => ({
      title,
      frame: s.frame,
      blocks: [
        s.page(
          x(
            `Checkout of ${s.shop} in a column 288 pixels wide. Each term stands under its name, and both actions stay in view.`,
            `Оформление заказа в ${s.shop} в колонке шириной 288 пикселей. Каждое условие стоит под своим названием, оба действия остаются на виду.`,
            `${s.shop} pasūtījuma noformēšana 288 pikseļus platā slejā. Katrs noteikums stāv zem sava nosaukuma, abas darbības paliek redzamas.`,
          ),
        ),
        {
          kind: 'embed',
          narrow: true,
          title: s.request,
          status: mark(d.action.awaiting_approval),
          rows: terms(s.shipping, s.paid),
          buttons: both(),
          note: elsewhere,
        },
      ],
    }),
  };
  const own = states[state]?.();
  if (own) return own;
  const std = boxed(locale, w, state, {
    title: s.request,
    noun: x('The request for a decision', 'Запрос решения', 'Lēmuma pieprasījums'),
    asOf: d.at.offered,
    then: [
      [x('State then', 'Состояние тогда', 'Stāvoklis toreiz'), d.action.awaiting_approval.text],
      [l.total, s.total],
      [l.by, d.at.decideBy],
      [x('Time left', 'Осталось времени', 'Atlikušais laiks'), x('Not shown: it may be wrong', 'Не показано: оно может быть неверным', 'Nav rādīts: tas var būt nepareizs')],
    ],
    stale: x(
      'PactLatch has not read this request again since then. Refresh before you decide: the terms or the deadline may have changed.',
      'С тех пор PactLatch не перечитывал этот запрос. Обновите, прежде чем решать: условия или срок могли измениться.',
      'Kopš tā laika PactLatch šo pieprasījumu nav nolasījis vēlreiz. Atsvaidziniet, pirms lemjat: noteikumi vai termiņš var būt mainījušies.',
    ),
    who: x('The terms are shown only to the person who can decide', 'Условия видит только тот, кто может решать', 'Noteikumus redz tikai tas, kurš var lemt'),
    live: state === 'reopen' ? summary() : undefined,
  });
  return std && one(std);
};

const status: AppBuild = (state, locale, w) => {
  const s = story(locale);
  const { x, d, l } = s;
  const title = x('Orders', 'Заказы', 'Pasūtījumi');
  const page = s.page(
    x(`Order list of ${s.shop}. Its own rows are left out of this demonstration.`, `Список заказов ${s.shop}. Его собственные строки в этой демонстрации не показаны.`, `${s.shop} pasūtījumu saraksts. Tā paša rindas šajā demonstrācijā nav rādītas.`),
  );
  const receipt = x('Open the receipt', 'Открыть квитанцию', 'Atvērt kvīti');
  const known = x('See what is known', 'Что уже известно', 'Skatīt, kas zināms');
  // One order, or one request that is not an order yet, one status word, one quiet way to the page that says more.
  const box = (name: string, word: Cell, open: string, rows: Rows, note?: string): Embed => ({ kind: 'embed', title: name, status: word, rows, buttons: [{ text: open, href: w.to('open'), quiet: true }], note });
  const one = (embed: Embed): AppSpec => ({ title, frame: s.frame, blocks: [page, embed] });
  const line = (name: string, word: Cell, open: string, rows: Rows, note?: string): AppSpec => one(box(name, word, open, rows, note));
  const delivery = x('Delivery of the receipt', 'Доставка квитанции', 'Kvīts piegāde');
  const states: Record<string, () => AppSpec> = {
    awaiting: () => line(s.asked, mark(d.action.awaiting_approval), x('Open the request', 'Открыть запрос', 'Atvērt pieprasījumu'), [[l.by, s.deadline]]),
    committed: () => line(s.order, mark(d.action.committed), receipt, [[l.charged, s.paid], [d.axes.check, mark(d.check.match)]]),
    'ack-pending': () =>
      line(
        s.order,
        mark(d.action.committed),
        receipt,
        [
          [d.axes.check, mark(d.check.match)],
          [delivery, mark(d.delivery.sent_unconfirmed)],
        ],
        x(
          'The order exists once. Sending the receipt again never places it again.',
          'Заказ существует в одном экземпляре. Повторная доставка квитанции не создаёт его заново.',
          'Pasūtījums pastāv vienreiz. Kvīts atkārtota piegāde to neveido vēlreiz.',
        ),
      ),
    review: () => line(s.asked, mark(d.action.review), x('Review the change', 'Смотреть изменение', 'Skatīt izmaiņu'), [[l.charged, s.nothing]]),
    indeterminate: () =>
      line(
        s.asked,
        mark(d.action.indeterminate),
        known,
        [[d.axes.check, mark(d.check.pending)]],
        x(
          `${s.shop} did not answer. Nothing is sent again while the outcome is being established.`,
          `${s.shop} не ответил. Пока исход устанавливается, ничего не отправляется повторно.`,
          `${s.shop} neatbildēja. Kamēr iznākums tiek noskaidrots, nekas netiek sūtīts atkārtoti.`,
        ),
      ),
    mismatch: () =>
      line(
        s.order,
        mark(d.check.mismatch),
        receipt,
        [
          [d.axes.action, mark(d.action.committed)],
          [l.agreed, s.total],
          [l.charged, s.paidNow],
        ],
        x(
          'The order was placed. What is stored differs from what was agreed, and nothing is run again.',
          'Заказ оформлен. Сохранённое отличается от согласованного, и ничего не запускается повторно.',
          'Pasūtījums ir noformēts. Saglabātais atšķiras no saskaņotā, un nekas netiek palaists atkārtoti.',
        ),
      ),
    denied: () => line(s.asked, mark(d.action.denied), receipt, [[l.charged, s.nothing]]),
    unknown: () =>
      line(
        s.asked,
        mark(d.action.pending_verification),
        known,
        [[d.axes.check, mark(d.check.unknown)]],
        x(
          'The stored order could not be read back yet. This line confirms nothing.',
          'Сохранённый заказ пока не удалось перечитать. Эта строка ничего не подтверждает.',
          'Saglabāto pasūtījumu vēl nav izdevies nolasīt. Šī rinda neko neapstiprina.',
        ),
      ),
  };
  const own = states[state]?.();
  if (own) return own;
  const std = boxed(locale, w, state, {
    title: s.asked,
    noun: x('The status of the order', 'Состояние заказа', 'Pasūtījuma stāvoklis'),
    asOf: d.at.offered,
    then: [
      [x('State then', 'Состояние тогда', 'Stāvoklis toreiz'), d.action.awaiting_approval.text],
      [l.by, d.at.decideBy],
      [x('State now', 'Состояние сейчас', 'Stāvoklis tagad'), x('Not known until this part is read again', 'Неизвестно, пока эта часть не перечитана', 'Nav zināms, kamēr šī daļa nav nolasīta vēlreiz')],
    ],
    stale: x(
      'PactLatch has not read this order again since then. The word above is what was true at that moment, and nothing more.',
      'С тех пор PactLatch не перечитывал этот заказ. Слово выше — то, что было верно в тот момент, и не более.',
      'Kopš tā laika PactLatch šo pasūtījumu nav nolasījis vēlreiz. Vārds augstāk ir tas, kas bija patiess tajā brīdī, un nekas vairāk.',
    ),
    who: x('The status of an order is shown to the owner of the agent that placed it', 'Состояние заказа видит владелец агента, который его оформил', 'Pasūtījuma stāvokli redz tā aģenta īpašnieks, kurš to noformēja'),
    live: state === 'reopen' ? box(s.asked, mark(d.action.awaiting_approval), x('Open the request', 'Открыть запрос', 'Atvērt pieprasījumu'), [[l.by, s.deadline]]) : undefined,
  });
  return std && one(std);
};

const receipt: AppBuild = (state, locale, w) => {
  const s = story(locale);
  const { x, d, l } = s;
  // An outcome that placed no order, or none that is known of, has no order number to be headed by.
  const title = state === 'refused' || state === 'unknown' ? s.asked : s.order;
  const page = s.page(
    x(`Order page of ${s.shop}. The shop's own order details are left out of this demonstration.`, `Страница заказа в ${s.shop}. Собственные сведения магазина о заказе в этой демонстрации не показаны.`, `${s.shop} pasūtījuma lapa. Paša veikala pasūtījuma dati šajā demonstrācijā nav rādīti.`),
  );
  const name = x('Test receipt', 'Тестовая квитанция', 'Testa kvīts');
  const owner = x('The owner of the agent, signed in to PactLatch', 'Владельцу агента, вошедшему в PactLatch', 'Aģenta īpašniekam, kurš pierakstījies PactLatch');
  const opens = (text = s.openIn) => [{ text, href: w.to('open'), quiet: true }];
  const [operation, receiptId] = s.ids;
  // The page of PactLatch the dispute is written on: the shop is named beside its head, and nothing of the shop is around it.
  const gate: Pick<AppSpec, 'surface' | 'frame'> = {
    surface: 'gate',
    frame: { signed: true, party: { name: s.shop, domain: HOSTS.WOO.domain, status: { text: x('Test order', 'Тестовый заказ', 'Testa pasūtījums'), tone: 'open' } } },
  };
  const test: [string, Cell] = [x('Environment', 'Среда', 'Vide'), x('Test', 'Тест', 'Tests')];
  const hidden: Cell = { text: x('Withheld', 'Скрыто', 'Slēpts'), withheld: true };
  const by = x('Decided by', 'Решение принял', 'Lēmumu pieņēma');
  const shown = x('Shown to', 'Кому показано', 'Kam rādīts');
  const acked: Rows = [[x(`Acknowledged by ${s.shop}`, `Получена: ${s.shop}`, `Saņēma ${s.shop}`), d.at.acked]];
  const delivery = x('Delivery of the receipt', 'Доставка квитанции', 'Kvīts piegāde');
  const one = (lead: Block, embed: Embed): AppSpec => ({ title, frame: s.frame, blocks: [lead, embed] });
  const brief = (): Embed => ({
    kind: 'embed',
    title: name,
    rows: [
      [l.operation, s.at],
      test,
      receiptId,
      [d.axes.signature, mark(d.signature.signed)],
    ],
    buttons: [{ text: s.openIn, href: w.to('open'), quiet: true }],
    note: x('A signed receipt does not change. Opening this page again changes nothing either.', 'Подписанная квитанция не меняется. Повторное открытие страницы тоже ничего не меняет.', 'Parakstīta kvīts nemainās. Arī lapas atkārtota atvēršana neko nemaina.'),
  });
  const states: Record<string, () => AppSpec> = {
    full: () =>
      one(page, {
        kind: 'embed',
        title: name,
        rows: [
          [shown, owner],
          test,
          ...s.ids,
          [d.axes.signature, mark(d.signature.signed)],
        ],
        parts: [
          {
            title: d.axes.action,
            status: mark(d.action.committed),
            rows: [
              [l.operation, s.at],
              [l.item, s.item],
              [l.total, s.paid],
              [by, PEOPLE.owner],
              [l.decided, d.at.decided],
            ],
          },
          {
            title: d.axes.check,
            status: mark(d.check.match),
            rows: [
              [l.readBack, d.at.observed],
              [x('Stock of the book', 'Остаток книги', 'Grāmatas atlikums'), x('12 to 11, reduced once', 'С 12 до 11, списано один раз', 'No 12 uz 11, samazināts vienreiz')],
            ],
          },
          { title: delivery, status: mark(d.delivery.acknowledged), rows: acked },
          { title: d.axes.group, status: mark(d.group.none) },
        ],
        buttons: [{ text: s.openIn, href: w.to('open'), quiet: true }],
        note: x('The receipt was delivered after the stored order was read back.', 'Квитанция доставлена после того, как сохранённый заказ был перечитан.', 'Kvīts piegādāta pēc saglabātā pasūtījuma nolasīšanas.'),
      }),
    dispute: () => ({
      ...gate,
      title: x('Dispute the charge of this order', 'Оспорить списание по заказу', 'Apstrīdēt šī pasūtījuma maksājumu'),
      lead: x(
        `${s.at}: you agreed to ${s.total}, and ${s.totalNow} was charged. A dispute orders nothing and cancels nothing.`,
        `${s.at}: вы согласовали ${s.total}, а списано ${s.totalNow}. Спор ничего не заказывает и не отменяет.`,
        `${s.at}: jūs saskaņojāt ${s.total}, bet iekasēts ${s.totalNow}. Strīds neko nepasūta un neatceļ.`,
      ),
      blocks: [
        { kind: 'head', text: x('Attached automatically', 'Прикладывается автоматически', 'Tiek pievienots automātiski') },
        {
          kind: 'facts',
          rows: [
            ...s.ids,
            [x('You agreed', 'Вы согласовали', 'Jūs saskaņojāt'), [s.total, d.at.decided]],
            [l.charged, [{ text: s.paidNow, now: true }, d.at.observed]],
            [l.shipping, x(`${s.shippingNow} in place of ${s.shipping}`, `${s.shippingNow} вместо ${s.shipping}`, `${s.shippingNow}, nevis ${s.shipping}`)],
          ],
        },
        {
          kind: 'form',
          action: w.to('submit'),
          submit: x('Send the dispute', 'Отправить спор', 'Nosūtīt strīdu'),
          cancel: { text: x('Back to the receipt', 'Назад к квитанции', 'Atpakaļ pie kvīts'), href: w.to('back'), kind: 'quiet' },
          note: x(`${s.shop} gets these facts and your words, under the local name of your agent.`, `${s.shop} получит эти факты и ваши слова под местным именем агента.`, `${s.shop} saņems šos faktus un jūsu vārdus ar aģenta vietējo vārdu.`),
          fields: [
            {
              name: 'text',
              label: x('What happened', 'Что произошло', 'Kas notika'),
              area: true,
              required: true,
              value: x(`I agreed to ${s.total}. The shop charged ${s.totalNow}.`, `С моей стороны согласовано ${s.total}. Магазин списал ${s.totalNow}.`, `Es saskaņoju ${s.total}. Veikals iekasēja ${s.totalNow}.`),
              hint: x('Plain words are enough. The facts above do not need to be copied.', 'Достаточно простых слов. Факты выше переписывать не нужно.', 'Pietiek ar vienkāršiem vārdiem. Augstāk esošie fakti nav jāpārraksta.'),
            },
          ],
        },
      ],
    }),
    'dispute-opened': () => ({
      ...gate,
      title: x('Your dispute is open', 'Ваш спор открыт', 'Jūsu strīds ir atvērts'),
      lead: x(
        `${s.order}: ${s.shop} has the facts and your words. The order and the charge stay as they are until it answers.`,
        `${s.order}: у ${s.shop} есть факты и ваши слова. Заказ и списание не меняются, пока магазин не ответит.`,
        `${s.order}: ${s.shop} ir fakti un jūsu vārdi. Pasūtījums un maksājums nemainās, līdz veikals atbild.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Reference', 'Номер спора', 'Strīda numurs'), { text: OWNER_DISPUTE, code: true }],
            [x('State', 'Состояние', 'Stāvoklis'), { text: x('Open, no answer yet', 'Открыт, ответа пока нет', 'Atvērts, atbildes vēl nav'), tone: 'open' }],
            [x('Opened', 'Открыт', 'Atvērts'), [PEOPLE.owner, x('29 Dec 2026, 14:20 EET', '29 декабря 2026, 14:20 EET', '2026. gada 29. decembrī, 14:20 EET')]],
            [x('Disputed', 'Оспаривается', 'Tiek apstrīdēts'), x(`The charge: ${s.paidNow}, agreed ${s.total}`, `Списание: ${s.paidNow}, согласовано ${s.total}`, `Maksājums: ${s.paidNow}, saskaņots ${s.total}`)],
            ...s.ids,
          ],
        },
      ],
      acts: { home: { text: x('Go to Home', 'На главную', 'Uz sākumu'), kind: 'quiet' } },
    }),
    // Nothing was sent to the shop, so there is no order: the receipt records the refusal.
    refused: () =>
      one(page, {
        kind: 'embed',
        title: name,
        rows: [
          [shown, owner],
          test,
          operation,
          [d.axes.signature, mark(d.signature.signed)],
        ],
        parts: [
          {
            title: d.axes.action,
            status: mark(d.action.denied),
            rows: [
              [l.operation, s.request],
              [l.item, s.item],
              [x('Total asked for', 'Запрошенный итог', 'Pieprasītā kopsumma'), s.total],
              [x('Refused by', 'Отказался', 'Atteicās'), PEOPLE.owner],
              [x('Refused', 'Время отказа', 'Atteikuma laiks'), d.at.decided],
            ],
          },
          { title: d.axes.check, status: mark(d.check.none), rows: [[l.charged, s.nothing]] },
          { title: delivery, status: mark(d.delivery.acknowledged), rows: acked },
          { title: d.axes.group, status: mark(d.group.none) },
        ],
        buttons: opens(),
        note: x('No order was placed. The shop received the refusal and nothing else.', 'Заказ не оформлен. Магазин получил отказ и больше ничего.', 'Pasūtījums nav noformēts. Veikals saņēma atteikumu un neko citu.'),
      }),
    // The order exists and differs: both sums stand side by side, and the check says so.
    differs: () =>
      one(page, {
        kind: 'embed',
        title: name,
        rows: [
          [shown, owner],
          test,
          ...s.ids,
          [d.axes.signature, mark(d.signature.signed)],
        ],
        parts: [
          {
            title: d.axes.action,
            status: mark(d.action.committed),
            rows: [
              [l.operation, s.at],
              [l.item, s.item],
              [by, PEOPLE.owner],
              [l.decided, d.at.decided],
            ],
          },
          {
            title: d.axes.check,
            status: mark(d.check.mismatch),
            rows: [
              [x('Total agreed', 'Согласованный итог', 'Saskaņotā kopsumma'), s.total],
              [x('Total charged', 'Списанный итог', 'Iekasētā kopsumma'), { text: s.paidNow, now: true }],
              [x('Why', 'Почему', 'Kāpēc'), x(`Shipping ${s.shippingNow} in place of ${s.shipping}`, `Доставка ${s.shippingNow} вместо ${s.shipping}`, `Piegāde ${s.shippingNow}, nevis ${s.shipping}`)],
              [l.readBack, d.at.observed],
            ],
          },
          { title: delivery, status: mark(d.delivery.acknowledged), rows: acked },
          { title: d.axes.group, status: mark(d.group.none) },
        ],
        buttons: opens(x('Open a dispute', 'Открыть спор', 'Atvērt strīdu')),
        note: x('The order was placed and charged. A dispute is opened in PactLatch.', 'Заказ оформлен и оплачен. Спор открывается в PactLatch.', 'Pasūtījums ir noformēts un apmaksāts. Strīdu atver PactLatch.'),
      }),
    // What is known while the outcome is not: nothing here may read as done.
    unknown: () =>
      one(page, {
        kind: 'embed',
        title: x('What is known so far', 'Что известно на сейчас', 'Kas šobrīd zināms'),
        rows: [
          [shown, owner],
          test,
          operation,
          [d.axes.signature, mark(d.signature.pending)],
        ],
        parts: [
          {
            title: d.axes.action,
            status: mark(d.action.indeterminate),
            rows: [
              [l.operation, s.request],
              [x('Total approved', 'Одобренный итог', 'Apstiprinātā kopsumma'), s.total],
              [x('Sent to the shop', 'Отправлено магазину', 'Nosūtīts veikalam'), d.at.sent],
            ],
          },
          {
            title: d.axes.check,
            status: mark(d.check.unknown),
            rows: [
              [l.charged, { text: x('Not known', 'Неизвестно', 'Nav zināms'), tone: 'open' }],
              [x('Order number', 'Номер заказа', 'Pasūtījuma numurs'), { text: x('Not known', 'Неизвестен', 'Nav zināms'), tone: 'open' }],
            ],
          },
          { title: delivery, status: mark(d.delivery.pending) },
          { title: d.axes.group, status: mark(d.group.none) },
        ],
        buttons: opens(),
        note: x(
          'The receipt is issued when the stored order can be read. Until then nothing is sent again.',
          'Квитанция выпускается, когда удастся прочитать сохранённый заказ. До тех пор ничего не отправляется повторно.',
          'Kvīti izdod, kad izdodas nolasīt saglabāto pasūtījumu. Līdz tam nekas netiek sūtīts atkārtoti.',
        ),
      }),
    'not-acknowledged': () => ({
      ...one(page, {
        kind: 'embed',
        title: name,
        rows: [
          [shown, owner],
          test,
          ...s.ids,
          [d.axes.signature, mark(d.signature.signed)],
        ],
        parts: [
          {
            title: d.axes.action,
            status: mark(d.action.committed),
            rows: [
              [l.operation, s.at],
              [l.total, s.paid],
              [by, PEOPLE.owner],
              [l.decided, d.at.decided],
            ],
          },
          { title: d.axes.check, status: mark(d.check.match), rows: [[l.readBack, d.at.observed]] },
          { title: delivery, status: mark(d.delivery.sent_unconfirmed) },
          { title: d.axes.group, status: mark(d.group.none) },
        ],
        buttons: [],
        note: x(
          `The order stands. Only the answer of ${s.shop} to the receipt is missing, and sending the receipt again never places the order again.`,
          `Заказ в силе. Нет только ответа ${s.shop} о получении квитанции, а её повторная отправка не создаёт заказ заново.`,
          `Pasūtījums ir spēkā. Trūkst tikai ${s.shop} atbildes par kvīts saņemšanu, un tās atkārtota sūtīšana pasūtījumu neveido vēlreiz.`,
        ),
      }),
      events: { acknowledged: x('The shop confirms the receipt', 'Магазин подтверждает получение', 'Veikals apstiprina saņemšanu') },
    }),
    masked: () =>
      one(
        s.page(
          x(`Order page of ${s.shop} as its staff see it. The shop's own order details are left out of this demonstration.`, `Страница заказа в ${s.shop} глазами сотрудников. Собственные сведения магазина о заказе в этой демонстрации не показаны.`, `${s.shop} pasūtījuma lapa, kā to redz darbinieki. Paša veikala pasūtījuma dati šajā demonstrācijā nav rādīti.`),
        ),
        {
          kind: 'embed',
          title: name,
          rows: [
            [shown, x(`Staff of ${s.shop}`, `Сотрудникам ${s.shop}`, `${s.shop} darbiniekiem`)],
            test,
            ...s.ids,
            [d.axes.signature, mark(d.signature.masked)],
          ],
          parts: [
            {
              title: d.axes.action,
              status: mark(d.action.committed),
              rows: [
                [l.operation, s.at],
                [l.item, s.item],
                [l.total, s.paid],
                [by, hidden],
                [l.decided, d.at.decided],
              ],
            },
            {
              title: d.axes.check,
              status: mark(d.check.match),
              rows: [
                [l.readBack, d.at.observed],
                [x("Buyer's details", 'Данные покупателя', 'Pircēja dati'), hidden],
              ],
            },
            { title: delivery, status: mark(d.delivery.acknowledged), rows: acked },
            { title: d.axes.group, status: mark(d.group.none) },
          ],
          buttons: opens(x('Open in the plugin', 'Открыть в плагине', 'Atvērt spraudnī')),
          note: x(
            'Staff see the order, its total and when it was confirmed. Who decided and the details of the buyer stay withheld.',
            'Сотрудники видят заказ, его сумму и время подтверждения. Кто решил и данные покупателя скрыты.',
            'Darbinieki redz pasūtījumu, tā summu un apstiprināšanas laiku. Kas izlēma un pircēja dati paliek slēpti.',
          ),
        },
      ),
    'signature-pending': () => ({
      ...one(page, {
        kind: 'embed',
        title: name,
        rows: [test, operation, [d.axes.signature, mark(d.signature.pending)]],
        parts: [
          {
            title: d.axes.action,
            status: mark(d.action.committed),
            rows: [
              [l.operation, s.at],
              [l.total, s.paid],
            ],
          },
          { title: d.axes.check, status: mark(d.check.match), rows: [[l.readBack, d.at.observed]] },
          { title: delivery, status: mark(d.delivery.pending) },
          { title: d.axes.group, status: mark(d.group.none) },
        ],
        buttons: [],
        note: x(
          'The facts are on record. The receipt is sent, and can be verified without the network, only after it is signed.',
          'Факты записаны. Квитанция отправляется и проверяется без сети только после подписи.',
          'Fakti ir reģistrēti. Kvīti nosūta un bez tīkla var pārbaudīt tikai pēc parakstīšanas.',
        ),
      }),
      events: { signed: x('The receipt is signed', 'Квитанция подписана', 'Kvīts ir parakstīta') },
    }),
    'open-in-pactlatch': () =>
      one(page, {
        kind: 'embed',
        title: name,
        rows: [
          test,
          [d.axes.signature, mark(d.signature.signed)],
          [x('On this page', 'На этой странице', 'Šajā lapā'), x('Reading only', 'Только чтение', 'Tikai lasīšana')],
          [x('In PactLatch', 'В PactLatch', 'PactLatch lapā'), x('Export, and verification on your own machine without the network', 'Экспорт и проверка на вашем компьютере без сети', 'Eksports un pārbaude jūsu datorā bez tīkla')],
        ],
        parts: [
          { title: d.axes.action, status: mark(d.action.committed) },
          { title: d.axes.check, status: mark(d.check.match) },
          { title: delivery, status: mark(d.delivery.acknowledged) },
          { title: d.axes.group, status: mark(d.group.none) },
        ],
        buttons: [{ text: s.openIn, href: w.to('open') }],
        note: x(
          'A downloaded copy cannot be revoked, so the export is offered in PactLatch and not on this page.',
          'Скачанную копию нельзя отозвать, поэтому экспорт предлагается в PactLatch, а не на этой странице.',
          'Lejupielādētu kopiju nevar atsaukt, tāpēc eksports tiek piedāvāts PactLatch, nevis šajā lapā.',
        ),
      }),
  };
  const own = states[state]?.();
  if (own) return own;
  const std = boxed(locale, w, state, {
    title: name,
    noun: x('The receipt of the order', 'Квитанция заказа', 'Pasūtījuma kvīts'),
    asOf: d.at.issued,
    then: [
      [l.operation, s.at],
      [x('Signature then', 'Подпись тогда', 'Paraksts toreiz'), d.signature.signed.text],
      [x('Delivery then', 'Доставка квитанции тогда', 'Kvīts piegāde toreiz'), d.delivery.acknowledged.text],
    ],
    again: x('29 Dec 2026, 14:30 EET', '29 декабря 2026, 14:30 EET', '2026. gada 29. decembrī, 14:30 EET'),
    stale: x(
      'A signed receipt does not change. A newer version may have been issued since then, for example after a refund: refresh to see it.',
      'Подписанная квитанция не меняется. С тех пор могла выйти новая версия, например после возврата: обновите, чтобы увидеть.',
      'Parakstīta kvīts nemainās. Kopš tā laika var būt izdota jauna versija, piemēram, pēc atmaksas: atsvaidziniet, lai to redzētu.',
    ),
    who: x('A receipt is shown to the owner of the agent, and in a masked form to the staff of the shop', 'Квитанцию видит владелец агента, а сотрудники магазина — в скрытом виде', 'Kvīti redz aģenta īpašnieks, bet veikala darbinieki — maskētā veidā'),
    live: state === 'reopen' ? brief() : undefined,
  });
  return std && one(page, std);
};

const member: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = when(locale);
  const forum = HOSTS.WP;
  const site = forum.site;
  const local = SITES.forum.link;
  const frame: Frame = { host: site };
  const page = (text: string): Block => ({ kind: 'text', sim: true, text });
  const name: Cell = { text: local, code: true };
  const what: Cell = { text: x('Agent', 'Агент', 'Aģents'), note: x('never shown as a person', 'не показывается как человек', 'netiek rādīts kā cilvēks') };
  const role: Cell = { text: pick3(locale, forum.agentRole), note: x('drafts only', 'только черновики', 'tikai melnraksti') };
  const l = {
    name: x('Local name', 'Местное имя', 'Vietējais vārds'),
    type: x('Type', 'Тип', 'Veids'),
    role: x('Role here', 'Роль здесь', 'Loma šeit'),
    registered: x('Registered', 'Зарегистрирован', 'Reģistrēts'),
    last: x('Last activity', 'Последняя активность', 'Pēdējā aktivitāte'),
  };
  const active: Cell = { text: x('Active', 'Активен', 'Aktīvs'), tone: 'lit' };
  const works: Cell = { text: x('Works', 'Работает', 'Darbojas'), tone: 'lit' };
  const draft = { text: DRAFTED(locale, 'WP'), note: x('a draft was saved', 'сохранён черновик', 'saglabāts melnraksts') } satisfies Cell;
  const never: Cell = { text: x("The owner's name, the global identifier, other connections", 'Имя владельца, глобальный идентификатор, другие подключения', 'Īpašnieka vārds, globālais identifikators, citi savienojumi'), withheld: true };
  const one = (title: string, own: string, embed: Embed): AppSpec => ({ title, frame, blocks: [page(own), embed] });
  const staff = HOST_UI.WP.staff;
  const join = x(`Join ${site}`, `Регистрация на ${site}`, `Reģistrācija ${site}`);
  const joinPage = x(`Registration page of ${site}. Its menu and its form for people stay where they are and are left out of this demonstration.`, `Страница регистрации ${site}. Меню сайта и форма для людей остаются на своих местах и в этой демонстрации не показаны.`, `${site} reģistrācijas lapa. Vietnes izvēlne un veidlapa cilvēkiem paliek savās vietās un šajā demonstrācijā nav rādītas.`);
  const boxTitle = x('Register an AI agent', 'Регистрация ИИ-агента', 'Reģistrēt MI aģentu');
  const noMember: Cell = { text: x('None was created', 'Не создан', 'Nav izveidots'), tone: 'open' };
  const l2 = {
    member: x('Local member', 'Местный участник', 'Vietējais dalībnieks'),
    signIn: x('Sign-in here', 'Вход на этом сайте', 'Pierakstīšanās šeit'),
    people: x("People's sign-in", 'Вход людей', 'Cilvēku pierakstīšanās'),
    same: x('Unchanged', 'Не меняется', 'Nemainās'),
  };
  const states: Record<string, () => AppSpec> = {
    // Before the owner of the agent has signed in to PactLatch: the part says what the next step is and shows nothing else.
    'before-signin': () =>
      one(join, joinPage, {
        kind: 'embed',
        title: boxTitle,
        rows: [
          [x('First', 'Сначала', 'Vispirms'), x('The owner of the agent signs in to PactLatch', 'Владелец агента входит в PactLatch', 'Aģenta īpašnieks pierakstās PactLatch')],
          [x(`${site} sees of that sign-in`, `Что ${site} видит об этом входе`, `Ko ${site} redz par šo pierakstīšanos`), { text: x('Nothing', 'Ничего', 'Neko'), withheld: true }],
          [l2.member, x('Not created before the owner agrees', 'Не создаётся, пока владелец не согласится', 'Netiek izveidots, pirms īpašnieks piekrīt')],
          [l2.people, l2.same],
        ],
        buttons: [{ text: x('Sign in to PactLatch', 'Войти в PactLatch', 'Pierakstīties PactLatch'), href: w.to('signin') }],
        note: x(
          `You come back to this page of ${site} afterwards. Nothing is sent to ${site} by signing in.`,
          `После этого вы вернётесь на эту страницу ${site}. Сам вход ничего не отправляет на ${site}.`,
          `Pēc tam jūs atgriezīsieties šajā ${site} lapā. Pati pierakstīšanās vietnei ${site} neko nenosūta.`,
        ),
      }),
    waiting: () =>
      one(join, joinPage, {
        kind: 'embed',
        title: boxTitle,
        status: { text: x(`Waiting for the decision of ${site}`, `Ждёт решения ${site}`, `Gaida ${site} lēmumu`), tone: 'open' },
        rows: [
          [x('Asked', 'Заявка подана', 'Pieteikts'), x('3 Nov 2026, 14:10 EET', '3 ноября 2026, 14:10 EET', '2026. gada 3. novembrī, 14:10 EET')],
          [x('Decides', 'Решает', 'Lemj'), x(`The moderators of ${site}`, `Модераторы ${site}`, `${site} moderatori`)],
          [l2.member, noMember],
          [l2.signIn, x('Not possible until the site decides', 'Невозможен, пока сайт не решит', 'Nav iespējama, kamēr vietne nav izlēmusi')],
          [x('Without an answer', 'Без ответа', 'Bez atbildes'), x('The request expires on 10 Nov 2026, 14:10 EET. Nothing is approved by a timer', 'Заявка истекает 10 ноября 2026, 14:10 EET. По таймеру ничего не одобряется', 'Pieteikums beidzas 2026. gada 10. novembrī, 14:10 EET. Pēc taimera nekas netiek apstiprināts')],
        ],
        buttons: [{ text: x('See the request in PactLatch', 'Смотреть заявку в PactLatch', 'Skatīt pieteikumu PactLatch'), href: w.to('status'), quiet: true }],
      }),
    declined: () =>
      one(join, joinPage, {
        kind: 'embed',
        title: boxTitle,
        status: { text: x(`Refused by ${site}`, `Отклонено сайтом ${site}`, `Noraidīja ${site}`), tone: 'over' },
        rows: [
          [x('Reason given', 'Указанная причина', 'Norādītais iemesls'), x('Agents are admitted here by invitation of the editors only.', 'Агенты допускаются сюда только по приглашению редакции.', 'Aģenti šeit tiek pielaisti tikai pēc redakcijas uzaicinājuma.')],
          [l2.member, noMember],
          [l2.signIn, x('Not possible', 'Невозможен', 'Nav iespējama')],
          [x('Other connections of the agent', 'Другие подключения агента', 'Citi aģenta savienojumi'), x(`Not affected: ${site} does not know them`, `Не затронуты: ${site} о них не знает`, `Nav skarti: ${site} par tiem nezina`)],
          [x('A new request', 'Новая заявка', 'Jauns pieteikums'), x('Possible. It waits for a decision again', 'Возможна. Она снова ждёт решения', 'Iespējams. Tas atkal gaida lēmumu')],
        ],
        buttons: [{ text: x('See the refusal in PactLatch', 'Смотреть отказ в PactLatch', 'Skatīt atteikumu PactLatch'), href: w.to('details'), quiet: true }],
      }),
    blocked: () =>
      one(join, joinPage, {
        kind: 'embed',
        title: boxTitle,
        status: { text: x(`Blocked at ${site}`, `Заблокирован на ${site}`, `Bloķēts vietnē ${site}`), tone: 'over' },
        rows: [
          [x('Registration', 'Регистрация', 'Reģistrācija'), x('Refused: the same agent is recognized, so the block is not gone around', 'Отклонена: тот же агент узнаётся, и блокировку не обойти', 'Noraidīta: tas pats aģents tiek atpazīts, un bloķēšanu nevar apiet')],
          [l2.member, x('Not created again', 'Повторно не создаётся', 'Netiek izveidots atkārtoti')],
          [x('Who can lift the block', 'Кто может снять блокировку', 'Kas var noņemt bloķēšanu'), x(`The administrators of ${site}`, `Администраторы ${site}`, `${site} administratori`)],
          [x('Other connections of the agent', 'Другие подключения агента', 'Citi aģenta savienojumi'), x(`Not affected: ${site} does not know them`, `Не затронуты: ${site} о них не знает`, `Nav skarti: ${site} par tiem nezina`)],
          [l2.people, l2.same],
        ],
        buttons: [{ text: x('See the block in PactLatch', 'Открыть в PactLatch', 'Skatīt bloķēšanu PactLatch'), href: w.to('details'), quiet: true }],
      }),
    // The site answered the same registration twice. One local member exists, and the second answer made nothing.
    'duplicate-callback': () =>
      one(join, joinPage, {
        kind: 'embed',
        title: boxTitle,
        status: { text: x('Registered once', 'Зарегистрирован один раз', 'Reģistrēts vienreiz'), tone: 'lit' },
        rows: [
          [x('Answers received', 'Получено ответов', 'Saņemtās atbildes'), x('2, identical', '2, одинаковые', '2, vienādas')],
          [x('Local members created', 'Создано местных участников', 'Izveidoti vietējie dalībnieki'), '1'],
          [l.name, name],
          [x('The second answer', 'Второй ответ', 'Otrā atbilde'), x('Matched to the same registration. Nothing was created or changed', 'Сопоставлен с той же регистрацией. Ничего не создано и не изменено', 'Piesaistīta tai pašai reģistrācijai. Nekas nav izveidots vai mainīts')],
          [l.role, role],
        ],
        buttons: [{ text: x('See it in PactLatch', 'Смотреть в PactLatch', 'Skatīt to PactLatch'), href: w.to('details'), quiet: true }],
      }),
    register: () =>
      one(
        join,
        joinPage,
        {
          kind: 'embed',
          title: boxTitle,
          rows: [
            [x(`${site} will receive`, `${site} получит`, `${site} saņems`), x('A name for this site only, the publisher, the version as the publisher states it, the rights you grant', 'Имя только для этого сайта, издателя, версию по данным издателя и права, которые вы дадите', 'Vārdu tikai šai vietnei, izdevēju, versiju pēc izdevēja ziņām un jūsu piešķirtās tiesības')],
            [x('It never receives', 'Никогда не получит', 'Nekad nesaņems'), never],
            [x('Role for agents', 'Роль для агентов', 'Loma aģentiem'), role],
            [x("People's sign-in", 'Вход людей', 'Cilvēku pierakstīšanās'), x('Unchanged', 'Не меняется', 'Nemainās')],
          ],
          buttons: [{ text: x('Continue', 'Продолжить', 'Turpināt'), href: w.to('continue') }],
          note: x(
            `The menu of ${site} stays in place. The owner of the agent reviews the request on the next step.`,
            `Меню ${site} остаётся на месте. На следующем шаге заявку проверяет владелец агента.`,
            `${site} izvēlne paliek savā vietā. Nākamajā solī pieteikumu pārskata aģenta īpašnieks.`,
          ),
        },
      ),
    'signed-in': () =>
      one(
        x('Profile', 'Профиль', 'Profils'),
        x(`Profile page of ${site}. Its own profile fields are left out of this demonstration.`, `Страница профиля ${site}. Собственные поля профиля в этой демонстрации не показаны.`, `${site} profila lapa. Paša profila lauki šajā demonstrācijā nav rādīti.`),
        {
          kind: 'embed',
          title: x('Signed in as a local member', 'Вход выполнен как местный участник', 'Pierakstījies kā vietējais dalībnieks'),
          status: { text: x('Signed in', 'Вход выполнен', 'Pierakstījies'), tone: 'lit' },
          rows: [
            [l.name, name],
            [l.type, what],
            [l.role, role],
            [l.registered, REGISTERED(locale)],
            [x('This sign-in', 'Этот вход', 'Šī pierakstīšanās'), x('29 Dec 2026, 13:20 EET', '29 декабря 2026, 13:20 EET', '2026. gada 29. decembrī, 13:20 EET')],
            [x('Account', 'Учётная запись', 'Konts'), x('The same one as at registration. No second account was made', 'Та же, что при регистрации. Вторая учётная запись не создана', 'Tas pats, kas reģistrējoties. Otrs konts nav izveidots')],
          ],
          buttons: [],
        },
      ),
    'owner-view': () =>
      one(
        x('Your agent here', 'Ваш агент на этом сайте', 'Jūsu aģents šajā vietnē'),
        x(`A page of ${site} for the owner of an agent. The site's own page around it is left out of this demonstration.`, `Страница ${site} для владельца агента. Собственная страница сайта вокруг в этой демонстрации не показана.`, `${site} lapa aģenta īpašniekam. Pašas vietnes lapa ap to šajā demonstrācijā nav rādīta.`),
        {
          kind: 'embed',
          title: x(`${agent.name} at ${site}`, `${agent.name} на ${site}`, `${agent.name} vietnē ${site}`),
          status: active,
          rows: [
            [x('Known here as', 'Здесь известен как', 'Šeit zināms kā'), name],
            [x(`Role given by ${site}`, `Роль от ${site}`, `${site} piešķirtā loma`), role],
            [x('Rights you granted', 'Права, которые вы дали', 'Jūsu piešķirtās tiesības'), x('Read, write drafts', 'Чтение, черновики', 'Lasīt, rakstīt melnrakstus')],
            [x('Publish', 'Публикация', 'Publicēšana'), x('Only with your one-time approval', 'Только с вашим разовым разрешением', 'Tikai ar jūsu vienreizēju atļauju')],
            [l.last, draft],
            [x('To pause or revoke', 'Приостановить или отозвать', 'Apturēt vai atsaukt'), x('In PactLatch. It applies here and leaves your other connections as they are', 'В PactLatch. Это действует здесь и не трогает другие ваши подключения', 'PactLatch. Tas attiecas uz šo vietni un neskar citus jūsu savienojumus')],
            [x(`${site} never receives`, `${site} никогда не получает`, `${site} nekad nesaņem`), never],
          ],
          buttons: [{ text: x('Manage in PactLatch', 'Управлять в PactLatch', 'Pārvaldīt PactLatch'), href: w.to('manage'), quiet: true }],
          note: x(
            'Only the owner of the agent sees this part, after signing in to PactLatch.',
            'Эту часть видит только владелец агента после входа в PactLatch.',
            'Šo daļu redz tikai aģenta īpašnieks pēc pierakstīšanās PactLatch.',
          ),
        },
      ),
    'admin-view': () =>
      one(
        x(`Member ${local}`, `Участник ${local}`, `Dalībnieks ${local}`),
        x(`A member's page of ${site} as its administrator ${staff} sees it. The site's own fields are left out of this demonstration.`, `Страница участника ${site} глазами администратора ${staff}. Собственные поля сайта в этой демонстрации не показаны.`, `${site} dalībnieka lapa, kā to redz administrators ${staff}. Pašas vietnes lauki šajā demonstrācijā nav rādīti.`),
        {
          kind: 'embed',
          title: x('A local member that is an agent', 'Местный участник, который является агентом', 'Vietējais dalībnieks, kas ir aģents'),
          status: active,
          rows: [
            [l.name, name],
            [l.type, what],
            [x('Local role', 'Местная роль', 'Vietējā loma'), role],
            [x('Publisher', 'Издатель', 'Izdevējs'), { text: agent.publisher, code: true, note: x(`version ${agent.version}, as the publisher states`, `версия ${agent.version}, по данным издателя`, `versija ${agent.version}, pēc izdevēja ziņām`) }],
            [l.registered, REGISTERED(locale)],
            [l.last, draft],
            [x('Not shown to you', 'Вам не показано', 'Jums nav rādīts'), never],
          ],
          buttons: [{ text: x('Open in the plugin', 'Открыть в плагине', 'Atvērt spraudnī'), href: w.to('open'), quiet: true }],
          note: x(
            "Blocking is done in the plugin. It stops this agent here only: the owner's own account and the agent's other connections stay as they are.",
            'Блокировка выполняется в плагине. Она останавливает этого агента только здесь: учётная запись владельца и другие подключения агента не меняются.',
            'Bloķēšana notiek spraudnī. Tā aptur šo aģentu tikai šeit: paša īpašnieka konts un citi aģenta savienojumi nemainās.',
          ),
        },
      ),
    'module-off': () =>
      one(
        x(`Sign in to ${site}`, `Вход на ${site}`, `Pierakstīšanās ${site}`),
        x(`Sign-in page of ${site}. The sign-in form for people is left out of this demonstration.`, `Страница входа ${site}. Форма входа для людей в этой демонстрации не показана.`, `${site} pierakstīšanās lapa. Pierakstīšanās veidlapa cilvēkiem šajā demonstrācijā nav rādīta.`),
        {
          kind: 'embed',
          title: x(`Agents at ${site}`, `Агенты на ${site}`, `Aģenti vietnē ${site}`),
          rows: [
            [x('Transaction module', 'Модуль транзакций', 'Transakciju modulis'), { text: x('Switched off', 'Выключен', 'Izslēgts'), tone: 'over' }],
            [x('Registration', 'Регистрация', 'Reģistrācija'), works],
            [x('Repeat sign-in', 'Повторный вход', 'Atkārtota pierakstīšanās'), works],
            [x('Block at this site', 'Блокировка на этом сайте', 'Bloķēšana šajā vietnē'), works],
            [x('Orders and approvals', 'Заказы и согласования', 'Pasūtījumi un saskaņošana'), { text: x('No longer announced', 'Больше не объявляются', 'Vairs netiek izziņoti'), tone: 'over' }],
            [l.name, { text: local, code: true, note: x('the same member, with its history', 'тот же участник со своей историей', 'tas pats dalībnieks ar savu vēsturi') }],
          ],
          buttons: [{ text: x('Sign in as an agent', 'Войти как агент', 'Pierakstīties kā aģentam'), href: w.to('signin') }],
          note: x(
            'Switching the module off removed no account and no history.',
            'Выключение модуля не удалило ни учётных записей, ни истории.',
            'Moduļa izslēgšana nenoņēma ne kontus, ne vēsturi.',
          ),
        },
      ),
  };
  const own = states[state]?.();
  if (own) return own;
  const std = boxed(locale, w, state, {
    title: boxTitle,
    noun: x('The registration of an agent', 'Регистрация агента', 'Aģenta reģistrācija'),
    asOf: t.earlier,
    then: [
      [x('Shown then', 'Показано тогда', 'Rādīts toreiz'), x(`What ${site} receives and the role for agents`, `Что получает ${site} и роль для агентов`, `Ko ${site} saņem un loma aģentiem`)],
      [x('Sent to the site', 'Отправлено на сайт', 'Nosūtīts vietnei'), x('Nothing', 'Ничего', 'Nekas')],
    ],
    stale: x(
      `The rules of ${site} for agents may have changed since then. Refresh before you continue.`,
      `Правила ${site} для агентов с тех пор могли измениться. Обновите, прежде чем продолжать.`,
      `${site} noteikumi aģentiem kopš tā laika var būt mainījušies. Atsvaidziniet, pirms turpināt.`,
    ),
    who: x(`${site} does not offer registration of agents to this account`, `${site} не предлагает регистрацию агентов этой учётной записи`, `${site} šim kontam aģentu reģistrāciju nepiedāvā`),
    ask: x(`An administrator of ${site}`, `К администратору ${site}`, `${site} administratoram`),
  });
  return std && one(join, joinPage, std);
};

// What is old, what is held and what can still be done, said for each screen in its own words.
const SAID: Record<string, NonNullable<Entry['says']>> = {
  'D07-EMBED-APPROVAL': {
    stale: [
      'The limit is 15 minutes. The terms or the deadline may have changed since; refresh before you decide.',
      'Предел — 15 минут. За это время могли измениться условия или срок; обновите страницу перед решением.',
      'Robeža ir 15 minūtes. Pa šo laiku varēja mainīties noteikumi vai termiņš; atsvaidziniet pirms lēmuma.',
    ],
    offline: [
      'This is the copy loaded before the connection was lost. The deadline keeps running, and no decision is sent until the connection returns.',
      'Это копия, загруженная до потери соединения. Срок продолжает идти, и решение не отправится, пока соединение не вернётся.',
      'Šī ir kopija, kas ielādēta pirms savienojuma zuduma. Termiņš turpina ritēt, un lēmums netiek nosūtīts, kamēr savienojums neatjaunojas.',
    ],
    reopen: [
      'You opened the request again. It is the same request with the same deadline, and nothing was decided while it was closed.',
      'Вы снова открыли запрос. Запрос и срок те же, и пока страница была закрыта, ничего не решено.',
      'Jūs atvērāt pieprasījumu vēlreiz. Pieprasījums un termiņš ir tie paši, un, kamēr lapa bija aizvērta, nekas nav izlemts.',
    ],
  },
  'D07-EMBED-STATUS': {
    stale: [
      'The limit is 15 minutes. The order may have moved on since; refresh to see its present status.',
      'Предел — 15 минут. За это время заказ мог продвинуться; обновите страницу, чтобы увидеть его нынешнее состояние.',
      'Robeža ir 15 minūtes. Pa šo laiku pasūtījums varēja pavirzīties; atsvaidziniet, lai redzētu tā pašreizējo stāvokli.',
    ],
    reopen: [
      'You opened the status again. It is read from the record of the order, and nothing was sent twice.',
      'Вы снова открыли состояние. Оно прочитано из записи о заказе, и ничего не отправлено дважды.',
      'Jūs atvērāt stāvokli vēlreiz. Tas ir nolasīts no pasūtījuma ieraksta, un nekas nav nosūtīts divreiz.',
    ],
  },
  'D07-EMBED-RECEIPT': {
    stale: [
      'The limit is 15 minutes. A newer version of the receipt may have been issued since; refresh to see. The signed receipt itself does not change.',
      'Предел — 15 минут. За это время могла выйти новая версия квитанции; обновите страницу, чтобы это увидеть. Сама подписанная квитанция не меняется.',
      'Robeža ir 15 minūtes. Pa šo laiku varēja tikt izdota jauna kvīts versija; atsvaidziniet, lai to redzētu. Pati parakstītā kvīts nemainās.',
    ],
    reopen: [
      'You opened the receipt again. It is the same signed receipt: its contents and its signature do not change.',
      'Вы снова открыли квитанцию. Это та же подписанная квитанция: её содержание и подпись не меняются.',
      'Jūs atvērāt kvīti vēlreiz. Tā ir tā pati parakstītā kvīts: tās saturs un paraksts nemainās.',
    ],
  },
  'D07-EMBED-AGENT': {
    stale: [
      'The limit is 15 minutes. The site may have decided on this registration since; refresh before you register again.',
      'Предел — 15 минут. За это время сайт мог принять решение об этой регистрации; обновите страницу, прежде чем регистрироваться снова.',
      'Robeža ir 15 minūtes. Pa šo laiku vietne varēja izlemt par šo reģistrāciju; atsvaidziniet, pirms reģistrējaties vēlreiz.',
    ],
  },
};

export const d07embed: Record<string, Entry> = {
  'D07-EMBED-APPROVAL': { build: approval, frame: 'host', base: 'summary', noun: ['the request for a decision', 'запрос решения', 'lēmuma pieprasījums'], part: ['The deadline of the decision', 'срок решения', 'lēmuma termiņš'], path: '/checkout/', says: SAID['D07-EMBED-APPROVAL'] },
  'D07-EMBED-STATUS': { build: status, frame: 'host', base: 'awaiting', noun: ['the status of the order', 'состояние заказа', 'pasūtījuma stāvoklis'], part: ['The time of the last check', 'время последней проверки', 'pēdējās pārbaudes laiks'], path: '/my-account/orders/', says: SAID['D07-EMBED-STATUS'] },
  'D07-EMBED-RECEIPT': { build: receipt, frame: 'host', base: 'full', noun: ['the receipt of the order', 'квитанция заказа', 'pasūtījuma kvīts'], part: ['The delivery part of the receipt', 'часть квитанции о доставке', 'kvīts piegādes daļa'], path: '/my-account/view-order/1042/', says: SAID['D07-EMBED-RECEIPT'] },
  'D07-EMBED-AGENT': { build: member, frame: 'host', base: 'register', noun: ['the registration of an agent', 'регистрация агента', 'aģenta reģistrācija'], part: ['The role for agents', 'роль для агентов', 'aģentu loma'], path: '/register/', says: SAID['D07-EMBED-AGENT'] },
};
