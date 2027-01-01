// D07: the operation panel and the journal of the package inside each of the ten hosts. One builder per part, drawn from the host's descriptor.
// Every order, post, invoice, amount and moment is fictional.
import { amount, money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Row } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Three } from '../spec';
import { ORG, PEOPLE, trace, when } from './common';
import { SHOP_ORDER, axes, deal, mark, type State } from './deal';
import { at } from '../wire';
import { DRAFTED, HOSTS, HOST_MEMBER, HOST_UI, ROLE_CHANGED, askedObject, hostEntries, hostFrame, other, ownWords, pick3, testObject, testSum, type Host, type HostId } from './hosts';

// Terms that are no longer what was agreed: the row of the term, its value now, and the reason in words.
type Shift = [at: number, now: string, why?: string][];
// One operation at each site has one identifier in PactLatch, one receipt and, where it is disputed, one reference: staff match a stored object with a journal row by them.
export const RECORD: Record<HostId, { operation: string; receipt: string; dispute: string }> = {
  WP: { operation: 'op_3d8a5c1f', receipt: 'rcp_2h6m4w8k', dispute: 'dsp_6b1r4k' },
  WOO: { operation: SHOP_ORDER.operation, receipt: SHOP_ORDER.receipt, dispute: 'dsp_4h7k2m' },
  DRUPAL: { operation: 'op_4b6e9f2c', receipt: 'rcp_3n9p5t1v', dispute: 'dsp_1t5w8d' },
  JOOMLA: { operation: 'op_5c1d7e8a', receipt: 'rcp_4q7r6x2c', dispute: 'dsp_9f2j6n' },
  WHMCS: { operation: 'op_6e3b2a9d', receipt: 'rcp_5s1z8b3d', dispute: 'dsp_3m7q1v' },
  MAGENTO: { operation: 'op_7a9f4c6b', receipt: 'rcp_6v4f9g5h', dispute: 'dsp_8c4x2h' },
  PRESTA: { operation: 'op_8d2c5b3e', receipt: 'rcp_7j2k1m7n', dispute: 'dsp_5g9z3s' },
  SHOPIFY: { operation: 'op_9b4a7e1c', receipt: 'rcp_8t5w3y9p', dispute: 'dsp_2p6r7t' },
  CMS: { operation: 'op_1f5c8d3a', receipt: 'rcp_9c6d2q4r', dispute: 'dsp_7d3k5w' },
  PRIVATE: { operation: 'op_2e9a6b7d', receipt: 'rcp_1g8h7s3t', dispute: 'dsp_4v8n1c' },
};
// A refund and the renewal of a service are operations of their own, each with its own receipt. by: the local name of the person who approved the refund, never the one who asked.
const REFUND: Partial<Record<HostId, { operation: string; receipt: string; by: string }>> = {
  WOO: { operation: 'op_4d8e2a7c', receipt: 'rcp_2n7k5w9r', by: 'shop-manager-1' },
  MAGENTO: { operation: 'op_5f1b9c6e', receipt: 'rcp_8c3t6m1v', by: 'store-accounts' },
  PRESTA: { operation: 'op_6a7d3e2b', receipt: 'rcp_4y9h2p6s', by: 'atelier-accounts' },
  SHOPIFY: { operation: 'op_1c9f5b8d', receipt: 'rcp_7g5r1x4k', by: 'accounts@ternandtide.example' },
};
const RENEWAL = { operation: 'op_3a6f8d2e', receipt: 'rcp_9v2k7b4m' };
interface Fx {
  // The agreed terms of the test operation; with sum the last row is the total.
  terms: [string, string][];
  sum?: boolean;
  // What has not happened while nothing was sent.
  none: string;
  // What took effect at the host when the stored object differs from what was agreed.
  took: string;
  // What changed before sending, and what the stored object shows when it differs after the commit.
  changed: Shift;
  stored: Shift;
  // The stored fields the check reads back.
  read: string;
  // The host's own page about the same change while the object is still a draft (audience, fee, shipping, discount). The lead continues after the object's label and a colon.
  alt?: { title: string; lead: string };
  // A shop only: the test payment as agreed, and as it was taken when the stored order differs.
  agreed?: string;
  paid?: string;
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
  const placed = (sum: string) => x(`The test order was placed, and ${sum} was charged as a test payment`, `Тестовый заказ был оформлен, списано ${sum} тестовым платежом`, `Testa pasūtījums tika noformēts, ar testa maksājumu iekasēts ${sum}`);
  const n = {
    audience: x('Audience', 'Аудитория', 'Auditorija'),
    revision: x('Revision', 'Редакция', 'Redakcija'),
    version: x('Version', 'Версия', 'Versija'),
    status: x('Publication status', 'Статус публикации', 'Publicēšanas statuss'),
    published: x('Published', 'Опубликовано', 'Publicēts'),
    item: x('Item', 'Товар', 'Prece'),
    price: x('Price', 'Цена', 'Cena'),
    shipping: x('Shipping', 'Доставка товара', 'Preces piegāde'),
    amount: x('Amount', 'Сумма', 'Summa'),
    notPublished: x('Nothing is published.', 'Ничего не опубликовано.', 'Nekas nav publicēts.'),
    notCharged: x('Nothing is ordered or charged.', 'Ничего не заказано и не списано.', 'Nekas nav pasūtīts un nekas nav iekasēts.'),
    again: x('Nothing was charged. The new terms need their own decision.', 'Ничего не списано. По новым условиям нужно отдельное решение.', 'Nekas nav iekasēts. Par jaunajiem noteikumiem vajag atsevišķu lēmumu.'),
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
      took: x('The test post was published, with comments open', 'Тестовая запись была опубликована с открытыми комментариями', 'Testa ieraksts tika publicēts ar atvērtiem komentāriem'),
      changed: [[1, x('Public', 'Все посетители', 'Visi apmeklētāji'), x(`Set by ${HOST_UI.WP.staff} at 14:06 EET`, `Задано: ${HOST_UI.WP.staff}, 14:06 EET`, `Iestatīja ${HOST_UI.WP.staff}, 14:06 EET`)]],
      stored: [[3, x('Open', 'Открыты', 'Atvērti'), x('The stored post accepts comments', 'Сохранённая запись принимает комментарии', 'Saglabātais ieraksts pieņem komentārus')]],
      read: x('Revision, status, audience, comments', 'Редакция, статус, аудитория, комментарии', 'Redakcija, statuss, auditorija, komentāri'),
      alt: {
        title: x('Audience of the post changed', 'Аудитория записи изменилась', 'Ieraksta auditorija mainījās'),
        lead: x(
          'the audience went from Members to Public before publishing. Nothing was published. The new terms need their own decision.',
          'аудитория сменилась с «Участники» на «Все посетители» до публикации. Ничего не опубликовано. По новым условиям нужно отдельное решение.',
          'auditorija pirms publicēšanas mainījās no «Biedri» uz «Visi apmeklētāji». Nekas nav publicēts. Par jaunajiem noteikumiem vajag atsevišķu lēmumu.',
        ),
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
      agreed: m(2250),
      paid: m(2400),
      took: placed(m(2400)),
      changed: [
        [3, m(600), n.raised],
        [4, m(2400)],
      ],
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
      took: x('Revision 13 of the test item was published', 'Была опубликована редакция 13 тестового материала', 'Tika publicēta testa satura 13. redakcija'),
      changed: [[3, x('2 Jan 2027', '2 января 2027', '2027. gada 2. janvāra'), x('Changed on the site at 14:06 EET', 'Изменено на сайте в 14:06 EET', 'Mainīts vietnē 14:06 EET')]],
      stored: [[1, '13', x('A later revision is the published one', 'Опубликована более поздняя редакция', 'Publicēta ir vēlāka redakcija')]],
      read: x('Revision, publication status, site', 'Редакция, статус публикации, сайт', 'Redakcija, publicēšanas statuss, vietne'),
    },
    JOOMLA: {
      terms: [
        [d.axes.action, x('Publish the article', 'Опубликовать статью', 'Publicēt rakstu')],
        [n.version, '4'],
        [n.status, n.published],
        [x('Access', 'Доступ', 'Piekļuve'), x('Special', 'Особый', 'Īpašā')],
      ],
      none: n.notPublished,
      took: x('The test article was published and open to everyone', 'Тестовая статья была опубликована и открыта всем', 'Testa raksts tika publicēts un bija atvērts visiem'),
      changed: [[1, '5', n.edited]],
      stored: [[3, x('Public', 'Публичный', 'Publiskā'), x('The stored article is open to everyone', 'Сохранённая статья открыта всем', 'Saglabātais raksts ir atvērts visiem')]],
      read: x('Version, publication status, access, site', 'Версия, статус публикации, доступ, сайт', 'Versija, publicēšanas statuss, piekļuve, vietne'),
    },
    WHMCS: {
      terms: [
        [x('Service', 'Услуга', 'Hostinga pakalpojums'), x('VPS-2, renewal for one month', 'VPS-2, продление на один месяц', 'VPS-2, pagarinājums uz vienu mēnesi')],
        [x('Client account', 'Аккаунт клиента', 'Klienta konts'), x('Client 2217', 'Клиент 2217', 'Klients 2217')],
        [x('Due', 'Срок оплаты', 'Apmaksas termiņš'), x('5 Jan 2027', '5 января 2027', '2027. gada 5. janvāris')],
        [n.amount, m(1200)],
      ],
      none: x('Nothing is paid or renewed.', 'Ничего не оплачено и не продлено.', 'Nekas nav apmaksāts un nekas nav pagarināts.'),
      took: x(`The test invoice was issued for ${amount(1200, locale)}\u00a0USD. Nothing was paid`, `Тестовый счёт был выставлен на ${amount(1200, locale)}\u00a0USD. Ничего не оплачено`, `Testa rēķins tika izrakstīts par ${amount(1200, locale)}\u00a0USD. Nekas nav apmaksāts`),
      changed: [[2, x('2 Jan 2027', '2 января 2027', '2027. gada 2. janvāris'), x(`Moved by ${HOSTS.WHMCS.site} at 14:06 EET`, `Перенесено: ${HOSTS.WHMCS.site}, 14:06 EET`, `Pārcēla ${HOSTS.WHMCS.site}, 14:06 EET`)]],
      stored: [[3, `${amount(1200, locale)}\u00a0USD`, x('The stored invoice is in another currency', 'Сохранённый счёт выставлен в другой валюте', 'Saglabātais rēķins ir citā valūtā')]],
      read: x('Status, amount, currency, client account', 'Статус, сумма, валюта, аккаунт клиента', 'Statuss, summa, valūta, klienta konts'),
    },
    MAGENTO: {
      terms: [
        [n.item, x('Dry bag 20 L, 1 piece', 'Гермомешок 20 л, 1 шт.', 'Ūdensdrošs maiss 20 l, 1 gab.')],
        [n.price, m(2400)],
        [x('Returns', 'Возврат товара', 'Preces atgriešana'), x('Within 30 days', 'В течение 30 дней', '30 dienu laikā')],
        [n.shipping, x(`Standard, ${m(500)}`, `Обычная, ${m(500)}`, `Parastā, ${m(500)}`)],
        [d.c.terms.total, m(2900)],
      ],
      sum: true,
      none: n.notCharged,
      agreed: m(2900),
      paid: m(2950),
      took: placed(m(2950)),
      changed: [
        [3, x(`Express, ${m(900)}`, `Экспресс, ${m(900)}`, `Ekspress, ${m(900)}`), x('Standard is not offered for this address', 'Обычная доставка по этому адресу недоступна', 'Parastā piegāde šai adresei nav pieejama')],
        [4, m(3300)],
      ],
      stored: [[4, m(2950), x(`The stored order has a handling row of ${m(50)}`, `В сохранённом заказе есть строка обработки на ${m(50)}`, `Saglabātajā pasūtījumā ir apstrādes rinda par ${m(50)}`)]],
      read: x('Status, rows, shipping, grand total', 'Статус, строки, доставка, общий итог', 'Statuss, rindas, piegāde, kopsumma'),
      alt: {
        title: x('Shipping of the order changed', 'Доставка заказа изменилась', 'Pasūtījuma piegāde mainījās'),
        lead: x(
          `the shipping method went from Standard to Express before sending, so the total is ${m(3300)}. ${n.again}`,
          `способ доставки сменился с обычной на экспресс до отправки, итог теперь ${m(3300)}. ${n.again}`,
          `piegādes veids pirms nosūtīšanas mainījās no parastās uz eksprespiegādi, kopsumma tagad ir ${m(3300)}. ${n.again}`,
        ),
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
      agreed: m(3700),
      paid: m(3850),
      took: placed(m(3850)),
      changed: [
        [2, m(0), x('The voucher ended at 14:06 EET', 'Купон истёк в 14:06 EET', 'Kupons beidzās 14:06 EET')],
        [4, m(4100)],
      ],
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
      agreed: m(3200),
      paid: m(4600),
      took: placed(m(4600)),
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
        [n.version, '3'],
      ],
      none: n.notPublished,
      took: x('The test page was published and listed on the front page', 'Тестовая страница была опубликована и показана на главной', 'Testa lapa tika publicēta un rādīta sākumlapā'),
      changed: [[2, '4', n.edited]],
      stored: [[1, x('Front page', 'Главная страница', 'Sākumlapa'), x('The stored page is listed on the front page', 'Сохранённая страница показана на главной', 'Saglabātā lapa ir rādīta sākumlapā')]],
      read: x('Version, status, section', 'Версия, статус, раздел', 'Versija, statuss, sadaļa'),
    },
    PRIVATE: {
      terms: [
        [x('Unit', 'Единица', 'Vienība'), x('Laptop L-0412, the last unit', 'Ноутбук L-0412, последняя единица', 'Klēpjdators L-0412, pēdējā vienība')],
        [d.c.labels.recipient, x('Staff number E-0318', 'Табельный номер E-0318', 'Darbinieka numurs E-0318')],
        [x('Return by', 'Вернуть до', 'Atdot līdz'), x('30 Jun 2027', '30 июня 2027', '2027. gada 30. jūnijam')],
      ],
      none: x('Nothing is issued.', 'Ничего не выдано.', 'Nekas nav izsniegts.'),
      took: x('The test issue was recorded, with no return date', 'Тестовая выдача была записана без даты возврата', 'Testa izsniegums tika ierakstīts bez atdošanas datuma'),
      changed: [[2, x('31 Mar 2027', '31 марта 2027', '2027. gada 31. martam'), x('Shortened by stores-admins at 14:06 EET', 'Сокращено группой stores-admins в 14:06 EET', 'Grupa stores-admins saīsināja 14:06 EET')]],
      stored: [[2, x('No date', 'Без даты', 'Bez datuma'), x('The stored issue has no return date', 'В сохранённой выдаче нет даты возврата', 'Saglabātajā izsniegumā nav atdošanas datuma')]],
      read: x('Status, unit, recipient, return date, units in stock', 'Статус, единица, получатель, дата возврата, остаток', 'Statuss, vienība, saņēmējs, atdošanas datums, krājums'),
    },
  };
};

