// The integrations catalogue, one integration's card, and its compatibility registry (K05).
// Every entry is an example: no release is published, so no level, date or version here is a real result, and each page says so.
// A profile named after a real platform is an owner template; no partnership is claimed anywhere.
import type { Locale } from '../../system/shared/fixture';
import type { Draw, Drawn, Figure, Ring } from '../figure';
import { to } from '../routes';
import { facts, say3, type Block, type Cell, type Field, type Link, type Row, type Section, type Tone } from '../spec';

type Say = ReturnType<typeof say3>;
// The day of a date in a table stays with its month; the year may go to the next line of a narrow column.
export const oneLine = (date: string) => date.replace(/(\d\.?) (?=\p{L}{3,}(?: \d|$))/gu, '$1\u00a0');
// The invented product that carries the registry's results: no level stands beside the name of a real platform.
export const CMS = 'Example CMS';
const CARD = 'D03-INTEGRATION';
const COMPAT = 'D03-COMPATIBILITY';
const sim = (x: Say): Block => ({ kind: 'text', sim: true, text: x('Demonstration: nothing was tested, no partnership claimed.', 'Демонстрация: ничего не проверялось, партнёрство не заявляется.', 'Demonstrācija: nekas nav pārbaudīts, partnerība netiek apgalvota.') });
const levels = (x: Say) => ({
  template: x('Owner template', 'Шаблон владельца', 'Īpašnieka veidne'),
  local: x('Verified locally', 'Проверено локально', 'Pārbaudīts lokāli'),
  sandbox: x('Official sandbox', 'Официальная песочница', 'Oficiālā smilškaste'),
  live: x('Live integration', 'Интеграция в рабочей среде', 'Integrācija darba vidē'),
  contract: x('Contract tests only', 'Только контрактные тесты', 'Tikai līguma testi'),
});
// What was run, in the words both the card of a product and its row in the registry use: a card never says more than a row proves.
const actions = (x: Say) => ({
  signin: x('Sign-in', 'Вход', 'Pierakstīšanās'),
  draft: x('Write a draft', 'Написать черновик', 'Rakstīt melnrakstu'),
  order: x('Order, changed fee', 'Заказ с изменённым сбором', 'Pasūtījums ar mainītu nodevu'),
  payment: x('Authorize, capture, refund', 'Авторизация, списание, возврат', 'Autorizācija, iekasēšana, atmaksa'),
  renew: x('Renew a service', 'Продлить услугу', 'Pagarināt pakalpojumu'),
  issue: x('Issue equipment', 'Выдать инвентарь', 'Izsniegt inventāru'),
});
// The action each row of the registry ran and the level it ran at. A row that is not listed is a sign-in at L1. The cards, the reports and the page for site owners all read it here.
type Ran = [action: keyof ReturnType<typeof actions>, profile: 'L1' | 'L3'];
const RAN: Record<string, Ran> = { pass: ['draft', 'L3'], reference: ['order', 'L3'], 'official-sandbox': ['payment', 'L3'], 'contract-only': ['renew', 'L3'], fail: ['order', 'L3'], 'no-readback': ['issue', 'L3'] };
const ranOf = (id: string): Ran => RAN[id] ?? ['signin', 'L1'];
const levelsOf = (runs: string[]) => [...new Set(runs.map((id) => ranOf(id)[1]))];
// What a plugin offers, operation by operation. open: no run has proven it yet.
type Op = [name: string, guarantee: string, limit: string, open?: true];
const cmsOps = (x: Say): Op[] => [
  [x('Register and sign in', 'Регистрация и вход', 'Reģistrācija un pierakstīšanās'), 'L1', x('No transactions at this level', 'На этом уровне нет транзакций', 'Šajā līmenī nav transakciju')],
  [actions(x).draft, 'remote', x('Read back before it is reported', 'Перечитывается до отчёта', 'Nolasa pirms ziņošanas')],
  [x('Publish', 'Опубликовать', 'Publicēt'), 'remote', x('Approved by a person', 'С одобрением человека', 'Ar cilvēka apstiprinājumu'), true],
];
const shopOps = (x: Say): Op[] => [
  [x('Create an order', 'Создать заказ', 'Izveidot pasūtījumu'), 'remote', x('New order tables only', 'Только новые таблицы заказов', 'Tikai jaunās pasūtījumu tabulas')],
  [x('Change a fee', 'Изменить сбор', 'Mainīt nodevu'), 'remote', x('Needs a new approval', 'Нужно новое одобрение', 'Vajadzīgs jauns apstiprinājums')],
  [x('Refund', 'Возврат', 'Atmaksa'), 'remote', x('Up to the paid amount', 'Не больше оплаченной суммы', 'Ne vairāk par samaksāto summu'), true],
  [x('Adjust stock directly', 'Править остатки напрямую', 'Tieši mainīt atlikumus'), '', x("Bypasses the shop's own logic", 'Обходит логику самого магазина', 'Apiet paša veikala loģiku')],
];
const PLUGINS: { name: string; card: string; runs: string[]; ops: (x: Say) => Op[] }[] = [
  { name: CMS, card: 'verified-local', runs: ['detail', 'pass'], ops: cmsOps },
  { name: 'Example Shop', card: 'partial-operations', runs: ['reference'], ops: shopOps },
];
// The plugins that exist, each with the levels its runs proved, what they ran and what is still open.
export const ready = (locale: Locale) => {
  const x = say3(locale);
  const open = x('not proven yet', 'пока не доказано', 'vēl nav pierādīts');
  return PLUGINS.map(({ name, card, runs, ops }) => ({
    name,
    href: to(locale, `${CARD}/${card}`),
    level: levelsOf(runs).join(', '),
    limit: [...runs.map((id) => actions(x)[ranOf(id)[0]]), ...ops(x).flatMap((op) => (op[3] ? [`${op[0]}: ${open}`] : []))].join('. '),
  }));
};
// The ring of a level on the seal, from the rim inward: observe, L4, L3, L2, and L1 at the core.
const ringOf = (list: ('L1' | 'L3')[], ring: Ring = 'on'): Ring[] => ['observe', 'L4', 'L3', 'L2', 'L1'].map((id) => (list.some((one) => one === id) ? ring : 'none'));
const markOf = (x: Say) => x('Demonstration: nothing was tested.', 'Демонстрация: ничего не проверялось.', 'Demonstrācija: nekas nav pārbaudīts.');
const TONE: Record<string, Tone> = { template: 'open', local: 'held', sandbox: 'held', live: 'lit', contract: 'open' };
const any = (x: Say) => x('Any', 'Любой', 'Jebkurš');
const options = (x: Say, list: [string, string][]): [string, string][] => [['', any(x)], ...list];

// Each row: name, platform, type, guarantee profile, evidence level, and the state of the card it opens.
// A row named after a real platform is an owner template and says "Not tested": no level is shown beside a real name until a real check exists.
const ENTRIES = (x: Say): [string, string, string, string, string, string][] => [
  ['WordPress', 'cms', 'plugin', 'remote', 'template', 'owner-template'],
  ['WooCommerce', 'shop', 'plugin', 'remote', 'template', 'owner-template'],
  ['WHMCS', 'billing', 'plugin', 'remote', 'template', 'owner-template'],
  ['Drupal, Joomla', 'cms', 'plugin', 'remote', 'template', 'owner-template'],
  ['Shopify', 'shop', 'adapter', 'remote', 'template', 'owner-template'],
  [x('Booking.com, stay systems', 'Booking.com, размещение', 'Booking.com, izmitināšana'), 'travel', 'template', 'assisted', 'template', 'owner-template'],
  [x('Airline carriers', 'Авиаперевозчики', 'Aviopārvadātāji'), 'travel', 'template', 'assisted', 'template', 'write-unavailable'],
  ['Instagram, Facebook, Meta', 'social', 'template', 'assisted', 'template', 'owner-template'],
  [x('Google Calendar, YouTube', 'Google Календарь, YouTube', 'Google kalendārs, YouTube'), 'social', 'adapter', 'remote', 'template', 'owner-template'],
  ['Yandex', 'social', 'template', 'observe', 'template', 'owner-template'],
  [x('Subscriptions, payments', 'Подписки, платежи', 'Abonementi, maksājumi'), 'billing', 'adapter', 'remote', 'template', 'owner-template'],
  [x('Shops, CRM, helpdesk', 'Магазины, CRM, поддержка', 'Veikali, CRM, palīdzība'), 'shop', 'template', 'remote', 'template', 'owner-template'],
  [x('Unknown REST service', 'Неизвестный REST-сервис', 'Nezināms REST pakalpojums'), 'own', 'generator', 'remote', 'template', 'owner-template'],
  // Invented products: the only rows that carry a level above a template.
  [CMS, 'cms', 'plugin', 'remote', 'local', 'verified-local'],
  ['Example Shop', 'shop', 'plugin', 'remote', 'local', 'partial-operations'],
  ['Example Billing', 'billing', 'plugin', 'remote', 'contract', 'contract-only'],
  ['Example Payments', 'billing', 'adapter', 'remote', 'sandbox', 'official-sandbox'],
];

