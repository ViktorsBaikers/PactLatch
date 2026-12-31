// The registry of proven compatibility (K05 of PRD 5.7) as the package and the wizard show it: one card for the combination this host runs.
// The same words as the public registry in site/copy/catalog.ts. Every card is an example: nothing was tested and no partnership is claimed, and each block says so.
import type { Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Row } from '../../site/spec';
import { PKG_VERSION, pick3, type Host } from './hosts';

export const proof = (locale: Locale) => {
  const x = say3(locale);
  const demo: Block = { kind: 'text', sim: true, text: x('Demonstration data: nothing was tested, no partnership is claimed.', 'Демонстрационные данные: ничего не проверялось, партнёрство не заявляется.', 'Demonstrācijas dati: nekas nav pārbaudīts, partnerība netiek apgalvota.') };
  // The four levels of evidence, and the card a private system keeps for itself.
  const levels = {
    'contract-only': { text: x('Contract tests only', 'Только контрактные тесты', 'Tikai līguma testi'), tone: 'open' },
    reference: { text: x("The project's own stand", 'Собственный стенд проекта', 'Paša projekta stends'), tone: 'held' },
    'official-sandbox': { text: x('Official sandbox', 'Официальная песочница', 'Oficiālā smilškaste'), tone: 'held' },
    'live-verified': { text: x('Confirmed live environment', 'Подтверждённая рабочая среда', 'Apstiprināta darba vide'), tone: 'lit' },
    local: { text: x('Local card, not published', 'Локальная карточка, не публикуется', 'Lokāla kartīte, netiek publicēta'), tone: 'held' },
    none: { text: x('No evidence', 'Доказательств нет', 'Pierādījumu nav'), tone: 'open' },
  } satisfies Record<string, Cell>;
  const results = {
    pass: { text: x('Pass', 'Пройдено', 'Izturēts'), tone: 'held' },
    contract: { text: x('Contract passes', 'Контракт пройден', 'Līgums izturēts'), tone: 'held' },
    fail: { text: x('Fail', 'Не пройдено', 'Neizturēts'), tone: 'alert' },
    blocked: { text: x('Blocked', 'Заблокировано', 'Bloķēts'), tone: 'alert' },
    unsupported: { text: x('Unsupported', 'Не поддерживается', 'Netiek atbalstīts'), tone: 'open' },
    stale: { text: x('Stale', 'Устарело', 'Novecojis'), tone: 'over' },
    pending: { text: x('Pending', 'Ожидается', 'Gaida'), tone: 'open' },
    unverified: { text: x('Version not verified', 'Версия не проверена', 'Versija nav pārbaudīta'), tone: 'open' },
  } satisfies Record<string, Cell>;
  const partner = {
    none: { text: x('None claimed', 'Не заявлено', 'Nav apgalvota'), tone: 'over' },
    unconfirmed: { text: x('Not confirmed', 'Не подтверждено', 'Nav apstiprināta'), tone: 'open' },
  } satisfies Record<string, Cell>;
  const market = {
    none: { text: x('Not submitted', 'Не подано', 'Nav iesniegts'), tone: 'over' },
    absent: { text: x('This host has no marketplace', 'У этого хоста нет маркетплейса', 'Šim resursdatoram nav tirgus vietas'), tone: 'over' },
  } satisfies Record<string, Cell>;
  const labels = {
    result: x('Test result', 'Результат теста', 'Testa rezultāts'),
    partner: x('Partnership', 'Партнёрство', 'Partnerība'),
    market: x('Marketplace review', 'Проверка маркетплейса', 'Tirgus vietas pārbaude'),
    level: x('Evidence level', 'Уровень доказательства', 'Pierādījuma līmenis'),
    tested: x('Tested', 'Проверено', 'Pārbaudīts'),
    until: x('Valid until', 'Действует до', 'Derīgs līdz'),
    recheck: x('Next check', 'Следующая проверка', 'Nākamā pārbaude'),
    platform: x('Platform', 'Платформа', 'Platforma'),
    adapter: x('Adapter', 'Адаптер', 'Adapteris'),
    sdk: 'SDK',
    db: x('Database', 'СУБД', 'Datubāze'),
    operation: x('Operation', 'Операция', 'Darbība'),
    profile: x('Profile', 'Профиль', 'Profils'),
    model: x('Subject model', 'Модель субъекта', 'Subjekta modelis'),
    guarantee: x('Guarantee mode', 'Режим гарантии', 'Garantijas režīms'),
    source: x('Source of facts', 'Источник фактов', 'Faktu avots'),
    method: x('Method', 'Метод', 'Metode'),
    environment: x('Environment', 'Среда', 'Vide'),
    limit: x('Limit', 'Ограничение', 'Ierobežojums'),
    commit: x('Commit', 'Коммит', 'Iesniegums'),
    package: x('Package digest', 'Дайджест пакета', 'Pakotnes īssavilkums'),
    tests: x('Test set digest', 'Дайджест тестового набора', 'Testu kopas īssavilkums'),
    report: x('Cleaned report', 'Очищенный отчёт', 'Attīrītais pārskats'),
    left: x('Left out of the report', 'Исключено из отчёта', 'Izlaists no pārskata'),
    secrets: x('Secrets, private addresses, user data', 'Секреты, закрытые адреса, данные пользователей', 'Noslēpumi, privātas adreses, lietotāju dati'),
    yours: x('This site runs', 'На этом сайте', 'Šajā vietnē darbojas'),
    last: x('Last verified', 'Последняя проверенная', 'Pēdējā pārbaudītā'),
    lastLevel: x('Evidence of the last verified', 'Доказательство последней проверенной', 'Pēdējās pārbaudītās pierādījums'),
    never: x('A pass is never carried over to a version that was not run.', 'Проход не переносится на версию, которая не запускалась.', 'Veiksme netiek pārnesta uz versiju, kas nav palaista.'),
    expiry: x('When a card expires, accounts keep working: only the promise ends.', 'Когда срок карточки истекает, учётные записи продолжают работать: заканчивается только обещание.', 'Kad kartītes termiņš beidzas, konti turpina darboties: beidzas tikai solījums.'),
    models: { member: x('Separate member', 'Отдельный участник', 'Atsevišķs dalībnieks'), linked: x('Link to an existing account', 'Привязка к существующему аккаунту', 'Saite ar esošu kontu'), service: x('Service role', 'Служебная роль', 'Dienesta loma') },
    matrix: x('Profiles and subject models on this host', 'Профили и модели субъекта на этом хосте', 'Profili un subjekta modeļi šajā resursdatorā'),
    notOffered: x('Not offered', 'Не предлагается', 'Netiek piedāvāts'),
  };
  const dates = {
    tested: x('3 Nov 2026', '3 ноября 2026', '2026. gada 3. novembrī'),
    // A pinned package is checked again after 90 days, a service that changes under us after 30.
    until: x('1 Feb 2027', '1 февраля 2027', '2027. gada 1. februārī'),
    until30: x('3 Dec 2026', '3 декабря 2026', '2026. gada 3. decembrī'),
  };
  const slug = (host: Host) => `cmp-${host.id.toLowerCase()}-${host.version.replace(/[^0-9a-z]+/gi, '')}`;
  const level = (host: Host) => levels[host.proof];
  const result = (host: Host) => (host.proof === 'contract-only' ? results.contract : results.pass);
  const env = (host: Host) =>
    host.proof === 'reference'
      ? x(`Project stand, ${host.db}`, `Стенд проекта, ${host.db}`, `Projekta stends, ${host.db}`)
      : host.proof === 'local'
        ? x(`Your own stand inside this network, ${host.db}`, `Ваш стенд внутри этой сети, ${host.db}`, `Jūsu stends šajā tīklā, ${host.db}`)
        : x('Reference server with the same contract', 'Эталонный сервер с тем же контрактом', 'Etalona serveris ar to pašu līgumu');
  // The three statuses that are never merged, then the level and the dates.
  const axes = (host: Host, stale = false): Block => ({
    kind: 'axes',
    items: [
      [labels.result, stale ? results.unverified : result(host)],
      [labels.partner, partner.none],
      [labels.market, host.market ? market.none : market.absent],
      [labels.level, stale ? levels.none : level(host)],
    ],
  });
  // The whole key of the card and what was actually run.
  const facts = (host: Host): Block => ({
    kind: 'facts',
    rows: [
      [labels.platform, `${host.platform} ${host.version}`],
      [labels.adapter, `${pick3(locale, host.pkgCap)} ${PKG_VERSION}`],
      // What the card promises and until when stands before how it was produced.
      [labels.limit, pick3(locale, host.limit)],
      [labels.until, host.id === 'SHOPIFY' ? dates.until30 : dates.until],
      [labels.sdk, `PHP SDK ${PKG_VERSION}`],
      ...(host.db ? ([[labels.db, host.db]] as [string, Cell][]) : []),
      [labels.operation, pick3(locale, host.operation)],
      [labels.profile, host.profile],
      [labels.model, host.profile === 'L1' ? labels.models.member : labels.models.linked],
      [labels.guarantee, { text: 'remote', code: true }],
      [labels.source, x('The stored object, read back through the host', 'Сохранённый объект, перечитанный через хост', 'Saglabātais objekts, nolasīts caur resursdatoru')],
      [labels.method, x('Conformance set in CI', 'Набор проверок соответствия в CI', 'Atbilstības komplekts CI')],
      [labels.environment, env(host)],
      [labels.tested, dates.tested],
      [labels.commit, { text: '4c1d9e7', code: true }],
      [labels.package, { text: 'sha256:9b2f6c0e41d7a8853c1e5f0a7d6b4c2e8f1a3d5b7c9e0f2a4b6d8c0e1f3a5b7d', code: true }],
      [labels.tests, { text: 'sha256:51b07ae3c4d2f6e8a0b1c3d5e7f9a1b2c4d6e8f0a2b4c6d8e0f1a3b5c7d9e1f3', code: true }],
      [labels.report, host.proof === 'local' ? x('Kept in this network', 'Хранится в этой сети', 'Glabājas šajā tīklā') : { text: `pactlatch.example/compatibility/${slug(host)}`, code: true }],
      [labels.left, labels.secrets],
    ],
  });
  // L1 to L4 and observe against the three subject models: each cell is an evidence level or says why it is not offered.
  const matrix = (host: Host, stale = false): Block => {
    const own = level(host);
    const lower: Cell = host.proof === 'reference' ? levels['contract-only'] : own;
    const no = (why: string): Cell => ({ text: labels.notOffered, tone: 'over', note: why });
    const shop = ['WOO', 'MAGENTO', 'PRESTA', 'SHOPIFY', 'WHMCS'].includes(host.id);
    const noMember = x('An order needs a customer account', 'Заказу нужен аккаунт покупателя', 'Pasūtījumam vajag klienta kontu');
    const noRead = x('Offered only where the stored object can be read back', 'Предлагается только там, где сохранённый объект можно перечитать', 'Piedāvā tikai tur, kur saglabāto objektu var nolasīt');
    // The WooCommerce shop has a member of its own that orders; the other shops of the list need the account of a customer.
    const order: Cell = host.id === 'WOO' ? { ...(typeof lower === 'string' ? { text: lower } : lower), note: x('A separate member with a customer role', 'Отдельный участник с ролью покупателя', 'Atsevišķs dalībnieks ar klienta lomu') } : shop ? no(noMember) : lower;
    const row = (name: string, cells: Cell[]): Row => ({ cells: [name, ...cells] });
    return {
      kind: 'table',
      caption: stale ? `${labels.last}: ${host.platform} ${host.version}. ${labels.matrix}` : labels.matrix,
      head: [labels.profile, labels.models.member, labels.models.linked, labels.models.service],
      rows: [
        row('L1 Identity', [own, own, own]),
        row('L2 Access', [lower, own, lower]),
        row('L3 Actions', [order, lower, lower]),
        row('L4 Verification', [order, lower, host.id === 'CMS' ? no(noRead) : lower]),
        row('observe', [lower, lower, lower]),
      ],
    };
  };
  // One sentence per profile, the same on every screen that names it.
  const profiles = {
    l1: { name: 'L1 Identity', says: x('An agent signs in as itself.', 'Агент входит как отдельный участник.', 'Aģents pierakstās kā atsevišķs dalībnieks.') },
    l2: { name: 'L2 Access', says: x('It acts for a person or a role.', 'Действует от имени человека или роли.', 'Rīkojas cilvēka vai lomas vārdā.') },
    l3: { name: 'L3 Actions', says: x('It does what a person approved.', 'Делает то, что одобрил человек.', 'Dara to, ko cilvēks apstiprinājis.') },
    l4: { name: 'L4 Verification', says: x('The result is proven and delivered.', 'Результат доказан и доставлен.', 'Rezultāts ir pierādīts un piegādāts.') },
    observe: { name: x('Observe: read only', 'Режим наблюдения (observe)', 'Novērošanas režīms (observe)'), says: x('It checks an operation that already exists.', 'Проверяет уже существующую операцию.', 'Pārbauda jau esošu darbību.') },
  };
  return {
    demo,
    profiles,
    levels,
    results,
    partner,
    market,
    labels,
    dates,
    level,
    result,
    slug,
    axes,
    facts,
    matrix,
    // The card of the combination this host runs: three separate statuses, the key, the evidence, the limit.
    // The mark of a demonstration stands first, so a picture of the statuses alone still carries it.
    card: (host: Host): Block[] => [demo, axes(host), facts(host)],
    // The host runs a version nobody verified: the last verified one is shown with its limit, and nothing is promised for the new one.
    unverified: (host: Host): Block[] => [
      demo,
      axes(host, true),
      {
        kind: 'facts',
        rows: [
          [labels.yours, `${host.platform} ${host.newer}`],
          [labels.last, `${host.platform} ${host.version}, ${pick3(locale, host.pkg)} ${PKG_VERSION}, ${dates.tested}`],
          [labels.lastLevel, level(host)],
          [labels.limit, labels.never],
        ],
      },
    ],
  };
};
