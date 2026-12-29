// D16: the page a site owner starts from. Which profile to take first, which package, which account model, what L1 needs alone, and what exists when no plugin fits.
// Every platform version, package version and evidence level comes from the hosts of D07 and the K05 card: all of it is demonstration data, and the page that shows it says so.
import { HOSTS, HOST_IDS, PKG_VERSION, pick3 } from '../../app/copy/hosts';
import { proof } from '../../app/copy/proof';
import type { Locale } from '../../system/shared/fixture';
import { to } from '../routes';
import { facts, say3, type Block, type Build, type Cell, type Link, type PageSpec, type Row, type Section } from '../spec';

type Say = ReturnType<typeof say3>;
type Item = Extract<Block, { kind: 'levels' }>['items'][number];
type LevelId = Item['id'];
const SCREEN = 'D16-AGENT-LOGIN';
const LEVELS: LevelId[] = ['l1', 'l2', 'l3', 'l4', 'observe'];
const row = (...cells: Cell[]): Row => ({ cells });

// The seal of the five rings. A page says which of them it is about: a ring that is on is lit, every other one is waited for.
const seal = (x: Say, each: (id: LevelId) => [Item['ring'], string]): Block => {
  const says: Record<LevelId, [string, string]> = {
    l1: ['L1 Identity', x('An agent signs in as itself.', 'Агент входит как отдельный участник.', 'Aģents pierakstās kā atsevišķs dalībnieks.')],
    l2: ['L2 Access', x('It acts for a person or a role.', 'Действует от имени человека или роли.', 'Rīkojas cilvēka vai lomas vārdā.')],
    l3: ['L3 Actions', x('It does what a person approved.', 'Делает то, что одобрил человек.', 'Dara to, ko cilvēks apstiprinājis.')],
    l4: ['L4 Verification', x('The result is proven and delivered.', 'Результат доказан и доставлен.', 'Rezultāts ir pierādīts un piegādāts.')],
    observe: [x('Observe: read only', 'Режим наблюдения (observe)', 'Novērošanas režīms (observe)'), x('It checks an operation that already exists.', 'Проверяет уже существующую операцию.', 'Pārbauda jau esošu darbību.')],
  };
  return {
    kind: 'levels',
    label: x('Profiles', 'Профили', 'Profili'),
    items: LEVELS.map((id): Item => {
      const [ring, text] = each(id);
      return { id, name: says[id][0], says: says[id][1], status: { text, tone: ring === 'on' ? 'lit' : 'open' }, ring };
    }),
  };
};

// The five states are one topic: each page ends with the way to the other four.
const others = (x: Say, locale: Locale, current: string, more: [string, Cell][] = []): Section => {
  const all: [string, string, string][] = [
    ['choose', x('Which profile', 'Какой профиль', 'Kurš profils'), x('L1 to L4 or observe', 'L1–L4 или observe', 'L1–L4 vai observe')],
    ['packages', x('Which package', 'Какой пакет', 'Kura pakotne'), x('Plugin, SDK, sidecar or REST', 'Плагин, SDK, sidecar или REST', 'Spraudnis, SDK, sidecar vai REST')],
    ['models', x('Which account model', 'Какая модель аккаунта', 'Kurš konta modelis'), x('Member, link or service role', 'Участник, привязка или служебная роль', 'Dalībnieks, saite vai dienesta loma')],
    ['l1-alone', x('Is L1 enough', 'Хватит ли L1', 'Vai pietiek ar L1'), x('What L1 needs and what works', 'Что нужно для L1 и что работает', 'Kas vajadzīgs L1 un kas darbojas')],
    ['unknown-rest', x('No plugin fits', 'Плагина нет', 'Spraudņa nav'), x('An unknown REST service, or reading only', 'Неизвестный REST-сервис или только чтение', 'Nezināms REST pakalpojums vai tikai lasīšana')],
  ];
  return facts('more', {
    title: x('Other questions', 'Другие вопросы', 'Citi jautājumi'),
    rows: [...all.filter(([id]) => id !== current).map(([id, name, text]): [string, Cell] => [name, { text, href: to(locale, `${SCREEN}/${id}`) }]), ...more],
  });
};

