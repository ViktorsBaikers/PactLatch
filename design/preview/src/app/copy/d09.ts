// D09: an agent is registered. The registry, the wizard, an enrollment an installation started, the bulk import and recovery.
// Every name, key and moment is fictional.
import { agent, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import { at } from '../wire';
import { ORG, PEOPLE, when } from './common';

const CODE = 'K7QF-2M9X';
const KEY = { laptop: 'SHA256:4f9a…c21e', server: 'SHA256:b07d…e3a9' };
const OTHER = 'agt_3p8d1n6v';

const words = (locale: Locale) => {
  const x = say3(locale);
  return {
    agents: x('Agents', 'Агенты', 'Aģenti'),
    laptop: x('Laptop', 'Ноутбук', 'Klēpjdators'),
    server: x('Server', 'Сервер', 'Serveris'),
    test: x('Test environment', 'Тестовая среда', 'Testa vide'),
    live: x('Live environment', 'Боевая среда', 'Darba vide'),
    verified: x('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'),
    unknown: x('Unknown', 'Неизвестен', 'Nezināms'),
    none: x('None', 'Нет', 'Nav'),
    open: x('Open Atlas', 'Открыть Atlas', 'Atvērt Atlas'),
    toAgents: x('Back to agents', 'К списку агентов', 'Atpakaļ pie aģentiem'),
    purpose: x('Books travel and drafts forum replies for Alex.', 'Бронирует поездки и готовит ответы на форуме для Алекса.', 'Rezervē ceļojumus un sagatavo foruma atbildes Aleksam.'),
    copy: { action: x('Copy the code', 'Скопировать код', 'Kopēt kodu'), done: x('Copied.', 'Скопировано.', 'Nokopēts.'), failed: x('Not copied. The code is selected: press Ctrl+C.', 'Не скопировано. Код выделен: нажмите Ctrl+C.', 'Nav nokopēts. Kods ir iezīmēts: nospiediet Ctrl+C.') },
    cols: {
      agent: x('Agent', 'Агент', 'Aģents'),
      owner: x('Owner', 'Владелец', 'Īpašnieks'),
      publisher: x('Publisher', 'Издатель', 'Izdevējs'),
      instances: x('Instances', 'Экземпляры', 'Eksemplāri'),
      connections: x('Connections', 'Подключения', 'Savienojumi'),
      id: x('Identifier', 'Идентификатор', 'Identifikators'),
    },
  };
};

const agents: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const title = t.agents;
  const head = [t.cols.agent, t.cols.owner, t.cols.publisher, t.cols.instances, t.cols.connections];
  const version = (v: string) => x(`version ${v}`, `версия ${v}`, `versija ${v}`);
  const atlas = (connections: string, href?: string): Cell[] => [{ text: agent.name, href, note: t.test }, PEOPLE.owner, { text: agent.publisher, note: version(agent.version) }, '2', connections];
  const courier = (href?: string): Cell[] => [{ text: 'Courier', href, note: t.live }, ORG.name, { text: t.unknown, note: version('0.9') }, '1', '0'];
  const create = x('Create an agent', 'Создать агента', 'Izveidot aģentu');
  const states: Record<string, () => AppSpec> = {
    'first-run': () => ({
      title,
      blocks: [
        {
          kind: 'empty',
          title: x('No agent yet', 'Агентов пока нет', 'Aģentu vēl nav'),
          text: x(
            'An agent gets its identity here before any service sees it. Create one, or connect an installation that is already running.',
            'Здесь агент получает идентичность до того, как его увидит хоть один сервис. Создайте агента или подключите уже работающую установку.',
            'Šeit aģents iegūst identitāti, pirms to redz kāds pakalpojums. Izveidojiet aģentu vai pievienojiet jau strādājošu instalāciju.',
          ),
        },
      ],
      acts: { create, 'connect-existing': x('Connect an existing installation', 'Подключить существующую установку', 'Pievienot esošu instalāciju') },
    }),
    list: () => ({
      title,
      lead: x('One row is one identity. The environment is written under each name.', 'Одна строка — одна идентичность. Среда написана под каждым именем.', 'Viena rinda ir viena identitāte. Vide ir rakstīta zem katra nosaukuma.'),
      actsAt: 'head',
      acts: { create },
      blocks: [{ kind: 'table', caption: x('2 agents', '2 агента', '2 aģenti'), head, num: [3, 4], rows: [{ cells: atlas('3', w.to('open')) }, { cells: courier(w.to('open')) }] }],
    }),
    'no-connections': () => ({
      title,
      top: [
        {
          kind: 'notice',
          title: x('Atlas has no access anywhere yet', 'У Atlas пока нет доступа никуда', 'Atlas vēl nekur nav piekļuves'),
          text: x(
            'Registration gives an identity and nothing else. A service gets access only after you choose it and agree to what it asks.',
            'Регистрация даёт идентичность и больше ничего. Сервис получает доступ только после того, как вы его выберете и согласитесь с его запросом.',
            'Reģistrācija dod identitāti un neko vairāk. Pakalpojums iegūst piekļuvi tikai tad, kad to izvēlaties un piekrītat tā prasītajam.',
          ),
        },
      ],
      blocks: [{ kind: 'table', caption: x('1 agent', '1 агент', '1 aģents'), head, num: [3, 4], rows: [{ cells: atlas('0') }] }],
      acts: { 'choose-service': x('Choose a service', 'Выбрать сервис', 'Izvēlēties pakalpojumu'), open: t.open },
    }),
    'pending-claims': () => ({
      title,
      lead: x('An installation asked to be registered as yours. It has no rights until you decide.', 'Установка попросила зарегистрировать её как вашу. Пока вы не решили, прав у неё нет.', 'Instalācija lūdza to reģistrēt kā jūsu. Kamēr neesat izlēmis, tai nav tiesību.'),
      blocks: [
        {
          kind: 'table',
          caption: x('1 request waits for your decision', '1 заявка ждёт вашего решения', '1 pieteikums gaida jūsu lēmumu'),
          head: [x('Request', 'Заявка', 'Pieteikums'), x('Instance', 'Экземпляр', 'Eksemplārs'), t.cols.publisher, x('Expires', 'Истекает', 'Beidzas')],
          rows: [{ cells: [{ text: x('Review the request of Atlas', 'Рассмотреть заявку Atlas', 'Izskatīt Atlas pieteikumu'), href: w.to('review') }, t.server, agent.publisher, x('in 14 minutes', 'через 14 минут', 'pēc 14 minūtēm')] }],
        },
        { kind: 'head', text: x('Registered', 'Зарегистрированы', 'Reģistrēti') },
        { kind: 'table', caption: x('1 agent', '1 агент', '1 aģents'), head, num: [3, 4], rows: [{ cells: courier() }] },
      ],
    }),
    'same-name': () => ({
      title,
      top: [
        {
          kind: 'notice',
          title: x('Two agents are named Atlas', 'Два агента называются Atlas', 'Divus aģentus sauc Atlas'),
          text: x('They are separate records and are never merged. Tell them apart by identifier and owner.', 'Это отдельные записи, и они никогда не объединяются. Различайте их по идентификатору и владельцу.', 'Tie ir atsevišķi ieraksti un nekad netiek apvienoti. Atšķiriet tos pēc identifikatora un īpašnieka.'),
        },
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('2 agents', '2 агента', '2 aģenti'),
          head: [t.cols.agent, t.cols.id, t.cols.owner, t.cols.instances],
          num: [3],
          rows: [{ cells: [{ text: agent.name, href: w.to('open'), note: t.test }, { text: agent.id, code: true }, PEOPLE.owner, '2'] }, { cells: [{ text: agent.name, href: w.to('open'), note: t.live }, { text: OTHER, code: true }, ORG.name, '1'] }],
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
  const title = x('Register an agent', 'Регистрация агента', 'Aģenta reģistrācija');
  const next = x('Next', 'Далее', 'Tālāk');
  const steps = (n: number): Block => ({
    kind: 'steps',
    label: x('Steps of the registration', 'Шаги регистрации', 'Reģistrācijas soļi'),
    items: [x('Owner', 'Владелец', 'Īpašnieks'), x('Details', 'Сведения', 'Ziņas'), x('Privacy', 'Приватность', 'Privātums'), x('Method', 'Способ', 'Veids'), x('Instance', 'Экземпляр', 'Eksemplārs'), x('Confirmation', 'Подтверждение', 'Apstiprinājums')],
    at: n,
  });
  const restart = x('Start again', 'Начать заново', 'Sākt no jauna');
  const states: Record<string, () => AppSpec> = {
    'owner-scope': () => ({
      title,
      top: [steps(0)],
      blocks: [
        {
          kind: 'form',
          action: w.to('next'),
          submit: next,
          cancel: { text: x('Cancel', 'Отменить', 'Atcelt'), href: at(locale, 'D09-AGENTS/list'), kind: 'quiet' },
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
    }),
    details: () => ({
      title,
      top: [steps(1)],
      blocks: [
        {
          kind: 'form',
          action: w.to('next'),
          submit: next,
          cancel: { text: x('Cancel', 'Отменить', 'Atcelt'), href: at(locale, 'D09-AGENTS/list'), kind: 'quiet' },
          fields: [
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
            { name: 'env', label: x('Environment', 'Среда', 'Vide'), value: 'test', options: [['test', t.test], ['live', t.live]] },
            { name: 'contact', label: x('Who to write to about this agent', 'Кому писать об этом агенте', 'Kam rakstīt par šo aģentu'), value: 'alex@fernhill.example', type: 'email', required: true },
          ],
        },
      ],
    }),
    privacy: () => ({
      title,
      lead: x(
        'The profile is private. Nothing leaves PactLatch until you connect a service, and then only what that service is shown.',
        'Профиль закрыт. Ничто не покидает PactLatch, пока вы не подключите сервис, и тогда уходит только показанное этому сервису.',
        'Profils ir privāts. Nekas neatstāj PactLatch, līdz pievienojat pakalpojumu, un tad tikai tas, kas šim pakalpojumam tiek rādīts.',
      ),
      top: [steps(2)],
      blocks: [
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
                [x('A name made for that service', 'Имя, созданное для этого сервиса', 'Šim pakalpojumam izveidots vārds'), { text: 'member-42', code: true }],
                [x('Publisher and version', 'Издатель и версия', 'Izdevējs un versija'), `${agent.publisher}, ${agent.version}`],
                [x('Your name', 'Ваше имя', 'Jūsu vārds'), { text: x('Never', 'Никогда', 'Nekad'), withheld: true }],
                [x('The identifier', 'Идентификатор', 'Identifikators'), { text: x('Never', 'Никогда', 'Nekad'), withheld: true }],
              ],
            },
          ],
        },
      ],
      acts: { next: { text: next, kind: 'primary' } },
    }),
    method: () => ({
      title,
      lead: x('How does the installation of Atlas reach PactLatch?', 'Как установка Atlas связывается с PactLatch?', 'Kā Atlas instalācija sasniedz PactLatch?'),
      top: [steps(3)],
      blocks: [],
      acts: {
        browser: {
          text: x('In this browser', 'В этом браузере', 'Šajā pārlūkā'),
          says: x('The agent runs on this device and proves its key here.', 'Агент работает на этом устройстве и подтверждает свой ключ здесь.', 'Aģents darbojas šajā ierīcē un pierāda savu atslēgu šeit.'),
        },
        headless: {
          text: x('With a code', 'По коду', 'Ar kodu'),
          says: x('For a server, a CLI or an SDK without a browser. You get an address and a code.', 'Для сервера, CLI или SDK без браузера. Вы получите адрес и код.', 'Serverim, CLI vai SDK bez pārlūka. Jūs saņemsiet adresi un kodu.'),
        },
      },
    }),
    'instance-proof': () => ({
      title,
      lead: x('The installation is signing a one-time challenge with its own key.', 'Установка подписывает одноразовый вызов своим ключом.', 'Instalācija paraksta vienreizēju izaicinājumu ar savu atslēgu.'),
      top: [steps(4)],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Instance', 'Экземпляр', 'Eksemplārs'), t.laptop],
            [x('Challenge', 'Вызов', 'Izaicinājums'), x('Works once, for this instance and for PactLatch only', 'Действует один раз, только для этого экземпляра и только для PactLatch', 'Der vienreiz, tikai šim eksemplāram un tikai PactLatch')],
            [x('Private key', 'Закрытый ключ', 'Privātā atslēga'), x('Stays on the device', 'Остаётся на устройстве', 'Paliek ierīcē')],
          ],
        },
        { kind: 'busy', text: x('Waiting for the signature of the installation.', 'Ждём подпись установки.', 'Gaida instalācijas parakstu.'), rows: 1 },
      ],
      events: { proved: x('The installation proved its key', 'Установка подтвердила ключ', 'Instalācija pierādīja atslēgu'), mismatch: x('Another instance answered', 'Ответил другой экземпляр', 'Atbildēja cits eksemplārs') },
    }),
    'headless-code': () => ({
      title,
      lead: x('Open the address on a device where you are signed in, and type the code.', 'Откройте адрес на устройстве, где вы вошли, и введите код.', 'Atveriet adresi ierīcē, kurā esat pierakstījies, un ievadiet kodu.'),
      top: [steps(4)],
      blocks: [
        {
          kind: 'device',
          address: 'pactlatch.example/device',
          code: CODE,
          left: x('Valid for 9 minutes 40 seconds', 'Действует ещё 9 минут 40 секунд', 'Derīgs vēl 9 minūtes 40 sekundes'),
          alt: x(
            'A QR code is never required. If the installation prints one, it holds this address and this code and nothing else.',
            'QR-код никогда не обязателен. Если установка его печатает, в нём только этот адрес и этот код.',
            'QR kods nekad nav obligāts. Ja instalācija to izdrukā, tajā ir tikai šī adrese un šis kods.',
          ),
          copy: t.copy,
        },
      ],
      events: { confirmed: x('The code was entered and confirmed', 'Код введён и подтверждён', 'Kods ievadīts un apstiprināts'), expired: x('The code expired', 'Срок кода истёк', 'Koda termiņš beidzās') },
    }),
    'owner-confirm': () => ({
      title: x('Confirm that Atlas is yours', 'Подтвердите, что Atlas ваш', 'Apstipriniet, ka Atlas ir jūsu'),
      lead: x(
        `The instance proved its key. That is not ownership: you confirm ownership here, signed in as ${PEOPLE.owner}.`,
        `Экземпляр подтвердил ключ. Это ещё не владение: владение подтверждаете вы, войдя как ${PEOPLE.owner}.`,
        `Eksemplārs pierādīja atslēgu. Tās vēl nav īpašumtiesības: tās apstiprināt jūs, pierakstījies kā ${PEOPLE.owner}.`,
      ),
      top: [steps(5)],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.cols.agent, agent.name],
            [x('Instance', 'Экземпляр', 'Eksemplārs'), [t.laptop, { text: KEY.laptop, code: true }, { text: x('Key proved', 'Ключ подтверждён', 'Atslēga pierādīta'), tone: 'held' }]],
            [t.cols.publisher, [agent.publisher, { text: t.verified, tone: 'held' }]],
            [x('Version', 'Версия', 'Versija'), [agent.version, { text: x('Not verified', 'Не проверена', 'Nav pārbaudīta'), tone: 'open' }]],
            [x('Access to services', 'Доступ к сервисам', 'Piekļuve pakalpojumiem'), t.none],
          ],
        },
      ],
      acts: {
        confirm: {
          text: x('Confirm', 'Подтвердить', 'Apstiprināt'),
          says: x('Atlas is registered to you with this one instance. It still has no access anywhere.', 'Atlas регистрируется на вас с этим одним экземпляром. Доступа он по-прежнему никуда не имеет.', 'Atlas tiek reģistrēts uz jums ar šo vienu eksemplāru. Piekļuves tam joprojām nekur nav.'),
        },
        decline: {
          text: x('Decline', 'Отклонить', 'Noraidīt'),
          says: x('No agent is created. The request is closed and stays in your history.', 'Агент не создаётся. Заявка закрывается и остаётся в вашей истории.', 'Aģents netiek izveidots. Pieteikums tiek slēgts un paliek jūsu vēsturē.'),
        },
      },
    }),
    created: () => ({
      title: x('Atlas is registered', 'Atlas зарегистрирован', 'Atlas ir reģistrēts'),
      lead: x('It has no access anywhere yet. That is a complete result: connect a service when you need one.', 'Доступа у него пока нет никуда. Это законченный результат: подключите сервис, когда он понадобится.', 'Piekļuves tam vēl nekur nav. Tas ir pabeigts rezultāts: pievienojiet pakalpojumu, kad to vajadzēs.'),
      marks: [
        [x('Ownership', 'Владение', 'Īpašumtiesības'), { text: x('Confirmed by you', 'Подтверждено вами', 'Jūsu apstiprinātas'), tone: 'held' }],
        [x('Instance', 'Экземпляр', 'Eksemplārs'), { text: x('Laptop, active', 'Ноутбук, активен', 'Klēpjdators, aktīvs'), tone: 'lit' }],
        [t.cols.publisher, { text: t.verified, tone: 'held' }],
        [t.cols.connections, { text: t.none, tone: 'open' }],
      ],
      blocks: [],
      acts: { 'choose-service': { text: x('Choose a service', 'Выбрать сервис', 'Izvēlēties pakalpojumu'), kind: 'primary' }, open: t.open },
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
            [x('The same key with other content', 'Тот же ключ с другим содержимым', 'Tā pati atslēga ar citu saturu'), x('Refused as a conflict', 'Отклоняется как конфликт', 'Tiek noraidīts kā konflikts')],
          ],
        },
      ],
      acts: { open: t.open },
    }),
    expired: () => ({
      title: x('The request expired', 'Срок заявки истёк', 'Pieteikuma termiņš beidzās'),
      lead: x('The code no longer works and no agent was created. The request stays in your history.', 'Код больше не действует, агент не создан. Заявка остаётся в вашей истории.', 'Kods vairs nedarbojas, un aģents nav izveidots. Pieteikums paliek jūsu vēsturē.'),
      blocks: [{ kind: 'facts', rows: [[x('Code', 'Код', 'Kods'), { text: CODE, code: true }], [x('Expired', 'Истёк', 'Beidzās'), d.now]] }],
      acts: { restart },
    }),
    'two-devices': () => ({
      title,
      top: [
        steps(5),
        {
          kind: 'notice',
          title: x('Also open on your phone', 'Открыто и на вашем телефоне', 'Atvērts arī jūsu tālrunī'),
          text: x('Both devices show the same saved step. The first confirmation decides; the other device then shows that result.', 'Оба устройства показывают один сохранённый шаг. Решает первое подтверждение; второе устройство покажет этот результат.', 'Abas ierīces rāda vienu saglabāto soli. Izšķir pirmais apstiprinājums; otra ierīce pēc tam rāda šo rezultātu.'),
        },
      ],
      blocks: [{ kind: 'facts', rows: [[x('Saved step', 'Сохранённый шаг', 'Saglabātais solis'), x('Confirmation', 'Подтверждение', 'Apstiprinājums')], [x('Saved', 'Сохранено', 'Saglabāts'), d.now]] }],
      acts: { continue: x('Continue here', 'Продолжить здесь', 'Turpināt šeit') },
    }),
    'issuer-unavailable': () => ({
      title,
      top: [
        steps(4),
        {
          kind: 'notice',
          alert: true,
          title: x('The issuer does not answer', 'Издающий узел не отвечает', 'Izdevējmezgls neatbild'),
          text: x('Nothing was issued. Your answers are saved, so a retry starts from this step.', 'Ничего не выпущено. Ваши ответы сохранены, повтор начнётся с этого шага.', 'Nekas nav izdots. Jūsu atbildes ir saglabātas, atkārtojums sāksies no šī soļa.'),
        },
      ],
      blocks: [{ kind: 'facts', rows: [[x('Last attempt', 'Последняя попытка', 'Pēdējais mēģinājums'), d.now], [x('Saved', 'Сохранено', 'Saglabāts'), x('Owner, details, privacy, method', 'Владелец, сведения, приватность, способ', 'Īpašnieks, ziņas, privātums, veids')]] }],
      acts: { retry: x('Retry', 'Повторить', 'Mēģināt vēlreiz') },
    }),
    'instance-mismatch': () => ({
      title,
      top: [
        steps(4),
        {
          kind: 'notice',
          alert: true,
          title: x('Another instance answered', 'Ответил другой экземпляр', 'Atbildēja cits eksemplārs'),
          text: x('The key that signed the challenge is not the key you registered. No agent was created.', 'Вызов подписан не тем ключом, который вы регистрировали. Агент не создан.', 'Izaicinājumu parakstīja cita atslēga, nevis jūsu reģistrētā. Aģents nav izveidots.'),
        },
      ],
      blocks: [{ kind: 'facts', rows: [[x('Expected key', 'Ожидался ключ', 'Gaidītā atslēga'), { text: KEY.laptop, code: true }], [x('Key that answered', 'Ответил ключ', 'Atbildējusī atslēga'), { text: KEY.server, code: true }]] }],
      acts: { restart: x('Choose the method again', 'Выбрать способ заново', 'Izvēlēties veidu vēlreiz') },
    }),
    declined: () => ({
      title: x('You declined', 'Вы отклонили заявку', 'Jūs noraidījāt pieteikumu'),
      lead: x('No agent was created and nothing received any rights. The closed request stays in your history.', 'Агент не создан, прав никто не получил. Закрытая заявка остаётся в вашей истории.', 'Aģents nav izveidots, un neviens nav saņēmis tiesības. Slēgtais pieteikums paliek jūsu vēsturē.'),
      blocks: [],
      acts: { restart: x('Start a new registration', 'Начать новую регистрацию', 'Sākt jaunu reģistrāciju') },
    }),
    resume: () => ({
      title,
      top: [
        steps(3),
        {
          kind: 'notice',
          title: x('Three steps were saved', 'Сохранено три шага', 'Saglabāti trīs soļi'),
          text: x('The connection was lost at 13:23 EET. Nothing has to be entered again.', 'Соединение пропало в 13:23 EET. Заново ничего вводить не нужно.', 'Savienojums pazuda 13:23 EET. Nekas nav jāievada vēlreiz.'),
        },
      ],
      blocks: [],
      acts: { continue: { text: x('Continue', 'Продолжить', 'Turpināt'), kind: 'primary' } },
    }),
  };
  return states[state]?.();
};

