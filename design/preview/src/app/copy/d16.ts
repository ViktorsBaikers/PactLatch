// D16: the path of somebody who owns a site or an API. The installation wizard, the move between profiles, a dry run of a policy and the sandbox.
// Every site, version, member, policy and number is fictional.
import { agent, money, SITES, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import { PEOPLE, when } from './common';
import { clock, disclosed, unsent, withheld } from './d10';
import { HOSTS, PKG_VERSION, pick3 } from './hosts';
import { proof } from './proof';

const WP = HOSTS.WP;
const WOO = HOSTS.WOO;
const forum = SITES.forum;
const ISSUER = 'https://id.quayforum.example';
const INSTANCE = 'id.quayforum.example';
// The member the wizard's own test agent becomes. Atlas registers after it, as member-42.
const TEST = 'member-41';
const META = `${forum.domain}/forum/.well-known/pactlatch.json`;
const EXT = 'ext.example/escrow';
const DOC = `{
  "origin": "https://${forum.domain}",
  "base_path": "/forum",
  "version": "1.0",
  "profiles": ["L1"],
  "issuers": ["${ISSUER}"],
  "sign_in_methods": ["passport"]
}`;
const CLI = ['pactlatch connector init --from openapi.yaml --name merchant', 'pactlatch connector test merchant --sandbox', 'pactlatch doctor'].join('\n');

type Ring = 'on' | 'asked' | 'off' | 'none';
type LevelId = 'l1' | 'l2' | 'l3' | 'l4' | 'observe';
const ORDER: LevelId[] = ['l1', 'l2', 'l3', 'l4', 'observe'];

const words = (locale: Locale) => {
  const x = say3(locale);
  const level = proof(locale).profiles;
  const status: Record<Ring, Cell> = {
    on: { text: x('On', 'Включён', 'Ieslēgts'), tone: 'lit' },
    asked: { text: x('Being added', 'Добавляется', 'Tiek pievienots'), tone: 'open' },
    off: { text: x('Off', 'Выключен', 'Izslēgts'), tone: 'open' },
    none: { text: x('Not chosen', 'Не выбран', 'Nav izvēlēts'), tone: 'open' },
  };
  const never: Cell = { text: x('Never', 'Никогда', 'Nekad'), withheld: true };
  return {
    frame: { org: WP.site, user: PEOPLE.admin, bare: true },
    next: x('Next', 'Далее', 'Tālāk'),
    back: x('Back', 'Назад', 'Atpakaļ'),
    test: x('Test', 'Тест', 'Tests'),
    role: pick3(locale, WP.agentRole),
    pkg: pick3(locale, WP.pkg),
    never,
    marked: { text: x('Marked as an agent', 'Отмечен как агент', 'Atzīmēts kā aģents'), tone: 'held' } as Cell,
    blocked: x('Blocked at this site', 'Заблокирован на этом сайте', 'Bloķēts šajā vietnē'),
    refused: x('Sign-in refused: blocked at this site', 'Вход отклонён: заблокирован на этом сайте', 'Pierakstīšanās noraidīta: bloķēts šajā vietnē'),
    untouched: x('Untouched', 'Не затронут', 'Nav skarts'),
    people: x("People's sign-in", 'Вход людей', 'Cilvēku pierakstīšanās'),
    subject: x('Local subject', 'Местный субъект', 'Vietējais subjekts'),
    member: x('Local member', 'Местный участник', 'Vietējais dalībnieks'),
    given: x('Role given here', 'Роль на этом сайте', 'Šeit piešķirtā loma'),
    drafts: x(`${pick3(locale, WP.agentRole)}: drafts only`, `${pick3(locale, WP.agentRole)}: только черновики`, `${pick3(locale, WP.agentRole)}: tikai melnraksti`),
    ownerName: x("The owner's name", 'Имя владельца', 'Īpašnieka vārds'),
    globalId: x('The global identifier', 'Глобальный идентификатор', 'Globālais identifikators'),
    instance: x('Your PactLatch instance', 'Ваш сервер PactLatch', 'Jūsu PactLatch serveris'),
    demo: proof(locale).demo,
    level,
    copy: { action: x('Copy', 'Скопировать', 'Kopēt'), done: x('Copied.', 'Скопировано.', 'Nokopēts.'), failed: x('Not copied. The text is selected: press Ctrl+C.', 'Не скопировано. Текст выделен: нажмите Ctrl+C.', 'Nav nokopēts. Teksts ir iezīmēts: nospiediet Ctrl+C.') },
    // The five rings of one connection, L1 first. said: a status that needs its own word or its reason.
    levels: (l1: Ring, l2: Ring, l3: Ring, l4: Ring, observe: Ring, said: Partial<Record<LevelId, Cell>> = {}): Block => {
      const rings: Record<LevelId, Ring> = { l1, l2, l3, l4, observe };
      return { kind: 'levels', label: x('Profiles', 'Профили', 'Profili'), items: ORDER.map((id) => ({ id, name: level[id].name, says: level[id].says, status: said[id] ?? status[rings[id]], ring: rings[id] })) };
    },
  };
};

const wizard: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const frame = t.frame;
  const steps = (n: number): Block => ({
    kind: 'steps',
    label: x('Steps of the installation', 'Шаги установки', 'Instalācijas soļi'),
    items: [x('Goal', 'Цель', 'Mērķis'), x('Package', 'Пакет', 'Pakotne'), x('Metadata', 'Метаданные', 'Metadati'), x('First agent', 'Первый агент', 'Pirmais aģents'), x('Repeat sign-in', 'Повторный вход', 'Atkārtota pierakstīšanās'), x('Block test', 'Тест блокировки', 'Bloķēšanas tests'), x('Done', 'Готово', 'Gatavs')],
    at: n,
  });
  const back = { text: t.back, kind: 'plain' as const };
  const toResult = { text: x('Back to the result', 'К результату', 'Atpakaļ pie rezultāta'), kind: 'plain' as const };
  const day = (time: string) => `${d.registered}, ${time} EET`;
  const member: Cell = { text: TEST, code: true };
  const found = (what?: string): Cell => ({ text: what ? x(`Found: ${what}`, `Найдено: ${what}`, `Atrasts: ${what}`) : x('Found', 'Найдено', 'Atrasts'), tone: 'held' });
  const no: Cell = { text: x('Not the cause', 'Не причина', 'Nav cēlonis'), tone: 'held' };
  const nothing = x('Nothing to do', 'Ничего не нужно', 'Nekas nav jādara');
  const again = x('Check again', 'Проверить снова', 'Pārbaudīt vēlreiz');
  // The first step as a form. top: the message of an answer that was not saved, above the same form.
  const goaled = (top?: Block[]): AppSpec => ({
    title: x('Set up agent sign-in', 'Настройка входа агентов', 'Aģentu pierakstīšanās iestatīšana'),
    frame,
    lead: x('Nothing is registered at any outside cloud, and people keep their own sign-in.', 'Ни в каком внешнем облаке ничего не регистрируется, а вход людей остаётся прежним.', 'Nevienā ārējā mākonī nekas netiek reģistrēts, un cilvēku pierakstīšanās paliek, kāda bija.'),
    top: [steps(0), ...(top ?? [])],
    blocks: [
      {
        kind: 'form',
        action: w.to('next'),
        submit: t.next,
        fields: [
          {
            name: 'goal',
            label: x('What do you want agents to do here?', 'Что агенты должны делать на этом сайте?', 'Ko aģentiem šeit jādara?'),
            value: 'l1',
            choices: [
              ['l1', x('Sign in as themselves', 'Входить от своего имени', 'Pierakstīties pašiem'), t.level.l1.name],
              ['l2', x('Act for a person', 'Действовать от имени человека', 'Rīkoties cilvēka vārdā'), t.level.l2.name],
              ['l3', x('Do agreed actions', 'Выполнять согласованные действия', 'Veikt saskaņotas darbības'), t.level.l3.name],
              ['l4', x('Prove results', 'Доказывать результаты', 'Pierādīt rezultātus'), t.level.l4.name],
              ['observe', x('Only check results', 'Только проверять результаты', 'Tikai pārbaudīt rezultātus'), t.level.observe.name],
            ],
          },
        ],
      },
      {
        kind: 'facts',
        rows: [
          [x('Asked of this site', 'Нужно от этого сайта', 'Vajadzīgs no šīs vietnes'), x('Create members marked as agents, give them one role, block them here', 'Создавать участников с отметкой «агент», давать им одну роль, блокировать их здесь', 'Veidot dalībniekus ar atzīmi «aģents», dot tiem vienu lomu, bloķēt tos šeit')],
          [x('Not needed', 'Не нужно', 'Nav vajadzīgs'), x('L2, L3 and L4, orders, payments, a fact source', 'L2, L3 и L4, заказы, платежи, источник фактов', 'L2, L3 un L4, pasūtījumi, maksājumi, faktu avots')],
          [x('Outside cloud', 'Внешнее облако', 'Ārējais mākonis'), [x('None. Your PactLatch instance:', 'Нет. Ваш сервер PactLatch:', 'Nav. Jūsu PactLatch serveris:'), { text: INSTANCE, code: true }]],
        ],
      },
    ],
  });
  const trial = { text: x('Try it in the sandbox first', 'Сначала попробовать в песочнице', 'Vispirms izmēģināt smilškastē'), kind: 'plain' as const };
  const states: Record<string, () => AppSpec> = {
    goal: () => ({ ...goaled(), acts: { sandbox: trial }, events: { 'not-sent': x('The answer could not be saved', 'Ответ не удалось сохранить', 'Atbildi neizdevās saglabāt') } }),
    'goal-not-sent': () => ({ ...goaled(unsent(locale, w.pair, x('Your answer was not saved', 'Ваш ответ не сохранён', 'Jūsu atbilde nav saglabāta'))), acts: { sandbox: trial } }),
    package: () => ({
      title: x(`Package for ${WP.platform} ${WP.version}`, `Пакет для ${WP.platform} ${WP.version}`, `Pakotne platformai ${WP.platform} ${WP.version}`),
      frame,
      lead: x(
        `The ${t.pkg} ${PKG_VERSION} fits this site. One prerequisite is missing, and nothing is enabled until it is found.`,
        `Этому сайту подходит ${t.pkg} ${PKG_VERSION}. Одного требования не хватает, и пока оно не выполнено, ничего не включается.`,
        `Šai vietnei der ${t.pkg} ${PKG_VERSION}. Viena priekšnosacījuma trūkst, un līdz tā izpildei nekas netiek ieslēgts.`,
      ),
      top: [
        steps(1),
        {
          kind: 'notice',
          alert: true,
          title: x('Outbound requests are blocked', 'Исходящие запросы заблокированы', 'Izejošie pieprasījumi ir bloķēti'),
          text: x(
            `This host refuses outbound HTTPS requests, so the ${t.pkg} cannot reach ${INSTANCE}. Allow them and check again. Nothing was enabled.`,
            `Хост не пропускает исходящие HTTPS-запросы, поэтому ${t.pkg} не достаёт до ${INSTANCE}. Разрешите их и проверьте снова. Ничего не включено.`,
            `Šis resursdators nelaiž cauri izejošos HTTPS pieprasījumus, tāpēc ${t.pkg} nesasniedz ${INSTANCE}. Atļaujiet tos un pārbaudiet vēlreiz. Nekas nav ieslēgts.`,
          ),
        },
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('Prerequisites: 3 found, 1 missing', 'Требования: 3 выполнены, 1 не выполнено', 'Priekšnosacījumi: 3 atrasti, 1 trūkst'),
          head: [x('Prerequisite', 'Требование', 'Priekšnosacījums'), x('Needed', 'Нужно', 'Vajag'), x('State', 'Состояние', 'Stāvoklis')],
          rows: [
            { cells: ['PHP', x('8.2 or newer', '8.2 или новее', '8.2 vai jaunāka'), found('8.3')] },
            { cells: ['HTTPS', x('A valid certificate', 'Действующий сертификат', 'Derīgs sertifikāts'), found()] },
            { cells: [x('Scheduler', 'Планировщик', 'Plānotājs'), x('WP-Cron or a system cron', 'WP-Cron или системный cron', 'WP-Cron vai sistēmas cron'), found('WP-Cron')] },
            { cells: [x('Outbound HTTP client', 'Исходящий HTTP-клиент', 'Izejošais HTTP klients'), x('Requests to your PactLatch instance', 'Запросы к вашему серверу PactLatch', 'Pieprasījumi jūsu PactLatch serverim'), { text: x('Missing: blocked by the host', 'Отсутствует: заблокирован хостом', 'Trūkst: bloķē resursdators'), tone: 'alert' }] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Platform found', 'Найденная платформа', 'Atrastā platforma'), x(`${WP.platform} ${WP.version}, a multisite network with 2 sites`, `${WP.platform} ${WP.version}, сеть из 2 сайтов`, `${WP.platform} ${WP.version}, tīkls ar 2 vietnēm`)],
            [x('Package', 'Пакет', 'Pakotne'), x(`PactLatch ${t.pkg} ${PKG_VERSION}`, `${pick3(locale, WP.pkgCap)} PactLatch ${PKG_VERSION}`, `PactLatch ${t.pkg} ${PKG_VERSION}`)],
            [x('Site in scope', 'Сайт в области действия', 'Vietne tvērumā'), x(`${WP.site}. Quay Notes is not touched.`, `${WP.site}. Quay Notes не затрагивается.`, `${WP.site}. Quay Notes netiek skarta.`)],
            [x('Compatibility', 'Совместимость', 'Saderība'), { text: x('See the card for this version', 'Карточка для этой версии', 'Kartīte šai versijai'), href: w.to('compat') }],
          ],
        },
        { kind: 'head', text: x('Other ways to connect', 'Другие способы подключения', 'Citi pieslēgšanas veidi') },
        {
          kind: 'facts',
          rows: [
            [x('SDK middleware', 'SDK middleware', 'SDK starpprogrammatūra'), x('Inside the code of your own application', 'Внутри кода вашего приложения', 'Jūsu lietotnes kodā')],
            ['Sidecar', x('A separate process beside an application you cannot change', 'Отдельный процесс рядом с приложением, которое нельзя менять', 'Atsevišķs process blakus lietotnei, ko nevar mainīt')],
            ['REST', x('Calls from your own code, in any language', 'Вызовы из вашего кода на любом языке', 'Izsaukumi no jūsu koda jebkurā valodā')],
          ],
        },
      ],
      acts: { next: again, unlisted: { text: x('My system is not listed', 'Системы нет в списке', 'Sistēmas nav sarakstā'), kind: 'plain' }, back },
    }),
    metadata: () => ({
      title: x('Published metadata', 'Опубликованные метаданные', 'Publicētie metadati'),
      frame,
      lead: x(
        'The document this site publishes is checked against its own settings. Its address was given at installation, and nothing is searched for.',
        'Документ, который публикует сайт, сверяется с его же настройками. Адрес задан при установке, по другим адресам ничего не ищется.',
        'Vietnes publicēto dokumentu salīdzina ar tās pašas iestatījumiem. Adrese norādīta instalējot, un citur nekas netiek meklēts.',
      ),
      top: [steps(2)],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Address', 'Адрес', 'Adrese'), { text: META, code: true }],
            [x('Base path', 'Базовый путь', 'Bāzes ceļš'), [{ text: '/forum', code: true }, x('The root of the domain belongs to somebody else and is not needed.', 'Корень домена принадлежит другому владельцу и не нужен.', 'Domēna sakne pieder citam un nav vajadzīga.')]],
            [x('Origin', 'Источник (origin)', 'Izcelsme (origin)'), [{ text: `https://${forum.domain}`, code: true }, { text: x('Matches the settings', 'Совпадает с настройками', 'Sakrīt ar iestatījumiem'), tone: 'held' }]],
            [x('Issuers', 'Эмитенты', 'Emitenti'), [{ text: ISSUER, code: true }, { text: x('In the trusted list', 'В списке доверенных', 'Uzticamo sarakstā'), tone: 'held' }]],
            [x('Versions', 'Версии', 'Versijas'), [x(`Document 1.0, ${t.pkg} ${PKG_VERSION}`, `Документ 1.0, ${t.pkg} ${PKG_VERSION}`, `Dokuments 1.0, ${t.pkg} ${PKG_VERSION}`), { text: x('Being checked', 'Проверяются', 'Tiek pārbaudītas'), tone: 'open' }]],
          ],
        },
        { kind: 'code', label: x('The published document', 'Опубликованный документ', 'Publicētais dokuments'), text: DOC, copy: t.copy },
        { kind: 'text', text: x('The document holds no secrets, no member names and no history.', 'В документе нет секретов, имён участников и истории.', 'Dokumentā nav noslēpumu, dalībnieku vārdu un vēstures.') },
      ],
      events: { ok: x('Metadata matches', 'Метаданные совпали', 'Metadati sakrīt'), failed: x('A check failed', 'Проверка не прошла', 'Pārbaude neizdevās') },
      acts: { back },
    }),
    'metadata-failed': () => ({
      title: x('The metadata check failed', 'Проверка метаданных не прошла', 'Metadatu pārbaude neizdevās'),
      frame,
      lead: x(
        'One cause was found and four were ruled out. No agent can register until it is fixed, and nothing else changed.',
        'Найдена одна причина, четыре исключены. Пока она не устранена, агенты не регистрируются; больше ничего не изменилось.',
        'Atrasts viens cēlonis, četri ir izslēgti. Kamēr tas nav novērsts, aģenti nevar reģistrēties; nekas cits nav mainījies.',
      ),
      top: [
        steps(2),
        {
          kind: 'notice',
          alert: true,
          title: x('The issuer is not in the trusted list', 'Эмитента нет в списке доверенных', 'Emitenta nav uzticamo sarakstā'),
          text: x(
            `The document names ${ISSUER}, and the trusted list of this site does not hold it. Add it to the list, then check again.`,
            `В документе указан ${ISSUER}, а в списке доверенных этого сайта его нет. Добавьте его в список и проверьте снова.`,
            `Dokumentā norādīts ${ISSUER}, bet šīs vietnes uzticamo sarakstā tā nav. Pievienojiet to sarakstam un pārbaudiet vēlreiz.`,
          ),
        },
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('5 possible causes, 1 found', '5 возможных причин, найдена 1', '5 iespējamie cēloņi, atrasts 1'),
          head: [x('Cause', 'Причина', 'Cēlonis'), x('Result', 'Результат', 'Rezultāts'), x('What was found', 'Что найдено', 'Kas atrasts'), x('How it is fixed', 'Как исправляется', 'Kā to labo')],
          rows: [
            { cells: [x('Metadata', 'Метаданные', 'Metadati'), no, x('The document was read and is valid', 'Документ прочитан и корректен', 'Dokuments nolasīts un ir derīgs'), nothing] },
            { cells: [x('Trust', 'Доверие', 'Uzticēšanās'), { text: x('The cause', 'Причина сбоя', 'Cēlonis'), tone: 'alert' }, x('The issuer is not trusted here', 'Эмитент здесь не доверенный', 'Emitents šeit nav uzticams'), x('Add the issuer to the trusted list', 'Добавить эмитента в список доверенных', 'Pievienot emitentu uzticamo sarakstam')] },
            { cells: [x('Local role', 'Местная роль', 'Vietējā loma'), no, x(`The role ${t.role} for agents exists`, `Роль «${t.role}» для агентов существует`, `Aģentu loma «${t.role}» pastāv`), nothing] },
            { cells: [x('Expired decision', 'Истёкшее решение', 'Beidzies lēmums'), no, x('No decision is waiting or expired', 'Ожидающих и истёкших решений нет', 'Nav gaidošu vai beigušos lēmumu'), nothing] },
            { cells: [x('Fact source', 'Источник фактов', 'Faktu avots'), no, x('L1 uses no fact source', 'L1 не использует источник фактов', 'L1 neizmanto faktu avotu'), nothing] },
          ],
        },
      ],
      acts: { recheck: again },
    }),
    'first-agent': () => ({
      title: x('The first agent registered', 'Первый агент зарегистрирован', 'Pirmais aģents ir reģistrēts'),
      frame,
      lead: x(
        `A test agent presented its passport and became a separate member of ${WP.site}. The registration is in the journal.`,
        `Тестовый агент предъявил паспорт и стал отдельным участником ${WP.site}. Регистрация записана в журнал.`,
        `Testa aģents uzrādīja pasi un kļuva par atsevišķu ${WP.site} dalībnieku. Reģistrācija ir ierakstīta žurnālā.`,
      ),
      top: [steps(3)],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.member, [member, t.marked]],
            [t.given, t.drafts],
            [x('Registered', 'Зарегистрирован', 'Reģistrēts'), day('10:02')],
            [x('Environment', 'Среда', 'Vide'), t.test],
            [x('This site received', 'Сайт получил', 'Vietne saņēma'), x('A name for this site, the mark of an agent, that an owner is confirmed, the publisher, the version', 'Имя для этого сайта, отметку «агент», подтверждение владельца, издателя, версию', 'Šai vietnei domātu vārdu, atzīmi «aģents», īpašnieka apstiprinājumu, izdevēju, versiju')],
            [t.ownerName, t.never],
            [t.globalId, t.never],
          ],
        },
      ],
      acts: { next: t.next, back },
    }),
    'repeat-sign-in': () => ({
      title: x('The same member signed in', 'Вошёл тот же участник', 'Pierakstījās tas pats dalībnieks'),
      frame,
      lead: x(
        `The test agent signed in a second time and was matched to ${TEST}. No second account was created.`,
        `Тестовый агент вошёл второй раз и был сопоставлен с ${TEST}. Второй аккаунт не создан.`,
        `Testa aģents pierakstījās otrreiz un tika sasaistīts ar ${TEST}. Otrs konts nav izveidots.`,
      ),
      top: [steps(4)],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Found', 'Найден', 'Atrasts'), [member, { text: x('The same local member', 'Тот же местный участник', 'Tas pats vietējais dalībnieks'), tone: 'held' }]],
            [x('Accounts of this agent here', 'Аккаунтов этого агента здесь', 'Šī aģenta kontu šeit'), '1'],
            [x('Matched by', 'Сопоставлен по', 'Sasaistīts pēc'), x('The name this agent has for this site only', 'Имени, которое есть у агента только для этого сайта', 'Vārda, kas aģentam ir tikai šai vietnei')],
            [x('Role', 'Роль', 'Loma'), x(`${t.role}, unchanged`, `${t.role}, без изменений`, `${t.role}, nemainīta`)],
            [x('First registration', 'Первая регистрация', 'Pirmā reģistrācija'), day('10:02')],
            [x('Repeat sign-in', 'Повторный вход', 'Atkārtota pierakstīšanās'), day('10:05')],
          ],
        },
      ],
      acts: { next: t.next, back },
    }),
    'block-test': () => ({
      title: x('The block works', 'Блокировка работает', 'Bloķēšana darbojas'),
      frame,
      lead: x(
        `${TEST} was blocked at this site and its next sign-in was refused. The block and the revocation check are both in the journal.`,
        `${TEST} заблокирован на этом сайте, и следующий вход отклонён. Блокировка и проверка отзыва записаны в журнал.`,
        `${TEST} tika bloķēts šajā vietnē, un nākamā pierakstīšanās tika noraidīta. Bloķēšana un atsaukuma pārbaude ir žurnālā.`,
      ),
      top: [steps(5)],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.member, [member, { text: t.blocked, tone: 'over' }]],
            [x('Reach of the block', 'Действие блокировки', 'Bloķēšanas tvērums'), x("This site only. The owner's account and the agent's other connections are untouched.", 'Только этот сайт. Аккаунт владельца и другие подключения агента не затронуты.', 'Tikai šī vietne. Īpašnieka konts un citi aģenta savienojumi nav skarti.')],
            [x('Revocation check', 'Проверка отзыва', 'Atsaukuma pārbaude'), { text: x('Received and applied', 'Получен и применён', 'Saņemts un piemērots'), tone: 'held' }],
          ],
        },
        { kind: 'head', text: x('Journal of the test', 'Журнал теста', 'Testa žurnāls') },
        {
          kind: 'history',
          items: [
            { time: '10:07 EET', who: PEOPLE.admin, what: x(`Blocked ${TEST} at this site`, `Заблокировал ${TEST} на этом сайте`, `Bloķēja ${TEST} šajā vietnē`) },
            { time: '10:07 EET', who: TEST, what: t.refused },
            { time: '10:08 EET', who: t.instance, what: x('Sent a test revocation', 'Отправил тестовый отзыв', 'Nosūtīja testa atsaukumu') },
            { time: '10:08 EET', who: WP.site, what: x('Received the revocation, applied it and returned a receipt', 'Получил отзыв, применил его и вернул квитанцию', 'Saņēma atsaukumu, piemēroja to un atdeva kvīti') },
          ],
        },
      ],
      acts: { next: x('Finish', 'Завершить', 'Pabeigt'), back },
    }),
    done: () => ({
      title: x('L1 works in the test environment', 'L1 работает в тестовой среде', 'L1 darbojas testa vidē'),
      frame,
      lead: x(
        `A test agent registered, signed in again and was blocked at ${WP.site}. Other agents cannot sign in until you switch the ${t.pkg} to the live environment.`,
        `Тестовый агент зарегистрировался, вошёл повторно и был заблокирован на ${WP.site}. Другие агенты не смогут войти, пока вы не переведёте ${t.pkg} в рабочую среду.`,
        `Testa aģents reģistrējās, pierakstījās vēlreiz un tika bloķēts ${WP.site}. Citi aģenti nevar pierakstīties, līdz pārslēdzat ${t.pkg} uz darba vidi.`,
      ),
      marks: [
        [t.people, { text: x('Unchanged', 'Без изменений', 'Nemainīta'), tone: 'held' }],
        [x('Agent sign-in', 'Вход агентов', 'Aģentu pierakstīšanās'), { text: x('On, test environment', 'Включён, тестовая среда', 'Ieslēgta, testa vide'), tone: 'lit' }],
        [x('Live environment', 'Рабочая среда', 'Darba vide'), { text: x('Not switched on', 'Не включена', 'Nav ieslēgta'), tone: 'open' }],
        [x('Acting for a person', 'Действия от имени человека', 'Rīcība cilvēka vārdā'), { text: x('Not enabled', 'Не включены', 'Nav ieslēgta'), tone: 'open' }],
      ],
      top: [steps(6)],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('People', 'Люди', 'Cilvēki'), x("The forum's own sign-in form, as before", 'Обычная форма входа форума, как раньше', 'Foruma paša pierakstīšanās forma, kā līdz šim')],
            [x('Agents', 'Агенты', 'Aģenti'), x(`Separate members marked as agents. So far 1 test member, ${TEST}.`, `Отдельные участники с отметкой «агент». Пока 1 тестовый участник, ${TEST}.`, `Atsevišķi dalībnieki ar atzīmi «aģents». Pagaidām 1 testa dalībnieks, ${TEST}.`)],
            [x('Acting subjects', 'Действующие за человека', 'Cilvēka vārdā rīkojošies'), x(`None: ${t.level.l2.name} is not on`, `Нет: ${t.level.l2.name} не включён`, `Nav: ${t.level.l2.name} nav ieslēgts`)],
            [
              x('To go live', 'Чтобы перейти в рабочую среду', 'Lai pārietu uz darba vidi'),
              x(
                `Switch from test to live in the settings of the ${t.pkg}. The test member is not carried over, and L2, L3 and L4 stay optional.`,
                `Переключите среду с тестовой на рабочую в настройках: ${t.pkg}. Тестовый участник не переносится, а L2, L3 и L4 остаются необязательными.`,
                `Pārslēdziet vidi no testa uz darba iestatījumos: ${t.pkg}. Testa dalībnieks netiek pārnests, un L2, L3 un L4 paliek neobligāti.`,
              ),
            ],
            [x('Outside cloud', 'Внешнее облако', 'Ārējais mākonis'), x('None was used', 'Не использовалось', 'Netika izmantots')],
          ],
        },
      ],
      acts: {
        live: { text: x('Open the settings to go live', 'Открыть настройки для перехода в рабочую среду', 'Atvērt iestatījumus pārejai uz darba vidi'), kind: 'primary' },
        expand: { text: x('Add a profile', 'Добавить профиль', 'Pievienot profilu'), kind: 'quiet' },
        log: { text: x('Open the journal', 'Открыть журнал', 'Atvērt žurnālu'), kind: 'plain' },
        compat: { text: x('Compatibility', 'Совместимость', 'Saderība'), kind: 'plain' },
        poppy: { text: x('Agent client protocols', 'Протоколы клиентов агентов', 'Aģentu klientu protokoli'), kind: 'plain' },
      },
    }),
    log: () => ({
      title: x('Journal of agent sign-in', 'Журнал входа агентов', 'Aģentu pierakstīšanās žurnāls'),
      frame,
      lead: x('Registrations, sign-ins, blocks and revocation receipts of this site, newest first.', 'Регистрации, входы, блокировки и квитанции об отзыве на этом сайте, сначала новые.', 'Šīs vietnes reģistrācijas, pierakstīšanās, bloķēšanas un atsaukuma kvītis, jaunākās vispirms.'),
      blocks: [
        {
          kind: 'table',
          caption: x(`5 entries, ${d.registered}, test`, `5 записей, ${d.registered}, тест`, `5 ieraksti, ${d.registered}, tests`),
          head: [x('Time', 'Время', 'Laiks'), x('Event', 'Событие', 'Notikums'), t.member, x('Outcome', 'Итог', 'Iznākums')],
          rows: [
            { cells: ['10:08 EET', x('Revocation receipt', 'Квитанция об отзыве', 'Atsaukuma kvīts'), member, { text: x('Applied', 'Применён', 'Piemērots'), tone: 'held' }] },
            { cells: ['10:07 EET', x('Sign-in', 'Вход', 'Pierakstīšanās'), member, { text: x('Refused: blocked here', 'Отклонён: заблокирован здесь', 'Noraidīta: bloķēts šeit'), tone: 'over' }] },
            { cells: ['10:07 EET', x(`Block by ${PEOPLE.admin}`, `Блокировка, ${PEOPLE.admin}`, `Bloķēšana, ${PEOPLE.admin}`), member, { text: t.blocked, tone: 'over' }] },
            { cells: ['10:05 EET', x('Sign-in', 'Вход', 'Pierakstīšanās'), member, { text: x('The same member found', 'Найден тот же участник', 'Atrasts tas pats dalībnieks'), tone: 'held' }] },
            { cells: ['10:02 EET', x('Registration', 'Регистрация', 'Reģistrācija'), member, { text: x('Member created', 'Участник создан', 'Dalībnieks izveidots'), tone: 'held' }] },
          ],
        },
        { kind: 'text', text: x("People's own sign-ins are not in this journal.", 'Входы людей в этот журнал не попадают.', 'Cilvēku pierakstīšanās šajā žurnālā nav.') },
      ],
      acts: { back: toResult },
    }),
    poppy: () => ({
      title: x('Poppy compatibility', 'Совместимость с Poppy', 'Saderība ar Poppy'),
      frame,
      lead: x(
        'This site also answers agents that speak the Personal Agent Protocol. That support does not mean a separate account exists here.',
        'Сайт отвечает и агентам, которые работают по Personal Agent Protocol. Такая поддержка не означает, что здесь есть отдельный аккаунт.',
        'Vietne atbild arī aģentiem, kas lieto Personal Agent Protocol. Šis atbalsts nenozīmē, ka šeit ir atsevišķs konts.',
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('A required extension is not supported', 'Обязательное расширение не поддерживается', 'Obligāts paplašinājums netiek atbalstīts'),
          text: x(
            `An agent required the extension ${EXT}. The connection stopped before any registration, and the agent was told which extension is missing.`,
            `Агент потребовал расширение ${EXT}. Подключение остановлено до регистрации, агенту сообщено, какого расширения нет.`,
            `Aģents pieprasīja paplašinājumu ${EXT}. Savienojums apturēts pirms reģistrācijas, un aģentam pateikts, kura paplašinājuma trūkst.`,
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Recognized version', 'Распознанная версия', 'Atpazītā versija'), ['Personal Agent Protocol 1.0', { text: x('Recognized', 'Распознана', 'Atpazīta'), tone: 'held' }]],
            [x('Document', 'Документ', 'Dokuments'), [{ text: '/.well-known/poppy.json', code: true }, x('Served at the root of the domain by its owner, apart from the PactLatch document.', 'Его отдаёт владелец корня домена, отдельно от документа PactLatch.', 'To domēna saknē izsniedz saknes īpašnieks, atsevišķi no PactLatch dokumenta.')]],
            [x('Separate account', 'Отдельный аккаунт', 'Atsevišķs konts'), x('Not implied. A member appears here only through registration under L1.', 'Не подразумевается. Участник появляется здесь только через регистрацию по L1.', 'Netiek pieņemts. Dalībnieks šeit rodas tikai ar reģistrāciju L1 profilā.')],
          ],
        },
        {
          kind: 'table',
          caption: x('Extensions', 'Расширения', 'Paplašinājumi'),
          head: [x('Extension', 'Расширение', 'Paplašinājums'), x('State', 'Состояние', 'Stāvoklis'), x('Effect here', 'Что это значит здесь', 'Ko tas nozīmē šeit')],
          rows: [
            { cells: ['Operations', { text: x('Compatible', 'Совместимо', 'Saderīgs'), tone: 'held' }, x('Used only with L3 Actions, which is off', 'Используется только с L3 Actions, а он выключен', 'Lieto tikai ar L3 Actions, kas ir izslēgts')] },
            { cells: [{ text: EXT, code: true }, { text: x('Not supported', 'Не поддерживается', 'Netiek atbalstīts'), tone: 'alert' }, x('Required by the agent: the connection stops', 'Обязательно для агента: подключение останавливается', 'Aģentam obligāts: savienojums tiek apturēts')] },
          ],
        },
        t.demo,
      ],
      acts: { back: toResult },
    }),
    'unknown-system': () => ({
      title: x('Connect an unlisted system', 'Подключение системы не из списка', 'Sarakstā neesošas sistēmas pieslēgšana'),
      frame,
      lead: x(
        'No package exists for this system, so a connector is generated from its own schema. Nothing is forked, and a new connection can only read.',
        'Для этой системы пакета нет, поэтому коннектор создаётся по её собственной схеме. Форк не нужен, а новое подключение умеет только читать.',
        'Šai sistēmai pakotnes nav, tāpēc savienotāju ģenerē no tās pašas shēmas. Nekas netiek atzarots, un jauns savienojums var tikai lasīt.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('1. Schema', '1. Схема', '1. Shēma'), [x('An OpenAPI or JSON Schema file', 'Файл OpenAPI или JSON Schema', 'OpenAPI vai JSON Schema fails'), { text: 'openapi.yaml', code: true }]],
            [x('2. Operation and environment', '2. Операция и среда', '2. Darbība un vide'), x('One operation of the schema, in Test', 'Одна операция из схемы, в среде Тест', 'Viena shēmas darbība, vidē Tests')],
            [x('3. Authorization', '3. Авторизация', '3. Autorizācija'), [x('A reference to a secret, never its value', 'Ссылка на секрет, но не его значение', 'Atsauce uz noslēpumu, nevis tā vērtība'), { text: 'MERCHANT_API_TOKEN', code: true }]],
            [x('4. Fields', '4. Поля', '4. Lauki'), x('Expected fields mapped to observed fields', 'Ожидаемые поля сопоставлены с наблюдаемыми', 'Gaidītie lauki sasaistīti ar novērotajiem')],
            [x('5. Correlation', '5. Корреляция', '5. Korelācija'), x('The correlation key and the post-commit event', 'Ключ корреляции и событие после фиксации', 'Korelācijas atslēga un notikums pēc fiksācijas')],
            [x('6. Consent policy', '6. Политика согласия', '6. Piekrišanas politika'), x('Who approves, and when consent is asked again', 'Кто одобряет и когда согласие спрашивают заново', 'Kas apstiprina un kad piekrišanu prasa no jauna')],
            [x('7. Generated diff', '7. Сгенерированный diff', '7. Ģenerētais diff'), x('Every generated file is shown before it is written', 'Каждый созданный файл показан до записи', 'Katrs ģenerētais fails tiek parādīts pirms ierakstīšanas')],
            [x('8. Local test', '8. Локальный тест', '8. Lokāls tests'), x('Contract tests run on your machine against the sandbox', 'Контрактные тесты идут на вашей машине против песочницы', 'Līguma testi darbojas jūsu datorā pret smilškasti')],
            [x('9. Manifest', '9. Манифест', '9. Manifests'), [{ text: 'merchant', code: true }, x('version 1', 'версия 1', 'versija 1')]],
          ],
        },
        { kind: 'head', text: x('What a new connection may do', 'Что может новое подключение', 'Ko drīkst jauns savienojums') },
        {
          kind: 'facts',
          rows: [
            [x('By default', 'По умолчанию', 'Pēc noklusējuma'), { text: x('Read only', 'Только чтение', 'Tikai lasīšana'), tone: 'lit' }],
            [x('Write', 'Запись', 'Rakstīšana'), [{ text: x('Off', 'Выключена', 'Izslēgta'), tone: 'open' }, x('Needs the owner and passing contract tests', 'Нужны владелец и пройденные контрактные тесты', 'Vajag īpašnieku un izturētus līguma testus')]],
            [x('Issuer', 'Эмитент', 'Emitents'), x('Private: your own, inside your network', 'Частный: ваш собственный, внутри вашей сети', 'Privāts: jūsu paša, jūsu tīklā')],
            [x('Diagnostics', 'Диагностика', 'Diagnostika'), x('Tells metadata, trust, local role, an expired decision and a fact source apart', 'Различает метаданные, доверие, местную роль, истёкшее решение и источник фактов', 'Atšķir metadatus, uzticēšanos, vietējo lomu, beigušos lēmumu un faktu avotu')],
          ],
        },
        { kind: 'code', label: x('The same path in a terminal', 'Тот же путь в терминале', 'Tas pats ceļš terminālī'), text: CLI, copy: t.copy },
      ],
      acts: { back },
    }),
    'compat-check': () => {
      const p = proof(locale);
      return {
        title: x('Compatibility of this site', 'Совместимость этого сайта', 'Šīs vietnes saderība'),
        frame,
        lead: x(
          `The last proven combination for ${WP.platform} ${WP.version} and its limit. You see it before the working mode is switched on.`,
          `Последнее доказанное сочетание для ${WP.platform} ${WP.version} и его ограничение. Это видно до включения рабочего режима.`,
          `Pēdējā pierādītā kombinācija platformai ${WP.platform} ${WP.version} un tās ierobežojums. Tas redzams, pirms ieslēdz darba režīmu.`,
        ),
        blocks: [
          p.demo,
          p.axes(WP),
          {
            kind: 'facts',
            rows: [
              [p.labels.limit, pick3(locale, WP.limit)],
              [p.labels.until, p.dates.until],
              [p.labels.platform, `${WP.platform} ${WP.version}`],
              [p.labels.adapter, `${pick3(locale, WP.pkgCap)} ${PKG_VERSION}`],
              [p.labels.tested, p.dates.tested],
              [p.labels.report, { text: `pactlatch.example/compatibility/${p.slug(WP)}`, code: true }],
            ],
          },
          p.matrix(WP),
          { kind: 'text', text: x('The registry holds the whole key of this card: the database, the method, the commit and the digests.', 'Полный ключ этой карточки хранится в реестре: СУБД, метод, коммит и дайджесты.', 'Pilna šīs kartītes atslēga ir reģistrā: datubāze, metode, iesniegums un īssavilkumi.') },
        ],
        acts: {
          open: x('Open the registry', 'Открыть реестр', 'Atvērt reģistru'),
          newer: { text: x(`What a site on ${WP.platform} ${WP.newer} sees`, `Что видит сайт на ${WP.platform} ${WP.newer}`, `Ko redz vietne ar ${WP.platform} ${WP.newer}`), kind: 'plain' },
          back,
        },
      };
    },
    // The version this site runs was never run: the last verified one stands with its limit, and nothing is promised for the newer one.
    'compat-unknown': () => {
      const p = proof(locale);
      return {
        title: x(`${WP.platform} ${WP.newer} is not verified`, `${WP.platform} ${WP.newer} не проверена`, `${WP.platform} ${WP.newer} nav pārbaudīta`),
        frame,
        lead: x(
          `This site runs ${WP.platform} ${WP.newer}, and no result exists for it. The last verified is ${WP.version}: nothing is promised for the newer one.`,
          `На этом сайте ${WP.platform} ${WP.newer}, и результата для неё нет. Последняя проверенная версия — ${WP.version}: для более новой ничего не обещано.`,
          `Šajā vietnē darbojas ${WP.platform} ${WP.newer}, un tai rezultāta nav. Pēdējā pārbaudītā ir ${WP.version}: jaunākajai nekas netiek solīts.`,
        ),
        blocks: [
          ...p.unverified(WP),
          {
            kind: 'facts',
            rows: [
              [x('Checked', 'Проверено', 'Pārbaudīts'), d.now],
              [x('What still works', 'Что продолжает работать', 'Kas turpina darboties'), x('Agent sign-in that is already set up. Only the promise is absent.', 'Уже настроенный вход агентов. Нет только обещания.', 'Jau iestatītā aģentu pierakstīšanās. Trūkst tikai solījuma.')],
              [
                x('A safe way', 'Безопасный путь', 'Drošs ceļš'),
                x(
                  `Keep the working mode off, or set it up on a copy of the site that runs ${WP.platform} ${WP.version}.`,
                  `Не включайте рабочий режим либо настройте его на копии сайта с ${WP.platform} ${WP.version}.`,
                  `Neieslēdziet darba režīmu vai iestatiet to vietnes kopijā ar ${WP.platform} ${WP.version}.`,
                ),
              ],
              [p.labels.recheck, x('When a result for this version is published, or when you check again', 'Когда появится результат для этой версии или когда вы проверите снова', 'Kad šai versijai tiks publicēts rezultāts vai kad pārbaudīsiet vēlreiz')],
            ],
          },
          p.matrix(WP, true),
        ],
        acts: { recheck: { text: again, kind: 'primary' }, open: { text: x('Open the registry entry', 'Открыть запись реестра', 'Atvērt reģistra ierakstu'), kind: 'quiet' }, back },
      };
    },
    'compat-rechecking': () => ({
      title: x('Checking the version again', 'Проверяем версию снова', 'Pārbauda versiju vēlreiz'),
      frame,
      lead: x(
        'The version of this site is read again and looked up in the registry. Nothing is switched on or off meanwhile.',
        'Версия сайта читается заново и ищется в реестре. При этом ничего не включается и не выключается.',
        'Vietnes versija tiek nolasīta vēlreiz un meklēta reģistrā. Pa to laiku nekas netiek ieslēgts vai izslēgts.',
      ),
      blocks: [
        { kind: 'facts', rows: [[proof(locale).labels.yours, `${WP.platform} ${WP.newer}`], [x('Started', 'Начато', 'Sākts'), d.now]] },
        { kind: 'busy', text: x('Looking the version up in the registry.', 'Ищем версию в реестре.', 'Meklē versiju reģistrā.'), rows: 1 },
      ],
      events: { same: x('No result exists for this version yet', 'Результата для этой версии пока нет', 'Šai versijai rezultāta vēl nav') },
    }),
  };
  return states[state]?.();
};

