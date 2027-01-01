// Docs, quickstart, API reference and protocol. The API reference is written in English only (PRD 8.1): its navigation is localised.
// Commands and package names are examples: no release is published yet, and every sample says so.
import type { Locale } from '../../system/shared/fixture';
import { PAGES, to } from '../routes';
import type { Draw } from '../figure';
import { facts, say3, type Block, type Build, type Cell, type Link, type Listed, type PageSpec, type Row, type Section } from '../spec';

const go = (locale: Locale, id: keyof typeof PAGES, text: string, kind?: Link['kind']): Link => ({ text, href: to(locale, PAGES[id].pair), kind });
const rows = (list: Cell[][]): Row[] => list.map((cells) => ({ cells }));
const ARTICLE = 'D03-DOCS/article';

const COMMON = {
  en: { copy: 'Copy', copied: 'Copied', failed: 'Select and copy', example: 'Example. No release is published yet.', sample: 'Sample', runtime: 'Runtime' },
  ru: { copy: 'Копировать', copied: 'Скопировано', failed: 'Выделите и скопируйте', example: 'Пример. Выпусков пока нет.', sample: 'Пример кода', runtime: 'Среда' },
  lv: { copy: 'Kopēt', copied: 'Nokopēts', failed: 'Iezīmējiet un kopējiet', example: 'Piemērs. Laidienu vēl nav.', sample: 'Paraugs', runtime: 'Vide' },
};
const code = (locale: Locale, text: string, extra: Partial<Extract<Block, { kind: 'code' }>> = {}, said?: string): Block => {
  const c = COMMON[locale];
  return { kind: 'code', text, label: c.sample, copy: { action: c.copy, done: c.copied, failed: c.failed, said }, ...extra };
};

const INDEX = {
  en: { title: 'Docs', lead: 'Find the page by what you need to do.', quick: 'Quickstart', api: 'API reference', protocol: 'Protocol', parts: [{ title: 'Integrate', rows: [['Sign-in at level 1', 'Connect a forum at L1'], ['Existing accounts', 'Delegate to an agent'], ['Companies', 'Roles, curators and limits'], ['Any REST service', 'Generate an adapter']] }, { title: 'Install and operate', rows: [['Install', 'Compose, systemd, Helm'], ['Upgrade', 'One migration, one owner'], ['Recover', 'After a lost confirmation'], ['Observe', 'Metrics and alerts']] }, { title: 'Understand', rows: [['Protocol', 'Axes, profiles and states'], ['Receipts', 'Format and verification'], ['Glossary', 'Terms in three languages'], ['Questions', 'What PactLatch does not promise']] }, { title: 'Stop, compare and prove', rows: [['Revocation', 'Confirmed by each service'], ['Policy simulation', 'Try a policy, change nothing'], ['Effective rights', 'What was granted, what holds'], ['Dispute packet', 'Check one on your device']] }] as Listed[] },
  ru: { title: 'Документация', lead: 'Найдите страницу по тому, что вам нужно сделать.', quick: 'Быстрый старт', api: 'Справочник API', protocol: 'Протокол', parts: [{ title: 'Интеграция', rows: [['Вход на уровне 1', 'Подключить форум на L1'], ['Существующие аккаунты', 'Делегировать агенту'], ['Компании', 'Роли, кураторы и лимиты'], ['Любой REST-сервис', 'Сгенерировать адаптер']] }, { title: 'Установка и эксплуатация', rows: [['Установка', 'Compose, systemd, Helm'], ['Обновление', 'Одна миграция, один владелец'], ['Восстановление', 'После потери подтверждения'], ['Наблюдение', 'Метрики и оповещения']] }, { title: 'Устройство', rows: [['Протокол', 'Оси, профили и состояния'], ['Квитанции', 'Формат и проверка'], ['Глоссарий', 'Термины на трёх языках'], ['Вопросы', 'Чего PactLatch не обещает']] }, { title: 'Остановить, сверить, доказать', rows: [['Отзыв', 'Подтверждает каждый сервис'], ['Симуляция политики', 'Проверить, ничего не меняя'], ['Действующие права', 'Что выдано и что действует'], ['Досье спора', 'Проверить на устройстве']] }] as Listed[] },
  lv: { title: 'Dokumentācija', lead: 'Atrodiet lapu pēc tā, kas jums jāizdara.', quick: 'Ātrais sākums', api: 'API uzziņa', protocol: 'Protokols', parts: [{ title: 'Integrācija', rows: [['Pierakstīšanās 1. līmenī', 'Pieslēgt forumu L1 līmenī'], ['Esošie konti', 'Deleģēt aģentam'], ['Uzņēmumi', 'Lomas, kuratori un limiti'], ['Jebkurš REST pakalpojums', 'Ģenerēt adapteri']] }, { title: 'Instalēšana un darbināšana', rows: [['Instalēšana', 'Compose, systemd, Helm'], ['Atjaunināšana', 'Viena migrācija, viens īpašnieks'], ['Atkopšana', 'Pēc zaudēta apstiprinājuma'], ['Novērošana', 'Metrikas un brīdinājumi']] }, { title: 'Uzbūve', rows: [['Protokols', 'Asis, profili un stāvokļi'], ['Kvītis', 'Formāts un pārbaude'], ['Glosārijs', 'Termini trīs valodās'], ['Jautājumi', 'Ko PactLatch nesola']] }, { title: 'Apturēt, salīdzināt, pierādīt', rows: [['Atsaukšana', 'Apstiprina katrs pakalpojums'], ['Politikas simulācija', 'Izmēģināt, neko nemainot'], ['Spēkā esošās tiesības', 'Piešķirtais un spēkā esošais'], ['Strīda pakete', 'Pārbaudīt savā ierīcē']] }] as Listed[] },
};
const TARGETS = [[ARTICLE, ARTICLE, ARTICLE, ARTICLE], ['D02-SELFHOST/default', ARTICLE, ARTICLE, ARTICLE], ['D03-PROTOCOL/overview', 'D03-PROTOCOL/receipt', 'D03-PROTOCOL/glossary', ARTICLE], ['D03-DOCS/revocation', 'D03-DOCS/simulation', 'D03-DOCS/effective-rights', 'D03-VERIFY/packet-dispute']];

