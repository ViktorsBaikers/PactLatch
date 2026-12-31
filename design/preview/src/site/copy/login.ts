// D16: the page a site owner starts from. Which profile to take first, which package, which account model, what L1 needs alone, and what exists when no plugin fits.
// The first page and the page of the models carry the seal; every page is a few short ledgers: a section says one thing in at most thirty words. The evidence level comes from the K05 card and is demonstration data, and the page that shows it says so.
import { proof } from '../../app/copy/proof';
import type { Locale } from '../../system/shared/fixture';
import { to } from '../routes';
import { facts, say3, type Block, type Build, type Cell, type Link, type PageSpec, type Section } from '../spec';

type Say = ReturnType<typeof say3>;
type Item = Extract<Block, { kind: 'levels' }>['items'][number];
type LevelId = Item['id'];
const SCREEN = 'D16-AGENT-LOGIN';
const LEVELS: LevelId[] = ['l1', 'l2', 'l3', 'l4', 'observe'];

// The seal of the five rings. A page says which of them it is about: a ring that is on is lit, every other one is waited for.
const seal = (x: Say, profiles: Record<LevelId, { name: string; says: string }>, each: (id: LevelId) => [Item['ring'], string]): Block => ({
  kind: 'levels',
  label: x('Profiles', 'Профили', 'Profili'),
  items: LEVELS.map((id): Item => {
    const [ring, text] = each(id);
    return { id, ...profiles[id], status: { text, tone: ring === 'on' ? 'lit' : 'open' }, ring };
  }),
});

// The first page leads to the other four, and each of them leads back to it.
const others = (x: Say, locale: Locale): Section => {
  const all: [string, string, string][] = [
    ['packages', x('Which package', 'Какой пакет', 'Kura pakotne'), x('Four packages', 'Четыре пакета', 'Četras pakotnes')],
    ['models', x('Which account', 'Какой аккаунт', 'Kurš konts'), x('Three models', 'Три модели', 'Trīs modeļi')],
    ['l1-alone', x('Is L1 enough', 'Хватит ли L1', 'Vai pietiek ar L1'), x('L1 alone', 'Только L1', 'Tikai L1')],
    ['unknown-rest', x('No plugin fits', 'Плагина нет', 'Spraudņa nav'), x('Generator or observe', 'Генератор или observe', 'Ģenerators vai observe')],
  ];
  return facts('more', {
    title: x('Other questions', 'Другие вопросы', 'Citi jautājumi'),
    rows: all.map(([id, name, text]): [string, Cell] => [name, { text, href: to(locale, `${SCREEN}/${id}`) }]),
  });
};

