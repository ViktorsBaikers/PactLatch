// The words every work screen shares: the frame, the standard states, the marks of a demonstration. All people, services and dates are fictional.
import type { Locale } from '../../system/shared/fixture';
import { say3 } from '../../site/spec';

export const LANGUAGES: Record<Locale, string> = { en: 'English', ru: 'Русский', lv: 'Latviešu' };

// The synthetic people, services and moments of the work screens. The agent, its instances and its three services come from system/shared/fixture.ts.
export const PEOPLE = { owner: 'Alex Morgan', curator: 'Mara Lind', receiver: 'Noor Haddad', admin: 'Idris Vale' };
export const ORG = { name: 'Fernhill Labs', slug: 'fernhill', domain: 'fernhill.example' };
// A trace names one request, so every page has its own: eight hex digits computed from the pair it stands on.
export function trace(pair: string): string {
  let h = 2166136261;
  for (let i = 0; i < pair.length; i += 1) h = Math.imul(h ^ pair.charCodeAt(i), 16777619);
  return `trc_${(h >>> 0).toString(16).padStart(8, '0')}`;
}
// A form that was sent and got no answer. Silence proves nothing: it is neither a refusal nor a success, and a repeat is safe because it carries the same key.
export const noAnswer = (locale: Locale) => {
  const x = say3(locale);
  return {
    title: x('No answer came', 'Ответа не было', 'Atbildes nebija'),
    text: x(
      'It is not known whether PactLatch received this. What you entered is kept. Send it again: the same request is never carried out twice.',
      'Неизвестно, получил ли это PactLatch. Введённое сохранено. Отправьте ещё раз: один и тот же запрос дважды не выполняется.',
      'Nav zināms, vai PactLatch to saņēma. Ievadītais ir saglabāts. Nosūtiet vēlreiz: viens un tas pats pieprasījums divreiz netiek izpildīts.',
    ),
  };
};
// The house file button: the browser's own control speaks the browser's language, not the page's.
export const file = (locale: Locale) => {
  const x = say3(locale);
  return { choose: x('Choose a file', 'Выбрать файл', 'Izvēlēties failu'), none: x('No file chosen', 'Файл не выбран', 'Fails nav izvēlēts') };
};
// The words of a list longer than its page: the jump to a page by its number, and the button that sends a filter to the whole list.
export const lists = (locale: Locale) => {
  const x = say3(locale);
  return {
    page: x('Page', 'Страница', 'Lapa'),
    of: x('of', 'из', 'no'),
    go: x('Go to page', 'Перейти к странице', 'Pāriet uz lapu'),
    apply: x('Apply filters', 'Применить фильтры', 'Lietot filtrus'),
  };
};
export const when = (locale: Locale) => {
  const x = say3(locale);
  return {
    now: x('29 Dec 2026, 14:10 EET', '29 декабря 2026, 14:10 EET', '2026. gada 29. decembrī, 14:10 EET'),
    earlier: x('29 Dec 2026, 13:23 EET', '29 декабря 2026, 13:23 EET', '2026. gada 29. decembrī, 13:23 EET'),
    yesterday: x('28 Dec 2026, 09:40 EET', '28 декабря 2026, 09:40 EET', '2026. gada 28. decembrī, 09:40 EET'),
    registered: x('3 Nov 2026', '3 ноября 2026', '2026. gada 3. novembrī'),
    until: x('5 Jan 2027, 14:10 EET', '5 января 2027, 14:10 EET', '2027. gada 5. janvārī, 14:10 EET'),
  };
};

