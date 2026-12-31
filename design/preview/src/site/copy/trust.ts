// Security, privacy, terms, license, processors, accessibility, governance, community, support and the abuse report.
// The texts state what the PRD commits the product to. Legal wording is the owner's to check: each text carries its status.
import { noAnswer, trace } from '../../app/copy/common';
import { REPOSITORY, type Locale } from '../../system/shared/fixture';
import type { Draw } from '../figure';
import { PAGES, to } from '../routes';
import { facts, pick, type Block, type Build, type Link, type Listed } from '../spec';

const STATUS = {
  en: { version: 'Text version', draft: 'Draft 1', status: 'Status', notInForce: 'Not in force', effect: 'Takes effect', effectWhen: 'After the publisher is confirmed and the owner has reviewed this text', pendingTitle: 'Pending owner review', pending: 'This text is a draft. It is not a public commitment until the owner has checked it.', source: 'Read the source', repo: 'Open the repository' },
  ru: { version: 'Версия текста', draft: 'Черновик 1', status: 'Статус', notInForce: 'Не действует', effect: 'Вступает в силу', effectWhen: 'После подтверждения издателя и проверки этого текста владельцем', pendingTitle: 'Ожидает проверки владельцем', pending: 'Этот текст — черновик. Он не является публичным обязательством, пока владелец его не проверил.', source: 'Открыть исходный текст', repo: 'Открыть репозиторий' },
  lv: { version: 'Teksta versija', draft: '1. melnraksts', status: 'Statuss', notInForce: 'Nav spēkā', effect: 'Stājas spēkā', effectWhen: 'Kad izdevējs ir apstiprināts un īpašnieks ir pārbaudījis šo tekstu', pendingTitle: 'Gaida īpašnieka pārbaudi', pending: 'Šis teksts ir melnraksts. Tas nav publiska apņemšanās, kamēr īpašnieks to nav pārbaudījis.', source: 'Lasīt pirmtekstu', repo: 'Atvērt repozitoriju' },
};
// Every legal text shows which version it is and that it is not in force: no text takes effect while the publisher is not confirmed.
function standing(locale: Locale, pending: boolean): Block[] {
  const t = pick(locale, STATUS);
  const rows: Block = { kind: 'facts', rows: [[t.version, t.draft], [t.status, { text: t.notInForce, tone: 'open' }], [t.effect, t.effectWhen]] };
  return pending ? [{ kind: 'notice', title: t.pendingTitle, text: t.pending }, rows] : [rows];
}
const repo = (locale: Locale, file = '') => ({ text: pick(locale, STATUS)[file ? 'source' : 'repo'], href: `${REPOSITORY}${file}` });
// The form of GitHub's private vulnerability reporting: the one channel for a secret.
const PRIVATE = `${REPOSITORY}/security/advisories/new`;
const page = (locale: Locale, id: keyof typeof PAGES, text: string) => ({ text, href: to(locale, PAGES[id].pair) });

interface Text {
  title: string;
  lead: string;
  parts: Listed[];
}
const SECURITY: Record<Locale, Text & { privacy: string; report: string; ring: string }> = {
  en: {
    title: 'Security',
    lead: 'Each side holds only what it needs. A receipt can be checked without asking us.',
    privacy: 'Privacy',
    report: 'Report a vulnerability',
    ring: 'One lit ring is all that a service sees.',
    parts: [
      { title: 'Who holds what', rows: [['Owner', 'The global identifier and every connection'], ['Service', 'A local link, a role and a status'], ['PactLatch', 'Checks terms, then signs the outcome'], ['Verifier', 'Checks a receipt offline with trusted keys']] },
      { title: 'What a signature proves', rows: [['Proves', 'Who issued the receipt, and that it is unchanged'], ['Does not prove', 'That a fact is true: the source decides'], ['Old receipts', 'Archived keys still verify them'], ['Never trusted', 'A key that arrives inside the file']] },
      { title: 'Report a vulnerability', lead: 'Privately, through GitHub.', rows: [['Channel', { text: 'The private form on GitHub', href: PRIVATE }], ['Public questions', { text: 'GitHub Issues, no secrets', href: `${REPOSITORY}/issues` }], ['Email', 'Not promised until its reception is verified']] },
    ],
  },
  ru: {
    title: 'Безопасность',
    lead: 'Каждая сторона хранит только нужное ей. Квитанцию можно проверить, не обращаясь к нам.',
    privacy: 'Конфиденциальность',
    report: 'Сообщить об уязвимости',
    ring: 'Сервис видит только одно светящееся кольцо.',
    parts: [
      { title: 'Кто что хранит', rows: [['Владелец', 'Глобальный идентификатор и все подключения'], ['Сервис', 'Локальную связь, роль и статус'], ['PactLatch', 'Проверяет условия и подписывает исход'], ['Проверяющий', 'Проверяет квитанцию офлайн доверенными ключами']] },
      { title: 'Что доказывает подпись', rows: [['Доказывает', 'Кто выдал квитанцию и что она не изменена'], ['Не доказывает', 'Истинность факта: её определяет источник'], ['Старые квитанции', 'Проверяются архивными ключами'], ['Не доверяем', 'Ключу, присланному внутри файла']] },
      { title: 'Сообщить об уязвимости', lead: 'Приватно, через GitHub.', rows: [['Канал', { text: 'Приватная форма на GitHub', href: PRIVATE }], ['Публичные вопросы', { text: 'GitHub Issues, без секретов', href: `${REPOSITORY}/issues` }], ['Почта', 'Не обещана, пока приём не проверен']] },
    ],
  },
  lv: {
    title: 'Drošība',
    lead: 'Katra puse glabā tikai sev vajadzīgo. Kvīti var pārbaudīt, nejautājot mums.',
    privacy: 'Privātums',
    report: 'Ziņot par ievainojamību',
    ring: 'Pakalpojums redz tikai vienu izgaismotu gredzenu.',
    parts: [
      { title: 'Kas ko glabā', rows: [['Īpašnieks', 'Globālo identifikatoru un visus savienojumus'], ['Pakalpojums', 'Vietējo saiti, lomu un statusu'], ['PactLatch', 'Pārbauda nosacījumus un paraksta iznākumu'], ['Pārbaudītājs', 'Pārbauda kvīti bezsaistē ar uzticamām atslēgām']] },
      { title: 'Ko pierāda paraksts', rows: [['Pierāda', 'Kas izdeva kvīti un ka tā nav mainīta'], ['Nepierāda', 'Fakta patiesumu: to nosaka avots'], ['Vecās kvītis', 'Tās pārbauda arhivētās atslēgas'], ['Neuzticamies', 'Atslēgai, kas atnāk pašā failā']] },
      { title: 'Ziņot par ievainojamību', lead: 'Privāti, caur GitHub.', rows: [['Kanāls', { text: 'Privātā veidlapa vietnē GitHub', href: PRIVATE }], ['Publiski jautājumi', { text: 'GitHub Issues, bez noslēpumiem', href: `${REPOSITORY}/issues` }], ['E-pasts', 'Nav solīts, kamēr saņemšana nav pārbaudīta']] },
    ],
  },
};
const text = (all: Record<Locale, Text>, acts: (locale: Locale) => { text: string; href: string }[], legal = true): Build => (state, locale) => {
  const t = all[locale];
  return { title: t.title, lead: t.lead, acts: acts(locale), more: legal ? standing(locale, state.startsWith('pending')) : undefined, sections: t.parts.map((part, n) => facts(`part-${n + 1}`, part)) };
};
// The agent's own seal from the rim inward: the owner's identifier, the link of one service lit, the two others it never learns of, and the agent.
export const security: Draw = (state, locale) => {
  const t = SECURITY[locale];
  const [holds, ...rest] = t.parts;
  return {
    title: t.title,
    lead: t.lead,
    acts: [{ text: t.report, href: PRIVATE, kind: 'primary' }, { ...repo(locale, '/security'), kind: 'quiet' }, page(locale, 'privacy', t.privacy)],
    object: { kind: 'rings', seal: 'agent', rings: ['held', 'on', 'none', 'none', 'held'], said: t.ring, rows: holds.rows },
    more: standing(locale, state.startsWith('pending')),
    sections: rest.map((part, n) => facts(`part-${n + 1}`, part)),
  };
};

