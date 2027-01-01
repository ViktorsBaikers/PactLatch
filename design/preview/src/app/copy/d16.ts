// D16: the path of somebody who owns a site or an API. The installation wizard, the move between profiles, a dry run of a policy and the sandbox.
// Every site, version, member, policy and number is fictional.
import { agent, money, SITES, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import { ORG_IDP } from '../ids';
import { PEOPLE, when } from './common';
import { clock, disclosed, either, sendAgain, silence, unsent, withheld } from './d10';
import { HOSTS, HOST_UI, PERSONAL_ISSUER, PKG_VERSION, pick3 } from './hosts';
import { ops, ORG, POLICY, REPLAY, SERVICES, STAFF } from './ops';
import { proof } from './proof';

const WP = HOSTS.WP;
// The staff account of Quay Forum that works in its admin. Nobody of Fernhill Labs administers this site.
const ADMIN = HOST_UI.WP.staff;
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
  "issuers": ["${PERSONAL_ISSUER}", "${ISSUER}"],
  "sign_in_methods": ["passport"]
}`;
// The system nobody listed: the stores desk of Fernhill Labs, the same file, secret and issuer as in its import.
const DESK = { name: SERVICES.stores.name, slug: SERVICES.stores.id, domain: SERVICES.stores.domain, file: 'stores-desk-openapi.yaml', secret: 'stores/api-token' };
const CLI = [`pactlatch connector init --from ${DESK.file} --name ${DESK.slug}`, `pactlatch connector test ${DESK.slug} --sandbox`, 'pactlatch doctor'].join('\n');

type Rows = [string, Cell | Cell[]][];
type Ring = 'on' | 'asked' | 'off' | 'none';
type LevelId = 'l1' | 'l2' | 'l3' | 'l4' | 'observe';
const ORDER: LevelId[] = ['l1', 'l2', 'l3', 'l4', 'observe'];

const words = (locale: Locale) => {
  const x = say3(locale);
  const level = proof(locale).profiles;
  const status: Record<Ring, Cell> = {
    on: { text: x('On', 'Включён', 'Ieslēgts'), tone: 'lit' },
    asked: { text: x('Will be added', 'Будет добавлен', 'Tiks pievienots'), tone: 'open' },
    off: { text: x('Off', 'Выключен', 'Izslēgts'), tone: 'open' },
    none: { text: x('Not chosen', 'Не выбран', 'Nav izvēlēts'), tone: 'open' },
  };
  const never: Cell = { text: x('Never', 'Никогда', 'Nekad'), withheld: true };
  return {
    frame: { org: WP.site, user: ADMIN, bare: true },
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
    instance: x('Your PactLatch installation', 'Ваш сервер PactLatch', 'Jūsu PactLatch serveris'),
    // It stands beside results, so it says what is invented and does not deny the result it stands beside.
    demo: { kind: 'text', sim: true, text: x('Demonstration: this site, its versions and every result here are invented. No partnership is claimed.', 'Демонстрация: сайт, его версии и все результаты здесь вымышлены. О партнёрстве не заявляется.', 'Demonstrācija: vietne, tās versijas un visi rezultāti šeit ir izdomāti. Partnerība netiek apgalvota.') } as Block,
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
  // The connector belongs to Fernhill Labs, not to the site of the wizard.
  const desk = { org: ORG.name, user: STAFF.admin, bare: true };
  const toResult = { text: x('Back to the result', 'К результату', 'Atpakaļ pie rezultāta'), kind: 'plain' as const };
  const day = (time: string) => `${d.registered}, ${time} EET`;
  const member: Cell = { text: TEST, code: true };
  const found = (what?: string): Cell => ({ text: what ? x(`Found: ${what}`, `Найдено: ${what}`, `Atrasts: ${what}`) : x('Found', 'Найдено', 'Atrasts'), tone: 'held' });
  const no: Cell = { text: x('Not the cause', 'Не причина', 'Nav cēlonis'), tone: 'held' };
  const nothing = x('Nothing to do', 'Ничего не нужно', 'Nekas nav jādara');
  const passed: Cell = { text: x('Passed', 'Пройдено', 'Izturēts'), tone: 'held' };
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
        submit: top ? sendAgain(locale) : t.next,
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
          [x('Outside cloud', 'Внешнее облако', 'Ārējais mākonis'), [x('None. Your PactLatch installation:', 'Нет. Ваш сервер PactLatch:', 'Nav. Jūsu PactLatch serveris:'), { text: INSTANCE, code: true }]],
        ],
      },
    ],
  });
  // The package step. ok: the host lets the outbound requests through.
  const needs = (ok: boolean): Block => ({
    kind: 'table',
    caption: ok ? x('Prerequisites: 4 of 4 found', 'Требования: выполнены 4 из 4', 'Priekšnosacījumi: atrasti 4 no 4') : x('Prerequisites: 3 found, 1 missing', 'Требования: 3 выполнены, 1 не выполнено', 'Priekšnosacījumi: 3 atrasti, 1 trūkst'),
    head: [x('Prerequisite', 'Требование', 'Priekšnosacījums'), x('Needed', 'Нужно', 'Vajag'), x('State', 'Состояние', 'Stāvoklis')],
    rows: [
      { cells: ['PHP', x('8.2 or newer', '8.2 или новее', '8.2 vai jaunāka'), found('8.3')] },
      { cells: ['HTTPS', x('A valid certificate', 'Действующий сертификат', 'Derīgs sertifikāts'), found()] },
      { cells: [x('Scheduler', 'Планировщик', 'Plānotājs'), x('WP-Cron or a system cron', 'WP-Cron или системный cron', 'WP-Cron vai sistēmas cron'), found('WP-Cron')] },
      { cells: [x('Outbound HTTP client', 'Исходящий HTTP-клиент', 'Izejošais HTTP klients'), x('Requests to your PactLatch installation', 'Запросы к вашему серверу PactLatch', 'Pieprasījumi jūsu PactLatch serverim'), ok ? found() : { text: x('Missing: blocked by the host', 'Отсутствует: заблокирован хостом', 'Trūkst: bloķē resursdators'), tone: 'alert' }] },
    ],
  });
  const target: Block = {
    kind: 'facts',
    rows: [
      [x('Platform found', 'Найденная платформа', 'Atrastā platforma'), x(`${WP.platform} ${WP.version}, a multisite network with 2 sites`, `${WP.platform} ${WP.version}, сеть из 2 сайтов`, `${WP.platform} ${WP.version}, tīkls ar 2 vietnēm`)],
      [x('Package', 'Пакет', 'Pakotne'), x(`PactLatch ${t.pkg} ${PKG_VERSION}`, `${pick3(locale, WP.pkgCap)} PactLatch ${PKG_VERSION}`, `PactLatch ${t.pkg} ${PKG_VERSION}`)],
      [x('Site in scope', 'Сайт в области действия', 'Vietne tvērumā'), x(`${WP.site}. Quay Notes is not touched.`, `${WP.site}. Quay Notes не затрагивается.`, `${WP.site}. Quay Notes netiek skarta.`)],
    ],
  };
  const trial = { text: x('Try it in the sandbox first', 'Попробовать в песочнице', 'Izmēģināt smilškastē'), kind: 'plain' as const };
  // K05: the card of the combination this site runs, opened from the package step and from the result.
  const card = (): AppSpec => {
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
        t.demo,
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
        { kind: 'text', text: x('The registry holds the whole key of this card: the database, the method, the commit and the digests. It lists this product under an invented name, Example CMS, because nothing was run on the real one.', 'Полный ключ этой карточки хранится в реестре: СУБД, метод, коммит и дайджесты. Этот продукт записан там под вымышленным именем Example CMS: на настоящем ничего не запускалось.', 'Pilna šīs kartītes atslēga ir reģistrā: datubāze, metode, iesniegums un īssavilkumi. Šis produkts tur ierakstīts ar izdomātu nosaukumu Example CMS, jo uz īstā nekas nav palaists.') },
      ],
    };
  };
  const registry = x('Open the registry', 'Открыть реестр', 'Atvērt reģistru');
  const states: Record<string, () => AppSpec> = {
    goal: () => ({ ...goaled(), acts: { sandbox: trial }, events: { 'not-sent': silence(locale) } }),
    'goal-not-sent': () => ({ ...goaled(unsent(locale, w.pair)), acts: { sandbox: trial } }),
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
        needs(false),
        target,
        { kind: 'facts', rows: [[x('Compatibility', 'Совместимость', 'Saderība'), { text: x('See the card for this version', 'Карточка для этой версии', 'Kartīte šai versijai'), href: w.to('compat') }]] },
        { kind: 'head', text: x('Other ways to connect', 'Другие способы подключения', 'Citi pieslēgšanas veidi') },
        {
          kind: 'facts',
          rows: [
            [x('SDK middleware', 'SDK middleware', 'SDK starpprogrammatūra'), x('Inside the code of your own application', 'Внутри кода вашего приложения', 'Jūsu lietotnes kodā')],
            ['Sidecar', x('A separate process beside an application you cannot change', 'Отдельный процесс рядом с приложением, которое нельзя менять', 'Atsevišķs process blakus lietotnei, ko nevar mainīt')],
            ['REST', x('Calls from your own code, in any language', 'Вызовы из вашего кода на любом языке', 'Izsaukumi no jūsu koda jebkurā valodā')],
            [x('A system not listed', 'Системы нет в списке', 'Sistēmas nav sarakstā'), x('A connector made from its own schema, in the services of your organization', 'Коннектор по её собственной схеме, в сервисах вашей организации', 'Savienotājs pēc tās pašas shēmas, jūsu organizācijas pakalpojumos')],
          ],
        },
      ],
      acts: { next: again, back },
    }),
    'package-ready': () => ({
      title: x(`Ready for ${WP.platform} ${WP.version}`, `Готово для ${WP.platform} ${WP.version}`, `Gatavs platformai ${WP.platform} ${WP.version}`),
      frame,
      lead: x(
        `All four prerequisites are found. Installing the ${t.pkg} lets no agent in yet: the metadata of the site is checked first.`,
        `Все четыре требования выполнены. Установка пока не впускает агентов: ${t.pkg} сначала проверит метаданные сайта.`,
        `Visi četri priekšnosacījumi ir atrasti. Uzstādīšana vēl neielaiž nevienu aģentu: ${t.pkg} vispirms pārbauda vietnes metadatus.`,
      ),
      top: [steps(1)],
      blocks: [needs(true), target],
      acts: { install: x(`Install the ${t.pkg}`, `Установить ${t.pkg}`, `Uzstādīt: ${t.pkg}`), back },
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
            [x('Issuers', 'Эмитенты', 'Emitenti'), [{ text: PERSONAL_ISSUER, code: true }, { text: ISSUER, code: true }, { text: x('Both in the trusted list', 'Оба в списке доверенных', 'Abi uzticamo sarakstā'), tone: 'held' }]],
            [x('Versions', 'Версии', 'Versijas'), [x(`Document 1.0, ${t.pkg} ${PKG_VERSION}`, `Документ 1.0, ${t.pkg} ${PKG_VERSION}`, `Dokuments 1.0, ${t.pkg} ${PKG_VERSION}`), { text: x('Being checked', 'Проверяются', 'Tiek pārbaudītas'), tone: 'open' }]],
          ],
        },
        { kind: 'head', text: x('The published document', 'Опубликованный документ', 'Publicētais dokuments') },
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
            `The document names two issuers, and the trusted list of this site holds only one. ${ISSUER} is missing. Add it, then check again.`,
            `В документе указаны два эмитента, а в списке доверенных этого сайта только один. Нет ${ISSUER}. Добавьте его и проверьте снова.`,
            `Dokumentā norādīti divi emitenti, bet šīs vietnes uzticamo sarakstā ir tikai viens. Trūkst ${ISSUER}. Pievienojiet to un pārbaudiet vēlreiz.`,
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
      acts: { trust: x('Open the trusted issuers', 'К доверенным эмитентам', 'Uz uzticamajiem emitentiem'), recheck: { text: again, kind: 'quiet' }, back },
      actsAt: 'head',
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
            [x('This site received', 'Сайт получил', 'Vietne saņēma'), x('The issuer, a name for this site, the mark of an agent, that an owner is confirmed, the publisher, the version', 'Эмитента, имя для этого сайта, отметку «агент», подтверждение владельца, издателя, версию', 'Emitentu, šai vietnei domātu vārdu, atzīmi «aģents», īpašnieka apstiprinājumu, izdevēju, versiju')],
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
            { time: '10:07 EET', who: ADMIN, what: x(`Blocked ${TEST} at this site`, `Блокировка ${TEST} на этом сайте`, `Bloķēja ${TEST} šajā vietnē`) },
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
        live: { text: x('Open the settings to go live', 'К настройкам рабочей среды', 'Uz darba vides iestatījumiem'), kind: 'primary' },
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
          caption: x(`6 entries, ${d.registered}, test`, `6 записей, ${d.registered}, тест`, `6 ieraksti, ${d.registered}, tests`),
          head: [x('Time', 'Время', 'Laiks'), x('Event', 'Событие', 'Notikums'), t.member, x('Outcome', 'Итог', 'Iznākums')],
          rows: [
            { cells: ['10:12 EET', x('Poppy connection', 'Подключение Poppy', 'Poppy savienojums'), x('None', 'Нет', 'Nav'), { text: x('Stopped: extension missing', 'Остановлено: нет расширения', 'Apturēts: trūkst paplašinājuma'), tone: 'over' }] },
            { cells: ['10:08 EET', x('Revocation receipt', 'Квитанция об отзыве', 'Atsaukuma kvīts'), member, { text: x('Applied', 'Применён', 'Piemērots'), tone: 'held' }] },
            { cells: ['10:07 EET', x('Sign-in', 'Вход', 'Pierakstīšanās'), member, { text: x('Refused: blocked here', 'Отклонён: заблокирован здесь', 'Noraidīta: bloķēts šeit'), tone: 'over' }] },
            { cells: ['10:07 EET', x(`Block by ${ADMIN}`, `Блокировка, ${ADMIN}`, `Bloķēšana, ${ADMIN}`), member, { text: t.blocked, tone: 'over' }] },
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
            `At 10:12 EET, ${d.registered}, a test agent required the extension ${EXT}. The connection stopped before any registration, and the agent was told which extension is missing.`,
            `В 10:12 EET, ${d.registered}, тестовый агент потребовал расширение ${EXT}. Подключение остановлено до регистрации, агенту сообщено, какого расширения нет.`,
            `10:12 EET, ${d.registered}, testa aģents pieprasīja paplašinājumu ${EXT}. Savienojums apturēts pirms reģistrācijas, un aģentam pateikts, kura paplašinājuma trūkst.`,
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
      frame: desk,
      lead: x(
        `No package exists for ${DESK.name}, so a connector is generated from its own schema. Nothing is forked, and a new connection can only read.`,
        `Пакета для ${DESK.name} нет, поэтому коннектор создаётся по собственной схеме системы. Форк не нужен, а новое подключение умеет только читать.`,
        `Pakotnes sistēmai ${DESK.name} nav, tāpēc savienotāju ģenerē no tās pašas shēmas. Nekas netiek atzarots, un jauns savienojums var tikai lasīt.`,
      ),
      blocks: [
        {
          kind: 'form',
          action: w.to('check'),
          submit: x('Check the schema', 'Проверить схему', 'Pārbaudīt shēmu'),
          fields: [
            { name: 'schema', label: x('Schema file', 'Файл схемы', 'Shēmas fails'), type: 'file', value: DESK.file, required: true, hint: x('OpenAPI or JSON Schema.', 'OpenAPI или JSON Schema.', 'OpenAPI vai JSON Schema.') },
            {
              name: 'secret',
              label: x('Name of the secret', 'Имя секрета', 'Noslēpuma nosaukums'),
              value: DESK.secret,
              code: true,
              required: true,
              hint: x('Only its name is kept here, never the value.', 'Здесь хранится только имя, но не значение.', 'Šeit glabājas tikai nosaukums, nevis vērtība.'),
            },
          ],
        },
        { kind: 'head', text: x('What a new connection may do', 'Что может новое подключение', 'Ko drīkst jauns savienojums') },
        {
          kind: 'facts',
          rows: [
            [x('Read', 'Чтение', 'Lasīšana'), { text: x('On, in Test', 'Включено, в среде Тест', 'Ieslēgta, vidē Tests'), tone: 'lit' }],
            [x('Write', 'Запись', 'Rakstīšana'), [{ text: x('Off', 'Выключена', 'Izslēgta'), tone: 'open' }, x('Needs the owner and passing contract tests', 'Нужны владелец и пройденные контрактные тесты', 'Vajag īpašnieku un izturētus līguma testus')]],
            [x('Issuer', 'Эмитент', 'Emitents'), [{ text: ORG_IDP, code: true }, x('Private: your own, inside your network', 'Частный: ваш собственный, внутри вашей сети', 'Privāts: jūsu paša, jūsu tīklā')]],
          ],
        },
        { kind: 'head', text: x('The same path in a terminal', 'Тот же путь в терминале', 'Tas pats ceļš terminālī') },
        { kind: 'code', label: x('The same path in a terminal', 'Тот же путь в терминале', 'Tas pats ceļš terminālī'), text: CLI, copy: t.copy },
      ],
      acts: { back: { text: x('Back to the services', 'К сервисам', 'Atpakaļ pie pakalpojumiem'), kind: 'plain' } },
    }),
    'system-checked': () => ({
      title: x(`${DESK.name} can be read`, `${DESK.name}: чтение работает`, `${DESK.name} var lasīt`),
      frame: desk,
      lead: x(
        'The schema was read and the connector passed its local test in the sandbox. Writing stays off until the owner allows it.',
        'Схема прочитана, коннектор прошёл локальный тест в песочнице. Запись выключена, пока её не разрешит владелец.',
        'Shēma ir nolasīta, un savienotājs izturēja lokālo testu smilškastē. Rakstīšana ir izslēgta, līdz to atļauj īpašnieks.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('Checks of the connector', 'Проверки коннектора', 'Savienotāja pārbaudes'),
          head: [x('Check', 'Проверка', 'Pārbaude'), x('Found', 'Найдено', 'Atrasts'), x('Result', 'Результат', 'Rezultāts')],
          rows: [
            { cells: [x('Schema', 'Схема', 'Shēma'), { text: DESK.file, code: true }, passed] },
            { cells: [x('Operations', 'Операции', 'Darbības'), x('Five found, read only in Test', 'Найдено пять, только чтение в среде Тест', 'Atrastas piecas, tikai lasīšana vidē Tests'), passed] },
            { cells: [x('Secret', 'Секрет', 'Noslēpums'), { text: DESK.secret, code: true }, passed] },
            { cells: [x('Fields', 'Поля', 'Lauki'), x('Expected fields matched to observed ones', 'Ожидаемые поля сопоставлены с наблюдаемыми', 'Gaidītie lauki sasaistīti ar novērotajiem'), passed] },
            { cells: [x('Correlation', 'Корреляция', 'Korelācija'), x('A key and an event after the commit', 'Ключ и событие после фиксации', 'Atslēga un notikums pēc fiksācijas'), passed] },
            { cells: [x('Local test', 'Локальный тест', 'Lokāls tests'), x('On your machine, against the sandbox', 'На вашей машине, против песочницы', 'Jūsu datorā, pret smilškasti'), passed] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Manifest', 'Манифест', 'Manifests'), { text: DESK.slug, code: true }],
            [x('Generated files', 'Созданные файлы', 'Ģenerētie faili'), x('Shown as a diff before they are written', 'Показаны как diff до записи', 'Parādīti kā diff pirms ierakstīšanas')],
            [x('Consent', 'Согласие', 'Piekrišana'), x('Not needed to read. Writing asks the owner each time.', 'Для чтения не нужно. Запись каждый раз спрашивает владельца.', 'Lasīšanai nav vajadzīga. Rakstot īpašniekam jautā katru reizi.')],
            [x('Write', 'Запись', 'Rakstīšana'), { text: x('Off', 'Выключена', 'Izslēgta'), tone: 'open' }],
            [x('If something fails later', 'Если позже будет сбой', 'Ja vēlāk kas neizdosies'), x('Metadata, trust, local role, an expired decision and a fact source are told apart', 'Метаданные, доверие, местная роль, истёкшее решение и источник фактов различаются', 'Metadati, uzticēšanās, vietējā loma, beidzies lēmums un faktu avots tiek nošķirti')],
          ],
        },
        t.demo,
      ],
      acts: { next: x('Check the metadata', 'Проверить метаданные', 'Pārbaudīt metadatus'), back },
    }),
    // The same check as for a site, for the system of the connector: its own address and the private issuer.
    'metadata-connector': () => ({
      title: x(`Metadata of ${DESK.name}`, `Метаданные ${DESK.name}`, `${DESK.name} metadati`),
      frame: desk,
      lead: x(
        `The document of ${DESK.name} matches the settings of ${ORG.name}. It is read inside your network, and nothing is allowed by it.`,
        `Документ ${DESK.name} совпадает с настройками ${ORG.name}. Он читается внутри вашей сети и сам ничего не разрешает.`,
        `${DESK.name} dokuments sakrīt ar ${ORG.name} iestatījumiem. To nolasa jūsu tīklā, un tas pats neko neatļauj.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Address', 'Адрес', 'Adrese'), { text: `${DESK.domain}/.well-known/pactlatch.json`, code: true }],
            [x('Origin', 'Источник (origin)', 'Izcelsme (origin)'), [{ text: `https://${DESK.domain}`, code: true }, { text: x('Matches the settings', 'Совпадает с настройками', 'Sakrīt ar iestatījumiem'), tone: 'held' }]],
            [x('Issuer', 'Эмитент', 'Emitents'), [{ text: ORG_IDP, code: true }, { text: x('Private, in the trusted list', 'Частный, в списке доверенных', 'Privāts, uzticamo sarakstā'), tone: 'held' }]],
            [x('Version', 'Версия', 'Versija'), { text: x('Document 1.0, supported', 'Документ 1.0, поддерживается', 'Dokuments 1.0, atbalstīts'), tone: 'held' }],
            [x('Write', 'Запись', 'Rakstīšana'), { text: x('Off', 'Выключена', 'Izslēgta'), tone: 'open' }],
          ],
        },
        t.demo,
      ],
      acts: { next: x('Look at the operations', 'Посмотреть операции', 'Apskatīt operācijas'), back },
    }),
    'compat-check': () => ({ ...card(), acts: { open: registry, newer: { text: x(`Test copy on ${WP.platform} ${WP.newer}`, `Копия на ${WP.platform} ${WP.newer}`, `Kopija ar ${WP.platform} ${WP.newer}`), kind: 'plain' }, back } }),
    'compat-after': () => ({ ...card(), acts: { open: registry, back: toResult } }),
    // A copy of the site runs a version nobody ran: the last verified one stands with its limit, and nothing is promised for the newer one.
    'compat-unknown': () => {
      const p = proof(locale);
      return {
        title: x(`${WP.platform} ${WP.newer} is not verified`, `${WP.platform} ${WP.newer} не проверена`, `${WP.platform} ${WP.newer} nav pārbaudīta`),
        frame,
        lead: x(
          `A test copy of ${WP.site} runs ${WP.platform} ${WP.newer}, and no result exists for it. The last verified is ${WP.version}: nothing is promised for the newer one.`,
          `На тестовой копии ${WP.site} стоит ${WP.platform} ${WP.newer}, и результата для неё нет. Последняя проверенная версия — ${WP.version}: для более новой ничего не обещано.`,
          `${WP.site} testa kopijā darbojas ${WP.platform} ${WP.newer}, un tai rezultāta nav. Pēdējā pārbaudītā ir ${WP.version}: jaunākajai nekas netiek solīts.`,
        ),
        blocks: [
          t.demo,
          ...p.unverified(WP).slice(1),
          {
            kind: 'facts',
            rows: [
              [x('Checked', 'Проверено', 'Pārbaudīts'), d.now],
              [x('Agent sign-in on the copy', 'Вход агентов на копии', 'Aģentu pierakstīšanās kopijā'), { text: x(`Not checked on ${WP.platform} ${WP.newer}`, `Не проверен на ${WP.platform} ${WP.newer}`, `Nav pārbaudīta ar ${WP.platform} ${WP.newer}`), tone: 'open' }],
              [WP.site, x(`Runs ${WP.platform} ${WP.version}: nothing changes there`, `Работает на ${WP.platform} ${WP.version}: там ничего не меняется`, `Darbojas ar ${WP.platform} ${WP.version}: tur nekas nemainās`)],
              [
                x('A safe way', 'Безопасный путь', 'Drošs ceļš'),
                x(
                  `Keep the working mode of the copy off, or return it to ${WP.platform} ${WP.version}.`,
                  `Не включайте рабочий режим на копии либо верните её на ${WP.platform} ${WP.version}.`,
                  `Neieslēdziet kopijā darba režīmu vai atgrieziet to uz ${WP.platform} ${WP.version}.`,
                ),
              ],
              [p.labels.recheck, x('When a result for this version is published, or when you check again', 'Когда появится результат для этой версии или когда вы проверите снова', 'Kad šai versijai tiks publicēts rezultāts vai kad pārbaudīsiet vēlreiz')],
            ],
          },
          p.matrix(WP, true),
        ],
        acts: { recheck: { text: again, kind: 'primary' }, open: { text: x('Open the registry entry', 'Открыть запись реестра', 'Atvērt reģistra ierakstu'), kind: 'quiet' }, back },
        actsAt: 'head',
      };
    },
    'compat-rechecking': () => ({
      title: x('Checking the version again', 'Проверяем версию снова', 'Pārbauda versiju vēlreiz'),
      frame,
      lead: x(
        'The version of the test copy is read again and looked up in the registry. Nothing is switched on or off meanwhile.',
        'Версия тестовой копии читается заново и ищется в реестре. При этом ничего не включается и не выключается.',
        'Testa kopijas versija tiek nolasīta vēlreiz un meklēta reģistrā. Pa to laiku nekas netiek ieslēgts vai izslēgts.',
      ),
      blocks: [
        { kind: 'facts', rows: [[proof(locale).labels.copy, `${WP.platform} ${WP.newer}`], [x('Started', 'Начато', 'Sākts'), d.now]] },
        { kind: 'busy', text: x('Looking the version up in the registry.', 'Ищем версию в реестре.', 'Meklē versiju reģistrā.'), rows: 1 },
      ],
      events: { same: x('No result for this version yet', 'Результата для этой версии пока нет', 'Šai versijai rezultāta vēl nav') },
    }),
  };
  return states[state]?.();
};

