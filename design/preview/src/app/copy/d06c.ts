// D06, support and the cloud: the access an organization grants to support, the support session inside it, a support case in text,
// and the organizations a managed cloud serves, with the abuse reports about them. Every name, number, date and message is fictional.
import type { Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Field, type Link, type Row } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Frame } from '../spec';
import { noAnswer, trace } from './common';
import { loadedAt, unanswered } from './d06a';
import { deal, mark } from './deal';
import { CLOUD_ORGS, OPS_IDS, ORG, SERVICES, STAFF, ops } from './ops';

type Org = (typeof CLOUD_ORGS)[number];
// The states an organization is drawn in: the ones of the fixture, and restricted, which follows an abuse report.
type OrgState = Org['state'] | 'restricted';
type Mark = Exclude<Cell, string>;
type Facts = [string, Cell | Cell[]][];
const [, , MARLOW, BRINDLE, SALTMARSH, NORTHGATE] = CLOUD_ORGS;
// Commands used in December and the monthly quota of each organization: demonstration numbers.
const USE: Record<Org['slug'], [used: number, limit: number]> = {
  fernhill: [41200, 100000],
  'quay-forum': [78400, 100000],
  'marlow-library': [6150, 50000],
  'brindle-sailing': [9800, 50000],
  saltmarsh: [31400, 50000],
  northgate: [1020, 50000],
};
// The other two measures of the one organization that is opened: stored data in GB and concurrent operations.
const STORED: [number, number] = [2.7, 5];
const PEAK: [number, number] = [9, 20];
// The monthly quota of commands the operator tried to set when a save got no answer.
const RAISED = 75000;
// Earlier cases of the same person and earlier abuse reports, for the two lists.
const CASES = { resolved: 'CASE-2011', closed: 'CASE-1987' };
const REPORTS = { domain: 'ABR-0308', name: 'ABR-0305', link: 'ABR-0302' };
// The organization the operator creates, as typed.
const ROWAN = { name: 'Atelier Rowan', slug: 'atelier-rowan', owner: 'owner@atelierrowan.example' };
// The publisher the open abuse report names: the organization's own domain.
const PUBLISHER = 'saltmarsh.example';
const MAIL = `mara.lind@${ORG.domain}`;
const MASKED = { url: OPS_IDS.recipientBad.replace(/[^/]+$/, '••••'), ok: OPS_IDS.recipientOk.replace(/[^/]+$/, '••••'), mail: `m•••@${ORG.domain}` };
// The trace of the delivery request the case is about: one datum of the packet, the same wherever the packet is shown.
const PACKET_TRACE = trace('D06-SUPPORT-CASE/diagnostics');
// The other undelivered receipt of the queue, a Stores desk operation, under the name d06a.ts gives it.
const ERP_OP = 'op_3a9c2f6b';
// The minutes of the present day, 29 Dec 2026, that belong to this story alone. The present moment is 14:10 EET.
const HM = {
  abuse: '11:10',
  took: '11:45',
  packetSeen: '11:50',
  packetSeenAgain: '12:00',
  explained: '12:05',
  restricted: '12:15',
  granted: '13:00',
  withdrawn: '13:01',
  // The withdrawals of the acts of 14:10 that got no answer.
  undone: '14:11',
  grantSaid: '13:02',
  queueSeen: '13:10',
  operationSeen: '13:25',
  asked: '13:40',
  replied: '13:55',
  refused: '14:02',
  now: '14:10',
  resent: '14:28',
  resolved: '14:30',
  reopened: '14:40',
  closed: '14:45',
  deleted: '14:50',
};

