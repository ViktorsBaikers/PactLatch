// The ten hosts of D07: what the package is called on each, where it lives in the host's own admin, and the object its test operation works on.
// Every site, version and number is an example. A platform's name says which host a package is written for; no partnership is claimed anywhere.
import type { Locale } from '../../system/shared/fixture';
import type { Block } from '../../site/spec';
import type { AppBuild, Entry, Frame, Three } from '../spec';
import { at } from '../wire';

export const HOST_IDS = ['WP', 'WOO', 'DRUPAL', 'JOOMLA', 'WHMCS', 'MAGENTO', 'PRESTA', 'SHOPIFY', 'CMS', 'PRIVATE'] as const;
export type HostId = (typeof HOST_IDS)[number];
export type HostPart = 'SETUP' | 'AGENTS' | 'OP' | 'LOG' | 'LIFE';

export interface Host {
  id: HostId;
  // The platform as its maker writes it, the version this story runs on and a newer one nobody has verified.
  platform: string;
  version: string;
  newer: string;
  // The fictional site and its address.
  site: string;
  domain: string;
  // What the package is called on this host, in lower case and as a tab's name.
  pkg: Three;
  pkgCap: Three;
  // Where its page lives in the host's own menu, and the address of that page.
  where: Three;
  address: string;
  // The object of the test operation: the noun in three cases, and the one object of the story.
  object: { one: Three; acc: Three; gen: Three; label: Three };
  // The local role an agent gets here, and the host role that may configure the package.
  agentRole: Three;
  adminRole: Three;
  // The marketplace that reviews packages for this host, when there is one. Its review is not a test result.
  market?: string;
  // The database of the stand, and how far the combination is proven in the example card: K05 of PRD 5.7.
  db: string;
  proof: 'reference' | 'contract-only' | 'local';
  // The operation and the profile the example card is about, the subject model, and the limit of the proven combination.
  operation: Three;
  profile: 'L1' | 'L3';
  limit: Three;
}

export const PKG_VERSION = '2.1.0';
export const PKG_NEXT = '2.2.0';

