// D10: the agent's card, its passport, its instances and versions, the transfer of ownership, publishers and the public card.
// Every name, key, record and moment is fictional.
import { SITES, SITE_IDS, agent, type Locale, type Right, type SiteId } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Link } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import { at } from '../wire';
import { ORG, PEOPLE, when } from './common';

type Rows = [string, Cell | Cell[]][];
const KEY = { laptop: 'SHA256:4f9a…c21e', server: 'SHA256:b07d…e3a9', next: 'SHA256:d3c8…0b6f' };
const BUILD = '2.1 sha256:9c1e…7ab2';
const RECORD = { host: '_pactlatch.fernhill.example', value: 'pactlatch-domain-verification=pl_dv_8c2f4a71', file: 'https://fernhill.example/.well-known/pactlatch-domain.txt' };
const MAIL = 'noor@haddad.example';

const words = (locale: Locale) => {
  const x = say3(locale);
  const right: Record<Right, string> = {
    read: x('read', 'чтение', 'lasīšana'),
    draft: x('draft', 'черновики', 'melnraksti'),
    publish: x('publish', 'публикация', 'publicēšana'),
    search: x('search', 'поиск', 'meklēšana'),
    reserve: x('reserve', 'бронирование', 'rezervēšana'),
    browse: x('browse', 'просмотр', 'pārlūkošana'),
    order: x('order', 'заказы', 'pasūtīšana'),
  };
  const cols = {
    agent: x('Agent', 'Агент', 'Aģents'),
    ownership: x('Ownership', 'Владение', 'Īpašumtiesības'),
    owner: x('Owner', 'Владелец', 'Īpašnieks'),
    publisher: x('Publisher', 'Издатель', 'Izdevējs'),
    version: x('Version', 'Версия', 'Versija'),
    instance: x('Instance', 'Экземпляр', 'Eksemplārs'),
    instances: x('Instances', 'Экземпляры', 'Eksemplāri'),
    connections: x('Connections', 'Подключения', 'Savienojumi'),
    service: x('Service', 'Сервис', 'Pakalpojums'),
    nameThere: x('Name there', 'Имя там', 'Vārds tur'),
    rights: x('Rights', 'Права', 'Tiesības'),
    state: x('State', 'Состояние', 'Stāvoklis'),
    key: x('Key', 'Ключ', 'Atslēga'),
    id: x('Identifier', 'Идентификатор', 'Identifikators'),
    history: x('History', 'История', 'Vēsture'),
    proof: x('Domain proof', 'Подтверждение домена', 'Domēna pierādījums'),
  };
  const working = x('Active', 'Активно', 'Aktīvs');
  return {
    cols,
    right,
    rightsOf: (id: SiteId) => SITES[id].granted.map((each) => right[each]).join(', '),
    laptop: x('Laptop', 'Ноутбук', 'Klēpjdators'),
    server: x('Server', 'Сервер', 'Serveris'),
    test: x('Test environment', 'Тестовая среда', 'Testa vide'),
    active: x('Active', 'Активен', 'Aktīvs'),
    paused: x('Paused', 'Приостановлен', 'Apturēts'),
    revoked: x('Revoked', 'Отозван', 'Atsaukts'),
    none: x('None', 'Нет', 'Nav'),
    kept: x('Kept', 'Сохраняется', 'Saglabājas'),
    unknown: x('Unknown', 'Неизвестен', 'Nezināms'),
    domainOk: x('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'),
    unverified: x('2.1, not verified', '2.1, не проверена', '2.1, nav pārbaudīta'),
    whileConnected: x('While the connection lasts', 'Пока действует подключение', 'Kamēr pastāv savienojums'),
    ownerName: x('Name of the owner', 'Имя владельца', 'Īpašnieka vārds'),
    globalId: x('Global identifier', 'Глобальный идентификатор', 'Globālais identifikators'),
    keysOf: x('Instances and their keys', 'Экземпляры и их ключи', 'Eksemplāri un to atslēgas'),
    does: x('Books travel and drafts forum replies.', 'Бронирует поездки и готовит ответы на форуме.', 'Rezervē ceļojumus un sagatavo foruma atbildes.'),
    dnsTxt: x('DNS TXT record', 'Запись DNS TXT', 'DNS TXT ieraksts'),
    wellKnown: x('File at a well-known address', 'Файл по известному адресу', 'Fails adresē /.well-known/pactlatch-domain.txt'),
    proveDomain: x('Prove a domain', 'Подтвердить домен', 'Pierādīt domēnu'),
    backAtlas: x('Back to Atlas', 'Назад к Atlas', 'Atpakaļ pie Atlas'),
    no: { text: x('Never', 'Никогда', 'Nekad'), withheld: true } as Cell,
    // The three connections as any reader of the cabinet sees them: the service, its own name for Atlas, the state.
    linked: (caption: string): Block => ({
      kind: 'table',
      caption,
      head: [cols.service, cols.nameThere, cols.state],
      rows: SITE_IDS.map((id): { cells: Cell[] } => ({ cells: [SITES[id].name, { text: SITES[id].link, code: true }, { text: working, tone: 'lit' }] })),
    }),
  };
};