// A form that got no answer: the form stands below with what was entered.
const notSent = (locale: Locale, pair: string): Block[] => {
  const x = say3(locale);
  return [
    { kind: 'notice', alert: true, ...noAnswer(locale) },
    { kind: 'facts', rows: [[x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'), { text: trace(pair), code: true }]] },
  ];
};

const words = (locale: Locale) => {
  const x = say3(locale);
  const masked = x('Masked', 'Маскировано', 'Maskēts');
  const hidden = (text: string): Cell => ({ text, withheld: true });
  const never = hidden(x('Never', 'Никогда', 'Nekad'));
  // One list of what the separate access opens and what it does not, for the organization and for support alike.
  const reads: Facts = [
    [x('Undelivered receipts of Test', 'Недоставленные квитанции среды «Тест»', 'Vides «Tests» nepiegādātās kvītis'), masked],
    [x('One operation and its deliveries', 'Операция и её доставки', 'Operācija un tās piegādes'), masked],
    [x('Answers of event recipients', 'Ответы получателей событий', 'Notikumu saņēmēju atbildes'), x('Status and time only', 'Только статус и время', 'Tikai statuss un laiks')],
  ];
  const closedTo: Facts = [
    [x('Names, amounts and addresses', 'Имена, суммы и адреса', 'Vārdi, summas un adreses'), hidden(x('Masked, support cannot unmask', 'Маскированы, поддержка не раскрывает', 'Maskēti, atbalsts neatklāj'))],
    [x('Raw payloads', 'Исходные данные запросов', 'Pieprasījumu neapstrādātie dati'), never],
    [x('Secrets and credentials', 'Секреты и учётные данные', 'Noslēpumi un akreditācijas dati'), never],
    [x('The Live environment', 'Рабочая среда', 'Darba vide'), hidden(x('Not in this grant', 'Не входит в этот доступ', 'Nav šajā piekļuvē'))],
    [x('Changing anything', 'Любые изменения', 'Jebkādas izmaiņas'), hidden(x('Not possible', 'Невозможны', 'Nav iespējamas'))],
  ];
  const day = (time: string) => x(`29 Dec 2026, ${time} EET`, `29 декабря 2026, ${time} EET`, `2026. gada 29. decembrī, ${time} EET`);
  return {
    day,
    reads,
    closedTo,
    // A time never stands without its date, year and zone.
    since: (time: string) => x(`since 29 Dec 2026, ${time} EET`, `с 29 декабря 2026, ${time} EET`, `kopš 2026. gada 29. decembra, ${time} EET`),
    eve: (time: string) => x(`28 Dec 2026, ${time} EET`, `28 декабря 2026, ${time} EET`, `2026. gada 28. decembrī, ${time} EET`),
    // The recipient of the two undelivered receipts was taken out of service after its fifth attempt.
    isolatedSince: x('since 28 Dec 2026, 16:20 EET', 'с 28 декабря 2026, 16:20 EET', 'kopš 2026. gada 28. decembra, 16:20 EET'),
    // «līdz» takes the dative in Latvian, and the dates of the fixture stand in the locative.
    till: (date: string) => x(`until ${date}`, `до ${date}`, `līdz ${date.replace(/(janvār|decembr)ī/, '$1im')}`),
    state: x('State', 'Состояние', 'Stāvoklis'),
    reasonLabel: x('Reason', 'Причина', 'Iemesls'),
    number: x('Number', 'Номер', 'Numurs'),
    ends: x('Access ends', 'Доступ заканчивается', 'Piekļuve beidzas'),
    owner: x('Owner of the case', 'Ответственный', 'Atbildīgais'),
    due: x('Next reply due', 'Срок следующего ответа', 'Nākamās atbildes termiņš'),
    nextReply: x('Next reply', 'Следующий ответ', 'Nākamā atbilde'),
    region: x('Storage region', 'Регион хранения', 'Glabāšanas reģions'),
    grantedBy: x('Granted by', 'Кто выдал', 'Piešķīra'),
    never: x('Never', 'Никогда', 'Nekad'),
    nothing: x('Nothing', 'Ничего', 'Nekas'),
    cancel: x('Cancel', 'Отменить', 'Atcelt'),
    test: x('Test', 'Тест', 'Tests'),
    masked,
    unchanged: x('Nothing changes.', 'Ничего не меняется.', 'Nekas nemainās.'),
    secrets: x('Secrets and credentials', 'Секреты и учётные данные', 'Noslēpumi un akreditācijas dati'),
    payloads: x('Raw payloads', 'Исходные данные запросов', 'Pieprasījumu neapstrādātie dati'),
    notGranted: x('Not in this grant', 'Не входит в этот доступ', 'Nav šajā piekļuvē'),
    reason: x('A receipt was not delivered to our ERP', 'Квитанция не доставлена в нашу ERP', 'Kvīts netika piegādāta mūsu ERP'),
    jonas: x(`${STAFF.support}, cloud support`, `${STAFF.support}, поддержка облака`, `${STAFF.support}, mākoņa atbalsts`),
    toCase: x('Back to the case', 'К обращению', 'Atpakaļ pie pieteikuma'),
    // The separate support access: granted at 13:00 EET for 24 hours, for a reason of its own. It is not the diagnostic packet of the case.
    grantAt: day(HM.granted),
    grantEnds: x('30 Dec 2026, 13:00 EET', '30 декабря 2026, 13:00 EET', '2026. gada 30. decembrī, 13:00 EET'),
    grantLeft: x('in 22 h 50 min', 'через 22 ч 50 мин', 'pēc 22 h 50 min'),
    grantSpan: x('22 h 50 min', '22 ч 50 мин', '22 h 50 min'),
    forGrant: x(
      `Case ${OPS_IDS.case}: support asked to see the delivery attempts in the queue`,
      `Обращение ${OPS_IDS.case}: поддержка попросила показать попытки доставки в очереди`,
      `Pieteikums ${OPS_IDS.case}: atbalsts lūdza parādīt piegādes mēģinājumus rindā`,
    ),
    // How far the deadlines of the fixture are from the present moment.
    dueLeft: x('in 21 h 10 min', 'через 21 ч 10 мин', 'pēc 21 h 10 min'),
    accessLeft: x('in 6 days 21 h', 'через 6 дней 21 ч', 'pēc 6 dienām 21 h'),
    // Moments after the present one: the day a closed case is deleted, the end of an export link, the day a scheduled deletion happens.
    caseGone: x('29 Mar 2027', '29 марта 2027', '2027. gada 29. martā'),
    exportUntil: x('30 Dec 2026, 14:10 EET', '30 декабря 2026, 14:10 EET', '2026. gada 30. decembrī, 14:10 EET'),
    // One working day after the customer's reply of 13:55 EET.
    replyDue: x(`30 Dec 2026, ${HM.replied} EET`, `30 декабря 2026, ${HM.replied} EET`, `2026. gada 30. decembrī, ${HM.replied} EET`),
    deleteAt: x('12 Jan 2027, 14:10 EET', '12 января 2027, 14:10 EET', '2027. gada 12. janvārī, 14:10 EET'),
  };
};

// D06-SUPPORT-ACCESS: the organization's side. Support sees nothing beyond the packet of a case until an owner or administrator grants a scope for a stated time.
const access: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const o = ops(locale);
  const t = words(locale);
  const frame = o.frame();
  const seen = x('See what support viewed', 'Что смотрела поддержка', 'Ko atbalsts skatīja');
  const granted: Facts = [
    [x('Who', 'Кто', 'Kas'), t.jonas],
    [t.grantedBy, `${STAFF.admin}, ${t.grantAt}`],
    [t.reasonLabel, t.forGrant],
  ];
  // The form of a grant, with what the person chose and wrote. It is drawn again, unchanged, when a request got no answer.
  const form = (cancel: Link): Block => ({
      kind: 'form',
      action: w.to('grant'),
      submit: x('Grant access', 'Выдать доступ', 'Piešķirt piekļuvi'),
      cancel,
      note: x(
        'Sensitive values stay masked, and support cannot unmask them. This access is separate from the diagnostic packet of a case.',
        'Чувствительные значения остаются маскированными, и поддержка не может их раскрыть. Этот доступ не связан с диагностическим пакетом обращения.',
        'Sensitīvās vērtības paliek maskētas, un atbalsts tās nevar atklāt. Šī piekļuve nav saistīta ar pieteikuma diagnostikas paketi.',
      ),
      fields: [
        {
          name: 'scope',
          label: x('Scope', 'Область доступа', 'Tvērums'),
          value: 'ops',
          choices: [
            [
              'ops',
              x('Operations and deliveries', 'Операции и доставки', 'Operācijas un piegādes'),
              x(
                'Undelivered receipts, one operation with its deliveries, and the answers of event recipients, in Test.',
                'Недоставленные квитанции, отдельная операция с её доставками и ответы получателей событий в среде «Тест».',
                'Nepiegādātās kvītis, atsevišķa operācija ar tās piegādēm un notikumu saņēmēju atbildes vidē «Tests».',
              ),
            ],
            [
              'config',
              x('Operations and settings', 'Операции и настройки', 'Operācijas un iestatījumi'),
              x(
                'The same, and the settings of services and event recipients. Secrets are never shown.',
                'То же и настройки сервисов и получателей событий. Секреты не показываются никогда.',
                'Tas pats un pakalpojumu un notikumu saņēmēju iestatījumi. Noslēpumi netiek rādīti nekad.',
              ),
            ],
          ],
        },
        {
          name: 'term',
          label: x('Duration', 'Срок', 'Termiņš'),
          value: '1d',
          options: [
            ['1d', x('24 hours', '24 часа', '24 stundas')],
            ['3d', x('3 days', '3 дня', '3 dienas')],
            ['7d', x('7 days', '7 дней', '7 dienas')],
          ],
          hint: x(
            'The access ends by itself. You can end it earlier at any moment.',
            'Доступ закончится сам. Закрыть его раньше можно в любой момент.',
            'Piekļuve beigsies pati. To var izbeigt agrāk jebkurā brīdī.',
          ),
        },
        {
          name: 'reason',
          label: t.reasonLabel,
          area: true,
          required: true,
          value: `${t.forGrant}.`,
          hint: x('Shown to support and kept in the audit log.', 'Видна поддержке и остаётся в журнале аудита.', 'Redzams atbalstam un paliek audita žurnālā.'),
        },
      ],
  });
  // The access in force, drawn the same behind the question that ends it.
  const held: Pick<AppSpec, 'title' | 'lead' | 'marks' | 'frame' | 'blocks'> = {
    title: x('Support has access', 'У поддержки есть доступ', 'Atbalstam ir piekļuve'),
    lead: x(
      `${STAFF.support} of cloud support can read the scope below ${t.till(t.grantEnds)}. This grant is separate from the diagnostic packet of case ${OPS_IDS.case}, which releases only its own fields.`,
      `${STAFF.support} из поддержки облака может читать указанную ниже область ${t.till(t.grantEnds)}. Этот доступ не связан с диагностическим пакетом обращения ${OPS_IDS.case}: пакет передаёт только свои поля.`,
      `${STAFF.support} no mākoņa atbalsta var lasīt zemāk norādīto tvērumu ${t.till(t.grantEnds)}. Šī piekļuve nav saistīta ar pieteikuma ${OPS_IDS.case} diagnostikas paketi: pakete nodod tikai savus laukus.`,
    ),
    marks: [
      [x('Access', 'Доступ', 'Piekļuve'), { text: x('In force', 'Действует', 'Spēkā'), tone: 'lit', note: t.since(HM.granted) }],
      [t.ends, { text: t.grantEnds, note: t.grantLeft }],
    ],
    frame,
    blocks: [
      { kind: 'facts', rows: granted },
      {
        kind: 'pairs',
        sides: [
          {
            title: x('Support can read', 'Поддержка может читать', 'Atbalsts var lasīt'),
            rows: t.reads,
          },
          {
            title: x('Support never gets', 'Поддержка не получает', 'Atbalsts nesaņem'),
            rows: t.closedTo,
          },
        ],
      },
    ],
  };
  const un = unanswered(locale);
  const end = x('End access now', 'Закрыть доступ сейчас', 'Beigt piekļuvi tūlīt');
  const again = x('Grant a new access', 'Выдать новый доступ', 'Piešķirt jaunu piekļuvi');
  const states: Record<string, () => AppSpec> = {
    none: () => ({
      title: x('Support access', 'Доступ поддержки', 'Atbalsta piekļuve'),
      lead: x(
        'Support has no access to this organization. Access exists only while you grant it here, and it ends by itself.',
        'У поддержки нет доступа к этой организации. Доступ есть, только пока вы выдали его здесь, и заканчивается он сам.',
        'Atbalstam nav piekļuves šai organizācijai. Piekļuve pastāv tikai tad, kad to šeit piešķirat, un tā beidzas pati.',
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Access now', 'Доступ сейчас', 'Piekļuve tagad'), x('None', 'Нет', 'Nav')],
            [x('Who can grant it', 'Кто может выдать', 'Kas var piešķirt'), x('An owner or an administrator', 'Владелец или администратор', 'Īpašnieks vai administrators')],
            [x('Longest term', 'Наибольший срок', 'Ilgākais termiņš'), x('7 days', '7 дней', '7 dienas')],
            [
              x('What support could do', 'Что сможет поддержка', 'Ko atbalsts varēs'),
              x('Read masked data. It never changes anything', 'Читать маскированные данные. Менять она ничего не может', 'Lasīt maskētus datus. Mainīt tas neko nevar'),
            ],
            [
              x('Diagnostic packets of cases', 'Диагностические пакеты обращений', 'Pieteikumu diagnostikas paketes'),
              x(
                'Not this access: a packet releases only its own fields',
                'Это другой доступ: пакет передаёт только свои поля',
                'Tā ir cita lieta: pakete nodod tikai savus laukus',
              ),
            ],
            [
              x('Installation', 'Установка', 'Instalācija'),
              x(
                'Managed cloud. A self-hosted installation has no cloud support to admit',
                'Управляемое облако. В своей установке нет поддержки облака, которой можно выдать доступ',
                'Pārvaldīts mākonis. Pašu instalācijā nav mākoņa atbalsta, kam piešķirt piekļuvi',
              ),
            ],
          ],
        },
      ],
      acts: { grant: x('Grant temporary access', 'Выдать временный доступ', 'Piešķirt uz laiku') },
    }),
    grant: () => ({
      title: x('Grant temporary access', 'Выдать временный доступ', 'Piešķirt pagaidu piekļuvi'),
      lead: x(
        'Support gets the scope you choose, masked, for the time you choose. Every view is recorded for you.',
        'Поддержка получает выбранную вами область в маскированном виде и на выбранный срок. Каждый просмотр записывается для вас.',
        'Atbalsts saņem jūsu izvēlēto tvērumu maskētā veidā un uz jūsu izvēlēto laiku. Katrs skatījums tiek reģistrēts jums.',
      ),
      frame,
      blocks: [
        form({ text: t.cancel, href: w.state('none'), kind: 'quiet' }),
      ],
      events: { 'not-sent': x('No answer came', 'Ответа не было', 'Atbildes nebija') },
    }),
    'grant-not-sent': () => ({
      title: x('Grant temporary access', 'Выдать временный доступ', 'Piešķirt pagaidu piekļuvi'),
      frame,
      top: notSent(locale, w.pair),
      blocks: [
        form(w.link('withdraw', x('Withdraw the grant', 'Отозвать запрос', 'Atsaukt pieprasījumu'), 'quiet')),
        { kind: 'facts', rows: [[x('If you withdraw it', 'Если отозвать', 'Ja atsaucat'), x('A grant that did arrive ends at once', 'Доступ, если он успел начаться, сразу закроется', 'Piekļuve, ja tā bija sākusies, uzreiz beigsies')]] },
      ],
    }),
    'grant-withdrawn': () => ({
      title: x('The grant is withdrawn', 'Запрос на доступ отозван', 'Piekļuves pieprasījums ir atsaukts'),
      lead: x(
        `PactLatch recorded the withdrawal at ${HM.withdrawn} EET. Support has no access to this organization.`,
        `PactLatch записал отзыв запроса в ${HM.withdrawn} EET. У поддержки нет доступа к этой организации.`,
        `PactLatch ierakstīja atsaukumu plkst. ${HM.withdrawn} EET. Atbalstam nav piekļuves šai organizācijai.`,
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Withdrawn by', 'Кто отозвал', 'Kas atsauca'), [STAFF.admin, t.day(HM.withdrawn)]],
            [x('If the access had begun', 'Если доступ успел начаться', 'Ja piekļuve bija sākusies'), x('It ended then, and support is told. Every view before that is in the audit log', 'Он тогда же закрылся, поддержке об этом сообщают. Просмотры до этого есть в журнале аудита', 'Tā tad arī beidzās, un atbalstam par to paziņo. Skatījumi pirms tam ir audita žurnālā')],
          ],
        },
      ],
      acts: { back: { text: x('Back to support access', 'К доступу поддержки', 'Atpakaļ pie piekļuves'), kind: 'quiet' } },
    }),
    active: () => ({
      ...held,
      acts: { revoke: { text: end, kind: 'ink' }, audit: { text: seen, kind: 'plain' } },
    }),
    'revoke-confirm': () => ({
      ...held,
      events: { lost: x('No answer came', 'Ответа не было', 'Atbildes nebija') },
      dialog: {
        title: x('End support access now?', 'Закрыть доступ поддержки сейчас?', 'Beigt atbalsta piekļuvi tūlīt?'),
        text: x(
          `${STAFF.support} loses the access at once, ${t.grantSpan} before its term. It needs the right support_access.grant.`,
          `${STAFF.support} теряет доступ сразу, за ${t.grantSpan} до конца срока. Нужно право support_access.grant.`,
          `${STAFF.support} zaudē piekļuvi uzreiz, ${t.grantSpan} pirms termiņa beigām. Vajadzīgas tiesības support_access.grant.`,
        ),
        ends: [
          [x('Open session of support', 'Открытый сеанс поддержки', 'Atbalsta atvērtā sesija'), x('Closed at the same moment', 'Закрывается в тот же момент', 'Tiek slēgta tajā pašā brīdī')],
          [x('What support viewed', 'Что смотрела поддержка', 'Ko atbalsts skatīja'), x('Stays in the audit log for 365 days', 'Остаётся в журнале аудита на 365 дней', 'Paliek audita žurnālā 365 dienas')],
          [
            x(`Diagnostic packet of case ${OPS_IDS.case}`, `Диагностический пакет обращения ${OPS_IDS.case}`, `Pieteikuma ${OPS_IDS.case} diagnostikas pakete`),
            x(`Not touched: it stays open ${t.till(o.at.accessEnds)}`, `Не затрагивается: остаётся открытым ${t.till(o.at.accessEnds)}`, `Netiek skarta: paliek atvērta ${t.till(o.at.accessEnds)}`),
          ],
          [x('To admit support again', 'Чтобы снова допустить поддержку', 'Lai atkal pielaistu atbalstu'), x('Grant a new access', 'Выдайте новый доступ', 'Piešķiriet jaunu piekļuvi')],
        ],
      },
      acts: {
        revoke: {
          text: end,
          kind: 'ink',
          says: x(`${STAFF.support} reads nothing of ${ORG.name} from this moment.`, `С этого момента ${STAFF.support} ничего не читает в организации ${ORG.name}.`, `No šī brīža ${STAFF.support} organizācijā ${ORG.name} neko nelasa.`),
        },
        cancel: { text: x('Keep the access', 'Оставить доступ', 'Paturēt piekļuvi'), focus: true, says: x(`It runs ${t.till(t.grantEnds)}, as granted.`, `Он действует ${t.till(t.grantEnds)}, как и был выдан.`, `Tā ir spēkā ${t.till(t.grantEnds)}, kā piešķirta.`) },
      },
    }),
    'revoke-not-sent': () => ({
      title: end,
      frame,
      top: [un.lost()],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Access of support', 'Доступ поддержки', 'Atbalsta piekļuve'), { text: x('Not known: in force or ended', 'Неизвестно: действует или закрыт', 'Nav zināms: spēkā vai beigta'), tone: 'open' }],
            [x('Ends by itself', 'Закончится сам', 'Beigsies pati'), t.grantEnds],
            ...un.lostRows(w.pair),
          ],
        },
      ],
      acts: { revoke: { text: end, kind: 'ink', says: un.resays }, withdraw: { ...un.undo, kind: 'quiet' } },
    }),
    'revoke-withdrawn': () => ({
      ...un.undone(
        HM.undone,
        x(`Access that has not ended yet runs ${t.till(t.grantEnds)}.`, `Если доступ ещё не закрыт, он действует ${t.till(t.grantEnds)}.`, `Ja piekļuve vēl nav beigta, tā ir spēkā ${t.till(t.grantEnds)}.`),
        x('The access has ended and stays ended. Support is told; to admit it again, grant a new access', 'Доступ закрыт и остаётся закрытым. Поддержке об этом сообщают; чтобы снова её допустить, выдайте новый доступ', 'Piekļuve ir beigta un paliek beigta. Atbalstam par to paziņo; lai to atkal pielaistu, piešķiriet jaunu piekļuvi'),
        STAFF.admin,
      ),
      frame,
      acts: { back: { text: x('Back to support access', 'К доступу поддержки', 'Atpakaļ pie piekļuves'), kind: 'quiet' } },
    }),
    expired: () => ({
      title: x('Support access has ended', 'Доступ поддержки закончился', 'Atbalsta piekļuve ir beigusies'),
      lead: x(
        `The access ended by itself at the stated time: ${t.grantEnds}. Support sees nothing of this organization beyond the packet of a case.`,
        `Доступ закончился сам в назначенное время: ${t.grantEnds}. Сверх пакета обращения поддержка не видит в организации ничего.`,
        `Piekļuve beidzās pati noteiktajā laikā: ${t.grantEnds}. Ārpus pieteikuma paketes atbalsts organizācijā neredz neko.`,
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.state, { text: x('Expired', 'Срок истёк', 'Termiņš beidzies'), tone: 'over' }],
            [x('How', 'Как', 'Kā'), x('By itself, when the term ran out', 'Сам, по истечении срока', 'Pati, termiņam beidzoties')],
            [x('Open session of support', 'Открытый сеанс поддержки', 'Atbalsta atvērtā sesija'), x('Closed at the same moment', 'Закрыт в тот же момент', 'Slēgta tajā pašā brīdī')],
            ...granted,
            [
              x('To admit support again', 'Чтобы снова допустить поддержку', 'Lai atkal pielaistu atbalstu'),
              x('Grant a new access. An ended one cannot be extended', 'Выдайте новый доступ. Закончившийся продлить нельзя', 'Piešķiriet jaunu piekļuvi. Beigušos pagarināt nevar'),
            ],
          ],
        },
      ],
      acts: { grant: { text: again, kind: 'quiet' }, audit: seen },
    }),
    revoked: () => ({
      title: x('Support access was ended early', 'Доступ поддержки закрыт досрочно', 'Atbalsta piekļuve izbeigta pirms termiņa'),
      lead: x(
        `${STAFF.admin} ended the access on ${o.at.now}, before its term. The open session of support was closed at the same moment.`,
        `${STAFF.admin} закрыла доступ ${o.at.now}, до истечения срока. Открытый сеанс поддержки закрыт в тот же момент.`,
        `${STAFF.admin} izbeidza piekļuvi ${o.at.now}, pirms termiņa. Atbalsta atvērtā sesija tika slēgta tajā pašā brīdī.`,
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.state, { text: x('Ended early', 'Закрыт досрочно', 'Izbeigta pirms termiņa'), tone: 'over', note: t.since(HM.now) }],
            [x('Ended by', 'Кто закрыл', 'Izbeidza'), STAFF.admin],
            [x('Would have ended', 'Закончился бы', 'Būtu beigusies'), t.grantEnds],
            [
              x('Confirmed', 'Подтверждено', 'Apstiprināts'),
              x('By PactLatch itself: the session ran here and is closed', 'Самим PactLatch: сеанс шёл здесь и закрыт', 'Pats PactLatch: sesija notika šeit un ir slēgta'),
            ],
            [
              x('Support sees now', 'Что поддержка видит сейчас', 'Ko atbalsts redz tagad'),
              x('Only the packet of the case', 'Только пакет обращения', 'Tikai pieteikuma paketi'),
            ],
          ],
        },
      ],
      acts: { grant: { text: again, kind: 'quiet' }, audit: seen },
    }),
    audit: () => ({
      title: x('What support viewed', 'Что смотрела поддержка', 'Ko atbalsts skatīja'),
      lead: x(
        `Every view of ${STAFF.support} under this access, oldest first. The access only read: nothing was changed.`,
        `Все просмотры по этому доступу, сначала ранние: смотрел ${STAFF.support}. Доступ был только на чтение, ничего не менялось.`,
        `Visi skatījumi ar šo piekļuvi, vecākie vispirms: skatīja ${STAFF.support}. Piekļuve bija tikai lasīšanai, nekas netika mainīts.`,
      ),
      frame,
      blocks: [
        {
          kind: 'history',
          items: [
            {
              time: t.grantAt,
              who: STAFF.admin,
              what: x('Granted the access: operations and deliveries, Test, 24 hours.', 'Выдала доступ: операции и доставки, «Тест», 24 часа.', 'Piešķīra piekļuvi: operācijas un piegādes, «Tests», 24 stundas.'),
            },
            { time: t.day(HM.queueSeen), who: STAFF.support, what: x('Opened the queue of undelivered receipts.', 'Открыл очередь недоставленных квитанций.', 'Atvēra nepiegādāto kvīšu rindu.') },
            {
              time: t.day(HM.operationSeen),
              who: STAFF.support,
              what: x(
                `Opened operation ${OPS_IDS.flightBefore} and delivery ${OPS_IDS.delivery}. Sensitive values were masked.`,
                `Открыл операцию ${OPS_IDS.flightBefore} и доставку ${OPS_IDS.delivery}. Чувствительные значения были маскированы.`,
                `Atvēra operāciju ${OPS_IDS.flightBefore} un piegādi ${OPS_IDS.delivery}. Sensitīvās vērtības bija maskētas.`,
              ),
            },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Changed by support', 'Изменено поддержкой', 'Atbalsta mainīts'), t.nothing],
            [
              x('This record is kept', 'Запись хранится', 'Ieraksts glabājas'),
              x('365 days, in the audit log of the organization', '365 дней, в журнале аудита организации', '365 dienas, organizācijas audita žurnālā'),
            ],
          ],
        },
      ],
      acts: { back: { text: x('Back to support access', 'К доступу поддержки', 'Atpakaļ pie piekļuves'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

// D06-SUPPORT-SESSION: the support person inside the organization, for as long as its separate grant lasts.
// Support has no list of organizations, no cost and no environment beside it: the frame carries no sections, and the banner stands on every view.
const session: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const o = ops(locale);
  const t = words(locale);
  const d = deal(locale);
  const plain: Frame = { ...o.platform('cloud', STAFF.support), bare: true };
  const frame: Frame = {
    ...plain,
    banner: {
      kind: 'notice',
      title: x(`Support session in ${ORG.name}`, `Сеанс поддержки в организации ${ORG.name}`, `Atbalsta sesija organizācijā ${ORG.name}`),
      text: x(
        `It runs ${t.till(t.grantEnds)}. You read masked data only, and every view is recorded for the organization.`,
        `Он идёт ${t.till(t.grantEnds)}. Вы читаете только маскированные данные, и каждый просмотр записывается для организации.`,
        `Tā ilgst ${t.till(t.grantEnds)}. Jūs lasāt tikai maskētus datus, un katrs skatījums tiek reģistrēts organizācijai.`,
      ),
    },
  };
  const hidden = (text: string): Cell => ({ text, withheld: true });
  const masked = hidden(t.masked);
  const id = (text: string): Cell => ({ text, code: true });
  const recorded: [string, Cell] = [
    x('This view', 'Этот просмотр', 'Šis skatījums'),
    x(`Recorded for ${ORG.name}, ${o.at.now}`, `Записан для организации ${ORG.name}, ${o.at.now}`, `Reģistrēts organizācijai ${ORG.name}, ${o.at.now}`),
  ];
  const toCase = { text: t.toCase, kind: 'quiet' } as const;
  const notYours = x(
    "Done by the organization's operator, never by support",
    'Делает оператор организации, поддержка — никогда',
    'Dara organizācijas operators, atbalsts nekad',
  );
  const states: Record<string, () => AppSpec> = {
    active: () => ({
      title: x(`${ORG.name}, as support sees it`, `${ORG.name} глазами поддержки`, `${ORG.name} atbalsta skatījumā`),
      lead: x(
        `This session runs under the access ${STAFF.admin} granted, not under the packet of case ${OPS_IDS.case}.`,
        `Сеанс идёт по доступу, который выдала ${STAFF.admin}, а не по пакету обращения ${OPS_IDS.case}.`,
        `Sesija notiek ar piekļuvi, ko piešķīra ${STAFF.admin}, nevis ar pieteikuma ${OPS_IDS.case} paketi.`,
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.grantedBy, `${STAFF.admin}, ${t.grantAt}`],
            [t.reasonLabel, t.forGrant],
            [t.ends, { text: t.grantEnds, note: t.grantLeft }],
          ],
        },
        {
          kind: 'pairs',
          sides: [
            {
              title: x('You can open', 'Вы можете открыть', 'Jūs varat atvērt'),
              rows: t.reads,
            },
            {
              title: x('You never see', 'Вы никогда не видите', 'Jūs nekad neredzat'),
              rows: [...t.closedTo, [x('Other organizations', 'Другие организации', 'Citas organizācijas'), hidden(t.never)]],
            },
          ],
        },
      ],
      acts: { queue: x('Open undelivered receipts', 'К недоставленным квитанциям', 'Atvērt nepiegādātās kvītis'), case: toCase },
    }),
    // The one worklist the grant was asked for, as support reads it: no search, no filter and no other list.
    queue: () => {
      const open = w.to('open');
      const row = (op: string, service: string): Row => ({
        cells: [{ text: op, code: true, href: open, note: service }, mark(d.action.committed), mark(d.check.match), o.delivery.some(1, 2), { text: MASKED.url, code: true, note: o.delivery.isolated.text }],
      });
      return {
        title: x('Undelivered receipts', 'Недоставленные квитанции', 'Nepiegādātās kvītis'),
        crumb: ORG.name,
        lead: x(
          `2 receipts of ${ORG.name} in Test reached one of their two recipients. Both operations are done, and neither is run again.`,
          `2 квитанции организации ${ORG.name} в среде «Тест» дошли до одного из двух получателей. Обе операции выполнены, и ни одна не запускается заново.`,
          `2 organizācijas ${ORG.name} kvītis vidē «Tests» sasniedza vienu no diviem saņēmējiem. Abas operācijas ir izpildītas, un neviena netiek palaista vēlreiz.`,
        ),
        frame,
        blocks: [
          {
            kind: 'table',
            caption: x('Undelivered receipts of Test, oldest first, masked', 'Недоставленные квитанции среды «Тест», сначала старые, с маскированием', 'Vides «Tests» nepiegādātās kvītis, vecākās vispirms, maskētas'),
            head: [x('Operation', 'Операция', 'Operācija'), d.axes.action, d.axes.check, d.axes.delivery, x('Recipient without an acknowledgment', 'Получатель, не сообщивший о получении', 'Saņēmējs, kas nav ziņojis par saņemšanu')],
            rows: [row(ERP_OP, SERVICES.stores.name), row(OPS_IDS.flightBefore, SERVICES.air.name)],
          },
          {
            kind: 'facts',
            rows: [
              [x('The recipient', 'Получатель', 'Saņēmējs'), [o.delivery.isolated, t.isolatedSince]],
              [x('Search, filters and other lists', 'Поиск, фильтры и другие списки', 'Meklēšana, filtri un citi saraksti'), hidden(t.notGranted)],
              recorded,
            ],
          },
        ],
        acts: { back: { text: x('Back to the session', 'К сеансу', 'Atpakaļ uz sesiju'), kind: 'quiet' } },
      };
    },
    // One operation as support reads it: the four facts, what is masked, and the delivery that failed. Nothing here acts.
    operation: () => ({
      title: x(`Flight booking at ${SERVICES.air.name}`, `Бронирование рейса у ${SERVICES.air.name}`, `Lidojuma rezervācija pie ${SERVICES.air.name}`),
      crumb: OPS_IDS.flightBefore,
      lead: x(
        'The booking is done and matches what was approved. Its receipt reached one of two recipients; the other last answered 200 without the acknowledgment.',
        'Бронь выполнена и совпадает с одобренным. Квитанция дошла до одного из двух получателей; второй в последний раз ответил 200, не сообщив о получении.',
        'Rezervācija ir izpildīta un atbilst apstiprinātajam. Kvīts sasniedza vienu no diviem saņēmējiem; otrs pēdējoreiz atbildēja ar 200, neziņojot par saņemšanu.',
      ),
      marks: [
        [d.axes.action, mark(d.action.committed)],
        [d.axes.check, mark(d.check.match)],
        [d.axes.delivery, o.delivery.some(1, 2)],
        [d.axes.group, mark(d.group.partial)],
      ],
      frame,
      blocks: [
        {
          kind: 'table',
          caption: x(`Operation ${OPS_IDS.flightBefore}, as support sees it`, `Операция ${OPS_IDS.flightBefore} глазами поддержки`, `Operācija ${OPS_IDS.flightBefore} atbalsta skatījumā`),
          head: [x('Field', 'Поле', 'Lauks'), x('What you see', 'Что вы видите', 'Ko jūs redzat')],
          rows: [
            { cells: [x('Service and action', 'Сервис и действие', 'Pakalpojums un darbība'), { text: SERVICES.air.action, code: true, note: SERVICES.air.name }] },
            { cells: [x('Sent', 'Отправлено', 'Nosūtīts'), t.eve('10:12')] },
            { cells: [x('Passenger name', 'Имя пассажира', 'Pasažiera vārds'), masked] },
            { cells: [x('Total and payment card', 'Сумма и платёжная карта', 'Summa un maksājumu karte'), masked] },
            { cells: [t.payloads, hidden(t.never)] },
          ],
        },
        { kind: 'head', text: x('Delivery of the receipt', 'Доставка квитанции', 'Kvīts piegāde') },
        {
          kind: 'facts',
          rows: [
            [x('Delivery and event', 'Доставка и событие', 'Piegāde un notikums'), [id(OPS_IDS.delivery), id(OPS_IDS.event)]],
            [x('First recipient', 'Первый получатель', 'Pirmais saņēmējs'), [id(MASKED.ok), o.delivery.ack, t.eve('10:13')]],
            [
              x('Second recipient', 'Второй получатель', 'Otrais saņēmējs'),
              [id(MASKED.url), o.delivery.sent, x(`5 attempts, the last ${t.eve('16:20')}`, `5 попыток, последняя ${t.eve('16:20')}`, `5 mēģinājumi, pēdējais ${t.eve('16:20')}`)],
            ],
            [x('Its answers', 'Его ответы', 'Tā atbildes'), x('10:13 and 10:20 EET: none in 10 s. 10:50, 12:20 and 16:20 EET: 200 without the ACK contract. The body is never shown', '10:13 и 10:20 EET: нет ответа за 10 с. 10:50, 12:20 и 16:20 EET: 200 без контракта ACK. Тело ответа не показывается', '10:13 un 10:20 EET: nav atbildes 10 s laikā. 10:50, 12:20 un 16:20 EET: 200 bez ACK līguma. Atbildes saturs netiek rādīts')],
            [x('The recipient', 'Получатель', 'Saņēmējs'), [o.delivery.isolated, t.isolatedSince]],
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Re-reading the source, resending the receipt, opening a dispute', 'Повторное чтение источника, повторная отправка квитанции, открытие спора', 'Avota atkārtota nolasīšana, kvīts atkārtota sūtīšana, strīda atvēršana'), notYours],
            recorded,
          ],
        },
      ],
      acts: { back: { text: x('Back to undelivered receipts', 'К недоставленным квитанциям', 'Pie nepiegādātajām kvītīm'), kind: 'quiet' } },
      // Unmasking is not an action of this access: it is drawn so that support sees why, and it leads nowhere.
      extra: [
        {
          text: x('Unmask', 'Раскрыть', 'Atklāt'),
          href: w.state('operation'),
          off: x(
            "Support never unmasks. The organization's operator can, with a reason, for one view.",
            'Поддержка не раскрывает значения никогда. Это может оператор организации: с причиной и на один просмотр.',
            'Atbalsts vērtības neatklāj nekad. To var organizācijas operators: ar iemeslu un vienam skatījumam.',
          ),
        },
      ],
    }),
    ended: () => ({
      title: x('The support session is closed', 'Сеанс поддержки закрыт', 'Atbalsta sesija ir slēgta'),
      lead: x(
        `The support access to ${ORG.name} has ended, so this session was closed. Nothing of the organization is shown.`,
        `Доступ поддержки к организации ${ORG.name} закончился, поэтому сеанс закрыт. Данные организации не показываются.`,
        `Atbalsta piekļuve organizācijai ${ORG.name} ir beigusies, tāpēc sesija ir slēgta. Organizācijas dati netiek rādīti.`,
      ),
      frame: plain,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Ended', 'Закончился', 'Beidzās'), t.grantEnds],
            [x('Why', 'Почему', 'Kāpēc'), x('The term set by the organization ran out', 'Истёк срок, заданный организацией', 'Beidzās organizācijas noteiktais termiņš')],
            [x('Your views', 'Ваши просмотры', 'Jūsu skatījumi'), x('Stay in the audit log of the organization', 'Остаются в журнале аудита организации', 'Paliek organizācijas audita žurnālā')],
            [
              x('To come back', 'Чтобы вернуться', 'Lai atgrieztos'),
              x(
                'Ask in the case. The organization grants a new access; support cannot extend one',
                'Попросите в обращении. Новый доступ выдаёт организация; продлить его поддержка не может',
                'Lūdziet pieteikumā. Jaunu piekļuvi piešķir organizācija; atbalsts to pagarināt nevar',
              ),
            ],
          ],
        },
      ],
      acts: { case: toCase },
    }),
    forbidden: () => ({
      title: x('No active grant', 'Нет действующего доступа', 'Nav spēkā esošas piekļuves'),
      lead: x(
        'No organization has granted access for this address, or there is no such organization. Nothing is shown.',
        'По этому адресу ни одна организация не выдала доступ, либо такой организации нет. Ничего не показано.',
        'Šai adresei neviena organizācija nav piešķīrusi piekļuvi, vai šādas organizācijas nav. Nekas netiek rādīts.',
      ),
      frame: plain,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Address', 'Адрес', 'Adrese'), { text: '/platform/support/…', code: true }],
            [
              x('How access appears', 'Как появляется доступ', 'Kā rodas piekļuve'),
              x(
                'An owner or administrator of an organization grants it for a stated time',
                'Его на заданный срок выдаёт владелец или администратор организации',
                'To uz noteiktu laiku piešķir organizācijas īpašnieks vai administrators',
              ),
            ],
          ],
        },
      ],
      acts: { case: toCase },
    }),
  };
  return states[state]?.();
};