const ART = {
  en: {
    title: 'Connect a forum at L1', lead: 'An AI agent signs in as its own member: no orders, no payments, no cloud.', quick: 'Quickstart', all: 'All docs', toc: 'On this page',
    install: [{ title: 'Install the plugin', lead: 'Add it to WordPress, then activate it.' }, { title: 'Install the SDK', lead: 'Add it to your Node service.' }],
    needs: [[['Needs', 'WordPress 6.6 or newer'], ['Does not need', 'Root access or a compiler']], [['Needs', 'Node 20 or newer'], ['Does not need', 'A plugin or a CMS']]] as [string, string][][],
    path: [['1', 'Add one action to the forum'], ['2', 'Run it once in the sandbox'], ['3', 'Check the receipt on your device']] as [string, string][],
    rights: { title: 'Choose what an agent may do', rows: [['Role', 'Member, separate from people'], ['Allowed', 'Read threads'], ['Writing', 'Needs level 3'], ['Transactions', 'Off at level 1']] } as Listed,
    test: { title: 'Test the sign-in', lead: 'The sandbox registers a fictional agent.' }, expect: [['First run', 'Registered as member-42'], ['Second run', 'Recognized, no duplicate']] as [string, string][],
    next: { title: 'Next: a trial receipt', lead: 'Add one action and the quickstart ends in a receipt with its delivery confirmation.' }, steps: 'Follow the quickstart', verify: 'Verify a receipt',
    clipboard: 'The clipboard is unavailable. The sample is selected: copy it with the keyboard.',
    old: 'You are reading version 2.0. Version 2.1 adds a step: choose what an agent may do.', toCurrent: 'Go to the current version',
    gone: 'This page is not in version 2.0', goneLead: '“Generate an adapter” was added in 2.1, so version 2.0 offers its nearest pages.', near: { title: 'Nearest in 2.0', rows: [['Sign-in', 'Connect a site'], ['Rights', 'Roles and limits'], ['Testing', 'The sandbox']] } as Listed,
  },
  ru: {
    title: 'Подключить форум на L1', lead: 'ИИ-агент входит как отдельный участник: без заказов, платежей и облака.', quick: 'Быстрый старт', all: 'Вся документация', toc: 'На этой странице',
    install: [{ title: 'Установите плагин', lead: 'Добавьте его в WordPress и активируйте.' }, { title: 'Установите SDK', lead: 'Добавьте его в свой сервис на Node.' }],
    needs: [[['Нужно', 'WordPress 6.6 или новее'], ['Не нужно', 'Доступ root или компилятор']], [['Нужно', 'Node 20 или новее'], ['Не нужно', 'Плагин или CMS']]] as [string, string][][],
    path: [['1', 'Добавьте форуму одно действие'], ['2', 'Запустите его один раз в песочнице'], ['3', 'Проверьте квитанцию на своём устройстве']] as [string, string][],
    rights: { title: 'Выберите, что может агент', rows: [['Роль', 'Участник, отдельно от людей'], ['Разрешено', 'Читать темы'], ['Черновики и записи', 'Нужен уровень 3'], ['Транзакции', 'Выключены на уровне 1']] } as Listed,
    test: { title: 'Проверьте вход', lead: 'Песочница регистрирует вымышленного агента.' }, expect: [['Первый запуск', 'Зарегистрирован как member-42'], ['Второй запуск', 'Узнан, без дубликата']] as [string, string][],
    next: { title: 'Дальше: пробная квитанция', lead: 'Добавьте одно действие, и быстрый старт закончится квитанцией с подтверждением получения.' }, steps: 'Пройти быстрый старт', verify: 'Проверить квитанцию',
    clipboard: 'Буфер обмена недоступен. Пример выделен: скопируйте его с клавиатуры.',
    old: 'Вы читаете версию 2.0. В версии 2.1 добавлен шаг: выбор того, что может агент.', toCurrent: 'Перейти к текущей версии',
    gone: 'Этой страницы нет в версии 2.0', goneLead: 'Страница «Сгенерировать адаптер» появилась в 2.1, поэтому для версии 2.0 показаны ближайшие.', near: { title: 'Ближайшие в 2.0', rows: [['Вход', 'Подключить сайт'], ['Права', 'Роли и лимиты'], ['Проверка', 'Песочница']] } as Listed,
  },
  lv: {
    title: 'Pieslēgt forumu L1 līmenī', lead: 'MI aģents pierakstās kā atsevišķs dalībnieks: bez pasūtījumiem, maksājumiem un mākoņa.', quick: 'Ātrais sākums', all: 'Visa dokumentācija', toc: 'Šajā lapā',
    install: [{ title: 'Instalējiet spraudni', lead: 'Pievienojiet to WordPress un aktivizējiet.' }, { title: 'Instalējiet SDK', lead: 'Pievienojiet to savam Node pakalpojumam.' }],
    needs: [[['Vajag', 'WordPress 6.6 vai jaunāku'], ['Nevajag', 'Root piekļuvi vai kompilatoru']], [['Vajag', 'Node 20 vai jaunāku'], ['Nevajag', 'Spraudni vai CMS']]] as [string, string][][],
    path: [['1', 'Pievienojiet forumam vienu darbību'], ['2', 'Palaidiet to vienreiz smilškastē'], ['3', 'Pārbaudiet kvīti savā ierīcē']] as [string, string][],
    rights: { title: 'Izvēlieties, ko aģents drīkst', rows: [['Loma', 'Dalībnieks, atsevišķi no cilvēkiem'], ['Atļauts', 'Lasīt tēmas'], ['Melnraksti un ieraksti', 'Vajadzīgs 3. līmenis'], ['Transakcijas', '1. līmenī izslēgtas']] } as Listed,
    test: { title: 'Pārbaudiet pierakstīšanos', lead: 'Smilškaste reģistrē izdomātu aģentu.' }, expect: [['Pirmā reize', 'Reģistrēts kā member-42'], ['Otrā reize', 'Atpazīts, bez dublikāta']] as [string, string][],
    next: { title: 'Tālāk: izmēģinājuma kvīts', lead: 'Pievienojiet vienu darbību, un ātrais sākums beigsies ar kvīti un saņemšanas apstiprinājumu.' }, steps: 'Sekot ātrajam sākumam', verify: 'Pārbaudīt kvīti',
    clipboard: 'Starpliktuve nav pieejama. Paraugs ir iezīmēts: kopējiet to ar tastatūru.',
    old: 'Jūs lasāt versiju 2.0. Versijā 2.1 pievienots solis: izvēle, ko aģents drīkst.', toCurrent: 'Pāriet uz pašreizējo versiju',
    gone: 'Šīs lapas versijā 2.0 nav', goneLead: 'Lapa „Ģenerēt adapteri” pievienota versijā 2.1, tāpēc versijai 2.0 parādītas tuvākās.', near: { title: 'Tuvākās versijā 2.0', rows: [['Pierakstīšanās', 'Pieslēgt vietni'], ['Tiesības', 'Lomas un limiti'], ['Pārbaude', 'Smilškaste']] } as Listed,
  },
};
const RUNTIMES = [['WordPress', 'wp plugin install pactlatch.zip --activate'], ['Node', 'npm install @pactlatch/sdk']] as const;