const agentCard: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const title = agent.name;
  const lead = x(
    `${PEOPLE.owner} owns Atlas in the test environment. It has access at three services and nowhere else.`,
    `Владелец Atlas — ${PEOPLE.owner}, среда тестовая. Доступ у агента есть в трёх сервисах и больше нигде.`,
    `Atlas īpašnieks ir ${PEOPLE.owner}, vide ir testa. Aģentam ir piekļuve trim pakalpojumiem un nekur citur.`,
  );
  // Five facts that are never one mark: who owns it, who built it, which build, where it runs, where it has access.
  const marks = (instances: Cell, connections: Cell): [string, Cell][] => [
    [t.cols.ownership, { text: x('Confirmed', 'Подтверждено', 'Apstiprinātas'), tone: 'held' }],
    [t.cols.publisher, { text: t.domainOk, tone: 'held' }],
    [t.cols.version, { text: t.unverified, tone: 'open' }],
    [t.cols.instances, instances],
    [t.cols.connections, connections],
  ];
  const running: Cell = { text: x('1 active, 1 paused', '1 активен, 1 приостановлен', '1 aktīvs, 1 apturēts'), tone: 'lit' };
  const live = marks(running, { text: x('3 services', '3 сервиса', '3 pakalpojumi'), tone: 'lit' });
  const by: Cell = { text: d.now, note: PEOPLE.owner };
  const stateRow = x('State', 'Состояние', 'Stāvoklis');
  const consents = x('Rights and consents', 'Права и согласия', 'Tiesības un piekrišanas');
  const body = (links: boolean): Block[] => {
    const parts: Block[] = links
      ? [{ kind: 'acts', links: [w.link('passport', x('Passport', 'Паспорт', 'Pase')), w.link('instances', t.cols.instances), w.link('versions', x('Versions', 'Версии', 'Versijas')), w.link('connections', t.cols.connections)] }]
      : [];
    return [
      {
        kind: 'facts',
        rows: [
          [stateRow, { text: t.active, tone: 'lit' }],
          [t.cols.id, { text: agent.id, code: true, note: x('stays in the registry, no service receives it', 'остаётся в реестре, сервисы его не получают', 'paliek reģistrā, pakalpojumi to nesaņem') }],
          [x('Environment', 'Среда', 'Vide'), t.test],
          [x('Registered', 'Зарегистрирован', 'Reģistrēts'), d.registered],
        ],
      },
      ...parts,
      { kind: 'head', text: t.cols.instances },
      {
        kind: 'table',
        caption: x('2 instances, each with its own key', '2 экземпляра, у каждого свой ключ', '2 eksemplāri, katram sava atslēga'),
        head: [t.cols.instance, t.cols.state, t.cols.key],
        rows: [
          { cells: [t.laptop, { text: t.active, tone: 'lit' }, { text: KEY.laptop, code: true }] },
          { cells: [t.server, { text: t.paused, tone: 'open' }, { text: KEY.server, code: true }] },
        ],
      },
      { kind: 'head', text: t.cols.connections },
      {
        kind: 'table',
        caption: x('3 connections, each under its own name', '3 подключения, каждое под своим именем', '3 savienojumi, katrs ar savu vārdu'),
        head: [t.cols.service, t.cols.nameThere, t.cols.rights, t.cols.state],
        rows: SITE_IDS.map((id): { cells: Cell[] } => {
          const refused = SITES[id].requested.filter((each) => !SITES[id].granted.includes(each)).map((each) => t.right[each]).join(', ');
          return {
            cells: [
              SITES[id].name,
              { text: SITES[id].link, code: true },
              { text: t.rightsOf(id), note: refused ? x(`not granted: ${refused}`, `не выдано: ${refused}`, `nav piešķirts: ${refused}`) : undefined },
              { text: x('Active', 'Активно', 'Aktīvs'), tone: 'lit' },
            ],
          };
        }),
      },
    ];
  };
  const states: Record<string, () => AppSpec> = {
    overview: () => ({
      title,
      lead,
      marks: live,
      blocks: body(true),
      acts: {
        pause: { text: x('Pause Atlas', 'Приостановить Atlas', 'Apturēt Atlas'), kind: 'quiet' },
        revoke: { text: x('Revoke Atlas', 'Отозвать Atlas', 'Atsaukt Atlas'), kind: 'ink' },
      },
    }),
    'no-access': () => ({
      title,
      lead: x(
        'The identity of Atlas is confirmed, and it has no connection yet. A confirmed identity is not permission to read, write or pay anywhere.',
        'Идентичность Atlas подтверждена, подключений пока нет. Подтверждённая идентичность не даёт права где-либо читать, писать или платить.',
        'Atlas identitāte ir apstiprināta, savienojumu vēl nav. Apstiprināta identitāte nedod atļauju kaut kur lasīt, rakstīt vai maksāt.',
      ),
      marks: marks(running, { text: x('No access', 'Доступа нет', 'Piekļuves nav'), tone: 'open' }),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [stateRow, { text: t.active, tone: 'lit' }],
            [x('Access to services', 'Доступ к сервисам', 'Piekļuve pakalpojumiem'), t.none],
            [x('Rights to write or pay', 'Права писать или платить', 'Tiesības rakstīt vai maksāt'), t.none],
            [x('What gives access', 'Что даёт доступ', 'Kas dod piekļuvi'), x('Your consent to one service, for the rights it asks', 'Ваше согласие одному сервису на права, которые он просит', 'Jūsu piekrišana vienam pakalpojumam par tā prasītajām tiesībām')],
          ],
        },
      ],
      acts: { 'choose-service': { text: x('Choose a service', 'Выбрать сервис', 'Izvēlēties pakalpojumu'), kind: 'primary' } },
    }),
    'pause-confirm': () => ({
      title,
      lead,
      marks: live,
      blocks: body(false),
      dialog: {
        title: x('Pause Atlas?', 'Приостановить Atlas?', 'Apturēt Atlas?'),
        text: x(
          'A pause is temporary. Nothing is deleted, and Atlas returns after a re-check.',
          'Пауза временная. Ничего не удаляется, Atlas вернётся после повторной проверки.',
          'Apturēšana ir īslaicīga. Nekas netiek dzēsts, un Atlas atgriežas pēc atkārtotas pārbaudes.',
        ),
        ends: [
          ...SITE_IDS.map((id): [string, string] => [
            SITES[id].name,
            x(`Refuses new actions of ${SITES[id].link} until you resume`, `Не принимает новые действия ${SITES[id].link}, пока вы не возобновите работу`, `Noraida jaunas ${SITES[id].link} darbības, līdz atsāksiet darbu`),
          ]),
          [t.laptop, x('Cannot sign in or act', 'Не может войти и действовать', 'Nevar pierakstīties un darboties')],
          [t.server, x('Stays paused', 'Остаётся приостановленным', 'Paliek apturēts')],
          [consents, x('Kept, in force again after you resume', 'Сохраняются, снова действуют после возобновления', 'Saglabājas, atkal ir spēkā pēc atsākšanas')],
          [t.cols.history, t.kept],
        ],
      },
      acts: {
        confirm: {
          text: x('Pause Atlas', 'Приостановить Atlas', 'Apturēt Atlas'),
          says: x(
            'Atlas stops at all three services now. You resume it yourself after a re-check.',
            'Atlas сразу останавливается во всех трёх сервисах. Возобновляете работу вы сами после повторной проверки.',
            'Atlas uzreiz apstājas visos trijos pakalpojumos. Darbu atsākat jūs pats pēc atkārtotas pārbaudes.',
          ),
        },
        cancel: { text: x('Keep Atlas active', 'Оставить активным', 'Atstāt aktīvu'), says: x('Nothing changes.', 'Ничего не меняется.', 'Nekas nemainās.'), focus: true },
      },
    }),
    suspended: () => ({
      title,
      lead: x(
        'Atlas is paused. No service accepts a new sign-in and no new grant is given until you re-check and resume.',
        'Atlas приостановлен. Ни один сервис не примет новый вход, и новые разрешения не выдаются, пока вы не проверите агента и не возобновите работу.',
        'Atlas ir apturēts. Neviens pakalpojums nepieņem jaunu pierakstīšanos, un jaunas atļaujas netiek dotas, līdz pārbaudāt aģentu un atsākat darbu.',
      ),
      marks: marks({ text: x('2 paused', '2 приостановлены', '2 apturēti'), tone: 'open' }, { text: x('3 paused', '3 приостановлены', '3 apturēti'), tone: 'open' }),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [stateRow, { text: t.paused, tone: 'open' }],
            [x('Paused', 'Приостановлен', 'Apturēts'), by],
            [x('New sign-in', 'Новый вход', 'Jauna pierakstīšanās'), x('Refused', 'Отклоняется', 'Tiek noraidīta')],
            [x('New grants', 'Новые разрешения', 'Jaunas atļaujas'), x('Not given', 'Не выдаются', 'Netiek dotas')],
            [consents, x('Kept, not in force', 'Сохранены, не действуют', 'Saglabātas, nav spēkā')],
            [t.cols.history, t.kept],
            [x('The re-check', 'Повторная проверка', 'Atkārtotā pārbaude'), x('Confirms the owner and the key of each instance again', 'Заново подтверждает владельца и ключ каждого экземпляра', 'No jauna apstiprina īpašnieku un katra eksemplāra atslēgu')],
          ],
        },
      ],
      acts: { recheck: { text: x('Re-check and resume', 'Проверить и возобновить', 'Pārbaudīt un atsākt'), kind: 'primary' } },
    }),
    'revoke-confirm': () => ({
      title,
      lead,
      marks: live,
      blocks: body(false),
      dialog: {
        title: x('Revoke Atlas for good?', 'Отозвать Atlas навсегда?', 'Atsaukt Atlas uz visiem laikiem?'),
        text: x(
          'This cannot be undone. To stop Atlas for a while, pause it instead.',
          'Это нельзя отменить. Чтобы остановить Atlas на время, используйте паузу.',
          'Šo darbību nevar atcelt. Lai apturētu Atlas uz laiku, izmantojiet apturēšanu.',
        ),
        ends: [
          [x('Scope', 'Что отзывается', 'Tvērums'), x('The agent, 2 instances, 3 connections', 'Агент, 2 экземпляра, 3 подключения', 'Aģents, 2 eksemplāri, 3 savienojumi')],
          ...SITE_IDS.map((id): [string, string] => [
            SITES[id].name,
            x(`Access of ${SITES[id].link} ends for good`, `Доступ ${SITES[id].link} прекращается навсегда`, `${SITES[id].link} piekļuve beidzas uz visiem laikiem`),
          ]),
          [t.laptop, x('Key revoked', 'Ключ отозван', 'Atslēga atsaukta')],
          [t.server, x('Key revoked', 'Ключ отозван', 'Atslēga atsaukta')],
          [
            x('Operations already sent', 'Уже отправленные операции', 'Jau nosūtītās darbības'),
            x('A stay held at Hotel Linden stays held. The hotel decides.', 'Бронь, уже отправленная в Hotel Linden, остаётся. Решает отель.', 'Hotel Linden jau nosūtītā rezervācija paliek. Lemj viesnīca.'),
          ],
          [t.cols.history, t.kept],
        ],
      },
      acts: {
        confirm: {
          text: x('Revoke Atlas', 'Отозвать Atlas', 'Atsaukt Atlas'),
          kind: 'ink',
          says: x(
            'Access ends at all three services, and each confirms on its own. You see every confirmation next.',
            'Доступ прекращается во всех трёх сервисах, каждый подтверждает это сам. Дальше вы увидите каждое подтверждение.',
            'Piekļuve beidzas visos trijos pakalpojumos, un katrs to apstiprina pats. Tālāk redzēsiet katru apstiprinājumu.',
          ),
        },
        cancel: { text: x('Keep Atlas', 'Оставить Atlas', 'Paturēt Atlas'), says: x('Nothing changes. Atlas stays active.', 'Ничего не меняется. Atlas остаётся активным.', 'Nekas nemainās. Atlas paliek aktīvs.'), focus: true },
      },
    }),
    revoked: () => ({
      title,
      lead: x(
        'Atlas is revoked for good. This identity cannot be enabled again, and its history is kept.',
        'Atlas отозван навсегда. Эту идентичность нельзя включить снова, её история сохраняется.',
        'Atlas ir atsaukts uz visiem laikiem. Šo identitāti nevar ieslēgt atkārtoti, un tās vēsture saglabājas.',
      ),
      marks: marks({ text: x('2 revoked', '2 отозваны', '2 atsaukti'), tone: 'over' }, { text: t.none, tone: 'over' }),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [stateRow, { text: x('Revoked for good', 'Отозван навсегда', 'Atsaukts uz visiem laikiem'), tone: 'over' }],
            [x('Revoked', 'Отозван', 'Atsaukts'), by],
            [x('Can be enabled again', 'Можно ли включить снова', 'Vai var ieslēgt atkārtoti'), x('No. A new registration creates a different identity.', 'Нет. Новая регистрация создаёт другую идентичность.', 'Nē. Jauna reģistrācija izveido citu identitāti.')],
            [t.cols.history, t.kept],
            [x('After the retention period', 'После срока хранения', 'Pēc glabāšanas termiņa'), x('Only a marker that this identity was revoked remains', 'Остаётся только отметка о том, что эта идентичность отозвана', 'Paliek tikai atzīme, ka šī identitāte ir atsaukta')],
          ],
        },
      ],
      acts: { history: x('Open the history', 'Открыть историю', 'Atvērt vēsturi') },
    }),
    draft: () => ({
      title,
      lead: x(
        'Atlas is a draft and waits for you to confirm ownership. Until then it cannot sign in to any service.',
        'Atlas — черновик и ждёт, пока вы подтвердите владение. До этого он не может войти ни в один сервис.',
        'Atlas ir melnraksts un gaida, līdz apstiprināsiet īpašumtiesības. Līdz tam tas nevar pierakstīties nevienā pakalpojumā.',
      ),
      marks: [
        [t.cols.ownership, { text: x('Not confirmed yet', 'Ещё не подтверждено', 'Vēl nav apstiprinātas'), tone: 'open' }],
        [t.cols.publisher, { text: x('Not checked yet', 'Ещё не проверен', 'Vēl nav pārbaudīts'), tone: 'open' }],
        [t.cols.version, { text: x('2.1, declared', '2.1, заявлена', '2.1, deklarēta'), tone: 'open' }],
        [t.cols.instances, { text: x('None yet', 'Пока нет', 'Vēl nav'), tone: 'open' }],
        [t.cols.connections, { text: x('Not possible yet', 'Пока невозможны', 'Vēl nav iespējami'), tone: 'open' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [stateRow, { text: x('Draft, waiting for ownership', 'Черновик, ждёт подтверждения владения', 'Melnraksts, gaida īpašumtiesības'), tone: 'open' }],
            [x('Saved steps', 'Сохранённые шаги', 'Saglabātie soļi'), x('Owner, details, privacy', 'Владелец, сведения, приватность', 'Īpašnieks, ziņas, privātums')],
            [x('Saved', 'Сохранено', 'Saglabāts'), d.earlier],
            [x('Sign-in at services', 'Вход в сервисы', 'Pierakstīšanās pakalpojumos'), x('Does not exist yet', 'Пока не существует', 'Vēl nepastāv')],
          ],
        },
      ],
      acts: { continue: { text: x('Continue registration', 'Продолжить регистрацию', 'Turpināt reģistrāciju'), kind: 'primary' } },
    }),
  };
  return states[state]?.();
};

