// D09: an agent is registered. The registry, the wizard, an enrollment an installation started, the bulk import and recovery.
// Every name, key and moment is fictional. One word for one thing: the program that runs on a machine and holds a key is an installation.
import { SITES, SITE_IDS, agent, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Field } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Frame } from '../spec';
import { ORG, PEOPLE, standard as shared, trace, when } from './common';

const CODE = 'K7QF-2M9X';
const KEY = { laptop: 'SHA256:4f9a…c21e', server: 'SHA256:b07d…e3a9' };
const OTHER = 'agt_3p8d1n6v';
const COURIER = 'agt_5w1c8h2r';
// Who issues the identity of a personal agent.
const ISSUER = 'pactlatch.example';
const MAIL = 'alex@fernhill.example';
// A moment of the day every scene is set on.
const day = (locale: Locale, hm: string) => say3(locale)(`29 Dec 2026, ${hm} EET`, `29 декабря 2026, ${hm} EET`, `2026. gada 29. decembrī, ${hm} EET`);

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
    unsent: x('The request does not reach the server', 'Запрос не доходит до сервера', 'Pieprasījums nesasniedz serveri'),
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
      x('Valid until 14:17 EET, 29 Dec 2026.', 'Действует до 14:17 EET, 29 декабря 2026.', 'Derīgs līdz 14:17 EET, 2026. gada 29. decembrim.'),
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
  const known: Cell = {
    text: agent.publisher,
    note: x(`domain confirmed, version ${agent.version} not verified`, `домен подтверждён, версия ${agent.version} не проверена`, `domēns apstiprināts, versija ${agent.version} nav pārbaudīta`),
  };
  const unknown: Cell = { text: t.unknown, note: x('version 0.9 not verified', 'версия 0.9 не проверена', 'versija 0.9 nav pārbaudīta') };
  const both = x('Laptop active, Server paused', 'Ноутбук активен, сервер приостановлен', 'Klēpjdators aktīvs, serveris apturēts');
  const one = x('Laptop active', 'Ноутбук активен', 'Klēpjdators aktīvs');
  const desktop = x('Desktop active', 'Настольный компьютер активен', 'Galddators aktīvs');
  const nothing = x('Nothing waits', 'Ничего не ждёт', 'Nekas negaida');
  const row = (name: string, id: string, env: string, publisher: Cell, installations: string, connections: Cell, service: boolean): Cell[] => [
    { text: name, href: w.to('open'), note: id },
    env,
    publisher,
    installations,
    connections,
    service ? { text: t.choose, href: w.to('choose-service') } : nothing,
  ];
  const courier = (): Cell[] => row('Courier', COURIER, t.live, unknown, desktop, '0', true);
  const owned = (n: string) => x(`${n}, owner ${PEOPLE.owner}`, `${n}, владелец ${PEOPLE.owner}`, `${n}, īpašnieks ${PEOPLE.owner}`);
  const create = x('Create an agent', 'Создать агента', 'Izveidot aģentu');
  const connect = x('Connect an existing one', 'Подключить существующего', 'Pievienot esošu');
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
    list: () => ({
      title,
      actsAt: 'head',
      acts: { create, 'connect-existing': { text: connect, kind: 'quiet' } },
      blocks: [
        {
          kind: 'table',
          caption: owned(x('2 agents', '2 агента', '2 aģenti')),
          head,
          num: [4],
          rows: [{ cells: row(agent.name, agent.id, t.test, known, both, { text: '3', part: true }, false) }, { cells: row('Courier', COURIER, t.live, unknown, desktop, { text: '0', part: true }, true) }],
        },
      ],
    }),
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
      blocks: [{ kind: 'table', caption: owned(x('1 agent', '1 агент', '1 aģents')), head, num: [4], rows: [{ cells: row(agent.name, agent.id, t.test, known, one, '0', true) }] }],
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
          rows: [{ cells: [{ text: x('Review the request of Atlas', 'Рассмотреть заявку Atlas', 'Izskatīt Atlas pieteikumu'), href: w.to('review') }, t.server, agent.publisher, day(locale, '14:17')] }],
        },
        { kind: 'table', caption: owned(x('1 registered agent', '1 зарегистрированный агент', '1 reģistrēts aģents')), head, num: [4], rows: [{ cells: courier() }] },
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
          rows: [{ cells: row(agent.name, agent.id, t.test, known, both, '3', false) }, { cells: row(agent.name, OTHER, t.live, known, desktop, '0', true) }],
        },
      ],
    }),
  };
  return states[state]?.();
};