export const frame = (locale: Locale) => {
  const x = say3(locale);
  return {
    brand: 'PactLatch',
    skip: x('Skip to content', 'Перейти к содержимому', 'Pāriet uz saturu'),
    nav: x('Workspace', 'Кабинет', 'Kabinets'),
    account: x('Account', 'Учётная запись', 'Konts'),
    items: {
      home: x('Home', 'Главная', 'Sākums'),
      agents: x('Agents', 'Агенты', 'Aģenti'),
      connections: x('Connections', 'Подключения', 'Savienojumi'),
      access: x('Access', 'Доступ', 'Piekļuve'),
      history: x('History', 'История', 'Vēsture'),
      publishers: x('Publishers', 'Издатели', 'Izdevēji'),
      devices: x('Devices', 'Устройства', 'Ierīces'),
      settings: x('Settings', 'Настройки', 'Iestatījumi'),
      trust: x('Trust', 'Доверие', 'Uzticamība'),
      admission: x('Admission rules', 'Правила допуска', 'Uzņemšanas noteikumi'),
      orgAgents: x('Service agents', 'Служебные агенты', 'Dienesta aģenti'),
      issuers: x('Issuers', 'Эмитенты', 'Emitenti'),
      directory: x('Company directory', 'Каталог компании', 'Uzņēmuma katalogs'),
      moderation: x('Moderation', 'Модерация', 'Moderācija'),
      services: x('Services', 'Сервисы', 'Pakalpojumi'),
      actions: x('Actions', 'Действия', 'Darbības'),
      apps: x('Agent applications', 'Приложения агентов', 'Aģentu lietotnes'),
      recipients: x('Event recipients', 'Получатели событий', 'Notikumu saņēmēji'),
      credentials: x('Credentials', 'Учётные данные', 'Akreditācijas dati'),
      policies: x('Policies', 'Политики', 'Politikas'),
      quotas: x('Quotas', 'Квоты', 'Kvotas'),
      notify: x('Notifications', 'Уведомления', 'Paziņojumi'),
      queue: x('Queue', 'Очередь', 'Rinda'),
      revocations: x('Revocations', 'Отзыв доступа', 'Atsaukumi'),
      disputes: x('Disputes', 'Споры', 'Strīdi'),
      monitor: x('Monitoring', 'Мониторинг', 'Uzraudzība'),
      controls: x('Write controls', 'Управление записью', 'Rakstīšanas vadība'),
      recovery: x('Recovery', 'Восстановление', 'Atkopšana'),
      exports: x('Exports', 'Выгрузки', 'Eksporti'),
      members: x('Members', 'Участники', 'Dalībnieki'),
      roles: x('Roles', 'Роли', 'Lomas'),
      keys: x('Signing keys', 'Ключи подписи', 'Parakstīšanas atslēgas'),
      audit: x('Audit log', 'Журнал аудита', 'Audita žurnāls'),
      retention: x('Retention', 'Хранение и удаление', 'Glabāšana un dzēšana'),
      supportAccess: x('Support access', 'Доступ поддержки', 'Atbalsta piekļuve'),
      transfer: x('Configuration transfer', 'Перенос конфигурации', 'Konfigurācijas pārnešana'),
      production: x('Production', 'Рабочая среда', 'Darba vide'),
      environment: x('Environment', 'Среда', 'Vide'),
      cost: x('Cost', 'Стоимость', 'Izmaksas'),
      orgs: x('Organizations', 'Организации', 'Organizācijas'),
      abuse: x('Abuse reports', 'Жалобы на злоупотребления', 'Sūdzības par ļaunprātību'),
      support: x('Support', 'Поддержка', 'Atbalsts'),
    },
    groups: { build: x('Integration', 'Интеграция', 'Integrācija'), rules: x('Rules', 'Правила', 'Noteikumi'), operate: x('Operations', 'Операции', 'Operācijas'), org: x('Organization', 'Организация', 'Organizācija') },
    orgNav: x('Organization console', 'Консоль организации', 'Organizācijas konsole'),
    platformNav: x('Installation', 'Установка', 'Instalācija'),
    install: x('Installation', 'Установка', 'Instalācija'),
    platform: { cloud: x('Managed cloud', 'Управляемое облако', 'Pārvaldīts mākonis'), self: x('Self-hosted', 'Своя установка', 'Pašu instalācija') },
    menu: x('Sections', 'Разделы', 'Sadaļas'),
    path: x('You are here', 'Вы здесь', 'Jūs esat šeit'),
    personal: x('Personal', 'Личный кабинет', 'Personīgais'),
    org: x('Organization', 'Организация', 'Organizācija'),
    orgs: x('All workspaces', 'Все кабинеты', 'Visi kabineti'),
    env: { test: x('Test', 'Тест', 'Tests'), live: x('Live', 'Рабочая', 'Darba') },
    envLabel: x('Environment', 'Среда', 'Vide'),
    signedIn: x('Signed in as', 'Вы вошли как', 'Pierakstījies kā'),
    signOut: x('Sign out', 'Выйти', 'Izrakstīties'),
    language: x('Language', 'Язык', 'Valoda'),
    theme: x('Theme', 'Тема', 'Motīvs'),
    themes: { light: x('Light', 'Светлая', 'Gaišs'), dark: x('Dark', 'Тёмная', 'Tumšs') },
    perAgent: x('per agent', 'у каждого агента своя', 'katram aģentam sava'),
    hostMenu: x("The site's own menu, shown for place only", 'Меню самого сайта, показано только для ориентира', 'Pašas vietnes izvēlne, rādīta tikai vietas dēļ'),
    legal: x('Design prototype with fictional names.', 'Дизайн-прототип с вымышленными именами.', 'Dizaina prototips ar izdomātiem vārdiem.'),
    foot: { privacy: x('Privacy', 'Конфиденциальность', 'Privātums'), terms: x('Terms', 'Условия', 'Noteikumi'), support: x('Support', 'Поддержка', 'Atbalsts'), status: x('Status', 'Состояние', 'Statuss') },
    returns: x('You came from', 'Вы пришли из сервиса', 'Jūs atnācāt no'),
    goes: x('Next step at', 'Следующий шаг в сервисе', 'Nākamais solis pakalpojumā'),
    next: x('Simulation. What the system does next:', 'Симуляция. Что система делает дальше:', 'Simulācija. Ko sistēma dara tālāk:'),
    hostAdmin: x("This page belongs to the site's own admin. Only the marked part is PactLatch.", 'Эта страница — часть панели управления самого сайта. PactLatch — только отмеченная часть.', 'Šī lapa ir pašas vietnes administrācijas daļa. PactLatch ir tikai atzīmētā daļa.'),
    host: x('This page belongs to the service. Only the marked part is PactLatch.', 'Эта страница принадлежит сервису. PactLatch — только отмеченная часть.', 'Šī lapa pieder pakalpojumam. PactLatch ir tikai atzīmētā daļa.'),
  };
};

