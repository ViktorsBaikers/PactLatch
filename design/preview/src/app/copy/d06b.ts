// D06, second part: monitoring, write controls, recovery, exports and retention of one organization, and the installation itself: its environment and its cost.
// Every name, identifier, moment and number is fictional. A number stands for a measure in a demonstration and is never a result of PactLatch.
import { money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import { at } from '../wire';
import { TRACE } from './common';
import { deal, mark } from './deal';
import { CLOUD_ORGS, IDS, OPS_IDS, ORG, SERVICES, STAFF, ops } from './ops';

type Rows = [string, Cell | Cell[]][];
type Measure = Extract<Block, { kind: 'meter' }>['rows'][number];

// The installation's own version and the one before it, for the rollback.
const VERSION = { now: '2.4.1', back: '2.4.0' };
const EXPORTS = ['exp_4w6y9h', 'exp_4v2m7c', 'exp_4t8d3r', 'exp_4s1n6p', 'exp_4q5b0x'];
const CLEANUP = 'cln_8d3f1a';
const AIR = SERVICES.air.action;
const STORES = SERVICES.stores.action;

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
  type Panel = keyof typeof names;
  const calm: Record<Panel, string> = {
    service: x('Every invariant holds and requests are answered.', 'Все инварианты соблюдаются, запросы получают ответ.', 'Visi invarianti ir spēkā, un pieprasījumi saņem atbildi.'),
    hot: x('No resource is near its limit and nothing waits on a lock.', 'Ни один ресурс не близок к пределу, блокировок никто не ждёт.', 'Neviens resurss nav tuvu robežai, un neviens negaida bloķējumu.'),
    facts: x('No outcome is unknown and no investigation is open.', 'Неизвестных исходов и открытых расследований нет.', 'Nav nezināmu iznākumu un atvērtu izmeklēšanu.'),
    delivery: x('Every receipt was acknowledged with a matching digest.', 'Каждая квитанция подтверждена с совпавшим дайджестом.', 'Katra kvīts ir apstiprināta ar atbilstošu jaucējvērtību.'),
    quality: x('All three services answer and their readbacks are current.', 'Все три сервиса отвечают, независимое чтение актуально.', 'Visi trīs pakalpojumi atbild, un neatkarīgā nolasīšana ir aktuāla.'),
  };
  // The five panels, each with its own ring and one sentence. A state names only the panels that differ from the calm ones.
  const panels = (over: Partial<Record<Panel, [Cell, string]>> = {}): Block => ({
    kind: 'parts',
    items: (Object.keys(names) as Panel[]).map((id) => ({ title: names[id], status: over[id]?.[0] ?? ok, note: over[id]?.[1] ?? calm[id] })),
  });
  const within = (en: string, ru: string, lv: string) => x(`${en}, 13:55 to 14:10 EET on 29 Dec 2026, Test`, `${ru}, 13:55–14:10 EET 29 декабря 2026, среда Тест`, `${lv}, 2026. gada 29. decembrī 13:55–14:10 EET, vide Tests`);
  const meter = (caption: string, rows: Measure[]): Block => ({ kind: 'meter', caption, head: o.meterHead, rows });
  const noLimit = x('No limit of its own', 'Своего предела нет', 'Savas robežas nav');
  const alertAt = x('Alert at 1', 'Оповещение с 1', 'Brīdinājums no 1');
  const row = {
    ack: (value: string, share: number): Measure => ({ name: x('Age of the oldest pending ACK', 'Самое долгое ожидание подтверждения', 'Vecākā gaidošā ACK vecums'), value, limit: x('60 s', '60 с', '60 s'), share, basis: o.basis.fact }),
    waiting: (value: string): Measure => ({ name: x('Receipts waiting for an ACK', 'Квитанции, ожидающие подтверждения', 'Kvītis, kas gaida ACK'), value, limit: noLimit, basis: o.basis.fact }),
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
        'Four of five panels are measured and within their limits in Test. The service state has too few requests to measure. This page shows counts and ages, never the data of an order.',
        'В среде Тест измерены четыре панели из пяти, и все они в норме. Для состояния сервиса запросов пока слишком мало. Здесь показаны количества и возраст, но никогда не данные заказа.',
        'Vidē Tests ir izmērīti četri no pieciem paneļiem, un tie ir robežās. Pakalpojuma stāvoklim pieprasījumu vēl ir par maz. Šeit redzami skaiti un vecums, bet nekad pasūtījuma dati.',
      ),
      blocks: [
        panels({ service: [{ text: x('No data yet', 'Данных пока нет', 'Datu vēl nav'), tone: 'open' }, x('Requests are answered, but there are fewer than 100 in the period, so the 95th percentile is not known.', 'Запросы получают ответ, но за период их меньше 100, поэтому 95-й процентиль неизвестен.', 'Pieprasījumi saņem atbildi, bet periodā to ir mazāk par 100, tāpēc 95. procentile nav zināma.')] }),
        meter(within('Measures', 'Показатели', 'Rādītāji'), [
          row.ack(x('4 s', '4 с', '4 s'), 0.07),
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
      acts: { controls: { text: t.toControls, kind: 'plain' } },
      extra: [{ text: x('Fair share of service', 'Равная доля обслуживания', 'Apkalpošanas vienlīdzība'), href: w.state('fairness'), kind: 'plain' }],
    }),
    alert: () => ({
      title: x('Alert: receipts not acknowledged', 'Оповещение: квитанции не подтверждены', 'Brīdinājums: kvītis nav apstiprinātas'),
      frame,
      lead: x(
        'One recipient answers without the acknowledgement contract, so its receipts are not delivered. The operations themselves are finished and are not run again.',
        'Один получатель отвечает без контракта подтверждения, поэтому квитанции ему не доставлены. Сами операции завершены и повторно не выполняются.',
        'Viens saņēmējs atbild bez apstiprinājuma līguma, tāpēc kvītis tam nav piegādātas. Pašas operācijas ir pabeigtas un netiek izpildītas atkārtoti.',
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Fix the recipient, then resend', 'Исправьте получателя, затем отправьте повторно', 'Salabojiet saņēmēju, pēc tam sūtiet atkārtoti'),
          text: x(
            'A resent receipt is the original one with the same event ID. The working instructions say who does what first.',
            'Повторно уходит исходная квитанция с тем же идентификатором события. Кто что делает первым, сказано в рабочих инструкциях.',
            'Atkārtoti tiek sūtīta sākotnējā kvīts ar to pašu notikuma ID. Kurš ko dara vispirms, teikts darba instrukcijās.',
          ),
          action: { text: x('Working instructions', 'Рабочие инструкции', 'Darba instrukcijas'), href: at(locale, 'D06-ENVIRONMENT/runbooks') },
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Rule', 'Правило', 'Noteikums'), x('A receipt stays undelivered after its last attempt', 'Квитанция не доставлена после последней попытки', 'Kvīts nav piegādāta pēc pēdējā mēģinājuma')],
            [x('Since', 'Начало', 'Sākums'), t.dec(29, '13:52')],
            [recipient, [{ text: OPS_IDS.recipientBad, code: true }, { text: x('Isolated', 'Изолирован', 'Izolēts'), tone: 'over' }]],
            [x('Last answer', 'Последний ответ', 'Pēdējā atbilde'), x('HTTP 200, without the event ID and the digest', 'HTTP 200, без идентификатора события и дайджеста', 'HTTP 200, bez notikuma ID un jaucējvērtības')],
            [x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'), { text: TRACE, code: true }],
            noOrders,
          ],
        },
        panels({ delivery: [attention, x('Receipts to one recipient are not acknowledged, and that recipient is isolated.', 'Квитанции одному получателю не подтверждены, этот получатель изолирован.', 'Kvītis vienam saņēmējam nav apstiprinātas, un šis saņēmējs ir izolēts.')] }),
        meter(within('Delivery', 'Доставка', 'Piegāde'), [row.dead('3', 3), row.unknown('0', 0)]),
        o.demo,
      ],
      actsAt: 'head',
      acts: { queue: seeDead, controls: { text: t.toControls, kind: 'plain' } },
    }),
    'ack-age': () => ({
      title: x('An acknowledgement is late', 'Подтверждение задерживается', 'Apstiprinājums kavējas'),
      frame,
      lead: x(
        'The oldest receipt has waited more than 60 seconds for its acknowledgement, and the recipient is reachable.',
        'Самая старая квитанция ждёт подтверждения дольше 60 секунд, хотя получатель доступен.',
        'Vecākā kvīts gaida apstiprinājumu ilgāk par 60 sekundēm, lai gan saņēmējs ir sasniedzams.',
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Watch the undelivered receipts', 'Следите за недоставленными квитанциями', 'Sekojiet nepiegādātajām kvītīm'),
          text: x(
            'Nothing is run again: the receipt is sent again on schedule with the same event ID. If its attempts run out, it appears among the undelivered receipts and is resent from there.',
            'Повторно ничего не выполняется: квитанция отправляется снова по расписанию с тем же идентификатором события. Если попытки закончатся, она появится среди недоставленных, и оттуда её отправляют повторно.',
            'Nekas netiek izpildīts atkārtoti: kvīts tiek sūtīta vēlreiz pēc grafika ar to pašu notikuma ID. Ja mēģinājumi beidzas, tā parādās starp nepiegādātajām, un no turienes to sūta atkārtoti.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [recipient, { text: OPS_IDS.recipientOk, code: true }],
            [x('Reachable', 'Доступен', 'Sasniedzams'), { text: x('Yes: it answered a probe at 14:09 EET', 'Да: ответил на пробу в 14:09 EET', 'Jā: atbildēja uz zondi 14:09 EET'), tone: 'held' }],
            [x('Acknowledgement', 'Подтверждение', 'Apstiprinājums'), { text: x('Not received yet', 'Ещё не получено', 'Vēl nav saņemts'), tone: 'open' }],
            noOrders,
          ],
        },
        panels({ delivery: [attention, x('One receipt waits for its acknowledgement longer than the limit.', 'Одна квитанция ждёт подтверждения дольше предела.', 'Viena kvīts gaida apstiprinājumu ilgāk par robežu.')] }),
        meter(within('Delivery', 'Доставка', 'Piegāde'), [row.ack(x('95 s', '95 с', '95 s'), 1.58), row.waiting('6'), row.dead('0', 0)]),
        o.demo,
      ],
      actsAt: 'head',
      acts: { queue: seeDead },
    }),
    draining: () => ({
      title: x('The queue is shrinking', 'Очередь сокращается', 'Rinda sarūk'),
      frame,
      lead: x(
        'The recipient acknowledges again. Waiting receipts leave oldest first, each with its original event ID.',
        'Получатель снова подтверждает получение. Ожидающие квитанции уходят начиная с самой старой, каждая с исходным идентификатором события.',
        'Saņēmējs atkal apstiprina saņemšanu. Gaidošās kvītis aiziet, sākot ar vecāko, katra ar sākotnējo notikuma ID.',
      ),
      top: [
        {
          kind: 'notice',
          title: x('Nothing to do yet', 'Пока делать ничего не нужно', 'Pagaidām nekas nav jādara'),
          text: x(
            'The queue empties by itself. Look at the undelivered receipts only if one stays there.',
            'Очередь разгружается сама. Смотрите недоставленные квитанции, только если какая-то там останется.',
            'Rinda iztukšojas pati. Skatiet nepiegādātās kvītis tikai tad, ja kāda tur paliek.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [recipient, [{ text: OPS_IDS.recipientOk, code: true }, { text: x('Acknowledges again', 'Снова подтверждает', 'Atkal apstiprina'), tone: 'held' }]],
            [x('Recovered', 'Восстановился', 'Atjaunojās'), t.dec(29, '14:02')],
            noOrders,
          ],
        },
        panels({ delivery: [{ text: x('Recovering', 'Восстанавливается', 'Atjaunojas'), tone: 'open' }, x('The recipient acknowledges again and the waiting receipts are leaving.', 'Получатель снова подтверждает, ожидающие квитанции уходят.', 'Saņēmējs atkal apstiprina, un gaidošās kvītis aiziet.')] }),
        meter(within('Delivery', 'Доставка', 'Piegāde'), [
          row.waiting('5'),
          { name: x('Receipts waiting at 13:55 EET', 'Квитанций ожидало в 13:55 EET', 'Kvītis, kas gaidīja 13:55 EET'), value: '14', limit: noLimit, basis: o.basis.fact },
          row.ack(x('48 s', '48 с', '48 s'), 0.8),
          row.dead('0', 0),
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
          facts: [attention, x('One operation waits for a read that the source does not answer.', 'Одна операция ждёт чтения, на которое источник не отвечает.', 'Viena operācija gaida nolasīšanu, uz kuru avots neatbild.')],
          quality: [attention, x('Stores desk does not answer reads. The other two services answer.', 'Stores desk не отвечает на чтение. Два других сервиса отвечают.', 'Stores desk neatbild uz nolasīšanu. Abi pārējie pakalpojumi atbild.')],
        }),
        meter(within('Stores desk', 'Stores desk', 'Stores desk'), [
          {
            name: x('Time since the last successful read', 'Время с последнего успешного чтения', 'Laiks kopš pēdējās sekmīgās nolasīšanas'),
            value: x('6 min', '6 мин', '6 min'),
            limit: x('Alert at 2 min', 'Оповещение с 2 мин', 'Brīdinājums no 2 min'),
            share: 3,
            basis: o.basis.fact,
          },
          row.unknown('1', 1),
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
          facts: [attention, x('The mirror of facts has a gap, so it permits no write for Stores desk.', 'В зеркале фактов разрыв, поэтому оно не разрешает запись для Stores desk.', 'Faktu spogulī ir pārrāvums, tāpēc tas neatļauj rakstīšanu pakalpojumam Stores desk.')],
          quality: [attention, x('The change feed of Stores desk is missing events. The other two services answer and are current.', 'В потоке изменений Stores desk не хватает событий. Два других сервиса отвечают, их данные актуальны.', 'Stores desk izmaiņu plūsmā trūkst notikumu. Abi pārējie pakalpojumi atbild, un to dati ir aktuāli.')],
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
  const off: Cell = { text: x('Paused', 'Пауза записи', 'Apturēta'), tone: 'alert' };
  const scopeNames = { global: x('Global', 'Глобально', 'Globāli'), org: x('Organization', 'Организация', 'Organizācija'), action: x('Action', 'Действие', 'Darbība'), connector: x('Connector', 'Коннектор', 'Savienotājs') };
  const scopes = (action: Cell): Block => ({
    kind: 'table',
    caption: x('The four scopes a pause can cover, environment Test', 'Четыре области, которые может охватить пауза, среда Тест', 'Četri tvērumi, ko var aptvert apturēšana, vide Tests'),
    head: [t.scope, x('What it covers', 'Что охватывает', 'Ko aptver'), x('Writes', 'Запись', 'Rakstīšana')],
    rows: [
      {
        cells: [
          scopeNames.global,
          { text: x('Every organization of this installation', 'Все организации этой установки', 'Visas šīs instalācijas organizācijas'), note: x('Paused by the operator of the installation', 'Приостанавливает оператор установки', 'Aptur instalācijas operators') },
          on,
        ],
      },
      { cells: [scopeNames.org, x(`${ORG.name}, environment Test`, `${ORG.name}, среда Тест`, `${ORG.name}, vide Tests`), on] },
      { cells: [scopeNames.action, x('One action of one service', 'Одно действие одного сервиса', 'Viena pakalpojuma viena darbība'), action] },
      { cells: [scopeNames.connector, x('One connected service with all its actions', 'Один подключённый сервис со всеми его действиями', 'Viens pievienots pakalpojums ar visām tā darbībām'), on] },
    ],
  });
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
  const cell = {
    on: { text: x('On', 'Включена', 'Ieslēgta'), tone: 'held' } as Cell,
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
      blocks: [
        scopes(on),
        {
          kind: 'form',
          action: w.to('pause'),
          submit: pause,
          note: x('You are asked once more before anything is paused.', 'Перед паузой вас спросят ещё раз.', 'Pirms apturēšanas jums pajautās vēlreiz.'),
          fields: [
            {
              name: 'scope',
              label: x('What to pause', 'Что приостановить', 'Ko apturēt'),
              value: 'action',
              choices: [
                ['global', scopeNames.global, x('Every organization of the installation. Only for the operator of the installation.', 'Все организации установки. Только для оператора установки.', 'Visas instalācijas organizācijas. Tikai instalācijas operatoram.')],
                ['org', scopeNames.org, x(`Every action of ${ORG.name} in Test.`, `Все действия ${ORG.name} в среде Тест.`, `Visas ${ORG.name} darbības vidē Tests.`)],
                ['action', scopeNames.action, x('The named actions and nothing else.', 'Только названные действия.', 'Tikai nosauktās darbības.')],
                ['connector', scopeNames.connector, x('One connected service with all its actions.', 'Один подключённый сервис со всеми его действиями.', 'Viens pievienots pakalpojums ar visām tā darbībām.')],
              ],
            },
            { name: 'target', label: x('Which actions', 'Какие действия', 'Kuras darbības'), value: `${AIR}, ${STORES}`, code: true },
            { name: 'reason', label: t.reason, value: reason, required: true, hint: x('Recorded with your name and the time.', 'Сохраняется в журнале с вашим именем и временем.', 'Tiek ierakstīts ar jūsu vārdu un laiku.') },
          ],
        },
      ],
      acts: { optimizations: { text: x('Optimizations', 'Оптимизации', 'Optimizācijas'), kind: 'plain' } },
    }),
    'pause-confirm': () => ({
      title,
      frame,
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
          title: x('Reconciliation is finished', 'Сверка завершена', 'Salīdzināšana ir pabeigta'),
          text: x(
            'It ended at 13:50 EET: no change was lost and none was repeated, so the pause can end.',
            'Она закончилась в 13:50 EET: изменений не потеряно и не повторено, так что паузу записи можно снять.',
            'Tā beidzās 13:50 EET: neviena izmaiņa nav zudusi vai atkārtota, tāpēc apturēšanu var beigt.',
          ),
        },
      ],
      blocks: pausedBody,
      actsAt: 'head',
      acts: { resume },
    }),
    'resume-confirm': () => ({
      ...pausedHead,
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
            x('Already reconciled; none is sent again', 'Уже сверены; ни одна не отправляется повторно', 'Jau salīdzinātas; neviena netiek sūtīta atkārtoti'),
          ],
        ],
      },
      acts: { resume: { text: resume, kind: 'ink' } },
      // The inventory gives this question no refusal of its own, so the way back to the paused page stands in the dialog.
      extra: [{ text: x('Keep the pause', 'Оставить паузу', 'Atstāt apturētu'), href: w.state('paused'), kind: 'quiet', focus: true }],
    }),
    optimizations: () => ({
      title: x('Optimizations', 'Оптимизации', 'Optimizācijas'),
      frame,
      lead: x(
        'An optimization changes only the way a result is reached. Each one can be switched off for an organization, a class of operations or a connector; that scope then takes the base path, which gives the same result.',
        'Оптимизация меняет только способ получения результата. Каждую можно выключить для организации, класса операций или коннектора; тогда эта область идёт базовым путём с тем же результатом.',
        'Optimizācija maina tikai veidu, kā tiek iegūts rezultāts. Katru var izslēgt organizācijai, operāciju klasei vai savienotājam; tad šis tvērums iet pa pamatceļu ar to pašu rezultātu.',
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
  const pausedSince: Cell = { text: x('Paused since 12:44 EET', 'Пауза записи с 12:44 EET', 'Apturēta kopš 12:44 EET'), tone: 'alert' };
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
            { title: compared.balances, status: matched, note: x('Seats at Linnet Air and stock at Stores desk equal what is recorded here.', 'Места у Linnet Air и остаток в Stores desk равны записанному здесь.', 'Vietas Linnet Air un atlikums Stores desk sakrīt ar šeit ierakstīto.') },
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
        'All four comparisons matched at 13:50 EET. The last seat was allocated once, and nothing was issued twice after the switch.',
        'Все четыре сравнения совпали в 13:50 EET. Последнее место выделено один раз, после переключения ничего не выдано дважды.',
        'Visi četri salīdzinājumi sakrita 13:50 EET. Pēdējā vieta piešķirta vienreiz, un pēc pārslēgšanas nekas nav izsniegts divreiz.',
      ),
      marks: [
        [x('Lost changes', 'Потерянные изменения', 'Zudušas izmaiņas'), { text: x('None', 'Нет', 'Nav'), tone: 'held' }],
        [x('Repeated changes', 'Повторённые изменения', 'Atkārtotas izmaiņas'), { text: x('None', 'Нет', 'Nav'), tone: 'held' }],
        [x('Writes', 'Пауза записи', 'Rakstīšana'), { text: x('Still paused for 2 actions', 'Ещё действует для 2 действий', 'Vēl apturēta 2 darbībām'), tone: 'alert' }],
      ],
      top: [
        {
          kind: 'notice',
          title: x('Resume writes', 'Снимите паузу записи', 'Atsāciet rakstīšanu'),
          text: x(
            `Writes to ${t.both} are still paused. The pause is ended in the write controls.`,
            `Изменяющие действия ${t.both} ещё приостановлены. Пауза записи снимается в управлении записью.`,
            `Rakstīšana darbībām ${t.both} vēl ir apturēta. Apturēšanu beidz rakstīšanas vadībā.`,
          ),
        },
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('3 operations reconciled on 29 Dec 2026 at 13:50 EET', '3 операции сверены 29 декабря 2026 в 13:50 EET', '3 operācijas salīdzinātas 2026. gada 29. decembrī 13:50 EET'),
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
            [compared.receipts, { text: x('None missing, none twice', 'Ни один не пропал, ни один не повторён', 'Neviena netrūkst, neviens neatkārtojas'), tone: 'held' }],
            [compared.offsets, { text: x('Continuous', 'Без разрывов', 'Bez pārrāvumiem'), tone: 'held' }],
            [compared.unknown, { text: x('None left', 'Не осталось', 'Nav palikušas'), tone: 'held' }],
          ],
        },
        o.demo,
      ],
      actsAt: 'head',
      acts: { controls: t.toControls },
    }),
    discrepancies: () => ({
      title: x('One discrepancy found', 'Найдено одно расхождение', 'Atrasta viena neatbilstība'),
      frame,
      lead: x(
        'Three comparisons matched and one did not. The operation it touches stays blocked and nothing is sent again; the other two are released.',
        'Три сравнения совпали, одно нет. Затронутая операция остаётся заблокированной, и ничего не отправляется повторно; две другие разблокированы.',
        'Trīs salīdzinājumi sakrita, viens ne. Skartā operācija paliek bloķēta, un nekas netiek sūtīts atkārtoti; abas pārējās ir atbrīvotas.',
      ),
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
              note: x('These two facts do not establish the outcome.', 'По этим двум фактам исход установить нельзя.', 'Pēc šiem diviem faktiem iznākumu noteikt nevar.'),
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
            { cells: [id(OPS_IDS.seatA), act(SERVICES.air), mark(d.action.committed), { text: x('Released', 'Разблокирована', 'Atbrīvota'), tone: 'held' }] },
            { cells: [id(OPS_IDS.seatB), act(SERVICES.air), mark(d.action.sold_out), { text: x('Released', 'Разблокирована', 'Atbrīvota'), tone: 'held' }] },
            { cells: [id(OPS_IDS.storesLate), act(SERVICES.stores), mark(d.action.indeterminate), { text: x('Blocked', 'Заблокирована', 'Bloķēta'), tone: 'alert' }] },
          ],
        },
        o.demo,
      ],
      actsAt: 'head',
      acts: { investigate: x('Open the investigation', 'Открыть расследование', 'Atvērt izmeklēšanu') },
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
              note: x('Only when no discrepancy is left. An open discrepancy stays blocked and goes to an investigation.', 'Только когда расхождений не осталось. Открытое расхождение остаётся заблокированным и уходит в расследование.', 'Tikai tad, kad neatbilstību vairs nav. Atvērta neatbilstība paliek bloķēta un nonāk izmeklēšanā.'),
            },
          ],
        },
        { kind: 'facts', rows: [[x('Last rehearsed on a clean host', 'Последняя репетиция на чистом хосте', 'Pēdējais mēģinājums uz tīra resursdatora'), o.at.restoreDrill]] },
      ],
      acts: { back: { text: x('Back to recovery', 'К восстановлению', 'Atpakaļ uz atkopšanu'), kind: 'quiet' } },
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
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title,
      frame,
      lead: x(
        'An export is a file made for one scope. Its link works for 24 hours, and a file never holds a secret.',
        'Выгрузка — это файл для одной области. Ссылка на него действует 24 часа, и в файле никогда нет секретов.',
        'Eksports ir fails vienam tvērumam. Saite uz to darbojas 24 stundas, un failā nekad nav noslēpumu.',
      ),
      actsAt: 'head',
      acts: { request },
      blocks: [
        {
          kind: 'table',
          caption: x(`6 exports of ${ORG.name}, environment Test, newest first, as of 14:10 EET on 29 Dec 2026`, `6 выгрузок ${ORG.name}, среда Тест, сначала новые, по состоянию на 14:10 EET 29 декабря 2026`, `6 ${ORG.name} eksporti, vide Tests, jaunākie vispirms, stāvoklis 2026. gada 29. decembrī 14:10 EET`),
          head: [label.export, t.scope, t.cols.state, x('Link until', 'Ссылка до', 'Saite beidzas')],
          rows: [
            { cells: [{ text: OPS_IDS.export, code: true, href: w.state('ready') }, { text: x(`${scope}, masked`, `${scope}, с маскированием`, `${scope}, maskēts`), note: by(STAFF.operator) }, ready, { text: t.dec(30, '13:55'), note: x('in 23 h 45 min', 'через 23 ч 45 мин', 'pēc 23 h 45 min') }] },
            { cells: [id(EXPORTS[0]), { text: x('Audit log, December 2026', 'Журнал аудита, декабрь 2026', 'Audita žurnāls, 2026. gada decembris'), note: by(STAFF.auditor) }, ready, { text: t.dec(30, '09:20'), note: x('in 19 h 10 min', 'через 19 ч 10 мин', 'pēc 19 h 10 min') }] },
            { cells: [id(EXPORTS[1]), { text: x('One subject, on their request', 'Один субъект, по его запросу', 'Viens subjekts, pēc viņa pieprasījuma'), note: by(STAFF.admin) }, expired, t.dec(28, '16:05')] },
            {
              cells: [
                { text: EXPORTS[2], code: true, href: w.state('failed') },
                { text: x('Operations of Stores desk, November 2026', 'Операции Stores desk, ноябрь 2026', 'Stores desk operācijas, 2026. gada novembris'), note: by(STAFF.operator) },
                { text: x('Failed', 'Ошибка', 'Neizdevās'), tone: 'alert', note: x('Nothing was published', 'Ничего не опубликовано', 'Nekas nav publicēts') },
                x('No link', 'Ссылки нет', 'Saites nav'),
              ],
            },
            { cells: [{ text: EXPORTS[3], code: true, href: w.state('expired') }, { text: x('Operations, November 2026, masked', 'Операции, ноябрь 2026, с маскированием', 'Operācijas, 2026. gada novembris, maskēts'), note: by(STAFF.operator) }, expired, t.dec(2, '10:30')] },
            { cells: [id(EXPORTS[4]), { text: x('Audit log, November 2026', 'Журнал аудита, ноябрь 2026', 'Audita žurnāls, 2026. gada novembris'), note: by(STAFF.auditor) }, expired, t.dec(2, '10:12')] },
          ],
        },
        o.demo,
      ],
    }),
    request: () => ({
      title: x('Request an export', 'Запрос выгрузки', 'Eksporta pieprasījums'),
      frame,
      lead: x(
        `The file covers ${ORG.name} in Test and what your role may read there. Nothing else can be chosen.`,
        `Файл охватывает ${ORG.name} в среде Тест и то, что вашей роли можно там читать. Больше ничего выбрать нельзя.`,
        `Fails aptver ${ORG.name} vidē Tests un to, ko jūsu loma tur drīkst lasīt. Neko citu izvēlēties nevar.`,
      ),
      blocks: [
        {
          kind: 'form',
          action: w.to('create'),
          submit: x('Create the export', 'Создать выгрузку', 'Izveidot eksportu'),
          cancel: { text: x('Cancel', 'Отменить', 'Atcelt'), href: w.state('list'), kind: 'quiet' },
          note: x('Secrets are never exported. The link works for 24 hours and every download is recorded.', 'Секреты никогда не выгружаются. Ссылка действует 24 часа, каждое скачивание записывается.', 'Noslēpumi nekad netiek eksportēti. Saite darbojas 24 stundas, un katra lejupielāde tiek ierakstīta.'),
          fields: [
            {
              name: 'scope',
              label: x('What to export', 'Что выгрузить', 'Ko eksportēt'),
              value: 'operations',
              choices: [
                ['operations', x('Operations', 'Операции', 'Operācijas'), x('State, fact check, delivery and group of each operation in a period.', 'Состояние, проверка фактов, доставка и группа каждой операции за период.', 'Katras operācijas stāvoklis, faktu pārbaude, piegāde un grupa periodā.')],
                ['audit', x('Audit log', 'Журнал аудита', 'Audita žurnāls'), x('Who changed what, and when.', 'Кто что изменил и когда.', 'Kas ko mainīja un kad.')],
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
                ['plain', x('With sensitive fields', 'С чувствительными полями', 'Ar sensitīvajiem laukiem'), x('Needs its own right and a reason. The request itself is recorded.', 'Нужны отдельное право и причина. Сам запрос записывается.', 'Vajadzīgas atsevišķas tiesības un iemesls. Pats pieprasījums tiek ierakstīts.')],
              ],
            },
            { name: 'reason', label: t.reason, hint: x('Required for an export with sensitive fields.', 'Обязательна для выгрузки с чувствительными полями.', 'Obligāts eksportam ar sensitīvajiem laukiem.') },
          ],
        },
      ],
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
        `Ссылка действует 24 часа, до ${t.dec(30, '13:55')}, это через 23 ч 45 мин. После этого файл удаляется, и его нужно запросить заново.`,
        `Saite darbojas 24 stundas, līdz 2026. gada 30. decembrim 13:55 EET, tas ir pēc 23 h 45 min. Pēc tam fails tiek dzēsts, un tas jāpieprasa vēlreiz.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...one(ready, t.dec(30, '13:55')),
            [x('In the file', 'В файле', 'Failā'), x('1,284 operations', '1 284 операции', '1284 operācijas')],
            [x('Secrets', 'Секреты', 'Noslēpumi'), { text: x('Never exported', 'Никогда не выгружаются', 'Nekad netiek eksportēti'), withheld: true }],
            [x('Digest of the file', 'Дайджест файла', 'Faila jaucējvērtība'), id('sha256:7be2…04d9')],
            [x('Downloads', 'Скачивания', 'Lejupielādes'), x('Each one is recorded in the audit log', 'Каждое записывается в журнал аудита', 'Katra tiek ierakstīta audita žurnālā')],
          ],
        },
        o.demo,
      ],
      acts: { download: x('Download the file', 'Скачать файл', 'Lejupielādēt failu') },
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
            [x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'), id(TRACE)],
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
        `You asked for everything. The file holds what your role may read in ${ORG.name}, Test, and each part left out is named below.`,
        `Вы запросили всё. В файле то, что вашей роли можно читать в ${ORG.name}, среда Тест, а каждая исключённая часть названа ниже.`,
        `Jūs pieprasījāt visu. Failā ir tas, ko jūsu loma drīkst lasīt ${ORG.name} vidē Tests, un katra izlaistā daļa ir nosaukta zemāk.`,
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
                { text: x('Left out: masked', 'Исключены: замаскированы', 'Izlaisti: maskēti'), tone: 'over' },
                x('Reading them needs its own right and a reason', 'Для чтения нужны отдельное право и причина', 'Lasīšanai vajadzīgas atsevišķas tiesības un iemesls'),
              ],
            },
            {
              cells: [
                x('The Live environment', 'Рабочая среда', 'Darba vide'),
                { text: x('Left out', 'Исключена', 'Izlaista'), tone: 'over' },
                x('A separate request under the rights of that environment', 'Отдельный запрос с правами той среды', 'Atsevišķs pieprasījums ar tās vides tiesībām'),
              ],
            },
            {
              cells: [
                x('Audit log', 'Журнал аудита', 'Audita žurnāls'),
                { text: x('Left out', 'Исключён', 'Izlaists'), tone: 'over' },
                x('Exported apart, by a role that may read it', 'Выгружается отдельно ролью, которой можно его читать', 'Eksportē atsevišķi loma, kas drīkst to lasīt'),
              ],
            },
            { cells: [x('Secrets and credential values', 'Секреты и значения учётных данных', 'Noslēpumi un akreditācijas datu vērtības'), { text: x('Left out', 'Исключены', 'Izlaisti'), tone: 'over' }, x('Never exported', 'Никогда не выгружаются', 'Nekad netiek eksportēti')] },
          ],
        },
        { kind: 'facts', rows: [[label.export, id(OPS_IDS.export)], [label.until, t.dec(30, '13:55')]] },
      ],
      acts: { back: { text: x('Back to exports', 'К выгрузкам', 'Atpakaļ uz eksportiem'), kind: 'quiet' } },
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

const retention: AppBuild = (state, locale) => {
  const x = say3(locale);
  const o = ops(locale);
  const t = words(locale);
  const frame = o.frame();
  const title = x('Retention and deletion', 'Хранение и удаление', 'Glabāšana un dzēšana');
  const toPolicies = x('Back to retention', 'К хранению', 'Atpakaļ uz glabāšanu');
  const classes = {
    exports: x('Temporary exports', 'Временные выгрузки', 'Pagaidu eksporti'),
    logs: x('Logs', 'Логи', 'Žurnāli'),
    detail: x('Operation detail', 'Детальные данные операций', 'Operāciju detalizētie dati'),
    audit: x('Minimal audit', 'Минимальный аудит', 'Minimālais audits'),
  };
  const marker = x('Operation ID, outcome, time and the digest of the used key', 'Идентификатор операции, исход, время и дайджест использованного ключа', 'Operācijas ID, iznākums, laiks un izmantotās atslēgas jaucējvērtība');
  const policies: Block = {
    kind: 'table',
    caption: x(`Retention by class of data at ${ORG.name}: settings of the product that the owner can change`, `Сроки хранения по классам данных в ${ORG.name}: настройки продукта, которые владелец может изменить`, `Glabāšanas termiņi pa datu klasēm ${ORG.name}: produkta iestatījumi, ko īpašnieks var mainīt`),
    head: [x('Class of data', 'Класс данных', 'Datu klase'), x('Kept for', 'Хранится', 'Glabā'), x('After that', 'После этого', 'Pēc tam')],
    rows: [
      { cells: [x('Raw diagnostic payloads', 'Сырые диагностические данные', 'Neapstrādāti diagnostikas dati'), x('Not stored', 'Не хранятся', 'Netiek glabāti'), x('Nothing to remove', 'Удалять нечего', 'Nav ko dzēst')] },
      { cells: [classes.exports, x('24 hours', '24 часа', '24 stundas'), x('The file and its link are deleted', 'Файл и ссылка удаляются', 'Fails un saite tiek dzēsti')] },
      { cells: [classes.logs, x('14 days', '14 дней', '14 dienas'), x('Deleted', 'Удаляются', 'Tiek dzēsti')] },
      { cells: [classes.detail, x('90 days', '90 дней', '90 dienas'), x('The payload is removed and a minimal marker stays', 'Содержимое удаляется, остаётся минимальная отметка', 'Saturs tiek dzēsts, paliek minimāla atzīme')] },
      { cells: [classes.audit, x('365 days', '365 дней', '365 dienas'), x('Deleted. Names in it are pseudonyms from the start', 'Удаляется. Имена в нём с самого начала заменены псевдонимами', 'Tiek dzēsts. Vārdi tajā jau no sākuma ir pseidonīmi')] },
      { cells: [x('Backups', 'Резервные копии', 'Rezerves kopijas'), x('30 days', '30 дней', '30 dienas'), x('Each copy expires on its own date', 'Каждая копия истекает в свой срок', 'Katra kopija beidzas savā termiņā')] },
    ],
  };
  const lead = x(
    'Each class of data is kept for its own time and then removed. A legal hold stops removal for its scope.',
    'Каждый класс данных хранится свой срок и затем удаляется. Юридическое удержание останавливает удаление в своей области.',
    'Katra datu klase tiek glabāta savu laiku un pēc tam dzēsta. Juridiskais aizturējums aptur dzēšanu savā tvērumā.',
  );
  const subject = STAFF.employee;
  const states: Record<string, () => AppSpec> = {
    policies: () => ({
      title,
      frame,
      lead,
      blocks: [policies],
      acts: {
        'legal-hold': { text: x('Legal holds', 'Юридические удержания', 'Juridiskie aizturējumi'), kind: 'plain' },
        subject: { text: x('Data of one subject', 'Данные одного субъекта', 'Viena subjekta dati'), kind: 'plain' },
        delete: { text: x('Delete by policy', 'Удалить по политике', 'Dzēst pēc politikas'), kind: 'quiet' },
      },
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
                { text: x(`The 3 operations of ${OPS_IDS.incident}`, `3 операции инцидента ${OPS_IDS.incident}`, `Incidenta ${OPS_IDS.incident} 3 operācijas`), tone: 'lit' },
                STAFF.admin,
                o.at.reconciled,
                x('Kept for the review of the incident', 'Хранятся для разбора инцидента', 'Glabā incidenta izvērtēšanai'),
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
      acts: { back: { text: toPolicies, kind: 'quiet' } },
    }),
    subject: () => ({
      title: x('Data of one subject', 'Данные одного субъекта', 'Viena subjekta dati'),
      frame,
      crumb: subject,
      lead: x(
        `This is what ${ORG.name} holds about ${subject}. It can be exported for them or deleted; what must stay is kept under a pseudonym.`,
        `Вот что ${ORG.name} хранит о субъекте ${subject}. Это можно выгрузить для него или удалить; то, что должно остаться, хранится под псевдонимом.`,
        `Lūk, ko ${ORG.name} glabā par subjektu ${subject}. To var eksportēt viņam vai dzēst; tas, kam jāpaliek, tiek glabāts ar pseidonīmu.`,
      ),
      blocks: [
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
      ],
      acts: {
        export: {
          text: x('Export their data', 'Выгрузить данные', 'Eksportēt datus'),
          says: x('Opens the export request. The file holds everything about this subject and its link works for 24 hours.', 'Открывает запрос выгрузки. В файле всё об этом субъекте, ссылка действует 24 часа.', 'Atver eksporta pieprasījumu. Failā ir viss par šo subjektu, un saite darbojas 24 stundas.'),
        },
        delete: {
          text: x('Delete by policy', 'Удалить по политике', 'Dzēst pēc politikas'),
          says: x('Asks once more and states first what is removed and which marker stays.', 'Спрашивает ещё раз и сначала называет, что удаляется и какая отметка остаётся.', 'Pajautā vēlreiz un vispirms nosauc, kas tiek dzēsts un kāda atzīme paliek.'),
        },
      },
    }),
    'delete-confirm': () => ({
      title,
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
          text: x('Delete the payloads', 'Удалить содержимое', 'Dzēst saturu'),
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
  const inText = x('reached in text', 'связаться можно текстом', 'saziņa tekstā');
  const right = x('This needs the right infra.manage and is recorded with your name.', 'Нужно право infra.manage; действие записывается с вашим именем.', 'Vajadzīgas tiesības infra.manage; darbība tiek ierakstīta ar jūsu vārdu.');
  const windowOps = x('The 3 operations of the window', '3 операции из окна', '3 loga operācijas');
  const blocked = x('Blocked from being sent again until reconciled', 'Повторная отправка заблокирована до сверки', 'Atkārtota sūtīšana bloķēta līdz salīdzināšanai');
  const answering: Cell = { text: x('Answering', 'Отвечает', 'Atbild'), tone: 'held' };
  const label = {
    used: x('Used for', 'Для чего нужен', 'Kam vajadzīgs'),
    ifDown: x('If it fails', 'Если откажет', 'Ja atteiks'),
    probe: x('Last probe', 'Последняя проба', 'Pēdējā zonde'),
    first: x('Does first', 'Делает первым', 'Dara vispirms'),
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
        value: x('4 min 10 s used', 'Израсходовано 4 мин 10 с', 'Izlietotas 4 min 10 s'),
        limit: x('21 min 36 s', '21 мин 36 с', '21 min 36 s'),
        share: 0.19,
        basis: o.basis.fact,
      },
      {
        name: x('Age of the last backup', 'Возраст последней резервной копии', 'Pēdējās rezerves kopijas vecums'),
        note: x('Taken at 03:00 EET; its daily check passed at 03:40 EET', 'Снята в 03:00 EET; ежедневная проверка пройдена в 03:40 EET', 'Uzņemta 03:00 EET; ikdienas pārbaude izturēta 03:40 EET'),
        value: x('9 h 41 min', '9 ч 41 мин', '9 h 41 min'),
        limit: x('24 h', '24 ч', '24 h'),
        share: 0.4,
        basis: o.basis.fact,
      },
      {
        name: x(`Replication lag to ${OPS_IDS.regionStandby}`, `Отставание репликации в ${OPS_IDS.regionStandby}`, `Replikācijas aizkave uz ${OPS_IDS.regionStandby}`),
        note: x('From the last position the standby received, at 12:40:10 EET', 'По последней позиции, полученной резервом, в 12:40:10 EET', 'Pēc pēdējās pozīcijas, ko rezerve saņēma 12:40:10 EET'),
        value: x('45 s', '45 с', '45 s'),
        limit: x('5 min', '5 мин', '5 min'),
        share: 0.15,
        basis: o.basis.estimate,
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
  const place: Block = {
    kind: 'facts',
    rows: [
      [t.installation, x('Managed cloud, run by its cloud operator', 'Управляемое облако, его ведёт оператор облака', 'Pārvaldīts mākonis, to uztur mākoņa operators')],
      [x('Region', 'Регион', 'Reģions'), [region, x('primary, not answering', 'основной, не отвечает', 'primārais, neatbild')]],
      [x('Standby', 'Резерв', 'Rezerve'), [standby, x('ready to take over', 'готов принять нагрузку', 'gatava pārņemt')]],
      [label.affected, affected],
      [label.version, VERSION.now],
      [x('On duty', 'На дежурстве', 'Dežūrā'), [STAFF.cloud, inText]],
      [x('Backup on duty', 'Резервный дежурный', 'Rezerves dežurants'), [STAFF.dutyBackup, inText]],
      [x('Next handover', 'Следующая передача дежурства', 'Nākamā dežūras nodošana'), [o.at.handover, x('in 20 h 19 min', 'через 20 ч 19 мин', 'pēc 20 h 19 min')]],
    ],
  };
  const other: Block = {
    kind: 'text',
    text: x(
      'On a self-hosted installation there is no cloud operator: duty and targets are those of its owner.',
      'В своей установке оператора облака нет: дежурство и цели задаёт сам владелец.',
      'Pašu instalācijā mākoņa operatora nav: dežūras un mērķus nosaka pats īpašnieks.',
    ),
  };
  const statusHead = {
    title,
    lead: x(
      `The primary database in ${OPS_IDS.region} stopped answering at 12:40 EET. The standby in ${OPS_IDS.regionStandby} is ready to take over.`,
      `Основная база данных в ${OPS_IDS.region} перестала отвечать в 12:40 EET. Резерв в ${OPS_IDS.regionStandby} готов принять нагрузку.`,
      `Primārā datubāze reģionā ${OPS_IDS.region} pārstāja atbildēt 12:40 EET. Rezerve reģionā ${OPS_IDS.regionStandby} ir gatava pārņemt.`,
    ),
    marks: [
      [x('Primary database', 'Основная база данных', 'Primārā datubāze'), { text: x('Not answering', 'Не отвечает', 'Neatbild'), tone: 'alert' }],
      [x('Standby', 'Резерв', 'Rezerve'), { text: x('Ready', 'Готов', 'Gatava'), tone: 'held' }],
      [x('Incident', 'Инцидент', 'Incidents'), { text: sev1, tone: 'alert' }],
    ] as [string, Cell][],
    frame: cloud,
  };
  const statusBody: Block[] = [measures, place, other, o.demo];
  // The copies of a self-hosted installation, which its owner runs.
  const kept = x('Second site', 'Вторая площадка', 'Otrā vieta');
  const passed = (text: string): Cell => ({ text, tone: 'held' });
  const backupsHead = {
    title: x('Backups', 'Резервные копии', 'Rezerves kopijas'),
    lead: x(
      'The newest copy was taken on 29 Dec 2026 at 03:00 EET and passed its daily check at 03:40 EET. A restore uses this copy and needs the right infra.manage. You run these copies yourself.',
      'Последняя копия снята 29 декабря 2026 в 03:00 EET и прошла ежедневную проверку в 03:40 EET. Восстановление берёт именно её и требует права infra.manage. Эти копии вы ведёте сами.',
      'Jaunākā kopija uzņemta 2026. gada 29. decembrī 03:00 EET un izturēja ikdienas pārbaudi 03:40 EET. Atjaunošana izmanto tieši to un prasa tiesības infra.manage. Šīs kopijas jūs uzturat pats.',
    ),
    frame: self,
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
        { cells: [o.at.backup, kept, passed(x('Passed at 03:40 EET', 'Пройдена в 03:40 EET', 'Izturēta 03:40 EET')), x('11 h 10 min', '11 ч 10 мин', '11 h 10 min'), o.basis.fact] },
        ...[1, 2, 3, 4, 5, 6].map((n) => ({ cells: [t.dec(29 - n, '03:00'), kept, passed(x('Passed', 'Пройдена', 'Izturēta')), x(`${n} d 11 h`, `${n} д 11 ч`, `${n} d 11 h`), o.basis.fact] })),
      ],
      pager: { label: x('Pages', 'Страницы', 'Lapas'), said: x('Rows 1 to 7 of 30', 'Строки 1–7 из 30', '1.–7. rinda no 30'), next: paged ? { text: x('Next 7', 'Следующие 7', 'Nākamās 7'), href: w.state('backups') } : undefined },
    },
    {
      kind: 'facts',
      rows: [
        [t.installation, x('Self-hosted: the copies, the second site and the rehearsals are your own', 'Своя установка: копии, вторая площадка и репетиции ваши собственные', 'Pašu instalācija: kopijas, otrā vieta un mēģinājumi ir jūsu pašu')],
        [x('Who may restore', 'Кто может восстановить', 'Kas drīkst atjaunot'), [STAFF.owner, x('owner of the installation, with the right infra.manage', 'владелец установки, с правом infra.manage', 'instalācijas īpašnieks, ar tiesībām infra.manage')]],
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
        switch: { text: x('Switch to the standby', 'Переключить на резерв', 'Pārslēgt uz rezervi'), kind: 'primary' },
        rollback: { text: x('Roll back the version', 'Откатить версию', 'Atritināt versiju'), kind: 'plain' },
        backups: { text: x('Backups', 'Резервные копии', 'Rezerves kopijas'), kind: 'plain' },
        duty: { text: x('Duty', 'Дежурство', 'Dežūra'), kind: 'plain' },
        incidents: { text: x('Incidents', 'Инциденты', 'Incidenti'), kind: 'plain' },
        runbooks: { text: x('Working instructions', 'Рабочие инструкции', 'Darba instrukcijas'), kind: 'plain' },
      },
    }),
    'switch-confirm': () => ({
      ...statusHead,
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
    switched: () => ({
      title: x(`Switched to ${OPS_IDS.regionStandby}`, `Переключено на ${OPS_IDS.regionStandby}`, `Pārslēgts uz ${OPS_IDS.regionStandby}`),
      frame: cloud,
      lead: x(
        `${OPS_IDS.regionStandby} has served since 12:43 EET. A write confirmed in the window ${o.lossWindow} may be lost, so operations confirmed in it may not be sent again until they are reconciled.`,
        `${OPS_IDS.regionStandby} обслуживает с 12:43 EET. Изменение, подтверждённое в окне ${o.lossWindow}, могло потеряться, поэтому операции из этого окна нельзя отправлять повторно до сверки.`,
        `${OPS_IDS.regionStandby} apkalpo kopš 12:43 EET. Logā ${o.lossWindow} apstiprināta izmaiņa var būt zudusi, tāpēc šī loga operācijas nedrīkst sūtīt atkārtoti līdz salīdzināšanai.`,
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Each organization reconciles its own operations', 'Каждая организация сверяет свои операции', 'Katra organizācija salīdzina savas operācijas'),
          text: x(
            `${ORG.name} has 3 operations in the window. Its recovery page lists them and starts the comparison, which only reads.`,
            `У ${ORG.name} в окне 3 операции. На её странице восстановления они перечислены, оттуда запускается сравнение; оно только читает.`,
            `${ORG.name} logā ir 3 operācijas. Tās atkopšanas lapā tās ir uzskaitītas, un no turienes sāk salīdzināšanu, kas tikai lasa.`,
          ),
        },
      ],
      actsAt: 'head',
      acts: { recovery: x(`${ORG.name}: recovery`, `${ORG.name}: сверка`, `${ORG.name}: atkopšana`) },
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Suspended', 'Приостановлено', 'Apturēts'),
              status: { text: x('Until reconciled', 'До сверки', 'Līdz salīdzināšanai'), tone: 'alert' },
              rows: [
                [x('By the cloud', 'Облаком', 'Mākonis'), x('Sending again the operations confirmed in the window', 'Повторная отправка операций, подтверждённых в окне', 'Logā apstiprināto operāciju atkārtota sūtīšana')],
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
            [label.version, [VERSION.now, { text: x('Roll back the version', 'Откатить версию', 'Atritināt versiju'), href: w.to('rollback') }]],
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
          [x(`Behaviour added by ${VERSION.now}`, `Поведение, добавленное в ${VERSION.now}`, `Uzvedība, ko pievienoja ${VERSION.now}`), x('Undone: all traffic returns to the earlier version', 'Отменяется: весь трафик возвращается на прежнюю версию', 'Tiek atcelta: visa datplūsma atgriežas iepriekšējā versijā')],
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
        `All traffic is served by ${VERSION.back}, the last version confirmed compatible. Accepted effects were reconciled, and no external command was sent again.`,
        `Весь трафик обслуживает ${VERSION.back} — последняя версия с подтверждённой совместимостью. Принятые эффекты сверены, ни одна внешняя команда не отправлена повторно.`,
        `Visu datplūsmu apkalpo ${VERSION.back}, pēdējā versija ar apstiprinātu saderību. Pieņemtie efekti ir salīdzināti, un neviena ārējā komanda nav nosūtīta atkārtoti.`,
      ),
      marks: [
        [label.version, { text: x(`${VERSION.back}, serving`, `${VERSION.back}, обслуживает`, `${VERSION.back}, apkalpo`), tone: 'lit' }],
        [x('Accepted effects', 'Принятые эффекты', 'Pieņemtie efekti'), { text: x('Reconciled', 'Сверены', 'Salīdzināti'), tone: 'held' }],
        [x('External commands', 'Внешние команды', 'Ārējās komandas'), { text: x('None repeated', 'Ни одна не повторена', 'Neviena nav atkārtota'), tone: 'held' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Version left', 'Оставленная версия', 'Pamestā versija'), VERSION.now],
            [x('Rolled back', 'Откат выполнен', 'Atritināts'), [o.at.now, STAFF.cloud]],
            [x(`Data written by ${VERSION.now}`, `Данные, записанные версией ${VERSION.now}`, `Dati, ko ierakstīja ${VERSION.now}`), x(`Kept: ${VERSION.back} reads it`, `Сохранены: ${VERSION.back} их читает`, `Saglabāti: ${VERSION.back} tos lasa`)],
            [x('How the effects were reconciled', 'Как сверены эффекты', 'Kā salīdzināti efekti'), x('Each accepted operation was read back from its source', 'Каждая принятая операция перечитана из своего источника', 'Katra pieņemtā operācija nolasīta no sava avota')],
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
      acts: { incident: x(`Open ${OPS_IDS.incident}`, `Открыть ${OPS_IDS.incident}`, `Atvērt ${OPS_IDS.incident}`) },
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
                [x('What still reaches people', 'Что всё же доходит до людей', 'Kas joprojām sasniedz cilvēkus'), x('Notices in the cabinet, the public status page and the text channel of duty', 'Уведомления в кабинете, публичная страница состояния и текстовый канал дежурных', 'Paziņojumi kabinetā, publiskā statusa lapa un dežurantu teksta kanāls')],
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
      acts: { restore: { text: x('Restore the 29 Dec copy', 'Восстановить копию 29.12', 'Atjaunot 29.12. kopiju'), kind: 'primary' }, back: { text: t.toEnvironment, kind: 'quiet' } },
    }),
    'restore-confirm': () => ({
      ...backupsHead,
      blocks: backupsBody(false),
      dialog: {
        title: x('Restore from the copy of 29 Dec, 03:00 EET?', 'Восстановить из копии от 29 декабря, 03:00 EET?', 'Atjaunot no 29. decembra 03:00 EET kopijas?'),
        text: x(
          `The copy and the archived log bring the installation back to its last archived position. ${right}`,
          `Копия и архив журнала возвращают установку к последней архивной позиции. ${right}`,
          `Kopija un arhivētais žurnāls atgriež instalāciju pēdējā arhivētajā pozīcijā. ${right}`,
        ),
        ends: [
          [x('Window of possible loss', 'Окно возможной потери', 'Iespējamā zuduma logs'), x(`${o.lossWindow}: what was confirmed after the last archived position`, `${o.lossWindow}: то, что подтверждено после последней архивной позиции`, `${o.lossWindow}: tas, kas apstiprināts pēc pēdējās arhivētās pozīcijas`)],
          [windowOps, blocked],
          [x('The present data', 'Текущие данные', 'Pašreizējie dati'), x('Replaced by the copy and the archived log', 'Заменяются копией и архивом журнала', 'Tiek aizstāti ar kopiju un arhivēto žurnālu')],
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
        `${STAFF.cloud} is on duty until the handover on ${o.at.handover}, in 18 h 50 min. ${STAFF.dutyBackup} is the backup. Each is reached in text.`,
        `${STAFF.cloud} дежурит до передачи ${o.at.handover}, это через 18 ч 50 мин. Резервный дежурный: ${STAFF.dutyBackup}. С каждым связаться можно текстом.`,
        `${STAFF.cloud} dežurē līdz nodošanai ${o.at.handover}, pēc 18 h 50 min. Rezerves dežurants: ${STAFF.dutyBackup}. Ar katru var sazināties tekstā.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('On duty now', 'Дежурит сейчас', 'Dežurē tagad'), [STAFF.cloud, x('answered the test message of 09:00 EET', 'ответила на проверочное сообщение в 09:00 EET', 'atbildēja uz pārbaudes ziņu 09:00 EET')]],
            [x('Backup', 'Резервный дежурный', 'Rezerves dežurants'), [STAFF.dutyBackup, x('told when half of a target passes with no answer', 'получает сообщение, если за половину срока ответа нет', 'saņem ziņu, ja pusē termiņa atbildes nav')]],
            [x('Next handover', 'Следующая передача', 'Nākamā nodošana'), [o.at.handover, x('in 18 h 50 min', 'через 18 ч 50 мин', 'pēc 18 h 50 min')]],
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
                { text: 'SEV1', tone: 'alert' },
                x('Loss of data, an authority error, an extra effect, or nothing available', 'Потеря данных, ошибка полномочий, лишний эффект или общая недоступность', 'Datu zudums, pilnvaru kļūda, lieks efekts vai vispārēja nepieejamība'),
                x('15 min', '15 мин', '15 min'),
                { text: x('Every 30 min', 'Каждые 30 мин', 'Ik pēc 30 min'), note: x('First notice within 30 min; a review within five working days', 'Первое сообщение за 30 мин; разбор в течение пяти рабочих дней', 'Pirmais paziņojums 30 min laikā; izvērtējums piecās darba dienās') },
              ],
            },
            { cells: [{ text: 'SEV2', tone: 'alert' }, x('Partly degraded', 'Частичная деградация', 'Daļēji traucēts'), x('1 h', '1 ч', '1 h'), x('Every 2 h', 'Каждые 2 ч', 'Ik pēc 2 h')] },
            { cells: [{ text: 'SEV3', tone: 'open' }, x('An ordinary case', 'Обычное обращение', 'Parasts gadījums'), x('One working day', 'Один рабочий день', 'Viena darba diena'), x('In the case itself', 'В самом обращении', 'Pašā pieteikumā')] },
          ],
        },
        { kind: 'head', text: x('Handover log', 'Журнал передачи дежурства', 'Dežūras nodošanas žurnāls') },
        {
          kind: 'history',
          items: [
            { time: t.dec(29, '09:00'), who: STAFF.dutyBackup, what: x(`Handed over to ${STAFF.cloud}. Nothing was open.`, `Передал дежурство: ${STAFF.cloud}. Открытых инцидентов не было.`, `Nodeva dežūru: ${STAFF.cloud}. Atvērtu incidentu nebija.`) },
            { time: t.dec(28, '09:00'), who: STAFF.cloud, what: x(`Handed over to ${STAFF.dutyBackup}. Nothing was open.`, `Передала дежурство: ${STAFF.dutyBackup}. Открытых инцидентов не было.`, `Nodeva dežūru: ${STAFF.dutyBackup}. Atvērtu incidentu nebija.`) },
            { time: t.dec(27, '09:00'), who: STAFF.dutyBackup, what: x(`Handed over to ${STAFF.cloud}. One note: the restore drill of 12 Dec is on file.`, `Передал дежурство: ${STAFF.cloud}. Одна заметка: учебное восстановление от 12 декабря оформлено.`, `Nodeva dežūru: ${STAFF.cloud}. Viena piezīme: 12. decembra atjaunošanas mācības ir noformētas.`) },
          ],
        },
      ],
      acts: { back: { text: t.toEnvironment, kind: 'quiet' } },
    }),
    incidents: () => ({
      title: x('Incidents', 'Инциденты', 'Incidenti'),
      frame: cloud,
      lead: x(
        'As of 14:10 EET one incident is open, for 1 h 29 min, and one is closed.',
        'По состоянию на 14:10 EET один инцидент открыт, уже 1 ч 29 мин, и один закрыт.',
        'Stāvoklis 14:10 EET: viens incidents ir atvērts jau 1 h 29 min, un viens ir slēgts.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('Incidents of this installation, open first', 'Инциденты этой установки, сначала открытые', 'Šīs instalācijas incidenti, vispirms atvērtie'),
          head: [x('Incident', 'Инцидент', 'Incidents'), x('Severity', 'Критичность', 'Kritiskums'), label.affected, x('Leads', 'Ведёт', 'Vada')],
          rows: [
            {
              cells: [
                { text: OPS_IDS.incident, code: true, href: w.to('open'), note: x('Open since 29 Dec, 12:41 EET', 'Открыт с 29 декабря, 12:41 EET', 'Atvērts kopš 29. decembra 12:41 EET') },
                o.sev.sev1,
                { text: x(`${inRegion} of ${CLOUD_ORGS.length} organizations`, `${inRegion} из ${CLOUD_ORGS.length} организаций`, `${inRegion} no ${CLOUD_ORGS.length} organizācijām`), note: x(`${OPS_IDS.region}, both environments`, `${OPS_IDS.region}, обе среды`, `${OPS_IDS.region}, abas vides`) },
                STAFF.cloud,
              ],
            },
            {
              cells: [
                { text: OPS_IDS.incidentOld, code: true, note: x('Closed on 3 Dec 2026', 'Закрыт 3 декабря 2026', 'Slēgts 2026. gada 3. decembrī') },
                o.sev.sev3,
                { text: x(`1 of ${CLOUD_ORGS.length} organizations`, `1 из ${CLOUD_ORGS.length} организаций`, `1 no ${CLOUD_ORGS.length} organizācijām`), note: x('Email notices were late', 'Уведомления по почте опаздывали', 'E-pasta paziņojumi kavējās') },
                STAFF.dutyBackup,
              ],
            },
          ],
        },
      ],
    }),
    incident: () => ({
      title: x(`${OPS_IDS.incident}: database failure in ${OPS_IDS.region}`, `${OPS_IDS.incident}: отказ базы данных в ${OPS_IDS.region}`, `${OPS_IDS.incident}: datubāzes atteice reģionā ${OPS_IDS.region}`),
      crumb: x('Incidents', 'Инциденты', 'Incidenti'),
      frame: cloud,
      lead: x(
        `The primary database stopped answering at 12:40 EET and ${OPS_IDS.regionStandby} has served since 12:43 EET. A write confirmed in ${o.lossWindow} could have been lost. The reconciliation that ended at 13:50 EET found no loss.`,
        `Основная база данных перестала отвечать в 12:40 EET, с 12:43 EET обслуживает ${OPS_IDS.regionStandby}. Изменение, подтверждённое в окне ${o.lossWindow}, могло потеряться. Сверка, которая закончилась в 13:50 EET, потерь не нашла.`,
        `Primārā datubāze pārstāja atbildēt 12:40 EET, un kopš 12:43 EET apkalpo ${OPS_IDS.regionStandby}. Logā ${o.lossWindow} apstiprināta izmaiņa varēja zust. Salīdzināšana, kas beidzās 13:50 EET, zudumu neatrada.`,
      ),
      marks: [
        [x('Severity', 'Критичность', 'Kritiskums'), o.sev.sev1],
        [x('State', 'Состояние', 'Stāvoklis'), { text: x('Open for 1 h 29 min', 'Открыт 1 ч 29 мин', 'Atvērts 1 h 29 min'), tone: 'alert' }],
        [x('Leads', 'Ведёт', 'Vada'), STAFF.cloud],
      ],
      top: [
        {
          kind: 'notice',
          title: x('Next: the public update due at 14:35 EET, in 25 min', 'Дальше: публичное обновление до 14:35 EET, через 25 мин', 'Tālāk: publiskais atjauninājums līdz 14:35 EET, pēc 25 min'),
          text: x(
            'An update goes out every 30 minutes while the incident is open. It closes with a closing notice once the cause is confirmed, and the review with the people responsible follows within five working days.',
            'Пока инцидент открыт, обновление выходит каждые 30 минут. Инцидент закрывается сообщением о завершении, когда причина подтверждена; разбор с ответственными проходит в течение пяти рабочих дней.',
            'Kamēr incidents ir atvērts, atjauninājums iznāk ik pēc 30 minūtēm. Incidentu slēdz ar noslēguma paziņojumu, kad cēlonis ir apstiprināts; izvērtējums ar atbildīgajiem notiek piecu darba dienu laikā.',
          ),
        },
      ],
      actsAt: 'head',
      acts: {
        'public-status': { text: x('Public status page', 'Публичная страница', 'Publiskā statusa lapa'), kind: 'primary' },
        duty: { text: x('Duty', 'Дежурство', 'Dežūra'), kind: 'plain' },
      },
      blocks: [
        {
          kind: 'facts',
          rows: [
            [label.affected, affected],
            [x('Leads', 'Ведёт', 'Vada'), [STAFF.cloud, inText]],
            [x('Backup', 'Резервный дежурный', 'Rezerves dežurants'), [STAFF.dutyBackup, inText]],
            [x('Opened', 'Открыт', 'Atvērts'), t.dec(29, '12:41')],
            [x('Public updates', 'Публичные обновления', 'Publiskie atjauninājumi'), x('13:05, 13:35 and 14:05 EET', '13:05, 13:35 и 14:05 EET', '13:05, 13:35 un 14:05 EET')],
          ],
        },
        {
          kind: 'parts',
          items: [
            {
              title: x('Suspended now', 'Приостановлено сейчас', 'Pašlaik apturēts'),
              status: { text: x(`By 1 of ${inRegion} organizations`, `Одной из ${inRegion} организаций`, `Vienā no ${inRegion} organizācijām`), tone: 'alert' },
              rows: [
                [
                  x('By the cloud', 'Облаком', 'Mākonis'),
                  x(
                    'Nothing since 13:50 EET. From 12:43 EET until then, operations confirmed in the window could not be sent again.',
                    'С 13:50 EET ничего. С 12:43 EET до этого времени операции, подтверждённые в окне, нельзя было отправить повторно.',
                    'Kopš 13:50 EET nekas. No 12:43 EET līdz tam logā apstiprinātās operācijas nevarēja sūtīt atkārtoti.',
                  ),
                ],
                ...here.map((org): [string, Cell | Cell[]] =>
                  org.name === ORG.name
                    ? [
                        org.name,
                        [
                          x(
                            `Its operator paused writes for ${t.both} at 12:44 EET, and resumes them in the organization's own console.`,
                            `Её оператор поставил паузу записи для ${t.both} в 12:44 EET и снимает её в консоли своей организации.`,
                            `Tās operators 12:44 EET apturēja rakstīšanu darbībām ${t.both} un atsāk to savas organizācijas konsolē.`,
                          ),
                          { text: x('Its write controls', 'Её управление записью', 'Tās rakstīšanas vadība'), href: w.to('controls') },
                          { text: x('Its recovery page', 'Её восстановление', 'Tās atkopšanas lapa'), href: w.to('recovery') },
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
          kind: 'history',
          items: [
            { time: '14:05 EET', who: STAFF.cloud, what: x('Published the third public update: no loss found, email notices delayed.', 'Опубликовала третье публичное обновление: потерь не найдено, уведомления по почте задерживаются.', 'Publicēja trešo publisko atjauninājumu: zudumu nav, e-pasta paziņojumi kavējas.') },
            { time: '13:58 EET', who: monitoring, what: x('The mail provider began deferring messages. Kept here as its own entry; each email notice is retried.', 'Почтовый провайдер начал откладывать письма. Занесено сюда отдельной строкой; каждое уведомление по почте отправляется повторно.', 'Pasta sniedzējs sāka aizkavēt vēstules. Šeit glabāts kā atsevišķs ieraksts; katrs e-pasta paziņojums tiek sūtīts atkārtoti.') },
            { time: '13:50 EET', who: monitoring, what: x(`The reconciliation ended for the ${inRegion} organizations: no confirmed change lost and none repeated. Sending again is no longer blocked.`, `Сверка закончилась для ${inRegion} организаций: подтверждённых изменений не потеряно и не повторено. Повторная отправка больше не заблокирована.`, `Salīdzināšana beidzās ${inRegion} organizācijām: neviena apstiprināta izmaiņa nav zudusi un neviena nav atkārtota. Atkārtota sūtīšana vairs nav bloķēta.`) },
            { time: '13:35 EET', who: STAFF.cloud, what: x('Published the second public update.', 'Опубликовала второе публичное обновление.', 'Publicēja otro publisko atjauninājumu.') },
            { time: '13:05 EET', who: STAFF.cloud, what: x('Published the first public notice, 24 min after the incident was opened.', 'Опубликовала первое публичное сообщение, через 24 мин после открытия инцидента.', 'Publicēja pirmo publisko paziņojumu, 24 min pēc incidenta atvēršanas.') },
            { time: '12:44 EET', who: x(`${STAFF.operator}, operator of ${ORG.name}`, `${STAFF.operator}, оператор ${ORG.name}`, `${STAFF.operator}, ${ORG.name} operatore`), what: x(`Paused writes for ${t.both} in her organization's console.`, `Поставила паузу записи для ${t.both} в консоли своей организации.`, `Apturēja rakstīšanu darbībām ${t.both} savas organizācijas konsolē.`) },
            { time: '12:43 EET', who: STAFF.cloud, what: x(`Switched to ${OPS_IDS.regionStandby}. Window of possible loss: ${o.lossWindow}.`, `Переключила на ${OPS_IDS.regionStandby}. Окно возможной потери: ${o.lossWindow}.`, `Pārslēdza uz ${OPS_IDS.regionStandby}. Iespējamā zuduma logs: ${o.lossWindow}.`) },
            { time: '12:41 EET', who: STAFF.cloud, what: x(`Opened the incident as SEV1 and took the lead. Backup: ${STAFF.dutyBackup}.`, `Открыла инцидент как SEV1 и взяла его на себя. Резервный дежурный: ${STAFF.dutyBackup}.`, `Atvēra incidentu kā SEV1 un uzņēmās vadību. Rezerves dežurants: ${STAFF.dutyBackup}.`) },
            { time: '12:40 EET', who: monitoring, what: x(`The primary database in ${OPS_IDS.region} stopped answering.`, `Основная база данных в ${OPS_IDS.region} перестала отвечать.`, `Primārā datubāze reģionā ${OPS_IDS.region} pārstāja atbildēt.`) },
          ],
        },
        { kind: 'head', text: x('Public status', 'Публичный статус', 'Publiskais statuss') },
        {
          kind: 'facts',
          rows: [
            [
              x('Published now', 'Опубликовано сейчас', 'Pašlaik publicēts'),
              x(
                `"The database failure in ${OPS_IDS.region} of 12:40 EET is contained: ${OPS_IDS.regionStandby} has served since 12:43 EET. The reconciliation found no confirmed change lost or repeated. Email notices are delayed since 13:58 EET. Next update by 14:35 EET."`,
                `«Отказ базы данных в ${OPS_IDS.region} в 12:40 EET локализован: с 12:43 EET обслуживает ${OPS_IDS.regionStandby}. Сверка показала, что подтверждённых изменений не потеряно и не повторено. Уведомления по почте задерживаются с 13:58 EET. Следующее обновление до 14:35 EET».`,
                `"Datubāzes atteice reģionā ${OPS_IDS.region} 12:40 EET ir ierobežota: kopš 12:43 EET apkalpo ${OPS_IDS.regionStandby}. Salīdzināšana rāda, ka neviena apstiprināta izmaiņa nav zudusi vai atkārtota. E-pasta paziņojumi kavējas kopš 13:58 EET. Nākamais atjauninājums līdz 14:35 EET."`,
              ),
            ],
            [x('Published', 'Когда опубликовано', 'Publicēts'), [t.dec(29, '14:05'), x('5 min ago', '5 мин назад', 'pirms 5 min')]],
            [x('Who reads it', 'Кто это читает', 'Kas to lasa'), x('Anyone, without signing in. It names no organization and no person.', 'Кто угодно, без входа. В нём не названа ни одна организация и ни один человек.', 'Ikviens, bez pierakstīšanās. Tajā nav nosaukta neviena organizācija un neviens cilvēks.')],
            [x('Where', 'Где', 'Kur'), { text: x('Public status page', 'Публичная страница', 'Publiskā statusa lapa'), href: w.to('public-status') }],
          ],
        },
      ],
    }),
    runbooks: () => ({
      title: x('Working instructions', 'Рабочие инструкции', 'Darba instrukcijas'),
      frame: self,
      lead: x(
        `Each role has one first step and one thing it never does. On a self-hosted installation all four roles are your own people, and ${STAFF.owner} decides as the owner.`,
        `У каждой роли есть один первый шаг и одно действие, которого она никогда не делает. В своей установке все четыре роли — ваши собственные люди, а решения владельца принимает ${STAFF.owner}.`,
        `Katrai lomai ir viens pirmais solis un viena lieta, ko tā nekad nedara. Pašu instalācijā visas četras lomas ir jūsu pašu cilvēki, un īpašnieka lēmumus pieņem ${STAFF.owner}.`,
      ),
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Operator', 'Оператор', 'Operators'),
              status: x('Pauses and reconciles', 'Приостанавливает и сверяет', 'Aptur un salīdzina'),
              rows: [
                [label.first, x('Pauses writes for the affected scope, then starts the reconciliation', 'Ставит паузу записи в затронутой области, затем запускает сверку', 'Aptur rakstīšanu skartajā tvērumā, pēc tam sāk salīdzināšanu')],
                [label.never, x('Send an affected operation again, or set an outcome by hand: an outcome needs evidence', 'Отправлять затронутую операцию повторно или выставлять исход вручную: исходу нужно доказательство', 'Sūtīt skartu operāciju atkārtoti vai iestatīt iznākumu ar roku: iznākumam vajadzīgs pierādījums')],
              ],
            },
            {
              title: x('Owner of the installation', 'Владелец установки', 'Instalācijas īpašnieks'),
              status: x('Decides the switch, the rollback and the restore', 'Решает о переключении, откате и восстановлении', 'Lemj par pārslēgšanu, atritināšanu un atjaunošanu'),
              rows: [
                [label.first, x('Reads the stated consequences, then decides', 'Читает названные последствия, затем решает', 'Izlasa nosauktās sekas, pēc tam lemj')],
                [label.never, x('Restore over data that is not reconciled, or pass over the stated loss window', 'Восстанавливать поверх несверенных данных или пропускать названное окно потери', 'Atjaunot virs nesalīdzinātiem datiem vai izlaist nosaukto zuduma logu')],
                [x('Runbook', 'Инструкция', 'Instrukcija'), { text: x('Restore from a clean host', 'Восстановление с чистого хоста', 'Atjaunošana no tīra resursdatora'), href: w.to('recovery') }],
              ],
            },
            {
              title: x('Developer', 'Разработчик', 'Izstrādātājs'),
              status: x('Checks the connector', 'Проверяет коннектор', 'Pārbauda savienotāju'),
              rows: [
                [label.first, x('Checks the connector and its mapping in Test against the answers of the source', 'Проверяет коннектор и сопоставление в среде Тест по ответам источника', 'Pārbauda savienotāju un tā kartējumu vidē Tests pēc avota atbildēm')],
                [label.never, x('Change a published manifest or enable write in Live while the incident is open', 'Менять опубликованный манифест или включать запись в рабочей среде, пока инцидент открыт', 'Mainīt publicētu manifestu vai ieslēgt rakstīšanu darba vidē, kamēr incidents ir atvērts')],
              ],
            },
            {
              title: x('Support', 'Поддержка', 'Atbalsts'),
              status: x('Answers people in text', 'Отвечает людям текстом', 'Atbild cilvēkiem tekstā'),
              rows: [
                [label.first, x('Tells the people affected what is suspended and when the next update is due', 'Сообщает затронутым людям, что приостановлено и когда будет следующее обновление', 'Pasaka skartajiem cilvēkiem, kas ir apturēts un kad būs nākamais atjauninājums')],
                [label.never, x('Promise an outcome that is not confirmed, or read data that was not released', 'Обещать неподтверждённый исход или читать данные, которые не были переданы', 'Solīt neapstiprinātu iznākumu vai lasīt datus, kas nav nodoti')],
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
        },
      ],
    }),
  };
  return states[state]?.();
};

const cost: AppBuild = (state, locale) => {
  const x = say3(locale);
  const o = ops(locale);
  const t = words(locale);
  const frame = o.platform('cloud');
  const title = x('Cost', 'Стоимость', 'Izmaksas');
  const LIMIT = 40000;
  const eur = (minor: number) => money(minor, locale);
  const noLimit = x('No limit of its own', 'Своего предела нет', 'Savas robežas nav');
  const month = x('December 2026, month to date, in EUR', 'декабрь 2026, с начала месяца, в EUR', '2026. gada decembris, kopš mēneša sākuma, EUR');
  const total = (minor: number, note: string): Measure => ({ name: x('All spending', 'Все расходы', 'Visi tēriņi'), value: eur(minor), limit: eur(LIMIT), share: minor / LIMIT, ticks: [0.7, 0.9], basis: o.basis.estimate, note });
  const spending = (minor: number, note: string): Block => ({ kind: 'meter', caption: x(`Spending in ${month}`, `Расходы: ${month}`, `Tēriņi: ${month}`), head: o.meterHead, rows: [total(minor, note)] });
  // The three thresholds of the monthly limit, and how many of them are passed. The last one passed is the one in force.
  const thresholds = (passed: number): Block => {
    const days = [x('on 21 Dec 2026', '21 декабря 2026', '2026. gada 21. decembrī'), x('on 28 Dec 2026', '28 декабря 2026', '2026. gada 28. decembrī'), x('on 29 Dec 2026', '29 декабря 2026', '2026. gada 29. decembrī')];
    const said = (n: number): Cell => (n <= passed ? { text: x('Reached', 'Достигнут', 'Sasniegts'), tone: n === passed ? 'lit' : 'held', note: days[n - 1] } : { text: x('Not reached', 'Не достигнут', 'Nav sasniegts'), tone: 'open' });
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
  const actsOn = x('Thresholds act on this figure, estimates included', 'Пороги считаются по этой сумме, включая оценки', 'Sliekšņi darbojas pēc šīs summas, ieskaitot aplēses');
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
            full ? stopped : { text: x('Works', 'Работает', 'Darbojas'), tone: 'open', note: x('Limited since 90%', 'Ограничены с 90%', 'Ierobežoti kopš 90%') },
            x('They add cost and nothing waits for them', 'Они добавляют расходы, и от них ничего не зависит', 'Tie palielina izmaksas, un no tiem nekas nav atkarīgs'),
          ],
        },
        { cells: [x('Adding capacity', 'Наращивание мощности', 'Jaudas pievienošana'), full ? stopped : works, full ? x('It adds cost, so it is not started', 'Оно добавляет расходы, поэтому не запускается', 'Tā palielina izmaksas, tāpēc netiek sākta') : x('Allowed until 100%', 'Разрешено до 100%', 'Atļauta līdz 100%')] },
      ],
    };
  };
  // Who may change the limit, and where. This page shows the limit and has no control for it.
  const limitFacts: Block = {
    kind: 'facts',
    rows: [
      [t.installation, x('Managed cloud, run by its cloud operator', 'Управляемое облако, его ведёт оператор облака', 'Pārvaldīts mākonis, to uztur mākoņa operators')],
      [x('Owner of the limit', 'Владелец предела', 'Limita īpašnieks'), [STAFF.cloud, x('cloud operator', 'оператор облака', 'mākoņa operatore')]],
      [
        x('Changing the limit', 'Изменение предела', 'Limita maiņa'),
        x(
          'The owner of the limit changes it in the configuration of the installation, and the change is recorded in the audit log. This page shows the limit and cannot change it.',
          'Владелец предела меняет его в конфигурации установки, изменение попадает в журнал аудита. Эта страница показывает предел и изменить его не может.',
          'Limita īpašnieks to maina instalācijas konfigurācijā, un izmaiņa tiek ierakstīta audita žurnālā. Šī lapa rāda limitu un mainīt to nevar.',
        ),
      ],
    ],
  };
  const states: Record<string, () => AppSpec> = {
    overview: () => ({
      title,
      frame,
      lead: x(
        `As of ${o.at.now} the installation has spent ${eur(29140)} of its monthly limit of ${eur(LIMIT)}, which is 73%. 70% was passed on 21 Dec 2026.`,
        `По состоянию на ${o.at.now} установка израсходовала ${eur(29140)} из месячного предела ${eur(LIMIT)}, это 73%. Порог 70% пройден 21 декабря 2026.`,
        `Stāvoklis ${o.at.now}: instalācija ir iztērējusi ${eur(29140)} no mēneša limita ${eur(LIMIT)}, tas ir 73%. 70% slieksnis pārsniegts 2026. gada 21. decembrī.`,
      ),
      blocks: [
        {
          kind: 'meter',
          caption: x(`Spending in ${month}. "Now" is the amount this month in every row.`, `Расходы: ${month}. «Сейчас» в каждой строке означает сумму за этот месяц.`, `Tēriņi: ${month}. "Tagad" katrā rindā ir šī mēneša summa.`),
          head: o.meterHead,
          rows: [
            total(29140, actsOn),
            { name: x('Sign-ins', 'Входы', 'Pierakstīšanās'), value: eur(3820), limit: noLimit, basis: o.basis.fact, note: x(`${eur(21)} per 1,000 sign-ins`, `${eur(21)} за 1 000 входов`, `${eur(21)} par 1000 pierakstīšanās reizēm`) },
            { name: x('Operations', 'Операции', 'Operācijas'), value: eur(9650), limit: noLimit, basis: o.basis.fact, note: x(`${eur(193)} per 1,000 operations`, `${eur(193)} за 1 000 операций`, `${eur(193)} par 1000 operācijām`) },
            { name: x('Revocations', 'Отзывы доступа', 'Atsaukumi'), value: eur(410), limit: noLimit, basis: o.basis.fact, note: x(`${eur(82)} per 1,000 revocations`, `${eur(82)} за 1 000 отзывов`, `${eur(82)} par 1000 atsaukumiem`) },
            { name: x('Storage', 'Хранение', 'Glabāšana'), value: eur(7130), limit: noLimit, basis: o.basis.fact, note: x('The database, the archive of events and the backups', 'База данных, архив событий и резервные копии', 'Datubāze, notikumu arhīvs un rezerves kopijas') },
            { name: x('Traffic', 'Трафик', 'Datplūsma'), value: eur(8130), limit: noLimit, basis: o.basis.estimate, note: x('Estimated from the volume sent until the provider states its charge', 'Оценка по отправленному объёму, пока провайдер не назвал сумму', 'Aplēse pēc nosūtītā apjoma, līdz sniedzējs nosauc summu') },
            { name: x('Key service', 'Служба ключей', 'Atslēgu serviss'), value: t.unknown, limit: noLimit, basis: o.basis.none, note: x('Its usage for December has not been reported, so it is not in the total', 'Данные об использовании за декабрь не получены, поэтому в итог она не входит', 'Decembra lietojums nav paziņots, tāpēc kopsummā tas nav iekļauts') },
          ],
        },
        thresholds(1),
        limitFacts,
        {
          kind: 'text',
          text: x(
            'On a self-hosted installation there is no cloud operator: the limit and its owner are your own.',
            'В своей установке оператора облака нет: предел и его владелец ваши собственные.',
            'Pašu instalācijā mākoņa operatora nav: limits un tā īpašnieks ir jūsu pašu.',
          ),
        },
        o.demo,
      ],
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
      blocks: [spending(29140, actsOn), thresholds(1), limitFacts, o.demo],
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
      blocks: [spending(36480, actsOn), effects(false, x('What works at 90% of the limit', 'Что работает на 90% предела', 'Kas darbojas pie 90% limita')), thresholds(2), limitFacts, o.demo],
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
      blocks: [spending(LIMIT, actsOn), effects(true, x('What works and what is stopped at 100% of the limit', 'Что работает и что остановлено на 100% предела', 'Kas darbojas un kas ir apturēts pie 100% limita')), thresholds(3), limitFacts, o.demo],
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
          kind: 'meter',
          caption: x(`Spending in ${month}`, `Расходы: ${month}`, `Tēriņi: ${month}`),
          head: o.meterHead,
          rows: [{ name: x('All spending', 'Все расходы', 'Visi tēriņi'), value: eur(12480), limit: x('Not set', 'Не задан', 'Nav iestatīts'), basis: o.basis.estimate, note: x('Estimates included', 'Включая оценки', 'Ieskaitot aplēses') }],
        },
        effects(true, x('What works and what is stopped while no limit is set', 'Что работает и что остановлено, пока предел не задан', 'Kas darbojas un kas ir apturēts, kamēr limits nav iestatīts')),
        limitFacts,
        o.demo,
      ],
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
        },
      ],
    }),
  };
  return states[state]?.();
};