const pass: AppBuild = (state, locale) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const crumb = agent.name;
  const title = x('Passport', 'Паспорт', 'Pase');
  const sees = (id: SiteId) => x(`What ${SITES[id].name} sees`, `Что видит ${SITES[id].name}`, `Ko redz ${SITES[id].name}`);
  const back = { text: x('Back to the owner view', 'К виду владельца', 'Atpakaļ uz īpašnieka skatu'), kind: 'quiet' as const };
  const field = x('Field', 'Поле', 'Lauks');
  const purpose = x('Purpose', 'Цель', 'Mērķis');
  const recipient = x('Recipient', 'Получатель', 'Saņēmējs');
  const source = x('Source', 'Источник', 'Avots');
  const given = x('Given', 'Передано', 'Nodots');
  const localName = x('Name for this service', 'Имя для этого сервиса', 'Vārds šim pakalpojumam');
  // Every field one service is given: the value sent, then why it is asked, where it comes from and how long the service keeps it.
  const disclosed = (id: SiteId): Block[] => {
    const s = SITES[id];
    const about = (why: string, from: string, kept = x('while the connection lasts', 'пока действует подключение', 'kamēr pastāv savienojums')): Cell[] => [
      { text: '', note: `${purpose}: ${why}` },
      { text: '', note: `${source}: ${from}` },
      { text: '', note: `${x('Kept', 'Хранится', 'Glabā')}: ${kept}` },
    ];
    return [
      { kind: 'head', text: x(`Disclosed to ${s.name}`, `Раскрыто сервису ${s.name}`, `Atklāts pakalpojumam ${s.name}`) },
      {
        kind: 'facts',
        rows: [
          [
            localName,
            [
              { text: s.link, code: true },
              ...about(
                x('to recognise Atlas at its next sign-in', 'узнавать Atlas при следующем входе', 'atpazīt Atlas nākamajā pierakstīšanās reizē'),
                x('made by PactLatch for this service', 'создано PactLatch для этого сервиса', 'PactLatch izveidots šim pakalpojumam'),
              ),
            ],
          ],
          [
            t.cols.owner,
            [
              { text: x('Owner confirmed', 'Владелец подтверждён', 'Īpašnieks apstiprināts'), tone: 'held' },
              ...about(
                x('to know that a person answers for the agent', 'знать, что за агента отвечает человек', 'zināt, ka par aģentu atbild cilvēks'),
                x('the PactLatch check of the owner', 'проверка владельца в PactLatch', 'PactLatch īpašnieka pārbaude'),
              ),
            ],
          ],
          [
            t.cols.publisher,
            [
              { text: agent.publisher, code: true },
              { text: t.domainOk, tone: 'held' },
              ...about(
                x('to show who built the agent', 'показать, кто собрал агента', 'parādīt, kas izveidoja aģentu'),
                x('the domain proof of the publisher', 'подтверждение домена издателя', 'izdevēja domēna pierādījums'),
              ),
            ],
          ],
          [
            t.cols.version,
            [
              { text: t.unverified, tone: 'open' },
              ...about(
                x('to apply its rules for this build', 'применять свои правила к этой сборке', 'piemērot savus noteikumus šim būvējumam'),
                x('declared by you', 'заявлено вами', 'jūsu deklarēts'),
              ),
            ],
          ],
          [
            x('Granted rights', 'Выданные права', 'Piešķirtās tiesības'),
            [
              t.rightsOf(id),
              ...about(
                x('to allow only these actions', 'разрешать только эти действия', 'atļaut tikai šīs darbības'),
                x('your consent', 'ваше согласие', 'jūsu piekrišana'),
                x('until you revoke', 'пока вы не отзовёте', 'līdz atsaucat'),
              ),
            ],
          ],
        ],
      },
    ];
  };
  const never = (name: string): Block[] => [
    { kind: 'head', text: x(`${name} never receives`, `${name} никогда не получает`, `${name} nekad nesaņem`) },
    {
      kind: 'facts',
      rows: [
        [t.ownerName, t.no],
        [t.globalId, t.no],
        [t.keysOf, t.no],
        [x('Other connections', 'Другие подключения', 'Citi savienojumi'), t.no],
        [x('History at other services', 'История в других сервисах', 'Vēsture citos pakalpojumos'), t.no],
      ],
    },
  ];
  // Asked and given: the three fields the forum was given, then the one it asked for and did not get.
  const asked = (name: string, said: string): Block => ({
    kind: 'rights',
    label: x(`What ${SITES.forum.name} asked for`, `Что запросил ${SITES.forum.name}`, `Ko prasīja ${SITES.forum.name}`),
    items: [
      { name: localName, said: given },
      { name: x('Confirmation of the owner', 'Подтверждение владельца', 'Īpašnieka apstiprinājums'), said: given },
      { name: x('Publisher and version', 'Издатель и версия', 'Izdevējs un versija'), said: given },
      { name, said, refused: true },
    ],
  });
  const states: Record<string, () => AppSpec> = {
    'owner-view': () => ({
      title,
      crumb,
      bare: true,
      lead: x('Read as the owner, the passport lists everything about Atlas.', 'Владелец видит в паспорте всё об Atlas.', 'Īpašnieks pasē redz visu par Atlas.'),
      blocks: [{ kind: 'passport', view: 'owner' }],
      acts: { 'what-the-site-sees': { text: sees('forum'), kind: 'quiet' } },
    }),
    'recipient-forum': () => ({
      title: sees('forum'),
      crumb,
      bare: true,
      blocks: [{ kind: 'passport', view: 'forum' }],
      acts: { switch: { text: sees('hotel'), kind: 'quiet' }, back },
    }),
    'recipient-hotel': () => ({
      title: sees('hotel'),
      crumb,
      bare: true,
      blocks: [{ kind: 'passport', view: 'hotel' }],
      acts: { back },
    }),
    withheld: () => ({
      title: x('Withheld from Quay Forum', 'Скрыто от Quay Forum', 'Quay Forum netiek atklāts'),
      crumb,
      lead: x(
        'Quay Forum asked for the name of the owner and did not get it. The forum is told that an owner is confirmed, and nothing more about that person.',
        'Quay Forum запросил имя владельца и не получил его. Форуму сообщено, что владелец подтверждён, и больше ничего об этом человеке.',
        'Quay Forum prasīja īpašnieka vārdu un to nesaņēma. Forumam ir paziņots, ka īpašnieks ir apstiprināts, un nekas vairāk par šo cilvēku.',
      ),
      blocks: [
        asked(t.ownerName, x('Withheld', 'Не передано', 'Nav nodots')),
        {
          kind: 'facts',
          rows: [
            [x('Withheld fact', 'Скрытый факт', 'Neatklātais fakts'), { text: t.ownerName, withheld: true }],
            [
              x('Reason', 'Причина', 'Iemesls'),
              x(
                'A name would tie Atlas to one person on every service. The forum needs to know that somebody answers for it, not who.',
                'Имя связало бы Atlas с одним человеком во всех сервисах. Форуму нужно знать, что за агента кто-то отвечает, а не кто именно.',
                'Vārds sasaistītu Atlas ar vienu cilvēku visos pakalpojumos. Forumam jāzina, ka par aģentu kāds atbild, nevis kurš tieši.',
              ),
            ],
            [x('Rule', 'Правило', 'Noteikums'), x('No service receives the name of the owner. This is not a setting.', 'Имя владельца не получает ни один сервис. Это не настройка.', 'Īpašnieka vārdu nesaņem neviens pakalpojums. Tas nav iestatījums.')],
            [x('The forum was told', 'Форуму сообщено', 'Forumam paziņots'), x('The field is not available', 'Поле недоступно', 'Lauks nav pieejams')],
          ],
        },
        ...disclosed('forum'),
        ...never(SITES.forum.name),
      ],
      acts: { back },
    }),
    'optional-declined': () => ({
      title: x('An optional field you declined', 'Необязательное поле отклонено', 'Noraidīts neobligāts lauks'),
      crumb,
      lead: x(
        'Quay Forum asked for a contact address and marked it optional. You declined, and the connection works without it.',
        'Quay Forum запросил контактный адрес как необязательное поле. Вы отказали, и подключение работает без него.',
        'Quay Forum prasīja kontaktadresi kā neobligātu lauku. Jūs atteicāt, un savienojums darbojas bez tās.',
      ),
      blocks: [
        asked(x('Contact address, optional', 'Контактный адрес, необязательно', 'Kontaktadrese, neobligāti'), x('Declined by you', 'Отклонено вами', 'Jūsu noraidīts')),
        {
          kind: 'facts',
          rows: [
            [field, x('Contact address for this agent', 'Контактный адрес по этому агенту', 'Kontaktadrese par šo aģentu')],
            [purpose, x('To write to the responsible person when a post is disputed', 'Писать ответственному, когда публикацию оспаривают', 'Rakstīt atbildīgajam, ja ieraksts tiek apstrīdēts')],
            [recipient, SITES.forum.name],
            [source, x('The contact you gave at registration', 'Контакт, указанный вами при регистрации', 'Reģistrācijā norādītais kontakts')],
            [x('Would be kept', 'Хранилось бы', 'Tiktu glabāts'), t.whileConnected],
            [x('Your decision', 'Ваше решение', 'Jūsu lēmums'), { text: x('Declined', 'Отклонено', 'Noraidīts'), tone: 'over', note: d.registered }],
            [x('Connection', 'Подключение', 'Savienojums'), { text: x('Active without this field', 'Активно без этого поля', 'Aktīvs bez šī lauka'), tone: 'lit' }],
          ],
        },
        ...disclosed('forum'),
        ...never(SITES.forum.name),
      ],
      acts: { back },
    }),
    'extension-requested': () => ({
      title: x('Hotel Linden asks for more', 'Hotel Linden просит ещё поле', 'Hotel Linden prasa vēl lauku'),
      crumb,
      lead: x(
        'Hotel Linden asks for one more field. Nothing new is disclosed until you decide, and the connection keeps working as it is.',
        'Hotel Linden просит ещё одно поле. Пока вы не решили, ничего нового не раскрывается, а подключение работает как прежде.',
        'Hotel Linden prasa vēl vienu lauku. Kamēr neesat izlēmis, nekas jauns netiek atklāts, un savienojums darbojas kā līdz šim.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [field, x('What Atlas does', 'Что делает Atlas', 'Ko dara Atlas')],
            [purpose, x('To show staff why an agent holds a room', 'Показать сотрудникам, зачем агент держит номер', 'Parādīt darbiniekiem, kāpēc aģents rezervē numuru')],
            [recipient, SITES.hotel.name],
            [source, x('Your description from registration', 'Ваше описание из регистрации', 'Jūsu apraksts no reģistrācijas')],
            [x('Would be kept', 'Хранилось бы', 'Tiktu glabāts'), t.whileConnected],
            [x('Request', 'Запрос', 'Pieprasījums'), { text: x('Waits for your decision', 'Ждёт вашего решения', 'Gaida jūsu lēmumu'), tone: 'alert', note: d.now }],
            [x('Disclosed so far', 'Раскрыто на сейчас', 'Līdz šim atklāts'), { text: x('Nothing of this field', 'Из этого поля ничего', 'No šī lauka nekas'), withheld: true }],
          ],
        },
        ...disclosed('hotel'),
        ...never(SITES.hotel.name),
      ],
      acts: { decide: { text: x('Review the request', 'Рассмотреть запрос', 'Izskatīt pieprasījumu'), kind: 'primary' } },
    }),
    private: () => ({
      title: x('Private profile', 'Закрытый профиль', 'Privāts profils'),
      crumb,
      lead: x(
        'Atlas has no public card. It is still presented to each service you connect, and only to that service.',
        'У Atlas нет публичной карточки. Он всё равно предъявляется каждому подключённому сервису, и только ему.',
        'Atlas nav publiskas kartītes. Tas tāpat tiek uzrādīts katram pievienotajam pakalpojumam, un tikai tam.',
      ),
      blocks: [
        {
          kind: 'pairs',
          sides: [
            {
              title: x('The public sees', 'Публично видно', 'Publiski redzams'),
              rows: [
                [x('Public card', 'Публичная карточка', 'Publiskā kartīte'), { text: x('None', 'Нет', 'Nav'), withheld: true }],
                [x('Public search', 'Публичный поиск', 'Publiskā meklēšana'), { text: x('Atlas is not listed', 'Atlas не показывается', 'Atlas netiek rādīts'), withheld: true }],
              ],
            },
            {
              title: x(`${SITES.forum.name} receives`, `${SITES.forum.name} получает`, `${SITES.forum.name} saņem`),
              rows: [
                [localName, { text: SITES.forum.link, code: true }],
                [t.cols.owner, { text: x('Owner confirmed', 'Владелец подтверждён', 'Īpašnieks apstiprināts'), tone: 'held' }],
                [t.cols.publisher, [{ text: agent.publisher, code: true }, { text: t.domainOk, tone: 'held' }]],
                [t.cols.version, { text: t.unverified, tone: 'open' }],
                [t.cols.rights, t.rightsOf('forum')],
              ],
            },
          ],
        },
        t.linked(x('Presented privately to 3 services', 'Предъявляется частным образом 3 сервисам', 'Privāti uzrādīts 3 pakalpojumiem')),
        ...never(x('A service', 'Сервис', 'Pakalpojums')),
      ],
      acts: { card: { text: x('Open the public card', 'Открыть карточку', 'Atvērt kartīti'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const instances: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const crumb = agent.name;
  const title = t.cols.instances;
  const stop = x('30 Dec 2026, 14:10 EET', '30 декабря 2026, 14:10 EET', '2026. gada 30. decembrī, 14:10 EET');
  const active: Cell = { text: t.active, tone: 'lit' };
  const paused: Cell = { text: t.paused, tone: 'open' };
  const by: Cell = { text: d.now, note: PEOPLE.owner };
  // The paused Server has no action of its own in the inventory: its row says how it comes back.
  const held: Cell = {
    text: t.paused,
    tone: 'open',
    note: x('restored only from this state, by the owner, with the same key', 'восстанавливает владелец, только из этого состояния, с тем же ключом', 'atjauno īpašnieks, tikai no šī stāvokļa, ar to pašu atslēgu'),
  };
  // links: the list itself, where each action stands in the row of its own instance.
  const table = (laptop: Cell, server: Cell, links = false): Block => {
    const acts: Cell[][] = links
      ? [
          [{ text: x('Rotate the key', 'Сменить ключ', 'Mainīt atslēgu'), href: w.to('rotate') }, { text: x('Pause', 'Приостановить', 'Apturēt'), href: w.to('suspend') }],
          [x('Not planned', 'Не запланирована', 'Nav plānota'), { text: x('Revoke', 'Отозвать', 'Atsaukt'), href: w.to('revoke') }],
        ]
      : [[], []];
    return {
      kind: 'table',
      caption: x('2 instances', '2 экземпляра', '2 eksemplāri'),
      head: [t.cols.instance, t.cols.state, t.cols.key, ...(links ? [x('Key rotation', 'Смена ключа', 'Atslēgas maiņa'), x('Action', 'Действие', 'Darbība')] : [])],
      rows: [
        { cells: [{ text: t.laptop, note: x('rights at all 3 services', 'права во всех 3 сервисах', 'tiesības visos 3 pakalpojumos') }, laptop, { text: KEY.laptop, code: true }, ...acts[0]] },
        { cells: [{ text: t.server, note: x('rights at Quay Forum only', 'права только на Quay Forum', 'tiesības tikai Quay Forum') }, server, { text: KEY.server, code: true }, ...acts[1]] },
      ],
    };
  };
  const listed = {
    title,
    crumb,
    lead: x(
      'Atlas runs on two installations. Each has its own key, state and rights, and neither inherits anything from the other.',
      'Atlas работает на двух установках. У каждой свой ключ, своё состояние и свои права, и ни одна ничего не наследует от другой.',
      'Atlas darbojas divās instalācijās. Katrai ir sava atslēga, stāvoklis un tiesības, un neviena neko nemanto no otras.',
    ),
    blocks: [table(active, held)],
  };
  const toList: Link[] = [{ text: x('Back to instances', 'К экземплярам', 'Atpakaļ pie eksemplāriem'), href: w.state('list'), kind: 'quiet' }];
  const keys = (old: Cell, last: string, until: string, since: string): Block => ({
    kind: 'table',
    caption: x('Keys of Laptop', 'Ключи ноутбука', 'Klēpjdatora atslēgas'),
    head: [t.cols.key, x('Fingerprint', 'Отпечаток', 'Nospiedums'), t.cols.state, last],
    rows: [
      { cells: [x('Old key', 'Старый ключ', 'Vecā atslēga'), { text: KEY.laptop, code: true }, old, until] },
      { cells: [x('New key', 'Новый ключ', 'Jaunā atslēga'), { text: KEY.next, code: true }, { text: x('Accepted', 'Принимается', 'Tiek pieņemta'), tone: 'lit' }, since] },
    ],
  });
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      ...listed,
      blocks: [table(active, held, true)],
      extra: [{ text: x('Every key is lost', 'Потеряны все ключи', 'Zaudētas visas atslēgas'), href: w.state('keys-lost'), kind: 'quiet' }],
    }),
    rotate: () => ({
      title: x('Rotate the key of Laptop', 'Смена ключа ноутбука', 'Klēpjdatora atslēgas maiņa'),
      crumb,
      lead: x(
        'Laptop makes a new key and proves it. For 24 hours both keys are accepted, then the old one stops.',
        'Ноутбук создаёт новый ключ и подтверждает его. 24 часа принимаются оба ключа, затем старый перестаёт действовать.',
        'Klēpjdators izveido jaunu atslēgu un to pierāda. 24 stundas tiek pieņemtas abas atslēgas, pēc tam vecā vairs nedarbojas.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Current key', 'Текущий ключ', 'Pašreizējā atslēga'), { text: KEY.laptop, code: true }],
            [x('New key', 'Новый ключ', 'Jaunā atslēga'), x('Made on Laptop after you confirm', 'Создаётся на ноутбуке после вашего подтверждения', 'Tiek izveidota klēpjdatorā pēc jūsu apstiprinājuma')],
            [x('Overlap', 'Перекрытие', 'Pārklāšanās'), x('24 hours, both keys accepted', '24 часа, принимаются оба ключа', '24 stundas, tiek pieņemtas abas atslēgas')],
            [x('Old key stops', 'Старый ключ перестаёт действовать', 'Vecā atslēga beidz darboties'), stop],
            [x('Private key', 'Закрытый ключ', 'Privātā atslēga'), x('Never shown here and never leaves the device', 'Здесь не показывается и не покидает устройство', 'Šeit netiek rādīta un neatstāj ierīci')],
            [x('Rights and connections', 'Права и подключения', 'Tiesības un savienojumi'), x('Unchanged', 'Без изменений', 'Bez izmaiņām')],
            [t.server, x('Not touched', 'Не затрагивается', 'Netiek skarts')],
          ],
        },
      ],
      acts: { confirm: { text: x('Start the rotation', 'Начать смену ключа', 'Sākt atslēgas maiņu'), kind: 'primary' } },
      extra: toList,
    }),
    'rotation-overlap': () => ({
      title: x('Both keys are accepted', 'Принимаются оба ключа', 'Tiek pieņemtas abas atslēgas'),
      crumb,
      lead: x(
        'Laptop proved its new key. The old key is accepted until 30 Dec 2026, 14:10 EET, and after that only the new one.',
        'Ноутбук подтвердил новый ключ. Старый принимается до 30 декабря 2026, 14:10 EET, после этого только новый.',
        'Klēpjdators pierādīja jauno atslēgu. Vecā tiek pieņemta līdz 2026. gada 30. decembrim, 14:10 EET, pēc tam tikai jaunā.',
      ),
      blocks: [keys({ text: x('Accepted', 'Принимается', 'Tiek pieņemta'), tone: 'lit' }, x('Accepted until', 'Принимается до', 'Pieņem līdz'), stop, x('No end date', 'Без срока', 'Bez termiņa'))],
      events: { ended: x('The overlap period ended', 'Период перекрытия закончился', 'Pārklāšanās periods beidzās') },
    }),
    rotated: () => ({
      title: x('The key of Laptop was rotated', 'Ключ ноутбука сменён', 'Klēpjdatora atslēga nomainīta'),
      crumb,
      lead: x(
        'The old key is no longer accepted anywhere. Laptop works with the new key, with the same rights as before.',
        'Старый ключ больше нигде не принимается. Ноутбук работает с новым ключом и прежними правами.',
        'Vecā atslēga vairs nekur netiek pieņemta. Klēpjdators strādā ar jauno atslēgu un līdzšinējām tiesībām.',
      ),
      blocks: [keys({ text: x('Not accepted', 'Не принимается', 'Netiek pieņemta'), tone: 'over' }, x('Since', 'С какого момента', 'Kopš kura brīža'), stop, d.now)],
      extra: toList,
    }),
    'suspend-confirm': () => ({
      ...listed,
      dialog: {
        title: x('Pause Laptop?', 'Приостановить ноутбук?', 'Apturēt klēpjdatoru?'),
        text: x(
          'A pause is temporary. You restore the instance from its paused state, with the same key.',
          'Пауза временная. Вы восстановите экземпляр из приостановленного состояния, с тем же ключом.',
          'Apturēšana ir īslaicīga. Eksemplāru atjaunosiet no apturētā stāvokļa, ar to pašu atslēgu.',
        ),
        ends: [
          [t.laptop, x('Cannot sign in or act until you restore it', 'Не может войти и действовать, пока вы его не восстановите', 'Nevar pierakstīties un darboties, līdz to atjaunojat')],
          [t.server, x('Not touched: its key, state and rights are its own', 'Не затрагивается: ключ, состояние и права у него свои', 'Netiek skarts: atslēga, stāvoklis un tiesības tam ir savas')],
          [agent.name, x('Server is paused too, so nothing runs until you restore one', 'Сервер тоже приостановлен, поэтому ничего не работает, пока вы не восстановите один из них', 'Arī serveris ir apturēts, tāpēc nekas nedarbojas, līdz atjaunojat vienu no tiem')],
          [x('Rights and consents', 'Права и согласия', 'Tiesības un piekrišanas'), t.kept],
          [t.cols.history, t.kept],
        ],
      },
      acts: { confirm: { text: x('Pause Laptop', 'Приостановить ноутбук', 'Apturēt klēpjdatoru'), kind: 'primary' } },
      extra: [{ text: x('Keep Laptop active', 'Оставить активным', 'Atstāt aktīvu'), href: w.state('list'), kind: 'quiet', focus: true }],
    }),
    suspended: () => ({
      title: x('Laptop is paused', 'Ноутбук приостановлен', 'Klēpjdators ir apturēts'),
      crumb,
      lead: x(
        'Laptop cannot sign in or act. It can be restored from this state only, with the same key.',
        'Ноутбук не может войти и действовать. Восстановить его можно только из этого состояния, с тем же ключом.',
        'Klēpjdators nevar pierakstīties un darboties. To var atjaunot tikai no šī stāvokļa, ar to pašu atslēgu.',
      ),
      blocks: [
        table(paused, held),
        {
          kind: 'facts',
          rows: [
            [x('Paused', 'Приостановлен', 'Apturēts'), by],
            [t.cols.key, x('Kept, refused while paused', 'Сохранён, не принимается на время паузы', 'Saglabāta, apturēšanas laikā netiek pieņemta')],
            [t.server, x('Not touched: it was paused before', 'Не затронут: был приостановлен раньше', 'Nav skarts: tas bija apturēts jau iepriekš')],
            [x('After a revocation', 'После отзыва', 'Pēc atsaukšanas'), x('No restore. A revoked instance never returns.', 'Восстановления нет. Отозванный экземпляр не возвращается.', 'Atjaunošanas nav. Atsaukts eksemplārs neatgriežas.')],
          ],
        },
      ],
      acts: { restore: { text: x('Restore Laptop', 'Восстановить ноутбук', 'Atjaunot klēpjdatoru'), kind: 'primary' } },
    }),
    'revoke-confirm': () => ({
      ...listed,
      dialog: {
        title: x('Revoke Server for good?', 'Отозвать сервер навсегда?', 'Atsaukt serveri uz visiem laikiem?'),
        text: x(
          'This cannot be undone. A removed installation never returns under its old key.',
          'Это нельзя отменить. Удалённая установка не возвращается под старым ключом.',
          'Šo darbību nevar atcelt. Noņemta instalācija neatgriežas ar veco atslēgu.',
        ),
        ends: [
          [t.server, x('Its key is removed at the source', 'Его ключ исключается у источника', 'Tā atslēga tiek izslēgta pie avota')],
          [SITES.forum.name, x('Server can no longer act there', 'Сервер больше не может там действовать', 'Serveris tur vairs nevar darboties')],
          [t.laptop, x('Not touched, stays active', 'Не затрагивается, остаётся активным', 'Netiek skarts, paliek aktīvs')],
          [x('To use that machine again', 'Чтобы снова использовать эту машину', 'Lai šo iekārtu lietotu atkal'), x('Enrol it as a new instance with a new key', 'Зарегистрируйте её как новый экземпляр с новым ключом', 'Reģistrējiet to kā jaunu eksemplāru ar jaunu atslēgu')],
          [t.cols.history, t.kept],
        ],
      },
      acts: { confirm: { text: x('Revoke Server', 'Отозвать сервер', 'Atsaukt serveri'), kind: 'ink' } },
      extra: [{ text: x('Keep Server', 'Оставить сервер', 'Paturēt serveri'), href: w.state('list'), kind: 'quiet', focus: true }],
    }),
    revoked: () => ({
      title: x('Server is revoked', 'Сервер отозван', 'Serveris ir atsaukts'),
      crumb,
      lead: x(
        'The key of Server was removed at the source and is refused everywhere. Laptop is still active, with its own key and rights.',
        'Ключ сервера исключён у источника и нигде не принимается. Ноутбук по-прежнему активен, со своим ключом и правами.',
        'Servera atslēga ir izslēgta pie avota un nekur netiek pieņemta. Klēpjdators joprojām ir aktīvs, ar savu atslēgu un tiesībām.',
      ),
      blocks: [table(active, { text: t.revoked, tone: 'over' })],
      acts: { revocation: x('Open the revocation', 'Открыть отзыв', 'Atvērt atsaukumu') },
    }),
    'keys-lost': () => ({
      title: x('Every key is lost', 'Потеряны все ключи', 'Zaudētas visas atslēgas'),
      crumb,
      lead: x(
        'Both keys were excluded at the source at once, so nothing can act as Atlas. Getting Atlas back is a separate recovery with a new proof of ownership.',
        'Оба ключа сразу исключены у источника, поэтому никто не может действовать как Atlas. Вернуть Atlas можно отдельным восстановлением с новым подтверждением владения.',
        'Abas atslēgas uzreiz izslēgtas pie avota, tāpēc neviens nevar darboties kā Atlas. Atlas atgūšana ir atsevišķa atkopšana ar jaunu īpašumtiesību pierādījumu.',
      ),
      blocks: [
        table({ text: x('Excluded', 'Исключён', 'Izslēgts'), tone: 'over' }, { text: x('Excluded', 'Исключён', 'Izslēgts'), tone: 'over' }),
        {
          kind: 'facts',
          rows: [
            [x('Excluded', 'Исключены', 'Izslēgtas'), d.now],
            [x('Permissions tied to these keys', 'Разрешения, связанные с этими ключами', 'Ar šīm atslēgām saistītās atļaujas'), x('Ended', 'Прекращены', 'Izbeigtas')],
            [x('Old keys', 'Старые ключи', 'Vecās atslēgas'), x('Never accepted again', 'Больше не принимаются никогда', 'Vairs nekad netiek pieņemtas')],
            [x('You were notified', 'Вам сообщено', 'Jums paziņots'), x('In this cabinet and by email', 'В этом кабинете и по почте', 'Šajā kabinetā un pa e-pastu')],
            [x('Recovery', 'Восстановление', 'Atkopšana'), x('A separate request. No right returns by itself.', 'Отдельная заявка. Само ни одно право не возвращается.', 'Atsevišķs pieteikums. Neviena tiesība neatgriežas pati.')],
          ],
        },
      ],
      acts: { recover: { text: x('Start the recovery', 'Начать восстановление', 'Sākt atkopšanu'), kind: 'primary' } },
    }),
    empty: () => ({
      title,
      crumb,
      blocks: [
        {
          kind: 'empty',
          title: x('No instance yet', 'Экземпляров пока нет', 'Eksemplāru vēl nav'),
          text: x(
            'An instance is one installation of Atlas with its own key, state and rights. The first one appears when an installation proves its key during registration.',
            'Экземпляр — это одна установка Atlas со своим ключом, состоянием и правами. Первый появится, когда установка подтвердит свой ключ при регистрации.',
            'Eksemplārs ir viena Atlas instalācija ar savu atslēgu, stāvokli un tiesībām. Pirmais parādās, kad instalācija reģistrācijā pierāda savu atslēgu.',
          ),
        },
      ],
      extra: [{ text: x('Connect an installation', 'Подключить установку', 'Pievienot instalāciju'), href: at(locale, 'D09-NEW/method'), kind: 'quiet' }],
    }),
  };
  return states[state]?.();
};