const PRIVACY: Record<Locale, Text & { processors: Record<'default' | 'self' | 'cloud', Listed>; link: string }> = {
  en: {
    title: 'Privacy',
    lead: 'What an installation processes, how long it keeps it, and how you remove it.',
    link: 'Subprocessors',
    parts: [
      { title: 'What is processed', rows: [['Passport', 'Owner, publisher, version, instances'], ['Connections', 'A local link, a role and rights for each service'], ['Operations', 'Terms, the decision and its receipt'], ['Never', 'Card data and message bodies']] },
      { title: 'How long it is kept', lead: 'Product defaults. An operator can change them.', rows: [['Temporary exports', '24 hours'], ['Logs', '14 days'], ['Operation details', '90 days'], ['Minimal audit', '365 days']] },
      { title: 'What you control', rows: [['Export', 'Your records, in a file'], ['Deletion', 'On request, with checked cleanup'], ['Analytics', 'Off until you allow it']] },
    ],
    processors: {
      default: { title: 'Processors', lead: 'They depend on the installation.', rows: [['Self-hosted', 'None listed by the project'], ['Managed cloud', 'Listed for that installation'], ['Open directory', 'Only what a publisher makes public']] },
      self: { title: 'Processors', lead: 'A self-hosted install has none of ours.', rows: [['Listed by the project', 'None'], ['Operator', 'You, or whoever runs the install'], ['Data location', 'Where you run it'], ['Telemetry', 'Off by default']] },
      cloud: { title: 'Processors', lead: 'For the managed cloud, each one is named.', rows: [['Hosting and storage', 'Named before launch'], ['Email delivery', 'Named before launch'], ['Changes', 'Announced before they take effect']] },
    },
  },
  ru: {
    title: 'Конфиденциальность',
    lead: 'Что обрабатывает установка, сколько хранит и как это удалить.',
    link: 'Обработчики данных',
    parts: [
      { title: 'Что обрабатывается', rows: [['Паспорт', 'Владелец, издатель, версия, экземпляры'], ['Подключения', 'Локальная связь, роль и права по каждому сервису'], ['Операции', 'Условия, решение и квитанция'], ['Никогда', 'Данные карт и тексты сообщений']] },
      { title: 'Сколько хранится', lead: 'Значения по умолчанию. Оператор может их изменить.', rows: [['Временные экспорты', '24 часа'], ['Логи', '14 дней'], ['Детали операций', '90 дней'], ['Минимальный аудит', '365 дней']] },
      { title: 'Чем управляете вы', rows: [['Экспорт', 'Ваши записи одним файлом'], ['Удаление', 'По запросу, с проверяемой очисткой'], ['Аналитика', 'Выключена, пока вы не разрешите']] },
    ],
    processors: {
      default: { title: 'Обработчики', lead: 'Зависят от установки.', rows: [['Своя установка', 'Проект никого не указывает'], ['Управляемое облако', 'Перечислены для этой установки'], ['Открытый каталог', 'Только то, что издатель сделал публичным']] },
      self: { title: 'Обработчики', lead: 'В своей установке наших обработчиков нет.', rows: [['Указаны проектом', 'Нет'], ['Оператор', 'Вы или тот, кто ведёт установку'], ['Место хранения', 'Там, где вы её запустили'], ['Телеметрия', 'Выключена по умолчанию']] },
      cloud: { title: 'Обработчики', lead: 'Для управляемого облака назван каждый.', rows: [['Хостинг и хранение', 'Будет назван до запуска'], ['Доставка почты', 'Будет названа до запуска'], ['Изменения', 'Объявляются до вступления в силу']] },
    },
  },
  lv: {
    title: 'Privātums',
    lead: 'Ko instalācija apstrādā, cik ilgi glabā un kā to dzēst.',
    link: 'Apstrādātāji',
    parts: [
      { title: 'Kas tiek apstrādāts', rows: [['Pase', 'Īpašnieks, izdevējs, versija, instances'], ['Savienojumi', 'Vietējā saite, loma un tiesības katram pakalpojumam'], ['Operācijas', 'Nosacījumi, lēmums un kvīts'], ['Nekad', 'Karšu dati un ziņu teksti']] },
      { title: 'Cik ilgi glabājas', lead: 'Noklusējuma vērtības. Operators tās var mainīt.', rows: [['Pagaidu eksporti', '24 stundas'], ['Žurnāli', '14 dienas'], ['Operāciju dati', '90 dienas'], ['Minimālais audits', '365 dienas']] },
      { title: 'Ko pārvaldāt jūs', rows: [['Eksports', 'Jūsu ieraksti vienā failā'], ['Dzēšana', 'Pēc pieprasījuma, ar pārbaudāmu tīrīšanu'], ['Analītika', 'Izslēgta, līdz to atļaujat']] },
    ],
    processors: {
      default: { title: 'Apstrādātāji', lead: 'Atkarīgi no instalācijas.', rows: [['Savs serveris', 'Projekts nevienu nenorāda'], ['Pārvaldīts mākonis', 'Uzskaitīti šai instalācijai'], ['Atvērtais katalogs', 'Tikai tas, ko izdevējs publisko']] },
      self: { title: 'Apstrādātāji', lead: 'Savā instalācijā mūsu apstrādātāju nav.', rows: [['Projekta norādīti', 'Nav'], ['Operators', 'Jūs vai tas, kurš uztur instalāciju'], ['Datu atrašanās vieta', 'Tur, kur to darbināt'], ['Telemetrija', 'Pēc noklusējuma izslēgta']] },
      cloud: { title: 'Apstrādātāji', lead: 'Pārvaldītajam mākonim nosaukts katrs.', rows: [['Mitināšana un glabāšana', 'Tiks nosaukts pirms palaišanas'], ['E-pasta piegāde', 'Tiks nosaukta pirms palaišanas'], ['Izmaiņas', 'Paziņo, pirms tās stājas spēkā']] },
    },
  },
};
export const privacy: Build = (state, locale) => {
  const t = PRIVACY[locale];
  const which = state === 'processors-self-host' ? 'self' : state === 'processors-cloud' ? 'cloud' : 'default';
  const parts = which === 'default' ? [...t.parts, t.processors.default] : [t.processors[which], ...t.parts];
  return { title: t.title, lead: t.lead, acts: [{ ...page(locale, 'subprocessors', t.link), kind: 'quiet' }, repo(locale)], more: standing(locale, state.startsWith('pending')), sections: parts.map((part, n) => facts(`part-${n + 1}`, part)) };
};

