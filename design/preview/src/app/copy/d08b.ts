// D08, the channels that have no screen: the printed receipt, what an agent tells a person, and the terminal.
// Every name, key, path and moment is fictional. State words come from deal.ts, so a channel says a state as the screen does.
import { NOW, SITES, agent, airline, money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import { at } from '../wire';
import { PEOPLE, when } from './common';
import { IDS, ITEMS, deal, mark, plain, type State } from './deal';

type Line = string | { text: string; mark: 'alert' | 'muted' | 'strong' };
type Rows = [string, Cell | Cell[]][];
type Part = { title: string; status: Cell; by?: string; rows?: Rows; note?: string };

const LINK = 'https://pactlatch.example/l/lnk_8q2v5n';
const CLAIM = 'https://pactlatch.example/agents/claim';
const CODE = 'K7QF-2M9X';
const ISSUER = 'pactlatch.example';
const VERIFY = 'pactlatch verify --receipt receipt.json --trust trust.json';
const REVOCATION = 'rev_8d4s1k';
const PLAN = 'pactlatch migrate apply --plan ./migrate/plan.json';
// What the airline's own record shows in the mismatch scene, in minor units of EUR.
const CHARGED = 21300;

const code = (text: string): Cell => ({ text, code: true });
const warn = (text: string): Line => ({ text, mark: 'alert' });
// Columns padded to the widest cell, as a tool prints them. alerts: the rows a person must act on. Every line stays within 78 characters.
const cols = (rows: string[][], alerts: number[] = []): Line[] => {
  const wide = rows[0].map((_, i) => Math.max(...rows.map((row) => row[i].length)));
  return rows.map((row, n) => {
    const text = row.map((cell, i) => (i < row.length - 1 ? cell.padEnd(wide[i] + 2) : cell)).join('');
    return alerts.includes(n) ? warn(text) : text;
  });
};
// Printed by the serializer, so the output is valid JSON and nothing else.
const json = (value: unknown): Line[] => JSON.stringify(value, null, 2).split('\n');
const moment = (locale: Locale, time: string) => say3(locale)(`29 Dec 2026, ${time} EET`, `29 декабря 2026, ${time} EET`, `2026. gada 29. decembrī, ${time} EET`);

const words = (locale: Locale) => {
  const x = say3(locale);
  return {
    means: {
      0: x('Expected result', 'Ожидаемый результат', 'Gaidītais rezultāts'),
      2: x('Invalid input', 'Неверный ввод', 'Nederīga ievade'),
      3: x('Mismatch or refusal', 'Расхождение или отказ', 'Neatbilstība vai atteikums'),
      4: x('Not enough data', 'Недостаточно данных', 'Nepietiek datu'),
      5: x('Temporary failure', 'Временный сбой', 'Īslaicīga kļūme'),
    } as Record<number, string>,
    next: x('Next:', 'Дальше:', 'Tālāk:'),
    code: x('Code', 'Код', 'Kods'),
    operation: x('Operation', 'Операция', 'Operācija'),
    receipt: x('Receipt', 'Квитанция', 'Kvīts'),
    issuer: x('Issuer', 'Издающий узел', 'Izdevējmezgls'),
    issued: x('Issued', 'Выпущена', 'Izdota'),
    key: x('Key', 'Ключ', 'Atslēga'),
    effect: x('Effect', 'Эффект', 'Ietekme'),
    trust: x('Trust set', 'Доверенный набор', 'Uzticamības kopa'),
    fresh: x('Freshness limit', 'Предел свежести', 'Svaiguma robeža'),
    network: x('Network', 'Сеть', 'Tīkls'),
    unused: x('not used', 'не использовалась', 'netika izmantots'),
    report: x('Report', 'Отчёт', 'Pārskats'),
    environment: x('Environment', 'Среда', 'Vide'),
    expected: x('Expected', 'Ожидалось', 'Gaidīts'),
    observed: x('Observed', 'Получено', 'Novērots'),
    result: x('Result', 'Результат', 'Rezultāts'),
    writes: x('Writes', 'Записи', 'Ieraksti'),
    nothing: x('nothing', 'ничего', 'nekas'),
    sandbox: x('Sandbox', 'Песочница', 'Smilškaste'),
    amount: x('Amount', 'Сумма', 'Summa'),
    charged: x('Charged', 'Списано', 'Iekasēts'),
  };
};

// The printed page. It carries the four parts and the words of the screen, the full identifiers, and how to verify it without the network.
const print: AppBuild = (state, locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const t = words(locale);
  const name = d.recipient.name;
  const charged = money(CHARGED, locale);
  const total = ITEMS.flight + ITEMS.hotel + ITEMS.book;
  const done = ITEMS.hotel + ITEMS.book;
  const offline = x('Verify offline', 'Проверка без сети', 'Pārbaude bez tīkla');
  const l = {
    receipt: x('Receipt', 'Квитанция', 'Kvīts'),
    byPact: x('Recorded by PactLatch', 'Записано PactLatch', 'Reģistrējis PactLatch'),
    byAirline: x(`Read back from the record of ${name}`, `Перечитано из записи ${name}`, `Nolasīts no ${name} ieraksta`),
    byDelivery: x(`To ${d.recipient.name}, the audience of this receipt`, `Для ${d.recipient.name}, адресата этой квитанции`, `${d.recipient.name}, šīs kvīts adresātam`),
    decided: x('Decided', 'Решено', 'Izlemts'),
    decidedBy: x('Decided by', 'Кто решил', 'Kas izlēma'),
    booking: x('Booking reference', 'Номер брони', 'Rezervācijas numurs'),
    observed: x('Observed', 'Наблюдение', 'Novērots'),
    request: x(`Request at ${name}`, `Запрос в ${name}`, `Pieprasījums ${name}`),
    when: x('When', 'Когда', 'Kad'),
    madeOf: x(`fare ${money(NOW.fare, locale)}, fee ${money(NOW.fee, locale)}`, `тариф ${money(NOW.fare, locale)}, сбор ${money(NOW.fee, locale)}`, `tarifs ${money(NOW.fare, locale)}, nodeva ${money(NOW.fee, locale)}`),
    notCharged: x('not charged', 'не списано', 'nav iekasēts'),
  };
  const hidden: Cell = { text: x('Hidden in this copy', 'Скрыто в этой копии', 'Paslēpts šajā kopijā'), withheld: true };
  const back = (pair: string) => [{ text: x('Back to the receipt', 'Вернуться к квитанции', 'Atpakaļ pie kvīts'), href: at(locale, pair), kind: 'quiet' as const }];
  const part = (title: string, of: State, by?: string, rows?: Rows, note?: string): Part => ({ title, status: mark(of), by, rows, note });
  const delivered = part(d.axes.delivery, d.delivery.acknowledged, l.byDelivery, [[l.when, d.at.acked]]);
  const four = (action: Part, check: Part, delivery: Part = delivered, group: Part = part(d.axes.group, d.group.none)): Block => ({ kind: 'parts', items: [action, check, delivery, group] });
  const facts = (amount: Cell | Cell[], signature: State): Block => ({
    kind: 'facts',
    rows: [
      [t.operation, code(IDS.operation)],
      [d.c.labels.recipient, [name, code(d.recipient.domain)]],
      [t.amount, amount],
      [t.issuer, code(ISSUER)],
      [t.key, code(IDS.key)],
      [d.axes.signature, mark(signature)],
    ],
  });
  const sheet = (title: string, pages: Block[][], id = IDS.receipt, issued = d.at.acked, foot = `${offline}: ${VERIFY}`): Block => ({ kind: 'sheet', title, id, issued, foot, pages });
  const head = [x('Item', 'Позиция', 'Pozīcija'), x('Service', 'Сервис', 'Pakalpojums'), x('Status', 'Статус', 'Statuss'), t.amount];
  const item = (text: string, site: string, of: State, minor: number, note?: string): { cells: Cell[] } => ({ cells: [text, site, mark(of), note ? { text: money(minor, locale), note } : money(minor, locale)] });
  const fee = (text: string, minor: number): { cells: Cell[] } => ({ cells: [text, '', '', money(minor, locale)] });
  // The same row closes the table on every page.
  const totals = { cells: [x('Total charged', 'Итого списано', 'Kopā iekasēts'), x('2 of 3 items', '2 из 3 позиций', '2 no 3 pozīcijām'), mark(d.group.partial), money(done, locale)] };
  const states: Record<string, () => AppSpec> = {
    effect: () => ({
      title: x('Printed receipt: effect confirmed', 'Печатная квитанция: эффект подтверждён', 'Drukāta kvīts: ietekme apstiprināta'),
      bare: true,
      blocks: [
        sheet(l.receipt, [
          [
            four(
              part(d.axes.action, d.action.committed, l.byPact, [
                [d.c.labels.flight, d.route],
                [l.decided, `${PEOPLE.owner}, ${d.at.decided}`],
                [l.booking, code(IDS.booking)],
              ]),
              part(d.axes.check, d.check.match, l.byAirline, [
                [l.observed, d.at.observed],
                [t.charged, d.now],
                [l.request, code(IDS.request)],
              ]),
            ),
            facts({ text: d.now, note: l.madeOf }, d.signature.signed),
          ],
        ]),
      ],
      extra: back('D01-RECEIPT/effect-match'),
    }),
    refusal: () => ({
      title: x('Printed receipt of a refusal', 'Печатная квитанция об отказе', 'Drukāta atteikuma kvīts'),
      bare: true,
      blocks: [
        sheet(x('Receipt of a refusal', 'Квитанция об отказе', 'Atteikuma kvīts'), [
          [
            four(
              part(
                d.axes.action,
                d.action.denied,
                l.byPact,
                [
                  [d.c.labels.flight, d.route],
                  [l.decided, `${PEOPLE.owner}, ${d.at.decided}`],
                ],
                x(`The refusal is final. Nothing was sent to ${name} and nothing was charged.`, `Отказ окончательный. В ${name} ничего не отправлено, и ничего не списано.`, `Atteikums ir galīgs. Uz ${name} nekas nav nosūtīts, un nekas nav iekasēts.`),
              ),
              part(d.axes.check, d.check.none, undefined, undefined, x('No command was sent, so there is no effect to check.', 'Команда не отправлялась, поэтому проверять нечего.', 'Komanda netika nosūtīta, tāpēc nav ko pārbaudīt.')),
              part(d.axes.delivery, d.delivery.acknowledged, l.byDelivery, [[l.when, d.at.acked]], x(`${agent.name} was told that you refused.`, `${agent.name} сообщено, что вы отказали.`, `${agent.name} ir paziņots, ka jūs atteicāt.`)),
            ),
            facts({ text: d.now, note: x('offered, not charged', 'предложено, не списано', 'piedāvāts, nav iekasēts') }, d.signature.signed),
          ],
        ]),
      ],
      extra: back('D01-RECEIPT/refusal'),
    }),
    mismatch: () => ({
      title: x('Printed receipt: effect with a mismatch', 'Печатная квитанция: эффект с расхождением', 'Drukāta kvīts: ietekme ar neatbilstību'),
      bare: true,
      blocks: [
        sheet(l.receipt, [
          [
            four(
              part(
                d.axes.action,
                d.action.committed,
                l.byPact,
                [
                  [d.c.labels.flight, d.route],
                  [l.decided, `${PEOPLE.owner}, ${d.at.decided}`],
                  [l.booking, code(IDS.booking)],
                ],
                x('The booking happened. It is never run again.', 'Бронирование состоялось. Повторно оно не запускается.', 'Rezervācija ir notikusi. Atkārtoti tā netiek palaista.'),
              ),
              part(
                d.axes.check,
                d.check.mismatch,
                l.byAirline,
                [
                  [d.c.labels.agreed, d.now],
                  [t.charged, charged],
                  [d.c.labels.difference, money(CHARGED - NOW.total, locale, true)],
                  [l.observed, d.at.observed],
                  [l.request, code(IDS.request)],
                ],
                x('An incident is open. A dispute is started from this receipt in the cabinet.', 'Открыт инцидент. Спор начинается с этой квитанции в кабинете.', 'Ir atvērts incidents. Strīdu sāk no šīs kvīts kabinetā.'),
              ),
            ),
            facts({ text: charged, note: x(`agreed ${d.now}`, `согласовано ${d.now}`, `saskaņots ${d.now}`) }, d.signature.signed),
          ],
        ]),
      ],
      extra: back('D01-RECEIPT/mismatch'),
    }),
    masked: () => ({
      title: x('Printed receipt, masked copy', 'Печатная квитанция, маскированная копия', 'Drukāta kvīts, maskēta kopija'),
      bare: true,
      blocks: [
        sheet(x('Receipt, masked copy', 'Квитанция, маскированная копия', 'Kvīts, maskēta kopija'), [
          [
            {
              kind: 'notice',
              title: x('What this copy hides', 'Что скрыто в этой копии', 'Kas šajā kopijā ir paslēpts'),
              text: x(
                `The amount, the booking reference, the request number at ${name} and the name of the person. The four states, the times and the signature are complete. The original receipt is unchanged.`,
                `Сумма, номер брони, номер запроса в ${name} и имя человека. Четыре состояния, время и подпись приведены полностью. Исходная квитанция не изменена.`,
                `Summa, rezervācijas numurs, pieprasījuma numurs ${name} un personas vārds. Četri stāvokļi, laiki un paraksts ir pilnīgi. Sākotnējā kvīts nav mainīta.`,
              ),
            },
            four(
              part(d.axes.action, d.action.committed, l.byPact, [
                [d.c.labels.flight, d.route],
                [l.decidedBy, hidden],
                [l.decided, d.at.decided],
                [l.booking, hidden],
              ]),
              part(d.axes.check, d.check.match, l.byAirline, [
                [l.observed, d.at.observed],
                [t.charged, hidden],
                [l.request, hidden],
              ]),
            ),
            facts(hidden, d.signature.masked),
          ],
        ]),
      ],
      extra: back('D01-RECEIPT/masked'),
    }),
    extremes: () => ({
      title: x('Printed receipt, extreme values', 'Печатная квитанция, крайние значения', 'Drukāta kvīts, galējās vērtības'),
      bare: true,
      blocks: [
        sheet(l.receipt, [
          [
            {
              kind: 'text',
              sim: true,
              text: x(
                'Demonstration values: the longest identifier and a seven-digit amount. Nothing is shortened and nothing is rounded.',
                'Демонстрационные значения: самый длинный идентификатор и семизначная сумма. Ничего не сокращено и не округлено.',
                'Demonstrācijas vērtības: garākais identifikators un septiņciparu summa. Nekas nav saīsināts un nekas nav noapaļots.',
              ),
            },
            {
              kind: 'facts',
              rows: [
                [t.operation, code(IDS.long)],
                [d.c.labels.recipient, [name, code(d.recipient.domain)]],
                [t.amount, x('1\u00a0234\u00a0567.89\u00a0EUR', '1\u00a0234\u00a0567,89\u00a0EUR', '1\u00a0234\u00a0567,89\u00a0EUR')],
                [x('Issued, Riga time', 'Выпущена, время Риги', 'Izdota, Rīgas laiks'), d.at.acked],
                [x('Issued, UTC', 'Выпущена, UTC', 'Izdota, UTC'), d.at.utc],
                [t.issuer, code(ISSUER)],
                [t.key, code(IDS.key)],
                [d.axes.signature, mark(d.signature.signed)],
              ],
            },
            four(part(d.axes.action, d.action.committed, l.byPact), part(d.axes.check, d.check.match, l.byAirline), part(d.axes.delivery, d.delivery.acknowledged, l.byDelivery)),
          ],
        ]),
      ],
    }),
    'multi-page': () => ({
      title: x('Printed receipt of a group', 'Печатная квитанция группы', 'Drukāta grupas kvīts'),
      bare: true,
      blocks: [
        sheet(
          x('Receipt of a group', 'Квитанция группы', 'Grupas kvīts'),
          [
            [
              {
                kind: 'facts',
                rows: [
                  [d.axes.group, [code(IDS.group), mark(d.group.partial)]],
                  [x('Mode', 'Режим', 'Režīms'), x('Partial: you agreed that a part may be done', 'Частичный: вы согласились, что выполнена может быть часть', 'Daļējs: jūs piekritāt, ka var tikt izpildīta daļa')],
                  [x('Agreed for the group', 'Согласовано для группы', 'Saskaņots grupai'), money(total, locale)],
                  [t.charged, money(done, locale)],
                  [x('Not charged', 'Не списано', 'Nav iekasēts'), { text: money(ITEMS.flight, locale), note: d.items.flight }],
                  [t.issuer, code(ISSUER)],
                  [t.key, code(IDS.key)],
                  [d.axes.signature, mark(d.signature.signed)],
                ],
              },
              {
                kind: 'table',
                caption: x('Items of the group, part 1 of 2', 'Позиции группы, часть 1 из 2', 'Grupas pozīcijas, 1. daļa no 2'),
                head,
                num: [3],
                rows: [
                  item(d.items.flight, name, d.action.review, ITEMS.flight, l.notCharged),
                  fee(d.c.terms.fare, NOW.fare),
                  fee(d.c.terms.fee, NOW.fee),
                  item(d.items.hotel, d.hotel.name, d.action.committed, ITEMS.hotel),
                  fee(x('Room, 3 nights', 'Номер, 3 ночи', 'Numurs, 3 naktis'), 28500),
                  fee(x('City tax', 'Городской налог', 'Pilsētas nodeva'), 1400),
                  totals,
                ],
              },
            ],
            [
              {
                kind: 'text',
                text: x(
                  'The airline raised its fee before anything was sent, so the flight waits for a decision of its own. The group is never run again as a whole.',
                  'Авиакомпания повысила сбор до отправки, поэтому рейс ждёт отдельного решения. Группа никогда не запускается заново целиком.',
                  'Aviokompānija paaugstināja maksu, pirms kaut kas tika nosūtīts, tāpēc lidojums gaida atsevišķu lēmumu. Grupa nekad netiek palaista no jauna visa.',
                ),
              },
              {
                kind: 'table',
                caption: x('Items of the group, part 2 of 2', 'Позиции группы, часть 2 из 2', 'Grupas pozīcijas, 2. daļa no 2'),
                head,
                num: [3],
                rows: [item(d.items.book, d.shop.name, d.action.committed, ITEMS.book), fee(x('Guidebook', 'Путеводитель', 'Ceļvedis'), 1400), fee(x('Postage', 'Пересылка', 'Sūtīšana'), 450), totals],
              },
            ],
          ],
          IDS.group,
          d.at.issued,
        ),
      ],
    }),
    'dispute-packet': () => ({
      title: x('Printed dispute packet', 'Печатное досье спора', 'Drukāta strīda pakete'),
      bare: true,
      blocks: [
        sheet(
          x('Dispute packet', 'Досье спора', 'Strīda pakete'),
          [
            [
              {
                kind: 'facts',
                rows: [
                  [d.c.labels.recipient, [name, code(d.recipient.domain)]],
                  [x('Purpose', 'Цель', 'Mērķis'), [x(`Dispute about the charge: ${charged} against ${d.now} agreed`, `Спор о списании: ${charged} при согласованных ${d.now}`, `Strīds par maksājumu: ${charged}, saskaņots ${d.now}`), code(IDS.dispute)]],
                  [t.operation, code(IDS.operation)],
                  [x('Download open until', 'Выгрузка доступна до', 'Lejupielāde pieejama līdz'), x('30 Dec 2026, 15:30 EET', '30 декабря 2026, 15:30 EET', '2026. gada 30. decembrim, 15:30 EET')],
                  [x('Left out', 'Исключено', 'Izslēgts'), x('Other services, other clients, personal contacts', 'Другие сервисы, другие клиенты, личные контакты', 'Citi pakalpojumi, citi klienti, personīgā kontaktinformācija')],
                ],
              },
              {
                kind: 'table',
                caption: x('7 claims included', 'Включено 7 утверждений', 'Iekļauti 7 apgalvojumi'),
                head: [x('Claim', 'Утверждение', 'Apgalvojums'), x('Stated by', 'Кто утверждает', 'Kas apgalvo'), x('Content', 'Содержание', 'Saturs')],
                rows: [
                  { cells: [x('Authority at that moment', 'Полномочие на тот момент', 'Pilnvara tajā brīdī'), 'PactLatch', x(`Standing grant: flights up to ${money(airline.limit, locale)}`, `Поручение: перелёты до ${money(airline.limit, locale)}`, `Pilnvarojums: lidojumi līdz ${money(airline.limit, locale)}`)] },
                  { cells: [x('Revision of the terms', 'Версия условий', 'Noteikumu versija'), name, x(`Revision 2, ${d.now}`, `Версия условий 2, ${d.now}`, `Noteikumu versija 2, ${d.now}`)] },
                  { cells: [x('Consent', 'Согласие', 'Piekrišana'), x(`The owner of ${d.recipient.local}`, `Владелец ${d.recipient.local}`, `${d.recipient.local} īpašnieks`), d.at.decided] },
                  { cells: [x('Claim of the executor', 'Утверждение исполнителя', 'Izpildītāja apgalvojums'), name, code(IDS.request)] },
                  { cells: [x('Observed facts', 'Факты наблюдателя', 'Novērotie fakti'), 'PactLatch', `${charged}, ${d.at.observed}`] },
                  { cells: [t.receipt, 'PactLatch', code(IDS.receipt)] },
                  { cells: [x('Acknowledgement', 'Подтверждение приёма', 'Saņemšanas apstiprinājums'), d.recipient.name, d.at.acked] },
                ],
              },
            ],
            [
              {
                kind: 'parts',
                items: [
                  {
                    title: x('Integrity', 'Целостность', 'Integritāte'),
                    status: { text: x('Intact', 'Не нарушена', 'Nav bojāta'), tone: 'held' },
                    note: x('Every included claim matches its digest in manifest.json.', 'Каждое включённое утверждение совпадает со своим дайджестом в manifest.json.', 'Katrs iekļautais apgalvojums atbilst savam jaucējkodam failā manifest.json.'),
                  },
                  {
                    title: x('Trust in the source', 'Доверие к источнику', 'Uzticēšanās avotam'),
                    status: { text: x('Issuer key is in the trust set', 'Ключ издающего узла есть в доверенном наборе', 'Izdevējmezgla atslēga ir uzticamības kopā'), tone: 'held' },
                    rows: [
                      [t.issuer, code(ISSUER)],
                      [t.key, code(IDS.key)],
                    ],
                    note: x(
                      'Whoever verifies chooses the trusted keys. A key that comes inside the packet is not trusted on its own.',
                      'Доверенные ключи выбирает тот, кто проверяет. Ключ, пришедший внутри досье, сам по себе не считается доверенным.',
                      'Uzticamās atslēgas izvēlas tas, kurš pārbauda. Atslēga, kas atnāk paketē, pati par sevi nav uzticama.',
                    ),
                  },
                  {
                    title: x('Completeness', 'Полнота', 'Pilnīgums'),
                    status: { text: x('Incomplete: 1 original not available', 'Неполное: 1 оригинал недоступен', 'Nepilnīgs: 1 oriģināls nav pieejams'), tone: 'alert' },
                    note: x(
                      `The payment record of ${name} stays with ${name}. It is named here and is not called independently verified.`,
                      `Платёжная запись ${name} остаётся у ${name}. Здесь она названа, но не объявлена независимо проверенной.`,
                      `${name} maksājuma ieraksts paliek pie ${name}. Šeit tas ir nosaukts, bet nav saukts par neatkarīgi pārbaudītu.`,
                    ),
                  },
                  {
                    title: x('Freshness', 'Свежесть', 'Svaigums'),
                    status: { text: x(`Facts as of ${d.at.observed}`, `Факты на ${d.at.observed}`, `Fakti uz ${d.at.observed}`), tone: 'open' },
                    note: x('Later events, such as a correction or a refund, are not known from this page.', 'Более поздние события, например исправление или возврат, по этой странице неизвестны.', 'Vēlāki notikumi, piemēram, labojums vai atmaksa, no šīs lapas nav zināmi.'),
                  },
                  {
                    title: t.result,
                    status: mark(d.check.mismatch),
                    rows: [
                      [d.axes.action, mark(d.action.committed)],
                      [d.c.labels.agreed, d.now],
                      [t.charged, charged],
                    ],
                  },
                ],
              },
              {
                kind: 'notice',
                title: x('This copy cannot be recalled', 'Эту копию нельзя отозвать', 'Šo kopiju nevar atsaukt'),
                text: x(
                  `Withdrawing the packet stops further downloads. A copy that is already printed or downloaded stays with its holder. History at other services is not included: the packet covers one operation at ${name}.`,
                  `Отзыв досье прекращает дальнейшую выдачу. Уже напечатанная или скачанная копия остаётся у того, кто её получил. История на других сервисах не включена: досье охватывает одну операцию в ${name}.`,
                  `Paketes atsaukšana pārtrauc turpmāku izsniegšanu. Jau izdrukāta vai lejupielādēta kopija paliek pie tās turētāja. Vēsture citos pakalpojumos nav iekļauta: pakete aptver vienu operāciju ${name}.`,
                ),
              },
            ],
          ],
          IDS.packet,
          moment(locale, '15:30'),
          `${offline}: pactlatch verify --packet packet.zip --trust trust.json`,
        ),
      ],
    }),
  };
  return states[state]?.();
};

// One message of the agent: what it is, when a person meets it, the text, then the stable code apart from the words.
// link: the label of the `open` action, or true when the text carries an address and the inventory gives no action.
const says = (locale: Locale) => {
  const x = say3(locale);
  return (title: string, lead: string, codes: string[], lines: string[], link?: string | true): AppSpec => ({
    title,
    lead,
    blocks: [
      { kind: 'msg', from: agent.name, lines },
      {
        kind: 'facts',
        rows: [
          [x('Stable code', 'Стабильный код', 'Stabils kods'), codes.map(code)],
          [x('Link in the message', 'Ссылка в сообщении', 'Saite ziņā'), link ? x('One, to the protected form', 'Одна, на защищённую форму', 'Viena, uz aizsargāto veidlapu') : x('None', 'Нет', 'Nav')],
        ],
      },
    ],
    ...(typeof link === 'string' ? { acts: { open: link } } : {}),
  });
};

// What Atlas tells Alex about the flight. Plain text, at most 72 characters a line. The agent never decides and never repeats a lost request.
const message: AppBuild = (state, locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const said = says(locale);
  const name = d.recipient.name;
  const charged = money(CHARGED, locale);
  const limit = money(airline.limit, locale);
  const about = `${d.what}: ${name}, ${d.now}.`;
  const short = `${d.what}: ${name}.`;
  const is = (axis: string, of: State) => `${axis}: ${plain(of)}`;
  const by = `${d.c.labels.decideBy}: ${d.at.decideBy}`;
  const open = x('Open the form', 'Открыть форму', 'Atvērt veidlapu');
  const nothing = x('Nothing is booked or charged.', 'Ничего не забронировано и не списано.', 'Nekas nav rezervēts un iekasēts.');
  const reread = x('You can read the status again in your PactLatch cabinet.', 'Статус можно перечитать в кабинете PactLatch.', 'Statusu varat nolasīt vēlreiz PactLatch kabinetā.');
  const idle = x('You do not need to do anything.', 'От вас ничего не требуется.', 'Jums nekas nav jādara.');
  const states: Record<string, () => AppSpec> = {
    'needs-decision': () =>
      said(
        x('Agent asks for your decision', 'Агент просит вашего решения', 'Aģents lūdz jūsu lēmumu'),
        x('Atlas writes this where it talks to Alex, when a booking needs a person.', 'Atlas пишет это там, где общается с Алексом, когда бронированию нужен человек.', 'Atlas to raksta tur, kur sarunājas ar Aleksu, kad rezervācijai vajadzīgs cilvēks.'),
        [d.action.awaiting_approval.code],
        [
          about,
          is(d.axes.action, d.action.awaiting_approval),
          x('I cannot decide for you. Nothing is booked or charged yet.', 'Я не могу решить за вас. Пока ничего не забронировано и не списано.', 'Es nevaru izlemt jūsu vietā. Vēl nekas nav rezervēts un iekasēts.'),
          by,
          x('Open the PactLatch form and decide there:', 'Откройте форму PactLatch и решите там:', 'Atveriet PactLatch veidlapu un izlemiet tur:'),
          LINK,
        ],
        open,
      ),
    waiting: () =>
      said(
        x('Agent is still waiting', 'Агент всё ещё ждёт', 'Aģents joprojām gaida'),
        x('Shown when the person asks the agent how the booking is going.', 'Показывается, когда человек спрашивает агента, как идёт бронирование.', 'Rāda, kad cilvēks jautā aģentam, kā veicas ar rezervāciju.'),
        [d.action.awaiting_approval.code],
        [
          about,
          is(d.axes.action, d.action.awaiting_approval),
          x('I am still waiting for your decision.', 'Я всё ещё жду вашего решения.', 'Es joprojām gaidu jūsu lēmumu.'),
          nothing,
          by,
          x('You decide in your PactLatch cabinet, not in this chat.', 'Решение принимается в кабинете PactLatch, а не в этом чате.', 'Lēmumu pieņemat PactLatch kabinetā, nevis šajā sarunā.'),
        ],
      ),
    'attempt-rejected': () =>
      said(
        x('Agent could not approve itself', 'Агент не смог одобрить сам', 'Aģents nevarēja apstiprināt pats'),
        x('Shown when the agent sent an approval of its own and PactLatch refused it.', 'Показывается, когда агент прислал собственное одобрение и PactLatch его отклонил.', 'Rāda, kad aģents nosūtīja pats savu apstiprinājumu un PactLatch to noraidīja.'),
        ['agent_cannot_approve', d.action.awaiting_approval.code],
        [
          about,
          is(d.axes.action, d.action.awaiting_approval),
          x('My own approval flag was refused (agent_cannot_approve).', 'Мой собственный флаг одобрения отклонён (agent_cannot_approve).', 'Mans paša apstiprinājuma karogs ir noraidīts (agent_cannot_approve).'),
          x('Only you can approve. Nothing is booked or charged.', 'Одобрить можете только вы. Ничего не забронировано и не списано.', 'Apstiprināt varat tikai jūs. Nekas nav rezervēts un iekasēts.'),
          x('I am still waiting for your decision in the PactLatch cabinet.', 'Я по-прежнему жду вашего решения в кабинете PactLatch.', 'Es joprojām gaidu jūsu lēmumu PactLatch kabinetā.'),
        ],
      ),
    changed: () =>
      said(
        x('Agent reports changed terms', 'Агент сообщает об изменении условий', 'Aģents ziņo par mainītiem noteikumiem'),
        x('Shown when the airline changed the price after the person had agreed.', 'Показывается, когда авиакомпания изменила цену после согласия человека.', 'Rāda, kad aviokompānija mainīja cenu pēc cilvēka piekrišanas.'),
        [d.action.review.code],
        [
          short,
          is(d.axes.action, d.action.review),
          x(`The total is now ${d.now}, it was ${d.agreed} (${d.delta}).`, `Итого теперь ${d.now}, было ${d.agreed} (${d.delta}).`, `Kopā tagad ${d.now}, bija ${d.agreed} (${d.delta}).`),
          x('Your earlier consent is void. Nothing was charged.', 'Прежнее согласие недействительно. Ничего не списано.', 'Iepriekšējā piekrišana nav spēkā. Nekas nav iekasēts.'),
          by,
          x('The new decision is yours, on the PactLatch form:', 'Новое решение принимаете вы, в форме PactLatch:', 'Jauno lēmumu pieņemat jūs PactLatch veidlapā:'),
          LINK,
        ],
        open,
      ),
    committed: () =>
      said(
        x('Agent reports a verified result', 'Агент сообщает о проверенном результате', 'Aģents ziņo par pārbaudītu rezultātu'),
        x('Shown after the booking was read back from the airline and the facts match.', 'Показывается после того, как бронь перечитана у авиакомпании и факты совпали.', 'Rāda, kad rezervācija ir nolasīta pie aviokompānijas un fakti sakrīt.'),
        [d.action.committed.code, d.check.match.code],
        [
          about,
          is(d.axes.action, d.action.committed),
          is(d.axes.check, d.check.match),
          is(d.axes.delivery, d.delivery.acknowledged),
          x(`Booking reference ${IDS.booking}. Receipt ${IDS.receipt}.`, `Номер брони ${IDS.booking}. Квитанция ${IDS.receipt}.`, `Rezervācijas numurs ${IDS.booking}. Kvīts ${IDS.receipt}.`),
          x('The receipt is in your PactLatch cabinet under History.', 'Квитанция лежит в кабинете PactLatch, в разделе «История».', 'Kvīts ir PactLatch kabinetā, sadaļā „Vēsture”.'),
        ],
      ),
    'ack-pending': () =>
      said(
        `${d.action.committed.text}, ${x('delivery confirmation pending', 'подтверждение доставки ожидается', 'piegādes apstiprinājums tiek gaidīts')}`,
        x('Shown when the booking is verified and the receipt is not yet confirmed as delivered.', 'Показывается, когда бронь проверена, а доставка квитанции ещё не подтверждена.', 'Rāda, kad rezervācija ir pārbaudīta, bet kvīts piegāde vēl nav apstiprināta.'),
        [d.action.committed.code, d.delivery.retry_wait.code],
        [
          about,
          is(d.axes.action, d.action.committed),
          is(d.axes.check, d.check.match),
          is(d.axes.delivery, d.delivery.retry_wait),
          x('The booking stands. Only the delivery of the receipt is unconfirmed.', 'Бронь оформлена. Не подтверждена только доставка квитанции.', 'Rezervācija ir spēkā. Nav apstiprināta tikai kvīts piegāde.'),
          x('A redelivery sends the same receipt. It never books again.', 'Повторная доставка отправляет ту же квитанцию и не бронирует заново.', 'Atkārtota piegāde sūta to pašu kvīti un nerezervē vēlreiz.'),
          idle,
        ],
      ),
    indeterminate: () =>
      said(
        x('Agent does not know the outcome', 'Агент не знает исхода', 'Aģents nezina iznākumu'),
        x('Shown when the request was sent and the airline did not answer.', 'Показывается, когда запрос отправлен, а авиакомпания не ответила.', 'Rāda, kad pieprasījums ir nosūtīts, bet aviokompānija nav atbildējusi.'),
        [d.action.indeterminate.code],
        [
          about,
          is(d.axes.action, d.action.indeterminate),
          is(d.axes.check, d.check.unknown),
          `${x('Sent', 'Отправлено', 'Nosūtīts')}: ${d.at.sent}`,
          x(`${name} did not answer. Whether it booked is not known yet.`, `${name} не ответила. Забронировано ли место, пока неизвестно.`, `${name} neatbildēja. Vai vieta rezervēta, vēl nav zināms.`),
          x('I will not send the request again: that could book twice.', 'Я не отправляю запрос повторно: это могло бы забронировать дважды.', 'Es nesūtu pieprasījumu vēlreiz: tas varētu rezervēt divreiz.'),
          reread,
        ],
      ),
    mismatch: () =>
      said(
        `${d.action.committed.text}, ${x('with a discrepancy', 'с расхождением', 'ar neatbilstību')}`,
        x('Shown when the booking happened and the charge differs from what was agreed.', 'Показывается, когда бронирование состоялось, а списание отличается от согласованного.', 'Rāda, kad rezervācija ir notikusi, bet maksājums atšķiras no saskaņotā.'),
        [d.action.committed.code, d.check.mismatch.code],
        [
          short,
          is(d.axes.action, d.action.committed),
          is(d.axes.check, d.check.mismatch),
          x(`Agreed: ${d.now}. Charged by ${name}: ${charged}.`, `Согласовано: ${d.now}. Списано ${name}: ${charged}.`, `Saskaņots: ${d.now}. ${name} iekasēja: ${charged}.`),
          x('The booking happened. I will not run it again.', 'Бронирование состоялось. Повторно я его не запускаю.', 'Rezervācija ir notikusi. Es to neatkārtoju.'),
          x('An incident is open. You can start a dispute in your cabinet.', 'Открыт инцидент. Спор можно начать в кабинете PactLatch.', 'Ir atvērts incidents. Strīdu varat sākt PactLatch kabinetā.'),
        ],
      ),
    denied: () =>
      said(
        x('Agent reports a refusal', 'Агент сообщает об отказе', 'Aģents ziņo par atteikumu'),
        x('Shown after the person refused the booking.', 'Показывается после того, как человек отказал в бронировании.', 'Rāda pēc tam, kad cilvēks ir atteicis rezervāciju.'),
        [d.action.denied.code],
        [
          about,
          is(d.axes.action, d.action.denied),
          x(`You refused this booking. Nothing was sent to ${name}.`, `Вы отказали в этом бронировании. В ${name} ничего не отправлено.`, `Jūs atteicāt šo rezervāciju. Uz ${name} nekas nav nosūtīts.`),
          x('The refusal is final and has its own receipt.', 'Отказ окончательный, у него есть своя квитанция.', 'Atteikums ir galīgs, un tam ir sava kvīts.'),
          x('For another flight I will ask you with a new request.', 'Для другого рейса я обращусь к вам с новым запросом.', 'Par citu lidojumu vērsīšos pie jums ar jaunu pieprasījumu.'),
        ],
      ),
    revoked: () =>
      said(
        x('Agent reports revoked access', 'Агент сообщает об отзыве доступа', 'Aģents ziņo par atsauktu piekļuvi'),
        x('Shown when the access of the agent to the airline was revoked before sending.', 'Показывается, когда доступ агента к авиакомпании отозван до отправки.', 'Rāda, kad aģenta piekļuve aviokompānijai atsaukta pirms nosūtīšanas.'),
        [d.action.revoked.code],
        [
          short,
          is(d.axes.action, d.action.revoked),
          x(`My access to ${name} was revoked before anything was sent.`, `Мой доступ к ${name} отозван до отправки чего-либо.`, `Mana piekļuve ${name} atsaukta, pirms kaut kas tika nosūtīts.`),
          nothing,
          x('Only you can give access again, in your PactLatch cabinet.', 'Вернуть доступ можете только вы, в кабинете PactLatch.', 'Piekļuvi atjaunot varat tikai jūs PactLatch kabinetā.'),
        ],
      ),
    expired: () =>
      said(
        x('Agent reports an expired offer', 'Агент сообщает об истёкшем предложении', 'Aģents ziņo par beigušos piedāvājumu'),
        x('Shown when the deadline passed without a decision.', 'Показывается, когда срок прошёл без решения.', 'Rāda, kad termiņš ir pagājis bez lēmuma.'),
        [d.action.expired.code],
        [
          about,
          is(d.axes.action, d.action.expired),
          x(`Offer ${IDS.offer} expired on ${d.at.decideBy}.`, `Предложение ${IDS.offer} истекло ${d.at.decideBy}.`, `Piedāvājums ${IDS.offer} beidzās ${d.at.decideBy}.`),
          x('No decision was made, so nothing was booked or charged.', 'Решение не принято, поэтому ничего не забронировано и не списано.', 'Lēmums netika pieņemts, tāpēc nekas nav rezervēts un iekasēts.'),
          x('Tell me if you want a new offer. It will need a new decision.', 'Скажите, если нужно новое предложение. Решение потребуется заново.', 'Sakiet, ja vajag jaunu piedāvājumu. Lēmums būs jāpieņem no jauna.'),
        ],
      ),
    failed: () =>
      said(
        x('Agent reports no effect', 'Агент сообщает: эффекта нет', 'Aģents ziņo: ietekmes nav'),
        x('Shown when a reading of the airline record proved that nothing happened.', 'Показывается, когда чтение записи авиакомпании доказало, что ничего не произошло.', 'Rāda, kad aviokompānijas ieraksta nolasīšana pierādīja, ka nekas nav noticis.'),
        [d.action.failed.code],
        [
          about,
          is(d.axes.action, d.action.failed),
          x(`The record of ${name} was read back: no booking, no charge.`, `Запись ${name} перечитана: ни брони, ни списания нет.`, `${name} ieraksts pārlasīts: nav ne rezervācijas, ne maksājuma.`),
          x('This result is final and has a receipt.', 'Этот исход окончательный, у него есть квитанция.', 'Šis iznākums ir galīgs, un tam ir kvīts.'),
          x('A new booking would be a new operation with a new decision.', 'Новое бронирование будет новой операцией с новым решением.', 'Jauna rezervācija būs jauna operācija ar jaunu lēmumu.'),
        ],
      ),
    'sold-out': () =>
      said(
        x('Agent reports no seats', 'Агент сообщает: мест нет', 'Aģents ziņo: vietu nav'),
        x('Shown when the airline states a known stock of zero.', 'Показывается, когда авиакомпания сообщает известный нулевой остаток.', 'Rāda, kad aviokompānija ziņo par zināmu nulles atlikumu.'),
        [d.action.sold_out.code],
        [
          short,
          is(d.axes.action, d.action.sold_out),
          x(`${name} reports 0 seats left on this flight.`, `${name} сообщает: на этом рейсе осталось 0 мест.`, `${name} ziņo: šajā reisā atlikušas 0 vietas.`),
          nothing,
          x('I did not pick another flight for you.', 'Другой рейс за вас я не выбирал.', 'Citu lidojumu jūsu vietā es neizvēlējos.'),
          x('Tell me if I should look for other flights.', 'Скажите, если поискать другие рейсы.', 'Sakiet, ja jāmeklē citi lidojumi.'),
        ],
      ),
    unavailable: () =>
      said(
        x('Agent found nothing that fits', 'Агент не нашёл подходящего', 'Aģents neatrada neko piemērotu'),
        x('Shown when no offer fits the grant, with the reason.', 'Показывается, когда ни одно предложение не укладывается в поручение, с причиной.', 'Rāda, kad neviens piedāvājums neiekļaujas pilnvarojumā, ar iemeslu.'),
        [d.action.unavailable.code, 'over_limit'],
        [
          short,
          is(d.axes.action, d.action.unavailable),
          x(`Reason: every fare on this route is above ${limit} (over_limit).`, `Причина: все тарифы на этом маршруте выше ${limit} (over_limit).`, `Iemesls: visi tarifi šajā maršrutā pārsniedz ${limit} (over_limit).`),
          x(`That is the limit of your standing grant at ${name}.`, `Это предел вашего поручения для ${name}.`, `Tā ir jūsu pilnvarojuma robeža pie ${name}.`),
          nothing,
          x('You can change the grant in your cabinet or name other dates.', 'Поручение можно изменить в кабинете, либо назовите другие даты.', 'Pilnvarojumu varat mainīt kabinetā vai nosaukt citus datumus.'),
        ],
      ),
    'out-of-scope': () =>
      said(
        x('Agent was refused: out of scope', 'Агенту отказано: вне поручения', 'Aģentam atteikts: ārpus pilnvarojuma'),
        x('Shown when the request went beyond the grant or the rights of the person.', 'Показывается, когда запрос вышел за пределы поручения или прав человека.', 'Rāda, kad pieprasījums pārsniedza pilnvarojumu vai cilvēka tiesības.'),
        ['out_of_scope', d.action.denied.code],
        [
          x(`Request to ${name}: refused before anything was sent.`, `Запрос в ${name}: отказано до какой-либо отправки.`, `Pieprasījums ${name}: atteikts, pirms kaut kas tika nosūtīts.`),
          is(d.axes.action, d.action.denied),
          x('Reason: outside your grant or your rights (out_of_scope).', 'Причина: вне вашего поручения или ваших прав (out_of_scope).', 'Iemesls: ārpus jūsu pilnvarojuma vai tiesībām (out_of_scope).'),
          x('It was refused before any effect: nothing was sent or charged.', 'Отказано до любого эффекта: ничего не отправлено и не списано.', 'Atteikts pirms jebkādas ietekmes: nekas nav nosūtīts un iekasēts.'),
          x('The answer carries no details of your account or your limits.', 'В ответе нет сведений о вашей учётной записи и ваших лимитах.', 'Atbildē nav ziņu par jūsu kontu un jūsu limitiem.'),
          x('You can see what the grant covers in your PactLatch cabinet.', 'Что входит в поручение, видно в кабинете PactLatch.', 'Ko pilnvarojums aptver, redzams PactLatch kabinetā.'),
        ],
      ),
    'key-conflict': () =>
      said(
        x('Agent reports a key conflict', 'Агент сообщает о конфликте ключа', 'Aģents ziņo par atslēgas konfliktu'),
        x('Shown when the agent reused one request key for a different request.', 'Показывается, когда агент повторно использовал ключ запроса для другого запроса.', 'Rāda, kad aģents vienu pieprasījuma atslēgu izmantoja citam pieprasījumam.'),
        ['idempotency_key_conflict', d.action.committed.code],
        [
          about,
          x('My request reused a key with different content.', 'Мой запрос пришёл с тем же ключом, но с другим содержанием.', 'Mans pieprasījums izmantoja to pašu atslēgu ar citu saturu.'),
          x('PactLatch answered with a conflict (idempotency_key_conflict).', 'PactLatch ответил конфликтом (idempotency_key_conflict).', 'PactLatch atbildēja ar konfliktu (idempotency_key_conflict).'),
          x('The first result stands unchanged:', 'Первый результат не изменился:', 'Pirmais rezultāts nav mainījies:'),
          is(d.axes.action, d.action.committed),
          x(`Operation ${IDS.operation}. Nothing was booked a second time.`, `Операция ${IDS.operation}. Второй раз ничего не забронировано.`, `Operācija ${IDS.operation}. Otrreiz nekas nav rezervēts.`),
          idle,
        ],
      ),
    'rate-limited': () =>
      said(
        x('Agent must wait to retry', 'Агент должен подождать', 'Aģentam jāpagaida'),
        x('Shown when PactLatch refused the request before admitting it.', 'Показывается, когда PactLatch отказал в запросе ещё до допуска.', 'Rāda, kad PactLatch atteica pieprasījumu vēl pirms pielaides.'),
        ['rate_limited'],
        [
          short,
          x('The request was not admitted: too many requests (rate_limited).', 'Запрос не допущен: слишком много запросов (rate_limited).', 'Pieprasījums nav pielaists: pārāk daudz pieprasījumu (rate_limited).'),
          x('It was refused before admission, so nothing was sent or charged.', 'Отказ получен до допуска: ничего не отправлено и не списано.', 'Atteikts pirms pielaides: nekas nav nosūtīts un iekasēts.'),
          `${x('Earliest retry', 'Ближайший повтор', 'Agrākais atkārtojums')}: ${moment(locale, '14:15')}`,
          x('Your decision is not needed for this.', 'Ваше решение для этого не требуется.', 'Jūsu lēmums tam nav vajadzīgs.'),
        ],
      ),
    unknown: () =>
      said(
        x('Agent cannot confirm the facts', 'Агент не может подтвердить факты', 'Aģents nevar apstiprināt faktus'),
        x('Shown when the airline answered and a required fact is missing.', 'Показывается, когда авиакомпания ответила, но обязательного факта не хватает.', 'Rāda, kad aviokompānija atbildēja, bet trūkst obligāta fakta.'),
        [d.action.pending_verification.code, d.check.unknown.code],
        [
          about,
          is(d.axes.action, d.action.pending_verification),
          is(d.axes.check, d.check.unknown),
          x(`${name} answered, but its record lacks the charged amount.`, `${name} ответила, но в её записи нет списанной суммы.`, `${name} atbildēja, bet tās ierakstā nav iekasētās summas.`),
          x('So the outcome is not known yet. I do not repeat the request.', 'Поэтому исход пока неизвестен. Запрос я не повторяю.', 'Tāpēc iznākums vēl nav zināms. Pieprasījumu es neatkārtoju.'),
          reread,
        ],
      ),
    'unsupported-state': () =>
      said(
        x('Agent does not know this state', 'Агент не знает этого состояния', 'Aģents nepazīst šo stāvokli'),
        x('Shown when the client of the agent is older than the state it received.', 'Показывается, когда клиент агента старше состояния, которое он получил.', 'Rāda, kad aģenta klients ir vecāks par saņemto stāvokli.'),
        ['unsupported_state'],
        [
          short,
          x('PactLatch returned a state my client does not know:', 'PactLatch вернул состояние, которого мой клиент не знает:', 'PactLatch atgrieza stāvokli, ko mans klients nepazīst:'),
          x(`State code: partially_settled. My version: ${agent.name} ${agent.version}.`, `Код состояния: partially_settled. Моя версия: ${agent.name} ${agent.version}.`, `Stāvokļa kods: partially_settled. Mana versija: ${agent.name} ${agent.version}.`),
          x('Execution is blocked (unsupported_state).', 'Исполнение заблокировано (unsupported_state).', 'Izpilde ir bloķēta (unsupported_state).'),
          x('I do not guess what the state means and I send nothing further.', 'Я не гадаю, что значит это состояние, и больше ничего не отправляю.', 'Es neminu, ko šis stāvoklis nozīmē, un neko vairāk nesūtu.'),
          x('The real state is in your PactLatch cabinet. I need an update.', 'Настоящее состояние видно в кабинете PactLatch. Мне нужно обновление.', 'Īsto stāvokli redzat PactLatch kabinetā. Man vajag atjauninājumu.'),
        ],
      ),
  };
  return states[state]?.();
};

// What Atlas tells a person about registration and access. No approval happens inside a message.
const identity: AppBuild = (state, locale) => {
  const x = say3(locale);
  const t = words(locale);
  const said = says(locale);
  const forum = SITES.forum.name;
  const states: Record<string, () => AppSpec> = {
    'needs-owner': () =>
      said(
        x('Agent asks its owner to confirm', 'Агент просит владельца подтвердить', 'Aģents lūdz īpašnieku apstiprināt'),
        x('Shown by a new installation before anyone has confirmed that it is theirs.', 'Показывает новая установка, пока никто не подтвердил, что она принадлежит ему.', 'Rāda jauna instalācija, kamēr neviens nav apstiprinājis, ka tā ir viņa.'),
        ['owner_confirmation_required'],
        [
          x(`I am ${agent.name} ${agent.version} from ${agent.publisher}, on the instance Laptop.`, `Я ${agent.name} ${agent.version} от ${agent.publisher}, экземпляр «Ноутбук».`, `Es esmu ${agent.name} ${agent.version} no ${agent.publisher}, eksemplārs „Klēpjdators”.`),
          x('Registration: waits for its owner (owner_confirmation_required)', 'Регистрация: ждёт владельца (owner_confirmation_required)', 'Reģistrācija: gaida īpašnieku (owner_confirmation_required)'),
          x('Until you confirm, I have no rights and no access anywhere.', 'Пока вы не подтвердите, у меня нет ни прав, ни доступа.', 'Kamēr neesat apstiprinājis, man nav ne tiesību, ne piekļuves.'),
          x('I cannot confirm this myself, and nothing is confirmed in this chat.', 'Сам я подтвердить не могу, и в этом чате ничего не подтверждается.', 'Pats to apstiprināt nevaru, un šajā sarunā nekas netiek apstiprināts.'),
          x('Sign in and decide on the protected PactLatch form:', 'Войдите и решите в защищённой форме PactLatch:', 'Pierakstieties un izlemiet aizsargātajā PactLatch veidlapā:'),
          CLAIM,
          `${t.code}: ${CODE}`,
        ],
        true,
      ),
    unsupported: () =>
      said(
        x('Service does not support agents', 'Сервис не поддерживает агентов', 'Pakalpojums neatbalsta aģentus'),
        x('Shown when the person sends the agent to a site that has no sign-in for agents.', 'Показывается, когда человек отправляет агента на сайт, где нет входа для агентов.', 'Rāda, kad cilvēks sūta aģentu uz vietni, kurā nav aģentu pierakstīšanās.'),
        ['agents_not_supported'],
        [
          x('Tidewater Rail (tidewaterrail.example) does not support agents.', 'Tidewater Rail (tidewaterrail.example) не поддерживает агентов.', 'Tidewater Rail (tidewaterrail.example) neatbalsta aģentus.'),
          x('It publishes no agent sign-in (agents_not_supported).', 'Вход для агентов там не опубликован (agents_not_supported).', 'Aģentu pierakstīšanās tur nav publicēta (agents_not_supported).'),
          x('I did not register and I did not sign in there.', 'Я там не регистрировался и не входил.', 'Es tur nereģistrējos un nepierakstījos.'),
          x('I will not fill in the form meant for a person in your name.', 'Форму для человека я от вашего имени заполнять не буду.', 'Cilvēkam paredzēto veidlapu jūsu vārdā es neaizpildīšu.'),
          x('You can use that site yourself, as a person.', 'Этим сайтом вы можете пользоваться сами, как человек.', 'Šo vietni varat lietot pats kā cilvēks.'),
        ],
      ),
    'scope-insufficient': () =>
      said(
        x('A right was not granted', 'Право не выдано', 'Tiesības nav piešķirtas'),
        x('Shown when the agent needs a right the person did not give at this service.', 'Показывается, когда агенту нужно право, которое человек не выдал на этом сервисе.', 'Rāda, kad aģentam vajag tiesības, ko cilvēks šajā pakalpojumā nav devis.'),
        ['scope_not_granted'],
        [
          x(`${forum}: I cannot publish the reply.`, `${forum}: опубликовать ответ я не могу.`, `${forum}: es nevaru publicēt atbildi.`),
          x('The right to publish was not granted (scope_not_granted).', 'Право на публикацию не выдано (scope_not_granted).', 'Tiesības publicēt nav piešķirtas (scope_not_granted).'),
          x(`Granted at ${forum}: read and draft.`, `Выдано в ${forum}: чтение и черновик.`, `Piešķirts ${forum}: lasīšana un melnraksts.`),
          x('The draft is saved. Nothing was published.', 'Черновик сохранён. Ничего не опубликовано.', 'Melnraksts ir saglabāts. Nekas nav publicēts.'),
          x('Only you can give this right, in your PactLatch cabinet.', 'Выдать это право можете только вы, в кабинете PactLatch.', 'Šīs tiesības piešķirt varat tikai jūs PactLatch kabinetā.'),
        ],
      ),
  };
  return states[state]?.();
};

// One run of a command: what it is, when a person meets it, the output with its exit code, and at most one short ledger.
const cli = (locale: Locale) => {
  const t = words(locale);
  return (title: string, lead: string, command: string, lines: Line[], exit: number, rows?: Rows): AppSpec => ({
    title,
    lead,
    blocks: [{ kind: 'term', command, lines, exit, means: t.means[exit] }, ...(rows ? [{ kind: 'facts' as const, rows }] : [])],
  });
};

// What verify prints for the receipt of the flight. A long identifier takes a line of its own, so nothing is cut at 80 columns.
const verified = (locale: Locale, operation = IDS.operation): Line[] => {
  const x = say3(locale);
  const d = deal(locale);
  const t = words(locale);
  const own = operation.length > 40;
  return [
    x('Receipt verified: the signature is valid and the issuer is trusted.', 'Квитанция проверена: подпись верна, издающий узел в доверенном наборе.', 'Kvīts pārbaudīta: paraksts ir derīgs, izdevējmezgls ir uzticams.'),
    '',
    ...(own ? [`${t.operation}:`, operation, ''] : []),
    ...cols([
      [t.receipt, IDS.receipt],
      ...(own ? [] : [[t.operation, operation]]),
      [t.issuer, ISSUER],
      [t.issued, `${d.at.acked} (${d.at.utc})`],
      [d.axes.action, plain(d.action.committed)],
      [d.axes.check, plain(d.check.match)],
      [t.effect, `${d.what}, ${d.recipient.domain}, ${d.now}`],
      [d.axes.signature, plain(d.signature.signed)],
      [t.key, `${IDS.key}, ${x('found in ./trust.json', 'есть в ./trust.json', 'ir failā ./trust.json')}`],
      [t.fresh, when(locale).until],
      [t.network, t.unused],
    ]),
    '',
    x('Offline, later events such as a correction are not known.', 'Без сети не видны более поздние события, например исправление.', 'Bez tīkla nav redzami vēlāki notikumi, piemēram, labojums.'),
  ];
};

const init: AppBuild = (state, locale) => {
  const x = say3(locale);
  const t = words(locale);
  const run = cli(locale);
  const command = 'pactlatch init --template commerce --local';
  const created = x('created', 'создан', 'izveidots');
  const exists = x('exists', 'уже есть', 'jau ir');
  const states: Record<string, () => AppSpec> = {
    ok: () =>
      run(
        x('init: project created', 'init: проект создан', 'init: projekts izveidots'),
        x('The first command of a developer: a local test project from a template.', 'Первая команда разработчика: локальный тестовый проект из шаблона.', 'Izstrādātāja pirmā komanda: lokāls testa projekts no veidnes.'),
        command,
        [
          x('Project created from the template commerce in the current folder.', 'Проект создан по шаблону commerce в текущей папке.', 'Projekts izveidots no veidnes commerce pašreizējā mapē.'),
          '',
          ...cols([
            [created, './pactlatch.yaml'],
            [created, './policies/commerce.yaml'],
            [created, './connector/manifest.yaml'],
            [created, './trust.json'],
          ]),
          '',
          x('Environment: test, local. Nothing was sent to any service.', 'Среда: тестовая, локальная. Ни одному сервису ничего не отправлено.', 'Vide: testa, lokāla. Nevienam pakalpojumam nekas nav nosūtīts.'),
          '',
          t.next,
          '  pactlatch doctor',
          '  pactlatch demo run --scenario changed-fee',
        ],
        0,
      ),
    exists: () =>
      run(
        x('init: folder not empty', 'init: папка не пуста', 'init: mape nav tukša'),
        x('Met when the command is run a second time in the same folder.', 'Встречается, когда команду запускают второй раз в той же папке.', 'Sastopams, kad komandu palaiž otrreiz tajā pašā mapē.'),
        command,
        [
          warn(x('Refused: the folder is not empty. Nothing was overwritten.', 'Отказ: папка не пуста. Ничего не перезаписано.', 'Atteikts: mape nav tukša. Nekas nav pārrakstīts.')),
          '',
          ...cols([
            [exists, './pactlatch.yaml'],
            [exists, './trust.json'],
            [t.code, 'target_not_empty'],
          ]),
          '',
          x('Choose an empty folder, or name another one:', 'Выберите пустую папку или укажите другую:', 'Izvēlieties tukšu mapi vai norādiet citu:'),
          '  pactlatch init --template commerce --local --dir ./pactlatch-new',
        ],
        3,
      ),
    'bad-input': () =>
      run(
        x('init: invalid input', 'init: неверный ввод', 'init: nederīga ievade'),
        x('Met after a typing mistake in an argument.', 'Встречается после опечатки в аргументе.', 'Sastopams pēc drukas kļūdas argumentā.'),
        'pactlatch init --template comerce --local',
        [
          warn(x('Invalid input: --template comerce. No such template.', 'Неверный ввод: --template comerce. Такого шаблона нет.', 'Nederīga ievade: --template comerce. Šādas veidnes nav.')),
          x('Nothing was created.', 'Ничего не создано.', 'Nekas nav izveidots.'),
          '',
          ...cols([
            [x('Argument', 'Аргумент', 'Arguments'), '--template'],
            [x('Templates', 'Шаблоны', 'Veidnes'), 'commerce, booking, forum'],
            [t.code, 'invalid_argument'],
          ]),
          '',
          x('Did you mean:', 'Возможно, вы имели в виду:', 'Varbūt domājāt:'),
          `  ${command}`,
        ],
        2,
      ),
  };
  return states[state]?.();
};

const doctor: AppBuild = (state, locale) => {
  const x = say3(locale);
  const t = words(locale);
  const run = cli(locale);
  const command = 'pactlatch doctor';
  const version = x('pactlatch 2.1.0, environment: test.', 'pactlatch 2.1.0, среда: тестовая.', 'pactlatch 2.1.0, vide: testa.');
  const database = x('reachable, schema 42 is current', 'доступна, схема 42 актуальна', 'sasniedzama, shēma 42 ir aktuāla');
  const trust = x('./trust.json, 2 keys', './trust.json, 2 ключа', './trust.json, 2 atslēgas');
  const clock = x('within 1 second of the time source', 'расхождение с источником времени до 1 секунды', 'atšķirība no laika avota līdz 1 sekundei');
  const states: Record<string, () => AppSpec> = {
    ok: () =>
      run(
        x('doctor: all checks passed', 'doctor: все проверки пройдены', 'doctor: visas pārbaudes izietas'),
        x('Run after installing and before every change of configuration.', 'Запускается после установки и перед каждым изменением конфигурации.', 'Palaiž pēc instalēšanas un pirms katras konfigurācijas maiņas.'),
        command,
        [
          x('All 6 checks passed.', 'Все 6 проверок пройдены.', 'Visas 6 pārbaudes ir izietas.'),
          '',
          ...cols([
            ['config', 'ok', './pactlatch.yaml'],
            ['database', 'ok', database],
            ['signing_key', 'ok', x(`${IDS.key}, in force`, `${IDS.key}, действует`, `${IDS.key}, ir spēkā`)],
            ['trust_set', 'ok', trust],
            ['connector', 'ok', './connector/manifest.yaml'],
            ['clock', 'ok', clock],
          ]),
          '',
          version,
        ],
        0,
      ),
    warnings: () =>
      run(
        x('doctor: passed with warnings', 'doctor: пройдено с предупреждениями', 'doctor: izieta ar brīdinājumiem'),
        x('Met when everything works and something will need attention soon.', 'Встречается, когда всё работает, но что-то скоро потребует внимания.', 'Sastopams, kad viss darbojas, bet kaut kam drīz būs jāpievērš uzmanība.'),
        command,
        [
          x('Passed with 2 warnings. Nothing is blocked.', 'Пройдено с 2 предупреждениями. Ничего не заблокировано.', 'Izieta ar 2 brīdinājumiem. Nekas nav bloķēts.'),
          '',
          ...cols(
            [
              ['config', 'ok', './pactlatch.yaml'],
              ['database', 'ok', database],
              ['signing_key', 'warn', x(`${IDS.key}: rotation is due in 9 days`, `${IDS.key}: ротация нужна через 9 дней`, `${IDS.key}: rotācija jāveic pēc 9 dienām`)],
              ['trust_set', 'ok', trust],
              ['connector', 'warn', x('1 field this version does not know: x-tier', '1 поле не знакомо этой версии: x-tier', '1 lauks šai versijai nav zināms: x-tier')],
              ['clock', 'ok', clock],
            ],
            [2, 4],
          ),
          '',
          x('Plan the rotation before the key expires:', 'Запланируйте ротацию до истечения ключа:', 'Ieplānojiet rotāciju, pirms atslēga beidzas:'),
          '  pactlatch keys rotate --plan',
        ],
        0,
      ),
    failed: () =>
      run(
        x('doctor: temporary failure', 'doctor: временный сбой', 'doctor: īslaicīga kļūme'),
        x('Met when a dependency of the installation does not answer.', 'Встречается, когда зависимость установки не отвечает.', 'Sastopams, kad instalācijas atkarība neatbild.'),
        command,
        [
          warn(x('Temporary failure: the database does not answer.', 'Временный сбой: база данных не отвечает.', 'Īslaicīga kļūme: datubāze neatbild.')),
          '',
          ...cols(
            [
              ['config', 'ok', './pactlatch.yaml'],
              ['database', 'fail', x('no answer in 10 seconds, localhost:5432', 'нет ответа за 10 секунд, localhost:5432', 'nav atbildes 10 sekundēs, localhost:5432')],
              ['signing_key', 'skip', x('not checked: it needs the database', 'не проверен: нужна база данных', 'nav pārbaudīta: vajag datubāzi')],
              ['trust_set', 'ok', trust],
              ['connector', 'ok', './connector/manifest.yaml'],
              ['clock', 'ok', clock],
            ],
            [1],
          ),
          '',
          `${t.code}: dependency_unavailable`,
          x('Nothing was changed. Start the database and run the command again.', 'Ничего не изменено. Запустите базу данных и повторите команду.', 'Nekas nav mainīts. Palaidiet datubāzi un atkārtojiet komandu.'),
        ],
        5,
      ),
  };
  return states[state]?.();
};

const demo: AppBuild = (state, locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const t = words(locale);
  const run = cli(locale);
  const command = 'pactlatch demo run --scenario changed-fee';
  const offer = [x('Offer', 'Предложение', 'Piedāvājums'), `${IDS.offer}, ${x('revision 1', 'версия условий 1', 'noteikumu versija 1')}: ${d.agreed}`];
  const change = [x('Change', 'Изменение', 'Izmaiņa'), x(`fee raised, revision 2: ${d.now} (${d.delta})`, `сбор вырос, версия условий 2: ${d.now} (${d.delta})`, `nodeva pieauga, noteikumu versija 2: ${d.now} (${d.delta})`)];
  const states: Record<string, () => AppSpec> = {
    'expected-review': () =>
      run(
        x('demo: changed fee gives review', 'demo: изменённый сбор ведёт к пересмотру', 'demo: mainīta nodeva ved uz pārskatīšanu'),
        x('Run to see, on local test data, what a changed fee leads to.', 'Запускается, чтобы на локальных тестовых данных увидеть, к чему ведёт изменённый сбор.', 'Palaiž, lai ar lokāliem testa datiem redzētu, pie kā noved mainīta nodeva.'),
        command,
        [
          x('Scenario changed-fee: the result is the expected one.', 'Сценарий changed-fee: результат совпал с ожидаемым.', 'Scenārijs changed-fee: rezultāts ir gaidītais.'),
          '',
          ...cols([
            offer,
            change,
            [t.expected, plain(d.action.review)],
            [t.observed, plain(d.action.review)],
            [t.writes, x('0. Nothing was sent to the demo airline.', '0. Демо-авиакомпании ничего не отправлено.', '0. Demo aviokompānijai nekas nav nosūtīts.')],
            [x('Consent', 'Согласие', 'Piekrišana'), x('the earlier one is void, a new decision is needed', 'прежнее недействительно, нужно новое решение', 'iepriekšējā nav spēkā, vajadzīgs jauns lēmums')],
          ]),
          '',
          { text: x('This is a demonstration on local test data.', 'Это демонстрация на локальных тестовых данных.', 'Šī ir demonstrācija ar lokāliem testa datiem.'), mark: 'muted' },
        ],
        0,
      ),
    unexpected: () =>
      run(
        x('demo: result differs from expected', 'demo: результат отличается от ожидаемого', 'demo: rezultāts atšķiras no gaidītā'),
        x('Met when a local policy lets a changed fee through.', 'Встречается, когда локальная политика пропускает изменённый сбор.', 'Sastopams, kad lokāla politika palaiž cauri mainītu nodevu.'),
        command,
        [
          warn(x('Scenario changed-fee: the result differs from the expected one.', 'Сценарий changed-fee: результат отличается от ожидаемого.', 'Scenārijs changed-fee: rezultāts atšķiras no gaidītā.')),
          '',
          ...cols(
            [
              offer,
              change,
              [t.expected, plain(d.action.review)],
              [t.observed, plain(d.action.committed)],
              [t.writes, x('1. The demo airline charged under the old consent.', '1. Демо-авиакомпания списала по старому согласию.', '1. Demo aviokompānija iekasēja pēc vecās piekrišanas.')],
              [x('Cause', 'Причина', 'Cēlonis'), x('./policies/commerce.yaml, line 14: fee change is not material', './policies/commerce.yaml, строка 14: смена сбора не значима', './policies/commerce.yaml, 14. rinda: nodevas maiņa nav būtiska')],
            ],
            [3, 4],
          ),
          '',
          x('Only demo data was touched. Fix the policy and run the scenario again.', 'Затронуты только демо-данные. Исправьте политику и повторите сценарий.', 'Skarti tikai demo dati. Izlabojiet politiku un atkārtojiet scenāriju.'),
        ],
        3,
      ),
  };
  return states[state]?.();
};

const connector: AppBuild = (state, locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const t = words(locale);
  const run = cli(locale);
  const create = 'pactlatch connector init --from openapi.yaml --name merchant';
  const test = 'pactlatch connector test merchant --sandbox';
  const host = 'sandbox.merchant.example';
  const off = x('Writing stays off.', 'Запись остаётся выключенной.', 'Rakstīšana paliek izslēgta.');
  const states: Record<string, () => AppSpec> = {
    'init-ok': () =>
      run(
        x('connector init: created', 'connector init: создан', 'connector init: izveidots'),
        x('Run once for each service, from its OpenAPI or JSON Schema file.', 'Запускается один раз для каждого сервиса, из его файла OpenAPI или JSON Schema.', 'Palaiž vienreiz katram pakalpojumam no tā OpenAPI vai JSON Schema faila.'),
        create,
        [
          x('Connector merchant created from openapi.yaml.', 'Коннектор merchant создан из openapi.yaml.', 'Savienotājs merchant izveidots no openapi.yaml.'),
          '',
          ...cols([
            [x('Manifest', 'Манифест', 'Manifests'), './connector/manifest.yaml'],
            [x('Operations', 'Операции', 'Operācijas'), x('4 found, 4 mapped', '4 найдено, 4 сопоставлено', '4 atrastas, 4 sasaistītas')],
            [x('Mode', 'Режим', 'Režīms'), x('read only. Writing needs the owner and passing tests.', 'только чтение. Для записи нужны владелец и пройденные тесты.', 'tikai lasīšana. Rakstīšanai vajag īpašnieku un izietus testus.')],
            [x('Secrets', 'Секреты', 'Noslēpumi'), x('by reference only, none copied', 'только ссылкой, ни один не скопирован', 'tikai ar atsauci, neviens nav nokopēts')],
          ]),
          '',
          t.next,
          `  ${test}`,
        ],
        0,
      ),
    'schema-invalid': () =>
      run(
        x('connector init: schema errors', 'connector init: ошибки схемы', 'connector init: shēmas kļūdas'),
        x('Met when the schema file has errors.', 'Встречается, когда в файле схемы есть ошибки.', 'Sastopams, kad shēmas failā ir kļūdas.'),
        create,
        [
          warn(x('Invalid input: openapi.yaml has 3 errors. Nothing was created.', 'Неверный ввод: в openapi.yaml 3 ошибки. Ничего не создано.', 'Nederīga ievade: failā openapi.yaml ir 3 kļūdas. Nekas nav izveidots.')),
          '',
          ...cols([
            ['/paths/~1orders/post/requestBody', x('required, missing', 'обязательно, отсутствует', 'obligāts, trūkst')],
            ['/components/schemas/Order/properties/total', x('expected string, got number', 'нужна строка, дано число', 'vajag virkni, dots skaitlis')],
            ['/paths/~1orders~1{id}/get/operationId', x('missing', 'отсутствует', 'trūkst')],
          ]),
          '',
          x('Fix the file and run the command again.', 'Исправьте файл и повторите команду.', 'Izlabojiet failu un atkārtojiet komandu.'),
        ],
        2,
      ),
    'test-pass': () =>
      run(
        x('connector test: passed', 'connector test: пройдено', 'connector test: izieti'),
        x('Run in the sandbox before writing is switched on.', 'Запускается в песочнице до включения записи.', 'Palaiž smilškastē, pirms tiek ieslēgta rakstīšana.'),
        test,
        [
          x('Contract tests passed: 12 of 12.', 'Контрактные тесты пройдены: 12 из 12.', 'Līguma testi izieti: 12 no 12.'),
          '',
          ...cols([
            ['offer.read', 'pass', '3/3'],
            ['order.create', 'pass', '4/4'],
            ['order.read_back', 'pass', '3/3'],
            ['receipt.ack', 'pass', '2/2'],
          ]),
          '',
          ...cols([
            [t.sandbox, host],
            [t.writes, x('sandbox only, none in the live environment', 'только в песочнице, в рабочей среде ни одной', 'tikai smilškastē, darba vidē nevienas')],
          ]),
          '',
          x('The owner can now switch writing on in the console.', 'Теперь владелец может включить запись в консоли.', 'Tagad īpašnieks var ieslēgt rakstīšanu konsolē.'),
        ],
        0,
      ),
    'test-fail': () =>
      run(
        x('connector test: mismatch', 'connector test: расхождение', 'connector test: neatbilstība'),
        x('Met when the sandbox returns something other than the manifest says.', 'Встречается, когда песочница возвращает не то, что сказано в манифесте.', 'Sastopams, kad smilškaste atgriež ko citu, nekā teikts manifestā.'),
        test,
        [
          warn(x('Contract tests failed: 11 of 12 passed, 1 mismatch.', 'Контрактные тесты не пройдены: 11 из 12, 1 расхождение.', 'Līguma testi nav izieti: 11 no 12, 1 neatbilstība.')),
          '',
          ...cols(
            [
              ['offer.read', 'pass', '3/3'],
              ['order.create', 'pass', '4/4'],
              ['order.read_back', 'fail', '2/3'],
              ['receipt.ack', 'pass', '2/2'],
            ],
            [2],
          ),
          '',
          ...cols(
            [
              [x('Test', 'Тест', 'Tests'), 'order.read_back.total'],
              [t.expected, `total ${d.now}`],
              [t.observed, `total ${money(CHARGED, locale)}`],
              [t.result, plain(d.check.mismatch)],
            ],
            [2, 3],
          ),
          '',
          x(`${off} Fix the field mapping in ./connector/manifest.yaml.`, `${off} Исправьте поля в ./connector/manifest.yaml.`, `${off} Izlabojiet laukus ./connector/manifest.yaml.`),
        ],
        3,
      ),
    insufficient: () =>
      run(
        x('connector test: not enough data', 'connector test: недостаточно данных', 'connector test: nepietiek datu'),
        x('Met when a test could not be judged either way.', 'Встречается, когда тест нельзя оценить ни в одну сторону.', 'Sastopams, kad testu nevar novērtēt ne uz vienu pusi.'),
        test,
        [
          warn(x('Not enough data: 9 of 12 tests ran, 3 could not be judged.', 'Недостаточно данных: выполнено 9 тестов из 12, 3 оценить нельзя.', 'Nepietiek datu: izpildīti 9 testi no 12, 3 nevar novērtēt.')),
          '',
          ...cols(
            [
              ['offer.read', 'pass', '3/3'],
              ['order.create', 'pass', '4/4'],
              ['order.read_back', 'unknown', '0/3'],
              ['receipt.ack', 'pass', '2/2'],
            ],
            [2],
          ),
          '',
          ...cols(
            [
              [x('Missing', 'Не хватает', 'Trūkst'), x('the sandbox returns no order ID to read back by', 'песочница не возвращает ID заказа для повторного чтения', 'smilškaste neatgriež pasūtījuma ID atkārtotai nolasīšanai')],
              [t.result, plain(d.check.unknown)],
            ],
            [1],
          ),
          '',
          x(`This is neither a pass nor a failure. ${off}`, `Это не успех и не провал. ${off}`, `Tas nav ne izdevies, ne neizdevies. ${off}`),
          x('Declare the correlation key in ./connector/manifest.yaml.', 'Укажите ключ корреляции в ./connector/manifest.yaml.', 'Norādiet korelācijas atslēgu ./connector/manifest.yaml.'),
        ],
        4,
      ),
    'sandbox-down': () =>
      run(
        x('connector test: sandbox unavailable', 'connector test: песочница недоступна', 'connector test: smilškaste nav pieejama'),
        x('Met when the sandbox of the service does not answer.', 'Встречается, когда песочница сервиса не отвечает.', 'Sastopams, kad pakalpojuma smilškaste neatbild.'),
        test,
        [
          warn(x('Temporary failure: the sandbox does not answer.', 'Временный сбой: песочница не отвечает.', 'Īslaicīga kļūme: smilškaste neatbild.')),
          '',
          ...cols([
            [t.sandbox, host],
            [x('Reason', 'Причина', 'Iemesls'), x('no answer in 10 seconds, 3 attempts', 'нет ответа за 10 секунд, 3 попытки', 'nav atbildes 10 sekundēs, 3 mēģinājumi')],
            [x('Tests run', 'Выполнено тестов', 'Izpildīti testi'), '0 / 12'],
            [t.code, 'sandbox_unavailable'],
          ]),
          '',
          x('No test ran, so nothing is known about the connector.', 'Ни один тест не выполнен, о коннекторе ничего не известно.', 'Neviens tests nav izpildīts, par savienotāju nekas nav zināms.'),
          x('Run the command again later.', 'Повторите команду позже.', 'Atkārtojiet komandu vēlāk.'),
        ],
        5,
      ),
  };
  return states[state]?.();
};

const verify: AppBuild = (state, locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const t = words(locale);
  const run = cli(locale);
  const offline = [t.network, t.unused];
  const states: Record<string, () => AppSpec> = {
    valid: () =>
      run(
        x('verify: receipt valid', 'verify: квитанция действительна', 'verify: kvīts ir derīga'),
        x('Run by anyone who holds a receipt file and a set of trusted keys.', 'Запускает любой, у кого есть файл квитанции и набор доверенных ключей.', 'Palaiž ikviens, kam ir kvīts fails un uzticamo atslēgu kopa.'),
        VERIFY,
        verified(locale),
        0,
      ),
    invalid: () =>
      run(
        x('verify: receipt not valid', 'verify: квитанция недействительна', 'verify: kvīts nav derīga'),
        x('Met when the file was changed or damaged after signing.', 'Встречается, когда файл изменён или повреждён после подписи.', 'Sastopams, kad fails pēc parakstīšanas ir mainīts vai bojāts.'),
        VERIFY,
        [
          warn(x('Receipt not valid: the content does not match the signature.', 'Квитанция недействительна: содержимое не совпадает с подписью.', 'Kvīts nav derīga: saturs neatbilst parakstam.')),
          '',
          ...cols(
            [
              [t.receipt, IDS.receipt],
              [t.issuer, ISSUER],
              [t.key, IDS.key],
              [d.axes.signature, x('does not match the content (signature_mismatch)', 'не совпадает с содержимым (signature_mismatch)', 'neatbilst saturam (signature_mismatch)')],
              [t.effect, x('not shown: a modified receipt proves nothing', 'не показан: изменённая квитанция ничего не доказывает', 'nav rādīta: mainīta kvīts neko nepierāda')],
              offline,
            ],
            [3],
          ),
          '',
          x('Digest in the signature:', 'Дайджест в подписи:', 'Jaucējkods parakstā:'),
          `  sha256:959f1761c9a146e208099cb8aa9c3606680d848584e601eac4e0487013f87183`,
          x('Digest of the file:', 'Дайджест файла:', 'Faila jaucējkods:'),
          `  sha256:e6c68aeed40d04c695650c291618471644ae25ac22492c02d1934d5eadf5a68f`,
          '',
          x('The file was modified or damaged after signing. Do not rely on it.', 'Файл изменён или повреждён после подписи. Не полагайтесь на него.', 'Fails pēc parakstīšanas ir mainīts vai bojāts. Nepaļaujieties uz to.'),
          x('Export the receipt again from your PactLatch cabinet.', 'Выгрузите квитанцию заново из кабинета PactLatch.', 'Eksportējiet kvīti vēlreiz no PactLatch kabineta.'),
        ],
        3,
      ),
    'unknown-issuer': () =>
      run(
        x('verify: issuer not trusted', 'verify: издающий узел не доверенный', 'verify: izdevējmezgls nav uzticams'),
        x('Met when the key of the issuer is not among the keys the reader trusts.', 'Встречается, когда ключа издающего узла нет среди ключей, которым доверяет проверяющий.', 'Sastopams, kad izdevējmezgla atslēgas nav starp atslēgām, kurām pārbaudītājs uzticas.'),
        VERIFY,
        [
          warn(x('Not enough data: the issuer key is not in your trust set.', 'Недостаточно данных: ключа издающего узла нет в вашем доверенном наборе.', 'Nepietiek datu: izdevējmezgla atslēgas nav jūsu uzticamības kopā.')),
          '',
          ...cols(
            [
              [t.receipt, IDS.receipt],
              [t.issuer, x(`${ISSUER}, as the receipt says`, `${ISSUER}, по словам самой квитанции`, `${ISSUER}, kā teikts pašā kvītī`)],
              [t.key, x(`${IDS.key}, came inside the receipt`, `${IDS.key}, пришёл вместе с квитанцией`, `${IDS.key}, atnāca kopā ar kvīti`)],
              [t.trust, x('./trust.json, 2 keys, this key is not among them', './trust.json, 2 ключа, этого ключа среди них нет', './trust.json, 2 atslēgas, šīs atslēgas starp tām nav')],
              [d.axes.signature, x('not judged (issuer_untrusted)', 'не оценена (issuer_untrusted)', 'nav vērtēts (issuer_untrusted)')],
              [t.effect, x('not judged', 'не оценён', 'nav vērtēta')],
              offline,
            ],
            [4],
          ),
          '',
          x('A key that arrives with a receipt is not trusted on its own.', 'Ключ, пришедший вместе с квитанцией, сам по себе не считается доверенным.', 'Atslēga, kas atnāk kopā ar kvīti, pati par sevi nav uzticama.'),
          x('Get the issuer key from a source you trust and add it to ./trust.json.', 'Получите ключ из источника, которому доверяете, и добавьте в ./trust.json.', 'Iegūstiet atslēgu no avota, kuram uzticaties, un pievienojiet ./trust.json.'),
        ],
        4,
      ),
    'archived-key': () =>
      run(
        x('verify: archived key', 'verify: архивный ключ', 'verify: arhivēta atslēga'),
        x('Met for an older receipt signed with a key that has since been rotated.', 'Встречается для старой квитанции, подписанной ключом, который с тех пор заменён.', 'Sastopams vecākai kvītij, kas parakstīta ar atslēgu, kura kopš tā laika ir nomainīta.'),
        VERIFY,
        [
          x('Receipt verified with an archived key from your trust set.', 'Квитанция проверена архивным ключом из вашего доверенного набора.', 'Kvīts pārbaudīta ar arhivētu atslēgu no jūsu uzticamības kopas.'),
          '',
          ...cols([
            [t.receipt, 'rcp_1a6r3h8w'],
            [t.issuer, ISSUER],
            [t.issued, x('14 Aug 2026, 10:05 EEST', '14 августа 2026, 10:05 EEST', '2026. gada 14. augustā, 10:05 EEST')],
            [d.axes.action, plain(d.action.committed)],
            [d.axes.check, plain(d.check.match)],
            [d.axes.signature, plain(d.signature.signed)],
            [t.key, 'kid_2026_05'],
            [x('Key state', 'Состояние ключа', 'Atslēgas stāvoklis'), x('archived, was in force when the receipt was signed', 'в архиве, действовал в момент подписи квитанции', 'arhivēta, bija spēkā kvīts parakstīšanas brīdī')],
            offline,
          ]),
          '',
          x('An archived key verifies old receipts only. It signs nothing new.', 'Архивный ключ проверяет только старые квитанции. Новых он не подписывает.', 'Arhivēta atslēga pārbauda tikai vecas kvītis. Jaunas tā neparaksta.'),
        ],
        0,
      ),
    'legacy-unsigned': () =>
      run(
        x('verify: imported, never signed', 'verify: импортирована, без подписи', 'verify: importēta, bez paraksta'),
        x('Met for a result imported from an earlier system.', 'Встречается для результата, импортированного из прежней системы.', 'Sastopams rezultātam, kas importēts no iepriekšējās sistēmas.'),
        'pactlatch verify --receipt legacy-20418.json --trust trust.json',
        [
          warn(x('Not verified: this is an imported result that was never signed.', 'Не проверено: это импортированный результат, он никогда не подписывался.', 'Nav pārbaudīts: šis ir importēts rezultāts, kas nekad nav parakstīts.')),
          '',
          ...cols(
            [
              [x('Record', 'Запись', 'Ieraksts'), 'aa13-order-20418'],
              [x('Imported', 'Импортирована', 'Importēts'), when(locale).registered],
              [d.axes.signature, plain(d.signature.legacy)],
              [x('Source', 'Источник', 'Avots'), x('the log of the earlier system, as it was written', 'журнал прежней системы, как он был записан', 'iepriekšējās sistēmas žurnāls, kā tas bija ierakstīts')],
              offline,
            ],
            [2],
          ),
          '',
          x('PactLatch does not sign it afterwards. Treat it as a historical note.', 'PactLatch не подписывает её задним числом. Это историческая запись.', 'PactLatch to vēlāk neparaksta. Tas ir vēsturisks ieraksts.'),
        ],
        4,
      ),
  };
  return states[state]?.();
};

const exported: AppBuild = (state, locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const t = words(locale);
  const run = cli(locale);
  const file = './receipt.redacted.json';
  const other = 'op_5t2n8r4e';
  const states: Record<string, () => AppSpec> = {
    ok: () =>
      run(
        x('export: redacted file written', 'export: маскированный файл записан', 'export: maskēts fails ierakstīts'),
        x('Run to hand an operation to someone who must not see everything.', 'Запускается, чтобы передать операцию тому, кто не должен видеть всё.', 'Palaiž, lai nodotu operāciju kādam, kam nav jāredz viss.'),
        `pactlatch export --operation ${IDS.operation} --redact`,
        [
          x('Redacted export written.', 'Маскированная выгрузка записана.', 'Maskēts eksports ierakstīts.'),
          '',
          ...cols([
            [x('File', 'Файл', 'Fails'), file],
            [t.operation, IDS.operation],
            [t.receipt, IDS.receipt],
            [d.axes.signature, plain(d.signature.masked)],
            [x('Hidden', 'Скрыто', 'Paslēpts'), x('who decided, booking reference, amount, airline request', 'кто решил, номер брони, сумма, запрос в авиакомпании', 'kas izlēma, rezervācijas nr., summa, aviokompānijas pieprasījums')],
            [x('Kept', 'Оставлено', 'Atstāts'), x('the four states, times, issuer, key', 'четыре состояния, время, издающий узел, ключ', 'četri stāvokļi, laiki, izdevējmezgls, atslēga')],
          ]),
          '',
          x('The original stays signed and unchanged in PactLatch.', 'Оригинал остаётся подписанным и неизменным в PactLatch.', 'Oriģināls paliek parakstīts un nemainīts sistēmā PactLatch.'),
          x('Verify the file offline:', 'Проверьте файл без сети:', 'Pārbaudiet failu bez tīkla:'),
          `  pactlatch verify --receipt ${file} --trust trust.json`,
        ],
        0,
      ),
    'not-found': () =>
      run(
        x('export: not found', 'export: не найдено', 'export: nav atrasts'),
        x('Met for an identifier that does not exist or belongs to another scope.', 'Встречается для идентификатора, которого нет или который относится к чужой области.', 'Sastopams identifikatoram, kura nav vai kurš pieder citam tvērumam.'),
        `pactlatch export --operation ${other} --redact`,
        [
          warn(x('Not found, or outside your scope. Nothing more is said.', 'Не найдено либо вне вашей области доступа. Больше ничего не сообщается.', 'Nav atrasts vai ir ārpus jūsu piekļuves. Vairāk nekas netiek teikts.')),
          '',
          ...cols([
            [t.operation, other],
            [t.code, 'not_found_or_forbidden'],
            [x('Written', 'Записано', 'Ierakstīts'), t.nothing],
          ]),
          '',
          x('The message is the same in both cases, so it reveals nothing.', 'Сообщение одинаково в обоих случаях и ничего не раскрывает.', 'Ziņojums abos gadījumos ir vienāds un neko neatklāj.'),
          x('Check the ID and the organization you are signed in to:', 'Проверьте ID и организацию, в которую вы вошли:', 'Pārbaudiet ID un organizāciju, kurā esat pierakstījies:'),
          '  pactlatch whoami',
        ],
        3,
      ),
  };
  return states[state]?.();
};

const migrate: AppBuild = (state, locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const t = words(locale);
  const run = cli(locale);
  const w = {
    subjects: x('Subjects', 'Субъекты', 'Subjekti'),
    grants: x('Grants', 'Поручения', 'Pilnvarojumi'),
    receipts: x('Receipts', 'Квитанции', 'Kvītis'),
    outbox: x('Outbox', 'Очередь отправки', 'Izsūtne'),
    ambiguous: x('Ambiguous keys', 'Неоднозначные ключи', 'Neviennozīmīgas atslēgas'),
    plan: x('Plan', 'План', 'Plāns'),
    equal: x('equal', 'равно', 'vienādi'),
    earlier: x('done earlier, skipped', 'выполнен раньше, пропущен', 'izpildīts agrāk, izlaists'),
    changed: x('Changed', 'Изменено', 'Mainīts'),
  };
  const states: Record<string, () => AppSpec> = {
    inspect: () =>
      run(
        x('migrate inspect: report', 'migrate inspect: отчёт', 'migrate inspect: pārskats'),
        x('The first of four steps when moving from an earlier installation.', 'Первый из четырёх шагов при переезде с прежней установки.', 'Pirmais no četriem soļiem, pārejot no iepriekšējās instalācijas.'),
        'pactlatch migrate inspect',
        [
          x('Inspection finished. Nothing was changed.', 'Осмотр завершён. Ничего не изменено.', 'Apskate pabeigta. Nekas nav mainīts.'),
          '',
          ...cols([
            [x('Source', 'Источник', 'Avots'), x('prototype aa13, schema 7', 'прототип aa13, схема 7', 'prototips aa13, shēma 7')],
            [x('Target', 'Цель', 'Mērķis'), x('pactlatch 2.1.0, schema 42, environment: test', 'pactlatch 2.1.0, схема 42, среда: тестовая', 'pactlatch 2.1.0, shēma 42, vide: testa')],
            [w.subjects, '128'],
            [w.receipts, x('412, all unsigned in the source', '412, в источнике все без подписи', '412, avotā visas bez paraksta')],
            [w.outbox, x('9 undelivered events', '9 недоставленных событий', '9 nepiegādāti notikumi')],
            [w.ambiguous, '3'],
            [t.report, './migrate/inspect.json'],
          ]),
          '',
          t.next,
          '  pactlatch migrate plan',
        ],
        0,
      ),
    plan: () =>
      run(
        x('migrate plan: steps and checkpoints', 'migrate plan: шаги и контрольные точки', 'migrate plan: soļi un kontrolpunkti'),
        x('Run after the inspection, before anything is changed.', 'Запускается после осмотра, до любых изменений.', 'Palaiž pēc apskates, pirms kaut kas tiek mainīts.'),
        'pactlatch migrate plan',
        [
          x('Plan written: 4 steps, 4 checkpoints. Nothing was changed.', 'План записан: 4 шага, 4 контрольные точки. Ничего не изменено.', 'Plāns ierakstīts: 4 soļi, 4 kontrolpunkti. Nekas nav mainīts.'),
          '',
          ...cols([
            ['1  subjects', 'cp_subjects', x('128 subjects', '128 субъектов', '128 subjekti')],
            ['2  grants', 'cp_grants', x('scopes mapped to rights', 'scope сопоставлены с правами', 'tvērumi sasaistīti ar tiesībām')],
            ['3  receipts', 'cp_receipts', x('412 imported as legacy_unsigned', '412 импортируются как legacy_unsigned', '412 importē kā legacy_unsigned')],
            ['4  outbox', 'cp_outbox', x('9 events, delivery resumes after verify', '9 событий, доставка продолжится после verify', '9 notikumi, piegāde turpinās pēc verify')],
          ]),
          '',
          ...cols([
            [w.plan, './migrate/plan.json'],
            [t.environment, x('test', 'тестовая', 'testa')],
            [x('Old receipts', 'Старые квитанции', 'Vecās kvītis'), x('never signed afterwards', 'задним числом не подписываются', 'vēlāk netiek parakstītas')],
          ]),
          '',
          t.next,
          `  ${PLAN}`,
        ],
        0,
      ),
    apply: () =>
      run(
        x('migrate apply: progress', 'migrate apply: ход выполнения', 'migrate apply: norise'),
        x('Met when a run that was interrupted is started again.', 'Встречается, когда прерванный запуск начинают снова.', 'Sastopams, kad pārtrauktu palaišanu sāk no jauna.'),
        PLAN,
        [
          x('Resumed from checkpoint cp_grants. Steps 1 and 2 were not run again.', 'Продолжено с точки cp_grants. Шаги 1 и 2 повторно не выполнялись.', 'Turpināts no kontrolpunkta cp_grants. 1. un 2. solis nav atkārtots.'),
          '',
          ...cols([
            ['1  subjects', 'cp_subjects', w.earlier],
            ['2  grants', 'cp_grants', w.earlier],
            ['3  receipts', 'cp_receipts', x('done, 412 of 412', 'выполнен, 412 из 412', 'izpildīts, 412 no 412')],
            ['4  outbox', 'cp_outbox', x('done, 9 of 9', 'выполнен, 9 из 9', 'izpildīts, 9 no 9')],
          ]),
          '',
          x('A repeated run is safe: a finished checkpoint is never applied twice.', 'Повторный запуск безопасен: пройденная точка не применяется дважды.', 'Atkārtota palaišana ir droša: pabeigtu kontrolpunktu nepiemēro divreiz.'),
          '',
          t.next,
          '  pactlatch migrate verify',
        ],
        0,
      ),
    verified: () =>
      run(
        x('migrate verify: parity verified', 'migrate verify: паритет проверен', 'migrate verify: paritāte pārbaudīta'),
        x('Run after apply, before the old installation is switched off.', 'Запускается после apply, до отключения прежней установки.', 'Palaiž pēc apply, pirms tiek izslēgta iepriekšējā instalācija.'),
        'pactlatch migrate verify',
        [
          x('Parity verified: source and target hold the same records.', 'Паритет проверен: в источнике и в цели одни и те же записи.', 'Paritāte pārbaudīta: avotā un mērķī ir tie paši ieraksti.'),
          '',
          ...cols([
            [w.subjects, '128 / 128', w.equal],
            [w.grants, '57 / 57', w.equal],
            [w.receipts, '412 / 412', w.equal],
            [w.outbox, '9 / 9', w.equal],
          ]),
          '',
          ...cols([
            [d.axes.signature, plain(d.signature.legacy)],
            [t.report, './migrate/verify.json'],
          ]),
          '',
          x('Delivery of the 9 waiting events resumes. No order is run again.', 'Доставка 9 ожидающих событий возобновляется. Ни один заказ не повторяется.', '9 gaidošo notikumu piegāde atsākas. Neviens pasūtījums netiek atkārtots.'),
        ],
        0,
      ),
    'wrong-environment': () =>
      run(
        x('migrate apply: wrong environment', 'migrate apply: не та среда', 'migrate apply: nepareiza vide'),
        x('Met when a plan made for the test environment is applied on a live server.', 'Встречается, когда план для тестовой среды применяют на сервере рабочей среды.', 'Sastopams, kad testa videi sastādītu plānu piemēro darba vides serverī.'),
        PLAN,
        [
          warn(x('Refused: the plan was made for another environment.', 'Отказ: план составлен для другой среды.', 'Atteikts: plāns sastādīts citai videi.')),
          '',
          ...cols(
            [
              [w.plan, x('environment: test', 'среда: тестовая', 'vide: testa')],
              [x('This server', 'Этот сервер', 'Šis serveris'), x('environment: live', 'среда: рабочая', 'vide: darba')],
              [t.code, 'environment_mismatch'],
              [w.changed, t.nothing],
            ],
            [1],
          ),
          '',
          x('Make a plan on this server, or apply this one in the test environment.', 'Составьте план на этом сервере или примените этот в тестовой среде.', 'Sastādiet plānu šajā serverī vai piemērojiet šo testa vidē.'),
        ],
        3,
      ),
    quarantined: () =>
      run(
        x('migrate apply: records set aside', 'migrate apply: записи в карантине', 'migrate apply: ieraksti karantīnā'),
        x('Met when some records cannot be matched without guessing.', 'Встречается, когда часть записей нельзя сопоставить без догадок.', 'Sastopams, kad daļu ierakstu nevar sasaistīt bez minēšanas.'),
        PLAN,
        [
          warn(x('Applied with 5 records set aside. They were not imported.', 'Применено, 5 записей отложены в карантин. Они не импортированы.', 'Piemērots, 5 ieraksti nolikti karantīnā. Tie nav importēti.')),
          '',
          ...cols(
            [
              [x('Unmatched subjects', 'Несопоставленные субъекты', 'Nesasaistīti subjekti'), '2', x('no owner found in the target', 'в цели не найден владелец', 'mērķī nav atrasts īpašnieks')],
              [w.ambiguous, '3', x('one key, two different meanings', 'один ключ, два разных смысла', 'viena atslēga, divas dažādas nozīmes')],
            ],
            [0, 1],
          ),
          '',
          ...cols([
            [x('Imported', 'Импортировано', 'Importēts'), x('126 subjects, 409 receipts', '126 субъектов, 409 квитанций', '126 subjekti, 409 kvītis')],
            [t.report, './migrate/quarantine.json'],
          ]),
          '',
          x('Nothing was guessed and nothing was merged.', 'Ничего не угадывалось и ничего не объединялось.', 'Nekas netika minēts un nekas netika apvienots.'),
          x('Resolve each record in the report, then run apply again.', 'Разберите каждую запись из отчёта и запустите apply снова.', 'Atrisiniet katru ierakstu pārskatā un palaidiet apply vēlreiz.'),
        ],
        3,
      ),
  };
  return states[state]?.();
};

const common: AppBuild = (state, locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const t = words(locale);
  const run = cli(locale);
  const rule = x('Rule', 'Правило', 'Noteikums');
  const states: Record<string, () => AppSpec> = {
    help: () =>
      run(
        x('Help for a command', 'Справка по команде', 'Komandas palīdzība'),
        x('Printed by any command that is given --help.', 'Печатает любая команда, которой передан --help.', 'Izdrukā jebkura komanda, kurai dots --help.'),
        'pactlatch verify --help',
        [
          x('Verify a receipt or a dispute packet without the network.', 'Проверить квитанцию или досье спора без сети.', 'Pārbaudīt kvīti vai strīda paketi bez tīkla.'),
          '',
          x('Usage:', 'Использование:', 'Lietojums:'),
          '  pactlatch verify --receipt <file> --trust <file> [--json] [--no-color]',
          '',
          x('Options:', 'Параметры:', 'Opcijas:'),
          ...cols([
            ['  --receipt <file>', x('the receipt to verify', 'проверяемая квитанция', 'pārbaudāmā kvīts')],
            ['  --trust <file>', x('the keys you trust, chosen by you', 'ключи, которым доверяете вы', 'atslēgas, kurām uzticaties jūs')],
            ['  --json', x('one JSON object, for CI', 'один объект JSON, для CI', 'viens JSON objekts, CI vajadzībām')],
            ['  --no-color', x('no colour: the words carry the state', 'без цвета: состояние передают слова', 'bez krāsas: stāvokli pasaka vārdi')],
          ]),
          '',
          x('Exit codes:', 'Коды выхода:', 'Izejas kodi:'),
          ...cols([0, 2, 3, 4, 5].map((exit) => [`  ${exit}`, t.means[exit]])),
        ],
        0,
      ),
    json: () =>
      run(
        x('JSON output for CI', 'Вывод JSON для CI', 'JSON izvade CI vajadzībām'),
        x('Printed by any command that is given --json, for a script to read.', 'Печатает любая команда, которой передан --json, чтобы вывод читал скрипт.', 'Izdrukā jebkura komanda, kurai dots --json, lai izvadi lasītu skripts.'),
        `${VERIFY} --json`,
        json({
          schema: 'pactlatch.verify/1',
          receipt: IDS.receipt,
          operation: IDS.operation,
          issuer: ISSUER,
          issued_at: d.at.utc,
          action: d.action.committed.code,
          fact_check: d.check.match.code,
          signature: d.signature.signed.code,
          key_id: IDS.key,
          fresh_until: '2027-01-05T12:10:00Z',
          network_used: false,
          exit: 0,
        }),
        0,
        [[rule, x('Keys and codes are the same in every language. Only sentences are translated.', 'Ключи и коды одинаковы на всех языках. Переводятся только предложения.', 'Atslēgas un kodi visās valodās ir vienādi. Tulkoti tiek tikai teikumi.')]],
      ),
    'no-color': () =>
      run(
        x('Output without colour', 'Вывод без цвета', 'Izvade bez krāsas'),
        x('Printed with --no-color, or when the output is not a terminal.', 'Печатается с --no-color либо когда вывод идёт не в терминал.', 'Izdrukā ar --no-color vai tad, kad izvade nav terminālis.'),
        `${VERIFY} --no-color`,
        verified(locale),
        0,
        [[rule, x('Every state is a word followed by its code. Colour only repeats it.', 'Каждое состояние — слово, за которым идёт его код. Цвет его только повторяет.', 'Katrs stāvoklis ir vārds, kam seko tā kods. Krāsa to tikai atkārto.')]],
      ),
    narrow: () =>
      run(
        x('Output at 80 columns', 'Вывод в 80 колонок', 'Izvade 80 kolonnās'),
        x('Printed in a narrow terminal for an operation with a long identifier.', 'Печатается в узком терминале для операции с длинным идентификатором.', 'Izdrukā šaurā terminālī operācijai ar garu identifikatoru.'),
        VERIFY,
        verified(locale, IDS.long),
        0,
        [[rule, x('A long identifier takes a line of its own and is never cut.', 'Длинный идентификатор занимает отдельную строку и никогда не обрезается.', 'Garš identifikators aizņem atsevišķu rindu un nekad netiek apgriezts.')]],
      ),
  };
  return states[state]?.();
};

// The same share of confirmations as on the screen and in the email. A stored notice is never called a revocation.
const revoke: AppBuild = (state, locale) => {
  const x = say3(locale);
  const t = words(locale);
  const run = cli(locale);
  const command = `pactlatch revocation status ${REVOCATION}`;
  const head = cols([
    [x('Revocation', 'Отзыв', 'Atsaukšana'), REVOCATION],
    [x('Agent', 'Агент', 'Aģents'), `${agent.name}, ${agent.id}`],
    [x('Asked', 'Запрошен', 'Pieprasīta'), when(locale).now],
  ]);
  const checked = (time: string) => `${x('verified', 'проверено', 'pārbaudīts')} ${moment(locale, time)} (verified)`;
  const states: Record<string, () => AppSpec> = {
    'one-of-three': () =>
      run(
        x('Revocation: 1 of 3 confirmed', 'Отзыв: подтверждён на 1 из 3', 'Atsaukšana: apstiprināta 1 no 3'),
        x('Run after a revocation to see what each site has done with it.', 'Запускается после отзыва, чтобы увидеть, что с ним сделал каждый сайт.', 'Palaiž pēc atsaukšanas, lai redzētu, ko ar to izdarījusi katra vietne.'),
        command,
        [
          warn(x(`Revocation of ${agent.name}: confirmed at 1 of 3 sites.`, `Отзыв ${agent.name}: подтверждён на 1 из 3 сайтов.`, `${agent.name} atsaukšana: apstiprināta 1 no 3 vietnēm.`)),
          '',
          ...head,
          '',
          ...cols(
            [
              [SITES.forum.name, x('stored, applied and verified, 14:11 EET (verified)', 'сохранено, применено и проверено, 14:11 EET (verified)', 'saglabāts, piemērots un pārbaudīts, 14:11 EET (verified)')],
              [SITES.hotel.name, x('stored only: not applied yet, not verified (stored)', 'только сохранено: ещё не применено, не проверено (stored)', 'tikai saglabāts: vēl nav piemērots, nav pārbaudīts (stored)')],
              [SITES.shop.name, x('offline: the notice is not delivered yet (unreachable)', 'нет связи: уведомление ещё не доставлено (unreachable)', 'nav sakaru: paziņojums vēl nav piegādāts (unreachable)')],
            ],
            [1, 2],
          ),
          '',
          x(`${agent.name} is not revoked everywhere yet. A stored notice is not a revocation.`, `${agent.name} ещё не отозван везде. Сохранённое уведомление не равно отзыву.`, `${agent.name} vēl nav atsaukts visur. Saglabāts paziņojums nav atsaukšana.`),
          x('The check repeats by itself. Read the status again:', 'Проверка повторяется сама. Перечитать статус:', 'Pārbaude atkārtojas pati. Nolasīt statusu vēlreiz:'),
          `  ${command}`,
        ],
        4,
      ),
    'all-verified': () =>
      run(
        x('Revocation: 3 of 3 verified', 'Отзыв: проверен на 3 из 3', 'Atsaukšana: pārbaudīta 3 no 3'),
        x('Met when every site has been checked after the revocation.', 'Встречается, когда после отзыва проверен каждый сайт.', 'Sastopams, kad pēc atsaukšanas ir pārbaudīta katra vietne.'),
        command,
        [
          x(`Revocation of ${agent.name}: verified at 3 of 3 sites.`, `Отзыв ${agent.name}: проверен на 3 из 3 сайтов.`, `${agent.name} atsaukšana: pārbaudīta 3 no 3 vietnēm.`),
          '',
          ...head,
          '',
          ...cols([
            [SITES.forum.name, checked('14:11')],
            [SITES.hotel.name, checked('14:19')],
            [SITES.shop.name, checked('16:42')],
          ]),
          '',
          x(`${agent.name} has no access at any of the three sites.`, `У ${agent.name} нет доступа ни на одном из трёх сайтов.`, `${agent.name} nav piekļuves nevienā no trim vietnēm.`),
          x('The history of each connection is kept.', 'История каждого подключения сохранена.', 'Katra savienojuma vēsture ir saglabāta.'),
        ],
        0,
      ),
    json: () =>
      run(
        x('Revocation status as JSON', 'Статус отзыва в JSON', 'Atsaukšanas statuss JSON formā'),
        x('Printed with --json, for a script that waits for the revocation.', 'Печатается с --json для скрипта, который ждёт завершения отзыва.', 'Izdrukā ar --json skriptam, kas gaida atsaukšanas pabeigšanu.'),
        `${command} --json`,
        json({
          schema: 'pactlatch.revocation/1',
          revocation: REVOCATION,
          agent: agent.id,
          confirmed: 1,
          total: 3,
          complete: false,
          sites: [
            { site: SITES.forum.domain, state: 'verified', checked_at: '2026-12-29T12:11:00Z' },
            { site: SITES.hotel.domain, state: 'stored', checked_at: '2026-12-29T12:11:00Z' },
            { site: SITES.shop.domain, state: 'unreachable', checked_at: null },
          ],
          exit: 4,
        }),
        4,
        [[t.code, [code('verified'), code('stored'), code('unreachable')]]],
      ),
  };
  return states[state]?.();
};

export const d08b: Record<string, Entry> = {
  'D08-PRINT': { build: print, frame: 'channel', channel: 'print', base: 'effect' },
  'D08-AGENT-MSG': { build: message, frame: 'channel', channel: 'agent', base: 'needs-decision' },
  'D08-AGENT-IDENTITY': { build: identity, frame: 'channel', channel: 'agent', base: 'needs-owner' },
  'D08-CLI-INIT': { build: init, frame: 'channel', channel: 'cli', base: 'ok' },
  'D08-CLI-DOCTOR': { build: doctor, frame: 'channel', channel: 'cli', base: 'ok' },
  'D08-CLI-DEMO': { build: demo, frame: 'channel', channel: 'cli', base: 'expected-review' },
  'D08-CLI-CONNECTOR': { build: connector, frame: 'channel', channel: 'cli', base: 'init-ok' },
  'D08-CLI-VERIFY': { build: verify, frame: 'channel', channel: 'cli', base: 'valid' },
  'D08-CLI-EXPORT': { build: exported, frame: 'channel', channel: 'cli', base: 'ok' },
  'D08-CLI-MIGRATE': { build: migrate, frame: 'channel', channel: 'cli', base: 'inspect' },
  'D08-CLI-COMMON': { build: common, frame: 'channel', channel: 'cli', base: 'help' },
  'D08-CLI-REVOKE': { build: revoke, frame: 'channel', channel: 'cli', base: 'one-of-three' },
};