const claim: AppBuild = (state, locale) => {
  const x = say3(locale);
  const t = words(locale);
  const d = when(locale);
  const back = [{ text: t.toAgents, href: at(locale, 'D09-AGENTS/list') }];
  // What the installation itself is shown: it has no owner yet, so there is no cabinet around it.
  const closed = (title: string, lead: string): AppSpec => ({ surface: 'gate', title, lead, blocks: [{ kind: 'facts', rows: [[x('Code', 'Код', 'Kods'), { text: CODE, code: true }]] }] });
  const states: Record<string, () => AppSpec> = {
    waiting: () => ({
      surface: 'gate',
      title: x('Waiting for an owner', 'Ждём владельца', 'Gaida īpašnieku'),
      lead: x('This installation asked to be registered. It has no rights until an owner confirms it.', 'Эта установка попросила регистрацию. Пока владелец её не подтвердит, прав у неё нет.', 'Šī instalācija lūdza reģistrāciju. Kamēr īpašnieks to neapstiprina, tai nav tiesību.'),
      blocks: [
        {
          kind: 'device',
          address: 'pactlatch.example/agents/claim',
          code: CODE,
          left: x('Valid for 14 minutes', 'Действует ещё 14 минут', 'Derīgs vēl 14 minūtes'),
          alt: x('Give the owner this address and this code. No QR code is needed.', 'Передайте владельцу этот адрес и этот код. QR-код не нужен.', 'Nododiet īpašniekam šo adresi un šo kodu. QR kods nav vajadzīgs.'),
          copy: t.copy,
        },
        { kind: 'facts', rows: [[x('State', 'Состояние', 'Stāvoklis'), { text: x('Waiting for the owner', 'Ждёт владельца', 'Gaida īpašnieku'), tone: 'open' }]] },
      ],
      acts: { cancel: { text: x('Cancel the request', 'Отменить заявку', 'Atcelt pieteikumu'), kind: 'quiet' } },
    }),
    review: () => ({
      title: x('An installation says it is yours', 'Установка называет вас владельцем', 'Instalācija jūs sauc par īpašnieku'),
      lead: x('You opened this with a one-time code. Confirm only if you started this installation yourself.', 'Вы открыли это по одноразовому коду. Подтверждайте, только если сами запустили эту установку.', 'Jūs to atvērāt ar vienreizēju kodu. Apstipriniet tikai tad, ja pats palaidāt šo instalāciju.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Purpose', 'Назначение', 'Mērķis'), t.purpose],
            [x('Instance', 'Экземпляр', 'Eksemplārs'), [t.server, { text: KEY.server, code: true }]],
            [t.cols.publisher, [agent.publisher, { text: t.verified, tone: 'held' }]],
            [x('Started', 'Начата', 'Sākts'), d.earlier],
            [x('Confirming creates', 'Подтверждение создаёт', 'Apstiprinot tiek izveidots'), x('One agent, Atlas, with this instance', 'Одного агента Atlas с этим экземпляром', 'Viens aģents Atlas ar šo eksemplāru')],
            [x('Access to services', 'Доступ к сервисам', 'Piekļuve pakalpojumiem'), t.none],
          ],
        },
      ],
      acts: {
        claim: {
          text: x('This is mine', 'Это моя установка', 'Tā ir mana'),
          says: x('Atlas is registered to you, the same way as through the wizard. No service gets access.', 'Atlas регистрируется на вас так же, как при регистрации через мастер. Доступа не получает ни один сервис.', 'Atlas tiek reģistrēts uz jums tāpat kā ar vedni. Neviens pakalpojums neiegūst piekļuvi.'),
        },
        decline: {
          text: x('Not mine', 'Не моя', 'Nav mana'),
          says: x('No agent is created. The installation learns only that the request was declined.', 'Агент не создаётся. Установка узнаёт только то, что заявка отклонена.', 'Aģents netiek izveidots. Instalācija uzzina tikai to, ka pieteikums ir noraidīts.'),
        },
      },
    }),
    claimed: () => ({
      title: x('Atlas is registered', 'Atlas зарегистрирован', 'Atlas ir reģistrēts'),
      lead: x('This is the same record the wizard creates. The claim gave no access to any service.', 'Это та же запись, что создаёт мастер. Заявка не дала доступа ни к одному сервису.', 'Tas ir tāds pats ieraksts, kādu izveido vednis. Pieteikums nedeva piekļuvi nevienam pakalpojumam.'),
      marks: [
        [x('Ownership', 'Владение', 'Īpašumtiesības'), { text: x('Confirmed by you', 'Подтверждено вами', 'Jūsu apstiprinātas'), tone: 'held' }],
        [x('Instance', 'Экземпляр', 'Eksemplārs'), { text: x('Server, active', 'Сервер, активен', 'Serveris, aktīvs'), tone: 'lit' }],
        [t.cols.publisher, { text: t.verified, tone: 'held' }],
        [t.cols.connections, { text: t.none, tone: 'open' }],
      ],
      blocks: [],
      acts: { open: t.open },
    }),
    declined: () => ({
      title: x('You declined the request', 'Вы отклонили заявку', 'Jūs noraidījāt pieteikumu'),
      lead: x('No agent was created and the installation received no rights.', 'Агент не создан, прав установка не получила.', 'Aģents nav izveidots, un instalācija nav saņēmusi tiesības.'),
      blocks: [],
      extra: back,
    }),
    cancelled: () => closed(x('The request was cancelled', 'Заявка отменена', 'Pieteikums atcelts'), x('The installation cancelled it. The code no longer works.', 'Её отменила установка. Код больше не действует.', 'To atcēla instalācija. Kods vairs nedarbojas.')),
    expired: () => closed(x('The request expired', 'Срок заявки истёк', 'Pieteikuma termiņš beidzās'), x('It was removed after 15 minutes. The code cannot be used again.', 'Она удалена через 15 минут. Код нельзя использовать повторно.', 'Tas tika dzēsts pēc 15 minūtēm. Kodu nevar izmantot atkārtoti.')),
    'code-used': () => ({
      surface: 'gate',
      title: x('This code cannot be used', 'Этот код использовать нельзя', 'Šo kodu nevar izmantot'),
      lead: x('It was used already, or it belongs to another request. Nothing about that request is shown.', 'Он уже использован либо относится к другой заявке. О той заявке ничего не показано.', 'Tas jau ir izmantots vai pieder citam pieteikumam. Par to pieteikumu nekas netiek rādīts.'),
      blocks: [],
    }),
    quota: () => ({
      surface: 'gate',
      title: x('Too many requests', 'Слишком много заявок', 'Pārāk daudz pieteikumu'),
      lead: x('Nothing was created. Try again after the time below.', 'Ничего не создано. Повторите после указанного времени.', 'Nekas nav izveidots. Mēģiniet vēlreiz pēc norādītā laika.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Limit', 'Предел', 'Robeža'), x('5 requests without an owner per hour from one address', '5 заявок без владельца в час с одного адреса', '5 pieteikumi bez īpašnieka stundā no vienas adreses')],
            [x('Why', 'Почему', 'Kāpēc'), x('A request without an owner costs nothing to send, so their number is limited.', 'Заявку без владельца можно отправить бесплатно, поэтому их число ограничено.', 'Pieteikumu bez īpašnieka var nosūtīt bez maksas, tāpēc to skaits ir ierobežots.')],
            [x('Try again', 'Повторить можно', 'Mēģināt vēlreiz'), x('after 15:10 EET', 'после 15:10 EET', 'pēc 15:10 EET')],
          ],
        },
      ],
    }),
  };
  return states[state]?.();
};

