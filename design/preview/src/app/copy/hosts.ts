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
  agent: HostAgent;
  others: Others;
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

// Another agent of the list: the number this host gave it, its name, and when it last acted.
interface Peer {
  n: number;
  name: string;
  last: Three;
}
// The agent this host's story is about. Every host has its own: Atlas is only at the forum and its shop.
export interface HostAgent {
  name: string;
  version: string;
  publisher: string;
  // A service agent has a curator and an organization, no owner.
  curator?: string;
  registered: Three;
  signIn: Three;
  // When its local role changed (K03).
  role: Three;
  // Its revocation: the day of December, the minute it was sent, the minute the refusal was verified, the API session that was open then, the revision.
  ends: { day: number; at: string; verified: string; session: string; revision: number };
}
export interface Others {
  // A registration that waits, a revocation this host has not confirmed (at: the minute it was sent), and an older block still in force.
  waits: { n: number; name: string; version: string; publisher: string; since: Three };
  late: Peer & { at: string; revision: number };
  blocked: Peer & { at: Three };
  // Not at every host. block: one that was set and lifted. gone: revoked, with the refusal verified.
  active?: Peer & { block?: { set: Three; lifted: Three } };
  paused?: Peer;
  gone?: Peer & { at: Three };
}

const MONTHS: Record<9 | 11 | 12, Three> = { 9: ['Sep', 'сентября', 'septembrī'], 11: ['Nov', 'ноября', 'novembrī'], 12: ['Dec', 'декабря', 'decembrī'] };
// A moment of 2026 in the three languages.
const stamp = (day: number, month: 9 | 11 | 12, time: string, zone = 'EET'): Three => [
  `${day} ${MONTHS[month][0]} 2026, ${time} ${zone}`,
  `${day} ${MONTHS[month][1]} 2026, ${time} ${zone}`,
  `2026. gada ${day}. ${MONTHS[month][2]}, ${time} ${zone}`,
];
export const december = (locale: Locale, day: number, time: string) => pick3(locale, stamp(day, 12, time));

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
    agent: { name: 'Atlas', version: '2.1', publisher: 'fernhill.example', registered: stamp(3, 11, '14:11'), signIn: stamp(29, 12, '13:20'), role: stamp(29, 12, '13:50'), ends: { day: 30, at: '12:00', verified: '12:01', session: '11:52', revision: 12 } },
    others: {
      waits: { n: 64, name: 'Fulmar', version: '1.3', publisher: 'fulmar.example', since: stamp(29, 12, '13:23') },
      late: { n: 38, name: 'Whimbrel', last: stamp(29, 12, '13:05'), at: '14:08', revision: 4 },
      blocked: { n: 47, name: 'Lapwing', last: stamp(12, 12, '18:20'), at: stamp(12, 12, '18:24') },
      active: { n: 57, name: 'Knot', last: stamp(28, 12, '09:40'), block: { set: stamp(21, 12, '17:40'), lifted: stamp(22, 12, '10:05') } },
      paused: { n: 61, name: 'Wagtail', last: stamp(3, 12, '20:14') },
      gone: { n: 29, name: 'Siskin', last: stamp(14, 12, '16:45'), at: stamp(15, 12, '12:00') },
    },
    pkg: ['plugin', 'плагин', 'spraudnis'],
    pkgCap: ['Plugin', 'Плагин', 'Spraudnis'],
    where: ['Settings, then PactLatch', 'Настройки, затем PactLatch', 'Iestatījumi, tad PactLatch'],
    address: '/wp-admin/admin.php?page=pactlatch',
    object: { one: ['post', 'запись', 'ieraksts'], acc: ['post', 'запись', 'ierakstu'], gen: ['post', 'записи', 'ieraksta'], label: ['Post "Winter berths: notice to members"', 'Запись «Зимние стоянки: объявление участникам»', 'Ieraksts «Ziemas piestātnes: paziņojums biedriem»'] },
    agentRole: ['Agent member', 'Участник-агент', 'Dalībnieks aģents'],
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
    agent: { name: 'Atlas', version: '2.1', publisher: 'fernhill.example', registered: stamp(3, 11, '14:11'), signIn: stamp(29, 12, '13:20'), role: stamp(28, 12, '16:30'), ends: { day: 30, at: '12:00', verified: '12:01', session: '11:52', revision: 12 } },
    others: {
      waits: { n: 71, name: 'Guillemot', version: '2.0', publisher: 'guillemot.example', since: stamp(29, 12, '13:41') },
      late: { n: 66, name: 'Brambling', last: stamp(29, 12, '12:48'), at: '14:06', revision: 3 },
      blocked: { n: 52, name: 'Dipper', last: stamp(19, 12, '11:07'), at: stamp(19, 12, '11:30') },
    },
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
    agent: { name: 'Sandpiper', version: '1.4', publisher: 'sandpiper.example', registered: stamp(17, 11, '09:26'), signIn: stamp(29, 12, '14:00'), role: stamp(23, 12, '15:12'), ends: { day: 30, at: '10:15', verified: '10:16', session: '10:02', revision: 6 } },
    others: {
      waits: { n: 26, name: 'Garganey', version: '0.8', publisher: 'garganey.example', since: stamp(29, 12, '11:58') },
      late: { n: 11, name: 'Merlin', last: stamp(29, 12, '12:31'), at: '14:04', revision: 2 },
      blocked: { n: 14, name: 'Turnstone', last: stamp(8, 12, '14:52'), at: stamp(9, 12, '09:03') },
      active: { n: 22, name: 'Curlew', last: stamp(28, 12, '19:17') },
    },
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
    agent: { name: 'Juniper', version: '3.0', publisher: 'juniper.example', registered: stamp(24, 11, '16:48'), signIn: stamp(29, 12, '14:01'), role: stamp(27, 12, '10:20'), ends: { day: 31, at: '09:40', verified: '09:41', session: '09:33', revision: 5 } },
    others: {
      waits: { n: 31, name: 'Bittern', version: '1.1', publisher: 'bittern.example', since: stamp(29, 12, '12:36') },
      late: { n: 17, name: 'Pochard', last: stamp(29, 12, '10:22'), at: '14:07', revision: 3 },
      blocked: { n: 15, name: 'Smew', last: stamp(2, 12, '21:09'), at: stamp(3, 12, '08:15') },
      gone: { n: 12, name: 'Wigeon', last: stamp(17, 12, '13:28'), at: stamp(18, 12, '10:41') },
    },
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
    agent: { name: 'Cormorant', version: '2.2', publisher: 'cormorant.example', registered: stamp(9, 12, '10:17'), signIn: stamp(29, 12, '14:00'), role: stamp(24, 12, '11:45'), ends: { day: 30, at: '16:20', verified: '16:21', session: '16:06', revision: 3 } },
    others: {
      waits: { n: 18, name: 'Kestrel', version: '1.0', publisher: 'kestrel.example', since: stamp(29, 12, '13:12') },
      late: { n: 12, name: 'Hobby', last: stamp(29, 12, '09:54'), at: '14:05', revision: 2 },
      blocked: { n: 15, name: 'Goshawk', last: stamp(20, 12, '23:31'), at: stamp(21, 12, '08:50') },
    },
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
    agent: { name: 'Fieldfare', version: '1.8', publisher: 'fieldfare.example', registered: stamp(12, 11, '11:35'), signIn: stamp(29, 12, '13:59'), role: stamp(26, 12, '14:02'), ends: { day: 31, at: '13:30', verified: '13:31', session: '13:18', revision: 8 } },
    others: {
      waits: { n: 44, name: 'Twite', version: '0.6', publisher: 'twite.example', since: stamp(29, 12, '12:07') },
      late: { n: 27, name: 'Dunnock', last: stamp(29, 12, '13:36'), at: '14:03', revision: 5 },
      blocked: { n: 36, name: 'Crossbill', last: stamp(27, 11, '17:55'), at: stamp(27, 11, '18:10') },
      active: { n: 40, name: 'Goldcrest', last: stamp(27, 12, '20:33'), block: { set: stamp(10, 12, '16:22'), lifted: stamp(11, 12, '09:18') } },
      gone: { n: 22, name: 'Nuthatch', last: stamp(1, 12, '12:14'), at: stamp(2, 12, '09:05') },
    },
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
    agent: { name: 'Plover', version: '0.9', publisher: 'plover.example', registered: stamp(2, 12, '15:02'), signIn: stamp(29, 12, '14:01'), role: stamp(27, 12, '17:38'), ends: { day: 30, at: '11:10', verified: '11:11', session: '10:57', revision: 2 } },
    others: {
      waits: { n: 19, name: 'Shelduck', version: '1.2', publisher: 'shelduck.example', since: stamp(29, 12, '13:34') },
      late: { n: 16, name: 'Gadwall', last: stamp(29, 12, '11:19'), at: '14:09', revision: 3 },
      blocked: { n: 10, name: 'Teal', last: stamp(16, 12, '10:44'), at: stamp(16, 12, '12:02') },
      active: { n: 14, name: 'Scaup', last: stamp(24, 12, '08:26') },
    },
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
    agent: { name: 'Dunlin', version: '1.2', publisher: 'dunlin.example', registered: stamp(4, 12, '13:19'), signIn: stamp(29, 12, '14:00'), role: stamp(28, 12, '12:08'), ends: { day: 31, at: '15:45', verified: '15:46', session: '15:32', revision: 4 } },
    others: {
      waits: { n: 63, name: 'Razorbill', version: '2.4', publisher: 'razorbill.example', since: stamp(29, 12, '12:52') },
      late: { n: 58, name: 'Kittiwake', last: stamp(29, 12, '13:27'), at: '14:05', revision: 2 },
      blocked: { n: 49, name: 'Gannet', last: stamp(13, 12, '19:48'), at: stamp(14, 12, '09:26') },
      active: { n: 60, name: 'Skua', last: stamp(28, 12, '21:03') },
      paused: { n: 51, name: 'Petrel', last: stamp(18, 12, '15:37') },
    },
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
    agent: { name: 'Redshank', version: '1.0', publisher: 'redshank.example', registered: stamp(20, 11, '12:44'), signIn: stamp(29, 12, '13:59'), role: stamp(23, 12, '09:32'), ends: { day: 30, at: '14:50', verified: '14:51', session: '14:41', revision: 2 } },
    others: {
      waits: { n: 11, name: 'Treecreeper', version: '0.5', publisher: 'treecreeper.example', since: stamp(29, 12, '10:39') },
      late: { n: 12, name: 'Firecrest', last: stamp(29, 12, '09:16'), at: '14:06', revision: 2 },
      blocked: { n: 10, name: 'Yellowhammer', last: stamp(6, 12, '11:21'), at: stamp(6, 12, '11:58') },
    },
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
    agent: { name: 'Ledger', version: '0.4', publisher: 'fernhill.example', curator: 'Elin Sato', registered: stamp(28, 9, '09:12', 'EEST'), signIn: stamp(29, 12, '14:01'), role: stamp(28, 12, '08:40'), ends: { day: 31, at: '10:30', verified: '10:31', session: '10:19', revision: 7 } },
    others: {
      waits: { n: 21, name: 'Stonechat', version: '1.1', publisher: 'stonechat.example', since: stamp(29, 12, '11:26') },
      late: { n: 14, name: 'Ouzel', last: stamp(29, 12, '08:47'), at: '14:04', revision: 6 },
      blocked: { n: 17, name: 'Chough', last: stamp(10, 12, '15:09'), at: stamp(10, 12, '15:20') },
      active: { n: 12, name: 'Dotterel', last: stamp(29, 12, '07:55') },
    },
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

