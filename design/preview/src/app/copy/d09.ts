// D09: an agent is registered. The registry, the wizard, an enrollment an installation started, the bulk import and recovery.
// Every name, key and moment is fictional. One word for one thing: the program that runs on a machine and holds a key is an installation.
import { SITES, SITE_IDS, agent, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Field } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Frame } from '../spec';
import { ORG, PEOPLE, noAnswer, standard as shared, trace, when } from './common';
import { again } from './d04';

// The version Atlas was registered with on 3 Nov; 2.1 was declared on 14 Dec, as D10-VERSIONS lists them.
const FIRST = '1.9';
// The code an installation prints for its owner, and the code this site gives for an installation: two directions, two codes.
const CODE = 'K7QF-2M9X';
const GIVEN = 'V3HN-6PKR';
const REGAINED = 'V6HN-3RTC';
// renewed, remade: the keys Server and Laptop make when they are recovered.
const KEY = { laptop: 'SHA256:4f9a…c21e', server: 'SHA256:b07d…e3a9', renewed: 'SHA256:e52c…90d1', remade: 'SHA256:71af…d3b8' };
const OTHER = 'agt_3p8d1n6v';
// Who issues the identity of a personal agent.
const ISSUER = 'pactlatch.example';
const MAIL = 'alex@fernhill.example';
// A moment of the day a key is lost and recovered, and of the day Atlas is registered.
const day = (locale: Locale, hm: string) => say3(locale)(`30 Dec 2026, ${hm} EET`, `30 декабря 2026, ${hm} EET`, `2026. gada 30. decembrī, ${hm} EET`);
const joined = (locale: Locale, hm: string) => say3(locale)(`3 Nov 2026, ${hm} EET`, `3 ноября 2026, ${hm} EET`, `2026. gada 3. novembrī, ${hm} EET`);

const words = (locale: Locale) => {
  const x = say3(locale);
  return {
    agents: x('Agents', 'Агенты', 'Aģenti'),
    laptop: x('Laptop', 'Ноутбук', 'Klēpjdators'),
    server: x('Server', 'Сервер', 'Serveris'),
    test: x('Test', 'Тестовая', 'Testa'),
    live: x('Live', 'Рабочая', 'Darba'),
    testEnv: x('Test environment', 'Тестовая среда', 'Testa vide'),
    liveEnv: x('Live environment', 'Рабочая среда', 'Darba vide'),
    verified: x('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'),
    notVerified: x('Not verified', 'Не проверена', 'Nav pārbaudīta'),
    unknown: x('Unknown', 'Неизвестен', 'Nezināms'),
    none: x('None', 'Нет', 'Nav'),
    open: x('Open Atlas', 'Открыть Atlas', 'Atvērt Atlas'),
    choose: x('Choose a service', 'Выбрать сервис', 'Izvēlēties pakalpojumu'),
    toAgents: x('Back to agents', 'К списку агентов', 'Atpakaļ pie aģentiem'),
    back: x('Back', 'Назад', 'Atpakaļ'),
    unsent: x('No answer comes back', 'Ответ не приходит', 'Atbilde nepienāk'),
    cancel: x('Cancel the registration', 'Отменить регистрацию', 'Atcelt reģistrāciju'),
    installation: x('Installation', 'Установка', 'Instalācija'),
    version: x('Version', 'Версия', 'Versija'),
    access: x('Access to services', 'Доступ к сервисам', 'Piekļuve pakalpojumiem'),
    ownership: x('Ownership', 'Владение', 'Īpašumtiesības'),
    byYou: x('Confirmed by you', 'Подтверждено вами', 'Jūsu apstiprinātas'),
    discloses: x('What this step discloses', 'Что раскрывает этот шаг', 'Ko šis solis atklāj'),
    code: x('Code', 'Код', 'Kods'),
    example: x('In a terminal (example output)', 'В терминале (пример вывода)', 'Terminālī (izvades piemērs)'),
    purpose: x('Books travel and drafts forum replies for Alex.', 'Бронирует поездки и готовит ответы на форуме для Алекса.', 'Rezervē ceļojumus un sagatavo foruma atbildes Aleksam.'),
    // What a service may learn once it is connected. Both steps of the wizard that speak of it use these words.
    shown: x('Display name, publisher and version', 'Отображаемое имя, издатель и версия', 'Rādāmais nosaukums, izdevējs un versija'),
    copy: { action: x('Copy the code', 'Скопировать код', 'Kopēt kodu'), done: x('Copied.', 'Скопировано.', 'Nokopēts.'), failed: x('Not copied. The code is selected: press Ctrl+C.', 'Не скопировано. Код выделен: нажмите Ctrl+C.', 'Nav nokopēts. Kods ir iezīmēts: nospiediet Ctrl+C.') },
    cols: {
      agent: x('Agent', 'Агент', 'Aģents'),
      env: x('Environment', 'Среда', 'Vide'),
      publisher: x('Publisher', 'Издатель', 'Izdevējs'),
      installations: x('Installations', 'Установки', 'Instalācijas'),
      connections: x('Connections', 'Подключения', 'Savienojumi'),
      next: x('Next step', 'Следующий шаг', 'Nākamais solis'),
    },
  };
};

// What an installation without an owner prints when it starts a request. The command belongs to the agent, not to PactLatch.
const printed = (locale: Locale): Block => {
  const x = say3(locale);
  return {
    kind: 'term',
    command: 'atlas enroll',
    lines: [
      x('This installation is not registered. A request was started.', 'Эта установка не зарегистрирована. Заявка создана.', 'Šī instalācija nav reģistrēta. Pieteikums ir izveidots.'),
      x(`Address: ${ISSUER}/agents/claim`, `Адрес: ${ISSUER}/agents/claim`, `Adrese: ${ISSUER}/agents/claim`),
      { text: x(`Code: ${CODE}`, `Код: ${CODE}`, `Kods: ${CODE}`), mark: 'strong' },
      x('Valid until 14:15 EET, 3 Nov 2026.', 'Действует до 14:15 EET, 3 ноября 2026.', 'Derīgs līdz 14:15 EET, 2026. gada 3. novembrim.'),
      x('No rights until an owner confirms. To cancel: atlas enroll --cancel', 'Прав нет, пока владелец не подтвердит. Отмена: atlas enroll --cancel', 'Tiesību nav, līdz īpašnieks apstiprina. Atcelt: atlas enroll --cancel'),
    ],
    exit: 0,
    means: x('The request was created. Nothing is registered yet.', 'Заявка создана. Пока ничего не зарегистрировано.', 'Pieteikums ir izveidots. Vēl nekas nav reģistrēts.'),
  };
};

const agents: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const title = t.agents;
  // The same six columns in every state of the list.
  const head = [t.cols.agent, t.cols.env, t.cols.publisher, t.cols.installations, t.cols.connections, t.cols.next];
  const publisher = (version: string): Cell => ({
    text: agent.publisher,
    note: x(`domain confirmed, version ${version} not verified`, `домен подтверждён, версия ${version} не проверена`, `domēns apstiprināts, versija ${version} nav pārbaudīta`),
  });
  const known = publisher(agent.version);
  const both = x('Laptop active, Server paused', 'Ноутбук активен, сервер приостановлен', 'Klēpjdators aktīvs, serveris apturēts');
  const one = x('Laptop active', 'Ноутбук активен', 'Klēpjdators aktīvs');
  const desktop = x('Desktop active', 'Настольный компьютер активен', 'Galddators aktīvs');
  // off: why no row can be acted on now. next: what the last cell offers.
  const row = (id: string, env: string, publisher: Cell, installations: string, connections: Cell, next: string, off?: string): (Cell | Cell[])[] => [
    [{ text: agent.name, href: off ? undefined : w.to('open') }, { text: id, code: true }],
    env,
    publisher,
    installations,
    connections,
    off ? { text: next, note: off } : { text: next, href: w.to('choose-service') },
  ];
  const more = x('Connect another service', 'Подключить ещё сервис', 'Pievienot vēl pakalpojumu');
  const s = shared(locale);
  const owned = (n: string) => x(`${n}, owner ${PEOPLE.owner}`, `${n}, владелец ${PEOPLE.owner}`, `${n}, īpašnieks ${PEOPLE.owner}`);
  const create = x('Create an agent', 'Создать агента', 'Izveidot aģentu');
  const connect = x('Connect an existing one', 'Подключить существующего', 'Pievienot esošu');
  const listed = (off?: string): AppSpec => ({
    title,
    actsAt: 'head',
    acts: { create, 'connect-existing': { text: connect, kind: 'quiet' } },
    blocks: [{ kind: 'table', caption: owned(x('1 agent', '1 агент', '1 aģents')), head, num: [4], rows: [{ cells: row(agent.id, t.test, known, both, { text: '4', part: true }, more, off) }] }],
  });
  const states: Record<string, () => AppSpec> = {
    'first-run': () => ({
      title,
      blocks: [
        {
          kind: 'empty',
          title: x('No agent yet', 'Агентов пока нет', 'Aģentu vēl nav'),
          text: x(
            'An agent gets its identity here before any service sees it. Create one, or connect an installation that already runs.',
            'Здесь агент получает идентичность до того, как его увидит хоть один сервис. Создайте агента или подключите уже работающую установку.',
            'Šeit aģents iegūst identitāti, pirms to redz kāds pakalpojums. Izveidojiet aģentu vai pievienojiet jau strādājošu instalāciju.',
          ),
          links: [w.link('create', create), w.link('connect-existing', connect, 'quiet')],
        },
      ],
    }),
    list: () => listed(),
    stale: () => again(d09['D09-AGENTS'], 'stale', locale, w, listed(s.stale.off)),
    offline: () => again(d09['D09-AGENTS'], 'offline', locale, w, listed(s.offline.off)),
    'no-connections': () => ({
      title,
      top: [
        {
          kind: 'notice',
          title: x('Atlas has no authority yet', 'У Atlas пока нет полномочий', 'Atlas vēl nav pilnvaru'),
          text: x(
            'An identity is created and nothing else. A service gets access only after you choose it and agree to what it asks.',
            'Создана идентичность, и больше ничего. Сервис получает доступ только после того, как вы его выберете и согласитесь с тем, что он просит.',
            'Ir izveidota identitāte un nekas vairāk. Pakalpojums iegūst piekļuvi tikai tad, kad to izvēlaties un piekrītat tā prasītajam.',
          ),
        },
      ],
      blocks: [{ kind: 'table', caption: owned(x('1 agent', '1 агент', '1 aģents')), head, num: [4], rows: [{ cells: row(agent.id, t.test, publisher(FIRST), one, '0', t.choose) }] }],
      acts: { 'choose-service': { text: t.choose, kind: 'primary' } },
    }),
    'pending-claims': () => ({
      title,
      lead: x('An installation asks to be registered as yours. It has no rights until you decide.', 'Установка просит зарегистрировать её как вашу. Пока вы не решили, прав у неё нет.', 'Instalācija lūdz to reģistrēt kā jūsu. Kamēr neesat izlēmis, tai nav tiesību.'),
      blocks: [
        {
          kind: 'table',
          caption: x('1 request waits for your decision', '1 заявка ждёт вашего решения', '1 pieteikums gaida jūsu lēmumu'),
          head: [x('Request', 'Заявка', 'Pieteikums'), t.installation, x('Publisher, as stated', 'Издатель, как заявлено', 'Izdevējs, kā norādīts'), x('Expires', 'Истекает', 'Beidzas')],
          rows: [{ cells: [{ text: x('Review the request of Atlas', 'Рассмотреть заявку Atlas', 'Izskatīt Atlas pieteikumu'), href: w.to('review') }, t.laptop, agent.publisher, joined(locale, '14:15')] }],
        },
        { kind: 'text', text: x('No agent is registered yet.', 'Пока не зарегистрирован ни один агент.', 'Vēl nav reģistrēts neviens aģents.') },
      ],
    }),
    'same-name': () => ({
      title,
      top: [
        {
          kind: 'notice',
          title: x('Two agents are named Atlas', 'Два агента называются Atlas', 'Divus aģentus sauc Atlas'),
          text: x(
            'They are separate records and are never merged: tell them apart by the identifier under each name. An agent of another owner may carry this name too, and it never appears in your list.',
            'Это отдельные записи, и они никогда не объединяются: различайте их по идентификатору под именем. Так же может называться агент другого владельца, и в вашем списке его не будет никогда.',
            'Tie ir atsevišķi ieraksti un nekad netiek apvienoti: atšķiriet tos pēc identifikatora zem nosaukuma. Tāds pats nosaukums var būt arī cita īpašnieka aģentam, un jūsu sarakstā tas neparādās nekad.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'table',
          caption: owned(x('2 agents', '2 агента', '2 aģenti')),
          head,
          num: [4],
          // Only the first Atlas has pages of its own here, so only its row leads anywhere.
          rows: [
            { cells: row(agent.id, t.test, known, both, '4', more) },
            { cells: [[agent.name, { text: OTHER, code: true }], t.live, known, desktop, '0', x('No service chosen yet', 'Сервис ещё не выбран', 'Pakalpojums vēl nav izvēlēts')] },
          ],
        },
      ],
    }),
  };
  return states[state]?.();
};