const TERMS: Record<Locale, Text & { license: string }> = {
  en: {
    title: 'Terms',
    lead: 'What using the site and the software commits you and the project to.',
    license: 'License',
    parts: [
      { title: 'The software', rows: [['License', 'Apache-2.0 for the core'], ['Warranty', 'None, as the license says'], ['Self-hosting', 'Needs no account with us']] },
      { title: 'This site', rows: [['Demonstrations', 'Fictional data, no real orders'], ['Performance figures', 'Shown only with their method and data'], ['Legal texts', 'Each has a version and a status']] },
      { title: 'Your agent', rows: [['Decisions', 'Yours: an agent never approves for you'], ['Access', 'You can stop it at any service'], ['A copy you downloaded', 'Cannot be recalled']] },
    ],
  },
  ru: {
    title: 'Условия',
    lead: 'К чему использование сайта и программы обязывает вас и проект.',
    license: 'Лицензия',
    parts: [
      { title: 'Программа', rows: [['Лицензия', 'Apache-2.0 для ядра'], ['Гарантии', 'Нет, как сказано в лицензии'], ['Своя установка', 'Не требует учётной записи у нас']] },
      { title: 'Этот сайт', rows: [['Демонстрации', 'Вымышленные данные, без реальных заказов'], ['Показатели скорости', 'Только с методикой и данными'], ['Юридические тексты', 'У каждого есть версия и статус']] },
      { title: 'Ваш агент', rows: [['Решения', 'Ваши: агент не одобряет за вас'], ['Доступ', 'Его можно остановить на любом сервисе'], ['Скачанная копия', 'Не может быть отозвана']] },
    ],
  },
  lv: {
    title: 'Noteikumi',
    lead: 'Ko vietnes un programmas lietošana uzliek jums un projektam.',
    license: 'Licence',
    parts: [
      { title: 'Programma', rows: [['Licence', 'Apache-2.0 kodolam'], ['Garantija', 'Nav, kā teikts licencē'], ['Savs serveris', 'Neprasa kontu pie mums']] },
      { title: 'Šī vietne', rows: [['Demonstrācijas', 'Izdomāti dati, bez īstiem pasūtījumiem'], ['Veiktspējas skaitļi', 'Tikai kopā ar metodi un datiem'], ['Juridiskie teksti', 'Katram ir versija un statuss']] },
      { title: 'Jūsu aģents', rows: [['Lēmumi', 'Jūsu: aģents neapstiprina jūsu vietā'], ['Piekļuve', 'To var apturēt jebkurā pakalpojumā'], ['Lejupielādēta kopija', 'Nav atsaucama']] },
    ],
  },
};
export const terms: Build = text(TERMS, (locale) => [{ ...page(locale, 'license', TERMS[locale].license), kind: 'quiet' }, repo(locale)]);