// What is the host's own around the package's page: its menu in plain words, what it calls settings and a log, how its pages are headed, where its notices sit, how its tables read, the account of its staff in this story, the list of packages the host itself keeps, and the one fact only this host has.
// Nothing here is a brand's colour, mark or layout: the words say where the page lives and whose conventions it follows.
export interface HostUi {
  menu: { place: 'side' | 'top'; items: Three[]; current: number };
  settings: Three;
  log: Three;
  staff: string;
  keeps: Three;
  // The host's own page that lists its packages, in the host's own columns. under: the actions of a row stand under its first cell; otherwise they are its last cell. byName: a row opens by its name.
  // menu: the item of the host's menu that page stands under, when it is not the item of the package's own page.
  list: { menu?: number; page: Three; head: [Three, Three, Three]; ops: Three[]; under?: boolean; byName?: boolean; mid?: Three; other: Three };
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
    keeps: ['The options table of this site', 'Таблица настроек этого сайта', 'Šīs vietnes opciju tabula'],
    list: { menu: 6, page: ['Plugins', 'Плагины', 'Spraudņi'], head: [['Plugin', 'Плагин', 'Spraudnis'], ['Description', 'Описание', 'Apraksts'], ['Version', 'Версия', 'Versija']], ops: [['Settings', 'Настройки', 'Iestatījumi'], ['Deactivate', 'Деактивировать', 'Deaktivēt']], under: true, other: ['Contact form', 'Форма связи', 'Saziņas veidlapa'] },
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
    keeps: ['The settings of this shop', 'Настройки этого магазина', 'Šī veikala iestatījumi'],
    list: { menu: 7, page: ['Plugins', 'Плагины', 'Spraudņi'], head: [['Plugin', 'Плагин', 'Spraudnis'], ['Description', 'Описание', 'Apraksts'], ['Version', 'Версия', 'Versija']], ops: [['Settings', 'Настройки', 'Iestatījumi'], ['Logs', 'Журналы', 'Žurnāli'], ['Deactivate', 'Деактивировать', 'Deaktivēt']], under: true, other: ['Parcel labels', 'Этикетки посылок', 'Sūtījumu uzlīmes'] },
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
    keeps: ['The configuration of the module', 'Конфигурация модуля', 'Moduļa konfigurācija'],
    list: { menu: 3, page: ['Extend', 'Расширения', 'Paplašināt'], head: [['Module', 'Модуль', 'Modulis'], ['Version', 'Версия', 'Versija'], ['Operations', 'Операции', 'Darbības']], ops: [['Configure', 'Настроить', 'Konfigurēt'], ['Permissions', 'Права доступа', 'Atļaujas']], other: ['Reading rooms', 'Читальные залы', 'Lasītavas'] },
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
    keeps: ['The options of the component', 'Параметры компонента', 'Komponentes opcijas'],
    list: { menu: 5, page: ['System, Manage, Extensions', 'Система, Управление, Расширения', 'Sistēma, Pārvaldība, Paplašinājumi'], head: [['Name', 'Название', 'Nosaukums'], ['Version', 'Версия', 'Versija'], ['Status', 'Состояние', 'Statuss']], ops: [['Enabled', 'Включено', 'Ieslēgts']], byName: true, other: ['Tide calendar', 'Календарь приливов', 'Paisuma kalendārs'] },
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
    keeps: ['The settings of the addon module', 'Настройки модуля-дополнения', 'Papildmoduļa iestatījumi'],
    list: { page: ['Addon Modules', 'Модули-дополнения', 'Papildmoduļi'], head: [['Module', 'Модуль', 'Modulis'], ['Version', 'Версия', 'Versija'], ['Action', 'Действие', 'Darbība']], ops: [['Configure', 'Настроить', 'Konfigurēt'], ['Deactivate', 'Деактивировать', 'Deaktivēt']], other: ['Tax report', 'Налоговый отчёт', 'Nodokļu pārskats'] },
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
    keeps: ['The configuration of the store, by scope', 'Конфигурация магазина, по областям', 'Veikala konfigurācija, pa tvērumiem'],
    list: { page: ['Stores, Configuration, Services', 'Магазины, Конфигурация, Сервисы', 'Veikali, Konfigurācija, Pakalpojumi'], head: [['Section', 'Раздел', 'Sadaļa'], ['Scope', 'Область', 'Tvērums'], ['Action', 'Действие', 'Darbība']], ops: [['Edit', 'Изменить', 'Rediģēt']], mid: ['Main Website', 'Main Website', 'Main Website'], other: ['Parcel labels', 'Этикетки посылок', 'Sūtījumu uzlīmes'] },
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
    keeps: ['The configuration of the module, per shop', 'Конфигурация модуля, для каждого магазина', 'Moduļa konfigurācija, katram veikalam'],
    list: { page: ['Module Manager', 'Менеджер модулей', 'Moduļu pārvaldnieks'], head: [['Module', 'Модуль', 'Modulis'], ['Version', 'Версия', 'Versija'], ['Action', 'Действие', 'Darbība']], ops: [['Configure', 'Настроить', 'Konfigurēt'], ['Disable', 'Отключить', 'Atspējot']], other: ['Gift wrap', 'Подарочная упаковка', 'Dāvanu iesaiņojums'] },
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
    keeps: ['The app, not the store: the store holds only the grant', 'Приложение, а не магазин: в магазине хранится только разрешение', 'Lietotne, nevis veikals: veikalā glabājas tikai atļauja'],
    list: { page: ['Apps', 'Приложения', 'Lietotnes'], head: [['App', 'Приложение', 'Lietotne'], ['Status', 'Состояние', 'Statuss'], ['Access', 'Доступ', 'Piekļuve']], ops: [['As approved by the store owner', 'Как одобрил владелец магазина', 'Kā apstiprināja veikala īpašnieks']], byName: true, mid: ['Installed', 'Установлено', 'Instalēta'], other: ['Parcel labels', 'Этикетки посылок', 'Sūtījumu uzlīmes'] },
    fact: [['Access', 'Доступ', 'Piekļuve'], ['OAuth, 4 scopes', 'OAuth, 4 области', 'OAuth, 4 tvērumi'], ['The app has only the access scopes the store owner granted through OAuth. The owner can take them back in the admin at any time.', 'У приложения есть только те области доступа, которые владелец магазина выдал через OAuth. Владелец может отозвать их в панели управления в любой момент.', 'Lietotnei ir tikai tie piekļuves tvērumi, ko veikala īpašnieks piešķīris ar OAuth. Īpašnieks tos var atsaukt administrācijā jebkurā brīdī.']],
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
    keeps: ['The integration settings of this site', 'Настройки интеграций этого сайта', 'Šīs vietnes integrāciju iestatījumi'],
    list: { page: ['Site settings, Integrations', 'Настройки сайта, Интеграции', 'Vietnes iestatījumi, Integrācijas'], head: [['Integration', 'Интеграция', 'Integrācija'], ['Version', 'Версия', 'Versija'], ['Action', 'Действие', 'Darbība']], ops: [['Open', 'Открыть', 'Atvērt']], other: ['Newsletter', 'Рассылка', 'Jaunumu vēstule'] },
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
    keeps: ['A file on the server of the desk, inside this network', 'Файл на сервере системы, внутри этой сети', 'Fails sistēmas serverī, šajā tīklā'],
    list: { page: ['Administration, Services', 'Администрирование, Службы', 'Administrēšana, Pakalpojumi'], head: [['Service', 'Служба', 'Pakalpojums'], ['Version', 'Версия', 'Versija'], ['Action', 'Действие', 'Darbība']], ops: [['Configure', 'Настроить', 'Konfigurēt']], other: ['Label printer', 'Принтер этикеток', 'Uzlīmju printeris'] },
    fact: [['Network', 'Сеть', 'Tīkls'], ['Outbound only', 'Только исходящие', 'Tikai izejošie'], ['The runtime opens connections outward and accepts none from outside. Nothing of this desk is reachable from the internet.', 'Среда выполнения открывает соединения наружу и не принимает ни одного извне. Ничто в этой системе не доступно из интернета.', 'Izpildvide atver savienojumus uz āru un nepieņem nevienu no ārpuses. Nekas no šīs sistēmas nav sasniedzams no interneta.']],
  },
};

