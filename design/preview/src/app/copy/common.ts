// The words every work screen shares: the frame, the standard states, the marks of a demonstration. All people, services and dates are fictional.
import type { Locale } from '../../system/shared/fixture';
import { say3 } from '../../site/spec';

export const LANGUAGES: Record<Locale, string> = { en: 'English', ru: 'Русский', lv: 'Latviešu' };

// The synthetic people, services and moments of the work screens. The agent, its instances and its three services come from system/shared/fixture.ts.
export const PEOPLE = { owner: 'Alex Morgan', curator: 'Mara Lind', receiver: 'Noor Haddad', admin: 'Idris Vale' };
export const ORG = { name: 'Fernhill Labs', slug: 'fernhill', domain: 'fernhill.example' };
export const TRACE = 'trc_7f3a91c2';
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
    nav: x('Cabinet', 'Кабинет', 'Kabinets'),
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
      services: x('Services', 'Сервисы', 'Pakalpojumi'),
      actions: x('Actions', 'Действия', 'Darbības'),
      apps: x('Agent applications', 'Приложения агентов', 'Aģentu lietotnes'),
      recipients: x('Event recipients', 'Получатели событий', 'Notikumu saņēmēji'),
      credentials: x('Credentials', 'Учётные данные', 'Akreditācijas dati'),
      policies: x('Policies', 'Политики', 'Politikas'),
      quotas: x('Quotas', 'Квоты', 'Kvotas'),
      notify: x('Notifications', 'Уведомления', 'Paziņojumi'),
      queue: x('Queue', 'Очередь', 'Rinda'),
      revocations: x('Revocations', 'Отзывы доступа', 'Atsaukumi'),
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
    orgs: x('All organizations', 'Все организации', 'Visas organizācijas'),
    env: { test: x('Test', 'Тест', 'Tests'), live: x('Live', 'Рабочая', 'Darba') },
    envLabel: x('Environment', 'Среда', 'Vide'),
    signedIn: x('Signed in as', 'Вы вошли как', 'Pierakstījies kā'),
    signOut: x('Sign out', 'Выйти', 'Izrakstīties'),
    language: x('Language', 'Язык', 'Valoda'),
    theme: x('Dark', 'Тёмная', 'Tumšs'),
    themeLabel: x('Dark theme', 'Тёмная тема', 'Tumšs motīvs'),
    legal: x('Design prototype with fictional names.', 'Дизайн-прототип с вымышленными именами.', 'Dizaina prototips ar izdomātiem vārdiem.'),
    foot: { privacy: x('Privacy', 'Конфиденциальность', 'Privātums'), terms: x('Terms', 'Условия', 'Noteikumi'), support: x('Support', 'Поддержка', 'Atbalsts'), status: x('Status', 'Состояние', 'Statuss') },
    returns: x('You came from', 'Вы пришли из сервиса', 'Jūs atnācāt no'),
    goes: x('Next step at', 'Следующий шаг в сервисе', 'Nākamais solis pakalpojumā'),
    next: x('Simulation. What the system does next:', 'Симуляция. Что система делает дальше:', 'Simulācija. Ko sistēma dara tālāk:'),
    hostAdmin: x("This page belongs to the site's own admin, whose menus are not drawn. Only the marked part is PactLatch.", 'Эта страница — часть админки самого сайта, её меню не нарисованы. PactLatch — только отмеченная часть.', 'Šī lapa ir pašas vietnes administrācijas daļa, tās izvēlnes nav zīmētas. PactLatch ir tikai atzīmētā daļa.'),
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
      cli: x('The output of one command. State is carried by words; colour only repeats them.', 'Вывод одной команды. Состояние передают слова, цвет их только повторяет.', 'Vienas komandas izvade. Stāvokli pasaka vārdi, krāsa tos tikai atkārto.'),
      agent: x('Plain text an agent shows to a person. There is no ring and no colour: the words carry the state.', 'Простой текст, который агент показывает человеку. Нет ни кольца, ни цвета: состояние передают слова.', 'Vienkāršs teksts, ko aģents rāda cilvēkam. Nav ne gredzena, ne krāsas: stāvokli pasaka vārdi.'),
    },
    views: x('Show as', 'Показать как', 'Rādīt kā'),
    html: 'HTML',
    text: x('Plain text', 'Простой текст', 'Vienkāršs teksts'),
    columns: x('columns', 'колонок', 'kolonnas'),
    color: x('colour', 'цвет', 'krāsa'),
    noColor: x('no colour', 'без цвета', 'bez krāsas'),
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
      text: x('{part} did not load. Everything else on this page is current.', 'Не загрузилось: {part}. Всё остальное на странице актуально.', 'Netika ielādēts: {part}. Viss pārējais šajā lapā ir aktuāls.'),
    },
    stale: {
      title: x('This is 47 minutes old', 'Этим данным 47 минут', 'Šie dati ir 47 minūtes veci'),
      text: x('The limit is 15 minutes. Refresh before you change anything.', 'Предел — 15 минут. Обновите страницу, прежде чем что-то менять.', 'Robeža ir 15 minūtes. Atsvaidziniet, pirms kaut ko maināt.'),
      off: x('Refresh first', 'Сначала обновите', 'Vispirms atsvaidziniet'),
    },
    forbidden: {
      title: x('Not available', 'Недоступно', 'Nav pieejams'),
      lead: x('This page does not exist, or you have no access to it. Nothing more is shown.', 'Такой страницы нет, либо у вас нет к ней доступа. Больше ничего не показано.', 'Šādas lapas nav, vai jums nav tai piekļuves. Vairāk nekas netiek rādīts.'),
      address: x('Address', 'Адрес', 'Adrese'),
      asked: x('Asked', 'Запрошено', 'Pieprasīts'),
    },
    error: {
      title: x('The request failed', 'Запрос не выполнен', 'Pieprasījums neizdevās'),
      text: x('Nothing was accepted and nothing changed.', 'Ничего не принято, и ничего не изменилось.', 'Nekas netika pieņemts, un nekas nemainījās.'),
      asked: x('Request', 'Запрос', 'Pieprasījums'),
      reason: x('Reason', 'Причина', 'Iemesls'),
      timeout: x('No answer in 10 seconds', 'Нет ответа за 10 секунд', 'Nav atbildes 10 sekunžu laikā'),
      trace: x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'),
      changed: x('Changed', 'Изменено', 'Mainīts'),
      nothing: x('Nothing', 'Ничего', 'Nekas'),
    },
    offline: {
      title: x('No connection', 'Нет соединения', 'Nav savienojuma'),
      text: x('This was loaded at 14:10 EET and is not current. Nothing is sent until the connection returns.', 'Это загружено в 14:10 EET и уже не актуально. Ничего не отправляется, пока соединение не вернётся.', 'Tas ielādēts 14:10 EET un vairs nav aktuāls. Nekas netiek sūtīts, līdz savienojums atgriežas.'),
      off: x('No connection', 'Нет соединения', 'Nav savienojuma'),
    },
    reopen: {
      title: x('Opened again', 'Открыто снова', 'Atvērts atkārtoti'),
      text: x('You signed in again on another device. This is the saved state: nothing was lost and nothing was sent twice.', 'Вы снова вошли на другом устройстве. Это сохранённое состояние: ничего не потеряно и ничего не отправлено дважды.', 'Jūs atkal pierakstījāties citā ierīcē. Šis ir saglabātais stāvoklis: nekas nav zaudēts un nekas nav nosūtīts divreiz.'),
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