export const HOSTS: Record<HostId, Host> = {
  WP: {
    id: 'WP',
    platform: 'WordPress',
    version: '6.7',
    newer: '6.8',
    site: 'Quay Forum',
    domain: 'quayforum.example',
    pkg: ['plugin', 'плагин', 'spraudnis'],
    pkgCap: ['Plugin', 'Плагин', 'Spraudnis'],
    where: ['Settings, then PactLatch', 'Настройки, затем PactLatch', 'Iestatījumi, tad PactLatch'],
    address: '/wp-admin/admin.php?page=pactlatch',
    object: { one: ['post', 'запись', 'ieraksts'], acc: ['post', 'запись', 'ierakstu'], gen: ['post', 'записи', 'ieraksta'], label: ['Post "Winter berths: notice to members"', 'Запись «Зимние стоянки: объявление участникам»', 'Ieraksts «Ziemas piestātnes: paziņojums biedriem»'] },
    agentRole: ['Contributor', 'Участник', 'Līdzstrādnieks'],
    adminRole: ['Administrator', 'Администратор', 'Administrators'],
    market: 'WordPress.org Plugin Directory',
    db: 'MariaDB 11.4',
    proof: 'reference',
    operation: ['Sign-in', 'Вход', 'Pierakstīšanās'],
    profile: 'L1',
    limit: ['Sign-in only, no purchases', 'Только вход, без покупок', 'Tikai pierakstīšanās, bez pirkumiem'],
  },
  WOO: {
    id: 'WOO',
    platform: 'WooCommerce',
    version: '9.4',
    newer: '9.5',
    site: 'Quay Forum shop',
    domain: 'quayforum.example',
    pkg: ['extension', 'расширение', 'paplašinājums'],
    pkgCap: ['Extension', 'Расширение', 'Paplašinājums'],
    where: ['WooCommerce, then PactLatch', 'WooCommerce, затем PactLatch', 'WooCommerce, tad PactLatch'],
    address: '/wp-admin/admin.php?page=wc-pactlatch',
    object: { one: ['order', 'заказ', 'pasūtījums'], acc: ['order', 'заказ', 'pasūtījumu'], gen: ['order', 'заказа', 'pasūtījuma'], label: ['Order #1042', 'Заказ № 1042', 'Pasūtījums Nr. 1042'] },
    agentRole: ['Customer', 'Покупатель', 'Klients'],
    adminRole: ['Shop manager', 'Менеджер магазина', 'Veikala pārvaldnieks'],
    market: 'WooCommerce Marketplace',
    db: 'MariaDB 11.4',
    proof: 'reference',
    operation: ['Order', 'Заказ', 'Pasūtījums'],
    profile: 'L3',
    limit: ['HPOS stores only', 'Только магазины с HPOS', 'Tikai veikali ar HPOS'],
  },
  DRUPAL: {
    id: 'DRUPAL',
    platform: 'Drupal',
    version: '11.1',
    newer: '11.2',
    site: 'Marlow Library',
    domain: 'marlowlibrary.example',
    pkg: ['module', 'модуль', 'modulis'],
    pkgCap: ['Module', 'Модуль', 'Modulis'],
    where: ['Configuration, Web services, then PactLatch', 'Конфигурация, Веб-сервисы, затем PactLatch', 'Konfigurācija, Tīmekļa pakalpojumi, tad PactLatch'],
    address: '/admin/config/services/pactlatch',
    object: { one: ['content item', 'материал', 'satura vienība'], acc: ['content item', 'материал', 'satura vienību'], gen: ['content item', 'материала', 'satura vienības'], label: ['Content item "Opening hours in January"', 'Материал «Часы работы в январе»', 'Satura vienība «Darba laiks janvārī»'] },
    agentRole: ['Agent author', 'Автор-агент', 'Aģents autors'],
    adminRole: ['Administrator', 'Администратор', 'Administrators'],
    market: 'Drupal.org',
    db: 'PostgreSQL 16',
    proof: 'contract-only',
    operation: ['Draft and publication', 'Черновик и публикация', 'Melnraksts un publicēšana'],
    profile: 'L3',
    limit: ['No run on a Drupal stand yet', 'Запуска на стенде Drupal ещё не было', 'Drupal stendā vēl nav palaists'],
  },
  JOOMLA: {
    id: 'JOOMLA',
    platform: 'Joomla',
    version: '5.2',
    newer: '5.3',
    site: 'Brindle Sailing Club',
    domain: 'brindleclub.example',
    pkg: ['extension', 'расширение', 'paplašinājums'],
    pkgCap: ['Extension', 'Расширение', 'Paplašinājums'],
    where: ['Components, then PactLatch', 'Компоненты, затем PactLatch', 'Komponentes, tad PactLatch'],
    address: '/administrator/index.php?option=com_pactlatch',
    object: { one: ['article', 'статья', 'raksts'], acc: ['article', 'статью', 'rakstu'], gen: ['article', 'статьи', 'raksta'], label: ['Article "Spring regatta: entry list"', 'Статья «Весенняя регата: список участников»', 'Raksts «Pavasara regate: dalībnieku saraksts»'] },
    agentRole: ['Author', 'Автор', 'Autors'],
    adminRole: ['Super User', 'Суперпользователь', 'Superlietotājs'],
    market: 'Joomla Extensions Directory',
    db: 'MySQL 8.4',
    proof: 'contract-only',
    operation: ['Draft and publication', 'Черновик и публикация', 'Melnraksts un publicēšana'],
    profile: 'L3',
    limit: ['No run on a Joomla stand yet', 'Запуска на стенде Joomla ещё не было', 'Joomla stendā vēl nav palaists'],
  },
  WHMCS: {
    id: 'WHMCS',
    platform: 'WHMCS',
    version: '8.11',
    newer: '8.12',
    site: 'Northgate Hosting',
    domain: 'northgatehosting.example',
    pkg: ['addon module', 'модуль-дополнение', 'papildmodulis'],
    pkgCap: ['Module', 'Модуль', 'Modulis'],
    where: ['Addons, then PactLatch', 'Дополнения, затем PactLatch', 'Papildinājumi, tad PactLatch'],
    address: '/admin/addonmodules.php?module=pactlatch',
    object: { one: ['invoice', 'счёт', 'rēķins'], acc: ['invoice', 'счёт', 'rēķinu'], gen: ['invoice', 'счёта', 'rēķina'], label: ['Invoice #2051', 'Счёт № 2051', 'Rēķins Nr. 2051'] },
    agentRole: ['Client contact with billing access', 'Контакт клиента с доступом к счетам', 'Klienta kontaktpersona ar piekļuvi rēķiniem'],
    adminRole: ['Full Administrator', 'Полный администратор', 'Pilntiesīgs administrators'],
    market: 'WHMCS Marketplace',
    db: 'MySQL 8.0',
    proof: 'contract-only',
    operation: ['Invoice and renewal', 'Счёт и продление', 'Rēķins un pagarināšana'],
    profile: 'L3',
    limit: ['Reference server only: there is no licensed stand', 'Только эталонный сервер: лицензированного стенда нет', 'Tikai etalona serveris: licencēta stenda nav'],
  },
  MAGENTO: {
    id: 'MAGENTO',
    platform: 'Magento / Adobe Commerce',
    version: '2.4.7',
    newer: '2.4.8',
    site: 'Saltmarsh Outfitters',
    domain: 'saltmarsh.example',
    pkg: ['module', 'модуль', 'modulis'],
    pkgCap: ['Module', 'Модуль', 'Modulis'],
    where: ['Stores, Configuration, then PactLatch', 'Магазины, Конфигурация, затем PactLatch', 'Veikali, Konfigurācija, tad PactLatch'],
    address: '/admin/pactlatch',
    object: { one: ['order', 'заказ', 'pasūtījums'], acc: ['order', 'заказ', 'pasūtījumu'], gen: ['order', 'заказа', 'pasūtījuma'], label: ['Order 000000318', 'Заказ 000000318', 'Pasūtījums 000000318'] },
    agentRole: ['Customer', 'Покупатель', 'Klients'],
    adminRole: ['Administrators', 'Администраторы', 'Administratori'],
    market: 'Adobe Commerce Marketplace',
    db: 'MySQL 8.0',
    proof: 'contract-only',
    operation: ['Test order', 'Тестовый заказ', 'Testa pasūtījums'],
    profile: 'L3',
    limit: ['No run on a Magento stand yet', 'Запуска на стенде Magento ещё не было', 'Magento stendā vēl nav palaists'],
  },
  PRESTA: {
    id: 'PRESTA',
    platform: 'PrestaShop',
    version: '8.2',
    newer: '9.0',
    site: 'Atelier Rowan',
    domain: 'atelierrowan.example',
    pkg: ['module', 'модуль', 'modulis'],
    pkgCap: ['Module', 'Модуль', 'Modulis'],
    where: ['Modules, Module Manager, then PactLatch', 'Модули, Менеджер модулей, затем PactLatch', 'Moduļi, Moduļu pārvaldnieks, tad PactLatch'],
    address: '/admin/index.php?controller=AdminPactLatch',
    object: { one: ['order', 'заказ', 'pasūtījums'], acc: ['order', 'заказ', 'pasūtījumu'], gen: ['order', 'заказа', 'pasūtījuma'], label: ['Order 147', 'Заказ 147', 'Pasūtījums 147'] },
    agentRole: ['Customer', 'Покупатель', 'Klients'],
    adminRole: ['SuperAdmin', 'SuperAdmin', 'SuperAdmin'],
    market: 'PrestaShop Addons Marketplace',
    db: 'MariaDB 10.11',
    proof: 'contract-only',
    operation: ['Test order', 'Тестовый заказ', 'Testa pasūtījums'],
    profile: 'L3',
    limit: ['No run on a PrestaShop stand yet', 'Запуска на стенде PrestaShop ещё не было', 'PrestaShop stendā vēl nav palaists'],
  },
  SHOPIFY: {
    id: 'SHOPIFY',
    platform: 'Shopify',
    version: 'Admin API 2026-10',
    newer: 'Admin API 2027-01',
    site: 'Tern and Tide',
    domain: 'ternandtide.example',
    pkg: ['app', 'приложение', 'lietotne'],
    pkgCap: ['App', 'Приложение', 'Lietotne'],
    where: ['Apps, then PactLatch', 'Приложения, затем PactLatch', 'Lietotnes, tad PactLatch'],
    address: '/admin/apps/pactlatch',
    object: { one: ['order', 'заказ', 'pasūtījums'], acc: ['order', 'заказ', 'pasūtījumu'], gen: ['order', 'заказа', 'pasūtījuma'], label: ['Order #1088', 'Заказ № 1088', 'Pasūtījums Nr. 1088'] },
    agentRole: ['Customer', 'Покупатель', 'Klients'],
    adminRole: ['Store owner', 'Владелец магазина', 'Veikala īpašnieks'],
    market: 'Shopify App Store',
    db: '',
    proof: 'contract-only',
    operation: ['Test order', 'Тестовый заказ', 'Testa pasūtījums'],
    profile: 'L3',
    limit: ['No run in a Shopify development store yet', 'Запуска в магазине разработки Shopify ещё не было', 'Shopify izstrādes veikalā vēl nav palaists'],
  },
  CMS: {
    id: 'CMS',
    platform: 'Pagewright',
    version: '4.2',
    newer: '4.3',
    site: 'Oakham Parish News',
    domain: 'oakhamnews.example',
    pkg: ['connector', 'коннектор', 'savienotājs'],
    pkgCap: ['Connector', 'Коннектор', 'Savienotājs'],
    where: ['Site settings, Integrations, then PactLatch', 'Настройки сайта, Интеграции, затем PactLatch', 'Vietnes iestatījumi, Integrācijas, tad PactLatch'],
    address: '/admin/integrations/pactlatch',
    object: { one: ['page', 'страница', 'lapa'], acc: ['page', 'страницу', 'lapu'], gen: ['page', 'страницы', 'lapas'], label: ['Page "Hall bookings for February"', 'Страница «Бронирование зала на февраль»', 'Lapa «Zāles rezervācijas februārim»'] },
    agentRole: ['Editor of drafts', 'Редактор черновиков', 'Melnrakstu redaktors'],
    adminRole: ['Site admin', 'Администратор сайта', 'Vietnes administrators'],
    db: '',
    proof: 'contract-only',
    operation: ['Draft and publication', 'Черновик и публикация', 'Melnraksts un publicēšana'],
    profile: 'L3',
    limit: ['A generated adapter: only its contract was run', 'Сгенерированный адаптер: запускался только его контракт', 'Ģenerēts adapteris: palaists tikai tā līgums'],
  },
  PRIVATE: {
    id: 'PRIVATE',
    platform: 'Stores desk',
    version: '3.4',
    newer: '3.5',
    site: 'Fernhill Labs stores',
    domain: 'stores.fernhill.example',
    pkg: ['local runtime', 'локальная среда выполнения', 'lokālā izpildvide'],
    pkgCap: ['Runtime', 'Среда выполнения', 'Izpildvide'],
    where: ['Administration, then PactLatch', 'Администрирование, затем PactLatch', 'Administrēšana, tad PactLatch'],
    address: '/internal/admin/pactlatch',
    object: { one: ['inventory issue', 'выдача оборудования', 'inventāra izsniegums'], acc: ['inventory issue', 'выдачу оборудования', 'inventāra izsniegumu'], gen: ['inventory issue', 'выдачи оборудования', 'inventāra izsnieguma'], label: ['Issue of laptop L-0412', 'Выдача ноутбука L-0412', 'Klēpjdatora L-0412 izsniegums'] },
    agentRole: ['Stores clerk (service agent)', 'Кладовщик (служебный агент)', 'Noliktavas darbinieks (dienesta aģents)'],
    adminRole: ['stores-admins', 'stores-admins', 'stores-admins'],
    db: 'PostgreSQL 16',
    proof: 'local',
    operation: ['Inventory issue', 'Выдача оборудования', 'Inventāra izsniegums'],
    profile: 'L3',
    limit: ['A local card: kept inside this network and never published', 'Локальная карточка: хранится в этой сети и не публикуется', 'Lokāla kartīte: glabājas šajā tīklā un netiek publicēta'],
  },
};