// The only identifier each site has for its agent (host.agent).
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

// Where each site answers after the move of the story. Shopify: the shop's new primary domain. A name is short enough to stand in a sentence on a phone.
export const NEW_DOMAIN: Record<HostId, string> = {
  WP: 'quayharbour.example',
  WOO: 'quayharbour.example',
  DRUPAL: 'library.marlow.example',
  JOOMLA: 'brindlesailing.example',
  WHMCS: 'my.northgate.example',
  MAGENTO: 'shop.saltmarsh.example',
  PRESTA: 'atelier-rowan.example',
  SHOPIFY: 'shop.ternandtide.example',
  CMS: 'news.oakham.example',
  PRIVATE: 'stores2.fernhill.example',
};

// An order or an invoice gets its number when it is placed: what waits for a decision has none yet and is named by what is asked for.
const ASKED: Partial<Record<HostId, Three>> = {
  WOO: ['New test order: Tide tables 2027', 'Новый тестовый заказ: Tide tables 2027', 'Jauns testa pasūtījums: Tide tables 2027'],
  WHMCS: ['New test invoice: VPS-2, one month', 'Новый тестовый счёт: VPS-2, один месяц', 'Jauns testa rēķins: VPS-2, viens mēnesis'],
  MAGENTO: ['New test order: dry bag 20 L', 'Новый тестовый заказ: гермомешок 20 л', 'Jauns testa pasūtījums: ūdensdrošs maiss 20 l'],
  PRESTA: ['New test order: linen apron', 'Новый тестовый заказ: льняной фартук', 'Jauns testa pasūtījums: lina priekšauts'],
  SHOPIFY: ['New test order: enamel mug', 'Новый тестовый заказ: эмалированная кружка', 'Jauns testa pasūtījums: emaljēta krūze'],
};
// The story runs in Test, so its object is a test object and is called one wherever it is named: on a result, in a journal, on a receipt.
export function testObject({ object }: Host): Three {
  const low = (text: string) => text[0].toLowerCase() + text.slice(1);
  return [`Test ${low(object.label[0])}`, `${/[аяь]$/.test(object.one[1]) ? 'Тестовая' : 'Тестовый'} ${low(object.label[1])}`, `Testa ${low(object.label[2])}`];
}
export const askedObject = (host: Host): Three => ASKED[host.id] ?? testObject(host);
// A sum of the story is a test payment: no money moved.
export const testSum = (locale: Locale, sum: string) => pick3(locale, [`${sum}, test payment`, `${sum}, тестовый платёж`, `${sum}, testa maksājums`]);
// When Atlas registered at its first site, in full. Every other host has a date of its own: host.agent.registered.
export const REGISTERED = (locale: Locale) => pick3(locale, ['3 Nov 2026, 14:11 EET', '3 ноября 2026, 14:11 EET', '2026. gada 3. novembrī, 14:11 EET']);
// The last draft of the agent of the story. At the forum it is the one its owner sees too; elsewhere it is the draft of the test operation.
export const DRAFTED = (locale: Locale, id: HostId) => pick3(locale, id === 'WP' ? ['29 Dec 2026, 13:23 EET', '29 декабря 2026, 13:23 EET', '2026. gada 29. decembrī, 13:23 EET'] : ['29 Dec 2026, 14:02 EET', '29 декабря 2026, 14:02 EET', '2026. gada 29. decembrī, 14:02 EET']);
// When the local role changed (K03). At the forum the owner's page names the same minute: the role lost drafting and publishing came with the role "Author". Elsewhere a right was added.
export const ROLE_CHANGED = (locale: Locale, id: HostId) => pick3(locale, HOSTS[id].agent.role);
// The site's own PactLatch installation and issuer. The stores desk uses the issuer of its organization.
export const issuerOf = (host: Host) => `https://id.${host.id === 'PRIVATE' ? 'fernhill.example' : host.domain}`;
// Personal agents, the agent of the story among them, carry a passport of this issuer. Every site trusts it beside its own; at the stores desk its own vouches for the agents of the organization and of its members.
export const PERSONAL_ISSUER = 'https://pactlatch.example';
export const trustedBy = (host: Host) => [PERSONAL_ISSUER, issuerOf(host)];
// The local name of another agent of the list (host.others): how the site names it, never whose it is.
export const other = (host: Host, n: number) => `${HOST_MEMBER[host.id].split('-')[0]}-${n}`;
// How many local subjects the list of agents holds: the host's own agent and the others that are admitted, blocked or revoked.
export const subjects = ({ others }: Host) => 3 + [others.active, others.paused, others.gone].filter(Boolean).length;
// At the stores desk the agent is a service agent: its curator answers for it, and nobody owns it. The two words take the same endings in Russian and in Latvian.
type Say = (en: string, ru: string, lv: string) => string;
export const ownWords = (host: Host, say: Say): Say =>
  !host.agent.curator
    ? say
    : (en, ru, lv) =>
        say(en, ru, lv)
          .replace(/\ban owner/g, 'a curator')
          .replace(/\bowner/g, 'curator')
          .replace(/\bOwner/g, 'Curator')
          .replace(/ладельцем/g, 'ладельцом')
          .replace(/владел(?:ец|ьц)/g, 'куратор')
          .replace(/Владел(?:ец|ьц)/g, 'Куратор')
          .replace(/īpašniek/g, 'kurator')
          .replace(/Īpašniek/g, 'Kurator');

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
// o: what the state of the page makes different, so the head never contradicts the body: the environment, the installed version (an empty one names none), the host's own fact, the tabs that exist. list: the page is the host's own list of packages, not the package's page.
export function hostFrame(locale: Locale, id: HostId, part: HostPart, o: { env?: 'test' | 'live'; version?: string; fact?: string; tabs?: HostPart[]; list?: boolean } = {}): Frame {
  const host = HOSTS[id];
  const ui = HOST_UI[id];
  const p = (three: Three) => pick3(locale, three);
  // The host's own words for settings and for a log name those two tabs; the package's tab carries what this host calls a package.
  const name = (each: HostPart) => (each === 'LIFE' ? p(host.pkgCap) : each === 'SETUP' ? p(ui.settings) : each === 'LOG' ? p(ui.log) : p(TAB_NAMES[each]));
  const tab = (each: HostPart) => ({ text: name(each), href: at(locale, `D07-${id}-${each}/${TAB[each]}`), current: each === part });
  return {
    host: host.site,
    admin: {
      where: `${p([`${host.platform} admin`, `Панель управления ${host.platform}`, `${host.platform} administrācija`])}: ${p(o.list ? ui.list.page : host.where)}`,
      pkg: `${p(host.pkgCap)} ${o.version ?? PKG_VERSION}`.trim(),
      label: p(['Sections of PactLatch', 'Разделы PactLatch', 'PactLatch sadaļas']),
      tabs: (o.tabs ?? (['SETUP', 'AGENTS', 'OP', 'LOG', 'LIFE'] as const)).map(tab),
      facts: [
        [p(['Site', 'Сайт', 'Vietne']), host.site],
        [p(['Environment', 'Среда', 'Vide']), o.env !== 'live' ? p(['Test', 'Тест', 'Tests']) : p(['Live', 'Рабочая среда', 'Darba vide'])],
        [p(ui.fact[0]), o.fact ?? p(ui.fact[1])],
      ],
      menu: { place: ui.menu.place, items: ui.menu.items.map(p), current: (o.list && ui.list.menu) || ui.menu.current },
    },
  };
}