// D06-SUPPORT-CASE: a person asks for help in text. No call, no voice code, no QR code and no sound is ever required.
// The diagnostic packet of a case releases only its own fields. Anything wider is the separate grant of D06-SUPPORT-ACCESS.
const cases: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const o = ops(locale);
  const t = words(locale);
  const frame: Frame = { signed: true, user: STAFF.admin };
  const st = {
    received: x('Received', 'Принято', 'Saņemts'),
    assigned: x('Assigned', 'Назначено', 'Piešķirts'),
    awaiting: x('Waiting for your answer', 'Ждёт вашего ответа', 'Gaida jūsu atbildi'),
    resolved: x('Resolved', 'Решено', 'Atrisināts'),
    reopened: x('Reopened', 'Открыто снова', 'Atvērts no jauna'),
    closed: x('Closed', 'Закрыто', 'Slēgts'),
  };
  const n = {
    operation: x('Operation', 'Операция', 'Operācija'),
    delivery: x('Delivery and event', 'Доставка и событие', 'Piegāde un notikums'),
    recipient: x('Recipient address', 'Адрес получателя', 'Saņēmēja adrese'),
    answer: x('Last answer of the recipient', 'Последний ответ получателя', 'Saņēmēja pēdējā atbilde'),
    trace: x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'),
    email: x('Your email', 'Ваша почта', 'Jūsu e-pasts'),
    priority: x('Priority', 'Приоритет', 'Prioritāte'),
    ordinary: x('Ordinary', 'Обычный', 'Parasta'),
    diagnostics: x('Diagnostics', 'Диагностика', 'Diagnostika'),
    target: x('A target, not a guarantee', 'Цель, а не гарантия', 'Mērķis, nevis garantija'),
    noAck: x('200 without the ACK contract', '200 без контракта ACK', '200 bez ACK līguma'),
    notInPacket: x('Never in a packet', 'В пакет не попадают никогда', 'Paketē nenonāk nekad'),
    beyond: x('Anything beyond the packet', 'Всё, что сверх пакета', 'Viss ārpus paketes'),
    yours: x('Yours', 'За вами', 'Jūsu'),
    none: x('None', 'Не ожидается', 'Nav gaidāma'),
    dialogue: x('Open the dialogue', 'Открыть переписку', 'Atvērt saraksti'),
    newCase: x('Write a new case', 'Написать новое обращение', 'Rakstīt jaunu pieteikumu'),
  };
  const id: Cell = { text: OPS_IDS.case, code: true };
  const fromMara = x(`${STAFF.admin}. Delivered to support`, `${STAFF.admin}. Доставлено поддержке`, `${STAFF.admin}. Piegādāts atbalstam`);
  const fromJonas = x(`${t.jonas}. Accepted by the mail server`, `${t.jonas}. Принято почтовым сервером`, `${t.jonas}. Pasta serveris pieņēma`);
  const asked = x(
    `Our ERP did not get the receipt of operation ${OPS_IDS.flightBefore}. The ERP answers 200, yet the receipt stays undelivered.`,
    `Наша ERP не получила квитанцию операции ${OPS_IDS.flightBefore}. ERP отвечает 200, но квитанция остаётся недоставленной.`,
    `Mūsu ERP nesaņēma operācijas ${OPS_IDS.flightBefore} kvīti. ERP atbild ar 200, taču kvīts joprojām nav piegādāta.`,
  );
  // The dialogue so far, oldest first. It ends with a question of support, so the case waits for the customer.
  const talk = [
    { time: o.at.caseOpened, who: fromMara, what: asked },
    {
      time: t.day(HM.took),
      who: fromJonas,
      what: x(
        'I took the case. I see the fields you released and nothing else.',
        'Я взял обращение. Вижу переданные вами поля и больше ничего.',
        'Es pārņēmu pieteikumu. Redzu jūsu nodotos laukus un neko citu.',
      ),
    },
    {
      time: t.day(HM.explained),
      who: fromJonas,
      what: x(
        'The packet shows that your ERP answered 200 without the acknowledgment PactLatch waits for. So the receipt is kept as undelivered, and nothing was lost. To see every delivery attempt I need access to the queue: you can grant it under Support access, for a time you choose.',
        'По пакету видно, что ваша ERP ответила 200 без сообщения о получении, которого ждёт PactLatch. Поэтому квитанция числится недоставленной, и ничего не потеряно. Чтобы увидеть все попытки доставки, мне нужен доступ к очереди: его можно выдать в разделе «Доступ поддержки» на выбранный вами срок.',
        'Pakete rāda, ka jūsu ERP atbildēja ar 200 bez paziņojuma par saņemšanu, ko gaida PactLatch. Tāpēc kvīts skaitās nepiegādāta, un nekas nav zaudēts. Lai redzētu visus piegādes mēģinājumus, man vajadzīga piekļuve rindai: to var piešķirt sadaļā «Atbalsta piekļuve» uz jūsu izvēlētu laiku.',
      ),
    },
    { time: t.day(HM.grantSaid), who: fromMara, what: x('Granted for 24 hours.', 'Выдала на 24 часа.', 'Piešķīru uz 24 stundām.') },
    {
      time: t.day(HM.asked),
      who: fromJonas,
      what: x(
        'Two attempts got no answer and three got 200 without the ACK. Does your ERP send the ACK with the digest of the receipt?',
        'Две попытки остались без ответа, три получили 200 без ACK. Отправляет ли ваша ERP ACK с дайджестом квитанции?',
        'Divi mēģinājumi palika bez atbildes, trīs saņēma 200 bez ACK. Vai jūsu ERP sūta ACK ar kvīts jaucējvērtību?',
      ),
    },
  ];
  const solved = {
    time: t.day(HM.resolved),
    who: fromJonas,
    what: x(
      `Your operator resent the receipt at ${HM.resent} EET with the same event ID, and your ERP acknowledged it with the matching digest. The order was not run again. I am marking the case as resolved.`,
      `Ваш оператор повторно отправил квитанцию в ${HM.resent} EET с тем же идентификатором события, и ваша ERP сообщила о получении с совпадающим дайджестом. Заказ повторно не выполнялся. Отмечаю обращение как решённое.`,
      `Jūsu operators plkst. ${HM.resent} EET atkārtoti nosūtīja kvīti ar to pašu notikuma ID, un jūsu ERP paziņoja par saņemšanu ar atbilstošu jaucējvērtību. Pasūtījums netika izpildīts vēlreiz. Atzīmēju pieteikumu kā atrisinātu.`,
    ),
  };
  // After a question of support the turn is the customer's: no deadline of support is shown.
  const waiting: [string, Cell][] = [
    [t.state, { text: st.awaiting, tone: 'alert', note: t.since(HM.asked) }],
    [t.owner, STAFF.support],
    [t.nextReply, n.yours],
  ];
  const afterAnswer: Facts = [
    [
      x('After your answer', 'После вашего ответа', 'Pēc jūsu atbildes'),
      { text: x('Support replies within one working day', 'Поддержка отвечает в течение одного рабочего дня', 'Atbalsts atbild vienas darba dienas laikā'), note: n.target },
    ],
  ];
  // The customer's answer to the question of support, and the dialogue once it is in the case.
  const reply = x(
    `No: our ERP answers 200 and nothing else. I am adding the ACK with the digest of the receipt today.`,
    `Нет: наша ERP отвечает 200 и больше ничего. Сегодня добавлю ACK с дайджестом квитанции.`,
    `Nē: mūsu ERP atbild ar 200 un neko vairāk. Šodien pievienošu ACK ar kvīts jaucējvērtību.`,
  );
  const answer = (submit: string, value?: string): Block => ({
    kind: 'form',
    action: w.to('reply'),
    submit,
    note: x(
      'Text only. Support then answers within one working day: a target, not a guarantee.',
      'Только текст. После этого поддержка отвечает в течение одного рабочего дня: это цель, а не гарантия.',
      'Tikai teksts. Pēc tam atbalsts atbild vienas darba dienas laikā: tas ir mērķis, nevis garantija.',
    ),
    fields: [{ name: 'reply', label: x('Your reply', 'Ваш ответ', 'Jūsu atbilde'), area: true, required: true, value }],
  });
  // The diagnostic packet: each field with the value as it would leave, and whether the person keeps it in. The email is left out.
  const packet = () => {
    const fields: [name: string, label: string, leaves: Cell, kept: boolean][] = [
      ['operation', n.operation, { text: OPS_IDS.flightBefore, code: true }, true],
      ['delivery', n.delivery, { text: `${OPS_IDS.delivery}, ${OPS_IDS.event}`, code: true }, true],
      ['recipient', n.recipient, { text: MASKED.url, code: true, note: t.masked }, true],
      ['answer', n.answer, x(`${n.noAck}, no body`, `${n.noAck}, без тела ответа`, `${n.noAck}, bez atbildes satura`), true],
      ['trace', n.trace, { text: PACKET_TRACE, code: true }, true],
      ['email', n.email, { text: MASKED.mail, code: true, note: t.masked }, false],
    ];
    const send = x('Send', 'Отправить', 'Sūtīt');
    const omit = x('Leave out', 'Не отправлять', 'Nesūtīt');
    const table: Block = {
      kind: 'table',
      caption: x('The diagnostic packet, field by field', 'Диагностический пакет по полям', 'Diagnostikas pakete pa laukiem'),
      head: [x('Field', 'Поле', 'Lauks'), x('As it leaves', 'В каком виде уйдёт', 'Kādā veidā tiks nosūtīts'), x('In the packet', 'В пакете', 'Paketē')],
      rows: fields.map(([, label, leaves, kept]): Row => ({ cells: [label, leaves, kept ? x('Sent', 'Отправляется', 'Tiek sūtīts') : { text: x('Left out', 'Не отправляется', 'Netiek sūtīts'), withheld: true }] })),
    };
    const said = (cell: Cell) => (typeof cell === 'string' ? cell : cell.note ? `${cell.text}, ${cell.note.toLowerCase()}` : cell.text);
    const picks = fields.map(([name, label, leaves, kept]): Field => ({ name, label, hint: said(leaves), value: kept ? 'send' : 'omit', choices: [['send', send], ['omit', omit]] }));
    const consent = (value?: string): Field => ({
      name: 'consent',
      label: x('Consent', 'Согласие', 'Piekrišana'),
      required: true,
      value,
      choices: [
        [
          'agree',
          x('I agree to send these fields', 'Соглашаюсь отправить эти поля', 'Piekrītu nosūtīt šos laukus'),
          x(
            `This packet releases these fields only, ${t.till(o.at.accessEnds)}. Anything more needs a separate grant from you.`,
            `Пакет передаёт только эти поля, ${t.till(o.at.accessEnds)}. Для всего остального нужен отдельный доступ от вас.`,
            `Pakete nodod tikai šos laukus, ${t.till(o.at.accessEnds)}. Visam pārējam vajadzīga atsevišķa jūsu piekļuve.`,
          ),
        ],
        [
          'without',
          x('Send without diagnostics', 'Отправить без диагностики', 'Nosūtīt bez diagnostikas'),
          x(
            'The case goes with your text only. No field of the packet is sent.',
            'Обращение уйдёт только с вашим текстом. Ни одно поле пакета не отправляется.',
            'Pieteikums tiek nosūtīts tikai ar jūsu tekstu. Neviens paketes lauks netiek sūtīts.',
          ),
        ],
      ],
    });
    return { table, picks, consent };
  };
  // A closed case, drawn the same behind the question that deletes it.
  const shut = (): Pick<AppSpec, 'title' | 'lead' | 'frame' | 'blocks'> => ({
    title: x('The case is closed', 'Обращение закрыто', 'Pieteikums ir slēgts'),
    lead: x(
      `Case ${OPS_IDS.case} of ${ORG.name} is closed, and nothing more is expected from you. The diagnostics and then the case are deleted on the dates below, or now if you ask.`,
      `Обращение ${OPS_IDS.case} организации ${ORG.name} закрыто, от вас больше ничего не требуется. Диагностика, а затем и обращение удаляются в указанные ниже сроки или сейчас, если вы попросите.`,
      `Organizācijas ${ORG.name} pieteikums ${OPS_IDS.case} ir slēgts, un no jums vairs nekas netiek gaidīts. Diagnostika un pēc tam pieteikums tiek dzēsti zemāk norādītajos datumos vai tagad, ja to lūdzat.`,
    ),
    frame,
    blocks: [
      {
        kind: 'facts',
        rows: [
          [t.number, id],
          [t.state, { text: st.closed, tone: 'over', note: t.since(HM.closed) }],
          [
            x('Diagnostics are deleted', 'Диагностика удаляется', 'Diagnostika tiek dzēsta'),
            { text: o.at.accessEnds, note: x(`${t.accessLeft}: 7 days after the release`, `${t.accessLeft}: 7 дней после передачи`, `${t.accessLeft}: 7 dienas pēc nodošanas`) },
          ],
          [
            x('The case is deleted', 'Обращение удаляется', 'Pieteikums tiek dzēsts'),
            { text: t.caseGone, note: x('in 90 days, counted from the closing', 'через 90 дней, считая от закрытия', 'pēc 90 dienām, skaitot no slēgšanas') },
          ],
          [x('What stays after that', 'Что остаётся после этого', 'Kas paliek pēc tam'), x('The number and the dates', 'Номер и даты', 'Numurs un datumi')],
        ],
      },
    ],
  });
  const backups = x('Backups', 'Резервные копии', 'Rezerves kopijas');
  const backupsHold = x('Hold them until 28 Jan 2027 at the latest', 'Хранят их не дольше чем до 28 января 2027', 'Glabā tās ne ilgāk kā līdz 2027. gada 28. janvārim');
  const toCases = x('Back to your cases', 'К вашим обращениям', 'Atpakaļ pie pieteikumiem');
  const remove = x('Delete the case now', 'Удалить обращение сейчас', 'Dzēst pieteikumu tagad');
  const endPacket = x('End access to the packet', 'Закрыть доступ к пакету', 'Beigt piekļuvi paketei');
  // The case support took, with what it sees: drawn the same behind the question that ends the access to the packet.
  const taken = (): Pick<AppSpec, 'title' | 'lead' | 'marks' | 'frame' | 'blocks'> => {
    const released = x('Released', 'Передано', 'Nodots');
    return {
      title: x('Support took your case', 'Поддержка взяла обращение', 'Atbalsts pārņēma pieteikumu'),
      lead: x(
        `${STAFF.support} of cloud support owns case ${OPS_IDS.case} of ${ORG.name} now. He sees only the fields you released.`,
        `Обращение ${OPS_IDS.case} организации ${ORG.name} теперь ведёт ${STAFF.support} из поддержки облака. Он видит только переданные вами поля.`,
        `Organizācijas ${ORG.name} pieteikumu ${OPS_IDS.case} tagad ved ${STAFF.support} no mākoņa atbalsta. Viņš redz tikai jūsu nodotos laukus.`,
      ),
      marks: [
        [t.state, { text: st.assigned, tone: 'held', note: t.since(HM.took) }],
        [t.due, { text: o.at.caseDue, note: t.dueLeft }],
        [t.ends, { text: o.at.accessEnds, note: t.accessLeft }],
      ],
      frame,
      blocks: [
        {
          kind: 'rights',
          label: x('What support sees', 'Что видит поддержка', 'Ko redz atbalsts'),
          items: [
            { name: x('Operation, delivery and event', 'Операция, доставка и событие', 'Operācija, piegāde un notikums'), said: released },
            { name: n.recipient, said: x('Released, masked', 'Передан, маскирован', 'Nodota, maskēta') },
            { name: n.answer, said: x('Released, status only', 'Передан, только статус', 'Nodota, tikai statuss') },
            { name: n.trace, said: released },
            { name: n.email, said: x('Left out by you', 'Вы не отправили', 'Jūs nenosūtījāt'), refused: true },
            { name: t.payloads, said: n.notInPacket, refused: true },
            { name: n.beyond, said: x('Only with a separate grant from you', 'Только по отдельному доступу от вас', 'Tikai ar atsevišķu jūsu piekļuvi'), refused: true },
          ],
        },
      ],
    };
  };
  const states: Record<string, () => AppSpec> = {
    compose: () => ({
      title: x('Write to support', 'Написать в поддержку', 'Rakstīt atbalstam'),
      lead: x(
        `You write as ${STAFF.admin} of ${ORG.name}. Everything happens in text, and a call is never required.`,
        `Вы пишете как ${STAFF.admin}, ${ORG.name}. Всё решается текстом, звонить не придётся.`,
        `Jūs rakstāt kā ${STAFF.admin} no ${ORG.name}. Viss notiek rakstiski, un zvanīt nevajadzēs.`,
      ),
      frame,
      blocks: [
        {
          kind: 'form',
          action: w.to('preview-diagnostics'),
          submit: x('Next: diagnostics', 'Далее: диагностика', 'Tālāk: diagnostika'),
          note: x(
            'Nothing is sent on this step. On the next one you see the diagnostic packet and choose whether it goes with the case.',
            'На этом шаге ничего не отправляется. На следующем вы увидите диагностический пакет и решите, прилагать ли его.',
            'Šajā solī nekas netiek sūtīts. Nākamajā jūs redzēsiet diagnostikas paketi un izlemsiet, vai to pievienot.',
          ),
          fields: [
            { name: 'reason', label: x('Reason', 'Причина обращения', 'Pieteikuma iemesls'), area: true, value: t.reason, required: true },
            {
              name: 'details',
              label: x('What happened', 'Что произошло', 'Kas notika'),
              area: true,
              value: asked,
              hint: x(
                'Do not paste secrets or payloads. Diagnostics are added separately, and only if you agree.',
                'Не вставляйте секреты и содержимое запросов. Диагностика добавляется отдельно и только с вашего согласия.',
                'Neielīmējiet noslēpumus un pieprasījumu saturu. Diagnostiku pievieno atsevišķi un tikai ar jūsu piekrišanu.',
              ),
            },
            {
              name: 'priority',
              label: n.priority,
              value: 'normal',
              choices: [
                [
                  'normal',
                  n.ordinary,
                  x(
                    'A reply within one working day. This is a target and not a guarantee.',
                    'Ответ в течение одного рабочего дня. Это цель, а не гарантия.',
                    'Atbilde vienas darba dienas laikā. Tas ir mērķis, nevis garantija.',
                  ),
                ],
                [
                  'blocked',
                  x('Work is blocked', 'Работа остановлена', 'Darbs ir apstājies'),
                  x(
                    'Read first by the person on duty. Say what is blocked.',
                    'Дежурный читает его первым. Напишите, что именно остановлено.',
                    'Dežurants to izlasa vispirms. Uzrakstiet, kas tieši ir apstājies.',
                  ),
                ],
              ],
            },
            {
              name: 'notify',
              label: x('How to tell you about a reply', 'Как сообщить вам об ответе', 'Kā jums paziņot par atbildi'),
              value: 'email',
              choices: [
                ['email', x('By email and in your account', 'По почте и в личном кабинете', 'Pa e-pastu un jūsu kontā'), MAIL],
                [
                  'account',
                  x('In your account only', 'Только в личном кабинете', 'Tikai jūsu kontā'),
                  x(
                    'A notice in the notification center. No call, no voice code and no sound.',
                    'Уведомление в центре уведомлений. Без звонков, голосовых кодов и звуковых сигналов.',
                    'Paziņojums paziņojumu centrā. Bez zvaniem, balss kodiem un skaņas signāliem.',
                  ),
                ],
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: x(
            'Cloud support answers in text. On a self-hosted installation the case goes to its own operator.',
            'Поддержка облака отвечает текстом. В своей установке обращение получает её собственный оператор.',
            'Mākoņa atbalsts atbild rakstiski. Pašu instalācijā pieteikumu saņem tās operators.',
          ),
        },
      ],
      acts: { send: { text: x('Send the text only', 'Отправить только текст', 'Sūtīt tikai tekstu'), kind: 'plain' } },
      extra: [{ text: x('Your cases', 'Ваши обращения', 'Jūsu pieteikumi'), href: w.state('list'), kind: 'quiet' }],
    }),
    diagnostics: () => {
      const p = packet();
      return {
        title: x('Preview of the diagnostics', 'Предпросмотр диагностики', 'Diagnostikas priekšskatījums'),
        lead: x(
          `These fields of ${ORG.name} would go to support with your case, masked as shown. Leave out any of them, or send the case without the packet.`,
          `Эти поля организации ${ORG.name} уйдут в поддержку вместе с обращением в таком маскированном виде. Любое можно исключить, а обращение можно отправить и без пакета.`,
          `Šie organizācijas ${ORG.name} lauki nonāktu atbalstā kopā ar pieteikumu, maskēti tā, kā parādīts. Jebkuru var izlaist, un pieteikumu var nosūtīt arī bez paketes.`,
        ),
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [t.ends, { text: o.at.accessEnds, note: x(`${t.accessLeft}; then the packet is deleted`, `${t.accessLeft}; после этого пакет удаляется`, `${t.accessLeft}; pēc tam pakete tiek dzēsta`) }],
              [t.payloads, { text: n.notInPacket, withheld: true }],
              [t.secrets, { text: n.notInPacket, withheld: true }],
              [
                n.beyond,
                {
                  text: x('Not released: it needs a separate grant from you', 'Не передаётся: нужен отдельный доступ от вас', 'Netiek nodots: vajadzīga atsevišķa jūsu piekļuve'),
                  withheld: true,
                },
              ],
            ],
          },
          {
            kind: 'form',
            action: w.to('send'),
            submit: x('Send the case', 'Отправить обращение', 'Nosūtīt pieteikumu'),
            cancel: { text: x('Back', 'Назад', 'Atpakaļ'), href: w.state('compose'), kind: 'quiet' },
            fields: [...p.picks, p.consent()],
          },
        ],
        events: { 'not-sent': x('No answer came', 'Ответа не было', 'Atbildes nebija') },
      };
    },
    'not-sent': () => ({
      title: x('Preview of the diagnostics', 'Предпросмотр диагностики', 'Diagnostikas priekšskatījums'),
      frame,
      top: notSent(locale, w.pair),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Reason', 'Причина обращения', 'Pieteikuma iemesls'), t.reason],
            [x('What happened', 'Что произошло', 'Kas notika'), asked],
            [n.priority, n.ordinary],
          ],
        },
        packet().table,
        {
          kind: 'form',
          action: w.to('send'),
          submit: x('Send the case', 'Отправить обращение', 'Nosūtīt pieteikumu'),
          cancel: w.link('edit', x('Change the text', 'Изменить текст', 'Mainīt tekstu'), 'quiet'),
          fields: [packet().consent('agree')],
        },
      ],
    }),
    received: () => ({
      title: x('The case is received', 'Обращение принято', 'Pieteikums ir saņemts'),
      lead: x(
        `${ORG.name}: your case has the number ${OPS_IDS.case}. A reply in text is due by ${o.at.caseDue}.`,
        `${ORG.name}: обращению присвоен номер ${OPS_IDS.case}. Текстовый ответ ожидается до ${o.at.caseDue}.`,
        `${ORG.name}: pieteikumam piešķirts numurs ${OPS_IDS.case}. Rakstiska atbilde gaidāma ${t.till(o.at.caseDue)}.`,
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.number, id],
            [t.state, { text: st.received, tone: 'open', note: t.since('11:20') }],
            [
              t.owner,
              x(
                'Cloud support. A named person takes the case next',
                'Поддержка облака. Дальше обращение возьмёт конкретный человек',
                'Mākoņa atbalsts. Tālāk pieteikumu pārņems konkrēts cilvēks',
              ),
            ],
            [t.due, { text: o.at.caseDue, note: x(`${t.dueLeft}: a target, not a guarantee`, `${t.dueLeft}: цель, а не гарантия`, `${t.dueLeft}: mērķis, nevis garantija`) }],
            [t.reasonLabel, t.reason],
            [n.priority, n.ordinary],
            [n.diagnostics, { text: x('Released, masked', 'Передана, маскирована', 'Nodota, maskēta'), note: `${t.ends}: ${o.at.accessEnds}` }],
            [
              x('How you are told', 'Как вам сообщат', 'Kā jums paziņos'),
              x('By email and in your account. No call is needed', 'По почте и в личном кабинете. Звонок не нужен', 'Pa e-pastu un jūsu kontā. Zvans nav vajadzīgs'),
            ],
          ],
        },
      ],
      acts: { back: { text: toCases, kind: 'quiet' } },
      events: { assigned: x('Support took the case', 'Поддержка взяла обращение', 'Atbalsts pārņēma pieteikumu') },
    }),
    assigned: () => ({ ...taken(), acts: { thread: n.dialogue, end: { text: endPacket, kind: 'ink' } } }),
    'packet-end-confirm': () => ({
      ...taken(),
      dialog: {
        title: x('End the access to the packet?', 'Закрыть доступ к пакету?', 'Beigt piekļuvi paketei?'),
        ends: [
          [x('Fields you released', 'Переданные вами поля', 'Jūsu nodotie lauki'), x('Support cannot open them again', 'Поддержка больше не сможет их открыть', 'Atbalsts tos vairs nevarēs atvērt')],
          [x('The case', 'Обращение', 'Pieteikums'), x('Stays open and is answered in text', 'Остаётся открытым, отвечают текстом', 'Paliek atvērts, atbild rakstiski')],
          [x('Separate support access', 'Отдельный доступ поддержки', 'Atsevišķa atbalsta piekļuve'), x(`Not touched: it runs ${t.till(t.grantEnds)}`, `Не затрагивается: действует ${t.till(t.grantEnds)}`, `Netiek skarta: ir spēkā ${t.till(t.grantEnds)}`)],
        ],
      },
      acts: {
        end: { text: endPacket, kind: 'ink', says: x('The packet closes for support at once.', 'Пакет сразу закрывается для поддержки.', 'Pakete atbalstam tiek slēgta uzreiz.') },
        cancel: { text: x('Keep the access', 'Оставить доступ', 'Paturēt piekļuvi'), focus: true, says: x(`It runs ${t.till(o.at.accessEnds)}.`, `Он действует ${t.till(o.at.accessEnds)}.`, `Tā ir spēkā ${t.till(o.at.accessEnds)}.`) },
      },
    }),
    'packet-ended': () => ({
      title: x('The packet is closed for support', 'Пакет закрыт для поддержки', 'Pakete atbalstam ir slēgta'),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.number, id],
            [x('Access to the packet', 'Доступ к пакету', 'Piekļuve paketei'), { text: x('Ended', 'Закрыт', 'Izbeigta'), tone: 'over', note: t.since(HM.now) }],
            [x('Ended by', 'Кто закрыл', 'Izbeidza'), STAFF.admin],
            [x('Views before that', 'Просмотры до этого', 'Skatījumi pirms tam'), x('2, both recorded', '2, оба записаны', '2, abi reģistrēti')],
            [x('The case', 'Обращение', 'Pieteikums'), x('Open', 'Открыто', 'Atvērts')],
          ],
        },
      ],
      acts: { thread: n.dialogue },
    }),
    thread: () => ({
      title: x('The dialogue of the case', 'Переписка по обращению', 'Pieteikuma sarakste'),
      lead: x(
        `${ORG.name}, ${OPS_IDS.case}: ${t.reason}. Each message says who wrote it and how far it got.`,
        `${ORG.name}, ${OPS_IDS.case}: ${t.reason}. У каждого сообщения указано, кто его написал и докуда оно дошло.`,
        `${ORG.name}, ${OPS_IDS.case}: ${t.reason}. Pie katras ziņas ir norādīts, kas to rakstīja un cik tālu tā nonāca.`,
      ),
      marks: waiting,
      frame,
      blocks: [
        { kind: 'history', items: talk },
        answer(x('Send the reply', 'Отправить ответ', 'Nosūtīt atbildi')),
      ],
      acts: {
        diagnostics: { text: x('What support sees', 'Что видит поддержка', 'Ko redz atbalsts'), kind: 'plain' },
        back: { text: toCases, kind: 'quiet' },
      },
      events: { 'not-sent': x('No answer came', 'Ответа не было', 'Atbildes nebija') },
    }),
    replied: () => ({
      title: x('Your reply is in the case', 'Ваш ответ добавлен в обращение', 'Jūsu atbilde ir pieteikumā'),
      lead: x(
        `${STAFF.support} is told about it now. The turn is his: nothing more is expected from you until he answers in case ${OPS_IDS.case}.`,
        `${STAFF.support} уже знает о нём. Теперь его очередь: пока он не ответит в обращении ${OPS_IDS.case}, от вас ничего не требуется.`,
        `${STAFF.support} par to jau zina. Tagad ir viņa kārta: kamēr viņš neatbild pieteikumā ${OPS_IDS.case}, no jums nekas netiek gaidīts.`,
      ),
      marks: [
        [t.state, { text: x('Waiting for support', 'Ждёт ответа поддержки', 'Gaida atbalsta atbildi'), tone: 'open', note: t.since(HM.replied) }],
        [t.owner, STAFF.support],
        [t.due, { text: t.replyDue, note: n.target }],
      ],
      frame,
      blocks: [{ kind: 'history', items: [...talk, { time: t.day(HM.replied), who: fromMara, what: reply }] }],
      acts: { back: { text: toCases, kind: 'quiet' } },
    }),
    'reply-not-sent': () => ({
      title: x('The dialogue of the case', 'Переписка по обращению', 'Pieteikuma sarakste'),
      frame,
      top: notSent(locale, w.pair),
      blocks: [{ kind: 'history', items: talk.slice(-1) }, answer(x('Send the reply', 'Отправить ответ', 'Nosūtīt atbildi'), reply)],
      acts: { back: { text: x('Back to the dialogue', 'К переписке', 'Atpakaļ pie sarakstes'), kind: 'quiet' } },
    }),
    'awaiting-customer': () => ({
      title: x('Support waits for your answer', 'Поддержка ждёт вашего ответа', 'Atbalsts gaida jūsu atbildi'),
      lead: x(
        `${STAFF.support} asked a question in case ${OPS_IDS.case} of ${ORG.name}. The case stays open while it waits for you.`,
        `${STAFF.support} задал вопрос по обращению ${OPS_IDS.case} организации ${ORG.name}. Пока оно ждёт вас, обращение остаётся открытым.`,
        `${STAFF.support} uzdeva jautājumu organizācijas ${ORG.name} pieteikumā ${OPS_IDS.case}. Kamēr tas gaida jūs, pieteikums paliek atvērts.`,
      ),
      marks: waiting,
      frame,
      blocks: [
        { kind: 'history', items: talk.slice(-1) },
        { kind: 'facts', rows: afterAnswer },
      ],
      acts: { reply: x('Reply in the case', 'Ответить в обращении', 'Atbildēt pieteikumā') },
    }),
    'reply-undelivered': () => ({
      title: x('A reply did not reach you', 'Ответ до вас не дошёл', 'Atbilde jūs nesasniedza'),
      lead: x(
        `Your mail server refused the email with a reply to case ${OPS_IDS.case} of ${ORG.name}. The reply itself is in the case, and nothing was lost.`,
        `Ваш почтовый сервер отклонил письмо с ответом по обращению ${OPS_IDS.case} организации ${ORG.name}. Сам ответ лежит в обращении, и ничего не потеряно.`,
        `Jūsu pasta serveris noraidīja vēstuli ar atbildi organizācijas ${ORG.name} pieteikumā ${OPS_IDS.case}. Pati atbilde ir pieteikumā, un nekas nav zaudēts.`,
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Reply from', 'Ответ от', 'Atbildi rakstīja'), `${t.jonas}, ${t.day(HM.refused)}`],
            [x('Email to', 'Письмо на адрес', 'Vēstule uz adresi'), { text: MAIL, code: true }],
            [
              x('Delivery by email', 'Доставка по почте', 'Piegāde pa e-pastu'),
              { text: x('Refused by the mail server', 'Отклонено почтовым сервером', 'Pasta serveris noraidīja'), tone: 'alert', note: t.since(HM.refused) },
            ],
            [x('Sent again', 'Повторная отправка', 'Atkārtota sūtīšana'), x('No: the refusal is permanent', 'Нет: отказ постоянный', 'Nē: atteikums ir pastāvīgs')],
            [x('The reply', 'Ответ', 'Atbilde'), { text: x('Kept in the case', 'Хранится в обращении', 'Glabājas pieteikumā'), tone: 'held' }],
            [
              x('How you are told now', 'Как вам сообщают теперь', 'Kā jums paziņo tagad'),
              x(
                'In your account: a notice for each new reply, with no email and no call',
                'В личном кабинете: уведомление о каждом новом ответе, без писем и звонков',
                'Jūsu kontā: paziņojums par katru jaunu atbildi, bez vēstulēm un zvaniem',
              ),
            ],
            [
              x('Where to change this', 'Где это изменить', 'Kur to mainīt'),
              x('Settings, Notifications: the address and the channel', 'Настройки, «Уведомления»: адрес и канал', 'Iestatījumi, «Paziņojumi»: adrese un kanāls'),
            ],
          ],
        },
      ],
      acts: { open: x('Read the reply', 'Прочитать ответ', 'Lasīt atbildi') },
    }),
    resolved: () => ({
      title: x('The case is resolved', 'Обращение решено', 'Pieteikums ir atrisināts'),
      lead: x(
        `${STAFF.support} marked case ${OPS_IDS.case} of ${ORG.name} as resolved with the reply below. If it is not, reopen it in text.`,
        `${STAFF.support} отметил обращение ${OPS_IDS.case} организации ${ORG.name} как решённое ответом ниже. Если это не так, откройте его снова текстом.`,
        `${STAFF.support} atzīmēja organizācijas ${ORG.name} pieteikumu ${OPS_IDS.case} kā atrisinātu ar zemāk redzamo atbildi. Ja tā nav, atveriet to no jauna rakstiski.`,
      ),
      marks: [
        [t.state, { text: st.resolved, tone: 'held', note: t.since(HM.resolved) }],
        [t.owner, STAFF.support],
      ],
      frame,
      blocks: [
        { kind: 'history', items: [solved] },
        {
          kind: 'form',
          action: w.to('reopen'),
          submit: x('Reopen the case', 'Открыть обращение снова', 'Atvērt no jauna'),
          cancel: w.link('back', toCases, 'quiet'),
          fields: [{ name: 'message', label: x('What is still wrong', 'Что ещё не решено', 'Kas vēl nav atrisināts'), area: true, required: true }],
        },
      ],
          }),
    reopened: () => ({
      title: x('The case is open again', 'Обращение снова открыто', 'Pieteikums atkal ir atvērts'),
      lead: x(
        `One message in text reopened case ${OPS_IDS.case} of ${ORG.name}. No call, no voice code and no phone were needed.`,
        `Обращение ${OPS_IDS.case} организации ${ORG.name} снова открыто одним текстовым сообщением. Не понадобились ни звонок, ни голосовой код, ни телефон.`,
        `Organizācijas ${ORG.name} pieteikumu ${OPS_IDS.case} no jauna atvēra viena rakstiska ziņa. Nebija vajadzīgs ne zvans, ne balss kods, ne tālrunis.`,
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.number, { text: OPS_IDS.case, code: true, note: x('The same number', 'Тот же номер', 'Tas pats numurs') }],
            [t.state, { text: st.reopened, tone: 'held', note: t.since(HM.reopened) }],
            [x('Dialogue', 'Переписка', 'Sarakste'), x('The same thread, with every earlier message', 'Та же переписка, со всеми прежними сообщениями', 'Tā pati sarakste ar visām iepriekšējām ziņām')],
            [
              x('Your message', 'Ваше сообщение', 'Jūsu ziņa'),
              x('The receipt of a second operation is still not delivered.', 'Квитанция ещё одной операции по-прежнему не доставлена.', 'Vēl vienas operācijas kvīts joprojām nav piegādāta.'),
            ],
            [t.owner, t.jonas],
            [t.due, { text: x('Within one working day of your message', 'В течение рабочего дня после вашего сообщения', 'Vienas darba dienas laikā pēc jūsu ziņas'), note: n.target }],
          ],
        },
      ],
      acts: { thread: n.dialogue },
    }),
    closed: () => ({ ...shut(), acts: { delete: { text: remove, kind: 'ink' }, back: { text: toCases, kind: 'quiet' } } }),
    'delete-confirm': () => ({
      ...shut(),
      dialog: {
        title: x(`Delete case ${OPS_IDS.case} now?`, `Удалить обращение ${OPS_IDS.case} сейчас?`, `Dzēst pieteikumu ${OPS_IDS.case} tagad?`),
        text: x(
          `This cannot be undone. If you leave it, the case is deleted by itself on ${t.caseGone}.`,
          `Это нельзя отменить. Если ничего не делать, обращение удалится само ${t.caseGone}.`,
          `To nevar atsaukt. Ja neko nedarāt, pieteikums tiks dzēsts pats ${t.caseGone}.`,
        ),
        ends: [
          [x('Messages', 'Сообщения', 'Ziņas'), x('Removed from the working database now', 'Удаляются из рабочей базы сейчас', 'Tiek dzēstas no darba datubāzes tagad')],
          [n.diagnostics, x('Removed from the working database now', 'Удаляется из рабочей базы сейчас', 'Tiek dzēsta no darba datubāzes tagad')],
          [backups, backupsHold],
          [x('Packet access of support', 'Доступ поддержки к пакету', 'Atbalsta piekļuve paketei'), x('Ends now', 'Закрывается сейчас', 'Beidzas tagad')],
          [x('The number and the dates', 'Номер и даты', 'Numurs un datumi'), x('Stay', 'Остаются', 'Paliek')],
        ],
      },
      acts: {
        delete: {
          text: remove,
          kind: 'ink',
          says: x('You and support no longer see the messages and the diagnostics.', 'Вы и поддержка больше не видите сообщения и диагностику.', 'Jūs un atbalsts vairs neredzat ziņas un diagnostiku.'),
        },
        cancel: { text: x('Keep the case', 'Оставить обращение', 'Paturēt pieteikumu'), focus: true, says: x(`It stays closed and is deleted on ${t.caseGone}.`, `Оно остаётся закрытым и удалится ${t.caseGone}.`, `Tas paliek slēgts un tiks dzēsts ${t.caseGone}.`) },
      },
    }),
    deleted: () => {
      const gone: Cell = { text: x('Deleted', 'Удалено', 'Dzēsts'), tone: 'over' };
      return {
        title: x('The case is deleted', 'Обращение удалено', 'Pieteikums ir dzēsts'),
        lead: x(
          `You asked for it: the messages and the diagnostics of case ${OPS_IDS.case} of ${ORG.name} are removed from the working database. Only the number and the dates remain there.`,
          `По вашей просьбе сообщения и диагностика обращения ${OPS_IDS.case} организации ${ORG.name} удалены из рабочей базы. В ней остались только номер и даты.`,
          `Pēc jūsu lūguma organizācijas ${ORG.name} pieteikuma ${OPS_IDS.case} ziņas un diagnostika ir dzēstas no darba datubāzes. Tajā palikuši tikai numurs un datumi.`,
        ),
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [t.number, id],
              [x('Opened', 'Открыто', 'Atvērts'), o.at.caseOpened],
              [x('Closed', 'Закрыто', 'Slēgts'), t.day(HM.closed)],
              [x('Deleted', 'Удалено', 'Dzēsts'), { text: t.day(HM.deleted), note: x('On your request', 'По вашему запросу', 'Pēc jūsu lūguma') }],
              [x('Messages', 'Сообщения', 'Ziņas'), gone],
              [n.diagnostics, gone],
              [backups, backupsHold],
              [x('Packet access of support', 'Доступ поддержки к пакету', 'Atbalsta piekļuve paketei'), { text: x('Ended', 'Закрыт', 'Izbeigta'), tone: 'over' }],
            ],
          },
        ],
        acts: { new: n.newCase },
      };
    },
    list: () => {
      const open = w.to('open');
      return {
        title: x('Your cases', 'Ваши обращения', 'Jūsu pieteikumi'),
        lead: x(
          `The cases you opened for ${ORG.name}. Each is answered in text.`,
          `Обращения, которые вы открывали от имени ${ORG.name}. На каждое отвечают текстом.`,
          `Pieteikumi, ko atvērāt organizācijas ${ORG.name} vārdā. Uz katru atbild rakstiski.`,
        ),
        frame,
        actsAt: 'head',
        acts: { new: n.newCase },
        blocks: [
          {
            kind: 'table',
            caption: x('Your cases, newest first', 'Ваши обращения, сначала новые', 'Jūsu pieteikumi, jaunākie vispirms'),
            head: [t.number, t.reasonLabel, t.state, t.nextReply],
            rows: [
              { cells: [{ text: OPS_IDS.case, href: open }, t.reason, { text: st.awaiting, tone: 'alert', note: t.since(HM.asked) }, { text: n.yours, part: true }] },
              {
                cells: [
                  { text: CASES.resolved, code: true },
                  x('Sign-in fails in Test', 'Не работает вход в «Тесте»', 'Neizdodas pierakstīties'),
                  { text: st.resolved, tone: 'held', note: x('since 22 Dec 2026', 'с 22 декабря 2026', 'kopš 2026. gada 22. decembra') },
                  { text: n.none, part: true },
                ],
              },
              {
                cells: [
                  { text: CASES.closed, code: true },
                  x('How long exports are kept', 'Сколько хранятся выгрузки', 'Cik ilgi glabājas eksporti'),
                  { text: st.closed, tone: 'over', note: x('since 3 Dec 2026', 'с 3 декабря 2026', 'kopš 2026. gada 3. decembra') },
                  { text: n.none, part: true },
                ],
              },
            ],
          },
        ],
      };
    },
    'support-view': () => {
      const hidden = (text: string): Cell => ({ text, withheld: true });
      return {
        surface: 'console',
        title: x('What the customer released', 'Что передал клиент', 'Ko klients nodeva'),
        crumb: OPS_IDS.case,
        lead: x(
          `${STAFF.admin} of ${ORG.name} released these fields with the case. The packet shows you nothing else, and each view is recorded.`,
          `${STAFF.admin} из ${ORG.name} передала эти поля вместе с обращением. Больше пакет вам ничего не показывает, и каждый просмотр записывается.`,
          `${STAFF.admin} no ${ORG.name} nodeva šos laukus kopā ar pieteikumu. Neko citu pakete jums nerāda, un katrs skatījums tiek reģistrēts.`,
        ),
        marks: [
          [t.state, { text: x('Waiting for the customer', 'Ждёт ответа клиента', 'Gaida klienta atbildi'), tone: 'open', note: t.since(HM.asked) }],
          [x('Packet open', 'Пакет открыт', 'Pakete atvērta'), { text: t.till(o.at.accessEnds), note: t.accessLeft }],
        ],
        frame: { ...o.platform('cloud', STAFF.support), bare: true },
        blocks: [
          {
            kind: 'table',
            caption: x(`Fields released for case ${OPS_IDS.case}`, `Поля, переданные по обращению ${OPS_IDS.case}`, `Pieteikumam ${OPS_IDS.case} nodotie lauki`),
            head: [x('Field', 'Поле', 'Lauks'), x('What you see', 'Что вы видите', 'Ko jūs redzat')],
            rows: [
              { cells: [n.operation, { text: OPS_IDS.flightBefore, code: true }] },
              { cells: [n.delivery, { text: `${OPS_IDS.delivery}, ${OPS_IDS.event}`, code: true }] },
              { cells: [n.recipient, { text: MASKED.url, code: true, note: t.masked }] },
              { cells: [n.answer, n.noAck] },
              { cells: [n.trace, { text: PACKET_TRACE, code: true }] },
              { cells: [x("The customer's email", 'Почта клиента', 'Klienta e-pasts'), hidden(x('Left out by the customer', 'Клиент не отправил', 'Klients nenosūtīja'))] },
              { cells: [t.payloads, hidden(n.notInPacket)] },
            ],
          },
          {
            kind: 'facts',
            rows: [
              [x('Separate access', 'Отдельный доступ', 'Atsevišķa piekļuve'), { text: x('In force', 'Действует', 'Spēkā'), tone: 'lit', note: t.since(HM.granted) }],
              [
                x('What it is', 'Что это', 'Kas tā ir'),
                x(
                  `A grant of its own by ${STAFF.admin}, ${t.till(t.grantEnds)}: undelivered receipts of Test, masked. It is not part of this packet`,
                  `Самостоятельный доступ, который выдала ${STAFF.admin}, ${t.till(t.grantEnds)}: недоставленные квитанции среды «Тест», с маскированием. В этот пакет он не входит`,
                  `Atsevišķa piekļuve, ko piešķīra ${STAFF.admin}, ${t.till(t.grantEnds)}: vides «Tests» nepiegādātās kvītis, maskētas. Šajā paketē tā neietilpst`,
                ),
              ],
            ],
          },
          { kind: 'head', text: x('Recorded views of the packet', 'Записанные просмотры пакета', 'Reģistrētie paketes skatījumi') },
          {
            kind: 'history',
            items: [
              { time: t.day(HM.packetSeen), who: STAFF.support, what: x('Opened the released fields.', 'Открыл переданные поля.', 'Atvēra nodotos laukus.') },
              { time: t.day(HM.packetSeenAgain), who: STAFF.support, what: x('Opened the released fields again.', 'Снова открыл переданные поля.', 'Vēlreiz atvēra nodotos laukus.') },
            ],
          },
          {
            kind: 'text',
            text: x(
              'The customer sees this record and can end the access earlier.',
              'Клиент видит эту запись и может закрыть доступ раньше.',
              'Klients redz šo ierakstu un var izbeigt piekļuvi agrāk.',
            ),
          },
        ],
        acts: { thread: n.dialogue, session: { text: x('Open the support session', 'Открыть сеанс поддержки', 'Atvērt atbalsta sesiju'), kind: 'quiet' } },
      };
    },
  };
  return states[state]?.();
};