export const login: Build = (state, locale) => {
  const x = say3(locale);
  const p = proof(locale);
  const start: Link = { text: x('Start the setup', 'Начать настройку', 'Sākt iestatīšanu'), href: to(locale, 'D16-WIZARD/goal') };
  const sandbox: Link = { text: x('Try the sandbox', 'Открыть песочницу', 'Izmēģināt smilškasti'), href: to(locale, 'D16-SANDBOX/owner-side'), kind: 'quiet' };
  const compat = (kind?: Link['kind']): Link => ({ text: x('Compatibility', 'Совместимость', 'Saderība'), href: to(locale, 'D03-COMPATIBILITY/matrix'), kind });
  const all = (kind?: Link['kind']): Link => ({ text: x('All integrations', 'Все интеграции', 'Visas integrācijas'), href: to(locale, 'D03-INTEGRATIONS/all'), kind });
  const observe = x('Observe: read only', 'Режим наблюдения (observe)', 'Novērošanas režīms (observe)');
  const notNeeded = x('Not needed', 'Не нужен', 'Nav vajadzīgs');

  const pages: Record<string, () => PageSpec> = {
    choose: () => ({
      title: x('Add agent sign-in to your site', 'Вход агентов на вашем сайте', 'Aģentu pierakstīšanās jūsu vietnē'),
      lead: x('Start with L1: an agent registers and signs in as itself.', 'Начните с L1: агент регистрируется и входит как отдельный участник.', 'Sāciet ar L1: aģents reģistrējas un pierakstās kā atsevišķs dalībnieks.'),
      acts: [start, sandbox],
      figure: seal(x, (id) => (id === 'l1' ? ['on', x('Start here', 'Начните здесь', 'Sāciet šeit')] : ['none', x('Add later', 'Добавите позже', 'Pievienosiet vēlāk')])),
      sections: [
        {
          id: 'profiles',
          title: x('Five profiles, each useful alone', 'Пять профилей, каждый полезен сам по себе', 'Pieci profili, katrs noder viens pats'),
          lead: x('Nothing above L1 is required. Add the next one when you need it.', 'Выше L1 ничего не обязательно. Следующий добавляйте, когда он понадобится.', 'Virs L1 nekas nav obligāts. Nākamo pievienojiet, kad tas būs vajadzīgs.'),
          blocks: [
            {
              kind: 'table',
              caption: x('What each profile gives, what you install and how you know it works', 'Что даёт каждый профиль, что вы устанавливаете и как понять, что он работает', 'Ko dod katrs profils, ko jūs instalējat un kā zināt, ka tas darbojas'),
              head: [x('Profile', 'Профиль', 'Profils'), x('It gives', 'Что даёт', 'Ko dod'), x('You install', 'Что вы ставите', 'Ko instalējat'), x('First success', 'Первый успех', 'Pirmais panākums')],
              rows: [
                row(
                  'L1 Identity',
                  x('A separate agent registers and signs in again', 'Отдельный агент регистрируется и входит повторно', 'Atsevišķs aģents reģistrējas un pierakstās atkārtoti'),
                  x('A verifying plugin or SDK, a trusted publisher, a local mapping', 'Проверяющий плагин или SDK, доверенный издатель, локальное сопоставление', 'Pārbaudošs spraudnis vai SDK, uzticams izdevējs, lokāls kartējums'),
                  x('One local member marked "agent", found again, blocked when you say', 'Один местный участник с отметкой «агент», повторный вход, блокировка по вашему решению', 'Viens vietējais dalībnieks ar atzīmi «aģents», atkārtota pierakstīšanās, bloķēšana pēc jūsu lēmuma'),
                ),
                row(
                  'L2 Access',
                  x('A link to a person or a company role, and revocation', 'Связь с человеком или корпоративной ролью и отзыв', 'Saite ar cilvēku vai uzņēmuma lomu un atsaukšana'),
                  x('L1 or an adapter to your identity provider, consent, a check of authority', 'L1 или адаптер вашего провайдера идентичности, согласие, проверка полномочий', 'L1 vai jūsu identitātes sniedzēja adapteris, piekrišana, pilnvaru pārbaude'),
                  x('An allowed read, a refused extra right, a revocation that leaves the person signed in', 'Разрешённое чтение, отказ в лишнем праве, отзыв без выхода человека', 'Atļauta lasīšana, atteikta lieka tiesība, atsaukšana, neizrakstot cilvēku'),
                ),
                row(
                  'L3 Actions',
                  x('A limited grant and approval of exact terms', 'Ограниченное поручение и согласование точных условий', 'Ierobežots pilnvarojums un precīzu noteikumu saskaņošana'),
                  x('L2, a catalogue, a policy and an action handler', 'L2, каталог, политика и обработчик действий', 'L2, katalogs, politika un darbību apstrādātājs'),
                  x('A new price needs a new decision. An approved action runs once', 'Новая цена требует нового решения. Одобренное действие выполняется один раз', 'Jauna cena prasa jaunu lēmumu. Apstiprināta darbība notiek vienreiz'),
                ),
                row(
                  'L4 Verification',
                  x('Proof of the result, delivery and investigation', 'Доказательство результата, доставка и расследование', 'Rezultāta pierādījums, piegāde un izmeklēšana'),
                  x('A contract to read facts and to deliver. To execute, L3 as well', 'Контракт чтения фактов и доставки. Для исполнения нужен ещё L3', 'Faktu nolasīšanas un piegādes līgums. Izpildei vajag arī L3'),
                  x('The fact, the differences, a receipt and its acknowledgement, with no second effect', 'Факт, различия, квитанция и её подтверждение, без повторного эффекта', 'Fakts, atšķirības, kvīts un tās apstiprinājums, bez atkārtotas ietekmes'),
                ),
                row(
                  observe,
                  x('A check of an operation that already exists', 'Проверка уже существующей операции', 'Jau esošas darbības pārbaude'),
                  x('The read contract only. No right to write', 'Только контракт чтения. Права записи нет', 'Tikai nolasīšanas līgums. Rakstīšanas tiesību nav'),
                  x('A receipt for an existing order or post, with nothing run again', 'Квитанция для существующего заказа или записи, ничего не запускается повторно', 'Kvīts esošam pasūtījumam vai ierakstam, nekas netiek palaists atkārtoti'),
                ),
              ],
            },
          ],
        },
        others(x, locale, 'choose', [[x('Already connected', 'Уже подключены', 'Jau pieslēgts'), { text: x('Add or remove a profile', 'Добавить или убрать профиль', 'Pievienot vai noņemt profilu'), href: to(locale, 'D16-PROFILES/current') }]]),
      ],
    }),

    packages: () => ({
      title: x('Four ways to install it', 'Четыре способа установки', 'Četri instalēšanas veidi'),
      lead: x('A CMS plugin, an SDK, a sidecar or plain REST.', 'Плагин для CMS, SDK, sidecar или обычный REST.', 'CMS spraudnis, SDK, sidecar vai parasts REST.'),
      acts: [start, all('quiet')],
      figure: seal(x, (id) => (id === 'l1' ? ['on', x('In every package', 'В каждом пакете', 'Katrā pakotnē')] : ['asked', x('Separate dependency', 'Отдельная зависимость', 'Atsevišķa atkarība')])),
      sections: [
        {
          id: 'packages',
          title: x('What each package needs', 'Что нужно каждому пакету', 'Kas vajadzīgs katrai pakotnei'),
          blocks: [
            {
              kind: 'table',
              caption: x('Packages and their required dependencies', 'Пакеты и их обязательные зависимости', 'Pakotnes un to obligātās atkarības'),
              head: [x('Package', 'Пакет', 'Pakotne'), x('For', 'Для чего', 'Kam'), x('Required', 'Обязательно', 'Obligāti')],
              rows: [
                row(
                  x('CMS plugin', 'Плагин CMS', 'CMS spraudnis'),
                  x('A site on a CMS, shared hosting included', 'Сайт на CMS, в том числе на общем хостинге', 'Vietne uz CMS, arī koplietošanas mitināšanā'),
                  x('PHP 8.2 or newer. No root, no compiler, no Rust or FFI', 'PHP 8.2 или новее. Без root, компилятора, Rust и FFI', 'PHP 8.2 vai jaunāks. Bez root, kompilatora, Rust un FFI'),
                ),
                row(
                  'SDK',
                  x('Your own server code', 'Ваш серверный код', 'Jūsu servera kods'),
                  x('One of Rust, Python, TypeScript, PHP, Ruby, Go, Java or .NET', 'Один из языков: Rust, Python, TypeScript, PHP, Ruby, Go, Java, .NET', 'Viena no valodām: Rust, Python, TypeScript, PHP, Ruby, Go, Java, .NET'),
                ),
                row(
                  'Sidecar',
                  x('An application you would rather not change', 'Приложение, которое вы не хотите менять', 'Lietotne, ko nevēlaties mainīt'),
                  x('One more process beside your application', 'Ещё один процесс рядом с приложением', 'Vēl viens process blakus lietotnei'),
                ),
                row('REST', x('Any language', 'Любой язык', 'Jebkura valoda'), x('An HTTP client in your own code', 'HTTP-клиент в вашем коде', 'HTTP klients jūsu kodā')),
              ],
            },
            {
              kind: 'facts',
              rows: [
                [x('In every package', 'В каждом пакете', 'Katrā pakotnē'), x('L1. Each further profile is a separate dependency', 'L1. Каждый следующий профиль ставится отдельной зависимостью', 'L1. Katrs nākamais profils ir atsevišķa atkarība')],
                [x('Decisions', 'Решения', 'Lēmumi'), x('Made on your server. A button on a page only starts the flow', 'Принимаются на вашем сервере. Кнопка на странице только запускает процесс', 'Tiek pieņemti jūsu serverī. Poga lapā tikai sāk plūsmu')],
                [x('At install', 'При установке', 'Instalējot'), x('Nothing is registered at an outside cloud', 'Во внешнем облаке ничего не регистрируется', 'Ārējā mākonī nekas netiek reģistrēts')],
              ],
            },
          ],
        },
        facts('time', {
          title: x('How connection time is measured', 'Как измеряется время подключения', 'Kā mēra pieslēgšanas laiku'),
          rows: [
            [
              x('The clock starts', 'Отсчёт начинается', 'Laiku sāk skaitīt'),
              x('From an empty environment, or from a service that already runs. The two are timed apart', 'С пустого окружения или с уже работающего сервиса. Эти два случая измеряются отдельно', 'No tukšas vides vai no jau strādājoša pakalpojuma. Abus gadījumus mēra atsevišķi'),
            ],
            [
              x('It stops for L1', 'Останавливается для L1', 'L1 gadījumā beidz'),
              x('The site accepted a first sign-in, and a repeat sign-in found the same member', 'Сайт принял первый вход, а повторный вход нашёл того же участника', 'Vietne pieņēma pirmo pierakstīšanos, un atkārtotā atrada to pašu dalībnieku'),
            ],
            [
              x('It stops for a full profile', 'Останавливается для полного профиля', 'Pilnam profilam beidz'),
              x('A first test operation, read back, with its receipt', 'Первая тестовая операция перечитана и имеет квитанцию', 'Pirmā testa darbība ir nolasīta un tai ir kvīts'),
            ],
            [
              x('Published figure', 'Опубликованное значение', 'Publicētais skaitlis'),
              { text: x('None yet', 'Пока нет', 'Vēl nav'), tone: 'open', note: x('no release was measured', 'ни один выпуск не измерялся', 'neviens laidiens nav mērīts') },
            ],
            [
              x('Not covered', 'Не входит', 'Neietilpst'),
              x("Production work with an outside API: it depends on that API's own access", 'Рабочая интеграция с внешним API: она зависит от доступа к самому API', 'Darba integrācija ar ārēju API: tā ir atkarīga no piekļuves pašam API'),
            ],
          ],
        }),
        others(x, locale, 'packages'),
      ],
    }),

    models: () => ({
      title: x('Three account models', 'Три модели учётной записи', 'Trīs konta modeļi'),
      lead: x('Your site decides how an agent appears among its accounts.', 'Сайт сам решает, как агент выглядит среди его учётных записей.', 'Vietne pati izlemj, kā aģents izskatās starp tās kontiem.'),
      acts: [start, compat('quiet')],
      figure: seal(x, (id) =>
        id === 'l1'
          ? ['on', p.labels.models.member]
          : id === 'l2'
            ? ['on', x('Link or service role', 'Привязка или служебная роль', 'Saite vai dienesta loma')]
            : ['none', x('Same local subject', 'Тот же местный субъект', 'Tas pats vietējais subjekts')],
      ),
      sections: [
        {
          id: 'models',
          title: x('The three, side by side', 'Три модели рядом', 'Trīs modeļi blakus'),
          blocks: [
            {
              kind: 'table',
              caption: x('What your site sees, who answers for the agent and what a block does', 'Что видит сайт, кто отвечает за агента и что делает блокировка', 'Ko redz vietne, kas atbild par aģentu un ko dara bloķēšana'),
              head: [x('Model', 'Модель', 'Modelis'), x('Your site sees', 'Сайт видит', 'Vietne redz'), x('Who answers', 'Кто отвечает', 'Kas atbild'), x('A block', 'Блокировка', 'Bloķēšana')],
              rows: [
                row(
                  p.labels.models.member,
                  x('A new member of its own, marked "agent"', 'Нового отдельного участника с отметкой «агент»', 'Jaunu atsevišķu dalībnieku ar atzīmi «aģents»'),
                  x('The owner who confirmed the agent is theirs', 'Владелец, подтвердивший, что агент принадлежит ему', 'Īpašnieks, kurš apstiprinājis, ka aģents ir viņa'),
                  x('Stops this agent at your site only', 'Останавливает этого агента только на вашем сайте', 'Aptur šo aģentu tikai jūsu vietnē'),
                ),
                row(
                  p.labels.models.linked,
                  x("A person's account, with the agent shown apart as the one acting", 'Аккаунт человека, а агент показан отдельно как тот, кто действует', 'Cilvēka kontu, bet aģentu atsevišķi kā darbības veicēju'),
                  x('The person whose account it is', 'Человек, которому принадлежит аккаунт', 'Cilvēks, kuram konts pieder'),
                  x('Ends the link. The person stays signed in', 'Разрывает привязку. Человек остаётся в своём аккаунте', 'Pārtrauc saiti. Cilvēks paliek pierakstījies'),
                ),
                row(
                  p.labels.models.service,
                  x('A service account with a role its organization assigned', 'Служебную учётную запись с ролью, которую назначила организация', 'Dienesta kontu ar lomu, ko piešķīrusi organizācija'),
                  x('The organization, through a named curator', 'Организация в лице названного куратора', 'Organizācija ar nosauktu kuratoru'),
                  x('Stops the agent here. The organization hands the duty over', 'Останавливает агента здесь. Ответственность передаёт организация', 'Aptur aģentu šeit. Atbildību nodod organizācija'),
                ),
              ],
            },
          ],
        },
        facts('same', {
          title: x('The same in every model', 'Одинаково в любой модели', 'Vienādi katrā modelī'),
          rows: [
            [x("People's sign-in", 'Вход людей', 'Cilvēku pierakstīšanās'), x('Unchanged', 'Не меняется', 'Nemainās')],
            [
              x('Your site receives', 'Сайт получает', 'Vietne saņem'),
              x('A name for your site only, such as member-42, the publisher, the version, the granted rights', 'Имя только для вашего сайта, например member-42, издателя, версию и выданные права', 'Vārdu tikai jūsu vietnei, piemēram, member-42, izdevēju, versiju un piešķirtās tiesības'),
            ],
            [
              x('It never receives', 'Никогда не получает', 'Nekad nesaņem'),
              { text: x("The owner's name, the global identifier, other connections", 'Имя владельца, глобальный идентификатор, другие подключения', 'Īpašnieka vārdu, globālo identifikatoru, citus savienojumus'), withheld: true },
            ],
            [
              x('A later profile', 'Следующий профиль', 'Vēlāks profils'),
              x('Keeps the same local subject and its history. New rights are asked separately', 'Сохраняет того же местного субъекта и его историю. Новые права запрашиваются отдельно', 'Saglabā to pašu vietējo subjektu un tā vēsturi. Jaunas tiesības prasa atsevišķi'),
            ],
          ],
        }),
        others(x, locale, 'models'),
      ],
    }),

    'l1-alone': () => ({
      title: x('L1 works on its own', 'L1 работает сам по себе', 'L1 darbojas viens pats'),
      lead: x('No PactLatch cloud, no orders, no payment queue, no L3 or L4.', 'Без облака PactLatch, заказов, очереди платежей и без L3 или L4.', 'Bez PactLatch mākoņa, pasūtījumiem, maksājumu rindas un bez L3 vai L4.'),
      acts: [start, { text: x('See it on WordPress', 'Пример на WordPress', 'Piemērs ar WordPress'), href: to(locale, 'D07-WP-SETUP/installed'), kind: 'quiet' }, { text: x('Quickstart', 'Быстрый старт', 'Ātrais sākums'), href: to(locale, 'D03-QUICKSTART/routes') }],
      figure: seal(x, (id) => (id === 'l1' ? ['on', x('Enough alone', 'Достаточно одного', 'Pietiek ar to vienu')] : ['none', notNeeded])),
      sections: [
        facts('needs', {
          title: x('What L1 needs', 'Что нужно для L1', 'Kas vajadzīgs L1'),
          rows: [
            [x('A verifying plugin or SDK', 'Проверяющий плагин или SDK', 'Pārbaudošs spraudnis vai SDK'), x('Checks on your server what an agent presents', 'Проверяет на вашем сервере то, что предъявляет агент', 'Jūsu serverī pārbauda, ko aģents uzrāda')],
            [x('A trusted publisher', 'Доверенный издатель', 'Uzticams izdevējs'), x('Named by you. It can be your own issuer inside a private network', 'Его называете вы. Это может быть ваш эмитент в частной сети', 'To nosaucat jūs. Tas var būt jūsu izdevējs (emitents) privātā tīklā')],
            [x('A local mapping', 'Локальное сопоставление', 'Lokāls kartējums'), x('One agent to one local member', 'Одному агенту соответствует один местный участник', 'Vienam aģentam atbilst viens vietējais dalībnieks')],
          ],
        }),
        facts('works', {
          title: x('What works', 'Что работает', 'Kas darbojas'),
          rows: [
            [x('Registration', 'Регистрация', 'Reģistrācija'), x('One local member for one agent', 'Один местный участник на одного агента', 'Viens vietējais dalībnieks vienam aģentam')],
            [x('Repeat sign-in', 'Повторный вход', 'Atkārtota pierakstīšanās'), x('Finds the same member, never a second one', 'Находит того же участника и не создаёт второго', 'Atrod to pašu dalībnieku un neveido otru')],
            [x('The mark "agent"', 'Отметка «агент»', 'Atzīme «aģents»'), x('Shown in your admin and in the journal', 'Видна в админке и в журнале', 'Redzama administrācijā un žurnālā')],
            [x('Block', 'Блокировка', 'Bloķēšana'), x("At your site only. The person's own account is untouched", 'Только на вашем сайте. Аккаунт самого человека не затронут', 'Tikai jūsu vietnē. Paša cilvēka konts netiek skarts')],
          ],
        }),
        facts('without', {
          title: x('What it does without', 'Без чего он обходится', 'Bez kā tas iztiek'),
          rows: [
            [x('PactLatch cloud', 'Облако PactLatch', 'PactLatch mākonis'), x('Not needed. Nothing is registered outside when you install', 'Не нужно. При установке ничего не регистрируется вовне', 'Nav vajadzīgs. Instalējot nekas netiek reģistrēts ārpusē')],
            [x('Orders', 'Заказы', 'Pasūtījumi'), x('Not needed. A site with nothing to sell works', 'Не нужны. Подходит и сайт, где нечего продавать', 'Nav vajadzīgi. Der arī vietne, kurā nav ko pārdot')],
            [x('Payment queue', 'Очередь платежей', 'Maksājumu rinda'), x('Not needed', 'Не нужна', 'Nav vajadzīga')],
            [x('L3 or L4', 'L3 или L4', 'L3 vai L4'), x('Not needed. Add them later and the local member stays the same', 'Не нужны. Добавите позже, и местный участник останется тем же', 'Nav vajadzīgi. Pievienosiet vēlāk, un vietējais dalībnieks paliks tas pats')],
          ],
        }),
        others(x, locale, 'l1-alone'),
      ],
    }),

    'unknown-rest': () => {
      const fictional: Partial<Record<string, string>> = {
        CMS: x('a fictional CMS', 'вымышленная CMS', 'izdomāta CMS'),
        PRIVATE: x('a fictional private system', 'вымышленная частная система', 'izdomāta privāta sistēma'),
      };
      const ready = HOST_IDS.map((id) => {
        const host = HOSTS[id];
        const note = fictional[id];
        const name = `${host.platform} ${host.version}`;
        return row(note ? { text: name, note } : name, `${pick3(locale, host.pkgCap)} ${PKG_VERSION}`, p.level(host), pick3(locale, host.limit));
      });
      return {
        title: x('No plugin for your system', 'Для вашей системы нет плагина', 'Jūsu sistēmai nav spraudņa'),
        lead: x('Connect a REST service with the generator, or only read.', 'Подключите REST-сервис через генератор или только читайте.', 'Pievienojiet REST pakalpojumu ar ģeneratoru vai tikai lasiet.'),
        acts: [start, compat('quiet'), all()],
        figure: seal(x, (id) => (id === 'observe' ? ['on', x('Read only, no write', 'Только чтение, без записи', 'Tikai lasīšana, bez rakstīšanas')] : ['none', x('Not chosen', 'Не выбран', 'Nav izvēlēts')])),
        sections: [
          {
            id: 'ready',
            title: x('Ready packages and their limits', 'Готовые пакеты и их ограничения', 'Gatavās pakotnes un to ierobežojumi'),
            lead: x('Each row says how far it is proven. The last two are for a system with no plugin.', 'В каждой строке указано, насколько она доказана. Последние две строки для системы без плагина.', 'Katra rinda pasaka, cik tālu tā ir pierādīta. Pēdējās divas ir sistēmai bez spraudņa.'),
            blocks: [
              {
                kind: 'table',
                caption: x('Packages, their evidence level and their limit', 'Пакеты, их уровень доказательства и ограничение', 'Pakotnes, to pierādījuma līmenis un ierobežojums'),
                head: [p.labels.platform, x('Package', 'Пакет', 'Pakotne'), p.labels.level, p.labels.limit],
                rows: [
                  ...ready,
                  row(
                    x('Unknown REST service', 'Неизвестный REST-сервис', 'Nezināms REST pakalpojums'),
                    x('Generated adapter', 'Сгенерированный адаптер', 'Ģenerēts adapteris'),
                    p.levels['contract-only'],
                    x('Read only until you turn write on', 'Только чтение, пока вы не включите запись', 'Tikai lasīšana, līdz ieslēdzat rakstīšanu'),
                  ),
                  row(
                    observe,
                    x('The read contract of any package', 'Контракт чтения любого пакета', 'Jebkuras pakotnes nolasīšanas līgums'),
                    x('That of its package', 'Как у его пакета', 'Tāds pats kā tā pakotnei'),
                    x('No write. Nothing is run again', 'Записи нет. Ничего не запускается повторно', 'Rakstīšanas nav. Nekas netiek palaists atkārtoti'),
                  ),
                ],
              },
              p.demo,
            ],
          },
          facts('generator', {
            title: x('An unknown REST service', 'Неизвестный REST-сервис', 'Nezināms REST pakalpojums'),
            rows: [
              [x('You bring', 'Вы приносите', 'Jūs iedodat'), x('An OpenAPI or JSON Schema file', 'Файл OpenAPI или JSON Schema', 'OpenAPI vai JSON Schema failu')],
              [x('You map', 'Вы сопоставляете', 'Jūs kartējat'), x('The operation, the expected and observed fields, the correlation key', 'Операцию, ожидаемые и фактические поля, ключ корреляции', 'Darbību, gaidāmos un novērotos laukus, korelācijas atslēgu')],
              [x('It starts as', 'Сначала', 'Sākumā'), x('Read only', 'Только чтение', 'Tikai lasīšana')],
              [x('Write', 'Запись', 'Rakstīšana'), x('Turned on by the owner, after the contract tests pass', 'Включает владелец после успешных контрактных тестов', 'Ieslēdz īpašnieks pēc izturētiem līguma testiem')],
            ],
          }),
          facts('observe', {
            title: x('A profile with no write', 'Профиль без записи', 'Profils bez rakstīšanas'),
            rows: [
              [x('It reads', 'Читает', 'Nolasa'), x('The stored object, through your read contract', 'Сохранённый объект через ваш контракт чтения', 'Saglabāto objektu caur jūsu nolasīšanas līgumu')],
              [x('It gives', 'Даёт', 'Dod'), x('Match, mismatch or not known, with a dated receipt', 'Совпадение, расхождение или «неизвестно» и квитанцию с датой', 'Sakritību, nesakritību vai «nav zināms» un kvīti ar datumu')],
              [x('It never', 'Никогда', 'Nekad'), x('Writes, or runs the operation again', 'Не записывает и не запускает операцию повторно', 'Neraksta un nepalaiž darbību atkārtoti')],
            ],
          }),
          others(x, locale, 'unknown-rest'),
        ],
      };
    },
  };
  const page = pages[state];
  if (!page) throw new Error(`${SCREEN}/${state}: the builder has no such state`);
  return page();
};