// What is the host's own around the package's page: its menu in plain words, what it calls settings and a log, how its pages are headed, where its notices sit, how its tables read, the account of its staff in this story, and the one fact only this host has.
// Nothing here is a brand's colour, mark or layout: the words say where the page lives and whose conventions it follows.
export interface HostUi {
  menu: { place: 'side' | 'top'; items: Three[]; current: number };
  settings: Three;
  log: Three;
  staff: string;
  heading: Three;
  notices: Three;
  tables: Three;
  keeps: Three;
  fact: [name: Three, short: Three, full: Three];
}

export const HOST_UI: Record<HostId, HostUi> = {
  WP: {
    menu: {
      place: 'side',
      items: [['Dashboard', 'Консоль', 'Panelis'], ['Posts', 'Записи', 'Ieraksti'], ['Media', 'Медиафайлы', 'Multivide'], ['Pages', 'Страницы', 'Lapas'], ['Comments', 'Комментарии', 'Komentāri'], ['Appearance', 'Внешний вид', 'Izskats'], ['Plugins', 'Плагины', 'Spraudņi'], ['Users', 'Пользователи', 'Lietotāji'], ['Tools', 'Инструменты', 'Rīki'], ['Settings', 'Настройки', 'Iestatījumi']],
      current: 9,
    },
    settings: ['Settings', 'Настройки', 'Iestatījumi'],
    log: ['Log', 'Журнал', 'Žurnāls'],
    staff: 'quay-admin',
    heading: ['The page name as a heading, the tabs under it', 'Название страницы заголовком, вкладки под ним', 'Lapas nosaukums kā virsraksts, cilnes zem tā'],
    notices: ['One line under the heading, as every notice of this admin', 'Одна строка под заголовком, как все уведомления этой админки', 'Viena rinda zem virsraksta, kā visi šīs administrācijas paziņojumi'],
    tables: ['A list table: the actions of a row stand under its first cell', 'Таблица-список: действия строки стоят под её первой ячейкой', 'Saraksta tabula: rindas darbības ir zem tās pirmās šūnas'],
    keeps: ['The options table of this site', 'Таблица настроек этого сайта', 'Šīs vietnes opciju tabula'],
    fact: [['Network', 'Сеть', 'Tīkls'], ['2 sites', '2 сайта', '2 vietnes'], ['A multisite network of 2 sites. PactLatch is set up for each site on its own.', 'Сеть из 2 сайтов. PactLatch настраивается для каждого сайта отдельно.', '2 vietņu tīkls. PactLatch tiek iestatīts katrai vietnei atsevišķi.']],
  },
  WOO: {
    menu: {
      place: 'side',
      items: [['Dashboard', 'Консоль', 'Panelis'], ['Pages', 'Страницы', 'Lapas'], ['WooCommerce', 'WooCommerce', 'WooCommerce'], ['Products', 'Товары', 'Produkti'], ['Payments', 'Платежи', 'Maksājumi'], ['Analytics', 'Аналитика', 'Analītika'], ['Marketing', 'Маркетинг', 'Mārketings'], ['Plugins', 'Плагины', 'Spraudņi']],
      current: 2,
    },
    settings: ['Settings', 'Настройки', 'Iestatījumi'],
    log: ['Logs', 'Журналы', 'Žurnāli'],
    staff: 'shop-manager-2',
    heading: ['One tab among the settings tabs of the shop', 'Одна вкладка среди вкладок настроек магазина', 'Viena cilne starp veikala iestatījumu cilnēm'],
    notices: ['One line above the settings tabs', 'Одна строка над вкладками настроек', 'Viena rinda virs iestatījumu cilnēm'],
    tables: ['As the order list of the shop: the status is a word in its own column', 'Как список заказов магазина: статус — слово в своей колонке', 'Kā veikala pasūtījumu saraksts: statuss ir vārds savā kolonnā'],
    keeps: ['The settings of this shop', 'Настройки этого магазина', 'Šī veikala iestatījumi'],
    fact: [['Order storage', 'Хранение заказов', 'Pasūtījumu glabāšana'], ['HPOS', 'HPOS', 'HPOS'], ['High-performance order storage (HPOS). An order is read from the order tables, not from posts.', 'Высокопроизводительное хранение заказов (HPOS). Заказ читается из таблиц заказов, а не из записей.', 'Augstas veiktspējas pasūtījumu glabāšana (HPOS). Pasūtījumu lasa no pasūtījumu tabulām, nevis no ierakstiem.']],
  },
  DRUPAL: {
    menu: {
      place: 'top',
      items: [['Content', 'Содержимое', 'Saturs'], ['Structure', 'Структура', 'Struktūra'], ['Appearance', 'Оформление', 'Izskats'], ['Extend', 'Расширения', 'Paplašināt'], ['Configuration', 'Конфигурация', 'Konfigurācija'], ['People', 'Пользователи', 'Lietotāji'], ['Reports', 'Отчёты', 'Pārskati'], ['Help', 'Справка', 'Palīdzība']],
      current: 4,
    },
    settings: ['Configuration', 'Конфигурация', 'Konfigurācija'],
    log: ['Recent log messages', 'Последние записи журнала', 'Jaunākie žurnāla ziņojumi'],
    staff: 'library-admin',
    heading: ['The path of the page, its name, then its local tabs', 'Путь к странице, её название, затем её вкладки', 'Lapas ceļš, tās nosaukums, tad tās cilnes'],
    notices: ['A status message above the content of the page', 'Сообщение о состоянии над содержимым страницы', 'Statusa ziņojums virs lapas satura'],
    tables: ['A table with a column of operations at its end', 'Таблица с колонкой операций в конце', 'Tabula ar darbību kolonnu beigās'],
    keeps: ['The configuration of the module', 'Конфигурация модуля', 'Moduļa konfigurācija'],
    fact: [['Configuration sync', 'Синхронизация конфигурации', 'Konfigurācijas sinhronizācija'], ['Without the secret', 'Без секрета', 'Bez noslēpuma'], ['The settings are exported with the configuration of the site. The secret is not: each environment enters its own.', 'Настройки экспортируются вместе с конфигурацией сайта. Секрет — нет: каждая среда вводит свой.', 'Iestatījumi tiek eksportēti kopā ar vietnes konfigurāciju. Noslēpums netiek: katra vide ievada savu.']],
  },
  JOOMLA: {
    menu: {
      place: 'side',
      items: [['Home Dashboard', 'Панель управления', 'Sākuma panelis'], ['Content', 'Материалы', 'Saturs'], ['Menus', 'Меню', 'Izvēlnes'], ['Components', 'Компоненты', 'Komponentes'], ['Users', 'Пользователи', 'Lietotāji'], ['System', 'Система', 'Sistēma'], ['Help', 'Справка', 'Palīdzība']],
      current: 3,
    },
    settings: ['Options', 'Параметры', 'Opcijas'],
    log: ['Action logs', 'Журнал действий', 'Darbību žurnāls'],
    staff: 'club-admin',
    heading: ['The page name, with the actions in a bar above the body', 'Название страницы, действия — на панели над содержимым', 'Lapas nosaukums, darbības joslā virs satura'],
    notices: ['A message under the bar of actions', 'Сообщение под панелью действий', 'Ziņojums zem darbību joslas'],
    tables: ['A list with a search and filters above it', 'Список с поиском и фильтрами над ним', 'Saraksts ar meklēšanu un filtriem virs tā'],
    keeps: ['The options of the component', 'Параметры компонента', 'Komponentes opcijas'],
    fact: [['Access', 'Доступ', 'Piekļuve'], ['By access levels', 'По уровням доступа', 'Pēc piekļuves līmeņiem'], ['Who may configure the extension is decided by the access levels of this site, in the permissions of the component.', 'Кто может настраивать расширение, решают уровни доступа этого сайта, в правах компонента.', 'To, kurš drīkst konfigurēt paplašinājumu, nosaka šīs vietnes piekļuves līmeņi komponentes atļaujās.']],
  },
  WHMCS: {
    menu: {
      place: 'top',
      items: [['Clients', 'Клиенты', 'Klienti'], ['Orders', 'Заказы', 'Pasūtījumi'], ['Billing', 'Счета', 'Norēķini'], ['Support', 'Поддержка', 'Atbalsts'], ['Reports', 'Отчёты', 'Pārskati'], ['Utilities', 'Утилиты', 'Utilītas'], ['Addons', 'Дополнения', 'Papildinājumi'], ['Help', 'Справка', 'Palīdzība']],
      current: 6,
    },
    settings: ['Configuration', 'Конфигурация', 'Konfigurācija'],
    log: ['Activity log', 'Журнал активности', 'Aktivitāšu žurnāls'],
    staff: 'ops-01',
    heading: ['The module name as a heading, its own page under it', 'Название модуля заголовком, его страница под ним', 'Moduļa nosaukums kā virsraksts, tā lapa zem tā'],
    notices: ['A box above the page of the module', 'Блок над страницей модуля', 'Bloks virs moduļa lapas'],
    tables: ['A sortable table with the client number first', 'Сортируемая таблица, первым идёт номер клиента', 'Kārtojama tabula, pirmais ir klienta numurs'],
    keeps: ['The settings of the addon module', 'Настройки модуля-дополнения', 'Papildmoduļa iestatījumi'],
    fact: [['Members', 'Участники', 'Dalībnieki'], ['Client records', 'Записи клиентов', 'Klientu ieraksti'], ['A local member is a contact of a client record that already exists here. The module never opens a client account.', 'Локальный участник — контакт уже существующей здесь записи клиента. Модуль никогда не открывает учётную запись клиента.', 'Lokālais dalībnieks ir šeit jau esoša klienta ieraksta kontaktpersona. Modulis nekad neatver klienta kontu.']],
  },
  MAGENTO: {
    menu: {
      place: 'side',
      items: [['Dashboard', 'Панель', 'Panelis'], ['Sales', 'Продажи', 'Pārdošana'], ['Catalog', 'Каталог', 'Katalogs'], ['Customers', 'Клиенты', 'Klienti'], ['Marketing', 'Маркетинг', 'Mārketings'], ['Content', 'Контент', 'Saturs'], ['Reports', 'Отчёты', 'Pārskati'], ['Stores', 'Магазины', 'Veikali'], ['System', 'Система', 'Sistēma']],
      current: 7,
    },
    settings: ['Configuration', 'Конфигурация', 'Konfigurācija'],
    log: ['Action log', 'Журнал операций', 'Operāciju žurnāls'],
    staff: 'store-admin',
    heading: ['The page name beside the switch of the scope', 'Название страницы рядом с переключателем области', 'Lapas nosaukums blakus tvēruma pārslēdzējam'],
    notices: ['A message bar at the top of the page', 'Полоса сообщений вверху страницы', 'Ziņojumu josla lapas augšā'],
    tables: ['A grid: its filters above, a column of actions at its end', 'Сетка: фильтры над ней, колонка действий в конце', 'Režģis: filtri virs tā, darbību kolonna beigās'],
    keeps: ['The configuration of the store, by scope', 'Конфигурация магазина, по областям', 'Veikala konfigurācija, pa tvērumiem'],
    fact: [['Scope', 'Область', 'Tvērums'], ['Main Website', 'Main Website', 'Main Website'], ['Set for one website. Another website or store view of this installation has its own connection.', 'Задано для одного сайта. У другого сайта или витрины этой установки — своё подключение.', 'Iestatīts vienai vietnei. Citai šīs instalācijas vietnei vai veikala skatam ir savs savienojums.']],
  },
  PRESTA: {
    menu: {
      place: 'side',
      items: [['Dashboard', 'Панель', 'Panelis'], ['Orders', 'Заказы', 'Pasūtījumi'], ['Catalog', 'Каталог', 'Katalogs'], ['Customers', 'Клиенты', 'Klienti'], ['Customer Service', 'Служба поддержки', 'Klientu apkalpošana'], ['Stats', 'Статистика', 'Statistika'], ['Modules', 'Модули', 'Moduļi'], ['Design', 'Дизайн', 'Dizains'], ['Shipping', 'Доставка', 'Piegāde'], ['Payment', 'Оплата', 'Maksājumi']],
      current: 6,
    },
    settings: ['Configure', 'Настроить', 'Konfigurēt'],
    log: ['Logs', 'Логи', 'Žurnālieraksti'],
    staff: 'atelier-admin',
    heading: ['The path of the page above its name', 'Путь к странице над её названием', 'Lapas ceļš virs tās nosaukuma'],
    notices: ['A box at the top of the page', 'Блок вверху страницы', 'Bloks lapas augšā'],
    tables: ['A grid with a row of filters under its head', 'Сетка со строкой фильтров под шапкой', 'Režģis ar filtru rindu zem galvenes'],
    keeps: ['The configuration of the module, per shop', 'Конфигурация модуля, для каждого магазина', 'Moduļa konfigurācija, katram veikalam'],
    fact: [['Shops', 'Магазины', 'Veikali'], ['This shop only', 'Только этот магазин', 'Tikai šis veikals'], ['With multistore on, the module is configured for one shop at a time. This page is about this shop only.', 'При включённом мультимагазине модуль настраивается для одного магазина за раз. Эта страница — только об этом магазине.', 'Ja ieslēgts vairāku veikalu režīms, moduli konfigurē vienam veikalam vienlaikus. Šī lapa ir tikai par šo veikalu.']],
  },
  SHOPIFY: {
    menu: {
      place: 'side',
      items: [['Home', 'Главная', 'Sākums'], ['Orders', 'Заказы', 'Pasūtījumi'], ['Products', 'Товары', 'Produkti'], ['Customers', 'Клиенты', 'Klienti'], ['Content', 'Контент', 'Saturs'], ['Analytics', 'Аналитика', 'Analītika'], ['Marketing', 'Маркетинг', 'Mārketings'], ['Discounts', 'Скидки', 'Atlaides'], ['Apps', 'Приложения', 'Lietotnes']],
      current: 8,
    },
    settings: ['Settings', 'Настройки', 'Iestatījumi'],
    log: ['Activity', 'Активность', 'Aktivitāte'],
    staff: 'owner@ternandtide.example',
    heading: ['The app name in the bar of the admin; the page is the app itself', 'Название приложения — в панели админки; страница — само приложение', 'Lietotnes nosaukums administrācijas joslā; lapa ir pati lietotne'],
    notices: ['A banner at the top of the app page', 'Баннер вверху страницы приложения', 'Josla lietotnes lapas augšā'],
    tables: ['A list with its filters as tabs above it', 'Список с фильтрами в виде вкладок над ним', 'Saraksts ar filtriem kā cilnēm virs tā'],
    keeps: ['The app, not the store: the store holds only the grant', 'Приложение, а не магазин: в магазине хранится только разрешение', 'Lietotne, nevis veikals: veikalā glabājas tikai atļauja'],
    fact: [['Access', 'Доступ', 'Piekļuve'], ['OAuth, 3 scopes', 'OAuth, 3 области', 'OAuth, 3 tvērumi'], ['The app has only the access scopes the store owner granted through OAuth. The owner can take them back in the admin at any time.', 'У приложения есть только те области доступа, которые владелец магазина выдал через OAuth. Владелец может отозвать их в админке в любой момент.', 'Lietotnei ir tikai tie piekļuves tvērumi, ko veikala īpašnieks piešķīris ar OAuth. Īpašnieks tos var atsaukt administrācijā jebkurā brīdī.']],
  },
  CMS: {
    menu: {
      place: 'top',
      items: [['Pages', 'Страницы', 'Lapas'], ['Media', 'Медиа', 'Multivide'], ['People', 'Люди', 'Cilvēki'], ['Site settings', 'Настройки сайта', 'Vietnes iestatījumi']],
      current: 3,
    },
    settings: ['Settings', 'Настройки', 'Iestatījumi'],
    log: ['Change log', 'Журнал изменений', 'Izmaiņu žurnāls'],
    staff: 'parish-admin',
    heading: ['The page name under the name of its section', 'Название страницы под названием её раздела', 'Lapas nosaukums zem tās sadaļas nosaukuma'],
    notices: ['One line at the top of the page', 'Одна строка вверху страницы', 'Viena rinda lapas augšā'],
    tables: ['A plain table, the newest row first', 'Простая таблица, сначала новейшая строка', 'Vienkārša tabula, jaunākā rinda pirmā'],
    keeps: ['The integration settings of this site', 'Настройки интеграций этого сайта', 'Šīs vietnes integrāciju iestatījumi'],
    fact: [['Adapter', 'Адаптер', 'Adapteris'], ['Generated', 'Сгенерирован', 'Ģenerēts'], ['There is no package written for this system. The adapter was generated from the published contract and passed the contract tests only.', 'Пакета, написанного для этой системы, нет. Адаптер сгенерирован по опубликованному контракту и прошёл только контрактные тесты.', 'Šai sistēmai rakstītas pakotnes nav. Adapteris ģenerēts no publicētā līguma un izturējis tikai līguma testus.']],
  },
  PRIVATE: {
    menu: {
      place: 'top',
      items: [['Stock', 'Запасы', 'Krājumi'], ['Issues', 'Выдачи', 'Izsniegumi'], ['Returns', 'Возвраты', 'Atgriešana'], ['Staff', 'Сотрудники', 'Darbinieki'], ['Administration', 'Администрирование', 'Administrēšana']],
      current: 4,
    },
    settings: ['Configuration', 'Конфигурация', 'Konfigurācija'],
    log: ['Audit trail', 'Журнал аудита', 'Audita pieraksti'],
    staff: 'stores-admin-2',
    heading: ['The page name under the name of the desk', 'Название страницы под названием системы', 'Lapas nosaukums zem sistēmas nosaukuma'],
    notices: ['One line at the top of the page, also kept in the audit trail', 'Одна строка вверху страницы, она же сохраняется в журнале аудита', 'Viena rinda lapas augšā, tā tiek saglabāta arī audita pierakstos'],
    tables: ['A plain table, the newest row first, the clerk in the last column', 'Простая таблица, сначала новейшая строка, кладовщик — в последней колонке', 'Vienkārša tabula, jaunākā rinda pirmā, noliktavas darbinieks pēdējā kolonnā'],
    keeps: ['A file on the server of the desk, inside this network', 'Файл на сервере системы, внутри этой сети', 'Fails sistēmas serverī, šajā tīklā'],
    fact: [['Network', 'Сеть', 'Tīkls'], ['Outbound only', 'Только исходящие', 'Tikai izejošie'], ['The runtime opens connections outward and accepts none from outside. Nothing of this desk is reachable from the internet.', 'Среда выполнения открывает соединения наружу и не принимает ни одного извне. Ничто в этой системе не доступно из интернета.', 'Izpildvide atver savienojumus uz āru un nepieņem nevienu no ārpuses. Nekas no šīs sistēmas nav sasniedzams no interneta.']],
  },
};

