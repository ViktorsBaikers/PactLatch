// D07: the operation panel and the journal of the package inside each of the ten hosts. One builder per part, drawn from the host's descriptor.
// Every order, post, invoice, amount and moment is fictional.
import { amount, money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Link, type Row } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Three } from '../spec';
import { at } from '../wire';
import { PEOPLE, TRACE, when } from './common';
import { axes, deal, mark } from './deal';
import { HOSTS, hostEntries, hostFrame, pick3, type Host, type HostId } from './hosts';

// Terms that are no longer what was agreed: the row of the term, its value now, and the reason in words.
type Shift = [at: number, now: string, why?: string][];
interface Fx {
  // The agreed terms of the test operation; with sum the last row is the total.
  terms: [string, string][];
  sum?: boolean;
  // What has not happened while nothing was sent.
  none: string;
  // What changed before sending, and what the stored object shows when it differs after the commit.
  changed: Shift;
  stored: Shift;
  // The stored fields the check reads back.
  read: string;
  // The host's own changed state (audience, fee, shipping, discount). The lead continues after the object's label and a colon.
  alt?: { title: string; lead: string; shift: Shift };
  // The stored rows of an order with their amounts.
  rows?: [string, string][];
  // What allows an action the local role cannot take: before the decision, after it, and what the role still cannot do.
  basis?: { asked: string; given: string; role: string };
}

