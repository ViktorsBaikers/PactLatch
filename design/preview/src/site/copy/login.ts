// D16: the page a site owner starts from. Which profile to take first, which package, which account model, what L1 needs alone, and what exists when no plugin fits.
// Each page is the seal and a few short ledgers: a section says one thing in at most thirty words. The evidence level comes from the K05 card and is demonstration data, and the page that shows it says so.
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

// The five states are one topic: each page ends with the way to the other four.
const others = (x: Say, locale: Locale, current: string): Section => {
  const all: [string, string, string][] = [
    ['choose', x('Which profile', 'Какой профиль', 'Kurš profils'), x('Five profiles', 'Пять профилей', 'Pieci profili')],
    ['packages', x('Which package', 'Какой пакет', 'Kura pakotne'), x('Four packages', 'Четыре пакета', 'Četras pakotnes')],
    ['models', x('Which account', 'Какой аккаунт', 'Kurš konts'), x('Three models', 'Три модели', 'Trīs modeļi')],
    ['l1-alone', x('Is L1 enough', 'Хватит ли L1', 'Vai pietiek ar L1'), x('L1 alone', 'Только L1', 'Tikai L1')],
    ['unknown-rest', x('No plugin fits', 'Плагина нет', 'Spraudņa nav'), x('Generator or observe', 'Генератор или observe', 'Ģenerators vai observe')],
  ];
  return facts('more', {
    title: x('Other questions', 'Другие вопросы', 'Citi jautājumi'),
    rows: all.filter(([id]) => id !== current).map(([id, name, text]): [string, Cell] => [name, { text, href: to(locale, `${SCREEN}/${id}`) }]),
  });
};