const versions: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const crumb = agent.name;
  const title = x('Versions', 'Версии', 'Versijas');
  const dec14 = x('14 Dec 2026', '14 декабря 2026', '2026. gada 14. decembrī');
  const declared = x('Declared', 'Заявлена', 'Deklarēta');
  const basis = x('Basis', 'Основание', 'Pamats');
  const origin = x('Origin', 'Происхождение', 'Izcelsme');
  const bySource: Cell = { text: x('Confirmed', 'Подтверждена', 'Apstiprināta'), tone: 'held', note: x('by the source', 'источником', 'apstiprināja avots') };
  const toHistory: Link[] = [{ text: x('Back to versions', 'К версиям', 'Atpakaļ pie versijām'), href: w.state('history'), kind: 'quiet' }];
  const states: Record<string, () => AppSpec> = {
    history: () => ({
      title,
      crumb,
      lead: x(
        'Every build declared for Atlas, with who declared it and why. Declared, confirmed by the source, outdated and withdrawn are separate facts.',
        'Все сборки, заявленные для Atlas: кто заявил и на каком основании. «Заявлена», «подтверждена источником», «устарела» и «отозвана» — разные факты.',
        'Visi Atlas deklarētie būvējumi: kas deklarēja un uz kāda pamata. Deklarēta, avota apstiprināta, novecojusi un atsaukta ir atšķirīgi fakti.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('3 versions', '3 версии', '3 versijas'),
          head: [t.cols.version, declared, basis, origin, t.cols.state],
          rows: [
            {
              cells: [
                { text: '2.1', href: w.to('open') },
                { text: dec14, note: PEOPLE.owner },
                x('New build installed', 'Установлена новая сборка', 'Uzstādīts jauns būvējums'),
                { text: declared, tone: 'open', note: x('by the owner', 'владельцем', 'deklarēja īpašnieks') },
                { text: x('In use', 'Используется', 'Tiek lietota'), tone: 'lit' },
              ],
            },
            {
              cells: [
                { text: '2.0', href: w.state('withdrawn') },
                { text: x('24 Nov 2026', '24 ноября 2026', '2026. gada 24. novembrī'), note: PEOPLE.owner },
                x('Fix from the publisher', 'Исправление от издателя', 'Izdevēja labojums'),
                bySource,
                { text: x('Withdrawn', 'Отозвана', 'Atsaukta'), tone: 'over' },
              ],
            },
            {
              cells: [
                '1.9',
                { text: d.registered, note: PEOPLE.owner },
                x('Registration of the agent', 'Регистрация агента', 'Aģenta reģistrācija'),
                bySource,
                { text: x('Outdated', 'Устарела', 'Novecojusi'), tone: 'over' },
              ],
            },
          ],
        },
      ],
    }),
    unverified: () => ({
      title: x('Version 2.1', 'Версия 2.1', 'Versija 2.1'),
      crumb,
      lead: x(
        'The domain of the publisher is confirmed. Build 2.1 is not: so far only you have said that it comes from that publisher.',
        'Домен издателя подтверждён. Сборка 2.1 — нет: пока только вы заявили, что она от этого издателя.',
        'Izdevēja domēns ir apstiprināts. Būvējums 2.1 nav: pagaidām tikai jūs esat paziņojis, ka tas nāk no šī izdevēja.',
      ),
      marks: [
        [t.cols.publisher, { text: t.domainOk, tone: 'held' }],
        [t.cols.version, { text: t.unverified, tone: 'open' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Build', 'Сборка', 'Būvējums'), { text: BUILD, code: true }],
            [declared, { text: dec14, note: PEOPLE.owner }],
            [x('Statement of the source', 'Заявление источника', 'Avota paziņojums'), x('None published for this build', 'Для этой сборки не опубликовано', 'Šim būvējumam nav publicēts')],
            [x('Services are told', 'Сервисам сообщается', 'Pakalpojumiem tiek paziņots'), x('Version 2.1, not verified', 'Версия 2.1, не проверена', 'Versija 2.1, nav pārbaudīta')],
            [t.cols.rights, x('The same as before. A version adds none.', 'Те же, что раньше. Версия прав не добавляет.', 'Tādas pašas kā iepriekš. Versija tiesības nepievieno.')],
          ],
        },
      ],
      extra: toHistory,
    }),
    'more-rights': () => ({
      title: x('Version 2.2 asks for more', 'Версия 2.2 просит больше прав', 'Versija 2.2 prasa vairāk tiesību'),
      crumb,
      lead: x(
        'Build 2.2 asks to publish posts at Quay Forum. It does not get that right until you decide, and your earlier consent is not widened.',
        'Сборка 2.2 просит право публиковать на Quay Forum. Пока вы не решите, этого права у неё нет, а прежнее согласие не расширяется.',
        'Būvējums 2.2 prasa tiesības publicēt Quay Forum. Līdz jūsu lēmumam tam šo tiesību nav, un iepriekšējā piekrišana netiek paplašināta.',
      ),
      blocks: [
        {
          kind: 'rights',
          label: x('Rights at Quay Forum', 'Права на Quay Forum', 'Tiesības Quay Forum'),
          items: [
            { name: x('Read threads', 'Читать темы', 'Lasīt tēmas'), said: x('In force', 'Действует', 'Spēkā') },
            { name: x('Write drafts', 'Писать черновики', 'Rakstīt melnrakstus'), said: x('In force', 'Действует', 'Spēkā') },
            { name: x('Publish posts', 'Публиковать записи', 'Publicēt ierakstus'), said: x('Asked, not decided yet', 'Запрошено, решения ещё нет', 'Prasīts, lēmuma vēl nav') },
          ],
        },
        {
          kind: 'table',
          caption: x('Policies checked again for version 2.2', 'Политики, проверенные заново для версии 2.2', 'Politikas, kas versijai 2.2 pārbaudītas no jauna'),
          head: [t.cols.service, x('Result', 'Результат', 'Rezultāts')],
          rows: [
            { cells: [SITES.forum.name, { text: x('Waits for your decision', 'Ждёт вашего решения', 'Gaida jūsu lēmumu'), tone: 'alert' }] },
            { cells: [SITES.hotel.name, { text: x('No change', 'Без изменений', 'Bez izmaiņām'), tone: 'held' }] },
            { cells: [SITES.shop.name, { text: x('No change', 'Без изменений', 'Bez izmaiņām'), tone: 'held' }] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [declared, { text: d.now, note: PEOPLE.owner }],
            [x('Running now', 'Сейчас работает', 'Pašlaik darbojas'), x('Version 2.1, with the rights you gave', 'Версия 2.1 с выданными вами правами', 'Versija 2.1 ar jūsu piešķirtajām tiesībām')],
          ],
        },
      ],
      acts: { decide: { text: x('Review the request', 'Рассмотреть запрос', 'Izskatīt pieprasījumu'), kind: 'primary' } },
    }),
    withdrawn: () => ({
      title: x('Version 2.0 is withdrawn', 'Версия 2.0 отозвана', 'Versija 2.0 ir atsaukta'),
      crumb,
      lead: x(
        'The publisher withdrew this build. A new sign-in under 2.0 is refused, and what it did stays in the history.',
        'Издатель отозвал эту сборку. Новый вход под версией 2.0 отклоняется, а всё сделанное ею остаётся в истории.',
        'Izdevējs atsauca šo būvējumu. Jauna pierakstīšanās ar versiju 2.0 tiek noraidīta, un tās paveiktais paliek vēsturē.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Withdrawn', 'Отозвана', 'Atsaukta'), { text: x('16 Dec 2026', '16 декабря 2026', '2026. gada 16. decembrī'), note: agent.publisher }],
            [basis, x('A fault in the build, stated by the publisher', 'Ошибка в сборке, о которой заявил издатель', 'Kļūda būvējumā, par ko paziņoja izdevējs')],
            [x('New sign-in under 2.0', 'Новый вход под версией 2.0', 'Jauna pierakstīšanās ar 2.0'), { text: x('Refused', 'Отклоняется', 'Tiek noraidīta'), tone: 'over' }],
            [origin, bySource],
            [x('Instances on 2.0', 'Экземпляры на версии 2.0', 'Eksemplāri ar 2.0'), x('None. Both run 2.1.', 'Нет. Оба работают на 2.1.', 'Nav. Abi darbojas ar 2.1.')],
            [t.cols.history, t.kept],
          ],
        },
      ],
      extra: toHistory,
    }),
    empty: () => ({
      title,
      crumb,
      blocks: [
        {
          kind: 'empty',
          title: x('No version yet', 'Версий пока нет', 'Versiju vēl nav'),
          text: x(
            'This is the log of builds: what was declared, by whom and why, and what the source confirmed. The first entry appears when a build is declared at registration.',
            'Это журнал сборок: что заявлено, кем и на каком основании, и что подтвердил источник. Первая запись появится, когда сборка будет заявлена при регистрации.',
            'Šis ir būvējumu žurnāls: kas deklarēts, kurš to darīja un uz kāda pamata, un ko apstiprināja avots. Pirmais ieraksts parādās, kad būvējums tiek deklarēts reģistrācijā.',
          ),
        },
      ],
    }),
  };
  return states[state]?.();
};

