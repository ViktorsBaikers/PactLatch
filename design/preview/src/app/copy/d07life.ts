// D07: two parts of the package's own page in a host's admin, drawn for all ten hosts from their descriptors.
// LIFE: update, disable, move, uninstall, reconnect. AGENTS: the agents admitted to the site, each a separate local subject.
// Every site, address, version, name, revision and moment is fictional. Nothing was tested and no partnership is claimed.
import { agent, money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Link } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Three } from '../spec';
import { at } from '../wire';
import { TRACE, when } from './common';
import { deal } from './deal';
import { HOSTS, PKG_NEXT, PKG_VERSION, hostEntries, hostFrame, pick3, type Host, type HostId } from './hosts';
import { proof } from './proof';

// Where each site answers after the move of the story. Shopify: the shop's new primary domain.
const NEW_DOMAIN: Record<HostId, string> = {
  WP: 'quayharbour.example',
  WOO: 'quayharbour.example',
  DRUPAL: 'library.marlow.example',
  JOOMLA: 'brindlesailing.example',
  WHMCS: 'billing.northgatehosting.example',
  MAGENTO: 'shop.saltmarsh.example',
  PRESTA: 'atelier-rowan.example',
  SHOPIFY: 'shop.ternandtide.example',
  CMS: 'news.oakham.example',
  PRIVATE: 'stores2.fernhill.example',
};
// The only identifier each site has for the agent of the story.
const LOCAL: Record<HostId, string> = {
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
// What a local role carries on a host of this kind (base), and the right a change of the role adds (more). The object comes from HOSTS.
type Kind = 'draft' | 'shop' | 'bill' | 'issue';
const KIND: Record<HostId, Kind> = { WP: 'draft', WOO: 'shop', DRUPAL: 'draft', JOOMLA: 'draft', WHMCS: 'bill', MAGENTO: 'shop', PRESTA: 'shop', SHOPIFY: 'shop', CMS: 'draft', PRIVATE: 'issue' };
const VERBS: Record<Kind, { base: Three; more: Three }> = {
  draft: { base: ['Prepare', 'Подготовить', 'Sagatavot'], more: ['Publish', 'Опубликовать', 'Publicēt'] },
  shop: { base: ['Place', 'Оформить', 'Veikt'], more: ['Cancel', 'Отменить', 'Atcelt'] },
  bill: { base: ['View', 'Просмотреть', 'Skatīt'], more: ['Pay', 'Оплатить', 'Apmaksāt'] },
  issue: { base: ['Prepare', 'Подготовить', 'Sagatavot'], more: ['Confirm', 'Подтвердить', 'Apstiprināt'] },
};
// The field version 2.2.0 needs in the mapping, the revision of the revocation, and the owner's separate grant at the shop (minor units of EUR).
const FIELD = 'observed_at';
const REVISION = '7';
const GRANT = 5000;

type Rows = [string, Cell | Cell[]][];
type Level = Extract<Block, { kind: 'levels' }>['items'][number];
type Ring = 'on' | 'new' | 'off' | 'none';
const only = (on: boolean, rows: Rows): Rows => (on ? rows : []);
const an = (noun: string) => `${/^[aeiou]/.test(noun) ? 'an' : 'a'} ${noun}`;

const words = (locale: Locale) => {
  const x = say3(locale);
  return {
    yes: x('Yes', 'Да', 'Jā'),
    no: x('No', 'Нет', 'Nē'),
    installed: x('Installed version', 'Установленная версия', 'Instalētā versija'),
    next: x('New version', 'Новая версия', 'Jaunā versija'),
    commands: x('New commands', 'Новые команды', 'Jaunas komandas'),
    people: x("People's own sign-in", 'Собственный вход людей', 'Cilvēku pašu pierakstīšanās'),
    untouched: x('Untouched', 'Не затронут', 'Nav skarta'),
    agentsIn: x("Agents' sign-in", 'Вход агентов', 'Aģentu pierakstīšanās'),
    subjects: x('Local subjects', 'Местные субъекты', 'Vietējie subjekti'),
    own: x("Stay the host's own records; none can sign in as an agent", 'Остаются записями самого хоста; войти как агент ни один не может', 'Paliek paša resursdatora ieraksti; neviens nevar pierakstīties kā aģents'),
    history: x('History', 'История', 'Vēsture'),
    kept: x('Kept', 'Сохраняется', 'Saglabājas'),
    receipts: x('Issued receipts', 'Выданные квитанции', 'Izsniegtās kvītis'),
    secret: x('Secret reference', 'Ссылка на секрет', 'Atsauce uz noslēpumu'),
    connection: x('Connection', 'Подключение', 'Savienojums'),
    mapping: x('Mapping', 'Сопоставление', 'Lauku sasaiste'),
    how: x('How it was checked', 'Как проверено', 'Kā pārbaudīts'),
    reconnect: x('Reconnect', 'Подключить снова', 'Pievienot no jauna'),
    check: x('Open the check', 'Открыть проверку', 'Atvērt pārbaudi'),
    signIn: x('Sign in', 'Войти', 'Pierakstīties'),
    local: x('Local name', 'Местное имя', 'Vietējais vārds'),
    role: x('Role given here', 'Роль на этом сайте', 'Šeit piešķirtā loma'),
    state: x('State', 'Состояние', 'Stāvoklis'),
    last: x('Last activity', 'Последняя активность', 'Pēdējā aktivitāte'),
    active: x('Active', 'Активен', 'Aktīvs'),
    publisher: x('Publisher', 'Издатель', 'Izdevējs'),
    owner: x('Owner of the agent', 'Владелец агента', 'Aģenta īpašnieks'),
    v: (n: number) => x(`connection version ${n}`, `версия подключения ${n}`, `savienojuma versija ${n}`),
  };
};

const buildLife =
  (host: Host): AppBuild =>
  (state, locale, w) => {
    const x = say3(locale);
    const t = words(locale);
    const p = proof(locale);
    const d = when(locale);
    const frame = hostFrame(locale, host.id, 'LIFE');
    const pkg = pick3(locale, host.pkg);
    const cap = pick3(locale, host.pkgCap);
    const name = x(`${host.platform} ${pkg}`, `${pkg} для ${host.platform}`, `${host.platform} ${pkg}`);
    // Latvian only: a package word that ends in -a or -e is feminine.
    const fem = /[ae]$/.test(host.pkg[2]);
    const shopify = host.id === 'SHOPIFY';
    const to = NEW_DOMAIN[host.id];
    const open = pick3(locale, host.object.label);
    // A way to a sibling state that no action leads to: a text link, so the page keeps one button.
    const plain = (text: string, other: string): Link => ({ text, href: w.state(other), kind: 'plain' });
    const off = plain(x('Disable', 'Отключить', 'Atspējot'), 'disable-confirm');
    const move = plain(shopify ? x('Change the domain', 'Сменить домен', 'Mainīt domēnu') : x('Move the site', 'Перенести сайт', 'Pārcelt vietni'), 'move');
    const again = plain(t.reconnect, 'reconnect');
    // The PactLatch instance and the issuer do not move with the site.
    const issuer: Cell = { text: `https://id.${host.domain}`, code: true };
    const issuerLabel = x('PactLatch instance and issuer', 'Сервер PactLatch и эмитент', 'PactLatch serveris un izdevējs (emitents)');

    // The base screen, which the question of disabling is asked over.
    const head = {
      title: x(`${name} ${PKG_NEXT}`, `Обновление ${PKG_NEXT}: ${name}`, `${name} ${PKG_NEXT}`),
      lead: x(
        `Version ${PKG_NEXT} is available. Version ${PKG_VERSION} keeps working until you update.`,
        `Доступна версия ${PKG_NEXT}. Версия ${PKG_VERSION} работает, пока вы не обновитесь.`,
        `Pieejama versija ${PKG_NEXT}. Versija ${PKG_VERSION} darbojas, līdz to atjaunināt.`,
      ),
    };
    const body: Block[] = [
      {
        kind: 'facts',
        rows: [
          [t.installed, PKG_VERSION],
          [t.next, PKG_NEXT],
        ],
      },
      { kind: 'head', text: x('What changes', 'Что меняется', 'Kas mainās') },
      {
        kind: 'facts',
        rows: [
          [
            x('Result of an operation', 'Результат операции', 'Darbības rezultāts'),
            x(`Carries the moment the stored object was read back (${FIELD})`, `Содержит момент, когда сохранённый объект был перечитан (${FIELD})`, `Satur brīdi, kad saglabātais objekts tika nolasīts (${FIELD})`),
          ],
          [
            t.mapping,
            x(
              'Checked after the update. An incomplete one blocks new writes',
              'Проверяется после обновления. Неполное блокирует новые операции записи',
              'Tiek pārbaudīta pēc atjaunināšanas. Nepilnīga bloķē jaunas rakstīšanas darbības',
            ),
          ],
          [x('Local subjects, roles, history', 'Местные субъекты, роли, история', 'Vietējie subjekti, lomas, vēsture'), x('Not changed', 'Не меняются', 'Nemainās')],
          ...only(shopify, [
            [x('Access scopes', 'Области доступа', 'Piekļuves tvērumi'), x('Not changed: no new approval is asked in Shopify', 'Не меняются: нового одобрения в Shopify не требуется', 'Nemainās: jauns apstiprinājums Shopify netiek prasīts')],
          ]),
        ],
      },
      { kind: 'head', text: x(`Compatibility with ${host.platform} ${host.version}`, `Совместимость с ${host.platform} ${host.version}`, `Saderība ar ${host.platform} ${host.version}`) },
      p.axes(host),
      {
        kind: 'facts',
        rows: [
          [p.labels.yours, `${host.platform} ${host.version}`],
          [p.labels.adapter, `${cap} ${PKG_NEXT}`],
          [p.labels.tested, p.dates.tested],
          [p.labels.limit, pick3(locale, host.limit)],
        ],
      },
      {
        kind: 'text',
        text: x(
          'A combination that failed its check is shown here before the update, and the update is then not offered.',
          'Сочетание, не прошедшее проверку, показано здесь до обновления, и тогда обновление не предлагается.',
          'Kombinācija, kas pārbaudi neizturēja, tiek parādīta šeit pirms atjaunināšanas, un tad atjauninājums netiek piedāvāts.',
        ),
      },
      p.demo,
    ];

    // The disabled screen, which the question of uninstalling is asked over.
    const offHead = {
      title: x(`${name} disabled`, `Отключено: ${name}`, `${name} ir ${fem ? 'atspējota' : 'atspējots'}`),
      lead: x(
        `PactLatch is switched off at ${host.site}. Agents can no longer sign in here, and people sign in as before.`,
        `PactLatch на сайте ${host.site} отключён. Агенты больше не могут здесь войти, люди входят как раньше.`,
        `PactLatch vietnē ${host.site} ir atspējots. Aģenti šeit vairs nevar pierakstīties, cilvēki pierakstās kā līdz šim.`,
      ),
    };
    const offBody: Block[] = [
      {
        kind: 'facts',
        rows: [
          [t.agentsIn, { text: x('Refused', 'Отклоняется', 'Tiek noraidīta'), tone: 'over' }],
          [t.commands, x('Not accepted', 'Не принимаются', 'Netiek pieņemtas')],
          [t.people, t.untouched],
          [t.subjects, x('Kept with their roles, not in force', 'Сохранены вместе с ролями, не действуют', 'Saglabāti kopā ar lomām, nav spēkā')],
          [t.history, x('Kept by default, readable', 'Сохраняется по умолчанию, доступна для чтения', 'Saglabājas pēc noklusējuma, ir lasāma')],
          [open, x('Still waits. Nothing is sent while PactLatch is off', 'Всё ещё ждёт. Пока PactLatch отключён, ничего не отправляется', 'Joprojām gaida. Kamēr PactLatch ir atspējots, nekas netiek sūtīts')],
          [x('Settings', 'Настройки', 'Iestatījumi'), x('Kept. Enabling checks the connection again', 'Сохранены. При включении связь проверяется заново', 'Saglabāti. Ieslēdzot savienojums tiek pārbaudīts vēlreiz')],
        ],
      },
    ];

    // A site moves to another address or server. A hosted shop does not: its primary domain changes.
    const mv = shopify
      ? {
          title: x(`New domain for ${host.site}`, `Новый основной домен: ${host.site}`, `Jauns primārais domēns: ${host.site}`),
          lead: x(
            'A hosted shop does not move to another server: its primary domain changes. New commands pause, and no agent is admitted at the new domain before it is checked.',
            'Размещённый магазин не переезжает на другой сервер: меняется его основной домен. Новые команды приостанавливаются, и ни один агент не допускается на новом домене до его проверки.',
            'Mitināts veikals nepārceļas uz citu serveri: mainās tā primārais domēns. Jaunas komandas tiek apturētas, un neviens aģents netiek pielaists jaunajā domēnā, pirms tas pārbaudīts.',
          ),
          pause: x(
            'New commands, from your confirmation until the new domain passes its check',
            'Новые команды: с вашего подтверждения и до успешной проверки нового домена',
            'Jaunas komandas: no jūsu apstiprinājuma līdz jaunā domēna sekmīgai pārbaudei',
          ),
          file: x(
            'Nothing has to: the settings stay with the app. An export without secrets is offered as a copy',
            'Ничего переносить не нужно: настройки остаются у приложения. Экспорт без секретов предлагается как копия',
            'Nekas nav jāpārnes: iestatījumi paliek pie lietotnes. Eksports bez noslēpumiem tiek piedāvāts kā kopija',
          ),
          carried: x("Stays with the shop's own data", 'Остаётся с данными самого магазина', 'Paliek ar paša veikala datiem'),
          again: x(
            'The secret reference, only if the app is installed again',
            'Ссылка на секрет: только если приложение устанавливается заново',
            'Atsauce uz noslēpumu: tikai tad, ja lietotne tiek instalēta no jauna',
          ),
          checked: x('The new domain, against the published metadata', 'Новый домен: по опубликованным метаданным', 'Jauno domēnu: pēc publicētajiem metadatiem'),
          old: x('Old domain', 'Старый домен', 'Vecais domēns'),
          field: x('New primary domain', 'Новый основной домен', 'Jaunais primārais domēns'),
          value: to,
          hint: x(
            'The domain agents will use. It must serve the published metadata.',
            'Домен, которым будут пользоваться агенты. По нему должны отдаваться опубликованные метаданные.',
            'Domēns, ko izmantos aģenti. Tajā jābūt pieejamiem publicētajiem metadatiem.',
          ),
          submit: x('Change the domain', 'Сменить домен', 'Mainīt domēnu'),
          cancel: x('Keep the domain', 'Оставить домен', 'Paturēt domēnu'),
          done: x(`${host.site}: domain changed`, `Основной домен изменён: ${host.site}`, `Primārais domēns mainīts: ${host.site}`),
          doneLead: x(
            `${host.site} now answers at ${to}. The new domain was checked against the published metadata before any agent was admitted again.`,
            `Магазин ${host.site} теперь отвечает на домене ${to}. Новый домен проверен по опубликованным метаданным до того, как агенты были допущены снова.`,
            `Veikals ${host.site} tagad atbild domēnā ${to}. Jaunais domēns pārbaudīts pēc publicētajiem metadatiem, pirms aģenti tika pielaisti atkal.`,
          ),
          match: x('Match the new domain', 'Совпадают с новым доменом', 'Sakrīt ar jauno domēnu'),
          came: x("Stayed with the shop's own data, unchanged", 'Остались с данными самого магазина, без изменений', 'Palika ar paša veikala datiem, bez izmaiņām'),
          secret: x('Unchanged: the app was not installed again', 'Без изменений: приложение заново не устанавливалось', 'Bez izmaiņām: lietotne nav instalēta no jauna'),
        }
      : {
          title: x(`Move ${host.site}`, `Перенос сайта ${host.site}`, `Vietnes ${host.site} pārcelšana`),
          lead: x(
            'A move to another address or server keeps the connection. New commands pause, and no agent is admitted at the new address before it is checked.',
            'Перенос на другой адрес или сервер сохраняет подключение. Новые команды приостанавливаются, и ни один агент не допускается по новому адресу до его проверки.',
            'Pārcelšana uz citu adresi vai serveri saglabā savienojumu. Jaunas komandas tiek apturētas, un neviens aģents netiek pielaists jaunajā adresē, pirms tā pārbaudīta.',
          ),
          pause: x(
            'New commands, from your confirmation until the new address passes its check',
            'Новые команды: с вашего подтверждения и до успешной проверки нового адреса',
            'Jaunas komandas: no jūsu apstiprinājuma līdz jaunās adreses sekmīgai pārbaudei',
          ),
          file: x(
            'Settings without secrets: an export file you import at the new place',
            'Настройки без секретов: файл экспорта, который вы импортируете на новом месте',
            'Iestatījumi bez noslēpumiem: eksporta fails, ko importējat jaunajā vietā',
          ),
          carried: x("Travels with the host's own data", 'Переносится с данными самого хоста', 'Ceļo ar paša resursdatora datiem'),
          again: x(
            'The secret reference: the name of the secret at the new place, never its value',
            'Ссылка на секрет: имя секрета на новом месте, но не его значение',
            'Atsauce uz noslēpumu: noslēpuma nosaukums jaunajā vietā, nevis tā vērtība',
          ),
          checked: x('The new address, against the published metadata', 'Новый адрес: по опубликованным метаданным', 'Jauno adresi: pēc publicētajiem metadatiem'),
          old: x('Old address', 'Старый адрес', 'Vecā adrese'),
          field: x('New address', 'Новый адрес', 'Jaunā adrese'),
          value: `https://${to}`,
          hint: x(
            'The address agents will use. It must serve the published metadata.',
            'Адрес, которым будут пользоваться агенты. По нему должны отдаваться опубликованные метаданные.',
            'Adrese, ko izmantos aģenti. Tajā jābūt pieejamiem publicētajiem metadatiem.',
          ),
          submit: x('Start the move', 'Начать перенос', 'Sākt pārcelšanu'),
          cancel: x('Do not move', 'Не переносить', 'Nepārcelt'),
          done: x(`${host.site} moved`, `Сайт перенесён: ${host.site}`, `Vietne pārcelta: ${host.site}`),
          doneLead: x(
            `${host.site} now answers at ${to}. The new address was checked against the published metadata before any agent was admitted again.`,
            `Сайт ${host.site} теперь отвечает по адресу ${to}. Новый адрес проверен по опубликованным метаданным до того, как агенты были допущены снова.`,
            `Vietne ${host.site} tagad atbild adresē ${to}. Jaunā adrese pārbaudīta pēc publicētajiem metadatiem, pirms aģenti tika pielaisti atkal.`,
          ),
          match: x('Match the new address', 'Совпадают с новым адресом', 'Sakrīt ar jauno adresi'),
          came: x("Came with the host's own data, unchanged", 'Перенесены с данными самого хоста, без изменений', 'Atnāca ar paša resursdatora datiem, bez izmaiņām'),
          secret: x('Entered again at the new place', 'Введена заново на новом месте', 'Ievadīta no jauna jaunajā vietā'),
        };

    const common: Record<string, () => AppSpec> = {
      'update-available': () => ({
        ...head,
        frame,
        blocks: body,
        acts: { update: x(`Update to ${PKG_NEXT}`, `Обновить до ${PKG_NEXT}`, `Atjaunināt uz ${PKG_NEXT}`) },
        extra: [off, move, again],
      }),
      updating: () => ({
        title: x(`Updating the ${name}`, `Идёт обновление: ${name}`, `Atjaunināšana: ${name}`),
        lead: x(
          'New commands wait until the update ends. A command accepted earlier keeps its one result.',
          'Новые команды ждут конца обновления. У команды, принятой раньше, остаётся один результат.',
          'Jaunas komandas gaida atjaunināšanas beigas. Agrāk pieņemtai komandai paliek viens rezultāts.',
        ),
        frame,
        blocks: [
          {
            kind: 'busy',
            text: x(`Installing ${PKG_NEXT}, then checking the connection again.`, `Устанавливаем ${PKG_NEXT}, затем заново проверяем связь.`, `Instalē ${PKG_NEXT}, pēc tam vēlreiz pārbauda savienojumu.`),
            rows: 3,
          },
          {
            kind: 'facts',
            rows: [
              [
                x('Previous version', 'Прежняя версия', 'Iepriekšējā versija'),
                x(`${PKG_VERSION}, kept until the check passes`, `${PKG_VERSION}, хранится до успешной проверки`, `${PKG_VERSION}, glabājas līdz sekmīgai pārbaudei`),
              ],
              [t.commands, x('Wait', 'Ждут', 'Gaida')],
              [t.people, t.untouched],
            ],
          },
        ],
        events: {
          ok: x(
            `Version ${PKG_NEXT} installed`,
            `Версия ${PKG_NEXT} установлена`,
            `Versija ${PKG_NEXT} instalēta`,
          ),
          failed: x(
            `Failed: ${PKG_VERSION} restored`,
            `Сбой: возвращена ${PKG_VERSION}`,
            `Kļūme: atjaunota ${PKG_VERSION}`,
          ),
        },
      }),
      updated: () => ({
        title: x(`${name} updated`, `Обновлено до ${PKG_NEXT}: ${name}`, `Atjauninājums uzstādīts: ${name}`),
        lead: x(
          `Version ${PKG_NEXT} is installed, and the connection was checked again after the update.`,
          `Версия ${PKG_NEXT} установлена, связь после обновления проверена заново.`,
          `Versija ${PKG_NEXT} ir instalēta, un savienojums pēc atjaunināšanas pārbaudīts vēlreiz.`,
        ),
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [t.installed, PKG_NEXT],
              [x('Connection check', 'Проверка связи', 'Savienojuma pārbaude'), [{ text: x('Passed again', 'Пройдена заново', 'Izturēta vēlreiz'), tone: 'held' }, d.now]],
              [
                t.how,
                x(
                  'Your PactLatch instance answered, and the issuer matched the settings',
                  'Ваш сервер PactLatch ответил, эмитент совпал с настройками',
                  'Jūsu PactLatch serveris atbildēja, un izdevējs (emitents) sakrita ar iestatījumiem',
                ),
              ],
              [t.mapping, { text: x('Complete', 'Полное', 'Pilnīga'), tone: 'held' }],
              [t.subjects, x('The same ones: none created, none lost', 'Те же: ни один не создан и не потерян', 'Tie paši: neviens nav izveidots vai zaudēts')],
              [x('Commands during the update', 'Команды во время обновления', 'Komandas atjaunināšanas laikā'), x('None duplicated', 'Ни одна не продублирована', 'Neviena nav dublēta')],
            ],
          },
        ],
        acts: { check: t.check },
        extra: [off, move],
      }),
      'update-failed': () => ({
        title: x(`${name} not updated`, `Обновление не установлено: ${name}`, `Atjauninājums nav uzstādīts: ${name}`),
        lead: x(
          `Version ${PKG_NEXT} was not installed. Version ${PKG_VERSION} is restored and works as before.`,
          `Версия ${PKG_NEXT} не установлена. Версия ${PKG_VERSION} восстановлена и работает как прежде.`,
          `Versija ${PKG_NEXT} nav instalēta. Versija ${PKG_VERSION} ir atjaunota un darbojas kā iepriekš.`,
        ),
        frame,
        top: [
          {
            kind: 'notice',
            alert: true,
            title: x('Nothing was lost and nothing ran twice', 'Ничего не потеряно, и ничто не выполнено дважды', 'Nekas nav zaudēts, un nekas nav izpildīts divreiz'),
            text: x(
              'Commands that waited during the update run once, on the restored version.',
              'Команды, ждавшие во время обновления, выполняются один раз, на восстановленной версии.',
              'Komandas, kas gaidīja atjaunināšanas laikā, tiek izpildītas vienreiz, atjaunotajā versijā.',
            ),
          },
        ],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('What failed', 'Что не удалось', 'Kas neizdevās'), x('The check of the connection after the install', 'Проверка связи после установки', 'Savienojuma pārbaude pēc instalēšanas')],
              [x('Restored', 'Восстановлено', 'Atjaunots'), { text: x(`Version ${PKG_VERSION}`, `Версия ${PKG_VERSION}`, `Versija ${PKG_VERSION}`), tone: 'held' }],
              [x('Duplicated commands', 'Продублированные команды', 'Dublētas komandas'), x('None', 'Нет', 'Nav')],
              [x('Settings, local subjects, history', 'Настройки, местные субъекты, история', 'Iestatījumi, vietējie subjekti, vēsture'), x('Unchanged', 'Без изменений', 'Bez izmaiņām')],
              [x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'), { text: TRACE, code: true }],
            ],
          },
        ],
        acts: { retry: x('Back to the update', 'Вернуться к обновлению', 'Atpakaļ pie atjauninājuma') },
      }),
      'mapping-incomplete': () => ({
        title: x(`${host.platform} mapping is incomplete`, `Сопоставление неполное: ${name}`, `Lauku sasaiste nav pilnīga: ${name}`),
        lead: x(
          `Version ${PKG_NEXT} needs one field that the mapping of this site does not have. Until it is mapped, new writes are blocked.`,
          `Версии ${PKG_NEXT} нужно поле, которого нет в сопоставлении этого сайта. Пока оно не сопоставлено, новые операции записи заблокированы.`,
          `Versijai ${PKG_NEXT} vajag lauku, kura šīs vietnes lauku sasaistē nav. Kamēr tas nav sasaistīts, jaunas rakstīšanas darbības ir bloķētas.`,
        ),
        frame,
        top: [
          {
            kind: 'notice',
            alert: true,
            title: x('New writes are blocked', 'Новые операции записи заблокированы', 'Jaunas rakstīšanas darbības ir bloķētas'),
            text: x(
              'Nothing was written with an incomplete mapping. Sign-in, reading and the history work.',
              'С неполным сопоставлением ничего не записано. Вход, чтение и история работают.',
              'Ar nepilnīgu sasaisti nekas nav ierakstīts. Pierakstīšanās, lasīšana un vēsture darbojas.',
            ),
          },
        ],
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Missing field', 'Недостающее поле', 'Trūkstošais lauks'), { text: FIELD, code: true }],
              [
                x('What it is', 'Что это', 'Kas tas ir'),
                x(
                  `The moment the stored object (${host.object.one[0]}) was read back`,
                  `Момент, когда сохранённый объект (${host.object.one[1]}) был перечитан`,
                  `Brīdis, kad saglabātais objekts (${host.object.one[2]}) tika nolasīts`,
                ),
              ],
              [x('New writes', 'Новые операции записи', 'Jaunas rakstīšanas darbības'), { text: x('Blocked', 'Заблокированы', 'Bloķētas'), tone: 'alert' }],
              [x('Sign-in and reading', 'Вход и чтение', 'Pierakstīšanās un lasīšana'), x('Work', 'Работают', 'Darbojas')],
              [t.history, x('Readable', 'Доступна для чтения', 'Lasāma')],
              [t.installed, PKG_NEXT],
              [
                x('To lift the block', 'Чтобы снять блокировку', 'Lai noņemtu bloķēšanu'),
                x(
                  'Map the field in setup. The mapping is then checked again',
                  'Сопоставьте поле в настройке. После этого сопоставление проверяется заново',
                  'Sasaistiet lauku iestatīšanā. Pēc tam sasaiste tiek pārbaudīta vēlreiz',
                ),
              ],
            ],
          },
        ],
        extra: [{ text: x('Open setup', 'Открыть настройку', 'Atvērt iestatīšanu'), href: at(locale, `D07-${host.id}-SETUP/check-ok`), kind: 'quiet' }],
      }),
      'disable-confirm': () => ({
        ...head,
        frame,
        blocks: body,
        dialog: {
          title: x(`Disable the ${pkg} at ${host.site}?`, `Отключить ${pkg} на сайте ${host.site}?`, `Atspējot PactLatch vietnē ${host.site}?`),
          text: x(
            'New commands stop first. One operation is still open: it stays as it is and is not sent while PactLatch is off.',
            'Сначала останавливаются новые команды. Одна операция ещё открыта: она остаётся как есть и не отправляется, пока PactLatch отключён.',
            'Vispirms apstājas jaunas komandas. Viena darbība vēl ir atvērta: tā paliek, kā ir, un netiek sūtīta, kamēr PactLatch ir atspējots.',
          ),
          ends: [
            [t.commands, x('Stop first', 'Останавливаются первыми', 'Apstājas vispirms')],
            [open, x('Waits for a decision and is not sent', 'Ждёт решения и не отправляется', 'Gaida lēmumu, un nosūtīšana nenotiek')],
            [t.agentsIn, x('Refused from now on', 'С этого момента отклоняется', 'No šī brīža tiek noraidīta')],
            [t.people, t.untouched],
            [t.history, t.kept],
            [x('Export', 'Экспорт', 'Eksports'), x('Settings without secrets and the journal, as a file', 'Настройки без секретов и журнал, файлом', 'Iestatījumi bez noslēpumiem un žurnāls, kā fails')],
          ],
        },
        acts: { disable: { text: x('Disable', 'Отключить', 'Atspējot'), kind: 'ink' } },
        extra: [
          { text: x('Export first', 'Сначала экспорт', 'Vispirms eksportēt'), href: at(locale, `D07-${host.id}-LOG/entries`), kind: 'quiet' },
          { text: x('Keep it on', 'Оставить включённым', 'Atstāt ieslēgtu'), href: w.state('update-available'), kind: 'quiet', focus: true },
        ],
      }),
      disabled: () => ({
        ...offHead,
        frame,
        blocks: offBody,
        acts: { enable: x('Enable', 'Включить', 'Ieslēgt'), uninstall: { text: x('Uninstall', 'Удалить', 'Atinstalēt'), kind: 'quiet' } },
        extra: [move],
      }),
      'uninstall-confirm': () => ({
        ...offHead,
        frame,
        blocks: offBody,
        dialog: {
          title: x(`Uninstall the ${pkg} from ${host.site}?`, `Удалить ${pkg} с сайта ${host.site}?`, `Noņemt PactLatch no vietnes ${host.site}?`),
          text: x(
            'The history is kept. It can be erased afterwards from the page of the removed package, and erasing cannot be undone.',
            'История сохраняется. Стереть её можно потом, на странице удалённого пакета, и стирание нельзя отменить.',
            'Vēsture saglabājas. Pēc tam to var dzēst noņemtās pakotnes lapā, un dzēšanu nevar atsaukt.',
          ),
          ends: [
            shopify
              ? [
                  x('Connection data', 'Данные подключения', 'Savienojuma dati'),
                  x('Deleted at once: the access token, the shop link and the settings', 'Удаляются сразу: токен доступа, связь с магазином и настройки', 'Tiek dzēsti uzreiz: piekļuves pilnvara, saite ar veikalu un iestatījumi'),
                ]
              : [x('Settings and the secret reference', 'Настройки и ссылка на секрет', 'Iestatījumi un atsauce uz noslēpumu'), x('Removed', 'Удаляются', 'Tiek noņemti')],
            [t.subjects, t.own],
            [t.history, x('Kept. It can be erased afterwards', 'Сохраняется. Стереть её можно потом', 'Saglabājas. To var dzēst vēlāk')],
            [t.receipts, x('Stay verifiable without this site', 'Остаются проверяемыми без этого сайта', 'Paliek pārbaudāmas bez šīs vietnes')],
            [t.people, t.untouched],
          ],
        },
        acts: { uninstall: { text: x('Uninstall, keep history', 'Удалить, историю оставить', 'Noņemt, vēsturi paturēt'), kind: 'ink' } },
        extra: [{ text: x('Keep it installed', 'Не удалять', 'Atstāt instalētu'), href: w.state('disabled'), kind: 'quiet', focus: true }],
      }),
      removed: () => ({
        title: x(`${name} removed`, `Удалено: ${name}`, `${name} ir ${fem ? 'noņemta' : 'noņemts'}`),
        lead: x(
          `PactLatch no longer runs at ${host.site}. Receipts issued earlier stay verifiable without this site.`,
          `PactLatch на сайте ${host.site} больше не работает. Выданные раньше квитанции остаются проверяемыми без этого сайта.`,
          `PactLatch vietnē ${host.site} vairs nedarbojas. Agrāk izsniegtās kvītis paliek pārbaudāmas bez šīs vietnes.`,
        ),
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [t.receipts, { text: x('Verifiable without this site', 'Проверяемы без этого сайта', 'Pārbaudāmas bez šīs vietnes'), tone: 'held' }],
              [
                x('How a receipt is verified', 'Как проверяется квитанция', 'Kā pārbauda kvīti'),
                x("By its signature and the issuer's published key", 'По её подписи и опубликованному ключу эмитента', 'Pēc tās paraksta un izdevēja (emitenta) publicētās atslēgas'),
              ],
              [t.history, x('Kept', 'Сохранена', 'Saglabāta')],
              [
                x('Erasing the history', 'Стирание истории', 'Vēstures dzēšana'),
                x(
                  'Done from this page, by a separate decision of yours. It cannot be undone',
                  'Выполняется с этой страницы, отдельным вашим решением. Отменить его нельзя',
                  'Notiek no šīs lapas ar atsevišķu jūsu lēmumu. To nevar atsaukt',
                ),
              ],
              [t.subjects, t.own],
              [t.agentsIn, x('Not possible here', 'Здесь невозможен', 'Šeit nav iespējama')],
              [t.people, t.untouched],
              [t.connection, { text: x(`Ended: ${t.v(2)}`, `Завершено: ${t.v(2)}`, `Beidzies: ${t.v(2)}`), tone: 'over' }],
              ...only(shopify, [[x('Connection data', 'Данные подключения', 'Savienojuma dati'), x('Deleted with the app', 'Удалены вместе с приложением', 'Dzēsti kopā ar lietotni')]]),
            ],
          },
        ],
        acts: { reconnect: t.reconnect },
        extra: shopify ? [plain(x('What was deleted', 'Что удалено', 'Kas izdzēsts'), 'data-deleted')] : [],
      }),
      move: () => ({
        title: mv.title,
        lead: mv.lead,
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Pauses', 'Приостанавливается', 'Tiek apturēts'), mv.pause],
              [x('Travels as a file', 'Переносится файлом', 'Ceļo kā fails'), mv.file],
              [mv.carried, x('Local subjects, roles and history', 'Местные субъекты, роли и история', 'Vietējie subjekti, lomas un vēsture')],
              [x('Entered again', 'Вводится заново', 'Jāievada no jauna'), mv.again],
              [x('Checked before agents return', 'Проверяется до возвращения агентов', 'Pārbauda, pirms aģenti atgriežas'), mv.checked],
              [t.subjects, x('Each stays the same one: no duplicate accounts', 'Каждый остаётся тем же: дублей учётных записей нет', 'Katrs paliek tas pats: kontu dublikātu nav')],
              [mv.old, [{ text: host.domain, code: true }, x('Stops answering agents', 'Перестаёт отвечать агентам', 'Pārstāj atbildēt aģentiem')]],
              [issuerLabel, [issuer, x("Stay at their address: only the site's address changes", 'Остаются по своему адресу: меняется только адрес сайта', 'Paliek savā adresē: mainās tikai vietnes adrese')]],
            ],
          },
          {
            kind: 'form',
            fields: [{ name: 'address', label: mv.field, value: mv.value, code: true, required: true, hint: mv.hint }],
            action: w.to('confirm-move'),
            submit: mv.submit,
            cancel: { text: mv.cancel, href: w.state('update-available'), kind: 'quiet' },
            note: x(
              'New commands pause when you start. The export file holds no secret.',
              'Новые команды приостанавливаются с началом переноса. В файле экспорта нет секретов.',
              'Jaunas komandas tiek apturētas, kad sākat. Eksporta failā noslēpumu nav.',
            ),
          },
        ],
      }),
      moved: () => ({
        title: mv.done,
        lead: mv.doneLead,
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [mv.field, { text: to, code: true }],
              [x('Published metadata', 'Опубликованные метаданные', 'Publicētie metadati'), [{ text: mv.match, tone: 'held' }, d.now]],
              [
                t.how,
                x(
                  'Read from the new address and compared with the issuer and the keys in the settings',
                  'Прочитаны с нового адреса и сверены с эмитентом и ключами из настроек',
                  'Nolasīti no jaunās adreses un salīdzināti ar izdevēju (emitentu) un atslēgām iestatījumos',
                ),
              ],
              [x('Agents', 'Агенты', 'Aģenti'), { text: x('Admitted again', 'Снова допускаются', 'Atkal tiek pielaisti'), tone: 'lit' }],
              [t.subjects, x('The same 3: none created twice', 'Те же 3: ни один не создан дважды', 'Tie paši 3: neviens nav izveidots divreiz')],
              [x('Roles and history', 'Роли и история', 'Lomas un vēsture'), mv.came],
              [t.secret, mv.secret],
              [mv.old, [{ text: host.domain, code: true }, { text: x('No longer answers agents', 'Агентам больше не отвечает', 'Aģentiem vairs neatbild'), tone: 'over' }]],
              [issuerLabel, [issuer, x("Stayed at their address: only the site's address changed", 'Остались по своему адресу: изменился только адрес сайта', 'Palika savā adresē: mainījās tikai vietnes adrese')]],
              [t.connection, x(`Not changed by the move: ${t.v(2)}`, `При переносе не изменилось: ${t.v(2)}`, `Pārceļot nemainījās: ${t.v(2)}`)],
            ],
          },
        ],
        acts: { check: x('Open the address check', 'Открыть проверку адреса', 'Atvērt adreses pārbaudi') },
        extra: [off],
      }),
      reconnect: () => ({
        title: x(`Reconnect ${host.site}`, `Повторное подключение: ${host.site}`, `Atkārtota pievienošana: ${host.site}`),
        lead: x(
          `Reconnecting creates the next version of the connection: ${t.v(3)}. Nothing of ${t.v(2)} returns by itself.`,
          `Повторное подключение создаёт следующую версию: ${t.v(3)}. Из прежней (${t.v(2)}) само ничего не возвращается.`,
          `Atkārtota pievienošana izveido nākamo versiju: ${t.v(3)}. No iepriekšējās (${t.v(2)}) nekas neatgriežas pats.`,
        ),
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('New connection', 'Новое подключение', 'Jaunais savienojums'), x(`Created on connect: ${t.v(3)}`, `Создаётся при подключении: ${t.v(3)}`, `Tiek izveidots pievienojot: ${t.v(3)}`)],
              [x('Earlier connection', 'Прежнее подключение', 'Iepriekšējais savienojums'), { text: x(`Ended: ${t.v(2)}`, `Завершено: ${t.v(2)}`, `Beidzies: ${t.v(2)}`), tone: 'over' }],
              [x('Earlier local subjects', 'Прежние местные субъекты', 'Agrākie vietējie subjekti'), x("3 found in the host's own data", '3 найдены в данных самого хоста', '3 atrasti paša resursdatora datos')],
              [
                x('One agent, one subject', 'Один агент, один субъект', 'Viens aģents, viens subjekts'),
                x(
                  'One agent never has two open subjects at this site',
                  'У одного агента на этом сайте никогда нет двух открытых субъектов',
                  'Vienam aģentam šajā vietnē nekad nav divu atvērtu subjektu',
                ),
              ],
              [x('Rights', 'Права', 'Tiesības'), x('Every right is asked for again', 'Каждое право запрашивается заново', 'Katra tiesība tiek prasīta no jauna')],
              [t.secret, x('Entered again on the next step', 'Вводится заново на следующем шаге', 'Jāievada no jauna nākamajā solī')],
            ],
          },
          {
            kind: 'form',
            fields: [
              {
                name: 'subjects',
                label: x('Earlier local subjects', 'Прежние местные субъекты', 'Agrākie vietējie subjekti'),
                value: 'reuse',
                required: true,
                choices: [
                  [
                    'reuse',
                    x('Reuse the earlier local subjects', 'Использовать прежних местных субъектов', 'Izmantot agrākos vietējos subjektus'),
                    x(
                      'An agent that proves it is the same one gets its earlier subject and history back.',
                      'Агент, доказавший, что он тот же, получает прежнего субъекта и его историю.',
                      'Aģents, kas pierāda, ka ir tas pats, atgūst agrāko subjektu un tā vēsturi.',
                    ),
                  ],
                  [
                    'none',
                    x('Start with none', 'Начать без них', 'Sākt bez tiem'),
                    x(
                      'Agents register again and get new local subjects. The earlier ones stay closed records and are not linked to the new ones.',
                      'Агенты регистрируются заново и получают новых местных субъектов. Прежние остаются закрытыми записями и с новыми не связываются.',
                      'Aģenti reģistrējas no jauna un saņem jaunus vietējos subjektus. Agrākie paliek slēgti ieraksti un ar jaunajiem netiek saistīti.',
                    ),
                  ],
                ],
                hint: x(
                  'Only this site decides this. Reuse is preselected, and you can change it.',
                  'Это решает только этот сайт. Заранее выбрано использование прежних, выбор можно изменить.',
                  'To izlemj tikai šī vietne. Iepriekš izvēlēta agrāko izmantošana, un izvēli var mainīt.',
                ),
              },
            ],
            action: w.to('connect'),
            submit: x('Continue to connect', 'Перейти к подключению', 'Turpināt pievienošanu'),
            cancel: { text: x('Not now', 'Не сейчас', 'Ne tagad'), href: w.state('removed'), kind: 'quiet' },
          },
        ],
      }),
    };

    const extra: Partial<Record<HostId, Record<string, () => AppSpec>>> = {
      SHOPIFY: {
        'access-revoked': () => ({
          title: x('Access revoked in Shopify', 'Доступ отозван в Shopify', 'Piekļuve atsaukta Shopify'),
          lead: x(
            `The access of the app to ${host.site} was revoked in the Shopify admin. New commands have stopped.`,
            `Доступ приложения к магазину ${host.site} отозван в админке Shopify. Новые команды остановлены.`,
            `Lietotnes piekļuve veikalam ${host.site} ir atsaukta Shopify administrācijā. Jaunas komandas ir apturētas.`,
          ),
          frame,
          blocks: [
            {
              kind: 'facts',
              rows: [
                [x('Access', 'Доступ', 'Piekļuve'), { text: x('Revoked in Shopify', 'Отозван в Shopify', 'Atsaukta Shopify'), tone: 'over' }],
                [x('Known since', 'Известно с', 'Zināms kopš'), d.earlier],
                [t.commands, { text: x('Stopped', 'Остановлены', 'Apturētas'), tone: 'over' }],
                [
                  x('Operations already sent', 'Уже отправленные операции', 'Jau nosūtītās darbības'),
                  x('Not repeated. Their results stay readable', 'Не повторяются. Их результаты остаются доступными для чтения', 'Netiek atkārtotas. To rezultāti paliek lasāmi'),
                ],
                [t.agentsIn, x('Refused', 'Отклоняется', 'Tiek noraidīta')],
                [x("Customers' own sign-in", 'Собственный вход покупателей', 'Klientu pašu pierakstīšanās'), t.untouched],
                [t.history, t.kept],
                [
                  x('To continue', 'Чтобы продолжить', 'Lai turpinātu'),
                  x(
                    'Reconnect: access is asked for in Shopify again, and a new version of the connection is created',
                    'Подключите снова: доступ в Shopify запрашивается заново, создаётся новая версия подключения',
                    'Pievienojiet no jauna: piekļuve Shopify tiek prasīta vēlreiz, un tiek izveidota jauna savienojuma versija',
                  ),
                ],
              ],
            },
          ],
          acts: { reconnect: t.reconnect },
        }),
        'data-deleted': () => ({
          title: x('Shopify connection data deleted', 'Данные подключения Shopify удалены', 'Shopify savienojuma dati ir dzēsti'),
          lead: x(
            `The app was uninstalled from ${host.site}, and the data of the connection was deleted with it.`,
            `Приложение удалено из магазина ${host.site}, и вместе с ним удалены данные подключения.`,
            `Lietotne ir noņemta no veikala ${host.site}, un kopā ar to dzēsti savienojuma dati.`,
          ),
          frame,
          blocks: [
            {
              kind: 'facts',
              rows: [
                [
                  x('Deleted', 'Удалено', 'Dzēsts'),
                  x(
                    'The access token, the shop link, the webhook subscriptions and the settings',
                    'Токен доступа, связь с магазином, подписки на вебхуки и настройки',
                    'Piekļuves pilnvara, saite ar veikalu, tīmekļa aizķeru abonementi un iestatījumi',
                  ),
                ],
                [x('When', 'Когда', 'Kad'), d.now],
                [t.receipts, x('Kept by their holders and verifiable without this shop', 'Остаются у получателей и проверяемы без этого магазина', 'Paliek pie saņēmējiem un ir pārbaudāmas bez šī veikala')],
                [t.history, x('Kept at your PactLatch instance', 'Сохранена на вашем сервере PactLatch', 'Saglabāta jūsu PactLatch serverī')],
                [x('Customers and orders in Shopify', 'Покупатели и заказы в Shopify', 'Klienti un pasūtījumi Shopify'), x('Not touched', 'Не затронуты', 'Nav skarti')],
                [t.agentsIn, x('Not possible at this shop', 'В этом магазине невозможен', 'Šajā veikalā nav iespējama')],
              ],
            },
          ],
          extra: [again],
        }),
      },
    };
    return (extra[host.id]?.[state] ?? common[state])?.();
  };