// The only identifier each site has for the agent of the story.
export const HOST_MEMBER: Record<HostId, string> = {
  WP: 'member-42',
  WOO: 'member-42',
  DRUPAL: 'author-19',
  JOOMLA: 'author-23',
  WHMCS: 'client-07',
  MAGENTO: 'customer-31',
  PRESTA: 'buyer-12',
  SHOPIFY: 'customer-54',
  CMS: 'editor-05',
  PRIVATE: 'clerk-03',
};

const AT = { en: 0, ru: 1, lv: 2 } as const;
// One of three, by language.
export const pick3 = (locale: Locale, three: Three) => three[AT[locale]];

// The state each tab of the package's page opens in.
const TAB: Record<HostPart, string> = { SETUP: 'check-ok', AGENTS: 'list', OP: 'draft', LOG: 'entries', LIFE: 'update-available' };
// The state the standard states of a part are derived from, and the one its retry leads to.
const BASE: Record<HostPart, string> = { ...TAB, SETUP: 'installed' };
const TAB_NAMES: Record<'AGENTS' | 'OP', Three> = {
  AGENTS: ['Agents', 'Агенты', 'Aģenti'],
  OP: ['Operations', 'Операции', 'Darbības'],
};
const QUERY: Record<HostPart, string> = { SETUP: 'setup', AGENTS: 'agents', OP: 'operations', LOG: 'journal', LIFE: 'package' };
export const hostPath = (host: Host, part: HostPart) => `${host.address}${host.address.includes('?') ? '&' : '?'}tab=${QUERY[part]}`;