export const d06b: Record<string, Entry> = {
  'D06-MONITOR': { build: monitor, frame: 'console', nav: 'monitor', base: 'healthy', noun: ['the monitoring panels', 'панели мониторинга', 'uzraudzības paneļi'], part: ['The integration quality panel', 'панель качества интеграций', 'integrāciju kvalitātes panelis'] },
  'D06-CONTROLS': { build: controls, frame: 'console', nav: 'controls', base: 'running', noun: ['the write controls', 'управление записью', 'rakstīšanas vadība'], part: ['The list of connectors', 'список коннекторов', 'savienotāju saraksts'] },
  'D06-RECOVERY': { build: recovery, frame: 'console', nav: 'recovery', base: 'window', noun: ['the recovery state', 'состояние восстановления', 'atkopšanas stāvoklis'], part: ['The list of blocked operations', 'список заблокированных операций', 'bloķēto operāciju saraksts'] },
  'D06-EXPORT': { build: exporting, frame: 'console', nav: 'exports', base: 'list', noun: ['your exports', 'ваши выгрузки', 'jūsu eksporti'], part: ['The expiry of each link', 'сроки действия ссылок', 'saišu derīguma termiņi'] },
  'D06-RETENTION': { build: retention, frame: 'console', nav: 'retention', base: 'policies', noun: ['the retention settings', 'настройки хранения', 'glabāšanas iestatījumi'], part: ['The list of legal holds', 'список юридических удержаний', 'juridisko aizturējumu saraksts'] },
  'D06-ENVIRONMENT': { build: environment, frame: 'console', nav: 'environment', base: 'status', noun: ['the state of the environment', 'состояние среды', 'vides stāvoklis'], part: ['Replication lag', 'отставание репликации', 'replikācijas aizkave'] },
  'D06-COST': { build: cost, frame: 'console', nav: 'cost', base: 'overview', noun: ['the cost figures', 'данные о стоимости', 'izmaksu dati'], part: ['The cost of traffic', 'стоимость трафика', 'datplūsmas izmaksas'] },
};