export const login: Build = (state, locale) => {
  const x = say3(locale);
  const p = proof(locale);
  const notNeeded = x('Not needed', 'Не нужно', 'Nav vajadzīgs');
  const start: Link = { text: x('Start the setup', 'Начать настройку', 'Sākt iestatīšanu'), href: to(locale, 'D16-WIZARD/goal') };
  const sandbox: Link = { text: x('Try the sandbox', 'Открыть песочницу', 'Izmēģināt smilškasti'), href: to(locale, 'D16-SANDBOX/owner-side'), kind: 'quiet' };
  const compat = (kind?: Link['kind']): Link => ({ text: x('Compatibility', 'Совместимость', 'Saderība'), href: to(locale, 'D03-COMPATIBILITY/matrix'), kind });
  const all = (kind?: Link['kind']): Link => ({ text: x('All integrations', 'Все интеграции', 'Visas integrācijas'), href: to(locale, 'D03-INTEGRATIONS/all'), kind });
  const readOnly = x('Read only', 'Только чтение', 'Tikai lasīšana');

  const pages: Record<string, () => PageSpec> = {
    choose: () => ({
      title: x('Let agents sign in to your site', 'Вход агентов на вашем сайте', 'Aģentu pierakstīšanās jūsu vietnē'),
      lead: x('Start with L1: an agent registers and signs in as itself.', 'Начните с L1: агент регистрируется и входит как отдельный участник.', 'Sāciet ar L1: aģents reģistrējas un pierakstās kā atsevišķs dalībnieks.'),
      acts: [start, sandbox, { text: x('Change profiles', 'Сменить профили', 'Mainīt profilus'), href: to(locale, 'D16-PROFILES/current') }],
      figure: seal(x, p.profiles, (id) => (id === 'l1' ? ['on', x('Start here', 'Начните здесь', 'Sāciet šeit')] : ['none', x('Add later', 'Добавите позже', 'Pievienosiet vēlāk')])),
      sections: [
        facts('profiles', {
          title: x('Each alone: first success', 'Каждый отдельно: первый успех', 'Katrs atsevišķi: pirmais panākums'),
          rows: [
            ['L1', x('One member marked agent', 'Один участник с отметкой «агент»', 'Viens dalībnieks ar atzīmi «aģents»')],
            ['L2', x('A revocation that holds', 'Отзыв, который действует', 'Atsaukšana, kas ir spēkā')],
            ['L3', x('Approved action, run once', 'Одобренное действие, один раз', 'Apstiprināta darbība, vienreiz')],
            ['L4', x('A receipt, acknowledged', 'Квитанция с подтверждением', 'Kvīts ar apstiprinājumu')],
            ['observe', x('Receipt for an existing order', 'Квитанция для готового заказа', 'Kvīts esošam pasūtījumam')],
          ],
        }),
        others(x, locale, 'choose'),
      ],
    }),

    packages: () => ({
      title: x('Four ways to install it', 'Четыре способа установки', 'Četri instalēšanas veidi'),
      lead: x('A CMS plugin, an SDK, a sidecar or plain REST.', 'Плагин для CMS, SDK, sidecar или обычный REST.', 'CMS spraudnis, SDK, sidecar vai parasts REST.'),
      acts: [start, all('quiet')],
      figure: seal(x, p.profiles, (id) => (id === 'l1' ? ['on', x('In every package', 'В каждом пакете', 'Katrā pakotnē')] : ['asked', x('Separate dependency', 'Отдельная зависимость', 'Atsevišķa atkarība')])),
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
        others(x, locale, 'packages'),
      ],
    }),

    models: () => ({
      title: x('Three account models', 'Три модели учётной записи', 'Trīs konta modeļi'),
      lead: x('Your site decides how an agent appears among its accounts.', 'Сайт сам решает, как агент выглядит среди его учётных записей.', 'Vietne pati izlemj, kā aģents izskatās starp tās kontiem.'),
      acts: [start, compat('quiet')],
      figure: seal(x, p.profiles, (id) =>
        id === 'l1'
          ? ['on', p.labels.models.member]
          : id === 'l2'
            ? ['on', x('Link or service role', 'Привязка или служебная роль', 'Saite vai dienesta loma')]
            : ['none', x('Same local subject', 'Тот же местный субъект', 'Tas pats vietējais subjekts')],
      ),
      sections: [
        facts('models', {
          title: x('Who answers for it', 'Кто за него отвечает', 'Kas par to atbild'),
          rows: [
            [p.labels.models.member, x('Its owner', 'Его владелец', 'Tā īpašnieks')],
            [x('Linked account', 'Привязанный аккаунт', 'Saistīts konts'), x('The person whose account it is', 'Человек, чей это аккаунт', 'Cilvēks, kuram pieder konts')],
            [p.labels.models.service, x('The organization, through a curator', 'Организация в лице куратора', 'Organizācija ar savu kuratoru')],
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
        others(x, locale, 'models'),
      ],
    }),

    'l1-alone': () => ({
      title: x('L1 works on its own', 'L1 работает сам по себе', 'L1 darbojas viens pats'),
      lead: x('No PactLatch cloud, no orders, no payment queue, no L3 or L4.', 'Без облака PactLatch, заказов, очереди платежей и без L3 или L4.', 'Bez PactLatch mākoņa, pasūtījumiem, maksājumu rindas un bez L3 vai L4.'),
      acts: [start, { text: x('See it on WordPress', 'Пример на WordPress', 'Piemērs ar WordPress'), href: to(locale, 'D07-WP-SETUP/installed'), kind: 'quiet' }, { text: x('Quickstart', 'Быстрый старт', 'Ātrais sākums'), href: to(locale, 'D03-QUICKSTART/routes') }],
      figure: seal(x, p.profiles, (id) => (id === 'l1' ? ['on', x('Enough alone', 'Достаточно одного', 'Pietiek ar to vienu')] : ['none', x('Not needed', 'Не нужен', 'Nav vajadzīgs')])),
      sections: [
        facts('needs', {
          title: x('L1 needs', 'Для L1 нужно', 'L1 vajag'),
          rows: [
            [x('Plugin or SDK', 'Плагин или SDK', 'Spraudnis vai SDK'), x('Verifies each agent', 'Проверяет каждого агента', 'Pārbauda katru aģentu')],
            [x('Trusted publisher', 'Доверенный издатель', 'Uzticams izdevējs'), x('Named by you', 'Называете вы', 'Nosaucat jūs')],
            [x('Local mapping', 'Локальное сопоставление', 'Lokāls kartējums'), x('One agent, one member', 'Один агент, один участник', 'Viens aģents, viens dalībnieks')],
          ],
        }),
        facts('without', {
          title: x('It works without', 'Работает без', 'Darbojas bez'),
          rows: [
            [x('PactLatch cloud', 'Облако PactLatch', 'PactLatch mākonis'), notNeeded],
            [x('Orders and payments', 'Заказы и платежи', 'Pasūtījumi un maksājumi'), notNeeded],
            [x('L3 and L4', 'L3 и L4', 'L3 un L4'), notNeeded],
          ],
        }),
        others(x, locale, 'l1-alone'),
      ],
    }),

    'unknown-rest': () => ({
      title: x('No plugin for your system', 'Для вашей системы нет плагина', 'Jūsu sistēmai nav spraudņa'),
      lead: x('Connect a REST service with the generator, or only read.', 'Подключите REST-сервис через генератор или только читайте.', 'Pievienojiet REST pakalpojumu ar ģeneratoru vai tikai lasiet.'),
      acts: [start, compat('quiet'), all()],
      figure: seal(x, p.profiles, (id) => (id === 'observe' ? ['on', x('Read only, no write', 'Только чтение, без записи', 'Tikai lasīšana, bez rakstīšanas')] : ['none', x('Not chosen', 'Не выбран', 'Nav izvēlēts')])),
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
        others(x, locale, 'unknown-rest'),
      ],
    }),
  };
  const page = pages[state];
  if (!page) throw new Error(`${SCREEN}/${state}: the builder has no such state`);
  return page();
};