// What stands around every screen of the package: the host's site, the package's place in the host's menu, its five tabs, the site in scope and the environment.
export function hostFrame(locale: Locale, id: HostId, part: HostPart, env: 'test' | 'live' = 'test'): Frame {
  const host = HOSTS[id];
  const ui = HOST_UI[id];
  const p = (three: Three) => pick3(locale, three);
  // The host's own words for settings and for a log name those two tabs; the package's tab carries what this host calls a package.
  const name = (each: HostPart) => (each === 'LIFE' ? p(host.pkgCap) : each === 'SETUP' ? p(ui.settings) : each === 'LOG' ? p(ui.log) : p(TAB_NAMES[each]));
  const tab = (each: HostPart) => ({ text: name(each), href: at(locale, `D07-${id}-${each}/${TAB[each]}`), current: each === part });
  return {
    host: host.site,
    admin: {
      where: `${p([`${host.platform} admin`, `Админка ${host.platform}`, `${host.platform} administrācija`])}: ${p(host.where)}`,
      pkg: `${p(host.pkgCap)} ${PKG_VERSION}`,
      label: p(['Sections of PactLatch', 'Разделы PactLatch', 'PactLatch sadaļas']),
      tabs: (['SETUP', 'AGENTS', 'OP', 'LOG', 'LIFE'] as const).map(tab),
      facts: [
        [p(['Site', 'Сайт', 'Vietne']), host.site],
        [p(['Environment', 'Среда', 'Vide']), env === 'test' ? p(['Test', 'Тест', 'Tests']) : p(['Live', 'Рабочая среда', 'Darba vide'])],
        [p(ui.fact[0]), p(ui.fact[1])],
      ],
      menu: { place: ui.menu.place, items: ui.menu.items.map(p), current: ui.menu.current },
    },
  };
}

