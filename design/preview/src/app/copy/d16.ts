// D16: the path of somebody who owns a site or an API. The installation wizard, the move between profiles, a dry run of a policy and the sandbox.
// Every site, version, member, policy and number is fictional.
import { agent, money, SITES, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Link } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import { PEOPLE, when } from './common';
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
  const names: Record<LevelId, string> = { l1: 'L1 Identity', l2: 'L2 Access', l3: 'L3 Actions', l4: 'L4 Verification', observe: x('Observe: read only', 'Режим наблюдения (observe)', 'Novērošanas režīms (observe)') };
  const says: Record<LevelId, string> = {
    l1: x('An agent signs in as itself.', 'Агент входит от своего имени.', 'Aģents pierakstās pats savā vārdā.'),
    l2: x('An agent acts for a person, and the access can be revoked.', 'Агент действует от имени человека, доступ можно отозвать.', 'Aģents rīkojas cilvēka vārdā, un piekļuvi var atsaukt.'),
    l3: x('An agent does actions on agreed terms.', 'Агент выполняет действия на согласованных условиях.', 'Aģents veic darbības ar saskaņotiem noteikumiem.'),
    l4: x('A result is proven by reading the stored state back.', 'Результат доказывается: сохранённое состояние перечитывается.', 'Rezultātu pierāda, nolasot saglabāto stāvokli.'),
    observe: x('Results of operations you already run are checked. Nothing is written.', 'Проверяются результаты операций, которые у вас уже идут. Ничего не записывается.', 'Tiek pārbaudīti jau notiekošo darbību rezultāti. Nekas netiek rakstīts.'),
  };
  const status: Record<Ring, Cell> = {
    on: { text: x('On', 'Включён', 'Ieslēgts'), tone: 'lit' },
    asked: { text: x('Being added', 'Добавляется', 'Tiek pievienots'), tone: 'open' },
    off: { text: x('Off', 'Выключен', 'Izslēgts'), tone: 'open' },
    none: { text: x('Not chosen', 'Не выбран', 'Nav izvēlēts'), tone: 'open' },
  };
  const never: Cell = { text: x('Never', 'Никогда', 'Nekad'), withheld: true };
  return {
    frame: { org: WP.site, user: PEOPLE.admin },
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
    copy: { action: x('Copy', 'Скопировать', 'Kopēt'), done: x('Copied.', 'Скопировано.', 'Nokopēts.'), failed: x('Not copied. The text is selected: press Ctrl+C.', 'Не скопировано. Текст выделен: нажмите Ctrl+C.', 'Nav nokopēts. Teksts ir iezīmēts: nospiediet Ctrl+C.') },
    // The five rings of one connection, L1 first. said: a status that needs its own word or its reason.
    levels: (l1: Ring, l2: Ring, l3: Ring, l4: Ring, observe: Ring, said: Partial<Record<LevelId, Cell>> = {}): Block => {
      const rings: Record<LevelId, Ring> = { l1, l2, l3, l4, observe };
      return { kind: 'levels', label: x('Profiles', 'Профили', 'Profili'), items: ORDER.map((id) => ({ id, name: names[id], says: says[id], status: said[id] ?? status[rings[id]], ring: rings[id] })) };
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
  const back = (to: string): Link => ({ text: t.back, href: w.state(to), kind: 'quiet' });
  const toResult: Link = { text: x('Back to the result', 'К результату', 'Atpakaļ pie rezultāta'), href: w.state('done'), kind: 'quiet' };
  const day = (time: string) => `${d.registered}, ${time} EET`;
  const member: Cell = { text: TEST, code: true };
  const found = (note?: string): Cell => ({ text: x('Found', 'Найдено', 'Atrasts'), tone: 'held', note });
  const no: Cell = { text: x('Not the cause', 'Не причина', 'Nav cēlonis'), tone: 'held' };
  const again = x('Check again', 'Проверить снова', 'Pārbaudīt vēlreiz');
  const states: Record<string, () => AppSpec> = {
    goal: () => ({
      title: x('Set up agent sign-in', 'Настройка входа агентов', 'Aģentu pierakstīšanās iestatīšana'),
      frame,
      lead: x('Nothing is registered at any outside cloud, and people keep their own sign-in.', 'Ни в каком внешнем облаке ничего не регистрируется, а вход людей остаётся прежним.', 'Nevienā ārējā mākonī nekas netiek reģistrēts, un cilvēku pierakstīšanās paliek, kāda bija.'),
      top: [steps(0)],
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
                ['l1', x('Sign in as themselves', 'Входить от своего имени', 'Pierakstīties pašiem'), x('L1 Identity. Installs the plugin and one trusted issuer.', 'L1 Identity. Ставятся плагин и один доверенный эмитент.', 'L1 Identity. Uzstāda spraudni un vienu uzticamu izdevēju (emitentu).')],
                ['l2', x('Act for a person', 'Действовать от имени человека', 'Rīkoties cilvēka vārdā'), x('L2 Access. Adds consent, a check of authority and revocation.', 'L2 Access. Добавляет согласие, проверку полномочий и отзыв.', 'L2 Access. Pievieno piekrišanu, pilnvaru pārbaudi un atsaukšanu.')],
                ['l3', x('Do agreed actions', 'Выполнять согласованные действия', 'Veikt saskaņotas darbības'), x('L3 Actions. Adds a catalog, a policy and an action handler.', 'L3 Actions. Добавляет каталог, политику и обработчик действий.', 'L3 Actions. Pievieno katalogu, politiku un darbību apstrādātāju.')],
                ['l4', x('Prove results', 'Доказывать результаты', 'Pierādīt rezultātus'), x('L4 Verification. Adds a contract for reading facts and for delivery.', 'L4 Verification. Добавляет контракт чтения фактов и доставки.', 'L4 Verification. Pievieno faktu nolasīšanas un piegādes līgumu.')],
                ['observe', x('Only check results', 'Только проверять результаты', 'Tikai pārbaudīt rezultātus'), x('Observe: read only. A fact source for operations you already run.', 'Режим наблюдения (observe). Источник фактов для операций, которые у вас уже идут.', 'Novērošanas režīms (observe). Faktu avots darbībām, kas jums jau notiek.')],
              ],
            },
          ],
        },
        { kind: 'head', text: x('What this answer needs', 'Что нужно для этого ответа', 'Kas vajadzīgs šai atbildei') },
        t.levels('on', 'none', 'none', 'none', 'none', { l1: { text: x('Chosen', 'Выбран', 'Izvēlēts'), tone: 'lit' } }),
        {
          kind: 'facts',
          rows: [
            [x('Asked of this site', 'Нужно от этого сайта', 'Vajadzīgs no šīs vietnes'), x('Create members marked as agents, give them one role, block them here', 'Создавать участников с отметкой «агент», давать им одну роль, блокировать их здесь', 'Veidot dalībniekus ar atzīmi «aģents», dot tiem vienu lomu, bloķēt tos šeit')],
            [x('Not needed', 'Не нужно', 'Nav vajadzīgs'), x('L2, L3 and L4, orders, payments, a fact source', 'L2, L3 и L4, заказы, платежи, источник фактов', 'L2, L3 un L4, pasūtījumi, maksājumi, faktu avots')],
            [x('Outside cloud', 'Внешнее облако', 'Ārējais mākonis'), [x('None. Your PactLatch instance:', 'Нет. Ваш сервер PactLatch:', 'Nav. Jūsu PactLatch serveris:'), { text: INSTANCE, code: true }]],
            [t.people, x('Not replaced and not changed', 'Не заменяется и не меняется', 'Netiek aizstāta un netiek mainīta')],
          ],
        },
      ],
    }),
    package: () => ({
      title: x(`Package for ${WP.platform} ${WP.version}`, `Пакет для ${WP.platform} ${WP.version}`, `Pakotne platformai ${WP.platform} ${WP.version}`),
      frame,
      lead: x(
        `The ${t.pkg} ${PKG_VERSION} fits this site. One prerequisite is missing, and nothing is enabled until it is found.`,
        `Этому сайту подходит ${t.pkg} ${PKG_VERSION}. Одной предпосылки не хватает, и пока её нет, ничего не включается.`,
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
          caption: x('Prerequisites: 3 found, 1 missing', 'Предпосылки: 3 найдены, 1 отсутствует', 'Priekšnosacījumi: 3 atrasti, 1 trūkst'),
          head: [x('Prerequisite', 'Предпосылка', 'Priekšnosacījums'), x('Needed', 'Нужно', 'Vajag'), x('State', 'Состояние', 'Stāvoklis')],
          rows: [
            { cells: ['PHP', x('8.2 or newer', '8.2 или новее', '8.2 vai jaunāka'), found('8.3')] },
            { cells: ['HTTPS', x('A valid certificate', 'Действующий сертификат', 'Derīgs sertifikāts'), found()] },
            { cells: [x('Scheduler', 'Планировщик', 'Plānotājs'), x('WP-Cron or a system cron', 'WP-Cron или системный cron', 'WP-Cron vai sistēmas cron'), found('WP-Cron')] },
            { cells: [x('Outbound HTTP client', 'Исходящий HTTP-клиент', 'Izejošais HTTP klients'), x('Requests to your PactLatch instance', 'Запросы к вашему серверу PactLatch', 'Pieprasījumi jūsu PactLatch serverim'), { text: x('Missing', 'Отсутствует', 'Trūkst'), tone: 'alert', note: x('blocked by the host', 'заблокирован хостом', 'bloķē resursdators') }] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Platform found', 'Найденная платформа', 'Atrastā platforma'), x(`${WP.platform} ${WP.version}, a multisite network with 2 sites`, `${WP.platform} ${WP.version}, сеть из 2 сайтов`, `${WP.platform} ${WP.version}, tīkls ar 2 vietnēm`)],
            [x('Package', 'Пакет', 'Pakotne'), x(`PactLatch ${t.pkg} ${PKG_VERSION}`, `${pick3(locale, WP.pkgCap)} PactLatch ${PKG_VERSION}`, `PactLatch ${t.pkg} ${PKG_VERSION}`)],
            [x('Site in scope', 'Сайт в области действия', 'Vietne tvērumā'), x(`${WP.site}. Quay Notes is not touched.`, `${WP.site}. Quay Notes не затрагивается.`, `${WP.site}. Quay Notes netiek skarta.`)],
            [x('Compatibility', 'Совместимость', 'Saderība'), { text: x('See the card for this version', 'Карточка для этой версии', 'Kartīte šai versijai'), href: w.state('compat-check') }],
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
      acts: { next: again },
      extra: [back('goal'), { text: x('My system is not listed', 'Системы нет в списке', 'Sistēmas nav sarakstā'), href: w.state('unknown-system'), kind: 'quiet' }],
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
            [x('Issuers', 'Эмитенты', 'Izdevēji (emitenti)'), [{ text: ISSUER, code: true }, { text: x('In the trusted list', 'В списке доверенных', 'Uzticamo sarakstā'), tone: 'held' }]],
            [x('Versions', 'Версии', 'Versijas'), [x(`Document 1.0, ${t.pkg} ${PKG_VERSION}`, `Документ 1.0, ${t.pkg} ${PKG_VERSION}`, `Dokuments 1.0, ${t.pkg} ${PKG_VERSION}`), { text: x('Being checked', 'Проверяются', 'Tiek pārbaudītas'), tone: 'open' }]],
          ],
        },
        { kind: 'code', label: x('The published document', 'Опубликованный документ', 'Publicētais dokuments'), text: DOC, copy: t.copy },
        { kind: 'text', text: x('The document holds no secrets, no member names and no history.', 'В документе нет секретов, имён участников и истории.', 'Dokumentā nav noslēpumu, dalībnieku vārdu un vēstures.') },
      ],
      events: { ok: x('Origin, issuers and versions match', 'Источник, эмитенты и версии совпали', 'Izcelsme, izdevēji un versijas sakrīt'), failed: x('A check failed', 'Проверка не прошла', 'Pārbaude neizdevās') },
      extra: [back('package')],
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
          title: x('The issuer is not in the trusted list', 'Эмитента нет в списке доверенных', 'Izdevēja (emitenta) nav uzticamo sarakstā'),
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
            { cells: [x('Metadata', 'Метаданные', 'Metadati'), no, x('The document was read and is valid', 'Документ прочитан и корректен', 'Dokuments nolasīts un ir derīgs'), x('Publish the document at the address given', 'Опубликовать документ по заданному адресу', 'Publicēt dokumentu norādītajā adresē')] },
            { cells: [x('Trust', 'Доверие', 'Uzticēšanās'), { text: x('The cause', 'Причина сбоя', 'Cēlonis'), tone: 'alert' }, x('The issuer is not trusted here', 'Эмитент здесь не доверенный', 'Izdevējs (emitents) šeit nav uzticams'), x('Add the issuer to the trusted list', 'Добавить эмитента в список доверенных', 'Pievienot izdevēju uzticamo sarakstam')] },
            { cells: [x('Local role', 'Местная роль', 'Vietējā loma'), no, x(`The role ${t.role} for agents exists`, `Роль «${t.role}» для агентов существует`, `Aģentu loma «${t.role}» pastāv`), x('Create the role or choose another', 'Создать роль или выбрать другую', 'Izveidot lomu vai izvēlēties citu')] },
            { cells: [x('Expired decision', 'Истёкшее решение', 'Beidzies lēmums'), no, x('No decision is waiting or expired', 'Ожидающих и истёкших решений нет', 'Nav gaidošu vai beigušos lēmumu'), x('Ask for the decision again', 'Запросить решение заново', 'Prasīt lēmumu no jauna')] },
            { cells: [x('Fact source', 'Источник фактов', 'Faktu avots'), no, x('L1 uses no fact source', 'L1 не использует источник фактов', 'L1 neizmanto faktu avotu'), x('Connect the source again', 'Подключить источник заново', 'Pieslēgt avotu no jauna')] },
          ],
        },
      ],
      extra: [{ text: again, href: w.state('metadata'), kind: 'primary' }],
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
            [x('This site received', 'Сайт получил', 'Vietne saņēma'), x('A name for this site, the publisher, the version', 'Имя для этого сайта, издателя, версию', 'Šai vietnei domātu vārdu, izdevēju, versiju')],
            [t.ownerName, t.never],
            [t.globalId, t.never],
          ],
        },
      ],
      acts: { next: t.next },
      extra: [back('metadata')],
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
      acts: { next: t.next },
      extra: [back('first-agent')],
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
      acts: { next: x('Finish', 'Завершить', 'Pabeigt') },
      extra: [back('repeat-sign-in')],
    }),
    done: () => ({
      title: x('L1 is working', 'L1 работает', 'L1 darbojas'),
      frame,
      lead: x(
        `Agents can register and sign in at ${WP.site} as separate members. This is a finished result: L2, L3 and L4 are optional.`,
        `Агенты могут регистрироваться и входить на ${WP.site} как отдельные участники. Это законченный результат: L2, L3 и L4 необязательны.`,
        `Aģenti var reģistrēties un pierakstīties ${WP.site} kā atsevišķi dalībnieki. Tas ir pabeigts rezultāts: L2, L3 un L4 nav obligāti.`,
      ),
      marks: [
        [t.people, { text: x('Unchanged', 'Без изменений', 'Nemainīta'), tone: 'held' }],
        [x('Agent sign-in', 'Вход агентов', 'Aģentu pierakstīšanās'), { text: x('On, test', 'Включён, тест', 'Ieslēgta, tests'), tone: 'lit' }],
        [x('Acting for a person', 'Действия от имени человека', 'Rīcība cilvēka vārdā'), { text: x('Not enabled', 'Не включены', 'Nav ieslēgta'), tone: 'open' }],
      ],
      top: [steps(6)],
      blocks: [
        t.levels('on', 'none', 'none', 'none', 'none'),
        {
          kind: 'facts',
          rows: [
            [x('People', 'Люди', 'Cilvēki'), x("The forum's own sign-in form, as before", 'Обычная форма входа форума, как раньше', 'Foruma paša pierakstīšanās forma, kā līdz šim')],
            [x('Agents', 'Агенты', 'Aģenti'), x(`Separate members marked as agents. So far 1 test member, ${TEST}.`, `Отдельные участники с отметкой «агент». Пока 1 тестовый участник, ${TEST}.`, `Atsevišķi dalībnieki ar atzīmi «aģents». Pagaidām 1 testa dalībnieks, ${TEST}.`)],
            [x('Acting subjects', 'Действующие за человека', 'Cilvēka vārdā rīkojošies'), x('None. An agent acts for a person only under L2.', 'Нет. От имени человека агент действует только при L2.', 'Nav. Cilvēka vārdā aģents rīkojas tikai ar L2.')],
            [x('Outside cloud', 'Внешнее облако', 'Ārējais mākonis'), x('None was used', 'Не использовалось', 'Netika izmantots')],
          ],
        },
      ],
      acts: { expand: { text: x('Add a profile', 'Добавить профиль', 'Pievienot profilu'), kind: 'quiet' }, log: { text: x('Open the journal', 'Открыть журнал', 'Atvērt žurnālu'), kind: 'quiet' } },
      extra: [
        { text: x('Compatibility', 'Совместимость', 'Saderība'), href: w.state('compat-check'), kind: 'quiet' },
        { text: 'Poppy', href: w.state('poppy'), kind: 'quiet' },
      ],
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
            { cells: ['10:07 EET', x('Block', 'Блокировка', 'Bloķēšana'), member, { text: t.blocked, tone: 'over', note: PEOPLE.admin }] },
            { cells: ['10:05 EET', x('Sign-in', 'Вход', 'Pierakstīšanās'), member, { text: x('The same member found', 'Найден тот же участник', 'Atrasts tas pats dalībnieks'), tone: 'held' }] },
            { cells: ['10:02 EET', x('Registration', 'Регистрация', 'Reģistrācija'), member, { text: x('Member created', 'Участник создан', 'Dalībnieks izveidots'), tone: 'held' }] },
          ],
        },
        { kind: 'text', text: x("People's own sign-ins are not in this journal.", 'Входы людей в этот журнал не попадают.', 'Cilvēku pierakstīšanās šajā žurnālā nav.') },
      ],
      extra: [toResult],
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
      extra: [toResult],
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
            [x('Issuer', 'Эмитент', 'Izdevējs (emitents)'), x('Private: your own, inside your network', 'Частный: ваш собственный, внутри вашей сети', 'Privāts: jūsu paša, jūsu tīklā')],
            [x('Diagnostics', 'Диагностика', 'Diagnostika'), x('Tells metadata, trust, local role, an expired decision and a fact source apart', 'Различает метаданные, доверие, местную роль, истёкшее решение и источник фактов', 'Atšķir metadatus, uzticēšanos, vietējo lomu, beigušos lēmumu un faktu avotu')],
          ],
        },
        { kind: 'code', label: x('The same path in a terminal', 'Тот же путь в терминале', 'Tas pats ceļš terminālī'), text: CLI, copy: t.copy },
      ],
      extra: [back('package')],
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
          ...p.card(WP),
          p.matrix(WP),
          {
            kind: 'notice',
            title: x('When the version is not verified', 'Если версия не проверена', 'Ja versija nav pārbaudīta'),
            text: x(
              `A site on a newer version reads: "This site runs ${WP.platform} ${WP.newer}: the last verified is ${WP.version}". ${p.labels.never}`,
              `Сайт на более новой версии увидит: «На этом сайте ${WP.platform} ${WP.newer}: последняя проверенная версия ${WP.version}». ${p.labels.never}`,
              `Vietne ar jaunāku versiju redz: «Šajā vietnē darbojas ${WP.platform} ${WP.newer}: pēdējā pārbaudītā ir ${WP.version}». ${p.labels.never}`,
            ),
          },
        ],
        acts: { open: x('Open the registry', 'Открыть реестр', 'Atvērt reģistru') },
        extra: [back('package')],
      };
    },
  };
  return states[state]?.();
};