// The words of the channels that have no screen, and of the page that shows one of their messages.
export const channel = (locale: Locale) => {
  const x = say3(locale);
  return {
    names: {
      email: x('Email', 'Письмо', 'E-pasts'),
      print: x('Printed document', 'Печатный документ', 'Drukāts dokuments'),
      cli: x('Terminal', 'Терминал', 'Terminālis'),
      agent: x('Agent message', 'Сообщение агента', 'Aģenta ziņa'),
    },
    notes: {
      email: x('A message as a mail program shows it. Both renderings carry the same words in the same order.', 'Письмо так, как его показывает почтовая программа. В обоих вариантах те же слова в том же порядке.', 'Vēstule tā, kā to rāda pasta programma. Abos veidos ir tie paši vārdi tajā pašā secībā.'),
      print: x('A page as it leaves the printer, in the day inks.', 'Страница так, как она выходит из принтера, в дневных красках.', 'Lapa tā, kā tā iznāk no printera, dienas krāsās.'),
      cli: x('The output of one command. State is carried by words; color only repeats them.', 'Вывод одной команды. Состояние передают слова, цвет их только повторяет.', 'Vienas komandas izvade. Stāvokli pasaka vārdi, krāsa tos tikai atkārto.'),
      agent: x('Plain text an agent shows to a person. There is no ring and no color: the words carry the state.', 'Простой текст, который агент показывает человеку. Нет ни кольца, ни цвета: состояние передают слова.', 'Vienkāršs teksts, ko aģents rāda cilvēkam. Nav ne gredzena, ne krāsas: stāvokli pasaka vārdi.'),
    },
    views: x('Show as', 'Показать как', 'Rādīt kā'),
    html: 'HTML',
    text: x('Plain text', 'Простой текст', 'Vienkāršs teksts'),
    columns: x('columns', 'колонок', 'kolonnas'),
    color: x('color', 'цвет', 'krāsa'),
    noColor: x('no color', 'без цвета', 'bez krāsas'),
    from: x('From', 'От', 'No'),
    to: x('To', 'Кому', 'Kam'),
    subject: x('Subject', 'Тема', 'Temats'),
    preheader: x('Preview line', 'Строка предпросмотра', 'Priekšskatījuma rinda'),
    orOpen: x('Or open:', 'Или откройте:', 'Vai atveriet:'),
    exit: x('Exit code', 'Код выхода', 'Izejas kods'),
    page: x('Page', 'Страница', 'Lapa'),
    of: x('of', 'из', 'no'),
  };
};