export const integrations: Draw = (state, locale) => {
  const x = say3(locale);
  const level = levels(x);
  const platforms: [string, string][] = [['cms', 'CMS'], ['shop', x('Shops', 'Магазины', 'Veikali')], ['billing', x('Billing and payments', 'Биллинг и платежи', 'Norēķini un maksājumi')], ['travel', x('Travel', 'Поездки', 'Ceļojumi')], ['social', x('Publishing and calendars', 'Публикации и календари', 'Publicēšana un kalendāri')], ['own', x('Your own system', 'Ваша система', 'Jūsu sistēma')]];
  const types: [string, string][] = [['plugin', x('Plugin', 'Плагин', 'Spraudnis')], ['adapter', x('Adapter', 'Адаптер', 'Adapteris')], ['template', x('Template', 'Шаблон', 'Veidne')], ['generator', x('Generator', 'Генератор', 'Ģenerators')]];
  const chosen: Record<string, string> = state === 'filtered' ? { level: 'local' } : state === 'no-match' ? { platform: 'billing', level: 'live' } : {};
  const field = (name: string, label: string, list: [string, string][]): Field => ({ name, label, options: options(x, list), value: chosen[name] });
  const untested: Cell = { text: x('Not tested', 'Не проверено', 'Nav pārbaudīts'), tone: 'over' };
  const generate: Link = { text: x('Generate an adapter', 'Сгенерировать адаптер', 'Ģenerēt adapteri'), href: to(locale, `${CARD}/owner-template`) };
  const rows: Row[] = ENTRIES(x).map(([name, platform, type, guarantee, lvl, card]) => ({
    keys: { platform, type, guarantee, level: lvl },
    cells: [{ text: name, href: to(locale, `${CARD}/${card}`) }, { text: guarantee, code: true }, lvl === 'template' ? [{ text: level.template, tone: TONE.template }, untested] : { text: level[lvl as keyof typeof level], tone: TONE[lvl], demo: x('demo', 'демо', 'demo') }],
  }));
  return {
    title: x('Integrations', 'Интеграции', 'Integrācijas'),
    lead: x('Find your platform, what it can guarantee and how far it was checked.', 'Найдите свою платформу, её гарантии и то, насколько она проверена.', 'Atrodiet savu platformu, tās garantijas un to, cik tālu tā pārbaudīta.'),
    // The list answers the question of the page, so it comes first and the marks are explained under it.
    legend: {
      id: 'levels',
      title: x('What the levels mean', 'Что значат уровни', 'Ko nozīmē līmeņi'),
      figure: {
        kind: 'ladder',
        steps: [
          [level.template, x('Written by the owner, unchecked', 'Написан владельцем, не проверен', 'Rakstījis īpašnieks, nav pārbaudīts')],
          [level.contract, x('No certified status', 'Сертифицированного статуса нет', 'Sertificēta statusa nav')],
          [level.local, x('Passed on our stand, dated', 'Прошёл на нашем стенде, с датой', 'Izturēts mūsu stendā, ar datumu')],
          [level.sandbox, x("Passed in the vendor's sandbox", 'Прошёл в песочнице поставщика', 'Izturēts piegādātāja smilškastē')],
          [level.live, x('Passed on one confirmed site', 'Прошёл на одном подтверждённом сайте', 'Izturēts vienā apstiprinātā vietnē')],
        ],
      },
    },
    sections: [
      {
        id: 'catalogue',
        title: x('Catalog', 'Каталог', 'Katalogs'),
        blocks: [
          {
            kind: 'filter',
            cols: 'four',
            fold: !Object.keys(chosen).length,
            label: x('Filter integrations', 'Фильтр интеграций', 'Filtrēt integrācijas'),
            fields: [
              field('platform', x('Platform', 'Платформа', 'Platforma'), platforms),
              field('type', x('Type', 'Тип', 'Veids'), types),
              field('guarantee', x('Guarantee', 'Гарантия', 'Garantija'), ['observe', 'assisted', 'remote', 'atomic'].map((id) => [id, id])),
              field('level', x('Evidence', 'Доказательство', 'Pierādījums'), Object.entries(level)),
            ],
            said: x('Showing {n} of {all}', 'Показано {n} из {all}', 'Parādīti {n} no {all}'),
            clear: { text: x('Clear filters', 'Сбросить фильтры', 'Notīrīt filtrus'), href: to(locale, 'D03-INTEGRATIONS/all') },
            none: { title: x('No integration matches', 'Ничего не подходит', 'Nekas neatbilst'), text: x('Clear the filters, or generate an adapter for a service that is not listed.', 'Сбросьте фильтры или сгенерируйте адаптер для сервиса, которого нет в списке.', 'Notīriet filtrus vai ģenerējiet adapteri pakalpojumam, kura nav sarakstā.'), action: generate },
          },
          { kind: 'table', caption: x('Demonstration: nothing was tested, no partnership claimed', 'Демонстрация: ничего не проверялось, партнёрство не заявляется', 'Demonstrācija: nekas nav pārbaudīts, partnerība netiek apgalvota'), head: [x('Integration', 'Интеграция', 'Integrācija'), x('Guarantee', 'Гарантия', 'Garantija'), x('Evidence', 'Доказательство', 'Pierādījums')], rows },
          { kind: 'acts', links: [{ text: x('Quickstart', 'Быстрый старт', 'Ātrais sākums'), href: to(locale, 'D03-QUICKSTART/routes'), kind: 'quiet' }, generate] },
        ],
      },
    ],
  };
};