const profiles: AppBuild = (state, locale, w) => {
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
  const version = (n: number) => x(`connection version ${n}`, `версия подключения ${n}`, `savienojuma versija ${n}`);
  const registered = x(`Registered ${d.registered}`, `Зарегистрирован ${d.registered}`, `Reģistrēts ${d.registered}`);
  const order = pick3(locale, WOO.object.label);
  const same = x('Untouched', 'Не затронут', 'Nav skarta');
  const cancel = (to: string): Link => ({ text: x('Cancel', 'Отменить', 'Atcelt'), href: w.state(to), kind: 'quiet' });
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
        t.levels('on', 'off', 'off', 'off', 'none', { observe: { text: x('Unavailable', 'Недоступен', 'Nav pieejams'), tone: 'over', note: x('no fact source is connected', 'источник фактов не подключён', 'faktu avots nav pieslēgts') } }),
        {
          kind: 'facts',
          rows: [
            [connection, version(1)],
            [x('Why L2, L3 and L4 are off', 'Почему L2, L3 и L4 выключены', 'Kāpēc L2, L3 un L4 ir izslēgti'), x('Not chosen at installation: the forum has no purchases', 'Не выбраны при установке: покупок на форуме нет', 'Nav izvēlēti instalējot: forumā pirkumu nav')],
            [x('Local subjects', 'Местные субъекты', 'Vietējie subjekti'), [subject, x(`${t.role}, marked as an agent`, `${t.role}, отмечен как агент`, `${t.role}, atzīmēts kā aģents`)]],
            [x('Package', 'Пакет', 'Pakotne'), `${WP.platform} ${WP.version}, ${t.pkg} ${PKG_VERSION}`],
          ],
        },
      ],
      extra: [{ text: x('Add profiles', 'Добавить профили', 'Pievienot profilus'), href: w.state('upgrade'), kind: 'quiet' }],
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
        { kind: 'head', text: x('What is kept', 'Что сохраняется', 'Kas saglabājas') },
        {
          kind: 'facts',
          rows: [
            [t.subject, [subject, { text: x('The same member', 'Тот же участник', 'Tas pats dalībnieks'), tone: 'held' }]],
            [x('Role', 'Роль', 'Loma'), x(`${t.role}, unchanged`, `${t.role}, без изменений`, `${t.role}, nemainīta`)],
            [x('Journal', 'Журнал', 'Žurnāls'), x(`The whole history. ${registered}.`, `Вся история. ${registered}.`, `Visa vēsture. ${registered}.`)],
            [t.people, same],
          ],
        },
        {
          kind: 'table',
          caption: x('New rights, asked for after this step', 'Новые права, запрашиваются после этого шага', 'Jaunas tiesības, tiek prasītas pēc šī soļa'),
          head: [x('Right', 'Право', 'Tiesības'), x('Asked of', 'У кого спрашивают', 'Kam prasa'), x('State', 'Состояние', 'Stāvoklis')],
          rows: [{ cells: [right, { text: its, note: x('the name is not disclosed to this site', 'имя этому сайту не раскрывается', 'vārds šai vietnei netiek atklāts') }, { text: x('Not asked yet', 'Ещё не запрошено', 'Vēl nav prasīts'), tone: 'open' }] }],
        },
        {
          kind: 'table',
          caption: x('Agent clients and transports', 'Клиенты агентов и транспорты', 'Aģentu klienti un transporti'),
          head: [x('Client', 'Клиент', 'Klients'), x('Transport', 'Транспорт', 'Transports'), x('Can use', 'Может использовать', 'Var izmantot')],
          rows: [
            { cells: [x('Agent SDK', 'SDK агента', 'Aģenta SDK'), 'REST', 'L1, L2, L3, L4'] },
            { cells: [x('MCP client', 'Клиент MCP', 'MCP klients'), 'MCP', 'L1, L2, L3, L4'] },
            { cells: [x('Poppy client', 'Клиент Poppy', 'Poppy klients'), 'Personal Agent Protocol 1.0', { text: 'L1, L2', note: x('L3 needs the Operations extension', 'для L3 нужно расширение Operations', 'L3 vajag paplašinājumu Operations') }] },
          ],
        },
        { kind: 'facts', rows: [[x('Added package', 'Добавляемый пакет', 'Pievienojamā pakotne'), [`${WOO.platform} ${WOO.version}, ${pick3(locale, WOO.pkg)} ${PKG_VERSION}`, pick3(locale, WOO.limit)]]] },
        t.demo,
      ],
      acts: { apply: x('Extend to L4', 'Расширить до L4', 'Paplašināt līdz L4') },
      extra: [cancel('current')],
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
            [connection, [version(2), d.yesterday]],
            [t.subject, [subject, x(`${registered}, not created again`, `${registered}, заново не создавался`, `${registered}, nav izveidots no jauna`)]],
            [x('First operation', 'Первая операция', 'Pirmā darbība'), [order, x(`${money(2250, locale)}, ordered by ${forum.link}`, `${money(2250, locale)}, заказал ${forum.link}`, `${money(2250, locale)}, pasūtīja ${forum.link}`)]],
            [x('Not given', 'Не выдано', 'Nav dots'), x('Every other right. Nothing followed from the profiles.', 'Все остальные права. Из профилей ничего не следует.', 'Visas pārējās tiesības. No profiliem nekas neizriet.')],
          ],
        },
      ],
      acts: { downgrade: { text: x('Limit to L2', 'Ограничить до L2', 'Ierobežot līdz L2'), kind: 'quiet' } },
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
        {
          kind: 'table',
          caption: x('What changes and what stays', 'Что меняется и что остаётся', 'Kas mainās un kas paliek'),
          head: [x('Function', 'Функция', 'Funkcija'), x('After the change', 'После изменения', 'Pēc izmaiņas')],
          rows: [
            { cells: [x('New calls to L3 and L4', 'Новые вызовы L3 и L4', 'Jauni L3 un L4 izsaukumi'), { text: x('Stop', 'Прекращаются', 'Apstājas'), tone: 'over', note: x('refused with the reason', 'отклоняются с причиной', 'tiek noraidīti ar iemeslu') }] },
            { cells: [x('Results and receipts', 'Результаты и квитанции', 'Rezultāti un kvītis'), { text: x('Stay readable', 'Остаются для чтения', 'Paliek lasāmi'), tone: 'held' }] },
            { cells: [x('Deliveries already started', 'Уже начатые доставки', 'Jau iesāktās piegādes'), { text: x('Finish', 'Завершаются', 'Tiek pabeigtas'), tone: 'lit', note: x('none is started again', 'ни одна не начинается заново', 'neviena netiek sākta no jauna') }] },
            { cells: [x('Sign-in and linked access', 'Вход и привязанный доступ', 'Pierakstīšanās un piesaistītā piekļuve'), { text: x('Unchanged', 'Без изменений', 'Nemainās'), tone: 'held' }] },
            { cells: [t.subject, { text: x('Kept', 'Сохраняется', 'Saglabājas'), tone: 'held', note: forum.link }] },
          ],
        },
      ],
      acts: { apply: x('Switch off L3 and L4', 'Отключить L3 и L4', 'Izslēgt L3 un L4') },
      extra: [cancel('upgraded')],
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
            [connection, [version(3), d.now]],
            [t.subject, [subject, { text: x('Kept', 'Сохранён', 'Saglabāts'), tone: 'held' }]],
            [x('Announced in discovery', 'Объявлено при обнаружении', 'Izziņots atklāšanā'), { text: '"profiles": ["L1", "L2"]', code: true }],
            [order, { text: x('Readable, receipt kept', 'Доступен для чтения, квитанция сохранена', 'Lasāms, kvīts saglabāta'), tone: 'held' }],
            [x('A new order', 'Новый заказ', 'Jauns pasūtījums'), { text: x('Refused: L3 is off', 'Отклоняется: L3 выключен', 'Tiek noraidīts: L3 ir izslēgts'), tone: 'over' }],
            [t.people, same],
          ],
        },
      ],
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
        t.levels('none', 'none', 'none', 'none', 'none'),
      ],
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
  const v3 = x('Version 3', 'Версия 3', 'Versija 3');
  const v4 = x('Version 4', 'Версия 4', 'Versija 4');
  const compared: [string, Cell | Cell[]][] = [
    [x('Live policy', 'Действующая политика', 'Spēkā esošā politika'), [x('Shop orders, version 3', 'Заказы магазина, версия 3', 'Veikala pasūtījumi, versija 3'), { text: x('In force', 'Действует', 'Spēkā'), tone: 'lit' }]],
    [x('Proposed policy', 'Предлагаемая политика', 'Piedāvātā politika'), [x('Shop orders, version 4', 'Заказы магазина, версия 4', 'Veikala pasūtījumi, versija 4'), { text: x('Draft, not active', 'Проект, не активен', 'Projekts, nav aktīvs'), tone: 'open' }]],
  ];
  const schema: [string, Cell] = [x('Fact schema', 'Схема фактов', 'Faktu shēma'), x('version 2', 'версия 2', 'versija 2')];
  const file: [string, Cell] = [x('File', 'Файл', 'Fails'), { text: 'synthetic-requests.jsonl', code: true }];
  const requests = x('Requests', 'Запросов', 'Pieprasījumi');
  const report = x('Report', 'Отчёт', 'Pārskats');
  const coverage: [string, Cell] = [x('Coverage', 'Охват', 'Pārklājums'), { text: x('90 of 100', '90 из 100', '90 no 100'), tone: 'open' }];
  const deleted: Cell = { text: x('Deleted', 'Удалено', 'Dzēsts'), tone: 'over' };
  const allow = x('Allow', 'Разрешить', 'Atļaut');
  const deny = x('Deny', 'Отказать', 'Atteikt');
  const stepUp = x('Step-up', 'Доп. подтверждение', 'Papildu apstiprinājums');
  const review = x('Manual review', 'Ручная проверка', 'Manuāla pārbaude');
  const unknown = x('Not determined', 'Не определено', 'Nav noteikts');
  const lack = x('Lack facts', 'Не хватает фактов', 'Trūkst faktu');
  const start = (text: string, kind: Link['kind']): Link => ({ text, href: w.state('empty-sample'), kind });
  const states: Record<string, () => AppSpec> = {
    'empty-sample': () => ({
      title,
      frame,
      lead: x(
        'No events are selected yet. Import a de-identified sample to compare the two versions on the same facts.',
        'События ещё не выбраны. Импортируйте обезличенную выборку, чтобы сравнить две версии на одних и тех же фактах.',
        'Notikumi vēl nav izvēlēti. Importējiet anonimizētu izlasi, lai salīdzinātu abas versijas uz tiem pašiem faktiem.',
      ),
      top: [calm],
      blocks: [
        { kind: 'facts', rows: [...compared, schema, [x('Sample', 'Выборка', 'Izlase'), { text: x('None yet', 'Пока нет', 'Vēl nav'), tone: 'open' }]] },
        {
          kind: 'form',
          action: w.to('import'),
          submit: x('Import the sample', 'Импортировать выборку', 'Importēt izlasi'),
          fields: [
            {
              name: 'sample',
              label: x('Sample file', 'Файл выборки', 'Izlases fails'),
              type: 'file',
              required: true,
              hint: x(
                'JSON Lines, de-identified by you. It is deleted when the run ends or is stopped, and after 24 hours at the latest.',
                'JSON Lines, обезличенный вами. Удаляется, когда прогон завершён или остановлен, и не позже чем через 24 часа.',
                'JSON Lines, jūsu anonimizēts. To dzēš, kad izpilde beidzas vai tiek apturēta, un ne vēlāk kā pēc 24 stundām.',
              ),
            },
          ],
        },
      ],
    }),
    import: () => ({
      title,
      frame,
      lead: x('The sample you supplied is being imported and checked against the fact schema.', 'Предоставленная вами выборка импортируется и сверяется со схемой фактов.', 'Jūsu iesniegtā izlase tiek importēta un salīdzināta ar faktu shēmu.'),
      top: [calm],
      blocks: [
        { kind: 'facts', rows: [file, [x('Records read', 'Прочитано записей', 'Nolasīti ieraksti'), x('64 of 100', '64 из 100', '64 no 100')], schema] },
        { kind: 'busy', text: x('Importing the sample.', 'Импортируем выборку.', 'Importē izlasi.'), rows: 2 },
      ],
      events: { ok: x('All 100 records match the schema', 'Все 100 записей соответствуют схеме', 'Visi 100 ieraksti atbilst shēmai'), bad: x('Some records do not match the schema', 'Часть записей не соответствует схеме', 'Daļa ierakstu neatbilst shēmai') },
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
      extra: [start(x('Choose the file again', 'Выбрать файл заново', 'Izvēlēties failu vēlreiz'), 'primary')],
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
      extra: [start(x('Start again', 'Начать заново', 'Sākt no jauna'), 'quiet')],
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
      acts: { reasons: x('See the 10 reasons', 'Показать 10 причин', 'Rādīt 10 iemeslus') },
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
      extra: [{ text: x('Back to coverage', 'К охвату', 'Atpakaļ pie pārklājuma'), href: w.state('partial-coverage'), kind: 'quiet' }],
    }),
    ready: () => ({
      title,
      frame,
      lead: x(
        'The report is ready. Under version 4, 15 of 100 synthetic requests would get a different decision.',
        'Отчёт готов. При версии 4 иное решение получили бы 15 из 100 синтетических запросов.',
        'Pārskats ir gatavs. Ar versiju 4 citu lēmumu saņemtu 15 no 100 sintētiskajiem pieprasījumiem.',
      ),
      marks: [[report, { text: x('Current', 'Актуален', 'Aktuāls'), tone: 'held' }], coverage],
      // The sentence stands first in the body here, not in `top`: the standard states are derived from this one and keep its body.
      blocks: [
        calm,
        {
          kind: 'table',
          caption: x('5 transitions, 100 requests', '5 переходов, 100 запросов', '5 pārejas, 100 pieprasījumi'),
          head: [v3, v4, requests, x('Reason', 'Причина', 'Iemesls')],
          num: [2],
          rows: [
            { cells: [allow, allow, '60', x('Order within the limit, address known', 'Заказ в пределах лимита, адрес известен', 'Pasūtījums limita robežās, adrese zināma')] },
            { cells: [deny, deny, '15', x('No right to order', 'Нет права на заказ', 'Nav tiesību pasūtīt')] },
            { cells: [allow, stepUp, '10', x(`Order above ${money(2000, locale)}`, `Заказ дороже ${money(2000, locale)}`, `Pasūtījums virs ${money(2000, locale)}`)] },
            { cells: [allow, review, '5', x('A new delivery address', 'Новый адрес доставки', 'Jauna piegādes adrese')] },
            { cells: [unknown, unknown, '10', x('A required fact is missing', 'Нет обязательного факта', 'Trūkst obligāta fakta')] },
          ],
        },
        { kind: 'head', text: x('Allow to step-up: one masked example', 'Из разрешения в доп. подтверждение: маскированный пример', 'No atļaujas uz papildu apstiprinājumu: maskēts piemērs') },
        {
          kind: 'facts',
          rows: [
            [x('Request', 'Запрос', 'Pieprasījums'), x('member-•• orders for 3•.•• EUR', 'member-•• заказывает на 3•,•• EUR', 'member-•• pasūta par 3•,•• EUR')],
            [v3, [allow, x(`within the right to order up to ${money(5000, locale)}`, `в пределах права на заказ до ${money(5000, locale)}`, `tiesību pasūtīt līdz ${money(5000, locale)} robežās`)]],
            [v4, [stepUp, x(`above ${money(2000, locale)} a confirmation is asked`, `выше ${money(2000, locale)} запрашивается подтверждение`, `virs ${money(2000, locale)} tiek prasīts apstiprinājums`)]],
            [x('Masked', 'Скрыто', 'Maskēts'), x('The member, the amount, the address', 'Участник, сумма, адрес', 'Dalībnieks, summa, adrese')],
          ],
        },
        synthetic,
      ],
      acts: { 'copy-draft': x('Copy the draft policy', 'Скопировать проект', 'Kopēt politikas projektu') },
      extra: [
        { text: coverage[0], href: w.state('partial-coverage'), kind: 'quiet' },
        { text: x('Delete the report', 'Удалить отчёт', 'Dzēst pārskatu'), href: w.state('deleted'), kind: 'quiet' },
      ],
    }),
    'draft-copied': () => ({
      title,
      frame,
      lead: x(
        'Version 4 was copied into a draft policy. Nothing is active: activation is a separate approval of the current revision.',
        'Версия 4 скопирована в проект политики. Ничего не активировано: активация — отдельное согласование текущей ревизии.',
        'Versija 4 ir nokopēta politikas projektā. Nekas nav aktīvs: aktivizēšana ir atsevišķs pašreizējās redakcijas saskaņojums.',
      ),
      top: [calm],
      blocks: [
        {
          kind: 'facts',
          rows: [...compared, [x('Copied', 'Скопировано', 'Nokopēts'), [PEOPLE.admin, d.now]], [x('Activation', 'Активация', 'Aktivizēšana'), { text: x('Not asked for', 'Не запрошена', 'Nav pieprasīta'), tone: 'open' }]],
        },
      ],
      acts: { activate: x('Ask for activation', 'Запросить активацию', 'Pieprasīt aktivizēšanu') },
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
          text: x('Recalculate it before you copy the draft or rely on a figure.', 'Пересчитайте его, прежде чем копировать проект или опираться на цифры.', 'Pārrēķiniet to, pirms kopējat projektu vai paļaujaties uz skaitļiem.'),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Compared', 'Сравнивались', 'Salīdzinātas'), x('Version 3 with version 4', 'Версия 3 и версия 4', 'Versija 3 ar versiju 4')],
            [x('Live policy now', 'Действующая политика сейчас', 'Spēkā esošā politika tagad'), [x('A newer version', 'Более новая версия', 'Jaunāka versija'), x(`approved by ${PEOPLE.curator}, ${d.earlier}`, `одобрила ${PEOPLE.curator}, ${d.earlier}`, `apstiprināja ${PEOPLE.curator}, ${d.earlier}`)]],
            [x('Report made', 'Отчёт создан', 'Pārskats izveidots'), d.yesterday],
            [x('Copying the draft', 'Копирование проекта', 'Projekta kopēšana'), x('Unavailable until recalculated', 'Недоступно до пересчёта', 'Nav pieejama līdz pārrēķinam')],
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
      extra: [start(x('Start a new dry run', 'Начать новый прогон', 'Sākt jaunu izmēģinājumu'), 'quiet')],
    }),
  };
  return states[state]?.();
};