// The test operation of each host.
const fixture = (locale: Locale): Record<HostId, Fx> => {
  const x = say3(locale);
  const d = deal(locale);
  const m = (minor: number) => money(minor, locale);
  const n = {
    audience: x('Audience', 'Аудитория', 'Auditorija'),
    revision: x('Revision', 'Редакция', 'Redakcija'),
    status: x('Publication status', 'Статус публикации', 'Publicēšanas statuss'),
    published: x('Published', 'Опубликовано', 'Publicēts'),
    item: x('Item', 'Товар', 'Prece'),
    price: x('Price', 'Цена', 'Cena'),
    shipping: x('Shipping', 'Доставка товара', 'Preces piegāde'),
    amount: x('Amount', 'Сумма', 'Summa'),
    notPublished: x('Nothing is published.', 'Ничего не опубликовано.', 'Nekas nav publicēts.'),
    notCharged: x('Nothing is ordered or charged.', 'Ничего не заказано и не списано.', 'Nekas nav pasūtīts un nekas nav iekasēts.'),
    again: x('Nothing was charged, and a new decision is needed.', 'Ничего не списано, решение нужно заново.', 'Nekas nav iekasēts, lēmums vajadzīgs no jauna.'),
    edited: x('Edited on the site at 14:06 EET', 'Отредактировано на сайте в 14:06 EET', 'Labots vietnē 14:06 EET'),
    raised: x('Raised by the shop at 14:06 EET', 'Повышено магазином в 14:06 EET', 'Veikals paaugstināja 14:06 EET'),
  };
  return {
    WP: {
      terms: [
        [d.axes.action, x('Publish the post', 'Опубликовать запись', 'Publicēt ierakstu')],
        [n.audience, x('Members', 'Участники', 'Biedri')],
        [n.revision, '7'],
        [x('Comments', 'Комментарии', 'Komentāri'), x('Closed', 'Закрыты', 'Slēgti')],
      ],
      none: n.notPublished,
      basis: {
        asked: x("The one-time permission of the agent's owner for this post, not given yet", 'Разовое разрешение владельца агента на эту запись, ещё не дано', 'Aģenta īpašnieka vienreizēja atļauja šim ierakstam, vēl nav dota'),
        given: x("The one-time permission of the agent's owner for this post", 'Разовое разрешение владельца агента на эту запись', 'Aģenta īpašnieka vienreizēja atļauja šim ierakstam'),
        role: x(
          `The role "${pick3(locale, HOSTS.WP.agentRole)}" itself cannot publish.`,
          `Сама роль «${pick3(locale, HOSTS.WP.agentRole)}» публиковать не может.`,
          `Pati loma «${pick3(locale, HOSTS.WP.agentRole)}» publicēt nevar.`,
        ),
      },
      changed: [[2, '8', x(`Edited by ${PEOPLE.admin} at 14:06 EET`, `Изменено: ${PEOPLE.admin}, 14:06 EET`, `Laboja ${PEOPLE.admin}, 14:06 EET`)]],
      stored: [[3, x('Open', 'Открыты', 'Atvērti'), x('The stored post accepts comments', 'Сохранённая запись принимает комментарии', 'Saglabātais ieraksts pieņem komentārus')]],
      read: x('Revision, status, audience, comments', 'Редакция, статус, аудитория, комментарии', 'Redakcija, statuss, auditorija, komentāri'),
      alt: {
        title: x('Audience of the post changed', 'Аудитория записи изменилась', 'Ieraksta auditorija mainījās'),
        lead: x(
          'the audience went from Members to Public before publishing. Nothing was published, and a new decision is needed.',
          'аудитория сменилась с «Участники» на «Все посетители» до публикации. Ничего не опубликовано, решение нужно заново.',
          'auditorija pirms publicēšanas mainījās no «Biedri» uz «Visi apmeklētāji». Nekas nav publicēts, lēmums vajadzīgs no jauna.',
        ),
        shift: [[1, x('Public', 'Все посетители', 'Visi apmeklētāji'), x('Set in the editor at 14:06 EET', 'Задано в редакторе в 14:06 EET', 'Iestatīts redaktorā 14:06 EET')]],
      },
    },
    WOO: {
      terms: [
        [n.item, x('Tide tables 2027, 1 copy', 'Tide tables 2027, 1 экземпляр', 'Tide tables 2027, 1 eksemplārs')],
        [x('Arrives by', 'Прибудет до', 'Piegādās līdz'), x('8 Jan 2027', '8 января 2027', '2027. gada 8. janvārim')],
        [n.price, m(1800)],
        [n.shipping, m(450)],
        [d.c.terms.total, m(2250)],
      ],
      sum: true,
      none: n.notCharged,
      changed: [[1, x('15 Jan 2027', '15 января 2027', '2027. gada 15. janvārim'), x('Moved by the shop at 14:06 EET', 'Перенесено магазином в 14:06 EET', 'Veikals pārcēla 14:06 EET')]],
      stored: [
        [3, m(600), x('The stored order carries another shipping row', 'В сохранённом заказе другая строка доставки', 'Saglabātajā pasūtījumā ir cita piegādes rinda')],
        [4, m(2400)],
      ],
      read: x('Status, rows, shipping, total, stock', 'Статус, строки, доставка, итог, остаток', 'Statuss, rindas, piegāde, kopsumma, krājums'),
      alt: {
        title: x('Fee on the draft order changed', 'Сбор в черновике заказа изменился', 'Nodeva pasūtījuma melnrakstā mainījās'),
        lead: x(
          `shipping rose from ${m(450)} to ${m(600)} before sending, so the total is ${m(2400)}. ${n.again}`,
          `доставка подорожала с ${m(450)} до ${m(600)} до отправки, итог теперь ${m(2400)}. ${n.again}`,
          `piegāde pirms nosūtīšanas sadārdzinājās no ${m(450)} līdz ${m(600)}, kopsumma tagad ir ${m(2400)}. ${n.again}`,
        ),
        shift: [
          [3, m(600), n.raised],
          [4, m(2400)],
        ],
      },
    },
    DRUPAL: {
      terms: [
        [d.axes.action, x('Publish the content item', 'Опубликовать материал', 'Publicēt satura vienību')],
        [n.revision, '12'],
        [n.status, n.published],
        [x('Visible from', 'Видно с', 'Redzams no'), x('1 Jan 2027', '1 января 2027', '2027. gada 1. janvāra')],
      ],
      none: n.notPublished,
      changed: [[3, x('2 Jan 2027', '2 января 2027', '2027. gada 2. janvāra'), x('Changed on the site at 14:06 EET', 'Изменено на сайте в 14:06 EET', 'Mainīts vietnē 14:06 EET')]],
      stored: [[1, '13', x('A later revision is the published one', 'Опубликована более поздняя редакция', 'Publicēta ir vēlāka redakcija')]],
      read: x('Revision, publication status, site', 'Редакция, статус публикации, сайт', 'Redakcija, publicēšanas statuss, vietne'),
    },
    JOOMLA: {
      terms: [
        [d.axes.action, x('Publish the article', 'Опубликовать статью', 'Publicēt rakstu')],
        [n.revision, '4'],
        [n.status, n.published],
        [x('Access', 'Доступ', 'Piekļuve'), x('Registered', 'Зарегистрированные', 'Reģistrētie')],
      ],
      none: n.notPublished,
      changed: [[1, '5', n.edited]],
      stored: [[3, x('Public', 'Все посетители', 'Visi apmeklētāji'), x('The stored article is open to everyone', 'Сохранённая статья открыта всем', 'Saglabātais raksts ir atvērts visiem')]],
      read: x('Revision, publication status, access, site', 'Редакция, статус публикации, доступ, сайт', 'Redakcija, publicēšanas statuss, piekļuve, vietne'),
    },
    WHMCS: {
      terms: [
        [x('Service', 'Услуга', 'Hostinga pakalpojums'), x('VPS-2, renewal for one month', 'VPS-2, продление на один месяц', 'VPS-2, pagarinājums uz vienu mēnesi')],
        [x('Client account', 'Аккаунт клиента', 'Klienta konts'), PEOPLE.owner],
        [x('Due', 'Срок оплаты', 'Apmaksas termiņš'), x('5 Jan 2027', '5 января 2027', '2027. gada 5. janvāris')],
        [n.amount, m(1200)],
      ],
      none: x('Nothing is paid or renewed.', 'Ничего не оплачено и не продлено.', 'Nekas nav apmaksāts un nekas nav pagarināts.'),
      changed: [[2, x('2 Jan 2027', '2 января 2027', '2027. gada 2. janvāris'), x(`Moved by ${HOSTS.WHMCS.site} at 14:06 EET`, `Перенесено: ${HOSTS.WHMCS.site}, 14:06 EET`, `Pārcēla ${HOSTS.WHMCS.site}, 14:06 EET`)]],
      stored: [[3, `${amount(1200, locale)}\u00a0USD`, x('The stored invoice is in another currency', 'Сохранённый счёт выставлен в другой валюте', 'Saglabātais rēķins ir citā valūtā')]],
      read: x('Status, amount, currency, client account', 'Статус, сумма, валюта, аккаунт клиента', 'Statuss, summa, valūta, klienta konts'),
    },
    MAGENTO: {
      terms: [
        [n.item, x('Dry bag 20 L, 1 piece', 'Гермомешок 20 л, 1 шт.', 'Ūdensdrošs maiss 20 l, 1 gab.')],
        [x('Returns', 'Возврат товара', 'Preces atgriešana'), x('Within 30 days', 'В течение 30 дней', '30 dienu laikā')],
        [n.shipping, x(`Standard, ${m(500)}`, `Обычная, ${m(500)}`, `Parastā, ${m(500)}`)],
        [d.c.terms.total, m(2900)],
      ],
      sum: true,
      none: n.notCharged,
      changed: [[1, x('Within 14 days', 'В течение 14 дней', '14 dienu laikā'), x('Changed by the shop at 14:06 EET', 'Изменено магазином в 14:06 EET', 'Veikals mainīja 14:06 EET')]],
      stored: [[3, m(2950), x(`The stored order has a handling row of ${m(50)}`, `В сохранённом заказе есть строка обработки на ${m(50)}`, `Saglabātajā pasūtījumā ir apstrādes rinda par ${m(50)}`)]],
      read: x('Status, rows, shipping, grand total', 'Статус, строки, доставка, общий итог', 'Statuss, rindas, piegāde, kopsumma'),
      alt: {
        title: x('Shipping of the order changed', 'Доставка заказа изменилась', 'Pasūtījuma piegāde mainījās'),
        lead: x(
          `the shipping method went from Standard to Express before sending, so the total is ${m(3300)}. ${n.again}`,
          `способ доставки сменился с обычной на экспресс до отправки, итог теперь ${m(3300)}. ${n.again}`,
          `piegādes veids pirms nosūtīšanas mainījās no parastās uz eksprespiegādi, kopsumma tagad ir ${m(3300)}. ${n.again}`,
        ),
        shift: [
          [2, x(`Express, ${m(900)}`, `Экспресс, ${m(900)}`, `Ekspress, ${m(900)}`), x('Standard is not offered for this address', 'Обычная доставка по этому адресу недоступна', 'Parastā piegāde šai adresei nav pieejama')],
          [3, m(3300)],
        ],
      },
      rows: [
        [x('Item row: Dry bag 20 L, 1 piece', 'Строка товара: гермомешок 20 л, 1 шт.', 'Preces rinda: ūdensdrošs maiss 20 l, 1 gab.'), m(2400)],
        [x('Shipping row: Standard', 'Строка доставки: обычная', 'Piegādes rinda: parastā'), m(500)],
        [x('Grand total', 'Общий итог', 'Kopsumma'), m(2900)],
      ],
    },
    PRESTA: {
      terms: [
        [n.item, x(`Linen apron, ${m(3600)}`, `Льняной фартук, ${m(3600)}`, `Lina priekšauts, ${m(3600)}`)],
        [x('Gift wrap', 'Подарочная упаковка', 'Dāvanu iesaiņojums'), x('Included', 'Включена', 'Iekļauts')],
        [x('Discount', 'Скидка', 'Atlaide'), money(-400, locale, true)],
        [n.shipping, m(500)],
        [d.c.terms.total, m(3700)],
      ],
      sum: true,
      none: n.notCharged,
      changed: [[1, x('Not available', 'Недоступна', 'Nav pieejams'), x('Withdrawn by the shop at 14:06 EET', 'Отменена магазином в 14:06 EET', 'Veikals atsauca 14:06 EET')]],
      stored: [
        [3, m(650), x('The stored order has another carrier row', 'В сохранённом заказе другая строка перевозчика', 'Saglabātajā pasūtījumā ir cita pārvadātāja rinda')],
        [4, m(3850)],
      ],
      read: x('Status, rows, discount, carrier, total', 'Статус, строки, скидка, перевозчик, итог', 'Statuss, rindas, atlaide, pārvadātājs, kopsumma'),
      alt: {
        title: x('Discount of the order changed', 'Скидка заказа изменилась', 'Pasūtījuma atlaide mainījās'),
        lead: x(
          `the discount of ${m(400)} ended before sending, so the total is ${m(4100)}. ${n.again}`,
          `скидка ${m(400)} перестала действовать до отправки, итог теперь ${m(4100)}. ${n.again}`,
          `atlaide ${m(400)} beidzās pirms nosūtīšanas, kopsumma tagad ir ${m(4100)}. ${n.again}`,
        ),
        shift: [
          [2, m(0), x('The voucher ended at 14:06 EET', 'Купон истёк в 14:06 EET', 'Kupons beidzās 14:06 EET')],
          [4, m(4100)],
        ],
      },
      rows: [
        [x('Item row: Linen apron', 'Строка товара: льняной фартук', 'Preces rinda: lina priekšauts'), m(3600)],
        [x('Discount row', 'Строка скидки', 'Atlaides rinda'), money(-400, locale, true)],
        [x('Carrier row', 'Строка перевозчика', 'Pārvadātāja rinda'), m(500)],
        [x('Total', 'Итог', 'Kopsumma'), m(3700)],
      ],
    },
    SHOPIFY: {
      terms: [
        [n.item, x('Enamel mug, 2 pieces', 'Эмалированная кружка, 2 шт.', 'Emaljēta krūze, 2 gab.')],
        [n.price, m(2800)],
        [n.shipping, m(400)],
        [d.c.terms.total, m(3200)],
      ],
      sum: true,
      none: n.notCharged,
      changed: [
        [2, m(550), n.raised],
        [3, m(3350)],
      ],
      stored: [
        [0, x('Enamel mug, 3 pieces', 'Эмалированная кружка, 3 шт.', 'Emaljēta krūze, 3 gab.'), x('The stored order has three pieces', 'В сохранённом заказе три штуки', 'Saglabātajā pasūtījumā ir trīs gabali')],
        [1, m(4200)],
        [3, m(4600)],
      ],
      read: x('Status, line items, shipping, total', 'Статус, позиции, доставка, итог', 'Statuss, pozīcijas, piegāde, kopsumma'),
    },
    CMS: {
      terms: [
        [d.axes.action, x('Publish the page', 'Опубликовать страницу', 'Publicēt lapu')],
        [x('Section', 'Раздел', 'Sadaļa'), x('Parish hall', 'Приходской зал', 'Draudzes zāle')],
        [x('Version', 'Версия', 'Versija'), '3'],
      ],
      none: n.notPublished,
      changed: [[2, '4', n.edited]],
      stored: [[1, x('Front page', 'Главная страница', 'Sākumlapa'), x('The stored page is listed on the front page', 'Сохранённая страница показана на главной', 'Saglabātā lapa ir rādīta sākumlapā')]],
      read: x('Version, status, section', 'Версия, статус, раздел', 'Versija, statuss, sadaļa'),
    },
    PRIVATE: {
      terms: [
        [x('Unit', 'Единица', 'Vienība'), x('Laptop L-0412, the last unit', 'Ноутбук L-0412, последняя единица', 'Klēpjdators L-0412, pēdējā vienība')],
        [d.c.labels.recipient, PEOPLE.receiver],
        [x('Return by', 'Вернуть до', 'Atdot līdz'), x('30 Jun 2027', '30 июня 2027', '2027. gada 30. jūnijam')],
      ],
      none: x('Nothing is issued.', 'Ничего не выдано.', 'Nekas nav izsniegts.'),
      changed: [[2, x('31 Mar 2027', '31 марта 2027', '2027. gada 31. martam'), x('Shortened by stores-admins at 14:06 EET', 'Сокращено группой stores-admins в 14:06 EET', 'Grupa stores-admins saīsināja 14:06 EET')]],
      stored: [[2, x('No date', 'Без даты', 'Bez datuma'), x('The stored issue has no return date', 'В сохранённой выдаче нет даты возврата', 'Saglabātajā izsniegumā nav atdošanas datuma')]],
      read: x('Status, unit, recipient, return date, units in stock', 'Статус, единица, получатель, дата возврата, остаток', 'Statuss, vienība, saņēmējs, atdošanas datums, krājums'),
    },
  };
};