// The standard states, said once for every screen. {noun} and {part} come from the screen's entry.
export const standard = (locale: Locale) => {
  const x = say3(locale);
  return {
    loading: x('Loading {noun}.', 'Загружаем: {noun}.', 'Ielādē: {noun}.'),
    partial: {
      title: x('Part of this page did not load', 'Часть страницы не загрузилась', 'Daļa lapas netika ielādēta'),
      missing: x('Did not load', 'Не загружено', 'Nav ielādēts'),
      off: x('Load the missing part first', 'Сначала загрузите недостающее', 'Vispirms ielādējiet trūkstošo'),
      text: x('Did not load: {part}. The place is marked; the rest of this page is current.', 'Не загрузилось: {part}. Место отмечено; остальное на странице актуально.', 'Netika ielādēts: {part}. Vieta ir atzīmēta; pārējais šajā lapā ir aktuāls.'),
    },
    stale: {
      title: x('This is 47 minutes old', 'Этим данным 47 минут', 'Šie dati ir 47 minūtes veci'),
      text: x('The limit is 15 minutes. Refresh before you change anything.', 'Предел — 15 минут. Обновите страницу, прежде чем что-то менять.', 'Robeža ir 15 minūtes. Atsvaidziniet, pirms kaut ko maināt.'),
      // A page with nothing to change on it.
      read: x('The limit is 15 minutes. Refresh to see how it stands now.', 'Предел — 15 минут. Обновите страницу, чтобы увидеть, как обстоит дело сейчас.', 'Robeža ir 15 minūtes. Atsvaidziniet, lai redzētu, kā ir tagad.'),
      off: x('Refresh first', 'Сначала обновите', 'Vispirms atsvaidziniet'),
    },
    forbidden: {
      title: x('Not available', 'Недоступно', 'Nav pieejams'),
      lead: x('This page does not exist, or you have no access to it. Nothing more is shown.', 'Такой страницы нет, либо у вас нет к ней доступа. Больше ничего не показано.', 'Šādas lapas nav, vai jums nav tai piekļuves. Vairāk nekas netiek rādīts.'),
      // Whom to ask, by the frame the page stands in. No name is given: the page does not say whether the object exists.
      ask: x('Whom to ask', 'К кому обратиться', 'Kam jautāt'),
      who: {
        personal: x('Support, if this address should open', 'В поддержку, если адрес должен открываться', 'Atbalstam, ja šai adresei jāatveras'),
        gate: x('Whoever gave you this link', 'К тому, кто дал вам эту ссылку', 'Tam, kurš jums deva šo saiti'),
        org: x('An owner or an administrator of your organization', 'К владельцу или администратору вашей организации', 'Savas organizācijas īpašniekam vai administratoram'),
        platform: x('The duty lead of this installation', 'К дежурному руководителю этой установки', 'Šīs instalācijas dežūras vadītājam'),
        host: x('An administrator of this site', 'К администратору этого сайта', 'Šīs vietnes administratoram'),
      },
      address: x('Address', 'Адрес', 'Adrese'),
      asked: x('Asked', 'Запрошено', 'Pieprasīts'),
    },
    error: {
      title: x('The request failed', 'Запрос не выполнен', 'Pieprasījums neizdevās'),
      text: x('This page did not load. Loading it changes nothing.', 'Страница не загрузилась. Загрузка ничего не меняет.', 'Šī lapa netika ielādēta. Ielāde neko nemaina.'),
      asked: x('Asked for', 'Запрошено', 'Pieprasīts'),
      load: x('To load {noun}', 'Загрузить: {noun}', 'Ielādēt: {noun}'),
      reason: x('Reason', 'Причина', 'Iemesls'),
      timeout: x('No answer in 10 seconds', 'Нет ответа за 10 секунд', 'Nav atbildes 10 sekunžu laikā'),
      trace: x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'),
      changed: x('Changed', 'Изменено', 'Mainīts'),
      nothing: x('Nothing', 'Ничего', 'Nekas'),
    },
    offline: {
      title: x('No connection', 'Нет соединения', 'Nav savienojuma'),
      text: x('This is the copy loaded before the connection was lost. It is not current, and nothing is sent until the connection returns.', 'Это копия, загруженная до потери соединения. Она уже не актуальна, и ничего не отправляется, пока соединение не вернётся.', 'Šī ir kopija, kas ielādēta pirms savienojuma zuduma. Tā vairs nav aktuāla, un nekas netiek sūtīts, līdz savienojums atgriežas.'),
      off: x('No connection', 'Нет соединения', 'Nav savienojuma'),
    },
    reopen: {
      title: x('Opened again', 'Открыто снова', 'Atvērts atkārtoti'),
      text: x('This is the saved state of this page. Nothing was lost and nothing was sent twice.', 'Это сохранённое состояние страницы. Ничего не потеряно, и ничего не отправлено дважды.', 'Šis ir lapas saglabātais stāvoklis. Nekas nav zaudēts, un nekas nav nosūtīts divreiz.'),
    },
    // Default labels for the actions the inventory gives a standard state.
    acts: {
      retry: x('Retry', 'Повторить', 'Mēģināt vēlreiz'),
      'retry-part': x('Retry this part', 'Повторить эту часть', 'Atkārtot šo daļu'),
      'try-again': x('Try again', 'Попробовать снова', 'Mēģināt vēlreiz'),
      refresh: x('Refresh', 'Обновить', 'Atsvaidzināt'),
      back: x('Back', 'Назад', 'Atpakaļ'),
      status: x('Service status', 'Состояние сервиса', 'Pakalpojuma statuss'),
      continue: x('Continue', 'Продолжить', 'Turpināt'),
    } as Record<string, string>,
  };
};