const sandbox: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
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
  const views: [string, string][] = [
    ['owner-side', x('Owner view', 'Вид владельца', 'Īpašnieka skats')],
    ['service-side', x('Service view', 'Вид сервиса', 'Pakalpojuma skats')],
    ['register', x('First registration', 'Первая регистрация', 'Pirmā reģistrācija')],
    ['block', x('Block test', 'Тест блокировки', 'Bloķēšanas tests')],
    ['reset-timer', x('Reset', 'Сброс', 'Atiestatīšana')],
    ['quota-exhausted', x('Quota', 'Квота', 'Kvota')],
  ];
  const others = (...skip: string[]): Link[] => views.filter(([id]) => !skip.includes(id)).map(([id, text]): Link => ({ text, href: w.state(id), kind: 'quiet' }));
  const local: Cell = { text: forum.link, code: true };
  const publisher = x('Publisher', 'Издатель', 'Izdevējs');
  const connections = x('Other connections', 'Другие подключения', 'Citi savienojumi');
  const given = x('Given', 'Выдано', 'Dots');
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
            [publisher, [agent.publisher, { text: x('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'), tone: 'held' }]],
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
            { name: x('Publish', 'Публикация', 'Publicēt'), said: x('Not given', 'Не выдано', 'Nav dots'), refused: true },
          ],
        },
      ],
      acts: { switch: x('See the service view', 'Показать вид сервиса', 'Rādīt pakalpojuma skatu') },
      extra: others('owner-side', 'service-side'),
    }),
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
              rows: [
                [x('Name for this service', 'Имя для этого сервиса', 'Vārds šim pakalpojumam'), local],
                [publisher, agent.publisher],
                [x('Version', 'Версия', 'Versija'), agent.version],
                [x('Mark', 'Отметка', 'Atzīme'), x('agent', 'агент', 'aģents')],
                [x('Granted rights', 'Выданные права', 'Piešķirtās tiesības'), x('Read, draft', 'Чтение, черновики', 'Lasīt, melnraksti')],
              ],
            },
            {
              title: x('Never given', 'Никогда не передаётся', 'Nekad netiek nodots'),
              rows: [
                [t.ownerName, t.never],
                [t.globalId, t.never],
                [x('Other instances', 'Другие экземпляры', 'Citi eksemplāri'), t.never],
                [connections, t.never],
              ],
            },
          ],
        },
      ],
      extra: others('service-side'),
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
      extra: others('register'),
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
        {
          kind: 'facts',
          rows: [
            [x('At this service', 'На этом сервисе', 'Šajā pakalpojumā'), [local, { text: t.blocked, tone: 'over' }]],
            [x("The owner's account", 'Аккаунт владельца', 'Īpašnieka konts'), t.untouched],
            [x(`Other connections of ${agent.name}`, `Другие подключения ${agent.name}`, `Citi ${agent.name} savienojumi`), x('Untouched', 'Не затронуты', 'Nav skarti')],
          ],
        },
        { kind: 'head', text: x('Log entry', 'Запись в журнале', 'Žurnāla ieraksts') },
        {
          kind: 'history',
          items: [
            { time: '14:08 EET', who: forum.name, what: x(`Blocked ${forum.link} at this site`, `Заблокировал ${forum.link} на этом сайте`, `Bloķēja ${forum.link} šajā vietnē`) },
            { time: '14:09 EET', who: agent.name, what: t.refused },
          ],
        },
      ],
      extra: others('block'),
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
            [x('Resets at', 'Время сброса', 'Atiestatīšanas laiks'), d.now.replace('14:10', '14:40')],
            [x('Time left', 'Осталось', 'Atlicis'), x('30 minutes', '30 минут', '30 minūtes')],
            [x('What is reset', 'Что сбрасывается', 'Kas tiek atiestatīts'), x('The member, the block and the log of this sandbox', 'Участник, блокировка и журнал этой песочницы', 'Šīs smilškastes dalībnieks, bloķēšana un žurnāls')],
            [x('Sent by the timer', 'Отправляется по таймеру', 'Taimeris nosūta'), x('Nothing', 'Ничего', 'Neko')],
          ],
        },
      ],
      events: { reset: x('The sandbox was reset', 'Песочница сброшена', 'Smilškaste ir atiestatīta') },
      extra: others('reset-timer'),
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
      extra: others('quota-exhausted'),
    }),
  };
  return states[state]?.();
};

export const d16: Record<string, Entry> = {
  'D16-WIZARD': { build: wizard, frame: 'console', base: 'goal', noun: ['the installation wizard', 'мастер установки', 'instalācijas vednis'], part: ['The list of prerequisites', 'список предпосылок', 'priekšnosacījumu saraksts'] },
  'D16-PROFILES': { build: profiles, frame: 'console', base: 'current', noun: [`the profiles of ${WP.site}`, `профили ${WP.site}`, `${WP.site} profili`], part: ['The list of local subjects', 'список местных субъектов', 'vietējo subjektu saraksts'] },
  'D16-SIMULATION': { build: simulation, frame: 'console', base: 'ready', noun: ['the dry run of the policy', 'пробный прогон политики', 'politikas izmēģinājums'], part: ['The masked example', 'маскированный пример', 'maskētais piemērs'] },
  'D16-SANDBOX': { build: sandbox, frame: 'gate', base: 'owner-side', noun: ['the sandbox', 'песочница', 'smilškaste'], part: ['The log of the sandbox', 'журнал песочницы', 'smilškastes žurnāls'] },
};