// What the two cloud screens share: the states of an organization in words and the numbers in the reader's notation.
const cloud = (locale: Locale) => {
  const x = say3(locale);
  const text: Record<OrgState, string> = {
    active: x('Active', 'Активна', 'Aktīva'),
    suspended: x('Suspended', 'Приостановлена', 'Apturēta'),
    restricted: x('Restricted', 'Ограничена', 'Ierobežota'),
    'deletion-scheduled': x('Deletion scheduled', 'Удаление назначено', 'Dzēšana ieplānota'),
  };
  // A working organization is an ordinary fact; one that is stopped, limited or about to be deleted needs somebody.
  const tone = { active: 'held', suspended: 'alert', restricted: 'alert', 'deletion-scheduled': 'alert' } as const;
  return {
    text,
    said: (state: OrgState, note?: string): Mark => ({ text: text[state], tone: tone[state], note }),
    num: (value: number) => String(value).replace(/\B(?=(\d{3})+$)/g, locale === 'en' ? ',' : '\u00a0'),
    dec: (value: number) => (locale === 'en' ? String(value) : String(value).replace('.', ',')),
    gb: x('GB', 'ГБ', 'GB'),
    title: x('Organizations', 'Организации', 'Organizācijas'),
    create: x('Create an organization', 'Создать организацию', 'Izveidot organizāciju'),
    toList: x('Back to organizations', 'К организациям', 'Uz organizācijām'),
  };
};