const LICENSE: Record<Locale, Text> = {
  en: {
    title: 'License',
    lead: 'The core is Apache-2.0. CMS packages are distributed separately under GPL-compatible terms.',
    parts: [
      { title: 'What is under which license', rows: [['Core, SDKs, CLI', 'Apache-2.0'], ['WordPress and other CMS packages', 'GPL-compatible, shipped separately'], ['Documentation', 'Stated in the repository'], ['Fonts', 'Onest and Sometype Mono, OFL 1.1']] },
      { title: 'Third-party notices', rows: [['Dependencies', 'Listed in NOTICE with their licenses'], ['Releases', 'Each will ship an SBOM. None is published yet'], ['Trademarks', 'Other names belong to their owners']] },
    ],
  },
  ru: {
    title: 'Лицензия',
    lead: 'Ядро распространяется под Apache-2.0. Пакеты для CMS поставляются отдельно на GPL-совместимых условиях.',
    parts: [
      { title: 'Что под какой лицензией', rows: [['Ядро, SDK, CLI', 'Apache-2.0'], ['Пакеты для WordPress и других CMS', 'GPL-совместимые, поставляются отдельно'], ['Документация', 'Указано в репозитории'], ['Шрифты', 'Onest и Sometype Mono, OFL 1.1']] },
      { title: 'Сторонние уведомления', rows: [['Зависимости', 'Перечислены в NOTICE с лицензиями'], ['Выпуски', 'К каждому будет приложен SBOM. Выпусков пока нет'], ['Товарные знаки', 'Чужие названия принадлежат владельцам']] },
    ],
  },
  lv: {
    title: 'Licence',
    lead: 'Kodols ir ar Apache-2.0 licenci. CMS pakotnes tiek izplatītas atsevišķi ar GPL saderīgiem noteikumiem.',
    parts: [
      { title: 'Kas ar kādu licenci', rows: [['Kodols, SDK, CLI', 'Apache-2.0'], ['WordPress un citu CMS pakotnes', 'Saderīgas ar GPL, piegādā atsevišķi'], ['Dokumentācija', 'Norādīts repozitorijā'], ['Fonti', 'Onest un Sometype Mono, OFL 1.1']] },
      { title: 'Trešo pušu paziņojumi', rows: [['Atkarības', 'Uzskaitītas NOTICE ar licencēm'], ['Laidieni', 'Katram tiks pievienots SBOM. Laidienu vēl nav'], ['Preču zīmes', 'Citi nosaukumi pieder to īpašniekiem']] },
    ],
  },
};
export const license: Build = text(LICENSE, (locale) => [{ ...repo(locale, '/blob/main/LICENSE'), kind: 'quiet' }], false);

const SUBS = {
  en: { title: 'Subprocessors', lead: 'Who else processes data for one installation, for what, and where.', privacy: 'Privacy', list: 'Processors of the demonstration installation', purpose: 'Purpose', processor: 'Processor', territory: 'Territory', rows: [['Hosting and storage', 'harborhost.example', 'European Union'], ['Email delivery', 'mailquay.example', 'European Union'], ['Error monitoring', 'Not used', 'None']], note: 'Example entries. These are not real companies.', hidden: 'Not shown yet', hiddenLead: 'No placeholder details are published.', rowsHidden: [['Processors', 'Named after the owner confirms them'], ['Self-hosted installs', 'None listed by the project'], ['This page', 'Updated before any change takes effect']] as [string, string][] },
  ru: { title: 'Обработчики данных', lead: 'Кто ещё обрабатывает данные одной установки, зачем и где.', privacy: 'Конфиденциальность', list: 'Обработчики демонстрационной установки', purpose: 'Цель', processor: 'Обработчик', territory: 'Территория', rows: [['Хостинг и хранение', 'harborhost.example', 'Европейский союз'], ['Доставка почты', 'mailquay.example', 'Европейский союз'], ['Мониторинг ошибок', 'Не используется', 'Нет']], note: 'Примеры записей. Это не настоящие компании.', hidden: 'Пока не показаны', hiddenLead: 'Реквизиты-заглушки не публикуются.', rowsHidden: [['Обработчики', 'Будут названы после подтверждения владельцем'], ['Свои установки', 'Проект никого не указывает'], ['Эта страница', 'Обновляется до вступления изменений в силу']] as [string, string][] },
  lv: { title: 'Apstrādātāji', lead: 'Kas vēl apstrādā vienas instalācijas datus, kādam nolūkam un kur.', privacy: 'Privātums', list: 'Demonstrācijas instalācijas apstrādātāji', purpose: 'Nolūks', processor: 'Apstrādātājs', territory: 'Teritorija', rows: [['Mitināšana un glabāšana', 'harborhost.example', 'Eiropas Savienība'], ['E-pasta piegāde', 'mailquay.example', 'Eiropas Savienība'], ['Kļūdu uzraudzība', 'Netiek izmantota', 'Nav']], note: 'Piemēra ieraksti. Tie nav īsti uzņēmumi.', hidden: 'Vēl nav parādīti', hiddenLead: 'Aizstājējdati netiek publicēti.', rowsHidden: [['Apstrādātāji', 'Tiks nosaukti pēc īpašnieka apstiprinājuma'], ['Savi serveri', 'Projekts nevienu nenorāda'], ['Šī lapa', 'Tiek atjaunota, pirms izmaiņas stājas spēkā']] as [string, string][] },
};
export const subprocessors: Build = (state, locale) => {
  const t = SUBS[locale];
  const pending = state === 'pending-owner';
  return {
    title: t.title,
    lead: t.lead,
    acts: [{ ...page(locale, 'privacy', t.privacy), kind: 'quiet' }],
    more: standing(locale, pending),
    sections: [
      pending
        ? facts('list', { title: t.hidden, lead: t.hiddenLead, rows: t.rowsHidden })
        : { id: 'list', title: t.processor, blocks: [{ kind: 'text', text: t.note, sim: true }, { kind: 'table', caption: t.list, head: [t.purpose, t.processor, t.territory], rows: t.rows.map(([a, b, c]) => ({ cells: [a, b.includes('.') ? { text: b, code: true } : b, c] })) }] },
    ],
  };
};