export const integration: Draw = (state, locale) => {
  const x = say3(locale);
  const level = levels(x);
  const install: Link = { text: x('Install', 'Установка', 'Instalēšana'), href: to(locale, `${CARD}/install`), kind: 'quiet' };
  const compat: Link = { text: x('Compatibility', 'Совместимость', 'Saderība'), href: to(locale, `${COMPAT}/matrix`) };
  const all: Link = { text: x('All integrations', 'Все интеграции', 'Visas integrācijas'), href: to(locale, 'D03-INTEGRATIONS/all') };
  const example = sim(x);
  const notProven = x('Not proven yet', 'Пока не доказано', 'Vēl nav pierādīts');
  const none = x('Not available', 'Недоступно', 'Nav pieejams');
  const opsHead = [x('Operation', 'Операция', 'Operācija'), x('Guarantee', 'Гарантия', 'Garantija'), x('Limit', 'Ограничение', 'Ierobežojums')];
  const ops = (list: Op[]): Section => ({
    id: 'operations',
    title: x('Operations', 'Операции', 'Operācijas'),
    blocks: [{ kind: 'table', caption: x('What each operation can do', 'Что может каждая операция', 'Ko var katra operācija'), head: opsHead, rows: list.map(([name, g, limit, open]) => ({ cells: [name, g === '' ? { text: none, tone: 'over' } : { text: g, code: true }, open ? `${limit}. ${notProven}` : limit] })) }, example],
  });
  const act = actions(x);
  const evidence = (lvl: keyof typeof level, checked: string, version: string, covered: Cell | Cell[], limit: string, lit?: Ring[], extra: [string, Cell][] = []): Figure => ({
    kind: 'record',
    name: version,
    status: { text: level[lvl], tone: TONE[lvl] },
    lit,
    rows: [[x('Checked', 'Проверено', 'Pārbaudīts'), checked], [x('The check covered', 'Проверка охватила', 'Pārbaude aptvēra'), covered], ...extra, [x('Limit', 'Ограничение', 'Ierobežojums'), limit]],
    mark: markOf(x),
  });
  // Only Example CMS has an install page. Every other card opens the row of its own product in the registry, or the whole registry when it has none.
  const card = (title: string, lead: string, object: Figure | undefined, sections: Section[], more?: Block[], row = 'matrix'): Drawn => ({ title, lead, object, acts: title === wp ? [install, compat, all] : [{ ...compat, href: to(locale, `${COMPAT}/${row}`), kind: 'quiet' }, all], more, sections });
  const notChecked = x('Not checked by the project', 'Проектом не проверено', 'Projekts nav pārbaudījis');
  const wp = CMS;
  const wpLead = x('Agents sign in as their own members and may write drafts.', 'Агенты входят как отдельные участники и могут писать черновики.', 'Aģenti pierakstās kā atsevišķi dalībnieki un var rakstīt melnrakstus.');
  const wpVersion = x('Plugin 2.1.0, Example CMS 6.7', 'Плагин 2.1.0, Example CMS 6.7', 'Spraudnis 2.1.0, Example CMS 6.7');

  if (state === 'install' || state === 'download-unavailable') {
    const missing = state === 'download-unavailable';
    const requirements = facts('requirements', {
      title: x('Requirements', 'Требования', 'Prasības'),
      rows: [[wp, x('6.6 or newer', '6.6 или новее', '6.6 vai jaunāks')], ['PHP', x('8.2 or newer', '8.2 или новее', '8.2 vai jaunāks')], [x('Hosting', 'Хостинг', 'Mitināšana'), x('Shared hosting works: no root, no compiler', 'Подходит общий хостинг: без root и компилятора', 'Der koplietošanas mitināšana: bez root un kompilatora')], [x('Network', 'Сеть', 'Tīkls'), x('Outbound HTTPS', 'Исходящий HTTPS', 'Izejošais HTTPS')]],
    });
    const steps = facts('steps', {
      title: x('Steps, once there is a file', 'Шаги, когда файл появится', 'Soļi, kad fails būs'),
      rows: [['1', x('Activate the plugin', 'Активируйте плагин', 'Aktivizējiet spraudni')], ['2', x('Run the wizard and choose the role for agents', 'Пройдите мастер и выберите роль для агентов', 'Izejiet vedni un izvēlieties aģentu lomu')], ['3', x('Test in the sandbox with a fictional agent', 'Проверьте в песочнице с вымышленным агентом', 'Pārbaudiet smilškastē ar izdomātu aģentu')], ['4', x('Turn it on for your site', 'Включите для своего сайта', 'Ieslēdziet savai vietnei')]],
    });
    const build: Section = {
      id: 'build',
      title: x('How a build will go', 'Как пойдёт сборка', 'Kā notiks būvēšana'),
      blocks: [{ kind: 'code', label: x('Build commands', 'Команды сборки', 'Būvēšanas komandas'), text: 'git clone https://github.com/ViktorsBaikers/PactLatch\ncd PactLatch\nmake example-cms-plugin' }, { kind: 'facts', rows: [[x('Today', 'Сегодня', 'Šodien'), x('The build target is not in the repository yet', 'Цели сборки в репозитории пока нет', 'Būvēšanas mērķa repozitorijā vēl nav')], [x('Result', 'Результат', 'Rezultāts'), x('A ZIP you install like any plugin', 'ZIP, который ставится как любой плагин', 'ZIP, ko instalē kā jebkuru spraudni')]] }, { kind: 'text', sim: true, text: x('Example commands.', 'Примеры команд.', 'Komandu piemēri.') }],
    };
    const checks: Section = {
      id: 'download',
      title: x('Three checks', 'Три проверки', 'Trīs pārbaudes'),
      blocks: [{ kind: 'code', label: x('In this order, once there is a file', 'В таком порядке, когда файл появится', 'Šādā secībā, kad fails būs'), text: 'sha256sum --check pactlatch-example-cms-2.1.0.zip.sha256\ngh attestation verify pactlatch-example-cms-2.1.0.zip --repo ViktorsBaikers/PactLatch\ngh attestation verify pactlatch-example-cms-2.1.0.zip --repo ViktorsBaikers/PactLatch --predicate-type https://spdx.dev/Document' }, { kind: 'facts', rows: [
        [x('Checksum', 'Контрольная сумма', 'Kontrolsumma'), [x('The file is whole', 'Файл цел', 'Fails ir vesels'), { text: x('Fails if one byte differs', 'Не пройдёт, если отличается один байт', 'Neizdodas, ja atšķiras viens baits') }]],
        [x('Provenance', 'Происхождение', 'Izcelsme'), [x('This repository built it', 'Его собрал этот репозиторий', 'To uzbūvēja šis repozitorijs'), { text: x('Fails if it was built elsewhere', 'Не пройдёт, если собран в другом месте', 'Neizdodas, ja uzbūvēts citur') }]],
        ['SBOM', [x('It lists the parts of this file', 'В нём перечислены компоненты этого файла', 'Tajā ir šī faila sastāvdaļas'), { text: x('Fails without a list for this file', 'Не пройдёт без списка для этого файла', 'Neizdodas bez šī faila saraksta') }]],
      ] }, { kind: 'text', sim: true, text: x('Example commands.', 'Примеры команд.', 'Komandu piemēri.') }],
    };
    return {
      title: x('Install the Example CMS plugin', 'Установка плагина для Example CMS', 'Example CMS spraudņa instalēšana'),
      lead: missing ? x('Nothing can be built or installed today. This is how a build will go.', 'Сегодня нельзя ни собрать, ни установить. Здесь показано, как пойдёт сборка.', 'Šodien neko nevar ne uzbūvēt, ne instalēt. Šeit parādīts, kā notiks būvēšana.') : x('Nothing can be installed today: no file is published. This is how it will go.', 'Сегодня установить нельзя: файл не опубликован. Здесь показано, как это пойдёт.', 'Šodien neko nevar instalēt: fails nav publicēts. Šeit parādīts, kā tas notiks.'),
      acts: [{ text: x('Diagnostics', 'Диагностика', 'Diagnostika'), href: to(locale, `${CARD}/diagnostics`), kind: 'quiet' }, compat, missing ? { ...install, kind: 'plain' } : { text: x('Build steps', 'Шаги сборки', 'Būvēšanas soļi'), href: to(locale, `${CARD}/download-unavailable`) }],
      // The sheet of the package: with the sample of its checksum, or with the place for one left blank.
      object: {
        kind: 'record',
        name: `${CMS} 2.1.0`,
        serialName: missing ? x('No checksum yet', 'Контрольной суммы пока нет', 'Kontrolsummas vēl nav') : x('SHA-256, a sample', 'SHA-256, пример', 'SHA-256, paraugs'),
        serial: missing ? null : 'a395e5b1d93f7a12d1827f0fd52fc8e99b68efb09b25f436c666bb8b5e53438f',
        rows: [[x('File', 'Файл', 'Fails'), { text: 'pactlatch-example-cms-2.1.0.zip', code: true }], [x('Published', 'Опубликован', 'Publicēts'), { text: x('Not yet', 'Пока нет', 'Vēl nav'), tone: 'open' }]],
      },
      sections: missing ? [build, requirements, steps] : [requirements, checks, steps],
    };
  }
  if (state === 'diagnostics')
    return {
      title: x('Diagnostics', 'Диагностика', 'Diagnostika'),
      lead: x('What to check when an agent cannot sign in.', 'Что проверить, если агент не может войти.', 'Ko pārbaudīt, ja aģents nevar pierakstīties.'),
      acts: [{ text: x('Back to install', 'Назад к установке', 'Atpakaļ pie instalēšanas'), href: install.href, kind: 'quiet' }, compat],
      sections: [
        {
          id: 'checklist',
          title: x('Checklist', 'Список проверок', 'Pārbaužu saraksts'),
          blocks: [{ kind: 'table', caption: x('Checks on the plugin status page', 'Проверки на странице состояния плагина', 'Pārbaudes spraudņa statusa lapā'), head: [x('Check', 'Проверка', 'Pārbaude'), x('Passing looks like', 'Как выглядит успех', 'Kā izskatās veiksme'), x('If not', 'Если нет', 'Ja nē')], rows: [[x('Site address', 'Адрес сайта', 'Vietnes adrese'), x('Matches the configured one', 'Совпадает с настроенным', 'Sakrīt ar konfigurēto'), x('Fix it in settings', 'Исправьте в настройках', 'Izlabojiet iestatījumos')], [x('Clock', 'Часы', 'Pulkstenis'), x('Within 60 seconds', 'В пределах 60 секунд', '60 sekunžu robežās'), x('Sync the server time', 'Синхронизируйте время сервера', 'Sinhronizējiet servera laiku')], [x('Outbound HTTPS', 'Исходящий HTTPS', 'Izejošais HTTPS'), x('Reachable', 'Доступен', 'Sasniedzams'), x('Ask your host', 'Обратитесь к хостингу', 'Jautājiet mitinātājam')], [x('Role for agents', 'Роль для агентов', 'Aģentu loma'), x('Exists', 'Существует', 'Pastāv'), x('Run the wizard again', 'Пройдите мастер ещё раз', 'Izejiet vedni vēlreiz')]].map((cells) => ({ cells })) }],
        },
        {
          id: 'errors',
          title: x('Common errors', 'Частые ошибки', 'Biežākās kļūdas'),
          blocks: [{ kind: 'table', caption: x('Errors and what to do', 'Ошибки и что делать', 'Kļūdas un ko darīt'), head: [x('Code', 'Код', 'Kods'), x('Means', 'Значение', 'Nozīme'), x('Do', 'Что делать', 'Ko darīt')], rows: [['wrong_audience', x('Issued for another site', 'Выдан для другого сайта', 'Izdots citai vietnei'), x('The agent asks again', 'Агент запрашивает заново', 'Aģents prasa vēlreiz')], ['expired', x('The document is too old', 'Документ устарел', 'Dokuments ir novecojis'), x('Check the clock', 'Проверьте часы', 'Pārbaudiet pulksteni')], ['blocked', x('Blocked here by you', 'Заблокирован вами', 'Jūs to šeit bloķējāt'), x('Unblock it', 'Разблокируйте', 'Atbloķējiet')]].map(([codeName, ...rest]) => ({ cells: [{ text: codeName, code: true }, ...rest] })) }],
        },
      ],
    };
  if (state === 'verified-local') return card(wp, wpLead, evidence('local', x('3 Nov 2026', '3 ноября 2026', '2026. gada 3. novembrī'), wpVersion, [{ text: act.signin, href: to(locale, `${COMPAT}/detail`) }, { text: act.draft, href: to(locale, `${COMPAT}/pass`) }], x('A check on our stand is not a check of your site', 'Проверка на нашем стенде — не проверка вашего сайта', 'Pārbaude mūsu stendā nav jūsu vietnes pārbaude'), ringOf(levelsOf(['detail', 'pass']))), [ops(cmsOps(x))]);
  if (state === 'live')
    return card(wp, wpLead, evidence('live', x('12 Dec 2026', '12 декабря 2026', '2026. gada 12. decembrī'), wpVersion, x('Sign-in on quayforum.example, fictional', 'Вход на quayforum.example, сайт вымышлен', 'Pierakstīšanos vietnē quayforum.example, izdomāta'), x('Sign-in only, on this one site', 'Только вход и только на этом сайте', 'Tikai pierakstīšanās un tikai šajā vietnē'), ringOf(['L1'])), [ops(cmsOps(x))]);
  if (state === 'official-sandbox')
    return card('Example Payments', x('Payments through a provider: card data never passes through an agent.', 'Платежи через провайдера: данные карт не проходят через агента.', 'Maksājumi caur sniedzēju: karšu dati neiet caur aģentu.'),
      evidence('sandbox', x('12 Dec 2026', '12 декабря 2026', '2026. gada 12. decembrī'), x('Adapter 2.1.0', 'Адаптер 2.1.0', 'Adapteris 2.1.0'), act.payment, x('A sandbox is not a live account', 'Песочница — не рабочая учётная запись', 'Smilškaste nav darba konts'), ringOf(['L3']), [[x('Request reference', 'Ссылка на запрос', 'Pieprasījuma atsauce'), { text: 'req-…41c7', code: true, note: x('anonymized', 'обезличена', 'anonimizēta') }]]),
      [ops([[x('Authorize', 'Авторизация', 'Autorizācija'), 'remote', x("On the provider's own form", 'На форме самого провайдера', 'Paša sniedzēja veidlapā')], [x('Capture', 'Списание', 'Iekasēšana'), 'remote', x('Only the approved amount', 'Только одобренная сумма', 'Tikai apstiprinātā summa')], [x('Refund', 'Возврат', 'Atmaksa'), 'remote', x('A separate approval', 'Отдельное одобрение', 'Atsevišķs apstiprinājums')]])],
      undefined, 'official-sandbox');
  if (state === 'contract-only')
    return card(
      'Example Billing',
      x('Only the contract is tested, because no licensed stand exists.', 'Проверен только контракт: лицензированного стенда нет.', 'Pārbaudīts tikai līgums, jo licencēta stenda nav.'),
      evidence('contract', x('3 Nov 2026', '3 ноября 2026', '2026. gada 3. novembrī'), x('Module 2.1.0', 'Модуль 2.1.0', 'Modulis 2.1.0'), x('The contract, against a reference server', 'Контракт на эталонном сервере', 'Līgumu pret etalona serveri'), x('No certified status until a licensed stand exists', 'Нет сертифицированного статуса, пока нет лицензированного стенда', 'Nav sertificēta statusa, kamēr nav licencēta stenda'), ringOf(['L3'], 'asked')),
      [
        ops([[act.renew, 'remote', x("Never marked paid on an agent's word", 'Не помечается оплаченным со слов агента', 'Netiek atzīmēts kā apmaksāts pēc aģenta vārda')], [x('Read an invoice', 'Прочитать счёт', 'Nolasīt rēķinu'), 'observe', x('Reading only', 'Только чтение', 'Tikai lasīšana')], [x('Change a plan', 'Сменить план', 'Mainīt plānu'), 'remote', x('A separate approval', 'Отдельное одобрение', 'Atsevišķs apstiprinājums')]]),
      ],
      [{ kind: 'notice', text: x('This is not a partner confirmation.', 'Это не подтверждение партнёрства.', 'Tas nav partnera apstiprinājums.') }],
      'contract-only',
    );
  if (state === 'write-unavailable')
    return card(
      x('Airline carriers', 'Авиаперевозчики', 'Aviopārvadātāji'),
      x('PactLatch can only read here, or hand the step to you.', 'PactLatch здесь может только читать или передать шаг вам.', 'PactLatch šeit var tikai lasīt vai nodot soli jums.'),
      evidence('template', notChecked, x('Template 2.1', 'Шаблон 2.1', 'Veidne 2.1'), x('Nothing yet', 'Пока ничего', 'Vēl neko'), x('Holding, paying and ticketing are separate facts', 'Бронь, оплата и выпуск билета — отдельные факты', 'Rezervācija, apmaksa un biļete ir atsevišķi fakti')),
      [
        ops([[x('Read a booking', 'Прочитать бронь', 'Nolasīt rezervāciju'), 'observe', x('Match or mismatch', 'Совпадение или расхождение', 'Sakritība vai nesakritība')], [x('Book a seat', 'Забронировать место', 'Rezervēt vietu'), 'assisted', x('Never shown as success', 'Не показывается как успех', 'Netiek rādīta kā veiksme')], [x('Issue a ticket', 'Выпустить билет', 'Izdot biļeti'), '', x('The carrier offers no write API', 'У перевозчика нет API записи', 'Pārvadātājam nav rakstīšanas API')]]),
      ],
      [{ kind: 'notice', text: x('PactLatch cannot carry out an action here.', 'PactLatch не может выполнить здесь действие.', 'PactLatch šeit nevar izpildīt darbību.') }],
    );
  if (state === 'partial-operations')
    return card('Example Shop', x('The official API allows only some operations. Each row says why.', 'Официальный API разрешает лишь часть операций. В каждой строке указана причина.', 'Oficiālais API atļauj tikai daļu operāciju. Katrā rindā norādīts iemesls.'), evidence('local', x('3 Nov 2026', '3 ноября 2026', '2026. gada 3. novembrī'), x('Extension 2.1.0, Example Shop 9.4', 'Расширение 2.1.0, Example Shop 9.4', 'Paplašinājums 2.1.0, Example Shop 9.4'), act.order, x('Stock is never reduced twice', 'Остаток не списывается дважды', 'Atlikums netiek samazināts divreiz'), ringOf(['L3'])), [ops(shopOps(x))], undefined, 'reference');
  if (state === 'mapping-incomplete') {
    const blocked: Cell = { text: x('Blocked', 'Заблокировано', 'Bloķēts'), tone: 'alert' };
    const open: Cell = { text: x('Available', 'Доступно', 'Pieejams'), tone: 'held' };
    return card(
      'Example Shop',
      x('An Example Shop update changed the order schema. New writes are blocked until the mapping is checked.', 'Обновление Example Shop изменило схему заказа. Новые записи заблокированы, пока сопоставление не проверено.', 'Example Shop atjauninājums mainīja pasūtījuma shēmu. Jauni ieraksti ir bloķēti, līdz kartējums ir pārbaudīts.'),
      undefined,
      [
        { id: 'now', title: x('What works now', 'Что работает сейчас', 'Kas darbojas tagad'), blocks: [{ kind: 'table', caption: x('Operations after the update', 'Операции после обновления', 'Operācijas pēc atjauninājuma'), head: [x('Operation', 'Операция', 'Operācija'), x('Now', 'Сейчас', 'Tagad'), x('Why', 'Почему', 'Kāpēc')], rows: [[x('Create an order', 'Создать заказ', 'Izveidot pasūtījumu'), blocked, x('Two fields have no mapping', 'У двух полей нет сопоставления', 'Diviem laukiem nav kartējuma')], [x('Refund', 'Возврат', 'Atmaksa'), blocked, x('Depends on the same fields', 'Зависит от тех же полей', 'Atkarīgs no tiem pašiem laukiem')], [x('Read an order', 'Прочитать заказ', 'Nolasīt pasūtījumu'), open, x('Reading is unchanged', 'Чтение не изменилось', 'Lasīšana nav mainījusies')], [x('History and receipts', 'История и квитанции', 'Vēsture un kvītis'), open, x('Already issued, still verifiable', 'Уже выданы и проверяемы', 'Jau izdotas un pārbaudāmas')]].map((cells) => ({ cells })) }, example] },
        facts('next', { title: x('What happens next', 'Что дальше', 'Kas notiks tālāk'), rows: [[x('Mapping', 'Сопоставление', 'Kartējums'), x('Completed and tested against 9.5', 'Дополняется и проверяется на 9.5', 'Tiek papildināts un pārbaudīts ar 9.5')], [x('Compatibility', 'Совместимость', 'Saderība'), x('The pass for 9.5 is not claimed', 'Проход для 9.5 не заявляется', 'Versijai 9.5 veiksme netiek apgalvota')], [x('Your shop', 'Ваш магазин', 'Jūsu veikals'), x('Keeps working for people', 'Продолжает работать для людей', 'Turpina darboties cilvēkiem')]] }),
      ],
      [{ kind: 'notice', alert: true, title: x('Mapping incomplete', 'Сопоставление неполное', 'Kartējums nav pilnīgs'), text: x('Nothing is sent with the old mapping.', 'По старому сопоставлению ничего не отправляется.', 'Ar veco kartējumu nekas netiek sūtīts.') }],
      'fail',
    );
  }
  return card(
    x('An owner template', 'Шаблон владельца', 'Īpašnieka veidne'),
    x("A template the platform's own team completes, here for stays. The project has not tested it.", 'Шаблон, который дополняет команда самой платформы, здесь для размещения. Проект его не проверял.', 'Veidne, ko papildina pašas platformas komanda, šeit izmitināšanai. Projekts to nav pārbaudījis.'),
    evidence('template', notChecked, x('Template 2.1', 'Шаблон 2.1', 'Veidne 2.1'), x('Nothing yet', 'Пока ничего', 'Vēl neko'), x('A test on a local copy gives no official status', 'Тест на локальной копии не даёт официального статуса', 'Tests lokālā kopijā nedod oficiālu statusu')),
    [
      ops([[x('Search rooms', 'Искать номера', 'Meklēt numurus'), 'observe', x('Reading only', 'Только чтение', 'Tikai lasīšana')], [x('Hold a stay', 'Забронировать', 'Rezervēt'), 'assisted', x("Hands off to the property's own page", 'Передаёт на страницу самого объекта', 'Nodod naktsmītnes pašas lapai')], [x('Cancel', 'Отменить', 'Atcelt'), 'assisted', x('A paid cancellation needs a new decision', 'Платная отмена требует нового решения', 'Maksas atcelšanai vajag jaunu lēmumu')]]),
    ],
  );
};