const bulk: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const title = x('Import agents', 'Импорт агентов', 'Aģentu imports');
  const frame = { org: ORG.name };
  const row = x('Row', 'Строка', 'Rinda');
  const result = x('Result', 'Результат', 'Rezultāts');
  const names = ['Atlas', 'Courier', 'Ledger', 'Scout'];
  const table = (caption: string, last: string, cells: Cell[]): Block => ({
    kind: 'table',
    caption,
    head: [row, t.cols.agent, x('Instance', 'Экземпляр', 'Eksemplārs'), last],
    rows: names.map((name, n) => ({ cells: [String(n + 1), name, n % 2 ? t.server : t.laptop, cells[n]] })),
  });
  const file = { text: 'fernhill-agents.json', code: true };
  const states: Record<string, () => AppSpec> = {
    upload: () => ({
      title,
      frame,
      lead: x(`Register several agents of ${ORG.name} from one manifest. Nothing is registered at this step.`, `Зарегистрируйте несколько агентов ${ORG.name} по одному манифесту. На этом шаге ничего не регистрируется.`, `Reģistrējiet vairākus ${ORG.name} aģentus no viena manifesta. Šajā solī nekas netiek reģistrēts.`),
      blocks: [
        {
          kind: 'form',
          action: w.to('preview'),
          submit: x('Preview the rows', 'Показать строки', 'Priekšskatīt rindas'),
          fields: [{ name: 'manifest', label: x('Manifest', 'Манифест', 'Manifests'), type: 'file', required: true, hint: x('JSON or YAML, up to 200 rows. Each row names an agent, its instance and its public key.', 'JSON или YAML, до 200 строк. В каждой строке — агент, его экземпляр и открытый ключ.', 'JSON vai YAML, līdz 200 rindām. Katrā rindā ir aģents, tā eksemplārs un publiskā atslēga.') }],
        },
      ],
    }),
    preview: () => ({
      title,
      frame,
      lead: x('Check every row. Nothing is created until you start.', 'Проверьте каждую строку. До запуска ничего не создаётся.', 'Pārbaudiet katru rindu. Līdz palaišanai nekas netiek izveidots.'),
      blocks: [
        { kind: 'facts', rows: [[x('File', 'Файл', 'Fails'), file]] },
        table(x('4 rows, nothing created yet', '4 строки, пока ничего не создано', '4 rindas, vēl nekas nav izveidots'), x('If you start', 'Если запустить', 'Ja palaidīsiet'), [
          x('Will be created', 'Будет создан', 'Tiks izveidots'),
          x('Already exists, will be skipped', 'Уже есть, будет пропущен', 'Jau pastāv, tiks izlaists'),
          x('Will be created', 'Будет создан', 'Tiks izveidots'),
          x('Will be created', 'Будет создан', 'Tiks izveidots'),
        ]),
      ],
      acts: { run: { text: x('Register 3 agents', 'Зарегистрировать 3 агентов', 'Reģistrēt 3 aģentus'), kind: 'primary' } },
    }),
    running: () => ({
      title,
      frame,
      lead: x('Each row has its own state. A finished row is never run again.', 'У каждой строки своё состояние. Завершённая строка повторно не выполняется.', 'Katrai rindai ir savs stāvoklis. Pabeigta rinda netiek izpildīta atkārtoti.'),
      blocks: [
        table(x('2 of 4 rows finished', 'Завершено 2 строки из 4', 'Pabeigtas 2 no 4 rindām'), x('State', 'Состояние', 'Stāvoklis'), [
          { text: x('Created', 'Создан', 'Izveidots'), tone: 'held' },
          { text: x('Skipped, identical', 'Пропущен, идентичен', 'Izlaists, identisks'), tone: 'over' },
          { text: x('Running', 'Выполняется', 'Izpildās'), tone: 'lit' },
          { text: x('Waiting', 'Ожидает', 'Gaida'), tone: 'open' },
        ]),
      ],
      events: { done: x('Every row finished', 'Все строки завершены', 'Visas rindas pabeigtas') },
    }),
    report: () => ({
      title,
      frame,
      lead: x('2 created, 1 skipped, 1 failed. The failed row can be run again without touching the others.', 'Создано 2, пропущен 1, с ошибкой 1. Строку с ошибкой можно повторить, не трогая остальные.', 'Izveidoti 2, izlaists 1, neizdevās 1. Neizdevušos rindu var atkārtot, neskarot pārējās.'),
      blocks: [
        table(x('Report for 4 rows', 'Отчёт по 4 строкам', 'Pārskats par 4 rindām'), result, [
          { text: x('Created', 'Создан', 'Izveidots'), tone: 'held' },
          { text: x('Skipped, identical', 'Пропущен, идентичен', 'Izlaists, identisks'), tone: 'over' },
          { text: x('Created', 'Создан', 'Izveidots'), tone: 'held' },
          { text: x('Failed', 'Ошибка', 'Neizdevās'), tone: 'alert', note: x('The publisher domain did not answer', 'Домен издателя не ответил', 'Izdevēja domēns neatbildēja') },
        ]),
      ],
      acts: { 'retry-unfinished': x('Retry 1 row', 'Повторить 1 строку', 'Atkārtot 1 rindu') },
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
            [row, '3'],
            [x('Field', 'Поле', 'Lauks'), { text: 'instance.public_key', code: true }],
            [x('Problem', 'Проблема', 'Problēma'), x('Missing. Every row needs the public key of its instance.', 'Отсутствует. В каждой строке нужен открытый ключ экземпляра.', 'Trūkst. Katrā rindā vajadzīga eksemplāra publiskā atslēga.')],
          ],
        },
      ],
      extra: [{ text: x('Choose another file', 'Выбрать другой файл', 'Izvēlēties citu failu'), href: w.state('upload'), kind: 'quiet' }],
    }),
  };
  return states[state]?.();
};

