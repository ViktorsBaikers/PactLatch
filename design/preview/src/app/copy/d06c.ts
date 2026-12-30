// D06, support and the cloud: the access an organization grants to support, the support session inside it, a support case in text,
// and the organizations a managed cloud serves, with the abuse reports about them. Every name, number, date and message is fictional.
import type { Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Field, type Link, type Row } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Frame } from '../spec';
import { at } from '../wire';
import { TRACE, when } from './common';
import { CLOUD_ORGS, IDS, OPS_IDS, ORG, STAFF, ops } from './ops';

type Org = (typeof CLOUD_ORGS)[number];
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
// Earlier cases of the same person and earlier abuse reports, for the two lists.
const CASES = { waiting: 'CASE-2011', closed: 'CASE-1987' };
const REPORTS = { domain: 'ABR-0308', name: 'ABR-0305', link: 'ABR-0302' };
const MAIL = `mara.lind@${ORG.domain}`;
const MASKED = { url: OPS_IDS.recipientBad.replace(/[^/]+$/, '••••'), mail: `m•••@${ORG.domain}` };

const words = (locale: Locale) => {
  const x = say3(locale);
  return {
    state: x('State', 'Состояние', 'Stāvoklis'),
    reasonLabel: x('Reason', 'Причина', 'Iemesls'),
    number: x('Number', 'Номер', 'Numurs'),
    ends: x('Access ends', 'Доступ заканчивается', 'Piekļuve beidzas'),
    owner: x('Owner of the case', 'Ответственный', 'Atbildīgais'),
    due: x('Next reply due', 'Срок следующего ответа', 'Nākamās atbildes termiņš'),
    region: x('Storage region', 'Регион хранения', 'Glabāšanas reģions'),
    grantedBy: x('Granted by', 'Кто выдал', 'Piešķīra'),
    never: x('Never', 'Никогда', 'Nekad'),
    nothing: x('Nothing', 'Ничего', 'Nekas'),
    cancel: x('Cancel', 'Отменить', 'Atcelt'),
    test: x('Test', 'Тест', 'Tests'),
    masked: x('Masked', 'Маскировано', 'Maskēts'),
    unchanged: x('Nothing changes.', 'Ничего не меняется.', 'Nekas nemainās.'),
    secrets: x('Secrets and credentials', 'Секреты и учётные данные', 'Noslēpumi un akreditācijas dati'),
    payloads: x('Raw payloads', 'Исходные данные запросов', 'Pieprasījumu neapstrādātie dati'),
    sensitive: x('Names, amounts and addresses', 'Имена, суммы и адреса', 'Vārdi, summas un adreses'),
    live: x('The Live environment', 'Рабочая среда', 'Darba vide'),
    notGranted: x('Not in this grant', 'Не входит в этот доступ', 'Nav šajā piekļuvē'),
    reason: x('A receipt was not delivered to our ERP', 'Квитанция не доставлена в нашу ERP', 'Kvīts netika piegādāta mūsu ERP'),
    forCase: x(
      `Case ${OPS_IDS.case}: a receipt was not delivered to our ERP`,
      `Обращение ${OPS_IDS.case}: квитанция не доставлена в нашу ERP`,
      `Pieteikums ${OPS_IDS.case}: kvīts netika piegādāta mūsu ERP`,
    ),
    jonas: x(`${STAFF.support}, cloud support`, `${STAFF.support}, поддержка облака`, `${STAFF.support}, mākoņa atbalsts`),
    toCase: x('Back to the case', 'К обращению', 'Atpakaļ pie pieteikuma'),
    // Moments after the present one of the story: the reply that resolves the case, the day it is closed, the day it is deleted, the end of an export link.
    resolvedAt: x('30 Dec 2026, 10:05 EET', '30 декабря 2026, 10:05 EET', '2026. gada 30. decembrī, 10:05 EET'),
    closedOn: x('30 Dec 2026', '30 декабря 2026', '2026. gada 30. decembrī'),
    caseGone: x('30 Mar 2027', '30 марта 2027', '2027. gada 30. martā'),
    exportUntil: x('30 Dec 2026, 14:10 EET', '30 декабря 2026, 14:10 EET', '2026. gada 30. decembrī, 14:10 EET'),
  };
};

