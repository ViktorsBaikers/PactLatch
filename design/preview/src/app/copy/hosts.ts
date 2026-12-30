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
    object: { one: ['inventory issue', 'выдача оборудования', 'inventāra izsniegums'], acc: ['inventory issue', 'выдачу оборудования', 'inventāra izsniegumu'], gen: ['inventory issue', 'выдачи оборудования', 'inventāra izsnieguma'], label: ['Issue of laptop L-0412 to Noor Haddad', 'Выдача ноутбука L-0412 для Noor Haddad', 'Klēpjdatora L-0412 izsniegums Noor Haddad'] },
    agentRole: ['Stores clerk (service agent)', 'Кладовщик (служебный агент)', 'Noliktavas darbinieks (dienesta aģents)'],
    adminRole: ['stores-admins', 'stores-admins', 'stores-admins'],
    db: 'PostgreSQL 16',
    proof: 'local',
    operation: ['Inventory issue', 'Выдача оборудования', 'Inventāra izsniegums'],
    profile: 'L3',
    limit: ['A local card: kept inside this network and never published', 'Локальная карточка: хранится в этой сети и не публикуется', 'Lokāla kartīte: glabājas šajā tīklā un netiek publicēta'],
  },
};

const AT = { en: 0, ru: 1, lv: 2 } as const;
// One of three, by language.
export const pick3 = (locale: Locale, three: Three) => three[AT[locale]];

// The state each tab of the package's page opens in.
const TAB: Record<HostPart, string> = { SETUP: 'check-ok', AGENTS: 'list', OP: 'draft', LOG: 'entries', LIFE: 'update-available' };
// The state the standard states of a part are derived from, and the one its retry leads to.
const BASE: Record<HostPart, string> = { ...TAB, SETUP: 'installed' };
const TAB_NAMES: Record<Exclude<HostPart, 'LIFE'>, Three> = {
  SETUP: ['Setup', 'Настройка', 'Iestatīšana'],
  AGENTS: ['Agents', 'Агенты', 'Aģenti'],
  OP: ['Operations', 'Операции', 'Darbības'],
  LOG: ['Journal', 'Журнал', 'Žurnāls'],
};
const QUERY: Record<HostPart, string> = { SETUP: 'setup', AGENTS: 'agents', OP: 'operations', LOG: 'journal', LIFE: 'package' };
export const hostPath = (host: Host, part: HostPart) => `${host.address}${host.address.includes('?') ? '&' : '?'}tab=${QUERY[part]}`;

// What stands around every screen of the package: the host's site, the package's place in the host's menu, its five tabs, the site in scope and the environment.
export function hostFrame(locale: Locale, id: HostId, part: HostPart, env: 'test' | 'live' = 'test'): Frame {
  const host = HOSTS[id];
  const p = (three: Three) => pick3(locale, three);
  const tab = (each: HostPart) => ({ text: each === 'LIFE' ? p(host.pkgCap) : p(TAB_NAMES[each]), href: at(locale, `D07-${id}-${each}/${TAB[each]}`), current: each === part });
  return {
    host: host.site,
    admin: {
      where: `${p([`${host.platform} admin`, `Админка ${host.platform}`, `${host.platform} administrācija`])}: ${p(host.where)}`,
      pkg: `${p(host.pkgCap)} ${PKG_VERSION}`,
      label: p(['Sections of PactLatch', 'Разделы PactLatch', 'PactLatch sadaļas']),
      tabs: (['SETUP', 'AGENTS', 'OP', 'LOG', 'LIFE'] as const).map(tab),
      facts: [
        [p(['Site', 'Сайт', 'Vietne']), host.site],
        [p(['Environment', 'Среда', 'Vide']), env === 'test' ? p(['Test', 'Тест', 'Tests']) : p(['Live', 'Рабочая', 'Darba'])],
      ],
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