const recovery: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const d = when(locale);
  const crumb = agent.name;
  const title = x('Recover Atlas', 'Восстановление Atlas', 'Atlas atkopšana');
  const states: Record<string, () => AppSpec> = {
    start: () => ({
      title,
      crumb,
      lead: x('Use this when an installation, every key, or the issuer is lost.', 'Используйте это, если потеряна установка, все ключи или издающий узел.', 'Izmantojiet to, ja ir zaudēta instalācija, visas atslēgas vai izdevējmezgls.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('What stays revoked', 'Что остаётся отозванным', 'Kas paliek atsaukts'), x('A lost key is revoked for good. You confirm a new key in its place.', 'Потерянный ключ отзывается навсегда. Вместо него вы подтверждаете новый.', 'Zaudēta atslēga tiek atsaukta uz visiem laikiem. Tās vietā jūs apstiprināt jaunu.')],
            [x('Proof that is accepted', 'Какое подтверждение принимается', 'Kāds pierādījums tiek pieņemts'), x('Your signed-in session and a recovery code, or the curator of the organization.', 'Ваш сеанс входа и код восстановления либо куратор организации.', 'Jūsu pierakstīšanās sesija un atkopšanas kods vai organizācijas kurators.')],
            [x('Consents', 'Согласия', 'Piekrišanas'), x('Not carried over. Each service asks again.', 'Не переносятся. Каждый сервис спросит заново.', 'Netiek pārnestas. Katrs pakalpojums jautās vēlreiz.')],
          ],
        },
        {
          kind: 'form',
          action: w.to('submit'),
          submit: x('Send the request', 'Отправить заявку', 'Nosūtīt pieteikumu'),
          cancel: { text: x('Cancel', 'Отменить', 'Atcelt'), href: at(locale, 'D10-AGENT/overview'), kind: 'quiet' },
          fields: [
            {
              name: 'lost',
              label: x('What was lost', 'Что потеряно', 'Kas ir zaudēts'),
              value: 'one',
              choices: [
                ['one', x('One installation', 'Одна установка', 'Viena instalācija'), x('Its key is revoked. The other instances keep working.', 'Её ключ отзывается. Остальные экземпляры продолжают работать.', 'Tās atslēga tiek atsaukta. Pārējie eksemplāri turpina darboties.')],
                ['all', x('Every key', 'Все ключи', 'Visas atslēgas'), x('Every instance is revoked and ownership is proved again.', 'Отзываются все экземпляры, владение подтверждается заново.', 'Visi eksemplāri tiek atsaukti, un īpašumtiesības tiek pierādītas no jauna.')],
                ['issuer', x('The issuer', 'Издающий узел', 'Izdevējmezgls'), x('Each service confirms Atlas again by its own procedure.', 'Каждый сервис подтверждает Atlas заново по своей процедуре.', 'Katrs pakalpojums apstiprina Atlas no jauna pēc savas kārtības.')],
              ],
            },
          ],
        },
      ],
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
            [x('Next step', 'Следующий шаг', 'Nākamais solis'), x('Enter the recovery code on a device where you are signed in.', 'Введите код восстановления на устройстве, где вы вошли.', 'Ievadiet atkopšanas kodu ierīcē, kurā esat pierakstījies.')],
            [x('Deadline', 'Срок', 'Termiņš'), d.until],
            [x('Lost', 'Потеряно', 'Zaudēts'), x('One installation: Server', 'Одна установка: Сервер', 'Viena instalācija: Serveris')],
          ],
        },
      ],
      events: { confirmed: x('Ownership was confirmed', 'Владение подтверждено', 'Īpašumtiesības apstiprinātas'), rejected: x('Ownership was not confirmed', 'Владение не подтверждено', 'Īpašumtiesības nav apstiprinātas') },
    }),
    restored: () => ({
      title: x('Atlas has a new key', 'У Atlas новый ключ', 'Atlas ir jauna atslēga'),
      crumb,
      lead: x('Ownership was confirmed again under a new key. Nothing that was revoked came back.', 'Владение подтверждено заново с новым ключом. Ничто отозванное не вернулось.', 'Īpašumtiesības apstiprinātas no jauna ar jaunu atslēgu. Nekas atsauktais nav atgriezies.'),
      marks: [
        [x('New instance', 'Новый экземпляр', 'Jauns eksemplārs'), { text: x('Server, active', 'Сервер, активен', 'Serveris, aktīvs'), tone: 'lit' }],
        [x('Old key', 'Старый ключ', 'Vecā atslēga'), { text: x('Revoked for good', 'Отозван навсегда', 'Atsaukta uz visiem laikiem'), tone: 'over' }],
        [x('Consents', 'Согласия', 'Piekrišanas'), { text: x('Not carried over', 'Не перенесены', 'Nav pārnestas'), tone: 'open' }],
      ],
      blocks: [],
      acts: { open: x('Open instances', 'Открыть экземпляры', 'Atvērt eksemplārus') },
    }),
    unconfirmed: () => ({
      title: x('Ownership was not confirmed', 'Владение не подтверждено', 'Īpašumtiesības nav apstiprinātas'),
      crumb,
      lead: x('No right was granted. Nobody else was told who applied.', 'Ни одно право не выдано. Никому не сообщено, кто подавал заявку.', 'Neviena tiesība nav piešķirta. Nevienam nav paziņots, kas iesniedza pieteikumu.'),
      blocks: [{ kind: 'facts', rows: [[x('Reason', 'Причина', 'Iemesls'), x('The recovery code did not match.', 'Код восстановления не совпал.', 'Atkopšanas kods nesakrita.')], [x('Decided', 'Решено', 'Izlemts'), d.now]] }],
      acts: { appeal: x('Appeal the decision', 'Обжаловать решение', 'Pārsūdzēt lēmumu') },
    }),
    'issuer-gone': () => ({
      title: x('The issuer stopped working', 'Издающий узел прекратил работу', 'Izdevējmezgls pārtrauca darbu'),
      crumb,
      lead: x('Nothing moves by itself. Each service confirms Atlas again by its own procedure.', 'Само ничего не переносится. Каждый сервис подтверждает Atlas заново по своей процедуре.', 'Nekas nepārceļas pats. Katrs pakalpojums apstiprina Atlas no jauna pēc savas kārtības.'),
      blocks: [
        {
          kind: 'table',
          caption: x('3 services to confirm again', '3 сервиса для повторного подтверждения', '3 pakalpojumi, kas jāapstiprina no jauna'),
          head: [x('Service', 'Сервис', 'Pakalpojums'), x('What it asks', 'Что он просит', 'Ko tas prasa'), x('State', 'Состояние', 'Stāvoklis')],
          rows: [
            { cells: ['Quay Forum', x('Sign in at the forum again', 'Войти на форум заново', 'Pierakstīties forumā vēlreiz'), { text: x('Not started', 'Не начато', 'Nav sākts'), tone: 'open' }] },
            { cells: ['Hotel Linden', x('A code sent by the hotel', 'Код, присланный отелем', 'Viesnīcas atsūtīts kods'), { text: x('Not started', 'Не начато', 'Nav sākts'), tone: 'open' }] },
            { cells: ['Paper Lantern', x('No local procedure', 'Местной процедуры нет', 'Vietējās kārtības nav'), { text: x('Cannot be moved', 'Перенести нельзя', 'Nevar pārcelt'), tone: 'over' }] },
          ],
        },
      ],
      acts: { migrate: x('Plan the move', 'Спланировать перенос', 'Plānot pārcelšanu') },
    }),
  };
  return states[state]?.();
};