const ACCESS: Record<Locale, Text & { report: string }> = {
  en: {
    title: 'Accessibility',
    lead: 'What was checked, by whom, what is known to fail, and how to report a barrier.',
    report: 'Report a barrier',
    parts: [
      { title: 'What was checked', lead: 'The target is WCAG 2.2 AA.', rows: [['By tools', 'Every page, two themes, three languages, five widths'], ['By a person', 'Not yet: keyboard, zoom and screen reader'], ['Contrast', 'Computed for every ink on every paper'], ['Page width', 'Every page, at five widths: one that scrolls sideways fails the check']] },
      { title: 'Known to fail', lead: 'Not checked by a person counts as failing.', rows: [['Keyboard', 'Not checked: the order of focus may be wrong'], ['Zoom, screen reader', 'Not checked'], ['Russian and Latvian', 'Drafts, not checked by a native reader']] },
      { title: 'Built in', rows: [['Keyboard', 'Meant for every action, with a visible focus. Not checked by a person yet'], ['Motion', 'Stops with your system setting'], ['Color', 'Never the only sign of a change'], ['No voice or phone', 'Text is always enough']] },
    ],
  },
  ru: {
    title: 'Доступность',
    lead: 'Что проверено и кем, что точно не работает и как сообщить о барьере.',
    report: 'Сообщить о барьере',
    parts: [
      { title: 'Что проверено', lead: 'Цель — WCAG 2.2 AA.', rows: [['Инструментами', 'Каждая страница, две темы, три языка, пять ширин'], ['Человеком', 'Пока нет: клавиатура, масштаб и экранный диктор'], ['Контраст', 'Вычислен для каждой краски на каждой бумаге'], ['Ширина страницы', 'Каждая страница на пяти ширинах: прокрутка вбок считается ошибкой']] },
      { title: 'Известные недостатки', lead: 'Не проверенное человеком считается недостатком.', rows: [['Клавиатура', 'Не проверена: порядок фокуса может быть неверным'], ['Масштаб, экранный диктор', 'Не проверены'], ['Русский и латышский', 'Черновики, не вычитаны носителем']] },
      { title: 'Заложено в систему', rows: [['Клавиатура', 'Задумана для любого действия, с видимым фокусом. Человеком пока не проверено'], ['Движение', 'Останавливается по настройке системы'], ['Цвет', 'Никогда не единственный признак изменения'], ['Без голоса и телефона', 'Текста всегда достаточно']] },
    ],
  },
  lv: {
    title: 'Piekļūstamība',
    lead: 'Kas pārbaudīts un kas to darīja, kas nedarbojas un kā ziņot par šķērsli.',
    report: 'Ziņot par šķērsli',
    parts: [
      { title: 'Kas pārbaudīts', lead: 'Mērķis ir WCAG 2.2 AA.', rows: [['Ar rīkiem', 'Katra lapa, divi motīvi, trīs valodas, pieci platumi'], ['Cilvēks', 'Vēl ne: tastatūra, tālummaiņa un ekrāna lasītājs'], ['Kontrasts', 'Aprēķināts katrai tintei uz katra papīra'], ['Lapas platums', 'Katra lapa piecos platumos: ritināšana sāniski skaitās kļūda']] },
      { title: 'Zināmie trūkumi', lead: 'Tas, ko cilvēks nav pārbaudījis, skaitās trūkums.', rows: [['Tastatūra', 'Nav pārbaudīta: fokusa secība var būt nepareiza'], ['Tālummaiņa, ekrāna lasītājs', 'Nav pārbaudīti'], ['Krievu un latviešu', 'Melnraksti, nav pārbaudījis dzimtās valodas lasītājs']] },
      { title: 'Iebūvēts sistēmā', rows: [['Tastatūra', 'Paredzēta katrai darbībai, ar redzamu fokusu. Cilvēks to vēl nav pārbaudījis'], ['Kustība', 'Apstājas pēc sistēmas iestatījuma'], ['Krāsa', 'Nekad nav vienīgā izmaiņu pazīme'], ['Bez balss un tālruņa', 'Ar tekstu vienmēr pietiek']] },
    ],
  },
};
export const accessibility: Build = text(ACCESS, (locale) => [{ ...page(locale, 'support', ACCESS[locale].report), kind: 'quiet' }], false);

