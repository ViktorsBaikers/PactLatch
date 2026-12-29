// The shell shown on its own: one short page for each state of the header, the menu, the search and the footer.
import type { Locale } from '../../system/shared/fixture';
import { PAGES, to } from '../routes';
import { say3, type Build, type Link, type PageSpec } from '../spec';
import { shell } from './shell';

export const chrome: Build = (state, locale) => {
  const missing = state === 'language-missing';
  // A page asked for in a language it does not exist in is served in English, with the rest of the site still in that language.
  const x = say3(missing ? 'en' : locale);
  const c = shell(locale);
  const go = (id: keyof typeof PAGES, kind?: Link['kind']): Link => ({ text: c.pages[id], href: to(locale, PAGES[id].pair), kind });
  const start = [go('home', 'quiet'), go('docs'), go('integrations')];
  const page = (title: string, lead: string, acts: Link[], held: PageSpec['shell'] = {}): PageSpec => ({ title, lead, acts, sections: [], shell: held });
  const all: Record<string, PageSpec> = {
    header: page(x('The header', 'Шапка', 'Galvene'), x('Four destinations, the search, the menu, the language and the theme, on every page.', 'Четыре раздела, поиск, меню, язык и тема — на каждой странице.', 'Četri galamērķi, meklēšana, izvēlne, valoda un motīvs katrā lapā.'), start),
    'menu-open': page(x('The menu', 'Меню', 'Izvēlne'), x('Every page of the site in one sheet. Escape closes it and returns focus.', 'Все страницы сайта на одном листе. Escape закрывает его и возвращает фокус.', 'Visas vietnes lapas vienā lapā. Escape to aizver un atgriež fokusu.'), start, { open: 'menu' }),
    language: page(x('Language', 'Язык', 'Valoda'), x('English, Russian or Latvian. Changing it keeps the page you are on.', 'Английский, русский или латышский. При смене вы остаётесь на той же странице.', 'Angļu, krievu vai latviešu. Mainot to, jūs paliekat tajā pašā lapā.'), start, { open: 'language' }),
    'language-missing': page('Not translated yet', 'This page exists in English only, so English is shown.', [{ text: 'Open in English', href: to('en', 'D02-SHELL/header'), kind: 'quiet' }, go('docs')], { missing: locale === 'en' ? 'lv' : locale }),
    version: page(x('Docs version', 'Версия документации', 'Dokumentācijas versija'), x('The docs keep the current version and the one before it.', 'В документации есть текущая версия и предыдущая.', 'Dokumentācijā ir pašreizējā versija un iepriekšējā.'), [{ text: c.versions.old, href: to(locale, 'D03-DOCS/old-version'), kind: 'quiet' }, go('docs')], { open: 'version', docs: true }),
    'search-open': page(x('Search', 'Поиск', 'Meklēšana'), x('One field searches the docs, the API and the site.', 'Одно поле ищет по документации, API и сайту.', 'Viens lauks meklē dokumentācijā, API un vietnē.'), start, { open: 'search' }),
    'search-results': page(x('Search results', 'Результаты поиска', 'Meklēšanas rezultāti'), x('Results are grouped by section and carry their version.', 'Результаты сгруппированы по разделам и показывают версию.', 'Rezultāti ir grupēti pa sadaļām un norāda versiju.'), start, { open: 'search', query: 'receipt' }),
    'search-empty': page(x('Nothing found', 'Ничего не найдено', 'Nekas nav atrasts'), x('The query stays in the field, with places to start from.', 'Запрос остаётся в поле, рядом — страницы, с которых можно начать.', 'Vaicājums paliek laukā kopā ar lapām, no kurām sākt.'), start, { open: 'search', query: 'zeppelin' }),
    'search-unavailable': page(x('Search is unavailable', 'Поиск недоступен', 'Meklēšana nav pieejama'), x('The index did not load. The docs index lists every page.', 'Индекс не загрузился. В оглавлении документации есть все страницы.', 'Indekss neielādējās. Dokumentācijas satura rādītājā ir visas lapas.'), [go('docs', 'quiet'), go('home')], { open: 'search', broken: true }),
    footer: page(x('The footer', 'Подвал', 'Kājene'), x('Who publishes the site, the source, the license and the legal pages.', 'Кто публикует сайт, исходный код, лицензия и юридические страницы.', 'Kas publicē vietni, pirmkods, licence un juridiskās lapas.'), [go('security', 'quiet'), go('privacy'), go('terms'), go('license'), go('status')]),
    'skip-link': page(x('Skip to content', 'Перейти к содержимому', 'Pāriet uz saturu'), x('The first Tab on any page shows a link that jumps past the header.', 'Первое нажатие Tab на любой странице показывает ссылку, которая пропускает шапку.', 'Pirmais Tab jebkurā lapā parāda saiti, kas pārlec galvenei.'), [{ text: c.skip, href: '#main', kind: 'quiet' }, go('accessibility')], { skip: true }),
  };
  return all[state];
};