const cap = (text: string) => text[0].toUpperCase() + text.slice(1);
// A stored value inside a sentence: "No date" loses its capital, an amount or a code stays as it is.
const small = (text: string) => (/^\p{Lu}\p{Ll}/u.test(text) ? text[0].toLowerCase() + text.slice(1) : text);

const buildOp = (host: Host): AppBuild => (state, locale, w) => {
  const x = ownWords(host, say3(locale));
  // A curator does not approve what their own agent asks for: another person of the organization does, and its own stores desk may know the name.
  const approver = host.agent.curator && PEOPLE.curator;
  const d = deal(locale);
  const f = fixture(locale)[host.id];
  const p = (three: Three) => pick3(locale, three);
  const one = p(host.object.one);
  const acc = p(host.object.acc);
  const gen = p(host.object.gen);
  const label = p(testObject(host));
  // Before the decision an order or an invoice has no number.
  const ask = p(askedObject(host));
  const woo = host.id === 'WOO';
  const role = p(host.agentRole);
  const frame = hostFrame(locale, host.id, 'OP');
  const held = (text: string): Cell => ({ text, tone: 'held' });
  const open = (text: string): Cell => ({ text, tone: 'open' });
  const mono = (text: string): Cell => ({ text, code: true });
  const record = RECORD[host.id];
  // A later moment of the same day.
  const day = (time: string) => x(`29 Dec 2026, ${time} EET`, `29 декабря 2026, ${time} EET`, `2026. gada 29. decembrī, ${time} EET`);
  const t = {
    effect: x('Effect', 'Эффект', 'Ietekme'),
    noneYet: open(x('None yet', 'Пока нет', 'Vēl nav')),
    stored: x('Stored', 'Сохранено', 'Saglabāts'),
    sameStored: x('Agreed and stored', 'Согласовано и сохранено', 'Saskaņots un saglabāts'),
    readAt: x('Read at', 'Прочитано', 'Nolasīts'),
    from: x('Read from', 'Откуда прочитано', 'No kurienes nolasīts'),
    storage: x(`The storage of ${host.platform}, ${host.domain}`, `Хранилище ${host.platform}, ${host.domain}`, `${host.platform} krātuve, ${host.domain}`),
    nothing: x('Nothing', 'Ничего', 'Nekas'),
    again: x('Run again', 'Повторный запуск', 'Atkārtota izpilde'),
    result: x('Result', 'Результат', 'Rezultāts'),
    storedStatus: x('Stored status', 'Сохранённый статус', 'Saglabātais statuss'),
    storedRevision: x('Stored revision', 'Сохранённая редакция', 'Saglabātā redakcija'),
    recheck: x('Re-check', 'Проверить повторно', 'Pārbaudīt vēlreiz'),
    // Staff of the host read what waits for the owner. They are never asked to decide it.
    decided: approver ? x(`${approver} approves in PactLatch`, `${approver} одобряет в PactLatch`, `${approver} apstiprina PactLatch`) : x('Owner approves in PactLatch', 'Владелец одобряет в PactLatch', 'Īpašnieks apstiprina PactLatch'),
    waiting: { text: x('See what is waiting', 'Показать, что ждёт решения', 'Skatīt, kas gaida lēmumu'), kind: 'quiet' as const },
    account: x("Client 2217, from WHMCS's own client record", 'Клиент 2217, из собственной записи клиента WHMCS', 'Klients 2217, no paša WHMCS klienta ieraksta'),
    receipt: x('Delivery of the receipt', 'Доставка квитанции', 'Kvīts piegāde'),
    decides: x('Decides', 'Решает', 'Lemj'),
    owner: x("The agent's owner, in PactLatch", 'Владелец агента, в PactLatch', 'Aģenta īpašnieks, PactLatch'),
    approver: approver ? x(`${approver}, ${ORG.name}, in PactLatch`, `${approver}, ${ORG.name}, в PactLatch`, `${approver}, ${ORG.name}, PactLatch`) : x("The agent's owner, in PactLatch", 'Владелец агента, в PactLatch', 'Aģenta īpašnieks, PactLatch'),
    later: day('14:21'),
    operation: x('Operation', 'Операция', 'Operācija'),
    receiptId: x('Receipt', 'Квитанция', 'Kvīts'),
    toResult: { text: x('Back to the result', 'К результату', 'Atpakaļ pie rezultāta'), kind: 'quiet' as const },
    journal: x('Open the journal', 'Открыть журнал', 'Atvērt žurnālu'),
    firstReceipt: x('First receipt', 'Первая квитанция', 'Pirmā kvīts'),
    money: x('The money', 'Деньги', 'Nauda'),
    stock: x('Stock', 'Остаток', 'Krājums'),
    staysRecord: x('Stays valid as the record of what was stored', 'Остаётся действительной как запись о сохранённом', 'Paliek derīga kā ieraksts par saglabāto'),
  };
  const asked: Cell = { text: approver ? x(`Waiting for ${approver} to decide`, `Ждёт решения: ${approver}`, `Gaida lēmumu: ${approver}`) : x("Waiting for the owner's decision", 'Ждёт решения владельца', 'Gaida īpašnieka lēmumu'), tone: 'open' };
  // The host's own agent: its name, the local name the site gave it and its role there.
  const who: [string, Cell[]] = [x('Agent', 'Агент', 'Aģents'), [host.agent.name, mono(HOST_MEMBER[host.id]), role]];
  const op: [string, Cell] = [t.operation, mono(record.operation)];
  const staff: Cell[] = [{ text: HOST_UI[host.id].staff, code: true }, p(host.adminRole)];
  // The shop decides about its own refund, by a person other than the one who asks.
  const admin = x(`Another person of ${host.site} with the right to refund`, `Другой сотрудник ${host.site} с правом возврата`, `Cits ${host.site} darbinieks ar atmaksas tiesībām`);
  // The deadline is a moment. A count of minutes would be true at one minute only.
  const deadline: [string, Cell] = [d.c.labels.decideBy, d.at.decideBy];
  // The four marks in their fixed order. The third is the delivery of the receipt, never the shipping of goods.
  const four = (of: { action: State; check: State; delivery: State }): [string, Cell][] => axes(d, of).map(([name, cell], i): [string, Cell] => [i === 2 ? t.receipt : name, cell]);
  // Only where the local role cannot take the action itself.
  const basis = (given: boolean): [string, Cell][] => (f.basis ? [[x('Basis', 'Основание', 'Pamats'), { text: given ? f.basis.given : f.basis.asked, note: f.basis.role }]] : []);
  const where: [string, Cell][] = [
    [t.readAt, d.at.observed],
    [t.from, t.storage],
  ];
  // Asked for beside now, before anything was decided or sent: a term that did not change stands under both heads.
  // only: the terms that changed and no other.
  const cmp = (shift: Shift, only = false): Block => ({
    kind: 'compare',
    caption: x('Terms, asked for and now', 'Условия: запрошено и сейчас', 'Noteikumi: pieprasīts un tagad'),
    cols: [x('Asked for', 'Запрошено', 'Pieprasīts'), d.c.labels.now],
    same: x('Asked for and now', 'Запрошено и сейчас', 'Pieprasīts un tagad'),
    rows: f.terms.flatMap(([term, a], i) => {
      const hit = shift.find(([n]) => n === i);
      return hit ? [{ term, a, b: hit[1], changed: true, why: hit[2] }] : only ? [] : [{ term, a, b: a }];
    }),
    sum: f.sum,
  });
  // Terms that are stored as agreed: the value stands under both heads, so the column of what is stored is never empty. On a phone each term is a record with both labels.
  const equal = (rows: [string, Cell][], caption: string): Block => ({ kind: 'table', caption, head: [x('Term', 'Условие', 'Noteikums'), d.c.labels.agreed, t.stored], rows: rows.map(([term, a]) => ({ cells: [term, a, a] })) });
  // The stored object against what was agreed: the terms that differ as two named values, the present one heavier, then the terms that hold.
  const storedAgainst = (shift: Shift): Block[] => [
    {
      kind: 'compare',
      caption: x('Terms that differ, agreed and stored', 'Условия с расхождением: согласовано и сохранено', 'Noteikumi, kas atšķiras: saskaņots un saglabāts'),
      cols: [d.c.labels.agreed, t.stored],
      same: t.sameStored,
      rows: shift.map(([n, b, why]) => ({ term: f.terms[n][0], a: f.terms[n][1], b, changed: true, why })),
      sum: f.sum,
    },
    equal(f.terms.filter((_, i) => !shift.some(([n]) => n === i)), x('Terms stored as agreed', 'Условия, сохранённые как согласовано', 'Noteikumi, kas saglabāti, kā saskaņots')),
  ];
  const done = four({ action: d.action.committed, check: d.check.match, delivery: d.delivery.acknowledged });
  // A signal came, the stored state has not been read: no ring of a fact that holds.
  const pending = four({ action: d.action.pending_verification, check: d.check.pending, delivery: d.delivery.pending });
  // The object was written and differs: the action and the delivery stay as they are, and the check says so.
  const differing = four({ action: d.action.committed, check: d.check.mismatch, delivery: d.delivery.acknowledged });
  // The terms changed before anything was decided or sent: the first request is closed, and the new terms are asked for on their own.
  // drafted: the change met a draft nobody was asked about yet, so only the changed terms are shown.
  const shifted = (title: string, lead: string, drafted: boolean): AppSpec => ({
    title,
    lead: `${ask}: ${lead}`,
    marks: [[d.axes.action, mark(d.action.review)]],
    frame,
    blocks: [
      cmp(f.changed, drafted),
      {
        kind: 'facts',
        rows: [
          [d.c.labels.changed, d.at.changed],
          drafted
            ? [x('Other terms', 'Остальные условия', 'Pārējie noteikumi'), x('As in the draft', 'Как в черновике', 'Kā melnrakstā')]
            : [x('The first request', 'Первый запрос', 'Pirmais pieprasījums'), { text: x('Closed without a decision', 'Закрыт без решения', 'Slēgts bez lēmuma'), tone: 'over' }],
          [t.effect, f.none],
          ...((woo ? [[t.decides, t.approver], deadline] : [[x('Next', 'Дальше', 'Tālāk'), approver ? x(`You send the new terms, and ${approver} decides. Nobody is asked until then`, `Вы отправляете новые условия, решает ${approver}. До этого никого не спрашивают`, `Jūs nosūtāt jaunos noteikumus, lemj ${approver}. Līdz tam nevienam nejautā`) : x('You send the new terms to the owner. Nobody is asked until then', 'Вы отправляете новые условия владельцу. До этого никого не спрашивают', 'Jūs nosūtāt jaunos noteikumus īpašniekam. Līdz tam nevienam nejautā')]]) as [string, Cell][]),
        ],
      },
    ],
    acts: woo ? { review: { text: x('See the new terms', 'Посмотреть новые условия', 'Skatīt jaunos noteikumus'), kind: 'quiet' } } : { 'ask-again': x('Ask for a decision again', 'Запросить решение заново', 'Lūgt lēmumu no jauna') },
  });
  // The first term the stored object differs in: its name, what was agreed, what is stored.
  const differs = [f.terms[f.stored[0][0]][0], f.terms[f.stored[0][0]][1], f.stored[0][1]];
  const stop = (text: string) => (text.endsWith('.') ? text : `${text}.`);
  const alt = () => shifted(f.alt!.title, f.alt!.lead, true);
  // A fact confirmed by reading the stored object back. The way on is back to the result it belongs to.
  const confirmed = (title: string, lead: string, blocks: Block[], more: AppSpec['acts'] = {}): AppSpec => ({ title, lead, marks: done, frame, blocks, acts: { back: t.toResult, ...more } });
  // What a cancellation does to the money and the stock: said before it and after it, so "canceled" never reads as "paid back".
  const left = (after: boolean): [string, Cell][] =>
    f.paid
      ? [
          [t.money, after ? { text: x(`Not returned yet: ${testSum(locale, f.paid)}`, `Ещё не возвращены: ${testSum(locale, f.paid)}`, `Vēl nav atmaksāta: ${testSum(locale, f.paid)}`), tone: 'open' } : x(`${testSum(locale, f.paid)}: not returned by the cancellation. A refund is its own operation`, `${testSum(locale, f.paid)}: отмена их не возвращает. Возврат — отдельная операция`, `${testSum(locale, f.paid)}: atcelšana to neatmaksā. Atmaksa ir atsevišķa darbība`)],
          [t.stock, after ? x('Returned once, by the cancellation', 'Возвращён один раз, при отмене', 'Atgriezts vienreiz, atceļot') : x(`Returned once, by ${host.platform} itself`, `Вернёт один раз сам ${host.platform}`, `Vienreiz atgriezīs pats ${host.platform}`)],
        ]
      : host.id === 'WHMCS'
        ? [[t.money, x('Nothing was paid, so nothing is returned', 'Ничего не оплачено, возвращать нечего', 'Nekas nav apmaksāts, atmaksāt nav ko')]]
        : [];
  // What the stored object shows against what was agreed, and what took effect: the body of the mismatch and of the question that follows it.
  const differsBody = (): Block[] => [
    ...storedAgainst(f.stored),
    {
      kind: 'facts',
      rows: [
        [x('Took effect', 'Вступило в силу', 'Stājās spēkā'), f.took],
        who,
        op,
        ...where,
        [t.again, x('None: the command is not sent twice', 'Нет: команда не отправляется дважды', 'Nav: komanda netiek sūtīta divreiz')],
      ],
    },
  ];

  const common: Record<string, () => AppSpec> = {
    draft: () => ({
      title: x(`Draft ${one}`, `Черновик ${gen}`, `${cap(gen)} melnraksts`),
      lead: x(`${ask}. ${host.platform} itself made this draft, through its own logic. ${f.none}`, `${ask}. Черновик создан собственной логикой ${host.platform}. ${f.none}`, `${ask}. Melnraksts izveidots ar ${host.platform} paša loģiku. ${f.none}`),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Prepared by', 'Подготовил', 'Sagatavoja'), who[1]],
            [x('Prepared', 'Подготовлено', 'Sagatavots'), DRAFTED(locale, host.id)],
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
      lead: approver
        ? x(
            `${ask}. ${approver} of ${ORG.name} decides in PactLatch. Nobody at ${host.site} can decide it.`,
            `${ask}. Решает ${approver} из ${ORG.name} в PactLatch. На ${host.site} принять решение не может никто.`,
            `${ask}. Lemj ${approver} no ${ORG.name}, PactLatch. Vietnē ${host.site} lēmumu pieņemt nevar neviens.`,
          )
        : x(
        `${ask}. The agent's owner decides in PactLatch. Nobody at ${host.site} can decide it.`,
        `${ask}. Решает владелец агента в PactLatch. На ${host.site} принять решение не может никто.`,
        `${ask}. Aģenta īpašnieks lemj PactLatch. Vietnē ${host.site} lēmumu pieņemt nevar neviens.`,
      ),
      marks: [[d.axes.action, asked]],
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Asked', 'Запрошено', 'Pieprasīts'), d.at.offered],
            [t.decides, t.approver],
            deadline,
            ...basis(false),
            [t.effect, t.noneYet],
          ],
        },
        { kind: 'head', text: x('Terms asked for', 'Запрошенные условия', 'Pieprasītie noteikumi') },
        { kind: 'facts', rows: f.terms },
      ],
      ...(woo ? { acts: { open: t.waiting } } : { events: { decided: t.decided, changed: x('The terms change before that', 'До этого меняются условия', 'Pirms tam mainās noteikumi') } }),
    }),
    changed: () =>
      shifted(
        x(`Terms of the ${one} changed`, `Условия ${gen} изменились`, `${cap(gen)} noteikumi mainījās`),
        x(
          'the terms changed after the decision was asked for. Nothing was decided on the first ones, and the new ones need their own decision.',
          'условия изменились после запроса решения. По первым ничего не решено, по новым нужно отдельное решение.',
          'noteikumi mainījās pēc lēmuma pieprasīšanas. Par pirmajiem nekas nav izlemts, par jaunajiem vajag atsevišķu lēmumu.',
        ),
        false,
      ),
    // The same request on its new terms: asked for later, with the new sum, and never mixed up with the first one.
    'awaiting-new': () => ({
      title: x('The new terms wait for a decision', 'Новые условия ждут решения', 'Jaunie noteikumi gaida lēmumu'),
      lead: approver
        ? x(
            `${ask}. ${approver} of ${ORG.name} decides on the new terms in PactLatch. There is nothing to do on this site until then.`,
            `${ask}. По новым условиям решает ${approver} из ${ORG.name} в PactLatch. До этого на сайте ничего делать не нужно.`,
            `${ask}. Par jaunajiem noteikumiem lemj ${approver} no ${ORG.name}, PactLatch. Līdz tam šajā vietnē nekas nav jādara.`,
          )
        : x(
        `${ask}. The agent's owner decides on the new terms in PactLatch. There is nothing to do on this site until then.`,
        `${ask}. Владелец агента решает по новым условиям в PactLatch. До этого на сайте ничего делать не нужно.`,
        `${ask}. Aģenta īpašnieks par jaunajiem noteikumiem lemj PactLatch. Līdz tam šajā vietnē nekas nav jādara.`,
      ),
      marks: [[d.axes.action, asked]],
      frame,
      blocks: [
        { kind: 'head', text: x('New terms asked for', 'Новые запрошенные условия', 'Jaunie pieprasītie noteikumi') },
        {
          kind: 'facts',
          rows: f.terms.map(([term, a], i): [string, Cell] => {
            const hit = f.changed.find(([n]) => n === i);
            return [term, hit ? { text: hit[1], now: true } : a];
          }),
        },
        {
          kind: 'facts',
          rows: [
            [x('Asked again', 'Запрошено снова', 'Pieprasīts vēlreiz'), day('14:08')],
            [x('The first request', 'Первый запрос', 'Pirmais pieprasījums'), { text: x('Closed without a decision', 'Закрыт без решения', 'Slēgts bez lēmuma'), tone: 'over' }],
            deadline,
            [t.effect, t.noneYet],
          ],
        },
      ],
    }),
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
      blocks: [equal(f.agreed ? [...f.terms.slice(0, -1), [f.terms[f.terms.length - 1][0], testSum(locale, f.agreed)]] : f.terms, x('Terms, agreed and stored', 'Условия: согласовано и сохранено', 'Noteikumi: saskaņots un saglabāts')), { kind: 'facts', rows: [who, op, ...basis(true), ...where, [x('Receipt delivered', 'Квитанция доставлена', 'Kvīts piegādāta'), d.at.acked]] }],
      acts: { receipt: x('Open the receipt', 'Открыть квитанцию', 'Atvērt kvīti'), journal: x('Open the journal', 'Открыть журнал', 'Atvērt žurnālu') },
    }),
    // The receipt of this host's own object. The shop of the story has the embedded receipt instead.
    receipt: () => ({
      title: x(`Test receipt of the ${one}`, `Тестовая квитанция ${gen}`, `${cap(gen)} testa kvīts`),
      lead: x(
        `${label}. The receipt says what was stored on ${host.site} in Test. It proves no real operation.`,
        `${label}. Квитанция говорит, что было сохранено на ${host.site} в тестовой среде. Настоящую операцию она не доказывает.`,
        `${label}. Kvīts saka, kas tika saglabāts vietnē ${host.site} testa vidē. Īstu darbību tā nepierāda.`,
      ),
      marks: done,
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.receiptId, mono(record.receipt)],
            op,
            who,
            [f.terms[0][0], f.terms[0][1]],
            ...(f.agreed ? ([[d.c.terms.total, testSum(locale, f.agreed)]] as [string, Cell][]) : []),
            [x('Decided by', 'Решение принял', 'Lēmumu pieņēma'), approver ? t.approver : { text: x("The agent's owner. The name is not given to the site", 'Владелец агента. Имя сайту не сообщается', 'Aģenta īpašnieks. Vārds vietnei netiek izpausts'), withheld: true }],
            [x('Decided', 'Решено', 'Izlemts'), d.at.decided],
            ...where,
            [x('Acknowledged by the site', 'Сайт подтвердил получение', 'Vietne apstiprināja saņemšanu'), d.at.acked],
            [d.axes.signature, mark(d.signature.signed)],
          ],
        },
      ],
      acts: { back: t.toResult },
    }),
    mismatch: () => ({
      title: x(`Stored ${one} differs from agreed`, `Состояние ${gen} отличается от согласованного`, `${cap(gen)} stāvoklis atšķiras no saskaņotā`),
      lead: x(
        `${differs[0]}: agreed ${small(differs[1])}; stored ${stop(small(differs[2]))} ${label} was written, so this is a stored fact and not a new offer.`,
        `${differs[0]}: согласовано ${small(differs[1])}; сохранено ${stop(small(differs[2]))} ${label}: объект записан, поэтому это сохранённый факт, а не новое предложение.`,
        `${differs[0]}: saskaņots ${small(differs[1])}; saglabāts ${stop(small(differs[2]))} ${label}: objekts ir saglabāts, tāpēc tas ir saglabāts fakts, nevis jauns piedāvājums.`,
      ),
      marks: differing,
      frame,
      // The registry keeps a way from here to the request with changed terms: that is another order, and the row says that this one stays charged.
      blocks: [
        ...differsBody(),
        ...(w.steps.some((step) => step.action === 'next-time')
          ? [
              {
                kind: 'facts' as const,
                rows: [
                  [
                    x('A new, separate request', 'Новый, отдельный запрос', 'Jauns, atsevišķs pieprasījums'),
                    [
                      x(`Another order at the changed price is asked for anew. ${label} stays charged: ${testSum(locale, f.paid ?? '')}`, `Другой заказ по изменённой цене запрашивают заново. ${label}: списание остаётся, ${testSum(locale, f.paid ?? '')}`, `Citu pasūtījumu par mainīto cenu lūdz no jauna. ${label}: iekasētais paliek, ${testSum(locale, f.paid ?? '')}`),
                      { text: x('See how a new request is asked', 'Как спрашивают о новом заказе', 'Skatīt, kā lūdz jaunu pasūtījumu'), href: w.to('next-time') },
                    ],
                  ] as [string, Cell[]],
                ],
              },
            ]
          : []),
      ],
      // Three ways it can end. Two are the site's to start; accepting the difference is the owner's alone.
      acts: {
        dispute: {
          text: x('Open a dispute', 'Открыть спор', 'Atvērt strīdu'),
          says: x(
            `You say what ${host.site} knows. The agent's owner gets the same facts, and the ${one} stays as stored meanwhile.`,
            `Вы пишете, что известно ${host.site}. Владелец агента получает те же факты, а сохранённое пока не меняется.`,
            `Jūs uzrakstāt, ko zina ${host.site}. Aģenta īpašnieks saņem tos pašus faktus, un saglabātais tikmēr nemainās.`,
          ),
        },
        cancel: {
          text: x(one.length > 12 ? 'Cancel the issue' : `Cancel the ${one}`, 'Отменить сохранённое', `Atcelt ${acc}`),
          says: x(
            `${host.site} undoes what it stored, by the logic of ${host.platform} itself. You are asked once more before it happens.`,
            `${host.site} отменяет сохранённое собственной логикой ${host.platform}. Перед этим вас спросят ещё раз.`,
            `${host.site} atceļ saglabāto ar paša ${host.platform} loģiku. Pirms tam jums pārjautās.`,
          ),
        },
        accept: {
          text: x('Accept the difference', 'Принять расхождение', 'Pieņemt atšķirību'),
          off: x("Only the agent's owner can accept it, in PactLatch", 'Принять может только владелец агента, в PactLatch', 'Pieņemt var tikai aģenta īpašnieks, PactLatch'),
          says: x(
            `The stored ${one} would stand as it is. The receipt would keep saying that it differs from what was agreed.`,
            'Сохранённое осталось бы как есть. В квитанции по-прежнему было бы сказано, что оно отличается от согласованного.',
            'Saglabātais paliktu, kā ir. Kvītī joprojām būtu teikts, ka tas atšķiras no saskaņotā.',
          ),
        },
      },
    }),
    // The dispute of the site about this very object: its staff say what they know, the facts go with it.
    dispute: () => ({
      title: x(`Dispute about the ${one}`, `Спор: ${label}`, `Strīds: ${label}`),
      lead: x(
        `${label}: say what ${host.site} knows about the difference. A dispute sends no command and changes nothing that is stored.`,
        `Напишите, что ${host.site} знает о расхождении. Спор не отправляет команд и не меняет сохранённого.`,
        `Uzrakstiet, ko ${host.site} zina par atšķirību. Strīds nesūta komandas un nemaina saglabāto.`,
      ),
      frame,
      blocks: [
        { kind: 'head', text: x('Attached automatically', 'Прикладывается автоматически', 'Tiek pievienots automātiski') },
        {
          kind: 'facts',
          rows: [
            op,
            [x(`Agreed: ${differs[0]}`, `Согласовано: ${differs[0]}`, `Saskaņots: ${differs[0]}`), differs[1]],
            [x(`Stored: ${differs[0]}`, `Сохранено: ${differs[0]}`, `Saglabāts: ${differs[0]}`), { text: differs[2], now: true }],
            ...(f.paid && f.agreed ? ([[x('Charged', 'Списано', 'Iekasēts'), { text: testSum(locale, f.paid), note: x(`agreed ${f.agreed}`, `согласовано ${f.agreed}`, `saskaņots ${f.agreed}`) }]] as [string, Cell][]) : []),
            [x('Never attached', 'Никогда не прикладывается', 'Nekad netiek pievienots'), { text: x("The owner's name and the owner's other services", 'Имя владельца и его другие сервисы', 'Īpašnieka vārds un citi īpašnieka pakalpojumi'), withheld: true }],
          ],
        },
        {
          kind: 'form',
          action: w.to('submit'),
          submit: x('Send the dispute', 'Отправить спор', 'Nosūtīt strīdu'),
          cancel: { text: x('Back to the difference', 'Назад к расхождению', 'Atpakaļ pie atšķirības'), href: w.to('back'), kind: 'quiet' },
          fields: [
            {
              name: 'cause',
              label: x('What the site knows', 'Что известно сайту', 'Kas vietnei ir zināms'),
              value: 'unknown',
              choices: [
                ['ours', x('The site stored it wrongly', 'Сайт сохранил неверно', 'Vietne saglabāja nepareizi')],
                ['stored', x('The stored value is the right one', 'Верно сохранённое значение', 'Pareizā ir saglabātā vērtība')],
                ['unknown', x('Not known yet', 'Пока неизвестно', 'Vēl nav zināms')],
              ],
            },
            {
              name: 'text',
              label: x('What happened', 'Что произошло', 'Kas notika'),
              area: true,
              required: true,
              hint: x('Plain words are enough. The owner of the agent reads them.', 'Достаточно простых слов. Их прочитает владелец агента.', 'Pietiek ar vienkāršiem vārdiem. Tos izlasīs aģenta īpašnieks.'),
            },
          ],
        },
      ],
    }),
    'dispute-opened': () => ({
      title: x('Dispute opened', 'Спор открыт', 'Strīds ir atvērts'),
      lead: x(
        `${label} stays as it is stored. The agent's owner has the same facts, and the answer comes to this site through PactLatch.`,
        `${label}: сохранённое не меняется. У владельца агента те же факты, ответ придёт на сайт через PactLatch.`,
        `${label}: saglabātais nemainās. Aģenta īpašniekam ir tie paši fakti, atbilde vietnei pienāks caur PactLatch.`,
      ),
      marks: [[x('Dispute', 'Спор', 'Strīds'), open(x('Open, no answer yet', 'Открыт, ответа пока нет', 'Atvērts, atbildes vēl nav'))]],
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Reference', 'Номер спора', 'Strīda numurs'), mono(record.dispute)],
            op,
            [x('Disputed', 'Оспаривается', 'Tiek apstrīdēts'), x(`${differs[0]}: agreed ${small(differs[1])}, stored ${small(differs[2])}`, `${differs[0]}: согласовано ${small(differs[1])}, сохранено ${small(differs[2])}`, `${differs[0]}: saskaņots ${small(differs[1])}, saglabāts ${small(differs[2])}`)],
          ],
        },
        {
          kind: 'history',
          items: [
            { time: d.at.observed, who: 'PactLatch', what: x('Read the stored state and found the difference.', 'Прочитал сохранённое состояние и нашёл расхождение.', 'Nolasīja saglabāto stāvokli un atrada atšķirību.') },
            { time: day('14:20'), who: HOST_UI[host.id].staff, what: x('Opened the dispute.', 'Открыл спор.', 'Atvēra strīdu.') },
            { time: day('14:20'), who: 'PactLatch', what: x("Told the agent's owner. No command was sent.", 'Уведомил владельца агента. Команд не отправлено.', 'Informēja aģenta īpašnieku. Komandas netika sūtītas.') },
          ],
        },
      ],
      acts: { back: t.toResult, journal: { text: t.journal, kind: 'quiet' } },
      events: { answered: x('Owner answers in PactLatch', 'Владелец отвечает в PactLatch', 'Īpašnieks atbild PactLatch') },
    }),
    // The answer ends the dispute and is the same acceptance the owner can give without one.
    'dispute-answered': () => ({
      title: x('The owner answered the dispute', 'Владелец ответил на спор', 'Īpašnieks atbildēja uz strīdu'),
      lead: x(
        `${label}: the agent's owner accepts what is stored, so the dispute is closed. Nothing was sent to ${host.site} and nothing stored was changed.`,
        `${label}: владелец агента принимает сохранённое, поэтому спор закрыт. На ${host.site} ничего не отправлено, сохранённое не изменено.`,
        `${label}: aģenta īpašnieks pieņem saglabāto, tāpēc strīds ir slēgts. Vietnei ${host.site} nekas nav nosūtīts, saglabātais nav mainīts.`,
      ),
      marks: [
        [x('Dispute', 'Спор', 'Strīds'), held(x('Closed: accepted as stored', 'Закрыт: принято как сохранено', 'Slēgts: pieņemts, kā saglabāts'))],
        [d.axes.check, mark(d.check.mismatch)],
      ],
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Answer', 'Ответ', 'Atbilde'), [t.owner, t.later]],
            [x('Accepted', 'Принято', 'Pieņemts'), x(`${differs[0]}: ${small(differs[2])}, agreed ${small(differs[1])}`, `${differs[0]}: ${small(differs[2])}, согласовано ${small(differs[1])}`, `${differs[0]}: ${small(differs[2])}, saskaņots ${small(differs[1])}`)],
            [x('Reference', 'Номер спора', 'Strīda numurs'), mono(record.dispute)],
            op,
            [x('Opened by', 'Открыл', 'Atvēra'), [...staff, day('14:20')]],
            [x('Receipt', 'Квитанция', 'Kvīts'), [x('A new version says that the difference was accepted', 'Новая версия говорит, что расхождение принято', 'Jauna versija saka, ka atšķirība ir pieņemta'), day('14:22')]],
          ],
        },
      ],
      acts: { journal: { text: t.journal, kind: 'quiet' } },
    }),
    'cancel-confirm': () => ({
      title: x(`Stored ${one} differs from agreed`, `Состояние ${gen} отличается от согласованного`, `${cap(gen)} stāvoklis atšķiras no saskaņotā`),
      lead: x(`${label}: ${host.site} is about to undo what it stored.`, `${label}: ${host.site} собирается отменить сохранённое.`, `${label}: ${host.site} gatavojas atcelt saglabāto.`),
      marks: differing,
      frame,
      blocks: differsBody(),
      dialog: {
        title: x(`Cancel ${label}?`, `Отменить: ${label}?`, `Atcelt: ${label}?`),
        text: x('A canceled object cannot be restored from this page.', 'Восстановить отменённое с этой страницы нельзя.', 'Atcelto no šīs lapas atjaunot nevar.'),
        ends: [
          [label, x(`Canceled at ${host.site}, by ${host.platform} itself`, `Отменяется на ${host.site} самим ${host.platform}`, `Tiek atcelts vietnē ${host.site}, to dara pats ${host.platform}`)],
          ...(left(false) as [string, string][]),
          [t.firstReceipt, t.staysRecord],
          [x("The agent's owner", 'Владелец агента', 'Aģenta īpašnieks'), x('Told, and can still open a dispute', 'Получает уведомление и по-прежнему может открыть спор', 'Saņem paziņojumu un joprojām var atvērt strīdu')],
        ],
      },
      acts: {
        confirm: {
          text: x(one.length > 12 ? 'Cancel the issue' : `Cancel the ${one}`, 'Отменить сохранённое', `Atcelt ${acc}`),
          kind: 'ink',
          says: x('The cancellation is sent once. Its result is shown only after the stored state is read back.', 'Отмена отправляется один раз. Её результат показывается только после чтения сохранённого состояния.', 'Atcelšana tiek nosūtīta vienreiz. Tās rezultāts tiek rādīts tikai pēc saglabātā stāvokļa nolasīšanas.'),
        },
        keep: {
          text: x(`Keep the ${one}`, 'Оставить сохранённое', `Paturēt ${acc}`),
          says: x('Nothing changes. The difference stays open.', 'Ничего не меняется. Расхождение остаётся открытым.', 'Nekas nemainās. Atšķirība paliek atvērta.'),
          focus: true,
        },
      },
    }),
    cancelled: () => ({
      title: x(`${cap(one)} canceled after it was stored`, `${cap(one)}: отмена после сохранения`, `${cap(one)}: atcelts pēc saglabāšanas`),
      lead: x(
        `${label} was canceled at ${host.site}, and the stored state was read back. The first receipt stays as the record of what had been stored.`,
        `${label}: отменено на ${host.site}, сохранённое состояние перечитано. Первая квитанция остаётся записью о том, что было сохранено.`,
        `${label}: atcelts vietnē ${host.site}, saglabātais stāvoklis ir nolasīts. Pirmā kvīts paliek kā ieraksts par to, kas bija saglabāts.`,
      ),
      marks: four({ action: { code: 'cancelled', tone: 'held', text: x('Cancellation done', 'Отмена выполнена', 'Atcelšana izpildīta') }, check: d.check.match, delivery: d.delivery.acknowledged }),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            op,
            [x('Canceled by', 'Отменил', 'Atcēla'), staff],
            [x('Canceled', 'Отменено', 'Atcelts'), t.later],
            [t.storedStatus, { text: x('Canceled', 'Отменено', 'Atcelts'), tone: 'held', note: x(`read back ${t.later}`, `прочитано ${t.later}`, `nolasīts ${t.later}`) }],
            [x('Had taken effect', 'Успело вступить в силу', 'Bija stājies spēkā'), f.took],
            ...left(true),
            [t.firstReceipt, t.staysRecord],
            [x('A dispute', 'Спор', 'Strīds'), x("Still open to the agent's owner", 'По-прежнему доступен владельцу агента', 'Joprojām pieejams aģenta īpašniekam')],
          ],
        },
      ],
      acts: f.paid ? { refund: x('Start the refund', 'Начать возврат', 'Sākt atmaksu'), journal: { text: t.journal, kind: 'quiet' } } : { journal: { text: t.journal, kind: 'quiet' } },
    }),
    accepted: () => ({
      title: x('Difference accepted by the owner', 'Расхождение принято владельцем', 'Īpašnieks pieņēma atšķirību'),
      lead: x(
        `${label}: the agent's owner accepted the stored ${one} as it is. The check still says that it differs from what was agreed.`,
        `${label}: владелец агента принял сохранённое как есть. Проверка по-прежнему говорит, что оно отличается от согласованного.`,
        `${label}: aģenta īpašnieks pieņēma saglabāto, kā ir. Pārbaude joprojām saka, ka tas atšķiras no saskaņotā.`,
      ),
      marks: differing,
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x(`Agreed: ${differs[0]}`, `Согласовано: ${differs[0]}`, `Saskaņots: ${differs[0]}`), differs[1]],
            [x(`Stored: ${differs[0]}`, `Сохранено: ${differs[0]}`, `Saglabāts: ${differs[0]}`), differs[2]],
            op,
            [x('Accepted by', 'Принял', 'Pieņēma'), t.owner],
            [x('Accepted', 'Принято', 'Pieņemts'), t.later],
            [x('Changed at the site', 'Изменено на сайте', 'Mainīts vietnē'), t.nothing],
            [x('Receipt', 'Квитанция', 'Kvīts'), x('A new version records the acceptance. The first one stays', 'Новая версия фиксирует принятие. Первая остаётся', 'Jauna versija fiksē pieņemšanu. Pirmā paliek')],
          ],
        },
      ],
      acts: { journal: { text: t.journal, kind: 'quiet' } },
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
      marks: four({ action: d.action.pending_verification, check: d.check.unknown, delivery: d.delivery.pending }),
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
  const rev = host.id === 'JOOMLA' ? x('version', 'версия', 'versija') : x('revision', 'редакция', 'redakcija');
  const content: Record<string, () => AppSpec> = {
    revision: () =>
      confirmed(
        x(`${cap(rev)} of the ${one} confirmed`, `${cap(rev)} ${gen} подтверждена`, `${cap(gen)} ${rev} apstiprināta`),
        x(
          `${label}: the ${rev} and the publication status were read from the stored ${one}. The published ${rev} is the agreed one.`,
          `${label}: ${rev} и статус публикации прочитаны из хранилища. Опубликована именно согласованная ${rev}.`,
          `${label}: ${rev} un publicēšanas statuss nolasīti no krātuves. Publicēta ir tieši saskaņotā ${rev}.`,
        ),
        [
          {
            kind: 'facts',
            rows: [
              [x(`Agreed ${rev}`, `Согласованная ${rev}`, `Saskaņotā ${rev}`), f.terms[1][1]],
              [x(`Stored ${rev}`, `Сохранённая ${rev}`, `Saglabātā ${rev}`), held(f.terms[1][1])],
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
          equal(
            [
              [d.c.labels.recipient, host.site],
              [x('Domain', 'Домен', 'Domēns'), { text: host.domain, code: true }],
            ],
            x('Recipient, agreed and stored', 'Получатель: согласовано и сохранено', 'Saņēmējs: saskaņots un saglabāts'),
          ),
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
  // The money of a canceled order: a refund is an operation of its own, started from here and decided separately.
  const canceledOrder = (): Extract<Block, { kind: 'parts' }>['items'][number] => ({
    title: p(host.operation),
    status: { text: x('Canceled', 'Отменён', 'Atcelts'), tone: 'held' },
    by: x('Confirmed from the stored order', 'Подтверждено по сохранённому заказу', 'Apstiprināts pēc saglabātā pasūtījuma'),
    rows: [
      [x('Charged', 'Списано', 'Iekasēts'), testSum(locale, f.paid!)],
      [t.readAt, t.later],
    ],
  });
  const refundRows = (): [string, Cell | Cell[]][] => [
    [x('Asked', 'Запрошен', 'Pieprasīta'), [...staff, day('14:23')]],
    [x('Approved', 'Одобрен', 'Apstiprināta'), [mono(REFUND[host.id]!.by), x('Another person of the shop', 'Другой сотрудник магазина', 'Cits veikala darbinieks'), day('14:26')]],
    [t.readAt, day('14:27')],
    [t.operation, mono(REFUND[host.id]!.operation)],
    [t.receiptId, [mono(REFUND[host.id]!.receipt), mark(d.signature.signed)]],
  ];
  // The receipt of an operation beside the main one: it names that operation and no other.
  const ownReceipt = (title: string, lead: string, rows: [string, Cell | Cell[]][]): AppSpec => ({ title, lead, marks: done, frame, blocks: [{ kind: 'facts', rows }], acts: { back: t.toResult } });
  const refunds: Record<string, () => AppSpec> = {
    'refund-receipt': () =>
      ownReceipt(
        x('Test receipt of the refund', 'Тестовая квитанция о возврате', 'Atmaksas testa kvīts'),
        x(
          `${label}: the receipt says what was returned at ${host.site} in Test. The receipt of the order itself stays as it was.`,
          `${label}: квитанция говорит, что было возвращено на ${host.site} в тестовой среде. Квитанция самого заказа не изменилась.`,
          `${label}: kvīts saka, kas tika atmaksāts vietnē ${host.site} testa vidē. Paša pasūtījuma kvīts nav mainījusies.`,
        ),
        [[x('Returned', 'Возвращено', 'Atmaksāts'), testSum(locale, f.paid!)], [x('Of the order', 'По заказу', 'Par pasūtījumu'), [label, mono(record.operation)]], ...refundRows(), [t.from, t.storage]],
      ),
    refund: () => ({
      title: x('Refund is a separate operation', 'Возврат — отдельная операция', 'Atmaksa ir atsevišķa darbība'),
      lead: x(
        `${label} is canceled, and its test payment is not returned yet. The refund has its own decision, check and receipt.`,
        `${label} отменён, тестовый платёж ещё не возвращён. У возврата своё решение, своя проверка и своя квитанция.`,
        `${label} ir atcelts, testa maksājums vēl nav atmaksāts. Atmaksai ir savs lēmums, sava pārbaude un sava kvīts.`,
      ),
      frame,
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            canceledOrder(),
            {
              title: d.stages.refund,
              status: { text: d.stages.not_started.text, tone: 'open' },
              by: x('A new operation with a link to the order', 'Новая операция со ссылкой на заказ', 'Jauna darbība ar saiti uz pasūtījumu'),
              rows: [
                [x('Largest amount', 'Наибольшая сумма', 'Lielākā summa'), testSum(locale, f.paid!)],
                [t.decides, admin],
                [t.stock, x('Already returned by the cancellation', 'Уже возвращён при отмене', 'Jau atgriezts, atceļot')],
              ],
            },
          ],
        },
      ],
      acts: { ask: x('Ask for the refund', 'Запросить возврат', 'Pieprasīt atmaksu'), back: { text: x('Back to the order', 'К заказу', 'Atpakaļ pie pasūtījuma'), kind: 'quiet' } },
    }),
    'refund-asked': () => ({
      title: x('Refund asked, not decided yet', 'Возврат запрошен, решения ещё нет', 'Atmaksa pieprasīta, vēl nav izlemta'),
      lead: x(
        `${testSum(locale, f.paid!)}, for ${label}. No money has moved: the refund is sent only after the decision.`,
        `${testSum(locale, f.paid!)}, ${label}. Деньги не двигались: возврат отправляется только после решения.`,
        `${testSum(locale, f.paid!)}, ${label}. Nauda nav kustējusies: atmaksu nosūta tikai pēc lēmuma.`,
      ),
      frame,
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            canceledOrder(),
            {
              title: d.stages.refund,
              status: { text: x('Waits for a decision', 'Ждёт решения', 'Gaida lēmumu'), tone: 'open' },
              rows: [
                [t.operation, mono(REFUND[host.id]!.operation)],
                [x('Asked by', 'Запросил', 'Pieprasīja'), staff],
                [x('Asked', 'Запрошен', 'Pieprasīta'), day('14:23')],
                [t.decides, admin],
                [x('Returned so far', 'Возвращено', 'Līdz šim atmaksāts'), t.nothing],
              ],
            },
          ],
        },
      ],
      events: { decided: x('Another person approves it', 'Другой сотрудник одобряет возврат', 'Cits darbinieks apstiprina atmaksu') },
    }),
    refunded: () => ({
      title: x('Refund confirmed', 'Возврат подтверждён', 'Atmaksa apstiprināta'),
      lead: x(
        `${label}: ${testSum(locale, f.paid!)}, was returned once. The stored refund was read back.`,
        `${label}: ${testSum(locale, f.paid!)}, возвращён один раз. Сохранённый возврат перечитан.`,
        `${label}: ${testSum(locale, f.paid!)}, atmaksāts vienreiz. Saglabātā atmaksa ir nolasīta.`,
      ),
      frame,
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            canceledOrder(),
            {
              title: d.stages.refund,
              status: mark(d.stages.refunded),
              by: x('Confirmed from the stored refund', 'Подтверждено по сохранённому возврату', 'Apstiprināts pēc saglabātās atmaksas'),
              rows: [
                [x('Returned', 'Возвращено', 'Atmaksāts'), testSum(locale, f.paid!)],
                ...refundRows(),
              ],
            },
          ],
        },
      ],
      acts: { receipt: { text: x('Open the refund receipt', 'Квитанция о возврате', 'Atvērt atmaksas kvīti'), kind: 'quiet' }, journal: { text: t.journal, kind: 'quiet' } },
    }),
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
      ...refunds,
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
            equal(
              [
                [f.terms[3][0], amount(1200, locale)],
                [x('Currency', 'Валюта', 'Valūta'), 'EUR'],
                [f.terms[1][0], f.terms[1][1]],
              ],
              x('Invoice, agreed and stored', 'Счёт: согласовано и сохранено', 'Rēķins: saskaņots un saglabāts'),
            ),
            { kind: 'facts', rows: where },
          ],
        ),
      renewal: () => ({
        title: x('Renewal needs its own confirmation', 'Продлению нужно своё подтверждение', 'Pagarināšanai vajag savu apstiprinājumu'),
        lead: x(
          `${label}: paying the invoice does not renew VPS-2 by itself. The renewal for one month is asked of the agent's owner separately, and nobody at ${host.site} can approve it.`,
          `${label}: оплата счёта сама не продлевает VPS-2. Продление на один месяц запрашивается у владельца агента отдельно, и на ${host.site} одобрить его не может никто.`,
          `${label}: rēķina apmaksa pati nepagarina VPS-2. Pagarinājumu uz vienu mēnesi aģenta īpašniekam lūdz atsevišķi, un vietnē ${host.site} to apstiprināt nevar neviens.`,
        ),
        marks: [[d.axes.action, asked]],
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [f.terms[0][0], f.terms[0][1]],
              [f.terms[3][0], f.terms[3][1]],
              [x('Paying the invoice', 'Оплата счёта', 'Rēķina apmaksa'), x('A separate fact with its own check', 'Отдельный факт со своей проверкой', 'Atsevišķs fakts ar savu pārbaudi')],
              [t.decides, t.approver],
              deadline,
              [t.effect, t.noneYet],
            ],
          },
        ],
        events: { decided: t.decided },
      }),
      renewed: () => ({
        title: x('Renewal confirmed', 'Продление подтверждено', 'Pagarinājums apstiprināts'),
        lead: x(
          `VPS-2 was renewed for one month after the owner approved it, and the stored service was read back. ${label} is still open: paying it is a separate fact.`,
          `VPS-2 продлён на один месяц после одобрения владельца, сохранённая услуга перечитана. ${label} ещё открыт: его оплата — отдельный факт.`,
          `VPS-2 ir pagarināts uz vienu mēnesi pēc īpašnieka apstiprinājuma, un saglabātais pakalpojums ir nolasīts. ${label} vēl ir atvērts: tā apmaksa ir atsevišķs fakts.`,
        ),
        marks: done,
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Approved by the owner', 'Одобрено владельцем', 'Īpašnieks apstiprināja'), d.at.decided],
              [x('Service period, before', 'Срок услуги, было', 'Pakalpojuma periods, bija'), x('Until 5 Jan 2027', 'До 5 января 2027', 'Līdz 2027. gada 5. janvārim')],
              [x('Service period, stored now', 'Срок услуги, сейчас', 'Pakalpojuma periods, tagad'), held(x('Until 5 Feb 2027', 'До 5 февраля 2027', 'Līdz 2027. gada 5. februārim'))],
              ...where,
              [label, open(x('Not paid yet', 'Ещё не оплачен', 'Vēl nav apmaksāts'))],
              [t.operation, mono(RENEWAL.operation)],
              [t.receiptId, [mono(RENEWAL.receipt), mark(d.signature.signed)]],
            ],
          },
        ],
        acts: { receipt: x('Open the receipt', 'Открыть квитанцию', 'Atvērt kvīti'), journal: { text: t.journal, kind: 'quiet' } },
        events: { payment: x('The client pays the invoice', 'Клиент оплачивает счёт', 'Klients apmaksā rēķinu') },
      }),
      'renewal-receipt': () =>
        ownReceipt(
          x('Test receipt of the renewal', 'Тестовая квитанция о продлении', 'Pagarinājuma testa kvīts'),
          x(
            `The receipt says that VPS-2 was renewed at ${host.site} in Test. It does not say that ${label} is paid.`,
            `Квитанция говорит, что VPS-2 продлён на ${host.site} в тестовой среде. Она не говорит, что оплачен ${label}.`,
            `Kvīts saka, ka VPS-2 ir pagarināts vietnē ${host.site} testa vidē. Tā nesaka, ka ir apmaksāts ${label}.`,
          ),
          [
            [t.receiptId, mono(RENEWAL.receipt)],
            [t.operation, mono(RENEWAL.operation)],
            who,
            [f.terms[0][0], f.terms[0][1]],
            [x('Service period', 'Срок услуги', 'Pakalpojuma periods'), x('Until 5 Feb 2027', 'До 5 февраля 2027', 'Līdz 2027. gada 5. februārim')],
            [x('Decided', 'Решено', 'Izlemts'), d.at.decided],
            ...where,
            [d.axes.signature, mark(d.signature.signed)],
          ],
        ),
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
                [f.terms[3][0], testSum(locale, f.terms[3][1])],
                [x('Paid by', 'Оплатил', 'Apmaksāja'), x('Client 2217, in the client area. The agent has no right to pay', 'Клиент 2217, в личном кабинете. У агента нет права платить', 'Klients 2217, klienta zonā. Aģentam nav tiesību maksāt')],
                [x('Paid', 'Оплачено', 'Apmaksāts'), day('15:10')],
                [x("The agent's message", 'Сообщение агента', 'Aģenta ziņa'), open(x('A signal, not used as proof', 'Сигнал, доказательством не считается', 'Signāls, par pierādījumu netiek ņemts'))],
                [t.readAt, day('15:11')],
                [t.from, t.storage],
              ],
            },
          ],
          { journal: { text: t.journal, kind: 'quiet' } },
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
                { time: day('15:11'), who: host.platform, what: x('Payment event received. The stored invoice was read back.', 'Получено событие об оплате. Сохранённый счёт перечитан.', 'Saņemts apmaksas notikums. Saglabātais rēķins nolasīts.') },
                { time: day('15:12'), who: host.platform, what: x('The same event again. Ignored: the same invoice and the same event key.', 'То же событие ещё раз. Проигнорировано: тот же счёт и тот же ключ события.', 'Tas pats notikums vēlreiz. Ignorēts: tas pats rēķins un tā pati notikuma atslēga.') },
              ],
            },
            {
              kind: 'facts',
              rows: [
                [x('Payments stored', 'Сохранено платежей', 'Saglabāti maksājumi'), '1'],
                [x('Receipts of this invoice', 'Квитанций по этому счёту', 'Šī rēķina kvītis'), ['1', mono(record.receipt)]],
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
              [x('Received', 'Получено', 'Saņemts'), day('14:16')],
              [d.c.labels.changed, t.nothing],
              [x('The other account', 'Другой аккаунт', 'Otrs konts'), { text: x('Not shown', 'Не показан', 'Netiek rādīts'), withheld: true }],
              [x('Recorded', 'Записано', 'Ierakstīts'), x("A refusal in the journal, without the other account's data", 'Отказ в журнале, без данных другого аккаунта', 'Atteikums žurnālā, bez otra konta datiem')],
              [x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'), { text: trace(w.pair), code: true }],
            ],
          },
        ],
        acts: { journal: { text: t.journal, kind: 'quiet' } },
      }),
    },
    MAGENTO: { ...shop, ...refunds },
    PRESTA: { ...shop, ...refunds },
    SHOPIFY: refunds,
    PRIVATE: {
      'last-unit': () =>
        confirmed(
          x('Last unit issued once', 'Последняя единица выдана один раз', 'Pēdējā vienība izsniegta vienreiz'),
          x(
            `${label}: two requests asked for the last unit at the same moment. One issue was stored, and the other request was told that none is left.`,
            `${label}: два запроса пришли за последней единицей одновременно. Сохранена одна выдача, второму запросу ответили, что единиц не осталось.`,
            `${label}: divi pieprasījumi vienlaikus prasīja pēdējo vienību. Saglabāts viens izsniegums, otram pieprasījumam atbildēja, ka vienību vairs nav.`,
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
              { time: day('15:10'), who: p(host.adminRole), what: x('Revocation asked for through the same contract.', 'Отзыв запрошен через тот же контракт.', 'Atsaukšana pieprasīta ar to pašu līgumu.') },
              { time: day('15:11'), who: host.platform, what: x('Stored record read back: revoked. Units in stock: 1.', 'Сохранённая запись перечитана: отозвано. Единиц на складе: 1.', 'Saglabātais ieraksts nolasīts: atsaukts. Vienības noliktavā: 1.') },
              { time: day('15:11'), who: 'PactLatch', what: x('Audit entry written. Receipt of the revocation delivered.', 'Запись аудита сделана. Квитанция об отзыве доставлена.', 'Audita ieraksts izveidots. Atsaukšanas kvīts piegādāta.') },
            ],
          },
          { kind: 'facts', rows: [[x('Earlier receipt', 'Прежняя квитанция', 'Iepriekšējā kvīts'), x('Stays valid as a record of the issue', 'Остаётся действительной как запись о выдаче', 'Paliek derīga kā izsnieguma ieraksts')]] },
        ],
        acts: { back: t.toResult },
      }),
    },
  };
  return (extra[host.id]?.[state] ?? common[state])?.();
};