// D06-CLOUD-ORGS: the organizations a managed cloud serves, for its operator. A self-hosted installation has no such area.
const orgs: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const o = ops(locale);
  const t = words(locale);
  const c = cloud(locale);
  const frame = o.platform('cloud');
  // What stands under a state: since when it holds, or the report that is open about the organization.
  const under: Partial<Record<Org['slug'], string>> = {
    'brindle-sailing': x('since 18 Dec 2026', 'с 18 декабря 2026', 'kopš 2026. gada 18. decembra'),
    saltmarsh: x(`open report ${OPS_IDS.abuse}`, `открыта жалоба ${OPS_IDS.abuse}`, `atvērta sūdzība ${OPS_IDS.abuse}`),
    northgate: x('since 27 Dec 2026', 'с 27 декабря 2026', 'kopš 2026. gada 27. decembra'),
  };
  // One organization of the cloud has its pages: the others say in their row why they do not open.
  const unopened = x('its page is not drawn in this preview', 'её страницы нет в этом макете', 'tās lapas šajā maketā nav');
  const table = (open: string): Block => ({
    kind: 'table',
    caption: x(
      'Commands used in December 2026, month to date, of the monthly quota. Measured.',
      'Команды за декабрь 2026 с начала месяца, из месячной квоты. Измерено.',
      'Komandas 2026. gada decembrī no mēneša sākuma, no mēneša kvotas. Izmērīts.',
    ),
    head: [x('Organization', 'Организация', 'Organizācija'), x('Region', 'Регион', 'Reģions'), t.state, x('Commands', 'Команды', 'Komandas')],
    rows: CLOUD_ORGS.map((org): Row => {
      const [used, limit] = USE[org.slug];
      return {
        cells: [org === SALTMARSH ? { text: org.name, href: open } : { text: org.name, note: unopened }, { text: org.region, code: true }, c.said(org.state, under[org.slug]), { text: x(`${c.num(used)} of ${c.num(limit)}`, `${c.num(used)} из ${c.num(limit)}`, `${c.num(used)} no ${c.num(limit)}`), part: true }],
        keys: { state: org.state, region: org.region },
      };
    }),
  });
  const filter = (clear: Link, region = ''): Block => ({
    kind: 'filter',
    label: x('Filter of the organizations', 'Фильтр организаций', 'Organizāciju filtrs'),
    fields: [
      {
        name: 'state',
        label: t.state,
        options: [['', x('All states', 'Все состояния', 'Visi stāvokļi')], ...(Object.entries(c.text) as [string, string][])],
      },
      {
        name: 'region',
        label: t.region,
        options: [
          ['', x('All regions', 'Все регионы', 'Visi reģioni')],
          [OPS_IDS.region, OPS_IDS.region],
          [OPS_IDS.regionStandby, OPS_IDS.regionStandby],
        ],
        value: region,
      },
    ],
    said: x('Showing {n} of {all}', 'Показано {n} из {all}', 'Parādīti {n} no {all}'),
    clear,
    none: {
      title: x('No organization matches', 'Нет подходящих организаций', 'Neviena organizācija neatbilst'),
      text: x('Clear the filter to see every organization.', 'Сбросьте фильтр, чтобы увидеть все организации.', 'Notīriet filtru, lai redzētu visas organizācijas.'),
      action: clear,
    },
  });
  const clearText = x('Clear the filter', 'Сбросить фильтр', 'Notīrīt filtru');
  const idle = CLOUD_ORGS.filter((org) => org.state !== 'active').length;
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title: c.title,
      lead: x(
        `This managed cloud serves ${CLOUD_ORGS.length} organizations, and ${idle} of them are not active.`,
        `Это управляемое облако обслуживает ${CLOUD_ORGS.length} организаций, ${idle} из них не активны.`,
        `Šis pārvaldītais mākonis apkalpo ${CLOUD_ORGS.length} organizācijas, ${idle} no tām nav aktīvas.`,
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('One abuse report waits for a decision', 'Одна жалоба ждёт решения', 'Viena sūdzība gaida lēmumu'),
          text: x(
            `${OPS_IDS.abuse} is about ${SALTMARSH.name}. The organization stays active until you decide.`,
            `${OPS_IDS.abuse} касается организации ${SALTMARSH.name}. Пока решения нет, организация остаётся активной.`,
            `${OPS_IDS.abuse} ir par organizāciju ${SALTMARSH.name}. Kamēr lēmuma nav, organizācija paliek aktīva.`,
          ),
        },
      ],
      frame,
      actsAt: 'head',
      acts: {
        create: { text: c.create, kind: 'plain' },
        abuse: { text: x('Open abuse reports', 'Открыть жалобы', 'Atvērt sūdzības'), kind: 'primary' },
      },
      blocks: [filter({ text: clearText, href: w.state('list') }), table(w.to('open')), o.demo],
      events: { filter: x(`The region ${OPS_IDS.regionStandby} is chosen`, `Выбран регион ${OPS_IDS.regionStandby}`, `Izvēlēts reģions ${OPS_IDS.regionStandby}`) },
    }),
    create: () => ({
      title: c.create,
      lead: x(
        'The organization gets a name, a storage region and a first owner. It starts with the Test environment only.',
        'Организация получает название, регион хранения и первого владельца. Сначала у неё есть только среда «Тест».',
        'Organizācija saņem nosaukumu, glabāšanas reģionu un pirmo īpašnieku. Sākumā tai ir tikai vide «Tests».',
      ),
      frame,
      blocks: [
        {
          kind: 'form',
          action: w.to('create'),
          submit: c.create,
          cancel: { text: state === 'create-not-sent' ? c.toList : t.cancel, href: w.state('list'), kind: 'quiet' },
          fields: [
            { name: 'name', label: x('Name', 'Название', 'Nosaukums'), required: true },
            {
              name: 'slug',
              label: x('Short name for addresses', 'Короткое имя для адресов', 'Īsais nosaukums adresēm'),
              code: true,
              required: true,
              hint: x('Lower-case letters, digits and hyphens. It cannot be changed later.', 'Строчные буквы, цифры и дефисы. Позже изменить нельзя.', 'Mazie burti, cipari un defises. Vēlāk mainīt nevar.'),
            },
            {
              name: 'region',
              label: t.region,
              value: OPS_IDS.region,
              options: [
                [OPS_IDS.region, OPS_IDS.region],
                [OPS_IDS.regionStandby, OPS_IDS.regionStandby],
              ],
              hint: x('Where the data of the organization is stored.', 'Где хранятся данные организации.', 'Kur glabājas organizācijas dati.'),
            },
            {
              name: 'owner',
              label: x("First owner's email", 'Почта первого владельца', 'Pirmā īpašnieka e-pasts'),
              type: 'email',
              required: true,
              hint: x(
                'Gets an invitation. Until it is accepted the organization has no members.',
                'Получит приглашение. Пока оно не принято, в организации нет участников.',
                'Saņems uzaicinājumu. Kamēr tas nav pieņemts, organizācijā nav dalībnieku.',
              ),
            },
          ],
        },
      ],
      events: { lost: x('No answer came', 'Ответа не было', 'Atbildes nebija') },
    }),
    created: () => ({
      title: x(`${ROWAN.name} is created`, `Организация ${ROWAN.name} создана`, `Organizācija ${ROWAN.name} ir izveidota`),
      lead: x(
        'It has no members yet. The first owner has an invitation, and only they can open the console of the organization.',
        'Участников пока нет. Первому владельцу отправлено приглашение, и открыть консоль организации может только он.',
        'Dalībnieku vēl nav. Pirmajam īpašniekam nosūtīts uzaicinājums, un organizācijas konsoli var atvērt tikai viņš.',
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Short name', 'Короткое имя', 'Īsais nosaukums'), { text: ROWAN.slug, code: true }],
            [t.region, { text: OPS_IDS.region, code: true }],
            [x('Environments', 'Среды', 'Vides'), t.test],
            [x('Invitation', 'Приглашение', 'Uzaicinājums'), [{ text: ROWAN.owner, code: true }, { text: x('Not accepted yet', 'Ещё не принято', 'Vēl nav pieņemts'), tone: 'open' }]],
            [x('Created by', 'Кто создал', 'Izveidoja'), [STAFF.cloud, o.at.now]],
          ],
        },
        o.demo,
      ],
      acts: { another: { text: x('Create another one', 'Создать ещё одну', 'Izveidot vēl vienu'), kind: 'quiet' } },
    }),
    'create-not-sent': () => {
      const form = states.create();
      const typed: Record<string, string> = { ...ROWAN };
      return {
        ...form,
        events: undefined,
        top: notSent(locale, w.pair),
        blocks: form.blocks.map((block) => (block.kind === 'form' ? { ...block, fields: block.fields.map((field) => (typed[field.name] ? { ...field, value: typed[field.name] } : field)) } : block)),
      };
    },
    filtered: () => {
      const clear = w.link('clear', clearText);
      const there = CLOUD_ORGS.filter((org) => org.region === OPS_IDS.regionStandby).length;
      return {
        title: c.title,
        lead: x(
          `${there} of ${CLOUD_ORGS.length} organizations store their data in ${OPS_IDS.regionStandby}.`,
          `${there} из ${CLOUD_ORGS.length} организаций хранят данные в регионе ${OPS_IDS.regionStandby}.`,
          `${there} no ${CLOUD_ORGS.length} organizācijām glabā datus reģionā ${OPS_IDS.regionStandby}.`,
        ),
        frame,
        blocks: [filter(clear, OPS_IDS.regionStandby), table(w.to('open')), o.demo],
      };
    },
    'self-host': () => ({
      title: x('No organizations area here', 'Здесь нет раздела организаций', 'Šeit nav organizāciju sadaļas'),
      lead: x(
        'This installation is self-hosted: you run it, and nobody outside manages it. There is no list of customers, no license check and no billing.',
        'Это своя установка: вы запускаете её сами, и никто извне ею не управляет. Здесь нет списка клиентов, проверки лицензии и выставления счетов.',
        'Šī ir pašu instalācija: jūs to darbināt paši, un neviens no ārpuses to nepārvalda. Šeit nav klientu saraksta, licenses pārbaudes un norēķinu.',
      ),
      frame: o.platform('self'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [
              x('Organizations', 'Организации', 'Organizācijas'),
              x(
                'You create them, and each is managed in its own console: members, roles, quotas',
                'Вы создаёте их сами, и каждая управляется в своей консоли: участники, роли, квоты',
                'Jūs tās izveidojat paši, un katru pārvalda tās konsolē: dalībnieki, lomas, kvotas',
              ),
            ],
            [x('License', 'Лицензия', 'License'), x('No key, and no check at start or later', 'Ключа нет, проверки нет ни при запуске, ни позже', 'Atslēgas nav, pārbaudes nav ne startējot, ne vēlāk')],
            [x('Billing', 'Счета', 'Norēķini'), x('None', 'Нет', 'Nav')],
            [
              x('Cloud operator', 'Оператор облака', 'Mākoņa operators'),
              x(
                'None: nobody outside can limit, suspend or delete anything here',
                'Нет: никто извне не может здесь что-либо ограничить, приостановить или удалить',
                'Nav: neviens no ārpuses šeit neko nevar ierobežot, apturēt vai dzēst',
              ),
            ],
            [x('Support', 'Поддержка', 'Atbalsts'), x('Your own operator', 'Ваш собственный оператор', 'Jūsu pašu operators')],
          ],
        },
      ],
      acts: { environment: x('Open the environment', 'Открыть состояние среды', 'Atvērt vides stāvokli') },
    }),
    'abuse-queue': () => {
      const open = w.to('open');
      const about = (name: string) => x(`About ${name}`, `Об организации ${name}`, `Par organizāciju ${name}`);
      const report = (number: string, org: Org, claim: Cell, evidence: Cell, status: Cell): Row => ({ cells: [{ text: number, ...(org === SALTMARSH ? { href: open } : { code: true }), note: about(org.name) }, claim, evidence, status] });
      return {
        nav: 'abuse',
        title: x('Abuse reports', 'Жалобы на злоупотребления', 'Sūdzības par ļaunprātību'),
        lead: x(
          'Confidential reports about organizations and their agents. A report is a claim until it is checked, and the reporter is never disclosed.',
          'Конфиденциальные жалобы на организации и их агентов. Пока жалоба не проверена, это только утверждение, а заявитель не раскрывается никогда.',
          'Konfidenciālas sūdzības par organizācijām un to aģentiem. Kamēr sūdzība nav pārbaudīta, tā ir tikai apgalvojums, un iesniedzējs netiek atklāts nekad.',
        ),
        frame,
        blocks: [
          {
            kind: 'table',
            caption: x('Reports of abuse, newest first', 'Жалобы на злоупотребления, сначала новые', 'Sūdzības par ļaunprātību, jaunākās vispirms'),
            head: [x('Report', 'Жалоба', 'Sūdzība'), x('What is claimed', 'Что заявлено', 'Kas tiek apgalvots'), x('Evidence', 'Доказательства', 'Pierādījumi'), t.state],
            rows: [
              report(
                OPS_IDS.abuse,
                SALTMARSH,
                {
                  text: x('Mass registrations', 'Массовые регистрации', 'Masveida reģistrācijas'),
                  note: x(`240 in an hour, publisher ${PUBLISHER}`, `240 за час, издатель ${PUBLISHER}`, `240 stundā, izdevējs ${PUBLISHER}`),
                },
                x('Registration log', 'Журнал регистраций', 'Reģistrāciju žurnāls'),
                {
                  text: x('Waits for your decision', 'Ждёт вашего решения', 'Gaida jūsu lēmumu'),
                  tone: 'alert',
                  note: t.since(HM.abuse),
                },
              ),
              report(
                REPORTS.domain,
                NORTHGATE,
                {
                  text: x('A lost domain', 'Утрата домена', 'Zaudēts domēns'),
                  note: x('The publisher no longer controls it', 'Издатель больше им не управляет', 'Izdevējs to vairs nepārvalda'),
                },
                { text: x('Domain record', 'Запись домена', 'Domēna ieraksts'), note: x(`read ${t.day('09:30')}`, `прочитана ${t.day('09:30')}`, `nolasīts ${t.day('09:30')}`) },
                {
                  text: x('The organization was asked', 'Организации задан вопрос', 'Organizācijai uzdots jautājums'),
                  tone: 'open',
                  note: x('since 28 Dec 2026', 'с 28 декабря 2026', 'kopš 2026. gada 28. decembra'),
                },
              ),
              report(
                REPORTS.name,
                MARLOW,
                {
                  text: x('Impersonation of a publisher', 'Присвоение имени издателя', 'Izdevēja vārda piesavināšanās'),
                  note: x("An agent carries another publisher's name", 'Агент носит имя другого издателя', 'Aģents nes cita izdevēja vārdu'),
                },
                x('The two agent names', 'Два имени агентов', 'Abi aģentu vārdi'),
                {
                  text: x('Dismissed: not confirmed', 'Отклонена: не подтвердилась', 'Noraidīta: neapstiprinājās'),
                  tone: 'over',
                  note: x('since 25 Dec 2026', 'с 25 декабря 2026', 'kopš 2026. gada 25. decembra'),
                },
              ),
              report(
                REPORTS.link,
                BRINDLE,
                {
                  text: x('A false link', 'Ложная связь', 'Nepatiesa saikne'),
                  note: x('An agent claims a tie the service denies', 'Агент заявляет о связи, которую сервис отрицает', 'Aģents apgalvo saikni, ko pakalpojums noliedz'),
                },
                x('A statement of the service', 'Заявление сервиса', 'Pakalpojuma paziņojums'),
                {
                  text: x('Closed: the link was removed', 'Закрыта: связь удалена', 'Slēgta: saikne noņemta'),
                  tone: 'over',
                  note: x('since 20 Dec 2026', 'с 20 декабря 2026', 'kopš 2026. gada 20. decembra'),
                },
              ),
            ],
          },
          {
            kind: 'facts',
            rows: [
              [
                x('Reporter', 'Заявитель', 'Iesniedzējs'),
                {
                  text: x('Not shown', 'Не показан', 'Netiek rādīts'),
                  withheld: true,
                  note: x('Never disclosed to the organization or its agents', 'Никогда не раскрывается организации и её агентам', 'Nekad netiek atklāts organizācijai un tās aģentiem'),
                },
              ],
            ],
          },
          {
            kind: 'notice',
            text: x(
              'A complaint about a listing in the directory is decided in the moderation of the directory, which has its own appeal.',
              'Жалобу на карточку в каталоге рассматривает модерация каталога, у которой своя апелляция.',
              'Sūdzību par ierakstu katalogā izskata kataloga moderācija, kurai ir sava apelācija.',
            ),
            action: w.link('directory', x('Directory moderation', 'Модерация каталога', 'Kataloga moderācija')),
          },
          o.demo,
        ],
      };
    },
    empty: () => ({
      title: c.title,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('No organizations yet', 'Организаций пока нет', 'Organizāciju vēl nav'),
          text: x(
            'This page lists the organizations this managed cloud serves, with their region, state and use. The first one appears as soon as you create it.',
            'Здесь перечислены организации, которые обслуживает это управляемое облако: регион, состояние и использование. Первая появится, как только вы её создадите.',
            'Šeit ir uzskaitītas organizācijas, ko apkalpo šis pārvaldītais mākonis: reģions, stāvoklis un izlietojums. Pirmā parādīsies, tiklīdz to izveidosiet.',
          ),
          links: [w.link('create', c.create)],
        },
      ],
    }),
  };
  return states[state]?.();
};