// The last part of an article about the product: its rows, then the way to the product screen and what opening it needs.
const ending = (locale: Locale, pair: string, text: string, needs: string, part: Listed): Section => {
  const section = facts('product', part);
  return { ...section, blocks: [...section.blocks, { kind: 'acts', links: [{ text, href: to(locale, pair), kind: 'quiet' }] }, { kind: 'text', text: needs }] };
};
// Three short articles on what the product does when access ends, is tried or differs. Each ends at its product screen, which needs a sign-in.
const ABOUT: Record<string, (x: ReturnType<typeof say3>, locale: Locale) => PageSpec> = {
  revocation: (x, locale) => ({
    title: x('How a revocation works', 'Как работает отзыв', 'Kā darbojas atsaukšana'),
    lead: x('PactLatch stops giving access. Each service then confirms the end for itself.', 'PactLatch перестаёт выдавать доступ. Затем каждый сервис сам подтверждает окончание.', 'PactLatch vairs nedod piekļuvi. Pēc tam katrs pakalpojums pats apstiprina beigas.'),
    sections: [
      facts('agent', {
        title: x('One agent, many services', 'Один агент, много сервисов', 'Viens aģents, daudzi pakalpojumi'),
        rows: [
          [x('Name', 'Имя', 'Vārds'), x('Its own at every service, such as member-42', 'Своё в каждом сервисе, например member-42', 'Savs katrā pakalpojumā, piemēram, member-42')],
          [x('Password', 'Пароль', 'Parole'), x('Yours is never shared', 'Ваш никому не передаётся', 'Jūsu parole nevienam netiek nodota')],
          [x('Decision', 'Решение', 'Lēmums'), x('Each service decides for itself', 'Каждый сервис решает сам', 'Katrs pakalpojums lemj pats')],
        ],
      }),
      facts('confirmed', {
        title: x('What a service confirms', 'Что подтверждает сервис', 'Ko apstiprina pakalpojums'),
        lead: x('Only the last of the three ends the wait.', 'Ожидание заканчивает только последнее из трёх.', 'Gaidīšanu beidz tikai pēdējais no trim.'),
        rows: [
          [x('Stored', 'Сохранено', 'Saglabāts'), x('The notice arrived. Access may still work', 'Уведомление получено. Доступ ещё может работать', 'Paziņojums saņemts. Piekļuve vēl var darboties')],
          [x('Applied', 'Применено', 'Piemērots'), x('The service says the new rule is in force', 'Сервис сообщил, что новое правило действует', 'Pakalpojums ziņo, ka jaunais noteikums ir spēkā')],
          [x('Verified', 'Проверено', 'Pārbaudīts'), x('A check was refused because of the revocation', 'Проверка получила отказ из-за отзыва', 'Pārbaude saņēma atteikumu atsaukšanas dēļ')],
        ],
      }),
      ending(locale, 'D13-REVOCATION/summary-1-of-3', x('Open a revocation', 'Открыть отзыв', 'Atvērt atsaukšanu'), x('Needs a sign-in.', 'Нужен вход.', 'Jāpierakstās.'), {
        title: x('Until it is verified', 'Пока не проверено', 'Kamēr nav pārbaudīts'),
        lead: x('An end at PactLatch is not yet an end at the service.', 'Окончание в PactLatch ещё не означает окончания в сервисе.', 'Beigas PactLatch vēl nav beigas pakalpojumā.'),
        rows: [
          [x('After 30 seconds', 'Через 30 секунд', 'Pēc 30 sekundēm'), x('Shown as overdue, and the operator is told', 'Показано как просроченное, оператор уведомлён', 'Parādīts kā nokavēts, operators informēts')],
          [x('Service offline', 'Сервис недоступен', 'Pakalpojums bezsaistē'), x('Checked again when it returns', 'Проверяется снова, когда вернётся', 'Pārbauda vēlreiz, kad tas atgriežas')],
          [x('Already done', 'Уже выполнено', 'Jau izpildīts'), x('Stays done', 'Остаётся выполненным', 'Paliek izpildīts')],
        ],
      }),
    ],
  }),
  simulation: (x, locale) => ({
    title: x('Try a policy', 'Как испытать политику', 'Kā izmēģināt politiku'),
    lead: x('See which decisions a new policy would change, before it decides anything.', 'Узнайте, какие решения изменит новая политика, пока она ещё ничего не решает.', 'Uzziniet, kurus lēmumus mainītu jauna politika, pirms tā kaut ko izlemj.'),
    sections: [
      facts('compared', {
        title: x('What is compared', 'Что сравнивается', 'Ko salīdzina'),
        rows: [
          [x('Policies', 'Политики', 'Politikas'), x('Two fixed versions', 'Две неизменяемые версии', 'Divas nemainīgas versijas')],
          [x('Facts', 'Факты', 'Fakti'), x('The same anonymized sample for both', 'Одна обезличенная выборка для обеих', 'Viena anonimizēta izlase abām')],
          [x('Source', 'Источник', 'Avots'), x('Your administrator supplies the sample', 'Выборку даёт ваш администратор', 'Izlasi sniedz jūsu administrators')],
        ],
      }),
      facts('report', {
        title: x('What the report shows', 'Что показывает отчёт', 'Ko rāda pārskats'),
        rows: [
          [x('Changes', 'Изменения', 'Izmaiņas'), x('Between allow, extra consent, manual review and deny', 'Между разрешением, дополнительным согласием, ручной проверкой и запретом', 'Starp atļauju, papildu piekrišanu, manuālu pārbaudi un aizliegumu')],
          [x('Missing facts', 'Нет фактов', 'Trūkst faktu'), x('Counted apart, with the reasons', 'Считаются отдельно, с причинами', 'Skaitīti atsevišķi, ar iemesliem')],
          [x('Coverage', 'Охват', 'Aptvērums'), x('The share that both versions could decide', 'Доля, которую смогли решить обе версии', 'Daļa, ko varēja izlemt abas versijas')],
        ],
      }),
      ending(locale, 'D05-POLICY-SIM/result', x('Open a simulation', 'Открыть симуляцию', 'Atvērt simulāciju'), x('Needs a sign-in and the right to edit policies.', 'Нужны вход и право менять политики.', 'Jāpierakstās, un vajag tiesības mainīt politikas.'), {
        title: x('What does not change', 'Что не меняется', 'Kas nemainās'),
        rows: [
          [x('Access', 'Доступы', 'Piekļuves'), x('No right is given or taken', 'Права не выдаются и не отнимаются', 'Tiesības netiek ne piešķirtas, ne atņemtas')],
          [x('Services', 'Сервисы', 'Pakalpojumi'), x('Nothing is sent, reserved or spent', 'Ничего не отправляется, не резервируется и не тратится', 'Nekas netiek sūtīts, rezervēts vai tērēts')],
          [x('Publishing', 'Публикация', 'Publicēšana'), x('Still needs its usual approval', 'Требует обычного одобрения', 'Joprojām vajag parasto apstiprinājumu')],
        ],
      }),
    ],
  }),
  'effective-rights': (x, locale) => {
    const yes = x('Yes', 'Да', 'Jā');
    const no = x('No', 'Нет', 'Nē');
    const holds: Cell = { text: yes, tone: 'held' };
    const fails: Cell = { text: no, tone: 'over' };
    return {
      title: x('Effective rights', 'Действующие права', 'Spēkā esošās tiesības'),
      lead: x('The owner grants and the service allows. The smaller of the two holds.', 'Владелец выдаёт, сервис разрешает. Действует меньшее из двух.', 'Īpašnieks piešķir, pakalpojums atļauj. Spēkā ir mazākais no abiem.'),
      sections: [
        {
          id: 'example',
          title: x('One agent at a forum', 'Один агент на форуме', 'Viens aģents forumā'),
          blocks: [
            {
              kind: 'table',
              caption: x('An example', 'Пример', 'Piemērs'),
              head: [x('Right', 'Право', 'Tiesības'), x('Granted', 'Выдано', 'Piešķirtas'), x('Service allows', 'Сервис разрешает', 'Pakalpojums atļauj'), x('Holds', 'Действует', 'Spēkā')],
              rows: rows([
                [x('Read', 'Читать', 'Lasīt'), yes, yes, holds],
                [x('Write drafts', 'Писать черновики', 'Rakstīt melnrakstus'), yes, no, fails],
                [x('Publish', 'Публиковать', 'Publicēt'), no, yes, fails],
              ]),
            },
          ],
        },
        facts('differ', {
          title: x('When the two differ', 'Когда они расходятся', 'Kad tie atšķiras'),
          rows: [
            [x('Service allows more', 'Сервис разрешает больше', 'Pakalpojums atļauj vairāk'), x('The grant does not grow', 'Поручение не расширяется', 'Pilnvarojums nepaplašinās')],
            [x('Service allows less', 'Сервис разрешает меньше', 'Pakalpojums atļauj mazāk'), x('The limit holds as soon as it is known', 'Ограничение действует, как только о нём известно', 'Ierobežojums ir spēkā, tiklīdz tas ir zināms')],
            [x('Explicit ban', 'Явный запрет', 'Tiešs aizliegums'), x('Always comes first', 'Всегда важнее', 'Vienmēr ir svarīgāks')],
          ],
        }),
        ending(locale, 'D12-GRANT/diverged', x('Open a grant', 'Открыть поручение', 'Atvērt pilnvarojumu'), x('Needs a sign-in.', 'Нужен вход.', 'Jāpierakstās.'), {
          title: x('When the two are compared', 'Когда их сверяют', 'Kad tos salīdzina'),
          lead: x('A comparison changes no rights.', 'Сверка не меняет прав.', 'Salīdzināšana tiesības nemaina.'),
          rows: [
            [x('After a change', 'После изменения', 'Pēc izmaiņām'), x('Of a role, a curator or a policy', 'Роли, куратора или политики', 'Lomā, kuratorā vai politikā')],
            [x('Before an action', 'Перед действием', 'Pirms darbības'), x('When the action is sensitive', 'Если действие чувствительное', 'Ja darbība ir jutīga')],
            [x('On a schedule', 'По расписанию', 'Pēc grafika'), x('Every 15 minutes', 'Каждые 15 минут', 'Ik pēc 15 minūtēm')],
          ],
        }),
      ],
    };
  },
};