const GOVERN: Record<Locale, Text> = {
  en: {
    title: 'Governance',
    lead: 'How decisions are made, who owns each module, and how a maintainer is replaced.',
    parts: [
      { title: 'How a decision is made', rows: [['Proposal', 'An issue or a pull request, in public'], ['Review', 'By the owner of the module'], ['Record', 'The decision log in the repository']] },
      { title: 'Who owns what', lead: 'Roles are listed. People are named once they are assigned.', rows: [['Core and protocol', 'Role open'], ['Integrations', 'Role open'], ['Site and docs', 'Role open'], ['Security response', 'Role open']] },
      { title: 'When a maintainer is away', rows: [['Backup', 'Each module will have a second owner. The roles are open today'], ['No answer', 'The backup takes over the review'], ['Handover', 'Written down and rehearsed']] },
    ],
  },
  ru: {
    title: 'Управление проектом',
    lead: 'Как принимаются решения, кто отвечает за модули и как заменяют сопровождающего.',
    parts: [
      { title: 'Как принимается решение', rows: [['Предложение', 'Issue или pull request, публично'], ['Проверка', 'Владельцем модуля'], ['Запись', 'Журнал решений в репозитории']] },
      { title: 'Кто за что отвечает', lead: 'Перечислены роли. Имена появятся после назначения.', rows: [['Ядро и протокол', 'Роль свободна'], ['Интеграции', 'Роль свободна'], ['Сайт и документация', 'Роль свободна'], ['Реакция на уязвимости', 'Роль свободна']] },
      { title: 'Если сопровождающий недоступен', rows: [['Замена', 'У каждого модуля будет второй владелец. Сегодня роли свободны'], ['Нет ответа', 'Проверку берёт на себя замена'], ['Передача', 'Описана и отрепетирована']] },
    ],
  },
  lv: {
    title: 'Pārvaldība',
    lead: 'Kā pieņem lēmumus, kam pieder katrs modulis un kā aizstāj uzturētāju.',
    parts: [
      { title: 'Kā pieņem lēmumu', rows: [['Priekšlikums', 'Issue vai pull request, publiski'], ['Pārbaude', 'To veic moduļa īpašnieks'], ['Ieraksts', 'Lēmumu žurnāls repozitorijā']] },
      { title: 'Kam kas pieder', lead: 'Uzskaitītas lomas. Vārdi parādīsies pēc iecelšanas.', rows: [['Kodols un protokols', 'Loma brīva'], ['Integrācijas', 'Loma brīva'], ['Vietne un dokumentācija', 'Loma brīva'], ['Reaģēšana uz ievainojamībām', 'Loma brīva']] },
      { title: 'Ja uzturētājs nav pieejams', rows: [['Aizvietotājs', 'Katram modulim būs otrs īpašnieks. Šodien lomas ir brīvas'], ['Nav atbildes', 'Pārbaudi pārņem aizvietotājs'], ['Nodošana', 'Aprakstīta un izmēģināta']] },
    ],
  },
};
export const governance: Build = text(GOVERN, (locale) => [{ ...repo(locale, '/blob/main/GOVERNANCE.md'), kind: 'quiet' }], false);

const COMMUNITY: Record<Locale, Text> = {
  en: {
    title: 'Community',
    lead: 'The project is built in the open. Every channel is text.',
    parts: [
      { title: 'Where to talk', rows: [['Questions and ideas', 'GitHub Discussions'], ['Bugs and requests', 'GitHub Issues'], ['Anything secret', 'Only the private form']] },
      { title: 'How to contribute', rows: [['Start', 'CONTRIBUTING in the repository'], ['Conduct', 'The code of conduct applies everywhere'], ['An integration', 'Generate it, test it, submit the report']] },
    ],
  },
  ru: {
    title: 'Сообщество',
    lead: 'Проект разрабатывается открыто. Все каналы — текстовые.',
    parts: [
      { title: 'Где общаться', rows: [['Вопросы и идеи', 'GitHub Discussions'], ['Ошибки и запросы', 'GitHub Issues'], ['Всё секретное', 'Только приватная форма']] },
      { title: 'Как участвовать', rows: [['Начало', 'CONTRIBUTING в репозитории'], ['Поведение', 'Кодекс поведения действует везде'], ['Интеграция', 'Сгенерируйте, проверьте, отправьте отчёт']] },
    ],
  },
  lv: {
    title: 'Kopiena',
    lead: 'Projekts top atklāti. Visi kanāli ir teksta.',
    parts: [
      { title: 'Kur runāt', rows: [['Jautājumi un idejas', 'GitHub Discussions'], ['Kļūdas un pieprasījumi', 'GitHub Issues'], ['Viss slepenais', 'Tikai privātā veidlapa']] },
      { title: 'Kā piedalīties', rows: [['Sākums', 'CONTRIBUTING repozitorijā'], ['Uzvedība', 'Rīcības kodekss ir spēkā visur'], ['Integrācija', 'Ģenerējiet, pārbaudiet, iesniedziet pārskatu']] },
    ],
  },
};
// The words of a channel become its link, in the order of the rows. A row without an address stays text.
const linked = (rows: Listed['rows'], to: (string | undefined)[]): Listed['rows'] => rows.map(([name, value], n) => [name, to[n] && typeof value === 'string' ? { text: value, href: to[n] } : value]);
export const community: Draw = (_, locale) => {
  const t = COMMUNITY[locale];
  const [talk, contribute] = t.parts;
  return {
    title: t.title,
    lead: t.lead,
    acts: [{ ...repo(locale), kind: 'quiet' }],
    object: { kind: 'record', name: REPOSITORY.replace('https://github.com/', ''), code: true, sub: talk.title, rows: linked(talk.rows, [`${REPOSITORY}/discussions`, `${REPOSITORY}/issues`, PRIVATE]) },
    sections: [facts('contribute', contribute)],
  };
};

