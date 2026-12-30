// D07: the PactLatch part inside somebody else's page. The approval summary, the compact status and the receipt on the pages of Quay Forum shop; registration and sign-in on Quay Forum.
// The embedded part never decides: a decision opens in PactLatch, and coming back shows status only. Every order, amount and moment is fictional.
import { agent, money, SITES, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Frame } from '../spec';
import { at } from '../wire';
import { PEOPLE, when } from './common';
import { deal, mark } from './deal';
import { HOSTS, pick3 } from './hosts';

type Rows = [string, Cell | Cell[]][];
type Embed = Extract<Block, { kind: 'embed' }>;
// The origin the isolated frame of a decision is served from.
const ORIGIN = 'approve.pactlatch.example';
// Minor units of EUR: the book, its shipping as agreed and as raised, and the limit of the owner's grant.
const PRICE = 1800;
const SHIPPING = 450;
const SHIPPING_NOW = 600;
const LIMIT = 5000;

// Order #1042 of the story, and the words the three shop screens share.
const story = (locale: Locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const shop = HOSTS.WOO.site;
  const local = SITES.forum.link;
  const frame: Frame = { host: shop };
  const order = pick3(locale, HOSTS.WOO.object.label);
  const total = money(PRICE + SHIPPING, locale);
  return {
    x,
    d,
    shop,
    frame,
    order,
    total,
    totalNow: money(PRICE + SHIPPING_NOW, locale),
    price: money(PRICE, locale),
    shipping: money(SHIPPING, locale),
    shippingNow: money(SHIPPING_NOW, locale),
    // The demonstration leaves the host's own page out and says which page it is.
    page: (text: string): Block => ({ kind: 'text', sim: true, text }),
    at: x(`${order} at ${shop}`, `${order} в ${shop}`, `${order} veikalā ${shop}`),
    item: x('"Tide tables 2027", 1 printed copy', '«Tide tables 2027», 1 печатный экземпляр', '«Tide tables 2027», 1 drukāts eksemplārs'),
    atlas: { text: agent.name, note: x(`known here as ${local}`, `здесь известен как ${local}`, `šeit zināms kā ${local}`) } satisfies Cell,
    grant: x(`Orders up to ${money(LIMIT, locale)}`, `Заказы до ${money(LIMIT, locale)}`, `Pasūtījumi līdz ${money(LIMIT, locale)}`),
    deadline: { text: d.at.decideBy, note: d.at.left } satisfies Cell,
    nothing: x('Nothing', 'Ничего', 'Nekas'),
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
      operation: x('Operation', 'Операция', 'Operācija'),
      readBack: x('Stored order read back', 'Сохранённый заказ перечитан', 'Saglabātais pasūtījums nolasīts'),
    },
    decide: x('Decide in PactLatch', 'Решить в PactLatch', 'Izlemt PactLatch lapā'),
    openIn: x('Open in PactLatch', 'Открыть в PactLatch', 'Atvērt PactLatch'),
  };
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
    [l.by, s.deadline],
  ];
  const elsewhere = x('The decision opens in PactLatch. This page cannot approve.', 'Решение открывается в PactLatch. Эта страница одобрить не может.', 'Lēmums atveras PactLatch. Šī lapa apstiprināt nevar.');
  const seeStatus = x('See the status', 'Смотреть состояние', 'Skatīt stāvokli');
  const one = (embed: Embed): AppSpec => ({ title, frame: s.frame, blocks: [page, embed] });
  const states: Record<string, () => AppSpec> = {
    summary: () => one({ kind: 'embed', title: s.at, status: mark(d.action.awaiting_approval), rows: terms(s.shipping, s.total), buttons: [{ text: s.decide, href: w.to('decide') }], note: elsewhere }),
    framed: () =>
      one({
        kind: 'embed',
        origin: ORIGIN,
        title: s.at,
        status: mark(d.action.awaiting_approval),
        rows: [
          ...terms(s.shipping, s.total),
          [x('Signed in as', 'Вы вошли как', 'Pierakstījies kā'), PEOPLE.owner],
          [x('If you approve', 'Если одобрите', 'Ja apstiprināsiet'), x('The order is sent once, for exactly these terms', 'Заказ отправляется один раз, ровно на этих условиях', 'Pasūtījums tiek nosūtīts vienreiz, tieši ar šiem noteikumiem')],
          [x('If you refuse', 'Если откажете', 'Ja atteiksiet'), x('Nothing is sent and nothing is charged', 'Ничего не отправляется и ничего не списывается', 'Nekas netiek nosūtīts un nekas netiek iekasēts')],
        ],
        buttons: [
          { text: x(`Approve ${s.total}`, `Одобрить ${s.total}`, `Apstiprināt ${s.total}`), href: w.to('approve') },
          { text: x('Refuse', 'Отказать', 'Atteikt'), href: w.to('deny') },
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
        title: s.at,
        status: mark(d.action.approved),
        rows: [
          [l.decided, d.at.decided],
          [l.total, s.total],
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
        title: s.at,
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
          [l.operation, s.at],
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
        title: s.at,
        status: mark(d.action.review),
        rows: [
          [x('Shipping, agreed', 'Доставка товара, согласовано', 'Preces piegāde, saskaņots'), s.shipping],
          [x('Shipping now', 'Доставка товара сейчас', 'Preces piegāde tagad'), s.shippingNow],
          [x('Total, agreed', 'Итого, согласовано', 'Kopā, saskaņots'), s.total],
          [x('Total now', 'Итого сейчас', 'Kopā tagad'), s.totalNow],
          [x('Earlier decision', 'Прежнее решение', 'Iepriekšējais lēmums'), { text: x('Void', 'Недействительно', 'Nav spēkā'), tone: 'over' }],
          [l.charged, s.nothing],
        ],
        buttons: [{ text: x('Review the new terms', 'Смотреть новые условия', 'Skatīt jaunos noteikumus'), href: w.to('review') }],
        note: x(
          `${s.shop} raised shipping before the order was sent. Your earlier decision does not cover the new total.`,
          `${s.shop} поднял стоимость доставки до отправки заказа. Прежнее решение на новую сумму не распространяется.`,
          `${s.shop} paaugstināja piegādes cenu pirms pasūtījuma nosūtīšanas. Iepriekšējais lēmums uz jauno summu neattiecas.`,
        ),
      }),
    expired: () =>
      one({
        kind: 'embed',
        title: s.at,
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
          title: s.at,
          status: mark(d.action.awaiting_approval),
          rows: terms(s.shipping, s.total),
          // The inventory gives this state one action. The refusal is reached by its address, so that it is as near as the approval.
          buttons: [
            { text: s.decide, href: w.to('decide') },
            { text: x('Refuse in PactLatch', 'Отказать в PactLatch', 'Atteikt PactLatch lapā'), href: at(locale, 'D01-DENY/reason') },
          ],
          note: elsewhere,
        },
      ],
    }),
  };
  return states[state]?.();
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
  // One order, one status word, one quiet way to the page that says more.
  const line = (word: Cell, open: string, rows: Rows, note?: string): AppSpec => ({
    title,
    frame: s.frame,
    blocks: [page, { kind: 'embed', title: s.order, status: word, rows, buttons: [{ text: open, href: w.to('open'), quiet: true }], note }],
  });
  const states: Record<string, () => AppSpec> = {
    awaiting: () => line(mark(d.action.awaiting_approval), x('Open the request', 'Открыть запрос', 'Atvērt pieprasījumu'), [[l.by, s.deadline]]),
    committed: () => line(mark(d.action.committed), receipt, [[d.axes.check, mark(d.check.match)]]),
    'ack-pending': () =>
      line(
        mark(d.action.committed),
        receipt,
        [
          [d.axes.check, mark(d.check.match)],
          [d.axes.delivery, mark(d.delivery.sent_unconfirmed)],
        ],
        x(
          'The order exists once. Sending the receipt again never places it again.',
          'Заказ существует в одном экземпляре. Повторная доставка квитанции не создаёт его заново.',
          'Pasūtījums pastāv vienreiz. Kvīts atkārtota piegāde to neveido vēlreiz.',
        ),
      ),
    review: () => line(mark(d.action.review), x('Review the change', 'Смотреть изменение', 'Skatīt izmaiņu'), [[l.charged, s.nothing]]),
    indeterminate: () =>
      line(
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
        mark(d.check.mismatch),
        receipt,
        [[d.axes.action, mark(d.action.committed)]],
        x(
          'The order was placed. What is stored differs from what was agreed, and nothing is run again.',
          'Заказ оформлен. Сохранённое отличается от согласованного, и ничего не запускается повторно.',
          'Pasūtījums ir noformēts. Saglabātais atšķiras no saskaņotā, un nekas netiek palaists atkārtoti.',
        ),
      ),
    denied: () => line(mark(d.action.denied), receipt, [[l.charged, s.nothing]]),
    unknown: () =>
      line(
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
  return states[state]?.();
};

const receipt: AppBuild = (state, locale, w) => {
  const s = story(locale);
  const { x, d, l } = s;
  const title = s.order;
  const page = s.page(
    x(`Order page of ${s.shop}. The shop's own order details are left out of this demonstration.`, `Страница заказа в ${s.shop}. Собственные сведения магазина о заказе в этой демонстрации не показаны.`, `${s.shop} pasūtījuma lapa. Paša veikala pasūtījuma dati šajā demonstrācijā nav rādīti.`),
  );
  const name = x('Receipt', 'Квитанция', 'Kvīts');
  const hidden: Cell = { text: x('Withheld', 'Скрыто', 'Slēpts'), withheld: true };
  const by = x('Decided by', 'Решение принял', 'Lēmumu pieņēma');
  const shown = x('Shown to', 'Кому показано', 'Kam rādīts');
  const acked: Rows = [[x(`Acknowledged by ${s.shop}`, `Подтвердил ${s.shop}`, `Apstiprināja ${s.shop}`), d.at.acked]];
  const one = (lead: Block, embed: Embed): AppSpec => ({ title, frame: s.frame, blocks: [lead, embed] });
  const states: Record<string, () => AppSpec> = {
    full: () =>
      one(page, {
        kind: 'embed',
        title: name,
        rows: [
          [shown, x('The owner of the agent, signed in to PactLatch', 'Владельцу агента, вошедшему в PactLatch', 'Aģenta īpašniekam, kurš pierakstījies PactLatch')],
          [d.axes.signature, mark(d.signature.signed)],
        ],
        parts: [
          {
            title: d.axes.action,
            status: mark(d.action.committed),
            rows: [
              [l.operation, s.at],
              [l.item, s.item],
              [l.total, s.total],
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
          { title: d.axes.delivery, status: mark(d.delivery.acknowledged), rows: acked },
          { title: d.axes.group, status: mark(d.group.none) },
        ],
        buttons: [{ text: s.openIn, href: w.to('open'), quiet: true }],
        note: x('The receipt was delivered after the stored order was read back.', 'Квитанция доставлена после того, как сохранённый заказ был перечитан.', 'Kvīts piegādāta pēc saglabātā pasūtījuma nolasīšanas.'),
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
            [d.axes.signature, mark(d.signature.masked)],
          ],
          parts: [
            {
              title: d.axes.action,
              status: mark(d.action.committed),
              rows: [
                [l.operation, s.at],
                [l.item, s.item],
                [l.total, s.total],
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
            { title: d.axes.delivery, status: mark(d.delivery.acknowledged), rows: acked },
            { title: d.axes.group, status: mark(d.group.none) },
          ],
          buttons: [{ text: s.openIn, href: w.to('open'), quiet: true }],
          note: x(
            'Staff see the order, its total and when it was confirmed. Who decided and the details of the buyer stay withheld.',
            'Сотрудники видят заказ, его сумму и время подтверждения. Кто решил и данные покупателя скрыты.',
            'Darbinieki redz pasūtījumu, tā summu un apstiprināšanas laiku. Kas izlēma un pircēja dati paliek slēpti.',
          ),
        },
      ),
    'signature-pending': () =>
      one(page, {
        kind: 'embed',
        title: name,
        rows: [[d.axes.signature, mark(d.signature.pending)]],
        parts: [
          {
            title: d.axes.action,
            status: mark(d.action.committed),
            rows: [
              [l.operation, s.at],
              [l.total, s.total],
            ],
          },
          { title: d.axes.check, status: mark(d.check.match), rows: [[l.readBack, d.at.observed]] },
          { title: d.axes.delivery, status: mark(d.delivery.pending) },
          { title: d.axes.group, status: mark(d.group.none) },
        ],
        buttons: [{ text: s.openIn, href: w.to('open'), quiet: true }],
        note: x(
          'The facts are on record. The receipt is sent, and can be verified without the network, only after it is signed.',
          'Факты записаны. Квитанция отправляется и проверяется без сети только после подписи.',
          'Fakti ir reģistrēti. Kvīti nosūta un bez tīkla var pārbaudīt tikai pēc parakstīšanas.',
        ),
      }),
    'open-in-pactlatch': () =>
      one(page, {
        kind: 'embed',
        title: name,
        rows: [
          [d.axes.signature, mark(d.signature.signed)],
          [x('On this page', 'На этой странице', 'Šajā lapā'), x('Reading only', 'Только чтение', 'Tikai lasīšana')],
          [x('In PactLatch', 'В PactLatch', 'PactLatch lapā'), x('Export, and verification on your own machine without the network', 'Экспорт и проверка на вашем компьютере без сети', 'Eksports un pārbaude jūsu datorā bez tīkla')],
        ],
        parts: [
          { title: d.axes.action, status: mark(d.action.committed) },
          { title: d.axes.check, status: mark(d.check.match) },
          { title: d.axes.delivery, status: mark(d.delivery.acknowledged) },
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
  return states[state]?.();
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
  const draft = { text: t.earlier, note: x('a draft was saved', 'сохранён черновик', 'saglabāts melnraksts') } satisfies Cell;
  const never: Cell = { text: x("The owner's name, the global identifier, other connections", 'Имя владельца, глобальный идентификатор, другие подключения', 'Īpašnieka vārds, globālais identifikators, citi savienojumi'), withheld: true };
  const one = (title: string, own: string, embed: Embed, more?: Partial<AppSpec>): AppSpec => ({ title, frame, blocks: [page(own), embed], ...more });
  const states: Record<string, () => AppSpec> = {
    register: () =>
      one(
        x(`Join ${site}`, `Регистрация на ${site}`, `Reģistrācija ${site}`),
        x(`Registration page of ${site}. Its menu and its form for people stay where they are and are left out of this demonstration.`, `Страница регистрации ${site}. Меню сайта и форма для людей остаются на своих местах и в этой демонстрации не показаны.`, `${site} reģistrācijas lapa. Vietnes izvēlne un veidlapa cilvēkiem paliek savās vietās un šajā demonstrācijā nav rādītas.`),
        {
          kind: 'embed',
          title: x('Register an AI agent', 'Регистрация ИИ-агента', 'Reģistrēt MI aģentu'),
          rows: [
            [x(`${site} will receive`, `${site} получит`, `${site} saņems`), x('A name for this site only, the publisher, the version, the rights you grant', 'Имя только для этого сайта, издателя, версию и права, которые вы дадите', 'Vārdu tikai šai vietnei, izdevēju, versiju un jūsu piešķirtās tiesības')],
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
            [l.registered, t.registered],
            [x('This sign-in', 'Этот вход', 'Šī pierakstīšanās'), t.now],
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
          buttons: [],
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
        x(`A member's page of ${site} as its administrator ${PEOPLE.admin} sees it. The site's own fields are left out of this demonstration.`, `Страница участника ${site} глазами администратора ${PEOPLE.admin}. Собственные поля сайта в этой демонстрации не показаны.`, `${site} dalībnieka lapa, kā to redz administrators ${PEOPLE.admin}. Pašas vietnes lauki šajā demonstrācijā nav rādīti.`),
        {
          kind: 'embed',
          title: x('A local member that is an agent', 'Местный участник, который является агентом', 'Vietējais dalībnieks, kas ir aģents'),
          status: active,
          rows: [
            [l.name, name],
            [l.type, what],
            [x('Local role', 'Местная роль', 'Vietējā loma'), role],
            [x('Publisher', 'Издатель', 'Izdevējs'), { text: agent.publisher, code: true, note: x(`version ${agent.version}`, `версия ${agent.version}`, `versija ${agent.version}`) }],
            [l.registered, t.registered],
            [l.last, draft],
            [x('Block at this site', 'Заблокировать на этом сайте', 'Bloķēt šajā vietnē'), x("Stops this agent here only. The owner's own account and the agent's other connections stay as they are", 'Останавливает этого агента только здесь. Аккаунт самого владельца и другие подключения агента не меняются', 'Aptur šo aģentu tikai šeit. Paša īpašnieka konts un citi aģenta savienojumi nemainās')],
            [x('Not shown to you', 'Вам не показано', 'Jums nav rādīts'), never],
          ],
          buttons: [],
        },
        { extra: [{ text: x('Open in the plugin', 'Открыть в плагине', 'Atvērt spraudnī'), href: at(locale, 'D07-WP-AGENTS/member'), kind: 'quiet' }] },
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
          buttons: [],
          note: x(
            'Switching the module off removed no account and no history.',
            'Выключение модуля не удалило ни учётных записей, ни истории.',
            'Moduļa izslēgšana nenoņēma ne kontus, ne vēsturi.',
          ),
        },
      ),
  };
  return states[state]?.();
};

export const d07embed: Record<string, Entry> = {
  'D07-EMBED-APPROVAL': { build: approval, frame: 'host', base: 'summary', noun: ['the request for a decision', 'запрос решения', 'lēmuma pieprasījums'], part: ['The deadline of the decision', 'срок решения', 'lēmuma termiņš'], path: '/checkout/' },
  'D07-EMBED-STATUS': { build: status, frame: 'host', base: 'awaiting', noun: ['the status of the order', 'состояние заказа', 'pasūtījuma stāvoklis'], part: ['The time of the last check', 'время последней проверки', 'pēdējās pārbaudes laiks'], path: '/my-account/orders/' },
  'D07-EMBED-RECEIPT': { build: receipt, frame: 'host', base: 'full', noun: ['the receipt of the order', 'квитанция заказа', 'pasūtījuma kvīts'], part: ['The delivery part of the receipt', 'часть квитанции о доставке', 'kvīts piegādes daļa'], path: '/my-account/view-order/1042/' },
  'D07-EMBED-AGENT': { build: member, frame: 'host', base: 'register', noun: ['the registration of an agent', 'регистрация агента', 'aģenta reģistrācija'], part: ['The role for agents', 'роль для агентов', 'aģentu loma'], path: '/register/' },
};