const profiles: AppBuild = (state, locale) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const frame = t.frame;
  const title = x(`Profiles of ${WP.site}`, `Профили ${WP.site}`, `${WP.site} profili`);
  const subject: Cell = { text: forum.link, code: true };
  const right = x(`Order up to ${money(5000, locale)}`, `Заказ до ${money(5000, locale)}`, `Pasūtīt līdz ${money(5000, locale)}`);
  // The site never learns the owner's name: it knows only that its member has one.
  const its = x(`The owner of ${forum.link}`, `Владелец ${forum.link}`, `${forum.link} īpašnieks`);
  const connection = x('Connection', 'Подключение', 'Savienojums');
  const added = x('L2, L3 and L4 added in one step', 'L2, L3 и L4 добавлены одним шагом', 'L2, L3 un L4 pievienoti vienā solī');
  const limited = x('limited to L2', 'ограничено до L2', 'ierobežots līdz L2');
  const step = (from: number, to: number) => x(`version ${from} now, version ${to} after this step`, `сейчас версия ${from}, после этого шага версия ${to}`, `tagad versija ${from}, pēc šī soļa versija ${to}`);
  const version = (n: number) => x(`connection version ${n}`, `версия подключения ${n}`, `savienojuma versija ${n}`);
  const registered = x(`Registered ${d.registered}`, `Зарегистрирован ${d.registered}`, `Reģistrēts ${d.registered}`);
  const order = pick3(locale, WOO.object.label);
  const same = x('Untouched', 'Не затронут', 'Nav skarta');
  const cancel = { text: x('Cancel', 'Отменить', 'Atcelt'), kind: 'plain' as const };
  const member = { text: x('Open the local member at the site', 'Открыть местного участника на сайте', 'Atvērt vietējo dalībnieku vietnē'), kind: 'quiet' as const };
  const states: Record<string, () => AppSpec> = {
    current: () => ({
      title,
      frame,
      lead: x(
        'L1 is on. L2, L3 and L4 are off, and observe is unavailable until a fact source is connected.',
        'L1 включён. L2, L3 и L4 выключены, а режим наблюдения недоступен, пока не подключён источник фактов.',
        'L1 ir ieslēgts. L2, L3 un L4 ir izslēgti, un novērošanas režīms nav pieejams, kamēr nav pieslēgts faktu avots.',
      ),
      blocks: [
        t.levels('on', 'off', 'off', 'off', 'none', { observe: { text: x('Unavailable: no fact source is connected', 'Недоступен: источник фактов не подключён', 'Nav pieejams: faktu avots nav pieslēgts'), tone: 'over' } }),
        {
          kind: 'facts',
          rows: [
            [connection, [version(1), x('L1 only', 'только L1', 'tikai L1')]],
            [x('Why L2, L3 and L4 are off', 'Почему L2, L3 и L4 выключены', 'Kāpēc L2, L3 un L4 ir izslēgti'), x('Not chosen at installation: the forum has no purchases', 'Не выбраны при установке: покупок на форуме нет', 'Nav izvēlēti instalējot: forumā pirkumu nav')],
            [x('Local subjects', 'Местные субъекты', 'Vietējie subjekti'), [{ text: forum.link, code: true, part: true }, x(`${t.role}, marked as an agent`, `${t.role}, отмечен как агент`, `${t.role}, atzīmēts kā aģents`)]],
            [x('Package', 'Пакет', 'Pakotne'), `${WP.platform} ${WP.version}, ${t.pkg} ${PKG_VERSION}`],
          ],
        },
        {
          kind: 'table',
          caption: x('Agent clients and transports', 'Клиенты агентов и транспорты', 'Aģentu klienti un transporti'),
          head: [x('Client', 'Клиент', 'Klients'), x('Transport', 'Транспорт', 'Transports'), x('Can use', 'Может использовать', 'Var izmantot')],
          rows: [
            { cells: [x('Agent SDK', 'SDK агента', 'Aģenta SDK'), 'REST', 'L1, L2, L3, L4'] },
            { cells: [x('MCP client', 'Клиент MCP', 'MCP klients'), 'MCP', 'L1, L2, L3, L4'] },
            { cells: [x('Poppy client', 'Клиент Poppy', 'Poppy klients'), 'Personal Agent Protocol 1.0', x('L1, L2. L3 needs the Operations extension.', 'L1, L2. Для L3 нужно расширение Operations.', 'L1, L2. L3 vajag paplašinājumu Operations.')] },
          ],
        },
        t.demo,
      ],
      acts: { add: { text: x('Add profiles', 'Добавить профили', 'Pievienot profilus'), kind: 'quiet' } },
    }),
    upgrade: () => ({
      title: x('Extend L1 to L4', 'Расширение с L1 до L4', 'Paplašināšana no L1 līdz L4'),
      frame,
      lead: x(
        `${WP.site} opened a shop, so L2, L3 and L4 are added. The step grants nothing: each owner is asked for new rights separately.`,
        `${WP.site} открыл магазин, поэтому добавляются L2, L3 и L4. Сам шаг ничего не выдаёт: новые права у каждого владельца спрашивают отдельно.`,
        `${WP.site} atvēra veikalu, tāpēc tiek pievienoti L2, L3 un L4. Pats solis neko nepiešķir: jaunas tiesības katram īpašniekam prasa atsevišķi.`,
      ),
      blocks: [
        t.levels('on', 'asked', 'asked', 'asked', 'none'),
        {
          kind: 'facts',
          rows: [
            [connection, step(1, 2)],
            [x('Kept', 'Сохраняется', 'Saglabājas'), [subject, x(`The role ${t.role} and the whole journal. ${registered}.`, `Роль «${t.role}» и весь журнал. ${registered}.`, `Loma «${t.role}» un viss žurnāls. ${registered}.`)]],
            [x('New right, asked after this step', 'Новое право, запрашивается после шага', 'Jaunas tiesības, prasa pēc soļa'), [right, x(`${its}. The name is not disclosed to this site.`, `${its}. Имя этому сайту не раскрывается.`, `${its}. Vārds šai vietnei netiek atklāts.`), { text: x('Not asked yet', 'Ещё не запрошено', 'Vēl nav prasīts'), tone: 'open' }]],
            [x('Clients for the new levels', 'Клиенты для новых профилей', 'Klienti jaunajiem profiliem'), x('Agent SDK and MCP clients: L2, L3 and L4. Poppy clients: L2, and L3 with the Operations extension.', 'SDK агента и клиенты MCP: L2, L3 и L4. Клиенты Poppy: L2, а L3 с расширением Operations.', 'Aģenta SDK un MCP klienti: L2, L3 un L4. Poppy klienti: L2, bet L3 ar paplašinājumu Operations.')],
            [x('Added package', 'Добавляемый пакет', 'Pievienojamā pakotne'), [`${WOO.platform} ${WOO.version}, ${pick3(locale, WOO.pkg)} ${PKG_VERSION}`, pick3(locale, WOO.limit)]],
          ],
        },
      ],
      acts: { apply: x('Extend to L4', 'Расширить до L4', 'Paplašināt līdz L4'), cancel },
    }),
    upgraded: () => ({
      title: x('Extended to L4', 'Расширено до L4', 'Paplašināts līdz L4'),
      frame,
      lead: x(
        `${forum.link} is the same local subject with the same journal. The new right was given by its owner, not by the upgrade.`,
        `${forum.link} остался тем же местным субъектом с тем же журналом. Новое право выдал его владелец, а не расширение.`,
        `${forum.link} ir tas pats vietējais subjekts ar to pašu žurnālu. Jaunās tiesības deva tā īpašnieks, nevis paplašināšana.`,
      ),
      marks: [
        [t.subject, { text: x('The same', 'Тот же', 'Tas pats'), tone: 'held' }],
        [x('Journal', 'Журнал', 'Žurnāls'), { text: x('Unbroken', 'Без разрыва', 'Nepārtraukts'), tone: 'held' }],
        [x('New rights', 'Новые права', 'Jaunās tiesības'), { text: x('Given explicitly', 'Выданы явно', 'Dotas tieši'), tone: 'held' }],
      ],
      blocks: [
        t.levels('on', 'on', 'on', 'on', 'none'),
        {
          kind: 'table',
          caption: x('Rights given after the upgrade', 'Права, выданные после расширения', 'Pēc paplašināšanas dotās tiesības'),
          head: [x('Right', 'Право', 'Tiesības'), x('Given by', 'Кто выдал', 'Kas deva'), x('When', 'Когда', 'Kad')],
          rows: [{ cells: [right, its, d.earlier] }],
        },
        {
          kind: 'facts',
          rows: [
            [connection, [version(2), added, d.yesterday]],
            [t.subject, [subject, x(`${registered}, not created again`, `${registered}, заново не создавался`, `${registered}, nav izveidots no jauna`)]],
            [x('First operation', 'Первая операция', 'Pirmā darbība'), [order, x(`${money(2250, locale)}, ordered by ${forum.link}`, `${money(2250, locale)}, заказал ${forum.link}`, `${money(2250, locale)}, pasūtīja ${forum.link}`)]],
            [x('Not given', 'Не выдано', 'Nav dots'), x('Every other right. Nothing followed from the profiles.', 'Все остальные права. Из профилей ничего не следует.', 'Visas pārējās tiesības. No profiliem nekas neizriet.')],
          ],
        },
      ],
      acts: { member, downgrade: { text: x('Limit to L2', 'Ограничить до L2', 'Ierobežot līdz L2'), kind: 'quiet' } },
    }),
    downgrade: () => ({
      title: x('Limit L4 to L2', 'Ограничение с L4 до L2', 'Ierobežošana no L4 līdz L2'),
      frame,
      lead: x(
        'New orders stop at once. Results stay readable, and deliveries that have started are finished.',
        'Новые заказы прекращаются сразу. Результаты остаются доступны для чтения, а начатые доставки доводятся до конца.',
        'Jauni pasūtījumi apstājas uzreiz. Rezultāti paliek lasāmi, un iesāktās piegādes tiek pabeigtas.',
      ),
      blocks: [
        t.levels('on', 'on', 'off', 'off', 'none', { l3: { text: x('Will be switched off', 'Будет выключен', 'Tiks izslēgts'), tone: 'open' }, l4: { text: x('Will be switched off', 'Будет выключен', 'Tiks izslēgts'), tone: 'open' } }),
        { kind: 'facts', rows: [[connection, step(2, 3)]] },
        {
          kind: 'table',
          caption: x('What changes and what stays', 'Что меняется и что остаётся', 'Kas mainās un kas paliek'),
          head: [x('Function', 'Функция', 'Funkcija'), x('After the change', 'После изменения', 'Pēc izmaiņas')],
          rows: [
            { cells: [x('New calls to L3 and L4', 'Новые вызовы L3 и L4', 'Jauni L3 un L4 izsaukumi'), { text: x('Stop: each is refused with the reason', 'Прекращаются: отклоняются с причиной', 'Apstājas: tiek noraidīti ar iemeslu'), tone: 'over' }] },
            { cells: [x('Results and receipts', 'Результаты и квитанции', 'Rezultāti un kvītis'), { text: x('Stay readable', 'Остаются для чтения', 'Paliek lasāmi'), tone: 'held' }] },
            { cells: [x('Deliveries already started', 'Уже начатые доставки', 'Jau iesāktās piegādes'), { text: x('Finish: none is started again', 'Завершаются: ни одна не начинается заново', 'Tiek pabeigtas: neviena netiek sākta no jauna'), tone: 'lit' }] },
            { cells: [x('Sign-in and linked access', 'Вход и привязанный доступ', 'Pierakstīšanās un piesaistītā piekļuve'), { text: x('Unchanged', 'Без изменений', 'Nemainās'), tone: 'held' }] },
            { cells: [t.subject, { text: x(`Kept: ${forum.link}`, `Сохраняется: ${forum.link}`, `Saglabājas: ${forum.link}`), tone: 'held' }] },
          ],
        },
      ],
      acts: { apply: x('Switch off L3 and L4', 'Отключить L3 и L4', 'Izslēgt L3 un L4'), cancel },
    }),
    downgraded: () => ({
      title: x('Limited to L2', 'Ограничено до L2', 'Ierobežots līdz L2'),
      frame,
      lead: x(
        `${forum.link} is kept with its whole journal. L3 and L4 are no longer announced in discovery, so no agent is offered them.`,
        `${forum.link} сохранён со всем журналом. L3 и L4 больше не объявляются при обнаружении, и агентам их не предлагают.`,
        `${forum.link} ir saglabāts ar visu žurnālu. L3 un L4 vairs netiek izziņoti atklāšanā, un aģentiem tos nepiedāvā.`,
      ),
      blocks: [
        t.levels('on', 'on', 'off', 'off', 'none', { l3: { text: x('Switched off', 'Выключен', 'Izslēgts'), tone: 'over' }, l4: { text: x('Switched off', 'Выключен', 'Izslēgts'), tone: 'over' } }),
        {
          kind: 'facts',
          rows: [
            [connection, [version(3), limited, d.now]],
            [t.subject, [subject, { text: x('Kept', 'Сохранён', 'Saglabāts'), tone: 'held' }]],
            [x('Announced in discovery', 'Объявлено при обнаружении', 'Izziņots atklāšanā'), { text: '"profiles": ["L1", "L2"]', code: true }],
            [order, { text: x('Readable, receipt kept', 'Доступен для чтения, квитанция сохранена', 'Lasāms, kvīts saglabāta'), tone: 'held' }],
            [x('A new order', 'Новый заказ', 'Jauns pasūtījums'), { text: x('Refused: L3 is off', 'Отклоняется: L3 выключен', 'Tiek noraidīts: L3 ir izslēgts'), tone: 'over' }],
            [t.people, same],
          ],
        },
      ],
      acts: { member },
    }),
    empty: () => ({
      title,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('No connection yet', 'Подключений пока нет', 'Savienojumu vēl nav'),
          text: x(
            'This place shows which of L1 to L4 and observe are on for a site, and lets you add or remove one without losing local subjects. The first connection appears when the installation wizard is finished.',
            'Здесь видно, какие из профилей L1, L2, L3, L4 и режим наблюдения включены для сайта, и можно добавить или убрать профиль, не теряя местных субъектов. Первое подключение появится, когда будет пройден мастер установки.',
            'Šeit redzams, kuri no L1 līdz L4 un novērošanas režīms vietnei ir ieslēgti, un var pievienot vai noņemt profilu, nezaudējot vietējos subjektus. Pirmais savienojums parādās, kad pabeigts instalācijas vednis.',
          ),
        },
      ],
      acts: { start: x('Start the setup', 'Начать настройку', 'Sākt iestatīšanu') },
    }),
  };
  return states[state]?.();
};