export const login: Build = (state, locale) => {
  const x = say3(locale);
  const p = proof(locale);
  const start: Link = { text: x('Start the setup', 'Начать настройку', 'Sākt iestatīšanu'), href: to(locale, 'D16-WIZARD/goal') };
  const sandbox: Link = { text: x('Try the sandbox', 'Открыть песочницу', 'Izmēģināt smilškasti'), href: to(locale, 'D16-SANDBOX/owner-side'), kind: 'quiet' };
  const compat = (kind?: Link['kind']): Link => ({ text: x('Compatibility', 'Совместимость', 'Saderība'), href: to(locale, 'D03-COMPATIBILITY/matrix'), kind });
  const all = (kind?: Link['kind']): Link => ({ text: x('All integrations', 'Все интеграции', 'Visas integrācijas'), href: to(locale, 'D03-INTEGRATIONS/all'), kind });
  const back: Link = { text: x('Choose a profile', 'Выбрать профиль', 'Izvēlēties profilu'), href: to(locale, `${SCREEN}/choose`) };
  const readOnly = x('Read only', 'Только чтение', 'Tikai lasīšana');

  const pages: Record<string, () => PageSpec> = {
    choose: () => ({
      title: x('Let agents sign in to your site', 'Вход агентов на вашем сайте', 'Aģentu pierakstīšanās jūsu vietnē'),
      lead: x('Each of five profiles works alone, and most sites start with L1.', 'Каждый из пяти профилей работает отдельно, чаще начинают с L1.', 'Katrs no pieciem profiliem darbojas atsevišķi, parasti sāk ar L1.'),
      acts: [start, sandbox, { text: x('Change profiles', 'Сменить профили', 'Mainīt profilus'), href: to(locale, 'D16-PROFILES/current') }],
      figure: seal(x, p.profiles, (id) => (id === 'l1' ? ['on', x('Most start here', 'Чаще начинают здесь', 'Parasti sāk šeit')] : ['asked', x('Works alone', 'Работает отдельно', 'Darbojas atsevišķi')])),
      sections: [
        facts('profiles', {
          title: x('First success and needs', 'Первый успех и что нужно', 'Pirmais panākums un kas vajadzīgs'),
          rows: [
            ['L1', [x('One member marked agent', 'Один участник с отметкой «агент»', 'Viens dalībnieks ar atzīmi «aģents»'), x('Needs nothing else', 'Больше ничего не нужно', 'Nekas cits nav vajadzīgs')]],
            ['L2', [x('A revocation that holds', 'Отзыв, который действует', 'Atsaukšana, kas ir spēkā'), x('Needs your roles or accounts', 'Нужны ваши роли или аккаунты', 'Vajadzīgas jūsu lomas vai konti')]],
            ['L3', [x('Approved action, run once', 'Одобренное действие, один раз', 'Apstiprināta darbība, vienreiz'), x('Needs one described action', 'Нужно одно описанное действие', 'Vajadzīga viena aprakstīta darbība')]],
            ['L4', [x('A receipt, acknowledged', 'Квитанция с подтверждением', 'Kvīts ar apstiprinājumu'), x('Needs a way to read back', 'Нужен способ обратного чтения', 'Vajadzīgs nolasīšanas veids')]],
            ['observe', [x('Receipt for an existing order', 'Квитанция для готового заказа', 'Kvīts esošam pasūtījumam'), x('Needs read access only', 'Нужен только доступ на чтение', 'Vajadzīga tikai lasīšanas piekļuve')]],
          ],
        }),
        others(x, locale),
      ],
    }),

    packages: () => ({
      title: x('Four ways to install it', 'Четыре способа установки', 'Četri instalēšanas veidi'),
      lead: x('A CMS plugin, an SDK, a sidecar or plain REST.', 'Плагин для CMS, SDK, sidecar или обычный REST.', 'CMS spraudnis, SDK, sidecar vai parasts REST.'),
      acts: [start, all('quiet'), back],
      sections: [
        facts('packages', {
          title: x('Each package needs', 'Что нужно пакету', 'Kas vajadzīgs pakotnei'),
          rows: [
            [x('CMS plugin', 'Плагин CMS', 'CMS spraudnis'), x('PHP 8.2 or newer, no root', 'PHP 8.2 или новее, без root', 'PHP 8.2 vai jaunāks, bez root')],
            ['SDK', x('Your server language', 'Язык вашего сервера', 'Jūsu servera valoda')],
            ['Sidecar', x('One process beside yours', 'Один процесс рядом с вашим', 'Viens process blakus jūsējam')],
            ['REST', x('An HTTP client', 'HTTP-клиент', 'HTTP klients')],
          ],
        }),
        facts('time', {
          title: x('Connection time', 'Время подключения', 'Pieslēgšanas laiks'),
          rows: [
            [x('Starts', 'Начало', 'Sākums'), x('An empty environment', 'Пустое окружение', 'Tukša vide')],
            [x('Stops, L1', 'Конец, L1', 'Beigas, L1'), x('A repeat sign-in', 'Повторный вход', 'Atkārtota pierakstīšanās')],
            [x('Stops, full profile', 'Конец, полный профиль', 'Beigas, pilns profils'), x('A first receipt', 'Первая квитанция', 'Pirmā kvīts')],
            [x('Published figure', 'Опубликованное значение', 'Publicētais skaitlis'), { text: x('None yet', 'Пока нет', 'Vēl nav'), tone: 'open' }],
          ],
        }),
      ],
    }),

    models: () => ({
      title: x('Three account models', 'Три модели учётной записи', 'Trīs konta modeļi'),
      lead: x('Your site decides how an agent appears.', 'Сайт сам решает, как выглядит агент.', 'Vietne pati izlemj, kā aģents izskatās.'),
      acts: [start, compat('quiet'), back],
      figure: seal(x, p.profiles, (id) =>
        id === 'l1'
          ? ['on', p.labels.models.member]
          : id === 'l2'
            ? ['on', x('Link or service role', 'Привязка или служебная роль', 'Saite vai dienesta loma')]
            : ['none', x('Any model', 'Любая модель', 'Jebkurš modelis')],
      ),
      sections: [
        facts('models', {
          title: x('Who answers, limits and needs', 'Кто отвечает, предел, что нужно', 'Kas atbild, robeža, kas vajadzīgs'),
          rows: [
            [p.labels.models.member, [x('Its owner', 'Его владелец', 'Tā īpašnieks'), x('Only the rights of the agent role', 'Только права роли агента', 'Tikai aģenta lomas tiesības'), x('Needs L1', 'Нужен L1', 'Vajadzīgs L1')]],
            [x('Linked account', 'Привязанный аккаунт', 'Saistīts konts'), [x('The person whose account it is', 'Человек, чей это аккаунт', 'Cilvēks, kuram pieder konts'), x('Never more than that person may do', 'Не больше, чем может сам человек', 'Ne vairāk, kā drīkst pats cilvēks'), x("Needs L2 and the person's consent", 'Нужны L2 и согласие человека', 'Vajadzīgs L2 un cilvēka piekrišana')]],
            [p.labels.models.service, [x('The organization, through a curator', 'Организация в лице куратора', 'Organizācija ar savu kuratoru'), x('Not offered to a personal agent', 'Личному агенту не предлагается', 'Personīgam aģentam netiek piedāvāta'), x('Needs L2 and an organization', 'Нужны L2 и организация', 'Vajadzīgs L2 un organizācija')]],
          ],
        }),
        facts('same', {
          title: x('The same in all three', 'Одинаково во всех трёх', 'Vienādi visos trijos'),
          rows: [
            [x('A block', 'Блокировка', 'Bloķēšana'), x('Stops the agent here only', 'Останавливает агента только здесь', 'Aptur aģentu tikai šeit')],
            [x("People's sign-in", 'Вход людей', 'Cilvēku pierakstīšanās'), x('Unchanged', 'Не меняется', 'Nemainās')],
            [x('Local subject', 'Местный субъект', 'Vietējais subjekts'), x('Kept when profiles change', 'Сохраняется при смене профилей', 'Saglabājas, mainot profilus')],
          ],
        }),
      ],
    }),

    'l1-alone': () => ({
      title: x('L1 works on its own', 'L1 работает сам по себе', 'L1 darbojas viens pats'),
      lead: x('It needs no PactLatch cloud, no orders, no payment queue, no L3 or L4.', 'Не нужны ни облако PactLatch, ни заказы, ни очередь платежей, ни L3 или L4.', 'Nav vajadzīgs ne PactLatch mākonis, ne pasūtījumi, ne maksājumu rinda, ne L3 vai L4.'),
      acts: [start, { text: x('See it on WordPress', 'Пример на WordPress', 'Piemērs ar WordPress'), href: to(locale, 'D07-WP-SETUP/installed'), kind: 'quiet' }, { text: x('Quickstart', 'Быстрый старт', 'Ātrais sākums'), href: to(locale, 'D03-QUICKSTART/routes') }, back],
      sections: [
        facts('needs', {
          title: x('L1 needs', 'Для L1 нужно', 'L1 vajag'),
          rows: [
            [x('Plugin or SDK', 'Плагин или SDK', 'Spraudnis vai SDK'), x('Verifies each agent', 'Проверяет каждого агента', 'Pārbauda katru aģentu')],
            [x('Trusted publisher', 'Доверенный издатель', 'Uzticams izdevējs'), x('Named by you', 'Называете вы', 'Nosaucat jūs')],
            [x('Local mapping', 'Локальное сопоставление', 'Lokāls kartējums'), x('One agent, one member', 'Один агент, один участник', 'Viens aģents, viens dalībnieks')],
          ],
        }),
      ],
    }),

    'unknown-rest': () => ({
      title: x('No plugin for your system', 'Для вашей системы нет плагина', 'Jūsu sistēmai nav spraudņa'),
      lead: x('Connect a REST service with the generator, or only read.', 'Подключите REST-сервис через генератор или только читайте.', 'Pievienojiet REST pakalpojumu ar ģeneratoru vai tikai lasiet.'),
      acts: [start, compat('quiet'), all(), back],
      sections: [
        {
          id: 'ready',
          title: x('What you can use', 'Чем можно пользоваться', 'Ko var izmantot'),
          blocks: [
            p.demo,
            {
              kind: 'table',
              caption: x('Ready plugins and their limits', 'Готовые плагины и их ограничения', 'Gatavie spraudņi un to ierobežojumi'),
              head: [x('Plugin', 'Плагин', 'Spraudnis'), x('Level', 'Уровень', 'Līmenis'), x('Limit', 'Ограничение', 'Ierobežojums')],
              rows: [
                { cells: [{ text: 'Example CMS', href: to(locale, 'D03-INTEGRATION/verified-local') }, 'L1', x('Sign-in only: no transactions', 'Только вход: без транзакций', 'Tikai pierakstīšanās: bez transakcijām')] },
                { cells: [{ text: 'Example Shop', href: to(locale, 'D03-INTEGRATION/partial-operations') }, 'L3', x('Orders and refunds. No direct change of stock', 'Заказы и возвраты. Без прямой правки остатков', 'Pasūtījumi un atmaksas. Bez tiešas atlikumu maiņas')] },
              ],
            },
            {
              kind: 'facts',
              rows: [
                [x('Unknown REST service', 'Неизвестный REST-сервис', 'Nezināms REST pakalpojums'), p.levels['contract-only']],
                ['observe', readOnly],
              ],
            },
          ],
        },
        facts('generator', {
          title: x('With the generator', 'Через генератор', 'Ar ģeneratoru'),
          rows: [
            [x('You bring', 'Вы приносите', 'Jūs iedodat'), x('An OpenAPI or JSON Schema file', 'Файл OpenAPI или JSON Schema', 'OpenAPI vai JSON Schema failu')],
            [x('It starts', 'Сначала', 'Sākumā'), readOnly],
            [x('Write', 'Запись', 'Rakstīšana'), x('After contract tests pass', 'После контрактных тестов', 'Pēc izturētiem līguma testiem')],
          ],
        }),
      ],
    }),
  };
  const page = pages[state];
  if (!page) throw new Error(`${SCREEN}/${state}: the builder has no such state`);
  return page();
};