const SUPPORT = {
  en: { title: 'Support', lead: 'Every channel is text. No call is ever required.', open: 'Open a case', abuse: 'Report abuse', channels: { title: 'Which channel for what', rows: [['A private problem', 'A support case, with a number'], ['A public question', 'GitHub Discussions'], ['A bug', 'GitHub Issues'], ['A vulnerability', 'The private security report']] as [string, string][] }, case: { title: 'What a case gives you', rows: [['A number', 'At once'], ['An owner', 'And when the next reply is due'], ['Diagnostics', 'Only what you release, with an end date'], ['Reopening', 'In writing, same number']] as [string, string][] }, unverified: { title: 'Not promised yet', lead: 'A channel is listed only after its reception is verified.', rows: [['Support email', 'Reception not verified'], ['Response times', 'Internal targets, not a public promise'], ['Phone', 'Not offered']] as [string, string][] } },
  ru: { title: 'Поддержка', lead: 'Все каналы текстовые. Звонок никогда не обязателен.', open: 'Открыть обращение', abuse: 'Сообщить о нарушении', channels: { title: 'Какой канал для чего', rows: [['Частная проблема', 'Обращение в поддержку, с номером'], ['Публичный вопрос', 'GitHub Discussions'], ['Ошибка', 'GitHub Issues'], ['Уязвимость', 'Приватное сообщение о безопасности']] as [string, string][] }, case: { title: 'Что даёт обращение', rows: [['Номер', 'Сразу'], ['Ответственного', 'И срок следующего ответа'], ['Диагностику', 'Только то, что вы открыли, с датой окончания'], ['Возобновление', 'Письменно, тот же номер']] as [string, string][] }, unverified: { title: 'Пока не обещано', lead: 'Канал указывается только после проверки приёма.', rows: [['Почта поддержки', 'Приём не проверен'], ['Сроки ответа', 'Внутренние цели, не публичное обещание'], ['Телефон', 'Не предлагается']] as [string, string][] } },
  lv: { title: 'Atbalsts', lead: 'Visi kanāli ir teksta. Zvans nekad nav obligāts.', open: 'Atvērt pieteikumu', abuse: 'Ziņot par pārkāpumu', channels: { title: 'Kurš kanāls kam', rows: [['Privāta problēma', 'Atbalsta pieteikums ar numuru'], ['Publisks jautājums', 'GitHub Discussions'], ['Kļūda', 'GitHub Issues'], ['Ievainojamība', 'Privātais drošības ziņojums']] as [string, string][] }, case: { title: 'Ko dod pieteikums', rows: [['Numuru', 'Uzreiz'], ['Atbildīgo', 'Un nākamās atbildes termiņu'], ['Diagnostiku', 'Tikai to, ko atļaujat, ar beigu datumu'], ['Atsākšanu', 'Rakstiski, tas pats numurs']] as [string, string][] }, unverified: { title: 'Vēl nav solīts', lead: 'Kanālu norāda tikai pēc saņemšanas pārbaudes.', rows: [['Atbalsta e-pasts', 'Saņemšana nav pārbaudīta'], ['Atbildes laiki', 'Iekšēji mērķi, nevis publisks solījums'], ['Tālrunis', 'Netiek piedāvāts']] as [string, string][] } },
};
export const support: Draw = (state, locale) => {
  const t = SUPPORT[locale];
  // A contact that is not verified cannot open a case: that state keeps only the public channels.
  const open: Link[] = state === 'unverified-contact' ? [] : [{ text: t.open, href: to(locale, 'D06-SUPPORT-CASE/compose'), kind: 'primary' }];
  const targets = [open[0]?.href, `${REPOSITORY}/discussions`, `${REPOSITORY}/issues`, to(locale, PAGES.security.pair)];
  return { title: t.title, lead: t.lead, acts: [...open, { text: t.abuse, href: to(locale, 'D02-REPORT-ABUSE/form'), kind: 'quiet' }, repo(locale)], object: { kind: 'index', said: t.channels.title, rows: linked(t.channels.rows, targets) }, sections: [state === 'unverified-contact' ? facts('unverified', t.unverified) : facts('case', t.case)] };
};