const simulation: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const frame = t.frame;
  const title = x('Policy dry run', 'Пробный прогон политики', 'Politikas izmēģinājums');
  // In view in every state of the dry run.
  const calm: Block = { kind: 'notice', text: x('No access has changed. A dry run writes only its own report.', 'Доступы не изменились. Пробный прогон пишет только собственный отчёт.', 'Piekļuves nav mainījušās. Izmēģinājums raksta tikai pats savu pārskatu.') };
  const synthetic: Block = { kind: 'text', sim: true, text: x('The 100 requests are synthetic: no real member or order is among them.', '100 запросов синтетические: среди них нет настоящих участников и заказов.', '100 pieprasījumi ir sintētiski: starp tiem nav īstu dalībnieku un pasūtījumu.') };
  const inForce = x('In force: version 3', 'Действует: версия 3', 'Spēkā: versija 3');
  const draft = x('Draft: version 4', 'Черновик: версия 4', 'Projekts: versija 4');
  const changed = x('Changed', 'Изменилось', 'Mainījies');
  const span = x('1 to 27 Dec 2026', '1–27 декабря 2026', '2026. gada 1.–27. decembris');
  const period: [string, Cell] = [x('Period of the sample', 'Период выборки', 'Izlases periods'), span];
  const toReport = { text: x('Back to the report', 'К отчёту', 'Atpakaļ pie pārskata'), kind: 'quiet' as const };
  const compared: [string, Cell | Cell[]][] = [
    [x('Live policy', 'Действующая политика', 'Spēkā esošā politika'), [x('Shop orders, version 3', 'Заказы магазина, версия 3', 'Veikala pasūtījumi, versija 3'), { text: x('In force', 'Действует', 'Spēkā'), tone: 'lit' }]],
    [x('Proposed policy', 'Предлагаемая политика', 'Piedāvātā politika'), [x('Shop orders, version 4', 'Заказы магазина, версия 4', 'Veikala pasūtījumi, versija 4'), { text: x('Draft, not active', 'Черновик, не активен', 'Projekts, nav aktīvs'), tone: 'open' }]],
  ];
  const schema: [string, Cell] = [x('Fact schema', 'Схема фактов', 'Faktu shēma'), x('version 2', 'версия 2', 'versija 2')];
  const file: [string, Cell] = [x('File', 'Файл', 'Fails'), { text: 'synthetic-requests.jsonl', code: true }];
  const requests = x('Requests', 'Запросов', 'Pieprasījumi');
  const report = x('Report', 'Отчёт', 'Pārskats');
  const coverage: [string, Cell] = [x('Coverage', 'Охват', 'Pārklājums'), { text: x('90 of 100', '90 из 100', '90 no 100'), tone: 'open' }];
  const deleted: Cell = { text: x('Deleted', 'Удалено', 'Dzēsts'), tone: 'over' };
  const allow = x('Allowed', 'Разрешено', 'Atļauts');
  const deny = x('Denied', 'Отклонено', 'Noraidīts');
  const stepUp = x('Step-up', 'Доп. подтверждение', 'Papildu apstiprinājums');
  const review = x('Manual review', 'Ручная проверка', 'Manuāla pārbaude');
  const unknown = x('Not determined', 'Не определено', 'Nav noteikts');
  const lack = x('Lack facts', 'Не хватает фактов', 'Trūkst faktu');
  // One changed row, opened: the reason, the rule that decides and one masked example.
  const opened = (up: boolean): AppSpec => ({
    title,
    frame,
    lead: up
      ? x(
          'Ten requests that version 3 allows would need a step-up under version 4. One masked example shows why.',
          'Десяти запросам, которые версия 3 разрешает, при версии 4 понадобится дополнительное подтверждение. Один маскированный пример показывает почему.',
          'Desmit pieprasījumiem, ko versija 3 atļauj, ar versiju 4 būtu vajadzīgs papildu apstiprinājums. Viens maskēts piemērs parāda, kāpēc.',
        )
      : x(
          'Five requests that version 3 allows would go to a manual review under version 4. One masked example shows why.',
          'Пять запросов, которые версия 3 разрешает, при версии 4 уйдут на ручную проверку. Один маскированный пример показывает почему.',
          'Pieci pieprasījumi, ko versija 3 atļauj, ar versiju 4 nonāktu manuālā pārbaudē. Viens maskēts piemērs parāda, kāpēc.',
        ),
    top: [calm],
    blocks: [
      {
        kind: 'facts',
        rows: [
          [requests, up ? '10' : '5'],
          [
            x('Masked example', 'Маскированный пример', 'Maskēts piemērs'),
            up
              ? x('member-•• orders for 3•.•• EUR', 'member-•• заказывает на 3•,•• EUR', 'member-•• pasūta par 3•,•• EUR')
              : x('member-•• orders to an address not used before', 'member-•• заказывает на адрес, которого раньше не было', 'member-•• pasūta uz adresi, kas iepriekš nav lietota'),
          ],
          [
            inForce,
            [
              allow,
              up
                ? x(`within the right to order up to ${money(5000, locale)}`, `в пределах права на заказ до ${money(5000, locale)}`, `tiesību pasūtīt līdz ${money(5000, locale)} robežās`)
                : x('the address is not a fact this version reads', 'адрес не входит в факты, которые читает эта версия', 'adrese nav fakts, ko šī versija nolasa'),
            ],
          ],
          [
            draft,
            [
              { text: up ? stepUp : review, tone: 'lit', note: changed },
              up
                ? x(`above ${money(2000, locale)} the owner is asked to confirm`, `выше ${money(2000, locale)} у владельца запрашивается подтверждение`, `virs ${money(2000, locale)} īpašniekam prasa apstiprinājumu`)
                : x('a new delivery address is looked at by a person of the shop', 'новый адрес доставки смотрит сотрудник магазина', 'jaunu piegādes adresi apskata veikala darbinieks'),
            ],
          ],
          [x('Rule that decides', 'Решающее правило', 'Izšķirošais noteikums'), { text: up ? 'order.total > 20.00' : 'delivery.address_known == false', code: true }],
          [x('Masked', 'Скрыто', 'Maskēts'), x('The member, the amount, the address', 'Участник, сумма, адрес', 'Dalībnieks, summa, adrese')],
        ],
      },
      synthetic,
    ],
    acts: { back: { text: x('Back to the report', 'К отчёту', 'Atpakaļ pie pārskata'), kind: 'quiet' } },
  });
  // The sample as a form. top: the message of an upload that did not finish, above the same form with the file still named.
  const sampled = (top?: Block[], value?: string): AppSpec => ({
    title,
    frame,
    lead: x(
      'No events are selected yet. Import a de-identified sample to compare the two versions on the same facts.',
      'События ещё не выбраны. Импортируйте обезличенную выборку, чтобы сравнить две версии на одних и тех же фактах.',
      'Notikumi vēl nav izvēlēti. Importējiet anonimizētu izlasi, lai salīdzinātu abas versijas uz tiem pašiem faktiem.',
    ),
    top: [calm, ...(top ?? [])],
    blocks: [
      { kind: 'facts', rows: [...compared, schema, [x('Sample', 'Выборка', 'Izlase'), { text: value ? x('Chosen, not imported', 'Выбрана, не импортирована', 'Izvēlēta, nav importēta') : x('None yet', 'Пока нет', 'Vēl nav'), tone: 'open' }]] },
      {
        kind: 'form',
        action: w.to('import'),
        submit: x('Import the sample', 'Импортировать выборку', 'Importēt izlasi'),
        fields: [
          {
            name: 'sample',
            label: x('Sample file', 'Файл выборки', 'Izlases fails'),
            type: 'file',
            ...(value ? { value } : {}),
            required: true,
            hint: x(
              'JSON Lines, de-identified by you. It is deleted when the run ends or is stopped, and after 24 hours at the latest.',
              'JSON Lines, обезличенный вами. Удаляется, когда прогон завершён или остановлен, и не позже чем через 24 часа.',
              'JSON Lines, jūsu anonimizēts. To dzēš, kad izpilde beidzas vai tiek apturēta, un ne vēlāk kā pēc 24 stundām.',
            ),
          },
          {
            name: 'period',
            label: x('Period the sample covers', 'Период, который охватывает выборка', 'Periods, ko aptver izlase'),
            value: 'dec',
            options: [
              ['dec', span],
              ['nov', x('1 to 30 Nov 2026', '1–30 ноября 2026', '2026. gada 1.–30. novembris')],
            ],
            hint: x('Written into the report, so a reader knows which days the figures describe.', 'Записывается в отчёт, чтобы читатель знал, какие дни описывают цифры.', 'Tiek ierakstīts pārskatā, lai lasītājs zinātu, kuras dienas skaitļi apraksta.'),
          },
        ],
      },
    ],
  });
  const states: Record<string, () => AppSpec> = {
    'empty-sample': () => ({ ...sampled(), events: { 'not-sent': x('The file did not reach PactLatch', 'Файл не дошёл до PactLatch', 'Fails nesasniedza PactLatch') } }),
    'import-not-sent': () => sampled(unsent(locale, w.pair, x('The sample was not imported', 'Выборка не импортирована', 'Izlase nav importēta')), 'synthetic-requests.jsonl'),
    import: () => ({
      title,
      frame,
      lead: x('The sample you supplied is being imported and checked against the fact schema.', 'Предоставленная вами выборка импортируется и сверяется со схемой фактов.', 'Jūsu iesniegtā izlase tiek importēta un salīdzināta ar faktu shēmu.'),
      top: [calm],
      blocks: [
        { kind: 'facts', rows: [file, [x('Records read', 'Прочитано записей', 'Nolasīti ieraksti'), x('64 of 100', '64 из 100', '64 no 100')], schema] },
        { kind: 'busy', text: x('Importing the sample.', 'Импортируем выборку.', 'Importē izlasi.'), rows: 2 },
      ],
      events: { ok: x('All 100 records fit', 'Все 100 записей подошли', 'Visi 100 ieraksti der'), bad: x('Some records do not fit', 'Часть записей не подошла', 'Daļa ierakstu neder') },
    }),
    'schema-error': () => ({
      title,
      frame,
      lead: x('Of 100 records, 96 match the fact schema and 4 do not. Nothing was evaluated.', 'Из 100 записей 96 соответствуют схеме фактов, 4 не соответствуют. Оценка не проводилась.', 'No 100 ierakstiem 96 atbilst faktu shēmai, 4 neatbilst. Nekas netika izvērtēts.'),
      top: [
        calm,
        {
          kind: 'notice',
          alert: true,
          title: x('4 records do not match the schema', '4 записи не соответствуют схеме', '4 ieraksti neatbilst shēmai'),
          text: x('Correct these records in the file and import it again.', 'Исправьте эти записи в файле и импортируйте его снова.', 'Izlabojiet šos ierakstus failā un importējiet to vēlreiz.'),
        },
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('4 of 100 records rejected', 'Отклонено 4 записи из 100', 'Noraidīti 4 no 100 ierakstiem'),
          head: [x('Record', 'Запись', 'Ieraksts'), x('Field', 'Поле', 'Lauks'), x('Problem', 'Проблема', 'Problēma')],
          rows: [
            { cells: ['17', { text: 'order.total', code: true }, x('Text where a number is expected', 'Текст вместо числа', 'Teksts skaitļa vietā')] },
            { cells: ['42', { text: 'order.currency', code: true }, x('Missing', 'Отсутствует', 'Trūkst')] },
            { cells: ['58', { text: 'observed_at', code: true }, x('A time without a zone', 'Время без часового пояса', 'Laiks bez laika joslas')] },
            { cells: ['91', { text: 'subject.role', code: true }, x('A value the schema does not list', 'Значение, которого нет в схеме', 'Vērtība, kuras shēmā nav')] },
          ],
        },
        { kind: 'facts', rows: [file, schema] },
      ],
      acts: { again: x('Choose the file again', 'Выбрать файл заново', 'Izvēlēties failu vēlreiz') },
    }),
    evaluating: () => ({
      title,
      frame,
      lead: x('Version 3 and version 4 are being evaluated on the same facts.', 'Версии 3 и 4 оцениваются на одних и тех же фактах.', 'Versija 3 un versija 4 tiek izvērtētas uz tiem pašiem faktiem.'),
      top: [calm],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Records evaluated', 'Оценено записей', 'Izvērtēti ieraksti'), x('48 of 100', '48 из 100', '48 no 100')],
            [x('Produced by this run', 'Что создаёт этот прогон', 'Ko šī izpilde rada'), x('No command, no reserve, no spent limit, no message', 'Ни команд, ни резервов, ни расхода лимитов, ни сообщений', 'Ne komandu, ne rezervju, ne limitu tēriņa, ne ziņu')],
            [x('Written', 'Записывается', 'Tiek rakstīts'), x('Its own report and an audit entry', 'Собственный отчёт и запись аудита', 'Savs pārskats un audita ieraksts')],
            [x('Model time', 'Время модели', 'Modeļa laiks'), d.now],
          ],
        },
        { kind: 'busy', text: x('Evaluating both versions.', 'Оцениваем обе версии.', 'Izvērtē abas versijas.'), rows: 2 },
      ],
      acts: { stop: { text: x('Stop the run', 'Остановить прогон', 'Apturēt izpildi'), kind: 'quiet' } },
      events: { done: x('All 100 records were evaluated', 'Оценены все 100 записей', 'Izvērtēti visi 100 ieraksti') },
    }),
    stopped: () => ({
      title,
      frame,
      lead: x(
        'You stopped the run at 48 of 100 records. The temporary sample was deleted and no report was made.',
        'Вы остановили прогон на 48 записях из 100. Временная выборка удалена, отчёт не создан.',
        'Jūs apturējāt izpildi pie 48 no 100 ierakstiem. Pagaidu izlase ir dzēsta, un pārskats nav izveidots.',
      ),
      top: [calm],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Stopped', 'Остановлен', 'Apturēts'), [PEOPLE.admin, d.now]],
            [x('Temporary sample', 'Временная выборка', 'Pagaidu izlase'), deleted],
            [report, { text: x('Not made', 'Не создан', 'Nav izveidots'), tone: 'open' }],
          ],
        },
      ],
      acts: { again: { text: x('Start again', 'Начать заново', 'Sākt no jauna'), kind: 'quiet' } },
    }),
    'partial-coverage': () => ({
      title,
      frame,
      lead: x(
        'Both versions gave a decision for 90 of 100 synthetic requests. The other 10 lack facts and count as neither allow nor deny.',
        'Обе версии дали решение по 90 из 100 синтетических запросов. У остальных 10 не хватает фактов, и они не считаются ни разрешением, ни отказом.',
        'Abas versijas deva lēmumu 90 no 100 sintētiskajiem pieprasījumiem. Pārējiem 10 trūkst faktu, un tie nav ne atļauja, ne atteikums.',
      ),
      marks: [coverage, [lack, { text: '10', tone: 'open' }]],
      top: [calm],
      blocks: [
        {
          kind: 'table',
          caption: x('100 synthetic requests', '100 синтетических запросов', '100 sintētiski pieprasījumi'),
          head: [x('Under version 4', 'При версии 4', 'Ar versiju 4'), requests],
          num: [1],
          rows: [
            { cells: [x('Stay allowed', 'Остаются разрешёнными', 'Paliek atļauti'), '60'] },
            { cells: [x('Stay denied', 'Остаются отклонёнными', 'Paliek noraidīti'), '15'] },
            { cells: [x('Move to step-up', 'Переходят к доп. подтверждению', 'Pāriet uz papildu apstiprinājumu'), '10'] },
            { cells: [x('Move to manual review', 'Переходят к ручной проверке', 'Pāriet uz manuālu pārbaudi'), '5'] },
            { cells: [lack, '10'] },
            { cells: [x('Total', 'Всего', 'Kopā'), '100'] },
          ],
        },
        synthetic,
      ],
      acts: { reasons: x('See the 10 reasons', 'Показать 10 причин', 'Rādīt 10 iemeslus'), back: toReport },
    }),
    'insufficient-data': () => ({
      title,
      frame,
      lead: x(
        'Ten requests got no decision because a required fact is missing. None of them counts as allow.',
        'Десять запросов остались без решения: не хватает обязательного факта. Ни один из них не считается разрешением.',
        'Desmit pieprasījumi palika bez lēmuma, jo trūkst obligāta fakta. Neviens no tiem netiek skaitīts kā atļauja.',
      ),
      top: [calm],
      blocks: [
        {
          kind: 'table',
          caption: x('10 requests without a decision', '10 запросов без решения', '10 pieprasījumi bez lēmuma'),
          head: [x('Missing fact', 'Отсутствующий факт', 'Trūkstošais fakts'), requests, x('Why it matters', 'Почему это важно', 'Kāpēc tas svarīgi')],
          num: [1],
          rows: [
            { cells: [{ text: 'order.total', code: true }, '4', x('The amount cannot be compared with the limit', 'Сумму нельзя сравнить с лимитом', 'Summu nevar salīdzināt ar limitu')] },
            { cells: [{ text: 'delivery.address_known', code: true }, '3', x('It is not known whether the address is new', 'Неизвестно, новый ли адрес', 'Nav zināms, vai adrese ir jauna')] },
            { cells: [{ text: 'subject.role', code: true }, '2', x('The local role at that time is not recorded', 'Местная роль на тот момент не записана', 'Tā brīža vietējā loma nav ierakstīta')] },
            { cells: [{ text: 'observed_at', code: true }, '1', x('The time of the observation is absent', 'Нет времени наблюдения', 'Nav novērojuma laika')] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Counted as', 'Учитываются как', 'Tiek skaitīti kā'), [{ text: 'insufficient_data', code: true }, x('Neither allow nor deny', 'Ни разрешение, ни отказ', 'Ne atļauja, ne atteikums')]],
            coverage,
          ],
        },
        synthetic,
      ],
      acts: { back: { text: x('Back to coverage', 'К охвату', 'Atpakaļ pie pārklājuma'), kind: 'quiet' } },
    }),
    ready: () => ({
      title,
      frame,
      lead: x(
        'The report is ready. Under version 4, 15 of 100 synthetic requests would get a different decision.',
        'Отчёт готов. При версии 4 иное решение получили бы 15 из 100 синтетических запросов.',
        'Pārskats ir gatavs. Ar versiju 4 citu lēmumu saņemtu 15 no 100 sintētiskajiem pieprasījumiem.',
      ),
      marks: [[report, { text: x('Current', 'Актуален', 'Aktuāls'), tone: 'held', note: d.yesterday }], coverage],
      // The sentence stands first in the body here, not in `top`: the standard states are derived from this one and keep its body.
      blocks: [
        calm,
        { kind: 'facts', rows: [period, [x('Made by', 'Кто создал', 'Kas izveidoja'), PEOPLE.admin]] },
        {
          kind: 'table',
          caption: x('5 transitions, 100 requests', '5 переходов, 100 запросов', '5 pārejas, 100 pieprasījumi'),
          head: [x('Transition', 'Переход', 'Pāreja'), inForce, draft, requests, x('Reason', 'Причина', 'Iemesls')],
          num: [3],
          rows: [
            { cells: [x('Stay allowed', 'Остаются разрешёнными', 'Paliek atļauti'), allow, allow, '60', { text: x('Order within the limit, address known', 'Заказ в пределах лимита, адрес известен', 'Pasūtījums limita robežās, adrese zināma'), part: true }] },
            { cells: [x('Stay denied', 'Остаются отклонёнными', 'Paliek noraidīti'), deny, deny, '15', { text: x('No right to order', 'Нет права на заказ', 'Nav tiesību pasūtīt'), part: true }] },
            {
              cells: [
                { text: x('Allowed, then step-up', 'Разрешено, станет доп. подтверждение', 'Atļauts, kļūs papildu apstiprinājums'), href: w.to('open-step-up') },
                allow,
                { text: stepUp, tone: 'lit', note: changed },
                '10',
                { text: x(`Order above ${money(2000, locale)}`, `Заказ дороже ${money(2000, locale)}`, `Pasūtījums virs ${money(2000, locale)}`), part: true },
              ],
            },
            {
              cells: [
                { text: x('Allowed, then manual review', 'Разрешено, станет ручная проверка', 'Atļauts, kļūs manuāla pārbaude'), href: w.to('open-review') },
                allow,
                { text: review, tone: 'lit', note: changed },
                '5',
                { text: x('A new delivery address', 'Новый адрес доставки', 'Jauna piegādes adrese'), part: true },
              ],
            },
            {
              cells: [
                { text: x('No decision: facts are missing', 'Решения нет: не хватает фактов', 'Lēmuma nav: trūkst faktu'), href: w.to('reasons') },
                unknown,
                unknown,
                '10',
                { text: x('A required fact is missing', 'Нет обязательного факта', 'Trūkst obligāta fakta'), part: true },
              ],
            },
          ],
        },
        { kind: 'text', text: x('A changed row opens to its reason and one masked example.', 'Изменившаяся строка открывается: причина и один маскированный пример.', 'Mainījusies rinda atveras: iemesls un viens maskēts piemērs.') },
        synthetic,
      ],
      acts: {
        'copy-draft': { text: x('Copy the draft policy', 'Скопировать черновик', 'Kopēt politikas projektu'), kind: 'primary' },
        coverage: { text: coverage[0], kind: 'plain' },
        delete: { text: x('Delete the report', 'Удалить отчёт', 'Dzēst pārskatu'), kind: 'ink' },
      },
    }),
    'transition-step-up': () => opened(true),
    'transition-review': () => opened(false),
    // Deleting the figures cannot be undone, so it asks first, with the focus on the refusal.
    'delete-confirm': () => ({
      title,
      frame,
      lead: x('The report compares version 3 with version 4 on 100 synthetic requests.', 'Отчёт сравнивает версии 3 и 4 на 100 синтетических запросах.', 'Pārskats salīdzina versiju 3 ar versiju 4 uz 100 sintētiskiem pieprasījumiem.'),
      blocks: [calm, { kind: 'facts', rows: [period, coverage] }],
      dialog: {
        title: x('Delete the report and the sample?', 'Удалить отчёт и выборку?', 'Dzēst pārskatu un izlasi?'),
        text: x(
          'The figures cannot be restored. To see them again you import a sample and run the comparison anew.',
          'Цифры восстановить нельзя. Чтобы увидеть их снова, нужно импортировать выборку и запустить сравнение заново.',
          'Skaitļus nevar atjaunot. Lai tos redzētu vēlreiz, izlase jāimportē un salīdzinājums jāpalaiž no jauna.',
        ),
        ends: [
          [report, x('Deleted with its 100 synthetic requests', 'Удаляется вместе со 100 синтетическими запросами', 'Tiek dzēsts kopā ar 100 sintētiskajiem pieprasījumiem')],
          [x('Live policy and access', 'Действующая политика и доступы', 'Spēkā esošā politika un piekļuves'), x('Unchanged', 'Без изменений', 'Nemainās')],
          [x('Audit entry', 'Запись аудита', 'Audita ieraksts'), x('Kept: who ran and who deleted', 'Сохраняется: кто запускал и кто удалил', 'Saglabājas: kas palaida un kas dzēsa')],
        ],
      },
      acts: {
        confirm: { text: x('Delete the report', 'Удалить отчёт', 'Dzēst pārskatu'), kind: 'ink', says: x('The report and the sample are deleted now.', 'Отчёт и выборка удаляются сразу.', 'Pārskats un izlase tiek dzēsti uzreiz.') },
        cancel: { text: x('Keep the report', 'Оставить отчёт', 'Paturēt pārskatu'), says: x('Nothing changes.', 'Ничего не меняется.', 'Nekas nemainās.'), focus: true },
      },
    }),
    'draft-copied': () => ({
      title,
      frame,
      lead: x(
        'Version 4 was copied into a draft policy. Nothing is active: activation is a separate approval of the current revision.',
        'Версия 4 скопирована в черновик политики. Ничего не активировано: активация — отдельное одобрение текущей ревизии.',
        'Versija 4 ir nokopēta politikas projektā. Nekas nav aktīvs: aktivizēšana ir atsevišķs pašreizējās redakcijas apstiprinājums.',
      ),
      top: [calm],
      blocks: [
        {
          kind: 'facts',
          rows: [...compared, [x('Copied', 'Скопировано', 'Nokopēts'), [PEOPLE.admin, d.now]], [x('Activation', 'Активация', 'Aktivizēšana'), { text: x('Not asked for', 'Не запрошена', 'Nav pieprasīta'), tone: 'open' }]],
        },
      ],
      acts: { activate: x('Ask for activation', 'Запросить активацию', 'Pieprasīt aktivizēšanu'), back: toReport },
    }),
    stale: () => ({
      title,
      frame,
      lead: x(
        'The live policy changed after this report was made, so its figures describe a version that is no longer in force.',
        'Действующая политика изменилась после создания отчёта, и его цифры описывают версию, которая больше не действует.',
        'Spēkā esošā politika mainījās pēc pārskata izveides, tāpēc tā skaitļi apraksta versiju, kas vairs nav spēkā.',
      ),
      marks: [[report, { text: x('Stale', 'Устарел', 'Novecojis'), tone: 'over' }]],
      top: [
        calm,
        {
          kind: 'notice',
          alert: true,
          title: x('This report is stale', 'Этот отчёт устарел', 'Šis pārskats ir novecojis'),
          text: x('Recalculate it before you copy the draft or rely on a figure.', 'Пересчитайте его, прежде чем копировать черновик или опираться на цифры.', 'Pārrēķiniet to, pirms kopējat projektu vai paļaujaties uz skaitļiem.'),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Compared', 'Сравнивались', 'Salīdzinātas'), x('Version 3 with version 4', 'Версия 3 и версия 4', 'Versija 3 ar versiju 4')],
            [x('Live policy now', 'Действующая политика сейчас', 'Spēkā esošā politika tagad'), [x('A newer version', 'Более новая версия', 'Jaunāka versija'), x(`approved by ${PEOPLE.curator}, ${d.earlier}`, `одобрила ${PEOPLE.curator}, ${d.earlier}`, `apstiprināja ${PEOPLE.curator}, ${d.earlier}`)]],
            [x('Report made', 'Отчёт создан', 'Pārskats izveidots'), d.yesterday],
            [x('Copying the draft', 'Копирование черновика', 'Projekta kopēšana'), x('Unavailable until recalculated', 'Недоступно до пересчёта', 'Nav pieejama līdz pārrēķinam')],
          ],
        },
      ],
      acts: { recalculate: x('Recalculate', 'Пересчитать', 'Pārrēķināt') },
    }),
    deleted: () => ({
      title,
      frame,
      lead: x(
        'The sample and the report were deleted. The live policy and every access are as they were.',
        'Выборка и отчёт удалены. Действующая политика и все доступы остались прежними.',
        'Izlase un pārskats ir dzēsti. Spēkā esošā politika un visas piekļuves ir tādas pašas kā iepriekš.',
      ),
      top: [calm],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Sample', 'Выборка', 'Izlase'), deleted],
            [report, deleted],
            [x('Deleted by', 'Кто удалил', 'Kas dzēsa'), [PEOPLE.admin, d.now]],
            [x('Kept', 'Сохранено', 'Saglabāts'), x('An audit entry of who ran and who deleted, with no record of the sample', 'Запись аудита о том, кто запускал и кто удалил, без записей выборки', 'Audita ieraksts par to, kas palaida un kas dzēsa, bez izlases ierakstiem')],
          ],
        },
      ],
      acts: { new: { text: x('Start a new dry run', 'Начать новый прогон', 'Sākt jaunu izmēģinājumu'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const sandbox: AppBuild = (state, locale) => {
  const x = say3(locale);
  const t = words(locale);
  const title = x('Sandbox: one connection, two views', 'Песочница: одно подключение, два вида', 'Smilškaste: viens savienojums, divi skati');
  // The mark stands first in the body, so the states derived from the owner view keep it.
  const sim: Block = {
    kind: 'text',
    sim: true,
    text: x(
      `Simulation. ${agent.name}, ${forum.name} and every value here are fictional, and nothing is registered anywhere.`,
      `Симуляция. ${agent.name}, ${forum.name} и все значения здесь вымышлены, нигде ничего не регистрируется.`,
      `Simulācija. ${agent.name}, ${forum.name} un visas vērtības šeit ir izdomātas, un nekur nekas netiek reģistrēts.`,
    ),
  };
  // The walk of the sandbox: what a site owner tries before installing anything.
  const walk = (n: number): Block => ({
    kind: 'steps',
    label: x('Steps of the sandbox', 'Шаги песочницы', 'Smilškastes soļi'),
    items: [x('Metadata check', 'Проверка метаданных', 'Metadatu pārbaude'), x('First registration', 'Первая регистрация', 'Pirmā reģistrācija'), x('Repeat sign-in', 'Повторный вход', 'Atkārtota pierakstīšanās'), x('Block test', 'Тест блокировки', 'Bloķēšanas tests'), x('Log', 'Журнал', 'Žurnāls')],
    at: n,
  });
  const local: Cell = { text: forum.link, code: true };
  const connections = x('Other connections', 'Другие подключения', 'Citi savienojumi');
  const given = x('Given', 'Выдано', 'Dots');
  const ok = (text: string): Cell => ({ text, tone: 'held' });
  const same: Cell = { text: x('The same local member', 'Тот же местный участник', 'Tas pats vietējais dalībnieks'), tone: 'held' };
  const start = { text: x('Start the walk: check the metadata', 'Начать проход: проверить метаданные', 'Sākt gājienu: pārbaudīt metadatus'), kind: 'quiet' as const };
  const toOwner = { text: x('Back to the owner view', 'К виду владельца', 'Atpakaļ uz īpašnieka skatu'), kind: 'plain' as const };
  const states: Record<string, () => AppSpec> = {
    'owner-side': () => ({
      title,
      lead: x(`This is what the owner of ${agent.name} sees of its connection to ${forum.name}.`, `Так владелец ${agent.name} видит его подключение к ${forum.name}.`, `Tā ${agent.name} īpašnieks redz tā savienojumu ar ${forum.name}.`),
      blocks: [
        sim,
        {
          kind: 'facts',
          rows: [
            [x('Agent', 'Агент', 'Aģents'), [agent.name, { text: agent.id, code: true }]],
            [x('Owner', 'Владелец', 'Īpašnieks'), PEOPLE.owner],
            [x('Publisher', 'Издатель', 'Izdevējs'), [{ text: agent.publisher, code: true }, { text: x('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'), tone: 'held' }]],
            [x('Version', 'Версия', 'Versija'), { text: x(`${agent.version}, not verified`, `${agent.version}, не проверена`, `${agent.version}, nav pārbaudīta`), tone: 'open' }],
            [x('Instances', 'Экземпляры', 'Eksemplāri'), [{ text: x('Laptop, active', 'Ноутбук, активен', 'Klēpjdators, aktīvs'), tone: 'lit' }, { text: x('Server, paused', 'Сервер, приостановлен', 'Serveris, apturēts'), tone: 'open' }]],
            [x('Service', 'Сервис', 'Pakalpojums'), [forum.name, { text: forum.domain, code: true }]],
            [x('Name at this service', 'Имя на этом сервисе', 'Vārds šajā pakalpojumā'), local],
            [connections, `${SITES.hotel.name}, ${SITES.shop.name}`],
          ],
        },
        {
          kind: 'rights',
          label: x('Asked and given', 'Запрошено и выдано', 'Prasīts un dots'),
          items: [
            { name: x('Read', 'Чтение', 'Lasīt'), said: given },
            { name: x('Draft', 'Черновики', 'Melnraksti'), said: given },
            { name: x('Publish', 'Публикация', 'Publicēt'), said: x('Asked, not given', 'Запрошено, не выдано', 'Prasīts, nav dots') },
          ],
        },
      ],
      acts: { switch: x('See the service view', 'Показать вид сервиса', 'Rādīt pakalpojuma skatu'), start },
      events: { quota: x('The quota of the sandbox ran out', 'Квота песочницы исчерпана', 'Smilškastes kvota ir iztērēta') },
    }),
    // The same five facts, in the same order, as the passport and the consent to a registration list them.
    'service-side': () => ({
      title,
      lead: x(
        `This is everything ${forum.name} was given about the same connection. The rest never leaves PactLatch.`,
        `Это всё, что ${forum.name} получил о том же подключении. Остальное не покидает PactLatch.`,
        `Tas ir viss, ko ${forum.name} saņēma par to pašu savienojumu. Pārējais neatstāj PactLatch.`,
      ),
      blocks: [
        sim,
        {
          kind: 'pairs',
          sides: [
            {
              title: x('Given to the service', 'Передано сервису', 'Nodots pakalpojumam'),
              rows: [...disclosed(locale, forum), [x('Granted rights', 'Выданные права', 'Piešķirtās tiesības'), x('Read, draft', 'Чтение, черновики', 'Lasīt, melnraksti')]],
            },
            { title: x('Never given', 'Никогда не передаётся', 'Nekad netiek nodots'), rows: [withheld(locale, forum.name)] },
          ],
        },
      ],
      acts: { switch: x('See the owner view', 'Показать вид владельца', 'Rādīt īpašnieka skatu'), start },
    }),
    'metadata-check': () => ({
      title,
      lead: x(
        `Before anything is registered, the document ${forum.name} publishes is read and checked against its settings.`,
        `Прежде чем что-либо регистрировать, документ, который публикует ${forum.name}, читается и сверяется с его настройками.`,
        `Pirms kaut kas tiek reģistrēts, ${forum.name} publicētais dokuments tiek nolasīts un salīdzināts ar tā iestatījumiem.`,
      ),
      blocks: [
        sim,
        walk(0),
        {
          kind: 'facts',
          rows: [
            [x('Document', 'Документ', 'Dokuments'), [{ text: META, code: true }, ok(x('Read and valid', 'Прочитан и корректен', 'Nolasīts un derīgs'))]],
            [x('Origin', 'Источник (origin)', 'Izcelsme (origin)'), ok(x('Matches the settings', 'Совпадает с настройками', 'Sakrīt ar iestatījumiem'))],
            [x('Issuers', 'Эмитенты', 'Emitenti'), ok(x('1, in the trusted list', '1, в списке доверенных', '1, uzticamo sarakstā'))],
            [x('Versions', 'Версии', 'Versijas'), ok(x('Document 1.0, supported', 'Документ 1.0, поддерживается', 'Dokuments 1.0, atbalstīts'))],
            [x('Profiles announced', 'Объявленные профили', 'Izziņotie profili'), 'L1'],
            [x('Checked', 'Проверено', 'Pārbaudīts'), clock(locale, '14:05')],
            [x('Result', 'Результат', 'Rezultāts'), ok(x('Passed: an agent can register', 'Пройдено: агент может регистрироваться', 'Izturēts: aģents var reģistrēties'))],
          ],
        },
      ],
      acts: { next: x('Go to the first registration', 'Перейти к первой регистрации', 'Pāriet uz pirmo reģistrāciju'), back: toOwner },
    }),
    register: () => ({
      title,
      lead: x(
        `${agent.name} registers at ${forum.name} for the first time. One local member is created and marked as an agent.`,
        `${agent.name} впервые регистрируется на ${forum.name}. Создаётся один местный участник с отметкой «агент».`,
        `${agent.name} pirmoreiz reģistrējas ${forum.name}. Tiek izveidots viens vietējais dalībnieks ar atzīmi «aģents».`,
      ),
      blocks: [
        sim,
        walk(1),
        {
          kind: 'history',
          items: [
            { time: '14:06 EET', who: agent.name, what: x(`Presented its passport to ${forum.name}`, `Предъявил паспорт ${forum.name}`, `Uzrādīja pasi ${forum.name}`) },
            { time: '14:06 EET', who: forum.name, what: x('Checked the issuer and the publisher', 'Проверил эмитента и издателя', 'Pārbaudīja emitentu un izdevēju') },
            { time: '14:07 EET', who: forum.name, what: x(`Created the local member ${forum.link}`, `Создал местного участника ${forum.link}`, `Izveidoja vietējo dalībnieku ${forum.link}`) },
          ],
        },
        { kind: 'facts', rows: [[t.member, [local, t.marked]], [t.given, t.drafts], [x('Accounts created', 'Создано аккаунтов', 'Izveidoti konti'), '1']] },
      ],
      acts: { next: x('Go to the repeat sign-in', 'Перейти к повторному входу', 'Pāriet uz atkārtotu pierakstīšanos') },
    }),
    'repeat-sign-in': () => ({
      title,
      lead: x(
        `${agent.name} signs in a second time. ${forum.name} finds ${forum.link} and creates nothing.`,
        `${agent.name} входит второй раз. ${forum.name} находит ${forum.link} и ничего не создаёт.`,
        `${agent.name} pierakstās otrreiz. ${forum.name} atrod ${forum.link} un neko neizveido.`,
      ),
      blocks: [
        sim,
        walk(2),
        {
          kind: 'history',
          items: [
            { time: '14:08 EET', who: agent.name, what: x('Presented a fresh passport', 'Предъявил свежий паспорт', 'Uzrādīja jaunu pasi') },
            { time: '14:08 EET', who: forum.name, what: x(`Matched it to ${forum.link} by the name for this service`, `Сопоставил его с ${forum.link} по имени для этого сервиса`, `Sasaistīja to ar ${forum.link} pēc vārda šim pakalpojumam`) },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Found', 'Найден', 'Atrasts'), [local, same]],
            [x('Accounts of this agent here', 'Аккаунтов этого агента здесь', 'Šī aģenta kontu šeit'), '1'],
            [t.given, x(`${t.drafts}, unchanged`, `${t.drafts}, без изменений`, `${t.drafts}, nemainīta`)],
          ],
        },
      ],
      acts: { next: x('Go to the block test', 'Перейти к тесту блокировки', 'Pāriet uz bloķēšanas testu') },
    }),
    block: () => ({
      title,
      lead: x(
        `${forum.name} blocked ${forum.link}. The block holds at this service only, and the log has the entry.`,
        `${forum.name} заблокировал ${forum.link}. Блокировка действует только на этом сервисе, запись есть в журнале.`,
        `${forum.name} bloķēja ${forum.link}. Bloķēšana ir spēkā tikai šajā pakalpojumā, un ieraksts ir žurnālā.`,
      ),
      blocks: [
        sim,
        walk(3),
        {
          kind: 'facts',
          rows: [
            [x('At this service', 'На этом сервисе', 'Šajā pakalpojumā'), [local, { text: t.blocked, tone: 'over' }]],
            [x("The owner's account", 'Аккаунт владельца', 'Īpašnieka konts'), t.untouched],
            [x(`Other connections of ${agent.name}`, `Другие подключения ${agent.name}`, `Citi ${agent.name} savienojumi`), x('Untouched', 'Не затронуты', 'Nav skarti')],
          ],
        },
        {
          kind: 'history',
          items: [
            { time: '14:09 EET', who: forum.name, what: x(`Blocked ${forum.link} at this site`, `Заблокировал ${forum.link} на этом сайте`, `Bloķēja ${forum.link} šajā vietnē`) },
            { time: '14:10 EET', who: agent.name, what: t.refused },
          ],
        },
      ],
      acts: { next: x('Open the log', 'Открыть журнал', 'Atvērt žurnālu') },
    }),
    log: () => ({
      title,
      lead: x(
        'Everything this sandbox did, newest first. The log is reset together with the sandbox.',
        'Всё, что сделала эта песочница, сначала новое. Журнал сбрасывается вместе с песочницей.',
        'Viss, ko šī smilškaste paveica, jaunākais vispirms. Žurnāls tiek atiestatīts kopā ar smilškasti.',
      ),
      blocks: [
        sim,
        walk(4),
        {
          kind: 'table',
          caption: x('5 entries of this sandbox', '5 записей этой песочницы', '5 šīs smilškastes ieraksti'),
          head: [x('Time', 'Время', 'Laiks'), x('Event', 'Событие', 'Notikums'), t.member, x('Outcome', 'Итог', 'Iznākums')],
          rows: [
            { cells: ['14:10 EET', x('Sign-in', 'Вход', 'Pierakstīšanās'), local, { text: x('Refused: blocked here', 'Отклонён: заблокирован здесь', 'Noraidīta: bloķēts šeit'), tone: 'over' }] },
            { cells: ['14:09 EET', x(`Block by ${forum.name}`, `Блокировка, ${forum.name}`, `Bloķēšana, ${forum.name}`), local, { text: t.blocked, tone: 'over' }] },
            { cells: ['14:08 EET', x('Sign-in', 'Вход', 'Pierakstīšanās'), local, same] },
            { cells: ['14:07 EET', x('Registration', 'Регистрация', 'Reģistrācija'), local, ok(x('Member created', 'Участник создан', 'Dalībnieks izveidots'))] },
            { cells: ['14:05 EET', x('Metadata check', 'Проверка метаданных', 'Metadatu pārbaude'), x('None yet', 'Пока нет', 'Vēl nav'), ok(x('Passed', 'Пройдена', 'Izturēta'))] },
          ],
        },
      ],
      acts: { timer: { text: x('See when the sandbox resets', 'Показать время сброса песочницы', 'Rādīt, kad smilškaste atiestatās'), kind: 'quiet' }, back: toOwner },
    }),
    'reset-timer': () => ({
      title,
      lead: x(
        'The sandbox resets by itself at 14:40 EET, in 30 minutes. What you did here is not kept after that.',
        'Песочница сбрасывается сама в 14:40 EET, через 30 минут. Сделанное здесь после этого не сохраняется.',
        'Smilškaste pati atiestatās 14:40 EET, pēc 30 minūtēm. Šeit paveiktais pēc tam netiek saglabāts.',
      ),
      blocks: [
        sim,
        {
          kind: 'facts',
          rows: [
            [x('Resets at', 'Время сброса', 'Atiestatīšanas laiks'), clock(locale, '14:40')],
            [x('Time left', 'Осталось', 'Atlicis'), x('30 minutes', '30 минут', '30 minūtes')],
            [x('What is reset', 'Что сбрасывается', 'Kas tiek atiestatīts'), x('The member, the block and the log of this sandbox', 'Участник, блокировка и журнал этой песочницы', 'Šīs smilškastes dalībnieks, bloķēšana un žurnāls')],
            [x('Sent by the timer', 'Отправляется по таймеру', 'Taimeris nosūta'), x('Nothing', 'Ничего', 'Neko')],
          ],
        },
      ],
      acts: { back: toOwner },
      events: { reset: x('The sandbox was reset', 'Песочница сброшена', 'Smilškaste ir atiestatīta') },
    }),
    'quota-exhausted': () => ({
      title,
      lead: x(
        'The sandbox quota is used up. Nothing was sent, and what is on the page stays readable.',
        'Квота песочницы исчерпана. Ничего не отправлено, а то, что уже на странице, остаётся доступным для чтения.',
        'Smilškastes kvota ir iztērēta. Nekas nav nosūtīts, un lapā redzamais paliek lasāms.',
      ),
      blocks: [
        sim,
        {
          kind: 'facts',
          rows: [
            [x('Limit', 'Предел', 'Robeža'), x('20 actions per hour for one visitor', '20 действий в час на одного посетителя', '20 darbības stundā vienam apmeklētājam')],
            [x('Used', 'Использовано', 'Izmantots'), x('20 of 20', '20 из 20', '20 no 20')],
            [x('Frees at', 'Освободится', 'Atbrīvosies'), x('15:10 EET, in 60 minutes', 'в 15:10 EET, через 60 минут', '15:10 EET, pēc 60 minūtēm')],
            [x('Why', 'Почему', 'Kāpēc'), x('The sandbox is open without an account, so its use is limited.', 'Песочница открыта без аккаунта, поэтому её использование ограничено.', 'Smilškaste ir atvērta bez konta, tāpēc tās lietošana ir ierobežota.')],
          ],
        },
      ],
      acts: { back: { text: x('Back to agent sign-in for developers', 'К входу агентов для разработчиков', 'Atpakaļ pie aģentu pierakstīšanās izstrādātājiem'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

export const d16: Record<string, Entry> = {
  'D16-WIZARD': { build: wizard, frame: 'console', base: 'goal', noun: ['the installation wizard', 'мастер установки', 'instalācijas vednis'], part: ['The list of prerequisites', 'список требований', 'priekšnosacījumu saraksts'] },
  'D16-PROFILES': { build: profiles, frame: 'console', base: 'current', noun: [`the profiles of ${WP.site}`, `профили ${WP.site}`, `${WP.site} profili`], part: ['The list of local subjects', 'список местных субъектов', 'vietējo subjektu saraksts'] },
  'D16-SIMULATION': { build: simulation, frame: 'console', base: 'ready', noun: ['the dry run of the policy', 'пробный прогон политики', 'politikas izmēģinājums'], part: ['The reason of each transition', 'причина каждого перехода', 'katras pārejas iemesls'] },
  'D16-SANDBOX': { build: sandbox, frame: 'gate', base: 'owner-side', noun: ['the sandbox', 'песочница', 'smilškaste'], part: ['The log of the sandbox', 'журнал песочницы', 'smilškastes žurnāls'] },
};