export const docs: Build = (state, locale) => {
  if (state === 'index') {
    const t = INDEX[locale];
    return { title: t.title, lead: t.lead, acts: [go(locale, 'quickstart', t.quick), go(locale, 'api', t.api), go(locale, 'protocol', t.protocol)], sections: t.parts.map((part, n) => facts(`part-${n + 1}`, { ...part, rows: part.rows.map(([name, text], i) => [name, { text: text as string, href: to(locale, TARGETS[n][i]) }]) })) };
  }
  const about = ABOUT[state];
  if (about) return { ...about(say3(locale), locale), acts: [go(locale, 'docs', ART[locale].all, 'quiet')] };
  // An article that is not translated is read in English inside the localised shell.
  const said = state === 'untranslated' ? 'en' : locale;
  const t = ART[said];
  const c = COMMON[said];
  const current: Link = { text: t.toCurrent, href: to(locale, ARTICLE), kind: 'quiet' };
  const all = go(locale, 'docs', t.all);
  if (state === 'missing-in-version') return { title: t.gone, lead: t.goneLead, acts: [current, all], sections: [facts('near', { ...t.near, rows: t.near.rows.map(([name, text]) => [name, { text: text as string, href: to(locale, 'D03-DOCS/old-version') }]) })], shell: {} };
  const runtime = state === 'runtime-switched' ? 1 : 0;
  const tabs = RUNTIMES.map(([text], n) => ({ text, href: to(locale, n === 1 ? 'D03-DOCS/runtime-switched' : ARTICLE), current: n === runtime }));
  const install: Block[] = [code(said, RUNTIMES[runtime][1], { tabs, label: c.runtime, selected: state === 'copy-failed' }, state === 'copied' ? c.copied : undefined), { kind: 'facts', rows: t.needs[runtime] }, { kind: 'text', text: c.example, sim: true }];
  if (state === 'copy-failed') install.splice(1, 0, { kind: 'notice', alert: true, text: t.clipboard });
  const old = state === 'old-version';
  const sections: Section[] = [
    { id: 'install', title: t.install[runtime].title, lead: t.install[runtime].lead, blocks: install, n: 1 },
    ...(old ? [] : [{ ...facts('rights', t.rights), n: 2 }]),
    { id: 'test', title: t.test.title, lead: t.test.lead, n: old ? 2 : 3, blocks: [code(said, 'pactlatch connector test forum --sandbox'), { kind: 'facts', rows: t.expect }, { kind: 'text', text: c.example, sim: true }] },
    { id: 'next', title: t.next.title, lead: t.next.lead, blocks: [{ kind: 'facts', rows: t.path }, { kind: 'acts', links: [{ text: t.steps, href: to(locale, 'D03-QUICKSTART/steps'), kind: 'quiet' }, go(locale, 'verify', t.verify)] }] },
  ];
  const toc: Block = { kind: 'toc', summary: t.toc, open: state === 'toc-open', links: sections.map((section) => ({ text: section.n ? `${section.n}. ${section.title}` : section.title, href: `#${section.id}` })) };
  return {
    title: t.title,
    lead: t.lead,
    acts: old ? [current, all] : [go(locale, 'quickstart', t.quick, 'quiet'), all],
    more: old ? [{ kind: 'notice', text: t.old }, toc] : [toc],
    sections,
    shell: state === 'untranslated' ? { missing: locale === 'en' ? 'lv' : locale } : {},
  };
};