const cap = (text: string) => text[0].toUpperCase() + text.slice(1);

const buildOp = (host: Host): AppBuild => (state, locale, w) => {
  const x = say3(locale);
  const d = deal(locale);
  const days = when(locale);
  const f = fixture(locale)[host.id];
  const p = (three: Three) => pick3(locale, three);
  const m = (minor: number) => money(minor, locale);
  const one = p(host.object.one);
  const acc = p(host.object.acc);
  const gen = p(host.object.gen);
  const label = p(host.object.label);
  const role = p(host.agentRole);
  const frame = hostFrame(locale, host.id, 'OP');
  const held = (text: string): Cell => ({ text, tone: 'held' });
  const open = (text: string): Cell => ({ text, tone: 'open' });
  const t = {
    effect: x('Effect', 'Эффект', 'Ietekme'),
    noneYet: open(x('None yet', 'Пока нет', 'Vēl nav')),
    stored: x('Stored', 'Сохранено', 'Saglabāts'),
    sameStored: x('Agreed and stored', 'Согласовано и сохранено', 'Saskaņots un saglabāts'),
    fields: x('Stored fields read', 'Прочитанные поля', 'Nolasītie lauki'),
    readAt: x('Read at', 'Прочитано', 'Nolasīts'),
    from: x('Read from', 'Откуда прочитано', 'No kurienes nolasīts'),
    storage: x(`The storage of ${host.platform}, ${host.domain}`, `Хранилище ${host.platform}, ${host.domain}`, `${host.platform} krātuve, ${host.domain}`),
    nothing: x('Nothing', 'Ничего', 'Nekas'),
    again: x('Run again', 'Повторный запуск', 'Atkārtota izpilde'),
    result: x('Result', 'Результат', 'Rezultāts'),
    storedStatus: x('Stored status', 'Сохранённый статус', 'Saglabātais statuss'),
    storedRevision: x('Stored revision', 'Сохранённая редакция', 'Saglabātā redakcija'),
    recheck: x('Re-check', 'Проверить повторно', 'Pārbaudīt vēlreiz'),
    approval: x('Open the approval', 'Открыть согласование', 'Atvērt saskaņošanu'),
    account: x(`Client account of ${PEOPLE.owner}`, `Аккаунт клиента ${PEOPLE.owner}`, `${PEOPLE.owner} klienta konts`),
  };
  const deadline: [string, Cell] = [d.c.labels.decideBy, { text: d.at.decideBy, note: d.at.left }];
  // Only where the local role cannot take the action itself.
  const basis = (given: boolean): [string, Cell][] => (f.basis ? [[x('Basis', 'Основание', 'Pamats'), { text: given ? f.basis.given : f.basis.asked, note: f.basis.role }]] : []);
  const where: [string, Cell][] = [
    [t.readAt, d.at.observed],
    [t.from, t.storage],
  ];
  // Agreed beside now, or agreed beside what the host stores.
  const cmp = (shift: Shift, stored: boolean): Block => ({
    kind: 'compare',
    caption: stored ? x('Terms, agreed and stored', 'Условия: согласовано и сохранено', 'Noteikumi: saskaņots un saglabāts') : x('Terms, agreed and now', 'Условия: согласовано и сейчас', 'Noteikumi: saskaņots un tagad'),
    cols: [d.c.labels.agreed, stored ? t.stored : d.c.labels.now],
    same: stored ? t.sameStored : x('Agreed and now', 'Согласовано и сейчас', 'Saskaņots un tagad'),
    rows: f.terms.map(([term, a], i) => {
      const hit = shift.find(([n]) => n === i);
      return hit ? { term, a, b: hit[1], changed: true, why: hit[2] } : { term, both: a };
    }),
    sum: f.sum,
  });
  const done = axes(d, { action: d.action.committed, check: d.check.match, delivery: d.delivery.acknowledged });
  // A signal came, the stored state has not been read: no ring of a fact that holds.
  const pending = axes(d, { action: d.action.pending_verification, check: d.check.pending, delivery: d.delivery.pending });
  const back: Link[] = [{ text: x('Back to the result', 'К результату', 'Atpakaļ pie rezultāta'), href: w.state('committed'), kind: 'quiet' }];
  // The terms changed before anything was sent: the old consent is void and the decision is made again in the approval surface.
  const shifted = (title: string, lead: string, shift: Shift): AppSpec => ({
    title,
    lead: `${label}: ${lead}`,
    marks: [[d.axes.action, mark(d.action.review)]],
    frame,
    blocks: [
      cmp(shift, false),
      {
        kind: 'facts',
        rows: [
          [d.c.labels.changed, d.at.changed],
          [x('Earlier consent', 'Прежнее согласие', 'Iepriekšējā piekrišana'), { text: x('Void', 'Недействительно', 'Nav spēkā'), tone: 'over' }],
          [t.effect, f.none],
          deadline,
        ],
      },
    ],
    acts: { review: x('Review the new terms', 'Посмотреть новые условия', 'Skatīt jaunos noteikumus') },
  });
  // The first term the stored object differs in: its name, what was agreed, what is stored.
  const differs = [f.terms[f.stored[0][0]][0], f.terms[f.stored[0][0]][1], f.stored[0][1]];
  const stop = (text: string) => (text.endsWith('.') ? text : `${text}.`);
  const alt = () => shifted(f.alt!.title, f.alt!.lead, f.alt!.shift);
  // A fact confirmed by reading the stored object back. The page has no action of its own.
  const confirmed = (title: string, lead: string, blocks: Block[]): AppSpec => ({ title, lead, marks: done, frame, blocks, extra: back });

  const common: Record<string, () => AppSpec> = {
    draft: () => ({
      title: x(`Draft ${one}`, `Черновик ${gen}`, `${cap(gen)} melnraksts`),
      lead: x(`${label} is a draft made by ${host.platform} itself, through its own logic. ${f.none}`, `${label}: черновик создан собственной логикой ${host.platform}. ${f.none}`, `${label}: melnraksts izveidots ar ${host.platform} paša loģiku. ${f.none}`),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Prepared by', 'Подготовил', 'Sagatavoja'), x(`An agent with the role "${role}"`, `Агент с ролью «${role}»`, `Aģents ar lomu «${role}»`)],
            [x('Prepared', 'Подготовлено', 'Sagatavots'), d.at.offered],
            ...basis(false),
            [t.effect, t.noneYet],
          ],
        },
        { kind: 'head', text: x('Terms of the draft', 'Условия черновика', 'Melnraksta noteikumi') },
        { kind: 'facts', rows: f.terms },
      ],
      acts: { 'request-approval': x('Request approval', 'Запросить одобрение', 'Lūgt apstiprinājumu') },
    }),
    awaiting: () => ({
      title: x(`${cap(one)} waits for a decision`, `${cap(one)} ждёт решения`, `${cap(one)} gaida lēmumu`),
      lead: x(`${label} waits for the person's decision in PactLatch. This page cannot approve.`, `${label}: ждём решения человека в PactLatch. Эта страница одобрить не может.`, `${label}: gaidām cilvēka lēmumu PactLatch. Šī lapa apstiprināt nevar.`),
      marks: [[d.axes.action, mark(d.action.awaiting_approval)]],
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Asked', 'Запрошено', 'Pieprasīts'), d.at.offered],
            deadline,
            ...basis(false),
            [x('Decided in', 'Где принимают решение', 'Kur pieņem lēmumu'), x('The PactLatch approval surface', 'В окне согласования PactLatch', 'PactLatch saskaņošanas logā')],
            [t.effect, t.noneYet],
          ],
        },
        { kind: 'head', text: x('Terms asked for', 'Запрошенные условия', 'Pieprasītie noteikumi') },
        { kind: 'facts', rows: f.terms },
      ],
      acts: { open: t.approval },
    }),
    changed: () =>
      shifted(
        x(`Terms of the ${one} changed`, `Условия ${gen} изменились`, `${cap(gen)} noteikumi mainījās`),
        x(
          'the terms changed after the decision was asked for. The earlier consent is void, and a new decision is needed.',
          'условия изменились после запроса решения. Прежнее согласие недействительно, решение нужно заново.',
          'noteikumi mainījās pēc lēmuma pieprasīšanas. Iepriekšējā piekrišana nav spēkā, lēmums vajadzīgs no jauna.',
        ),
        f.changed,
      ),
    signal: () => ({
      title: x(`Signal: stored ${one} not confirmed`, `Сигнал: состояние ${gen} не подтверждено`, `Signāls: ${gen} stāvoklis nav apstiprināts`),
      lead: x(
        `${label}: ${host.platform} reported the write. That is a signal, and the stored state is not confirmed yet.`,
        `${label}: ${host.platform} сообщил о сохранении. Это сигнал, сохранённое состояние ещё не подтверждено.`,
        `${label}: ${host.platform} ziņoja par saglabāšanu. Tas ir signāls, saglabātais stāvoklis vēl nav apstiprināts.`,
      ),
      marks: pending,
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Signal', 'Сигнал', 'Signāls'), x(`Callback of ${host.platform}`, `Обратный вызов ${host.platform}`, `${host.platform} atzvans`)],
            [x('Received', 'Получен', 'Saņemts'), d.at.sent],
            [x('It says', 'Что сообщает', 'Ko ziņo'), x('The write was accepted', 'Запись принята', 'Saglabāšana pieņemta')],
            [x('Verified', 'Проверено', 'Pārbaudīts'), open(x('No', 'Нет', 'Nē'))],
            [x('Receipt', 'Квитанция', 'Kvīts'), x('Not issued: there is no result yet', 'Не выпущена: результата ещё нет', 'Nav izdota: rezultāta vēl nav')],
          ],
        },
        {
          kind: 'notice',
          title: x('A signal is not a result', 'Сигнал, а не результат', 'Signāls nav rezultāts'),
          text: x(
            `A callback can come twice, late or after a failed write. The result exists only after PactLatch itself reads the ${acc} from the storage of ${host.platform}.`,
            `Обратный вызов может прийти дважды, с опозданием или после неудачной записи. Результат появится только после того, как PactLatch сам прочитает ${acc} в хранилище ${host.platform}.`,
            `Atzvans var pienākt divreiz, novēloti vai pēc neizdevušās saglabāšanas. Rezultāts ir tikai tad, kad PactLatch pats nolasa ${acc} no ${host.platform} krātuves.`,
          ),
        },
      ],
      acts: { recheck: t.recheck },
    }),
    committed: () => ({
      title: x(`Stored ${one} confirmed`, `Состояние ${gen} подтверждено`, `${cap(gen)} stāvoklis apstiprināts`),
      lead: x(
        `${label}: the stored ${one} was read back and equals what was agreed. The receipt was delivered after the commit.`,
        `${label}: сохранённое состояние перечитано и совпадает с согласованным. Квитанция доставлена после записи.`,
        `${label}: saglabātais stāvoklis ir nolasīts un atbilst saskaņotajam. Kvīts piegādāta pēc fiksācijas.`,
      ),
      marks: done,
      frame,
      blocks: [cmp([], true), { kind: 'facts', rows: [...basis(true), [t.fields, f.read], ...where, [x('Receipt delivered', 'Квитанция доставлена', 'Kvīts piegādāta'), d.at.acked]] }],
      acts: { receipt: x('Open the receipt', 'Открыть квитанцию', 'Atvērt kvīti'), journal: x('Open the journal', 'Открыть журнал', 'Atvērt žurnālu') },
    }),
    mismatch: () => ({
      title: x(`Stored ${one} differs from agreed`, `Состояние ${gen} отличается от согласованного`, `${cap(gen)} stāvoklis atšķiras no saskaņotā`),
      lead: x(
        `${differs[0]}: agreed ${differs[1]}; stored ${stop(differs[2])} ${label} was written: a decision is needed, and nothing is run again.`,
        `${differs[0]}: согласовано ${differs[1]}; сохранено ${stop(differs[2])} ${label}: объект записан, нужно решение, повторно ничего не выполняется.`,
        `${differs[0]}: saskaņots ${differs[1]}; saglabāts ${stop(differs[2])} ${label}: objekts ir saglabāts, vajadzīgs lēmums, atkārtoti nekas netiek izpildīts.`,
      ),
      // The alert first. The object was written, so the action and the delivery stay as they are.
      marks: [
        [d.axes.check, mark(d.check.mismatch)],
        [d.axes.action, mark(d.action.committed)],
        [d.axes.delivery, mark(d.delivery.acknowledged)],
        [d.axes.group, mark(d.group.none)],
      ],
      frame,
      blocks: [
        cmp(f.stored, true),
        {
          kind: 'facts',
          rows: [
            ...where,
            [t.again, x('None: the command is not sent twice', 'Нет: команда не отправляется дважды', 'Nav: komanda netiek sūtīta divreiz')],
            [x('Needed', 'Что нужно', 'Kas vajadzīgs'), { text: x("The person's decision", 'Решение человека', 'Cilvēka lēmums'), tone: 'alert' }],
          ],
        },
      ],
      acts: { review: x('Open the decision', 'Открыть решение', 'Atvērt lēmumu') },
    }),
    recheck: () => ({
      title: x(`Re-check of the ${one}`, `Повторная проверка ${gen}`, `${cap(gen)} atkārtota pārbaude`),
      lead: x(
        `${label}: the re-check reads the stored state again. It changes nothing and sends no command.`,
        `${label}: повторная проверка заново читает сохранённое состояние. Она ничего не меняет и не отправляет команд.`,
        `${label}: atkārtotā pārbaude vēlreiz nolasa saglabāto stāvokli. Tā neko nemaina un nesūta komandas.`,
      ),
      marks: pending,
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Reads', 'Читает', 'Nolasa'), f.read],
            [t.from, t.storage],
            [x('Changes', 'Меняет', 'Maina'), t.nothing],
            [x('Sends', 'Отправляет', 'Sūta'), x('No command, no payment, no message', 'Ни команд, ни платежей, ни сообщений', 'Ne komandas, ne maksājumus, ne ziņas')],
            [x('Last signal', 'Последний сигнал', 'Pēdējais signāls'), d.at.sent],
          ],
        },
      ],
      acts: { run: x('Read the stored state', 'Перечитать состояние', 'Nolasīt stāvokli') },
    }),
    stale: () => ({
      title: x(`Stored ${one} not current yet`, `Состояние ${gen} ещё не актуально`, `${cap(gen)} stāvoklis vēl nav aktuāls`),
      lead: x(
        `${label}: the stored state was read, and it is not current yet. The outcome stays pending until a later read.`,
        `${label}: сохранённое состояние прочитано, но ещё не актуально. Исход остаётся в ожидании до следующего чтения.`,
        `${label}: saglabātais stāvoklis ir nolasīts, bet vēl nav aktuāls. Iznākums paliek gaidīšanā līdz nākamajam lasījumam.`,
      ),
      marks: axes(d, { action: d.action.pending_verification, check: d.check.unknown, delivery: d.delivery.pending }),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...where,
            [x('The read shows', 'Что показало чтение', 'Ko rāda lasījums'), x('The state before the write', 'Состояние до записи', 'Stāvokli pirms saglabāšanas')],
            [x('What this means', 'Что это значит', 'Ko tas nozīmē'), x('Not a failure and not a result', 'Это не сбой и не результат', 'Tā nav kļūme un nav rezultāts')],
            [t.again, x('None: only the read is repeated', 'Нет: повторяется только чтение', 'Nav: atkārto tikai lasījumu')],
          ],
        },
      ],
      acts: { recheck: t.recheck },
    }),
  };

  // Drupal and Joomla: the revision, the publication status and the recipient, each read from the stored object.
  const content: Record<string, () => AppSpec> = {
    revision: () =>
      confirmed(
        x(`Revision of the ${one} confirmed`, `Редакция ${gen} подтверждена`, `${cap(gen)} redakcija apstiprināta`),
        x(
          `${label}: the revision and the publication status were read from the stored ${one}. The published revision is the agreed one.`,
          `${label}: редакция и статус публикации прочитаны из хранилища. Опубликована именно согласованная редакция.`,
          `${label}: redakcija un publicēšanas statuss nolasīti no krātuves. Publicēta ir tieši saskaņotā redakcija.`,
        ),
        [
          {
            kind: 'facts',
            rows: [
              [x('Agreed revision', 'Согласованная редакция', 'Saskaņotā redakcija'), f.terms[1][1]],
              [t.storedRevision, held(f.terms[1][1])],
              [f.terms[2][0], held(f.terms[2][1])],
              ...where,
            ],
          },
        ],
      ),
    recipient: () =>
      confirmed(
        x(`Recipient of the ${one} checked`, `Получатель ${gen} проверен`, `${cap(gen)} saņēmējs pārbaudīts`),
        x(
          `${label}: the stored ${one} belongs to the site that was agreed. A signal that names another recipient is refused.`,
          `${label}: сохранённый объект принадлежит согласованному сайту. Сигнал с другим получателем отклоняется.`,
          `${label}: saglabātais objekts pieder saskaņotajai vietnei. Signāls ar citu saņēmēju tiek noraidīts.`,
        ),
        [
          {
            kind: 'compare',
            caption: x('Recipient, agreed and stored', 'Получатель: согласовано и сохранено', 'Saņēmējs: saskaņots un saglabāts'),
            cols: [d.c.labels.agreed, t.stored],
            same: t.sameStored,
            rows: [
              { term: d.c.labels.recipient, both: host.site },
              { term: x('Domain', 'Домен', 'Domēns'), both: { text: host.domain, code: true } },
            ],
          },
          { kind: 'facts', rows: where },
        ],
      ),
  };
  // Magento and PrestaShop: a changed shipping method or discount, and the stored rows with their totals.
  const shop: Record<string, () => AppSpec> = {
    'shipping-changed': alt,
    totals: () =>
      confirmed(
        x('Stored rows and totals confirmed', 'Сохранённые строки и итоги подтверждены', 'Saglabātās rindas un kopsummas apstiprinātas'),
        x(
          `${label}: every stored row and the total were read from ${host.platform}. Each equals what was agreed.`,
          `${label}: каждая сохранённая строка и итог прочитаны из ${host.platform}. Все совпадают с согласованным.`,
          `${label}: katra saglabātā rinda un kopsumma nolasīta no ${host.platform}. Visas atbilst saskaņotajam.`,
        ),
        [
          {
            kind: 'table',
            caption: x('Stored rows of the order', 'Сохранённые строки заказа', 'Saglabātās pasūtījuma rindas'),
            head: [x('Stored row', 'Сохранённая строка', 'Saglabātā rinda'), x('Amount', 'Сумма', 'Summa'), d.axes.check],
            num: [1],
            rows: f.rows!.map(([name, sum]) => ({ cells: [name, sum, mark(d.check.match)] })),
          },
          { kind: 'facts', rows: where },
        ],
      ),
  };
  const extra: Partial<Record<HostId, Record<string, () => AppSpec>>> = {
    WP: {
      'publish-confirmed': () =>
        confirmed(
          x('Publication of the post confirmed', 'Публикация записи подтверждена', 'Ieraksta publicēšana apstiprināta'),
          x(
            `${label}: the stored revision and status were read back. The callback and the agent's message were not used as proof.`,
            `${label}: сохранённые редакция и статус перечитаны. Обратный вызов и сообщение агента доказательством не считались.`,
            `${label}: saglabātā redakcija un statuss ir nolasīti. Atzvans un aģenta ziņa par pierādījumu netika ņemti.`,
          ),
          [
            {
              kind: 'facts',
              rows: [
                [t.storedRevision, held(f.terms[2][1])],
                [t.storedStatus, held(x('Published', 'Опубликовано', 'Publicēts'))],
                [f.terms[1][0], f.terms[1][1]],
                ...basis(true),
                ...where,
              ],
            },
          ],
        ),
      'audience-changed': alt,
    },
    WOO: {
      'fee-changed': alt,
      'stock-once': () =>
        confirmed(
          x('Stock reduced exactly once', 'Остаток уменьшен ровно один раз', 'Krājums samazināts tieši vienreiz'),
          x(
            `${label}: the stock of the book went from 12 to 11. The standard handler of ${host.platform} did not reduce it again.`,
            `${label}: остаток книги изменился с 12 до 11. Стандартный обработчик ${host.platform} не уменьшил его второй раз.`,
            `${label}: grāmatas krājums mainījās no 12 uz 11. ${host.platform} standarta apstrādātājs to otrreiz nesamazināja.`,
          ),
          [
            {
              kind: 'facts',
              rows: [
                [f.terms[0][0], f.terms[0][1]],
                [x('Stock before', 'Остаток до', 'Krājums pirms'), '12'],
                [x('Stock stored now', 'Остаток сейчас', 'Krājums tagad'), held('11')],
                [x('Reductions for this order', 'Уменьшений по этому заказу', 'Samazinājumi šim pasūtījumam'), '1'],
                [x('Standard handler', 'Стандартный обработчик', 'Standarta apstrādātājs'), x('Skipped: the order is marked as already reduced', 'Пропущен: заказ отмечен как уже учтённый', 'Izlaists: pasūtījums atzīmēts kā jau samazināts')],
                [t.readAt, d.at.observed],
              ],
            },
          ],
        ),
      refund: () =>
        confirmed(
          x('Refund is a separate operation', 'Возврат — отдельная операция', 'Atmaksa ir atsevišķa darbība'),
          x(
            `${label}: a refund is its own operation, linked to the order. It has its own decision, its own check and its own receipt.`,
            `${label}: возврат — это своя операция, связанная с заказом. У неё своё решение, своя проверка и своя квитанция.`,
            `${label}: atmaksa ir atsevišķa darbība, kas saistīta ar pasūtījumu. Tai ir savs lēmums, sava pārbaude un sava kvīts.`,
          ),
          [
            {
              kind: 'parts',
              ordered: true,
              items: [
                {
                  title: p(host.operation),
                  status: mark(d.action.committed),
                  by: x('Confirmed from the stored order', 'Подтверждено по сохранённому заказу', 'Apstiprināts pēc saglabātā pasūtījuma'),
                  rows: [
                    [d.c.terms.total, m(2250)],
                    [t.readAt, d.at.observed],
                  ],
                },
                {
                  title: d.stages.refund,
                  status: mark(d.stages.not_started),
                  by: x('A new operation with a link to the order', 'Новая операция со ссылкой на заказ', 'Jauna darbība ar saiti uz pasūtījumu'),
                  rows: [
                    [x('Largest amount', 'Наибольшая сумма', 'Lielākā summa'), m(2250)],
                    [x('Needs', 'Требует', 'Vajag'), x('A separate decision of the person', 'Отдельного решения человека', 'Atsevišķu cilvēka lēmumu')],
                    [x('Stock', 'Остаток', 'Krājums'), x('Returned only by the refund, once', 'Возвращается только возвратом, один раз', 'Atgriež tikai atmaksa, vienreiz')],
                  ],
                  note: x('A refund never repeats or cancels the order by itself.', 'Возврат сам не повторяет и не отменяет заказ.', 'Atmaksa pati neatkārto un neatceļ pasūtījumu.'),
                },
              ],
            },
          ],
        ),
    },
    DRUPAL: content,
    JOOMLA: content,
    WHMCS: {
      service: () =>
        confirmed(
          x('Service ownership checked', 'Принадлежность услуги проверена', 'Pakalpojuma piederība pārbaudīta'),
          x(
            `${label}: the service VPS-2 belongs to the client account this agent acts for. The owner was read from the stored service, not from the event.`,
            `${label}: услуга VPS-2 принадлежит аккаунту клиента, от имени которого действует агент. Владелец прочитан из сохранённой услуги, а не из события.`,
            `${label}: pakalpojums VPS-2 pieder klienta kontam, kura vārdā darbojas aģents. Īpašnieks nolasīts no saglabātā pakalpojuma, nevis no notikuma.`,
          ),
          [
            {
              kind: 'facts',
              rows: [
                [f.terms[0][0], 'VPS-2'],
                [x('Stored owner', 'Сохранённый владелец', 'Saglabātais īpašnieks'), t.account],
                [x('Account the agent acts for', 'Аккаунт, за который действует агент', 'Aģenta pārstāvētais konts'), t.account],
                [t.result, held(x('The owner is the same', 'Владелец тот же', 'Īpašnieks ir tas pats'))],
                ...where,
              ],
            },
          ],
        ),
      invoice: () =>
        confirmed(
          x('Invoice amount and currency checked', 'Сумма и валюта счёта проверены', 'Rēķina summa un valūta pārbaudīta'),
          x(
            `${label}: the amount and the currency were read from the stored invoice, each on its own. Both equal what was agreed.`,
            `${label}: сумма и валюта прочитаны из сохранённого счёта по отдельности. Обе совпадают с согласованным.`,
            `${label}: summa un valūta nolasītas no saglabātā rēķina katra atsevišķi. Abas atbilst saskaņotajam.`,
          ),
          [
            {
              kind: 'compare',
              caption: x('Invoice, agreed and stored', 'Счёт: согласовано и сохранено', 'Rēķins: saskaņots un saglabāts'),
              cols: [d.c.labels.agreed, t.stored],
              same: t.sameStored,
              rows: [
                { term: f.terms[3][0], both: amount(1200, locale) },
                { term: x('Currency', 'Валюта', 'Valūta'), both: 'EUR' },
                { term: f.terms[1][0], both: f.terms[1][1] },
              ],
            },
            { kind: 'facts', rows: where },
          ],
        ),
      renewal: () => ({
        title: x('Renewal needs its own confirmation', 'Продлению нужно своё подтверждение', 'Pagarināšanai vajag savu apstiprinājumu'),
        lead: x(
          `${label}: paying the invoice does not renew VPS-2 by itself. The renewal for one month is asked for separately, and this page cannot approve it.`,
          `${label}: оплата счёта сама не продлевает VPS-2. Продление на один месяц запрашивается отдельно, и эта страница одобрить его не может.`,
          `${label}: rēķina apmaksa pati nepagarina VPS-2. Pagarinājumu uz vienu mēnesi lūdz atsevišķi, un šī lapa to apstiprināt nevar.`,
        ),
        marks: [[d.axes.action, mark(d.action.awaiting_approval)]],
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [f.terms[0][0], f.terms[0][1]],
              [f.terms[3][0], f.terms[3][1]],
              [x('Paying the invoice', 'Оплата счёта', 'Rēķina apmaksa'), x('A separate fact with its own check', 'Отдельный факт со своей проверкой', 'Atsevišķs fakts ar savu pārbaudi')],
              deadline,
              [t.effect, t.noneYet],
            ],
          },
        ],
        acts: { review: t.approval },
      }),
      'payment-confirmed': () =>
        confirmed(
          x('Payment confirmed from stored status', 'Оплата подтверждена по сохранённому статусу', 'Maksājums apstiprināts pēc saglabātā statusa'),
          x(
            `${label}: the paid status was read from the stored invoice. A message of an agent that says "paid" is a signal and proves nothing.`,
            `${label}: статус оплаты прочитан из сохранённого счёта. Сообщение агента «оплачено» остаётся сигналом и ничего не доказывает.`,
            `${label}: apmaksas statuss nolasīts no saglabātā rēķina. Aģenta ziņa «apmaksāts» ir signāls un neko nepierāda.`,
          ),
          [
            {
              kind: 'facts',
              rows: [
                [t.storedStatus, held(x('Paid', 'Оплачен', 'Apmaksāts'))],
                [f.terms[3][0], f.terms[3][1]],
                [x("The agent's message", 'Сообщение агента', 'Aģenta ziņa'), open(x('A signal, not used as proof', 'Сигнал, доказательством не считается', 'Signāls, par pierādījumu netiek ņemts'))],
                ...where,
              ],
            },
          ],
        ),
      'duplicate-event': () =>
        confirmed(
          x('Duplicate event ignored', 'Повторное событие проигнорировано', 'Atkārtots notikums ignorēts'),
          x(
            `${label}: ${host.platform} sent the payment event twice. The second one changed nothing: there is one payment and one receipt.`,
            `${label}: ${host.platform} прислал событие об оплате дважды. Второе ничего не изменило: платёж один и квитанция одна.`,
            `${label}: ${host.platform} atsūtīja apmaksas notikumu divreiz. Otrais neko nemainīja: ir viens maksājums un viena kvīts.`,
          ),
          [
            {
              kind: 'history',
              items: [
                { time: d.at.observed, who: host.platform, what: x('Payment event received. The stored invoice was read back.', 'Получено событие об оплате. Сохранённый счёт перечитан.', 'Saņemts apmaksas notikums. Saglabātais rēķins nolasīts.') },
                { time: d.at.issued, who: host.platform, what: x('The same event again. Ignored: the same invoice and the same event key.', 'То же событие ещё раз. Проигнорировано: тот же счёт и тот же ключ события.', 'Tas pats notikums vēlreiz. Ignorēts: tas pats rēķins un tā pati notikuma atslēga.') },
              ],
            },
            {
              kind: 'facts',
              rows: [
                [x('Payments stored', 'Сохранено платежей', 'Saglabāti maksājumi'), '1'],
                [x('Receipts issued', 'Выпущено квитанций', 'Izdotas kvītis'), '1'],
              ],
            },
          ],
        ),
      // Nothing about the other account is shown: not its name, not its service, not the amount.
      'foreign-account': () => ({
        title: x('Event for another account refused', 'Событие чужого аккаунта отклонено', 'Cita konta notikums noraidīts'),
        lead: x(
          'An event named a service that does not belong to the client account this agent acts for. It was refused, and nothing changed.',
          'Событие назвало услугу, которая не принадлежит аккаунту клиента, от имени которого действует агент. Оно отклонено, ничего не изменилось.',
          'Notikums nosauca pakalpojumu, kas nepieder klienta kontam, kura vārdā darbojas aģents. Tas ir noraidīts, un nekas nemainījās.',
        ),
        marks: [[d.axes.action, mark(d.action.denied)]],
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [d.c.labels.changed, t.nothing],
              [x('The other account', 'Другой аккаунт', 'Otrs konts'), { text: x('Not shown', 'Не показан', 'Netiek rādīts'), withheld: true }],
              [x('Recorded', 'Записано', 'Ierakstīts'), x("A refusal in the journal, without the other account's data", 'Отказ в журнале, без данных другого аккаунта', 'Atteikums žurnālā, bez otra konta datiem')],
              [x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'), { text: TRACE, code: true }],
            ],
          },
        ],
        extra: [{ text: x('Open the journal', 'Открыть журнал', 'Atvērt žurnālu'), href: at(locale, `D07-${host.id}-LOG/entries`), kind: 'quiet' }],
      }),
    },
    MAGENTO: shop,
    PRESTA: shop,
    PRIVATE: {
      'last-unit': () =>
        confirmed(
          x('Last unit issued once', 'Последняя единица выдана один раз', 'Pēdējā vienība izsniegta vienreiz'),
          x(
            `${label}: two requests asked for the last unit at the same moment. One issue was stored, and the other request got sold_out.`,
            `${label}: два запроса пришли за последней единицей одновременно. Сохранена одна выдача, второй запрос получил sold_out.`,
            `${label}: divi pieprasījumi vienlaikus prasīja pēdējo vienību. Saglabāts viens izsniegums, otrs pieprasījums saņēma sold_out.`,
          ),
          [
            {
              kind: 'table',
              caption: x('Two requests for one unit', 'Два запроса на одну единицу', 'Divi pieprasījumi vienai vienībai'),
              head: [x('Request', 'Запрос', 'Pieprasījums'), x('Sent', 'Отправлен', 'Nosūtīts'), d.axes.action],
              rows: [
                { cells: [x('Request 1', 'Запрос 1', '1. pieprasījums'), d.at.sent, mark(d.action.committed)] },
                // One unit of equipment is out of stock, not sold: the Russian word of the shared state is replaced here.
                { cells: [x('Request 2', 'Запрос 2', '2. pieprasījums'), d.at.sent, { text: x(d.action.sold_out.text, 'Нет в наличии, ничего не сделано', d.action.sold_out.text), tone: d.action.sold_out.tone, note: d.action.sold_out.code }] },
              ],
            },
            {
              kind: 'facts',
              rows: [
                [x('Units before', 'Единиц до', 'Vienības pirms'), '1'],
                [x('Units stored now', 'Единиц сейчас', 'Vienības tagad'), held('0')],
                [x('Issues stored', 'Сохранено выдач', 'Saglabāti izsniegumi'), '1'],
                [t.readAt, d.at.observed],
              ],
            },
          ],
        ),
      'issue-revoked': () => ({
        title: x('Issue revoked, audit entry kept', 'Выдача отозвана, запись аудита сохранена', 'Izsniegums atsaukts, audita ieraksts saglabāts'),
        lead: x(
          `${label} was revoked through the same contract that issued it. The unit is back in stock, and the audit entry stays.`,
          `${label}: отозвано через тот же контракт, которым оформлялась выдача. Единица вернулась на склад, запись аудита остаётся.`,
          `${label}: atsaukts ar to pašu līgumu, ar kuru notika izsniegšana. Vienība ir atpakaļ noliktavā, audita ieraksts paliek.`,
        ),
        marks: [[d.axes.action, mark(d.action.revoked)]],
        frame,
        blocks: [
          {
            kind: 'history',
            items: [
              { time: d.at.observed, who: 'PactLatch', what: x('Issue confirmed by reading the stored record.', 'Выдача подтверждена чтением сохранённой записи.', 'Izsniegums apstiprināts, nolasot saglabāto ierakstu.') },
              { time: days.until, who: p(host.adminRole), what: x('Revocation asked for through the same contract.', 'Отзыв запрошен через тот же контракт.', 'Atsaukšana pieprasīta ar to pašu līgumu.') },
              { time: days.until, who: host.platform, what: x('Stored record read back: revoked. Units in stock: 1.', 'Сохранённая запись перечитана: отозвано. Единиц на складе: 1.', 'Saglabātais ieraksts nolasīts: atsaukts. Vienības noliktavā: 1.') },
              { time: days.until, who: 'PactLatch', what: x('Audit entry written. Receipt of the revocation delivered.', 'Запись аудита сделана. Квитанция об отзыве доставлена.', 'Audita ieraksts izveidots. Atsaukšanas kvīts piegādāta.') },
            ],
          },
          { kind: 'facts', rows: [[x('Earlier receipt', 'Прежняя квитанция', 'Iepriekšējā kvīts'), x('Stays valid as a record of the issue', 'Остаётся действительной как запись о выдаче', 'Paliek derīga kā izsnieguma ieraksts')]] },
        ],
        extra: back,
      }),
    },
  };
  return (extra[host.id]?.[state] ?? common[state])?.();
};