// D06-CLOUD-ORG: one organization as the cloud operator manages it. Every state is the same organization: the active one an abuse report is open about.
const oneOrg: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const o = ops(locale);
  const t = words(locale);
  const c = cloud(locale);
  // Seven days from the restriction, which stands before the appeal of 12:20 EET against it.
  const until = x(`5 Jan 2027, ${HM.restricted} EET`, `5 января 2027, ${HM.restricted} EET`, `2027. gada 5. janvārī, ${HM.restricted} EET`);
  const frame = o.platform('cloud');
  const one = SALTMARSH;
  const name = one.name;
  const [used, limit] = USE[one.slug];
  const pct = Math.round((used / limit) * 100);
  const marks = (is: OrgState, note?: string): [string, Cell][] => [
    [t.state, c.said(is, note)],
    [t.region, { text: one.region, code: true }],
  ];
  // The head of the object: the organization's name, with what is true of it now.
  const head = {
    title: name,
    lead: x(
      `The organization is active and stores its data in ${one.region}. No quota is at its limit, and abuse report ${OPS_IDS.abuse} about it is open.`,
      `Организация активна, её данные хранятся в регионе ${one.region}. Ни одна квота не достигла предела; по ней открыта жалоба ${OPS_IDS.abuse}.`,
      `Organizācija ir aktīva, un tās dati glabājas reģionā ${one.region}. Neviena kvota nav sasniegusi robežu; par to ir atvērta sūdzība ${OPS_IDS.abuse}.`,
    ),
    marks: marks('active'),
    frame,
  };
  const quotas: Block = {
    kind: 'meter',
    caption: x(`Quotas of ${name}, December 2026, month to date`, `Квоты организации ${name}: декабрь 2026, с начала месяца`, `Organizācijas ${name} kvotas: 2026. gada decembris, no mēneša sākuma`),
    head: o.meterHead,
    rows: [
      {
        name: x('Commands', 'Команды', 'Komandas'),
        value: c.num(used),
        limit: x(`${c.num(limit)} a month`, `${c.num(limit)} в месяц`, `${c.num(limit)} mēnesī`),
        share: used / limit,
        ticks: [0.7, 0.9],
        basis: o.basis.fact,
        note: x(`${pct}% of the monthly quota. The organization is told at 70, 90 and 100%`, `${pct}% месячной квоты. Организация получает уведомление на 70, 90 и 100%`, `${pct}% no mēneša kvotas. Organizācijai paziņo pie 70, 90 un 100%`),
      },
      {
        name: x('Stored data', 'Объём данных', 'Datu apjoms'),
        value: `${c.dec(STORED[0])} ${c.gb}`,
        limit: `${c.dec(STORED[1])} ${c.gb}`,
        share: STORED[0] / STORED[1],
        ticks: [0.7, 0.9],
        basis: o.basis.estimate,
        note: x('Counted once a day: today is an estimate', 'Считается раз в сутки: сегодняшний день оценён', 'Skaita reizi diennaktī: šodiena ir aplēsta'),
      },
      {
        name: x('Concurrent operations', 'Одновременные операции', 'Vienlaicīgas operācijas'),
        value: x(`${PEAK[0]} at the peak today`, `${PEAK[0]} на пике сегодня`, `${PEAK[0]} šodienas maksimumā`),
        limit: String(PEAK[1]),
        share: PEAK[0] / PEAK[1],
        ticks: [0.7, 0.9],
        basis: o.basis.fact,
      },
    ],
  };
  const toOrg = x('Back to the organization', 'К организации', 'Uz organizāciju');
  const receipts = x('Issued receipts', 'Выданные квитанции', 'Izsniegtās kvītis');
  const writes = x('Writes and new commands', 'Запись и новые команды', 'Rakstīšana un jaunas komandas');
  const readback = x('Reading results back', 'Чтение результатов', 'Rezultātu nolasīšana');
  const delivery = x('Delivery of receipts', 'Доставка квитанций', 'Kvīšu piegāde');
  const verification = x('Verification of receipts', 'Проверка квитанций', 'Kvīšu pārbaude');
  const revoking = x('Revoking access', 'Отзыв доступа', 'Piekļuves atsaukšana');
  const works: Cell = { text: x('Works as before', 'Работает как раньше', 'Darbojas kā iepriekš'), tone: 'held' };
  const right = x('It needs the right cloud.orgs.manage.', 'Нужно право cloud.orgs.manage.', 'Vajadzīgas tiesības cloud.orgs.manage.');
  const holds = x(
    'Settings, manifests, policies, members, operations, receipts and the audit log',
    'Настройки, манифесты, политики, участники, операции, квитанции и журнал аудита',
    'Iestatījumi, manifesti, politikas, dalībnieki, operācijas, kvītis un audita žurnāls',
  );
  const shownToOrg = x(
    'Shown to the organization and kept in the audit log of the cloud.',
    'Видна организации и остаётся в журнале аудита облака.',
    'Redzams organizācijai un paliek mākoņa audita žurnālā.',
  );
  const deleteReason = x('The owner asked in writing to close the organization', 'Владелец письменно попросил закрыть организацию', 'Īpašnieks rakstiski lūdza slēgt organizāciju');
  const backups = x('Backups', 'Резервные копии', 'Rezerves kopijas');
  // The deletion of 12 Jan 2027 and the 30 days a copy is kept.
  const backupsHold = x('Expire by 11 Feb 2027', 'Истекут до 11 февраля 2027', 'Beigsies līdz 2027. gada 11. februārim');
  const claim = x(
    `Abuse report ${OPS_IDS.abuse}: ${PUBLISHER} sent 240 registrations in an hour`,
    `Жалоба ${OPS_IDS.abuse}: ${PUBLISHER} отправил 240 регистраций за час`,
    `Sūdzība ${OPS_IDS.abuse}: ${PUBLISHER} stundas laikā nosūtīja 240 reģistrācijas`,
  );
  // The two limits of a restriction, named with the same words before the decision and after it.
  const limits = {
    registering: x('Registering new agents', 'Регистрация новых агентов', 'Jaunu aģentu reģistrācija'),
    publishing: x('Publishing to the directory', 'Публикация в каталоге', 'Publicēšana katalogā'),
    how: x(
      `For 7 days new registrations of ${PUBLISHER} and its new listings in the directory wait for a review`,
      `7 дней новые регистрации издателя ${PUBLISHER} и его новые карточки в каталоге ждут проверки`,
      `7 dienas izdevēja ${PUBLISHER} jaunas reģistrācijas un tā jauni ieraksti katalogā gaida pārbaudi`,
    ),
  };
  const limitReason = x('Asked for by the owner of the organization, in writing.', 'По письменной просьбе владельца организации.', 'Pēc organizācijas īpašnieka rakstiska lūguma.');
  const changeLimits = x('Change limits', 'Изменить пределы', 'Mainīt robežas');
  // The form of the limits. commands and reason: what the operator entered, kept when a save got no answer.
  const limitForm = (cancel: Link, commands = String(limit), reason?: string): Block => ({
      kind: 'form',
      action: w.to('save'),
      submit: x('Save the limits', 'Сохранить пределы', 'Saglabāt robežas'),
      cancel,
      note: x(
        'A limit below the present use stops new commands at once. Commitments already accepted are finished, and revoking access and reading results keep working.',
        'Предел ниже текущего использования сразу останавливает новые команды. Уже принятые обязательства доводятся до конца, отзыв доступа и чтение результатов продолжают работать.',
        'Robeža zem pašreizējā izlietojuma uzreiz aptur jaunas komandas. Jau pieņemtās saistības tiek pabeigtas, un piekļuves atsaukšana un rezultātu lasīšana turpina darboties.',
      ),
      fields: [
        {
          name: 'commands',
          label: x('Commands a month', 'Команд в месяц', 'Komandas mēnesī'),
          value: commands,
          required: true,
          hint: x(`Used this month: ${c.num(used)}`, `Использовано в этом месяце: ${c.num(used)}`, `Šomēnes izlietots: ${c.num(used)}`),
        },
        {
          name: 'stored',
          label: x('Stored data, GB', 'Объём данных, ГБ', 'Datu apjoms, GB'),
          value: String(STORED[1]),
          required: true,
          hint: x(`Stored now: about ${c.dec(STORED[0])} GB`, `Сейчас хранится: около ${c.dec(STORED[0])} ГБ`, `Pašlaik glabājas: aptuveni ${c.dec(STORED[0])} GB`),
        },
        {
          name: 'concurrent',
          label: x('Concurrent operations', 'Одновременные операции', 'Vienlaicīgas operācijas'),
          value: String(PEAK[1]),
          required: true,
          hint: x(`Peak today: ${PEAK[0]}`, `Пик сегодня: ${PEAK[0]}`, `Šodienas maksimums: ${PEAK[0]}`),
        },
        { name: 'reason', label: t.reasonLabel, area: true, required: true, value: reason, hint: shownToOrg },
      ],
  });
  // The report with its four parts, drawn the same behind the question that restricts.
  const reported = (): Pick<AppSpec, 'nav' | 'title' | 'crumb' | 'lead' | 'frame' | 'blocks'> => ({
    nav: 'abuse',
    title: x(`Abuse report ${OPS_IDS.abuse}`, `Жалоба ${OPS_IDS.abuse}`, `Sūdzība ${OPS_IDS.abuse}`),
    crumb: name,
    lead: x(
      `The publisher ${PUBLISHER} of ${name} is said to have sent 240 registrations in an hour. The log confirms the number, and the organization has answered.`,
      `Утверждается, что издатель ${PUBLISHER} организации ${name} отправил 240 регистраций за час. Журнал подтверждает число, организация ответила.`,
      `Tiek apgalvots, ka organizācijas ${name} izdevējs ${PUBLISHER} stundas laikā nosūtīja 240 reģistrācijas. Žurnāls skaitu apstiprina, un organizācija ir atbildējusi.`,
    ),
    frame,
    blocks: [
      {
        kind: 'parts',
        items: [
          {
            title: x('The claim', 'Что заявлено', 'Apgalvojums'),
            status: { text: x(`Received ${t.day(HM.abuse)}`, `Получена ${t.day(HM.abuse)}`, `Saņemta ${t.day(HM.abuse)}`), tone: 'open' },
            rows: [
              [x('Kind', 'Вид', 'Veids'), x('Mass registrations', 'Массовые регистрации', 'Masveida reģistrācijas')],
              [x('Publisher', 'Издатель', 'Izdevējs'), { text: PUBLISHER, code: true }],
              [x('Reporter', 'Заявитель', 'Iesniedzējs'), { text: x('Not disclosed', 'Не раскрывается', 'Netiek atklāts'), withheld: true }],
            ],
          },
          {
            title: x('Evidence', 'Доказательства', 'Pierādījumi'),
            status: { text: x('Attached', 'Приложены', 'Pievienoti'), tone: 'held' },
            rows: [
              [
                x('Registration log', 'Журнал регистраций', 'Reģistrāciju žurnāls'),
                x(`240 registrations by ${PUBLISHER} within one hour`, `240 регистраций издателя ${PUBLISHER} в течение часа`, `240 izdevēja ${PUBLISHER} reģistrācijas vienas stundas laikā`),
              ],
            ],
          },
          {
            title: x('What was checked', 'Что проверено', 'Kas pārbaudīts'),
            status: { text: x('The number is confirmed', 'Число подтверждено', 'Skaits ir apstiprināts'), tone: 'held' },
            rows: [
              [x('Our own log', 'Наш журнал', 'Mūsu žurnāls'), x('240 registrations, the same publisher', '240 регистраций, тот же издатель', '240 reģistrācijas, tas pats izdevējs')],
              [
                x('Impersonation or false links', 'Присвоение имени или ложные связи', 'Vārda piesavināšanās vai nepatiesas saiknes'),
                x('None found', 'Не найдено', 'Nav atrasts'),
              ],
            ],
            note: x(
              'Intent is not established: a bulk import produces the same picture.',
              'Умысел не установлен: массовый импорт даёт ту же картину.',
              'Nodoms nav noskaidrots: lielapjoma imports rada tādu pašu ainu.',
            ),
          },
          {
            title: x("The organization's answer", 'Ответ организации', 'Organizācijas atbilde'),
            status: { text: x('Answered', 'Ответила', 'Atbildēja'), tone: 'held' },
            rows: [
              [
                x('What it was told', 'Что ей сообщили', 'Kas tai paziņots'),
                x('The claim and the log, without the reporter', 'Суть жалобы и журнал, без заявителя', 'Apgalvojums un žurnāls, bez iesniedzēja'),
              ],
              [
                x('Its answer', 'Её ответ', 'Tās atbilde'),
                x(
                  'A bulk import of agents was started without a rate limit, by mistake',
                  'Массовый импорт агентов по ошибке запустили без ограничения частоты',
                  'Aģentu lielapjoma imports kļūdas dēļ tika palaists bez biežuma ierobežojuma',
                ),
              ],
            ],
          },
        ],
      },
      o.demo,
    ],
  });
  const un = unanswered(locale);
  const suspendText = x('Suspend', 'Приостановить', 'Apturēt');
  const suspendReason = x(
    `Abuse report ${OPS_IDS.abuse}: mass registrations, confirmed by the log`,
    `Жалоба ${OPS_IDS.abuse}: массовые регистрации, подтверждены журналом`,
    `Sūdzība ${OPS_IDS.abuse}: masveida reģistrācijas, ko apstiprina žurnāls`,
  );
  const noLimit = x('Close, no limit needed', 'Закрыть без ограничений', 'Slēgt bez ierobežojumiem');
  const restrictText = x('Restrict the publisher', 'Ограничить издателя', 'Ierobežot izdevēju');
  const states: Record<string, () => AppSpec> = {
    active: () => ({
      ...head,
      blocks: [
        quotas,
        {
          kind: 'facts',
          rows: [
            [
              x('Abuse reports', 'Жалобы на злоупотребления', 'Sūdzības par ļaunprātību'),
              { text: x(`${OPS_IDS.abuse} is open`, `${OPS_IDS.abuse} открыта`, `${OPS_IDS.abuse} ir atvērta`), tone: 'alert', note: x('nothing is limited', 'ничего не ограничено', 'nekas nav ierobežots') },
            ],
            [
              x('Support access', 'Доступ поддержки', 'Atbalsta piekļuve'),
              { text: x('None', 'Нет', 'Nav'), note: x('only the organization grants it, for a stated time', 'его выдаёт только сама организация, на заданный срок', 'to piešķir tikai pati organizācija, uz noteiktu laiku') },
            ],
            [x('Data', 'Данные', 'Dati'), { text: x('Export the data', 'Выгрузить данные', 'Eksportēt datus'), href: w.to('export') }],
            [
              x('Safe update', 'Безопасное обновление', 'Drošs atjauninājums'),
              { text: x('See the update', 'Открыть обновление', 'Atvērt atjauninājumu'), href: w.to('update'), note: x('planned', 'запланировано', 'ieplānots') },
            ],
          ],
        },
        o.demo,
      ],
      // The two dangerous actions are ink, and each asks again in its own dialog.
      acts: {
        limit: { text: changeLimits, kind: 'primary' },
        suspend: { text: suspendText, kind: 'ink' },
        delete: { text: x('Delete', 'Удалить', 'Dzēst'), kind: 'ink' },
      },
    }),
    limit: () => ({
      title: changeLimits,
      crumb: name,
      lead: x(
        `The limits of ${name} by commands, stored data and concurrent operations. The values now in force are filled in.`,
        `Пределы организации ${name}: команды, объём данных и одновременные операции. Подставлены действующие значения.`,
        `Organizācijas ${name} robežas: komandas, datu apjoms un vienlaicīgas operācijas. Ierakstītas spēkā esošās vērtības.`,
      ),
      frame,
      blocks: [limitForm({ text: t.cancel, href: w.state('active'), kind: 'quiet' }), o.demo],
      events: { 'not-saved': x('No answer came', 'Ответа не было', 'Atbildes nebija') },
    }),
    'limit-not-saved': () => ({
      title: changeLimits,
      crumb: name,
      frame,
      top: notSent(locale, w.pair),
      blocks: [limitForm(w.link('back', toOrg, 'quiet'), String(RAISED), limitReason), o.demo],
    }),
    'limit-saved': () => ({
      title: x('The limits are saved', 'Пределы сохранены', 'Robežas ir saglabātas'),
      crumb: name,
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Commands a month', 'Команд в месяц', 'Komandas mēnesī'), x(`${c.num(RAISED)}, before ${c.num(limit)}`, `${c.num(RAISED)}, было ${c.num(limit)}`, `${c.num(RAISED)}, iepriekš ${c.num(limit)}`)],
            [x('Stored data, GB', 'Объём данных, ГБ', 'Datu apjoms, GB'), x(`${STORED[1]}, not changed`, `${STORED[1]}, без изменений`, `${STORED[1]}, bez izmaiņām`)],
            [x('Concurrent operations', 'Одновременные операции', 'Vienlaicīgas operācijas'), x(`${PEAK[1]}, not changed`, `${PEAK[1]}, без изменений`, `${PEAK[1]}, bez izmaiņām`)],
            [t.reasonLabel, limitReason],
            [x('Changed by', 'Кто изменил', 'Kas mainīja'), [STAFF.cloud, o.at.now]],
            [x('The organization', 'Организация', 'Organizācija'), x('Was told, with the reason', 'Получила сообщение с причиной', 'Saņēma paziņojumu ar iemeslu')],
          ],
        },
      ],
      acts: { back: { text: toOrg, kind: 'quiet' } },
    }),
    'suspend-confirm': () => {
      const goes = x('Continues', 'Продолжается', 'Turpinās');
      return {
        ...head,
        blocks: [quotas, o.demo],
        events: { lost: x('No answer came', 'Ответа не было', 'Atbildes nebija') },
        dialog: {
          title: x(`Suspend ${name}?`, `Приостановить организацию ${name}?`, `Apturēt organizāciju ${name}?`),
          text: x(
            `Writes stop at once and nothing is deleted. You can resume the organization at any moment. ${right}`,
            `Запись останавливается сразу, ничего не удаляется. Возобновить работу организации можно в любой момент. ${right}`,
            `Rakstīšana apstājas uzreiz, un nekas netiek dzēsts. Organizācijas darbību var atsākt jebkurā brīdī. ${right}`,
          ),
          ends: [
            [writes, x('Stop at once', 'Останавливаются сразу', 'Apstājas uzreiz')],
            [readback, goes],
            [delivery, goes],
            [verification, goes],
            [revoking, x('Still works', 'Продолжает работать', 'Joprojām darbojas')],
            [x('The organization', 'Организация', 'Organizācija'), x('Is told at once, with the reason', 'Узнаёт сразу, вместе с причиной', 'Uzzina uzreiz, kopā ar iemeslu')],
          ],
          field: { label: t.reasonLabel, hint: shownToOrg, area: true },
        },
        acts: {
          suspend: {
            text: suspendText,
            kind: 'ink',
            says: x(`Writes of ${name} stop now.`, `Запись организации ${name} останавливается сейчас.`, `Organizācijas ${name} rakstīšana apstājas tagad.`),
          },
          cancel: { text: x('Keep it active', 'Оставить активной', 'Atstāt aktīvu'), focus: true, says: t.unchanged },
        },
      };
    },
    'suspend-not-sent': () => ({
      title: name,
      marks: [
        [t.state, { text: x('Not known: active or suspended', 'Неизвестно: активна или приостановлена', 'Nav zināms: aktīva vai apturēta'), tone: 'open' }],
        [t.region, { text: one.region, code: true }],
      ],
      frame,
      top: [un.lost()],
      blocks: [{ kind: 'facts', rows: [[t.reasonLabel, suspendReason], ...un.lostRows(w.pair)] }],
      acts: { suspend: { text: suspendText, kind: 'ink', says: un.resays }, withdraw: { ...un.undo, kind: 'quiet' } },
    }),
    'suspend-withdrawn': () => ({
      ...un.undone(
        HM.undone,
        x(`${name} is active.`, `Организация ${name} активна.`, `Organizācija ${name} ir aktīva.`),
        x('Writes were stopped until 14:11 EET. The organization has the notice and is told that the suspension is withdrawn', 'Запись была остановлена до 14:11 EET. У организации есть уведомление; ей сообщают, что приостановка отозвана', 'Rakstīšana bija apturēta līdz 14:11 EET. Organizācijai ir paziņojums; tai paziņo, ka apturēšana ir atsaukta'),
        STAFF.cloud,
      ),
      crumb: name,
      marks: marks('active'),
      frame,
      acts: { back: { text: toOrg, kind: 'quiet' } },
    }),
    suspended: () => ({
      title: name,
      lead: x(
        `${STAFF.cloud} suspended the organization on ${o.at.now}. Writes are stopped, and everything that only reads keeps working.`,
        `${STAFF.cloud} приостановила организацию ${o.at.now}. Запись остановлена, а всё, что только читает, продолжает работать.`,
        `${STAFF.cloud} apturēja organizāciju ${o.at.now}. Rakstīšana ir apturēta, bet viss, kas tikai lasa, turpina darboties.`,
      ),
      marks: marks('suspended', t.since(HM.now)),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [writes, { text: x('Stopped', 'Остановлены', 'Apturētas'), tone: 'alert' }],
            [readback, works],
            [delivery, works],
            [verification, works],
            [revoking, works],
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Suspended by', 'Кто приостановил', 'Apturēja'), STAFF.cloud],
            [
              t.reasonLabel,
              suspendReason,
            ],
            [
              x('The organization was told', 'Организации сообщили', 'Organizācijai paziņots'),
              x('At once, with the reason and the way to appeal', 'Сразу, с причиной и порядком апелляции', 'Uzreiz, ar iemeslu un apelācijas kārtību'),
            ],
          ],
        },
      ],
      acts: { resume: x('Resume the organization', 'Возобновить работу', 'Atsākt darbību') },
    }),
    export: () => ({
      title: x('Export the data', 'Выгрузка данных', 'Datu eksports'),
      crumb: name,
      lead: x(
        `One archive with what ${name} keeps in this cloud. Secrets are never in it.`,
        `Один архив с тем, что организация ${name} хранит в этом облаке. Секреты в него не попадают никогда.`,
        `Viens arhīvs ar to, ko organizācija ${name} glabā šajā mākonī. Noslēpumi tajā nenonāk nekad.`,
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Sensitive values', 'Чувствительные значения', 'Sensitīvās vērtības'), t.masked],
            [t.secrets, { text: x('Never exported', 'Не выгружаются никогда', 'Netiek eksportēti nekad'), withheld: true }],
            [
              x('The link', 'Ссылка', 'Saite'),
              x('Valid for 24 hours after the archive is ready', 'Действует 24 часа после готовности архива', 'Derīga 24 stundas pēc arhīva sagatavošanas'),
            ],
          ],
        },
        {
          kind: 'form',
          action: w.to('start'),
          submit: x('Start the export', 'Начать выгрузку', 'Sākt eksportu'),
          cancel: { text: t.cancel, href: w.state('active'), kind: 'quiet' },
          fields: [
            {
              name: 'scope',
              label: x('What to export', 'Что выгрузить', 'Ko eksportēt'),
              value: 'all',
              choices: [
                ['all', x('Everything', 'Всё', 'Viss'), `${holds}.`],
                [
                  'config',
                  x('Settings only', 'Только настройки', 'Tikai iestatījumi'),
                  x('Services, manifests, policies and roles. No operations.', 'Сервисы, манифесты, политики и роли. Без операций.', 'Pakalpojumi, manifesti, politikas un lomas. Bez operācijām.'),
                ],
              ],
            },
            { name: 'reason', label: t.reasonLabel, area: true, required: true, hint: shownToOrg },
          ],
        },
      ],
    }),
    'export-ready': () => ({
      title: x('The export is ready', 'Выгрузка готова', 'Eksports ir gatavs'),
      crumb: name,
      lead: x(
        `The owner of ${name} can download the archive ${t.till(t.exportUntil)}. You do not get the file. Then it is deleted, and a new export has to be started.`,
        `Владелец организации ${name} может скачать архив ${t.till(t.exportUntil)}. Вам файл не выдаётся. Потом он удаляется, и выгрузку нужно начинать заново.`,
        `Organizācijas ${name} īpašnieks var lejupielādēt arhīvu ${t.till(t.exportUntil)}. Jūs failu nesaņemat. Pēc tam tas tiek dzēsts, un eksports jāsāk no jauna.`,
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Export', 'Выгрузка', 'Eksports'), { text: OPS_IDS.exportCloud, code: true }],
            [x('Ready', 'Готова', 'Gatavs'), o.at.now],
            [x('The link stops working', 'Ссылка перестаёт работать', 'Saite beidz darboties'), { text: t.exportUntil, note: x('in 24 h', 'через 24 ч', 'pēc 24 h') }],
            [x('Holds', 'Содержит', 'Satur'), holds],
            [
              x('Never in it', 'Никогда не содержит', 'Nekad nesatur'),
              {
                text: x('Secrets, credentials and raw payloads', 'Секреты, учётные данные и исходные данные запросов', 'Noslēpumus, akreditācijas datus un pieprasījumu neapstrādātos datus'),
                withheld: true,
              },
            ],
            [
              x('The link was sent to', 'Ссылка отправлена', 'Saite nosūtīta'),
              x('The owner of the organization, by email and in its console', 'Владельцу организации: по почте и в её консоль', 'Organizācijas īpašniekam: pa e-pastu un tās konsolē'),
            ],
          ],
        },
      ],
      acts: { back: { text: toOrg, kind: 'quiet' } },
    }),
    'delete-reason': () => ({
      title: x(`Delete ${name}`, `Удаление организации ${name}`, `Organizācijas ${name} dzēšana`),
      crumb: name,
      frame,
      blocks: [
        {
          kind: 'form',
          action: w.to('next'),
          submit: x('Review the deletion', 'Проверить удаление', 'Pārbaudīt dzēšanu'),
          cancel: w.link('back', toOrg, 'quiet'),
          note: x('Nothing is deleted on this step.', 'На этом шаге ничего не удаляется.', 'Šajā solī nekas netiek dzēsts.'),
          fields: [{ name: 'reason', label: t.reasonLabel, area: true, required: true, value: deleteReason, hint: shownToOrg }],
        },
      ],
    }),
    'delete-confirm': () => ({
      ...head,
      blocks: [quotas, o.demo],
      dialog: {
        title: x(`Delete ${name}?`, `Удалить организацию ${name}?`, `Dzēst organizāciju ${name}?`),
        text: x(
          `The data is deleted on ${t.deleteAt}, in 14 days, and until then one action cancels the deletion. ${right}`,
          `Данные удаляются ${t.deleteAt}, через 14 дней, а до этого удаление отменяется одним действием. ${right}`,
          `Dati tiek dzēsti ${t.deleteAt}, pēc 14 dienām, un līdz tam dzēšanu atceļ viena darbība. ${right}`,
        ),
        ends: [
          [writes, x('Stop at once', 'Останавливаются сразу', 'Apstājas uzreiz')],
          [x('Members', 'Участники', 'Dalībnieki'), x('Can read and export until the deletion', 'Могут читать и выгружать данные до удаления', 'Līdz dzēšanai var lasīt un eksportēt')],
          [x('Data of the organization', 'Данные организации', 'Organizācijas dati'), x('Leaves the working database when the term ends', 'Удаляются из рабочей базы по истечении срока', 'Tiek dzēsti no darba datubāzes, termiņam beidzoties')],
          [t.reasonLabel, deleteReason],
          [backups, backupsHold],
          [receipts, x('Stay verifiable offline, without this cloud', 'Остаются проверяемыми офлайн, без этого облака', 'Paliek pārbaudāmas bezsaistē, bez šī mākoņa')],
        ],
        field: {
          label: x('Name of the organization', 'Название организации', 'Organizācijas nosaukums'),
          hint: x(
            `The deletion is scheduled only when this matches exactly: ${name}`,
            `Удаление назначается, только если название совпадает точно: ${name}`,
            `Dzēšana tiek ieplānota tikai tad, ja nosaukums sakrīt precīzi: ${name}`,
          ),
        },
      },
      acts: {
        delete: {
          text: x('Schedule the deletion', 'Назначить удаление', 'Ieplānot dzēšanu'),
          kind: 'ink',
          says: x(
            `The deletion of ${name} is scheduled for ${t.deleteAt}. It can be canceled until then.`,
            `Удаление организации ${name} назначается на ${t.deleteAt}. До этого его можно отменить.`,
            `Organizācijas ${name} dzēšana tiek ieplānota: ${t.deleteAt}. Līdz tam to var atcelt.`,
          ),
        },
        cancel: { text: x('Keep the organization', 'Оставить организацию', 'Paturēt organizāciju'), focus: true, says: t.unchanged },
      },
    }),
    'deletion-scheduled': () => ({
      title: name,
      lead: x(
        `The organization will be deleted on ${t.deleteAt}, in 14 days. Until then one action cancels the deletion, and nothing is lost.`,
        `Организация будет удалена ${t.deleteAt}, через 14 дней. До этого удаление отменяется одним действием, и ничего не теряется.`,
        `Organizācija tiks dzēsta ${t.deleteAt}, pēc 14 dienām. Līdz tam dzēšanu atceļ viena darbība, un nekas netiek zaudēts.`,
      ),
      marks: marks('deletion-scheduled', t.since(HM.now)),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Scheduled by', 'Кто назначил', 'Ieplānoja'), STAFF.cloud],
            [t.reasonLabel, deleteReason],
            [x('Deleted on', 'Дата удаления', 'Dzēšanas datums'), { text: t.deleteAt, note: x('in 14 days', 'через 14 дней', 'pēc 14 dienām') }],
            [
              x('Now', 'Сейчас', 'Tagad'),
              x('Writes are stopped. Members can read and export', 'Запись остановлена. Участники могут читать и выгружать данные', 'Rakstīšana ir apturēta. Dalībnieki var lasīt un eksportēt'),
            ],
            [backups, backupsHold],
            [receipts, x('Stay verifiable offline after the deletion', 'Останутся проверяемыми офлайн и после удаления', 'Paliks pārbaudāmas bezsaistē arī pēc dzēšanas')],
          ],
        },
      ],
      acts: { cancel: x('Cancel the deletion', 'Отменить удаление', 'Atcelt dzēšanu') },
    }),
    deleted: () => ({
      title: x('The organization is deleted', 'Организация удалена', 'Organizācija ir dzēsta'),
      crumb: name,
      lead: x(
        `${name} and its data are removed from the working database. The backups that hold them expire by 11 Feb 2027.`,
        `Организация ${name} и её данные удалены из рабочей базы. Резервные копии, в которых они есть, истекут до 11 февраля 2027.`,
        `Organizācija ${name} un tās dati ir dzēsti no darba datubāzes. Rezerves kopijas, kurās tie ir, beigsies līdz 2027. gada 11. februārim.`,
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Deleted', 'Удалена', 'Dzēsta'), t.deleteAt],
            [x('Data and members', 'Данные и участники', 'Dati un dalībnieki'), { text: x('Removed from the working database', 'Удалены из рабочей базы', 'Dzēsti no darba datubāzes'), tone: 'over' }],
            [receipts, { text: x('Verifiable offline', 'Проверяются офлайн', 'Pārbaudāmas bezsaistē'), tone: 'held' }],
            [backups, backupsHold],
            [
              x('What stays here', 'Что остаётся здесь', 'Kas paliek šeit'),
              x('The name, the dates and the audit entry of the deletion', 'Название, даты и запись аудита об удалении', 'Nosaukums, datumi un audita ieraksts par dzēšanu'),
            ],
          ],
        },
      ],
      acts: { list: { text: c.toList, kind: 'quiet' } },
    }),
    update: () => ({
      title: x('Safe update', 'Безопасное обновление', 'Drošs atjauninājums'),
      crumb: name,
      lead: x(
        `An update of ${name} is planned. New commands wait during the switch, and no external command is sent twice.`,
        `Для организации ${name} запланировано обновление. На время переключения новые команды ждут, и ни одна внешняя команда не отправляется дважды.`,
        `Organizācijai ${name} ir ieplānots atjauninājums. Pārslēgšanas laikā jaunas komandas gaida, un neviena ārējā komanda netiek sūtīta divreiz.`,
      ),
      frame,
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            {
              title: x('Planned', 'Запланировано', 'Ieplānots'),
              status: { text: x('The present stage', 'Текущий этап', 'Pašreizējais posms'), tone: 'lit' },
              rows: [
                [x('Not before', 'Не раньше', 'Ne agrāk kā'), { text: o.at.handover, note: x('in 18 h 50 min', 'через 18 ч 50 мин', 'pēc 18 h 50 min') }],
                [x('The organization', 'Организация', 'Organizācija'), x('Told in its console', 'Предупреждена в её консоли', 'Brīdināta tās konsolē')],
              ],
            },
            {
              title: x('In progress', 'Выполняется', 'Notiek'),
              status: { text: x('Not started', 'Не начато', 'Nav sākts'), tone: 'open' },
              note: x(
                'New commands wait, and accepted ones finish first. Reading results, delivery and verification of receipts keep working.',
                'Новые команды ждут, а принятые сначала доводятся до конца. Чтение результатов, доставка и проверка квитанций продолжают работать.',
                'Jaunas komandas gaida, un pieņemtās vispirms tiek pabeigtas. Rezultātu nolasīšana, kvīšu piegāde un pārbaude turpina darboties.',
              ),
            },
            {
              title: x('Rolled back', 'Откат', 'Atritināts'),
              status: { text: x('Not needed so far', 'Пока не понадобился', 'Pagaidām nav vajadzīgs'), tone: 'open' },
              note: x(
                'If the check after the update fails, the last confirmed compatible version returns. Effects are reconciled, and no external command is repeated.',
                'Если проверка после обновления не проходит, возвращается последняя подтверждённая совместимая версия. Эффекты сверяются, и ни одна внешняя команда не повторяется.',
                'Ja pārbaude pēc atjaunināšanas neizdodas, atgriežas pēdējā apstiprinātā saderīgā versija. Ietekmes tiek salīdzinātas, un neviena ārējā komanda netiek atkārtota.',
              ),
            },
          ],
        },
      ],
      acts: { back: { text: toOrg, kind: 'quiet' } },
    }),
    'abuse-report': () => ({
      ...reported(),
      top: [
        {
          kind: 'notice',
          title: x('A claim is not a verdict', 'Жалоба ещё не решение', 'Sūdzība vēl nav lēmums'),
          text: x(
            "Nobody is limited on a claim alone. Decide on what was checked and on the organization's answer.",
            'Никого не ограничивают по одной лишь жалобе. Решайте по тому, что проверено, и по ответу организации.',
            'Nevienu neierobežo tikai sūdzības dēļ. Lemiet pēc pārbaudītā un pēc organizācijas atbildes.',
          ),
        },
      ],
      // Each of the three asks again in its own dialog; closing without a limit is the quiet one.
      acts: {
        restrict: {
          text: restrictText,
          kind: 'ink',
          says: x(`${limits.how}; everything else keeps working. You confirm in a dialog. ${right}`, `${limits.how}; всё остальное продолжает работать. Вы подтверждаете в диалоге. ${right}`, `${limits.how}; viss pārējais turpina darboties. Jūs apstiprināt dialogā. ${right}`),
        },
        suspend: {
          text: x('Suspend access', 'Приостановить работу', 'Apturēt organizāciju'),
          kind: 'ink',
          says: x(
            `Writes of the whole organization stop, after you confirm in a dialog. ${right}`,
            `Запись всей организации останавливается после вашего подтверждения в диалоге. ${right}`,
            `Visas organizācijas rakstīšana apstājas pēc jūsu apstiprinājuma dialogā. ${right}`,
          ),
        },
        dismiss: {
          text: noLimit,
          kind: 'quiet',
          says: x(
            `The report is closed and nothing is limited. You give the reason in a dialog. ${right}`,
            `Жалоба закрывается, ничего не ограничивается. Причину вы указываете в диалоге. ${right}`,
            `Sūdzība tiek slēgta, un nekas netiek ierobežots. Iemeslu norādāt dialogā. ${right}`,
          ),
        },
      },
    }),
    'dismiss-confirm': () => ({
      ...reported(),
      dialog: {
        title: x(`Close ${OPS_IDS.abuse} without a limit?`, `Закрыть ${OPS_IDS.abuse} без ограничений?`, `Slēgt ${OPS_IDS.abuse} bez ierobežojumiem?`),
        text: right,
        ends: [
          [x('The number', 'Число', 'Skaits'), x('Stays recorded as confirmed: 240 in an hour', 'Остаётся записанным как подтверждённое: 240 за час', 'Paliek ierakstīts kā apstiprināts: 240 stundā')],
          [PUBLISHER, x('Nothing is limited', 'Ничего не ограничивается', 'Nekas netiek ierobežots')],
          [x('The reporter', 'Заявитель', 'Iesniedzējs'), x('Is told the decision and stays undisclosed', 'Узнаёт решение и остаётся нераскрытым', 'Uzzina lēmumu un paliek neatklāts')],
        ],
        field: { label: t.reasonLabel, hint: shownToOrg, area: true },
      },
      acts: {
        dismiss: { text: noLimit, kind: 'ink', says: x('The report is closed with your reason.', 'Жалоба закрывается с вашей причиной.', 'Sūdzība tiek slēgta ar jūsu iemeslu.') },
        cancel: { text: x('Keep it open', 'Оставить открытой', 'Atstāt atvērtu'), focus: true, says: t.unchanged },
      },
    }),
    dismissed: () => ({
      nav: 'abuse',
      title: x(`${OPS_IDS.abuse} is closed`, `${OPS_IDS.abuse} закрыта`, `${OPS_IDS.abuse} ir slēgta`),
      crumb: name,
      lead: x(`Nothing is limited for ${PUBLISHER}.`, `Для издателя ${PUBLISHER} ничего не ограничено.`, `Izdevējam ${PUBLISHER} nekas nav ierobežots.`),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('What was confirmed', 'Что подтверждено', 'Kas apstiprināts'), x('240 registrations in an hour', '240 регистраций за час', '240 reģistrācijas stundā')],
            [t.reasonLabel, x('A bulk import started without a rate limit, by mistake', 'Массовый импорт по ошибке запустили без ограничения частоты', 'Lielapjoma imports kļūdas dēļ palaists bez biežuma ierobežojuma')],
            [x('Decided by', 'Кто решил', 'Kas izlēma'), [STAFF.cloud, o.at.now]],
            [x('Told', 'Кому сообщено', 'Kam paziņots'), x('The organization and the reporter', 'Организации и заявителю', 'Organizācijai un iesniedzējam')],
          ],
        },
      ],
      acts: { list: { text: x('Back to abuse reports', 'К жалобам', 'Uz sūdzībām'), kind: 'quiet' } },
    }),
    'restrict-confirm': () => ({
      ...reported(),
      dialog: {
        title: x(`Restrict ${PUBLISHER} for 7 days?`, `Ограничить издателя ${PUBLISHER} на 7 дней?`, `Ierobežot izdevēju ${PUBLISHER} uz 7 dienām?`),
        text: x(
          `Two things are limited and nothing that exists is stopped. The restriction ends by itself on ${until}, and you can lift it earlier. ${right}`,
          `Ограничиваются две вещи, и ничто существующее не останавливается. Ограничение само заканчивается ${until}, и снять его можно раньше. ${right}`,
          `Tiek ierobežotas divas lietas, un nekas esošs netiek apturēts. Ierobežojums pats beidzas ${until}, un to var atcelt agrāk. ${right}`,
        ),
        ends: [
          [limits.registering, x('Each new one of this publisher waits for a review', 'Каждая новая у этого издателя ждёт проверки', 'Katra jauna šim izdevējam gaida pārbaudi')],
          [limits.publishing, x('Each new listing of this publisher waits for a review', 'Каждая новая карточка этого издателя ждёт проверки', 'Katrs jauns šī izdevēja ieraksts gaida pārbaudi')],
          [revoking, x('Still works', 'Продолжает работать', 'Joprojām darbojas')],
          [x('Reading results and receipts', 'Чтение результатов и квитанций', 'Rezultātu un kvīšu lasīšana'), x('Still works', 'Продолжает работать', 'Joprojām darbojas')],
          [x('Agents and connections that exist', 'Существующие агенты и подключения', 'Esošie aģenti un savienojumi'), x('Work as before', 'Работают как раньше', 'Darbojas kā iepriekš')],
          [x('The organization', 'Организация', 'Organizācija'), x('Is told at once, with the reason and the way to appeal', 'Узнаёт сразу, с причиной и порядком апелляции', 'Uzzina uzreiz, ar iemeslu un apelācijas kārtību')],
        ],
        field: { label: t.reasonLabel, hint: shownToOrg, area: true },
      },
      acts: {
        restrict: {
          text: restrictText,
          kind: 'ink',
          says: x(`New registrations and new listings of this publisher wait for a review ${t.till(until)}.`, `Новые регистрации и новые карточки этого издателя ждут проверки ${t.till(until)}.`, `Šī izdevēja jaunas reģistrācijas un jauni ieraksti gaida pārbaudi ${t.till(until)}.`),
        },
        cancel: { text: x('Do not restrict', 'Не ограничивать', 'Neierobežot'), focus: true, says: x('Nothing changes, and the report stays open.', 'Ничего не меняется, жалоба остаётся открытой.', 'Nekas nemainās, un sūdzība paliek atvērta.') },
      },
    }),
    restricted: () => {
      const limited = (note: string): Cell => ({ text: x('Limited', 'Ограничена', 'Ierobežota'), tone: 'alert', note });
      return {
        nav: 'abuse',
        title: name,
        lead: x(`${limits.how}. Everything else works, and the organization can appeal.`, `${limits.how}. Всё остальное работает, и организация может подать апелляцию.`, `${limits.how}. Viss pārējais darbojas, un organizācija var iesniegt apelāciju.`),
        marks: marks('restricted', t.since(HM.restricted)),
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [limits.registering, limited(x('each new one of this publisher waits for a review', 'каждая новая у этого издателя ждёт проверки', 'katra jauna šim izdevējam gaida pārbaudi'))],
              [limits.publishing, limited(x('each new listing of this publisher waits for a review', 'каждая новая карточка этого издателя ждёт проверки', 'katrs jauns šī izdevēja ieraksts gaida pārbaudi'))],
              [revoking, works],
              [x('Reading results and receipts', 'Чтение результатов и квитанций', 'Rezultātu un kvīšu lasīšana'), works],
              [
                x('Agents and connections that exist', 'Существующие агенты и подключения', 'Esošie aģenti un savienojumi'),
                { text: x('Work as before', 'Работают как раньше', 'Darbojas kā iepriekš'), tone: 'held' },
              ],
            ],
          },
          {
            kind: 'facts',
            rows: [
              [t.reasonLabel, claim],
              [x('Restricted by', 'Кто ограничил', 'Ierobežoja'), [STAFF.cloud, t.day(HM.restricted)]],
              [x('Ends', 'Заканчивается', 'Beidzas'), { text: until, note: x('7 days after it began, by itself', 'через 7 дней после начала, само', '7 dienas pēc sākuma, pats no sevis') }],
              [
                x('Appeal', 'Апелляция', 'Apelācija'),
                x(
                  'The organization appeals in text. Another person decides it: it was opened at 12:20 EET',
                  'Организация подаёт апелляцию текстом. Решает другой человек; она открыта в 12:20 EET',
                  'Organizācija iesniedz apelāciju rakstiski. Lemj cits cilvēks; tā atvērta 12:20 EET',
                ),
              ],
            ],
          },
          o.demo,
        ],
        acts: {
          lift: x('Lift the restriction', 'Снять ограничение', 'Atcelt ierobežojumu'),
          appeal: { text: x('Open the appeal', 'Открыть апелляцию', 'Atvērt apelāciju'), kind: 'plain' },
        },
      };
    },
  };
  return states[state]?.();
};