const QUICK = {
  en: {
    title: 'Quickstart', lead: 'Five ways to a first verified result.', forum: 'Start with a forum', routes: 'Pick a route', caption: 'Routes to a first result', head: ['Route', 'You need', 'Ends with'],
    list: [['Forum sign-in', 'A site with accounts', 'An agent as a member'], ['Local demo', 'Docker', 'A receipt and its confirmation'], ['CMS plugin', 'A WordPress site', 'An agent signed in'], ['SDK', 'Your own backend', 'A checked operation'], ['Unknown REST service', 'An OpenAPI file', 'A generated adapter']],
    alone: { title: 'No organization needed', rows: [['Personal workspace', 'Works without an organization'], ['Separate agent', 'Its own member, never your login'], ['Existing account', 'Use the delegation guide'], ['Sandbox', 'Resets by itself']] } as Listed,
    stepsTitle: 'Local demo', stepsLead: 'Three steps to a receipt with a delivery confirmation.', result: 'See the expected result', trouble: 'It did not work',
    s1rows: [['Listens on', 'This machine only'], ['Data', 'Fictional, reset on restart']] as [string, string][], s2rows: [['Order', 'One fictional item'], ['Charged', 'Nothing real']] as [string, string][],
    s1: { title: 'Start the demo', lead: 'A service, a test owner, a receiver and two databases, all local.' }, s2: { title: 'Run the test operation', lead: 'It proposes, approves and executes one fictional order.' }, s3: { title: 'Wait for the confirmation', rows: [['Decision', { text: 'committed', code: true }], ['Fact check', { text: 'match', code: true }], ['Delivery', { text: 'acknowledged', code: true }]] } as Listed,
    resultTitle: 'What you should see', resultLead: 'A receipt, its confirmation, and one refusal you caused on purpose.', verify: 'Verify the receipt', docs: 'Docs',
    kept: ['Receipt', 'Signing key', 'Checked', 'On your device, offline'], receipt: 'The receipt', axes: [['Action', 'Committed'], ['Fact check', 'Match'], ['Delivery', 'Acknowledged'], ['Effects', '1']] as [string, string][],
    negative: { title: 'The changed-fee run', lead: 'Raise the fee and run it again.', rows: [['Fee', 'Raised by 7.00 EUR'], ['Decision', { text: 'review', code: true }], ['Charged', 'Nothing'], ['Effects', '0']] } as Listed,
    troubleTitle: 'If it did not work', troubleLead: 'Each exit code has one next step.', back: 'Back to the steps', codes: 'Exit codes', codesCaption: 'Exit codes of the test command', codesHead: ['Code', 'Means', 'Do'], codeRows: [['2', 'Invalid input', 'Fix the field it names'], ['3', 'Mismatch or refusal', 'Do not run it again'], ['4', 'Not enough data', 'Supply the fact it names'], ['5', 'Temporary failure', 'Check the outcome first']], after: { title: 'After code 3 or 5', rows: [['Code 3', 'If the readback differs, something was written. Compare it with what was approved'], ['Code 5', 'The outcome may be unknown. Look the operation up before any repeat'], ['A repeat', 'With the same key, so there is still one effect']] } as Listed,
    l1Title: 'Start with a forum', l1Lead: 'Level 1 is sign-in only: an agent becomes its own member of your site.', next: 'Open the forum setup',
    what: { title: 'What level 1 is', rows: [['Installs', 'One plugin, or a few lines'], ['Needs', 'No cloud, no orders, no payment queue'], ['Gives', 'A member with a role and a status'], ['Later', 'Add actions when you want them']] } as Listed,
    who: { title: 'Who the agent is', rows: [['A separate agent', 'Its own member, blocked on its own'], ['Not your login', 'Your account stays yours'], ['No organization', 'A personal workspace is enough']] } as Listed,
  },
  ru: {
    title: 'Быстрый старт', lead: 'Пять путей к первому проверенному результату.', forum: 'Начать с форума', routes: 'Выберите путь', caption: 'Пути к первому результату', head: ['Путь', 'Что нужно', 'Чем заканчивается'],
    list: [['Вход на форум', 'Сайт с аккаунтами', 'Агент стал участником'], ['Локальное демо', 'Docker', 'Квитанция и её подтверждение'], ['Плагин для CMS', 'Сайт на WordPress', 'Агент вошёл на сайт'], ['SDK', 'Ваш бэкенд', 'Проверенная операция'], ['Неизвестный REST-сервис', 'Файл OpenAPI', 'Сгенерированный адаптер']],
    alone: { title: 'Организация не нужна', rows: [['Личный кабинет', 'Работает без организации'], ['Отдельный агент', 'Свой участник, не ваш логин'], ['Существующий аккаунт', 'Используйте руководство по делегированию'], ['Песочница', 'Сбрасывается сама']] } as Listed,
    stepsTitle: 'Локальное демо', stepsLead: 'Три шага до квитанции с подтверждением получения.', result: 'Посмотреть ожидаемый результат', trouble: 'Не получилось',
    s1rows: [['Слушает', 'Только эту машину'], ['Данные', 'Вымышленные, сбрасываются при перезапуске']] as [string, string][], s2rows: [['Заказ', 'Один вымышленный товар'], ['Списано', 'Ничего настоящего']] as [string, string][],
    s1: { title: 'Запустите демо', lead: 'Сервис, тестовый владелец, приёмник и две базы данных, всё локально.' }, s2: { title: 'Запустите тестовую операцию', lead: 'Она предлагает, одобряет и исполняет один вымышленный заказ.' }, s3: { title: 'Дождитесь подтверждения', rows: [['Решение', { text: 'committed', code: true }], ['Проверка фактов', { text: 'match', code: true }], ['Доставка', { text: 'acknowledged', code: true }]] } as Listed,
    resultTitle: 'Что вы должны увидеть', resultLead: 'Квитанцию, её подтверждение и один отказ, вызванный намеренно.', verify: 'Проверить квитанцию', docs: 'Документация',
    kept: ['Квитанция', 'Ключ подписи', 'Проверена', 'На вашем устройстве, без сети'], receipt: 'Квитанция', axes: [['Действие', 'Выполнено'], ['Проверка фактов', 'Совпадает'], ['Доставка', 'Получена'], ['Эффектов', '1']] as [string, string][],
    negative: { title: 'Запуск с изменённым сбором', lead: 'Повысьте сбор и запустите снова.', rows: [['Сбор', 'Повышен на 7,00 EUR'], ['Решение', { text: 'review', code: true }], ['Списано', 'Ничего'], ['Эффектов', '0']] } as Listed,
    troubleTitle: 'Если не получилось', troubleLead: 'У каждого кода выхода один следующий шаг.', back: 'Вернуться к шагам', codes: 'Коды выхода', codesCaption: 'Коды выхода тестовой команды', codesHead: ['Код', 'Значение', 'Что делать'], codeRows: [['2', 'Неверный ввод', 'Исправьте названное поле'], ['3', 'Расхождение или отказ', 'Не запускайте повторно'], ['4', 'Недостаточно данных', 'Добавьте названный факт'], ['5', 'Временный сбой', 'Сначала проверьте исход']], after: { title: 'После кода 3 или 5', rows: [['Код 3', 'Если прочитанное отличается, что-то записано. Сравните с тем, что одобрено'], ['Код 5', 'Исход может быть неизвестен. Найдите операцию до любого повтора'], ['Повтор', 'С тем же ключом, тогда эффект останется один']] } as Listed,
    l1Title: 'Начать с форума', l1Lead: 'Уровень 1 — только вход: агент становится отдельным участником вашего сайта.', next: 'Открыть настройку форума',
    what: { title: 'Что такое уровень 1', rows: [['Устанавливается', 'Один плагин или несколько строк'], ['Не требует', 'Облака, заказов и очереди платежей'], ['Даёт', 'Участника с ролью и статусом'], ['Позже', 'Добавьте действия, когда захотите']] } as Listed,
    who: { title: 'Кто такой агент', rows: [['Отдельный агент', 'Свой участник, блокируется отдельно'], ['Не ваш логин', 'Ваш аккаунт остаётся вашим'], ['Без организации', 'Достаточно личного кабинета']] } as Listed,
  },
  lv: {
    title: 'Ātrais sākums', lead: 'Pieci ceļi līdz pirmajam pārbaudītajam rezultātam.', forum: 'Sākt ar forumu', routes: 'Izvēlieties ceļu', caption: 'Ceļi līdz pirmajam rezultātam', head: ['Ceļš', 'Kas vajadzīgs', 'Ar ko beidzas'],
    list: [['Pierakstīšanās forumā', 'Vietne ar kontiem', 'Aģents ir dalībnieks'], ['Lokālais demo', 'Docker', 'Kvīts un tās apstiprinājums'], ['CMS spraudnis', 'WordPress vietne', 'Aģents ir pierakstījies'], ['SDK', 'Jūsu aizmugursistēma', 'Pārbaudīta operācija'], ['Nezināms REST pakalpojums', 'OpenAPI fails', 'Ģenerēts adapteris']],
    alone: { title: 'Organizācija nav vajadzīga', rows: [['Personīgais kabinets', 'Darbojas bez organizācijas'], ['Atsevišķs aģents', 'Savs dalībnieks, nevis jūsu konts'], ['Esošs konts', 'Izmantojiet deleģēšanas ceļvedi'], ['Smilškaste', 'Atiestatās pati']] } as Listed,
    stepsTitle: 'Lokālais demo', stepsLead: 'Trīs soļi līdz kvītij ar saņemšanas apstiprinājumu.', result: 'Skatīt gaidāmo rezultātu', trouble: 'Neizdevās',
    s1rows: [['Klausās', 'Tikai šajā mašīnā'], ['Dati', 'Izdomāti, atiestatās pārstartējot']] as [string, string][], s2rows: [['Pasūtījums', 'Viena izdomāta prece'], ['Iekasēts', 'Nekas īsts']] as [string, string][],
    s1: { title: 'Palaidiet demo', lead: 'Pakalpojums, testa īpašnieks, saņēmējs un divas datubāzes, viss lokāli.' }, s2: { title: 'Palaidiet testa operāciju', lead: 'Tā piedāvā, saskaņo un izpilda vienu izdomātu pasūtījumu.' }, s3: { title: 'Sagaidiet apstiprinājumu', rows: [['Lēmums', { text: 'committed', code: true }], ['Faktu pārbaude', { text: 'match', code: true }], ['Piegāde', { text: 'acknowledged', code: true }]] } as Listed,
    resultTitle: 'Ko jums vajadzētu redzēt', resultLead: 'Kvīti, tās apstiprinājumu un vienu apzināti izraisītu atteikumu.', verify: 'Pārbaudīt kvīti', docs: 'Dokumentācija',
    kept: ['Kvīts', 'Paraksta atslēga', 'Pārbaudīta', 'Jūsu ierīcē, bezsaistē'], receipt: 'Kvīts', axes: [['Darbība', 'Izpildīta'], ['Faktu pārbaude', 'Sakrīt'], ['Piegāde', 'Saņemta'], ['Efekti', '1']] as [string, string][],
    negative: { title: 'Palaišana ar mainītu nodevu', lead: 'Paaugstiniet nodevu un palaidiet vēlreiz.', rows: [['Nodeva', 'Paaugstināta par 7,00 EUR'], ['Lēmums', { text: 'review', code: true }], ['Iekasēts', 'Nekas'], ['Efekti', '0']] } as Listed,
    troubleTitle: 'Ja neizdevās', troubleLead: 'Katram izejas kodam ir viens nākamais solis.', back: 'Atpakaļ pie soļiem', codes: 'Izejas kodi', codesCaption: 'Testa komandas izejas kodi', codesHead: ['Kods', 'Nozīme', 'Ko darīt'], codeRows: [['2', 'Nederīga ievade', 'Izlabojiet nosaukto lauku'], ['3', 'Neatbilstība vai atteikums', 'Nepalaidiet vēlreiz'], ['4', 'Nepietiek datu', 'Pievienojiet nosaukto faktu'], ['5', 'Īslaicīga kļūme', 'Vispirms pārbaudiet iznākumu']], after: { title: 'Pēc koda 3 vai 5', rows: [['Kods 3', 'Ja nolasītais atšķiras, kaut kas ir ierakstīts. Salīdziniet ar apstiprināto'], ['Kods 5', 'Iznākums var nebūt zināms. Atrodiet operāciju pirms jebkāda atkārtojuma'], ['Atkārtojums', 'Ar to pašu atslēgu, tad efekts paliek viens']] } as Listed,
    l1Title: 'Sākt ar forumu', l1Lead: '1. līmenis ir tikai pierakstīšanās: aģents kļūst par atsevišķu jūsu vietnes dalībnieku.', next: 'Atvērt foruma iestatīšanu',
    what: { title: 'Kas ir 1. līmenis', rows: [['Instalē', 'Vienu spraudni vai dažas rindas'], ['Neprasa', 'Mākoni, pasūtījumus un maksājumu rindu'], ['Dod', 'Dalībnieku ar lomu un statusu'], ['Vēlāk', 'Pievienojiet darbības, kad vēlaties']] } as Listed,
    who: { title: 'Kas ir aģents', rows: [['Atsevišķs aģents', 'Savs dalībnieks, bloķējams atsevišķi'], ['Nav jūsu konts', 'Jūsu konts paliek jūsu'], ['Bez organizācijas', 'Pietiek ar personīgo kabinetu']] } as Listed,
  },
};
export const quickstart: Build = (state, locale) => {
  const t = QUICK[locale];
  const c = COMMON[locale];
  const steps = to(locale, 'D03-QUICKSTART/steps');
  const example: Block = { kind: 'text', text: c.example, sim: true };
  if (state === 'steps')
    return {
      title: t.stepsTitle,
      lead: t.stepsLead,
      acts: [{ text: t.result, href: to(locale, 'D03-QUICKSTART/result'), kind: 'quiet' }, { text: t.trouble, href: to(locale, 'D03-QUICKSTART/troubleshoot') }],
      sections: [{ id: 'start', title: t.s1.title, lead: t.s1.lead, n: 1, blocks: [code(locale, 'docker compose up'), { kind: 'facts', rows: t.s1rows }, example] }, { id: 'run', title: t.s2.title, lead: t.s2.lead, n: 2, blocks: [code(locale, 'pactlatch connector test merchant --sandbox'), { kind: 'facts', rows: t.s2rows }, example] }, { ...facts('wait', t.s3), n: 3 }],
    };
  if (state === 'result')
    return { title: t.resultTitle, lead: t.resultLead, acts: [{ text: t.verify, href: to(locale, PAGES.verify.pair, 'sample=quickstart') }, go(locale, 'docs', t.docs)], sections: [{ id: 'receipt', title: t.receipt, blocks: [{ kind: 'axes', items: t.axes.map(([name, text], n) => [name, n < 3 ? { text, tone: 'held' } : text]) }, { kind: 'facts', rows: [[t.kept[0], { text: 'rcp-demo-0002', code: true }], [t.kept[1], { text: 'demo-2026-2', code: true }], [t.kept[2], t.kept[3]]] }, example] }, facts('negative', t.negative)] };
  if (state === 'troubleshoot') return { title: t.troubleTitle, lead: t.troubleLead, acts: [{ text: t.back, href: steps, kind: 'quiet' }], sections: [{ id: 'codes', title: t.codes, blocks: [{ kind: 'table', caption: t.codesCaption, head: t.codesHead, rows: rows(t.codeRows) }] }, facts('after', t.after)] };
  if (state === 'l1-forum') return { title: t.l1Title, lead: t.l1Lead, acts: [{ text: t.next, href: to(locale, 'D16-WIZARD/goal') }], sections: [facts('what', t.what), facts('who', t.who)] };
  return { title: t.title, lead: t.lead, acts: [{ text: t.forum, href: to(locale, 'D03-QUICKSTART/l1-forum') }], sections: [{ id: 'routes', title: t.routes, blocks: [{ kind: 'table', caption: t.caption, head: t.head, rows: t.list.map(([name, ...rest], n) => ({ cells: [{ text: name, href: n ? steps : to(locale, 'D03-QUICKSTART/l1-forum') }, ...rest] })) }] }, facts('alone', t.alone)] };
};