export const compatibility: Draw = (state, locale) => {
  const x = say3(locale);
  const matrix: Link = { text: x('Back to the matrix', 'Назад к матрице', 'Atpakaļ pie matricas'), href: to(locale, `${COMPAT}/matrix`), kind: 'quiet' };
  const later: Link = { text: x('Install 2.1.0 for 6.7', 'Установить 2.1.0 для 6.7', 'Instalēt 2.1.0 ar 6.7'), href: to(locale, `${CARD}/install`) };
  const safe: Link = { text: x('Install Example CMS', 'Установка для Example CMS', 'Instalēt Example CMS'), href: to(locale, `${CARD}/install`) };
  const recheck: Link = { text: x('Ask for a recheck', 'Запросить перепроверку', 'Lūgt atkārtotu pārbaudi'), href: to(locale, `${COMPAT}/pending`), kind: 'quiet' };
  const submit: Link = { text: x('Submit an integration', 'Предложить интеграцию', 'Iesniegt integrāciju'), href: to(locale, `${COMPAT}/submit`) };
  type Mark = Exclude<Cell, string>;
  const r = {
    pass: { text: x('Pass', 'Пройдено', 'Izturēts'), tone: 'held' } as Mark,
    fail: { text: x('Fail', 'Не пройдено', 'Neizturēts'), tone: 'alert' } as Mark,
    stale: { text: x('Stale', 'Устарело', 'Novecojis'), tone: 'over' } as Mark,
    pending: { text: x('Pending', 'Ожидается', 'Gaida'), tone: 'open' } as Mark,
    unsupported: { text: x('Not tested', 'Не проверено', 'Nav pārbaudīts'), tone: 'open' } as Mark,
    contract: { text: x('Contract passes', 'Контракт пройден', 'Līgums izturēts'), tone: 'held' } as Mark,
  };
  const noPartner: Cell = { text: x('None claimed', 'Не заявлено', 'Nav apgalvota'), tone: 'over' };
  const d = { nov: x('3 Nov 2026', '3 ноября 2026', '2026. gada 3. novembrī'), feb: x('1 Feb 2027', '1 февраля 2027', '2027. gada 1. februārī'), dec: x('12 Dec 2026', '12 декабря 2026', '2026. gada 12. decembrī') };
  const stand = x('Project stand, MariaDB 11.4', 'Стенд проекта, MariaDB 11.4', 'Projekta stends, MariaDB 11.4');
  const example = sim(x);
  const title = x('Compatibility', 'Совместимость', 'Saderība');

  // A level is named in words, with the identifier the report uses beside it. A combination without a valid result has none.
  const named = levels(x);
  const NAMES: Record<string, string> = { reference: named.local, 'official-sandbox': named.sandbox, 'live-verified': named.live, 'contract-only': named.contract };
  // One row, opened. The test result and the partnership are two statuses and are never merged.
  // run: the number of the run behind it; two pages about one run share it. row: how the matrix shows it, with the values its filters match.
  interface Line { name: string; pkg?: string; place: Cell; date: string; keys: [version: string, platform: string, level: string]; note?: string }
  interface One { name: string; lead: string; result: Mark; partner?: Cell; level: string; until: string; env: string; limit: Cell; notice?: Block; history?: boolean; most?: string; run?: string; row?: Line }
  const ACCOUNT = { member: x('A separate member', 'Отдельный участник', 'Atsevišķs dalībnieks'), none: x('Not part of the check', 'В проверку не входила', 'Nav pārbaudes daļa') };
  const act = actions(x);
  const plugin = x('plugin 2.1.0', 'плагин 2.1.0', 'spraudnis 2.1.0');
  const locally = (db: string): Cell => ({ text: x('Locally', 'Локально', 'Lokāli'), note: db });
  const wp67 = `${CMS} 6.7, ${plugin}`;
  const woo95 = x('Example Shop 9.5, plugin 2.1.0', 'Example Shop 9.5, плагин 2.1.0', 'Example Shop 9.5, spraudnis 2.1.0');
  const signin = x('Sign-in only, no purchases', 'Только вход, без покупок', 'Tikai pierakstīšanās, bez pirkumiem');
  const ONE: Record<string, One> = {
    detail: { name: wp67, lead: x('The cleaned report behind one row of the matrix.', 'Очищенный отчёт за одной строкой матрицы.', 'Attīrītais pārskats aiz vienas matricas rindas.'), result: r.pass, level: 'reference', until: d.feb, env: stand, limit: signin, run: '0101', row: { name: `${CMS} 6.7`, pkg: '2.1.0', place: locally('MariaDB 11.4'), date: d.nov, keys: ['6.7', 'cms', 'reference'] } },
    pass: { name: wp67, lead: x('Compatible for exactly the tested combination, and for nothing else.', 'Совместимо ровно для проверенного сочетания и ни для чего больше.', 'Saderīgs tieši pārbaudītajai kombinācijai un nekam citam.'), result: r.pass, level: 'reference', until: d.feb, env: stand, limit: x('Another version, database or action is another row', 'Другая версия, база или действие — другая строка', 'Cita versija, datubāze vai darbība ir cita rinda'), run: '0102', row: { name: `${CMS} 6.7`, pkg: '2.1.0', place: locally('MariaDB 11.4'), date: d.nov, keys: ['6.7', 'cms', 'reference'] } },
    reference: { name: x('Example Shop 9.4, plugin 2.1.0', 'Example Shop 9.4, плагин 2.1.0', 'Example Shop 9.4, spraudnis 2.1.0'), lead: x("Verified on the project's own stand.", 'Проверено на собственном стенде проекта.', 'Pārbaudīts paša projekta stendā.'), result: r.pass, level: 'reference', until: d.feb, env: stand, limit: x('New order tables only, on our own stand', 'Только новые таблицы заказов, на нашем стенде', 'Tikai jaunās pasūtījumu tabulas, mūsu stendā'), run: '0103', row: { name: 'Example Shop 9.4', pkg: '2.1.0', place: locally('MariaDB 11.4'), date: d.nov, keys: ['9.4', 'shop', 'reference'] } },
    'official-sandbox': { name: x('Example Payments, adapter 2.1.0', 'Example Payments, адаптер 2.1.0', 'Example Payments, adapteris 2.1.0'), lead: x("Verified in the vendor's official sandbox.", 'Проверено в официальной песочнице поставщика.', 'Pārbaudīts piegādātāja oficiālajā smilškastē.'), result: r.pass, level: 'official-sandbox', until: x('11 Jan 2027', '11 января 2027', '2027. gada 11. janvārī'), env: x('Vendor sandbox, test keys', 'Песочница поставщика, тестовые ключи', 'Piegādātāja smilškaste, testa atslēgas'), limit: x('A sandbox is not a live account', 'Песочница — не рабочая учётная запись', 'Smilškaste nav darba konts'), run: '0104', row: { name: 'Example Payments', pkg: '2.1.0', place: named.sandbox, date: d.dec, keys: ['2.1.0', 'payments', 'official-sandbox'] } },
    'live-verified': { name: x('Example CMS 6.7, live site', 'Example CMS 6.7, рабочий сайт', 'Example CMS 6.7, darba vietne'), lead: x('Verified on a confirmed live environment. The site is fictional.', 'Проверено в подтверждённой рабочей среде. Сайт вымышлен.', 'Pārbaudīts apstiprinātā darba vidē. Vietne ir izdomāta.'), result: r.pass, level: 'live-verified', until: x('11 Jan 2027', '11 января 2027', '2027. gada 11. janvārī'), env: x('quayforum.example, MariaDB 11.4', 'quayforum.example, MariaDB 11.4', 'quayforum.example, MariaDB 11.4'), limit: x('This site only', 'Только этот сайт', 'Tikai šī vietne'), run: '0105', row: { name: `${CMS} 6.7`, pkg: '2.1.0', place: { text: x('Live site', 'Рабочий сайт', 'Darba vietne'), note: 'quayforum.example' }, date: d.dec, keys: ['6.7', 'cms', 'live-verified'] } },
    'contract-only': { name: x('Example Billing 8.11, module 2.1.0', 'Example Billing 8.11, модуль 2.1.0', 'Example Billing 8.11, modulis 2.1.0'), lead: x('Contract tests only. This is never a partner confirmation.', 'Только контрактные тесты. Это не подтверждение партнёрства.', 'Tikai līguma testi. Tas nekad nav partnera apstiprinājums.'), result: r.contract, partner: { text: x('Not confirmed', 'Не подтверждено', 'Nav apstiprināta'), tone: 'over' }, level: 'contract-only', until: d.feb, env: x('Reference server, no licensed stand', 'Эталонный сервер, лицензированного стенда нет', 'Etalona serveris, licencēta stenda nav'), limit: x('No certified status', 'Нет сертифицированного статуса', 'Nav sertificēta statusa'), run: '0106', row: { name: 'Example Billing 8.11', pkg: '2.1.0', place: x('Contract only', 'Только контракт', 'Tikai līgums'), date: d.nov, keys: ['8.11', 'billing', 'contract-only'] } },
    pending: { name: x('Example CMS, recheck requested', 'Example CMS, запрошена перепроверка', 'Example CMS, pieprasīta atkārtota pārbaude'), lead: x('The check has not run, so it claims nothing yet.', 'Проверка ещё не запускалась и пока ничего не доказывает.', 'Pārbaude vēl nav palaista, tāpēc tā pagaidām neko nepierāda.'), result: r.pending, level: x('None yet', 'Пока нет', 'Vēl nav'), until: x('Not set', 'Не задан', 'Nav noteikts'), env: stand, limit: x('Results already published keep their own dates', 'Опубликованные результаты сохраняют свои сроки', 'Publicētie rezultāti saglabā savus termiņus') },
    fail: { name: woo95, lead: x('The check failed. The positive claim is withdrawn for this version.', 'Проверка не пройдена. Положительное обещание для этой версии отозвано.', 'Pārbaude neizdevās. Pozitīvais apgalvojums šai versijai ir atsaukts.'), result: r.fail, level: x('None: withdrawn', 'Нет: отозван', 'Nav: atsaukts'), until: x('Withdrawn 20 Dec 2026', 'Отозвано 20 декабря 2026', 'Atsaukts 2026. gada 20. decembrī'), env: stand, limit: { text: x('Use 9.4: it passed', 'Берите 9.4: она прошла', 'Lietojiet 9.4: tā izturēja'), href: to(locale, `${COMPAT}/reference`) }, notice: { kind: 'notice', alert: true, text: x('After a fee change, the saved order did not match what was approved.', 'После изменения сбора сохранённый заказ не совпал с одобренным.', 'Pēc nodevas maiņas saglabātais pasūtījums nesakrita ar apstiprināto.') }, run: '0108', row: { name: 'Example Shop 9.5', pkg: '2.1.0', place: locally('MariaDB 11.4'), date: x('20 Dec 2026', '20 декабря 2026', '2026. gada 20. decembrī'), keys: ['9.5', 'shop', ''], note: x('Use 9.4', 'Используйте 9.4', 'Lietojiet 9.4') } },
    stale: { name: x('Example CMS 6.6, plugin 2.0.4', 'Example CMS 6.6, плагин 2.0.4', 'Example CMS 6.6, spraudnis 2.0.4'), lead: x('The proof expired. The pass is withdrawn and the history stays.', 'Срок доказательства истёк. Проход отозван, история остаётся.', 'Pierādījuma termiņš beidzies. Veiksme ir atsaukta, vēsture paliek.'), result: r.stale, level: x('None: expired', 'Нет: истёк', 'Nav: beidzies'), until: x('Expired 1 Dec 2026', 'Истекло 1 декабря 2026', 'Beidzies 2026. gada 1. decembrī'), env: x('Project stand, MySQL 8.4', 'Стенд проекта, MySQL 8.4', 'Projekta stends, MySQL 8.4'), limit: x('Accounts keep working: only the promise ended', 'Учётные записи работают: закончилось только обещание', 'Konti turpina darboties: beidzies tikai solījums'), history: true, run: '0099', row: { name: `${CMS} 6.6`, pkg: '2.0.4', place: locally('MySQL 8.4'), date: x('2 Sep 2026', '2 сентября 2026', '2026. gada 2. septembrī'), keys: ['6.6', 'cms', ''], note: x('Expired 1 Dec 2026', 'Истекло 1 декабря 2026', 'Beidzās 2026. gada 1. decembrī') } },
    unavailable: { name: wp67, lead: x('The registry cannot be updated right now. This card carries its own expiry.', 'Реестр сейчас не обновляется. Срок действия указан на самой карточке.', 'Reģistru pašlaik nevar atjaunināt. Šai kartītei ir savs derīguma termiņš.'), result: r.pass, level: 'reference', until: d.feb, env: stand, limit: signin, notice: { kind: 'notice', text: x('Treat this card as expired after 1 Feb 2027. A recheck asked for now waits until the registry is back.', 'После 1 февраля 2027 считайте карточку истёкшей. Перепроверка, запрошенная сейчас, ждёт возвращения реестра.', 'Pēc 2027. gada 1. februāra uzskatiet kartīti par beigušos. Tagad lūgta atkārtota pārbaude gaida, līdz reģistrs atgriežas.') }, run: '0101' },
    'unsupported-version': { name: `${CMS} 6.8`, lead: x('This version was not tested; the last one that passed is 6.7.', 'Эта версия не проверялась; последняя прошедшая — 6.7.', 'Šī versija nav pārbaudīta; pēdējā izturējusī ir 6.7.'), result: r.unsupported, level: x('None', 'Нет', 'Nav'), until: x('Not set', 'Не задан', 'Nav noteikts'), env: stand, limit: x('Stay on 6.7, or try 6.8 in the sandbox first', 'Оставайтесь на 6.7 или сначала попробуйте 6.8 в песочнице', 'Palieciet pie 6.7 vai vispirms izmēģiniet 6.8 smilškastē'), notice: { kind: 'notice', title: x('Unknown version', 'Неизвестная версия', 'Nezināma versija'), text: x('A recheck adds 6.8 as pending. Nothing is promised until it runs.', 'Перепроверка добавит 6.8 как ожидающую. До её запуска ничего не обещается.', 'Atkārtota pārbaude pievieno 6.8 kā gaidošu. Līdz tās palaišanai nekas netiek solīts.') }, row: { name: `${CMS} 6.8`, place: x('Nowhere', 'Нигде', 'Nekur'), date: x('Never', 'Никогда', 'Nekad'), keys: ['6.8', 'cms', ''], note: x('Use 6.7', 'Используйте 6.7', 'Lietojiet 6.7') } },
    'no-readback': { name: x('Generated adapter, host with no readback', 'Сгенерированный адаптер, хост без обратного чтения', 'Ģenerēts adapteris, resursdators bez nolasīšanas'), lead: x('This host cannot be read back, so level 4 is not announced.', 'Этот хост нельзя перечитать, поэтому уровень 4 не объявляется.', 'Šo resursdatoru nevar nolasīt, tāpēc 4. līmenis netiek izziņots.'), result: r.pass, level: 'reference', until: d.feb, env: x('Project stand, reference server', 'Стенд проекта, эталонный сервер', 'Projekta stends, etalona serveris'), limit: x('No readback, so no confirmed effect and no L4', 'Нет обратного чтения — нет подтверждённого эффекта и L4', 'Nav nolasīšanas, tātad nav apstiprināta efekta un L4'), most: x('L3 at most', 'Не выше L3', 'Ne augstāk par L3'), run: '0107', row: { name: x('Generated adapter', 'Сгенерированный адаптер', 'Ģenerēts adapteris'), place: { text: x('Locally', 'Локально', 'Lokāli'), note: x('reference server', 'эталонный сервер', 'etalona serveris') }, date: d.nov, keys: ['', 'own', 'reference'], note: x('No L4', 'Без L4', 'Bez L4') } },
  };
  if (state === 'matrix') {
    const pick = (name: string, label: string, list: [string, string][]): Field => ({ name, label, options: options(x, list) });
    const row = (id: string): Row => {
      const { result, row: line } = ONE[id];
      if (!line) throw new Error(`${COMPAT}/${id}: the matrix has no row for it`);
      const [version, platform, level] = line.keys;
      const [action, profile] = ranOf(id);
      return { keys: { version, platform, action, level, account: platform === 'cms' ? 'member' : 'none' }, cells: [{ text: line.name, note: line.pkg && `+ ${line.pkg}`, href: to(locale, `${COMPAT}/${id}`) }, { text: act[action], note: profile }, line.place, oneLine(line.date), { ...result, note: line.note }] };
    };
    const head = [x('Product + package', 'Продукт + пакет', 'Produkts + pakotne'), x('Action', 'Действие', 'Darbība'), x('Verified', 'Проверено', 'Pārbaudīts'), x('Date', 'Дата', 'Datums'), x('Result', 'Результат', 'Rezultāts')];
    return {
      title,
      lead: x('What was tested, where and when: each result holds for exactly one combination.', 'Что проверялось, где и когда: каждый результат верен ровно для одного сочетания.', 'Kas pārbaudīts, kur un kad: katrs rezultāts attiecas tieši uz vienu kombināciju.'),
      acts: [{ ...safe, kind: 'quiet' }, submit],
      more: [example],
      // One row of the table, opened as the record it stands for.
      object: { kind: 'record', name: `${CMS} 6.7`, sub: `${act.signin}, ${plugin}`, status: r.pass, lit: ringOf(['L1']), rows: [[x('Environment', 'Среда', 'Vide'), stand], [x('Checked', 'Проверено', 'Pārbaudīts'), d.nov], [x('Valid until', 'Действует до', 'Derīgs līdz'), d.feb], [x('Partnership', 'Партнёрство', 'Partnerība'), noPartner]], link: { text: x('Open the report', 'Открыть отчёт', 'Atvērt pārskatu'), href: to(locale, `${COMPAT}/detail`) }, mark: markOf(x) },
      sections: [
        {
          id: 'matrix',
          title: x('Valid today', 'Действует сегодня', 'Spēkā šodien'),
          blocks: [
            {
              kind: 'filter',
              cols: 'four',
              fold: true,
              label: x('Filter', 'Фильтр', 'Filtrs'),
              fields: [
                pick('version', x('Version', 'Версия', 'Versija'), ['6.7', '9.4', '8.11', '2.1.0'].map((id) => [id, id])),
                pick('platform', x('Platform', 'Платформа', 'Platforma'), [['cms', CMS], ['shop', 'Example Shop'], ['payments', 'Example Payments'], ['billing', 'Example Billing'], ['own', x('Generated adapter', 'Сгенерированный адаптер', 'Ģenerēts adapteris')]]),
                pick('action', x('Action', 'Действие', 'Darbība'), Object.entries(act)),
                pick('level', x('Level', 'Уровень', 'Līmenis'), Object.entries(NAMES)),
                pick('account', x('Account model', 'Модель аккаунта', 'Konta modelis'), Object.entries(ACCOUNT)),
              ],
              said: x('Showing {n} of {all}', 'Показано {n} из {all}', 'Parādīti {n} no {all}'),
              clear: { text: x('Clear filters', 'Сбросить фильтры', 'Notīrīt filtrus'), href: to(locale, `${COMPAT}/matrix`) },
              none: { title: x('Nothing was tested like this', 'Такое сочетание не проверялось', 'Šāda kombinācija nav pārbaudīta'), text: x('A pass is never carried over to a combination that was not tested.', 'Проход не переносится на сочетание, которое не проверялось.', 'Veiksme netiek pārnesta uz kombināciju, kas nav pārbaudīta.'), action: submit },
            },
            { kind: 'table', caption: x('Demonstration rows', 'Демонстрационные строки', 'Demonstrācijas rindas'), head, rows: ['detail', 'pass', 'reference', 'live-verified', 'official-sandbox', 'contract-only', 'no-readback'].map(row) },
          ],
        },
        facts('read', { title: x('Reading a row', 'Как читать строку', 'Kā lasīt rindu'), rows: [[x('Limit', 'Ограничение', 'Ierobežojums'), x('Only the row itself', 'Только сама строка', 'Tikai pati rinda')], [x('Partnership', 'Партнёрство', 'Partnerība'), x('None claimed', 'Не заявлено', 'Nav apgalvota')], [x('Expiry', 'Срок', 'Termiņš'), x('Packages 90 days, services 30', 'Пакеты 90 дней, сервисы 30', 'Pakotnes 90 dienas, pakalpojumi 30')]] }),
        { id: 'withdrawn', title: x('No valid result', 'Нет действующего результата', 'Nav spēkā esoša rezultāta'), blocks: [{ kind: 'table', caption: x('Demonstration rows, none valid', 'Демонстрационные строки, все недействительны', 'Demonstrācijas rindas, neviena nav spēkā'), head, rows: ['stale', 'fail', 'unsupported-version'].map(row) }] },
      ],
    };
  }
  if (state === 'submit')
    return {
      title: x('Submit an integration', 'Предложить интеграцию', 'Iesniegt integrāciju'),
      lead: x('Run the conformance set in your own CI. Reports are not accepted before the first release.', 'Запустите набор соответствия в своём CI. До первого выпуска отчёты не принимаются.', 'Palaidiet atbilstības kopu savā CI. Līdz pirmajam laidienam pārskatus nepieņem.'),
      acts: [matrix, safe],
      more: [{ kind: 'notice', title: x('Not open yet', 'Пока не открыто', 'Vēl nav atvērts'), text: x('Until the first release a report stays with you as a local card.', 'До первого выпуска отчёт остаётся у вас как локальная карточка.', 'Līdz pirmajam laidienam pārskats paliek pie jums kā lokāla kartīte.') }],
      sections: [
        { id: 'run', title: x('Run it yourself', 'Запустите сами', 'Palaidiet paši'), blocks: [{ kind: 'code', label: x('Conformance command', 'Команда конформанса', 'Atbilstības komanda'), text: 'pactlatch conformance run --report report.json' }, { kind: 'facts', rows: [[x('Needs', 'Нужно', 'Vajag'), x('The open schemas and the generated adapter', 'Открытые схемы и сгенерированный адаптер', 'Atvērtās shēmas un ģenerēto adapteri')], [x('Leaves out', 'Исключает', 'Izlaiž'), x('Secrets, private addresses, user data', 'Секреты, закрытые адреса, данные пользователей', 'Noslēpumus, privātas adreses, lietotāju datus')]] }, { kind: 'text', sim: true, text: x('Example command. No release is published yet.', 'Пример команды. Выпусков пока нет.', 'Komandas piemērs. Laidienu vēl nav.') }] },
        facts('after', { title: x('What your report becomes', 'Чем становится ваш отчёт', 'Par ko kļūst jūsu pārskats'), rows: [[x('Where to send it', 'Куда отправлять', 'Kur sūtīt'), { text: x('Not open yet', 'Пока не открыто', 'Vēl nav atvērts'), tone: 'open' }], [x('Imported', 'Импортирован', 'Importēts'), { text: x('A request', 'Заявка', 'Pieteikums'), tone: 'open' }], [x('Repeated by us, in isolation', 'Повторён нами в изоляции', 'Mēs atkārtojām izolēti'), { text: x('A verified card', 'Проверенная карточка', 'Pārbaudīta kartīte'), tone: 'held' }], [x('A private system', 'Частная система', 'Privāta sistēma'), x('A local card, never published', 'Локальная карточка, не публикуется', 'Lokāla kartīte, netiek publicēta')]] }),
      ],
    };
  if (state === 'none')
    return {
      title: x('Example CMS compatibility', 'Совместимость Example CMS', 'Example CMS saderība'),
      lead: x('No proof is published for this integration yet.', 'Для этой интеграции доказательств пока не опубликовано.', 'Šai integrācijai pierādījumi vēl nav publicēti.'),
      acts: [{ ...submit, kind: 'quiet' }, { text: x('Build steps', 'Шаги сборки', 'Būvēšanas soļi'), href: to(locale, `${CARD}/download-unavailable`) }],
      sections: [facts('will', { title: x('What will appear here', 'Что здесь появится', 'Kas šeit parādīsies'), rows: [[x('Rows', 'Строки', 'Rindas'), x('One for each tested combination', 'По одной на каждое проверенное сочетание', 'Viena katrai pārbaudītai kombinācijai')], [x('Reports', 'Отчёты', 'Pārskati'), x('Cleaned of secrets, open to read', 'Очищенные от секретов, открытые для чтения', 'Attīrīti no noslēpumiem, brīvi lasāmi')], [x('Expiry', 'Срок', 'Termiņš'), x('On every row', 'В каждой строке', 'Katrā rindā')]] })],
    };

  const one = ONE[state];
  // The two pages about Example CMS that have no run behind them say what will be run and carry no report.
  const ran = state !== 'pending' && state !== 'unsupported-version';
  const cms = one.name.startsWith(CMS);
  const valid = one.level in NAMES;
  const report = JSON.stringify({ id: `cmp-2026-${one.run}`, result: state === 'contract-only' ? 'pass' : ['pass', 'fail', 'stale'].find((id) => one.result === r[id as keyof typeof r]) ?? 'not_tested', level: valid ? one.level : 'none', partnership: 'none', commit: null, package_digest: null, test_set: ranOf(state)[1] === 'L1' ? 'sha256:51b07ae3' : 'sha256:8c2e94d1', evidence: 'cleaned' }, null, 2);
  // The record of the combination: the result and the partnership stay two rows of it.
  const [action, profile] = ranOf(state);
  const object: Figure = {
    kind: 'record',
    name: act[action],
    sub: one.most ?? profile,
    status: one.result,
    lit: ringOf([profile], valid && state !== 'contract-only' ? 'on' : 'asked'),
    rows: [[x('Partnership', 'Партнёрство', 'Partnerība'), one.partner ?? noPartner], [x('Level', 'Уровень', 'Līmenis'), valid ? { text: NAMES[one.level], note: one.level } : one.level], [x('Valid until', 'Действует до', 'Derīgs līdz'), one.until], [x('Limit', 'Ограничение', 'Ierobežojums'), one.limit]],
    mark: markOf(x),
  };
  const sections: Section[] = [
    facts('environment', { title: ran ? x('What was actually run', 'Что запускалось на самом деле', 'Kas patiesībā tika palaists') : x('What will be run', 'Что будет запущено', 'Kas tiks palaists'), rows: [[x('Environment', 'Среда', 'Vide'), one.env], ran ? [x('Checked', 'Проверено', 'Pārbaudīts'), one.row?.date ?? d.nov] : [x('Action', 'Действие', 'Darbība'), act.signin], [x('Method', 'Метод', 'Metode'), x('Conformance set in CI', 'Конформанс-набор в CI', 'Atbilstības komplekts CI')], [x('Account model', 'Модель аккаунта', 'Konta modelis'), cms ? ACCOUNT.member : ACCOUNT.none]] }),
    ...(!ran ? [] : [one.history
      ? { id: 'history', title: x('History', 'История', 'Vēsture'), blocks: [{ kind: 'history', items: [{ time: x('1 Dec 2026', '1 декабря 2026', '2026. gada 1. decembrī'), who: x('Registry', 'Реестр', 'Reģistrs'), what: x('Proof expired after 90 days. Pass withdrawn.', 'Доказательство истекло через 90 дней. Проход отозван.', 'Pierādījums beidzās pēc 90 dienām. Veiksme atsaukta.') }, { time: x('17 Nov 2026', '17 ноября 2026', '2026. gada 17. novembrī'), who: x('Registry', 'Реестр', 'Reģistrs'), what: x('Recheck due in 14 days. None ran.', 'Перепроверка нужна через 14 дней. Не запускалась.', 'Atkārtota pārbaude jāveic 14 dienu laikā. Netika palaista.') }, { time: x('2 Sep 2026', '2 сентября 2026', '2026. gada 2. septembrī'), who: x('Release job', 'Задача выпуска', 'Laidiena uzdevums'), what: x('Passed on the project stand.', 'Пройдено на стенде проекта.', 'Izturēts projekta stendā.') }] }, example] }
      : { id: 'report', title: x('The cleaned report', 'Очищенный отчёт', 'Attīrītais pārskats'), blocks: [{ kind: 'code', label: x('Report', 'Отчёт', 'Pārskats'), text: report }, { kind: 'facts', rows: [[x('Commit and package', 'Коммит и пакет', 'Commit un pakotne'), x('None: no release is published yet', 'Нет: выпусков пока нет', 'Nav: laidienu vēl nav')], [x('Left out', 'Исключено', 'Izlaists'), x('Secrets, private addresses, user data', 'Секреты, закрытые адреса, данные пользователей', 'Noslēpumi, privātas adreses, lietotāju dati')]] }, example] }]),
  ];
  return { title: one.name, lead: one.lead, acts: !cms || state === 'pending' ? [matrix, ...(cms ? [safe] : []), submit] : [recheck, ...(state === 'unsupported-version' ? [] : [state === 'stale' ? later : safe]), submit, { ...matrix, kind: 'plain' }], more: one.notice ? [one.notice] : undefined, object, sections };
};