export const d06c: Record<string, Entry> = {
  'D06-SUPPORT-ACCESS': {
    build: access,
    frame: 'console',
    nav: 'supportAccess',
    base: 'none',
    noun: ['support access', 'доступ поддержки', 'atbalsta piekļuvi'],
    part: ['The record of views', 'журнал просмотров', 'skatījumu žurnāls'],
    says: { offline: loadedAt('29', '14:10') },
  },
  'D06-SUPPORT-SESSION': {
    build: session,
    frame: 'console',
    nav: 'support',
    base: 'active',
    noun: ['the support session', 'сеанс поддержки', 'atbalsta sesiju'],
    part: ['The record of views', 'журнал просмотров', 'skatījumu žurnāls'],
    // Support changes nothing here, so the template's "before you change anything" and "nothing was sent twice" would be empty words.
    says: {
      offline: loadedAt('29', '14:10'),
      stale: [
        'The limit is 15 minutes, and the access may have ended since. Refresh before you read on.',
        'Предел — 15 минут, и доступ мог за это время закончиться. Обновите страницу, прежде чем читать дальше.',
        'Robeža ir 15 minūtes, un piekļuve pa šo laiku var būt beigusies. Atsvaidziniet, pirms lasāt tālāk.',
      ],
      reopen: [
        'This is the same session. It ends at the time stated above, and every view, this one too, is recorded for the organization.',
        'Это тот же сеанс. Он заканчивается во время, указанное выше, и каждый просмотр, включая этот, записывается для организации.',
        'Šī ir tā pati sesija. Tā beidzas augstāk norādītajā laikā, un katrs skatījums, arī šis, tiek reģistrēts organizācijai.',
      ],
    },
  },
  'D06-SUPPORT-CASE': {
    build: cases,
    frame: 'gate',
    nav: 'support',
    // The standard states are those of the list of cases: a form that was never sent has nothing to load in part or to grow old.
    base: 'list',
    noun: ['your support cases', 'ваши обращения', 'jūsu pieteikumus'],
    part: ['The next reply of each case', 'срок следующего ответа по каждому обращению', 'katra pieteikuma nākamās atbildes termiņš'],
    says: {
      offline: loadedAt('29', '14:10'),
      forbidden: [
        'There is no such case, or it is not yours. A case opens only for the person who wrote it and for support.',
        'Такого обращения нет, либо оно не ваше. Обращение открывается только тому, кто его написал, и поддержке.',
        'Šāda pieteikuma nav, vai tas nav jūsu. Pieteikumu var atvērt tikai tā rakstītājs un atbalsts.',
      ],
    },
  },
  'D06-CLOUD-ORGS': {
    build: orgs,
    frame: 'console',
    nav: 'orgs',
    base: 'list',
    noun: ['organizations', 'организации', 'organizācijas'],
    part: ['The commands each organization used', 'команды, использованные каждой организацией', 'katras organizācijas izlietotās komandas'],
    says: { offline: loadedAt('29', '14:10') },
  },
  'D06-CLOUD-ORG': {
    build: oneOrg,
    frame: 'console',
    nav: 'orgs',
    base: 'active',
    noun: ['the organization', 'организацию', 'organizāciju'],
    part: ['Quota use', 'использование квот', 'kvotu izlietojums'],
    says: { offline: loadedAt('29', '14:10') },
  },
};