const profiles: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const frame = t.frame;
  const p = proof(locale);
  const title = x(`Profiles of ${WP.site}`, `Профили ${WP.site}`, `${WP.site} profili`);
  const subject: Cell = { text: forum.link, code: true };
  const right = x(`Order up to ${money(5000, locale)}`, `Заказывать до ${money(5000, locale)}`, `Pasūtīt līdz ${money(5000, locale)}`);
  // The site never learns the owner's name: it knows only that its member has one.
  const its = x(`The owner of ${forum.link}`, `Владелец ${forum.link}`, `${forum.link} īpašnieks`);
  const connection = x('Connection', 'Подключение', 'Savienojums');
  const added = x('L2, L3 and L4 added in one step', 'L2, L3 и L4 добавлены одним шагом', 'L2, L3 un L4 pievienoti vienā solī');
  const limited = x('limited to L2', 'ограничено до L2', 'ierobežots līdz L2');
  const step = (from: number, to: number) => x(`version ${from} now, version ${to} after this step`, `сейчас версия ${from}, после этого шага версия ${to}`, `tagad versija ${from}, pēc šī soļa versija ${to}`);
  const version = (n: number) => x(`connection version ${n}`, `версия подключения ${n}`, `savienojuma versija ${n}`);
  const registered = x(`Registered ${d.registered}`, `Зарегистрирован ${d.registered}`, `Reģistrēts ${d.registered}`);
  const order = pick3(locale, WOO.object.label);
  // The new connection carries only what the owner gave again, and the order right is not among it.
  const ended: Cell = { text: x('Not in force since the change of issuer. It needs a new decision of the owner.', 'Не действует после смены эмитента. Нужно новое решение владельца.', 'Nav spēkā kopš emitenta maiņas. Vajadzīgs jauns īpašnieka lēmums.'), tone: 'open' };
  const since = x(`since the change of issuer, ${clock(locale, '14:24')}`, `с момента смены эмитента, ${clock(locale, '14:24')}`, `kopš emitenta maiņas, ${clock(locale, '14:24')}`);
  const same = x('Untouched', 'Не затронут', 'Nav skarta');
  const cancel = x('Cancel', 'Отменить', 'Atcelt');
  const member = { text: x('Open the local member', 'Открыть местного участника', 'Atvērt vietējo dalībnieku'), kind: 'quiet' as const };
  const withdrawn = x('Withdrawn', 'Отозвано', 'Atsaukts');
  const toProfiles = x('Back to the profiles', 'К профилям', 'Atpakaļ pie profiliem');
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
            [x('Local subjects', 'Местные субъекты', 'Vietējie subjekti'), { text: x(`${forum.link}: ${t.role}, marked as an agent`, `${forum.link}: ${t.role}, отмечен как агент`, `${forum.link}: ${t.role}, atzīmēts kā aģents`), part: true }],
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
        // K05: what is proven for the added profiles and where it ends stands before the button that adds them.
        {
          kind: 'facts',
          rows: [
            [x('Evidence for L2, L3 and L4', 'Доказательства для L2, L3 и L4', 'L2, L3 un L4 pierādījumi'), p.levels['contract-only']],
            [x(`Limit of ${WP.platform} ${WP.version}`, `Ограничение ${WP.platform} ${WP.version}`, `${WP.platform} ${WP.version} ierobežojums`), pick3(locale, WP.limit)],
            [x('The shop needs its own package', 'Магазину нужен свой пакет', 'Veikalam vajag savu pakotni'), [`${WOO.platform} ${WOO.version}, ${pick3(locale, WOO.pkg)} ${PKG_VERSION}`, pick3(locale, WOO.limit)]],
          ],
        },
        {
          kind: 'form',
          action: w.to('apply'),
          submit: x('Add the chosen profiles', 'Добавить профили', 'Pievienot profilus'),
          cancel: { text: cancel, href: w.to('cancel'), kind: 'quiet' },
          fields: [
            {
              name: 'levels',
              label: x('Which profiles to add?', 'Какие профили добавить?', 'Kurus profilus pievienot?'),
              value: 'l4',
              choices: [
                ['l4', 'L2, L3, L4', x('For a shop: an agent orders for a person and gets a receipt.', 'Для магазина: агент заказывает для человека и получает квитанцию.', 'Veikalam: aģents pasūta cilvēka vārdā un saņem kvīti.')],
                ['l3', 'L2, L3', x('Orders without proof of the result.', 'Заказы без доказательства результата.', 'Pasūtījumi bez rezultāta pierādījuma.')],
                ['l2', 'L2', x('An agent acts for a person, but places no order.', 'Агент действует от имени человека, но не заказывает.', 'Aģents rīkojas cilvēka vārdā, bet nepasūta.')],
              ],
            },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [connection, step(1, 2)],
            [x('Kept', 'Сохраняется', 'Saglabājas'), [subject, x(`The role ${t.role} and the whole journal. ${registered}.`, `Роль «${t.role}» и весь журнал. ${registered}.`, `Loma «${t.role}» un viss žurnāls. ${registered}.`)]],
            [x('The test member', 'Тестовый участник', 'Testa dalībnieks'), [{ text: TEST, code: true }, x('Stayed in the test environment, not carried over', 'Остался в тестовой среде, не перенесён', 'Palika testa vidē, netika pārnests')]],
            [x('New right, asked after this step', 'Новое право, запрашивается после шага', 'Jaunas tiesības, prasa pēc soļa'), [right, x(`${its}. The name is not disclosed to this site.`, `${its}. Имя этому сайту не раскрывается.`, `${its}. Vārds šai vietnei netiek atklāts.`), { text: x('Not asked yet', 'Ещё не запрошено', 'Vēl nav prasīts'), tone: 'open' }]],
            [x('Clients for the new levels', 'Клиенты для новых профилей', 'Klienti jaunajiem profiliem'), x('Agent SDK and MCP clients: L2, L3 and L4. Poppy clients: L2, and L3 with the Operations extension.', 'SDK агента и клиенты MCP: L2, L3 и L4. Клиенты Poppy: L2, а L3 с расширением Operations.', 'Aģenta SDK un MCP klienti: L2, L3 un L4. Poppy klienti: L2, bet L3 ar paplašinājumu Operations.')],
          ],
        },
      ],
      events: { 'not-sent': silence(locale) },
    }),
    'upgrade-not-sent': () => ({
      title: x('Is the site extended to L4?', 'Расширен ли сайт до L4?', 'Vai vietne ir paplašināta līdz L4?'),
      frame,
      top: unsent(locale, w.pair, false),
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...either(
              locale,
              x('L2, L3 and L4 are on, under connection version 2', 'L2, L3 и L4 включены, версия подключения 2', 'L2, L3 un L4 ir ieslēgti, savienojuma versija 2'),
              x('Only L1 is on, under connection version 1', 'Включён только L1, версия подключения 1', 'Ieslēgts tikai L1, savienojuma versija 1'),
            ),
            [connection, { text: version(1), note: x('as last known', 'по последним данным', 'pēc pēdējām ziņām') }],
            [x('New rights', 'Новые права', 'Jaunās tiesības'), x('None in either case. Each owner is asked separately.', 'Не выданы в любом случае. Каждого владельца спрашивают отдельно.', 'Nav dotas nevienā gadījumā. Katram īpašniekam jautā atsevišķi.')],
          ],
        },
      ],
      acts: {
        apply: { text: sendAgain(locale), kind: 'primary' },
        withdraw: { text: x('Withdraw the change', 'Отозвать изменение', 'Atsaukt izmaiņas'), kind: 'quiet' },
      },
    }),
    'upgrade-withdrawn': () => ({
      title: x('The withdrawal is recorded', 'Отзыв расширения записан', 'Paplašināšanas atsaukums ir ierakstīts'),
      frame,
      lead: x(
        'Only L1 is on. If L2, L3 and L4 had been added before the withdrawal, they are off again.',
        'Включён только L1. Если L2, L3 и L4 успели добавиться до отзыва, они снова выключены.',
        'Ieslēgts ir tikai L1. Ja L2, L3 un L4 pirms atsaukuma bija pievienoti, tie atkal ir izslēgti.',
      ),
      blocks: [
        t.levels('on', 'off', 'off', 'off', 'none'),
        {
          kind: 'facts',
          rows: [
            [withdrawn, d.yesterday.replace('09:40', '09:42')],
            [x('New rights', 'Новые права', 'Jaunās tiesības'), x('None given', 'Не выданы', 'Nav dotas')],
            [t.subject, [subject, { text: x('Kept', 'Сохранён', 'Saglabāts'), tone: 'held' }]],
          ],
        },
      ],
      acts: { back: { text: toProfiles, kind: 'quiet' } },
    }),
    // Right after the step: the profiles are on, and nobody was asked for a right yet.
    upgraded: () => ({
      title: x('Extended to L4', 'Расширено до L4', 'Paplašināts līdz L4'),
      frame,
      lead: x(
        `${forum.link} is the same local subject with the same journal. No right was given by this step.`,
        `${forum.link} остался тем же местным субъектом с тем же журналом. Этот шаг не выдал ни одного права.`,
        `${forum.link} ir tas pats vietējais subjekts ar to pašu žurnālu. Šis solis nepiešķīra nekādas tiesības.`,
      ),
      marks: [
        [t.subject, { text: x('The same', 'Тот же', 'Tas pats'), tone: 'held' }],
        [x('Journal', 'Журнал', 'Žurnāls'), { text: x('Unbroken', 'Без разрыва', 'Nepārtraukts'), tone: 'held' }],
        [x('New rights', 'Новые права', 'Jaunās tiesības'), { text: x('None given', 'Не выданы', 'Nav dotas'), tone: 'open' }],
      ],
      blocks: [
        t.levels('on', 'on', 'on', 'on', 'none'),
        {
          kind: 'facts',
          rows: [
            [connection, [version(2), added, d.yesterday]],
            [x('Evidence for L2, L3 and L4', 'Доказательства для L2, L3 и L4', 'L2, L3 un L4 pierādījumi'), p.levels['contract-only']],
            [t.subject, [subject, x(`${registered}, not created again`, `${registered}, заново не создавался`, `${registered}, nav izveidots no jauna`)]],
            [right, [{ text: x('Not asked yet', 'Ещё не запрошено', 'Vēl nav prasīts'), tone: 'open' }, x(`${its} is asked when ${forum.link} signs in at the shop`, `${its} получит запрос, когда ${forum.link} войдёт в магазин`, `${its} saņems pieprasījumu, kad ${forum.link} pierakstīsies veikalā`)]],
          ],
        },
      ],
      acts: { downgrade: { text: x('Limit to L2', 'Ограничить до L2', 'Ierobežot līdz L2'), kind: 'quiet' } },
      events: { 'first-order': x(`${forum.link} signs in at the shop`, `${forum.link} входит в магазин`, `${forum.link} pierakstās veikalā`), given: x('The owner allows ordering', 'Владелец разрешает заказы', 'Īpašnieks atļauj pasūtīt') },
    }),
    'right-given': () => ({
      title: x('The owner allowed ordering', 'Владелец разрешил заказы', 'Īpašnieks atļāva pasūtīt'),
      frame,
      lead: x(
        `The right came from the owner of ${forum.link}, not from the added profiles. Every other right is still not given.`,
        `Право выдал владелец ${forum.link}, а не добавленные профили. Остальные права по-прежнему не выданы.`,
        `Tiesības deva ${forum.link} īpašnieks, nevis pievienotie profili. Pārējās tiesības joprojām nav dotas.`,
      ),
      blocks: [
        t.levels('on', 'on', 'on', 'on', 'none'),
        {
          kind: 'facts',
          rows: [
            [right, [{ text: x('Granted', 'Выдано', 'Piešķirtas'), tone: 'held' }, its, d.earlier]],
            [x('First operation', 'Первая операция', 'Pirmā darbība'), [order, x(`${money(2250, locale)}, ordered by ${forum.link}`, `${money(2250, locale)}, заказал ${forum.link}`, `${money(2250, locale)}, pasūtīja ${forum.link}`)]],
            [connection, [version(2), added, d.yesterday]],
          ],
        },
      ],
      acts: { member, downgrade: { text: x('Limit to L2', 'Ограничить до L2', 'Ierobežot līdz L2'), kind: 'quiet' } },
      events: { moved: x('The agent changes its issuer', 'Агент меняет эмитента', 'Aģents maina emitentu') },
    }),
    'issuer-changed': () => ({
      title,
      frame,
      lead: x(
        `All four profiles are on. ${forum.link} is now under a new issuer, and its right to order did not come with it.`,
        `Включены все четыре профиля. ${forum.link} теперь у нового эмитента, и право заказывать к нему не перешло.`,
        `Ieslēgti visi četri profili. ${forum.link} tagad ir pie jauna emitenta, un tiesības pasūtīt līdzi nepārgāja.`,
      ),
      blocks: [
        t.levels('on', 'on', 'on', 'on', 'none'),
        {
          kind: 'facts',
          rows: [
            [connection, [version(3), since]],
            [right, ended],
            [x('Reading and drafts', 'Чтение и черновики', 'Lasīšana un melnraksti'), { text: x('Given again by the owner', 'Снова выданы владельцем', 'Īpašnieks piešķīris vēlreiz'), tone: 'held' }],
            [t.subject, [subject, { text: x('Kept', 'Сохранён', 'Saglabāts'), tone: 'held' }]],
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
        { kind: 'facts', rows: [[connection, [step(3, 4), `3 ${since}`]]] },
        {
          kind: 'table',
          caption: x('What changes and what stays', 'Что меняется и что остаётся', 'Kas mainās un kas paliek'),
          head: [x('Function', 'Функция', 'Funkcija'), x('After the change', 'После изменения', 'Pēc izmaiņas')],
          rows: [
            { cells: [x('New calls to L3 and L4', 'Новые вызовы L3 и L4', 'Jauni L3 un L4 izsaukumi'), { text: x('Stop: each is refused with the reason', 'Прекращаются: отклоняются с причиной', 'Apstājas: tiek noraidīti ar iemeslu'), tone: 'over' }] },
            { cells: [right, ended] },
            { cells: [x('An order approved but not sent', 'Заказ одобрен, но не отправлен', 'Pasūtījums apstiprināts, bet nav nosūtīts'), { text: x('Not sent: its approval ends, nothing is charged', 'Не отправляется: одобрение прекращается, ничего не списывается', 'Netiek nosūtīts: apstiprinājums beidzas, nekas netiek iekasēts'), tone: 'over' }] },
            { cells: [x('Results and receipts', 'Результаты и квитанции', 'Rezultāti un kvītis'), { text: x('Stay readable', 'Остаются для чтения', 'Paliek lasāmi'), tone: 'held' }] },
            { cells: [x('Deliveries already started', 'Уже начатые доставки', 'Jau iesāktās piegādes'), { text: x('Finish: none is started again', 'Завершаются: ни одна не начинается заново', 'Tiek pabeigtas: neviena netiek sākta no jauna'), tone: 'lit' }] },
            { cells: [x('Sign-in and linked access', 'Вход и привязанный доступ', 'Pierakstīšanās un piesaistītā piekļuve'), { text: x('Unchanged', 'Без изменений', 'Nemainās'), tone: 'held' }] },
            { cells: [t.subject, { text: x(`Kept: ${forum.link}`, `Сохраняется: ${forum.link}`, `Saglabājas: ${forum.link}`), tone: 'held' }] },
          ],
        },
      ],
      acts: {
        apply: { text: x('Switch off L3 and L4', 'Отключить L3 и L4', 'Izslēgt L3 un L4'), says: x('New orders stop now. L1 and L2 stay on.', 'Новые заказы прекращаются сразу. L1 и L2 остаются включены.', 'Jauni pasūtījumi apstājas uzreiz. L1 un L2 paliek ieslēgti.') },
        cancel: { text: x('Keep L4', 'Оставить L4', 'Paturēt L4'), says: x('Nothing changes.', 'Ничего не меняется.', 'Nekas nemainās.') },
      },
      events: { 'not-sent': silence(locale) },
    }),
    'downgrade-not-sent': () => ({
      title: x('Is the site limited to L2?', 'Ограничен ли сайт до L2?', 'Vai vietne ir ierobežota līdz L2?'),
      frame,
      top: unsent(locale, w.pair, false),
      blocks: [
        {
          kind: 'facts',
          rows: either(
            locale,
            x('L3 and L4 are off, and new orders are refused', 'L3 и L4 выключены, новые заказы отклоняются', 'L3 un L4 ir izslēgti, jauni pasūtījumi tiek noraidīti'),
            x('L3 and L4 are on, and an agent with the right can still order', 'L3 и L4 включены, агент с этим правом ещё может заказывать', 'L3 un L4 ir ieslēgti, un aģents ar šīm tiesībām vēl var pasūtīt'),
          ),
        },
      ],
      acts: {
        apply: { text: sendAgain(locale), kind: 'primary' },
        withdraw: { text: x('Withdraw the limit', 'Отозвать ограничение', 'Atsaukt ierobežojumu'), kind: 'quiet' },
      },
    }),
    'downgrade-withdrawn': () => ({
      title: x('The withdrawal is recorded', 'Отзыв ограничения записан', 'Ierobežojuma atsaukums ir ierakstīts'),
      frame,
      lead: x(
        'L3 and L4 are on. If the limit had arrived before the withdrawal, orders refused meanwhile are not sent again.',
        'L3 и L4 включены. Если ограничение успело дойти до отзыва, отклонённые за это время заказы заново не отправляются.',
        'L3 un L4 ir ieslēgti. Ja ierobežojums pienāca pirms atsaukuma, pa to laiku noraidītie pasūtījumi netiek sūtīti vēlreiz.',
      ),
      blocks: [
        t.levels('on', 'on', 'on', 'on', 'none'),
        {
          kind: 'facts',
          rows: [
            [withdrawn, clock(locale, '14:34', 31)],
            [t.subject, [subject, { text: x('Kept', 'Сохранён', 'Saglabāts'), tone: 'held' }]],
            [x('Results and receipts', 'Результаты и квитанции', 'Rezultāti un kvītis'), { text: x('Stay readable', 'Остаются для чтения', 'Paliek lasāmi'), tone: 'held' }],
          ],
        },
      ],
      acts: { back: { text: toProfiles, kind: 'quiet' } },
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
            [connection, [version(4), limited, x('31 Dec 2026, 14:32 EET', '31 декабря 2026, 14:32 EET', '2026. gada 31. decembrī, 14:32 EET')]],
            [t.subject, [subject, { text: x('Kept', 'Сохранён', 'Saglabāts'), tone: 'held' }]],
            [x('Announced in discovery', 'Объявлено при обнаружении', 'Izziņots atklāšanā'), { text: '"profiles": ["L1", "L2"]', code: true }],
            [order, { text: x('Readable, receipt kept', 'Доступен для чтения, квитанция сохранена', 'Lasāms, kvīts saglabāta'), tone: 'held' }],
            [right, ended],
            [x('An order approved but not sent', 'Заказ одобрен, но не отправлен', 'Pasūtījums apstiprināts, bet nav nosūtīts'), x('There was none', 'Такого не было', 'Tāda nebija')],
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
  const o = ops(locale);
  const frame = o.frame();
  const crumb = POLICY.name;
  const limit = POLICY.threshold(locale);
  const moved = REPLAY.toConsent + REPLAY.toReview;
  const title = x('Policy dry run', 'Пробный прогон политики', 'Politikas izmēģinājums');
  // K02: this sentence is in view on every page of the dry run.
  const calm: Block = {
    kind: 'notice',
    title: x('No access has changed', 'Доступы не изменились', 'Piekļuves nav mainījušās'),
    text: x(`Version ${POLICY.published} keeps deciding until another version is published.`, `Решения по-прежнему принимает версия ${POLICY.published}, пока не опубликована другая.`, `Lemj joprojām ${POLICY.published}. versija, līdz tiek publicēta cita.`),
  };
  const version = (n: number) => x(`Version ${n}`, `Версия ${n}`, `${n}. versija`);
  const live: Cell = { text: x('In force', 'Действует', 'Spēkā'), tone: 'lit' };
  const draft: Cell = { text: x('Draft, not active', 'Черновик, не активен', 'Melnraksts, nav aktīvs'), tone: 'open' };
  const changed = x('changed', 'изменится', 'mainās');
  const made = x(`${REPLAY.total} synthetic requests`, `${REPLAY.total} синтетических запросов`, `${REPLAY.total} sintētiski pieprasījumi`);
  const span = x('1 to 27 Dec 2026', '1–27 декабря 2026', '2026. gada 1.–27. decembris');
  const toReport = { text: x('Back to the report', 'К отчёту', 'Atpakaļ pie pārskata'), kind: 'quiet' as const };
  const compared: [string, Cell | Cell[]][] = [
    [x('Compared', 'Сравниваются', 'Salīdzina'), [version(POLICY.published), live]],
    [x('With', 'С версией', 'Ar'), [version(POLICY.draft), draft]],
  ];
  const schema: [string, Cell] = [x('Fact schema', 'Схема фактов', 'Faktu shēma'), x('version 2', 'версия 2', '2. versija')];
  const file: [string, Cell] = [x('File', 'Файл', 'Fails'), { text: 'synthetic-requests.jsonl', code: true }];
  const requests = x('Requests', 'Запросов', 'Pieprasījumi');
  const report = x('Report', 'Отчёт', 'Pārskats');
  const sample = x('Sample', 'Выборка', 'Izlase');
  const covered: Cell = { text: x(`${REPLAY.covered} of ${REPLAY.total} requests`, `${REPLAY.covered} из ${REPLAY.total} запросов`, `${REPLAY.covered} no ${REPLAY.total} pieprasījumiem`), tone: 'open' };
  const coverage: [string, Cell] = [x('Coverage', 'Охват', 'Pārklājums'), covered];
  const deleted: Cell = { text: x('Deleted', 'Удалено', 'Dzēsts'), tone: 'over' };
  const allowed = x('Allowed', 'Разрешено', 'Atļauts');
  const denied = x('Denied', 'Запрещено', 'Aizliegts');
  const consent = x('Extra consent', 'Дополнительное согласие', 'Papildu piekrišana');
  const review = x('Manual review', 'Ручная проверка', 'Manuāla pārbaude');
  const undecided = x('Not decided', 'Не решено', 'Nav izlemts');
  const name = {
    allowed: x('Stay allowed', 'Остаются разрешёнными', 'Paliek atļauti'),
    denied: x('Stay denied', 'Остаются запрещёнными', 'Paliek aizliegti'),
    consent: x('To extra consent', 'К дополнительному согласию', 'Uz papildu piekrišanu'),
    review: x('To manual review', 'К ручной проверке', 'Uz manuālu pārbaudi'),
    facts: x('Not decided: facts missing', 'Не решено: не хватает фактов', 'Nav izlemts: trūkst faktu'),
  };
  const ran: [string, Cell[]] = [x('Run', 'Запуск', 'Palaidums'), [clock(locale, '13:08'), STAFF.admin]];
  // One changed row, opened: the reason and one masked example.
  const opened = (up: boolean): AppSpec => {
    const n = up ? REPLAY.toConsent : REPLAY.toReview;
    return {
      title: up ? x(`To extra consent: ${n} requests`, `К дополнительному согласию: ${n} запросов`, `Uz papildu piekrišanu: ${n} pieprasījumi`) : x(`To manual review: ${n} requests`, `К ручной проверке: ${n} запросов`, `Uz manuālu pārbaudi: ${n} pieprasījumi`),
      crumb,
      frame,
      lead: up
        ? x(`Version ${POLICY.published} allows these ${n}. Under version ${POLICY.draft} each would wait for the person.`, `Версия ${POLICY.published} разрешает эти запросы (${n}). По версии ${POLICY.draft} каждый ждал бы согласия человека.`, `${POLICY.published}. versija šos ${n} atļauj. Ar ${POLICY.draft}. versiju katrs gaidītu cilvēka piekrišanu.`)
        : x(`Version ${POLICY.published} allows these ${n}. Under version ${POLICY.draft} a person of ${ORG.name} would look at each.`, `Версия ${POLICY.published} разрешает эти запросы (${n}). По версии ${POLICY.draft} каждый смотрел бы сотрудник ${ORG.name}.`, `${POLICY.published}. versija šos ${n} atļauj. Ar ${POLICY.draft}. versiju katru apskatītu ${ORG.name} darbinieks.`),
      top: [calm],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [version(POLICY.published), allowed],
            [version(POLICY.draft), { text: up ? consent : review, tone: 'open', now: true, note: changed }],
            [
              x('Reason', 'Причина', 'Iemesls'),
              up
                ? x(`The amount is above ${limit}, the threshold that version ${POLICY.draft} adds.`, `Сумма больше ${limit}: этот порог добавляет версия ${POLICY.draft}.`, `Summa pārsniedz ${limit}: šo slieksni pievieno ${POLICY.draft}. versija.`)
                : x(`The amount is above ${limit} and the grant names no approver, so there is nobody to ask.`, `Сумма больше ${limit}, а в поручении не назван согласующий, поэтому спросить некого.`, `Summa pārsniedz ${limit}, un pilnvarojumā nav norādīts saskaņotājs, tāpēc nav, kam jautāt.`),
            ],
          ],
        },
        { kind: 'head', text: x(`One of the ${n}, made up for this test`, `Один из ${n}, придуман для этой проверки`, `Viens no ${n}, izdomāts šai pārbaudei`) },
        {
          kind: 'facts',
          rows: [
            [x('Action', 'Действие', 'Darbība'), { text: SERVICES.air.action, code: true }],
            [x('Amount', 'Сумма', 'Summa'), money(up ? 20600 : 18900, locale)],
            [x('Other fields', 'Остальные поля', 'Pārējie lauki'), { text: x('Masked', 'Скрыты', 'Maskēti'), withheld: true }],
          ],
        },
        o.demo,
      ],
      acts: { back: toReport },
    };
  };
  // The sample as a form. top: the message of an upload that got no answer, above the same form with the file still named.
  const sampled = (top?: Block[], value?: string): AppSpec => ({
    title,
    crumb,
    frame,
    lead: x(
      'Import a sample of made-up requests to compare the two versions on the same facts.',
      'Импортируйте выборку придуманных запросов, чтобы сравнить две версии на одних и тех же фактах.',
      'Importējiet izdomātu pieprasījumu izlasi, lai salīdzinātu abas versijas uz tiem pašiem faktiem.',
    ),
    top: [calm, ...(top ?? [])],
    blocks: [
      { kind: 'facts', rows: [...compared, schema] },
      {
        kind: 'form',
        action: w.to('import'),
        submit: top ? sendAgain(locale) : x('Import the sample', 'Импортировать выборку', 'Importēt izlasi'),
        fields: [
          {
            name: 'sample',
            label: x('Sample file', 'Файл выборки', 'Izlases fails'),
            type: 'file',
            ...(value ? { value } : {}),
            required: true,
            hint: x(
              'JSON Lines, without data of real people. The file is deleted as soon as the run ends or is stopped.',
              'JSON Lines, без данных настоящих людей. Файл удаляется, как только прогон завершён или остановлен.',
              'JSON Lines, bez īstu cilvēku datiem. Failu dzēš, tiklīdz izpilde beidzas vai tiek apturēta.',
            ),
          },
          {
            name: 'period',
            label: x('Period the sample stands for', 'Период, который изображает выборка', 'Periods, ko izlase attēlo'),
            value: 'dec',
            options: [
              ['dec', span],
              ['nov', x('1 to 30 Nov 2026', '1–30 ноября 2026', '2026. gada 1.–30. novembris')],
            ],
            hint: x('It is written into the report.', 'Записывается в отчёт.', 'Tiek ierakstīts pārskatā.'),
          },
        ],
      },
      o.demo,
    ],
  });
  const states: Record<string, () => AppSpec> = {
    'empty-sample': () => ({ ...sampled(), events: { 'not-sent': silence(locale) } }),
    'import-not-sent': () => sampled(unsent(locale, w.pair), 'synthetic-requests.jsonl, 12 KB'),
    import: () => ({
      title: x('Importing the sample', 'Импорт выборки', 'Izlases imports'),
      crumb,
      frame,
      lead: x('Each record is checked against the fact schema. Nothing is evaluated yet.', 'Каждая запись сверяется со схемой фактов. Оценка ещё не началась.', 'Katrs ieraksts tiek salīdzināts ar faktu shēmu. Izvērtēšana vēl nav sākusies.'),
      top: [calm],
      blocks: [
        { kind: 'busy', text: x(`Read 64 of ${REPLAY.total} records.`, `Прочитано 64 из ${REPLAY.total} записей.`, `Nolasīti 64 no ${REPLAY.total} ierakstiem.`), rows: 2 },
        { kind: 'facts', rows: [file, schema] },
        o.demo,
      ],
      events: { ok: x('All 100 records fit', 'Все 100 записей подошли', 'Visi 100 ieraksti der'), bad: x('Some records do not fit', 'Часть записей не подошла', 'Daļa ierakstu neder') },
    }),
    'schema-error': () => ({
      title: x('4 records do not match the schema', '4 записи не соответствуют схеме', '4 ieraksti neatbilst shēmai'),
      crumb,
      frame,
      lead: x('Correct them in the file and import it again. Nothing was evaluated.', 'Исправьте их в файле и импортируйте его снова. Оценка не проводилась.', 'Izlabojiet tos failā un importējiet to vēlreiz. Nekas netika izvērtēts.'),
      top: [calm],
      blocks: [
        {
          kind: 'table',
          caption: x(`4 of ${REPLAY.total} records do not match`, `Не соответствуют 4 записи из ${REPLAY.total}`, `Neatbilst 4 no ${REPLAY.total} ierakstiem`),
          head: [x('Record', 'Запись', 'Ieraksts'), x('Field', 'Поле', 'Lauks'), x('Problem', 'Проблема', 'Problēma')],
          rows: [
            { cells: ['17', { text: 'amount', code: true }, x('Text where a number is expected', 'Текст вместо числа', 'Teksts skaitļa vietā')] },
            { cells: ['42', { text: 'currency', code: true }, x('A value the schema does not list', 'Значение, которого нет в схеме', 'Vērtība, kuras shēmā nav')] },
            { cells: ['58', { text: 'requested_at', code: true }, x('A time without a zone', 'Время без часового пояса', 'Laiks bez laika joslas')] },
            { cells: ['91', { text: 'action', code: true }, x('Missing', 'Отсутствует', 'Trūkst')] },
          ],
        },
        { kind: 'facts', rows: [file, schema] },
        o.demo,
      ],
      acts: { again: x('Choose the file again', 'Выбрать файл заново', 'Izvēlēties failu vēlreiz') },
      actsAt: 'head',
    }),
    evaluating: () => ({
      title: x('Comparing the two versions', 'Сравнение двух версий', 'Abu versiju salīdzināšana'),
      crumb,
      frame,
      lead: x('Both versions are run on the same facts. The run writes only its own report and an audit entry.', 'Обе версии проверяются на одних и тех же фактах. Прогон записывает только свой отчёт и запись аудита.', 'Abas versijas tiek izpildītas uz tiem pašiem faktiem. Izpilde raksta tikai savu pārskatu un audita ierakstu.'),
      top: [calm],
      blocks: [
        { kind: 'busy', text: x(`Evaluated 48 of ${REPLAY.total} requests.`, `Оценено 48 из ${REPLAY.total} запросов.`, `Izvērtēti 48 no ${REPLAY.total} pieprasījumiem.`), rows: 2 },
        { kind: 'facts', rows: [...compared, [x('Sent to a service', 'Отправлено сервисам', 'Nosūtīts pakalpojumiem'), x('Nothing: no command, no reserve, no message', 'Ничего: ни команд, ни резервов, ни сообщений', 'Nekas: ne komandu, ne rezervju, ne ziņu')]] },
        o.demo,
      ],
      acts: { stop: { text: x('Stop the run', 'Остановить прогон', 'Apturēt izpildi'), kind: 'quiet' } },
      events: { done: x('All 100 were evaluated', 'Оценены все 100', 'Izvērtēti visi 100') },
    }),
    stopped: () => ({
      title: x('You stopped the run', 'Вы остановили прогон', 'Jūs apturējāt izpildi'),
      crumb,
      frame,
      lead: x(`It had evaluated 48 of ${REPLAY.total} requests. No report was made.`, `Было оценено 48 из ${REPLAY.total} запросов. Отчёт не создан.`, `Bija izvērtēti 48 no ${REPLAY.total} pieprasījumiem. Pārskats nav izveidots.`),
      top: [calm],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Stopped', 'Остановлен', 'Apturēts'), [clock(locale, '13:04'), STAFF.admin]],
            [sample, deleted],
            [report, { text: x('Not made', 'Не создан', 'Nav izveidots'), tone: 'open' }],
          ],
        },
        o.demo,
      ],
      acts: { again: x('Start again', 'Начать заново', 'Sākt no jauna') },
    }),
    'partial-coverage': () => ({
      title: x(`Coverage: ${REPLAY.covered} of ${REPLAY.total}`, `Охват: ${REPLAY.covered} из ${REPLAY.total}`, `Pārklājums: ${REPLAY.covered} no ${REPLAY.total}`),
      crumb,
      frame,
      lead: x(
        `${REPLAY.noFacts} requests lack facts. They count as neither allowed nor denied.`,
        `В ${REPLAY.noFacts} запросах не хватает фактов. Они не считаются ни разрешёнными, ни запрещёнными.`,
        `${REPLAY.noFacts} pieprasījumos trūkst faktu. Tie netiek skaitīti ne kā atļauti, ne kā aizliegti.`,
      ),
      top: [calm],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [name.allowed, String(REPLAY.stayAllowed)],
            [name.denied, String(REPLAY.stayDenied)],
            [name.consent, String(REPLAY.toConsent)],
            [name.review, String(REPLAY.toReview)],
            [name.facts, { text: String(REPLAY.noFacts), now: true }],
            [x('Total', 'Всего', 'Kopā'), made],
          ],
        },
        o.demo,
      ],
      acts: { reasons: x('See the 10 reasons', 'Показать 10 причин', 'Rādīt 10 iemeslus'), back: toReport },
    }),
    'insufficient-data': () => ({
      title: x(`${REPLAY.noFacts} requests without a decision`, `${REPLAY.noFacts} запросов без решения`, `${REPLAY.noFacts} pieprasījumi bez lēmuma`),
      crumb,
      frame,
      lead: x('A required fact is missing, so neither version can decide. None of them counts as allowed.', 'Не хватает обязательного факта, поэтому ни одна версия не может решить. Ни один из них не считается разрешённым.', 'Trūkst obligāta fakta, tāpēc neviena versija nevar izlemt. Neviens no tiem netiek skaitīts kā atļauts.'),
      top: [calm],
      blocks: [
        {
          kind: 'table',
          caption: x('The missing fact', 'Недостающий факт', 'Trūkstošais fakts'),
          head: [x('Fact', 'Факт', 'Fakts'), x('Why it matters', 'Почему это важно', 'Kāpēc tas svarīgi'), requests],
          num: [2],
          rows: [
            { cells: [{ text: 'amount', code: true }, x(`It cannot be compared with ${limit}`, `Её нельзя сравнить с порогом ${limit}`, `To nevar salīdzināt ar ${limit}`), '6'] },
            { cells: [{ text: 'grant', code: true }, x('It is not known what the agent was allowed', 'Неизвестно, что агенту было разрешено', 'Nav zināms, kas aģentam bija atļauts'), '4'] },
          ],
        },
        { kind: 'facts', rows: [[x('Counted as', 'Учитываются как', 'Tiek skaitīti kā'), { text: 'insufficient_data', code: true }], coverage] },
        o.demo,
      ],
      acts: { back: { text: x('Back to coverage', 'К охвату', 'Atpakaļ pie pārklājuma'), kind: 'quiet' } },
    }),
    ready: () => ({
      title,
      crumb,
      frame,
      lead: x(
        `Under version ${POLICY.draft}, ${moved} of ${made} would get another decision. This is a forecast for this sample only.`,
        `По версии ${POLICY.draft} другое решение получили бы ${moved} запросов из ${REPLAY.total} синтетических. Это прогноз только для этой выборки.`,
        `Ar ${POLICY.draft}. versiju citu lēmumu saņemtu ${moved} no ${REPLAY.total} sintētiskajiem pieprasījumiem. Tā ir prognoze tikai šai izlasei.`,
      ),
      // The sentence stands first in the body here, not in `top`: the standard states are derived from this one and keep its body.
      blocks: [
        calm,
        {
          kind: 'table',
          caption: x(`Decisions on ${made}`, `Решения: ${made}`, `Lēmumi: ${made}`),
          head: [x('Transition', 'Переход', 'Pāreja'), version(POLICY.published), version(POLICY.draft), requests],
          num: [3],
          rows: [
            { cells: [{ text: name.consent, href: w.to('open-step-up') }, allowed, { text: consent, tone: 'open', now: true, note: changed }, String(REPLAY.toConsent)] },
            { cells: [{ text: name.review, href: w.to('open-review') }, allowed, { text: review, tone: 'open', now: true, note: changed }, String(REPLAY.toReview)] },
            { cells: [name.allowed, allowed, allowed, String(REPLAY.stayAllowed)] },
            { cells: [name.denied, denied, denied, String(REPLAY.stayDenied)] },
            { cells: [{ text: name.facts, href: w.to('reasons') }, undecided, undecided, String(REPLAY.noFacts)] },
          ],
        },
        { kind: 'head', text: x('Why', 'Почему', 'Kāpēc') },
        {
          kind: 'facts',
          rows: [
            [name.consent, { text: x(`The amount is above ${limit} and an approver is named`, `Сумма больше ${limit}, согласующий назван`, `Summa pārsniedz ${limit}, un saskaņotājs ir norādīts`), part: true }],
            [name.review, { text: x(`The amount is above ${limit} and no approver is named`, `Сумма больше ${limit}, согласующий не назван`, `Summa pārsniedz ${limit}, un saskaņotājs nav norādīts`), part: true }],
            [name.allowed, { text: x(`The amount is at most ${limit} and the grant covers it`, `Сумма не больше ${limit}, и поручение её покрывает`, `Summa nepārsniedz ${limit}, un pilnvarojums to aptver`), part: true }],
            [name.denied, { text: x('An explicit denial or a limit applies in both versions', 'В обеих версиях действует явный запрет или предел', 'Abās versijās ir spēkā tiešs aizliegums vai robeža'), part: true }],
            [name.facts, { text: x('The request has no amount or no grant', 'В запросе нет суммы или поручения', 'Pieprasījumā nav summas vai pilnvarojuma'), part: true }],
          ],
        },
        { kind: 'head', text: x('This report', 'Этот отчёт', 'Šis pārskats') },
        { kind: 'facts', rows: [ran, [x('Period the sample stands for', 'Период, который изображает выборка', 'Periods, ko izlase attēlo'), span], coverage, [sample, deleted]] },
        o.demo,
      ],
      acts: {
        'copy-draft': { text: x('Copy the draft policy', 'Скопировать черновик', 'Kopēt melnrakstu'), kind: 'primary' },
        coverage: { text: coverage[0], kind: 'plain' },
        delete: { text: x('Delete the report', 'Удалить отчёт', 'Dzēst pārskatu'), kind: 'ink' },
      },
    }),
    'transition-step-up': () => opened(true),
    'transition-review': () => opened(false),
    // Deleting the figures cannot be undone, so it asks first, with the focus on the refusal.
    'delete-confirm': () => ({
      title,
      crumb,
      frame,
      lead: x(`The report compares version ${POLICY.published} with version ${POLICY.draft} on ${made}.`, `Отчёт сравнивает версии ${POLICY.published} и ${POLICY.draft}, набор: ${made}.`, `Pārskats salīdzina ${POLICY.published}. un ${POLICY.draft}. versiju, kopa: ${made}.`),
      blocks: [calm, { kind: 'facts', rows: [ran, coverage] }],
      dialog: {
        title: x('Delete this report?', 'Удалить этот отчёт?', 'Dzēst šo pārskatu?'),
        text: x('It cannot be restored. To see the figures again you import a sample and run the comparison anew.', 'Восстановить его нельзя. Чтобы снова увидеть цифры, нужно импортировать выборку и повторить сравнение.', 'To nevar atjaunot. Lai skaitļus redzētu vēlreiz, izlase jāimportē un salīdzinājums jāpalaiž no jauna.'),
        ends: [
          [report, x('Deleted with its counts and masked examples', 'Удаляется вместе с подсчётами и скрытыми примерами', 'Tiek dzēsts kopā ar skaitļiem un maskētajiem piemēriem')],
          [sample, x('Deleted already, when the run ended', 'Уже удалена, когда закончился прогон', 'Jau dzēsta, kad beidzās izpilde')],
          [x('Policy and access', 'Политика и доступы', 'Politika un piekļuves'), x('Unchanged', 'Без изменений', 'Nemainās')],
          [x('Audit entry', 'Запись аудита', 'Audita ieraksts'), x('Kept: who ran it and who deleted it', 'Сохраняется: кто запускал и кто удалил', 'Saglabājas: kas palaida un kas dzēsa')],
        ],
      },
      acts: {
        confirm: { text: x('Delete the report', 'Удалить отчёт', 'Dzēst pārskatu'), kind: 'ink', says: x('The report is deleted now.', 'Отчёт удаляется сразу.', 'Pārskats tiek dzēsts uzreiz.') },
        cancel: { text: x('Keep the report', 'Оставить отчёт', 'Paturēt pārskatu'), says: x('Nothing changes.', 'Ничего не меняется.', 'Nekas nemainās.'), focus: true },
      },
    }),
    'draft-copied': () => ({
      title: x('The draft was copied', 'Черновик скопирован', 'Melnraksts ir nokopēts'),
      crumb,
      frame,
      lead: x(
        `Version ${POLICY.draft} holds exactly the rules of this dry run. To put it into force you ask to publish it, and ${STAFF.owner} approves it.`,
        `В версии ${POLICY.draft} ровно те правила, которые прошли прогон. Чтобы она вступила в силу, запросите публикацию; её одобряет ${STAFF.owner}.`,
        `${POLICY.draft}. versijā ir tieši šī izmēģinājuma noteikumi. Lai tā stātos spēkā, lūdziet publicēšanu; to apstiprina ${STAFF.owner}.`,
      ),
      top: [calm],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [version(POLICY.published), live],
            [version(POLICY.draft), draft],
            [x('Copied', 'Скопировано', 'Nokopēts'), [clock(locale, '13:12'), STAFF.admin]],
            [x('Activation', 'Активация', 'Aktivizēšana'), { text: x('Not asked for', 'Не запрошена', 'Nav lūgta'), tone: 'open' }],
          ],
        },
        o.demo,
      ],
      acts: { activate: x('Ask to publish', 'Запросить публикацию', 'Lūgt publicēšanu'), back: toReport },
    }),
    stale: () => ({
      title: x('This report is out of date', 'Этот отчёт устарел', 'Šis pārskats ir novecojis'),
      crumb,
      frame,
      lead: x(
        `It compares draft ${POLICY.draft} with version ${POLICY.published}. Version ${POLICY.draft} was published since then and rolled back. Recalculate before you rely on a figure.`,
        `Он сравнивает черновик ${POLICY.draft} с версией ${POLICY.published}. С тех пор версию ${POLICY.draft} опубликовали и откатили. Пересчитайте отчёт, прежде чем опираться на цифры.`,
        `Tas salīdzina ${POLICY.draft}. melnrakstu ar ${POLICY.published}. versiju. Kopš tā laika ${POLICY.draft}. versija tika publicēta un atcelta. Pārrēķiniet, pirms paļaujaties uz skaitļiem.`,
      ),
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('This report changed no access', 'Этот отчёт не изменил доступы', 'Šis pārskats piekļuves nemainīja'),
          text: x('The live policy is now version 8, published after the report was made.', 'Теперь действует версия 8, опубликованная после создания отчёта.', 'Tagad spēkā ir 8. versija, kas publicēta pēc pārskata izveides.'),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [version(8), [live, clock(locale, '14:20'), x(`the rules of version ${POLICY.published}, rolled back by ${STAFF.owner}`, `правила версии ${POLICY.published}, откат выполнил ${STAFF.owner}`, `${POLICY.published}. versijas noteikumi, atcelšanu veica ${STAFF.owner}`)]],
            [version(POLICY.draft), [{ text: x('Not in force', 'Не действует', 'Nav spēkā'), tone: 'over' }, x(`published ${clock(locale, '14:10')}`, `опубликована ${clock(locale, '14:10')}`, `publicēta ${clock(locale, '14:10')}`)]],
            ran,
            [x('Copying the draft', 'Копирование черновика', 'Melnraksta kopēšana'), x('Unavailable until recalculated', 'Недоступно до пересчёта', 'Nav pieejama līdz pārrēķinam')],
          ],
        },
        o.demo,
      ],
      acts: { recalculate: { text: x('Recalculate', 'Пересчитать', 'Pārrēķināt'), kind: 'primary' }, delete: { text: x('Delete the report', 'Удалить отчёт', 'Dzēst pārskatu'), kind: 'quiet' } },
    }),
    deleted: () => ({
      title: x('The report was deleted', 'Отчёт удалён', 'Pārskats ir dzēsts'),
      crumb,
      frame,
      lead: x('The policy and every access are as they were.', 'Политика и все доступы остались прежними.', 'Politika un visas piekļuves ir tādas pašas kā iepriekš.'),
      top: [calm],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [report, [deleted, clock(locale, '14:10'), STAFF.admin]],
            [sample, x('Deleted when the run ended', 'Удалена, когда закончился прогон', 'Dzēsta, kad beidzās izpilde')],
            [x('Kept', 'Сохранено', 'Saglabāts'), x('An audit entry: who ran it and who deleted it', 'Запись аудита: кто запускал и кто удалил', 'Audita ieraksts: kas palaida un kas dzēsa')],
          ],
        },
        o.demo,
      ],
      acts: { new: { text: x('Start a new dry run', 'Начать новый прогон', 'Sākt jaunu izmēģinājumu'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const sandbox: AppBuild = (state, locale) => {
  const x = say3(locale);
  const t = words(locale);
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
  const ok = (text: string): Cell => ({ text, tone: 'held' });
  const same: Cell = { text: x('The same local member', 'Тот же местный участник', 'Tas pats vietējais dalībnieks'), tone: 'held' };
  // Both views stand on every step, so what was done is seen from each side.
  const views = (owner: Rows, service: Rows): Block => ({
    kind: 'pairs',
    sides: [
      { title: x('The owner sees', 'Видит владелец', 'Redz īpašnieks'), rows: owner },
      { title: x(`${forum.name} sees`, `Видит ${forum.name}`, `Redz ${forum.name}`), rows: service },
    ],
  });
  const rights = {
    read: x('Read threads', 'Читать темы', 'Lasīt tēmas'),
    draft: x('Write drafts', 'Писать черновики', 'Rakstīt melnrakstus'),
    publish: x('Publish posts', 'Публиковать сообщения', 'Publicēt ierakstus'),
  };
  const both = `${rights.read}, ${rights.draft}`;
  const granted = x('Granted rights', 'Выданные права', 'Piešķirtās tiesības');
  const at = x(`Name at ${forum.name}`, `Имя на ${forum.name}`, `Vārds vietnē ${forum.name}`);
  const setup = { text: x('Start the setup', 'Начать настройку', 'Sākt iestatīšanu'), kind: 'primary' as const };
  const who: Rows = [
    [x('Agent', 'Агент', 'Aģents'), [agent.name, { text: agent.id, code: true }]],
    [x('Owner', 'Владелец', 'Īpašnieks'), PEOPLE.owner],
    [x('Installations', 'Установки', 'Instalācijas'), [{ text: x('Laptop, active', 'Ноутбук, активен', 'Klēpjdators, aktīvs'), tone: 'lit' }, { text: x('Server, paused', 'Сервер, приостановлен', 'Serveris, apturēts'), tone: 'open' }]],
  ];
  const blockedViews = views(
    [[at, [local, { text: x(`Blocked by ${forum.name}`, `Заблокирован: ${forum.name}`, `Bloķēja ${forum.name}`), tone: 'over' }]], [x("The owner's account", 'Аккаунт владельца', 'Īpašnieka konts'), t.untouched], [x('Other connections', 'Другие подключения', 'Citi savienojumi'), x('Untouched', 'Не затронуты', 'Nav skarti')]],
    [[t.member, [local, { text: t.blocked, tone: 'over' }]], [x('Other connections', 'Другие подключения', 'Citi savienojumi'), { text: x('Not known to this service', 'Этому сервису неизвестны', 'Šim pakalpojumam nav zināmi'), withheld: true }]],
  );
  const start = { text: x('Start: check the metadata', 'Начать: проверить метаданные', 'Sākt: pārbaudīt metadatus'), kind: 'quiet' as const };
  const toOwner = { text: x('Back to the owner view', 'К виду владельца', 'Atpakaļ uz īpašnieka skatu'), kind: 'plain' as const };
  const states: Record<string, () => AppSpec> = {
    'owner-side': () => ({
      title: x('Sandbox: what the owner sees', 'Песочница: что видит владелец', 'Smilškaste: ko redz īpašnieks'),
      lead: x(`${agent.name} is not registered at ${forum.name} yet. In five steps you register it, sign it in again and block it.`, `${agent.name} ещё не зарегистрирован на ${forum.name}. За пять шагов вы зарегистрируете его, впустите повторно и заблокируете.`, `${agent.name} vēl nav reģistrēts ${forum.name}. Piecos soļos jūs to reģistrēsiet, pierakstīsiet vēlreiz un bloķēsiet.`),
      blocks: [
        sim,
        {
          kind: 'facts',
          rows: [
            ...who,
            [x('Service', 'Сервис', 'Pakalpojums'), [forum.name, { text: forum.domain, code: true }]],
            [at, { text: x('None yet', 'Пока нет', 'Vēl nav'), tone: 'open' }],
            [x('Will be asked', 'Будет запрошено', 'Tiks prasīts'), `${both}, ${rights.publish}`],
          ],
        },
      ],
      acts: { switch: x('See the service view', 'Показать вид сервиса', 'Rādīt pakalpojuma skatu'), start },
      events: { quota: x('The quota runs out', 'Квота исчерпана', 'Kvota ir iztērēta') },
    }),
    'service-side': () => ({
      title: x('Sandbox: what the service sees', 'Песочница: что видит сервис', 'Smilškaste: ko redz pakalpojums'),
      lead: x(
        `${forum.name} knows nothing of ${agent.name} until it registers. Then it receives these six facts, and the rest never leaves PactLatch.`,
        `${forum.name} ничего не знает об ${agent.name}, пока тот не зарегистрируется. Тогда он получит эти шесть сведений, остальное не покидает PactLatch.`,
        `${forum.name} neko nezina par ${agent.name}, līdz tas reģistrējas. Tad tas saņem šos sešus faktus, pārējais neatstāj PactLatch.`,
      ),
      blocks: [
        sim,
        {
          kind: 'pairs',
          sides: [
            { title: x('Given at registration', 'Передаётся при регистрации', 'Nodod reģistrējoties'), rows: disclosed(locale, forum) },
            { title: x('Never given', 'Никогда не передаётся', 'Nekad netiek nodots'), rows: [withheld(locale, forum.name)] },
          ],
        },
      ],
      acts: { switch: x('See the owner view', 'Показать вид владельца', 'Rādīt īpašnieka skatu'), start },
    }),
    'metadata-check': () => ({
      title: x('Metadata check', 'Проверка метаданных', 'Metadatu pārbaude'),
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
            [x('Issuers', 'Эмитенты', 'Emitenti'), ok(x('2, both in the trusted list', '2, оба в списке доверенных', '2, abi uzticamo sarakstā'))],
            [x('Versions', 'Версии', 'Versijas'), ok(x('Document 1.0, supported', 'Документ 1.0, поддерживается', 'Dokuments 1.0, atbalstīts'))],
            [x('Profiles announced', 'Объявленные профили', 'Izziņotie profili'), 'L1'],
            [x('Checked', 'Проверено', 'Pārbaudīts'), clock(locale, '14:05')],
            [x('Result', 'Результат', 'Rezultāts'), ok(x('Passed: an agent can register', 'Пройдено: агент может регистрироваться', 'Izturēts: aģents var reģistrēties'))],
          ],
        },
        views([[at, x('None yet', 'Пока нет', 'Vēl nav')]], [[x('Agents here', 'Агенты здесь', 'Aģenti šeit'), x('None yet', 'Пока нет', 'Vēl nav')]]),
      ],
      acts: { next: x('Go to the first registration', 'Перейти к первой регистрации', 'Pāriet uz pirmo reģistrāciju'), back: toOwner },
    }),
    register: () => ({
      title: x('First registration', 'Первая регистрация', 'Pirmā reģistrācija'),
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
        views(
          [[at, local], [granted, both], [rights.publish, x('Asked, not granted', 'Запрошено, не выдано', 'Prasīts, nav piešķirts')]],
          [[t.member, [local, t.marked]], [t.given, t.drafts], [x('Accounts created', 'Создано аккаунтов', 'Izveidoti konti'), '1']],
        ),
      ],
      acts: { next: x('Go to the repeat sign-in', 'Перейти к повторному входу', 'Pie atkārtotas pierakstīšanās') },
    }),
    'repeat-sign-in': () => ({
      title: x('Repeat sign-in', 'Повторный вход', 'Atkārtota pierakstīšanās'),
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
        views(
          [[at, x(`${forum.link}, unchanged`, `${forum.link}, без изменений`, `${forum.link}, nemainīts`)], [x('Last sign-in', 'Последний вход', 'Pēdējā pierakstīšanās'), '14:08 EET']],
          [[x('Found', 'Найден', 'Atrasts'), [local, same]], [x('Accounts of this agent here', 'Аккаунтов этого агента здесь', 'Šī aģenta kontu šeit'), '1'], [t.given, x(`${t.drafts}, unchanged`, `${t.drafts}, без изменений`, `${t.drafts}, nemainīta`)]],
        ),
      ],
      acts: { next: x('Go to the block test', 'Перейти к тесту блокировки', 'Pāriet uz bloķēšanas testu') },
    }),
    block: () => ({
      title: x('Block test', 'Тест блокировки', 'Bloķēšanas tests'),
      lead: x(
        `${forum.name} blocked ${forum.link}. The block holds at this service only, and the log has the entry.`,
        `${forum.name} заблокировал ${forum.link}. Блокировка действует только на этом сервисе, запись есть в журнале.`,
        `${forum.name} bloķēja ${forum.link}. Bloķēšana ir spēkā tikai šajā pakalpojumā, un ieraksts ir žurnālā.`,
      ),
      blocks: [
        sim,
        walk(3),
        blockedViews,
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
      title: x('Log of the sandbox', 'Журнал песочницы', 'Smilškastes žurnāls'),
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
      acts: { setup, timer: { text: x('When the sandbox resets', 'Когда сбросится песочница', 'Kad smilškaste atiestatās'), kind: 'quiet' }, back: { text: x('What each side sees now', 'Что видит каждая сторона', 'Ko tagad redz katra puse'), kind: 'plain' } },
    }),
    after: () => ({
      title: x('Sandbox after the block', 'Песочница после блокировки', 'Smilškaste pēc bloķēšanas'),
      lead: x(`${agent.name} is blocked at ${forum.name}. The block stays until the sandbox resets.`, `${agent.name} заблокирован на ${forum.name}. Блокировка держится до сброса песочницы.`, `${agent.name} ir bloķēts ${forum.name}. Bloķēšana paliek līdz smilškastes atiestatīšanai.`),
      blocks: [sim, blockedViews],
      acts: { setup, timer: { text: x('When the sandbox resets', 'Когда сбросится песочница', 'Kad smilškaste atiestatās'), kind: 'quiet' } },
    }),
    'reset-timer': () => ({
      title: x('30 minutes until the reset', '30 минут до сброса', '30 minūtes līdz atiestatīšanai'),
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
      acts: { back: { text: x('Back to the sandbox', 'К песочнице', 'Atpakaļ uz smilškasti'), kind: 'quiet' } },
      events: { reset: x('The sandbox was reset', 'Песочница сброшена', 'Smilškaste ir atiestatīta') },
    }),
    'quota-exhausted': () => ({
      title: x('The sandbox quota is used up', 'Квота песочницы исчерпана', 'Smilškastes kvota ir iztērēta'),
      lead: x('Nothing was sent. The view below is the last one, and the setup does not depend on this quota.', 'Ничего не отправлено. Ниже показан последний вид, а настройка от этой квоты не зависит.', 'Nekas nav nosūtīts. Zemāk ir pēdējais skats, un iestatīšana no šīs kvotas nav atkarīga.'),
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
        { kind: 'head', text: x('What the owner sees', 'Что видит владелец', 'Ko redz īpašnieks') },
        { kind: 'facts', rows: [...who, [at, { text: x('None yet', 'Пока нет', 'Vēl nav'), tone: 'open' }]] },
      ],
      acts: { setup, back: { text: x('Back to agent sign-in', 'К входу агентов', 'Pie aģentu pierakstīšanās'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

export const d16: Record<string, Entry> = {
  'D16-WIZARD': { build: wizard, frame: 'console', base: 'goal', noun: ['the installation wizard', 'мастер установки', 'instalācijas vednis'], part: ['The list of prerequisites', 'список требований', 'priekšnosacījumu saraksts'] },
  'D16-PROFILES': { build: profiles, frame: 'console', base: 'current', noun: [`the profiles of ${WP.site}`, `профили ${WP.site}`, `${WP.site} profili`], part: ['The list of local subjects', 'список местных субъектов', 'vietējo subjektu saraksts'] },
  'D16-SIMULATION': { build: simulation, frame: 'console', nav: 'policies', base: 'ready', noun: ['the dry run of the policy', 'пробный прогон политики', 'politikas izmēģinājums'], part: ['The reasons of the transitions', 'причины переходов', 'pāreju iemesli'] },
  'D16-SANDBOX': { build: sandbox, frame: 'gate', base: 'owner-side', noun: ['the sandbox', 'песочница', 'smilškaste'], part: ['The log of the sandbox', 'журнал песочницы', 'smilškastes žurnāls'] },
};