const register: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const s = shared(locale);
  const title = x('Register an agent', 'Регистрация агента', 'Aģenta reģistrācija');
  const next = x('Next', 'Далее', 'Tālāk');
  // The steps stand in the body, so a page without a connection keeps them.
  const steps = (n: number): Block => ({
    kind: 'steps',
    label: x('Steps of the registration', 'Шаги регистрации', 'Reģistrācijas soļi'),
    items: [x('Owner', 'Владелец', 'Īpašnieks'), x('Details', 'Сведения', 'Ziņas'), x('Privacy', 'Приватность', 'Privātums'), x('Method', 'Способ', 'Veids'), t.installation, x('Confirmation', 'Подтверждение', 'Apstiprinājums')],
    at: n,
  });
  const back = { text: t.back, kind: 'quiet' as const };
  const cancel = { text: t.cancel, kind: 'plain' as const };
  const version: [string, Cell[]] = [t.version, [FIRST, { text: t.notVerified, tone: 'open' }]];
  const restart = x('Start again', 'Начать заново', 'Sākt no jauna');
  const fields: Field[] = [
    { name: 'name', label: x('Display name', 'Отображаемое имя', 'Rādāmais nosaukums'), value: agent.name, required: true },
    { name: 'purpose', label: x('What it does', 'Что он делает', 'Ko tas dara'), value: t.purpose, area: true, required: true },
    {
      name: 'publisher',
      label: t.cols.publisher,
      value: agent.publisher,
      code: true,
      hint: x('Checked against this domain. A publisher that cannot be checked is shown as unknown.', 'Проверяется по этому домену. Издатель, которого нельзя проверить, показан как неизвестный.', 'Tiek pārbaudīts pēc šī domēna. Izdevējs, kuru nevar pārbaudīt, tiek rādīts kā nezināms.'),
    },
    { name: 'build', label: x('Build', 'Сборка', 'Būvējums'), value: `${FIRST} sha256:4e07…d91b`, code: true },
    { name: 'env', label: t.cols.env, value: 'test', options: [['test', t.testEnv], ['live', t.liveEnv]] },
    {
      name: 'contact',
      label: x('Who to write to about this agent', 'Кому писать об этом агенте', 'Kam rakstīt par šo aģentu'),
      value: MAIL,
      type: 'email',
      required: true,
      hint: x(
        'Kept in PactLatch for notices about this agent. It is not part of the passport, and no service receives it.',
        'Хранится в PactLatch для сообщений об этом агенте. В паспорт не входит, и сервисы его не получают.',
        'Glabājas PactLatch ziņām par šo aģentu. Pasē tas neietilpst, un pakalpojumi to nesaņem.',
      ),
    },
  ];
  const detailsNote = x(
    'This step discloses nothing. A service learns the display name, the publisher and the version only when you connect it. What the agent does and who to write to stay in PactLatch.',
    'Этот шаг ничего не раскрывает. Отображаемое имя, издателя и версию сервис узнаёт, только когда вы его подключаете. Что делает агент и кому о нём писать, остаётся в PactLatch.',
    'Šis solis neko neatklāj. Rādāmo nosaukumu, izdevēju un versiju pakalpojums uzzina tikai tad, kad to pievienojat. Ko aģents dara un kam par to rakstīt, paliek PactLatch.',
  );
  const states: Record<string, () => AppSpec> = {
    'owner-scope': () => ({
      title,
      blocks: [
        steps(0),
        {
          kind: 'form',
          action: w.to('next'),
          submit: next,
          note: x(
            `This step discloses nothing outside PactLatch. If ${ORG.name} owns the agent, its curator and its administrators see the agent in the list of the organization.`,
            `Этот шаг ничего не раскрывает за пределами PactLatch. Если агентом владеет ${ORG.name}, её куратор и администраторы видят агента в списке организации.`,
            `Šis solis neko neatklāj ārpus PactLatch. Ja aģents pieder ${ORG.name}, tās kurators un administratori redz aģentu organizācijas sarakstā.`,
          ),
          fields: [
            {
              name: 'owner',
              label: x('Who owns this agent', 'Кому принадлежит агент', 'Kam pieder aģents'),
              value: 'me',
              choices: [
                ['me', x(`Me, ${PEOPLE.owner}`, `Мне, ${PEOPLE.owner}`, `Man, ${PEOPLE.owner}`), x('You alone decide what it may do.', 'Только вы решаете, что ему можно.', 'Tikai jūs lemjat, ko tas drīkst.')],
                ['org', ORG.name, x(`The organization owns it. ${PEOPLE.curator} is the curator who answers for it.`, `Владеет организация. Куратор ${PEOPLE.curator} отвечает за агента.`, `Tas pieder organizācijai. Kuratore ${PEOPLE.curator} par to atbild.`)],
              ],
            },
          ],
        },
      ],
      acts: { cancel },
    }),
    details: () => ({ title, blocks: [steps(1), { kind: 'form', action: w.to('next'), submit: next, note: detailsNote, fields }], acts: { back, cancel }, events: { 'not-sent': t.unsent } }),
    'not-sent': () => ({
      title,
      top: [
        {
          kind: 'notice',
          alert: true,
          ...noAnswer(locale),
        },
      ],
      blocks: [steps(1), { kind: 'form', action: w.to('next'), submit: next, fields }, { kind: 'facts', rows: [[s.error.trace, { text: trace(w.pair), code: true }]] }],
      acts: { back, cancel },
    }),
    privacy: () => ({
      title,
      lead: x(
        'The profile is private. Nothing leaves PactLatch until you connect a service, and then only what that service is shown.',
        'Профиль закрыт. Ничто не уходит из PactLatch, пока вы не подключите сервис, и тогда уходит только показанное этому сервису.',
        'Profils ir privāts. Nekas neatstāj PactLatch, līdz pievienojat pakalpojumu, un tad tikai tas, kas šim pakalpojumam tiek rādīts.',
      ),
      blocks: [
        steps(2),
        {
          kind: 'pairs',
          sides: [
            {
              title: x('Disclosed now', 'Раскрывается сейчас', 'Tiek atklāts tagad'),
              rows: [
                [x('To services', 'Сервисам', 'Pakalpojumiem'), x('Nothing', 'Ничего', 'Nekas')],
                [x('To the public', 'Публично', 'Publiski'), x('Nothing', 'Ничего', 'Nekas')],
              ],
            },
            {
              title: x('Later, to one service you connect', 'Позже, одному подключённому сервису', 'Vēlāk, vienam pievienotam pakalpojumam'),
              rows: [
                [x('A name made for that service', 'Имя, созданное для этого сервиса', 'Šim pakalpojumam izveidots vārds'), { text: SITES.forum.link, code: true }],
                [t.shown, `${agent.name}, ${agent.publisher}, ${FIRST}`],
                [x('What it does, who to write to', 'Что он делает, кому писать', 'Ko tas dara, kam rakstīt'), { text: x('Never', 'Никогда', 'Nekad'), withheld: true }],
                [x('Your name', 'Ваше имя', 'Jūsu vārds'), { text: x('Never', 'Никогда', 'Nekad'), withheld: true }],
                [x('The identifier of the agent', 'Идентификатор агента', 'Aģenta identifikators'), { text: x('Never', 'Никогда', 'Nekad'), withheld: true }],
              ],
            },
          ],
        },
      ],
      acts: { next: { text: next, kind: 'primary' }, back, cancel },
    }),
    method: () => ({
      title,
      lead: x('How does the installation of Atlas reach PactLatch?', 'Как установка Atlas связывается с PactLatch?', 'Kā Atlas instalācija sasniedz PactLatch?'),
      blocks: [
        steps(3),
        {
          kind: 'facts',
          rows: [
            [
              t.discloses,
              x(
                'Nothing leaves PactLatch. The installation receives a one-time challenge and learns nothing about you.',
                'Из PactLatch ничего не уходит. Установка получает одноразовый вызов и ничего о вас не узнаёт.',
                'No PactLatch nekas neaiziet. Instalācija saņem vienreizēju izaicinājumu un par jums neko neuzzina.',
              ),
            ],
          ],
        },
      ],
      acts: {
        browser: {
          text: x('In this browser', 'В этом браузере', 'Šajā pārlūkā'),
          kind: 'quiet',
          says: x('The agent runs on this device and proves its key here.', 'Агент работает на этом устройстве и подтверждает свой ключ здесь.', 'Aģents darbojas šajā ierīcē un pierāda savu atslēgu šeit.'),
        },
        headless: {
          text: x('With a code', 'По коду', 'Ar kodu'),
          kind: 'quiet',
          says: x(
            'For a server, a CLI or an SDK without a browser. This page gives you a code to hand to the installation.',
            'Для сервера, CLI или SDK без браузера. Эта страница даст код, который вы передадите установке.',
            'Serverim, CLI vai SDK bez pārlūka. Šī lapa dos kodu, ko nodosiet instalācijai.',
          ),
        },
        back: { text: t.back, kind: 'plain', says: x('Step 3 opens again. Your answers stay.', 'Снова откроется шаг 3. Ваши ответы сохраняются.', 'Atkal atveras 3. solis. Jūsu atbildes paliek.') },
        cancel: { text: t.cancel, kind: 'plain', says: x('The draft is removed. Nothing is created.', 'Черновик удаляется. Ничего не создаётся.', 'Melnraksts tiek dzēsts. Nekas netiek izveidots.') },
      },
    }),
    'instance-proof': () => ({
      title,
      lead: x('The installation is signing a one-time challenge with its own key.', 'Установка подписывает одноразовый вызов своим ключом.', 'Instalācija paraksta vienreizēju izaicinājumu ar savu atslēgu.'),
      blocks: [
        steps(4),
        {
          kind: 'facts',
          rows: [
            [t.installation, t.laptop],
            [x('Key it named when it opened', 'Ключ, который она назвала', 'Atslēga, ko tā nosauca'), { text: KEY.laptop, code: true, note: x('the challenge is made for this key only', 'вызов создан только для этого ключа', 'izaicinājums izveidots tikai šai atslēgai') }],
            [x('Challenge', 'Вызов', 'Izaicinājums'), x('Works once, for this installation and for PactLatch only', 'Действует один раз, только для этой установки и только для PactLatch', 'Der vienreiz, tikai šai instalācijai un tikai PactLatch')],
            [x('Waits until', 'Ждём до', 'Gaida līdz'), joined(locale, '14:15')],
            [
              t.discloses,
              x(
                'The installation sends PactLatch its public key and a signature. The private key stays on the device.',
                'Установка передаёт PactLatch открытый ключ и подпись. Закрытый ключ остаётся на устройстве.',
                'Instalācija nosūta PactLatch publisko atslēgu un parakstu. Privātā atslēga paliek ierīcē.',
              ),
            ],
          ],
        },
        { kind: 'busy', text: x('Waiting for the signature of the installation.', 'Ждём подпись установки.', 'Gaida instalācijas parakstu.'), rows: 1 },
      ],
      acts: { back, cancel },
      events: {
        proved: x('The installation proved its key', 'Установка подтвердила ключ', 'Instalācija pierādīja atslēgu'),
        mismatch: x('Another installation answered', 'Ответила другая установка', 'Atbildēja cita instalācija'),
        expired: x('No signature came by 14:15 EET', 'Подпись не пришла до 14:15 EET', 'Paraksts nepienāca līdz 14:15 EET'),
        'no-issuer': x('The issuer did not answer', 'Эмитент не ответил', 'Emitents neatbildēja'),
      },
    }),
    'headless-code': () => ({
      title,
      lead: x(
        'This page holds the code. Give it to the installation: it has no browser, so it answers with the code and its own key.',
        'Код находится на этой странице. Передайте его установке: браузера у неё нет, поэтому она отвечает кодом и своим ключом.',
        'Kods ir šajā lapā. Nododiet to instalācijai: tai nav pārlūka, tāpēc tā atbild ar kodu un savu atslēgu.',
      ),
      blocks: [
        steps(4),
        {
          kind: 'device',
          address: `${ISSUER}/device`,
          code: GIVEN,
          left: x('Valid until 14:15 EET today, 25 minutes from now', 'Действует до 14:15 EET сегодня, ещё 25 минут', 'Derīgs līdz 14:15 EET šodien, vēl 25 minūtes'),
          alt: x(
            'A QR code is never required. If you make one, it holds this address and this code and nothing else.',
            'QR-код никогда не обязателен. Если вы его делаете, в нём только этот адрес и этот код.',
            'QR kods nekad nav obligāts. Ja to veidojat, tajā ir tikai šī adrese un šis kods.',
          ),
          copy: t.copy,
        },
        {
          kind: 'facts',
          rows: [
            [
              x('What you do', 'Что делаете вы', 'Ko darāt jūs'),
              x('Type or paste the code where the installation asks for a registration code.', 'Введите или вставьте код там, где установка просит код регистрации.', 'Ievadiet vai ielīmējiet kodu tur, kur instalācija prasa reģistrācijas kodu.'),
            ],
            [
              x('What the installation does', 'Что делает установка', 'Ko dara instalācija'),
              x('It sends the code to the address above and signs a one-time challenge with its key.', 'Отправляет код по адресу выше и подписывает одноразовый вызов своим ключом.', 'Nosūta kodu uz augstāk norādīto adresi un ar savu atslēgu paraksta vienreizēju izaicinājumu.'),
            ],
            [
              t.discloses,
              x('The installation sends its public key and a signature. It learns nothing about you.', 'Установка передаёт открытый ключ и подпись. О вас она ничего не узнаёт.', 'Instalācija nosūta publisko atslēgu un parakstu. Par jums tā neko neuzzina.'),
            ],
          ],
        },
        { kind: 'head', text: x('What the installation prints (example)', 'Что печатает установка (пример)', 'Ko instalācija izdrukā (piemērs)') },
        {
          kind: 'term',
          command: `atlas enroll --code ${GIVEN}`,
          lines: [
            x(`Code sent to ${ISSUER}/device.`, `Код отправлен на ${ISSUER}/device.`, `Kods nosūtīts uz ${ISSUER}/device.`),
            x(`Challenge signed with the key ${KEY.laptop}.`, `Вызов подписан ключом ${KEY.laptop}.`, `Izaicinājums parakstīts ar atslēgu ${KEY.laptop}.`),
            x('Waiting for the owner to confirm in the workspace.', 'Ждём, пока владелец подтвердит в кабинете.', 'Gaida, līdz īpašnieks apstiprina kabinetā.'),
          ],
          exit: 0,
          means: x('The key is proved. Nothing is registered until you confirm here.', 'Ключ подтверждён. Пока вы не подтвердите здесь, ничего не зарегистрировано.', 'Atslēga ir pierādīta. Kamēr neapstiprināt šeit, nekas nav reģistrēts.'),
        },
      ],
      acts: { back, cancel },
      events: {
        confirmed: x('The installation proved its key', 'Установка подтвердила ключ', 'Instalācija pierādīja atslēgu'),
        expired: x('The code expired', 'Срок кода истёк', 'Koda termiņš beidzās'),
      },
    }),
    'owner-confirm': () => ({
      title: x('Confirm that Atlas is yours', 'Подтвердите, что Atlas ваш', 'Apstipriniet, ka Atlas ir jūsu'),
      lead: x(
        `The installation proved its key. That is not ownership: you confirm ownership here, signed in as ${PEOPLE.owner}.`,
        `Установка подтвердила ключ. Это ещё не владение: владение подтверждаете вы, войдя как ${PEOPLE.owner}.`,
        `Instalācija pierādīja atslēgu. Tās vēl nav īpašumtiesības: tās apstiprināt jūs, pierakstījies kā ${PEOPLE.owner}.`,
      ),
      blocks: [
        steps(5),
        {
          kind: 'facts',
          rows: [
            [t.cols.agent, agent.name],
            [t.installation, [t.laptop, { text: KEY.laptop, code: true }, { text: x('Key proved', 'Ключ подтверждён', 'Atslēga pierādīta'), tone: 'held' }]],
            [t.cols.publisher, [agent.publisher, { text: t.verified, tone: 'held' }]],
            version,
            [t.access, t.none],
            [
              t.discloses,
              x(
                'Nothing to any service. PactLatch records that you own Atlas, and the publisher is not told who you are.',
                'Сервисам — ничего. PactLatch записывает, что Atlas принадлежит вам, а издателю не сообщается, кто вы.',
                'Pakalpojumiem neko. PactLatch ieraksta, ka Atlas pieder jums, un izdevējam netiek paziņots, kas jūs esat.',
              ),
            ],
          ],
        },
      ],
      acts: {
        confirm: {
          text: x('Register Atlas to me', 'Оформить Atlas на меня', 'Reģistrēt Atlas uz mani'),
          says: x('Atlas is registered to you with this one installation. It still has no authority anywhere.', 'Atlas регистрируется на вас с этой одной установкой. Полномочий у него по-прежнему нет нигде.', 'Atlas tiek reģistrēts uz jums ar šo vienu instalāciju. Pilnvaru tam joprojām nav nekur.'),
        },
        decline: {
          text: x('Refuse', 'Отказаться', 'Atteikties'),
          says: x('No agent is created. The request is closed and stays in your history.', 'Агент не создаётся. Заявка закрывается и остаётся в вашей истории.', 'Aģents netiek izveidots. Pieteikums tiek slēgts un paliek jūsu vēsturē.'),
        },
        back: {
          text: t.back,
          kind: 'plain',
          says: x('The proof of Laptop is dropped, and you choose the method again.', 'Подтверждение ноутбука отбрасывается, и вы выбираете способ заново.', 'Klēpjdatora pierādījums tiek atmests, un jūs izvēlaties veidu vēlreiz.'),
        },
      },
    }),
    created: () => ({
      title: x('Atlas is registered', 'Atlas зарегистрирован', 'Atlas ir reģistrēts'),
      lead: x(
        'An identity is created. Atlas has no authority yet: access begins when you choose a service and agree to what it asks.',
        'Создана идентичность. Полномочий у Atlas пока нет: доступ появится, когда вы выберете сервис и согласитесь с тем, что он просит.',
        'Ir izveidota identitāte. Pilnvaru Atlas vēl nav: piekļuve sākas, kad izvēlaties pakalpojumu un piekrītat tā prasītajam.',
      ),
      marks: [
        [t.ownership, { text: t.byYou, tone: 'held' }],
        [t.installation, { text: x('Laptop, active', 'Ноутбук, активен', 'Klēpjdators, aktīvs'), tone: 'lit' }],
        [t.cols.publisher, { text: t.verified, tone: 'held' }],
        [x(`Version ${FIRST}`, `Версия ${FIRST}`, `Versija ${FIRST}`), { text: t.notVerified, tone: 'open' }],
        [t.access, { text: t.none, tone: 'open' }],
      ],
      blocks: [],
      acts: { 'choose-service': { text: t.choose, kind: 'primary' }, open: t.open, agents: t.toAgents },
      events: { repeated: x('The same request arrives again', 'Тот же запрос приходит ещё раз', 'Tas pats pieprasījums pienāk vēlreiz') },
    }),
    repeated: () => ({
      title: x('Already registered', 'Уже зарегистрирован', 'Jau reģistrēts'),
      lead: x('This request arrived twice. The first result stands, and nothing was created a second time.', 'Этот запрос пришёл дважды. Действует первый результат, второй раз ничего не создано.', 'Šis pieprasījums pienāca divreiz. Spēkā ir pirmais rezultāts, otrreiz nekas netika izveidots.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Request key', 'Ключ запроса', 'Pieprasījuma atslēga'), { text: 'idem_5q2c8r', code: true }],
            [x('First result', 'Первый результат', 'Pirmais rezultāts'), [agent.name, { text: agent.id, code: true }, joined(locale, '13:52')]],
            [
              x('The same key with other content', 'Тот же ключ с другим содержимым', 'Tā pati atslēga ar citu saturu'),
              x('Would be refused as a conflict. It has not happened.', 'Был бы отклонён как конфликт. Такого не было.', 'Tiktu noraidīts kā konflikts. Tā nav noticis.'),
            ],
          ],
        },
      ],
      acts: { open: t.open },
    }),
    expired: () => ({
      title: x('The request expired', 'Срок заявки истёк', 'Pieteikuma termiņš beidzās'),
      lead: x(
        'The one-time challenge no longer works, and no agent was created. The request stays in your history.',
        'Одноразовый вызов больше не действует, агент не создан. Заявка остаётся в вашей истории.',
        'Vienreizējais izaicinājums vairs nedarbojas, un aģents nav izveidots. Pieteikums paliek jūsu vēsturē.',
      ),
      blocks: [{ kind: 'facts', rows: [[x('Expired', 'Истёк', 'Beidzās'), joined(locale, '14:15')]] }],
      acts: { restart, agents: { text: t.toAgents, kind: 'quiet' } },
    }),
    'two-devices': () => ({
      title,
      top: [
        {
          kind: 'notice',
          title: x('Also open on your phone', 'Открыто и на вашем телефоне', 'Atvērts arī jūsu tālrunī'),
          text: x('Both devices show the same saved step. The first confirmation decides; the other device then shows that result.', 'Оба устройства показывают один сохранённый шаг. Решает первое подтверждение; второе устройство покажет этот результат.', 'Abas ierīces rāda vienu saglabāto soli. Izšķir pirmais apstiprinājums; otra ierīce pēc tam rāda šo rezultātu.'),
        },
      ],
      blocks: [steps(5), { kind: 'facts', rows: [[x('Saved step', 'Сохранённый шаг', 'Saglabātais solis'), x('Confirmation', 'Подтверждение', 'Apstiprinājums')], [x('Saved', 'Сохранено', 'Saglabāts'), joined(locale, '13:50')]] }],
      acts: { continue: x('Continue here', 'Продолжить здесь', 'Turpināt šeit') },
    }),
    'issuer-unavailable': () => ({
      title,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('The issuer does not answer', 'Эмитент не отвечает', 'Emitents neatbild'),
          text: x(
            'Atlas is not registered yet. Whether the issuer made an identity is not known. A retry carries the same request key, so nothing is issued twice.',
            'Atlas ещё не зарегистрирован. Выпустил ли эмитент идентичность, неизвестно. Повтор идёт с тем же ключом запроса, поэтому дважды ничего не выпускается.',
            'Atlas vēl nav reģistrēts. Nav zināms, vai emitents izdeva identitāti. Atkārtojums notiek ar to pašu pieprasījuma atslēgu, tāpēc divreiz nekas netiek izdots.',
          ),
        },
      ],
      blocks: [
        steps(4),
        {
          kind: 'facts',
          rows: [
            [x('Issuer', 'Эмитент', 'Emitents'), [{ text: ISSUER, code: true }, x('It issues the identity of your personal agents.', 'Он выпускает идентичность ваших личных агентов.', 'Tas izdod jūsu personīgo aģentu identitāti.')]],
            [x('Last attempt', 'Последняя попытка', 'Pēdējais mēģinājums'), joined(locale, '13:51')],
            [x('Saved', 'Сохранено', 'Saglabāts'), x('Owner, details, privacy, method', 'Владелец, сведения, приватность, способ', 'Īpašnieks, ziņas, privātums, veids')],
          ],
        },
      ],
      acts: { retry: x('Retry', 'Повторить', 'Mēģināt vēlreiz'), back },
    }),
    'instance-mismatch': () => ({
      title,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Another installation answered', 'Ответила другая установка', 'Atbildēja cita instalācija'),
          text: x('The challenge was made for the key Laptop named, and another key signed it. No agent was created.', 'Вызов был создан для ключа, который назвал ноутбук, а подписан другим ключом. Агент не создан.', 'Izaicinājums bija izveidots atslēgai, ko nosauca klēpjdators, bet to parakstīja cita atslēga. Aģents nav izveidots.'),
        },
      ],
      blocks: [steps(4), { kind: 'facts', rows: [[x('Expected key', 'Ожидался ключ', 'Gaidītā atslēga'), { text: KEY.laptop, code: true }], [x('Key that answered', 'Ответил ключ', 'Atbildējusī atslēga'), { text: KEY.server, code: true }]] }],
      acts: { restart: x('Choose the method again', 'Выбрать способ заново', 'Izvēlēties veidu vēlreiz'), cancel },
    }),
    declined: () => ({
      title: x('You refused the registration', 'Вы отказались от регистрации', 'Jūs atteicāties no reģistrācijas'),
      lead: x('No agent was created and nothing received any rights. The closed request stays in your history.', 'Агент не создан, прав никто не получил. Закрытая заявка остаётся в вашей истории.', 'Aģents nav izveidots, un neviens nav saņēmis tiesības. Slēgtais pieteikums paliek jūsu vēsturē.'),
      blocks: [],
      acts: { restart: x('Start a new registration', 'Начать новую регистрацию', 'Sākt jaunu reģistrāciju'), agents: { text: t.toAgents, kind: 'quiet' } },
    }),
    resume: () => ({
      title,
      top: [
        {
          kind: 'notice',
          title: x('Three steps were saved', 'Сохранено три шага', 'Saglabāti trīs soļi'),
          text: x(`The connection was lost on ${joined(locale, '13:46')}. Nothing has to be entered again.`, `Соединение пропало ${joined(locale, '13:46')}. Заново ничего вводить не нужно.`, `Savienojums pazuda ${joined(locale, '13:46')}. Nekas nav jāievada vēlreiz.`),
        },
      ],
      blocks: [steps(3)],
      acts: { continue: { text: x('Continue with step 4', 'Продолжить с шага 4', 'Turpināt ar 4. soli'), kind: 'primary' }, cancel },
    }),
    // The second action of an empty registry: the installation already runs and states its own name, publisher and version.
    'connect-existing': () => ({
      title: x('Connect an existing installation', 'Подключение существующей установки', 'Esošas instalācijas pievienošana'),
      lead: x(
        'An installation that already runs states its own name, publisher and version, so steps 1 to 3 are skipped. It starts a request and prints a code.',
        'Работающая установка сама называет своё имя, издателя и версию, поэтому шаги 1–3 пропускаются. Она создаёт заявку и печатает код.',
        'Strādājoša instalācija pati nosauc savu nosaukumu, izdevēju un versiju, tāpēc 1.–3. solis tiek izlaists. Tā izveido pieteikumu un izdrukā kodu.',
      ),
      blocks: [
        {
          kind: 'steps',
          label: x('Steps to connect an installation', 'Шаги подключения установки', 'Instalācijas pievienošanas soļi'),
          items: [t.code, x('Review', 'Проверка', 'Pārskats'), x('Confirmation', 'Подтверждение', 'Apstiprinājums')],
          at: 0,
        },
        {
          kind: 'form',
          action: w.to('open-request'),
          submit: x('Open the request', 'Открыть заявку', 'Atvērt pieteikumu'),
          note: x(
            'This step discloses nothing. The installation learns only whether its request was confirmed, refused or expired.',
            'Этот шаг ничего не раскрывает. Установка узнаёт только, подтверждена её заявка, отклонена или истекла.',
            'Šis solis neko neatklāj. Instalācija uzzina tikai to, vai tās pieteikums ir apstiprināts, noraidīts vai beidzies.',
          ),
          fields: [
            {
              name: 'code',
              label: x('Code the installation printed', 'Код, который напечатала установка', 'Kods, ko izdrukāja instalācija'),
              code: true,
              required: true,
              hint: x('Eight characters in two groups. It works once, for 30 minutes.', 'Восемь знаков в двух группах. Действует один раз, 30 минут.', 'Astoņas zīmes divās grupās. Der vienreiz, 30 minūtes.'),
            },
          ],
        },
        { kind: 'head', text: x('What the installation prints (example)', 'Что печатает установка (пример)', 'Ko instalācija izdrukā (piemērs)') },
        printed(locale),
      ],
      acts: { cancel: { text: t.toAgents, kind: 'quiet' } },
      events: { 'unknown-code': x('The code is not valid', 'Код недействителен', 'Kods nav derīgs') },
    }),
  };
  return states[state]?.();
};