const OFFER = `POST /v1/offers
Idempotency-Key: trip-842.flight.1

{
  "operation_id": "trip-842.flight.1",
  "action": "travel.reserve",
  "version": "1.0.0",
  "grant_id": "grant-18",
  "items": [{
    "line_id": "outbound",
    "candidates": ["fare-1"],
    "max_total": {"minor": "25000", "currency": "EUR"}
  }]
}`;
const REVIEW = `{
  "state": "review",
  "verification": "mismatch",
  "delivery": "acknowledged",
  "effect": "none",
  "reason_code": "terms_changed",
  "diff": [
    {"path": "/items/0/fee/minor", "expected": "3500", "observed": "4200"}
  ],
  "next_actions": ["request_new_offer", "dismiss"]
}`;
// English only, by the rule of PRD 8.1.
const API = {
  title: 'API reference', lead: 'The resources of /v1. Every write is idempotent, and every outcome has a receipt.', offers: 'POST /v1/offers', errors: 'Problem details', overview: 'All resources', schema: 'The operation object',
  resources: 'Resources', caption: 'Resources of /v1', head: ['Group', 'Paths', 'Holds'], list: [['Identity', ['/agents', '/registrations', '/connections'], 'Who an agent is, and its account at a service'], ['Access', ['/grants', '/revocations', '/policy-simulations', '/connections/{id}/effective-access'], 'What was allowed, ended or tried, and what holds at the service'], ['Actions', ['/offers', '/executions', '/operations'], 'Terms, their execution, and where each stands'], ['Evidence', ['/receipts', '/dispute-packets'], 'Signed outcomes, and what a dispute needs']] as [string, string[], string][],
  answers: 'One call and its answers', call: [['201', 'The offer, with what must be decided'], ['409', 'Same key, other terms'], ['422', 'A guarantee the service cannot give'], ['429', 'Too many calls: wait for Retry-After']] as [string, string][],
  contract: { title: 'The contract', rows: [['This page', 'An excerpt, not every path'], ['OpenAPI 3.1', 'Not published yet. It arrives with the first release'], ['Access', 'One service, one environment'], ['Updates', 'If-Match, a conflict is 412']] } as Listed,
  values: 'Example values from the demonstration flight.', requestRows: [['Idempotency-Key', 'Required, stable for this offer'], ['Price', 'Read from the catalog, never typed twice']] as [string, string][], changedRows: [['Charged', 'Nothing'], ['Next', 'Ask for a new offer, or dismiss']] as [string, string][],
  endpointLead: 'Save terms as an offer. Nothing is executed until it is approved and checked again.', request: 'Request', response: { title: 'Responses', rows: [['201', 'The offer. Above the grant, it waits for a decision'], ['409', 'The key was used for other terms'], ['422', 'The service cannot give the guarantee asked for'], ['202', 'From POST /executions: the outcome is not known yet. Look up the operation_id']] } as Listed, changed: { title: 'When terms change', lead: 'The fee rose before payment, so nothing was charged.' },
  schemaTitle: 'Operation', schemaLead: 'One action, where it stands, and what may be done next.', fields: 'Fields', fieldsCaption: 'Fields of an operation', fieldsHead: ['Field', 'Type', 'Meaning'], fieldRows: [['state', 'string', 'Where the action stands'], ['verification', 'string', 'pending, match, mismatch or unknown'], ['delivery', 'string', 'Whether the result reached you'], ['effect', 'string', 'What was changed, or none'], ['next_actions', 'array', 'What you may do now']],
  errorsLead: 'Every error says whether to retry and what you may do next.', codes: 'Codes', codesCaption: 'Problems by status', codesHead: ['Status', 'Means', 'Retry'], codeRows: [['403', 'Refused, such as grant_revoked', 'No'], ['409', 'The key or the state conflicts', 'No: read the operation'], ['422', 'A guarantee the service cannot give', 'No: ask for another one'], ['429', 'Full, nothing was admitted', 'Yes, after Retry-After'], ['503', 'Unavailable, nothing was accepted', 'Look the operation up, then repeat with the same key']],
  outcomes: { title: 'Outcomes, not errors', rows: [['review', 'The terms changed. Read the diff, then ask for a new offer'], ['202', 'Admitted, and the outcome is not known yet. Look up the operation_id, never send it again'], ['sold_out', 'Nothing was left. The answer is final, and nothing was charged']] } as Listed,
  body: { title: 'Fields of a problem', rows: [['type, title, status', 'As in RFC 9457'], ['code', 'Stable, for programs'], ['retryable', 'Whether the same call may succeed'], ['trace_id', 'Quote it to support']] } as Listed,
};
const ENGLISH = { ru: 'Справочник API ведётся только на английском языке.', lv: 'API uzziņa ir tikai angļu valodā.' };
export const api: Draw = (state, locale) => ({ ...reference(state, locale), more: locale === 'en' ? undefined : [{ kind: 'notice', text: ENGLISH[locale], lang: locale }] });
const reference: Draw = (state, locale) => {
  const t = API;
  const overview: Link = { text: t.overview, href: to(locale, 'D03-API/overview'), kind: 'quiet' };
  const mono = (list: string[][]): Row[] => list.map(([first, ...rest]) => ({ cells: [{ text: first, code: true }, ...rest] }));
  if (state === 'endpoint') return { title: t.offers, lead: t.endpointLead, acts: [overview, { text: t.schema, href: to(locale, 'D03-API/schema') }], sections: [{ id: 'request', title: t.request, blocks: [code('en', OFFER), { kind: 'facts', rows: t.requestRows }, { kind: 'text', text: t.values, sim: true }] }, facts('responses', t.response), { id: 'changed', title: t.changed.title, lead: t.changed.lead, blocks: [code('en', REVIEW), { kind: 'facts', rows: t.changedRows }, { kind: 'text', text: t.values, sim: true }] }] };
  if (state === 'schema') return { title: t.schemaTitle, lead: t.schemaLead, acts: [{ text: t.offers, href: to(locale, 'D03-API/endpoint'), kind: 'quiet' }, { text: t.overview, href: overview.href }], sections: [{ id: 'fields', title: t.fields, blocks: [{ kind: 'table', caption: t.fieldsCaption, head: t.fieldsHead, rows: mono(t.fieldRows) }] }] };
  if (state === 'errors') return { title: t.errors, lead: t.errorsLead, acts: [overview], sections: [{ id: 'codes', title: t.codes, blocks: [{ kind: 'table', caption: t.codesCaption, head: t.codesHead, rows: mono(t.codeRows) }] }, facts('outcomes', t.outcomes), facts('body', t.body)] };
  return { title: t.title, lead: t.lead, acts: [{ text: t.offers, href: to(locale, 'D03-API/endpoint'), kind: 'quiet' }, { text: t.errors, href: to(locale, 'D03-API/errors') }], object: { kind: 'call', line: t.offers, head: 'Idempotency-Key: trip-842.flight.1', said: t.answers, answers: t.call }, sections: [{ id: 'resources', title: t.resources, blocks: [{ kind: 'table', caption: t.caption, head: t.head, rows: t.list.map(([group, paths, holds]) => ({ cells: [group, paths.map((text) => ({ text, code: true })), holds] })) }] }, facts('contract', t.contract)] };
};