// How the operation of the journal ended: stored as agreed, or stored with a difference that was then canceled, canceled and refunded, or accepted.
type End = 'match' | 'cancelled' | 'refunded' | 'accepted';
const buildLog = (host: Host): AppBuild => (state, locale, w) => {
  const x = ownWords(host, say3(locale));
  const d = deal(locale);
  const p = (three: Three) => pick3(locale, three);
  const one = p(host.object.one);
  const gen = p(host.object.gen);
  const label = p(testObject(host));
  const f = fixture(locale)[host.id];
  const ui = HOST_UI[host.id];
  const role = p(host.agentRole);
  const staff = ui.staff;
  const frame = hostFrame(locale, host.id, 'LOG');
  // The host's own word for a log names the page, as it names its tab.
  const title = `${p(ui.log)}: ${host.site}`;
  const head = [x('Time', 'Время', 'Laiks'), x('What', 'Что', 'Kas'), x('Object', 'Объект', 'Objekts'), x('Outcome', 'Исход', 'Iznākums')];
  // A signal has its own word and never the ring of a fact that holds.
  const signal: Cell = { text: x('Signal, not a result', 'Сигнал, а не результат', 'Signāls, nevis rezultāts'), tone: 'open' };
  const what = {
    delivery: x('Delivery: receipt', 'Доставка: квитанция', 'Piegāde: kvīts'),
    result: x('Operation: result', 'Операция: результат', 'Darbība: rezultāts'),
    check: x(`Check: stored ${one} read back`, `Проверка: чтение ${gen}`, `Pārbaude: ${gen} nolasīšana`),
    callback: x(`Signal: callback of ${host.platform}`, `Сигнал: обратный вызов ${host.platform}`, `Signāls: ${host.platform} atzvans`),
    message: x("Signal: the agent's message", 'Сигнал: сообщение агента', 'Signāls: aģenta ziņa'),
    // A curator does not approve what their own agent asks for: at the stores desk another person of the organization does.
    decision: host.agent.curator
      ? x('Decision: the organization approved', 'Решение: организация одобрила', 'Lēmums: organizācija apstiprināja')
      : x("Decision: the agent's owner approved", 'Решение: владелец агента одобрил', 'Lēmums: aģenta īpašnieks apstiprināja'),
    cancel: x(`Operation: canceled by ${staff}`, `Операция: отмена, ${staff}`, `Darbība: atcēla ${staff}`),
    accept: x("Decision: the owner accepted the difference", 'Решение: владелец принял расхождение', 'Lēmums: īpašnieks pieņēma atšķirību'),
    version: x('Delivery: new receipt version', 'Доставка: новая версия квитанции', 'Piegāde: jauna kvīts versija'),
    refundAsked: x(`Refund: asked for by ${staff}`, `Возврат: запросил ${staff}`, `Atmaksa: pieprasīja ${staff}`),
    refundApproved: x(`Refund: approved by ${REFUND[host.id]?.by ?? ''}`, `Возврат: одобрил ${REFUND[host.id]?.by ?? ''}`, `Atmaksa: apstiprināja ${REFUND[host.id]?.by ?? ''}`),
    refunded: x('Refund: stored refund read back', 'Возврат: сохранённый перечитан', 'Atmaksa: saglabātā nolasīta'),
    refundReceipt: x('Delivery: refund receipt', 'Доставка: квитанция о возврате', 'Piegāde: atmaksas kvīts'),
    foreign: x('Signal: event of another account', 'Сигнал: событие чужого аккаунта', 'Signāls: cita konta notikums'),
    dispute: x(`Dispute: opened by ${staff}`, `Спор: открыл ${staff}`, `Strīds: atvēra ${staff}`),
    answer: x('Dispute: the owner answered', 'Спор: владелец ответил', 'Strīds: īpašnieks atbildēja'),
    renewal: x('Operation: renewal of VPS-2', 'Операция: продление VPS-2', 'Darbība: VPS-2 pagarinājums'),
    payment: x('Payment: paid by client 2217', 'Оплата: оплатил клиент 2217', 'Maksājums: apmaksāja klients 2217'),
    paid: x('Check: stored invoice read again', 'Проверка: счёт прочитан снова', 'Pārbaude: rēķins nolasīts vēlreiz'),
    waits: x('Registration: asked for', 'Регистрация: подана заявка', 'Reģistrācija: pieteikta'),
    draft: x('Operation: draft prepared', 'Операция: черновик подготовлен', 'Darbība: melnraksts sagatavots'),
    connection: x('Check: connection', 'Проверка: подключение', 'Pārbaude: savienojums'),
    role: host.id === 'WP' ? x(`Role change: "${role}"`, `Смена роли: «${role}»`, `Lomas maiņa: «${role}»`) : x(`Role change: a right added to "${role}"`, `Смена роли: роли «${role}» добавлено право`, `Lomas maiņa: lomai «${role}» pievienota tiesība`),
    unblock: x(`Block: lifted by ${staff}`, `Блокировка: снята, ${staff}`, `Bloķēšana: noņēma ${staff}`),
    block: x(`Block: set by ${staff}`, `Блокировка: установлена, ${staff}`, `Bloķēšana: uzlika ${staff}`),
    revocation: x("Revocation: the owner's notice applied", 'Отзыв: уведомление владельца применено', 'Atsaukums: īpašnieka paziņojums piemērots'),
    registration: x('Registration: approved by this site', 'Регистрация: одобрена этим сайтом', 'Reģistrācija: apstiprināja šī vietne'),
  };
  // A moment of today as the time alone, and the day itself, said once in a caption.
  const hm = (full: string) => full.slice(full.lastIndexOf(',') + 1).trim();
  const day = d.at.observed.slice(0, d.at.observed.lastIndexOf(','));
  // How the operation of the story ended. paid: at the billing host its invoice was paid an hour later.
  type Till = End | 'disputed' | 'answered' | 'paid';
  // Where an entry stands on the page: the operation, what waits for this site, or the rest.
  type Item = Row & { part: 'story' | 'waits' | 'rest' };
  const others = host.others;
  // A link in a row stays on one line on a phone: an object with a title is named by its kind alone.
  const short = label.split(/ [«"]/)[0];
  const to = (state: string): Cell => ({ text: short, href: at(locale, `D07-${host.id}-OP/${state}`) });
  const mono = (text: string): Cell => ({ text, code: true });
  const holds = (end: Till) => end === 'match' || end === 'paid';
  const RESULT: Record<Till, string> = { match: 'committed', paid: 'payment-confirmed', cancelled: 'cancelled', refunded: 'refunded', accepted: 'accepted', disputed: 'dispute-opened', answered: 'dispute-answered' };
  const accepted: Cell = { text: x('Accepted as stored', 'Принято как сохранено', 'Pieņemts, kā saglabāts'), tone: 'held' };
  // What followed the check, said once above the entries.
  const followed: Partial<Record<Till, Cell>> = {
    cancelled: { text: x('Canceled, read back', 'Отменено, перечитано', 'Atcelts, nolasīts'), tone: 'held' },
    refunded: { text: d.stages.refunded.text, tone: d.stages.refunded.tone },
    accepted,
    answered: accepted,
    disputed: { text: x('Dispute open, no answer yet', 'Спор открыт, ответа пока нет', 'Strīds atvērts, atbildes vēl nav'), tone: 'open' },
    paid: { text: x('Paid', 'Оплачен', 'Apmaksāts'), tone: 'held' },
  };
  // Newest first. A signal and the result it announces are separate rows.
  const rows = (end: Till): Item[] => {
    const result = to(holds(end) ? 'committed' : 'mismatch');
    const early = p(askedObject(host));
    const first = early === label ? short : early.split(':')[0];
    const sum = holds(end) ? f.agreed : f.paid;
    const today = (outcome: string) => ({ outcome, day: 'today' });
    const earlier = (outcome: string) => ({ outcome, day: 'earlier' });
    const agents = (n: number, state: string): Cell => ({ text: other(host, n), href: at(locale, `D07-${host.id}-AGENTS/${state}`) });
    const canceled = (note?: string | false): Item[] => [
      { cells: ['14:21 EET', what.delivery, to('cancelled'), mark(d.delivery.acknowledged)], keys: today('result'), part: 'story' },
      { cells: ['14:21 EET', what.cancel, to('cancelled'), { text: x('Canceled, read back', 'Отменено, перечитано', 'Atcelts, nolasīts'), tone: 'held', note: note || undefined }], keys: today('result'), part: 'story' },
    ];
    const disputed = (outcome: Cell): Item => ({ cells: ['14:20 EET', what.dispute, [to('dispute-opened'), mono(RECORD[host.id].dispute)], outcome], keys: today('open'), part: 'story' });
    const refund = REFUND[host.id];
    const later: Item[] = {
      match: (): Item[] => [],
      paid: (): Item[] => [
        { cells: ['15:11 EET', what.paid, to('payment-confirmed'), { text: x('Paid, read back', 'Оплачен, перечитан', 'Apmaksāts, nolasīts'), tone: 'held' }], keys: today('result'), part: 'story' },
        { cells: ['15:10 EET', what.payment, to('payment-confirmed'), { text: x('Paid', 'Оплачен', 'Apmaksāts'), tone: 'held', note: testSum(locale, f.terms[3][1]) }], keys: today('result'), part: 'story' },
      ],
      cancelled: () => canceled(f.paid && x(`not returned yet: ${testSum(locale, f.paid)}`, `ещё не возвращено: ${testSum(locale, f.paid)}`, `vēl nav atmaksāts: ${testSum(locale, f.paid)}`)),
      refunded: (): Item[] => [
        { cells: ['14:27 EET', what.refundReceipt, [to('refunded'), ...(refund ? [mono(refund.receipt)] : [])], mark(d.delivery.acknowledged)], keys: today('result'), part: 'story' },
        { cells: ['14:27 EET', what.refunded, [to('refunded'), ...(refund ? [mono(refund.operation)] : [])], { text: d.stages.refunded.text, tone: d.stages.refunded.tone, note: testSum(locale, f.paid ?? '') }], keys: today('result'), part: 'story' },
        { cells: ['14:26 EET', what.refundApproved, to('refunded'), mark(d.action.approved)], keys: today('result'), part: 'story' },
        { cells: ['14:23 EET', what.refundAsked, to('refunded'), { text: x('Asked, no money moved', 'Запрошен, деньги не двигались', 'Pieprasīta, nauda nekustējās'), tone: 'open' }], keys: today('open'), part: 'story' },
        ...canceled(),
      ],
      accepted: (): Item[] => [
        { cells: ['14:22 EET', what.version, to('accepted'), mark(d.delivery.acknowledged)], keys: today('result'), part: 'story' },
        { cells: ['14:21 EET', what.accept, to('accepted'), accepted], keys: today('result'), part: 'story' },
      ],
      disputed: (): Item[] => [disputed({ text: x('Open, no answer yet', 'Открыт, ответа пока нет', 'Atvērts, atbildes vēl nav'), tone: 'open' })],
      answered: (): Item[] => [
        { cells: ['14:22 EET', what.version, to('dispute-answered'), mark(d.delivery.acknowledged)], keys: today('result'), part: 'story' },
        { cells: ['14:21 EET', what.answer, to('dispute-answered'), accepted], keys: today('result'), part: 'story' },
        disputed(x('Opened', 'Открыт', 'Atvērts')),
      ],
    }[end]();
    // The identifiers PactLatch gives the operation and its receipt stand beside the object, so a row can be found on both sides.
    const drafted: Item = { cells: [hm(DRAFTED(locale, host.id)), what.draft, first, { text: x('Draft, no effect', 'Черновик, эффекта нет', 'Melnraksts, ietekmes nav'), tone: 'open' }], keys: today('open'), part: 'story' };
    // The words of the page the row opens. At the forum the role lost one right and gained another on the day of the story.
    const moved = ROLE_CHANGED(locale, host.id);
    const changedRole: Item = {
      cells: [
        host.id === 'WP' ? hm(moved) : moved,
        what.role,
        { text: role, href: at(locale, `D07-${host.id}-AGENTS/role-changed`) },
        { text: host.id === 'WP' ? x('Differs both ways', 'Расходится в обе стороны', 'Atšķiras abos virzienos') : x('The site allows more than the owner', 'Сайт разрешает больше, чем владелец', 'Vietne atļauj vairāk nekā īpašnieks'), tone: 'open' },
      ],
      keys: host.id === 'WP' ? today('open') : earlier('open'),
      part: 'waits',
    };
    const connection: Item = { cells: [host.id === 'WP' ? '13:18 EET' : '13:58 EET', what.connection, host.site, { text: x('PactLatch answered', 'PactLatch ответил', 'PactLatch atbildēja'), tone: 'held' }], keys: today('result'), part: 'rest' };
    const waiting: Item = { cells: [hm(p(others.waits.since)), what.waits, agents(others.waits.n, 'moderation'), { text: x("Waits for the site's decision", 'Ждёт решения сайта', 'Gaida vietnes lēmumu'), tone: 'open' }], keys: today('open'), part: 'waits' };
    const old = (when: Three, whatWas: string, n: number, outcome: Cell): [Three, Item] => [when, { cells: [p(when), whatWas, mono(other(host, n)), outcome], keys: earlier('result'), part: 'rest' }];
    const blockedHere: Cell = { text: x('Blocked at this site', 'Заблокирован на этом сайте', 'Bloķēts šajā vietnē'), tone: 'over' };
    const was = others.active?.block;
    // The other kinds of entries this host has: blocks, a block lifted, a revocation, the registration of its agent.
    const past: [Three, Item][] = [
      ...(was ? [old(was.lifted, what.unblock, others.active!.n, { text: x('Active again', 'Снова активен', 'Atkal aktīvs'), tone: 'lit' }), old(was.set, what.block, others.active!.n, blockedHere)] : []),
      ...(others.gone ? [old(others.gone.at, what.revocation, others.gone.n, { text: x('Refusal verified', 'Отказ проверен', 'Atteikums pārbaudīts'), tone: 'held' })] : []),
      old(others.blocked.at, what.block, others.blocked.n, blockedHere),
      [host.agent.registered, { cells: [p(host.agent.registered), what.registration, mono(HOST_MEMBER[host.id]), { text: x('Local subject created', 'Создан местный субъект', 'Izveidots vietējais subjekts'), tone: 'held' }], keys: earlier('result'), part: 'rest' }],
    ];
    const moment = (three: Three) => Date.parse(three[0].replace(/ [A-Z]+$/, ''));
    return [
      ...later,
      ...(host.id === 'WHMCS' ? [{ cells: ['14:16 EET', what.foreign, x('Not shown', 'Не показан', 'Netiek rādīts'), { text: x('Refused, nothing changed', 'Отклонено, ничего не изменилось', 'Noraidīts, nekas nemainījās'), tone: 'over' }], keys: today('result'), part: 'rest' } satisfies Item] : []),
      { cells: [hm(d.at.acked), what.delivery, holds(end) ? [result, mono(RECORD[host.id].receipt)] : result, mark(d.delivery.acknowledged)], keys: today('result'), part: 'story' },
      ...(host.id === 'WHMCS' && holds(end)
        ? [{ cells: [hm(d.at.acked), what.delivery, [{ text: 'VPS-2', href: at(locale, 'D07-WHMCS-OP/renewed') }, mono(RENEWAL.receipt)], mark(d.delivery.acknowledged)], keys: today('result'), part: 'story' } satisfies Item]
        : []),
      ...(host.id === 'WHMCS' && holds(end)
        ? [{ cells: [hm(d.at.observed), what.renewal, [{ text: 'VPS-2', href: at(locale, 'D07-WHMCS-OP/renewed') }, mono(RENEWAL.operation), mono(RENEWAL.receipt)], { text: d.action.committed.text, tone: d.action.committed.tone, note: x('service period until 5 Feb 2027', 'срок услуги до 5 февраля 2027', 'pakalpojuma periods līdz 2027. gada 5. februārim') }], keys: today('result'), part: 'story' } satisfies Item]
        : []),
      { cells: [hm(d.at.observed), what.result, [result, mono(RECORD[host.id].operation)], { text: d.action.committed.text, tone: d.action.committed.tone, note: sum && testSum(locale, sum) }], keys: today('result'), part: 'story' },
      { cells: [hm(d.at.observed), what.check, result, mark(holds(end) ? d.check.match : d.check.mismatch)], keys: today('result'), part: 'story' },
      { cells: [hm(d.at.sent), what.callback, to('signal'), signal], keys: today('signal'), part: 'story' },
      { cells: [hm(d.at.sent), what.message, short, signal], keys: today('signal'), part: 'rest' },
      { cells: [hm(d.at.decided), what.decision, first, mark(d.action.approved)], keys: today('result'), part: 'story' },
      { cells: [`${others.late.at} EET`, what.revocation, agents(others.late.n, 'revocation-overdue'), { text: x('Not confirmed in 30 seconds', 'Не подтверждён за 30 секунд', 'Nav apstiprināts 30 sekundēs'), tone: 'alert' }], keys: today('open'), part: 'waits' },
      ...(host.id === 'WP' ? [changedRole, drafted, waiting, connection] : [drafted, connection, waiting, changedRole]),
      ...past.sort(([a], [b]) => moment(b) - moment(a)).map(([, item]) => item),
    ];
  };
  const table = (end: Till): Block => ({ kind: 'table', caption: x(`Journal entries, newest first. Times without a date: ${day}`, `Записи журнала, сначала новые. Время без даты: ${day}`, `Žurnāla ieraksti, jaunākie vispirms. Laiks bez datuma: ${day}`), head, rows: rows(end) });
  // The journal leads with what happened: the object, how it ended and the way there; then what waits for this site; every other entry is folded.
  const told = (end: Till, lead: string, acts: AppSpec['acts']): AppSpec => {
    const all = rows(end);
    const of = (part: Item['part']) => all.filter((item) => item.part === part);
    const list = (cell: Cell | Cell[]): Cell[] => (Array.isArray(cell) ? cell : [cell]);
    const words = (cell: Cell | Cell[]) => list(cell).map((each) => (typeof each === 'string' ? each : [each.text, each.note].filter(Boolean).join(', '))).join('. ');
    const codes = (cell: Cell | Cell[]) => list(cell).flatMap((each) => (typeof each !== 'string' && each.code ? [each.text] : []));
    const facts = (items: Item[]): [string, Cell | Cell[]][] =>
      items.map(({ cells: [time, name, object, outcome], keys }) => [words(name), [...list(object), ...list(outcome), keys?.day === 'today' ? `${day}, ${words(time)}` : words(time)]]);
    const after = followed[end];
    return {
      title,
      lead,
      marks: [[d.axes.check, mark(holds(end) ? d.check.match : d.check.mismatch)], ...(after ? ([[x('After it', 'После неё', 'Pēc tās'), after]] as [string, Cell][]) : [])],
      frame,
      actsAt: 'head',
      blocks: [
        {
          kind: 'facts',
          rows: [
            [head[2], to(RESULT[end])],
            [x('Operation ID', 'Идентификатор операции', 'Darbības ID'), mono(RECORD[host.id].operation)],
            ...(holds(end) ? ([[x('Receipt ID', 'Номер квитанции', 'Kvīts ID'), mono(RECORD[host.id].receipt)]] as [string, Cell][]) : []),
          ],
        },
        { kind: 'head', text: x(`How it went on ${day}`, `Как это было ${day}`, `Kā tas notika ${day}`) },
        { kind: 'history', items: of('story').reverse().map(({ cells: [time, name, object, outcome] }) => ({ time: words(time), who: words(name), what: [words(outcome), ...codes(object)].join('. ') })) },
        { kind: 'head', text: x('Waits for this site', 'Ждёт этого сайта', 'Gaida šo vietni') },
        { kind: 'facts', rows: facts(of('waits')) },
        { kind: 'facts', fold: x('Every other entry', 'Все остальные записи', 'Visi pārējie ieraksti'), rows: facts(of('rest')) },
      ],
      acts,
    };
  };
  // The journal after a stored object differed and the difference was closed.
  const closed = (end: Till, lead: string): AppSpec => told(end, lead, { open: { text: x('Open the result', 'Открыть результат', 'Atvērt rezultātu'), kind: 'quiet' } });
  const states: Record<string, () => AppSpec> = {
    'entries-cancelled': () =>
      closed(
        'cancelled',
        x(
          `${label} was stored with a difference and canceled at 14:21 EET. Every entry stays.`,
          `${label}: сохранено с расхождением и отменено в 14:21 EET. Все записи остаются.`,
          `${label}: saglabāts ar atšķirību un atcelts plkst. 14:21 EET. Visi ieraksti paliek.`,
        ),
      ),
    'entries-refunded': () =>
      closed(
        'refunded',
        x(
          `${label} was canceled at 14:21 EET, and its test payment was returned at 14:27 EET. Every entry stays.`,
          `${label}: отменён в 14:21 EET, тестовый платёж возвращён в 14:27 EET. Все записи остаются.`,
          `${label}: atcelts plkst. 14:21 EET, testa maksājums atmaksāts plkst. 14:27 EET. Visi ieraksti paliek.`,
        ),
      ),
    'entries-accepted': () =>
      closed(
        'accepted',
        x(
          `${label} was stored with a difference, and the agent's owner accepted it at 14:21 EET. The check still says that it differs.`,
          `${label}: сохранено с расхождением, владелец агента принял его в 14:21 EET. Проверка по-прежнему говорит о расхождении.`,
          `${label}: saglabāts ar atšķirību, aģenta īpašnieks to pieņēma plkst. 14:21 EET. Pārbaude joprojām rāda atšķirību.`,
        ),
      ),
    'entries-disputed': () =>
      told(
        'disputed',
        x(
          `${label} was stored with a difference, and ${staff} opened a dispute at 14:20 EET. The owner has not answered yet.`,
          `${label}: сохранено с расхождением, ${staff} открыл спор в 14:20 EET. Владелец ещё не ответил.`,
          `${label}: saglabāts ar atšķirību, ${staff} atvēra strīdu plkst. 14:20 EET. Īpašnieks vēl nav atbildējis.`,
        ),
        { open: { text: x('Open the dispute', 'Открыть спор', 'Atvērt strīdu'), kind: 'quiet' } },
      ),
    'entries-answered': () =>
      closed(
        'answered',
        x(
          `The dispute about ${label} was opened at 14:20 EET and answered at 14:21 EET: the owner accepts what is stored.`,
          `${label}: спор открыт в 14:20 EET, ответ пришёл в 14:21 EET. Владелец принимает сохранённое.`,
          `${label}: strīds atvērts plkst. 14:20 EET, atbilde saņemta plkst. 14:21 EET. Īpašnieks pieņem saglabāto.`,
        ),
      ),
    'entries-paid': () =>
      closed(
        'paid',
        x(
          `${label} was paid at 15:10 EET. The service had been renewed at 14:13 EET, while the invoice was still open.`,
          `${label}: оплачен в 15:10 EET. Услуга продлена раньше, в 14:13 EET, когда счёт ещё был открыт.`,
          `${label}: apmaksāts plkst. 15:10 EET. Pakalpojums pagarināts agrāk, plkst. 14:13 EET, kad rēķins vēl bija atvērts.`,
        ),
      ),
    entries: () =>
      told(
        'match',
        x(
          `${label} was read back at ${hm(d.at.observed)}, and what is stored matches what was agreed.`,
          `${label}: в ${hm(d.at.observed)} сохранённое перечитано и совпадает с согласованным.`,
          `${label}: plkst. ${hm(d.at.observed)} saglabātais nolasīts un sakrīt ar saskaņoto.`,
        ),
        { open: { text: x('Open the draft', 'Открыть черновик', 'Atvērt melnrakstu'), kind: 'quiet' }, filter: { text: x('Filter the journal', 'Фильтровать журнал', 'Filtrēt žurnālu'), kind: 'quiet' } },
      ),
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
          table('match'),
        ],
      };
    },
    'error-entry': () => ({
      title: x(`Check of the ${one} failed`, `Проверка ${gen} не выполнена`, `${cap(gen)} pārbaude neizdevās`),
      lead: x(
        `${label}: the read of the stored state failed, so the outcome is not known. The read changes nothing, and the command is not sent again.`,
        `${label}: чтение сохранённого состояния не удалось, поэтому исход неизвестен. Чтение ничего не меняет, команда повторно не отправляется.`,
        `${label}: saglabātā stāvokļa nolasīšana neizdevās, tāpēc iznākums nav zināms. Lasījums neko nemaina, un komanda netiek sūtīta atkārtoti.`,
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
            [x('Reason', 'Причина', 'Iemesls'), x(`No answer to the read came from ${host.domain}`, `Ответа на чтение от ${host.domain} не было`, `Atbildes uz lasījumu no ${host.domain} nebija`)],
            [x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'), { text: trace(w.pair), code: true }],
            [x('Changed by the read', 'Изменено чтением', 'Lasījums mainīja'), x('Nothing', 'Ничего', 'Nekas')],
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
      acts: { operations: x('Open operations', 'Открыть операции', 'Atvērt darbības') },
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