// D06-SUPPORT-ACCESS: the organization's side. Support sees nothing until an owner or administrator grants a scope for a stated time.
const access: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const o = ops(locale);
  const t = words(locale);
  const d = when(locale);
  const frame = o.frame();
  const seen = x('See what support viewed', 'Что смотрела поддержка', 'Ko atbalsts skatīja');
  const granted: Facts = [
    [x('Who', 'Кто', 'Kas'), t.jonas],
    [t.grantedBy, `${STAFF.admin}, ${o.at.caseOpened}`],
    [t.reasonLabel, t.forCase],
  ];
  const visible = x('Visible, masked', 'Видно, с маскированием', 'Redzams, maskēts');
  const states: Record<string, () => AppSpec> = {
    none: () => ({
      title: x('Support access', 'Доступ поддержки', 'Atbalsta piekļuve'),
      lead: x(
        'PactLatch support sees nothing of this organization. Access exists only while you grant it, and it ends by itself.',
        'Поддержка PactLatch не видит ничего в этой организации. Доступ есть, только пока вы его выдали, и заканчивается он сам.',
        'PactLatch atbalsts šajā organizācijā neredz neko. Piekļuve pastāv tikai tad, kad to piešķirat, un tā beidzas pati.',
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Access now', 'Доступ сейчас', 'Piekļuve tagad'), { text: x('None', 'Нет', 'Nav'), tone: 'open' }],
            [x('Who can grant it', 'Кто может выдать', 'Kas var piešķirt'), x('An owner or an administrator', 'Владелец или администратор', 'Īpašnieks vai administrators')],
            [x('Longest term', 'Наибольший срок', 'Ilgākais termiņš'), x('7 days', '7 дней', '7 dienas')],
            [
              x('What support could do', 'Что сможет поддержка', 'Ko atbalsts varēs'),
              x('Read masked data. It never changes anything', 'Читать маскированные данные. Менять она ничего не может', 'Lasīt maskētus datus. Mainīt tas neko nevar'),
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
      acts: { grant: x('Grant temporary access', 'Выдать временный доступ', 'Piešķirt pagaidu piekļuvi') },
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
        {
          kind: 'form',
          action: w.to('grant'),
          submit: x('Grant access', 'Выдать доступ', 'Piešķirt piekļuvi'),
          cancel: { text: t.cancel, href: w.state('none'), kind: 'quiet' },
          note: x(
            'Sensitive values stay masked, and support cannot unmask them.',
            'Чувствительные значения остаются маскированными, и поддержка не может их раскрыть.',
            'Sensitīvās vērtības paliek maskētas, un atbalsts tās nevar atklāt.',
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
                    'The queue, one operation and its delivery attempts in the Test environment.',
                    'Очередь, отдельная операция и попытки её доставки в среде «Тест».',
                    'Rinda, atsevišķa operācija un tās piegādes mēģinājumi vidē «Tests».',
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
              value: '7d',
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
              value: `${t.forCase}.`,
              hint: x('Shown to support and kept in the audit log.', 'Видна поддержке и остаётся в журнале аудита.', 'Redzams atbalstam un paliek audita žurnālā.'),
            },
          ],
        },
      ],
    }),
    active: () => ({
      title: x('Support has access', 'У поддержки есть доступ', 'Atbalstam ir piekļuve'),
      lead: x(
        `${STAFF.support} of cloud support can read the released scope until ${o.at.accessEnds}. Then the access ends by itself.`,
        `${STAFF.support} из поддержки облака может читать открытую ему область до ${o.at.accessEnds}. Потом доступ закончится сам.`,
        `${STAFF.support} no mākoņa atbalsta var lasīt atvērto tvērumu. Piekļuve beigsies pati ${o.at.accessEnds}.`,
      ),
      marks: [
        [x('Access', 'Доступ', 'Piekļuve'), { text: x('In force', 'Действует', 'Spēkā'), tone: 'lit' }],
        [t.ends, o.at.accessEnds],
      ],
      frame,
      blocks: [
        { kind: 'facts', rows: granted },
        {
          kind: 'rights',
          label: x('What support can and cannot see', 'Что видит и чего не видит поддержка', 'Ko atbalsts redz un ko neredz'),
          items: [
            { name: x('Operations queue of Test', 'Очередь операций среды «Тест»', 'Vides «Tests» operāciju rinda'), said: visible },
            { name: x('One operation and its deliveries', 'Операция и её доставки', 'Operācija un tās piegādes'), said: visible },
            { name: t.sensitive, said: x('Masked, and support cannot unmask', 'Маскированы, и поддержка не может их раскрыть', 'Maskēti, un atbalsts tos nevar atklāt'), refused: true },
            { name: t.secrets, said: x('Never shown', 'Не показываются никогда', 'Netiek rādīti nekad'), refused: true },
            { name: t.live, said: t.notGranted, refused: true },
            {
              name: x('Changing anything', 'Любые изменения', 'Jebkādas izmaiņas'),
              said: x('Not possible: the access only reads', 'Невозможны: доступ только на чтение', 'Nav iespējamas: piekļuve ir tikai lasīšanai'),
              refused: true,
            },
          ],
        },
      ],
      acts: { revoke: { text: x('End access now', 'Закрыть доступ сейчас', 'Beigt piekļuvi tūlīt'), kind: 'ink' }, audit: { text: seen, kind: 'plain' } },
    }),
    expired: () => ({
      title: x('Support access has ended', 'Доступ поддержки закончился', 'Atbalsta piekļuve ir beigusies'),
      lead: x(
        `The access ended by itself at the stated time: ${o.at.accessEnds}. Support sees nothing of this organization now.`,
        `Доступ закончился сам в назначенное время: ${o.at.accessEnds}. Сейчас поддержка не видит в организации ничего.`,
        `Piekļuve beidzās pati noteiktajā laikā: ${o.at.accessEnds}. Tagad atbalsts organizācijā neredz neko.`,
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
      acts: { audit: seen },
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
            [t.state, { text: x('Ended early', 'Закрыт досрочно', 'Izbeigta pirms termiņa'), tone: 'over' }],
            [x('Ended by', 'Кто закрыл', 'Izbeidza'), STAFF.admin],
            [x('Would have ended', 'Закончился бы', 'Būtu beigusies'), o.at.accessEnds],
            [
              x('Confirmed', 'Подтверждено', 'Apstiprināts'),
              x('By PactLatch itself: the session ran here and is closed', 'Самим PactLatch: сеанс шёл здесь и закрыт', 'Pats PactLatch: sesija notika šeit un ir slēgta'),
            ],
            [x('Support sees now', 'Что поддержка видит сейчас', 'Ko atbalsts redz tagad'), t.nothing],
          ],
        },
      ],
      acts: { audit: seen },
    }),
    audit: () => ({
      title: x('What support viewed', 'Что смотрела поддержка', 'Ko atbalsts skatīja'),
      lead: x(
        `Every view of ${STAFF.support} during the access, oldest first. The access only read: nothing was changed.`,
        `Все просмотры за время доступа, сначала ранние: смотрел ${STAFF.support}. Доступ был только на чтение, ничего не менялось.`,
        `Visi skatījumi piekļuves laikā, vecākie vispirms: skatīja ${STAFF.support}. Piekļuve bija tikai lasīšanai, nekas netika mainīts.`,
      ),
      frame,
      blocks: [
        {
          kind: 'history',
          items: [
            {
              time: o.at.caseOpened,
              who: STAFF.admin,
              what: x('Granted the access: operations and deliveries, Test, 7 days.', 'Выдала доступ: операции и доставки, «Тест», 7 дней.', 'Piešķīra piekļuvi: operācijas un piegādes, «Tests», 7 dienas.'),
            },
            { time: d.earlier, who: STAFF.support, what: x('Opened the queue of undelivered receipts.', 'Открыл очередь недоставленных квитанций.', 'Atvēra nepiegādāto kvīšu rindu.') },
            {
              time: o.at.reconciled,
              who: STAFF.support,
              what: x(
                `Opened operation ${IDS.operation} and delivery ${OPS_IDS.delivery}. Sensitive values were masked.`,
                `Открыл операцию ${IDS.operation} и доставку ${OPS_IDS.delivery}. Чувствительные значения были маскированы.`,
                `Atvēra operāciju ${IDS.operation} un piegādi ${OPS_IDS.delivery}. Sensitīvās vērtības bija maskētas.`,
              ),
            },
            {
              time: o.at.now,
              who: STAFF.support,
              what: x(
                "Asked to unmask the recipient's answer. Refused: the access does not include unmasking.",
                'Запросил раскрытие ответа получателя. Отказано: доступ не включает раскрытие.',
                'Lūdza atklāt saņēmēja atbildi. Atteikts: piekļuve neietver atklāšanu.',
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
      acts: { back: x('Back to support access', 'К доступу поддержки', 'Atpakaļ pie piekļuves') },
    }),
  };
  return states[state]?.();
};

// D06-SUPPORT-SESSION: the support person inside the organization, for as long as its grant lasts.
const session: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const o = ops(locale);
  const t = words(locale);
  const plain = o.platform('cloud', STAFF.support);
  const frame: Frame = {
    ...plain,
    banner: {
      kind: 'notice',
      title: x(`Support session in ${ORG.name}`, `Сеанс поддержки в организации ${ORG.name}`, `Atbalsta sesija organizācijā ${ORG.name}`),
      text: x(
        `Ends on ${o.at.accessEnds}. You read masked data only, and every view is recorded for the organization.`,
        `Закончится ${o.at.accessEnds}. Вы читаете только маскированные данные, и каждый просмотр записывается для организации.`,
        `Beigsies ${o.at.accessEnds}. Jūs lasāt tikai maskētus datus, un katrs skatījums tiek reģistrēts organizācijai.`,
      ),
    },
  };
  const back: Link[] = [{ text: t.toCase, href: at(locale, 'D06-SUPPORT-CASE/support-view'), kind: 'quiet' }];
  const hidden = (text: string): Cell => ({ text, withheld: true });
  const states: Record<string, () => AppSpec> = {
    active: () => ({
      title: x(`${ORG.name}, as support sees it`, `${ORG.name} глазами поддержки`, `${ORG.name} atbalsta skatījumā`),
      lead: x(
        `${STAFF.admin} admitted you for case ${OPS_IDS.case}. You read the Test environment and change nothing.`,
        `${STAFF.admin} допустила вас по обращению ${OPS_IDS.case}. Вы читаете среду «Тест» и ничего не меняете.`,
        `${STAFF.admin} jūs pielaida pieteikuma ${OPS_IDS.case} dēļ. Jūs lasāt vidi «Tests» un neko nemaināt.`,
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Organization', 'Организация', 'Organizācija'), ORG.name],
            [x('Environment', 'Среда', 'Vide'), t.test],
            [t.grantedBy, `${STAFF.admin}, ${o.at.caseOpened}`],
            [t.reasonLabel, t.forCase],
            [t.ends, o.at.accessEnds],
          ],
        },
        {
          kind: 'pairs',
          sides: [
            {
              title: x('You can open', 'Вы можете открыть', 'Jūs varat atvērt'),
              rows: [
                [x('Operations queue', 'Очередь операций', 'Operāciju rinda'), t.masked],
                [x('One operation and its deliveries', 'Операция и её доставки', 'Operācija un tās piegādes'), t.masked],
                [x('Answers of event recipients', 'Ответы получателей событий', 'Notikumu saņēmēju atbildes'), x('Status and time only', 'Только статус и время', 'Tikai statuss un laiks')],
              ],
            },
            {
              title: x('You never see', 'Вы никогда не видите', 'Jūs nekad neredzat'),
              rows: [
                [t.sensitive, hidden(x('Masked, cannot be unmasked', 'Маскированы, раскрыть нельзя', 'Maskēti, atklāt nevar'))],
                [t.payloads, hidden(t.never)],
                [t.secrets, hidden(t.never)],
                [t.live, hidden(t.notGranted)],
              ],
            },
          ],
        },
      ],
      acts: { queue: x('Open the queue', 'Открыть очередь', 'Atvērt rindu') },
    }),
    ended: () => ({
      title: x('The support session is closed', 'Сеанс поддержки закрыт', 'Atbalsta sesija ir slēgta'),
      lead: x(
        `The access to ${ORG.name} has ended, so this session was closed. Nothing of the organization is shown.`,
        `Доступ к организации ${ORG.name} закончился, поэтому сеанс закрыт. Данные организации не показываются.`,
        `Piekļuve organizācijai ${ORG.name} ir beigusies, tāpēc sesija ir slēgta. Organizācijas dati netiek rādīti.`,
      ),
      frame: plain,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Ended', 'Закончился', 'Beidzās'), o.at.accessEnds],
            [x('Why', 'Почему', 'Kāpēc'), x('The term set by the organization ran out', 'Истёк срок, заданный организацией', 'Beidzās organizācijas noteiktais termiņš')],
            [x('Your views', 'Ваши просмотры', 'Jūsu skatījumi'), x('Stay in the audit log of the organization', 'Остаются в журнале аудита организации', 'Paliek organizācijas audita žurnālā')],
            [
              x('To come back', 'Чтобы вернуться', 'Lai atgrieztos'),
              x(
                'The organization grants a new access. Support cannot extend one',
                'Организация выдаёт новый доступ. Поддержка продлить его не может',
                'Organizācija piešķir jaunu piekļuvi. Atbalsts to pagarināt nevar',
              ),
            ],
          ],
        },
      ],
      extra: back,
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
            [x('Address', 'Адрес', 'Adrese'), { text: w.path, code: true }],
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
      extra: back,
    }),
  };
  return states[state]?.();
};