const register: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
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
  const version: [string, Cell[]] = [t.version, [agent.version, { text: t.notVerified, tone: 'open' }]];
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
    { name: 'build', label: x('Build', 'Сборка', 'Būvējums'), value: `${agent.version} sha256:9c1e…7ab2`, code: true },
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
    'This step discloses nothing yet. Name, purpose, publisher and version reach a service only when you connect it and agree to each field.',
    'Этот шаг пока ничего не раскрывает. Имя, назначение, издатель и версия попадают в сервис, только когда вы его подключаете и соглашаетесь на каждое поле.',
    'Šis solis vēl neko neatklāj. Nosaukums, mērķis, izdevējs un versija nonāk pakalpojumā tikai tad, kad to pievienojat un piekrītat katram laukam.',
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
          title: x('This step was not saved', 'Шаг не сохранён', 'Solis nav saglabāts'),
          text: x(
            'No answer in 10 seconds. What you typed is still in the fields below, and nothing was created. Press Next to send it again.',
            'Нет ответа за 10 секунд. Введённое осталось в полях ниже, и ничего не создано. Нажмите «Далее», чтобы отправить ещё раз.',
            'Nav atbildes 10 sekunžu laikā. Ievadītais joprojām ir laukos zemāk, un nekas nav izveidots. Nospiediet Tālāk, lai sūtītu vēlreiz.',
          ),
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
                [x('Publisher and version', 'Издатель и версия', 'Izdevējs un versija'), `${agent.publisher}, ${agent.version}`],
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
            [x('Challenge', 'Вызов', 'Izaicinājums'), x('Works once, for this installation and for PactLatch only', 'Действует один раз, только для этой установки и только для PactLatch', 'Der vienreiz, tikai šai instalācijai un tikai PactLatch')],
            [x('Waits until', 'Ждём до', 'Gaida līdz'), day(locale, '14:15')],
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
          code: CODE,
          left: x('Valid until 14:20 EET today, 10 minutes from now', 'Действует до 14:20 EET сегодня, ещё 10 минут', 'Derīgs līdz 14:20 EET šodien, vēl 10 minūtes'),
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
          command: `atlas enroll --code ${CODE}`,
          lines: [
            x(`Code sent to ${ISSUER}/device.`, `Код отправлен на ${ISSUER}/device.`, `Kods nosūtīts uz ${ISSUER}/device.`),
            x(`Challenge signed with the key ${KEY.laptop}.`, `Вызов подписан ключом ${KEY.laptop}.`, `Izaicinājums parakstīts ar atslēgu ${KEY.laptop}.`),
            x('Waiting for the owner to confirm in the cabinet.', 'Ждём, пока владелец подтвердит в кабинете.', 'Gaida, līdz īpašnieks apstiprina kabinetā.'),
          ],
          exit: 0,
          means: x('The key is proved. Nothing is registered until you confirm here.', 'Ключ подтверждён. Пока вы не подтвердите здесь, ничего не зарегистрировано.', 'Atslēga ir pierādīta. Kamēr neapstiprināt šeit, nekas nav reģistrēts.'),
        },
      ],
      acts: { back, cancel },
      events: {
        confirmed: x('The installation sent the code and proved its key', 'Установка отправила код и подтвердила ключ', 'Instalācija nosūtīja kodu un pierādīja atslēgu'),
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
          text: x('Register Atlas to me', 'Зарегистрировать Atlas на меня', 'Reģistrēt Atlas uz mani'),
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
        [x(`Version ${agent.version}`, `Версия ${agent.version}`, `Versija ${agent.version}`), { text: t.notVerified, tone: 'open' }],
        [t.access, { text: t.none, tone: 'open' }],
      ],
      blocks: [],
      acts: { 'choose-service': { text: t.choose, kind: 'primary' }, open: t.open, agents: t.toAgents },
    }),
    repeated: () => ({
      title: x('Already registered', 'Уже зарегистрирован', 'Jau reģistrēts'),
      lead: x('This request arrived twice. The first result stands, and nothing was created a second time.', 'Этот запрос пришёл дважды. Действует первый результат, второй раз ничего не создано.', 'Šis pieprasījums pienāca divreiz. Spēkā ir pirmais rezultāts, otrreiz nekas netika izveidots.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Request key', 'Ключ запроса', 'Pieprasījuma atslēga'), { text: 'idem_5q2c8r', code: true }],
            [x('First result', 'Первый результат', 'Pirmais rezultāts'), [agent.name, { text: agent.id, code: true }, d.now]],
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
        'The code and the challenge no longer work, and no agent was created. The request stays in your history.',
        'Код и вызов больше не действуют, агент не создан. Заявка остаётся в вашей истории.',
        'Kods un izaicinājums vairs nedarbojas, un aģents nav izveidots. Pieteikums paliek jūsu vēsturē.',
      ),
      blocks: [{ kind: 'facts', rows: [[t.code, { text: CODE, code: true }], [x('Expired', 'Истёк', 'Beidzās'), day(locale, '14:20')]] }],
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
      blocks: [steps(5), { kind: 'facts', rows: [[x('Saved step', 'Сохранённый шаг', 'Saglabātais solis'), x('Confirmation', 'Подтверждение', 'Apstiprinājums')], [x('Saved', 'Сохранено', 'Saglabāts'), d.now]] }],
      acts: { continue: x('Continue here', 'Продолжить здесь', 'Turpināt šeit') },
    }),
    'issuer-unavailable': () => ({
      title,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('The issuer does not answer', 'Эмитент не отвечает', 'Emitents neatbild'),
          text: x('Nothing was issued. Your answers are saved, so a retry starts from this step.', 'Ничего не выпущено. Ваши ответы сохранены, повтор начнётся с этого шага.', 'Nekas nav izdots. Jūsu atbildes ir saglabātas, atkārtojums sāksies no šī soļa.'),
        },
      ],
      blocks: [
        steps(4),
        {
          kind: 'facts',
          rows: [
            [x('Issuer', 'Эмитент', 'Emitents'), [{ text: ISSUER, code: true }, x('It issues the identity of your personal agents.', 'Он выпускает идентичность ваших личных агентов.', 'Tas izdod jūsu personīgo aģentu identitāti.')]],
            [x('Last attempt', 'Последняя попытка', 'Pēdējais mēģinājums'), d.now],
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
          text: x('The key that signed the challenge is not the key you registered. No agent was created.', 'Вызов подписан не тем ключом, который вы регистрировали. Агент не создан.', 'Izaicinājumu parakstīja cita atslēga, nevis jūsu reģistrētā. Aģents nav izveidots.'),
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
          text: x('The connection was lost at 13:23 EET. Nothing has to be entered again.', 'Соединение пропало в 13:23 EET. Заново ничего вводить не нужно.', 'Savienojums pazuda 13:23 EET. Nekas nav jāievada vēlreiz.'),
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
              hint: x('Eight characters in two groups. It works once, for 15 minutes.', 'Восемь знаков в двух группах. Действует один раз, 15 минут.', 'Astoņas zīmes divās grupās. Der vienreiz, 15 minūtes.'),
            },
          ],
        },
        { kind: 'head', text: x('What the installation prints (example)', 'Что печатает установка (пример)', 'Ko instalācija izdrukā (piemērs)') },
        printed(locale),
      ],
      acts: { cancel: { text: t.toAgents, kind: 'quiet' } },
      events: { 'unknown-code': x('The code is used, expired or not known', 'Код использован, истёк или неизвестен', 'Kods ir izmantots, beidzies vai nav zināms') },
    }),
  };
  return states[state]?.();
};