const ABUSE = {
  en: { title: 'Report abuse', demo: 'Demonstration. The form can also end like this:', demoWrong: 'Two answers to correct', demoSilent: 'No answer came', lead: 'A taken name, a lost domain, a false connection or mass requests. In writing.', support: 'Support', form: 'What happened', kind: 'What it is about', kinds: ['A name was taken', 'A domain was lost', 'A false connection', 'Mass requests'], subject: 'Which agent, publisher or domain', details: 'What you saw', detailsHint: 'Leave out passwords, tokens and card numbers.', contact: 'Where to answer you', send: 'Send the report', wrong: 'The report was not sent', wrongText: 'Two answers need a correction. The rest is kept.', noDetails: 'Say what you saw, in a sentence or more.', noAddress: 'Write a full address, such as name@example.com.', sample: 'An agent of another publisher uses our name.', trace: 'Trace ID', note: 'Demonstration: nothing is sent.', sentNote: 'Demonstration: nothing was sent and the number is an example. The terms are targets, not promises.', sentTitle: 'Report registered', sentLead: 'Your report has a number. Nothing else is needed from you now.', sent: { title: 'What happens next', rows: [['Number', { text: 'AB-2026-0042', code: true }], ['Registered', '29 Dec 2026, 14:12 EET'], ['First assessment', 'Target: one working day'], ['Decision, or why it is late', 'Target: five working days']] as [string, string | { text: string; code: boolean }][] }, another: 'Send another report' },
  ru: { title: 'Сообщить о нарушении', demo: 'Демонстрация. Форма может закончиться и так:', demoWrong: 'Два ответа с ошибкой', demoSilent: 'Ответ не пришёл', lead: 'Присвоенное имя, утраченный домен, ложная связь или массовые заявки. Письменно.', support: 'Поддержка', form: 'Что произошло', kind: 'О чём сообщение', kinds: ['Присвоено имя', 'Утрачен домен', 'Ложная связь', 'Массовые заявки'], subject: 'Какой агент, издатель или домен', details: 'Что вы увидели', detailsHint: 'Не указывайте пароли, токены и номера карт.', contact: 'Куда вам ответить', send: 'Отправить сообщение', wrong: 'Сообщение не отправлено', wrongText: 'Два ответа нужно исправить. Остальное сохранено.', noDetails: 'Напишите, что вы увидели, хотя бы одним предложением.', noAddress: 'Укажите полный адрес, например name@example.com.', sample: 'Агент другого издателя использует наше имя.', trace: 'Идентификатор трассы', note: 'Демонстрация: ничего не отправляется.', sentNote: 'Демонстрация: ничего не отправлено, номер — пример. Сроки — цели, а не обещания.', sentTitle: 'Сообщение зарегистрировано', sentLead: 'У сообщения есть номер. Больше от вас сейчас ничего не нужно.', sent: { title: 'Что дальше', rows: [['Номер', { text: 'AB-2026-0042', code: true }], ['Зарегистрировано', '29 декабря 2026, 14:12 EET'], ['Первичная оценка', 'Цель: один рабочий день'], ['Решение или причина задержки', 'Цель: пять рабочих дней']] as [string, string | { text: string; code: boolean }][] }, another: 'Отправить ещё одно' },
  lv: { title: 'Ziņot par pārkāpumu', demo: 'Demonstrācija. Veidlapa var beigties arī tā:', demoWrong: 'Divas atbildes ar kļūdu', demoSilent: 'Atbilde nepienāca', lead: 'Piesavināts vārds, zaudēts domēns, viltus savienojums vai masveida pieteikumi. Rakstiski.', support: 'Atbalsts', form: 'Kas notika', kind: 'Par ko ir ziņojums', kinds: ['Piesavināts vārds', 'Zaudēts domēns', 'Viltus savienojums', 'Masveida pieteikumi'], subject: 'Kurš aģents, izdevējs vai domēns', details: 'Ko jūs redzējāt', detailsHint: 'Nenorādiet paroles, pilnvaras un karšu numurus.', contact: 'Kur jums atbildēt', send: 'Nosūtīt ziņojumu', wrong: 'Ziņojums nav nosūtīts', wrongText: 'Divas atbildes jāizlabo. Pārējais ir saglabāts.', noDetails: 'Uzrakstiet, ko redzējāt, vismaz vienā teikumā.', noAddress: 'Norādiet pilnu adresi, piemēram, name@example.com.', sample: 'Cita izdevēja aģents lieto mūsu vārdu.', trace: 'Trases ID', note: 'Demonstrācija: nekas netiek nosūtīts.', sentNote: 'Demonstrācija: nekas nav nosūtīts, un numurs ir piemērs. Termiņi ir mērķi, nevis solījumi.', sentTitle: 'Ziņojums reģistrēts', sentLead: 'Ziņojumam ir numurs. Šobrīd no jums nekas vairāk nav vajadzīgs.', sent: { title: 'Kas notiks tālāk', rows: [['Numurs', { text: 'AB-2026-0042', code: true }], ['Reģistrēts', '2026. gada 29. decembrī, 14:12 EET'], ['Pirmais novērtējums', 'Mērķis: viena darba diena'], ['Lēmums vai kavēšanās iemesls', 'Mērķis: piecas darba dienas']] as [string, string | { text: string; code: boolean }][] }, another: 'Nosūtīt vēl vienu' },
};
export const abuse: Build = (state, locale) => {
  const t = ABUSE[locale];
  const back = { ...page(locale, 'support', t.support), kind: 'quiet' as const };
  if (state === 'sent') return { title: t.sentTitle, lead: t.sentLead, acts: [{ text: t.another, href: to(locale, 'D02-REPORT-ABUSE/form'), kind: 'quiet' }, page(locale, 'support', t.support)], more: [{ kind: 'text', text: t.sentNote, sim: true }], sections: [facts('next', t.sent)] };
  // field-error: two answers are missing. not-sent: the report got no answer, so nothing is said about its fate.
  const wrong = state === 'field-error';
  const kept = wrong || state === 'not-sent';
  const silent = noAnswer(locale);
  return {
    title: t.title,
    lead: t.lead,
    acts: [back],
    more: wrong
      ? [{ kind: 'notice', alert: true, title: t.wrong, text: t.wrongText }]
      : kept
        ? [{ kind: 'notice', alert: true, title: silent.title, text: silent.text }, { kind: 'facts', rows: [[t.trace, { text: trace('D02-REPORT-ABUSE/not-sent'), code: true }]] }]
        : undefined,
    sections: [
      {
        id: 'form',
        title: t.form,
        blocks: [
          {
            kind: 'form',
            action: to(locale, 'D02-REPORT-ABUSE/sent'),
            submit: t.send,
            note: t.note,
            fields: [
              { name: 'kind', label: t.kind, options: t.kinds.map((kind, n) => [String(n + 1), kind] as [string, string]) },
              { name: 'subject', label: t.subject, required: true, value: kept ? 'fernhill.example' : undefined },
              { name: 'details', label: t.details, area: true, hint: t.detailsHint, required: true, value: state === 'not-sent' ? t.sample : undefined, error: wrong ? t.noDetails : undefined },
              { name: 'contact', label: t.contact, type: 'email', required: true, value: kept ? (wrong ? 'alex' : 'alex@fernhill.example') : undefined, error: wrong ? t.noAddress : undefined },
            ],
          },
          // What the page answers without a server: the two other outcomes of the form.
          ...(state === 'form'
            ? ([
                { kind: 'text', sim: true, text: t.demo },
                { kind: 'acts', links: [{ text: t.demoWrong, href: to(locale, 'D02-REPORT-ABUSE/field-error') }, { text: t.demoSilent, href: to(locale, 'D02-REPORT-ABUSE/not-sent') }] },
              ] satisfies Block[])
            : []),
        ],
      },
    ],
  };
};
