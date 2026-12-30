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
  const goes = x('Continues', 'Продолжается', 'Turpinās');
  const kept = [x('Readback', 'Независимое чтение', 'Neatkarīgā nolasīšana'), x('Delivery of receipts', 'Доставка квитанций', 'Kvīšu piegāde'), x('Revocation of access', 'Отзыв доступа', 'Piekļuves atsaukšana'), x('Receipt verification', 'Проверка квитанций', 'Kvīšu pārbaude')];
  return {
    both: x(`${AIR} and ${STORES}`, `${AIR} и ${STORES}`, `${AIR} un ${STORES}`),
    dec: (day: number, time: string) => x(`${day} Dec 2026, ${time} EET`, `${day} декабря 2026, ${time} EET`, `2026. gada ${day}. decembrī, ${time} EET`),
    goes: { text: goes, tone: 'lit' } as Cell,
    // What a pause, a switch and an incident never stop.
    kept: kept.map((name): [string, Cell] => [name, { text: goes, tone: 'lit' }]),
    keptEnds: kept.map((name): [string, string] => [name, goes]),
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
    ack: (value: string, share: number): Measure => ({ name: x('Age of the oldest pending ACK', 'Возраст старейшего ожидающего ACK', 'Vecākā gaidošā ACK vecums'), value, limit: x('60 s', '60 с', '60 s'), share, basis: o.basis.fact }),
    waiting: (value: string): Measure => ({ name: x('Receipts waiting for an ACK', 'Квитанции, ожидающие ACK', 'Kvītis, kas gaida ACK'), value, limit: noLimit, basis: o.basis.fact }),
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
        'All five panels are within their limits in Test. This page shows counts and ages, never the data of an order.',
        'В среде Тест все пять панелей в норме. Здесь показаны количества и возраст, но никогда не данные заказа.',
        'Vidē Tests visi pieci paneļi ir robežās. Šeit redzami skaiti un vecums, bet nekad pasūtījuma dati.',
      ),
      blocks: [
        panels(),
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
      acts: { controls: t.toControls },
      extra: [{ text: x('Fair share of service', 'Равномерность обслуживания', 'Apkalpošanas vienlīdzība'), href: w.state('fairness'), kind: 'quiet' }],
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
          action: { text: x('Open the working instructions', 'Открыть рабочие инструкции', 'Atvērt darba instrukcijas'), href: at(locale, 'D06-ENVIRONMENT/runbooks') },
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
          title: x('Nothing is run again', 'Повторно ничего не выполняется', 'Nekas netiek izpildīts atkārtoti'),
          text: x(
            'The receipt is sent again on schedule with the same event ID. If it ends among the undelivered receipts, resend it from there.',
            'Квитанция отправляется снова по расписанию с тем же идентификатором события. Если она окажется среди недоставленных, отправьте её повторно оттуда.',
            'Kvīts tiek sūtīta vēlreiz pēc grafika ar to pašu notikuma ID. Ja tā nonāk starp nepiegādātajām, sūtiet to atkārtoti no turienes.',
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
      acts: { queue: seeDead },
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
            'Если это затянется, приостановите запись для этого коннектора. Независимое чтение и доставка продолжаются, а исход будет прочитан, когда источник вернётся.',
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
        panels({ facts: [attention, x('The mirror of facts has a gap, so it permits no write for Stores desk.', 'В зеркале фактов разрыв, поэтому оно не разрешает запись для Stores desk.', 'Faktu spogulī ir pārrāvums, tāpēc tas neatļauj rakstīšanu pakalpojumam Stores desk.')] }),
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
          head: [x('Subject', 'Субъект', 'Subjekts'), x('Units served', 'Обслужено единиц', 'Apkalpotās vienības'), x('Share of all', 'Доля от всех', 'Daļa no visām'), x('Equal share', 'Равная доля', 'Vienlīdzīga daļa'), o.meterHead[3]],
          num: [1, 2, 3],
          rows: [22, 21, 20, 19, 18].map((units, n) => ({ cells: [x(`Subject ${n + 1}`, `Субъект ${n + 1}`, `${n + 1}. subjekts`), String(units), `${units}%`, '20', o.basis.fact] })),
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
      extra: [{ text: x('Back to monitoring', 'К мониторингу', 'Atpakaļ uz uzraudzību'), href: w.state('healthy'), kind: 'quiet' }],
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
  const on: Cell = { text: x('Writes on', 'Запись включена', 'Rakstīšana ieslēgta'), tone: 'lit' };
  const off: Cell = { text: x('Paused', 'Приостановлена', 'Apturēta'), tone: 'open' };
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
  const newWrites = x(`New writes to ${t.both}`, `Новая запись для ${t.both}`, `Jauna rakstīšana darbībām ${t.both}`);
  const pause = x('Pause writes', 'Приостановить запись', 'Apturēt rakstīšanu');
  const resume = x('Resume writes', 'Возобновить запись', 'Atsākt rakstīšanu');
  const pausedHead = {
    title: x('Writes are paused for 2 actions', 'Запись приостановлена для 2 действий', 'Rakstīšana apturēta 2 darbībām'),
    lead: x(
      `New writes to ${t.both} are not admitted in Test. Every other action and all reading work.`,
      `Новая запись для ${t.both} в среде Тест не допускается. Остальные действия и всё чтение работают.`,
      `Jauna rakstīšana darbībām ${t.both} vidē Tests netiek pielaista. Pārējās darbības un visa lasīšana darbojas.`,
    ),
    frame: { ...frame, banner: { kind: 'notice', text: x(`Writes are paused for ${t.both}.`, `Запись приостановлена для ${t.both}.`, `Rakstīšana ir apturēta darbībām ${t.both}.`) } as Block },
  };
  const notAdmitted = (name: string) => x(`${name}: new writes are not admitted`, `${name}: новая запись не допускается`, `${name}: jauna rakstīšana netiek pielaista`);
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
    on: { text: x('On', 'Включена', 'Ieslēgta'), tone: 'lit' } as Cell,
    off: (where: string): Cell => ({ text: x('Off', 'Выключена', 'Izslēgta'), tone: 'open', note: where }),
  };
  const states: Record<string, () => AppSpec> = {
    running: () => ({
      title,
      frame,
      lead: x(
        'Writes are on for every scope in Test. A pause stops new writes for one scope; readback, delivery, revocation and receipt verification go on.',
        'В среде Тест запись включена во всех областях. Пауза останавливает новую запись в одной области; независимое чтение, доставка, отзыв и проверка квитанций продолжаются.',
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
            { name: 'reason', label: t.reason, value: reason, required: true, hint: x('Recorded with your name and the time.', 'Записывается с вашим именем и временем.', 'Tiek ierakstīts ar jūsu vārdu un laiku.') },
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
        title: x('Pause writes for 2 actions in Test?', 'Приостановить запись для 2 действий в среде Тест?', 'Apturēt rakstīšanu 2 darbībām vidē Tests?'),
        text: x(
          'This needs the right writes.pause. Your name, the time and the reason are recorded.',
          'Нужно право writes.pause. Ваше имя, время и причина записываются.',
          'Vajadzīgas tiesības writes.pause. Jūsu vārds, laiks un iemesls tiek ierakstīti.',
        ),
        ends: [
          [newWrites, x('Not admitted until you resume', 'Не допускается, пока вы её не возобновите', 'Netiek pielaista, līdz to atsāksiet')],
          [x('Operations already sent', 'Уже отправленные операции', 'Jau nosūtītās operācijas'), x('Not sent again; their outcome is read from the source', 'Повторно не отправляются; их исход читается из источника', 'Netiek sūtītas atkārtoti; to iznākums tiek nolasīts no avota')],
          ...t.keptEnds,
          [x('Other actions and services', 'Остальные действия и сервисы', 'Pārējās darbības un pakalpojumi'), x('Not touched', 'Не затрагиваются', 'Netiek skartas')],
        ],
      },
      acts: {
        pause: {
          text: pause,
          kind: 'ink',
          says: x('New writes to the two actions stop at once. Nothing already accepted is undone.', 'Новая запись для двух действий останавливается сразу. Уже принятое не отменяется.', 'Jauna rakstīšana abām darbībām apstājas uzreiz. Jau pieņemtais netiek atcelts.'),
        },
        cancel: {
          text: x('Keep writes on', 'Оставить запись', 'Atstāt rakstīšanu'),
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
            'It ended at 13:50 EET with no lost and no repeated effect, so the pause can end.',
            'Она закончилась в 13:50 EET: ни потерянных, ни повторных эффектов нет, так что паузу можно снять.',
            'Tā beidzās 13:50 EET: nav ne zaudētu, ne atkārtotu efektu, tāpēc apturēšanu var beigt.',
          ),
        },
      ],
      blocks: pausedBody,
      acts: { resume },
    }),
    'resume-confirm': () => ({
      ...pausedHead,
      blocks: pausedBody,
      dialog: {
        title: x('Resume writes for 2 actions?', 'Возобновить запись для 2 действий?', 'Atsākt rakstīšanu 2 darbībām?'),
        text: x(
          'This needs the right writes.pause. The pause stays in the audit log with who set it and who ended it.',
          'Нужно право writes.pause. Пауза остаётся в журнале аудита: кто её поставил и кто снял.',
          'Vajadzīgas tiesības writes.pause. Apturēšana paliek audita žurnālā: kas to uzlika un kas noņēma.',
        ),
        ends: [
          [newWrites, x('Admitted again at once', 'Снова допускается сразу', 'Atkal tiek pielaista uzreiz')],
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
            [x('Every switch', 'Каждое переключение', 'Katrs slēdzis'), x('Recorded with who changed it and when', 'Записывается: кто изменил и когда', 'Tiek ierakstīts, kas to mainīja un kad')],
          ],
        },
      ],
      acts: { back: x('Back to write controls', 'К управлению записью', 'Uz rakstīšanas vadību') },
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
  const pausedSince: Cell = { text: x('Paused since 12:44 EET', 'Приостановлена с 12:44 EET', 'Apturēta kopš 12:44 EET'), tone: 'open' };
  const states: Record<string, () => AppSpec> = {
    window: () => ({
      title: x('A possible loss window', 'Окно возможной потери', 'Iespējamā zuduma logs'),
      frame,
      lead: x(
        `The database switched to its standby at 12:43 EET. A write confirmed in the window ${o.lossWindow} may be lost, so 3 operations may not be sent again until they are reconciled.`,
        `База данных переключилась на резерв в 12:43 EET. Запись, подтверждённая в окне ${o.lossWindow}, могла потеряться, поэтому 3 операции нельзя отправлять повторно, пока они не сверены.`,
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
          head: [t.cols.operation, t.cols.action, x('Recorded before the switch', 'Записано до переключения', 'Ierakstīts pirms pārslēgšanas'), x('Now', 'Сейчас', 'Tagad')],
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
            [x(`Writes to ${t.both}`, `Запись для ${t.both}`, `Rakstīšana darbībām ${t.both}`), pausedSince],
          ],
        },
        o.demo,
      ],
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
        [x('Lost effects', 'Потерянные эффекты', 'Zaudēti efekti'), { text: x('None', 'Нет', 'Nav'), tone: 'held' }],
        [x('Repeated effects', 'Повторные эффекты', 'Atkārtoti efekti'), { text: x('None', 'Нет', 'Nav'), tone: 'held' }],
        [x('Writes', 'Запись', 'Rakstīšana'), { text: x('Still paused for 2 actions', 'Ещё приостановлена для 2 действий', 'Vēl apturēta 2 darbībām'), tone: 'open' }],
      ],
      top: [
        {
          kind: 'notice',
          title: x('Resume writes', 'Возобновите запись', 'Atsāciet rakstīšanu'),
          text: x(
            `Writes to ${t.both} are still paused. The pause is ended in the write controls.`,
            `Запись для ${t.both} ещё приостановлена. Пауза снимается в управлении записью.`,
            `Rakstīšana darbībām ${t.both} vēl ir apturēta. Apturēšanu beidz rakstīšanas vadībā.`,
          ),
        },
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('3 operations reconciled on 29 Dec 2026 at 13:50 EET', '3 операции сверены 29 декабря 2026 в 13:50 EET', '3 operācijas salīdzinātas 2026. gada 29. decembrī 13:50 EET'),
          head: [t.cols.operation, t.cols.action, t.cols.outcome, x('How it was established', 'Как установлен', 'Kā noteikts')],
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
              title: x('Pause writes for the affected scope', 'Приостановите запись в затронутой области', 'Apturiet rakstīšanu skartajā tvērumā'),
              status: x('Operator', 'Оператор', 'Operators'),
              note: x('Readback, delivery, revocation and receipt verification go on.', 'Независимое чтение, доставка, отзыв и проверка квитанций продолжаются.', 'Neatkarīgā nolasīšana, piegāde, atsaukšana un kvīšu pārbaude turpinās.'),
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
              title: x('Resume writes', 'Возобновите запись', 'Atsāciet rakstīšanu'),
              status: x('Operator', 'Оператор', 'Operators'),
              note: x('Only when no discrepancy is left. An open discrepancy stays blocked and goes to an investigation.', 'Только когда расхождений не осталось. Открытое расхождение остаётся заблокированным и уходит в расследование.', 'Tikai tad, kad neatbilstību vairs nav. Atvērta neatbilstība paliek bloķēta un nonāk izmeklēšanā.'),
            },
          ],
        },
        { kind: 'facts', rows: [[x('Last rehearsed on a clean host', 'Последняя репетиция на чистом хосте', 'Pēdējais mēģinājums uz tīra resursdatora'), o.at.restoreDrill]] },
      ],
      acts: { back: x('Back to recovery', 'К восстановлению', 'Atpakaļ uz atkopšanu') },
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
  const label = { export: x('Export', 'Выгрузка', 'Eksports'), redaction: x('Redaction', 'Маскирование', 'Maskēšana'), until: x('Link valid until', 'Ссылка действует до', 'Saite derīga līdz') };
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
      extra: [
        { text: x('An expired export', 'Истёкшая выгрузка', 'Beidzies eksports'), href: w.state('expired'), kind: 'plain' },
        { text: x('A scope-limited export', 'Ограниченная выгрузка', 'Ierobežots eksports'), href: w.state('scope-limited'), kind: 'plain' },
      ],
      blocks: [
        {
          kind: 'table',
          caption: x(`6 exports of ${ORG.name}, environment Test, newest first`, `6 выгрузок ${ORG.name}, среда Тест, сначала новые`, `6 ${ORG.name} eksporti, vide Tests, jaunākie vispirms`),
          head: [label.export, t.scope, x('Requested by', 'Кто запросил', 'Kas pieprasīja'), t.cols.state, label.until],
          rows: [
            { cells: [id(OPS_IDS.export), x(`${scope}, masked`, `${scope}, с маскированием`, `${scope}, maskēts`), STAFF.operator, ready, t.dec(30, '13:55')] },
            { cells: [id(EXPORTS[0]), x('Audit log, December 2026', 'Журнал аудита, декабрь 2026', 'Audita žurnāls, 2026. gada decembris'), STAFF.auditor, ready, t.dec(30, '09:20')] },
            { cells: [id(EXPORTS[1]), x('One subject, on their request', 'Один субъект, по его запросу', 'Viens subjekts, pēc viņa pieprasījuma'), STAFF.admin, expired, t.dec(28, '16:05')] },
            {
              cells: [
                id(EXPORTS[2]),
                x('Operations of Stores desk, November 2026', 'Операции Stores desk, ноябрь 2026', 'Stores desk operācijas, 2026. gada novembris'),
                STAFF.operator,
                { text: x('Failed', 'Ошибка', 'Neizdevās'), tone: 'alert', note: x('Nothing was published', 'Ничего не опубликовано', 'Nekas nav publicēts') },
                x('No link', 'Ссылки нет', 'Saites nav'),
              ],
            },
            { cells: [id(EXPORTS[3]), x('Operations, November 2026, masked', 'Операции, ноябрь 2026, с маскированием', 'Operācijas, 2026. gada novembris, maskēts'), STAFF.operator, expired, t.dec(2, '10:30')] },
            { cells: [id(EXPORTS[4]), x('Audit log, November 2026', 'Журнал аудита, ноябрь 2026', 'Audita žurnāls, 2026. gada novembris'), STAFF.auditor, expired, t.dec(2, '10:12')] },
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
        `The link works for 24 hours, until ${t.dec(30, '13:55')}. After that the file is deleted and has to be requested again.`,
        `Ссылка действует 24 часа, до ${t.dec(30, '13:55')}. После этого файл удаляется, и его нужно запросить заново.`,
        `Saite darbojas 24 stundas, līdz ${t.dec(30, '13:55')}. Pēc tam fails tiek dzēsts, un tas jāpieprasa vēlreiz.`,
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
      acts: { back: x('Back to exports', 'К выгрузкам', 'Atpakaļ uz eksportiem') },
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
      acts: { back: toPolicies },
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
          [x('Payload of 212 operations', 'Содержимое 212 операций', '212 operāciju saturs'), x('Removed for good', 'Удаляется навсегда', 'Tiek dzēsts neatgriezeniski')],
          [x('Marker of each operation', 'Отметка каждой операции', 'Katras operācijas atzīme'), x(`Stays: ${marker}`, `Остаётся: ${marker}`, `Paliek: ${marker}`)],
          [x('Used keys', 'Использованные ключи', 'Izmantotās atslēgas'), x('Still cannot create a new effect', 'По-прежнему не могут создать новый эффект', 'Joprojām nevar radīt jaunu efektu')],
          [x('Issued receipts', 'Выданные квитанции', 'Izsniegtās kvītis'), x('Stay verifiable: signature and digest are kept', 'Остаются проверяемыми: подпись и дайджест сохраняются', 'Paliek pārbaudāmas: paraksts un jaucējvērtība saglabājas')],
          [x('Data under a legal hold', 'Данные под юридическим удержанием', 'Dati ar juridisko aizturējumu'), x('Skipped. None of it is in this run', 'Пропускаются. В этом запуске таких нет', 'Tiek izlaisti. Šajā izpildē tādu nav')],
          [x('Backups', 'Резервные копии', 'Rezerves kopijas'), x('Expire on their own dates within 30 days', 'Истекают в свои сроки в течение 30 дней', 'Beidzas savos termiņos 30 dienu laikā')],
        ],
      },
      acts: {
        delete: {
          text: x('Delete for good', 'Удалить навсегда', 'Dzēst neatgriezeniski'),
          kind: 'ink',
          says: x('The payloads are removed now. The markers, the used keys and the receipts stay.', 'Содержимое удаляется сейчас. Отметки, использованные ключи и квитанции остаются.', 'Saturs tiek dzēsts tagad. Atzīmes, izmantotās atslēgas un kvītis paliek.'),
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
        'The detail of 212 operations is gone for good. Their used keys still cannot create a new effect, and every issued receipt can still be verified.',
        'Детальные данные 212 операций удалены навсегда. Их использованные ключи по-прежнему не могут создать новый эффект, а каждую выданную квитанцию всё ещё можно проверить.',
        '212 operāciju detalizētie dati ir dzēsti neatgriezeniski. To izmantotās atslēgas joprojām nevar radīt jaunu efektu, un katru izsniegto kvīti joprojām var pārbaudīt.',
      ),
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Removed', 'Удалено', 'Dzēsts'),
              status: { text: x('For good', 'Навсегда', 'Neatgriezeniski'), tone: 'over' },
              rows: [[classes.detail, x('The payload of 212 operations older than 90 days', 'Содержимое 212 операций старше 90 дней', '212 operāciju saturs, kas vecāks par 90 dienām')]],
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
          head: [x('Class of data', 'Класс данных', 'Datu klase'), x('Removed', 'Удалено', 'Dzēsts'), x('Skipped by a hold', 'Пропущено из-за удержания', 'Izlaists aizturējuma dēļ'), x('Markers left', 'Осталось отметок', 'Atstātās atzīmes'), o.meterHead[3]],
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
      acts: { back: toPolicies },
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
  const inRegion = CLOUD_ORGS.filter((org) => org.region === OPS_IDS.region).length;
  const inText = x('reached in text', 'связь текстом', 'saziņa tekstā');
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
  };
  // The state of the environment one minute after the primary database failed: the measures, then the place and the people.
  const measures: Block = {
    kind: 'meter',
    caption: x(
      'Measures of the environment on 29 Dec 2026 at 12:41 EET. Each row names its own period.',
      'Показатели среды на 29 декабря 2026, 12:41 EET. У каждой строки свой период.',
      'Vides rādītāji 2026. gada 29. decembrī 12:41 EET. Katrai rindai ir savs periods.',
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
        name: x('Saturation of the database', 'Насыщение базы данных', 'Datubāzes piesātinājums'),
        note: x('The primary does not answer, so it cannot be read', 'Основная база не отвечает, поэтому прочитать нельзя', 'Primārā datubāze neatbild, tāpēc nolasīt nevar'),
        value: t.unknown,
        limit: x('80% of connections', '80% соединений', '80% savienojumu'),
        basis: o.basis.none,
      },
      {
        name: x('Saturation of the workers', 'Насыщение обработчиков', 'Apstrādātāju piesātinājums'),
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
      [t.installation, x('Managed cloud: the page its cloud operator sees', 'Управляемое облако: страница, которую видит его оператор', 'Pārvaldīts mākonis: lapa, ko redz tā operators')],
      [x('Region', 'Регион', 'Reģions'), [region, x('primary, not answering', 'основной, не отвечает', 'primārais, neatbild')]],
      [x('Standby', 'Резерв', 'Rezerve'), [standby, x('ready to take over', 'готов принять нагрузку', 'gatava pārņemt')]],
      [x(`Organizations in ${OPS_IDS.region}`, `Организации в ${OPS_IDS.region}`, `Organizācijas reģionā ${OPS_IDS.region}`), x(`${inRegion} of ${CLOUD_ORGS.length}`, `${inRegion} из ${CLOUD_ORGS.length}`, `${inRegion} no ${CLOUD_ORGS.length}`)],
      [label.version, VERSION.now],
      [x('On duty', 'На дежурстве', 'Dežūrā'), [STAFF.operator, inText]],
      [x('Backup on duty', 'Резервный дежурный', 'Rezerves dežurants'), [STAFF.dutyBackup, inText]],
      [x('Next handover', 'Следующая передача дежурства', 'Nākamā dežūras nodošana'), o.at.handover],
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
      [x('Incident', 'Инцидент', 'Incidents'), { text: x(`${OPS_IDS.incident}, open`, `${OPS_IDS.incident}, открыт`, `${OPS_IDS.incident}, atvērts`), tone: 'alert' }],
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
      'The last copy was taken on 29 Dec 2026 at 03:00 EET and passed its daily check at 03:40 EET. You run these copies yourself.',
      'Последняя копия снята 29 декабря 2026 в 03:00 EET и прошла ежедневную проверку в 03:40 EET. Эти копии вы ведёте сами.',
      'Pēdējā kopija uzņemta 2026. gada 29. decembrī 03:00 EET un izturēja ikdienas pārbaudi 03:40 EET. Šīs kopijas jūs uzturat pats.',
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
      head: [x('Taken', 'Снята', 'Uzņemta'), x('Kept where', 'Где хранится', 'Kur glabājas'), x('Daily check', 'Ежедневная проверка', 'Ikdienas pārbaude'), x('Age', 'Возраст', 'Vecums'), o.meterHead[3]],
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
          title: x('Switch to the standby', 'Переключитесь на резерв', 'Pārslēdziet uz rezervi'),
          text: x(
            'New writes fail while the primary is down. The switch asks once more and states what it suspends before anything changes.',
            'Пока основная база недоступна, новая запись не проходит. Перед переключением вас спросят ещё раз и сначала скажут, что оно приостановит.',
            'Kamēr primārā datubāze nav pieejama, jauna rakstīšana neizdodas. Pirms pārslēgšanas jums pajautās vēlreiz un vispirms pateiks, ko tā aptur.',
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
          [x('Writes confirmed after 12:40:10 EET', 'Запись, подтверждённая после 12:40:10 EET', 'Rakstīšana, kas apstiprināta pēc 12:40:10 EET'), x('May be lost: the standby never received them', 'Могла потеряться: резерв её не получил', 'Var būt zudusi: rezerve to nesaņēma')],
          [x('Operations in that window', 'Операции в этом окне', 'Operācijas šajā logā'), blocked],
          [x('New writes', 'Новая запись', 'Jauna rakstīšana'), x(`Refused during the switch, then served from ${OPS_IDS.regionStandby}`, `Отклоняется во время переключения, затем обслуживается из ${OPS_IDS.regionStandby}`, `Pārslēgšanas laikā tiek noraidīta, pēc tam apkalpo ${OPS_IDS.regionStandby}`)],
          ...t.keptEnds,
          [OPS_IDS.region, x('Stops serving. Switching back is a decision of its own', 'Перестаёт обслуживать. Обратное переключение — отдельное решение', 'Pārstāj apkalpot. Pārslēgšana atpakaļ ir atsevišķs lēmums')],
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
          says: x('Nothing changes. New writes keep failing while the primary is down.', 'Ничего не меняется. Новая запись не проходит, пока основная база недоступна.', 'Nekas nemainās. Jauna rakstīšana neizdodas, kamēr primārā datubāze nav pieejama.'),
        },
      },
    }),
    switched: () => ({
      title: x(`Switched to ${OPS_IDS.regionStandby}`, `Переключено на ${OPS_IDS.regionStandby}`, `Pārslēgts uz ${OPS_IDS.regionStandby}`),
      frame: cloud,
      lead: x(
        `${OPS_IDS.regionStandby} has served since 12:43 EET. A write confirmed in the window ${o.lossWindow} may be lost, so 3 operations are blocked until they are reconciled.`,
        `${OPS_IDS.regionStandby} обслуживает с 12:43 EET. Запись, подтверждённая в окне ${o.lossWindow}, могла потеряться, поэтому 3 операции заблокированы до сверки.`,
        `${OPS_IDS.regionStandby} apkalpo kopš 12:43 EET. Logā ${o.lossWindow} apstiprināta rakstīšana var būt zudusi, tāpēc 3 operācijas ir bloķētas līdz salīdzināšanai.`,
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Reconcile before anything is sent again', 'Сверьте, прежде чем что-то отправлять повторно', 'Salīdziniet, pirms kaut ko sūtāt atkārtoti'),
          text: x(
            'Recovery lists the 3 operations of the window and starts the comparison. It only reads.',
            'В восстановлении перечислены 3 операции из окна, оттуда запускается сравнение. Оно только читает.',
            'Atkopšanā ir uzskaitītas 3 loga operācijas, un no turienes sāk salīdzināšanu. Tā tikai lasa.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Suspended', 'Приостановлено', 'Apturēts'),
              status: { text: x('Until reconciled', 'До сверки', 'Līdz salīdzināšanai'), tone: 'alert' },
              rows: [
                [windowOps, blocked],
                [x(`Writes to ${t.both}`, `Запись для ${t.both}`, `Rakstīšana darbībām ${t.both}`), x(`Paused by ${STAFF.operator} at 12:44 EET`, `Приостановлена: ${STAFF.operator}, 12:44 EET`, `Apturēja ${STAFF.operator} 12:44 EET`)],
              ],
            },
            { title: x('Continues', 'Продолжается', 'Turpinās'), status: t.goes, rows: [[x('Writes to every other action', 'Запись для остальных действий', 'Rakstīšana pārējām darbībām'), x(`Served from ${OPS_IDS.regionStandby}`, `Обслуживается из ${OPS_IDS.regionStandby}`, `Apkalpo ${OPS_IDS.regionStandby}`)], ...t.kept] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Serving region', 'Обслуживающий регион', 'Apkalpojošais reģions'), standby],
            [x('Switched', 'Переключено', 'Pārslēgts'), [o.at.switched, STAFF.cloud]],
            [x('Window of possible loss', 'Окно возможной потери', 'Iespējamā zuduma logs'), o.lossWindow],
            [label.version, [VERSION.now, { text: x('Roll back the version', 'Откатить версию', 'Atritināt versiju'), href: w.to('rollback') }]],
          ],
        },
        o.demo,
      ],
      acts: { recovery: t.toRecovery },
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
      acts: { status: t.toEnvironment },
    }),
    'provider-failing': () => ({
      title: x('A provider is failing', 'Сбой у провайдера', 'Sniedzēja kļūme'),
      frame: cloud,
      lead: x(
        'The mail provider is deferring messages. The identity provider, the key service and storage answer.',
        'Почтовый провайдер откладывает письма. Провайдер идентификации, служба ключей и хранилище отвечают.',
        'Pasta sniedzējs aizkavē vēstules. Identitātes sniedzējs, atslēgu serviss un krātuve atbild.',
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Tell the lead of the open incident', 'Сообщите ведущему открытого инцидента', 'Paziņojiet atvērtā incidenta vadītājam'),
          text: x(
            `${OPS_IDS.incident} is open and ${STAFF.operator} leads it. Nothing has to be sent again by hand: deferred mail is retried.`,
            `${OPS_IDS.incident} открыт, его ведёт ${STAFF.operator}. Вручную ничего отправлять не нужно: отложенные письма отправляются повторно.`,
            `${OPS_IDS.incident} ir atvērts, un to vada ${STAFF.operator}. Ar roku nekas nav jāsūta atkārtoti: aizkavētās vēstules tiek sūtītas vēlreiz.`,
          ),
        },
      ],
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Identity provider (IdP)', 'Провайдер идентификации (IdP)', 'Identitātes sniedzējs (IdP)'),
              status: answering,
              rows: [
                [label.used, x('Sign-in of staff and members', 'Вход сотрудников и участников', 'Darbinieku un dalībnieku pierakstīšanās')],
                [label.ifDown, x('Nobody new signs in; open sessions go on until they end', 'Новых входов нет; открытые сеансы работают до своего конца', 'Jaunu pierakstīšanos nav; atvērtās sesijas darbojas līdz beigām')],
                [label.probe, x('14:09 EET, answered', '14:09 EET, ответил', '14:09 EET, atbildēja')],
              ],
            },
            {
              title: x('Key service (KMS)', 'Служба ключей (KMS)', 'Atslēgu serviss (KMS)'),
              status: answering,
              rows: [
                [label.used, x('Signing receipts and reading secrets by reference', 'Подпись квитанций и чтение секретов по ссылке', 'Kvīšu parakstīšana un noslēpumu lasīšana pēc atsauces')],
                [label.ifDown, x('No new receipt is signed; issued receipts stay verifiable', 'Новые квитанции не подписываются; выданные остаются проверяемыми', 'Jaunas kvītis netiek parakstītas; izsniegtās paliek pārbaudāmas')],
                [label.probe, x('14:09 EET, answered', '14:09 EET, ответила', '14:09 EET, atbildēja')],
              ],
            },
            {
              title: x('Storage', 'Хранилище', 'Krātuve'),
              status: answering,
              rows: [
                [label.used, x('Backups, the archive of events and export files', 'Резервные копии, архив событий и файлы выгрузок', 'Rezerves kopijas, notikumu arhīvs un eksporta faili')],
                [label.ifDown, x('Exports and backups wait; operations go on', 'Выгрузки и копии ждут; операции продолжаются', 'Eksporti un kopijas gaida; operācijas turpinās')],
                [label.probe, x('14:09 EET, answered', '14:09 EET, ответило', '14:09 EET, atbildēja')],
              ],
            },
            {
              title: x('Mail', 'Почта', 'Pasts'),
              status: { text: x('Deferring messages', 'Откладывает письма', 'Aizkavē vēstules'), tone: 'alert' },
              rows: [
                [x('Since', 'Начало', 'Sākums'), t.dec(29, '13:58')],
                [x('What waits', 'Что ждёт', 'Kas gaida'), x('Email notices. Each is retried until it no longer matters', 'Уведомления по почте. Каждое отправляется повторно, пока оно ещё имеет смысл', 'E-pasta paziņojumi. Katrs tiek sūtīts atkārtoti, kamēr tam vēl ir jēga')],
                [x('What still reaches people', 'Что всё же доходит до людей', 'Kas joprojām sasniedz cilvēkus'), x('Notices in the cabinet, the public status page and the text channel of duty', 'Уведомления в кабинете, публичная страница состояния и текстовый канал дежурных', 'Paziņojumi kabinetā, publiskā statusa lapa un dežurantu teksta kanāls')],
                [label.probe, x('14:09 EET, deferred', '14:09 EET, отложено', '14:09 EET, aizkavēts')],
              ],
            },
          ],
        },
      ],
      acts: { incident: x(`Open ${OPS_IDS.incident}`, `Открыть ${OPS_IDS.incident}`, `Atvērt ${OPS_IDS.incident}`) },
    }),
    backups: () => ({
      ...backupsHead,
      blocks: backupsBody(true),
      acts: { restore: { text: x('Restore from a copy', 'Восстановить из копии', 'Atjaunot no kopijas'), kind: 'quiet' }, back: { text: t.toEnvironment, kind: 'plain' } },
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
          [x('Writes', 'Запись', 'Rakstīšana'), x('Refused while the restore runs', 'Отклоняется, пока идёт восстановление', 'Tiek noraidīta, kamēr notiek atjaunošana')],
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
        `${STAFF.operator} is on duty and ${STAFF.dutyBackup} is the backup until ${o.at.handover}. Both are reached in text; a call is never required.`,
        `На дежурстве ${STAFF.operator}, резервный дежурный — ${STAFF.dutyBackup}, до ${o.at.handover}. С обоими связываются текстом; звонок никогда не обязателен.`,
        `Dežūrā ir ${STAFF.operator}, rezerves dežurants ir ${STAFF.dutyBackup}, līdz ${o.at.handover}. Abus sasniedz tekstā; zvans nekad nav obligāts.`,
      ),
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('On duty now', 'На дежурстве сейчас', 'Pašlaik dežūrā'),
              status: STAFF.operator,
              rows: [
                [x('Reached', 'Связь', 'Saziņa'), x('In text, through the duty channel', 'Текстом, через канал дежурных', 'Tekstā, dežurantu kanālā')],
                [x('Text delivery last checked', 'Доставка текста проверена', 'Teksta piegāde pēdējoreiz pārbaudīta'), { text: x('29 Dec 2026, 09:05 EET: delivered and answered', '29 декабря 2026, 09:05 EET: доставлено, ответ получен', '2026. gada 29. decembrī, 09:05 EET: piegādāts un atbildēts'), tone: 'held' }],
                [x('Leads now', 'Сейчас ведёт', 'Pašlaik vada'), { text: OPS_IDS.incident, code: true }],
              ],
            },
            {
              title: x('Backup', 'Резервный дежурный', 'Rezerves dežurants'),
              status: STAFF.dutyBackup,
              rows: [
                [x('Reached', 'Связь', 'Saziņa'), x('In text, through the duty channel', 'Текстом, через канал дежурных', 'Tekstā, dežurantu kanālā')],
                [x('Is told', 'Когда уведомляется', 'Tiek informēts'), x('When there is no answer after half of the target time', 'Если ответа нет за половину целевого срока', 'Ja atbildes nav pēc puses mērķa laika')],
              ],
            },
          ],
        },
        { kind: 'facts', rows: [[x('Next handover', 'Следующая передача дежурства', 'Nākamā dežūras nodošana'), [o.at.handover, x(`to ${STAFF.dutyBackup}`, `принимает ${STAFF.dutyBackup}`, `pārņem ${STAFF.dutyBackup}`)]]] },
        { kind: 'head', text: x('Handover log', 'Журнал передачи', 'Nodošanas žurnāls') },
        {
          kind: 'history',
          items: [
            { time: t.dec(29, '12:41'), who: STAFF.operator, what: x(`Took the lead of ${OPS_IDS.incident}. ${STAFF.dutyBackup} was told in text.`, `Взяла на себя ${OPS_IDS.incident}. ${STAFF.dutyBackup} уведомлён текстом.`, `Uzņēmās vadīt ${OPS_IDS.incident}. ${STAFF.dutyBackup} informēts tekstā.`) },
            { time: t.dec(29, '09:00'), who: STAFF.dutyBackup, what: x(`Handed over to ${STAFF.operator}. Nothing open; the backup of 03:00 EET passed its check.`, `Передал дежурство: ${STAFF.operator}. Открытого нет; копия от 03:00 EET прошла проверку.`, `Nodeva dežūru: ${STAFF.operator}. Nekā atvērta nav; 03:00 EET kopija izturēja pārbaudi.`) },
            { time: t.dec(28, '09:00'), who: STAFF.operator, what: x(`Handed over to ${STAFF.dutyBackup}. Nothing open.`, `Передала дежурство: ${STAFF.dutyBackup}. Открытого нет.`, `Nodeva dežūru: ${STAFF.dutyBackup}. Nekā atvērta nav.`) },
          ],
        },
        {
          kind: 'table',
          caption: x(
            'Internal targets of the managed cloud profile. They are not a public promise.',
            'Внутренние цели профиля управляемого облака. Это не публичное обещание.',
            'Pārvaldītā mākoņa profila iekšējie mērķi. Tie nav publisks solījums.',
          ),
          head: [x('Severity', 'Серьёзность', 'Smagums'), x('First reaction', 'Первая реакция', 'Pirmā reakcija'), x('First message', 'Первое сообщение', 'Pirmais ziņojums'), x('Updates', 'Обновления', 'Atjauninājumi')],
          rows: [
            { cells: [o.sev.sev1, x('Within 15 minutes', 'До 15 минут', '15 minūšu laikā'), x('Within 30 minutes of a confirmed effect', 'До 30 минут после подтверждения влияния', '30 minūšu laikā pēc apstiprinātas ietekmes'), x('Every 30 minutes', 'Каждые 30 минут', 'Ik pēc 30 minūtēm')] },
            { cells: [o.sev.sev2, x('Within 1 hour', 'До 1 часа', '1 stundas laikā'), x('No target of its own', 'Своей цели нет', 'Sava mērķa nav'), x('Every 2 hours', 'Каждые 2 часа', 'Ik pēc 2 stundām')] },
            { cells: [o.sev.sev3, x('Within one working day', 'В течение рабочего дня', 'Vienas darba dienas laikā'), x('No target of its own', 'Своей цели нет', 'Sava mērķa nav'), x('No target of its own', 'Своей цели нет', 'Sava mērķa nav')] },
          ],
        },
      ],
      acts: { back: t.toEnvironment },
    }),
    incidents: () => ({
      title: x('Incidents', 'Инциденты', 'Incidenti'),
      frame: cloud,
      lead: x('One incident is open and one is closed. Open incidents come first.', 'Один инцидент открыт и один закрыт. Открытые идут первыми.', 'Viens incidents ir atvērts un viens slēgts. Atvērtie ir pirmie.'),
      blocks: [
        {
          kind: 'table',
          caption: x('2 incidents: 1 open, 1 closed', '2 инцидента: 1 открыт, 1 закрыт', '2 incidenti: 1 atvērts, 1 slēgts'),
          head: [x('Incident', 'Инцидент', 'Incidents'), x('Severity', 'Серьёзность', 'Smagums'), x('What it touched', 'Что затронул', 'Ko skāra'), x('Who leads', 'Кто ведёт', 'Kas vada'), t.cols.state],
          rows: [
            {
              cells: [
                { text: OPS_IDS.incident, code: true, href: w.to('open'), note: x(`Since ${o.at.failed}`, `Начало: ${o.at.failed}`, `Sākums: ${o.at.failed}`) },
                o.sev.sev2,
                x(`Writes of organizations in ${OPS_IDS.region}`, `Запись организаций в ${OPS_IDS.region}`, `Organizāciju rakstīšana reģionā ${OPS_IDS.region}`),
                STAFF.operator,
                { text: x('Open', 'Открыт', 'Atvērts'), tone: 'alert' },
              ],
            },
            {
              cells: [
                { text: OPS_IDS.incidentOld, code: true, note: x('9 Dec 2026, 10:15 to 16:40 EET', '9 декабря 2026, 10:15–16:40 EET', '2026. gada 9. decembrī, 10:15–16:40 EET') },
                o.sev.sev3,
                x('Email notices were late', 'Уведомления по почте опаздывали', 'E-pasta paziņojumi kavējās'),
                STAFF.dutyBackup,
                { text: x('Closed', 'Закрыт', 'Slēgts'), tone: 'over' },
              ],
            },
          ],
        },
        o.demo,
      ],
    }),
    incident: () => ({
      title: x(`Database failure in ${OPS_IDS.region}`, `Сбой базы данных в ${OPS_IDS.region}`, `Datubāzes kļūme reģionā ${OPS_IDS.region}`),
      crumb: OPS_IDS.incident,
      frame: cloud,
      lead: x(
        `The primary database failed at 12:40 EET, and ${OPS_IDS.regionStandby} has served since 12:43 EET. Reconciliation found no lost and no repeated effect; writes to two actions are still paused.`,
        `Основная база данных отказала в 12:40 EET, с 12:43 EET обслуживает ${OPS_IDS.regionStandby}. Сверка не нашла ни потерянных, ни повторных эффектов; запись для двух действий ещё приостановлена.`,
        `Primārā datubāze atteica 12:40 EET, un kopš 12:43 EET apkalpo ${OPS_IDS.regionStandby}. Salīdzināšana neatrada ne zaudētus, ne atkārtotus efektus; rakstīšana divām darbībām vēl ir apturēta.`,
      ),
      marks: [
        [x('Severity', 'Серьёзность', 'Smagums'), o.sev.sev2],
        [t.cols.state, { text: x('Open: writes still paused', 'Открыт: запись ещё приостановлена', 'Atvērts: rakstīšana vēl apturēta'), tone: 'open' }],
        [x('Since', 'Начало', 'Sākums'), o.at.failed],
      ],
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Suspended now', 'Приостановлено сейчас', 'Pašlaik apturēts'),
              status: { text: x('Writes to 2 actions', 'Запись для 2 действий', 'Rakstīšana 2 darbībām'), tone: 'alert' },
              rows: [
                [AIR, x(`${SERVICES.air.name}: new writes not admitted since 12:44 EET`, `${SERVICES.air.name}: новая запись не допускается с 12:44 EET`, `${SERVICES.air.name}: jauna rakstīšana netiek pielaista kopš 12:44 EET`)],
                [STORES, x(`${SERVICES.stores.name}: new writes not admitted since 12:44 EET`, `${SERVICES.stores.name}: новая запись не допускается с 12:44 EET`, `${SERVICES.stores.name}: jauna rakstīšana netiek pielaista kopš 12:44 EET`)],
              ],
            },
            { title: t.working, status: t.goes, rows: [...t.kept, [x('Every other action', 'Все остальные действия', 'Visas pārējās darbības'), t.goes]] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Leads', 'Ведёт', 'Vada'), [STAFF.operator, inText]],
            [x('Backup', 'Резервный дежурный', 'Rezerves dežurants'), [STAFF.dutyBackup, inText]],
            [x('Next update due', 'Следующее обновление', 'Nākamais atjauninājums'), [t.dec(29, '15:05'), x('2 hours after the last one, by the internal target', 'через 2 часа после предыдущего, по внутренней цели', '2 stundas pēc iepriekšējā, pēc iekšējā mērķa')]],
            [x('Touched', 'Затронуто', 'Skarts'), x(`Organizations in ${OPS_IDS.region}: ${inRegion} of ${CLOUD_ORGS.length}`, `Организации в ${OPS_IDS.region}: ${inRegion} из ${CLOUD_ORGS.length}`, `Organizācijas reģionā ${OPS_IDS.region}: ${inRegion} no ${CLOUD_ORGS.length}`)],
          ],
        },
        {
          kind: 'notice',
          alert: true,
          title: x('Next step: resume writes', 'Следующий шаг: возобновить запись', 'Nākamais solis: atsākt rakstīšanu'),
          text: x(
            'Reconciliation is finished, so the pause on the two actions can end. It is the one step left before this incident is closed.',
            'Сверка завершена, так что паузу для двух действий можно снять. Это единственный шаг, оставшийся до закрытия инцидента.',
            'Salīdzināšana ir pabeigta, tāpēc abu darbību apturēšanu var beigt. Tas ir vienīgais solis, kas palicis līdz incidenta slēgšanai.',
          ),
          action: w.link('controls', t.toControls),
        },
        { kind: 'head', text: x('Timeline, 29 Dec 2026', 'Хронология, 29 декабря 2026', 'Notikumu gaita, 2026. gada 29. decembris') },
        {
          kind: 'history',
          items: [
            { time: '12:40 EET', who: x('Monitoring', 'Мониторинг', 'Uzraudzība'), what: x(`Alert: the primary database of ${OPS_IDS.region} does not answer.`, `Оповещение: основная база данных ${OPS_IDS.region} не отвечает.`, `Brīdinājums: reģiona ${OPS_IDS.region} primārā datubāze neatbild.`) },
            { time: '12:41 EET', who: STAFF.operator, what: x(`Took the lead. ${STAFF.dutyBackup} was told as the backup.`, `Взяла инцидент на себя. ${STAFF.dutyBackup} уведомлён как резервный дежурный.`, `Uzņēmās vadību. ${STAFF.dutyBackup} informēts kā rezerves dežurants.`) },
            { time: '12:43 EET', who: STAFF.cloud, what: x(`Switched to ${OPS_IDS.regionStandby}. Window of possible loss: ${o.lossWindow}.`, `Переключила на ${OPS_IDS.regionStandby}. Окно возможной потери: ${o.lossWindow}.`, `Pārslēdza uz ${OPS_IDS.regionStandby}. Iespējamā zuduma logs: ${o.lossWindow}.`) },
            { time: '12:44 EET', who: STAFF.operator, what: x(`Paused writes to ${t.both}. 3 operations blocked from being sent again.`, `Приостановила запись для ${t.both}. Повторная отправка 3 операций заблокирована.`, `Apturēja rakstīšanu darbībām ${t.both}. 3 operāciju atkārtota sūtīšana bloķēta.`) },
            { time: '13:05 EET', who: STAFF.operator, what: x('Published the first public notice.', 'Опубликовала первое публичное сообщение.', 'Publicēja pirmo publisko paziņojumu.') },
            { time: '13:50 EET', who: STAFF.operator, what: x('Reconciliation finished: no lost and no repeated effect.', 'Сверка завершена: ни потерянных, ни повторных эффектов.', 'Salīdzināšana pabeigta: nav ne zaudētu, ne atkārtotu efektu.') },
          ],
        },
        { kind: 'head', text: x('Two records, kept apart', 'Две записи, которые ведутся раздельно', 'Divi ieraksti, kas tiek vesti atsevišķi') },
        {
          kind: 'parts',
          items: [
            {
              title: x('Internal log', 'Внутренний журнал', 'Iekšējais žurnāls'),
              status: x('Read by duty staff only', 'Читают только дежурные', 'Lasa tikai dežuranti'),
              rows: [
                [x('Holds', 'Содержит', 'Satur'), x('Operation IDs, trace IDs, who did what, and the cause as far as it is known', 'Идентификаторы операций и запросов, кто что сделал и причину, насколько она известна', 'Operāciju un pieprasījumu ID, kas ko darīja, un cēloni, ciktāl tas zināms')],
                [x('Last entry', 'Последняя запись', 'Pēdējais ieraksts'), o.at.reconciled],
              ],
            },
            {
              title: x('Public status', 'Публичное состояние', 'Publiskais statuss'),
              status: { text: x('Published', 'Опубликовано', 'Publicēts'), tone: 'held' },
              rows: [
                [x('Says', 'Сообщает', 'Pasaka'), x('What is affected, what keeps working and when the next update comes', 'Что затронуто, что продолжает работать и когда будет следующее обновление', 'Kas ir skarts, kas turpina darboties un kad būs nākamais atjauninājums')],
                [x('Never says', 'Никогда не сообщает', 'Nekad nepasaka'), { text: x('Operation IDs, names, organizations or a cause that is not confirmed', 'Идентификаторы операций, имена, организации и неподтверждённую причину', 'Operāciju ID, vārdus, organizācijas vai neapstiprinātu cēloni'), withheld: true }],
                [x('Last published', 'Последняя публикация', 'Pēdējoreiz publicēts'), o.at.firstNotice],
                [x('Page', 'Страница', 'Lapa'), { text: x('Open the public status page', 'Открыть публичную страницу состояния', 'Atvērt publisko statusa lapu'), href: w.to('public-status') }],
              ],
            },
          ],
        },
        o.demo,
      ],
      acts: { recovery: { text: t.toRecovery, kind: 'plain' }, duty: { text: x('Duty', 'Дежурство', 'Dežūra'), kind: 'plain' } },
    }),
    runbooks: () => ({
      title: x('Working instructions', 'Рабочие инструкции', 'Darba instrukcijas'),
      frame: self,
      lead: x(
        'Each role has one first step and one thing it never does. On a self-hosted installation all four roles are your own people.',
        'У каждой роли есть один первый шаг и одно действие, которого она никогда не делает. В своей установке все четыре роли — ваши собственные люди.',
        'Katrai lomai ir viens pirmais solis un viena lieta, ko tā nekad nedara. Pašu instalācijā visas četras lomas ir jūsu pašu cilvēki.',
      ),
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Operator', 'Оператор', 'Operators'),
              status: x('Pauses and reconciles', 'Приостанавливает и сверяет', 'Aptur un salīdzina'),
              rows: [
                [label.first, x('Pauses writes for the affected scope, then starts the reconciliation', 'Приостанавливает запись в затронутой области, затем запускает сверку', 'Aptur rakstīšanu skartajā tvērumā, pēc tam sāk salīdzināšanu')],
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
      acts: { back: t.toEnvironment },
    }),
    empty: () => ({
      title,
      frame: cloud,
      blocks: [
        {
          kind: 'empty',
          title: x('No measures of the environment yet', 'Показателей среды пока нет', 'Vides rādītāju vēl nav'),
          text: x(
            'This page shows the error budget, the age of the last backup, the region, replication lag, saturation and who is on duty. The first measures appear a few minutes after the installation starts, and the first backup after its first nightly run.',
            'Здесь показаны бюджет ошибок, возраст последней резервной копии, регион, отставание репликации, насыщение и дежурные. Первые показатели появятся через несколько минут после запуска установки, первая копия — после первого ночного запуска.',
            'Šeit redzams kļūdu budžets, pēdējās rezerves kopijas vecums, reģions, replikācijas aizkave, piesātinājums un dežuranti. Pirmie rādītāji parādīsies dažas minūtes pēc instalācijas palaišanas, pirmā kopija pēc pirmās nakts izpildes.',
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
  const thisMonth = (minor: number) => x(`${eur(minor)} this month`, `${eur(minor)} за месяц`, `${eur(minor)} šomēnes`);
  // The three thresholds of the monthly limit, and how many of them are passed.
  const thresholds = (passed: number): Block => {
    const said = (n: number): Cell => (n <= passed ? { text: x('Reached', 'Достигнут', 'Sasniegts'), tone: 'lit' } : { text: x('Not reached', 'Не достигнут', 'Nav sasniegts'), tone: 'open' });
    return {
      kind: 'table',
      caption: x(`Thresholds of the monthly limit of ${eur(LIMIT)}`, `Пороги месячного предела ${eur(LIMIT)}`, `Mēneša limita ${eur(LIMIT)} sliekšņi`),
      head: [x('Threshold', 'Порог', 'Slieksnis'), x('Amount', 'Сумма', 'Summa'), x('What happens', 'Что происходит', 'Kas notiek'), t.cols.state],
      num: [1],
      rows: [
        { cells: ['70%', eur(28000), x('A notice to the owner of the limit', 'Уведомление владельцу предела', 'Paziņojums limita īpašniekam'), said(1)] },
        { cells: ['90%', eur(36000), x('Optional tasks are limited', 'Необязательные задачи ограничиваются', 'Neobligātie uzdevumi tiek ierobežoti'), said(2)] },
        { cells: ['100%', eur(LIMIT), x('New spending stops and the owner is told again', 'Новые расходы останавливаются, владельцу сообщают снова', 'Jauni tēriņi apstājas, un īpašniekam paziņo vēlreiz'), said(3)] },
      ],
    };
  };
  const actsOn = x('Thresholds act on this figure, estimates included', 'Пороги считаются по этой сумме, включая оценки', 'Sliekšņi darbojas pēc šīs summas, ieskaitot aplēses');
  const owner: [string, Cell[]] = [x('Owner of the limit', 'Владелец предела', 'Limita īpašnieks'), [STAFF.cloud, x('cloud operator', 'оператор облака', 'mākoņa operatore')]];
  const states: Record<string, () => AppSpec> = {
    overview: () => ({
      title,
      frame,
      lead: x(
        `December has cost ${eur(29240)} so far, of a monthly limit of ${eur(LIMIT)}. Each figure says whether it was measured, estimated or is missing.`,
        `Декабрь пока стоил ${eur(29240)} при месячном пределе ${eur(LIMIT)}. У каждой суммы сказано, измерена она, оценена или отсутствует.`,
        `Decembris līdz šim izmaksājis ${eur(29240)} no mēneša limita ${eur(LIMIT)}. Pie katras summas pateikts, vai tā ir izmērīta, aplēsta vai tās trūkst.`,
      ),
      blocks: [
        {
          kind: 'meter',
          caption: x(`Cost in ${month}, 1 to 29 Dec`, `Стоимость: ${month}, 1–29 декабря`, `Izmaksas: ${month}, 1.–29. decembris`),
          head: o.meterHead,
          rows: [
            { name: x('1,000 sign-ins', '1 000 входов', '1000 pierakstīšanās'), value: eur(40), limit: noLimit, basis: o.basis.fact, note: thisMonth(11240) },
            { name: x('1,000 operations', '1 000 операций', '1000 operācijas'), value: eur(200), limit: noLimit, basis: o.basis.fact, note: thisMonth(9600) },
            {
              name: x('1,000 revocations', '1 000 отзывов', '1000 atsaukumi'),
              value: eur(400),
              limit: noLimit,
              basis: o.basis.estimate,
              note: x(`${eur(800)} this month, shared costs included`, `${eur(800)} за месяц, включая общие расходы`, `${eur(800)} šomēnes, ieskaitot kopīgās izmaksas`),
            },
            { name: x('Storage', 'Хранение', 'Glabāšana'), value: eur(4100), limit: noLimit, basis: o.basis.fact },
            {
              name: x('Traffic', 'Трафик', 'Datplūsma'),
              value: eur(2300),
              limit: noLimit,
              basis: o.basis.estimate,
              note: x('The bill of the provider arrives after the month ends', 'Счёт провайдера приходит после конца месяца', 'Sniedzēja rēķins pienāk pēc mēneša beigām'),
            },
            { name: x('CI', 'CI', 'CI'), value: eur(1200), limit: noLimit, basis: o.basis.fact },
            {
              name: x('Support', 'Поддержка', 'Atbalsts'),
              value: t.unknown,
              limit: noLimit,
              basis: o.basis.none,
              note: x('Support time is not recorded per environment', 'Время поддержки не учитывается по средам', 'Atbalsta laiks netiek uzskaitīts pa vidēm'),
            },
            total(29240, x(`73% of the monthly limit; ${eur(3100)} of it is an estimate`, `73% месячного предела; из них ${eur(3100)} — оценка`, `73% no mēneša limita; no tiem ${eur(3100)} ir aplēse`)),
          ],
        },
        {
          kind: 'facts',
          rows: [
            [t.installation, x('Managed cloud: the bill of its provider is read', 'Управляемое облако: счёт его провайдера читается', 'Pārvaldīts mākonis: tā sniedzēja rēķins tiek nolasīts')],
            owner,
            [x('Shared costs', 'Общие расходы', 'Kopīgās izmaksas'), x('The database, the cluster and the network are split between sign-ins, operations and revocations by their share of requests in the month.', 'База данных, кластер и сеть делятся между входами, операциями и отзывами по их доле запросов за месяц.', 'Datubāze, klasteris un tīkls tiek sadalīti starp pierakstīšanos, operācijām un atsaukumiem pēc to pieprasījumu daļas mēnesī.')],
          ],
        },
        {
          kind: 'text',
          text: x(
            'On a self-hosted installation PactLatch does not read the bill of your provider, so a cost is an estimate or has no data.',
            'В своей установке PactLatch не читает счёт вашего провайдера, поэтому стоимость — это оценка либо данных нет.',
            'Pašu instalācijā PactLatch nelasa jūsu sniedzēja rēķinu, tāpēc izmaksas ir aplēse vai datu nav.',
          ),
        },
        o.demo,
      ],
    }),
    'at-70': () => ({
      title: x('70% of the monthly limit', '70% месячного предела', '70% no mēneša limita'),
      frame,
      lead: x(
        `Spending in December reached ${eur(29240)} of ${eur(LIMIT)}. This is a notice: nothing is limited yet.`,
        `Расходы за декабрь достигли ${eur(29240)} из ${eur(LIMIT)}. Это уведомление: пока ничего не ограничено.`,
        `Decembra tēriņi sasniedza ${eur(29240)} no ${eur(LIMIT)}. Tas ir paziņojums: pagaidām nekas nav ierobežots.`,
      ),
      top: [
        {
          kind: 'notice',
          title: x('Nothing changes at 70%', 'На 70% ничего не меняется', 'Pie 70% nekas nemainās'),
          text: x(
            'At 90% optional tasks are limited, and at 100% new spending stops. Raise the limit or lower the spending before then.',
            'На 90% ограничиваются необязательные задачи, на 100% останавливаются новые расходы. До этого поднимите предел или сократите расходы.',
            'Pie 90% tiek ierobežoti neobligātie uzdevumi, pie 100% apstājas jauni tēriņi. Līdz tam paaugstiniet limitu vai samaziniet tēriņus.',
          ),
        },
      ],
      blocks: [
        spending(29240, x(`73% of the monthly limit; ${eur(10760)} is left`, `73% месячного предела; осталось ${eur(10760)}`, `73% no mēneša limita; atlikuši ${eur(10760)}`)),
        thresholds(1),
        { kind: 'facts', rows: [owner, [x('Told', 'Уведомлён', 'Paziņots'), x('In the cabinet and by email', 'В кабинете и по почте', 'Kabinetā un pa e-pastu')], [x('Basis of the total', 'Основа итога', 'Kopsummas pamats'), actsOn]] },
        o.demo,
      ],
    }),
    'at-90': () => ({
      title: x('90%: optional tasks limited', '90%: необязательные задачи ограничены', '90%: neobligātie uzdevumi ierobežoti'),
      frame,
      lead: x(
        `Spending reached ${eur(36100)} of ${eur(LIMIT)}. Optional tasks are limited until the month ends or the limit is raised; everything people rely on works as before.`,
        `Расходы достигли ${eur(36100)} из ${eur(LIMIT)}. Необязательные задачи ограничены до конца месяца или до повышения предела; всё, на что рассчитывают люди, работает как прежде.`,
        `Tēriņi sasniedza ${eur(36100)} no ${eur(LIMIT)}. Neobligātie uzdevumi ir ierobežoti līdz mēneša beigām vai limita paaugstināšanai; viss, uz ko cilvēki paļaujas, darbojas kā iepriekš.`,
      ),
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Limited now', 'Ограничено сейчас', 'Pašlaik ierobežots'),
              status: { text: x('3 optional tasks', '3 необязательные задачи', '3 neobligāti uzdevumi'), tone: 'alert' },
              rows: [
                [x('Replays of a draft policy', 'Прогоны проекта политики', 'Politikas melnraksta atkārtojumi'), x('Not started', 'Не запускаются', 'Netiek sākti')],
                [x('Rehearsal environments in CI', 'Репетиционные среды в CI', 'Mēģinājumu vides CI'), x('Not created', 'Не создаются', 'Netiek veidotas')],
                [x('Scheduled exports', 'Выгрузки по расписанию', 'Plānotie eksporti'), x('Not run; an export on request still works', 'Не выполняются; выгрузка по запросу работает', 'Netiek izpildīti; eksports pēc pieprasījuma darbojas')],
              ],
            },
            {
              title: x('Not limited', 'Не ограничено', 'Nav ierobežots'),
              status: t.goes,
              rows: [
                [x('Sign-in and operations', 'Вход и операции', 'Pierakstīšanās un operācijas'), t.goes],
                [x('Revoking access', 'Отзыв доступа', 'Piekļuves atsaukšana'), t.goes],
                [x('Delivery of receipts', 'Доставка квитанций', 'Kvīšu piegāde'), t.goes],
                [x('Backups', 'Резервные копии', 'Rezerves kopijas'), t.goes],
              ],
            },
          ],
        },
        spending(36100, x(`90% of the monthly limit; ${eur(3900)} is left`, `90% месячного предела; осталось ${eur(3900)}`, `90% no mēneša limita; atlikuši ${eur(3900)}`)),
        thresholds(2),
        { kind: 'facts', rows: [owner, [x('Basis of the total', 'Основа итога', 'Kopsummas pamats'), actsOn]] },
        o.demo,
      ],
    }),
    'at-100': () => ({
      title: x('100%: new spending stopped', '100%: новые расходы остановлены', '100%: jauni tēriņi apturēti'),
      frame,
      lead: x(
        `Spending reached the limit of ${eur(LIMIT)}. New spending is refused; a reserve keeps revocation and accepted commitments working.`,
        `Расходы достигли предела ${eur(LIMIT)}. Новые расходы отклоняются; резерв сохраняет работу отзыва и принятых обязательств.`,
        `Tēriņi sasniedza limitu ${eur(LIMIT)}. Jauni tēriņi tiek noraidīti; rezerve saglabā atsaukšanas un pieņemto saistību darbību.`,
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Raise the limit to allow new spending', 'Чтобы разрешить новые расходы, поднимите предел', 'Lai atļautu jaunus tēriņus, paaugstiniet limitu'),
          text: x(
            `${STAFF.cloud}, the owner of the limit, was told. The limit is part of the configuration of the installation; without a change, spending opens again on 1 Jan 2027.`,
            `${STAFF.cloud}, владелец предела, уведомлена. Предел задаётся в конфигурации установки; без изменения расходы снова откроются 1 января 2027.`,
            `${STAFF.cloud}, limita īpašniece, ir informēta. Limits ir instalācijas konfigurācijas daļa; bez izmaiņām tēriņi atkal atvērsies 2027. gada 1. janvārī.`,
          ),
        },
      ],
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Stopped', 'Остановлено', 'Apturēts'),
              status: { text: x('New spending', 'Новые расходы', 'Jauni tēriņi'), tone: 'alert' },
              rows: [
                [x('New paid resources', 'Новые платные ресурсы', 'Jauni maksas resursi'), x('Not started', 'Не запускаются', 'Netiek sākti')],
                [x('Optional tasks', 'Необязательные задачи', 'Neobligātie uzdevumi'), x('Not run', 'Не выполняются', 'Netiek izpildīti')],
                [x('New experiments', 'Новые эксперименты', 'Jauni eksperimenti'), x('Refused, whatever their size', 'Отклоняются при любом размере', 'Tiek noraidīti neatkarīgi no apjoma')],
              ],
            },
            {
              title: t.working,
              status: t.goes,
              rows: [
                [x('Revoking access', 'Отзыв доступа', 'Piekļuves atsaukšana'), x('Works: a reserve is kept for it', 'Работает: для него держится резерв', 'Darbojas: tam tiek turēta rezerve')],
                [x('Finishing accepted commitments', 'Завершение принятых обязательств', 'Pieņemto saistību pabeigšana'), x('Works: accepted operations are completed and reconciled', 'Работает: принятые операции завершаются и сверяются', 'Darbojas: pieņemtās operācijas tiek pabeigtas un salīdzinātas')],
                [x('Reading results and receipts', 'Чтение результатов и квитанций', 'Rezultātu un kvīšu lasīšana'), x('Works', 'Работает', 'Darbojas')],
                [x('Verifying issued receipts', 'Проверка выданных квитанций', 'Izsniegto kvīšu pārbaude'), x('Works', 'Работает', 'Darbojas')],
              ],
            },
          ],
        },
        spending(LIMIT, x('100% of the monthly limit; nothing is left', '100% месячного предела; ничего не осталось', '100% no mēneša limita; nekas nav atlicis')),
        thresholds(3),
        o.demo,
      ],
    }),
    'no-limit-set': () => ({
      title: x('No monthly limit is set', 'Месячный предел не задан', 'Mēneša limits nav iestatīts'),
      frame,
      lead: x(
        'This paid profile has no monthly limit, so new spending is not allowed. Set a limit with its owner and its currency to allow it.',
        'У этого платного профиля нет месячного предела, поэтому новые расходы запрещены. Чтобы их разрешить, задайте предел, его владельца и валюту.',
        'Šim maksas profilam nav mēneša limita, tāpēc jauni tēriņi nav atļauti. Lai tos atļautu, iestatiet limitu, tā īpašnieku un valūtu.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Profile', 'Профиль', 'Profils'), x('Managed cloud, paid', 'Управляемое облако, платный', 'Pārvaldīts mākonis, maksas')],
            [x('Monthly limit', 'Месячный предел', 'Mēneša limits'), { text: x('Not set', 'Не задан', 'Nav iestatīts'), tone: 'alert' }],
            [x('Owner of the limit', 'Владелец предела', 'Limita īpašnieks'), { text: x('Not set', 'Не задан', 'Nav iestatīts'), tone: 'open' }],
            [x('Largest single experiment', 'Наибольший размер одного эксперимента', 'Lielākais viena eksperimenta apjoms'), { text: x('Not set', 'Не задан', 'Nav iestatīts'), tone: 'open' }],
            [x('New spending', 'Новые расходы', 'Jauni tēriņi'), { text: x('Not allowed', 'Запрещены', 'Nav atļauti'), tone: 'over' }],
            [x('Still works', 'По-прежнему работает', 'Joprojām darbojas'), x('Revoking access, finishing accepted commitments and reading results', 'Отзыв доступа, завершение принятых обязательств и чтение результатов', 'Piekļuves atsaukšana, pieņemto saistību pabeigšana un rezultātu lasīšana')],
            [x('Where the limit is set', 'Где задаётся предел', 'Kur iestata limitu'), x('In the configuration of the installation, not on this page', 'В конфигурации установки, не на этой странице', 'Instalācijas konfigurācijā, nevis šajā lapā')],
          ],
        },
        {
          kind: 'meter',
          caption: x(`Spending in ${month}`, `Расходы: ${month}`, `Tēriņi: ${month}`),
          head: o.meterHead,
          rows: [{ name: x('All spending', 'Все расходы', 'Visi tēriņi'), value: eur(29240), limit: x('Not set', 'Не задан', 'Nav iestatīts'), basis: o.basis.estimate, note: x('Spent before the limit was required', 'Израсходовано до того, как предел стал обязательным', 'Iztērēts, pirms limits kļuva obligāts') }],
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