export const d09: Record<string, Entry> = {
  'D09-AGENTS': { build: agents, frame: 'console', nav: 'agents', base: 'list', noun: ['your agents', 'ваши агенты', 'jūsu aģenti'], part: ['The last activity of each agent', 'последняя активность каждого агента', 'katra aģenta pēdējā darbība'] },
  'D09-NEW': { build: register, frame: 'console', nav: 'agents', base: 'details', noun: ['the registration', 'регистрация', 'reģistrācija'], part: ['The list of known publishers', 'список известных издателей', 'zināmo izdevēju saraksts'] },
  'D09-CLAIM': { build: claim, frame: 'console', nav: 'agents', base: 'review', noun: ['the request', 'заявка', 'pieteikums'], part: ['The history of this request', 'история этой заявки', 'šī pieteikuma vēsture'] },
  'D09-IMPORT': { build: bulk, frame: 'console', nav: 'agents', base: 'upload', noun: ['the import', 'импорт', 'imports'], part: ['The publisher checks', 'проверки издателей', 'izdevēju pārbaudes'] },
  'D09-RECOVERY': { build: recovery, frame: 'console', nav: 'agents', base: 'start', noun: ['the recovery request', 'заявка на восстановление', 'atkopšanas pieteikums'], part: ['The list of instances', 'список экземпляров', 'eksemplāru saraksts'] },
};