// D06-SUPPORT-CASE: a person asks for help in text. No call, no voice code, no QR code and no sound is ever required.
const cases: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const o = ops(locale);
  const t = words(locale);
  const d = when(locale);
  const frame: Frame = { signed: true, user: STAFF.admin };
  const st = {
    received: x('Received', 'Принято', 'Saņemts'),
    assigned: x('Assigned', 'Назначено', 'Piešķirts'),
    awaiting: x('Waiting for you', 'Ждёт вашего ответа', 'Gaida jūsu atbildi'),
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
    afterAnswer: x('One working day after your answer', 'Один рабочий день после вашего ответа', 'Viena darba diena pēc jūsu atbildes'),
    dialogue: x('Open the dialogue', 'Открыть переписку', 'Atvērt saraksti'),
    newCase: x('Write a new case', 'Написать новое обращение', 'Rakstīt jaunu pieteikumu'),
  };
  const id: Cell = { text: OPS_IDS.case, code: true };
  const fromMara = x(`${STAFF.admin}. Delivered to support`, `${STAFF.admin}. Доставлено поддержке`, `${STAFF.admin}. Piegādāts atbalstam`);
  const fromJonas = x(`${t.jonas}. Delivered by email`, `${t.jonas}. Доставлено по почте`, `${t.jonas}. Piegādāts pa e-pastu`);
  const asked = x(
    `Our ERP did not get the receipt of operation ${IDS.operation}. The ERP answers 200, yet the receipt stays undelivered.`,
    `Наша ERP не получила квитанцию операции ${IDS.operation}. ERP отвечает 200, но квитанция остаётся недоставленной.`,
    `Mūsu ERP nesaņēma operācijas ${IDS.operation} kvīti. ERP atbild ar 200, taču kvīts joprojām nav piegādāta.`,
  );
  // The dialogue so far, oldest first.
  const talk = [
    { time: o.at.caseOpened, who: fromMara, what: asked },
    {
      time: d.earlier,
      who: fromJonas,
      what: x(
        'The receipt reached your ERP, and the ERP answered 200 without the acknowledgement PactLatch waits for. So the receipt is kept as undelivered, and nothing was lost. Does your ERP send the ACK with the digest of the receipt?',
        'Квитанция дошла до вашей ERP, но ERP ответила 200 без подтверждения, которого ждёт PactLatch. Поэтому квитанция числится недоставленной, и ничего не потеряно. Отправляет ли ваша ERP ACK с дайджестом квитанции?',
        'Kvīts sasniedza jūsu ERP, taču ERP atbildēja ar 200 bez apstiprinājuma, ko gaida PactLatch. Tāpēc kvīts skaitās nepiegādāta, un nekas nav zaudēts. Vai jūsu ERP sūta ACK ar kvīts jaucējvērtību?',
      ),
    },
    {
      time: o.at.reconciled,
      who: fromMara,
      what: x(
        `It does not. ${STAFF.developer} is adding the ACK now.`,
        `Нет, не отправляет. ${STAFF.developer} сейчас добавляет ACK.`,
        `Nē, nesūta. ${STAFF.developer} pašlaik pievieno ACK.`,
      ),
    },
    {
      time: o.at.now,
      who: fromJonas,
      what: x(
        'When the ERP acknowledges, choose "Resend the receipt" in the queue of undelivered receipts. The same receipt goes out with the same event ID, and the order is not run again.',
        'Когда ERP начнёт подтверждать, выберите «Отправить квитанцию повторно» в очереди недоставленных квитанций. Уйдёт та же квитанция с тем же идентификатором события, и заказ повторно не выполняется.',
        'Kad ERP sāks apstiprināt, nepiegādāto kvīšu rindā izvēlieties «Sūtīt kvīti atkārtoti». Tiks nosūtīta tā pati kvīts ar to pašu notikuma ID, un pasūtījums netiek izpildīts vēlreiz.',
      ),
    },
  ];
  const solved = {
    time: t.resolvedAt,
    who: fromJonas,
    what: x(
      'Your ERP now acknowledges with a matching digest, and the receipt was resent with the same event ID. The order was not run again. I am marking the case as resolved.',
      'Теперь ваша ERP подтверждает получение с совпадающим дайджестом, и квитанция отправлена повторно с тем же идентификатором события. Заказ повторно не выполнялся. Отмечаю обращение как решённое.',
      'Tagad jūsu ERP apstiprina saņemšanu ar atbilstošu jaucējvērtību, un kvīts ir nosūtīta atkārtoti ar to pašu notikuma ID. Pasūtījums netika izpildīts vēlreiz. Atzīmēju pieteikumu kā atrisinātu.',
    ),
  };
  const states: Record<string, () => AppSpec> = {
    compose: () => ({
      title: x('Write to support', 'Написать в поддержку', 'Rakstīt atbalstam'),
      lead: x(
        'Everything happens in text, here and by email. A call is never required.',
        'Всё решается текстом: здесь и по почте. Звонить не придётся.',
        'Viss notiek rakstiski: šeit un e-pastā. Zvanīt nevajadzēs.',
      ),
      frame,
      blocks: [
        {
          kind: 'form',
          action: w.to('send'),
          submit: x('Send the case', 'Отправить обращение', 'Nosūtīt pieteikumu'),
          note: x(
            'Cloud support answers in text. On a self-hosted installation the case goes to its own operator.',
            'Поддержка облака отвечает текстом. В своей установке обращение получает её собственный оператор.',
            'Mākoņa atbalsts atbild rakstiski. Pašu instalācijā pieteikumu saņem tās operators.',
          ),
          fields: [
            { name: 'reason', label: x('Reason', 'Причина обращения', 'Pieteikuma iemesls'), value: t.reason, required: true },
            {
              name: 'details',
              label: x('What happened', 'Что произошло', 'Kas notika'),
              area: true,
              value: asked,
              hint: x(
                'Do not paste secrets or payloads. Diagnostics are added separately, and only if you release them.',
                'Не вставляйте секреты и содержимое запросов. Диагностика добавляется отдельно и только с вашего разрешения.',
                'Neielīmējiet noslēpumus un pieprasījumu saturu. Diagnostiku pievieno atsevišķi un tikai ar jūsu atļauju.',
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
                ['email', x('By email and in the cabinet', 'По почте и в кабинете', 'Pa e-pastu un kabinetā'), MAIL],
                [
                  'cabinet',
                  x('In the cabinet only', 'Только в кабинете', 'Tikai kabinetā'),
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
      ],
      acts: { 'preview-diagnostics': { text: x('Preview the diagnostics', 'Просмотреть диагностику', 'Skatīt diagnostiku'), kind: 'plain' } },
      extra: [
        { text: x('Your cases', 'Ваши обращения', 'Jūsu pieteikumi'), href: w.state('list'), kind: 'quiet' },
        { text: x('A reply that did not arrive', 'Ответ, который не дошёл', 'Atbilde, kas nepienāca'), href: w.state('reply-undelivered'), kind: 'quiet' },
        { text: x('What support sees', 'Что видит поддержка', 'Ko redz atbalsts'), href: w.state('support-view'), kind: 'quiet' },
      ],
    }),
    diagnostics: () => {
      const choice: [string, string][] = [
        ['send', x('Send', 'Отправить', 'Sūtīt')],
        ['omit', x('Leave out', 'Не отправлять', 'Nesūtīt')],
      ];
      const field = (name: string, label: string, sent: string, value = 'send'): Field => ({
        name,
        label,
        value,
        options: choice,
        hint: x(`Sent as: ${sent}`, `Уйдёт как: ${sent}`, `Tiks nosūtīts kā: ${sent}`),
      });
      return {
        title: x('Preview of the diagnostics', 'Предпросмотр диагностики', 'Diagnostikas priekšskatījums'),
        lead: x(
          'These fields would go to support with your case, masked as shown. Leave out any of them: the case is sent either way.',
          'Эти поля уйдут в поддержку вместе с обращением в таком маскированном виде. Любое можно не отправлять: обращение уйдёт в любом случае.',
          'Šie lauki nonāks atbalstā kopā ar pieteikumu, maskēti tā, kā parādīts. Jebkuru var nesūtīt: pieteikums tiks nosūtīts jebkurā gadījumā.',
        ),
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [t.ends, { text: o.at.accessEnds, note: x('Then the packet is deleted', 'После этого пакет удаляется', 'Pēc tam pakete tiek dzēsta') }],
              [t.payloads, { text: n.notInPacket, withheld: true }],
              [t.secrets, { text: n.notInPacket, withheld: true }],
            ],
          },
          {
            kind: 'form',
            action: w.to('send'),
            submit: x('Send with diagnostics', 'Отправить с диагностикой', 'Nosūtīt ar diagnostiku'),
            cancel: { text: t.toCase, href: w.state('compose'), kind: 'quiet' },
            fields: [
              field('operation', n.operation, IDS.operation),
              field('delivery', n.delivery, `${OPS_IDS.delivery}, ${OPS_IDS.event}`),
              field('recipient', n.recipient, MASKED.url),
              field('answer', n.answer, x(`${n.noAck}, no body`, `${n.noAck}, без тела ответа`, `${n.noAck}, bez atbildes satura`)),
              field('trace', n.trace, TRACE),
              field('email', n.email, MASKED.mail, 'omit'),
              {
                name: 'consent',
                label: x('Consent', 'Согласие', 'Piekrišana'),
                required: true,
                choices: [
                  [
                    'yes',
                    x(
                      `I release the chosen fields to PactLatch support until ${o.at.accessEnds}`,
                      `Я передаю выбранные поля поддержке PactLatch до ${o.at.accessEnds}`,
                      `Es nododu izvēlētos laukus PactLatch atbalstam; piekļuve beidzas ${o.at.accessEnds}`,
                    ),
                    x(
                      'Support sees these fields and nothing else. Every view is recorded, and you can end the access earlier.',
                      'Поддержка видит эти поля и больше ничего. Каждый просмотр записывается, и доступ можно закрыть раньше.',
                      'Atbalsts redz šos laukus un neko citu. Katrs skatījums tiek reģistrēts, un piekļuvi var izbeigt agrāk.',
                    ),
                  ],
                ],
              },
            ],
          },
        ],
      };
    },
    received: () => ({
      title: x('The case is received', 'Обращение принято', 'Pieteikums ir saņemts'),
      lead: x(
        `Your case has the number ${OPS_IDS.case}. A reply in text is due by ${o.at.caseDue}.`,
        `Обращению присвоен номер ${OPS_IDS.case}. Текстовый ответ ожидается до ${o.at.caseDue}.`,
        `Pieteikumam piešķirts numurs ${OPS_IDS.case}. Rakstiskas atbildes termiņš: ${o.at.caseDue}.`,
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.number, id],
            [t.state, { text: st.received, tone: 'open' }],
            [
              t.owner,
              x(
                'Cloud support. A named person takes the case next',
                'Поддержка облака. Дальше обращение возьмёт конкретный человек',
                'Mākoņa atbalsts. Tālāk pieteikumu pārņems konkrēts cilvēks',
              ),
            ],
            [t.due, { text: o.at.caseDue, note: n.target }],
            [t.reasonLabel, t.reason],
            [n.priority, n.ordinary],
            [n.diagnostics, { text: x('Released, masked', 'Передана, маскирована', 'Nodota, maskēta'), note: `${t.ends}: ${o.at.accessEnds}` }],
            [
              x('How you are told', 'Как вам сообщат', 'Kā jums paziņos'),
              x('By email and in the cabinet. No call is needed', 'По почте и в кабинете. Звонок не нужен', 'Pa e-pastu un kabinetā. Zvans nav vajadzīgs'),
            ],
          ],
        },
      ],
      events: { assigned: x('A support person took the case', 'Сотрудник поддержки взял обращение', 'Atbalsta darbinieks pārņēma pieteikumu') },
    }),
    assigned: () => {
      const released = x('Released', 'Передано', 'Nodots');
      return {
        title: x('Support took your case', 'Поддержка взяла обращение', 'Atbalsts pārņēma pieteikumu'),
        lead: x(
          `${STAFF.support} of cloud support owns case ${OPS_IDS.case} now. He sees only what you released.`,
          `Обращение ${OPS_IDS.case} теперь ведёт ${STAFF.support} из поддержки облака. Он видит только то, что вы передали.`,
          `Pieteikumu ${OPS_IDS.case} tagad ved ${STAFF.support} no mākoņa atbalsta. Viņš redz tikai to, ko jūs nodevāt.`,
        ),
        marks: [
          [t.state, { text: st.assigned, tone: 'lit' }],
          [t.due, o.at.caseDue],
          [t.ends, o.at.accessEnds],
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
              { name: x('Anything else of the organization', 'Всё остальное в организации', 'Viss pārējais organizācijā'), said: x('Not visible', 'Не видно', 'Nav redzams'), refused: true },
            ],
          },
        ],
        acts: { thread: n.dialogue },
      };
    },
    thread: () => ({
      title: x('The dialogue of the case', 'Переписка по обращению', 'Pieteikuma sarakste'),
      lead: x(
        `${OPS_IDS.case}: ${t.reason}. Each message says who wrote it and whether it reached the other side.`,
        `${OPS_IDS.case}: ${t.reason}. У каждого сообщения указано, кто его написал и дошло ли оно.`,
        `${OPS_IDS.case}: ${t.reason}. Pie katras ziņas ir norādīts, kas to rakstīja un vai tā sasniedza otru pusi.`,
      ),
      marks: [
        [t.state, { text: st.assigned, tone: 'lit' }],
        [t.owner, STAFF.support],
        [t.due, o.at.caseDue],
      ],
      frame,
      blocks: [
        { kind: 'history', items: talk },
        {
          kind: 'form',
          action: w.state('thread'),
          submit: x('Send the reply', 'Отправить ответ', 'Nosūtīt atbildi'),
          note: x('Text only. No call is needed to go on.', 'Только текст. Чтобы продолжить, звонить не нужно.', 'Tikai teksts. Lai turpinātu, zvanīt nevajag.'),
          fields: [{ name: 'reply', label: x('Your reply', 'Ваш ответ', 'Jūsu atbilde'), area: true, required: true }],
        },
      ],
      acts: {
        diagnostics: { text: x('Review the diagnostics', 'Проверить диагностику', 'Pārskatīt diagnostiku'), kind: 'plain' },
        back: { text: x('Back to your cases', 'К вашим обращениям', 'Atpakaļ pie pieteikumiem'), kind: 'quiet' },
      },
    }),
    'awaiting-customer': () => ({
      title: x('Support waits for your answer', 'Поддержка ждёт вашего ответа', 'Atbalsts gaida jūsu atbildi'),
      lead: x(
        `${STAFF.support} asked a question in case ${OPS_IDS.case}. The case stays open while it waits for you.`,
        `${STAFF.support} задал вопрос по обращению ${OPS_IDS.case}. Пока оно ждёт вас, обращение остаётся открытым.`,
        `${STAFF.support} uzdeva jautājumu pieteikumā ${OPS_IDS.case}. Kamēr tas gaida jūs, pieteikums paliek atvērts.`,
      ),
      marks: [
        [t.state, { text: st.awaiting, tone: 'alert' }],
        [t.owner, STAFF.support],
        [t.due, n.afterAnswer],
      ],
      frame,
      blocks: [{ kind: 'history', items: talk.slice(1, 2) }],
      acts: { reply: x('Reply in the case', 'Ответить в обращении', 'Atbildēt pieteikumā') },
    }),
    'reply-undelivered': () => ({
      title: x('A reply did not reach you', 'Ответ до вас не дошёл', 'Atbilde jūs nesasniedza'),
      lead: x(
        `Your mail server refused the email with a reply to case ${OPS_IDS.case}. The reply itself is in the case, and nothing was lost.`,
        `Ваш почтовый сервер отклонил письмо с ответом по обращению ${OPS_IDS.case}. Сам ответ лежит в обращении, и ничего не потеряно.`,
        `Jūsu pasta serveris noraidīja vēstuli ar atbildi pieteikumā ${OPS_IDS.case}. Pati atbilde ir pieteikumā, un nekas nav zaudēts.`,
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Reply from', 'Ответ от', 'Atbildi rakstīja'), `${t.jonas}, ${d.earlier}`],
            [x('Email to', 'Письмо на адрес', 'Vēstule uz adresi'), { text: MASKED.mail, code: true }],
            [x('Delivery by email', 'Доставка по почте', 'Piegāde pa e-pastu'), { text: x('Refused by the mail server', 'Отклонено почтовым сервером', 'Pasta serveris noraidīja'), tone: 'alert' }],
            [x('Sent again', 'Повторная отправка', 'Atkārtota sūtīšana'), x('No: the refusal is permanent', 'Нет: отказ постоянный', 'Nē: atteikums ir pastāvīgs')],
            [x('The reply', 'Ответ', 'Atbilde'), { text: x('Kept in the case', 'Хранится в обращении', 'Glabājas pieteikumā'), tone: 'held' }],
            [
              x('How you are told now', 'Как вам сообщают теперь', 'Kā jums paziņo tagad'),
              x(
                'In the cabinet: a notice for each new reply, with no email and no call',
                'В кабинете: уведомление о каждом новом ответе, без писем и звонков',
                'Kabinetā: paziņojums par katru jaunu atbildi, bez vēstulēm un zvaniem',
              ),
            ],
          ],
        },
      ],
      acts: { open: x('Read the reply', 'Прочитать ответ', 'Lasīt atbildi') },
    }),
    resolved: () => ({
      title: x('The case is resolved', 'Обращение решено', 'Pieteikums ir atrisināts'),
      lead: x(
        `${STAFF.support} marked case ${OPS_IDS.case} as resolved with the reply below. If it is not, reopen it in text.`,
        `${STAFF.support} отметил обращение ${OPS_IDS.case} как решённое ответом ниже. Если это не так, откройте его снова текстом.`,
        `${STAFF.support} atzīmēja pieteikumu ${OPS_IDS.case} kā atrisinātu ar zemāk redzamo atbildi. Ja tā nav, atveriet to no jauna rakstiski.`,
      ),
      marks: [
        [t.state, { text: st.resolved, tone: 'held' }],
        [t.owner, STAFF.support],
      ],
      frame,
      blocks: [{ kind: 'history', items: [solved] }],
      acts: { reopen: x('Reopen the case', 'Открыть обращение снова', 'Atvērt no jauna') },
    }),
    reopened: () => ({
      title: x('The case is open again', 'Обращение снова открыто', 'Pieteikums atkal ir atvērts'),
      lead: x(
        'One message in text reopened it. No call, no voice code and no phone were needed.',
        'Его снова открыло одно текстовое сообщение. Не понадобились ни звонок, ни голосовой код, ни телефон.',
        'To no jauna atvēra viena rakstiska ziņa. Nebija vajadzīgs ne zvans, ne balss kods, ne tālrunis.',
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.number, { text: OPS_IDS.case, code: true, note: x('The same number', 'Тот же номер', 'Tas pats numurs') }],
            [t.state, { text: st.reopened, tone: 'lit' }],
            [x('Dialogue', 'Переписка', 'Sarakste'), x('The same thread, with every earlier message', 'Та же переписка, со всеми прежними сообщениями', 'Tā pati sarakste ar visām iepriekšējām ziņām')],
            [
              x('Your message', 'Ваше сообщение', 'Jūsu ziņa'),
              x('The receipt of a second operation is still not delivered.', 'Квитанция ещё одной операции по-прежнему не доставлена.', 'Vēl vienas operācijas kvīts joprojām nav piegādāta.'),
            ],
            [t.owner, t.jonas],
            [t.due, { text: x('One working day after your message', 'Один рабочий день после вашего сообщения', 'Viena darba diena pēc jūsu ziņas'), note: n.target }],
          ],
        },
      ],
      extra: [{ text: n.dialogue, href: w.state('thread'), kind: 'quiet' }],
    }),
    closed: () => ({
      title: x('The case is closed', 'Обращение закрыто', 'Pieteikums ir slēgts'),
      lead: x(
        'Nothing more is expected from you. The diagnostics and then the case are deleted on the dates below, and you can delete both now.',
        'От вас больше ничего не требуется. Диагностика, а затем и обращение удаляются в указанные ниже сроки; удалить их можно и сейчас.',
        'No jums vairs nekas netiek gaidīts. Diagnostika un pēc tam pieteikums tiek dzēsti zemāk norādītajos datumos; abus var dzēst arī tagad.',
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.number, id],
            [t.state, { text: st.closed, tone: 'over' }],
            [x('Closed', 'Закрыто', 'Slēgts'), t.closedOn],
            [
              x('Diagnostics are deleted', 'Диагностика удаляется', 'Diagnostika tiek dzēsta'),
              { text: o.at.accessEnds, note: x('7 days after you released them', 'Через 7 дней после передачи', '7 dienas pēc nodošanas') },
            ],
            [
              x('The case is deleted', 'Обращение удаляется', 'Pieteikums tiek dzēsts'),
              { text: t.caseGone, note: x('90 days after closing', 'Через 90 дней после закрытия', '90 dienas pēc slēgšanas') },
            ],
            [x('What stays after that', 'Что остаётся после этого', 'Kas paliek pēc tam'), x('The number and the dates', 'Номер и даты', 'Numurs un datumi')],
          ],
        },
      ],
      acts: { delete: { text: x('Delete the case now', 'Удалить обращение сейчас', 'Dzēst pieteikumu tagad'), kind: 'ink' } },
    }),
    deleted: () => {
      const gone: Cell = { text: x('Deleted', 'Удалено', 'Dzēsts'), tone: 'over' };
      return {
        title: x('The case is deleted', 'Обращение удалено', 'Pieteikums ir dzēsts'),
        lead: x(
          'You asked for it, and the messages and the diagnostics are gone. Only the number and the dates remain.',
          'Вы об этом попросили, и сообщений и диагностики больше нет. Остались только номер и даты.',
          'Jūs to lūdzāt, un ziņu un diagnostikas vairs nav. Palikuši tikai numurs un datumi.',
        ),
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [t.number, id],
              [x('Opened', 'Открыто', 'Atvērts'), o.at.caseOpened],
              [x('Closed', 'Закрыто', 'Slēgts'), t.closedOn],
              [x('Deleted', 'Удалено', 'Dzēsts'), { text: t.closedOn, note: x('On your request', 'По вашему запросу', 'Pēc jūsu lūguma') }],
              [x('Messages', 'Сообщения', 'Ziņas'), gone],
              [n.diagnostics, gone],
              [x('Access of support', 'Доступ поддержки', 'Atbalsta piekļuve'), { text: x('Ended', 'Закрыт', 'Izbeigta'), tone: 'over' }],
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
        lead: x('Every case you opened. Each is answered in text.', 'Все обращения, которые вы открывали. На каждое отвечают текстом.', 'Visi jūsu atvērtie pieteikumi. Uz katru atbild rakstiski.'),
        frame,
        actsAt: 'head',
        acts: { new: n.newCase },
        blocks: [
          {
            kind: 'table',
            caption: x('Your cases, newest first', 'Ваши обращения, сначала новые', 'Jūsu pieteikumi, jaunākie vispirms'),
            head: [t.number, t.reasonLabel, t.state, t.due],
            rows: [
              { cells: [{ text: OPS_IDS.case, href: open }, t.reason, { text: st.assigned, tone: 'lit' }, o.at.caseDue] },
              {
                cells: [
                  { text: CASES.waiting, href: open },
                  x('Sign-in through our identity provider fails in Test', 'Вход через нашего поставщика идентификации не работает в среде «Тест»', 'Pierakstīšanās caur mūsu identitātes nodrošinātāju neizdodas vidē «Tests»'),
                  { text: st.awaiting, tone: 'alert' },
                  n.afterAnswer,
                ],
              },
              {
                cells: [
                  { text: CASES.closed, href: open },
                  x('How long exports are kept', 'Сколько хранятся выгрузки', 'Cik ilgi glabājas eksporti'),
                  { text: st.closed, tone: 'over' },
                  x('None: the case is closed', 'Нет: обращение закрыто', 'Nav: pieteikums ir slēgts'),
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
          `${STAFF.admin} of ${ORG.name} released these fields for the case. You see nothing else, and each view is recorded.`,
          `${STAFF.admin} из ${ORG.name} передала эти поля по обращению. Больше вы ничего не видите, и каждый просмотр записывается.`,
          `${STAFF.admin} no ${ORG.name} nodeva šos laukus pieteikumam. Neko citu jūs neredzat, un katrs skatījums tiek reģistrēts.`,
        ),
        marks: [
          [t.ends, o.at.accessEnds],
          [t.due, o.at.caseDue],
        ],
        frame: o.platform('cloud', STAFF.support),
        blocks: [
          {
            kind: 'table',
            caption: x(`Fields released for case ${OPS_IDS.case}`, `Поля, переданные по обращению ${OPS_IDS.case}`, `Pieteikumam ${OPS_IDS.case} nodotie lauki`),
            head: [x('Field', 'Поле', 'Lauks'), x('What you see', 'Что вы видите', 'Ko jūs redzat')],
            rows: [
              { cells: [n.operation, { text: IDS.operation, code: true }] },
              { cells: [n.delivery, { text: `${OPS_IDS.delivery}, ${OPS_IDS.event}`, code: true }] },
              { cells: [n.recipient, { text: MASKED.url, code: true, note: t.masked }] },
              { cells: [n.answer, n.noAck] },
              { cells: [n.trace, { text: TRACE, code: true }] },
              { cells: [x("The customer's email", 'Почта клиента', 'Klienta e-pasts'), hidden(x('Left out by the customer', 'Клиент не отправил', 'Klients nenosūtīja'))] },
              { cells: [t.payloads, hidden(n.notInPacket)] },
              { cells: [x('Everything else of the organization', 'Всё остальное в организации', 'Viss pārējais organizācijā'), hidden(x('No access', 'Нет доступа', 'Nav piekļuves'))] },
            ],
          },
          { kind: 'head', text: x('Recorded views', 'Записанные просмотры', 'Reģistrētie skatījumi') },
          {
            kind: 'history',
            items: [
              { time: d.earlier, who: STAFF.support, what: x('Opened the released fields.', 'Открыл переданные поля.', 'Atvēra nodotos laukus.') },
              { time: o.at.now, who: STAFF.support, what: x('Opened the released fields again.', 'Снова открыл переданные поля.', 'Vēlreiz atvēra nodotos laukus.') },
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
        acts: { thread: n.dialogue },
      };
    },
  };
  return states[state]?.();
};

// What the two cloud screens share: the states of an organization in words and the numbers in the reader's notation.
const cloud = (locale: Locale) => {
  const x = say3(locale);
  const text: Record<Org['state'], string> = {
    active: x('Active', 'Активна', 'Aktīva'),
    suspended: x('Suspended', 'Приостановлена', 'Apturēta'),
    restricted: x('Restricted', 'Ограничена', 'Ierobežota'),
    'deletion-scheduled': x('Deletion scheduled', 'Удаление назначено', 'Dzēšana ieplānota'),
  };
  const tone = { active: 'lit', suspended: 'alert', restricted: 'alert', 'deletion-scheduled': 'open' } as const;
  return {
    text,
    said: (state: Org['state']): Cell => ({ text: text[state], tone: tone[state] }),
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
  const rows = (count: number) => x(`Rows 1 to ${count} of ${count}`, `Строки 1–${count} из ${count}`, `Rindas 1.–${count}. no ${count}`);
  const table = (shown: number, open?: string): Block => ({
    kind: 'table',
    caption: x(
      'Organizations and the commands they used in December 2026, month to date',
      'Организации и использованные ими команды: декабрь 2026, с начала месяца',
      'Organizācijas un to izlietotās komandas: 2026. gada decembris, no mēneša sākuma',
    ),
    head: [x('Organization', 'Организация', 'Organizācija'), t.region, t.state, x('Commands, of the quota', 'Команды, из квоты', 'Komandas, no kvotas'), o.meterHead[3]],
    rows: CLOUD_ORGS.map((org): Row => {
      const [used, limit] = USE[org.slug];
      return {
        cells: [{ text: org.name, href: open }, { text: org.region, code: true }, c.said(org.state), x(`${c.num(used)} of ${c.num(limit)}`, `${c.num(used)} из ${c.num(limit)}`, `${c.num(used)} no ${c.num(limit)}`), o.basis.fact],
        keys: { state: org.state, region: org.region },
      };
    }),
    pager: { label: x('Pages', 'Страницы', 'Lapas'), said: rows(shown) },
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
  const north = CLOUD_ORGS.filter((org) => org.region === OPS_IDS.regionStandby).length;
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title: c.title,
      lead: x(
        `This managed cloud serves ${CLOUD_ORGS.length} organizations. ${idle} of them are not active, and the state says why.`,
        `Это управляемое облако обслуживает ${CLOUD_ORGS.length} организаций. ${idle} из них не активны: состояние говорит почему.`,
        `Šis pārvaldītais mākonis apkalpo ${CLOUD_ORGS.length} organizācijas. ${idle} no tām nav aktīvas: stāvoklis pasaka, kāpēc.`,
      ),
      frame,
      actsAt: 'head',
      acts: {
        create: c.create,
        filter: { text: x('Filter by region', 'Фильтр по региону', 'Filtrēt pēc reģiona'), kind: 'quiet' },
        abuse: { text: x('Abuse reports', 'Жалобы на злоупотребления', 'Sūdzības par ļaunprātību'), kind: 'plain' },
      },
      blocks: [filter({ text: clearText, href: w.state('list') }), table(CLOUD_ORGS.length, w.to('open')), o.demo],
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
          cancel: { text: t.cancel, href: w.state('list'), kind: 'quiet' },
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
    }),
    filtered: () => {
      const clear = w.link('clear', clearText);
      return {
        title: c.title,
        lead: x(
          `Only the organizations stored in ${OPS_IDS.regionStandby} are shown. The filter is kept in the address of the page.`,
          `Показаны только организации, чьи данные хранятся в регионе ${OPS_IDS.regionStandby}. Фильтр сохраняется в адресе страницы.`,
          `Rādītas tikai organizācijas, kuru dati glabājas reģionā ${OPS_IDS.regionStandby}. Filtrs saglabājas lapas adresē.`,
        ),
        frame,
        blocks: [filter(clear, OPS_IDS.regionStandby), table(north), o.demo],
      };
    },
    'self-host': () => ({
      title: x('No organizations area here', 'Здесь нет раздела организаций', 'Šeit nav organizāciju sadaļas'),
      lead: x(
        'This installation is self-hosted: you run it, and nobody outside manages it. There is no list of customers, no license check and no billing.',
        'Это своя установка: вы запускаете её сами, и никто извне ею не управляет. Здесь нет списка клиентов, проверки лицензии и выставления счетов.',
        'Šī ir pašu instalācija: jūs to darbināt paši, un neviens no ārpuses to nepārvalda. Šeit nav klientu saraksta, licences pārbaudes un norēķinu.',
      ),
      frame: o.platform('self'),
      blocks: [
        {
          kind: 'pairs',
          sides: [
            {
              title: x('In a managed cloud', 'В управляемом облаке', 'Pārvaldītā mākonī'),
              rows: [
                [x('Organizations', 'Организации', 'Organizācijas'), x('Created by the cloud operator', 'Создаёт оператор облака', 'Izveido mākoņa operators')],
                [x('Quotas', 'Квоты', 'Kvotas'), x('Set by the cloud operator', 'Задаёт оператор облака', 'Nosaka mākoņa operators')],
                [x('Suspension and deletion', 'Приостановка и удаление', 'Apturēšana un dzēšana'), x('Decided by the cloud operator', 'Решает оператор облака', 'Lemj mākoņa operators')],
                [x('Support', 'Поддержка', 'Atbalsts'), x('Cloud support, with a temporary grant only', 'Поддержка облака, только по временному доступу', 'Mākoņa atbalsts, tikai ar pagaidu piekļuvi')],
              ],
            },
            {
              title: x('On your installation', 'В вашей установке', 'Jūsu instalācijā'),
              rows: [
                [x('Organizations', 'Организации', 'Organizācijas'), x('You create them in the console', 'Вы создаёте их в консоли', 'Jūs tās izveidojat konsolē')],
                [x('Quotas', 'Квоты', 'Kvotas'), x('You set them yourself', 'Вы задаёте их сами', 'Jūs tās nosakāt paši')],
                [x('License', 'Лицензия', 'Licence'), x('No key, and no check at start or later', 'Ключа нет, проверки нет ни при запуске, ни позже', 'Atslēgas nav, pārbaudes nav ne startējot, ne vēlāk')],
                [x('Billing', 'Счета', 'Norēķini'), x('None', 'Нет', 'Nav')],
                [x('Updates', 'Обновления', 'Atjauninājumi'), x('You choose when', 'Вы сами выбираете время', 'Laiku izvēlaties jūs')],
                [
                  x('Support', 'Поддержка', 'Atbalsts'),
                  x('Your own operator. Nobody outside has access', 'Ваш собственный оператор. Ни у кого извне доступа нет', 'Jūsu pašu operators. Nevienam no ārpuses nav piekļuves'),
                ],
              ],
            },
          ],
        },
      ],
      extra: [
        { text: x('State of the environment', 'Состояние среды', 'Vides stāvoklis'), href: at(locale, 'D06-ENVIRONMENT/status'), kind: 'quiet' },
        { text: x('Cost and limits', 'Стоимость и пределы', 'Izmaksas un robežas'), href: at(locale, 'D06-COST/overview'), kind: 'quiet' },
      ],
    }),
    'abuse-queue': () => {
      const open = w.to('open');
      const about = (name: string) => x(`About ${name}`, `Об организации ${name}`, `Par organizāciju ${name}`);
      const report = (number: string, org: Org, claim: string, evidence: string, age: string, status: Cell): Row => ({ cells: [{ text: number, href: open, note: about(org.name) }, claim, evidence, age, status] });
      return {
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
            head: [x('Report', 'Жалоба', 'Sūdzība'), x('What is claimed', 'Что заявлено', 'Kas tiek apgalvots'), x('Evidence', 'Доказательства', 'Pierādījumi'), x('Age', 'Давность', 'Vecums'), t.state],
            rows: [
              report(
                OPS_IDS.abuse,
                SALTMARSH,
                x(
                  'Mass registrations: one publisher registered 240 agents in an hour',
                  'Массовые регистрации: один издатель зарегистрировал 240 агентов за час',
                  'Masveida reģistrācijas: viens izdevējs stundas laikā reģistrēja 240 aģentus',
                ),
                x('Registration log', 'Журнал регистраций', 'Reģistrāciju žurnāls'),
                x('3 hours', '3 часа', '3 stundas'),
                { text: x('Waits for your decision', 'Ждёт вашего решения', 'Gaida jūsu lēmumu'), tone: 'alert' },
              ),
              report(
                REPORTS.domain,
                NORTHGATE,
                x(
                  'A lost domain: the publisher no longer controls its domain',
                  'Утрата домена: издатель больше не управляет своим доменом',
                  'Zaudēts domēns: izdevējs vairs nepārvalda savu domēnu',
                ),
                x('Domain record, read today', 'Запись домена, прочитана сегодня', 'Domēna ieraksts, nolasīts šodien'),
                x('1 day', '1 день', '1 diena'),
                { text: x('The organization was asked', 'Организации задан вопрос', 'Organizācijai uzdots jautājums'), tone: 'open' },
              ),
              report(
                REPORTS.name,
                MARLOW,
                x(
                  "Impersonation of a publisher: an agent carries another publisher's name",
                  'Присвоение имени издателя: агент носит имя другого издателя',
                  'Izdevēja vārda piesavināšanās: aģents nes cita izdevēja vārdu',
                ),
                x('The two agent names, side by side', 'Два имени агентов рядом', 'Abi aģentu vārdi blakus'),
                x('4 days', '4 дня', '4 dienas'),
                { text: x('Dismissed: not confirmed', 'Отклонена: не подтвердилась', 'Noraidīta: neapstiprinājās'), tone: 'over' },
              ),
              report(
                REPORTS.link,
                BRINDLE,
                x(
                  'A false link: an agent claims a tie that the service denies',
                  'Ложная связь: агент заявляет о связи, которую сервис отрицает',
                  'Nepatiesa saikne: aģents apgalvo saikni, ko pakalpojums noliedz',
                ),
                x('A statement of the service', 'Заявление сервиса', 'Pakalpojuma paziņojums'),
                x('9 days', '9 дней', '9 dienas'),
                { text: x('Closed: the link was removed', 'Закрыта: связь удалена', 'Slēgta: saikne noņemta'), tone: 'over' },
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
            action: w.link('directory', x('Open the directory moderation', 'Открыть модерацию каталога', 'Atvērt kataloga moderāciju')),
          },
          o.demo,
        ],
        extra: [{ text: c.toList, href: w.state('list'), kind: 'quiet' }],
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

// D06-CLOUD-ORG: one organization as the cloud operator manages it. Every state is the same organization, the one the abuse report is about.
const oneOrg: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const o = ops(locale);
  const t = words(locale);
  const c = cloud(locale);
  const d = when(locale);
  const frame = o.platform('cloud');
  const one = SALTMARSH;
  const name = one.name;
  const [used, limit] = USE[one.slug];
  const pct = Math.round((used / limit) * 100);
  const regionMark: [string, Cell] = [t.region, { text: one.region, code: true }];
  const marks = (is: Org['state']): [string, Cell][] => [[t.state, c.said(is)], regionMark];
  const head = {
    title: x('Quotas and region', 'Квоты и регион', 'Kvotas un reģions'),
    crumb: name,
    lead: x(
      `${name} is active and stores its data in ${one.region}. No quota is at its limit.`,
      `Организация ${name} активна, её данные хранятся в регионе ${one.region}. Ни одна квота не достигла предела.`,
      `Organizācija ${name} ir aktīva, un tās dati glabājas reģionā ${one.region}. Neviena kvota nav sasniegusi robežu.`,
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
        ticks: [0.8],
        basis: o.basis.fact,
        note: x(`${pct}% of the monthly quota`, `${pct}% месячной квоты`, `${pct}% no mēneša kvotas`),
      },
      {
        name: x('Stored data', 'Объём данных', 'Datu apjoms'),
        value: `${c.dec(STORED[0])} ${c.gb}`,
        limit: `${c.dec(STORED[1])} ${c.gb}`,
        share: STORED[0] / STORED[1],
        ticks: [0.8],
        basis: o.basis.estimate,
        note: x('Counted once a day: today is an estimate', 'Считается раз в сутки: сегодняшний день оценён', 'Skaita reizi diennaktī: šodiena ir aplēsta'),
      },
      {
        name: x('Concurrent operations', 'Одновременные операции', 'Vienlaicīgas operācijas'),
        value: x(`${PEAK[0]} at the peak today`, `${PEAK[0]} на пике сегодня`, `${PEAK[0]} šodienas maksimumā`),
        limit: String(PEAK[1]),
        share: PEAK[0] / PEAK[1],
        ticks: [0.8],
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
  const works: Cell = { text: x('Works as before', 'Работает как раньше', 'Darbojas kā iepriekš'), tone: 'lit' };
  const right = x('This needs the right cloud.orgs.manage.', 'Нужно право cloud.orgs.manage.', 'Vajadzīgas tiesības cloud.orgs.manage.');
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
  const claim = x(
    `Abuse report ${OPS_IDS.abuse}: one publisher registered 240 agents in an hour`,
    `Жалоба ${OPS_IDS.abuse}: один издатель зарегистрировал 240 агентов за час`,
    `Sūdzība ${OPS_IDS.abuse}: viens izdevējs stundas laikā reģistrēja 240 aģentus`,
  );
  const states: Record<string, () => AppSpec> = {
    active: () => ({
      ...head,
      blocks: [
        quotas,
        {
          kind: 'facts',
          rows: [
            [x('Data', 'Данные', 'Dati'), { text: x('Export the data', 'Выгрузить данные', 'Eksportēt datus'), href: w.to('export') }],
            [x('Safe update', 'Безопасное обновление', 'Drošs atjauninājums'), { text: x('Planned: see the update', 'Запланировано: открыть обновление', 'Ieplānots: atvērt atjauninājumu'), href: w.to('update') }],
          ],
        },
        o.demo,
      ],
      acts: {
        limit: { text: x('Change limits', 'Изменить пределы', 'Mainīt robežas'), kind: 'primary' },
        suspend: { text: x('Suspend', 'Приостановить', 'Apturēt'), kind: 'plain' },
        delete: { text: x('Delete', 'Удалить', 'Dzēst'), kind: 'plain' },
      },
    }),
    limit: () => ({
      title: x('Change limits', 'Изменить пределы', 'Mainīt robežas'),
      crumb: name,
      lead: x(
        `The limits of ${name} by commands, stored data and concurrent operations. The values now in force are filled in.`,
        `Пределы организации ${name}: команды, объём данных и одновременные операции. Подставлены действующие значения.`,
        `Organizācijas ${name} robežas: komandas, datu apjoms un vienlaicīgas operācijas. Ierakstītas spēkā esošās vērtības.`,
      ),
      frame,
      blocks: [
        {
          kind: 'form',
          action: w.to('save'),
          submit: x('Save the limits', 'Сохранить пределы', 'Saglabāt robežas'),
          cancel: { text: t.cancel, href: w.state('active'), kind: 'quiet' },
          note: x(
            'A limit below the present use stops new commands at once. Commitments already accepted are finished, and revoking access and reading results keep working.',
            'Предел ниже текущего использования сразу останавливает новые команды. Уже принятые обязательства доводятся до конца, отзыв доступа и чтение результатов продолжают работать.',
            'Robeža zem pašreizējā izlietojuma uzreiz aptur jaunas komandas. Jau pieņemtās saistības tiek pabeigtas, un piekļuves atsaukšana un rezultātu lasīšana turpina darboties.',
          ),
          fields: [
            {
              name: 'commands',
              label: x('Commands a month', 'Команд в месяц', 'Komandas mēnesī'),
              value: String(limit),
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
            { name: 'reason', label: t.reasonLabel, area: true, required: true, hint: shownToOrg },
          ],
        },
        o.demo,
      ],
    }),
    'suspend-confirm': () => {
      const goes = x('Continues', 'Продолжается', 'Turpinās');
      return {
        ...head,
        blocks: [quotas, o.demo],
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
        },
        acts: {
          suspend: {
            text: x('Suspend', 'Приостановить', 'Apturēt'),
            kind: 'ink',
            says: x(`Writes of ${name} stop now.`, `Запись организации ${name} останавливается сейчас.`, `Organizācijas ${name} rakstīšana apstājas tagad.`),
          },
          cancel: { text: x('Keep it active', 'Оставить активной', 'Atstāt aktīvu'), focus: true, says: t.unchanged },
        },
      };
    },
    suspended: () => ({
      title: x('The organization is suspended', 'Организация приостановлена', 'Organizācija ir apturēta'),
      crumb: name,
      lead: x(
        `${STAFF.cloud} suspended ${name} on ${o.at.now}. Writes are stopped, and everything that only reads keeps working.`,
        `${STAFF.cloud} приостановила организацию ${name} ${o.at.now}. Запись остановлена, а всё, что только читает, продолжает работать.`,
        `${STAFF.cloud} apturēja organizāciju ${name} ${o.at.now}. Rakstīšana ir apturēta, bet viss, kas tikai lasa, turpina darboties.`,
      ),
      marks: marks('suspended'),
      frame,
      blocks: [
        {
          kind: 'parts',
          items: [
            { title: writes, status: { text: x('Stopped', 'Остановлены', 'Apturētas'), tone: 'alert' } },
            { title: readback, status: works },
            { title: delivery, status: works },
            { title: verification, status: works },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Suspended by', 'Кто приостановил', 'Apturēja'), STAFF.cloud],
            [x('When', 'Когда', 'Kad'), o.at.now],
            [
              t.reasonLabel,
              x(
                `Abuse report ${OPS_IDS.abuse}: mass registrations, confirmed by the log`,
                `Жалоба ${OPS_IDS.abuse}: массовые регистрации, подтверждены журналом`,
                `Sūdzība ${OPS_IDS.abuse}: masveida reģistrācijas, ko apstiprina žurnāls`,
              ),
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
        `The archive of ${name} can be downloaded until ${t.exportUntil}. Then the file is deleted, and a new export has to be started.`,
        `Архив организации ${name} можно скачать до ${t.exportUntil}. Потом файл удаляется, и выгрузку нужно начинать заново.`,
        `Organizācijas ${name} arhīva saite beigs darboties ${t.exportUntil}. Pēc tam fails tiek dzēsts, un eksports jāsāk no jauna.`,
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Export', 'Выгрузка', 'Eksports'), { text: OPS_IDS.export, code: true }],
            [x('Ready', 'Готова', 'Gatavs'), o.at.now],
            [x('Link valid until', 'Ссылка действует до', 'Saites termiņš'), t.exportUntil],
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
      acts: { back: toOrg },
    }),
    'delete-confirm': () => ({
      ...head,
      blocks: [quotas, o.demo],
      dialog: {
        title: x(`Delete ${name}?`, `Удалить организацию ${name}?`, `Dzēst organizāciju ${name}?`),
        text: x(
          `The data is deleted after ${d.until}, and until then one action cancels the deletion. ${right}`,
          `Данные удаляются после ${d.until}, а до этого удаление отменяется одним действием. ${right}`,
          `Dati tiek dzēsti, kad beidzas termiņš: ${d.until}. Līdz tam dzēšanu atceļ viena darbība. ${right}`,
        ),
        ends: [
          [writes, x('Stop at once', 'Останавливаются сразу', 'Apstājas uzreiz')],
          [x('Members', 'Участники', 'Dalībnieki'), x('Can read and export until the deletion', 'Могут читать и выгружать данные до удаления', 'Līdz dzēšanai var lasīt un eksportēt')],
          [x('Data of the organization', 'Данные организации', 'Organizācijas dati'), x('Deleted when the term ends', 'Удаляются по истечении срока', 'Tiek dzēsti, termiņam beidzoties')],
          [receipts, x('Stay verifiable offline, without this cloud', 'Остаются проверяемыми офлайн, без этого облака', 'Paliek pārbaudāmas bezsaistē, bez šī mākoņa')],
        ],
        field: { label: x('Name of the organization', 'Название организации', 'Organizācijas nosaukums'), hint: x(`Write it exactly: ${name}`, `Введите точно: ${name}`, `Ierakstiet precīzi: ${name}`) },
      },
      acts: {
        delete: {
          text: x('Delete the organization', 'Удалить организацию', 'Dzēst organizāciju'),
          kind: 'ink',
          says: x(
            `The deletion of ${name} is scheduled. It can be cancelled until ${d.until}.`,
            `Удаление организации ${name} будет назначено. Отменить его можно до ${d.until}.`,
            `Organizācijas ${name} dzēšana tiks ieplānota. Atcelšanas termiņš beidzas ${d.until}.`,
          ),
        },
        cancel: { text: x('Keep the organization', 'Оставить организацию', 'Paturēt organizāciju'), focus: true, says: t.unchanged },
      },
    }),
    'deletion-scheduled': () => ({
      title: x('Deletion is scheduled', 'Удаление назначено', 'Dzēšana ir ieplānota'),
      crumb: name,
      lead: x(
        `${name} will be deleted after ${d.until}. Until then one action cancels the deletion, and nothing is lost.`,
        `Организация ${name} будет удалена после ${d.until}. До этого удаление отменяется одним действием, и ничего не теряется.`,
        `Organizācija ${name} tiks dzēsta, kad beigsies termiņš: ${d.until}. Līdz tam dzēšanu atceļ viena darbība, un nekas netiek zaudēts.`,
      ),
      marks: marks('deletion-scheduled'),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Scheduled by', 'Кто назначил', 'Ieplānoja'), `${STAFF.cloud}, ${o.at.now}`],
            [x('Can be cancelled until', 'Можно отменить до', 'Atcelšanas termiņš'), d.until],
            [
              x('Now', 'Сейчас', 'Tagad'),
              x('Writes are stopped. Members can read and export', 'Запись остановлена. Участники могут читать и выгружать данные', 'Rakstīšana ir apturēta. Dalībnieki var lasīt un eksportēt'),
            ],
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
        `${name} and its data are gone from this cloud. The receipts it issued can still be verified offline, without this cloud.`,
        `Организации ${name} и её данных в этом облаке больше нет. Выданные ею квитанции по-прежнему проверяются офлайн, без этого облака.`,
        `Organizācijas ${name} un tās datu šajā mākonī vairs nav. Tās izsniegtās kvītis joprojām var pārbaudīt bezsaistē, bez šī mākoņa.`,
      ),
      frame,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Deleted', 'Удалена', 'Dzēsta'), d.until],
            [x('Data and members', 'Данные и участники', 'Dati un dalībnieki'), { text: x('Deleted', 'Удалены', 'Dzēsti'), tone: 'over' }],
            [receipts, { text: x('Verifiable offline', 'Проверяются офлайн', 'Pārbaudāmas bezsaistē'), tone: 'held' }],
            [
              x('Backups', 'Резервные копии', 'Rezerves kopijas'),
              x(
                'The copies that still hold it expire within 30 days',
                'Копии, в которых она ещё есть, истекают в течение 30 дней',
                'Kopijas, kurās tā vēl ir, beidzas 30 dienu laikā',
              ),
            ],
            [
              x('What stays here', 'Что остаётся здесь', 'Kas paliek šeit'),
              x('The name, the dates and the audit entry of the deletion', 'Название, даты и запись аудита об удалении', 'Nosaukums, datumi un audita ieraksts par dzēšanu'),
            ],
          ],
        },
      ],
      extra: [{ text: c.toList, href: at(locale, 'D06-CLOUD-ORGS/list'), kind: 'quiet' }],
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
                [x('Not before', 'Не раньше', 'Ne agrāk kā'), o.at.handover],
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
      acts: { back: toOrg },
    }),
    'abuse-report': () => ({
      title: x(`Abuse report ${OPS_IDS.abuse}`, `Жалоба ${OPS_IDS.abuse}`, `Sūdzība ${OPS_IDS.abuse}`),
      crumb: name,
      lead: x(
        `One publisher of ${name} is said to have registered 240 agents in an hour. The log confirms the number, and the organization has answered.`,
        `Утверждается, что один издатель организации ${name} зарегистрировал 240 агентов за час. Журнал подтверждает число, организация ответила.`,
        `Tiek apgalvots, ka viens organizācijas ${name} izdevējs stundas laikā reģistrēja 240 aģentus. Žurnāls skaitu apstiprina, un organizācija ir atbildējusi.`,
      ),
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
      frame,
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('The claim', 'Что заявлено', 'Apgalvojums'),
              status: { text: x('Received 3 hours ago', 'Получена 3 часа назад', 'Saņemta pirms 3 stundām'), tone: 'open' },
              rows: [
                [x('Kind', 'Вид', 'Veids'), x('Mass registrations', 'Массовые регистрации', 'Masveida reģistrācijas')],
                [x('Reporter', 'Заявитель', 'Iesniedzējs'), { text: x('Not disclosed', 'Не раскрывается', 'Netiek atklāts'), withheld: true }],
              ],
            },
            {
              title: x('Evidence', 'Доказательства', 'Pierādījumi'),
              status: { text: x('Attached', 'Приложены', 'Pievienoti'), tone: 'held' },
              rows: [
                [
                  x('Registration log', 'Журнал регистраций', 'Reģistrāciju žurnāls'),
                  x('240 registrations by one publisher within one hour', '240 регистраций одного издателя в течение часа', '240 viena izdevēja reģistrācijas vienas stundas laikā'),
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
      acts: {
        restrict: {
          text: x('Restrict registrations', 'Ограничить регистрации', 'Ierobežot reģistrācijas'),
          says: x(
            'New registrations of this publisher are limited for 7 days. Everything else keeps working, and the organization can appeal.',
            'Новые регистрации этого издателя ограничиваются на 7 дней. Всё остальное продолжает работать, а организация может подать апелляцию.',
            'Šī izdevēja jaunas reģistrācijas tiek ierobežotas uz 7 dienām. Viss pārējais turpina darboties, un organizācija var iesniegt apelāciju.',
          ),
        },
        suspend: {
          text: x('Suspend the organization', 'Приостановить организацию', 'Apturēt organizāciju'),
          says: x(
            'Writes of the whole organization would stop. You are asked again first.',
            'Запись всей организации остановится. Сначала вас спросят ещё раз.',
            'Visas organizācijas rakstīšana apstātos. Vispirms jums pajautās vēlreiz.',
          ),
        },
        dismiss: {
          text: x('Dismiss the report', 'Отклонить жалобу', 'Noraidīt sūdzību'),
          says: x(
            'The report is closed as not confirmed. Nothing is limited, and the reporter is told the outcome.',
            'Жалоба закрывается как неподтверждённая. Ничего не ограничивается, заявителю сообщают итог.',
            'Sūdzība tiek slēgta kā neapstiprināta. Nekas netiek ierobežots, un iesniedzējam paziņo iznākumu.',
          ),
        },
      },
    }),
    restricted: () => {
      const limited: Cell = { text: x('Limited', 'Ограничена', 'Ierobežota'), tone: 'alert' };
      const how = x('How', 'Как', 'Kā');
      return {
        title: x('The organization is restricted', 'Организация ограничена', 'Organizācija ir ierobežota'),
        crumb: name,
        lead: x(
          `Registrations by one publisher of ${name} are limited until ${d.until}. Everything else works, and the organization can appeal.`,
          `Регистрации одного издателя организации ${name} ограничены до ${d.until}. Всё остальное работает, и организация может подать апелляцию.`,
          `Viena organizācijas ${name} izdevēja reģistrācijas ir ierobežotas; ierobežojums beidzas ${d.until}. Viss pārējais darbojas, un organizācija var iesniegt apelāciju.`,
        ),
        marks: marks('restricted'),
        frame,
        blocks: [
          {
            kind: 'parts',
            items: [
              {
                title: x('Registering new agents', 'Регистрация новых агентов', 'Jaunu aģentu reģistrācija'),
                status: limited,
                rows: [
                  [
                    how,
                    x(
                      'Each new registration of this publisher waits for a review',
                      'Каждая новая регистрация этого издателя ждёт проверки',
                      'Katra šī izdevēja jauna reģistrācija gaida pārbaudi',
                    ),
                  ],
                ],
              },
              {
                title: x('Publishing to the directory', 'Публикация в каталоге', 'Publicēšana katalogā'),
                status: limited,
                rows: [[how, x('New listings of this publisher wait for a review', 'Новые карточки этого издателя ждут проверки', 'Šī izdevēja jauni ieraksti gaida pārbaudi')]],
              },
              { title: revoking, status: works },
              { title: x('Reading results and receipts', 'Чтение результатов и квитанций', 'Rezultātu un kvīšu lasīšana'), status: works },
              {
                title: x('Agents and connections that exist', 'Существующие агенты и подключения', 'Esošie aģenti un savienojumi'),
                status: { text: x('Work as before', 'Работают как раньше', 'Darbojas kā iepriekš'), tone: 'lit' },
              },
            ],
          },
          {
            kind: 'facts',
            rows: [
              [t.reasonLabel, claim],
              [x('Restricted by', 'Кто ограничил', 'Ierobežoja'), `${STAFF.cloud}, ${o.at.now}`],
              [x('Ends', 'Заканчивается', 'Beidzas'), { text: d.until, note: x('By itself', 'Само', 'Pats no sevis') }],
              [
                x('Appeal', 'Апелляция', 'Apelācija'),
                x(
                  'The organization appeals in text. Another person decides the appeal',
                  'Организация подаёт апелляцию текстом. Решение по ней принимает другой человек',
                  'Organizācija iesniedz apelāciju rakstiski. Par to lemj cits cilvēks',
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
    noun: ['support access', 'доступ поддержки', 'atbalsta piekļuve'],
    part: ['The record of views', 'журнал просмотров', 'skatījumu žurnāls'],
  },
  'D06-SUPPORT-SESSION': {
    build: session,
    frame: 'console',
    nav: 'support',
    base: 'active',
    noun: ['the support session', 'сеанс поддержки', 'atbalsta sesija'],
    part: ['The record of views', 'журнал просмотров', 'skatījumu žurnāls'],
  },
  'D06-SUPPORT-CASE': {
    build: cases,
    frame: 'gate',
    nav: 'support',
    base: 'compose',
    // The route carries {id}, which the wire fills with the agent's identifier: the case has its own number.
    path: `/support/cases/${OPS_IDS.case}`,
    noun: ['the support case', 'обращение', 'pieteikums'],
    part: ['The diagnostic packet', 'диагностический пакет', 'diagnostikas pakete'],
  },
  'D06-CLOUD-ORGS': {
    build: orgs,
    frame: 'console',
    nav: 'orgs',
    base: 'list',
    noun: ['organizations', 'организации', 'organizācijas'],
    part: ['Quota use', 'использование квот', 'kvotu izlietojums'],
  },
  'D06-CLOUD-ORG': {
    build: oneOrg,
    frame: 'console',
    nav: 'orgs',
    base: 'active',
    noun: ['the organization', 'организация', 'organizācija'],
    part: ['Quota use', 'использование квот', 'kvotu izlietojums'],
  },
};