const transfer: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const crumb = agent.name;
  const title = x('Transfer of ownership', 'Передача владения', 'Īpašumtiesību nodošana');
  const giver = PEOPLE.owner;
  const taker = PEOPLE.receiver;
  const carried = x('Not carried over', 'Не переносятся', 'Netiek pārnestas');
  const deadline = x('Deadline', 'Срок', 'Termiņš');
  const states: Record<string, () => AppSpec> = {
    start: () => ({
      title,
      crumb,
      lead: x(
        'Give Atlas to another owner. It takes two decisions: yours here, and theirs in their own cabinet.',
        'Передайте Atlas другому владельцу. Нужны два решения: ваше здесь и его — в его собственном кабинете.',
        'Nododiet Atlas citam īpašniekam. Vajadzīgi divi lēmumi: jūsu šeit un viņa paša kabinetā.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Moves', 'Передаётся', 'Tiek nodots'), x('The agent, its name and its history', 'Агент, его имя и история', 'Aģents, tā nosaukums un vēsture')],
            [
              x('Does not move', 'Не передаётся', 'Netiek nodots'),
              x('Your consents and every access. The new owner connects each service again.', 'Ваши согласия и все доступы. Новый владелец подключает каждый сервис заново.', 'Jūsu piekrišanas un visas piekļuves. Jaunais īpašnieks katru pakalpojumu pievieno no jauna.'),
            ],
            [x('Until both decide', 'Пока не решили оба', 'Kamēr nav izlēmuši abi'), x('Nothing changes. You remain the owner.', 'Ничего не меняется. Владельцем остаётесь вы.', 'Nekas nemainās. Īpašnieks joprojām esat jūs.')],
          ],
        },
        {
          kind: 'form',
          action: w.to('send'),
          submit: x('Send the offer', 'Отправить предложение', 'Nosūtīt piedāvājumu'),
          cancel: { text: x('Keep ownership', 'Оставить владение себе', 'Paturēt īpašumtiesības'), href: at(locale, 'D10-AGENT/overview'), kind: 'quiet' },
          fields: [
            {
              name: 'receiver',
              label: x('Receiving owner', 'Принимающий владелец', 'Saņemošais īpašnieks'),
              value: MAIL,
              type: 'email',
              required: true,
              hint: x(`${taker} signs in to PactLatch and decides in their own cabinet.`, `${taker} входит в PactLatch и решает в своём кабинете.`, `${taker} pierakstās PactLatch un lemj savā kabinetā.`),
            },
          ],
        },
      ],
    }),
    awaiting: () => ({
      title: x('The transfer needs both decisions', 'Передаче нужны оба решения', 'Nodošanai vajadzīgi abi lēmumi'),
      crumb,
      lead: x(
        `You are still the owner. ${taker} has no access to Atlas yet, and holding the link accepts nothing.`,
        `Владелец по-прежнему вы. У ${taker} пока нет доступа к Atlas, а сама ссылка ничего не принимает.`,
        `Īpašnieks joprojām esat jūs. ${taker} vēl nav piekļuves Atlas, un saite pati neko nepieņem.`,
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('Two decisions by two people', 'Два решения двух людей', 'Divu cilvēku divi lēmumi'),
          head: [x('Person', 'Человек', 'Cilvēks'), x('Decision', 'Решение', 'Lēmums'), t.cols.state],
          rows: [
            { cells: [giver, x('Gives Atlas', 'Передаёт Atlas', 'Nodod Atlas'), { text: x('Made', 'Принято', 'Pieņemts'), tone: 'held', note: d.earlier }] },
            { cells: [taker, x('Receives Atlas', 'Принимает Atlas', 'Saņem Atlas'), { text: x('Not made yet', 'Ещё не принято', 'Vēl nav pieņemts'), tone: 'open' }] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [deadline, d.until],
            [x('Link sent to', 'Ссылка отправлена на', 'Saite nosūtīta uz'), MAIL],
            [x('Access of the receiver', 'Доступ принимающей стороны', 'Saņēmēja piekļuve'), { text: t.none, tone: 'open' }],
            [x('If the deadline passes', 'Если срок истечёт', 'Ja termiņš beigsies'), x('The offer expires and nothing changes', 'Предложение истекает, ничего не меняется', 'Piedāvājums beidzas, nekas nemainās')],
          ],
        },
      ],
      events: {
        both: x('Both decisions were made', 'Приняты оба решения', 'Pieņemti abi lēmumi'),
        declined: x(`${taker} declines`, `${taker} отказывается`, `${taker} atsakās`),
        expired: x('The deadline passed', 'Срок истёк', 'Termiņš beidzās'),
      },
    }),
    incoming: () => ({
      title: x(`${giver} offers you Atlas`, `${giver} предлагает вам Atlas`, `${giver} piedāvā jums Atlas`),
      crumb,
      frame: { user: taker },
      lead: x(
        `This is the cabinet of ${taker}. Nothing is yours until you accept, and opening this page accepted nothing.`,
        `Это кабинет ${taker}. Вы открыли страницу, но ещё ничего не приняли: до вашего решения Atlas вам не принадлежит.`,
        `Šis ir ${taker} kabinets. Kamēr neesat pieņēmis, jums nekas nepieder, un šīs lapas atvēršana neko nepieņēma.`,
      ),
      blocks: [
        {
          kind: 'pairs',
          sides: [
            {
              title: x('Offered to you', 'Вам предлагают', 'Jums piedāvā'),
              rows: [
                [t.cols.agent, agent.name],
                [t.cols.publisher, [{ text: agent.publisher, code: true }, { text: t.domainOk, tone: 'held' }]],
                [t.cols.version, { text: t.unverified, tone: 'open' }],
                [t.cols.history, x('The record of what Atlas did', 'Запись того, что делал Atlas', 'Ieraksts par Atlas paveikto')],
              ],
            },
            {
              title: x('Does not come with it', 'Что не передаётся', 'Kas netiek nodots'),
              rows: [
                [x(`Consents of ${giver}`, `Согласия ${giver}`, `${giver} piekrišanas`), { text: carried, withheld: true }],
                [x('Access to services', 'Доступ к сервисам', 'Piekļuve pakalpojumiem'), { text: x('None. You connect each service yourself.', 'Нет. Каждый сервис вы подключаете сами.', 'Nav. Katru pakalpojumu pievienojat pats.'), withheld: true }],
                [x(`Authority of ${giver}`, `Полномочия ${giver}`, `${giver} pilnvaras`), { text: x('Ends when you accept', 'Прекращаются, когда вы примете', 'Beidzas, kad pieņemat'), withheld: true }],
              ],
            },
          ],
        },
        { kind: 'facts', rows: [[deadline, d.until]] },
      ],
      acts: {
        accept: {
          text: x('Accept Atlas', 'Принять Atlas', 'Pieņemt Atlas'),
          says: x(
            'You become the owner. Atlas has no access anywhere until you connect a service.',
            'Вы становитесь владельцем. Доступа у Atlas не будет нигде, пока вы не подключите сервис.',
            'Jūs kļūstat par īpašnieku. Atlas nekur nav piekļuves, līdz pievienojat pakalpojumu.',
          ),
        },
        decline: {
          text: x('Decline', 'Отказаться', 'Atteikties'),
          says: x(
            `Nothing changes. ${giver} remains the owner and is told that you declined.`,
            `Ничего не меняется. Владельцем остаётся ${giver}, ему сообщат об отказе.`,
            `Nekas nemainās. Īpašnieks paliek ${giver}, un viņam paziņo par atteikumu.`,
          ),
        },
      },
    }),
    completed: () => ({
      title: x('Atlas was transferred', 'Atlas передан', 'Atlas ir nodots'),
      crumb,
      lead: x(
        `${taker} is the owner now. The authority of ${giver} over Atlas ended, and no consent or access moved.`,
        `Владелец теперь ${taker}. Полномочия ${giver} в отношении Atlas прекращены, согласия и доступы не перенесены.`,
        `Īpašnieks tagad ir ${taker}. ${giver} pilnvaras pār Atlas ir beigušās, piekrišanas un piekļuves nav pārnestas.`,
      ),
      marks: [
        [t.cols.owner, { text: taker, tone: 'held' }],
        [x('Former owner', 'Прежний владелец', 'Iepriekšējais īpašnieks'), { text: x('Authority ended', 'Полномочия прекращены', 'Pilnvaras beigušās'), tone: 'over' }],
        [x('Consents', 'Согласия', 'Piekrišanas'), { text: x('Not carried over', 'Не перенесены', 'Nav pārnestas'), tone: 'open' }],
        [t.cols.connections, { text: t.none, tone: 'open' }],
      ],
      blocks: [
        { kind: 'head', text: x('Basis in the log', 'Основание в журнале', 'Pamats žurnālā') },
        {
          kind: 'history',
          items: [
            { time: d.earlier, who: giver, what: x('Offered to give Atlas.', 'Предложение передать Atlas.', 'Piedāvājums nodot Atlas.') },
            { time: d.now, who: taker, what: x('Accepted in their own cabinet.', 'Принятие в своём кабинете.', 'Pieņemšana savā kabinetā.') },
            { time: d.now, who: 'PactLatch', what: x('Changed the owner. Basis: two decisions by two signed-in people.', 'Владелец изменён. Основание: два решения двух вошедших людей.', 'Īpašnieks nomainīts. Pamats: divu pierakstījušos cilvēku divi lēmumi.') },
          ],
        },
      ],
      acts: { open: x('Open Atlas', 'Открыть Atlas', 'Atvērt Atlas') },
    }),
    declined: () => ({
      title: x('The transfer was declined', 'Передача отклонена', 'Nodošana noraidīta'),
      crumb,
      lead: x(
        `${taker} declined. ${giver} is still the owner, and no consent, access or key changed.`,
        `Принимающая сторона, ${taker}, отказалась. Владельцем остаётся ${giver}, согласия, доступы и ключи не изменились.`,
        `Saņēmēja puse, ${taker}, atteicās. Īpašnieks joprojām ir ${giver}, un neviena piekrišana, piekļuve vai atslēga nav mainījusies.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Declined', 'Отклонено', 'Noraidīts'), d.now],
            [t.cols.owner, { text: giver, tone: 'held' }],
            [x('Offer', 'Предложение', 'Piedāvājums'), x('Closed and kept in the history', 'Закрыто и сохранено в истории', 'Slēgts un saglabāts vēsturē')],
          ],
        },
      ],
      extra: [{ text: t.backAtlas, href: at(locale, 'D10-AGENT/overview'), kind: 'quiet' }],
    }),
    expired: () => ({
      title: x('The offer expired', 'Срок предложения истёк', 'Piedāvājuma termiņš beidzās'),
      crumb,
      lead: x(
        'Both decisions were not made in time. Nothing changed, and the link no longer works.',
        'Оба решения не были приняты в срок. Ничего не изменилось, ссылка больше не действует.',
        'Abi lēmumi netika pieņemti laikā. Nekas nav mainījies, un saite vairs nedarbojas.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Expired', 'Истёк', 'Beidzās'), d.until],
            [t.cols.owner, { text: giver, tone: 'held' }],
            [x('Decision of the receiver', 'Решение принимающей стороны', 'Saņēmēja lēmums'), { text: x('Not made', 'Не принято', 'Nav pieņemts'), tone: 'over' }],
          ],
        },
      ],
      extra: [{ text: x('Start a new transfer', 'Начать новую передачу', 'Sākt jaunu nodošanu'), href: w.state('start'), kind: 'quiet' }],
    }),
  };
  return states[state]?.();
};

const publishers: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const title = x('Publishers', 'Издатели', 'Izdevēji');
  const domain = agent.publisher;
  const copy = { action: x('Copy', 'Скопировать', 'Kopēt'), done: x('Copied.', 'Скопировано.', 'Nokopēts.'), failed: x('Not copied. The text is selected: press Ctrl+C.', 'Не скопировано. Текст выделен: нажмите Ctrl+C.', 'Nav nokopēts. Teksts ir iezīmēts: nospiediet Ctrl+C.') };
  const lookedUp = x('Looked up', 'Запрашивается', 'Tiek prasīts');
  const expected = x('Expected value', 'Ожидаемое значение', 'Gaidāmā vērtība');
  const checked = x('Checked', 'Проверено', 'Pārbaudīts');
  const servicesSee = x('Services see', 'Сервисы видят', 'Pakalpojumi redz');
  const toList: Link[] = [{ text: x('Back to publishers', 'К издателям', 'Atpakaļ pie izdevējiem'), href: w.state('list'), kind: 'quiet' }];
  const prove: Link[] = [{ text: t.proveDomain, href: w.state('verify'), kind: 'quiet' }];
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title,
      lead: x(
        'A publisher is where a build comes from. That is a separate fact from who owns an agent.',
        'Издатель — это источник сборки. Кто владеет агентом — отдельный факт.',
        'Izdevējs ir būvējuma izcelsme. Tas, kam pieder aģents, ir atsevišķs fakts.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('2 publishers of your agents', '2 издателя ваших агентов', '2 jūsu aģentu izdevēji'),
          head: [t.cols.publisher, t.cols.proof, t.cols.agent, x('Last check', 'Последняя проверка', 'Pēdējā pārbaude')],
          rows: [
            { cells: [{ text: domain, href: w.state('verified') }, { text: t.domainOk, tone: 'held' }, { text: agent.name, note: x(`owner: ${PEOPLE.owner}`, `владелец: ${PEOPLE.owner}`, `īpašnieks: ${PEOPLE.owner}`) }, d.yesterday] },
            {
              cells: [
                { text: t.unknown, href: w.state('unknown') },
                { text: x('Not proved', 'Не подтверждён', 'Nav pierādīts'), tone: 'open', note: x('no domain declared', 'домен не заявлен', 'domēns nav deklarēts') },
                { text: 'Courier', note: x(`owner: ${ORG.name}`, `владелец: ${ORG.name}`, `īpašnieks: ${ORG.name}`) },
                x('Never run', 'Не проводилась', 'Nav veikta'),
              ],
            },
          ],
        },
      ],
      extra: prove,
    }),
    verify: () => ({
      title: t.proveDomain,
      lead: x(
        `Show that you control ${domain} in one of two ways. The proof covers this domain only: it says nothing about a person or a build.`,
        `Покажите, что вы управляете доменом ${domain}, одним из двух способов. Подтверждение относится только к этому домену: о человеке или сборке оно ничего не говорит.`,
        `Parādiet, ka pārvaldāt domēnu ${domain}, vienā no diviem veidiem. Pierādījums attiecas tikai uz šo domēnu: par cilvēku vai būvējumu tas neko nesaka.`,
      ),
      blocks: [
        { kind: 'head', text: t.dnsTxt },
        { kind: 'code', label: t.dnsTxt, text: `${RECORD.host}. 300 IN TXT "${RECORD.value}"`, copy },
        { kind: 'head', text: t.wellKnown },
        { kind: 'facts', rows: [[x('Address of the file', 'Адрес файла', 'Faila adrese'), { text: RECORD.file, code: true }]] },
        { kind: 'code', label: x('Content of the file', 'Содержимое файла', 'Faila saturs'), text: RECORD.value, copy },
        { kind: 'facts', rows: [[x('Checks run so far', 'Проведено проверок', 'Veiktās pārbaudes'), { text: x('None. Nothing is confirmed yet.', 'Ни одной. Пока ничего не подтверждено.', 'Nevienas. Vēl nekas nav apstiprināts.'), tone: 'open' }]] },
        {
          kind: 'form',
          action: w.to('check'),
          submit: x('Check the record', 'Проверить запись', 'Pārbaudīt ierakstu'),
          fields: [
            {
              name: 'way',
              label: x('What to check', 'Что проверить', 'Ko pārbaudīt'),
              value: 'dns',
              choices: [
                ['dns', t.dnsTxt, x('PactLatch asks the DNS for the record above.', 'PactLatch запрашивает в DNS запись, показанную выше.', 'PactLatch prasa DNS augstāk parādīto ierakstu.')],
                ['https', t.wellKnown, x('PactLatch fetches the file over HTTPS.', 'PactLatch загружает файл по HTTPS.', 'PactLatch ielādē failu, izmantojot HTTPS.')],
              ],
            },
          ],
        },
      ],
    }),
    checking: () => ({
      title: x(`Checking ${domain}`, `Проверяем ${domain}`, `Pārbauda ${domain}`),
      lead: x(
        'PactLatch is asking the DNS for the record. Nothing is confirmed until the answer arrives.',
        'PactLatch запрашивает запись в DNS. Пока ответ не пришёл, ничего не подтверждено.',
        'PactLatch prasa ierakstu DNS. Kamēr atbilde nav saņemta, nekas nav apstiprināts.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [lookedUp, { text: RECORD.host, code: true }],
            [expected, { text: RECORD.value, code: true }],
            [x('Started', 'Начато', 'Sākts'), d.now],
            [t.cols.proof, { text: x('Being checked', 'Проверяется', 'Tiek pārbaudīts'), tone: 'open' }],
          ],
        },
        { kind: 'busy', text: x('Waiting for the DNS answer.', 'Ждём ответ DNS.', 'Gaida DNS atbildi.'), rows: 1 },
      ],
      events: { ok: x('The record was found and matches', 'Запись найдена и совпадает', 'Ieraksts atrasts un sakrīt'), failed: x('The record was not found', 'Запись не найдена', 'Ieraksts nav atrasts') },
    }),
    verified: () => ({
      title: x(`${domain} is confirmed`, `Домен ${domain} подтверждён`, `Domēns ${domain} ir apstiprināts`),
      lead: x(
        'The DNS record matched. This proves control of the domain and nothing else: not the authority of any user, and not any version.',
        'Запись DNS совпала. Это подтверждает управление доменом и больше ничего: ни полномочий пользователя, ни какой-либо версии.',
        'DNS ieraksts sakrita. Tas pierāda domēna pārvaldību un neko vairāk: ne lietotāja pilnvaras, ne kādu versiju.',
      ),
      marks: [
        [t.cols.publisher, { text: t.domainOk, tone: 'held' }],
        [x('Authority of a user', 'Полномочия пользователя', 'Lietotāja pilnvaras'), { text: x('Not shown by this', 'Этим не подтверждаются', 'Ar šo netiek apliecinātas'), tone: 'open' }],
        [t.cols.version, { text: t.unverified, tone: 'open' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [checked, d.now],
            [x('Way', 'Способ', 'Veids'), t.dnsTxt],
            [x('Record found', 'Найденная запись', 'Atrastais ieraksts'), { text: RECORD.value, code: true }],
            [x('Covers', 'Относится к', 'Attiecas uz'), x(`${domain} only`, `только ${domain}`, `tikai ${domain}`)],
            [x('Agents of this publisher', 'Агенты этого издателя', 'Šī izdevēja aģenti'), agent.name],
          ],
        },
      ],
      extra: toList,
    }),
    failed: () => ({
      title: x('The record was not found', 'Запись не найдена', 'Ieraksts nav atrasts'),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Nothing was confirmed', 'Ничего не подтверждено', 'Nekas nav apstiprināts'),
          text: x(
            'The domain is still not proved. No agent and no connection changed.',
            'Домен по-прежнему не подтверждён. Ни один агент и ни одно подключение не изменились.',
            'Domēns joprojām nav pierādīts. Neviens aģents un neviens savienojums nav mainījies.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [lookedUp, { text: RECORD.host, code: true }],
            [expected, { text: RECORD.value, code: true }],
            [x('Found', 'Найдено', 'Atrasts'), x('No TXT record with this value', 'Нет записи TXT с таким значением', 'Nav TXT ieraksta ar šādu vērtību')],
            [checked, d.now],
            [
              x('What to do', 'Что сделать', 'Ko darīt'),
              x(
                'Add the record exactly as shown, then check again. A new DNS record can take time to appear.',
                'Добавьте запись в точности как показано и проверьте снова. Новая запись DNS может появиться не сразу.',
                'Pievienojiet ierakstu tieši tā, kā parādīts, un pārbaudiet vēlreiz. Jauns DNS ieraksts var parādīties ne uzreiz.',
              ),
            ],
          ],
        },
      ],
      extra: [{ text: x('Show the record', 'Показать запись', 'Rādīt ierakstu'), href: w.state('verify'), kind: 'primary' }],
    }),
    unknown: () => ({
      title: x('Unknown publisher', 'Неизвестный издатель', 'Nezināms izdevējs'),
      lead: x(
        'Courier names no publisher that can be checked. It is shown as unknown to you and to every service, and the field is never left out.',
        'Courier не называет издателя, которого можно проверить. И вам, и каждому сервису он показан как неизвестный, и это поле никогда не скрывается.',
        'Courier nenosauc izdevēju, ko var pārbaudīt. Gan jums, gan katram pakalpojumam tas tiek rādīts kā nezināms, un šis lauks nekad netiek izlaists.',
      ),
      marks: [
        [t.cols.publisher, { text: t.unknown, tone: 'open' }],
        [t.cols.ownership, { text: x(`${ORG.name}, confirmed`, `${ORG.name}, подтверждено`, `${ORG.name}, apstiprinātas`), tone: 'held' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.cols.agent, { text: 'Courier', note: x('version 0.9, live environment', 'версия 0.9, боевая среда', 'versija 0.9, darba vide') }],
            [x('Declared domain', 'Заявленный домен', 'Deklarētais domēns'), t.none],
            [servicesSee, x('Publisher unknown', 'Издатель неизвестен', 'Izdevējs nezināms')],
          ],
        },
      ],
      extra: prove,
    }),
    'domain-disputed': () => ({
      title: x(`${domain} is disputed`, `Домен ${domain} оспаривается`, `Domēns ${domain} tiek apstrīdēts`),
      lead: x(
        'Control of the domain is disputed. The publisher mark stopped, and no new agent or version can be bound to this domain.',
        'Управление доменом оспаривается. Отметка издателя снята, и новых агентов или версии к этому домену привязать нельзя.',
        'Domēna pārvaldība tiek apstrīdēta. Izdevēja atzīme ir apturēta, un šim domēnam nevar piesaistīt jaunus aģentus vai versijas.',
      ),
      marks: [
        [t.cols.proof, { text: x('Disputed', 'Оспаривается', 'Apstrīdēts'), tone: 'alert' }],
        [x('Publisher mark', 'Отметка издателя', 'Izdevēja atzīme'), { text: x('Stopped', 'Снята', 'Apturēta'), tone: 'over' }],
        [x('New bindings', 'Новые привязки', 'Jaunas piesaistes'), { text: x('Stopped', 'Остановлены', 'Apturētas'), tone: 'over' }],
        [x('Ownership of Atlas', 'Владение Atlas', 'Atlas īpašumtiesības'), { text: x('Not affected', 'Не затронуто', 'Nav skartas'), tone: 'held' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Last confirmed', 'Последнее подтверждение', 'Pēdējais apstiprinājums'), d.yesterday],
            [x('Found now', 'Обнаружено сейчас', 'Atrasts tagad'), { text: x('The record is missing', 'Запись отсутствует', 'Ieraksta nav'), note: d.now }],
            [servicesSee, x('Publisher not confirmed', 'Издатель не подтверждён', 'Izdevējs nav apstiprināts')],
            [x('Connections of Atlas', 'Подключения Atlas', 'Atlas savienojumi'), x('Not ended by this. Each service applies its own policy.', 'Этим не прекращаются. Каждый сервис применяет свою политику.', 'Ar šo netiek izbeigti. Katrs pakalpojums piemēro savu politiku.')],
          ],
        },
      ],
      acts: { report: { text: x('Report abuse', 'Сообщить о нарушении', 'Ziņot par pārkāpumu'), kind: 'primary' } },
      extra: [{ text: x('Prove the domain again', 'Подтвердить домен заново', 'Pierādīt domēnu vēlreiz'), href: w.state('verify'), kind: 'quiet' }],
    }),
    empty: () => ({
      title,
      blocks: [
        {
          kind: 'empty',
          title: x('No publisher yet', 'Издателей пока нет', 'Izdevēju vēl nav'),
          text: x(
            'A publisher is the domain a build comes from. The first one appears when you register an agent and name its publisher.',
            'Издатель — это домен, с которого приходит сборка. Первый появится, когда вы зарегистрируете агента и назовёте его издателя.',
            'Izdevējs ir domēns, no kura nāk būvējums. Pirmais parādās, kad reģistrējat aģentu un nosaucat tā izdevēju.',
          ),
        },
      ],
    }),
  };
  return states[state]?.();
};

const publicCard: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const crumb = agent.name;
  const title = x('Public card', 'Публичная карточка', 'Publiskā kartīte');
  const search = x('Public search', 'Публичный поиск', 'Publiskā meklēšana');
  // The four fields of the card, the same in the preview and after publishing.
  const shown: Rows = [
    [x('Name', 'Имя', 'Nosaukums'), agent.name],
    [x('What it does', 'Что он делает', 'Ko tas dara'), t.does],
    [t.cols.publisher, [{ text: agent.publisher, code: true }, { text: t.domainOk, tone: 'held' }]],
    [t.cols.version, { text: t.unverified, tone: 'open' }],
  ];
  const offCard: Cell = { text: x('Not on the card', 'На карточке нет', 'Kartītē nav'), withheld: true };
  const states: Record<string, () => AppSpec> = {
    off: () => ({
      title,
      crumb,
      lead: x(
        'Atlas has no public card, so nothing about it is public. A card is voluntary: every connection works without one.',
        'У Atlas нет публичной карточки, поэтому о нём ничего не опубликовано. Карточка добровольна: все подключения работают и без неё.',
        'Atlas nav publiskas kartītes, tāpēc par to nekas nav publisks. Kartīte ir brīvprātīga: visi savienojumi darbojas arī bez tās.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [title, { text: x('Off', 'Выключена', 'Izslēgta'), tone: 'open' }],
            [search, x('Atlas is not listed', 'Atlas не показывается', 'Atlas netiek rādīts')],
            [x('Set by', 'Кем задано', 'Kas iestatīja'), x('The default. You have never published a card.', 'По умолчанию. Вы ещё не публиковали карточку.', 'Noklusējums. Jūs vēl neesat publicējis kartīti.')],
            [t.cols.connections, x('Managed apart from the card', 'Управляются отдельно от карточки', 'Tiek pārvaldīti atsevišķi no kartītes')],
          ],
        },
      ],
      acts: { preview: { text: x('Preview a card', 'Показать предпросмотр', 'Priekšskatīt kartīti'), kind: 'quiet' } },
    }),
    preview: () => ({
      title: x('Preview of the public card', 'Предпросмотр публичной карточки', 'Publiskās kartītes priekšskatījums'),
      crumb,
      lead: x(
        'These four fields are everything the public would see. Nothing is published until you decide.',
        'Эти четыре поля — всё, что увидит публика. Пока вы не решили, ничего не опубликовано.',
        'Šie četri lauki ir viss, ko redzētu publika. Kamēr neesat izlēmis, nekas netiek publicēts.',
      ),
      blocks: [
        {
          kind: 'pairs',
          sides: [
            { title: x('Would become public', 'Станет публичным', 'Kļūtu publisks'), rows: shown },
            {
              title: x('Never public', 'Никогда не публикуется', 'Nekad nav publisks'),
              rows: [
                [t.ownerName, t.no],
                [t.globalId, t.no],
                [x('Connections and names at services', 'Подключения и имена в сервисах', 'Savienojumi un vārdi pakalpojumos'), t.no],
                [t.keysOf, t.no],
                [t.cols.history, t.no],
              ],
            },
          ],
        },
      ],
      acts: {
        publish: {
          text: x('Publish the card', 'Опубликовать карточку', 'Publicēt kartīti'),
          says: x(
            'These four fields become public and searchable. You can unpublish the card later.',
            'Эти четыре поля становятся публичными и доступными в поиске. Позже карточку можно снять с публикации.',
            'Šie četri lauki kļūst publiski un atrodami meklēšanā. Vēlāk kartīti var noņemt no publikācijas.',
          ),
        },
        cancel: {
          text: x('Keep it private', 'Оставить закрытым', 'Atstāt privātu'),
          says: x('Nothing is published. Atlas stays out of public search.', 'Ничего не публикуется. Atlas не появляется в публичном поиске.', 'Nekas netiek publicēts. Atlas neparādās publiskajā meklēšanā.'),
        },
      },
    }),
    published: () => ({
      title: x('The card is public', 'Карточка опубликована', 'Kartīte ir publiska'),
      crumb,
      lead: x(
        'Four fields of Atlas are public. The card lists no connection and carries no identifier that services could match.',
        'Публичны четыре поля Atlas. На карточке нет списка подключений и нет идентификатора, по которому сервисы могли бы сопоставить агента.',
        'Publiski ir četri Atlas lauki. Kartītē nav savienojumu saraksta un nav identifikatora, pēc kura pakalpojumi varētu aģentu salīdzināt.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [...shown, [x('Published', 'Опубликована', 'Publicēta'), d.now], [t.cols.connections, offCard], [t.cols.id, offCard]],
        },
      ],
      acts: {
        unpublish: { text: x('Unpublish the card', 'Снять с публикации', 'Noņemt no publikācijas'), kind: 'quiet' },
        directory: { text: x('Open in the directory', 'Открыть в каталоге', 'Atvērt katalogā'), kind: 'plain' },
      },
    }),
    unpublished: () => ({
      title: x('The card was unpublished', 'Карточка снята с публикации', 'Kartīte noņemta no publikācijas'),
      crumb,
      lead: x(
        'Atlas is out of public search. Its three connections keep working, each under its own policy.',
        'Atlas убран из публичного поиска. Три его подключения продолжают работать, каждое по своей политике.',
        'Atlas ir izņemts no publiskās meklēšanas. Tā trīs savienojumi turpina darboties, katrs pēc savas politikas.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Unpublished', 'Снята', 'Noņemta'), d.now],
            [search, { text: x('Not listed', 'Не показывается', 'Netiek rādīts'), tone: 'over' }],
            [x('Copies made while it was public', 'Копии, сделанные за время публикации', 'Kopijas, kas veiktas publicēšanas laikā'), x('Not removed by this', 'Этим не удаляются', 'Ar šo netiek dzēstas')],
          ],
        },
        t.linked(x('3 connections, not affected', '3 подключения, не затронуты', '3 savienojumi, nav skarti')),
      ],
      extra: [{ text: x('Back to the card', 'К карточке', 'Atpakaļ pie kartītes'), href: w.state('off'), kind: 'quiet' }],
    }),
  };
  return states[state]?.();
};

export const d10: Record<string, Entry> = {
  'D10-AGENT': { build: agentCard, frame: 'console', nav: 'agents', base: 'overview', noun: ['the agent', 'агент', 'aģents'], part: ['The last activity at each service', 'последняя активность в каждом сервисе', 'pēdējā darbība katrā pakalpojumā'] },
  'D10-PASSPORT': { build: pass, frame: 'console', nav: 'agents', base: 'owner-view', noun: ['the passport', 'паспорт', 'pase'], part: ['The time of the last presentation', 'время последнего предъявления', 'pēdējās uzrādīšanas laiks'] },
  'D10-INSTANCES': { build: instances, frame: 'console', nav: 'agents', base: 'list', noun: ['the instances', 'экземпляры', 'eksemplāri'], part: ['The last sign-in of each instance', 'последний вход каждого экземпляра', 'katra eksemplāra pēdējā pierakstīšanās'] },
  'D10-VERSIONS': { build: versions, frame: 'console', nav: 'agents', base: 'history', noun: ['the versions', 'версии', 'versijas'], part: ['The checksum of each build', 'контрольная сумма каждой сборки', 'katra būvējuma kontrolsumma'] },
  'D10-TRANSFER': { build: transfer, frame: 'console', nav: 'agents', base: 'start', noun: ['the transfer', 'передача', 'nodošana'], part: ['The earlier transfer offers', 'прежние предложения передачи', 'iepriekšējie nodošanas piedāvājumi'] },
  'D10-PUBLISHERS': { build: publishers, frame: 'console', nav: 'publishers', base: 'list', noun: ['the publishers', 'издатели', 'izdevēji'], part: ['The number of versions of each publisher', 'число версий каждого издателя', 'katra izdevēja versiju skaits'] },
  'D10-CARD': { build: publicCard, frame: 'console', nav: 'agents', base: 'off', noun: ['the public card', 'публичная карточка', 'publiskā kartīte'], part: ['The history of the card', 'история карточки', 'kartītes vēsture'] },
};