const buildAgents =
  (host: Host): AppBuild =>
  (state, locale, w) => {
    const x = say3(locale);
    const t = words(locale);
    const p = proof(locale);
    const d = when(locale);
    const moments = deal(locale).at;
    const frame = hostFrame(locale, host.id, 'AGENTS');
    const pkg = pick3(locale, host.pkg);
    const local = LOCAL[host.id];
    const stem = local.split('-')[0];
    const role = pick3(locale, host.agentRole);
    const admin = pick3(locale, host.adminRole);
    const woo = host.id === 'WOO';
    const limit = money(GRANT, locale);
    const upTo = x(`Up to ${limit}`, `До ${limit}`, `Līdz ${limit}`);
    const verbs = VERBS[KIND[host.id]];
    const right = (verb: Three) => x(`${verb[0]} ${an(host.object.acc[0])}`, `${verb[1]} ${host.object.acc[1]}`, `${verb[2]} ${host.object.acc[2]}`);
    const base = right(verbs.base);
    const more = right(verbs.more);
    const never: Cell = { text: x('Never', 'Никогда', 'Nekad'), withheld: true };
    const title = x(`Agents at ${host.site}`, `Агенты на сайте ${host.site}`, `Aģenti vietnē ${host.site}`);
    const back: Link = { text: x('Back to the list', 'К списку агентов', 'Atpakaļ pie saraksta'), href: w.state('list'), kind: 'quiet' };
    const did = x(`Operation: ${pick3(locale, host.object.label)}`, `Операция: ${pick3(locale, host.object.label)}`, `Darbība: ${pick3(locale, host.object.label)}`);
    const forumRole = pick3(locale, HOSTS.WP.agentRole);
    const wp = host.id === 'WP';
    // One name and one sentence per profile, from the registry.
    const L = p.profiles;
    const three = x(`${L.l2.name}, ${L.l3.name} and ${L.l4.name}`, `${L.l2.name}, ${L.l3.name} и ${L.l4.name}`, `${L.l2.name}, ${L.l3.name} un ${L.l4.name}`);
    const once = x("Only with the owner's one-time approval", 'Только с разовым разрешением владельца', 'Tikai ar īpašnieka vienreizēju atļauju');
    // Each event of the story has its own minute. The profiles were added at d.yesterday; the operation takes its moment from the deal.
    const day = {
      role: x('28 Dec 2026, 16:30 EET', '28 декабря 2026, 16:30 EET', '2026. gada 28. decembrī, 16:30 EET'),
      granted: x('28 Dec 2026, 10:15 EET', '28 декабря 2026, 10:15 EET', '2026. gada 28. decembrī, 10:15 EET'),
      signIn: x('29 Dec 2026, 13:20 EET', '29 декабря 2026, 13:20 EET', '2026. gada 29. decembrī, 13:20 EET'),
    };
    const signed = { time: day.signIn, who: local, what: x('Signed in', 'Вход выполнен', 'Pierakstījās') };
    const acted = { time: moments.offered, who: local, what: did };
    // At the shop the journal is the path from the forum: the same local subject from registration to its first order.
    const journal = woo
      ? [
          {
            time: d.registered,
            who: HOSTS.WP.site,
            what: x(
              `Registered as ${local}, forum role ${forumRole}. ${L.l1.name} only: ${t.v(1)}`,
              `Зарегистрирован как ${local}, роль на форуме «${forumRole}». Только ${L.l1.name}: ${t.v(1)}`,
              `Reģistrēts kā ${local}, loma forumā «${forumRole}». Tikai ${L.l1.name}: ${t.v(1)}`,
            ),
          },
          {
            time: d.yesterday,
            who: host.site,
            what: x(
              `${three} added in one step: ${t.v(2)}. The same local subject, shop role ${role}, no right to order`,
              `${three} добавлены за один шаг: ${t.v(2)}. Тот же местный субъект, роль в магазине «${role}», права на заказ нет`,
              `${three} pievienoti vienā solī: ${t.v(2)}. Tas pats vietējais subjekts, loma veikalā «${role}», tiesību pasūtīt nav`,
            ),
          },
          { time: day.granted, who: t.owner, what: x(`Granted separately: order up to ${limit}`, `Отдельно разрешено: заказ до ${limit}`, `Atsevišķi atļauts: pasūtījums līdz ${limit}`) },
          signed,
          acted,
        ]
      : [{ time: d.registered, who: host.site, what: x(`Registered as ${local}, role ${role}`, `Зарегистрирован как ${local}, роль «${role}»`, `Reģistrēts kā ${local}, loma «${role}»`) }, signed, acted];

    // One sequence of connection versions: 1 is L1 only, 2 adds L2, L3 and L4 in one step when the shop opened (the forum and its shop show that same event), 3 is a later limit to L2 (the other eight hosts).
    const version = wp || woo ? 2 : 3;
    const rings: Ring[] = wp || woo ? ['on', 'new', 'new', 'new', 'none'] : ['on', 'on', 'off', 'off', 'none'];
    const status: Record<Ring, Cell> = {
      on: { text: x('On', 'Включён', 'Ieslēgts'), tone: 'lit' },
      new: { text: x('On, added now', 'Включён, добавлен сейчас', 'Ieslēgts, pievienots tagad'), tone: 'lit' },
      off: { text: x('Switched off now', 'Выключен сейчас', 'Tagad izslēgts'), tone: 'open' },
      none: { text: x('Not chosen', 'Не выбран', 'Nav izvēlēts'), tone: 'open' },
    };
    const ids: Level['id'][] = ['l1', 'l2', 'l3', 'l4', 'observe'];
    const levels: Level[] = ids.map((id, n): Level => {
      const ring = rings[n];
      return { id, name: L[id].name, says: L[id].says, status: status[ring], ring: ring === 'new' ? 'on' : ring };
    });
    const added: Rows = [[x('Profiles added', 'Профили добавлены', 'Profili pievienoti'), d.yesterday]];
    const switched = wp
      ? {
          lead: x(
            `${three} were added in one step for the shop. On the forum ${local} is the same member, with the same role and history.`,
            `${three} добавлены за один шаг для магазина. На форуме ${local} остаётся тем же участником, с той же ролью и историей.`,
            `${three} pievienoti vienā solī veikalam. Forumā ${local} ir tas pats dalībnieks ar to pašu lomu un vēsturi.`,
          ),
          rows: [
            ...added,
            [t.role, x(`${role}, unchanged`, `«${role}», без изменений`, `«${role}», bez izmaiņām`)],
            [x('On the forum', 'На форуме', 'Forumā'), x('Nothing changed: the new profiles serve the shop', 'Ничего не изменилось: новые профили относятся к магазину', 'Nekas nav mainījies: jaunie profili attiecas uz veikalu')],
          ] as Rows,
        }
      : woo
        ? {
            lead: x(
              `${three} were added in one step when the shop opened. ${local} is the same local subject as on the forum, and this change did not allow buying.`,
              `${three} добавлены за один шаг, когда открылся магазин. ${local} остаётся тем же местным субъектом, что и на форуме, и покупки это изменение не разрешило.`,
              `${three} pievienoti vienā solī, kad atvērās veikals. ${local} ir tas pats vietējais subjekts, kas forumā, un pirkt šī izmaiņa neatļāva.`,
            ),
            rows: [
              ...added,
              [x('Role on the forum', 'Роль на форуме', 'Loma forumā'), x(`${forumRole}, unchanged`, `«${forumRole}», без изменений`, `«${forumRole}», bez izmaiņām`)],
              [x('Role in the shop', 'Роль в магазине', 'Loma veikalā'), role],
              [x('Right to order', 'Право на заказ', 'Tiesības pasūtīt'), { text: x('Not given by this change', 'Этим изменением не выдано', 'Ar šo izmaiņu nav piešķirtas'), tone: 'open' }],
              [
                x('How it was given', 'Как оно выдано', 'Kā tās piešķirtas'),
                x(
                  `The owner was asked separately and granted: order up to ${limit}`,
                  `Владельца спросили отдельно, и он разрешил: заказ до ${limit}`,
                  `Īpašniekam jautāja atsevišķi, un viņš atļāva: pasūtījums līdz ${limit}`,
                ),
              ],
            ] as Rows,
          }
        : {
            lead: x(
              `${L.l3.name} and ${L.l4.name} were switched off: the connection is limited to ${L.l2.name}. ${local} is the same local subject, and earlier results stay readable.`,
              `${L.l3.name} и ${L.l4.name} выключены: подключение ограничено ${L.l2.name}. ${local} остаётся тем же местным субъектом, прежние результаты доступны для чтения.`,
              `${L.l3.name} un ${L.l4.name} ir izslēgti: savienojums ierobežots līdz ${L.l2.name}. ${local} ir tas pats vietējais subjekts, un agrākie rezultāti paliek lasāmi.`,
            ),
            rows: [
              [t.role, x(`${role}, unchanged`, `«${role}», без изменений`, `«${role}», bez izmaiņām`)],
              [x('New writes', 'Новые операции записи', 'Jaunas rakstīšanas darbības'), { text: x('Stopped', 'Остановлены', 'Apturētas'), tone: 'over' }],
              [x('Results and receipts', 'Результаты и квитанции', 'Rezultāti un kvītis'), x('Stay readable', 'Остаются доступными для чтения', 'Paliek lasāmi')],
            ] as Rows,
          };

    const states: Record<string, () => AppSpec> = {
      list: () => ({
        title,
        lead: x(
          'Each agent is a separate local subject marked as an agent. People and their accounts are not in this list.',
          'Каждый агент здесь — отдельный местный субъект с отметкой «агент». Людей и их учётных записей в этом списке нет.',
          'Katrs aģents šeit ir atsevišķs vietējais subjekts ar atzīmi «aģents». Cilvēku un viņu kontu šajā sarakstā nav.',
        ),
        frame,
        blocks: [
          {
            kind: 'table',
            caption: x('3 local subjects marked as agents', '3 местных субъекта с отметкой «агент»', '3 vietējie subjekti ar atzīmi «aģents»'),
            head: [t.local, t.role, t.state, t.last],
            rows: [
              { cells: [{ text: local, href: w.to('open'), note: agent.name }, role, { text: t.active, tone: 'lit' }, moments.offered] },
              { cells: [{ text: `${stem}-57`, note: 'Mistral' }, role, { text: t.active, tone: 'lit' }, d.yesterday] },
              { cells: [{ text: `${stem}-61`, note: 'Juniper' }, role, { text: x('Paused by its owner', 'Приостановлен владельцем', 'Īpašnieka apturēts'), tone: 'open' }, d.registered] },
            ],
          },
        ],
      }),
      member: () => ({
        title: x(`Agent ${local}`, `Агент ${local}`, `Aģents ${local}`),
        lead: x(
          `${local} is the only identifier of this agent at ${host.site}. It is a separate local subject, and no person signs in as it.`,
          `${local} — единственный идентификатор этого агента на сайте ${host.site}. Это отдельный местный субъект, и ни один человек под ним не входит.`,
          `${local} ir vienīgais šī aģenta identifikators vietnē ${host.site}. Tas ir atsevišķs vietējais subjekts, un neviens cilvēks ar to nepierakstās.`,
        ),
        frame,
        blocks: [
          { kind: 'head', text: x('What this site knows', 'Что знает этот сайт', 'Ko šī vietne zina') },
          {
            kind: 'facts',
            rows: [
              [t.local, { text: local, code: true }],
              [x('Mark', 'Отметка', 'Atzīme'), x('Agent', 'Агент', 'Aģents')],
              [t.role, role],
              [t.publisher, { text: agent.publisher, code: true }],
              [x('Name and version, as the publisher states', 'Название и версия по данным издателя', 'Nosaukums un versija pēc izdevēja ziņām'), `${agent.name} ${agent.version}`],
              [x('Registered here', 'Зарегистрирован здесь', 'Reģistrēts šeit'), d.registered],
              [t.state, { text: t.active, tone: 'lit' }],
            ],
          },
          { kind: 'head', text: x('What this site never receives', 'Чего этот сайт никогда не получает', 'Ko šī vietne nekad nesaņem') },
          {
            kind: 'facts',
            rows: [
              [x("The owner's name", 'Имя владельца', 'Īpašnieka vārds'), never],
              [x('The global identifier', 'Глобальный идентификатор', 'Globālais identifikators'), never],
              [x('Other instances', 'Другие экземпляры', 'Citi eksemplāri'), never],
              [x('Other connections', 'Другие подключения', 'Citi savienojumi'), never],
            ],
          },
          {
            kind: 'rights',
            label: x(`What the role ${role} carries`, `Что даёт роль «${role}»`, `Ko dod loma «${role}»`),
            items: [
              { name: t.signIn, said: t.yes },
              { name: base, said: woo ? x(`Yes, up to ${limit} by the owner's grant`, `Да, до ${limit} по поручению владельца`, `Jā, līdz ${limit} pēc īpašnieka pilnvarojuma`) : t.yes },
              wp ? { name: more, said: once } : { name: more, said: t.no, refused: true },
            ],
          },
          {
            kind: 'text',
            text: x(
              'A role is what this site allows. What the agent can do is also limited by what its owner allowed.',
              'Роль — это то, что разрешает этот сайт. То, что агент может делать, ограничено ещё и разрешением владельца.',
              'Loma ir tas, ko atļauj šī vietne. To, ko aģents var darīt, ierobežo arī īpašnieka atļautais.',
            ),
          },
          { kind: 'head', text: x('Journal', 'Журнал', 'Žurnāls') },
          { kind: 'history', items: journal },
        ],
        acts: { block: { text: x('Block at this site', 'Заблокировать на этом сайте', 'Bloķēt šajā vietnē'), kind: 'quiet' } },
      }),
      moderation: () => ({
        title: x(`Registrations waiting at ${host.site}`, `Заявки на сайте ${host.site}`, `Pieteikumi vietnē ${host.site}`),
        lead: x(
          `${host.site} decides on each registration itself. Until then the agent has no role and cannot sign in.`,
          `Каждую заявку сайт ${host.site} рассматривает сам. До решения у агента нет роли, и войти он не может.`,
          `Par katru pieteikumu vietne ${host.site} lemj pati. Līdz lēmumam aģentam nav lomas, un pierakstīties tas nevar.`,
        ),
        frame,
        blocks: [
          {
            kind: 'table',
            caption: x("1 registration waits for this site's decision", '1 заявка ждёт решения этого сайта', '1 pieteikums gaida šīs vietnes lēmumu'),
            head: [x('Agent', 'Агент', 'Aģents'), t.publisher, t.local, x('Role it gets', 'Будущая роль', 'Paredzētā loma'), x('Waiting since', 'Ждёт с', 'Gaida kopš')],
            rows: [{ cells: [`${agent.name} ${agent.version}`, { text: agent.publisher, code: true }, { text: local, code: true }, role, d.earlier] }],
          },
          {
            kind: 'facts',
            rows: [
              [x('Until you decide', 'Пока вы не решили', 'Kamēr neesat izlēmis'), x('No role and no sign-in', 'Роли нет, вход невозможен', 'Lomas nav, pierakstīties nevar')],
              [
                x('Without an answer', 'Без ответа', 'Bez atbildes'),
                x('It keeps waiting: nothing is approved by a timer', 'Заявка ждёт дальше: по таймеру ничего не одобряется', 'Pieteikums gaida tālāk: pēc taimera nekas netiek apstiprināts'),
              ],
              [
                x('After approval', 'После одобрения', 'Pēc apstiprināšanas'),
                x(
                  `${local} becomes a local subject with the role ${role}. Rights are asked from its owner separately`,
                  `${local} становится местным субъектом с ролью «${role}». Права запрашиваются у владельца отдельно`,
                  `${local} kļūst par vietējo subjektu ar lomu «${role}». Tiesības īpašniekam tiek prasītas atsevišķi`,
                ),
              ],
              [
                x('This site never receives', 'Этот сайт никогда не получает', 'Šī vietne nekad nesaņem'),
                { text: x("The owner's name and the global identifier", 'Имя владельца и глобальный идентификатор', 'Īpašnieka vārdu un globālo identifikatoru'), withheld: true },
              ],
            ],
          },
        ],
        acts: { approve: x('Approve', 'Одобрить', 'Apstiprināt') },
        extra: [back],
      }),
      blocked: () => ({
        title: x(`${local} is blocked here`, `${local} заблокирован на этом сайте`, `${local} ir bloķēts šajā vietnē`),
        lead: x(
          `${local} can no longer sign in or act at ${host.site}. The block holds at this site only.`,
          `${local} больше не может входить и действовать на сайте ${host.site}. Блокировка действует только на этом сайте.`,
          `${local} vairs nevar pierakstīties un darboties vietnē ${host.site}. Bloķēšana ir spēkā tikai šajā vietnē.`,
        ),
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [t.state, { text: x('Blocked at this site', 'Заблокирован на этом сайте', 'Bloķēts šajā vietnē'), tone: 'over' }],
              [x('Blocked at', 'Время блокировки', 'Bloķēšanas laiks'), d.now],
              [x('Blocked by', 'Кто заблокировал', 'Kas bloķēja'), admin],
              [x('Sign-in and API here', 'Вход и API здесь', 'Pierakstīšanās un API šeit'), x('Refused', 'Отклоняются', 'Tiek noraidīti')],
              [x("The person's own account", 'Учётная запись самого человека', 'Paša cilvēka konts'), x('Untouched', 'Не затронута', 'Nav skarts')],
              [
                x("The agent's other connections", 'Другие подключения агента', 'Aģenta citi savienojumi'),
                x('Untouched: this site does not know them', 'Не затронуты: этот сайт о них не знает', 'Nav skarti: šī vietne par tiem nezina'),
              ],
              [
                x('A new registration', 'Новая регистрация', 'Jauna reģistrācija'),
                x(
                  'Refused: the same agent is recognised, so the block is not gone around',
                  'Отклоняется: тот же агент узнаётся, и блокировку не обойти',
                  'Tiek noraidīta: tas pats aģents tiek atpazīts, un bloķēšanu nevar apiet',
                ),
              ],
              [t.history, t.kept],
            ],
          },
        ],
        extra: [back],
      }),
      'revocation-applied': () => ({
        title: x(`Revocation applied: ${local}`, `Отзыв применён: ${local}`, `Atsaukums piemērots: ${local}`),
        lead: x(
          `The owner revoked this agent. ${host.site} received the revocation, applied it and then saw its own refusal.`,
          `Владелец отозвал этого агента. Сайт ${host.site} получил отзыв, применил его и затем сам наблюдал отказ.`,
          `Īpašnieks atsauca šo aģentu. Vietne ${host.site} saņēma atsaukumu, piemēroja to un pēc tam pati novēroja atteikumu.`,
        ),
        marks: [[x('Revocation', 'Отзыв', 'Atsaukums'), { text: x('Applied and verified', 'Применён и проверен', 'Piemērots un pārbaudīts'), tone: 'held' }]],
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Revision asked for', 'Запрошенная ревизия', 'Prasītā revīzija'), x(`Revision ${REVISION}`, `Ревизия ${REVISION}`, `Revīzija ${REVISION}`)],
              [x('Revision applied', 'Применённая ревизия', 'Piemērotā revīzija'), { text: x(`Revision ${REVISION}`, `Ревизия ${REVISION}`, `Revīzija ${REVISION}`), tone: 'held' }],
              [x('Received', 'Получен', 'Saņemts'), d.now],
              [x('Applied', 'Применён', 'Piemērots'), moments.decided],
              [x('Decision point: sign-in', 'Точка решения: вход', 'Lēmuma punkts: pierakstīšanās'), { text: x('Refuses', 'Отказывает', 'Noraida'), tone: 'over' }],
              [x('Decision point: API', 'Точка решения: API', 'Lēmuma punkts: API'), { text: x('Refuses', 'Отказывает', 'Noraida'), tone: 'over' }],
              [
                x('How it was verified', 'Как проверено', 'Kā pārbaudīts'),
                x(
                  'A check of the right without a write was refused with the reason "revoked"',
                  'Проверка права без записи получила отказ с причиной «отозвано»',
                  'Tiesību pārbaude bez ierakstīšanas saņēma atteikumu ar iemeslu «atsaukts»',
                ),
              ],
              [x('Verified', 'Проверено', 'Pārbaudīts'), moments.observed],
              [x('Scope of this report', 'О чём этот отчёт', 'Šī ziņojuma tvērums'), x('This site only: it reports for itself', 'Только этот сайт: он отчитывается за себя', 'Tikai šī vietne: tā ziņo par sevi')],
              [x('Closed operations', 'Закрытые операции', 'Slēgtās darbības'), x('Not undone by the revocation', 'Отзывом не отменяются', 'Atsaukums tās neatceļ')],
              [x('Local subject and history', 'Местный субъект и история', 'Vietējais subjekts un vēsture'), x('Kept as a closed record', 'Сохранены как закрытая запись', 'Saglabāti kā slēgts ieraksts')],
            ],
          },
        ],
        extra: [back],
      }),
      'role-changed': () => ({
        title: x(`The role ${role} gained a right`, `Роль «${role}» получила право`, `Loma «${role}» ieguva tiesību`),
        lead: x(
          `The role ${role} gained one more right at this site. Nothing was widened for ${local}: the owner's limit still holds.`,
          `Роль «${role}» на этом сайте получила ещё одно право. Для ${local} ничего не расширено: действует ограничение владельца.`,
          `Loma «${role}» šajā vietnē ieguva vēl vienu tiesību. Aģentam ${local} nekas nav paplašināts: spēkā ir īpašnieka ierobežojums.`,
        ),
        frame,
        blocks: [
          {
            kind: 'table',
            caption: x('Three values for each right', 'Три значения для каждого права', 'Trīs vērtības katrai tiesībai'),
            head: [x('Right', 'Право', 'Tiesība'), x('Owner allowed', 'Разрешил владелец', 'Atļāva īpašnieks'), x('Site allows', 'Разрешает сайт', 'Atļauj vietne'), x('Agent can do now', 'Агент может сейчас', 'Aģents var tagad')],
            rows: [
              { cells: [t.signIn, t.yes, t.yes, { text: t.yes, tone: 'lit' }] },
              { cells: [base, woo ? upTo : t.yes, t.yes, { text: woo ? upTo : t.yes, tone: 'lit' }] },
              { cells: [more, wp ? once : t.no, x('Yes, added', 'Да, добавлено', 'Jā, pievienots'), { text: wp ? once : t.no, tone: wp ? 'open' : 'over' }] },
            ],
          },
          {
            kind: 'facts',
            rows: [
              [
                x('Difference', 'Расхождение', 'Atšķirība'),
                { text: x('The site allows more than the owner did', 'Сайт разрешает больше, чем владелец', 'Vietne atļauj vairāk nekā īpašnieks'), tone: 'open', note: 'site_broader' },
              ],
              [x('Right added to the role', 'Право, добавленное роли', 'Lomai pievienotā tiesība'), more],
              [x('Changed', 'Изменено', 'Mainīts'), day.role],
              [x('Changed by', 'Кто изменил', 'Kas mainīja'), admin],
              [
                x('For the agent', 'Для агента', 'Aģentam'),
                x("Nothing was widened: the owner's limit still holds", 'Ничего не расширено: действует ограничение владельца', 'Nekas nav paplašināts: spēkā ir īpašnieka ierobežojums'),
              ],
              [
                x('To use the new right', 'Чтобы право заработало', 'Lai tiesība darbotos'),
                x('The owner is asked separately and decides', 'Владельца спрашивают отдельно, и решает он', 'Īpašniekam jautā atsevišķi, un lemj viņš'),
              ],
              [x('The owner sees', 'Владелец видит', 'Īpašnieks redz'), x('This difference, in the report of the connection', 'Это расхождение в отчёте о подключении', 'Šo atšķirību savienojuma pārskatā')],
              ...only(woo, [
                [
                  x('Limit that holds', 'Действующий лимит', 'Spēkā esošais limits'),
                  x(`The owner's: ${limit}. The shop sets none`, `Лимит владельца: ${limit}. Магазин своего не задаёт`, `Īpašnieka limits: ${limit}. Veikals savu nenosaka`),
                ],
              ]),
            ],
          },
        ],
        extra: [back],
      }),
      'profile-switched': () => ({
        title: x(`Profile changed, ${local} stays`, `Профиль изменён, ${local} тот же`, `Profils mainīts, ${local} tas pats`),
        lead: switched.lead,
        frame,
        blocks: [
          { kind: 'levels', label: x('Profiles', 'Профили', 'Profili'), items: levels },
          {
            kind: 'facts',
            rows: [
              [x('Local subject', 'Местный субъект', 'Vietējais subjekts'), [{ text: local, code: true }, x('The same one: no second account', 'Тот же: второй учётной записи нет', 'Tas pats: otra konta nav')]],
              [x('Registered here', 'Зарегистрирован здесь', 'Reģistrēts šeit'), d.registered],
              ...switched.rows,
              [t.history, x('Continues: nothing starts again', 'Продолжается: ничего не начинается заново', 'Turpinās: nekas nesākas no jauna')],
              [
                t.connection,
                x(
                  `The profiles changed, the subject did not: ${t.v(version)}. Before: ${t.v(version - 1)}`,
                  `Изменились профили, но не субъект: ${t.v(version)}. Раньше: ${t.v(version - 1)}`,
                  `Mainījās profili, nevis subjekts: ${t.v(version)}. Iepriekš: ${t.v(version - 1)}`,
                ),
              ],
              [
                x('New rights', 'Новые права', 'Jaunas tiesības'),
                x('None from this change. Each is asked from the owner separately', 'Это изменение их не даёт. Каждое запрашивается у владельца отдельно', 'Šī izmaiņa tās nedod. Katra īpašniekam tiek prasīta atsevišķi'),
              ],
            ],
          },
          ...(woo
            ? ([
                { kind: 'head', text: x(`The path of ${local}`, `Путь ${local}`, `${local} ceļš`) },
                { kind: 'history', items: journal },
              ] as Block[])
            : []),
        ],
        extra: [back],
      }),
      compatibility: () => ({
        title: x(`${host.platform} ${host.newer} is not verified`, `${host.platform} ${host.newer}: версия не проверена`, `${host.platform} ${host.newer}: versija nav pārbaudīta`),
        lead: x(
          `${host.site} runs ${host.platform} ${host.newer}. Nobody has run the ${pkg} on that version, so nothing is promised for it.`,
          `На сайте ${host.site} работает ${host.platform} ${host.newer}. На этой версии ${pkg} никто не запускал, поэтому для неё ничего не обещано.`,
          `Vietnē ${host.site} darbojas ${host.platform} ${host.newer}. Šajā versijā PactLatch neviens nav palaidis, tāpēc par to nekas netiek solīts.`,
        ),
        frame,
        blocks: [...p.unverified(host), p.matrix(host, true), { kind: 'text', text: p.labels.expiry }],
        extra: [back],
      }),
      'removed-data': () => ({
        title: x(`Uninstall: agents of ${host.site}`, `Удаление: агенты сайта ${host.site}`, `Noņemšana: vietnes ${host.site} aģenti`),
        lead: x(
          `When the ${pkg} is uninstalled, new commands stop first. The history of these agents is kept unless you choose to erase it.`,
          `Когда вы удаляете ${pkg}, сначала останавливаются новые команды. История этих агентов сохраняется, если вы не решите её стереть.`,
          `Noņemot PactLatch, vispirms apstājas jaunas komandas. Šo aģentu vēsture saglabājas, ja neizvēlaties to dzēst.`,
        ),
        frame,
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('First', 'Сначала', 'Vispirms'), x('New commands stop, and agents can no longer sign in', 'Останавливаются новые команды, агенты больше не могут войти', 'Apstājas jaunas komandas, un aģenti vairs nevar pierakstīties')],
              [
                x('Then', 'Затем', 'Pēc tam'),
                x(
                  'An export is offered: local subjects, roles and the journal, without secrets',
                  'Предлагается экспорт: местные субъекты, роли и журнал, без секретов',
                  'Tiek piedāvāts eksports: vietējie subjekti, lomas un žurnāls, bez noslēpumiem',
                ),
              ],
              [t.history, x('Kept by default. Erased only by your choice', 'Сохраняется по умолчанию. Стирается только по вашему выбору', 'Saglabājas pēc noklusējuma. Tiek dzēsta tikai pēc jūsu izvēles')],
              [t.subjects, x(`3, with ${local} among them: they stay the host's own records`, `3, среди них ${local}: остаются записями самого хоста`, `3, to vidū ${local}: paliek paša resursdatora ieraksti`)],
              [x("People's accounts", 'Учётные записи людей', 'Cilvēku konti'), x('Not touched', 'Не затрагиваются', 'Netiek skarti')],
              [t.receipts, x('Stay verifiable without this site', 'Остаются проверяемыми без этого сайта', 'Paliek pārbaudāmas bez šīs vietnes')],
            ],
          },
        ],
        extra: [back],
      }),
      empty: () => ({
        title,
        frame,
        blocks: [
          {
            kind: 'empty',
            title: x('No agent has registered yet', 'Пока не зарегистрировался ни один агент', 'Vēl nav reģistrējies neviens aģents'),
            text: x(
              `This list shows the agents admitted to ${host.site}, each as a separate local subject marked as an agent. The first appears when an agent signs in with its passport and this site accepts it.`,
              `В этом списке — агенты, допущенные на сайт ${host.site}: каждый как отдельный местный субъект с отметкой «агент». Первый появится, когда агент войдёт по своему паспорту и сайт его примет.`,
              `Šajā sarakstā ir vietnē ${host.site} pielaistie aģenti: katrs kā atsevišķs vietējais subjekts ar atzīmi «aģents». Pirmais parādīsies, kad aģents pierakstīsies ar savu pasi un vietne to pieņems.`,
            ),
          },
        ],
        extra: [{ text: x('Check the connection', 'Проверить связь', 'Pārbaudīt savienojumu'), href: at(locale, `D07-${host.id}-SETUP/check-ok`), kind: 'quiet' }],
      }),
    };
    return states[state]?.();
  };

const nounLife = (host: Host): Three => [`the ${host.pkg[0]} page of ${host.site}`, `страница «${host.pkgCap[1]}» сайта ${host.site}`, `lapa «${host.pkgCap[2]}» vietnei ${host.site}`];
const nounAgents = (host: Host): Three => [`the agents of ${host.site}`, `агенты сайта ${host.site}`, `vietnes ${host.site} aģenti`];
const missingLife: Three = ['The compatibility card', 'карточка совместимости', 'saderības kartīte'];
const missingAgents: Three = ['Last activity', 'последняя активность', 'pēdējā aktivitāte'];

export const d07life: Record<string, Entry> = hostEntries('LIFE', buildLife, nounLife, missingLife);
export const d07agents: Record<string, Entry> = hostEntries('AGENTS', buildAgents, nounAgents, missingAgents);