const PROTO = {
  en: {
    title: 'Protocol', lead: 'Four answers that are never merged into one, and four levels of guarantee.', states: 'States', receipt: 'Receipt format', glossary: 'Glossary', overview: 'Protocol overview', verify: 'Verify a receipt',
    axes: { title: 'Four independent answers', rows: [['Action', 'Where the operation stands'], ['Fact check', 'Pending, match, mismatch or unknown'], ['Delivery', 'Whether the result reached you'], ['Group', 'How several actions stand together']] } as Listed,
    profiles: 'Four guarantee profiles', profCaption: 'Profiles, published for each operation', profHead: ['Profile', 'The service allows', 'What may be promised'], profRows: [['observe', 'Reading only', 'Match or mismatch when read'], ['assisted', 'A hand-off to its app', 'Terms kept, facts read back'], ['remote', 'A command, then a read', 'The effect, once read back'], ['atomic', 'One shared transaction', 'Effect and receipt together']],
    statesTitle: 'States and transitions', statesLead: 'What an operation can become, and what is never allowed.', head: ['State', 'Can become', 'Never'],
    before: 'Before the effect', beforeCaption: 'States before any change', beforeRows: [['draft', 'offered, hold, unavailable', 'Running before approval'], ['hold', 'A new offer; this one ends', 'Running with facts missing'], ['offered', 'awaiting_approval, approved, review', 'Editing shown terms'], ['awaiting_approval', 'approved, denied', 'Decided by an agent'], ['approved', 'queued, executing', 'Exceeding the limit'], ['queued', 'executing, expired', 'Using an old cache']], anyTime: 'Until execution starts, each can also become expired, revoked or cancelled.',
    during: 'During and after', duringCaption: 'States once execution starts', duringRows: [['executing', 'committed, review, hold, sold_out, denied, expired, failed, pending_verification, indeterminate', 'A blind retry after a lost answer'], ['pending_verification', 'committed, failed, investigating', 'Failure by timeout'], ['indeterminate', 'committed, failed, investigating', 'Success by HTTP 200'], ['investigating', 'committed, failed', 'Success by hand, without proof'], ['review', 'A new, linked operation', 'Accepting a new price silently']],
    ends: { title: 'Where it ends', caption: 'Final states', means: 'Means', rows: [['committed', 'The effect exists. The fact check is a separate answer'], ['sold_out', 'Out of stock, so nothing was done'], ['unavailable', 'No candidate, so no offer'], ['failed', 'Proven to have changed nothing'], ['denied', 'Refused before any effect'], ['expired', 'Ran out of time before any effect'], ['revoked', 'Permission withdrawn before any effect'], ['cancelled', 'Called off before any effect']] },
    receiptTitle: 'Receipt format', receiptLead: 'A signed record of one decision. It can be checked offline.',
    carries: { title: 'What it carries', rows: [['Who', 'Issuer, audience, key ID'], ['What', 'Action, version, offer and decision digests'], ['Observed', 'Facts, their source and time'], ['Outcome', 'Decision, difference, effect'], ['Order', 'Sequence and the previous event']] } as Listed,
    checking: { title: 'How it is checked', rows: [['Format', 'JCS, signed as JWS'], ['Keys', 'From your trusted set, by key ID'], ['Network', 'None needed'], ['Freshness', 'Shown, never assumed']] } as Listed,
    glossaryTitle: 'Glossary', glossaryLead: 'One word for one thing, in three languages, with its machine identifier.', terms: 'Terms', termsCaption: 'Terms in English, Russian and Latvian', termsHead: ['English', 'Russian', 'Latvian', 'Identifier'],
  },
  ru: {
    title: 'Протокол', lead: 'Четыре ответа, которые никогда не сливаются в один, и четыре уровня гарантий.', states: 'Состояния', receipt: 'Формат квитанции', glossary: 'Глоссарий', overview: 'Обзор протокола', verify: 'Проверить квитанцию',
    axes: { title: 'Четыре независимых ответа', rows: [['Действие', 'В каком состоянии операция'], ['Проверка фактов', 'Ожидает, совпадает, расходится или неизвестно'], ['Доставка', 'Дошёл ли результат до вас'], ['Группа', 'Как соотносятся несколько действий']] } as Listed,
    profiles: 'Четыре профиля гарантий', profCaption: 'Профили публикуются для каждой операции', profHead: ['Профиль', 'Что позволяет сервис', 'Что можно обещать'], profRows: [['observe', 'Только чтение', 'Совпадение или расхождение на момент чтения'], ['assisted', 'Переход в его приложение', 'Условия сохранены, факты прочитаны'], ['remote', 'Команду и затем чтение', 'Эффект после обратного чтения'], ['atomic', 'Одну общую транзакцию', 'Эффект и квитанцию вместе']],
    statesTitle: 'Состояния и переходы', statesLead: 'Чем может стать операция и что из этого состояния недопустимо.', head: ['Состояние', 'Может стать', 'Никогда'],
    before: 'До эффекта', beforeCaption: 'Состояния до каких-либо изменений', beforeRows: [['draft', 'offered, hold, unavailable', 'Исполнение до одобрения'], ['hold', 'Новое предложение. Это закрывается', 'Исполнение без нужных фактов'], ['offered', 'awaiting_approval, approved, review', 'Правка уже показанных условий'], ['awaiting_approval', 'approved, denied', 'Решение агента за вас'], ['approved', 'queued, executing', 'Превышение лимита'], ['queued', 'executing, expired', 'Запись по старому кешу']], anyTime: 'До начала исполнения любое из них может также стать expired, revoked или cancelled.',
    during: 'Во время и после', duringCaption: 'Состояния после начала исполнения', duringRows: [['executing', 'committed, review, hold, sold_out, denied, expired, failed, pending_verification, indeterminate', 'Слепой повтор после потери ответа'], ['pending_verification', 'committed, failed, investigating', 'Отказ по тайм-ауту'], ['indeterminate', 'committed, failed, investigating', 'Успех по HTTP 200'], ['investigating', 'committed, failed', 'Успех вручную, без доказательства'], ['review', 'Новая связанная операция', 'Молчаливое принятие новой цены']],
    ends: { title: 'Чем заканчивается', caption: 'Конечные состояния', means: 'Что значит', rows: [['committed', 'Эффект есть. Проверка фактов — отдельный ответ'], ['sold_out', 'Известно, что товара нет, поэтому ничего не сделано'], ['unavailable', 'Нет кандидата, поэтому не было и предложения'], ['failed', 'Доказано, что ничего не изменено'], ['denied', 'Отказано до эффекта'], ['expired', 'Срок истёк до эффекта'], ['revoked', 'Разрешение отозвано до эффекта'], ['cancelled', 'Отменено до эффекта']] },
    receiptTitle: 'Формат квитанции', receiptLead: 'Подписанная запись одного решения. Её можно проверить офлайн.',
    carries: { title: 'Что в ней есть', rows: [['Кто', 'Эмитент, адресат, идентификатор ключа'], ['Что', 'Действие, версия, дайджесты предложения и решения'], ['Наблюдение', 'Факты, их источник и время'], ['Исход', 'Решение, разница, эффект'], ['Порядок', 'Номер и предыдущее событие']] } as Listed,
    checking: { title: 'Как её проверяют', rows: [['Формат', 'JCS с подписью JWS'], ['Ключи', 'Из вашего доверенного набора, по идентификатору'], ['Сеть', 'Не нужна'], ['Свежесть', 'Показана, а не предполагается']] } as Listed,
    glossaryTitle: 'Глоссарий', glossaryLead: 'Одно слово для одной вещи на трёх языках, с машинным идентификатором.', terms: 'Термины', termsCaption: 'Термины на английском, русском и латышском', termsHead: ['Английский', 'Русский', 'Латышский', 'Идентификатор'],
  },
  lv: {
    title: 'Protokols', lead: 'Četras atbildes, kas nekad netiek sapludinātas vienā, un četri garantiju līmeņi.', states: 'Stāvokļi', receipt: 'Kvīts formāts', glossary: 'Glosārijs', overview: 'Protokola pārskats', verify: 'Pārbaudīt kvīti',
    axes: { title: 'Četras neatkarīgas atbildes', rows: [['Darbība', 'Kādā stāvoklī ir operācija'], ['Faktu pārbaude', 'Gaida, sakrīt, nesakrīt vai nav zināms'], ['Piegāde', 'Vai rezultāts jūs sasniedza'], ['Grupa', 'Kā vairākas darbības saistās kopā']] } as Listed,
    profiles: 'Četri garantiju profili', profCaption: 'Profilus publicē katrai operācijai', profHead: ['Profils', 'Ko pakalpojums atļauj', 'Ko drīkst solīt'], profRows: [['observe', 'Tikai lasīšanu', 'Sakritību vai nesakritību lasīšanas brīdī'], ['assisted', 'Pāreju uz savu lietotni', 'Nosacījumi saglabāti, fakti nolasīti'], ['remote', 'Komandu un pēc tam lasīšanu', 'Efektu pēc nolasīšanas'], ['atomic', 'Vienu kopīgu transakciju', 'Efektu un kvīti kopā']],
    statesTitle: 'Stāvokļi un pārejas', statesLead: 'Par ko operācija var kļūt un kas no šī stāvokļa nekad nav atļauts.', head: ['Stāvoklis', 'Var kļūt par', 'Nekad'],
    before: 'Pirms efekta', beforeCaption: 'Stāvokļi, pirms kaut kas tiek mainīts', beforeRows: [['draft', 'offered, hold, unavailable', 'Izpilde pirms saskaņošanas'], ['hold', 'Jauns piedāvājums. Šis beidzas', 'Izpilde bez vajadzīgajiem faktiem'], ['offered', 'awaiting_approval, approved, review', 'Jau parādīto nosacījumu labošana'], ['awaiting_approval', 'approved, denied', 'Aģenta lēmums jūsu vietā'], ['approved', 'queued, executing', 'Limita pārsniegšana'], ['queued', 'executing, expired', 'Ieraksts pēc veca kešatmiņas satura']], anyTime: 'Līdz izpildes sākumam jebkurš no tiem var kļūt arī par expired, revoked vai cancelled.',
    during: 'Izpildes laikā un pēc tās', duringCaption: 'Stāvokļi pēc izpildes sākuma', duringRows: [['executing', 'committed, review, hold, sold_out, denied, expired, failed, pending_verification, indeterminate', 'Akla atkārtošana pēc zaudētas atbildes'], ['pending_verification', 'committed, failed, investigating', 'Neveiksme pēc noildzes'], ['indeterminate', 'committed, failed, investigating', 'Panākums pēc HTTP 200'], ['investigating', 'committed, failed', 'Panākums ar roku, bez pierādījuma'], ['review', 'Jauna, saistīta operācija', 'Klusa jaunas cenas pieņemšana']],
    ends: { title: 'Ar ko tas beidzas', caption: 'Gala stāvokļi', means: 'Nozīme', rows: [['committed', 'Efekts ir. Faktu pārbaude ir atsevišķa atbilde'], ['sold_out', 'Zināms, ka preces nav, tāpēc nekas nav izdarīts'], ['unavailable', 'Nav kandidāta, tāpēc nebija arī piedāvājuma'], ['failed', 'Pierādīts, ka nekas nav mainīts'], ['denied', 'Atteikts pirms efekta'], ['expired', 'Termiņš beidzies pirms efekta'], ['revoked', 'Atļauja atsaukta pirms efekta'], ['cancelled', 'Atcelts pirms efekta']] },
    receiptTitle: 'Kvīts formāts', receiptLead: 'Parakstīts viena lēmuma ieraksts. To var pārbaudīt bezsaistē.',
    carries: { title: 'Kas tajā ir', rows: [['Kas', 'Izdevējs, adresāts, atslēgas ID'], ['Ko', 'Darbība, versija, piedāvājuma un lēmuma jaucējvērtības'], ['Novērotais', 'Fakti, to avots un laiks'], ['Iznākums', 'Lēmums, atšķirība, efekts'], ['Secība', 'Kārtas numurs un iepriekšējais notikums']] } as Listed,
    checking: { title: 'Kā to pārbauda', rows: [['Formāts', 'JCS ar JWS parakstu'], ['Atslēgas', 'No jūsu uzticamā komplekta, pēc ID'], ['Tīkls', 'Nav vajadzīgs'], ['Svaigums', 'Parādīts, nevis pieņemts']] } as Listed,
    glossaryTitle: 'Glosārijs', glossaryLead: 'Viens vārds vienai lietai trīs valodās, ar mašīnas identifikatoru.', terms: 'Termini', termsCaption: 'Termini angļu, krievu un latviešu valodā', termsHead: ['Angļu', 'Krievu', 'Latviešu', 'Identifikators'],
  },
};
const TERMS = [['Receipt', 'Квитанция', 'Kvīts', 'receipt'], ['Local link', 'Локальная связь', 'Vietējā saite', 'local_link'], ['Review', 'Пересмотр', 'Pārskatīšana', 'review'], ['Hold', 'Удержание', 'Aizturēšana', 'hold'], ['Readback', 'Обратное чтение', 'Nolasīšana', 'readback'], ['Acknowledgment', 'Подтверждение получения', 'Saņemšanas apstiprinājums', 'ack']];
export const protocol: Build = (state, locale) => {
  const t = PROTO[locale];
  const overview: Link = { text: t.overview, href: to(locale, 'D03-PROTOCOL/overview'), kind: 'quiet' };
  const mono = (list: string[][]): Row[] => list.map(([first, second, ...rest]) => ({ cells: [{ text: first, code: true }, state === 'states' && /^[a-z_, ]+$/.test(second) ? { text: second, code: true } : second, ...rest] }));
  const table = (id: string, title: string, caption: string, head: string[], list: string[][]): Section => ({ id, title, blocks: [{ kind: 'table', caption, head, rows: mono(list) }] });
  const before = table('before', t.before, t.beforeCaption, t.head, t.beforeRows);
  if (state === 'states') return { title: t.statesTitle, lead: t.statesLead, acts: [overview], sections: [{ ...before, blocks: [...before.blocks, { kind: 'text', text: t.anyTime }] }, table('during', t.during, t.duringCaption, t.head, t.duringRows), { id: 'ends', title: t.ends.title, blocks: [{ kind: 'table', caption: t.ends.caption, head: [t.head[0], t.ends.means], rows: t.ends.rows.map(([name, text]) => ({ cells: [{ text: name, code: true }, text] })) }] }] };
  if (state === 'receipt') return { title: t.receiptTitle, lead: t.receiptLead, acts: [go(locale, 'verify', t.verify), { text: t.overview, href: overview.href }], sections: [facts('carries', t.carries), facts('checking', t.checking)] };
  if (state === 'glossary') return { title: t.glossaryTitle, lead: t.glossaryLead, acts: [overview], sections: [{ id: 'terms', title: t.terms, blocks: [{ kind: 'table', caption: t.termsCaption, head: t.termsHead, rows: TERMS.map(([en, ru, lv, id]) => ({ cells: [en, ru, lv, { text: id, code: true }] })) }] }] };
  return { title: t.title, lead: t.lead, acts: [{ text: t.states, href: to(locale, 'D03-PROTOCOL/states'), kind: 'quiet' }, { text: t.receipt, href: to(locale, 'D03-PROTOCOL/receipt') }, { text: t.glossary, href: to(locale, 'D03-PROTOCOL/glossary') }], sections: [facts('axes', t.axes), table('profiles', t.profiles, t.profCaption, t.profHead, t.profRows)] };
};