const claim: AppBuild = (state, locale) => {
  const x = say3(locale);
  const t = words(locale);
  const until = day(locale, '14:17');
  const again = x('Start a new request', 'Создать новую заявку', 'Izveidot jaunu pieteikumu');
  // What the installation itself is shown: it has no owner yet, so there is no cabinet around it.
  const closed = (title: string, lead: string, command: string, line: string, means: string, exit: number): AppSpec => ({
    surface: 'gate',
    title,
    lead,
    blocks: [
      { kind: 'facts', rows: [[t.code, [{ text: CODE, code: true }, x('No longer works', 'Больше не действует', 'Vairs nedarbojas')]]] },
      { kind: 'head', text: t.example },
      { kind: 'term', command, lines: [{ text: line, mark: exit ? 'alert' : 'muted' }, x('To start a new request: atlas enroll', 'Новая заявка: atlas enroll', 'Jauns pieteikums: atlas enroll')], exit, means },
    ],
    acts: { restart: { text: again, kind: 'quiet' } },
  });
  const marks = (installation: string): [string, Cell][] => [
    [t.ownership, { text: t.byYou, tone: 'held' }],
    [t.installation, { text: installation, tone: 'lit' }],
    [t.cols.publisher, { text: t.verified, tone: 'held' }],
    [x(`Version ${agent.version}`, `Версия ${agent.version}`, `Versija ${agent.version}`), { text: t.notVerified, tone: 'open' }],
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
          left: x('Valid until 14:17 EET today', 'Действует до 14:17 EET сегодня', 'Derīgs līdz 14:17 EET šodien'),
          alt: x('Give the owner this address and this code. No QR code is needed.', 'Передайте владельцу этот адрес и этот код. QR-код не нужен.', 'Nododiet īpašniekam šo adresi un šo kodu. QR kods nav vajadzīgs.'),
          copy: t.copy,
        },
        { kind: 'facts', rows: [[x('State', 'Состояние', 'Stāvoklis'), { text: x('Waiting for the owner', 'Ждёт владельца', 'Gaida īpašnieku'), tone: 'open' }], [x('Removed if nobody confirms', 'Удаляется, если никто не подтвердит', 'Tiek dzēsts, ja neviens neapstiprina'), until]] },
      ],
      acts: { cancel: { text: x('Cancel the request', 'Отменить заявку', 'Atcelt pieteikumu'), kind: 'quiet' } },
      events: { expired: x('Nobody confirmed by 14:17 EET', 'До 14:17 EET никто не подтвердил', 'Līdz 14:17 EET neviens neapstiprināja') },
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
            [t.installation, [t.server, { text: KEY.server, code: true }, { text: x('Key proved', 'Ключ подтверждён', 'Atslēga pierādīta'), tone: 'held' }]],
            [t.cols.publisher, [agent.publisher, { text: t.verified, tone: 'held' }]],
            [t.version, [`${agent.version}, ${stated}`, { text: t.notVerified, tone: 'open' }]],
            [x('Started', 'Начата', 'Sākts'), day(locale, '14:02')],
            [x('Expires', 'Истекает', 'Beidzas'), until],
            [x('Confirming creates', 'Подтверждение создаёт', 'Apstiprinot tiek izveidots'), x('One agent, Atlas, with this installation', 'Одного агента Atlas с этой установкой', 'Viens aģents Atlas ar šo instalāciju')],
            [t.access, t.none],
          ],
        },
      ],
      acts: {
        claim: {
          text: x('Register Atlas to me', 'Зарегистрировать Atlas на меня', 'Reģistrēt Atlas uz mani'),
          says: x('Atlas is registered to you, the same way as through the wizard. No service gets access.', 'Atlas регистрируется на вас так же, как через мастер. Доступа не получает ни один сервис.', 'Atlas tiek reģistrēts uz jums tāpat kā ar vedni. Neviens pakalpojums neiegūst piekļuvi.'),
        },
        decline: {
          text: x('Refuse: not mine', 'Отказаться: не моя', 'Atteikties: nav mana'),
          says: x('No agent is created. The installation learns only that the request was refused.', 'Агент не создаётся. Установка узнаёт только то, что заявка отклонена.', 'Aģents netiek izveidots. Instalācija uzzina tikai to, ka pieteikums ir noraidīts.'),
        },
      },
    }),
    claimed: () => ({
      title: x('Atlas is registered', 'Atlas зарегистрирован', 'Atlas ir reģistrēts'),
      lead: x(
        'This is the same record the wizard creates. An identity exists, and Atlas has no authority yet: the claim gave no access to any service.',
        'Это та же запись, что создаёт мастер. Идентичность есть, а полномочий у Atlas пока нет: заявка не дала доступа ни к одному сервису.',
        'Tas ir tāds pats ieraksts, kādu izveido vednis. Identitāte ir, bet pilnvaru Atlas vēl nav: pieteikums nedeva piekļuvi nevienam pakalpojumam.',
      ),
      marks: marks(x('Server, active', 'Сервер, активен', 'Serveris, aktīvs')),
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
      blocks: [{ kind: 'facts', rows: [[t.installation, [t.server, { text: KEY.server, code: true }]], [x('Refused', 'Отклонена', 'Noraidīts'), when(locale).now]] }],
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
        x('Nobody confirmed it in 15 minutes, so it was removed. Nothing was registered.', 'За 15 минут её никто не подтвердил, и она удалена. Ничего не зарегистрировано.', '15 minūtēs to neviens neapstiprināja, tāpēc tas ir dzēsts. Nekas nav reģistrēts.'),
        'atlas enroll --status',
        x('The request expired at 14:17 EET and was removed.', 'Заявка истекла в 14:17 EET и удалена.', 'Pieteikums beidzās 14:17 EET un ir dzēsts.'),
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
            [x('Try again', 'Повторить можно', 'Mēģināt vēlreiz'), x('after 29 Dec 2026, 15:10 EET', 'после 29 декабря 2026, 15:10 EET', 'pēc 2026. gada 29. decembra, 15:10 EET')],
          ],
        },
        { kind: 'head', text: t.example },
        {
          kind: 'term',
          command: 'atlas enroll',
          lines: [
            { text: x('Too many requests without an owner from this address: 5 per hour.', 'Слишком много заявок без владельца с этого адреса: 5 в час.', 'Pārāk daudz pieteikumu bez īpašnieka no šīs adreses: 5 stundā.'), mark: 'alert' },
            x('Nothing was created. Try again after 15:10 EET.', 'Ничего не создано. Повторите после 15:10 EET.', 'Nekas nav izveidots. Mēģiniet vēlreiz pēc 15:10 EET.'),
          ],
          exit: 5,
          means: x('Refused for now. Nothing was created.', 'Пока отказано. Ничего не создано.', 'Pagaidām atteikts. Nekas nav izveidots.'),
        },
      ],
      acts: { restart: { text: again, kind: 'quiet', off: x('Available after 15:10 EET', 'Доступно после 15:10 EET', 'Pieejams pēc 15:10 EET') } },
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
  const frame: Frame = { org: ORG.name, env: 'test', user: x(`${PEOPLE.admin}, administrator`, `${PEOPLE.admin}, администратор`, `${PEOPLE.admin}, administrators`) };
  const names = ['Ledger', 'Scout', 'Relay', 'Beacon'];
  const head = (last: string) => [x('Row', 'Строка', 'Rinda'), t.cols.agent, t.installation, t.cols.publisher, x('Access', 'Доступ', 'Piekļuve'), last];
  const notProved: Cell = { text: x('Key not proved yet', 'Ключ ещё не подтверждён', 'Atslēga vēl nav pierādīta'), tone: 'open' };
  const waits: Cell = { text: x('Waits for proof', 'Ждёт подтверждения ключа', 'Gaida atslēgas pierādījumu'), tone: 'open' };
  const kept = x('Not changed', 'Не меняется', 'Netiek mainīts');
  const checked = (part = false): Cell => ({ text: t.verified, tone: 'held', note: ORG.domain, part });
  const table = (caption: string, last: string, rows: [installation: Cell, publisher: Cell, access: string, result: Cell][]): Block => ({
    kind: 'table',
    caption,
    head: head(last),
    rows: rows.map(([installation, publisher, access, result], n) => ({ cells: [String(n + 1), names[n], installation, publisher, access, result] })),
  });
  const file: Cell = { text: 'fernhill-agents.json', code: true };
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
  const another = x('Choose another file', 'Выбрать другой файл', 'Izvēlēties citu failu');
  const states: Record<string, () => AppSpec> = {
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
          title: x('The manifest was not sent', 'Манифест не отправлен', 'Manifests nav nosūtīts'),
          text: x(
            'No answer in 10 seconds. The file is still chosen, nothing was read and nothing was created. Send it again.',
            'Нет ответа за 10 секунд. Файл по-прежнему выбран, ничего не прочитано и ничего не создано. Отправьте его ещё раз.',
            'Nav atbildes 10 sekunžu laikā. Fails joprojām ir izvēlēts, nekas nav nolasīts un nekas nav izveidots. Nosūtiet to vēlreiz.',
          ),
        },
      ],
      blocks: [
        { kind: 'facts', rows: [[x('File', 'Файл', 'Fails'), file], [s.error.trace, { text: trace(w.pair), code: true }]] },
        { kind: 'form', action: w.to('preview'), submit: x('Send the manifest again', 'Отправить манифест ещё раз', 'Nosūtīt manifestu vēlreiz'), fields: [manifest] },
      ],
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
        { kind: 'facts', rows: [[x('File', 'Файл', 'Fails'), file], [x('Owner of the new agents', 'Владелец новых агентов', 'Jauno aģentu īpašnieks'), ORG.name], [x('Curator', 'Куратор', 'Kurators'), PEOPLE.curator]] },
        table(x('4 rows, nothing created yet', '4 строки, пока ничего не создано', '4 rindas, vēl nekas nav izveidots'), x('If you start', 'Если запустить', 'Ja palaidīsiet'), [
          [notProved, checked(true), t.none, x('A record will be created', 'Будет создана запись', 'Tiks izveidots ieraksts')],
          [kept, checked(true), kept, x('Already exists, will be skipped', 'Уже есть, будет пропущен', 'Jau pastāv, tiks izlaists')],
          [notProved, checked(true), t.none, x('A record will be created', 'Будет создана запись', 'Tiks izveidots ieraksts')],
          [notProved, checked(true), t.none, x('A record will be created', 'Будет создана запись', 'Tiks izveidots ieraksts')],
        ]),
      ],
      acts: { run: { text: x('Create 3 records', 'Создать 3 записи', 'Izveidot 3 ierakstus'), kind: 'primary' }, choose: { text: another, kind: 'quiet' } },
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
        '2 records created, 1 row skipped, 1 failed. No new agent is active yet: each installation still proves its own key, and none has access anywhere.',
        'Создано 2 записи, 1 строка пропущена, 1 с ошибкой. Ни один новый агент ещё не активен: каждая установка ещё подтверждает свой ключ, и доступа нет ни у одной.',
        'Izveidoti 2 ieraksti, 1 rinda izlaista, 1 neizdevās. Neviens jaunais aģents vēl nav aktīvs: katra instalācija vēl pierāda savu atslēgu, un piekļuves nav nevienai.',
      ),
      blocks: [
        table(x('Report for 4 rows', 'Отчёт по 4 строкам', 'Pārskats par 4 rindām'), x('Result', 'Результат', 'Rezultāts'), [
          [waits, checked(), t.none, created],
          [kept, checked(), kept, skipped],
          [waits, checked(), t.none, created],
          [
            x('Not created', 'Не создана', 'Nav izveidota'),
            { text: x('Not checked', 'Не проверен', 'Nav pārbaudīts'), tone: 'open', note: ORG.domain },
            t.none,
            { text: x('Failed', 'Ошибка', 'Neizdevās'), tone: 'alert', note: x('the check of the publisher domain got no answer', 'проверка домена издателя осталась без ответа', 'izdevēja domēna pārbaude palika bez atbildes') },
          ],
        ]),
      ],
      acts: { 'retry-unfinished': x('Retry 1 row', 'Повторить 1 строку', 'Atkārtot 1 rindu'), agents: toAgents },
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
  const lead = x('Use this when an installation, every key, or the issuer is lost.', 'Используйте это, если потеряна установка, все ключи или эмитент.', 'Izmantojiet to, ja ir zaudēta instalācija, visas atslēgas vai emitents.');
  const toAtlas = { text: x('Back to Atlas', 'Назад к Atlas', 'Atpakaļ pie Atlas'), kind: 'quiet' as const };
  const keyOf = x('Key of Server', 'Ключ сервера', 'Servera atslēga');
  const revoked: Cell = { text: x('Revoked for good', 'Отозван навсегда', 'Atsaukta uz visiem laikiem'), tone: 'over' };
  const lost: [string, Cell] = [x('Lost', 'Потеряно', 'Zaudēts'), x('One installation: Server', 'Одна установка: сервер', 'Viena instalācija: serveris')];
  // action: where the form leads. Behind a dialog it leads nowhere new.
  const body = (action: string): Block[] => [
    {
      kind: 'facts',
      rows: [
        [x('What stays revoked', 'Что остаётся отозванным', 'Kas paliek atsaukts'), x('A lost key is revoked for good. You confirm a new key in its place.', 'Потерянный ключ отзывается навсегда. Вместо него вы подтверждаете новый.', 'Zaudēta atslēga tiek atsaukta uz visiem laikiem. Tās vietā jūs apstiprināt jaunu.')],
        [
          x('Proof that is accepted', 'Какое подтверждение принимается', 'Kāds pierādījums tiek pieņemts'),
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
          name: 'lost',
          label: x('What was lost', 'Что потеряно', 'Kas ir zaudēts'),
          value: 'one',
          choices: [
            ['one', x('One installation', 'Одна установка', 'Viena instalācija'), x('Its key is revoked. The other installations keep working.', 'Её ключ отзывается. Остальные установки продолжают работать.', 'Tās atslēga tiek atsaukta. Pārējās instalācijas turpina darboties.')],
            ['all', x('Every key', 'Все ключи', 'Visas atslēgas'), x('Every installation is revoked, and ownership is proved again.', 'Отзываются все установки, владение подтверждается заново.', 'Visas instalācijas tiek atsauktas, un īpašumtiesības tiek pierādītas no jauna.')],
            ['issuer', x(`The issuer, ${ISSUER}`, `Эмитент, ${ISSUER}`, `Emitents, ${ISSUER}`), x('Each service confirms Atlas again by its own procedure.', 'Каждый сервис подтверждает Atlas заново по своей процедуре.', 'Katrs pakalpojums apstiprina Atlas no jauna pēc savas kārtības.')],
          ],
        },
        {
          name: 'installation',
          label: x('Which installation', 'Какая установка', 'Kura instalācija'),
          value: 'server',
          hint: x('Asked when one installation is lost. The key of the one you choose is revoked.', 'Спрашивается, когда потеряна одна установка. Отзывается ключ выбранной.', 'Tiek prasīts, ja zaudēta viena instalācija. Tiek atsaukta izvēlētās atslēga.'),
          choices: [
            ['laptop', t.laptop, x(`Active. Key ${KEY.laptop}`, `Активна. Ключ ${KEY.laptop}`, `Aktīva. Atslēga ${KEY.laptop}`)],
            ['server', t.server, x(`Paused. Key ${KEY.server}`, `Приостановлена. Ключ ${KEY.server}`, `Apturēta. Atslēga ${KEY.server}`)],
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
  const mailed: [string, Cell] = [
    x('Recovery code', 'Код восстановления', 'Atkopšanas kods'),
    x(`Mailed as text to ${MAIL} at 14:10 EET. It is not shown here and never said by voice.`, `Отправлен текстом на ${MAIL} в 14:10 EET. Здесь он не показан и голосом не сообщается.`, `Nosūtīts kā teksts uz ${MAIL} 14:10 EET. Šeit tas netiek rādīts un ar balsi netiek paziņots.`),
  ];
  const confirmOwnership = x('Confirm ownership', 'Подтвердить владение', 'Apstiprināt īpašumtiesības');
  const withdraw = { text: x('Withdraw the request', 'Отозвать заявку', 'Atsaukt pieteikumu'), kind: 'quiet' as const };
  const states: Record<string, () => AppSpec> = {
    start: () => ({ title, crumb, lead, blocks: body(w.to('submit')), acts: { cancel: toAtlas } }),
    confirm: () => ({
      title,
      crumb,
      lead,
      blocks: body(w.state('confirm')),
      dialog: {
        title: x('Revoke the key of Server for good?', 'Отозвать ключ сервера навсегда?', 'Atsaukt servera atslēgu uz visiem laikiem?'),
        text: x(
          'This cannot be undone. Recovery gives Server a new key and never brings the old one back.',
          'Это нельзя отменить. Восстановление даёт серверу новый ключ и никогда не возвращает старый.',
          'Šo darbību nevar atcelt. Atkopšana dod serverim jaunu atslēgu un nekad neatgriež veco.',
        ),
        ends: [
          [keyOf, x('Revoked now, for good', 'Отзывается сейчас, навсегда', 'Tiek atsaukta tagad, uz visiem laikiem')],
          [t.laptop, x('Not touched, stays active', 'Не затрагивается, остаётся активным', 'Netiek skarts, paliek aktīvs')],
          [x('Consents', 'Согласия', 'Piekrišanas'), x('Not carried over to the new key', 'На новый ключ не переносятся', 'Uz jauno atslēgu netiek pārnestas')],
          [x('Sent to you', 'Вам отправляется', 'Jums tiek nosūtīts'), x(`A recovery code, as text, to ${MAIL}`, `Код восстановления, текстом, на ${MAIL}`, `Atkopšanas kods kā teksts uz ${MAIL}`)],
          [x('Until you enter the code', 'Пока вы не ввели код', 'Kamēr neesat ievadījis kodu'), x('No right is restored', 'Ни одно право не восстановлено', 'Neviena tiesība nav atjaunota')],
        ],
      },
      acts: {
        confirm: { text: x('Revoke the key and send the request', 'Отозвать ключ и отправить заявку', 'Atsaukt atslēgu un nosūtīt pieteikumu'), kind: 'ink' },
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
          title: x('The request was not sent', 'Заявка не отправлена', 'Pieteikums nav nosūtīts'),
          text: x(
            'No answer in 10 seconds. Your choice is kept below. No key was revoked and no code was mailed. Review it and send again.',
            'Нет ответа за 10 секунд. Ваш выбор сохранён ниже. Ни один ключ не отозван, код не отправлен. Проверьте и отправьте ещё раз.',
            'Nav atbildes 10 sekunžu laikā. Jūsu izvēle ir saglabāta zemāk. Neviena atslēga nav atsaukta, un kods nav nosūtīts. Pārskatiet un sūtiet vēlreiz.',
          ),
        },
      ],
      blocks: [...body(w.to('submit')), { kind: 'facts', rows: [[s.error.trace, { text: trace(w.pair), code: true }]] }],
      acts: { cancel: toAtlas },
    }),
    pending: () => ({
      title,
      crumb,
      lead: x('The request is open. No right is restored while it waits.', 'Заявка открыта. Пока она ждёт, ни одно право не восстановлено.', 'Pieteikums ir atvērts. Kamēr tas gaida, neviena tiesība nav atjaunota.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('State', 'Состояние', 'Stāvoklis'), { text: x('Waiting for proof of ownership', 'Ждёт подтверждения владения', 'Gaida īpašumtiesību pierādījumu'), tone: 'open' }],
            mailed,
            [x('Deadline', 'Срок', 'Termiņš'), d.until],
            lost,
            [keyOf, revoked],
          ],
        },
        { kind: 'form', action: w.to('check'), submit: confirmOwnership, fields: [codeField()] },
      ],
      acts: { withdraw },
      events: {
        'wrong-code': x('The code did not match', 'Код не совпал', 'Kods nesakrita'),
        rejected: x('The deadline passed without a matching code', 'Срок прошёл, а верного кода не было', 'Termiņš pagāja bez pareiza koda'),
      },
    }),
    'code-wrong': () => ({
      title,
      crumb,
      lead: x('The code did not match. The request stays open, and no right is restored.', 'Код не совпал. Заявка остаётся открытой, и ни одно право не восстановлено.', 'Kods nesakrita. Pieteikums paliek atvērts, un neviena tiesība nav atjaunota.'),
      blocks: [
        { kind: 'facts', rows: [[x('Attempts left', 'Осталось попыток', 'Atlikuši mēģinājumi'), x('2 of 3', '2 из 3', '2 no 3')], mailed, [x('Deadline', 'Срок', 'Termiņš'), d.until]] },
        {
          kind: 'form',
          action: w.to('check'),
          submit: confirmOwnership,
          fields: [codeField(x('This is not the code from the mail. Enter it again: 2 of 3 attempts are left.', 'Это не код из письма. Введите его ещё раз: осталось 2 попытки из 3.', 'Tas nav kods no vēstules. Ievadiet to vēlreiz: atlikuši 2 no 3 mēģinājumiem.'))],
        },
      ],
      acts: { withdraw },
      events: { rejected: x('The third attempt did not match', 'Третья попытка не совпала', 'Trešais mēģinājums nesakrita') },
    }),
    withdrawn: () => ({
      title: x('The request is withdrawn', 'Заявка отозвана', 'Pieteikums ir atsaukts'),
      crumb,
      lead: x(
        'Nothing was restored. The key of Server stays revoked: withdrawing the request does not bring it back.',
        'Ничего не восстановлено. Ключ сервера остаётся отозванным: отзыв заявки его не возвращает.',
        'Nekas nav atjaunots. Servera atslēga paliek atsaukta: pieteikuma atsaukšana to neatgriež.',
      ),
      blocks: [{ kind: 'facts', rows: [[x('Withdrawn', 'Отозвана', 'Atsaukts'), d.now], [keyOf, revoked], [t.laptop, { text: x('Active', 'Активен', 'Aktīvs'), tone: 'lit' }]] }],
      acts: { restart: x('Start a new request', 'Создать новую заявку', 'Izveidot jaunu pieteikumu'), open: { text: x('Open installations', 'Открыть установки', 'Atvērt instalācijas'), kind: 'quiet' } },
    }),
    restored: () => ({
      title: x('Atlas has a new key', 'У Atlas новый ключ', 'Atlas ir jauna atslēga'),
      crumb,
      lead: x('Ownership was confirmed again under a new key. Nothing that was revoked came back.', 'Владение подтверждено заново с новым ключом. Ничто отозванное не вернулось.', 'Īpašumtiesības apstiprinātas no jauna ar jaunu atslēgu. Nekas atsauktais nav atgriezies.'),
      marks: [
        [x('New installation', 'Новая установка', 'Jauna instalācija'), { text: x('Server, active', 'Сервер, активен', 'Serveris, aktīvs'), tone: 'lit' }],
        [x('Old key', 'Старый ключ', 'Vecā atslēga'), revoked],
        [x('Consents', 'Согласия', 'Piekrišanas'), { text: x('Not carried over', 'Не перенесены', 'Nav pārnestas'), tone: 'open' }],
      ],
      blocks: [],
      acts: { open: x('Open installations', 'Открыть установки', 'Atvērt instalācijas') },
    }),
    unconfirmed: () => ({
      title: x('Ownership was not confirmed', 'Владение не подтверждено', 'Īpašumtiesības nav apstiprinātas'),
      crumb,
      lead: x('No right was granted. Nobody else was told who applied.', 'Ни одно право не выдано. Никому не сообщено, кто подавал заявку.', 'Neviena tiesība nav piešķirta. Nevienam nav paziņots, kas iesniedza pieteikumu.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Reason', 'Причина', 'Iemesls'), x('The recovery code did not match in 3 attempts.', 'Код восстановления не совпал за 3 попытки.', 'Atkopšanas kods nesakrita 3 mēģinājumos.')],
            [x('Decided', 'Решено', 'Izlemts'), d.now],
            [keyOf, revoked],
          ],
        },
      ],
      acts: { restart: x('Start a new request', 'Создать новую заявку', 'Izveidot jaunu pieteikumu'), appeal: { text: x('Appeal the decision', 'Обжаловать решение', 'Pārsūdzēt lēmumu'), kind: 'quiet' } },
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
                shop: x('No local procedure', 'Местной процедуры нет', 'Vietējās kārtības nav'),
              }[id],
              id === 'shop' ? { text: x('Cannot be moved', 'Перенести нельзя', 'Nevar pārcelt'), tone: 'over' as const } : { text: x('Not started', 'Не начато', 'Nav sākts'), tone: 'open' as const },
            ],
          })),
        },
      ],
      acts: { migrate: x('Plan the move', 'Спланировать перенос', 'Plānot pārcelšanu') },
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
    part: ['The check of the publisher', 'проверка издателя', 'izdevēja pārbaude'],
    says: {
      stale: [
        'The limit is 15 minutes, and a request lives 15 minutes: it may have expired. Refresh before you decide.',
        'Предел — 15 минут, и заявка живёт 15 минут: она могла истечь. Обновите страницу, прежде чем решать.',
        'Robeža ir 15 minūtes, un pieteikums dzīvo 15 minūtes: tas var būt beidzies. Atsvaidziniet, pirms lemjat.',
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
