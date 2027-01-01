// D06, second part: monitoring, write controls, recovery, exports and retention of one organization, and the installation itself: its environment and its cost.
// Every name, identifier, moment and number is fictional. A number stands for a measure in a demonstration and is never a result of PactLatch.
import { money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import { noAnswer, trace } from './common';
import { loadedAt, unanswered } from './d06a';
import { deal, mark } from './deal';
import { CLOUD_ORGS, IDS, OPS_IDS, ORG, SERVICES, STAFF, ops } from './ops';

type Rows = [string, Cell | Cell[]][];
type Measure = Extract<Block, { kind: 'meter' }>['rows'][number];

// The installation's own version and the one before it, for the rollback.
const VERSION = { now: '2.4.1', back: '2.4.0' };
const EXPORTS = ['exp_4w6y9h', 'exp_4v2m7c', 'exp_4t8d3r', 'exp_4s1n6p', 'exp_4q5b0x'];
// The export that was asked for with sensitive fields and made with them masked.
const EXPORT_LIMITED = 'exp_4w8c1d';
const CLEANUP = 'cln_8d3f1a';
// The accepted appeal about the incident of 22 Dec 2026, under the numbers d14.ts gives it.
const CORRECTED = { appeal: 'APL-0457', incident: 'tsg_5h2k9d', correction: 'tsg_8m4q1x' };
const CLEANUP_SUBJECT = 'cln_8d3f4c';
const AIR = SERVICES.air.action;
const STORES = SERVICES.stores.action;
// A severity is a word, never a ring of its own.
const plain = (cell: Cell): string => (typeof cell === 'string' ? cell : cell.text);

// A form that got no answer: the form stands below with what was typed.
const notSent = (locale: Locale, pair: string): Block[] => {
  const x = say3(locale);
  return [
    { kind: 'notice', alert: true, ...noAnswer(locale) },
    { kind: 'facts', rows: [[x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'), { text: trace(pair), code: true }]] },
  ];
};

const words = (locale: Locale) => {
  const x = say3(locale);
  const goes = x('Works', 'Работает', 'Darbojas');
  const kept = [x('Readback', 'Независимое чтение', 'Neatkarīgā nolasīšana'), x('Delivery of receipts', 'Доставка квитанций', 'Kvīšu piegāde'), x('Revocation of access', 'Отзыв доступа', 'Piekļuves atsaukšana'), x('Receipt verification', 'Проверка квитанций', 'Kvīšu pārbaude')];
  return {
    both: x(`${AIR} and ${STORES}`, `${AIR} и ${STORES}`, `${AIR} un ${STORES}`),
    dec: (day: number, time: string) => x(`${day} Dec 2026, ${time} EET`, `${day} декабря 2026, ${time} EET`, `2026. gada ${day}. decembrī, ${time} EET`),
    goes: { text: goes, tone: 'held' } as Cell,
    // What a pause, a switch and an incident never stop.
    kept: kept.map((name): [string, Cell] => [name, { text: goes, tone: 'held' }]),
    keptEnds: kept.map((name): [string, string] => [name, goes]),
    keptEnd: [x('Readback, receipts, revoking access', 'Независимое чтение, квитанции, отзыв доступа', 'Neatkarīgā nolasīšana, kvītis, piekļuves atsaukšana'), goes] as [string, string],
    working: x('Keeps working', 'Продолжает работать', 'Turpina darboties'),
    unknown: x('Not known', 'Неизвестно', 'Nav zināms'),
    toControls: x('Open write controls', 'К управлению записью', 'Uz rakstīšanas vadību'),
    toRecovery: x('Open recovery', 'Открыть восстановление', 'Atvērt atkopšanu'),
    toEnvironment: x('Back to the environment', 'К состоянию среды', 'Atpakaļ uz vidi'),
    cols: {
      operation: x('Operation', 'Операция', 'Operācija'),
      action: x('Action', 'Действие', 'Darbība'),
      outcome: x('Outcome', 'Исход', 'Iznākums'),
      state: x('State', 'Состояние', 'Stāvoklis'),
    },
    reason: x('Reason', 'Причина', 'Iemesls'),
    scope: x('Scope', 'Область', 'Tvērums'),
    installation: x('Installation', 'Установка', 'Instalācija'),
  };
};

const monitor: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const o = ops(locale);
  const t = words(locale);
  const frame = o.frame(STAFF.operator);
  const title = x('Monitoring', 'Мониторинг', 'Uzraudzība');
  const ok: Cell = { text: x('Within limits', 'В норме', 'Robežās'), tone: 'held' };
  const attention: Cell = { text: x('Needs attention', 'Требует внимания', 'Jāpievērš uzmanība'), tone: 'alert' };
  const names = {
    service: x('Service state', 'Состояние сервиса', 'Pakalpojuma stāvoklis'),
    hot: x('Hot resources', 'Горячие ресурсы', 'Noslogotie resursi'),
    facts: x('Fact verification', 'Проверка фактов', 'Faktu pārbaude'),
    delivery: x('Delivery', 'Доставка', 'Piegāde'),
    quality: x('Integration quality', 'Качество интеграций', 'Integrāciju kvalitāte'),
  };
  // What the queue holds at 14:10 EET on 29 Dec 2026. The calm page is of a day before all of it.
  const doubt: [Cell, string] = [attention, x('3 outcomes are not known; 2 of them are under investigation. The queue lists each one.', 'Неизвестны 3 исхода, по 2 из них идёт расследование. Каждый есть в очереди.', 'Nav zināmi 3 iznākumi, par 2 no tiem notiek izmeklēšana. Katrs ir redzams rindā.')];
  const twoDead: [Cell, string] = [attention, x('2 receipts to one recipient are not acknowledged, and that recipient is isolated.', 'О получении 2 квитанций одним получателем не сообщено, этот получатель изолирован.', 'Par 2 kvīšu saņemšanu viens saņēmējs nav ziņojis, un šis saņēmējs ir izolēts.')];
  type Panel = keyof typeof names;
  const calm: Record<Panel, string> = {
    service: x('Every invariant holds and requests are answered.', 'Все инварианты соблюдаются, запросы получают ответ.', 'Visi invarianti ir spēkā, un pieprasījumi saņem atbildi.'),
    hot: x('No resource is near its limit and nothing waits on a lock.', 'Ни один ресурс не близок к пределу, блокировок никто не ждёт.', 'Neviens resurss nav tuvu robežai, un neviens negaida bloķējumu.'),
    facts: x('No outcome is unknown and no investigation is open.', 'Неизвестных исходов и открытых расследований нет.', 'Nav nezināmu iznākumu un atvērtu izmeklēšanu.'),
    delivery: x('Every receipt was acknowledged with a matching digest.', 'Каждая квитанция получена: дайджест в ответе совпал.', 'Katra kvīts ir saņemta: jaucējvērtība atbildē sakrīt.'),
    quality: x('All four services answer and their readbacks are current.', 'Все четыре сервиса отвечают, независимое чтение актуально.', 'Visi četri pakalpojumi atbild, un neatkarīgā nolasīšana ir aktuāla.'),
  };
  // The five panels, each with its own ring and one sentence. A state names only the panels that differ from the calm ones.
  // only: the panels of this block, when a page draws one of them apart.
  const panels = (over: Partial<Record<Panel, [Cell, string]>> = {}, only: Panel[] = Object.keys(names) as Panel[]): Block => ({
    kind: 'parts',
    items: only.map((id) => ({ title: names[id], status: over[id]?.[0] ?? ok, note: over[id]?.[1] ?? calm[id] })),
  });
  const within = (en: string, ru: string, lv: string, end = '14:10') => x(`${en}, 13:55 to ${end} EET on 29 Dec 2026, Test`, `${ru}, 13:55–${end} EET 29 декабря 2026, среда Тест`, `${lv}, 2026. gada 29. decembrī 13:55–${end} EET, vide Tests`);
  const calmDay = x('Measures, 09:55 to 10:10 EET on 27 Dec 2026, Test', 'Показатели, 09:55–10:10 EET 27 декабря 2026, среда Тест', 'Rādītāji, 2026. gada 27. decembrī 09:55–10:10 EET, vide Tests');
  const meter = (caption: string, rows: Measure[]): Block => ({ kind: 'meter', caption, head: o.meterHead, rows });
  const noLimit = x('No limit of its own', 'Своего предела нет', 'Savas robežas nav');
  const alertAt = x('Alert at 1', 'Оповещение с 1', 'Brīdinājums no 1');
  const row = {
    ack: (value: string, share: number): Measure => ({ name: x('Age of the oldest pending ACK', 'Самое долгое ожидание ответа о получении', 'Vecākā gaidošā ACK vecums'), value, limit: x('60\u00a0s', '60\u00a0с', '60\u00a0s'), share, basis: o.basis.fact }),
    waiting: (value: string): Measure => ({ name: x('Receipts waiting for an ACK', 'Квитанции, ожидающие ответа о получении', 'Kvītis, kas gaida ACK'), value, limit: noLimit, basis: o.basis.fact }),
    dead: (value: string, share: number): Measure => ({ name: x('Undelivered receipts', 'Недоставленные квитанции', 'Nepiegādātās kvītis'), value, limit: alertAt, share, basis: o.basis.fact }),
    unknown: (value: string, share: number): Measure => ({ name: x('Operations with an unknown outcome', 'Операции с неизвестным исходом', 'Operācijas ar nezināmu iznākumu'), value, limit: alertAt, share, basis: o.basis.fact }),
  };
  const noOrders: [string, Cell] = [x('Order data', 'Данные заказов', 'Pasūtījumu dati'), { text: x('Never shown here', 'Здесь не показываются', 'Šeit netiek rādīti'), withheld: true }];
  const recipient = x('Recipient', 'Получатель', 'Saņēmējs');
  const source: [string, Cell[]] = [x('Source', 'Источник', 'Avots'), [SERVICES.stores.name, { text: SERVICES.stores.domain, code: true }]];
  const seeDead = x('See undelivered receipts', 'Недоставленные квитанции', 'Nepiegādātās kvītis');
  const states: Record<string, () => AppSpec> = {
    healthy: () => ({
      title,
      frame,
      lead: x(
        'Test on 27 Dec 2026, 10:10 EET, before the incident of 29 December. Counts and ages only: the data of an order is never shown here.',
        'Среда Тест 27 декабря 2026, 10:10 EET, до инцидента 29 декабря. Только количества и возраст: данные заказа здесь не показываются.',
        'Vide Tests 2026. gada 27. decembrī, 10:10 EET, pirms 29. decembra incidenta. Tikai skaiti un vecums: pasūtījuma dati šeit netiek rādīti.',
      ),
      blocks: [
        panels({ service: [{ text: x('No data yet', 'Данных пока нет', 'Datu vēl nav'), tone: 'open' }, x('Requests are answered, but there are fewer than 100 in the period, so the 95th percentile is not known.', 'Запросы получают ответ, но за период их меньше 100, поэтому 95-й процентиль неизвестен.', 'Pieprasījumi saņem atbildi, bet periodā to ir mazāk par 100, tāpēc 95. procentile nav zināma.')] }, ['service', 'hot', 'facts', 'delivery']),
        // The panel that the partial state names stands apart, so that it alone gives way when it does not load.
        { ...panels({}, ['quality']), part: true },
        meter(calmDay, [
          row.ack(x('4\u00a0s', '4\u00a0с', '4\u00a0s'), 0.07),
          row.dead('0', 0),
          row.unknown('0', 0),
          {
            name: x('Whole path, 95th percentile', 'Весь путь, 95-й процентиль', 'Viss ceļš, 95. procentile'),
            value: t.unknown,
            limit: x('The budget of each action', 'Бюджет каждого действия', 'Katras darbības budžets'),
            basis: o.basis.none,
            note: x('Fewer than 100 requests in the period', 'Меньше 100 запросов за период', 'Mazāk nekā 100 pieprasījumu periodā'),
          },
        ]),
        o.demo,
      ],
      acts: { controls: { text: t.toControls, kind: 'plain' }, fairness: { text: x('Fair share of service', 'Равная доля обслуживания', 'Apkalpošanas vienlīdzība'), kind: 'plain' } },
    }),
    alert: () => ({
      title: x('Alert: 2 receipts not acknowledged', 'Оповещение: о получении 2 квитанций не сообщено', 'Brīdinājums: par 2 kvīšu saņemšanu nav ziņots'),
      frame,
      lead: x(
        'One recipient answers without the ACK contract, so 2 receipts sent to it were never acknowledged. The operations themselves are done and are not run again.',
        'Один получатель отвечает без контракта ACK, поэтому получение 2 квитанций он не подтвердил. Сами операции выполнены и повторно не выполняются.',
        'Viens saņēmējs atbild bez ACK līguma, tāpēc 2 kvīšu saņemšanu tas nav apstiprinājis. Pašas operācijas ir izpildītas un netiek izpildītas atkārtoti.',
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Its owner fixes the recipient; you resend', 'Получателя исправляет владелец, затем вы отправляете повторно', 'Saņēmēju salabo tā īpašnieks, pēc tam jūs sūtāt atkārtoti'),
          text: x(
            'While the recipient is isolated nothing is sent to it. A resent receipt is the original one with the same event ID. The working instructions name each step of this alert.',
            'Пока получатель изолирован, ему ничего не отправляется. Повторно уходит исходная квитанция с тем же идентификатором события. Шаги по этому оповещению названы в рабочих инструкциях.',
            'Kamēr saņēmējs ir izolēts, tam nekas netiek sūtīts. Atkārtoti tiek sūtīta sākotnējā kvīts ar to pašu notikuma ID. Šī brīdinājuma soļi ir nosaukti darba instrukcijās.',
          ),
          action: w.link('runbooks', x('Working instructions', 'Рабочие инструкции', 'Darba instrukcijas'), 'quiet'),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Rule', 'Правило', 'Noteikums'), x('A receipt stays undelivered after its last attempt', 'Квитанция не доставлена после последней попытки', 'Kvīts nav piegādāta pēc pēdējā mēģinājuma')],
            [x('Since', 'Начало', 'Sākums'), t.dec(28, '16:20')],
            [recipient, [{ text: OPS_IDS.recipientBad, code: true }, { ...o.delivery.isolated, note: x('Since 28 Dec 2026, 16:20 EET', 'С 28 декабря 2026, 16:20 EET', 'Kopš 2026. gada 28. decembra, 16:20 EET') }]],
            [x('Receipts of this recipient', 'Квитанции этого получателя', 'Šī saņēmēja kvītis'), [x('2 undelivered: their attempts ran out', '2 не доставлены: попытки исчерпаны', '2 nav piegādātas: mēģinājumi izsmelti'), x('4 newer ones wait and were never sent to it', '4 более новые ждут, ему их не отправляли', '4 jaunākas gaida un tam nav sūtītas')]],
            [x('Last answer', 'Последний ответ', 'Pēdējā atbilde'), x('HTTP 200, without the event ID and the digest', 'HTTP 200, без идентификатора события и дайджеста', 'HTTP 200, bez notikuma ID un jaucējvērtības')],
            [x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'), { text: trace(w.pair), code: true }],
            noOrders,
          ],
        },
        panels({ facts: doubt, delivery: twoDead }),
        meter(within('Delivery', 'Доставка', 'Piegāde'), [row.dead('2', 2), row.unknown('3', 3)]),
        o.demo,
      ],
      actsAt: 'head',
      acts: { queue: seeDead, controls: { text: t.toControls, kind: 'plain' } },
    }),
    'ack-age': () => ({
      title: x('An acknowledgment is late', 'Ответ о получении задерживается', 'Saņemšanas atbilde kavējas'),
      frame,
      lead: x(
        'At 14:09:40 EET the oldest receipt has waited more than 60 seconds for its acknowledgment, and the recipient is reachable.',
        'На 14:09:40 EET самая старая квитанция ждёт ответа о получении дольше 60 секунд, хотя получатель доступен.',
        'Plkst. 14:09:40 EET vecākā kvīts gaida saņemšanas atbildi ilgāk par 60 sekundēm, lai gan saņēmējs ir sasniedzams.',
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('It is sent again by itself', 'Она отправится снова сама', 'Tā tiks nosūtīta vēlreiz pati'),
          text: x(
            'The same event ID, on schedule; the operation is not run again. If the attempts run out, the receipt appears among the undelivered ones.',
            'С тем же ID события, по расписанию; операция заново не выполняется. Если попытки закончатся, квитанция появится среди недоставленных.',
            'Ar to pašu notikuma ID, pēc grafika; operācija netiek izpildīta vēlreiz. Ja mēģinājumi beidzas, kvīts parādās starp nepiegādātajām.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [recipient, { text: OPS_IDS.recipientOk, code: true }],
            [x('Reachable', 'Доступен', 'Sasniedzams'), { text: x('Yes: it answered a probe on 29 Dec 2026 at 14:09 EET', 'Да: ответил на пробу 29 декабря 2026 в 14:09 EET', 'Jā: atbildēja uz zondi 2026. gada 29. decembrī 14:09 EET'), tone: 'held' }],
            [x('Receipt', 'Квитанция', 'Kvīts'), o.delivery.sent],
            noOrders,
          ],
        },
        panels({ facts: doubt, delivery: [attention, x('One receipt waits for its acknowledgment longer than the limit.', 'Одна квитанция ждёт ответа о получении дольше предела.', 'Viena kvīts gaida saņemšanas atbildi ilgāk par robežu.')] }),
        meter(within('Delivery', 'Доставка', 'Piegāde', '14:09:40'), [row.ack(x('95\u00a0s', '95\u00a0с', '95\u00a0s'), 1.58), row.waiting('1'), row.dead('2', 2)]),
        o.demo,
      ],
      actsAt: 'head',
      acts: { queue: x('See the waiting receipt', 'Ожидающая квитанция', 'Gaidošā kvīts') },
    }),
    draining: () => ({
      title: x('The queue is shrinking', 'Очередь сокращается', 'Rinda sarūk'),
      frame,
      lead: x(
        'The recipient acknowledges again. Waiting receipts leave oldest first, each with its original event ID.',
        'Получатель снова сообщает о получении. Ожидающие квитанции уходят начиная с самой старой, каждая с исходным идентификатором события.',
        'Saņēmējs atkal ziņo par saņemšanu. Gaidošās kvītis aiziet, sākot ar vecāko, katra ar sākotnējo notikuma ID.',
      ),
      top: [
        {
          kind: 'notice',
          title: x('Nothing to do yet', 'Пока делать ничего не нужно', 'Pagaidām nekas nav jādara'),
          text: x(
            'The queue of this recipient empties by itself. The 2 undelivered receipts belong to another recipient, which is isolated.',
            'Очередь этого получателя разгружается сама. 2 недоставленные квитанции относятся к другому получателю, он изолирован.',
            'Šī saņēmēja rinda iztukšojas pati. 2 nepiegādātās kvītis pieder citam saņēmējam, kas ir izolēts.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [recipient, [{ text: OPS_IDS.recipientOk, code: true }, { text: x('Acknowledges again', 'Снова сообщает о получении', 'Atkal ziņo par saņemšanu'), tone: 'held' }]],
            [x('Recovered', 'Восстановился', 'Atjaunojās'), t.dec(29, '14:02')],
            noOrders,
          ],
        },
        panels({ facts: doubt, delivery: [{ text: x('Recovering', 'Восстанавливается', 'Atjaunojas'), tone: 'open' }, x('The recipient acknowledges again and the waiting receipts are leaving.', 'Получатель снова сообщает о получении, ожидающие квитанции уходят.', 'Saņēmējs atkal ziņo par saņemšanu, un gaidošās kvītis aiziet.')] }),
        meter(within('Delivery', 'Доставка', 'Piegāde'), [
          row.waiting('5'),
          { name: x('Receipts waiting at 13:55 EET', 'Квитанций ожидало в 13:55 EET', 'Kvītis, kas gaidīja 13:55 EET'), value: '14', limit: noLimit, basis: o.basis.fact },
          row.ack(x('48\u00a0s', '48\u00a0с', '48\u00a0s'), 0.8),
          row.dead('2', 2),
        ]),
        o.demo,
      ],
      acts: { queue: { text: seeDead, kind: 'plain' } },
    }),
    'source-down': () => ({
      title: x('A source does not answer', 'Источник не отвечает', 'Avots neatbild'),
      frame,
      lead: x(
        'Stores desk has not answered a read since 14:04 EET. What happened there is unknown, which is neither a failure nor zero stock.',
        'Stores desk не отвечает на чтение с 14:04 EET. Что там произошло, неизвестно: это не отказ и не нулевой остаток.',
        'Stores desk neatbild uz nolasīšanu kopš 14:04 EET. Kas tur notika, nav zināms: tā nav ne kļūme, ne nulles atlikums.',
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Do not send anything again', 'Ничего не отправляйте повторно', 'Neko nesūtiet atkārtoti'),
          text: x(
            'If this lasts, pause writes for this connector. Readback and delivery go on, and the outcome is read when the source returns.',
            'Если это затянется, поставьте паузу записи для этого коннектора. Независимое чтение и доставка работают, а исход будет прочитан, когда источник вернётся.',
            'Ja tas ieilgst, apturiet rakstīšanu šim savienotājam. Neatkarīgā nolasīšana un piegāde turpinās, un iznākums tiks nolasīts, kad avots atgriezīsies.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            source,
            [x('Last successful read', 'Последнее успешное чтение', 'Pēdējā sekmīgā nolasīšana'), t.dec(29, '14:04')],
            [x('Since then', 'С тех пор', 'Kopš tā laika'), x('No answer within 10 seconds', 'Нет ответа за 10 секунд', 'Nav atbildes 10 sekunžu laikā')],
            noOrders,
          ],
        },
        panels({
          delivery: twoDead,
          facts: [attention, x('3 outcomes are not known. One of them waits for a read that Stores desk does not answer.', 'Неизвестны 3 исхода. Один из них ждёт чтения, на которое Stores desk не отвечает.', 'Nav zināmi 3 iznākumi. Viens no tiem gaida nolasīšanu, uz kuru Stores desk neatbild.')],
          quality: [attention, x('Stores desk does not answer reads. The other three services answer.', 'Stores desk не отвечает на чтение. Три других сервиса отвечают.', 'Stores desk neatbild uz nolasīšanu. Trīs pārējie pakalpojumi atbild.')],
        }),
        meter(within('Stores desk', 'Stores desk', 'Stores desk'), [
          {
            name: x('Time since the last successful read', 'Время с последнего успешного чтения', 'Laiks kopš pēdējās sekmīgās nolasīšanas'),
            value: x('6\u00a0min', '6\u00a0мин', '6\u00a0min'),
            limit: x('Alert at 2\u00a0min', 'Оповещение с 2\u00a0мин', 'Brīdinājums no 2\u00a0min'),
            share: 3,
            basis: o.basis.fact,
          },
          row.unknown('3', 3),
          row.dead('2', 2),
        ]),
        o.demo,
      ],
      actsAt: 'head',
      acts: { controls: t.toControls },
    }),
    'cdc-gap': () => ({
      title: x('Gap in the change feed', 'Разрыв в потоке изменений', 'Pārrāvums izmaiņu plūsmā'),
      frame,
      lead: x(
        'Some changes of Stores desk did not arrive. Data that is not confirmed cannot permit a write until the source is re-read.',
        'Часть изменений Stores desk не пришла. Неподтверждённые данные не могут разрешить запись, пока источник не перечитан.',
        'Daļa Stores desk izmaiņu nepienāca. Neapstiprināti dati nevar atļaut rakstīšanu, līdz avots ir nolasīts vēlreiz.',
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Re-read the source', 'Перечитайте источник', 'Nolasiet avotu vēlreiz'),
          text: x(
            'Recovery lists what is blocked and starts the re-read. It only reads.',
            'В восстановлении показано, что заблокировано, и оттуда запускается перечитывание. Оно только читает.',
            'Atkopšanā redzams, kas ir bloķēts, un no turienes sāk atkārtotu nolasīšanu. Tā tikai lasa.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            source,
            [x('Detected', 'Обнаружен', 'Atklāts'), t.dec(29, '14:07')],
            [x('Mirror data after the gap', 'Данные зеркала после разрыва', 'Spoguļa dati pēc pārrāvuma'), { text: x('Not confirmed', 'Не подтверждены', 'Nav apstiprināti'), tone: 'open' }],
            [x('Writes that rely on them', 'Запись, которая на них опирается', 'Rakstīšana, kas uz tiem balstās'), { text: x('Not admitted until the re-read', 'Не допускается до перечитывания', 'Netiek pielaista līdz atkārtotai nolasīšanai'), tone: 'alert' }],
            [x('Reads of the source itself', 'Чтение самого источника', 'Paša avota nolasīšana'), t.goes],
            noOrders,
          ],
        },
        panels({
          delivery: twoDead,
          facts: [attention, x('The mirror of facts has a gap, so it permits no write for Stores desk.', 'В зеркале фактов разрыв, поэтому оно не разрешает запись для Stores desk.', 'Faktu spogulī ir pārrāvums, tāpēc tas neatļauj rakstīšanu pakalpojumam Stores desk.')],
          quality: [attention, x('The change feed of Stores desk is missing events. The other three services answer and are current.', 'В потоке изменений Stores desk не хватает событий. Три других сервиса отвечают, их данные актуальны.', 'Stores desk izmaiņu plūsmā trūkst notikumu. Trīs pārējie pakalpojumi atbild, un to dati ir aktuāli.')],
        }),
        meter(within('Change feed of Stores desk', 'Поток изменений Stores desk', 'Stores desk izmaiņu plūsma'), [
          {
            name: x('Events missing from the feed', 'Событий не хватает в потоке', 'Plūsmā trūkstošie notikumi'),
            value: '29',
            limit: alertAt,
            share: 29,
            basis: o.basis.estimate,
            note: x('Counted from the positions on both sides of the gap', 'Посчитано по позициям с обеих сторон разрыва', 'Saskaitīts pēc pozīcijām abās pārrāvuma pusēs'),
          },
          row.dead('2', 2),
        ]),
        o.demo,
      ],
      actsAt: 'head',
      acts: { recovery: t.toRecovery },
    }),
    fairness: () => ({
      title: x('Fair share of service', 'Равномерность обслуживания', 'Apkalpošanas vienlīdzība'),
      frame,
      lead: x(
        'Five subjects were active in the last hour, and none was served far more than the others.',
        'За последний час активны были пять субъектов, и ни один не обслужен заметно больше остальных.',
        'Pēdējā stundā aktīvi bija pieci subjekti, un neviens nav apkalpots manāmi vairāk par pārējiem.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x(
            'Units served to each active subject, 13:10 to 14:10 EET on 29 Dec 2026, Test',
            'Единицы, обслуженные каждому активному субъекту, 13:10–14:10 EET 29 декабря 2026, среда Тест',
            'Katram aktīvajam subjektam apkalpotās vienības, 2026. gada 29. decembrī 13:10–14:10 EET, vide Tests',
          ),
          head: [x('Subject', 'Субъект', 'Subjekts'), x('Units served', 'Обслужено единиц', 'Vienības'), x('Share of all', 'Доля от всех', 'Daļa no visām'), x('Equal share', 'Равная доля', 'Vienlīdzīga daļa'), o.meterHead[3]],
          num: [1, 2, 3],
          rows: [22, 21, 20, 19, 18].map((units, n) => ({ cells: [x(`Subject ${n + 1}`, `Субъект ${n + 1}`, `${n + 1}. subjekts`), String(units), `${units}%`, '20%', o.basis.fact] })),
        },
        {
          kind: 'text',
          text: x(
            'Subjects are numbered for this view only. No user and no order identifier is used as a label.',
            'Субъекты пронумерованы только для этого вида. Идентификаторы пользователей и заказов в метках не используются.',
            'Subjekti ir numurēti tikai šim skatam. Lietotāju un pasūtījumu identifikatori iezīmēs netiek izmantoti.',
          ),
        },
        o.demo,
      ],
      acts: { back: { text: x('Back to monitoring', 'К мониторингу', 'Atpakaļ uz uzraudzību'), kind: 'quiet' } },
    }),
    empty: () => ({
      title,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('No measures yet', 'Показателей пока нет', 'Rādītāju vēl nav'),
          text: x(
            'This page shows the state of the service, hot resources, fact verification, delivery and integration quality. The first measures appear after the first operation in this environment.',
            'Здесь показаны состояние сервиса, горячие ресурсы, проверка фактов, доставка и качество интеграций. Первые показатели появятся после первой операции в этой среде.',
            'Šeit redzams pakalpojuma stāvoklis, noslogotie resursi, faktu pārbaude, piegāde un integrāciju kvalitāte. Pirmie rādītāji parādīsies pēc pirmās operācijas šajā vidē.',
          ),
          links: [w.link('services', x('Open the services', 'Открыть сервисы', 'Atvērt pakalpojumus'), 'primary')],
        },
      ],
    }),
  };
  return states[state]?.();
};