const claim: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const until = joined(locale, '14:15');
  const anew = x('Start a new request', 'Создать новую заявку', 'Izveidot jaunu pieteikumu');
  // What the installation itself is shown: it has no owner yet, so there is no workspace around it.
  const closed = (title: string, lead: string, command: string, line: string, means: string, exit: number): AppSpec => ({
    surface: 'gate',
    title,
    lead,
    blocks: [
      { kind: 'facts', rows: [[t.code, [{ text: CODE, code: true }, x('No longer works', 'Больше не действует', 'Vairs nedarbojas')]]] },
      { kind: 'head', text: t.example },
      { kind: 'term', command, lines: [{ text: line, mark: exit ? 'alert' : 'muted' }, x('To start a new request: atlas enroll', 'Новая заявка: atlas enroll', 'Jauns pieteikums: atlas enroll')], exit, means },
    ],
    acts: { restart: { text: anew, kind: 'quiet' } },
  });
  const marks = (installation: string): [string, Cell][] => [
    [t.ownership, { text: t.byYou, tone: 'held' }],
    [t.installation, { text: installation, tone: 'lit' }],
    [t.cols.publisher, { text: t.verified, tone: 'held' }],
    [x(`Version ${FIRST}`, `Версия ${FIRST}`, `Versija ${FIRST}`), { text: t.notVerified, tone: 'open' }],
    [t.access, { text: t.none, tone: 'open' }],
  ];
  const stated = x('as the installation states it', 'как заявляет установка', 'kā norāda instalācija');
  const states: Record<string, () => AppSpec> = {
    waiting: () => ({
      surface: 'gate',
      title: x('Waiting for an owner', 'Ждём владельца', 'Gaida īpašnieku'),
      lead: x('This installation asked to be registered. It has no rights until an owner confirms it.', 'Эта установка попросила регистрацию. Пока владелец её не подтвердит, прав у неё нет.', 'Šī instalācija lūdza reģistrāciju. Kamēr īpašnieks to neapstiprina, tai nav tiesību.'),
      blocks: [
        { kind: 'head', text: t.example },
        printed(locale),
        { kind: 'head', text: x('On a screen', 'На экране', 'Ekrānā') },
        {
          kind: 'device',
          address: `${ISSUER}/agents/claim`,
          code: CODE,
          left: x('Valid until 14:15 EET today', 'Действует до 14:15 EET сегодня', 'Derīgs līdz 14:15 EET šodien'),
          alt: x('Give the owner this address and this code. No QR code is needed.', 'Передайте владельцу этот адрес и этот код. QR-код не нужен.', 'Nododiet īpašniekam šo adresi un šo kodu. QR kods nav vajadzīgs.'),
          copy: t.copy,
        },
        { kind: 'facts', rows: [[x('State', 'Состояние', 'Stāvoklis'), { text: x('Waiting for the owner', 'Ждёт владельца', 'Gaida īpašnieku'), tone: 'open' }], [x('Removed if nobody confirms', 'Удаляется, если никто не подтвердит', 'Tiek dzēsts, ja neviens neapstiprina'), until]] },
      ],
      acts: { cancel: { text: x('Cancel the request', 'Отменить заявку', 'Atcelt pieteikumu'), kind: 'quiet' } },
      events: { expired: x('Nobody confirmed by 14:15 EET', 'До 14:15 EET никто не подтвердил', 'Līdz 14:15 EET neviens neapstiprināja') },
    }),
    review: () => ({
      title: x('An installation says it is yours', 'Установка называет вас владельцем', 'Instalācija jūs sauc par īpašnieku'),
      lead: x('You opened this with a one-time code. Confirm only if you started this installation yourself.', 'Вы открыли это по одноразовому коду. Подтверждайте, только если сами запустили эту установку.', 'Jūs to atvērāt ar vienreizēju kodu. Apstipriniet tikai tad, ja pats palaidāt šo instalāciju.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Name, as the installation states it', 'Имя, как заявляет установка', 'Nosaukums, kā norāda instalācija'), agent.name],
            [x('Purpose, as the installation states it', 'Назначение, как заявляет установка', 'Mērķis, kā norāda instalācija'), t.purpose],
            [t.installation, [t.laptop, { text: KEY.laptop, code: true }, { text: x('Key proved', 'Ключ подтверждён', 'Atslēga pierādīta'), tone: 'held' }]],
            [t.cols.publisher, [agent.publisher, { text: t.verified, tone: 'held' }]],
            [t.version, [`${FIRST}, ${stated}`, { text: t.notVerified, tone: 'open' }]],
            [x('Started', 'Начата', 'Sākts'), joined(locale, '13:45')],
            [x('Expires', 'Истекает', 'Beidzas'), until],
            [x('Confirming creates', 'Подтверждение создаёт', 'Apstiprinot tiek izveidots'), x('One agent, Atlas, with this installation', 'Одного агента Atlas с этой установкой', 'Viens aģents Atlas ar šo instalāciju')],
            [t.access, t.none],
          ],
        },
      ],
      acts: {
        claim: {
          text: x('Register Atlas to me', 'Оформить Atlas на меня', 'Reģistrēt Atlas uz mani'),
          says: x('Atlas is registered to you, the same way as through the wizard. No service gets access.', 'Atlas регистрируется на вас так же, как через мастер. Доступа не получает ни один сервис.', 'Atlas tiek reģistrēts uz jums tāpat kā ar vedni. Neviens pakalpojums neiegūst piekļuvi.'),
        },
        decline: {
          text: x('Refuse: not mine', 'Отказаться: не моя', 'Atteikties: nav mana'),
          says: x('No agent is created. The installation learns only that the request was refused.', 'Агент не создаётся. Установка узнаёт только то, что заявка отклонена.', 'Aģents netiek izveidots. Instalācija uzzina tikai to, ka pieteikums ir noraidīts.'),
        },
        later: {
          text: x('Decide later', 'Решить позже', 'Izlemt vēlāk'),
          kind: 'plain',
          says: x('The request waits in your list of agents until 14:15 EET.', 'Заявка ждёт в списке агентов до 14:15 EET.', 'Pieteikums gaida jūsu aģentu sarakstā līdz 14:15 EET.'),
        },
      },
    }),
    // The decision keeps its two buttons and what follows from each: the page only came back, or cannot send yet.
    stale: () => again(d09['D09-CLAIM'], 'stale', locale, w, states.review()),
    offline: () => again(d09['D09-CLAIM'], 'offline', locale, w, states.review()),
    reopen: () => again(d09['D09-CLAIM'], 'reopen', locale, w, states.review()),
    claimed: () => ({
      title: x('Atlas is registered', 'Atlas зарегистрирован', 'Atlas ir reģistrēts'),
      lead: x(
        'This is the same record the wizard creates. An identity exists, and Atlas has no authority yet: the claim gave no access to any service.',
        'Это та же запись, что создаёт мастер. Идентичность есть, а полномочий у Atlas пока нет: заявка не дала доступа ни к одному сервису.',
        'Tas ir tāds pats ieraksts, kādu izveido vednis. Identitāte ir, bet pilnvaru Atlas vēl nav: pieteikums nedeva piekļuvi nevienam pakalpojumam.',
      ),
      marks: marks(x('Laptop, active', 'Ноутбук, активен', 'Klēpjdators, aktīvs')),
      blocks: [],
      acts: { 'choose-service': { text: t.choose, kind: 'primary' }, open: t.open },
    }),
    declined: () => ({
      title: x('You refused the request', 'Вы отказались от заявки', 'Jūs atteicāties no pieteikuma'),
      lead: x(
        'No agent was created and the installation received no rights. It was told only that the request was refused.',
        'Агент не создан, прав установка не получила. Ей сообщено только, что заявка отклонена.',
        'Aģents nav izveidots, un instalācija nav saņēmusi tiesības. Tai paziņots tikai tas, ka pieteikums ir noraidīts.',
      ),
      blocks: [{ kind: 'facts', rows: [[t.installation, [t.laptop, { text: KEY.laptop, code: true }]], [x('Refused', 'Отклонена', 'Noraidīts'), joined(locale, '13:52')]] }],
      acts: { agents: { text: t.toAgents, kind: 'quiet' } },
    }),
    cancelled: () =>
      closed(
        x('The request was canceled', 'Заявка отменена', 'Pieteikums atcelts'),
        x('The installation canceled it. Nothing was registered.', 'Её отменила установка. Ничего не зарегистрировано.', 'To atcēla instalācija. Nekas nav reģistrēts.'),
        'atlas enroll --cancel',
        x('The request was canceled. The code no longer works.', 'Заявка отменена. Код больше не действует.', 'Pieteikums ir atcelts. Kods vairs nedarbojas.'),
        x('Canceled. Nothing was registered.', 'Отменено. Ничего не зарегистрировано.', 'Atcelts. Nekas nav reģistrēts.'),
        0,
      ),
    expired: () =>
      closed(
        x('The request expired', 'Срок заявки истёк', 'Pieteikuma termiņš beidzās'),
        x('Nobody confirmed it in 30 minutes, so it was removed. Nothing was registered.', 'За 30 минут её никто не подтвердил, и она удалена. Ничего не зарегистрировано.', '30 minūtēs to neviens neapstiprināja, tāpēc tas ir dzēsts. Nekas nav reģistrēts.'),
        'atlas enroll --status',
        x('The request expired at 14:15 EET and was removed.', 'Заявка истекла в 14:15 EET и удалена.', 'Pieteikums beidzās 14:15 EET un ir dzēsts.'),
        x('The status was read. No request is open.', 'Состояние прочитано. Открытой заявки нет.', 'Stāvoklis nolasīts. Atvērta pieteikuma nav.'),
        0,
      ),
    'code-used': () => ({
      surface: 'gate',
      title: x('This code cannot be used', 'Этот код использовать нельзя', 'Šo kodu nevar izmantot'),
      lead: x('It was used already, it expired, or it belongs to another request. Nothing about that request is shown.', 'Он уже использован, истёк либо относится к другой заявке. О той заявке ничего не показано.', 'Tas jau ir izmantots, beidzies vai pieder citam pieteikumam. Par to pieteikumu nekas netiek rādīts.'),
      blocks: [
        {
          kind: 'facts',
          rows: [[x('What to do', 'Что делать', 'Ko darīt'), x('Start a new request on the installation. It prints a new code.', 'Создайте новую заявку на установке. Она напечатает новый код.', 'Izveidojiet instalācijā jaunu pieteikumu. Tā izdrukās jaunu kodu.')]],
        },
      ],
      acts: { another: { text: x('Enter another code', 'Ввести другой код', 'Ievadīt citu kodu'), kind: 'quiet' } },
    }),
    quota: () => ({
      surface: 'gate',
      title: x('Too many requests', 'Слишком много заявок', 'Pārāk daudz pieteikumu'),
      lead: x('Nothing was created. A new request can be started after the time below.', 'Ничего не создано. Новую заявку можно создать после указанного времени.', 'Nekas nav izveidots. Jaunu pieteikumu var izveidot pēc norādītā laika.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Limit', 'Предел', 'Robeža'), x('5 requests without an owner per hour from one address', '5 заявок без владельца в час с одного адреса', '5 pieteikumi bez īpašnieka stundā no vienas adreses')],
            [x('Why', 'Почему', 'Kāpēc'), x('A request without an owner costs nothing to send, so their number is limited.', 'Заявку без владельца можно отправить бесплатно, поэтому их число ограничено.', 'Pieteikumu bez īpašnieka var nosūtīt bez maksas, tāpēc to skaits ir ierobežots.')],
            [x('Try again', 'Повторить можно', 'Mēģināt vēlreiz'), x('after 3 Nov 2026, 14:50 EET', 'после 3 ноября 2026, 14:50 EET', 'pēc 2026. gada 3. novembra, 14:50 EET')],
          ],
        },
        { kind: 'head', text: t.example },
        {
          kind: 'term',
          command: 'atlas enroll',
          lines: [
            { text: x('Too many requests without an owner from this address: 5 per hour.', 'Слишком много заявок без владельца с этого адреса: 5 в час.', 'Pārāk daudz pieteikumu bez īpašnieka no šīs adreses: 5 stundā.'), mark: 'alert' },
            x('Nothing was created. Try again after 14:50 EET.', 'Ничего не создано. Повторите после 14:50 EET.', 'Nekas nav izveidots. Mēģiniet vēlreiz pēc 14:50 EET.'),
          ],
          exit: 5,
          means: x('Refused for now. Nothing was created.', 'Пока отказано. Ничего не создано.', 'Pagaidām atteikts. Nekas nav izveidots.'),
        },
      ],
      acts: { restart: { text: anew, kind: 'quiet', off: x('Available after 14:50 EET', 'Доступно после 14:50 EET', 'Pieejams pēc 14:50 EET') } },
    }),
  };
  return states[state]?.();
};