const buildLog = (host: Host): AppBuild => (state, locale, w) => {
  const x = say3(locale);
  const d = deal(locale);
  const days = when(locale);
  const p = (three: Three) => pick3(locale, three);
  const one = p(host.object.one);
  const gen = p(host.object.gen);
  const label = p(host.object.label);
  const frame = hostFrame(locale, host.id, 'LOG');
  const title = x(`Journal of ${host.site}`, `Журнал: ${host.site}`, `Žurnāls: ${host.site}`);
  const head = [x('Time', 'Время', 'Laiks'), x('What', 'Что', 'Kas'), x('Object', 'Объект', 'Objekts'), x('Outcome', 'Исход', 'Iznākums')];
  // A signal has its own word and never the ring of a fact that holds.
  const signal: Cell = { text: x('Signal, not a result', 'Сигнал, а не результат', 'Signāls, nevis rezultāts'), tone: 'open' };
  const what = {
    delivery: x('Delivery: receipt', 'Доставка: квитанция', 'Piegāde: kvīts'),
    result: x('Operation: result', 'Операция: результат', 'Darbība: rezultāts'),
    check: x(`Check: stored ${one} read back`, `Проверка: чтение ${gen}`, `Pārbaude: ${gen} nolasīšana`),
    callback: x(`Signal: callback of ${host.platform}`, `Сигнал: обратный вызов ${host.platform}`, `Signāls: ${host.platform} atzvans`),
    message: x("Signal: the agent's message", 'Сигнал: сообщение агента', 'Signāls: aģenta ziņa'),
    draft: x('Operation: draft prepared', 'Операция: черновик подготовлен', 'Darbība: melnraksts sagatavots'),
    connection: x('Check: connection', 'Проверка: подключение', 'Pārbaude: savienojums'),
  };
  // A moment of today as the time alone, and the day itself, said once in a caption.
  const hm = (full: string) => full.slice(full.lastIndexOf(',') + 1).trim();
  const day = d.at.observed.slice(0, d.at.observed.lastIndexOf(','));
  // Newest first. A signal and the result it announces are separate rows.
  const rows = (href?: string): Row[] => {
    // A link in a row of the journal stays on one line on a phone: the number of the object, or its kind when it has a title and no number.
    const short = label.match(/[#№]?\s?[\w-]*\d[\w-]*/)?.[0].trim() ?? cap(p(host.object.one));
    const object: Cell = href ? { text: short, href } : short;
    const today = (outcome: string) => ({ outcome, day: 'today' });
    return [
      { cells: [hm(d.at.acked), what.delivery, object, mark(d.delivery.acknowledged)], keys: today('result') },
      { cells: [hm(d.at.observed), what.result, object, mark(d.action.committed)], keys: today('result') },
      { cells: [hm(d.at.observed), what.check, object, mark(d.check.match)], keys: today('result') },
      { cells: [hm(d.at.sent), what.callback, object, signal], keys: today('signal') },
      { cells: [hm(d.at.sent), what.message, object, signal], keys: today('signal') },
      { cells: [hm(d.at.offered), what.draft, object, { text: x('Draft, no effect', 'Черновик, эффекта нет', 'Melnraksts, ietekmes nav'), tone: 'open' }], keys: today('open') },
      { cells: [days.yesterday, what.connection, host.site, { text: x('PactLatch answered', 'PactLatch ответил', 'PactLatch atbildēja'), tone: 'held' }], keys: { outcome: 'result', day: 'earlier' } },
    ];
  };
  const table = (href?: string): Block => ({ kind: 'table', caption: x(`Journal entries. Object: ${label}. Times without a date: ${day}`, `Записи журнала. Объект: ${label}. Время без даты: ${day}`, `Žurnāla ieraksti. Objekts: ${label}. Laiks bez datuma: ${day}`), head, rows: rows(href) });
  const states: Record<string, () => AppSpec> = {
    entries: () => ({
      title,
      lead: x(
        'What PactLatch did on this site, newest first. A signal and a result are separate entries.',
        'Что PactLatch делал на этом сайте, сначала новое. Сигнал и результат записаны отдельными строками.',
        'Ko PactLatch darīja šajā vietnē, jaunākais vispirms. Signāls un rezultāts ir atsevišķi ieraksti.',
      ),
      frame,
      actsAt: 'head',
      blocks: [table(w.to('open'))],
      acts: { filter: { text: x('Filter the journal', 'Фильтровать журнал', 'Filtrēt žurnālu'), kind: 'quiet' } },
    }),
    filtered: () => {
      const clear = w.link('clear', x('Clear the filter', 'Сбросить фильтр', 'Notīrīt filtru'));
      return {
        title,
        lead: x('Only signals are shown. A signal is never counted as a result.', 'Показаны только сигналы. Сигнал никогда не считается результатом.', 'Rādīti tikai signāli. Signāls nekad netiek skaitīts par rezultātu.'),
        frame,
        blocks: [
          {
            kind: 'filter',
            label: x('Filter of the journal', 'Фильтр журнала', 'Žurnāla filtrs'),
            fields: [
              {
                name: 'outcome',
                label: x('Outcome', 'Исход', 'Iznākums'),
                options: [
                  ['', x('All outcomes', 'Все исходы', 'Visi iznākumi')],
                  ['result', x('Confirmed', 'Подтверждено', 'Apstiprināts')],
                  ['signal', x('Signals', 'Сигналы', 'Signāli')],
                  ['open', x('No effect yet', 'Эффекта пока нет', 'Ietekmes vēl nav')],
                ],
                value: 'signal',
              },
              {
                name: 'day',
                label: x('Date', 'Дата', 'Datums'),
                options: [
                  ['', x('All dates', 'Все даты', 'Visi datumi')],
                  ['today', x('29 Dec 2026', '29 декабря 2026', '2026. gada 29. decembris')],
                  ['earlier', x('Earlier', 'Раньше', 'Agrāk')],
                ],
              },
            ],
            said: x('Showing {n} of {all}', 'Показано {n} из {all}', 'Parādīti {n} no {all}'),
            clear,
            none: { title: x('No entries match', 'Нет подходящих записей', 'Neviens ieraksts neatbilst'), text: x('Clear the filter to see every entry.', 'Сбросьте фильтр, чтобы увидеть все записи.', 'Notīriet filtru, lai redzētu visus ierakstus.'), action: clear },
          },
          table(),
        ],
      };
    },
    'error-entry': () => ({
      title: x(`Check of the ${one} failed`, `Проверка ${gen} не выполнена`, `${cap(gen)} pārbaude neizdevās`),
      lead: x(
        `${label}: the read of the stored state failed, so the outcome is not known. Nothing was changed, and nothing is sent again.`,
        `${label}: чтение сохранённого состояния не удалось, поэтому исход неизвестен. Ничего не изменено, и ничего не отправляется повторно.`,
        `${label}: saglabātā stāvokļa nolasīšana neizdevās, tāpēc iznākums nav zināms. Nekas nav mainīts, un nekas netiek sūtīts atkārtoti.`,
      ),
      frame,
      blocks: [
        {
          kind: 'table',
          caption: x(`The failed entry and the signal before it, ${day}`, `Неудачная запись и сигнал перед ней, ${day}`, `Neizdevies ieraksts un signāls pirms tā, ${day}`),
          head,
          rows: [{ cells: [hm(d.at.observed), what.check, label, { text: x('Read failed', 'Чтение не удалось', 'Nolasīšana neizdevās'), tone: 'alert' }] }, { cells: [hm(d.at.sent), what.callback, label, signal] }],
        },
        {
          kind: 'facts',
          rows: [
            [x('Reason', 'Причина', 'Iemesls'), x(`${host.domain} did not answer the read in 10 seconds`, `${host.domain} не ответил на чтение за 10 секунд`, `${host.domain} neatbildēja uz lasījumu 10 sekunžu laikā`)],
            [x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'), { text: TRACE, code: true }],
            [d.c.labels.changed, x('Nothing', 'Ничего', 'Nekas')],
            [d.axes.delivery, mark(d.delivery.pending)],
            [x('Safe next step', 'Безопасный следующий шаг', 'Drošs nākamais solis'), x('Run the re-check: it only reads', 'Запустить повторную проверку: она только читает', 'Palaist atkārtotu pārbaudi: tā tikai lasa')],
          ],
        },
      ],
      acts: { open: x('Open the re-check', 'Открыть проверку', 'Atvērt pārbaudi') },
    }),
    empty: () => ({
      title,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('No entries yet', 'Записей пока нет', 'Ierakstu vēl nav'),
          text: x(
            `The journal fills with the first test operation on ${host.site}. Nothing has been sent from this site.`,
            `Журнал начнёт заполняться с первой тестовой операции на сайте ${host.site}. С этого сайта ничего не отправлялось.`,
            `Žurnāls sāks pildīties ar pirmo testa darbību vietnē ${host.site}. No šīs vietnes nekas nav sūtīts.`,
          ),
        },
      ],
      extra: [{ text: x('Open operations', 'Открыть операции', 'Atvērt darbības'), href: at(locale, `D07-${host.id}-OP/draft`), kind: 'quiet' }],
    }),
  };
  return states[state]?.();
};

const nounOp = (host: Host): Three => [`the operation panel of the ${host.object.one[0]} at ${host.site}`, `панель операций (${host.object.one[1]}) на сайте ${host.site}`, `darbību panelis (${host.object.one[2]}) vietnē ${host.site}`];
const nounLog = (host: Host): Three => [`the PactLatch journal of ${host.site}`, `журнал PactLatch на сайте ${host.site}`, `PactLatch žurnāls vietnē ${host.site}`];
const missingOp: Three = ['The stored state', 'сохранённое состояние', 'saglabātais stāvoklis'];
const missingLog: Three = ['The journal entries', 'записи журнала', 'žurnāla ieraksti'];

export const d07op: Record<string, Entry> = hostEntries('OP', buildOp, nounOp, missingOp);
export const d07log: Record<string, Entry> = hostEntries('LOG', buildLog, nounLog, missingLog);