const controls: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const o = ops(locale);
  const t = words(locale);
  const frame = o.frame(STAFF.operator);
  const title = x('Write controls', 'Управление записью', 'Rakstīšanas vadība');
  const on: Cell = { text: x('Writes on', 'Запись включена', 'Rakstīšana ieslēgta'), tone: 'held' };
  const off: Cell = { text: x('Paused', 'Пауза записи', 'Apturēta'), tone: 'open' };
  const scopeNames = { global: x('Global', 'Глобально', 'Globāli'), org: x('Organization', 'Организация', 'Organizācija'), action: x('Action', 'Действие', 'Darbība'), connector: x('Connector', 'Коннектор', 'Savienotājs') };
  const scopes = (action: Cell): Block => ({
    kind: 'table',
    caption: x('The four scopes a pause can cover, environment Test', 'Четыре области, которые может охватить пауза, среда Тест', 'Četri tvērumi, ko var aptvert apturēšana, vide Tests'),
    head: [t.scope, x('What it covers', 'Что охватывает', 'Ko aptver'), x('Writes', 'Запись', 'Rakstīšana')],
    rows: [
      {
        cells: [
          scopeNames.global,
          { text: x('Every organization of this installation', 'Все организации этой установки', 'Visas šīs instalācijas organizācijas'), note: x('Only the operator of the installation can pause it', 'Поставить паузу может только оператор установки', 'Apturēt var tikai instalācijas operators') },
          on,
        ],
      },
      { cells: [scopeNames.org, x(`${ORG.name}, environment Test`, `${ORG.name}, среда Тест`, `${ORG.name}, vide Tests`), on] },
      { cells: [scopeNames.action, x('One action of one service', 'Одно действие одного сервиса', 'Viena pakalpojuma viena darbība'), action] },
      { cells: [scopeNames.connector, x('One connected service with all its actions', 'Один подключённый сервис со всеми его действиями', 'Viens pievienots pakalpojums ar visām tā darbībām'), on] },
    ],
  });
  const un = unanswered(locale);
  const reason = x(`${OPS_IDS.incident}: possible loss window after the database switch`, `${OPS_IDS.incident}: окно возможной потери после переключения базы данных`, `${OPS_IDS.incident}: iespējamā zuduma logs pēc datubāzes pārslēgšanas`);
  const newWrites = x(`New writes to ${t.both}`, `Новые изменяющие действия ${t.both}`, `Jauna rakstīšana darbībām ${t.both}`);
  const pause = x('Pause writes', 'Поставить паузу записи', 'Apturēt rakstīšanu');
  const resume = x('Resume writes', 'Снять паузу записи', 'Atsākt rakstīšanu');
  const pausedHead = {
    title: x('Writes are paused for 2 actions', 'Пауза записи для 2 действий', 'Rakstīšana apturēta 2 darbībām'),
    lead: x(
      `New writes to ${t.both} are not admitted in Test. Every other action and all reading work.`,
      `Новые изменяющие действия ${t.both} в среде Тест не допускаются. Остальные действия и всё чтение работают.`,
      `Jauna rakstīšana darbībām ${t.both} vidē Tests netiek pielaista. Pārējās darbības un visa lasīšana darbojas.`,
    ),
    frame: { ...frame, banner: { kind: 'notice', text: x(`Writes are paused for ${t.both}.`, `Изменяющие действия приостановлены: ${t.both}.`, `Rakstīšana ir apturēta darbībām ${t.both}.`) } as Block },
  };
  const notAdmitted = (name: string) => x(`${name}: new writes are not admitted`, `${name}: новые изменения не допускаются`, `${name}: jauna rakstīšana netiek pielaista`);
  const pausedBody: Block[] = [
    {
      kind: 'facts',
      rows: [
        [x('Paused by', 'Кто приостановил', 'Kas apturēja'), [STAFF.operator, x('operator', 'оператор', 'operatore')]],
        [x('When', 'Когда', 'Kad'), t.dec(29, '12:44')],
        [t.scope, [scopeNames.action, { text: AIR, code: true }, { text: STORES, code: true }]],
        [t.reason, reason],
      ],
    },
    {
      kind: 'parts',
      items: [
        { title: x('Stopped', 'Остановлено', 'Apturēts'), status: off, rows: [[AIR, notAdmitted(SERVICES.air.name)], [STORES, notAdmitted(SERVICES.stores.name)]] },
        { title: t.working, status: t.goes, rows: t.kept },
      ],
    },
  ];
  // What to pause is chosen from what exists, never typed; the reason is the one thing the operator writes.
  const pauseTitle = x('Pause writes: scope and reason', 'Пауза записи: область и причина', 'Rakstīšanas apturēšana: tvērums un iemesls');
  const pauseLead = x(
    'Nothing is paused on this page. The next step lists what stops and what keeps working, and asks once more.',
    'На этой странице ничего не приостанавливается. На следующем шаге названо, что остановится и что продолжит работать, и вас спросят ещё раз.',
    'Šajā lapā nekas netiek apturēts. Nākamajā solī ir nosaukts, kas apstāsies un kas turpinās darboties, un jums pajautās vēlreiz.',
  );
  const pauseForm = (): Block => ({
    kind: 'form',
    action: w.to('review'),
    submit: state === 'pause-not-sent' ? x('Review and send again', 'Проверить и отправить снова', 'Pārskatīt un sūtīt vēlreiz') : x('Review the pause', 'Проверить паузу', 'Pārskatīt apturēšanu'),
    // After silence the refusing way takes the pause back: nothing here may say that writes are on.
    note: state === 'pause-not-sent' ? x('Withdrawing is recorded and ends the pause if it has begun.', 'Отзыв записывается и снимает паузу, если она уже началась.', 'Atsaukums tiek ierakstīts un beidz apturēšanu, ja tā jau sākusies.') : undefined,
    cancel: state === 'pause-not-sent' ? w.link('withdraw', x('Withdraw the pause', 'Отозвать паузу', 'Atsaukt apturēšanu'), 'quiet') : w.link('back', x('Keep writes on', 'Не ставить паузу', 'Atstāt rakstīšanu'), 'quiet'),
    fields: [
      {
        name: 'scope',
        label: x('What to pause', 'Что приостановить', 'Ko apturēt'),
        value: 'window',
        required: true,
        choices: [
          ['window', x('The 2 actions with operations in the loss window', '2 действия с операциями в окне возможной потери', '2 darbības ar operācijām iespējamā zuduma logā'), x(`${AIR} at ${SERVICES.air.name} and ${STORES} at ${SERVICES.stores.name}. Every other action stays on.`, `${AIR} в ${SERVICES.air.name} и ${STORES} в ${SERVICES.stores.name}. Остальные действия продолжают работать.`, `${AIR} pakalpojumā ${SERVICES.air.name} un ${STORES} pakalpojumā ${SERVICES.stores.name}. Pārējās darbības turpina darboties.`)],
          ['air', x(`Connector ${SERVICES.air.name}`, `Коннектор ${SERVICES.air.name}`, `Savienotājs ${SERVICES.air.name}`), x(`All its actions: ${AIR}.`, `Все его действия: ${AIR}.`, `Visas tā darbības: ${AIR}.`)],
          ['stores', x(`Connector ${SERVICES.stores.name}`, `Коннектор ${SERVICES.stores.name}`, `Savienotājs ${SERVICES.stores.name}`), x(`All its actions: ${STORES}.`, `Все его действия: ${STORES}.`, `Visas tā darbības: ${STORES}.`)],
          ['org', scopeNames.org, x(`Every action of ${ORG.name} in Test.`, `Все действия ${ORG.name} в среде Тест.`, `Visas ${ORG.name} darbības vidē Tests.`)],
        ],
      },
      { name: 'reason', label: t.reason, area: true, value: reason, required: true, hint: x('Recorded with your name and the time.', 'Сохраняется в журнале с вашим именем и временем.', 'Tiek ierakstīts ar jūsu vārdu un laiku.') },
    ],
  });
  const cell = {
    on: x('On', 'Включена', 'Ieslēgta') as Cell,
    off: (where: string): Cell => ({ text: x('Off', 'Выключена', 'Izslēgta'), tone: 'open', note: where }),
  };
  const states: Record<string, () => AppSpec> = {
    running: () => ({
      title,
      frame,
      lead: x(
        'Writes are on for every scope in Test. A pause stops new writes for one scope; readback, delivery, revocation and receipt verification keep working.',
        'В среде Тест запись включена во всех областях. Пауза записи останавливает новые изменяющие действия в одной области; независимое чтение, доставка, отзыв доступа и проверка квитанций работают.',
        'Vidē Tests rakstīšana ir ieslēgta visos tvērumos. Apturēšana aptur jaunu rakstīšanu vienā tvērumā; neatkarīgā nolasīšana, piegāde, atsaukšana un kvīšu pārbaude turpinās.',
      ),
      blocks: [scopes(on), { kind: 'facts', rows: [[x('A pause needs', 'Для паузы нужны', 'Apturēšanai vajag'), x('The right writes.pause, a scope and a reason. You are asked once more before anything is paused.', 'Право writes.pause, область и причина. Перед паузой вас спросят ещё раз.', 'Tiesības writes.pause, tvērums un iemesls. Pirms apturēšanas jums pajautās vēlreiz.')]] }],
      actsAt: 'head',
      acts: { pause: { text: pause, kind: 'ink' }, optimizations: { text: x('Optimizations', 'Оптимизации', 'Optimizācijas'), kind: 'plain' } },
    }),
    'pause-scope': () => ({ title: pauseTitle, frame, lead: pauseLead, blocks: [pauseForm()] }),
    'pause-not-sent': () => ({
      title: pauseTitle,
      frame,
      top: notSent(locale, w.pair),
      blocks: [pauseForm()],
    }),
    'pause-withdrawn': () => ({
      title: x('The pause is withdrawn', 'Пауза отозвана', 'Apturēšana ir atsaukta'),
      frame,
      lead: x(
        'PactLatch recorded the withdrawal at 12:46 EET. Writes are admitted for every scope in Test.',
        'PactLatch записал отзыв паузы в 12:46 EET. В среде Тест запись допускается во всех областях.',
        'PactLatch ierakstīja atsaukumu plkst. 12:46 EET. Vidē Tests rakstīšana tiek pielaista visos tvērumos.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Withdrawn by', 'Кто отозвал', 'Kas atsauca'), [STAFF.operator, t.dec(29, '12:46')]],
            [x('If the pause had begun', 'Если пауза успела начаться', 'Ja apturēšana bija sākusies'), x('It ended at 12:46 EET. Writes refused before that stay refused', 'Она закончилась в 12:46 EET. Отклонённое до этого остаётся отклонённым', 'Tā beidzās plkst. 12:46 EET. Pirms tam noraidītais paliek noraidīts')],
          ],
        },
      ],
      acts: { back: { text: x('Back to write controls', 'К управлению записью', 'Uz rakstīšanas vadību'), kind: 'quiet' } },
    }),
    'pause-confirm': () => ({
      title,
      frame,
      events: { lost: x('No answer came', 'Ответа не было', 'Atbildes nebija') },
      blocks: [scopes(on), { kind: 'facts', rows: [[t.scope, [scopeNames.action, { text: AIR, code: true }, { text: STORES, code: true }]], [t.reason, reason]] }],
      dialog: {
        title: x('Pause writes for 2 actions in Test?', 'Поставить паузу записи для 2 действий в среде Тест?', 'Apturēt rakstīšanu 2 darbībām vidē Tests?'),
        text: x(
          'This needs the right writes.pause. Your name, the time and the reason are recorded.',
          'Нужно право writes.pause. Ваше имя, время и причина попадают в журнал аудита.',
          'Vajadzīgas tiesības writes.pause. Jūsu vārds, laiks un iemesls tiek ierakstīti.',
        ),
        ends: [
          [newWrites, x('Not admitted until you resume', 'Не допускаются, пока вы не снимете паузу', 'Netiek pielaista, līdz to atsāksiet')],
          [x('Operations already sent', 'Уже отправленные операции', 'Jau nosūtītās operācijas'), x('Not sent again; their outcome is read from the source', 'Повторно не отправляются; их исход читается из источника', 'Netiek sūtītas atkārtoti; to iznākums tiek nolasīts no avota')],
          ...t.keptEnds,
          [x('Other actions and services', 'Остальные действия и сервисы', 'Pārējās darbības un pakalpojumi'), x('Not touched', 'Не затрагиваются', 'Netiek skartas')],
        ],
      },
      acts: {
        pause: {
          text: pause,
          kind: 'ink',
          says: x('New writes to the two actions stop at once. Nothing already accepted is undone.', 'Оба действия сразу перестают принимать новые изменения. Уже принятое не отменяется.', 'Jauna rakstīšana abām darbībām apstājas uzreiz. Jau pieņemtais netiek atcelts.'),
        },
        cancel: {
          text: x('Keep writes on', 'Не ставить паузу', 'Atstāt rakstīšanu'),
          focus: true,
          says: x('Nothing changes. Writes stay on for every scope.', 'Ничего не меняется. Запись остаётся включённой во всех областях.', 'Nekas nemainās. Rakstīšana paliek ieslēgta visos tvērumos.'),
        },
      },
    }),
    paused: () => ({
      ...pausedHead,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('3 operations stay blocked', '3 операции остаются заблокированными', '3 operācijas paliek bloķētas'),
          text: x(
            'At 12:50 EET the outcome of the 3 operations of the loss window is not known. Reconcile them first, then resume writes.',
            'На 12:50 EET исход 3 операций окна возможной потери неизвестен. Сначала сверьте их, затем снимайте паузу записи.',
            'Plkst. 12:50 EET iespējamā zuduma loga 3 operāciju iznākums nav zināms. Vispirms salīdziniet tās, tad atsāciet rakstīšanu.',
          ),
        },
      ],
      blocks: pausedBody,
      actsAt: 'head',
      acts: { resume: { text: resume, kind: 'ink' }, recovery: { text: t.toRecovery, kind: 'plain' } },
    }),
    'resume-confirm': () => ({
      ...pausedHead,
      events: { lost: x('No answer came', 'Ответа не было', 'Atbildes nebija') },
      blocks: pausedBody,
      dialog: {
        title: x('Resume writes for 2 actions?', 'Снять паузу записи для 2 действий?', 'Atsākt rakstīšanu 2 darbībām?'),
        text: x(
          'This needs the right writes.pause. The pause stays in the audit log with who set it and who ended it.',
          'Нужно право writes.pause. Пауза остаётся в журнале аудита: кто её поставил и кто снял.',
          'Vajadzīgas tiesības writes.pause. Apturēšana paliek audita žurnālā: kas to uzlika un kas noņēma.',
        ),
        ends: [
          [newWrites, x('Admitted again at once', 'Снова допускаются сразу', 'Atkal tiek pielaista uzreiz')],
          [
            x('The 3 operations of the loss window', '3 операции из окна возможной потери', '3 operācijas no iespējamā zuduma loga'),
            x('2 settled; 1 still unknown and blocked. None is sent again', 'Исход 2 установлен; 1 всё ещё неизвестна и заблокирована. Ни одна не отправляется повторно', '2 noskaidrotas; 1 joprojām nav zināma un ir bloķēta. Neviena netiek sūtīta atkārtoti'),
          ],
          ...t.keptEnds,
        ],
      },
      acts: {
        resume: {
          text: resume,
          kind: 'ink',
          says: x('New writes to the two actions are admitted at once. The blocked operation stays blocked.', 'Оба действия сразу снова принимают новые изменения. Заблокированная операция остаётся заблокированной.', 'Jauna rakstīšana abām darbībām tiek pielaista uzreiz. Bloķētā operācija paliek bloķēta.'),
        },
        cancel: {
          text: x('Keep the pause', 'Оставить паузу', 'Atstāt apturētu'),
          focus: true,
          says: x('Nothing changes. New writes to the two actions stay stopped.', 'Ничего не меняется. Новые изменения для двух действий остаются остановленными.', 'Nekas nemainās. Jauna rakstīšana abām darbībām paliek apturēta.'),
        },
      },
    }),
    'resume-not-sent': () => ({
      title: resume,
      frame,
      top: [un.lost()],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [newWrites, { text: x('Not known: admitted or still paused', 'Неизвестно: допускаются или ещё на паузе', 'Nav zināms: pielaista vai vēl apturēta'), tone: 'open' }],
            [x('Paused', 'Поставлена пауза', 'Apturēta'), [t.dec(29, '12:44'), STAFF.operator]],
            ...un.lostRows(w.pair),
          ],
        },
      ],
      acts: { resume: { text: resume, kind: 'ink', says: un.resays }, withdraw: { ...un.undo, kind: 'quiet' } },
    }),
    'resume-withdrawn': () => ({
      ...un.undone(
        '13:31',
        x('The pause of 12:44 EET holds.', 'Пауза с 12:44 EET действует.', 'Apturēšana kopš 12:44 EET ir spēkā.'),
        x('New writes were admitted until 13:31 EET. What was done in that time stays done', 'Новые изменяющие действия допускались до 13:31 EET. Выполненное за это время остаётся выполненным', 'Jauna rakstīšana tika pielaista līdz 13:31 EET. Šajā laikā izpildītais paliek izpildīts'),
      ),
      frame,
      acts: { recovery: { text: x('Open the reconciliation', 'Открыть сверку', 'Atvērt salīdzināšanu'), kind: 'quiet' } },
    }),
    optimizations: () => ({
      title: x('Optimizations', 'Оптимизации', 'Optimizācijas'),
      frame,
      lead: x(
        `Of 4 optimizations, 1 is off for ${ORG.name} and 2 are off in one scope each. Where one is off, the base path is taken, which gives the same result.`,
        `Из 4 оптимизаций 1 выключена для ${ORG.name}, ещё 2 выключены каждая в одной области. Там, где оптимизация выключена, используется базовый путь с тем же результатом.`,
        `No 4 optimizācijām 1 ir izslēgta organizācijai ${ORG.name}, vēl 2 ir izslēgtas katra vienā tvērumā. Kur optimizācija ir izslēgta, tiek izmantots pamatceļš ar to pašu rezultātu.`,
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('4 optimizations and where each is off, environment Test', '4 оптимизации и где каждая выключена, среда Тест', '4 optimizācijas un kur katra ir izslēgta, vide Tests'),
          head: [x('Optimization', 'Оптимизация', 'Optimizācija'), scopeNames.org, x('Class of operations', 'Класс операций', 'Operāciju klase'), scopeNames.connector],
          rows: [
            {
              cells: [
                { text: x('Mirror of facts', 'Зеркало фактов', 'Faktu spogulis'), note: x('Recent facts are read from a mirror before the source is asked', 'Свежие факты читаются из зеркала до обращения к источнику', 'Jaunākie fakti tiek lasīti no spoguļa, pirms jautā avotam') },
                cell.on,
                cell.on,
                cell.off(SERVICES.stores.name),
              ],
            },
            {
              cells: [
                { text: x('Reuse of earlier calculations', 'Повторное использование расчётов', 'Agrāko aprēķinu atkārtota izmantošana'), note: x('Only when the version and every input are the same', 'Только при той же версии и тех же входных данных', 'Tikai tad, ja versija un visi ievaddati ir tie paši') },
                cell.on,
                cell.on,
                cell.on,
              ],
            },
            {
              cells: [
                { text: x('Collapsing of repeated requests', 'Свёртывание повторных запросов', 'Atkārtotu pieprasījumu apvienošana'), note: x('The same request asked twice is answered once', 'На один и тот же запрос, заданный дважды, даётся один ответ', 'Uz vienu un to pašu pieprasījumu, kas uzdots divreiz, atbild vienreiz') },
                cell.on,
                cell.off(x('Group operations', 'Групповые операции', 'Grupu operācijas')),
                cell.on,
              ],
            },
            {
              cells: [
                { text: x('Choice of route', 'Выбор маршрута', 'Maršruta izvēle'), note: x('A faster route in place of the base path', 'Более быстрый маршрут вместо базового пути', 'Ātrāks maršruts pamatceļa vietā') },
                cell.off(ORG.name),
                cell.off(x('With the organization', 'Вместе с организацией', 'Kopā ar organizāciju')),
                cell.off(x('With the organization', 'Вместе с организацией', 'Kopā ar organizāciju')),
              ],
            },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Base path', 'Базовый путь', 'Pamatceļš'), x('Always available, and used at a cold start', 'Доступен всегда и используется при холодном старте', 'Pieejams vienmēr un tiek izmantots aukstajā startā')],
            [x('Every switch', 'Каждое переключение', 'Katrs slēdzis'), x('Recorded with who changed it and when', 'В журнале аудита: кто изменил и когда', 'Tiek ierakstīts, kas to mainīja un kad')],
          ],
        },
      ],
      acts: { back: { text: x('Back to write controls', 'К управлению записью', 'Uz rakstīšanas vadību'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const recovery: AppBuild = (state, locale) => {
  const x = say3(locale);
  const o = ops(locale);
  const t = words(locale);
  const d = deal(locale);
  const frame = o.frame(STAFF.operator);
  const id = (text: string): Cell => ({ text, code: true });
  const act = (service: { name: string; action: string }): Cell => ({ text: service.action, code: true, note: service.name });
  const matched: Cell = { text: x('Matched', 'Совпало', 'Sakrīt'), tone: 'held' };
  const compared = {
    balances: x('Balances', 'Остатки', 'Atlikumi'),
    receipts: x('Receipt IDs', 'Идентификаторы квитанций', 'Kvīšu ID'),
    offsets: x('Event offsets', 'Смещения событий', 'Notikumu nobīdes'),
    unknown: x('Indeterminate operations', 'Операции с неизвестным исходом', 'Operācijas ar nezināmu iznākumu'),
  };
  const resume = { text: x('Resume writes', 'Снять паузу записи', 'Atsākt rakstīšanu'), kind: 'ink' as const };
  // At 13:25 EET the reconciliation has ended and the pause still holds.
  const mayResume: [string, Cell] = [x('Writes', 'Запись', 'Rakstīšana'), { text: x('Paused since 12:44 EET, may be resumed', 'На паузе с 12:44 EET, паузу можно снять', 'Apturēta kopš 12:44 EET, var atsākt'), tone: 'open' }];
  const pausedSince: Cell = { text: x('Paused since 29 Dec 2026, 12:44 EET', 'Пауза записи с 29 декабря 2026, 12:44 EET', 'Apturēta kopš 2026. gada 29. decembra, 12:44 EET'), tone: 'open' };
  const states: Record<string, () => AppSpec> = {
    window: () => ({
      title: x('A possible loss window', 'Окно возможной потери', 'Iespējamā zuduma logs'),
      frame,
      lead: x(
        `The database switched to its standby at 12:43 EET. A write confirmed in the window ${o.lossWindow} may be lost, so 3 operations may not be sent again until they are reconciled.`,
        `База данных переключилась на резерв в 12:43 EET. Изменение, подтверждённое в окне ${o.lossWindow}, могло потеряться, поэтому 3 операции нельзя отправлять повторно, пока они не сверены.`,
        `Datubāze pārslēdzās uz rezervi 12:43 EET. Logā ${o.lossWindow} apstiprināta rakstīšana var būt zudusi, tāpēc 3 operācijas nedrīkst sūtīt atkārtoti, līdz tās ir salīdzinātas.`,
      ),
      marks: [
        [x('Window', 'Окно', 'Logs'), o.lossWindow],
        [x('Sending again', 'Повторная отправка', 'Atkārtota sūtīšana'), { text: x('Blocked for 3 operations', 'Заблокирована для 3 операций', 'Bloķēta 3 operācijām'), tone: 'alert' }],
        [x('Reconciliation', 'Сверка', 'Salīdzināšana'), { text: x('Not started', 'Не начата', 'Nav sākta'), tone: 'open' }],
      ],
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Start the reconciliation', 'Запустите сверку', 'Sāciet salīdzināšanu'),
          text: x(
            'It reads the sources and this installation and sends nothing. The 3 operations stay blocked until it ends.',
            'Она читает источники и эту установку и ничего не отправляет. 3 операции остаются заблокированными до её конца.',
            'Tā nolasa avotus un šo instalāciju un neko nesūta. 3 operācijas paliek bloķētas līdz tās beigām.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('3 operations of the window: none may be sent again until reconciled', '3 операции из окна: ни одну нельзя отправлять повторно до сверки', '3 loga operācijas: nevienu nedrīkst sūtīt atkārtoti līdz salīdzināšanai'),
          head: [t.cols.operation, t.cols.action, x('Before the switch', 'До переключения', 'Pirms pārslēgšanas'), x('Now', 'Сейчас', 'Tagad')],
          rows: [
            { cells: [id(OPS_IDS.seatA), act(SERVICES.air), x('The last seat allocated', 'Последнее место выделено', 'Pēdējā vieta piešķirta'), mark(d.action.indeterminate)] },
            { cells: [id(OPS_IDS.seatB), act(SERVICES.air), x('Refused: sold out', 'Отказ: распродано', 'Atteikts: izpārdots'), mark(d.action.indeterminate)] },
            { cells: [id(OPS_IDS.storesLate), act(SERVICES.stores), x('Sent, no answer recorded', 'Отправлено, ответ не записан', 'Nosūtīts, atbilde nav ierakstīta'), mark(d.action.indeterminate)] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Cause', 'Причина', 'Cēlonis'), x(`The primary database of ${OPS_IDS.region} failed at 12:40 EET`, `Основная база данных региона ${OPS_IDS.region} отказала в 12:40 EET`, `Reģiona ${OPS_IDS.region} primārā datubāze atteica 12:40 EET`)],
            [x('Incident', 'Инцидент', 'Incidents'), id(OPS_IDS.incident)],
            [x('Reconciliation compares', 'Сверка сравнивает', 'Salīdzināšana salīdzina'), x('Balances, receipt IDs, event offsets and indeterminate operations', 'Остатки, идентификаторы квитанций, смещения событий и операции с неизвестным исходом', 'Atlikumus, kvīšu ID, notikumu nobīdes un operācijas ar nezināmu iznākumu')],
            [x(`Writes to ${t.both}`, `Изменяющие действия ${t.both}`, `Rakstīšana darbībām ${t.both}`), pausedSince],
          ],
        },
        o.demo,
      ],
      actsAt: 'head',
      acts: { start: x('Start reconciliation', 'Запустить сверку', 'Sākt salīdzināšanu'), runbook: { text: x('Open the runbook', 'Открыть инструкцию', 'Atvērt instrukciju'), kind: 'plain' } },
    }),
    reconciling: () => ({
      title: x('Reconciling 3 operations', 'Идёт сверка 3 операций', 'Notiek 3 operāciju salīdzināšana'),
      frame,
      lead: x(
        'The sources are being read. Nothing is sent, and the 3 operations stay blocked.',
        'Источники читаются. Ничего не отправляется, 3 операции остаются заблокированными.',
        'Avoti tiek nolasīti. Nekas netiek sūtīts, un 3 operācijas paliek bloķētas.',
      ),
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            { title: compared.balances, status: { text: x('Still being read', 'Ещё читаются', 'Vēl tiek nolasīti'), tone: 'open' }, note: x('Seats at Linnet Air match. Stores desk has not answered yet.', 'Места у Linnet Air совпадают. Stores desk ещё не ответил.', 'Vietas Linnet Air sakrīt. Stores desk vēl nav atbildējis.') },
            { title: compared.receipts, status: matched, note: x('No receipt ID is missing and none appears twice.', 'Ни один идентификатор квитанции не пропал и ни один не повторяется.', 'Neviena kvīts ID netrūkst, un neviens neatkārtojas.') },
            { title: compared.offsets, status: { text: x('Being compared', 'Сравниваются', 'Tiek salīdzinātas'), tone: 'open' } },
            { title: compared.unknown, status: { text: x('Waiting', 'Ожидают', 'Gaida'), tone: 'open' }, note: x('The 3 operations of the window are read last.', '3 операции из окна читаются последними.', '3 loga operācijas tiek nolasītas pēdējās.') },
          ],
        },
        { kind: 'busy', text: x('Comparing event offsets with the standby.', 'Сравниваем смещения событий с резервом.', 'Salīdzina notikumu nobīdes ar rezervi.'), rows: 1 },
        o.demo,
      ],
      events: { ok: x('Everything matched', 'Всё совпало', 'Viss sakrita'), diff: x('A discrepancy was found', 'Найдено расхождение', 'Atrasta neatbilstība') },
    }),
    reconciled: () => ({
      title: x('Nothing lost, nothing repeated', 'Ничего не потеряно и не повторено', 'Nekas nav zaudēts vai atkārtots'),
      frame,
      lead: x(
        `All four comparisons matched at 13:25 EET. The last seat was allocated once; the other buyer, ${OPS_IDS.seatB} for ${money(19900, locale)}, was charged nothing.`,
        `Все четыре сравнения совпали в 13:25 EET. Последнее место выделено один раз; со второго покупателя, ${OPS_IDS.seatB} на ${money(19900, locale)}, ничего не списано.`,
        `Visi četri salīdzinājumi sakrita 13:25 EET. Pēdējā vieta piešķirta vienreiz; otram pircējam, ${OPS_IDS.seatB} par ${money(19900, locale)}, nekas nav iekasēts.`,
      ),
      marks: [
        [x('Lost changes', 'Потерянные изменения', 'Zudušas izmaiņas'), { text: x('None', 'Нет', 'Nav'), tone: 'held' }],
        [x('Repeated changes', 'Повторённые изменения', 'Atkārtotas izmaiņas'), { text: x('None', 'Нет', 'Nav'), tone: 'held' }],
        mayResume,
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('3 operations reconciled on 29 Dec 2026 at 13:25 EET', '3 операции сверены 29 декабря 2026 в 13:25 EET', '3 operācijas salīdzinātas 2026. gada 29. decembrī 13:25 EET'),
          head: [t.cols.operation, t.cols.action, t.cols.outcome, x('Established by', 'Как установлен', 'Kā noteikts')],
          rows: [
            { cells: [id(OPS_IDS.seatA), act(SERVICES.air), mark(d.action.committed), x('One allocation found at Linnet Air', 'У Linnet Air найдено одно выделение', 'Linnet Air atrasts viens piešķīrums')] },
            { cells: [id(OPS_IDS.seatB), act(SERVICES.air), mark(d.action.sold_out), x('No allocation found: nothing was issued twice', 'Выделение не найдено: дважды ничего не выдано', 'Piešķīrums nav atrasts: nekas nav izsniegts divreiz')] },
            { cells: [id(OPS_IDS.storesLate), act(SERVICES.stores), mark(d.action.committed), x('One stored issue found at Stores desk', 'В Stores desk найдена одна сохранённая выдача', 'Stores desk atrasta viena saglabāta izsniegšana')] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [compared.balances, matched],
            [x('Access revoked earlier', 'Отозванный ранее доступ', 'Agrāk atsauktā piekļuve'), { text: x('None came back', 'Ни один не вернулся', 'Neviena neatgriezās'), tone: 'held' }],
            [compared.receipts, { text: x('None missing, none twice', 'Ни один не пропал, ни один не повторён', 'Neviena netrūkst, neviens neatkārtojas'), tone: 'held' }],
            [compared.offsets, { text: x('Continuous', 'Без разрывов', 'Bez pārrāvumiem'), tone: 'held' }],
            [compared.unknown, { text: x('None left', 'Не осталось', 'Nav palikušas'), tone: 'held' }],
          ],
        },
        {
          kind: 'text',
          sim: true,
          text: x(
            'Simulation: this is the branch in which every comparison matched. The other pages of this incident follow the branch with one discrepancy.',
            'Симуляция: это ветка, в которой все сравнения совпали. Остальные страницы этого инцидента идут по ветке с одним расхождением.',
            'Simulācija: šis ir zars, kurā visi salīdzinājumi sakrita. Pārējās šī incidenta lapas seko zaram ar vienu neatbilstību.',
          ),
        },
        o.demo,
      ],
      actsAt: 'head',
      acts: { controls: resume },
    }),
    // The gap in the change feed of one service: another problem than the window of the switch, with its own reading.
    'feed-gap': () => ({
      title: x('Gap in the feed of Stores desk', 'Разрыв в потоке Stores desk', 'Pārrāvums Stores desk plūsmā'),
      frame,
      lead: x(
        '29 changes did not arrive, found at 14:07 EET. No write relies on this data until Stores desk is read again. Reading sends no order.',
        'Не пришло 29 изменений, обнаружено в 14:07 EET. Пока Stores desk не прочитан заново, ни одна запись на эти данные не опирается. Чтение не отправляет заказов.',
        '29 izmaiņas nepienāca, atklāts 14:07 EET. Līdz Stores desk nav nolasīts vēlreiz, rakstīšana uz šiem datiem nebalstās. Nolasīšana nesūta pasūtījumus.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Not admitted', 'Не допускается', 'Netiek pielaists'), act(SERVICES.stores)],
            [x('Mirror data after the gap', 'Данные зеркала после разрыва', 'Spoguļa dati pēc pārrāvuma'), { text: x('Not confirmed', 'Не подтверждены', 'Nav apstiprināti'), tone: 'open' }],
            [x('Will be read', 'Будет прочитано', 'Tiks nolasīts'), x('Stock and issue records, whole', 'Остатки и записи о выдаче, целиком', 'Atlikumi un izsniegšanas ieraksti, pilnībā')],
            [x('Other services', 'Другие сервисы', 'Citi pakalpojumi'), x('Not affected', 'Не затронуты', 'Nav skarti')],
          ],
        },
        o.demo,
      ],
      acts: { read: x('Read Stores desk again', 'Перечитать Stores desk', 'Nolasīt Stores desk vēlreiz'), back: { text: x('Back to the alert', 'К оповещению', 'Atpakaļ pie brīdinājuma'), kind: 'quiet' } },
    }),
    'feed-read': () => ({
      title: x('Stores desk was read again', 'Stores desk перечитан', 'Stores desk ir nolasīts vēlreiz'),
      frame,
      lead: x(
        'The reading ended at 14:16 EET and the mirror matches the source. The gap no longer holds writes.',
        'Чтение закончилось в 14:16 EET, зеркало совпадает с источником. Разрыв запись больше не держит.',
        'Nolasīšana beidzās 14:16 EET, un spogulis sakrīt ar avotu. Pārrāvums rakstīšanu vairs neaiztur.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Mirror data', 'Данные зеркала', 'Spoguļa dati'), matched],
            [x('Missing changes', 'Недостающие изменения', 'Trūkstošās izmaiņas'), x('29 found and added', '29 найдено и добавлено', '29 atrastas un pievienotas')],
            [x(`Writes of ${STORES}`, `Запись ${STORES}`, `${STORES} rakstīšana`), { text: x('On', 'Включена', 'Ieslēgta'), tone: 'held', note: x('the pause ran 12:44 to 13:30 EET', 'пауза была с 12:44 до 13:30 EET', 'apturēšana bija 12:44–13:30 EET') }],
            [x('Sent to Stores desk', 'Отправлено в Stores desk', 'Nosūtīts Stores desk'), x('Questions only', 'Только вопросы', 'Tikai jautājumi')],
          ],
        },
        o.demo,
      ],
      acts: { controls: { text: t.toControls, kind: 'quiet' } },
    }),
    // A drill of a later day than the incident: what is newer than the backup is applied again from the archived log.
    restored: () => ({
      title: x('Restored from a backup', 'Восстановлено из резервной копии', 'Atjaunots no rezerves kopijas'),
      frame,
      lead: x(
        `This is a drill of ${t.dec(31, '10:00')} on a clean host. The working installation was not touched.`,
        `Это учебное восстановление ${t.dec(31, '10:00')} на чистом хосте. Рабочую установку оно не затронуло.`,
        `Šīs ir atjaunošanas mācības ${t.dec(31, '10:00')} uz tīra resursdatora. Darba instalāciju tās neskāra.`,
      ),
      marks: [
        [x('Corrected fact', 'Исправленный факт', 'Izlabotais fakts'), { text: x('In force', 'Действует', 'Spēkā'), tone: 'held' }],
        [x('Access revoked earlier', 'Отозванный ранее доступ', 'Agrāk atsauktā piekļuve'), { text: x('None came back', 'Ни один не вернулся', 'Neviena neatgriezās'), tone: 'held' }],
        [x('Sending', 'Отправка', 'Sūtīšana'), x('Was blocked until 10:40 EET', 'Была заблокирована до 10:40 EET', 'Bija bloķēta līdz 10:40 EET')],
      ],
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Restored', 'Восстановлено', 'Atjaunots'),
              status: { text: x('Complete', 'Полностью', 'Pilnībā'), tone: 'held' },
              rows: [
                [x('Backup', 'Резервная копия', 'Rezerves kopija'), t.dec(30, '03:00')],
                [x('Applied again from the archived log', 'Применено заново из архива журнала', 'Piemērots vēlreiz no arhivētā žurnāla'), x('Everything recorded after the backup, up to the start of the drill', 'Всё, что записано после копии и до начала учений', 'Viss, kas ierakstīts pēc kopijas līdz mācību sākumam')],
              ],
            },
            {
              title: x(`Correction of appeal ${CORRECTED.appeal}`, `Исправление по апелляции ${CORRECTED.appeal}`, `Apelācijas ${CORRECTED.appeal} labojums`),
              status: { text: x('In force', 'Действует', 'Spēkā'), tone: 'held' },
              rows: [
                [x('Accepted', 'Принято', 'Pieņemts'), t.dec(30, '10:15')],
                [x('Correction', 'Исправление', 'Labojums'), [id(CORRECTED.correction), x('newer than the backup, so it was applied again', 'новее копии, поэтому применено заново', 'jaunāks par kopiju, tāpēc piemērots vēlreiz')]],
                [x('First record', 'Первая запись', 'Pirmais ieraksts'), [id(CORRECTED.incident), x('kept, not counted against the agent', 'сохранена, агенту не засчитывается', 'saglabāts, aģentam netiek pieskaitīts')]],
                [x('The denial of 29 Dec 2026, 12:50 EET', 'Отказ от 29 декабря 2026, 12:50 EET', '2026. gada 29. decembra 12:50 EET atteikums'), x('Can still be reproduced on the facts it had', 'По-прежнему воспроизводится по фактам, которые в нём были', 'Joprojām atkārtojams pēc faktiem, kas tajā bija')],
              ],
            },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [compared.balances, matched],
            [compared.receipts, { text: x('None missing, none twice', 'Ни один не пропал, ни один не повторён', 'Neviena netrūkst, neviens neatkārtojas'), tone: 'held' }],
            [compared.offsets, matched],
            [x('Blocked in the restored copy', 'Заблокировано в восстановленной копии', 'Bloķēts atjaunotajā kopijā'), x('All sending, from 10:00 until the comparison ended at 10:40 EET', 'Любая отправка, с 10:00 до конца сверки в 10:40 EET', 'Jebkāda sūtīšana, no 10:00 līdz salīdzināšanas beigām 10:40 EET')],
            [x('Run by', 'Кто провёл', 'Kas veica'), [STAFF.cloud, x('cloud operator', 'оператор облака', 'mākoņa operatore')]],
          ],
        },
        o.demo,
      ],
      acts: { runbook: { text: x('Back to the runbook', 'К инструкции', 'Atpakaļ uz instrukciju'), kind: 'quiet' } },
    }),
    discrepancies: () => ({
      title: x('One discrepancy found', 'Найдено одно расхождение', 'Atrasta viena neatbilstība'),
      frame,
      lead: x(
        'The comparison ended at 13:25 EET. Two operations are settled; the outcome of the third is not known yet, so it stays blocked and nothing is sent again.',
        'Сравнение закончилось в 13:25 EET. Исход двух операций установлен; исход третьей пока неизвестен, поэтому она остаётся заблокированной, и ничего не отправляется повторно.',
        'Salīdzināšana beidzās 13:25 EET. Divas operācijas ir noskaidrotas; trešās iznākums vēl nav zināms, tāpēc tā paliek bloķēta, un nekas netiek sūtīts atkārtoti.',
      ),
      marks: [mayResume],
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Investigate before anything is sent', 'Расследуйте, прежде чем что-то отправлять', 'Izmeklējiet, pirms kaut ko sūtāt'),
          text: x(
            'An outcome needs evidence. The investigation asks the owner of the service for the missing fact.',
            'Исходу нужно доказательство. В расследовании недостающий факт запрашивают у владельца сервиса.',
            'Iznākumam vajadzīgs pierādījums. Izmeklēšanā trūkstošo faktu prasa pakalpojuma īpašniekam.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: compared.balances,
              status: { text: x('1 discrepancy', '1 расхождение', '1 neatbilstība'), tone: 'alert' },
              rows: [
                [x('Stock at Stores desk', 'Остаток в Stores desk', 'Atlikums Stores desk'), x('One unit lower than recorded here before the window', 'На одну единицу меньше, чем записано здесь до окна', 'Par vienu vienību mazāks, nekā šeit ierakstīts pirms loga')],
                [x('Issue for this request', 'Выдача по этому запросу', 'Izsniegšana pēc šī pieprasījuma'), x('None stored at Stores desk', 'В Stores desk не сохранена', 'Stores desk nav saglabāta')],
              ],
              note: x('The records of Stores desk were not complete at 13:25 EET, so these two facts do not establish the outcome.', 'В 13:25 EET записи Stores desk были неполными, поэтому по этим двум фактам исход установить нельзя.', 'Plkst. 13:25 EET Stores desk ieraksti nebija pilnīgi, tāpēc pēc šiem diviem faktiem iznākumu noteikt nevar.'),
            },
            { title: compared.receipts, status: matched },
            { title: compared.offsets, status: matched },
            { title: compared.unknown, status: { text: x('1 still unknown', '1 всё ещё неизвестна', '1 joprojām nezināma'), tone: 'open' } },
          ],
        },
        {
          kind: 'table',
          caption: x('3 operations of the window after the comparison', '3 операции из окна после сравнения', '3 loga operācijas pēc salīdzināšanas'),
          head: [t.cols.operation, t.cols.action, t.cols.outcome, x('Sending again', 'Повторная отправка', 'Atkārtota sūtīšana')],
          rows: [
            { cells: [id(OPS_IDS.seatA), act(SERVICES.air), mark(d.action.committed), x('Not needed', 'Не нужна', 'Nav vajadzīga')] },
            { cells: [id(OPS_IDS.seatB), act(SERVICES.air), mark(d.action.sold_out), x('Not needed', 'Не нужна', 'Nav vajadzīga')] },
            { cells: [id(OPS_IDS.storesLate), act(SERVICES.stores), mark(d.action.indeterminate), { text: x('Blocked', 'Заблокирована', 'Bloķēta'), tone: 'alert' }] },
          ],
        },
        o.demo,
      ],
      actsAt: 'head',
      acts: { investigate: x('Open the investigation', 'Открыть расследование', 'Atvērt izmeklēšanu'), controls: resume },
    }),
    runbook: () => ({
      title: x('Restore from a clean host', 'Восстановление с чистого хоста', 'Atjaunošana no tīra resursdatora'),
      frame,
      lead: x(
        'Use this when the installation itself has to be rebuilt. Each step must hold before the next one begins.',
        'Используйте это, когда саму установку приходится собирать заново. Каждый шаг должен быть выполнен до начала следующего.',
        'Izmantojiet to, kad pati instalācija jāveido no jauna. Katram solim jābūt izpildītam, pirms sākas nākamais.',
      ),
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            {
              title: x('Pause writes for the affected scope', 'Поставьте паузу записи в затронутой области', 'Apturiet rakstīšanu skartajā tvērumā'),
              status: x('Operator', 'Оператор', 'Operators'),
              note: x('Readback, delivery, revocation and receipt verification keep working.', 'Независимое чтение, доставка, отзыв доступа и проверка квитанций работают.', 'Neatkarīgā nolasīšana, piegāde, atsaukšana un kvīšu pārbaude darbojas.'),
            },
            {
              title: x('Prepare a clean host', 'Подготовьте чистый хост', 'Sagatavojiet tīru resursdatoru'),
              status: x('Owner of the installation', 'Владелец установки', 'Instalācijas īpašnieks'),
              note: x('Install the same version from the signed artifact. Nothing is copied from the failed host.', 'Установите ту же версию из подписанного артефакта. С отказавшего хоста ничего не копируется.', 'Instalējiet to pašu versiju no parakstīta artefakta. No atteikušā resursdatora nekas netiek kopēts.'),
            },
            {
              title: x('Restore the last usable backup', 'Восстановите последнюю пригодную копию', 'Atjaunojiet pēdējo derīgo kopiju'),
              status: x('Owner of the installation', 'Владелец установки', 'Instalācijas īpašnieks'),
              note: x('Take the last copy whose daily check passed, then replay the archived log up to its last position.', 'Возьмите последнюю копию, прошедшую ежедневную проверку, затем воспроизведите архив журнала до его последней позиции.', 'Ņemiet pēdējo kopiju, kas izturējusi ikdienas pārbaudi, pēc tam atskaņojiet arhivēto žurnālu līdz tā pēdējai pozīcijai.'),
            },
            {
              title: x('State the possible loss window', 'Назовите окно возможной потери', 'Nosauciet iespējamā zuduma logu'),
              status: x('Operator', 'Оператор', 'Operators'),
              note: x('It runs from the last archived position to the failure. Operations in it may not be sent again.', 'Оно идёт от последней архивной позиции до отказа. Операции в нём нельзя отправлять повторно.', 'Tas ilgst no pēdējās arhivētās pozīcijas līdz atteicei. Operācijas tajā nedrīkst sūtīt atkārtoti.'),
            },
            {
              title: x('Reconcile with the sources', 'Сверьтесь с источниками', 'Salīdziniet ar avotiem'),
              status: x('Operator', 'Оператор', 'Operators'),
              note: x('Compare balances, receipt IDs, event offsets and indeterminate operations. This only reads.', 'Сравните остатки, идентификаторы квитанций, смещения событий и операции с неизвестным исходом. Это только чтение.', 'Salīdziniet atlikumus, kvīšu ID, notikumu nobīdes un operācijas ar nezināmu iznākumu. Tā ir tikai lasīšana.'),
            },
            {
              title: x('Resume writes', 'Снимите паузу записи', 'Atsāciet rakstīšanu'),
              status: x('Operator', 'Оператор', 'Operators'),
              note: x('After every operation of the window is settled or blocked. A blocked one stays blocked and goes to an investigation.', 'Когда каждая операция окна сверена или заблокирована. Заблокированная такой и остаётся и уходит в расследование.', 'Kad katra loga operācija ir noskaidrota vai bloķēta. Bloķētā tāda paliek un nonāk izmeklēšanā.'),
            },
          ],
        },
        { kind: 'facts', rows: [[x('Drills on a clean host', 'Учения на чистом хосте', 'Mācības uz tīra resursdatora'), [o.at.restoreDrill, { text: t.dec(31, '10:00'), note: x('the next one; its page is read after it', 'следующие; их страница читается уже после них', 'nākamās; to lapu lasa pēc tām') }]]] },
      ],
      acts: { drill: { text: x('The drill of 31 Dec', 'Учения 31 декабря', '31. decembra mācības'), kind: 'plain' }, back: { text: x('Back to recovery', 'К восстановлению', 'Atpakaļ uz atkopšanu'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const exporting: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const o = ops(locale);
  const t = words(locale);
  const frame = o.frame(STAFF.operator);
  const title = x('Exports', 'Выгрузки', 'Eksporti');
  const id = (text: string): Cell => ({ text, code: true });
  const request = x('Request an export', 'Запросить выгрузку', 'Pieprasīt eksportu');
  const again = x('Request it again', 'Запросить заново', 'Pieprasīt vēlreiz');
  const ready: Cell = { text: x('Ready', 'Готова', 'Gatavs'), tone: 'held' };
  const expired: Cell = { text: x('Expired', 'Истекла', 'Beidzies'), tone: 'over' };
  const masked = x('Masked', 'С маскированием', 'Maskēts');
  const scope = x('Operations, 1 to 29 Dec 2026', 'Операции, 1–29 декабря 2026', 'Operācijas, 2026. gada 1.–29. decembris');
  const label = { export: x('Export', 'Выгрузка', 'Eksports'), redaction: x('Redaction', 'Маскирование', 'Maskēšana'), until: x('Link valid until', 'Ссылка действует до', 'Saite beidzas') };
  const by = (name: string) => x(`Requested by ${name}`, `Кто запросил: ${name}`, `Pieprasīja: ${name}`);
  const one = (stateOf: Cell, until: string): Rows => [
    [label.export, id(OPS_IDS.export)],
    [t.scope, scope],
    [label.redaction, masked],
    [t.cols.state, stateOf],
    [label.until, until],
  ];
  const requestHead = {
    title: x('Request an export', 'Запрос выгрузки', 'Eksporta pieprasījums'),
    frame,
    lead: x(
      `The file covers ${ORG.name} in Test and what your role may read there. Nothing else can be chosen.`,
      `Файл охватывает ${ORG.name} в среде Тест и то, что вашей роли можно там читать. Больше ничего выбрать нельзя.`,
      `Fails aptver ${ORG.name} vidē Tests un to, ko jūsu loma tur drīkst lasīt. Neko citu izvēlēties nevar.`,
    ),
  };
  const requestForm = (): Block => ({
    kind: 'form',
    action: w.to('create'),
    submit: x('Create the export', 'Создать выгрузку', 'Izveidot eksportu'),
    cancel: w.link('back', state === 'request-not-sent' ? x('Back to exports', 'К выгрузкам', 'Atpakaļ uz eksportiem') : x('Cancel', 'Отменить', 'Atcelt'), 'quiet'),
    note: x('Secrets are never exported. The link works for 24 hours and every download is recorded.', 'Секреты никогда не выгружаются. Ссылка действует 24 часа, каждое скачивание записывается.', 'Noslēpumi nekad netiek eksportēti. Saite darbojas 24 stundas, un katra lejupielāde tiek ierakstīta.'),
    fields: [
      {
        name: 'scope',
        label: x('What to export', 'Что выгрузить', 'Ko eksportēt'),
        value: 'operations',
        choices: [
          ['operations', x('Operations', 'Операции', 'Operācijas'), x('State, fact check, delivery and group of each operation in a period.', 'Состояние, проверка фактов, доставка и группа каждой операции за период.', 'Katras operācijas stāvoklis, faktu pārbaude, piegāde un grupa periodā.')],
          ['audit', x('Audit log', 'Журнал аудита', 'Audita žurnāls'), x('Who changed what, and when. Needs the right audit.read.', 'Кто что изменил и когда. Нужно право audit.read.', 'Kas ko mainīja un kad. Vajadzīgas tiesības audit.read.')],
          ['subject', x('One subject', 'Один субъект', 'Viens subjekts'), x('Everything held about one person, for their own request.', 'Всё, что хранится об одном человеке, по его собственному запросу.', 'Viss, kas glabājas par vienu cilvēku, pēc viņa paša pieprasījuma.')],
        ],
      },
      { name: 'period', label: x('Period', 'Период', 'Periods'), value: x('1 Dec 2026 to 29 Dec 2026', '1 декабря 2026 — 29 декабря 2026', '2026. gada 1. decembris – 29. decembris'), required: true },
      {
        name: 'redaction',
        label: label.redaction,
        value: 'masked',
        choices: [
          ['masked', masked, x('Sensitive fields are replaced by markers. This is the default.', 'Чувствительные поля заменены отметками. Так по умолчанию.', 'Sensitīvie lauki ir aizstāti ar atzīmēm. Tā ir pēc noklusējuma.')],
          ['plain', x('With sensitive fields', 'С чувствительными полями', 'Ar sensitīvajiem laukiem'), x('Needs the right operations.read_sensitive and a reason. The request itself is recorded.', 'Нужны право operations.read_sensitive и причина. Сам запрос записывается.', 'Vajadzīgas tiesības operations.read_sensitive un iemesls. Pats pieprasījums tiek ierakstīts.')],
        ],
      },
      { name: 'reason', label: t.reason, area: true, hint: x('Required for an export with sensitive fields.', 'Обязательна для выгрузки с чувствительными полями.', 'Obligāts eksportam ar sensitīvajiem laukiem.') },
    ],
  });
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title,
      frame,
      lead: x(
        'Of 7 exports, 3 have a working link. A link works for 24 hours, and a file never holds a secret.',
        'Из 7 выгрузок у 3 действует ссылка. Ссылка действует 24 часа, и в файле никогда нет секретов.',
        'No 7 eksportiem 3 ir derīga saite. Saite darbojas 24 stundas, un failā nekad nav noslēpumu.',
      ),
      actsAt: 'head',
      acts: { request },
      blocks: [
        {
          kind: 'table',
          caption: x(`7 exports of ${ORG.name}, environment Test, newest first, as of 14:10 EET on 29 Dec 2026`, `7 выгрузок ${ORG.name}, среда Тест, сначала новые, по состоянию на 14:10 EET 29 декабря 2026`, `7 ${ORG.name} eksporti, vide Tests, jaunākie vispirms, stāvoklis 2026. gada 29. decembrī 14:10 EET`),
          head: [label.export, t.scope, t.cols.state, x('Link until', 'Ссылка до', 'Saite beidzas')],
          rows: [
            { cells: [{ text: EXPORT_LIMITED, code: true, href: w.state('scope-limited') }, { text: x(`${scope}, sensitive fields masked`, `${scope}, чувствительные поля замаскированы`, `${scope}, sensitīvie lauki maskēti`), note: by(STAFF.operator) }, ready, { text: t.dec(30, '14:05'), note: x('in 23\u00a0h 55\u00a0min', 'через 23\u00a0ч 55\u00a0мин', 'pēc 23\u00a0h 55\u00a0min'), part: true }] },
            { cells: [{ text: OPS_IDS.export, code: true, href: w.state('ready') }, { text: x(`${scope}, masked`, `${scope}, с маскированием`, `${scope}, maskēts`), note: by(STAFF.operator) }, ready, { text: t.dec(30, '13:55'), note: x('in 23\u00a0h 45\u00a0min', 'через 23\u00a0ч 45\u00a0мин', 'pēc 23\u00a0h 45\u00a0min'), part: true }] },
            { cells: [{ text: EXPORTS[0], code: true, note: x('Only its author opens it', 'Открывает только автор', 'Atver tikai autors') }, { text: x('Audit log, December 2026', 'Журнал аудита, декабрь 2026', 'Audita žurnāls, 2026. gada decembris'), note: by(STAFF.auditor) }, ready, { text: t.dec(30, '09:20'), note: x('in 19\u00a0h 10\u00a0min', 'через 19\u00a0ч 10\u00a0мин', 'pēc 19\u00a0h 10\u00a0min'), part: true }] },
            { cells: [{ text: EXPORTS[1], code: true, note: x('Only its author opens it', 'Открывает только автор', 'Atver tikai autors') }, { text: x('One subject, on their request', 'Один субъект, по его запросу', 'Viens subjekts, pēc viņa pieprasījuma'), note: by(STAFF.admin) }, expired, { text: t.dec(28, '16:05'), part: true }] },
            {
              cells: [
                { text: EXPORTS[2], code: true, href: w.state('failed') },
                { text: x('Operations of Stores desk, November 2026', 'Операции Stores desk, ноябрь 2026', 'Stores desk operācijas, 2026. gada novembris'), note: by(STAFF.operator) },
                { text: x('Failed', 'Ошибка', 'Neizdevās'), tone: 'alert', note: x('Nothing was published', 'Ничего не опубликовано', 'Nekas nav publicēts') },
                { text: x('No link', 'Ссылки нет', 'Saites nav'), part: true },
              ],
            },
            { cells: [{ text: EXPORTS[3], code: true, href: w.state('expired') }, { text: x('Operations, November 2026, masked', 'Операции, ноябрь 2026, с маскированием', 'Operācijas, 2026. gada novembris, maskēts'), note: by(STAFF.operator) }, expired, { text: t.dec(2, '10:30'), part: true }] },
            { cells: [{ text: EXPORTS[4], code: true, note: x('Only its author opens it', 'Открывает только автор', 'Atver tikai autors') }, { text: x('Audit log, November 2026', 'Журнал аудита, ноябрь 2026', 'Audita žurnāls, 2026. gada novembris'), note: by(STAFF.auditor) }, expired, { text: t.dec(2, '10:12'), part: true }] },
          ],
        },
        o.demo,
      ],
    }),
    request: () => ({ ...requestHead, blocks: [requestForm()], events: { lost: x('No answer came', 'Ответа не было', 'Atbildes nebija') } }),
    'request-not-sent': () => ({
      ...requestHead,
      top: notSent(locale, w.pair),
      blocks: [requestForm()],
    }),
    queued: () => ({
      title: x('The export is queued', 'Выгрузка в очереди', 'Eksports ir rindā'),
      frame,
      lead: x('The file is being prepared. No link exists until it is complete.', 'Файл готовится. Пока он не готов целиком, ссылки нет.', 'Fails tiek gatavots. Kamēr tas nav pilnīgs, saites nav.'),
      blocks: [
        { kind: 'facts', rows: [[label.export, id(OPS_IDS.export)], [t.scope, scope], [label.redaction, masked], [x('Requested', 'Запрошена', 'Pieprasīts'), [t.dec(29, '13:54'), STAFF.operator]]] },
        { kind: 'busy', text: x('Preparing the file.', 'Готовим файл.', 'Gatavo failu.'), rows: 1 },
      ],
      events: { ready: x('The file is complete', 'Файл готов', 'Fails ir gatavs'), failed: x('The export failed', 'Выгрузка не удалась', 'Eksports neizdevās') },
    }),
    ready: () => ({
      title: x('The export is ready', 'Выгрузка готова', 'Eksports ir gatavs'),
      frame,
      lead: x(
        `The link works for 24 hours, until ${t.dec(30, '13:55')}, which is in 23 h 45 min. After that the file is deleted and has to be requested again.`,
        `Ссылка действует 24 часа, до ${t.dec(30, '13:55')}, это через 23\u00a0ч 45\u00a0мин. После этого файл удаляется, и его нужно запросить заново.`,
        `Saite darbojas 24 stundas, līdz 2026. gada 30. decembrim 13:55 EET, tas ir pēc 23\u00a0h 45\u00a0min. Pēc tam fails tiek dzēsts, un tas jāpieprasa vēlreiz.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...one(ready, t.dec(30, '13:55')),
            [x('In the file', 'В файле', 'Failā'), x('1,284 operations', '1 284 операции', '1284 operācijas')],
            [x('Size', 'Размер', 'Izmērs'), x('2.4\u00a0MB, JSON Lines', '2,4\u00a0МБ, JSON Lines', '2,4\u00a0MB, JSON Lines')],
            [x('Secrets', 'Секреты', 'Noslēpumi'), { text: x('Never exported', 'Никогда не выгружаются', 'Nekad netiek eksportēti'), withheld: true }],
            [x('Digest of the file', 'Дайджест файла', 'Faila jaucējvērtība'), id('sha256:7be2…04d9')],
            [x('Downloads', 'Скачивания', 'Lejupielādes'), x('Each one is recorded in the audit log', 'Каждое записывается в журнал аудита', 'Katra tiek ierakstīta audita žurnālā')],
          ],
        },
        o.demo,
      ],
      acts: { download: x('Download the file', 'Скачать файл', 'Lejupielādēt failu'), back: { text: x('Back to exports', 'К выгрузкам', 'Atpakaļ uz eksportiem'), kind: 'quiet' } },
    }),
    expired: () => ({
      title: x('This export expired', 'Срок выгрузки истёк', 'Eksporta termiņš beidzās'),
      frame,
      lead: x(
        'The file was deleted 24 hours after it was made, so nothing can be downloaded. Request it again with the same scope.',
        'Файл удалён через 24 часа после создания, скачать нечего. Запросите выгрузку заново с той же областью.',
        'Fails tika dzēsts 24 stundas pēc izveides, tāpēc lejupielādēt nav ko. Pieprasiet to vēlreiz ar to pašu tvērumu.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [label.export, id(EXPORTS[3])],
            [t.scope, x('Operations, November 2026', 'Операции, ноябрь 2026', 'Operācijas, 2026. gada novembris')],
            [label.redaction, masked],
            [t.cols.state, expired],
            [x('Link ended', 'Ссылка истекла', 'Saite beidzās'), t.dec(2, '10:30')],
          ],
        },
      ],
      acts: { request: again },
    }),
    failed: () => ({
      title: x('The export failed', 'Выгрузка не удалась', 'Eksports neizdevās'),
      frame,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Nothing partial was published', 'Частичного файла нет', 'Daļējs fails nav publicēts'),
          text: x(
            'No file and no link exist, so nobody received half of the data. Request the export again.',
            'Нет ни файла, ни ссылки, так что половину данных никто не получил. Запросите выгрузку заново.',
            'Nav ne faila, ne saites, tāpēc neviens nav saņēmis pusi datu. Pieprasiet eksportu vēlreiz.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [label.export, id(EXPORTS[2])],
            [t.scope, x('Operations of Stores desk, November 2026', 'Операции Stores desk, ноябрь 2026', 'Stores desk operācijas, 2026. gada novembris')],
            [t.reason, x('The archive of events did not answer in time', 'Архив событий не ответил вовремя', 'Notikumu arhīvs neatbildēja laikā')],
            [x('Published', 'Опубликовано', 'Publicēts'), x('Nothing', 'Ничего', 'Nekas')],
            [x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'), id(trace(w.pair))],
          ],
        },
      ],
      actsAt: 'head',
      acts: { request: again },
    }),
    'scope-limited': () => ({
      title: x('Export limited to your scope', 'Выгрузка ограничена вашей областью', 'Eksports ierobežots ar jūsu tvērumu'),
      frame,
      lead: x(
        `You asked for operations with sensitive fields. Your role may not read those fields in ${ORG.name}, Test, so the file holds them masked.`,
        `Вы запросили операции с чувствительными полями. Вашей роли нельзя читать эти поля в ${ORG.name}, среда Тест, поэтому в файле они замаскированы.`,
        `Jūs pieprasījāt operācijas ar sensitīvajiem laukiem. Jūsu loma šos laukus ${ORG.name} vidē Tests nedrīkst lasīt, tāpēc failā tie ir maskēti.`,
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('What the file holds and what it leaves out', 'Что есть в файле и что в него не вошло', 'Kas ir failā un kas tajā nav iekļauts'),
          head: [x('Part', 'Часть', 'Daļa'), x('In the file', 'В файле', 'Failā'), x('Why', 'Почему', 'Kāpēc')],
          rows: [
            { cells: [scope, { text: x('Included', 'Включено', 'Iekļauts'), tone: 'held' }, x('Your role may read them', 'Вашей роли можно их читать', 'Jūsu loma drīkst tās lasīt')] },
            {
              cells: [
                x('Sensitive fields', 'Чувствительные поля', 'Sensitīvie lauki'),
                x('Masked', 'Замаскированы', 'Maskēti'),
                [x('Reading them needs its own right', 'Для чтения нужно отдельное право', 'Lasīšanai vajadzīgas atsevišķas tiesības'), id('operations.read_sensitive')],
              ],
            },
            { cells: [x('Secrets and credential values', 'Секреты и значения учётных данных', 'Noslēpumi un akreditācijas datu vērtības'), x('Left out', 'Исключены', 'Izlaisti'), x('Never exported', 'Никогда не выгружаются', 'Nekad netiek eksportēti')] },
          ],
        },
        { kind: 'facts', rows: [[label.export, id(EXPORT_LIMITED)], [label.until, t.dec(30, '14:05')], [x('Digest of the file', 'Дайджест файла', 'Faila jaucējvērtība'), id('sha256:2af1…c803')]] },
      ],
      acts: { download: x('Download the file', 'Скачать файл', 'Lejupielādēt failu'), back: { text: x('Back to exports', 'К выгрузкам', 'Atpakaļ uz eksportiem'), kind: 'quiet' } },
    }),
    empty: () => ({
      title,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('No exports yet', 'Выгрузок пока нет', 'Eksportu vēl nav'),
          text: x(
            'An export is a file of operations, of the audit log or of one subject. The first one appears here after you request it.',
            'Выгрузка — это файл с операциями, журналом аудита или данными одного субъекта. Первая появится здесь после вашего запроса.',
            'Eksports ir fails ar operācijām, audita žurnālu vai viena subjekta datiem. Pirmais parādīsies šeit pēc jūsu pieprasījuma.',
          ),
        },
      ],
      acts: { request },
    }),
  };
  return states[state]?.();
};

const retention: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const o = ops(locale);
  const t = words(locale);
  const frame = o.frame();
  const title = x('Retention', 'Хранение и удаление', 'Glabāšana un dzēšana');
  const toPolicies = x('Back to retention', 'К хранению', 'Atpakaļ uz glabāšanu');
  const classes = {
    exports: x('Temporary exports', 'Временные выгрузки', 'Pagaidu eksporti'),
    logs: x('Logs', 'Логи', 'Žurnāli'),
    detail: x('Operation detail', 'Детальные данные операций', 'Operāciju detalizētie dati'),
    audit: x('Minimal audit', 'Минимальный аудит', 'Minimālais audits'),
  };
  const marker = x('Operation ID, outcome, time and the digest of the used key', 'Идентификатор операции, исход, время и дайджест использованного ключа', 'Operācijas ID, iznākums, laiks un izmantotās atslēgas jaucējvērtība');
  const days14 = x('14 days', '14 дней', '14 dienas');
  const days30 = x('30 days', '30 дней', '30 dienas');
  // logs: the term of the logs, which is the one a state of this screen changes.
  const policiesOf = (logs: Cell): Block => ({
    kind: 'table',
    caption: x(
      `Retention by class of data at ${ORG.name}. The terms are the product's defaults until somebody with the right retention.manage changes one.`,
      `Сроки хранения по классам данных в ${ORG.name}. Это значения продукта по умолчанию, пока их не изменит тот, у кого есть право retention.manage.`,
      `Glabāšanas termiņi pa datu klasēm ${ORG.name}. Tās ir produkta noklusējuma vērtības, līdz kādu maina tas, kam ir tiesības retention.manage.`,
    ),
    head: [x('Class of data', 'Класс данных', 'Datu klase'), x('Kept for', 'Хранится', 'Glabā'), x('After that', 'После этого', 'Pēc tam')],
    rows: [
      { cells: [x('Raw diagnostic payloads', 'Сырые диагностические данные', 'Neapstrādāti diagnostikas dati'), x('Not stored', 'Не хранятся', 'Netiek glabāti'), x('Nothing to remove', 'Удалять нечего', 'Nav ko dzēst')] },
      { cells: [classes.exports, x('24 hours', '24 часа', '24 stundas'), x('The file and its link are deleted', 'Файл и ссылка удаляются', 'Fails un saite tiek dzēsti')] },
      { cells: [classes.logs, logs, x('Deleted', 'Удаляются', 'Tiek dzēsti')] },
      { cells: [classes.detail, x('90 days', '90 дней', '90 dienas'), x('The payload is removed and a minimal marker stays', 'Содержимое удаляется, остаётся минимальная отметка', 'Saturs tiek dzēsts, paliek minimāla atzīme')] },
      { cells: [classes.audit, x('365 days', '365 дней', '365 dienas'), x('Deleted. Names in it are pseudonyms from the start', 'Удаляется. Имена в нём с самого начала заменены псевдонимами', 'Tiek dzēsts. Vārdi tajā jau no sākuma ir pseidonīmi')] },
      { cells: [x('Backups', 'Резервные копии', 'Rezerves kopijas'), days30, x('Each copy expires on its own date', 'Каждая копия истекает в свой срок', 'Katra kopija beidzas savā termiņā')] },
    ],
  });
  const policies = policiesOf(days14);
  const lead = x(
    'Each class of data is kept for its own time and then removed. A legal hold stops removal for its scope.',
    'Каждый класс данных хранится свой срок и затем удаляется. Юридическое удержание останавливает удаление в своей области.',
    'Katra datu klase tiek glabāta savu laiku un pēc tam dzēsta. Juridiskais aizturējums aptur dzēšanu savā tvērumā.',
  );
  const un = unanswered(locale);
  const subject = STAFF.employee;
  const payloads = x('Delete the payloads', 'Удалить содержимое', 'Dzēst saturu');
  const termTitle = x('Change a retention term', 'Изменение срока хранения', 'Glabāšanas termiņa maiņa');
  const termReason = x('The review of an incident needs the logs of the whole month', 'Для разбора инцидента нужны логи за весь месяц', 'Incidenta izvērtēšanai vajadzīgi visa mēneša žurnāli');
  const termForm = (): Block => ({
    kind: 'form',
    action: w.to('save'),
    submit: x('Save the term', 'Сохранить срок', 'Saglabāt termiņu'),
    cancel: w.link('back', state === 'term-not-sent' ? toPolicies : x('Keep the terms', 'Оставить сроки', 'Paturēt termiņus'), 'quiet'),
    note: x(
      'A longer term removes nothing. A shorter one removes data sooner, so it first lists what would be removed and asks once more.',
      'Более долгий срок ничего не удаляет. Более короткий удаляет данные раньше, поэтому сначала называет, что будет удалено, и спрашивает ещё раз.',
      'Garāks termiņš neko nedzēš. Īsāks dzēš datus ātrāk, tāpēc vispirms nosauc, kas tiktu dzēsts, un pajautā vēlreiz.',
    ),
    fields: [
      { name: 'class', label: x('Class of data', 'Класс данных', 'Datu klase'), value: 'logs', options: [['exports', classes.exports], ['logs', classes.logs], ['detail', classes.detail], ['audit', classes.audit]] },
      { name: 'days', label: x('Kept for, in days', 'Хранится, дней', 'Glabā, dienās'), value: '30', required: true, hint: state === 'term-not-sent' ? x('14 days, as last known at 14:10 EET.', '14 дней, по данным на 14:10 EET.', '14 dienas, pēc stāvokļa 14:10 EET.') : x('Now 14 days.', 'Сейчас 14 дней.', 'Pašlaik 14 dienas.') },
      { name: 'reason', label: t.reason, area: true, value: termReason, required: true, hint: x('Recorded with your name and the time.', 'Сохраняется в журнале с вашим именем и временем.', 'Tiek ierakstīts ar jūsu vārdu un laiku.') },
    ],
  });
  const lift = x('Lift the hold', 'Снять удержание', 'Noņemt aizturējumu');
  const holdScope = x(`The 3 operations of ${OPS_IDS.incident}`, `3 операции инцидента ${OPS_IDS.incident}`, `Incidenta ${OPS_IDS.incident} 3 operācijas`);
  const holdReason = x('Kept for the review of the incident', 'Хранятся для разбора инцидента', 'Glabā incidenta izvērtēšanai');
  // What is held about the subject: the same table before the deletion and behind its question.
  const subjectHead = {
    title: x('Data of one subject', 'Данные одного субъекта', 'Viena subjekta dati'),
    frame,
    crumb: subject,
    lead: x(
      `This is what ${ORG.name} holds about ${subject}. It can be exported for them or deleted; what must stay is kept under a pseudonym.`,
      `Вот что ${ORG.name} хранит о субъекте ${subject}. Это можно выгрузить для него или удалить; то, что должно остаться, хранится под псевдонимом.`,
      `Lūk, ko ${ORG.name} glabā par subjektu ${subject}. To var eksportēt viņam vai dzēst; tas, kam jāpaliek, tiek glabāts ar pseidonīmu.`,
    ),
  };
  const subjectBody: Block[] = [
    {
      kind: 'table',
      caption: x(`What is held about ${subject}`, `Что хранится о субъекте ${subject}`, `Kas tiek glabāts par subjektu ${subject}`),
      head: [x('Class of data', 'Класс данных', 'Datu klase'), x('Held', 'Хранится', 'Glabājas'), x('On deletion', 'При удалении', 'Dzēšot')],
      rows: [
        { cells: [classes.detail, x('1 operation at Stores desk', '1 операция в Stores desk', '1 operācija Stores desk'), x('The payload is removed and the marker stays', 'Содержимое удаляется, отметка остаётся', 'Saturs tiek dzēsts, atzīme paliek')] },
        { cells: [x('Receipts', 'Квитанции', 'Kvītis'), x('1 receipt', '1 квитанция', '1 kvīts'), x('Stays verifiable, without its payload', 'Остаётся проверяемой, без содержимого', 'Paliek pārbaudāma, bez satura')] },
        { cells: [classes.logs, x('Entries of the last 14 days', 'Записи за последние 14 дней', 'Pēdējo 14 dienu ieraksti'), x('Deleted', 'Удаляются', 'Tiek dzēsti')] },
        { cells: [classes.audit, x('Entries under a pseudonym', 'Записи под псевдонимом', 'Ieraksti ar pseidonīmu'), x('Anonymized: the link to the name is deleted', 'Анонимизируются: связь с именем удаляется', 'Tiek anonimizēti: saite ar vārdu tiek dzēsta')] },
      ],
    },
    o.demo,
  ];
  const states: Record<string, () => AppSpec> = {
    policies: () => ({
      title,
      frame,
      lead,
      blocks: [policies],
      acts: {
        term: { text: x('Change a term', 'Изменить срок', 'Mainīt termiņu'), kind: 'plain' },
        'legal-hold': { text: x('Legal holds', 'Юридические удержания', 'Juridiskie aizturējumi'), kind: 'plain' },
        subject: { text: x('Data of one subject', 'Данные одного субъекта', 'Viena subjekta dati'), kind: 'plain' },
        delete: { text: x('Delete by policy', 'Удалить по политике', 'Dzēst pēc politikas'), kind: 'ink' },
      },
    }),
    term: () => ({
      title: termTitle,
      frame,
      lead: x('One class of data and its new term. The change applies from the moment it is saved and is recorded in the audit log.', 'Один класс данных и его новый срок. Изменение действует с момента сохранения и попадает в журнал аудита.', 'Viena datu klase un tās jaunais termiņš. Izmaiņa ir spēkā no saglabāšanas brīža un tiek ierakstīta audita žurnālā.'),
      blocks: [termForm()],
      events: { lost: x('No answer came', 'Ответа не было', 'Atbildes nebija') },
    }),
    'term-not-sent': () => ({
      title: termTitle,
      frame,
      top: notSent(locale, w.pair),
      blocks: [termForm()],
    }),
    'term-saved': () => ({
      title: x('Logs are now kept for 30 days', 'Логи теперь хранятся 30 дней', 'Žurnāli tagad tiek glabāti 30 dienas'),
      frame,
      lead: x('The term was 14 days. Nothing was removed: a longer term only keeps data longer.', 'Прежний срок был 14 дней. Ничего не удалено: более долгий срок только дольше хранит данные.', 'Iepriekšējais termiņš bija 14 dienas. Nekas nav dzēsts: garāks termiņš tikai ilgāk glabā datus.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Class of data', 'Класс данных', 'Datu klase'), classes.logs],
            [x('Before', 'Было', 'Iepriekš'), days14],
            [x('Now', 'Сейчас', 'Tagad'), { text: days30, now: true }],
            [x('Changed by', 'Кто изменил', 'Kas mainīja'), [STAFF.admin, o.at.now]],
            [t.reason, termReason],
            [x('Audit log', 'Журнал аудита', 'Audita žurnāls'), x('The change is recorded with both terms', 'Изменение записано с обоими сроками', 'Izmaiņa ir ierakstīta ar abiem termiņiem')],
          ],
        },
        policiesOf({ text: days30, now: true }),
      ],
      acts: { back: { text: toPolicies, kind: 'quiet' } },
    }),
    'legal-hold': () => ({
      title: x('Legal holds', 'Юридические удержания', 'Juridiskie aizturējumi'),
      frame,
      lead: x(
        'A hold stops deletion for one scope until it is lifted. Nothing under a hold is removed by a policy or by a request.',
        'Удержание останавливает удаление в одной области, пока его не снимут. То, что под удержанием, не удаляется ни по политике, ни по запросу.',
        'Aizturējums aptur dzēšanu vienā tvērumā, līdz to noņem. Tas, kas ir aizturēts, netiek dzēsts ne pēc politikas, ne pēc pieprasījuma.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('1 legal hold in force', 'Действует 1 юридическое удержание', 'Spēkā ir 1 juridiskais aizturējums'),
          head: [t.scope, x('Set by', 'Кто установил', 'Kas uzlika'), x('Since', 'Начало', 'Sākums'), t.reason],
          rows: [
            {
              cells: [
                holdScope,
                STAFF.admin,
                o.at.reconciled,
                holdReason,
              ],
            },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Deletion by policy', 'Удаление по политике', 'Dzēšana pēc politikas'), x('Skips this scope and says so in the cleanup report', 'Пропускает эту область и сообщает об этом в отчёте об очистке', 'Izlaiž šo tvērumu un pasaka to tīrīšanas pārskatā')],
            [x('Lifted by', 'Кто снимает', 'Kas noņem'), x('An owner or an administrator, with a reason', 'Владелец или администратор, с причиной', 'Īpašnieks vai administrators, ar iemeslu')],
          ],
        },
        o.demo,
      ],
      acts: { set: { text: x('Set a legal hold', 'Установить удержание', 'Uzlikt aizturējumu'), kind: 'plain' }, lift: { text: lift, kind: 'ink' }, back: { text: toPolicies, kind: 'quiet' } },
    }),
    'hold-lift-confirm': () => ({
      title: x('Legal holds', 'Юридические удержания', 'Juridiskie aizturējumi'),
      frame,
      blocks: [{ kind: 'facts', rows: [[t.scope, holdScope], [t.reason, holdReason]] }],
      dialog: {
        title: x('Lift this legal hold?', 'Снять это юридическое удержание?', 'Noņemt šo juridisko aizturējumu?'),
        text: x('This needs the right retention.manage. Your name, the time and the reason are recorded.', 'Нужно право retention.manage. Ваше имя, время и причина записываются.', 'Vajadzīgas tiesības retention.manage. Jūsu vārds, laiks un iemesls tiek ierakstīti.'),
        ends: [
          [t.scope, holdScope],
          [x('Removed now', 'Удаляется сейчас', 'Tiek dzēsts tagad'), x('Nothing', 'Ничего', 'Nekas')],
          [x('From now on', 'С этого момента', 'No šī brīža'), x('Each class of data is removed when its term ends', 'Каждый класс данных удаляется по истечении срока', 'Katra datu klase tiek dzēsta, kad beidzas tās termiņš')],
        ],
        field: { label: t.reason, area: true, hint: x('Required.', 'Обязательно.', 'Obligāts.') },
      },
      acts: {
        lift: {
          text: lift,
          kind: 'ink',
          says: x('Deletion applies to these operations again.', 'Удаление снова распространяется на эти операции.', 'Dzēšana atkal attiecas uz šīm operācijām.'),
        },
        cancel: {
          text: x('Keep the hold', 'Оставить удержание', 'Paturēt aizturējumu'),
          focus: true,
          says: x('Nothing changes. The data stays.', 'Ничего не меняется. Данные остаются.', 'Nekas nemainās. Dati paliek.'),
        },
      },
    }),
    'hold-lifted': () => ({
      title: x('The legal hold is lifted', 'Юридическое удержание снято', 'Juridiskais aizturējums ir noņemts'),
      frame,
      lead: x('No legal hold is in force. Lifting it removed nothing.', 'Юридических удержаний больше нет. При снятии ничего не удалено.', 'Juridisku aizturējumu vairs nav. Noņemot nekas netika dzēsts.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.scope, holdScope],
            [x('Set by', 'Кто установил', 'Kas uzlika'), [STAFF.admin, o.at.reconciled]],
            [x('Lifted by', 'Кто снял', 'Kas noņēma'), [STAFF.admin, o.at.now]],
            [t.reason, x('The review of the incident has its copies of these records', 'У разбора инцидента есть свои копии этих записей', 'Incidenta izvērtēšanai ir savas šo ierakstu kopijas')],
            [x('Deletion by policy', 'Удаление по политике', 'Dzēšana pēc politikas'), x('Applies to this scope again when each term ends', 'Снова действует для этой области, когда истекает срок', 'Atkal attiecas uz šo tvērumu, kad beidzas termiņš')],
          ],
        },
      ],
      acts: { back: { text: toPolicies, kind: 'quiet' } },
    }),
    'hold-form': () => ({
      title: x('Set a legal hold', 'Новое юридическое удержание', 'Jauns juridiskais aizturējums'),
      frame,
      lead: x(
        'A hold removes nothing and changes no term: it only stops deletion for its scope until somebody lifts it.',
        'Удержание ничего не удаляет и не меняет сроков: оно только останавливает удаление в своей области, пока его не снимут.',
        'Aizturējums neko nedzēš un nemaina termiņus: tas tikai aptur dzēšanu savā tvērumā, līdz to noņem.',
      ),
      blocks: [
        {
          kind: 'form',
          action: w.to('set'),
          submit: x('Set the hold', 'Установить удержание', 'Uzlikt aizturējumu'),
          cancel: w.link('back', state === 'hold-not-sent' ? x('Back to legal holds', 'К удержаниям', 'Atpakaļ pie aizturējumiem') : x('Cancel', 'Отменить', 'Atcelt'), 'quiet'),
          fields: [
            {
              name: 'scope',
              label: t.scope,
              value: 'incident',
              required: true,
              choices: [
                ['incident', holdScope, x('The operations, their receipts and their log entries.', 'Операции, их квитанции и записи логов.', 'Operācijas, to kvītis un žurnāla ieraksti.')],
                ['service', x('Every operation of one service', 'Все операции одного сервиса', 'Visas viena pakalpojuma operācijas'), x('Chosen on the next field.', 'Сервис выбирается в следующем поле.', 'Pakalpojumu izvēlas nākamajā laukā.')],
                ['subject', x('The data of one subject', 'Данные одного субъекта', 'Viena subjekta dati'), x('A request of that subject to delete waits until the hold is lifted, and they are told so.', 'Запрос этого субъекта на удаление ждёт снятия удержания, и ему об этом сообщают.', 'Šī subjekta dzēšanas pieprasījums gaida aizturējuma noņemšanu, un viņam par to paziņo.')],
              ],
            },
            { name: 'service', label: x('Service', 'Сервис', 'Pakalpojums'), value: '', options: [['', x('Not needed for this scope', 'Для этой области не нужен', 'Šim tvērumam nav vajadzīgs')], [SERVICES.stores.id, SERVICES.stores.name], [SERVICES.air.id, SERVICES.air.name], [SERVICES.hotel.id, SERVICES.hotel.name]] },
            { name: 'reason', label: t.reason, area: true, value: holdReason, required: true, hint: x('Recorded with your name and the time, and shown in every cleanup report that skips this scope.', 'Сохраняется с вашим именем и временем и указывается в каждом отчёте об очистке, пропустившем эту область.', 'Tiek ierakstīts ar jūsu vārdu un laiku un norādīts katrā tīrīšanas pārskatā, kas izlaiž šo tvērumu.') },
          ],
        },
      ],
      events: { lost: x('No answer came', 'Ответа не было', 'Atbildes nebija') },
    }),
    'hold-not-sent': () => ({
      ...states['hold-form'](),
      events: undefined,
      top: notSent(locale, w.pair),
    }),
    subject: () => ({
      ...subjectHead,
      blocks: subjectBody,
      acts: {
        export: {
          text: x('Export their data', 'Выгрузить данные', 'Eksportēt datus'),
          says: x('Opens the export request. The file holds everything about this subject and its link works for 24 hours.', 'Открывает запрос выгрузки. В файле всё об этом субъекте, ссылка действует 24 часа.', 'Atver eksporta pieprasījumu. Failā ir viss par šo subjektu, un saite darbojas 24 stundas.'),
        },
        delete: {
          text: x('Delete their data', 'Удалить данные субъекта', 'Dzēst subjekta datus'),
          kind: 'ink',
          says: x('Asks once more and states first what is removed, what is anonymized and what stays.', 'Спрашивает ещё раз и сначала называет, что удаляется, что анонимизируется и что остаётся.', 'Pajautā vēlreiz un vispirms nosauc, kas tiek dzēsts, kas anonimizēts un kas paliek.'),
        },
      },
    }),
    'subject-delete-confirm': () => ({
      ...subjectHead,
      blocks: subjectBody,
      dialog: {
        title: x(`Delete the data of ${subject}?`, `Удалить данные субъекта ${subject}?`, `Dzēst subjekta ${subject} datus?`),
        text: x(
          'This cannot be undone and needs the right retention.manage. It is recorded and ends in a cleanup report.',
          'Это нельзя отменить, и нужно право retention.manage. Действие записывается и завершается отчётом об очистке.',
          'To nevar atsaukt, un vajadzīgas tiesības retention.manage. Darbība tiek ierakstīta un beidzas ar tīrīšanas pārskatu.',
        ),
        ends: [
          [classes.detail, x('The payload of 1 operation is removed; its marker stays', 'Содержимое 1 операции удаляется; её отметка остаётся', '1 operācijas saturs tiek dzēsts; tās atzīme paliek')],
          [x('Receipt', 'Квитанция', 'Kvīts'), x('Stays verifiable, without its payload', 'Остаётся проверяемой, без содержимого', 'Paliek pārbaudāma, bez satura')],
          [classes.logs, x('The entries of this subject are deleted', 'Записи этого субъекта удаляются', 'Šī subjekta ieraksti tiek dzēsti')],
          [x('Backups', 'Резервные копии', 'Rezerves kopijas'), x('Still hold the data until each copy expires, the last by 28 Jan 2027', 'Хранят эти данные, пока не истечёт каждая копия, последняя до 28 января 2027', 'Glabā šos datus, līdz beidzas katra kopija, pēdējā līdz 2027. gada 28. janvārim')],
          [classes.audit, x('Anonymized: the link between the pseudonym and the name is deleted', 'Анонимизируется: связь псевдонима с именем удаляется', 'Tiek anonimizēts: saite starp pseidonīmu un vārdu tiek dzēsta')],
          [x('Used keys', 'Использованные ключи', 'Izmantotās atslēgas'), x('Still cannot create a new effect', 'По-прежнему не могут создать новый эффект', 'Joprojām nevar radīt jaunu efektu')],
          [x('Data under a legal hold', 'Данные под юридическим удержанием', 'Dati ar juridisko aizturējumu'), x('Skipped. None of this subject is under a hold', 'Пропускаются. У этого субъекта таких нет', 'Tiek izlaisti. Šim subjektam tādu nav')],
        ],
      },
      acts: {
        delete: {
          text: x('Delete their data', 'Удалить данные субъекта', 'Dzēst subjekta datus'),
          kind: 'ink',
          says: x('The payload, the log entries and the link to the name leave the working database now, and the backups by 28 Jan 2027.', 'Содержимое, записи логов и связь с именем удаляются из рабочей базы сейчас, из резервных копий до 28 января 2027.', 'Saturs, žurnāla ieraksti un saite ar vārdu tiek dzēsti no darba datubāzes tagad, no rezerves kopijām līdz 2027. gada 28. janvārim.'),
        },
        cancel: {
          text: x('Keep the data', 'Оставить данные', 'Paturēt datus'),
          focus: true,
          says: x('Nothing is removed. The data stays until its term ends.', 'Ничего не удаляется. Данные остаются до конца своего срока.', 'Nekas netiek dzēsts. Dati paliek līdz sava termiņa beigām.'),
        },
      },
    }),
    'subject-deleted': () => ({
      title: x('The data of the subject was removed', 'Данные субъекта удалены', 'Subjekta dati ir dzēsti'),
      frame,
      lead: x(
        'In the working database the name is no longer linked to any record, so this page does not show it. The last backup that holds it expires by 28 Jan 2027.',
        'В рабочей базе имя больше не связано ни с одной записью, поэтому на этой странице его нет. Последняя резервная копия с ним истечёт до 28 января 2027.',
        'Darba datubāzē vārds vairs nav saistīts ne ar vienu ierakstu, tāpēc šajā lapā tā nav. Pēdējā rezerves kopija, kurā tas ir, beigsies līdz 2027. gada 28. janvārim.',
      ),
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Removed', 'Удалено', 'Dzēsts'),
              status: { text: x('From the working database', 'Из рабочей базы данных', 'No darba datubāzes'), tone: 'over' },
              rows: [
                [classes.detail, x('The payload of 1 operation at Stores desk', 'Содержимое 1 операции в Stores desk', '1 operācijas saturs Stores desk')],
                [classes.logs, x('The entries of this subject', 'Записи этого субъекта', 'Šī subjekta ieraksti')],
                [x('Backups', 'Резервные копии', 'Rezerves kopijas'), x('Each copy that holds the data expires on its own date, the last by 28 Jan 2027', 'Каждая копия, где есть эти данные, истекает в свой срок, последняя до 28 января 2027', 'Katra kopija, kurā ir šie dati, beidzas savā termiņā, pēdējā līdz 2027. gada 28. janvārim')],
              ],
            },
            {
              title: x('Anonymized', 'Анонимизировано', 'Anonimizēts'),
              status: { text: x('The link to the name is deleted', 'Связь с именем удалена', 'Saite ar vārdu ir dzēsta'), tone: 'over' },
              rows: [[classes.audit, x('The entries stay under a pseudonym that nobody can resolve', 'Записи остаются под псевдонимом, который никто не может раскрыть', 'Ieraksti paliek ar pseidonīmu, ko neviens nevar atšifrēt')]],
            },
            {
              title: x('Stays', 'Остаётся', 'Paliek'),
              status: { text: x('Still holds', 'Действует', 'Joprojām spēkā'), tone: 'held' },
              rows: [
                [x('Marker of the operation', 'Отметка операции', 'Operācijas atzīme'), marker],
                [x('Issued receipt', 'Выданная квитанция', 'Izsniegtā kvīts'), x('Verifiable offline; the payload shows as deleted', 'Проверяется автономно; содержимое показано как удалённое', 'Pārbaudāma bezsaistē; saturs redzams kā dzēsts')],
              ],
            },
          ],
        },
        { kind: 'facts', rows: [[x('Run by', 'Кто запустил', 'Kas palaida'), STAFF.admin], [x('Finished', 'Завершено', 'Pabeigts'), o.at.now], [x('The subject', 'Субъект', 'Subjekts'), x('Told that the request is done', 'Получил сообщение о выполнении запроса', 'Saņēma ziņu, ka pieprasījums ir izpildīts')]] },
        o.demo,
      ],
      acts: { report: x('Open the cleanup report', 'Отчёт об очистке', 'Tīrīšanas pārskats'), back: { text: toPolicies, kind: 'quiet' } },
    }),
    'delete-confirm': () => ({
      title,
      events: { lost: x('No answer came', 'Ответа не было', 'Atbildes nebija') },
      frame,
      lead,
      blocks: [policies],
      dialog: {
        title: x('Delete operation detail past 90 days?', 'Удалить данные операций старше 90 дней?', 'Dzēst operāciju datus, kas vecāki par 90 dienām?'),
        text: x(
          'This cannot be undone and needs the right retention.manage. The run is recorded and ends in a cleanup report.',
          'Это нельзя отменить, и нужно право retention.manage. Запуск записывается и завершается отчётом об очистке.',
          'To nevar atsaukt, un vajadzīgas tiesības retention.manage. Izpilde tiek ierakstīta un beidzas ar tīrīšanas pārskatu.',
        ),
        ends: [
          [x('Payload of 212 operations', 'Содержимое 212 операций', '212 operāciju saturs'), x('Removed from the working database now; from backups within 30 days', 'Удаляется из рабочей базы данных сейчас; из резервных копий в течение 30 дней', 'Tiek dzēsts no darba datubāzes tagad; no rezerves kopijām 30 dienu laikā')],
          [x('Marker of each operation', 'Отметка каждой операции', 'Katras operācijas atzīme'), x(`Stays: ${marker}`, `Остаётся: ${marker}`, `Paliek: ${marker}`)],
          [x('Used keys', 'Использованные ключи', 'Izmantotās atslēgas'), x('Still cannot create a new effect', 'По-прежнему не могут создать новый эффект', 'Joprojām nevar radīt jaunu efektu')],
          [x('Issued receipts', 'Выданные квитанции', 'Izsniegtās kvītis'), x('Stay verifiable: signature and digest are kept', 'Остаются проверяемыми: подпись и дайджест сохраняются', 'Paliek pārbaudāmas: paraksts un jaucējvērtība saglabājas')],
          [x('Data under a legal hold', 'Данные под юридическим удержанием', 'Dati ar juridisko aizturējumu'), x('Skipped. None of it is in this run', 'Пропускаются. В этом запуске таких нет', 'Tiek izlaisti. Šajā izpildē tādu nav')],
        ],
      },
      acts: {
        delete: {
          text: payloads,
          kind: 'ink',
          says: x('The payloads leave the working database now and the backups within 30 days. The markers, the used keys and the receipts stay.', 'Содержимое удаляется из рабочей базы данных сейчас, из резервных копий в течение 30 дней. Отметки, использованные ключи и квитанции остаются.', 'Saturs tiek dzēsts no darba datubāzes tagad, no rezerves kopijām 30 dienu laikā. Atzīmes, izmantotās atslēgas un kvītis paliek.'),
        },
        cancel: {
          text: x('Keep the data', 'Оставить данные', 'Paturēt datus'),
          focus: true,
          says: x('Nothing is removed. The data stays until its term ends.', 'Ничего не удаляется. Данные остаются до конца своего срока.', 'Nekas netiek dzēsts. Dati paliek līdz sava termiņa beigām.'),
        },
      },
    }),
    'delete-not-sent': () => ({
      title: payloads,
      frame,
      top: [un.lost()],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Payload of 212 operations', 'Содержимое 212 операций', '212 operāciju saturs'), { text: x('Not known: the removal may have begun', 'Неизвестно: удаление могло начаться', 'Nav zināms: dzēšana var būt sākusies'), tone: 'open' }],
            [x('Issued receipts', 'Выданные квитанции', 'Izsniegtās kvītis'), x('Stay verifiable either way', 'В любом случае остаются проверяемыми', 'Jebkurā gadījumā paliek pārbaudāmas')],
            ...un.lostRows(w.pair),
          ],
        },
      ],
      acts: { delete: { text: payloads, kind: 'ink', says: un.resays }, withdraw: { ...un.undo, kind: 'quiet' } },
    }),
    'delete-withdrawn': () => ({
      ...un.undone(
        '14:11',
        x('This request removes nothing more.', 'Больше по этому запросу ничего не удаляется.', 'Pēc šī pieprasījuma vairs nekas netiek dzēsts.'),
        x('The removal had begun and stopped at 14:11 EET. What it removed by then is not restored; its cleanup report lists it', 'Удаление началось и остановилось в 14:11 EET. Удалённое до этого не восстанавливается; оно перечислено в отчёте об очистке', 'Dzēšana bija sākusies un apstājās plkst. 14:11 EET. Līdz tam dzēstais netiek atjaunots; tas ir uzskaitīts tīrīšanas pārskatā'),
        STAFF.admin,
      ),
      frame,
      acts: { back: { text: toPolicies, kind: 'quiet' } },
    }),
    deleted: () => ({
      title: x('The payload was removed', 'Содержимое удалено', 'Saturs ir dzēsts'),
      frame,
      lead: x(
        'The detail of 212 operations is removed from the working database. Backups that still hold it expire by 28 Jan 2027, in 30 days. Their used keys still cannot create a new effect, and every issued receipt can still be verified.',
        'Детальные данные 212 операций удалены из рабочей базы данных. Резервные копии, где они ещё есть, истекут до 28 января 2027, через 30 дней. Использованные ключи по-прежнему не могут создать новый эффект, а каждую выданную квитанцию всё ещё можно проверить.',
        '212 operāciju detalizētie dati ir dzēsti no darba datubāzes. Rezerves kopijas, kurās tie vēl ir, beigsies līdz 2027. gada 28. janvārim, pēc 30 dienām. Izmantotās atslēgas joprojām nevar radīt jaunu efektu, un katru izsniegto kvīti joprojām var pārbaudīt.',
      ),
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Removed', 'Удалено', 'Dzēsts'),
              status: { text: x('From the working database', 'Из рабочей базы данных', 'No darba datubāzes'), tone: 'over' },
              rows: [
                [classes.detail, x('The payload of 212 operations older than 90 days', 'Содержимое 212 операций старше 90 дней', '212 operāciju saturs, kas vecāks par 90 dienām')],
                [x('Backups', 'Резервные копии', 'Rezerves kopijas'), x('Each copy that holds it expires on its own date, the last by 28 Jan 2027', 'Каждая копия, где оно есть, истекает в свой срок, последняя до 28 января 2027', 'Katra kopija, kurā tas ir, beidzas savā termiņā, pēdējā līdz 2027. gada 28. janvārim')],
              ],
            },
            {
              title: x('Stays', 'Остаётся', 'Paliek'),
              status: { text: x('Still holds', 'Действует', 'Joprojām spēkā'), tone: 'held' },
              rows: [
                [x('Marker of each operation', 'Отметка каждой операции', 'Katras operācijas atzīme'), marker],
                [x('Used keys', 'Использованные ключи', 'Izmantotās atslēgas'), x('A request with a used key creates nothing', 'Запрос с использованным ключом ничего не создаёт', 'Pieprasījums ar izmantotu atslēgu neko nerada')],
                [x('Issued receipts', 'Выданные квитанции', 'Izsniegtās kvītis'), x('Verifiable offline; the payload shows as deleted', 'Проверяются автономно; содержимое показано как удалённое', 'Pārbaudāmas bezsaistē; saturs redzams kā dzēsts')],
              ],
            },
          ],
        },
        { kind: 'facts', rows: [[x('Run by', 'Кто запустил', 'Kas palaida'), STAFF.admin], [x('Finished', 'Завершено', 'Pabeigts'), o.at.now]] },
        o.demo,
      ],
      acts: { report: x('Open the cleanup report', 'Отчёт об очистке', 'Tīrīšanas pārskats'), receipt: { text: x('Open a receipt', 'Открыть квитанцию', 'Atvērt kvīti'), kind: 'plain' } },
    }),
    'subject-report': () => ({
      title: x('Cleanup report of one subject', 'Отчёт об очистке по субъекту', 'Viena subjekta tīrīšanas pārskats'),
      frame,
      lead: x('The subject is not named here. What was removed is listed by digest and never by content.', 'Субъект здесь не назван. Удалённое перечислено по дайджестам, а не по содержимому.', 'Subjekts šeit nav nosaukts. Dzēstais ir uzskaitīts pēc jaucējvērtībām, nevis pēc satura.'),
      marks: [[x('Signature', 'Подпись', 'Paraksts'), { text: x('Signed', 'Подписан', 'Parakstīts'), tone: 'held' }]],
      blocks: [
        {
          kind: 'table',
          caption: x(`Removed on ${o.at.now}`, `Удалено ${o.at.now}`, `Dzēsts ${o.at.now}`),
          head: [x('Class of data', 'Класс данных', 'Datu klase'), x('Removed', 'Удалено', 'Dzēsts'), x('Skipped by a hold', 'Под удержанием', 'Aizturēts'), x('Markers left', 'Осталось отметок', 'Atstātās atzīmes'), o.meterHead[3]],
          num: [2, 3],
          rows: [
            { cells: [classes.detail, x('Of 1 operation', 'По 1 операции', '1 operācijai'), '0', '1', o.basis.fact] },
            { cells: [classes.logs, x('Its entries of 14 days', 'Её записи за 14 дней', 'Tās ieraksti par 14 dienām'), '0', '0', o.basis.fact] },
            { cells: [classes.audit, x('The link to the name', 'Связь с именем', 'Saite ar vārdu'), '0', '0', o.basis.fact] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Report', 'Отчёт', 'Pārskats'), { text: CLEANUP_SUBJECT, code: true }],
            [x('Backups', 'Резервные копии', 'Rezerves kopijas'), x('The last copy that holds the data expires by 28 Jan 2027', 'Последняя копия с этими данными истечёт до 28 января 2027', 'Pēdējā kopija ar šiem datiem beigsies līdz 2027. gada 28. janvārim')],
            [x('Signing key', 'Ключ подписи', 'Parakstīšanas atslēga'), { text: IDS.key, code: true }],
            [x('Run by', 'Кто запустил', 'Kas palaida'), STAFF.admin],
          ],
        },
        o.demo,
      ],
      acts: { back: { text: toPolicies, kind: 'quiet' } },
    }),
    'cleanup-report': () => ({
      title: x('Cleanup report', 'Отчёт об очистке', 'Tīrīšanas pārskats'),
      frame,
      lead: x(
        'This report can be checked without the deleted data: it lists what was removed by digest and never by content.',
        'Этот отчёт можно проверить без удалённых данных: удалённое перечислено по дайджестам, а не по содержимому.',
        'Šo pārskatu var pārbaudīt bez dzēstajiem datiem: dzēstais ir uzskaitīts pēc jaucējvērtībām, nevis pēc satura.',
      ),
      marks: [[x('Signature', 'Подпись', 'Paraksts'), { text: x('Signed', 'Подписан', 'Parakstīts'), tone: 'held' }]],
      blocks: [
        {
          kind: 'table',
          caption: x(`Removed in the run of ${o.at.now}`, `Удалено в запуске ${o.at.now}`, `Dzēsts izpildē ${o.at.now}`),
          head: [x('Class of data', 'Класс данных', 'Datu klase'), x('Removed', 'Удалено', 'Dzēsts'), x('Skipped by a hold', 'Под удержанием', 'Aizturēts'), x('Markers left', 'Осталось отметок', 'Atstātās atzīmes'), o.meterHead[3]],
          num: [1, 2, 3],
          rows: [
            { cells: [classes.detail, '212', '0', '212', o.basis.fact] },
            { cells: [classes.exports, '4', '0', '0', o.basis.fact] },
            { cells: [classes.logs, x('1 day of entries', 'Записи за 1 день', '1 dienas ieraksti'), '0', '0', o.basis.fact] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Report', 'Отчёт', 'Pārskats'), { text: CLEANUP, code: true }],
            [x('Signing key', 'Ключ подписи', 'Parakstīšanas atslēga'), { text: IDS.key, code: true }],
            [x('Digest of the list of removed items', 'Дайджест списка удалённого', 'Dzēstā saraksta jaucējvērtība'), { text: 'sha256:1c9d…a7f3', code: true }],
            [x('Run by', 'Кто запустил', 'Kas palaida'), STAFF.admin],
          ],
        },
        o.demo,
      ],
      acts: { back: { text: toPolicies, kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const environment: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const o = ops(locale);
  const t = words(locale);
  const cloud = o.platform('cloud');
  const self = o.platform('self');
  const title = x('Environment', 'Среда', 'Vide');
  const region: Cell = { text: OPS_IDS.region, code: true };
  const standby: Cell = { text: OPS_IDS.regionStandby, code: true };
  const here = CLOUD_ORGS.filter((org) => org.region === OPS_IDS.region);
  const inRegion = here.length;
  const right = x('This needs the right infra.manage and is recorded with your name.', 'Нужно право infra.manage; действие записывается с вашим именем.', 'Vajadzīgas tiesības infra.manage; darbība tiek ierakstīta ar jūsu vārdu.');
  const windowOps = x('The 3 operations of the window', '3 операции из окна', '3 loga operācijas');
  const blocked = x('Blocked from being sent again until reconciled', 'Повторная отправка заблокирована до сверки', 'Atkārtota sūtīšana bloķēta līdz salīdzināšanai');
  const answering: Cell = { text: x('Answering', 'Отвечает', 'Atbild'), tone: 'held' };
  const label = {
    used: x('Used for', 'Для чего нужен', 'Kam vajadzīgs'),
    ifDown: x('If it fails', 'Если откажет', 'Ja atteiks'),
    probe: x('Last probe', 'Последняя проба', 'Pēdējā zonde'),
    first: x('Does first', 'Делает первым', 'Dara vispirms'),
    then: x('Then', 'Затем', 'Pēc tam'),
    never: x('Must not', 'Не должен', 'Nedrīkst'),
    version: x('Version', 'Версия', 'Versija'),
    affected: x('Affected', 'Затронуто', 'Skartie'),
  };
  const monitoring = x('Monitoring', 'Мониторинг', 'Uzraudzība');
  const affected = x(
    `${inRegion} of ${CLOUD_ORGS.length} organizations, all in ${OPS_IDS.region}, in both environments`,
    `${inRegion} из ${CLOUD_ORGS.length} организаций, все в ${OPS_IDS.region}, в обеих средах`,
    `${inRegion} no ${CLOUD_ORGS.length} organizācijām, visas reģionā ${OPS_IDS.region}, abās vidēs`,
  );
  const sev1 = x(`${OPS_IDS.incident}, SEV1`, `${OPS_IDS.incident}, SEV1`, `${OPS_IDS.incident}, SEV1`);
  const un = unanswered(locale);
  const toStandby = x('Switch to the standby', 'Переключить на резерв', 'Pārslēgt uz rezervi');
  const rollBack = x('Roll back the version', 'Откатить версию', 'Atritināt versiju');
  const openIncident = x(`Open ${OPS_IDS.incident}`, `Открыть ${OPS_IDS.incident}`, `Atvērt ${OPS_IDS.incident}`);
  // What the cloud operator may know of one organization is words. Its console opens only for its own people or under a time-limited support grant.
  // The public text names no organization and no person, and never calls an unknown outcome settled.
  const publicFacts = x(
    `The database failure in ${OPS_IDS.region} of 29 Dec 2026, 12:40 EET is contained: ${OPS_IDS.regionStandby} serves since 12:43 EET. Of the operations sent in the window of possible loss, 1 is still unknown and blocked: it is not sent again until its outcome is established. Email notices are delayed since 13:58 EET.`,
    `Отказ базы данных в ${OPS_IDS.region} 29 декабря 2026 в 12:40 EET локализован: с 12:43 EET обслуживает ${OPS_IDS.regionStandby}. Из операций, отправленных в окне возможной потери, 1 всё ещё неизвестна и заблокирована: она не отправляется повторно, пока её исход не установлен. Уведомления по почте задерживаются с 13:58 EET.`,
    `Datubāzes atteice reģionā ${OPS_IDS.region} 2026. gada 29. decembrī 12:40 EET ir ierobežota: kopš 12:43 EET apkalpo ${OPS_IDS.regionStandby}. No operācijām, kas nosūtītas iespējamā zuduma logā, 1 joprojām nav zināma un ir bloķēta: tā netiek sūtīta atkārtoti, līdz tās iznākums ir noteikts. E-pasta paziņojumi kavējas kopš 13:58 EET.`,
  );
  const publicNow = x(`${publicFacts} Next update by 14:35 EET.`, `${publicFacts} Следующее обновление до 14:35 EET.`, `${publicFacts} Nākamais atjauninājums līdz 14:35 EET.`);
  const publicDraft = x(`${publicFacts} Next update by 14:40 EET.`, `${publicFacts} Следующее обновление до 14:40 EET.`, `${publicFacts} Nākamais atjauninājums līdz 14:40 EET.`);
  const updateHead = { title: x('Write the public update', 'Публичное обновление', 'Publiskais atjauninājums'), crumb: OPS_IDS.incident, frame: cloud };
  const updateForm = (): Block => ({
    kind: 'form',
    action: w.to('publish'),
    submit: x('Review the update', 'Проверить обновление', 'Pārbaudīt atjauninājumu'),
    cancel: w.link('back', x('Back to the incident', 'К инциденту', 'Atpakaļ uz incidentu'), 'quiet'),
    note: x(
      'Anyone reads it without signing in. Name no organization and no person, and do not call an unknown outcome settled.',
      'Его читает кто угодно, без входа. Не называйте ни организаций, ни людей и не объявляйте неизвестный исход установленным.',
      'To lasa ikviens bez pierakstīšanās. Nenosauciet nevienu organizāciju un nevienu cilvēku un nesauciet nezināmu iznākumu par noskaidrotu.',
    ),
    fields: [
      {
        name: 'state',
        label: x('State shown to the public', 'Состояние для публики', 'Publiski rādītais stāvoklis'),
        value: 'contained',
        options: [
          ['investigating', x('Investigating', 'Выясняем причину', 'Noskaidrojam cēloni')],
          ['contained', x('Contained, not closed', 'Локализовано, не закрыто', 'Ierobežots, nav slēgts')],
          ['closed', x('Closed', 'Закрыто', 'Slēgts')],
        ],
      },
      { name: 'text', label: x('Text of the update', 'Текст обновления', 'Atjauninājuma teksts'), area: true, required: true, value: publicDraft },
      { name: 'next', label: x('Next update by', 'Следующее обновление до', 'Nākamais atjauninājums līdz'), value: t.dec(29, '14:40'), required: true, hint: x('At most 30 minutes from now while the incident is SEV1.', 'Не позже чем через 30 минут, пока инцидент имеет уровень SEV1.', 'Ne vēlāk kā pēc 30 minūtēm, kamēr incidents ir SEV1.') },
    ],
  });
  const noEntry = x(
    'Its console opens for its own people only; from here it needs a time-limited support grant.',
    'Её консоль открывается только её сотрудникам; отсюда нужен временный доступ поддержки.',
    'Tās konsole atveras tikai tās pašas cilvēkiem; no šejienes vajadzīga terminēta atbalsta piekļuve.',
  );
  // The state of the environment one minute after the primary database failed: the measures, then the place and the people.
  const measures: Block = {
    kind: 'meter',
    caption: x(
      'Measures of the environment as of 29 Dec 2026, 12:41 EET. Each row names its own period.',
      'Показатели среды по состоянию на 29 декабря 2026, 12:41 EET. У каждой строки свой период.',
      'Vides rādītāji, stāvoklis 2026. gada 29. decembrī 12:41 EET. Katrai rindai ir savs periods.',
    ),
    head: o.meterHead,
    rows: [
      {
        name: x('Error budget', 'Бюджет ошибок', 'Kļūdu budžets'),
        note: x('Unavailable time in the last 30 days', 'Время недоступности за последние 30 дней', 'Nepieejamības laiks pēdējās 30 dienās'),
        value: x('4\u00a0min 10\u00a0s used', 'Израсходовано 4\u00a0мин 10\u00a0с', 'Izlietotas 4\u00a0min 10\u00a0s'),
        limit: x('21\u00a0min 36\u00a0s', '21\u00a0мин 36\u00a0с', '21\u00a0min 36\u00a0s'),
        share: 0.19,
        basis: o.basis.fact,
      },
      {
        name: x('Age of the last backup', 'Возраст последней резервной копии', 'Pēdējās rezerves kopijas vecums'),
        note: x('Taken at 03:00 EET; its daily check passed at 03:40 EET', 'Снята в 03:00 EET; ежедневная проверка пройдена в 03:40 EET', 'Uzņemta 03:00 EET; ikdienas pārbaude izturēta 03:40 EET'),
        value: x('9\u00a0h 41\u00a0min', '9\u00a0ч 41\u00a0мин', '9\u00a0h 41\u00a0min'),
        limit: x('24\u00a0h', '24\u00a0ч', '24\u00a0h'),
        share: 0.4,
        basis: o.basis.fact,
      },
      {
        name: x('Load of the database', 'Загрузка базы данных', 'Datubāzes noslodze'),
        note: x('The primary does not answer, so it cannot be read', 'Основная база не отвечает, поэтому прочитать нельзя', 'Primārā datubāze neatbild, tāpēc nolasīt nevar'),
        value: t.unknown,
        limit: x('80% of connections', '80% соединений', '80% savienojumu'),
        basis: o.basis.none,
      },
      {
        name: x('Load of the workers', 'Загрузка обработчиков', 'Apstrādātāju noslodze'),
        note: x('Busy share in the last 5 minutes', 'Доля занятых за последние 5 минут', 'Aizņemto daļa pēdējās 5 minūtēs'),
        value: '35%',
        limit: '80%',
        share: 0.44,
        basis: o.basis.fact,
      },
    ],
  };
  // What the switch rests on. These are the values the partial state names: when the lag does not load, neither it nor anything computed from it is shown.
  const standbyFacts: Block = {
    kind: 'facts',
    rows: [
      [x('Standby', 'Резерв', 'Rezerve'), standby],
      [
        x(`Replication lag to ${OPS_IDS.regionStandby}`, `Отставание репликации в ${OPS_IDS.regionStandby}`, `Replikācijas aizkave uz ${OPS_IDS.regionStandby}`),
        [
          {
            text: x('45\u00a0s', '45\u00a0с', '45\u00a0s'),
            tone: 'open',
            note: x('Estimate, from the last position the standby received at 12:40:10 EET', 'Оценка по последней позиции, полученной резервом в 12:40:10 EET', 'Aplēse pēc pēdējās pozīcijas, ko rezerve saņēma 12:40:10 EET'),
            part: true,
          },
          x('Limit: 5\u00a0min', 'Предел: 5\u00a0мин', 'Robeža: 5\u00a0min'),
        ],
      ],
      [x('Ready to take over', 'Готов принять нагрузку', 'Gatava pārņemt'), { text: x('Yes: the lag is under its limit', 'Да: отставание меньше предела', 'Jā: aizkave ir mazāka par robežu'), tone: 'held', part: true }],
      [x('Possible loss on a switch', 'Возможная потеря при переключении', 'Iespējamais zudums pārslēdzot'), { text: x('About 45 seconds of confirmed writes', 'Около 45 секунд подтверждённых изменений', 'Aptuveni 45 sekundes apstiprinātu izmaiņu'), tone: 'open', part: true }],
    ],
  };
  const place: Block = {
    kind: 'facts',
    rows: [
      [t.installation, x('Managed cloud, run by its cloud operator', 'Управляемое облако, его ведёт оператор облака', 'Pārvaldīts mākonis, to uztur mākoņa operators')],
      [x('Region', 'Регион', 'Reģions'), [region, x('primary, not answering', 'основной, не отвечает', 'primārais, neatbild')]],
      [label.affected, affected],
      [label.version, VERSION.now],
      [x('On duty', 'На дежурстве', 'Dežūrā'), STAFF.cloud],
      [x('Backup on duty', 'Резервный дежурный', 'Rezerves dežurants'), STAFF.dutyBackup],
      [x('Next handover', 'Следующая передача дежурства', 'Nākamā dežūras nodošana'), [o.at.handover, x('in 20\u00a0h 19\u00a0min', 'через 20\u00a0ч 19\u00a0мин', 'pēc 20\u00a0h 19\u00a0min')]],
    ],
  };
  const statusHead = {
    title,
    lead: x(
      `The primary database in ${OPS_IDS.region} stopped answering on 29 Dec 2026 at 12:40 EET. New writes fail until the standby takes over.`,
      `Основная база данных в ${OPS_IDS.region} перестала отвечать 29 декабря 2026 в 12:40 EET. Новые изменяющие действия не проходят, пока нагрузку не примет резерв.`,
      `Primārā datubāze reģionā ${OPS_IDS.region} pārstāja atbildēt 2026. gada 29. decembrī 12:40 EET. Jauna rakstīšana neizdodas, līdz slodzi pārņem rezerve.`,
    ),
    marks: [
      [x('Primary database', 'Основная база данных', 'Primārā datubāze'), { text: x('Not answering', 'Не отвечает', 'Neatbild'), tone: 'alert' }],
      [x('Standby', 'Резерв', 'Rezerve'), { text: x('Ready', 'Готов', 'Gatava'), tone: 'held', part: true }],
      [x('Incident', 'Инцидент', 'Incidents'), sev1],
    ] as [string, Cell][],
    frame: cloud,
  };
  const statusBody: Block[] = [standbyFacts, measures, place, o.demo];
  // The copies of the managed cloud, whose environment this is.
  const kept = x('Second site', 'Вторая площадка', 'Otrā vieta');
  const passed = (text: string): Cell => ({ text, tone: 'held' });
  const backupsHead = {
    title: x('Backups', 'Резервные копии', 'Rezerves kopijas'),
    lead: x(
      'The newest copy was taken on 29 Dec 2026 at 03:00 EET and passed its daily check at 03:40 EET. A restore uses this copy and needs the right infra.manage.',
      'Последняя копия снята 29 декабря 2026 в 03:00 EET и прошла ежедневную проверку в 03:40 EET. Восстановление берёт именно её и требует права infra.manage.',
      'Jaunākā kopija uzņemta 2026. gada 29. decembrī 03:00 EET un izturēja ikdienas pārbaudi 03:40 EET. Atjaunošana izmanto tieši to un prasa tiesības infra.manage.',
    ),
    frame: cloud,
  };
  // paged: the question asked over the page keeps the table and leaves out its link.
  const backupsBody = (paged: boolean): Block[] => [
    {
      kind: 'table',
      caption: x(
        'The 7 newest copies, with ages at 14:10 EET on 29 Dec 2026. Copies are kept 30 days in a separate failure domain.',
        '7 последних копий, возраст на 14:10 EET 29 декабря 2026. Копии хранятся 30 дней в отдельном домене отказа.',
        '7 jaunākās kopijas, vecums 2026. gada 29. decembrī 14:10 EET. Kopijas glabā 30 dienas atsevišķā atteices domēnā.',
      ),
      head: [x('Taken', 'Снята', 'Uzņemta'), x('Kept where', 'Где хранится', 'Kur glabājas'), x('Daily check', 'Проверка', 'Pārbaude'), x('Age', 'Возраст', 'Vecums'), o.meterHead[3]],
      rows: [
        { cells: [o.at.backup, kept, passed(x('Passed at 03:40 EET', 'Пройдена в 03:40 EET', 'Izturēta 03:40 EET')), x('11\u00a0h 10\u00a0min', '11\u00a0ч 10\u00a0мин', '11\u00a0h 10\u00a0min'), o.basis.fact] },
        ...[1, 2, 3, 4, 5, 6].map((n) => ({ cells: [t.dec(29 - n, '03:00'), kept, passed(x('Passed', 'Пройдена', 'Izturēta')), x(`${n}\u00a0d 11\u00a0h`, `${n}\u00a0д 11\u00a0ч`, `${n}\u00a0d 11\u00a0h`), o.basis.fact] })),
      ],
      pager: { label: x('Pages', 'Страницы', 'Lapas'), said: x('Rows 1 to 7 of 30', 'Строки 1–7 из 30', '1.–7. rinda no 30'), next: paged ? { text: x('Next 7', 'Следующие 7', 'Nākamās 7'), href: w.state('backups') } : undefined },
    },
    {
      kind: 'facts',
      rows: [
        [t.installation, x('Managed cloud, run by its cloud operator', 'Управляемое облако, его ведёт оператор облака', 'Pārvaldīts mākonis, to uztur mākoņa operators')],
        [x('Who may restore', 'Кто может восстановить', 'Kas drīkst atjaunot'), [STAFF.cloud, x('cloud operator, with the right infra.manage', 'оператор облака, с правом infra.manage', 'mākoņa operatore, ar tiesībām infra.manage')]],
        [x('Restore on a clean host last rehearsed', 'Последняя репетиция восстановления на чистом хосте', 'Pēdējais atjaunošanas mēģinājums uz tīra resursdatora'), o.at.restoreDrill],
        [x('Switch of region last rehearsed', 'Последняя репетиция переключения региона', 'Pēdējais reģiona pārslēgšanas mēģinājums'), o.at.regionDrill],
      ],
    },
    o.demo,
  ];
  const states: Record<string, () => AppSpec> = {
    status: () => ({
      ...statusHead,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('About 45 seconds of confirmed writes may be lost', 'Может потеряться около 45 секунд подтверждённых изменений', 'Var zust aptuveni 45 sekundes apstiprinātu izmaiņu'),
          text: x(
            'That is the estimated lag of the standby. New writes fail while the primary is down, and the switch asks once more before anything changes.',
            'Такова оценка отставания резерва. Пока основная база недоступна, новые изменяющие действия не проходят, а перед переключением вас спросят ещё раз.',
            'Tāda ir rezerves aizkaves aplēse. Kamēr primārā datubāze nav pieejama, jauna rakstīšana neizdodas, un pirms pārslēgšanas jums pajautās vēlreiz.',
          ),
        },
      ],
      blocks: statusBody,
      actsAt: 'head',
      acts: {
        switch: { text: toStandby, kind: 'ink' },
        rollback: { text: rollBack, kind: 'ink' },
        backups: { text: x('Backups', 'Резервные копии', 'Rezerves kopijas'), kind: 'plain' },
        duty: { text: x('Duty', 'Дежурство', 'Dežūra'), kind: 'plain' },
        incidents: { text: x('Incidents', 'Инциденты', 'Incidenti'), kind: 'plain' },
        runbooks: { text: x('Working instructions', 'Рабочие инструкции', 'Darba instrukcijas'), kind: 'plain' },
      },
    }),
    'switch-confirm': () => ({
      ...statusHead,
      events: { lost: x('No answer came', 'Ответа не было', 'Atbildes nebija') },
      blocks: statusBody,
      dialog: {
        title: x(`Switch to the standby in ${OPS_IDS.regionStandby}?`, `Переключить на резерв в ${OPS_IDS.regionStandby}?`, `Pārslēgt uz rezervi reģionā ${OPS_IDS.regionStandby}?`),
        text: right,
        ends: [
          [label.affected, affected],
          [x('Incident', 'Инцидент', 'Incidents'), sev1],
          [
            x('Writes confirmed after 12:40:10 EET', 'Изменения, подтверждённые после 12:40:10 EET', 'Izmaiņas, kas apstiprinātas pēc 12:40:10 EET'),
            x('May be lost. Sending them again is blocked until reconciled', 'Могли потеряться. Повторная отправка заблокирована до сверки', 'Var būt zudušas. Atkārtota sūtīšana bloķēta līdz salīdzināšanai'),
          ],
          [
            x('New writes', 'Новые изменяющие действия', 'Jauna rakstīšana'),
            x(`Refused during the switch, then served from ${OPS_IDS.regionStandby}`, `Отклоняются во время переключения, затем их обслуживает ${OPS_IDS.regionStandby}`, `Pārslēgšanas laikā tiek noraidīta, pēc tam apkalpo ${OPS_IDS.regionStandby}`),
          ],
          t.keptEnd,
        ],
      },
      acts: {
        confirm: {
          text: x('Switch', 'Переключить', 'Pārslēgt'),
          kind: 'ink',
          says: x(
            `${OPS_IDS.regionStandby} serves from now on. The exact window of possible loss is stated at once.`,
            `С этого момента обслуживает ${OPS_IDS.regionStandby}. Точное окно возможной потери называется сразу.`,
            `No šī brīža apkalpo ${OPS_IDS.regionStandby}. Precīzs iespējamā zuduma logs tiek nosaukts uzreiz.`,
          ),
        },
        cancel: {
          text: x('Do not switch', 'Не переключать', 'Nepārslēgt'),
          focus: true,
          says: x('Nothing changes. New writes keep failing while the primary is down.', 'Ничего не меняется. Новые изменяющие действия не проходят, пока основная база недоступна.', 'Nekas nemainās. Jauna rakstīšana neizdodas, kamēr primārā datubāze nav pieejama.'),
        },
      },
    }),
    'switch-not-sent': () => ({
      title: toStandby,
      frame: cloud,
      top: [un.lost()],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Serving region', 'Обслуживающий регион', 'Apkalpojošais reģions'), { text: x('Not known: the switch may have begun', 'Неизвестно: переключение могло начаться', 'Nav zināms: pārslēgšana var būt sākusies'), tone: 'open' }],
            [label.affected, affected],
            [x('Incident', 'Инцидент', 'Incidents'), sev1],
            ...un.lostRows(w.pair),
          ],
        },
      ],
      acts: { confirm: { text: toStandby, kind: 'ink', says: un.resays }, withdraw: { ...un.undo, kind: 'quiet' } },
    }),
    'switch-withdrawn': () => ({
      ...un.undone(
        '12:44',
        x(`The switch had already run: ${OPS_IDS.regionStandby} has served since 12:43 EET.`, `Переключение уже прошло: с 12:43 EET обслуживает ${OPS_IDS.regionStandby}.`, `Pārslēgšana jau bija notikusi: kopš 12:43 EET apkalpo ${OPS_IDS.regionStandby}.`),
        x('A switch that has begun is not stopped halfway: it runs to its end, and the people on duty are told', 'Начатое переключение не прерывается на середине: оно доходит до конца, и дежурным об этом сообщают', 'Sākta pārslēgšana netiek pārtraukta pusceļā: tā tiek pabeigta, un dežurantiem par to paziņo'),
        STAFF.cloud,
      ),
      frame: cloud,
      acts: { back: { text: t.toEnvironment, kind: 'quiet' } },
    }),
    switched: () => ({
      title: x(`Switched to ${OPS_IDS.regionStandby}`, `Переключено на ${OPS_IDS.regionStandby}`, `Pārslēgts uz ${OPS_IDS.regionStandby}`),
      frame: cloud,
      lead: x(
        `${OPS_IDS.regionStandby} has served since 12:43 EET. A write confirmed in the window ${o.lossWindow} may be lost, so operations sent in it may not be sent again until they are reconciled.`,
        `${OPS_IDS.regionStandby} обслуживает с 12:43 EET. Изменение, подтверждённое в окне ${o.lossWindow}, могло потеряться, поэтому операции из этого окна нельзя отправлять повторно до сверки.`,
        `${OPS_IDS.regionStandby} apkalpo kopš 12:43 EET. Logā ${o.lossWindow} apstiprināta izmaiņa var būt zudusi, tāpēc šī loga operācijas nedrīkst sūtīt atkārtoti līdz salīdzināšanai.`,
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Each organization reconciles its own operations', 'Каждая организация сверяет свои операции', 'Katra organizācija salīdzina savas operācijas'),
          text: x(
            `${ORG.name} has 3 operations in the window; no other organization has any. Its operator starts the comparison, which only reads. ${noEntry}`,
            `У ${ORG.name} в окне 3 операции; у остальных организаций их нет. Сравнение запускает её оператор; оно только читает. ${noEntry}`,
            `${ORG.name} logā ir 3 operācijas; pārējām organizācijām to nav. Salīdzināšanu sāk tās operators; tā tikai lasa. ${noEntry}`,
          ),
        },
      ],
      actsAt: 'head',
      acts: { incident: openIncident, rollback: { text: rollBack, kind: 'ink' } },
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Suspended', 'Приостановлено', 'Apturēts'),
              status: { text: x('Until reconciled', 'До сверки', 'Līdz salīdzināšanai'), tone: 'alert' },
              rows: [
                [x('By the cloud', 'Облаком', 'Mākonis'), x('Sending again the operations of the window', 'Повторная отправка операций из окна', 'Loga operāciju atkārtota sūtīšana')],
                [
                  ORG.name,
                  x(
                    `Its own operator paused writes for ${t.both} at 12:44 EET`,
                    `Её оператор сам поставил паузу записи для ${t.both} в 12:44 EET`,
                    `Tās operators pats apturēja rakstīšanu darbībām ${t.both} 12:44 EET`,
                  ),
                ],
              ],
            },
            {
              title: t.working,
              status: t.goes,
              rows: [[x('Writes to every other action', 'Остальные изменяющие действия', 'Rakstīšana pārējām darbībām'), x(`Served from ${OPS_IDS.regionStandby}`, `Обслуживает ${OPS_IDS.regionStandby}`, `Apkalpo ${OPS_IDS.regionStandby}`)], ...t.kept],
            },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [label.affected, affected],
            [x('Serving region', 'Обслуживающий регион', 'Apkalpojošais reģions'), standby],
            [x('Switched', 'Переключено', 'Pārslēgts'), [o.at.switched, STAFF.cloud]],
            [x('Window of possible loss', 'Окно возможной потери', 'Iespējamā zuduma logs'), o.lossWindow],
            [label.version, VERSION.now],
          ],
        },
        o.demo,
      ],
    }),
    'rollback-confirm': () => ({
      ...statusHead,
      blocks: statusBody,
      dialog: {
        title: x(`Roll back to version ${VERSION.back}?`, `Откатить до версии ${VERSION.back}?`, `Atritināt līdz versijai ${VERSION.back}?`),
        text: x(
          `${VERSION.back} is the last version confirmed compatible. ${right}`,
          `${VERSION.back} — последняя версия с подтверждённой совместимостью. ${right}`,
          `${VERSION.back} ir pēdējā versija ar apstiprinātu saderību. ${right}`,
        ),
        ends: [
          [x(`Behavior added by ${VERSION.now}`, `Поведение, добавленное в ${VERSION.now}`, `Uzvedība, ko pievienoja ${VERSION.now}`), x('Undone: all traffic returns to the earlier version', 'Отменяется: весь трафик возвращается на прежнюю версию', 'Tiek atcelta: visa datplūsma atgriežas iepriekšējā versijā')],
          [x(`Data written by ${VERSION.now}`, `Данные, записанные версией ${VERSION.now}`, `Dati, ko ierakstīja ${VERSION.now}`), x('Kept: both versions read it', 'Сохраняются: их читают обе версии', 'Saglabājas: tos lasa abas versijas')],
          [x('Effects already accepted', 'Уже принятые эффекты', 'Jau pieņemtie efekti'), x('Kept, and reconciled after the rollback', 'Сохраняются и сверяются после отката', 'Saglabājas un tiek salīdzināti pēc atritināšanas')],
          [x('External commands', 'Внешние команды', 'Ārējās komandas'), x('None is sent again', 'Ни одна не отправляется повторно', 'Neviena netiek sūtīta atkārtoti')],
          [x('Region and backups', 'Регион и резервные копии', 'Reģions un rezerves kopijas'), x('Not touched', 'Не затрагиваются', 'Netiek skarti')],
        ],
      },
      acts: {
        confirm: {
          text: x('Roll back', 'Откатить', 'Atritināt'),
          kind: 'ink',
          says: x(
            `Traffic returns to ${VERSION.back}. Accepted effects are then reconciled, and nothing is sent to a service twice.`,
            `Трафик возвращается на ${VERSION.back}. Затем принятые эффекты сверяются, и ни одному сервису ничего не отправляется дважды.`,
            `Datplūsma atgriežas versijā ${VERSION.back}. Pēc tam pieņemtie efekti tiek salīdzināti, un nevienam pakalpojumam nekas netiek sūtīts divreiz.`,
          ),
        },
        cancel: {
          text: x(`Keep version ${VERSION.now}`, `Оставить версию ${VERSION.now}`, `Paturēt versiju ${VERSION.now}`),
          focus: true,
          says: x('Nothing changes. The present version keeps serving.', 'Ничего не меняется. Обслуживает текущая версия.', 'Nekas nemainās. Turpina apkalpot pašreizējā versija.'),
        },
      },
    }),
    'rolled-back': () => ({
      title: x(`Rolled back to version ${VERSION.back}`, `Выполнен откат до версии ${VERSION.back}`, `Atritināts līdz versijai ${VERSION.back}`),
      frame: cloud,
      lead: x(
        `All traffic is served by ${VERSION.back}, the last version confirmed compatible. Accepted effects are reconciled except for 1 operation, still unknown and blocked. No external command was sent again.`,
        `Весь трафик обслуживает ${VERSION.back} — последняя версия с подтверждённой совместимостью. Принятые эффекты сверены, кроме 1 операции: она всё ещё неизвестна и заблокирована. Ни одна внешняя команда не отправлена повторно.`,
        `Visu datplūsmu apkalpo ${VERSION.back}, pēdējā versija ar apstiprinātu saderību. Pieņemtie efekti ir salīdzināti, izņemot 1 operāciju: tā joprojām nav zināma un ir bloķēta. Neviena ārējā komanda nav nosūtīta atkārtoti.`,
      ),
      marks: [
        [label.version, { text: x(`${VERSION.back}, serving`, `${VERSION.back}, обслуживает`, `${VERSION.back}, apkalpo`), now: true }],
        [x('Accepted effects', 'Принятые эффекты', 'Pieņemtie efekti'), { text: x('Except 1, still unknown', 'Сверены, кроме 1 неизвестной', 'Salīdzināti, izņemot 1 nezināmu'), tone: 'open' }],
        [x('External commands', 'Внешние команды', 'Ārējās komandas'), { text: x('None repeated', 'Ни одна не повторена', 'Neviena nav atkārtota'), tone: 'held' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Version left', 'Оставленная версия', 'Pamestā versija'), VERSION.now],
            [x('Rolled back', 'Откат выполнен', 'Atritināts'), [o.at.now, STAFF.cloud]],
            [x(`Data written by ${VERSION.now}`, `Данные, записанные версией ${VERSION.now}`, `Dati, ko ierakstīja ${VERSION.now}`), x(`Kept: ${VERSION.back} reads it`, `Сохранены: ${VERSION.back} их читает`, `Saglabāti: ${VERSION.back} tos lasa`)],
            [x('How the effects were reconciled', 'Как сверены эффекты', 'Kā salīdzināti efekti'), x('Each accepted operation was read back from its source. The reading of 1 did not establish its outcome', 'Каждая принятая операция перечитана из своего источника. Исход 1 чтение не установило', 'Katra pieņemtā operācija nolasīta no sava avota. Vienai nolasījums iznākumu nenoteica')],
            [x('Next attempt at the new version', 'Следующая попытка новой версии', 'Nākamais jaunās versijas mēģinājums'), x('A decision of its own, after the cause is known', 'Отдельное решение, когда станет известна причина', 'Atsevišķs lēmums, kad būs zināms cēlonis')],
          ],
        },
      ],
      acts: { status: { text: t.toEnvironment, kind: 'quiet' } },
    }),
    'provider-failing': () => ({
      title: x('A provider is failing', 'Сбой у провайдера', 'Sniedzēja kļūme'),
      frame: cloud,
      lead: x(
        'As of 14:09 EET the mail provider is deferring messages. The identity provider, the key service and storage answer.',
        'По состоянию на 14:09 EET почтовый провайдер откладывает письма. Провайдер идентификации, служба ключей и хранилище отвечают.',
        'Stāvoklis 14:09 EET: pasta sniedzējs aizkavē vēstules. Identitātes sniedzējs, atslēgu serviss un krātuve atbild.',
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Recorded in the open incident', 'Занесено в открытый инцидент', 'Ierakstīts atvērtajā incidentā'),
          text: x(
            `This failure stands as its own entry of 13:58 EET in the internal log of ${OPS_IDS.incident}. Deferred mail is retried, so nothing is sent by hand.`,
            `Этот сбой занесён отдельной строкой от 13:58 EET во внутренний журнал ${OPS_IDS.incident}. Отложенные письма отправляются повторно, вручную ничего отправлять не нужно.`,
            `Šī kļūme ir atsevišķs 13:58 EET ieraksts incidenta ${OPS_IDS.incident} iekšējā žurnālā. Aizkavētās vēstules tiek sūtītas vēlreiz, tāpēc ar roku nekas nav jāsūta.`,
          ),
        },
      ],
      actsAt: 'head',
      acts: { incident: openIncident },
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Mail', 'Почта', 'Pasts'),
              status: { text: x('Deferring messages', 'Откладывает письма', 'Aizkavē vēstules'), tone: 'alert' },
              rows: [
                [x('Since', 'Начало', 'Sākums'), [t.dec(29, '13:58'), x('11 min before this reading', 'за 11 мин до этого замера', '11 min pirms šī nolasījuma')]],
                [x('What waits', 'Что ждёт', 'Kas gaida'), x('Email notices. Each is retried until it no longer matters', 'Уведомления по почте. Каждое отправляется повторно, пока оно ещё имеет смысл', 'E-pasta paziņojumi. Katrs tiek sūtīts atkārtoti, kamēr tam vēl ir jēga')],
                [x('What still reaches people', 'Что всё же доходит до людей', 'Kas joprojām sasniedz cilvēkus'), x('Notices after sign-in, the public status page and the text channel of duty', 'Уведомления после входа, публичная страница состояния и текстовый канал дежурных', 'Paziņojumi pēc pierakstīšanās, publiskā statusa lapa un dežurantu teksta kanāls')],
              ],
            },
            {
              title: x('Identity provider (IdP)', 'Провайдер идентификации (IdP)', 'Identitātes sniedzējs (IdP)'),
              status: answering,
              rows: [
                [label.used, x('Sign-in of staff and members', 'Вход сотрудников и участников', 'Darbinieku un dalībnieku pierakstīšanās')],
                [label.ifDown, x('Nobody new signs in; open sessions go on until they end', 'Новых входов нет; открытые сеансы работают до своего конца', 'Jaunu pierakstīšanos nav; atvērtās sesijas darbojas līdz beigām')],
              ],
            },
            {
              title: x('Key service (KMS)', 'Служба ключей (KMS)', 'Atslēgu serviss (KMS)'),
              status: answering,
              rows: [
                [label.used, x('Signing receipts and reading secrets by reference', 'Подпись квитанций и чтение секретов по ссылке', 'Kvīšu parakstīšana un noslēpumu lasīšana pēc atsauces')],
                [label.ifDown, x('No new receipt is signed; issued receipts stay verifiable', 'Новые квитанции не подписываются; выданные остаются проверяемыми', 'Jaunas kvītis netiek parakstītas; izsniegtās paliek pārbaudāmas')],
              ],
            },
            {
              title: x('Storage', 'Хранилище', 'Krātuve'),
              status: answering,
              rows: [
                [label.used, x('Backups, the archive of events and export files', 'Резервные копии, архив событий и файлы выгрузок', 'Rezerves kopijas, notikumu arhīvs un eksporta faili')],
                [label.ifDown, x('Exports and backups wait; operations go on', 'Выгрузки и копии ждут; операции продолжаются', 'Eksporti un kopijas gaida; operācijas turpinās')],
              ],
            },
          ],
        },
      ],
    }),
    backups: () => ({
      ...backupsHead,
      blocks: backupsBody(true),
      actsAt: 'head',
      acts: { restore: { text: x('Restore the newest copy', 'Восстановить новейшую копию', 'Atjaunot jaunāko kopiju'), kind: 'ink' }, back: { text: t.toEnvironment, kind: 'quiet' } },
    }),
    'restore-confirm': () => ({
      ...backupsHead,
      blocks: backupsBody(false),
      dialog: {
        title: x('Restore from the copy of 29 Dec 2026, 03:00 EET?', 'Восстановить из копии от 29 декабря 2026, 03:00 EET?', 'Atjaunot no 2026. gada 29. decembra 03:00 EET kopijas?'),
        text: x(
          `The copy and the archived log bring the installation back to its last archived position. ${right}`,
          `Копия и архив журнала возвращают установку к последней архивной позиции. ${right}`,
          `Kopija un arhivētais žurnāls atgriež instalāciju pēdējā arhivētajā pozīcijā. ${right}`,
        ),
        ends: [
          [x('Window of possible loss', 'Окно возможной потери', 'Iespējamā zuduma logs'), x(`${o.lossWindow}: what was confirmed after the last archived position`, `${o.lossWindow}: то, что подтверждено после последней архивной позиции`, `${o.lossWindow}: tas, kas apstiprināts pēc pēdējās arhivētās pozīcijas`)],
          [windowOps, blocked],
          [x('The present data', 'Текущие данные', 'Pašreizējie dati'), x(`Replaced. The archived log replays what was written since 03:00 EET, at ${OPS_IDS.regionStandby} since 12:43 EET too`, `Заменяются. Архив журнала повторяет всё записанное с 03:00 EET, в том числе в ${OPS_IDS.regionStandby} с 12:43 EET`, `Tiek aizstāti. Arhivētais žurnāls atkārto visu kopš 03:00 EET ierakstīto, arī reģionā ${OPS_IDS.regionStandby} kopš 12:43 EET`)],
          [x('Writes', 'Изменяющие действия', 'Rakstīšana'), x('Refused while the restore runs', 'Отклоняются, пока идёт восстановление', 'Tiek noraidīta, kamēr notiek atjaunošana')],
          [x('Issued receipts', 'Выданные квитанции', 'Izsniegtās kvītis'), x('Stay verifiable offline the whole time', 'Всё это время проверяются автономно', 'Visu šo laiku pārbaudāmas bezsaistē')],
        ],
      },
      acts: {
        confirm: {
          text: x('Restore', 'Восстановить', 'Atjaunot'),
          kind: 'ink',
          says: x('The restore starts. Recovery then lists the operations of the window and reconciles them.', 'Восстановление начинается. Затем в восстановлении перечисляются операции из окна и идёт их сверка.', 'Atjaunošana sākas. Pēc tam atkopšanā tiek uzskaitītas loga operācijas un notiek to salīdzināšana.'),
        },
        cancel: {
          text: x('Do not restore', 'Не восстанавливать', 'Neatjaunot'),
          focus: true,
          says: x('Nothing changes. The present data and every copy stay as they are.', 'Ничего не меняется. Текущие данные и все копии остаются как есть.', 'Nekas nemainās. Pašreizējie dati un visas kopijas paliek, kā ir.'),
        },
      },
    }),
    duty: () => ({
      title: x('Duty', 'Дежурство', 'Dežūra'),
      frame: cloud,
      lead: x(
        `${STAFF.cloud} is on duty until the handover on ${o.at.handover}, in 18\u00a0h 50\u00a0min. ${STAFF.dutyBackup} is the backup. Both are written to from this page; nobody is called by voice.`,
        `${STAFF.cloud} дежурит до передачи ${o.at.handover}, это через 18\u00a0ч 50\u00a0мин. Резервный дежурный: ${STAFF.dutyBackup}. Обоим пишут с этой страницы; голосом никого не вызывают.`,
        `${STAFF.cloud} dežurē līdz nodošanai ${o.at.handover}, pēc 18\u00a0h 50\u00a0min. Rezerves dežurants: ${STAFF.dutyBackup}. Abiem raksta no šīs lapas; ar balsi nevienu neizsauc.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('On duty now', 'Дежурит сейчас', 'Dežurē tagad'), [STAFF.cloud, x('answered the test message of 29 Dec 2026, 09:00 EET', 'ответила на проверочное сообщение 29 декабря 2026 в 09:00 EET', 'atbildēja uz pārbaudes ziņu 2026. gada 29. decembrī 09:00 EET')]],
            [x('Backup', 'Резервный дежурный', 'Rezerves dežurants'), [STAFF.dutyBackup, x('told when half of a target passes with no answer', 'получает сообщение, если за половину срока ответа нет', 'saņem ziņu, ja pusē termiņa atbildes nav')]],
            [x('Next handover', 'Следующая передача', 'Nākamā nodošana'), [o.at.handover, x('in 18\u00a0h 50\u00a0min', 'через 18\u00a0ч 50\u00a0мин', 'pēc 18\u00a0h 50\u00a0min')]],
            [x('Open incident', 'Открытый инцидент', 'Atvērts incidents'), sev1],
          ],
        },
        {
          kind: 'table',
          caption: x(
            'Severities and their targets. These are internal targets of the managed cloud and no public promise.',
            'Уровни критичности и их цели. Это внутренние цели управляемого облака, а не публичное обещание.',
            'Kritiskuma līmeņi un to mērķi. Tie ir pārvaldītā mākoņa iekšējie mērķi, nevis publisks solījums.',
          ),
          head: [x('Severity', 'Критичность', 'Kritiskums'), x('What counts', 'Что сюда входит', 'Kas te ietilpst'), x('Answer within', 'Реакция за', 'Reakcija'), x('Updates', 'Обновления', 'Atjauninājumi')],
          rows: [
            {
              cells: [
                'SEV1',
                x('Loss of data, an authority error, an extra effect, or nothing available', 'Потеря данных, ошибка полномочий, лишний эффект или общая недоступность', 'Datu zudums, pilnvaru kļūda, lieks efekts vai vispārēja nepieejamība'),
                x('15\u00a0min', '15\u00a0мин', '15\u00a0min'),
                { text: x('Every 30\u00a0min', 'Каждые 30\u00a0мин', 'Ik pēc 30\u00a0min'), note: x('First notice within 30 min; a review within five working days', 'Первое сообщение за 30 мин; разбор в течение пяти рабочих дней', 'Pirmais paziņojums 30 min laikā; izvērtējums piecās darba dienās') },
              ],
            },
            { cells: ['SEV2', x('Partly degraded', 'Частичная деградация', 'Daļēji traucēts'), x('1\u00a0h', '1\u00a0ч', '1\u00a0h'), x('Every 2\u00a0h', 'Каждые 2\u00a0ч', 'Ik pēc 2\u00a0h')] },
            { cells: ['SEV3', x('An ordinary case', 'Обычное обращение', 'Parasts gadījums'), x('One working day', 'Один рабочий день', 'Viena darba diena'), x('In the case itself', 'В самом обращении', 'Pašā pieteikumā')] },
          ],
        },
        { kind: 'head', text: x('Handover log', 'Журнал передачи дежурства', 'Dežūras nodošanas žurnāls') },
        {
          kind: 'history',
          items: [
            { time: t.dec(29, '09:00'), who: STAFF.dutyBackup, what: x(`Handed over to ${STAFF.cloud}. Nothing was open.`, `Передал дежурство: ${STAFF.cloud}. Открытых инцидентов не было.`, `Nodeva dežūru: ${STAFF.cloud}. Atvērtu incidentu nebija.`) },
            { time: t.dec(28, '09:00'), who: STAFF.cloud, what: x(`Handed over to ${STAFF.dutyBackup}. Nothing was open.`, `Передала дежурство: ${STAFF.dutyBackup}. Открытых инцидентов не было.`, `Nodeva dežūru: ${STAFF.dutyBackup}. Atvērtu incidentu nebija.`) },
            { time: t.dec(27, '09:00'), who: STAFF.dutyBackup, what: x(`Handed over to ${STAFF.cloud}. One note: the restore drill of 12 Dec 2026 is on file.`, `Передал дежурство: ${STAFF.cloud}. Одна заметка: учебное восстановление от 12 декабря 2026 оформлено.`, `Nodeva dežūru: ${STAFF.cloud}. Viena piezīme: 2026. gada 12. decembra atjaunošanas mācības ir noformētas.`) },
          ],
        },
      ],
      actsAt: 'head',
      acts: { write: { text: x('Write to duty', 'Написать дежурным', 'Rakstīt dežurantiem'), kind: 'primary' }, back: { text: t.toEnvironment, kind: 'quiet' } },
    }),
    'duty-message': () => ({
      title: x('Write to duty', 'Сообщение дежурным', 'Ziņa dežurantiem'),
      crumb: x('Duty', 'Дежурство', 'Dežūra'),
      frame: cloud,
      lead: x(
        'The message goes to the duty channel as text and is kept in the internal log of the open incident.',
        'Сообщение уходит в канал дежурных текстом и сохраняется во внутреннем журнале открытого инцидента.',
        'Ziņa aiziet uz dežurantu kanālu kā teksts un tiek saglabāta atvērtā incidenta iekšējā žurnālā.',
      ),
      blocks: [
        {
          kind: 'form',
          action: w.to('send'),
          submit: x('Send the message', 'Отправить сообщение', 'Nosūtīt ziņu'),
          cancel: w.link('back', state === 'duty-message-not-sent' ? x('Back to duty', 'К дежурству', 'Atpakaļ uz dežūru') : x('Cancel', 'Отменить', 'Atcelt'), 'quiet'),
          fields: [
            {
              name: 'to',
              label: x('To', 'Кому', 'Kam'),
              value: 'backup',
              required: true,
              choices: [
                ['backup', STAFF.dutyBackup, x('Backup on duty.', 'Резервный дежурный.', 'Rezerves dežurants.')],
                ['all', x('Everyone in the duty channel', 'Все в канале дежурных', 'Visi dežurantu kanālā'), x('The backup and the support of the cloud.', 'Резервный дежурный и поддержка облака.', 'Rezerves dežurants un mākoņa atbalsts.')],
              ],
            },
            {
              name: 'text',
              label: x('Message', 'Сообщение', 'Ziņa'),
              area: true,
              required: true,
              value: x(
                `${OPS_IDS.incident}: please watch the mail provider while I write the public update due by 14:35 EET.`,
                `${OPS_IDS.incident}: проследите, пожалуйста, за почтовым провайдером, пока я пишу публичное обновление к 14:35 EET.`,
                `${OPS_IDS.incident}: lūdzu, pieskatiet pasta sniedzēju, kamēr rakstu publisko atjauninājumu līdz 14:35 EET.`,
              ),
              hint: x('No order data and no personal data: the channel is read by everybody on duty.', 'Без данных заказов и персональных данных: канал читают все дежурные.', 'Bez pasūtījumu un personas datiem: kanālu lasa visi dežuranti.'),
            },
          ],
        },
      ],
      events: { lost: x('No answer came', 'Ответа не было', 'Atbildes nebija') },
    }),
    'duty-message-not-sent': () => ({
      ...states['duty-message'](),
      events: undefined,
      top: notSent(locale, w.pair),
    }),
    'duty-message-sent': () => ({
      title: x(`Sent to ${STAFF.dutyBackup}`, `Отправлено: ${STAFF.dutyBackup}`, `Nosūtīts: ${STAFF.dutyBackup}`),
      crumb: x('Duty', 'Дежурство', 'Dežūra'),
      frame: cloud,
      lead: x(
        'The message is in the duty channel. Whether it was read is shown here and is never assumed.',
        'Сообщение в канале дежурных. Прочитано ли оно, показано здесь и никогда не предполагается.',
        'Ziņa ir dežurantu kanālā. Vai tā ir izlasīta, redzams šeit un nekad netiek pieņemts.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('To', 'Кому', 'Kam'), [STAFF.dutyBackup, x('backup on duty', 'резервный дежурный', 'rezerves dežurants')]],
            [x('Sent', 'Отправлено', 'Nosūtīts'), o.at.now],
            [x('Delivered to the channel', 'Доставлено в канал', 'Piegādāts kanālā'), { text: x('Yes', 'Да', 'Jā'), tone: 'held' }],
            [x('Read', 'Прочитано', 'Izlasīts'), { text: x('Not yet', 'Ещё нет', 'Vēl nav'), tone: 'open' }],
            [x('If it stays unread', 'Если останется непрочитанным', 'Ja paliek neizlasīta'), x('It is shown to you again on this page; nothing is escalated by itself for a message', 'Оно снова показывается вам на этой странице; само по себе сообщение никуда не эскалируется', 'Tā jums atkal tiek parādīta šajā lapā; pati ziņa nekur netiek eskalēta')],
            [x('Kept in', 'Где хранится', 'Kur glabājas'), x(`The internal log of ${OPS_IDS.incident}`, `Внутренний журнал ${OPS_IDS.incident}`, `Incidenta ${OPS_IDS.incident} iekšējais žurnāls`)],
          ],
        },
      ],
      acts: { back: { text: x('Back to duty', 'К дежурству', 'Atpakaļ uz dežūru'), kind: 'quiet' } },
    }),
    incidents: () => ({
      title: x('Incidents', 'Инциденты', 'Incidenti'),
      frame: cloud,
      lead: x(
        'As of 29 Dec 2026, 14:10 EET one incident is open, for 1\u00a0h 29\u00a0min, and one is closed.',
        'По состоянию на 29 декабря 2026, 14:10 EET один инцидент открыт, уже 1\u00a0ч 29\u00a0мин, и один закрыт.',
        'Stāvoklis 2026. gada 29. decembrī 14:10 EET: viens incidents ir atvērts jau 1\u00a0h 29\u00a0min, un viens ir slēgts.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('Incidents of this installation, open first', 'Инциденты этой установки, сначала открытые', 'Šīs instalācijas incidenti, vispirms atvērtie'),
          head: [x('Incident', 'Инцидент', 'Incidents'), x('Severity', 'Критичность', 'Kritiskums'), label.affected, x('Leads', 'Ведёт', 'Vada')],
          rows: [
            {
              cells: [
                { text: OPS_IDS.incident, code: true, href: w.to('open'), note: x('Open since 29 Dec 2026, 12:41 EET', 'Открыт с 29 декабря 2026, 12:41 EET', 'Atvērts kopš 2026. gada 29. decembra 12:41 EET') },
                plain(o.sev.sev1),
                { text: x(`${inRegion} of ${CLOUD_ORGS.length} organizations`, `${inRegion} из ${CLOUD_ORGS.length} организаций`, `${inRegion} no ${CLOUD_ORGS.length} organizācijām`), note: x(`${OPS_IDS.region}, both environments`, `${OPS_IDS.region}, обе среды`, `${OPS_IDS.region}, abas vides`) },
                STAFF.cloud,
              ],
            },
            {
              cells: [
                { text: OPS_IDS.incidentOld, code: true, note: x('Closed on 3 Dec 2026', 'Закрыт 3 декабря 2026', 'Slēgts 2026. gada 3. decembrī') },
                plain(o.sev.sev3),
                { text: x(`1 of ${CLOUD_ORGS.length} organizations`, `1 из ${CLOUD_ORGS.length} организаций`, `1 no ${CLOUD_ORGS.length} organizācijām`), note: x('Email notices were late', 'Уведомления по почте опаздывали', 'E-pasta paziņojumi kavējās') },
                STAFF.dutyBackup,
              ],
            },
          ],
        },
      ],
      acts: { back: { text: t.toEnvironment, kind: 'quiet' } },
    }),
    incident: () => ({
      title: x(`${OPS_IDS.incident}: database failure in ${OPS_IDS.region}`, `${OPS_IDS.incident}: отказ базы данных в ${OPS_IDS.region}`, `${OPS_IDS.incident}: datubāzes atteice reģionā ${OPS_IDS.region}`),
      crumb: x('Incidents', 'Инциденты', 'Incidenti'),
      frame: cloud,
      lead: x(
        `The primary database failed on 29 Dec 2026 at 12:40 EET; ${OPS_IDS.regionStandby} serves since 12:43 EET. 1 operation sent in the window ${o.lossWindow} is still unknown and blocked.`,
        `Основная база данных отказала 29 декабря 2026 в 12:40 EET; с 12:43 EET обслуживает ${OPS_IDS.regionStandby}. 1 операция, отправленная в окне ${o.lossWindow}, всё ещё неизвестна и заблокирована.`,
        `Primārā datubāze atteica 2026. gada 29. decembrī 12:40 EET; kopš 12:43 EET apkalpo ${OPS_IDS.regionStandby}. 1 operācija, kas nosūtīta logā ${o.lossWindow}, joprojām nav zināma un ir bloķēta.`,
      ),
      marks: [
        [x('Severity', 'Критичность', 'Kritiskums'), plain(o.sev.sev1)],
        [x('State', 'Состояние', 'Stāvoklis'), { text: x('Open for 1\u00a0h 29\u00a0min', 'Открыт 1\u00a0ч 29\u00a0мин', 'Atvērts 1\u00a0h 29\u00a0min'), tone: 'alert' }],
        [x('Leads', 'Ведёт', 'Vada'), STAFF.cloud],
        [x('Next public update', 'Следующее публичное обновление', 'Nākamais publiskais atjauninājums'), { text: x('Due by 14:35 EET', 'До 14:35 EET', 'Līdz 14:35 EET'), tone: 'open' }],
      ],
      actsAt: 'head',
      acts: {
        'public-update': { text: x('Write the public update', 'Написать обновление', 'Rakstīt publisko atjauninājumu'), kind: 'primary' },
        'public-status': { text: x('Public status page', 'Публичная страница', 'Publiskā statusa lapa'), kind: 'plain' },
        duty: { text: x('Duty', 'Дежурство', 'Dežūra'), kind: 'plain' },
      },
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Suspended now', 'Приостановлено сейчас', 'Pašlaik apturēts'),
              status: { text: x(`At 1 of ${inRegion} organizations`, `В 1 из ${inRegion} организаций`, `1 no ${inRegion} organizācijām`), tone: 'alert' },
              rows: [
                [
                  x('By the cloud', 'Облаком', 'Mākonis'),
                  x(
                    'Sending again the 1 operation whose outcome is unknown. The other 2 were settled at 13:25 EET.',
                    'Повторная отправка 1 операции с неизвестным исходом. Исход остальных 2 установлен в 13:25 EET.',
                    'Atkārtota sūtīšana 1 operācijai ar nezināmu iznākumu. Pārējās 2 noskaidrotas 13:25 EET.',
                  ),
                ],
                ...here.map((org): [string, Cell | Cell[]] =>
                  org.name === ORG.name
                    ? [
                        org.name,
                        [
                          { text: x(`Writes to ${t.both} were paused 12:44 to 13:30 EET, by its own operator`, `Запись для ${t.both} была на паузе с 12:44 до 13:30 EET, её ставил оператор организации`, `Rakstīšana darbībām ${t.both} bija apturēta 12:44–13:30 EET, to darīja tās operators`), tone: 'over' },
                          { text: x('Recovery: 2 of 3 operations settled, 1 unknown and blocked', 'Сверка: исход 2 из 3 операций установлен, 1 неизвестна и заблокирована', 'Atkopšana: 2 no 3 operācijām noskaidrotas, 1 nav zināma un ir bloķēta'), tone: 'open' },
                          noEntry,
                        ],
                      ]
                    : [
                        org.name,
                        org.state === 'suspended'
                          ? x('Its organization was suspended before the incident, which changed nothing for it', 'Организация была приостановлена ещё до инцидента; он для неё ничего не изменил', 'Organizācija bija apturēta jau pirms incidenta; tas tai neko nemainīja')
                          : x('Nothing suspended', 'Ничего не приостановлено', 'Nekas nav apturēts'),
                      ],
                ),
              ],
            },
            {
              title: t.working,
              status: t.goes,
              rows: [[x('Writes to every other action', 'Остальные изменяющие действия', 'Rakstīšana pārējām darbībām'), x(`Served from ${OPS_IDS.regionStandby}`, `Обслуживает ${OPS_IDS.regionStandby}`, `Apkalpo ${OPS_IDS.regionStandby}`)], ...t.kept],
            },
          ],
        },
        { kind: 'head', text: x('Public status', 'Публичный статус', 'Publiskais statuss') },
        {
          kind: 'facts',
          rows: [
            [x('Published now', 'Опубликовано сейчас', 'Pašlaik publicēts'), publicNow],
            [x('Published', 'Когда опубликовано', 'Publicēts'), [t.dec(29, '14:05'), x('the third update', 'третье обновление', 'trešais atjauninājums')]],
            [x('Who reads it', 'Кто это читает', 'Kas to lasa'), x('Anyone, without signing in. It names no organization and no person.', 'Кто угодно, без входа. В нём не названа ни одна организация и ни один человек.', 'Ikviens, bez pierakstīšanās. Tajā nav nosaukta neviena organizācija un neviens cilvēks.')],
          ],
        },
        { kind: 'head', text: x('Internal log', 'Внутренний журнал', 'Iekšējais žurnāls') },
        {
          kind: 'text',
          text: x(
            'Read by the duty people and the support of the cloud. Nothing in it is published. All times are 29 Dec 2026, newest first.',
            'Его читают дежурные и поддержка облака. Отсюда ничего не публикуется. Всё время указано за 29 декабря 2026, сначала новое.',
            'To lasa mākoņa dežuranti un atbalsts. No tā nekas netiek publicēts. Visi laiki ir 2026. gada 29. decembrī, jaunākais vispirms.',
          ),
        },
        {
          kind: 'facts',
          fold: x('Open the log: 10 entries', 'Открыть журнал: 10 записей', 'Atvērt žurnālu: 10 ieraksti'),
          rows: [
            ['14:05 EET', [x('Published the third public update: 1 operation still unknown and blocked, email notices delayed.', 'Опубликовала третье публичное обновление: 1 операция всё ещё неизвестна и заблокирована, уведомления по почте задерживаются.', 'Publicēja trešo publisko atjauninājumu: 1 operācija joprojām nav zināma un ir bloķēta, e-pasta paziņojumi kavējas.'), STAFF.cloud]],
            ['13:58 EET', [x('The mail provider began deferring messages. Kept here as its own entry; each email notice is retried.', 'Почтовый провайдер начал откладывать письма. Занесено сюда отдельной строкой; каждое уведомление по почте отправляется повторно.', 'Pasta sniedzējs sāka aizkavēt vēstules. Šeit glabāts kā atsevišķs ieraksts; katrs e-pasta paziņojums tiek sūtīts atkārtoti.'), monitoring]],
            ['13:35 EET', [x('Published the second public update: 2 of the 3 operations of the window are settled, 1 stays blocked, writes run since 13:30 EET. Next by 14:05 EET.', 'Опубликовала второе публичное обновление: исход 2 из 3 операций окна установлен, 1 остаётся заблокированной, запись включена с 13:30 EET. Следующее до 14:05 EET.', 'Publicēja otro publisko atjauninājumu: 2 no 3 loga operācijām ir noskaidrotas, 1 paliek bloķēta, rakstīšana ieslēgta kopš 13:30 EET. Nākamais līdz 14:05 EET.'), STAFF.cloud]],
            ['13:30 EET', [x(`Resumed writes for ${t.both}. The unknown operation stays blocked.`, `Сняла паузу записи для ${t.both}. Операция с неизвестным исходом остаётся заблокированной.`, `Atsāka rakstīšanu darbībām ${t.both}. Operācija ar nezināmu iznākumu paliek bloķēta.`), x(`${STAFF.operator}, operator of ${ORG.name}`, `${STAFF.operator}, оператор ${ORG.name}`, `${STAFF.operator}, ${ORG.name} operatore`)]],
            ['13:25 EET', [x(`The reconciliation ended. Of the 3 operations sent in the window, all at ${ORG.name}, 2 are settled. 1 operation is still unknown and blocked: it is not sent again until its outcome is established.`, `Сверка закончилась. Из 3 операций, отправленных в окне (все у ${ORG.name}), исход 2 установлен. 1 операция всё ещё неизвестна и заблокирована: она не отправляется повторно, пока её исход не установлен.`, `Salīdzināšana beidzās. No 3 logā nosūtītajām operācijām (visas ${ORG.name}) 2 ir noskaidrotas. 1 operācija joprojām nav zināma un ir bloķēta: tā netiek sūtīta atkārtoti, līdz tās iznākums ir noteikts.`), monitoring]],
            ['13:05 EET', [x('Published the first public update: the database failed at 12:40 EET, the standby serves since 12:43 EET. Next by 13:35 EET.', 'Опубликовала первое публичное обновление: база данных отказала в 12:40 EET, с 12:43 EET обслуживает резерв. Следующее до 13:35 EET.', 'Publicēja pirmo publisko atjauninājumu: datubāze atteica 12:40 EET, kopš 12:43 EET apkalpo rezerve. Nākamais līdz 13:35 EET.'), STAFF.cloud]],
            ['12:44 EET', [x(`Paused writes for ${t.both} in her organization's console.`, `Поставила паузу записи для ${t.both} в консоли своей организации.`, `Apturēja rakstīšanu darbībām ${t.both} savas organizācijas konsolē.`), x(`${STAFF.operator}, operator of ${ORG.name}`, `${STAFF.operator}, оператор ${ORG.name}`, `${STAFF.operator}, ${ORG.name} operatore`)]],
            ['12:43 EET', [x(`Switched to ${OPS_IDS.regionStandby}. Window of possible loss: ${o.lossWindow}.`, `Переключила на ${OPS_IDS.regionStandby}. Окно возможной потери: ${o.lossWindow}.`, `Pārslēdza uz ${OPS_IDS.regionStandby}. Iespējamā zuduma logs: ${o.lossWindow}.`), STAFF.cloud]],
            ['12:41 EET', [x(`Opened the incident as SEV1 and took the lead. Backup: ${STAFF.dutyBackup}.`, `Открыла инцидент как SEV1 и взяла его на себя. Резервный дежурный: ${STAFF.dutyBackup}.`, `Atvēra incidentu kā SEV1 un uzņēmās vadību. Rezerves dežurants: ${STAFF.dutyBackup}.`), STAFF.cloud]],
            ['12:40 EET', [x(`The primary database in ${OPS_IDS.region} stopped answering.`, `Основная база данных в ${OPS_IDS.region} перестала отвечать.`, `Primārā datubāze reģionā ${OPS_IDS.region} pārstāja atbildēt.`), monitoring]],
          ],
        },
      ],
    }),
    'public-update': () => ({
      ...updateHead,
      lead: x(
        'The fourth update is due by 14:35 EET. It is published at once, to anyone, and cannot be recalled: a correction is a new update.',
        'Четвёртое обновление нужно выпустить до 14:35 EET. Оно публикуется сразу, для всех, и его нельзя отозвать: исправление выходит новым обновлением.',
        'Ceturtais atjauninājums jāizlaiž līdz 14:35 EET. Tas tiek publicēts uzreiz, visiem, un to nevar atsaukt: labojums ir jauns atjauninājums.',
      ),
      blocks: [updateForm()],
    }),
    'public-update-confirm': () => ({
      ...updateHead,
      blocks: [{ kind: 'facts', rows: [[x('Published now', 'Опубликовано сейчас', 'Pašlaik publicēts'), publicNow]] }],
      dialog: {
        title: x('Publish this update?', 'Опубликовать это обновление?', 'Publicēt šo atjauninājumu?'),
        text: publicDraft,
        ends: [
          [x('State shown to the public', 'Состояние для публики', 'Publiski rādītais stāvoklis'), x('Contained, not closed', 'Локализовано, не закрыто', 'Ierobežots, nav slēgts')],
          [x('Who reads it', 'Кто это читает', 'Kas to lasa'), x('Anyone, at once, without signing in', 'Кто угодно, сразу, без входа', 'Ikviens, uzreiz, bez pierakstīšanās')],
          [x('Recall', 'Отзыв', 'Atsaukšana'), x('Not possible: a correction is a new update', 'Невозможен: исправление выходит новым обновлением', 'Nav iespējama: labojums ir jauns atjauninājums')],
        ],
      },
      events: { lost: x('No answer came', 'Ответа не было', 'Atbildes nebija') },
      acts: {
        publish: {
          text: x('Publish the update', 'Опубликовать обновление', 'Publicēt atjauninājumu'),
          kind: 'ink',
          says: x('The text above is public from this moment.', 'С этого момента текст выше публичный.', 'No šī brīža augšējais teksts ir publisks.'),
        },
        back: {
          text: x('Keep writing', 'Вернуться к тексту', 'Atgriezties pie teksta'),
          focus: true,
          says: x('Nothing is published. The text is kept.', 'Ничего не публикуется. Текст сохраняется.', 'Nekas netiek publicēts. Teksts saglabājas.'),
        },
      },
    }),
    'public-update-not-sent': () => ({
      ...updateHead,
      top: notSent(locale, w.pair),
      blocks: [updateForm()],
    }),
    'public-update-sent': () => ({
      title: x('The public update is published', 'Публичное обновление опубликовано', 'Publiskais atjauninājums ir publicēts'),
      crumb: OPS_IDS.incident,
      frame: cloud,
      lead: x(
        `Published on ${o.at.now}, 25\u00a0min before it was due. The next one is due by 14:40 EET.`,
        `Опубликовано ${o.at.now}, за 25\u00a0мин до срока. Следующее нужно выпустить до 14:40 EET.`,
        `Publicēts ${o.at.now}, 25\u00a0min pirms termiņa. Nākamais jāizlaiž līdz 14:40 EET.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Published now', 'Опубликовано сейчас', 'Pašlaik publicēts'), publicDraft],
            [x('Published by', 'Кто опубликовал', 'Kas publicēja'), STAFF.cloud],
            [x('Who reads it', 'Кто это читает', 'Kas to lasa'), x('Anyone, without signing in. It names no organization and no person.', 'Кто угодно, без входа. В нём не названа ни одна организация и ни один человек.', 'Ikviens, bez pierakstīšanās. Tajā nav nosaukta neviena organizācija un neviens cilvēks.')],
            [x('Internal log', 'Внутренний журнал', 'Iekšējais žurnāls'), x('The publication is its newest entry', 'Публикация стала его последней записью', 'Publikācija ir tā jaunākais ieraksts')],
            [x('Next update due', 'Следующее обновление', 'Nākamais atjauninājums'), { text: t.dec(29, '14:40'), tone: 'open' }],
          ],
        },
      ],
      acts: { 'public-status': x('Public status page', 'Публичная страница', 'Publiskā statusa lapa'), back: { text: x('Back to the incident', 'К инциденту', 'Atpakaļ uz incidentu'), kind: 'quiet' } },
    }),
    runbooks: () => ({
      title: x('Working instructions', 'Рабочие инструкции', 'Darba instrukcijas'),
      frame: self,
      lead: x(
        `One procedure for each role and for each alert. On a self-hosted installation all four roles are your own people, and ${STAFF.owner} decides as the owner.`,
        `Одна процедура для каждой роли и для каждого оповещения. В своей установке все четыре роли — ваши собственные люди, а решения владельца принимает ${STAFF.owner}.`,
        `Viena procedūra katrai lomai un katram brīdinājumam. Pašu instalācijā visas četras lomas ir jūsu pašu cilvēki, un īpašnieka lēmumus pieņem ${STAFF.owner}.`,
      ),
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Operator', 'Оператор', 'Operators'),
              status: x('Pauses and reconciles', 'Приостанавливает и сверяет', 'Aptur un salīdzina'),
              rows: [
                [label.first, x('Pauses writes for the affected scope', 'Ставит паузу записи в затронутой области', 'Aptur rakstīšanu skartajā tvērumā')],
                [label.then, x('Starts the reconciliation, opens an investigation for each operation still unknown, then resumes writes', 'Запускает сверку, открывает расследование по каждой операции с неизвестным исходом, затем снимает паузу', 'Sāk salīdzināšanu, atver izmeklēšanu katrai operācijai ar nezināmu iznākumu, pēc tam atsāk rakstīšanu')],
                [label.never, x('Send an affected operation again, or set an outcome by hand: an outcome needs evidence', 'Отправлять затронутую операцию повторно или выставлять исход вручную: исходу нужно доказательство', 'Sūtīt skartu operāciju atkārtoti vai iestatīt iznākumu ar roku: iznākumam vajadzīgs pierādījums')],
              ],
            },
            {
              title: x('Owner of the installation', 'Владелец установки', 'Instalācijas īpašnieks'),
              status: x('Decides the switch, the rollback and the restore', 'Решает о переключении, откате и восстановлении', 'Lemj par pārslēgšanu, atritināšanu un atjaunošanu'),
              rows: [
                [label.first, x('Reads the replication lag and the stated consequences', 'Читает отставание репликации и названные последствия', 'Izlasa replikācijas aizkavi un nosauktās sekas')],
                [label.then, [x('Decides, then names the window of possible loss to the operator', 'Решает, затем называет оператору окно возможной потери', 'Lemj, pēc tam nosauc operatoram iespējamā zuduma logu'), { text: x('Runbook: restore from a clean host', 'Инструкция: восстановление с чистого хоста', 'Instrukcija: atjaunošana no tīra resursdatora'), href: w.to('recovery') }]],
                [label.never, x('Restore over data that is not reconciled, or pass over the stated loss window', 'Восстанавливать поверх несверенных данных или пропускать названное окно потери', 'Atjaunot virs nesalīdzinātiem datiem vai izlaist nosaukto zuduma logu')],
              ],
            },
            {
              title: x('Developer', 'Разработчик', 'Izstrādātājs'),
              status: x('Checks the connector', 'Проверяет коннектор', 'Pārbauda savienotāju'),
              rows: [
                [label.first, x('Reads the last answers of the source in Test', 'Читает последние ответы источника в среде Тест', 'Izlasa pēdējās avota atbildes vidē Tests')],
                [label.then, x('Fixes the connector or its mapping and runs the contract tests again', 'Исправляет коннектор или сопоставление и снова запускает контрактные тесты', 'Salabo savienotāju vai tā kartējumu un vēlreiz palaiž līguma testus')],
                [label.never, x('Change a published manifest or enable write in Live while the incident is open', 'Менять опубликованный манифест или включать запись в рабочей среде, пока инцидент открыт', 'Mainīt publicētu manifestu vai ieslēgt rakstīšanu darba vidē, kamēr incidents ir atvērts')],
              ],
            },
            {
              title: x('Support', 'Поддержка', 'Atbalsts'),
              status: x('Answers people in text', 'Отвечает людям текстом', 'Atbild cilvēkiem tekstā'),
              rows: [
                [label.first, x('Reads the public status and what the customer released', 'Читает публичный статус и то, что передал клиент', 'Izlasa publisko statusu un to, ko klients ir nodevis')],
                [label.then, x('Tells the people affected what is suspended and when the next update is due', 'Сообщает затронутым людям, что приостановлено и когда будет следующее обновление', 'Pasaka skartajiem cilvēkiem, kas ir apturēts un kad būs nākamais atjauninājums')],
                [label.never, x('Promise an outcome that is not confirmed, or read data that was not released', 'Обещать неподтверждённый исход или читать данные, которые не были переданы', 'Solīt neapstiprinātu iznākumu vai lasīt datus, kas nav nodoti')],
              ],
            },
          ],
        },
        {
          kind: 'table',
          caption: x('The procedure for each alert', 'Процедура по каждому оповещению', 'Procedūra katram brīdinājumam'),
          head: [x('Alert', 'Оповещение', 'Brīdinājums'), x('Acts first', 'Кто действует первым', 'Kas rīkojas pirmais'), x('Steps', 'Шаги', 'Soļi'), label.never],
          rows: [
            {
              cells: [
                x('Receipts not acknowledged', 'О получении квитанций не сообщено', 'Par kvīšu saņemšanu nav ziņots'),
                x('Owner of the recipient', 'Владелец получателя', 'Saņēmēja īpašnieks'),
                x('Makes the recipient answer by the ACK contract and returns it to service; the operator then resends the original receipts', 'Добивается ответа получателя по контракту ACK и возвращает его в работу; затем оператор повторно отправляет исходные квитанции', 'Panāk, ka saņēmējs atbild pēc ACK līguma, un atgriež to darbā; pēc tam operators atkārtoti nosūta sākotnējās kvītis'),
                x('Run the operation again', 'Выполнять операцию заново', 'Izpildīt operāciju vēlreiz'),
              ],
            },
            {
              cells: [
                x('An acknowledgment is late', 'Ответ о получении задерживается', 'Saņemšanas atbilde kavējas'),
                x('Operator', 'Оператор', 'Operators'),
                x('Watches the queue; if the attempts run out, resends from the undelivered receipts', 'Следит за очередью; если попытки закончились, отправляет повторно из недоставленных', 'Seko rindai; ja mēģinājumi beidzas, sūta atkārtoti no nepiegādātajām'),
                x('Issue a new receipt for the same event', 'Выпускать новую квитанцию для того же события', 'Izdot jaunu kvīti tam pašam notikumam'),
              ],
            },
            {
              cells: [
                x('A source does not answer', 'Источник не отвечает', 'Avots neatbild'),
                x('Operator', 'Оператор', 'Operators'),
                x('Sends nothing again; pauses writes for the connector if it lasts; re-reads the source when it returns', 'Ничего не отправляет повторно; ставит паузу записи для коннектора, если это затянулось; перечитывает источник, когда он вернётся', 'Neko nesūta atkārtoti; aptur rakstīšanu savienotājam, ja tas ieilgst; nolasa avotu vēlreiz, kad tas atgriežas'),
                x('Read no answer as a refusal or as zero stock', 'Считать отсутствие ответа отказом или нулевым остатком', 'Uzskatīt atbildes trūkumu par atteikumu vai nulles atlikumu'),
              ],
            },
            {
              cells: [
                x('Gap in the change feed', 'Разрыв в потоке изменений', 'Pārrāvums izmaiņu plūsmā'),
                x('Operator', 'Оператор', 'Operators'),
                x('Opens recovery and re-reads the source; writes that rely on the mirror wait', 'Открывает восстановление и перечитывает источник; запись, которая опирается на зеркало, ждёт', 'Atver atkopšanu un nolasa avotu vēlreiz; rakstīšana, kas balstās uz spoguli, gaida'),
                x('Admit a write on data that is not confirmed', 'Допускать запись по неподтверждённым данным', 'Pielaist rakstīšanu pēc neapstiprinātiem datiem'),
              ],
            },
            {
              cells: [
                x('The primary database does not answer', 'Основная база данных не отвечает', 'Primārā datubāze neatbild'),
                x('Owner of the installation', 'Владелец установки', 'Instalācijas īpašnieks'),
                x('Opens an incident, reads the replication lag, switches to the standby and states the window of possible loss', 'Открывает инцидент, читает отставание репликации, переключает на резерв и называет окно возможной потери', 'Atver incidentu, izlasa replikācijas aizkavi, pārslēdz uz rezervi un nosauc iespējamā zuduma logu'),
                x('Switch without a reading of the lag', 'Переключать, не прочитав отставание', 'Pārslēgt bez aizkaves nolasījuma'),
              ],
            },
            {
              cells: [
                x('A provider is failing', 'Сбой у провайдера', 'Sniedzēja kļūme'),
                x('Owner of the installation', 'Владелец установки', 'Instalācijas īpašnieks'),
                x('Records it in the open incident; deferred mail is retried by itself', 'Заносит сбой в открытый инцидент; отложенные письма отправляются повторно сами', 'Ieraksta to atvērtajā incidentā; aizkavētās vēstules tiek sūtītas atkārtoti pašas'),
                x('Send the same notice by hand a second time', 'Отправлять то же уведомление вручную второй раз', 'Sūtīt to pašu paziņojumu ar roku otrreiz'),
              ],
            },
            {
              cells: [
                x('Budget at 90% or 100%', 'Бюджет на 90% или 100%', 'Budžets pie 90% vai 100%'),
                x('Owner of the limit', 'Владелец предела', 'Limita īpašnieks'),
                x('Reads what is limited, then raises the limit or leaves it until the next month', 'Читает, что ограничено, затем повышает предел или оставляет его до следующего месяца', 'Izlasa, kas ir ierobežots, pēc tam paaugstina limitu vai atstāj to līdz nākamajam mēnesim'),
                x('Stop revocations or the delivery of receipts to save cost', 'Останавливать отзыв доступа или доставку квитанций ради экономии', 'Apturēt atsaukumus vai kvīšu piegādi, lai ietaupītu'),
              ],
            },
          ],
        },
      ],
      acts: { back: { text: t.toEnvironment, kind: 'quiet' } },
    }),
    empty: () => ({
      title,
      frame: cloud,
      blocks: [
        {
          kind: 'empty',
          title: x('No measures of the environment yet', 'Показателей среды пока нет', 'Vides rādītāju vēl nav'),
          text: x(
            'This page shows the error budget, the age of the last backup, the region, replication lag, load and who is on duty. The first measures appear a few minutes after the installation starts, and the first backup after its first nightly run.',
            'Здесь показаны бюджет ошибок, возраст последней резервной копии, регион, отставание репликации, загрузка и дежурные. Первые показатели появятся через несколько минут после запуска установки, первая копия — после первого ночного запуска.',
            'Šeit redzams kļūdu budžets, pēdējās rezerves kopijas vecums, reģions, replikācijas aizkave, noslodze un dežuranti. Pirmie rādītāji parādīsies dažas minūtes pēc instalācijas palaišanas, pirmā kopija pēc pirmās nakts izpildes.',
          ),
          links: [w.link('duty', x('See who is on duty', 'Кто на дежурстве', 'Kas ir dežūrā'), 'primary'), w.link('runbooks', x('Working instructions', 'Рабочие инструкции', 'Darba instrukcijas'), 'plain')],
        },
      ],
    }),
  };
  return states[state]?.();
};

const cost: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const o = ops(locale);
  const t = words(locale);
  const frame = o.platform('cloud');
  const title = x('Cost', 'Стоимость', 'Izmaksas');
  const LIMIT = 40000;
  const eur = (minor: number) => money(minor, locale);
  const month = x('December 2026, month to date, in EUR', 'декабрь 2026, с начала месяца, в EUR', '2026. gada decembris, kopš mēneša sākuma, EUR');
  const actsOn = x('Thresholds act on this figure, estimates included', 'Пороги считаются по этой сумме, включая оценки', 'Sliekšņi darbojas pēc šīs summas, ieskaitot aplēses');
  const total = (minor: number, note: string): Measure => ({ name: x('All spending', 'Все расходы', 'Visi tēriņi'), value: eur(minor), limit: eur(LIMIT), share: minor / LIMIT, ticks: [[0.7, x('70% notice', '70% уведомление', '70% paziņojums')], [0.9, x('90% optional tasks limited', '90% необязательные задачи ограничены', '90% neobligātie uzdevumi ierobežoti')], [1, x('100% nothing new that adds cost', '100% без новых расходов', '100% bez jauniem tēriņiem')]], basis: o.basis.estimate, note });
  // The total stands on its own bar with the three thresholds on it. It cannot be drawn without the cost of traffic, so it is the part that gives way.
  const spending = (minor: number, note: string): Block => ({
    kind: 'meter',
    caption: x(`All spending against the monthly limit, ${month}.`, `Все расходы относительно месячного предела, ${month}.`, `Visi tēriņi pret mēneša limitu, ${month}.`),
    head: o.meterHead,
    rows: [total(minor, note)],
    part: true,
  });
  const marksOf = (minor: number): [string, Cell][] => [
    [x('Spent this month', 'Израсходовано за месяц', 'Iztērēts šomēnes'), { text: eur(minor), part: true }],
    [x('Monthly limit', 'Месячный предел', 'Mēneša limits'), eur(LIMIT)],
    [x('Share of the limit', 'Доля предела', 'Limita daļa'), { text: `${Math.round((minor / LIMIT) * 100)}%`, part: true }],
  ];
  // What the total is made of. The five amounts add up to the total; the key service is not in it.
  const breakdown = (signIns: number, operations: number, revocations: number, storage: number, traffic: number): Block => {
    const notPer = x('Not counted per 1,000', 'На 1 000 не считается', 'Netiek rēķināts uz 1000');
    return {
      kind: 'table',
      caption: x(`What the spending is made of, ${month}`, `Из чего складываются расходы: ${month}`, `No kā veidojas tēriņi: ${month}`),
      head: [x('What', 'Что', 'Kas'), x('This month', 'За этот месяц', 'Šomēnes'), x('Per 1,000', 'За 1 000', 'Par 1000'), x('How it is known', 'Откуда известно', 'Kā tas zināms')],
      num: [1, 2],
      rows: [
        { cells: [x('Sign-ins', 'Входы', 'Pierakstīšanās'), eur(signIns), eur(21), o.basis.fact] },
        { cells: [x('Operations', 'Операции', 'Operācijas'), eur(operations), eur(193), o.basis.fact] },
        { cells: [x('Revocations', 'Отзывы доступа', 'Atsaukumi'), eur(revocations), eur(82), o.basis.fact] },
        { cells: [{ text: x('Storage', 'Хранение', 'Glabāšana'), note: x('The database, the archive of events and the backups', 'База данных, архив событий и резервные копии', 'Datubāze, notikumu arhīvs un rezerves kopijas') }, eur(storage), notPer, o.basis.fact] },
        {
          cells: [
            { text: x('Traffic', 'Трафик', 'Datplūsma'), note: x('Estimated from the volume sent until the provider states its charge', 'Оценка по отправленному объёму, пока провайдер не назвал сумму', 'Aplēse pēc nosūtītā apjoma, līdz sniedzējs nosauc summu') },
            { text: eur(traffic), part: true },
            notPer,
            o.basis.estimate,
          ],
        },
        {
          cells: [
            { text: x('Key service', 'Служба ключей', 'Atslēgu serviss'), note: x('Its usage for December 2026 has not been reported, so it is not in the total', 'Данные об использовании за декабрь 2026 не получены, поэтому в итог она не входит', 'Dati par izmantošanu 2026. gada decembrī nav saņemti, tāpēc kopsummā tas nav iekļauts') },
            t.unknown,
            notPer,
            o.basis.none,
          ],
        },
        {
          cells: [
            { text: x('All spending', 'Все расходы', 'Visi tēriņi'), note: actsOn },
            { text: eur(signIns + operations + revocations + storage + traffic), part: true },
            notPer,
            o.basis.estimate,
          ],
        },
      ],
    };
  };
  const changeLimit = x('Change the limit', 'Изменить предел', 'Mainīt limitu');
  const limitTitle = x('Change the monthly limit', 'Изменение месячного предела', 'Mēneša limita maiņa');
  const limitReason = x('January has more working days and a second region to pay for', 'В январе больше рабочих дней и нужно оплачивать второй регион', 'Janvārī ir vairāk darba dienu un jāmaksā par otru reģionu');
  const limitForm = (): Block => ({
    kind: 'form',
    action: w.to('save'),
    submit: x('Save the limit', 'Сохранить предел', 'Saglabāt limitu'),
    cancel: w.link('back', state === 'limit-not-sent' ? x('Back to cost', 'К стоимости', 'Atpakaļ uz izmaksām') : x('Keep the limit', 'Оставить предел', 'Paturēt limitu'), 'quiet'),
    note: x(
      'The three thresholds are counted from the new limit as soon as it is saved. Only the owner of the limit can save it, and the change is recorded in the audit log.',
      'Три порога считаются от нового предела сразу после сохранения. Сохранить его может только владелец предела; изменение попадает в журнал аудита.',
      'Trīs sliekšņi tiek rēķināti no jaunā limita, tiklīdz tas ir saglabāts. Saglabāt to var tikai limita īpašnieks, un izmaiņa tiek ierakstīta audita žurnālā.',
    ),
    fields: [
      { name: 'limit', label: x('Monthly limit, in EUR', 'Месячный предел, в EUR', 'Mēneša limits, EUR'), value: x('500.00', '500,00', '500,00'), required: true, hint: state === 'limit-not-sent' ? x(`${eur(LIMIT)}, as last known at 14:10 EET.`, `${eur(LIMIT)}, по данным на 14:10 EET.`, `${eur(LIMIT)}, pēc stāvokļa 14:10 EET.`) : x(`Now ${eur(LIMIT)}.`, `Сейчас ${eur(LIMIT)}.`, `Pašlaik ${eur(LIMIT)}.`) },
      { name: 'reason', label: t.reason, area: true, value: limitReason, required: true, hint: x('Recorded with your name and the time.', 'Сохраняется в журнале с вашим именем и временем.', 'Tiek ierakstīts ar jūsu vārdu un laiku.') },
    ],
  });
  // The three thresholds of the monthly limit, and how many of them are passed. The last one passed is the one in force.
  const thresholds = (passed: number): Block => {
    const days = [x('on 21 Dec 2026', '21 декабря 2026', '2026. gada 21. decembrī'), x('on 28 Dec 2026', '28 декабря 2026', '2026. gada 28. decembrī'), x('on 29 Dec 2026', '29 декабря 2026', '2026. gada 29. decembrī')];
    const said = (n: number): Cell => (n <= passed ? { text: x('Reached', 'Достигнут', 'Sasniegts'), tone: n === passed ? 'lit' : 'held', note: days[n - 1] } : { text: x('Not reached', 'Не достигнут', 'Nav sasniegts'), tone: 'open', part: true });
    return {
      kind: 'table',
      caption: x(`Thresholds of the monthly limit of ${eur(LIMIT)}`, `Пороги месячного предела ${eur(LIMIT)}`, `Mēneša limita ${eur(LIMIT)} sliekšņi`),
      head: [x('Threshold', 'Порог', 'Slieksnis'), x('Amount', 'Сумма', 'Summa'), x('What happens', 'Что происходит', 'Kas notiek'), t.cols.state],
      num: [1],
      rows: [
        { cells: ['70%', eur(28000), x('A notice to the owner of the limit', 'Уведомление владельцу предела', 'Paziņojums limita īpašniekam'), said(1)] },
        { cells: ['90%', eur(36000), x('Optional tasks are limited', 'Необязательные задачи ограничиваются', 'Neobligātie uzdevumi tiek ierobežoti'), said(2)] },
        { cells: ['100%', eur(LIMIT), x('Nothing that adds cost is started; the owner is told again', 'Ничего, что добавляет расходы, не запускается; владельцу сообщают снова', 'Netiek sākts nekas, kas palielina izmaksas; īpašniekam paziņo vēlreiz'), said(3)] },
      ],
    };
  };
  const reading = x(
    'At 100% nothing that adds cost is started: no capacity is added and optional tasks stop. Sign-in and operations are served within the capacity already paid for.',
    'На 100% не запускается ничего, что добавляет расходы: мощность не наращивается, необязательные задачи останавливаются. Вход и операции обслуживаются в пределах уже оплаченной мощности.',
    'Pie 100% netiek sākts nekas, kas palielina izmaksas: jauda netiek pievienota, un neobligātie uzdevumi apstājas. Pierakstīšanās un operācijas tiek apkalpotas jau apmaksātās jaudas robežās.',
  );
  // The same ten things on every page where a limit acts. full: the limit is spent, or there is none.
  const effects = (full: boolean, caption: string): Block => {
    const works: Cell = { text: x('Works', 'Работает', 'Darbojas'), tone: 'held' };
    const stopped: Cell = { text: x('Stopped', 'Остановлено', 'Apturēts'), tone: 'alert' };
    const paid = x('Served within the capacity already paid for', 'Обслуживается в пределах уже оплаченной мощности', 'Tiek apkalpots jau apmaksātās jaudas robežās');
    const never = x('No limit ever stops it', 'Никакой предел это не останавливает', 'Neviens limits to neaptur');
    return {
      kind: 'table',
      caption,
      head: [x('What', 'Что', 'Kas'), t.cols.state, x('Why', 'Почему', 'Kāpēc')],
      rows: [
        { cells: [x('Sign-in', 'Вход', 'Pierakstīšanās'), works, paid] },
        { cells: [x('New operations', 'Новые операции', 'Jaunas operācijas'), works, paid] },
        { cells: [x('Revoking access', 'Отзыв доступа', 'Piekļuves atsaukšana'), works, never] },
        { cells: [x('Delivery of receipts', 'Доставка квитанций', 'Kvīšu piegāde'), works, never] },
        { cells: [x('Verifying receipts', 'Проверка квитанций', 'Kvīšu pārbaude'), works, x('It needs nothing from the installation', 'Ей ничего не нужно от установки', 'Tai no instalācijas nekas nav vajadzīgs')] },
        { cells: [x('Finishing accepted commitments', 'Завершение принятых обязательств', 'Pieņemto saistību pabeigšana'), works, x('What was accepted is carried to its end', 'Принятое доводится до конца', 'Pieņemtais tiek novests līdz galam')] },
        { cells: [x('Reading results', 'Чтение результатов', 'Rezultātu lasīšana'), works, never] },
        { cells: [x('Backups', 'Резервные копии', 'Rezerves kopijas'), works, x('The nightly copy is part of the capacity already paid for', 'Ночная копия входит в уже оплаченную мощность', 'Nakts kopija ietilpst jau apmaksātajā jaudā')] },
        {
          cells: [
            x('Optional tasks', 'Необязательные задачи', 'Neobligātie uzdevumi'),
            full ? stopped : { text: x('Limited', 'Ограничены', 'Ierobežoti'), tone: 'alert', note: x('Since 28 Dec 2026, when 90% was passed', 'С 28 декабря 2026, когда был пройден порог 90%', 'Kopš 2026. gada 28. decembra, kad tika pārsniegti 90%') },
            x('They add cost and nothing waits for them', 'Они добавляют расходы, и от них ничего не зависит', 'Tie palielina izmaksas, un no tiem nekas nav atkarīgs'),
          ],
        },
        { cells: [x('Adding capacity', 'Наращивание мощности', 'Jaudas pievienošana'), full ? stopped : works, full ? x('It adds cost, so it is not started', 'Оно добавляет расходы, поэтому не запускается', 'Tā palielina izmaksas, tāpēc netiek sākta') : x('Allowed until 100%', 'Разрешено до 100%', 'Atļauta līdz 100%')] },
      ],
    };
  };
  // Who may change the limit, and where.
  const limitFacts: Block = {
    kind: 'facts',
    rows: [
      [t.installation, x('Managed cloud, run by its cloud operator', 'Управляемое облако, его ведёт оператор облака', 'Pārvaldīts mākonis, to uztur mākoņa operators')],
      [x('Owner of the limit', 'Владелец предела', 'Limita īpašnieks'), [STAFF.cloud, x('cloud operator', 'оператор облака', 'mākoņa operatore')]],
      [
        x('Changing the limit', 'Изменение предела', 'Limita maiņa'),
        x(
          'The owner of the limit changes it on this page, with a reason. The change is recorded in the audit log.',
          'Владелец предела меняет его на этой странице, указав причину. Изменение попадает в журнал аудита.',
          'Limita īpašnieks to maina šajā lapā, norādot iemeslu. Izmaiņa tiek ierakstīta audita žurnālā.',
        ),
      ],
    ],
  };
  const states: Record<string, () => AppSpec> = {
    overview: () => ({
      title,
      frame,
      lead: x(
        `Figures as of ${o.at.now}. The thresholds count the estimates too.`,
        `Данные по состоянию на ${o.at.now}. Пороги учитывают и оценки.`,
        `Dati pēc stāvokļa ${o.at.now}. Sliekšņos ietilpst arī aplēses.`,
      ),
      marks: marksOf(29140),
      blocks: [spending(29140, actsOn), breakdown(3820, 9650, 410, 7130, 8130), thresholds(1), limitFacts, o.demo],
      acts: { limit: { text: changeLimit, kind: 'plain' } },
    }),
    'at-70': () => ({
      title,
      frame,
      lead: x(
        `As of ${o.at.now} the installation has spent ${eur(29140)} of its monthly limit of ${eur(LIMIT)}. Nothing is limited yet.`,
        `По состоянию на ${o.at.now} установка израсходовала ${eur(29140)} из месячного предела ${eur(LIMIT)}. Пока ничего не ограничено.`,
        `Stāvoklis ${o.at.now}: instalācija ir iztērējusi ${eur(29140)} no mēneša limita ${eur(LIMIT)}. Pagaidām nekas nav ierobežots.`,
      ),
      top: [
        {
          kind: 'notice',
          title: x('70% of the monthly limit was passed on 21 Dec 2026', 'Порог 70% месячного предела пройден 21 декабря 2026', '70% mēneša limita pārsniegti 2026. gada 21. decembrī'),
          text: x(
            `${STAFF.cloud}, the owner of the limit, was told that day. At 90%, which is ${eur(6860)} away, optional tasks are limited.`,
            `${STAFF.cloud}, владелец предела, получила сообщение в тот же день. На 90%, до которых осталось ${eur(6860)}, ограничиваются необязательные задачи.`,
            `${STAFF.cloud}, limita īpašniece, tajā pašā dienā saņēma paziņojumu. Pie 90%, līdz kuriem atlikuši ${eur(6860)}, tiek ierobežoti neobligātie uzdevumi.`,
          ),
        },
      ],
      blocks: [
        spending(29140, actsOn),
        {
          kind: 'facts',
          rows: [
            [x('The notice', 'Уведомление', 'Paziņojums'), x(`Sent to ${STAFF.cloud}, the owner of the limit, on 21 Dec 2026`, `Отправлено владельцу предела 21 декабря 2026: ${STAFF.cloud}`, `Nosūtīts limita īpašniecei 2026. gada 21. decembrī: ${STAFF.cloud}`)],
            [x('Limited now', 'Ограничено сейчас', 'Pašlaik ierobežots'), x('Nothing', 'Ничего', 'Nekas')],
            [x('Left before 90%', 'Осталось до 90%', 'Atlicis līdz 90%'), eur(6860)],
            [x('Left before 100%', 'Осталось до 100%', 'Atlicis līdz 100%'), eur(10860)],
          ],
        },
        breakdown(3820, 9650, 410, 7130, 8130),
        thresholds(1),
        limitFacts,
        o.demo,
      ],
      actsAt: 'head',
      acts: { limit: { text: changeLimit, kind: 'plain' } },
    }),
    'at-90': () => ({
      title,
      frame,
      lead: x(
        `As of ${o.at.now} the installation has spent ${eur(36480)} of its monthly limit of ${eur(LIMIT)}. ${eur(3520)} is left before spending that adds cost stops.`,
        `По состоянию на ${o.at.now} установка израсходовала ${eur(36480)} из месячного предела ${eur(LIMIT)}. До остановки новых расходов осталось ${eur(3520)}.`,
        `Stāvoklis ${o.at.now}: instalācija ir iztērējusi ${eur(36480)} no mēneša limita ${eur(LIMIT)}. Līdz jaunu tēriņu apturēšanai atlikuši ${eur(3520)}.`,
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('90% was passed on 28 Dec 2026: optional tasks are limited', 'Порог 90% пройден 28 декабря 2026: необязательные задачи ограничены', '90% pārsniegti 2026. gada 28. decembrī: neobligātie uzdevumi ir ierobežoti'),
          text: reading,
        },
      ],
      blocks: [
        spending(36480, actsOn),
        effects(false, x('What works and what is limited at 90% of the limit', 'Что работает и что ограничено на 90% предела', 'Kas darbojas un kas ir ierobežots pie 90% limita')),
        breakdown(4790, 12130, 510, 8870, 10180),
        thresholds(2),
        limitFacts,
        o.demo,
      ],
      actsAt: 'head',
      acts: { limit: { text: changeLimit, kind: 'plain' } },
    }),
    'at-100': () => ({
      title,
      frame,
      lead: x(
        `As of ${o.at.now} the installation has spent its whole monthly limit of ${eur(LIMIT)}. Revoking access and everything already accepted are kept.`,
        `По состоянию на ${o.at.now} установка израсходовала весь месячный предел ${eur(LIMIT)}. Отзыв доступа и всё уже принятое сохраняются.`,
        `Stāvoklis ${o.at.now}: instalācija ir iztērējusi visu mēneša limitu ${eur(LIMIT)}. Piekļuves atsaukšana un viss jau pieņemtais saglabājas.`,
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('The limit was reached on 29 Dec 2026: nothing that adds cost is started', 'Предел достигнут 29 декабря 2026: ничего, что добавляет расходы, не запускается', 'Limits sasniegts 2026. gada 29. decembrī: netiek sākts nekas, kas palielina izmaksas'),
          text: reading,
        },
      ],
      blocks: [
        spending(LIMIT, actsOn),
        effects(true, x('What works and what is stopped at 100% of the limit', 'Что работает и что остановлено на 100% предела', 'Kas darbojas un kas ir apturēts pie 100% limita')),
        breakdown(5250, 13300, 560, 9720, 11170),
        thresholds(3),
        limitFacts,
        o.demo,
      ],
      actsAt: 'head',
      acts: { limit: x('Raise the limit', 'Повысить предел', 'Paaugstināt limitu') },
    }),
    'no-limit-set': () => ({
      title,
      frame,
      lead: x(
        `As of ${o.at.now} this paid installation has no monthly limit, so nothing that adds cost is started until one is set.`,
        `По состоянию на ${o.at.now} у этой платной установки нет месячного предела, поэтому до его установки не запускается ничего, что добавляет расходы.`,
        `Stāvoklis ${o.at.now}: šai maksas instalācijai nav mēneša limita, tāpēc līdz tā iestatīšanai netiek sākts nekas, kas palielina izmaksas.`,
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('No monthly limit is set', 'Месячный предел не задан', 'Mēneša limits nav iestatīts'),
          text: x(
            'Without a limit no capacity is added and optional tasks stop. Sign-in and operations are served within the capacity already paid for.',
            'Без предела мощность не наращивается, а необязательные задачи останавливаются. Вход и операции обслуживаются в пределах уже оплаченной мощности.',
            'Bez limita jauda netiek pievienota, un neobligātie uzdevumi apstājas. Pierakstīšanās un operācijas tiek apkalpotas jau apmaksātās jaudas robežās.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'form',
          action: w.to('set-limit'),
          submit: x('Set the limit', 'Задать предел', 'Iestatīt limitu'),
          note: x(
            'A limit needs an amount, a currency and an owner. The owner is told at 70%, 90% and 100% of it.',
            'Пределу нужны сумма, валюта и владелец. Владелец получает сообщение на 70%, 90% и 100% предела.',
            'Limitam vajadzīga summa, valūta un īpašnieks. Īpašnieks saņem paziņojumu pie 70%, 90% un 100% no tā.',
          ),
          fields: [
            { name: 'limit', label: x('Monthly limit', 'Месячный предел', 'Mēneša limits'), value: x('400.00', '400,00', '400,00'), required: true },
            { name: 'currency', label: x('Currency', 'Валюта', 'Valūta'), value: 'EUR', options: [['EUR', 'EUR']] },
            { name: 'owner', label: x('Owner of the limit', 'Владелец предела', 'Limita īpašnieks'), value: 'cloud', options: [['cloud', STAFF.cloud], ['backup', STAFF.dutyBackup]] },
          ],
        },
        {
          kind: 'meter',
          caption: x(`Spending in ${month}`, `Расходы: ${month}`, `Tēriņi: ${month}`),
          head: o.meterHead,
          rows: [{ name: x('All spending', 'Все расходы', 'Visi tēriņi'), value: eur(29140), limit: x('Not set', 'Не задан', 'Nav iestatīts'), basis: o.basis.estimate, note: x('Estimates included', 'Включая оценки', 'Ieskaitot aplēses') }],
        },
        effects(true, x('What works and what is stopped while no limit is set', 'Что работает и что остановлено, пока предел не задан', 'Kas darbojas un kas ir apturēts, kamēr limits nav iestatīts')),
        o.demo,
      ],
      events: { lost: x('No answer came', 'Ответа не было', 'Atbildes nebija') },
    }),
    'no-limit-not-sent': () => ({
      ...states['no-limit-set'](),
      lead: x(
        'As last known at 14:10 EET this installation had no monthly limit. If the request arrived, the limit is set.',
        'По данным на 14:10 EET у этой установки не было месячного предела. Если запрос дошёл, предел уже задан.',
        'Pēc stāvokļa 14:10 EET šai instalācijai mēneša limita nebija. Ja pieprasījums pienāca, limits jau ir iestatīts.',
      ),
      events: undefined,
      top: notSent(locale, w.pair),
    }),
    limit: () => ({
      title: limitTitle,
      frame,
      lead: x(
        `The limit is ${eur(LIMIT)} a month, owned by ${STAFF.cloud}. A new limit moves the three thresholds with it.`,
        `Сейчас предел составляет ${eur(LIMIT)} в месяц, его владелец: ${STAFF.cloud}. Вместе с новым пределом сдвигаются три порога.`,
        `Pašlaik limits ir ${eur(LIMIT)} mēnesī, tā īpašniece: ${STAFF.cloud}. Līdz ar jauno limitu pārvietojas trīs sliekšņi.`,
      ),
      blocks: [limitForm()],
      events: { lost: x('No answer came', 'Ответа не было', 'Atbildes nebija') },
    }),
    'limit-not-sent': () => ({
      title: limitTitle,
      frame,
      top: notSent(locale, w.pair),
      blocks: [limitForm()],
    }),
    'limit-saved': () => ({
      title: x(`The monthly limit is now ${eur(50000)}`, `Месячный предел теперь ${eur(50000)}`, `Mēneša limits tagad ir ${eur(50000)}`),
      frame,
      lead: x(
        'The thresholds are counted from the new limit at once. The cost page shows which of them are reached.',
        'Пороги сразу считаются от нового предела. Какие из них достигнуты, показано на странице стоимости.',
        'Sliekšņi uzreiz tiek rēķināti no jaunā limita. Kuri no tiem ir sasniegti, redzams izmaksu lapā.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Before', 'Было', 'Iepriekš'), eur(LIMIT)],
            [x('Now', 'Сейчас', 'Tagad'), { text: eur(50000), now: true }],
            [x('Changed by', 'Кто изменил', 'Kas mainīja'), [STAFF.cloud, o.at.now]],
            [t.reason, limitReason],
            [x('Audit log', 'Журнал аудита', 'Audita žurnāls'), x('The change is recorded with both amounts', 'Изменение записано с обеими суммами', 'Izmaiņa ir ierakstīta ar abām summām')],
          ],
        },
        {
          kind: 'table',
          caption: x(`Thresholds of the new limit of ${eur(50000)}`, `Пороги нового предела ${eur(50000)}`, `Jaunā limita ${eur(50000)} sliekšņi`),
          head: [x('Threshold', 'Порог', 'Slieksnis'), x('Amount', 'Сумма', 'Summa'), x('What happens', 'Что происходит', 'Kas notiek')],
          num: [1],
          rows: [
            { cells: ['70%', eur(35000), x('A notice to the owner of the limit', 'Уведомление владельцу предела', 'Paziņojums limita īpašniekam')] },
            { cells: ['90%', eur(45000), x('Optional tasks are limited', 'Необязательные задачи ограничиваются', 'Neobligātie uzdevumi tiek ierobežoti')] },
            { cells: ['100%', eur(50000), x('Nothing that adds cost is started; the owner is told again', 'Ничего, что добавляет расходы, не запускается; владельцу сообщают снова', 'Netiek sākts nekas, kas palielina izmaksas; īpašniekam paziņo vēlreiz')] },
          ],
        },
      ],
      acts: { back: { text: x('Back to cost', 'К стоимости', 'Atpakaļ uz izmaksām'), kind: 'quiet' } },
    }),
    empty: () => ({
      title,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('No cost figures yet', 'Данных о стоимости пока нет', 'Izmaksu datu vēl nav'),
          text: x(
            'This page shows what the installation costs per 1,000 sign-ins, operations and revocations, and for storage and traffic. The first figures appear after the first full day of use; until then nothing is estimated.',
            'Здесь показано, во что обходится установка на 1 000 входов, операций и отзывов, а также хранение и трафик. Первые суммы появятся после первого полного дня работы; до тех пор ничего не оценивается.',
            'Šeit redzams, cik instalācija maksā par 1000 pierakstīšanās reizēm, operācijām un atsaukumiem, kā arī par glabāšanu un datplūsmu. Pirmās summas parādīsies pēc pirmās pilnās lietošanas dienas; līdz tam nekas netiek aplēsts.',
          ),
          links: [w.link('environment', x('Open the environment', 'Открыть среду', 'Atvērt vidi'), 'primary')],
        },
      ],
    }),
  };
  return states[state]?.();
};

export const d06b: Record<string, Entry> = {
  'D06-MONITOR': { build: monitor, frame: 'console', nav: 'monitor', base: 'healthy', noun: ['the monitoring panels', 'панели мониторинга', 'uzraudzības paneļus'], part: ['The integration quality panel', 'панель качества интеграций', 'integrāciju kvalitātes panelis'], says: { stale: ['The measures shown are older than 15 minutes. Refresh to see the measures now.', 'Показатели на странице старше 15 минут. Обновите, чтобы увидеть текущие.', 'Lapā redzamie rādītāji ir vecāki par 15 minūtēm. Atsvaidziniet, lai redzētu pašreizējos.'], offline: loadedAt('27', '10:10') } },
  'D06-CONTROLS': { build: controls, frame: 'console', nav: 'controls', base: 'running', noun: ['the write controls', 'управление записью', 'rakstīšanas vadību'], part: ['The list of connectors', 'список коннекторов', 'savienotāju saraksts'], says: { offline: loadedAt('29', '12:43'), stale: ['The scopes shown may have changed. Refresh to see which are paused now. Pausing does not wait for it: a pause is safe on old data.', 'Показанные области могли измениться. Обновите, чтобы увидеть, какие из них сейчас на паузе. Поставить паузу можно и не обновляя: на старых данных она безопасна.', 'Rādītie tvērumi var būt mainījušies. Atsvaidziniet, lai redzētu, kuri pašlaik ir apturēti. Apturēt var arī neatsvaidzinot: uz veciem datiem tas ir droši.'] } },
  'D06-RECOVERY': { build: recovery, frame: 'console', nav: 'recovery', base: 'window', plain: ['Recovery', 'Восстановление', 'Atkopšana'], noun: ['the recovery state', 'состояние восстановления', 'atkopšanas stāvokli'], part: ['The list of blocked operations', 'список заблокированных операций', 'bloķēto operāciju saraksts'], says: { offline: loadedAt('29', '12:45') } },
  'D06-EXPORT': { build: exporting, frame: 'console', nav: 'exports', base: 'list', noun: ['your exports', 'ваши выгрузки', 'jūsu eksportus'], part: ['The expiry of each link', 'сроки действия ссылок', 'saišu derīguma termiņi'], says: { offline: loadedAt('29', '14:10') } },
  'D06-RETENTION': { build: retention, frame: 'console', nav: 'retention', base: 'policies', noun: ['the retention settings', 'настройки хранения', 'glabāšanas iestatījumus'], part: ['The list of legal holds', 'список юридических удержаний', 'juridisko aizturējumu saraksts'], says: { offline: loadedAt('29', '14:10') } },
  'D06-ENVIRONMENT': { build: environment, frame: 'console', nav: 'environment', base: 'status', noun: ['the state of the environment', 'состояние среды', 'vides stāvokli'], part: ['Replication lag', 'отставание репликации', 'replikācijas aizkave'], says: { offline: loadedAt('29', '12:41') } },
  'D06-COST': { build: cost, frame: 'console', nav: 'cost', base: 'overview', noun: ['the cost figures', 'данные о стоимости', 'izmaksu datus'], part: ['The cost of traffic', 'стоимость трафика', 'datplūsmas izmaksas'], says: { offline: loadedAt('29', '14:10') } },
};