const bulk: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const s = shared(locale);
  const title = x('Import agents', 'Импорт агентов', 'Aģentu imports');
  // The import belongs to the organization: an administrator runs it, in the frame of the organization.
  // Mara Lind is that administrator. The second row is an agent the organization already has: the import leaves it as it is.
  const frame: Frame = { org: ORG.name, env: 'test', user: PEOPLE.curator };
  const names = ['Tally', 'Courier', 'Pilot', 'Beacon'];
  const head = (last: string) => [x('Row', 'Строка', 'Rinda'), t.cols.agent, t.installation, t.cols.publisher, x('Access', 'Доступ', 'Piekļuve'), last];
  const notProved: Cell = { text: x('Key not proved yet', 'Ключ ещё не подтверждён', 'Atslēga vēl nav pierādīta'), tone: 'open' };
  const waits: Cell = { text: x('Waits for proof', 'Ждёт подтверждения ключа', 'Gaida atslēgas pierādījumu'), tone: 'open' };
  const kept = x('Not changed', 'Не меняется', 'Netiek mainīts');
  const checked = (): Cell => (state === 'partial' ? { text: s.partial.missing, tone: 'open' } : { text: t.verified, tone: 'held', note: ORG.domain });
  const table = (caption: string, last: string, rows: [installation: Cell, publisher: Cell, access: string, result: Cell][]): Block => ({
    kind: 'table',
    caption,
    head: head(last),
    rows: rows.map(([installation, publisher, access, result], n) => ({ cells: [String(n + 1), names[n], installation, publisher, access, result] })),
  });
  const FILE = 'fernhill-agents.json';
  const file: Cell = { text: FILE, code: true };
  const created: Cell = { text: x('Record created, not active', 'Запись создана, не активна', 'Ieraksts izveidots, nav aktīvs'), tone: 'open' };
  const skipped: Cell = { text: x('Skipped, identical', 'Пропущен, идентичен', 'Izlaists, identisks'), tone: 'over' };
  const manifest: Field = {
    name: 'manifest',
    label: x('Manifest', 'Манифест', 'Manifests'),
    type: 'file',
    required: true,
    hint: x('JSON or YAML, up to 200 rows. Each row names an agent, its installation and its public key.', 'JSON или YAML, до 200 строк. В каждой строке — агент, его установка и открытый ключ.', 'JSON vai YAML, līdz 200 rindām. Katrā rindā ir aģents, tā instalācija un publiskā atslēga.'),
  };
  const preview = x('Preview the rows', 'Показать строки', 'Priekšskatīt rindas');
  const toAgents = { text: x('Open service agents', 'Открыть служебных агентов', 'Atvērt dienesta aģentus'), kind: 'quiet' as const };
  const create = x('Create 3 records', 'Создать 3 записи', 'Izveidot 3 ierakstus');
  const another = x('Choose another file', 'Выбрать другой файл', 'Izvēlēties citu failu');
  const where = x(
    'A new record is in the list at once and cannot act until its key is proved.',
    'Новая запись сразу появляется в списке, но не может действовать, пока ключ не подтверждён.',
    'Jaunais ieraksts uzreiz ir sarakstā, bet nevar rīkoties, līdz atslēga ir pierādīta.',
  );
  const states: Record<string, () => AppSpec> = {
    stale: () => again(d09['D09-IMPORT'], 'stale', locale, w, states.preview()),
    offline: () => again(d09['D09-IMPORT'], 'offline', locale, w, states.preview()),
    // Records are created on the strength of the publisher checks: without them the start is switched off, and another file can still be chosen.
    partial: () => {
      const base = states.preview();
      const part = d09['D09-IMPORT'].part![{ en: 0, ru: 1, lv: 2 }[locale]];
      return {
        ...base,
        top: [{ kind: 'notice', alert: true, title: s.partial.title, text: s.partial.text.replace('{part}', part.replace(/^The /, 'the ')), action: w.link('retry-part', s.acts['retry-part'], 'quiet'), button: true }],
        acts: { ...base.acts, run: { text: create, kind: 'primary', off: x('Needs the publisher checks', 'Нужны проверки издателей', 'Vajadzīgas izdevēju pārbaudes') } },
      };
    },
    upload: () => ({
      title,
      frame,
      lead: x(
        `Register several agents of ${ORG.name} from one manifest. Nothing is registered at this step.`,
        `Зарегистрируйте несколько агентов ${ORG.name} по одному манифесту. На этом шаге ничего не регистрируется.`,
        `Reģistrējiet vairākus ${ORG.name} aģentus no viena manifesta. Šajā solī nekas netiek reģistrēts.`,
      ),
      blocks: [{ kind: 'form', action: w.to('preview'), submit: preview, fields: [manifest] }],
      acts: { agents: toAgents },
      events: { 'not-sent': t.unsent },
    }),
    'not-sent': () => ({
      title,
      frame,
      top: [
        {
          kind: 'notice',
          alert: true,
          ...noAnswer(locale),
        },
      ],
      blocks: [
        { kind: 'form', action: w.to('preview'), submit: x('Send the manifest again', 'Отправить манифест ещё раз', 'Nosūtīt manifestu vēlreiz'), fields: [{ ...manifest, value: `${FILE}, 12 KB` }] },
        { kind: 'facts', rows: [[s.error.trace, { text: trace(w.pair), code: true }]] },
      ],
      acts: { agents: toAgents },
    }),
    preview: () => ({
      title,
      frame,
      lead: x(
        'Check every row. Nothing is created until you start, and a created record gives no access.',
        'Проверьте каждую строку. До запуска ничего не создаётся, а созданная запись не даёт доступа.',
        'Pārbaudiet katru rindu. Līdz palaišanai nekas netiek izveidots, un izveidots ieraksts nedod piekļuvi.',
      ),
      blocks: [
        { kind: 'facts', rows: [[x('File', 'Файл', 'Fails'), file], [x('Owner of the new agents', 'Владелец новых агентов', 'Jauno aģentu īpašnieks'), ORG.name], [x('Curator', 'Куратор', 'Kurators'), PEOPLE.curator], [x('Publisher checks', 'Проверка издателей', 'Izdevēju pārbaude'), x('Answered inside your own network. In local mode nothing is asked outside.', 'Отвечает ваша собственная сеть. В локальном режиме наружу ничего не запрашивается.', 'Atbild jūsu pašu tīkls. Lokālajā režīmā uz āru nekas netiek jautāts.')]] },
        table(x('4 rows, nothing created yet', '4 строки, пока ничего не создано', '4 rindas, vēl nekas nav izveidots'), x('If you start', 'Если запустить', 'Ja palaidīsiet'), [
          [notProved, checked(), t.none, x('A record will be created', 'Будет создана запись', 'Tiks izveidots ieraksts')],
          [kept, checked(), kept, x('Already exists, will be skipped', 'Уже есть, будет пропущен', 'Jau pastāv, tiks izlaists')],
          [notProved, checked(), t.none, x('A record will be created', 'Будет создана запись', 'Tiks izveidots ieraksts')],
          [notProved, checked(), t.none, x('A record will be created', 'Будет создана запись', 'Tiks izveidots ieraksts')],
        ]),
      ],
      acts: { run: { text: create, kind: 'primary' }, choose: { text: another, kind: 'quiet' } },
    }),
    running: () => ({
      title,
      frame,
      lead: x('Each row has its own state. A finished row is never run again.', 'У каждой строки своё состояние. Завершённая строка повторно не выполняется.', 'Katrai rindai ir savs stāvoklis. Pabeigta rinda netiek izpildīta atkārtoti.'),
      blocks: [
        table(x('2 of 4 rows finished', 'Завершено 2 строки из 4', 'Pabeigtas 2 no 4 rindām'), x('State', 'Состояние', 'Stāvoklis'), [
          [waits, checked(), t.none, created],
          [kept, checked(), kept, skipped],
          [notProved, checked(), t.none, { text: x('Running', 'Выполняется', 'Izpildās'), tone: 'lit' }],
          [notProved, checked(), t.none, { text: x('Waiting', 'Ожидает', 'Gaida'), tone: 'open' }],
        ]),
      ],
      events: { done: x('Every row finished', 'Все строки завершены', 'Visas rindas pabeigtas') },
    }),
    report: () => ({
      title,
      frame,
      lead: x(
        `2 records created, 1 row skipped, 1 failed. No new agent has access. ${where}`,
        `Создано 2 записи, 1 строка пропущена, 1 с ошибкой. Доступа нет ни у одного нового агента. ${where}`,
        `Izveidoti 2 ieraksti, 1 rinda izlaista, 1 neizdevās. Piekļuves nav nevienam jaunajam aģentam. ${where}`,
      ),
      blocks: [
        table(x('Report for 4 rows', 'Отчёт по 4 строкам', 'Pārskats par 4 rindām'), x('Result', 'Результат', 'Rezultāts'), [
          [waits, checked(), t.none, created],
          [kept, checked(), kept, skipped],
          [waits, checked(), t.none, created],
          [
            x('Not created', 'Не создана', 'Nav izveidota'),
            checked(),
            t.none,
            { text: x('Failed', 'Ошибка', 'Neizdevās'), tone: 'alert', note: x('another change held the agent list; nothing was created', 'список агентов был занят другим изменением; ничего не создано', 'aģentu sarakstu aizņēma cita maiņa; nekas nav izveidots') },
          ],
        ]),
      ],
      acts: { 'retry-unfinished': x('Retry 1 row', 'Повторить 1 строку', 'Atkārtot 1 rindu'), agents: toAgents },
    }),
    retrying: () => ({
      title,
      frame,
      lead: x('Only the failed row runs again. The three finished rows stay as they are.', 'Повторно выполняется только строка с ошибкой. Три завершённые строки остаются как есть.', 'Atkārtoti izpildās tikai neizdevusies rinda. Trīs pabeigtās rindas paliek, kā ir.'),
      blocks: [
        table(x('3 of 4 rows finished', 'Завершено 3 строки из 4', 'Pabeigtas 3 no 4 rindām'), x('State', 'Состояние', 'Stāvoklis'), [
          [waits, checked(), t.none, created],
          [kept, checked(), kept, skipped],
          [waits, checked(), t.none, created],
          [notProved, checked(), t.none, { text: x('Running', 'Выполняется', 'Izpildās'), tone: 'lit' }],
        ]),
      ],
      events: { done: x('The row finished', 'Строка завершена', 'Rinda pabeigta') },
    }),
    'report-complete': () => ({
      title,
      frame,
      lead: x(
        `3 records created, 1 row skipped, none failed. No new agent has access. ${where}`,
        `Создано 3 записи, 1 строка пропущена, ошибок нет. Доступа нет ни у одного нового агента. ${where}`,
        `Izveidoti 3 ieraksti, 1 rinda izlaista, kļūdu nav. Piekļuves nav nevienam jaunajam aģentam. ${where}`,
      ),
      blocks: [
        table(x('Report for 4 rows', 'Отчёт по 4 строкам', 'Pārskats par 4 rindām'), x('Result', 'Результат', 'Rezultāts'), [
          [waits, checked(), t.none, created],
          [kept, checked(), kept, skipped],
          [waits, checked(), t.none, created],
          [waits, checked(), t.none, created],
        ]),
      ],
      acts: { agents: toAgents },
    }),
    invalid: () => ({
      title,
      frame,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('The manifest does not match the schema', 'Манифест не соответствует схеме', 'Manifests neatbilst shēmai'),
          text: x('Nothing was created. Correct the row below and choose the file again.', 'Ничего не создано. Исправьте строку ниже и выберите файл заново.', 'Nekas nav izveidots. Izlabojiet zemāk norādīto rindu un izvēlieties failu vēlreiz.'),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('File', 'Файл', 'Fails'), file],
            [x('Row', 'Строка', 'Rinda'), '3'],
            [x('Field', 'Поле', 'Lauks'), { text: 'installation.public_key', code: true }],
            [x('Problem', 'Проблема', 'Problēma'), x('Missing. Every row needs the public key of its installation.', 'Отсутствует. В каждой строке нужен открытый ключ установки.', 'Trūkst. Katrā rindā vajadzīga instalācijas publiskā atslēga.')],
          ],
        },
      ],
      acts: { choose: another },
    }),
  };
  return states[state]?.();
};