// The one path the owner asked to see on its own: an agent registered at a WordPress forum goes on to a full order in its shop, and stays the same local member.
export const SHOP_PATH = ['D07-WP-AGENTS/member', 'D16-PROFILES/upgrade', 'D07-WOO-AGENTS/profile-switched', '', 'D07-EMBED-APPROVAL/summary', 'D07-WOO-OP/committed'];
export function shopPath(locale: Locale, pair: string): Block[] {
  const texts: Three[] = [
    ['Registered at the forum', 'Регистрация на форуме', 'Reģistrēts forumā'],
    ['L1 extended to L4', 'L1 расширен до L4', 'L1 paplašināts līdz L4'],
    ['Same member in the shop', 'Тот же участник в магазине', 'Tas pats dalībnieks veikalā'],
    ['Owner allows ordering', 'Владелец разрешает заказы', 'Īpašnieks atļauj pasūtīt'],
    ['Order decided', 'Решение о заказе', 'Lēmums par pasūtījumu'],
    ['Order verified', 'Заказ проверен', 'Pasūtījums pārbaudīts'],
  ];
  // A strip of the demonstration, not a part of any product page: it is said so above it.
  const label = pick3(locale, ['Demonstration story: from a forum member to a shop order', 'Демонстрационная история: от участника форума до заказа в магазине', 'Demonstrācijas stāsts: no foruma dalībnieka līdz pasūtījumam veikalā']);
  const strip: Block = {
    kind: 'steps',
    label,
    items: texts.map((three, i) => (SHOP_PATH[i] ? { text: pick3(locale, three), href: at(locale, SHOP_PATH[i]) } : pick3(locale, three))),
    at: SHOP_PATH.indexOf(pair),
  };
  return [{ kind: 'text', sim: true, text: label }, strip];
}

// One part of the package's page for every host: the same builder, given the host it is drawn for.
export function hostEntries(part: HostPart, build: (host: Host) => AppBuild, noun: (host: Host) => Three, missing: Three): Record<string, Entry> {
  return Object.fromEntries(HOST_IDS.map((id) => [`D07-${id}-${part}`, { build: build(HOSTS[id]), frame: 'host', base: BASE[part], noun: noun(HOSTS[id]), part: missing, path: hostPath(HOSTS[id], part) } satisfies Entry]));
}