// The one path the owner asked to see on its own: an agent registered at a WordPress forum goes on to a full order in its shop, and stays the same local member.
export const SHOP_PATH = ['D07-WP-AGENTS/member', 'D16-PROFILES/upgrade', 'D07-WOO-AGENTS/profile-switched', 'D12-CONSENT/shop-order', 'D07-EMBED-APPROVAL/summary', 'D07-WOO-OP/committed'];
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
    items: texts.map((three, i) => ({ text: pick3(locale, three), href: at(locale, SHOP_PATH[i]) })),
    at: SHOP_PATH.indexOf(pair),
  };
  return [{ kind: 'text', sim: true, text: label }, strip];
}

// One part of the package's page for every host: the same builder, given the host it is drawn for.
// What is old, what is held and what can still be done, said for each part of a host in its own words.
// The copy a page without a connection shows says when it was loaded.
const copyOf = (time: string): Three => [
  `This is the copy loaded at ${time} EET, before the connection was lost. Nothing is sent until the connection returns.`,
  `Это копия, загруженная в ${time} EET, до потери соединения. Пока соединение не вернётся, ничего не отправляется.`,
  `Šī ir kopija, kas ielādēta plkst. ${time} EET, pirms savienojuma zuduma. Nekas netiek sūtīts, līdz savienojums atgriežas.`,
];
const SAID: Record<HostPart, NonNullable<Entry['says']>> = {
  'SETUP': {
    offline: copyOf('14:10'),
    stale: [
      'The limit is 15 minutes. The connection may have been checked or changed since; refresh before you go on with the setup.',
      'Предел — 15 минут. За это время связь могли проверить или изменить; обновите страницу, прежде чем продолжать настройку.',
      'Robeža ir 15 minūtes. Pa šo laiku savienojumu varēja pārbaudīt vai mainīt; atsvaidziniet, pirms turpināt iestatīšanu.',
    ],
    reopen: [
      'You opened the setup again. It stands at the step this site saved, and nothing was connected twice.',
      'Вы снова открыли настройку. Она стоит на том шаге, который сохранил сайт, и ничего не подключено дважды.',
      'Jūs atvērāt iestatīšanu vēlreiz. Tā ir pie tā soļa, ko saglabāja vietne, un nekas nav pievienots divreiz.',
    ],
  },
  'AGENTS': {
    offline: copyOf('14:10'),
    stale: [
      'The limit is 15 minutes. An agent may have registered, or been blocked or revoked, since; refresh before you decide on one.',
      'Предел — 15 минут. За это время агент мог зарегистрироваться, его могли заблокировать или отозвать; обновите страницу, прежде чем принимать решение.',
      'Robeža ir 15 minūtes. Pa šo laiku aģents varēja reģistrēties, to varēja bloķēt vai atsaukt; atsvaidziniet, pirms pieņemat lēmumu.',
    ],
    reopen: [
      'You opened the agents again. Their roles are as this site holds them, and no decision was recorded twice.',
      'Вы снова открыли агентов. Роли показаны такими, какими их хранит сайт, и ни одно решение не записано дважды.',
      'Jūs atvērāt aģentus vēlreiz. Lomas ir tādas, kādas tās glabā vietne, un neviens lēmums nav ierakstīts divreiz.',
    ],
  },
  'OP': {
    offline: copyOf('14:10'),
    stale: [
      'The limit is 15 minutes. The stored state may have moved on since; refresh before you send anything.',
      'Предел — 15 минут. За это время сохранённое состояние могло измениться; обновите страницу, прежде чем что-либо отправлять.',
      'Robeža ir 15 minūtes. Pa šo laiku saglabātais stāvoklis varēja mainīties; atsvaidziniet, pirms kaut ko sūtāt.',
    ],
    reopen: [
      'You opened the panel again. The state is the one this site stored, and no command was sent twice.',
      'Вы снова открыли панель. Состояние показано таким, каким его сохранил сайт, и ни одна команда не отправлена дважды.',
      'Jūs atvērāt paneli vēlreiz. Stāvoklis ir tāds, kādu to saglabāja vietne, un neviena komanda nav nosūtīta divreiz.',
    ],
  },
  'LOG': {
    offline: copyOf('14:16'),
    stale: [
      'The limit is 15 minutes. Newer entries are not shown; refresh to see them. The entries listed here do not change.',
      'Предел — 15 минут. Более новые записи не показаны; обновите страницу, чтобы их увидеть. Записи, которые здесь есть, не меняются.',
      'Robeža ir 15 minūtes. Jaunāki ieraksti nav redzami; atsvaidziniet, lai tos redzētu. Šeit redzamie ieraksti nemainās.',
    ],
    reopen: [
      'You opened the journal again. Entries are only added, so everything you saw before is still here.',
      'Вы снова открыли журнал. Записи только добавляются, поэтому всё, что вы видели раньше, осталось на месте.',
      'Jūs atvērāt žurnālu vēlreiz. Ieraksti tiek tikai pievienoti, tāpēc viss, ko redzējāt iepriekš, joprojām ir šeit.',
    ],
  },
  'LIFE': {
    offline: copyOf('14:10'),
    stale: [
      'The limit is 15 minutes. A newer version may have been published since; refresh before you update or remove anything.',
      'Предел — 15 минут. За это время могла выйти более новая версия; обновите страницу, прежде чем что-либо обновлять или удалять.',
      'Robeža ir 15 minūtes. Pa šo laiku varēja iznākt jaunāka versija; atsvaidziniet, pirms kaut ko atjaunināt vai noņemat.',
    ],
    reopen: [
      'You opened this page again. The installed version is the one this site reports now, and no update was started twice.',
      'Вы снова открыли эту страницу. Установленная версия — та, о которой сайт сообщает сейчас, и ни одно обновление не начато дважды.',
      'Jūs atvērāt šo lapu vēlreiz. Instalētā versija ir tā, par kuru vietne ziņo pašlaik, un neviens atjauninājums nav sākts divreiz.',
    ],
  },
};

export function hostEntries(part: HostPart, build: (host: Host) => AppBuild, noun: (host: Host) => Three, missing: Three, plain?: (host: Host) => Three): Record<string, Entry> {
  return Object.fromEntries(HOST_IDS.map((id) => [`D07-${id}-${part}`, { build: build(HOSTS[id]), frame: 'host', base: BASE[part], noun: noun(HOSTS[id]), part: missing, path: hostPath(HOSTS[id], part), says: SAID[part], plain: plain?.(HOSTS[id]) } satisfies Entry]));
}