const recovery: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const s = shared(locale);
  const crumb = agent.name;
  const title = x('Recover Atlas', 'Восстановление Atlas', 'Atlas atkopšana');
  const lead = x('Choose the installation you lost. If every key or the issuer is lost, use the ways under the form.', 'Выберите потерянную установку. Если потеряны все ключи или эмитент, используйте действия под формой.', 'Izvēlieties zaudēto instalāciju. Ja zaudētas visas atslēgas vai emitents, izmantojiet darbības zem veidlapas.');
  const toAtlas = { text: x('Back to Atlas', 'Назад к Atlas', 'Atpakaļ pie Atlas'), kind: 'quiet' as const };
  const keyOf = x('Key of Server', 'Ключ сервера', 'Servera atslēga');
  // Three statements that are never merged: what PactLatch stopped, what each service confirmed, what had already left.
  const revoked: Cell = { text: x('Revoked at PactLatch for good', 'Отозван в PactLatch навсегда', 'Atsaukta PactLatch uz visiem laikiem'), tone: 'over', note: day(locale, '12:00') };
  const three = SITE_IDS.map((id) => SITES[id].name).join(', ');
  const sent: [string, Cell] = [x('Already sent', 'Уже отправлено', 'Jau nosūtīts'), x('Nothing: Server was paused before it was lost', 'Ничего: сервер был приостановлен ещё до потери', 'Nekas: serveris bija apturēts jau pirms zaudēšanas')];
  const none = x('Nothing to confirm: it holds no account of Atlas', 'Подтверждать нечего: учётной записи Atlas там нет', 'Nav ko apstiprināt: Atlas konta tur nav');
  const notYet: Cell = { text: x('Not yet: may still accept the old key', 'Ещё нет: может принимать старый ключ', 'Vēl nav: var pieņemt veco atslēgu'), tone: 'open' };
  const keysOf = x('Keys of Laptop and Server', 'Ключи ноутбука и сервера', 'Klēpjdatora un servera atslēgas');
  const bothRevoked: Cell = { text: x('Revoked at PactLatch for good', 'Отозваны в PactLatch навсегда', 'Atsauktas PactLatch uz visiem laikiem'), tone: 'over', note: day(locale, '12:00') };
  // The stay Laptop asked for two minutes before both keys ended. The hotel's record settled it at 12:06.
  const stay = (read: boolean): [string, Cell[]] => [
    sent[0],
    [
      { text: x('Reserve a stay at Hotel Linden', 'Бронирование в Hotel Linden', 'Rezervēt uzturēšanos Hotel Linden'), note: day(locale, '11:58') },
      read
        ? { text: x('Not carried out, no charge', 'Не выполнено, списания нет', 'Nav izpildīts, nekas nav iekasēts'), tone: 'over', note: x('read 12:06 EET', 'прочитано в 12:06 EET', 'nolasīts 12:06 EET') }
        : { text: x('Being established', 'Выясняется', 'Tiek noskaidrots'), tone: 'open' },
    ],
  ];
  // hotel: the moment Hotel Linden confirmed, once it has, with the answer about the stay. every: both keys were lost.
  const stops = (hotel?: string, every = false): Block[] => {
    const at = (hm: string): Cell => ({ text: x(`Confirmed ${hm} EET`, `Подтверждено в ${hm} EET`, `Apstiprināts ${hm} EET`), tone: 'held' });
    return [
      { kind: 'facts', rows: every ? [[keysOf, bothRevoked], stay(true), ['Linnet Air', none]] : [[keyOf, revoked], sent, ['Linnet Air', none]] },
      {
        kind: 'sites',
        label: x('What each service confirmed', 'Что подтвердил каждый сервис', 'Ko apstiprināja katrs pakalpojums'),
        said: every
          ? x('Old keys: end confirmed at 2 of 3 sites', 'Старые ключи: конец подтвердили 2 из 3 сайтов', 'Vecās atslēgas: beigas apstiprinātas 2 no 3 vietnēm')
          : hotel ? x('Old key: end confirmed at 2 of 3 sites', 'Старый ключ: конец подтвердили 2 из 3 сайтов', 'Vecā atslēga: beigas apstiprinātas 2 no 3 vietnēm') : x('Old key: end confirmed at 1 of 3 sites', 'Старый ключ: конец подтвердил 1 из 3 сайтов', 'Vecā atslēga: beigas apstiprinātas 1 no 3 vietnēm'),
        items: [
          { site: 'forum', name: SITES.forum.name, status: at('12:01'), ring: 'on' },
          { site: 'hotel', name: SITES.hotel.name, status: hotel ? at(hotel) : notYet, ring: hotel ? 'on' : 'asked' },
          { site: 'shop', name: SITES.shop.name, status: every ? { text: x('Not yet: may still accept the old keys', 'Ещё нет: может принимать старые ключи', 'Vēl nav: var pieņemt vecās atslēgas'), tone: 'open' } : notYet, ring: 'asked' },
        ],
      },
    ];
  };
  // action: where the form leads. Behind a dialog it leads nowhere new.
  const body = (action: string): Block[] => [
    {
      kind: 'facts',
      rows: [
        [t.laptop, [{ text: x('Active', 'Активен', 'Aktīvs'), tone: 'lit' }, { text: KEY.laptop, code: true }]],
        [t.server, [{ text: x('Paused', 'Приостановлен', 'Apturēts'), tone: 'open' }, { text: KEY.server, code: true }]],
        [
          x('What stays revoked', 'Что остаётся отозванным', 'Kas paliek atsaukts'),
          x('A lost key, for good. The installation makes a new one and proves it.', 'Потерянный ключ, навсегда. Установка создаёт новый и подтверждает его.', 'Zaudētā atslēga, uz visiem laikiem. Instalācija izveido jaunu un to pierāda.'),
        ],
        [
          x('Proof of ownership', 'Подтверждение владения', 'Īpašumtiesību pierādījums'),
          x(`Your signed-in session, and a recovery code mailed as text to ${MAIL}.`, `Ваш сеанс входа и код восстановления, отправленный текстом на ${MAIL}.`, `Jūsu pierakstīšanās sesija un atkopšanas kods, kas kā teksts nosūtīts uz ${MAIL}.`),
        ],
        [x('Consents', 'Согласия', 'Piekrišanas'), x('Not carried over. Each service asks again.', 'Не переносятся. Каждый сервис спросит заново.', 'Netiek pārnestas. Katrs pakalpojums jautās vēlreiz.')],
      ],
    },
    {
      kind: 'form',
      action,
      submit: x('Review what ends', 'Проверить, что прекратится', 'Pārskatīt, kas beigsies'),
      fields: [
        {
          name: 'installation',
          label: x('Which installation is lost', 'Какая установка потеряна', 'Kura instalācija ir zaudēta'),
          value: 'server',
          hint: x('Only its key is revoked. The other installation keeps working.', 'Отзывается только её ключ. Другая установка продолжает работать.', 'Tiek atsaukta tikai tās atslēga. Otra instalācija turpina darboties.'),
          choices: [
            ['laptop', t.laptop],
            ['server', t.server],
          ],
        },
      ],
    },
  ];
  const codeField = (error?: string): Field => ({
    name: 'code',
    label: x('Recovery code', 'Код восстановления', 'Atkopšanas kods'),
    code: true,
    required: true,
    hint: x('From the mail. You have 3 attempts.', 'Из письма. У вас 3 попытки.', 'No vēstules. Jums ir 3 mēģinājumi.'),
    ...(error ? { error } : {}),
  });
  const sentAt = day(locale, '12:02');
  const mailed: [string, Cell] = [
    x('Recovery code', 'Код восстановления', 'Atkopšanas kods'),
    x(`Mailed as text to ${MAIL} on ${sentAt}. It is never shown here and never said by voice.`, `Отправлен текстом на ${MAIL} ${sentAt}. Здесь он не показан и голосом не сообщается.`, `Nosūtīts kā teksts uz ${MAIL} ${sentAt}. Šeit tas netiek rādīts un ar balsi netiek paziņots.`),
  ];
  const confirmOwnership = x('Confirm ownership', 'Подтвердить владение', 'Apstiprināt īpašumtiesības');
  const withdraw = { text: x('Withdraw the request', 'Отозвать заявку', 'Atsaukt pieteikumu'), kind: 'quiet' as const };
  const anew = x('Ask for a new code', 'Запросить новый код', 'Pieprasīt jaunu kodu');
  const deadline = x('Deadline', 'Срок', 'Termiņš');
  const until = x('6 Jan 2027, 12:02 EET', '6 января 2027, 12:02 EET', '2027. gada 6. janvārī, 12:02 EET');
  // Every page below stands twice: for the key of Server alone, and for every key.
  const mismatched = (every: boolean): AppSpec => ({
    title: every ? x('Both keys are lost', 'Потеряны оба ключа', 'Zaudētas abas atslēgas') : title,
    crumb,
    lead: x('The code did not match. The request stays open, and no right is restored.', 'Код не совпал. Заявка остаётся открытой, и ни одно право не восстановлено.', 'Kods nesakrita. Pieteikums paliek atvērts, un neviena tiesība nav atjaunota.'),
    blocks: [
      {
        kind: 'facts',
        rows: [
          [x('Attempts left', 'Осталось попыток', 'Atlikuši mēģinājumi'), x('2 of 3', '2 из 3', '2 no 3')],
          mailed,
          [deadline, until],
          every ? [keysOf, bothRevoked] : [keyOf, revoked],
        ],
      },
      {
        kind: 'form',
        action: w.to('check'),
        submit: confirmOwnership,
        fields: [codeField(x('This is not the code from the mail. Enter it again: 2 of 3 attempts are left.', 'Это не код из письма. Введите его ещё раз: осталось 2 попытки из 3.', 'Tas nav kods no vēstules. Ievadiet to vēlreiz: atlikuši 2 no 3 mēģinājumiem.'))],
      },
    ],
    acts: { withdraw },
    events: { rejected: x('The third attempt did not match', 'Третья попытка не совпала', 'Trešais mēģinājums nesakrita') },
  });
  const takenBack = (every: boolean): AppSpec => ({
    title: x('The request is withdrawn', 'Заявка отозвана', 'Pieteikums ir atsaukts'),
    crumb,
    lead: every
      ? x(
          'Nothing was restored. Both keys stay revoked: withdrawing the request does not bring them back.',
          'Ничего не восстановлено. Оба ключа остаются отозванными: отзыв заявки их не возвращает.',
          'Nekas nav atjaunots. Abas atslēgas paliek atsauktas: pieteikuma atsaukšana tās neatgriež.',
        )
      : x(
          'Nothing was restored. The key of Server stays revoked: withdrawing the request does not bring it back.',
          'Ничего не восстановлено. Ключ сервера остаётся отозванным: отзыв заявки его не возвращает.',
          'Nekas nav atjaunots. Servera atslēga paliek atsaukta: pieteikuma atsaukšana to neatgriež.',
        ),
    blocks: [{ kind: 'facts', rows: [[x('Withdrawn', 'Отозвана', 'Atsaukts'), day(locale, '12:12')]] }, ...stops('12:06', every)],
    acts: { restart: anew },
  });
  const failed = (every: boolean): AppSpec => ({
    title: x('Ownership was not confirmed', 'Владение не подтверждено', 'Īpašumtiesības nav apstiprinātas'),
    crumb,
    lead: x('No right was granted. Nobody else was told who applied.', 'Ни одно право не выдано. Никому не сообщено, кто подавал заявку.', 'Neviena tiesība nav piešķirta. Nevienam nav paziņots, kas iesniedza pieteikumu.'),
    blocks: [
      {
        kind: 'facts',
        rows: [
          [x('Reason', 'Причина', 'Iemesls'), x('The recovery code did not match in 3 attempts.', 'Код восстановления не совпал за 3 попытки.', 'Atkopšanas kods nesakrita 3 mēģinājumos.')],
          [x('Decided', 'Решено', 'Izlemts'), day(locale, '12:13')],
        ],
      },
      ...stops('12:06', every),
    ],
    acts: { restart: anew, appeal: { text: x('Appeal the decision', 'Обжаловать решение', 'Pārsūdzēt lēmumu'), kind: 'quiet' } },
  });
  // Ownership is proved by the person, a key by the installation: the code alone never makes an installation active.
  const command = `atlas enroll --recover --code ${REGAINED}`;
  const proven = (every: boolean): AppSpec => ({
    title: x('Ownership is confirmed', 'Владение подтверждено', 'Īpašumtiesības ir apstiprinātas'),
    crumb,
    lead: every
      ? x('Neither installation has a key yet. Run this command on each: it makes a new key of its own and proves it.', 'Ни у одной установки ещё нет ключа. Запустите команду на каждой: она создаст собственный новый ключ и подтвердит его.', 'Nevienai instalācijai vēl nav atslēgas. Palaidiet komandu katrā: tā izveidos savu jaunu atslēgu un to pierādīs.')
      : x('Server has no key yet, so it is not active. Run this command on it: it makes a new key and proves it.', 'У сервера ещё нет ключа, поэтому он не активен. Запустите на нём эту команду: он создаст новый ключ и подтвердит его.', 'Serverim vēl nav atslēgas, tāpēc tas nav aktīvs. Palaidiet tajā šo komandu: tas izveidos jaunu atslēgu un to pierādīs.'),
    marks: [
      [t.ownership, { text: x('Confirmed by the mailed code', 'Подтверждено кодом из письма', 'Apstiprinātas ar kodu no vēstules'), tone: 'held' }],
      [every ? x('New keys', 'Новые ключи', 'Jaunās atslēgas') : x('New key of Server', 'Новый ключ сервера', 'Jaunā servera atslēga'), { text: every ? x('Not proved yet', 'Ещё не подтверждены', 'Vēl nav pierādītas') : x('Not proved yet', 'Ещё не подтверждён', 'Vēl nav pierādīta'), tone: 'open' }],
    ],
    blocks: [
      {
        kind: 'code',
        label: every ? x('Command for each installation', 'Команда для каждой установки', 'Komanda katrai instalācijai') : x('Command for Server', 'Команда для сервера', 'Komanda serverim'),
        text: command,
        copy: {
          action: x('Copy the command', 'Скопировать команду', 'Kopēt komandu'),
          done: t.copy.done,
          failed: x('Not copied. The command is selected: press Ctrl+C.', 'Не скопировано. Команда выделена: нажмите Ctrl+C.', 'Nav nokopēts. Komanda ir iezīmēta: nospiediet Ctrl+C.'),
        },
      },
      {
        kind: 'facts',
        rows: [
          [
            x('The command works', 'Команда действует', 'Komanda darbojas'),
            every ? x('15 minutes, once on each installation', '15 минут, один раз на каждой установке', '15 minūtes, vienreiz katrā instalācijā') : x('15 minutes, once', '15 минут, один раз', '15 minūtes, vienreiz'),
          ],
          every ? [keysOf, bothRevoked] : [keyOf, revoked],
        ],
      },
      { kind: 'head', text: every ? x('What Laptop prints (example)', 'Что печатает ноутбук (пример)', 'Ko klēpjdators izdrukā (piemērs)') : x('What Server prints (example)', 'Что печатает сервер (пример)', 'Ko serveris izdrukā (piemērs)') },
      {
        kind: 'term',
        command,
        lines: [
          every ? x(`New key made here: ${KEY.remade}.`, `Новый ключ создан здесь: ${KEY.remade}.`, `Jaunā atslēga izveidota šeit: ${KEY.remade}.`) : x(`New key made here: ${KEY.renewed}.`, `Новый ключ создан здесь: ${KEY.renewed}.`, `Jaunā atslēga izveidota šeit: ${KEY.renewed}.`),
          x('One-time challenge signed with it.', 'Им подписан одноразовый вызов.', 'Ar to parakstīts vienreizējs izaicinājums.'),
        ],
        exit: 0,
        means: x('The signature was sent. PactLatch checks it.', 'Подпись отправлена. PactLatch её проверяет.', 'Paraksts nosūtīts. PactLatch to pārbauda.'),
      },
    ],
    acts: { cancel: every ? { ...toAtlas, text: x('Back to the installations', 'Назад к установкам', 'Atpakaļ pie instalācijām') } : toAtlas },
    events: {
      proved: every ? x('Both prove their new keys', 'Обе подтверждают новые ключи', 'Abas pierāda jaunās atslēgas') : x('Server proves its new key', 'Сервер подтверждает новый ключ', 'Serveris pierāda jauno atslēgu'),
      expired: x('The command expired', 'Срок команды истёк', 'Komandas termiņš beidzās'),
    },
  });
  const lapsed = (every: boolean): AppSpec => ({
    title: x('The command expired', 'Срок команды истёк', 'Komandas termiņš beidzās'),
    crumb,
    lead: every
      ? x('No installation proved a new key in 15 minutes, so none is active. Your ownership stays confirmed.', 'За 15 минут ни одна установка не подтвердила новый ключ, поэтому ни одна не активна. Владение остаётся подтверждённым.', '15 minūtēs neviena instalācija nepierādīja jaunu atslēgu, tāpēc neviena nav aktīva. Īpašumtiesības paliek apstiprinātas.')
      : x('Server proved no new key in 15 minutes, so it is not active. Your ownership stays confirmed.', 'За 15 минут сервер не подтвердил новый ключ, поэтому он не активен. Владение остаётся подтверждённым.', '15 minūtēs serveris nepierādīja jaunu atslēgu, tāpēc tas nav aktīvs. Īpašumtiesības paliek apstiprinātas.'),
    blocks: [{ kind: 'facts', rows: [[t.ownership, { text: x('Confirmed by the mailed code', 'Подтверждено кодом из письма', 'Apstiprinātas ar kodu no vēstules'), tone: 'held', note: day(locale, '12:14') }], every ? [keysOf, bothRevoked] : [keyOf, revoked]] }],
    acts: { renew: { text: x('Get a new command', 'Получить новую команду', 'Saņemt jaunu komandu'), kind: 'primary' } },
  });
  const states: Record<string, () => AppSpec> = {
    start: () => ({
      title,
      crumb,
      lead,
      blocks: body(w.to('submit')),
      acts: {
        'every-key': { text: x('Every key is lost', 'Потеряны все ключи', 'Zaudētas visas atslēgas'), kind: 'quiet' },
        issuer: { text: x('The issuer stopped working', 'Эмитент прекратил работу', 'Emitents pārtrauca darbu'), kind: 'quiet' },
        cancel: { ...toAtlas, kind: 'plain' },
      },
    }),
    confirm: () => ({
      title,
      crumb,
      lead,
      blocks: body(w.state('confirm')),
      dialog: {
        title: x('Revoke the key of Server for good?', 'Отозвать ключ сервера навсегда?', 'Atsaukt servera atslēgu uz visiem laikiem?'),
        text: x(
          'This cannot be undone. Server comes back only with a new key it makes and proves itself.',
          'Это нельзя отменить. Сервер вернётся только с новым ключом, который создаст и подтвердит сам.',
          'Šo darbību nevar atcelt. Serveris atgriezīsies tikai ar jaunu atslēgu, ko pats izveidos un pierādīs.',
        ),
        ends: [
          [x('Key of Server at PactLatch', 'Ключ сервера в PactLatch', 'Servera atslēga PactLatch'), x('Revoked now, for good', 'Отзывается сейчас, навсегда', 'Tiek atsaukta tagad, uz visiem laikiem')],
          [three, x('Told now. Each may accept the old key until it confirms.', 'Уведомляются сейчас. До подтверждения каждый может принимать старый ключ.', 'Saņem paziņojumu tagad. Līdz apstiprinājumam katrs var pieņemt veco atslēgu.')],
          [sent[0], x('Nothing: Server is paused', 'Ничего: сервер приостановлен', 'Nekas: serveris ir apturēts')],
          [t.laptop, x('Not touched, stays active', 'Не затрагивается, остаётся активным', 'Netiek skarts, paliek aktīvs')],
          [x('Sent to you', 'Вам отправляется', 'Jums tiek nosūtīts'), x('A recovery code, by email as text', 'Код восстановления, текстом по почте', 'Atkopšanas kods kā teksts e-pastā')],
        ],
      },
      acts: {
        confirm: { text: x('Revoke the key and send', 'Отозвать ключ и отправить', 'Atsaukt atslēgu un nosūtīt'), kind: 'ink' },
        cancel: { text: x('Keep the key', 'Оставить ключ', 'Paturēt atslēgu'), kind: 'quiet', focus: true },
      },
      events: { 'not-sent': t.unsent },
    }),
    'not-sent': () => ({
      title,
      crumb,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: noAnswer(locale).title,
          text: x('It is not known whether PactLatch received the request to revoke the key of Server.', 'Неизвестно, получил ли PactLatch запрос на отзыв ключа сервера.', 'Nav zināms, vai PactLatch saņēma pieprasījumu atsaukt servera atslēgu.'),
        },
      ],
      blocks: [{ kind: 'facts', rows: [[keyOf, { text: x('Not known: it may be revoked already', 'Неизвестно: возможно, уже отозван', 'Nav zināms: varbūt jau atsaukta'), tone: 'open' }], [s.error.trace, { text: trace(w.pair), code: true }]] }],
      acts: {
        submit: {
          text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'),
          kind: 'ink',
          says: x('The key is revoked once, and one recovery code is mailed to you.', 'Ключ отзывается один раз, и вам отправляется один код восстановления.', 'Atslēga tiek atsaukta vienreiz, un jums tiek nosūtīts viens atkopšanas kods.'),
        },
        cancel: {
          text: withdraw.text,
          kind: 'quiet',
          says: x('If it arrived, the recovery closes and the key stays revoked. If it did not, it will not be carried out.', 'Если запрос дошёл, заявка закроется, а ключ останется отозванным. Если не дошёл, он не будет выполнен.', 'Ja pieprasījums pienāca, atkopšana tiks slēgta, un atslēga paliks atsaukta. Ja nepienāca, tas netiks izpildīts.'),
        },
      },
    }),
    pending: () => ({
      title,
      crumb,
      lead: x('The key of Server is stopped at PactLatch. Enter the code from the mail to prove that Atlas is yours.', 'Ключ сервера остановлен в PactLatch. Введите код из письма, чтобы подтвердить, что Atlas ваш.', 'Servera atslēga PactLatch ir apturēta. Ievadiet kodu no vēstules, lai pierādītu, ka Atlas ir jūsu.'),
      blocks: [{ kind: 'facts', rows: [mailed, [deadline, until]] }, { kind: 'form', action: w.to('check'), submit: confirmOwnership, fields: [codeField()] }, ...stops()],
      acts: { withdraw },
      events: {
        'wrong-code': x('The code did not match', 'Код не совпал', 'Kods nesakrita'),
        rejected: x('No matching code in time', 'Срок прошёл, а верного кода не было', 'Termiņš pagāja bez pareiza koda'),
      },
    }),
    // Both keys were excluded on the page of the installations, and ownership is proved before any new key.
    'keys-lost': () => ({
      title: x('Both keys are lost', 'Потеряны оба ключа', 'Zaudētas abas atslēgas'),
      crumb,
      lead: x('PactLatch accepts no key of Atlas now. Enter the code from the mail to prove that Atlas is yours.', 'PactLatch сейчас не принимает ни одного ключа Atlas. Введите код из письма, чтобы подтвердить, что Atlas ваш.', 'PactLatch pašlaik nepieņem nevienu Atlas atslēgu. Ievadiet kodu no vēstules, lai pierādītu, ka Atlas ir jūsu.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [keysOf, bothRevoked],
            [x('What the services confirmed', 'Что подтвердили сервисы', 'Ko apstiprināja pakalpojumi'), { text: x('Follow the confirmations', 'Следить за подтверждениями', 'Sekot apstiprinājumiem'), href: w.to('revocation') }],
            stay(false),
            mailed,
            [deadline, until],
          ],
        },
        { kind: 'form', action: w.to('check'), submit: confirmOwnership, fields: [codeField()] },
      ],
      acts: { withdraw },
      events: {
        'wrong-code': x('The code did not match', 'Код не совпал', 'Kods nesakrita'),
      },
    }),
    'code-wrong': () => mismatched(false),
    'keys-code-wrong': () => mismatched(true),
    withdrawn: () => takenBack(false),
    'keys-withdrawn': () => takenBack(true),
    'ownership-confirmed': () => proven(false),
    'keys-confirmed': () => proven(true),
    'command-expired': () => lapsed(false),
    'keys-command-expired': () => lapsed(true),
    'keys-restored': () => ({
      title: x('Laptop and Server have new keys', 'У ноутбука и сервера новые ключи', 'Klēpjdatoram un serverim ir jaunas atslēgas'),
      crumb,
      lead: x('You proved ownership with the mailed code, and each installation proved its own new key. Neither has access to services yet.', 'Вы подтвердили владение кодом из письма, и каждая установка подтвердила свой новый ключ. Доступа к сервисам пока нет ни у одной.', 'Jūs pierādījāt īpašumtiesības ar kodu no vēstules, un katra instalācija pierādīja savu jauno atslēgu. Piekļuves pakalpojumiem vēl nav nevienai.'),
      marks: [
        [t.laptop, { text: x('Active', 'Активен', 'Aktīvs'), tone: 'lit' }],
        [t.server, { text: x('Active', 'Активен', 'Aktīvs'), tone: 'lit' }],
        [x('Consents', 'Согласия', 'Piekrišanas'), { text: x('Not carried over', 'Не перенесены', 'Nav pārnestas'), tone: 'open' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('New key of Laptop', 'Новый ключ ноутбука', 'Jaunā klēpjdatora atslēga'), { text: KEY.remade, code: true, note: day(locale, '12:16') }],
            [x('New key of Server', 'Новый ключ сервера', 'Jaunā servera atslēga'), { text: KEY.renewed, code: true, note: day(locale, '12:18') }],
          ],
        },
        ...stops('12:06', true),
      ],
      acts: { 'choose-service': { text: t.choose, kind: 'primary' } },
    }),
    restored: () => ({
      title: x('Server has a new key', 'У сервера новый ключ', 'Serverim ir jauna atslēga'),
      crumb,
      lead: x('You proved ownership with the mailed code, and Server proved the new key with a signature. It has no access to services yet.', 'Вы подтвердили владение кодом из письма, а сервер подтвердил новый ключ подписью. Доступа к сервисам у него пока нет.', 'Jūs pierādījāt īpašumtiesības ar kodu no vēstules, un serveris pierādīja jauno atslēgu ar parakstu. Piekļuves pakalpojumiem tam vēl nav.'),
      marks: [
        [t.server, { text: x('Active', 'Активен', 'Aktīvs'), tone: 'lit' }],
        [x('Consents', 'Согласия', 'Piekrišanas'), { text: x('Not carried over', 'Не перенесены', 'Nav pārnestas'), tone: 'open' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('New key', 'Новый ключ', 'Jaunā atslēga'), [{ text: KEY.renewed, code: true }, { text: x('Proved by its signature', 'Подтверждён подписью', 'Pierādīta ar parakstu'), tone: 'held', note: day(locale, '12:16') }]],
            [t.ownership, x(`Confirmed by the mailed code, ${day(locale, '12:14')}`, `Подтверждено кодом из письма ${day(locale, '12:14')}`, `Apstiprinātas ar kodu no vēstules ${day(locale, '12:14')}`)],
          ],
        },
        ...stops('12:06'),
      ],
      acts: { 'choose-service': { text: t.choose, kind: 'primary' } },
    }),
    unconfirmed: () => failed(false),
    'keys-unconfirmed': () => failed(true),
    'deadline-passed': () => ({
      title: x('The deadline passed', 'Срок прошёл', 'Termiņš ir pagājis'),
      crumb,
      lead: x('No matching code came in 7 days, so the request is closed and nothing was restored. You can start a new one.', 'За 7 дней верный код не пришёл, поэтому заявка закрыта и ничего не восстановлено. Можно создать новую.', '7 dienu laikā pareizs kods nepienāca, tāpēc pieteikums ir slēgts un nekas nav atjaunots. Varat izveidot jaunu.'),
      blocks: [{ kind: 'facts', rows: [[x('Closed', 'Закрыта', 'Slēgts'), until], [keyOf, revoked]] }],
      acts: { restart: anew },
    }),
    'issuer-gone': () => ({
      title: x('The issuer stopped working', 'Эмитент прекратил работу', 'Emitents pārtrauca darbu'),
      crumb,
      lead: x('Nothing moves by itself. Each service confirms Atlas again by its own procedure.', 'Само ничего не переносится. Каждый сервис подтверждает Atlas заново по своей процедуре.', 'Nekas nepārceļas pats. Katrs pakalpojums apstiprina Atlas no jauna pēc savas kārtības.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Issuer', 'Эмитент', 'Emitents'), [{ text: ISSUER, code: true }, x('It issued the passport of Atlas.', 'Он выпускал паспорт Atlas.', 'Tas izdeva Atlas pasi.')]],
            [x('Stopped issuing', 'Перестал выпускать', 'Pārtrauca izdot'), d.yesterday],
            ['Linnet Air', none],
          ],
        },
        {
          kind: 'table',
          caption: x('3 services to confirm again', '3 сервиса для повторного подтверждения', '3 pakalpojumi, kas jāapstiprina no jauna'),
          head: [x('Service', 'Сервис', 'Pakalpojums'), x('Atlas is known there as', 'Atlas там известен как', 'Atlas tur pazīstams kā'), x('What it asks', 'Что он просит', 'Ko tas prasa'), x('State', 'Состояние', 'Stāvoklis')],
          rows: SITE_IDS.map((id) => ({
            cells: [
              SITES[id].name,
              { text: SITES[id].link, code: true },
              {
                forum: x('Sign in at the forum again', 'Войти на форум заново', 'Pierakstīties forumā vēlreiz'),
                hotel: x('A code sent by the hotel', 'Код, присланный отелем', 'Viesnīcas atsūtīts kods'),
                shop: x('Its own rules, not asked yet', 'Свои правила, ещё не спрошены', 'Savi noteikumi, vēl nav pajautāts'),
              }[id],
              { text: x('Not started', 'Не начато', 'Nav sākts'), tone: 'open' as const },
            ],
          })),
        },
      ],
      acts: { migrate: x('Plan the move', 'Спланировать перенос', 'Plānot pārcelšanu'), back: { text: t.back, kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

export const d09: Record<string, Entry> = {
  'D09-AGENTS': {
    build: agents,
    frame: 'console',
    nav: 'agents',
    base: 'list',
    noun: ['your agents', 'ваши агенты', 'jūsu aģenti'],
    part: ['The number of connections of each agent', 'число подключений каждого агента', 'katra aģenta savienojumu skaits'],
    says: {
      stale: [
        'The limit is 15 minutes: an installation or a connection may have changed since. Refresh before you act on a row.',
        'Предел — 15 минут: установка или подключение могли измениться. Обновите страницу, прежде чем действовать по строке.',
        'Robeža ir 15 minūtes: instalācija vai savienojums kopš tā laika var būt mainījies. Atsvaidziniet, pirms rīkojaties ar rindu.',
      ],
      offline: [
        'This list was loaded before the connection was lost. An installation may have been paused or revoked since.',
        'Этот список загружен до потери соединения. С тех пор установку могли приостановить или отозвать.',
        'Šis saraksts ielādēts pirms savienojuma zuduma. Kopš tā laika instalācija var būt apturēta vai atsaukta.',
      ],
      reopen: [
        'The same agent is registered to you. No registration was left unfinished.',
        'На вас зарегистрирован тот же агент. Незаконченных регистраций нет.',
        'Uz jums ir reģistrēts tas pats aģents. Nepabeigtu reģistrāciju nav.',
      ],
    },
  },
  'D09-NEW': {
    build: register,
    frame: 'console',
    nav: 'agents',
    base: 'details',
    noun: ['the registration', 'регистрация', 'reģistrācija'],
    part: ['The check of the publisher', 'проверка издателя', 'izdevēja pārbaude'],
    says: {
      stale: [
        'The limit is 15 minutes. Your answers are kept; refresh before you go on.',
        'Предел — 15 минут. Ваши ответы сохранены; обновите страницу, прежде чем продолжать.',
        'Robeža ir 15 minūtes. Jūsu atbildes ir saglabātas; atsvaidziniet, pirms turpināt.',
      ],
      offline: [
        'Your answers stay in the fields on this device. Nothing is saved and nothing is created until the connection returns.',
        'Ваши ответы остаются в полях на этом устройстве. Ничего не сохраняется и не создаётся, пока соединение не вернётся.',
        'Jūsu atbildes paliek laukos šajā ierīcē. Nekas netiek saglabāts un izveidots, līdz savienojums atgriežas.',
      ],
      reopen: [
        'The registration is where you left it. The steps before this one are saved, and no agent was created.',
        'Регистрация там, где вы её оставили. Шаги до этого сохранены, агент не создан.',
        'Reģistrācija ir tur, kur to atstājāt. Soļi pirms šī ir saglabāti, un aģents nav izveidots.',
      ],
    },
  },
  'D09-CLAIM': {
    build: claim,
    frame: 'console',
    nav: 'agents',
    base: 'review',
    noun: ['the request', 'заявка', 'pieteikums'],
    plain: ['Registration request', 'Заявка на регистрацию', 'Reģistrācijas pieteikums'],
    part: ['The check of the publisher', 'проверка издателя', 'izdevēja pārbaude'],
    says: {
      stale: [
        'The limit is 15 minutes, and a request lives 30 minutes: it may have expired. Refresh before you decide.',
        'Предел — 15 минут, и заявка живёт 30 минут: она могла истечь. Обновите страницу, прежде чем решать.',
        'Robeža ir 15 minūtes, un pieteikums dzīvo 30 minūtes: tas var būt beidzies. Atsvaidziniet, pirms lemjat.',
      ],
      offline: [
        'A decision cannot be sent without a connection. The request keeps its own deadline meanwhile.',
        'Без соединения решение отправить нельзя. Срок заявки тем временем идёт.',
        'Bez savienojuma lēmumu nevar nosūtīt. Pieteikuma termiņš pa to laiku turpinās.',
      ],
      reopen: [
        'The request is as it was: nobody has decided it, and the installation still has no rights.',
        'Заявка в прежнем состоянии: по ней никто не решил, и прав у установки по-прежнему нет.',
        'Pieteikums ir tāds pats: neviens par to nav lēmis, un instalācijai joprojām nav tiesību.',
      ],
    },
  },
  'D09-IMPORT': {
    build: bulk,
    frame: 'console',
    nav: 'orgAgents',
    base: 'preview',
    noun: ['the import', 'импорт', 'imports'],
    part: ['The publisher checks', 'проверки издателей', 'izdevēju pārbaudes'],
    says: {
      stale: [
        'The limit is 15 minutes: a row may exist by now. Refresh the preview before you start.',
        'Предел — 15 минут: строка могла уже появиться. Обновите предпросмотр перед запуском.',
        'Robeža ir 15 minūtes: rinda jau var pastāvēt. Atsvaidziniet priekšskatījumu pirms palaišanas.',
      ],
      offline: [
        'The preview stays on this page. Nothing is created until the connection returns and you start.',
        'Предпросмотр остаётся на этой странице. Ничего не создаётся, пока соединение не вернётся и вы не запустите импорт.',
        'Priekšskatījums paliek šajā lapā. Nekas netiek izveidots, līdz savienojums atgriežas un jūs palaižat importu.',
      ],
      reopen: [
        'The preview is as you left it. Nothing was created, because the import was not started.',
        'Предпросмотр в том виде, в каком вы его оставили. Ничего не создано: импорт не запускался.',
        'Priekšskatījums ir tāds, kādu to atstājāt. Nekas nav izveidots, jo imports nav palaists.',
      ],
    },
  },
  'D09-RECOVERY': {
    build: recovery,
    frame: 'console',
    nav: 'agents',
    base: 'start',
    noun: ['the recovery request', 'заявка на восстановление', 'atkopšanas pieteikums'],
    part: ['The list of installations', 'список установок', 'instalāciju saraksts'],
    says: {
      stale: [
        'The limit is 15 minutes: an installation may have been paused or revoked since. Refresh before you choose which key to revoke.',
        'Предел — 15 минут: установку могли приостановить или отозвать. Обновите страницу, прежде чем выбирать, какой ключ отзывать.',
        'Robeža ir 15 minūtes: instalācija kopš tā laika var būt apturēta vai atsaukta. Atsvaidziniet, pirms izvēlaties, kuru atslēgu atsaukt.',
      ],
      offline: [
        'Your choice stays on this page. Nothing is revoked and nothing is sent until the connection returns.',
        'Ваш выбор остаётся на этой странице. Ничего не отзывается и не отправляется, пока соединение не вернётся.',
        'Jūsu izvēle paliek šajā lapā. Nekas netiek atsaukts un nosūtīts, līdz savienojums atgriežas.',
      ],
      reopen: [
        'No recovery request is open: none was sent before you left. No key was revoked.',
        'Открытой заявки на восстановление нет: до вашего ухода она не была отправлена. Ни один ключ не отозван.',
        'Atvērta atkopšanas pieteikuma nav: pirms aiziešanas tas netika nosūtīts. Neviena atslēga nav atsaukta.',
      ],
    },
  },
};
